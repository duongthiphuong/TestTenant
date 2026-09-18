/**
 * Đối chứng tay: UBND có thấy UBND xã khác trong «Chuyển xử lý chính» không?
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft/2026-09-18-probe-ubnd-l23');
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const USER = 'QA-AT-ubnd-xa-a';

async function login(page) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', USER);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1000);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await login(page);

await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, 'evidence/01-list.png'), fullPage: true });

const links = await page.locator('a[href*="/Petitions/Detail/"]').evaluateAll((as) =>
  as
    .map((a) => ({ href: a.getAttribute('href'), text: (a.innerText || '').trim().slice(0, 80) }))
    .filter((x) => x.href)
    .slice(0, 20),
);

console.log('links', links.length);
let opened = null;

for (const L of links) {
  const url = new URL(L.href, BASE).toString();
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1100);
  const body = await page.locator('body').innerText();
  const is404 = /httpStatusCode=404|không tồn tại/i.test(page.url() + body);
  const buttons = await page.evaluate(() =>
    [...document.querySelectorAll('button, a.btn')]
      .map((b) => (b.innerText || '').trim().replace(/\s+/g, ' '))
      .filter(Boolean),
  );
  const hasChuyenChinh = buttons.some((b) => b === 'Chuyển xử lý chính');
  const code = (body.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
  const holding = (body.match(/Đơn vị đang (?:xử lý|giữ)\s*\n?\s*([^\n]+)/i) || [])[1]?.trim();
  const step = (body.match(/Bước hiện tại\s*\n?\s*([^\n]+)/i) || [])[1]?.trim();
  console.log({ code, is404, holding, step, hasChuyenChinh });
  if (!is404 && hasChuyenChinh) {
    opened = { code, holding, step, url: page.url() };
    break;
  }
}

if (!opened) {
  const result = { status: 'BLOCKED', reason: 'UBND không thấy HS nào có nút đúng «Chuyển xử lý chính»', linksTried: links.length };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
  console.log(result);
  await browser.close();
  process.exit(0);
}

await page.evaluate(() => {
  const el = [...document.querySelectorAll('button, a.btn')].find(
    (e) => (e.innerText || '').trim().replace(/\s+/g, ' ') === 'Chuyển xử lý chính',
  );
  el?.click();
});
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, 'evidence/02-modal.png'), fullPage: true });

// thử mở dropdown Syncfusion nếu có
await page.locator('.modal.show .e-input-group, .modal.show .e-ddl, .modal.show select').first().click({ timeout: 2000 }).catch(() => {});
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, 'evidence/03-dropdown.png'), fullPage: true });

const modal = await page.evaluate(() => {
  const root =
    document.querySelector('#modalExecuteTransition.show, .modal.show, [role=dialog].show') ||
    document.querySelector('#modalExecuteTransition, .modal, [role=dialog]');
  if (!root) return { empty: true };
  const title = (root.querySelector('.modal-title, .e-dlg-header')?.innerText || '').trim();
  const opts = [...root.querySelectorAll('select option')].map((o) => (o.textContent || '').trim()).filter(Boolean);
  const eopts = [...document.querySelectorAll('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item, [role=listbox] [role=option]')]
    .map((e) => e.innerText.trim())
    .filter(Boolean);
  const warn = (root.innerText || '').match(/Không xác định[^\n.]+|Vui lòng chọn[^\n.]+/i)?.[0];
  return { title, opts, eopts, warn, text: (root.innerText || '').replace(/\s+/g, ' ').slice(0, 900) };
});

const unitOpts = [...(modal.opts || []), ...(modal.eopts || [])].filter(
  (t) => t && !/^(—|--|---|chọn|tìm)/i.test(t) && /UBND |HĐND |MTTQ|Ủy ban|Xã |Phường /i.test(t),
);
const uniq = [...new Set(unitOpts)];
const other = uniq.filter((t) => !/đình phong/i.test(t));
const sameUbnd = other.filter((t) => /\bUBND\b/i.test(t));
const wrong = other.filter((t) => /HĐND |Ủy ban MTTQ|MTTQ Việt Nam/i.test(t) && !/\bUBND\b/i.test(t));

const result = {
  at: new Date().toISOString(),
  base: BASE,
  user: USER,
  hs: opened,
  modalTitle: modal.title,
  warn: modal.warn || null,
  sameUbndCount: sameUbnd.length,
  sameUbndSample: sameUbnd.slice(0, 10),
  wrongCount: wrong.length,
  wrongSample: wrong.slice(0, 8),
  allSample: other.slice(0, 15),
  status: sameUbnd.length ? 'PASS' : uniq.length ? 'FAIL_WRONG_OR_EMPTY' : 'FAIL_NO_OPTIONS',
};
fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
