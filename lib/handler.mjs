// SignDesk core handler — shared by local server (server.mjs), Vercel
// (api/[...path].mjs) and Render (server.mjs). API key stays server-side
// in env SIGN_SPEAK_API_KEY, never sent to browser, never logged.
// SIGNDESK_MOCK=1 runs the full judge flow offline with documented shapes.
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = join(fileURLToPath(new URL('..', import.meta.url)), 'public');
const API = process.env.SIGN_SPEAK_API_BASE || 'https://api.sign-speak.com/v1';
const KEY = process.env.SIGN_SPEAK_API_KEY || '';
const MOCK = process.env.SIGNDESK_MOCK === '1';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };

// Best-effort per-IP brake so a public judge link cannot burn the whole
// API credit. In-memory only (serverless instances reset) — a speed bump,
// not a guarantee. Rotate/revoke the deploy key after judging.
const hits = new Map();
function rateLimited(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0];
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 60_000);
  list.push(now); hits.set(ip, list);
  return list.length > 20;
}

async function api(path, { method = 'GET', body } = {}) {
  if (MOCK) return mock(path, method, body);
  if (!KEY) return { status: 503, json: { error: { code: 'missing_api_key', message: 'SIGN_SPEAK_API_KEY not set on server' } } };
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { status: res.status, json };
}

// Mock mirrors documented shapes (202 job -> poll -> segments/avatar video)
// and is STATELESS on purpose: serverless polls may land on a fresh
// instance, so completion never depends on remembering the job id.
function mock(path, method, body) {
  if (method === 'POST' && path === '/sign/translations')
    return { status: 202, json: { id: 'job_mock_translate', status: 'processing', model: body?.model || 'iris.5.glance' } };
  const t = path.match(/^\/sign\/translations\/(.+)$/);
  if (t) return { status: 200, json: { id: t[1], status: 'completed',
    text: 'Hello, I need help renewing my prescription please.',
    segments: [{ start: 0, end: 3.2, text: 'Hello, I need help renewing my prescription please.' }],
    confidence: 0.94 } };
  if (method === 'POST' && path === '/sign/generations')
    return { status: 202, json: { id: 'job_mock_avatar', status: 'processing', model: 'slg.3.md' } };
  const g = path.match(/^\/sign\/generations\/(.+)$/);
  if (g) return { status: 200, json: { id: g[1], status: 'completed',
    output: { url: '/demo-avatar.mp4' }, video_url: '/demo-avatar.mp4' } };
  if (path === '/models') return { status: 200, json: { data: [{ id: 'iris.5.glance' }, { id: 'slg.3.md' }] } };
  return { status: 404, json: { error: { code: 'not_found', message: path } } };
}

function send(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}
async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body; // Vercel pre-parsed
  let s = ''; for await (const c of req) s += c;
  if (s.length > 16_384) throw new Error('body too large');
  return s ? JSON.parse(s) : {};
}

// serveStatic=false on Vercel (platform serves public/ itself).
export function createHandler({ serveStatic = true } = {}) {
  return async (req, res) => {
    const url = new URL(req.url, 'http://x');
    try {
      if (url.pathname === '/api/health')
        return send(res, 200, { ok: true, mock: MOCK, keyConfigured: Boolean(KEY) });
      if (url.pathname.startsWith('/api/') && req.method === 'POST' && rateLimited(req))
        return send(res, 429, { error: { message: 'Too many requests — wait a minute and retry.' } });
      if (url.pathname === '/api/translate' && req.method === 'POST') {
        const { videoUrl } = await readJson(req);
        if (!/^https:\/\//.test(videoUrl || '')) return send(res, 400, { error: { message: 'videoUrl must be https URL' } });
        const r = await api('/sign/translations', { method: 'POST',
          body: { model: 'iris.5.glance', input: { url: videoUrl }, sign_language: 'ase', language: 'en' } });
        return send(res, r.status, r.json);
      }
      const job = url.pathname.match(/^\/api\/job\/([\w-]+)$/);
      if (job && req.method === 'GET') {
        const r = await api('/sign/translations/' + job[1]);
        return send(res, r.status, r.json);
      }
      if (url.pathname === '/api/avatar' && req.method === 'POST') {
        const { text } = await readJson(req);
        if (!text?.trim()) return send(res, 400, { error: { message: 'text required' } });
        if (text.trim().length > 280) return send(res, 400, { error: { message: 'text max 280 chars' } });
        const r = await api('/sign/generations', { method: 'POST',
          body: { model: 'slg.3.md', input: { text: text.trim() }, sign_language: 'ase', language: 'en' } });
        return send(res, r.status, r.json);
      }
      const gen = url.pathname.match(/^\/api\/genjob\/([\w-]+)$/);
      if (gen && req.method === 'GET') {
        const r = await api('/sign/generations/' + gen[1]);
        return send(res, r.status, r.json);
      }
      if (url.pathname === '/api/models') { const r = await api('/models'); return send(res, r.status, r.json); }
      if (url.pathname.startsWith('/api/')) return send(res, 404, { error: { message: 'not found' } });
      if (!serveStatic) return send(res, 404, { error: { message: 'not found' } });
      const file = normalize(join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname));
      if (!file.startsWith(PUBLIC)) return send(res, 403, {});
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
      res.end(data);
    } catch (e) { send(res, 500, { error: { message: String(e.message || e) } }); }
  };
}
