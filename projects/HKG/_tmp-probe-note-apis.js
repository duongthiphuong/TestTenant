'use strict';
/** Quét mọi API liên quan ghi chú / event / chat cho 1 meeting cụ thể. */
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

  const def = await ct.api('GET', '/api/abp/api-definition');
  const hits = [];
  for (const [modName, mod] of Object.entries((def.json && def.json.modules) || {})) {
    for (const [cName, ctrl] of Object.entries(mod.controllers || {})) {
      const blob = (cName + ' ' + Object.keys(ctrl.actions || {}).join(' ')).toLowerCase();
      if (!/event|note|comment|memo|chat|message|annotation|discuss|feed|pad|sticky|remark/i.test(blob + ' ' + Object.values(ctrl.actions || {}).map((a) => a.url || '').join(' '))) continue;
      for (const [aName, act] of Object.entries(ctrl.actions || {})) {
        hits.push({ mod: modName, cName, aName, method: act.httpMethod, url: act.url });
      }
    }
  }
  console.log('=== controllers matching note/event/chat ===');
  console.log(JSON.stringify(hits, null, 2));

  // MeetingEvents variants
  const tryGets = [
    `/api/MeetingEvents/GetByMeetingId?meetingId=${MID}`,
    `/api/MeetingEvents/GetByMeetingId?MeetingId=${MID}`,
    `/api/app/meeting-events?MeetingId=${MID}`,
    `/api/app/meeting-event?MeetingId=${MID}`,
    `/api/meeting-events/by-meeting-id/${MID}`,
    `/api/meeting-events?MeetingId=${MID}`,
    `/api/meeting-information/${MID}`,
    `/api/meeting-config/${MID}`,
    `/api/app/document-viewer/annotations?meetingId=${MID}`,
    `/api/app/document-viewer/annotations?MeetingId=${MID}`,
  ];

  // Also try any GET url from hits that looks listable
  for (const h of hits) {
    if (h.method !== 'GET') continue;
    let u = '/' + (h.url || '').replace(/^\//, '');
    if (u.includes('{')) {
      u = u.replace(/\{id\}/gi, MID).replace(/\{meetingId\}/gi, MID).replace(/\{[^}]+\}/g, MID);
    }
    if (!tryGets.includes(u) && /meeting|event|note|comment|annotation/i.test(u)) {
      tryGets.push(u);
      tryGets.push(u + (u.includes('?') ? '&' : '?') + 'meetingId=' + MID);
      tryGets.push(u + (u.includes('?') ? '&' : '?') + 'MeetingId=' + MID);
    }
  }

  console.log('\n=== GET probes (chu_tri) ===');
  for (const p of tryGets) {
    const r = await ct.api('GET', p);
    const raw = r.json != null ? JSON.stringify(r.json) : String(r.text || '');
    const short = raw.slice(0, 400);
    const hasContent =
      (Array.isArray(r.json) && r.json.length > 0) ||
      (r.json && Array.isArray(r.json.items) && r.json.items.length > 0) ||
      (r.json && r.json.result && Array.isArray(r.json.result) && r.json.result.length) ||
      /QA-AUTOTEST|ghi chú|note|content|message/i.test(raw);
    if (r.status !== 404 || hasContent) {
      console.log(r.status, hasContent ? 'HAS_DATA' : 'empty/err', p);
      console.log(' ', short);
    }
  }

  // Status
  const cfg = await ct.api('GET', `/api/meeting-config/${MID}`);
  const mi = cfg.json && cfg.json.meetingInformation;
  console.log('\nmeeting', mi && mi.title, 'status', mi && mi.status, 'id', MID);

  // Search MeetingEvents create action signatures
  for (const h of hits.filter((x) => /MeetingEvent/i.test(x.cName))) {
    console.log('ME action', h.method, h.url, h.aName);
  }

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
