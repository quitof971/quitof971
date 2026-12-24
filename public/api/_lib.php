<?php
declare(strict_types=1);
// Bibliothèque commune : config, base SQLite (stockage privé hors webroot), utilitaires de sécurité.
function storage_dir(): string { $d = getenv('AF_STORAGE') ?: dirname(__DIR__, 2) . '/storage'; if (!is_dir($d)) mkdir($d, 0750, true); return $d; }
function cfg(string $k, $default = null) { static $c = null; if ($c === null) { $f = storage_dir() . '/config.local.php'; $c = is_file($f) ? (require $f) : []; } return $c[$k] ?? $default; }
function db(): PDO {
  static $pdo = null; if ($pdo) return $pdo;
  $pdo = new PDO('sqlite:' . storage_dir() . '/app.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
  $pdo->exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  $pdo->exec("CREATE TABLE IF NOT EXISTS contacts(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, firstname TEXT, lastname TEXT, phone TEXT, profile TEXT NOT NULL, company TEXT, siret TEXT, origin TEXT, consent_at TEXT, last_contact TEXT, created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS quotes(id INTEGER PRIMARY KEY, reference TEXT UNIQUE NOT NULL, contact_id INTEGER NOT NULL REFERENCES contacts(id), profile TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'nouveau', next_action TEXT, next_action_date TEXT, notified_workshop INTEGER DEFAULT 0, confirmation_sent INTEGER DEFAULT 0, crm_sent INTEGER DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT);
  CREATE TABLE IF NOT EXISTS quote_files(id INTEGER PRIMARY KEY, quote_id INTEGER NOT NULL REFERENCES quotes(id), original_name TEXT, stored_name TEXT NOT NULL, mime TEXT, size INTEGER);
  CREATE TABLE IF NOT EXISTS rate_limit(k TEXT NOT NULL, ts INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS rl ON rate_limit(k, ts);
  CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, profile TEXT NOT NULL, firstname TEXT, lastname TEXT, company TEXT, siret TEXT, vat_number TEXT, status TEXT NOT NULL, created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, reference TEXT UNIQUE NOT NULL, profile TEXT NOT NULL, status TEXT NOT NULL, payment_status TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, contact_id INTEGER REFERENCES contacts(id), account_id INTEGER REFERENCES accounts(id), email TEXT NOT NULL, customer TEXT NOT NULL, billing TEXT NOT NULL, shipping TEXT, delivery_mode TEXT NOT NULL, delivery_zone TEXT, delivery_fee REAL, subtotal REAL NOT NULL, total REAL, vat_rate REAL, items TEXT NOT NULL, extra TEXT, tracking_token TEXT NOT NULL, confirmation_sent INTEGER DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT);
  CREATE TABLE IF NOT EXISTS order_events(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), status TEXT NOT NULL, note TEXT, ts TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS order_files(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), kind TEXT, original_name TEXT, stored_name TEXT NOT NULL, mime TEXT, size INTEGER);
  CREATE TABLE IF NOT EXISTS payments(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), provider TEXT NOT NULL, provider_ref TEXT NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL, ts TEXT NOT NULL, UNIQUE(provider, provider_ref));
  CREATE TABLE IF NOT EXISTS password_resets(id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), token_hash TEXT UNIQUE NOT NULL, expires_at INTEGER NOT NULL, used_at TEXT, created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS mail_outbox(id INTEGER PRIMARY KEY, to_email TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, kind TEXT NOT NULL, ref TEXT, status TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, error TEXT, created_at TEXT NOT NULL, sent_at TEXT);");
  // Migrations légères (colonnes ajoutées après la 1re version) — idempotentes.
  $pdo->exec("CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);
  CREATE TABLE IF NOT EXISTS bank_settings(id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL, updated_at TEXT, updated_by TEXT);
  CREATE TABLE IF NOT EXISTS admin_audit(id INTEGER PRIMARY KEY, ts TEXT NOT NULL, actor TEXT NOT NULL, role TEXT, ip_hash TEXT, action TEXT NOT NULL, target TEXT, details TEXT);
  CREATE INDEX IF NOT EXISTS audit_ts ON admin_audit(ts);
  CREATE TABLE IF NOT EXISTS payment_notices(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), declared_at TEXT NOT NULL, amount_cents INTEGER, transfer_type TEXT, sent_on TEXT, payer_name TEXT, note TEXT, stored_name TEXT, original_name TEXT, mime TEXT, status TEXT NOT NULL DEFAULT 'déclaré', handled_by TEXT, handled_at TEXT);");
  foreach (['orders' => ['expires_at INTEGER', 'stock_released INTEGER NOT NULL DEFAULT 0', 'payment_method TEXT', "kind TEXT NOT NULL DEFAULT 'standard'", 'schedule TEXT', 'quote_id INTEGER', 'cancel_reason TEXT', 'reminder_sent_at TEXT'],
    'order_events' => ['internal INTEGER NOT NULL DEFAULT 0', 'actor TEXT'],
    'payments' => ['method TEXT', 'kind TEXT', 'received_on TEXT', 'confirmed_by TEXT', 'bank_ref TEXT', 'transfer_type TEXT', 'note TEXT', 'reversed_at TEXT', 'reversed_by TEXT', 'reversal_reason TEXT'],
    'accounts' => ['pw_changed_at INTEGER NOT NULL DEFAULT 0']] as $t => $cols) {
    $have = array_column($pdo->query("PRAGMA table_info($t)")->fetchAll(), 'name');
    foreach ($cols as $c) if (!in_array(explode(' ', $c)[0], $have, true)) $pdo->exec("ALTER TABLE $t ADD COLUMN $c");
  }
  // Migration unique des anciens libellés de statut vers les 10 statuts de commande (v2).
  if (($pdo->query("SELECT v FROM meta WHERE k='schema'")->fetchColumn() ?: '1') < '2') {
    $map = ['en attente de paiement' => 'En attente de paiement', 'payée (TEST)' => 'Paiement intégral reçu', 'payée' => 'Paiement intégral reçu', 'en préparation' => 'En cours de fabrication ou de préparation', 'prête' => 'Prête pour retrait', 'expédiée' => 'En cours de livraison', 'livrée' => 'Terminée', 'annulée' => 'Annulée', 'devis transport' => 'En attente de validation', 'paiement reçu — stock indisponible' => 'En attente de validation', 'expirée' => 'Annulée'];
    $pdo->beginTransaction();
    foreach ($map as $a => $b) { $q = $pdo->prepare('UPDATE orders SET status=? WHERE status=?'); $q->execute([$b, $a]); $q = $pdo->prepare('UPDATE order_events SET status=? WHERE status=?'); $q->execute([$b, $a]); }
    $pdo->exec("UPDATE orders SET cancel_reason='expirée' WHERE id IN (SELECT order_id FROM order_events WHERE note LIKE 'Réservation expirée%')");
    $pdo->exec("INSERT INTO meta(k,v) VALUES('schema','2') ON CONFLICT(k) DO UPDATE SET v='2'"); $pdo->commit();
  }
  return $pdo;
}
// Journal d'audit des actions d'administration (qui, quand, quoi — jamais de mot de passe ni d'IBAN complet).
function audit(string $actor, ?string $role, string $action, ?string $target = null, $details = null): void {
  try { db()->prepare('INSERT INTO admin_audit(ts,actor,role,ip_hash,action,target,details) VALUES(?,?,?,?,?,?,?)')->execute([gmdate('c'), $actor, $role, substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '0', (string)(cfg('admin_password_hash') ?: 'salt')), 0, 12), $action, $target, $details === null ? null : (is_string($details) ? $details : json_encode($details, JSON_UNESCAPED_UNICODE))]); } catch (Throwable $e) { error_log('audit: ' . $e->getMessage()); }
}
function json_out(array $d, int $code = 200): never { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function clean(?string $s, int $max = 2000): string { $s = trim((string)$s); $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $s) ?? ''; return mb_substr($s, 0, $max); }
function rate_limited(string $bucket, int $max, int $window): bool {
  $ip = $_SERVER['REMOTE_ADDR'] ?? '0'; $k = $bucket . ':' . hash_hmac('sha256', $ip, (string)(cfg('admin_password_hash') ?: 'salt'));
  $p = db(); $p->prepare('DELETE FROM rate_limit WHERE ts < ?')->execute([time() - 86400]);
  $s = $p->prepare('SELECT COUNT(*) FROM rate_limit WHERE k=? AND ts>?'); $s->execute([$k, time() - $window]);
  if ((int)$s->fetchColumn() >= $max) return true;
  $p->prepare('INSERT INTO rate_limit(k,ts) VALUES(?,?)')->execute([$k, time()]); return false;
}
// Variante « échecs seulement » : rl_blocked() lit sans compter ; rl_hit() enregistre un échec.
function rl_key(string $bucket): string { return $bucket . ':' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '0', (string)(cfg('admin_password_hash') ?: 'salt')); }
function rl_blocked(string $bucket, int $max, int $window): bool { $s = db()->prepare('SELECT COUNT(*) FROM rate_limit WHERE k=? AND ts>?'); $s->execute([rl_key($bucket), time() - $window]); return (int)$s->fetchColumn() >= $max; }
function rl_hit(string $bucket): void { db()->prepare('INSERT INTO rate_limit(k,ts) VALUES(?,?)')->execute([rl_key($bucket), time()]); }
// Envoi bas niveau. mail_transport : 'mail' (fonction mail() du serveur, défaut) ou 'log' (DÉVELOPPEMENT : écrit un .eml dans storage/mail-dev, rien n'est envoyé).
function send_mail(string $to, string $subject, string $body): bool {
  if (!cfg('mail_enabled') || !$to || preg_match('/[\r\n]/', $to . $subject)) return false;
  if (cfg('mail_transport') === 'log') { $d = storage_dir() . '/mail-dev'; if (!is_dir($d)) mkdir($d, 0750, true); return file_put_contents($d . '/' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.eml', "To: $to\nSubject: $subject\n\n$body") !== false; }
  $from = cfg('mail_from') ?: $to; $h = "From: $from\r\nContent-Type: text/plain; charset=utf-8\r\nX-Mailer: af-site";
  return @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $h);
}
// E-mail transactionnel TRACÉ : chaque message est consigné (mail_outbox) avec son statut réel — jamais « envoyé » si l'envoi a échoué ou n'est pas configuré.
function queue_mail(string $to, string $subject, string $body, string $kind, ?string $ref = null): bool {
  $enabled = (bool)cfg('mail_enabled'); $ok = false; $st = 'non configuré';
  if ($enabled && $to) { $ok = send_mail($to, $subject, $body); $st = $ok ? (cfg('mail_transport') === 'log' ? 'journalisé (dev)' : 'envoyé') : 'échec'; }
  try { db()->prepare('INSERT INTO mail_outbox(to_email,subject,body,kind,ref,status,attempts,created_at,sent_at) VALUES(?,?,?,?,?,?,?,?,?)')->execute([$to, $subject, $body, $kind, $ref, $st, $enabled ? 1 : 0, gmdate('c'), $ok ? gmdate('c') : null]); } catch (Throwable $e) { error_log('outbox: ' . $e->getMessage()); }
  return $ok;
}
function site_url(string $path = ''): string { return rtrim((string)cfg('base_url', ''), '/') . '/' . ltrim($path, '/'); }

// ---- Fichiers téléversés : liste blanche extension + MIME réel, taille, nombre (partagé devis / commandes) ----
function validate_uploads(string $field, array &$errors, int $maxFiles = 5): array {
  $allowed = ['pdf' => ['application/pdf'], 'jpg' => ['image/jpeg'], 'jpeg' => ['image/jpeg'], 'png' => ['image/png'], 'webp' => ['image/webp']];
  $files = []; $fi = $_FILES[$field] ?? null; if (!$fi || !is_array($fi['name'])) return [];
  $real = []; for ($i = 0, $n = count($fi['name']); $i < $n; $i++) if ($fi['error'][$i] !== UPLOAD_ERR_NO_FILE) $real[] = $i;
  if (count($real) > $maxFiles) { $errors[] = "$maxFiles fichiers maximum."; return []; }
  foreach ($real as $i) {
    $name = clean($fi['name'][$i], 150);
    if ($fi['error'][$i] !== UPLOAD_ERR_OK) { $errors[] = "Fichier « $name » : envoi échoué ou trop volumineux."; continue; }
    if ($fi['size'][$i] > 8 * 1024 * 1024) { $errors[] = "Fichier « $name » : 8 Mo maximum."; continue; }
    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION)); $mime = (new finfo(FILEINFO_MIME_TYPE))->file($fi['tmp_name'][$i]);
    if (!isset($allowed[$ext]) || !in_array($mime, $allowed[$ext], true) || !is_uploaded_file($fi['tmp_name'][$i])) { $errors[] = "Fichier « $name » : format non autorisé."; continue; }
    $files[] = ['tmp' => $fi['tmp_name'][$i], 'name' => $name, 'ext' => $ext, 'mime' => $mime, 'size' => (int)$fi['size'][$i]];
  }
  return $files;
}
function store_upload(array $fl, string $dir): string { if (!is_dir($dir)) mkdir($dir, 0750, true); $stored = bin2hex(random_bytes(12)) . '.' . $fl['ext']; if (!move_uploaded_file($fl['tmp'], "$dir/$stored")) throw new RuntimeException('upload'); chmod("$dir/$stored", 0640); return $stored; }
// ---- Verrou + données JSON (stock) ----
function with_lock(callable $fn) { $h = fopen(storage_dir() . '/.lock', 'c'); flock($h, LOCK_EX); try { return $fn(); } finally { flock($h, LOCK_UN); fclose($h); } }
function read_data(string $n): array { return json_decode((string)file_get_contents(dirname(__DIR__) . "/data/$n.json"), true) ?: []; }
function write_data(string $n, array $d): void { $f = dirname(__DIR__) . "/data/$n.json"; $tmp = dirname($f) . "/.$n." . bin2hex(random_bytes(4)); file_put_contents($tmp, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX); rename($tmp, $f); }
