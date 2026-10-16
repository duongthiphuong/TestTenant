/**
 * Chạy P0 wave 4 — phần mở rộng (lượt 2): TLC_78 · TLC_80 · TLC_82 · QTP_32 · QTP_44 · QTP_84 · TLT_93.
 * KHÔNG chạy 7 case Security (TLT_94/95/96, QTP_93/94/95/97): lane security chưa được gọi tên trong lượt yêu cầu.
 * Tiên quyết dựng bằng API admin (D-25) + form «Cập nhật phiên họp» (chủ đề, tài liệu); trạng thái tài liệu đọc bằng
 * GET /api/meeting-config/<id> (documentTopics[].files[].status) làm nguồn sự thật, đối chiếu với UI.
 * Dọn: từng phiên xóa theo id + đọc lại 0 dòng (D-01/D-02).
 *
 *   node --use-system-ca projects/HKG/run-wave4-p0b.js
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const { spawnSync } = require('child_process');
const ONLY = new Set((process.argv[2] || '').split(',').filter(Boolean));
const want = (id) => !ONLY.size || ONLY.has(id);
const self = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
if (self.status !== 0 || !/29 đạt/.test(self.stdout || '')) throw new Error('Cổng dụng cụ đo không đạt');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-p0b-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const results = [], created = [], CLEAN = [];
const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const FP = { url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(), accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'nguoi_uy_quyen'], bundle: null };
const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8');
function rec(id, status, o = {}) {
  const r = { id, status, ...o, actual: san(o.actual), time: new Date().toISOString() };
  results.push(r); console.log(`[${status}] ${id} — ${san(o.summary || '').slice(0, 200)}`); save(); return r;
}
async function shot(page, id, name) {
  const dir = path.join(OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`); await page.screenshot({ path: p }).catch(() => null);
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const text = async (page) => san(await L.bodyText(page));
const fx = (rel, name) => ({ name, mimeType: 'application/pdf', buffer: fs.readFileSync(path.join(FIX, rel)) });
const toastOf = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
async function toastPoll(page, n = 12) { let t = ''; for (let i = 0; i < n; i++) { await page.waitForTimeout(250); const x = await toastOf(page); if (x && !t.includes(x)) t += (t ? ' | ' : '') + x; } return t; }
async function clickVisible(loc) { for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click(); return true; } return false; }
const tabClick = (page, re) => clickVisible(page.locator('.ant-tabs-tab').filter({ hasText: re }));
const formDlg = (page) => page.locator('[role=dialog].ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last();

let ADM = null, IDS = {}, TPL = null;
async function seedPub(tag) { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120 }); created.push({ id: m.id, title: m.title }); return m; }
async function cleanupAll() {
  if (!ADM) return;
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await ADM.page.waitForTimeout(1500);
  for (const m of created) { if (CLEAN.some((c) => c.id === m.id)) continue; let r = await L.cleanupMeeting(ADM, m.id, m.title); if (r.left > 0) { await L.sleep(5000); const r2 = await L.cleanupMeeting(ADM, m.id, m.title); r = { steps: [...r.steps, 'thử lại sau 5s', ...r2.steps], left: r2.left }; } CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); }
  save();
}
const filesOf = async (id) => { const c = (await ADM.api('GET', '/api/meeting-config/' + id)).json || {}; return (c.documentTopics || []).flatMap((t) => (t.files || []).map((f) => ({ topic: t.name, name: f.displayName, status: f.status, note: f.approvalNote, author: f.authorName, autoApprove: t.autoApprove }))); };

/** admin_A: thêm 1 chủ đề (tên, Tự động duyệt, người chuẩn bị, người duyệt chung) + tài liệu tùy chọn → Lưu. Trả cấu hình đọc lại. */
async function buildTopic(meeting, { name, autoApprove, preparer, generalApprover, files = [] }) {
  const p = ADM.page;
  await p.goto(`${L.BASE}/admin/meetings?meetingId=${meeting.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await p.waitForTimeout(4000); await tabClick(p, /^\s*Tài liệu\s*$/); await p.waitForTimeout(1500);
  const pick = async (placeholder, who) => {
    const box = formDlg(p).locator('.ant-select').filter({ hasText: placeholder }).last();
    if (!(await box.count())) throw new Error('DATA: không thấy ô «' + placeholder + '»');
    await box.click(); await p.waitForTimeout(800); await p.keyboard.type(who, { delay: 20 }); await p.waitForTimeout(1500);
    const opt = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: who }).first();
    if (!(await opt.count())) throw new Error('DATA: không có lựa chọn «' + who + '» ở ô «' + placeholder + '»');
    await opt.click(); await p.waitForTimeout(600);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500); // ô đa lựa chọn giữ dropdown mở, che các nút bên dưới
    await p.locator('text=Danh sách chủ đề').first().click({ timeout: 3000 }).catch(() => null);
  };
  if (generalApprover) await pick('Chọn Người duyệt tài liệu chung', generalApprover);
  await clickVisible(p.locator('button').filter({ hasText: /Thêm chủ đề/ })); await p.waitForTimeout(1200);
  const nm = p.locator('input[placeholder="Tên chủ đề"]').last(); await nm.fill(name); await nm.press('Tab');
  const sw = formDlg(p).locator('.ant-switch').last();
  const on = await sw.evaluate((e) => e.classList.contains('ant-switch-checked'));
  if (on !== autoApprove) { await sw.click(); await p.waitForTimeout(500); }
  if (preparer) await pick('Chọn Cá nhân/ Đơn vị chuẩn bị', preparer);
  for (const f of files) {
    await clickVisible(p.locator('button').filter({ hasText: /Thêm tài liệu/ })); await p.waitForTimeout(1500);
    await p.locator('input[type=file]').last().setInputFiles(f); await p.waitForTimeout(3000);
    await p.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await p.waitForTimeout(2000);
  }
  await formDlg(p).locator('button').filter({ hasText: /^Lưu$/ }).last().click();
  const toast = await toastPoll(p, 12);
  if (!/thành công/i.test(toast)) throw new Error('DATA: Lưu chủ đề không thành công: ' + toast);
  await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null);
  return filesOf(meeting.id);
}

/** Mở panel Quản trị bằng alias, trả {page, ctx}. */
async function openPanel(browser, alias, meetingId) {
  const s = await L.login(browser, alias);
  await s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await s.page.waitForTimeout(5000);
  return s;
}
const counters = (t) => (t.match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt|Tham gia|Vắng mặt|Chưa phản hồi):\s*\d+(\/\d+)?/g) || []).join(' · ');
async function tickRow(page, name) {
  const row = page.locator('.ant-modal .ant-table-tbody tr').filter({ hasText: name }).first();
  await row.locator('input[type=checkbox]').first().check({ force: true }); await page.waitForTimeout(600);
}
async function panelAction(page, label) {
  const b = page.locator('button').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) }); let ok = false;
  for (let i = (await b.count()) - 1; i >= 0; i--) { const e = b.nth(i); if (await e.isVisible().catch(() => false) && await e.isEnabled().catch(() => false)) { await e.click(); ok = true; break; } }
  return ok;
}
/** thanh_vien: màn chờ → Tài liệu cá nhân → hàng chủ đề «…» → Thêm tài liệu → chọn file → Xác nhận. Trả quan sát. */
async function memberUpload(browser, meeting, topicName, file, tag) {
  const o = { writes: [] };
  const tv = await L.login(browser, 'thanh_vien');
  try {
    const p = tv.page;
    p.on('response', (r) => { const m = r.request().method(); if (m !== 'GET' && r.url().includes('/api/')) o.writes.push(`${m} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); });
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await clickVisible(p.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu cá nhân$/ })); await p.waitForTimeout(2500);
    o.ev1 = await shot(p, tag, 'tv-tai-lieu-ca-nhan');
    const row = p.locator('tr, [class*=row]').filter({ hasText: topicName }).last();
    o.rowFound = (await row.count()) > 0;
    if (!o.rowFound) { o.txt = (await text(p)).slice(0, 300); return o; }
    await row.locator('button').last().click().catch(() => null); await p.waitForTimeout(1000);
    o.menu = san(await p.locator('.ant-dropdown:not(.ant-dropdown-hidden), [role=menu]').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const addOk = await clickVisible(p.locator('li, [role=menuitem], .ant-dropdown-menu-item').filter({ hasText: /Thêm tài liệu/ }));
    o.addOk = addOk; await p.waitForTimeout(1500);
    if (!addOk) { o.ev2 = await shot(p, tag, 'tv-khong-co-them-tai-lieu'); return o; }
    await p.locator('input[type=file]').last().setInputFiles(file); await p.waitForTimeout(3000);
    await p.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    o.toast = await toastPoll(p, 12); o.ev2 = await shot(p, tag, 'tv-sau-them');
    await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2500);
    await clickVisible(p.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu cá nhân$/ })); await p.waitForTimeout(2500);
    o.tvText = (await text(p)); o.ev3 = await shot(p, tag, 'tv-sau-tai-lai');
  } finally { await tv.ctx.close(); }
  return o;
}
const dev = (s) => `${s} · Tiên quyết lệch: ${'dựng'} theo đường đã quan sát`;

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A');
  FP.urlHit = ADM.page.url();
  if (!FP.urlHit.startsWith(L.BASE + '/admin')) throw new Error('Cổng môi trường không đạt: sai target ' + FP.urlHit);
  const canary = await ADM.api('GET', '/odata/Meetings?$top=1&$select=Id');
  if (canary.status < 200 || canary.status >= 300) throw new Error('Cổng môi trường không đạt: canary ' + canary.status);
  FP.selftest = 'ĐẠT — measurement-integrity 29/29';
  FP.canary = 'ĐẠT — admin_A mở trang quản trị, API Meetings trả ' + canary.status;
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  TPL = await L.findTemplate(ADM);
  // Lỗi dụng cụ (không phải DATA): thử lại đúng 1 lần với phiên mới (site chập chờn); vẫn lỗi → BLOCKED(TOOL) kèm ảnh. Phiên của lần thử đầu vẫn nằm trong `created` và được dọn.
  const guard = async (id, fn) => {
    if (!want(id)) return;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try { await fn(); return; } catch (e) {
        const msg = String(e.message).split('\n')[0];
        if (/^DATA/.test(msg) || attempt === 2) {
          const ev = await shot(ADM.page, id, 'loi').catch(() => null);
          rec(id, 'BLOCKED', { blockedCause: /^DATA/.test(msg) ? 'DATA' : 'TOOL', summary: `lỗi (lần ${attempt}): ${msg}`, evidence: ev ? [ev] : [] }); return;
        }
        console.log(`  ↻ ${id}: lỗi dụng cụ «${msg.slice(0, 80)}» — thử lại 1 lần`); await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await ADM.page.waitForTimeout(4000);
      }
    }
  };

  // ───── QTP_32 (Duyệt) & QTP_44 (Từ chối) — TL1 do admin_A tải, Tự động duyệt Tắt ─────
  let m32 = null;
  await guard('HKG_QTP_32', async () => {
    m32 = await seedPub('QTP_32');
    const fl = await buildTopic(m32, { name: `QA-AUTOTEST QTP_32 ${L.RUN_ID} CĐ1`, autoApprove: false, files: [fx('valid/valid_pdf_100KB.pdf', `QA-AUTOTEST QTP_32 ${L.RUN_ID} TL1.pdf`)] });
    const before = fl[0];
    if (!before || before.status !== 'WAIT_APPROVE') { rec('HKG_QTP_32', 'BLOCKED', { blockedCause: 'DATA', summary: `tiên quyết «Chờ duyệt» không dựng được: ${JSON.stringify(fl)}` }); return; }
    const s = await openPanel(browser, 'chu_tri', m32.id);
    try {
      const p = s.page; const c0 = counters(await text(p)); const ev1 = await shot(p, 'HKG_QTP_32', 'truoc');
      await tickRow(p, 'TL1.pdf'); const clicked = await panelAction(p, 'Duyệt');
      const toast = clicked ? await toastPoll(p, 12) : '';
      await L.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/); await p.waitForTimeout(2500);
      const ev2 = await shot(p, 'HKG_QTP_32', 'sau');
      const c1 = counters(await text(p)); const after = (await filesOf(m32.id))[0];
      const ok = after.status === 'APPROVED';
      rec('HKG_QTP_32', ok ? 'PASS' : 'FAIL', {
        summary: `chu_tri tick TL1 → «Duyệt»: nút bấm được=${clicked}; trạng thái ${before.status} → ${after.status}; bộ đếm [${c0}] → [${c1}]; toast «${toast || 'không có'}». Vế «thanh_vien tải TL1» (bước 1–4) chưa chạy: thanh_vien không có đường thêm tài liệu ngoài phòng đã quan sát → TL1 do admin_A tải ở form (Tự động duyệt Tắt).`,
        actual: `API: ${JSON.stringify(after)} · UI sau: ${c1}`, evidence: [ev1, ev2],
        label: ok ? undefined : 'Potential Failure — nếu trạng thái không đổi: khớp L-01 (ADO #7981); Q-HKG-42 build đã gồm fix chưa. KHÔNG log bug mới (H-02)', parts: { duyet: ok ? 'PASS' : 'FAIL', thanhVienTai: 'NOT_RUN' } });
    } finally { await s.ctx.close(); }
  });

  await guard('HKG_QTP_44', async () => {
    const m = await seedPub('QTP_44');
    const fl = await buildTopic(m, { name: `QA-AUTOTEST QTP_44 ${L.RUN_ID} CĐ1`, autoApprove: false, files: [fx('valid/valid_pdf_100KB.pdf', `QA-AUTOTEST QTP_44 ${L.RUN_ID} TL1.pdf`)] });
    if (!fl[0] || fl[0].status !== 'WAIT_APPROVE') { rec('HKG_QTP_44', 'BLOCKED', { blockedCause: 'DATA', summary: `tiên quyết «Chờ duyệt» không dựng được: ${JSON.stringify(fl)}` }); return; }
    const s = await openPanel(browser, 'chu_tri', m.id);
    try {
      const p = s.page; const c0 = counters(await text(p)); const ev1 = await shot(p, 'HKG_QTP_44', 'truoc');
      await tickRow(p, 'TL1.pdf'); const clicked = await panelAction(p, 'Từ chối'); await p.waitForTimeout(1200);
      const dlgTxt = san(await p.locator('[role=dialog]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160);
      await p.locator('[role=dialog] textarea').last().fill('thiếu chữ ký').catch(() => null);
      const ev2 = await shot(p, 'HKG_QTP_44', 'popup-ly-do');
      await L.dlgBtn(p, /^Từ chối$/); const toast = await toastPoll(p, 12); await p.waitForTimeout(1500);
      const ev3 = await shot(p, 'HKG_QTP_44', 'sau');
      const c1 = counters(await text(p)); const after = (await filesOf(m.id))[0];
      const ok = after.status === 'REJECTED' && /thiếu chữ ký/.test(after.note || '');
      rec('HKG_QTP_44', ok ? 'PASS' : 'FAIL', {
        summary: `chu_tri tick TL1 → «Từ chối» lý do «thiếu chữ ký»: popup «${dlgTxt}»; trạng thái ${fl[0].status} → ${after.status}, lý do lưu «${after.note}»; bộ đếm [${c0}] → [${c1}]; toast «${toast || 'không có'}». Vế thanh_vien tải (bước dựng) chưa chạy — TL1 do admin_A tải. Vế «?» hiện lý do ở UI chưa chấm (chưa dò vị trí icon).`,
        actual: `API: ${JSON.stringify(after)} · endpoint ghi: POST /api/FileTopics/reject-multiple (dò 12/10)`, evidence: [ev1, ev2, ev3],
        label: ok ? undefined : 'Potential Failure — nếu Từ chối không đổi trạng thái: khớp L-01 (ADO #7981). KHÔNG log bug mới (H-02)', parts: { tuChoi: ok ? 'PASS' : 'FAIL', hienLyDoDauHoi: 'NOT_RUN', thanhVienTai: 'NOT_RUN' } });
    } finally { await s.ctx.close(); }
  });

  // ───── TLC_78 / 80 / 82: luật duyệt theo cấu hình (thanh_vien tải ở màn chờ → Tài liệu cá nhân) ─────
  const ruleCase = async (id, tag, cfg, exp) => guard(id, async () => {
    const m = await seedPub(tag);
    const tname = `QA-AUTOTEST ${tag} ${L.RUN_ID} CĐ1`;
    await buildTopic(m, { name: tname, autoApprove: cfg.autoApprove, preparer: 'QA-AUTOTEST Thành viên', generalApprover: cfg.general });
    const o = await memberUpload(browser, m, tname, fx('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST ${tag} ${L.RUN_ID} TL1.pdf`), id);
    if (!o.rowFound || !o.addOk) {
      rec(id, 'BLOCKED', { blockedCause: 'FEATURE', summary: `thanh_vien (người chuẩn bị) không thêm được tài liệu ở màn chờ: hàng chủ đề thấy=${o.rowFound}; menu «…»: «${o.menu || ''}»; có «Thêm tài liệu»=${o.addOk}`, actual: o.txt || o.menu || '', evidence: [o.ev1, o.ev2].filter(Boolean), need: 'BA/Dev: đường thanh_vien thêm tài liệu vào chủ đề khi chưa vào phòng (Q-HKG-164 — thành viên ngoài danh sách chuẩn bị; ở đây thanh_vien ĐÃ là người chuẩn bị)' });
      return;
    }
    // Nguồn sự thật: tài liệu thanh_vien thêm ở màn chờ đi qua POST /api/meeting-personal-topic/add-attachment (không nằm trong meeting-config.documentTopics).
    // → đọc bằng UI: «Tài liệu cá nhân» của thanh_vien và panel Quản trị của chu_tri.
    const addCall = o.writes.find((w) => /meeting-personal-topic\/add-attachment/.test(w)) || '';
    const tvCnt = counters(o.tvText || '');
    const rowStat = ((o.tvText || '').match(/TL1\.pdf\s*(Đã duyệt|Chờ duyệt|Bị từ chối|Từ chối)?/) || [])[1] || '(trống)';
    const cs = await openPanel(browser, 'chu_tri', m.id);
    let panelCnt = '', panelRow = '', evP = null;
    try { panelCnt = counters(await text(cs.page)); panelRow = san(await cs.page.locator('.ant-modal .ant-table-tbody tr').filter({ hasText: 'TL1.pdf' }).first().innerText().catch(() => '')).replace(/\s+/g, ' '); evP = await shot(cs.page, id, 'chu-tri-panel'); } finally { await cs.ctx.close(); }
    const want = exp.first === 'APPROVED' ? /Đã duyệt: 1\/1/ : /Chờ duyệt: 1\/1/;
    const ok1 = want.test(tvCnt) && want.test(panelCnt);
    const unsent = /Đã duyệt: 0\/1/.test(tvCnt) && /Chờ duyệt: 0\/1/.test(tvCnt) && /Từ chối: 0\/1/.test(tvCnt) && rowStat === '(trống)';
    let step2 = null;
    if (ok1 && exp.approveBy) {
      const s = await openPanel(browser, exp.approveBy, m.id);
      try { await tickRow(s.page, 'TL1.pdf'); const clicked = await panelAction(s.page, 'Duyệt'); await s.page.waitForTimeout(1500); await L.dlgBtn(s.page, /^(Đồng ý|Xác nhận|OK)$/); await s.page.waitForTimeout(2500); step2 = { clicked, cnt: counters(await text(s.page)), ev: await shot(s.page, id, 'duyet-' + exp.approveBy) }; } finally { await s.ctx.close(); }
    }
    const ok2 = !exp.approveBy || (step2 && /Đã duyệt: 1\/1/.test(step2.cnt));
    const pass = ok1 && ok2;
    rec(id, pass ? 'PASS' : 'FAIL', {
      summary: `cấu hình: Tự động duyệt ${cfg.autoApprove ? 'Bật' : 'Tắt'}, người duyệt chung ${cfg.general || 'không'}. thanh_vien thêm TL1 ở màn chờ (${addCall || 'không thấy add-attachment'}) → «Tài liệu cá nhân» của thanh_vien: trạng thái dòng ${rowStat}, bộ đếm [${tvCnt}]; panel chu_tri [${panelCnt}]${panelRow ? ' · dòng: ' + panelRow.slice(0, 90) : ' · panel không có dòng TL1'}. Kỳ vọng ${exp.first === 'APPROVED' ? 'Đã duyệt 1' : 'Chờ duyệt 1'}.${exp.approveBy ? ` ${step2 ? exp.approveBy + ' bấm Duyệt (bấm được=' + step2.clicked + ') → [' + step2.cnt + ']' : 'bước Duyệt chưa chạy vì bước trước lệch'}` : ''}`,
      actual: `writes thanh_vien: ${o.writes.join(' ; ')} · toast: ${o.toast || '(không có)'}`, evidence: [o.ev1, o.ev2, o.ev3, evP, step2 && step2.ev].filter(Boolean),
      label: pass ? undefined : (unsent ? 'Requirement Unclear — tài liệu thanh_vien tải ở màn chờ nằm ở «Tài liệu cá nhân» trạng thái trống (chưa gửi), không tự thành Đã duyệt/Chờ duyệt; trái với kỳ vọng case nhưng KHỚP HKG_GCN_11 («chưa gửi», chu_tri không thấy). Hai case mâu thuẫn nhau → hỏi BA (liên quan Q-HKG-164/165). KHÔNG log bug (H-02)' : 'Potential Failure — phân loại qua analyze-failure; nếu lệch ở bước Duyệt: khớp L-01. KHÔNG log bug (H-02)') });
  });
  await ruleCase('HKG_TLC_78', 'TLC_78', { autoApprove: true, general: null }, { first: 'APPROVED' });
  await ruleCase('HKG_TLC_80', 'TLC_80', { autoApprove: false, general: 'QA-AUTOTEST Thư ký' }, { first: 'WAIT_APPROVE', approveBy: 'thu_ky', final: 'APPROVED' });
  // TLC_82: hai cấp — chủ đề có người duyệt riêng (thu_ky) rồi người duyệt chung. Cấu hình người duyệt riêng của chủ đề chưa dò → ghi chú dưới.
  if (want('HKG_TLC_82')) rec('HKG_TLC_82', 'BLOCKED', { blockedCause: 'DATA', summary: 'Cần ô «Người duyệt tài liệu của chủ đề» (bị khóa khi Tự động duyệt Bật, mở khi Tắt) và tài khoản nguoi_duyet_tl vào được panel (Q-HKG-49 / Q-HKG-146 chưa chốt: nguoi_duyet_tl không thấy phiên). Chưa dựng được vế hai cấp.', need: 'BA: Q-HKG-49, Q-HKG-146' });

  // ───── QTP_84: Tham gia → Vắng mặt (popup lý do) ─────
  await guard('HKG_QTP_84', async () => {
    const m = await seedPub('QTP_84');
    const tv = await L.login(browser, 'thanh_vien');
    await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }).catch(() => null);
    await tv.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await L.btn(tv.page, /^Xác nhận tham gia$/); await tv.page.waitForTimeout(1500); await L.dlgBtn(tv.page, /^(Đồng ý|Xác nhận|OK)$/); await tv.page.waitForTimeout(2500); await tv.ctx.close();
    const s = await openPanel(browser, 'admin_A', m.id);
    try {
      const p = s.page; await tabClick(p, /Thành phần tham dự/); await p.waitForTimeout(2500);
      const c0 = counters(await text(p)); const ev1 = await shot(p, 'HKG_QTP_84', 'truoc');
      const row = p.locator('tr, .ant-list-item, [role=row], [class*=row]').filter({ hasText: 'QA-AUTOTEST Thành viên' }).filter({ hasNotText: /Chủ trì|Thư ký|Hỗ trợ/ }).last();
      await row.locator('.ant-select').first().click(); await p.waitForTimeout(800);
      await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: /^Vắng mặt$/ }).first().click(); await p.waitForTimeout(1500);
      const dlg = san(await p.locator('[role=dialog]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200); const ev2 = await shot(p, 'HKG_QTP_84', 'popup-ly-do');
      await p.locator('[role=dialog] textarea, [role=dialog] input[type=text]').last().fill('đi công tác').catch(() => null);
      await L.dlgBtn(p, /^(Gửi|Lưu|Xác nhận)$/); const toast = await toastPoll(p, 10); await p.waitForTimeout(1500);
      const c1 = counters(await text(p)); const ev3 = await shot(p, 'HKG_QTP_84', 'sau');
      const rowTxt = san(await row.innerText().catch(() => '')).replace(/\s+/g, ' ');
      // chấm theo bộ đếm (trước: Tham gia 1, Vắng 0 → sau: Tham gia 0, Vắng 1, Chưa phản hồi giữ nguyên) + popup lý do có mặt; chữ trạng thái ở dòng chỉ ghi nhận
      const ok = /Tham gia: 1\/\d/.test(c0) && /Vắng mặt: 1\/\d/.test(c1) && /Tham gia: 0\/\d/.test(c1) && /Chưa phản hồi: 3\/\d/.test(c1) && /Lý do vắng mặt/.test(dlg);
      rec('HKG_QTP_84', ok ? 'PASS' : 'FAIL', { summary: `thanh_vien Tham gia → Vắng mặt: popup «${dlg}»; bộ đếm [${c0}] → [${c1}]; toast «${toast || 'không có'}»; dòng: ${rowTxt.slice(-60)}`, actual: `trước ${c0} · sau ${c1}`, evidence: [ev1, ev2, ev3], label: ok ? undefined : 'Potential Failure — QA xác nhận; KHÔNG log bug (H-02)' });
    } finally { await s.ctx.close(); }
  });

  // ───── TLT_93: nguoi_uy_quyen (không thuộc phiên) mở URL màn chờ ─────
  await guard('HKG_TLT_93', async () => {
    const m = await seedPub('TLT_93');
    const fl = await buildTopic(m, { name: `QA-AUTOTEST TLT_93 ${L.RUN_ID} CĐ1`, autoApprove: true, files: [fx('valid/valid_pdf_100KB.pdf', `QA-AUTOTEST TLT_93 ${L.RUN_ID} TL1 QA.pdf`)] });
    const docName = `QA-AUTOTEST TLT_93 ${L.RUN_ID} TL1 QA.pdf`;
    const tv = await L.login(browser, 'thanh_vien'); const cs = [];
    await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }).catch(() => null);
    await tv.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await clickVisible(tv.page.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu phiên họp$/ })); await tv.page.waitForTimeout(2500);
    const tvSees = (await text(tv.page)).includes('TL1 QA.pdf'); const evA = await shot(tv.page, 'HKG_TLT_93', 'doi-chung-thanh-vien'); await tv.ctx.close();
    const nu = await L.login(browser, 'nguoi_uy_quyen');
    try {
      const p = nu.page; p.on('response', (r) => { if (r.url().includes('/api/')) cs.push(`${r.request().method()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); });
      await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(5000);
      const url = new URL(p.url()); const t = await text(p); const ev = await shot(p, 'HKG_TLT_93', 'nguoi-uy-quyen');
      const leak = t.includes('TL1 QA.pdf') || t.includes(m.title);
      const docs2xx = cs.filter((c) => / 2\d\d$/.test(c) && /document|FileTopic|topic/i.test(c));
      rec('HKG_TLT_93', tvSees && !leak && !docs2xx.length ? 'PASS' : tvSees ? 'FAIL' : 'BLOCKED', { blockedCause: tvSees ? undefined : 'DATA',
        summary: `nguoi_uy_quyen mở URL màn chờ → ${url.pathname}; lộ tên phiên/tài liệu=${leak}; request tài liệu 2xx=${docs2xx.length}; đối chứng thanh_vien thấy TL1=${tvSees}. Tiên quyết lệch: TL1 do admin_A tải ở form (chu_tri chưa thêm được trong phòng — L-02); bước 1–2 «thẻ/Lịch họp cá nhân» chưa chấm.`,
        actual: `API: ${cs.slice(0, 8).join(' ; ') || '(không có)'} · đoạn màn: ${t.slice(0, 160)}`, evidence: [evA, ev], label: leak || docs2xx.length ? 'Potential Failure — lộ dữ liệu (P0): QA xác nhận NGAY. KHÔNG log bug (H-02)' : undefined });
    } finally { await nu.ctx.close(); }
  });

  await cleanupAll();
  await browser.close();
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) {} save(); process.exit(1); });
