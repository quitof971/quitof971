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
const usedHere = new Set();
$$('[data-feature]').forEach(el => {
  const i = items.find(x => (x.featured || []).includes(el.dataset.feature)); if (!i) { el.remove(); return; } usedHere.add(i.id);
  el.innerHTML = i.type === 'video' ? video(i) : img(i, '(max-width:760px) 90vw, 560px', el.classList.contains('hero-media'));
});
$$('[data-gallery]').forEach(g => {
  let list = items.filter(i => (!g.dataset.category || i.category === g.dataset.category) && (!g.dataset.type || i.type === g.dataset.type) && (!g.hasAttribute('data-unique') || !usedHere.has(i.id))); // data-unique : n'affiche pas les visuels déjà mis en avant sur la page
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
const vSell = (v) => !!v && v.price != null && v.stock != null && v.stock > 0 && v.sellOnline !== false;
const variantOf = (p, vid) => (p.variants || []).find(v => v.id === vid);
const sellable = (p) => site.shop?.enabled === true && p.sellOnline === true && (p.variants?.length ? p.variants.some(vSell) : p.price != null && p.stock != null && p.stock > 0);
const fam = (id) => (products.families.find(f => f.id === id) || {}).name || '';
const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '';
const card = p => `<article class="prod"><span class="badge">${esc(fam(p.family))}</span><h3><a href="${base}nos-produits/${esc(p.id)}/">${esc(p.name)}</a></h3>
  ${p.images?.length ? `<img class="pimg" src="/media/photos/${esc(p.images[0])}-480.webp" alt="${esc(p.name)}" loading="lazy">` : '<div class="noimg" role="img" aria-label="Photographie à venir">Photo à venir</div>'}<p>${esc(p.description)}</p>
  <dl>${aud === 'b2b' ? row('Réf.', p.reference) + row('Norme', p.standard) + row('Conditionnement', p.packaging) + row('Pierre', p.stone) + row('Dimensions', p.dimensions) + row('Finitions', (p.finishes || []).join(', ')) : row('Conditionnement', p.packaging)}</dl>
  ${p.price != null ? `<p class="price">${Number(p.price).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })} TTC</p>` : ''}
  <p class="actions"><a class="btn ghost" href="${base}nos-produits/${esc(p.id)}/">Voir la fiche</a>${sellable(p) ? (p.variants?.length ? `<a class="btn" href="${base}nos-produits/${esc(p.id)}/#options">Choisir une option</a>` : `<button class="btn" data-add="${esc(p.id)}">Ajouter au panier</button>`) : `<a class="btn" href="${base}vos-projets/?produit=${encodeURIComponent(p.name)}" data-track="cta_devis">Demander un devis</a>`}</p></article>`;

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
// Catégories de l'accueil : tuiles (B2C) ou index (B2B). Photo seulement quand un visuel réel convient et est autorisé pour l'audience.
const CAT_PHOTO = { architecture: 'pilier-pierre-mouluree', murs: 'facade-pierre-batiment' };
const catList = el => (el.dataset.cats || '').split(',').map(id => products.categories.find(c => c.id === id)).filter(Boolean);
$$('[data-cat-tiles]').forEach(el => el.innerHTML = catList(el).map(c => { const m = items.find(x => x.id === CAT_PHOTO[c.id] && x.type === 'photo'); return `<a class="cat${m ? ' has-photo' : ''}" href="${el.dataset.base}nos-produits/#${c.id}">${m ? img(m, '(max-width:760px) 45vw, 260px', false) : ''}<span class="cat-name">${esc(c.name)}</span><span class="cat-go" aria-hidden="true">→</span></a>`; }).join(''));
$$('[data-cat-index]').forEach(el => el.innerHTML = catList(el).map((c, n) => `<li><a href="${el.dataset.base}nos-produits/#${c.id}"><span class="num">${String(n + 1).padStart(2, '0')}</span><span>${esc(c.name)}</span><span aria-hidden="true">→</span></a></li>`).join(''));
$$('[data-reasons-pick]').forEach(el => { const all = svc.reasons; el.innerHTML = el.dataset.reasonsPick.split('|').filter(r => all.includes(r)).map((r, n) => `<li><span class="num">${String(n + 1).padStart(2, '0')}</span>${esc(r)}</li>`).join(''); });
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
  let vid = null; if (p.variants?.length) { vid = b.closest('[data-buy]')?.querySelector('[data-variant]')?.value; if (!vSell(variantOf(p, vid))) return; }
  const c = cartGet(), l = c.find(x => x.id === p.id && (x.variant || null) === vid); l ? l.qty++ : c.push({ id: p.id, variant: vid, qty: 1 }); cartSet(c); track('add_to_cart', { item_id: p.id }); b.textContent = 'Ajouté ✓';
});
const eur = (n) => Number(n).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
const ord = $('[data-order]');
if (ord) {
  const shopOpen = site.shop?.enabled === true, d = site.delivery || {}, pro = aud === 'b2b';
  let quote = null;
  const items = () => cartGet().filter(l => published.find(x => x.id === l.id && sellable(x) && (!x.variants?.length || vSell(variantOf(x, l.variant)))));
  const saveItems = (c) => cartSet(c.map(({ id, variant, qty }) => ({ id, variant: variant || null, qty })));
  const field = (l, n, x = '') => `<label>${l}<input name="${n}" ${x}></label>`;
  const addrFields = (p, t) => `<fieldset><legend>${t}</legend>${field('Adresse *', p + '_street', (p === 'bill' ? 'required ' : '') + 'autocomplete="street-address"')}<div class="two">${field('Code postal *', p + '_postcode', (p === 'bill' ? 'required ' : '') + 'inputmode="numeric" pattern="[0-9 ]{5,6}"')}${field('Ville *', p + '_city', p === 'bill' ? 'required' : '')}</div></fieldset>`;
  async function refreshQuote() {
    const f = $('[data-checkout]', ord); if (!f) return; const box = $('[data-totals]', ord), fd = new FormData(f), mode = fd.get('delivery_mode') || '';
    const same = fd.get('same_address'), pc = mode === 'delivery' && !same ? fd.get('ship_postcode') : fd.get('bill_postcode');
    try {
      const r = await fetch('/api/cart-quote.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: items(), mode, postcode: pc }) }); quote = await r.json();
    } catch (e) { quote = null; box.textContent = 'Calcul impossible : connexion indisponible.'; return; }
    if (quote.open === false) { box.innerHTML = `<p class="notice">${esc(quote.error)}</p>`; $('button[type=submit]', f).disabled = true; return; }
    const lines = (quote.lines || []).map(l => `<tr><td>${esc(l.name)}</td><td>× ${l.qty}</td><td>${eur(l.total_cents / 100)}</td></tr>`).join('');
    const ht = (c) => site.vatRate != null ? ` <small>(${eur(c / 100 / (1 + site.vatRate / 100))} HT)</small>` : '';
    box.innerHTML = `${quote.errors?.length ? `<p class="err">${quote.errors.map(esc).join(' ')}</p>` : ''}<table class="cart"><tbody>${lines}</tbody></table>
      ${quote.subtotal_cents != null ? `<p>Sous-total : ${eur(quote.subtotal_cents / 100)}${ht(quote.subtotal_cents)}</p>` : ''}
      ${quote.deliveryError ? `<p class="err">${esc(quote.deliveryError)}</p>` : quote.needsQuote ? `<p class="notice">Transport volumineux : les frais seront chiffrés par l’atelier, <strong>aucun paiement n’est demandé maintenant</strong>.</p>` : quote.total_cents != null ? `<p>Livraison / retrait (${esc(quote.zone)}) : ${eur(quote.fee_cents / 100)}</p><p class="price">Total TTC : ${eur(quote.total_cents / 100)}${ht(quote.total_cents)}</p>` : ''}
      ${quote.paymentMode === 'test' ? '<p class="notice"><strong>MODE TEST</strong> : aucun paiement réel ne sera effectué.</p>' : ''}`;
    const mb = $('[data-methods]', f), m = quote.methods || {}, cur = new FormData(f).get('payment_method');
    if (quote.needsQuote || (!m.card && !m.bank)) { mb.hidden = true; mb.innerHTML = '<legend>Mode de paiement *</legend>'; }
    else {
      const opts = []; if (m.bank) opts.push(['bank_transfer', 'Virement bancaire' + (m.bankInstant ? ' (classique ou instantané)' : ''), `Les coordonnées bancaires et votre référence de virement s’affichent après validation et vous sont envoyées par e-mail. La commande est confirmée à la <strong>réception effective</strong> du virement${m.bankReservationDays ? ` ; vos articles sont réservés ${m.bankReservationDays} jour(s)` : ''}.${m.bankTest ? ' <strong>MODE TEST : aucun virement réel.</strong>' : ''}`]); if (m.card) opts.push(['card', 'Carte bancaire', 'Paiement sécurisé par le prestataire.']);
      const pick = opts.find(o => o[0] === cur) ? cur : opts[0][0];
      mb.hidden = false; mb.innerHTML = '<legend>Mode de paiement *</legend>' + opts.map(o => `<label class="check"><input type="radio" name="payment_method" value="${o[0]}" ${o[0] === pick ? 'checked' : ''} required> <strong>${o[1]}</strong><br><small>${o[2]}</small></label>`).join('');
    }
    $('button[type=submit]', f).disabled = !!(quote.errors?.length || quote.deliveryError);
  }
  function draw() {
    const c = items().map(l => { const p = published.find(x => x.id === l.id); return { ...l, p, v: variantOf(p, l.variant) }; });
    const notice = `<p class="notice">${shopOpen ? '' : '<strong>La commande en ligne et le paiement ne sont pas encore activés.</strong> '}${shopOpen ? (pro ? 'Pour un chantier, une série ou une pièce sur plans, demandez plutôt un devis.' : 'Pour une pièce sur mesure ou un produit non vendu en ligne, demandez un devis.') : pro ? 'Les commandes professionnelles (quantités, chantier, bon de commande, plans) passent par une demande de devis tant que la boutique n’est pas ouverte.' : 'Pour commander, demandez un devis : l’atelier vous répond avec les prix, délais et frais de livraison.'}</p>`;
    const table = c.length ? `<table class="cart"><thead><tr><th>Produit</th><th>Quantité</th><th>Prix TTC</th><th></th></tr></thead><tbody>${c.map((l, i) => `<tr><td>${esc(l.p.name)}${l.v ? ' — ' + esc(l.v.label) : ''}</td><td><input type="number" min="1" max="${(l.v || l.p).stock}" value="${l.qty}" data-qty="${i}" aria-label="Quantité ${esc(l.p.name)}"></td><td>${eur((l.v || l.p).price)}</td><td><button type="button" class="btn ghost" data-del="${i}">Supprimer</button></td></tr>`).join('')}</tbody></table>` : '<p>Votre panier est vide.</p>';
    const modes = [d.pickupAtWorkshop === true ? '<label class="check"><input type="radio" name="delivery_mode" value="pickup" required> Retrait à l’atelier</label>' : '', d.minOrderAmount != null ? `<label class="check"><input type="radio" name="delivery_mode" value="delivery" required> Livraison (à partir de ${eur(d.minOrderAmount)} de commande, frais à la charge du client)</label>` : ''].join('');
    const checkout = shopOpen && c.length ? `<form class="quote" data-checkout novalidate><input type="hidden" name="audience" value="${aud}"><div class="hp" aria-hidden="true"><label>Ne pas remplir<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <h2>Vos coordonnées</h2>${pro ? `${field('Raison sociale *', 'company', 'required')}<div class="two">${field('SIRET *', 'siret', 'required inputmode="numeric"')}${field('N° TVA intracommunautaire', 'vat')}</div><div class="two">${field('Fonction', 'role')}${field('N° de bon de commande', 'poNumber')}</div>` : ''}
      <div class="two">${field('Prénom *', 'firstname', 'required autocomplete="given-name"')}${field('Nom *', 'lastname', 'required autocomplete="family-name"')}</div><div class="two">${field('E-mail *', 'email', 'type="email" required autocomplete="email"')}${field('Téléphone *', 'phone', 'required autocomplete="tel"')}</div>
      ${addrFields('bill', 'Adresse de facturation')}
      <fieldset><legend>Retrait ou livraison *</legend>${modes || '<p class="err">Aucun mode de livraison configuré : demandez un devis.</p>'}</fieldset>
      <div data-ship hidden><label class="check"><input type="checkbox" name="same_address" value="1" checked> Livrer à l’adresse de facturation</label><div data-ship-fields hidden>${addrFields('ship', 'Adresse de livraison')}</div></div>
      ${pro ? `${field('Référence du chantier', 'siteRef')}${field('Adresse du chantier', 'siteAddress')}<label>Bon de commande, plans (PDF, JPG, PNG, WebP — 8 Mo max, 5 fichiers)<input type="file" name="files[]" multiple accept=".pdf,.jpg,.jpeg,.png,.webp"></label>` : ''}
      <label>Remarques<textarea name="notes" rows="3"></textarea></label>
      <fieldset data-methods hidden><legend>Mode de paiement *</legend></fieldset>
      <h2>Récapitulatif</h2><div data-totals aria-live="polite"><p class="muted">Calcul en cours…</p></div>
      <label class="check"><input type="checkbox" name="accept_fees" value="1" required> Je connais et j’accepte le montant total TTC, frais de livraison inclus. *</label>
      <label class="check"><input type="checkbox" name="accept_cgv" value="1" required> J’accepte les <a href="${base}${pro ? 'conditions-commerciales' : 'cgv'}/">conditions ${pro ? 'commerciales' : 'générales de vente'}</a>. *</label>
      <label class="check"><input type="checkbox" name="consent" value="1" required> J’accepte le traitement de mes données selon la <a href="${base}confidentialite/">politique de confidentialité</a>. *</label>
      <button class="btn" type="submit" disabled>Valider ma commande</button><p class="muted" data-status role="status" aria-live="polite"></p></form>` : '';
    ord.innerHTML = notice + table + `<p class="actions"><a class="btn ${checkout ? 'ghost' : ''}" href="${base}vos-projets/${c.length ? '?cart=1' : ''}">${c.length ? 'Demander un devis pour ce panier' : 'Réaliser votre projet (Devis)'}</a><a class="btn ghost" href="${base}nos-produits/">Parcourir les produits</a><a class="btn ghost" href="${base}mon-compte/">Mon compte (facultatif)</a><a class="btn ghost" href="${base}suivi-commande/">Suivre une commande</a></p>` + checkout;
    if (checkout) refreshQuote();
  }
  draw();
  ord.onchange = e => {
    const q = e.target.closest('[data-qty]'); if (q) { const c = items(); c[+q.dataset.qty].qty = Math.max(1, +q.value); saveItems(c); draw(); return; }
    const f = $('[data-checkout]', ord); if (!f) return;
    const mode = new FormData(f).get('delivery_mode'); $('[data-ship]', f).hidden = mode !== 'delivery'; $('[data-ship-fields]', f).hidden = !!f.same_address.checked;
    $$('[data-ship-fields] input', f).forEach(i => { i.required = mode === 'delivery' && !f.same_address.checked; }); // jamais required quand masqué
    refreshQuote();
  };
  ord.oninput = e => { if (e.target.name === 'bill_postcode' || e.target.name === 'ship_postcode') { clearTimeout(ord._t); ord._t = setTimeout(refreshQuote, 400); } };
  ord.onclick = e => { const x = e.target.closest('[data-del]'); if (x) { const c = items(); c.splice(+x.dataset.del, 1); saveItems(c); draw(); } };
  ord.onsubmit = async e => {
    const f = e.target.closest('[data-checkout]'); if (!f) return; e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return; }
    const st = $('[data-status]', f), btn = $('button[type=submit]', f); btn.disabled = true; st.textContent = 'Enregistrement…';
    const fd = new FormData(f); fd.set('items', JSON.stringify(items())); fd.set('expected_total', quote?.total_cents != null ? quote.total_cents / 100 : '');
    try {
      const r = await fetch('/api/order.php', { method: 'POST', body: fd }), j = await r.json().catch(() => ({}));
      if (r.status === 409 && j.changed) { st.textContent = j.error; await refreshQuote(); btn.disabled = false; return; }
      if (!r.ok || !j.ok) { st.textContent = j.error || 'La commande n’a pas pu être enregistrée. Aucun paiement n’a été pris.'; btn.disabled = false; return; }
      localStorage.removeItem('cart'); track('purchase_started', { value: j.total });
      const suivi = `${base}suivi-commande/?ref=${encodeURIComponent(j.reference)}&t=${encodeURIComponent(j.token)}`;
      ord.innerHTML = `<h2>Commande enregistrée</h2><p><strong>Référence : ${esc(j.reference)}</strong></p>` + (j.needsQuote ? '<p class="notice">Les frais de transport seront chiffrés par l’atelier ; vous serez recontacté. Aucun paiement n’a été pris.</p>' : j.bank ? `<p>Total TTC : ${eur(j.total)}</p><div data-bank aria-live="polite"><p class="muted">Chargement des instructions de paiement…</p></div>` : `<p>Total TTC : ${eur(j.total)}</p><p class="notice" data-pay>${j.testPayment ? '<strong>MODE TEST</strong> — cette commande n’est pas payée. <button class="btn" data-paytest>Simuler le paiement (aucun débit réel)</button>' : 'Paiement : en attente (prestataire non configuré).'}</p>`) + `<p>${j.confirmationEmail ? 'Un e-mail de confirmation vous a été envoyé.' : 'Conservez cette référence.'} <a href="${suivi}">Suivre ma commande</a></p>`;
      if (j.bank) { const bx = $('[data-bank]', ord); fetch('/api/order-status.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: j.reference, t: j.token }) }).then(r => r.json()).then(d => { bx.innerHTML = d.ok ? bankBlock(d) : ''; wireNotice(bx, d, j.reference, j.token); }).catch(() => { bx.innerHTML = '<p class="notice">Instructions envoyées par e-mail et disponibles dans le suivi de commande.</p>'; }); }
      const pt = $('[data-paytest]', ord); if (pt) pt.onclick = async () => { const pr = await fetch('/api/pay-test.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reference: j.reference, token: j.token }) }); const pj = await pr.json(); $('[data-pay]', ord).innerHTML = pj.ok ? '<strong>Paiement TEST simulé.</strong> Statut : ' + esc(pj.status) : esc(pj.error || 'Échec'); };
    } catch (err) { st.textContent = 'Connexion impossible : votre commande n’a pas été enregistrée. Aucun paiement n’a été pris.'; btn.disabled = false; }
  };
}

// ---------- Virement : bloc d'instructions + signalement (jamais une confirmation de paiement) ----------
function bankBlock(d) {
  const p = d.payment || {}, b = d.bank, sch = p.schedule || [];
  let h = `<h3>Paiement par virement</h3>`;
  if (d.status === 'En attente de validation') return h + '<p class="notice">L’atelier valide votre commande ; vous recevrez ensuite les instructions de paiement. <strong>Aucun virement à faire pour l’instant.</strong></p>';
  if (sch.length > 1) h += '<table class="cart"><tbody>' + sch.map(e => `<tr><td>${esc(e.label)}</td><td>${eur(e.amount_cents / 100)}</td><td>${e.due ? 'avant le ' + esc(e.due) : ''}</td></tr>`).join('') + '</tbody></table>';
  h += `<p>Total : ${eur(p.totalCents / 100)} — reçu : ${eur(p.paidCents / 100)} — <strong>reste : ${eur(p.balanceCents / 100)}</strong></p>`;
  if (!b && p.balanceCents > 0 && !['En attente de validation', 'Annulée', 'Commande reçue'].includes(d.status)) h += '<p class="notice">Pour afficher les coordonnées bancaires, utilisez le lien de suivi reçu par e-mail (ou connectez-vous à votre compte).</p>';
  if (b) h += `${b.test ? '<p class="notice"><strong>COMMANDE DE TEST — ne faites aucun virement.</strong></p>' : ''}<p class="notice"><strong>Montant à virer maintenant : ${eur(b.amountDueCents / 100)}</strong>${b.dueLabel && sch.length > 1 ? ' (' + esc(b.dueLabel) + ')' : ''}</p>
    <dl class="bank"><dt>Bénéficiaire</dt><dd>${esc(b.holder)}</dd><dt>IBAN</dt><dd><code>${esc(b.iban)}</code></dd><dt>BIC</dt><dd><code>${esc(b.bic)}</code></dd>${b.bankName ? `<dt>Banque</dt><dd>${esc(b.bankName)}</dd>` : ''}<dt>Référence à indiquer dans le libellé</dt><dd><strong><code>${esc(b.reference)}</code></strong></dd></dl>
    <p>${b.acceptInstant ? 'Virement classique ou instantané accepté.' : 'Virement SEPA classique.'}${b.note ? ' ' + esc(b.note) : ''}</p>${b.expiresAt && !b.test ? `<p>Vos articles sont réservés jusqu’au ${esc(new Date(b.expiresAt).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }))}. Sans paiement reçu, la commande sera annulée.</p>` : ''}<p class="notice"><strong>Votre commande n’est confirmée qu’à la réception effective du virement</strong> sur le compte de l’atelier. Un justificatif ou un ordre de virement ne suffit pas. En cas de doute sur ces coordonnées, appelez l’atelier${b.phone ? ' au ' + esc(b.phone) : ''}.</p>`;
  return h;
}
function wireNotice(box, d, ref, t) {
  if (!d || !d.ok || !d.canDeclare) return;
  const w = document.createElement('details'); w.innerHTML = `<summary>J’ai effectué mon virement : le signaler à l’atelier</summary><form class="quote" data-notice enctype="multipart/form-data"><p class="muted">Ce signalement est une simple information : <strong>il ne confirme pas votre paiement</strong>. L’atelier vérifie la réception effective sur son compte.</p>
    <label>Type de virement *<select name="transfer_type" required><option value="">—</option><option>classique</option><option>instantané</option></select></label><label>Date d’émission *<input type="date" name="sent_on" required max="${new Date().toISOString().slice(0, 10)}"></label><label>Montant viré (€)<input name="amount" inputmode="decimal"></label><label>Titulaire du compte débité<input name="payer_name" autocomplete="off"></label>
    <label>Justificatif (PDF, JPG, PNG — facultatif, 8 Mo max)<input type="file" name="proof[]" accept=".pdf,.jpg,.jpeg,.png"></label><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn ghost">Envoyer le signalement</button><p data-notice-status role="status" aria-live="polite"></p></form>`;
  box.appendChild(w);
  const f = $('[data-notice]', w); f.onsubmit = async e => { e.preventDefault(); const st = $('[data-notice-status]', f), fd = new FormData(f); fd.set('ref', ref); fd.set('t', t); st.textContent = 'Envoi…';
    try { const r = await fetch('/api/order-notice.php', { method: 'POST', body: fd }), j = await r.json().catch(() => ({})); st.textContent = j.ok ? j.message : (j.error || 'Signalement non enregistré.'); if (j.ok) f.reset(); } catch (err) { st.textContent = 'Connexion impossible : signalement non enregistré.'; } };
}

// ---------- Suivi de commande ----------
const trk = $('[data-track-order]');
if (trk) {
  const sp = new URLSearchParams(location.search);
  trk.innerHTML = `<form class="quote" data-trk>${`<label>Référence<input name="ref" required value="${esc(sp.get('ref') || '')}"></label>`}<label>E-mail de la commande${sp.get('t') ? ' (inutile avec votre lien de suivi)' : ''}<input type="email" name="email" ${sp.get('t') ? '' : 'required'}></label><button class="btn">Suivre</button></form><div data-trk-out aria-live="polite"></div>`;
  const run = async (body) => {
    const r = await fetch('/api/order-status.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({})), out = $('[data-trk-out]', trk);
    out.innerHTML = j.ok ? `<h2>${esc(j.reference)}${j.test ? ' <mark>TEST</mark>' : ''}</h2><p>Statut : <strong>${esc(j.status)}</strong>${j.cancelReason === 'expirée' ? ' (délai de paiement dépassé)' : ''}</p><ul>${j.items.map(l => `<li>${esc(l.name)} × ${l.qty}</li>`).join('')}</ul>${j.paymentMethod === 'bank_transfer' ? `<div data-bank>${bankBlock(j)}</div>${(j.payment.payments || []).length ? '<p>Paiements reçus : ' + j.payment.payments.map(p => `${eur(p.amount_cents / 100)} (${esc(p.kind)}, reçu le ${esc(p.received_on)})`).join(' · ') + '</p>' : ''}${(j.payment.notices || []).length ? '<p class="muted">Signalements envoyés : ' + j.payment.notices.map(n => `${esc(n.sent_on)} (${esc(n.status)} — non confirmé)`).join(' · ') + '</p>' : ''}` : ''}<ol>${j.events.map(e => `<li>${esc(e.ts.slice(0, 10))} — ${esc(e.status)} ${esc(e.note || '')}</li>`).join('')}</ol>` : `<p class="err">${esc(j.error || 'Erreur')}</p>`;
    if (j.ok && j.paymentMethod === 'bank_transfer') wireNotice($('[data-bank]', out), j, j.reference, body.t);
  };
  $('[data-trk]', trk).onsubmit = e => { e.preventDefault(); const f = e.target; run({ ref: f.ref.value, email: f.email.value, t: sp.get('t') || '' }); };
  if (sp.get('ref') && sp.get('t')) run({ ref: sp.get('ref'), t: sp.get('t') });
}

// ---------- Espace client facultatif ----------
const acc = $('[data-account]');
if (acc) {
  const call = async (b) => { const r = await fetch('/api/account.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-AF': '1' }, body: JSON.stringify(b) }); return { s: r.status, ...(await r.json().catch(() => ({}))) }; };
  const pro = aud === 'b2b', fld = (l, n, t = 'text', x = '') => `<label>${l}<input type="${t}" name="${n}" ${x}></label>`;
  const forms = () => { acc.innerHTML = `<p class="muted">Créer un compte est facultatif : vous pouvez commander sans compte.${pro ? ' Les comptes professionnels sont activés après validation par l’atelier.' : ''}</p>
    <div class="offers"><form class="quote" data-login><h2>Connexion</h2>${fld('E-mail', 'email', 'email', 'required autocomplete="username"')}${fld('Mot de passe', 'password', 'password', 'required autocomplete="current-password"')}<button class="btn">Se connecter</button><p><a href="#mot-de-passe" data-forgot>Mot de passe oublié ?</a></p><p data-msg-l role="status"></p></form>
    <form class="quote" data-register><h2>Créer un compte</h2>${pro ? fld('Raison sociale *', 'company', 'text', 'required') + fld('SIRET *', 'siret', 'text', 'required') + fld('N° TVA intracommunautaire', 'vat') : ''}<div class="two">${fld('Prénom *', 'firstname', 'text', 'required')}${fld('Nom *', 'lastname', 'text', 'required')}</div>${fld('E-mail *', 'email', 'email', 'required')}${fld('Mot de passe (10 caractères min.) *', 'password', 'password', 'required minlength="10" autocomplete="new-password"')}
    <label class="check"><input type="checkbox" name="consent" required> J’accepte la <a href="${base}confidentialite/">politique de confidentialité</a>. *</label><button class="btn">Créer mon compte</button><p data-msg-r role="status"></p></form></div>`;
    $('[data-forgot]', acc).onclick = e => { e.preventDefault(); forgot(); };
    $('[data-login]', acc).onsubmit = async e => { e.preventDefault(); const f = e.target, r = await call({ action: 'login', email: f.email.value, password: f.password.value }); if (r.ok) home(); else $('[data-msg-l]', acc).textContent = r.error || 'Erreur'; };
    $('[data-register]', acc).onsubmit = async e => { e.preventDefault(); const f = e.target, r = await call({ action: 'register', audience: aud, email: f.email.value, password: f.password.value, firstname: f.firstname.value, lastname: f.lastname.value, company: f.company?.value, siret: f.siret?.value, vat: f.vat?.value, consent: f.consent.checked }); $('[data-msg-r]', acc).textContent = r.ok ? r.message : (r.error || 'Erreur'); if (r.ok) f.reset(); };
  };
  // Réinitialisation du mot de passe : demande par e-mail, puis nouveau mot de passe via le lien reçu (?reset=…)
  const forgot = () => { acc.innerHTML = `<form class="quote" data-forgot-form><h2>Mot de passe oublié</h2><p class="muted">Indiquez l’e-mail de votre compte : si un compte actif existe, vous recevrez un lien valable 1 heure.</p>${fld('E-mail', 'email', 'email', 'required autocomplete="username"')}<button class="btn">Recevoir le lien</button> <a href="${base}mon-compte/">Retour</a><p data-msg role="status" aria-live="polite"></p></form>`;
    $('[data-forgot-form]', acc).onsubmit = async e => { e.preventDefault(); const r = await call({ action: 'reset-request', email: e.target.email.value }); $('[data-msg]', acc).textContent = r.ok ? r.message : (r.error || 'Erreur'); }; };
  const resetForm = (token) => { acc.innerHTML = `<form class="quote" data-reset-form><h2>Nouveau mot de passe</h2>${fld('Nouveau mot de passe (10 caractères min.)', 'password', 'password', 'required minlength="10" autocomplete="new-password"')}<button class="btn">Enregistrer</button><p data-msg role="status" aria-live="polite"></p></form>`;
    $('[data-reset-form]', acc).onsubmit = async e => { e.preventDefault(); const r = await call({ action: 'reset-confirm', token, password: e.target.password.value }); if (r.ok) { history.replaceState(null, '', location.pathname); acc.innerHTML = `<p class="notice">${esc(r.message)}</p>`; setTimeout(forms, 1500); } else $('[data-msg]', acc).textContent = r.error || 'Erreur'; }; };
  const home = async () => {
    const r = await call({ action: 'me' }); if (!r.ok) return forms();
    acc.innerHTML = `<p>Connecté : ${esc(r.account.firstname)} ${esc(r.account.lastname)} ${esc(r.account.company || '')} <button class="btn ghost" data-out>Déconnexion</button></p><h2>Mes commandes</h2>${r.orders.length ? `<table class="cart"><tbody>${r.orders.map((o, i) => `<tr><td>${esc(o.reference)}${o.test ? ' <mark>TEST</mark>' : ''}<br><small>${esc(o.created.slice(0, 10))}</small></td><td>${esc(o.status)}${o.method === 'bank_transfer' ? `<br><small>virement — reçu ${eur(o.paid)}</small>` : ''}</td><td>${o.total == null ? '—' : eur(o.total)}</td><td><a href="${base}suivi-commande/?ref=${encodeURIComponent(o.reference)}&t=${encodeURIComponent(o.token)}">Suivi${o.method === 'bank_transfer' && ['En attente de paiement', 'Acompte reçu'].includes(o.status) ? ' / paiement' : ''}</a> <button class="btn ghost" data-re="${i}">Renouveler</button></td></tr>`).join('')}</tbody></table>` : '<p>Aucune commande.</p>'}<div data-re-msg role="status"></div>`;
    $('[data-out]', acc).onclick = async () => { await call({ action: 'logout' }); forms(); };
    acc.onclick = e => { const b = e.target.closest('[data-re]'); if (!b) return; const o = r.orders[+b.dataset.re], ok = o.items.filter(l => published.find(x => x.id === l.id && sellable(x) && (!x.variants?.length || vSell(variantOf(x, l.variant))))); cartSet(ok.map(l => ({ id: l.id, variant: l.variant || null, qty: l.qty }))); $('[data-re-msg]', acc).innerHTML = ok.length ? `Panier mis à jour (${ok.length} article(s) encore disponible(s)). <a href="${base}commander/">Aller au panier</a>` : 'Ces articles ne sont plus vendables en ligne : <a href="' + base + 'vos-projets/">demandez un devis</a>.'; };
  };
  const rt = new URLSearchParams(location.search).get('reset'); rt ? resetForm(rt) : home();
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
      if (r.ok && d.ok && d.reference) { track('generate_lead', { profile: aud }); st.innerHTML = `<strong>Votre demande est enregistrée.</strong> Référence : ${esc(d.reference)}. ${d.confirmationEmail ? 'Un e-mail de confirmation vous a été envoyé.' : 'Conservez cette référence : l’atelier vous recontactera.'}`; q.reset(); track('quote_submit'); try { localStorage.removeItem('cart'); } catch (e) { } }
      else st.textContent = d.error || 'Votre demande n’a pas pu être enregistrée. Réessayez ou appelez l’atelier.';
    } catch (err) { st.textContent = 'Connexion impossible : votre demande n’a pas été enregistrée. Appelez l’atelier.'; }
    btn.disabled = false;
  };
}

// Menu : replié par défaut sur mobile/tablette (la bascule Particuliers|Professionnels reste toujours visible)
{ const m = $('.menu'); if (m && matchMedia('(max-width:1100px)').matches) m.open = false; }
