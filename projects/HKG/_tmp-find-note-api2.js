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
  const def = await ct.api('GET', '/api/abp/api-definition');
  const mods = def.json && def.json.modules;
  if (!mods) {
    console.log('no modules', Object.keys(def.json || {}));
    await browser.close();
    return;
  }
  const interesting = [];
  for (const [modName, mod] of Object.entries(mods)) {
    for (const [cName, ctrl] of Object.entries(mod.controllers || {})) {
      for (const [aName, act] of Object.entries(ctrl.actions || {})) {
        const blob = (cName + ' ' + aName + ' ' + (act.url || '')).toLowerCase();
        if (/note|ghi|memo|comment|annotation|remark|sticky|pad/.test(blob)) {
          interesting.push({ mod: modName, controller: cName, action: aName, method: act.httpMethod, url: act.url });
        }
      }
    }
  }
  console.log('interesting', JSON.stringify(interesting, null, 2));

  // Also list all urls containing meeting
  const meetingApis = [];
  for (const [modName, mod] of Object.entries(mods)) {
    for (const [cName, ctrl] of Object.entries(mod.controllers || {})) {
      for (const [aName, act] of Object.entries(ctrl.actions || {})) {
        if (/meeting/i.test(act.url || '') && /get|list|by/i.test(aName)) {
          meetingApis.push(act.httpMethod + ' ' + act.url);
        }
      }
    }
  }
  console.log('sample meeting GET urls', meetingApis.filter((u) => /note|comment|chat|message|event|feed/i.test(u)).slice(0, 40));
  console.log('all meeting urls with chat/message/event', meetingApis.filter((u) => /chat|message|event|feed|discuss/i.test(u)).slice(0, 40));

  // Status map
  const cfg = await ct.api('GET', '/api/meeting-config/' + MID);
  console.log('status raw', cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.status);
  console.log('title', cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.title);

  // Try SignalR hubs list from app config
  const app = await ct.api('GET', '/api/abp/application-configuration');
  const setting = app.json && app.json.setting && app.json.setting.values;
  if (setting) {
    const noteSettings = Object.keys(setting).filter((k) => /note|comment/i.test(k));
    console.log('settings', noteSettings.slice(0, 20));
  }

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
