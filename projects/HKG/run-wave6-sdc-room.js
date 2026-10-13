/**
 * HKG wave 6 · Sơ đồ chỗ ngồi — các case TRONG PHÒNG HỌP: SDC_02 · 03 · 04 · 07 · 102 · 106 · 107 · 108.
 * Phòng + ảnh dựng bằng UI «Phòng họp» (QA-AUTOTEST SDC_Rx <RUN_ID> Phòng); phiên dựng bằng API (Công bố, ngày mai) rồi dọn ngay sau case (D-01).
 * UI trong phòng (dò 13/10, probe-w6-sdc-room.js): panel «Thành phần tham dự» → nút icon `button[aria-label="Sơ đồ chỗ ngồi"]`; popup «Sắp xếp chỗ ngồi» + tên phiên,
 * ô chọn nội dung `.seating-option-select`; thẻ người `li.e-list-item` có 1 nút («+» khi chưa xếp, «−» khi đã xếp); Lưu → toast «Lưu sơ đồ thành công», popup vẫn mở.
 * Không có nút «Thêm vào sơ đồ phòng họp» / ô tick như TC mô tả — chấm theo hành vi, ghi chênh lệch vào actual.
 *   node --use-system-ca projects/HKG/run-wave6-sdc-room.js [HKG_SDC_02,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const PNG = path.join(W.FIX, 'valid_png_500KB.png');
const JPG = path.join(W.FIX, 'valid_jpg_500KB.jpg');
const NAMES = { ct: 'QA-AUTOTEST Chủ trì', tk: 'QA-AUTOTEST Thư ký', tv: 'QA-AUTOTEST Thành viên', ht: 'QA-AUTOTEST Hỗ trợ' };

(async () => {
  const R = W.createRun('w6-sdc-room', { accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);
  await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const selfOk = !!(ids.chu_tri && ids.thu_ky && ids.thanh_vien && ids.ho_tro && tpl.typeId && (await page.locator('input[placeholder="Tìm theo tên, mã phòng"]').count()) && fs.existsSync(PNG) && fs.existsSync(JPG));
  R.FP.selftest = selfOk ? 'ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG+JPG' : 'KHÔNG ĐẠT'; console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a).**'); await browser.close(); process.exit(1); }

  const V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
  const B = (cause, actual) => ({ status: 'BLOCKED', cause, actual });
  const rooms = [];
  const searchRoom = async (q) => { const s = page.locator('input[placeholder="Tìm theo tên, mã phòng"]'); await s.fill(q); await s.press('Enter'); await page.waitForTimeout(2500); return page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').trim())); };
  const roomsPage = async () => { await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000); };
  const createRoom = async (name, images) => {
    await roomsPage(); await page.locator('button').filter({ hasText: 'Thêm mới' }).first().click({ timeout: 8000 }); await page.waitForTimeout(2000);
    await page.locator('input[placeholder="Nhập tên phòng họp"]').fill(name);
    for (const f of images) { await page.locator('input[type=file]').first().setInputFiles(f); await page.waitForTimeout(3000); }
    await page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: 'Chọn từ thư viện tài liệu' }).last().getByRole('button', { name: /^Lưu$/ }).last().click();
    const toast = await W.toastPoll(page, 14); await page.waitForTimeout(1500); rooms.push(name);
    return { toast, id: await W.findRoom(adm, name), name };
  };
  const deleteRoom = async (name) => {
    if (!/QA-AUTOTEST/.test(name) || !name.includes(RUN)) throw new Error('guard: tên phòng phải có QA-AUTOTEST và RUN_ID: ' + name);
    await roomsPage(); const hit = (await searchRoom(name)).filter((r) => r.includes(name)); if (hit.length !== 1) return hit.length ? `không xóa: ${hit.length} dòng khớp «${name}»` : `còn 0 dòng «${name}»`;
    await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first().locator('button[aria-label="Xóa"]').click(); await page.waitForTimeout(1200); await W.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK)$/); const t = await W.toastPoll(page, 10);
    return `«${t}»; còn ${(await searchRoom(name)).filter((r) => r.includes(name)).length} dòng «${name}»`;
  };
  const seed = (tag, room, hh) => W.seedMeeting(adm, ids, tpl, { tag, tomorrow: { hh }, durMin: 90, locationId: room.id });
  const kill = async (m) => { if (!m) return 'không có phiên'; const r = await W.cleanupMeeting(adm, m.id, m.title).catch((e) => ({ steps: ['CLEANUP_FAILED ' + e.message], left: '?' })); return `phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên`; };

  // ── bộ thao tác popup sơ đồ (dùng cho cả form admin lẫn trong phòng) — selector đã dò ở probe-w6-sdc-selectors.js / probe-w6-sdc-room.js
  const kit = (pg) => {
    const modal = () => W.visibleLast(pg.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Sắp xếp chỗ ngồi/ }).filter({ hasNotText: 'Cập nhật phiên họp' }));
    const stats = async () => { const m = await modal(); const t = m ? (await m.innerText()).replace(/\s+/g, ' ') : ''; return { t, tot: (t.match(/Tổng:\s*\d+\s*\|\s*Đã xếp chỗ:\s*\d+\/\d+\s*\|\s*Chưa xếp chỗ:\s*\d+\/\d+/) || [''])[0], none: /Chưa có sơ đồ nào được chọn/.test(t) }; };
    const btnTexts = async () => { const m = await modal(); return m ? m.locator('button').evaluateAll((bs) => bs.filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)) : []; };
    const chooseMap = async (n = 0) => {
      const m = await modal(); const open = await W.visibleLast(m.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp/ })); if (!open) return false; await open.click({ timeout: 6000 }); await pg.waitForTimeout(2500);
      const pk = await W.visibleLast(pg.locator('.seating-room-image-drawer, .ant-drawer-content').filter({ hasText: /Chọn sơ đồ phòng họp/ })); if (!pk) return false;
      if ((await pk.getByRole('checkbox').count()) <= n) return false; await pk.getByRole('checkbox').nth(n).check({ timeout: 6000 }); await pg.waitForTimeout(600);
      const ok = await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })); if (!ok) return false; await ok.click({ timeout: 6000 }); await pg.waitForTimeout(3000); return !(await stats()).none;
    };
    const imageCount = async () => { const m = await modal(); const open = (await W.visibleLast(m.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp/ }))) || (await W.visibleLast(m.locator('button[title="Thay đổi sơ đồ phòng họp"]'))); if (!open) return -1; await open.click({ timeout: 6000 }); await pg.waitForTimeout(2500); const pk = await W.visibleLast(pg.locator('.seating-room-image-drawer, .ant-drawer-content').filter({ hasText: /Chọn sơ đồ phòng họp/ })); const n = pk ? await pk.getByRole('checkbox').count() : -1; return n; };
    const arrangeAll = async () => { const m = await modal(); const b = await W.visibleLast(m.locator('button').filter({ hasText: /^\s*\+?\s*Chọn tất cả\s*$/ })); if (!b) throw new Error('không thấy nút Chọn tất cả'); await b.click({ timeout: 6000 }); await pg.waitForTimeout(2200); };
    const card = async (name) => (await modal()).locator('li.e-list-item').filter({ hasText: name }).first();
    const clickBtn = async (re) => { const m = await modal(); const b = await W.visibleLast(m.locator('button').filter({ hasText: re })); if (!b) return false; await b.click({ timeout: 6000 }); await pg.waitForTimeout(1500); return true; };
    return { modal, stats, btnTexts, chooseMap, imageCount, arrangeAll, card, clickBtn };
  };
  const A = kit(page);
  // ── form admin
  const editDlg = () => W.visibleLast(page.locator('[role=dialog].ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
  const openEdit = async (m) => {
    await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(2200);
    const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first(); await s.fill(m.title); await s.press('Enter'); await page.waitForTimeout(2800);
    const ed = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]'); if (!(await ed.count())) return false;
    await ed.first().click(); await page.waitForTimeout(4200); await W.clickText(page, /^\s*Sơ đồ chỗ ngồi\s*$/, '.ant-tabs-tab'); await page.waitForTimeout(1800); return true;
  };
  const openSeatForm = async () => { const d = await editDlg(); const b = await W.visibleLast(d.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp|Sắp xếp chỗ ngồi/ })); if (b) await b.click(); await page.waitForTimeout(3000); return A.modal(); };
  const closeForm = async () => { const d = await editDlg(); if (!d) return; await (await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Đóng\s*$/ })))?.click().catch(() => null); await page.waitForTimeout(1200); await W.dlgBtn(page, /^(Xác nhận|Đồng ý|OK|Có|Không lưu)$/).catch(() => null); await page.waitForTimeout(900); };
  const saveForm = async () => { const d = await editDlg(); await (await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }))).click(); return W.toastPoll(page, 16); };
  /** Admin dựng sơ đồ «ảnh n, xếp cả 4, Lưu popup, Lưu phiên» (tiên quyết PRE_LUU của TC). */
  const adminSaveSeat = async (m, n = 0) => {
    if (!(await openEdit(m))) throw new Error('FEATURE: không mở được form Sửa'); await openSeatForm();
    if (!(await A.chooseMap(n))) throw new Error('FEATURE: không chọn được sơ đồ ở form admin'); await A.arrangeAll(); const s = await A.stats(); if (!/Đã xếp chỗ:\s*4\/4/.test(s.tot)) throw new Error('DATA: xếp 4 người ở form không ra 4/4: ' + s.tot);
    await A.clickBtn(/^\s*Lưu\s*$/); await W.toastPoll(page, 8); const t = await saveForm(); await closeForm(); return t;
  };
  // ── phiên trong phòng
  let lastEnter = '';
  const enter = async (alias, m) => {
    const s = await W.login(browser, alias); const p = s.page;
    await p.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await W.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(1500); await W.waitClick(p, /Tham gia phiên họp/); await p.waitForTimeout(4000);
    if (!/join=1/.test(p.url())) { lastEnter = `${alias}: URL «${p.url().replace(W.BASE, '').slice(0, 90)}»; màn hình: «${(await W.bodyText(p)).replace(/s+/g, ' ').slice(0, 260)}»`; await R.shot(p, 'enter-fail', alias); await s.ctx.close().catch(() => null); return null; }
    return { s, p, k: kit(p), close: () => s.ctx.close().catch(() => null) };
  };
  const openRoomSeat = async (r) => { // true nếu popup mở
    await r.p.locator('button:has([aria-label="team"])').last().click({ timeout: 8000 }); await r.p.waitForTimeout(2200);
    const b = r.p.locator('button[aria-label="Sơ đồ chỗ ngồi"]').first(); if (!(await b.count())) return false;
    await b.click({ timeout: 6000 }); await r.p.waitForTimeout(3500); return !!(await r.k.modal());
  };
  /** Khung case: dựng phiên → fn → dọn phiên (D-01) */
  const withMeeting = (id, title, room, hh, fn) => R.run(id, title, 'P1', async (c) => {
    if (!room.id) return B('FEATURE', 'Không dựng được phòng nền: ' + room.toast);
    let m = null; const sess = []; let out;
    try { m = await seed(id.replace('HKG_', ''), room, hh); out = await fn(c, m, sess); } finally { for (const x of sess) await x.close(); c.cleanup = await kill(m); }
    return out;
  });

  // PNG đỏ trơn 600x400 (dữ liệu thăm dò tổng hợp, K-02) ghi vào thư mục tạm riêng, xóa ở cuối lượt
  const tmpDir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'qa-sdc-')); const RED = path.join(tmpDir, 'solid_red.png');
  { const zlib = require('zlib'); const w = 600; const h = 400; const row = Buffer.alloc(1 + w * 3); for (let i = 0; i < w; i++) { row[1 + i * 3] = 220; row[2 + i * 3] = 30; row[3 + i * 3] = 30; } const raw = Buffer.concat(Array.from({ length: h }, () => row));
    const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }); const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
    fs.writeFileSync(RED, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); }
  const rA = await createRoom(`QA-AUTOTEST SDC_Ra ${RUN} Phòng`, [PNG]);
  const needRoom2 = want('HKG_SDC_108') ? await createRoom(`QA-AUTOTEST SDC_Rb ${RUN} Phòng`, [PNG, RED]) : null;

  // SDC_02 — chu_tri được sắp xếp
  if (want('HKG_SDC_02')) await withMeeting('HKG_SDC_02', 'chu_tri vào phòng → Thành phần tham dự → «Sơ đồ chỗ ngồi» → được sắp xếp', rA, 9, async (c, m, sess) => {
    const r = await enter('chu_tri', m); if (!r) return B('ENV', 'chu_tri không vào được phòng (L-02).'); sess.push(r);
    if (!(await openRoomSeat(r))) return V(false, 'Panel Thành phần tham dự không có nút «Sơ đồ chỗ ngồi» hoặc popup không mở cho chu_tri.'); const t0 = await r.k.btnTexts();
    const hasPick = t0.some((x) => /Chọn sơ đồ phòng họp/.test(x)); if (!(await r.k.chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ trong phòng.');
    await (await r.k.card(NAMES.tk)).locator('button').first().click({ timeout: 6000 }); await r.p.waitForTimeout(1500); const s = await r.k.stats(); await c.ev(r.p, 'sau-them-thu-ky'); const t1 = await r.k.btnTexts();
    await r.k.clickBtn(/^\s*Hủy\s*$/);
    return V(hasPick && /Đã xếp chỗ:\s*1\/4/.test(s.tot) && t1.some((x) => /^Lưu$/.test(x)), `Nút «Chọn sơ đồ phòng họp» có = ${hasPick}; sau thêm Thư ký (bằng nút «+» trên thẻ — UI không có ô tick/«Thêm vào sơ đồ phòng họp»): «${s.tot}»; có «Lưu» = ${t1.some((x) => /^Lưu$/.test(x))}.`);
  });
  // SDC_03 — thu_ky được sắp xếp như chu_tri
  if (want('HKG_SDC_03')) await withMeeting('HKG_SDC_03', 'thu_ky vào phòng → «Sơ đồ chỗ ngồi» → được sắp xếp như chu_tri', rA, 10, async (c, m, sess) => {
    const r = await enter('thu_ky', m); if (!r) return B('ENV', 'thu_ky không vào được phòng (L-02).'); sess.push(r);
    if (!(await openRoomSeat(r))) return V(false, 'Panel Thành phần tham dự không có nút «Sơ đồ chỗ ngồi» hoặc popup không mở cho thu_ky.');
    if (!(await r.k.chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ trong phòng.');
    await (await r.k.card(NAMES.ht)).locator('button').first().click({ timeout: 6000 }); await r.p.waitForTimeout(1500); const s = await r.k.stats(); await c.ev(r.p, 'sau-them-ho-tro'); await r.k.clickBtn(/^\s*Hủy\s*$/);
    return V(/Đã xếp chỗ:\s*1\/4/.test(s.tot), `thu_ky chọn được sơ đồ và thêm Hỗ trợ: «${s.tot}».`);
  });
  // SDC_04 — thanh_vien chỉ đọc
  if (want('HKG_SDC_04')) await withMeeting('HKG_SDC_04', 'thanh_vien xem sơ đồ trong phòng chỉ đọc — không có chọn sơ đồ / thêm / Lưu', rA, 11, async (c, m, sess) => {
    await adminSaveSeat(m); const r = await enter('thanh_vien', m); if (!r) return B('ENV', 'thanh_vien không vào được phòng (L-02). ' + lastEnter); sess.push(r);
    await r.p.locator('button:has([aria-label="team"])').last().click({ timeout: 8000 }).catch(() => null); await r.p.waitForTimeout(2200); const btn = await r.p.locator('button[aria-label="Sơ đồ chỗ ngồi"]').count(); await c.ev(r.p, 'panel');
    if (!btn) return V(false, 'thanh_vien: panel Thành phần tham dự KHÔNG có nút «Sơ đồ chỗ ngồi» → không xem được sơ đồ (TC: xem được, chỉ đọc; SĐCN-TD_2).');
    await r.p.locator('button[aria-label="Sơ đồ chỗ ngồi"]').first().click(); await r.p.waitForTimeout(3500); const s = await r.k.stats(); const t = await r.k.btnTexts(); await c.ev(r.p, 'popup');
    const bad = t.filter((x) => /Chọn sơ đồ|Chọn tất cả|Bỏ chọn|Lưu|Thêm vào|Bỏ chọn khỏi/.test(x)); const liBtn = await (await r.k.modal()).locator('li.e-list-item button').count();
    return V(/Đã xếp chỗ:\s*4\/4/.test(s.tot) && !bad.length && liBtn === 0, `Thống kê «${s.tot}»; nút sửa còn hiện: [${bad.join(' | ')}]; nút trên thẻ người: ${liBtn}.`);
  });
  // SDC_07 — thanh_vien không có lối vào form phiên
  if (want('HKG_SDC_07')) await withMeeting('HKG_SDC_07', 'thanh_vien không có lối vào popup «Sắp xếp chỗ ngồi» của form phiên', rA, 12, async (c, m, sess) => {
    const s = await W.login(browser, 'thanh_vien'); sess.push({ close: () => s.ctx.close().catch(() => null) }); const p = s.page;
    await p.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2500); const menu = (await W.bodyText(p)).replace(/\s+/g, ' ').slice(0, 400); await c.ev(p, 'menu');
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(3500); const url = p.url(); const txt = (await W.bodyText(p)).replace(/\s+/g, ' '); await c.ev(p, 'duong-dan-phien-hop');
    const unauth = /unauthori[sz]ed|Không đủ quyền/i.test(url + ' ' + txt); const edit = await p.locator('.ant-table-tbody tr.ant-table-row button[aria-label="Sửa"]').count();
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const hasMenu = /Phiên họp/.test(await p.locator('.ant-menu, nav, aside').first().innerText().catch(() => ''));
    if (!unauth && rows === 0) return B('SPEC', `thanh_vien có menu «Phiên họp» = ${hasMenu} (TC kỳ vọng không có → rẽ nhánh «nếu có»); /admin/meetings mở được nhưng lưới 0 dòng nên vế «không có icon Sửa» (${edit}) không chứng minh gì (E-03); vế dán URL trực tiếp không tách được vì form là popup. Cần tài khoản/dữ liệu để thanh_vien thấy ít nhất 1 dòng phiên hoặc QA chốt cách chấm. Bằng chứng: menu + lưới trống.`);
    return V(unauth || edit === 0, `Menu thanh_vien: «${menu.slice(0, 160)}»; mở /admin/meetings → URL «${url.replace(W.BASE, '')}», báo không đủ quyền = ${unauth}; số icon «Sửa» trên lưới = ${edit}. (URL form = URL lưới vì form là popup — vế dán URL trực tiếp không tách được.)`);
  });
  // SDC_102 — chọn ND1 → thành phần ND1
  if (want('HKG_SDC_102')) await R.run('HKG_SDC_102', 'Trong phòng: chọn ND1 → hiện sơ đồ và thành phần của ND1', 'P1', async (c) => {
    if (!rA.id) return B('FEATURE', 'Không dựng được phòng nền.'); let m = null; let r = null; let out;
    try {
      const title = `QA-AUTOTEST SDC_102 ${RUN}`; const vn = new Date(Date.now() + 7 * 3600e3); const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 13)); const iso = W.isoNoZ; const ty = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
      const att = (list) => list.map((a) => ({ ParticipantType: ty[a] || 1, ParticipantId: ids[a] })); const all = att(['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']); const nd1 = att(['chu_tri', 'thu_ky']);
      const nd = (i, a) => { const cf = new Date(f.getTime() + i * 30 * 60e3); return { MeetingContentInformation: { Title: `QA-AUTOTEST ND${i + 1} SDC_102`, From: iso(cf), To: iso(new Date(cf.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: i, Status: 0 }, NewMeetingAttendees: a.map((x) => ({ ...x })), Order: i }; };
      const body = { MeetingInformation: { Title: title, TypeId: tpl.typeId, From: iso(f), To: iso(new Date(f.getTime() + 90 * 60e3)), LocationId: rA.id, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } }, NewMeetingContents: [nd(0, nd1), nd(1, all)], NewMeetingAttendees: all, UpdateType: 0 };
      const cr = await adm.api('POST', '/api/meeting-config/create-and-approve-publish', body); const fo = await adm.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id`); const v = fo.json && fo.json.value && fo.json.value[0]; if (!v) return B('DATA', 'Không dựng được phiên 2 nội dung có thành phần riêng: ' + cr.status);
      m = { id: v.Id || v.id, title };
      r = await enter('chu_tri', m); if (!r) return B('ENV', 'chu_tri không vào được phòng (L-02).');
      if (!(await openRoomSeat(r))) return V(false, 'Không mở được popup sơ đồ trong phòng.');
      const sel = (await r.k.modal()).locator('.seating-option-select').first(); await sel.click({ timeout: 6000 }); await r.p.waitForTimeout(900);
      const opts = await r.p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim())); await c.ev(r.p, 'danh-sach-noi-dung');
      const o = r.p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: /ND1/ }).first(); if (!(await o.count())) return V(false, `Ô chọn nội dung không có ND1; các mục: ${opts.join(' | ')}.`);
      await o.click({ timeout: 6000 }); await r.p.waitForTimeout(2500); const s = await r.k.stats(); await c.ev(r.p, 'chon-nd1'); const txt = s.t;
      out = V(/Tổng:\s*2\b/.test(s.tot) && txt.includes(NAMES.ct) && txt.includes(NAMES.tk) && !txt.includes(NAMES.tv) && !txt.includes(NAMES.ht), `Các mục ô chọn: ${opts.join(' | ')}; chọn ND1 → «${s.tot}»; Chủ trì = ${txt.includes(NAMES.ct)}, Thư ký = ${txt.includes(NAMES.tk)}, Thành viên = ${txt.includes(NAMES.tv)}, Hỗ trợ = ${txt.includes(NAMES.ht)}.`);
    } finally { if (r) await r.close(); c.cleanup = await kill(m); }
    return out;
  });
  // SDC_106 — popup trong phòng: tiêu đề, thống kê, hai danh sách
  if (want('HKG_SDC_106')) await withMeeting('HKG_SDC_106', 'chu_tri: popup sơ đồ trong phòng có tiêu đề + tên phiên, thống kê, hai danh sách, chọn sơ đồ', rA, 14, async (c, m, sess) => {
    const r = await enter('chu_tri', m); if (!r) return B('ENV', 'chu_tri không vào được phòng (L-02).'); sess.push(r);
    if (!(await openRoomSeat(r))) return V(false, 'Không mở được popup sơ đồ trong phòng.'); const s = await r.k.stats(); await c.ev(r.p, 'popup'); const t = s.t; const tb = await r.k.btnTexts();
    const ck = { 'tiêu đề «Sắp xếp chỗ ngồi»': /Sắp xếp chỗ ngồi/.test(t), 'tên phiên': t.includes(m.title), 'thống kê 4/0/4': /Tổng:\s*4\s*\|\s*Đã xếp chỗ:\s*0\/4\s*\|\s*Chưa xếp chỗ:\s*4\/4/.test(s.tot), 'DS chưa xếp': /Danh sách chưa xếp chỗ/.test(t), 'DS đã xếp': /Danh sách đã xếp chỗ/.test(t), '4 người chưa xếp': Object.values(NAMES).every((n) => t.includes(n)), 'nút chọn sơ đồ': tb.some((x) => /Chọn sơ đồ phòng họp/.test(x)) };
    return V(Object.values(ck).every(Boolean), `Kiểm: ${JSON.stringify(ck)} (TC ghi tiêu đề «Sơ đồ chỗ ngồi»; UI hiện «Sắp xếp chỗ ngồi» + tên phiên).`);
  });
  // SDC_107 — đồng bộ hai chiều
  if (want('HKG_SDC_107')) await withMeeting('HKG_SDC_107', 'Đồng bộ hai chiều form phiên ↔ phòng: admin_A lưu → chu_tri thấy; chu_tri bỏ 1 người → admin_A thấy', rA, 15, async (c, m, sess) => {
    await adminSaveSeat(m); const r = await enter('chu_tri', m); if (!r) return B('ENV', 'chu_tri không vào được phòng (L-02).'); sess.push(r);
    if (!(await openRoomSeat(r))) return V(false, 'Không mở được popup sơ đồ trong phòng.'); const s1 = await r.k.stats(); await c.ev(r.p, 'phong-thay-4');
    await (await r.k.card(NAMES.ht)).locator('button').first().click({ timeout: 6000 }); await r.p.waitForTimeout(1500); const s2 = await r.k.stats(); await r.k.clickBtn(/^\s*Lưu\s*$/); const toast = await W.toastPoll(r.p, 14); await c.ev(r.p, 'phong-bo-1');
    await r.close(); sess.length = 0;
    if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại form Sửa.'); await openSeatForm(); const s3 = await A.stats(); await c.ev(page, 'form-sau-dong-bo'); const ht = (s3.t.split('Danh sách đã xếp chỗ')[1] || '').includes(NAMES.ht); await A.clickBtn(/^\s*Hủy\s*$/); await closeForm();
    return V(/Đã xếp chỗ:\s*4\/4/.test(s1.tot) && /Đã xếp chỗ:\s*3\/4/.test(s2.tot) && /Đã xếp chỗ:\s*3\/4/.test(s3.tot) && !ht, `Phòng thấy sau admin lưu: «${s1.tot}»; chu_tri bỏ Hỗ trợ: «${s2.tot}», toast «${toast}»; admin mở lại form: «${s3.tot}», Hỗ trợ còn ở «đã xếp» = ${ht}.`);
  });
  // SDC_108 — đổi ảnh khi đã xếp → giữ chỗ
  if (want('HKG_SDC_108')) await withMeeting('HKG_SDC_108', 'Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ', needRoom2 || { id: null, toast: 'không dựng' }, 9, async (c, m, sess) => {
    await adminSaveSeat(m, 0); const r = await enter('chu_tri', m); if (!r) return B('ENV', 'chu_tri không vào được phòng (L-02).'); sess.push(r);
    if (!(await openRoomSeat(r))) return V(false, 'Không mở được popup sơ đồ trong phòng.'); const before = await r.k.stats();
    // Dò 13/10: drawer không giữ tick ảnh hiện tại, PNG/JPG fixture cùng xám → đo ĐỔI ẢNH bằng màu pixel giữa canvas (Fabric), ảnh thứ hai là PNG đỏ tổng hợp (K-02).
    const pix = async () => (await r.k.modal()).locator('canvas.lower-canvas').first().evaluate((cv) => { const d = cv.getContext('2d').getImageData(Math.floor(cv.width / 2), Math.floor(cv.height / 2), 1, 1).data; return [d[0], d[1], d[2]]; }).catch(() => null);
    const p0 = await pix(); const n = await r.k.imageCount();
    if (n < 2) { await r.p.keyboard.press('Escape').catch(() => null); return B('FEATURE', `Phòng chỉ có ${n} ảnh trong «Chọn sơ đồ phòng họp» (tạo phòng không nhận được ảnh thứ hai) — theo TC: Blocked, gắn Q-HKG-221, không Failed.`); }
    await c.ev(r.p, 'truoc-doi'); const pk = await W.visibleLast(r.p.locator('.seating-room-image-drawer, .ant-drawer-content').filter({ hasText: /Chọn sơ đồ phòng họp/ })); await pk.getByRole('checkbox').nth(1).check({ timeout: 6000 }); await (await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }))).click(); await r.p.waitForTimeout(3000);
    const after = await r.k.stats(); await c.ev(r.p, 'sau-doi'); const p1 = await pix(); await r.k.clickBtn(/^\s*Hủy\s*$/);
    if (!p0 || !p1 || p0.join() === p1.join()) return B('TOOL', `Không chứng minh được ảnh đã đổi (pixel giữa canvas trước ${JSON.stringify(p0)}, sau ${JSON.stringify(p1)}) — E-01, không ghi PASS/FAIL. Thống kê trước «${before.tot}», sau «${after.tot}».`);
    return V(/Đã xếp chỗ:\s*4\/4/.test(before.tot) && /Đã xếp chỗ:\s*4\/4/.test(after.tot), `Ảnh đã đổi (pixel giữa canvas ${JSON.stringify(p0)} → ${JSON.stringify(p1)}; ảnh thứ hai là PNG đỏ tổng hợp thay JPG của TC vì PNG/JPG fixture cùng màu xám); trước đổi «${before.tot}», sau đổi «${after.tot}».`);
  });

  // ── dọn cuối lượt: phòng đúng tên đã tạo
  const fin = [];
  for (const n of rooms) { let last = ''; for (let i = 0; i < 4; i++) { last = await deleteRoom(n).catch((e) => String(e.message)); if (/còn 0 dòng/.test(last)) break; await page.waitForTimeout(20000); } fin.push(`phòng ${n}: ${last}`); }
  fs.rmSync(tmpDir, { recursive: true, force: true });
  R.cleanups.push(fin.join(' · ')); R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH'; R.write('- Dọn phòng: ' + fin.join(' · ')); await browser.close(); console.log('Dọn:', fin.join(' · ')); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
