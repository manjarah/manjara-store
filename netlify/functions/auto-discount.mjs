// يفحص المبيعات كل يوم الساعة 12 بالليل (توقيت الرياض) ويقرر الخصم التلقائي
import { getStore } from './lib/blobs.mjs';
import { loadOrders, salesStats, evaluate } from './lib/auto.mjs';

export const config = { schedule: '0 21 * * *' };
const env = k => globalThis.Netlify?.env?.get?.(k) ?? process.env[k] ?? '';

export default async () => {
  const s = getStore('orders');
  for (let i = 0; i < 5; i++) {
    const { data, etag } = await s.getJSON('meta-settings');
    if (!data?.auto?.enabled) return new Response('auto off');
    const { auto, change } = evaluate(data.auto, salesStats(await loadOrders(s)));
    if (await s.setJSON('meta-settings', { ...data, auto }, { onlyIfMatch: etag })) {
      if (change) {
        const text = `📉 الخصم التلقائي — منجرة\n${change}\nمبيعات آخر 7 أيام: ${auto.last.curRev.toLocaleString('en-US')} ر.س\nالمتوسط الأسبوعي قبلها: ${auto.last.baseRev.toLocaleString('en-US')} ر.س`;
        if (env('TG_BOT_TOKEN') && env('TG_CHAT_ID'))
          await fetch(`https://api.telegram.org/bot${env('TG_BOT_TOKEN')}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env('TG_CHAT_ID'), text }) }).catch(() => {});
        if (env('WEBHOOK_URL'))
          await fetch(env('WEBHOOK_URL'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event: 'auto.discount', change, auto }) }).catch(() => {});
      }
      return new Response(change || 'no change');
    }
  }
  return new Response('conflict', { status: 409 });
};
