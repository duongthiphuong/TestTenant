/**
 * Probe tay 2026-09-03 — QA_QC2 trang chủ + luồng Quản trị → Duyệt
 * Không ghi mật khẩu vào RESULT (D-04) — chỉ alias.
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
const OUT = path.join(__dirname, 'results', `probe-qa-qc2-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAccounts() {
  const text = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8');
  const map = {};
  for (const line of text.split('\n')) {
    if (!line.includes('`') || !line.includes('|')) continue;
    const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
    if (cells.length < 4 || !cells[0].startsWith('`')) continue;
    const alias = cells[0].replace(/`/g, '');
    if (!['admin_A', 'chu_tri', 'quan_ly', 'thu_ky', 'thanh_vien', 'ho_tro'].includes(alias)) continue;
    map[alias] = {
      alias,
      user: cells[1].replace(/`/g, ''),
      pass: cells[2].replace(/`/g, ''),
    };
  }
  return map;
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2F', {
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

async function logout(page) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
  await page.waitForTimeout(800);
}

function homeStats(body) {
  const pick = (label) => {
    const re = new RegExp(label + '[^\\d]{0,40}(\\d+)', 'i');
    const m = body.match(re);
    return m ? m[1] : null;
  };
  return {
    homNay: pick('Hôm nay') || pick('Phiên họp hôm nay'),
    tuanNay: pick('Tuần này'),
    dangDienRa: pick('Đang diễn ra'),
    hasMeetingName: body.includes(MEETING_NAME),
    accessDenied: /Từ chối truy cập|AccessDenied/i.test(body),
  };
}

async function probeHome(page, alias) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  const body = await page.locator('body').innerText();
  const shotPath = await shot(page, `home-${alias}`);
  return { alias, url: page.url(), ...homeStats(body), shot: shotPath, snippet: body.replace(/\s+/g, ' ').slice(0, 500) };
}

async function findMeetingOnMeetings(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  if (/AccessDenied|Từ chối truy cập/i.test(page.url() + (await page.locator('body').innerText()))) {
    return {
      ok: false,
      denied: true,
      url: page.url(),
      shot: await shot(page, 'meetings-denied'),
      body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400),
    };
  }
  const search = page.locator('#txt-search, input[placeholder*="Tìm"]').first();
  if ((await search.count()) > 0) {
    await search.fill(MEETING_NAME);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
  }
  const rows = page.locator('.e-gridcontent .e-row, table tbody tr');
  const n = await rows.count();
  const rowTexts = [];
  for (let i = 0; i < Math.min(n, 15); i++) {
    const t = (await rows.nth(i).innerText()).replace(/\s+/g, ' ').trim();
    if (t.toLowerCase().includes(MEETING_NAME.toLowerCase())) rowTexts.push(t);
  }
  return {
    ok: rowTexts.length > 0,
    denied: false,
    url: page.url(),
    rowCount: rowTexts.length,
    rowTexts,
    shot: await shot(page, 'meetings-search'),
  };
}

async function openMeetingEdit(page) {
  // Prefer edit button on matching row
  const row = page.locator('.e-gridcontent .e-row, table tbody tr').filter({ hasText: MEETING_NAME }).first();
  await row.waitFor({ state: 'visible', timeout: 10000 });
  const editBtn = row.locator('button[title="Chỉnh sửa"], button[title*="Sửa"], a[title="Chỉnh sửa"]').first();
  if ((await editBtn.count()) > 0) {
    await editBtn.click();
  } else {
    await row.locator('td, .e-rowcell').first().dblclick({ timeout: 5000 }).catch(async () => {
      await row.click();
    });
  }
  await page.waitForTimeout(2000);
  const modal = page.locator('.modal-dialog, .e-dialog').filter({ hasText: /QA_QC2|Sửa phiên|phiên họp/i }).first();
  const hasModal = (await modal.count()) > 0 && (await modal.isVisible().catch(() => false));
  return {
    hasModal,
    url: page.url(),
    shot: await shot(page, 'meeting-edit'),
    modalText: hasModal
      ? (await modal.innerText()).replace(/\s+/g, ' ').slice(0, 1200)
      : (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 800),
  };
}

async function probeDuyetFlow(page) {
  // User said: mở phiếu họp > click quản trị > tick tiêu đề > chọn Duyệt
  // Try nav "Quản trị" / Meeting administration
  const findings = { steps: [] };

  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  findings.steps.push({ step: 'open-/meetings', url: page.url(), shot: await shot(page, 'duyet-00-meetings') });

  // Look for Quản trị in sidebar / toolbar
  const quanTri = page.locator('a, button, span').filter({ hasText: /^\s*Quản trị\s*$/i }).first();
  if ((await quanTri.count()) > 0 && (await quanTri.isVisible().catch(() => false))) {
    await quanTri.click();
    await page.waitForTimeout(2000);
    findings.steps.push({
      step: 'click-Quản-trị-nav',
      url: page.url(),
      shot: await shot(page, 'duyet-01-quantri'),
      body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600),
    });
  } else {
    // Try common admin routes
    for (const p of ['/meeting-administration', '/MeetingAdministration', '/administration', '/quan-tri']) {
      await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
      await page.waitForTimeout(800);
      const body = await page.locator('body').innerText();
      if (!/404|Không tìm thấy/i.test(body)) {
        findings.steps.push({
          step: `try-route-${p}`,
          url: page.url(),
          shot: await shot(page, `duyet-route-${p.replace(/\W+/g, '_')}`),
          body: body.replace(/\s+/g, ' ').slice(0, 400),
        });
        break;
      }
    }
  }

  // Search QA_QC2 on current page
  const search = page.locator('#txt-search, input[placeholder*="Tìm"], input[type="search"]').first();
  if ((await search.count()) > 0) {
    await search.fill(MEETING_NAME);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
  }

  const row = page.locator('.e-gridcontent .e-row, table tbody tr, .list-group-item').filter({ hasText: MEETING_NAME }).first();
  if ((await row.count()) === 0) {
    findings.steps.push({
      step: 'no-row-QA_QC2-on-current',
      url: page.url(),
      shot: await shot(page, 'duyet-02-no-row'),
      body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600),
    });
    // Fallback: from meetings grid, look for Quản trị action on row
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    if ((await search.count()) > 0) {
      await search.fill(MEETING_NAME);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1200);
    }
    const mRow = page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING_NAME }).first();
    if ((await mRow.count()) > 0) {
      const adminBtn = mRow.locator('button[title*="Quản trị"], a[title*="Quản trị"], button:has-text("Quản trị")').first();
      if ((await adminBtn.count()) > 0) {
        await adminBtn.click();
        await page.waitForTimeout(2000);
        findings.steps.push({
          step: 'row-Quản-trị',
          url: page.url(),
          shot: await shot(page, 'duyet-03-row-quantri'),
          body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600),
        });
      } else {
        // List all action buttons on row
        const titles = await mRow.locator('button, a').evaluateAll((els) =>
          els.map((e) => ({ tag: e.tagName, title: e.getAttribute('title'), text: (e.innerText || '').trim().slice(0, 40) }))
        );
        findings.steps.push({
          step: 'row-actions',
          titles,
          shot: await shot(page, 'duyet-03-row-actions'),
        });
      }
    }
  } else {
    // Tick checkbox on row
    const cb = row.locator('input[type="checkbox"], .e-checkbox-wrapper, .e-frame').first();
    if ((await cb.count()) > 0) {
      await cb.click({ force: true });
      await page.waitForTimeout(500);
    } else {
      await row.click();
      await page.waitForTimeout(400);
    }
    findings.steps.push({
      step: 'tick-row',
      url: page.url(),
      shot: await shot(page, 'duyet-04-ticked'),
    });

    // Find Duyệt button / menu
    const duyet = page.locator('button, a, .e-menu-item, .dropdown-item').filter({ hasText: /^\s*Duyệt\s*$/i });
    const duyetCount = await duyet.count();
    findings.duyetButtonCount = duyetCount;
    if (duyetCount > 0) {
      const beforeUrl = page.url();
      const beforeBody = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300);
      await duyet.first().click();
      await page.waitForTimeout(2000);
      // Confirm dialog?
      const confirm = page.locator('.modal.show button, .e-dialog button, .swal2-confirm').filter({
        hasText: /Đồng ý|Xác nhận|OK|Duyệt/i,
      });
      if ((await confirm.count()) > 0 && (await confirm.first().isVisible().catch(() => false))) {
        await confirm.first().click();
        await page.waitForTimeout(2000);
      }
      const afterBody = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 800);
      const toast = await page.locator('.toast, .e-toast, .alert, .swal2-popup, .snackbar').allInnerTexts().catch(() => []);
      findings.steps.push({
        step: 'click-Duyệt',
        beforeUrl,
        afterUrl: page.url(),
        toast,
        bodyChanged: beforeBody !== afterBody.slice(0, 300),
        afterBody: afterBody.slice(0, 600),
        shot: await shot(page, 'duyet-05-after-duyet'),
      });
    } else {
      // Maybe under more menu "..." 
      const more = page.locator('button[title*="Thêm"], button:has-text("..."), .e-dropdown-btn').first();
      if ((await more.count()) > 0) {
        await more.click();
        await page.waitForTimeout(800);
        findings.steps.push({
          step: 'open-more-menu',
          shot: await shot(page, 'duyet-04b-more'),
          menuText: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 500),
        });
      }
      findings.steps.push({
        step: 'no-Duyệt-button-visible',
        shot: await shot(page, 'duyet-05-no-duyet'),
        toolbar: await page.locator('.toolbar, .e-toolbar, .btn-group, header').allInnerTexts().catch(() => []),
      });
    }
  }

  return findings;
}

(async () => {
  const accounts = loadAccounts();
  const report = {
    fingerprint: {
      url: BASE,
      meeting: MEETING_NAME,
      time: new Date().toISOString(),
      aliases: Object.keys(accounts),
    },
    findings: {},
  };

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1) admin — find meeting + edit details
  await login(page, accounts.admin_A);
  report.findings.admin_home = await probeHome(page, 'admin_A');
  report.findings.admin_meetings = await findMeetingOnMeetings(page);
  if (report.findings.admin_meetings.ok) {
    report.findings.admin_edit = await openMeetingEdit(page);
  }

  // 2) Duyệt flow as quan_ly (duyệt phiên) then admin
  await logout(page);
  if (accounts.quan_ly) {
    await login(page, accounts.quan_ly);
    report.findings.quan_ly_home = await probeHome(page, 'quan_ly');
    report.findings.quan_ly_meetings = await findMeetingOnMeetings(page);
    report.findings.quan_ly_duyet = await probeDuyetFlow(page);
  }

  await logout(page);
  await login(page, accounts.admin_A);
  report.findings.admin_duyet = await probeDuyetFlow(page);

  // 3) chu_tri homepage
  await logout(page);
  if (accounts.chu_tri) {
    await login(page, accounts.chu_tri);
    report.findings.chu_tri_home = await probeHome(page, 'chu_tri');
    report.findings.chu_tri_meetings = await findMeetingOnMeetings(page);
  }

  await browser.close();

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');

  const md = [];
  md.push(`# Probe QA_QC2 — ${STAMP}`);
  md.push('');
  md.push(`- URL: \`${BASE}\``);
  md.push(`- Phiên: \`${MEETING_NAME}\``);
  md.push(`- Evidence: \`${path.relative(path.join(__dirname), OUT).replace(/\\/g, '/')}/\``);
  md.push('');
  md.push('## Trang chủ');
  for (const key of ['admin_home', 'quan_ly_home', 'chu_tri_home']) {
    const h = report.findings[key];
    if (!h) continue;
    md.push(
      `- **${h.alias}**: hasName=${h.hasMeetingName} · Hôm nay=${h.homNay} · Tuần này=${h.tuanNay} · Đang diễn ra=${h.dangDienRa} · denied=${h.accessDenied} · [shot](${h.shot})`
    );
  }
  md.push('');
  md.push('## /meetings search');
  for (const key of ['admin_meetings', 'quan_ly_meetings', 'chu_tri_meetings']) {
    const m = report.findings[key];
    if (!m) continue;
    md.push(`- **${key}**: ok=${m.ok} denied=${m.denied} rows=${m.rowCount || 0} · ${(m.rowTexts || []).join(' | ').slice(0, 200)}`);
  }
  if (report.findings.admin_edit) {
    md.push('');
    md.push('## Modal sửa (admin)');
    md.push('```');
    md.push(report.findings.admin_edit.modalText);
    md.push('```');
  }
  md.push('');
  md.push('## Luồng Duyệt');
  for (const key of ['quan_ly_duyet', 'admin_duyet']) {
    const d = report.findings[key];
    if (!d) continue;
    md.push(`### ${key}`);
    for (const s of d.steps || []) {
      md.push(`- ${s.step}${s.url ? ' · ' + s.url : ''}${s.toast ? ' · toast=' + JSON.stringify(s.toast) : ''}`);
    }
  }
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), md.join('\n'), 'utf8');
  console.log(JSON.stringify({ out: OUT, summary: md.slice(0, 40) }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
