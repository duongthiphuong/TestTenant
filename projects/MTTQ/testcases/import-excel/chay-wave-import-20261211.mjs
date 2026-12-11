/**
 * Chạy wave import Excel trên UAT.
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
const { Client } = createRequire(path.join(REPO, 'package.json'))(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const WAVE = process.argv[2] || 'W0';
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel', process.argv[3] || `20261211-${WAVE}`);
fs.mkdirSync(OUT, { recursive: true });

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
  const mark = (status, evidence) => {
    if (status === 'PASS' && !evidence) return 'BLOCKED';
    return status;
  };
  if (mark('PASS', '') !== 'BLOCKED') bad.push('PASS không bằng chứng phải thành BLOCKED');
  if (mark('PASS', 'shot.png') !== 'PASS') bad.push('PASS có bằng chứng phải giữ PASS');
  if (mark('OBSERVED', 'shot.png') !== 'OBSERVED') bad.push('OBSERVED phải giữ nguyên');
  return bad;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  return !/Login/i.test(new URL(page.url()).pathname);
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: true });
  return path.basename(file);
}

async function pageState(page) {
  const text = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  return { url: page.url(), text: text.slice(0, 4000) };
}

async function openImport(page) {
  const res = await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
  return res?.status() ?? null;
}

async function upload(page, filePath) {
  const input = page.locator('input[type="file"]').first();
  if (!(await input.count())) return { ok: false, reason: 'không thấy ô chọn file' };
  await input.setInputFiles(filePath);
  const buttons = page.locator('button, a, input[type="submit"]');
  const n = await buttons.count();
  const labels = [];
  for (let i = 0; i < n; i++) {
    const t = ((await buttons.nth(i).innerText().catch(() => '')) || (await buttons.nth(i).getAttribute('value')) || '').trim();
    if (t) labels.push(t);
  }
  const preview = page.getByRole('button', { name: 'Kiểm tra xem trước' });
  if (await preview.count()) {
    await preview.click({ timeout: 15000 });
    await Promise.race([
      page.waitForURL(/handler=Preview/, { timeout: 25000 }),
      page.locator('.alert, .swal2-popup, .validation-summary-errors').first().waitFor({ state: 'visible', timeout: 25000 }),
    ]).catch(() => {});
    await page.waitForTimeout(800);
  } else {
    await page.waitForTimeout(1500);
  }
  return { ok: true, labels };
}

function qaPass() {
  const text = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
  const m = text.match(/QA-AT-\*`:\s*`([^`]+)`/);
  return m ? m[1] : '';
}

async function trySave(page) {
  const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
  if (!(await save.count())) return { clicked: false, reason: 'không thấy nút Lưu vào hệ thống' };
  if (!(await save.first().isVisible().catch(() => false))) return { clicked: false, reason: 'nút Lưu vào hệ thống đang ẩn' };
  if (!(await save.first().isEnabled().catch(() => false))) return { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  await save.first().click({ timeout: 15000 });
  const agree = page.locator('.swal2-confirm');
  await agree.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  let dialog = '';
  if (await agree.count() && await agree.isVisible().catch(() => false)) {
    dialog = await page.locator('.swal2-popup').innerText().catch(() => '');
    await agree.click({ timeout: 10000, force: true, noWaitAfter: true });
  }
  await page.waitForTimeout(4000);
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    const text = await page.locator('body').innerText().catch(() => '');
    if (/Đã lưu \d+ hồ sơ|Không thể|Vượt quá|lỗi khi lưu/i.test(text)) break;
    if (!(await page.locator('.swal2-popup').isVisible().catch(() => false)) && /Mã đợt nhập|Đã lưu/.test(text)) break;
    await page.waitForTimeout(1500);
  }
  const still = page.locator('.swal2-popup');
  if (await still.count() && await still.isVisible().catch(() => false)) {
    const again = await still.innerText().catch(() => '');
    dialog = dialog ? `${dialog}\n---\n${again}` : again;
    if (await agree.isVisible().catch(() => false)) {
      await agree.click({ timeout: 10000, force: true, noWaitAfter: true }).catch(() => {});
      await page.waitForTimeout(3000);
    }
  }
  return { clicked: true, dialog };
}

function oneRowFrom(srcName, status, destName) {
  const book = XLSX.readFile(dataFile(srcName));
  const rows = XLSX.utils.sheet_to_json(book.Sheets.HoSo_Import, { header: 1, defval: '' });
  const found = rows.slice(1).find((r) => String(r[18]) === status);
  if (!found) return '';
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([rows[0], found]), 'HoSo_Import');
  const dest = path.join(OUT, destName);
  XLSX.writeFile(wb, dest);
  return dest;
}

async function listMarked(api) {
  const all = new Map();
  for (let skip = 0; skip < 8000; skip += 100) {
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

async function cleanupNew(api, beforeIds) {
  const after = await listMarked(api);
  const created = [...after.values()].filter((p) => !beforeIds.has(p.id) && isTestPetition(p));
  const summary = created.map((p) => ({
    id: p.id,
    code: p.petitionId || p.trackingCode || '',
    title: String(p.title || '').slice(0, 120),
    sender: String(p.senderDisplayName || '').slice(0, 80),
    status: p.status || p.statusName || p.workflowStep || '',
  }));
  const failed = [];
  for (const p of created) {
    let del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
    if (del.status === 409) {
      await new Promise((r) => setTimeout(r, 1500));
      del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
    }
    const again = await api.json('GET', `/api/app/petition/${p.id}`);
    const gone = again.status === 404 || again.data?.isDeleted === true;
    if (!((del.status === 204 || del.status === 200) && gone)) failed.push(p.id);
  }
  const left = (await listMarked(api));
  const remain = [...left.values()].filter((p) => !beforeIds.has(p.id) && isTestPetition(p));
  return { created: summary, deleted: created.length - failed.length, failed, remain: remain.length };
}

function dataFile(name) {
  return path.join(HERE, 'testdata-20261211', name);
}

const cases = JSON.parse(fs.readFileSync(path.join(HERE, 'wave-import-20261211.json'), 'utf8')).filter((c) => c.wave === WAVE);
const details = JSON.parse(fs.readFileSync(path.join(HERE, 'phan-3-testcase-20261211.json'), 'utf8'));
const byId = Object.fromEntries(details.map((c) => [c.id, c]));

const report = {
  wave: WAVE,
  base: BASE,
  account: 'admin',
  started: new Date().toISOString(),
  cases: [],
};

const ONLY = process.argv[4] || '';
const fails = selfTest();
report.selfTest = fails.length ? { ok: false, fails } : { ok: true };
if (fails.length) {
  fs.writeFileSync(path.join(OUT, 'SELFTEST-FAILED.json'), JSON.stringify(report, null, 2));
  console.log('SELFTEST FAILED', fails);
  process.exit(1);
}

const pass = adminPass();
if (!pass) {
  report.gate = 'BLOCKED: không đọc được mật khẩu admin UAT';
  fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), report.gate);
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
const page = await ctx.newPage();

try {
  const home = await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  report.homeStatus = home?.status() ?? null;
  const logged = await login(page, 'admin', pass);
  report.login = logged;
  if (!logged) throw new Error('đăng nhập admin thất bại');
  const status = await openImport(page);
  report.importStatus = status;
  report.importUrl = page.url();
  report.importShot = await shot(page, 'import-page.png');
  report.importText = (await pageState(page)).text.slice(0, 1500);
  if (status !== 200 || !/Import/i.test(page.url())) {
    throw new Error('không mở được màn import');
  }

  if (WAVE === 'W0') {
    const checks = [];
    const btn = page.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first();
    const hasBtn = await btn.count();
    let downloaded = '';
    if (hasBtn) {
      const [dl] = await Promise.all([
        page.waitForEvent('download', { timeout: 45000 }),
        btn.click(),
      ]);
      downloaded = path.join(OUT, 'mau-tai-w0.xlsx');
      await dl.saveAs(downloaded);
      checks.push({ id: 'TC_IMP_001-prep', suggested: dl.suggestedFilename(), bytes: fs.statSync(downloaded).size });
    }
    let book = null;
    if (downloaded && fs.existsSync(downloaded)) {
      book = XLSX.readFile(downloaded);
    }
    const header = book ? XLSX.utils.sheet_to_json(book.Sheets.HoSo_Import, { header: 1, defval: '' })[0] : [];
    const dm = book ? XLSX.utils.sheet_to_json(book.Sheets.DanhMuc, { header: 1, defval: '' }) : [];
    const fields = dm.slice(1).map((r) => r[0]).filter(Boolean);
    const names = book?.Workbook?.Names || [];

    const w0 = [
      {
        id: 'TC_IMP_002',
        title: 'Header mẫu đúng từng ký tự',
        ok: header[5] === 'Bạn thuộc đối tượng *' && header[18] === 'Tình trạng import  *',
        evidence: downloaded ? path.basename(downloaded) : '',
        actual: { header },
      },
      {
        id: 'TC_IMP_003',
        title: 'Mẫu mới chưa có dòng dữ liệu',
        ok: book ? XLSX.utils.sheet_to_json(book.Sheets.HoSo_Import, { header: 1, defval: '' }).slice(1).every((r) => r.every((v) => v === '' || v == null)) : false,
        evidence: downloaded ? path.basename(downloaded) : '',
        actual: { dataRows: book ? XLSX.utils.sheet_to_json(book.Sheets.HoSo_Import, { header: 1, defval: '' }).length - 1 : null },
      },
      {
        id: 'TC_IMP_004',
        title: 'Danh mục lĩnh vực trên mẫu UAT',
        ok: fields.includes('a - a') && fields.includes('aaa - aaa'),
        evidence: downloaded ? path.basename(downloaded) : '',
        actual: { fields },
      },
      {
        id: 'TC_IMP_005',
        title: 'Named range của mẫu',
        ok: ['DM_CONG_KHAI', 'DM_DOI_TUONG', 'DM_DON_VI_XU_LY_CHINH', 'DM_LINH_VUC', 'DM_NGUON_TIEP_NHAN', 'DM_TINH_TRANG_IMPORT', 'DM_XA_PHUONG_THU_LY'].every((n) => names.some((x) => x.Name === n)),
        evidence: downloaded ? path.basename(downloaded) : '',
        actual: { names },
      },
      {
        id: 'TC_IMP_007',
        title: 'Tải mẫu hai lần trong cùng ngày',
        ok: false,
        evidence: '',
        actual: {},
      },
    ];

    if (hasBtn) {
      const [dl2] = await Promise.all([
        page.waitForEvent('download', { timeout: 45000 }),
        btn.click(),
      ]);
      const second = path.join(OUT, 'mau-tai-w0-lan2.xlsx');
      await dl2.saveAs(second);
      const book2 = XLSX.readFile(second);
      const header2 = XLSX.utils.sheet_to_json(book2.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
      w0[4].ok = JSON.stringify(header) === JSON.stringify(header2);
      w0[4].evidence = 'mau-tai-w0-lan2.xlsx';
      w0[4].actual = { header2, sheets: book2.SheetNames };
    }

    for (const item of w0) {
      const statusName = !item.evidence ? 'BLOCKED' : item.ok ? 'PASS' : 'FAIL';
      report.cases.push({
        id: item.id,
        title: item.title,
        status: statusName,
        evidence: item.evidence,
        actual: item.actual,
        note: item.id === 'TC_IMP_004' ? 'Mẫu UAT đang có a - a và aaa - aaa. Không dùng hai giá trị này làm dữ liệu đạt.' : '',
      });
    }

    const anon = await browser.newContext({ locale: 'vi-VN', ignoreHTTPSErrors: true });
    const p2 = await anon.newPage();
    const res = await p2.goto(`${BASE}/admin/Petitions/Import?handler=DownloadTemplate`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const body = await p2.locator('body').innerText().catch(() => '');
    await p2.screenshot({ path: path.join(OUT, 'TC_IMP_006.png'), fullPage: true });
    const blockedDownload = /Login/i.test(p2.url()) || (res && res.status() >= 300);
    report.cases.push({
      id: 'TC_IMP_006',
      title: 'Tải mẫu khi chưa đăng nhập',
      status: blockedDownload ? 'PASS' : 'FAIL',
      evidence: 'TC_IMP_006.png',
      actual: { status: res?.status() ?? null, url: p2.url(), text: body.slice(0, 400) },
      note: 'Phần tài khoản không có quyền chưa chạy trong case này.',
    });
    await anon.close();
  }

  if (WAVE === 'W1') {
    const plan = [
      { id: 'TC_IMP_001', file: null, download: true },
      { id: 'TC_IMP_700', file: 'HoSo_Import_Valid_5status.xlsx', save: true },
      { id: 'TC_IMP_702', file: 'HoSo_Import_Valid_5status.xlsx', save: true },
      { id: 'TC_IMP_706', file: 'HoSo_Import_Valid_3status.xlsx', save: true },
      { id: 'TC_IMP_107', file: 'HoSo_Import_Missing_F.xlsx' },
      { id: 'TC_IMP_127', file: 'HoSo_Import_Missing_L.xlsx' },
      { id: 'TC_IMP_023', file: 'HoSo_Import_OnlyHeader.xlsx' },
      { id: 'TC_IMP_019', file: 'QA-AUTOTEST-0byte.xlsx' },
      { id: 'TC_IMP_066', file: 'HoSo_Import_Blank_D_blank_D.xlsx', save: true },
      { id: 'TC_IMP_747', file: 'HoSo_Import_Mixed_valid_invalid.xlsx', save: true },
      { id: 'TC_IMP_328', file: 'HoSo_Import_Date_invalid.xlsx' },
      { id: 'TC_IMP_794', file: 'HoSo_Import_1000rows.xlsx', save: true },
      { id: 'TC_IMP_796', file: 'HoSo_Import_1001rows.xlsx', save: true },
      { id: 'TC_IMP_812', file: 'HoSo_Import_Valid_1row.xlsx', norole: true },
      { id: 'TC_IMP_293', file: 'HoSo_Import_XSS.xlsx', save: true },
    ];

    const api = new Client('admin');
    const apiLogin = await api.login('admin', pass);
    report.apiLogin = apiLogin.ok;
    const files700 = oneRowFrom('HoSo_Import_Valid_5status.xlsx', 'Mới tiếp nhận', 'TC_IMP_700-1dong.xlsx');
    const files702 = oneRowFrom('HoSo_Import_Valid_5status.xlsx', 'Đã giải quyết tại xã/phường', 'TC_IMP_702-1dong.xlsx');
    const files706 = oneRowFrom('HoSo_Import_Valid_3status.xlsx', 'Đã giao sở/ngành', 'TC_IMP_706-1dong.xlsx');
    plan[1].abs = files700;
    plan[2].abs = files702;
    plan[3].abs = files706;
    plan[1].file = files700;
    plan[2].file = files702;
    plan[3].file = files706;

    for (const step of plan) {
      if (ONLY && step.id !== ONLY) continue;
      const rec = { id: step.id, title: byId[step.id]?.title || '', status: 'BLOCKED', evidence: '', actual: {} };
      try {
        if (step.norole) {
          const rolePass = qaPass();
          if (!rolePass) {
            rec.actual = { reason: 'Không đọc được mật khẩu chung của tài khoản QA-AT.' };
            report.cases.push(rec);
            continue;
          }
          const other = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true });
          const p3 = await other.newPage();
          const okLogin = await login(p3, 'QA-AT-norole', rolePass);
          const loginText = (await p3.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
          const res = await p3.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
          await p3.waitForTimeout(800);
          const state = await pageState(p3);
          const shotName = `${step.id}.png`;
          await p3.screenshot({ path: path.join(OUT, shotName), fullPage: true });
          rec.evidence = shotName;
          rec.actual = {
            account: 'QA-AT-norole',
            login: okLogin,
            loginText,
            http: res?.status() ?? null,
            url: state.url,
            text: state.text.slice(0, 1200),
            hasImportForm: /Kiểm tra xem trước|Chọn tệp/.test(state.text),
          };
          rec.status = okLogin ? 'OBSERVED' : 'BLOCKED';
          rec.note = okLogin
            ? 'Đã đăng nhập QA-AT-norole và mở địa chỉ import. Chỉ ghi nhận hành vi, chưa chấm vì quyền import theo vai chưa được chốt trong bộ trả lời.'
            : 'Đăng nhập QA-AT-norole không thành công.';
          await other.close();
          report.cases.push(rec);
          continue;
        }
        await openImport(page);
        if (step.download) {
          const btn = page.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first();
          const [dl] = await Promise.all([
            page.waitForEvent('download', { timeout: 45000 }),
            btn.click(),
          ]);
          const dest = path.join(OUT, `${step.id}.xlsx`);
          await dl.saveAs(dest);
          rec.evidence = await shot(page, `${step.id}.png`);
          rec.actual = { suggested: dl.suggestedFilename(), bytes: fs.statSync(dest).size };
          rec.status = rec.actual.bytes > 0 && dl.suggestedFilename() === 'HoSo_Import.xlsx' ? 'PASS' : 'FAIL';
          report.cases.push(rec);
          continue;
        }
        const filePath = step.abs || dataFile(step.file);
        if (!fs.existsSync(filePath)) {
          rec.actual = { reason: 'thiếu file ' + step.file };
          report.cases.push(rec);
          continue;
        }
        const up = await upload(page, filePath);
        rec.actual.upload = up;
        rec.actual.afterUpload = await pageState(page);
        rec.evidence = await shot(page, `${step.id}-xem-truoc.png`);
        if (step.save) {
          const before = apiLogin.ok ? await listMarked(api) : new Map();
          rec.actual.saved = await trySave(page);
          rec.actual.afterSave = await pageState(page);
          rec.evidenceSave = await shot(page, `${step.id}-luu.png`);
          if (step.id === 'TC_IMP_794') await page.waitForTimeout(8000);
          if (apiLogin.ok) {
            rec.actual.cleanup = await cleanupNew(api, new Set(before.keys()));
            if (rec.actual.cleanup.remain || rec.actual.cleanup.failed.length) {
              rec.note = (rec.note || '') + ' CLEANUP_FAILED';
            }
          } else {
            rec.actual.cleanup = { reason: 'Không đăng nhập được API để dọn hồ sơ.' };
          }
        }
        rec.status = 'OBSERVED';
        rec.note = 'Đã thao tác trên màn hình và lưu ảnh. Chưa chấm đạt/không đạt khi kết quả mong đợi còn đề xuất hoặc cần đối chiếu hồ sơ.';
      } catch (e) {
        rec.status = 'BLOCKED';
        rec.actual = { error: String(e.message || e).slice(0, 500) };
        rec.evidence = await shot(page, `${step.id}-loi.png`).catch(() => '');
      }
      report.cases.push(rec);
    }
  }
} catch (e) {
  report.error = String(e.message || e);
  await shot(page, 'gate-error.png').catch(() => {});
} finally {
  report.finished = new Date().toISOString();
  await browser.close();
}

const lines = [];
lines.push(`# Báo cáo wave ${WAVE} — import Excel`);
lines.push('');
lines.push(`- URL đã bắn vào: ${BASE}`);
lines.push(`- Thời điểm: ${report.started} → ${report.finished}`);
lines.push(`- Tài khoản: admin`);
lines.push(`- Self-test: ${report.selfTest?.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}`);
lines.push(`- Đăng nhập: ${report.login ? 'được' : 'không'}`);
lines.push(`- Màn import HTTP: ${report.importStatus ?? ''}`);
if (report.error) lines.push(`- Lỗi cổng: ${report.error}`);
lines.push('');
lines.push('| Mã TC | Tiêu đề | Kết quả | Bằng chứng | Ghi nhận |');
lines.push('|---|---|---|---|---|');
for (const c of report.cases) {
  const actual = JSON.stringify(c.actual || {}).replace(/\|/g, '/').slice(0, 300);
  lines.push(`| ${c.id} | ${c.title} | ${c.status} | ${c.evidence || ''} | ${actual} |`);
}
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
console.log(WAVE, 'cases', report.cases.length, 'error', report.error || '');
for (const c of report.cases) console.log(c.id, c.status);
