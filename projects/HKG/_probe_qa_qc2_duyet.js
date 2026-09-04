/**
 * Probe 2 — click icon Quản trị trên dòng QA_QC2 + thử Công bố trên modal
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const MEETING_NAME = 'QA_QC2';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-qa-qc2-duyet-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAdmin() {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`admin_A`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]'),
  ]);
  await page.waitForTimeout(1500);
}

(async () => {
  const report = { time: new Date().toISOString(), steps: [] };
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, loadAdmin());

  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const search = page.locator('#txt-search').first();
  await search.fill(MEETING_NAME);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);

  const row = page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING_NAME }).first();
  await row.waitFor({ state: 'visible', timeout: 10000 });

  // Dump action button titles
  const actions = await row.locator('button, a').evaluateAll((els) =>
    els.map((e) => ({
      tag: e.tagName,
      title: e.getAttribute('title'),
      class: (e.className || '').toString().slice(0, 80),
      text: (e.innerText || '').trim().slice(0, 40),
    }))
  );
  report.rowActions = actions;
  report.steps.push({ step: 'row-actions', actions, shot: await shot(page, '01-row') });

  // Click first action that looks like Quản trị / gear
  const adminBtn = row
    .locator('button[title*="Quản trị"], button[title*="quan trị" i], a[title*="Quản trị"], button[title*="Administration"]')
    .first();
  let clicked = false;
  if ((await adminBtn.count()) > 0) {
    await adminBtn.click();
    clicked = true;
    report.clicked = 'title=Quản trị';
  } else {
    // Often first icon is admin - click first button in action cell
    const first = row.locator('button').first();
    const t = await first.getAttribute('title');
    await first.click();
    clicked = true;
    report.clicked = `first-button title=${t}`;
  }
  await page.waitForTimeout(2500);
  const afterAdmin = {
    url: page.url(),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1000),
    shot: await shot(page, '02-after-quantri'),
    modals: await page.locator('.modal.show, .modal-dialog, .e-dialog').count(),
  };
  report.steps.push({ step: 'after-quantri-click', ...afterAdmin });

  // Also open edit and click Công bố (approve path on modal)
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await search.fill(MEETING_NAME);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  const row2 = page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING_NAME }).first();
  await row2.locator('button[title="Chỉnh sửa"], button[title*="Sửa"]').first().click();
  await page.waitForTimeout(2000);
  report.steps.push({ step: 'edit-open', shot: await shot(page, '03-edit'), statusText: (await page.locator('body').innerText()).match(/Chờ duyệt|Công bố|Bản nháp/)?.[0] });

  const congBo = page.locator('.modal-dialog button, .modal.show button').filter({ hasText: /^\s*Công bố\s*$/i }).first();
  if ((await congBo.count()) > 0) {
    await congBo.click();
    await page.waitForTimeout(1500);
    // confirm?
    const confirm = page.locator('button').filter({ hasText: /Đồng ý|Xác nhận|OK|Công bố/i });
    for (let i = 0; i < (await confirm.count()); i++) {
      const b = confirm.nth(i);
      if (await b.isVisible().catch(() => false)) {
        const txt = await b.innerText();
        if (/Đồng ý|Xác nhận/i.test(txt)) {
          await b.click();
          await page.waitForTimeout(2000);
          break;
        }
      }
    }
    await page.waitForTimeout(2000);
    const toast = await page.locator('.toast, .e-toast, .alert, .swal2-popup, .toast-message, .e-toast-content').allInnerTexts().catch(() => []);
    report.steps.push({
      step: 'after-Cong-bo',
      url: page.url(),
      toast,
      body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 800),
      shot: await shot(page, '04-after-congbo'),
    });
  } else {
    report.steps.push({ step: 'no-Cong-bo-button', shot: await shot(page, '04-no-congbo') });
  }

  // Recheck list status
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await search.fill(MEETING_NAME);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  const row3 = page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING_NAME }).first();
  const rowText = (await row3.innerText()).replace(/\s+/g, ' ').trim();
  report.afterStatusRow = rowText;
  report.steps.push({ step: 'list-after', rowText, shot: await shot(page, '05-list-after') });

  // Home as chu_tri
  const chu = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`chu_tri`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => null);
  await page.waitForTimeout(500);
  await login(page, { user: chu[1].replace(/`/g, ''), pass: chu[2].replace(/`/g, '') });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  const homeBody = await page.locator('body').innerText();
  report.chu_tri_home = {
    hasQA_QC2: homeBody.includes('QA_QC2'),
    snippet: homeBody.replace(/\s+/g, ' ').slice(0, 600),
    shot: await shot(page, '06-home-chu_tri'),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
