import { MARKETS, priceIn } from './config.js?v=8';
import { STADIUMS, UI } from './data.js?v=12';
import { GROUPS, groupOf, inBrazil, related, search } from './find.js?v=3';
import { initGlass } from './glass.js?v=4';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } } };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = Object.fromEntries(STADIUMS.map((s) => [s.id, s]));

let lang = store.get('lang') || (/^pt/i.test(navigator.language) ? 'pt' : 'en');
let t = UI[lang];
// onde a venda acontece: define moeda, preços e contato. A pessoa pode trocar no carrinho.
let market = new URLSearchParams(location.search).has('pais') || !MARKETS[store.get('market')] ? (inBrazil ? 'br' : 'eu') : store.get('market');
const shop = () => MARKETS[market];
let current = 'arena';
let section = null;
let stage = null;
let exploring = false;
let page = '';            // estádio aberto; vazio é a página inicial
let homeY = 0;            // onde a pessoa estava na lista
const find = { q: '', by: 'country', group: '' };   // filtro da página inicial
const menu = { q: '', by: 'country', group: '' };   // filtro do menu de busca
const opened = new Set(); // estádios que a pessoa deixou desmontados
let lit = false;          // refletores acesos: mostra a versão com LED e o stand
const choice = {};        // versão escolhida em cada estádio
const OPTIONS = ['plain', 'led', 'key'];
const SHOT = { plain: 'wide', led: 'led', key: 'key' }; // foto que representa cada versão
const VIEWS = { plain: ['wide', 'top', 'exp'], led: ['led', 'stand', 'led2'], key: ['key', 'key2'] }; // fotos que mostram cada versão na compra
const HOME = { bg: '#071634', glow: '#0f2c5e', night: '#071634', ink: '#ffffff', dark: true };
const HOME_DAY = { bg: '#a2c3e1', glow: '#a4c4e1', night: '#071634', ink: '#0b2350', dark: false };
let heroLit = false; // página inicial: dia, ou noite com os refletores acesos
function setHeroLight(on) {
  heroLit = on;
  $('.hero').classList.toggle('lit', on);
  $('[data-act=hero-light]').setAttribute('aria-pressed', on);
  if (document.body.classList.contains('at-home')) paint('');
}

const fmt = (n) => new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : 'en-IE', { style: 'currency', currency: shop().currency, maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
const priceOf = (id, opt) => priceIn(market, id, opt);
const pick = (id) => choice[id] || 'plain';
const sizeText = (s) => (lang === 'pt' ? s.size : s.size.replace(/,/g, '.'));
const photo = (id, name, small) => `assets/photos/${id}-${name}${small ? '-s' : ''}.webp?v=9`;
const viaWa = () => /^\d{8,15}$/.test(shop().whatsapp);
const igUrl = () => `https://ig.me/m/${shop().instagram}`;
const icon = {
  find: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="8.7" cy="8.7" r="5.7"/><path d="M13 13l4.5 4.5"/></svg>',
  x: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>',
  l: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg>',
  r: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 3.5L14 10l-6.5 6.5"/></svg>',
};

/* ---------- busca e categorias ---------- */
const groupName = (g) => g[lang];
const field = (box, state) => `<div class="find-field">${icon.find}<input type="search" data-find="${box}" value="${esc(state.q)}" placeholder="${t.findPh}" aria-label="${t.find}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></div>`;
const chips = (box, state) => [{ id: '', pt: UI.pt.every, en: UI.en.every }, ...GROUPS[state.by]].map((g) => `<button type="button" data-act="cat" data-box="${box}" data-g="${g.id}" aria-pressed="${state.group === g.id}">${groupName(g)} <span>${g.id ? STADIUMS.filter((s) => groupOf(s, state.by) === g).length : STADIUMS.length}</span></button>`).join('');
const cats = (box, state) => `<div class="by" role="group" aria-label="${t.groups}">${['country', 'league'].map((k) => `<button type="button" data-act="by" data-box="${box}" data-by="${k}" aria-pressed="${state.by === k}">${t.by[k]}</button>`).join('')}</div><div class="cats" role="group" aria-label="${t.groups}">${chips(box, state)}</div>`;
const card = (s) => `<a href="#${s.id}" data-go="${s.id}"><img src="${photo(s.id, 'wide', true)}" width="760" height="507" loading="lazy" decoding="async" alt=""><img class="lit" src="${photo(s.id, 'led', true)}" width="760" height="507" loading="lazy" decoding="async" alt="">
        <strong>${s.name}</strong><span>${s[lang].city}</span></a>`;
const row = (s) => `<a href="#${s.id}" data-go="${s.id}"><img src="assets/photos/${s.id}-thumb.webp?v=9" width="112" height="75" loading="lazy" decoding="async" alt=""><strong>${s.name}</strong><span>${s[lang].usedBy}</span></a>`;
const none = (state) => `<div class="none"><p>${t.none(esc(state.q.trim()))}</p><div>${state.group ? `<button class="btn btn-line" type="button" data-act="everywhere">${t.everywhere}</button>` : ''}<a class="btn btn-buy" href="${askUrl()}" target="_blank" rel="noopener">${t.askNew}</a></div></div>`;
// sem busca, a lista vem separada por país; com busca, vem do mais parecido para o menos
function results(state, item, cls) {
  const hits = search(STADIUMS, state.q, state.group, state.by);
  if (!hits.length) return none(state);
  if (state.q.trim()) return `<div class="${cls}">${hits.map(item).join('')}</div>`;
  return GROUPS[state.by].filter((g) => hits.some((s) => groupOf(s, state.by) === g)).map((g) => `<section class="group"><h3>${groupName(g)}</h3><div class="${cls}">${hits.filter((s) => groupOf(s, state.by) === g).map(item).join('')}</div></section>`).join('');
}
const boxes = { home: { state: find, item: card, cls: 'all-grid', root: () => $('#estadios') }, menu: { state: menu, item: row, cls: 'rows', root: () => $('#finder') } };
function refresh(box) {
  const { state, item, cls, root } = boxes[box], el = root();
  $('.results', el).innerHTML = results(state, item, cls);
  $$('.cats button', el).forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === state.group));
  const n = search(STADIUMS, state.q, state.group, state.by).length;
  $('.count', el).textContent = t.found(n);
  if (box === 'menu') $('.results', el).scrollTop = 0;
  else {
    // com a barra presa no topo, a lista filtrada volta para o começo
    const bar = $('.find', el), gap = $('.results', el).getBoundingClientRect().top - parseFloat(getComputedStyle(bar).top) - bar.offsetHeight - 50;
    if (gap < 0) scrollTo({ top: scrollY + gap, behavior: 'instant' });
  }
}
const fd = $('#finder');
function openFinder(by = menu.by) {
  Object.assign(menu, { q: '', group: '', by });
  fd.innerHTML = `<div class="f-head"><h2 id="f-title">${t.find}</h2><button class="btn btn-line" type="button" data-act="f-close">${t.close}</button></div>${field('menu', menu)}${cats('menu', menu)}<p class="count" role="status"></p><div class="results"></div>`;
  refresh('menu');
  fd.showModal();
  $('input', fd).focus();
}
fd.addEventListener('click', (e) => { if (e.target === fd) fd.close(); });
document.addEventListener('input', (e) => { const box = e.target.dataset?.find; if (box) { boxes[box].state.q = e.target.value; refresh(box); } });
document.addEventListener('keydown', (e) => {
  const box = e.target.dataset?.find, inRows = e.target.closest?.('.rows a');
  if (box && e.key === 'Enter') { e.preventDefault(); if (boxes[box].state.q.trim()) $('.results a[data-go]', boxes[box].root())?.click(); return; }
  if (box === 'menu' && e.key === 'ArrowDown') { e.preventDefault(); $('.rows a', fd)?.focus(); return; }
  if (inRows && /^Arrow(Up|Down)$/.test(e.key)) {
    e.preventDefault();
    const all = $$('.rows a', fd), i = all.indexOf(inRows) + (e.key === 'ArrowDown' ? 1 : -1);
    (all[i] || (i < 0 ? $('input', fd) : inRows)).focus();
  }
  if (e.key === '/' && !e.target.closest?.('input, textarea, select') && !$('dialog[open]') && !exploring) { e.preventDefault(); openFinder(); }
});

/* ---------- conteúdo ---------- */
const leadNote = () => `<p class="lead">${t.lead(...shop().leadDays)} <a href="${askUrl()}" target="_blank" rel="noopener">${t.ask}</a></p>`;
const askUrl = () => (viaWa() ? `https://wa.me/${shop().whatsapp}?text=${encodeURIComponent(t.askText)}` : igUrl());
const versions = (id, group) => `<fieldset class="versions"><legend>${t.option}</legend>${OPTIONS.map((o) => `
  <label><input type="radio" name="${group}" value="${o}" data-version="${id}" ${pick(id) === o ? 'checked' : ''}>
    <span class="v-name">${t[o]}</span><span class="v-price">${fmt(priceOf(id, o))}</span>
    <span class="v-text">${{ plain: t.plainText, led: t.ledText(byId[id].led.n), key: t.keyText }[o]}</span></label>`).join('')}</fieldset>`;

// foto da versão escolhida, dentro do painel de compra
const caption = (id, name) => byId[id].photos.find(([n]) => n === name)[lang === 'pt' ? 1 : 2];
const thumbs = (id, opt) => VIEWS[opt].map((n, i) => `<button type="button" data-act="pv" data-id="${id}" data-n="${n}" aria-pressed="${i === 0}" aria-label="${esc(caption(id, n))}"><img src="${photo(id, n, true)}" width="760" height="507" loading="lazy" decoding="async" alt=""></button>`).join('');
const preview = (id) => {
  const o = pick(id), n = VIEWS[o][0];
  return `<div class="pv" data-pv="${id}"><div class="pv-main"><img src="${photo(id, n)}" width="1296" height="864" loading="lazy" decoding="async" alt="${esc(caption(id, n))}"><p class="pv-tag" aria-live="polite">${t[o]}</p></div><div class="pv-thumbs">${thumbs(id, o)}</div></div>`;
};
const about = (id) => (pick(id) === 'key' ? t.keyText : `${sizeText(byId[id])}. ${byId[id][lang].parts}.`);
function showView(id, name) {
  const box = $(`[data-pv="${id}"]`), main = $('.pv-main', box);
  $$('.pv-thumbs button', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.n === name));
  const img = new Image();
  img.alt = caption(id, name);
  img.src = photo(id, name);
  main.dataset.want = name;
  img.decode().catch(() => {}).then(() => {
    if (main.dataset.want !== name) return;
    const old = $$('img', main);
    img.className = 'in';
    old[old.length - 1].after(img);
    setTimeout(() => old.forEach((o) => o.remove()), reducedMotion ? 0 : 380);
  });
}
function showVersion(id, opt) {
  const box = $(`[data-pv="${id}"]`);
  $('.pv-tag', box).textContent = t[opt];
  $('.pv-thumbs', box).innerHTML = thumbs(id, opt);
  $(`#${id} .buy-name p`).textContent = about(id);
  showView(id, VIEWS[opt][0]);
  // no celular a foto pode estar acima da tela: traz de volta
  if (!od.open && box.getBoundingClientRect().top < 60) box.scrollIntoView({ block: 'start' });
}

function chapter(s) {
  const c = s[lang];
  return `
  <section class="stadium ${STADIUMS.indexOf(s) % 2 ? 'alt' : ''}" id="${s.id}" ${s.dark ? `data-dark="${s.id}"` : ''} aria-labelledby="${s.id}-name">
    <div class="show" data-view="show" data-id="${s.id}" style="--still:url(../photos/${s.id}-wide.webp)">
      <a class="back" href="#estadios" data-go="estadios">${icon.l}${t.allTitle}</a>
      <h2 class="name" id="${s.id}-name" tabindex="-1"><span>${s.name}</span></h2>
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
          <button class="btn" type="button" data-act="light" data-id="${s.id}" aria-pressed="${lit}"><span>${t.lights}</span></button>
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
    <div class="buy panel glass" data-view="buy" data-id="${s.id}" data-blur="9">
      ${preview(s.id)}
      <div class="buy-side">
        <div class="buy-name"><strong>${s.name}</strong><p>${about(s.id)}</p></div>
        ${versions(s.id, `v-${s.id}`)}
        <button class="btn btn-buy" type="button" data-act="add" data-id="${s.id}">${t.add}</button>
        ${leadNote()}
      </div>
    </div>
    ${more(s)}
  </section>`;
}
// no fim da página, os outros do mesmo país
function more(s) {
  const { name, list } = related(STADIUMS, s);
  return `<div class="more" data-view="more" data-id="${s.id}"><div class="more-head"><h3>${t.moreFrom(groupName(name))}</h3><a class="btn btn-line" href="#estadios" data-go="estadios">${t.seeAll}</a></div>
    <div class="all-grid">${list.filter((x) => x !== s).map(card).join('')}</div></div>`;
}

const lowest = (opt) => Math.min(...STADIUMS.map((s) => priceOf(s.id, opt)));
function home() {
  const way = (o, img) => `
    <article class="way way-${o}"><img src="${img}" loading="lazy" decoding="async" alt="">
      <div class="way-text"><h3>${t[o]}</h3><p>${t.ways[o]}</p>${lowest(o) ? `<span>${t.from} ${fmt(lowest(o))}</span>` : ''}</div></article>`;
  return `
  <section class="hero ${heroLit ? 'lit' : ''}" id="inicio" data-view="home" data-id="">
    <div class="hero-art" aria-hidden="true">${['off', 'on'].map((k) => `<picture class="art-${k}"><source media="(max-width: 720px)" srcset="assets/photos/home-tall-${k}.webp?v=9"><img src="assets/photos/home-wide-${k}.webp?v=9" alt="" ${k === 'off' ? 'fetchpriority="high"' : ''}></picture>`).join('')}</div>
    <h1>${t.heroTitle}</h1>
    <div class="hero-foot">
      <p>${t.heroText}</p>
      <div><a class="btn btn-buy" href="#estadios">${t.heroGo}</a><button class="btn glass" type="button" data-act="hero-light" aria-pressed="${heroLit}"><span>${t.lights}</span></button></div>
    </div>
  </section>
  <section class="all" id="estadios" data-view="home" data-id="">
    <h2>${t.allTitle}</h2><p>${t.allText}</p>
    <div class="find glass" data-blur="10">${field('home', find)}${cats('home', find)}</div>
    <p class="count" role="status">${t.found(search(STADIUMS, find.q, find.group, find.by).length)}</p>
    <div class="results">${results(find, card, 'all-grid')}</div>
    <a class="next" href="${askUrl()}" target="_blank" rel="noopener"><strong>${t.nextTitle}</strong><span>${t.nextText}</span></a>
  </section>
  <section class="ways" data-view="home" data-id="">
    <h2>${t.waysTitle}</h2>
    <div class="ways-grid">
      ${way('plain', photo('maracana', 'wide'))}${way('led', photo('olimpico', 'led'))}${way('key', 'assets/photos/home-keys.webp?v=9')}
    </div>
  </section>`;
}

function renderPage() {
  t = UI[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('#main').innerHTML = `
  <div id="home" ${page ? 'hidden' : ''}>${home()}</div>
  <div id="page">${page ? chapter(byId[page]) : ''}</div>
  <footer class="end">
    <div><h2>${t.footTitle}</h2><div class="end-row"><p>${t.footText}</p><a class="btn btn-buy" href="${igUrl()}" target="_blank" rel="noopener">${t.footCta}</a></div></div>
    <small>${t.legal}</small>
  </footer>`;
  $('.find-btn').setAttribute('aria-label', t.find);
  $('.find-btn span').textContent = t.findShort;
  $('.top [data-act=leagues]').textContent = t.leagues;
  drawDock();
  $('[data-act=cart] .cart-label').textContent = t.cart;
  countCart();
  $('#loading').textContent = t.loading;
  fitNames();
  initGlass();
  section = null;
  onScroll();
}

// a doca leva aos estádios do mesmo país
function drawDock() {
  const dock = $('#dock');
  dock.hidden = !page;
  document.title = page ? `${byId[page].name} | YAMA Stadiums` : t.title;
  if (!page) return;
  const { name, list } = related(STADIUMS, byId[page]);
  dock.setAttribute('aria-label', groupName(name));
  dock.innerHTML = `<button class="btn dock-find" type="button" data-act="find" aria-label="${t.find}">${icon.find}</button><div class="dock-row">${list.map((s) => `<a href="#${s.id}" data-dock="${s.id}" data-go="${s.id}" title="${s.name}"><img src="assets/photos/${s.id}-thumb.webp?v=9" width="112" height="75" alt="${s.name}"></a>`).join('')}</div>`
    + `<button class="btn btn-buy" type="button" data-act="buy" data-id="">${t.buy}</button>`;
}
// cada estádio é uma página: o endereço diz qual está aberta
function go(to, push = true, y = null) {
  const id = byId[to] ? to : '';
  if (push) history.pushState(null, '', `#${to || 'inicio'}`);
  if (fd.open) fd.close();
  if (id !== page) {
    if (!page) homeY = scrollY;
    page = id;
    $('#home').hidden = !!id;
    $('#page').innerHTML = id ? chapter(byId[id]) : '';
    drawDock();
    initGlass();
    if (id) fitNames();
  }
  const top = y ?? (to === 'estadios' ? scrollY + $('#estadios').getBoundingClientRect().top : 0);
  scrollTo({ top, behavior: 'instant' });
  section = null;
  onScroll();
  if (id) $(`#${id}-name`).focus({ preventScroll: true });
}
history.scrollRestoration = 'manual';
addEventListener('popstate', () => { if (exploring) closeViewer(); $$('dialog[open]').forEach((d) => d.close()); const to = location.hash.slice(1); go(to, false, byId[to] || !page ? null : homeY); });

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
  const s = byId[id] || (heroLit ? HOME : HOME_DAY), st = document.body.style;
  st.setProperty('--night', s.night); st.setProperty('--bg', s.bg); st.setProperty('--glow', s.glow); st.setProperty('--ink', s.ink);
  if (s.dark) document.body.dataset.dark = id || 'home'; else delete document.body.dataset.dark;
  document.body.classList.toggle('at-home', !id);
  $('meta[name=theme-color]').content = s.bg;
  $$('[data-dock]').forEach((a) => (a.dataset.dock === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  // com muitos estádios a doca rola: mantém o atual à vista
  const now = $('[data-dock][aria-current]'), strip = $('.dock-row');
  if (now) strip.scrollTo({ left: now.offsetLeft - (strip.clientWidth - now.offsetWidth) / 2, behavior: reducedMotion ? 'auto' : 'smooth' });
}

let sections = [];
const views = () => $$('[data-view]').filter((el) => !el.closest('[hidden]'));
function onScroll() {
  if (exploring) return;
  sections = views();
  const mid = innerHeight * 0.5;
  let best = sections[0];
  for (const el of sections) if (el.getBoundingClientRect().top <= mid) best = el;
  const { view, id } = best.dataset;
  const s = byId[id];
  const changed = best !== section;
  if (!s) { // página inicial
    if (changed) {
      section = best;
      paint('');
      stage?.hide(-1);
      stage?.setCalm(true);
    }
    return;
  }
  if (changed) {
    const dir = section && best.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    section = best;
    current = id;
    paint(id);
    const wide = innerWidth > 1000;
    if (stage) {
      // na compra, quem mostra a versão escolhida é a foto do painel: o modelo sai do fundo
      if (view === 'buy' || view === 'more') stage.hide(dir); else stage.show(id, dir);
      const i = STADIUMS.indexOf(s);
      if (view === 'show') stage.setView(s.cam, wide ? { ox: 0.1, oy: 0.07 } : { oy: -0.1 });
      else if (view === 'story') stage.setView(s.story, wide ? { ox: i % 2 ? 0.23 : -0.23, zoom: 1.28 } : { oy: -0.24, zoom: 1.1 });
      else stage.setView(s.cam, { keepDrift: true, oy: 0.05 });
      stage.setCalm(view === 'gallery' || view === 'more');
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
  if (!stage || !byId[id]) return;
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
      <div class="chips" role="group" aria-label="${t.layers}">${Object.keys(s.lift).map((l) => `<button class="btn btn-line" type="button" data-act="v-layer" data-l="${l}" aria-pressed="${l !== 'lid'}"><span>${s.levels[lang][l]}</span></button>`).join('')}</div>
      <div class="chips"><button class="btn btn-line" type="button" data-act="v-spin" aria-pressed="${stage.spinning}"><span>${t.spin}</span></button><button class="btn btn-line" type="button" data-act="light" aria-pressed="${lit}"><span>${t.lights}</span></button></div>
    </div>
    <p class="v-hint">${t.hint}</p>
    <div class="v-views glass" role="group" aria-label="${t.views}">
      <button class="btn" type="button" data-act="v-view" data-v="all">${t.viewAll}</button>
      <button class="btn" type="button" data-act="v-view" data-v="top">${t.viewTop}</button>
      <button class="btn" type="button" data-act="v-view" data-v="pitch">${t.viewPitch}</button>
      <button class="btn" type="button" data-act="v-view" data-v="stand">${t.viewStand}</button>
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
  document.body.classList.remove('exploring');
  Object.keys(byId[current].lift).forEach((l) => stage.setLayer(l, l !== 'lid'));
  stage.setExploring(false);
  section = null;
  onScroll();
  returnFocus?.focus?.({ preventScroll: true });
}
document.addEventListener('input', (e) => { if (e.target.id === 'v-range') stage.setExplode(e.target.value / 100); });
addEventListener('keydown', (e) => {
  if (!exploring || od.open || cd.open) return;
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

/* ---------- refletores ---------- */
function setLit(on) {
  lit = on;
  document.body.classList.toggle('night', on);
  $$('[data-act=light]').forEach((b) => b.setAttribute('aria-pressed', on));
  stage?.setNight(on);
}
// escolher a versão com LED acende o estádio
function setVersion(id, opt) {
  choice[id] = opt;
  $$(`[data-version="${id}"]`).forEach((r) => { r.checked = r.value === opt; });
  setLit(opt === 'led');
  showVersion(id, opt);
}
document.addEventListener('change', (e) => { if (e.target.dataset.version) { setVersion(e.target.dataset.version, e.target.value); if (od.open) updateOrder(); } });

/* ---------- escolher ---------- */
const od = $('#order');
function openOrder(id) {
  od.innerHTML = `
  <form method="dialog">
    <div class="o-photo"><img alt=""></div>
    <div class="o-body">
      <div class="o-head"><h3 id="o-title">${t.choose}</h3><button class="btn btn-line" type="submit" value="close" formnovalidate>${t.close}</button></div>
      <label class="field">${t.stadium}<select name="stadium">${GROUPS.country.map((g) => `<optgroup label="${groupName(g)}">${STADIUMS.filter((s) => groupOf(s) === g).map((s) => `<option value="${s.id}" ${s.id === id ? 'selected' : ''}>${s.name}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div class="o-versions"></div>
      <label class="field o-qty">${t.qty}<input name="qty" type="number" min="1" max="99" value="1" inputmode="numeric"></label>
      <button class="btn btn-buy" type="button" data-act="add-order">${t.add}</button>
      ${leadNote()}
    </div>
  </form>`;
  od.setAttribute('aria-labelledby', 'o-title');
  updateOrder(true);
  od.showModal();
}
function updateOrder(redraw) {
  const id = $('form', od).elements.stadium.value;
  if (redraw) $('.o-versions', od).innerHTML = versions(id, 'o-version');
  $('.o-photo img', od).src = photo(id, SHOT[pick(id)]);
}
od.addEventListener('change', (e) => { if (e.target.name === 'stadium') updateOrder(true); });
od.addEventListener('submit', (e) => { if (e.submitter?.value !== 'close') e.preventDefault(); });
od.addEventListener('click', (e) => {
  if (e.target === od) od.close();
  if (e.target.closest('[data-act=add-order]')) {
    const f = $('form', od).elements, id = f.stadium.value;
    addToCart(id, pick(id), Math.min(99, Math.max(1, parseInt(f.qty.value, 10) || 1)));
  }
});

/* ---------- carrinho ---------- */
const cd = $('#cart');
let cart = [];
try { cart = JSON.parse(store.get('cart') || '[]').filter((i) => byId[i.id] && OPTIONS.includes(i.option) && i.qty >= 1 && i.qty <= 99); } catch { cart = []; }
let buyer = { name: '', note: '' };
const payOn = () => !!shop().stripe.endpoint && cart.length > 0 && cart.every((i) => priceOf(i.id, i.option) > 0);
const total = () => cart.reduce((n, i) => n + priceOf(i.id, i.option) * i.qty, 0);
function countCart() {
  const n = cart.reduce((a, i) => a + i.qty, 0), b = $('.top [data-act=cart]');
  $('.cart-count', b).textContent = n;
  $('.cart-count', b).hidden = !n;
  b.setAttribute('aria-label', `${t.cart}: ${n}`);
}
function saveCart() { store.set('cart', JSON.stringify(cart)); countCart(); }
function addToCart(id, option, qty = 1) {
  const same = cart.find((i) => i.id === id && i.option === option);
  if (same) same.qty = Math.min(99, same.qty + qty); else cart.push({ id, option, qty });
  saveCart();
  if (od.open) od.close();
  openCart();
}
function changeQty(i, d) {
  const item = cart[i];
  if (!item) return;
  item.qty = Math.min(99, item.qty + d);
  if (d === 0 || item.qty < 1) cart.splice(i, 1);
  saveCart();
  drawCart();
  ($(`[data-act=qty][data-i="${i}"][data-d="${d}"]`, cd) || $('[data-act=cart-close]', cd)).focus();
}
const orderMessage = () => t.orderText({ lines: cart.map((i) => `${i.qty}x ${byId[i.id].name}, ${t[i.option].toLowerCase().replace('led', 'LED')}: ${fmt(priceOf(i.id, i.option) * i.qty)}`), total: fmt(total()), place: t.markets[market].replace(/ \(.*/, ''), name: buyer.name.trim(), note: buyer.note.trim() });
function drawCart(notice = '') {
  const send = `<button class="btn ${payOn() ? 'btn-line' : 'btn-buy'}" type="button" data-act="send">${viaWa() ? t.sendWa : t.sendIg}</button>`;
  cd.innerHTML = `
  <div class="c-head"><h3 id="c-title">${t.cart}</h3><button class="btn btn-line" type="button" data-act="cart-close">${t.close}</button></div>
  ${notice ? `<p class="c-notice" role="status">${notice}</p>` : ''}
  ${!cart.length ? (notice ? '' : `<p class="c-empty">${t.empty}</p>`) + `<button class="btn btn-buy" type="button" data-act="cart-browse">${t.emptyGo}</button>` : `
  <ul class="c-list">${cart.map((i, k) => `
    <li><img src="${photo(i.id, SHOT[i.option], true)}" alt="" width="104" height="69">
      <div><strong>${byId[i.id].name}</strong><span>${t[i.option]}</span></div>
      <b>${fmt(priceOf(i.id, i.option) * i.qty)}</b>
      <div class="c-qty" role="group" aria-label="${t.qty}: ${byId[i.id].name}, ${t[i.option]}">
        <button type="button" data-act="qty" data-i="${k}" data-d="-1" aria-label="${t.less}">−</button><output>${i.qty}</output><button type="button" data-act="qty" data-i="${k}" data-d="1" aria-label="${t.more}">+</button>
      </div>
      <button class="c-remove" type="button" data-act="qty" data-i="${k}" data-d="0" aria-label="${t.remove}: ${byId[i.id].name}, ${t[i.option]}">${t.remove}</button></li>`).join('')}</ul>
  <div class="c-place"><span>${t.delivery}</span><div class="by" role="group" aria-label="${t.delivery}">${['br', 'eu'].map((m) => `<button type="button" data-act="market" data-m="${m}" aria-pressed="${market === m}">${t.markets[m]}</button>`).join('')}</div></div>
  <div class="c-total"><span>${t.total}</span><b>${fmt(total())}</b></div>
  <div class="c-lead">${leadNote()}</div>
  <label class="field">${t.name}<input name="name" autocomplete="name" maxlength="80" value="${esc(buyer.name)}"></label>
  <label class="field">${t.note}<input name="note" maxlength="300" placeholder="${t.notePh}" value="${esc(buyer.note)}"></label>
  ${payOn() ? `<button class="btn btn-buy" type="button" data-act="pay">${t.pay}</button>` : ''}
  ${send}
  <small role="status">${viaWa() ? '' : t.igHelp}</small>
  <details><summary>${t.message}</summary><textarea class="c-msg" rows="6" readonly aria-label="${t.message}"></textarea></details>`}`;
  cd.setAttribute('aria-labelledby', 'c-title');
  if (cart.length) $('.c-msg', cd).value = orderMessage();
}
function openCart(notice) { drawCart(notice); if (!cd.open) cd.showModal(); }
cd.addEventListener('input', (e) => { if (e.target.name in buyer) { buyer[e.target.name] = e.target.value; $('.c-msg', cd).value = orderMessage(); } });
cd.addEventListener('click', (e) => {
  if (e.target === cd) cd.close();
  if (e.target.closest('[data-act=cart-browse]')) { cd.close(); if (exploring) closeViewer(); go('estadios'); }
});
function send() {
  const text = orderMessage(), status = $('small', cd);
  if (viaWa()) { open(`https://wa.me/${shop().whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); return; }
  const ok = () => { status.textContent = t.copied; };
  const bad = () => { status.textContent = t.copyFail; $('details', cd).open = true; $('.c-msg', cd).select(); };
  // copia antes de abrir a outra aba, senão o navegador perde o foco e recusa
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(ok, bad); else bad();
  open(igUrl(), '_blank', 'noopener');
}
// O endereço do Stripe vem do servidor em stripe/worker.js
async function pay(btn) {
  btn.disabled = true; btn.textContent = t.paying;
  try {
    const res = await fetch(shop().stripe.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, market, items: cart, ...buyer }) });
    const { url } = await res.json();
    if (!res.ok || !url?.startsWith('https://')) throw new Error('checkout');
    location.href = url;
  } catch {
    btn.disabled = false; btn.textContent = t.pay;
    $('small', cd).textContent = t.payFail;
  }
}

/* ---------- cliques ---------- */
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-go], a[href="#inicio"], a[href="#estadios"]');
  if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    e.preventDefault();
    go(link.dataset.go || link.hash.slice(1));
    return;
  }
  const b = e.target.closest('[data-act], [data-lang]');
  if (!b) return;
  if (b.dataset.lang) {
    if (b.dataset.lang === lang) return;
    const at = views().indexOf(section), off = section?.getBoundingClientRect().top;
    lang = b.dataset.lang; store.set('lang', lang);
    renderPage();
    const el = views()[at];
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
    case 'pv': showView(id, b.dataset.n); break;
    case 'send': send(); break;
    case 'v-close': closeViewer(); break;
    case 'v-layer': stage.setLayer(b.dataset.l, toggle()); break;
    case 'v-spin': stage.setSpin(toggle()); break;
    case 'hero-light': setHeroLight(!heroLit); break;
    case 'light': setLit(!lit); break;
    case 'add': addToCart(id, pick(id)); break;
    case 'find': openFinder('country'); break;
    case 'f-close': fd.close(); break;
    case 'leagues': openFinder('league'); break;
    case 'by': {
      const { state, root } = boxes[b.dataset.box];
      Object.assign(state, { by: b.dataset.by, group: '' });
      $$('.by button', root()).forEach((x) => x.setAttribute('aria-pressed', x === b));
      const strip = $('.cats', root());
      strip.innerHTML = chips(b.dataset.box, state);
      strip.scrollLeft = 0;
      refresh(b.dataset.box);
      break;
    }
    case 'cat': { const box = b.dataset.box; boxes[box].state.group = b.dataset.g; refresh(box); break; }
    case 'everywhere': { const box = b.closest('dialog') ? 'menu' : 'home'; boxes[box].state.group = ''; refresh(box); break; }
    case 'market': {
      market = b.dataset.m; store.set('market', market);
      const y = scrollY;
      renderPage(); scrollTo({ top: y, behavior: 'instant' });
      drawCart(); $(`[data-m=${market}]`, cd).focus();
      break;
    }
    case 'cart': openCart(); break;
    case 'cart-close': cd.close(); break;
    case 'qty': changeQty(+b.dataset.i, +b.dataset.d); break;
    case 'pay': pay(b); break;
    case 'v-view': {
      const s = byId[current];
      const v = { all: s.cam, top: { a: [0, 88], d: 62, t: [0, 0, 1] }, pitch: s.pitch, stand: s.stand }[b.dataset.v];
      if (b.dataset.v === 'stand') setLit(true);
      stage.setView(v, frame());
      break;
    }
  }
});

/* ---------- início ---------- */
page = byId[location.hash.slice(1)] ? location.hash.slice(1) : '';
if (page) current = page;
renderPage();
if (location.hash === '#estadios') go('estadios', false);
// os refletores da abertura se acendem quando a foto termina de carregar
{
  const on = $('.art-on img');
  let touched = false;
  $('#main').addEventListener('click', (e) => { if (e.target.closest('[data-act=hero-light]')) touched = true; }, true);
  const light = () => setTimeout(() => { if (!touched && !heroLit) setHeroLight(true); }, reducedMotion ? 0 : 1800);
  on.complete ? light() : on.addEventListener('load', light, { once: true });
}
{ // volta do Stripe
  const back = new URLSearchParams(location.search).get('pedido');
  if (back) history.replaceState(null, '', location.pathname + location.hash);
  if (back === 'ok') { cart = []; saveCart(); openCart(t.paid); }
  if (back === 'cancelado') openCart(t.canceled);
}
document.fonts?.ready.then(fitNames);
try {
  const { createStage } = await import('./stage.js?v=9');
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
  stage.setNight(lit);
  window.__stage = stage;
} catch (e) {
  console.warn('3D indisponível', e);
  document.body.classList.add('no3d');
}
