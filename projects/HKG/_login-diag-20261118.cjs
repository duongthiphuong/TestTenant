const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
(async () => {
  const OUT = path.join(__dirname, 'results', '_login-diag-20261118');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const page = await (await browser.newContext({ locale: 'vi-VN' })).newPage();
  for (const base of ['https://hopkhonggiay.ddns.net', 'https://imeeting.ddns.net']) {
    const tag = base.replace(/^https?:\/\//, '').replace(/\./g, '_');
    try {
      const r = await page.goto(base + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(3000);
      const info = await page.evaluate(() => ({
        url: location.href,
        title: document.title,
        inputs: [...document.querySelectorAll('input')].map((i) => ({
          name: i.name, type: i.type, id: i.id, ph: i.placeholder,
          visible: !!(i.offsetParent || i.getClientRects().length),
        })),
        buttons: [...document.querySelectorAll('button,a')].slice(0, 40).map((b) => (b.innerText || '').trim()).filter(Boolean),
        body: (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 2000),
        tenantLink: !!document.querySelector('#AbpTenantSwitchLink'),
        html: document.documentElement.outerHTML.slice(0, 2500),
      }));
      fs.writeFileSync(path.join(OUT, tag + '.json'), JSON.stringify({ http: r && r.status(), ...info }, null, 2));
      await page.screenshot({ path: path.join(OUT, tag + '.png'), fullPage: true });
      console.log(base, r && r.status(), info.url, 'inputs', info.inputs.length, 'tenant', info.tenantLink, 'title', info.title);
    } catch (e) {
      console.log(base, 'ERR', e.message);
      fs.writeFileSync(path.join(OUT, tag + '-err.txt'), e.stack || e.message);
    }
  }
  await browser.close();
  console.log('OUT', OUT);
})().catch((e) => { console.error(e); process.exit(1); });
