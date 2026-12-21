<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
// Suivi de commande : référence + (jeton de suivi OU e-mail). Ne renvoie aucune adresse ni donnée personnelle.
if (rate_limited('track', 30, 3600)) json_out(['ok' => false, 'error' => 'Trop de requêtes.'], 429);
$in = $_SERVER['REQUEST_METHOD'] === 'POST' ? (json_decode((string)file_get_contents('php://input'), true) ?: []) : $_GET;
$pdo = db(); try { release_expired($pdo); } catch (Throwable $e) { error_log('expire: ' . $e->getMessage()); } $s = $pdo->prepare('SELECT * FROM orders WHERE reference=?'); $s->execute([strtoupper(trim((string)($in['ref'] ?? '')))]); $o = $s->fetch();
$ok = $o && ((!empty($in['t']) && hash_equals($o['tracking_token'], (string)$in['t'])) || (!empty($in['email']) && hash_equals($o['email'], mb_strtolower(trim((string)$in['email'])))));
if (!$ok) json_out(['ok' => false, 'error' => 'Commande introuvable. Vérifiez la référence et l’e-mail.'], 404);
$ev = $pdo->prepare('SELECT status,note,ts FROM order_events WHERE order_id=? ORDER BY id'); $ev->execute([$o['id']]);
json_out(['ok' => true, 'reference' => $o['reference'], 'status' => $o['status'], 'test' => (bool)$o['test'], 'total' => $o['total'], 'deliveryMode' => $o['delivery_mode'], 'items' => array_map(fn($l) => ['name' => $l['name'], 'qty' => $l['qty']], json_decode($o['items'], true)), 'events' => $ev->fetchAll(), 'created' => $o['created_at']]);
