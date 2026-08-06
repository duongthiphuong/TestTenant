// Hồ sơ đang ở B7 "Phê duyệt" (Chờ phê duyệt/công khai), đơn vị đang giữ HĐND Phường Nùng Trí Cao,
// nút "Duyệt & công khai" đã xuất hiện. Bấm để phê duyệt (WF-06), rồi kiểm tra lại trang công khai
// (/tra-cuu bằng trackingCode) để xác nhận: (a) trạng thái chuyển "Đã giải quyết", (b) nội dung trả
// lời hiển thị công khai đúng nội dung đã nộp ở script 06 — đóng vòng thực nghiệm câu hỏi #7.

async (page) => {
  const BASE = "https://ubmattran-caobang.ddns.net";
  const PETITION_ID = "3a22e894-d994-237b-7b69-2848b9f5114a";
  const TRACKING_CODE = "TC-20260806-5D891E2D10";
  const T = 8000;
  const result = {};

  const dump = async () => ({
    bodySnippet: (await page.locator('body').innerText()).slice(0, 2000),
    buttons: (await page.getByRole('button').allTextContents()).map(s => s.trim()).filter(Boolean),
  });

  try {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto(BASE + "/admin/Petitions/Workspace/" + PETITION_ID + "?tab=process", { timeout: T, waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    result.before_approve = await dump();

    await page.getByRole('button', { name: 'Duyệt & công khai' }).click({ timeout: T });
    await page.waitForTimeout(1200);

    // Có thể có modal xác nhận — thử các label xác nhận phổ biến nếu 1 modal xuất hiện
    for (const label of ['Xác nhận', 'Đồng ý', 'Duyệt & công khai', 'Phê duyệt']) {
      const btn = page.getByRole('button', { name: label });
      if (await btn.count() === 1 && await btn.isVisible().catch(() => false)) {
        await btn.click({ timeout: 3000 }).catch(() => {});
        break;
      }
    }
    await page.waitForTimeout(1200);
    result.after_approve = await dump();
  } catch (e) {
    result.error = { message: 'exception: ' + e.message, urlAtFailure: page.url() };
    result.afterError = await dump().catch(() => null);
  }

  try {
    await page.goto(BASE + "/tra-cuu?code=" + encodeURIComponent(TRACKING_CODE), { timeout: T, waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);
    result.public_lookup_after_approval = (await page.locator('body').innerText()).slice(0, 2000);
  } catch (e) {
    result.public_lookup_error = e.message;
  }

  try {
    await page.goto(BASE + "/", { timeout: T, waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);
    const searchBox = page.getByRole('textbox', { name: /Tìm/i }).first();
    if (await searchBox.count() > 0) {
      await searchBox.fill(TRACKING_CODE.replace('TC-', ''), { timeout: T }).catch(() => {});
    }
    result.homepage_snippet_has_petition = (await page.locator('body').innerText()).includes('QA-AUTOTEST');
  } catch (e) {
    result.homepage_check_error = e.message;
  }

  return result;
}
