/**
 * Mở Chrome, đọc cấu hình SLA và nút Hủy trên quy trình tỉnh,
 * đo khung nội dung dài, đối chiếu hạn xử lý.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { chromium } = require(process.env.TEMP + '/qc-browser/node_modules/playwright-core');
const { Client, BASE } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const OUT = path.join(repo, 'projects/MTTQ/results/hoso/20261003-int04/browser');
fs.mkdirSync(OUT, { recursive: true });

const admin = new Client('admin');
if (!(await admin.login(process.env.MTTQ_ADMIN_USER, process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin');
async function idOf(code) {
  const r = await admin.json('GET', '/api/app/petition?' + new URLSearchParams({
    accessMode: 'All', filter: code, status: '', categoryId: '', handlingLevel: '',
    assignedOrganizationUnitId: '', fromDate: '', toDate: '', overdueOnly: 'false',
    includeDeleted: 'false', sorting: 'CreationTime DESC', skipCount: '0', maxResultCount: '5',
  }));
  return (r.data?.items || []).find((x) => x.petitionId === code)?.id || '';
}
const ids = {
  dai: await idOf('KN-20261003-178B5F63'),
  ban: await idOf('KN-20261003-57497E5B'),
  mttq: await idOf('KN-20261003-FE6F0F6F'),
  hdnd: await idOf('KN-20261003-AC96A1C4'),
};

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: false,
  args: ['--start-maximized'],
});
const page = await browser.newPage({ viewport: null });
const jsonHits = [];
page.on('response', (res) => {
  const url = res.url();
  if (!/workflow|sla|step/i.test(url)) return;
  const ct = res.headers()['content-type'] || '';
  if (!/json/i.test(ct)) return;
  res.json().then((body) => {
    jsonHits.push({ url: url.replace(BASE, ''), keys: body && typeof body === 'object' ? Object.keys(body).slice(0, 12) : [], body });
  }).catch(() => {});
});

await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', process.env.MTTQ_ADMIN_USER);
await page.fill('input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS);
await Promise.all([
  page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 30000 }),
  page.click('button[type="submit"]'),
]);

await page.goto(`${BASE}/admin/WorkflowConfig/Edit/QT_TINH`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5000);
const wfText = await page.locator('body').innerText();
fs.writeFileSync(path.join(OUT, 'quy-trinh.txt'), wfText);
await page.screenshot({ path: path.join(OUT, 'quy-trinh.png'), timeout: 8000 }).catch((e) => fs.writeFileSync(path.join(OUT, 'shot-loi.txt'), String(e)));

const steps = page.locator('text=/B1|Ban dân chủ|Phân loại tại MTTQ|Phân loại tại HĐND/');
const stepCount = await steps.count();

async function readOpenStep() {
  return page.evaluate(() => {
    const t = document.body.innerText;
    const slaOn = /Áp dụng SLA[\s\S]{0,80}/.exec(t);
    const days = /Số ngày SLA\s*([0-9]+|—|-)?/.exec(t);
    const warn = /Cảnh báo trước\s*([0-9]+)?/.exec(t);
    const huy = /Hủy tiếp nhận/.test(t);
    const checks = [...document.querySelectorAll('input[type="checkbox"], input[type="radio"]')].map((el) => ({
      name: el.name || el.id,
      checked: el.checked,
      label: (el.closest('label') || el.parentElement)?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 80) || '',
    })).filter((x) => /sla|hủy|huy/i.test(`${x.name} ${x.label}`));
    return { slaOn: slaOn ? slaOn[0].replace(/\s+/g, ' ') : '', days: days ? days[0] : '', warn: warn ? warn[0] : '', huy, checks };
  });
}

const stepReads = [];
const clickable = page.locator('.list-group-item, [data-step-code], .cv-step, button, a').filter({ hasText: /Ban dân chủ MTTQ tỉnh tiếp nhận|Phân loại tại MTTQ|Phân loại tại HĐND/ });
const nClick = await clickable.count();
for (let i = 0; i < Math.min(nClick, 6); i++) {
  const label = (await clickable.nth(i).innerText()).replace(/\s+/g, ' ').trim().slice(0, 80);
  await clickable.nth(i).click().catch(() => {});
  await page.waitForTimeout(800);
  const tab = page.getByText('SLA', { exact: true });
  if (await tab.count()) await tab.first().click().catch(() => {});
  await page.waitForTimeout(500);
  stepReads.push({ i, label, ...(await readOpenStep()) });
  await page.screenshot({ path: path.join(OUT, `buoc-${i}.png`), timeout: 8000 }).catch(() => {});
}

function visibleButtons() {
  return page.evaluate(() => [...document.querySelectorAll('button, a.btn, a')].filter((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || s.display === 'none') return false;
    if (el.closest('.modal') && !el.closest('.modal.show')) return false;
    return true;
  }).map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 80));
}

async function docDetail(name, id) {
  await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), timeout: 8000 }).catch(() => {});
  const text = await page.locator('body').innerText();
  const buttons = await visibleButtons();
  const layout = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('div, p, textarea')];
    const hit = nodes.find((el) => (el.innerText || '').includes('QA-AUTOTEST noi dung dai') && el.innerText.length < 4000);
    if (!hit) return { found: false };
    const r = hit.getBoundingClientRect();
    const next = hit.nextElementSibling;
    const nr = next ? next.getBoundingClientRect() : null;
    const pageOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    return {
      found: true,
      tag: hit.tagName,
      className: String(hit.className).slice(0, 120),
      clientWidth: hit.clientWidth,
      scrollWidth: hit.scrollWidth,
      overflowX: getComputedStyle(hit).overflowX,
      pageOverflow,
      rect: { w: Math.round(r.width), h: Math.round(r.height) },
      overlap: nr ? r.bottom > nr.top + 2 && nr.height > 0 : false,
      textLen: (hit.innerText || '').length,
    };
  });
  const han = (text.match(/Hạn xử lý\s+(.{1,40})/) || [])[1] || '';
  const donVi = (text.match(/Đơn vị đang xử lý\s+(.{3,80})/) || [])[1] || '';
  const giaiDoan = (text.match(/Giai đoạn\s+(.{3,120})/) || [])[1] || '';
  const ngay = (text.match(/Ngày tiếp nhận\s+(\d{2}\/\d{2}\/\d{4})/) || [])[1] || '';
  return {
    name, id,
    donVi: donVi.split('\n')[0],
    giaiDoan: giaiDoan.split('\n')[0],
    han: han.split('\n')[0],
    ngay,
    huyVisible: buttons.filter((b) => /hủy/i.test(b)),
    nut: buttons.filter((b) => /Gửi MTTQ|Chuyển HĐND|Quay lại|Trả kết quả|Hủy|Chuyển xử lý/i.test(b)),
    layout,
  };
}

const details = [];
for (const [name, id] of Object.entries(ids)) {
  if (!id) { details.push({ name, missing: true }); continue; }
  details.push(await docDetail(name, id));
}

const slimHits = jsonHits.map((h) => ({ url: h.url, keys: h.keys, sample: JSON.stringify(h.body).slice(0, 500) }));
const out = { ids, stepCount, nClick, stepReads, details, api: slimHits.map((h) => h.url) };
fs.writeFileSync(path.join(OUT, 'do.json'), JSON.stringify({ ...out, rawApi: jsonHits }, null, 2));
fs.writeFileSync(path.join(OUT, 'tom-tat.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
