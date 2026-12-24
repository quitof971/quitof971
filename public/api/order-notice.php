<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
// « Signaler mon virement » : information déclarative du client (date, montant, type, justificatif facultatif).
// Ce signalement N'EST PAS une confirmation de paiement : il ne change ni le statut ni le solde. Seul l'administrateur autorisé enregistre un encaissement.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false], 405);
if (!empty($_POST['website'])) json_out(['ok' => false, 'error' => 'Envoi refusé.'], 422);
if (rate_limited('notice', 8, 3600)) json_out(['ok' => false, 'error' => 'Trop de signalements. Réessayez plus tard ou appelez l’atelier.'], 429);
$pdo = db(); $s = $pdo->prepare('SELECT * FROM orders WHERE reference=?'); $s->execute([strtoupper(trim((string)($_POST['ref'] ?? '')))]); $o = $s->fetch();
if (!$o || !hash_equals($o['tracking_token'], (string)($_POST['t'] ?? ''))) json_out(['ok' => false, 'error' => 'Commande introuvable.'], 404);
if (!order_accepts_payment($o)) json_out(['ok' => false, 'error' => 'Cette commande n’attend pas de virement.'], 409);
$err = []; $type = in_array($_POST['transfer_type'] ?? '', ['classique', 'instantané'], true) ? $_POST['transfer_type'] : null; if (!$type) $err[] = 'Indiquez le type de virement.';
$sent = (string)($_POST['sent_on'] ?? ''); $d = DateTime::createFromFormat('!Y-m-d', $sent); if (!$d || $d->format('Y-m-d') !== $sent || $sent > gmdate('Y-m-d', time() + 86400)) $err[] = 'Date d’émission invalide.';
$amt = ($_POST['amount'] ?? '') === '' ? null : cents(str_replace(',', '.', (string)$_POST['amount'])); if ($amt !== null && ($amt <= 0 || $amt > 100000000)) $err[] = 'Montant invalide.';
$files = validate_uploads('proof', $err, 1);
if ($pdo->query('SELECT COUNT(*) FROM payment_notices WHERE order_id=' . (int)$o['id'])->fetchColumn() >= 10) $err[] = 'Nombre maximal de signalements atteint : contactez l’atelier.';
if ($err) json_out(['ok' => false, 'error' => implode(' ', array_unique($err))], 422);
$stored = $orig = $mime = null; if ($files) { $stored = store_upload($files[0], storage_dir() . '/uploads/' . $o['reference']); $orig = $files[0]['name']; $mime = $files[0]['mime']; }
$pdo->prepare('INSERT INTO payment_notices(order_id,declared_at,amount_cents,transfer_type,sent_on,payer_name,note,stored_name,original_name,mime) VALUES(?,?,?,?,?,?,?,?,?,?)')->execute([$o['id'], gmdate('c'), $amt, $type, $sent, clean((string)($_POST['payer_name'] ?? ''), 120) ?: null, clean((string)($_POST['note'] ?? ''), 500) ?: null, $stored, $orig, $mime]);
order_event($pdo, (int)$o['id'], $o['status'], 'Virement signalé par le client (' . $type . ', émis le ' . $sent . '). En attente de vérification : ce signalement ne vaut pas confirmation de paiement.');
mail_notice_ack($o); queue_mail((string)cfg('notify_email'), 'Virement SIGNALÉ (à vérifier sur le relevé) — ' . $o['reference'] . ($o['test'] ? ' [TEST]' : ''), 'Le client signale un virement ' . $type . ' émis le ' . $sent . ($amt ? ' de ' . money_c($amt) : '') . ' pour ' . $o['reference'] . ". NON confirmé : vérifiez votre relevé bancaire puis confirmez l'encaissement dans l'administration.", 'workshop_payment_notice', $o['reference']);
json_out(['ok' => true, 'message' => 'Signalement enregistré. Il ne vaut pas confirmation : la commande sera confirmée à la réception effective du virement.']);
