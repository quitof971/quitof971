<?php
declare(strict_types=1);
require dirname(__DIR__) . '/api/_lib.php';
// Administration : session sécurisée, CSRF, droits admin unique, désactivée si aucun mot de passe n'est configuré.
header('X-Frame-Options: DENY'); header('X-Robots-Tag: noindex, nofollow'); header('Cache-Control: no-store'); header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'");
session_name('af_admin'); session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']), 'path' => '/admin']); session_start();
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$hash = (string)cfg('admin_password_hash');
if ($hash === '') { http_response_code(503); echo '<!doctype html><meta charset="utf-8"><title>Administration</title><p>Administration désactivée : aucun mot de passe configuré (voir config.example.php).</p>'; exit; }
$data = dirname(__DIR__) . '/data';
$sets = ['products' => 'Produits', 'media' => 'Médias / réalisations', 'site' => 'Coordonnées, horaires, livraison', 'services' => 'Services et textes', 'reviews' => 'Avis clients'];
$msg = '';
if (!empty($_SESSION['u']) && ($_GET['logout'] ?? '') === '1' && hash_equals($_SESSION['csrf'], (string)($_GET['t'] ?? ''))) { session_destroy(); header('Location: /admin/'); exit; }
if (($_POST['do'] ?? '') === 'login') {
  if (rate_limited('login', 8, 900)) $msg = 'Trop de tentatives, patientez.';
  elseif (hash_equals((string)cfg('admin_user', 'admin'), (string)($_POST['user'] ?? '')) && password_verify((string)($_POST['pw'] ?? ''), $hash)) { session_regenerate_id(true); $_SESSION['u'] = 1; $_SESSION['csrf'] = bin2hex(random_bytes(16)); header('Location: /admin/'); exit; }
  else $msg = 'Identifiants incorrects.';
}
if (empty($_SESSION['u'])) { ?>
<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connexion — Administration</title><link rel="stylesheet" href="/assets/style.css">
<main><h1>Administration</h1><form method="post" class="quote"><input type="hidden" name="do" value="login"><label>Identifiant<input name="user" autocomplete="username" required></label><label>Mot de passe<input type="password" name="pw" autocomplete="current-password" required></label><button class="btn">Connexion</button><p role="alert"><?= $h($msg) ?></p></form></main></html>
<?php exit; }
$csrf = $_SESSION['csrf'];
$post = $_SERVER['REQUEST_METHOD'] === 'POST'; if ($post && !hash_equals($csrf, (string)($_POST['csrf'] ?? ''))) { http_response_code(403); exit('CSRF'); }
$pdo = db();
// --- Actions ---
if (($_GET['dl'] ?? '') !== '') { // téléchargement authentifié d'une pièce jointe
  $s = $pdo->prepare('SELECT f.*, q.reference FROM quote_files f JOIN quotes q ON q.id=f.quote_id WHERE f.id=?'); $s->execute([(int)$_GET['dl']]); $f = $s->fetch();
  $p = $f ? storage_dir() . '/uploads/' . $f['reference'] . '/' . basename($f['stored_name']) : ''; if (!$f || !is_file($p)) { http_response_code(404); exit; }
  header('Content-Type: ' . $f['mime']); header('X-Content-Type-Options: nosniff'); header('Content-Disposition: attachment; filename="' . preg_replace('/[^\w.\-]/', '_', $f['original_name']) . '"'); readfile($p); exit; }
if (($_GET['export'] ?? '') === 'csv') {
  header('Content-Type: text/csv; charset=utf-8'); header('Content-Disposition: attachment; filename="crm-export-' . gmdate('Ymd') . '.csv"');
  $o = fopen('php://output', 'w'); fwrite($o, "\xEF\xBB\xBF"); fputcsv($o, ['reference', 'profil', 'statut', 'creation', 'email', 'prenom', 'nom', 'telephone', 'societe', 'projet', 'prochaine_action', 'date_action', 'consentement']);
  foreach ($pdo->query('SELECT q.*, c.email,c.firstname,c.lastname,c.phone,c.company,c.consent_at FROM quotes q JOIN contacts c ON c.id=q.contact_id ORDER BY q.id DESC') as $r) { $p = json_decode($r['payload'], true) ?: []; $cell = fn($v) => preg_match('/^[=+\-@]/', (string)$v) ? "'" . $v : $v; fputcsv($o, array_map($cell, [$r['reference'], $r['profile'], $r['status'], $r['created_at'], $r['email'], $r['firstname'], $r['lastname'], $r['phone'], $r['company'], $p['projectType'] ?? '', $r['next_action'], $r['next_action_date'], $r['consent_at']])); } exit; }
if ($post && ($_POST['do'] ?? '') === 'quote') {
  $st = in_array($_POST['status'] ?? '', ['nouveau', 'en cours', 'devis envoyé', 'gagné', 'perdu', 'relance'], true) ? $_POST['status'] : 'nouveau';
  $d = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($_POST['next_date'] ?? '')) ? $_POST['next_date'] : null;
  $pdo->prepare('UPDATE quotes SET status=?, next_action=?, next_action_date=?, updated_at=? WHERE id=?')->execute([$st, clean($_POST['next_action'] ?? '', 300), $d, gmdate('c'), (int)$_POST['id']]);
  $pdo->prepare('UPDATE contacts SET last_contact=? WHERE id=(SELECT contact_id FROM quotes WHERE id=?)')->execute([gmdate('c'), (int)$_POST['id']]); $msg = 'Demande mise à jour.'; }
if ($post && ($_POST['do'] ?? '') === 'save' && isset($sets[$_POST['set'] ?? ''])) {
  $name = $_POST['set']; $j = json_decode((string)$_POST['json'], true);
  if (!is_array($j)) $msg = 'JSON invalide : rien n’a été enregistré.';
  else { $bad = '';
    if ($name === 'products') { if (!isset($j['products']) || !is_array($j['products'])) $bad = 'Clé products manquante.'; else foreach ($j['products'] as $p) { if (empty($p['id']) || !preg_match('/^[a-z0-9-]+$/', (string)$p['id']) || empty($p['name'])) { $bad = 'Chaque produit exige un id (a-z, 0-9, -) et un nom.'; break; } if (isset($p['price']) && $p['price'] !== null && !is_numeric($p['price'])) { $bad = 'Prix non numérique.'; break; } if (!in_array($p['status'] ?? 'published', ['published', 'draft'], true)) { $bad = 'Statut invalide.'; break; } } }
    if ($bad) $msg = $bad; else {
      $bk = storage_dir() . '/backups'; if (!is_dir($bk)) mkdir($bk, 0750, true); @copy("$data/$name.json", "$bk/$name-" . gmdate('Ymd-His') . '.json');
      file_put_contents("$data/$name.json", json_encode($j, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX); $msg = 'Enregistré (sauvegarde précédente conservée).'; } } }
$tab = $_GET['tab'] ?? 'quotes'; $set = isset($sets[$_GET['set'] ?? '']) ? $_GET['set'] : 'products';
?><!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Administration — Atelier Farrusseng</title><link rel="stylesheet" href="/assets/style.css">
<style>table{border-collapse:collapse;width:100%;font:14px sans-serif}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}textarea.json{width:100%;min-height:60vh;font:13px monospace}.tabs a{margin-right:14px}</style>
<main><h1>Administration</h1><p class="tabs"><a href="?tab=quotes">Demandes de devis / CRM</a><a href="?tab=data">Catalogue et contenus</a><a href="?export=csv">Export CSV (CRM)</a><a href="?logout=1&t=<?= $h($csrf) ?>">Déconnexion</a></p>
<?php if ($msg) echo '<p class="notice" role="status">' . $h($msg) . '</p>';
if ($tab === 'quotes') {
  $rows = $pdo->query('SELECT q.*, c.email,c.firstname,c.lastname,c.phone,c.company FROM quotes q JOIN contacts c ON c.id=q.contact_id ORDER BY q.id DESC LIMIT 200')->fetchAll();
  echo '<p class="muted">' . count($rows) . ' demande(s). Données personnelles : ne pas exporter hors outil autorisé.</p>';
  foreach ($rows as $r) { $p = json_decode($r['payload'], true) ?: []; $fs = $pdo->prepare('SELECT * FROM quote_files WHERE quote_id=?'); $fs->execute([$r['id']]); ?>
  <details><summary><strong><?= $h($r['reference']) ?></strong> — <?= $h($r['profile']) ?> — <?= $h($r['firstname'] . ' ' . $r['lastname']) ?> — <?= $h($r['status']) ?> — <?= $h(substr($r['created_at'], 0, 10)) ?></summary>
  <p><?= $h($r['email']) ?> · <?= $h($r['phone']) ?> <?= $h($r['company']) ?><br>Notification atelier : <?= $r['notified_workshop'] ? 'envoyée' : 'non envoyée' ?> · Confirmation client : <?= $r['confirmation_sent'] ? 'envoyée' : 'non envoyée' ?> · CRM : <?= $r['crm_sent'] ? 'transmis' : 'non transmis' ?></p>
  <dl><?php foreach ($p as $k => $v) echo '<dt>' . $h($k) . '</dt><dd>' . $h(is_array($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : $v) . '</dd>'; ?></dl>
  <?php foreach ($fs->fetchAll() as $f) echo '<p><a href="?dl=' . (int)$f['id'] . '">' . $h($f['original_name']) . '</a> (' . (int)($f['size'] / 1024) . ' Ko)</p>'; ?>
  <form method="post" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="quote"><input type="hidden" name="id" value="<?= (int)$r['id'] ?>">
  <label>Statut<select name="status"><?php foreach (['nouveau', 'en cours', 'devis envoyé', 'relance', 'gagné', 'perdu'] as $s) echo '<option' . ($s === $r['status'] ? ' selected' : '') . '>' . $s . '</option>'; ?></select></label>
  <label>Prochaine action<input name="next_action" value="<?= $h($r['next_action']) ?>"></label><label>Date<input type="date" name="next_date" value="<?= $h($r['next_action_date']) ?>"></label><button class="btn">Mettre à jour</button></form></details><?php }
} else { ?>
  <p class="tabs"><?php foreach ($sets as $k => $l) echo '<a href="?tab=data&set=' . $k . '">' . $h($l) . '</a>'; ?></p>
  <h2><?= $h($sets[$set]) ?></h2><p class="muted">Modifiez le JSON (prix : nombre ou null ; statut : published/draft ; une boutique ne vend que si <code>site.shop.enabled</code>, prix et stock sont renseignés). Une sauvegarde est créée à chaque enregistrement.</p>
  <form method="post"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="save"><input type="hidden" name="set" value="<?= $h($set) ?>">
  <textarea class="json" name="json" spellcheck="false" aria-label="Contenu JSON"><?= $h(file_get_contents("$data/$set.json")) ?></textarea><p><button class="btn">Enregistrer</button></p></form>
<?php } ?></main></html>
