/**
 * Probe — Duyệt / Từ chối (force + scope panel Quản trị)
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
const OUT = path.join(__dirname, 'results', `probe-duyet-tuchoi-${STAMP}`);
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
  await page.waitForTimeout(1200);
}

async function collectToasts(page) {
  return page
    .locator('.toast, .e-toast, .e-toast-content, .alert, .swal2-popup, .toast-message, [role="alert"]')
    .allInnerTexts()
    .catch(() => []);
}

async function openAdminPanel(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  await page.locator('#txt-search').first().fill(MEETING_NAME);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  await page
    .locator('.e-gridcontent .e-row')
    .filter({ hasText: MEETING_NAME })
    .first()
    .locator('button[title="Quản trị"]')
    .click();
  await page.waitForTimeout(2500);
}

async function panelRoot(page) {
  // administration overlay / right panel — URL has administrationMeetingId
  return page.locator('body');
}

async function btnState(page, label) {
  const btn = page.locator('button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$', 'i') }).first();
  if ((await btn.count()) === 0) return { exists: false };
  return {
    exists: true,
    visible: await btn.isVisible().catch(() => false),
    enabled: await btn.isEnabled().catch(() => false),
    disabledAttr: await btn.getAttribute('disabled'),
    className: await btn.getAttribute('class'),
  };
}

async function counters(page) {
  const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  return {
    tong: (body.match(/Tổng:\s*(\d+)/) || [])[1] || null,
    daDuyet: (body.match(/Đã duyệt:\s*([\d/]+)/) || [])[1] || null,
    tuChoi: (body.match(/Từ chối:\s*([\d/]+)/) || [])[1] || null,
    choDuyet: (body.match(/Chờ duyệt:\s*([\d/]+)/) || [])[1] || null,
    bodyHasReasonStamp: body.includes('QA-AUTOTEST từ chối'),
  };
}

(async () => {
  const report = {
    fingerprint: { url: BASE, meeting: MEETING_NAME, time: new Date().toISOString(), account: 'admin_A' },
    trials: [],
  };
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, loadAlias('admin_A'));
  await openAdminPanel(page);

  report.before = {
    counters: await counters(page),
    duyet: await btnState(page, 'Duyệt'),
    tuChoi: await btnState(page, 'Từ chối'),
    shot: await shot(page, '00-before'),
    url: page.url(),
  };

  // Inspect checkboxes near Tài liệu
  const cbs = await page.locator('.e-gridcontent input[type="checkbox"], .e-checkselect, .e-checkbox-wrapper').evaluateAll((els) =>
    els.slice(0, 20).map((e, i) => ({
      i,
      tag: e.tagName,
      type: e.getAttribute('type'),
      checked: e.checked || e.classList.contains('e-check'),
      disabled: e.disabled,
      class: (e.className || '').toString().slice(0, 60),
      aria: e.getAttribute('aria-checked'),
    }))
  );
  report.checkboxes = cbs;

  // Click every checkbox in grid content (force)
  const cbLoc = page.locator('.e-gridcontent .e-checkbox-wrapper, .e-gridcontent .e-frame, .e-gridcontent input[type="checkbox"]');
  const cbCount = await cbLoc.count();
  report.cbCount = cbCount;
  for (let i = 0; i < Math.min(cbCount, 8); i++) {
    await cbLoc.nth(i).click({ force: true }).catch(() => null);
    await page.waitForTimeout(200);
  }
  // Also click row cells
  const rows = page.locator('.e-gridcontent .e-row');
  report.rowCount = await rows.count();
  for (let i = 0; i < Math.min(await rows.count(), 5); i++) {
    const t = (await rows.nth(i).innerText()).replace(/\s+/g, ' ').trim();
    report['row_' + i] = t.slice(0, 120);
    await rows.nth(i).click({ force: true }).catch(() => null);
  }
  await page.waitForTimeout(500);
  report.afterTick = {
    duyet: await btnState(page, 'Duyệt'),
    tuChoi: await btnState(page, 'Từ chối'),
    shot: await shot(page, '01-after-tick'),
  };

  // Trial Duyệt — force click even if disabled
  const toasts0 = await collectToasts(page);
  const c0 = await counters(page);
  await page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/i }).first().click({ force: true });
  await page.waitForTimeout(1500);
  // any dialog?
  const dlgA = await page.locator('.modal.show, .swal2-popup, .e-dialog').count();
  if (dlgA > 0) {
    await shot(page, '02-duyet-dialog');
    const conf = page.locator('.modal.show button, .swal2-confirm, .e-dialog button').filter({ hasText: /Đồng ý|Xác nhận|OK|Duyệt/i });
    if ((await conf.count()) > 0) await conf.first().click({ force: true });
    await page.waitForTimeout(2000);
  }
  const trialA = {
    name: 'Duyệt',
    toastsNew: (await collectToasts(page)).filter((t) => !toasts0.includes(t)),
    countersBefore: c0,
    countersAfter: await counters(page),
    dialogOpened: dlgA > 0,
    shot: await shot(page, '03-after-duyet'),
  };
  trialA.noEffect =
    trialA.toastsNew.length === 0 &&
    JSON.stringify(trialA.countersBefore) === JSON.stringify(trialA.countersAfter);
  report.trials.push(trialA);

  // Trial Từ chối
  await openAdminPanel(page);
  for (let i = 0; i < Math.min(await cbLoc.count(), 8); i++) {
    await page.locator('.e-gridcontent .e-checkbox-wrapper, .e-gridcontent .e-frame, .e-gridcontent input[type="checkbox"]').nth(i).click({ force: true }).catch(() => null);
  }
  await page.waitForTimeout(400);
  const toasts1 = await collectToasts(page);
  const c1 = await counters(page);
  const rejectState = await btnState(page, 'Từ chối');
  await page.locator('button').filter({ hasText: /^\s*Từ chối\s*$/i }).first().click({ force: true });
  await page.waitForTimeout(1200);
  const trialB = {
    name: 'Từ chối',
    rejectStateBeforeClick: rejectState,
    shotPopup: await shot(page, '04-reject-popup'),
  };
  const reason = page.locator('textarea, .swal2-textarea, .modal.show textarea, .e-dialog textarea');
  trialB.reasonCount = await reason.count();
  if (trialB.reasonCount > 0) {
    await reason.first().fill('QA-AUTOTEST từ chối tài liệu — kiểm tra bug không phản hồi ' + STAMP);
    trialB.reasonFilled = true;
    trialB.shotReason = await shot(page, '05-reject-reason');
  }
  // confirm
  let clicked = null;
  for (const label of ['Xác nhận', 'Đồng ý', 'Từ chối', 'OK', 'Lưu', 'Gửi']) {
    const b = page
      .locator('.modal.show button, .swal2-confirm, .swal2-actions button, .e-dialog button, .modal-footer button')
      .filter({ hasText: new RegExp('^\\s*' + label + '\\s*$', 'i') });
    const n = await b.count();
    for (let i = n - 1; i >= 0; i--) {
      if (await b.nth(i).isVisible().catch(() => false)) {
        await b.nth(i).click({ force: true });
        clicked = label;
        break;
      }
    }
    if (clicked) break;
  }
  trialB.clickedConfirm = clicked;
  await page.waitForTimeout(2500);
  trialB.dialogStillOpen = (await page.locator('.modal.show, .swal2-container:visible, .e-dialog:visible').count()) > 0;
  trialB.toastsNew = (await collectToasts(page)).filter((t) => !toasts1.includes(t));
  trialB.countersBefore = c1;
  trialB.countersAfter = await counters(page);
  trialB.shotAfter = await shot(page, '06-after-reject');
  trialB.onlyClosedPopupNoEffect =
    !!trialB.reasonFilled &&
    !trialB.dialogStillOpen &&
    trialB.toastsNew.length === 0 &&
    JSON.stringify(trialB.countersBefore) === JSON.stringify(trialB.countersAfter);
  // Also: popup never opened but click did nothing
  trialB.noPopupNoEffect = trialB.reasonCount === 0 && trialB.toastsNew.length === 0;
  report.trials.push(trialB);

  report.verdict = {
    duyetNoEffect: trialA.noEffect,
    tuChoiOnlyClosePopup: trialB.onlyClosedPopupNoEffect,
    tuChoiNoPopup: trialB.noPopupNoEffect,
    buttonsStayDisabledAfterTick:
      report.afterTick &&
      report.afterTick.duyet &&
      report.afterTick.duyet.enabled === false &&
      report.afterTick.tuChoi &&
      report.afterTick.tuChoi.enabled === false,
    isBug: trialA.noEffect || trialB.onlyClosedPopupNoEffect || (report.afterTick && report.afterTick.duyet && report.afterTick.duyet.enabled === false && report.rowCount > 0),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Probe Duyệt/Từ chối — ${STAMP}`,
      '',
      '```json',
      JSON.stringify({ before: report.before, afterTick: report.afterTick, trials: report.trials, verdict: report.verdict }, null, 2),
      '```',
    ].join('\n'),
    'utf8'
  );
  console.log(JSON.stringify({ out: OUT, before: report.before, afterTick: report.afterTick, trials: report.trials, verdict: report.verdict }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
