<?php
declare(strict_types=1);
// Administration — rôles, ré-authentification (authentification renforcée), coordonnées bancaires, encaissements par virement, export comptable.
// Rôles : owner (tout, dont coordonnées bancaires), finance (encaissements + export comptable + commandes), staff (commandes hors paiement).
const ROLE_CAPS = ['owner' => ['orders', 'payments', 'bank', 'export', 'settings'], 'finance' => ['orders', 'payments', 'export'], 'staff' => ['orders']];
function admin_users(): array {
  $u = cfg('admin_users'); if (is_array($u) && $u) return $u;
  return [['user' => (string)cfg('admin_user', 'admin'), 'hash' => (string)cfg('admin_password_hash'), 'role' => 'owner', 'totp' => (string)cfg('admin_totp_secret', '')]];
}
function admin_find(string $user): ?array { foreach (admin_users() as $a) if (hash_equals((string)$a['user'], $user)) return $a; return null; }
function can(string $cap): bool { return in_array($cap, ROLE_CAPS[$_SESSION['role'] ?? ''] ?? [], true); }
function need(string $cap): void { if (!can($cap)) { audit((string)($_SESSION['user'] ?? '?'), $_SESSION['role'] ?? null, 'refus-droits', $cap); throw new RuntimeException('Action réservée aux administrateurs autorisés (droit « ' . $cap . ' » requis).'); } }
// --- TOTP (RFC 6238, SHA-1, 6 chiffres, pas de 30 s, tolérance ±1) ---
function b32dec(string $s): string { $a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; $s = strtoupper(preg_replace('/[^A-Z2-7]/i', '', $s)); $bits = ''; foreach (str_split($s) as $c) $bits .= str_pad(decbin((int)strpos($a, $c)), 5, '0', STR_PAD_LEFT); $o = ''; foreach (str_split($bits, 8) as $b) if (strlen($b) === 8) $o .= chr(bindec($b)); return $o; }
function totp_code(string $secret, int $t): string { $h = hash_hmac('sha1', pack('J', intdiv($t, 30)), b32dec($secret), true); $o = ord($h[19]) & 15; $n = ((ord($h[$o]) & 0x7f) << 24) | (ord($h[$o + 1]) << 16) | (ord($h[$o + 2]) << 8) | ord($h[$o + 3]); return str_pad((string)($n % 1000000), 6, '0', STR_PAD_LEFT); }
function totp_ok(string $secret, string $code): bool { $code = preg_replace('/\s/', '', $code); if (!preg_match('/^\d{6}$/', $code)) return false; for ($d = -1; $d <= 1; $d++) if (hash_equals(totp_code($secret, time() + 30 * $d), $code)) return true; return false; }
// Ré-authentification : mot de passe (+ code TOTP si le compte en a un). Appelée À CHAQUE action sensible (coordonnées bancaires, encaissement).
function reauth(array $in, bool $requireTotp = false): void {
  if (rl_blocked('reauth', 6, 900)) throw new RuntimeException('Trop d’échecs de ré-authentification, patientez 15 minutes.');
  $a = admin_find((string)($_SESSION['user'] ?? '')); $who = (string)($_SESSION['user'] ?? '?');
  if (!$a || !password_verify((string)($in['reauth_pw'] ?? ''), (string)$a['hash'])) { rl_hit('reauth'); audit($who, $_SESSION['role'] ?? null, 'reauth-echec', 'mot de passe'); throw new RuntimeException('Ré-authentification refusée : mot de passe incorrect.'); }
  $sec = (string)($a['totp'] ?? '');
  if ($sec !== '' && !totp_ok($sec, (string)($in['reauth_totp'] ?? ''))) { rl_hit('reauth'); audit($who, $_SESSION['role'] ?? null, 'reauth-echec', 'totp'); throw new RuntimeException('Ré-authentification refusée : code à 6 chiffres incorrect.'); }
  if ($sec === '' && $requireTotp) throw new RuntimeException('Authentification renforcée requise : configurez un code TOTP pour ce compte (admin_users[].totp dans config.local.php) avant d’utiliser le mode « live ».');
}
function reauth_fields(): string { return '<fieldset><legend>Confirmation de sécurité</legend><label>Votre mot de passe administrateur<input type="password" name="reauth_pw" autocomplete="current-password" required></label><label>Code d’authentification à 6 chiffres (si votre compte en a un)<input name="reauth_totp" inputmode="numeric" autocomplete="one-time-code" maxlength="8"></label></fieldset>'; }
function actor(): string { return (string)($_SESSION['user'] ?? 'admin'); }

// --- Coordonnées bancaires (écriture : droit « bank » + ré-authentification + journalisation) ---
function save_bank(PDO $pdo, array $in): string {
  need('bank'); $live = (string)cfg('bank_mode', 'off') === 'live'; reauth($in, $live); $old = bank_get(); $new = $old;
  $iban = strtoupper(preg_replace('/\s/', '', (string)($in['iban'] ?? ''))); if ($iban !== '' && !iban_valid($iban)) throw new RuntimeException('IBAN invalide (clé de contrôle incorrecte).');
  $bic = strtoupper(preg_replace('/\s/', '', (string)($in['bic'] ?? ''))); if ($bic !== '' && !preg_match('/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/', $bic)) throw new RuntimeException('BIC invalide.');
  $new['holder'] = clean($in['holder'] ?? '', 120); $new['iban'] = $iban; $new['bic'] = $bic; $new['bankName'] = clean($in['bankName'] ?? '', 120); $new['instructions'] = clean($in['instructions'] ?? '', 800);
  $new['acceptInstant'] = !empty($in['acceptInstant']);
  foreach (['reservationDays' => [0.04, 365], 'reminderHours' => [1, 8760]] as $k => [$lo, $hi]) { $v = num_or_null($in[$k] ?? ''); if ($v !== null && ($v < $lo || $v > $hi)) throw new RuntimeException("Valeur hors limites pour « $k »."); $new[$k] = $v; }
  $new['validateB2C'] = !empty($in['validateB2C']); $new['validateB2B'] = !empty($in['validateB2B']);
  $new['startAfter'] = in_array($in['startAfter'] ?? '', ['deposit', 'full'], true) ? $in['startAfter'] : 'deposit';
  $was = $old['validatedByClient']; $new['validatedByClient'] = !empty($in['validatedByClient']);
  if ($new['validatedByClient'] && !$was) { $new['validatedAt'] = gmdate('c'); $new['validatedBy'] = actor(); } elseif (!$new['validatedByClient']) { $new['validatedAt'] = null; $new['validatedBy'] = null; }
  $diff = []; foreach ($new as $k => $v) if (($old[$k] ?? null) !== $v && !in_array($k, ['validatedAt', 'validatedBy'], true)) $diff[$k] = in_array($k, ['iban'], true) ? [iban_mask((string)$old[$k]), iban_mask((string)$v)] : (in_array($k, ['bic', 'holder'], true) ? ['modifié'] : [$old[$k], $v]);
  if ($old['iban'] !== '' && $iban !== $old['iban']) { if (empty($in['confirm_change'])) throw new RuntimeException('Le changement d’IBAN modifie la destination des paiements : cochez la case de confirmation.'); }
  if (!$diff) return 'Aucune modification.';
  $pdo->prepare('INSERT INTO bank_settings(id,data,updated_at,updated_by) VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at, updated_by=excluded.updated_by')->execute([json_encode($new, JSON_UNESCAPED_UNICODE), gmdate('c'), actor()]);
  audit(actor(), $_SESSION['role'], 'coordonnees-bancaires-modifiees', 'bank_settings', $diff);
  if ($old['iban'] !== '' && $iban !== $old['iban']) queue_mail((string)cfg('notify_email'), 'ALERTE SÉCURITÉ : IBAN de virement modifié', 'L’IBAN de réception des virements a été modifié par ' . actor() . ' le ' . gmdate('d/m/Y H:i') . " (UTC). Ancien : " . iban_mask((string)$old['iban']) . ' — nouveau : ' . iban_mask($iban) . ". Si ce n'est pas vous, changez immédiatement les mots de passe.", 'security_alert', null);
  return 'Coordonnées bancaires enregistrées et journalisées.';
}
// --- Encaissements ---
function admin_order(PDO $pdo, int $id): array { $q = $pdo->prepare('SELECT * FROM orders WHERE id=?'); $q->execute([$id]); $o = $q->fetch(); if (!$o) throw new RuntimeException('Commande introuvable.'); return $o; }
function post_payment(PDO $pdo, array $in): string {
  need('payments'); $o = admin_order($pdo, (int)$in['id']); reauth($in, (string)cfg('bank_mode', 'off') === 'live');
  if (empty($in['confirm_received'])) throw new RuntimeException('Cochez la confirmation : le montant figure bien sur le relevé bancaire de l’atelier.');
  $r = record_bank_payment($pdo, $o, ['amount_cents' => cents(str_replace(',', '.', (string)($in['amount'] ?? '0'))), 'received_on' => (string)($in['received_on'] ?? ''), 'transfer_type' => $in['transfer_type'] ?? '', 'bank_ref' => $in['bank_ref'] ?? '', 'note' => $in['pnote'] ?? '', 'notice_id' => $in['notice_id'] ?? null], actor());
  if (!$r['ok']) { audit(actor(), $_SESSION['role'], 'encaissement-refuse', $o['reference'], $r['error']); throw new RuntimeException($r['error']); }
  audit(actor(), $_SESSION['role'], 'encaissement-confirme', $o['reference'], ['montant' => money_c($r['amount_cents']), 'type' => $r['kind'], 'statut' => $r['status']]);
  return 'Encaissement de ' . money_c($r['amount_cents']) . ' enregistré — statut : ' . $r['status'] . ($r['mailed'] ? ' — client notifié.' : ' — e-mail client non envoyé (voir onglet E-mails).');
}
function post_reverse(PDO $pdo, array $in): string {
  need('payments'); $o = admin_order($pdo, (int)$in['id']); reauth($in, (string)cfg('bank_mode', 'off') === 'live');
  $r = reverse_bank_payment($pdo, $o, (int)($in['payment_id'] ?? 0), (string)($in['reason'] ?? ''), actor()); if (!$r['ok']) throw new RuntimeException($r['error']);
  audit(actor(), $_SESSION['role'], 'encaissement-annule', $o['reference'], ['paiement' => (int)$in['payment_id'], 'motif' => clean((string)$in['reason'], 200)]); return 'Encaissement annulé (conservé au registre). Statut : ' . $r['status'] . '.';
}
// Validation de l'atelier (« En attente de validation » → « En attente de paiement ») avec échéancier facultatif (montants saisis par l'atelier).
function post_validate(PDO $pdo, array $in): string {
  need('orders'); $o = admin_order($pdo, (int)$in['id']); if ($o['status'] !== ST_VALID) throw new RuntimeException('La commande n’est pas « ' . ST_VALID . ' ».');
  $total = order_total_cents($o); $fee = num_or_null($in['fee'] ?? '');
  if ($total === null) { if ($fee === null || $fee < 0) throw new RuntimeException('Saisissez les frais de transport TTC pour chiffrer la commande.'); $total = cents($o['subtotal']) + cents($fee); $pdo->prepare('UPDATE orders SET delivery_fee=?, total=? WHERE id=?')->execute([$fee, $total / 100, $o['id']]); }
  $sch = parse_schedule((string)($in['schedule'] ?? ''), $total); $pdo->prepare('UPDATE orders SET schedule=?, payment_method=COALESCE(payment_method, ?) WHERE id=?')->execute([$sch ? json_encode($sch, JSON_UNESCAPED_UNICODE) : null, 'bank_transfer', $o['id']]);
  $o = admin_order($pdo, (int)$o['id']); $method = $o['payment_method'];
  if ($method === 'bank_transfer') { if (!bank_state()['available']) throw new RuntimeException('Virement indisponible : coordonnées bancaires incomplètes ou mode désactivé (onglet Virement).'); $exp = time() + (int)round((float)bank_get()['reservationDays'] * 86400); }
  else $exp = time() + reservation_minutes(read_data('site')) * 60;
  $pdo->prepare('UPDATE orders SET status=?, expires_at=?, updated_at=? WHERE id=?')->execute([ST_ATTENTE, $exp, gmdate('c'), $o['id']]);
  order_event($pdo, (int)$o['id'], ST_ATTENTE, clean((string)($in['note'] ?? ''), 300) ?: 'Commande validée par l’atelier : en attente de votre paiement.', false, actor()); $o = admin_order($pdo, (int)$o['id']);
  audit(actor(), $_SESSION['role'], 'commande-validee', $o['reference'], ['total' => money_c($total), 'echeances' => count($sch)]);
  $m = $method === 'bank_transfer' ? mail_bank_instructions($o) : mail_order_confirmation($o); return 'Commande validée' . ($m ? ' — instructions envoyées au client.' : ' — e-mail client non envoyé (voir onglet E-mails).');
}
// Échéancier : lignes « Libellé | Montant TTC € | Échéance (AAAA-MM-JJ, facultatif) » ; la somme doit égaler le total. Aucun pourcentage ni délai imposé.
function parse_schedule(string $raw, int $total): array {
  $out = []; $sum = 0; foreach (lines($raw) as $l) { $p = array_map('trim', explode('|', $l)); $a = num_or_null($p[1] ?? ''); if ($p[0] === '' || $a === null || $a <= 0) throw new RuntimeException("Échéancier : ligne invalide « $l »."); $due = $p[2] ?? ''; if ($due !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $due)) throw new RuntimeException('Échéancier : date au format AAAA-MM-JJ.'); $out[] = ['label' => mb_substr($p[0], 0, 80), 'amount_cents' => cents($a), 'due' => $due ?: null]; $sum += cents($a); }
  if ($out && $sum !== $total) throw new RuntimeException('Échéancier : la somme (' . money_c($sum) . ') doit égaler le total TTC (' . money_c($total) . ').'); return $out;
}
function post_cancel(PDO $pdo, array $in): string {
  need('orders'); $o = admin_order($pdo, (int)$in['id']); $paid = order_paid_cents($pdo, (int)$o['id']); if ($paid > 0) { need('payments'); reauth($in, false); }
  $r = cancel_order($pdo, $o, 'atelier', actor(), clean((string)($in['note'] ?? ''), 300)); if (!$r['ok']) throw new RuntimeException($r['error']);
  audit(actor(), $_SESSION['role'], 'commande-annulee', $o['reference'], ['stock_restitue' => $r['stock_released'], 'deja_encaisse' => money_c($r['paid_cents'])]);
  return 'Commande annulée' . ($r['stock_released'] ? ', stock restitué' : '') . ($r['paid_cents'] > 0 ? ' — ATTENTION : ' . money_c($r['paid_cents']) . ' déjà reçus, remboursement à traiter hors site.' : '.');
}
// Passage manuel de statut (hors statuts liés à l'encaissement).
function post_status(PDO $pdo, array $in): string {
  need('orders'); $o = admin_order($pdo, (int)$in['id']); $ns = (string)($in['status'] ?? ''); if (!in_array($ns, ORDER_STATUSES, true)) throw new RuntimeException('Statut invalide.');
  if ($ns === $o['status']) return 'Statut inchangé.';
  if ($ns === ST_ANNULE) return post_cancel($pdo, $in);
  if ($o['status'] === ST_ANNULE) throw new RuntimeException('Une commande annulée ne peut pas être rouverte (stock déjà restitué) : créez une nouvelle commande.');
  if (in_array($ns, [ST_ACOMPTE, ST_PAYE], true)) throw new RuntimeException('« ' . $ns . ' » ne peut résulter que d’un encaissement confirmé (bouton « Confirmer l’encaissement »).');
  if ($ns === ST_ATTENTE && $o['status'] === ST_VALID) return post_validate($pdo, $in);
  if (in_array($ns, [ST_RECU, ST_VALID], true)) throw new RuntimeException('Retour en arrière non autorisé vers « ' . $ns . ' ».');
  $paid = order_paid_cents($pdo, (int)$o['id']); $override = !empty($in['override']) && trim((string)($in['note'] ?? '')) !== '';
  if (in_array($ns, ST_BEYOND_PAYMENT, true)) {
    $need = bank_get()['startAfter'] === 'full' ? 'full' : 'deposit'; $okPay = $o['payment_status'] === 'paid' || ($o['payment_method'] === 'bank_transfer' && ($need === 'deposit' ? $paid > 0 : ($o['total'] !== null && $paid >= order_total_cents($o))));
    if ($o['payment_method'] === 'bank_transfer' && !$okPay) { if (!$override) throw new RuntimeException('Aucun paiement suffisant reçu (' . money_c($paid) . ') : lancement impossible. Dérogation possible avec note obligatoire (journalisée).'); need('payments'); audit(actor(), $_SESSION['role'], 'derogation-paiement', $o['reference'], ['statut' => $ns, 'recu' => money_c($paid), 'note' => clean((string)$in['note'], 200)]); }
    if ($o['payment_method'] !== 'bank_transfer' && $o['payment_status'] === 'unpaid') throw new RuntimeException('Commande non payée.');
  }
  if ($ns === ST_TERM && $o['payment_method'] === 'bank_transfer' && $o['total'] !== null && $paid < order_total_cents($o) && !$override) throw new RuntimeException('Solde non réglé (' . money_c(order_total_cents($o) - $paid) . ') : « Terminée » refusé sans dérogation justifiée.');
  $pdo->prepare('UPDATE orders SET status=?, updated_at=? WHERE id=?')->execute([$ns, gmdate('c'), $o['id']]); $note = clean((string)($in['note'] ?? ''), 300); order_event($pdo, (int)$o['id'], $ns, $note, false, actor());
  audit(actor(), $_SESSION['role'], 'statut-modifie', $o['reference'], [$o['status'], $ns]); $m = mail_order_status($o, $ns, $note);
  return 'Statut mis à jour : ' . $ns . ($m ? ' — client notifié.' : '.');
}
// Création d'une commande SUR MESURE par l'atelier (montants saisis par l'atelier ; acompte/solde facultatifs).
function post_custom(PDO $pdo, array $in): string {
  need('orders'); $em = mb_strtolower(trim((string)($in['email'] ?? ''))); if (!filter_var($em, FILTER_VALIDATE_EMAIL)) throw new RuntimeException('E-mail client invalide.');
  $lines = []; foreach (lines($in['lines'] ?? '') as $l) { $p = array_map('trim', explode('|', $l)); $a = num_or_null($p[1] ?? ''); if ($p[0] === '' || $a === null || $a < 0) throw new RuntimeException("Ligne invalide « $l » (Désignation | Prix TTC €)."); $lines[] = ['name' => mb_substr($p[0], 0, 160), 'reference' => '', 'qty' => 1, 'unit_cents' => cents($a), 'total_cents' => cents($a), 'custom' => true]; }
  if (!$lines) throw new RuntimeException('Ajoutez au moins une ligne de fabrication.'); $total = array_sum(array_column($lines, 'total_cents')); $sch = parse_schedule((string)($in['schedule'] ?? ''), $total);
  if (!bank_state()['available']) throw new RuntimeException('Virement indisponible : complétez l’onglet Virement.');
  $prof = ($in['profile'] ?? '') === 'B2B' ? 'B2B' : 'B2C'; $now = gmdate('c'); $ref = new_reference($pdo, 'CMD'); $bs = bank_state(); $test = $bs['test'] ? 1 : 0;
  $pdo->prepare('INSERT INTO contacts(email,firstname,lastname,phone,profile,origin,last_contact,created_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET last_contact=excluded.last_contact')->execute([$em, clean($in['firstname'] ?? '', 100), clean($in['lastname'] ?? '', 100), clean($in['phone'] ?? '', 40), $prof, 'commande-sur-mesure', $now, $now]);
  $cid = (int)$pdo->query('SELECT id FROM contacts WHERE email=' . $pdo->quote($em))->fetchColumn(); $token = bin2hex(random_bytes(16)); $exp = time() + (int)round((float)$bs['settings']['reservationDays'] * 86400);
  $pdo->prepare('INSERT INTO orders(reference,profile,status,payment_status,test,contact_id,email,customer,billing,delivery_mode,delivery_zone,delivery_fee,subtotal,total,items,extra,tracking_token,created_at,expires_at,payment_method,kind,schedule) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    ->execute([$ref, $prof, ST_ATTENTE, 'unpaid', $test, $cid, $em, json_encode(['firstname' => clean($in['firstname'] ?? '', 100), 'lastname' => clean($in['lastname'] ?? '', 100), 'phone' => clean($in['phone'] ?? '', 40)], JSON_UNESCAPED_UNICODE), json_encode(['company' => clean($in['company'] ?? '', 120)], JSON_UNESCAPED_UNICODE), 'retrait', 'Fabrication sur mesure', 0, $total / 100, $total / 100, json_encode($lines, JSON_UNESCAPED_UNICODE), json_encode(['quote' => clean($in['quote_ref'] ?? '', 60), 'description' => clean($in['description'] ?? '', 600)], JSON_UNESCAPED_UNICODE), $token, $now, $exp, 'bank_transfer', 'sur-mesure', $sch ? json_encode($sch, JSON_UNESCAPED_UNICODE) : null]);
  $id = (int)$pdo->lastInsertId(); order_event($pdo, $id, ST_RECU, 'Commande sur mesure créée par l’atelier.', false, actor()); order_event($pdo, $id, ST_ATTENTE, 'En attente de votre virement (instructions envoyées par e-mail).', false, actor());
  audit(actor(), $_SESSION['role'], 'commande-sur-mesure-creee', $ref, ['total' => money_c($total), 'echeances' => count($sch)]); $m = mail_bank_instructions(admin_order($pdo, $id));
  return "Commande $ref créée" . ($m ? ' — instructions envoyées au client.' : ' — e-mail non envoyé (voir E-mails).');
}
// --- Export comptable (CSV ; protection contre l'injection de formules) ---
function csv_cell($v): string { $v = (string)$v; return preg_match('/^[=+\-@\t\r]/', $v) ? "'" . $v : $v; }
function export_accounting(PDO $pdo, string $from, string $to): void {
  need('export'); audit(actor(), $_SESSION['role'], 'export-comptable', null, [$from, $to]);
  header('Content-Type: text/csv; charset=utf-8'); header('Content-Disposition: attachment; filename="export-comptable-' . $from . '_' . $to . '.csv"'); $o = fopen('php://output', 'w'); fwrite($o, "\xEF\xBB\xBF");
  fputcsv($o, ['date_encaissement', 'reference_commande', 'profil', 'client', 'societe', 'type_commande', 'libelle_ecriture', 'montant_ttc', 'taux_tva', 'moyen', 'type_virement', 'reference_bancaire', 'saisi_par', 'date_saisie_utc', 'statut_ecriture', 'total_commande_ttc', 'total_encaisse', 'reste_a_payer', 'statut_commande', 'commande_test', 'motif_annulation_ecriture'], ';');
  $q = $pdo->prepare("SELECT p.*, o.reference, o.profile, o.customer, o.billing, o.kind AS order_kind, o.total, o.vat_rate, o.status, o.test, o.id AS oid FROM payments p JOIN orders o ON o.id=p.order_id WHERE p.method='bank_transfer' AND COALESCE(p.received_on, substr(p.ts,1,10)) BETWEEN ? AND ? ORDER BY p.received_on, p.id"); $q->execute([$from, $to]);
  foreach ($q as $p) { $c = json_decode($p['customer'], true) ?: []; $b = json_decode($p['billing'], true) ?: []; $tot = $p['total'] === null ? null : (int)round($p['total'] * 100); $paid = order_paid_cents($pdo, (int)$p['oid']);
    $row = [$p['received_on'], $p['reference'], $p['profile'], trim(($c['firstname'] ?? '') . ' ' . ($c['lastname'] ?? '')), $b['company'] ?? '', $p['order_kind'] === 'sur-mesure' ? 'sur mesure' : 'standard', ucfirst((string)$p['kind']), number_format($p['amount_cents'] / 100, 2, ',', ''), $p['vat_rate'] === null ? 'non configuré' : $p['vat_rate'], 'virement', $p['transfer_type'], $p['bank_ref'], $p['confirmed_by'], $p['ts'], $p['reversed_at'] ? 'annulée' : 'valide', $tot === null ? '' : number_format($tot / 100, 2, ',', ''), number_format($paid / 100, 2, ',', ''), $tot === null ? '' : number_format(max(0, $tot - $paid) / 100, 2, ',', ''), $p['status'], $p['test'] ? 'oui' : 'non', $p['reversal_reason'] ?? ''];
    fputcsv($o, array_map('csv_cell', $row), ';'); }
  fclose($o); exit;
}
function export_orders(PDO $pdo): void {
  need('export'); audit(actor(), $_SESSION['role'], 'export-commandes'); header('Content-Type: text/csv; charset=utf-8'); header('Content-Disposition: attachment; filename="commandes-' . gmdate('Ymd') . '.csv"'); $o = fopen('php://output', 'w'); fwrite($o, "\xEF\xBB\xBF");
  fputcsv($o, ['reference', 'date_commande', 'profil', 'client', 'email', 'type', 'moyen_paiement', 'statut', 'total_ttc', 'total_encaisse', 'reste_a_payer', 'echeancier', 'expiration_reservation', 'test'], ';');
  foreach ($pdo->query('SELECT * FROM orders ORDER BY id') as $r) { $c = json_decode($r['customer'], true) ?: []; $paid = order_paid_cents($pdo, (int)$r['id']); $t = order_total_cents($r); $sch = implode(' + ', array_map(fn($i) => $i['label'] . ' ' . money_c((int)$i['amount_cents']), json_decode((string)$r['schedule'], true) ?: []));
    fputcsv($o, array_map('csv_cell', [$r['reference'], substr($r['created_at'], 0, 10), $r['profile'], trim(($c['firstname'] ?? '') . ' ' . ($c['lastname'] ?? '')), $r['email'], $r['kind'], $r['payment_method'] ?? '', $r['status'], $t === null ? '' : number_format($t / 100, 2, ',', ''), number_format($paid / 100, 2, ',', ''), $t === null ? '' : number_format(max(0, $t - $paid) / 100, 2, ',', ''), $sch, $r['expires_at'] ? gmdate('Y-m-d H:i', (int)$r['expires_at']) : '', $r['test'] ? 'oui' : 'non']), ';'); }
  fclose($o); exit;
}
