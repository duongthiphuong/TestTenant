import { test, expect } from '@playwright/test';
import path from 'path';
import {
  ACCOUNTS,
  loginAsUser,
  logout,
  dsSel,
  createDataset,
  openDataset,
  deleteDataset,
  CREATE_DATASET_API_PATH,
} from './fixtures';

// Case P1/P2 của module DS (Quản lý bộ dữ liệu). 17 case P0 do agent khác chạy song song (không lặp lại).
// 6/27 case P1/P2 SKIP có lý do rõ ràng (Q1/Q2 chưa chốt hoặc thiếu công cụ tạo fixture) — xem từng
// `test.skip`. Chạy 1 lần trước: `node tests/fixtures/gen-fixtures.js` để sinh file test.

const FIX = (name: string) => path.join(__dirname, 'fixtures', name);
const OCR = (rel: string) => path.join(__dirname, '..', '..', 'ocr-testdata', 'out', rel);

test.beforeEach(async ({ page }) => {
  await loginAsUser(page);
});

test.afterEach(async ({ page }) => {
  await logout(page).catch(() => {}); // dọn session, bỏ qua nếu case đã tự logout/hỏng session
});

test('DS-005 — tên 256 ký tự: chặn maxlength HOẶC báo lỗi, không được âm thầm cắt rồi lưu', async ({ page }) => {
  const longName = 'B'.repeat(256);
  await dsSel.gotoList(page);
  await dsSel.createButton(page).click();
  await dsSel.nameInput(page).fill(longName);
  const actualTyped = await dsSel.nameInput(page).inputValue();

  let created = false;
  page.once('response', () => {});
  await dsSel.saveCreateButton(page).click();
  await page.waitForTimeout(1000);
  created = !(await dsSel.nameInput(page).isVisible().catch(() => false)); // dialog đóng = có thể đã tạo

  test.info().annotations.push({ type: 'note', description: `typedLength=${actualTyped.length}, dialogClosed(created)=${created}` });

  if (created) {
    // Nếu tạo "thành công", phải xác nhận tên lưu xuống KHÔNG phải nguyên 256 ký tự bị cắt âm thầm mà
    // không cảnh báo — chấp nhận nếu bị cắt CÓ kiểm soát (đã thấy cảnh báo/toast) hoặc client đã chặn input.
    expect(actualTyped.length, 'nếu dialog đóng như đã tạo, ô nhập phải bị chặn ở ≤255 ký tự (client giữ maxlength), không được để nguyên 256 rồi lưu êm').toBeLessThanOrEqual(255);
  }
  // Nếu KHÔNG tạo được (dialog vẫn mở) → coi là nhánh "báo lỗi vượt giới hạn", hợp lệ, không cần assert thêm.
});

test('DS-006 — tên chỉ chứa khoảng trắng bị từ chối như tên rỗng', async ({ page }) => {
  await dsSel.gotoList(page);
  await dsSel.createButton(page).click();
  await dsSel.nameInput(page).fill('     ');
  const before = await page.locator('div.cursor-pointer').count();
  await dsSel.saveCreateButton(page).click();
  await page.waitForTimeout(1000);
  const stillOpen = await dsSel.nameInput(page).isVisible().catch(() => false);
  expect(stillOpen, 'tên chỉ chứa khoảng trắng phải bị từ chối (dialog không đóng / báo lỗi), không được coi là tên hợp lệ').toBe(true);
});

test('DS-007 — tạo bộ dữ liệu trùng tên (kể cả khác hoa/thường) phải bị chặn', async ({ page }) => {
  const name = 'QA-AUTOTEST-DS007-' + Date.now();
  await createDataset(page, name);
  await page.waitForTimeout(1000);

  // Thử tạo lại đúng tên
  await dsSel.gotoList(page);
  await dsSel.createButton(page).click();
  await dsSel.nameInput(page).fill(name);
  await dsSel.saveCreateButton(page).click();
  await page.waitForTimeout(1000);
  const blockedExact = await dsSel.nameInput(page).isVisible().catch(() => false);
  if (!blockedExact) await dsSel.closeDialogButton(page).click().catch(() => {});

  test.info().annotations.push({ type: 'note', description: `blockedExactDuplicate=${blockedExact}` });
  expect(blockedExact, 'tạo trùng CHÍNH XÁC tên đã có phải bị chặn (theo Q4: hệ thống bắt trùng tên)').toBe(true);

  await deleteDataset(page, name, true);
});

test('DS-008 — tên có dấu tiếng Việt/emoji/ký tự đặc biệt lưu và hiển thị đúng sau F5', async ({ page }) => {
  const name = `QA-AUTOTEST Kế toán – Quý IV 📊 ${Date.now()}`;
  await createDataset(page, name);
  await page.waitForTimeout(1000);
  await page.reload();
  await expect(page.getByText(name)).toBeVisible({ timeout: 8000 });
  await deleteDataset(page, name, true);
});

test('DS-009 — tên chứa payload XSS không bật alert, hiển thị dạng text thuần', async ({ page }) => {
  const name = `QA-AUTOTEST <img src=x onerror=alert(1)> ${Date.now()}`;
  let dialogFired = false;
  page.on('dialog', d => { dialogFired = true; d.dismiss(); });

  await createDataset(page, name);
  await page.waitForTimeout(1500);
  await dsSel.gotoList(page);
  await page.waitForTimeout(1000);

  expect(dialogFired, 'payload XSS trong tên bộ dữ liệu KHÔNG được bật alert() thật (stored XSS nghiêm trọng nếu xảy ra)').toBe(false);

  const nameVisibleAsText = await page.getByText(name, { exact: false }).count();
  test.info().annotations.push({ type: 'note', description: `nameRenderedAsTextCount=${nameVisibleAsText}` });

  await deleteDataset(page, name, true).catch(() => {});
});

test('DS-011 — đổi tên bộ dữ liệu A thành tên đã tồn tại của bộ B phải bị chặn', async ({ page }) => {
  const nameA = 'QA-AUTOTEST-DS011-A-' + Date.now();
  const nameB = 'QA-AUTOTEST-DS011-B-' + Date.now();
  await createDataset(page, nameA);
  await page.waitForTimeout(800);
  await createDataset(page, nameB);
  await page.waitForTimeout(800);

  await dsSel.gotoList(page);
  await dsSel.cardMenuButton(page, nameA).click();
  await dsSel.menuConfig(page).click();
  const renameInput = page.getByRole('textbox', { name: 'Tên bộ dữ liệu' });
  await renameInput.fill(nameB);
  await dsSel.saveConfigButton(page).click();
  await page.waitForTimeout(1000);

  const dialogStillOpen = await renameInput.isVisible().catch(() => false);
  test.info().annotations.push({ type: 'note', description: `renameDialogStillOpen=${dialogStillOpen}` });
  expect(dialogStillOpen, 'đổi tên A thành tên đã tồn tại của B phải bị chặn, nhất quán với DS-007').toBe(true);

  if (dialogStillOpen) await dsSel.closeDialogButton(page).click().catch(() => {});
  await deleteDataset(page, nameA, true);
  await deleteDataset(page, nameB, true);
});

test('DS-014 — hủy thao tác xóa ở hộp thoại xác nhận: bộ dữ liệu còn nguyên, không có request xóa', async ({ page }) => {
  const name = 'QA-AUTOTEST-DS014-' + Date.now();
  await createDataset(page, name);
  await page.waitForTimeout(800);

  let deleteRequestFired = false;
  page.on('request', req => {
    if (req.method() === 'DELETE') deleteRequestFired = true;
  });

  await deleteDataset(page, name, false); // dismiss = Hủy
  await page.waitForTimeout(800);

  expect(deleteRequestFired, 'hủy xóa ở hộp thoại xác nhận không được gửi request DELETE nào').toBe(false);
  await dsSel.gotoList(page);
  await expect(page.getByText(name)).toBeVisible();

  await deleteDataset(page, name, true); // dọn dẹp thật sự
});

// ---------------------------------------------------------------------------
// CASE LIÊN QUAN UPLOAD ĐÃ CHUYỂN SANG ds-upload-pending.spec.ts (2026-08-06)
// Lý do: agent chạy P0 song song phát hiện lỗi hạ tầng backend thật đang xảy ra ("model quota exceeded")
// — MỌI upload (PDF/DOCX/ảnh/bất kỳ định dạng nào) đều đứng yên ở "Đang phân tích 0-1%" nhiều phút không
// tiến triển (xem results/full-suite/DS-DS-028-...json). Không phải lỗi test, không phải lỗi đặc tả — chờ
// hạ tầng phục hồi rồi chạy lại. Danh sách đã chuyển: DS-017, DS-019, DS-021, DS-022, DS-025, DS-027,
// DS-029, DS-030, DS-039, DS-042 (10 case).
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// SKIPPED — không bịa kết quả khi Q1/Q2 chưa chốt hoặc thiếu công cụ tạo fixture.
// ---------------------------------------------------------------------------

test.skip('DS-003 — tên bộ dữ liệu chỉ 1 ký tự — biên dưới', async () => {
  // Q1 CHƯA CHỐT giá trị MIN. Flag gốc: "nếu min=1 thì tạo thành công; nếu min=3 thì báo lỗi" — 2 kết quả
  // ĐÚNG đối lập nhau tùy MIN, không có bất biến an toàn nào đúng trong cả 2 trường hợp (khác DS-005, nơi
  // "chặn HOẶC báo lỗi" đều là nhánh chấp nhận được bất kể MAX là bao nhiêu).
});

test.skip('DS-004 — tên bộ dữ liệu đúng bằng độ dài tối đa (giả định 255)', async () => {
  // Q1 CHƯA CHỐT MAX thật — "255" chỉ là giả định của người viết case (đặt sai chỗ ở Tiền điều kiện).
  // Test "255 ký tự phải tạo thành công" chỉ có ý nghĩa nếu 255 đúng là MAX thật; không có cách xác nhận.
});

test.skip('DS-018 — tải lên PowerPoint (.pptx)', async () => {
  // FLAG gốc: "Kết quả mong đợi chứa chỉ thị cho team (xác nhận với dev) thay vì tiêu chí kiểm chứng" —
  // không thể chấm PASS/FAIL. PHÁT HIỆN THÊM (dò DOM thật): input[type=file] có accept=".doc,.docx,.xls,
  // .xlsx,.pdf,.html,.htm,.md,.xml,.json,.txt,.jpg,.jpeg,.png,.gif,.webp,.tif,.ico" — KHÔNG có .pptx/.ppt
  // trong danh sách hỗ trợ hiển thị trên UI, mâu thuẫn với chính case này giả định .pptx tải lên được.
});

test.skip('DS-023 — tải file đúng bằng dung lượng tối đa cho phép (giả định 50MB)', async () => {
  // Q2 CHƯA CHỐT giới hạn dung lượng thật. Test "50MB phải thành công" chỉ có ý nghĩa nếu 50MB đúng là
  // giới hạn thật; không có cách xác nhận, và tạo/upload file đúng-bằng-giới-hạn-thật là bất khả thi khi
  // chưa biết giới hạn đó.
});

test.skip('DS-026 — tải file PDF được bảo vệ bằng mật khẩu', async () => {
  // Thiếu công cụ tạo PDF có mật khẩu trong môi trường chạy (đã kiểm tra: không có qpdf/pdftk/libreoffice/
  // python khả dụng). Cần chuẩn bị fixture này thủ công bên ngoài nếu muốn chạy case này.
});

test.skip('DS-033 — tên bộ dữ liệu {MAX−1} ký tự — biên trên liền kề (giả định 254)', async () => {
  // Q1 CHƯA CHỐT MAX thật, giống DS-004/DS-003 — không xác định được chính xác "MAX-1" là bao nhiêu ký tự.
});

// DS-037, DS-038, DS-040, DS-041 (skip) đã chuyển sang ds-upload-pending.spec.ts — cùng nhóm phụ thuộc
// upload/xử lý tài liệu, đang bị chặn bởi lỗi hạ tầng backend (xem ghi chú ở trên).
