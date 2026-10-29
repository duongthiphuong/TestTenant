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
  const hits = [];
  ct.page.on('response', async (res) => {
    const u = res.url();
    if (!/note|comment|memo|ghi|personal/i.test(u) && !/\/api\//.test(u)) return;
    if (!/note|comment|memo|Note|Comment/i.test(u)) return;
    let body = '';
    try { body = (await res.text()).slice(0, 400); } catch (_) {}
    hits.push({ status: res.status(), method: res.request().method(), url: u.replace(L.BASE, ''), body });
  });

  // Probe known-ish endpoints as chu_tri
  const probes = [
    `/api/meeting-note/by-meeting/${MID}`,
    `/api/meeting-notes/by-meeting/${MID}`,
    `/api/meeting-note?meetingId=${MID}`,
    `/api/MeetingNotes?meetingId=${MID}`,
    `/api/app/meeting-note?MeetingId=${MID}`,
    `/api/meeting-config/${MID}/notes`,
    `/odata/MeetingNotes?$filter=meetingId eq ${MID}`,
    `/odata/MeetingNotes?$top=50`,
    `/api/personal-notes?meetingId=${MID}`,
    `/api/meeting-attendee-notes?meetingId=${MID}`,
  ];
  console.log('MID', MID);
  for (const p of probes) {
    const r = await ct.api('GET', p);
    const preview = JSON.stringify(r.json != null ? r.json : r.text || '').slice(0, 350);
    console.log('GET', r.status, p, preview);
  }

  // Open room and listen while loading notes UI
  await ct.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${MID}`, { waitUntil: 'domcontentloaded' });
  await ct.page.waitForTimeout(2500);
  await ct.page.getByRole('button', { name: /Tham gia phiên họp/ }).first().click({ timeout: 10000 }).catch(() => null);
  await ct.page.waitForTimeout(4000);
  const loc = ct.page.locator('button:has([aria-label="edit"])');
  const n = await loc.count();
  if (n) await loc.last().click().catch(() => null);
  await ct.page.waitForTimeout(3000);
  console.log('network hits', JSON.stringify(hits, null, 2));
  console.log('url', ct.page.url());
  console.log('has Gui ghi chu', await ct.page.getByRole('button', { name: /Gửi ghi chú/ }).count());

  // If composer exists, send a probe note and capture POST
  if (await ct.page.getByRole('button', { name: /Gửi ghi chú/ }).count()) {
    const ta = ct.page.locator('textarea:visible').last();
    const marker = 'QA-AUTOTEST PROBE-NOTE ' + Date.now();
    if (await ta.count()) await ta.fill(marker);
    else {
      await ct.page.locator('[contenteditable="true"]:visible').last().click().catch(() => null);
      await ct.page.keyboard.insertText(marker);
    }
    await ct.page.getByRole('button', { name: /Gửi ghi chú/ }).first().click();
    await ct.page.waitForTimeout(3000);
    console.log('after send hits', JSON.stringify(hits.slice(-10), null, 2));
  }

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
