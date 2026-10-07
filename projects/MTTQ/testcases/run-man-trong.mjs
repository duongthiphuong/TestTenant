/**
 * Happy path cho các sheet chưa có case.
 * Đăng nhập quản trị, mở màn, xác nhận không bị chặn quyền.
 * Chỉ bấm Lọc, Tìm hoặc tab. Không bấm Lưu, Xóa, Seed, Gửi.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.TEMP + '/qc-xlsx/node_modules/playwright-core');
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');

const BASE = 'https://ubmattran-caobang.ddns.net';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const XLSX = path.join(HERE, 'testcase_MTTQ.xlsx');
const OUT = path.resolve(HERE, '..', 'results', 'man-trong', '2026-10-04');
const ONLY = (process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);

for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}
function exp(map) {
  return Object.keys(map).map((k) => `${k}. ${map[k]}`).join('\n');
}

const MANS = [
  { id: 'BC01', sheet: 'Báo cáo', url: '/admin/Reports', heading: 'Báo cáo', action: 'loc', nut: 'Lọc' },
  { id: 'TB01', sheet: 'Thông báo', url: '/admin/Notifications', heading: 'Thông báo', action: 'tim', nut: 'Tìm kiếm' },
  { id: 'DB01', sheet: 'Đăng bài', url: '/admin/Cms/BlogPosts', heading: 'Đăng bài', action: 'xem', nut: 'Đăng bài mới' },
  { id: 'LV01', sheet: 'Lĩnh vực', url: '/admin/Catalog/PetitionCategories', heading: 'Lĩnh vực', action: 'xem', nut: 'Thêm lĩnh vực' },
  { id: 'NL01', sheet: 'Nhóm lĩnh vực', url: '/admin/Catalog/PetitionCategoryGroups', heading: 'Nhóm lĩnh vực', action: 'xem', nut: 'Thêm nhóm lĩnh vực' },
  { id: 'DT01', sheet: 'Đối tượng', url: '/admin/Catalog/CitizenAudiences', heading: 'Đối tượng', action: 'xem', nut: 'Thêm đối tượng' },
  { id: 'TP01', sheet: 'Tỉnh - TP', url: '/admin/Catalog/Provinces', heading: 'Tỉnh/TP', action: 'xem', nut: 'Thêm tỉnh/TP' },
  { id: 'XP01', sheet: 'Xã - Phường', url: '/admin/Catalog/Wards', heading: 'Xã/Phường', action: 'xem', nut: 'Thêm xã/phường' },
  { id: 'TR01', sheet: 'Trạng thái', url: '/admin/Catalog/StatusConfigs', heading: 'Trạng thái', action: 'xem', nut: 'Thêm trạng thái' },
  { id: 'CD01', sheet: 'Cấp đơn vị', url: '/admin/Catalog/UnitLevels', heading: 'Cấp đơn vị', action: 'xem', nut: 'Thêm cấp đơn vị' },
  { id: 'HQ01', sheet: 'Hướng dẫn sử dụng quản trị', url: '/admin/UserGuides', heading: 'Hướng dẫn sử dụng', action: 'loc', nut: 'Lọc' },
  { id: 'DV01', sheet: 'Đơn vị tổ chức', url: '/admin/Identity/OrganizationUnits', heading: 'Đơn vị tổ chức', action: 'tab', nut: 'Vai trò' },
  { id: 'ND01', sheet: 'Người dùng', url: '/admin/Identity/Users', heading: 'Người dùng', action: 'xem', nut: 'Tạo người dùng mới' },
  { id: 'LC01', sheet: 'Loại claim', url: '/admin/Identity/ClaimTypes', heading: 'Loại claim', action: 'xem', nut: 'Thêm loại claim' },
  { id: 'BM01', sheet: 'Nhật ký bảo mật', url: '/admin/Identity/SecurityLogs', heading: 'Nhật ký bảo mật', action: 'tim', nut: 'Tìm kiếm' },
  { id: 'IT01', sheet: 'Thông tin trang', url: '/admin/Settings/SiteInfo', heading: 'Thông tin trang', action: 'xem', nut: 'Lưu' },
  { id: 'EM01', sheet: 'Mẫu email', url: '/admin/Settings/EmailTemplates', heading: 'Mẫu email', action: 'xem', nut: 'Lưu' },
  { id: 'LT01', sheet: 'Cấu hình lọc trùng', url: '/admin/Catalog/DuplicateCheckSettings', heading: 'Cấu hình lọc trùng', action: 'xem', nut: 'Lưu' },
  { id: 'QT01', sheet: 'Quản lý thông báo', url: '/admin/NotificationManagement', heading: 'Quản lý thông báo', action: 'tab', nut: 'Cá nhân' },
  { id: 'XT01', sheet: 'Yêu cầu xóa tài khoản', url: '/admin/AccountDeletionRequests', heading: 'Yêu cầu xóa tài khoản', action: 'tim', nut: 'Tìm' },
  { id: 'HC01', sheet: 'Cấu hình Hub', url: '/admin/HubNotification/Config', heading: 'Cấu hình Hub', action: 'xem', nut: 'Lưu cấu hình' },
  { id: 'KN01', sheet: 'Kết nối Hub', url: '/admin/HubNotification/Connections', heading: 'Kết nối Hub', action: 'xem', nut: 'Thêm kết nối' },
  { id: 'SD01', sheet: 'Seed dữ liệu mẫu', url: '/admin/SeedTools', heading: 'Seed dữ liệu mẫu', action: 'xem', nut: 'Seed role' },
  { id: 'AK01', sheet: 'Cập nhật APK', url: '/admin/download-app/publish', heading: 'APK', action: 'xem', nut: 'Lưu URL' },
  { id: 'PV01', sheet: 'Phiên bản app', url: '/admin/AppVersions', heading: 'Phiên bản app', action: 'tim', nut: 'Tìm' },
  { id: 'ST01', sheet: 'Cài đặt', url: '/admin/SettingManagement', heading: 'Cài đặt', action: 'tab', nut: 'Captcha' },
  { id: 'NK01', sheet: 'Nhật ký kiểm tra', url: '/admin/AuditLogs', heading: 'Nhật ký kiểm tra', action: 'tab', nut: 'Thay đổi thực thể' },
];

function moTa(m) {
  if (m.action === 'xem') {
    return {
      buoc: lines(['Đăng nhập quản trị', `Mở ${m.url}`, `Kiểm tra tiêu đề và nút «${m.nut}»`, 'Không bấm nút ghi, xóa, seed, gửi']),
      mong: exp({ 3: `Ở đúng ${m.url}. Thấy «${m.heading}». Nút «${m.nut}» hiện và bấm được. Không bị đá về đăng nhập, không báo không có quyền, không có stack.` }),
    };
  }
  if (m.action === 'tab') {
    return {
      buoc: lines(['Đăng nhập quản trị', `Mở ${m.url}`, `Bấm tab «${m.nut}»`]),
      mong: exp({ 3: `Tab «${m.nut}» mở được. Vẫn thấy «${m.heading}». Không bị chặn quyền, không có stack.` }),
    };
  }
  const nhan = m.action === 'loc' ? 'Lọc' : 'Tìm';
  return {
    buoc: lines(['Đăng nhập quản trị', `Mở ${m.url}`, 'Gõ QA-AUTOTEST vào ô tìm', `Bấm ${nhan}`]),
    mong: exp({ 4: `Vẫn ở màn «${m.heading}». Danh sách tải xong. Không bị chặn quyền, không có stack.` }),
  };
}

const CASES = MANS.map((m) => {
  const { buoc, mong } = moTa(m);
  return {
    ...m,
    ten: `${m.sheet} mở được và không bị chặn`,
    uuTien: 'P0',
    tienQuyet: 'Đã đăng nhập tài khoản quản trị.',
    testData: BASE + m.url,
    buoc,
    mongDoi: mong,
    kyThuat: 'CL',
    coverage: 'Happy path',
  };
});

function pass(ok, evidence) {
  return { status: ok ? 'Passed' : 'Failed', evidence };
}
function chan(text, url) {
  return url.includes('/Account/Login') || /không có quyền|access denied|403 forbidden|unauthorized/i.test(text);
}
function hong(text) {
  return /stack trace|sql exception|sqlexception|server error/i.test(text);
}

async function ghiExcel(results) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  for (const c of CASES) {
    const ws = wb.getWorksheet(c.sheet);
    if (!ws) throw new Error('Không có sheet ' + c.sheet);
    let coCase = false;
    ws.eachRow((row, i) => {
      if (i > 1 && String(row.getCell(1).value || '').includes('_')) coCase = true;
    });
    if (coCase && !results.length) continue;
    const have = new Set();
    ws.eachRow((row, i) => {
      if (i > 1) have.add(String(row.getCell(1).value || '').trim());
    });
    if (!have.has(c.id)) {
      ws.addRow([c.id, c.url, c.ten, c.uuTien, c.tienQuyet, c.testData, c.buoc, c.mongDoi, c.kyThuat, c.coverage, '', '']);
    }
    const r = results.find((x) => x.id === c.id);
    if (r) {
      ws.eachRow((row) => {
        if (String(row.getCell(1).value || '').trim() === c.id) row.getCell(11).value = r.status;
      });
    }
  }
  await wb.xlsx.writeFile(XLSX);
}

async function daySheet() {
  for (const c of CASES) {
    const res = await ghiSheet('taoSheetChucNang', {
      chucNang: c.sheet,
      rows: [{
        id: c.id, ref: c.url, ten: c.ten, uuTien: c.uuTien, tienQuyet: c.tienQuyet,
        testData: c.testData, buoc: c.buoc, mongDoi: c.mongDoi, kyThuat: c.kyThuat, coverage: c.coverage,
      }],
    });
    console.log(c.sheet, res.daThem, res.boQuaViTrung);
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  await ghiExcel([]);
  try {
    await daySheet();
  } catch (e) {
    console.log('GOOGLE-TAO', e.message);
  }

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  page.setDefaultTimeout(20000);
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', process.env.MTTQ_ADMIN_USER);
  await page.fill('#password-input', process.env.MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 40000 }).catch(() => {}),
    page.locator('button[type="submit"]').click(),
  ]);
  if (page.url().includes('/Account/Login')) throw new Error('Không đăng nhập quản trị được');

  const results = [];
  for (const c of CASES) {
    if (ONLY.length && !ONLY.includes(c.id)) continue;
    try {
      await page.goto(BASE + c.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.getByText(c.heading, { exact: false }).first().waitFor({ timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(500);
      let text = await page.locator('body').innerText();
      let url = new URL(page.url()).pathname;
      const moDuoc = text.includes(c.heading) && !chan(text, page.url()) && !hong(text);
      let nutOk = false;
      if (c.action === 'xem') {
        const nut = page.getByRole('button', { name: new RegExp(c.nut.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first();
        nutOk = (await nut.count()) > 0 && !(await nut.isDisabled());
      } else if (c.action === 'tab') {
        const tab = page.getByRole('tab', { name: c.nut }).first();
        const nut = (await tab.count()) ? tab : page.getByRole('button', { name: c.nut, exact: true }).first();
        await nut.click();
        await page.waitForTimeout(600);
        text = await page.locator('body').innerText();
        url = new URL(page.url()).pathname;
        nutOk = text.includes(c.heading) && !chan(text, page.url()) && !hong(text);
      } else {
        const o = page.locator('input[type="search"]:visible, input[name="Filter"]:visible, input[type="text"]:visible').first();
        if (await o.count() && await o.isEditable()) await o.fill('QA-AUTOTEST');
        await page.getByRole('button', { name: c.nut, exact: true }).first().click();
        await page.waitForTimeout(800);
        text = await page.locator('body').innerText();
        url = new URL(page.url()).pathname;
        nutOk = text.includes(c.heading) && !chan(text, page.url()) && !hong(text);
      }
      const status = moDuoc && nutOk ? 'Passed' : 'Failed';
      const evidence = `url=${url} mo=${moDuoc} nut=${nutOk}`;
      results.push({ id: c.id, sheet: c.sheet, status, evidence });
      console.log(c.id, status, evidence);
    } catch (e) {
      const evidence = String(e.message || e).split('\n')[0].slice(0, 220);
      results.push({ id: c.id, sheet: c.sheet, status: 'Failed', evidence });
      console.log(c.id, 'Failed', evidence);
    }
  }
  await browser.close();
  await ghiExcel(results);

  let ghi = 0;
  for (const r of results) {
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: r.sheet,
        id: r.id,
        trangThai: r.status,
        moiTruong: BASE,
        taiKhoan: 'admin',
        bangChung: r.evidence,
        ghiChu: r.status === 'Failed' ? r.evidence : '',
      });
      ghi += 1;
    } catch (e) {
      console.log('GOOGLE', r.id, e.message.slice(0, 160));
    }
  }
  const dem = {};
  for (const r of results) dem[r.status] = (dem[r.status] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
    '# Happy path các màn chưa có case',
    '',
    `- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0}`,
    `- Đã ghi Google Sheet: ${ghi}/${results.length}`,
    '',
    ...results.map((r) => `- ${r.sheet} ${r.id} ${r.status}: ${r.evidence}`),
    '',
  ].join('\n'));
  console.log(JSON.stringify({ dem, ghi, tong: results.length }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
