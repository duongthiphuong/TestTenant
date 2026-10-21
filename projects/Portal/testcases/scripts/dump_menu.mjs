import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

async function dumpMenu() {
  const accountText = fs.readFileSync(path.join(ROOT_DIR, 'projects/Portal/account.md'), 'utf8');
  const userMatch = accountText.match(/Username:\s*([^\r\n]+)/i);
  const passMatch = accountText.match(/Password:\s*<?([^>\r\n]+)>?/i);
  const username = userMatch[1].trim();
  const password = passMatch[1].trim();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto('https://qc-sgddt-langson.qchub.vn/Admin', { timeout: 20000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    if (page.url().includes('auth.qchub.vn')) {
      await page.fill('#LoginInput_UserNameOrEmailAddress', username);
      await page.fill('#AuthLoginPassword', password);
      await page.click("button.auth-btn-primary[type='submit']");
      await page.waitForURL(u => u.href.includes('qc-sgddt-langson.qchub.vn'), { timeout: 15000 });
      await page.waitForTimeout(1000);
    }

    const links = await page.$$eval('#left-nav a[href], aside a[href], .sidebar a[href]', els => els.map(a => ({
      text: a.textContent.trim().replace(/\s+/g, ' '),
      href: a.getAttribute('href')
    })));

    fs.writeFileSync(path.join(ROOT_DIR, 'projects/Portal/testcases/scripts/qc_admin_menu.json'), JSON.stringify(links, null, 2), 'utf8');
    console.log(`[✓] Dumped ${links.length} admin menu links to qc_admin_menu.json`);
    console.log(links.slice(0, 20));
  } finally {
    await browser.close();
  }
}

dumpMenu();
