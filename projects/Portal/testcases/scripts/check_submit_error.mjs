import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

async function checkSubmitError() {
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
    
    // Fill title
    await page.fill('#title', 'QA-AUTOTEST Title Test');

    // Check category: how is category checkbox sent?
    await page.evaluate(() => {
      // Find the first checkbox for category
      const cbs = document.querySelectorAll('input[type="checkbox"][id*="ChuyenMucTermIds_"]');
      if (cbs.length > 0) {
        cbs[0].checked = true;
        // Check if it has a name attribute:
        console.log('cb name:', cbs[0].name, 'value:', cbs[0].value);
        if (!cbs[0].name) cbs[0].name = 'ChuyenMucTermIds';
      }
    });

    // Fill editor
    const editor = await page.$('.trumbowyg-editor');
    if (editor) await editor.fill('Nội dung bài viết test.');

    // Click submit
    await page.click('button[type="submit"].btn-primary');
    await page.waitForTimeout(3000);

    console.log('Current URL after submit:', page.url());
    
    // Check valmsg-for
    const valmsgs = await page.$$eval('span[data-valmsg-for]', els => els.map(e => ({
      for: e.getAttribute('data-valmsg-for'),
      text: e.textContent.trim(),
      html: e.innerHTML
    })));
    console.log('valmsg-for:', valmsgs);

    // Check alert or notification messages
    const alerts = await page.$$eval('.alert, .toast, .notification, .message', els => els.map(e => e.textContent.trim()));
    console.log('Alerts on page:', alerts);

    // Check all form inputs names
    const allInputs = await page.$$eval('form input, form select, form textarea', els => els.map(e => ({
      name: e.name,
      id: e.id,
      value: e.value,
      type: e.type,
      required: e.required
    })));
    console.log('All form inputs count:', allInputs.length);
    console.log('Required inputs:', allInputs.filter(i => i.required));

  } finally {
    await browser.close();
  }
}

checkSubmitError();
