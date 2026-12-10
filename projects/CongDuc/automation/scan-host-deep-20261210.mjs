import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '../../../node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_JSON = path.resolve(__dirname, '../Docs/scan-host-deep-20261210.json');

const HOST_PAGES = [
  { key: 'Dashboard', path: '/Admin' },
  { key: 'TenantRegistry', path: '/Admin/TenantRegistry' },
  { key: 'TenantOrganizations', path: '/Admin/TenantRegistry/Organizations' },
  { key: 'TenantTypes', path: '/Admin/TenantRegistry/Types' },
  { key: 'Tenants', path: '/Admin/Tenants' },
  { key: 'ThongBaoHeThong', path: '/Admin/ThongBaoHeThong' },
  { key: 'DevicesInventory', path: '/Admin/Devices' },
  { key: 'DevicesFirmware', path: '/Admin/Devices/Firmware' },
  { key: 'DevicesCommands', path: '/Admin/Devices/Commands' },
  { key: 'DevicesSpeechQueue', path: '/Admin/Devices/SpeechQueue' },
  { key: 'Features', path: '/Admin/Features' },
  { key: 'Recipes', path: '/Admin/Recipes' },
  { key: 'SecurityHeaders', path: '/Admin/Settings/SecurityHeaders' },
  { key: 'UserLoginSettings', path: '/Admin/Settings/userLogin' },
  { key: 'Users', path: '/Admin/Users/Index' },
  { key: 'Roles', path: '/Admin/Roles/Index' }
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // Login
  await page.goto('https://congduclangson.ddns.net/admin', { waitUntil: 'networkidle', timeout: 30000 });
  if (page.url().toLowerCase().includes('login')) {
    await page.locator('input[name*="UserName"], input[type="text"]').first().fill('admin');
    await page.locator('input[type="password"]').first().fill(process.env.HOST_ADMIN_PASS || '');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle', timeout: 30000 }).catch(() => {}),
      page.locator('button[type="submit"], input[type="submit"]').first().click()
    ]);
  }

  const results = [];
  for (const item of HOST_PAGES) {
    const url = `https://congduclangson.ddns.net${item.path}`;
    try {
      const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
      const status = resp ? resp.status() : 0;
      const info = await page.evaluate(() => {
        const clean = s => (s || '').replace(/\s+/g, ' ').trim();
        const root = document.querySelector('#ta-content, .ta-content, .content-wrapper, main') || document.body;
        const buttons = [...root.querySelectorAll('a.btn, button.btn, button[type="submit"], button:not([aria-label="Mở menu"])')].map(b => clean(b.innerText)).filter(Boolean).slice(0, 25);
        const headings = [...root.querySelectorAll('h1, h2, h3, h4, .page-title, .card-title')].map(h => clean(h.innerText)).filter(Boolean).slice(0, 12);
        const inputs = [...root.querySelectorAll('input:not([type="hidden"]), select, textarea')].map(i => ({
          type: i.type || i.tagName.toLowerCase(),
          name: i.name || i.id || '',
          placeholder: i.placeholder || ''
        })).slice(0, 20);
        const tableHeaders = [...root.querySelectorAll('table thead th')].map(th => clean(th.innerText)).filter(Boolean).slice(0, 20);
        const rowCount = root.querySelectorAll('table tbody tr').length;
        const tabs = [...root.querySelectorAll('.nav-tabs a, .nav-tabs button, .nav-pills a, .nav-pills button')].map(t => clean(t.innerText)).filter(Boolean);
        return { title: document.title, headings, buttons, inputs, tableHeaders, rowCount, tabs };
      });
      results.push({ ...item, status, ...info });
      console.log(`[${status}] ${item.key} (${item.path}) — rows: ${info.rowCount} | btns: ${info.buttons.slice(0, 4).join(', ')}`);
    } catch (err) {
      results.push({ ...item, error: String(err.message || err) });
      console.log(`[ERR] ${item.key}: ${err.message}`);
    }
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify({ scannedAt: new Date().toISOString(), pages: results }, null, 2), 'utf8');
  console.log('Saved:', OUT_JSON);
  await browser.close();
})();
