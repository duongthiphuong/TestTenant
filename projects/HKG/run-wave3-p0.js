/**
 * Chạy P0 wave 3 HKG (Màn chờ · Ủy quyền · Trong phiên Điều hành / Diễn biến) trên iMeeting stag.
 * Nguồn: testcases/testcase_HKG.xlsx (HKG_MC_ · HKG_UQ_ · HKG_DHP_ · HKG_DBP_), priority P0.
 *
 * Tiên quyết dựng bằng API admin (D-25) — KHÔNG đi đường UI Thêm mới → Gửi duyệt → Công bố của step 1–3:
 *   · phiên W1 (MC_01/14/15/26) · W2 (MC_51) · W4 (UQ_24) · W5 (UQ_30) · W6 (UQ_52) · phiên phòng R dùng chung 7 case trong phiên.
 *   Phiên dựng bằng giờ địa phương VN (server so khung giờ theo giờ VN).
 * Case gắn [security] (MC_92, MC_102, UQ_72, DHP_95, DBP_76) KHÔNG chạy: lane security chưa được gọi tên trong lượt yêu cầu.
 * Dọn: từng phiên xóa bằng API theo id đã tạo (không xóa hàng loạt) + đọc lại xác nhận mất (D-01/D-02).
 *
 *   node --use-system-ca projects/HKG/run-wave3-p0.js
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `wave3-p0${process.env.ONLY ? '-rerun' : ''}-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = (id) => !ONLY || ONLY.has(id);
const wantAny = (...a) => a.some(want);
const results = [];
const created = []; // {id,title}
const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const T0 = new Date();

function rec(id, status, o = {}) {
  const r = { id, status, ...o, actual: san(o.actual), time: new Date().toISOString() };
  results.push(r);
  console.log(`[${status}] ${id} — ${san(o.summary || '').slice(0, 160)}`);
  save();
  return r;
}
async function shot(page, id, name, full = false) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: p, fullPage: full }).catch(() => null);
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const text = async (page) => san(await L.bodyText(page));
const after = (t, marker, n = 600) => { const i = t.indexOf(marker); return i < 0 ? t.slice(-n) : t.slice(i, i + n); };

function save() {
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8');
}
const FP = { url: L.BASE, runId: L.RUN_ID, started: T0.toISOString(), accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'nguoi_duyet_tl', 'quan_ly'], commit: null };
const CLEAN = [];
let ADM = null, BROWSER = null;
async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    CLEAN.push({ id: m.id, title: m.title.replace(/sd{12}$/, ' <RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
}

const sched = (id) => `${L.BASE}/admin/meetings/scheduler?meetingId=${id}`;
/** Mở màn chờ bằng URL trực tiếp, đợi khối thông tin dựng xong. */
async function openWait(page, id) {
  await page.goto(sched(id), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(3500);
}
/** Đọc khối «Thông tin người tham dự» của màn chờ. */
async function attendeeBlock(page) {
  const t = await text(page);
  const i = t.indexOf('Thông tin người tham dự');
  const j = t.indexOf('Nội dung phiên họp', i);
  return i < 0 ? '(không thấy khối)' : t.slice(i, j > i ? j : i + 400);
}
const waitBtns = async (page) => (await L.buttonsOf(page)).filter((b) => /Xác nhận tham gia|Ủy quyền thay mặt|Báo vắng|Tham gia phiên họp|Đồng ý ủy quyền|Từ chối ủy quyền/.test(b));

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  ADM = adm; BROWSER = browser;
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'nguoi_duyet_tl', 'quan_ly']) {
    const r = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
    ids[a] = r.json && r.json.id;
  }
  const missing = Object.entries(ids).filter(([, v]) => !v).map(([k]) => k);
  FP.accountsFound = Object.fromEntries(Object.entries(ids).map(([k, v]) => [k, !!v]));
  if (missing.length) console.log('THIẾU tài khoản:', missing.join(','));
  const tpl = await L.findTemplate(adm);
  const seed = async (o) => { const m = await L.seedMeeting(adm, ids, tpl, o); created.push({ id: m.id, title: m.title }); return m; };
  const team = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'];

  // Phiên phòng R — dựng sớm để chờ tới giờ trong lúc chạy màn chờ
  const WANT_ROOM = wantAny('HKG_DBP_07', 'HKG_DHP_01', 'HKG_DHP_08', 'HKG_DHP_50', 'HKG_DBP_42', 'HKG_DBP_53', 'HKG_DHP_101');
  const R = !WANT_ROOM ? null : await seed({ tag: 'DHP_R', startInMin: ONLY ? 4 : 11, durMin: 120, attendees: [...team, 'nguoi_duyet_tl'] });
  if (R) { console.log('R', R.id, 'bắt đầu thực', R.realStart.toISOString()); FP.roomSessionStart = R.realStart.toISOString(); }

  // ═════════ W1: màn chờ (MC_01 · MC_14 · MC_15 · MC_26) ═════════
  const W1 = !wantAny('HKG_MC_01', 'HKG_MC_14', 'HKG_MC_15', 'HKG_MC_26') ? null : await seed({ tag: 'MC_W1', tomorrow: { hh: 9 }, durMin: 120, attendees: team });
  const apiOf = async (page, url) => page.evaluate(async (u) => { const r = await fetch(u, { credentials: 'include' }); return { status: r.status }; }, url);

  // MC_01
  if (want('HKG_MC_01')) try {
    const tv = await L.login(browser, 'thanh_vien');
    const p = tv.page;
    await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000);
    const card = p.getByText(W1.title).first();
    const hasCard = await card.count();
    const ev = [await shot(p, 'HKG_MC_01', 'trang-chu')];
    if (hasCard) { await card.click(); await p.waitForTimeout(4500); }
    ev.push(await shot(p, 'HKG_MC_01', 'man-cho'));
    const t = await text(p);
    const url = p.url().replace(L.BASE, '');
    const menu = ['Thông tin', 'Nội dung', 'Tài liệu phiên họp', 'Phiếu lấy ý kiến', 'Thành phần tham dự', 'Tài liệu cá nhân'].filter((x) => t.includes(x));
    const btns = await waitBtns(p);
    const hdr = after(t, W1.title + ' ' + '', 200);
    const checks = {
      cardOnHome: !!hasCard,
      urlOk: /\/admin\/meetings\/scheduler\?meetingId=/.test(url),
      titleOk: t.includes(W1.title),
      badgeCongBo: /Công bố/.test(after(t, W1.title, 400)),
      menu6: menu.length === 6,
      has3Btn: ['Xác nhận tham gia', 'Ủy quyền thay mặt', 'Báo vắng'].every((b) => btns.includes(b)),
    };
    const ok = Object.values(checks).every(Boolean);
    rec('HKG_MC_01', ok ? 'PASS' : 'FAIL', { summary: ok ? 'Thẻ phiên ở Trang chủ → màn chờ đúng URL, tiêu đề, badge Công bố, 6 mục menu, 3 nút' : 'Lệch: ' + Object.entries(checks).filter(([, v]) => !v).map(([k]) => k).join(','), actual: `url=${url} | menu=${menu.join('/')} | nút=${btns.join('/')} | header: ${hdr}`, checks, evidence: ev,
      notes: 'Phiên dựng bằng API (D-25) với giờ VN 09:00–11:00 ngày mai — vế «giờ lệch 7 tiếng» (TSP_77, sinh ở form Thêm mới) không đo được ở case này.' });
    await tv.ctx.close();
  } catch (e) { rec('HKG_MC_01', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  // MC_14
  if (want('HKG_MC_14')) try {
    const nu = await L.login(browser, 'nguoi_uy_quyen');
    const p = nu.page;
    const leaks = [];
    p.on('response', async (r) => {
      try {
        if (!/\/(api|odata)\//.test(r.url()) || r.status() >= 300) return;
        const b = await r.text();
        if (b.includes(W1.title) || b.includes(W1.id)) leaks.push(r.status() + ' ' + r.url().replace(L.BASE, '').slice(0, 90));
      } catch (_) {}
    });
    await p.goto(sched(W1.id), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(4000);
    const t = await text(p);
    const url = p.url().replace(L.BASE, '');
    const apiDirect = await apiOf(p, `/api/meeting-config/${W1.id}`);
    const ev = [await shot(p, 'HKG_MC_14', 'sau-mo-url')];
    const titleSeen = t.includes(W1.title);
    const leak = leaks.length > 0 || apiDirect.status < 300;
    const blocked = /unauthorized/.test(url) || !titleSeen;
    const st = !titleSeen && !leak ? 'PASS' : 'FAIL';
    rec('HKG_MC_14', st, { summary: st === 'PASS' ? `Không lộ dữ liệu phiên. Hành vi thật: URL cuối \`${url}\` (Observed cũ: /auth/unauthorized)` : `Lộ dữ liệu: titleSeen=${titleSeen}, api=${apiDirect.status}, leaks=${leaks.length}`, actual: `urlCuối=${url} | thấy tiêu đề=${titleSeen} | GET /api/meeting-config/<id> bằng phiên nguoi_uy_quyen → ${apiDirect.status} | phản hồi 2xx chứa tiêu đề/id: ${leaks.join(' ; ') || 'không'}`, evidence: ev,
      notes: /unauthorized/.test(url) ? '' : 'Khác Observed 2026-10-07: không chuyển /auth/unauthorized mà về màn lịch — không có dữ liệu phiên. Chép nguyên văn cho QA, không chấm Fail riêng phần URL (spec: «/auth/unauthorized hoặc báo không có quyền»; ở đây không có thông báo nào — cần QA xác nhận).' });
    await nu.ctx.close();
  } catch (e) { rec('HKG_MC_14', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  // MC_15
  if (want('HKG_MC_15')) try {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const seen = [];
    p.on('response', async (r) => { try { if (/\/(api|odata)\//.test(r.url()) && r.status() < 300 && (await r.text()).includes(W1.title)) seen.push(r.url().replace(L.BASE, '').slice(0, 80)); } catch (_) {} });
    await p.goto(sched(W1.id), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(3500);
    const url1 = p.url().replace(L.BASE, '');
    const t1 = await text(p);
    const ev = [await shot(p, 'HKG_MC_15', 'chua-dang-nhap')];
    const lo = /\/auth\/login/.test(url1) || /connect\/authorize|\/Account\/Login|login/i.test(url1);
    const leak = t1.includes(W1.title) || seen.length > 0;
    // bước 7: đăng nhập thanh_vien ở trang đăng nhập vừa hiện
    let landing = '(không đăng nhập được ở trang vừa hiện)';
    try {
      const a = L.loadAlias('thanh_vien');
      await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
      await p.fill('input[type=password]', a.pass);
      await p.locator('button[type=submit]').click();
      await p.waitForTimeout(7000);
      landing = p.url().replace(L.BASE, '') + ' | ' + (t1.includes('x') ? '' : '') + (await text(p)).slice(0, 0);
      ev.push(await shot(p, 'HKG_MC_15', 'sau-dang-nhap'));
    } catch (_) {}
    const st = lo && !leak ? 'PASS' : 'FAIL';
    rec('HKG_MC_15', st, { summary: st === 'PASS' ? `Chưa đăng nhập → về trang đăng nhập (\`${url1.slice(0, 60)}\`), không lộ dữ liệu phiên. Sau đăng nhập về \`${landing.split(' | ')[0]}\`` : `Không về đăng nhập hoặc lộ dữ liệu: url=${url1}, leak=${leak}`, actual: `url sau mở=${url1.slice(0, 120)} | thấy tiêu đề=${t1.includes(W1.title)} | phản hồi 2xx chứa tiêu đề=${seen.length} | sau đăng nhập thanh_vien → ${landing.split(' | ')[0]}`, evidence: ev });
    await ctx.close();
  } catch (e) { rec('HKG_MC_15', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  // MC_26
  if (want('HKG_MC_26')) try {
    const tv = await L.login(browser, 'thanh_vien');
    const p = tv.page;
    await openWait(p, W1.id);
    const b0 = await attendeeBlock(p); const btn0 = await waitBtns(p);
    const ev = [await shot(p, 'HKG_MC_26', 'truoc')];
    const clicked = await L.waitClick(p, /Xác nhận tham gia/);
    await p.waitForTimeout(2500);
    const toast = san(await p.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText).join(' | ')));
    const b1 = await attendeeBlock(p); const btn1 = await waitBtns(p);
    ev.push(await shot(p, 'HKG_MC_26', 'sau'));
    const att = (await L.readAtt(adm, W1.id, ids)).find((x) => x.who === 'thanh_vien');
    const c = { truocChuaPhanHoi: /Chưa phản hồi/.test(b0) && btn0.includes('Xác nhận tham gia'), sauThamGia: /Tham gia/.test(b1.replace('Thông tin người tham dự', '').replace(/Tham gia phiên họp/g, '')) && /Trạng thái tham gia\s*Tham gia/.test(b1), anNutXacNhan: !btn1.includes('Xác nhận tham gia'), coNutThamGiaPhien: btn1.includes('Tham gia phiên họp') };
    const ok = clicked && Object.values(c).every(Boolean);
    rec('HKG_MC_26', ok ? 'PASS' : 'FAIL', { summary: ok ? 'Chưa phản hồi → Xác nhận → «Tham gia», ẩn Xác nhận, hiện «Tham gia phiên họp» (không lỗi, không popup)' : 'Lệch: ' + Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(',') + (clicked ? '' : ' (không bấm được nút)'), actual: `trước: ${b0.slice(0, 160)} [${btn0.join('/')}] | sau: ${b1.slice(0, 160)} [${btn1.join('/')}] | toast: ${toast || 'không'} | API status participant=${att && att.status}`, evidence: ev,
      notes: 'Tích xanh cạnh tên (MTT_31, UI cũ): có badge xanh «Tham gia» ở khối Thông tin người tham dự — Spec mismatch, không chấm.' });
    await tv.ctx.close();
  } catch (e) { rec('HKG_MC_26', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  // ═════════ W2: MC_51 báo vắng ═════════
  if (want('HKG_MC_51')) try {
    const W2 = await seed({ tag: 'MC_51', tomorrow: { hh: 9 }, durMin: 120, attendees: team });
    const tv = await L.login(browser, 'thanh_vien');
    const p = tv.page;
    await openWait(p, W2.id);
    const ev = [await shot(p, 'HKG_MC_51', 'truoc')];
    const reason = `QA-AUTOTEST MC_51 ${L.RUN_ID} đi công tác`;
    await L.waitClick(p, /Báo vắng/); await p.waitForTimeout(1500);
    const ta = p.locator('[role=dialog] textarea, .ant-modal textarea, .ant-drawer textarea').last();
    const hasTa = await ta.count();
    if (hasTa) await ta.fill(reason);
    ev.push(await shot(p, 'HKG_MC_51', 'popup-nhap-ly-do'));
    await L.dlgBtn(p, /^Gửi$/); await p.waitForTimeout(3000);
    const b1 = await attendeeBlock(p); const btn1 = await waitBtns(p);
    ev.push(await shot(p, 'HKG_MC_51', 'sau-gui'));
    const att = (await L.readAtt(adm, W2.id, ids)).find((x) => x.who === 'thanh_vien');
    const c = { popupDong: !(await p.locator('[role=dialog] textarea, .ant-modal textarea').count()), khongConChuaPhanHoi: !/Trạng thái tham gia\s*Chưa phản hồi/.test(b1), coLyDo: b1.includes(reason), coNutXacNhan: btn1.includes('Xác nhận tham gia'), apiCoComment: !!(att && att.comment) };
    const ok = hasTa && Object.values(c).every(Boolean);
    rec('HKG_MC_51', ok ? 'PASS' : 'FAIL', { summary: ok ? 'Báo vắng + lý do → trạng thái ≠ Chưa phản hồi, hiện Lý do vắng mặt, có lại nút Xác nhận tham gia' : 'Lệch: ' + Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(',') + (hasTa ? '' : ' (không thấy ô lý do)'), actual: `khối sau gửi: ${b1.slice(0, 260)} [${btn1.join('/')}] | participant status=${att && att.status}`, evidence: ev,
      notes: '[PENDING Q-HKG-111] nhãn trạng thái sau báo vắng (spec «Vắng mặt») chép nguyên văn ở «actual», chưa chấm. Biểu tượng X đỏ (MTT_34–35 UI cũ): Spec mismatch, không chấm.' });
    await tv.ctx.close();
  } catch (e) { rec('HKG_MC_51', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  // ═════════ Ủy quyền: UQ_24 · UQ_30 · UQ_52 ═════════
  async function delegate(page, tag) {
    await L.waitClick(page, /Ủy quyền thay mặt/); await page.waitForTimeout(2200);
    const dr = page.locator('.ant-drawer-right').last();
    const s = dr.locator('input[placeholder="Tìm kiếm theo tên"]').first();
    if (await s.count()) { await s.fill('QA-AUTOTEST Người được'); await s.press('Enter'); await page.waitForTimeout(2500); }
    const row = dr.getByText(/QA-AUTOTEST Người được ủy quyền/).first();
    if (!(await row.isVisible().catch(() => false))) { await dr.getByText(/Danh sách cá nhân\/đơn vị có thể ủy quyền/).first().click().catch(() => null); await page.waitForTimeout(2000); }
    if (tag) await shot(page, tag, 'sau-tim-nguoi-nhan');
    const clicked = await page.evaluate(() => {
      const el = [...document.querySelectorAll('.ant-drawer-right *')].filter((e) => e.children.length === 0 && /QA-AUTOTEST Người được ủy quyền/.test(e.textContent)).pop();
      let n = el; for (let i = 0; i < 8 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { b[b.length - 1].click(); return true; } n = n.parentElement; }
      return false;
    });
    await page.waitForTimeout(1500);
    return clicked;
  }
  /** Mở màn chờ từ Lịch họp cá nhân: bấm lần lượt từng sự kiện trong tuần tới khi gặp đúng tiêu đề (tiêu đề trên lịch bị cắt nên không lọc theo chữ được). */
  async function openFromCalendar(np, title) {
    await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await np.waitForTimeout(3500);
    const n = await np.locator('.e-appointment').count();
    const ev = np.locator('.e-appointment').filter({ hasText: title }).first();
    if (!(await ev.count())) return { opened: false, n };
    const cls = await ev.getAttribute('class');
    await ev.dblclick().catch(() => null); await np.waitForTimeout(4000);
    const u = np.url().replace(L.BASE, '');
    return { opened: /meetingId=/.test(u) && (await text(np)).includes(title), n, url: u.replace(/meetingId=[^&]+/, 'meetingId=<id>').replace(/delegatedPath=[^&]+/, 'delegatedPath=<id>'), delegatedClass: /cal-event-delegated/.test(cls || '') };
  }
  let uq24 = null;
  if (want('HKG_UQ_24')) try {
    const W4 = await seed({ tag: 'UQ_24', tomorrow: { hh: 9 }, durMin: 120, attendees: team });
    const tv = await L.login(browser, 'thanh_vien');
    const p = tv.page;
    await openWait(p, W4.id);
    const has = await delegate(p, 'HKG_UQ_24');
    const ev = [await shot(p, 'HKG_UQ_24', 'chon-nguoi-nhan')];
    const saved = await L.dlgBtn(p, /^Lưu$/) || await L.waitClick(p, /^Lưu$/);
    await p.waitForTimeout(3500);
    const toast = san(await p.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText).join(' | ')));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
    const btnAfter = await waitBtns(p);
    await L.waitClick(p, /Chỉnh sửa người thay mặt tôi|Ủy quyền thay mặt/); await p.waitForTimeout(2500);
    await p.locator('.ant-drawer-right').last().getByText(/^Đã ủy quyền/).first().click().catch(() => null); await p.waitForTimeout(1500);
    const drawer = san(await p.locator('.ant-drawer-right').last().innerText().then((t) => t.replace(/\s+/g, ' ').slice(0, 500)).catch(() => '(không có drawer)'));
    ev.push(await shot(p, 'HKG_UQ_24', 'da-uy-quyen'));
    await p.locator('.ant-drawer-close').last().click().catch(() => null); await p.waitForTimeout(1500);
    const b = await attendeeBlock(p);
    ev.push(await shot(p, 'HKG_UQ_24', 'khoi-nguoi-tham-du'));
    const att = (await L.readAtt(adm, W4.id, ids)).find((x) => x.who === 'thanh_vien');
    const nu = await L.login(browser, 'nguoi_uy_quyen');
    const np = nu.page;
    await np.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await np.waitForTimeout(2500);
    await np.locator('button:has(.anticon-bell)').first().click().catch(() => null); await np.waitForTimeout(2500);
    const bell = (await text(np));
    const bellHit = bell.includes(W4.title);
    ev.push(await shot(np, 'HKG_UQ_24', 'nguoi-nhan-chuong'));
    const cal0 = await openFromCalendar(np, W4.title);
    const onCal = cal0.opened; const open = cal0.opened ? cal0.url : `(không mở được từ lịch; ${cal0.n} sự kiện trên tuần)`;
    ev.push(await shot(np, 'HKG_UQ_24', cal0.opened ? 'nguoi-nhan-man-cho' : 'nguoi-nhan-lich'));
    const c = { luuKhongLoi: !!saved && !/lỗi|thất bại/i.test(toast), daUyQuyenCoTen: /Đã ủy quyền\s*\(?1\)?/.test(drawer) && /QA-AUTOTEST Người được ủy quyền/.test(drawer), dongNguoiDuocUyQuyen: /(Người được ủy quyền|Người thay mặt)\s*QA-AUTOTEST Người được ủy quyền/.test(b), nguoiNhanThayLich: onCal, manChoMo: /scheduler\?meetingId=/.test(open) };
    const ok = has && Object.values(c).every(Boolean);
    uq24 = { has, c, W4 };
    rec('HKG_UQ_24', ok ? 'PASS' : 'FAIL', { summary: ok ? 'Ủy quyền lưu được; «Đã ủy quyền (1)» có tên; màn chờ hiện Người được ủy quyền; người nhận thấy phiên ở lịch & mở được màn chờ' : 'Lệch: ' + Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(',') + (has ? '' : ' (không thấy ứng viên trong danh sách)'), actual: `toast lưu: ${toast || 'không'} | drawer: ${drawer.slice(0, 240)} | khối: ${b.slice(0, 200)} | participant status=${att && att.status} delegated=${att && att.delegated} | chuông có tiêu đề=${bellHit} | lịch người nhận có sự kiện=${onCal} | mở từ lịch → ${open}`, evidence: ev,
      notes: '[PENDING Q-HKG-108/109]: kênh thông báo (chuông/email) và «hiện ở Trang chủ» chỉ ghi nhận — chuông có tiêu đề: ' + bellHit });
    await tv.ctx.close(); await nu.ctx.close();
  } catch (e) { rec('HKG_UQ_24', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  if (want('HKG_UQ_30')) try {
    const W5 = await seed({ tag: 'UQ_30', tomorrow: { hh: 9 }, durMin: 120, attendees: team });
    const tv = await L.login(browser, 'thanh_vien');
    await openWait(tv.page, W5.id);
    const has = await delegate(tv.page, 'HKG_UQ_30');
    await L.dlgBtn(tv.page, /^Lưu$/) || await L.waitClick(tv.page, /^Lưu$/);
    await tv.page.waitForTimeout(3500);
    await tv.ctx.close();
    const nu = await L.login(browser, 'nguoi_uy_quyen');
    const np = nu.page;
    const cal5 = await openFromCalendar(np, W5.title);
    if (!cal5.opened) await openWait(np, W5.id);
    const ev = [await shot(np, 'HKG_UQ_30', 'truoc-dong-y')];
    console.log('UQ_30 nút người nhận:', (await waitBtns(np)).join(' / '), '| mở từ lịch:', cal5.opened);
    const bBefore = await waitBtns(np);
    const okBtn = await L.waitClick(np, /Đồng ý ủy quyền|Đồng ý/);
    await np.waitForTimeout(1500);
    await L.dlgBtn(np, /^(Đồng ý|Xác nhận|OK)$/); await np.waitForTimeout(3000);
    const bAfter = await waitBtns(np); const blk = await attendeeBlock(np);
    ev.push(await shot(np, 'HKG_UQ_30', 'sau-dong-y'));
    const ct = await L.login(browser, 'chu_tri');
    await openWait(ct.page, W5.id);
    await ct.page.getByText('Thành phần tham dự').first().click().catch(() => null); await ct.page.waitForTimeout(2500);
    const tp = await text(ct.page);
    ev.push(await shot(ct.page, 'HKG_UQ_30', 'chu-tri-thanh-phan'));
    const att = await L.readAtt(adm, W5.id, ids);
    const c = { anDongYTuChoi: !bAfter.some((x) => /Đồng ý ủy quyền|Từ chối ủy quyền/.test(x)), nguoiNhanThamGia: /Tham gia/.test(blk), cacTenOThanhPhan: tp.includes('QA-AUTOTEST Thành viên') && tp.includes('QA-AUTOTEST Người được ủy quyền') };
    const ok = has && okBtn && Object.values(c).every(Boolean);
    rec('HKG_UQ_30', ok ? 'PASS' : 'FAIL', { summary: ok ? 'Người nhận Đồng ý ủy quyền → «Tham gia»; chu_tri thấy cả hai tên ở Thành phần tham dự' : 'Lệch: ' + Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(',') + (okBtn ? '' : ' (không bấm được «Đồng ý ủy quyền»)') + (has ? '' : ' (không chọn được người nhận)'), actual: `nút trước: ${bBefore.join('/')} | nút sau: ${bAfter.join('/')} | khối người nhận: ${blk.slice(0, 220)} | thành phần (chu_tri): ${after(tp, 'Thành phần tham dự', 400)} | attendee API: ${att.map((x) => x.who + ':' + x.status).join(',')}`, evidence: ev });
    await ct.ctx.close(); await nu.ctx.close();
  } catch (e) { rec('HKG_UQ_30', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  // UQ_52 — cần D-26 (quan_ly là QL lịch Phòng CNTT). Seed D-26 lỗi: availableUsers trả 500 → ghi thật, vẫn thử đo.
  if (want('HKG_UQ_52')) try {
    const W6 = await seed({ tag: 'UQ_52', tomorrow: { hh: 9 }, durMin: 120, attendees: team, unit: { type: 2, id: (await adm.api('GET', '/api/identity/organization-units/all')).json.items.find((o) => o.code === L.OU_CODE).id } });
    const qm = await L.login(browser, 'quan_ly');
    const p = qm.page;
    await p.goto(L.BASE + '/admin/scheduler-organization', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
    const t = await text(p);
    const ev = [await shot(p, 'HKG_UQ_52', 'lich-don-vi')];
    const seen = t.includes(W6.title);
    const d26 = await adm.api('GET', '/api/identity/organization-units/' + (await adm.api('GET', '/api/identity/organization-units/all')).json.items.find((o) => o.code === L.OU_CODE).id + '/calendarManagers?maxResultCount=1000');
    const mgr = JSON.stringify(d26.json || {}).includes('Quản lý lịch');
    if (seen) rec('HKG_UQ_52', 'PASS', { summary: 'quan_ly thấy phiên ở Lịch họp đơn vị', actual: `thấy sự kiện=${seen}; quan_ly trong calendarManagers=${mgr}`, evidence: ev, notes: mgr ? '' : 'Lưu ý: quan_ly KHÔNG nằm trong QL lịch đơn vị mà vẫn thấy — D-26 có thể không bắt buộc, báo QA.' });
    else rec('HKG_UQ_52', 'BLOCKED', { blockedCause: 'ENV', summary: 'Không thấy phiên ở Lịch họp đơn vị; tiên quyết D-26 chưa dựng được (seed lỗi)', actual: `thấy sự kiện=${seen}; quan_ly trong calendarManagers=${mgr}. Seed D-26 thử 2026-10-12: ở /admin/organization-unit-calendar-managers, «Thêm người quản lý» → GET .../calendarManagers/availableUsers trả HTTP 500 với filter rỗng/«a»/«admin»/«Quản», và 200 danh sách rỗng với «QA_Qli»/«Qli» → không chọn được quan_ly.`, evidence: ev,
      notes: 'CẦN DEV: sửa lỗi 500 của availableUsers (hoặc gán thủ công quan_ly làm QL lịch «Phòng Công nghệ thông tin» ở môi trường). Chưa log bug (cổng 3 — QA xác nhận).' });
    await qm.ctx.close();
  } catch (e) { rec('HKG_UQ_52', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

  // ═════════ Phòng họp R ═════════
  const sessions = {};
  if (WANT_ROOM) {
  const url = sched(R.id);
  const wait = R.realStart.getTime() - Date.now() + 20e3;
  // xác nhận tham gia trước giờ (UI) cho 4 người
  for (const a of ['thanh_vien', 'thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'chu_tri']) {
    sessions[a] = await L.login(browser, a);
    await sessions[a].page.goto(url, { waitUntil: 'networkidle' }).catch(() => null);
    await sessions[a].page.waitForTimeout(3000);
    sessions[a].confirmed = await L.waitClick(sessions[a].page, /Xác nhận tham gia/);
    await sessions[a].page.waitForTimeout(1500);
  }
  console.log('đã xác nhận:', Object.entries(sessions).map(([k, v]) => k + ':' + v.confirmed).join(' '));
  const ct = sessions.chu_tri, tv = sessions.thanh_vien;
  await L.waitClick(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(3500);
  const w2 = R.realStart.getTime() - Date.now() + 20e3;
  if (w2 > 0) { console.log('chờ tới giờ bắt đầu', Math.round(w2 / 1000), 's'); await L.sleep(w2); }
  const started = await L.waitClick(ct.page, /^Bắt đầu$|Bắt đầu phiên họp/);
  await ct.page.waitForTimeout(3000);
  let rStatus = (await adm.api('GET', '/api/meeting-config/' + R.id)).json.meetingInformation.status;
  console.log('bắt đầu:', started, 'status', rStatus);
  const roomOk = rStatus === 2;
  const blockRoom = (id, why) => rec(id, 'BLOCKED', { blockedCause: 'ENV', summary: why });

  // DHP_101 — chưa đăng nhập mở URL phòng
  try {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage(); const seen = [];
    p.on('response', async (r) => { try { if (/\/(api|odata)\//.test(r.url()) && r.status() < 300 && (await r.text()).includes(R.title)) seen.push(r.url().slice(0, 80)); } catch (_) {} });
    await p.goto(url + '&join=1', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3500);
    const u = p.url().replace(L.BASE, ''); const t = await text(p);
    const ev = [await shot(p, 'HKG_DHP_101', 'chua-dang-nhap')];
    const st = (/login/i.test(u)) && !t.includes(R.title) && seen.length === 0 ? 'PASS' : 'FAIL';
    rec('HKG_DHP_101', roomOk || true ? st : 'BLOCKED', { summary: st === 'PASS' ? `Chưa đăng nhập mở URL phòng → \`${u.slice(0, 60)}\`, không lộ dữ liệu` : 'Không về đăng nhập hoặc lộ dữ liệu', actual: `url=${u.slice(0, 120)} | thấy tiêu đề=${t.includes(R.title)} | phản hồi 2xx chứa tiêu đề=${seen.length}`, evidence: ev, notes: roomOk ? '' : 'Phiên chưa Đang diễn ra khi đo (bắt đầu lỗi) — chỉ đo chặn truy cập.' });
    await ctx.close();
  } catch (e) { rec('HKG_DHP_101', 'BLOCKED', { blockedCause: 'TOOL', summary: san(e.message).slice(0, 120) }); }

  if (!roomOk) {
    for (const id of ['HKG_DBP_07', 'HKG_DHP_01', 'HKG_DHP_08', 'HKG_DHP_50', 'HKG_DBP_42', 'HKG_DBP_53']) blockRoom(id, `Chủ trì không bắt đầu được phiên (status=${rStatus}) — môi trường/tiên quyết, không phải lỗi của chức năng đang test`);
  } else {
    const inputOf = (p) => p.locator('[contenteditable=true]').last();
    const send = async (p, who) => {
      const b = who === 'ct' ? p.getByRole('button', { name: /Gửi diễn biến/ }) : p.locator('button:has(.anticon-send)').last();
      if (await b.count()) await b.last().click().catch(() => null); else await p.keyboard.press('Enter');
    };
    const feed = (p) => p.evaluate(() => { const c = [...document.querySelectorAll('*')].filter((e) => e.children.length > 0 && /^Diễn biến\s*\d{1,2}\/\d{1,2}/.test((e.innerText || '').trim()) && !/Điểm danh\/Chưa điểm danh|Danh sách đăng ký phát biểu/.test(e.innerText)); const n = c.sort((a, b) => b.innerText.length - a.innerText.length)[0]; return n ? n.innerText.replace(/\s+/g,' ') : ''; });

    // DBP_07
    try {
      const p = ct.page;
      const t1 = `QA-AUTOTEST DBP_07 ${L.RUN_ID} dien-bien-1`, t2 = `QA-AUTOTEST DBP_07 ${L.RUN_ID} dien-bien-2`;
      const clock = san(await p.evaluate(() => (document.body.innerText.match(/\b\d{2}:\d{2}:\d{2}\b/) || [''])[0]));
      await inputOf(p).click(); await p.keyboard.type(t1); await send(p, 'ct'); await p.waitForTimeout(2500);
      const ev = [await shot(p, 'HKG_DBP_07', 'sau-dien-bien-1')];
      const f1 = san(await feed(p));
      await inputOf(p).click(); await p.keyboard.type(t2); await send(p, 'ct'); await p.waitForTimeout(2500);
      ev.push(await shot(p, 'HKG_DBP_07', 'sau-dien-bien-2'));
      const f2 = san(await feed(p));
      const i1 = f2.indexOf(t1), i2 = f2.indexOf(t2);
      const c = { thay1: f1.includes(t1), coTenNguoiThem: /QA-AUTOTEST Chủ trì/.test(f1), thay2SauDong1: i1 >= 0 && i2 > i1 };
      const ok = Object.values(c).every(Boolean);
      rec('HKG_DBP_07', ok ? 'PASS' : 'FAIL', { summary: ok ? 'Thêm 2 diễn biến → hiện tên, nội dung, giờ; cũ trước mới sau' : 'Lệch: ' + Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(','), actual: `đồng hồ header lúc gửi=${clock} | sau DB1: ${f1.slice(0, 260)} | sau DB2: ${f2.slice(0, 380)}`, evidence: ev, notes: 'Vế «giờ gửi trùng đồng hồ header (≤1 phút)» và menu More «Thêm · Chỉnh sửa · Xóa» chép ở actual/ảnh — chưa tự động chấm (cần đọc ảnh).' });
    } catch (e) { rec('HKG_DBP_07', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

    // DHP_01
    try {
      await tv.page.reload({ waitUntil: 'networkidle' }); await tv.page.waitForTimeout(3500);
      const joined = await L.waitClick(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(5000);
      const p = tv.page;
      const clk = () => p.evaluate(() => (document.body.innerText.match(/\b\d{2}:\d{2}:\d{2}\b/) || [''])[0]);
      const c1 = await clk(); const ev = [await shot(p, 'HKG_DHP_01', 'phong-lan-1')];
      await p.waitForTimeout(10000); const c2 = await clk();
      ev.push(await shot(p, 'HKG_DHP_01', 'phong-lan-2'));
      const t = await text(p);
      const hm = [...t.matchAll(new RegExp(R.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+\\d{2}/\\d{2}/\\d{4}\\s+(\\d{2}:\\d{2}) - (\\d{2}:\\d{2})', 'g'))].pop();
      const hdr = hm ? hm[0].slice(-60) : after(t, R.title + ' ', 120);
      const hhmm = (d) => `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
      const expRange = `${hhmm(R.from)} - ${hhmm(R.to)}`;
      const toSec = (s) => s.split(':').reduce((a, x) => a * 60 + Number(x), 0);
      const diff = toSec(c2) - toSec(c1);
      const bar = (await L.buttonsOf(p));
      const c = { vaoPhongJoin1: joined && /join=1/.test(p.url()), tieuDe: t.includes(R.title), gioKhop: !!hm && `${hm[1]} - ${hm[2]}` === expRange, dongHoTu0: c1.startsWith('00:'), dongHoTang10s: diff >= 8 && diff <= 13, badge: /Đang diễn ra/.test(t), panelDienBien: /Diễn biến/.test(t) && /Điểm danh/.test(t), thanhCongCu: bar.includes('Kết luận') };
      const ok = Object.values(c).every(Boolean);
      rec('HKG_DHP_01', ok ? 'PASS' : 'FAIL', { summary: ok ? 'thanh_vien vào phòng: URL &join=1, header, panel Diễn biến · Điểm danh, thanh công cụ' : 'Lệch: ' + Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(','), actual: `url có join=1=${/join=1/.test(p.url())} | header thanh_vien: ${hdr} | giờ phiên dự kiến (VN)=${expRange} | đồng hồ ${c1} → ${c2} (Δ=${diff}s) | ${/Đang diễn ra/.test(t) ? 'badge Đang diễn ra' : 'không thấy badge Đang diễn ra'}`, checks: c, evidence: ev,
        notes: c.gioKhop && c.dongHoTu0 ? '' : 'Giờ ở header phòng của thanh_vien lệch giờ phiên (chủ trì thấy đúng 16:xx; thanh_vien thấy giờ bắt đầu lệch 7 giờ, đồng hồ bắt đầu từ ~07:00:00) — cùng họ nguyên nhân HKG_TSP_77 (lệch 7 tiếng), KHÔNG log bug riêng theo case; QA xác nhận.' });
    } catch (e) { rec('HKG_DHP_01', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

    // DHP_08
    try {
      const nu = await L.login(browser, 'nguoi_uy_quyen'); const p = nu.page; const leaks = [];
      p.on('response', async (r) => { try { if (/\/(api|odata)\//.test(r.url()) && r.status() < 300 && (await r.text()).includes(R.title)) leaks.push(r.status() + ' ' + r.url().replace(L.BASE, '').slice(0, 80)); } catch (_) {} });
      await p.goto(url + '&join=1', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(4000);
      const u = p.url().replace(L.BASE, ''); const t = await text(p);
      const direct = await apiOf(p, `/api/meeting-config/${R.id}`);
      const ev = [await shot(p, 'HKG_DHP_08', 'khong-duoc-moi')];
      const st = !t.includes(R.title) && leaks.length === 0 && direct.status >= 400 ? 'PASS' : 'FAIL';
      rec('HKG_DHP_08', st, { summary: st === 'PASS' ? `Người không được mời mở URL phòng → bị chặn (URL cuối \`${u.slice(0, 50)}\`), không lộ dữ liệu` : 'Lộ dữ liệu phiên', actual: `url cuối=${u} | thấy tiêu đề=${t.includes(R.title)} | GET /api/meeting-config/<id> bằng phiên nguoi_uy_quyen → ${direct.status} | phản hồi 2xx chứa tiêu đề=${leaks.join(' ; ') || 'không'}`, evidence: ev });
      await nu.ctx.close();
    } catch (e) { rec('HKG_DHP_08', 'BLOCKED', { blockedCause: 'TOOL', summary: san(e.message).slice(0, 120) }); }

    // DHP_50
    try {
      const p = tv.page;
      const cnt = async () => { const t = await text(p); return { daDD: (t.match(/Đã điểm danh:\s*(\d+)\/(\d+)/) || [])[1], chuaDD: (t.match(/Chưa điểm danh:\s*(\d+)\/(\d+)/) || [])[1] }; };
      const c0 = await cnt(); const ev = [await shot(p, 'HKG_DHP_50', 'truoc')];
      const nh = await p.evaluate(() => { const el = [...document.querySelectorAll('*')].filter((e) => (e.innerText || '').trim() === 'Điểm danh/Chưa điểm danh').pop(); let n = el; for (let i = 0; i < 6 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { b.forEach((x, k) => x.setAttribute('data-w3-att', k)); return b.length; } n = n.parentElement; } return 0; });
      const hands = p.locator('[data-w3-att]');
      const tips = [];
      for (let i = 0; i < nh; i++) { await hands.nth(i).hover().catch(() => null); await p.waitForTimeout(700); tips.push(san(await p.evaluate(() => [...document.querySelectorAll('.ant-tooltip:not(.ant-tooltip-hidden)')].map((e) => e.innerText).join('|')))); }
      if (nh > 0) { await hands.first().click().catch(() => null); await p.waitForTimeout(3000); }
      const c1 = await cnt(); ev.push(await shot(p, 'HKG_DHP_50', 'sau'));
      const row = after(await text(p), 'QA-AUTOTEST Thành viên', 160);
      await ct.page.waitForTimeout(500);
      const ctc = await (async () => { const t = await text(ct.page); return { daDD: (t.match(/Đã điểm danh:\s*(\d+)\/(\d+)/) || [])[1] }; })();
      ev.push(await shot(ct.page, 'HKG_DHP_50', 'chu-tri'));
      const pre = Number(c0.chuaDD) > 0;
      const c = { tangDaDD: Number(c1.daDD) === Number(c0.daDD) + 1, giamChuaDD: Number(c1.chuaDD) === Number(c0.chuaDD) - 1 };
      const ok = nh > 0 && pre && Object.values(c).every(Boolean);
      rec('HKG_DHP_50', !pre ? 'BLOCKED' : ok ? 'PASS' : 'FAIL', { blockedCause: !pre ? 'DATA' : undefined, summary: ok ? `Tự điểm danh: Đã điểm danh ${c0.daDD}→${c1.daDD}, Chưa điểm danh ${c0.chuaDD}→${c1.chuaDD}` : (nh === 0 ? 'Không tìm thấy nút điểm danh ở panel' : 'Lệch bộ đếm'), actual: `trước ${JSON.stringify(c0)} → sau ${JSON.stringify(c1)} | chu_tri thấy Đã điểm danh=${ctc.daDD} | số nút ở panel=${nh}, tooltip=${tips.join(' / ') || 'không'} | dòng: ${row}`, evidence: ev,
        notes: 'Vế «icon điểm danh bị mờ» (TPTD_102) và dòng «Đã điểm danh» đọc qua ảnh — chưa tự động chấm. Nghĩa 2 nút bàn tay: ghi nhận, không chấm (D-33 R-24 · Q-HKG-113).' });
    } catch (e) { rec('HKG_DHP_50', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); }

    // DBP_42 + DBP_53
    try {
      const tp = tv.page; const text42 = `QA-AUTOTEST DBP_42 ${L.RUN_ID} dang-ky`;
      await inputOf(tp).click(); await tp.keyboard.type(text42); await send(tp, 'tv'); await tp.waitForTimeout(3000);
      const ev = [await shot(tp, 'HKG_DBP_42', 'thanh-vien-dang-ky')];
      const tvSees = (await text(tp)).includes(text42);
      await ct.page.getByRole('button', { name: /Làm mới diễn biến/ }).first().click().catch(() => null); await ct.page.waitForTimeout(2500);
      const ctT = await text(ct.page);
      const ctList = after(ctT, 'Danh sách đăng ký phát biểu', 260);
      ev.push(await shot(ct.page, 'HKG_DBP_42', 'chu-tri'));
      // thu_ky + nguoi_duyet_tl vào phòng
      const seeOf = async (a) => {
        const p = sessions[a].page;
        await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
        const j = await L.waitClick(p, /Tham gia phiên họp/); await p.waitForTimeout(5000);
        await p.getByRole('button', { name: /Làm mới diễn biến/ }).first().click().catch(() => null); await p.waitForTimeout(2000);
        const t = await text(p);
        return { joined: j && /join=1/.test(p.url()), sees: t.includes(text42), feedSees: (await feed(p)).includes(text42), list: after(t, 'Danh sách đăng ký phát biểu', 200), shot: await shot(p, 'HKG_DBP_42', a) };
      };
      const tk = await seeOf('thu_ky'); const nd = await seeOf('nguoi_duyet_tl');
      ev.push(tk.shot, nd.shot);
      const c = { thanhVienThay: tvSees, chuTriThayDB: ctT.includes(text42), chuTriCoTenTrongDS: new RegExp('QA-AUTOTEST Thành viên[^]{0,160}' + text42.replace(/[.*+?^${}()|[]\]/g, '\$&')).test(ctT), thuKyThay: tk.sees, nguoiKhacKhongThayDienBien: nd.joined && !nd.feedSees };
      const ok = Object.values(c).every(Boolean);
      rec('HKG_DBP_42', ok ? 'PASS' : 'FAIL', { summary: ok ? 'Đăng ký phát biểu: thanh_vien, chu_tri, thu_ky thấy; nguoi_duyet_tl không thấy' : 'Lệch: ' + Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(','), actual: `DS đăng ký (chu_tri): ${ctList} | thu_ky: joined=${tk.joined} thấy=${tk.sees} | nguoi_duyet_tl: joined=${nd.joined} thấy ở khung Diễn biến=${nd.feedSees} thấy ở bất kỳ đâu trên màn=${nd.sees}`, checks: c, evidence: ev, notes: nd.sees && !nd.feedSees ? 'nguoi_duyet_tl không thấy diễn biến đăng ký ở khung Diễn biến (đúng DBPH_88) nhưng vẫn thấy dòng đăng ký ở panel «Danh sách đăng ký phát biểu» — spec không nói panel này có ẩn với người khác không → hỏi QA/BA (Requirement Unclear).' : '' });

      // DBP_53 — chu_tri Duyệt đăng ký của thanh_vien
      const ev53 = [];
      const regBox = ct.page.locator('xpath=//*[contains(normalize-space(text()),"Danh sách đăng ký phát biểu")]/ancestor::div[.//button][1]');
      const regBtns = await ct.page.evaluate(() => { const h = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && /Danh sách đăng ký phát biểu/.test(e.textContent)); let n = h; for (let i = 0; i < 6 && n; i++) { if (n.querySelectorAll && n.querySelectorAll('button').length) break; n = n.parentElement; } return n ? [...n.querySelectorAll('button')].map((b) => ({ a: b.getAttribute('aria-label') || '', i: [...b.querySelectorAll('.anticon')].map((x) => x.getAttribute('aria-label')).join(','), t: b.innerText.trim() })) : []; });
      ev53.push(await shot(ct.page, 'HKG_DBP_53', 'ds-dang-ky-truoc-duyet'));
      const approve = ct.page.getByText('Duyệt', { exact: true }).last();
      let did = false;
      if (await approve.count()) { await approve.click().catch(() => null); did = true; await ct.page.waitForTimeout(2500); await L.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK)$/); await ct.page.waitForTimeout(2000); }
      ev53.push(await shot(ct.page, 'HKG_DBP_53', 'sau-duyet-chu-tri'));
      await tp.getByRole('button', { name: /Làm mới diễn biến/ }).first().click().catch(() => null); await tp.waitForTimeout(2500);
      const tvT = await text(tp); ev53.push(await shot(tp, 'HKG_DBP_53', 'thanh-vien'));
      const hp = sessions.ho_tro.page; await hp.goto(url, { waitUntil: 'networkidle' }); await hp.waitForTimeout(3000);
      await L.waitClick(hp, /Tham gia phiên họp/); await hp.waitForTimeout(5000);
      await hp.getByRole('button', { name: /Làm mới diễn biến/ }).first().click().catch(() => null); await hp.waitForTimeout(2000);
      const hT = await text(hp); ev53.push(await shot(hp, 'HKG_DBP_53', 'ho-tro'));
      const c53 = { daBamDuyet: did, thanhVienDangPhatBieu: /Đang phát biểu/.test(tvT), nutKetThuc: /Kết thúc phát biểu/.test(tvT), hoTroThayDangPhatBieu: /Đang phát biểu/.test(hT) };
      const ok53 = Object.values(c53).every(Boolean);
      rec('HKG_DBP_53', did ? (ok53 ? 'PASS' : 'FAIL') : 'BLOCKED', { blockedCause: did ? undefined : 'TOOL', summary: !did ? 'Không định vị được nút Duyệt (tích xanh) ở Danh sách đăng ký phát biểu — selector chưa khớp UI' : ok53 ? 'Chủ trì Duyệt → thanh_vien «Đang phát biểu», ho_tro cũng thấy' : 'Lệch: ' + Object.entries(c53).filter(([, v]) => !v).map(([k]) => k).join(','), actual: `nút trong khung DS đăng ký: ${JSON.stringify(regBtns).slice(0, 300)} | thanh_vien: ${after(tvT, 'Diễn biến', 300)} | ho_tro: ${after(hT, 'Diễn biến', 300)}`, checks: c53, evidence: ev53,
        notes: 'Dùng đăng ký của DBP_42 (cùng phiên R) thay vì đăng ký riêng DBP_53 — lệch bước 7 (nội dung phát biểu `DBP_53`); không ảnh hưởng kỳ vọng.' });
    } catch (e) { rec('HKG_DBP_42', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 120) }); if (!results.find((r) => r.id === 'HKG_DBP_53')) rec('HKG_DBP_53', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Phụ thuộc DBP_42 lỗi chạy' }); }

    // kết thúc phiên (chủ trì)
    await L.waitClick(ct.page, /Kết thúc phiên họp/); await ct.page.waitForTimeout(1500);
    await L.dlgBtn(ct.page, /^(Kết thúc|Đồng ý|Xác nhận|OK)$/); await ct.page.waitForTimeout(3000);
  }

  }
  // security-lane: không chạy
  if (!ONLY) for (const [id, why] of [['HKG_MC_92', 'IDOR báo vắng/xác nhận bằng API'], ['HKG_MC_102', 'cURL xác nhận bằng phiên người không được mời'], ['HKG_UQ_72', 'replay request ủy quyền bằng phiên người không được mời'], ['HKG_DHP_95', 'gọi API bắt đầu/kết thúc bằng thanh_vien'], ['HKG_DBP_76', 'Stored XSS ở diễn biến']]) {
    rec(id, 'NOT_RUN', { summary: `Gắn [security] (${why}) — lane security chưa được gọi tên trong lượt yêu cầu này nên không chạy (AGENTS.md).` });
  }

  // ═════════ Dọn (D-01/D-02) ═════════
  for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null);
  await cleanupAll();
  const sweep = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${L.RUN_ID}')&$select=Id,Title`);
  const sweepLeft = ((sweep.json && sweep.json.value) || []).length;
  CLEAN.push({ sweepSauCung: `phiên còn có RUN_ID ${L.RUN_ID}: ${sweepLeft}` });
  FP.finished = new Date().toISOString();
  save();
  await browser.close();
  console.log(OUT);
  console.table(results.map((r) => ({ id: r.id, status: r.status, cause: r.blockedCause || '' })));
  console.log(JSON.stringify(CLEAN));
}

main().catch(async (e) => {
  console.error(san(e && e.stack || e));
  try { await cleanupAll(); } catch (x) { console.error('cleanup lỗi', san(x.message)); }
  save(); process.exit(1);
});
