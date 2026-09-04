/**
 * Tạo tài liệu trên QA_QC2 rồi thử Duyệt / Từ chối trong Quản trị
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
const OUT = path.join(__dirname, 'results', `probe-doc-duyet-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const TMP_DOC = path.join(OUT, 'QA-AUTOTEST-doc.txt');
fs.writeFileSync(TMP_DOC, 'QA-AUTOTEST document for Duyệt/Từ chối probe ' + STAMP + '\n', 'utf8');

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
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]'),
  ]);
  await page.waitForTimeout(1200);
}

async function toasts(page) {
  return page.locator('.toast, .e-toast, .e-toast-content, .alert, .swal2-popup, [role="alert"]').allInnerTexts().catch(() => []);
}

async function openMeetingEdit(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
  await page.locator('#txt-search').fill(MEETING);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  await page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING }).first().locator('button[title="Chỉnh sửa"]').click();
  await page.waitForTimeout(2000);
}

async function openAdmin(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
  await page.locator('#txt-search').fill(MEETING);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  await page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING }).first().locator('button[title="Quản trị"]').click();
  await page.waitForTimeout(2500);
}

(async () => {
  const report = { time: new Date().toISOString(), steps: [] };
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  await login(page, loadAlias('admin_A'));

  // Try add document from edit modal — Tài liệu phiên họp
  await openMeetingEdit(page);
  report.steps.push({ step: 'edit-open', shot: await shot(page, '01-edit') });

  // Scroll to Tài liệu section / look for upload
  const uploadTriggers = page.locator(
    'button:has-text("Tải lên"), button:has-text("Thêm tài liệu"), button:has-text("Upload"), input[type="file"], label:has-text("Tải lên")'
  );
  report.uploadTriggerCount = await uploadTriggers.count();
  const fileInputs = page.locator('input[type="file"]');
  report.fileInputCount = await fileInputs.count();

  if ((await fileInputs.count()) > 0) {
    await fileInputs.first().setInputFiles(TMP_DOC);
    await page.waitForTimeout(2000);
    report.steps.push({ step: 'set-file', shot: await shot(page, '02-after-file'), toasts: await toasts(page) });
  } else {
    // Click any add doc button then look for file input
    const addBtn = page.locator('button, a').filter({ hasText: /Tải lên|Thêm tài liệu|Thêm mới.*tài liệu|Chọn từ thư viện/i }).first();
    if ((await addBtn.count()) > 0) {
      await addBtn.click();
      await page.waitForTimeout(1500);
      report.steps.push({ step: 'click-add-doc', shot: await shot(page, '02-add-doc') });
      if ((await page.locator('input[type="file"]').count()) > 0) {
        await page.locator('input[type="file"]').first().setInputFiles(TMP_DOC);
        await page.waitForTimeout(2000);
      }
    }
  }

  // Save modal
  const save = page.locator('.modal-dialog button, .modal.show button').filter({ hasText: /^\s*Lưu\s*$/i }).first();
  if ((await save.count()) > 0 && (await save.isEnabled().catch(() => false))) {
    await save.click();
    await page.waitForTimeout(2500);
    report.steps.push({ step: 'save', toasts: await toasts(page), shot: await shot(page, '03-after-save') });
  }

  // Open admin panel and inspect docs
  await openAdmin(page);
  const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  report.admin = {
    tong: (body.match(/Tổng:\s*(\d+)/) || [])[1],
    choDuyet: (body.match(/Chờ duyệt:\s*([\d/]+)/) || [])[1],
    hasAutotest: body.includes('QA-AUTOTEST'),
    shot: await shot(page, '04-admin'),
    bodySlice: body.slice(0, 1000),
  };

  // Select real doc rows (not just meeting title ghost)
  const rows = page.locator('.e-gridcontent .e-row');
  report.rowTexts = [];
  for (let i = 0; i < Math.min(await rows.count(), 10); i++) {
    report.rowTexts.push((await rows.nth(i).innerText()).replace(/\s+/g, ' ').trim().slice(0, 160));
  }

  // Prefer row containing QA-AUTOTEST
  let target = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA-AUTOTEST' }).first();
  if ((await target.count()) === 0) {
    // any row with status Chờ duyệt
    target = page.locator('.e-gridcontent .e-row').filter({ hasText: /Chờ duyệt/i }).first();
  }
  if ((await target.count()) === 0) {
    target = page.locator('.e-gridcontent .e-row').nth(0);
  }

  if ((await target.count()) > 0) {
    const cb = target.locator('.e-checkbox-wrapper, .e-frame, input[type="checkbox"]').first();
    if ((await cb.count()) > 0) await cb.click({ force: true });
    else await target.click({ force: true });
    await page.waitForTimeout(600);
  }
  report.afterSelect = {
    shot: await shot(page, '05-selected'),
    duyetEnabled: await page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/i }).first().isEnabled().catch(() => null),
    tuChoiEnabled: await page.locator('button').filter({ hasText: /^\s*Từ chối\s*$/i }).first().isEnabled().catch(() => null),
  };

  // If still disabled, try header checkbox
  if (!report.afterSelect.duyetEnabled) {
    const headerCb = page.locator('.e-gridheader .e-checkbox-wrapper, .e-headercheckitemcell .e-frame').first();
    if ((await headerCb.count()) > 0) {
      await headerCb.click({ force: true });
      await page.waitForTimeout(500);
      report.afterSelect.duyetEnabled = await page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/i }).first().isEnabled().catch(() => null);
      report.afterSelect.tuChoiEnabled = await page.locator('button').filter({ hasText: /^\s*Từ chối\s*$/i }).first().isEnabled().catch(() => null);
      report.afterSelect.shot2 = await shot(page, '05b-header-check');
    }
  }

  const t0 = await toasts(page);
  // Duyệt
  await page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/i }).first().click({ force: true });
  await page.waitForTimeout(1500);
  const conf = page.locator('.modal.show button, .swal2-confirm, .e-dialog button').filter({ hasText: /Đồng ý|Xác nhận|OK|Duyệt/i });
  if ((await conf.count()) > 0 && (await conf.first().isVisible().catch(() => false))) {
    await conf.first().click();
    await page.waitForTimeout(2000);
  }
  report.duyet = {
    toastsNew: (await toasts(page)).filter((x) => !t0.includes(x)),
    shot: await shot(page, '06-after-duyet'),
    body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700),
  };

  // Re-open for Từ chối on remaining / same
  await openAdmin(page);
  target = page.locator('.e-gridcontent .e-row').filter({ hasText: /Chờ duyệt|QA-AUTOTEST/i }).first();
  if ((await target.count()) > 0) {
    const cb = target.locator('.e-checkbox-wrapper, .e-frame, input[type="checkbox"]').first();
    if ((await cb.count()) > 0) await cb.click({ force: true });
    else await target.click({ force: true });
  } else {
    // select first row
    const r0 = page.locator('.e-gridcontent .e-row').first();
    if ((await r0.count()) > 0) {
      const cb = r0.locator('.e-checkbox-wrapper, .e-frame, input[type="checkbox"]').first();
      if ((await cb.count()) > 0) await cb.click({ force: true });
    }
  }
  await page.waitForTimeout(400);
  const t1 = await toasts(page);
  await page.locator('button').filter({ hasText: /^\s*Từ chối\s*$/i }).first().click({ force: true });
  await page.waitForTimeout(1200);
  report.reject = { shotPopup: await shot(page, '07-reject-popup') };
  const reason = page.locator('.modal.show textarea, .swal2-textarea, .e-dialog textarea, textarea').first();
  if ((await reason.count()) > 0 && (await reason.isVisible().catch(() => false))) {
    await reason.fill('QA-AUTOTEST lý do từ chối ' + STAMP);
    report.reject.reasonFilled = true;
    report.reject.shotReason = await shot(page, '08-reason');
    for (const label of ['Xác nhận', 'Đồng ý', 'Từ chối', 'OK', 'Lưu']) {
      const b = page.locator('.modal.show button, .swal2-confirm, .modal-footer button, .e-dialog button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$', 'i') }).last();
      if ((await b.count()) > 0 && (await b.isVisible().catch(() => false))) {
        await b.click();
        report.reject.clicked = label;
        break;
      }
    }
    await page.waitForTimeout(2500);
  }
  report.reject.toastsNew = (await toasts(page)).filter((x) => !t1.includes(x));
  report.reject.dialogStill = (await page.locator('.modal.show, .swal2-popup').count()) > 0;
  report.reject.shotAfter = await shot(page, '09-after-reject');
  report.reject.body = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 700);

  report.verdict = {
    hadDoc: !!report.admin.hasAutotest || (parseInt(report.admin.tong || '0', 10) > 0),
    duyetNoToast: (report.duyet.toastsNew || []).length === 0,
    rejectReasonThenNoEffect:
      !!report.reject.reasonFilled &&
      !report.reject.dialogStill &&
      (report.reject.toastsNew || []).length === 0,
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
