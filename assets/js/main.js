import { CONFIG } from './config.js?v=2';
import { STADIUMS, UI } from './data.js?v=2';
import { initGlass } from './glass.js?v=2';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } } };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = Object.fromEntries(STADIUMS.map((s) => [s.id, s]));

let lang = store.get('lang') || (/^pt/i.test(navigator.language) ? 'pt' : 'en');
let t = UI[lang];
let current = 'arena';
let section = null;
let stage = null;
let exploring = false;
const opened = new Set(); // estádios que a pessoa deixou desmontados

const money = (id, qty = 1) => new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : 'en-IE', { style: 'currency', currency: CONFIG.currency, maximumFractionDigits: 2, minimumFractionDigits: 0 }).format((CONFIG.prices[id] || 0) * qty);
const sizeText = (s) => (lang === 'pt' ? s.size : s.size.replace(/,/g, '.'));
const photo = (id, name, small) => `assets/photos/${id}-${name}${small ? '-s' : ''}.webp${name === 'exp' ? '?v=2' : ''}`;
const igUrl = `https://ig.me/m/${CONFIG.instagram}`;
const icon = {
  x: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>',
  l: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg>',
  r: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 3.5L14 10l-6.5 6.5"/></svg>',
};

/* ---------- conteúdo ---------- */
function chapter(s) {
  const c = s[lang];
  return `
  <section class="stadium" id="${s.id}" ${s.dark ? `data-dark="${s.id}"` : ''} aria-labelledby="${s.id}-name">
    <div class="show" data-view="show" data-id="${s.id}" style="--still:url(../photos/${s.id}-wide.webp)">
      <h2 class="name" id="${s.id}-name"><span>${s.name}</span></h2>
      <div class="show-foot">
        <div class="intro panel glass" data-blur="9">
          <p>${c.intro}</p>
          <dl class="facts">
            <div><dt>${t.city}</dt><dd>${c.city}</dd></div>
            <div><dt>${t.opened}</dt><dd>${c.opened}</dd></div>
            <div><dt>${t.usedBy}</dt><dd>${c.usedBy}</dd></div>
            <div><dt>${t.capacity}</dt><dd>${c.capacity}</dd></div>
          </dl>
        </div>
        <div class="tools glass" data-blur="5">
          <button class="btn" type="button" data-act="open" data-id="${s.id}" aria-pressed="${opened.has(s.id)}"><span>${opened.has(s.id) ? t.putBack : t.takeApart}</span></button>
          <button class="btn" type="button" data-act="explore" data-id="${s.id}">${t.explore}</button>
        </div>
      </div>
    </div>
    <div class="story" data-view="story" data-id="${s.id}">
      <div class="story-card panel glass" data-blur="10">
        <h3>${t.history}</h3>
        <ol class="timeline">${c.story.map(([y, x]) => `<li><time datetime="${y}">${y}</time><span>${x}</span></li>`).join('')}</ol>
        <h3 style="margin-top:32px">${t.built}</h3>
        <p>${c.built}</p>
      </div>
    </div>
    <div class="gallery" data-view="gallery" data-id="${s.id}">
      <h3>${t.photos}</h3>
      <div class="grid">${s.photos.map(([p, pt, en], i) => `
        <button type="button" data-act="photo" data-id="${s.id}" data-i="${i}" aria-label="${t.openPhoto}: ${esc(lang === 'pt' ? pt : en)}">
          <img src="${photo(s.id, p, i > 0)}" width="${i ? 760 : 1440}" height="${i ? 507 : 960}" loading="lazy" decoding="async" alt="${esc(s.name)}. ${esc(lang === 'pt' ? pt : en)}"><span>${lang === 'pt' ? pt : en}</span>
        </button>`).join('')}
      </div>
    </div>
    <div class="buy panel glass" data-blur="9">
      <strong>${s.name}</strong>
      <dl><dt>${t.size}</dt><dd>${sizeText(s)}</dd></dl>
      <dl><dt>${t.parts}</dt><dd>${c.parts}</dd></dl>
      <dl><dt>${t.price}</dt><dd class="price">${money(s.id)}</dd></dl>
      <button class="btn btn-buy" type="button" data-act="buy" data-id="${s.id}" aria-label="${t.buy}: ${s.name}">${t.buy}</button>
    </div>
  </section>`;
}

function renderPage() {
  t = UI[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('#main').innerHTML = `
  <section class="hero" id="inicio" data-view="hero" data-id="arena" style="--still:url(../photos/arena-wide.webp)">
    <h1>${t.heroTitle.replace(', ', ',<br>')}</h1>
    <div class="hero-foot">
      <p>${t.heroText}</p>
      <div><a class="btn btn-buy" href="#baixada">${t.heroGo}</a><button class="btn glass hero-3d" type="button" data-act="explore" data-id="arena">${t.explore}</button></div>
    </div>
  </section>
  ${STADIUMS.map(chapter).join('')}
  <footer class="end">
    <div><h2>${t.footTitle}</h2><div class="end-row"><p>${t.footText}</p><a class="btn btn-buy" href="${igUrl}" target="_blank" rel="noopener">${t.footCta}</a></div></div>
    <small>${t.legal}</small>
  </footer>`;
  $('#dock').setAttribute('aria-label', t.jump);
  $('#dock').innerHTML = STADIUMS.map((s) => `<a href="#${s.id}" data-dock="${s.id}" title="${s.name}"><img src="assets/photos/${s.id}-thumb.webp" width="112" height="75" alt="${s.name}"></a>`).join('')
    + `<button class="btn btn-buy" type="button" data-act="buy" data-id="">${t.buy}</button>`;
  $('#loading').textContent = t.loading;
  fitNames();
  initGlass();
  section = null;
  onScroll();
}

// Cada nome ocupa a largura da tela: a letra alarga ou estreita, como num letreiro de fachada.
function fitNames() {
  $$('.name').forEach((h) => {
    const span = $('span', h);
    span.style.display = 'inline-block';
    const room = h.clientWidth;
    const measure = (size, w) => { h.style.fontSize = `${size}px`; h.style.fontStretch = `${w}%`; return span.offsetWidth; };
    let size = Math.min(innerWidth * 0.3, innerHeight * 0.34);
    const narrow = measure(size, 62);
    if (narrow > room) { size *= room / narrow; measure(size, 62); return; }
    let lo = 62, hi = 150;
    for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; measure(size, mid) > room ? hi = mid : lo = mid; }
    measure(size, lo);
  });
}

/* ---------- rolagem dirige o palco ---------- */
function paint(id) {
  const s = byId[id], st = document.body.style;
  st.setProperty('--bg', s.bg); st.setProperty('--glow', s.glow); st.setProperty('--ink', s.ink);
  document.body.toggleAttribute('data-dark', s.dark);
  if (s.dark) document.body.dataset.dark = id;
  $('meta[name=theme-color]').content = s.bg;
  $$('[data-dock]').forEach((a) => (a.dataset.dock === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}

let sections = [];
function onScroll() {
  if (exploring) return;
  sections = $$('[data-view]');
  const mid = innerHeight * 0.5;
  let best = sections[0];
  for (const el of sections) if (el.getBoundingClientRect().top <= mid) best = el;
  const { view, id } = best.dataset;
  const s = byId[id];
  const changed = best !== section;
  if (changed) {
    const dir = section && best.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    section = best;
    current = id;
    paint(id);
    const wide = innerWidth > 1000;
    if (stage) {
      stage.show(id, dir);
      const i = STADIUMS.indexOf(s);
      if (view === 'hero') stage.setView(s.cam, wide ? { ox: 0.15, oy: 0.1, zoom: 1.16 } : { oy: 0.05 });
      else if (view === 'show') stage.setView(s.cam, wide ? { ox: 0.1, oy: 0.07 } : { oy: -0.1 });
      else if (view === 'story') stage.setView(s.story, wide ? { ox: i % 2 ? 0.23 : -0.23, zoom: 1.28 } : { oy: -0.24, zoom: 1.1 });
      else stage.setView(s.cam, { keepDrift: true, oy: 0.05 });
      stage.setCalm(view === 'gallery');
      const next = STADIUMS[i + 1];
      if (view !== 'hero' && next) stage.load(next.id).catch(() => {});
      if (view === 'hero') stage.load('baixada').catch(() => {});
    }
  }
  if (stage) {
    // na história, os andares se abrem no meio da rolagem e voltam a fechar
    let open = opened.has(id) && view === 'show' ? 1 : 0;
    if (view === 'story') {
      const r = best.getBoundingClientRect();
      const p = (mid - r.top) / r.height;
      open = reducedMotion ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (p - 0.08) / 0.84)) * Math.PI)) * 0.55;
    }
    stage.setExplode(open);
  }
}
let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { fitNames(); section = null; onScroll(); }, 120); });

/* ---------- modo 3D ---------- */
let returnFocus = null;
const frame = () => (innerWidth > 720 ? { ox: 0.07 } : { oy: -0.14 }); // deixa espaço para os controles
function openViewer(id) {
  if (!stage) return;
  returnFocus = document.activeElement;
  exploring = true;
  current = id;
  const s = byId[id], v = $('#viewer');
  document.body.classList.add('exploring');
  v.innerHTML = `
    <h2 class="v-title">${s.name}</h2>
    <button class="btn glass v-close" type="button" data-act="v-close">${icon.x}${t.close}</button>
    <div class="v-side panel glass" data-blur="9">
      <div><label for="v-range">${t.separate}</label><input id="v-range" type="range" min="0" max="100" value="${opened.has(id) ? 100 : 0}"></div>
      <div class="chips" role="group" aria-label="${t.layers}">${Object.keys(s.lift).map((l) => `<button class="btn btn-line" type="button" data-act="v-layer" data-l="${l}" aria-pressed="true"><span>${s.levels[lang][l]}</span></button>`).join('')}</div>
      <div class="chips"><button class="btn btn-line" type="button" data-act="v-spin" aria-pressed="${stage.spinning}"><span>${t.spin}</span></button><button class="btn btn-line" type="button" data-act="v-night" aria-pressed="false"><span>${t.night}</span></button></div>
    </div>
    <p class="v-hint">${t.hint}</p>
    <div class="v-views glass" role="group" aria-label="${t.views}">
      <button class="btn" type="button" data-act="v-view" data-v="all">${t.viewAll}</button>
      <button class="btn" type="button" data-act="v-view" data-v="top">${t.viewTop}</button>
      <button class="btn" type="button" data-act="v-view" data-v="pitch">${t.viewPitch}</button>
      <button class="btn btn-buy" type="button" data-act="buy" data-id="${id}">${t.buy}</button>
    </div>`;
  v.hidden = false;
  v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', `${s.name}, 3D`);
  initGlass(v);
  paint(id);
  stage.show(id);
  stage.setExploring(true);
  stage.setCalm(false);
  stage.setView(s.cam, frame());
  stage.setExplode(opened.has(id) ? 1 : 0);
  $('.v-close').focus({ preventScroll: true });
}
function closeViewer() {
  exploring = false;
  $('#viewer').hidden = true;
  document.body.classList.remove('exploring', 'night');
  Object.keys(byId[current].lift).forEach((l) => stage.setLayer(l, true));
  stage.setNight(false);
  stage.setExploring(false);
  section = null;
  onScroll();
  returnFocus?.focus?.({ preventScroll: true });
}
document.addEventListener('input', (e) => { if (e.target.id === 'v-range') stage.setExplode(e.target.value / 100); });
addEventListener('keydown', (e) => {
  if (!exploring || $('#order').open) return;
  if (e.key === 'Escape') return closeViewer();
  if (e.key === 'Tab') {
    const f = $$('button, input', $('#viewer')), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    return;
  }
  if (e.target.type === 'range') return;
  const k = { ArrowLeft: [-12, 0, 1], ArrowRight: [12, 0, 1], ArrowUp: [0, 6, 1], ArrowDown: [0, -6, 1], '+': [0, 0, 0.88], '=': [0, 0, 0.88], '-': [0, 0, 1.14] }[e.key];
  if (k) { e.preventDefault(); stage.nudge(...k); }
});

/* ---------- fotos ---------- */
const lb = $('#lightbox');
let lbId, lbI, lbFrom;
function drawPhoto() {
  const s = byId[lbId], [p, pt, en] = s.photos[lbI];
  const cap = lang === 'pt' ? pt : en;
  if (!lb.firstElementChild) {
    lb.innerHTML = `<img alt=""><div class="lb-bar"><button class="btn" data-act="lb-prev" type="button">${icon.l}</button><p aria-live="polite"></p><button class="btn" data-act="lb-next" type="button">${icon.r}</button><button class="btn" data-act="lb-close" type="button">${icon.x}</button></div>`;
  }
  $('[data-act=lb-prev]').setAttribute('aria-label', t.prev); $('[data-act=lb-next]').setAttribute('aria-label', t.next); $('[data-act=lb-close]').setAttribute('aria-label', t.close);
  $('img', lb).src = photo(lbId, p); $('img', lb).alt = `${s.name}. ${cap}`;
  $('p', lb).textContent = cap;
}
const movePhoto = (d) => { const n = byId[lbId].photos.length; lbI = (lbI + d + n) % n; drawPhoto(); };
lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') movePhoto(1); if (e.key === 'ArrowLeft') movePhoto(-1); });
lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
let sx = null;
lb.addEventListener('touchstart', (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
lb.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) movePhoto(dx < 0 ? 1 : -1); sx = null; });
lb.addEventListener('close', () => lbFrom?.focus?.({ preventScroll: true }));

/* ---------- comprar ---------- */
const od = $('#order');
const viaWa = /^\d{8,15}$/.test(CONFIG.whatsapp);
function openOrder(id) {
  od.innerHTML = `
  <form method="dialog">
    <div class="o-photo"><img alt=""><div class="o-price glass"></div></div>
    <div class="o-body">
      <div class="o-head"><h3 id="o-title">${t.order}</h3><button class="btn btn-line" type="submit" value="close" formnovalidate>${t.close}</button></div>
      <div class="two">
        <label class="field">${t.stadium}<select name="stadium">${STADIUMS.map((s) => `<option value="${s.id}" ${s.id === id ? 'selected' : ''}>${s.name}</option>`).join('')}</select></label>
        <label class="field">${t.qty}<input name="qty" type="number" min="1" max="99" value="1" inputmode="numeric"></label>
      </div>
      <label class="field">${t.name}<input name="name" autocomplete="name" maxlength="80"></label>
      <label class="field">${t.note}<input name="note" maxlength="300" placeholder="${t.notePh}"></label>
      <label class="field">${t.message}<textarea name="msg" rows="4" readonly></textarea></label>
      <button class="btn btn-buy" type="button" data-act="send">${viaWa ? t.sendWa : t.sendIg}</button>
      <small role="status">${viaWa ? '' : t.igHelp}</small>
    </div>
  </form>`;
  od.setAttribute('aria-labelledby', 'o-title');
  updateOrder();
  od.showModal();
}
function updateOrder() {
  const f = $('form', od).elements, s = byId[f.stadium.value];
  const qty = Math.min(99, Math.max(1, parseInt(f.qty.value, 10) || 1));
  $('.o-photo img', od).src = photo(s.id, 'wide');
  $('.o-price', od).textContent = money(s.id, qty);
  f.msg.value = t.orderText({ stadium: s.name, qty, price: money(s.id, qty), name: f.name.value.trim(), note: f.note.value.trim() });
}
od.addEventListener('input', updateOrder);
od.addEventListener('click', (e) => { if (e.target === od) od.close(); });
function send() {
  const area = $('form', od).elements.msg, status = $('small', od);
  if (viaWa) { open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(area.value)}`, '_blank', 'noopener'); return; }
  const ok = () => { status.textContent = t.copied; };
  const bad = () => { status.textContent = t.copyFail; area.focus(); area.select(); };
  // copia antes de abrir a outra aba, senão o navegador perde o foco e recusa
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(area.value).then(ok, bad); else bad();
  open(igUrl, '_blank', 'noopener');
}

/* ---------- cliques ---------- */
document.addEventListener('click', (e) => {
  // pela doca o salto é direto: quem viaja é o modelo, não a página
  const link = e.target.closest('[data-dock]');
  if (link) {
    e.preventDefault();
    const top = scrollY + $(`#${link.dataset.dock}`).getBoundingClientRect().top;
    scrollTo({ top, behavior: 'instant' });
    history.replaceState(null, '', link.hash);
    onScroll();
    return;
  }
  const b = e.target.closest('[data-act], [data-lang]');
  if (!b) return;
  if (b.dataset.lang) {
    if (b.dataset.lang === lang) return;
    const anchor = section?.dataset.id, view = section?.dataset.view, off = section?.getBoundingClientRect().top;
    lang = b.dataset.lang; store.set('lang', lang);
    renderPage();
    const el = $(`[data-view="${view}"][data-id="${anchor}"]`);
    if (el) scrollTo({ top: scrollY + el.getBoundingClientRect().top - off, behavior: 'instant' });
    return;
  }
  const id = b.dataset.id || current;
  const toggle = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); return on; };
  switch (b.dataset.act) {
    case 'open': {
      const on = toggle();
      on ? opened.add(id) : opened.delete(id);
      $('span', b).textContent = on ? t.putBack : t.takeApart;
      onScroll();
      break;
    }
    case 'explore': openViewer(id); break;
    case 'photo': lbId = id; lbI = +b.dataset.i; lbFrom = b; drawPhoto(); lb.showModal(); break;
    case 'lb-prev': movePhoto(-1); break;
    case 'lb-next': movePhoto(1); break;
    case 'lb-close': lb.close(); break;
    case 'buy': openOrder(id); break;
    case 'send': send(); break;
    case 'v-close': closeViewer(); break;
    case 'v-layer': stage.setLayer(b.dataset.l, toggle()); break;
    case 'v-spin': stage.setSpin(toggle()); break;
    case 'v-night': { const on = toggle(); document.body.classList.toggle('night', on); stage.setNight(on); break; }
    case 'v-view': {
      const s = byId[current];
      const v = { all: s.cam, top: { a: [0, 88], d: 62, t: [0, 0, 1] }, pitch: s.pitch }[b.dataset.v];
      stage.setView(v, frame());
      break;
    }
  }
});

/* ---------- início ---------- */
renderPage();
document.fonts?.ready.then(fitNames);
try {
  const { createStage } = await import('./stage.js?v=2');
  stage = createStage($('#stage'), STADIUMS, {
    reducedMotion,
    onState: ({ loading, failed }) => { $('#loading').hidden = !loading; if (failed) document.body.classList.add('no3d'); },
  });
  stage.bindDrag($('#viewer'), { zoom: () => true });
  const bind = () => $$('.hero, .show').forEach((el) => { if (!el.dataset.drag) { el.dataset.drag = 1; stage.bindDrag(el); } });
  bind();
  new MutationObserver(bind).observe($('#main'), { childList: true });
  section = null;
  onScroll();
  window.__stage = stage;
} catch (e) {
  console.warn('3D indisponível', e);
  document.body.classList.add('no3d');
}
