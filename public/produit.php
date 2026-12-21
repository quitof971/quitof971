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
$sellable = ($S['shop']['enabled'] ?? false) === true && ($p['sellOnline'] ?? false) === true && isset($p['price'], $p['stock']) && $p['price'] !== null && $p['stock'] > 0;
$similar = array_slice(array_filter($P['products'], fn($x) => $x['id'] !== $id && $x['category'] === $p['category'] && ($x['status'] ?? 'published') !== 'draft'), 0, 3);
$other = array_slice(array_filter($P['products'], fn($x) => $x['id'] !== $id && $x['category'] !== $p['category'] && ($x['status'] ?? 'published') !== 'draft'), 0, 3);
$rows = [['Référence', $p['reference'] ?? null], ['Catégorie', $cat['name'] ?? null], ['Famille', $fam], ['Norme', $p['standard'] ?? null], ['Référence technique', $p['technicalRef'] ?? null], ['Conditionnement', $p['packaging'] ?? null], ['Type de pierre', $p['stone'] ?? null], ['Provenance', $p['origin'] ?? null], ['Sous-catégorie', $p['subcategory'] ?? null], ['Personnalisation', $p['customization'] ?? null], ['Conditions de livraison', $p['deliveryNote'] ?? null], ['Dimensions', $p['dimensions'] ?? null], ['Épaisseur', $p['thickness'] ?? null], ['Finitions', implode(', ', $p['finishes'] ?? [])], ['Poids', $p['weight'] ?? null], ['Unité de vente', $p['unit'] ?? null], ['Disponibilité', isset($p['stock']) && $p['stock'] !== null ? ($p['stock'] > 0 ? 'En stock' : 'Sur demande') : null], ['Délai', $p['leadTime'] ?? null]];
if ($aud === 'b2c') $rows = array_filter($rows, fn($r) => in_array($r[0], ['Conditionnement', 'Type de pierre', 'Provenance', 'Dimensions', 'Finitions', 'Disponibilité', 'Délai', 'Personnalisation', 'Conditions de livraison'], true));
$title = $p['name']; $desc = mb_substr((string)$p['description'], 0, 155);
$canon = rtrim($S['baseUrl'], '/') . "/particuliers/nos-produits/$id/";
$ld = ['@context' => 'https://schema.org', '@type' => 'Product', 'name' => $p['name'], 'description' => $p['description'], 'sku' => $p['reference'] ?? $id, 'brand' => ['@type' => 'Organization', 'name' => 'Atelier Farrusseng']];
if ($sellable) $ld['offers'] = ['@type' => 'Offer', 'priceCurrency' => 'EUR', 'price' => (string)$p['price'], 'availability' => 'https://schema.org/InStock'];
?><!doctype html><html lang="fr" data-aud="<?= $aud ?>" data-rel="nos-produits/<?= $h($id) ?>/"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $h($title) ?> — Atelier Farrusseng</title><meta name="description" content="<?= $h($desc) ?>"><link rel="canonical" href="<?= $h($canon) ?>"><link rel="stylesheet" href="/assets/style.css"><script type="application/ld+json"><?= json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?></script></head><body>
<a class="skip" href="#main">Aller au contenu</a>
<header class="top"><div class="top-row"><a class="brand" href="<?= $base ?>"><img src="/assets/logo.webp" width="587" height="597" alt="" class="logo"><span>Atelier Farrusseng<small><?= $aud === 'b2b' ? 'Professionnels' : 'Particuliers' ?></small></span></a>
<div class="toggle" role="group" aria-label="Choisir votre espace"><a href="/particuliers/nos-produits/<?= $h($id) ?>/" data-space="b2c"<?= $aud === 'b2c' ? ' aria-current="true"' : '' ?>>Particuliers</a><a href="/professionnels/nos-produits/<?= $h($id) ?>/" data-space="b2b"<?= $aud === 'b2b' ? ' aria-current="true"' : '' ?>>Professionnels</a></div>
<a class="btn cta-head" href="<?= $base ?>vos-projets/">Réaliser votre projet (Devis)</a></div><nav aria-label="Navigation principale"><a href="<?= $base ?>">Accueil</a><a href="<?= $base ?>nos-offres/">Nos offres</a><a href="<?= $base ?>nos-produits/" aria-current="page"><?= $aud === 'b2b' ? 'Catalogue professionnel' : 'Nos produits' ?></a><a href="<?= $base ?>nos-services/">Services</a><a href="<?= $base ?>commander/">Commander</a><a href="<?= $base ?>contact/">Contact</a></nav></header>
<main id="main"><p class="crumbs"><a href="<?= $base ?>nos-produits/"><?= $aud === 'b2b' ? 'Catalogue professionnel' : 'Nos produits' ?></a> › <a href="<?= $base ?>nos-produits/#<?= $h($p['category']) ?>"><?= $h($cat['name'] ?? '') ?></a></p>
<div class="prod-page"><div><?php if (!empty($p['images'])) foreach ($p['images'] as $im) echo '<img src="/media/photos/' . $h(basename($im)) . '-800.webp" alt="' . $h($p['name']) . '" loading="lazy">'; else echo '<div class="noimg" role="img" aria-label="Photographie à venir">Photo à venir</div>'; ?></div>
<div><span class="badge"><?= $h($fam) ?></span><h1><?= $h($p['name']) ?></h1><p><?= $h($p['description']) ?></p>
<?php if (!empty($p['applications'])) { echo '<h2>Usages</h2><ul>'; foreach ($p['applications'] as $a) echo '<li>' . $h($a) . '</li>'; echo '</ul>'; } if (!empty($p['features'])) { echo '<h2>Points forts</h2><ul>'; foreach ($p['features'] as $a) echo '<li>' . $h($a) . '</li>'; echo '</ul>'; } ?>
<dl><?php foreach ($rows as [$k, $v]) if ($v) echo '<dt>' . $h($k) . '</dt><dd>' . $h($v) . '</dd>'; ?></dl>
<?php if (!empty($p['docUrl']) && preg_match('#^https?://#', $p['docUrl'])) echo '<p><a href="' . $h($p['docUrl']) . '" rel="noopener">Documentation technique</a></p>'; ?>
<?php if ($sellable): ?><p class="price"><?= $h($p['price']) ?> €<?= $aud === 'b2b' ? ' HT' : ' TTC' ?></p><p class="actions"><button class="btn" data-add="<?= $h($id) ?>">Ajouter au panier</button></p>
<?php else: ?><p class="notice">Prix et disponibilité communiqués sur devis.</p><p class="actions"><a class="btn" href="<?= $base ?>vos-projets/?produit=<?= rawurlencode($p['name']) ?>">Demander un devis</a></p><?php endif; ?>
<p><a class="btn ghost" href="<?= $base ?>vos-projets/?produit=<?= rawurlencode($p['name'] . ' — fabrication sur mesure') ?>">Demander une fabrication sur mesure</a></p></div></div>
<?php foreach ([['Produits similaires', $similar], ['Produits complémentaires', $other]] as [$t, $l]) if ($l) { echo '<section><h2>' . $t . '</h2><ul>'; foreach ($l as $x) echo '<li><a href="' . $base . 'nos-produits/' . $h($x['id']) . '/">' . $h($x['name']) . '</a></li>'; echo '</ul></section>'; } ?>
</main><footer><div data-contact="compact"></div><p><a href="<?= $base ?>mentions-legales/">Mentions légales</a></p></footer>
<div id="lightbox" hidden><button class="close" aria-label="Fermer">×</button><div class="lb-body"></div></div><div id="consent" hidden><p>Mesure d’audience anonyme uniquement si vous l’acceptez.</p><button class="btn" data-consent="yes">Accepter</button><button class="btn ghost" data-consent="no">Refuser</button></div>
<script type="module" src="/assets/app.js"></script></body></html>
