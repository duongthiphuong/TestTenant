const L = require('./w3-lib');
const { chromium } = require('../../node_modules/playwright');
const XLSX = require('../../node_modules/xlsx');
const fs = require('fs');
const path = require('path');

const RUN_TAG = '20261222';
const OUT_DIR = path.join(__dirname, 'results', `import-export-${RUN_TAG}`);
const EV_DIR = path.join(OUT_DIR, 'evidence');
const TD_DIR = path.join(OUT_DIR, 'testdata');
fs.mkdirSync(EV_DIR, { recursive: true });
fs.mkdirSync(TD_DIR, { recursive: true });

const API_BASE = 'https://hopkhonggiay.ddns.net';
const USERS_URL = L.BASE.replace(/\/$/, '') + '/admin/identity/users';
const HEADERS = ['STT', 'Tên đăng nhập *', 'Email *', 'Mật khẩu', 'Họ và tên', 'Số điện thoại', 'Vai trò', 'Đơn vị tổ chức'];

function makeXlsx(filename, rows, customHeaders = HEADERS) {
  const wb = XLSX.utils.book_new();
  const wsGuide = XLSX.utils.aoa_to_sheet([['Hướng dẫn nhập người dùng từ Excel']]);
  XLSX.utils.book_append_sheet(wb, wsGuide, 'Hướng dẫn');
  const wsData = XLSX.utils.aoa_to_sheet([customHeaders, ...rows]);
  XLSX.utils.book_append_sheet(wb, wsData, 'User_Import');
  const wsCat = XLSX.utils.aoa_to_sheet([['Vai trò', 'Đơn vị tổ chức'], ['Cán bộ', 'QA-AUTOTEST Đơn vị test HKG'], ['Lãnh đạo', '']]);
  XLSX.utils.book_append_sheet(wb, wsCat, 'DanhMuc');
  const full = path.join(TD_DIR, filename);
  XLSX.writeFile(wb, full);
  return full;
}

const results = [];
function rec(id, status, summary, evidence = '') {
  results.push({ id, status, summary, evidence, time: new Date().toISOString() });
  console.log(`[${status}] ${id} — ${summary}`);
}

async function getToken(page) {
  return await page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k);
      if (v && v.includes('access_token')) {
        try {
          const j = JSON.parse(v);
          if (j.access_token) return j.access_token;
        } catch {}
      }
    }
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      const v = sessionStorage.getItem(k);
      if (v && v.includes('access_token')) {
        try {
          const j = JSON.parse(v);
          if (j.access_token) return j.access_token;
        } catch {}
      }
    }
    return null;
  });
}

async function apiReq(page, token, method, ep) {
  return await page.evaluate(async ({ url, method, token }) => {
    const res = await fetch(url, {
      method,
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, ok: res.ok, json, text: text.slice(0, 300) };
  }, { url: API_BASE + ep, method, token });
}

async function cleanupTestUsers(page, token) {
  const list = await apiReq(page, token, 'GET', '/api/identity/users?Filter=qa_autotest_ie_&MaxResultCount=100');
  const items = list.json?.items || [];
  let deleted = 0;
  for (const u of items) {
    if (String(u.userName || '').toLowerCase().startsWith('qa_autotest_ie_')) {
      const del = await apiReq(page, token, 'DELETE', `/api/identity/users/${u.id}`);
      if (del.ok) deleted++;
    }
  }
  const verify = await apiReq(page, token, 'GET', '/api/identity/users?Filter=qa_autotest_ie_&MaxResultCount=100');
  return { deleted, remaining: (verify.json?.items || []).length };
}

async function openImportModal(page) {
  // Close any existing dialog/modal cleanly
  for (let i = 0; i < 3; i++) {
    const closeBtn = page.locator('[role="dialog"] button:has-text("Đóng"), .ant-modal-close').first();
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
    } else {
      break;
    }
  }
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(300);
  await page.locator('button:has-text("Nhập")').first().click();
  await page.waitForTimeout(400);
  await page.locator('[role="menuitem"]:has-text("Nhập")').first().click();
  await page.locator('[role="dialog"]').first().waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(400);
}

async function uploadAndCheck(page, filePath) {
  const input = page.locator('[role="dialog"] input[type="file"]').first();
  await input.setInputFiles(filePath);
  await page.waitForTimeout(500);
  const checkBtn = page.locator('[role="dialog"] button:has-text("Kiểm tra")').first();
  const enabled = await checkBtn.isEnabled().catch(() => false);
  if (enabled) {
    await checkBtn.click();
    await page.waitForTimeout(2500);
  }
  const text = await page.locator('[role="dialog"]').first().innerText().catch(() => '');
  return { enabled, text: text.replace(/\s+/g, ' ').trim() };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const { ctx, page } = await L.login(browser, 'admin_A');
  await page.goto(USERS_URL, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(2000);

  const token = await getToken(page);
  console.log('Token acquired:', !!token);

  // Pre-clean any leftover test users
  const preClean = await cleanupTestUsers(page, token);
  console.log('Pre-clean:', preClean);

  // Get total user count from API
  const apiUsers = await apiReq(page, token, 'GET', '/api/identity/users?MaxResultCount=10');
  const totalCount = apiUsers.json?.totalCount ?? -1;
  console.log('API totalCount:', totalCount);

  // ================= NHÓM 1: EXPORT =================
  // HKG_IE_01..04: Export Excel
  const [expDl] = await Promise.all([
    page.waitForEvent('download', { timeout: 25000 }),
    page.locator('button:has-text("Xuất")').first().click(),
  ]);
  const expFile = path.join(EV_DIR, 'HKG_IE_01-export.xlsx');
  await expDl.saveAs(expFile);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_01-export.png') });

  const expWb = XLSX.readFile(expFile);
  const expSheetsOk = ['Hướng dẫn', 'User_Import', 'DanhMuc'].every(s => expWb.SheetNames.includes(s));
  const expRows = XLSX.utils.sheet_to_json(expWb.Sheets['User_Import'], { header: 1 });
  const expHeader = expRows[0] || [];
  const expHeadersOk = HEADERS.every((h, idx) => expHeader[idx] === h);
  const expDataRows = expRows.slice(1).filter(r => r && r.some(c => c !== undefined && c !== null && String(c).trim() !== ''));

  rec('HKG_IE_01', expSheetsOk && expHeadersOk ? 'Passed' : 'Failed',
    `file=${expDl.suggestedFilename()}, sheets=[${expWb.SheetNames.join(',')}], headersOk=${expHeadersOk}`,
    'evidence/HKG_IE_01-export.xlsx');

  rec('HKG_IE_02', expDataRows.length === totalCount ? 'Passed' : 'Failed',
    `exportedRows=${expDataRows.length}, apiTotalCount=${totalCount}`,
    'evidence/HKG_IE_01-export.xlsx');

  const nonEmptyPwd = expDataRows.filter(r => r[3] !== undefined && r[3] !== null && String(r[3]).trim() !== '');
  rec('HKG_IE_03', nonEmptyPwd.length === 0 ? 'Passed' : 'Failed',
    `nonEmptyPasswordRows=${nonEmptyPwd.length}/${expDataRows.length}`,
    'evidence/HKG_IE_01-export.xlsx');

  const catRows = XLSX.utils.sheet_to_json(expWb.Sheets['DanhMuc'], { header: 1 }).slice(1);
  const roles = catRows.map(r => r[0]).filter(Boolean);
  const orgs = catRows.map(r => r[1]).filter(Boolean);
  rec('HKG_IE_04', roles.length > 0 && orgs.length > 0 ? 'Passed' : 'Failed',
    `DanhMuc roles=${roles.length}, orgUnits=${orgs.length}`,
    'evidence/HKG_IE_01-export.xlsx');

  // HKG_IE_05: Export after search filter
  const searchInput = page.locator('input[placeholder*="Tìm" i], input[type="search"]').first();
  if (await searchInput.isVisible().catch(() => false)) {
    await searchInput.fill('admin');
    await page.waitForTimeout(1500);
    const [expFiltDl] = await Promise.all([
      page.waitForEvent('download', { timeout: 25000 }),
      page.locator('button:has-text("Xuất")').first().click(),
    ]);
    const expFiltFile = path.join(EV_DIR, 'HKG_IE_05-export-filtered.xlsx');
    await expFiltDl.saveAs(expFiltFile);
    const filtRows = XLSX.utils.sheet_to_json(XLSX.readFile(expFiltFile).Sheets['User_Import'], { header: 1 })
      .slice(1).filter(r => r && r.some(c => String(c || '').trim() !== ''));
    await searchInput.fill('');
    await page.waitForTimeout(1000);
    rec('HKG_IE_05', filtRows.length > 0 ? 'Passed' : 'Failed',
      `search="admin" -> exportedRows=${filtRows.length} (totalCount=${totalCount}; ${filtRows.length < totalCount ? 'lọc theo search' : 'xuất toàn bộ danh sách'})`,
      'evidence/HKG_IE_05-export-filtered.xlsx');
  } else {
    rec('HKG_IE_05', 'Blocked', 'Không tìm thấy ô tìm kiếm trên màn Người dùng');
  }

  // ================= NHÓM 2: TEMPLATE =================
  // HKG_IE_06: Tải mẫu từ dropdown Nhập
  await page.locator('button:has-text("Nhập")').first().click();
  await page.waitForTimeout(400);
  const [tplDl] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.locator('[role="menuitem"]:has-text("Tải mẫu")').first().click(),
  ]);
  const tplFile = path.join(EV_DIR, 'HKG_IE_06-template.xlsx');
  await tplDl.saveAs(tplFile);
  const tplWb = XLSX.readFile(tplFile);
  const tplHeader = XLSX.utils.sheet_to_json(tplWb.Sheets['User_Import'], { header: 1 })[0] || [];
  const tplOk = ['Hướng dẫn', 'User_Import', 'DanhMuc'].every(s => tplWb.SheetNames.includes(s)) && HEADERS.every((h, i) => tplHeader[i] === h);
  rec('HKG_IE_06', tplOk ? 'Passed' : 'Failed',
    `file=${tplDl.suggestedFilename()}, sheets=[${tplWb.SheetNames.join(',')}], headersOk=${tplOk}`,
    'evidence/HKG_IE_06-template.xlsx');

  // HKG_IE_07: Tải file mẫu trong modal Import
  await openImportModal(page);
  const [tplModalDl] = await Promise.all([
    page.waitForEvent('download', { timeout: 20000 }),
    page.locator('[role="dialog"] button:has-text("Tải file mẫu")').first().click(),
  ]);
  const tplModalFile = path.join(EV_DIR, 'HKG_IE_07-template-modal.xlsx');
  await tplModalDl.saveAs(tplModalFile);
  rec('HKG_IE_07', fs.statSync(tplModalFile).size > 1000 ? 'Passed' : 'Failed',
    `modalDownload=${tplModalDl.suggestedFilename()}, size=${fs.statSync(tplModalFile).size}B`,
    'evidence/HKG_IE_07-template-modal.xlsx');

  // ================= NHÓM 3: IMPORT HAPPY PATH & OVERWRITE =================
  // HKG_IE_08: Import 1 user mới đầy đủ thông tin
  const f08 = makeXlsx('ie08-valid.xlsx', [
    [1, 'qa_autotest_ie_08', 'qa_autotest_ie_08@qa-autotest.local', '1q2w3E*', 'QA-AUTOTEST IE 08', '0901234508', 'Cán bộ', 'QA-AUTOTEST Đơn vị test HKG'],
  ]);
  const r08 = await uploadAndCheck(page, f08);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_08-preview.png') });
  const saveBtn08 = page.locator('[role="dialog"] button:has-text("Lưu"):not(:has-text("ghi đè"))').first();
  let ie08Saved = false;
  if (await saveBtn08.isVisible().catch(() => false)) {
    await saveBtn08.click();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_08-saved.png') });
    const chk = await apiReq(page, token, 'GET', '/api/identity/users?Filter=qa_autotest_ie_08');
    ie08Saved = (chk.json?.items || []).some(u => u.userName === 'qa_autotest_ie_08');
  }
  rec('HKG_IE_08', ie08Saved ? 'Passed' : 'Failed',
    `savedInApi=${ie08Saved}; preview="${r08.text.slice(0, 140)}"`,
    'evidence/HKG_IE_08-saved.png');

  // HKG_IE_09: Import user mới trống Mật khẩu & STT
  await openImportModal(page);
  const f09 = makeXlsx('ie09-nopwd.xlsx', [
    ['', 'qa_autotest_ie_09', 'qa_autotest_ie_09@qa-autotest.local', '', 'QA-AUTOTEST IE 09', '0901234509', '', ''],
  ]);
  const r09 = await uploadAndCheck(page, f09);
  const saveBtn09 = page.locator('[role="dialog"] button:has-text("Lưu"):not(:has-text("ghi đè"))').first();
  let ie09Saved = false;
  if (await saveBtn09.isVisible().catch(() => false)) {
    await saveBtn09.click();
    await page.waitForTimeout(2500);
    const chk = await apiReq(page, token, 'GET', '/api/identity/users?Filter=qa_autotest_ie_09');
    ie09Saved = (chk.json?.items || []).some(u => u.userName === 'qa_autotest_ie_09');
  }
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_09-result.png') });
  rec('HKG_IE_09', ie09Saved ? 'Passed' : 'Failed',
    `savedWithoutPwdAndStt=${ie09Saved}; preview="${r09.text.slice(0, 120)}"`,
    'evidence/HKG_IE_09-result.png');

  // HKG_IE_10: Import user mới nhiều Vai trò cách nhau bởi ';'
  await openImportModal(page);
  const f10 = makeXlsx('ie10-multirole.xlsx', [
    [1, 'qa_autotest_ie_10', 'qa_autotest_ie_10@qa-autotest.local', '1q2w3E*', 'QA-AUTOTEST IE 10', '', 'Cán bộ;Lãnh đạo', ''],
  ]);
  const r10 = await uploadAndCheck(page, f10);
  const saveBtn10 = page.locator('[role="dialog"] button:has-text("Lưu"):not(:has-text("ghi đè"))').first();
  let ie10Saved = false;
  if (await saveBtn10.isVisible().catch(() => false)) {
    await saveBtn10.click();
    await page.waitForTimeout(2500);
    const chk = await apiReq(page, token, 'GET', '/api/identity/users?Filter=qa_autotest_ie_10');
    ie10Saved = (chk.json?.items || []).some(u => u.userName === 'qa_autotest_ie_10');
  }
  rec('HKG_IE_10', ie10Saved ? 'Passed' : 'Failed',
    `savedMultiRole=${ie10Saved}; preview="${r10.text.slice(0, 120)}"`,
    'evidence/HKG_IE_09-result.png');

  // HKG_IE_11: Lưu và ghi đè user đã tồn tại (qa_autotest_ie_08)
  await openImportModal(page);
  const f11 = makeXlsx('ie11-overwrite.xlsx', [
    [1, 'qa_autotest_ie_08', 'qa_autotest_ie_08@qa-autotest.local', '', 'QA-AUTOTEST IE 08 UPDATED', '0909999999', 'Cán bộ', ''],
  ]);
  const r11 = await uploadAndCheck(page, f11);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_11-preview.png') });
  const ovBtn = page.locator('[role="dialog"] button:has-text("ghi đè")').first();
  let ie11Updated = false;
  let ie11Note = '';
  if (await ovBtn.isVisible().catch(() => false)) {
    await ovBtn.click();
    await page.waitForTimeout(1000);
    // If a confirmation modal pops up, confirm it
    const confirmBtn = page.locator('.ant-modal-confirm-btns button.ant-btn-primary, [role="dialog"] button:has-text("Xác nhận"), [role="dialog"] button:has-text("Đồng ý")').first();
    if (await confirmBtn.isVisible().catch(() => false)) {
      await confirmBtn.click();
      await page.waitForTimeout(2000);
    } else {
      await page.waitForTimeout(1500);
    }
    const chk = await apiReq(page, token, 'GET', '/api/identity/users?Filter=qa_autotest_ie_08');
    const u = (chk.json?.items || []).find(x => x.userName === 'qa_autotest_ie_08');
    ie11Updated = u && (u.phoneNumber === '0909999999' || String(u.name || '').includes('UPDATED') || String(u.surname || '').includes('UPDATED'));
    ie11Note = `phone=${u?.phoneNumber}, name=${u?.surname} ${u?.name}`;
  }
  rec('HKG_IE_11', ie11Updated ? 'Passed' : 'Failed',
    `overwritten=${ie11Updated} (${ie11Note}); preview="${r11.text.slice(0, 100)}"`,
    'evidence/HKG_IE_11-preview.png');

  // HKG_IE_12: Import trùng nhưng bấm Lưu (không ghi đè) -> giữ nguyên dữ liệu cũ
  await openImportModal(page);
  const f12 = makeXlsx('ie12-skip.xlsx', [
    [1, 'qa_autotest_ie_08', 'qa_autotest_ie_08@qa-autotest.local', '', 'QA-AUTOTEST IE 08 SHOULD NOT CHANGE', '0900000000', 'Cán bộ', ''],
  ]);
  const r12 = await uploadAndCheck(page, f12);
  const saveOnlyBtn = page.locator('[role="dialog"] button:has-text("Lưu"):not(:has-text("ghi đè"))').first();
  if (await saveOnlyBtn.isVisible().catch(() => false) && await saveOnlyBtn.isEnabled().catch(() => false)) {
    await saveOnlyBtn.click();
    await page.waitForTimeout(2000);
  }
  const chk12 = await apiReq(page, token, 'GET', '/api/identity/users?Filter=qa_autotest_ie_08');
  const u12 = (chk12.json?.items || []).find(x => x.userName === 'qa_autotest_ie_08');
  const keptOld = u12 && u12.phoneNumber === '0909999999';
  rec('HKG_IE_12', keptOld ? 'Passed' : 'Failed',
    `keptOldPhone=${keptOld} (actual=${u12?.phoneNumber}); preview="${r12.text.slice(0, 120)}"`,
    'evidence/HKG_IE_11-preview.png');

  // ================= NHÓM 4: NEGATIVE & VALIDATION =================
  // HKG_IE_13: Sai định dạng (.txt)
  await openImportModal(page);
  const f13 = path.join(TD_DIR, 'ie13-invalid.txt');
  fs.writeFileSync(f13, 'not an excel file', 'utf8');
  const r13 = await uploadAndCheck(page, f13);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_13-txt.png') });
  const ie13Rejected = !r13.enabled || /xlsx|không hợp lệ|lỗi|định dạng/i.test(r13.text);
  rec('HKG_IE_13', ie13Rejected ? 'Passed' : 'Failed',
    `checkEnabled=${r13.enabled}, dialog="${r13.text.slice(0, 130)}"`,
    'evidence/HKG_IE_13-txt.png');

  // HKG_IE_14: File chỉ có header, không có dòng dữ liệu
  await openImportModal(page);
  const f14 = makeXlsx('ie14-empty.xlsx', []);
  const r14 = await uploadAndCheck(page, f14);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_14-empty.png') });
  const saveVis14 = await page.locator('[role="dialog"] button:has-text("Lưu"):not(:has-text("ghi đè"))').first().isEnabled().catch(() => false);
  rec('HKG_IE_14', !saveVis14 || /trống|không có|0 dòng|lỗi/i.test(r14.text) ? 'Passed' : 'Failed',
    `saveEnabled=${saveVis14}, dialog="${r14.text.slice(0, 130)}"`,
    'evidence/HKG_IE_14-empty.png');

  // HKG_IE_15: Sai tên cột tiêu đề
  await openImportModal(page);
  const f15 = makeXlsx('ie15-wrong-header.xlsx', [[1, 'qa_autotest_ie_15', 'a@b.com']], ['STT', 'WrongCol1', 'WrongCol2']);
  const r15 = await uploadAndCheck(page, f15);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_15-wrong-header.png') });
  const ie15Err = /lỗi|thiếu|không đúng|tiêu đề|cột|invalid/i.test(r15.text);
  rec('HKG_IE_15', ie15Err ? 'Passed' : 'Failed',
    `dialog="${r15.text.slice(0, 150)}"`,
    'evidence/HKG_IE_15-wrong-header.png');

  // HKG_IE_16: Thiếu cột bắt buộc (Tên đăng nhập / Email)
  await openImportModal(page);
  const f16 = makeXlsx('ie16-missing-req.xlsx', [
    [1, '', 'qa_autotest_ie_16a@qa-autotest.local', '', 'Thiếu username', '', '', ''],
    [2, 'qa_autotest_ie_16b', '', '', 'Thiếu email', '', '', ''],
  ]);
  const r16 = await uploadAndCheck(page, f16);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_16-missing-req.png') });
  const ie16Err = /bắt buộc|thiếu|lỗi|không được để trống/i.test(r16.text);
  rec('HKG_IE_16', ie16Err ? 'Passed' : 'Failed',
    `dialog="${r16.text.slice(0, 150)}"`,
    'evidence/HKG_IE_16-missing-req.png');

  // HKG_IE_17: Email sai định dạng
  await openImportModal(page);
  const f17 = makeXlsx('ie17-bad-email.xlsx', [
    [1, 'qa_autotest_ie_17', 'not-an-email', '1q2w3E*', 'Bad Email', '', '', ''],
  ]);
  const r17 = await uploadAndCheck(page, f17);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_17-bad-email.png') });
  const ie17Err = /email|không hợp lệ|lỗi/i.test(r17.text);
  rec('HKG_IE_17', ie17Err ? 'Passed' : 'Failed',
    `dialog="${r17.text.slice(0, 150)}"`,
    'evidence/HKG_IE_17-bad-email.png');

  // HKG_IE_18: Vai trò / Đơn vị không tồn tại trong DanhMuc
  await openImportModal(page);
  const f18 = makeXlsx('ie18-fake-cat.xlsx', [
    [1, 'qa_autotest_ie_18', 'qa_autotest_ie_18@qa-autotest.local', '1q2w3E*', 'Fake Cat', '', 'VaiTroKhongTonTai_XYZ', 'DonViKhongTonTai_XYZ'],
  ]);
  const r18 = await uploadAndCheck(page, f18);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_18-fake-cat.png') });
  const ie18Err = /không tồn tại|không hợp lệ|lỗi|vai trò|đơn vị/i.test(r18.text);
  rec('HKG_IE_18', ie18Err ? 'Passed' : 'Failed',
    `dialog="${r18.text.slice(0, 150)}"`,
    'evidence/HKG_IE_18-fake-cat.png');

  // HKG_IE_19: Hỗn hợp 1 dòng hợp lệ + 1 dòng lỗi
  await openImportModal(page);
  const f19 = makeXlsx('ie19-mixed.xlsx', [
    [1, 'qa_autotest_ie_19ok', 'qa_autotest_ie_19ok@qa-autotest.local', '1q2w3E*', 'Valid Row', '', '', ''],
    [2, 'qa_autotest_ie_19err', '', '1q2w3E*', 'Invalid Row', '', '', ''],
  ]);
  const r19 = await uploadAndCheck(page, f19);
  await page.screenshot({ path: path.join(EV_DIR, 'HKG_IE_19-mixed.png') });
  const ie19Ok = /lỗi|hợp lệ/i.test(r19.text);
  rec('HKG_IE_19', ie19Ok ? 'Passed' : 'Failed',
    `dialog="${r19.text.slice(0, 160)}"`,
    'evidence/HKG_IE_19-mixed.png');

  // Cleanup all created test users
  const postClean = await cleanupTestUsers(page, token);
  console.log('Post-clean:', postClean);

  // ================= NHÓM 5: AUTHZ =================
  // HKG_IE_20: Tài khoản thường (thanh_vien) không truy cập được /admin/identity/users & API export trả 403
  const { ctx: tvCtx, page: tvPage } = await L.login(browser, 'thanh_vien');
  await tvPage.goto(USERS_URL, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
  await tvPage.waitForTimeout(2000);
  await tvPage.screenshot({ path: path.join(EV_DIR, 'HKG_IE_20-authz.png') });
  const tvToken = await getToken(tvPage);
  const tvExpApi = await apiReq(tvPage, tvToken, 'GET', '/api/identity/users/excel-import/export');
  const tvHasBtns = await tvPage.locator('button:has-text("Xuất"), button:has-text("Nhập")').count();
  rec('HKG_IE_20', tvHasBtns === 0 && (tvExpApi.status === 403 || tvExpApi.status === 401) ? 'Passed' : 'Failed',
    `uiBtns=${tvHasBtns}, exportApiStatus=${tvExpApi.status}, url=${tvPage.url()}`,
    'evidence/HKG_IE_20-authz.png');

  await browser.close();

  // Save RESULT.json
  const summary = {
    runId: `import-export-${RUN_TAG}`,
    url: USERS_URL,
    total: results.length,
    passed: results.filter(r => r.status === 'Passed').length,
    failed: results.filter(r => r.status === 'Failed').length,
    blocked: results.filter(r => r.status === 'Blocked').length,
    cleanup: postClean,
    results,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'RESULT.json'), JSON.stringify(summary, null, 2), 'utf8');
  console.log('\n=== SUMMARY ===', JSON.stringify({ total: summary.total, passed: summary.passed, failed: summary.failed, blocked: summary.blocked, cleanup: postClean }));
})().catch(e => { console.error(e); process.exit(1); });
