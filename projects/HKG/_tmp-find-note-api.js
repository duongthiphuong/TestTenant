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
  const raw = JSON.stringify(def.json || {});
  const keys = [...raw.matchAll(/"(\/?api\/[^"]*[Nn]ote[^"]*)"/g)].map((m) => m[1]);
  const uniq = [...new Set(keys)].slice(0, 100);
  console.log('api-definition note paths:', uniq.length ? uniq.join('\n') : '(none)');

  // Also controllers containing Note
  const controllers = Object.keys((def.json && def.json.modules) || {});
  const noteMods = [];
  for (const [mod, body] of Object.entries((def.json && def.json.modules) || {})) {
    const s = JSON.stringify(body);
    if (/note/i.test(s)) noteMods.push(mod);
  }
  console.log('modules with note:', noteMods.join(', ') || '(none)');

  // Dump controllers matching
  for (const mod of noteMods.slice(0, 10)) {
    const controllers = Object.keys(((def.json.modules[mod] || {}).controllers) || {});
    const hit = controllers.filter((c) => /note|comment|memo/i.test(c));
    console.log('mod', mod, 'controllers', hit.join(' | ') || controllers.slice(0, 15).join(' | '));
    for (const c of hit) {
      const ctrl = def.json.modules[mod].controllers[c];
      const actions = Object.keys(ctrl.actions || {});
      for (const a of actions) {
        const act = ctrl.actions[a];
        console.log(' ', a, act.httpMethod, act.url);
      }
    }
  }

  // Try meeting status
  const cfg = await ct.api('GET', '/api/meeting-config/' + MID);
  console.log('meeting status', cfg.status, cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.status);

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
