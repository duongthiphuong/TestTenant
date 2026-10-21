import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

async function inspectFields() {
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
    
    const resp = await page.goto('https://qc-sgddt-langson.qchub.vn/Admin/EducationTrainingPortal/TinTuc/ChuyenMucOptions');
    console.log('ChuyenMucOptions status:', resp.status());
    const text = await resp.text();
    console.log('ChuyenMucOptions response:', text.substring(0, 400));

  } finally {
    await browser.close();
  }
}

inspectFields();
