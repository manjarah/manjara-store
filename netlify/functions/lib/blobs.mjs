// عميل مصغّر لـ Netlify Blobs بدون أي مكتبات خارجية (نفس بروتوكول @netlify/blobs)
// يخزن الطلبات على Netlify نفسه، فما تحتاج قاعدة بيانات أو حساب ثاني.

const ctx = () => {
  const raw = globalThis.netlifyBlobsContext || globalThis.Netlify?.env?.get?.('NETLIFY_BLOBS_CONTEXT') || process.env.NETLIFY_BLOBS_CONTEXT;
  if (!raw) throw new Error('Netlify Blobs غير متاح في هذه البيئة');
  return JSON.parse(Buffer.from(raw, 'base64').toString('utf8'));
};

async function retry(fn, n = 3) {
  for (let i = 0; ; i++) {
    const res = await fn();
    if ((res.status === 429 || res.status >= 500) && i < n) { await new Promise(r => setTimeout(r, 400 * (i + 1))); continue; }
    return res;
  }
}

export function getStore(name) {
  const c = ctx();
  const store = 'site:' + name;
  const auth = { authorization: `Bearer ${c.token}` };

  async function req(method, key, { body, headers = {}, params = {} } = {}) {
    let path = `/${c.siteID}/${store}` + (key ? `/${key}` : '');
    if (c.edgeURL) {
      const base = c.uncachedEdgeURL || c.edgeURL; // قراءة وكتابة متسقة دائمًا
      const u = new URL(path, base);
      for (const k in params) u.searchParams.set(k, params[k]);
      if (method === 'PUT') headers['cache-control'] = 'max-age=0, stale-while-revalidate=60';
      return retry(() => fetch(u, { method, body, headers: { ...auth, ...headers } }));
    }
    const u = new URL(`/api/v1/blobs${path}`, c.apiURL || 'https://api.netlify.com');
    for (const k in params) u.searchParams.set(k, params[k]);
    if (!key || method === 'DELETE' || method === 'HEAD') return retry(() => fetch(u, { method, headers: auth }));
    const s = await fetch(u, { method, headers: { ...auth, accept: 'application/json;type=signed-url' } });
    if (s.status !== 200) return s;
    const { url } = await s.json();
    if (method === 'PUT') headers['cache-control'] = 'max-age=0, stale-while-revalidate=60';
    return retry(() => fetch(url, { method, body, headers }));
  }

  return {
    async getJSON(key) {
      const r = await req('GET', key);
      if (r.status === 404) return { data: null, etag: null };
      if (r.status !== 200) throw new Error(`blobs get ${key}: ${r.status}`);
      return { data: await r.json(), etag: r.headers.get('etag') };
    },
    // يرجع true إذا انكتب، و false إذا الشرط ما تحقق (تعديل متزامن)
    async setJSON(key, value, { onlyIfMatch, onlyIfNew } = {}) {
      const headers = { 'content-type': 'application/json' };
      if (onlyIfMatch) headers['if-match'] = onlyIfMatch;
      else if (onlyIfNew) headers['if-none-match'] = '*';
      const r = await req('PUT', key, { body: JSON.stringify(value), headers });
      if (r.status === 412) return false;
      if (r.status !== 200 && r.status !== 201 && r.status !== 204) throw new Error(`blobs set ${key}: ${r.status}`);
      return true;
    },
    async list(prefix = '') {
      const keys = []; let cursor = null;
      do {
        const params = {}; if (prefix) params.prefix = prefix; if (cursor) params.cursor = cursor;
        const r = await req('GET', null, { params });
        if (r.status === 404) break;
        if (r.status !== 200) throw new Error(`blobs list: ${r.status}`);
        const page = await r.json();
        (page.blobs || []).forEach(b => keys.push(b.key));
        cursor = page.next_cursor || null;
      } while (cursor);
      return keys;
    },
  };
}
