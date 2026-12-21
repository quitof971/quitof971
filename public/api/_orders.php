<?php
declare(strict_types=1);
// Calculs de commande CÔTÉ SERVEUR : prix, stock, livraison, totaux. Le navigateur n'est jamais cru sur les montants.
function shop_state(): array {
  $S = read_data('site'); $mode = (string)cfg('payment_mode', 'off');
  $open = ($S['shop']['enabled'] ?? false) === true && in_array($mode, ['test', 'live'], true);
  return ['site' => $S, 'mode' => $mode, 'open' => $open];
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
function order_event(PDO $pdo, int $id, string $status, string $note = ''): void { $pdo->prepare('INSERT INTO order_events(order_id,status,note,ts) VALUES(?,?,?,?)')->execute([$id, $status, $note, gmdate('c')]); $pdo->prepare('UPDATE orders SET status=?, updated_at=? WHERE id=?')->execute([$status, gmdate('c'), $id]); }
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
  $s = $pdo->prepare("SELECT * FROM orders WHERE status='en attente de paiement' AND payment_status IN ('unpaid','failed') AND expires_at IS NOT NULL AND expires_at < ? AND stock_released=0"); $s->execute([time()]); $n = 0;
  foreach ($s->fetchAll() as $o) { release_order_stock($pdo, $o); order_event($pdo, (int)$o['id'], 'expirée', 'Réservation expirée sans paiement : stock restitué.'); mail_order_expired($o); $n++; }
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
