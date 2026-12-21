// Génère les deux sites : /particuliers/ (B2C) et /professionnels/ (B2B), + racine, robots, sitemap statique de secours.
// Contenus dynamiques (galerie, catalogue, contacts) = JSON dans public/data, rendus côté navigateur ; fiches produits = produit.php.
import fs from 'node:fs'; import path from 'node:path';
const PUB = path.resolve(import.meta.dirname, '../public');
const BASE_URL = 'https://www.atelierfarrusseng.fr';
const T = { b2c: { dir: 'particuliers', label: 'Particuliers', other: 'professionnels' }, b2b: { dir: 'professionnels', label: 'Professionnels', other: 'particuliers' } };
const base = (aud) => `/${T[aud].dir}/`;
const L = (aud, c, p) => aud === 'b2b' ? p : c; // libellé par audience

const nav = (aud) => [
  ['', 'Accueil'],
  ['nos-offres/', 'Nos offres', [['nos-produits/', L(aud, 'Nos produits', 'Catalogue professionnel')], ['nos-services/', L(aud, 'Nos services', 'Services professionnels')]]],
  ['commander/', 'Commander'], ['vos-projets/', 'Vos projets'],
  ['nos-realisations/', L(aud, 'Nos réalisations', 'Nos réalisations professionnelles')],
  ['qui-sommes-nous/', 'Qui sommes-nous ?'], ['notre-savoir-faire/', 'Notre savoir-faire'],
  ['pourquoi-nous-choisir/', 'Pourquoi nous choisir ?'], ['contact/', L(aud, 'Contact', 'Contact professionnel')]];

const ph = (id, cls = '') => `<div class="media-slot ${cls}" data-feature="${id}"></div>`;
const cta = (aud, t = 'Réaliser votre projet (Devis)') => `<a class="btn" href="${base(aud)}vos-projets/" data-track="cta_devis">${t}</a>`;
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const localBusiness = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'Atelier Farrusseng', url: BASE_URL, slogan: 'Nos pierres, votre projet.', telephone: '+33467862035', email: 'atelierfarrusseng@outlook.fr',
  address: { '@type': 'PostalAddress', streetAddress: '761 Route de Sommières — RD 610', postalCode: '34160', addressLocality: 'Saint-Geniès-des-Mourgues', addressCountry: 'FR' },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:30', closes: '18:00' }, { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '14:00' }] };

function layout(aud, rel, { title, desc, body, noindex, canonicalAud, schema }) {
  const a = T[aud], b = base(aud);
  const navHtml = nav(aud).map(([p, l, sub]) => sub
    ? `<div class="dd"><a href="${b}${p}"${p === rel ? ' aria-current="page"' : ''}>${l}</a><div class="dd-menu">${sub.map(([sp, sl]) => `<a href="${b}${sp}">${sl}</a>`).join('')}</div></div>`
    : `<a href="${b}${p}"${p === rel ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  const canon = `${BASE_URL}/${T[canonicalAud || aud].dir}/${rel}`;
  return `<!doctype html><html lang="fr" data-aud="${aud}" data-rel="${rel}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — Atelier Farrusseng</title><meta name="description" content="${desc}">${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
<link rel="canonical" href="${canon}"><meta property="og:title" content="${title} — Atelier Farrusseng"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:image" content="${BASE_URL}/media/photos/pilier-pierre-mouluree-1200.webp">
<link rel="icon" href="/assets/logo.png"><link rel="stylesheet" href="/assets/style.css">${schema ? ld(schema) : ''}</head><body>
<a class="skip" href="#main">Aller au contenu</a>
<header class="top"><div class="top-row"><a class="brand" href="${b}"><img src="/assets/logo.webp" width="587" height="597" alt="" class="logo"><span>Atelier Farrusseng<small>${a.label}</small></span></a>
<div class="toggle" role="group" aria-label="Choisir votre espace"><a href="/particuliers/${rel}" data-space="b2c"${aud === 'b2c' ? ' aria-current="true"' : ''}>Particuliers</a><a href="/professionnels/${rel}" data-space="b2b"${aud === 'b2b' ? ' aria-current="true"' : ''}>Professionnels</a></div>
<a class="btn cta-head" href="${b}vos-projets/" data-track="cta_devis">Réaliser votre projet (Devis)</a></div>
<details class="menu" open><summary>Menu</summary><nav aria-label="Navigation principale">${navHtml}</nav></details></header>
<main id="main">${body}</main>
<footer><img src="/assets/logo.webp" width="587" height="597" alt="Atelier Farrusseng" class="logo-foot" loading="lazy"><p><em>Nos pierres, votre projet.</em></p><div data-contact="compact"></div>
<p class="legal-links"><a href="${b}mentions-legales/">Mentions légales</a> · <a href="${b}confidentialite/">Confidentialité</a> · <a href="${b}cookies/">Cookies</a> · <a href="${b}livraison/">Livraison</a> · <a href="${b}retours/">Retours</a> · ${aud === 'b2c' ? `<a href="${b}cgv/">CGV</a> · <a href="${b}retractation/">Rétractation</a>` : `<a href="${b}conditions-commerciales/">Conditions commerciales</a>`}</p></footer>
<div id="lightbox" role="dialog" aria-modal="true" aria-label="Média" hidden><button class="close" aria-label="Fermer">×</button><div class="lb-body"></div></div>
<div id="consent" role="region" aria-label="Cookies" hidden><p>Nous mesurons l’audience de façon anonyme uniquement si vous l’acceptez.</p><button class="btn" data-consent="yes">Accepter</button><button class="btn ghost" data-consent="no">Refuser</button> <a href="${b}cookies/">En savoir plus</a></div>
<script type="module" src="/assets/app.js"></script></body></html>`;
}

const quoteForm = (aud) => { const pro = aud === 'b2b'; return `
<form class="quote" data-quote novalidate enctype="multipart/form-data">
<input type="hidden" name="audience" value="${aud}"><div class="hp" aria-hidden="true"><label>Ne pas remplir<input name="website" tabindex="-1" autocomplete="off"></label></div>
${pro ? '<label>Raison sociale *<input name="company" required></label><label>SIRET *<input name="siret" required inputmode="numeric" pattern="[0-9 ]{14,17}"></label>' : ''}
<div class="two"><label>Nom *<input name="lastname" required autocomplete="family-name"></label><label>Prénom *<input name="firstname" required autocomplete="given-name"></label></div>
${pro ? '<label>Fonction<input name="role"></label>' : ''}
<div class="two"><label>E-mail *<input type="email" name="email" required autocomplete="email"></label><label>Téléphone<input name="phone" autocomplete="tel"></label></div>
<label>Localisation${pro ? ' du chantier' : ''}<input name="location"></label>
${pro ? '<label>Référence du chantier<input name="siteRef"></label><label>Adresse du chantier<input name="siteAddress"></label>' : ''}
<label>Type de projet *<input name="projectType" required placeholder="${pro ? 'ex. éléments architecturaux sur plans' : 'ex. décoration, escalier, fontaine…'}"></label>
<div class="two"><label>Type de pierre souhaité<input name="stone"></label><label>Dimensions approximatives<input name="dimensions"></label></div>
<div class="two"><label>Quantité<input name="quantity"></label>${pro ? '' : '<label>Budget estimatif (facultatif)<input name="budget"></label>'}</div>
${pro ? '<label>Contraintes techniques<textarea name="constraints" rows="3"></textarea></label>' : ''}
<label>Description du projet *<textarea name="message" rows="6" required></textarea></label>
<label>Date souhaitée (facultatif)<input type="date" name="desiredDate"></label>
<label>${pro ? 'Cahier des charges, plans, documents professionnels' : 'Photographies, plans, documents'} (plusieurs fichiers : PDF, JPG, PNG, WebP — 8 Mo max chacun, 5 fichiers max)<input type="file" name="files[]" multiple accept=".pdf,.jpg,.jpeg,.png,.webp"></label>
<input type="hidden" name="product" value=""><input type="hidden" name="cart" value="">
<label class="check"><input type="checkbox" name="consent" value="1" required> J’accepte que mes données soient utilisées pour traiter ma demande, conformément à la <a href="${base(aud)}confidentialite/">politique de confidentialité</a>. *</label>
<button class="btn" type="submit">Envoyer ma demande</button><p class="muted" data-status role="status" aria-live="polite"></p></form>`; };

const legalBody = (title, items) => `<h1>${title}</h1><p class="notice"><strong>Brouillon — texte juridique à rédiger et à faire valider avant publication.</strong> Aucune clause n’a été reprise de l’ancien site.</p><p>Points à couvrir :</p><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

const pages = (aud) => {
  const pro = aud === 'b2b', b = base(aud);
  const P = {
    '': { title: 'Taille de pierre sur mesure', desc: pro ? 'Atelier de taille de pierre naturelle : fabrication sur mesure et à la demande pour architectes, artisans et entreprises du bâtiment.' : 'Taille de pierre sur mesure et fabrication à la demande : décoration, aménagement et personnalisation en pierre naturelle.', schema: localBusiness, body: `
<section class="hero"><div class="hero-text"><p class="eyebrow">${pro ? 'Architectes, artisans, entreprises, prescripteurs' : 'Pour votre maison et votre jardin'}</p>
<h1>Nos pierres, votre projet.</h1>
<p>Spécialiste de la pierre naturelle, l’Atelier Farrusseng façonne et transforme la pierre selon vos besoins, pour les particuliers comme pour les professionnels.</p>
<p><strong>Taille de pierre sur mesure et fabrication à la demande.</strong></p>
<p class="actions">${cta(aud)}<a class="btn ghost" href="${b}nos-produits/">${L(aud, 'Voir les produits', 'Catalogue professionnel')}</a></p><div data-contact="actions"></div></div>
${ph(pro ? 'home-b2b' : 'home-b2c', 'hero-media')}</section>
<section><h2>Nos trois activités</h2><div class="activities" data-activities data-base="${b}"></div></section>
${pro ? `<section><h2>Capacités et accompagnement</h2><ul class="cols"><li>Atelier équipé pour la transformation et la taille de la pierre</li><li>Fabrication sur mesure et production à la demande</li><li>Possibilités de personnalisation</li><li>Accompagnement des projets techniques</li><li>Commandes professionnelles et relation commerciale durable</li><li>Étude de projets spécifiques sur plans</li></ul><p class="muted">Délais, volumes et conditions : communiqués sur devis, selon votre projet.</p></section>` : `<section><h2>Catégories</h2><div data-categories data-base="${b}"></div></section>`}
<section data-featured-products hidden><h2>Produits phares</h2><div class="products" data-featured-list></div></section>
<section class="split"><div>${ph('sur-mesure', 'video-slot')}</div><div class="copy"><h2>La pierre façonnée selon vos projets</h2>
<p>${pro ? 'De la pièce unique à la série, nos tailleurs de pierre réalisent moulures, profils et éléments cintrés selon vos plans et vos contraintes de chantier.' : 'Un décor, une pièce sur mesure, une finition particulière : nous taillons la pierre selon votre projet, de l’étude à la réalisation.'}</p>
<p>${cta(aud)}</p>${ph('sur-mesure-photo', 'photo-slot')}</div></section>
<section><h2>${L(aud, 'Inspirations et réalisations', 'Réalisations')}</h2><div class="gallery" data-gallery data-limit="4" data-audience="${aud}"></div><p><a href="${b}nos-realisations/">Toutes les réalisations →</a></p></section>
<section data-reviews hidden><h2>Avis clients</h2><div data-reviews-list></div></section>
<section class="eco"><h2>Une approche durable</h2><p>Fabrication à la demande et valorisation de matériaux de récupération.</p></section>
<section><h2>Commande et livraison</h2><p>Retrait à l’atelier et livraison : conditions et frais communiqués avant toute validation de commande. <a href="${b}livraison/">En savoir plus</a></p></section>
<section><h2>Nous trouver</h2><div data-contact="full"></div></section>` },
    'nos-offres/': { title: 'Nos offres : produits et services', desc: 'Produits standardisés ou fabrication de pierre naturelle sur mesure : découvrez nos deux activités.', body: `<h1>Nos offres</h1>
<div class="offers"><article class="offer"><h2>${L(aud, 'Nos produits', 'Catalogue professionnel')}</h2><p>Produits et matériaux pouvant être commandés directement depuis le site lorsque leurs informations commerciales sont complètes ; sinon, sur devis.</p><a class="btn" href="${b}nos-produits/">Voir les produits</a></article>
<article class="offer"><h2>${L(aud, 'Nos services', 'Services professionnels')}</h2><p>Taille, découpe, transformation et fabrication de pierre naturelle sur mesure et à la demande.</p><a class="btn" href="${b}nos-services/">Voir les services</a></article></div>
<p class="notice"><strong>Produit ou fabrication sur mesure ?</strong> Un produit standardisé a une fiche avec ses caractéristiques. Une fabrication personnalisée est étudiée, chiffrée puis réalisée à la demande : elle passe toujours par un devis.</p><p>${cta(aud)}</p>` },
    'nos-produits/': { title: L(aud, 'Nos produits', 'Catalogue professionnel'), desc: 'Chaux, mortiers de réparation, colles et produits de l’Atelier Farrusseng.', body: `<h1>${L(aud, 'Nos produits', 'Catalogue professionnel')}</h1>
<form class="filters-bar" data-catalog-filters role="search" aria-label="Filtrer le catalogue"></form>
<div class="catalog" data-catalog data-audience="${aud}"><p class="muted">Chargement du catalogue…</p></div>` },
    'nos-services/': { title: L(aud, 'Nos services', 'Services professionnels'), desc: 'Débit, taille, façonnage et fabrication de pierre naturelle sur mesure et à la demande.', body: `<h1>${L(aud, 'Nos services', 'Services professionnels')}</h1>
<p class="lead">Taille de pierre sur mesure et fabrication à la demande.</p>
<p>La pierre de Castries est une matière première principale de l’atelier ; d’autres pierres naturelles sont également travaillées. L’atelier ne travaille pas le marbre.</p>
<section class="split"><div><div data-services></div><p class="muted">Chaque projet est étudié : la faisabilité dépend de la pierre, des dimensions et des contraintes techniques.</p><p>${cta(aud)}</p></div><div>${ph('services', 'video-slot')}</div></section>` },
    'commander/': { title: 'Commander', noindex: true, desc: L(aud, 'Panier et commande en ligne.', 'Commande professionnelle.'), body: `<h1>Commander</h1><div data-order data-audience="${aud}"></div>` },
    'suivi-commande/': { title: 'Suivi de commande', noindex: true, desc: 'Suivre une commande', body: `<h1>Suivi de commande</h1><div data-track-order></div>` },
    'mon-compte/': { title: 'Mon compte', noindex: true, desc: 'Espace client facultatif', body: `<h1>Mon compte</h1><div data-account></div>` },
    'vos-projets/': { title: 'Réaliser votre projet (Devis)', desc: 'Demandez un devis pour votre projet de pierre sur mesure.', body: `<h1>Réaliser votre projet (Devis)</h1><p>Décrivez votre projet${pro ? ' (chantier, plans, contraintes)' : ''} : l’atelier vous répond avec un devis. Les champs marqués * sont obligatoires.</p>${quoteForm(aud)}` },
    'nos-realisations/': { title: L(aud, 'Nos réalisations', 'Nos réalisations professionnelles'), desc: 'Photographies et vidéos de réalisations de l’atelier.', body: `<h1>${L(aud, 'Nos réalisations', 'Nos réalisations professionnelles')}</h1><p class="muted">Première sélection de visuels authentiques — le portfolio s’enrichira au fil des projets.</p>
<div class="filters" data-filters></div><div class="gallery" data-gallery data-audience="${aud}"></div>` },
    'qui-sommes-nous/': { title: 'Qui sommes-nous ?', desc: 'L’Atelier Farrusseng, atelier de taille de pierre à Saint-Geniès-des-Mourgues (Hérault).', body: `<h1>Qui sommes-nous ?</h1>
<p>L’Atelier Farrusseng est implanté à Saint-Geniès-des-Mourgues, sur la route de Sommières. Il taille et commercialise de la pierre naturelle, vend de la chaux naturelle, des mortiers de réparation, des colles pour revêtements et des matériaux de récupération, et assure le débit, la transformation et le façonnage de la pierre.</p>
<p>La pierre de Castries est une matière première principale de l’atelier ; d’autres pierres naturelles sont également travaillées.</p>
<p class="muted">Histoire de l’entreprise, équipe et parcours : textes à intégrer après validation par l’atelier.</p>${ph('qui', 'photo-slot')}<p>${cta(aud)}</p>` },
    'notre-savoir-faire/': { title: 'Notre savoir-faire', desc: 'Du besoin à la livraison : les étapes de fabrication de pierre naturelle sur mesure.', body: `<h1>Notre savoir-faire</h1>
<section class="split"><div>${ph('savoir-faire', 'video-slot')}</div><div class="copy"><h2>La précision du geste, le soin des finitions</h2><p>Chaque pièce est travaillée à la main : traçage, taille, reprise des moulures puis finition de la surface.</p><p>${cta(aud, 'Demander une fabrication sur mesure')}</p></div></section>
<section><h2>Les étapes de fabrication</h2><ol class="steps" data-steps></ol></section>
<section><h2>Dans l’atelier</h2><div class="gallery" data-gallery data-category="Atelier et savoir-faire" data-audience="${aud}"></div></section>` },
    'pourquoi-nous-choisir/': { title: 'Pourquoi nous choisir ?', desc: 'Fabrication sur mesure, savoir-faire artisanal, atelier équipé : les atouts de l’Atelier Farrusseng.', body: `<h1>Pourquoi nous choisir ?</h1><ul class="cols" data-reasons></ul><section data-reviews hidden><h2>Avis clients</h2><div data-reviews-list></div></section><p>${cta(aud)}</p>` },
    'contact/': { title: L(aud, 'Contact', 'Contact professionnel'), desc: 'Coordonnées, horaires et itinéraire vers l’Atelier Farrusseng.', schema: localBusiness, body: `<h1>${L(aud, 'Contact', 'Contact professionnel')}</h1><div data-contact="full"></div><p>${cta(aud)}</p>` },
    'mentions-legales/': { title: 'Mentions légales', noindex: true, desc: 'Mentions légales', body: `<h1>Mentions légales</h1><p class="notice"><strong>Projet de page — à vérifier avant publication.</strong> Hébergeur, médiation, données personnelles et conditions de vente à rédiger selon l’hébergement retenu et l’activité e-commerce.</p><div data-legal></div>` },
    'confidentialite/': { title: 'Politique de confidentialité', noindex: true, desc: 'Confidentialité', body: legalBody('Politique de confidentialité', ['Responsable de traitement', 'Données collectées (devis, contact, commande) et finalités', 'Bases légales et consentements (prospection B2B/B2C)', 'Durées de conservation', 'Destinataires et sous-traitants', 'Droits des personnes (RGPD) et contact']) },
    'cookies/': { title: 'Politique de cookies', noindex: true, desc: 'Cookies', body: legalBody('Politique de cookies', ['Cookies strictement nécessaires (mémorisation du choix Particuliers / Professionnels)', 'Mesure d’audience : activée uniquement après consentement', 'Gestion et retrait du consentement']) },
    'livraison/': { title: 'Conditions de livraison', noindex: true, desc: 'Livraison', body: legalBody('Conditions de livraison', ['Montant minimum de commande pour la livraison (à fournir)', 'Frais de transport à la charge du client, tarifs et zones (à fournir)', 'Zones commerciales déclarées : Gard, Hérault, Lozère, Aveyron, Côte d’Azur — non garanties comme zones de livraison', 'Devis de transport pour commandes volumineuses', 'Retrait à l’atelier (sous réserve de validation)']) },
    'retours/': { title: 'Politique de retour', noindex: true, desc: 'Retours', body: legalBody('Politique de retour', ['Conditions de retour des produits standard', 'Exclusions pour produits personnalisés / fabriqués sur mesure']) },
  };
  if (aud === 'b2c') {
    P['cgv/'] = { title: 'Conditions générales de vente', noindex: true, desc: 'CGV', body: legalBody('Conditions générales de vente (particuliers)', ['Identité du vendeur', 'Prix, commande, paiement', 'Livraison et retrait', 'Produits personnalisés', 'Garanties légales', 'Médiation de la consommation']) };
    P['retractation/'] = { title: 'Droit de rétractation', noindex: true, desc: 'Rétractation', body: legalBody('Conditions de rétractation', ['Délai et modalités', 'Exceptions pour biens confectionnés selon les spécifications du consommateur', 'Formulaire type de rétractation']) };
  } else {
    P['conditions-commerciales/'] = { title: 'Conditions commerciales professionnelles', noindex: true, desc: 'Conditions B2B', body: legalBody('Conditions commerciales (professionnels)', ['Devis, commandes et acomptes', 'Tarifs et remises professionnels (à fournir)', 'Délais, livraison, réception', 'Paiement et pénalités', 'Fabrications sur mesure']) };
  }
  return P;
};

const write = (f, c) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); };
const urls = [];
for (const aud of ['b2c', 'b2b']) {
  fs.rmSync(path.join(PUB, T[aud].dir), { recursive: true, force: true });
  for (const [rel, pg] of Object.entries(pages(aud))) {
    write(path.join(PUB, T[aud].dir, rel, 'index.html'), layout(aud, rel, { ...pg, canonicalAud: ['mentions-legales/', 'confidentialite/', 'cookies/', 'livraison/', 'retours/'].includes(rel) ? 'b2c' : aud, body: pg.body }));
    if (!pg.noindex) urls.push(`/${T[aud].dir}/${rel}`);
  }
}
// Racine : redirection douce vers l'espace mémorisé (jamais bloquante), défaut Particuliers
write(path.join(PUB, 'index.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Atelier Farrusseng — Nos pierres, votre projet.</title>
<link rel="canonical" href="${BASE_URL}/particuliers/"><meta name="description" content="Atelier de taille de pierre sur mesure. Choisissez votre espace : particuliers ou professionnels."><link rel="stylesheet" href="/assets/style.css">
<script>try{var s=localStorage.getItem('space');location.replace(s==='b2b'?'/professionnels/':'/particuliers/')}catch(e){location.replace('/particuliers/')}</script></head>
<body><main><img src="/assets/logo.webp" alt="Atelier Farrusseng" width="200" height="203"><h1>Nos pierres, votre projet.</h1><p class="actions"><a class="btn" href="/particuliers/">Particuliers</a><a class="btn ghost" href="/professionnels/">Professionnels</a></p></main></body></html>`);
write(path.join(PUB, 'robots.txt'), `User-agent: *\nDisallow: /admin/\nDisallow: /api/\nDisallow: /*/commander/\nSitemap: ${BASE_URL}/sitemap.xml\n`);
write(path.join(PUB, 'data/_static-urls.json'), JSON.stringify(urls, null, 1));
console.log('pages générées :', urls.length, 'indexables');
