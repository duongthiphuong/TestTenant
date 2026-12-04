/**
 * Recheck ADO #8482 / HKG_VDP_66 — quan_ly bấm Xóa.
 * Dev: hộp «không thể xóa / không có quyền», không toast rỗng; phiên giữ.
 *   node --use-system-ca projects/HKG/probe-8482-vdp66.cjs
 */
'use strict';
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const { chromium, BASE, RUN_ID, login, seedMeeting, findTemplate, cleanupMeeting, sleep } = L;

const OUT = path.join(__dirname, `results/probe-8482-vdp66-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const shot = async (page, name) => {
  const f = path.join(OUT, 'evidence', name + '.png');
  await page.screenshot({ path: f, fullPage: true }).catch(() => null);
  return f;
};

async function openMeetings(p) {
  await p.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  await p.getByText(/Danh sách phiên họp/).first().waitFor({ timeout: 20000 }).catch(() => null);
}

async function searchTitle(p, title) {
  const box = p.locator('input[placeholder*="tiêu đề" i], input[placeholder*="Tìm kiếm" i], input[type=search]').first();
  await box.waitFor({ state: 'visible', timeout: 20000 });
  await box.click({ force: true });
  await box.fill('');
  await box.fill(title);
  await box.press('Enter');
  await p.waitForTimeout(2000);
}

const toastOf = async (page) =>
  page
    .evaluate(() =>
      [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')]
        .map((e) => e.innerText.trim())
        .filter(Boolean)
        .join(' | ')
    )
    .catch(() => '');

(async () => {
  const report = { bug: 8482, caseId: 'HKG_VDP_66', url: BASE, runId: RUN_ID, started: new Date().toISOString(), results: [] };
  const rec = (id, status, actual, extra = {}) => {
    report.results.push({ id, status, actual, ...extra, at: new Date().toISOString() });
    console.log(`[${status}] ${id} — ${String(actual).slice(0, 240)}`);
  };

  const browser = await chromium.launch({ headless: true, args: ['--disable-gpu'] });
  let adm, quanly;
  try {
    adm = await login(browser, 'admin_A');
    await sleep(800);
    quanly = await login(browser, 'quan_ly');
  } catch (e) {
    console.error('login ERR', e.message);
    report.conclusion = 'BLOCKED';
    report.error = e.message;
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
    await browser.close();
    process.exit(0);
  }

  const ids = {};
  for (const a of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'quan_ly']) {
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
    if (who.json?.id) ids[a] = who.json.id;
  }
  const tpl = await findTemplate(adm);
  const cleanups = [];

  try {
    const mW = await seedMeeting(adm, ids, tpl, { tag: 'VDP66_W', attendees: ['chu_tri'], tomorrow: { hh: 9, mm: 10 } });
    cleanups.push(() => cleanupMeeting(adm, mW.id, mW.title));
    await openMeetings(adm.page);
    await searchTitle(adm.page, mW.title);
    const nW = await adm.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: mW.title }).count();
    await shot(adm.page, 'W_admin');
    rec('WITNESS_ADMIN_LIST', nW > 0 ? 'PASS' : 'FAIL', `admin thấy n=${nW}`);
    if (nW === 0) {
      report.conclusion = 'BLOCKED';
      throw new Error('witness');
    }

    await sleep(1500);
    const meet = await seedMeeting(adm, ids, tpl, { tag: 'VDP66', attendees: ['chu_tri', 'thu_ky', 'thanh_vien'], tomorrow: { hh: 11, mm: 20 } });
    cleanups.push(() => cleanupMeeting(adm, meet.id, meet.title));

    await openMeetings(quanly.page);
    await searchTitle(quanly.page, meet.title);
    const row = quanly.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: meet.title }).first();
    const seen = await row.count();
    let dialogText = '';
    let toast = '';
    let clicked = false;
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
            .locator('.ant-modal-confirm:visible, .ant-modal-content:visible, .ant-popover:visible, .ant-modal-wrap:visible .ant-modal')
            .last()
            .innerText()
            .catch(() => '')
        ).replace(/\s+/g, ' ');
        toast = await toastOf(quanly.page);
        const primary = quanly.page
          .locator('.ant-popover:visible button.ant-btn-primary, .ant-modal-confirm:visible button.ant-btn-primary, .ant-modal-content:visible button.ant-btn-primary')
          .last();
        if (await primary.count()) {
          await primary.click();
          await quanly.page.waitForTimeout(1500);
          toast = [toast, await toastOf(quanly.page)].filter(Boolean).join(' | ');
          const more = (
            await quanly.page.locator('.ant-modal-confirm:visible, .ant-modal-content:visible, .ant-popover:visible').last().innerText().catch(() => '')
          ).replace(/\s+/g, ' ');
          if (more) dialogText = (dialogText + ' | ' + more).trim();
        }
      }
    }
    await shot(quanly.page, 'VDP66_quan_ly');
    const left = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${meet.title.replace(/'/g, "''")}')&$select=Id`);
    const nLeft = ((left.json || {}).value || []).length;
    const msg = (dialogText + ' ' + toast).toLowerCase();
    const hasPermWarn = /không (có )?quyền|không thể xóa|không được xóa/.test(msg);
    const emptyToastBug = clicked && !String(dialogText).trim() && !String(toast).trim();
    const pass = seen > 0 && clicked && hasPermWarn && !emptyToastBug && nLeft >= 1;
    rec(
      'HKG_VDP_66',
      !seen ? 'BLOCKED' : pass ? 'PASS' : 'FAIL',
      `seen=${seen} clicked=${clicked} · msg«${(dialogText + ' / ' + toast).slice(0, 200)}» · còn=${nLeft} · permWarn=${hasPermWarn} · empty=${emptyToastBug}`,
      { dialogText, toast, nLeft }
    );
    report.conclusion = !seen ? 'BLOCKED' : pass ? 'PASS_ONCE' : 'REOPEN';
  } catch (e) {
    console.error('ERR', e.message);
    if (!report.conclusion) report.conclusion = 'BLOCKED';
    report.error = e.message;
  }

  for (const fn of cleanups.reverse()) {
    try {
      await fn();
    } catch (e) {
      console.error('cleanup', e.message);
    }
  }
  report.finished = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('OUT', OUT);
  console.log('CONCLUSION', report.conclusion);
  if (quanly) await quanly.ctx.close().catch(() => null);
  if (adm) await adm.ctx.close().catch(() => null);
  await browser.close();
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
