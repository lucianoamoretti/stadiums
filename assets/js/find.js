// Categorias (país e liga), ordem pela região de quem visita e busca.
// Para um estádio novo: o país vem da cidade em data.js; a liga é a do país, a não ser que esteja em SPECIAL.
const COUNTRIES = [
  { id: 'gb', pt: 'Inglaterra', en: 'England', has: ['Inglaterra'] },
  { id: 'es', pt: 'Espanha', en: 'Spain', has: ['Espanha'] },
  { id: 'it', pt: 'Itália', en: 'Italy', has: ['Itália'] },
  { id: 'de', pt: 'Alemanha', en: 'Germany', has: ['Alemanha'] },
  { id: 'fr', pt: 'França e Mônaco', en: 'France and Monaco', has: ['França', 'Mônaco'] },
  { id: 'br', pt: 'Brasil', en: 'Brazil', has: ['Brasil'] },
  { id: 'ar', pt: 'Argentina', en: 'Argentina', has: ['Argentina'] },
  { id: 'mx', pt: 'México', en: 'Mexico', has: ['México'] },
  { id: 'ie', pt: 'Irlanda', en: 'Ireland', has: ['Irlanda'] },
];
const LEAGUES = [
  { id: 'gb', pt: 'Premier League', en: 'Premier League' },
  { id: 'es', pt: 'La Liga', en: 'La Liga' },
  { id: 'it', pt: 'Serie A (Itália)', en: 'Serie A (Italy)' },
  { id: 'de', pt: 'Bundesliga', en: 'Bundesliga' },
  { id: 'fr', pt: 'Ligue 1', en: 'Ligue 1' },
  { id: 'br', pt: 'Brasileirão', en: 'Brasileirão' }, // Séries A e B
  { id: 'ar', pt: 'Liga Argentina', en: 'Argentine league' },
  { id: 'mx', pt: 'Liga MX', en: 'Liga MX' },
  { id: 'ie', pt: 'Liga da Irlanda', en: 'League of Ireland' },
  { id: 'national', pt: 'Seleções e GAA', en: 'National teams and GAA' },
  { id: 'past', pt: 'Históricos', en: 'Historic' },
];
const SPECIAL = { wembley: 'national', aviva: 'national', croke: 'national', baixada: 'past', olimpico: 'past' };

/* ---------- região de quem visita ---------- */
// Usa só o fuso horário do aparelho: não pede permissão, não consulta outro site e não guarda nada.
// Cada fuso leva ao país com estádios, o próprio ou o vizinho. Fora da lista, abre com a Inglaterra.
const ZONES = {
  br: 'America/Sao_Paulo America/Bahia America/Fortaleza America/Recife America/Belem America/Maceio America/Araguaina America/Manaus America/Cuiaba America/Campo_Grande America/Porto_Velho America/Boa_Vista America/Santarem America/Rio_Branco America/Eirunepe America/Noronha',
  ar: 'America/Argentina America/Buenos_Aires America/Cordoba America/Montevideo America/Asuncion America/Santiago America/Punta_Arenas America/Coyhaique America/La_Paz America/Lima America/Guayaquil America/Bogota America/Caracas',
  mx: 'America/Mexico_City America/Cancun America/Merida America/Monterrey America/Matamoros America/Chihuahua America/Ciudad_Juarez America/Ojinaga America/Mazatlan America/Bahia_Banderas America/Hermosillo America/Tijuana America/Guatemala America/El_Salvador America/Tegucigalpa America/Managua America/Costa_Rica America/Belize America/Panama',
  ie: 'Europe/Dublin',
  near: 'America/Cayenne America/Paramaribo America/Guyana', // vizinhos do Brasil: veem os estádios de lá, com preço em euro
  es: 'Europe/Madrid Africa/Ceuta Atlantic/Canary Europe/Lisbon Atlantic/Madeira Atlantic/Azores Europe/Andorra Europe/Gibraltar Africa/Casablanca',
  it: 'Europe/Rome Europe/Vatican Europe/San_Marino Europe/Malta Europe/Ljubljana Europe/Zagreb Europe/Tirane Europe/Podgorica Europe/Sarajevo Europe/Athens Africa/Tunis',
  de: 'Europe/Berlin Europe/Busingen Europe/Vienna Europe/Zurich Europe/Vaduz Europe/Amsterdam Europe/Copenhagen Europe/Warsaw Europe/Prague Europe/Bratislava Europe/Budapest',
  fr: 'Europe/Paris Europe/Monaco Europe/Brussels Europe/Luxembourg Africa/Algiers Indian/Reunion America/Martinique America/Guadeloupe',
};
const NEXT = { br: ['ar'], ar: ['br', 'mx'], mx: ['ar', 'br'] }; // quem vem logo depois
function whereabouts() {
  const asked = new URLSearchParams(location.search).get('pais'); // para testar: ?pais=br
  if (COUNTRIES.some((c) => c.id === asked)) return asked;
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* sem fuso */ }
  const hit = Object.keys(ZONES).find((c) => ZONES[c].split(' ').some((z) => zone === z || zone.startsWith(`${z}/`)));
  if (hit) return hit;
  const region = zone && !/^(UTC|Etc)/.test(zone) ? '' : (navigator.language || '').split('-')[1]?.toLowerCase();
  return COUNTRIES.some((c) => c.id === region) ? region : 'gb';
}
const found = whereabouts();
export const home = found === 'near' ? 'br' : found;
export const inBrazil = found === 'br';
const first = [home, ...(NEXT[home] || [])];
const place = (g) => { const i = first.indexOf(g.id); return i < 0 ? first.length : i; };
const nearFirst = (list) => [...list].sort((a, b) => place(a) - place(b));
export const GROUPS = { country: nearFirst(COUNTRIES), league: nearFirst(LEAGUES) };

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
const countryOf = (s) => { const name = s.pt.city.split(', ').pop(); return COUNTRIES.find((g) => g.has.includes(name)) || COUNTRIES[0]; };
export const groupOf = (s, by = 'country') => (by === 'country' ? countryOf(s) : LEAGUES.find((l) => l.id === (SPECIAL[s.id] || countryOf(s).id)));
// estádios para ver em seguida: os do mesmo país; quando o país só tem um, os da América Latina
export function related(list, s) {
  const g = countryOf(s), same = list.filter((x) => countryOf(x) === g);
  if (same.length > 1) return { name: g, list: same };
  return { name: { pt: 'América Latina', en: 'Latin America' }, list: ['ar', 'mx', 'br'].flatMap((id) => list.filter((x) => countryOf(x).id === id)) };
}

const index = new Map();
function words(s) {
  if (!index.has(s)) {
    const name = norm(s.name), club = norm(`${s.pt.usedBy} ${s.en.usedBy}`), league = groupOf(s, 'league');
    index.set(s, { name, club, all: `${name} ${club} ${norm(`${s.pt.city} ${s.en.city}`)} ${ALIAS[s.id] || ''} ${norm(`${league.pt} ${league.en}`)}${league.id === 'br' ? ' serie a b' : ''} ${name.replace(/ /g, '')}`.split(' ') });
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

export function search(list, text, group = '', by = 'country') {
  const pool = group ? list.filter((s) => groupOf(s, by).id === group) : list;
  const q = norm(text), parts = q.split(' ').filter(Boolean);
  if (!parts.length) return pool;
  const where = (test) => pool.filter((s) => parts.every((p) => words(s).all.some((w) => test(p, w))));
  let hits = where((p, w) => w.startsWith(p));
  if (!hits.length) hits = where((p, w) => w.startsWith(p) || near(p, w));
  const rank = (s) => { const w = words(s); return w.name.startsWith(q) ? 0 : w.club.startsWith(q) ? 1 : ` ${w.name} ${w.club}`.includes(` ${q}`) ? 2 : 3; };
  return hits.map((s, i) => [rank(s), i, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}
