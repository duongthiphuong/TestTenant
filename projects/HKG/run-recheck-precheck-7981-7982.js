/**
 * verify-bug Phase 0/1 — chỉ ĐỌC, không sửa dữ liệu.
 *  · Ghi trạng thái hiện tại của QA_QC2 + các phiên QA-AUTOTEST (điều kiện tiền đề SM_08 / L-01)
 *  · Chứng nhân: HKG_SM_04 (thanh_vien thấy QA_QC2 ở trang chủ), HKG_SM_105 (admin mở /meetings)
 *  · Dấu vân tay môi trường (E-02)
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
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `recheck-7981-7982-precheck-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAlias(alias) {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`' + alias + '`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { alias, user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc, ret = '%2F') {
  await page.goto(BASE + '/Account/Login?ReturnUrl=' + ret, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]'),
  ]);
  await page.waitForTimeout(1500);
}

async function listMeetings(page, term) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.locator('#txt-search').first().fill(term);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2500);
  return page
    .locator('.e-gridcontent .e-row')
    .evaluateAll((rows) => rows.map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString() }, witnesses: [], meetings: {} };

  // admin_A — HKG_SM_105 + trạng thái phiên
  {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const versionResp = [];
    page.on('response', (r) => {
      const h = r.headers();
      if (r.url().startsWith(BASE) && (h['x-app-version'] || h['x-version'])) versionResp.push(h['x-app-version'] || h['x-version']);
    });
    await login(page, loadAlias('admin_A'), '%2Fmeetings');
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
    const okGrid = (await page.locator('.e-gridcontent').count()) > 0;
    report.witnesses.push({
      id: 'HKG_SM_105',
      account: 'admin_A',
      status: okGrid && page.url().includes('/meetings') ? 'PASS' : 'FAIL',
      url: page.url(),
      evidence: [await shot(page, 'W-SM105-meetings')],
    });
    report.meetings.QA_QC2 = await listMeetings(page, 'QA_QC2');
    await shot(page, 'M-QA_QC2');
    report.meetings.QA_AUTOTEST = await listMeetings(page, 'QA-AUTOTEST');
    await shot(page, 'M-QA-AUTOTEST');
    report.fingerprint.versionHeader = versionResp[0] || 'không lộ qua header';
    await ctx.close();
  }

  // thanh_vien — HKG_SM_04
  {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await login(page, loadAlias('thanh_vien'));
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    const seen = (await page.locator('text=QA_QC2').count()) > 0;
    report.witnesses.push({
      id: 'HKG_SM_04',
      account: 'thanh_vien',
      status: seen ? 'PASS' : 'FAIL',
      evidence: [await shot(page, 'W-SM04-home')],
    });
    await ctx.close();
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ out: OUT, ...report }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
