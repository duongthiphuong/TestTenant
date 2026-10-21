import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

async function inspectCategoryComponent() {
  const accountText = fs.readFileSync(path.join(ROOT_DIR, 'projects/Portal/account.md'), 'utf8');
  const u = accountText.match(/Username:\s*([^\r\n]+)/i)[1].trim();
  const p = accountText.match(/Password:\s*<?([^>\r\n]+)>?/i)[1].trim();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.goto('https://qc-sgddt-langson.qchub.vn/Admin', { timeout: 30000, waitUntil: 'domcontentloaded' });
    if (page.url().includes('auth.qchub.vn')) {
      await page.fill('#LoginInput_UserNameOrEmailAddress', u);
      await page.fill('#AuthLoginPassword', p);
      await page.click("button.auth-btn-primary[type='submit']");
      await page.waitForURL(url => url.href.includes('qc-sgddt-langson.qchub.vn'), { timeout: 20000 });
    }
    await page.goto('https://qc-sgddt-langson.qchub.vn/Admin/EducationTrainingPortal/TinTuc/Create', { timeout: 20000, waitUntil: 'domcontentloaded' });
    
    // Check what happens when user clicks dropdown toggle
    console.log('[*] Clicking dropdown toggle...');
    await page.click('#etp-tintuc-chuyenmuc-dropdown .etp-chuyenmuc__toggle');
    await page.waitForTimeout(2000);

    // Check inner HTML of #etp-tintuc-chuyenmuc-dropdown
    const html = await page.$eval('#etp-tintuc-chuyenmuc-dropdown', el => el.innerHTML);
    console.log('[*] Dropdown inner HTML after click:', html.substring(0, 1000));

    // Try selecting an item if rendered
    const item = await page.$('#etp-tintuc-chuyenmuc-dropdown input[type="checkbox"], #etp-tintuc-chuyenmuc-dropdown .dropdown-item');
    console.log('[*] Found item in dropdown:', Boolean(item));
    if (item) {
      await item.click();
      await page.waitForTimeout(500);
      const selectedInputs = await page.$$eval('#etp-tintuc-chuyenmuc-dropdown input[type="hidden"]', els => els.map(e => ({ name: e.name, value: e.value })));
      console.log('[*] Hidden inputs after item click:', selectedInputs);
    }
  } finally {
    await browser.close();
  }
}

inspectCategoryComponent();
