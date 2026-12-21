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
  CREATE INDEX IF NOT EXISTS rl ON rate_limit(k, ts);");
  return $pdo;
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
function send_mail(string $to, string $subject, string $body): bool {
  if (!cfg('mail_enabled') || !$to) return false;
  $from = cfg('mail_from') ?: $to; $h = "From: $from\r\nContent-Type: text/plain; charset=utf-8\r\nX-Mailer: af-site";
  return @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $h);
}
