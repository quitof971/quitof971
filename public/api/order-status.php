<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
// Suivi de commande : référence + (jeton de suivi OU e-mail). Ne renvoie aucune adresse ni donnée personnelle.
// Les coordonnées bancaires ne sont servies QU'avec le jeton de suivi (jamais avec le seul e-mail), à une commande qui attend un virement.
if (rate_limited('track', 30, 3600)) json_out(['ok' => false, 'error' => 'Trop de requêtes.'], 429);
$in = $_SERVER['REQUEST_METHOD'] === 'POST' ? (json_decode((string)file_get_contents('php://input'), true) ?: []) : $_GET;
$pdo = db(); try { release_expired($pdo); } catch (Throwable $e) { error_log('expire: ' . $e->getMessage()); } $s = $pdo->prepare('SELECT * FROM orders WHERE reference=?'); $s->execute([strtoupper(trim((string)($in['ref'] ?? '')))]); $o = $s->fetch();
$byToken = $o && !empty($in['t']) && hash_equals($o['tracking_token'], (string)$in['t']);
$ok = $o && ($byToken || (!empty($in['email']) && hash_equals($o['email'], mb_strtolower(trim((string)$in['email'])))));
if (!$ok) json_out(['ok' => false, 'error' => 'Commande introuvable. Vérifiez la référence et l’e-mail.'], 404);
$ev = $pdo->prepare('SELECT status,note,ts FROM order_events WHERE order_id=? AND internal=0 ORDER BY id'); $ev->execute([$o['id']]);
$paid = order_paid_cents($pdo, (int)$o['id']); $total = order_total_cents($o); $pay = $pdo->prepare("SELECT amount_cents,kind,received_on,transfer_type FROM payments WHERE order_id=? AND reversed_at IS NULL AND method='bank_transfer' ORDER BY id"); $pay->execute([$o['id']]);
$nt = $pdo->prepare('SELECT declared_at,amount_cents,transfer_type,sent_on,status FROM payment_notices WHERE order_id=? ORDER BY id'); $nt->execute([$o['id']]);
$due = amount_due_now($o, $paid);
json_out(['ok' => true, 'reference' => $o['reference'], 'status' => $o['status'], 'test' => (bool)$o['test'], 'total' => $o['total'], 'paymentMethod' => $o['payment_method'], 'kind' => $o['kind'], 'cancelReason' => $o['cancel_reason'],
  'deliveryMode' => $o['delivery_mode'], 'deliveryFee' => $o['delivery_fee'], 'items' => array_map(fn($l) => ['name' => $l['name'], 'qty' => $l['qty'], 'total' => ($l['total_cents'] ?? 0) / 100], json_decode($o['items'], true)),
  'payment' => ['paidCents' => $paid, 'totalCents' => $total, 'balanceCents' => $total === null ? null : max(0, $total - $paid), 'schedule' => order_schedule($o), 'dueNow' => $due, 'payments' => $pay->fetchAll(), 'notices' => $nt->fetchAll()],
  'bank' => $byToken ? bank_payload($pdo, $o) : null, 'canDeclare' => $byToken && order_accepts_payment($o),
  'events' => $ev->fetchAll(), 'created' => $o['created_at']]);
