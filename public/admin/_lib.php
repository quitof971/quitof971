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
