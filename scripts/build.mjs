// Génère les pages B2C (racine) et B2B (/pro/) à partir de gabarits communs.
// Contenus dynamiques (galerie, catalogue) = JSON dans public/data, rendus côté navigateur.
import fs from 'node:fs'; import path from 'node:path';
const PUB = path.resolve(import.meta.dirname, '../public');
const NAV = [['','Accueil'],['nos-produits/','Nos produits'],['nos-realisations/','Nos réalisations'],['savoir-faire/','Notre savoir-faire'],['nos-services/','Nos services'],['devis/','Devis sur mesure'],['contact/','Contact']];
const A = {
  b2c: { base: '/', other: '/pro/', otherLabel: 'Espace professionnels', label: 'Particuliers' },
  b2b: { base: '/pro/', other: '/', otherLabel: 'Espace particuliers', label: 'Professionnels' }
};
const ph = (id, cls='') => `<div class="media-slot ${cls}" data-feature="${id}"></div>`;
function layout(aud, rel, title, desc, body) {
  const a = A[aud]; const depth = (a.base === '/pro/' ? 1 : 0) + rel.split('/').filter(Boolean).length;
  const root = '../'.repeat(depth) || './';
  const nav = NAV.map(([p,l]) => `<a href="${a.base}${p}"${p===rel?' aria-current="page"':''}>${l}</a>`).join('');
  return `<!doctype html><html lang="fr" data-aud="${aud}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} — Atelier Farrusseng</title><meta name="description" content="${desc}">
<link rel="stylesheet" href="/assets/style.css"></head><body>
<a class="skip" href="#main">Aller au contenu</a>
<header class="top"><a class="brand" href="${a.base}"><img src="/assets/logo.webp" width="587" height="597" alt="" class="logo"><span>Atelier Farrusseng<small>${a.label}</small></span></a><nav aria-label="Navigation principale">${nav}</nav><div class="toggle" role="group" aria-label="Choisir votre espace"><a href="/${rel}"${aud==='b2c'?' aria-current="true"':''}>Particuliers</a><a href="/pro/${rel}"${aud==='b2b'?' aria-current="true"':''}>Professionnels</a></div></header>
<main id="main">${body}</main>
<footer><img src="/assets/logo.webp" width="587" height="597" alt="Atelier Farrusseng" class="logo-foot" loading="lazy"><p><em>Nos pierres, votre projet.</em></p><div data-contact="compact"></div><p><a href="${a.base}mentions-legales/">Mentions légales</a> · <a href="${a.other}">${a.otherLabel}</a></p></footer>
<div id="lightbox" role="dialog" aria-modal="true" aria-label="Média" hidden><button class="close" aria-label="Fermer">×</button><div class="lb-body"></div></div>
<script type="module" src="/assets/app.js"></script></body></html>`;
}
const cta = (aud, t='Réaliser votre projet (Devis)') => `<a class="btn" href="${A[aud].base}devis/">${t}</a>`;
const pages = (aud) => {
  const pro = aud === 'b2b';
  return {
  '': ['Accueil', 'Nos pierres, votre projet — taille de pierre sur mesure', `
<section class="hero"><div class="hero-text"><p class="eyebrow">${pro?'Architectes, entreprises, prescripteurs':'Particuliers'}</p>
<h1>Nos pierres, votre projet.</h1>
<p>Spécialiste de la pierre naturelle, l’Atelier Farrusseng façonne et transforme la pierre selon vos besoins, pour les particuliers comme pour les professionnels.</p>
<p>${pro?'Fabrication à la demande, étude de projets spécifiques, précision de taille et qualité de finition.':'Taille de pierre sur mesure et fabrication à la demande : décoration, piliers, escaliers, fontaines…'}</p>
<p class="actions">${cta(aud)}<a class="btn ghost" href="${A[aud].base}nos-produits/">Voir les produits</a></p><div data-contact="actions"></div></div>
${ph(pro?'home-b2b':'home-b2c','hero-media')}</section>
<section><h2>Nos trois activités</h2><div class="activities" data-activities data-base="${A[aud].base}"></div></section>
<section class="split"><div>${ph('sur-mesure','video-slot')}</div><div class="copy"><h2>La pierre façonnée selon vos projets</h2>
<p>${pro?'De la pièce unique à la série, nos tailleurs de pierre réalisent moulures, profils et éléments cintrés selon vos plans et vos contraintes de chantier.':'Un décor, une pièce sur mesure, une finition particulière : nous taillons la pierre selon votre projet, de l’étude à la réalisation.'}</p>
<p>${cta(aud)}</p>${ph('sur-mesure-photo','photo-slot')}</div></section>
<section><h2>Nos réalisations</h2><div class="gallery" data-gallery data-limit="4" data-audience="${aud}"></div><p><a href="${A[aud].base}nos-realisations/">Toutes les réalisations →</a></p></section>`],
  'nos-produits/': ['Nos produits', 'Catalogue des produits de l’Atelier Farrusseng', `
<h1>Nos produits</h1><div class="catalog" data-catalog data-audience="${aud}"><p class="muted">Chargement du catalogue…</p></div>`],
  'nos-realisations/': ['Nos réalisations', 'Photographies et vidéos de réalisations', `
<h1>Nos réalisations</h1><p class="muted">Première sélection de visuels — le portfolio s’enrichira au fil des projets.</p>
<div class="filters" data-filters></div><div class="gallery" data-gallery data-audience="${aud}"></div>`],
  'savoir-faire/': ['Notre savoir-faire', 'Précision du geste artisanal et finitions', `
<h1>Notre savoir-faire</h1><section class="split"><div>${ph('savoir-faire','video-slot')}</div><div class="copy"><h2>La précision du geste, le soin des finitions</h2>
<p>Chaque pièce est travaillée à la main : traçage, taille, reprise des moulures puis finition de la surface.</p><p>${cta(aud,'Demander une fabrication sur mesure')}</p></div></section>
<section><h2>Dans l’atelier</h2><div class="gallery" data-gallery data-category="Atelier et savoir-faire" data-audience="${aud}"></div></section>`],
  'nos-services/': ['Nos services', 'Débit, taille et façonnage de pierre sur mesure', `
<h1>Nos services</h1><p>Prestations pour les particuliers comme pour les professionnels. La pierre de Castries est la matière première principale de l’atelier ; d’autres pierres naturelles sont également travaillées (pas de marbre).</p>
<section class="split"><div><div data-services></div><p>${cta(aud)}</p></div><div>${ph('services','video-slot')}</div></section>`],
  'contact/': ['Contact', 'Contacter l’Atelier Farrusseng', `<h1>Contact</h1><div data-contact="full"></div><p>${cta(aud)}</p>`],
  'mentions-legales/': ['Mentions légales', 'Mentions légales', `<h1>Mentions légales</h1><p class="notice"><strong>Projet de page — à vérifier et actualiser avant publication.</strong> Les anciennes mentions (hébergement, médiation, données personnelles, conditions de vente) ne sont pas reprises : à rédiger selon l’hébergeur retenu (Hostinger) et l’activité e-commerce.</p><div data-legal></div>`],
  'devis/': ['Devis sur mesure', 'Demander un devis pour une fabrication sur mesure', `
<h1>Réaliser votre projet</h1><form class="quote" data-quote><label>Nom<input name="nom" required autocomplete="name"></label>
<label>Email<input type="email" name="email" required autocomplete="email"></label><label>Téléphone<input name="tel" autocomplete="tel"></label>
${pro?'<label>Société<input name="societe"></label>':''}<label>Produit ou référence (optionnel)<input name="produit"></label>
<label>Décrivez votre projet<textarea name="message" rows="6" required></textarea></label><button class="btn" type="submit">Envoyer ma demande</button><p class="muted" data-status role="status"></p></form>`]
}};
for (const aud of ['b2c','b2b']) for (const [rel,[t,d,body]] of Object.entries(pages(aud))) {
  const out = path.join(PUB, aud==='b2b'?'pro':'', rel, 'index.html'); fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out, layout(aud, rel, t, d, body));
}
console.log('pages générées');
