// Hồ sơ QA-AUTOTEST vừa qua B2 (script 03: "Phân loại MTTQ → HĐND" chuyển thẳng luôn, KHÔNG cần
// modal chọn lĩnh vực/địa bàn — chắc vì đã có sẵn từ lúc tạo hồ sơ), đang ở B3 "Phân loại / chuyển
// UBND", đơn vị đang giữ HĐND Phường Nùng Trí Cao, trạng thái "MTTQ đã phân loại". Nút thấy được:
// "HĐND chuyển UBND", "Trả lại bước trước", "HĐND xã trình lên MTTQ tỉnh" (chuyển quy trình khác).
// Bấm "HĐND chuyển UBND" (nhánh chính, đi tiếp tới UBND xử lý) rồi dump state kế tiếp — dừng lại ở đó
// để xem có form/modal (chọn UBND cụ thể) hay chuyển thẳng như B2->B3.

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
    result.before = await dump();

    await page.getByRole('button', { name: 'HĐND chuyển UBND' }).click({ timeout: T });
    await page.waitForTimeout(1200);
    result.after = await dump();
  } catch (e) {
    result.error = { message: 'exception: ' + e.message, urlAtFailure: page.url() };
    result.afterError = await dump().catch(() => null);
  }

  return result;
}
