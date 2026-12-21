<?php
declare(strict_types=1);
// Calculs de commande CÔTÉ SERVEUR : prix, stock, livraison, totaux. Le navigateur n'est jamais cru sur les montants.
function shop_state(): array {
  $S = read_data('site'); $mode = (string)cfg('payment_mode', 'off');
  $open = ($S['shop']['enabled'] ?? false) === true && in_array($mode, ['test', 'live'], true);
  return ['site' => $S, 'mode' => $mode, 'open' => $open];
}
function cents(float|int|string $eur): int { return (int)round(((float)$eur) * 100); }
function priced_lines(array $items, array $products): array {
  $errors = []; $lines = []; $bulky = false; $byId = array_column($products['products'], null, 'id'); $seen = [];
  foreach ($items as $it) {
    $id = (string)($it['id'] ?? ''); $qty = (int)($it['qty'] ?? 0); $p = $byId[$id] ?? null;
    if (isset($seen[$id])) { $errors[] = 'Produit en double dans le panier.'; continue; } $seen[$id] = 1;
    if (!$p || ($p['status'] ?? 'published') === 'draft') { $errors[] = "Produit indisponible : $id."; continue; }
    if ($qty < 1 || $qty > 999) { $errors[] = "Quantité invalide pour {$p['name']}."; continue; }
    if (empty($p['sellOnline']) || !isset($p['price']) || $p['price'] === null || !isset($p['stock']) || $p['stock'] === null) { $errors[] = "{$p['name']} n’est pas vendable en ligne : demandez un devis."; continue; }
    if ($p['stock'] < $qty) { $errors[] = "Stock insuffisant pour {$p['name']} (disponible : {$p['stock']})."; continue; }
    $u = cents($p['price']); $lines[] = ['id' => $id, 'name' => $p['name'], 'reference' => $p['reference'] ?? null, 'unit_cents' => $u, 'qty' => $qty, 'total_cents' => $u * $qty]; if (!empty($p['transportQuote'])) $bulky = true;
  }
  if (!$lines && !$errors) $errors[] = 'Panier vide.';
  return ['lines' => $lines, 'errors' => $errors, 'bulky' => $bulky];
}
function dept_of(string $postcode): string { $pc = preg_replace('/\s/', '', $postcode); if (preg_match('/^(97|98)\d{3}$/', $pc)) return substr($pc, 0, 3); return substr($pc, 0, 2); }
// Livraison : retrait (si autorisé) ou livraison selon minimum + zone ; jamais de tarif inventé. needsQuote => à chiffrer, aucun paiement.
function delivery_calc(array $S, int $subtotalCents, string $mode, string $postcode, bool $bulky): array {
  $d = $S['delivery'] ?? [];
  if ($mode === 'pickup') { if (($d['pickupAtWorkshop'] ?? null) !== true) return ['error' => 'Le retrait à l’atelier n’est pas proposé pour le moment.']; return ['fee_cents' => 0, 'zone' => 'Retrait à l’atelier', 'needsQuote' => false]; }
  if ($mode !== 'delivery') return ['error' => 'Mode de livraison invalide.'];
  $min = $d['minOrderAmount'] ?? null; if ($min === null) return ['error' => 'La livraison n’est pas encore configurée : choisissez le retrait ou demandez un devis.'];
  if ($subtotalCents < cents($min)) return ['error' => 'Livraison à partir de ' . number_format((float)$min, 2, ',', ' ') . ' € de commande.'];
  if (!preg_match('/^\d{5}$/', preg_replace('/\s/', '', $postcode))) return ['error' => 'Code postal de livraison invalide.'];
  $dep = dept_of($postcode);
  foreach ($d['pricing'] ?? [] as $row) if (($row['price'] ?? null) !== null && in_array($dep, array_map('trim', $row['departments'] ?? []), true)) {
    if ($bulky) return ['fee_cents' => null, 'zone' => $row['zone'], 'needsQuote' => true];
    return ['fee_cents' => cents($row['price']), 'zone' => $row['zone'], 'needsQuote' => false, 'note' => $row['note'] ?? ''];
  }
  return ['error' => 'Zone non desservie automatiquement : demandez un devis de transport.'];
}
function totals(array $S, array $priced, string $mode, string $postcode): array {
  $sub = array_sum(array_column($priced['lines'], 'total_cents')); $del = delivery_calc($S, $sub, $mode, $postcode, $priced['bulky']);
  if (isset($del['error'])) return ['error' => $del['error'], 'subtotal_cents' => $sub];
  $vat = $S['vatRate'] ?? null; $total = $del['needsQuote'] ? null : $sub + $del['fee_cents'];
  return ['subtotal_cents' => $sub, 'fee_cents' => $del['fee_cents'], 'zone' => $del['zone'], 'needsQuote' => $del['needsQuote'], 'total_cents' => $total, 'vatRate' => $vat, 'note' => $del['note'] ?? ''];
}
function new_reference(PDO $pdo, string $prefix): string { for ($i = 0; $i < 8; $i++) { $r = $prefix . '-' . gmdate('Y') . '-' . strtoupper(bin2hex(random_bytes(3))); $c = $pdo->prepare('SELECT 1 FROM orders WHERE reference=?'); $c->execute([$r]); if (!$c->fetch()) return $r; } throw new RuntimeException('ref'); }
function order_event(PDO $pdo, int $id, string $status, string $note = ''): void { $pdo->prepare('INSERT INTO order_events(order_id,status,note,ts) VALUES(?,?,?,?)')->execute([$id, $status, $note, gmdate('c')]); $pdo->prepare('UPDATE orders SET status=?, updated_at=? WHERE id=?')->execute([$status, gmdate('c'), $id]); }
function adjust_stock(array $lines, int $sign): bool { // $sign=-1 : réserver ; +1 : restituer. Verrouillé, relit le stock réel.
  return with_lock(function () use ($lines, $sign) { $P = read_data('products');
    foreach ($lines as $l) foreach ($P['products'] as &$p) if ($p['id'] === $l['id'] && isset($p['stock']) && $p['stock'] !== null) { if ($sign < 0 && $p['stock'] < $l['qty']) return false; } unset($p);
    foreach ($lines as $l) foreach ($P['products'] as &$p) if ($p['id'] === $l['id'] && isset($p['stock']) && $p['stock'] !== null) $p['stock'] += $sign * $l['qty']; unset($p);
    write_data('products', $P); return true; });
}
