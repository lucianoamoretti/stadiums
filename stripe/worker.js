// Cria o pagamento no Stripe a partir do carrinho do site.
// Roda como Cloudflare Worker. A chave secreta fica só no Worker, nunca no site.
// Os preços vêm do config.js, e não do navegador, para ninguém conseguir alterá-los.
import { MARKETS, priceIn } from '../assets/js/config.js';
import { STADIUMS } from '../assets/js/data.js';

const OPTIONS = {
  plain: { pt: 'Sem LED', en: 'Without LED' },
  led: { pt: 'Com LED, stand com USB e botão', en: 'With LED, stand with USB and switch' },
  key: { pt: 'Chaveiro', en: 'Keychain' },
};

export function buildSession(body, siteUrl) {
  const lang = body?.lang === 'pt' ? 'pt' : 'en';
  const items = Array.isArray(body?.items) ? body.items : [];
  if (!items.length || items.length > 20) throw new Error('empty_cart');
  const market = body.market === 'br' ? 'br' : 'eu';
  const shop = MARKETS[market];
  const p = new URLSearchParams();
  p.set('mode', 'payment');
  p.set('locale', lang === 'pt' ? 'pt-BR' : 'en');
  p.set('success_url', `${siteUrl}?pedido=ok`);
  p.set('cancel_url', `${siteUrl}?pedido=cancelado`);
  p.set('phone_number_collection[enabled]', 'true');
  shop.stripe.shippingCountries.forEach((c, i) => p.set(`shipping_address_collection[allowed_countries][${i}]`, c));
  items.forEach((item, i) => {
    const stadium = STADIUMS.find((s) => s.id === item.id);
    const option = Object.hasOwn(OPTIONS, item.option) ? OPTIONS[item.option] : null;
    const qty = Number(item.qty);
    if (!stadium || !option || !Number.isInteger(qty) || qty < 1 || qty > 99) throw new Error('bad_item');
    const cents = Math.round(priceIn(market, stadium.id, item.option) * 100);
    if (!(cents >= 50)) throw new Error('no_price');
    const k = `line_items[${i}]`;
    p.set(`${k}[quantity]`, String(qty));
    p.set(`${k}[price_data][currency]`, shop.currency.toLowerCase());
    p.set(`${k}[price_data][unit_amount]`, String(cents));
    p.set(`${k}[price_data][product_data][name]`, `${stadium.name}: ${option[lang]}`);
    p.set(`${k}[price_data][product_data][images][0]`, `${siteUrl}assets/photos/${stadium.id}-${{ plain: 'wide', led: 'led', key: 'key' }[item.option]}.webp`);
  });
  const [a, b] = shop.leadDays;
  p.set('custom_text[submit][message]', lang === 'pt' ? `Feito sob encomenda: ${a} a ${b} dias para imprimir, mais a entrega.` : `Made to order: ${a} to ${b} days to print, plus delivery.`);
  if (body.name) p.set('metadata[name]', String(body.name).slice(0, 80));
  if (body.note) p.set('metadata[note]', String(body.note).slice(0, 300));
  return p;
}

export default {
  async fetch(request, env) {
    const origin = new URL(env.SITE_URL).origin;
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' };
    const reply = (data, status = 200) => Response.json(data, { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);
    let params;
    try { params = buildSession(await request.json(), env.SITE_URL); } catch (e) { return reply({ error: e.message }, 400); }
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    });
    const session = await res.json();
    if (!res.ok) { console.error(session.error?.message); return reply({ error: 'stripe' }, 502); }
    return reply({ url: session.url });
  },
};
