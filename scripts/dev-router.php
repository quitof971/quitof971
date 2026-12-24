<?php
// Routeur de développement pour `php -S` (reproduit .htaccess). Usage : php -S localhost:8123 -t public scripts/dev-router.php
$u = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('#^/(particuliers|professionnels)/nos-produits/([a-z0-9-]+)/?$#', $u, $m)) { $_GET = ['aud' => $m[1], 'id' => $m[2]] + $_GET; require __DIR__ . '/../public/produit.php'; return true; }
if (preg_match('#^/(google[a-z0-9]{8,40}\.html)$#', $u, $m)) { $_GET['f'] = $m[1]; require __DIR__ . '/../public/gsc.php'; return true; }
if ($u === '/sitemap.xml') { require __DIR__ . '/../public/sitemap.php'; return true; }
if (preg_match('#/(_[^/]*|[^/]*\.sqlite|config\.local\.php)$#', $u)) { http_response_code(403); return true; }
if ($u === '/nos-produits/' || $u === '/nos-produits') { header('Location: /particuliers/nos-produits/', true, 301); return true; }
return false;
