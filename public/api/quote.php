<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php';
// Demande de devis : validation serveur, enregistrement réel (SQLite), fichiers en stockage privé, anti-spam.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false, 'error' => 'Méthode non autorisée.'], 405);
if (!empty($_POST['website'])) json_out(['ok' => false, 'error' => 'Envoi refusé (champ anti-spam rempli). Rechargez la page et réessayez, ou appelez l’atelier.'], 422); // honeypot : rien n'est enregistré, aucune fausse confirmation
if (rate_limited('quote', 5, 3600)) json_out(['ok' => false, 'error' => 'Trop de demandes. Réessayez plus tard ou appelez l’atelier.'], 429);

$pro = (($_POST['audience'] ?? '') === 'b2b'); $profile = $pro ? 'B2B' : 'B2C';
$f = fn(string $k, int $m = 500) => clean($_POST[$k] ?? '', $m);
$email = mb_strtolower($f('email', 200)); $errors = [];
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'E-mail invalide.';
foreach (['lastname' => 'Nom', 'firstname' => 'Prénom', 'projectType' => 'Type de projet', 'message' => 'Description'] as $k => $l) if ($f($k) === '') $errors[] = "$l requis.";
if ($pro) { if ($f('company') === '') $errors[] = 'Raison sociale requise.'; $siret = preg_replace('/\s/', '', $f('siret', 20)); if (!preg_match('/^\d{14}$/', $siret)) $errors[] = 'SIRET invalide (14 chiffres).'; }
if (($_POST['consent'] ?? '') !== '1') $errors[] = 'Le consentement est requis.';
$date = $f('desiredDate', 10); if ($date !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) $errors[] = 'Date invalide.';

// Fichiers : liste blanche extension + type MIME réel, taille, nombre ; stockage privé hors webroot, noms aléatoires
$allowed = ['pdf' => ['application/pdf'], 'jpg' => ['image/jpeg'], 'jpeg' => ['image/jpeg'], 'png' => ['image/png'], 'webp' => ['image/webp']];
$files = []; $fi = $_FILES['files'] ?? null;
if ($fi && is_array($fi['name'])) {
  $n = count($fi['name']); $real = [];
  for ($i = 0; $i < $n; $i++) { if ($fi['error'][$i] === UPLOAD_ERR_NO_FILE) continue; $real[] = $i; }
  if (count($real) > 5) $errors[] = '5 fichiers maximum.';
  else foreach ($real as $i) {
    $name = clean($fi['name'][$i], 150);
    if ($fi['error'][$i] !== UPLOAD_ERR_OK) { $errors[] = "Fichier « $name » : envoi échoué ou trop volumineux."; continue; }
    if ($fi['size'][$i] > 8 * 1024 * 1024) { $errors[] = "Fichier « $name » : 8 Mo maximum."; continue; }
    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION)); $mime = (new finfo(FILEINFO_MIME_TYPE))->file($fi['tmp_name'][$i]);
    if (!isset($allowed[$ext]) || !in_array($mime, $allowed[$ext], true) || !is_uploaded_file($fi['tmp_name'][$i])) { $errors[] = "Fichier « $name » : format non autorisé."; continue; }
    $files[] = ['tmp' => $fi['tmp_name'][$i], 'name' => $name, 'ext' => $ext, 'mime' => $mime, 'size' => (int)$fi['size'][$i]];
  }
}
if ($errors) json_out(['ok' => false, 'error' => implode(' ', $errors)], 422);

$fields = ['company', 'siret', 'role', 'location', 'siteRef', 'siteAddress', 'projectType', 'stone', 'dimensions', 'quantity', 'budget', 'constraints', 'message', 'desiredDate', 'product'];
$payload = []; foreach ($fields as $k) { $v = $f($k, $k === 'message' || $k === 'constraints' ? 5000 : 500); if ($v !== '') $payload[$k] = $v; }
$cart = json_decode($_POST['cart'] ?? '', true); if (is_array($cart)) $payload['cart'] = array_slice(array_map(fn($l) => ['id' => clean((string)($l['id'] ?? ''), 80), 'qty' => (int)($l['qty'] ?? 1)], $cart), 0, 50);

$pdo = db(); $now = gmdate('c'); $ref = '';
try {
  $pdo->beginTransaction();
  $pdo->prepare('INSERT INTO contacts(email,firstname,lastname,phone,profile,company,siret,origin,consent_at,last_contact,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(email) DO UPDATE SET firstname=excluded.firstname, lastname=excluded.lastname, phone=COALESCE(NULLIF(excluded.phone,\'\'),phone), company=COALESCE(excluded.company,company), siret=COALESCE(excluded.siret,siret), consent_at=excluded.consent_at, last_contact=excluded.last_contact')
    ->execute([$email, $f('firstname', 100), $f('lastname', 100), $f('phone', 40), $profile, $pro ? $f('company', 200) : null, $pro ? ($siret ?? null) : null, 'formulaire-devis-' . strtolower($profile), $now, $now, $now]);
  $cid = (int)$pdo->query('SELECT id FROM contacts WHERE email=' . $pdo->quote($email))->fetchColumn();
  for ($t = 0; $t < 5; $t++) { $ref = 'DEV-' . gmdate('Y') . '-' . strtoupper(bin2hex(random_bytes(3))); try { $pdo->prepare('INSERT INTO quotes(reference,contact_id,profile,payload,created_at) VALUES(?,?,?,?,?)')->execute([$ref, $cid, $profile, json_encode($payload, JSON_UNESCAPED_UNICODE), $now]); break; } catch (PDOException $e) { if ($t === 4) throw $e; } }
  $qid = (int)$pdo->lastInsertId();
  $dir = storage_dir() . '/uploads/' . $ref; if ($files) mkdir($dir, 0750, true);
  foreach ($files as $fl) { $stored = bin2hex(random_bytes(12)) . '.' . $fl['ext']; if (!move_uploaded_file($fl['tmp'], "$dir/$stored")) throw new RuntimeException('upload'); chmod("$dir/$stored", 0640);
    $pdo->prepare('INSERT INTO quote_files(quote_id,original_name,stored_name,mime,size) VALUES(?,?,?,?,?)')->execute([$qid, $fl['name'], $stored, $fl['mime'], $fl['size']]); }
  $pdo->commit();
} catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); error_log('quote failed: ' . $e->getMessage()); json_out(['ok' => false, 'error' => 'Votre demande n’a pas pu être enregistrée. Réessayez ou appelez l’atelier.'], 500); }

// À partir d'ici la demande EST enregistrée. Les notifications sont tentées et leur état est tracé honnêtement.
$notified = send_mail((string)cfg('notify_email'), "Nouvelle demande de devis $ref ($profile)", "Référence : $ref\nProfil : $profile\nContact : {$f('firstname')} {$f('lastname')} <$email>\n\nConsultez l'administration pour le détail.");
$confirmed = send_mail($email, "Votre demande de devis $ref — Atelier Farrusseng", "Bonjour,\n\nNous avons bien enregistré votre demande ($ref). L'atelier vous recontactera.\n\nAtelier Farrusseng — Nos pierres, votre projet.");
$crm = false; if (cfg('webhook_url')) { $body = json_encode(['reference' => $ref, 'profile' => $profile, 'email' => $email, 'created_at' => $now]); $sig = hash_hmac('sha256', $body, (string)cfg('webhook_secret')); $ctx = stream_context_create(['http' => ['method' => 'POST', 'timeout' => 4, 'header' => "Content-Type: application/json\r\nX-Signature: $sig", 'content' => $body, 'ignore_errors' => true]]); $crm = @file_get_contents((string)cfg('webhook_url'), false, $ctx) !== false; }
$pdo->prepare('UPDATE quotes SET notified_workshop=?, confirmation_sent=?, crm_sent=? WHERE reference=?')->execute([(int)$notified, (int)$confirmed, (int)$crm, $ref]);
json_out(['ok' => true, 'reference' => $ref, 'confirmationEmail' => $confirmed]);
