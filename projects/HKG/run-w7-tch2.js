/**
 * Wave 7 · Trang chủ (HKG_TCH_*) — lượt bổ sung: các case chưa có kịch bản ở run-w7-tch.js (trừ TCH_27 [XSS] — không chạy, chưa gọi tên lane security).
 * Phiên dựng bằng API admin (D-25), dọn theo id đã tạo + đọc lại (D-01/D-02). Vế [PENDING Q-HKG-…] chỉ chép nguyên văn (RECORDED).
 * Môi trường có người khác chạy song song → số chuông nhiễu; nhận diện thông báo theo tiêu đề có RUN_ID.
 *   node --use-system-ca projects/HKG/run-w7-tch2.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('tch2', ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen']);
const { rec, shot, created, CLEAN } = R;
const NOISE = ' [môi trường có người khác chạy song song: số đếm tổng có thể lệch; nhận diện theo tiêu đề RUN_ID]';
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);
let ADM, IDS = {}, TPL; const sess = {};
const userSess = async (browser, alias) => { if (!sess[alias]) sess[alias] = await L.login(browser, alias); return sess[alias]; };
const unread = async (s) => { const r = await s.api('GET', '/api/app/notification/unread-count'); return typeof r.json === 'number' ? r.json : Number(r.json && (r.json.count ?? r.json.unreadCount)) || null; };
const notifs = async (s, n = 100) => ((await s.api('GET', `/api/app/notification?SkipCount=0&MaxResultCount=${n}`)).json || {}).items || [];
const byTitle = (items, t) => items.filter((x) => (x.title || '').includes(t));
const pub = async (tag, o = {}) => { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, ...o }); created.push({ id: m.id, title: m.title }); return m; };
async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) { if (CLEAN.some((c) => c.id === m.id)) continue; const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); }
  R.save();
}
const home = async (p) => { await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3000); };
const cardCount = async (p, title) => { await home(p); return p.locator('a[class*="_meeting_"]').filter({ hasText: title }).count(); };
const openBell = async (p) => { await home(p); await p.locator('button[aria-label="Thông báo"]').click({ timeout: 8000 }); await p.waitForTimeout(1800); };
const bellHas = (p, t) => p.locator('.ant-popover').filter({ hasText: 'Thông báo' }).last().locator('*').filter({ hasText: t }).count();
const badge = async (p) => (await p.locator('button[aria-label="Thông báo"] .ant-badge-count').first().innerText().catch(() => '')).trim();
const floor = async (p) => { const t = await L.bodyText(p); return t.trim().length > 20 && !/at .*\.cs|Exception|stack trace/i.test(t); };

async function main() {
  await W.envGate();
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now();
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  TPL = await L.findTemplate(ADM);
  const run = async (id, fn) => { if (!want(id)) return; if (Date.now() - (ADM.t || 0) > 5 * 60e3) { const old = ADM; ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now(); await old.ctx.close().catch(() => null); } try { await fn(); } catch (e) { rec(id, 'BLOCKED', { blockedCause: W.causeOf(e), summary: (W.causeOf(e) === 'ENV' ? 'sự cố môi trường: ' : 'lỗi dụng cụ: ') + e.message.split('\n')[0] }); } };
  const NAVS = ['Trang chủ', 'Phiên họp', 'Loại phiên họp', 'Phòng họp', 'Khách mời', 'Lịch họp cá nhân', 'Lịch họp đơn vị', 'Mẫu phiếu', 'Phiếu lấy ý kiến', 'Phiếu của tôi', 'Thư viện tài liệu', 'QL lịch đơn vị'];
  const ROUTE = { 'Trang chủ': '/admin', 'Phiên họp': '/admin/meetings', 'Loại phiên họp': '/admin/meetings/types', 'Phòng họp': '/admin/meetings/rooms', 'Khách mời': '/admin/meetings/guests', 'Lịch họp cá nhân': '/admin/meetings/scheduler', 'Lịch họp đơn vị': '/admin/meetings/scheduler-organization', 'Mẫu phiếu': '/admin/votings', 'Phiếu lấy ý kiến': '/admin/votings/surveys', 'Phiếu của tôi': '/admin/votings/my', 'Thư viện tài liệu': '/admin/document-library', 'QL lịch đơn vị': '/admin/organization-unit-calendar-managers' };

  await run('HKG_TCH_03', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p);
    const links = await p.evaluate(() => [...document.querySelectorAll('main a, .ant-layout-content a, .ant-layout-content button, [class*=shortcut] a, [class*=_panel] a')].filter((e) => e.offsetParent !== null && !e.closest('[class*="_meeting_"]') && (e.innerText || '').trim()).map((e, i) => ({ i, t: e.innerText.replace(/\s+/g, ' ').trim().slice(0, 40), href: e.getAttribute('href') })));
    const uniq = links.filter((l, i, a) => a.findIndex((x) => x.t === l.t && x.href === l.href) === i); const rows = [];
    for (const l of uniq) { await home(p); const el = p.locator('.ant-layout-content a, .ant-layout-content button').filter({ hasText: l.t }).first(); if (!(await el.count())) { rows.push(`${l.t}: không tìm lại được`); continue; } await el.click().catch(() => null); await p.waitForTimeout(2500); rows.push(`«${l.t}» (href ${l.href}) → ${new URL(p.url()).pathname}${(await floor(p)) ? '' : ' [TRẮNG/LỖI]'}`); }
    const bad = rows.filter((r) => /TRẮNG|không tìm/.test(r));
    rec('HKG_TCH_03', uniq.length && !bad.length ? 'PASS' : (uniq.length ? 'FAIL' : 'BLOCKED'), { blockedCause: uniq.length ? undefined : 'TOOL', summary: `${uniq.length} control: ${rows.join(' ; ')} (URL đích chép nguyên văn — chưa quan sát trước đó)`, evidence: [await shot(p, 'HKG_TCH_03', 'trang-chu')] });
  });
  await run('HKG_TCH_05', async () => {
    const m = await pub('TCH_05'); const n = await cardCount(ADM.page, m.title); const mine = ((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Status`)).json || {}).value;
    rec('HKG_TCH_05', 'RECORDED', { summary: `phiên Công bố (Status ${JSON.stringify(mine)}) do admin_A tạo, admin_A không trong thành phần: thẻ ở Trang chủ admin_A = ${n} (Q-HKG-237 chưa chấm)`, evidence: [await shot(ADM.page, 'HKG_TCH_05', 'trang-chu-admin')] });
  });
  await run('HKG_TCH_06', async () => {
    const m = await pub('TCH_06'); const ct = await userSess(browser, 'chu_tri'); const before = await cardCount(ct.page, m.title); const e0 = await shot(ct.page, 'HKG_TCH_06', 'truoc-huy');
    if (!before) { rec('HKG_TCH_06', 'BLOCKED', { blockedCause: 'DATA', summary: 'đối chứng: thẻ phiên không có ở Trang chủ chu_tri trước khi hủy (R-59)', evidence: [e0] }); return; }
    const c = await ADM.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, {}); await L.sleep(2500); const st = ((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Status`)).json || {}).value;
    const after = await cardCount(ct.page, m.title); const txt = after ? (await ct.page.locator('a[class*="_meeting_"]').filter({ hasText: m.title }).first().innerText()).replace(/\s+/g, ' ') : ''; const e1 = await shot(ct.page, 'HKG_TCH_06', 'sau-huy');
    rec('HKG_TCH_06', 'RECORDED', { summary: `trước hủy: thẻ=${before}; hủy (API cancel-request-publish) HTTP ${c.status}, Status sau ${JSON.stringify(st)}; sau hủy: thẻ=${after}${after ? ' «' + txt + '»' : ''} — thẻ mất hay còn kèm badge chép nguyên văn (Q-HKG-238)`, evidence: [e0, e1] });
  });
  await run('HKG_TCH_07', async () => {
    const A = await pub('TCH_07 Phiên 1'); const B = await pub('TCH_07 Phiên 2', { tomorrow: { hh: 33 } }); const ct = await userSess(browser, 'chu_tri'); await home(ct.page);
    const nA = await ct.page.locator('a[class*="_meeting_"]').filter({ hasText: A.title }).count(), nB = await ct.page.locator('a[class*="_meeting_"]').filter({ hasText: B.title }).count();
    const order = await ct.page.locator('a[class*="_meeting_"]').evaluateAll((es, ts) => es.map((e) => ts.findIndex((t) => e.innerText.includes(t))).filter((i) => i >= 0), [A.title, B.title]);
    rec('HKG_TCH_07', nA === 1 && nB === 1 ? 'PASS' : 'FAIL', { summary: `thẻ phiên 1 (ngày mai)=${nA}, phiên 2 (ngày mai+1)=${nB}; thứ tự xuất hiện trên trang (0=phiên1,1=phiên2): [${order}] (chỉ ghi nhận thứ tự)`, evidence: [await shot(ct.page, 'HKG_TCH_07', 'trang-chu')] });
  });
  await run('HKG_TCH_08', async () => {
    const s = await userSess(browser, 'nguoi_duyet_tl'); const p = s.page; await home(p); const cards = await p.locator('a[class*="_meeting_"]').count(); const t = san(await L.bodyText(p)); const empt = t.match(/Không có phiên họp[^.]{0,40}/g) || [];
    rec('HKG_TCH_08', cards ? 'BLOCKED' : (await floor(p) ? 'PASS' : 'FAIL'), { blockedCause: cards ? 'DATA' : undefined, summary: `nguoi_duyet_tl: số thẻ phiên=${cards}; chữ trạng thái rỗng: ${empt.join(' | ') || '(không thấy chữ «Không có phiên họp…»)'}${cards ? ' — có thẻ nên vế rỗng không chấm, báo QA' : ''}`, evidence: [await shot(p, 'HKG_TCH_08', 'trang-chu')] });
  });
  await run('HKG_TCH_12', async () => {
    const s = await userSess(browser, 'quan_ly'); await home(s.page); const menu = await W.sideMenu(s.page);
    rec('HKG_TCH_12', menu.includes('Lịch họp đơn vị') ? 'PASS' : 'FAIL', { summary: `quan_ly menu: ${menu.join(' · ')}; «Lịch họp đơn vị»=${menu.includes('Lịch họp đơn vị')}; «QL lịch đơn vị»=${menu.includes('QL lịch đơn vị')}`, evidence: [await shot(s.page, 'HKG_TCH_12', 'menu')] });
  });
  await run('HKG_TCH_13', async () => {
    const MUST_NOT = ['Loại phiên họp', 'Phòng họp', 'Khách mời', 'Lịch họp đơn vị', 'Mẫu phiếu', 'QL lịch đơn vị']; const rows = []; const evs = []; let bad = false;
    for (const al of ['thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen']) { const s = await userSess(browser, al); await home(s.page); const menu = await W.sideMenu(s.page); const extra = MUST_NOT.filter((x) => menu.includes(x)); if (extra.length) bad = true; rows.push(`${al}: thừa mục cấm [${extra}]; menu=[${menu.join(', ')}]`); evs.push(await shot(s.page, 'HKG_TCH_13', al)); }
    rec('HKG_TCH_13', bad ? 'FAIL' : 'PASS', { summary: rows.join(' || '), label: bad ? 'Potential Failure — cùng họ lỗi menu lộ mục quản trị cho chu_tri/thu_ky (PQ_01/02/07, TCH_10); chuyển analyze-failure, không tự log bug (H-02)' : undefined, evidence: evs });
  });
  await run('HKG_TCH_14', async () => {
    const s = await userSess(browser, 'admin_A'); const p = s.page; await home(p); const rows = []; let bad = 0;
    for (const n of NAVS) {
      await home(p); await W.sideMenu(p); const it = p.locator('.ant-layout-sider .ant-menu-item, .ant-layout-sider .ant-menu-title-content').filter({ hasText: new RegExp('^\\s*' + n + '\\s*$') }).first(); if (!(await it.count())) { rows.push(`${n}: KHÔNG có mục`); bad++; continue; }
      await it.click().catch(() => null); await p.waitForTimeout(2500); const path = new URL(p.url()).pathname; const title = (await p.locator('h1,h2,h3,.ant-page-header-heading-title,[class*=title]').first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 40);
      const sel = await p.evaluate((nm) => { const e = [...document.querySelectorAll('.ant-layout-sider .ant-menu-item-selected')].map((x) => x.innerText.trim()); return e.join('/'); }, n); const ok = path === ROUTE[n] && (sel.includes(n) || n === 'Trang chủ'); if (!ok) bad++;
      rows.push(`${n} → ${path}${path === ROUTE[n] ? '' : ' (kỳ vọng ' + ROUTE[n] + ')'}; tiêu đề «${title}»; nổi bật «${sel}»`);
    }
    rec('HKG_TCH_14', bad ? 'FAIL' : 'PASS', { summary: rows.join(' || '), evidence: [await shot(p, 'HKG_TCH_14', 'cuoi')] });
  });
  const userMenu = async (p) => { await home(p); const card = p.locator('.ant-layout-sider').locator('xpath=.//*[contains(., "QA-AUTOTEST")]').last(); const before = await p.locator('.ant-dropdown:not(.ant-dropdown-hidden), .ant-popover:not(.ant-popover-hidden)').count(); await card.click({ timeout: 5000 }).catch(() => null); await p.waitForTimeout(1200); const items = await p.evaluate(() => [...document.querySelectorAll('.ant-dropdown:not(.ant-dropdown-hidden) li, .ant-popover:not(.ant-popover-hidden) li, .ant-dropdown:not(.ant-dropdown-hidden) a, .ant-popover:not(.ant-popover-hidden) a')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)); return { items, card: san(await W.userCard(p)), before }; };
  await run('HKG_TCH_15', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; const u = await userMenu(p); const ev = await shot(p, 'HKG_TCH_15', 'menu-nguoi-dung'); const nameOk = /QA-AUTOTEST Chủ trì/.test(u.card);
    if (!u.items.length) { rec('HKG_TCH_15', 'BLOCKED', { blockedCause: 'SPEC', summary: `tên hiển thị «QA-AUTOTEST Chủ trì»=${nameOk} (thẻ: ${u.card}); bấm thẻ người dùng KHÔNG mở menu nào — chỉ có nút «Đăng xuất» riêng (theo TC: Blocked, Spec mismatch, R-75)`, evidence: [ev] }); return; }
    rec('HKG_TCH_15', nameOk ? 'RECORDED' : 'FAIL', { summary: `tên=${nameOk}; mục menu: ${u.items.join(' | ')} (bộ mục — Q-HKG-240 chưa chấm)`, evidence: [ev] });
  });
  await run('HKG_TCH_16', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; const u = await userMenu(p); const ev = await shot(p, 'HKG_TCH_16', 'menu');
    const r = await s.api('GET', '/Account/Manage'); await p.goto(L.BASE + '/Account/Manage', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(2000); const t = san(await L.bodyText(p)); const ev2 = await shot(p, 'HKG_TCH_16', 'account-manage');
    const hasItem = u.items.some((x) => /Thông tin tài khoản|Tài khoản|Account/i.test(x));
    rec('HKG_TCH_16', /Internal Server Error|Error 500|HTTP ERROR 500/i.test(t) || r.status >= 500 ? 'FAIL' : 'BLOCKED', { blockedCause: 'SPEC', summary: `menu người dùng: ${u.items.length ? u.items.join(' | ') : 'KHÔNG có'}; mục «Thông tin tài khoản»=${hasItem}; mở thẳng /Account/Manage → HTTP ${r.status}, URL ${new URL(p.url()).pathname}, chữ: «${t.slice(0, 160)}» (nếu không có mục → Blocked, Spec mismatch — R-75)`, evidence: [ev, ev2] });
  });
  await run('HKG_TCH_21', async () => {
    const s = await userSess(browser, 'chu_tri'); const A = await pub('TCH_21 Phiên 1'); const B = await pub('TCH_21 Phiên 2', { tomorrow: { hh: 12 } }); await L.sleep(3000); const n1 = await unread(s);
    await openBell(s.page); const e0 = await shot(s.page, 'HKG_TCH_21', 'chuong'); const btn = s.page.locator('.ant-popover').last().locator('button, a, span').filter({ hasText: /Đánh dấu tất cả|đã đọc tất cả|Mark all/i }).first();
    if (!(await btn.count())) { rec('HKG_TCH_21', 'RECORDED', { summary: `không có nút «Đánh dấu tất cả đã đọc» trong chuông (unread ${n1}); thông báo phiên 1=${await bellHas(s.page, A.title) > 0}, phiên 2=${await bellHas(s.page, B.title) > 0}`, evidence: [e0] }); return; }
    await btn.click(); await s.page.waitForTimeout(2500); const n2 = await unread(s); const mine = byTitle(await notifs(s), 'TCH_21').filter((x) => x.title.includes(L.RUN_ID)); const e1 = await shot(s.page, 'HKG_TCH_21', 'sau-danh-dau');
    rec('HKG_TCH_21', n1 >= 2 && n2 === 0 && mine.every((x) => x.isRead) ? 'PASS' : 'FAIL', { summary: `unread ${n1} → ${n2}; thông báo TCH_21 của lượt đều đã đọc=${mine.every((x) => x.isRead)} (${mine.length}); huy hiệu «${await badge(s.page)}».${NOISE}`, evidence: [e0, e1] });
  });
  await run('HKG_TCH_23', async () => {
    const ct = await userSess(browser, 'chu_tri'); const m = await pub('TCH_23'); await L.sleep(3000); const inv = byTitle(await notifs(ct), m.title);
    if (!inv.length) { rec('HKG_TCH_23', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có thông báo mời cho chu_tri (R-59) → không làm tiếp' }); return; }
    const c = await ADM.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`, {}); await L.sleep(3000); const after = byTitle(await notifs(ct), m.title);
    await openBell(ct.page); const item = ct.page.locator('.ant-popover').last().locator('*').filter({ hasText: m.title }).last(); if (await item.count()) await item.click().catch(() => null); await ct.page.waitForTimeout(3500); const ok = await floor(ct.page); const ev = await shot(ct.page, 'HKG_TCH_23', 'sau-bam-thong-bao-cu');
    rec('HKG_TCH_23', ok ? 'PASS' : 'FAIL', { summary: `thông báo mời=${inv.length}; hủy HTTP ${c.status}; thông báo của phiên sau hủy=${after.length} (có thông báo hủy riêng: ${after.length > inv.length}) — Q-HKG-238 chưa chấm; bấm thông báo cũ → ${new URL(ct.page.url()).pathname}${new URL(ct.page.url()).search.replace(m.id, '<id>')}; không trắng trang/5xx=${ok}`, evidence: [ev] });
  });
  await run('HKG_TCH_24', async () => {
    const ct = await userSess(browser, 'chu_tri'); const n0 = await unread(ct); await home(ct.page); const b0 = await badge(ct.page);
    const A = await pub('TCH_24 Phiên 1'); const B = await pub('TCH_24 Phiên 2', { tomorrow: { hh: 12 } }); await L.sleep(3500); const n1 = await unread(ct); const mA = byTitle(await notifs(ct), A.title), mB = byTitle(await notifs(ct), B.title);
    await openBell(ct.page); const uiA = await bellHas(ct.page, A.title), uiB = await bellHas(ct.page, B.title);
    rec('HKG_TCH_24', mA.length >= 1 && mB.length >= 1 && uiA && uiB ? 'PASS' : 'FAIL', { summary: `unread ${n0} → ${n1} (Δ=${n1 - n0}; huy hiệu trước «${b0}»); thông báo phiên 1=${mA.length}, phiên 2=${mB.length}; hiện trong chuông: ${uiA > 0}/${uiB > 0}.${NOISE}`, evidence: [await shot(ct.page, 'HKG_TCH_24', 'chuong')] });
  });
  await run('HKG_TCH_25', async () => {
    rec('HKG_TCH_25', 'BLOCKED', { blockedCause: 'ENV', summary: 'chu_tri có hàng trăm thông báo chưa đọc do phiên test khác sinh ra đồng thời (huy hiệu 99+); đưa về 0 phải đọc hết thông báo của người khác / không có cách an toàn → không đo được trạng thái «không còn chưa đọc» (xem kết quả TCH_21 về nút «Đánh dấu tất cả đã đọc»)' });
  });
  await run('HKG_TCH_26', async () => {
    const ct = await userSess(browser, 'chu_tri'); await home(ct.page); const b0 = await badge(ct.page); const n0 = await unread(ct); const m = await pub('TCH_26'); const t0 = Date.now(); let seen = null, b1 = b0;
    for (let i = 0; i < 12 && seen === null; i++) { await ct.page.waitForTimeout(5000); b1 = await badge(ct.page); if (b1 !== b0) seen = Math.round((Date.now() - t0) / 1000); }
    const n1 = await unread(ct); const ev = await shot(ct.page, 'HKG_TCH_26', 'sau-cho');
    rec('HKG_TCH_26', 'RECORDED', { summary: `không F5: huy hiệu «${b0}» → «${b1}» sau ${seen === null ? '>60s (không tự cập nhật trong 60 giây)' : seen + ' giây'}; unread API ${n0} → ${n1}; thông báo của phiên=${byTitle(await notifs(ct), m.title).length}${b0 === '99+' ? ' (huy hiệu đã 99+ nên không phân biệt được thay đổi)' : ''}`, evidence: [ev] });
  });
  await run('HKG_TCH_28', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const dl = []; p.on('download', (d) => dl.push(d.suggestedFilename())); const pages0 = s.ctx.pages().length; const item = p.locator('.ant-layout-sider .ant-menu-item').filter({ hasText: /Tải ứng dụng/ }).first(); await item.click().catch(() => null); await p.waitForTimeout(4000);
    const pages1 = s.ctx.pages(); const url = p.url(); const extra = pages1.length > pages0 ? pages1[pages1.length - 1].url() : null; const t = san(await L.bodyText(p));
    rec('HKG_TCH_28', await floor(p) ? 'RECORDED' : 'FAIL', { summary: `bấm «Tải ứng dụng» → URL ${new URL(url).pathname}; tab mới: ${extra}; tệp tải: [${dl.join(',')}]; chữ: «${t.slice(0, 200)}»; không trắng trang/5xx=${await floor(p)}`, evidence: [await shot(p, 'HKG_TCH_28', 'sau-bam')] });
  });
  await run('HKG_TCH_29', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const title = await p.title(); const labels = await p.evaluate(() => [...document.querySelectorAll('.ant-layout-sider .ant-menu-title-content')].map((e) => e.innerText.trim())); const order = []; await p.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => null); for (let i = 0; i < 10; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}:${(a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 18)}` : ''; })); }
    rec('HKG_TCH_29', 'RECORDED', { summary: `tiêu đề tab «${title}»; nhãn menu: ${labels.join(' | ')}; thứ tự Tab: ${order.join(' → ')} — chính tả/font đọc bằng người`, evidence: [await shot(p, 'HKG_TCH_29', 'trang-chu')] });
  });
  await run('HKG_TCH_30', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const a = san(await L.bodyText(p)).slice(0, 300); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const b = san(await L.bodyText(p)).slice(0, 300);
    rec('HKG_TCH_30', /\/admin\/?$/.test(new URL(p.url()).pathname) && (await p.locator('.ant-layout-sider').count()) && (await floor(p)) ? 'PASS' : 'FAIL', { summary: `sau F5 → ${new URL(p.url()).pathname}; menu trái=${await p.locator('.ant-layout-sider').count()}; đầu trang trước/sau giống nhau=${a.slice(0, 80) === b.slice(0, 80)}`, evidence: [await shot(p, 'HKG_TCH_30', 'sau-F5')] });
  });
  await run('HKG_TCH_31', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await home(p); const o = p.viewportSize(); const out = {};
    for (const [k, w] of [['800px', 800], ['80%', Math.round(o.width / 0.8)], ['200%', Math.round(o.width / 2)]]) { await p.setViewportSize({ width: w, height: o.height }); await p.waitForTimeout(800); out[k] = { trànNgang: await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), menu: await p.locator('.ant-layout-sider').first().isVisible().catch(() => false), chuông: await p.locator('button[aria-label="Thông báo"]').first().isVisible().catch(() => false) }; if (k === '800px') await shot(p, 'HKG_TCH_31', '800'); }
    await p.setViewportSize(o);
    rec('HKG_TCH_31', 'RECORDED', { summary: `ghi nhận: ${JSON.stringify(out)}`, evidence: [`evidence/HKG_TCH_31/HKG_TCH_31__800.png`] });
  });
  await run('HKG_TCH_34', async () => {
    const ct = await userSess(browser, 'chu_tri'); const m = await pub('TCH_34'); await L.sleep(3000); const inv = byTitle(await notifs(ct), m.title); if (!inv.length) { rec('HKG_TCH_34', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có thông báo mời để thành mồ côi (R-59)' }); return; }
    const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
    await openBell(ct.page); const item = ct.page.locator('.ant-popover').last().locator('*').filter({ hasText: m.title }).last(); const has = await item.count(); const net5 = []; ct.page.on('response', (x) => { if (x.status() >= 500) net5.push(x.status() + ' ' + new URL(x.url()).pathname); }); if (has) await item.click().catch(() => null); await ct.page.waitForTimeout(3500); const ok = await floor(ct.page);
    rec('HKG_TCH_34', ok && !net5.length ? 'PASS' : 'FAIL', { summary: `phiên đã hủy+xóa (đọc lại còn ${r.left}); thông báo mồ côi còn trong chuông=${has > 0}; bấm → ${new URL(ct.page.url()).pathname}${new URL(ct.page.url()).search.replace(m.id, '<id>')}; 5xx=[${net5}]; không trắng trang=${ok}`, evidence: [await shot(ct.page, 'HKG_TCH_34', 'sau-bam')] });
  });
  await run('HKG_TCH_35', async () => {
    const s = await userSess(browser, 'chu_tri'); const p = s.page; await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
    const logo = p.locator('.ant-layout-sider img, .ant-layout-sider a, header a, .ant-layout-header a').filter({ hasText: /iMeeting|^$/ }).first(); const n = await logo.count(); if (n) await logo.click().catch(() => null); else await p.getByText('iMeeting', { exact: true }).first().click().catch(() => null); await p.waitForTimeout(2500);
    rec('HKG_TCH_35', /\/admin\/?$/.test(new URL(p.url()).pathname) ? 'PASS' : 'FAIL', { summary: `từ /admin/meetings/scheduler bấm logo/tên hệ thống → ${new URL(p.url()).pathname}`, evidence: [await shot(p, 'HKG_TCH_35', 'sau-bam-logo')] });
  });
  if (!only || only.includes('HKG_TCH_27')) rec('HKG_TCH_27', 'NOT_RUN', { summary: '[XSS] tiêu đề phiên chứa payload: lane security chưa được gọi tên trong lượt này — không chạy' });

  await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  await ADM.ctx.close().catch(() => null); await browser.close();
  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [`# Báo cáo wave 7 · Trang chủ (lượt bổ sung)`, '', '## Dấu vân tay môi trường', `- URL: ${R.FP.url} · Run ID ${R.FP.runId} · ${R.FP.started} → ${new Date().toISOString()}`, `- Tài khoản (alias): ${R.FP.accounts.join(', ')} · lane: ${R.FP.lane} · security: ${R.FP.security}`, `- Tiến độ: ${R.results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')} · NOT_RUN ${c('NOT_RUN')}`, `- Dọn: ${CLEAN.map((x) => `${x.title}: ${x.verdict}`).join('; ') || '(không tạo phiên)'}`, ''];
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'NOT_RUN', 'PASS']) { const rs = R.results.filter((r) => r.status === st); if (!rs.length) continue; md.push(`## ${st}`); for (const r of rs) md.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`, `- ${r.summary}`, ...(r.label ? [`- Nhãn: ${r.label}`] : []), ...(r.evidence && r.evidence.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), ''); }
  require('fs').writeFileSync(require('path').join(R.OUT, 'BATCH-REPORT.md'), md.join('\n')); console.log('Báo cáo:', R.OUT);
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) {} R.save(); process.exit(1); });
