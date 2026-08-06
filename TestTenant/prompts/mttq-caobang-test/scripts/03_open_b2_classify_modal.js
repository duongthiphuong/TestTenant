// Hồ sơ QA-AUTOTEST (id 3a22e894-d994-237b-7b69-2848b9f5114a) đang ở bước B2 (tab=process), đã dò được
// các nút chuyển bước: "Phân loại MTTQ → HĐND" (đi theo nhánh chính, chọn nhánh này để test hết chuỗi
// B1..B8 và trả lời thực nghiệm câu hỏi #7), "Giải quyết ngay", "Trả lại bước trước", "Hủy tiếp nhận",
// "Vượt thẩm quyền → MTTQ tỉnh tiếp nhận lại". Bấm "Phân loại MTTQ → HĐND" rồi dump modal/form hiện ra
// (chưa biết field thật — nghi có dropdown Lĩnh vực/Địa bàn/Cấp render động, không có sẵn trong DOM lúc
// đầu vì lần dump trước (script 02) chỉ thấy input của CÁC modal khác: Cập nhật tiến độ/Hủy/Trả lại...).

async (page) => {
  const BASE = "https://ubmattran-caobang.ddns.net";
  const PETITION_ID = "3a22e894-d994-237b-7b69-2848b9f5114a";
  const T = 8000;
  const result = {};

  try {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto(BASE + "/admin/Petitions/Workspace/" + PETITION_ID + "?tab=process", { timeout: T, waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    await page.getByRole('button', { name: 'Phân loại MTTQ → HĐND' }).click({ timeout: T });
    await page.waitForTimeout(1000);

    const dump = async () => ({
      headings: (await page.locator('h1,h2,h3,h4,h5,.modal-title').allTextContents()).map(s => s.trim()).filter(Boolean),
      buttons: (await page.getByRole('button').allTextContents()).map(s => s.trim()).filter(Boolean),
      textInputs: await page.locator('input[type=text], input:not([type]), textarea').evaluateAll(
        els => els.map(el => ({ id: el.id, name: el.name, placeholder: el.placeholder, visible: el.offsetParent !== null }))
      ),
      selects: await page.locator('select').evaluateAll(
        els => els.map(el => ({ id: el.id, name: el.name, visible: el.offsetParent !== null, optionsSample: [...el.options].slice(0, 5).map(o => o.text) }))
      ),
      checkboxes: await page.locator('input[type=checkbox]').evaluateAll(
        els => els.map(el => ({ id: el.id, label: (el.closest('label') || el.parentElement || {}).textContent?.trim(), visible: el.offsetParent !== null }))
      ),
      bodySnippet: (await page.locator('body').innerText()).slice(0, 3000)
    });

    result.afterClickClassify = await dump();
  } catch (e) {
    result.error = { message: 'exception: ' + e.message, urlAtFailure: page.url() };
  }

  return result;
}
