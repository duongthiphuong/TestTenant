/**
 * Probe ENV/DATA PLP: env + phiếu seed API + gắn phiếu UI (sau harden Sửa/Edit).
 *   node --use-system-ca projects/HKG/probe-plp-seed-env.js
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const L = require('./w5-lib');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-plp-seed-env-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}

(async () => {
  const report = { t0: new Date().toISOString(), base: L.BASE, api: L.API };
  const browser = await chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const origin = new URL(adm.page.url()).origin;
  report.origin = origin;
  report.loginOk = origin === L.BASE;
  log(`[1] login origin=${origin} ok=${report.loginOk}`);
  if (!report.loginOk) throw new Error('ENV: sai origin');

  const ids = await L.userIds(adm);
  const tpl = await L.findTemplate(adm);
  report.ids = Object.keys(ids);
  report.tpl = tpl && (tpl.id || tpl.Id || tpl.name || tpl);
  log(`[2] ids=${report.ids.join(',')} tpl=${JSON.stringify(report.tpl)}`);

  // sweep leftover from prior probe
  await L.sweep(adm, `QA-AUTOTEST PLP_SEED`);

  const titleInd = `QA-AUTOTEST PLP_SEED ${L.RUN_ID} IND`;
  const created = await adm.api('POST', '/api/survey', L.surveyBody(ids, { title: titleInd }));
  report.createInd = { status: created.status, id: created.json && created.json.id, text: String(created.text || '').slice(0, 240) };
  log(`[3] POST /api/survey status=${created.status} id=${report.createInd.id}`);

  const odata = await adm.api(
    'GET',
    `/odata/SurveyList?$top=20&$filter=startswith(content,'QA-AUTOTEST PLP_SEED ${L.RUN_ID}')&$select=id,content,status,linkItemName`
  );
  report.odataInd = ((odata.json || {}).value || []).map((x) => ({
    id: x.id, content: x.content, status: x.status, linkItemName: x.linkItemName,
  }));
  log(`[4] odata=${JSON.stringify(report.odataInd)}`);

  const meeting = await L.seedMeeting(adm, ids, tpl, { tag: 'PLP_SEED', tomorrow: { hh: 10 }, durMin: 60 });
  report.meeting = { id: meeting.id, title: meeting.title, statusAfter: meeting.statusAfter };
  log(`[5] meeting ${meeting.statusAfter} ${meeting.id}`);

  const opened = await L.openMeetingEdit(adm.page, meeting);
  report.openEdit = opened;
  const tabs = await adm.page.locator('.ant-tabs-tab').allInnerTexts().catch(() => []);
  report.tabs = tabs.map((t) => String(t).replace(/\s+/g, ' ').trim());
  log(`[6] openEdit=${opened} tabs=${JSON.stringify(report.tabs)}`);
  await adm.page.screenshot({ path: path.join(OUT, 'shots', '01-edit.png'), fullPage: true }).catch(() => null);

  const titleLink = `QA-AUTOTEST PLP_SEED ${L.RUN_ID} LINK`;
  let uiOut = null;
  let uiErr = null;
  try {
    uiOut = await L.createSurveyInMeetingUI(adm.page, meeting, titleLink);
  } catch (e) {
    uiErr = String(e && e.message || e).split('\n')[0].slice(0, 400);
  }
  report.createInMeetingUI = { out: uiOut, err: uiErr };
  log(`[7] createUI err=${uiErr || 'none'} put=${JSON.stringify(uiOut && uiOut.put)} toasts=${JSON.stringify(uiOut && uiOut.toasts)}`);
  await adm.page.screenshot({ path: path.join(OUT, 'shots', '02-after-ui.png'), fullPage: true }).catch(() => null);

  const linked = await adm.api(
    'GET',
    `/odata/SurveyList?$top=30&$filter=startswith(content,'QA-AUTOTEST PLP_SEED ${L.RUN_ID}')&$select=id,content,status,linkItemName`
  );
  report.after = ((linked.json || {}).value || []).map((x) => ({
    id: x.id, content: x.content, status: x.status, linkItemName: x.linkItemName,
  }));
  log(`[8] after=${JSON.stringify(report.after)}`);

  const sweep = await L.sweep(adm, `QA-AUTOTEST PLP_SEED ${L.RUN_ID}`);
  const cleanM = await L.cleanupMeeting(adm, meeting.id, meeting.title);
  report.cleanup = { sweep, meetingLeft: cleanM.left };
  log(`[9] cleanup left survey=${sweep.left} meeting=${cleanM.left}`);

  const linkedOk = report.after.some((r) => r.content === titleLink && /^Phiên họp/.test(r.linkItemName || ''));
  report.verdict =
    report.loginOk &&
    String(meeting.statusAfter) === 'ANNOUNCED' &&
    report.createInd.id &&
    opened &&
    !uiErr &&
    linkedOk
      ? 'OK'
      : 'NEED_FIX';
  report.linkedOk = linkedOk;
  report.t1 = new Date().toISOString();
  log(`[VERDICT] ${report.verdict} linkedOk=${linkedOk}`);
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  await browser.close();
  console.log('OUT', OUT);
  process.exit(report.verdict === 'OK' ? 0 : 3);
})().catch((e) => {
  console.error('FATAL', e);
  fs.writeFileSync(path.join(OUT, 'FATAL.json'), String(e && e.stack || e));
  process.exit(1);
});
