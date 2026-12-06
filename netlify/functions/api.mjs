// واجهة الطلبات والتصنيع لمتجر منجرة — دالة واحدة على Netlify Functions
import { createHmac, timingSafeEqual } from 'node:crypto';
import CAT from './lib/catalog.mjs';
import { getStore } from './lib/blobs.mjs';
import { DEFAULT_AUTO, loadOrders, salesStats, isActive, evaluate } from './lib/auto.mjs';

export const config = { path: '/api/*' };

const env = k => globalThis.Netlify?.env?.get?.(k) ?? process.env[k] ?? '';
const SHOW = ['oak', 'walnut', 'mahogany', 'black', 'vgreen'];
const SHEEN = { matte: 'مطفي', satin: 'نصف لامع', gloss: 'لامع' };
export const STATUS = {
  new: 'طلب جديد', confirmed: 'مؤكد', production: 'قيد التصنيع', finishing: 'التشطيب',
  ready: 'جاهز للتسليم', delivered: 'تم التسليم', cancelled: 'ملغي',
};
const FLOW = ['new', 'confirmed', 'production', 'finishing', 'ready', 'delivered'];
const PAY = { unpaid: 'غير مدفوع', deposit: 'دفعة مقدمة', paid: 'مدفوع بالكامل', bnpl: 'تابي / تمارا' };
const DAY = 864e5;

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});
const bad = (msg, status = 400) => json({ error: msg }, status);
const clean = (v, max = 300) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const normPhone = p => {
  let d = String(p || '').replace(/[^\d]/g, '').replace(/^00/, '');
  if (d.startsWith('05') && d.length === 10) d = '966' + d.slice(1);
  if (d.startsWith('5') && d.length === 9) d = '966' + d;
  return d;
};

/* ---------- الأسعار (نفس معادلة المتجر، وتُحسب في الخادم حتى ما يتلاعب أحد بالسعر) ---------- */
function unitPrice(it, W, D, H, fin, custom) {
  const m = it.s[Math.floor((it.s.length - 1) / 2)];
  const p = (CAT.base[it.sec] || CAT.base[it.cat]) * Math.pow((W * D * H) / (m[1] * m[2] * m[3]), 0.55) * (CAT.paint[fin] || 1) * (custom ? 1.12 : 1);
  return Math.round(p / 50) * 50;
}
const collOf = it => { const w = it.e.split(' ')[0]; return CAT.coll[w] ? w : null; };
const rng = (it, k) => { const v = it.s.map(r => r[k]); return [Math.max(20, Math.round(Math.min(...v) * 0.8 / 5) * 5), Math.round(Math.max(...v) * 1.25 / 5) * 5]; };

function buildLines(input, autoPct = 0) {
  if (!Array.isArray(input) || !input.length || input.length > 30) throw new Error('السلة فاضية أو كبيرة جدًا');
  const lines = input.map(l => {
    const it = CAT.items[l.sku];
    if (!it) throw new Error('قطعة غير معروفة: ' + clean(l.sku, 20));
    const fin = SHOW.includes(l.fin) ? l.fin : null;
    if (!fin) throw new Error('لون غير متاح');
    const sheen = SHEEN[l.sheen] ? l.sheen : 'matte';
    const q = Math.max(1, Math.min(20, parseInt(l.q, 10) || 1));
    let label, W, D, H, custom = false;
    if (l.custom) {
      if (CAT.nocustom.includes(it.cat)) throw new Error('هذي القطعة ما تتوفر بمقاس خاص');
      custom = true; label = 'مقاس خاص';
      [W, D, H] = [1, 2, 3].map((k, i) => {
        const v = Math.round(Number([l.custom.W, l.custom.D, l.custom.H][i]));
        const [a, b] = rng(it, k);
        if (!(v >= a && v <= b)) throw new Error('المقاس الخاص خارج الحدود المسموحة');
        return v;
      });
    } else {
      const s = it.s[parseInt(l.si, 10)];
      if (!s) throw new Error('مقاس غير متاح');
      [label, W, D, H] = s;
    }
    const unit = unitPrice(it, W, D, H, fin, custom);
    return {
      sku: l.sku, name: it.n, en: it.e, section: it.secn, style: it.st === 'modern' ? 'مودرن' : 'كلاسيك',
      size: label, W, D, H, custom, fin, finName: CAT.fins[fin], sheen, sheenName: SHEEN[sheen],
      q, unit, total: unit * q, note: clean(l.note, 500), coll: collOf(it),
    };
  });
  const byC = {};
  lines.forEach(l => { if (l.coll) (byC[l.coll] ||= new Set()).add(l.sku); });
  let sub = 0, disc = 0;
  lines.forEach(l => { sub += l.total; if (l.coll && byC[l.coll].size >= 3) disc += l.total * 0.1; });
  disc = Math.round(disc);
  const autoDisc = autoPct ? Math.round((sub - disc) * autoPct / 100) : 0;
  return { lines, sub, disc, autoPct: autoDisc ? autoPct : 0, autoDisc, total: sub - disc - autoDisc };
}

/* ---------- التخزين ---------- */
const store = () => getStore('orders');
const key = no => 'o-' + no;

async function nextNumber(s) {
  for (let i = 0; i < 8; i++) {
    const { data, etag } = await s.getJSON('meta-counter');
    const n = data ? data.n + 1 : Number(env('ORDER_START') || 1025);
    const ok = data ? await s.setJSON('meta-counter', { n }, { onlyIfMatch: etag }) : await s.setJSON('meta-counter', { n }, { onlyIfNew: true });
    if (ok) return n;
    await new Promise(r => setTimeout(r, 50 + Math.random() * 150));
  }
  throw new Error('تعذر إنشاء رقم الطلب، حاول مرة ثانية');
}

async function updateOrder(s, no, fn) {
  for (let i = 0; i < 6; i++) {
    const { data, etag } = await s.getJSON(key(no));
    if (!data) return null;
    const next = fn(structuredClone(data));
    next.updatedAt = new Date().toISOString();
    if (await s.setJSON(key(no), next, { onlyIfMatch: etag })) return next;
  }
  throw new Error('الطلب يتعدّل من مكان ثاني، حاول مرة ثانية');
}

/* ---------- صلاحية لوحة التحكم ---------- */
const secret = () => env('ADMIN_SECRET') || env('ADMIN_PASSWORD');
const sign = payload => createHmac('sha256', secret()).update(payload).digest('base64url');
function makeToken(days = 7) {
  const p = Buffer.from(JSON.stringify({ exp: Date.now() + days * DAY })).toString('base64url');
  return p + '.' + sign(p);
}
function isAdmin(req) {
  if (!secret()) return false;
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const [p, sig] = t.split('.');
  if (!p || !sig) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(p));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try { return JSON.parse(Buffer.from(p, 'base64url').toString()).exp > Date.now(); } catch { return false; }
}

/* ---------- الإشعارات (كلها اختيارية، تشتغل إذا انضافت مفاتيحها) ---------- */
const siteURL = req => env('SITE_URL') || new URL(req.url).origin;
const money = n => Number(n).toLocaleString('en-US');
async function safe(label, p, log) {
  try { const r = await p; if (r && r.ok === false) log.push(`${label}: فشل ${r.status}`); else log.push(`${label}: تم`); }
  catch (e) { log.push(`${label}: خطأ ${String(e.message || e).slice(0, 80)}`); }
}
function waTemplate(to, name, params) {
  return fetch(`https://graph.facebook.com/v21.0/${env('WA_PHONE_ID')}/messages`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env('WA_TOKEN')}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp', to, type: 'template',
      template: { name, language: { code: env('WA_LANG') || 'ar' }, components: [{ type: 'body', parameters: params.map(t => ({ type: 'text', text: String(t) })) }] },
    }),
  });
}
async function notifyNewOrder(o, req) {
  const log = [];
  const items = o.lines.map(l => `• ${l.name} (${l.sku}) × ${l.q} — ${l.size} ${l.W}×${l.D}×${l.H} سم — ${l.finName}، ${l.sheenName}${l.note ? ` — ملاحظة: ${l.note}` : ''}`).join('\n');
  const text = `🪵 طلب جديد #${o.no}\n${o.customer.name} — ${o.customer.city}\n${items}\nالإجمالي: ${money(o.total)} ر.س\nلوحة التحكم: ${siteURL(req)}/admin.html#${o.no}`;
  if (env('TG_BOT_TOKEN') && env('TG_CHAT_ID'))
    await safe('تيليجرام', fetch(`https://api.telegram.org/bot${env('TG_BOT_TOKEN')}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env('TG_CHAT_ID'), text }),
    }), log);
  if (env('WA_TOKEN') && env('WA_PHONE_ID') && env('ADMIN_WA') && env('WA_TEMPLATE_ADMIN'))
    await safe('واتساب المنجرة', waTemplate(env('ADMIN_WA'), env('WA_TEMPLATE_ADMIN'), [o.no, o.customer.name, o.lines.length, money(o.total)]), log);
  if (env('WA_TOKEN') && env('WA_PHONE_ID') && env('WA_TEMPLATE_RECEIVED'))
    await safe('واتساب العميل', waTemplate(o.customer.phone, env('WA_TEMPLATE_RECEIVED'), [o.customer.name, o.no, `${siteURL(req)}/#track-${o.no}`]), log);
  if (env('WEBHOOK_URL'))
    await safe('Webhook', fetch(env('WEBHOOK_URL'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event: 'order.created', order: o }) }), log);
  return log;
}
async function notifyStatus(o, req) {
  const log = [];
  if (env('WA_TOKEN') && env('WA_PHONE_ID') && env('WA_TEMPLATE_STATUS'))
    await safe('واتساب العميل', waTemplate(o.customer.phone, env('WA_TEMPLATE_STATUS'), [o.customer.name, o.no, STATUS[o.status], `${siteURL(req)}/#track-${o.no}`]), log);
  if (env('WEBHOOK_URL'))
    await safe('Webhook', fetch(env('WEBHOOK_URL'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event: 'order.status', order: o }) }), log);
  return log;
}

/* ---------- الدفع عبر ميسّر (مدى، Apple Pay، البطاقات، STC Pay) ---------- */
const due = o => Math.max(0, o.total + (o.deliveryFee || 0) - (o.paidAmount || 0));
async function verifyMoyasar(o, id) {
  const r = await fetch(`https://api.moyasar.com/v1/payments/${encodeURIComponent(id)}`, {
    headers: { authorization: 'Basic ' + Buffer.from(env('MOYASAR_SECRET_KEY') + ':').toString('base64') },
  });
  if (!r.ok) throw new Error('تعذر التحقق من الدفع');
  const p = await r.json();
  if (p.status !== 'paid') return { ok: false, status: p.status, message: p.source?.message };
  if (String(p.metadata?.order) !== String(o.no)) throw new Error('عملية الدفع لا تخص هذا الطلب');
  if (p.currency !== 'SAR') throw new Error('عملة غير صحيحة');
  return { ok: true, amount: p.amount / 100, id: p.id, method: p.source?.company || p.source?.type || '' };
}

/* ---------- عرض الطلب للعميل (بدون بيانات داخلية) ---------- */
const publicView = o => ({
  no: o.no, status: o.status, statusName: STATUS[o.status], createdAt: o.createdAt, confirmedAt: o.confirmedAt,
  dueDate: o.dueDate, history: o.history.filter(h => h.status).map(h => ({ status: h.status, name: STATUS[h.status], at: h.at })),
  lines: o.lines.map(({ sku, name, size, W, D, H, finName, sheenName, q, total, fin }) => ({ sku, name, size, W, D, H, finName, sheenName, q, total, fin })),
  sub: o.sub, disc: o.disc, autoPct: o.autoPct || 0, autoDisc: o.autoDisc || 0, total: o.total, deliveryFee: o.deliveryFee || 0, pay: o.pay, payName: PAY[o.pay], paidAmount: o.paidAmount || 0, due: due(o),
  canPay: !!env('MOYASAR_PUBLISHABLE_KEY') && ['confirmed', 'production', 'finishing', 'ready'].includes(o.status) && due(o) > 0,
});

/* ---------- الموجّه ---------- */
export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '');
  const m = req.method;
  try {
    if (path === 'health') return json({
      ok: true, pay: !!env('MOYASAR_PUBLISHABLE_KEY'), moyasarKey: env('MOYASAR_PUBLISHABLE_KEY') || null,
      wa: env('PUBLIC_WA') || null, admin: !!secret(),
    });

    /* إعدادات عامة يقرأها المتجر (شريط الإعلان) */
    if (path === 'settings' && m === 'GET') {
      const { data } = await store().getJSON('meta-settings');
      const au = data?.auto;
      const auto = isActive(au) ? { pct: au.active.pct, until: au.active.until } : null;
      return new Response(JSON.stringify({ promo: data?.promo || null, auto }), {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=30' },
      });
    }

    /* إنشاء طلب من المتجر */
    if (path === 'orders' && m === 'POST') {
      const b = await req.json().catch(() => null);
      if (!b) return bad('بيانات غير صحيحة');
      if (b.website) return json({ ok: true }); // حقل مخفي ضد الرسائل الآلية
      const c = b.customer || {};
      const phone = normPhone(c.phone);
      if (clean(c.name, 80).length < 2) return bad('اكتب الاسم');
      if (!/^9665\d{8}$/.test(phone)) return bad('رقم الجوال غير صحيح، اكتبه مثل 05XXXXXXXX');
      if (clean(c.city, 60).length < 2) return bad('اختر المدينة');
      if (!b.agree) return bad('لازم توافق على السياسات');
      const s = store();
      const { data: st } = await s.getJSON('meta-settings');
      const autoPct = isActive(st?.auto) ? st.auto.active.pct : 0;
      let built;
      try { built = buildLines(b.lines, autoPct); } catch (e) { return bad(e.message); }
      const no = await nextNumber(s);
      const now = new Date();
      const o = {
        no, status: 'new', pay: 'unpaid', paidAmount: 0, priority: 'normal',
        createdAt: now.toISOString(), updatedAt: now.toISOString(),
        dueDate: new Date(now.getTime() + 50 * DAY).toISOString().slice(0, 10), // تقدير مبدئي، يتحدث عند التأكيد
        customer: {
          name: clean(c.name, 80), phone, city: clean(c.city, 60), district: clean(c.district, 80),
          address: clean(c.address, 300), email: clean(c.email, 120),
        },
        notes: clean(b.notes, 1000), preferred: clean(b.preferred, 120),
        ...built, deliveryFee: 0, wood: '', staffNote: '',
        history: [{ at: now.toISOString(), status: 'new', by: 'العميل' }],
      };
      await s.setJSON(key(no), o, { onlyIfNew: true });
      const log = await notifyNewOrder(o, req);
      if (log.length) await updateOrder(s, no, x => (x.history.push({ at: new Date().toISOString(), note: 'إشعارات: ' + log.join('، ') }), x)).catch(() => {});
      return json({ ok: true, no, total: o.total, phone: phone.slice(-4) }, 201);
    }

    /* تتبع الطلب للعميل: رقم الطلب + جواله */
    if (path === 'track' && m === 'GET') {
      const no = parseInt(url.searchParams.get('no'), 10);
      const phone = normPhone(url.searchParams.get('phone'));
      if (!no || !phone) return bad('اكتب رقم الطلب ورقم الجوال');
      const { data: o } = await store().getJSON(key(no));
      if (!o || o.customer.phone !== phone) return bad('ما لقينا طلب بهذا الرقم والجوال', 404);
      return json(publicView(o));
    }

    /* التحقق من الدفع بعد الرجوع من ميسّر */
    if (path === 'pay/verify' && m === 'POST') {
      if (!env('MOYASAR_SECRET_KEY')) return bad('الدفع الإلكتروني غير مفعّل', 503);
      const b = await req.json().catch(() => ({}));
      const no = parseInt(b.no, 10);
      const { data: o } = await store().getJSON(key(no));
      if (!o) return bad('الطلب غير موجود', 404);
      if ((o.payments || []).some(p => p.id === b.id)) return json({ ok: true, already: true, ...publicView(o) });
      const v = await verifyMoyasar(o, clean(b.id, 80));
      if (!v.ok) return json({ ok: false, status: v.status, message: v.message || 'لم تكتمل عملية الدفع' });
      const next = await updateOrder(store(), no, x => {
        if ((x.payments || []).some(p => p.id === v.id)) return x;
        x.payments = [...(x.payments || []), { id: v.id, amount: v.amount, method: v.method, at: new Date().toISOString() }];
        x.paidAmount = (x.paidAmount || 0) + v.amount;
        x.pay = due(x) <= 0 ? 'paid' : 'deposit';
        x.history.push({ at: new Date().toISOString(), note: `دفع إلكتروني ${money(v.amount)} ر.س (${v.method})`, by: 'ميسّر' });
        return x;
      });
      return json({ ok: true, ...publicView(next) });
    }

    /* ----- لوحة التحكم ----- */
    if (path === 'admin/login' && m === 'POST') {
      if (!env('ADMIN_PASSWORD')) return bad('ما تم تعيين كلمة مرور لوحة التحكم (ADMIN_PASSWORD)', 503);
      const b = await req.json().catch(() => ({}));
      const a = Buffer.from(String(b.password || '')), p = Buffer.from(env('ADMIN_PASSWORD'));
      if (a.length !== p.length || !timingSafeEqual(a, p)) { await new Promise(r => setTimeout(r, 800)); return bad('كلمة المرور غير صحيحة', 401); }
      return json({ token: makeToken() });
    }
    if (path.startsWith('admin/')) {
      if (!isAdmin(req)) return bad('سجّل الدخول من جديد', 401);
      const s = store();
      if (path === 'admin/orders' && m === 'GET') {
        const keys = (await s.list('o-')).sort((a, b) => parseInt(b.slice(2)) - parseInt(a.slice(2)));
        const since = url.searchParams.get('limit') ? keys.slice(0, +url.searchParams.get('limit')) : keys;
        const out = [];
        for (let i = 0; i < since.length; i += 20) {
          const part = await Promise.all(since.slice(i, i + 20).map(k => s.getJSON(k).then(r => r.data)));
          out.push(...part.filter(Boolean));
        }
        return json({ orders: out, statuses: STATUS, pays: PAY, sheens: SHEEN, now: new Date().toISOString() });
      }
      /* الخصم التلقائي */
      if (path === 'admin/auto' && m === 'GET') {
        const { data } = await s.getJSON('meta-settings');
        const auto = { ...DEFAULT_AUTO, ...(data?.auto || {}) };
        return json({ auto, live: salesStats(await loadOrders(s)), active: isActive(auto) });
      }
      if (path === 'admin/auto' && (m === 'PUT' || m === 'POST')) {
        const b = await req.json().catch(() => ({}));
        for (let i = 0; i < 6; i++) {
          const { data, etag } = await s.getJSON('meta-settings');
          let auto = { ...DEFAULT_AUTO, ...(data?.auto || {}) };
          if (b.enabled !== undefined) auto.enabled = !!b.enabled;
          if (Array.isArray(b.rules)) auto.rules = b.rules.slice(0, 4).map(r => ({ drop: Math.max(1, Math.min(95, Math.round(+r.drop || 0))), pct: Math.max(1, Math.min(60, Math.round(+r.pct || 0))) })).filter(r => r.drop && r.pct);
          if (b.minBaselineOrders !== undefined) auto.minBaselineOrders = Math.max(1, Math.min(100, Math.round(+b.minBaselineOrders || 1)));
          if (b.durationDays !== undefined) auto.durationDays = Math.max(1, Math.min(30, Math.round(+b.durationDays || 7)));
          if (b.maxPct !== undefined) auto.maxPct = Math.max(1, Math.min(60, Math.round(+b.maxPct || 30)));
          let change = null;
          if (b.stop) { auto.active = null; change = 'أوقفت المنجرة الخصم الحالي يدويًا'; auto.log = [{ at: new Date().toISOString(), msg: change }, ...(auto.log || [])].slice(0, 30); }
          if (b.run) ({ auto, change } = evaluate(auto, salesStats(await loadOrders(s))));
          const next = { ...(data || {}), auto };
          const ok = data ? await s.setJSON('meta-settings', next, { onlyIfMatch: etag }) : await s.setJSON('meta-settings', next, { onlyIfNew: true });
          if (ok) return json({ auto, change, live: salesStats(await loadOrders(s)), active: isActive(auto) });
        }
        return bad('تعذر الحفظ، حاول مرة ثانية', 409);
      }
      if (path === 'admin/settings' && m === 'GET') {
        const { data } = await s.getJSON('meta-settings');
        return json(data || {});
      }
      if (path === 'admin/settings' && m === 'PUT') {
        const b = await req.json().catch(() => ({}));
        const p = b.promo || {};
        const link = clean(p.link, 300);
        const promo = {
          on: !!p.on, text: clean(p.text, 160), linkText: clean(p.linkText, 30),
          link: /^(#[\w-]*|https:\/\/\S+)$/.test(link) ? link : '',
          style: ['gold', 'green', 'red', 'black'].includes(p.style) ? p.style : 'gold',
          until: /^\d{4}-\d{2}-\d{2}$/.test(p.until || '') ? p.until : '',
          updatedAt: new Date().toISOString(),
        };
        if (promo.on && !promo.text) return bad('اكتب نص الإعلان');
        const { data } = await s.getJSON('meta-settings');
        await s.setJSON('meta-settings', { ...(data || {}), promo });
        return json({ promo });
      }
      const mm = path.match(/^admin\/orders\/(\d+)$/);
      if (mm && m === 'GET') {
        const { data } = await s.getJSON(key(mm[1]));
        return data ? json(data) : bad('غير موجود', 404);
      }
      if (mm && m === 'PATCH') {
        const b = await req.json().catch(() => ({}));
        const by = clean(b.by, 40) || 'المنجرة';
        let statusChanged = false;
        const o = await updateOrder(s, mm[1], x => {
          const at = new Date().toISOString();
          if (b.status && STATUS[b.status] && b.status !== x.status) {
            x.status = b.status; statusChanged = true;
            if (b.status === 'confirmed' && !x.confirmedAt) {
              x.confirmedAt = at;
              if (!b.dueDate) x.dueDate = new Date(Date.now() + 50 * DAY).toISOString().slice(0, 10);
            }
            x.history.push({ at, status: b.status, by });
          }
          if (b.pay && PAY[b.pay] && b.pay !== x.pay) { x.pay = b.pay; x.history.push({ at, note: 'حالة الدفع: ' + PAY[b.pay], by }); }
          if (b.paidAmount !== undefined && Number(b.paidAmount) >= 0 && Number(b.paidAmount) !== x.paidAmount) { x.paidAmount = Math.round(Number(b.paidAmount)); x.history.push({ at, note: `المبلغ المدفوع: ${money(x.paidAmount)} ر.س`, by }); }
          if (b.deliveryFee !== undefined && Number(b.deliveryFee) >= 0) x.deliveryFee = Math.round(Number(b.deliveryFee));
          if (b.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(b.dueDate) && b.dueDate !== x.dueDate) { x.dueDate = b.dueDate; x.history.push({ at, note: 'موعد التسليم: ' + b.dueDate, by }); }
          if (b.priority && ['urgent', 'high', 'normal'].includes(b.priority)) x.priority = b.priority;
          if (b.wood !== undefined) x.wood = clean(b.wood, 120);
          if (b.staffNote !== undefined) x.staffNote = clean(b.staffNote, 2000);
          if (b.assignee !== undefined) x.assignee = clean(b.assignee, 60);
          if (b.comment) x.history.push({ at, note: clean(b.comment, 500), by });
          return x;
        });
        if (!o) return bad('غير موجود', 404);
        let log = [];
        if (statusChanged && b.notify !== false) log = await notifyStatus(o, req);
        return json({ ...o, notifyLog: log });
      }
      return bad('غير موجود', 404);
    }
    return bad('غير موجود', 404);
  } catch (e) {
    console.error(e);
    return bad('صار خطأ في الخادم: ' + String(e.message || e).slice(0, 120), 500);
  }
};
