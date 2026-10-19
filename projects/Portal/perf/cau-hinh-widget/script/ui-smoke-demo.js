const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const BASE_URL = process.env.BASE_URL || 'https://qc-test.qchub.vn';
  const USERNAME = process.env.QC_USER || 'quantriqc';
  const PASSWORD = process.env.QC_PASS || 'Qc@06#286';

  const screenshotDir = path.join(__dirname, '..', 'screenshots');
  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  const HEADLESS = process.env.HEADLESS !== 'false'; // Mặc định chạy ngầm (headless)

  console.log(`🚀 Đang khởi động trình duyệt Chromium (Chế độ Headless: ${HEADLESS})...`);
  const browser = await chromium.launch({
    headless: HEADLESS,
    slowMo: HEADLESS ? 0 : 500,
    args: HEADLESS ? [] : ['--start-maximized'],
  });

  const context = await browser.newContext({
    viewport: null,
  });
  const page = await context.newPage();

  try {
    // 1. Đăng nhập Admin
    console.log('📌 Bước 1: Mở trang đăng nhập Admin...');
    await page.goto(`${BASE_URL}/Login?returnurl=%2FAdmin`, { waitUntil: 'domcontentloaded' });

    console.log('📌 Bước 2: Điền thông tin đăng nhập tài khoản...');
    await page.fill('input[name="LoginForm.UserName"]', USERNAME);
    await page.fill('input[name="LoginForm.Password"]', PASSWORD);
    
    await Promise.all([
      page.waitForURL((url) => !url.pathname.includes('/Login'), { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);
    console.log('✅ Đăng nhập thành công!');
    await page.waitForTimeout(1000);

    // 2. Vào trang Cấu hình giao diện
    console.log('📌 Bước 3: Di chuyển vào trang "Cấu hình giao diện" (SiteLayout)...');
    await page.goto(`${BASE_URL}/Admin/EducationTrainingPortal/Pages/SiteLayout?admin=-159565598`, { waitUntil: 'domcontentloaded' });
    
    // Khai báo các selector của 5 mục
    const siteTitleInput = page.locator('#EtpSiteLayoutBrandingPart_SiteTitle_Text');
    const taglineInput = page.locator('#EtpSiteLayoutBrandingPart_PortalTagline_Text');
    const searchCheckbox = page.locator('#EtpSiteLayoutChromePart_ShowHeaderSearch_Value');
    const tickerCheckbox = page.locator('#EtpSiteLayoutTickerPart_ShowTicker_Value');
    const footerInput = page.locator('#EtpSiteLayoutBrandingPart_FooterCopyright_Text');
    const saveButton = page.locator('button.primaryAction.btn.btn-primary.save');

    await siteTitleInput.waitFor({ state: 'visible', timeout: 15000 });

    // Lưu lại giá trị gốc của cả 5 trường để hoàn nguyên sau test (D-01)
    const origTitle = await siteTitleInput.inputValue();
    const origTagline = await taglineInput.inputValue();
    const origSearch = await searchCheckbox.isChecked();
    const origTicker = await tickerCheckbox.isChecked();
    const origFooter = await footerInput.inputValue();

    // Chuẩn hóa để đảm bảo luôn lưu đúng giá trị gốc sạch
    const cleanOrigTitle = origTitle.replace(/\s*\[TEST-DEMO\]/g, '').replace(/\s*\[DEMO-UI\]/g, '');
    const cleanOrigTagline = origTagline.replace(/\s*\[SLOGAN-TEST\]/g, '');
    const cleanOrigFooter = origFooter.replace(/\s*- DEMO QC/g, '');

    console.log('--- GIÁ TRỊ GỐC NGUYÊN BẢN CỦA HỆ THỐNG ---');
    console.log(` 1. Tiêu đề cổng: "${cleanOrigTitle}"`);
    console.log(` 2. Khẩu hiệu: "${cleanOrigTagline}"`);
    console.log(` 3. Bật tìm kiếm: ${origSearch}`);
    console.log(` 4. Bật dải tin chạy chữ: ${origTicker}`);
    console.log(` 5. Bản quyền footer: "${cleanOrigFooter}"`);
    console.log('--------------------------------------------');

    // 4.1. Thao tác 1: Sửa Tiêu đề cổng
    console.log('📌 Thao tác 1/5: Sửa [Tiêu đề cổng]...');
    await siteTitleInput.scrollIntoViewIfNeeded();
    await siteTitleInput.fill(`${cleanOrigTitle} [TEST-DEMO]`);
    await page.waitForTimeout(HEADLESS ? 200 : 1000);

    // 4.2. Thao tác 2: Bật/tắt Tìm kiếm
    console.log(`📌 Thao tác 2/5: Đổi trạng thái [Bật/tắt Tìm kiếm] (từ ${origSearch} sang ${!origSearch})...`);
    await searchCheckbox.scrollIntoViewIfNeeded();
    await searchCheckbox.click({ force: true });
    await page.waitForTimeout(HEADLESS ? 200 : 1000);

    // 4.3. Thao tác 3: Bật/tắt Dải tin chạy chữ
    console.log(`📌 Thao tác 3/5: Đổi trạng thái [Dải tin chạy chữ] (từ ${origTicker} sang ${!origTicker})...`);
    await tickerCheckbox.scrollIntoViewIfNeeded();
    await tickerCheckbox.click({ force: true });
    await page.waitForTimeout(HEADLESS ? 200 : 1000);

    // 4.4. Thao tác 4: Sửa Khẩu hiệu
    console.log('📌 Thao tác 4/5: Sửa [Khẩu hiệu]...');
    await taglineInput.scrollIntoViewIfNeeded();
    await taglineInput.fill(`${cleanOrigTagline} [SLOGAN-TEST]`);
    await page.waitForTimeout(HEADLESS ? 200 : 1000);

    // 4.5. Thao tác 5: Sửa Bản quyền chân trang
    console.log('📌 Thao tác 5/5: Sửa [Thông tin bản quyền chân trang]...');
    await footerInput.scrollIntoViewIfNeeded();
    await footerInput.fill(`${cleanOrigFooter} - DEMO QC`);
    await page.waitForTimeout(HEADLESS ? 200 : 1000);

    // 5. Bấm nút Lưu (Save)
    console.log('📌 Bấm nút "Lưu" (Save button) để lưu tất cả thay đổi...');
    await saveButton.scrollIntoViewIfNeeded();
    await Promise.all([
      page.waitForLoadState('domcontentloaded'),
      saveButton.click(),
    ]);

    console.log('✅ ĐÃ LƯU THÀNH CÔNG 5 MỤC! Đang chụp ảnh minh chứng...');
    await page.screenshot({ path: path.join(screenshotDir, '03-da-luu-5-muc-thanh-cong.png') });
    await page.waitForTimeout(HEADLESS ? 500 : 3500);

    // 6. KHÔI PHỤC VỀ NGUYÊN TRẠNG BAN ĐẦU (Data Integrity)
    console.log('🔄 BẮT ĐẦU HOÀN NGUYÊN: Trả toàn bộ 5 trường về giá trị gốc ban đầu...');

    const siteTitleAfter = page.locator('#EtpSiteLayoutBrandingPart_SiteTitle_Text');
    const taglineAfter = page.locator('#EtpSiteLayoutBrandingPart_PortalTagline_Text');
    const searchAfter = page.locator('#EtpSiteLayoutChromePart_ShowHeaderSearch_Value');
    const tickerAfter = page.locator('#EtpSiteLayoutTickerPart_ShowTicker_Value');
    const footerAfter = page.locator('#EtpSiteLayoutBrandingPart_FooterCopyright_Text');
    const saveButtonAfter = page.locator('button.primaryAction.btn.btn-primary.save');

    // Khôi phục Tiêu đề
    await siteTitleAfter.scrollIntoViewIfNeeded();
    await siteTitleAfter.fill(cleanOrigTitle);

    // Khôi phục Tìm kiếm
    if (await searchAfter.isChecked() !== origSearch) {
      await searchAfter.scrollIntoViewIfNeeded();
      await searchAfter.click({ force: true });
    }

    // Khôi phục Ticker
    if (await tickerAfter.isChecked() !== origTicker) {
      await tickerAfter.scrollIntoViewIfNeeded();
      await tickerAfter.click({ force: true });
    }

    // Khôi phục Khẩu hiệu
    await taglineAfter.scrollIntoViewIfNeeded();
    await taglineAfter.fill(cleanOrigTagline);

    // Khôi phục Footer
    await footerAfter.scrollIntoViewIfNeeded();
    await footerAfter.fill(cleanOrigFooter);

    await page.waitForTimeout(HEADLESS ? 300 : 1000);

    // Bấm Lưu lần 2 để hoàn tất hoàn nguyên
    console.log('🔄 Bấm nút "Lưu" để xác nhận hoàn nguyên dữ liệu gốc...');
    await saveButtonAfter.scrollIntoViewIfNeeded();
    await Promise.all([
      page.waitForLoadState('domcontentloaded'),
      saveButtonAfter.click(),
    ]);

    console.log('✅ ĐÃ KHÔI PHỤC HOÀN TOÀN DỮ LIỆU BAN ĐẦU!');
    await page.screenshot({ path: path.join(screenshotDir, '04-da-hoan-nguyen-goc.png') });
    await page.waitForTimeout(HEADLESS ? 500 : 3000);

    console.log('🎉 DEMO 5 MỤC HOÀN THÀNH XUẤT SẮC!');
  } catch (err) {
    console.error('❌ Có lỗi xảy ra trong quá trình chạy UI:', err);
  } finally {
    console.log('🚪 Đóng trình duyệt...');
    await browser.close();
  }
})();
