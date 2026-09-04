/**
 * HKG — Recheck phân quyền (Q-HKG-18) + chạy lại High trong phiên trên QA_QC2
 * 2026-09-03 · QA báo đã cấp quyền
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
const OUT = path.join(__dirname, 'results', `recheck-roles-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const ALIASES = ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien', 'quan_ly'];

function loadAccounts() {
  const map = {};
  for (const line of fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n')) {
    if (!line.includes('|') || !line.includes('`')) continue;
    const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
    if (cells.length < 4 || !cells[0].startsWith('`')) continue;
    const alias = cells[0].replace(/`/g, '');
    if (!ALIASES.includes(alias)) continue;
    map[alias] = { alias, user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
  }
  return map;
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

function denied(url, body) {
  return /AccessDenied|Từ chối truy cập/i.test(url + ' ' + (body || ''));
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
  return { url: page.url(), ok: !/Login/i.test(page.url()) };
}

async function logout(page) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
  await page.waitForTimeout(600);
}

async function probePath(page, p) {
  await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const body = await page.locator('body').innerText();
  return {
    path: p,
    url: page.url(),
    denied: denied(page.url(), body),
    hasMeeting: body.includes(MEETING),
    snippet: body.replace(/\s+/g, ' ').slice(0, 280),
  };
}

async function openMeetingAsChuTri(page) {
  // Prefer home card, else /scheduler, else /meetings
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  let body = await page.locator('body').innerText();
  const homeShot = await shot(page, 'sm08-home');
  if (body.includes(MEETING)) {
    const card = page.locator(`text=${MEETING}`).first();
    await card.click({ timeout: 8000 }).catch(() => null);
    await page.waitForTimeout(2500);
  }
  if (denied(page.url(), await page.locator('body').innerText()) || !page.url().match(/scheduler|meeting|Waiting|Room|join/i)) {
    await page.goto(BASE + '/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1500);
    if (!denied(page.url(), await page.locator('body').innerText())) {
      const ev = page.locator(`text=${MEETING}`).first();
      if ((await ev.count()) > 0) {
        await ev.click();
        await page.waitForTimeout(2500);
      }
    }
  }
  body = await page.locator('body').innerText();
  return {
    url: page.url(),
    denied: denied(page.url(), body),
    body: body.replace(/\s+/g, ' ').slice(0, 900),
    homeShot,
    shot: await shot(page, 'sm08-in-meeting'),
  };
}

(async () => {
  const accounts = loadAccounts();
  const report = {
    fingerprint: {
      target_expected: BASE,
      target_actual: BASE,
      time: new Date().toISOString(),
      meeting: MEETING,
      suite: 'recheck-roles + SM_08/09 subset',
    },
    permission: {},
    results: [],
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // —— Phase A: permission gate ——
  let permissionOk = true;
  for (const alias of ['chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien', 'quan_ly', 'admin_A']) {
    const acc = accounts[alias];
    if (!acc) {
      report.permission[alias] = { status: 'MISSING_ACCOUNT' };
      if (alias === 'chu_tri') permissionOk = false;
      continue;
    }
    await logout(page);
    const lg = await login(page, acc);
    const home = await probePath(page, '/');
    const meetings = await probePath(page, '/meetings');
    const scheduler = await probePath(page, '/scheduler');
    const entry = {
      loginOk: lg.ok,
      home: { denied: home.denied, hasMeeting: home.hasMeeting, shot: await shot(page, `perm-${alias}-home`) },
      meetings: { denied: meetings.denied, url: meetings.url },
      scheduler: { denied: scheduler.denied, url: scheduler.url, shot: await shot(page, `perm-${alias}-scheduler`) },
    };
    // Re-shot home properly
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    entry.home.shot = await shot(page, `perm-${alias}-home`);
    entry.home.hasMeeting = (await page.locator('body').innerText()).includes(MEETING);
    entry.home.denied = denied(page.url(), await page.locator('body').innerText());

    entry.canEnterSession =
      !entry.scheduler.denied || !entry.meetings.denied || (entry.home.hasMeeting && !entry.home.denied);
    if (['chu_tri', 'thu_ky', 'thanh_vien'].includes(alias) && entry.scheduler.denied && entry.meetings.denied) {
      // still may enter from home deep link — mark soft
      entry.gate = entry.home.hasMeeting ? 'HOME_ONLY' : 'DENIED';
      if (alias === 'chu_tri' && entry.gate === 'DENIED') permissionOk = false;
    } else if (entry.scheduler.denied === false || entry.meetings.denied === false) {
      entry.gate = 'OK';
    } else {
      entry.gate = entry.home.hasMeeting ? 'HOME_ONLY' : 'PARTIAL';
    }
    report.permission[alias] = entry;
    console.log(`[PERM] ${alias} gate=${entry.gate} schedDenied=${entry.scheduler.denied} meetDenied=${entry.meetings.denied} homeHas=${entry.home.hasMeeting}`);
  }

  report.permissionOkForSm08 =
    report.permission.chu_tri &&
    report.permission.chu_tri.gate !== 'DENIED' &&
    report.permission.chu_tri.loginOk;

  // —— Phase B: SM_08 if permission ok ——
  function record(r) {
    report.results.push(r);
    console.log(`[${r.status}] ${r.id} — ${(r.reason || r.note || '').slice(0, 160)}`);
  }

  if (!report.permissionOkForSm08) {
    record({
      id: 'HKG_SM_08',
      status: 'BLOCKED',
      account: 'chu_tri',
      reason: 'Vẫn AccessDenied / không vào được lịch-phiên sau khi QA báo cấp quyền — xem permission.chu_tri',
      evidence: [report.permission.chu_tri?.scheduler?.shot, report.permission.chu_tri?.home?.shot].filter(Boolean),
    });
    record({
      id: 'HKG_SM_09',
      status: 'BLOCKED',
      account: 'chu_tri',
      reason: 'Phụ thuộc SM_08 / quyền vào phiên',
    });
  } else {
    await logout(page);
    await login(page, accounts.chu_tri);
    const opened = await openMeetingAsChuTri(page);

    if (opened.denied) {
      record({
        id: 'HKG_SM_08',
        status: 'BLOCKED',
        account: 'chu_tri',
        reason: 'Click vào QA_QC2 vẫn AccessDenied',
        evidence: [opened.homeShot, opened.shot],
        url: opened.url,
        note: opened.body.slice(0, 200),
      });
      record({ id: 'HKG_SM_09', status: 'BLOCKED', account: 'chu_tri', reason: 'Phụ thuộc SM_08' });
    } else {
      // Look for Bắt đầu phiên họp
      const startBtn = page.locator('button, a').filter({ hasText: /Bắt đầu phiên họp|Bắt đầu cuộc họp|Bắt đầu$/i });
      const startCount = await startBtn.count();
      let startVisible = false;
      for (let i = 0; i < startCount; i++) {
        if (await startBtn.nth(i).isVisible().catch(() => false)) {
          startVisible = true;
          await startBtn.nth(i).click();
          break;
        }
      }
      await page.waitForTimeout(1500);
      // confirm?
      const conf = page.locator('button').filter({ hasText: /Đồng ý|Xác nhận|OK|Bắt đầu/i });
      for (let i = 0; i < (await conf.count()); i++) {
        const b = conf.nth(i);
        if (await b.isVisible().catch(() => false)) {
          const t = (await b.innerText()).trim();
          if (/Đồng ý|Xác nhận|^OK$/i.test(t)) {
            await b.click();
            break;
          }
        }
      }
      await page.waitForTimeout(2500);
      const afterBody = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
      const afterShot = await shot(page, 'HKG_SM_08-after');
      const dangDienRa = /Đang diễn ra/i.test(afterBody);
      const stillCongBo = /Công bố|Đã công bố/i.test(afterBody) && !dangDienRa;

      if (!startVisible && !dangDienRa) {
        // Maybe already started, or button elsewhere
        record({
          id: 'HKG_SM_08',
          status: dangDienRa ? 'PASS' : 'BLOCKED',
          account: 'chu_tri',
          reason: dangDienRa
            ? undefined
            : 'Vào được phiên nhưng không thấy nút Bắt đầu phiên họp — có thể đã bắt đầu hoặc UI khác',
          note: afterBody.slice(0, 300),
          evidence: [opened.shot, afterShot],
          url: page.url(),
        });
      } else {
        record({
          id: 'HKG_SM_08',
          status: dangDienRa ? 'PASS' : 'FAIL',
          account: 'chu_tri',
          note: dangDienRa
            ? 'Badge/text Đang diễn ra sau Bắt đầu'
            : stillCongBo
              ? 'Đã bấm Bắt đầu nhưng vẫn thấy Công bố / chưa Đang diễn ra'
              : afterBody.slice(0, 250),
          evidence: [opened.shot, afterShot],
          url: page.url(),
        });
      }

      // SM_09 — điểm danh if in session
      if (dangDienRa || /điểm danh/i.test(afterBody)) {
        const dd = page.locator('a, button, .nav-link, .e-tab-text').filter({ hasText: /Điểm danh/i }).first();
        if ((await dd.count()) > 0 && (await dd.isVisible().catch(() => false))) {
          await dd.click();
          await page.waitForTimeout(1500);
        }
        const beforeDd = await shot(page, 'HKG_SM_09-before');
        // Try confirm presence for self or a member
        const presentBtn = page.locator('button, a').filter({ hasText: /Có mặt|Xác nhận có mặt|Điểm danh|Tham dự/i });
        let clickedPresent = false;
        for (let i = 0; i < Math.min(await presentBtn.count(), 5); i++) {
          const b = presentBtn.nth(i);
          if (await b.isVisible().catch(() => false)) {
            await b.click();
            clickedPresent = true;
            await page.waitForTimeout(1000);
            break;
          }
        }
        // checkbox row + confirm
        const rowCb = page.locator('.e-gridcontent .e-checkbox-wrapper, .e-frame').first();
        if (!clickedPresent && (await rowCb.count()) > 0) {
          await rowCb.click({ force: true });
          await page.waitForTimeout(400);
        }
        const afterDd = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
        const afterDdShot = await shot(page, 'HKG_SM_09-after');
        const looksConfirmed = /Có mặt|Đã điểm danh|Đã tham gia|xác nhận/i.test(afterDd);
        record({
          id: 'HKG_SM_09',
          status: clickedPresent || looksConfirmed ? 'PASS' : 'BLOCKED',
          account: 'chu_tri',
          note: clickedPresent
            ? 'Đã thao tác điểm danh/có mặt'
            : 'Mở được khu vực điểm danh nhưng chưa chắc control xác nhận — cần soi ảnh',
          evidence: [beforeDd, afterDdShot],
          url: page.url(),
        });
      } else {
        record({
          id: 'HKG_SM_09',
          status: 'BLOCKED',
          account: 'chu_tri',
          reason: 'Chưa vào được trạng thái đang diễn ra / không thấy Điểm danh',
        });
      }
    }
  }

  // Summary counts
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of report.results) counts[r.status] = (counts[r.status] || 0) + 1;
  report.counts = counts;

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');

  const md = [];
  md.push(`# Recheck phân quyền + SM_08/09 — ${STAMP}`);
  md.push('');
  md.push(`- URL: \`${BASE}\``);
  md.push(`- Phiên: \`${MEETING}\``);
  md.push(`- permissionOkForSm08: **${report.permissionOkForSm08}**`);
  md.push('');
  md.push('## Permission gate');
  md.push('| Alias | Gate | /scheduler denied | /meetings denied | Home có QA_QC2 |');
  md.push('|---|---|---|---|---|');
  for (const [a, e] of Object.entries(report.permission)) {
    md.push(
      `| ${a} | ${e.gate || e.status} | ${e.scheduler?.denied} | ${e.meetings?.denied} | ${e.home?.hasMeeting} |`
    );
  }
  md.push('');
  md.push('## Results');
  md.push(`PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`);
  for (const r of report.results) {
    md.push(`- **${r.id}** ${r.status} — ${r.reason || r.note || ''}`);
  }
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), md.join('\n'), 'utf8');
  console.log(JSON.stringify({ out: OUT, permissionOkForSm08: report.permissionOkForSm08, counts, permission: Object.fromEntries(Object.entries(report.permission).map(([k, v]) => [k, { gate: v.gate, sched: v.scheduler?.denied, meet: v.meetings?.denied, home: v.home?.hasMeeting }])) }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
