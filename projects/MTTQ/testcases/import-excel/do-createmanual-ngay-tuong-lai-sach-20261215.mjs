/**
 * Đo sạch: CreateManual «Đã giải quyết tại xã/phường» + Ngày tiếp nhận = 31/12/2026 (tương lai).
 * Form không có ô «ngày nộp kết quả» riêng — API gán submittedAt theo ReceivedAt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(repo, 'projects/MTTQ/results/import-excel/20261215-createmanual-ngay-nop-tuong-lai');
fs.mkdirSync(OUT, { recursive: true });
const MARK = 'QA-AUTOTEST';
const stamp = Date.now().toString(36).toUpperCase();
const CONTENT = `${MARK} CM-FUTURE-RECV ${stamp} hồ sơ đã giải quyết ngày tiếp nhận tương lai`;

async function pickEj2(page, selectId, reSource) {
  return page.evaluate(
    ({ selectId, reSource }) => {
      const el = document.getElementById(selectId);
      if (!el?.options) return { ok: false, reason: 'no-el ' + selectId };
      const re = new RegExp(reSource, 'i');
      const opts = [...el.options].filter((o) => o.value);
      const hit = opts.find((o) => re.test(o.textContent || ''));
      if (!hit) return { ok: false, reason: 'no-opt', sample: opts.slice(0, 8).map((o) => (o.textContent || '').trim()) };
      const inst = el.ej2_instances?.[0];
      if (inst) {
        if (inst.getModuleName && /multi/i.test(inst.getModuleName())) inst.value = [hit.value];
        else inst.value = hit.value;
        inst.dataBind?.();
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, text: (hit.textContent || '').trim().slice(0, 120) };
      }
      hit.selected = true;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, text: (hit.textContent || '').trim().slice(0, 120), via: 'native' };
    },
    { selectId, reSource },
  );
}

const started = new Date().toISOString();
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const userSel = page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"], input[name="username"], input[type="text"]').first();
const passSel = page.locator('#LoginInput_Password, input[name="LoginInput.Password"], input[name="password"], input[type="password"]').first();
await userSel.fill(process.env.MTTQ_ADMIN_USER || 'admin');
await passSel.fill(process.env.MTTQ_ADMIN_PASS || '');
await page.locator('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]').first().click();
await page.waitForLoadState('networkidle').catch(() => {});
await page.waitForTimeout(1500);

await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('#SenderFullName', { timeout: 30000 });

await page.fill('#SenderFullName', `${MARK} Nguyen CM-FUTURE ${stamp}`);
await page.fill('#SenderPhone', '0912345678');
await page.fill('#SenderEmail', `qa-cm-future-${stamp.toLowerCase()}@example.com`);
await page.fill('#SenderAddress', `${MARK} Xóm 3 Thục Phán`);
await page.fill('#Content', CONTENT);
await page.locator('#Proposal').fill(`${MARK} đề nghị`).catch(() => {});

const picks = {};
picks.HandlingLevel = await pickEj2(page, 'HandlingLevel', 'xã|phường');
await page.waitForTimeout(1000);
picks.AreaWardId = await pickEj2(page, 'AreaWardId', 'Thục Phán');
picks.CategoryId = await pickEj2(page, 'CategoryId', 'Chưa phân loại|LV00');
picks.CitizenAudienceIds = await pickEj2(page, 'CitizenAudienceIds', 'Công nhân|Nông dân');
picks.ReceptionSource = await pickEj2(page, 'ReceptionSource', 'Tiếp xúc cử tri|TXCT');
picks.SituationStatus = await pickEj2(page, 'SituationStatus', 'Đã giải quyết tại xã\\/phường');
await page.waitForTimeout(1500);
picks.Primary = await pickEj2(page, 'PrimaryOrganizationUnitId', 'Ủy ban MTTQ Việt Nam Phường Thục Phán|MTTQ.*Thục Phán');
if (!picks.Primary.ok) {
  picks.Primary = await pickEj2(page, 'PrimaryOrganizationUnitId', 'MTTQ.*Thục|Thục Phán.*MTTQ');
}

// Ngày tiếp nhận = tương lai 31/12/2026
await page.evaluate(() => {
  const hidden = document.getElementById('ReceivedAt');
  const visible = document.getElementById('cvReceivedAt');
  if (hidden) {
    hidden.value = '2026-12-31';
    hidden.dispatchEvent(new Event('input', { bubbles: true }));
    hidden.dispatchEvent(new Event('change', { bubbles: true }));
  }
  if (visible) {
    visible.value = '31/12/2026';
    visible.dispatchEvent(new Event('input', { bubbles: true }));
    visible.dispatchEvent(new Event('change', { bubbles: true }));
  }
});
const dateCheck = await page.evaluate(() => ({
  ReceivedAt: document.getElementById('ReceivedAt')?.value,
  cvReceivedAt: document.getElementById('cvReceivedAt')?.value,
}));

await page.fill('#ResultContent', `${MARK} Nội dung kết quả đã giải quyết — ngày tiếp nhận tương lai`);
await page.screenshot({ path: path.join(OUT, '05-truoc-luu-sach.png'), fullPage: true });

await page.locator('#CreateManualSubmitBtn').click();
await page.waitForTimeout(1500);
const vanTao = page.getByRole('button', { name: /Vẫn tạo hồ sơ này/i });
if (await vanTao.isVisible().catch(() => false)) {
  await vanTao.click();
  await page.waitForTimeout(2000);
}
await page.waitForLoadState('networkidle').catch(() => {});
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, '06-sau-luu-sach.png'), fullPage: true });

const url = page.url();
const bodyText = await page.locator('body').innerText();
const code = (bodyText.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null;
const id = (url.match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1] || null;

const report = {
  started,
  ended: new Date().toISOString(),
  url,
  code,
  id,
  picks,
  dateCheck,
  createdOk: !!(id || code) && !/httpStatusCode=400|Không thể hoàn tất/i.test(bodyText),
  bodyHead: bodyText.replace(/\s+/g, ' ').slice(0, 500),
};

const c = new Client('cm-future');
await c.login(process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS);

if (!report.id && report.code) {
  const q = new URLSearchParams({ AccessMode: 'Processing', Filter: report.code, MaxResultCount: '5', Sorting: 'CreationTime DESC' });
  const list = await c.json('GET', `/api/app/petition?${q}`);
  const hit = (list.data?.items || []).find((p) => p.code === report.code);
  if (hit) report.id = hit.id;
}

if (report.id) {
  const d = await c.json('GET', `/api/app/petition/${report.id}`);
  fs.writeFileSync(path.join(OUT, 'petition-api-future-recv.json'), JSON.stringify(d.data, null, 2), 'utf8');
  const pr = d.data?.processingResults?.[0] || null;
  report.api = {
    code: d.data?.code,
    status: d.data?.status,
    statusLabel: d.data?.statusLabel,
    workflowStage: d.data?.workflowStage,
    receivedAt: d.data?.receivedAt,
    creationTime: d.data?.creationTime,
    petitionResultContent: d.data?.petitionResultContent,
    resultSubmittedAt: pr?.submittedAt || null,
    stepName: pr?.stepName || null,
  };
  await c.json('POST', `/api/app/petition/${report.id}/soft-delete`, { reason: `${MARK} dọn CM-FUTURE-RECV` });
}

// dọn sót đúng marker
const q2 = new URLSearchParams({ AccessMode: 'Processing', Filter: 'CM-FUTURE-RECV', MaxResultCount: '20', Sorting: 'CreationTime DESC' });
const list2 = await c.json('GET', `/api/app/petition?${q2}`);
for (const p of list2.data?.items || []) {
  if (!String(p.contentPreview || p.title || '').includes('CM-FUTURE-RECV')) continue;
  await c.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: `${MARK} dọn CM-FUTURE-RECV` });
}
const again = await c.json('GET', `/api/app/petition?${q2}`);
report.cleanupRemain = (again.data?.items || []).filter((p) => String(p.contentPreview || '').includes('CM-FUTURE-RECV')).length;

report.verdict = report.createdOk
  ? `OBSERVED: CreateManual tạo được hồ sơ đã giải quyết với Ngày tiếp nhận ${report.api?.receivedAt || dateCheck.ReceivedAt} (tương lai so với ngày chạy ${started.slice(0, 10)}). submittedAt kết quả=${report.api?.resultSubmittedAt || '—'}.`
  : 'OBSERVED: không tạo được / lỗi form.';

const md = [];
md.push('# Đo CreateManual — hồ sơ đã giải quyết với ngày tiếp nhận tương lai');
md.push('');
md.push('## Dấu vân tay môi trường');
md.push(`- URL đã bắn vào: ${BASE}`);
md.push(`- Thời điểm: ${started} → ${report.ended}`);
md.push('- Tài khoản: admin');
md.push('');
md.push('## Quan sát form');
md.push('- CreateManual **không có** ô «Ngày nộp kết quả» riêng khi chọn «Đã giải quyết tại xã/phường».');
md.push('- Có ô «Ngày tiếp nhận» (`cvReceivedAt` / `Input.ReceivedAt`). API `processingResults[].submittedAt` theo bằng chứng trước = ngày tiếp nhận.');
md.push('');
md.push('## Kết quả');
md.push(`- ${report.verdict}`);
md.push(`- Mã: ${report.code || '—'} · id: ${report.id || '—'}`);
md.push(`- API: ${JSON.stringify(report.api || {})}`);
md.push(`- remain marker CM-FUTURE-RECV: ${report.cleanupRemain}`);
md.push('');
md.push('## Bằng chứng');
md.push('- `05-truoc-luu-sach.png` · `06-sau-luu-sach.png` · `petition-api-future-recv.json` · `REPORT-FUTURE-RECV.json`');
fs.writeFileSync(path.join(OUT, 'REPORT-FUTURE-RECV.md'), md.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT, 'REPORT-FUTURE-RECV.json'), JSON.stringify(report, null, 2), 'utf8');
await browser.close();
console.log(JSON.stringify(report, null, 2));
