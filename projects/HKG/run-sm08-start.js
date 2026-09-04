/**
 * SM_08 — từ lịch: Chi tiết / Quản trị → tìm Bắt đầu phiên họp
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
const MEETING = 'QA_QC2';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `sm08-start-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAlias(alias) {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`' + alias + '`'))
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
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fscheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]'),
  ]);
  await page.waitForTimeout(1200);
}

async function visibleTexts(page) {
  return page.locator('button, a.btn, .btn, a').evaluateAll((els) =>
    els
      .filter((e) => e.offsetParent !== null)
      .map((e) => (e.innerText || e.getAttribute('title') || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 50)
  );
}

(async () => {
  const report = { time: new Date().toISOString(), steps: [] };
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, loadAlias('chu_tri'));

  await page.goto(BASE + '/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  // Click event QA_QC2 on calendar
  await page.locator(`text=${MEETING}`).first().click({ timeout: 15000 });
  await page.waitForTimeout(1500);
  report.steps.push({ step: 'popup', shot: await shot(page, '01-popup'), texts: await visibleTexts(page) });

  // Chi tiết
  await page.locator('button, a').filter({ hasText: /^\s*Chi tiết\s*$/i }).first().click();
  await page.waitForTimeout(2500);
  report.steps.push({
    step: 'chi-tiet',
    url: page.url(),
    shot: await shot(page, '02-chitiet'),
    texts: await visibleTexts(page),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 900),
  });

  // Xác nhận if present
  const xacNhan = page.locator('button').filter({ hasText: /Xác nhận tham gia|Xác nhận tham dự/i });
  if ((await xacNhan.count()) > 0 && (await xacNhan.first().isVisible().catch(() => false))) {
    await xacNhan.first().click();
    await page.waitForTimeout(2000);
    report.steps.push({ step: 'xac-nhan', shot: await shot(page, '03-xacnhan'), texts: await visibleTexts(page) });
  }

  // Look for Bắt đầu anywhere
  let start = page.locator('button, a').filter({ hasText: /Bắt đầu phiên|Bắt đầu cuộc họp/i });
  report.startCountOnChiTiet = await start.count();

  // Back to scheduler → Quản trị
  await page.goto(BASE + '/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.locator(`text=${MEETING}`).first().click({ timeout: 10000 });
  await page.waitForTimeout(1000);
  await page.locator('button, a').filter({ hasText: /^\s*Quản trị\s*$/i }).first().click();
  await page.waitForTimeout(3000);
  report.steps.push({
    step: 'quan-tri',
    url: page.url(),
    shot: await shot(page, '04-quantri'),
    texts: await visibleTexts(page),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1000),
  });

  start = page.locator('button, a').filter({ hasText: /Bắt đầu phiên|Bắt đầu cuộc họp|Bắt đầu$/i });
  report.startCountOnQuanTri = await start.count();
  for (let i = 0; i < (await start.count()); i++) {
    const b = start.nth(i);
    if (await b.isVisible().catch(() => false)) {
      const t = (await b.innerText()).trim();
      await b.click();
      await page.waitForTimeout(1500);
      const conf = page.locator('button').filter({ hasText: /Đồng ý|Xác nhận/i });
      if ((await conf.count()) > 0) await conf.first().click().catch(() => null);
      await page.waitForTimeout(2500);
      report.steps.push({
        step: 'clicked-start',
        text: t,
        shot: await shot(page, '05-after-start'),
        body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700),
      });
      break;
    }
  }

  // Also try home → open → scan all text for Bắt đầu
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await page.locator(`text=${MEETING}`).first().click();
  await page.waitForTimeout(2500);
  const all = await page.locator('body').innerText();
  report.homeOpenHasBatDau = /Bắt đầu/i.test(all);
  report.steps.push({
    step: 'home-open',
    url: page.url(),
    shot: await shot(page, '06-home-open'),
    texts: await visibleTexts(page),
    hasBatDau: report.homeOpenHasBatDau,
    statusMatch: (all.match(/Công bố|Đang diễn ra|Chờ duyệt|Bản nháp|Đã công bố/g) || []).slice(0, 10),
  });

  const final = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  report.verdict = {
    dangDienRa: /Đang diễn ra/i.test(final),
    foundStartControl: report.startCountOnChiTiet > 0 || report.startCountOnQuanTri > 0 || report.homeOpenHasBatDau,
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ out: OUT, verdict: report.verdict, startCounts: { chiTiet: report.startCountOnChiTiet, quanTri: report.startCountOnQuanTri, home: report.homeOpenHasBatDau }, lastTexts: report.steps.map(s => ({ step: s.step, texts: (s.texts||[]).slice(0,12), url: s.url })) }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
