/**
 * Bấm Lưu hoặc Gửi trên các màn chưa có case, rồi dọn bản ghi QA-AUTOTEST.
 * Không bấm Seed, Khôi phục mặc định, Xóa toàn bộ, Hoàn tất báo cáo, Cập nhật APK.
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

for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

function maMoi() {
  return 'QA' + Date.now().toString(36).slice(-6).toUpperCase();
}
function pass(ok, evidence) {
  return { status: ok ? 'Passed' : 'Failed', evidence };
}
function chan(text, url) {
  return String(url || '').includes('/Account/Login') || /không có quyền|access denied/i.test(text || '');
}
function hong(text) {
  return /stack trace|sql exception|server error/i.test(text || '');
}

const CASES = [
  ['NL01', 'Nhóm lĩnh vực', 'Lưu nhóm lĩnh vực mới rồi ngưng'],
  ['LV01', 'Lĩnh vực', 'Lưu lĩnh vực mới rồi ngưng'],
  ['DT01', 'Đối tượng', 'Lưu đối tượng mới rồi ngưng'],
  ['TP01', 'Tỉnh - TP', 'Lưu tỉnh mới rồi ngưng'],
  ['XP01', 'Xã - Phường', 'Lưu xã mới rồi ngưng'],
  ['TR01', 'Trạng thái', 'Lưu trạng thái mới rồi ngưng'],
  ['CD01', 'Cấp đơn vị', 'Lưu cấp đơn vị mới rồi ngưng'],
  ['DB01', 'Đăng bài', 'Lưu bản nháp rồi xóa'],
  ['DV01', 'Đơn vị tổ chức', 'Lưu đơn vị gốc rồi ngưng'],
  ['LC01', 'Loại claim', 'Lưu loại claim rồi xóa'],
  ['ND01', 'Người dùng', 'Mở form tạo và bấm Lưu'],
  ['BC01', 'Báo cáo', 'Lưu nháp báo cáo'],
  ['QT01', 'Quản lý thông báo', 'Gửi thông báo thử rồi xóa'],
  ['PV01', 'Phiên bản app', 'Mở form thêm version và bấm Lưu'],
  ['IT01', 'Thông tin trang', 'Bấm Lưu cấu hình đang có'],
  ['EM01', 'Mẫu email', 'Bấm Lưu mẫu đang có'],
  ['LT01', 'Cấu hình lọc trùng', 'Bấm Lưu cấu hình đang có'],
  ['HC01', 'Cấu hình Hub', 'Bấm Lưu cấu hình đang có'],
  ['AK01', 'Cập nhật APK', 'Bấm Lưu URL đang có'],
  ['TB01', 'Thông báo', 'Bấm Tìm kiếm'],
  ['NK01', 'Nhật ký kiểm tra', 'Mở tab Thay đổi thực thể'],
];

async function ghiExcel(results) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  for (const [id, sheet, ten] of CASES) {
    const ws = wb.getWorksheet(sheet);
    if (!ws) continue;
    ws.eachRow((row) => {
      if (String(row.getCell(1).value || '').trim() !== id) return;
      row.getCell(3).value = ten;
      row.getCell(7).value = '1. Đăng nhập quản trị\n2. Mở màn\n3. Bấm Lưu hoặc Gửi với dữ liệu QA-AUTOTEST\n4. Ngưng hoặc xóa bản ghi vừa tạo nếu có';
      row.getCell(8).value = 'Luồng lưu hoặc gửi chạy xong, không báo không có quyền, không có stack. Bản ghi thử được ngưng hoặc xóa.';
      const r = results.find((x) => x.id === id);
      if (r) row.getCell(11).value = r.status;
    });
  }
  await wb.xlsx.writeFile(XLSX);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  page.setDefaultTimeout(20000);
  page.on('dialog', async (d) => { await d.accept(); });
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', process.env.MTTQ_ADMIN_USER);
  await page.fill('#password-input', process.env.MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 40000 }).catch(() => {}),
    page.locator('button[type="submit"]').click(),
  ]);
  if (page.url().includes('/Account/Login')) throw new Error('Không đăng nhập quản trị được');

  async function mo(url) {
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(700);
  }
  async function chonDau(el) {
    const val = await el.locator('option').evaluateAll((os) => {
      const o = os.find((x) => x.value && !/chọn|select/i.test(x.textContent || ''));
      return o ? o.value : '';
    });
    if (val) await el.selectOption(val);
  }
  async function chonNgung(el) {
    const val = await el.locator('option').evaluateAll((os) => {
      const o = os.find((x) => /ngưng|inactive/i.test(x.textContent || ''));
      return o ? o.value : '';
    });
    if (val) await el.selectOption(val);
  }
  async function ngung(ma) {
    const dong = page.locator('tbody tr', { hasText: ma }).first();
    if (!(await dong.count())) return 'khong thay dong';
    await dong.getByRole('button', { name: 'Xóa' }).click();
    const dongY = page.getByRole('button', { name: 'Đồng ý' });
    if (await dongY.count()) await dongY.click();
    await page.waitForTimeout(800);
    const con = page.locator('tbody tr', { hasText: ma }).first();
    if (!(await con.count())) return 'da xoa';
    const text = await con.innerText();
    return /Ngưng|Không hoạt động/.test(text) ? 'da ngung' : 'con ' + text.replace(/\s+/g, ' ').slice(0, 60);
  }
  async function xacNhan() {
    const popup = page.locator('.swal2-popup:visible, .modal.show').last();
    if (await popup.count()) {
      const nut = popup.locator('button').filter({ hasText: /^(Đồng ý|Có|Yes|Xóa)$/ }).last();
      if (await nut.count()) await nut.click();
    }
    await page.waitForTimeout(800);
  }
  async function xoaHanhDong(dong) {
    await dong.locator('button.dropdown-toggle').click();
    await page.locator('.dropdown-menu.show a, .dropdown-menu.show button').getByText('Xóa', { exact: true }).click();
    await xacNhan();
  }
  async function dien(form, ten, giaTri) {
    const el = form.locator(`[name="${ten}"]:visible`).first();
    if (!(await el.count())) return;
    const tag = await el.evaluate((n) => n.tagName);
    if (tag === 'SELECT') {
      if (ten === 'Input.Status') await chonNgung(el);
      else await chonDau(el);
    } else {
      const type = await el.getAttribute('type');
      if (type === 'checkbox') {
        if (await el.isChecked()) await el.uncheck();
      } else await el.fill(giaTri);
    }
  }
  async function taoBang(url, nut, tenMa, o, ma) {
    await mo(url);
    await page.getByRole('button', { name: nut }).click();
    await page.waitForTimeout(400);
    const form = page.locator('form').filter({ has: page.locator(`[name="${tenMa}"]`) }).first();
    for (const [ten, giaTri] of o) await dien(form, ten, giaTri);
    await form.getByRole('button', { name: 'Lưu' }).click();
    await page.waitForTimeout(1500);
    const co = await page.locator('tbody tr', { hasText: ma }).count();
    const text = await page.locator('body').innerText();
    const don = co ? await ngung(ma) : '';
    return pass(co > 0 && !chan(text, page.url()) && !hong(text), `co=${co > 0} don=${don}`);
  }

  const only = new Set(String(process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean));
  const results = [];
  async function chay(id, sheet, fn) {
    if (only.size && !only.has(id)) return;
    try {
      const ket = await fn();
      results.push({ id, sheet, ...ket });
    } catch (e) {
      results.push({ id, sheet, status: 'Failed', evidence: String(e.message || e).split('\n')[0].slice(0, 200) });
    }
    const r = results[results.length - 1];
    console.log(id, r.status, r.evidence);
  }

  await chay('NL01', 'Nhóm lĩnh vực', async () => {
    const ma = maMoi();
    return taoBang('/admin/Catalog/PetitionCategoryGroups', 'Thêm nhóm lĩnh vực', 'Input.GroupCode', [
      ['Input.GroupCode', ma],
      ['Input.GroupName', 'QA-AUTOTEST ' + ma],
      ['Input.SortOrder', '0'],
      ['Input.Status', ''],
    ], ma);
  });
  await chay('LV01', 'Lĩnh vực', async () => {
    const ma = maMoi();
    return taoBang('/admin/Catalog/PetitionCategories', 'Thêm lĩnh vực', 'Input.CategoryCode', [
      ['Input.CategoryCode', ma],
      ['Input.CategoryName', 'QA-AUTOTEST ' + ma],
      ['Input.CategoryGroupId', ''],
      ['Input.SortOrder', '0'],
      ['Input.Status', ''],
    ], ma);
  });
  await chay('DT01', 'Đối tượng', async () => {
    const ma = maMoi();
    return taoBang('/admin/Catalog/CitizenAudiences', 'Thêm đối tượng', 'Input.Code', [
      ['Input.Code', ma],
      ['Input.Name', 'QA-AUTOTEST ' + ma],
      ['Input.SortOrder', '0'],
      ['Input.Status', ''],
    ], ma);
  });
  await chay('TP01', 'Tỉnh - TP', async () => {
    const ma = maMoi();
    return taoBang('/admin/Catalog/Provinces', 'Thêm tỉnh/TP', 'Input.ProvinceCode', [
      ['Input.ProvinceCode', ma],
      ['Input.ProvinceName', 'QA-AUTOTEST ' + ma],
      ['Input.Type', ''],
      ['Input.StructureType', ''],
      ['Input.DisplayOrder', '0'],
      ['Input.IsActive', ''],
    ], ma);
  });
  await chay('XP01', 'Xã - Phường', async () => {
    const ma = maMoi();
    return taoBang('/admin/Catalog/Wards', 'Thêm xã/phường', 'Input.WardCode', [
      ['Input.ProvinceId', ''],
      ['Input.WardCode', ma],
      ['Input.WardName', 'QA-AUTOTEST ' + ma],
      ['Input.Type', ''],
      ['Input.StructureType', ''],
      ['Input.DisplayOrder', '0'],
      ['Input.IsActive', ''],
    ], ma);
  });
  await chay('TR01', 'Trạng thái', async () => {
    const ma = maMoi();
    return taoBang('/admin/Catalog/StatusConfigs', 'Thêm trạng thái', 'Input.StatusCode', [
      ['Input.StatusCode', ma],
      ['Input.PublicLabel', 'QA-AUTOTEST ' + ma],
      ['Input.InternalLabel', 'QA-AUTOTEST ' + ma],
      ['Input.SortOrder', '0'],
      ['Input.Status', ''],
    ], ma);
  });
  await chay('CD01', 'Cấp đơn vị', async () => {
    const ma = maMoi();
    return taoBang('/admin/Catalog/UnitLevels', 'Thêm cấp đơn vị', 'Input.Code', [
      ['Input.Code', ma],
      ['Input.Name', 'QA-AUTOTEST ' + ma],
      ['Input.RoleSuffix', ma],
      ['Input.SortOrder', '0'],
      ['Input.IsActive', ''],
    ], ma);
  });

  await chay('DB01', 'Đăng bài', async () => {
    const ma = 'QA-AUTOTEST ' + maMoi();
    await mo('/admin/Cms/BlogPosts/Create');
    await page.locator('#ViewModel_Title').fill(ma);
    await page.locator('#ViewModel_Slug').fill('qa-' + maMoi().toLowerCase());
    await page.locator('#ViewModel_ShortDescription').fill(ma);
    await page.locator('.ProseMirror.toastui-editor-contents').click();
    await page.keyboard.type(ma);
    await page.locator('#button-blog-post-create').click();
    await page.getByRole('button', { name: 'Đồng ý' }).waitFor();
    const cho = page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
    await page.getByRole('button', { name: 'Đồng ý' }).click();
    const res = await cho;
    await page.waitForTimeout(1200);
    const text = await page.locator('body').innerText();
    await mo('/admin/Cms/BlogPosts');
    const loc = page.locator('[name="StatusSelect"]');
    if (await loc.count()) await loc.selectOption({ label: 'Bản nháp' }).catch(() => {});
    const tim = page.locator('input[type="search"]').first();
    if (await tim.count()) {
      await tim.fill(ma);
      await page.waitForTimeout(800);
    }
    const dong = page.locator('tbody tr', { hasText: ma }).first();
    const co = await dong.count();
    let don = 'khong thay de xoa';
    if (co) {
      await xoaHanhDong(dong);
      don = (await page.locator('tbody tr', { hasText: ma }).count()) ? 'con' : 'da xoa';
    }
    const http = res ? res.status() : 0;
    return pass(http > 0 && http < 400 && co > 0 && !chan(text, page.url()) && !hong(text), `http=${http} co=${co > 0} don=${don}`);
  });

  await chay('DV01', 'Đơn vị tổ chức', async () => {
    const ma = maMoi();
    await mo('/admin/Identity/OrganizationUnits');
    await page.getByRole('button', { name: 'Thêm đơn vị gốc' }).click();
    await page.waitForTimeout(400);
    const form = page.locator('form').filter({ has: page.locator('[name="OrganizationUnit.DisplayName"]') }).first();
    await form.locator('[name="OrganizationUnit.BusinessCode"]').fill(ma);
    await form.locator('[name="OrganizationUnit.DisplayName"]').fill('QA-AUTOTEST ' + ma);
    await chonDau(form.locator('[name="OrganizationUnit.UnitType"]'));
    await chonDau(form.locator('[name="OrganizationUnit.Level"]'));
    await form.getByRole('button', { name: 'Lưu' }).click();
    await page.waitForTimeout(1500);
    const text = await page.locator('body').innerText();
    const co = text.includes(ma);
    const moc = page.locator('.ou-text', { hasText: ma }).first();
    let don = 'khong thay';
    if (await moc.count()) {
      await moc.locator('i').click();
      await page.locator('ul.jstree-contextmenu').getByText('Xóa', { exact: true }).click();
      await xacNhan();
      don = (await page.locator('.ou-text', { hasText: ma }).count()) ? 'con' : 'da xoa';
    }
    return pass(co && !chan(text, page.url()) && !hong(text) && don === 'da xoa', `co=${co} don=${don}`);
  });

  await chay('LC01', 'Loại claim', async () => {
    const ma = maMoi();
    const ten = 'QA-AUTOTEST-' + ma;
    await mo('/admin/Identity/ClaimTypes');
    await page.getByRole('button', { name: 'Thêm loại claim' }).click();
    await page.locator('.modal.show #ClaimType_Name').waitFor();
    await page.locator('.modal.show #ClaimType_Name').fill(ten);
    const cho = page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
    await page.locator('.modal.show').getByRole('button', { name: 'Lưu' }).click();
    const res = await cho;
    await page.waitForTimeout(1000);
    const dong = page.locator('tbody tr', { hasText: ten }).first();
    const co = await dong.count();
    let don = 'khong thay';
    if (co) {
      await xoaHanhDong(dong);
      await page.waitForTimeout(1000);
      await mo('/admin/Identity/ClaimTypes');
      don = (await page.locator('tbody tr', { hasText: ten }).count()) ? 'con' : 'da xoa';
    }
    const http = res ? res.status() : 0;
    return pass(http > 0 && http < 400 && co > 0 && don === 'da xoa', `http=${http} co=${co > 0} don=${don}`);
  });

  await chay('ND01', 'Người dùng', async () => {
    const ma = maMoi().toLowerCase();
    await mo('/admin/Identity/Users');
    const nut = page.getByRole('button', { name: 'Tạo người dùng mới' });
    const link = page.getByRole('link', { name: 'Tạo người dùng mới' });
    if (await nut.count()) await nut.click();
    else await link.first().click();
    await page.waitForTimeout(800);
    const user = page.locator('input[name*="UserName"], #UserInfo_UserName').first();
    const email = page.locator('input[type="email"], input[name*="Email"]').first();
    const pass1 = page.locator('input[type="password"]').nth(0);
    const pass2 = page.locator('input[type="password"]').nth(1);
    if (await user.count()) await user.fill('qa' + ma);
    if (await email.count()) await email.fill(`qa-${ma}@example.com`);
    if (await pass1.count()) await pass1.fill('Qa-autotest-1');
    if (await pass2.count()) await pass2.fill('Qa-autotest-1');
    const luu = page.getByRole('button', { name: 'Lưu' }).first();
    let http = 0;
    if (await luu.count()) {
      const cho = page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 12000 }).catch(() => null);
      await luu.click();
      const res = await cho;
      http = res ? res.status() : 0;
    }
    await page.waitForTimeout(1000);
    const text = await page.locator('body').innerText();
    return pass(http > 0 && http < 400 && !chan(text, page.url()) && !hong(text), `http=${http}`);
  });

  await chay('BC01', 'Báo cáo', async () => {
    const ma = 'QA-AUTOTEST ' + maMoi();
    await mo('/admin/Reports/Create');
    await page.locator('#Title').fill(ma);
    await page.getByRole('button', { name: 'Tạo dự thảo từ dữ liệu hồ sơ' }).click();
    await page.waitForFunction(() => {
      const nut = document.getElementById('cvSaveDraftBtn');
      return nut && !nut.disabled;
    }, null, { timeout: 45000 });
    const cho = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/api/app/report'), { timeout: 30000 }).catch(() => null);
    await page.locator('#cvSaveDraftBtn').click();
    const res = await cho;
    await page.waitForTimeout(1500);
    const text = await page.locator('body').innerText();
    const http = res ? res.status() : 0;
    const id = (page.url().match(/Detail\/([0-9a-f-]{36})/i) || [])[1] || '';
    let don = 'chua co id';
    if (id && text.includes(ma)) don = await xoaNhapBaoCao(id);
    return pass(http > 0 && http < 400 && text.includes(ma) && don === 'da xoa' && !chan(text, page.url()) && !hong(text), `http=${http} don=${don}`);
  });

  await chay('QT01', 'Quản lý thông báo', async () => {
    const ma = 'QA-AUTOTEST ' + maMoi();
    await mo('/admin/NotificationManagement');
    await page.getByRole('button', { name: 'Gửi thông báo đơn vị' }).click();
    await page.locator('#publishTitle').waitFor();
    await page.locator('#organizationUnitIds').selectOption({ label: 'QA-AUTOTEST QATKBXN6' });
    await page.locator('#publishTitle').fill(ma);
    await page.locator('#publishContent').fill(ma);
    const cho = page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
    await page.locator('.modal.show').getByRole('button', { name: 'Gửi' }).click();
    const res = await cho;
    await page.waitForTimeout(1200);
    const text = await page.locator('body').innerText();
    const dong = page.locator('tbody tr', { hasText: ma }).first();
    const co = await dong.count();
    let don = 'khong thay';
    if (co) {
      await dong.getByRole('button', { name: 'Xóa', exact: true }).click();
      await xacNhan();
      don = (await page.locator('tbody tr', { hasText: ma }).count()) ? 'con' : 'da xoa';
    }
    const http = res ? res.status() : 0;
    return pass(http > 0 && http < 400 && co > 0 && !chan(text, page.url()) && !hong(text), `http=${http} co=${co > 0} don=${don}`);
  });

  await chay('PV01', 'Phiên bản app', async () => {
    const ver = '9.9.' + String(Date.now()).slice(-5);
    await mo('/admin/AppVersions');
    await page.getByRole('button', { name: 'Thêm version' }).click();
    await page.locator('#fldVersion').waitFor();
    await page.locator('#fldPlatform').selectOption({ label: 'Android' });
    await page.locator('#fldVersion').fill(ver);
    await page.locator('#fldBuild').fill(String(Date.now()).slice(-6));
    await page.locator('#fldReleaseNotes').fill('QA-AUTOTEST ' + ver);
    if (await page.locator('#fldIsActive').isChecked()) await page.locator('#fldIsActive').uncheck();
    if (await page.locator('#fldIsRequired').isChecked()) await page.locator('#fldIsRequired').uncheck();
    const cho = page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
    await page.locator('.modal.show').getByRole('button', { name: 'Lưu' }).click();
    const res = await cho;
    await page.waitForTimeout(1200);
    const tim = page.locator('[name="filterKeyword"]');
    if (await tim.count()) {
      await tim.fill(ver);
      await page.getByRole('button', { name: 'Tìm', exact: true }).click();
      await page.waitForTimeout(800);
    }
    const dong = page.locator('tbody tr', { hasText: ver }).first();
    const co = await dong.count();
    let don = 'khong thay';
    if (co) {
      await dong.getByRole('button', { name: 'Xóa', exact: true }).click();
      await xacNhan();
      don = (await page.locator('tbody tr', { hasText: ver }).count()) ? 'con' : 'da xoa';
    }
    const text = await page.locator('body').innerText();
    const http = res ? res.status() : 0;
    return pass(http > 0 && http < 400 && co > 0 && !chan(text, page.url()) && !hong(text), `http=${http} ver=${ver} don=${don}`);
  });

  async function luuNguyen(id, sheet, url, tenNut) {
    await chay(id, sheet, async () => {
      await mo(url);
      const cho = page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 12000 }).catch(() => null);
      await page.getByRole('button', { name: tenNut }).first().click();
      const res = await cho;
      const text = await page.locator('body').innerText();
      const status = res ? res.status() : 0;
      return pass(status > 0 && status < 400 && !chan(text, page.url()) && !hong(text), `http=${status}`);
    });
  }
  await luuNguyen('IT01', 'Thông tin trang', '/admin/Settings/SiteInfo', 'Lưu');
  await luuNguyen('EM01', 'Mẫu email', '/admin/Settings/EmailTemplates', 'Lưu');
  await luuNguyen('LT01', 'Cấu hình lọc trùng', '/admin/Catalog/DuplicateCheckSettings', 'Lưu');
  await luuNguyen('HC01', 'Cấu hình Hub', '/admin/HubNotification/Config', 'Lưu cấu hình');
  await luuNguyen('AK01', 'Cập nhật APK', '/admin/download-app/publish', 'Lưu URL');

  await chay('TB01', 'Thông báo', async () => {
    await mo('/admin/Notifications');
    await page.getByText('Thông báo').first().waitFor({ timeout: 10000 }).catch(() => {});
    const o = page.locator('input[type="search"]:visible, input[name="Filter"]:visible, input[type="text"]:visible').first();
    if (await o.count() && await o.isEditable()) await o.fill('QA-AUTOTEST');
    await page.getByRole('button', { name: 'Tìm kiếm', exact: true }).first().click();
    await page.waitForTimeout(800);
    const text = await page.locator('body').innerText();
    return pass(text.includes('Thông báo') && !chan(text, page.url()) && !hong(text), 'tim xong');
  });
  await chay('NK01', 'Nhật ký kiểm tra', async () => {
    await mo('/admin/AuditLogs');
    await page.getByText('Nhật ký kiểm tra').first().waitFor({ timeout: 10000 }).catch(() => {});
    const tab = page.getByRole('tab', { name: 'Thay đổi thực thể' }).first();
    await tab.click();
    await page.waitForTimeout(600);
    const text = await page.locator('body').innerText();
    return pass(text.includes('Nhật ký kiểm tra') && !chan(text, page.url()) && !hong(text), 'tab xong');
  });

  async function xoaNhapBaoCao(id) {
    return page.evaluate(async (id) => {
      const r = await abp.ajax({ url: '/api/app/report/' + id, type: 'GET' });
      if (!r || !String(r.title || '').startsWith('QA-AUTOTEST ')) return 'bo qua';
      await abp.ajax({
        url: '/api/app/report/' + id + '/soft-delete',
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ reason: null }),
      });
      return 'da xoa';
    }, id);
  }
  async function donRac() {
    const ghi = [];
    try {
      await mo('/admin/Identity/Users');
      for (let i = 0; i < 4; i++) {
        const dong = page.locator('tbody tr').filter({ hasText: /qa-[a-z0-9]+@example\.com/ }).first();
        if (!(await dong.count())) break;
        const ten = (await dong.innerText()).replace(/\s+/g, ' ').slice(0, 40);
        await xoaHanhDong(dong);
        ghi.push('user ' + ten);
      }
    } catch (e) { ghi.push('user loi ' + String(e.message || e).split('\n')[0].slice(0, 80)); }
    try {
      await mo('/admin/Identity/ClaimTypes');
      for (let i = 0; i < 4; i++) {
        const dong = page.locator('tbody tr', { hasText: 'QA-AUTOTEST-QA' }).first();
        if (!(await dong.count())) break;
        await xoaHanhDong(dong);
        ghi.push('claim');
      }
    } catch (e) { ghi.push('claim loi ' + String(e.message || e).split('\n')[0].slice(0, 80)); }
    try {
      await mo('/admin/Identity/OrganizationUnits');
      for (let i = 0; i < 4; i++) {
        const moc = page.locator('.ou-text').filter({ hasText: /QA-AUTOTEST Q[A-Z0-9]+/ }).first();
        if (!(await moc.count())) break;
        await moc.locator('i').click();
        await page.locator('ul.jstree-contextmenu').getByText('Xóa', { exact: true }).click();
        await xacNhan();
        ghi.push('don vi');
      }
    } catch (e) { ghi.push('don vi loi ' + String(e.message || e).split('\n')[0].slice(0, 80)); }
    try {
      await mo('/admin/Cms/BlogPosts');
      const tim = page.locator('input[type="search"]').first();
      if (await tim.count()) {
        await tim.fill('QA-AUTOTEST');
        await page.waitForTimeout(800);
      }
      for (let i = 0; i < 4; i++) {
        const dong = page.locator('tbody tr', { hasText: 'QA-AUTOTEST ' }).first();
        if (!(await dong.count())) break;
        await xoaHanhDong(dong);
        ghi.push('bai');
        await page.waitForTimeout(500);
      }
    } catch (e) { ghi.push('bai loi ' + String(e.message || e).split('\n')[0].slice(0, 80)); }
    try {
      ghi.push('bao cao ' + await xoaNhapBaoCao('3a241842-e677-2040-321d-9fe313f18c9d'));
    } catch (e) { ghi.push('bao cao loi ' + String(e.message || e).split('\n')[0].slice(0, 80)); }
    console.log('DON', ghi.join(' | ') || 'khong con');
  }
  await donRac();

  await browser.close();
  await ghiExcel(results);
  let ghi = 0;
  for (const r of results) {
    const c = CASES.find((x) => x[0] === r.id);
    try {
      await ghiSheet('suaNoiDung', {
        chucNang: r.sheet,
        rows: [{
          id: r.id,
          ten: c[2],
          buoc: '1. Đăng nhập quản trị\n2. Mở màn\n3. Bấm Lưu hoặc Gửi với dữ liệu QA-AUTOTEST\n4. Ngưng hoặc xóa bản ghi vừa tạo nếu có',
          mongDoi: 'Luồng lưu hoặc gửi chạy xong, không báo không có quyền, không có stack. Bản ghi thử được ngưng hoặc xóa.',
        }],
      });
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
      console.log('GOOGLE', r.id, e.message.slice(0, 140));
    }
  }
  let cu = [];
  try {
    const md = fs.readFileSync(path.join(OUT, 'BATCH-LUU.md'), 'utf8');
    cu = [...md.matchAll(/^- ([A-Z]+\d+) (Passed|Failed): (.*)$/gm)].map((m) => ({ id: m[1], status: m[2], evidence: m[3] }));
  } catch { /* chua co bao cao */ }
  const map = new Map(cu.map((r) => [r.id, r]));
  for (const r of results) map.set(r.id, r);
  const all = CASES.map(([id]) => map.get(id)).filter(Boolean);
  const dem = {};
  for (const r of all) dem[r.status] = (dem[r.status] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'BATCH-LUU.md'), [
    '# Lưu và Gửi các màn chưa có case',
    '',
    `- Passed ${dem.Passed || 0} · Failed ${dem.Failed || 0}`,
    `- Đã ghi Google Sheet lần này: ${ghi}/${results.length}`,
    '',
    ...all.map((r) => `- ${r.id} ${r.status}: ${r.evidence}`),
    '',
  ].join('\n'));
  console.log(JSON.stringify({ dem, ghi, tong: all.length }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
