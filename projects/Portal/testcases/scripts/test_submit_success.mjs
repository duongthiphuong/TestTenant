import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

const TARGET_HOST = 'https://qc-sgddt-langson.qchub.vn';

async function testSubmitSuccess() {
  const accountText = fs.readFileSync(path.join(ROOT_DIR, 'projects/Portal/account.md'), 'utf8');
  const u = accountText.match(/Username:\s*([^\r\n]+)/i)[1].trim();
  const p = accountText.match(/Password:\s*<?([^>\r\n]+)>?/i)[1].trim();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.goto(`${TARGET_HOST}/Admin`, { timeout: 30000, waitUntil: 'domcontentloaded' });
    if (page.url().includes('auth.qchub.vn')) {
      await page.fill('#LoginInput_UserNameOrEmailAddress', u);
      await page.fill('#AuthLoginPassword', p);
      await page.click("button.auth-btn-primary[type='submit']");
      await page.waitForURL(url => url.href.includes('qc-sgddt-langson.qchub.vn'), { timeout: 20000 });
    }
    await page.goto(`${TARGET_HOST}/Admin/EducationTrainingPortal/TinTuc/Create`, { timeout: 20000, waitUntil: 'domcontentloaded' });
    
    const timestamp = Date.now();
    const testTitle = `QA-AUTOTEST Bài viết ${timestamp}`;
    console.log(`[*] Điền tiêu đề: ${testTitle}`);
    await page.fill('#title', testTitle);

    // Click Category dropdown toggle
    console.log('[*] Mở dropdown Chuyên mục...');
    await page.click('#etp-tintuc-chuyenmuc-dropdown .etp-chuyenmuc__toggle');
    await page.waitForTimeout(500);

    // Click first category checkbox
    console.log('[*] Chọn Chuyên mục đầu tiên...');
    await page.click('#etp-tintuc-chuyenmuc-dropdown input[type="checkbox"]');
    await page.waitForTimeout(500);

    // Close dropdown
    await page.click('#etp-tintuc-chuyenmuc-dropdown .etp-chuyenmuc__toggle');
    await page.waitForTimeout(300);

    // Fill content
    console.log('[*] Điền nội dung bài viết...');
    await page.evaluate(() => {
      const ta = document.getElementById('EtpTinTucBodyPart_NoiDung_Html');
      if (ta) ta.value = '<p>Nội dung bài viết kiểm thử tự động được seed thành công vào hệ thống Cổng thông tin Giáo dục Lạng Sơn Demo.</p>';
      
      const summary = document.getElementById('EtpArticleBodyPart_Summary_Html');
      if (summary) summary.value = '<p>Tóm tắt bài viết kiểm thử tự động.</p>';
    });

    // Also fill the Trumbowyg editor UI elements
    const editors = await page.$$('.trumbowyg-editor');
    for (const ed of editors) {
      await ed.fill('Nội dung kiểm thử tự động QA Framework');
    }

    const evidenceDir = path.join(ROOT_DIR, 'projects/Portal/reports/evidence/real_run');
    if (!fs.existsSync(evidenceDir)) fs.mkdirSync(evidenceDir, { recursive: true });
    await page.screenshot({ path: path.join(evidenceDir, '01_form_ready_to_submit.png') });

    // Submit
    console.log('[*] Bấm submit Tạo tin...');
    await page.click('button[type="submit"].btn-primary');
    await page.waitForTimeout(4000);

    console.log('[*] URL sau khi submit:', page.url());

    // Check alerts
    const alerts = await page.$$eval('.alert, .toast', els => els.map(e => e.textContent.trim()).filter(Boolean));
    console.log('[*] Alerts sau khi submit:', alerts);

    // Mở trang danh sách tin tức
    await page.goto(`${TARGET_HOST}/Admin/EducationTrainingPortal/TinTuc`, { timeout: 20000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    const content = await page.content();
    const hasItem = content.includes(testTitle);
    console.log(`[✓] Xác thực tìm thấy bài viết trên danh sách: ${hasItem ? 'THÀNH CÔNG (PASS)' : 'KHÔNG THẤY'}`);

    await page.screenshot({ path: path.join(evidenceDir, '02_real_article_verified_on_list.png') });

    return { success: hasItem, title: testTitle };
  } finally {
    await browser.close();
  }
}

testSubmitSuccess();
