import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

async function inspectValidation() {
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
    
    const fields = await page.$$eval('label', els => els.map(l => {
      const p = l.parentElement;
      const inp = p ? p.querySelector('input, select, textarea') : null;
      return {
        label: l.textContent.trim(),
        for: l.getAttribute('for'),
        inputName: inp ? inp.name : null,
        inputId: inp ? inp.id : null,
        inputType: inp ? inp.type : null,
        value: inp ? inp.value : null
      };
    }));
    console.log('Target labels and inputs:', fields.filter(f => f.label.includes('Authority') || f.label.includes('Client') || f.label.includes('Trạng thái') || f.label.includes('Chuyên mục')));

    // Try submit empty to see validation messages
    await page.click('button[type="submit"].btn-primary');
    await page.waitForTimeout(2000);

    const errors = await page.$$eval('.field-validation-error, .text-danger, .alert-danger, .validation-summary-errors li', els => els.map(e => e.textContent.trim()).filter(Boolean));
    console.log('Validation errors on empty submit:', errors);

    // Check action and form attributes
    const formAttrs = await page.$eval('form[action*="TinTuc"]', f => ({
      action: f.getAttribute('action'),
      method: f.getAttribute('method'),
      enctype: f.getAttribute('enctype')
    })).catch(() => 'no form found');
    console.log('Form attrs:', formAttrs);

  } finally {
    await browser.close();
  }
}

inspectValidation();
