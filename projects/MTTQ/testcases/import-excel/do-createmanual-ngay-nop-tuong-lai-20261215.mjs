/**
 * Đo CreateManual: tình trạng «Đã giải quyết tại xã/phường» + ngày nộp kết quả tương lai.
 * Evidence → results/import-excel/20261215-createmanual-ngay-nop-tuong-lai/
 * Dọn soft-delete QA-AUTOTEST sau đo.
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

const TARGET = 'https://ubmattran-caobang.ddns.net';
const OUT = path.join(repo, 'projects/MTTQ/results/import-excel/20261215-createmanual-ngay-nop-tuong-lai');
fs.mkdirSync(OUT, { recursive: true });

const MARK = 'QA-AUTOTEST';
const CONTENT = `${MARK} CreateManual ngày nộp kết quả tương lai 2026-12-31 — L-95 đối chứng`;
const FUTURE = '2026-12-31';
const RECEIVED = '2026-04-10';

function firstRealOption(f) {
  return (f?.options || []).find((o) => o.value && String(o.value).trim());
}
function pickByText(f, re) {
  return (f?.options || []).find((o) => o.value && re.test(o.text || ''));
}
function plain(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function softDeleteAll(api) {
  const q = new URLSearchParams({
    AccessMode: 'Processing',
    Filter: MARK,
    IncludeDeleted: 'false',
    MaxResultCount: '50',
    Sorting: 'CreationTime DESC',
  });
  const list = await api.json('GET', `/api/app/petition?${q}`);
  const items = (list.data?.items || []).filter(
    (p) =>
      String(p.title || '').startsWith(MARK) ||
      String(p.senderDisplayName || '').startsWith(MARK) ||
      String(p.contentPreview || '').includes(MARK),
  );
  const deleted = [];
  for (const p of items) {
    await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: `${MARK} dọn CreateManual ngày tương lai` });
    deleted.push(p.code || p.id);
  }
  const again = await api.json('GET', `/api/app/petition?${q}`);
  const remain = (again.data?.items || []).filter(
    (p) =>
      String(p.title || '').startsWith(MARK) ||
      String(p.senderDisplayName || '').startsWith(MARK) ||
      String(p.contentPreview || '').includes(MARK),
  ).length;
  return { deleted, remain };
}

const started = new Date().toISOString();
const report = {
  env: { url: BASE, expected: TARGET, account: 'admin', started },
  gate: {},
  formFields: [],
  create: {},
  afterSave: {},
  cleanup: {},
};

if (!BASE.includes('ubmattran-caobang')) {
  console.error('Sai hệ — BASE=', BASE);
  process.exit(2);
}

const c = new Client('admin');
const login = await c.login(process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS);
report.gate.login = !!login.ok;
if (!login.ok) {
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  throw new Error('login fail: ' + (login.reason || ''));
}

const page = await c.get('/admin/Petitions/CreateManual');
report.gate.createManualHttp = page.status;
if (isDenied(page) || page.status >= 400) {
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  throw new Error('CreateManual denied ' + page.status);
}
const html0 = await page.text();
const fields = parseForm(html0);
const token = extractToken(html0);
report.formFields = Object.keys(fields)
  .filter((n) => /^Input\./.test(n) || /Result|Date|Situation|Primary|Received/i.test(n))
  .sort()
  .map((n) => {
    const f = fields[n];
    return {
      name: n,
      type: f.type,
      value: f.value ?? '',
      options: (f.options || []).slice(0, 20).map((o) => ({ value: o.value, text: (o.text || '').trim().slice(0, 80) })),
    };
  });
fs.writeFileSync(path.join(OUT, 'form-fields.json'), JSON.stringify(report.formFields, null, 2), 'utf8');

const payload = {};
for (const [name, f] of Object.entries(fields)) {
  if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
  payload[name] = f.value ?? '';
}
for (const [name, f] of Object.entries(fields)) {
  if (f.type !== 'select' || payload[name]) continue;
  const pick = firstRealOption(f);
  if (pick) payload[name] = pick.value;
}

const stamp = Date.now().toString(36).toUpperCase();
payload['Input.SenderFullName'] = `${MARK} Nguyen Van Future ${stamp}`;
payload['Input.SenderPhone'] = '0912345678';
payload['Input.SenderEmail'] = `qa-autotest-future-${stamp.toLowerCase()}@example.com`;
payload['Input.SenderAddress'] = `${MARK} Xóm 3, Phường Thục Phán`;
payload['Input.Content'] = CONTENT;
payload['Input.Proposal'] = `${MARK} đề nghị cấp sổ đỏ`;
payload['Input.ResultContent'] = `${MARK} Nội dung kết quả CreateManual ngày tương lai`;
if ('Input.ResultDocumentNumber' in payload) payload['Input.ResultDocumentNumber'] = 'QĐ số 12/2026';
if ('Input.SourceNote' in payload) payload['Input.SourceNote'] = `${MARK} đo CreateManual L-95`;

// Cấp xã/phường
const lv = fields['Input.HandlingLevel'];
if (lv?.type === 'select') {
  const opt = pickByText(lv, /xã|phường/i) || firstRealOption(lv);
  if (opt) payload['Input.HandlingLevel'] = opt.value;
}
const ward = fields['Input.AreaWardId'];
if (ward?.type === 'select') {
  const opt = pickByText(ward, /Thục Phán/i) || firstRealOption(ward);
  if (opt) payload['Input.AreaWardId'] = opt.value;
}
const cat = fields['Input.CategoryId'];
if (cat?.type === 'select') {
  const opt = pickByText(cat, /Chưa phân loại|LV00/i) || firstRealOption(cat);
  if (opt) payload['Input.CategoryId'] = opt.value;
}
const aud = fields['Input.CitizenAudienceIds'];
if (aud?.type === 'select') {
  const opt = pickByText(aud, /Công nhân|Nông dân|cử tri/i) || firstRealOption(aud);
  if (opt) payload['Input.CitizenAudienceIds'] = opt.value;
}
const src = fields['Input.ReceptionSource'];
if (src?.type === 'select') {
  const opt = pickByText(src, /Tiếp xúc cử tri|TXCT/i) || firstRealOption(src);
  if (opt) payload['Input.ReceptionSource'] = opt.value;
}

const sit = fields['Input.SituationStatus'];
const sitOpt = sit?.type === 'select' ? pickByText(sit, /Đã giải quyết tại xã\/phường/i) : null;
if (!sitOpt) {
  report.create = { ok: false, reason: 'không có option Đã giải quyết tại xã/phường' };
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  throw new Error(report.create.reason);
}
payload['Input.SituationStatus'] = sitOpt.value;

const primary = fields['Input.PrimaryOrganizationUnitId'] || fields['Input.PrimaryOrganizationId'];
const primaryName = fields['Input.PrimaryOrganizationUnitId']
  ? 'Input.PrimaryOrganizationUnitId'
  : fields['Input.PrimaryOrganizationId']
    ? 'Input.PrimaryOrganizationId'
    : null;
if (primaryName && primary?.type === 'select') {
  const opt =
    pickByText(primary, /MTTQ.*Thục Phán|Ủy ban MTTQ Việt Nam Phường Thục Phán/i) ||
    pickByText(primary, /Thục Phán/i) ||
    firstRealOption(primary);
  if (opt) payload[primaryName] = opt.value;
}

// Ngày tiếp nhận / ngày nộp kết quả — dò tên field
const dateCandidates = Object.keys(payload).filter((n) => /Date|Received|Result|Submitted|Nop/i.test(n));
report.dateFieldCandidates = dateCandidates;
for (const n of dateCandidates) {
  if (/Received|Reception|TiepNhan|ReceivedAt/i.test(n) && !/Result/i.test(n)) payload[n] = RECEIVED;
  if (/Result.*Date|Submitted|NopKetQua|PetitionResultDate|ResultDate/i.test(n)) payload[n] = FUTURE;
}
// Fallback common ABP names
for (const n of [
  'Input.ReceivedAt',
  'Input.ReceptionDate',
  'Input.ReceivedDate',
  'Input.ResultSubmittedAt',
  'Input.ResultDate',
  'Input.PetitionResultDate',
  'Input.ResultSubmittedDate',
  'Input.ResolutionDate',
]) {
  if (n in payload) {
    if (/Received|Reception/i.test(n)) payload[n] = RECEIVED;
    else payload[n] = FUTURE;
  }
}

payload.__RequestVerificationToken = token;
fs.writeFileSync(path.join(OUT, 'payload-sent.json'), JSON.stringify(payload, null, 2), 'utf8');

const res = await c.postMultipart('/admin/Petitions/CreateManual', payload, {
  Referer: `${BASE}/admin/Petitions/CreateManual`,
});
const body = await res.text();
const text = plain(body);
const idMatch = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
const codeMatch = body.match(/KN-\d{8}-[A-F0-9]+/) || text.match(/KN-\d{8}-[A-F0-9]+/);
const errHints = text.match(/(ngày|tương lai|không hợp lệ|lỗi|bắt buộc)[^.!]{0,80}/gi) || [];
report.create = {
  ok: res.status < 400 && !!(idMatch || codeMatch),
  status: res.status,
  finalUrl: res.finalUrl,
  id: idMatch?.[1] || null,
  code: codeMatch?.[0] || null,
  plainHead: text.slice(0, 500),
  errHints: errHints.slice(0, 10),
};
fs.writeFileSync(path.join(OUT, 'create-response.html'), body.slice(0, 200_000), 'utf8');

let detail = null;
if (report.create.id) {
  detail = await c.json('GET', `/api/app/petition/${report.create.id}`);
  report.afterSave = {
    code: detail.data?.code,
    status: detail.data?.status,
    statusLabel: detail.data?.statusDisplayName || detail.data?.statusLabel,
    workflowStage: detail.data?.workflowStage,
    receivedAt: detail.data?.receivedAt,
    resultSubmittedAt: detail.data?.resultSubmittedAt || detail.data?.petitionResultSubmittedAt || detail.data?.resultDate,
    rawKeys: Object.keys(detail.data || {}).filter((k) => /date|result|status|received/i.test(k)),
    snippet: {
      code: detail.data?.code,
      status: detail.data?.status,
      receivedAt: detail.data?.receivedAt,
      creationTime: detail.data?.creationTime,
    },
  };
  // dump full for evidence of dates
  fs.writeFileSync(path.join(OUT, 'petition-api.json'), JSON.stringify(detail.data, null, 2), 'utf8');
} else if (report.create.code) {
  const q = new URLSearchParams({
    AccessMode: 'Processing',
    Filter: report.create.code,
    MaxResultCount: '5',
    Sorting: 'CreationTime DESC',
  });
  const list = await c.json('GET', `/api/app/petition?${q}`);
  const hit = (list.data?.items || []).find((p) => p.code === report.create.code);
  if (hit) {
    report.create.id = hit.id;
    const d = await c.json('GET', `/api/app/petition/${hit.id}`);
    fs.writeFileSync(path.join(OUT, 'petition-api.json'), JSON.stringify(d.data, null, 2), 'utf8');
    report.afterSave = {
      code: d.data?.code,
      status: d.data?.status,
      receivedAt: d.data?.receivedAt,
      rawKeys: Object.keys(d.data || {}).filter((k) => /date|result|status|received/i.test(k)),
    };
  }
}

// Ảnh UI bằng Playwright (login cookie jar → storage không dễ; login lại)
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const pw = await context.newPage();
await pw.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
await pw.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress', process.env.MTTQ_ADMIN_USER || 'admin');
await pw.fill('input[name="LoginInput.Password"], #LoginInput_Password', process.env.MTTQ_ADMIN_PASS || '');
await pw.click('button[type="submit"]');
await pw.waitForLoadState('networkidle').catch(() => {});
if (report.create.id) {
  await pw.goto(`${BASE}/admin/Petitions/Detail/${report.create.id}`, { waitUntil: 'domcontentloaded' });
  await pw.waitForTimeout(1500);
  await pw.screenshot({ path: path.join(OUT, '01-chi-tiet-sau-tao.png'), fullPage: true });
} else {
  await pw.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
  await pw.waitForTimeout(1000);
  await pw.screenshot({ path: path.join(OUT, '01-createmanual-fail-or-stay.png'), fullPage: true });
}
await browser.close();

report.cleanup = await softDeleteAll(c);
report.ended = new Date().toISOString();
report.verdict = report.create.ok
  ? 'OBSERVED: CreateManual đã tạo được hồ sơ đã giải quyết với ngày nộp kết quả 2026-12-31 (tương lai so với ngày chạy).'
  : 'OBSERVED: CreateManual không tạo được / bị từ chối — xem errHints.';

const md = [];
md.push('# Đo CreateManual — ngày nộp kết quả tương lai');
md.push('');
md.push('## Dấu vân tay môi trường');
md.push(`- URL đã bắn vào: ${BASE}`);
md.push(`- URL dự kiến: ${TARGET}`);
md.push(`- Thời điểm: ${started} → ${report.ended}`);
md.push('- Tài khoản: admin');
md.push(`- Đăng nhập: ${report.gate.login ? 'được' : 'thất bại'}`);
md.push(`- CreateManual HTTP: ${report.gate.createManualHttp}`);
md.push('');
md.push('## Kết quả');
md.push(`- ${report.verdict}`);
md.push(`- HTTP tạo: ${report.create.status} · URL: ${report.create.finalUrl || ''}`);
md.push(`- Mã hồ sơ: ${report.create.code || '—'} · id: ${report.create.id || '—'}`);
md.push(`- Sau lưu: ${JSON.stringify(report.afterSave)}`);
md.push(`- Field ngày đã set: received=${RECEIVED}, result future=${FUTURE}`);
md.push(`- Ứng viên field ngày trên form: ${(report.dateFieldCandidates || []).join(', ') || '(không có)'}`);
md.push(`- Dọn: deleted=${(report.cleanup.deleted || []).join(', ') || '0'} · remain=${report.cleanup.remain}`);
md.push('');
md.push('## Bằng chứng');
md.push('- `form-fields.json` · `payload-sent.json` · `petition-api.json` · `01-chi-tiet-sau-tao.png` (hoặc fail shot)');
md.push('- `REPORT.json`');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md.join('\n'), 'utf8');
fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2), 'utf8');
console.log(JSON.stringify({ out: OUT, ...report.create, afterSave: report.afterSave, cleanup: report.cleanup, verdict: report.verdict }, null, 2));
