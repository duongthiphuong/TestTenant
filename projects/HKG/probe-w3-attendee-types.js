/**
 * Chỉ đọc — wave 3: các giá trị participantType đang có trên hệ (lấy từ phiên demo) và cấu trúc một thành phần đơn vị.
 *   node projects/HKG/probe-w3-attendee-types.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const BASE = 'https://hopkhonggiay.ddns.net';
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const c = ACC.find((l) => l.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN' })).newPage();
  let bearer = null;
  page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  const a = acc('admin_A');
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  const api = (m, u) => page.evaluate(async ({ m, u, b }) => { const r = await fetch(u, { method: m, headers: { Authorization: b } }); const t = await r.text(); try { return { s: r.status, j: JSON.parse(t) }; } catch (_) { return { s: r.status, t: t.slice(0, 200) }; } }, { m, u, b: bearer });
  const list = await api('GET', `/odata/Meetings?$select=Id,Title,Status&$top=40`);
  const out = { types: {}, samples: {} };
  for (const m of (list.j && list.j.value) || []) {
    const cfg = (await api('GET', '/api/meeting-config/' + (m.Id || m.id))).j || {};
    for (const at of cfg.meetingAttendees || []) {
      const k = at.participantType;
      out.types[k] = (out.types[k] || 0) + 1;
      if (!out.samples[k]) {
        // bỏ trường cá nhân (tên/email/SĐT) — chỉ giữ tên khoá và kiểu giá trị (D-04)
        out.samples[k] = Object.fromEntries(Object.entries(at).map(([kk, v]) => [kk, v === null ? null : typeof v]));
        out.samples[k]._meetingTitle = (m.Title || '').slice(0, 40);
      }
    }
  }
  const enumProbe = await api('GET', '/api/abp/application-configuration');
  out.enumHint = enumProbe.s;
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
})().catch((e) => { console.error(String(e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>')); process.exit(1); });
