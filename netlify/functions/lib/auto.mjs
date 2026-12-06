// الخصم التلقائي حسب أداء المبيعات
// يقارن مبيعات آخر 7 أيام بمتوسط الأسابيع اللي قبلها (حتى 4 أسابيع)،
// وإذا نزلت المبيعات بنسبة محددة يفعّل خصمًا على كل القطع لمدة محددة.

const DAY = 864e5;
export const DEFAULT_AUTO = {
  enabled: false,
  rules: [{ drop: 20, pct: 15 }, { drop: 50, pct: 30 }], // نزول ≥ drop% ← خصم pct%
  minBaselineOrders: 4,   // أقل عدد طلبات في فترة المقارنة حتى نثق بالنتيجة
  durationDays: 7,        // مدة الخصم بعد تفعيله
  maxPct: 30,             // سقف أمان للخصم
  active: null,           // {pct, since, until, drop}
  last: null,             // آخر فحص
  log: [],
};

export async function loadOrders(s) {
  const keys = await s.list('o-');
  const out = [];
  for (let i = 0; i < keys.length; i += 20) {
    const part = await Promise.all(keys.slice(i, i + 20).map(k => s.getJSON(k).then(r => r.data)));
    out.push(...part.filter(Boolean));
  }
  return out;
}

export function salesStats(orders, now = Date.now()) {
  const valid = orders.filter(o => o.status !== 'cancelled' && !o.test);
  const rev = o => (o.total || 0);
  const cur = valid.filter(o => { const t = Date.parse(o.createdAt); return t > now - 7 * DAY && t <= now; });
  const first = valid.reduce((m, o) => Math.min(m, Date.parse(o.createdAt)), now);
  const weeksAvail = Math.floor((now - 7 * DAY - first) / (7 * DAY));
  const weeks = Math.max(0, Math.min(4, weeksAvail));
  const base = weeks ? valid.filter(o => { const t = Date.parse(o.createdAt); return t > now - (7 + 7 * weeks) * DAY && t <= now - 7 * DAY; }) : [];
  const curRev = cur.reduce((a, o) => a + rev(o), 0);
  const baseRev = weeks ? base.reduce((a, o) => a + rev(o), 0) / weeks : 0;
  const drop = baseRev > 0 ? Math.round((1 - curRev / baseRev) * 1000) / 10 : null;
  return { curRev, curOrders: cur.length, baseRev: Math.round(baseRev), baseOrders: base.length, weeks, drop };
}

export function isActive(auto, now = Date.now()) {
  return !!(auto && auto.enabled && auto.active && Date.parse(auto.active.until) > now);
}

// يقرر الخصم ويرجع الحالة الجديدة + وصف لما تغيّر
export function evaluate(auto, stats, now = Date.now()) {
  const a = { ...DEFAULT_AUTO, ...(auto || {}) };
  const at = new Date(now).toISOString();
  a.last = { at, ...stats };
  let change = null;
  if (!a.enabled) {
    if (a.active) { a.active = null; change = 'أُوقف الخصم التلقائي'; }
    return { auto: a, change };
  }
  const stillOn = isActive(a, now);
  const rules = [...a.rules].filter(r => r.drop > 0 && r.pct > 0).sort((x, y) => y.drop - x.drop);
  const enough = stats.weeks >= 1 && stats.baseOrders >= a.minBaselineOrders && stats.drop !== null;
  const hit = enough ? rules.find(r => stats.drop >= r.drop) : null;
  if (hit) {
    const pct = Math.min(hit.pct, a.maxPct);
    if (!stillOn || pct > a.active.pct) {
      a.active = { pct, since: at, until: new Date(now + a.durationDays * DAY).toISOString(), drop: stats.drop };
      change = `تفعيل خصم ${pct}% لأن المبيعات نزلت ${stats.drop}%`;
    }
  } else if (a.active && !stillOn) {
    a.active = null;
    change = 'انتهت مدة الخصم التلقائي والمبيعات ما تحتاج خصم';
  }
  if (change) a.log = [{ at, msg: change }, ...(a.log || [])].slice(0, 30);
  return { auto: a, change };
}
