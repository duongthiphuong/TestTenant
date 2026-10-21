import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

const TARGET_HOST = 'https://qc-sgddt-langson.qchub.vn';

async function testCreateArticle() {
  const accountText = fs.readFileSync(path.join(ROOT_DIR, 'projects/Portal/account.md'), 'utf8');
  const userMatch = accountText.match(/Username:\s*([^\r\n]+)/i);
  const passMatch = accountText.match(/Password:\s*<?([^>\r\n]+)>?/i);
  const username = userMatch[1].trim();
  const password = passMatch[1].trim();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log('[*] Logging in...');
    await page.goto(`${TARGET_HOST}/Admin`, { timeout: 30000, waitUntil: 'domcontentloaded' });
    if (page.url().includes('auth.qchub.vn')) {
      await page.fill('#LoginInput_UserNameOrEmailAddress', username);
      await page.fill('#AuthLoginPassword', password);
      await page.click("button.auth-btn-primary[type='submit']");
      await page.waitForURL(u => u.href.includes('qc-sgddt-langson.qchub.vn'), { timeout: 20000 });
    }

    console.log('[*] Navigating to Tin Tuc...');
    await page.goto(`${TARGET_HOST}/Admin/EducationTrainingPortal/TinTuc`, { timeout: 20000, waitUntil: 'domcontentloaded' });

    console.log('[*] Clicking Create...');
    await page.click('a[href*="/Create"]');
    await page.waitForURL(u => u.href.includes('/Create'), { timeout: 15000 });

    const title = `QA-AUTOTEST Bài viết thực tế ${Date.now()}`;
    console.log(`[*] Filling title: ${title}`);
    await page.fill('#title', title);

    // Click category toggle
    const toggle = await page.$('.etp-chuyenmuc__toggle');
    if (toggle) {
      await toggle.click();
      await page.waitForTimeout(500);
    }

    // Check category
    await page.evaluate(() => {
      const cb = document.querySelector('input[type="checkbox"][id*="ChuyenMucTermIds_"]');
      if (cb) {
        cb.checked = true;
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    // Fill rich editor
    const editor = await page.$('.trumbowyg-editor');
    if (editor) {
      await editor.fill('Đây là bài viết kiểm thử thực tế có seed dữ liệu trên hệ thống Cổng thông tin Giáo dục Lạng Sơn Demo.');
    }

    const evidenceDir = path.join(ROOT_DIR, 'projects/Portal/reports/evidence/real_run');
    if (!fs.existsSync(evidenceDir)) fs.mkdirSync(evidenceDir, { recursive: true });
    await page.screenshot({ path: path.join(evidenceDir, 'test_form_filled.png') });
    console.log('[✓] Screenshot form filled saved.');

    // Submit
    console.log('[*] Submitting...');
    await Promise.all([
      page.waitForNavigation({ timeout: 20000, waitUntil: 'domcontentloaded' }).catch(() => {}),
      page.click('button[type="submit"].btn-primary')
    ]);
    await page.waitForTimeout(2000);

    console.log('[*] URL after submit:', page.url());
    await page.screenshot({ path: path.join(evidenceDir, 'test_after_submit.png') });

    // Verify
    const content = await page.content();
    const created = content.includes(title);
    console.log(`[*] Verification: Created item visible on list = ${created}`);

    return created;
  } catch (err) {
    console.error('Test error:', err.message);
    return false;
  } finally {
    await browser.close();
  }
}

testCreateArticle();
