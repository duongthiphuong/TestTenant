/**
 * Click «Tham gia phiên họp» rồi tìm Bắt đầu / Điểm danh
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
const OUT = path.join(__dirname, 'results', `sm08-join-${STAMP}`);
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

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2F', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]'),
  ]);
  await page.waitForTimeout(1200);
}

async function clickText(page, re) {
  const loc = page.locator('button, a').filter({ hasText: re });
  for (let i = 0; i < (await loc.count()); i++) {
    const b = loc.nth(i);
    if (await b.isVisible().catch(() => false)) {
      const t = (await b.innerText()).trim();
      await b.click();
      return t;
    }
  }
  return null;
}

(async () => {
  const report = { fingerprint: { url: BASE, meeting: MEETING, time: new Date().toISOString() }, results: [], steps: [] };
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  await login(page, loadAlias('chu_tri'));
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.locator(`text=${MEETING}`).first().click();
  await page.waitForTimeout(3000);
  // wait for spinner to finish
  await page.locator('button:has-text("Tham gia phiên họp")').first().waitFor({ state: 'visible', timeout: 20000 }).catch(() => null);
  report.steps.push({ step: 'detail', shot: await shot(page, '01-detail'), url: page.url() });

  const joined = await clickText(page, /Tham gia phiên họp/i);
  await page.waitForTimeout(4000);
  report.steps.push({
    step: 'after-join',
    clicked: joined,
    url: page.url(),
    shot: await shot(page, '02-after-join'),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1200),
  });

  // List buttons
  const btns = await page.locator('button, a.btn, .btn').evaluateAll((els) =>
    els
      .filter((e) => e.offsetParent !== null)
      .map((e) => (e.innerText || e.title || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 60)
  );
  report.steps.push({ step: 'buttons-in-room', btns });

  let start = await clickText(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp|Bắt đầu phiên|Bắt đầu$/i);
  if (start) {
    await page.waitForTimeout(1000);
    await clickText(page, /Đồng ý|Xác nhận/i);
    await page.waitForTimeout(3000);
  }
  report.steps.push({
    step: 'after-start',
    start,
    shot: await shot(page, '03-after-start'),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 900),
  });

  const body = await page.locator('body').innerText();
  const dangDienRa = /Đang diễn ra/i.test(body);
  report.results.push({
    id: 'HKG_SM_08',
    status: dangDienRa ? 'PASS' : start ? 'FAIL' : joined ? 'BLOCKED' : 'BLOCKED',
    account: 'chu_tri',
    note: dangDienRa
      ? 'Đang diễn ra sau Tham gia/Bắt đầu'
      : start
        ? 'Đã Bắt đầu nhưng chưa thấy Đang diễn ra'
        : joined
          ? `Đã «${joined}» — trong phòng chưa thấy nút Bắt đầu. Buttons: ${btns.slice(0, 20).join(' | ')}`
          : 'Không click được Tham gia phiên họp',
    evidence: report.steps.filter((s) => s.shot).map((s) => s.shot),
    url: page.url(),
  });

  // SM_09
  if (dangDienRa || /Điểm danh/i.test(body)) {
    await clickText(page, /Điểm danh/i);
    await page.waitForTimeout(1500);
    const before = await shot(page, '04-dd');
    const present = await clickText(page, /Có mặt|Xác nhận có mặt/i);
    await page.waitForTimeout(1500);
    report.results.push({
      id: 'HKG_SM_09',
      status: present || /Có mặt|Đã điểm danh/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED',
      note: present || 'Opened điểm danh',
      evidence: [before, await shot(page, '05-dd-after')],
    });
  } else {
    report.results.push({ id: 'HKG_SM_09', status: 'BLOCKED', reason: 'Chưa Đang diễn ra' });
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    report.results.map((r) => `- **${r.id}** ${r.status} — ${r.note || r.reason}`).join('\n') + '\n',
    'utf8'
  );
  console.log(JSON.stringify({ out: OUT, results: report.results, btns: btns.slice(0, 25) }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
