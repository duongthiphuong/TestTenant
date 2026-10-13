/**
 * Wave 7 · Phân quyền tổng (HKG_PQ_*) — lượt bổ sung: các case chức năng chưa có kịch bản (PQ_08–11, 13, 17, 18, 60, 61, 64, 67 + case cần phiên Đang diễn ra).
 * KHÔNG chạy: mọi case gắn [security] (phát lại request, đổi token, mass assignment…). Case cần phiên «Đang diễn ra» (PQ_19/20/21) KHÔNG chạy:
 * bắt đầu phiên để lại rác không xóa được (Q-HKG-106) — chờ QA đồng ý. Phiên dựng bằng API, dọn theo id + đọc lại (D-01/D-02).
 *   node --use-system-ca projects/HKG/run-w7-pq2.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('pq2', ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen']);
const { rec, shot, created, CLEAN } = R;
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);
let ADM, IDS = {}, TPL; const sess = {};
const S = async (browser, a) => (sess[a] = sess[a] || await L.login(browser, a));
const pub = async (tag, o = {}) => { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, ...o }); created.push({ id: m.id, title: m.title }); return m; };
async function cleanupAll() { if (!ADM) return; for (const m of created) { if (CLEAN.some((c) => c.id === m.id)) continue; const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); } R.save(); }
const isUnauth = (u) => /\/auth\/unauthorized/.test(u);
const floor = (t, net) => t.trim().length >= 0 && !(net || []).some((n) => n.s >= 500) && !/at .*\.cs|Exception|stack trace|[A-Z]:\\|\/var\/|\/app\//i.test(t);
/** Mở route; chờ 5 giây; trả {url, unauth, rows, add, text, net(request dữ liệu), blank}. */
async function visit(s, route, id, tag) {
  const p = s.page; const net = []; const on = (r) => { if (/\/odata\/|\/api\//.test(r.url())) net.push({ s: r.status(), p: new URL(r.url()).pathname }); };
  p.on('response', on); await p.goto(L.BASE + route, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(5000); p.off('response', on);
  const t = san(await L.bodyText(p)); const out = { route, url: new URL(p.url()).pathname + new URL(p.url()).search, unauth: isUnauth(p.url()), rows: await p.locator('.ant-table-tbody tr.ant-table-row').count(), add: await p.getByRole('button', { name: /Thêm mới|Thêm/ }).count(), text: t.replace(/iMeeting Trang chủ.*?Tải ứng dụng/, '').slice(0, 180), net, blank: t.trim().length < 30 };
  out.ev = await shot(p, id, tag); return out;
}
const fmt = (v) => `${v.route} → ${v.url}${v.unauth ? ' (unauthorized)' : ''}; dòng=${v.rows}, Thêm=${v.add}, HTTP dữ liệu: [${[...new Set(v.net.map((n) => n.s))].join(',') || 'không có request'}]; chữ «${v.text.slice(0, 80)}»`;

async function main() {
  await W.envGate();
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now();
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  TPL = await L.findTemplate(ADM);
  const run = async (id, fn) => { if (!want(id)) return; if (Date.now() - (ADM.t || 0) > 5 * 60e3) { const old = ADM; ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now(); await old.ctx.close().catch(() => null); } try { await fn(); } catch (e) { const c = W.causeOf(e); rec(id, 'BLOCKED', { blockedCause: /^DATA/.test(e.message) ? 'DATA' : c, summary: (c === 'ENV' ? 'sự cố môi trường: ' : 'lỗi dụng cụ: ') + e.message.split('\n')[0] }); } };
  const blocked = (id, cause, why) => { if (want(id)) rec(id, 'BLOCKED', { blockedCause: cause, summary: why }); };
  const notRun = (id, why) => { if (want(id)) rec(id, 'NOT_RUN', { summary: why }); };

  await run('HKG_PQ_08', async () => {
    const out = []; for (const al of ['nguoi_duyet_tl', 'nguoi_uy_quyen']) { const s = await S(browser, al); for (const r of ['/admin/votings', '/admin/votings/surveys', '/admin/votings/my']) { const v = await visit(s, r, 'HKG_PQ_08', al + r.replace(/\W+/g, '_').slice(-12)); out.push({ al, ...v }); } }
    const lg = out.filter((o) => o.route !== '/admin/votings/my' && (o.rows || o.add)); rec('HKG_PQ_08', lg.length || out.some((o) => !floor(o.text, o.net)) ? 'FAIL' : 'PASS', { summary: out.map((o) => `${o.al}: ${fmt(o)}`).join(' || ') + ' (quyền Mẫu phiếu — Q-HKG-167 chưa chấm)', evidence: out.map((o) => o.ev).slice(0, 3) });
  });
  await run('HKG_PQ_09', async () => {
    const s = await S(browser, 'quan_ly'); await s.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await s.page.waitForTimeout(2500); const menu = await W.sideMenu(s.page); const a = await visit(s, '/admin/votings', 'HKG_PQ_09', 'votings'); const b = await visit(s, '/admin/votings/surveys', 'HKG_PQ_09', 'surveys');
    const btnsB = await s.page.locator('button').evaluateAll((bs) => bs.filter((x) => x.getClientRects().length).map((x) => (x.innerText || x.getAttribute('aria-label') || '').trim()).filter(Boolean)); const rowBtns = await s.page.locator('.ant-table-tbody tr.ant-table-row').first().locator('button').evaluateAll((bs) => bs.map((x) => x.getAttribute('aria-label') || x.innerText.trim())).catch(() => []);
    rec('HKG_PQ_09', a.unauth && !a.rows && !a.add ? 'PASS' : 'FAIL', { summary: `menu: ${menu.join(' · ')}; ${fmt(a)}; ${fmt(b)}; nút trên /surveys: [${btnsB.join(' | ')}]; nút dòng: [${rowBtns.join(',')}] (quyền Mẫu phiếu/Phiếu lấy ý kiến của quan_ly — Q-HKG-167 chưa chấm)`, evidence: [a.ev, b.ev] });
  });
  await run('HKG_PQ_10', async () => {
    const s = await S(browser, 'thanh_vien'); const routes = ['/admin/meetings/types', '/admin/meetings/rooms', '/admin/meetings/guests', '/admin/organization-unit-calendar-managers', '/admin/votings', '/admin/votings/surveys', '/admin/meetings/scheduler-organization', `/admin/route-khong-co-trong-menu-${L.RUN_ID}`]; const res = []; for (const r of routes) res.push(await visit(s, r, 'HKG_PQ_10', r.replace(/\W+/g, '_').slice(-24)));
    const leak = res.filter((v) => v.rows > 0 || v.add > 0 || v.net.some((n) => n.s === 200 && /\/odata\//.test(n.p))); const spin = res.filter((v) => v.blank);
    rec('HKG_PQ_10', leak.length ? 'FAIL' : 'PASS', { summary: 'Bảng kiểu chặn thanh_vien: ' + res.map((v) => `${v.route} → ${v.unauth ? 'unauthorized' : v.blank ? 'TRANG TRẮNG' : v.url}`).join(' | ') + `; lộ dữ liệu/Thêm mới: [${leak.map((v) => v.route)}]; trang trắng: [${spin.map((v) => v.route)}] (kiểu chặn chép nguyên văn — Q-HKG-67)`, actual: res.map(fmt).join(' || ').slice(0, 1500), evidence: res.slice(0, 4).map((v) => v.ev) });
  });
  await run('HKG_PQ_11', async () => {
    const s = await S(browser, 'thanh_vien'); const v = await visit(s, '/admin/votings', 'HKG_PQ_11', 'unauthorized'); const p = s.page; const title = await p.title(); const info = await p.evaluate(() => ({ h: [...document.querySelectorAll('h1,h2,h3,h4,h5')].map((e) => e.innerText.trim()), btns: [...document.querySelectorAll('button,a')].filter((e) => e.getClientRects().length).map((e) => e.innerText.trim()).filter(Boolean).slice(0, 12) }));
    let after = null; const back = p.locator('button, a').filter({ hasText: /Quay lại|Trang chủ|Về|Back|Home/i }).first(); if (await back.count()) { await back.click().catch(() => null); await p.waitForTimeout(2500); after = new URL(p.url()).pathname; } await visit(s, '/admin/votings', 'HKG_PQ_11', 'lai'); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(2500); const stay = isUnauth(p.url());
    rec('HKG_PQ_11', v.unauth && /Không đủ quyền truy cập/.test(title + ' ' + v.text) && stay ? 'PASS' : 'FAIL', { summary: `URL ${v.url}; tiêu đề tab «${title}»; tiêu đề trang ${info.h.join('|')}; nút: ${info.btns.join(' | ')}; bấm nút quay lại → ${after}; F5 vẫn ở trang=${stay}; chữ «${v.text.slice(0, 120)}» (chính tả đọc bằng người)`, evidence: [v.ev] });
  });
  await run('HKG_PQ_13', async () => {
    const adm = await visit(ADM, `/admin/khong-co-${L.RUN_ID}`, 'HKG_PQ_13', 'admin'); const tv = await S(browser, 'thanh_vien'); const v1 = await visit(tv, `/admin/khong-co-${L.RUN_ID}`, 'HKG_PQ_13', 'tv-admin'); const v2 = await visit(tv, `/khong-co-${L.RUN_ID}`, 'HKG_PQ_13', 'tv-goc');
    rec('HKG_PQ_13', [adm, v1, v2].every((v) => floor(v.text, v.net)) ? 'PASS' : 'FAIL', { summary: `admin_A: ${fmt(adm)}; thanh_vien /admin/…: ${fmt(v1)}; thanh_vien /… ngoài admin: ${fmt(v2)} (không 5xx/stack trace/đường dẫn máy chủ=${[adm, v1, v2].every((v) => floor(v.text, v.net))}; trang trắng không tính lỗi — kiểu hiển thị chép nguyên văn)`, evidence: [adm.ev, v1.ev, v2.ev] });
  });
  await run('HKG_PQ_17', async () => {
    const s = await S(browser, 'chu_tri'); const p = s.page; const items = [['Phiên họp', '/admin/meetings'], ['Lịch họp cá nhân', '/admin/meetings/scheduler'], ['Phiếu lấy ý kiến', '/admin/votings/surveys'], ['Phiếu của tôi', '/admin/votings/my'], ['Thư viện tài liệu', '/admin/document-library']]; const rows = []; let bad = 0;
    for (const [n, route] of items) { await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); await W.sideMenu(p); const it = p.locator('.ant-layout-sider .ant-menu-item, .ant-layout-sider .ant-menu-title-content').filter({ hasText: new RegExp('^\\s*' + n + '\\s*$') }).first(); if (!(await it.count())) { rows.push(`${n}: KHÔNG có trong menu`); bad++; continue; } await it.click().catch(() => null); await p.waitForTimeout(2500); const path = new URL(p.url()).pathname; const t = (await p.locator('h1,h2,h3,.ant-page-header-heading-title').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 40); if (path !== route) bad++; rows.push(`${n} → ${path}${path === route ? '' : ' (kỳ vọng ' + route + ')'}; tiêu đề «${t}»`); }
    const a = await visit(s, '/admin/votings', 'HKG_PQ_17', 'votings'); const b = await visit(s, '/admin/meetings/types', 'HKG_PQ_17', 'types'); if (!a.unauth || a.rows || a.add) bad++; if (b.rows || b.add) bad++;
    rec('HKG_PQ_17', bad ? 'FAIL' : 'PASS', { summary: rows.join('; ') + `; mục không có trong menu: ${fmt(a)}; ${fmt(b)}`, evidence: [a.ev, b.ev] });
  });
  await run('HKG_PQ_18', async () => {
    const m = await pub('PQ_18'); const s = await S(browser, 'ho_tro'); const p = s.page; await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500); const b0 = await L.buttonsOf(p); const ev0 = await shot(p, 'HKG_PQ_18', 'man-cho');
    rec('HKG_PQ_18', 'RECORDED', { summary: `ho_tro ở MÀN CHỜ phiên Công bố: nút [${b0.filter((x) => /Xác nhận tham gia|Báo vắng|Ủy quyền|Tham gia phiên họp/.test(x)).join(' | ')}]; vế «trong phòng» (điểm danh cá nhân) KHÔNG chạy: cần phiên Đang diễn ra — để lại phiên không xóa được (Q-HKG-106), chờ QA đồng ý; ma trận ba sheet chép nguyên văn`, evidence: [ev0] });
  });
  for (const id of ['HKG_PQ_19', 'HKG_PQ_20', 'HKG_PQ_21']) blocked(id, 'ENV', 'Cần phiên «Đang diễn ra» (ho_tro / thu_ky / thanh_vien vào phòng) — bắt đầu phiên để lại rác không xóa được (Q-HKG-106: chỉ phiên Công bố xóa được); chờ QA đồng ý để lại phiên QA-AUTOTEST sau khi chạy. Theo TC L-02: phiên còn «Công bố» → Blocked.');
  blocked('HKG_PQ_22', 'ACCOUNT', 'Chưa có tài khoản gán quyền Người quản trị cuộc họp (UpdateSuper) — không bịa tài khoản (K-01).');
  await run('HKG_PQ_60', async () => {
    const title = `QA-AUTOTEST PQ_60 ${L.RUN_ID}`; const vn = new Date(Date.now() + 7 * 3600e3); const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9)); const iso = L.isoNoZ; const parts = [['chu_tri', 4], ['chu_tri', 1], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]]; const att = parts.map(([a, t]) => ({ ParticipantType: t, ParticipantId: IDS[a] }));
    const body = { MeetingInformation: { Title: title, TypeId: TPL.typeId, From: iso(f), To: iso(new Date(f.getTime() + 2 * 3600e3)), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } }, NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST ND1 PQ_60', From: iso(f), To: iso(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: 0 }], NewMeetingAttendees: att, UpdateType: 0 };
    const c = await ADM.api('POST', '/api/meeting-config/create-and-approve-publish', body); const fo = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id`); const v = fo.json && fo.json.value && fo.json.value[0]; if (!v) { rec('HKG_PQ_60', 'BLOCKED', { blockedCause: 'DATA', summary: 'API/form chặn chu_tri ở hai vai (chép nguyên văn): ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 200) }); return; } const id = v.Id || v.id; created.push({ id, title });
    const s = await S(browser, 'chu_tri'); const p = s.page; await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${id}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500); const b0 = (await L.buttonsOf(p)).filter((x) => /Xác nhận tham gia|Báo vắng|Ủy quyền/.test(x)); const t0 = san(await L.bodyText(p)); const rows0 = (t0.match(/QA-AUTOTEST Chủ trì/g) || []).length; const cnt0 = (t0.match(/Tổng:?\s*\d+/) || [''])[0]; const ev0 = await shot(p, 'HKG_PQ_60', 'man-cho');
    await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); const t1 = san(await L.bodyText(p)); const status = (t1.match(/Trạng thái tham gia\s*:?\s*([^\s]+(?:\s[^\s]+)?)/) || [])[1]; const ev1 = await shot(p, 'HKG_PQ_60', 'sau-xac-nhan'); const net5 = 0;
    rec('HKG_PQ_60', b0.length >= 1 && b0.length <= 3 && new Set(b0).size === b0.length ? 'PASS' : 'FAIL', { summary: `API cho tạo phiên với chu_tri ở cả Chủ trì và Người tham gia (HTTP ${c.status}); màn chờ chu_tri: nút [${b0.join(' | ')}] (không nhân đôi=${new Set(b0).size === b0.length}); số lần «QA-AUTOTEST Chủ trì» trên màn=${rows0}; bộ đếm «${cnt0}» (Q-HKG-118 chưa chấm); sau Xác nhận: trạng thái «${status}» (Q-HKG-80 chưa chấm)`, evidence: [ev0, ev1] });
  });
  blocked('HKG_PQ_61', 'TOOL', 'Chưa dựng được tiên quyết «thanh_vien vừa Người tham gia vừa Người chuẩn bị tài liệu vừa Người duyệt chủ đề CĐ1»: đường chọn người chuẩn bị/duyệt là UI tab Nội dung, chưa có endpoint đã xác nhận để seed bằng API — chưa tự động hóa UI lượt này.');
  notRun('HKG_PQ_64', 'chưa viết kịch bản: cần luồng ủy quyền thanh_vien → nguoi_uy_quyen + người nhận Đồng ý qua UI nhiều bước (w3-kit k.delegateTo) — chưa gắn vào runner lượt này');
  await run('HKG_PQ_67', async () => {
    const m = await pub('PQ_67'); const ct = await S(browser, 'chu_tri'); await ct.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }); await ct.page.waitForTimeout(3500); const ctl = san(await L.bodyText(ct.page)).includes(m.title); const evc = await shot(ct.page, 'HKG_PQ_67', 'doi-chung-chu-tri');
    if (!ctl) { rec('HKG_PQ_67', 'BLOCKED', { blockedCause: 'DATA', summary: 'đối chứng: chu_tri (được mời) không thấy tiêu đề phiên ở màn chờ → vế chặn không kết luận được', evidence: [evc] }); return; }
    const rows = []; const evs = [evc]; let bad = 0; for (const al of ['nguoi_duyet_tl', 'nguoi_uy_quyen']) { const s = await S(browser, al); const net = []; const on = (r) => { if (/\/odata\/|\/api\//.test(r.url())) net.push({ s: r.status(), p: new URL(r.url()).pathname }); }; s.page.on('response', on); await s.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }).catch(() => null); await s.page.waitForTimeout(5000); s.page.off('response', on); const t = san(await L.bodyText(s.page)); const seen = t.includes(m.title); const spinner = (await s.page.locator('.ant-spin-spinning').count()) > 0; if (seen) bad++; evs.push(await shot(s.page, 'HKG_PQ_67', al)); rows.push(`${al}: URL ${new URL(s.page.url()).pathname}${isUnauth(s.page.url()) ? ' (unauthorized)' : ''}; thấy tiêu đề phiên=${seen}; HTTP dữ liệu [${[...new Set(net.map((n) => n.s))].join(',') || 'không có'}]; spinner sau 5s=${spinner}`); }
    rec('HKG_PQ_67', bad ? 'FAIL' : 'PASS', { label: bad ? 'Potential Failure — IDOR giao diện (P2) nếu xác nhận; chuyển analyze-failure, không tự log bug (H-02)' : undefined, summary: `đối chứng chu_tri thấy tiêu đề=${ctl}; ${rows.join('; ')}`, evidence: evs });
  });
  for (const id of ['HKG_PQ_14', 'HKG_PQ_15', 'HKG_PQ_28', 'HKG_PQ_29', 'HKG_PQ_30', 'HKG_PQ_31', 'HKG_PQ_32', 'HKG_PQ_33', 'HKG_PQ_36', 'HKG_PQ_37', 'HKG_PQ_38', 'HKG_PQ_39', 'HKG_PQ_40', 'HKG_PQ_41', 'HKG_PQ_42', 'HKG_PQ_43', 'HKG_PQ_44', 'HKG_PQ_45', 'HKG_PQ_46', 'HKG_PQ_47', 'HKG_PQ_48', 'HKG_PQ_49', 'HKG_PQ_50', 'HKG_PQ_51', 'HKG_PQ_52', 'HKG_PQ_53', 'HKG_PQ_54', 'HKG_PQ_55', 'HKG_PQ_62', 'HKG_PQ_63', 'HKG_PQ_65', 'HKG_PQ_66']) notRun(id, '[security] lane security chưa được gọi tên trong lượt này — không chạy');
  for (const id of ['HKG_PQ_58', 'HKG_PQ_59']) notRun(id, 'đổi vai trò / vô hiệu hóa tài khoản ĐANG dùng chung trên stag có thể khóa tài khoản test của người khác (alias dùng chung) — không chạy khi chưa có tài khoản riêng và chưa được QA đồng ý');

  await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null); await ADM.ctx.close().catch(() => null); await browser.close();
  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [`# Báo cáo wave 7 · Phân quyền tổng (lượt bổ sung)`, '', '## Dấu vân tay môi trường', `- URL: ${R.FP.url} · Run ID ${R.FP.runId} · ${R.FP.started} → ${new Date().toISOString()}`, `- Tài khoản (alias): ${R.FP.accounts.join(', ')} · lane: ${R.FP.lane} · security: ${R.FP.security}`, `- Tiến độ: ${R.results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')} · NOT_RUN ${c('NOT_RUN')}`, `- Dọn: ${CLEAN.map((x) => `${x.title}: ${x.verdict}`).join('; ') || '(không tạo phiên)'}`, ''];
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'NOT_RUN', 'PASS']) { const rs = R.results.filter((r) => r.status === st); if (!rs.length) continue; md.push(`## ${st}`); for (const r of rs) md.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`, `- ${r.summary}`, ...(r.label ? [`- Nhãn: ${r.label}`] : []), ...(r.evidence && r.evidence.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), ''); }
  require('fs').writeFileSync(require('path').join(R.OUT, 'BATCH-REPORT.md'), md.join('\n')); console.log('Báo cáo:', R.OUT);
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) { /* tiếp tục */ } R.save(); process.exit(1); });
