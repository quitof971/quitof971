<?php
declare(strict_types=1);
// Fonctions d'administration : écriture JSON atomique avec sauvegarde, traitement des médias.
const DATASETS = ['products' => 'Produits et catégories', 'media' => 'Médias', 'site' => 'Paramètres', 'services' => 'Contenus', 'reviews' => 'Avis clients'];
function data_dir(): string { return dirname(__DIR__) . '/data'; }
function load_json(string $n): array { return json_decode((string)file_get_contents(data_dir() . "/$n.json"), true) ?: []; }
function save_json(string $n, array $d): void {
  if (!isset(DATASETS[$n])) throw new InvalidArgumentException('dataset');
  $bk = storage_dir() . '/backups'; if (!is_dir($bk)) mkdir($bk, 0750, true);
  @copy(data_dir() . "/$n.json", "$bk/$n-" . gmdate('Ymd-His') . '.json');
  $tmp = data_dir() . "/.$n.json." . bin2hex(random_bytes(4)); file_put_contents($tmp, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX); rename($tmp, data_dir() . "/$n.json");
}
function lines(?string $s): array { return array_values(array_filter(array_map('trim', preg_split('/\R/u', (string)$s) ?: []), fn($x) => $x !== '')); }
function slugify(string $s): string { $s = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s) ?: $s; $s = strtolower(trim(preg_replace('/[^a-zA-Z0-9]+/', '-', $s) ?? '', '-')); return $s !== '' ? mb_substr($s, 0, 60) : 'media'; }
function num_or_null($v): int|float|null { $v = trim((string)$v); if ($v === '') return null; $v = str_replace(',', '.', $v); return is_numeric($v) ? $v + 0 : null; }
function manifest(): array { $f = dirname(__DIR__) . '/media/manifest.json'; return is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : []; }
function save_manifest(array $m): void { file_put_contents(dirname(__DIR__) . '/media/manifest.json', json_encode($m, JSON_PRETTY_PRINT), LOCK_EX); }
function unique_media_slug(string $base): string { $ids = array_column(load_json('media')['items'] ?? [], 'id'); $s = $base; $i = 2; while (in_array($s, $ids, true) || is_file(dirname(__DIR__) . "/media/photos/$s-480.webp")) $s = $base . '-' . $i++; return $s; }
function gd_load(string $tmp, string $mime): GdImage {
  @ini_set('memory_limit', '768M');
  [$w, $h] = getimagesize($tmp) ?: [0, 0]; if ($w < 1 || $h < 1 || $w * $h > 60_000_000) throw new RuntimeException('Image trop grande (60 Mpx max).');
  $im = match ($mime) { 'image/jpeg' => imagecreatefromjpeg($tmp), 'image/png' => imagecreatefrompng($tmp), 'image/webp' => imagecreatefromwebp($tmp), default => false };
  if (!$im) throw new RuntimeException('Image illisible.');
  if ($mime === 'image/jpeg' && function_exists('exif_read_data')) { $ex = @exif_read_data($tmp); $o = $ex['Orientation'] ?? 1; $rot = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0; if ($rot) { $im = imagerotate($im, $rot, 0) ?: $im; } }
  imagepalettetotruecolor($im); return $im;
}
// Photo : WebP (+ AVIF si GD le permet) à plusieurs largeurs, ratio conservé, aucun recadrage ; original conservé en stockage privé.
function process_photo(string $tmp, string $mime, string $slug, string $origName): array {
  $hasIcc = str_contains((string)file_get_contents($tmp, false, null, 0, 131072), 'ICC_PROFILE');
  $orig = storage_dir() . '/originals'; if (!is_dir($orig)) mkdir($orig, 0750, true); copy($tmp, "$orig/$slug." . pathinfo($origName, PATHINFO_EXTENSION));
  $im = gd_load($tmp, $mime); $W = imagesx($im); $H = imagesy($im); $out = dirname(__DIR__) . '/media/photos'; $ws = []; $avif = function_exists('imageavif');
  $max = min($W, 1500); $targets = array_values(array_unique(array_merge(array_filter([480, 800, 1200], fn($x) => $x < $max), [$max])));
  foreach ($targets as $w) { $r = $w === $W ? $im : imagescale($im, $w, -1, IMG_BICUBIC_FIXED); imagewebp($r, "$out/$slug-$w.webp", 82); if ($avif) imageavif($r, "$out/$slug-$w.avif", 60); if ($r !== $im) imagedestroy($r); $ws[] = $w; }
  imagedestroy($im); return ['width' => $W, 'height' => $H, 'widths' => $ws, 'avif' => $avif, 'iccDropped' => $hasIcc];
}

// Variantes : « id | libellé | dimensions | finition | pierre | unité | prix TTC | stock | poids kg | volume m³ | référence ». Rien n'est deviné : champ vide = null.
function parse_variants(string $raw): array {
  $out = []; $ids = [];
  foreach (lines($raw) as $l) {
    [$id, $label, $dim, $fin, $stone, $unit, $price, $stock, $kg, $m3, $sku] = array_pad(array_map('trim', explode('|', $l, 11)), 11, '');
    if (!preg_match('/^[a-z0-9-]{1,40}$/', $id)) throw new RuntimeException("Variante « $id » : identifiant invalide (a-z, 0-9, tirets).");
    if (isset($ids[$id])) throw new RuntimeException("Variante « $id » en double."); $ids[$id] = 1;
    if ($label === '') throw new RuntimeException("Variante « $id » : libellé requis.");
    foreach (['prix' => $price, 'stock' => $stock, 'poids' => $kg, 'volume' => $m3] as $k => $v) if ($v !== '' && (!is_numeric(str_replace(',', '.', $v)) || (float)str_replace(',', '.', $v) < 0)) throw new RuntimeException("Variante « $id » : $k invalide.");
    $out[] = ['id' => $id, 'label' => mb_substr($label, 0, 120), 'dimensions' => $dim ?: null, 'finish' => $fin ?: null, 'stone' => $stone ?: null, 'unit' => $unit ?: null, 'price' => num_or_null($price), 'stock' => num_or_null($stock), 'weightKg' => num_or_null($kg), 'volumeM3' => num_or_null($m3), 'sku' => $sku ?: null];
  }
  return $out;
}
// Diagnostic de compatibilité hébergement (Hostinger ou autre hébergement mutualisé PHP). Ne modifie rien.
function hosting_checks(): array {
  $c = []; $add = function (string $l, string $st, string $d) use (&$c) { $c[] = ['label' => $l, 'status' => $st, 'detail' => $d]; };
  $add('Version de PHP', version_compare(PHP_VERSION, '8.1.0', '>=') ? 'ok' : 'fail', PHP_VERSION . ' (8.1 minimum, 8.3 recommandé)');
  foreach (['pdo_sqlite' => 'Base de données SQLite', 'fileinfo' => 'Contrôle du type réel des fichiers', 'mbstring' => 'Textes UTF-8', 'json' => 'JSON', 'openssl' => 'Chiffrement / jetons', 'gd' => 'Traitement d’images (téléversement médias)'] as $e => $l) $add("Extension $e", extension_loaded($e) ? 'ok' : 'fail', $l);
  if (extension_loaded('gd')) { $g = gd_info(); $add('GD : WebP', !empty($g['WebP Support']) ? 'ok' : 'fail', 'Requis pour optimiser les photos téléversées'); $add('GD : AVIF', !empty($g['AVIF Support']) ? 'ok' : 'warn', 'Facultatif (sinon WebP seul)'); }
  $st = storage_dir(); $web = realpath(dirname(__DIR__)); $inWeb = $web && str_starts_with((string)realpath($st), $web);
  $add('Stockage privé inscriptible', is_writable($st) ? 'ok' : 'fail', $st);
  $add('Stockage hors de la racine web', $inWeb ? 'fail' : 'ok', $inWeb ? 'Le dossier privé est DANS le dossier public : à déplacer ou à définir via AF_STORAGE' : 'Données, bases et pièces jointes non accessibles par URL');
  $add('Données du site inscriptibles (data/)', is_writable(data_dir()) ? 'ok' : 'fail', data_dir());
  $add('Mot de passe administrateur configuré', (string)cfg('admin_password_hash') !== '' ? 'ok' : 'fail', 'config.local.php');
  $add('Téléversement : upload_max_filesize', (int)ini_get('upload_max_filesize') >= 8 ? 'ok' : 'warn', ini_get('upload_max_filesize') . ' (8 Mo par fichier de devis ; vidéos : davantage)');
  $add('Téléversement : post_max_size', (int)ini_get('post_max_size') >= 45 ? 'ok' : 'warn', ini_get('post_max_size') . ' (5 fichiers × 8 Mo = 40 Mo)');
  $add('E-mails', cfg('mail_enabled') ? (cfg('mail_transport') === 'log' ? 'warn' : 'ok') : 'warn', cfg('mail_enabled') ? (cfg('mail_transport') === 'log' ? 'Mode développement : rien n’est réellement envoyé' : 'Activés via mail() — à tester sur l’hébergement') : 'Désactivés (mail_enabled) : demandes et commandes enregistrées sans notification');
  $add('URL publique (base_url)', cfg('base_url') ? 'ok' : 'warn', cfg('base_url') ?: 'Non définie : les liens des e-mails (suivi, mot de passe) seront incomplets');
  $add('Mode de paiement', in_array(cfg('payment_mode', 'off'), ['off', 'test'], true) ? 'ok' : 'warn', 'payment_mode = ' . cfg('payment_mode', 'off') . ' (live uniquement avec prestataire validé)');
  $add('HTTPS', !empty($_SERVER['HTTPS']) || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') ? 'ok' : 'warn', 'À vérifier sur le domaine final ; activer HSTS ensuite');
  $add('Réécriture d’URL (.htaccess)', is_file(dirname(__DIR__) . '/.htaccess') ? 'ok' : 'fail', 'Fiches produits, sitemap.xml et fichier Search Console en dépendent (Apache/LiteSpeed)');
  $add('Tâche planifiée d’expiration des réservations', 'warn', 'À créer sur l’hébergement : php scripts/cron-expire.php toutes les 15 min (l’expiration s’exécute aussi à chaque visite de commande/suivi)');
  return $c;
}
