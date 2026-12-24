<?php
declare(strict_types=1);
// Calculs de commande CÔTÉ SERVEUR : prix, stock, livraison, totaux. Le navigateur n'est jamais cru sur les montants.
// ---- Les 10 statuts de commande (libellés stockés tels quels) ----
const ST_RECU = 'Commande reçue', ST_VALID = 'En attente de validation', ST_ATTENTE = 'En attente de paiement', ST_ACOMPTE = 'Acompte reçu', ST_PAYE = 'Paiement intégral reçu',
  ST_PREP = 'En cours de fabrication ou de préparation', ST_PRET = 'Prête pour retrait', ST_LIVR = 'En cours de livraison', ST_TERM = 'Terminée', ST_ANNULE = 'Annulée';
const ORDER_STATUSES = [ST_RECU, ST_VALID, ST_ATTENTE, ST_ACOMPTE, ST_PAYE, ST_PREP, ST_PRET, ST_LIVR, ST_TERM, ST_ANNULE];
// Statuts « en production » : exigent un paiement reçu (ou une dérogation justifiée et journalisée).
const ST_BEYOND_PAYMENT = [ST_PREP, ST_PRET, ST_LIVR, ST_TERM];

// ---- Coordonnées bancaires : stockées en base PRIVÉE (jamais dans public/data), modifiables seulement par l'administration sécurisée ----
function bank_defaults(): array { return ['holder' => '', 'iban' => '', 'bic' => '', 'bankName' => '', 'acceptInstant' => false, 'instructions' => '', 'reservationDays' => null, 'reminderHours' => null, 'validateB2C' => false, 'validateB2B' => false, 'startAfter' => 'deposit', 'validatedByClient' => false, 'validatedAt' => null, 'validatedBy' => null]; }
function bank_get(): array { $r = db()->query('SELECT data FROM bank_settings WHERE id=1')->fetchColumn(); return array_merge(bank_defaults(), $r ? (json_decode($r, true) ?: []) : []); }
function iban_valid(string $iban): bool { $i = strtoupper(preg_replace('/\s/', '', $iban)); if (!preg_match('/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/', $i)) return false; $r = substr($i, 4) . substr($i, 0, 4); $n = ''; foreach (str_split($r) as $c) $n .= ctype_alpha($c) ? (ord($c) - 55) : $c; $rem = 0; foreach (str_split($n, 7) as $chunk) $rem = (int)($rem . $chunk) % 97; return $rem === 1; }
function iban_fmt(string $iban): string { return trim(chunk_split(strtoupper(preg_replace('/\s/', '', $iban)), 4, ' ')); }
function iban_mask(string $iban): string { $i = strtoupper(preg_replace('/\s/', '', $iban)); return $i === '' ? '' : substr($i, 0, 4) . str_repeat('•', max(0, strlen($i) - 8)) . substr($i, -4); }
function bank_missing(array $b): array { $m = []; if (trim($b['holder']) === '') $m[] = 'titulaire du compte'; if (!iban_valid($b['iban'])) $m[] = 'IBAN valide'; if (!preg_match('/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/', strtoupper(preg_replace('/\s/', '', $b['bic'])))) $m[] = 'BIC valide'; if (!is_numeric($b['reservationDays']) || $b['reservationDays'] < 1) $m[] = 'durée de réservation du stock (jours)'; return $m; }
// Virement disponible : mode serveur `bank_mode` (off|test|live) ; `live` exige en plus la validation des conditions par le client (case cochée par un propriétaire).
function bank_state(): array {
  $mode = (string)cfg('bank_mode', 'off'); $b = bank_get(); $missing = bank_missing($b);
  $ok = in_array($mode, ['test', 'live'], true) && !$missing && ($mode === 'test' || $b['validatedByClient'] === true);
  return ['mode' => $mode, 'available' => $ok, 'test' => $mode === 'test', 'missing' => $missing, 'settings' => $b];
}
function shop_state(): array {
  $S = read_data('site'); $mode = (string)cfg('payment_mode', 'off'); $bank = bank_state(); $card = in_array($mode, ['test', 'live'], true);
  $open = ($S['shop']['enabled'] ?? false) === true && ($card || $bank['available']);
  return ['site' => $S, 'mode' => $mode, 'open' => $open, 'card' => $card, 'bank' => $bank['available'], 'bankTest' => $bank['test'], 'bankSettings' => $bank['settings']];
}
function cents(float|int|string $eur): int { return (int)round(((float)$eur) * 100); }
// Panier → lignes chiffrées. Un produit peut avoir des VARIANTES (dimensions, finitions, pierre, unité) : prix, stock, poids viennent alors de la variante choisie.
function product_variant(array $p, ?string $vid): array|null|false { // false = variante requise/introuvable ; null = produit sans variante
  $vs = array_values(array_filter($p['variants'] ?? [], fn($v) => !empty($v['id'])));
  if (!$vs) return null; foreach ($vs as $v) if ($v['id'] === $vid) return $v; return false;
}
function priced_lines(array $items, array $products): array {
  $errors = []; $lines = []; $bulky = false; $byId = array_column($products['products'], null, 'id'); $seen = []; $kg = 0.0; $m3 = 0.0; $kgKnown = true; $m3Known = true;
  foreach ($items as $it) {
    $id = (string)($it['id'] ?? ''); $vid = isset($it['variant']) && $it['variant'] !== '' ? (string)$it['variant'] : null; $qty = (int)($it['qty'] ?? 0); $p = $byId[$id] ?? null;
    if (isset($seen[$id . '|' . $vid])) { $errors[] = 'Produit en double dans le panier.'; continue; } $seen[$id . '|' . $vid] = 1;
    if (!$p || ($p['status'] ?? 'published') === 'draft') { $errors[] = "Produit indisponible : $id."; continue; }
    if ($qty < 1 || $qty > 999) { $errors[] = "Quantité invalide pour {$p['name']}."; continue; }
    $v = product_variant($p, $vid); if ($v === false) { $errors[] = "Choisissez une option valide pour {$p['name']}."; continue; }
    $src = $v ?? $p; $label = $v ? $p['name'] . ' — ' . ($v['label'] ?? $v['id']) : $p['name'];
    $price = $src['price'] ?? null; $stock = $src['stock'] ?? null;
    if (empty($p['sellOnline']) || ($v && array_key_exists('sellOnline', $v) && !$v['sellOnline']) || $price === null || $stock === null) { $errors[] = "$label n’est pas vendable en ligne : demandez un devis."; continue; }
    if ($stock < $qty) { $errors[] = "Stock insuffisant pour $label (disponible : $stock)."; continue; }
    $u = cents($price); $w = $src['weightKg'] ?? $p['weightKg'] ?? null; $vol = $src['volumeM3'] ?? $p['volumeM3'] ?? null;
    if (is_numeric($w)) $kg += (float)$w * $qty; else $kgKnown = false; if (is_numeric($vol)) $m3 += (float)$vol * $qty; else $m3Known = false;
    $lines[] = ['id' => $id, 'variant' => $v['id'] ?? null, 'name' => $label, 'unit' => $src['unit'] ?? $p['unit'] ?? null, 'reference' => $src['sku'] ?? $p['reference'] ?? null, 'unit_cents' => $u, 'qty' => $qty, 'total_cents' => $u * $qty];
    if (!empty($p['transportQuote'])) $bulky = true;
  }
  if (!$lines && !$errors) $errors[] = 'Panier vide.';
  return ['lines' => $lines, 'errors' => $errors, 'bulky' => $bulky, 'cargo' => ['kg' => $kgKnown ? round($kg, 3) : null, 'm3' => $m3Known ? round($m3, 4) : null]];
}
function dept_of(string $postcode): string { $pc = preg_replace('/\s/', '', $postcode); if (preg_match('/^(97|98)\d{3}$/', $pc)) return substr($pc, 0, 3); return substr($pc, 0, 2); }
// Livraison : retrait (si autorisé) ou livraison selon minimum + grille. AUCUN tarif par défaut.
// Chaque ligne de grille peut cumuler : départements, poids max (kg), volume max (m³), distance max (km, via la table « distanceKm » par département).
// Une donnée manquante (poids/volume du produit, distance du département) n'est jamais devinée : la commande passe alors en « devis transport ».
function delivery_calc(array $S, int $subtotalCents, string $mode, string $postcode, bool $bulky, array $cargo = ['kg' => null, 'm3' => null]): array {
  $d = $S['delivery'] ?? [];
  if ($mode === 'pickup') { if (($d['pickupAtWorkshop'] ?? null) !== true) return ['error' => 'Le retrait à l’atelier n’est pas proposé pour le moment.']; return ['fee_cents' => 0, 'zone' => 'Retrait à l’atelier', 'needsQuote' => false]; }
  if ($mode !== 'delivery') return ['error' => 'Mode de livraison invalide.'];
  $min = $d['minOrderAmount'] ?? null; if ($min === null) return ['error' => 'La livraison n’est pas encore configurée : choisissez le retrait ou demandez un devis.'];
  if ($subtotalCents < cents($min)) return ['error' => 'Livraison à partir de ' . number_format((float)$min, 2, ',', ' ') . ' € de commande.'];
  if (!preg_match('/^\d{5}$/', preg_replace('/\s/', '', $postcode))) return ['error' => 'Code postal de livraison invalide.'];
  $dep = dept_of($postcode); $km = $d['distanceKm'][$dep] ?? null; $km = is_numeric($km) ? (float)$km : null; $unknown = false;
  foreach ($d['pricing'] ?? [] as $row) {
    if (($row['price'] ?? null) === null) continue;
    $deps = array_map('trim', $row['departments'] ?? []); $maxKm = $row['maxKm'] ?? null;
    if ($deps ? !in_array($dep, $deps, true) : $maxKm === null) continue;
    if (($row['maxKg'] ?? null) !== null) { if ($cargo['kg'] === null) { $unknown = true; continue; } if ($cargo['kg'] > (float)$row['maxKg']) continue; }
    if (($row['maxM3'] ?? null) !== null) { if ($cargo['m3'] === null) { $unknown = true; continue; } if ($cargo['m3'] > (float)$row['maxM3']) continue; }
    if ($maxKm !== null) { if ($km === null) { $unknown = true; continue; } if ($km > (float)$maxKm) continue; }
    if ($bulky) return ['fee_cents' => null, 'zone' => $row['zone'], 'needsQuote' => true];
    return ['fee_cents' => cents($row['price']), 'zone' => $row['zone'], 'needsQuote' => false, 'note' => $row['note'] ?? ''];
  }
  if ($unknown) return ['fee_cents' => null, 'zone' => 'À chiffrer (poids, volume ou distance non renseignés)', 'needsQuote' => true];
  return ['error' => 'Zone ou gabarit non desservi automatiquement : demandez un devis de transport.'];
}
function totals(array $S, array $priced, string $mode, string $postcode): array {
  $sub = array_sum(array_column($priced['lines'], 'total_cents')); $del = delivery_calc($S, $sub, $mode, $postcode, $priced['bulky'], $priced['cargo']);
  if (isset($del['error'])) return ['error' => $del['error'], 'subtotal_cents' => $sub];
  $vat = $S['vatRate'] ?? null; $total = $del['needsQuote'] ? null : $sub + $del['fee_cents'];
  return ['subtotal_cents' => $sub, 'fee_cents' => $del['fee_cents'], 'zone' => $del['zone'], 'needsQuote' => $del['needsQuote'], 'total_cents' => $total, 'vatRate' => $vat, 'note' => $del['note'] ?? ''];
}
function new_reference(PDO $pdo, string $prefix): string { for ($i = 0; $i < 8; $i++) { $r = $prefix . '-' . gmdate('Y') . '-' . strtoupper(bin2hex(random_bytes(3))); $c = $pdo->prepare('SELECT 1 FROM orders WHERE reference=?'); $c->execute([$r]); if (!$c->fetch()) return $r; } throw new RuntimeException('ref'); }
function order_event(PDO $pdo, int $id, string $status, string $note = '', bool $internal = false, ?string $actor = null): void { $pdo->prepare('INSERT INTO order_events(order_id,status,note,ts,internal,actor) VALUES(?,?,?,?,?,?)')->execute([$id, $status, $note, gmdate('c'), (int)$internal, $actor]); $pdo->prepare('UPDATE orders SET status=?, updated_at=? WHERE id=?')->execute([$status, gmdate('c'), $id]); }
function adjust_stock(array $lines, int $sign): bool { // $sign=-1 : réserver ; +1 : restituer. Verrouillé, relit le stock réel (produit ou variante).
  return with_lock(function () use ($lines, $sign) { $P = read_data('products'); $slot = function (array &$p, array $l): ?array { if (!empty($l['variant'])) { foreach ($p['variants'] as &$v) if ($v['id'] === $l['variant']) return [&$v]; return null; } return [&$p]; };
    foreach ($lines as $l) foreach ($P['products'] as &$p) if ($p['id'] === $l['id'] && ($t = $slot($p, $l)) && isset($t[0]['stock']) && $t[0]['stock'] !== null && $sign < 0 && $t[0]['stock'] < $l['qty']) return false; unset($p, $v, $t);
    foreach ($lines as $l) foreach ($P['products'] as &$p) if ($p['id'] === $l['id'] && ($t = $slot($p, $l)) && isset($t[0]['stock']) && $t[0]['stock'] !== null) $t[0]['stock'] += $sign * $l['qty']; unset($p, $v, $t);
    write_data('products', $P); return true; });
}
// Libération de la réservation, UNE seule fois par commande (annulation, expiration…). Retourne true si du stock a été restitué.
function release_order_stock(PDO $pdo, array $o): bool {
  $c = $pdo->prepare('UPDATE orders SET stock_released=1 WHERE id=? AND stock_released=0'); $c->execute([$o['id']]); if ($c->rowCount() !== 1) return false;
  adjust_stock(json_decode($o['items'], true) ?: [], +1); return true;
}
function reservation_minutes(array $S): int { $m = $S['shop']['reservationMinutes'] ?? null; return is_numeric($m) && $m >= 5 && $m <= 10080 ? (int)$m : 60; }
// Commandes « en attente de paiement » dont la réservation est échue (abandon, paiement échoué non relancé) : statut « expirée » + stock restitué.
// Appelée à chaque requête de commande/suivi/admin, et par scripts/cron-expire.php (tâche planifiée Hostinger conseillée).
function release_expired(PDO $pdo): int {
  $s = $pdo->prepare("SELECT * FROM orders WHERE status=? AND payment_status IN ('unpaid','failed') AND expires_at IS NOT NULL AND expires_at < ? AND stock_released=0"); $s->execute([ST_ATTENTE, time()]); $n = 0;
  foreach ($s->fetchAll() as $o) { release_order_stock($pdo, $o); $pdo->prepare('UPDATE orders SET cancel_reason=? WHERE id=?')->execute(['expirée', $o['id']]); order_event($pdo, (int)$o['id'], ST_ANNULE, 'Réservation expirée sans paiement : commande annulée, stock restitué.'); mail_order_expired($o); $n++; }
  return $n;
}

// ---- E-mails transactionnels (texte brut, consignés dans mail_outbox ; aucun contenu commercial inventé) ----
function order_link(array $o): string { return site_url(($o['profile'] === 'B2B' ? 'professionnels' : 'particuliers') . '/suivi-commande/?ref=' . $o['reference'] . '&t=' . $o['tracking_token']); }
function order_money($v): string { return $v === null ? 'à chiffrer' : number_format((float)$v, 2, ',', ' ') . ' €'; }
function mail_order_confirmation(array $o): bool {
  $name = json_decode($o['customer'], true)['firstname'] ?? ''; $test = $o['test'] ? "\n⚠ MODE TEST : aucune somme n'est réellement débitée.\n" : '';
  $lines = ''; foreach (json_decode($o['items'], true) ?: [] as $l) $lines .= ' - ' . $l['qty'] . ' × ' . $l['name'] . "\n";
  return queue_mail($o['email'], 'Votre commande ' . $o['reference'] . ' — Atelier Farrusseng', "Bonjour $name,\n\nNous avons enregistré votre commande " . $o['reference'] . ".\n$test\n$lines\nTotal : " . order_money($o['total']) . ($o['total'] === null ? " (frais de transport à chiffrer : aucun paiement n'est demandé pour l'instant)" : '') . "\n\nSuivre votre commande : " . order_link($o) . "\n\nAtelier Farrusseng", 'order_confirmation', $o['reference']);
}
function mail_order_paid(array $o): bool { return queue_mail($o['email'], 'Paiement reçu — commande ' . $o['reference'], "Bonjour,\n\nNous avons bien reçu le paiement de votre commande " . $o['reference'] . ' (' . order_money($o['total']) . ").\n" . ($o['test'] ? "⚠ MODE TEST : paiement simulé, aucune somme débitée.\n" : '') . "\nSuivi : " . order_link($o) . "\n\nAtelier Farrusseng", 'order_paid', $o['reference']); }
function mail_order_failed(array $o): bool { return queue_mail($o['email'], 'Paiement non abouti — commande ' . $o['reference'], "Bonjour,\n\nLe paiement de votre commande " . $o['reference'] . " n'a pas abouti ; aucune somme n'a été débitée. Votre réservation est conservée jusqu'à son expiration.\nContactez l'atelier si le problème persiste.\n\nSuivi : " . order_link($o) . "\n\nAtelier Farrusseng", 'payment_failed', $o['reference']); }
function mail_order_expired(array $o): bool { return queue_mail($o['email'], 'Commande ' . $o['reference'] . ' expirée', "Bonjour,\n\nVotre commande " . $o['reference'] . " n'a pas été payée dans le délai de réservation : elle a expiré et les articles ont été remis en stock. Aucune somme n'a été débitée.\nVous pouvez repasser commande sur le site.\n\nAtelier Farrusseng", 'order_expired', $o['reference']); }
function mail_order_status(array $o, string $status, string $note = ''): bool { return queue_mail($o['email'], 'Commande ' . $o['reference'] . ' : ' . $status, "Bonjour,\n\nLe statut de votre commande " . $o['reference'] . " est maintenant : $status.\n" . ($note !== '' ? "\nMessage de l'atelier : $note\n" : '') . "\nSuivi : " . order_link($o) . "\n\nAtelier Farrusseng", 'order_status', $o['reference']); }

// =====================================================================================
//  PAIEMENT PAR VIREMENT : registre des encaissements, paiements partiels, acomptes/soldes
//  Règle d'or : seule une confirmation MANUELLE de l'administration (après contrôle du relevé bancaire) enregistre un encaissement.
//  Un « virement signalé » par le client (payment_notices) n'est qu'une information : il ne modifie jamais le statut ni le solde.
// =====================================================================================
function money_c(?int $c): string { return $c === null ? 'à chiffrer' : number_format($c / 100, 2, ',', ' ') . ' €'; }
function fr_dt(int $ts): string { return (new DateTime('@' . $ts))->setTimezone(new DateTimeZone('Europe/Paris'))->format('d/m/Y à H\hi'); }
function order_total_cents(array $o): ?int { return $o['total'] === null ? null : cents($o['total']); }
function order_paid_cents(PDO $pdo, int $oid): int { $q = $pdo->prepare("SELECT COALESCE(SUM(amount_cents),0) FROM payments WHERE order_id=? AND reversed_at IS NULL AND status IN ('confirmed','paid','paid_test')"); $q->execute([$oid]); return (int)$q->fetchColumn(); }
// Une commande par virement accepte un encaissement tant qu'un solde reste dû et qu'elle n'est ni annulée ni en attente de validation (le solde d'une fabrication peut être réglé en cours de fabrication ou à la livraison).
function order_accepts_payment(array $o): bool { return $o['payment_method'] === 'bank_transfer' && !in_array($o['status'], [ST_RECU, ST_VALID, ST_ANNULE], true) && $o['total'] !== null && order_paid_cents(db(), (int)$o['id']) < order_total_cents($o); }
function order_schedule(array $o): array { $sc = json_decode((string)($o['schedule'] ?? ''), true); if (is_array($sc) && $sc) return $sc; $t = order_total_cents($o); return $t === null ? [] : [['label' => 'Paiement intégral', 'amount_cents' => $t, 'due' => null]]; }
// Montant à régler maintenant : première échéance (cumulée) pas encore couverte par les encaissements.
function amount_due_now(array $o, int $paid): array { $cum = 0; foreach (order_schedule($o) as $i => $it) { $cum += (int)$it['amount_cents']; if ($paid < $cum) return ['label' => $it['label'], 'amount_cents' => $cum - $paid, 'due' => $it['due'] ?? null, 'index' => $i]; } return ['label' => null, 'amount_cents' => 0, 'due' => null, 'index' => null]; }
function site_phone(): string { return (string)(read_data('site')['phone'] ?? ''); }

// Recalcule payment_status + statut après un encaissement / une annulation d'encaissement (commandes virement uniquement).
function sync_order_payment(PDO $pdo, int $oid): array {
  $q = $pdo->prepare('SELECT * FROM orders WHERE id=?'); $q->execute([$oid]); $o = $q->fetch(); $paid = order_paid_cents($pdo, $oid); $total = order_total_cents($o);
  if ($o['payment_method'] !== 'bank_transfer' || $total === null) return ['status' => $o['status'], 'changed' => false, 'paid' => $paid, 'total' => $total];
  $ps = $paid <= 0 ? 'unpaid' : ($paid >= $total ? 'paid' : 'partial'); $st = $o['status']; $new = $st;
  if ($ps === 'paid' && in_array($st, [ST_RECU, ST_ATTENTE, ST_ACOMPTE], true)) $new = ST_PAYE;
  elseif ($ps === 'partial' && in_array($st, [ST_RECU, ST_ATTENTE, ST_PAYE], true)) $new = ST_ACOMPTE;
  elseif ($ps === 'unpaid' && in_array($st, [ST_ACOMPTE, ST_PAYE], true)) $new = ST_ATTENTE;
  $pdo->prepare('UPDATE orders SET payment_status=?, status=?, updated_at=? WHERE id=?')->execute([$ps, $new, gmdate('c'), $oid]);
  return ['status' => $new, 'changed' => $new !== $st, 'paid' => $paid, 'total' => $total, 'payment_status' => $ps];
}
// Enregistre un encaissement CONFIRMÉ (appelé uniquement par l'administration autorisée). Retourne ['ok'=>true,...] ou ['ok'=>false,'error'=>...].
function record_bank_payment(PDO $pdo, array $o, array $in, string $actor): array {
  if ($o['payment_method'] !== 'bank_transfer') return ['ok' => false, 'error' => 'Cette commande n’est pas réglée par virement.'];
  $total = order_total_cents($o); if ($total === null) return ['ok' => false, 'error' => 'Montant total non chiffré : validez d’abord la commande.'];
  if (!order_accepts_payment($o)) return ['ok' => false, 'error' => 'Aucun encaissement à enregistrer : la commande est « ' . $o['status'] . ' » ou déjà intégralement réglée.'];
  $amt = (int)($in['amount_cents'] ?? 0); if ($amt <= 0) return ['ok' => false, 'error' => 'Montant invalide.'];
  $date = (string)($in['received_on'] ?? ''); $d = DateTime::createFromFormat('!Y-m-d', $date); if (!$d || $d->format('Y-m-d') !== $date || $date > gmdate('Y-m-d', time() + 86400)) return ['ok' => false, 'error' => 'Date de réception invalide (pas de date future).'];
  $type = in_array($in['transfer_type'] ?? '', ['classique', 'instantané'], true) ? $in['transfer_type'] : null; if (!$type) return ['ok' => false, 'error' => 'Type de virement requis (classique ou instantané).'];
  $bref = clean((string)($in['bank_ref'] ?? ''), 120);
  $pdo->exec('BEGIN IMMEDIATE');
  try {
    $paid = order_paid_cents($pdo, (int)$o['id']); if ($paid + $amt > $total) { $pdo->exec('ROLLBACK'); return ['ok' => false, 'error' => 'Montant supérieur au solde dû (' . money_c($total - $paid) . ') : saisissez le montant exact ou traitez le trop-perçu hors site.']; }
    if ($bref !== '') { $c = $pdo->prepare("SELECT COUNT(*) FROM payments WHERE method='bank_transfer' AND bank_ref=? AND reversed_at IS NULL"); $c->execute([$bref]); if ($c->fetchColumn()) { $pdo->exec('ROLLBACK'); return ['ok' => false, 'error' => 'Cette référence bancaire est déjà imputée sur un encaissement.']; } }
    $due = amount_due_now($o, $paid); $sch = order_schedule($o);
    $kind = $paid + $amt >= $total ? (count($sch) > 1 ? 'solde' : 'intégral') : (count($sch) > 1 && $due['label'] && $amt === $due['amount_cents'] ? slugify_kind((string)$due['label']) : 'partiel');
    $pdo->prepare("INSERT INTO payments(order_id,provider,provider_ref,amount_cents,status,ts,method,kind,received_on,confirmed_by,bank_ref,transfer_type,note) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)")
      ->execute([$o['id'], 'virement', 'vir-' . bin2hex(random_bytes(8)), $amt, 'confirmed', gmdate('c'), 'bank_transfer', $kind, $date, $actor, $bref ?: null, $type, clean((string)($in['note'] ?? ''), 300) ?: null]);
    $pid = (int)$pdo->lastInsertId(); $r = sync_order_payment($pdo, (int)$o['id']);
    order_event($pdo, (int)$o['id'], $r['status'], 'Paiement reçu par virement : ' . money_c($amt) . " ($kind). " . ($r['paid'] >= $r['total'] ? 'Commande intégralement réglée.' : 'Reste à régler : ' . money_c($r['total'] - $r['paid']) . '.'), false, $actor);
    if (!empty($in['notice_id'])) $pdo->prepare("UPDATE payment_notices SET status='vérifié', handled_by=?, handled_at=? WHERE id=? AND order_id=?")->execute([$actor, gmdate('c'), (int)$in['notice_id'], $o['id']]);
    $pdo->exec('COMMIT');
  } catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->exec('ROLLBACK'); error_log('record payment: ' . $e->getMessage()); return ['ok' => false, 'error' => 'Erreur interne : aucun encaissement enregistré.']; }
  $q = $pdo->prepare('SELECT * FROM orders WHERE id=?'); $q->execute([$o['id']]); $o2 = $q->fetch(); $mailed = mail_payment_received($o2, $amt, $r['paid'], $r['total']);
  return ['ok' => true, 'payment_id' => $pid, 'amount_cents' => $amt, 'kind' => $kind, 'status' => $r['status'], 'paid' => $r['paid'], 'total' => $r['total'], 'mailed' => $mailed];
}
function slugify_kind(string $l): string { $l = mb_strtolower($l); return str_contains($l, 'acompte') ? 'acompte' : (str_contains($l, 'solde') ? 'solde' : 'échéance'); }
// Annule une écriture d'encaissement saisie par erreur (jamais supprimée : conservée au registre, marquée annulée).
function reverse_bank_payment(PDO $pdo, array $o, int $paymentId, string $reason, string $actor): array {
  if (trim($reason) === '') return ['ok' => false, 'error' => 'Motif d’annulation obligatoire.'];
  $q = $pdo->prepare("SELECT * FROM payments WHERE id=? AND order_id=? AND method='bank_transfer' AND reversed_at IS NULL"); $q->execute([$paymentId, $o['id']]); $p = $q->fetch(); if (!$p) return ['ok' => false, 'error' => 'Encaissement introuvable ou déjà annulé.'];
  if (in_array($o['status'], ST_BEYOND_PAYMENT, true)) return ['ok' => false, 'error' => 'La commande est déjà en production ou terminée : traitez la correction avec la comptabilité (statut à rétrograder d’abord).'];
  $pdo->prepare('UPDATE payments SET reversed_at=?, reversed_by=?, reversal_reason=? WHERE id=?')->execute([gmdate('c'), $actor, clean($reason, 300), $paymentId]);
  $r = sync_order_payment($pdo, (int)$o['id']); order_event($pdo, (int)$o['id'], $r['status'], 'Correction : un encaissement de ' . money_c((int)$p['amount_cents']) . ' a été annulé par l’atelier (erreur de saisie).', false, $actor); order_event($pdo, (int)$o['id'], $r['status'], 'Motif interne : ' . clean($reason, 300), true, $actor);
  return ['ok' => true, 'status' => $r['status']];
}
// Annulation : statut « Annulée », stock restitué une seule fois. Si des sommes ont été encaissées, le remboursement reste à traiter HORS site.
function cancel_order(PDO $pdo, array $o, string $reason, string $actor, string $note = ''): array {
  if ($o['status'] === ST_ANNULE) return ['ok' => false, 'error' => 'Déjà annulée.'];
  $paid = order_paid_cents($pdo, (int)$o['id']); $released = release_order_stock($pdo, $o);
  $pdo->prepare('UPDATE orders SET cancel_reason=? WHERE id=?')->execute([$reason, $o['id']]);
  order_event($pdo, (int)$o['id'], ST_ANNULE, $note !== '' ? $note : 'Commande annulée.' . ($paid > 0 ? ' Des sommes ont été reçues : l’atelier vous contactera pour le suivi.' : ''), false, $actor);
  if ($paid > 0) order_event($pdo, (int)$o['id'], ST_ANNULE, 'REMBOURSEMENT À TRAITER HORS SITE : ' . money_c($paid) . ' encaissés.', true, $actor);
  $q = $pdo->prepare('SELECT * FROM orders WHERE id=?'); $q->execute([$o['id']]); mail_order_cancelled($q->fetch(), $paid);
  return ['ok' => true, 'stock_released' => $released, 'paid_cents' => $paid];
}

// ---- Instructions de virement (jamais dans un fichier statique : servies par l'API à qui détient la référence ET le jeton) ----
function bank_payload(PDO $pdo, array $o): ?array {
  if (!order_accepts_payment($o)) return null;
  $b = bank_get(); if (!iban_valid($b['iban'])) return null; $paid = order_paid_cents($pdo, (int)$o['id']); $due = amount_due_now($o, $paid);
  return ['holder' => $b['holder'], 'iban' => iban_fmt($b['iban']), 'bic' => strtoupper(preg_replace('/\s/', '', $b['bic'])), 'bankName' => $b['bankName'], 'reference' => $o['reference'], 'amountDueCents' => $due['amount_cents'], 'dueLabel' => $due['label'], 'dueDate' => $due['due'],
    'acceptInstant' => (bool)$b['acceptInstant'], 'note' => $b['instructions'], 'expiresAt' => $o['expires_at'] ? gmdate('c', (int)$o['expires_at']) : null, 'test' => (bool)$o['test'], 'phone' => site_phone()];
}
function order_recap_text(array $o): string {
  $t = ''; foreach (json_decode($o['items'], true) ?: [] as $l) $t .= ' - ' . $l['qty'] . ' × ' . $l['name'] . ' : ' . money_c((int)$l['total_cents']) . "\n";
  $t .= ' - Livraison / retrait (' . ($o['delivery_zone'] ?: $o['delivery_mode']) . ') : ' . ($o['delivery_fee'] === null ? 'à chiffrer' : money_c(cents($o['delivery_fee']))) . "\n"; return $t . 'Total TTC : ' . money_c(order_total_cents($o)) . "\n";
}
function mail_bank_instructions(array $o): bool {
  $pdo = db(); $bp = bank_payload($pdo, $o); if (!$bp) return false; $name = json_decode($o['customer'], true)['firstname'] ?? ''; $paid = order_paid_cents($pdo, (int)$o['id']); $sch = order_schedule($o);
  $body = "Bonjour $name,\n\n" . ($o['test'] ? "⚠ COMMANDE DE TEST : ne faites AUCUN virement.\n\n" : '') . 'Voici le récapitulatif de votre commande ' . $o['reference'] . " :\n" . order_recap_text($o);
  if (count($sch) > 1) { $body .= "\nÉchéancier :\n"; foreach ($sch as $it) $body .= ' - ' . $it['label'] . ' : ' . money_c((int)$it['amount_cents']) . (!empty($it['due']) ? ' (avant le ' . $it['due'] . ')' : '') . "\n"; }
  $body .= "\n=== PAIEMENT PAR VIREMENT ===\nMontant à virer maintenant : " . money_c($bp['amountDueCents']) . ($bp['dueLabel'] && count($sch) > 1 ? ' (' . $bp['dueLabel'] . ')' : '') . ($paid > 0 ? ' — déjà reçu : ' . money_c($paid) : '') . "\nBénéficiaire : {$bp['holder']}\nIBAN : {$bp['iban']}\nBIC : {$bp['bic']}\n" . ($bp['bankName'] ? "Banque : {$bp['bankName']}\n" : '') . "Libellé / référence À INDIQUER OBLIGATOIREMENT : {$bp['reference']}\n";
  $body .= $bp['acceptInstant'] ? "\nVirement classique ou virement instantané (si votre banque le propose) : les deux sont acceptés, avec la même référence.\n" : "\nVirement SEPA classique.\n";
  if ($bp['note']) $body .= "\n" . $bp['note'] . "\n";
  if ($o['expires_at'] && !$o['test']) $body .= "\nVos articles sont réservés jusqu'au " . fr_dt((int)$o['expires_at']) . '. Sans paiement reçu à cette date, la commande sera annulée et les articles remis en vente.' . "\n";
  $body .= "\nIMPORTANT : votre commande n'est confirmée qu'à la RÉCEPTION EFFECTIVE du virement sur le compte de l'atelier (vérifiée par l'atelier). Un ordre de virement ou un justificatif ne suffit pas.\nEn cas de doute sur ces coordonnées, appelez l'atelier" . ($bp['phone'] ? ' au ' . $bp['phone'] : '') . " avant de payer.\n\nSuivre la commande / signaler votre virement : " . order_link($o) . "\n\nAtelier Farrusseng";
  return queue_mail($o['email'], ($o['test'] ? '[TEST] ' : '') . 'Instructions de paiement par virement — commande ' . $o['reference'], $body, 'bank_instructions', $o['reference']);
}
function mail_payment_received(array $o, int $amt, int $paid, ?int $total): bool {
  $full = $total !== null && $paid >= $total; $name = json_decode($o['customer'], true)['firstname'] ?? '';
  return queue_mail($o['email'], ($o['test'] ? '[TEST] ' : '') . ($full ? 'Paiement intégral reçu' : 'Paiement partiel reçu') . ' — commande ' . $o['reference'], "Bonjour $name,\n\n" . ($o['test'] ? "⚠ COMMANDE DE TEST.\n\n" : '') . 'Nous avons bien reçu votre virement de ' . money_c($amt) . ' pour la commande ' . $o['reference'] . ".\n" . ($full ? "Votre commande est intégralement réglée.\n" : 'Total reçu : ' . money_c($paid) . ' — reste à régler : ' . money_c($total - $paid) . ".\n") . "\nSuivi : " . order_link($o) . "\n\nAtelier Farrusseng", 'payment_received', $o['reference']);
}
function mail_notice_ack(array $o): bool { return queue_mail($o['email'], 'Virement signalé — commande ' . $o['reference'], "Bonjour,\n\nNous avons bien enregistré votre signalement de virement pour la commande " . $o['reference'] . ".\nATTENTION : ce signalement n'est pas une confirmation de paiement. La commande n'est confirmée qu'une fois le virement effectivement reçu sur le compte de l'atelier (vérification manuelle) ; vous recevrez alors un e-mail.\n\nSuivi : " . order_link($o) . "\n\nAtelier Farrusseng", 'notice_ack', $o['reference']); }
function mail_payment_reminder(array $o): bool { $pdo = db(); $due = amount_due_now($o, order_paid_cents($pdo, (int)$o['id'])); return queue_mail($o['email'], 'Rappel : paiement en attente — commande ' . $o['reference'], "Bonjour,\n\nNous n'avons pas encore reçu le virement de " . money_c($due['amount_cents']) . ' pour la commande ' . $o['reference'] . ".\n" . ($o['expires_at'] ? 'Vos articles sont réservés jusqu\'au ' . fr_dt((int)$o['expires_at']) . ".\n" : '') . "Instructions de paiement : " . order_link($o) . "\n(Si vous avez déjà payé, ne tenez pas compte de ce message : la réception est vérifiée manuellement.)\n\nAtelier Farrusseng", 'payment_reminder', $o['reference']); }
function mail_order_cancelled(array $o, int $paid): bool { return queue_mail($o['email'], 'Commande ' . $o['reference'] . ' annulée', "Bonjour,\n\nVotre commande " . $o['reference'] . " a été annulée" . ($o['cancel_reason'] === 'expirée' ? ' (délai de paiement dépassé)' : '') . ".\n" . ($paid > 0 ? 'Des sommes (' . money_c($paid) . ") ont déjà été reçues : l'atelier vous contactera.\n" : "Aucune somme n'a été reçue.\n") . "\nAtelier Farrusseng", 'order_cancelled', $o['reference']); }
// Rappels automatiques (si `reminderHours` est configuré) : une seule fois, X heures avant l'expiration de la réservation.
function send_payment_reminders(PDO $pdo): int {
  $h = bank_get()['reminderHours']; if (!is_numeric($h) || $h <= 0) return 0; $n = 0;
  $s = $pdo->prepare("SELECT * FROM orders WHERE status=? AND payment_method='bank_transfer' AND test=0 AND expires_at IS NOT NULL AND reminder_sent_at IS NULL AND expires_at - ? < ? AND expires_at > ?"); $s->execute([ST_ATTENTE, (int)($h * 3600), time(), time()]);
  foreach ($s->fetchAll() as $o) { if (mail_payment_reminder($o)) { $pdo->prepare('UPDATE orders SET reminder_sent_at=? WHERE id=?')->execute([gmdate('c'), $o['id']]); $n++; } }
  return $n;
}
