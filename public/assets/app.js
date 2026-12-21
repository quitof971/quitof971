const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const aud = document.documentElement.dataset.aud;
const base = aud === 'b2b' ? '/professionnels/' : '/particuliers/';
const j = (u) => fetch(u).then(r => r.json());
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const [media, products, site, manifest, svc, reviews] = await Promise.all([j('/data/media.json'), j('/data/products.json'), j('/data/site.json'), j('/media/manifest.json'), j('/data/services.json'), j('/data/reviews.json')]);

// ---------- Espace mémorisé (sans jamais bloquer l'accès direct aux URL) ----------
try { localStorage.setItem('space', aud); } catch (e) { }

// ---------- Consentement + mesure (GA4 seulement après accord, aucun identifiant personnel) ----------
const consent = (() => { try { return localStorage.getItem('consent'); } catch (e) { return null; } })();
window.dataLayer = window.dataLayer || [];
function loadGA() {
  if (!site.ga4Id || window.__ga) return; window.__ga = 1;
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(site.ga4Id)}`; document.head.appendChild(s);
  window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', site.ga4Id, { anonymize_ip: true, allow_google_signals: false });
}
function track(name, params = {}) { if (localStorage.getItem('consent') === 'yes' && site.ga4Id && window.gtag) gtag('event', name, { space: aud, ...params }); }
if (consent === 'yes') loadGA();
if (!consent && site.ga4Id) { const c = $('#consent'); c.hidden = false; c.onclick = e => { const b = e.target.closest('[data-consent]'); if (!b) return; localStorage.setItem('consent', b.dataset.consent); c.hidden = true; if (b.dataset.consent === 'yes') loadGA(); }; }
document.addEventListener('click', e => {
  const a = e.target.closest('a,button'); if (!a) return;
  if (a.dataset.space) track('space_switch', { to: a.dataset.space }), (() => { try { localStorage.setItem('space', a.dataset.space); } catch (e) { } })();
  else if (a.href?.startsWith('tel:')) track('phone_click');
  else if (a.href?.startsWith('mailto:')) track('email_click');
  else if (a.dataset.track) track(a.dataset.track);
});

// ---------- Médias ----------
const items = media.items.filter(i => i.published !== false && i.audiences.includes(aud));
const dims = (i) => manifest[i.file] || {};
function img(i, sizes = '(max-width:760px) 90vw, 480px', eager = false) {
  const m = dims(i), ws = m.widths || [], p = `/media/photos/${i.file}`, set = (e) => ws.map(w => `${p}-${w}.${e} ${w}w`).join(', '), big = ws[ws.length - 1];
  return `<picture>${m.avif === false ? '' : `<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">`}<source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${p}-${big}.webp" width="${m.width}" height="${m.height}" alt="${esc(i.alt)}" ${eager ? '' : 'loading="lazy" decoding="async"'}></picture>`;
}
function video(i) {
  const m = dims(i), v = `/media/videos/${i.file}`; // pas d'autoplay, commandes natives, chargement différé
  return `<video controls playsinline preload="none" poster="${v}-poster.jpg" width="${m.width}" height="${m.height}" aria-label="${esc(i.alt)}"><source src="${v}.mp4" type="video/mp4">Votre navigateur ne lit pas cette vidéo.</video>`;
}
const full = (i) => i.type === 'video' ? video(i) : img(i, '92vw', true);
$$('[data-feature]').forEach(el => {
  const i = items.find(x => (x.featured || []).includes(el.dataset.feature)); if (!i) { el.remove(); return; }
  el.innerHTML = i.type === 'video' ? video(i) : img(i, '(max-width:760px) 90vw, 560px', el.classList.contains('hero-media'));
});
$$('[data-gallery]').forEach(g => {
  let list = items.filter(i => !g.dataset.category || i.category === g.dataset.category);
  if (g.dataset.limit) list = list.slice(0, +g.dataset.limit);
  const draw = (cat) => { g.innerHTML = list.filter(i => !cat || i.category === cat).map(i => `<button class="card" data-id="${esc(i.id)}" aria-label="Agrandir : ${esc(i.title)}"><div class="${i.type === 'video' ? 'play' : ''}">${i.type === 'video' ? `<img src="/media/videos/${i.file}-thumb.webp" width="320" height="569" alt="${esc(i.alt)}" loading="lazy">` : img(i)}</div><span>${esc(i.title)}</span></button>`).join(''); };
  draw();
  const f = $('[data-filters]');
  if (f && !g.dataset.category) {
    const cats = [...new Set(list.map(i => i.category))];
    f.innerHTML = ['Tout', ...cats].map((c, n) => `<button aria-pressed="${n === 0}" data-c="${n ? esc(c) : ''}">${esc(c)}</button>`).join('');
    f.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.c); };
  }
  g.onclick = e => { const c = e.target.closest('.card'); if (c) openLB(items.find(i => i.id === c.dataset.id)); };
});
const lb = $('#lightbox'); let last;
function openLB(i) { last = document.activeElement; $('.lb-body', lb).innerHTML = full(i); lb.hidden = false; $('.close', lb).focus(); }
function closeLB() { lb.hidden = true; $('.lb-body', lb).innerHTML = ''; last?.focus(); }
$('.close', lb).onclick = closeLB; lb.onclick = e => { if (e.target === lb) closeLB(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLB(); });

// ---------- Règle de vente : jamais d'achat actif sans prix + stock + boutique activée ----------
const published = products.products.filter(p => p.status !== 'draft');
const sellable = (p) => site.shop?.enabled === true && p.sellOnline === true && p.price != null && p.stock != null && p.stock > 0;
const fam = (id) => (products.families.find(f => f.id === id) || {}).name || '';
const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '';
const card = p => `<article class="prod"><span class="badge">${esc(fam(p.family))}</span><h3><a href="${base}nos-produits/${esc(p.id)}/">${esc(p.name)}</a></h3>
  ${p.images?.length ? `<img class="pimg" src="/media/photos/${esc(p.images[0])}-480.webp" alt="${esc(p.name)}" loading="lazy">` : '<div class="noimg" role="img" aria-label="Photographie à venir">Photo à venir</div>'}<p>${esc(p.description)}</p>
  <dl>${aud === 'b2b' ? row('Réf.', p.reference) + row('Norme', p.standard) + row('Conditionnement', p.packaging) + row('Pierre', p.stone) + row('Dimensions', p.dimensions) + row('Finitions', (p.finishes || []).join(', ')) : row('Conditionnement', p.packaging)}</dl>
  ${p.price != null ? `<p class="price">${esc(p.price)} €</p>` : ''}
  <p class="actions"><a class="btn ghost" href="${base}nos-produits/${esc(p.id)}/">Voir la fiche</a>${sellable(p) ? `<button class="btn" data-add="${esc(p.id)}">Ajouter au panier</button>` : `<a class="btn" href="${base}vos-projets/?produit=${encodeURIComponent(p.name)}" data-track="cta_devis">Demander un devis</a>`}</p></article>`;

// ---------- Catalogue : recherche, catégories, filtres, tri ----------
const cat = $('[data-catalog]');
if (cat) {
  const bar = $('[data-catalog-filters]');
  const uniq = (k) => [...new Set(published.flatMap(p => [].concat(p[k] || [])))].filter(Boolean).sort();
  const sel = (n, label, opts) => opts.length ? `<label>${label}<select name="${n}"><option value="">Tous</option>${opts.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>` : '';
  const hasPrice = published.some(p => p.price != null);
  bar.innerHTML = `<label>Recherche<input type="search" name="q" placeholder="Mot-clé"></label>
    <label>Catégorie<select name="category"><option value="">Toutes</option>${products.categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
    ${sel('sub', 'Sous-catégorie', [...new Set(products.categories.flatMap(c => (c.sub || []).filter(x => x.validated).map(x => x.name)))])}${sel('stone', 'Type de pierre', uniq('stone'))}${sel('usage', 'Usage', uniq('applications'))}${sel('finish', 'Finition', uniq('finishes'))}${sel('dim', 'Dimensions', uniq('dimensions'))}
    ${hasPrice ? '<label>Prix max (€)<input type="number" name="pmax" min="0"></label>' : ''}
    <label>Tri<select name="sort"><option value="">Pertinence</option><option value="name">Nom A→Z</option>${hasPrice ? '<option value="pa">Prix croissant</option><option value="pd">Prix décroissant</option>' : ''}</select></label>`;
  const draw = () => {
    const f = Object.fromEntries(new FormData(bar)); const q = (f.q || '').toLowerCase();
    let l = published.filter(p => (!f.category || p.category === f.category) && (!f.sub || p.subcategory === f.sub) && (!f.stone || p.stone === f.stone) && (!f.finish || (p.finishes || []).includes(f.finish)) && (!f.usage || (p.applications || []).includes(f.usage)) && (!f.dim || p.dimensions === f.dim) && (!f.pmax || (p.price != null && p.price <= +f.pmax)) &&
      (!q || [p.name, p.reference, p.description, ...(p.applications || [])].join(' ').toLowerCase().includes(q)));
    if (f.sort === 'name') l.sort((a, b) => a.name.localeCompare(b.name, 'fr')); if (f.sort === 'pa') l.sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9)); if (f.sort === 'pd') l.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    const groups = products.categories.filter(c => l.some(p => p.category === c.id));
    const empty = products.categories.filter(c => !published.some(p => p.category === c.id));
    cat.innerHTML = (groups.map(c => `<section id="${c.id}"><h2>${esc(c.name)}</h2><div class="products">${l.filter(p => p.category === c.id).map(card).join('')}</div></section>`).join('') || '<p class="notice">Aucun produit ne correspond à votre recherche.</p>')
      + `<section><h2>Fabrication sur mesure</h2><p>Votre produit n’est pas listé ? <a href="${base}nos-services/">Découvrez nos services</a> ou <a href="${base}vos-projets/">demandez une fabrication sur mesure</a>.</p>${empty.length ? `<p class="muted">Catégories en cours de référencement : ${empty.map(c => `<span id="${c.id}">${esc(c.name)}</span>`).join(', ')}.</p>` : ''}</section>`;
    if (f.q) track('search', { has_results: l.length > 0 });
  };
  bar.oninput = draw; bar.onsubmit = e => e.preventDefault(); draw();
  if (location.hash) $(location.hash)?.scrollIntoView();
}

// ---------- Sections éditoriales pilotées par JSON ----------
$$('[data-activities]').forEach(el => el.innerHTML = svc.activities.map(a => `<a class="act" href="${base}${a.link}"><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></a>`).join(''));
$$('[data-categories]').forEach(el => el.innerHTML = `<ul class="chips">${products.categories.map(c => `<li><a class="btn ghost" href="${base}nos-produits/#${c.id}">${esc(c.name)}</a></li>`).join('')}</ul>`);
$$('[data-services]').forEach(el => el.innerHTML = `<ul class="cols">${svc.services.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
$$('[data-steps]').forEach(el => el.innerHTML = svc.steps.map(x => `<li>${esc(x)}</li>`).join(''));
$$('[data-reasons]').forEach(el => el.innerHTML = svc.reasons.map(x => `<li>${esc(x)}</li>`).join(''));
const feat = published.filter(p => p.featured);
$$('[data-featured-products]').forEach(el => { if (feat.length) { el.hidden = false; $('[data-featured-list]', el).innerHTML = feat.map(card).join(''); } });
$$('[data-reviews]').forEach(el => { if (reviews.reviews.length) { el.hidden = false; $('[data-reviews-list]', el).innerHTML = reviews.reviews.map(r => `<blockquote>${esc(r.text)}<footer>${esc(r.author)}</footer></blockquote>`).join(''); } });

// ---------- Coordonnées ----------
const tel = (n) => 'tel:+33' + n.replace(/\s/g, '').slice(1);
const addr = site.address, addrTxt = `${addr.street}, ${addr.postcode} ${addr.city}, ${addr.country}`;
$$('[data-contact]').forEach(el => {
  const m = el.dataset.contact, phones = [site.phone, ...site.mobiles];
  const route = `<a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addrTxt)}" rel="noopener">Itinéraire vers l’atelier</a>`;
  if (m === 'actions') el.innerHTML = `<p class="actions"><a class="btn ghost" href="${tel(site.phone)}">Appeler</a>${route}</p>`;
  else if (m === 'compact') el.innerHTML = `<p>${esc(addrTxt)}<br><a href="${tel(site.phone)}">${esc(site.phone)}</a> · <a href="mailto:${esc(site.quoteEmail)}">${esc(site.quoteEmail)}</a></p>`;
  else el.innerHTML = `<address>${esc(addr.street)}<br>${esc(addr.postcode)} ${esc(addr.city)}<br>${esc(addr.country)}</address><p>Tél. : <a href="${tel(site.phone)}">${esc(site.phone)}</a><br>Portables : ${site.mobiles.map(n => `<a href="${tel(n)}">${esc(n)}</a>`).join(' · ')}<br>Courriel : <a href="mailto:${esc(site.quoteEmail)}">${esc(site.quoteEmail)}</a></p><h2>Horaires d’ouverture</h2><ul class="hours">${site.hours.map(h => `<li><strong>${esc(h.days)}</strong> : ${esc(h.time)}</li>`).join('')}</ul><p class="actions">${phones.map(n => `<a class="btn ghost" href="${tel(n)}">Appeler ${esc(n)}</a>`).join('')}${route}</p>`;
});
$$('[data-legal]').forEach(el => { const l = site.legal; el.innerHTML = `<ul><li>Raison sociale : ${esc(l.company)}</li><li>N° d’identification : ${esc(l.id)}</li><li>TVA intracommunautaire : ${esc(l.vat)}</li><li>Capital social : ${esc(l.capital)}</li><li>Directeur de la publication : ${esc(l.publicationDirector)}</li><li>Téléphone : ${esc(l.phone)}</li><li>Siège / atelier : ${esc(addrTxt)}</li><li>Hébergeur : à renseigner</li></ul><p class="muted">${esc(l._status)}</p>`; });

// ---------- Panier (actif seulement si la boutique est activée ET le produit vendable) ----------
const cartGet = () => { try { return JSON.parse(localStorage.getItem('cart') || '[]'); } catch (e) { return []; } };
const cartSet = (c) => localStorage.setItem('cart', JSON.stringify(c));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const p = published.find(x => x.id === b.dataset.add); if (!p || !sellable(p)) return;
  const c = cartGet(), l = c.find(x => x.id === p.id); l ? l.qty++ : c.push({ id: p.id, qty: 1 }); cartSet(c); track('add_to_cart', { item_id: p.id }); b.textContent = 'Ajouté ✓';
});
const ord = $('[data-order]');
if (ord) {
  const c = cartGet().map(l => ({ ...l, p: published.find(x => x.id === l.id) })).filter(l => l.p && sellable(l.p));
  const open = site.shop?.enabled === true;
  const draw = () => {
    ord.innerHTML = `<p class="notice">${open ? '' : '<strong>La commande en ligne et le paiement ne sont pas encore activés.</strong> '}${aud === 'b2b' ? 'Les commandes professionnelles (quantités, chantier, bon de commande, plans) passent pour l’instant par une demande de devis.' : 'Pour commander, demandez un devis : l’atelier vous répond avec les prix, délais et frais de livraison.'}</p>` +
      (c.length ? `<table class="cart"><thead><tr><th>Produit</th><th>Quantité</th><th>Prix</th><th></th></tr></thead><tbody>${c.map((l, i) => `<tr><td>${esc(l.p.name)}</td><td><input type="number" min="1" value="${l.qty}" data-qty="${i}" aria-label="Quantité ${esc(l.p.name)}"></td><td>${esc(l.p.price)} €</td><td><button class="btn ghost" data-del="${i}">Supprimer</button></td></tr>`).join('')}</tbody></table><p><strong>Total indicatif : ${c.reduce((s, l) => s + l.qty * l.p.price, 0).toFixed(2)} €</strong></p>` : '<p>Votre panier est vide.</p>') +
      `<p class="actions"><a class="btn" href="${base}vos-projets/${c.length ? '?cart=1' : ''}">${c.length ? 'Demander un devis pour ce panier' : 'Réaliser votre projet (Devis)'}</a><a class="btn ghost" href="${base}nos-produits/">Parcourir les produits</a></p>`;
  };
  draw();
  ord.onchange = e => { const q = e.target.closest('[data-qty]'); if (q) { c[+q.dataset.qty].qty = Math.max(1, +q.value); cartSet(c.map(({ id, qty }) => ({ id, qty }))); draw(); } };
  ord.onclick = e => { const d = e.target.closest('[data-del]'); if (d) { c.splice(+d.dataset.del, 1); cartSet(c.map(({ id, qty }) => ({ id, qty }))); draw(); } };
}

// ---------- Formulaire de devis : confirmation UNIQUEMENT si la demande est enregistrée côté serveur ----------
const q = $('[data-quote]');
if (q) {
  const sp = new URLSearchParams(location.search), prod = sp.get('produit');
  if (prod) { q.product.value = prod; if (!q.projectType.value) q.projectType.value = prod; }
  if (sp.get('cart')) q.cart.value = JSON.stringify(cartGet());
  q.onsubmit = async e => {
    e.preventDefault(); const st = $('[data-status]'), btn = $('button[type=submit]', q);
    if (!q.checkValidity()) { q.reportValidity(); return; }
    btn.disabled = true; st.textContent = 'Envoi en cours…';
    try {
      const r = await fetch('/api/quote.php', { method: 'POST', body: new FormData(q) }); const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok && d.reference) { st.innerHTML = `<strong>Votre demande est enregistrée.</strong> Référence : ${esc(d.reference)}. ${d.confirmationEmail ? 'Un e-mail de confirmation vous a été envoyé.' : 'Conservez cette référence : l’atelier vous recontactera.'}`; q.reset(); track('quote_submit'); try { localStorage.removeItem('cart'); } catch (e) { } }
      else st.textContent = d.error || 'Votre demande n’a pas pu être enregistrée. Réessayez ou appelez l’atelier.';
    } catch (err) { st.textContent = 'Connexion impossible : votre demande n’a pas été enregistrée. Appelez l’atelier.'; }
    btn.disabled = false;
  };
}

// Menu : replié par défaut sur mobile/tablette (la bascule Particuliers|Professionnels reste toujours visible)
{ const m = $('.menu'); if (m && matchMedia('(max-width:900px)').matches) m.open = false; }
