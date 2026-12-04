/**
 * Thử nghiệm #8482: cấp Meeting.DELETE cho role «Quản lý lịch của đơn vị»,
 * rồi quan_ly xóa phiên — xem có xóa thành công không.
 *   node --use-system-ca projects/HKG/probe-8482-grant-delete.cjs
 */
'use strict';
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const { chromium, BASE, login, seedMeeting, findTemplate, cleanupMeeting, sleep } = L;

const ROLE = 'Quản lý lịch của đơn vị';
const OUT = path.join(
  __dirname,
  `results/probe-8482-grant-delete-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`
);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const toastOf = async (page) =>
  page
    .evaluate(() =>
      [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')]
        .map((e) => e.innerText.trim())
        .filter(Boolean)
        .join(' | ')
    )
    .catch(() => '');

async function readMeetingDelete(adm) {
  const r = await adm.api(
    'GET',
    '/api/permission-management/permissions?providerName=R&providerKey=' + encodeURIComponent(ROLE)
  );
  for (const g of (r.json && r.json.groups) || []) {
    for (const p of g.permissions || []) {
      if (p.name === 'Meeting.DELETE') return p.isGranted;
    }
  }
  return null;
}

(async () => {
  const report = {
    bug: 8482,
    experiment: 'grant Meeting.DELETE then delete',
    role: ROLE,
    started: new Date().toISOString(),
    steps: [],
  };
  const browser = await chromium.launch({ headless: true, args: ['--disable-gpu'] });
  let adm;
  let quanly;
  try {
    adm = await login(browser, 'admin_A');
    const before = await readMeetingDelete(adm);
    report.steps.push({ step: 'before', Meeting_DELETE: before });
    console.log('before Meeting.DELETE=', before);

    const put = await adm.api(
      'PUT',
      '/api/permission-management/permissions?providerName=R&providerKey=' + encodeURIComponent(ROLE),
      { permissions: [{ name: 'Meeting.DELETE', isGranted: true }] }
    );
    console.log('put grant', put.status);
    report.steps.push({ step: 'grant', status: put.status, body: put.json });

    const afterGrant = await readMeetingDelete(adm);
    report.steps.push({ step: 'after_grant', Meeting_DELETE: afterGrant });
    console.log('after Meeting.DELETE=', afterGrant);

    const ids = {};
    for (const a of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'quan_ly']) {
      const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
      if (who.json && who.json.id) ids[a] = who.json.id;
    }
    const tpl = await findTemplate(adm);
    const meet = await seedMeeting(adm, ids, tpl, {
      tag: 'VDP66_GRANT',
      attendees: ['chu_tri', 'thu_ky', 'thanh_vien'],
      tomorrow: { hh: 14, mm: 30 },
    });
    report.meeting = { id: meet.id, title: meet.title };
    console.log('seeded', meet.id, meet.title);

    // fresh login after grant so claims refresh
    quanly = await login(browser, 'quan_ly');
    await quanly.page.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await quanly.page.waitForTimeout(2500);
    const box = quanly.page
      .locator('input[placeholder*="tiêu đề" i], input[placeholder*="Tìm kiếm" i], input[type=search]')
      .first();
    await box.waitFor({ state: 'visible', timeout: 20000 });
    await box.fill(meet.title);
    await box.press('Enter');
    await quanly.page.waitForTimeout(2000);

    const row = quanly.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: meet.title }).first();
    const seen = await row.count();
    let dialogText = '';
    let toast = '';
    let clicked = false;
    let confirmClicked = false;
    if (seen) {
      await row.locator('.ant-checkbox-input').first().check({ force: true }).catch(() => null);
      await quanly.page.waitForTimeout(400);
      const del = quanly.page.locator('button').filter({ hasText: /^\s*Xóa\s*$/ }).first();
      if (await del.count()) {
        await del.click();
        clicked = true;
        await quanly.page.waitForTimeout(1200);
        dialogText = (
          await quanly.page
            .locator(
              '.ant-modal-confirm:visible, .ant-modal-content:visible, .ant-popover:visible, .ant-modal-wrap:visible .ant-modal'
            )
            .last()
            .innerText()
            .catch(() => '')
        ).replace(/\s+/g, ' ');
        toast = await toastOf(quanly.page);
        const primary = quanly.page
          .locator(
            '.ant-popover:visible button.ant-btn-primary, .ant-modal-confirm:visible button.ant-btn-primary, .ant-modal-content:visible button.ant-btn-primary'
          )
          .last();
        if (await primary.count()) {
          await primary.click();
          confirmClicked = true;
          await quanly.page.waitForTimeout(2000);
          toast = [toast, await toastOf(quanly.page)].filter(Boolean).join(' | ');
          const more = (
            await quanly.page
              .locator('.ant-modal-confirm:visible, .ant-modal-content:visible, .ant-popover:visible')
              .last()
              .innerText()
              .catch(() => '')
          ).replace(/\s+/g, ' ');
          if (more) dialogText = (dialogText + ' | ' + more).trim();
        }
      }
    }
    await quanly.page.screenshot({ path: path.join(OUT, 'evidence', 'after_delete.png'), fullPage: true }).catch(() => null);

    await box.fill(meet.title);
    await box.press('Enter');
    await quanly.page.waitForTimeout(2000);
    const stillUi = await quanly.page
      .locator('.ant-table-tbody tr.ant-table-row')
      .filter({ hasText: meet.title })
      .count();

    const filter = "contains(Title,'" + meet.title.replace(/'/g, "''") + "')";
    const left = await adm.api('GET', '/odata/Meetings?$filter=' + encodeURIComponent(filter) + '&$select=Id');
    const nLeft = ((left.json || {}).value || []).length;
    const msg = (dialogText + ' ' + toast).toLowerCase();
    const hasPermWarn = /không (có )?quyền|không thể xóa|không được xóa/.test(msg);
    const successHint = /thành công|đã xóa|xóa thành công/.test(msg);
    const deletedOk = clicked && confirmClicked && nLeft === 0 && !hasPermWarn;

    report.deleteAttempt = {
      seen,
      clicked,
      confirmClicked,
      dialogText,
      toast,
      stillUi,
      nLeft,
      hasPermWarn,
      successHint,
      deletedOk,
    };
    report.conclusion = deletedOk ? 'DELETE_OK' : hasPermWarn ? 'STILL_NO_PERM' : 'DELETE_FAIL';
    console.log('RESULT', JSON.stringify(report.deleteAttempt, null, 2));
    console.log('CONCLUSION', report.conclusion);

    if (nLeft > 0) {
      try {
        await cleanupMeeting(adm, meet.id, meet.title);
        console.log('cleanup done');
      } catch (e) {
        console.log('cleanup', e.message);
      }
    } else {
      console.log('already deleted by quan_ly — no cleanup needed');
    }
  } catch (e) {
    console.error('ERR', e);
    report.error = String((e && e.message) || e);
    report.conclusion = 'BLOCKED';
  }

  report.finished = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('OUT', OUT);
  if (quanly) await quanly.ctx.close().catch(() => null);
  if (adm) await adm.ctx.close().catch(() => null);
  await browser.close();
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
