/** Open datepickers and capture calendar locale text */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';

const targets = [
  { name: 'public_bang_vang', path: '/bang-vang', click: 'input[type="date"][name="donor-from"]' },
  { name: 'CongDuc', path: '/Admin/Merit/CongDuc/CongDuc', click: 'input[placeholder*="Từ ngày"], input[name="fromDate"], input[type="date"]' },
  { name: 'Thu', path: '/Admin/Merit/CongDuc/Thu', click: 'input[placeholder*="Từ ngày"], input[name="fromDate"], input[type="date"]' },
  { name: 'Chi', path: '/Admin/Merit/CongDuc/Chi', click: 'input[placeholder*="Từ ngày"], input[name="fromDate"], input[type="date"]' },
  { name: 'PaymentEvents', path: '/Admin/PaymentEvents', click: 'input[type="date"], input[placeholder*="Từ"], input[name="from"]' },
  { name: 'Thu_Edit', path: '/Admin/Merit/CongDuc/Thu/Edit', click: 'input[type="date"], input[name="Date"]' },
  { name: 'Chi_Edit', path: '/Admin/Merit/CongDuc/Chi/Edit', click: 'input[type="date"], input[name="Date"]' },
  { name: 'CongDuc_Edit', path: '/Admin/Merit/CongDuc/CongDuc/Edit', click: 'input[type="datetime-local"], input[name="ReceivedAt"]' },
];

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ locale: 'en-US', viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginForm_UserName', 'admin');
await page.fill('#LoginForm_Password', 'AdminLS@1212');
await page.locator('#LoginForm_RememberMe').check({ force: true }).catch(() => {});
await page.locator('button[type="submit"], input[type="submit"]').first().click();
await page.waitForTimeout(2500);

const out = [];
for (const t of targets) {
  const item = { name: t.name, path: t.path };
  try {
    await page.goto(`${BASE}${t.path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);

    // dump relevant inputs
    item.inputs = await page.evaluate(() =>
      [...document.querySelectorAll('input')].filter((el) => {
        const n = `${el.type} ${el.name} ${el.id} ${el.placeholder} ${el.className}`.toLowerCase();
        return /date|from|to|ngay|ngày|received|datetime/.test(n) && el.offsetParent !== null;
      }).map((el) => ({
        type: el.type,
        name: el.name,
        id: el.id,
        placeholder: el.placeholder,
        className: String(el.className).slice(0, 100),
        outer: el.outerHTML.slice(0, 250),
      })),
    );

    const loc = page.locator(t.click).first();
    if (await loc.count()) {
      await loc.scrollIntoViewIfNeeded();
      // click input then calendar icon sibling if any
      await loc.click({ force: true });
      await page.waitForTimeout(400);
      // try showPicker for native
      await loc.evaluate((el) => {
        try {
          el.showPicker?.();
        } catch {}
      }).catch(() => {});
      await page.waitForTimeout(500);

      // click nearby calendar button
      const icon = page.locator('.input-group-text, button[data-td-toggle], .fa-calendar, .bi-calendar, [data-toggle="datetimepicker"]').first();
      if (await icon.count()) {
        await icon.click({ force: true }).catch(() => {});
        await page.waitForTimeout(500);
      }
    }

    item.widgets = await page.evaluate(() => {
      const sels = [
        '.flatpickr-calendar',
        '.daterangepicker',
        '.tempus-dominus-widget',
        '.bootstrap-datetimepicker-widget',
        '.xdsoft_datetimepicker',
        '.ui-datepicker',
        '.datepicker',
        '.litepicker',
        '.van-calendar',
        '[class*="datepicker"]',
        '[class*="DatePicker"]',
        '[class*="calendar"]',
      ];
      const nodes = [];
      for (const s of sels) {
        for (const el of document.querySelectorAll(s)) {
          const st = getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden') continue;
          if (el.offsetParent === null && !el.classList.contains('open') && !el.classList.contains('show')) continue;
          nodes.push({
            sel: s,
            className: String(el.className).slice(0, 120),
            text: (el.innerText || '').trim().slice(0, 500),
            display: st.display,
          });
        }
      }
      return nodes.slice(0, 8);
    });

    await page.screenshot({ path: path.join(dir, `_shot_datepicker_open_${t.name}.png`), fullPage: false });
    item.shot = `_shot_datepicker_open_${t.name}.png`;

    const corpus = [
      ...(item.inputs || []).map((i) => `${i.placeholder} ${i.outer}`),
      ...(item.widgets || []).map((w) => w.text),
    ].join('\n');
    item.en =
      /mm\/dd\/yyyy/i.test(corpus) ||
      /\b(January|February|March|April|June|July|August|September|October|November|December|Today|Clear|Sun|Mon|Tue|Wed|Thu|Fri|Sat)\b/.test(
        corpus,
      );
    item.status = item.en ? 'FAIL_EN' : item.widgets?.length || item.inputs?.length ? 'CHECK' : 'NO_UI';
  } catch (e) {
    item.status = 'ERROR';
    item.error = String(e.message || e).slice(0, 300);
  }
  out.push(item);
  console.log(item.name, item.status, 'widgets', item.widgets?.length || 0, 'inputs', item.inputs?.length || 0);
}

await browser.close();
fs.writeFileSync(path.join(dir, '_probe-open-datepicker-uat-20261214.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.map((o) => ({ name: o.name, status: o.status, inputs: o.inputs, widgets: o.widgets, en: o.en })), null, 2));
