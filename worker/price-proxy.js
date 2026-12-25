// Cloudflare Worker: haalt prijzen op van de PoE2 trade-site voor de gear-planner.
// Alleen de planner mag hem gebruiken (CORS), en antwoorden worden 10 minuten bewaard
// zodat we de trade-site niet te vaak lastigvallen.
const ALLOWED_ORIGINS = ['https://imposssibruuu.github.io', 'http://localhost:8765'];
const LEAGUE_DEFAULT = 'Conquerors of Wraeclast';
const CACHE_SECONDS = 600;
const UA = 'poe2-gear-planner/1.0 (contact: github.com/Imposssibruuu/poe2-gear)';

function cors(origin) {
  const ok = ALLOWED_ORIGINS.includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}
const json = (data, status, origin) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

async function poe(path, init) {
  const r = await fetch('https://www.pathofexile.com' + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA, ...(init && init.headers) },
  });
  const body = await r.json().catch(() => ({}));
  return { status: r.status, body: body || {}, retryAfter: Number(r.headers.get('Retry-After')) || undefined };
}

async function doSearch(league, query) {
  const s = await poe('/api/trade2/search/poe2/' + encodeURIComponent(league), {
    method: 'POST',
    body: JSON.stringify({ query, sort: { price: 'asc' } }),
  });
  if (s.status !== 200 || !s.body.result) return { error: s.body.error || 'search failed', status: s.status, retryAfter: s.retryAfter };
  const ids = s.body.result.slice(0, 10);
  if (!ids.length) return { total: 0, prices: [], id: s.body.id };
  const f = await poe('/api/trade2/fetch/' + ids.join(',') + '?query=' + s.body.id, { method: 'GET' });
  // Niet doorgaan met een lege lijst: die zou anders 10 minuten in de cache blijven staan.
  if (f.status !== 200 || !f.body.result) return { error: f.body.error || 'fetch failed', status: f.status, retryAfter: f.retryAfter };
  const prices = f.body.result.filter(Boolean).map(x => ({
    amount: x.listing && x.listing.price ? x.listing.price.amount : null,
    currency: x.listing && x.listing.price ? x.listing.price.currency : null,
    indexed: x.listing ? x.listing.indexed : null,
    name: x.item ? (x.item.name ? x.item.name + ' ' : '') + x.item.baseType : '',
  }));
  return { total: s.body.total, id: s.body.id, prices };
}

async function doExchange(league, have, want) {
  const e = await poe('/api/trade2/exchange/poe2/' + encodeURIComponent(league), {
    method: 'POST',
    body: JSON.stringify({ query: { status: { option: 'online' }, have, want }, sort: { have: 'asc' }, engine: 'new' }),
  });
  if (e.status !== 200 || !e.body.result) return { error: e.body.error || 'exchange failed', status: e.status, retryAfter: e.retryAfter };
  const offers = Object.values(e.body.result).slice(0, 10).map(x => {
    const o = x.listing.offers[0];
    return { price: o.exchange.amount / o.item.amount, currency: o.exchange.currency };
  });
  return { offers };
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(origin) });
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405, origin);
    if (!ALLOWED_ORIGINS.includes(origin)) return json({ error: 'origin not allowed' }, 403, origin);

    const url = new URL(request.url);
    const text = await request.text();
    if (text.length > 20000) return json({ error: 'too large' }, 413, origin);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400, origin); }
    if (!body || typeof body !== 'object') return json({ error: 'bad json' }, 400, origin);
    const league = body.league || LEAGUE_DEFAULT;

    // cache op basis van pad + body
    const keyBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url.pathname + text));
    const key = new Request('https://cache.local/' + [...new Uint8Array(keyBuf)].map(b => b.toString(16).padStart(2, '0')).join(''));
    const cache = caches.default;
    const hit = await cache.match(key);
    if (hit) { const d = await hit.json(); return json({ ...d, cached: true, age: Math.round((Date.now() - d.at) / 1000) }, 200, origin); }

    let data;
    try {
      if (url.pathname === '/search') data = await doSearch(league, body.query);
      else if (url.pathname === '/exchange') data = await doExchange(league, body.have || ['exalted'], body.want || []);
      else return json({ error: 'unknown path' }, 404, origin);
    } catch { return json({ error: 'trade-site onbereikbaar' }, 502, origin); }

    if (data.error) return json(data, data.status === 429 ? 429 : 502, origin);
    data.at = Date.now();
    ctx.waitUntil(cache.put(key, new Response(JSON.stringify(data), { headers: { 'Cache-Control': 'max-age=' + CACHE_SECONDS } })));
    return json(data, 200, origin);
  },
};
