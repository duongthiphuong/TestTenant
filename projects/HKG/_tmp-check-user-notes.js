'use strict';
/** Đọc API cho phiên user đang headed — xem ghi chú đã vào backend chưa. */
const fs = require('fs');
const path = require('path');
const L = require('./w3-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const MID = process.argv[2] || '0498243a-b470-0618-ac39-a07d77351126';

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(edge) ? edge : undefined,
  });
  const ct = await L.login(browser, 'chu_tri');
  const adm = await L.login(browser, 'admin_A');

  const paths = [
    `/api/MeetingEvents/GetByMeetingId?meetingId=${MID}`,
    `/api/MeetingEvents/GetByMeetingId?MeetingId=${MID}`,
    `/api/MeetingEvents/GetByMeetingId/${MID}`,
    `/api/meeting-events?meetingId=${MID}`,
    `/api/meeting-information/${MID}`,
  ];

  for (const who of [ct, adm]) {
    console.log('\n=== alias', who.alias, '===');
    for (const p of paths) {
      const r = await who.api('GET', p);
      const j = r.json;
      const text = JSON.stringify(j != null ? j : r.text).slice(0, 800);
      console.log(r.status, p);
      console.log(text);
    }
  }

  // ABP actions for MeetingEvents
  const def = await ct.api('GET', '/api/abp/api-definition');
  const hits = [];
  for (const mod of Object.values((def.json && def.json.modules) || {})) {
    for (const [cName, ctrl] of Object.entries(mod.controllers || {})) {
      if (!/event|note|comment|memo|chat|message/i.test(cName)) continue;
      for (const [aName, act] of Object.entries(ctrl.actions || {})) {
        hits.push({ cName, aName, method: act.httpMethod, url: act.url });
      }
    }
  }
  console.log('\ncontrollers event/note/comment:', JSON.stringify(hits, null, 2));

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
