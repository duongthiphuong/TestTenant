/** Probe đóng Unconfirmed HKG_DSP_74 / HKG_DSP_76 (seed API; UI panel path mới).
 *  node --use-system-ca projects/HKG/probe-confirm-dsp-74-76.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib.js');

const OUT = W.startRun('probe-confirm-dsp-74-76');
const R = [];
const TOKEN = `${W.RUN_ID}-P${process.pid}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;

const rec = (id, status, actual, evidence, extra = {}) => {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 320));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
  return row;
};

async function shot(p, id, n) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${n}.png`);
  await p.screenshot({ path: f }).catch(() => null);
  return path.relative(OUT, f);
}

function isoNoZ(d) {
  const p2 = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}T${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:00`;
}

async function template(adm) {
  const list = await adm.api('GET', `/odata/Meetings?$select=Id&$top=30&$orderby=CreationTime desc`);
  for (const m of (list.json && list.json.value) || []) {
    const c = (await adm.api('GET', '/api/meeting-config/' + (m.Id || m.id))).json;
    const mi = c && c.meetingInformation;
    if (mi && mi.typeId && mi.locationId) return { typeId: mi.typeId, locationId: mi.locationId };
  }
  throw new Error('không tìm được typeId/locationId mẫu');
}

async function seedDraft(adm, tag) {
  const tpl = await template(adm);
  const title = `${PRE} ${tag}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const from = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0));
  const to = new Date(from.getTime() + 2 * 3600e3);
  const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.acc('admin_A').user));
  const adminId = who.json && who.json.id;
  if (!adminId) throw new Error('không lấy được admin id');
  const att = [{ ParticipantType: 1, ParticipantId: adminId }];
  const body = {
    MeetingInformation: {
      Title: title, TypeId: tpl.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: tpl.locationId,
      Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{
      MeetingContentInformation: { Title: `${PRE} ND1`, From: isoNoZ(from), To: isoNoZ(to), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 },
      NewMeetingAttendees: att, Order: 0,
    }],
    NewMeetingAttendees: att,
    UpdateType: 0,
  };
  const c = await adm.api('POST', '/api/meeting-config', body);
  const found = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title}')&$select=Id,Title,Status`);
  const v = ((found.json && found.json.value) || [])[0];
  const id = v && (v.Id || v.id);
  if (!id) throw new Error(`seed fail ${c.status} ${JSON.stringify(c.json || c.text).slice(0, 220)}`);
  return { id, title, createStatus: c.status };
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  let browser;
  let adm;
  try {
    browser = await W.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined, args: ['--disable-gpu'] });
    adm = await W.session(browser, 'admin_A');
    const p = adm.page;

    const m = await seedDraft(adm, 'DSP_74');
    await W.searchTitle(p, m.title);
    const row = W.rowOf(p, m.title).first();
    if (!(await row.count())) {
      rec('HKG_DSP_74', 'BLOCKED', `seed ok id=${m.id} nhưng lưới không thấy «${m.title}»`, await shot(p, 'HKG_DSP_74', 'no-row'), { blockedCause: 'TOOL' });
    } else {
      await row.locator('button[aria-label="Quản trị"]').click();
      await p.waitForTimeout(3000);
      const url = new URL(p.url());
      const body = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
      const ev = await shot(p, 'HKG_DSP_74', 'ket-qua');
      const pathHasId = url.pathname.includes(m.id) || /\/administration\/?$/.test(url.pathname);
      const qsId = url.searchParams.get('administrationMeetingId');
      const titleHit = body.includes(m.title.slice(0, 24)) || body.includes(TOKEN);
      const tabsOk = /Tài liệu/.test(body) && /Thành phần/.test(body);
      const ok = titleHit && tabsOk && (pathHasId || qsId === m.id);
      rec('HKG_DSP_74', ok ? 'PASS' : 'FAIL',
        `URL=${url.pathname + url.search} · pathHasId=${pathHasId} · qsId=${qsId} · tiêu đề=${titleHit} · tabs=${tabsOk} · (UI mới: /meetings/<id>/administration thay query administrationMeetingId)`,
        ev);
    }

    await W.sweepApi(adm, PRE, []);
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2000);
    const inp = p.locator('input[type=search], input[placeholder*="Tìm"]').first();
    if (await inp.count()) { await inp.fill(''); await inp.press('Enter'); await p.waitForTimeout(1200); }

    const notes = [];
    for (const gid of ['00000000-0000-0000-0000-000000000001', 'abc']) {
      await p.goto(W.BASE + '/admin/meetings?administrationMeetingId=' + gid, { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(2000);
      const bodyQ = (await p.locator('.ant-layout-content').innerText().catch(() => '')).replace(/\s+/g, ' ');
      const fiveQ = /Internal Server Error|Exception|stack/i.test(bodyQ);
      const panelQ = /Thành phần tham dự/.test(bodyQ) && /Tài liệu/.test(bodyQ);

      await p.goto(W.BASE + '/admin/meetings/' + gid + '/administration', { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(2000);
      const bodyP = (await p.locator('.ant-layout-content').innerText().catch(() => '')).replace(/\s+/g, ' ');
      const fiveP = /Internal Server Error|Exception|stack/i.test(bodyP);
      const panelP = /Thành phần tham dự/.test(bodyP) && /Tài liệu/.test(bodyP);
      notes.push(`${gid}: 5xxQ=${fiveQ} 5xxP=${fiveP} panelQ=${panelQ} panelP=${panelP} url=${p.url().replace(W.BASE, '')}`);
      await shot(p, 'HKG_DSP_76', gid.slice(0, 8));
    }
    const ok76 = notes.every((n) => /5xxQ=false/.test(n) && /5xxP=false/.test(n) && /panelQ=false/.test(n) && /panelP=false/.test(n));
    rec('HKG_DSP_76', ok76 ? 'PASS' : 'FAIL', notes.join(' · '), await shot(p, 'HKG_DSP_76', 'ket-qua'));
  } catch (e) {
    console.error('FATAL', e.stack || e.message);
    if (!R.some((r) => r.id === 'HKG_DSP_74')) rec('HKG_DSP_74', 'BLOCKED', String(e.message).slice(0, 220), null, { blockedCause: 'TOOL' });
  } finally {
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), ['# probe DSP_74/76', '', ...R.map((r) => `- **${r.id}** ${r.status}: ${r.actual}`)].join('\n'));
    console.log('OUT', OUT);
    if (browser) await browser.close().catch(() => null);
  }
})();
