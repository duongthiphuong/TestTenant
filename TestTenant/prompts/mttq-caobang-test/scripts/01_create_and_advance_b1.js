// Bước 1 của lượt "chạy testcase MTTQ - tính năng key trước": tạo 1 hồ sơ QA-AUTOTEST qua form
// nội bộ "Thêm hồ sơ thủ công" (INT-05, /admin/Petitions/CreateManual — dùng form này thay vì form
// công khai /gui-phan-anh vì form công khai có CAPTCHA ảnh, không tự động hoá được), sau đó bấm
// chuyển bước B1 "Vào hàng xử lý" (đã xác nhận runtime + trong cấu hình QT_XA tại /admin/WorkflowConfig
// ngày 2026-08-06) và dump lại state của bước kế tiếp (B2) để dò tiếp — CHƯA biết trước UI B2 thật.
//
// Chạy qua mcp__playwright__browser_run_code_unsafe với filename = đường dẫn file này.
// Không dùng `node` chạy trực tiếp (cần page đã đăng nhập sẵn qua MCP Playwright browser).

async (page) => {
  const BASE = "https://ubmattran-caobang.ddns.net";
  const EMAIL = "admin";
  const PASSWORD = "${MTTQ_ADMIN_PASSWORD}";
  const T = 8000;
  const MARK = "QA-AUTOTEST";
  const result = { steps: {} };

  // --- Login ---
  try {
    await page.goto(BASE + "/admin/Account/Login", { timeout: T, waitUntil: "domcontentloaded" });
    await page.getByRole('textbox', { name: 'Email' }).fill(EMAIL, { timeout: T });
    await page.getByRole('textbox', { name: 'Mật khẩu' }).fill(PASSWORD, { timeout: T });
    await page.getByRole('button', { name: 'Đăng nhập' }).click({ timeout: T });
    await page.waitForURL(u => u.href.indexOf('/admin/Home') !== -1, { timeout: T });
    result.steps.login = { status: 'PASS' };
  } catch (e) {
    result.steps.login = { status: 'FAIL', message: 'exception: ' + e.message };
    return result; // không login được thì dừng hẳn, các bước sau chắc chắn fail theo
  }

  // --- Tạo hồ sơ QA-AUTOTEST qua CreateManual (bỏ qua CAPTCHA của form công khai) ---
  const contentText = MARK + " - Kiem thu quy trinh loi WF-01..WF-08 (khong phai kien nghi that cua nguoi dan, tao boi agent QA " + new Date().toISOString() + ")";
  try {
    await page.goto(BASE + "/admin/Petitions/CreateManual", { timeout: T, waitUntil: "domcontentloaded" });
    await page.locator('#SenderFullName').fill(MARK + " Nguyen Van A", { timeout: T });
    await page.locator('#Content').fill(contentText, { timeout: T });
    await page.locator('#Input_InternalNote').fill(MARK + " - phuc vu chay thu tinh nang key, xoa duoc thi xoa sau khi test xong", { timeout: T });
    await page.getByRole('button', { name: 'Lưu' }).click({ timeout: T });

    // Có thể có modal cảnh báo nghi trùng (INT-06) — nếu xuất hiện, bấm "Vẫn tạo hồ sơ này" để tiếp tục.
    try {
      const confirmBtn = page.getByRole('button', { name: 'Vẫn tạo hồ sơ này' });
      await confirmBtn.waitFor({ state: 'visible', timeout: 2000 });
      result.steps.create_dedupe_modal = { status: 'OBSERVED', note: 'Modal nghi trùng (INT-06) xuất hiện khi tạo hồ sơ mới — bấm Vẫn tạo hồ sơ này để tiếp tục.' };
      await confirmBtn.click({ timeout: T });
    } catch (e) {
      // không có modal, bỏ qua bình thường
    }

    await page.waitForURL(u => /\/admin\/Petitions\/(Detail|Workspace)\//.test(u.href), { timeout: T });
    const url = page.url();
    const idMatch = url.match(/\/(Detail|Workspace)\/([0-9a-fA-F-]+)/);
    const petitionId = idMatch ? idMatch[2] : null;
    const bodyText = await page.locator('body').innerText();
    const maHoSoMatch = bodyText.match(/KN-\d{8}-[0-9A-F]+/);
    const trackingCodeMatch = bodyText.match(/TC-\d{8}-[0-9A-F]+/);

    result.steps.create_petition = {
      status: petitionId ? 'PASS' : 'FAIL',
      petitionId,
      maHoSo: maHoSoMatch ? maHoSoMatch[0] : null,
      trackingCode: trackingCodeMatch ? trackingCodeMatch[0] : null,
      resultUrl: url
    };

    if (!petitionId) { return result; }

    // --- Vào Workspace, bấm "Vào hàng xử lý" (B1 -> B2) ---
    await page.goto(BASE + "/admin/Petitions/Workspace/" + petitionId, { timeout: T, waitUntil: "domcontentloaded" });
    const stageBefore = (await page.locator('body').innerText()).match(/B\d+/);
    await page.getByRole('button', { name: 'Vào hàng xử lý' }).click({ timeout: T });
    await page.waitForTimeout(1200); // SPA re-render sau chuyển bước, không có navigation URL mới

    const headings = await page.locator('h1, h2, h3').allTextContents();
    const buttons = await page.getByRole('button').allTextContents();
    const links = await page.getByRole('link').allTextContents();
    const checkboxLabels = await page.locator('input[type=checkbox]').evaluateAll(
      els => els.map(el => (el.closest('label') || el.parentElement || {}).textContent?.trim() || el.id)
    );
    const textInputs = await page.locator('input[type=text], textarea').evaluateAll(
      els => els.map(el => ({ id: el.id, name: el.name, placeholder: el.placeholder }))
    );

    result.steps.advance_b1 = {
      status: 'DUMPED', // chưa gán PASS/FAIL — đây là bước dò, không phải case đã biết trước kỳ vọng
      stageBefore: stageBefore ? stageBefore[0] : null,
      note: 'Đã bấm Vào hàng xử lý. Dump toàn bộ heading/button/link/checkbox/input hiện có trên Workspace ngay sau đó để xác định UI bước B2 thật (chưa từng dò trước đó).',
      headings: headings.map(h => h.trim()).filter(Boolean),
      buttons: buttons.map(b => b.trim()).filter(Boolean),
      links: links.map(l => l.trim()).filter(Boolean),
      checkboxLabels: checkboxLabels.filter(Boolean),
      textInputs
    };
  } catch (e) {
    result.steps.create_petition_or_advance = { status: 'FAIL', message: 'exception: ' + e.message, urlAtFailure: page.url() };
  }

  return result;
}
