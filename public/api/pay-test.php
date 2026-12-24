<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
// PAIEMENT SIMULÉ — uniquement si payment_mode=test dans la configuration serveur. N'effectue aucun débit réel.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false], 405);
if (cfg('payment_mode') !== 'test') json_out(['ok' => false, 'error' => 'Le paiement de test n’est pas activé.'], 403);
if (rate_limited('paytest', 20, 3600)) json_out(['ok' => false, 'error' => 'Trop de requêtes.'], 429);
try { release_expired(db()); } catch (Throwable $e) { error_log('expire: ' . $e->getMessage()); }
$in = json_decode((string)file_get_contents('php://input'), true) ?: []; $pdo = db();
$s = $pdo->prepare('SELECT * FROM orders WHERE reference=?'); $s->execute([(string)($in['reference'] ?? '')]); $o = $s->fetch();
if (!$o || !hash_equals($o['tracking_token'], (string)($in['token'] ?? ''))) json_out(['ok' => false, 'error' => 'Commande introuvable.'], 404);
if (!$o['test'] || $o['total'] === null) json_out(['ok' => false, 'error' => 'Commande non payable en mode test.'], 409);
if ($o['payment_status'] === 'paid_test') json_out(['ok' => true, 'status' => $o['status'], 'already' => true]);
if ($o['payment_method'] === 'bank_transfer') json_out(['ok' => false, 'error' => 'Cette commande se règle par virement.'], 409);
if ($o['status'] === ST_ANNULE) json_out(['ok' => false, 'error' => 'Cette commande est annulée' . ($o['cancel_reason'] === 'expirée' ? ' (expirée : réservation libérée, aucun débit)' : '') . '. Passez une nouvelle commande.'], 409);
if ($o['status'] !== ST_ATTENTE) json_out(['ok' => false, 'error' => 'Statut incompatible.'], 409);
$pdo->prepare("UPDATE orders SET payment_status='paid_test' WHERE id=?")->execute([$o['id']]);
$pdo->prepare('INSERT OR IGNORE INTO payments(order_id,provider,provider_ref,amount_cents,status,ts) VALUES(?,?,?,?,?,?)')->execute([$o['id'], 'test', 'test-' . $o['reference'], cents($o['total']), 'paid_test', gmdate('c')]);
order_event($pdo, (int)$o['id'], ST_PAYE, 'Paiement SIMULÉ (TEST) — aucun débit réel.');
$o['payment_status'] = 'paid_test'; mail_order_paid($o);
json_out(['ok' => true, 'status' => ST_PAYE . ' (TEST)']);
