<?php
declare(strict_types=1);
// Fiche produit dynamique rendue côté serveur (SEO) à partir de data/products.json. Adaptée B2B/B2C.
$aud = (($_GET['aud'] ?? '') === 'professionnels') ? 'b2b' : 'b2c'; $dir = $aud === 'b2b' ? 'professionnels' : 'particuliers'; $base = "/$dir/";
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$P = json_decode(file_get_contents(__DIR__ . '/data/products.json'), true); $S = json_decode(file_get_contents(__DIR__ . '/data/site.json'), true);
$id = (string)($_GET['id'] ?? ''); $p = null; foreach ($P['products'] as $x) if ($x['id'] === $id && ($x['status'] ?? 'published') !== 'draft') $p = $x;
if (!$p) { http_response_code(404); echo '<!doctype html><meta charset="utf-8"><title>Produit introuvable</title><p>Produit introuvable. <a href="' . $base . 'nos-produits/">Retour au catalogue</a></p>'; exit; }
$cat = null; foreach ($P['categories'] as $c) if ($c['id'] === $p['category']) $cat = $c;
$fam = ''; foreach ($P['families'] as $f) if ($f['id'] === ($p['family'] ?? '')) $fam = $f['name'];
$vs = array_values(array_filter($p['variants'] ?? [], fn($v) => !empty($v['id'])));
$vSell = fn($v) => ($v['price'] ?? null) !== null && ($v['stock'] ?? null) !== null && $v['stock'] > 0 && ($v['sellOnline'] ?? true) !== false;
$shopOn = ($S['shop']['enabled'] ?? false) === true && ($p['sellOnline'] ?? false) === true;
$sellable = $shopOn && ($vs ? count(array_filter($vs, $vSell)) > 0 : (isset($p['price'], $p['stock']) && $p['price'] !== null && $p['stock'] > 0));
$eur = fn($n) => number_format((float)$n, 2, ',', ' ') . ' €';
$similar = array_slice(array_filter($P['products'], fn($x) => $x['id'] !== $id && $x['category'] === $p['category'] && ($x['status'] ?? 'published') !== 'draft'), 0, 3);
$other = array_slice(array_filter($P['products'], fn($x) => $x['id'] !== $id && $x['category'] !== $p['category'] && ($x['status'] ?? 'published') !== 'draft'), 0, 3);
$rows = [['Référence', $p['reference'] ?? null], ['Catégorie', $cat['name'] ?? null], ['Famille', $fam], ['Norme', $p['standard'] ?? null], ['Référence technique', $p['technicalRef'] ?? null], ['Conditionnement', $p['packaging'] ?? null], ['Type de pierre', $p['stone'] ?? null], ['Provenance', $p['origin'] ?? null], ['Sous-catégorie', $p['subcategory'] ?? null], ['Personnalisation', $p['customization'] ?? null], ['Conditions de livraison', $p['deliveryNote'] ?? null], ['Dimensions', $p['dimensions'] ?? null], ['Épaisseur', $p['thickness'] ?? null], ['Finitions', implode(', ', $p['finishes'] ?? [])], ['Poids', $p['weight'] ?? null], ['Unité de vente', $p['unit'] ?? null], ['Disponibilité', isset($p['stock']) && $p['stock'] !== null ? ($p['stock'] > 0 ? 'En stock' : 'Sur demande') : null], ['Délai', $p['leadTime'] ?? null]];
if ($aud === 'b2c') $rows = array_filter($rows, fn($r) => in_array($r[0], ['Conditionnement', 'Type de pierre', 'Provenance', 'Dimensions', 'Finitions', 'Disponibilité', 'Délai', 'Personnalisation', 'Conditions de livraison'], true));
$title = $p['name']; $desc = mb_substr((string)$p['description'], 0, 155);
$canon = rtrim($S['baseUrl'], '/') . "/particuliers/nos-produits/$id/";
$ld = ['@context' => 'https://schema.org', '@type' => 'Product', 'name' => $p['name'], 'description' => $p['description'], 'sku' => $p['reference'] ?? $id, 'brand' => ['@type' => 'Organization', 'name' => 'Atelier Farrusseng']];
if ($sellable) $ld['offers'] = $vs ? array_values(array_map(fn($v) => ['@type' => 'Offer', 'name' => $v['label'] ?? $v['id'], 'sku' => $v['sku'] ?? $v['id'], 'priceCurrency' => 'EUR', 'price' => (string)$v['price'], 'availability' => 'https://schema.org/InStock'], array_filter($vs, $vSell))) : ['@type' => 'Offer', 'priceCurrency' => 'EUR', 'price' => (string)$p['price'], 'availability' => 'https://schema.org/InStock'];
if (!empty($p['images'])) $ld['image'] = array_map(fn($im) => rtrim($S['baseUrl'], '/') . '/media/photos/' . basename($im) . '-800.webp', $p['images']);
$crumbs = ['@context' => 'https://schema.org', '@type' => 'BreadcrumbList', 'itemListElement' => [['@type' => 'ListItem', 'position' => 1, 'name' => 'Accueil', 'item' => rtrim($S['baseUrl'], '/') . "/$dir/"], ['@type' => 'ListItem', 'position' => 2, 'name' => $aud === 'b2b' ? 'Catalogue professionnel' : 'Nos produits', 'item' => rtrim($S['baseUrl'], '/') . "/$dir/nos-produits/"], ['@type' => 'ListItem', 'position' => 3, 'name' => $p['name']]]];
$L = json_decode((string)@file_get_contents(__DIR__ . '/data/_layout.json'), true)[$aud] ?? null; $rel = "nos-produits/$id/"; $fill = fn($x) => str_replace('{{REL}}', $rel, (string)$x);
?><!doctype html><html lang="fr" data-aud="<?= $aud ?>" data-rel="<?= $h($rel) ?>"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $h($title) ?> — Atelier Farrusseng</title><meta name="description" content="<?= $h($desc) ?>"><link rel="canonical" href="<?= $h($canon) ?>"><meta property="og:title" content="<?= $h($title) ?> — Atelier Farrusseng"><meta property="og:description" content="<?= $h($desc) ?>"><meta property="og:type" content="product"><meta property="og:image" content="<?= $h(rtrim($S['baseUrl'], '/') . '/media/photos/' . (!empty($p['images']) ? basename($p['images'][0]) : 'pilier-pierre-mouluree') . '-1200.webp') ?>">
<link rel="icon" href="/assets/logo.png"><link rel="stylesheet" href="/assets/style.css"><script type="application/ld+json"><?= json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?></script><script type="application/ld+json"><?= json_encode($crumbs, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?></script></head><body>
<?= $L ? $fill($L['header']) : '<a href="' . $base . '">Atelier Farrusseng</a>' ?>
<main id="main"><p class="crumbs"><a href="<?= $base ?>nos-produits/"><?= $aud === 'b2b' ? 'Catalogue professionnel' : 'Nos produits' ?></a> › <a href="<?= $base ?>nos-produits/#<?= $h($p['category']) ?>"><?= $h($cat['name'] ?? '') ?></a></p>
<div class="prod-page"><div><?php if (!empty($p['images'])) foreach ($p['images'] as $im) echo '<img src="/media/photos/' . $h(basename($im)) . '-800.webp" alt="' . $h($p['name']) . '" loading="lazy">'; else echo '<div class="noimg" role="img" aria-label="Photographie à venir">Photo à venir</div>'; ?></div>
<div><span class="badge"><?= $h($fam) ?></span><h1><?= $h($p['name']) ?></h1><p><?= $h($p['description']) ?></p>
<?php if (!empty($p['applications'])) { echo '<h2>Usages</h2><ul>'; foreach ($p['applications'] as $a) echo '<li>' . $h($a) . '</li>'; echo '</ul>'; } if (!empty($p['features'])) { echo '<h2>Points forts</h2><ul>'; foreach ($p['features'] as $a) echo '<li>' . $h($a) . '</li>'; echo '</ul>'; } ?>
<dl><?php foreach ($rows as [$k, $v]) if ($v) echo '<dt>' . $h($k) . '</dt><dd>' . $h($v) . '</dd>'; ?></dl>
<?php if (!empty($p['docUrl']) && preg_match('#^https?://#', $p['docUrl'])) echo '<p><a href="' . $h($p['docUrl']) . '" rel="noopener">Documentation technique</a></p>'; ?>
<?php if ($vs): $cols = ['dimensions' => 'Dimensions', 'finish' => 'Finition', 'stone' => 'Pierre', 'unit' => 'Unité de vente']; ?>
<h2 id="options">Options disponibles</h2><div class="tablewrap"><table class="cart variants"><thead><tr><th>Option</th><?php foreach ($cols as $k => $l) if (array_filter(array_column($vs, $k))) echo '<th>' . $l . '</th>'; ?><th>Prix TTC</th></tr></thead><tbody>
<?php foreach ($vs as $v) { echo '<tr><td>' . $h($v['label'] ?? $v['id']) . '</td>'; foreach ($cols as $k => $l) if (array_filter(array_column($vs, $k))) echo '<td>' . $h($v[$k] ?? '—') . '</td>'; echo '<td>' . (($v['price'] ?? null) !== null && $shopOn ? ($vSell($v) ? $eur($v['price']) : $eur($v['price']) . ' <small>(indisponible)</small>') : 'Sur devis') . '</td></tr>'; } ?></tbody></table></div>
<?php endif; ?>
<?php if ($sellable): ?><div data-buy><?php if ($vs): ?><label>Choisissez votre option<select data-variant><?php foreach ($vs as $v) if ($vSell($v)) echo '<option value="' . $h($v['id']) . '">' . $h($v['label'] ?? $v['id']) . ' — ' . $eur($v['price']) . ' TTC</option>'; ?></select></label><?php else: ?><p class="price"><?= $h($eur($p['price'])) ?> TTC<?php if (!empty($S['vatRate'])) echo ' <small>(' . $h($eur((float)$p['price'] / (1 + $S['vatRate'] / 100))) . ' HT)</small>'; ?></p><?php endif; ?>
<p class="actions"><button class="btn" data-add="<?= $h($id) ?>">Ajouter au panier</button></p></div>
<?php else: ?><p class="notice">Prix et disponibilité communiqués sur devis.</p><p class="actions"><a class="btn" href="<?= $base ?>vos-projets/?produit=<?= rawurlencode($p['name']) ?>">Demander un devis</a></p><?php endif; ?>
<?php if ($aud === 'b2b'): ?><p class="muted">Commandes professionnelles : <a href="<?= $base ?>mon-compte/">compte professionnel</a> (activé après validation par l’atelier) · <a href="<?= $base ?>conditions-commerciales/">conditions commerciales</a>.</p><?php endif; ?>
<p><a class="btn ghost" href="<?= $base ?>vos-projets/?produit=<?= rawurlencode($p['name'] . ' — fabrication sur mesure') ?>">Demander une fabrication sur mesure</a></p></div></div>
<?php foreach ([['Produits similaires', $similar], ['Produits complémentaires', $other]] as [$t, $l]) if ($l) { echo '<section><h2>' . $t . '</h2><ul>'; foreach ($l as $x) echo '<li><a href="' . $base . 'nos-produits/' . $h($x['id']) . '/">' . $h($x['name']) . '</a></li>'; echo '</ul></section>'; } ?>
</main>
<?= $L ? $fill($L['footer']) : '' ?></body></html>
