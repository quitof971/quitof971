<?php
declare(strict_types=1);
require dirname(__DIR__) . '/api/_lib.php';
require __DIR__ . '/_lib.php';
require dirname(__DIR__) . '/api/_orders.php';
// Administration : session sécurisée, CSRF, désactivée si aucun mot de passe n'est configuré. Aucune suppression de produit (archivage = brouillon).
header('X-Frame-Options: DENY'); header('X-Robots-Tag: noindex, nofollow'); header('Cache-Control: no-store'); header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; media-src 'self'; frame-ancestors 'none'");
session_name('af_admin'); session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']), 'path' => '/admin']); session_start();
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$hash = (string)cfg('admin_password_hash');
if ($hash === '') { http_response_code(503); echo '<!doctype html><meta charset="utf-8"><title>Administration</title><p>Administration désactivée : aucun mot de passe configuré (voir config.example.php).</p>'; exit; }
$msg = ''; $err = '';
if (!empty($_SESSION['u']) && ($_GET['logout'] ?? '') === '1' && hash_equals($_SESSION['csrf'], (string)($_GET['t'] ?? ''))) { session_destroy(); header('Location: /admin/'); exit; }
if (($_POST['do'] ?? '') === 'login') {
  if (rate_limited('login', 8, 900)) $err = 'Trop de tentatives, patientez.';
  elseif (hash_equals((string)cfg('admin_user', 'admin'), (string)($_POST['user'] ?? '')) && password_verify((string)($_POST['pw'] ?? ''), $hash)) { session_regenerate_id(true); $_SESSION['u'] = 1; $_SESSION['csrf'] = bin2hex(random_bytes(16)); header('Location: /admin/'); exit; }
  else $err = 'Identifiants incorrects.';
}
if (empty($_SESSION['u'])) { ?>
<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connexion — Administration</title><link rel="stylesheet" href="/assets/style.css">
<main><h1>Administration</h1><form method="post" class="quote"><input type="hidden" name="do" value="login"><label>Identifiant<input name="user" autocomplete="username" required></label><label>Mot de passe<input type="password" name="pw" autocomplete="current-password" required></label><button class="btn">Connexion</button><p role="alert"><?= $h($err) ?></p></form></main></html>
<?php exit; }
$csrf = $_SESSION['csrf']; $post = $_SERVER['REQUEST_METHOD'] === 'POST';
if ($post && !hash_equals($csrf, (string)($_POST['csrf'] ?? ''))) { http_response_code(403); exit('Jeton CSRF invalide (fichier trop volumineux pour le serveur ?).'); }
$pdo = db(); $do = $_POST['do'] ?? ''; try { release_expired($pdo); } catch (Throwable $e) { error_log('expire: ' . $e->getMessage()); }
$FAMILIES = ['ouvrages-pierre' => 'Ouvrages en pierre', 'chaux-mortiers' => 'Chaux et mortiers', 'colles' => 'Colles', 'recuperation' => 'Matériaux de récupération'];

// ---- Téléchargement authentifié d'une pièce jointe / export CSV ----
if (($_GET['dl'] ?? '') !== '') {
  $s = $pdo->prepare('SELECT f.*, q.reference FROM quote_files f JOIN quotes q ON q.id=f.quote_id WHERE f.id=?'); $s->execute([(int)$_GET['dl']]); $f = $s->fetch();
  $p = $f ? storage_dir() . '/uploads/' . $f['reference'] . '/' . basename($f['stored_name']) : ''; if (!$f || !is_file($p)) { http_response_code(404); exit; }
  header('Content-Type: ' . $f['mime']); header('X-Content-Type-Options: nosniff'); header('Content-Disposition: attachment; filename="' . preg_replace('/[^\w.\-]/', '_', $f['original_name']) . '"'); readfile($p); exit; }
if (($_GET['dlo'] ?? '') !== '') {
  $s = $pdo->prepare('SELECT f.*, o.reference FROM order_files f JOIN orders o ON o.id=f.order_id WHERE f.id=?'); $s->execute([(int)$_GET['dlo']]); $f = $s->fetch();
  $p = $f ? storage_dir() . '/uploads/' . $f['reference'] . '/' . basename($f['stored_name']) : ''; if (!$f || !is_file($p)) { http_response_code(404); exit; }
  header('Content-Type: ' . $f['mime']); header('X-Content-Type-Options: nosniff'); header('Content-Disposition: attachment; filename="' . preg_replace('/[^\w.\-]/', '_', $f['original_name']) . '"'); readfile($p); exit; }
if (($_GET['export'] ?? '') === 'csv') {
  header('Content-Type: text/csv; charset=utf-8'); header('Content-Disposition: attachment; filename="crm-export-' . gmdate('Ymd') . '.csv"');
  $o = fopen('php://output', 'w'); fwrite($o, "\xEF\xBB\xBF"); fputcsv($o, ['reference', 'profil', 'statut', 'creation', 'email', 'prenom', 'nom', 'telephone', 'societe', 'projet', 'prochaine_action', 'date_action', 'consentement']);
  foreach ($pdo->query('SELECT q.*, c.email,c.firstname,c.lastname,c.phone,c.company,c.consent_at FROM quotes q JOIN contacts c ON c.id=q.contact_id ORDER BY q.id DESC') as $r) { $p = json_decode($r['payload'], true) ?: []; $cell = fn($v) => preg_match('/^[=+\-@]/', (string)$v) ? "'" . $v : $v; fputcsv($o, array_map($cell, [$r['reference'], $r['profile'], $r['status'], $r['created_at'], $r['email'], $r['firstname'], $r['lastname'], $r['phone'], $r['company'], $p['projectType'] ?? '', $r['next_action'], $r['next_action_date'], $r['consent_at']])); } exit; }

// ---- Actions (POST) ----
try {
  if ($post && $do === 'quote') {
    $st = in_array($_POST['status'] ?? '', ['nouveau', 'en cours', 'devis envoyé', 'gagné', 'perdu', 'relance'], true) ? $_POST['status'] : 'nouveau';
    $d = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($_POST['next_date'] ?? '')) ? $_POST['next_date'] : null;
    $pdo->prepare('UPDATE quotes SET status=?, next_action=?, next_action_date=?, updated_at=? WHERE id=?')->execute([$st, clean($_POST['next_action'] ?? '', 300), $d, gmdate('c'), (int)$_POST['id']]);
    $pdo->prepare('UPDATE contacts SET last_contact=? WHERE id=(SELECT contact_id FROM quotes WHERE id=?)')->execute([gmdate('c'), (int)$_POST['id']]); $msg = 'Demande mise à jour.';
  }
  if ($post && $do === 'order') {
    $o = $pdo->prepare('SELECT * FROM orders WHERE id=?'); $o->execute([(int)$_POST['id']]); $o = $o->fetch(); if (!$o) throw new RuntimeException('Commande introuvable.');
    $ok = ['en attente de paiement', 'payée (TEST)', 'payée', 'en préparation', 'prête', 'expédiée', 'livrée', 'annulée', 'devis transport', 'paiement reçu — stock indisponible']; $ns = (string)($_POST['status'] ?? '');
    if (!in_array($ns, $ok, true)) throw new RuntimeException('Statut invalide.');
    if ($ns === 'payée' && $o['payment_status'] !== 'paid') throw new RuntimeException('« payée » ne peut venir que d’une confirmation du prestataire de paiement.');
    if (in_array($o['status'], ['annulée', 'expirée'], true) && $ns !== $o['status']) throw new RuntimeException('Une commande annulée ou expirée ne peut pas être rouverte (stock déjà restitué).');
    $released = $ns === 'annulée' && $o['status'] !== 'annulée' ? release_order_stock($pdo, $o) : false;
    if ($ns !== $o['status']) { $note = clean($_POST['note'] ?? '', 300); order_event($pdo, (int)$o['id'], $ns, $note); $m = in_array($ns, ['en préparation', 'prête', 'expédiée', 'livrée', 'annulée'], true) ? mail_order_status($o, $ns, $note) : null; $msg = 'Commande mise à jour' . ($released ? ' (stock restitué)' : '') . ($m === null ? '.' : ($m ? ' ; client prévenu par e-mail.' : ' ; e-mail client NON envoyé (voir l’onglet E-mails).')); }
  }
  if ($post && $do === 'account') {
    $st = in_array($_POST['status'] ?? '', ['active', 'pending', 'suspended'], true) ? $_POST['status'] : 'pending'; $before = $pdo->prepare('SELECT * FROM accounts WHERE id=?'); $before->execute([(int)$_POST['id']]); $acc = $before->fetch(); $pdo->prepare('UPDATE accounts SET status=? WHERE id=?')->execute([$st, (int)$_POST['id']]); $msg = 'Compte mis à jour.';
    if ($acc && $acc['status'] === 'pending' && $st === 'active') { $sp = $acc['profile'] === 'B2B' ? 'professionnels' : 'particuliers'; $msg .= queue_mail($acc['email'], 'Votre compte est activé — Atelier Farrusseng', "Bonjour,\n\nVotre compte est activé. Vous pouvez vous connecter : " . site_url("$sp/mon-compte/") . "\n\nAtelier Farrusseng", 'account_activated') ? ' Client prévenu par e-mail.' : ' E-mail au client NON envoyé (voir l’onglet E-mails).'; }
  }
  if ($post && $do === 'product') {
    $P = load_json('products'); $id = (string)($_POST['id'] ?? ''); $idx = null; foreach ($P['products'] as $i => $x) if ($x['id'] === $id) $idx = $i;
    $name = clean($_POST['name'] ?? '', 200); if ($name === '') throw new RuntimeException('Le nom est obligatoire.');
    if ($idx === null) { $base = slugify($name); $id = $base; $n = 2; while (in_array($id, array_column($P['products'], 'id'), true)) $id = $base . '-' . $n++; }
    $cats = array_column($P['categories'], null, 'id'); $cat = (string)($_POST['category'] ?? ''); if (!isset($cats[$cat])) throw new RuntimeException('Catégorie invalide.');
    $sub = clean($_POST['subcategory'] ?? '', 100); if ($sub !== '') { $ok = false; foreach ($cats[$cat]['sub'] ?? [] as $s) if (($s['validated'] ?? false) && $s['name'] === $sub) $ok = true; if (!$ok) throw new RuntimeException('Sous-catégorie non validée pour cette catégorie.'); }
    $price = num_or_null($_POST['price'] ?? ''); $stock = num_or_null($_POST['stock'] ?? ''); if (($price !== null && $price < 0) || ($stock !== null && $stock < 0)) throw new RuntimeException('Prix et stock doivent être positifs.');
    $photos = array_column(array_filter(load_json('media')['items'], fn($m) => $m['type'] === 'photo'), 'file');
    $new = ['id' => $id, 'reference' => clean($_POST['reference'] ?? '', 80) ?: null, 'name' => $name, 'family' => array_key_exists($_POST['family'] ?? '', $FAMILIES) ? $_POST['family'] : null, 'category' => $cat, 'subcategory' => $sub ?: null,
      'description' => clean($_POST['description'] ?? '', 3000), 'applications' => lines(clean($_POST['applications'] ?? '', 3000)), 'features' => lines(clean($_POST['features'] ?? '', 3000)),
      'stone' => clean($_POST['stone'] ?? '', 120) ?: null, 'origin' => clean($_POST['origin'] ?? '', 200) ?: null, 'dimensions' => clean($_POST['dimensions'] ?? '', 200) ?: null, 'thickness' => clean($_POST['thickness'] ?? '', 100) ?: null,
      'finishes' => array_values(array_filter(array_map('trim', explode(',', clean($_POST['finishes'] ?? '', 500))))), 'weight' => clean($_POST['weight'] ?? '', 100) ?: null, 'unit' => clean($_POST['unit'] ?? '', 60) ?: null,
      'packaging' => clean($_POST['packaging'] ?? '', 300) ?: null, 'standard' => clean($_POST['standard'] ?? '', 120) ?: null, 'technicalRef' => clean($_POST['technicalRef'] ?? '', 120) ?: null,
      'price' => $price, 'stock' => $stock, 'leadTime' => clean($_POST['leadTime'] ?? '', 200) ?: null, 'deliveryNote' => clean($_POST['deliveryNote'] ?? '', 300) ?: null, 'customization' => clean($_POST['customization'] ?? '', 500) ?: null, 'docUrl' => preg_match('#^https?://#', (string)($_POST['docUrl'] ?? '')) ? clean($_POST['docUrl'], 500) : null,
      'images' => array_values(array_intersect((array)($_POST['images'] ?? []), $photos)), 'status' => ($_POST['status'] ?? '') === 'draft' ? 'draft' : 'published', 'featured' => !empty($_POST['featured']), 'sellOnline' => !empty($_POST['sellOnline']), 'transportQuote' => !empty($_POST['transportQuote']), 'weightKg' => num_or_null($_POST['weightKg'] ?? ''), 'volumeM3' => num_or_null($_POST['volumeM3'] ?? ''), 'variants' => parse_variants($_POST['variants'] ?? '')];
    foreach (['weightKg', 'volumeM3'] as $k) if ($new[$k] !== null && $new[$k] < 0) throw new RuntimeException('Poids et volume doivent être positifs.');
    $sellable = $new['variants'] ? count(array_filter($new['variants'], fn($v) => $v['price'] !== null && $v['stock'] !== null)) > 0 : ($price !== null && $stock !== null);
    if ($new['sellOnline'] && !$sellable) { $new['sellOnline'] = false; $msg = 'Vente en ligne désactivée pour ce produit : prix et stock requis' . ($new['variants'] ? ' (au moins une variante)' : '') . '. '; }
    $P['products'][$idx ?? count($P['products'])] = array_merge($idx !== null ? $P['products'][$idx] : ['legacy' => false], $new); save_json('products', $P); $msg .= 'Produit enregistré.'; $_GET['tab'] = 'products';
  }
  if ($post && $do === 'categories') {
    $P = load_json('products');
    foreach ($P['categories'] as &$c) { $k = $c['id']; if (isset($_POST['name'][$k]) && clean($_POST['name'][$k], 100) !== '') $c['name'] = clean($_POST['name'][$k], 100);
      $c['sub'] = array_map(function ($l) { [$n, $v] = array_pad(array_map('trim', explode('|', $l, 2)), 2, '0'); return ['name' => mb_substr($n, 0, 100), 'validated' => $v === '1']; }, lines($_POST['sub'][$k] ?? '')); } unset($c);
    $nn = clean($_POST['new_name'] ?? '', 100); if ($nn !== '') { $nid = slugify($nn); if (in_array($nid, array_column($P['categories'], 'id'), true)) throw new RuntimeException('Cette catégorie existe déjà.'); $P['categories'][] = ['id' => $nid, 'name' => $nn, 'family' => null, 'sub' => []]; }
    save_json('products', $P); $msg = 'Catégories enregistrées.';
  }
  if ($post && $do === 'media_photo') {
    $f = $_FILES['file'] ?? null; if (!$f || $f['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Envoi échoué (limite serveur : upload_max_filesize ' . ini_get('upload_max_filesize') . ').');
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']); if (!in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true) || !is_uploaded_file($f['tmp_name'])) throw new RuntimeException('Format non autorisé (JPEG, PNG, WebP).');
    $title = clean($_POST['title'] ?? '', 200); $alt = clean($_POST['alt'] ?? '', 300); if ($title === '' || $alt === '') throw new RuntimeException('Titre et texte alternatif obligatoires.');
    $slug = unique_media_slug(slugify($title)); $info = process_photo($f['tmp_name'], $mime, $slug, (string)$f['name']);
    $m = manifest(); $m[$slug] = array_diff_key($info, ['iccDropped' => 1]); save_manifest($m);
    $M = load_json('media'); $cat = clean($_POST['category'] ?? '', 100); if ($cat !== '' && !in_array($cat, $M['categories'], true)) $M['categories'][] = $cat;
    $M['items'][] = ['id' => $slug, 'type' => 'photo', 'file' => $slug, 'title' => $title, 'category' => $cat ?: 'Atelier et savoir-faire', 'audiences' => array_values(array_intersect((array)($_POST['aud'] ?? []), ['b2b', 'b2c'])) ?: ['b2b', 'b2c'], 'alt' => $alt, 'featured' => [], 'published' => false];
    save_json('media', $M); $msg = 'Photo traitée (' . implode(', ', $info['widths']) . ' px' . ($info['avif'] ? '' : ' ; AVIF indisponible sur ce serveur, WebP utilisé') . '). Elle est NON publiée : vérifiez puis publiez.' . ($info['iccDropped'] ? ' ⚠ Profil couleur de l’original non conservé (couleurs possiblement légèrement différentes) : pour une fidélité maximale, utilisez scripts/optimize-media.py.' : '');
  }
  if ($post && $do === 'media_video') {
    $v = $_FILES['video'] ?? null; $pf = $_FILES['poster'] ?? null;
    if (!$v || $v['error'] !== UPLOAD_ERR_OK || !$pf || $pf['error'] !== UPLOAD_ERR_OK) throw new RuntimeException('Vidéo et affiche requises (limite serveur : ' . ini_get('upload_max_filesize') . ').');
    $fi = new finfo(FILEINFO_MIME_TYPE); if ($fi->file($v['tmp_name']) !== 'video/mp4' || !is_uploaded_file($v['tmp_name'])) throw new RuntimeException('La vidéo doit être un MP4 (H.264) : convertissez-la avant envoi.');
    $pm = $fi->file($pf['tmp_name']); if (!in_array($pm, ['image/jpeg', 'image/png', 'image/webp'], true)) throw new RuntimeException('Affiche : JPEG, PNG ou WebP, extraite de la vidéo.');
    $title = clean($_POST['title'] ?? '', 200); $alt = clean($_POST['alt'] ?? '', 300); if ($title === '' || $alt === '') throw new RuntimeException('Titre et texte alternatif obligatoires.');
    $slug = unique_media_slug(slugify($title)); $dir = dirname(__DIR__) . '/media/videos'; if (!move_uploaded_file($v['tmp_name'], "$dir/$slug.mp4")) throw new RuntimeException('Écriture impossible.');
    $im = gd_load($pf['tmp_name'], $pm); $W = imagesx($im); $H = imagesy($im); $p7 = imagescale($im, min($W, 720), -1, IMG_BICUBIC_FIXED); imagejpeg($p7, "$dir/$slug-poster.jpg", 85); imagewebp(imagescale($im, 320, -1, IMG_BICUBIC_FIXED), "$dir/$slug-thumb.webp", 80);
    $m = manifest(); $m[$slug] = ['width' => imagesx($p7), 'height' => imagesy($p7)]; save_manifest($m);
    $M = load_json('media'); $cat = clean($_POST['category'] ?? '', 100); if ($cat !== '' && !in_array($cat, $M['categories'], true)) $M['categories'][] = $cat;
    $M['items'][] = ['id' => $slug, 'type' => 'video', 'file' => $slug, 'title' => $title, 'category' => $cat ?: 'Atelier et savoir-faire', 'audiences' => array_values(array_intersect((array)($_POST['aud'] ?? []), ['b2b', 'b2c'])) ?: ['b2b', 'b2c'], 'alt' => $alt, 'featured' => [], 'published' => false];
    save_json('media', $M); $msg = 'Vidéo ajoutée (non publiée). Les proportions de l’affiche doivent être celles de la vidéo.';
  }
  if ($post && $do === 'media_edit') {
    $M = load_json('media'); foreach ($M['items'] as &$it) if ($it['id'] === ($_POST['id'] ?? '')) {
      $it['title'] = clean($_POST['title'] ?? '', 200) ?: $it['title']; $a = clean($_POST['alt'] ?? '', 300); if ($a !== '') $it['alt'] = $a; $it['category'] = clean($_POST['category'] ?? '', 100) ?: $it['category'];
      $it['audiences'] = array_values(array_intersect((array)($_POST['aud'] ?? []), ['b2b', 'b2c'])); $it['featured'] = array_values(array_filter(array_map('trim', explode(',', clean($_POST['featured'] ?? '', 200)))));
      $it['published'] = !empty($_POST['published']); } unset($it);
    if (!in_array(clean($_POST['category'] ?? '', 100), $M['categories'], true) && clean($_POST['category'] ?? '', 100) !== '') $M['categories'][] = clean($_POST['category'], 100);
    save_json('media', $M); $msg = 'Média mis à jour.';
  }
  if ($post && $do === 'settings') {
    $S = load_json('site'); $g = fn($k, $m = 200) => clean($_POST[$k] ?? '', $m);
    $email = $g('quoteEmail'); if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) throw new RuntimeException('E-mail invalide.');
    $ga = $g('ga4Id', 20); if ($ga !== '' && !preg_match('/^G-[A-Z0-9]{6,12}$/', $ga)) throw new RuntimeException('Identifiant GA4 invalide (G-XXXXXXXX).');
    $enable = !empty($_POST['shop']); if ($enable && !($S['shop']['enabled'] ?? false) && empty($_POST['shop_confirm'])) throw new RuntimeException('Pour activer la boutique, cochez la confirmation de validation (prix, stocks, livraison, CGV, paiement).');
    $S['phone'] = $g('phone', 40); $S['mobiles'] = array_slice(lines($g('mobiles', 300)), 0, 5); $S['quoteEmail'] = $email; $S['ga4Id'] = $ga;
    $S['address'] = ['street' => $g('street'), 'postcode' => $g('postcode', 10), 'city' => $g('city', 100), 'country' => $g('country', 60)];
    $S['hours'] = array_map(function ($l) { [$d, $t] = array_pad(array_map('trim', explode('|', $l, 2)), 2, ''); return ['days' => $d, 'time' => $t]; }, lines($_POST['hours'] ?? ''));
    $S['shop']['enabled'] = $enable;
    $S['delivery']['minOrderAmount'] = num_or_null($_POST['minOrder'] ?? ''); $S['delivery']['pickupAtWorkshop'] = ['' => null, 'yes' => true, 'no' => false][$_POST['pickup'] ?? ''] ?? null;
    $S['delivery']['zones'] = lines($_POST['zones'] ?? ''); $S['delivery']['commercialAreas'] = lines($_POST['areas'] ?? '');
    $S['delivery']['pricing'] = array_map(function ($l) { [$z, $p, $dp, $n, $kg, $m3, $km] = array_pad(array_map('trim', explode('|', $l, 7)), 7, ''); foreach ([$p, $kg, $m3, $km] as $x) if ($x !== '' && (!is_numeric(str_replace(',', '.', $x)) || (float)str_replace(',', '.', $x) < 0)) throw new RuntimeException('Grille de livraison : valeur numérique invalide dans « ' . $z . ' ».'); return ['zone' => $z, 'price' => num_or_null($p), 'departments' => array_values(array_filter(array_map('trim', explode(',', $dp)))), 'note' => $n, 'maxKg' => num_or_null($kg), 'maxM3' => num_or_null($m3), 'maxKm' => num_or_null($km)]; }, lines($_POST['pricing'] ?? ''));
    $S['delivery']['distanceKm'] = []; foreach (lines($_POST['distanceKm'] ?? '') as $l) { [$dep, $k] = array_pad(array_map('trim', explode('=', $l, 2)), 2, ''); if (!preg_match('/^(\d{2,3}|2[AB])$/', $dep) || !is_numeric(str_replace(',', '.', $k)) || (float)str_replace(',', '.', $k) < 0) throw new RuntimeException('Distances : format « département=km » (ex. 34=20).'); $S['delivery']['distanceKm'][$dep] = num_or_null($k); }
    $rm = num_or_null($_POST['reservationMinutes'] ?? ''); if ($rm !== null && ($rm < 5 || $rm > 10080)) throw new RuntimeException('Durée de réservation : entre 5 minutes et 7 jours.'); $S['shop']['reservationMinutes'] = $rm;
    $S['gscFile'] = clean($_POST['gscFile'] ?? '', 80); if ($S['gscFile'] !== '' && !preg_match('/^google[a-z0-9]{8,40}\.html$/', $S['gscFile'])) throw new RuntimeException('Fichier Search Console : nom du type googleXXXXXXXXXXXX.html.');
    $S['vatRate'] = num_or_null($_POST['vatRate'] ?? '');
    foreach (['company', 'id', 'vat', 'capital', 'publicationDirector', 'phone'] as $k) $S['legal'][$k] = $g('legal_' . $k); $S['legal']['_status'] = $g('legal__status', 200);
    save_json('site', $S); $msg = 'Paramètres enregistrés.';
  }
  if ($post && $do === 'content') {
    $V = load_json('services'); $V['services']['list'] = lines($_POST['services'] ?? ''); $V['steps'] = lines($_POST['steps'] ?? ''); $V['reasons'] = lines($_POST['reasons'] ?? '');
    $V['activities'] = array_map(function ($l) { [$t, $x, $k] = array_pad(array_map('trim', explode('|', $l, 3)), 3, ''); return ['title' => $t, 'text' => $x, 'link' => $k]; }, lines($_POST['activities'] ?? ''));
    save_json('services', $V);
    $R = load_json('reviews'); if (!empty($_POST['reviews']) && lines($_POST['reviews']) && empty($_POST['authentic'])) throw new RuntimeException('Cochez la confirmation : avis authentiques et autorisés.');
    $R['reviews'] = array_map(function ($l) { [$a, $t] = array_pad(array_map('trim', explode('|', $l, 2)), 2, ''); return ['author' => $a, 'text' => $t]; }, lines($_POST['reviews'] ?? '')); save_json('reviews', $R); $msg = 'Contenus enregistrés.';
  }
  if ($post && $do === 'save' && isset(DATASETS[$_POST['set'] ?? ''])) {
    $j = json_decode((string)$_POST['json'], true); if (!is_array($j)) throw new RuntimeException('JSON invalide : rien n’a été enregistré.');
    if ($_POST['set'] === 'products') { if (!isset($j['products']) || !is_array($j['products'])) throw new RuntimeException('Clé products manquante.'); foreach ($j['products'] as $p) { if (empty($p['id']) || !preg_match('/^[a-z0-9-]+$/', (string)$p['id']) || empty($p['name'])) throw new RuntimeException('Chaque produit exige un id (a-z, 0-9, -) et un nom.'); if (isset($p['price']) && !is_numeric($p['price'])) throw new RuntimeException('Prix non numérique.'); } }
    save_json($_POST['set'], $j); $msg = 'Enregistré (sauvegarde précédente conservée).';
  }
} catch (Throwable $e) { $err = $e instanceof RuntimeException || $e instanceof InvalidArgumentException ? $e->getMessage() : 'Erreur interne (voir journal serveur).'; if (!($e instanceof RuntimeException)) error_log('admin: ' . $e->getMessage()); }

$tab = $_GET['tab'] ?? 'quotes';
$f = function (string $label, string $name, $v = '', string $type = 'text', string $x = '') use ($h) { return '<label>' . $h($label) . '<input type="' . $type . '" name="' . $h($name) . '" value="' . $h($v) . '" ' . $x . '></label>'; };
$ta = function (string $label, string $name, $v = '', int $rows = 4) use ($h) { return '<label>' . $h($label) . '<textarea name="' . $h($name) . '" rows="' . $rows . '">' . $h($v) . '</textarea></label>'; };
$tabs = ['quotes' => 'Demandes / CRM', 'products' => 'Produits', 'categories' => 'Catégories', 'orders' => 'Commandes', 'accounts' => 'Comptes', 'media' => 'Médias', 'mail' => 'E-mails', 'settings' => 'Paramètres', 'content' => 'Contenus', 'diagnostic' => 'Diagnostic hébergement', 'advanced' => 'Avancé (JSON)'];
?><!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Administration — Atelier Farrusseng</title><link rel="stylesheet" href="/assets/style.css">
<style>table{border-collapse:collapse;width:100%;font:14px sans-serif}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}textarea.json{width:100%;min-height:60vh;font:13px monospace}.tabs a{margin-right:14px}.tabs a[aria-current]{font-weight:700}.err{background:#fde8e8;border-left:4px solid #b00;padding:10px 14px;font:15px sans-serif}form.quote{max-width:820px}fieldset{border:1px solid #ccc;margin:12px 0}.thumbs{display:flex;flex-wrap:wrap;gap:10px}.thumbs label{display:block;font:12px sans-serif}.thumbs img{width:70px;height:90px;object-fit:cover}.item{border:1px solid #ddd;padding:12px;margin:12px 0;display:grid;grid-template-columns:110px 1fr;gap:14px}</style>
<main><h1>Administration</h1><p class="tabs"><?php foreach ($tabs as $k => $l) echo '<a href="?tab=' . $k . '"' . ($tab === $k || ($tab === 'product' && $k === 'products') ? ' aria-current="page"' : '') . '>' . $h($l) . '</a>'; ?><a href="?export=csv">Export CSV</a><a href="?logout=1&amp;t=<?= $h($csrf) ?>">Déconnexion</a></p>
<?php if ($msg) echo '<p class="notice" role="status">' . $h($msg) . '</p>'; if ($err) echo '<p class="err" role="alert">' . $h($err) . '</p>';

if ($tab === 'quotes') {
  $rows = $pdo->query('SELECT q.*, c.email,c.firstname,c.lastname,c.phone,c.company FROM quotes q JOIN contacts c ON c.id=q.contact_id ORDER BY q.id DESC LIMIT 200')->fetchAll();
  echo '<p class="muted">' . count($rows) . ' demande(s). Données personnelles : ne pas exporter hors outil autorisé.</p>';
  foreach ($rows as $r) { $p = json_decode($r['payload'], true) ?: []; $fs = $pdo->prepare('SELECT * FROM quote_files WHERE quote_id=?'); $fs->execute([$r['id']]); ?>
  <details><summary><strong><?= $h($r['reference']) ?></strong> — <?= $h($r['profile']) ?> — <?= $h($r['firstname'] . ' ' . $r['lastname']) ?> — <?= $h($r['status']) ?> — <?= $h(substr($r['created_at'], 0, 10)) ?></summary>
  <p><?= $h($r['email']) ?> · <?= $h($r['phone']) ?> <?= $h($r['company']) ?><br>Notification atelier : <?= $r['notified_workshop'] ? 'envoyée' : 'non envoyée' ?> · Confirmation client : <?= $r['confirmation_sent'] ? 'envoyée' : 'non envoyée' ?> · CRM : <?= $r['crm_sent'] ? 'transmis' : 'non transmis' ?></p>
  <dl><?php foreach ($p as $k => $v) echo '<dt>' . $h($k) . '</dt><dd>' . $h(is_array($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : $v) . '</dd>'; ?></dl>
  <?php foreach ($fs->fetchAll() as $fl) echo '<p><a href="?dl=' . (int)$fl['id'] . '">' . $h($fl['original_name']) . '</a> (' . (int)($fl['size'] / 1024) . ' Ko)</p>'; ?>
  <form method="post" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="quote"><input type="hidden" name="id" value="<?= (int)$r['id'] ?>">
  <label>Statut<select name="status"><?php foreach (['nouveau', 'en cours', 'devis envoyé', 'relance', 'gagné', 'perdu'] as $s) echo '<option' . ($s === $r['status'] ? ' selected' : '') . '>' . $s . '</option>'; ?></select></label>
  <?= $f('Prochaine action', 'next_action', $r['next_action']) ?><?= $f('Date', 'next_date', $r['next_action_date'], 'date') ?><button class="btn">Mettre à jour</button></form></details><?php }
}

elseif ($tab === 'orders') {
  $rows = $pdo->query('SELECT * FROM orders ORDER BY id DESC LIMIT 200')->fetchAll(); echo '<p class="muted">' . count($rows) . ' commande(s). Les commandes TEST ne correspondent à aucun paiement réel.</p>';
  foreach ($rows as $o) { $c = json_decode($o['customer'], true); $it = json_decode($o['items'], true); $x = json_decode($o['extra'] ?? '{}', true) ?: []; $fs = $pdo->prepare('SELECT * FROM order_files WHERE order_id=?'); $fs->execute([$o['id']]); $ev = $pdo->prepare('SELECT * FROM order_events WHERE order_id=? ORDER BY id'); $ev->execute([$o['id']]); ?>
  <details><summary><strong><?= $h($o['reference']) ?></strong><?= $o['test'] ? ' <mark>TEST</mark>' : '' ?> — <?= $h($o['profile']) ?> — <?= $h($c['firstname'] . ' ' . $c['lastname']) ?> — <?= $h($o['status']) ?> — <?= $o['total'] === null ? 'à chiffrer' : $h(number_format((float)$o['total'], 2, ',', ' ')) . ' € TTC' ?> — <?= $h(substr($o['created_at'], 0, 10)) ?></summary>
  <p><?= $h($o['email']) ?> · <?= $h($c['phone']) ?> · Paiement : <?= $h($o['payment_status']) ?> · Livraison : <?= $h($o['delivery_mode']) ?> <?= $h($o['delivery_zone']) ?> (<?= $o['delivery_fee'] === null ? 'à chiffrer' : $h($o['delivery_fee']) . ' €' ?>) · Confirmation client : <?= $o['confirmation_sent'] ? 'envoyée' : 'non envoyée' ?></p>
  <table><tbody><?php foreach ($it as $l) echo '<tr><td>' . $h($l['name']) . ' ' . $h($l['reference'] ?? '') . '</td><td>× ' . (int)$l['qty'] . '</td><td>' . $h(number_format($l['unit_cents'] / 100, 2, ',', ' ')) . ' €</td></tr>'; ?></tbody></table>
  <p>Facturation : <?= $h(implode(', ', json_decode($o['billing'], true))) ?><br>Livraison : <?= $o['shipping'] ? $h(implode(', ', json_decode($o['shipping'], true))) : '—' ?></p>
  <dl><?php foreach ($x as $k => $v) if ($v !== '') echo '<dt>' . $h($k) . '</dt><dd>' . $h($v) . '</dd>'; ?></dl>
  <?php foreach ($fs->fetchAll() as $fl) echo '<p><a href="?dlo=' . (int)$fl['id'] . '">' . $h($fl['original_name']) . '</a></p>'; ?>
  <ul><?php foreach ($ev->fetchAll() as $e) echo '<li>' . $h(substr($e['ts'], 0, 16)) . ' — ' . $h($e['status']) . ' ' . $h($e['note']) . '</li>'; ?></ul>
  <form method="post" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="order"><input type="hidden" name="id" value="<?= (int)$o['id'] ?>">
  <label>Statut<select name="status"><?php foreach (['en attente de paiement', 'payée (TEST)', 'payée', 'en préparation', 'prête', 'expédiée', 'livrée', 'devis transport', 'annulée'] as $s) echo '<option' . ($s === $o['status'] ? ' selected' : '') . '>' . $s . '</option>'; ?></select></label><?= $f('Note (visible au suivi)', 'note') ?><button class="btn ghost">Mettre à jour</button></form></details><?php }
}
elseif ($tab === 'accounts') { $rows = $pdo->query('SELECT * FROM accounts ORDER BY id DESC LIMIT 200')->fetchAll(); echo '<p class="muted">Les comptes professionnels doivent être validés avant connexion. Vérifiez SIRET et société avant d’activer.</p><table><thead><tr><th>Compte</th><th>Profil</th><th>Statut</th><th></th></tr></thead><tbody>';
  foreach ($rows as $a) { echo '<tr><td>' . $h($a['email']) . '<br>' . $h($a['firstname'] . ' ' . $a['lastname']) . ' ' . $h($a['company']) . ' ' . $h($a['siret']) . '</td><td>' . $h($a['profile']) . '</td><td>' . $h($a['status']) . '</td><td><form method="post"><input type="hidden" name="csrf" value="' . $h($csrf) . '"><input type="hidden" name="do" value="account"><input type="hidden" name="id" value="' . (int)$a['id'] . '"><select name="status" aria-label="Statut du compte">'; foreach (['active' => 'Actif', 'pending' => 'En attente', 'suspended' => 'Suspendu'] as $k => $l) echo '<option value="' . $k . '"' . ($k === $a['status'] ? ' selected' : '') . '>' . $l . '</option>'; echo '</select> <button class="btn ghost">OK</button></form></td></tr>'; } echo '</tbody></table>'; }
elseif ($tab === 'products') { $P = load_json('products'); $cn = array_column($P['categories'], 'name', 'id'); ?>
  <p><a class="btn" href="?tab=product">+ Nouveau produit</a></p><p class="muted">Aucun produit n’est supprimé : passez-le en « brouillon » pour le retirer du site. Vente directe seulement si boutique activée + prix + stock + « vente en ligne ».</p>
  <table><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Statut</th><th></th></tr></thead><tbody>
  <?php foreach ($P['products'] as $p) echo '<tr><td>' . $h($p['name']) . '<br><small>' . $h($p['reference'] ?? '') . '</small></td><td>' . $h($cn[$p['category']] ?? '') . '</td><td>' . $h($p['price'] ?? '— (devis)') . '</td><td>' . $h($p['stock'] ?? '—') . '</td><td>' . $h(($p['status'] ?? 'published') === 'draft' ? 'brouillon' : 'publié') . (!empty($p['featured']) ? ' ★' : '') . '</td><td><a href="?tab=product&amp;id=' . $h($p['id']) . '">Modifier</a></td></tr>'; ?></tbody></table>
<?php } elseif ($tab === 'product') {
  $P = load_json('products'); $cur = []; foreach ($P['products'] as $x) if ($x['id'] === ($_GET['id'] ?? '')) $cur = $x; $g = fn($k, $d = '') => $cur[$k] ?? $d; $photos = array_filter(load_json('media')['items'], fn($m) => $m['type'] === 'photo'); ?>
  <h2><?= $cur ? 'Modifier : ' . $h($cur['name']) : 'Nouveau produit' ?></h2>
  <form method="post" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="product"><input type="hidden" name="id" value="<?= $h($g('id')) ?>">
  <div class="two"><?= $f('Nom *', 'name', $g('name'), 'text', 'required') ?><?= $f('Référence', 'reference', $g('reference')) ?></div>
  <div class="two"><label>Famille<select name="family"><option value="">—</option><?php foreach ($FAMILIES as $k => $l) echo '<option value="' . $k . '"' . ($g('family') === $k ? ' selected' : '') . '>' . $h($l) . '</option>'; ?></select></label>
  <label>Catégorie *<select name="category" required><?php foreach ($P['categories'] as $c) echo '<option value="' . $h($c['id']) . '"' . ($g('category') === $c['id'] ? ' selected' : '') . '>' . $h($c['name']) . '</option>'; ?></select></label></div>
  <label>Sous-catégorie (validée dans « Catégories »)<input name="subcategory" value="<?= $h($g('subcategory')) ?>" list="subs"></label><datalist id="subs"><?php foreach ($P['categories'] as $c) foreach ($c['sub'] ?? [] as $s) if ($s['validated']) echo '<option value="' . $h($s['name']) . '">'; ?></datalist>
  <?= $ta('Description', 'description', $g('description'), 4) ?><?= $ta('Usages / applications (une par ligne)', 'applications', implode("\n", $g('applications', []))) ?><?= $ta('Points forts (une par ligne)', 'features', implode("\n", $g('features', [])), 3) ?>
  <fieldset><legend>Caractéristiques (laisser vide si non vérifié)</legend><div class="two"><?= $f('Type de pierre', 'stone', $g('stone')) ?><?= $f('Provenance vérifiée', 'origin', $g('origin')) ?></div><div class="two"><?= $f('Dimensions', 'dimensions', $g('dimensions')) ?><?= $f('Épaisseur', 'thickness', $g('thickness')) ?></div>
  <div class="two"><?= $f('Finitions (séparées par des virgules)', 'finishes', implode(', ', $g('finishes', []))) ?><?= $f('Poids', 'weight', $g('weight')) ?></div><div class="two"><?= $f('Unité de vente', 'unit', $g('unit')) ?><?= $f('Conditionnement', 'packaging', $g('packaging')) ?></div>
  <div class="two"><?= $f('Norme', 'standard', $g('standard')) ?><?= $f('Référence technique', 'technicalRef', $g('technicalRef')) ?></div><?= $f('Personnalisation possible', 'customization', $g('customization')) ?><?= $f('Documentation technique (URL https)', 'docUrl', $g('docUrl')) ?></fieldset>
  <fieldset><legend>Commercial</legend><div class="two"><?= $f('Prix TTC en € (vide = sur devis)', 'price', $g('price'), 'text', 'inputmode="decimal"') ?><?= $f('Stock (vide = non suivi)', 'stock', $g('stock'), 'text', 'inputmode="numeric"') ?></div><div class="two"><?= $f('Délai de fabrication / disponibilité', 'leadTime', $g('leadTime')) ?><?= $f('Conditions de livraison (note)', 'deliveryNote', $g('deliveryNote')) ?></div>
  <label class="check"><input type="checkbox" name="sellOnline" value="1" <?= $g('sellOnline') ? 'checked' : '' ?>> Autoriser la vente en ligne (si boutique activée, prix et stock renseignés)</label>
  <div class="two"><?= $f('Poids unitaire (kg) — pour la livraison', 'weightKg', $g('weightKg'), 'text', 'inputmode="decimal"') ?><?= $f('Volume unitaire (m³) — pour la livraison', 'volumeM3', $g('volumeM3'), 'text', 'inputmode="decimal"') ?></div>
  <label class="check"><input type="checkbox" name="transportQuote" value="1" <?= $g('transportQuote') ? 'checked' : '' ?>> Volumineux / lourd : transport à chiffrer sur devis (aucun paiement demandé en cas de livraison)</label></fieldset>
  <fieldset><legend>Variantes (dimensions, finitions, pierre, unité de vente)</legend><?= $ta('Une variante par ligne : Identifiant | Libellé | Dimensions | Finition | Pierre | Unité de vente | Prix TTC € | Stock | Poids kg | Volume m³ | Référence. Champs vides = non renseigné (jamais deviné). Sans variante, le prix/stock ci-dessus s’appliquent.', 'variants', implode("\n", array_map(fn($v) => implode(' | ', [$v['id'], $v['label'] ?? '', $v['dimensions'] ?? '', $v['finish'] ?? '', $v['stone'] ?? '', $v['unit'] ?? '', $v['price'] ?? '', $v['stock'] ?? '', $v['weightKg'] ?? '', $v['volumeM3'] ?? '', $v['sku'] ?? '']), $g('variants', []))), 5) ?></fieldset>
  <fieldset><legend>Photographies autorisées</legend><div class="thumbs"><?php foreach ($photos as $m) echo '<label><input type="checkbox" name="images[]" value="' . $h($m['file']) . '"' . (in_array($m['file'], $g('images', []), true) ? ' checked' : '') . '><br><img src="/media/photos/' . $h($m['file']) . '-480.webp" alt="" loading="lazy"><br>' . $h($m['title']) . '</label>'; ?></div><p class="muted">Ne rattachez que des photos du produit réel et autorisées (pas des photos de réalisations).</p></fieldset>
  <label>Statut<select name="status"><option value="published"<?= $g('status', 'published') === 'published' ? ' selected' : '' ?>>Publié</option><option value="draft"<?= $g('status') === 'draft' ? ' selected' : '' ?>>Brouillon (non visible)</option></select></label>
  <label class="check"><input type="checkbox" name="featured" value="1" <?= $g('featured') ? 'checked' : '' ?>> Produit phare</label>
  <button class="btn">Enregistrer</button></form>
<?php } elseif ($tab === 'categories') { $P = load_json('products'); ?>
  <h2>Catégories et sous-catégories</h2><p class="muted">Une sous-catégorie par ligne : <code>Nom | 1</code> (validée, visible) ou <code>Nom | 0</code> (proposition non validée). Propositions du cahier des charges : <code>public/data/products.json → proposedSubcategories</code>. Ne validez que ce que l’atelier propose réellement.</p>
  <form method="post" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="categories">
  <?php foreach ($P['categories'] as $c) { $sub = implode("\n", array_map(fn($s) => $s['name'] . ' | ' . ($s['validated'] ? '1' : '0'), $c['sub'] ?? [])); echo '<fieldset><legend>' . $h($c['id']) . '</legend>' . $f('Nom', "name[{$c['id']}]", $c['name']) . $ta('Sous-catégories', "sub[{$c['id']}]", $sub, 3) . '</fieldset>'; } ?>
  <?= $f('Nouvelle catégorie (nom)', 'new_name') ?><button class="btn">Enregistrer</button></form>
<?php } elseif ($tab === 'media') { $M = load_json('media'); $man = manifest(); $maxUp = ini_get('upload_max_filesize'); ?>
  <h2>Médias</h2><p class="muted">Limite d’envoi du serveur : <?= $h($maxUp) ?> (à relever côté hébergement pour les vidéos). Les photos sont converties en WebP<?= function_exists('imageavif') ? '/AVIF' : '' ?> à plusieurs tailles, sans recadrage ; l’original est conservé en stockage privé. Tout nouveau média est <strong>non publié</strong> jusqu’à vérification.</p>
  <form method="post" enctype="multipart/form-data" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="media_photo"><fieldset><legend>Ajouter une photo</legend>
  <label>Fichier (JPEG, PNG, WebP)<input type="file" name="file" accept="image/jpeg,image/png,image/webp" required></label><?= $f('Titre *', 'title', '', 'text', 'required') ?><?= $f('Texte alternatif *', 'alt', '', 'text', 'required') ?><?= $f('Catégorie', 'category', '', 'text', 'list="mcats"') ?>
  <label class="check"><input type="checkbox" name="aud[]" value="b2c" checked> Particuliers</label><label class="check"><input type="checkbox" name="aud[]" value="b2b" checked> Professionnels</label><button class="btn">Envoyer la photo</button></fieldset></form>
  <form method="post" enctype="multipart/form-data" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="media_video"><fieldset><legend>Ajouter une vidéo</legend>
  <label>Vidéo MP4 (H.264)<input type="file" name="video" accept="video/mp4" required></label><label>Affiche (image extraite de la vidéo, mêmes proportions)<input type="file" name="poster" accept="image/jpeg,image/png,image/webp" required></label>
  <?= $f('Titre *', 'title', '', 'text', 'required') ?><?= $f('Texte alternatif *', 'alt', '', 'text', 'required') ?><?= $f('Catégorie', 'category', '', 'text', 'list="mcats"') ?><label class="check"><input type="checkbox" name="aud[]" value="b2c" checked> Particuliers</label><label class="check"><input type="checkbox" name="aud[]" value="b2b" checked> Professionnels</label><button class="btn">Envoyer la vidéo</button></fieldset></form>
  <datalist id="mcats"><?php foreach ($M['categories'] as $c) echo '<option value="' . $h($c) . '">'; ?></datalist>
  <h3>Bibliothèque (<?= count($M['items']) ?>)</h3>
  <?php foreach ($M['items'] as $it) { $thumb = $it['type'] === 'photo' ? "/media/photos/{$it['file']}-480.webp" : "/media/videos/{$it['file']}-thumb.webp"; ?>
  <form method="post" class="item"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="media_edit"><input type="hidden" name="id" value="<?= $h($it['id']) ?>"><img src="<?= $h($thumb) ?>" alt="" width="100" loading="lazy"><div>
  <strong><?= $h($it['type']) ?></strong> — <?= $f('Titre', 'title', $it['title']) ?><?= $f('Texte alternatif', 'alt', $it['alt']) ?><?= $f('Catégorie', 'category', $it['category'], 'text', 'list="mcats"') ?><?= $f('Emplacements mis en avant (virgules : home-b2b, home-b2c, sur-mesure, sur-mesure-photo, savoir-faire, services, qui)', 'featured', implode(', ', $it['featured'] ?? [])) ?>
  <label class="check"><input type="checkbox" name="aud[]" value="b2c" <?= in_array('b2c', $it['audiences']) ? 'checked' : '' ?>> Particuliers</label> <label class="check"><input type="checkbox" name="aud[]" value="b2b" <?= in_array('b2b', $it['audiences']) ? 'checked' : '' ?>> Professionnels</label>
  <label class="check"><input type="checkbox" name="published" value="1" <?= ($it['published'] ?? true) ? 'checked' : '' ?>> Publié</label><button class="btn ghost">Enregistrer</button></div></form><?php } ?>
<?php } elseif ($tab === 'mail') { $rows = $pdo->query('SELECT * FROM mail_outbox ORDER BY id DESC LIMIT 150')->fetchAll(); ?>
  <h2>E-mails transactionnels</h2><p class="muted">Journal réel de chaque message : « envoyé » uniquement si le serveur l’a accepté ; « non configuré » si <code>mail_enabled</code> est faux (le message n’est alors PAS parti).</p>
  <table><tr><th>Date</th><th>Type</th><th>Destinataire</th><th>Objet</th><th>Référence</th><th>Statut</th></tr><?php foreach ($rows as $r) echo '<tr><td>' . $h($r['created_at']) . '</td><td>' . $h($r['kind']) . '</td><td>' . $h($r['to_email']) . '</td><td>' . $h($r['subject']) . '</td><td>' . $h($r['ref']) . '</td><td>' . $h($r['status']) . '</td></tr>'; if (!$rows) echo '<tr><td colspan="6">Aucun e-mail.</td></tr>'; ?></table>
<?php } elseif ($tab === 'diagnostic') { ?>
  <h2>Diagnostic de compatibilité hébergement</h2><p class="muted">Contrôles réalisés sur le serveur actuel. Un serveur de développement ne prouve pas la compatibilité Hostinger : relancez ce diagnostic une fois le site déposé sur l’hébergement de préproduction.</p>
  <table><tr><th>Contrôle</th><th>Résultat</th><th>Détail</th></tr><?php foreach (hosting_checks() as $c) echo '<tr><td>' . $h($c['label']) . '</td><td>' . ['ok' => '✅ OK', 'warn' => '🟠 À vérifier', 'fail' => '❌ Bloquant'][$c['status']] . '</td><td>' . $h($c['detail']) . '</td></tr>'; ?></table>
<?php } elseif ($tab === 'settings') { $S = load_json('site'); $a = $S['address']; $d = $S['delivery']; $L = $S['legal']; ?>
  <h2>Paramètres</h2><form method="post" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="settings">
  <fieldset><legend>Coordonnées</legend><div class="two"><?= $f('Téléphone fixe', 'phone', $S['phone']) ?><?= $f('E-mail de contact / devis', 'quoteEmail', $S['quoteEmail'], 'email') ?></div><?= $ta('Mobiles (un par ligne)', 'mobiles', implode("\n", $S['mobiles']), 2) ?>
  <?= $f('Adresse', 'street', $a['street']) ?><div class="two"><?= $f('Code postal', 'postcode', $a['postcode']) ?><?= $f('Ville', 'city', $a['city']) ?></div><?= $f('Pays', 'country', $a['country']) ?>
  <?= $ta('Horaires (un par ligne : Jours | Heures)', 'hours', implode("\n", array_map(fn($x) => $x['days'] . ' | ' . $x['time'], $S['hours'])), 4) ?></fieldset>
  <fieldset><legend>Livraison (aucune valeur par défaut)</legend><?= $f('Montant minimum de commande pour la livraison (€)', 'minOrder', $d['minOrderAmount'] ?? '') ?>
  <label>Retrait à l’atelier<select name="pickup"><option value="">À définir</option><option value="yes"<?= ($d['pickupAtWorkshop'] ?? null) === true ? ' selected' : '' ?>>Oui</option><option value="no"<?= ($d['pickupAtWorkshop'] ?? null) === false ? ' selected' : '' ?>>Non</option></select></label>
  <?= $ta('Zones de livraison confirmées (une par ligne)', 'zones', implode("\n", $d['zones'] ?? []), 3) ?><?= $ta('Zones commerciales (non garanties comme zones de livraison)', 'areas', implode("\n", $d['commercialAreas'] ?? []), 4) ?>
  <?= $ta('Grille de transport — une ligne par tarif : Libellé | Prix TTC € | Départements (ex. 34,30) | Note | Poids max kg | Volume max m³ | Distance max km. Les 3 derniers champs sont facultatifs ; la 1re ligne qui correspond s’applique. Donnée manquante = devis de transport.', 'pricing', implode("\n", array_map(fn($x) => implode(' | ', [$x['zone'], $x['price'] ?? '', implode(',', $x['departments'] ?? []), $x['note'] ?? '', $x['maxKg'] ?? '', $x['maxM3'] ?? '', $x['maxKm'] ?? '']), $d['pricing'] ?? [])), 4) . $ta('Distance atelier → département, en km (une ligne « 34=20 »), pour les tarifs à distance', 'distanceKm', implode("\n", array_map(fn($k, $v) => $k . '=' . $v, array_keys($d['distanceKm'] ?? []), $d['distanceKm'] ?? [])), 3) . $f('Durée de réservation du stock avant paiement (minutes, vide = 60)', 'reservationMinutes', $S['shop']['reservationMinutes'] ?? '') . $f('Taux de TVA % (vide = prix HT non affichés)', 'vatRate', $S['vatRate'] ?? '') ?></fieldset>
  <fieldset><legend>Informations légales (à vérifier)</legend><div class="two"><?= $f('Raison sociale', 'legal_company', $L['company']) ?><?= $f('Identifiant', 'legal_id', $L['id']) ?></div><div class="two"><?= $f('TVA intracommunautaire', 'legal_vat', $L['vat']) ?><?= $f('Capital', 'legal_capital', $L['capital']) ?></div><div class="two"><?= $f('Directeur de la publication', 'legal_publicationDirector', $L['publicationDirector']) ?><?= $f('Téléphone légal', 'legal_phone', $L['phone']) ?></div><?= $f('Statut / remarque affichée', 'legal__status', $L['_status']) ?></fieldset>
  <fieldset><legend>Mesure d’audience et boutique</legend><?= $f('Identifiant GA4 (G-XXXXXXXX) — chargé seulement après consentement', 'ga4Id', $S['ga4Id'] ?? '') ?><?= $f('Search Console — nom du fichier de vérification fourni par Google (googleXXXXXXXX.html)', 'gscFile', $S['gscFile'] ?? '') ?>
  <label class="check"><input type="checkbox" name="shop" value="1" <?= ($S['shop']['enabled'] ?? false) ? 'checked' : '' ?>> Boutique activée (autorise « Ajouter au panier » pour les produits vendables ; <strong>aucun paiement n’existe encore</strong>)</label>
  <label class="check"><input type="checkbox" name="shop_confirm" value="1"> Je confirme que prix, stocks, livraison, CGV et prestataire de paiement sont validés (requis pour activer)</label></fieldset>
  <button class="btn">Enregistrer</button></form>
<?php } elseif ($tab === 'content') { $V = load_json('services'); $R = load_json('reviews'); ?>
  <h2>Contenus</h2><form method="post" class="quote"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="content">
  <?= $ta('Services (un par ligne)', 'services', implode("\n", $V['services']['list']), 10) ?><?= $ta('Étapes de fabrication (une par ligne)', 'steps', implode("\n", $V['steps']), 8) ?><?= $ta('Pourquoi nous choisir (un par ligne)', 'reasons', implode("\n", $V['reasons']), 8) ?>
  <?= $ta('Activités accueil (Titre | Texte | lien relatif)', 'activities', implode("\n", array_map(fn($x) => $x['title'] . ' | ' . $x['text'] . ' | ' . $x['link'], $V['activities'])), 5) ?>
  <?= $ta('Avis clients (Auteur | Texte) — authentiques uniquement', 'reviews', implode("\n", array_map(fn($x) => $x['author'] . ' | ' . $x['text'], $R['reviews'])), 4) ?>
  <label class="check"><input type="checkbox" name="authentic" value="1"> Ces avis sont authentiques et autorisés par leurs auteurs (requis si des avis sont saisis)</label><button class="btn">Enregistrer</button></form>
<?php } else { $set = isset(DATASETS[$_GET['set'] ?? '']) ? $_GET['set'] : 'products'; ?>
  <p class="tabs"><?php foreach (DATASETS as $k => $l) echo '<a href="?tab=advanced&amp;set=' . $k . '">' . $h($l) . '</a>'; ?></p><h2><?= $h(DATASETS[$set]) ?> (JSON brut)</h2><p class="muted">Réservé aux utilisateurs avancés. Une sauvegarde est créée à chaque enregistrement.</p>
  <form method="post"><input type="hidden" name="csrf" value="<?= $h($csrf) ?>"><input type="hidden" name="do" value="save"><input type="hidden" name="set" value="<?= $h($set) ?>"><textarea class="json" name="json" spellcheck="false" aria-label="Contenu JSON"><?= $h(file_get_contents(data_dir() . "/$set.json")) ?></textarea><p><button class="btn">Enregistrer</button></p></form>
<?php } ?></main></html>
