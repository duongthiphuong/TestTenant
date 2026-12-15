/**
 * Đo lại các case bị dựng sai dữ liệu ở lượt 20261215-mot-dong-con-lai.
 * Không ghi mật khẩu ra báo cáo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const XLSX = createRequire(path.join(REPO, 'package.json'))('xlsx');
const { Client, BASE: CLIENT_BASE } = createRequire(path.join(REPO, 'package.json'))(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel/20261215-mot-dong-con-lai-lan2');
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

const KEYS = 'ABCDEFGHIJKLMNOPQRSTU'.split('');
const UNIT_XA = 'Ủy ban MTTQ Việt Nam Phường Thục Phán';
const details = JSON.parse(fs.readFileSync(path.join(HERE, 'phan-3-testcase-20261211.json'), 'utf8'));
const byId = Object.fromEntries(details.map((c) => [c.id, c]));

function base(id) {
  return {
    A: '1', B: 'QA-AUTOTEST Nguyễn Văn A', C: '0912345678', D: 'vana@email.com',
    E: 'Xóm 3, Phường Thục Phán', F: 'Công nhân', G: 'Tiếp xúc cử tri (TXCT)', H: '',
    I: '2026-04-10', J: UNIT_XA, K: 'LV00 - Chưa phân loại',
    L: `QA-AUTOTEST ${id}`, M: 'Cấp sổ đỏ trong 30 ngày',
    N: '', O: '', P: '', Q: 'Không', R: '', S: 'Mới tiếp nhận', T: '', U: '',
  };
}

const SPECS = [
  { id: 'TC_IMP_711', row: { ...base('TC_IMP_711'), S: 'Đã giải quyết tại xã/phường', N: '', O: '', P: '2026-05-10', T: UNIT_XA } },
  { id: 'TC_IMP_712', row: { ...base('TC_IMP_712'), S: 'Đã giải quyết tại xã/phường', N: '', O: 'QĐ số 12/2026', P: '', T: UNIT_XA } },
  { id: 'TC_IMP_713', row: { ...base('TC_IMP_713'), S: 'Đã giải quyết tại xã/phường', N: 'Nội dung kết quả', O: '', P: '', T: UNIT_XA } },
  { id: 'TC_IMP_714', row: { ...base('TC_IMP_714'), S: 'Đã giải quyết tại xã/phường', N: '', O: '', P: '', T: UNIT_XA } },
  { id: 'TC_IMP_719', row: { ...base('TC_IMP_719'), S: 'Đã trình UBND tỉnh', T: 'UBND tỉnh Cao Bằng' } },
  { id: 'TC_IMP_720', row: { ...base('TC_IMP_720'), S: 'Đã trình trung ương', T: '' } },
  { id: 'TC_IMP_721', row: { ...base('TC_IMP_721'), S: 'Đã trình trung ương', T: 'UBND tỉnh Cao Bằng' } },
  { id: 'TC_IMP_722', row: { ...base('TC_IMP_722'), S: 'Đã nộp lên HĐND tỉnh', T: '' } },
  { id: 'TC_IMP_725', row: { ...base('TC_IMP_725'), S: 'Đang xử lý tại xã/phường', J: '' } },
  { id: 'TC_IMP_726', row: { ...base('TC_IMP_726'), S: 'Đang xử lý tại xã/phường', U: '' } },
  { id: 'TC_IMP_727', row: { ...base('TC_IMP_727'), S: 'Đã giải quyết tại xã/phường', J: '', N: 'Nội dung kết quả', O: 'QĐ số 12/2026', P: '2026-05-10', T: UNIT_XA } },
  { id: 'TC_IMP_728', row: { ...base('TC_IMP_728'), S: 'Đã giải quyết tại xã/phường', U: '', N: 'Nội dung kết quả', O: 'QĐ số 12/2026', P: '2026-05-10', T: UNIT_XA } },
  { id: 'TC_IMP_729', row: { ...base('TC_IMP_729'), S: 'MTTQ tỉnh tiếp nhận', J: '' } },
  { id: 'TC_IMP_730', row: { ...base('TC_IMP_730'), S: 'MTTQ tỉnh tiếp nhận', U: '' } },
  { id: 'TC_IMP_732', row: { ...base('TC_IMP_732'), S: 'Đã nộp lên HĐND tỉnh', U: '' } },
  { id: 'TC_IMP_733', row: { ...base('TC_IMP_733'), S: 'Đã trình UBND tỉnh', J: '' } },
  { id: 'TC_IMP_734', row: { ...base('TC_IMP_734'), S: 'Đã trình UBND tỉnh', U: '' } },
  { id: 'TC_IMP_735', row: { ...base('TC_IMP_735'), S: 'Đã giao sở/ngành', J: '', T: 'Sở Xây dựng' } },
  { id: 'TC_IMP_736', row: { ...base('TC_IMP_736'), S: 'Đã giao sở/ngành', U: '', T: 'Sở Xây dựng' } },
  { id: 'TC_IMP_737', row: { ...base('TC_IMP_737'), S: 'Đã trình trung ương', J: '' } },
  { id: 'TC_IMP_738', row: { ...base('TC_IMP_738'), S: 'Đã trình trung ương', U: '' } },
  { id: 'TC_IMP_740', row: { ...base('TC_IMP_740'), S: 'Đang xử lý tại xã/phường', J: '' } },
];

const DASHBOARD_RECHECK = [
  { id: 'TC_IMP_775', row: { ...base('TC_IMP_775'), S: 'Đã giải quyết tại xã/phường', Q: 'Có', N: 'Nội dung kết quả', O: 'QĐ số 12/2026', P: '2026-05-10', T: UNIT_XA, L: 'QA-AUTOTEST TC_IMP_775 Dashboard Đã giải quyết tại xã/phường' } },
  { id: 'TC_IMP_776', row: { ...base('TC_IMP_776'), S: 'Đã trình trung ương', Q: 'Có', L: 'QA-AUTOTEST TC_IMP_776 Dashboard Đã trình trung ương' } },
];

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

function headerRow() {
  const src = XLSX.readFile(path.join(HERE, 'testdata-20261211', 'HoSo_Import_Valid_1row.xlsx'));
  return XLSX.utils.sheet_to_json(src.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
}

function writeCase(id, row) {
  const dest = path.join(OUT, 'files', `${id}.xlsx`);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), KEYS.map((k) => row[k] ?? '')]), 'HoSo_Import');
  XLSX.writeFile(wb, dest);
  const written = XLSX.utils.sheet_to_json(XLSX.readFile(dest).Sheets.HoSo_Import, { header: 1, defval: '' });
  return { dest, written, dataRows: written.length - 1 };
}

async function login(page, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  return !/Login/i.test(new URL(page.url()).pathname);
}

async function listMarked(api) {
  const all = new Map();
  for (let skip = 0; skip < 12000; skip += 100) {
    const r = await api.json('GET', '/api/app/petition?' + new URLSearchParams({
      Filter: 'QA-AUTOTEST', IncludeDeleted: 'false', Sorting: 'CreationTime DESC',
      SkipCount: String(skip), MaxResultCount: '100',
    }));
    const items = r.data?.items || [];
    for (const p of items) all.set(p.id, p);
    if (!items.length || skip + 100 >= (r.data?.totalCount || 0)) break;
  }
  return all;
}

function isTestPetition(p) {
  return String(p.title || '').startsWith('QA-AUTOTEST')
    || String(p.senderDisplayName || '').startsWith('QA-AUTOTEST')
    || String(p.contentPreview || '').includes('QA-AUTOTEST');
}

async function cleanupCreated(api, beforeIds) {
  await new Promise((r) => setTimeout(r, 1500));
  const after = await listMarked(api);
  const created = [...after.values()].filter((p) => !beforeIds.has(p.id) && isTestPetition(p));
  const failed = [];
  const summary = [];
  for (const p of created) {
    const full = await api.json('GET', `/api/app/petition/${p.id}`);
    const data = full.data || {};
    summary.push({
      id: p.id,
      code: p.petitionId || '',
      status: data.status || p.status || '',
      statusLabel: data.statusLabel || p.statusLabel || '',
      workflowStage: data.workflowStage || p.workflowStage || '',
      unit: data.assignedOrganizationUnitName || '',
      receivedAt: data.receivedAt || '',
      petitionResultIsPublic: data.petitionResultIsPublic,
    });
    let del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
    if (del.status === 409) {
      await new Promise((r) => setTimeout(r, 1500));
      del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
    }
    const again = await api.json('GET', `/api/app/petition/${p.id}`);
    const gone = again.status === 404 || again.data?.isDeleted === true;
    if (!((del.status === 204 || del.status === 200) && gone)) failed.push(p.petitionId || p.id);
  }
  const left = await listMarked(api);
  return {
    created: summary,
    deleted: created.length - failed.length,
    failed,
    remain: [...left.values()].filter((p) => created.some((c) => c.id === p.id)).length,
  };
}

async function searchDashboard(page, code, needle) {
  const apiUrl = `${BASE}/api/public/dashboard/petitions?` + new URLSearchParams({
    SkipCount: '0', MaxResultCount: '20', Sorting: 'ReceivedAt DESC', Filter: code || needle,
  });
  const res = await fetch(apiUrl).catch(() => null);
  let apiHit = false;
  let apiTotal = null;
  let apiSample = [];
  if (res && res.ok) {
    const data = await res.json().catch(() => ({}));
    const items = data.items || [];
    apiTotal = data.totalCount ?? items.length;
    apiSample = items.slice(0, 5).map((x) => ({
      code: x.petitionId || x.trackingCode || x.code || '',
      title: String(x.title || x.content || x.contentPreview || '').slice(0, 80),
    }));
    apiHit = items.some((x) => JSON.stringify(x).includes(code) || JSON.stringify(x).includes(needle));
  }
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  const search = page.locator('input[placeholder*="nội dung"], input[placeholder*="Nội dung"], input[type="search"], input[name*="Filter"]').first();
  if (await search.count()) {
    await search.fill(code || needle);
    const btn = page.getByRole('button', { name: /Tìm kiếm|Tìm/i }).first();
    if (await btn.count()) await btn.click({ timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(1200);
  }
  const text = await page.locator('body').innerText().catch(() => '');
  return {
    apiHttp: res?.status ?? null,
    apiTotal,
    apiHit,
    apiSample,
    pageHasCode: Boolean(code && text.includes(code)),
    pageHasNeedle: text.includes(needle),
  };
}

async function runImport(page, api, spec, inspectDash) {
  const file = writeCase(spec.id, spec.row);
  const row = file.written[1] || [];
  const rec = {
    id: spec.id,
    title: byId[spec.id]?.title || '',
    expect: byId[spec.id]?.expect || '',
    file: path.basename(file.dest),
    dataRows: file.dataRows,
    row,
    status: 'BLOCKED',
  };
  if (file.dataRows !== 1) {
    rec.reason = `file có ${file.dataRows} dòng`;
    return rec;
  }
  if (row.some((v) => String(v).includes('trống'))) {
    rec.status = 'INVALIDATED';
    rec.reason = 'ô dữ liệu còn chữ trống';
    return rec;
  }
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(400);
  const beforeIds = new Set((await listMarked(api)).keys());
  await page.locator('input[type="file"]').first().setInputFiles(file.dest);
  await page.getByRole('button', { name: 'Kiểm tra xem trước' }).click({ timeout: 15000 });
  await page.waitForFunction(() => /Tổng\s+\d+\s+dòng|Vượt quá|không/i.test(document.body?.innerText || ''), { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(800);
  const previewShot = path.join(OUT, `${spec.id}-xem-truoc.png`);
  await page.screenshot({ path: previewShot, fullPage: true, timeout: 20000 }).catch(async () => {
    await page.screenshot({ path: previewShot, fullPage: false });
  });
  const body = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  rec.preview = (body.match(/Tổng\s+\d+\s+dòng[^\n]{0,80}/) || [''])[0];
  rec.alerts = body.split('\n').map((s) => s.trim()).filter((s) => /Thiếu |Không |không hợp lệ|bắt buộc|Công khai|tìm thấy/i.test(s)).slice(0, 16);
  rec.previewHead = body.slice(0, 1800);
  rec.evidence = path.basename(previewShot);

  const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
  if (await save.count() && await save.first().isVisible().catch(() => false) && await save.first().isEnabled().catch(() => false)) {
    await save.first().click({ timeout: 15000 });
    const agree = page.locator('.swal2-confirm');
    await agree.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    if (await agree.count() && await agree.isVisible().catch(() => false)) {
      rec.dialog = await page.locator('.swal2-popup').innerText().catch(() => '');
      await agree.click({ timeout: 10000, force: true, noWaitAfter: true });
    }
    await page.waitForTimeout(2200);
    rec.saved = { clicked: true };
    await page.screenshot({ path: path.join(OUT, `${spec.id}-luu.png`), fullPage: false }).catch(() => {});
  } else {
    rec.saved = { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  }
  const afterBody = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  rec.saveText = (afterBody.match(/Đã lưu[^\n]*/) || [''])[0];

  const createdNow = [...(await listMarked(api)).values()].filter((p) => !beforeIds.has(p.id) && isTestPetition(p));
  rec.createdLive = [];
  for (const p of createdNow) {
    const full = await api.json('GET', `/api/app/petition/${p.id}`);
    rec.createdLive.push({
      id: p.id,
      code: p.petitionId || '',
      status: full.data?.status || p.status || '',
      statusLabel: full.data?.statusLabel || p.statusLabel || '',
      workflowStage: full.data?.workflowStage || p.workflowStage || '',
      unit: full.data?.assignedOrganizationUnitName || '',
    });
  }
  if (rec.createdLive[0]?.id) {
    await page.goto(`${BASE}/admin/Petitions/Detail/${rec.createdLive[0].id}`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, `${spec.id}-chi-tiet.png`), fullPage: true }).catch(() => {});
    const detailText = (await page.locator('body').innerText().catch(() => '')).replace(/\s+\n/g, '\n').trim();
    rec.detail = {
      url: page.url(),
      head: detailText.slice(0, 1200),
    };
  }
  if (inspectDash && rec.createdLive[0]?.code) {
    rec.dashboard = await searchDashboard(page, rec.createdLive[0].code, spec.id);
    await page.screenshot({ path: path.join(OUT, `${spec.id}-dashboard.png`), fullPage: true }).catch(() => {});
  }
  rec.cleanup = await cleanupCreated(api, beforeIds);
  rec.created = rec.cleanup.created.map((x) => ({
    code: x.code, status: x.status, statusLabel: x.statusLabel, workflowStage: x.workflowStage, unit: x.unit, petitionResultIsPublic: x.petitionResultIsPublic,
  }));
  rec.status = fs.existsSync(previewShot) ? 'OBSERVED' : 'BLOCKED';
  return rec;
}

const report = {
  base: BASE,
  clientBase: CLIENT_BASE,
  account: 'admin',
  started: new Date().toISOString(),
  cases: [],
  note: 'Lượt 2: sửa dữ liệu file một dòng sau khi lượt 1 ghi nhầm chữ trống và bỏ sót tình trạng.',
};

try { report.commit = execSync('git rev-parse --short HEAD', { cwd: REPO, encoding: 'utf8' }).trim(); } catch { report.commit = ''; }
try { report.selftest = execSync('node shared/measurement-integrity/selftest.js', { cwd: REPO, encoding: 'utf8' }).trim(); } catch (e) {
  report.error = String(e.message || e);
  process.exit(1);
}
if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) {
  report.error = `API đang trỏ ${CLIENT_BASE}`;
  process.exit(1);
}
const pass = adminPass();
if (!pass) {
  report.error = 'không đọc được mật khẩu admin';
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
const page = await ctx.newPage();
const api = new Client('admin');
let prev = '';

try {
  report.homeStatus = (await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 45000 }))?.status() ?? null;
  report.login = await login(page, pass);
  if (!report.login) throw new Error('đăng nhập thất bại');
  const importRes = await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  report.importStatus = importRes?.status() ?? null;
  report.importUrl = page.url();
  if (!String(page.url()).includes('ubmattran-caobang.ddns.net')) throw new Error('sai hệ');
  if (report.importStatus !== 200) throw new Error('không mở được import');
  if (!(await api.login('admin', pass)).ok) throw new Error('API login thất bại');

  for (const spec of [...SPECS, ...DASHBOARD_RECHECK]) {
    const rec = await runImport(page, api, spec, spec.id === 'TC_IMP_775' || spec.id === 'TC_IMP_776');
    if (prev && rec.previewHead && rec.previewHead === prev) {
      rec.status = 'INVALIDATED';
      rec.note = 'xem trước giống hệt case trước';
      report.cases.push(rec);
      report.error = `INVALIDATED tại ${spec.id}`;
      break;
    }
    prev = rec.previewHead || '';
    report.cases.push(rec);
    console.log(spec.id, rec.status, rec.preview, rec.saveText || rec.saved?.reason, 'created', (rec.created || []).length, 'remain', rec.cleanup?.remain, rec.reason || '');
    if (rec.status === 'INVALIDATED') {
      report.error = rec.reason || rec.note;
      break;
    }
    if (rec.cleanup?.remain || rec.cleanup?.failed?.length) {
      report.error = `CLEANUP_FAILED tại ${spec.id}`;
      break;
    }
  }
} catch (e) {
  report.error = String(e.message || e);
  await page.screenshot({ path: path.join(OUT, 'gate-error.png'), fullPage: false }).catch(() => {});
} finally {
  report.finished = new Date().toISOString();
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
const lines = [
  '# Đo lại lần 2 — file một dòng, dữ liệu đã sửa',
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${BASE}`,
  `- API dọn dữ liệu: ${CLIENT_BASE}`,
  `- Commit kho QC: ${report.commit || ''}`,
  `- Thời điểm: ${report.started} → ${report.finished || ''}`,
  '- Tài khoản: admin',
  `- Self-test: ${report.selftest || ''}`,
  `- Đăng nhập: ${report.login ? 'được' : 'không'}`,
  `- Màn import HTTP: ${report.importStatus ?? ''}`,
  '',
  report.note,
  '',
];
if (report.error) lines.push(`- Lỗi: ${report.error}`, '');
lines.push('| Mã TC | Kết quả | Xem trước | Lưu | Hồ sơ | Bước | Dọn |');
lines.push('|---|---|---|---|---|---|---|');
for (const c of report.cases) {
  const created = (c.created || []).map((x) => x.code).join(', ') || '0';
  const step = (c.created || []).map((x) => `${x.statusLabel || x.status || ''} ${x.workflowStage || ''}`.trim()).join('; ');
  lines.push(`| ${c.id} | ${c.status} | ${String(c.preview || '').replace(/\|/g, '/')} | ${String(c.saveText || c.saved?.reason || '').replace(/\|/g, '/')} | ${created} | ${step} | remain=${c.cleanup?.remain ?? ''} |`);
}
lines.push('');
for (const c of report.cases) {
  lines.push(`## ${c.id} — ${c.title || ''}`);
  lines.push(`- Kỳ vọng: ${c.expect || ''}`);
  lines.push(`- Dòng đã ghi: ${JSON.stringify(c.row || [])}`);
  lines.push(`- Xem trước: ${c.preview || ''}`);
  lines.push(`- Thông báo: ${(c.alerts || []).join(' | ')}`);
  lines.push(`- Lưu: ${c.saveText || c.saved?.reason || ''}`);
  lines.push(`- Hồ sơ: ${JSON.stringify(c.created || [])}`);
  if (c.detail) lines.push(`- Chi tiết: ${c.detail.url}`);
  if (c.dashboard) lines.push(`- Dashboard: API hit=${c.dashboard.apiHit} total=${c.dashboard.apiTotal}; trang chủ có mã=${c.dashboard.pageHasCode}; có mã case=${c.dashboard.pageHasNeedle}`);
  lines.push(`- Dọn: ${JSON.stringify({ deleted: c.cleanup?.deleted, remain: c.cleanup?.remain, failed: c.cleanup?.failed || [] })}`);
  lines.push(`- Bằng chứng: ${c.evidence || ''}`);
  lines.push('');
}
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
console.log('done', report.error || '', 'cases', report.cases.length);
if (report.error) process.exit(1);
