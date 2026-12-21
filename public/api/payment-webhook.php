<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
// Réception générique des notifications d'un prestataire de paiement (adaptateur à brancher une fois le prestataire choisi).
// Sécurité : signature HMAC-SHA256 du corps brut (X-Signature), montant vérifié côté serveur, idempotence (provider, event_id).
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false], 405);
if (cfg('payment_mode') !== 'live' || !cfg('payment_webhook_secret')) json_out(['ok' => false, 'error' => 'Paiement réel non activé.'], 403);
$raw = (string)file_get_contents('php://input'); $sig = (string)($_SERVER['HTTP_X_SIGNATURE'] ?? '');
if (!hash_equals(hash_hmac('sha256', $raw, (string)cfg('payment_webhook_secret')), $sig)) json_out(['ok' => false, 'error' => 'Signature invalide.'], 401);
$e = json_decode($raw, true); if (!is_array($e) || empty($e['provider']) || empty($e['event_id']) || empty($e['reference'])) json_out(['ok' => false, 'error' => 'Événement invalide.'], 422);
$pdo = db(); $s = $pdo->prepare('SELECT * FROM orders WHERE reference=?'); $s->execute([(string)$e['reference']]); $o = $s->fetch(); if (!$o) json_out(['ok' => false, 'error' => 'Commande inconnue.'], 404);
$ok = ($e['status'] ?? '') === 'paid';
if ($ok && (int)($e['amount_cents'] ?? -1) !== cents($o['total'] ?? 0)) json_out(['ok' => false, 'error' => 'Montant différent du montant attendu.'], 409);
try { $pdo->prepare('INSERT INTO payments(order_id,provider,provider_ref,amount_cents,status,ts) VALUES(?,?,?,?,?,?)')->execute([$o['id'], clean((string)$e['provider'], 40), clean((string)$e['event_id'], 120), (int)($e['amount_cents'] ?? 0), $ok ? 'paid' : 'failed', gmdate('c')]); }
catch (PDOException $x) { json_out(['ok' => true, 'duplicate' => true]); } // déjà traité
if ($ok && $o['payment_status'] !== 'paid' && !$o['test']) { $pdo->prepare("UPDATE orders SET payment_status='paid' WHERE id=?")->execute([$o['id']]); order_event($pdo, (int)$o['id'], 'payée', 'Paiement confirmé par le prestataire.'); }
json_out(['ok' => true]);
