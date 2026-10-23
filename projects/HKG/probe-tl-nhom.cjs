const L = require('./w3-lib');

(async () => {
  const browser = await L.chromium.launch({ headless: true });
  try {
    const adm = await L.login(browser, 'admin_A');
    const page = adm.page;
    await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    // Click button Sửa on first row
    const editBtn = page.locator('button[aria-label="Sửa"]').first();
    if (await editBtn.count() === 0) {
      console.log('No Sửa button found');
      return;
    }
    await editBtn.click();
    await page.waitForTimeout(2500);

    // Click tab Tài liệu
    const tabTl = page.locator('.ant-tabs-tab').filter({ hasText: 'Tài liệu' }).first();
    await tabTl.click();
    await page.waitForTimeout(2000);

    const dlg = page.locator('.ant-modal, .ant-drawer-content, [role=dialog]').last();
    const text = await dlg.innerText();
    
    console.log('=== TAB TÀI LIỆU CONTENT ===');
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    lines.filter(l => /nhóm|chủ đề|tài liệu|duyệt|đồng bộ|thêm/i.test(l)).slice(0, 35).forEach(l => console.log(' -', l));

    const hasNhom = /nhóm/i.test(text);
    const hasChuDe = /chủ đề/i.test(text);
    console.log('=== CHECK ===');
    console.log('Has "nhóm":', hasNhom);
    console.log('Has "chủ đề":', hasChuDe);

    // Check specific buttons
    const btns = await dlg.locator('button, .ant-btn').allInnerTexts();
    console.log('Buttons:', btns.map(b => b.trim()).filter(Boolean));

    const shotPath = require('path').join(__dirname, 'results', 'PROBE-TL-CHUDE-20261023.png');
    await page.screenshot({ path: shotPath });
    console.log('Saved screenshot:', shotPath);
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
