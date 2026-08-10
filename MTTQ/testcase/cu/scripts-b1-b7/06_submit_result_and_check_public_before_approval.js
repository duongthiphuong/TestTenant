// Hồ sơ đang ở B5 "Đang xử lý" (UBND Phường Nùng Trí Cao, đã "Bắt đầu"). Bấm "Sẵn sàng nộp KQ" để mở
// form nộp kết quả (WF-05), điền ResultContent + BẬT checkbox "Công khai kết quả" (test nhánh "công
// khai ngay khi nộp" để trả lời thực nghiệm câu hỏi #7 — xem 00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md mục C.1),
// nộp kết quả. Sau đó — TRƯỚC KHI có bất kỳ ai "phê duyệt" — mở trang công khai (/tra-cuu bằng
// trackingCode + trang chủ /) để kiểm tra hồ sơ đã hiển thị "Đã giải quyết"/nội dung trả lời hay chưa.
// Đây là bước quan sát quan trọng nhất trong cả lượt chạy: trả lời trực tiếp bằng hành vi hệ thống thật,
// không suy đoán từ tài liệu.

async (page) => {
  const BASE = "https://ubmattran-caobang.ddns.net";
  const PETITION_ID = "3a22e894-d994-237b-7b69-2848b9f5114a";
  const TRACKING_CODE = "TC-20260806-5D891E2D10";
  const T = 8000;
  const result = {};

  const dump = async () => ({
    bodySnippet: (await page.locator('body').innerText()).slice(0, 2500),
    buttons: (await page.getByRole('button').allTextContents()).map(s => s.trim()).filter(Boolean),
  });

  try {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto(BASE + "/admin/Petitions/Workspace/" + PETITION_ID + "?tab=process", { timeout: T, waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    await page.getByRole('button', { name: 'Sẵn sàng nộp KQ' }).click({ timeout: T });
    await page.waitForTimeout(1000);
    result.after_click_ready_to_submit = await dump();

    // Điền nội dung kết quả nếu có field hiện ra (ResultContent theo dump ở script 02/03)
    const resultField = page.locator('#ResultContent, textarea[name="ResultContent"]').first();
    if (await resultField.count() > 0 && await resultField.isVisible()) {
      await resultField.fill('QA-AUTOTEST - Da xac minh hien truong, xu ly xong theo tham quyen UBND xa (khong phai ket qua that).', { timeout: T }).catch(e => { result.fillResultError = e.message; });
    } else {
      result.resultFieldVisible = false;
    }

    // Bật "Công khai kết quả" nếu checkbox đang hiện (test nhánh công khai ngay)
    const publicCheckbox = page.locator('input[type=checkbox][id^="ResultIsPublic"]').first();
    if (await publicCheckbox.count() > 0 && await publicCheckbox.isVisible()) {
      await publicCheckbox.check({ timeout: T }).catch(e => { result.checkPublicError = e.message; });
      result.publicCheckboxChecked = await publicCheckbox.isChecked().catch(() => null);
    } else {
      result.publicCheckboxVisible = false;
    }

    result.beforeSubmitDump = await dump();

    // Tìm nút submit thật của form này (khác với nút "Sẵn sàng nộp KQ" đã bấm ở trên — đó chỉ là nút
    // chuyển bước/mở form). Ứng viên: "Nộp kết quả", "Gửi kết quả", "Xác nhận", "Lưu".
    const candidates = ['Nộp kết quả', 'Gửi kết quả', 'Xác nhận nộp kết quả', 'Xác nhận', 'Hoàn thành', 'Lưu'];
    let submitted = false;
    for (const label of candidates) {
      const btn = page.getByRole('button', { name: label });
      if (await btn.count() === 1 && await btn.isVisible().catch(() => false)) {
        await btn.click({ timeout: T }).catch(e => { result.submitClickError = e.message; });
        submitted = true;
        result.submitButtonUsed = label;
        break;
      }
    }
    result.submitAttempted = submitted;
    await page.waitForTimeout(1200);
    result.after_submit = await dump();
  } catch (e) {
    result.error = { message: 'exception: ' + e.message, urlAtFailure: page.url() };
    result.afterError = await dump().catch(() => null);
  }

  // --- Kiểm tra công khai TRƯỚC KHI có ai phê duyệt (câu hỏi #7) ---
  try {
    await page.goto(BASE + "/tra-cuu", { timeout: T, waitUntil: "domcontentloaded" });
    const input = page.getByRole('textbox').first();
    await input.fill(TRACKING_CODE, { timeout: T }).catch(() => {});
    const searchBtn = page.getByRole('button', { name: /Tra cứu|Tìm/i }).first();
    if (await searchBtn.count() > 0) { await searchBtn.click({ timeout: T }).catch(() => {}); }
    else { await input.press('Enter').catch(() => {}); }
    await page.waitForTimeout(1500);
    result.public_lookup_before_approval = (await page.locator('body').innerText()).slice(0, 2000);
  } catch (e) {
    result.public_lookup_error = e.message;
  }

  return result;
}
