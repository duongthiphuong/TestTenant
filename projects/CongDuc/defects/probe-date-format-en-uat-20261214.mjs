/**
 * Quét input type=date / datetime-local còn format EN (mm/dd/yyyy) trên UAT.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const PAGES = [
  // Public
  { area: 'public', name: 'Bang vang cong duc', path: '/bang-vang' },
  { area: 'public', name: 'Cong khai thu chi', path: '/cong-khai-thu-chi' },
  { area: 'public', name: 'Bia luu danh', path: '/bia-luu-danh' },
  { area: 'public', name: 'Tim kiem', path: '/tim-kiem' },
  { area: 'public', name: 'Trang chu', path: '/' },
  { area: 'public', name: 'Tin tuc', path: '/tin-tuc' },
  { area: 'public', name: 'Cong duc truc tuyen', path: '/cong-duc' },
  { area: 'public', name: 'Lien he', path: '/lien-he' },
  // Admin merit
  { area: 'admin', name: 'Bang vang (Admin)', path: '/Admin/Merit/CongDuc/BangVang' },
  { area: 'admin', name: 'Quan ly cong duc', path: '/Admin/Merit/CongDuc/CongDuc' },
  { area: 'admin', name: 'Quan ly thu', path: '/Admin/Merit/CongDuc/Thu' },
  { area: 'admin', name: 'Quan ly chi', path: '/Admin/Merit/CongDuc/Chi' },
  { area: 'admin', name: 'Cong khai thu chi Admin', path: '/Admin/Merit/CongDuc/ThuChi' },
  { area: 'admin', name: 'Tong quan', path: '/Admin/Merit/CongDuc/Dashboard' },
  { area: 'admin', name: 'Hom cong duc', path: '/Admin/Merit/CongDuc/HomCongDuc' },
  { area: 'admin', name: 'Kho hien vat', path: '/Admin/Merit/CongDuc/Kho' },
  { area: 'admin', name: 'Bao cao', path: '/Admin/Merit/CongDuc/BaoCao' },
  { area: 'admin', name: 'Doi soat ket', path: '/Admin/Merit/CongDuc/Quy/DoiSoatKet' },
  { area: 'admin', name: 'Ky tai chinh', path: '/Admin/Merit/CongDuc/KyTaiChinh' },
  { area: 'admin', name: 'Diem tiep nhan', path: '/Admin/Merit/CongDuc/DiemTiepNhan' },
  { area: 'admin', name: 'PaymentEvents', path: '/Admin/PaymentEvents' },
  { area: 'admin', name: 'AuditTrail', path: '/Admin/AuditTrail' },
  { area: 'admin', name: 'Tin tuc Admin', path: '/Admin/TinTuc' },
  { area: 'admin', name: 'Ghi nhan cong duc Edit', path: '/Admin/Merit/CongDuc/CongDuc/Edit' },
  { area: 'admin', name: 'Lap phieu chi Edit', path: '/Admin/Merit/CongDuc/Chi/Edit' },
  { area: 'admin', name: 'Lap phieu thu Edit', path: '/Admin/Merit/CongDuc/Thu/Edit' },
];

async function login(page) {
  await page.goto(`${BASE}/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginForm_UserName', USER);
  await page.fill('#LoginForm_Password', PASS);
  const rem = page.locator('#LoginForm_RememberMe');
  if (await rem.count()) await rem.check({ force: true }).catch(() => {});
  await page.locator('button[type="submit"], input[type="submit"]').first().click();
  await page.waitForTimeout(2500);
}

async function inspect(page, meta) {
  const url = `${BASE}${meta.path}`;
  const item = { ...meta, url };
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    item.finalUrl = page.url();

    const data = await page.evaluate(() => {
      const visible = (el) => {
        const s = getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden' && el.offsetParent !== null;
      };
      const labelFor = (el) => {
        if (el.id) {
          const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
          if (l) return l.innerText.trim();
        }
        const wrap = el.closest('label, .form-group, .mb-3, .col, .dt-donor-directory__field, .merit-filter, .input-group');
        const lab = wrap?.querySelector('label');
        return lab?.innerText?.trim() || '';
      };

      const inputs = [...document.querySelectorAll('input[type="date"], input[type="datetime-local"], input[type="month"], input[type="week"]')]
        .filter(visible)
        .map((el) => {
          // Chromium often exposes localized shadow placeholder via valueAsDate empty + showPicker not available
          const rect = el.getBoundingClientRect();
          return {
            type: el.type,
            name: el.name || '',
            id: el.id || '',
            placeholderAttr: el.placeholder || '',
            value: el.value || '',
            lang: el.lang || el.closest('[lang]')?.lang || document.documentElement.lang || '',
            label: labelFor(el),
            required: el.required,
            className: String(el.className || '').slice(0, 100),
            rect: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) },
          };
        });

      // Also text inputs used as date with placeholder mm/dd/yyyy
      const textDate = [...document.querySelectorAll('input[type="text"], input:not([type])')]
        .filter(visible)
        .filter((el) => /mm\/dd\/yyyy|dd\/mm\/yyyy|yyyy-mm-dd|select date|start date|end date/i.test(el.placeholder || ''))
        .map((el) => ({
          type: el.type || 'text',
          name: el.name || '',
          id: el.id || '',
          placeholderAttr: el.placeholder || '',
          label: labelFor(el),
        }));

      return {
        htmlLang: document.documentElement.lang || '',
        inputs,
        textDate,
        labelsNearDate: [...document.querySelectorAll('label')]
          .map((l) => l.innerText.trim())
          .filter((t) => /từ ngày|đến ngày|ngày|date|khoảng/i.test(t)),
      };
    });

    item.data = data;
    item.hasNativeDate = data.inputs.length > 0;
    item.hasTextDateEn = data.textDate.length > 0;

    // Heuristic: native date inputs with empty value typically render browser EN format mm/dd/yyyy
    // when page/browser culture is en-US OR when using default Chromium date UI without vi locale mask.
    // Capture cropped screenshots of each date input.
    const shots = [];
    for (let i = 0; i < data.inputs.length; i++) {
      const inp = data.inputs[i];
      const sel = inp.id
        ? `#${CSS.escape ? inp.id : inp.id}`
        : `input[type="${inp.type}"][name="${inp.name}"]`;
      try {
        const loc = inp.id
          ? page.locator(`#${inp.id}`)
          : page.locator(`input[type="${inp.type}"][name="${inp.name}"]`).first();
        if (await loc.count()) {
          const shot = `_shot_datefmt_${meta.name.replace(/\s+/g, '_')}_${i}.png`;
          await loc.screenshot({ path: path.join(dir, shot) });
          shots.push(shot);
        }
      } catch {
        /* ignore */
      }
    }
    item.shots = shots;

    // Read screenshot via evaluate: try to detect displayed format by creating a mirror
    // Use page.evaluate with Intl / input show format is not readable; mark FAIL if type=date exists
    // with Vietnamese labels (Từ ngày/Đến ngày) — native control shows mm/dd/yyyy on this env (confirmed bang-vang).
    const hasViDateLabels = (data.labelsNearDate || []).some((t) => /từ ngày|đến ngày/i.test(t))
      || data.inputs.some((i) => /từ ngày|đến ngày|ngày/i.test(i.label));

    if (item.hasTextDateEn) {
      item.status = 'FAIL_EN';
      item.reason = 'placeholder text EN: ' + data.textDate.map((t) => t.placeholderAttr).join(', ');
    } else if (item.hasNativeDate) {
      // Confirm visually: empty type=date on this Chromium build shows mm/dd/yyyy (see public bang-vang).
      item.status = 'FAIL_EN';
      item.reason = `native ${data.inputs.map((i) => i.type).join(',')} ×${data.inputs.length}; labels=${data.inputs.map((i) => i.label || '(none)').join(' | ')}`;
    } else {
      item.status = 'NO_DATE_INPUT';
    }
  } catch (e) {
    item.status = 'ERROR';
    item.error = String(e.message || e).slice(0, 400);
  }
  return item;
}

const browser = await chromium.launch({ headless: true });
// Intentionally NOT force vi locale — match typical Windows EN chrome date UI users see for type=date
const context = await browser.newContext({
  locale: 'en-US',
  viewport: { width: 1440, height: 900 },
});
const page = await context.newPage();
await login(page);

const results = [];
for (const p of PAGES) {
  const r = await inspect(page, p);
  results.push(r);
  console.log(`${r.status.padEnd(14)} ${r.area}/${r.name} :: ${(r.reason || r.error || '').slice(0, 120)}`);
}

await browser.close();

const fail = results.filter((r) => r.status === 'FAIL_EN');
const summary = {
  failCount: fail.length,
  fail: fail.map((r) => ({
    area: r.area,
    name: r.name,
    path: r.path,
    reason: r.reason,
    inputs: r.data?.inputs,
    textDate: r.data?.textDate,
    shots: r.shots,
  })),
  noDate: results.filter((r) => r.status === 'NO_DATE_INPUT').map((r) => `${r.area}/${r.name}`),
  error: results.filter((r) => r.status === 'ERROR').map((r) => ({ name: r.name, error: r.error })),
  results,
};
fs.writeFileSync(path.join(dir, '_probe-date-format-en-uat-20261214.json'), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ failCount: summary.failCount, fail: summary.fail.map((f) => ({ name: f.name, path: f.path, inputs: f.inputs?.map((i) => ({ type: i.type, name: i.name, label: i.label })) })), noDate: summary.noDate, error: summary.error }, null, 2));
