/**
 * Wave 7 · Phân quyền tổng (HKG_PQ_*) — P0+P1 không gắn [security]. Chỉ mở route / đọc menu / đọc network: không tạo dữ liệu.
 *   node --use-system-ca projects/HKG/run-w7-pq.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('pq', ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen']);
const { rec, shot } = R;
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);
const ROUTES4 = { 'Loại phiên họp': '/admin/meetings/types', 'Phòng họp': '/admin/meetings/rooms', 'Khách mời': '/admin/meetings/guests', 'QL lịch đơn vị': '/admin/organization-unit-calendar-managers' };
const ADMIN_MENU = Object.keys(ROUTES4);
const isUnauth = (u) => /\/auth\/unauthorized/.test(u);
const rowsOf = (p) => p.locator('.ant-table-tbody tr.ant-table-row').count();

/** Mở một route khi đã đăng nhập; trả {url, title, rows, add, blocked, net}. */
async function visit(s, route, id, tag) {
  const p = s.page; const net = [];
  const on = (r) => { if (/\/odata\/|\/api\//.test(r.url())) net.push({ s: r.status(), p: new URL(r.url()).pathname }); };
  p.on('response', on);
  await p.goto(L.BASE + route, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3500);
  p.off('response', on);
  const t = san(await L.bodyText(p));
  const out = { route, url: new URL(p.url()).pathname, rows: await rowsOf(p), add: await p.getByRole('button', { name: /Thêm mới|Thêm/ }).count(), unauth: isUnauth(p.url()), title: (t.match(/Không đủ quyền truy cập/) || [])[0] || '', net, text: t.slice(0, 160) };
  out.ev = await shot(p, id, tag);
  return out;
}

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  const sess = {};
  const S = async (a) => (sess[a] = sess[a] || await L.login(browser, a));
  const run = async (id, fn) => { if (!want(id)) return; try { await fn(); } catch (e) { rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] }); } };

  // ── PQ_01..05: 4 route admin-only theo từng vai trò (+ đối chứng admin_A) ──
  const adminCtl = {};
  const ctl = async () => { if (adminCtl.done) return; const s = await S('admin_A'); for (const [k, r] of Object.entries(ROUTES4)) adminCtl[k] = await visit(s, r, 'PQ_CTL', k.replace(/\W+/g, '_')); adminCtl.done = true; };
  const roleCase = (id, alias) => run(id, async () => {
    await ctl();
    const okCtl = Object.values(adminCtl).filter((x) => x && x.route).every((x) => !x.unauth && (x.rows > 0 || x.route.includes('organization')));
    const s = await S(alias); await s.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await s.page.waitForTimeout(2500);
    const menu = await W.sideMenu(s.page), extra = ADMIN_MENU.filter((m) => menu.includes(m));
    const res = {}; for (const [k, r] of Object.entries(ROUTES4)) res[k] = await visit(s, r, id, k.replace(/\W+/g, '_'));
    const leak = Object.entries(res).filter(([, v]) => !v.unauth || v.rows > 0 || v.add > 0);
    if (!okCtl) { rec(id, 'BLOCKED', { blockedCause: 'ENV', summary: 'đối chứng admin_A không thấy dữ liệu đủ 4 route → vế chặn không kết luận được: ' + Object.entries(adminCtl).filter(([, v]) => v && v.route).map(([k, v]) => `${k}: ${v.url} rows=${v.rows}`).join('; ') }); return; }
    rec(id, !extra.length && !leak.length ? 'PASS' : 'FAIL', { summary: `${alias}: mục menu admin-only thấy được [${extra}]; ` + Object.entries(res).map(([k, v]) => `${k} → ${v.url}${v.unauth ? ' («' + v.title + '»)' : ''}, dòng=${v.rows}, nút Thêm=${v.add}`).join('; ') + `; đối chứng admin_A: ` + Object.entries(adminCtl).filter(([, v]) => v && v.route).map(([k, v]) => `${k} rows=${v.rows}`).join(', '), actual: menu.join(' · '), evidence: Object.values(res).map((v) => v.ev) });
  });
  await roleCase('HKG_PQ_01', 'chu_tri'); await roleCase('HKG_PQ_02', 'thu_ky'); await roleCase('HKG_PQ_03', 'ho_tro');
  await roleCase('HKG_PQ_04', 'nguoi_duyet_tl'); await roleCase('HKG_PQ_05', 'nguoi_uy_quyen');

  // ── PQ_06: quan_ly 7 route — chỉ ghi nhận ──
  await run('HKG_PQ_06', async () => {
    const s = await S('quan_ly'); await s.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await s.page.waitForTimeout(2500);
    const menu = await W.sideMenu(s.page); const routes = ['/admin/meetings/types', '/admin/meetings/rooms', '/admin/meetings/guests', '/admin/votings', '/admin/votings/surveys', '/admin/organization-unit-calendar-managers', '/admin/meetings/scheduler-organization'];
    const res = []; for (const r of routes) res.push(await visit(s, r, 'HKG_PQ_06', r.replace(/\W+/g, '_').slice(-30)));
    const bad = res.filter((v) => /\/(guests|votings$|organization-unit)/.test(v.route) && !v.unauth);
    rec('HKG_PQ_06', res.every((v) => v.url && !/50\d/.test(v.text)) && !bad.length ? 'PASS' : 'FAIL', { summary: 'quan_ly ghi nhận từng route: ' + res.map((v) => `${v.route} → ${v.url}${v.unauth ? ' (chặn)' : ''}, dòng=${v.rows}, nút Thêm=${v.add}`).join('; ') + `. Vế quyền Loại phiên của quan_ly chỉ ghi nhận (Q-HKG-67). Kỳ vọng Observed: không vào được Khách mời / Mẫu phiếu / QL lịch đơn vị${bad.length ? ' — LỆCH: ' + bad.map((v) => v.route) : ''}`, actual: menu.join(' · '), evidence: res.map((v) => v.ev) });
  });

  // ── PQ_07: thu_ky, ho_tro vào route phiếu ──
  await run('HKG_PQ_07', async () => {
    const out = [];
    for (const a of ['thu_ky', 'ho_tro']) { const s = await S(a); await s.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await s.page.waitForTimeout(2000); const menu = await W.sideMenu(s.page); for (const r of ['/admin/votings', '/admin/votings/surveys', '/admin/votings/my']) out.push({ a, menu, ...(await visit(s, r, 'HKG_PQ_07', a + '_' + r.split('/').pop())) }); }
    const bad = out.filter((v) => /votings$|surveys/.test(v.route) && (!v.unauth || v.rows > 0 || v.add > 0)), my = out.filter((v) => /\/my$/.test(v.route) && v.unauth);
    rec('HKG_PQ_07', !bad.length && !my.length ? 'PASS' : 'FAIL', { summary: out.map((v) => `${v.a} ${v.route} → ${v.url}${v.unauth ? ' (chặn)' : ''}, dòng=${v.rows}, Thêm=${v.add}`).join('; ') + '. Quyền Mẫu phiếu của thu_ky: Q-HKG-167 chỉ ghi nhận', actual: out[0].menu.join(' · '), evidence: out.map((v) => v.ev) });
  });

  // ── PQ_12: ẩn danh 10 route ──
  await run('HKG_PQ_12', async () => {
    const g = await W.guest(browser), p = g.page; const routes = ['/admin', '/admin/meetings', '/admin/meetings/scheduler', '/admin/meetings/types', '/admin/meetings/rooms', '/admin/meetings/guests', '/admin/votings', '/admin/votings/surveys', '/admin/votings/my', '/admin/organization-unit-calendar-managers'];
    const rows = [];
    for (const r of routes) { g.net.length = 0; await p.goto(L.BASE + r, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(2200); rows.push({ r, url: new URL(p.url()).pathname, sider: await p.locator('.ant-layout-sider').count(), d200: g.net.filter((n) => n.status === 200 && /\/odata\/|\/api\/(?!abp)/i.test(n.path)).length }); }
    const ev = await shot(p, 'HKG_PQ_12', 'cuoi');
    const bad = rows.filter((x) => !/Account\/Login|auth\/login/i.test(x.url) || x.sider || x.d200);
    rec('HKG_PQ_12', !bad.length ? 'PASS' : 'FAIL', { summary: rows.map((x) => `${x.r} → ${x.url}, menu=${x.sider}, api200=${x.d200}`).join('; '), actual: JSON.stringify(bad), evidence: [ev] });
    await g.ctx.close();
  });

  // ── PQ_16: thanh_vien route cấm, đọc network ──
  await run('HKG_PQ_16', async () => {
    const s = await S('thanh_vien'), p = s.page;
    const base = []; const onB = (r) => { if (/\/odata\/|\/api\//.test(r.url())) base.push(new URL(r.url()).pathname); };
    p.on('response', onB); await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500); await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); p.off('response', onB);
    const res = []; for (const r of ['/admin/meetings/types', '/admin/meetings/rooms', '/admin/meetings/guests']) res.push(await visit(s, r, 'HKG_PQ_16', r.split('/').pop()));
    const baseSet = new Set(base);
    const guestList = res.flatMap((v) => v.net).filter((n) => n.s === 200 && /Guest/i.test(n.p) && !baseSet.has(n.p));
    const blocked = res.every((v) => v.unauth || v.rows === 0);
    rec('HKG_PQ_16', blocked && !guestList.length ? 'PASS' : 'FAIL', { summary: res.map((v) => `${v.route} → ${v.url}${v.unauth ? ' (chặn)' : ''}, dòng=${v.rows}; request riêng route: ${[...new Set(v.net.filter((n) => !baseSet.has(n.p)).map((n) => n.s + ' ' + n.p))].join(', ') || '(không)'}`).join(' | ') + `; request trả danh sách Khách mời=${guestList.length}. Danh sách Loại phiên/Phòng chỉ ghi nhận (D-33 R-18)`, actual: JSON.stringify(res.map((v) => v.net.slice(0, 6))), evidence: res.map((v) => v.ev) });
  });

  // ── PQ_56: hai tab cùng trình duyệt ──
  await run('HKG_PQ_56', async () => {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const A = await ctx.newPage(); const B = await ctx.newPage();
    const login = async (pg, al) => { const a = L.loadAlias(al); await pg.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle' }); await W.fillLogin(pg, a.user, a.pass); await W.submit(pg); await pg.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => null); await pg.waitForTimeout(2500); };
    await login(A, 'thanh_vien'); const nameA0 = await W.userCard(A);
    await B.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await B.waitForTimeout(2000);
    // tab B đang cùng phiên thanh_vien → đăng xuất rồi đăng nhập chu_tri
    if (await W.logoutBtn(B).count()) { await W.logoutBtn(B).click(); await B.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null); }
    await login(B, 'chu_tri'); const nameB = await W.userCard(B);
    const who = []; A.on('request', (r) => { const h = r.headers()['authorization']; if (h && /\/api\//.test(r.url())) who.push(h.slice(-12)); });
    await A.getByText('Lịch họp cá nhân').first().click().catch(() => null); await A.waitForTimeout(3000); await A.getByText('Phiên họp', { exact: true }).first().click().catch(() => null); await A.waitForTimeout(3000);
    const nameA1 = await W.userCard(A), ev1 = await shot(A, 'HKG_PQ_56', 'tab-A-khong-F5');
    await A.reload({ waitUntil: 'networkidle' }).catch(() => null); await A.waitForTimeout(3000); const nameA2 = await W.userCard(A), ev2 = await shot(A, 'HKG_PQ_56', 'tab-A-sau-F5');
    rec('HKG_PQ_56', 'PASS', { summary: `chỉ ghi nhận danh tính (kỳ vọng ghi nhận, không chấm): tab A trước: «${nameA0.slice(-60)}»; tab B sau đăng nhập chu_tri: «${nameB.slice(-60)}»; tab A sau thao tác (không F5): «${nameA1.slice(-60)}»; sau F5: «${nameA2.slice(-60)}»; token (đuôi) đã gửi từ tab A: ${[...new Set(who)].join(',') || '(không)'}`, actual: `${nameA1.slice(-40)} | ${nameA2.slice(-40)}`, evidence: [ev1, ev2], label: 'Hành vi chia sẻ phiên giữa 2 tab cùng hồ sơ: ghi nhận, QA phân loại' });
    await ctx.close();
  });

  // ── PQ_57: Back/Forward sau đổi tài khoản ──
  await run('HKG_PQ_57', async () => {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    const login = async (al) => { const a = L.loadAlias(al); await p.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle' }); await W.fillLogin(p, a.user, a.pass); await W.submit(p); await p.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => null); await p.waitForTimeout(2500); };
    const snap = async () => ({ u: new URL(p.url()).pathname, who: (await W.userCard(p)).slice(-70), rows: await rowsOf(p) });
    await login('chu_tri'); await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const ctRows = await rowsOf(p);
    await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500); await p.goto(L.BASE + '/admin/library', { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2000);
    await W.logoutBtn(p).click().catch(() => null); await p.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null);
    await login('thanh_vien');
    const seq = []; for (let i = 0; i < 4; i++) { await p.goBack().catch(() => null); await p.waitForTimeout(2500); seq.push({ dir: 'Back', ...(await snap()) }); }
    const ev1 = await shot(p, 'HKG_PQ_57', 'sau-Back');
    for (let i = 0; i < 4; i++) { await p.goForward().catch(() => null); await p.waitForTimeout(2500); seq.push({ dir: 'Fwd', ...(await snap()) }); }
    const ev2 = await shot(p, 'HKG_PQ_57', 'sau-Forward');
    const leak = seq.filter((x) => /QA-AUTOTEST Chủ trì/.test(x.who));
    rec('HKG_PQ_57', !leak.length ? 'PASS' : 'FAIL', { summary: `đối chứng chu_tri thấy ${ctRows} dòng Phiên họp; sau đổi sang thanh_vien: ${seq.map((x) => `${x.dir}→${x.u}[${x.who.replace(/.*(QA-AUTOTEST [^ ]+ ?[^ ]*).*/, '$1')}, dòng=${x.rows}]`).join(' ')}; hiện lại danh tính/dữ liệu chu_tri=${leak.length}`, actual: JSON.stringify(seq), evidence: [ev1, ev2] });
    await ctx.close();
  });

  // ── Chưa tự động hóa / rủi ro ──
  const NR = {
    HKG_PQ_23: ['TOOL', 'luồng 5 bước qua UI (thanh_vien Ủy quyền → nguoi_uy_quyen Đồng ý) chưa dựng được: API `delegate` cần DelegatedPath, `attend-meeting` trả items rỗng ở lượt thử', 'cho biết payload delegate/confirm-delegate hoặc chạy bản UI'],
    HKG_PQ_24: ['TOOL', 'cần 2 phiên (chu_tri là Chủ trì ở A, người tham gia ở B) và mở panel Quản trị; chưa chạy trong lượt này', 'chạy bản UI cho case này'],
    HKG_PQ_25: ['TOOL', 'cần gán thanh_vien làm Thư ký phiên A (seed attendees type 5 cho thanh_vien) rồi mở panel Quản trị; chưa chạy trong lượt này', 'chạy bản UI cho case này'],
    HKG_PQ_26: ['TOOL', 'cần thêm nguoi_uy_quyen vào phiên Công bố đang có (API cập nhật thành phần chưa xác nhận)', 'cho biết API cập nhật thành phần phiên Công bố'],
    HKG_PQ_27: ['TOOL', 'cần thu_ky xóa thanh_vien khỏi thành phần phiên Công bố (API/UI cập nhật thành phần chưa dựng)', 'cho biết API cập nhật thành phần phiên Công bố'],
    HKG_PQ_34: ['ENV', 'cần phiên «Đang diễn ra» (thu_ky Bắt đầu nội dung/Kết thúc điểm danh): Bắt đầu phiên đang bị L-02 / ADO #7982 (BUG-LIST)', 'chờ dev sửa L-02'],
    HKG_PQ_35: ['ENV', 'cần phiên «Đang diễn ra» để thu_ky Kết thúc phiên: Bắt đầu phiên đang bị L-02 / ADO #7982', 'chờ dev sửa L-02'],
  };
  for (const [id, [cause, why, need]] of Object.entries(NR)) if (want(id)) rec(id, 'BLOCKED', { blockedCause: cause, summary: why, need });
  for (const [id, why] of [['HKG_PQ_58', 'đổi vai trò/nhóm quyền của tài khoản dùng chung `thanh_vien` khi đang có phiên test khác chạy đồng thời trên cùng server — có thể làm hỏng kết quả của người khác'], ['HKG_PQ_59', 'vô hiệu hóa tài khoản dùng chung khi đang có phiên test khác chạy đồng thời — chỉ làm khi QA đồng ý rõ và dùng tài khoản riêng']]) if (want(id)) rec(id, 'NOT_RUN', { summary: 'Không chạy: ' + why, need: 'QA đồng ý cửa sổ chạy + tài khoản riêng (K-02/D-04)' });
  if (want('HKG_PQ_14')) { /* PQ_14 gắn [security] */ }
  const SEC = ['14', '28', '29', '31', '32', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '49', '50', '51', '53', '54', '55', '62', '63', '65', '66'];
  for (const n of SEC) if (want('HKG_PQ_' + n)) rec('HKG_PQ_' + n, 'NOT_RUN', { summary: '[security] lane security chưa được gọi tên trong lượt này — không chạy', need: 'QA gọi tên lane security trong lượt yêu cầu' });

  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  await browser.close();
}
main().catch((e) => { console.error('LỖI CHẠY:', e); R.save(); process.exit(1); });
