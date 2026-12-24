<?php
// Sitemap dynamique : pages statiques indexables + fiches produits publiées.
header('Content-Type: application/xml; charset=utf-8');
$S = json_decode(file_get_contents(__DIR__ . '/data/site.json'), true); $b = rtrim($S['baseUrl'], '/');
$urls = json_decode(file_get_contents(__DIR__ . '/data/_static-urls.json'), true);
foreach (json_decode(file_get_contents(__DIR__ . '/data/products.json'), true)['products'] as $p) if (($p['status'] ?? 'published') !== 'draft') foreach (['particuliers', 'professionnels'] as $d) $urls[] = "/$d/nos-produits/{$p['id']}/";
echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'; foreach ($urls as $u) echo '<url><loc>' . htmlspecialchars($b . $u) . '</loc></url>'; echo '</urlset>';
