const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const aud = document.documentElement.dataset.aud;
const j = (u) => fetch(u).then(r => r.json());
const [media, products, site, manifest, svc] = await Promise.all([j('/data/media.json'), j('/data/products.json'), j('/data/site.json'), j('/media/manifest.json'), j('/data/services.json')]);
const base = aud === 'b2b' ? '/pro/' : '/';
const tel = (n) => 'tel:+33' + n.replace(/\s/g, '').slice(1);
const addr = site.address, addrTxt = `${addr.street}, ${addr.postcode} ${addr.city}, ${addr.country}`;
const items = media.items.filter(i => i.published !== false && i.audiences.includes(aud));
const dims = (i) => manifest[i.file] || {};

function img(i, sizes = '(max-width:760px) 90vw, 480px', eager = false) {
  const m = dims(i), ws = m.widths || [], p = `/media/photos/${i.file}`;
  const set = (e) => ws.map(w => `${p}-${w}.${e} ${w}w`).join(', ');
  const big = ws[ws.length - 1];
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
<img src="${p}-${big}.webp" width="${m.width}" height="${m.height}" alt="${i.alt}" ${eager ? '' : 'loading="lazy" decoding="async"'}></picture>`;
}
function video(i) {
  const m = dims(i), v = `/media/videos/${i.file}`;
  // pas d'autoplay, commandes natives, chargement différé (preload=none + affiche)
  return `<video controls playsinline preload="none" poster="${v}-poster.jpg" width="${m.width}" height="${m.height}" aria-label="${i.alt}"><source src="${v}.mp4" type="video/mp4">Votre navigateur ne lit pas cette vidéo.</video>`;
}
const full = (i) => i.type === 'video' ? video(i) : img(i, '92vw', true);

// Emplacements mis en avant (pilotés par le champ "featured" du JSON)
$$('[data-feature]').forEach(el => {
  const i = items.find(x => (x.featured || []).includes(el.dataset.feature)); if (!i) return;
  el.innerHTML = i.type === 'video' ? video(i) : img(i, '(max-width:760px) 90vw, 560px', el.classList.contains('hero-media'));
});

// Galerie dynamique + filtres
$$('[data-gallery]').forEach(g => {
  let list = items.filter(i => !g.dataset.category || i.category === g.dataset.category);
  if (g.dataset.limit) list = list.slice(0, +g.dataset.limit);
  const draw = (cat) => {
    g.innerHTML = list.filter(i => !cat || i.category === cat).map(i => `<button class="card" data-id="${i.id}" aria-label="Agrandir : ${i.title}">
      <div class="${i.type === 'video' ? 'play' : ''}">${i.type === 'video' ? `<img src="/media/videos/${i.file}-thumb.webp" width="320" height="569" alt="${i.alt}" loading="lazy">` : img(i)}</div><span>${i.title}</span></button>`).join('');
  };
  draw();
  const f = $('[data-filters]');
  if (f && !g.dataset.category) {
    const cats = [...new Set(list.map(i => i.category))];
    f.innerHTML = ['Tout', ...cats].map((c, n) => `<button aria-pressed="${n === 0}" data-c="${n ? c : ''}">${c}</button>`).join('');
    f.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.c); };
  }
  g.onclick = e => { const c = e.target.closest('.card'); if (c) openLB(items.find(i => i.id === c.dataset.id)); };
});

// Lightbox accessible (Échap, bouton fermer, focus rendu)
const lb = $('#lightbox'); let last;
function openLB(i) { last = document.activeElement; $('.lb-body', lb).innerHTML = full(i); lb.hidden = false; $('.close', lb).focus(); }
function closeLB() { lb.hidden = true; $('.lb-body', lb).innerHTML = ''; last?.focus(); }
$('.close', lb).onclick = closeLB; lb.onclick = e => { if (e.target === lb) closeLB(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLB(); });

// Catalogue : base commune, rendu B2C (visuel) ou B2B (technique)
const cat = $('[data-catalog]');
if (cat) {
  const ps = products.products, row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
  const card = p => `<article class="prod"><span class="badge">${(products.families.find(f => f.id === p.family) || {}).name || ''}</span><h3>${p.name}</h3>
    ${p.images?.length ? '' : '<div class="noimg" role="img" aria-label="Photographie à venir">Photo à venir</div>'}
    <p>${p.description || ''}</p>
    ${aud === 'b2b' ? `<dl>${row('Réf.', p.reference)}${row('Norme', p.standard)}${row('DTU', p.technicalRef)}${row('Conditionnement', p.packaging)}${row('Pierre', p.stone)}${row('Dimensions', p.dimensions)}${row('Finitions', (p.finishes || []).join(', '))}</dl>` : `<dl>${row('Conditionnement', p.packaging)}</dl>`}
    ${p.applications?.length ? `<ul>${p.applications.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${p.features?.length ? `<ul>${p.features.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    ${p.price != null ? `<p><strong>${p.price} €</strong></p>` : ''}
    <a class="btn" href="${base}devis/?produit=${encodeURIComponent(p.name)}">${p.price != null && p.stock != null ? 'Commander' : 'Demander un devis'}</a></article>`;
  const full = products.categories.filter(c => ps.some(p => p.category === c.id)), empty = products.categories.filter(c => !full.includes(c));
  cat.innerHTML = full.map(c => `<section id="${c.id}"><h2>${c.name}</h2><div class="products">${ps.filter(p => p.category === c.id).map(card).join('')}</div></section>`).join('')
    + `<section><h2>Autres catégories</h2><p class="muted">Produits en cours de référencement dans : ${empty.map(c => `<span id="${c.id}">${c.name}</span>`).join(', ')}. <a href="${base}devis/">Demandez-nous un devis</a>.</p></section>`;
}

// Formulaire de devis : endpoint/email configurés dans site.json (aucune valeur inventée)
const q = $('[data-quote]');
if (q) {
  const prod = new URLSearchParams(location.search).get('produit'); if (prod) q.produit.value = prod;
  q.onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(q)), s = $('[data-status]');
    if (site.quoteEndpoint) { const r = await fetch(site.quoteEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, audience: aud }) }); s.textContent = r.ok ? 'Merci, votre demande est envoyée.' : 'Envoi impossible, réessayez.'; }
    else if (site.quoteEmail) location.href = `mailto:${site.quoteEmail}?subject=${encodeURIComponent('Demande de devis')}&body=${encodeURIComponent(Object.entries(d).map(([k, v]) => `${k} : ${v}`).join('\n'))}`;
    else s.textContent = 'Destinataire des devis non configuré (voir TODO.md).';
  };
}

// Coordonnées, horaires, appel, itinéraire (source : site.json, modifiable via l'administration)
$$('[data-contact]').forEach(el => {
  const m = el.dataset.contact, phones = [site.phone, ...site.mobiles];
  const call = phones.map(n => `<a class="btn ghost" href="${tel(n)}">Appeler ${n}</a>`).join('');
  const route = `<a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addrTxt)}" rel="noopener">Itinéraire vers l’atelier</a>`;
  const hours = `<ul class="hours">${site.hours.map(h => `<li><strong>${h.days}</strong> : ${h.time}</li>`).join('')}</ul>`;
  if (m === 'actions') el.innerHTML = `<p class="actions">${phones.slice(0, 1).map(n => `<a class="btn ghost" href="${tel(n)}">Appeler</a>`).join('')}${route}</p>`;
  else if (m === 'compact') el.innerHTML = `<p>${addrTxt}<br><a href="${tel(site.phone)}">${site.phone}</a> · <a href="mailto:${site.quoteEmail}">${site.quoteEmail}</a></p>`;
  else el.innerHTML = `<address>${addr.street}<br>${addr.postcode} ${addr.city}<br>${addr.country}</address><p>Tél. : <a href="${tel(site.phone)}">${site.phone}</a><br>Portables : ${site.mobiles.map(n => `<a href="${tel(n)}">${n}</a>`).join(' · ')}<br>Courriel : <a href="mailto:${site.quoteEmail}">${site.quoteEmail}</a></p><h2>Horaires d’ouverture</h2>${hours}<p class="actions">${call}${route}</p>`;
});
$$('[data-activities]').forEach(el => el.innerHTML = svc.activities.map(a => `<a class="act" href="${base}${a.link}"><h3>${a.title}</h3><p>${a.text}</p></a>`).join(''));
$$('[data-ouvrages]').forEach(el => el.innerHTML = `<p class="muted">${svc.notice} Fabrication sur demande : ce ne sont pas des produits standardisés en stock.</p><ul class="chips">${svc.ouvrages.map(o => `<li><a class="btn ghost" href="${base}devis/?produit=${encodeURIComponent(o)}">${o} — devis</a></li>`).join('')}</ul>`);
$$('[data-services]').forEach(el => el.innerHTML = `<h2>Nos prestations</h2><ul>${svc.services.existing.map(x => `<li>${x}</li>`).join('')}</ul><h2>Et aussi</h2><ul>${svc.services.added.map(x => `<li>${x}</li>`).join('')}</ul>`);
$$('[data-legal]').forEach(el => { const l = site.legal; el.innerHTML = `<ul><li>Raison sociale : ${l.company}</li><li>N° d’identification : ${l.id}</li><li>TVA intracommunautaire : ${l.vat}</li><li>Capital social : ${l.capital}</li><li>Directeur de la publication : ${l.publicationDirector}</li><li>Téléphone : ${l.phone}</li><li>Siège / atelier : ${addrTxt}</li><li>Hébergeur : à renseigner (hébergement futur)</li></ul>`; });
