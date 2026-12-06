const TTL = 5 * 60 * 1000;
const MAX = 64 * 1024;
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => x.toString(16).padStart(2, '0')).join('');
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};
const json = (value, status = 200) => Response.json(value, { status, headers });
async function limitedJson(req) {
  const reader = req.body?.getReader();
  if (!reader) throw new Error('Missing body');
  const decoder = new TextDecoder();
  let size = 0, text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX) { await reader.cancel(); throw new Error('Too large'); }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
function valid(slot, v) {
  if (slot !== 'result') return v?.type === slot && typeof v.sdp === 'string' && v.sdp.length > 0;
  return v?.ok === true && Number.isSafeInteger(v.bytes) && v.bytes > 0 && /^[a-f0-9]{64}$/.test(v.sha256);
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (url.pathname === '/api/rooms' && req.method === 'POST') {
      const ip = req.headers.get('CF-Connecting-IP') ?? 'local';
      if (!(await env.START_LIMIT.limit({ key: ip })).success) {
        return json({ error: 'Too many export starts. Wait a minute and retry.' }, 429);
      }
      const id = hex(16), sender = hex(32), receiver = hex(32);
      const stub = env.ROOMS.get(env.ROOMS.idFromName(id));
      const init = await stub.fetch('https://internal/init', {
        method: 'POST', body: JSON.stringify({ sender, receiver }),
      });
      if (!init.ok) return json({ error: 'Could not start export' }, 503);
      return json({ id, sender, receiver }, 201);
    }
    const match = /^\/api\/rooms\/([a-f0-9]{32})\/(offer|answer|result)$/.exec(url.pathname);
    if (!match) return json({ error: 'Not found' }, 404);
    if (!['GET', 'POST'].includes(req.method)) return json({ error: 'Method not allowed' }, 405);
    const tokenShape = /^Bearer [a-f0-9]{64}$/;
    if (!tokenShape.test(req.headers.get('Authorization') ?? '')) return json({ error: 'Invalid export link' }, 403);
    const ip = req.headers.get('CF-Connecting-IP') ?? 'local';
    if (!(await env.ROOM_LIMIT.limit({ key: ip + ':' + match[1] })).success) {
      return json({ error: 'Too many requests for this export' }, 429);
    }
    const stub = env.ROOMS.get(env.ROOMS.idFromName(match[1]));
    return stub.fetch(new Request('https://internal/' + match[2], req));
  },
};
export class ExportRoom {
  constructor(ctx) { this.storage = ctx.storage; }
  async fetch(req) {
    const slot = new URL(req.url).pathname.slice(1);
    if (slot === 'init' && req.method === 'POST') {
      const auth = await req.json();
      const expires = Date.now() + TTL;
      await this.storage.setAlarm(expires);
      await this.storage.put('auth', { ...auth, expires });
      return json(true, 201);
    }
    const auth = await this.storage.get('auth');
    if (!auth || Date.now() >= auth.expires) return json({ error: 'Export link expired or unavailable' }, 404);
    const role = slot === 'offer' ? (req.method === 'POST' ? 'sender' : 'receiver')
      : (req.method === 'POST' ? 'receiver' : 'sender');
    if (req.headers.get('Authorization') !== 'Bearer ' + auth[role]) return json({ error: 'Invalid export link' }, 403);
    if (req.method === 'GET') return json((await this.storage.get(slot)) ?? null);
    try {
      const supplied = await limitedJson(req);
      if (!valid(slot, supplied)) return json({ error: 'Invalid connection message' }, 400);
      const data = slot === 'result'
        ? { ok: true, bytes: supplied.bytes, sha256: supplied.sha256 }
        : { type: slot, sdp: supplied.sdp };
      const newest = await this.storage.transaction(async tx => {
        const existing = await tx.get(slot);
        if (existing) return JSON.stringify(existing) === JSON.stringify(data);
        await tx.put(slot, data);
        return true;
      });
      return newest ? json(true, 201) : json({ error: 'Connection message already set' }, 409);
    } catch { return json({ error: 'Invalid or oversized connection message' }, 400); }
  }
  async alarm() { await this.storage.deleteAll(); }
}
