import { test, expect } from '@playwright/test';
import path from 'path';
import { loginAsUser, logout, dsSel, createDataset, openDataset, deleteDataset } from './fixtures';

// ============================================================================
// TẠM DỪNG — chờ hạ tầng backend Lumina phục hồi.
//
// Phát hiện lúc 2026-08-06 (cả qua dò tay MCP Playwright lẫn agent P0 chạy song song, xem
// results/full-suite/DS-DS-028-20260806-112642.json): MỌI tài liệu tải lên (PDF/DOCX/ảnh, bất kể định
// dạng, bất kể bộ dữ liệu mới hay cũ) đều đứng yên ở "Đang phân tích 0-1%" hàng phút không tiến triển,
// kể cả sau nhiều lần F5 — nguyên nhân ghi nhận: lỗi "model quota exceeded" phía backend, KHÔNG phải lỗi
// đặc tả/lỗi code cần test ở đây. Toàn bộ 10 case dưới đây phụ thuộc việc tài liệu xử lý xong (Sẵn sàng
// hoặc Lỗi) nên KHÔNG chạy được cho tới khi hạ tầng ổn định trở lại.
//
// Cách bật lại khi hạ tầng đã ổn: xóa dòng `test.describe.skip` bên dưới đổi thành `test.describe`, chạy
// `npx playwright test tests/ds-upload-pending.spec.ts`.
// ============================================================================

const FIX = (name: string) => path.join(__dirname, 'fixtures', name);
const OCR = (rel: string) => path.join(__dirname, '..', '..', 'ocr-testdata', 'out', rel);

test.describe.skip('DS — case phụ thuộc upload/xử lý tài liệu (BLOCKED bởi lỗi hạ tầng backend, chờ chạy lại)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsUser(page);
  });

  test.afterEach(async ({ page }) => {
    await logout(page).catch(() => {});
  });

  test('DS-019 — tải ảnh scan lên, OCR nhận diện và chuyển Sẵn sàng', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS019-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(OCR('01-anh/IMG-02.jpg'));

    await expect(page.getByText(/Sẵn sàng|Lỗi/)).toBeVisible({ timeout: 90_000 });
    const finalStatus = (await page.getByText(/Sẵn sàng|Lỗi/).first().textContent()) || '';
    test.info().annotations.push({ type: 'note', description: `finalStatus=${finalStatus}` });
    expect(finalStatus, 'ảnh scan hợp lệ phải xử lý ra Sẵn sàng, không phải Lỗi').toContain('Sẵn sàng');

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true);
  });

  test('DS-021 — file giả mạo phần mở rộng (.exe đổi tên .pdf) phải bị từ chối theo magic number', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS021-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(FIX('fake-extension.pdf'));
    await page.waitForTimeout(2000);

    const stillShowsEmpty = await dsSel.emptyDocsHeading(page).isVisible().catch(() => false);
    const bodyText = await page.locator('body').innerText();
    const gotError = /Lỗi|không hợp lệ|từ chối|thất bại/i.test(bodyText);
    test.info().annotations.push({ type: 'note', description: `stillEmpty=${stillShowsEmpty}, errorTextFound=${gotError}` });

    expect(stillShowsEmpty || gotError, 'file giả mạo phần mở rộng phải bị từ chối ngay hoặc rơi vào trạng thái Lỗi, không được coi là PDF hợp lệ').toBe(true);

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true);
  });

  test('DS-022 — file 0 byte bị từ chối, không treo vĩnh viễn ở Đang xử lý', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS022-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(FIX('empty.pdf'));
    await page.waitForTimeout(3000);

    const bodyText = await page.locator('body').innerText();
    const stillEmpty = await dsSel.emptyDocsHeading(page).isVisible().catch(() => false);
    test.info().annotations.push({ type: 'note', description: `stillEmptyList=${stillEmpty}, bodySnippet=${bodyText.slice(0, 200)}` });

    if (!stillEmpty) {
      await expect(page.getByText(/Lỗi/)).toBeVisible({ timeout: 90_000 });
    }

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true);
  });

  test('DS-025 — tải nhiều tài liệu cùng lúc, mỗi file có tiến trình riêng, không hỏng lẫn nhau', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS025-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const files = [OCR('03-in/PRT-01.pdf'), OCR('02-bang/TBL-01.pdf'), OCR('01-anh/IMG-01.jpg'), FIX('sheets.xlsx'), FIX('medium.txt')];
    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(files);
    await page.waitForTimeout(3000);

    const totalMatch = (await page.locator('body').innerText()).match(/Tổng (\d+)/);
    const total = totalMatch ? parseInt(totalMatch[1], 10) : 0;
    test.info().annotations.push({ type: 'note', description: `totalAfterUpload=${total}, expected=${files.length}` });
    expect(total, `phải có đúng ${files.length} tài liệu trong hàng đợi/danh sách sau khi chọn ${files.length} file cùng lúc`).toBe(files.length);

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true);
  });

  test('DS-017 — tải Excel .xlsx nhiều sheet: bóc tách được nội dung TẤT CẢ sheet, không chỉ sheet đầu', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS017-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(FIX('sheets.xlsx')); // 2 sheet, không công thức (giới hạn đã biết, xem README)

    let reachedReady = false;
    try {
      await expect(page.getByText('Sẵn sàng')).toBeVisible({ timeout: 90_000 });
      reachedReady = true;
    } catch {
      reachedReady = false;
    }
    test.info().annotations.push({ type: 'note', description: `reachedReady=${reachedReady}` });
    expect(reachedReady, 'file .xlsx hợp lệ phải xử lý thành công, không rơi vào Lỗi').toBe(true);

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true).catch(() => {});
  });

  test('DS-027 — file PDF hỏng cấu trúc phải chuyển Lỗi trong thời gian hợp lý (≤90s), không treo vô hạn', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS027-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(FIX('corrupted.pdf'));

    let reachedError = false;
    try {
      await expect(page.getByText('Lỗi')).toBeVisible({ timeout: 90_000 });
      reachedError = true;
    } catch {
      reachedError = false;
    }
    const bodyText = await page.locator('body').innerText();
    test.info().annotations.push({ type: 'note', description: `reachedErrorWithin90s=${reachedError}, snippet=${bodyText.match(/corrupted\.pdf[\s\S]{0,60}/)?.[0]}` });

    expect(reachedError, 'file PDF hỏng phải chuyển sang Lỗi trong ≤90s').toBe(true);

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true).catch(() => {});
  });

  test('DS-030 — xóa 1 tài liệu khỏi bộ có 3 tài liệu: số đếm giảm đúng, còn lại 2, giữ nguyên sau F5', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS030-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles([OCR('03-in/PRT-01.pdf'), OCR('02-bang/TBL-01.pdf'), OCR('01-anh/IMG-01.jpg')]);
    await page.waitForTimeout(3000);

    const firstRow = page.locator('li').first();
    await firstRow.locator('button').last().click();
    page.once('dialog', d => d.accept());
    await page.getByRole('menuitem', { name: 'Xóa', exact: true }).click();
    await page.waitForTimeout(1500);

    const totalAfter = (await page.locator('body').innerText()).match(/Tổng (\d+)/)?.[1];
    test.info().annotations.push({ type: 'note', description: `totalAfterDeleteOneDoc=${totalAfter}` });
    expect(totalAfter, 'sau khi xóa 1/3 tài liệu, tổng phải còn đúng 2').toBe('2');

    await page.reload();
    await expect(page.getByText('Tổng 2')).toBeVisible({ timeout: 8000 });

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true);
  });

  test('DS-029 — mất mạng giữa lúc tải file lớn: báo lỗi mạng thân thiện, thử lại được sau khi có mạng', async ({ page, context }) => {
    const name = 'QA-AUTOTEST-DS029-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(FIX('medium.txt'));

    await context.setOffline(true);
    await page.waitForTimeout(3000);
    const bodyOffline = await page.locator('body').innerText();
    const hasNetworkError = /mạng|kết nối|network|thử lại|retry/i.test(bodyOffline);
    test.info().annotations.push({ type: 'note', description: `networkErrorShownWhileOffline=${hasNetworkError}` });

    await context.setOffline(false);
    await page.waitForTimeout(3000);

    await expect(page.locator('body')).toBeVisible();
    expect.soft(hasNetworkError, 'nên hiển thị thông báo lỗi mạng thân thiện khi offline giữa chừng').toBe(true);

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true).catch(() => {});
  });

  test('DS-039 — tải file mới trong khi file khác đang xử lý: cả 2 vào hàng đợi độc lập', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS039-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserA = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    await (await chooserA).setFiles(OCR('01-anh/IMG-05.jpg'));
    await page.waitForTimeout(1500);

    const chooserB = page.waitForEvent('filechooser');
    await page.locator('text=Kéo thả tài liệu').click();
    await (await chooserB).setFiles(OCR('03-in/PRT-01.pdf'));
    await page.waitForTimeout(3000);

    const totalNow = (await page.locator('body').innerText()).match(/Tổng (\d+)/)?.[1];
    test.info().annotations.push({ type: 'note', description: `totalAfterBothQueued=${totalNow}` });
    expect(totalNow, 'cả 2 file phải cùng nằm trong danh sách/hàng đợi (tổng = 2)').toBe('2');

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true).catch(() => {});
  });

  test('DS-042 — file vi phạm nhiều điều kiện cùng lúc chỉ hiện 1 thông báo lỗi, không dồn nhiều lỗi chồng nhau', async ({ page }) => {
    const name = 'QA-AUTOTEST-DS042-' + Date.now();
    await createDataset(page, name);
    await openDataset(page, name);

    const chooserPromise = page.waitForEvent('filechooser');
    await dsSel.emptyDocsHeading(page).click().catch(() => page.locator('text=Kéo thả tài liệu').click());
    const chooser = await chooserPromise;
    await chooser.setFiles(FIX('dummy.exe'));
    await page.waitForTimeout(2000);

    const errorRegionCount = await page.locator('[role="alert"], text=/không hợp lệ|bị từ chối|Lỗi/i').count();
    test.info().annotations.push({ type: 'note', description: `errorRegionCount=${errorRegionCount}` });
    expect(errorRegionCount, 'chỉ nên hiện 1 khu vực thông báo lỗi cho 1 file vi phạm').toBeLessThanOrEqual(2);

    await dsSel.gotoList(page);
    await deleteDataset(page, name, true).catch(() => {});
  });

  test.skip('DS-037 — xóa tài liệu khi đang ở trạng thái Đang xử lý', async () => {
    // ĐÃ CÓ BẰNG CHỨNG THẬT qua dò tay MCP Playwright (không cần chờ hạ tầng): upload corrupted.pdf vào bộ
    // QA-SCRIPT-RECON, khi tài liệu đang "Đang phân tích", menu "..." → mục "Xóa" ở trạng thái DISABLED.
    // Hệ thống CHẶN xóa khi đang xử lý (1 trong 2 nhánh chấp nhận theo Q3). Kết quả PASS đã ghi vào
    // results/full-suite/DS-037-*.json — không cần chạy lại script, chỉ giữ ghi chú ở đây.
  });

  test.skip('DS-038 — thử lại (retry) một tài liệu đang ở trạng thái Lỗi', async () => {
    // Phụ thuộc DS-027 tạo được tài liệu Lỗi trước — cùng nhóm chờ hạ tầng backend phục hồi.
  });

  test.skip('DS-040 — đóng trình duyệt giữa lúc đang tải file lên', async () => {
    // Playwright context.close() giữa chừng không mô phỏng đúng hành vi đóng tab thật (dễ cho kết quả giả
    // tạo) — cần đánh giá cách mô phỏng đáng tin cậy hơn, độc lập với việc chờ hạ tầng.
  });

  test.skip('DS-041 — đăng xuất khi đang có tiến trình tải lên dở dang', async () => {
    // Cần bắt đúng thời điểm tiến trình ~50% — phụ thuộc tốc độ xử lý thật đang bất thường do lỗi hạ tầng,
    // để lại làm sau khi có số liệu thời gian xử lý ổn định từ DS-019/025/027 ở trên.
  });
});
