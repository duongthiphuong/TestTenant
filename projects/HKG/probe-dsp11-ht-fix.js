/** Bổ sung HT cho DSP_11 nếu lượt trước HT còn Công bố.
 *  node --use-system-ca projects/HKG/probe-dsp11-ht-fix.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('probe-dsp11-ht-fix');
const TOKEN = `${W.RUN_ID}-P${process.pid}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;

function isoNoZ(d) {
  const p2 = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}T${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:00`;
}

async function dialog(p) {
  await p.waitForTimeout(800);
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible').last();
  const b = box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|OK|Có|Bắt đầu|Kết thúc/ }).last();
  const w = W.watch(p);
  if (await b.count()) await b.click({ force: true }).catch(() => null);
  return w;
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await W.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  const adm = await W.session(browser, 'admin_A');
  const p = adm.page;
  const list = await adm.api('GET', `/odata/Meetings?$select=Id&$top=20&$orderby=CreationTime desc`);
  let tpl;
  for (const m of (list.json && list.json.value) || []) {
    const c = (await adm.api('GET', '/api/meeting-config/' + (m.Id || m.id))).json;
    if (c?.meetingInformation?.typeId) { tpl = { typeId: c.meetingInformation.typeId, locationId: c.meetingInformation.locationId }; break; }
  }
  const ids = {};
  for (const a of ['admin_A', 'chu_tri', 'thu_ky']) {
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.acc(a).user));
    ids[a] = who.json?.id;
  }
  const title = `${PRE} DSP_60 HT`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const from = new Date(vn.getTime() + 90e3);
  const to = new Date(from.getTime() + 45 * 60e3);
  const att = [
    { ParticipantType: 1, ParticipantId: ids.admin_A },
    { ParticipantType: 4, ParticipantId: ids.chu_tri },
    { ParticipantType: 5, ParticipantId: ids.thu_ky },
  ];
  const body = {
    MeetingInformation: {
      Title: title, TypeId: tpl.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{ MeetingContentInformation: { Title: title + ' ND', From: isoNoZ(from), To: isoNoZ(to), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att, Order: 0 }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
  const c = await adm.api('POST', '/api/meeting-config/create-and-approve-publish', body);
  console.log('seed', c.status);
  console.log('wait…');
  await p.waitForTimeout(120000);

  async function act(label) {
    await W.searchTitle(p, title);
    const row = W.rowOf(p, title).first();
    await row.locator('button[aria-label="Quản trị"]').click();
    await p.waitForTimeout(2500);
    const btn = p.locator('button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') });
    console.log(label, 'count', await btn.count());
    if (!(await btn.count())) return 'missing';
    const w = W.watch(p);
    await btn.first().click();
    await p.waitForTimeout(700);
    if (await p.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible').count()) await dialog(p);
    const t = await w;
    console.log(label, t);
    return t;
  }

  await act('Bắt đầu phiên họp');
  await p.waitForTimeout(3000);
  let found = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title}')&$select=Id,Title,Status`);
  console.log('after start', found.json?.value);

  await act('Kết thúc phiên họp');
  await p.waitForTimeout(2000);
  found = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title}')&$select=Id,Title,Status`);
  console.log('after end', found.json?.value);

  await W.searchTitle(p, title);
  const text = (await W.rowOf(p, title).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const m = text.match(/Bản nháp|Chờ duyệt|Đang diễn ra|Hoàn thành|Đã diễn ra|Công bố|Từ chối|Bị từ chối|Đã hủy/);
  const label = m ? m[0] : 'không đọc được';
  const dir = path.join(OUT, 'evidence', 'HKG_DSP_11');
  fs.mkdirSync(dir, { recursive: true });
  await p.screenshot({ path: path.join(dir, 'HKG_DSP_11__ht-fix.png') }).catch(() => null);

  // Combine with previous full labels if HT ok
  const prevPath = path.join(__dirname, 'results/probe-dsp11-only-2026-12-02T11-42-45/RESULT.json');
  const prev = JSON.parse(fs.readFileSync(prevPath, 'utf8'));
  const old = (prev.results || []).find((r) => r.id === 'HKG_DSP_11');
  let status = 'FAIL';
  let actual = `HT riêng: nhãn=${label} · dòng="${text.slice(0, 140)}"`;
  if (/Hoàn thành|Đã diễn ra/.test(label) && old) {
    // replace HT:Công bố in previous string
    const fixed = String(old.actual).replace(/HT:Công bố/, `HT:${label}`);
    const ok = /NHAP:Bản nháp/.test(fixed) && /CD:Chờ duyệt/.test(fixed) && /CB:Công bố/.test(fixed)
      && /DDR:Đang diễn ra/.test(fixed) && /DH:Đã hủy/.test(fixed)
      && /TC:(Từ chối|Bị từ chối)/.test(fixed) && /HT:(Hoàn thành|Đã diễn ra)/.test(fixed);
    status = ok ? 'PASS' : 'FAIL';
    actual = fixed + ` · HT-fix=${label}`;
  }
  const row = { id: 'HKG_DSP_11', status, actual, evidence: 'evidence/HKG_DSP_11/HKG_DSP_11__ht-fix.png', htLabel: label };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: [row] }, null, 2));
  console.log(JSON.stringify(row, null, 2));

  // cleanup
  const left = await W.findLike(adm, PRE);
  for (const m2 of left) {
    await adm.api('PUT', `/api/meeting-config/${m2.id}/cancel-request-publish`, { comment: 'x' }).catch(() => null);
  }
  if (left.length) await adm.api('POST', '/api/meeting-config/deletes', left.map((x) => x.id));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
