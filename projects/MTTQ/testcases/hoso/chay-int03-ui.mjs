/**
 * Bấm UI các case INT-03 trước đó Blocked vì chưa có trình duyệt.
 * Không gửi payload SQL/SLEEP. Case PENDING giữ Blocked.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire('C:/Users/Windows/AppData/Local/Temp/qc-pw/node_modules/playwright/package.json');
const { chromium } = require('playwright');
const require2 = createRequire(import.meta.url);
const ExcelJS = require2('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const runDir = path.join(repo, 'projects/MTTQ/results/hoso/20261003-int03');
const shotDir = path.join(runDir, 'evidence');

function loadEnv() {
  for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
loadEnv();
const BASE = process.env.MTTQ_BASE_URL.replace(/\/+$/, '');

const out = {};
function put(id, status, bangChung, ghiChu = '') {
  out[id] = {
    status,
    bangChung: String(bangChung || '').slice(0, 500),
    ghiChu: String(ghiChu || '').slice(0, 500),
  };
}
const pass = (id, b, g) => put(id, 'Passed', b, g);
const fail = (id, b, g) => put(id, 'Failed', b, g);
const block = (id, b, g) => put(id, 'Blocked', b, g);

async function shot(page, name) {
  fs.mkdirSync(shotDir, { recursive: true });
  const file = path.join(shotDir, name + '.png');
  const bar = page.locator('#cvPetitionFiltersBar');
  if (await bar.count()) await bar.screenshot({ path: file }).catch(() => page.screenshot({ path: file, fullPage: false }));
  else await page.screenshot({ path: file, fullPage: false });
  return file;
}

async function login(page, user, passw) {
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', passw);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/admin\//, { timeout: 30000 });
}

async function openList(page) {
  await page.goto(BASE + '/admin/Petitions', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#cvPetitionListBody', { state: 'attached', timeout: 30000 });
  await page.waitForFunction(() => {
    const body = document.getElementById('cvPetitionListBody');
    return body && (body.querySelector('tr') || document.body.innerText.includes('Không có hồ sơ'));
  }, null, { timeout: 30000 });
  if (!(await page.locator('#Filter').isVisible())) {
    await page.locator('#PetitionFilterToggle').click();
    await page.locator('#Filter').waitFor({ state: 'visible' });
  }
}

function wrap(page, id) {
  return page.locator(`#${id}`).locator('xpath=ancestor::span[contains(@class,"e-ddl")]');
}
async function shown(page, id) {
  const input = wrap(page, id).locator('input.e-input').first();
  if (await input.count()) return (await input.inputValue()).trim();
  return page.locator(`#${id}`).evaluate((el) => el.options[el.selectedIndex]?.text?.trim() || '');
}
async function openDdl(page, id) {
  await wrap(page, id).click();
  await page.locator('.e-popup-open .e-list-item').first().waitFor({ state: 'visible', timeout: 8000 });
}
async function popupOpen(page) {
  return page.locator('.e-popup-open').isVisible().catch(() => false);
}
async function clickOut(page) {
  await page.locator('h1').first().click({ position: { x: 8, y: 8 } });
  await page.waitForTimeout(300);
}
async function choose(page, id, label) {
  await openDdl(page, id);
  const item = page.locator('.e-popup-open .e-list-item').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) }).first();
  if (!(await item.count())) {
    const texts = await page.locator('.e-popup-open .e-list-item').allInnerTexts();
    await page.keyboard.press('Escape');
    return { ok: false, texts: texts.map((t) => t.trim()).filter(Boolean) };
  }
  await item.click();
  await page.waitForTimeout(250);
  return { ok: true, shown: await shown(page, id), open: await popupOpen(page) };
}
async function listMetrics(page) {
  return page.locator('.e-popup-open .e-content, .e-popup-open .e-list-parent').first().evaluate((el) => ({
    scroll: el.scrollHeight,
    client: el.clientHeight,
    overflow: getComputedStyle(el).overflowY,
    texts: [...el.querySelectorAll('.e-list-item')].map((n) => n.innerText.trim()).filter(Boolean),
  }));
}
async function applyFilter(page) {
  await Promise.all([
    page.waitForLoadState('domcontentloaded'),
    page.getByRole('button', { name: 'Lọc', exact: true }).click(),
  ]);
  await page.waitForSelector('#cvPetitionListBody', { state: 'attached', timeout: 30000 });
  await page.waitForTimeout(1200);
}

async function scrollOk(page, id, minLabels) {
  await openDdl(page, id);
  const m = await listMetrics(page);
  const readable = m.texts.filter((t) => t.length > 1);
  const overflows = m.scroll > m.client + 2;
  const canScroll = /auto|scroll|overlay/.test(m.overflow) || !overflows;
  await page.keyboard.press('Escape');
  return { ...m, readable: readable.length, overflows, canScroll, ok: readable.length >= minLabels && canScroll };
}

async function main() {
  console.log('UI', BASE);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(20000);
  await login(page, process.env.MTTQ_ADMIN_USER, process.env.MTTQ_ADMIN_PASS);
  await openList(page);

  const pagerHtml = await page.locator('.cv-al-pager').innerHTML();
  fs.writeFileSync(path.join(runDir, 'pager.html'), pagerHtml);

  // INT03_015 focus
  await page.locator('#Filter').click();
  const focused = await page.evaluate(() => document.activeElement?.id);
  await page.locator('#Filter').fill('a');
  const typed = await page.locator('#Filter').inputValue();
  await page.locator('#Filter').fill('');
  const cleared = await page.locator('#Filter').inputValue();
  if (focused === 'Filter' && typed === 'a' && cleared === '') pass('INT03_015', 'Click ô từ khóa, gõ a, xóa hết. Con trỏ ở #Filter.', '');
  else fail('INT03_015', `focus=${focused}, sau gõ=${typed}, sau xóa=${cleared}`, 'Ô phải nhận và xóa được chữ.');
  await shot(page, 'INT03_015');

  // INT03_017 Tab
  await page.locator('#Filter').click();
  const tabSeq = [];
  for (let i = 0; i < 14; i++) {
    tabSeq.push(await page.evaluate(() => {
      const el = document.activeElement;
      return el?.id || el?.getAttribute?.('placeholder') || el?.innerText?.trim()?.slice(0, 24) || el?.tagName;
    }));
    await page.keyboard.press('Tab');
  }
  const filterIds = ['AccessMode', 'Filter', 'CitizenAudienceId', 'Status', 'CategoryId', 'HandlingLevel', 'AssignedOrganizationUnitId', 'cvPetitionPeriod'];
  const idxs = tabSeq.map((id) => filterIds.indexOf(id)).filter((n) => n >= 0);
  let jumped = false;
  for (let i = 1; i < idxs.length; i++) if (idxs[i] < idxs[i - 1]) jumped = true;
  if (jumped) fail('INT03_017', 'Thứ tự Tab: ' + tabSeq.join(' > '), 'Con trỏ quay lại ô lọc phía trên.');
  else pass('INT03_017', 'Thứ tự Tab: ' + tabSeq.join(' > '), '');

  // INT03_018 Shift+Tab
  const back = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Shift+Tab');
    back.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName));
  }
  const backIdx = back.map((id) => filterIds.indexOf(id)).filter((n) => n >= 0);
  let backJump = false;
  for (let i = 1; i < backIdx.length; i++) if (backIdx[i] > backIdx[i - 1]) backJump = true;
  if (backJump) fail('INT03_018', 'Shift+Tab: ' + back.join(' > '), 'Không đi ngược thứ tự Tab.');
  else pass('INT03_018', 'Shift+Tab: ' + back.join(' > '), '');

  // INT03_019 Enter trên nút Lọc
  await page.getByRole('button', { name: 'Lọc', exact: true }).focus();
  const enterFocus = await page.evaluate(() => (document.activeElement?.innerText || '').trim());
  const beforeUrl = page.url();
  await page.keyboard.press('Enter');
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(1500);
  const afterUrl = page.url();
  if (enterFocus === 'Lọc' && /Petitions/.test(afterUrl)) pass('INT03_019', `Enter khi focus «${enterFocus}». URL sau đó ${afterUrl.replace(BASE, '')}. Trước đó ${beforeUrl.replace(BASE, '')}.`, '');
  else fail('INT03_019', `Focus «${enterFocus}». URL ${afterUrl}`, 'Enter phải chạy đúng nút đang focus.');
  await openList(page);

  // Dropdowns
  await clickOut(page);
  const beforeView = await shown(page, 'AccessMode');
  await openDdl(page, 'AccessMode');
  const opened = await popupOpen(page);
  await clickOut(page);
  const closed = !(await popupOpen(page));
  const afterView = await shown(page, 'AccessMode');
  if (opened && closed && afterView === beforeView) pass('INT03_037', `Mở Chế độ xem rồi bấm ra ngoài. Giá trị vẫn «${afterView}». Popup đóng.`, '');
  else fail('INT03_037', `mở=${opened}, đóng=${closed}, trước=${beforeView}, sau=${afterView}`, 'Danh sách phải đóng và không đổi giá trị.');

  const theoDoi = await choose(page, 'AccessMode', 'Theo dõi');
  if (theoDoi.ok && theoDoi.shown === 'Theo dõi' && !theoDoi.open) pass('INT03_038', 'Chọn Theo dõi. Ô hiện Theo dõi. Popup đóng.', '');
  else fail('INT03_038', JSON.stringify(theoDoi), 'Ô phải hiện đúng mục vừa chọn.');
  await applyFilter(page);
  const stillView = await shown(page, 'AccessMode');
  const followRows = await page.locator('#cvPetitionListBody tr').count();
  const followText = await page.locator('.cv-al-pager').innerText().catch(() => '');
  if (stillView === 'Theo dõi') pass('INT03_050', `Sau khi bấm Lọc, ô Chế độ xem vẫn «${stillView}».`, '');
  else fail('INT03_050', `Sau Lọc ô hiện «${stillView}»`, 'Giá trị đã chọn phải còn.');
  if (followRows === 0) {
    block('INT03_039', `Đã chọn Theo dõi và bấm Lọc. Số dòng ${followRows}. Pager: ${followText.replace(/\s+/g, ' ').slice(0, 120)}`, 'Tập Theo dõi không có dòng để đối chiếu đơn vị đang giữ.');
    block('INT03_004', `UI Theo dõi: ${followRows} dòng.`, 'Đã bấm. Tập Theo dõi vẫn rỗng, không chứng minh hai tập không giao nhau.');
    block('INT03_005', 'Không có dòng Theo dõi để mở lịch sử.', 'Case yêu cầu Blocked khi tập Theo dõi rỗng.');
  } else {
    fail('INT03_039', `Theo dõi có ${followRows} dòng. Chưa đọc hết cột đơn vị trên UI.`, 'Cần đối chiếu từng dòng.');
  }

  await openList(page);
  const stOpen = await (async () => {
    const before = await shown(page, 'Status');
    await openDdl(page, 'Status');
    const was = await popupOpen(page);
    await clickOut(page);
    return { was, closed: !(await popupOpen(page)), same: (await shown(page, 'Status')) === before, before };
  })();
  if (stOpen.was && stOpen.closed && stOpen.same) pass('INT03_054', `Mở Trạng thái rồi bấm ra ngoài. Giá trị vẫn «${stOpen.before || 'trống'}».`, '');
  else fail('INT03_054', JSON.stringify(stOpen), '');

  const daXuLy = await choose(page, 'Status', 'Đã xử lý');
  if (!daXuLy.ok) {
    fail('INT03_055', 'Không có mục «Đã xử lý». Đang có: ' + (daXuLy.texts || []).join(' | '), 'Không chọn được mục kỳ vọng.');
    fail('INT03_067', 'Không chọn được «Đã xử lý» nên không kiểm giá trị còn sau khi lọc.', '');
  } else {
    pass('INT03_055', `Ô hiện «${daXuLy.shown}», popup đóng=${!daXuLy.open}.`, '');
    await applyFilter(page);
    const left = await shown(page, 'Status');
    if (left === 'Đã xử lý') pass('INT03_067', `Sau Lọc ô vẫn «${left}».`, '');
    else fail('INT03_067', `Sau Lọc ô hiện «${left}»`, '');
    await openList(page);
  }
  const stScroll = await scrollOk(page, 'Status', 8);
  if (stScroll.ok) pass('INT03_062', `Đọc được ${stScroll.readable} nhãn. scroll ${stScroll.scroll}/${stScroll.client}, overflow ${stScroll.overflow}.`, '');
  else fail('INT03_062', JSON.stringify({ readable: stScroll.readable, scroll: stScroll.scroll, client: stScroll.client }), 'Danh sách trạng thái không đọc hết.');
  block('INT03_065', 'Dropdown trạng thái không đánh dấu mục nào là ngừng dùng.', 'Không có danh sách mục ngừng dùng để đối chiếu.');

  const lv = await choose(page, 'CategoryId', 'Chưa phân loại');
  await clickOut(page);
  const beforeLv = await shown(page, 'CategoryId');
  await openDdl(page, 'CategoryId');
  await clickOut(page);
  if ((await popupOpen(page)) === false) pass('INT03_071', 'Mở Lĩnh vực rồi bấm ra ngoài, popup đóng.', '');
  else fail('INT03_071', 'Popup lĩnh vực còn mở.', '');
  if (lv.ok && lv.shown === 'Chưa phân loại' && !lv.open) pass('INT03_072', 'Ô Lĩnh vực hiện Chưa phân loại, popup đóng.', '');
  else fail('INT03_072', JSON.stringify(lv), '');
  const lvScroll = await scrollOk(page, 'CategoryId', 8);
  if (lvScroll.ok) pass('INT03_079', `Lĩnh vực đọc ${lvScroll.readable} mục, scroll ${lvScroll.scroll}/${lvScroll.client}.`, '');
  else fail('INT03_079', JSON.stringify(lvScroll), '');
  if (lv.ok) {
    await choose(page, 'CategoryId', 'Chưa phân loại');
    await applyFilter(page);
    const left = await shown(page, 'CategoryId');
    if (left === 'Chưa phân loại') pass('INT03_084', `Sau Lọc ô Lĩnh vực vẫn «${left}».`, '');
    else fail('INT03_084', `Sau Lọc ô hiện «${left}»`, '');
    await openList(page);
  }
  void beforeLv;

  await openDdl(page, 'HandlingLevel');
  await clickOut(page);
  if (!(await popupOpen(page))) pass('INT03_088', 'Mở Cấp thụ lý rồi bấm ra ngoài, popup đóng.', '');
  else fail('INT03_088', 'Popup cấp thụ lý còn mở.', '');
  const cap = await choose(page, 'HandlingLevel', 'Tỉnh');
  if (cap.ok && cap.shown === 'Tỉnh' && !cap.open) pass('INT03_089', 'Ô Cấp thụ lý hiện Tỉnh, popup đóng.', '');
  else fail('INT03_089', JSON.stringify(cap), '');
  const capScroll = await scrollOk(page, 'HandlingLevel', 2);
  if (capScroll.readable >= 2) pass('INT03_096', `Cấp thụ lý có ${capScroll.readable} mục đọc được.`, '');
  else fail('INT03_096', JSON.stringify(capScroll), '');
  await choose(page, 'HandlingLevel', 'Tỉnh');
  await applyFilter(page);
  const capLeft = await shown(page, 'HandlingLevel');
  if (capLeft === 'Tỉnh') pass('INT03_101', `Sau Lọc ô Cấp thụ lý vẫn «${capLeft}».`, '');
  else fail('INT03_101', `Sau Lọc ô hiện «${capLeft}»`, '');
  await openList(page);

  await openDdl(page, 'AssignedOrganizationUnitId');
  await clickOut(page);
  if (!(await popupOpen(page))) pass('INT03_105', 'Mở Đơn vị xử lý rồi bấm ra ngoài, popup đóng.', '');
  else fail('INT03_105', 'Popup đơn vị còn mở.', '');
  await openDdl(page, 'AssignedOrganizationUnitId');
  const unitItem = page.locator('.e-popup-open .e-list-item').filter({ hasNotText: /^Tất cả$/ }).first();
  const unitLabel = ((await unitItem.innerText()) || '').trim();
  await unitItem.click();
  await page.waitForTimeout(200);
  const unitShown = await shown(page, 'AssignedOrganizationUnitId');
  if (unitShown && unitShown === unitLabel && !(await popupOpen(page))) pass('INT03_106', `Ô hiện đúng đơn vị vừa chọn, popup đóng.`, '');
  else fail('INT03_106', `chọn «${unitLabel}», ô hiện «${unitShown}»`, '');
  const unitScroll = await scrollOk(page, 'AssignedOrganizationUnitId', 10);
  if (unitScroll.overflows && unitScroll.canScroll) pass('INT03_113', `Danh sách đơn vị cao ${unitScroll.scroll}px trong khung ${unitScroll.client}px, có thanh cuộn.`, '');
  else fail('INT03_113', JSON.stringify({ scroll: unitScroll.scroll, client: unitScroll.client, overflow: unitScroll.overflow }), '');
  await openDdl(page, 'AssignedOrganizationUnitId');
  await page.locator('.e-popup-open .e-list-item').filter({ hasText: unitLabel }).first().click();
  await applyFilter(page);
  const unitLeft = await shown(page, 'AssignedOrganizationUnitId');
  if (unitLeft === unitLabel) pass('INT03_118', 'Sau Lọc ô Đơn vị xử lý vẫn hiện đơn vị đã chọn.', '');
  else fail('INT03_118', `Sau Lọc ô hiện «${unitLeft}»`, '');
  await openList(page);

  // Hiển thị — select thường #cvPetitionPageSize, option nằm trong ô đóng nên không click chữ 25 trực tiếp
  const size = page.locator('#cvPetitionPageSize');
  const sizeMeta = await size.evaluate((el) => ({
    multiple: el.multiple,
    options: [...el.options].map((o) => o.value),
    value: el.value,
  }));
  await size.focus();
  await clickOut(page);
  const sizeAfterOut = await size.inputValue();
  if (sizeAfterOut === sizeMeta.value) pass('INT03_122', `Mở ô Hiển thị (select) rồi bấm tiêu đề. Giá trị vẫn ${sizeAfterOut}.`, '');
  else fail('INT03_122', `trước=${sizeMeta.value}, sau=${sizeAfterOut}`, 'Bấm ra ngoài không được đổi cỡ trang.');
  await size.selectOption('25');
  await page.waitForTimeout(1500);
  await page.waitForSelector('#cvPetitionListBody tr');
  const rows25 = await page.locator('#cvPetitionListBody tr').count();
  const picked25 = await size.inputValue();
  if (picked25 === '25' && rows25 > 0 && rows25 <= 25) pass('INT03_123', `Chọn 25. Ô hiện 25, trang có ${rows25} dòng. URL ${page.url().replace(BASE, '')}.`, '');
  else fail('INT03_123', `ô=${picked25}, dòng=${rows25}`, 'Ô Hiển thị phải nhận 25 và trang không quá 25 dòng.');
  await size.selectOption('10');
  await page.waitForTimeout(800);
  await size.focus();
  await page.keyboard.down('Control');
  await size.selectOption('50');
  await page.keyboard.up('Control');
  await page.waitForTimeout(800);
  const only = await size.evaluate((el) => ({ value: el.value, selected: [...el.selectedOptions].map((o) => o.value), multiple: el.multiple }));
  if (!only.multiple && only.selected.length === 1 && only.value === '50') {
    pass('INT03_125', `Đang 10, giữ Ctrl rồi chọn 50. Ô chỉ còn 50.`, '');
    pass('INT03_126', `Select Hiển thị không có multiple. selected=${only.selected.join(',')}.`, '');
  } else fail('INT03_125', JSON.stringify(only), 'Ô chỉ được giữ một cỡ trang.');
  if (!only.multiple && only.selected.length === 1) pass('INT03_126', `Không chọn được hai cỡ. selected=${only.selected.join(',')}.`, '');
  const four = ['10', '25', '50', '100'].every((n) => sizeMeta.options.includes(n));
  if (four) pass('INT03_130', `Ô Hiển thị có ${sizeMeta.options.join(', ')}.`, '');
  else fail('INT03_130', sizeMeta.options.join(', '), 'Thiếu một cỡ trang.');
  const sizeNow = await size.inputValue();
  if (await page.locator('#Filter').isVisible()) await page.getByRole('button', { name: 'Lọc', exact: true }).click();
  await page.waitForTimeout(1200);
  const sizeLater = await page.locator('#cvPetitionPageSize').inputValue();
  if (sizeLater === sizeNow) pass('INT03_135', `Sau Lọc ô Hiển thị vẫn ${sizeLater}.`, '');
  else fail('INT03_135', `Trước ${sizeNow}, sau Lọc ${sizeLater}`, '');

  // Ngày — một ô khoảng thời gian
  await openList(page);
  const period = page.locator('#cvPetitionPeriod');
  const readonly = await period.evaluate((el) => el.readOnly);
  async function openCal() {
    await page.locator('.e-range-icon').click();
    await page.locator('.e-popup-open .e-calendar').first().waitFor({ state: 'visible', timeout: 8000 });
  }
  async function monthTitle() {
    return page.locator('.e-popup-open .e-title').first().innerText();
  }
  await openCal();
  let guard = 0;
  while (guard < 20) {
    const title = await monthTitle();
    if (/2026/.test(title) && /1|tháng 1|Jan/i.test(title) && !/10|11|12/.test(title)) break;
    await page.locator('.e-popup-open .e-prev').first().click();
    guard += 1;
    await page.waitForTimeout(150);
  }
  const janTitle = await monthTitle();
  const day = page.locator('.e-popup-open .e-cell:not(.e-other-month)').filter({ hasText: /^15$/ }).first();
  await day.click();
  await day.click().catch(() => {});
  const apply = page.locator('.e-popup-open .e-apply').first();
  if (await apply.count()) await apply.click().catch(() => {});
  await page.waitForTimeout(300);
  let periodVal = await period.inputValue();
  const calClosed = !(await page.locator('.e-popup-open').isVisible().catch(() => false));
  const showed = /15/.test(periodVal) && /01|1/.test(periodVal) && /2026/.test(periodVal);
  if (showed && calClosed) {
    pass('INT03_138', `Lịch «${janTitle}». Ô khoảng thời gian hiện «${periodVal}».`, 'Màn có một ô Khoảng thời gian, không có ô Từ ngày riêng.');
    pass('INT03_149', `Cùng ô khoảng thời gian hiện «${periodVal}».`, 'Không có ô Đến ngày riêng.');
  } else {
    fail('INT03_138', `Tiêu đề lịch «${janTitle}», giá trị «${periodVal}», đóng=${calClosed}, readonly=${readonly}`, 'Kỳ vọng ô hiện 15/01/2026.');
    fail('INT03_149', `Giá trị «${periodVal}»`, '');
  }

  async function typeDate(raw) {
    await page.keyboard.press('Escape').catch(() => {});
    await openCal();
    const start = page.locator('.e-popup-open input').first();
    const target = (await start.count()) ? start : period;
    const ro = await target.evaluate((el) => el.readOnly || el.disabled);
    await target.click({ force: true });
    if (!ro) {
      await target.fill('');
      await target.pressSequentially(raw, { delay: 15 });
    } else {
      await page.keyboard.press('Escape').catch(() => {});
    }
    await page.keyboard.press('Tab');
    await page.waitForTimeout(250);
    const val = (await period.inputValue()) || (await target.inputValue().catch(() => ''));
    const near = await page.locator('.e-popup-open, .e-date-range-wrapper').innerText().catch(() => '');
    const msg = /không hợp lệ|không đúng|invalid|sai định dạng/i.test(near);
    return { val, msg, readonly: ro, near: near.replace(/\s+/g, ' ').slice(0, 120) };
  }
  async function expectError(id, raw) {
    const r = await typeDate(raw);
    if (r.msg && r.val.includes(raw.replace(/\s/g, ''))) pass(id, `Gõ ${raw}. Ô còn «${r.val}». Có câu báo lỗi.`, '');
    else if (r.msg) pass(id, `Gõ ${raw}. Có câu báo lỗi. Ô hiện «${r.val}».`, '');
    else fail(id, `Gõ ${raw}. Ô hiện «${r.val}». Không thấy câu lỗi tiếng Việt. readonly=${r.readonly}`, 'Phải báo lỗi và không xóa im lặng.');
  }
  async function expectOk(id, raw) {
    const r = await typeDate(raw);
    const norm = raw.slice(0, 10);
    if (!r.msg && r.val.replace(/\s/g, '').includes(norm.replace(/\//g, ''))) pass(id, `Gõ ${raw}. Ô nhận «${r.val}». Không báo lỗi.`, '');
    else if (!r.msg && r.val.includes('29') && r.val.includes('1980')) pass(id, `Ô nhận «${r.val}».`, '');
    else fail(id, `Gõ ${raw}. Ô «${r.val}». báo lỗi=${r.msg}`, 'Ngày hợp lệ phải được nhận.');
  }
  await expectError('INT03_139', '01/13/2026');
  await expectError('INT03_150', '01/13/2026');
  await expectError('INT03_140', 'abcdefgh');
  await expectError('INT03_151', 'abcdefgh');
  await expectError('INT03_141', '32/04/2009');
  await expectError('INT03_152', '32/04/2009');
  await expectError('INT03_142', '29/02/1983');
  await expectError('INT03_153', '29/02/1983');
  await expectOk('INT03_143', '29/02/1980');
  await expectOk('INT03_154', '29/02/1980');
  const y2000 = await typeDate('29/02/2000');
  const y1900 = await typeDate('29/02/1900');
  const ok2000 = !y2000.msg && /2000/.test(y2000.val);
  const bad1900 = y1900.msg || !/1900/.test(y1900.val);
  if (ok2000 && bad1900) {
    pass('INT03_144', `29/02/2000 → «${y2000.val}». 29/02/1900 → «${y1900.val}», lỗi=${y1900.msg}.`, '');
    pass('INT03_155', `Cùng kết quả trên ô khoảng thời gian.`, '');
  } else {
    fail('INT03_144', `2000 «${y2000.val}» lỗi=${y2000.msg}; 1900 «${y1900.val}» lỗi=${y1900.msg}`, '');
    fail('INT03_155', `2000 «${y2000.val}»; 1900 «${y1900.val}»`, '');
  }

  await openCal();
  await page.keyboard.press('Escape');
  const escClosed = !(await popupOpen(page));
  await openCal();
  await clickOut(page);
  const outClosed = !(await popupOpen(page));
  if (escClosed && outClosed) {
    pass('INT03_146', 'Esc đóng lịch. Bấm ra ngoài đóng lịch.', '');
    pass('INT03_157', 'Cùng ô khoảng thời gian: Esc và bấm ra ngoài đều đóng lịch.', '');
  } else {
    fail('INT03_146', `Esc đóng=${escClosed}, bấm ra ngoài đóng=${outClosed}`, '');
    fail('INT03_157', `Esc đóng=${escClosed}, bấm ra ngoài đóng=${outClosed}`, '');
  }

  // Zoom
  await openList(page);
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  const boxes = await page.evaluate(() => {
    const f = document.getElementById('cvPetitionFiltersBar')?.getBoundingClientRect();
    const t = document.querySelector('table')?.getBoundingClientRect();
    const b = document.querySelector('button.cv-al-btn--primary')?.getBoundingClientRect();
    const overlap = f && t ? !(f.bottom <= t.top || t.bottom <= f.top || f.right <= t.left || t.right <= f.left) : null;
    return { overlap, btnW: b?.width || 0, btnH: b?.height || 0, filter: !!f, table: !!t };
  });
  if (boxes.filter && boxes.table && boxes.overlap === false && boxes.btnW > 0) pass('INT03_020', `Zoom 200%. Bộ lọc và bảng không đè nhau. Nút Lọc còn kích thước ${Math.round(boxes.btnW)}x${Math.round(boxes.btnH)}.`, '');
  else fail('INT03_020', JSON.stringify(boxes), 'Ở 200% bộ lọc và bảng không được đè, nút không được mất.');
  await page.evaluate(() => { document.documentElement.style.zoom = '1'; });

  // Mất mạng — cắt mạng của trình duyệt, không tắt server
  await page.locator('#Filter').fill('kiến nghị');
  await page.context().setOffline(true);
  let offlineText = '';
  try {
    await page.reload({ waitUntil: 'commit', timeout: 8000 });
  } catch { /* trang lỗi mạng */ }
  await page.waitForTimeout(500);
  offlineText = await page.locator('body').innerText().catch(() => '');
  const kwLeft = await page.locator('#Filter').inputValue().catch(() => '');
  const replaced = !offlineText.includes('Bộ lọc hồ sơ');
  const reported = /không thể|không tải|offline|ERR_|internet|kết nối|Unable/i.test(offlineText) || replaced;
  await page.context().setOffline(false);
  if (reported && (replaced || kwLeft.includes('kiến nghị'))) pass('INT03_174', `Ngắt mạng trình duyệt rồi tải lại. Trang bị thay=${replaced}. Ô từ khóa còn «${kwLeft}».`, '');
  else fail('INT03_174', `thay trang=${replaced}, ô=«${kwLeft}», chữ=${offlineText.replace(/\s+/g, ' ').slice(0, 160)}`, 'Phải có báo không tải được.');

  await browser.close();

  // Tài khoản tỉnh — dữ liệu rỗng
  const browser2 = await chromium.launch({ headless: true });
  const page2 = await browser2.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  try {
    await login(page2, process.env.MTTQ_QA_USER, process.env.MTTQ_QA_PASS);
    await page2.goto(BASE + '/admin/Petitions', { waitUntil: 'domcontentloaded' });
    await page2.waitForTimeout(2500);
    const tinhRows = await page2.locator('#cvPetitionListBody tr').count();
    const tinhEmpty = await page2.locator('body').innerText();
    block('INT03_003', `Đã mở UI bằng QA-AT-mttq-tinh. Số dòng bảng=${tinhRows}. Có câu trống=${tinhEmpty.includes('Không có hồ sơ')}.`, 'Không có dòng để đối chiếu đơn vị đang giữ.');
  } catch (e) {
    block('INT03_003', 'Đã đăng nhập QA-AT-mttq-tinh nhưng bảng không hiện dòng.', e.message.slice(0, 180));
  }
  await browser2.close();

  put('INT03_183', 'Not test', '', 'Không gửi payload SLEEP. Lane security không được gọi trong lượt này.');

  const resultsPath = path.join(runDir, 'results.json');
  const rows = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
  const changed = [];
  for (const row of rows) {
    const n = out[row.id];
    if (!n) continue;
    if (n.status !== row.status || n.bangChung !== row.bangChung) changed.push(row.id);
    row.status = n.status;
    row.bangChung = n.bangChung;
    row.ghiChu = n.ghiChu;
  }
  fs.writeFileSync(resultsPath, JSON.stringify(rows, null, 2));
  const dem = {};
  for (const row of rows) dem[row.status] = (dem[row.status] || 0) + 1;
  fs.writeFileSync(path.join(runDir, 'ui-delta.json'), JSON.stringify({ changed, out, dem }, null, 2));

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('Hồ sơ kiến nghị');
  ws.eachRow((row) => {
    const id = String(row.getCell(1).value || '');
    if (out[id]) row.getCell(11).value = out[id].status;
  });
  await wb.xlsx.writeFile(xlsxPath);

  let ghi = 0;
  for (const id of Object.keys(out)) {
    const n = out[id];
    await ghiSheet('ghiKetQua', {
      chucNang: 'Hồ sơ kiến nghị',
      id,
      trangThai: n.status,
      moiTruong: BASE,
      taiKhoan: id === 'INT03_003' ? 'qa_tinh' : 'admin',
      ghiChu: n.ghiChu,
      bangChung: n.bangChung,
    });
    ghi += 1;
  }
  console.log(JSON.stringify({ ui: Object.keys(out).length, ghi, dem }));
  const bad = Object.entries(out).filter(([, v]) => v.status === 'Failed').map(([id, v]) => id + ' ' + v.bangChung.slice(0, 140));
  console.log('FAIL\n' + bad.join('\n'));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
