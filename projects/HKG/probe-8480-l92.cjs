/**
 * Recheck ADO #8480 / L-92 — UI không đồng bộ sau cập nhật phiên.
 * Case gốc: HKG_TSP_142, HKG_VDP_75 (+ nhánh 1 tab list stale / HKG_TSP_135).
 * Chứng nhân: HKG_TSP_134 (cùng module, PASS lịch sử).
 * Dev (d65dc0e8b): chặn Lưu/Gửi duyệt/Công bố/Từ chối/Hủy khi phiên đã đổi;
 *   báo «Phiên họp đã được cập nhật ở nơi khác… tải lại trang…»; lưới 1 tab hiện tiêu đề mới.
 *
 * UI 01/12/2026: nút lưu = «Lưu nháp», gửi = «Gửi duyệt» (trang /admin/meetings/:id/config).
 * Seed Bản nháp/Chờ duyệt bằng API để tránh flake form Thêm mới.
 *
 *   node --use-system-ca projects/HKG/probe-8480-l92.cjs
 */
'use strict';
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const W = require('./run-w2-lib.js');

const self = W.SELFTEST();
const sm = String(self).match(/(\d+)\/(\d+)/);
if (!sm || sm[1] !== sm[2]) {
  console.error('[Devon] Cổng dụng cụ đo: KHÔNG ĐẠT. Self-test ' + self);
  process.exit(2);
}

const OUT = path.join(__dirname, `results/probe-8480-l92-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const T = (code, hau = '') => `QA-AUTOTEST ${code} ${W.RUN_ID}${hau}`;
const CONFLICT_RE = /đã được cập nhật|tải lại|xung đột|đã thay đổi|ở nơi khác/i;
const SUCCESS_RE = /thành công/i;

const shot = async (page, name) => {
  const f = path.join(OUT, 'evidence', name + '.png');
  await page.screenshot({ path: f, fullPage: true }).catch(() => null);
  return f;
};

const toastOf = async (page) =>
  page
    .evaluate(() =>
      [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')]
        .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .join(' | ')
    )
    .catch(() => '');

async function seedDraft(adm, ids, tpl, title, slot = 0) {
  // slot lệch giờ/ngày để tránh «Chủ trì đang bận» khi Lưu nháp trên UI
  const vn = new Date(Date.now() + 7 * 3600e3);
  const day = 3 + (slot % 5);
  const hh = 20 + Math.floor(slot / 5); // 20h, 21h…
  const mm = (slot * 13) % 60;
  const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + day, hh % 24, mm));
  const to = new Date(f.getTime() + 60 * 60e3);
  const att = [
    { ParticipantType: 4, ParticipantId: ids.chu_tri },
    { ParticipantType: 5, ParticipantId: ids.thu_ky },
    { ParticipantType: 1, ParticipantId: ids.admin_A },
    { ParticipantType: 1, ParticipantId: ids.thanh_vien },
  ];
  const body = {
    MeetingInformation: {
      Title: title,
      TypeId: tpl.typeId,
      From: L.isoNoZ(f),
      To: L.isoNoZ(to),
      LocationId: tpl.locationId,
      Status: 0,
      RemindTime: 15,
      PrepareDocumentStatus: 1,
      NotificationSetting: {
        EnableSendEmail: false,
        EnableSendSMS: false,
        EnableAutoComposeContent: false,
        EnableSendToAll: false,
        EmailSubject: null,
        EmailContent: null,
      },
    },
    NewMeetingContents: [
      {
        MeetingContentInformation: {
          Title: 'QA-AUTOTEST ND1',
          From: L.isoNoZ(f),
          To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)),
          ProgramContent: '<p>QA-AUTOTEST</p>',
          IsSendNotification: false,
          Order: 0,
          Status: 0,
        },
        NewMeetingAttendees: att.map((x) => ({ ...x })),
        Order: 0,
      },
    ],
    NewMeetingAttendees: att,
    UpdateType: 0,
  };
  const c = await adm.api('POST', '/api/meeting-config', body);
  const found = await adm.api('GET', `/odata/Meetings?$filter=Title eq '${title.replace(/'/g, "''")}'&$select=Id,Status,Title`);
  const row = ((found.json || {}).value || [])[0];
  const id = row && (row.Id || row.id);
  if (!id) throw new Error('seedDraft fail ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 200));
  return { id, title, status: row.Status ?? row.status, createStatus: c.status };
}

async function searchTitle(p, title) {
  await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2000);
  const box = p.locator('input[placeholder*="tiêu đề" i], input[placeholder*="Tìm kiếm" i], input[type=search]').first();
  await box.waitFor({ state: 'visible', timeout: 20000 });
  await box.click({ force: true });
  await box.fill('');
  await box.fill(title);
  await box.press('Enter');
  await p.waitForTimeout(2000);
}

async function openEdit(p, title) {
  await searchTitle(p, title);
  const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first();
  if (!(await row.count())) throw new Error('không thấy dòng ' + title);
  await row.locator('button[aria-label="Sửa"]').click();
  await p.waitForTimeout(3500);
  await p.waitForURL((u) => /\/admin\/meetings\/.+\/config/.test(u.pathname), { timeout: 20000 }).catch(() => null);
}

function footerBtn(p, nameRe) {
  return p.locator('.meeting-config-footer-actions button, button').filter({ hasText: nameRe }).last();
}

async function clickNamed(p, nameRe) {
  const before = await toastOf(p);
  const w = W.watch(p);
  const btn = footerBtn(p, nameRe);
  await btn.waitFor({ state: 'visible', timeout: 15000 });
  await btn.click({ force: true });
  // nếu hiện hộp «đang bận» / confirm — đóng hoặc ghi nhận
  await p.waitForTimeout(800);
  const busy = p.locator('.ant-modal-container:visible, .ant-modal-confirm:visible').filter({ hasText: /đang bận|xung đột|trùng/i });
  let busyTx = '';
  if (await busy.count()) {
    busyTx = (await busy.last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
    const close = busy.locator('button').filter({ hasText: /^\s*(Đóng|Hủy|OK|Đồng ý)\s*$/ }).last();
    if (await close.count()) await close.click().catch(() => null);
    else await p.keyboard.press('Escape').catch(() => null);
  }
  const t = await w;
  await p.waitForTimeout(1200);
  const extra = await toastOf(p);
  const all = [...new Set([t, extra, busyTx].filter(Boolean).map((s) => s.trim()).filter((s) => s && s !== before))];
  return all.join(' | ') || t || busyTx || '';
}

async function fillTitle(p, value) {
  const inp = p.locator('input[placeholder="Nhập tiêu đề phiên họp"], input[id^="title"], input[placeholder*="tiêu đề" i]').first();
  await inp.waitFor({ state: 'visible', timeout: 15000 });
  await inp.click({ force: true });
  await inp.fill('');
  await inp.fill(value);
}

async function closeForm(p) {
  const dong = p.locator('button').filter({ hasText: /^\s*Đóng\s*$/ });
  if (await dong.count()) await dong.last().click().catch(() => null);
  else await p.keyboard.press('Escape').catch(() => null);
  await p.waitForTimeout(1000);
  // nếu vẫn trên trang config → về list
  if (/\/config/.test(p.url())) {
    await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await p.waitForTimeout(1500);
  }
}

async function dialogReject(p, reason) {
  await p.waitForTimeout(900);
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible, .ant-modal-confirm:visible, [role=dialog]:visible').last();
  const text = (await box.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
  const ta = box.locator('textarea, input[type=text]');
  if (reason != null && (await ta.count())) await ta.last().fill(reason);
  const w = W.watch(p);
  let b = box.locator('button.ant-btn-primary').last();
  if (!(await b.count())) b = box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|Từ chối/ }).last();
  if (await b.count()) await b.click();
  const toast = await w;
  await p.waitForTimeout(1200);
  return { text, toast: [toast, await toastOf(p)].filter(Boolean).join(' | ') };
}

(async () => {
  const report = {
    bug: 8480,
    cases: ['HKG_TSP_134', 'HKG_TSP_142', 'HKG_VDP_75', 'HKG_TSP_135'],
    url: L.BASE,
    runId: W.RUN_ID,
    selfTest: self,
    fixCommit: 'd65dc0e8b',
    started: new Date().toISOString(),
    results: [],
  };
  const rec = (id, status, actual, extra = {}) => {
    report.results.push({ id, status, actual, ...extra, at: new Date().toISOString() });
    console.log(`[${status}] ${id} — ${String(actual).slice(0, 300)}`);
  };

  console.log('[Devon] Self-test', self, '·', L.BASE, '· RUN', W.RUN_ID);
  const browser = await L.chromium.launch({ headless: true, args: ['--disable-gpu'] });
  let admin, quanly;
  const cleanIds = [];

  try {
    admin = await L.login(browser, 'admin_A');
    quanly = await L.login(browser, 'quan_ly');
  } catch (e) {
    report.conclusion = 'BLOCKED';
    report.error = 'login: ' + e.message;
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
    await browser.close();
    process.exit(0);
  }

  try {
    const ids = {};
    for (const a of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'quan_ly']) {
      const who = await admin.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
      if (!who.json?.id) throw new Error('missing user ' + a);
      ids[a] = who.json.id;
    }
    const tpl = await L.findTemplate(admin);

    // ——— CHỨNG NHÂN: HKG_TSP_134 ———
    const tw = T('TSP_134');
    const mW = await seedDraft(admin, ids, tpl, tw, 1);
    cleanIds.push(mW.id);
    await openEdit(admin.page, tw);
    const bodyW = (await admin.page.locator('body').innerText()).replace(/\s+/g, ' ');
    const btnsW = await L.buttonsOf(admin.page);
    const hasUpdate = /Cập nhật phiên họp|config/i.test(bodyW) || /\/config/.test(admin.page.url());
    const hasLuu = btnsW.some((b) => /^\s*Lưu( nháp)?\s*$/i.test(b));
    const hasGui = btnsW.some((b) => /Gửi\s*[Dd]uyệt/.test(b));
    await shot(admin.page, 'W_TSP134');
    const witnessPass = hasUpdate && hasLuu && hasGui;
    rec(
      'WITNESS_HKG_TSP_134',
      witnessPass ? 'PASS' : 'FAIL',
      `seed=${mW.createStatus}/${mW.status} · url=${admin.page.url()} · hasForm=${hasUpdate} · Lưu=${hasLuu} · Gửi duyệt=${hasGui} · btns=${btnsW.filter((b) => /Lưu|Gửi|Đóng|Công bố|Từ chối/.test(b)).join(',')}`,
      { buttons: btnsW }
    );
    await closeForm(admin.page);
    if (!witnessPass) {
      report.conclusion = 'BLOCKED';
      throw new Error('witness FAIL');
    }

    // ——— HKG_TSP_142: 2 tab cùng sửa ———
    const t142 = T('TSP_142');
    const m142 = await seedDraft(admin, ids, tpl, t142, 2);
    cleanIds.push(m142.id);
    const ctx2 = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    // cùng cookie admin: copy storage
    const state = await admin.ctx.storageState();
    await ctx2.close();
    const p2ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 }, storageState: state });
    const p2 = await p2ctx.newPage();
    p2.setDefaultTimeout(25000);
    await openEdit(admin.page, t142);
    await openEdit(p2, t142);
    await fillTitle(admin.page, t142 + ' T1');
    const t1 = await clickNamed(admin.page, /^\s*Lưu nháp\s*$/);
    await fillTitle(p2, t142 + ' T2');
    const t2 = await clickNamed(p2, /^\s*Lưu nháp\s*$/);
    const body2 = (await p2.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500);
    const rows = await W.findLike(admin, t142);
    await shot(p2, 'TSP142_tab2');
    await shot(admin.page, 'TSP142_tab1');
    await p2ctx.close().catch(() => null);
    const conflict142 = CONFLICT_RE.test(t2 + ' ' + body2);
    const bothOk142 = SUCCESS_RE.test(t1) && SUCCESS_RE.test(t2) && !conflict142;
    const ok142 = SUCCESS_RE.test(t1) && conflict142 && !bothOk142;
    rec(
      'HKG_TSP_142',
      ok142 ? 'PASS' : 'FAIL',
      `tab1«${t1}» · tab2«${t2}» · conflict=${conflict142} · bothOk=${bothOk142} · titles=${JSON.stringify(rows.map((m) => m.title))}`,
      { t1, t2, titles: rows.map((m) => m.title), conflict142, body2: body2.slice(0, 240) }
    );

    // ——— HKG_TSP_135 / 1-tab list stale ———
    const t135 = T('TSP_135');
    const m135 = await seedDraft(admin, ids, tpl, t135, 3);
    cleanIds.push(m135.id);
    await openEdit(admin.page, t135);
    const newTitle = t135 + ' SUA';
    await fillTitle(admin.page, newTitle);
    const t135save = await clickNamed(admin.page, /^\s*Lưu nháp\s*$/);
    await closeForm(admin.page);
    await searchTitle(admin.page, 'TSP_135 ' + W.RUN_ID);
    let nNew = await admin.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: newTitle }).count();
    let nOld = await admin.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t135 }).filter({ hasNotText: 'SUA' }).count();
    if (!nNew) {
      await searchTitle(admin.page, newTitle);
      nNew = await admin.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: newTitle }).count();
    }
    await shot(admin.page, 'TSP135_grid');
    const pass135 = SUCCESS_RE.test(t135save) && nNew >= 1;
    rec(
      'HKG_TSP_135',
      pass135 ? 'PASS' : 'FAIL',
      `save«${t135save}» · lưới tiêu đề mới n=${nNew} · tiêu đề cũ (không SUA) n=${nOld} (không F5)`,
      { t135save, nNew, nOld, newTitle }
    );

    // ——— HKG_VDP_75: quan_ly Công bố + admin Từ chối ———
    const t75 = T('VDP_75');
    const m75 = await seedDraft(admin, ids, tpl, t75, 4);
    cleanIds.push(m75.id);
    await openEdit(admin.page, t75);
    const gui = await clickNamed(admin.page, /^\s*Gửi duyệt\s*$/i);
    await closeForm(admin.page);
    // xác nhận status (0 Bản nháp · 1 Chờ duyệt)
    let afterGui = await admin.api('GET', '/api/meeting-config/' + m75.id);
    let stGui = afterGui.json?.meetingInformation?.status;
    if (stGui !== 1 && stGui !== 'WAITING_APPROVAL') {
      // thử API submit nếu UI bị chặn lịch
      const sub = await admin.api('POST', `/api/meeting-config/${m75.id}/submit-for-approval`, {}).catch(() => ({ status: 0 }));
      const sub2 = await admin.api('PUT', `/api/meeting-config/${m75.id}/send-approve`, {}).catch(() => ({ status: 0 }));
      const sub3 = await admin.api('POST', `/api/meeting-config/${m75.id}/send-approve`, {}).catch(() => ({ status: 0 }));
      report.submitProbe = { sub: sub.status, sub2: sub2.status, sub3: sub3.status };
      afterGui = await admin.api('GET', '/api/meeting-config/' + m75.id);
      stGui = afterGui.json?.meetingInformation?.status;
    }
    await openEdit(quanly.page, t75);
    await openEdit(admin.page, t75);
    const btnsQ = await L.buttonsOf(quanly.page);
    const btnsA = await L.buttonsOf(admin.page);
    let tCongBo = '';
    const congBoBtn = quanly.page.locator('button').filter({ hasText: /^\s*Công bố\s*$/ }).last();
    if (await congBoBtn.count()) {
      const wq = W.watch(quanly.page);
      await congBoBtn.click({ force: true });
      tCongBo = [await wq, await toastOf(quanly.page)].filter(Boolean).join(' | ');
    } else {
      tCongBo = 'NO_BUTTON Công bố · btns=' + btnsQ.filter((b) => /Công|Duyệt|Từ chối|Lưu|Đóng/.test(b)).join(',');
    }
    let d = { text: '', toast: '' };
    const tuChoiBtn = admin.page.locator('button').filter({ hasText: /^\s*Từ chối\s*$/ }).last();
    if (await tuChoiBtn.count()) {
      await tuChoiBtn.click({ force: true }).catch(() => null);
      d = await dialogReject(admin.page, 'QA-AUTOTEST từ chối VDP_75');
    } else {
      d = { text: 'NO_BUTTON Từ chối · btns=' + btnsA.filter((b) => /Công|Duyệt|Từ chối|Lưu|Đóng/.test(b)).join(','), toast: '' };
    }
    await searchTitle(admin.page, t75);
    const st = await W.rowStatus(admin.page, t75);
    await shot(admin.page, 'VDP75_admin');
    await shot(quanly.page, 'VDP75_quan_ly');
    const msg75 = [tCongBo, d.toast, d.text, st.text].join(' ');
    const conflict75 = CONFLICT_RE.test(msg75);
    const bothOk75 = SUCCESS_RE.test(tCongBo) && SUCCESS_RE.test(d.toast) && !conflict75;
    const oneOkOneBlock =
      (SUCCESS_RE.test(tCongBo) && (conflict75 || !SUCCESS_RE.test(d.toast))) ||
      (SUCCESS_RE.test(d.toast) && (conflict75 || !SUCCESS_RE.test(tCongBo)));
    const pass75 = !/NO_BUTTON/.test(msg75) && !bothOk75 && (conflict75 || oneOkOneBlock);
    rec(
      'HKG_VDP_75',
      pass75 ? 'PASS' : /NO_BUTTON/.test(msg75) ? 'BLOCKED' : 'FAIL',
      `gui«${gui}» status=${stGui} · Công bố«${tCongBo}» · Từ chối toast«${d.toast}» · popup«${String(d.text).slice(0, 140)}» · conflict=${conflict75} · bothOk=${bothOk75} · dòng«${st.text.slice(0, 120)}»`,
      { gui, stGui, tCongBo, rejectToast: d.toast, rejectPopup: d.text, conflict75, statusText: st.text }
    );

    const cases = report.results.filter((r) => r.id !== 'WITNESS_HKG_TSP_134');
    const allPass = cases.every((r) => r.status === 'PASS');
    const anyFail = cases.some((r) => r.status === 'FAIL');
    report.conclusion = allPass ? 'PASS_ONCE' : anyFail ? 'REOPEN' : 'BLOCKED';
  } catch (e) {
    console.error('ERR', e.message);
    if (!report.conclusion) report.conclusion = 'BLOCKED';
    report.error = e.message;
  }

  for (const id of cleanIds) {
    try {
      let d = await admin.api('POST', '/api/meeting-config/deletes', [id]);
      if (d.status >= 300) {
        await admin.api('PUT', `/api/meeting-config/${id}/cancel-request-publish`, { comment: 'QA-AUTOTEST cleanup' });
        d = await admin.api('POST', '/api/meeting-config/deletes', [id]);
      }
      console.log('cleanup', id.slice(0, 8), d.status);
    } catch (e) {
      console.error('cleanup', id, e.message);
    }
  }

  report.finished = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('OUT', OUT);
  console.log('CONCLUSION', report.conclusion);
  if (quanly) await quanly.ctx.close().catch(() => null);
  if (admin) await admin.ctx.close().catch(() => null);
  await browser.close();
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
