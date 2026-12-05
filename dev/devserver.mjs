// خادم تجريبي محلي: يحاكي Netlify Blobs (بروتوكول edge) ويشغّل دالة api.mjs ويخدم ملفات الموقع
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createHash } from 'node:crypto';

const PORT = +process.env.PORT || 8888, BPORT = PORT + 1;
const ROOT = new URL('../public/', import.meta.url).pathname;

/* --- محاكي Blobs --- */
const mem = new Map();
const etagOf = b => '"' + createHash('md5').update(b).digest('hex') + '"';
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.headers.authorization !== 'Bearer devtoken') { res.writeHead(401); return res.end(); }
  const parts = u.pathname.split('/').filter(Boolean).map(decodeURIComponent); // site, store, key...
  const [, storeName, ...k] = parts; const key = k.join('/');
  const sk = storeName + '\u0000' + key;
  if (req.method === 'GET' && !key) {
    const prefix = u.searchParams.get('prefix') || '';
    const blobs = [...mem.entries()].filter(([kk]) => kk.startsWith(storeName + '\u0000' + prefix)).map(([kk, v]) => ({ key: kk.split('\u0000')[1], etag: v.etag }));
    res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ blobs, directories: [] }));
  }
  if (req.method === 'GET') {
    const v = mem.get(sk); if (!v) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { etag: v.etag, 'content-type': 'application/json' }); return res.end(v.body);
  }
  if (req.method === 'PUT') {
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const cur = mem.get(sk);
    if (req.headers['if-none-match'] === '*' && cur) { res.writeHead(412); return res.end(); }
    if (req.headers['if-match'] && (!cur || cur.etag !== req.headers['if-match'])) { res.writeHead(412); return res.end(); }
    mem.set(sk, { body, etag: etagOf(body) }); res.writeHead(200); return res.end();
  }
  res.writeHead(405); res.end();
}).listen(BPORT);

process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({
  siteID: 'dev-site', token: 'devtoken', edgeURL: `http://127.0.0.1:${BPORT}`, uncachedEdgeURL: `http://127.0.0.1:${BPORT}`,
})).toString('base64');
process.env.ADMIN_PASSWORD ||= 'test1234';
const { default: api } = await import('../netlify/functions/api.mjs');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (u.pathname.startsWith('/api/')) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = await api(new Request(u, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), {});
    res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(Buffer.from(await r.arrayBuffer()));
  }
  let p = normalize(join(ROOT, decodeURIComponent(u.pathname)));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try { if ((await stat(p)).isDirectory()) p = join(p, 'index.html'); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end('not found'); }
}).listen(PORT, () => console.log('dev on', PORT));
