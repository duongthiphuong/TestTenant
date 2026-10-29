'use strict';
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
    `/api/meeting/${MID}/personal-note`,
    `/api/meeting/${MID}/personal-notes`,
    `/api/MeetingEvent?MeetingId=${MID}`,
    `/api/MeetingEvents/GetByMeetingId?meetingId=${MID}`,
    `/api/meeting/${MID}/meeting-support-request/note`,
  ];

  for (const who of [ct, adm]) {
    console.log('\n===', who.alias, '===');
    for (const p of paths) {
      const r = await who.api('GET', p);
      const raw = r.json != null ? JSON.stringify(r.json, null, 2) : String(r.text || '');
      console.log(r.status, p);
      console.log(raw.slice(0, 1500));
    }
  }

  // Extract create/list signatures from bundle near personal-note
  await ct.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' });
  const src = await ct.page.evaluate(() => {
    const s = [...document.scripts].map((x) => x.src).find((u) => /app-.*\.js/.test(u));
    return s;
  });
  const txt = await (await ct.page.request.get(src)).text();
  const keys = ['personal-note', 'personal-notes', 'MeetingEvent', 'Gửi ghi chú', 'createPersonalNote', 'PersonalNote'];
  for (const k of keys) {
    let i = 0;
    let n = 0;
    while ((i = txt.indexOf(k, i)) >= 0 && n < 4) {
      console.log('\nNEAR', k, '->', txt.slice(Math.max(0, i - 100), i + 220).replace(/\s+/g, ' '));
      i += k.length;
      n++;
    }
  }

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
