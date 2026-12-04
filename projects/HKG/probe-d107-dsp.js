/** D-107: đo HKG_DSP_60 + HKG_DSP_81 (seed API, tránh fill form Thêm mới).
 *  node --use-system-ca projects/HKG/probe-d107-dsp.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib.js');

const OUT = W.startRun('probe-d107-dsp');
const R = [];
const TOKEN = `${W.RUN_ID}-P${process.pid}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;

const rec = (id, status, actual, evidence, extra = {}) => {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 360));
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
  if (reason && (await ta.count())) await ta.last().fill(reason, { force: true }).catch(() => null);
  let b = box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|OK|Có|Từ chối|Bắt đầu|Kết thúc|Hủy phiên/ }).last();
  if (!(await b.count())) b = box.locator('button.ant-btn-primary').last();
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

async function resolveIds(adm, aliases) {
  const ids = {};
  for (const alias of aliases) {
    const a = W.acc(alias);
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(a.user));
    if (who.json && who.json.id) ids[alias] = who.json.id;
  }
  return ids;
}

function meetBody(title, tpl, ids, from, to, extraAtt = []) {
  const typeOf = { chu_tri: 4, thu_ky: 5, admin_A: 1, ho_tro: 3, thanh_vien: 2 };
  const names = ['admin_A', 'chu_tri', 'thu_ky', ...extraAtt].filter((a) => ids[a]);
  const att = names.map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: ids[a] }));
  return {
    MeetingInformation: {
      Title: title, TypeId: tpl.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{ MeetingContentInformation: { Title: title + ' ND1', From: isoNoZ(from), To: isoNoZ(to), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att, Order: 0 }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
}

async function seed(adm, tpl, ids, key, route, timed = false, extraAtt = []) {
  const title = `${PRE} ${key}`;
  // cùng nhịp probe-confirm: tường VN (+7) rồi +2 phút cho DDR/HT
  const vn = new Date(Date.now() + 7 * 3600e3);
  let from, to;
  if (timed) {
    from = new Date(vn.getTime() + 2 * 60e3);
    to = new Date(from.getTime() + 40 * 60e3);
  } else {
    from = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0));
    to = new Date(from.getTime() + 2 * 3600e3);
  }
  const body = meetBody(title, tpl, ids, from, to, extraAtt);
  const r = await adm.api('POST', route, body);
  const found = (await W.findLike(adm, title)).find((m) => m.title === title);
  if (!found) return { title, fail: `HTTP ${r.status} ${JSON.stringify(r.json || r.text || '').slice(0, 120)}` };
  return { title, id: found.id, statusApi: found.status, createStatus: r.status };
}

async function typeSearch(p, q) {
  await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  const inp = p.getByPlaceholder(/Tìm kiếm theo tiêu đề|tiêu đề phiên/i).first();
  await inp.click({ force: true }).catch(() => null);
  await inp.fill(q, { force: true, timeout: 15000 }).catch(async () => {
    await inp.evaluate((el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, q);
  });
  await inp.press('Enter');
  await p.waitForTimeout(1500);
}

async function advSelect(p, label, value) {
  // Mở bộ lọc nâng cao nếu select chưa hiện (mặc định chỉ thấy «10 / trang»)
  let sel = p.locator('.ant-select').filter({ hasText: new RegExp(label) }).first();
  if (!(await sel.count())) {
    const adv = p.locator('button, a, span').filter({ hasText: /Tìm kiếm nâng cao/ }).first();
    if (await adv.count()) await adv.click({ force: true }).catch(() => null);
    await p.waitForTimeout(800);
    sel = p.locator('.ant-select').filter({ hasText: new RegExp(label) }).first();
  }
  if (!(await sel.count())) return { ok: false, why: 'không thấy select ' + label };
  await p.keyboard.press('Escape').catch(() => null);
  await p.waitForTimeout(200);
  await sel.click({ force: true });
  await p.waitForTimeout(500);
  const dd = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
  const opts = await dd.locator('.ant-select-item-option').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
  const exact = dd.locator('.ant-select-item-option').filter({ hasText: new RegExp('^\\s*' + value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }).first();
  const soft = dd.locator('.ant-select-item-option').filter({ hasText: value }).first();
  const pick = (await exact.count()) ? exact : ((await soft.count()) ? soft : null);
  if (!pick) {
    await p.keyboard.press('Escape').catch(() => null);
    return { ok: false, why: 'không có option ' + value + (opts.length ? ' · có: ' + opts.join('|') : '') };
  }
  await pick.click({ force: true });
  await p.waitForTimeout(1200);
  return { ok: true, opts };
}

async function listState(p) {
  const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)).catch(() => []);
  return { n: rows.length, rows };
}

async function panelAction(p, title, label) {
  await typeSearch(p, title);
  const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first();
  if (!(await row.count())) return 'không thấy dòng';
  await row.locator('button[aria-label="Quản trị"]').click({ force: true });
  await p.waitForTimeout(2500);
  const btn = p.locator('button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') });
  if (!(await btn.count())) return 'không thấy «' + label + '»';
  const w = W.watch(p);
  await btn.first().click({ force: true });
  await p.waitForTimeout(800);
  if (await p.locator('.ant-modal-container:visible, .ant-popover:visible').count()) await dialog(p, null);
  return (await w) || ('đã bấm ' + label);
}

async function forceCleanup(adm) {
  const all = await W.findLike(adm, PRE);
  for (const m of all) {
    try {
      await adm.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, {}).catch(() => null);
      await adm.api('POST', '/api/meeting-config/deletes', [m.id]);
    } catch { /* keep going */ }
  }
  return (await W.findLike(adm, PRE)).length;
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await W.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined, args: ['--disable-gpu'] });
  try {
    const admin = await W.session(browser, 'admin_A');
    const quanly = await W.session(browser, 'quan_ly');
    const p = admin.page;
    const q = quanly.page;
    const tpl = await template(admin);
    const ids = await resolveIds(admin, ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro']);

    const built = [];
    // CD
    {
      const m = await seed(admin, tpl, ids, 'DSP_60 CD', '/api/meeting-config/create-and-request-publish');
      built.push({ code: 'CD', expect: 'Chờ duyệt', ...m });
    }
    // CB
    {
      const m = await seed(admin, tpl, ids, 'DSP_60 CB', '/api/meeting-config/create-and-approve-publish');
      built.push({ code: 'CB', expect: 'Công bố', ...m });
    }
    // TC — Sửa form (quan_ly) → Từ chối
    {
      const m = await seed(admin, tpl, ids, 'DSP_60 TC', '/api/meeting-config/create-and-request-publish');
      if (!m.fail) {
        await W.openEdit(q, m.title);
        const rej = q.locator(`${W.MODAL} button`).filter({ hasText: /^\s*Từ chối\s*$/ });
        const alt = q.locator('.meeting-config-footer-actions button, button').filter({ hasText: /^\s*Từ chối\s*$/ });
        if (await rej.count()) { await rej.last().click({ force: true }); await dialog(q, 'QA-AUTOTEST từ chối DSP_60'); }
        else if (await alt.count()) { await alt.last().click({ force: true }); await dialog(q, 'QA-AUTOTEST từ chối DSP_60'); }
        else m.fail = 'không thấy Từ chối trên form Sửa';
      }
      built.push({ code: 'TC', expect: 'Từ chối', ...m });
    }
    // DH — Sửa form → Hủy phiên họp
    {
      const m = await seed(admin, tpl, ids, 'DSP_60 DH', '/api/meeting-config/create-and-approve-publish');
      if (!m.fail) {
        await W.openEdit(p, m.title);
        const huy = p.locator(`${W.MODAL} button`).filter({ hasText: /Hủy phiên họp/ });
        const alt = p.locator('.meeting-config-footer-actions button, button').filter({ hasText: /Hủy phiên họp/ });
        if (await huy.count()) { await huy.last().click({ force: true }); await dialog(p, 'QA-AUTOTEST hủy DSP_60'); }
        else if (await alt.count()) { await alt.last().click({ force: true }); await dialog(p, 'QA-AUTOTEST hủy DSP_60'); }
        else m.fail = 'không thấy Hủy phiên họp trên form Sửa';
      }
      built.push({ code: 'DH', expect: 'Đã hủy', ...m });
    }
    // DDR / HT — tường giờ VN +2 phút
    {
      const m = await seed(admin, tpl, ids, 'DSP_60 DDR', '/api/meeting-config/create-and-approve-publish', true);
      if (!m.fail) {
        console.log('wait DDR…');
        await p.waitForTimeout(150000);
        const st = await panelAction(p, m.title, 'Bắt đầu phiên họp');
        console.log('DDR start', st);
        const live = (await W.findLike(admin, m.title)).find((x) => x.title === m.title);
        const stt = live != null ? String(live.status) : '';
        const ok = /Đã bắt đầu|thành công/i.test(st) || /^(2|IN_PROGRESS)$/i.test(stt);
        if (!ok) m.fail = 'sau Bắt đầu status=' + (stt || 'không') + ' · ' + st;
        else m.note = 'status=' + stt + ' · ' + st;
      }
      built.push({ code: 'DDR', expect: 'Đang diễn ra', ...m });
    }
    {
      const m = await seed(admin, tpl, ids, 'DSP_60 HT', '/api/meeting-config/create-and-approve-publish', true);
      if (!m.fail) {
        console.log('wait HT…');
        await p.waitForTimeout(150000);
        const stStart = await panelAction(p, m.title, 'Bắt đầu phiên họp');
        await p.waitForTimeout(3000);
        let en = await panelAction(p, m.title, 'Kết thúc phiên họp');
        await p.waitForTimeout(2500);
        let done = (await W.findLike(admin, m.title)).find((x) => x.title === m.title);
        let stt = done != null ? String(done.status) : '';
        if (!/^(3|COMPLETED)$/i.test(stt)) {
          en = (en || '') + ' · retry ' + (await panelAction(p, m.title, 'Kết thúc phiên họp'));
          await p.waitForTimeout(2500);
          done = (await W.findLike(admin, m.title)).find((x) => x.title === m.title);
          stt = done != null ? String(done.status) : '';
        }
        const ok = /Đã kết thúc|thành công|Hoàn thành/i.test(en) || /^(3|COMPLETED)$/i.test(stt);
        if (!ok) m.fail = 'sau Kết thúc status=' + (stt || 'không') + ' · start=' + stStart + ' · ' + en;
        else m.note = 'status=' + stt + ' · ' + en;
      }
      built.push({ code: 'HT', expect: 'Hoàn thành', ...m });
    }

    // DSP_60 filter lần lượt (D-107: lần lượt OK; nhãn Hoàn thành/Đã diễn ra · Từ chối/Bị từ chối tương đương D-32)
    const lines = [];
    for (const b of built) {
      if (b.fail) { lines.push(`${b.code}:KHÔNG DỰNG ${b.fail}`); continue; }
      // Option thật trên UI (dump 03/12): Bản nháp|Chờ duyệt|Đang diễn ra|Đã diễn ra|Công bố|Từ chối|Đã hủy
      // D-28/Q-HKG-98: nhãn hàng «Hoàn thành» ≡ filter «Đã diễn ra»; «Từ chối» ≡ «Bị từ chối» trên hàng
      const names = b.expect === 'Từ chối' ? ['Từ chối']
        : b.expect === 'Hoàn thành' ? ['Đã diễn ra']
          : [b.expect];
      await typeSearch(p, b.title);
      let sel = { ok: false };
      for (const filterName of names) {
        sel = await advSelect(p, 'Trạng thái', filterName);
        if (sel.ok) break;
        await p.keyboard.press('Escape').catch(() => null);
        await p.waitForTimeout(300);
      }
      const st = await listState(p);
      const alt = b.expect === 'Từ chối' ? /Từ chối|Bị từ chối/ : b.expect === 'Hoàn thành' ? /Hoàn thành|Đã diễn ra|Đã kết thúc/ : new RegExp(b.expect);
      const ok = sel.ok && st.n === 1 && alt.test(st.rows[0] || '');
      lines.push(`${b.code}:${ok ? 'đúng' : 'lệch'} dòng=${st.n} "${(st.rows[0] || '').slice(0, 70)}" sel=${sel.ok}${sel.why ? ' ' + sel.why : ''}`);
    }
    const ev60 = await shot(p, 'HKG_DSP_60', 'ket-qua');
    if (built.some((b) => b.fail)) rec('HKG_DSP_60', 'BLOCKED', lines.join(' · '), [ev60], { blockedCause: 'TOOL' });
    else rec('HKG_DSP_60', lines.every((l) => /:đúng/.test(l)) ? 'PASS' : 'FAIL', lines.join(' · '), [ev60]);

    // DSP_81 — ho_tro trên phiên Công bố
    const t81 = `${PRE} DSP_81`;
    const m81 = await seed(admin, tpl, ids, 'DSP_81', '/api/meeting-config/create-and-approve-publish', false, ['ho_tro']);
    if (m81.fail) {
      rec('HKG_DSP_81', 'BLOCKED', m81.fail, [await shot(p, 'HKG_DSP_81', 'ket-qua')], { blockedCause: 'TOOL' });
    } else {
      const u = await W.session(browser, 'ho_tro');
      await typeSearch(u.page, t81);
      const st = await listState(u.page);
      const ev1 = await shot(u.page, 'HKG_DSP_81', 'danh-sach');
      await u.page.goto(W.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded' });
      await u.page.waitForTimeout(3000);
      const cal = (await u.page.locator('body').innerText()).includes(t81);
      const ev = await shot(u.page, 'HKG_DSP_81', 'ket-qua');
      await u.ctx.close().catch(() => null);
      // D-107 (03/12): ho_tro phải thấy đúng 1 dòng ở list để vào hỗ trợ; lịch bổ sung
      rec('HKG_DSP_81', (st.n === 1 && cal) ? 'PASS' : 'FAIL', `danh sách ho_tro=${st.n} · lịch chứa tiêu đề=${cal} (D-107: list=1)`, [ev1, ev]);
    }

    console.log('cleanup leftover', await forceCleanup(admin));
  } catch (e) {
    console.error('FATAL', e.stack || e.message);
    if (!R.find((x) => x.id === 'HKG_DSP_60')) rec('HKG_DSP_60', 'BLOCKED', String(e.message).slice(0, 220), null, { blockedCause: 'TOOL' });
  } finally {
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, token: TOKEN, results: R }, null, 2));
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), ['# D-107 DSP', '', ...R.map((r) => `- **${r.id}** ${r.status}: ${r.actual}`)].join('\n'));
    console.log('OUT', OUT);
    await browser.close().catch(() => null);
  }
})();
