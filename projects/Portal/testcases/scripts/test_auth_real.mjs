import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

async function testAuth() {
  const accountText = fs.readFileSync(path.join(ROOT_DIR, 'projects/Portal/account.md'), 'utf8');
  const userMatch = accountText.match(/Username:\s*([^\r\n]+)/i);
  const passMatch = accountText.match(/Password:\s*<?([^>\r\n]+)>?/i);

  const username = userMatch ? userMatch[1].trim() : 'quantri';
  const password = passMatch ? passMatch[1].trim() : '';

  console.log(`[*] Testing login with user: ${username} on https://qc-sgddt-langson.qchub.vn/Admin...`);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto('https://qc-sgddt-langson.qchub.vn/Admin', { timeout: 20000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    if (page.url().includes('auth.qchub.vn')) {
      console.log('[*] On Auth page, filling credentials...');
      await page.fill('#LoginInput_UserNameOrEmailAddress', username);
      await page.fill('#AuthLoginPassword', password);
      await page.click("button.auth-btn-primary[type='submit']");
      
      await page.waitForURL(u => u.href.includes('qc-sgddt-langson.qchub.vn'), { timeout: 15000 });
      await page.waitForTimeout(1000);
    }

    console.log('[*] Final URL after login:', page.url());
    console.log('[*] Page title:', await page.title());

    // Check admin sidebar or menu items
    const menuItems = await page.$$eval('#left-nav a, aside a, .etp-sidebar a, .admin-menu a, .sidebar a', els => els.map(e => e.textContent.trim()).filter(Boolean));
    console.log('[*] Menu items count:', menuItems.length);
    console.log('[*] First 10 menu items:', menuItems.slice(0, 10));

    // Take screenshot of admin dashboard
    const evidenceDir = path.join(ROOT_DIR, 'projects/Portal/reports/evidence');
    if (!fs.existsSync(evidenceDir)) fs.mkdirSync(evidenceDir, { recursive: true });
    await page.screenshot({ path: path.join(evidenceDir, '01_login_success.png') });
    console.log('[✓] Login screenshot saved to reports/evidence/01_login_success.png');

    return true;
  } catch (err) {
    console.error('[X] Auth error:', err.message);
    return false;
  } finally {
    await browser.close();
  }
}

testAuth();
