/**
 * Đo lại các case import Excel còn lại bằng file một dòng.
 * QA 15/12/2026: bỏ TC_IMP_800 (100000 dòng); test biên đã đủ.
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
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel/20261215-mot-dong-con-lai');
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

const KEYS = 'ABCDEFGHIJKLMNOPQRSTU'.split('');
const BASE_ROW = {
  A: '1',
  B: 'QA-AUTOTEST Nguyễn Văn A',
  C: '0912345678',
  D: 'vana@email.com',
  E: 'Xóm 3, Phường Thục Phán',
  F: 'Công nhân',
  G: 'Tiếp xúc cử tri (TXCT)',
  H: '',
  I: '2026-04-10',
  J: 'Ủy ban MTTQ Việt Nam Phường Thục Phán',
  K: 'LV00 - Chưa phân loại',
  L: 'QA-AUTOTEST Đề nghị cấp giấy chứng nhận quyền sử dụng đất thửa số 123.',
  M: 'Cấp sổ đỏ trong 30 ngày',
  N: '',
  O: '',
  P: '',
  Q: 'Không',
  R: '',
  S: 'Mới tiếp nhận',
  T: '',
  U: '',
};
const UNIT_XA = 'Ủy ban MTTQ Việt Nam Phường Thục Phán';
const NEED_T = new Set(['Đã giải quyết tại xã/phường', 'Đã giao sở/ngành']);

const details = JSON.parse(fs.readFileSync(path.join(HERE, 'phan-3-testcase-20261211.json'), 'utf8'));
const byId = Object.fromEntries(details.map((c) => [c.id, c]));

const CASE_IDS = [
  'TC_IMP_346', 'TC_IMP_347', 'TC_IMP_348',
  'TC_IMP_661',
  'TC_IMP_711', 'TC_IMP_712', 'TC_IMP_713', 'TC_IMP_714',
  'TC_IMP_719', 'TC_IMP_720', 'TC_IMP_721', 'TC_IMP_722',
  'TC_IMP_725', 'TC_IMP_726', 'TC_IMP_727', 'TC_IMP_728',
  'TC_IMP_729', 'TC_IMP_730', 'TC_IMP_732', 'TC_IMP_733',
  'TC_IMP_734', 'TC_IMP_735', 'TC_IMP_736', 'TC_IMP_737',
  'TC_IMP_738', 'TC_IMP_740',
  'TC_IMP_766', 'TC_IMP_767', 'TC_IMP_768', 'TC_IMP_769',
  'TC_IMP_770', 'TC_IMP_771', 'TC_IMP_772',
  'TC_IMP_775', 'TC_IMP_776',
];

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

function selfTest() {
  const bad = [];
  const mark = (status, evidence) => (status === 'PASS' && !evidence ? 'BLOCKED' : status);
  if (mark('PASS', '') !== 'BLOCKED') bad.push('PASS không bằng chứng phải thành BLOCKED');
  if (mark('PASS', 'shot.png') !== 'PASS') bad.push('PASS có bằng chứng phải giữ PASS');
  if (mark('OBSERVED', 'shot.png') !== 'OBSERVED') bad.push('OBSERVED phải giữ nguyên');
  return bad;
}

function headerRow() {
  const src = XLSX.readFile(path.join(HERE, 'testdata-20261211', 'HoSo_Import_Valid_1row.xlsx'));
  return XLSX.utils.sheet_to_json(src.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
}

function applyOverrides(row, data) {
  const extra = String(data || '').replace(/^[\s\S]*U=trống\.\s*/, '');
  const parts = extra.split(';').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    const m = part.match(/^([A-U])=(.*)$/);
    if (!m) continue;
    let val = m[2].trim();
    if (val === 'trống') val = '';
    row[m[1]] = val;
  }
  return row;
}

function rowFor(id) {
  const tc = byId[id];
  const row = { ...BASE_ROW };
  const data = tc?.data || '';
  applyOverrides(row, data);
  if (id === 'TC_IMP_661') {
    row.K = 'CHƯA PHÂN LOẠI';
    row.L = 'QA-AUTOTEST TC_IMP_661 Biến thể CHƯA PHÂN LOẠI';
  }
  if (id === 'TC_IMP_346') {
    row.S = 'Đã giải quyết tại xã/phường';
    row.I = '2026-05-10';
    row.N = 'Nội dung kết quả';
    row.O = 'QĐ số 12/2026';
    row.P = '2026-05-10';
    row.T = UNIT_XA;
    row.L = 'QA-AUTOTEST TC_IMP_346 ngày nộp bằng ngày tiếp nhận';
  } else if (id === 'TC_IMP_347') {
    row.S = 'Đã giải quyết tại xã/phường';
    row.I = '2026-05-10';
    row.N = 'Nội dung kết quả';
    row.O = 'QĐ số 12/2026';
    row.P = '2026-05-11';
    row.T = UNIT_XA;
    row.L = 'QA-AUTOTEST TC_IMP_347 ngày nộp sau ngày tiếp nhận một ngày';
  } else if (id === 'TC_IMP_348') {
    row.S = 'Đã giải quyết tại xã/phường';
    row.I = '2026-04-10';
    row.N = 'Nội dung kết quả';
    row.O = 'QĐ số 12/2026';
    row.P = '2026-12-31';
    row.T = UNIT_XA;
    row.L = 'QA-AUTOTEST TC_IMP_348 ngày nộp ở tương lai';
  } else if (/^TC_IMP_76[6-9]$|^TC_IMP_77[0-2]$/.test(id)) {
    const statusMap = {
      TC_IMP_766: 'Đang xử lý tại xã/phường',
      TC_IMP_767: 'Đã giải quyết tại xã/phường',
      TC_IMP_768: 'MTTQ tỉnh tiếp nhận',
      TC_IMP_769: 'Đã nộp lên HĐND tỉnh',
      TC_IMP_770: 'Đã trình UBND tỉnh',
      TC_IMP_771: 'Đã giao sở/ngành',
      TC_IMP_772: 'Đã trình trung ương',
    };
    row.S = statusMap[id];
    row.L = `QA-AUTOTEST ${id} Sau import ${row.S}`;
    if (row.S === 'Đã giải quyết tại xã/phường') {
      row.N = 'Nội dung kết quả';
      row.O = 'QĐ số 12/2026';
      row.P = '2026-05-10';
      row.T = UNIT_XA;
    }
    if (row.S === 'Đã giao sở/ngành') row.T = 'Sở Xây dựng';
  } else if (id === 'TC_IMP_775') {
    row.S = 'Đã giải quyết tại xã/phường';
    row.Q = 'Có';
    row.N = 'Nội dung kết quả';
    row.O = 'QĐ số 12/2026';
    row.P = '2026-05-10';
    row.T = UNIT_XA;
    row.L = 'QA-AUTOTEST TC_IMP_775 Dashboard Đã giải quyết tại xã/phường';
  } else if (id === 'TC_IMP_776') {
    row.S = 'Đã trình trung ương';
    row.Q = 'Có';
    row.L = 'QA-AUTOTEST TC_IMP_776 Dashboard Đã trình trung ương';
  } else {
    row.L = `QA-AUTOTEST ${id} ${tc?.title || ''}`.slice(0, 180);
  }
  if (NEED_T.has(row.S) && !String(row.T || '').trim() && !/để trống đơn vị xử lý chính|cột T/i.test(tc?.title || '')) {
    if (row.S === 'Đã giải quyết tại xã/phường') row.T = UNIT_XA;
    if (row.S === 'Đã giao sở/ngành') row.T = 'Sở Xây dựng';
  }
  if (!String(row.L).includes(id)) row.L = `QA-AUTOTEST ${id} ${row.L}`;
  return row;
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
      Filter: 'QA-AUTOTEST',
      IncludeDeleted: 'false',
      Sorting: 'CreationTime DESC',
      SkipCount: String(skip),
      MaxResultCount: '100',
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

function compactPetition(p, full) {
  const data = full || {};
  return {
    code: p.petitionId || data.petitionId || '',
    status: data.status || p.status || '',
    statusLabel: data.statusLabel || p.statusLabel || '',
    workflowStage: data.workflowStage || p.workflowStage || '',
    unit: data.assignedOrganizationUnitName || p.assignedOrganizationUnitName || '',
    receivedAt: data.receivedAt || '',
    petitionResultContent: data.petitionResultContent || '',
    petitionResultIsPublic: data.petitionResultIsPublic,
    showOnPublicDashboard: data.showOnPublicDashboard ?? data.isPublicOnDashboard ?? data.publicDashboard,
  };
}

async function cleanupCreated(api, beforeIds, caseId) {
  await new Promise((r) => setTimeout(r, 1500));
  const after = await listMarked(api);
  const fresh = [...after.values()].filter((p) => !beforeIds.has(p.id) && isTestPetition(p));
  const created = fresh.filter((p) => !caseId || String(p.contentPreview || '').includes(caseId) || String(p.title || '').includes(caseId) || true);
  const failed = [];
  const summary = [];
  for (const p of created) {
    const full = await api.json('GET', `/api/app/petition/${p.id}`);
    summary.push({ id: p.id, ...compactPetition(p, full.data || {}) });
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
  const remain = [...left.values()].filter((p) => created.some((c) => c.id === p.id));
  return {
    created: summary,
    deleted: created.length - failed.length,
    failed,
    remain: remain.length,
  };
}

function previewBits(body) {
  const text = String(body || '');
  const preview = (text.match(/Tổng\s+\d+\s+dòng[^\n]{0,80}/) || [''])[0].replace(/\s+/g, ' ').trim();
  const seLuu = text.split('\n').map((s) => s.trim()).filter(Boolean);
  const alerts = text.split('\n').map((s) => s.trim()).filter((s) => /Thiếu |Không |không hợp lệ|ngày|Ngày |đơn vị|vượt quá|bắt buộc|Công khai/i.test(s)).slice(0, 20);
  const saved = (text.match(/Đã lưu[^\n]*/) || [''])[0];
  const english = (text.match(/The database operation[^\n]*|affected 0[^\n]*/i) || [''])[0];
  return { preview, alerts, saved, english, head: text.slice(0, 2200) };
}

async function inspectDashboard(needle) {
  const url = `${BASE}/api/public/dashboard/petitions?SkipCount=0&MaxResultCount=50&Sorting=ReceivedAt%20DESC&Filter=${encodeURIComponent(needle)}`;
  const res = await fetch(url).catch(() => null);
  const status = res?.status ?? null;
  let total = null;
  let hit = false;
  let sample = [];
  if (res && res.ok) {
    const data = await res.json().catch(() => ({}));
    total = data.totalCount ?? (data.items || []).length;
    const items = data.items || data || [];
    sample = (Array.isArray(items) ? items : []).slice(0, 5).map((x) => ({
      code: x.petitionId || x.trackingCode || x.code || '',
      title: String(x.title || x.content || x.contentPreview || '').slice(0, 80),
    }));
    hit = sample.some((x) => String(x.title).includes(needle) || String(x.code).includes(needle));
    if (!hit && Array.isArray(items)) {
      hit = items.some((x) => JSON.stringify(x).includes(needle));
    }
  }
  return { url: url.replace(BASE, ''), http: status, total, hit, sample };
}

async function runImport(page, api, spec) {
  const row = spec.row || rowFor(spec.id);
  const file = writeCase(spec.id, row);
  if (file.dataRows !== 1) {
    return { id: spec.id, status: 'BLOCKED', reason: `file có ${file.dataRows} dòng, không phải 1`, file: path.basename(file.dest) };
  }
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(500);
  const before = await listMarked(api);
  const beforeIds = new Set(before.keys());
  await page.locator('input[type="file"]').first().setInputFiles(file.dest);
  await page.getByRole('button', { name: 'Kiểm tra xem trước' }).click({ timeout: 15000 });
  await page.waitForFunction(() => /Tổng\s+\d+\s+dòng|Vượt quá|không/i.test(document.body?.innerText || ''), { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(900);
  const previewShot = path.join(OUT, `${spec.id}-xem-truoc.png`);
  await page.screenshot({ path: previewShot, fullPage: true, timeout: 20000 }).catch(async () => {
    await page.screenshot({ path: previewShot, fullPage: false, timeout: 20000 });
  });
  const body = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const bits = previewBits(body);
  const rec = {
    id: spec.id,
    title: byId[spec.id]?.title || spec.title || '',
    expect: byId[spec.id]?.expect || '',
    file: path.basename(file.dest),
    dataRows: file.dataRows,
    row: file.written[1],
    preview: bits.preview,
    alerts: bits.alerts,
    previewHead: bits.head,
    evidence: path.basename(previewShot),
    saved: { clicked: false, reason: 'không lưu' },
    saveText: '',
    english: '',
    created: [],
    detail: null,
    dashboard: null,
    cleanup: null,
    status: fs.existsSync(previewShot) ? 'OBSERVED' : 'BLOCKED',
  };

  const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
  if (await save.count() && await save.first().isVisible().catch(() => false) && await save.first().isEnabled().catch(() => false)) {
    await save.first().click({ timeout: 15000 });
    const agree = page.locator('.swal2-confirm');
    await agree.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    let dialog = '';
    if (await agree.count() && await agree.isVisible().catch(() => false)) {
      dialog = await page.locator('.swal2-popup').innerText().catch(() => '');
      await agree.click({ timeout: 10000, force: true, noWaitAfter: true });
    }
    await page.waitForTimeout(2500);
    rec.saved = { clicked: true, dialog };
    await page.screenshot({ path: path.join(OUT, `${spec.id}-luu.png`), fullPage: false, timeout: 20000 }).catch(() => {});
  } else if (await save.count()) {
    rec.saved = { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  }
  const afterBody = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  rec.saveText = (afterBody.match(/Đã lưu[^\n]*/) || [''])[0];
  rec.english = (afterBody.match(/The database operation[^\n]*|affected 0[^\n]*/i) || [''])[0];

  await new Promise((r) => setTimeout(r, 1200));
  const after = await listMarked(api);
  const createdNow = [...after.values()].filter((p) => !beforeIds.has(p.id) && isTestPetition(p));
  rec.created = [];
  for (const p of createdNow) {
    const full = await api.json('GET', `/api/app/petition/${p.id}`);
    rec.created.push({ id: p.id, ...compactPetition(p, full.data || {}) });
  }
  if (rec.created[0]?.id && /TC_IMP_76[6-9]|TC_IMP_77[0-2]|TC_IMP_775|TC_IMP_776/.test(spec.id)) {
    const id = rec.created[0].id;
    const listUrl = `${BASE}/admin/Petitions?CurrentPage=1&PageSize=50&Filter=${encodeURIComponent(rec.created[0].code || spec.id)}`;
    await page.goto(listUrl, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.screenshot({ path: path.join(OUT, `${spec.id}-danh-sach.png`), fullPage: false, timeout: 15000 }).catch(() => {});
    const detailUrl = `${BASE}/admin/Petitions/Detail/${id}`;
    const detailRes = await page.goto(detailUrl, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, `${spec.id}-chi-tiet.png`), fullPage: true, timeout: 20000 }).catch(() => {});
    const detailText = (await page.locator('body').innerText().catch(() => '')).replace(/\s+\n/g, '\n').trim();
    rec.detail = {
      http: detailRes?.status() ?? null,
      url: page.url(),
      statusLine: detailText.split('\n').map((s) => s.trim()).filter((s) => /Mới tiếp nhận|Đang xử lý|phân loại|UBND|sở|Trung ương|B[1-6]|Đã công khai/i.test(s)).slice(0, 12),
      head: detailText.slice(0, 1400),
    };
  }
  if (spec.id === 'TC_IMP_775' || spec.id === 'TC_IMP_776') {
    const needle = spec.id;
    rec.dashboard = await inspectDashboard(needle);
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, `${spec.id}-dashboard.png`), fullPage: true, timeout: 20000 }).catch(() => {});
    rec.dashboard.pageHasNeedle = (await page.locator('body').innerText().catch(() => '')).includes(needle);
  }

  rec.cleanup = await cleanupCreated(api, beforeIds, spec.id);
  rec.created = rec.cleanup.created.map((x) => ({
    code: x.code, status: x.status, statusLabel: x.statusLabel, workflowStage: x.workflowStage, unit: x.unit, receivedAt: x.receivedAt, petitionResultIsPublic: x.petitionResultIsPublic,
  }));
  return rec;
}

const report = {
  base: BASE,
  clientBase: CLIENT_BASE,
  account: 'admin',
  started: new Date().toISOString(),
  commit: '',
  selftest: '',
  cases: [],
  canary: null,
  skipped: [{ id: 'TC_IMP_800', reason: 'QA 15/12/2026: không cần case 100000 dòng; test biên đã đủ.' }],
  blockedKeep: ['TC_IMP_059', 'TC_IMP_100', 'TC_IMP_812', 'TC_IMP_831', 'TC_IMP_832'],
};

try {
  report.commit = execSync('git rev-parse --short HEAD', { cwd: REPO, encoding: 'utf8' }).trim();
} catch {
  report.commit = '';
}

const fails = selfTest();
if (fails.length) {
  report.error = `SELFTEST FAILED: ${fails.join('; ')}`;
  fs.writeFileSync(path.join(OUT, 'SELFTEST-FAILED.json'), JSON.stringify(report, null, 2));
  process.exit(1);
}
try {
  report.selftest = execSync('node shared/measurement-integrity/selftest.js', { cwd: REPO, encoding: 'utf8' }).trim();
} catch (e) {
  report.error = `measurement-integrity selftest fail: ${String(e.message || e).slice(0, 200)}`;
  fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), report.error);
  process.exit(1);
}

if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) {
  report.error = `API đang trỏ ${CLIENT_BASE}, không phải UAT. Dừng.`;
  fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), report.error);
  process.exit(1);
}

const pass = adminPass();
if (!pass) {
  report.error = 'BLOCKED: không đọc được mật khẩu admin UAT';
  fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), report.error);
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
const page = await ctx.newPage();
const api = new Client('admin');
let prevPreview = '';

try {
  const home = await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  report.homeStatus = home?.status() ?? null;
  report.login = await login(page, pass);
  if (!report.login) throw new Error('đăng nhập admin thất bại');
  const importRes = await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  report.importStatus = importRes?.status() ?? null;
  report.importUrl = page.url();
  if (!String(page.url()).includes('ubmattran-caobang.ddns.net')) throw new Error(`sai hệ: ${page.url()}`);
  if (report.importStatus !== 200 || !/Import/i.test(page.url())) throw new Error('không mở được màn import');
  const apiLogin = await api.login('admin', pass);
  report.apiLogin = apiLogin.ok;
  if (!apiLogin.ok) throw new Error('đăng nhập API để dọn hồ sơ thất bại');
  await page.screenshot({ path: path.join(OUT, 'import-page.png'), fullPage: true });

  const canaryRow = { ...BASE_ROW, L: 'QA-AUTOTEST CANARY-20261215 một dòng' };
  report.canary = await runImport(page, api, { id: 'CANARY', title: 'Canary import 1 dòng hợp lệ', row: canaryRow });
  if (!/hợp lệ 1/.test(report.canary.preview || '') || !(report.canary.cleanup?.created || []).length) {
    throw new Error(`canary không đạt: preview=${report.canary.preview} created=${(report.canary.cleanup?.created || []).length}`);
  }
  if (report.canary.cleanup?.remain) throw new Error('canary cleanup remain');

  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const btn = page.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first();
  const [dl] = await Promise.all([
    page.waitForEvent('download', { timeout: 45000 }),
    btn.click(),
  ]);
  const mau = path.join(OUT, 'mau-tai-676.xlsx');
  await dl.saveAs(mau);
  const book = XLSX.readFile(mau);
  const dm = XLSX.utils.sheet_to_json(book.Sheets.DanhMuc, { header: 1, defval: '' });
  const fields = dm.slice(1).map((r) => r[0]).filter(Boolean);
  await page.screenshot({ path: path.join(OUT, 'TC_IMP_676.png'), fullPage: true });
  report.cases.push({
    id: 'TC_IMP_676',
    title: byId.TC_IMP_676?.title || 'Mẫu production không chứa a - a',
    expect: byId.TC_IMP_676?.expect || '',
    status: 'OBSERVED',
    evidence: 'TC_IMP_676.png',
    file: 'mau-tai-676.xlsx',
    suggested: dl.suggestedFilename(),
    hasAa: fields.includes('a - a'),
    hasAaa: fields.includes('aaa - aaa'),
    fields,
    note: 'Đo lại bằng mẫu tải lúc chạy, không dùng file Trap_values.',
  });

  for (const id of CASE_IDS) {
    const rec = await runImport(page, api, { id });
    if (prevPreview && rec.previewHead && rec.previewHead === prevPreview) {
      rec.status = 'INVALIDATED';
      rec.note = 'Hai case liên tiếp có nội dung xem trước giống hệt — nghi đọc lại kết quả cũ.';
      report.cases.push(rec);
      report.error = `INVALIDATED tại ${id}`;
      break;
    }
    prevPreview = rec.previewHead || '';
    report.cases.push(rec);
    console.log(id, rec.status, rec.preview, rec.saveText || rec.saved?.reason, 'created', (rec.created || []).length, 'remain', rec.cleanup?.remain);
    if (rec.cleanup?.remain || rec.cleanup?.failed?.length) {
      report.error = `CLEANUP_FAILED tại ${id}`;
      break;
    }
    const blocked = report.cases.filter((c) => c.status === 'BLOCKED').length;
    if (report.cases.length >= 10 && blocked / report.cases.length > 0.30) {
      report.error = 'CIRCUIT-BREAK: BLOCKED > 30%';
      break;
    }
  }

  const leftover = [...(await listMarked(api)).values()].filter((p) => isTestPetition(p) && String(p.contentPreview || '').includes('20261215'));
  report.sweeperPreview = leftover.map((p) => p.petitionId || p.id);
} catch (e) {
  report.error = String(e.message || e);
  await page.screenshot({ path: path.join(OUT, 'gate-error.png'), fullPage: false }).catch(() => {});
} finally {
  report.finished = new Date().toISOString();
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
const lines = [
  '# Đo lại case còn lại — import Excel một dòng',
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
  `- Canary: ${report.canary?.preview || ''} · lưu ${report.canary?.saveText || report.canary?.saved?.reason || ''} · remain ${report.canary?.cleanup?.remain ?? ''}`,
  '',
  'QA 15/12/2026: không chạy `TC_IMP_800`. Các case dưới đây đo bằng file đúng một dòng dữ liệu.',
  '',
];
if (report.error) lines.push(`- Lỗi cổng/lượt: ${report.error}`, '');
lines.push('| Mã TC | Tiêu đề | Kết quả | Xem trước | Lưu | Hồ sơ | Bước | Dọn |');
lines.push('|---|---|---|---|---|---|---|---|');
for (const c of report.cases) {
  const created = (c.created || []).map((x) => x.code).join(', ') || (c.id === 'TC_IMP_676' ? `a-a=${c.hasAa}; aaa-aaa=${c.hasAaa}` : '0');
  const step = (c.created || []).map((x) => `${x.statusLabel || x.status || ''} ${x.workflowStage || ''}`.trim()).join('; ');
  lines.push(`| ${c.id} | ${c.title || ''} | ${c.status} | ${String(c.preview || '').replace(/\|/g, '/')} | ${String(c.saveText || c.saved?.reason || '').replace(/\|/g, '/')} | ${String(created).replace(/\|/g, '/')} | ${String(step).replace(/\|/g, '/')} | remain=${c.cleanup?.remain ?? ''} |`);
}
lines.push('');
for (const c of report.cases) {
  lines.push(`## ${c.id} — ${c.title || ''}`);
  lines.push(`- Kỳ vọng: ${c.expect || ''}`);
  lines.push(`- File: ${c.file || ''}`);
  if (c.dataRows != null) lines.push(`- Số dòng dữ liệu: ${c.dataRows}`);
  if (c.row) lines.push(`- Dòng đã ghi: ${JSON.stringify(c.row)}`);
  if (c.preview) lines.push(`- Xem trước: ${c.preview}`);
  if (c.alerts) lines.push(`- Thông báo: ${(c.alerts || []).join(' | ')}`);
  if (c.saveText || c.saved) lines.push(`- Lưu: ${c.saveText || c.saved?.reason || ''}`);
  if (c.english) lines.push(`- Thông báo tiếng Anh: ${c.english}`);
  if (c.hasAa != null) lines.push(`- Có «a - a»: ${c.hasAa}; có «aaa - aaa»: ${c.hasAaa}`);
  if (c.fields) lines.push(`- Lĩnh vực trên mẫu: ${(c.fields || []).join(' · ')}`);
  lines.push(`- Hồ sơ: ${JSON.stringify(c.created || [])}`);
  if (c.detail) lines.push(`- Chi tiết: HTTP ${c.detail.http}; ${(c.detail.statusLine || []).join(' | ')}`);
  if (c.dashboard) lines.push(`- Dashboard API: HTTP ${c.dashboard.http}; hit=${c.dashboard.hit}; trang chủ chứa mã case=${c.dashboard.pageHasNeedle}`);
  lines.push(`- Dọn: ${JSON.stringify({ deleted: c.cleanup?.deleted, remain: c.cleanup?.remain, failed: c.cleanup?.failed || [] })}`);
  lines.push(`- Bằng chứng: ${c.evidence || ''}`);
  lines.push('');
}
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
console.log('done', report.error || '', 'cases', report.cases.length);
if (report.error) process.exit(1);
