// Categorias e busca. Para um estádio novo, o país vem da cidade em data.js; os apelidos são opcionais.
export const GROUPS = [
  { id: 'br', pt: 'Brasil', en: 'Brazil', has: ['Brasil'] },
  { id: 'am', pt: 'Argentina e México', en: 'Argentina and Mexico', has: ['Argentina', 'México'] },
  { id: 'gb', pt: 'Inglaterra', en: 'England', has: ['Inglaterra'] },
  { id: 'es', pt: 'Espanha', en: 'Spain', has: ['Espanha'] },
  { id: 'it', pt: 'Itália', en: 'Italy', has: ['Itália'] },
  { id: 'de', pt: 'Alemanha', en: 'Germany', has: ['Alemanha'] },
  { id: 'fr', pt: 'França e Mônaco', en: 'France and Monaco', has: ['França', 'Mônaco'] },
  { id: 'ie', pt: 'Irlanda', en: 'Ireland', has: ['Irlanda'] },
];
const ALIAS = {
  baixada: 'tricolor imortal', olimpico: 'casarao azenha tricolor imortal', arena: 'tricolor imortal geral',
  beirario: 'inter colorado jose pinheiro borda gigante', maracana: 'mario filho fla flu', mineirao: 'magalhaes pinto raposa',
  morumbi: 'morumbis cicero pompeu toledo spfc tricolor', corinthians: 'itaquerao neo quimica timao', palmeiras: 'allianz parque nubank palestra verdao',
  vilabelmiro: 'urbano caldeira peixe', saojanuario: 'vascao', niltonsantos: 'engenhao fogao', bombonera: 'alberto armando', azteca: 'banorte',
  wembley: 'london', anfield: 'reds', oldtrafford: 'man utd', etihad: 'man city', emirates: 'gunners', stamfordbridge: 'blues', tottenham: 'spurs white hart lane',
  sanmames: 'athletic bilbao catedral', bernabeu: 'merengues', campnouclassico: 'barca spotify', campnou2028: 'barca spotify novo new', metropolitano: 'atleti wanda riyadh air',
  sansiro: 'giuseppe meazza internazionale ac milan', juventus: 'juve juventus stadium', maradona: 'san paolo diego armando', signaliduna: 'westfalenstadion bvb', allianzarena: 'munchen fcb',
  leipzig: 'zentralstadion rbl', parcdesprinces: 'psg', groupama: 'ol lyonnais', velodrome: 'om orange', louisii: 'luis louis 2',
  croke: 'gaa', aviva: 'lansdowne road rugby', dalymount: 'bohemians bohs', tallaght: 'rovers', tolka: 'shels',
};
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const country = (s) => s.pt.city.split(', ').pop();
export const groupOf = (s) => GROUPS.find((g) => g.has.includes(country(s))) || GROUPS[0];

const index = new Map();
function words(s) {
  if (!index.has(s)) {
    const name = norm(s.name), club = norm(`${s.pt.usedBy} ${s.en.usedBy}`);
    index.set(s, { name, club, all: `${name} ${club} ${norm(`${s.pt.city} ${s.en.city}`)} ${ALIAS[s.id] || ''} ${name.replace(/ /g, '')}`.split(' ') });
  }
  return index.get(s);
}
// distância de edição, para perdoar erro de digitação
function far(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
const near = (q, w) => { const max = q.length > 6 ? 2 : q.length > 3 ? 1 : 0; return max > 0 && q[0] === w[0] && Math.min(far(q, w), far(q, w.slice(0, q.length))) <= max; };

export function search(list, text, group = '') {
  const pool = group ? list.filter((s) => groupOf(s).id === group) : list;
  const q = norm(text), parts = q.split(' ').filter(Boolean);
  if (!parts.length) return pool;
  const by = (test) => pool.filter((s) => parts.every((p) => words(s).all.some((w) => test(p, w))));
  let hits = by((p, w) => w.startsWith(p));
  if (!hits.length) hits = by((p, w) => w.startsWith(p) || near(p, w));
  const rank = (s) => { const w = words(s); return w.name.startsWith(q) ? 0 : w.club.startsWith(q) ? 1 : ` ${w.name} ${w.club}`.includes(` ${q}`) ? 2 : 3; };
  return hits.map((s, i) => [rank(s), i, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}
