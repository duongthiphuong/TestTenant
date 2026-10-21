import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

async function probeTinTucCreate() {
  const accountText = fs.readFileSync(path.join(ROOT_DIR, 'projects/Portal/account.md'), 'utf8');
  const userMatch = accountText.match(/Username:\s*([^\r\n]+)/i);
  const passMatch = accountText.match(/Password:\s*<?([^>\r\n]+)>?/i);
  const username = userMatch[1].trim();
  const password = passMatch[1].trim();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log('[*] Logging in...');
    await page.goto('https://qc-sgddt-langson.qchub.vn/Admin', { timeout: 20000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    if (page.url().includes('auth.qchub.vn')) {
      await page.fill('#LoginInput_UserNameOrEmailAddress', username);
      await page.fill('#AuthLoginPassword', password);
      await page.click("button.auth-btn-primary[type='submit']");
      await page.waitForURL(u => u.href.includes('qc-sgddt-langson.qchub.vn'), { timeout: 15000 });
      await page.waitForTimeout(1000);
    }

    console.log('[*] Navigating to Tin Tuc...');
    await page.goto('https://qc-sgddt-langson.qchub.vn/Admin/EducationTrainingPortal/TinTuc', { timeout: 15000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    console.log('[*] Tin Tuc URL:', page.url());
    const addBtn = await page.$('a[href*="/Create"], a.btn-primary, button.btn-primary');
    if (addBtn) {
      console.log('[*] Add button text:', await addBtn.textContent(), 'href:', await addBtn.getAttribute('href'));
      await addBtn.click();
      await page.waitForTimeout(2000);
      console.log('[*] Create page URL:', page.url());
      console.log('[*] Create page title:', await page.title());

      // Dump inputs on Create page
      const inputs = await page.$$eval('input, textarea, select', els => els.map(e => ({
        id: e.id,
        name: e.name,
        type: e.type || e.tagName,
        placeholder: e.placeholder || ''
      })).slice(0, 15));
      console.log('[*] Create form fields:', inputs);

      // Dump buttons
      const buttons = await page.$$eval('button, input[type="submit"]', els => els.map(b => ({
        text: b.textContent.trim() || b.value,
        type: b.type,
        class: b.className
      })));
      console.log('[*] Create form buttons:', buttons);
    }
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await browser.close();
  }
}

probeTinTucCreate();
