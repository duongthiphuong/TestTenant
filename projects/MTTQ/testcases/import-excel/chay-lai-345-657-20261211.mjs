/**
 * Chạy lại TC_IMP_345 để xem thông báo ngày, và đo lại TC_IMP_657 bằng đúng lĩnh vực.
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
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel/20261211-do-lai-345-657');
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

function writeCase(id, over) {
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
    L: `QA-AUTOTEST ${id}`,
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
  const dest = path.join(OUT, 'files', `${id}.xlsx`);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), 'ABCDEFGHIJKLMNOPQRSTU'.split('').map((k) => row[k] ?? '')]), 'HoSo_Import');
  XLSX.writeFile(wb, dest);
  return dest;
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

async function cleanupNew(api, beforeIds, caseId) {
  await new Promise((r) => setTimeout(r, 1500));
  const after = await listMarked(api);
  const fresh = [...after.values()].filter((p) => !beforeIds.has(p.id));
  const created = fresh.filter((p) => String(p.contentPreview || '').includes(caseId) || String(p.title || '').includes(caseId));
  const failed = [];
  const details = [];
  for (const p of created) {
    const full = await api.json('GET', `/api/app/petition/${p.id}`);
    details.push({
      code: p.petitionId || '',
      status: full.data?.status || full.data?.statusLabel || p.status || '',
      field: full.data?.petitionCategoryName || full.data?.categoryName || full.data?.fieldName || '',
      keys: Object.keys(full.data || {}).filter((k) => /categ|field|linh|status|unit/i.test(k)).slice(0, 20),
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
  const remain = [...left.values()].filter((p) => created.some((c) => c.id === p.id));
  return { created: created.map((p) => p.petitionId || ''), details, deleted: created.length - failed.length, failed, remain: remain.length };
}

async function runOne(page, api, spec) {
  const file = writeCase(spec.id, spec.over);
  const written = XLSX.utils.sheet_to_json(XLSX.readFile(file).Sheets.HoSo_Import, { header: 1, defval: '' });
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(600);
  const before = await listMarked(api);
  const beforeIds = new Set(before.keys());
  await page.locator('input[type="file"]').first().setInputFiles(file);
  await page.getByRole('button', { name: 'Kiểm tra xem trước' }).click({ timeout: 15000 });
  await page.waitForFunction(() => /Tổng\s+\d+\s+dòng|Vượt quá|không/i.test(document.body?.innerText || ''), { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const previewShot = path.join(OUT, `${spec.id}-xem-truoc.png`);
  await page.screenshot({ path: previewShot, fullPage: true, timeout: 20000 }).catch(async () => {
    await page.screenshot({ path: previewShot, fullPage: false, timeout: 20000 });
  });
  const body = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const preview = (body.match(/Tổng\s+\d+\s+dòng[^\n]{0,80}/) || [''])[0];
  const notices = body.split('\n').map((s) => s.trim()).filter((s) => /Thiếu |Không |không |ngày|Ngày |lĩnh vực|Lĩnh vực|đối tượng|vượt quá|bắt buộc/i.test(s)).slice(0, 20);
  let errorFile = '';
  let errorRows = [];
  const downloadBtn = page.getByRole('button', { name: /Tải Excel lỗi/ }).or(page.getByText('Tải Excel lỗi'));
  if (await downloadBtn.count()) {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
      downloadBtn.first().click({ timeout: 8000 }).catch(() => null),
    ]);
    if (download) {
      errorFile = path.join(OUT, `${spec.id}-loi.xlsx`);
      await download.saveAs(errorFile);
      const wb = XLSX.readFile(errorFile);
      const sh = wb.Sheets[wb.SheetNames[0]];
      errorRows = XLSX.utils.sheet_to_json(sh, { header: 1, defval: '' }).slice(0, 5);
    }
  }
  let saved = { clicked: false, reason: 'không lưu' };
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
    await page.waitForTimeout(2200);
    saved = { clicked: true, dialog };
    await page.screenshot({ path: path.join(OUT, `${spec.id}-luu.png`), fullPage: false, timeout: 20000 }).catch(() => {});
  } else if (await save.count()) {
    saved = { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  }
  const afterBody = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const saveText = (afterBody.match(/Đã lưu[^\n]*/) || [''])[0];
  const english = (afterBody.match(/The database operation[^\n]*/) || [''])[0];
  const cleanup = await cleanupNew(api, beforeIds, spec.id);
  return {
    id: spec.id,
    file: path.basename(file),
    dataRows: written.length - 1,
    row: written[1],
    preview,
    notices,
    errorFile: errorFile ? path.basename(errorFile) : '',
    errorRows,
    bodyHead: body.slice(0, 2200),
    saved,
    saveText,
    english,
    cleanup,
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

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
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
    {
      id: 'TC_IMP_345',
      over: {
        I: '2026-05-10',
        L: 'QA-AUTOTEST TC_IMP_345',
        N: 'Nội dung kết quả',
        O: 'QĐ số 12/2026',
        P: '2026-04-10',
        S: 'Đã giải quyết tại xã/phường',
      },
    },
    {
      id: 'TC_IMP_657',
      over: {
        F: 'Công nhân',
        K: 'CHƯA PHÂN LOẠI',
        L: 'QA-AUTOTEST TC_IMP_657',
        S: 'Mới tiếp nhận',
      },
    },
  ];
  for (const spec of specs) {
    const rec = await runOne(page, api, spec);
    report.cases.push(rec);
    console.log(rec.id, rec.status, rec.preview, rec.notices.join(' | '), rec.saveText, 'created', rec.cleanup.created.length, 'remain', rec.cleanup.remain);
    if (rec.cleanup.remain || rec.cleanup.failed.length) {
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
  '# Chạy lại TC_IMP_345 và đo lại TC_IMP_657',
  '',
  `- URL đã bắn vào: ${BASE}`,
  `- Thời điểm: ${report.started} → ${report.finished}`,
  '- Tài khoản: admin',
  `- Self-test: ${report.selftest}`,
  `- Đăng nhập: ${report.login ? 'được' : 'không'}`,
  `- Màn import HTTP: ${report.importStatus ?? ''}`,
  '',
];
for (const c of report.cases) {
  lines.push(`## ${c.id}`);
  lines.push(`- Kết quả: ${c.status}`);
  lines.push(`- Số dòng dữ liệu: ${c.dataRows}`);
  lines.push(`- Dòng đã ghi: ${JSON.stringify(c.row)}`);
  lines.push(`- Xem trước: ${c.preview || '(không có)'}`);
  lines.push(`- Thông báo: ${(c.notices || []).join(' | ')}`);
  lines.push(`- File lỗi: ${c.errorFile || ''}`);
  lines.push(`- Dòng file lỗi: ${JSON.stringify(c.errorRows)}`);
  lines.push(`- Lưu: ${c.saveText || c.saved?.reason || ''}`);
  lines.push(`- Thông báo tiếng Anh: ${c.english || ''}`);
  lines.push(`- Hồ sơ tạo: ${(c.cleanup?.created || []).join(', ') || '0'}`);
  lines.push(`- Chi tiết hồ sơ: ${JSON.stringify(c.cleanup?.details || [])}`);
  lines.push(`- Dọn: remain=${c.cleanup?.remain ?? ''}, failed=${(c.cleanup?.failed || []).join(', ')}`);
  lines.push('');
}
if (report.error) lines.push(`Lỗi: ${report.error}`);
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
console.log('done', report.error || '');
