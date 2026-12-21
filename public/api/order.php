<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
// Création de commande : tout est recalculé et vérifié côté serveur. Le paiement n'est JAMAIS marqué réussi ici.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
$st = shop_state(); if (!$st['open']) json_out(['ok' => false, 'error' => 'La commande en ligne n’est pas activée. Demandez un devis.'], 403);
if (!empty($_POST['website'])) json_out(['ok' => false, 'error' => 'Envoi refusé (champ anti-spam rempli).'], 422);
if (rate_limited('order', 10, 3600)) json_out(['ok' => false, 'error' => 'Trop de commandes. Réessayez plus tard ou appelez l’atelier.'], 429);
try { release_expired(db()); } catch (Throwable $e) { error_log('expire: ' . $e->getMessage()); }
session_name('af_user'); session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']), 'path' => '/']); session_start();
$S = $st['site']; $method = (string)($_POST['payment_method'] ?? ($st['card'] ? 'card' : 'bank_transfer'));
if (!in_array($method, ['card', 'bank_transfer'], true) || ($method === 'card' && !$st['card']) || ($method === 'bank_transfer' && !$st['bank'])) json_out(['ok' => false, 'error' => 'Mode de paiement indisponible.'], 422);
$pro = (($_POST['audience'] ?? '') === 'b2b'); $profile = $pro ? 'B2B' : 'B2C'; $g = fn(string $k, int $m = 200) => clean($_POST[$k] ?? '', $m); $errors = [];
$items = json_decode((string)($_POST['items'] ?? ''), true); $pr = priced_lines(is_array($items) ? $items : [], read_data('products')); array_push($errors, ...$pr['errors']);
$email = mb_strtolower($g('email')); if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'E-mail invalide.';
foreach (['firstname' => 'Prénom', 'lastname' => 'Nom', 'phone' => 'Téléphone'] as $k => $l) if ($g($k) === '') $errors[] = "$l requis.";
$addr = function (string $p) use ($g, &$errors) { $a = ['street' => $g($p . '_street'), 'postcode' => preg_replace('/\s/', '', $g($p . '_postcode', 10)), 'city' => $g($p . '_city', 100), 'country' => $g($p . '_country', 60) ?: 'France']; foreach (['street', 'postcode', 'city'] as $k) if ($a[$k] === '') { $errors[] = 'Adresse (' . ($p === 'bill' ? 'facturation' : 'livraison') . ') incomplète.'; break; } return $a; };
$billing = $addr('bill'); $mode = (string)($_POST['delivery_mode'] ?? ''); $shipping = null;
if ($mode === 'delivery') { $shipping = !empty($_POST['same_address']) ? $billing : $addr('ship'); }
$extra = [];
if ($pro) { $siret = preg_replace('/\s/', '', $g('siret', 20)); if ($g('company') === '') $errors[] = 'Raison sociale requise.'; if (!preg_match('/^\d{14}$/', $siret)) $errors[] = 'SIRET invalide (14 chiffres).'; $vat = strtoupper(preg_replace('/\s/', '', $g('vat', 20))); if ($vat !== '' && !preg_match('/^[A-Z]{2}[A-Z0-9]{2,12}$/', $vat)) $errors[] = 'N° de TVA invalide.';
  $extra = ['company' => $g('company'), 'siret' => $siret ?? '', 'vat' => $vat ?? '', 'role' => $g('role'), 'siteRef' => $g('siteRef'), 'siteAddress' => $g('siteAddress'), 'poNumber' => $g('poNumber')]; }
foreach (['accept_cgv' => 'Acceptez les conditions de vente.', 'accept_fees' => 'Acceptez le montant total, frais de livraison inclus.', 'consent' => 'Le consentement est requis.'] as $k => $m) if (($_POST[$k] ?? '') !== '1') $errors[] = $m;
$files = validate_uploads('files', $errors, 5);
$tot = null; if (!$pr['errors']) { $tot = totals($S, $pr, $mode, (string)($shipping['postcode'] ?? $billing['postcode'])); if (isset($tot['error'])) $errors[] = $tot['error']; }
if ($tot && !isset($tot['error']) && !$tot['needsQuote'] && cents($_POST['expected_total'] ?? -1) !== $tot['total_cents']) json_out(['ok' => false, 'changed' => true, 'total' => $tot['total_cents'] / 100, 'error' => 'Les montants ont changé (prix, stock ou frais). Vérifiez le nouveau total avant de valider.'], 409);
if ($errors) json_out(['ok' => false, 'error' => implode(' ', array_unique($errors))], 422);

$pdo = db(); $now = gmdate('c'); $needsQuote = $tot['needsQuote']; $test = $method === 'bank_transfer' ? ($st['bankTest'] ? 1 : 0) : ($st['mode'] !== 'live' ? 1 : 0); $bk = $st['bankSettings']; $needsValidation = $needsQuote || ($method === 'bank_transfer' && ($pro ? $bk['validateB2B'] : $bk['validateB2C'])); $token = bin2hex(random_bytes(16)); $reserved = false;
try {
  if (!adjust_stock($pr['lines'], -1)) json_out(['ok' => false, 'error' => 'Stock insuffisant, actualisez votre panier.'], 409); $reserved = true;
  $pdo->beginTransaction();
  $pdo->prepare('INSERT INTO contacts(email,firstname,lastname,phone,profile,company,siret,origin,consent_at,last_contact,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET firstname=excluded.firstname, lastname=excluded.lastname, phone=excluded.phone, last_contact=excluded.last_contact, consent_at=excluded.consent_at')
    ->execute([$email, $g('firstname', 100), $g('lastname', 100), $g('phone', 40), $profile, $pro ? ($extra['company'] ?? null) : null, $pro ? ($extra['siret'] ?? null) : null, 'commande-' . strtolower($profile), $now, $now, $now]);
  $cid = (int)$pdo->query('SELECT id FROM contacts WHERE email=' . $pdo->quote($email))->fetchColumn();
  $acc = null; if (!empty($_SESSION['acc'])) { $q = $pdo->prepare("SELECT id FROM accounts WHERE id=? AND status='active' AND email=? AND pw_changed_at=?"); $q->execute([(int)$_SESSION['acc'], $email, (int)($_SESSION['v'] ?? -1)]); $acc = $q->fetchColumn() ?: null; }
  $ref = new_reference($pdo, 'CMD'); $status = $needsValidation ? ST_VALID : ST_ATTENTE; $expires = $needsValidation ? null : time() + ($method === 'bank_transfer' ? (int)round((float)$bk['reservationDays'] * 86400) : reservation_minutes($S) * 60);
  $pdo->prepare('INSERT INTO orders(reference,profile,status,payment_status,test,contact_id,account_id,email,customer,billing,shipping,delivery_mode,delivery_zone,delivery_fee,subtotal,total,vat_rate,items,extra,tracking_token,created_at,expires_at,payment_method) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    ->execute([$ref, $profile, $status, 'unpaid', $test, $cid, $acc, $email, json_encode(['firstname' => $g('firstname', 100), 'lastname' => $g('lastname', 100), 'phone' => $g('phone', 40)], JSON_UNESCAPED_UNICODE), json_encode($billing, JSON_UNESCAPED_UNICODE), $shipping ? json_encode($shipping, JSON_UNESCAPED_UNICODE) : null, $mode, $tot['zone'], $tot['fee_cents'] === null ? null : $tot['fee_cents'] / 100, $tot['subtotal_cents'] / 100, $tot['total_cents'] === null ? null : $tot['total_cents'] / 100, $tot['vatRate'], json_encode($pr['lines'], JSON_UNESCAPED_UNICODE), json_encode($extra + ['notes' => $g('notes', 1000)], JSON_UNESCAPED_UNICODE), $token, $now, $expires, $method]);
  $oid = (int)$pdo->lastInsertId(); order_event($pdo, $oid, ST_RECU, 'Commande reçue.'); order_event($pdo, $oid, $status, $needsQuote ? 'Transport volumineux : frais à chiffrer, aucun paiement demandé.' : ($needsValidation ? 'L’atelier valide votre commande avant de vous envoyer les instructions de paiement.' : ($method === 'bank_transfer' ? 'En attente de votre virement (instructions envoyées par e-mail).' : 'Commande enregistrée.')));
  foreach ($files as $fl) { $stored = store_upload($fl, storage_dir() . '/uploads/' . $ref); $pdo->prepare('INSERT INTO order_files(order_id,kind,original_name,stored_name,mime,size) VALUES(?,?,?,?,?,?)')->execute([$oid, 'client', $fl['name'], $stored, $fl['mime'], $fl['size']]); }
  $pdo->commit();
} catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); if ($reserved) adjust_stock($pr['lines'], +1); error_log('order failed: ' . $e->getMessage()); json_out(['ok' => false, 'error' => 'Votre commande n’a pas pu être enregistrée. Aucun paiement n’a été pris. Réessayez ou appelez l’atelier.'], 500); }
$row = $pdo->prepare('SELECT * FROM orders WHERE reference=?'); $row->execute([$ref]); $row = $row->fetch();
$tt = $tot['total_cents'] === null ? 'à chiffrer' : number_format($tot['total_cents'] / 100, 2, ',', ' ') . ' €';
if ($method === 'bank_transfer' && $status === ST_ATTENTE) $mail = mail_bank_instructions($row);
elseif ($method === 'bank_transfer') $mail = queue_mail($email, ($test ? '[TEST] ' : '') . "Commande $ref reçue — en attente de validation", "Bonjour,\n\nNous avons bien reçu votre commande $ref (total : $tt).\nL'atelier la valide avant de vous envoyer les instructions de paiement par virement ; aucune somme n'est à payer pour l'instant.\n\nSuivi : " . order_link($row) . "\n\nAtelier Farrusseng", 'order_received', $ref);
else $mail = mail_order_confirmation($row);
queue_mail((string)cfg('notify_email'), "Nouvelle commande $ref ($profile" . ($method === 'bank_transfer' ? ', virement' : '') . ')' . ($test ? ' [TEST]' : '') . ($needsValidation ? ' — À VALIDER' : ''), "Commande $ref — total $tt. Voir l'administration.", 'workshop_new_order', $ref);
$pdo->prepare('UPDATE orders SET confirmation_sent=? WHERE reference=?')->execute([(int)$mail, $ref]);
json_out(['ok' => true, 'reference' => $ref, 'token' => $token, 'status' => $status, 'needsQuote' => $needsQuote, 'needsValidation' => $needsValidation, 'paymentMethod' => $method, 'bank' => $method === 'bank_transfer', 'total' => $tot['total_cents'] === null ? null : $tot['total_cents'] / 100, 'testPayment' => $method === 'card' && $test === 1 && !$needsValidation, 'confirmationEmail' => $mail]);
