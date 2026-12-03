'use strict';
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');
const { chromium } = createRequire(path.join(__dirname, '../../automation/playwright/package.json'))('playwright');
const ROOT = path.join(__dirname, '../..');
const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
const m = raw.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/);
if (!m) throw new Error('no admin pass');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(BASE + '/Account/Login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first().fill('admin');
  await page.locator('#LoginInput_Password, input[name="LoginInput.Password"]').first().fill(m[1]);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}),
    page.locator('button[type=submit], .btn-primary').first().click(),
  ]);
  await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3000);
  const fields = await page.evaluate(() => {
    const rows = [];
    const seen = new Set();
    document.querySelectorAll('label, .e-float-text, .e-label').forEach((lab, i) => {
      const t = (lab.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > 90) return;
      const forId = lab.getAttribute('for');
      let el = forId ? document.getElementById(forId) : null;
      if (!el) el = lab.closest('.form-group, .mb-3, .col, .e-float-input, div')?.querySelector('input,select,textarea');
      const id = el?.id || forId || '';
      const key = id || t;
      if (seen.has(key)) return;
      seen.add(key);
      const star = /\*/.test(t) || !!(el && el.required) || /\*/.test(lab.closest('.form-group, .mb-3, .col')?.innerHTML?.slice(0, 350) || '');
      rows.push({
        i,
        label: t,
        id,
        tag: el ? el.tagName.toLowerCase() : '',
        type: el?.type || '',
        multi: !!el?.multiple,
        requiredGuess: star,
      });
    });
    return rows;
  });
  const out = path.join(__dirname, 'output/_v8-form-inventory.json');
  fs.writeFileSync(out, JSON.stringify({ url: page.url(), fields }, null, 2));
  await page.screenshot({ path: path.join(__dirname, 'output/_v8-form-inventory.png'), fullPage: true });
  console.log('fields', fields.length, 'url', page.url());
  fields.forEach((f) => console.log((f.requiredGuess ? '*' : ' '), f.label.slice(0, 50), '|', f.id || '-', '|', f.tag));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
