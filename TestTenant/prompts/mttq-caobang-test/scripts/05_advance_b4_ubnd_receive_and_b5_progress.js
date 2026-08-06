// Tiếp tục từ script 04: hồ sơ đang ở B4 "Tiếp nhận theo thẩm quyền" (UBND Phường Nùng Trí Cao giữ).
// Bấm "UBND giao / tiếp nhận" (nhánh chính) để sang B5 "Đang xử lý", dump. Vì đây là quy trình cấp XÃ
// (QT_XA) nên UBND xã tự xử lý trực tiếp, không có bước "giao sở/ngành" (bước đó chỉ áp dụng QT_TINH
// theo mô tả "B1-B8·B10 (không TW)" + WORKFLOW_V4.md mục 3a/3b). Sau khi vào B5, thử điền "Kết quả /
// tiến độ phần việc" + bấm "Cập nhật tiến độ" (KHÔNG bấm submit kết quả cuối cùng ở bước này — để dành
// bước nộp kết quả thật cho script kế tiếp, script này chỉ test tính năng "cập nhật tiến độ" WF-04).

async (page) => {
  const BASE = "https://ubmattran-caobang.ddns.net";
  const PETITION_ID = "3a22e894-d994-237b-7b69-2848b9f5114a";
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
    result.before_b4 = await dump();

    await page.getByRole('button', { name: 'UBND giao / tiếp nhận' }).click({ timeout: T });
    await page.waitForTimeout(1200);
    result.after_b4_click = await dump();

    // Thử "Bắt đầu" nếu có (đánh dấu đơn vị xử lý đã bắt đầu làm — WF-04 một phần) rồi "Cập nhật tiến độ"
    const startBtn = page.getByRole('button', { name: 'Bắt đầu' });
    if (await startBtn.count() > 0) {
      await startBtn.click({ timeout: T }).catch(() => {});
      await page.waitForTimeout(800);
      result.after_start = await dump();
    }

    const progressField = page.locator('textarea[name="AssignmentResultContent"], textarea[placeholder="Kết quả / tiến độ phần việc"]').first();
    if (await progressField.count() > 0) {
      await progressField.fill('QA-AUTOTEST - cap nhat tien do 50%, dang xac minh hien truong (khong phai du lieu that).', { timeout: T }).catch(() => {});
    }
    const updateBtn = page.getByRole('button', { name: 'Cập nhật tiến độ' });
    if (await updateBtn.count() > 0) {
      await updateBtn.click({ timeout: T }).catch(() => {});
      await page.waitForTimeout(1200);
      result.after_update_progress = await dump();
    }
  } catch (e) {
    result.error = { message: 'exception: ' + e.message, urlAtFailure: page.url() };
    result.afterError = await dump().catch(() => null);
  }

  return result;
}
