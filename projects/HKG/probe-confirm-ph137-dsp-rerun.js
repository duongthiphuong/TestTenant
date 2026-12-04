/** Rerun PH_137 + DSP_11 (fix reject/cancel). Giữ DSP_12/33 từ lượt trước nếu đã đo.
 *  node --use-system-ca projects/HKG/probe-confirm-ph137-dsp-rerun.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib.js');
const L = require('./run-p0-lib.js');

const OUT = W.startRun('probe-confirm-ph137-dsp-rerun');
const R = [];
const TOKEN = `${W.RUN_ID}-P${process.pid}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;

const rec = (id, status, actual, evidence, extra = {}) => {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 340));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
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

async function dialog(p, reason) {
  await p.waitForTimeout(900);
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible').last();
  const text = (await box.innerText().catch(() => '')).replace(/\s+/g, ' ');
  const ta = box.locator('textarea, input[type=text]');
  if (reason && (await ta.count())) await ta.last().fill(reason);
  // nút primary có thể disabled tới khi nhập lý do — ưu tiên nút có chữ, force nếu cần
  let b = box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|OK|Có|Từ chối|Bắt đầu|Kết thúc|Hủy phiên/ }).last();
  if (!(await b.count())) b = box.locator('button.ant-btn-primary:not([disabled])').last();
  const w = W.watch(p);
  if (await b.count()) await b.click({ force: true }).catch(() => null);
  const toast = await w;
  await p.waitForTimeout(1500);
  return { text, toast };
}

async function template(adm) {
  const list = await adm.api('GET', `/odata/Meetings?$select=Id&$top=40&$orderby=CreationTime desc`);
  for (const m of (list.json && list.json.value) || []) {
    const c = (await adm.api('GET', '/api/meeting-config/' + (m.Id || m.id))).json;
    const mi = c && c.meetingInformation;
    if (mi && mi.typeId && mi.locationId) return { typeId: mi.typeId, locationId: mi.locationId };
  }
  throw new Error('no template');
}

async function resolveIds(adm) {
  const ids = {};
  for (const alias of ['admin_A', 'chu_tri', 'thu_ky']) {
    const a = W.acc(alias);
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(a.user));
    if (who.json && who.json.id) ids[alias] = who.json.id;
  }
  return ids;
}

function meetBody(title, tpl, ids, from, to) {
  const typeOf = { chu_tri: 4, thu_ky: 5, admin_A: 1 };
  const att = ['admin_A', 'chu_tri', 'thu_ky'].filter((a) => ids[a]).map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: ids[a] }));
  return {
    MeetingInformation: {
      Title: title, TypeId: tpl.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{ MeetingContentInformation: { Title: title + ' ND1', From: isoNoZ(from), To: isoNoZ(to), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att, Order: 0 }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
}

async function findTitle(adm, title) {
  const found = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title.replace(/'/g, "''")}')&$select=Id,Title,Status`);
  return ((found.json && found.json.value) || []).map((m) => ({ id: m.Id || m.id, title: m.Title || m.title, status: m.Status ?? m.status }))[0];
}

async function seed(adm, tag, endpoint, soon = false) {
  const tpl = await template(adm);
  const ids = await resolveIds(adm);
  const title = `${PRE} ${tag}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  let from, to;
  if (soon) { from = new Date(vn.getTime() + 2 * 60e3); to = new Date(from.getTime() + 40 * 60e3); }
  else { from = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0)); to = new Date(from.getTime() + 2 * 3600e3); }
  const c = await adm.api('POST', endpoint, meetBody(title, tpl, ids, from, to));
  const row = await findTitle(adm, title);
  if (!row) return { title, fail: `${endpoint} ${c.status} ${JSON.stringify(c.json || c.text).slice(0, 140)}` };
  return { ...row, title, createStatus: c.status };
}

async function labelOf(p, title) {
  await W.searchTitle(p, title);
  const st = await W.rowOf(p, title).first().innerText().catch(() => '');
  const m = st.replace(/\s+/g, ' ').match(/Bản nháp|Chờ duyệt|Đang diễn ra|Hoàn thành|Đã diễn ra|Công bố|Từ chối|Bị từ chối|Đã hủy/);
  return m ? m[0] : 'không đọc được';
}

async function panelAction(p, title, label) {
  await W.searchTitle(p, title);
  const row = W.rowOf(p, title).first();
  if (!(await row.count())) return 'không thấy dòng';
  await row.locator('button[aria-label="Quản trị"]').click();
  await p.waitForTimeout(2500);
  const btn = p.locator('button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') });
  if (!(await btn.count())) return 'không thấy «' + label + '»';
  const w = W.watch(p);
  await btn.first().click();
  await p.waitForTimeout(700);
  if (await p.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible').count()) await dialog(p, null);
  return (await w) || ('đã bấm ' + label);
}

async function forceCleanup(adm, prefix) {
  for (let k = 0; k < 4; k++) {
    const left = await W.findLike(adm, prefix);
    if (!left.length) return 0;
    for (const m of left) {
      await adm.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, { comment: 'QA cleanup' }).catch(() => null);
      // try cancel published via API if exists
      await adm.api('PUT', `/api/meeting-config/${m.id}/cancel`, { comment: 'QA cleanup' }).catch(() => null);
    }
    await adm.api('POST', '/api/meeting-config/deletes', left.map((m) => m.id));
    await new Promise((r) => setTimeout(r, 800));
  }
  return (await W.findLike(adm, prefix)).length;
}

async function runPH137(browser) {
  const adm = await W.session(browser, 'admin_A');
  const p1 = adm.page;
  const name = `QA-AUTOTEST PH_137 ${TOKEN}`;
  // create room via UI on rooms page
  await p1.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' });
  await p1.waitForTimeout(1500);
  await p1.locator('button:has-text("Thêm mới")').last().click();
  await p1.waitForTimeout(900);
  await p1.locator('#meetingRoomName').fill(name);
  const lng = () => p1.locator('.ant-modal input, .ant-drawer input').nth(3);
  const lat = () => p1.locator('.ant-modal input, .ant-drawer input').nth(4);
  await lng().fill('105.8');
  await lat().fill('21.0');
  let t0 = await (async () => { const w = L.toastWatch(p1); await p1.locator('.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")').last().click(); return w; })();
  await p1.waitForTimeout(1200);

  const search = async (page) => {
    await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const i = page.locator('input[placeholder="Tìm theo tên, mã phòng"]');
    await i.fill(name); await i.press('Enter'); await page.waitForTimeout(1500);
  };
  await search(p1);
  if (!(await p1.locator('.ant-table-tbody tr.ant-table-row', { hasText: name }).count())) {
    rec('HKG_PH_137', 'BLOCKED', `không tạo phòng · toast="${t0}"`, await shot(p1, 'HKG_PH_137', 'no-room'), { blockedCause: 'TOOL' });
    return;
  }

  await p1.locator('.ant-table-tbody tr.ant-table-row', { hasText: name }).first().getByRole('button', { name: 'Sửa' }).click();
  await p1.waitForTimeout(1800);

  const p2 = await p1.context().newPage();
  await search(p2);
  await p2.locator('.ant-table-tbody tr.ant-table-row', { hasText: name }).first().getByRole('button', { name: 'Sửa' }).click();
  await p2.waitForTimeout(1800);

  await lng().fill('10');
  const t1 = await (async () => { const w = L.toastWatch(p1); await p1.locator('.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")').last().click(); return w; })();
  await shot(p1, 'HKG_PH_137', 'tab1-save');

  const lng2 = p2.locator('.ant-modal input, .ant-drawer input').nth(3);
  await lng2.fill('20');
  const w2 = L.toastWatch(p2);
  await p2.locator('.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")').last().click();
  const t2 = await w2;
  await p2.waitForTimeout(1500);
  const popup2 = (await p2.locator('.ant-modal-confirm:visible, .ant-modal:visible, .ant-notification-notice').allInnerTexts().catch(() => [])).join(' | ').replace(/\s+/g, ' ');
  const errs2 = (await p2.locator('.ant-form-item-explain-error').allInnerTexts().catch(() => [])).join(' | ');
  const ev = await shot(p2, 'HKG_PH_137', 'tab2-save');

  await p1.keyboard.press('Escape').catch(() => null);
  await search(p1);
  await p1.locator('.ant-table-tbody tr.ant-table-row', { hasText: name }).first().getByRole('button', { name: 'Sửa' }).click();
  await p1.waitForTimeout(1500);
  const lngFinal = await lng().inputValue().catch(() => '');
  await shot(p1, 'HKG_PH_137', 'reload');

  const blob = `${t2} ${popup2} ${errs2}`;
  const conflict = /đã (được )?(thay đổi|cập nhật)|xung đột|tải lại|không còn|thất bại|conflict|modified|reload|phiên bản|người khác|đã bị/i.test(blob);
  const silentOk = /thành công/i.test(t2) && !conflict;
  const ok = conflict && !silentOk;
  rec('HKG_PH_137', ok ? 'PASS' : 'FAIL',
    `create="${t0}" · tab1="${t1}" · tab2="${t2}" · popup/err="${(popup2 + ' ' + errs2).slice(0, 200)}" · Kinh độ sau reload="${lngFinal}" · conflict=${conflict} · silentOverwrite=${silentOk} (D-96)`,
    ev);

  // cleanup room
  await p1.keyboard.press('Escape').catch(() => null);
  await search(p1);
  const del = p1.locator('.ant-table-tbody tr.ant-table-row', { hasText: name }).first().getByRole('button', { name: 'Xóa' });
  if (await del.count()) {
    await del.click(); await p1.waitForTimeout(700);
    await p1.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click().catch(() => null);
    await p1.waitForTimeout(1200);
  }
  await p2.close().catch(() => null);
}

async function runDSP11(browser) {
  const admin = await W.session(browser, 'admin_A');
  const quanly = await W.session(browser, 'quan_ly');
  const p = admin.page;
  const q = quanly.page;
  const built = [];

  built.push({ code: 'NHAP', ...(await seed(admin, 'DSP_11', '/api/meeting-config')) });
  built.push({ code: 'CD', ...(await seed(admin, 'DSP_60 CD', '/api/meeting-config/create-and-request-publish')) });
  built.push({ code: 'CB', ...(await seed(admin, 'DSP_60 CB', '/api/meeting-config/create-and-approve-publish')) });

  // TC
  {
    const m = await seed(admin, 'DSP_60 TC', '/api/meeting-config/create-and-request-publish');
    if (!m.fail) {
      await W.openEdit(q, m.title);
      const rej = q.locator(`${W.MODAL} button`).filter({ hasText: /^\s*Từ chối\s*$/ });
      if (await rej.count()) {
        await rej.last().click();
        await dialog(q, 'QA-AUTOTEST từ chối DSP');
      } else {
        m.note = 'không thấy nút Từ chối trên form Sửa';
      }
      const again = await findTitle(admin, m.title);
      built.push({ code: 'TC', ...m, ...(again || {}), note: m.note });
    } else built.push({ code: 'TC', ...m });
  }

  // DH
  {
    const m = await seed(admin, 'DSP_60 DH', '/api/meeting-config/create-and-approve-publish');
    if (!m.fail) {
      await W.openEdit(p, m.title);
      const huy = p.locator(`${W.MODAL} button`).filter({ hasText: /Hủy phiên họp/ });
      if (await huy.count()) {
        await huy.last().click();
        await dialog(p, 'QA-AUTOTEST hủy DSP');
      } else m.note = 'không thấy Hủy phiên họp';
      const again = await findTitle(admin, m.title);
      built.push({ code: 'DH', ...m, ...(again || {}), note: m.note });
    } else built.push({ code: 'DH', ...m });
  }

  // DDR
  {
    const m = await seed(admin, 'DSP_60 DDR', '/api/meeting-config/create-and-approve-publish', true);
    if (!m.fail) {
      console.log('wait DDR…');
      await p.waitForTimeout(130000);
      const st = await panelAction(p, m.title, 'Bắt đầu phiên họp');
      const live = await findTitle(admin, m.title);
      built.push({ code: 'DDR', ...m, ...(live || {}), startToast: st });
    } else built.push({ code: 'DDR', ...m });
  }

  // HT
  {
    const m = await seed(admin, 'DSP_60 HT', '/api/meeting-config/create-and-approve-publish', true);
    if (!m.fail) {
      console.log('wait HT…');
      await p.waitForTimeout(130000);
      await panelAction(p, m.title, 'Bắt đầu phiên họp');
      await p.waitForTimeout(2000);
      await panelAction(p, m.title, 'Kết thúc phiên họp');
      const done = await findTitle(admin, m.title);
      built.push({ code: 'HT', ...m, ...(done || {}) });
    } else built.push({ code: 'HT', ...m });
  }

  const labels = [];
  for (const b of built) {
    if (b.fail) { labels.push(`${b.code}:KHÔNG DỰNG(${b.fail})`); continue; }
    labels.push(`${b.code}:${await labelOf(p, b.title)}`);
  }
  const text = labels.join(' · ');
  const ev = await shot(p, 'HKG_DSP_11', 'ket-qua');
  if (labels.some((l) => /KHÔNG DỰNG|không đọc được/.test(l))) {
    rec('HKG_DSP_11', 'BLOCKED', `nhãn lưới=${text}`, ev, { blockedCause: 'TOOL' });
  } else {
    const ok = /NHAP:Bản nháp/.test(text) && /CD:Chờ duyệt/.test(text) && /CB:Công bố/.test(text)
      && /DDR:Đang diễn ra/.test(text) && /DH:Đã hủy/.test(text)
      && /TC:(Từ chối|Bị từ chối)/.test(text) && /HT:(Hoàn thành|Đã diễn ra)/.test(text);
    rec('HKG_DSP_11', ok ? 'PASS' : 'FAIL', `nhãn lưới=${text} (Q-HKG-98)`, ev);
  }

  const left = await forceCleanup(admin, PRE);
  console.log('cleanup left', left, built.map((b) => b.code + ':' + (b.status ?? b.fail ?? '')));
}

(async () => {
  // also sweep previous leftovers
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const launch = { headless: true, executablePath: fs.existsSync(edge) ? edge : undefined, args: ['--disable-gpu'] };
  let b;
  try {
    b = await W.chromium.launch(launch);
    const adm = await W.session(b, 'admin_A');
    console.log('pre-clean old', await forceCleanup(adm, 'QA-AUTOTEST 202612021814'));
    await b.close();
  } catch (e) { console.log('pre-clean skip', e.message); if (b) await b.close().catch(() => null); }

  try {
    b = await W.chromium.launch(launch);
    await runPH137(b);
  } catch (e) {
    console.error('PH FATAL', e.stack || e.message);
    if (!R.some((r) => r.id === 'HKG_PH_137')) rec('HKG_PH_137', 'BLOCKED', String(e.message).slice(0, 220), null, { blockedCause: 'TOOL' });
  } finally { if (b) await b.close().catch(() => null); }

  try {
    b = await W.chromium.launch(launch);
    await runDSP11(b);
  } catch (e) {
    console.error('DSP FATAL', e.stack || e.message);
    if (!R.some((r) => r.id === 'HKG_DSP_11')) rec('HKG_DSP_11', 'BLOCKED', String(e.message).slice(0, 220), null, { blockedCause: 'TOOL' });
  } finally { if (b) await b.close().catch(() => null); }

  // carry forward previous DSP_12 / DSP_33 if present
  const prev = path.join(__dirname, 'results/probe-confirm-ph137-dsp-2026-12-02T11-14-45/RESULT.json');
  if (fs.existsSync(prev)) {
    const old = JSON.parse(fs.readFileSync(prev, 'utf8'));
    for (const id of ['HKG_DSP_12', 'HKG_DSP_33']) {
      const r = (old.results || []).find((x) => x.id === id);
      if (r && !R.some((x) => x.id === id)) {
        R.push({ ...r, carriedFrom: prev });
        console.log('carry', id, r.status);
      }
    }
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), ['# rerun', '', ...R.map((r) => `- **${r.id}** ${r.status}: ${r.actual}`)].join('\n'));
  console.log('OUT', OUT);
  console.log('SUMMARY', R.map((r) => r.id + '=' + r.status).join(', '));
})();
