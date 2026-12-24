// Liquid glass: um filtro SVG por elemento curva o que está atrás perto da borda.
// Funciona em navegadores Chromium. Nos outros, o CSS usa um vidro fosco.
const NS = 'http://www.w3.org/2000/svg';
const chromium = !!window.chrome && CSS.supports('backdrop-filter', 'url(#a)') && !/firefox/i.test(navigator.userAgent);
const reduced = matchMedia('(prefers-reduced-transparency: reduce)').matches;
export const lensOn = chromium && !reduced;

let defs, n = 0;
const state = new WeakMap();

function map(w, h, r, bezel) {
  // metade da resolução basta: o mapa é suave
  const s = 0.5, cw = Math.max(2, Math.round(w * s)), ch = Math.max(2, Math.round(h * s));
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const x = c.getContext('2d'), img = x.createImageData(cw, ch), d = img.data;
  const hw = w / 2, hh = h / 2;
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const px = (i + 0.5) / s - hw, py = (j + 0.5) / s - hh;
    const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
    const dist = r - len - Math.min(Math.max(qx, qy), 0); // distância até a borda
    let nx, ny;
    if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
    else if (qx > qy) { nx = Math.sign(px); ny = 0; } else { nx = 0; ny = Math.sign(py); }
    const t = Math.max(0, 1 - Math.max(dist, 0) / bezel);
    const m = 1 - Math.sqrt(Math.max(0, 1 - t * t)); // perfil de lente arredondada
    const k = (j * cw + i) * 4;
    d[k] = 128 - nx * m * 127; d[k + 1] = 128 - ny * m * 127; d[k + 2] = 128; d[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c.toDataURL();
}

function el(name, attrs, parent) {
  const e = document.createElementNS(NS, name);
  for (const a in attrs) e.setAttribute(a, attrs[a]);
  parent?.append(e);
  return e;
}

function build(node) {
  const w = node.offsetWidth, h = node.offsetHeight;
  if (w < 8 || h < 8) return;
  let st = state.get(node);
  if (st && st.w === w && st.h === h) return;
  const r = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, w / 2, h / 2);
  const bezel = Math.min(28, h * 0.42);
  const blur = node.dataset.blur || 2;
  if (!st) { st = { id: `lens${++n}` }; state.set(node, st); st.f = el('filter', { id: st.id, 'color-interpolation-filters': 'sRGB', filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse' }, defs); }
  st.w = w; st.h = h;
  const box = { x: 0, y: 0, width: w, height: h };
  for (const a in box) st.f.setAttribute(a, box[a]);
  st.f.replaceChildren();
  el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: blur, result: 'b' }, st.f);
  el('feImage', { ...box, href: map(w, h, r, bezel), preserveAspectRatio: 'none', result: 'm' }, st.f);
  el('feDisplacementMap', { in: 'b', in2: 'm', scale: Math.min(90, bezel * 3), xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, st.f);
  el('feColorMatrix', { in: 'd', type: 'saturate', values: 1.35 }, st.f);
  node.style.backdropFilter = `url(#${st.id})`;
}

export function initGlass(root = document) {
  if (lensOn) {
    if (!defs) {
      const svg = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, document.body);
      defs = el('defs', {}, svg);
    }
    const ro = new ResizeObserver((es) => es.forEach((e) => build(e.target)));
    root.querySelectorAll('.glass').forEach((g) => ro.observe(g));
  }
}

// o brilho da borda acompanha o ponteiro
let px = 0, py = 0, queued = false;
addEventListener('pointermove', (e) => {
  px = e.clientX; py = e.clientY;
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const a = Math.atan2(py - innerHeight / 2, px - innerWidth / 2) * 180 / Math.PI + 90;
    document.documentElement.style.setProperty('--shine', `${a.toFixed(1)}deg`);
  });
}, { passive: true });
