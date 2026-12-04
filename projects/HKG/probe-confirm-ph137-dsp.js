/** Đo HKG_PH_137 + HKG_DSP_11 / 12 / 33
 *  node --use-system-ca projects/HKG/probe-confirm-ph137-dsp.js
 */
const fs = require('fs');
const path = require('path');
const { makeRun, L, FORM } = require('./run-w1-lib.js');
const W = require('./run-w2-lib.js');

const X = makeRun('probe-confirm-ph137-dsp');
const OUT = X.OUT;
const R = X.R;
const TOKEN = `${L.RUN_ID}-P${process.pid}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;
const ST = W.ST || { 0: 'Bản nháp', 1: 'Chờ duyệt', 2: 'Đang diễn ra', 3: 'Hoàn thành', 4: 'Công bố', 5: 'Từ chối', 6: 'Đã hủy' };

function rec(id, status, actual, evidence, extra = {}) {
  const row = { id, status, actual, evidence, ...extra };
  const i = R.findIndex((x) => x.id === id);
  if (i >= 0) R[i] = row; else R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 320));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
  return row;
}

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

const LNG = (p) => p.locator('.ant-modal input, .ant-drawer input').nth(3);

async function runPH137(browser) {
  const id = 'HKG_PH_137';
  const p1 = await X.login(browser, 'admin_A');
  const name = `QA-AUTOTEST PH_137 ${L.RUN_ID}`;
  try {
    await X.create(p1, 'rooms', name);
    await X.open(p1, 'rooms');
    await X.search(p1, 'rooms', name);
    if (!(await X.rows(p1, name).count())) {
      rec(id, 'BLOCKED', 'không tạo được phòng để đo 2-tab', await shot(p1, id, 'no-room'), { blockedCause: 'TOOL' });
      return;
    }
    // Tab 1 mở Sửa
    await X.rows(p1, name).first().getByRole('button', { name: 'Sửa' }).click();
    await p1.waitForTimeout(1800);

    // Tab 2 cùng cookie
    const p2 = await p1.context().newPage();
    await p2.goto(L.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' });
    await p2.waitForTimeout(1500);
    const i2 = p2.locator('input[placeholder="Tìm theo tên, mã phòng"]');
    await i2.fill(name); await i2.press('Enter'); await p2.waitForTimeout(1500);
    await p2.locator('.ant-table-tbody tr.ant-table-row', { hasText: name }).first().getByRole('button', { name: 'Sửa' }).click();
    await p2.waitForTimeout(1800);

    // Tab1: Kinh độ 10 → Lưu
    await LNG(p1).fill('10');
    const t1 = await X.save(p1);
    await shot(p1, id, 'tab1-save');

    // Tab2: Kinh độ 20 → Lưu
    await LNG(p2).fill('20');
    const w2 = L.toastWatch(p2);
    await p2.locator('.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")').last().click();
    const t2 = await w2;
    await p2.waitForTimeout(1500);
    const errs2 = await p2.locator('.ant-form-item-explain-error, .ant-modal').allInnerTexts().catch(() => []);
    const popup2 = (await p2.locator('.ant-modal-confirm:visible, .ant-modal:visible').allInnerTexts().catch(() => [])).join(' | ').replace(/\s+/g, ' ');
    const ev = await shot(p2, id, 'tab2-save');

    // Làm mới tab1, mở Sửa đọc Kinh độ
    await p1.keyboard.press('Escape').catch(() => null);
    await X.open(p1, 'rooms');
    await X.search(p1, 'rooms', name);
    await X.rows(p1, name).first().getByRole('button', { name: 'Sửa' }).click();
    await p1.waitForTimeout(1500);
    const lngFinal = await LNG(p1).inputValue().catch(() => '');
    await shot(p1, id, 'reload-tab1');

    const blob = `${t2} ${popup2} ${errs2.join(' ')}`;
    const conflict = /đã (được )?(thay đổi|cập nhật)|xung đột|tải lại|không còn|thất bại|conflict|modified|reload|phiên bản|người khác/i.test(blob);
    const silentOk = /thành công/i.test(t2) && !conflict;
    // D-96: phải báo xung đột, không ghi đè im lặng
    const ok = conflict && !silentOk;
    const status = ok ? 'PASS' : (silentOk ? 'FAIL' : 'FAIL');
    rec(id, status,
      `tab1 toast="${t1}" · tab2 toast="${t2}" · popup/err="${(popup2 || errs2.join(' ')).slice(0, 180)}" · Kinh độ sau reload tab1="${lngFinal}" · conflict=${conflict} · silentOverwrite=${silentOk} (D-96: báo xung đột / yêu cầu tải lại)`,
      ev);
    await p2.close().catch(() => null);
  } finally {
    await X.sweep(p1, 'rooms', name).catch(() => 0);
  }
}

async function template(adm) {
  const list = await adm.api('GET', `/odata/Meetings?$select=Id&$top=40&$orderby=CreationTime desc`);
  for (const m of (list.json && list.json.value) || []) {
    const c = (await adm.api('GET', '/api/meeting-config/' + (m.Id || m.id))).json;
    const mi = c && c.meetingInformation;
    if (mi && mi.typeId && mi.locationId) return { typeId: mi.typeId, locationId: mi.locationId };
  }
  throw new Error('không có typeId/locationId mẫu');
}

async function resolveIds(adm) {
  const ids = {};
  for (const alias of ['admin_A', 'chu_tri', 'thu_ky', 'quan_ly', 'ho_tro', 'thanh_vien']) {
    try {
      const a = W.acc(alias);
      const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(a.user));
      if (who.json && who.json.id) ids[alias] = who.json.id;
    } catch (_) {}
  }
  if (!ids.admin_A) throw new Error('không resolve admin_A');
  return ids;
}

function bodyFor(title, tpl, ids, from, to) {
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9, thanh_vien: 1, admin_A: 1 };
  const att = ['admin_A', 'chu_tri', 'thu_ky'].filter((a) => ids[a]).map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: ids[a] }));
  return {
    MeetingInformation: {
      Title: title, TypeId: tpl.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: tpl.locationId,
      Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{
      MeetingContentInformation: { Title: `${title} ND1`, From: isoNoZ(from), To: isoNoZ(to), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 },
      NewMeetingAttendees: att, Order: 0,
    }],
    NewMeetingAttendees: att,
    UpdateType: 0,
  };
}

async function findTitle(adm, title) {
  const found = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title.replace(/'/g, "''")}')&$select=Id,Title,Status`);
  return ((found.json && found.json.value) || []).map((m) => ({ id: m.Id || m.id, title: m.Title || m.title, status: m.Status ?? m.status }))[0];
}

async function seed(adm, tag, endpoint, opts = {}) {
  const tpl = await template(adm);
  const ids = await resolveIds(adm);
  const title = `${PRE} ${tag}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  let from, to;
  if (opts.soon) {
    from = new Date(vn.getTime() + 2 * 60e3);
    to = new Date(from.getTime() + 40 * 60e3);
  } else {
    from = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0));
    to = new Date(from.getTime() + 2 * 3600e3);
  }
  const c = await adm.api('POST', endpoint, bodyFor(title, tpl, ids, from, to));
  const row = await findTitle(adm, title);
  if (!row) return { title, fail: `seed ${endpoint} → ${c.status} ${JSON.stringify(c.json || c.text).slice(0, 160)}` };
  return { ...row, title, createStatus: c.status, from, to };
}

async function labelOf(p, title) {
  await W.searchTitle(p, title);
  const st = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first().innerText().catch(() => '');
  const m = st.replace(/\s+/g, ' ').match(/Bản nháp|Chờ duyệt|Đang diễn ra|Hoàn thành|Đã diễn ra|Công bố|Từ chối|Bị từ chối|Đã hủy/);
  return { text: st.replace(/\s+/g, ' ').slice(0, 120), label: m ? m[0] : 'không đọc được' };
}

async function colorOf(p, title) {
  await W.searchTitle(p, title);
  return p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first()
    .evaluate((e) => { const t = e.querySelector('.ant-tag') || e; const s = getComputedStyle(t); return s.color + '/' + s.backgroundColor; })
    .catch(() => '');
}

async function panelAction(admPage, title, label) {
  await W.searchTitle(admPage, title);
  const row = W.rowOf(admPage, title).first();
  if (!(await row.count())) return 'không thấy dòng';
  await row.locator('button[aria-label="Quản trị"]').click();
  await admPage.waitForTimeout(2500);
  const btn = admPage.locator('button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') });
  if (!(await btn.count())) return 'không thấy «' + label + '»';
  const w = W.watch(admPage);
  await btn.first().click();
  await admPage.waitForTimeout(800);
  const pop = admPage.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible');
  if (await pop.count()) {
    const primary = pop.locator('button.ant-btn-primary, button').filter({ hasText: /Xác nhận|Đồng ý|OK|Có|Bắt đầu|Kết thúc/ }).last();
    if (await primary.count()) await primary.click().catch(() => null);
  }
  const toast = await w;
  await admPage.waitForTimeout(1500);
  return toast || ('đã bấm ' + label);
}

async function runDSP(browser) {
  const admin = await W.session(browser, 'admin_A');
  const quanly = await W.session(browser, 'quan_ly');
  const p = admin.page;
  const built = [];

  // NHAP
  built.push({ code: 'NHAP', ...(await seed(admin, 'DSP_11', '/api/meeting-config')) });
  // CD Chờ duyệt
  built.push({ code: 'CD', ...(await seed(admin, 'DSP_60 CD', '/api/meeting-config/create-and-request-publish')) });
  // CB Công bố
  built.push({ code: 'CB', ...(await seed(admin, 'DSP_60 CB', '/api/meeting-config/create-and-approve-publish')) });
  // TC Từ chối: request publish rồi quan_ly từ chối qua UI nếu được, else ghi fail
  {
    const m = await seed(admin, 'DSP_60 TC', '/api/meeting-config/create-and-request-publish');
    if (!m.fail) {
      await W.searchTitle(quanly.page, m.title);
      const edit = W.rowOf(quanly.page, m.title).first().locator('button[aria-label="Sửa"]');
      if (await edit.count()) {
        await edit.click(); await quanly.page.waitForTimeout(2500);
        const rej = quanly.page.locator('button').filter({ hasText: /^\s*Từ chối\s*$/ });
        if (await rej.count()) {
          await rej.last().click(); await quanly.page.waitForTimeout(800);
          const box = quanly.page.locator('.ant-modal-container:visible, .ant-popover:visible').last();
          const ta = box.locator('textarea, input[type=text]');
          if (await ta.count()) await ta.last().fill('QA-AUTOTEST từ chối DSP');
          await box.locator('button.ant-btn-primary, button').filter({ hasText: /Xác nhận|Đồng ý|OK|Từ chối/ }).last().click().catch(() => null);
          await quanly.page.waitForTimeout(1500);
        }
      }
      const again = await findTitle(admin, m.title);
      built.push({ code: 'TC', ...m, ...(again || {}), status: again ? again.status : m.status });
    } else built.push({ code: 'TC', ...m });
  }
  // DH Đã hủy: publish rồi hủy
  {
    const m = await seed(admin, 'DSP_60 DH', '/api/meeting-config/create-and-approve-publish');
    if (!m.fail) {
      await W.searchTitle(p, m.title);
      const edit = W.rowOf(p, m.title).first().locator('button[aria-label="Sửa"]');
      if (await edit.count()) {
        await edit.click(); await p.waitForTimeout(2500);
        const huy = p.locator('button').filter({ hasText: /Hủy phiên họp/ });
        if (await huy.count()) {
          await huy.last().click(); await p.waitForTimeout(800);
          const box = p.locator('.ant-modal-container:visible, .ant-popover:visible').last();
          const ta = box.locator('textarea, input[type=text]');
          if (await ta.count()) await ta.last().fill('QA-AUTOTEST hủy DSP');
          await box.locator('button.ant-btn-primary, button').filter({ hasText: /Xác nhận|Đồng ý|OK|Hủy/ }).last().click().catch(() => null);
          await p.waitForTimeout(1500);
        }
      }
      const again = await findTitle(admin, m.title);
      built.push({ code: 'DH', ...m, ...(again || {}) });
    } else built.push({ code: 'DH', ...m });
  }
  // DDR / HT — phiên sắp diễn ra
  {
    const m = await seed(admin, 'DSP_60 DDR', '/api/meeting-config/create-and-approve-publish', { soon: true });
    if (!m.fail) {
      console.log('wait for DDR window…');
      await p.waitForTimeout(130000);
      const st = await panelAction(p, m.title, 'Bắt đầu phiên họp');
      const live = await findTitle(admin, m.title);
      built.push({ code: 'DDR', ...m, ...(live || {}), startToast: st });
    } else built.push({ code: 'DDR', ...m });
  }
  {
    const m = await seed(admin, 'DSP_60 HT', '/api/meeting-config/create-and-approve-publish', { soon: true });
    if (!m.fail) {
      console.log('wait for HT window…');
      await p.waitForTimeout(130000);
      await panelAction(p, m.title, 'Bắt đầu phiên họp');
      await p.waitForTimeout(2500);
      await panelAction(p, m.title, 'Kết thúc phiên họp');
      const done = await findTitle(admin, m.title);
      built.push({ code: 'HT', ...m, ...(done || {}) });
    } else built.push({ code: 'HT', ...m });
  }

  // ── DSP_11 ──
  const labels = [];
  for (const b of built) {
    if (b.fail) { labels.push(`${b.code}:KHÔNG DỰNG`); continue; }
    const Lbl = await labelOf(p, b.title);
    labels.push(`${b.code}:${Lbl.label}`);
  }
  const text11 = labels.join(' · ');
  const ev11 = await shot(p, 'HKG_DSP_11', 'ket-qua');
  if (labels.some((l) => /KHÔNG DỰNG|không đọc được/.test(l))) {
    rec('HKG_DSP_11', 'BLOCKED', `nhãn lưới=${text11}`, ev11, { blockedCause: 'TOOL' });
  } else {
    const ok = /NHAP:Bản nháp/.test(text11) && /CD:Chờ duyệt/.test(text11) && /CB:Công bố/.test(text11)
      && /DDR:Đang diễn ra/.test(text11) && /DH:Đã hủy/.test(text11)
      && /TC:(Từ chối|Bị từ chối)/.test(text11) && /HT:(Hoàn thành|Đã diễn ra)/.test(text11);
    rec('HKG_DSP_11', ok ? 'PASS' : 'FAIL', `nhãn lưới=${text11} (Q-HKG-98)`, ev11);
  }

  // ── DSP_12 ──
  const colors = [];
  for (const b of built.filter((x) => !x.fail && x.code !== 'NHAP')) {
    colors.push(`${b.code}:${await colorOf(p, b.title)}`);
  }
  const uniq = new Set(colors.map((x) => x.split(':')[1]).filter(Boolean));
  const ev12 = await shot(p, 'HKG_DSP_12', 'ket-qua');
  rec('HKG_DSP_12', 'OBSERVED',
    `màu nhãn đo được=${colors.join(' · ')} · số màu khác nhau=${uniq.size} (D-31 R-4 / Q-HKG-103: bảng màu không chấm — ghi số đo)`,
    ev12);

  // ── DSP_33 ──
  const nh = `${PRE} DSP_33 NHAP`;
  const cb = `${PRE} DSP_33 CB`;
  const dNh = await seed(admin, 'DSP_33 NHAP', '/api/meeting-config');
  const dCb = await seed(admin, 'DSP_33 CB', '/api/meeting-config/create-and-approve-publish');
  if (dNh.fail || dCb.fail) {
    rec('HKG_DSP_33', 'BLOCKED', dNh.fail || dCb.fail, await shot(p, 'HKG_DSP_33', 'seed-fail'), { blockedCause: 'TOOL' });
  } else {
    await W.searchTitle(p, `${TOKEN} DSP_33`);
    await p.waitForTimeout(1000);
    const rows = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: TOKEN });
    const n = await rows.count();
    if (n < 2) {
      rec('HKG_DSP_33', 'BLOCKED', `lưới DSP_33 có ${n} dòng`, await shot(p, 'HKG_DSP_33', 'grid'), { blockedCause: 'TOOL' });
    } else {
      await p.locator('.ant-table-thead .ant-checkbox-input').first().check().catch(() => null);
      await p.waitForTimeout(400);
      await p.locator('button').filter({ hasText: /^\s*Xóa\s*$/ }).first().click();
      await p.waitForTimeout(800);
      const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
      const box = p.locator('.ant-popover:visible, .ant-modal-container:visible').last();
      const conf = box.locator('button.ant-btn-primary, button').filter({ hasText: /Xóa|Xác nhận|Đồng ý|OK/ }).last();
      const w = W.watch(p);
      if (await conf.count()) await conf.click();
      const toast = await w;
      await p.waitForTimeout(2000);
      await W.searchTitle(p, `${TOKEN} DSP_33`);
      const afterRows = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: TOKEN }).allInnerTexts();
      const apiNh = (await W.findLike(admin, nh)).filter((m) => m.title.includes('DSP_33 NHAP')).length;
      const apiCb = (await W.findLike(admin, cb)).filter((m) => m.title.includes('DSP_33 CB')).length;
      const ev33 = await shot(p, 'HKG_DSP_33', 'ket-qua');
      const ok = apiNh === 0 && apiCb === 1;
      rec('HKG_DSP_33', ok ? 'PASS' : 'FAIL',
        `popup="${pop.slice(0, 140)}" · toast="${toast}" · nháp còn API=${apiNh} · công bố còn API=${apiCb} · lưới=${JSON.stringify(afterRows.map((r) => r.replace(/\s+/g, ' ').slice(0, 60)))}`,
        ev33);
    }
  }

  // cleanup TOKEN
  const left = await W.sweepApi(admin, PRE, []);
  console.log('cleanup meetings left', left);
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const launch = { headless: true, executablePath: fs.existsSync(edge) ? edge : undefined, args: ['--disable-gpu'] };
  let b1, b2;
  try {
    b1 = await L.chromium.launch(launch);
    await runPH137(b1);
  } catch (e) {
    console.error('PH137 FATAL', e.stack || e.message);
    if (!R.some((r) => r.id === 'HKG_PH_137')) rec('HKG_PH_137', 'BLOCKED', String(e.message).slice(0, 220), null, { blockedCause: 'TOOL' });
  } finally {
    if (b1) await b1.close().catch(() => null);
  }

  try {
    b2 = await W.chromium.launch(launch);
    await runDSP(b2);
  } catch (e) {
    console.error('DSP FATAL', e.stack || e.message);
    for (const id of ['HKG_DSP_11', 'HKG_DSP_12', 'HKG_DSP_33']) {
      if (!R.some((r) => r.id === id)) rec(id, 'BLOCKED', String(e.message).slice(0, 220), null, { blockedCause: 'TOOL' });
    }
  } finally {
    if (b2) await b2.close().catch(() => null);
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), ['# probe PH_137 + DSP_11/12/33', '', ...R.map((r) => `- **${r.id}** ${r.status}: ${r.actual}`)].join('\n'));
  console.log('OUT', OUT);
  console.log('SUMMARY', R.map((r) => r.id + '=' + r.status).join(', '));
})();
