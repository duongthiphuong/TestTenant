// Tiếp nối 01_create_and_advance_b1.js: hồ sơ QA-AUTOTEST đã tạo thành công
// (KN-20260806-DDFC00FA / id 3a22e894-d994-237b-7b69-2848b9f5114a) nhưng bấm "Vào hàng xử lý" bị
// timeout do <nav class="lpx-nav">/<ul id="desktop-sidebar"> (sidebar cố định) chắn pointer-events dù
// nút đã visible/enabled/stable — nghi do layout responsive (viewport nhỏ khiến sidebar đè lên content).
// Fix: thử click bình thường trước, nếu bị chắn thì mở rộng viewport + click lại, cuối cùng fallback
// click(force:true) hoặc dispatch click trực tiếp qua JS nếu Playwright vẫn chặn vì actionability.

async (page) => {
  const BASE = "https://ubmattran-caobang.ddns.net";
  const PETITION_ID = "3a22e894-d994-237b-7b69-2848b9f5114a";
  const T = 8000;
  const result = { steps: {} };

  try {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto(BASE + "/admin/Petitions/Workspace/" + PETITION_ID, { timeout: T, waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const btn = page.getByRole('button', { name: 'Vào hàng xử lý' });
    let clickMethod = 'normal';
    try {
      await btn.click({ timeout: 4000 });
    } catch (e1) {
      clickMethod = 'force';
      try {
        await btn.click({ timeout: 4000, force: true });
      } catch (e2) {
        clickMethod = 'js-dispatch';
        await page.evaluate(() => {
          const el = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Vào hàng xử lý');
          if (el) el.click();
        });
      }
    }
    await page.waitForTimeout(1500);

    const headings = (await page.locator('h1, h2, h3').allTextContents()).map(s => s.trim()).filter(Boolean);
    const buttons = (await page.getByRole('button').allTextContents()).map(s => s.trim()).filter(Boolean);
    const links = (await page.getByRole('link').allTextContents()).map(s => s.trim()).filter(Boolean);
    const stageBadge = (await page.locator('body').innerText()).match(/B\d+/);
    const checkboxLabels = await page.locator('input[type=checkbox]').evaluateAll(
      els => els.map(el => (el.closest('label') || el.parentElement || {}).textContent?.trim() || el.id)
    );
    const textInputs = await page.locator('input[type=text], textarea').evaluateAll(
      els => els.map(el => ({ id: el.id, name: el.name, placeholder: el.placeholder }))
    );
    const selects = await page.locator('select').evaluateAll(
      els => els.map(el => ({ id: el.id, name: el.name }))
    );

    result.steps.advance_b1_retry = {
      clickMethodUsed: clickMethod,
      stageBadge: stageBadge ? stageBadge[0] : null,
      headings, buttons, links, checkboxLabels, textInputs, selects
    };
  } catch (e) {
    result.steps.advance_b1_retry = { status: 'FAIL', message: 'exception: ' + e.message, urlAtFailure: page.url() };
  }

  return result;
}
