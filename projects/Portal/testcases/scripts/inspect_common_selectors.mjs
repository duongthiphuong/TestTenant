import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

const TARGET_HOST = 'https://qc-sgddt-langson.qchub.vn';

async function inspectCommonSelectors() {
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

    const testPages = [
      '/Admin/EducationTrainingPortal/TinTuc',
      '/Admin/EducationTrainingPortal/Document',
      '/Admin/EducationTrainingPortal/Gallery',
      '/Admin/EducationTrainingPortal/Schedule/AcademicYears',
      '/Admin/Users/Index'
    ];

    for (const urlPath of testPages) {
      console.log(`\n=== Checking ${urlPath} ===`);
      await page.goto(`${TARGET_HOST}${urlPath}`, { timeout: 20000, waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1000);

      const searchInput = await page.$('input[type="search"], input[name*="search" i], input[name*="keyword" i], input[placeholder*="Tìm" i]');
      console.log('Search input found:', Boolean(searchInput));

      const addBtn = await page.$('a[href*="/Create"], button:has-text("Thêm"), a:has-text("Thêm")');
      console.log('Add button found:', Boolean(addBtn), addBtn ? await addBtn.textContent() : '');

      const tableRows = await page.$$eval('table tbody tr', els => els.length).catch(() => 0);
      console.log('Table rows:', tableRows);

      const exportBtn = await page.$('a[href*="Export" i], button:has-text("Xuất"), a:has-text("Xuất")');
      console.log('Export button found:', Boolean(exportBtn));

      const sortHeaders = await page.$$eval('th a, th.sorting, th[data-sort]', els => els.length).catch(() => 0);
      console.log('Sort headers:', sortHeaders);

      const bulkCheckbox = await page.$('input[type="checkbox"][id*="check-all" i], thead input[type="checkbox"], input.select-all');
      console.log('Bulk checkbox found:', Boolean(bulkCheckbox));
    }
  } finally {
    await browser.close();
  }
}

inspectCommonSelectors();
