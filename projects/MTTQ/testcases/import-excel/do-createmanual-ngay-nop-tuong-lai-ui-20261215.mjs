/**
 * Đo UI CreateManual: chọn «Đã giải quyết tại xã/phường», điền ngày nộp kết quả 2026-12-31, Lưu.
 * Bắt buộc quan sát field ngày trên form sau khi đổi tình trạng (có thể hiện động).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(repo, 'projects/MTTQ/results/import-excel/20261215-createmanual-ngay-nop-tuong-lai');
fs.mkdirSync(OUT, { recursive: true });
const MARK = 'QA-AUTOTEST';
const stamp = Date.now().toString(36).toUpperCase();
const CONTENT = `${MARK} CM-UI ngày nộp tương lai ${stamp}`;

async function pickEj2(page, selectId, reSource) {
  return page.evaluate(
    ({ selectId, reSource }) => {
      const el = document.getElementById(selectId);
      if (!el?.options) return { ok: false, reason: 'no-el ' + selectId };
      const re = new RegExp(reSource, 'i');
      const opts = [...el.options].filter((o) => o.value);
      const hit = opts.find((o) => re.test(o.textContent || '')) || null;
      if (!hit) return { ok: false, reason: 'no-opt', sample: opts.slice(0, 5).map((o) => (o.textContent || '').trim()) };
      const inst = el.ej2_instances?.[0];
      if (inst) {
        if (inst.getModuleName && /multi/i.test(inst.getModuleName())) inst.value = [hit.value];
        else inst.value = hit.value;
        inst.dataBind?.();
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, text: (hit.textContent || '').trim().slice(0, 100) };
      }
      hit.selected = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, text: (hit.textContent || '').trim().slice(0, 100), via: 'native' };
    },
    { selectId, reSource },
  );
}

async function listDateish(page) {
  return page.evaluate(() => {
    const nodes = [...document.querySelectorAll('input, select, textarea, [name], [id]')];
    const out = [];
    for (const el of nodes) {
      const name = el.getAttribute('name') || '';
      const id = el.id || '';
      const label =
        (id && document.querySelector(`label[for="${id}"]`)?.textContent) ||
        el.closest('.form-group, .mb-3, .e-float-input, .row')?.querySelector('label')?.textContent ||
        '';
      const blob = `${name} ${id} ${label} ${el.placeholder || ''}`.toLowerCase();
      if (!/ngày|date|result|nộp|kết quả|văn bản|received|submit/i.test(blob)) continue;
      out.push({
        tag: el.tagName,
        type: el.getAttribute('type') || '',
        name,
        id,
        label: (label || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        value: el.value || '',
        visible: !!(el.offsetParent || el.getClientRects().length),
      });
    }
    return out;
  });
}

const started = new Date().toISOString();
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', process.env.MTTQ_ADMIN_USER || 'admin');
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS || '');
await page.click('button[type="submit"]');
await page.waitForLoadState('networkidle').catch(() => {});

await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);

await page.fill('#SenderFullName, input[name="Input.SenderFullName"]', `${MARK} Nguyen CMUI ${stamp}`);
await page.fill('#SenderPhone, input[name="Input.SenderPhone"]', '0912345678');
await page.fill('#SenderEmail, input[name="Input.SenderEmail"]', `qa-cmui-${stamp.toLowerCase()}@example.com`);
await page.fill('#SenderAddress, input[name="Input.SenderAddress"]', `${MARK} Xóm 3 Thục Phán`);
await page.fill('#Content, textarea[name="Input.Content"]', CONTENT);
const prop = page.locator('#Proposal, textarea[name="Input.Proposal"]');
if (await prop.count()) await prop.fill(`${MARK} đề nghị`);

const picks = {};
picks.HandlingLevel = await pickEj2(page, 'HandlingLevel', 'xã|phường');
await page.waitForTimeout(800);
picks.AreaWardId = await pickEj2(page, 'AreaWardId', 'Thục Phán');
picks.CategoryId = await pickEj2(page, 'CategoryId', 'Chưa phân loại|LV00');
picks.CitizenAudienceIds = await pickEj2(page, 'CitizenAudienceIds', 'Công nhân|Nông dân');
picks.ReceptionSource = await pickEj2(page, 'ReceptionSource', 'Tiếp xúc cử tri|TXCT');
picks.SituationStatus = await pickEj2(page, 'SituationStatus', 'Đã giải quyết tại xã\\/phường');
await page.waitForTimeout(2000);

const beforePrimary = await listDateish(page);
await page.screenshot({ path: path.join(OUT, '02-sau-chon-da-giai-quyet.png'), fullPage: true });

picks.Primary = await pickEj2(page, 'PrimaryOrganizationUnitId', 'Thục Phán|MTTQ');
if (!picks.Primary.ok) picks.Primary = await pickEj2(page, 'PrimaryOrganizationId', 'Thục Phán|MTTQ');
await page.waitForTimeout(1000);

// Điền kết quả
const resultBox = page.locator('#ResultContent, textarea[name="Input.ResultContent"]');
if (await resultBox.count()) await resultBox.fill(`${MARK} Nội dung kết quả CM-UI tương lai`);

// Tìm ô ngày nộp / ngày văn bản / ngày kết quả
const dateish = await listDateish(page);
fs.writeFileSync(path.join(OUT, 'ui-date-fields.json'), JSON.stringify({ beforePrimary, after: dateish, picks }, null, 2), 'utf8');

const fillLog = [];
for (const f of dateish) {
  const label = `${f.label} ${f.name} ${f.id}`;
  if (!/nộp|kết quả|result|văn bản|ngay.*kq|ResultDate|Submitted/i.test(label) && !/Received/i.test(label)) continue;
  const loc = f.name
    ? page.locator(`[name="${f.name}"]`).first()
    : f.id
      ? page.locator(`#${f.id}`).first()
      : null;
  if (!loc || !(await loc.count())) continue;
  const val = /Received|tiếp nhận/i.test(label) ? '10/04/2026' : '31/12/2026';
  try {
    await loc.fill(val, { force: true });
    fillLog.push({ name: f.name || f.id, label: f.label, val, ok: true });
  } catch (e) {
    // EJ2 datepicker
    try {
      await loc.click({ force: true });
      await page.keyboard.type(val);
      await page.keyboard.press('Enter');
      fillLog.push({ name: f.name || f.id, label: f.label, val, ok: true, via: 'type' });
    } catch (e2) {
      fillLog.push({ name: f.name || f.id, label: f.label, val, ok: false, err: String(e2).slice(0, 120) });
    }
  }
}

// Thử set bằng evaluate mọi input có chữ ngày nộp
const setByEval = await page.evaluate(() => {
  const wanted = [];
  for (const el of document.querySelectorAll('input')) {
    const wrap = el.closest('.form-group, .mb-3, .col, .row, .e-float-input')?.innerText || '';
    const name = el.name || el.id || '';
    if (/ngày nộp|ngày.*kết quả|ngày văn bản|Result.*Date|Submitted/i.test(wrap + ' ' + name)) {
      el.value = '2026-12-31';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      wanted.push({ name, wrap: wrap.replace(/\s+/g, ' ').slice(0, 100), value: el.value });
    }
    if (/ngày tiếp nhận|ReceivedAt/i.test(wrap + ' ' + name)) {
      el.value = '2026-04-10';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      wanted.push({ name, wrap: wrap.replace(/\s+/g, ' ').slice(0, 100), value: el.value, role: 'received' });
    }
  }
  return wanted;
});
fillLog.push({ evalSet: setByEval });

await page.screenshot({ path: path.join(OUT, '03-truoc-luu.png'), fullPage: true });

await page.getByRole('button', { name: /^lưu$/i }).first().click();
await page.waitForTimeout(2000);
const vanTao = page.getByRole('button', { name: /Vẫn tạo hồ sơ này/i });
if (await vanTao.isVisible().catch(() => false)) {
  await vanTao.click();
  await page.waitForTimeout(2000);
}
await page.waitForLoadState('networkidle').catch(() => {});
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, '04-sau-luu.png'), fullPage: true });

const url = page.url();
const bodyText = await page.locator('body').innerText();
const codeMatch = bodyText.match(/KN-\d{8}-[A-F0-9]+/);
const idMatch = url.match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);

const report = {
  started,
  ended: new Date().toISOString(),
  url,
  code: codeMatch?.[0] || null,
  id: idMatch?.[1] || null,
  picks,
  fillLog,
  dateishCount: dateish.length,
  bodyHead: bodyText.replace(/\s+/g, ' ').slice(0, 600),
  createdOk: !!(idMatch || codeMatch),
};

// Đọc API nếu có id
if (report.id) {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
  const c = new Client('admin-cleanup');
  await c.login(process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS);
  const d = await c.json('GET', `/api/app/petition/${report.id}`);
  fs.writeFileSync(path.join(OUT, 'petition-api-ui.json'), JSON.stringify(d.data, null, 2), 'utf8');
  report.api = {
    status: d.data?.status,
    statusLabel: d.data?.statusLabel,
    receivedAt: d.data?.receivedAt,
    petitionResultContent: d.data?.petitionResultContent,
    processingResults: d.data?.processingResults,
  };
  // dọn chỉ hồ sơ này + filter nội dung CM-UI
  await c.json('POST', `/api/app/petition/${report.id}/soft-delete`, { reason: `${MARK} dọn CM-UI ngày tương lai` });
  const q = new URLSearchParams({
    AccessMode: 'Processing',
    Filter: 'CM-UI ngày nộp tương lai',
    MaxResultCount: '20',
    Sorting: 'CreationTime DESC',
  });
  const list = await c.json('GET', `/api/app/petition?${q}`);
  let remain = 0;
  for (const p of list.data?.items || []) {
    if (!String(p.contentPreview || '').includes('CM-UI ngày nộp tương lai') && !String(p.title || '').includes('CM-UI')) continue;
    await c.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: `${MARK} dọn CM-UI` });
  }
  const again = await c.json('GET', `/api/app/petition?${q}`);
  remain = (again.data?.items || []).filter((p) => String(p.contentPreview || '').includes('CM-UI ngày nộp tương lai')).length;
  report.cleanup = { id: report.id, remain };
}

fs.writeFileSync(path.join(OUT, 'REPORT-UI.json'), JSON.stringify(report, null, 2), 'utf8');
await browser.close();
console.log(JSON.stringify(report, null, 2));
