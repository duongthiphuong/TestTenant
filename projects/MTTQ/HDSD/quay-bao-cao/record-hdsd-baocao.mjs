/**
 * Quay HDSD chức năng Báo cáo — đồng bộ nhịp thoại (mp3 nếu có, không thì ước lượng thời gian).
 * Chạy từ TestTenant:
 *   node projects/MTTQ/HDSD/quay-bao-cao/record-hdsd-baocao.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const ROOT = path.resolve('projects/MTTQ/HDSD/quay-bao-cao');
const THOAI = path.join(ROOT, 'thoai');
const AUDIO = path.join(ROOT, 'audio');
const VIDEO = path.join(ROOT, 'video');
const SAMPLE_PDF = path.join(ROOT, 'mau-upload.pdf');
fs.mkdirSync(VIDEO, { recursive: true });
fs.mkdirSync(AUDIO, { recursive: true });

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const USER = process.env.MTTQ_RECORD_USER || 'admin';
const PASS = USER === 'admin' ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS;

/** ~65–75ms/ký tự ≈ giọng đọc tiếng Việt vừa phải */
function estimateMs(text) {
  return Math.max(1800, Math.round(text.replace(/\s+/g, ' ').trim().length * 70) + 600);
}

async function speak(page, text, note = '') {
  const t = text.replace(/\s+/g, ' ').trim();
  console.log(`  🎙 ${note || t.slice(0, 60)}…`);
  // Cursor highlight: small pause then wait speech length
  await page.waitForTimeout(estimateMs(t));
}

async function clickTab(page, name) {
  // Tab «Báo cáo đến» có badge số → không dùng exact
  const re = new RegExp(`^\\s*${name.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`, 'i');
  const tab = page
    .locator('a, button, [role=tab], .nav-link')
    .filter({ hasText: re })
    .first()
    .or(page.getByText(re).first());
  await tab.scrollIntoViewIfNeeded().catch(() => {});
  await tab.click({ force: true });
  await page.waitForTimeout(1200);
}

/** Main content only — tránh click nhầm sidebar */
function main(page) {
  return page.locator('#main, .lpx-content, .content-body, main, .card').first();
}

async function openSelectNearLabel(page, labelRe) {
  const scope = main(page);
  const label = scope.getByText(labelRe).first();
  await label.scrollIntoViewIfNeeded().catch(() => {});
  const container = label.locator(
    'xpath=ancestor::*[contains(@class,"form-group") or contains(@class,"mb-3") or contains(@class,"col-") or self::div][1]',
  );
  const trigger = container
    .locator('select, .select2-selection, [role=combobox], .form-select, .dropdown-toggle, .ng-select, input.form-control')
    .first();
  if (await trigger.count()) {
    await trigger.click({ force: true });
  } else {
    const box = await label.boundingBox();
    if (box) await page.mouse.click(box.x + 40, box.y + box.height + 22);
  }
  await page.waitForTimeout(500);
}

async function chooseOption(page, optionText) {
  const opt = page
    .locator('.select2-results__option--highlighted, .select2-results__option, [role=option], .ng-option, .dropdown-item, .ant-select-item-option')
    .filter({ hasText: new RegExp(optionText, 'i') })
    .first();
  if (await opt.count()) {
    await opt.click({ force: true });
    await page.waitForTimeout(600);
    return true;
  }
  await page.keyboard.type(String(optionText).slice(0, 16), { delay: 35 });
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  return false;
}

async function selectByLabel(page, labelRe, optionText) {
  await openSelectNearLabel(page, labelRe);
  const native = main(page)
    .locator('label, .form-label')
    .filter({ hasText: labelRe })
    .first()
    .locator('xpath=ancestor::*[contains(@class,"form-group") or contains(@class,"mb-3") or contains(@class,"col-")][1]//select')
    .first();
  if (await native.count()) {
    await native.selectOption({ label: optionText }).catch(async () => {
      await native.selectOption({ index: 1 }).catch(() => {});
    });
    await page.waitForTimeout(400);
    return;
  }
  await chooseOption(page, optionText);
}

async function clickAction(page, nameRe) {
  const scope = main(page);
  const btn = scope
    .getByRole('button', { name: nameRe })
    .or(scope.getByRole('link', { name: nameRe }))
    .or(scope.locator('a, button, span.btn, input[type=button], .btn').filter({ hasText: nameRe }))
    .first();
  try {
    await btn.click({ force: true, timeout: 12_000 });
  } catch {
    // fallback toàn page
    const any = page.locator('a, button, .btn').filter({ hasText: nameRe }).first();
    await any.click({ force: true, timeout: 12_000 });
  }
  await page.waitForTimeout(800);
}

const browser = await chromium.launch({
  headless: true,
  args: ['--window-size=1440,900'],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: VIDEO, size: { width: 1440, height: 900 } },
  locale: 'vi-VN',
});
const page = await context.newPage();
page.setDefaultTimeout(60_000);

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const log = [];
function beat(id, msg) {
  console.log(`\n[${id}] ${msg}`);
  log.push({ id, msg, t: Date.now() });
}

try {
  // ===== CẢNH 0–1 =====
  beat('0', 'Intro + login');
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
  await speak(page, 'Xin chào. Video này hướng dẫn chức năng Báo cáo trên hệ thống Lắng nghe dân nói.', '0.1');
  await speak(
    page,
    'Bạn sẽ biết cách mở hộp thư, lọc và xem báo cáo, lập báo cáo theo hai cách, gửi báo cáo, rồi xem và tải tệp trên trang chi tiết.',
    '0.2',
  );

  await page.fill('#LoginInput_UserNameOrEmailAddress', USER);
  await page.fill('#password-input', PASS);
  await page.click('button[type=submit]');
  await page.waitForURL((u) => !/\/Account\/Login/i.test(u.pathname), { timeout: 45_000 });
  await page.waitForTimeout(1500);

  beat('1', 'Mở Báo cáo');
  await speak(page, 'Sau khi đăng nhập trang quản trị dành cho cán bộ…', '1.1');
  await speak(page, '…nhìn cột menu bên trái và chọn Báo cáo.', '1.2');
  await page.getByRole('link', { name: /^Báo cáo$/i }).first().click();
  await page.waitForURL(/\/admin\/Reports/i, { timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await speak(
    page,
    'Màn hình mặc định mở tab Báo cáo đến — đây là các báo cáo đơn vị khác gửi tới đơn vị của bạn.',
    '1.3',
  );
  await speak(page, 'Bạn chỉ nhìn thấy báo cáo thuộc đơn vị mình hoặc được gửi tới đơn vị mình.', '1.4');

  // ===== CẢNH 2 =====
  beat('2', '4 tab');
  await speak(page, 'Chức năng báo cáo có bốn tab.', '2.1');
  await speak(
    page,
    'Báo cáo đến: báo cáo đơn vị khác gửi tới. Trạng thái phía nhận gồm Chưa đọc, Chờ xử lý, Đã đọc, Đã hoàn thành. Dòng chưa đọc có dấu chấm; tab có thể hiện số chưa đọc.',
    '2.2',
  );
  await clickTab(page, 'Báo cáo đến');
  await speak(
    page,
    'Tự lập báo cáo: mở thẳng form tạo mới — không phải danh sách. Tab này chỉ hiện nếu tài khoản được phép lập báo cáo.',
    '2.3',
  );
  await clickTab(page, 'Tự lập báo cáo');
  await speak(page, 'Báo cáo đi: danh sách báo cáo đơn vị bạn đã gửi đi.', '2.4');
  await clickTab(page, 'Báo cáo đi');
  await speak(
    page,
    'Tra cứu báo cáo: tìm rộng hơn trong phạm vi được phép xem — tại đây có thể thấy các trạng thái như nháp, sẵn sàng gửi, đã gửi.',
    '2.5',
  );
  await clickTab(page, 'Tra cứu báo cáo');
  await speak(page, 'Tiếp theo, chúng ta thử bộ lọc trên danh sách báo cáo đến.', '2.6');
  await clickTab(page, 'Báo cáo đến');

  // ===== CẢNH 3 — lọc thật =====
  beat('3', 'Bộ lọc');
  await speak(page, 'Để tìm nhanh, dùng vùng Lọc phía trên danh sách.', '3.1');

  await speak(page, 'Trước hết, mở ô Trạng thái và chọn Chưa đọc.', '3.2');
  await selectByLabel(page, /Trạng thái/i, 'Chưa đọc');

  await speak(page, 'Tiếp theo, mở ô Mẫu báo cáo và chọn một mẫu — ví dụ Tổng hợp.', '3.3');
  await selectByLabel(page, /Mẫu báo cáo/i, 'Tổng hợp');

  await speak(page, 'Mở ô Đơn vị lập và chọn một đơn vị trong danh sách.', '3.4');
  await openSelectNearLabel(page, /Đơn vị lập/i);
  const unitOpt = page
    .locator('.select2-results__option, [role=listbox] [role=option], .ng-dropdown-panel .ng-option, .ant-select-item-option')
    .filter({ hasText: /tỉnh|xã|phường|UBND|HĐND|MTTQ|Ban/i })
    .first();
  if (await unitOpt.count()) {
    console.log('  unit chosen', (await unitOpt.innerText()).trim().slice(0, 80));
    await unitOpt.click({ force: true });
  } else {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
  }
  await page.waitForTimeout(600);

  await speak(page, 'Chọn khoảng thời gian: đặt Từ ngày và Đến ngày trong kỳ cần xem.', '3.5');
  // Click date range if present
  const dateBox = page.getByPlaceholder(/ngày|date|chọn/i).first().or(page.locator('input[type=date], .daterangepicker, input[name*=Date], input[id*=Date]').first());
  if (await dateBox.count()) {
    await dateBox.click({ force: true }).catch(() => {});
    await page.waitForTimeout(400);
    // Try apply common quick range — else Escape keep default
    const apply = page.getByRole('button', { name: /áp dụng|apply|ok/i }).first();
    if (await apply.count()) await apply.click({ force: true }).catch(() => {});
    else await page.keyboard.press('Escape');
  }
  await page.waitForTimeout(500);

  await speak(page, 'Ở bước này có thể để trống từ khóa.', '3.6');
  await speak(
    page,
    'Chỉ tích Hiển thị báo cáo đã xóa hoặc thu hồi khi thật sự cần xem các bản đó. Ở đây ta không tích.',
    '3.7',
  );
  const chk = page.getByText(/đã xóa|thu hồi/i).first();
  if (await chk.count()) await chk.hover().catch(() => {});

  await speak(page, 'Bấm Lọc để áp dụng điều kiện.', '3.8');
  await clickAction(page, /^Lọc$/i);
  await page.waitForTimeout(2000);

  await speak(
    page,
    'Sau khi lọc, nhìn danh sách: các dòng hiện ra phải đúng trạng thái Chưa đọc, đúng mẫu và đơn vị lập vừa chọn, nằm trong khoảng thời gian đã chọn. Như vậy bộ lọc đang hoạt động đúng.',
    '3.9',
  );
  // Point through first few rows
  const rows = page.locator('table tbody tr, .list-group-item').filter({ hasText: /Chưa đọc|Tổng hợp/i });
  const n = Math.min(3, await rows.count());
  for (let i = 0; i < n; i++) {
    await rows.nth(i).hover().catch(() => {});
    await page.waitForTimeout(700);
  }

  await speak(page, 'Muốn về danh sách mặc định, bấm Xóa bộ lọc.', '3.10');
  await clickAction(page, /Xóa bộ lọc/i);
  await page.waitForTimeout(1500);

  await speak(page, 'Ở cột thao tác, bấm Xem trên một dòng để mở trang Chi tiết báo cáo.', '3.11');
  await clickAction(page, /^Xem$/i);
  await page.waitForTimeout(2000);
  await speak(
    page,
    'Tại đây bạn đọc tiêu đề, mẫu, kỳ, trạng thái, tệp đính kèm và nội dung. Các nút thao tác — nếu có quyền — nằm phía trên bên phải.',
    '3.12',
  );
  // back to reports
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // ===== CẢNH 4 — Sinh từ hệ thống =====
  beat('4', 'Sinh từ hệ thống');
  await speak(
    page,
    'Có hai cách lập báo cáo. Cách một: Sinh từ hệ thống — hệ thống lấy dữ liệu hồ sơ và tạo nội dung giúp bạn.',
    '4.1',
  );
  await clickTab(page, 'Tự lập báo cáo');
  await speak(page, 'Giữ chế độ Sinh từ hệ thống.', '4.2');
  await page.getByText('Sinh từ hệ thống', { exact: false }).first().click({ force: true }).catch(() => {});

  const titleSys = `HDSD-BC-SINH-${stamp}`;
  await speak(page, 'Nhập tiêu đề — đây là ô bắt buộc.', '4.3');
  await page.getByPlaceholder(/tiêu đề/i).first().fill(titleSys);

  await speak(page, 'Chọn Đơn vị báo cáo.', '4.4');
  // keep default if already selected; still open/close to show
  await openSelectNearLabel(page, /Đơn vị báo cáo/i);
  await page.keyboard.press('Escape');

  await speak(page, 'Chọn Mẫu báo cáo, ví dụ Tổng hợp.', '4.5');
  await selectByLabel(page, /Mẫu báo cáo/i, 'Tổng hợp');

  await speak(page, 'Chọn khoảng thời gian: Từ ngày không được sau Đến ngày.', '4.6');
  await page.waitForTimeout(800);

  await speak(page, 'Thu hẹp hồ sơ: mở Cấp xử lý và chọn một giá trị.', '4.7');
  await openSelectNearLabel(page, /Cấp xử lý/i);
  await page.keyboard.press('Escape');

  await speak(page, 'Mở Lĩnh vực và chọn một lĩnh vực.', '4.8');
  await openSelectNearLabel(page, /Lĩnh vực/i);
  await page.keyboard.press('Escape');

  await speak(page, 'Bấm Tạo dự thảo từ dữ liệu hồ sơ.', '4.9');
  await page.getByRole('button', { name: /Tạo dự thảo từ dữ liệu hồ sơ/i }).first().click();
  await page.waitForTimeout(5000);

  await speak(
    page,
    'Hệ thống đã tạo nội dung từ các hồ sơ khớp điều kiện và hiện vùng xem trước.',
    '4.10',
  );
  await speak(page, 'Có thể mở Xem phụ lục chi tiết để xem danh sách hồ sơ trong báo cáo.', '4.11');
  const phuluc = page.getByRole('button', { name: /phụ lục/i }).or(page.getByText(/phụ lục chi tiết/i)).first();
  if (await phuluc.count()) {
    await phuluc.click({ force: true }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.keyboard.press('Escape');
  }

  await speak(
    page,
    'Khi xong, bấm Lưu nháp nếu chưa gửi — hoặc Hoàn tất khi sẵn sàng gửi. Ở đây ta bấm Hoàn tất để chuẩn bị gửi.',
    '4.12',
  );
  await page.getByRole('button', { name: /^Hoàn tất$/i }).first().click();
  await page.waitForTimeout(3000);

  // ===== CẢNH 5 — Upload =====
  beat('5', 'Upload');
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
  await clickTab(page, 'Tự lập báo cáo');
  await speak(
    page,
    'Cách hai: Upload báo cáo từ thiết bị — dùng khi bạn đã soạn sẵn file Word, Excel hoặc PDF. Mẫu sẽ lưu là Thủ công.',
    '5.1',
  );
  await page.getByText(/Upload báo cáo từ thiết bị/i).first().click();
  await page.waitForTimeout(1000);
  await speak(page, 'Form đổi sang vùng tải tệp.', '5.2');

  const titleUp = `HDSD-BC-UPLOAD-${stamp}`;
  await speak(page, 'Nhập tiêu đề bắt buộc.', '5.3');
  await page.getByPlaceholder(/tiêu đề/i).first().fill(titleUp);

  await speak(page, 'Chọn đơn vị và kỳ báo cáo.', '5.4');
  await page.waitForTimeout(1000);

  await speak(
    page,
    'Chọn ít nhất một tệp Word, Excel hoặc PDF. Lưu ý: tối đa mười tệp, mỗi tệp không quá mười megabyte.',
    '5.5',
  );
  const fileInput = page.locator('input[type=file]').first();
  if (await fileInput.count()) {
    await fileInput.setInputFiles(SAMPLE_PDF);
    await page.waitForTimeout(1500);
  }
  await speak(
    page,
    'Bắt buộc có tệp đính kèm trước khi gửi. Báo cáo thủ công thường không có nội dung Word sinh sẵn — thao tác chính là xem và tải tệp đính kèm.',
    '5.6',
  );
  await speak(page, 'Bấm Hoàn tất để lưu bản sẵn sàng gửi.', '5.7');
  await page.getByRole('button', { name: /^Hoàn tất$/i }).first().click();
  await page.waitForTimeout(3000);

  // ===== CẢNH 6 — Gửi =====
  beat('6', 'Gửi báo cáo');
  await speak(
    page,
    'Mở Chi tiết báo cáo do đơn vị bạn vừa lập — bản chưa gửi tìm ở Tra cứu hoặc mở ngay sau khi lưu; sau khi gửi mới nằm ở Báo cáo đi.',
    '6.1',
  );
  // Prefer stay on detail if redirected; else Tra cứu and find titleUp or titleSys
  if (!/Detail|Reports\//i.test(page.url())) {
    await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
    await clickTab(page, 'Tra cứu báo cáo');
    const kw = page.getByPlaceholder(/từ khóa|tiêu đề/i).or(page.locator('input[type=search], input[name*=Keyword]')).first();
    if (await kw.count()) {
      await kw.fill(titleSys);
      await page.getByRole('button', { name: /^Lọc$/i }).first().click().catch(() => {});
      await page.waitForTimeout(1500);
    }
    await page.getByRole('link', { name: /^Xem$/i }).or(page.getByRole('button', { name: /^Xem$/i })).first().click();
    await page.waitForTimeout(2000);
  }

  await speak(page, 'Bấm Gửi báo cáo.', '6.2');
  const sendBtn = page.getByRole('button', { name: /Gửi báo cáo/i }).first();
  if (await sendBtn.count()) {
    await sendBtn.click();
    await page.waitForTimeout(1000);
    await speak(
      page,
      'Trong hộp thoại, chọn một hoặc nhiều đơn vị nhận — không gửi cho chính đơn vị đang lập.',
      '6.3',
    );
    // pick an org unit option
    await openSelectNearLabel(page, /Đơn vị nhận|Người nhận|đơn vị/i);
    const recv = page.locator('.select2-results__option, [role=option], .dropdown-item, li').filter({ hasText: /.+/ }).nth(1);
    if (await recv.count()) await recv.click({ force: true }).catch(() => {});
    else {
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
    }
    await speak(page, 'Ghi chú gửi nếu cần, rồi xác nhận.', '6.4');
    const confirm = page.getByRole('button', { name: /^(Gửi|Xác nhận|OK)$/i }).last();
    if (await confirm.count()) await confirm.click();
    await page.waitForTimeout(2000);
  } else {
    console.log('  ⚠ Không thấy nút Gửi báo cáo trên màn hiện tại — bỏ qua thao tác gửi');
    await page.waitForTimeout(estimateMs('Bấm Gửi báo cáo. Trong hộp thoại…'));
  }

  await speak(
    page,
    'Báo cáo xuất hiện ở tab Báo cáo đi phía đơn vị lập; bên nhận sẽ thấy ở Báo cáo đến.',
    '6.5',
  );
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
  await clickTab(page, 'Báo cáo đi');
  await page.waitForTimeout(1500);

  // ===== CẢNH 7 — xem tệp =====
  beat('7', 'Xem/tải tệp');
  await speak(page, 'Mở lại Chi tiết báo cáo để xem tệp.', '7.1');
  const xem = page.getByRole('link', { name: /^Xem$/i }).or(page.getByRole('button', { name: /^Xem$/i })).first();
  if (await xem.count()) await xem.click();
  await page.waitForTimeout(2000);
  await speak(page, 'Kéo xuống mục Tệp đính kèm.', '7.2');
  const attach = page.getByText(/Tệp đính kèm/i).first();
  if (await attach.count()) await attach.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await speak(page, 'Nếu có tệp, bấm Xem hoặc Tải xuống để lưu về máy.', '7.3');
  const dl = page.getByRole('link', { name: /Tải xuống|Download/i }).or(page.getByRole('button', { name: /Tải xuống|Xem/i })).first();
  if (await dl.count()) await dl.hover().catch(() => {});
  await speak(
    page,
    'Với báo cáo tạo từ hệ thống, trang chi tiết có thể hiện vùng xem nội dung Word và nút Tải xuống.',
    '7.4',
  );
  await speak(
    page,
    'Quy tắc tệp: Word, Excel hoặc PDF; tối đa mười tệp; mỗi tệp không quá mười megabyte.',
    '7.5',
  );

  // ===== CẢNH 8 =====
  beat('8', 'Outro');
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
  await speak(
    page,
    'Tóm lại: mở Báo cáo từ menu trái; dùng bốn tab để nhận, lập, theo dõi và tra cứu.',
    '8.1',
  );
  await speak(
    page,
    'Lọc bằng cách chọn đủ điều kiện rồi bấm Lọc và kiểm tra kết quả. Lập bằng sinh từ hệ thống hoặc upload file; gửi cho đơn vị nhận; rồi xem và tải tệp trên chi tiết.',
    '8.2',
  );
  await speak(
    page,
    'Nếu không thấy tab Tự lập hoặc nút Gửi — tài khoản chưa được cấp quyền, hãy liên hệ quản trị hệ thống. Cảm ơn bạn đã theo dõi.',
    '8.3',
  );
  await page.waitForTimeout(1500);
} catch (e) {
  console.error('RECORD_ERROR', e);
  await page.screenshot({ path: path.join(ROOT, `record-error-${stamp}.png`), fullPage: true }).catch(() => {});
  throw e;
} finally {
  const vid = page.video();
  await context.close();
  await browser.close();
  if (vid) {
    const src = await vid.path();
    const dest = path.join(VIDEO, `HDSD-BaoCao-${stamp}.webm`);
    fs.renameSync(src, dest);
    console.log('\nVIDEO:', dest);
    fs.writeFileSync(path.join(VIDEO, `HDSD-BaoCao-${stamp}.log.json`), JSON.stringify(log, null, 2));
  }
}
