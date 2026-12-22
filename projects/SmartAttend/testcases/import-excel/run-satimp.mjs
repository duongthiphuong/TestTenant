/**
 * Run SATIMP import cases on SmartAttend staging.
 * Evidence + JSON in results/import-satimp-20261222/
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import XLSX from 'xlsx';
import ExcelJS from 'exceljs';

const require = createRequire(import.meta.url);
const { CASES, SCHOOL } = require('./satimp-cases.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const DATA = path.join(__dirname, 'testdata-20261222');
const OUT = path.join(__dirname, '../../results/import-satimp-20261222');
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const SCREENS = {
  M03: { path: '/thiet-lap/truong', tab: null, scoped: false, add: 'Thêm mới' },
  M05: { path: '/thiet-lap/khu-vuc', tab: null, scoped: true, add: 'Thêm khu vực' },
  M07: { path: '/khai-bao/khuon-mat', tab: null, scoped: true, add: 'Thêm mới' },
  'M22-NH': { path: '/khai-bao/danh-muc', tab: 'Năm học', scoped: true, add: 'Thêm năm học' },
  'M22-KH': { path: '/khai-bao/danh-muc', tab: 'Khối', scoped: true, add: 'Thêm khối' },
  'M22-LOP': { path: '/khai-bao/danh-muc', tab: 'Lớp', scoped: true, add: 'Thêm lớp' },
  M23: { path: '/thiet-lap/ca', tab: null, scoped: true, add: 'Thêm mới' },
  M24: { path: '/thiet-lap/lich-hoc', tab: 'Ngày nghỉ', scoped: true, add: 'Thêm ngày nghỉ' },
  M25: { path: '/khai-bao/nhan-vien', tab: null, scoped: true, add: 'Thêm mới' },
};

const TEMPLATE_EXPECT = {
  M03: {
    requiredForm: ['Tên'],
    mustHave: ['Mã trường', 'Tên trường', 'Mô tả'],
    yellow: ['Tên trường'],
    formSkip: [],
  },
  M05: {
    requiredForm: ['Mã', 'Tên'],
    mustHave: ['Mã khu vực', 'Tên khu vực'],
    yellow: ['Mã khu vực', 'Tên khu vực'],
    formSkip: [],
  },
  M07: {
    requiredForm: ['Mã học sinh', 'Họ tên', 'Trường', 'Lớp'],
    mustHave: ['Mã học sinh', 'Họ tên', 'Năm sinh', 'Mã trường', 'Lớp', 'Mã CSDLN'],
    yellow: ['Mã học sinh', 'Họ tên', 'Mã trường', 'Lớp'],
    formSkip: ['Ảnh khuôn mặt'],
    formNeedAnyHsStatus: true,
    formAlias: { Trường: 'Mã trường' },
  },
  'M22-NH': {
    requiredForm: ['Tên', 'Từ ngày'],
    mustHave: ['Năm học', 'Ngày bắt đầu', 'Ngày kết thúc'],
    yellow: ['Năm học', 'Ngày bắt đầu', 'Ngày kết thúc'],
    formSkip: [],
  },
  'M22-KH': {
    requiredForm: ['Tên khối'],
    mustHave: ['Khối', 'Năm học', 'Thứ tự'],
    yellow: ['Năm học', 'Khối'],
    formSkip: [],
  },
  'M22-LOP': {
    requiredForm: ['Tên lớp', 'Mã lớp'],
    mustHave: ['Tên lớp', 'Mã lớp', 'Năm học', 'Khối'],
    yellowRequiredForm: ['Tên lớp', 'Mã lớp'],
    yellow: ['Tên lớp'],
    formSkip: [],
  },
  M23: {
    requiredForm: ['Tên buổi', 'Loại buổi', 'Áp dụng cho', 'Bắt đầu', 'Kết thúc', 'Bắt đầu tính muộn'],
    mustHave: ['Tên buổi', 'Loại buổi', 'Áp dụng cho', 'Giờ bắt đầu', 'Giờ kết thúc'],
    yellow: ['Tên buổi', 'Giờ bắt đầu', 'Giờ kết thúc'],
    formSkip: ['Trường'],
  },
  M24: {
    requiredForm: ['Phạm vi', 'Trường', 'Tên', 'Từ ngày', 'Buổi'],
    mustHave: ['Phạm vi', 'Mã trường', 'Tên ngày nghỉ', 'Từ ngày', 'Đến ngày', 'Buổi'],
    yellow: ['Tên ngày nghỉ', 'Từ ngày'],
    formSkip: [],
    formAlias: { Trường: 'Mã trường', Tên: 'Tên ngày nghỉ' },
  },
  M25: {
    requiredForm: ['Mã nhân viên', 'Họ tên', 'Trường'],
    mustHave: ['Mã nhân viên', 'Họ tên', 'Năm sinh', 'Mã trường', 'Chức danh'],
    yellow: ['Mã nhân viên', 'Họ tên', 'Mã trường'],
    formNeedAny: ['Email', 'Số điện thoại', 'SĐT'],
    formSkip: ['Ảnh khuôn mặt'],
    formAlias: { Trường: 'Mã trường' },
  },
};

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);
  const localBtn = page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ });
  if (await localBtn.count()) await localBtn.first().click();
  else await page.locator('button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/, { timeout: 60000 });
  await page.waitForTimeout(800);
}

async function selectSchool(page) {
  const scope = page.locator('header .ant-select, .ant-layout-header .ant-select, .ant-select:visible').first();
  if (!(await scope.count())) return;
  const current = ((await scope.innerText().catch(() => '')) || '');
  if (current.includes(SCHOOL)) return;
  await scope.click();
  await page.waitForTimeout(400);
  const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-content')
    .filter({ hasText: SCHOOL }).first();
  if (await opt.count()) {
    await opt.click();
    await page.waitForTimeout(900);
  } else {
    await page.keyboard.press('Escape');
  }
}

async function gotoScreen(page, screenId) {
  const s = SCREENS[screenId];
  await page.goto(BASE + s.path, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(900);
  if (s.scoped) await selectSchool(page);
  if (s.tab) {
    const tab = page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: s.tab }).first();
    if (await tab.count()) {
      await tab.click();
      await page.waitForTimeout(700);
    }
  }
}

async function closeModal(page) {
  const huy = page.locator('.ant-modal button:visible, [role=dialog] button:visible').filter({ hasText: /^Hủy$/ });
  if (await huy.count()) await huy.first().click().catch(() => {});
  else await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(300);
}

function parsePreview(text) {
  const num = (label) => {
    const re = new RegExp(label + '\\s*(\\d+)', 'i');
    const m = text.replace(/\n/g, ' ').match(re);
    return m ? Number(m[1]) : null;
  };
  return {
    total: num('Tổng số dòng'),
    add: num('Thêm mới'),
    update: num('Cập nhật'),
    unchanged: num('Không đổi'),
    error: num('Lỗi'),
    text,
  };
}

async function downloadTemplate(page, screenId) {
  await page.locator('button:visible').filter({ hasText: /Nhập Excel/i }).first().click();
  await page.waitForTimeout(500);
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.locator('.ant-modal button:visible, [role=dialog] button:visible').filter({ hasText: /Tải file mẫu/i }).first().click(),
  ]);
  const fp = path.join(EVID, `${screenId}-mau.xlsx`);
  await download.saveAs(fp);
  await closeModal(page);
  return fp;
}

function readTemplate(fp) {
  const wb = XLSX.readFile(fp, { cellStyles: true });
  const dataName = wb.SheetNames.find((n) => !/hướng dẫn/i.test(n)) || wb.SheetNames[0];
  const ws = wb.Sheets[dataName];
  const matrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
  const headers = (matrix[0] || []).map((h) => String(h || '').trim()).filter(Boolean);
  const yellow = [];
  headers.forEach((h, i) => {
    const addr = XLSX.utils.encode_cell({ r: 0, c: i });
    const rgb = ws[addr]?.s?.fgColor?.rgb || ws[addr]?.s?.bgColor?.rgb || '';
    if (String(rgb).toUpperCase().includes('FFF4CC')) yellow.push(h);
  });
  const guide = wb.SheetNames.find((n) => /hướng dẫn/i.test(n));
  const guideRows = guide ? XLSX.utils.sheet_to_json(wb.Sheets[guide], { header: 1, defval: '' }) : [];
  return { headers, yellow, guideRows, dataName };
}

async function uploadAndPreview(page, filePath) {
  await page.locator('button:visible').filter({ hasText: /Nhập Excel/i }).first().click();
  await page.waitForTimeout(500);
  const input = page.locator('.ant-modal input[type=file], input[type=file]').first();
  await input.setInputFiles(filePath);
  await page.waitForTimeout(2200);
  const text = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal, [role=dialog]')].find((d) => d.offsetParent);
    return dlg ? (dlg.innerText || '') : '';
  });
  return { text, preview: parsePreview(text) };
}

async function confirmImport(page) {
  const btn = page.locator('.ant-modal button:visible').filter({ hasText: /Nhập \d+ dòng|Nhập dữ liệu/i }).first();
  if (!(await btn.count()) || (await btn.isDisabled())) return false;
  await btn.click();
  await page.waitForTimeout(2000);
  return true;
}

async function searchList(page, keyword) {
  const box = page.locator('input[placeholder*="Mã"], input[placeholder*="Tên"], input[placeholder*="tìm" i], input[placeholder*="Serial"]').first();
  if (await box.count()) {
    await box.fill(keyword);
    const findBtn = page.locator('button:visible').filter({ hasText: /Tìm kiếm/ }).first();
    if (await findBtn.count()) await findBtn.click();
    else await box.press('Enter');
    await page.waitForTimeout(900);
  }
  return page.evaluate((kw) => {
    const body = document.body.innerText || '';
    const rows = [...document.querySelectorAll('.ant-table-tbody tr')].map((tr) => (tr.innerText || '').replace(/\s+/g, ' ').trim());
    const hits = rows.filter((r) => r.includes(kw));
    return { hits, count: hits.length, bodyHas: body.includes(kw) };
  }, keyword);
}

async function deleteByKeyword(page, keyword) {
  const found = await searchList(page, keyword);
  if (!found.count) return 0;
  let deleted = 0;
  for (let i = 0; i < 8; i++) {
    const row = page.locator('.ant-table-tbody tr').filter({ hasText: keyword }).first();
    if (!(await row.count())) break;
    const del = row.locator('button, a, span').filter({ has: page.locator('.anticon-delete, [aria-label=delete]') }).first();
    const icon = row.locator('.anticon-delete').first();
    if (await icon.count()) await icon.click();
    else if (await del.count()) await del.click();
    else {
      const lastBtn = row.locator('button').last();
      if (await lastBtn.count()) await lastBtn.click();
      else break;
    }
    await page.waitForTimeout(400);
    const ok = page.locator('.ant-modal button:visible, .ant-popconfirm button:visible, .ant-popover button:visible')
      .filter({ hasText: /Xóa|Đồng ý|OK|Xác nhận/i }).first();
    if (await ok.count()) await ok.click();
    await page.waitForTimeout(800);
    deleted += 1;
  }
  return deleted;
}

function includesAny(text, needles) {
  const t = (text || '').toLowerCase();
  return needles.some((n) => t.includes(String(n).toLowerCase()));
}

function countNeedles(text, needles) {
  const t = (text || '').toLowerCase();
  return needles.filter((n) => t.includes(String(n).toLowerCase())).length;
}

async function runTemplate(page, tc) {
  await gotoScreen(page, tc.screen);
  const fp = await downloadTemplate(page, tc.screen);
  const parsed = readTemplate(fp);
  const exp = TEMPLATE_EXPECT[tc.screen];
  const missing = exp.mustHave.filter((c) => !parsed.headers.includes(c));
  const yellowMissing = (exp.yellowRequiredForm || exp.yellow).filter((c) => !parsed.yellow.includes(c));
  let formGap = [];
  if (exp.formNeedAny) {
    const hasEmail = parsed.headers.some((h) => /email/i.test(h));
    const hasPhone = parsed.headers.some((h) => /điện thoại|sđt|sdt/i.test(h));
    const guideText = JSON.stringify(parsed.guideRows).toLowerCase();
    if (!hasEmail && !guideText.includes('email')) formGap.push('Email');
    if (!hasPhone && !/điện thoại|sđt/.test(guideText)) formGap.push('Số điện thoại');
  }
  // Không đòi cột Trạng thái: import mặc định Hoạt động (not-a-bug NAB-01).
  if (tc.screen === 'M25' && !parsed.headers.some((h) => /phòng ban/i.test(h))) {
    formGap.push('Phòng ban, tổ bộ môn');
  }
  if (tc.screen === 'M25' && parsed.headers.some((h) => /mã thẻ/i.test(h))) {
    formGap.push('thừa cột Mã thẻ (form không có)');
  }
  await page.screenshot({ path: path.join(EVID, `${tc.id}.png`), fullPage: true }).catch(() => {});
  const fail = missing.length || yellowMissing.length || formGap.length;
  const note = [
    `headers=${parsed.headers.join('|')}`,
    `vàng=${parsed.yellow.join('|')}`,
    missing.length ? `thiếu cột: ${missing.join(', ')}` : '',
    yellowMissing.length ? `cột bắt buộc chưa nền vàng: ${yellowMissing.join(', ')}` : '',
    formGap.length ? `form có nhưng mẫu/hướng dẫn không có: ${formGap.join(', ')}` : '',
  ].filter(Boolean).join(' · ');
  return {
    status: fail ? 'Failed' : 'Passed',
    actual: fail ? note : '',
    note,
    evidence: fp,
  };
}

async function runImport(page, tc) {
  await gotoScreen(page, tc.screen);
  if (tc.cleanup) await deleteByKeyword(page, tc.cleanup);

  const file = path.join(DATA, tc.file);
  const { text, preview } = await uploadAndPreview(page, file);
  await page.screenshot({ path: path.join(EVID, `${tc.id}-preview.png`), fullPage: true }).catch(() => {});

  if (tc.kind === 'import-upsert') {
    if ((preview.error || 0) > 0 || (preview.add || 0) < 1) {
      await closeModal(page);
      return { status: 'Failed', actual: `Lần 1 không tạo được. ${text.slice(0, 300)}`, note: text };
    }
    await confirmImport(page);
    await closeModal(page);
    await gotoScreen(page, tc.screen);
    const file2 = path.join(DATA, tc.file2);
    const second = await uploadAndPreview(page, file2);
    await page.screenshot({ path: path.join(EVID, `${tc.id}-preview2.png`), fullPage: true }).catch(() => {});
    const p2 = second.preview;
    const updated = (p2.update || 0) >= 1 && (p2.add || 0) === 0;
    if ((p2.error || 0) === 0) await confirmImport(page);
    await closeModal(page);
    await gotoScreen(page, tc.screen);
    const found = await searchList(page, tc.search);
    await page.screenshot({ path: path.join(EVID, `${tc.id}-list.png`), fullPage: true }).catch(() => {});
    const one = found.count === 1;
    const name2 = /Lan 2/.test(found.hits.join(' '));
    if (tc.cleanup) await deleteByKeyword(page, tc.cleanup);
    const pass = updated && one && name2;
    return {
      status: pass ? 'Passed' : 'Failed',
      actual: pass ? '' : `Upsert lệch: preview2 thêm=${p2.add} cập nhật=${p2.update} lỗi=${p2.error}; list=${found.count}; hit=${found.hits.join(' || ')}`,
      note: second.text,
    };
  }

  if (tc.duplicateInFile) {
    const err = preview.error || 0;
    const add = preview.add || 0;
    let created = 0;
    if (err === 0 && add > 0) {
      await confirmImport(page);
      await closeModal(page);
      await gotoScreen(page, tc.screen);
      const found = await searchList(page, tc.search);
      created = found.count;
      await page.screenshot({ path: path.join(EVID, `${tc.id}-list.png`), fullPage: true }).catch(() => {});
    } else {
      await closeModal(page);
    }
    if (tc.cleanup) {
      await gotoScreen(page, tc.screen);
      await deleteByKeyword(page, tc.cleanup);
    }
    const pass = err >= 1 || add <= 1 || created <= 1;
    const actuallyDup = created >= 2 || add >= 2;
    return {
      status: actuallyDup ? 'Failed' : (pass ? 'Passed' : 'Failed'),
      actual: actuallyDup ? `File 2 dòng trùng mã vẫn thêm ${add} / tạo ${created} bản ghi` : '',
      note: text,
    };
  }

  if (tc.observe) {
    const observed = `Lỗi=${preview.error} Thêm=${preview.add} Cập nhật=${preview.update}. ${text.slice(0, 400)}`;
    if ((preview.error || 0) === 0 && (preview.add || 0) > 0) {
      await confirmImport(page);
    }
    await closeModal(page);
    if (tc.cleanup) {
      await gotoScreen(page, tc.screen);
      await deleteByKeyword(page, tc.cleanup);
    }
    return { status: 'Passed', actual: '', note: `Quan sát: ${observed}`, observe: observed };
  }

  if (tc.expectError) {
    const hasErr = (preview.error || 0) >= 1;
    let needlesOk = true;
    if (tc.errorNeedles?.length) {
      needlesOk = tc.multiError
        ? countNeedles(text, tc.errorNeedles) >= Math.min(3, tc.errorNeedles.length)
        : includesAny(text, tc.errorNeedles);
    }
    let multiOk = true;
    if (tc.multiError) {
      const reason = (text.split('LÝ DO')[1] || text);
      const parts = reason.split(';').map((s) => s.trim()).filter(Boolean);
      multiOk = parts.length >= 2 || countNeedles(text, tc.errorNeedles || []) >= 3;
    }
    // length case: if system accepted, check created then fail
    let created = false;
    if (!hasErr && (preview.add || 0) > 0 && tc.cleanup) {
      await confirmImport(page);
      await closeModal(page);
      await gotoScreen(page, tc.screen);
      const found = await searchList(page, tc.search || tc.cleanup);
      created = found.count > 0;
      await deleteByKeyword(page, tc.cleanup);
    } else {
      await closeModal(page);
      if (tc.search) {
        await gotoScreen(page, tc.screen);
        const found = await searchList(page, tc.search);
        created = found.count > 0;
        if (created && tc.cleanup) await deleteByKeyword(page, tc.cleanup);
      }
    }
    const pass = hasErr && needlesOk && multiOk && !created;
    return {
      status: pass ? 'Passed' : 'Failed',
      actual: pass ? '' : `Kỳ vọng lỗi nhưng preview lỗi=${preview.error} thêm=${preview.add}; created=${created}; needlesOk=${needlesOk}; multiOk=${multiOk}. ${text.slice(0, 350)}`,
      note: text,
    };
  }

  // happy path mutate
  if ((preview.error || 0) > 0 || (preview.add || 0) < 1) {
    await closeModal(page);
    return { status: 'Failed', actual: `Happy path không hợp lệ: lỗi=${preview.error} thêm=${preview.add}. ${text.slice(0, 300)}`, note: text };
  }
  await confirmImport(page);
  await closeModal(page);
  await gotoScreen(page, tc.screen);
  const found = await searchList(page, tc.search);
  await page.screenshot({ path: path.join(EVID, `${tc.id}-list.png`), fullPage: true }).catch(() => {});
  const pass = found.count >= 1 || found.bodyHas;
  if (tc.cleanup) await deleteByKeyword(page, tc.cleanup);
  const remain = tc.cleanup ? await searchList(page, tc.cleanup) : { count: 0 };
  return {
    status: pass ? 'Passed' : 'Failed',
    actual: pass ? '' : `Không thấy ${tc.search} sau import. hits=${found.hits.join(' || ')}`,
    note: `preview thêm=${preview.add}; remain=${remain.count}`,
  };
}

async function writeResults(results) {
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  const wb = new ExcelJS.Workbook();
  const file = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
  await wb.xlsx.readFile(file);
  const ws = wb.getWorksheet('SATIMP-Import');
  if (ws) {
    ws.eachRow((row) => {
      const id = String(row.getCell(1).value || '');
      const r = results.find((x) => x.id === id);
      if (!r) return;
      row.getCell(11).value = r.status;
      row.getCell(12).value = r.status === 'Passed' || r.status === 'Not test' ? '' : (r.actual || '');
    });
  }
  const report = wb.getWorksheet('Report');
  if (report) {
    const now = new Date().toISOString();
    for (const r of results) {
      report.addRow([now, BASE, 'admin_A', 'SATIMP-Import', r.id, r.status, r.actual || r.note || '']);
    }
  }
  await wb.xlsx.writeFile(file);
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(25000);
  await login(page, user, pass);

  const results = [];
  for (const tc of CASES) {
    process.stdout.write(`${tc.id} ... `);
    try {
      const r = tc.kind === 'template' ? await runTemplate(page, tc) : await runImport(page, tc);
      results.push({ id: tc.id, name: tc.caseName, ...r });
      console.log(r.status);
    } catch (e) {
      await page.screenshot({ path: path.join(EVID, `${tc.id}-error.png`), fullPage: true }).catch(() => {});
      await closeModal(page).catch(() => {});
      results.push({ id: tc.id, name: tc.caseName, status: 'Blocked', actual: String(e.message || e).slice(0, 240), note: String(e) });
      console.log('Blocked', e.message);
    }
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  }

  await browser.close();
  await writeResults(results);
  const summary = results.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  console.log(JSON.stringify({ summary, out: OUT }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
