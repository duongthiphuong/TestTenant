/**
 * HTTP: CreateManual đã giải quyết + ReceivedAt=2026-12-31 (tương lai).
 * Form không có ô ngày nộp kết quả — submittedAt API = ReceivedAt.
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
const { Client, BASE, parseForm, extractToken, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const OUT = path.join(repo, 'projects/MTTQ/results/import-excel/20261215-createmanual-ngay-nop-tuong-lai');
fs.mkdirSync(OUT, { recursive: true });
const MARK = 'QA-AUTOTEST';
const stamp = Date.now().toString(36).toUpperCase();
const CONTENT = `${MARK} CM-FUTURE-HTTP ${stamp} đã giải quyết ReceivedAt tương lai 2026-12-31`;
const FUTURE = '2026-12-31';

function firstReal(f) {
  return (f?.options || []).find((o) => o.value && String(o.value).trim());
}
function pick(f, re) {
  return (f?.options || []).find((o) => o.value && re.test(o.text || ''));
}

const started = new Date().toISOString();
const c = new Client('cm-fut-http');
const login = await c.login(process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS);
if (!login.ok) throw new Error('login fail');

const page = await c.get('/admin/Petitions/CreateManual');
if (isDenied(page) || page.status >= 400) throw new Error('CreateManual ' + page.status);
const html = await page.text();
const fields = parseForm(html);
const token = extractToken(html);

const payload = {};
for (const [name, f] of Object.entries(fields)) {
  if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
  payload[name] = f.value ?? '';
}
for (const [name, f] of Object.entries(fields)) {
  if (f.type !== 'select' || payload[name]) continue;
  const p = firstReal(f);
  if (p) payload[name] = p.value;
}

payload['Input.SenderFullName'] = `${MARK} Nguyen CM-HTTP ${stamp}`;
payload['Input.SenderPhone'] = '0912345678';
payload['Input.SenderEmail'] = `qa-cm-http-${stamp.toLowerCase()}@example.com`;
payload['Input.SenderAddress'] = `${MARK} Xóm 3 Thục Phán`;
payload['Input.Content'] = CONTENT;
payload['Input.Proposal'] = `${MARK} đề nghị`;
payload['Input.ResultContent'] = `${MARK} Nội dung kết quả — ReceivedAt tương lai`;
payload['Input.ReceivedAt'] = FUTURE;

const lv = fields['Input.HandlingLevel'];
if (lv) {
  const o = pick(lv, /xã|phường/i);
  if (o) payload['Input.HandlingLevel'] = o.value;
}
const ward = fields['Input.AreaWardId'];
if (ward) {
  const o = pick(ward, /Thục Phán/i) || firstReal(ward);
  if (o) payload['Input.AreaWardId'] = o.value;
}
const cat = fields['Input.CategoryId'];
if (cat) {
  const o = pick(cat, /Chưa phân loại|LV00/i) || firstReal(cat);
  if (o) payload['Input.CategoryId'] = o.value;
}
const aud = fields['Input.CitizenAudienceIds'];
if (aud) {
  const o = pick(aud, /Công nhân|Nông dân/i) || firstReal(aud);
  if (o) payload['Input.CitizenAudienceIds'] = o.value;
}
const src = fields['Input.ReceptionSource'];
if (src) {
  const o = pick(src, /Tiếp xúc cử tri|TXCT/i) || firstReal(src);
  if (o) payload['Input.ReceptionSource'] = o.value;
}
const sit = fields['Input.SituationStatus'];
const sitO = sit ? pick(sit, /Đã giải quyết tại xã\/phường/i) : null;
if (!sitO) throw new Error('no situation option');
payload['Input.SituationStatus'] = sitO.value;

const primaryName = 'Input.PrimaryOrganizationUnitId' in payload ? 'Input.PrimaryOrganizationUnitId' : 'Input.PrimaryOrganizationId';
const primary = fields[primaryName];
if (primary) {
  const o =
    pick(primary, /Ủy ban MTTQ Việt Nam Phường Thục Phán/i) ||
    pick(primary, /MTTQ.*Thục Phán/i) ||
    firstReal(primary);
  if (o) payload[primaryName] = o.value;
}

payload.__RequestVerificationToken = token;
fs.writeFileSync(path.join(OUT, 'payload-future-http.json'), JSON.stringify(payload, null, 2), 'utf8');

const res = await c.postMultipart('/admin/Petitions/CreateManual', payload, {
  Referer: `${BASE}/admin/Petitions/CreateManual`,
});
const body = await res.text();
const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1] || null;
const code = (body.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null;

const report = {
  started,
  ended: null,
  status: res.status,
  finalUrl: res.finalUrl,
  id,
  code,
  createdOk: res.status < 400 && !!(id || code),
};

if (!report.id && report.code) {
  const q = new URLSearchParams({ AccessMode: 'Processing', Filter: report.code, MaxResultCount: '5', Sorting: 'CreationTime DESC' });
  const list = await c.json('GET', `/api/app/petition?${q}`);
  report.id = (list.data?.items || []).find((p) => p.code === report.code)?.id || null;
}

if (report.id) {
  const d = await c.json('GET', `/api/app/petition/${report.id}`);
  fs.writeFileSync(path.join(OUT, 'petition-api-future-http.json'), JSON.stringify(d.data, null, 2), 'utf8');
  const pr = d.data?.processingResults?.[0];
  report.api = {
    code: d.data?.code,
    status: d.data?.status,
    statusLabel: d.data?.statusLabel,
    workflowStage: d.data?.workflowStage,
    receivedAt: d.data?.receivedAt,
    creationTime: d.data?.creationTime,
    resultSubmittedAt: pr?.submittedAt,
    stepName: pr?.stepName,
    resultContent: d.data?.petitionResultContent,
  };

  // screenshot chi tiết
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pw = await ctx.newPage();
  await pw.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await pw.waitForTimeout(800);
  await pw.locator('input[type="text"], input[name*="UserName"], input[name*="Email"]').first().fill(process.env.MTTQ_ADMIN_USER || 'admin');
  await pw.locator('input[type="password"]').first().fill(process.env.MTTQ_ADMIN_PASS || '');
  await pw.locator('button[type="submit"]').first().click();
  await pw.waitForTimeout(2000);
  await pw.goto(`${BASE}/admin/Petitions/Detail/${report.id}`, { waitUntil: 'domcontentloaded' });
  await pw.waitForTimeout(1500);
  await pw.screenshot({ path: path.join(OUT, '07-chi-tiet-future-http.png'), fullPage: true });
  await browser.close();

  await c.json('POST', `/api/app/petition/${report.id}/soft-delete`, { reason: `${MARK} dọn CM-FUTURE-HTTP` });
}

const q2 = new URLSearchParams({ AccessMode: 'Processing', Filter: 'CM-FUTURE-HTTP', MaxResultCount: '20', Sorting: 'CreationTime DESC' });
const list2 = await c.json('GET', `/api/app/petition?${q2}`);
for (const p of list2.data?.items || []) {
  if (!String(p.contentPreview || '').includes('CM-FUTURE-HTTP')) continue;
  await c.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: `${MARK} dọn CM-FUTURE-HTTP` });
}
const again = await c.json('GET', `/api/app/petition?${q2}`);
report.cleanupRemain = (again.data?.items || []).filter((p) => String(p.contentPreview || '').includes('CM-FUTURE-HTTP')).length;
report.ended = new Date().toISOString();
report.verdict = report.createdOk
  ? `OBSERVED: CreateManual lưu hồ sơ đã giải quyết với ReceivedAt=${report.api?.receivedAt}, submittedAt=${report.api?.resultSubmittedAt}, status=${report.api?.statusLabel}.`
  : 'OBSERVED: không tạo được.';

fs.writeFileSync(
  path.join(OUT, 'REPORT-FUTURE-HTTP.md'),
  [
    '# Đo CreateManual HTTP — đã giải quyết + ngày tiếp nhận tương lai',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${BASE}`,
    `- Thời điểm: ${started} → ${report.ended}`,
    '- Tài khoản: admin',
    '',
    '## Kết quả',
    `- ${report.verdict}`,
    `- Mã: ${report.code} · id: ${report.id}`,
    `- API: ${JSON.stringify(report.api || {})}`,
    `- remain: ${report.cleanupRemain}`,
    '',
    '## Bằng chứng',
    '- `payload-future-http.json` · `petition-api-future-http.json` · `07-chi-tiet-future-http.png`',
  ].join('\n'),
  'utf8',
);
fs.writeFileSync(path.join(OUT, 'REPORT-FUTURE-HTTP.json'), JSON.stringify(report, null, 2), 'utf8');
console.log(JSON.stringify(report, null, 2));
