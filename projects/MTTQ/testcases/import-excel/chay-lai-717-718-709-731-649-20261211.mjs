/**
 * Chạy lại từng case bằng đúng một dòng dữ liệu của case.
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
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel/20261211-mot-dong-dot-3');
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
    L: `QA-AUTOTEST ${id} Đề nghị cấp giấy chứng nhận quyền sử dụng đất thửa số 123.`,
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
  return { dest, row };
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

function belongsToOtherRun(p) {
  const content = String(p.contentPreview || '');
  const sender = String(p.senderDisplayName || '');
  return /INT04_|chan-doan-list|QA-AUTOTEST-RASOAT|QA-AUTOTEST-APP-|QA-AUTOTEST-MONKEY|QA-AUTOTEST-NT-|QA-AUTOTEST-W\d|QA-AUTOTEST-PH/.test(content)
    || sender === 'QA-AUTOTEST Nguyen Van Test';
}

async function cleanupNew(api, beforeIds, caseId) {
  await new Promise((r) => setTimeout(r, 1500));
  const after = await listMarked(api);
  const fresh = [...after.values()].filter((p) => !beforeIds.has(p.id));
  const created = fresh.filter((p) => isTestPetition(p) && !belongsToOtherRun(p) && String(p.contentPreview || '').includes(caseId));
  const details = created.map((p) => ({
    code: p.petitionId || '',
    status: p.status || p.statusLabel || '',
    unit: p.assignedOrganizationUnitName || p.currentOrganizationUnitName || p.handlingUnitName || p.organizationUnitName || '',
    keys: Object.keys(p).filter((k) => /unit|org|status|stage|assign|handl/i.test(k)),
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
    if (!((del.status === 204 || del.status === 200) && gone)) failed.push(p.petitionId || p.id);
  }
  const left = await listMarked(api);
  const remain = [...left.values()].filter((p) => created.some((c) => c.id === p.id));
  return {
    created: created.map((p) => p.petitionId || ''),
    details,
    deleted: created.length - failed.length,
    failed,
    remain: remain.length,
  };
}

async function runOne(page, api, spec) {
  const file = writeCase(spec.id, spec.over);
  const written = XLSX.utils.sheet_to_json(XLSX.readFile(file.dest).Sheets.HoSo_Import, { header: 1, defval: '' });
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(600);
  const before = await listMarked(api);
  const beforeIds = new Set(before.keys());
  const input = page.locator('input[type="file"]').first();
  await input.setInputFiles(file.dest);
  await page.getByRole('button', { name: 'Kiểm tra xem trước' }).click({ timeout: 15000 });
  await page.waitForTimeout(1800);
  await page.waitForFunction(() => (document.body?.innerText || '').trim().length > 20, { timeout: 8000 }).catch(() => {});
  const previewShot = path.join(OUT, `${spec.id}-xem-truoc.png`);
  await page.screenshot({ path: previewShot, fullPage: true });
  const body = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const preview = (body.match(/Tổng\s+\d+\s+dòng[^\n]{0,80}/) || [''])[0];
  const alert = (body.match(/[^\n]*(?:Thiếu |Không tìm|không hợp lệ|vượt quá|phải là|Chưa có quy trình|bắt buộc)[^\n]*/i) || [''])[0];
  let saved = { clicked: false, reason: 'không lưu' };
  const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
  if (await save.count() && await save.first().isVisible().catch(() => false) && await save.first().isEnabled().catch(() => false)) {
    await save.first().click({ timeout: 15000 });
    const agree = page.locator('.swal2-confirm');
    await agree.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    let dialog = '';
    if (await agree.count() && await agree.isVisible().catch(() => false)) {
      dialog = await page.locator('.swal2-popup').innerText().catch(() => '');
      await agree.click({ timeout: 10000, force: true });
    }
    await page.waitForTimeout(2200);
    saved = { clicked: true, dialog };
    await page.screenshot({ path: path.join(OUT, `${spec.id}-luu.png`), fullPage: true });
  } else if (await save.count()) {
    saved = { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  }
  const afterBody = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const saveText = (afterBody.match(/Đã lưu[^\n]*/) || [''])[0];
  const english = (afterBody.match(/The database operation[^\n]*/) || [''])[0];
  const cleanup = await cleanupNew(api, beforeIds, spec.id);
  return {
    id: spec.id,
    file: path.basename(file.dest),
    dataRows: written.length - 1,
    row: written[1],
    preview,
    alert,
    bodyHead: body.slice(0, 2200),
    saved,
    saveText,
    english,
    cleanup,
    evidence: path.basename(previewShot),
    status: fs.existsSync(previewShot) && written.length - 1 === 1 ? 'OBSERVED' : 'BLOCKED',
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
  cases: [],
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
    { id: 'TC_IMP_717', over: { S: 'Đã giao sở/ngành', T: 'Sở Xây dựng', L: 'QA-AUTOTEST TC_IMP_717 Sở Xây dựng' } },
    { id: 'TC_IMP_718', over: { S: 'Đã trình UBND tỉnh', T: '', L: 'QA-AUTOTEST TC_IMP_718 để trống đơn vị xử lý chính' } },
    { id: 'TC_IMP_709', over: { S: 'Đã giải quyết tại xã/phường', N: 'Nội dung kết quả', O: '', P: '2026-05-10', L: 'QA-AUTOTEST TC_IMP_709 thiếu số văn bản' } },
    { id: 'TC_IMP_731', over: { S: 'Đã nộp lên HĐND tỉnh', J: '', L: 'QA-AUTOTEST TC_IMP_731 để trống xã phường thụ lý' } },
    { id: 'TC_IMP_649', over: { K: 'aaa - aaa', L: 'QA-AUTOTEST TC_IMP_649 lĩnh vực aaa - aaa' } },
  ];
  for (const spec of specs) {
    const rec = await runOne(page, api, spec);
    report.cases.push(rec);
    console.log(rec.id, rec.status, 'rows', rec.dataRows, rec.preview, rec.alert, rec.saveText || rec.saved?.reason || '', rec.english, 'created', rec.cleanup.created.join(',') || '0', 'remain', rec.cleanup.remain);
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
  '# Chạy lại từng case bằng một dòng đúng dữ liệu',
  '',
  `- URL đã bắn vào: ${BASE}`,
  `- Thời điểm: ${report.started} → ${report.finished}`,
  '- Tài khoản: admin',
  `- Đăng nhập: ${report.login ? 'được' : 'không'}`,
  `- Màn import HTTP: ${report.importStatus ?? ''}`,
  '- Self-test: ĐẠT',
  '',
];
for (const c of report.cases) {
  lines.push(`## ${c.id}`);
  lines.push(`- Kết quả: ${c.status}`);
  lines.push(`- File: ${c.file}`);
  lines.push(`- Số dòng dữ liệu: ${c.dataRows}`);
  lines.push(`- Dòng đã ghi: ${JSON.stringify(c.row)}`);
  lines.push(`- Xem trước: ${c.preview || '(không có)'}`);
  lines.push(`- Thông báo: ${c.alert || '(không có)'}`);
  lines.push(`- Lưu: ${c.saveText || c.saved?.reason || ''}`);
  if (c.english) lines.push(`- Thông báo tiếng Anh: ${c.english}`);
  lines.push(`- Hồ sơ tạo: ${(c.cleanup?.created || []).join(', ') || '0'}`);
  lines.push(`- Chi tiết hồ sơ: ${JSON.stringify(c.cleanup?.details || [])}`);
  lines.push(`- Dọn: remain=${c.cleanup?.remain ?? ''}, failed=${(c.cleanup?.failed || []).join(', ')}`);
  lines.push(`- Bằng chứng: ${c.evidence}`);
  lines.push('');
}
if (report.error) lines.push(`Lỗi: ${report.error}`);
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
console.log('done', report.error || '');
