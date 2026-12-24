<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
// Aperçu des montants calculés par le serveur (panier + livraison) avant validation. Aucune écriture.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false], 405);
$st = shop_state(); $in = json_decode((string)file_get_contents('php://input'), true) ?: [];
if (!$st['open']) json_out(['ok' => false, 'error' => 'La commande en ligne n’est pas activée.', 'open' => false], 403);
if (rate_limited('cartq', 120, 3600)) json_out(['ok' => false, 'error' => 'Trop de requêtes.'], 429);
$pr = priced_lines((array)($in['items'] ?? []), read_data('products'));
$out = ['ok' => !$pr['errors'], 'open' => true, 'paymentMode' => $st['mode'], 'methods' => ['card' => $st['card'], 'bank' => $st['bank'], 'bankTest' => $st['bankTest'], 'bankReservationDays' => $st['bank'] ? $st['bankSettings']['reservationDays'] : null, 'bankInstant' => $st['bank'] ? (bool)$st['bankSettings']['acceptInstant'] : false], 'errors' => $pr['errors'], 'lines' => $pr['lines']];
if (!$pr['errors']) { $t = totals($st['site'], $pr, (string)($in['mode'] ?? ''), (string)($in['postcode'] ?? '')); $out += $t; if (isset($t['error'])) $out['deliveryError'] = $t['error']; }
json_out($out);
