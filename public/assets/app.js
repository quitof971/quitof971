const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const aud = document.documentElement.dataset.aud;
const j = (u) => fetch(u).then(r => r.json());
const [media, products, site, manifest] = await Promise.all([j('/data/media.json'), j('/data/products.json'), j('/data/site.json'), j('/media/manifest.json')]);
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
  const ps = products.products;
  if (!ps.length) cat.innerHTML = `<p class="notice">Le catalogue existant de l’Atelier Farrusseng est en cours de reprise. Pour tout produit ou fabrication, <a href="${aud === 'b2b' ? '/pro/' : '/'}devis/">demandez un devis</a>.</p>`;
  const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
  cat.innerHTML += products.categories.map(c => {
    const l = ps.filter(p => p.category === c.id); if (!l.length) return '';
    return `<section><h2>${c.name}</h2><div class="products">${l.map(p => `<article class="prod"><h3>${p.name}</h3>
      ${aud === 'b2b' ? `<dl>${row('Réf.', p.reference)}${row('Pierre', p.stone)}${row('Dimensions', p.dimensions)}${row('Finitions', (p.finishes || []).join(', '))}</dl>` : `<p>${p.description || ''}</p>`}
      ${p.price != null ? `<p><strong>${p.price} €</strong></p>` : ''}
      <a class="btn" href="${aud === 'b2b' ? '/pro/' : '/'}devis/?produit=${encodeURIComponent(p.reference || p.name)}">${p.price != null ? 'Commander' : 'Demander un devis'}</a></article>`).join('')}</div></section>`;
  }).join('');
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
