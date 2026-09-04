/**
 * SM_08/09 focused — sau khi quyền OK: Xác nhận tham gia → Bắt đầu phiên → Điểm danh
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
const OUT = path.join(__dirname, 'results', `sm08-09-${STAMP}`);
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

async function clickVisible(page, regex, opts = {}) {
  const loc = page.locator('button, a, .btn, [role="button"]').filter({ hasText: regex });
  const n = await loc.count();
  for (let i = 0; i < n; i++) {
    const b = loc.nth(i);
    if (await b.isVisible().catch(() => false)) {
      if (opts.enabledOnly && !(await b.isEnabled().catch(() => true))) continue;
      await b.click({ timeout: 8000 });
      return (await b.innerText()).trim();
    }
  }
  return null;
}

async function dumpButtons(page) {
  return page.locator('button, a.btn, .btn').evaluateAll((els) =>
    els
      .filter((e) => e.offsetParent !== null)
      .slice(0, 40)
      .map((e) => ({
        text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60),
        title: e.getAttribute('title'),
        disabled: e.disabled,
      }))
      .filter((x) => x.text || x.title)
  );
}

(async () => {
  const report = {
    fingerprint: { url: BASE, meeting: MEETING, time: new Date().toISOString(), account: 'chu_tri' },
    results: [],
    steps: [],
  };
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, loadAlias('chu_tri'));

  // Open from home
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  report.steps.push({ step: 'home', shot: await shot(page, '01-home'), buttons: await dumpButtons(page) });

  await page.locator(`text=${MEETING}`).first().click({ timeout: 10000 });
  await page.waitForTimeout(2500);
  report.steps.push({
    step: 'opened-meeting',
    url: page.url(),
    shot: await shot(page, '02-waiting'),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600),
    buttons: await dumpButtons(page),
  });

  // Confirm participation if needed
  const confirmed = await clickVisible(page, /Xác nhận tham gia|Xác nhận tham dự/i);
  if (confirmed) {
    await page.waitForTimeout(2000);
    // confirm dialog?
    await clickVisible(page, /Đồng ý|Xác nhận/i);
    await page.waitForTimeout(2000);
    report.steps.push({
      step: 'after-confirm-join',
      clicked: confirmed,
      url: page.url(),
      shot: await shot(page, '03-after-confirm'),
      body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600),
      buttons: await dumpButtons(page),
    });
  } else {
    report.steps.push({ step: 'no-confirm-join-btn', buttons: await dumpButtons(page) });
  }

  // Try start meeting — may be on same page or need navigate
  let startClicked = await clickVisible(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp|Bắt đầu phiên/i);
  if (!startClicked) {
    // Try menu items / more places
    const menu = page.locator('text=/Bắt đầu/i');
    if ((await menu.count()) > 0) {
      for (let i = 0; i < Math.min(await menu.count(), 8); i++) {
        const el = menu.nth(i);
        if (await el.isVisible().catch(() => false)) {
          const t = (await el.innerText()).trim();
          if (/Bắt đầu/i.test(t)) {
            await el.click();
            startClicked = t;
            break;
          }
        }
      }
    }
  }
  if (startClicked) {
    await page.waitForTimeout(1000);
    await clickVisible(page, /Đồng ý|Xác nhận/i);
    await page.waitForTimeout(2500);
  }
  report.steps.push({
    step: 'after-start-attempt',
    startClicked,
    url: page.url(),
    shot: await shot(page, '04-after-start'),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 800),
    buttons: await dumpButtons(page),
  });

  // If still not started, try /meetings admin path as chu_tri — open row action join
  const bodyNow = await page.locator('body').innerText();
  let dangDienRa = /Đang diễn ra/i.test(bodyNow);

  if (!dangDienRa) {
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    await page.locator('#txt-search').fill(MEETING);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1200);
    const row = page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING }).first();
    if ((await row.count()) > 0) {
      // try green join / copy-like button — list action titles
      const acts = await row.locator('button').evaluateAll((els) =>
        els.map((e) => e.getAttribute('title'))
      );
      report.steps.push({ step: 'meetings-row-actions', acts, shot: await shot(page, '05-meetings') });
      // Prefer title containing Tham gia / Vào / Bắt đầu / Điều hành
      for (const title of ['Tham gia', 'Vào phiên', 'Điều hành', 'Bắt đầu', 'Join']) {
        const b = row.locator(`button[title*="${title}"]`).first();
        if ((await b.count()) > 0) {
          await b.click();
          await page.waitForTimeout(2500);
          report.steps.push({ step: 'clicked-row-' + title, url: page.url(), shot: await shot(page, '06-row-' + title) });
          break;
        }
      }
      // fallback first non-edit button
      if (!/Đang diễn ra|Bắt đầu phiên/i.test(await page.locator('body').innerText())) {
        // open edit? no — try scheduler event
      }
    }

    await page.goto(BASE + '/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1500);
    report.steps.push({ step: 'scheduler', shot: await shot(page, '07-scheduler'), buttons: await dumpButtons(page) });
    const ev = page.locator(`text=${MEETING}`).first();
    if ((await ev.count()) > 0) {
      await ev.click();
      await page.waitForTimeout(2000);
      report.steps.push({ step: 'scheduler-click', shot: await shot(page, '08-sched-click'), buttons: await dumpButtons(page) });
      startClicked = (await clickVisible(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp|Bắt đầu phiên/i)) || startClicked;
      if (startClicked) {
        await page.waitForTimeout(800);
        await clickVisible(page, /Đồng ý|Xác nhận/i);
        await page.waitForTimeout(2500);
      }
      // confirm join again if needed
      await clickVisible(page, /Xác nhận tham gia|Xác nhận tham dự/i);
      await page.waitForTimeout(1500);
      startClicked = (await clickVisible(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp|Bắt đầu phiên/i)) || startClicked;
      await page.waitForTimeout(2000);
      report.steps.push({
        step: 'scheduler-after-start',
        startClicked,
        shot: await shot(page, '09-sched-after'),
        body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700),
        buttons: await dumpButtons(page),
      });
    }
  }

  const finalBody = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  dangDienRa = /Đang diễn ra/i.test(finalBody);
  const finalShot = await shot(page, '10-final');

  report.results.push({
    id: 'HKG_SM_08',
    status: dangDienRa ? 'PASS' : startClicked ? 'FAIL' : 'BLOCKED',
    account: 'chu_tri',
    note: dangDienRa
      ? 'Thấy Đang diễn ra'
      : startClicked
        ? 'Đã bấm Bắt đầu nhưng chưa thấy badge Đang diễn ra'
        : 'Chưa tìm thấy nút Bắt đầu phiên họp sau Xác nhận tham gia — xem dump buttons',
    evidence: [finalShot],
    url: page.url(),
    startClicked: !!startClicked,
  });

  // SM_09
  if (dangDienRa || /Điểm danh/i.test(finalBody)) {
    await clickVisible(page, /Điểm danh/i);
    await page.waitForTimeout(1200);
    const before = await shot(page, '11-dd-before');
    const clicked = await clickVisible(page, /Có mặt|Xác nhận có mặt|Điểm danh hộ/i);
    await page.waitForTimeout(1500);
    const after = await shot(page, '12-dd-after');
    report.results.push({
      id: 'HKG_SM_09',
      status: clicked || /Có mặt|Đã điểm danh/i.test(await page.locator('body').innerText()) ? 'PASS' : 'BLOCKED',
      account: 'chu_tri',
      note: clicked ? `Clicked ${clicked}` : 'Không thấy nút Có mặt',
      evidence: [before, after],
    });
  } else {
    report.results.push({
      id: 'HKG_SM_09',
      status: 'BLOCKED',
      reason: 'Phụ thuộc phiên Đang diễn ra',
    });
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  const md = report.results.map((r) => `- **${r.id}** ${r.status} — ${r.note || r.reason || ''}`).join('\n');
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), `# SM_08/09 ${STAMP}\n\n${md}\n`, 'utf8');
  console.log(JSON.stringify({ out: OUT, results: report.results, lastButtons: report.steps[report.steps.length - 1]?.buttons?.slice(0, 15) }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
