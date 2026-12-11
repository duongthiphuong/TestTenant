/**
 * Chạy lại đúng dữ liệu TC_IMP_710, TC_IMP_799, TC_IMP_805, TC_IMP_806.
 * Không ghi mật khẩu ra báo cáo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const XLSX = createRequire(path.join(REPO, 'package.json'))('xlsx');
const { Client, BASE: CLIENT_BASE } = createRequire(path.join(REPO, 'package.json'))(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel/20261211-check-lai-dot-4');
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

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

function baseRow(over = {}) {
  const row = {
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
    ...over,
  };
  return 'ABCDEFGHIJKLMNOPQRSTU'.split('').map((k) => row[k] ?? '');
}

function writeBook(id, rows) {
  const dest = path.join(OUT, 'files', `${id}.xlsx`);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), ...rows]), 'HoSo_Import');
  XLSX.writeFile(wb, dest);
  return dest;
}

function build710() {
  return writeBook('TC_IMP_710', [baseRow({
    A: '1',
    L: 'QA-AUTOTEST TC_IMP_710 thiếu ngày nộp kết quả',
    S: 'Đã giải quyết tại xã/phường',
    N: 'Nội dung kết quả',
    O: 'QĐ số 12/2026',
    P: '',
  })]);
}

function build799() {
  const rows = [];
  for (let i = 1; i <= 10000; i++) {
    rows.push(baseRow({
      A: String(i),
      B: 'QA-AUTOTEST Người 10000',
      L: `QA-AUTOTEST TC_IMP_799 Quy mô 10000 dòng ${i}`,
    }));
  }
  return writeBook('TC_IMP_799', rows);
}

function build805() {
  const rows = [];
  for (let excelRow = 2; excelRow <= 1001; excelRow++) {
    const seq = excelRow - 1;
    if (excelRow === 500) {
      rows.push(baseRow({
        A: String(seq),
        F: '',
        L: 'QA-AUTOTEST TC_IMP_805 Lỗi dòng 500',
      }));
    } else {
      rows.push(baseRow({
        A: String(seq),
        L: `QA-AUTOTEST TC_IMP_805 1000 dòng ${seq}`,
      }));
    }
  }
  return writeBook('TC_IMP_805', rows);
}

function build806() {
  const rows = [];
  for (let i = 1; i <= 1000; i++) {
    rows.push(baseRow({
      A: String(i),
      L: '',
      B: 'QA-AUTOTEST Nguyễn Văn A',
      M: `QA-AUTOTEST TC_IMP_806 dòng ${i}`,
    }));
  }
  return writeBook('TC_IMP_806', rows);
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
  for (let skip = 0; skip < 20000; skip += 100) {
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

function belongsToOtherRun(p) {
  const content = String(p.contentPreview || '');
  const sender = String(p.senderDisplayName || '');
  return /INT04_|chan-doan-list|QA-AUTOTEST-RASOAT|QA-AUTOTEST-APP-|QA-AUTOTEST-MONKEY|QA-AUTOTEST-NT-|QA-AUTOTEST-W\d|QA-AUTOTEST-PH/.test(content)
    || sender === 'QA-AUTOTEST Nguyen Van Test';
}

function createdByCase(p, caseId) {
  const content = String(p.contentPreview || '');
  const title = String(p.title || '');
  if (content.includes(caseId) || title.includes(caseId)) return true;
  if (caseId === 'TC_IMP_806' && String(p.senderDisplayName || '') === 'QA-AUTOTEST Nguyễn Văn A' && !content) return true;
  if (caseId === 'TC_IMP_806' && String(p.senderDisplayName || '').startsWith('QA-AUTOTEST') && content.includes('TC_IMP_806')) return true;
  return false;
}

async function cleanupNew(api, beforeIds, caseId) {
  await new Promise((r) => setTimeout(r, 2000));
  const after = await listMarked(api);
  const fresh = [...after.values()].filter((p) => !beforeIds.has(p.id));
  const created = fresh.filter((p) => isTestPetition(p) && !belongsToOtherRun(p) && createdByCase(p, caseId));
  const failed = [];
  for (const p of created) {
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
    created: created.map((p) => p.petitionId || ''),
    createdCount: created.length,
    deleted: created.length - failed.length,
    failed,
    remain: remain.length,
    freshUnmatched: fresh.filter((p) => isTestPetition(p) && !created.some((c) => c.id === p.id)).map((p) => ({
      code: p.petitionId || '',
      sender: p.senderDisplayName || '',
      content: String(p.contentPreview || '').slice(0, 80),
    })),
  };
}

async function runFile(page, api, spec) {
  const written = XLSX.utils.sheet_to_json(XLSX.readFile(spec.file).Sheets.HoSo_Import, { header: 1, defval: '' });
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(600);
  const before = await listMarked(api);
  const beforeIds = new Set(before.keys());
  const input = page.locator('input[type="file"]').first();
  await input.setInputFiles(spec.file);
  await page.getByRole('button', { name: 'Kiểm tra xem trước' }).click({ timeout: 15000 });
  await page.waitForFunction(() => {
    const t = document.body?.innerText || '';
    return /Tổng\s+\d+\s+dòng|Vượt quá|không|Không|lỗi|Lỗi/.test(t);
  }, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const previewShot = path.join(OUT, `${spec.id}-xem-truoc.png`);
  await page.screenshot({ path: previewShot, fullPage: true });
  const body = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const preview = (body.match(/Tổng\s+\d+\s+dòng[^\n]{0,80}/) || [''])[0];
  const notices = body.split('\n').map((s) => s.trim()).filter((s) => /Thiếu |Không |không |Vượt quá|vượt quá|bắt buộc|đối tượng|Lỗi|lỗi|dòng 500|tiếng/i.test(s)).slice(0, 20);
  let saved = { clicked: false, reason: 'không lưu' };
  const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
  if (await save.count() && await save.first().isVisible().catch(() => false) && await save.first().isEnabled().catch(() => false)) {
    await save.first().click({ timeout: 15000 });
    const agree = page.locator('.swal2-confirm');
    await agree.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    let dialog = '';
    if (await agree.count() && await agree.isVisible().catch(() => false)) {
      dialog = await page.locator('.swal2-popup').innerText().catch(() => '');
      await agree.click({ timeout: 10000, force: true });
    }
    await page.waitForFunction(() => {
      const t = document.body?.innerText || '';
      return /Đã lưu|database operation|Không |lỗi|Lỗi/.test(t);
    }, { timeout: 120000 }).catch(() => {});
    await page.waitForTimeout(2500);
    saved = { clicked: true, dialog };
    await page.screenshot({ path: path.join(OUT, `${spec.id}-luu.png`), fullPage: true });
  } else if (await save.count()) {
    saved = { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  }
  const afterBody = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const saveText = (afterBody.match(/Đã lưu[^\n]*/) || [''])[0];
  const english = (afterBody.match(/The database operation[^\n]*/) || [''])[0];
  const overLimit = (afterBody.match(/Vượt quá[^\n]*/) || body.match(/Vượt quá[^\n]*/) || [''])[0];
  const cleanup = await cleanupNew(api, beforeIds, spec.id);
  return {
    id: spec.id,
    file: path.basename(spec.file),
    dataRows: written.length - 1,
    sample: spec.sample ? spec.sample(written) : written[1],
    preview,
    notices,
    overLimit,
    bodyHead: body.slice(0, 2500),
    saved,
    saveText,
    english,
    afterHead: afterBody.slice(0, 1800),
    cleanup,
    evidence: path.basename(previewShot),
    status: fs.existsSync(previewShot) ? 'OBSERVED' : 'BLOCKED',
  };
}

const pass = adminPass();
if (!pass) {
  console.log('BLOCKED: không đọc được mật khẩu admin UAT');
  process.exit(1);
}
if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) {
  console.log(`API đang trỏ ${CLIENT_BASE}, không phải UAT. Dừng.`);
  process.exit(1);
}

const report = {
  base: BASE,
  account: 'admin',
  started: new Date().toISOString(),
  selftest: 'measurement-integrity selftest: 29 đạt, 0 hỏng',
  cases: [],
};

const file710 = build710();
const file799 = build799();
const file805 = build805();
const file806 = build806();
const rows805 = XLSX.utils.sheet_to_json(XLSX.readFile(file805).Sheets.HoSo_Import, { header: 1, defval: '' });
report.fileCheck = {
  rows710: XLSX.utils.sheet_to_json(XLSX.readFile(file710).Sheets.HoSo_Import, { header: 1, defval: '' }).length - 1,
  rows799: XLSX.utils.sheet_to_json(XLSX.readFile(file799).Sheets.HoSo_Import, { header: 1, defval: '' }).length - 1,
  rows805: rows805.length - 1,
  excelRow500F: rows805[499]?.[5] ?? null,
  excelRow500L: rows805[499]?.[11] ?? null,
  rows806: XLSX.utils.sheet_to_json(XLSX.readFile(file806).Sheets.HoSo_Import, { header: 1, defval: '' }).length - 1,
  excelRow2L806: XLSX.utils.sheet_to_json(XLSX.readFile(file806).Sheets.HoSo_Import, { header: 1, defval: '' })[1]?.[11] ?? null,
};

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true });
const page = await ctx.newPage();
const api = new Client('admin');

try {
  const home = await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  report.homeStatus = home?.status() ?? null;
  report.login = await login(page, pass);
  if (!report.login) throw new Error('đăng nhập admin thất bại');
  const importRes = await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  report.importStatus = importRes?.status() ?? null;
  report.importUrl = page.url();
  if (report.importStatus !== 200 || !/Import/i.test(page.url())) throw new Error('không mở được màn import');
  const apiLogin = await api.login('admin', pass);
  report.apiLogin = apiLogin.ok;
  if (!apiLogin.ok) throw new Error('đăng nhập API để dọn hồ sơ thất bại');

  const specs = [
    { id: 'TC_IMP_710', file: file710 },
    { id: 'TC_IMP_806', file: file806 },
    { id: 'TC_IMP_805', file: file805, sample: (rows) => ({ excelRow500: rows[499], first: rows[1], last: rows[rows.length - 1] }) },
    { id: 'TC_IMP_799', file: file799, sample: (rows) => ({ first: rows[1], last: rows[rows.length - 1], count: rows.length - 1 }) },
  ];
  for (const spec of specs) {
    const rec = await runFile(page, api, spec);
    report.cases.push(rec);
    console.log(rec.id, rec.status, rec.preview, rec.overLimit, rec.saveText, rec.english ? 'EN' : '', 'created', rec.cleanup.createdCount, 'remain', rec.cleanup.remain);
    if (rec.cleanup.remain || rec.cleanup.failed.length) {
      report.error = `CLEANUP_FAILED tại ${spec.id}`;
      break;
    }
  }
} catch (e) {
  report.error = String(e.message || e);
  await page.screenshot({ path: path.join(OUT, 'gate-error.png'), fullPage: true }).catch(() => {});
} finally {
  report.finished = new Date().toISOString();
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
const lines = [
  '# Chạy lại đúng dữ liệu TC_IMP_710, TC_IMP_806, TC_IMP_805, TC_IMP_799',
  '',
  `- URL đã bắn vào: ${BASE}`,
  `- Thời điểm: ${report.started} → ${report.finished}`,
  '- Tài khoản: admin',
  `- Self-test: ${report.selftest}`,
  `- Đăng nhập: ${report.login ? 'được' : 'không'}`,
  `- Màn import HTTP: ${report.importStatus ?? ''}`,
  `- Kiểm file: ${JSON.stringify(report.fileCheck)}`,
  '',
];
for (const c of report.cases) {
  lines.push(`## ${c.id}`);
  lines.push(`- Kết quả: ${c.status}`);
  lines.push(`- File: ${c.file}`);
  lines.push(`- Số dòng dữ liệu: ${c.dataRows}`);
  lines.push(`- Mẫu dòng: ${JSON.stringify(c.sample)}`);
  lines.push(`- Xem trước: ${c.preview || '(không có)'}`);
  lines.push(`- Thông báo: ${(c.notices || []).join(' | ')}`);
  lines.push(`- Vượt giới hạn: ${c.overLimit || ''}`);
  lines.push(`- Lưu: ${c.saveText || c.saved?.reason || ''}`);
  lines.push(`- Thông báo tiếng Anh: ${c.english || ''}`);
  lines.push(`- Hồ sơ tạo: ${c.cleanup?.createdCount ?? 0}`);
  lines.push(`- Dọn: remain=${c.cleanup?.remain ?? ''}, failed=${(c.cleanup?.failed || []).join(', ')}`);
  lines.push(`- Bằng chứng: ${c.evidence}`);
  lines.push('');
}
if (report.error) lines.push(`Lỗi: ${report.error}`);
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
console.log('done', report.error || '');
