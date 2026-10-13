/**
 * HKG wave 6 · Sơ đồ chỗ ngồi (sheet 11) — P1, phần form phiên (admin_A). Phòng + ảnh dựng bằng UI «Phòng họp» (tên QA-AUTOTEST SDC_P1x <RUN_ID> Phòng).
 * Nhóm KHÔNG lưu dùng chung 1 phiên (như TC dùng «SDC_UI»): mỗi case mở form → popup → thao tác → Hủy → Đóng form không lưu.
 * Nhóm CÓ lưu (81·85·88·92·122) dựng phiên riêng ở phòng ảnh R2, dọn ngay sau case. Dọn phòng cuối lượt theo ĐÚNG tên đã tạo (guard RUN_ID).
 * Chưa chạy trong file này (xem NOT-RUN cuối file): case trong phòng (02·03·04·106·107·108·102), 93 (2 ảnh), 104 (Sao chép), 29 (sửa phòng), 98, PEND, security, nguoi_duyet_tl.
 *   node --use-system-ca projects/HKG/run-wave6-sdc-p1.js [HKG_SDC_14,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const PNG = path.join(W.FIX, 'valid_png_500KB.png');

(async () => {
  const R = W.createRun('w6-sdc-p1', { accounts: ['admin_A'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);
  await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const selfOk = !!(ids.chu_tri && ids.thanh_vien && ids.thu_ky && ids.ho_tro && tpl.typeId && (await page.locator('input[placeholder="Tìm theo tên, mã phòng"]').count()) && fs.existsSync(PNG));
  R.FP.selftest = selfOk ? 'ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG' : 'KHÔNG ĐẠT'; console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a).**'); await browser.close(); process.exit(1); }

  const rooms = []; // tên phòng đã tạo trong lượt này (để dọn)
  const roomsPage = async () => { await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000); };
  const searchRoom = async (q) => { const s = page.locator('input[placeholder="Tìm theo tên, mã phòng"]'); await s.fill(q); await s.press('Enter'); await page.waitForTimeout(2500); return page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').trim())); };
  const createRoom = async (name, withImage = true) => {
    await roomsPage(); await page.locator('button').filter({ hasText: 'Thêm mới' }).first().click({ timeout: 8000 }); await page.waitForTimeout(2000);
    await page.locator('input[placeholder="Nhập tên phòng họp"]').fill(name);
    if (withImage) { await page.locator('input[type=file][accept*=png]').first().setInputFiles(PNG); await page.waitForTimeout(3000); }
    const dlg = page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: 'Chọn từ thư viện tài liệu' }).last();
    await dlg.getByRole('button', { name: /^Lưu$/ }).last().click(); const toast = await W.toastPoll(page, 14); await page.waitForTimeout(1500); rooms.push(name);
    let row = null; for (let i = 0; i < 4 && !row; i++) { row = (await searchRoom(name)).find((r) => r.includes(name)); if (!row) await page.waitForTimeout(2000); }
    return { toast, row, id: await W.findRoom(adm, name) };
  };
  const deleteRoom = async (name) => {
    if (!/QA-AUTOTEST/.test(name) || !name.includes(RUN)) throw new Error('guard: tên phòng phải có QA-AUTOTEST và RUN_ID: ' + name);
    await roomsPage(); const hit = (await searchRoom(name)).filter((r) => r.includes(name)); if (hit.length !== 1) return `không xóa: ${hit.length} dòng khớp «${name}»`;
    await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first().locator('button[aria-label="Xóa"]').click(); await page.waitForTimeout(1200); await W.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK)$/); const t = await W.toastPoll(page, 10);
    return `«${t}»; còn ${(await searchRoom(name)).filter((r) => r.includes(name)).length} dòng «${name}»`;
  };
  const seed = (tag, room, hh = 9) => W.seedMeeting(adm, ids, tpl, { tag, tomorrow: { hh }, durMin: 90, locationId: room.id });
  const killMeeting = async (m) => { const r = await W.cleanupMeeting(adm, m.id, m.title); return `phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên`; };
  const editDlg = () => W.visibleLast(page.locator('[role=dialog].ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
  const openEdit = async (m) => {
    await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(2200);
    const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first(); await s.fill(m.title); await s.press('Enter'); await page.waitForTimeout(2800);
    const ed = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]'); if (!(await ed.count())) return false;
    await ed.first().click(); await page.waitForTimeout(4200); await W.clickText(page, /^\s*Sơ đồ chỗ ngồi\s*$/, '.ant-tabs-tab'); await page.waitForTimeout(1800); return true;
  };
  const seatModal = () => W.visibleLast(page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Sắp xếp chỗ ngồi/ }).filter({ hasNotText: 'Cập nhật phiên họp' }));
  const pickDrawer = () => W.visibleLast(page.locator('.seating-room-image-drawer'));
  const stats = async () => { const m = await seatModal(); const t = m ? (await m.innerText()).replace(/\s+/g, ' ') : ''; return { t, tot: (t.match(/Tổng:\s*\d+\s*\|\s*Đã xếp chỗ:\s*\d+\/\d+\s*\|\s*Chưa xếp chỗ:\s*\d+\/\d+/) || [''])[0], none: /Chưa có sơ đồ nào được chọn/.test(t) }; };
  const openSeat = async () => { const d = await editDlg(); await W.visibleLast(d.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp|Sắp xếp chỗ ngồi/ })).then((b) => b && b.click()); await page.waitForTimeout(3000); return seatModal(); };
  // Dò selector 13/10 (probe-w6-sdc-selectors.js): checkbox ở drawer là Syncfusion `role=checkbox` (không phải .ant-checkbox); chưa chọn sơ đồ thì «Chọn tất cả» và nút «+» đều disabled.
  // Chọn xong phải kiểm lại (hết chữ «Chưa có sơ đồ…») — không còn nuốt lỗi im lặng bằng `.then(b => b && b.click())`.
  const chooseMap = async () => {
    const sm = await seatModal(); const open = await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' })); if (!open) return false; await open.click({ timeout: 6000 }); await page.waitForTimeout(2500);
    const pk = await pickDrawer(); if (!pk) return false; await pk.getByRole('checkbox').first().check({ timeout: 6000 }); await page.waitForTimeout(600);
    const ok = await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })); if (!ok) return false; await ok.click({ timeout: 6000 }); await page.waitForTimeout(3000);
    return !(await stats()).none;
  };
  // «Chọn tất cả» ở danh sách chưa xếp thêm thẳng lên sơ đồ (UI không có nút «Thêm vào sơ đồ phòng họp»). Xác nhận bằng thống kê 4/4.
  const arrangeAll = async () => { const sm = await seatModal(); const b = await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*\+?\s*Chọn tất cả\s*$/ })); if (!b) throw new Error('không thấy nút Chọn tất cả'); await b.click({ timeout: 6000 }); await page.waitForTimeout(2200); };
  // Thẻ người = `li.e-list-item`; mỗi thẻ có đúng 1 nút: «+» xanh (class btn-remove-attendee — đặt ngược nghĩa) khi ở danh sách chưa xếp, «−» đỏ (btn-add-attendee) khi ở danh sách đã xếp.
  const cardOf = async (name) => (await seatModal()).locator('li.e-list-item').filter({ hasText: name }).first();
  // Ô «Lọc theo vai trò» là Syncfusion multiselect (input.e-dropdownbase, giá trị mặc định chỉ là placeholder). Escape đóng cả popup nên đóng dropdown bằng cách bấm tiêu đề popup.
  const closeDd = async () => { const sm = await seatModal(); if (sm) await sm.getByText('Sắp xếp chỗ ngồi', { exact: true }).first().click({ timeout: 3000 }).catch(() => null); await page.waitForTimeout(500); };
  const closeSeat = async (save) => { const sm = await seatModal(); if (!sm) return; if (save) await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })).then((b) => b && b.click()); else await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*Hủy\s*$/ })).then((b) => b && b.click()); await page.waitForTimeout(1500); };
  const closeForm = async () => { const d = await editDlg(); if (!d) return ''; await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Đóng\s*$/ })).then((b) => b && b.click()); await page.waitForTimeout(1200); const ask = await page.locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy|bỏ|thay đổi|rời/i }).last().innerText().catch(() => ''); if (ask) await W.dlgBtn(page, /^(Xác nhận|Đồng ý|OK|Có|Không lưu)$/); await page.waitForTimeout(900); return ask.replace(/\s+/g, ' ').slice(0, 140); };
  const saveForm = async () => { const d = await editDlg(); await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })).then((b) => b && b.click()); return W.toastPoll(page, 16); };
  const V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
  const B = (cause, actual) => ({ status: 'BLOCKED', cause, actual });

  // ── dựng nhóm dùng chung
  const rUI = await createRoom(`QA-AUTOTEST SDC_P1ui ${RUN} Phòng`); const rNo = await createRoom(`QA-AUTOTEST SDC_P1no ${RUN} Phòng`, false); const rSv = await createRoom(`QA-AUTOTEST SDC_P1sv ${RUN} Phòng`);
  if (!rUI.id || !rNo.id || !rSv.id) { const msg = `Không dựng được phòng nền (ui=${!!rUI.id}, no=${!!rNo.id}, sv=${!!rSv.id}).`; R.results.push({ id: 'HKG_SDC_P1', title: 'toàn bộ SDC P1', priority: 'P1', status: 'BLOCKED', cause: 'FEATURE', actual: msg, evidence: [] }); }
  const sUI = rUI.id ? await seed('SDC_P1ui', rUI, 9) : null; const sNo = rNo.id ? await seed('SDC_P1no', rNo, 9) : null;
  const tidy = []; // phiên cần dọn cuối
  const shared = (id, title, fn, sess = sUI) => R.run(id, title, 'P1', async (c) => { if (!sess) return B('FEATURE', 'Không dựng được phòng/phiên nền.'); let out; try { if (!(await openEdit(sess))) return B('FEATURE', 'Không mở được form Sửa.'); out = await fn(c); } finally { await closeSeat(false).catch(() => null); const a = await closeForm().catch(() => ''); c.cleanup = `(nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «${a}»`; } return out; });
  const ownSess = (id, title, fn) => R.run(id, title, 'P1', async (c) => { if (!rSv.id) return B('FEATURE', 'Không dựng được phòng nền.'); const m = await seed(id.replace('HKG_', ''), rSv, 9); let out; try { if (!(await openEdit(m))) return B('FEATURE', 'Không mở được form Sửa.'); out = await fn(c, m); } finally { await closeSeat(false).catch(() => null); await closeForm().catch(() => null); c.cleanup = await killMeeting(m).catch((e) => 'CLEANUP_FAILED ' + e.message); } return out; });

  // SDC_01 — mở popup, Lưu/Hủy bấm được (phòng không ảnh)
  if (want('HKG_SDC_01')) await shared('HKG_SDC_01', 'admin_A: tab Sơ đồ → popup Sắp xếp có Lưu · Hủy bấm được', async (c) => {
    const tab = await page.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }).count(); const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const s = await stats(); await c.ev(page, 'popup');
    const luu = await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })); const huy = await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*Hủy\s*$/ }));
    return V(tab > 0 && /Tổng: 4 \| Đã xếp chỗ: 0\/4 \| Chưa xếp chỗ: 4\/4/.test(s.tot.replace(/\s*\|\s*/g, ' | ')) && luu && huy && (await luu.isEnabled()) && (await huy.isEnabled()), `Nút ở tab = ${tab > 0}; thống kê «${s.tot}»; Lưu bấm được = ${luu ? await luu.isEnabled() : null}; Hủy bấm được = ${huy ? await huy.isEnabled() : null}.`);
  }, sNo);
  // SDC_19 — phòng chưa có ảnh
  if (want('HKG_SDC_19')) await shared('HKG_SDC_19', 'Phòng chưa có ảnh sơ đồ → popup «Phòng họp chưa được cấu hình sơ đồ» + Quản lý phòng họp + Xác nhận', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' })).then((b) => b && b.click()); await page.waitForTimeout(2500); const pk = await pickDrawer(); const t = pk ? (await pk.innerText()).replace(/\s+/g, ' ') : ''; await c.ev(page, 'popup-chon');
    const mg = await page.locator('button').filter({ hasText: 'Quản lý phòng họp' }).count(); const xn = pk ? await pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).count() : 0; await page.keyboard.press('Escape').catch(() => null);
    return V(/Phòng họp chưa được cấu hình sơ đồ/.test(t) && mg > 0 && xn > 0, `Chữ popup: «${t.slice(0, 120)}»; «Quản lý phòng họp» = ${mg > 0}; «Xác nhận» = ${xn > 0}.`);
  }, sNo);
  // SDC_14 / 41 / 08 — mặc định, danh sách, quyền admin
  if (want('HKG_SDC_14')) await shared('HKG_SDC_14', 'Mặc định popup Sắp xếp: thống kê, chưa có sơ đồ, hai danh sách, tìm, lọc, Lưu/Hủy', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const s = await stats(); await c.ev(page, 'popup'); const t = s.t;
    const ck = { 'chưa có sơ đồ': s.none, 'Chọn sơ đồ phòng họp': /Chọn sơ đồ phòng họp/.test(t), 'Danh sách chưa xếp chỗ': /Danh sách chưa xếp chỗ/.test(t), 'Chọn tất cả': /Chọn tất cả/.test(t), 'Danh sách đã xếp chỗ': /Danh sách đã xếp chỗ/.test(t), 'Bỏ chọn tất cả': /Bỏ chọn tất cả/.test(t), 'Tìm kiếm theo tên': (await sm.locator('input[placeholder="Tìm kiếm theo tên"]').count()) >= 1, 'Lọc theo vai trò': (await sm.locator('input.e-dropdownbase[placeholder="Lọc theo vai trò"]').count()) >= 1 };
    return V(Object.values(ck).every(Boolean) && /Tổng: 4/.test(t), `Thống kê «${s.tot}»; kiểm: ${JSON.stringify(ck)}.`);
  });
  if (want('HKG_SDC_41')) await shared('HKG_SDC_41', 'Danh sách chưa xếp: 4 thành phần kèm vai trò, nút Chọn tất cả', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await c.ev(page, 'danh-sach'); const t = (await sm.innerText()).replace(/\s+/g, ' ');
    const who = ['QA-AUTOTEST Chủ trì', 'QA-AUTOTEST Thư ký', 'QA-AUTOTEST Thành viên', 'QA-AUTOTEST Hỗ trợ'].map((n) => [n, t.includes(n)]); const roles = { 'Chủ trì': /Chủ trì/.test(t), 'Thư k[ýí]': /Thư k[ýí]/.test(t), 'Cá nhân tham gia': /Cá nhân tham gia/.test(t), 'Người hỗ trợ': /Người hỗ trợ/.test(t) };
    return V(who.every((x) => x[1]) && Object.values(roles).every(Boolean) && /Chọn tất cả/.test(t), `Người: ${JSON.stringify(Object.fromEntries(who))}; nhãn vai trò: ${JSON.stringify(roles)}; nhãn thư ký hiện = «${(t.match(/Thư k[ýí]/g) || []).join('/')}» (chính tả chấm ở SDC_15).`);
  });
  if (want('HKG_SDC_08')) await shared('HKG_SDC_08', 'admin_A có quyền quản lý phòng → popup chọn sơ đồ có «Quản lý phòng họp»', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' })).then((b) => b && b.click()); await page.waitForTimeout(2500); await c.ev(page, 'popup-chon'); const mg = await page.locator('.seating-room-image-drawer button').filter({ hasText: 'Quản lý phòng họp' }).count(); await page.keyboard.press('Escape').catch(() => null);
    return V(mg > 0, `Nút «Quản lý phòng họp» trong popup chọn sơ đồ = ${mg > 0} (admin_A).`);
  });
  // nhóm có sơ đồ + đã xếp (không lưu)
  const withMapArranged = async () => { const sm = await openSeat(); if (!sm) return null; if (!(await chooseMap())) return null; await arrangeAll(); return true; };
  const withMap = async () => { const sm = await openSeat(); if (!sm) return null; if (!(await chooseMap())) return null; return true; };
  if (want('HKG_SDC_45')) await shared('HKG_SDC_45', 'Thêm 2 cá nhân → 2 avatar, thống kê 2/4', async (c) => {
    if (!(await withMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); for (const n of ['QA-AUTOTEST Thư ký', 'QA-AUTOTEST Thành viên']) { await (await cardOf(n)).locator('button').first().click({ timeout: 6000 }); await page.waitForTimeout(1200); }
    const s = await stats(); await c.ev(page, 'sau-them-2'); return V(/Đã xếp chỗ:\s*2\/4/.test(s.tot) && /Chưa xếp chỗ:\s*2\/4/.test(s.tot), `Thống kê «${s.tot}» (thêm Thư ký + Thành viên bằng nút «+» trên thẻ — UI thật, không có ô tick).`);
  });
  if (want('HKG_SDC_46')) await shared('HKG_SDC_46', 'Chọn tất cả → Thêm → 4 lên sơ đồ, danh sách chưa xếp trống', async (c) => {
    if (!(await withMapArranged())) return B('FEATURE', 'Không dựng được trạng thái.'); const s = await stats(); const sm = await seatModal(); const selAll = await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*\+?\s*Chọn tất cả\s*$/ })); await c.ev(page, 'sau-them-4');
    const unplaced = /Tất cả các thành phần tham gia đã được xếp chỗ|Không có dữ liệu/.test(s.t) || /Chưa xếp chỗ:\s*0\/4/.test(s.tot);
    return V(/Đã xếp chỗ:\s*4\/4/.test(s.tot) && unplaced, `Thống kê «${s.tot}»; nút «Chọn tất cả» còn hiện = ${!!selAll}${selAll ? ' · enabled=' + (await selAll.isEnabled()) : ''} (TC: ẩn).`);
  });
  const searchBox = async (i, q) => { const sm = await seatModal(); const all = sm.locator('input[placeholder="Tìm kiếm theo tên"]'); const inp = i === 1 ? all.last() : all.first(); // dò 13/10: khi đã xếp hết, ô của danh sách chưa xếp không còn hiển thị → danh sách đã xếp luôn là .last()
     await inp.fill(q); await inp.press('Enter'); await page.waitForTimeout(1800); };
  if (want('HKG_SDC_49')) await shared('HKG_SDC_49', 'Tìm tên đầy đủ «QA-AUTOTEST Thư ký» → chỉ thu_ky', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await searchBox(0, 'QA-AUTOTEST Thư ký'); await c.ev(page, 'ket-qua'); const t = (await (await seatModal()).innerText()).replace(/\s+/g, ' ');
    const h = ['Chủ trì', 'Thành viên', 'Hỗ trợ'].map((x) => t.includes('QA-AUTOTEST ' + x)); return V(t.includes('QA-AUTOTEST Thư ký') && !h.some(Boolean), `Thư ký hiện = ${t.includes('QA-AUTOTEST Thư ký')}; Chủ trì/Thành viên/Hỗ trợ hiện = ${h.join('/')}.`);
  });
  if (want('HKG_SDC_52')) await shared('HKG_SDC_52', 'Tìm tên không có → «Không có dữ liệu phù hợp»', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await searchBox(0, 'zzzkhongco'); await c.ev(page, 'ket-qua'); const t = (await (await seatModal()).innerText()).replace(/\s+/g, ' '); return V(/Không có dữ liệu phù hợp/.test(t), `Chữ hiện: ${/Không có dữ liệu phù hợp/.test(t) ? '«Không có dữ liệu phù hợp»' : '«' + t.slice(t.indexOf('Danh sách chưa xếp chỗ'), t.indexOf('Danh sách chưa xếp chỗ') + 200) + '»'}.`);
  });
  const roleSelect = async (i) => { const sm = await seatModal(); const all = sm.locator('input.e-dropdownbase[placeholder="Lọc theo vai trò"]'); const s = i === 1 ? all.last() : all.first(); const cur = (await s.getAttribute('placeholder').catch(() => '')) || ''; const val = await s.inputValue().catch(() => ''); await s.click({ timeout: 5000 }); await page.waitForTimeout(900); const opts = await page.locator('.e-popup-open .e-list-item').evaluateAll((e) => e.filter((x) => x.getClientRects().length).map((x) => x.innerText.replace(/\s+/g, ' ').trim())); return { cur: (val || cur).replace(/\s+/g, ' ').trim(), opts }; };
  const pickRole = async (re) => { const o = page.locator('.e-popup-open .e-list-item').filter({ hasText: re }).first(); if (await o.count()) { await o.click({ timeout: 5000 }); await page.waitForTimeout(800); await closeDd(); await page.waitForTimeout(700); return true; } return false; };
  if (want('HKG_SDC_57')) await shared('HKG_SDC_57', 'Lọc vai trò (chưa xếp): mặc định «Lọc tất cả», có mục thư ký', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const r = await roleSelect(0); await c.ev(page, 'danh-sach-vai-tro'); await closeDd();
    return V(/Lọc tất cả/.test(r.cur) && r.opts.some((o) => /Thư k[ýí]/.test(o)), `Giá trị mặc định «${r.cur}»; các mục: ${r.opts.join(' | ')}. (Spec SDCN-TD_105: Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ — chênh lệch ghi nhận, không kết luận bug.)`);
  });
  if (want('HKG_SDC_58')) await shared('HKG_SDC_58', 'Lọc «Chủ trì» → chỉ chu_tri', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await roleSelect(0); const ok = await pickRole(/^\s*Chủ trì\s*$/); await c.ev(page, 'loc-chu-tri'); const t = (await (await seatModal()).innerText()).replace(/\s+/g, ' ');
    return V(ok && t.includes('QA-AUTOTEST Chủ trì') && !t.includes('QA-AUTOTEST Thư ký') && !t.includes('QA-AUTOTEST Hỗ trợ'), `Chọn được «Chủ trì» = ${ok}; hiện Chủ trì = ${t.includes('QA-AUTOTEST Chủ trì')}, Thư ký = ${t.includes('QA-AUTOTEST Thư ký')}, Hỗ trợ = ${t.includes('QA-AUTOTEST Hỗ trợ')}.`);
  });
  // các case sau khi đã xếp 4 (không lưu)
  if (want('HKG_SDC_65')) await shared('HKG_SDC_65', 'Bỏ chọn 1 người đã xếp → avatar mất, về chưa xếp', async (c) => {
    if (!(await withMapArranged())) return B('FEATURE', 'Không dựng được trạng thái.'); const card = await cardOf('QA-AUTOTEST Thư ký'); await card.locator('button').first().click({ timeout: 6000 }); await page.waitForTimeout(1500); const s = await stats(); await c.ev(page, 'sau-bo-1');
    return V(/Đã xếp chỗ:\s*3\/4/.test(s.tot) && /Chưa xếp chỗ:\s*1\/4/.test(s.tot), `Thống kê «${s.tot}» (bỏ bằng nút «−» đỏ trên thẻ ở «Danh sách đã xếp chỗ» — UI thật không có ô tick + «Bỏ chọn khỏi sơ đồ phòng họp»).`);
  });
  if (want('HKG_SDC_66')) await shared('HKG_SDC_66', 'Bỏ chọn tất cả → mọi người về chưa xếp', async (c) => {
    if (!(await withMapArranged())) return B('FEATURE', 'Không dựng được trạng thái.'); const sm = await seatModal(); await W.visibleLast(sm.locator('button').filter({ hasText: /Bỏ chọn tất cả/ })).then((b) => b && b.click()); await page.waitForTimeout(1500); const s = await stats(); await c.ev(page, 'sau-bo-tat-ca'); return V(/Đã xếp chỗ:\s*0\/4/.test(s.tot), `Thống kê «${s.tot}».`);
  });
  if (want('HKG_SDC_67')) await shared('HKG_SDC_67', 'Icon X trên avatar → người đó về chưa xếp', async (c) => {
    if (!(await withMapArranged())) return B('FEATURE', 'Không dựng được trạng thái.'); const sm = await seatModal(); const x = await W.visibleLast((await cardOf('QA-AUTOTEST Thư ký')).locator('button')); if (!x) return B('TOOL', 'Không bắt được nút bỏ trên thẻ đã xếp.'); await c.ev(page, 'truoc-x'); await x.click({ timeout: 6000 }); await page.waitForTimeout(1500); const s = await stats(); await c.ev(page, 'sau-x'); return V(/Đã xếp chỗ:\s*3\/4/.test(s.tot), `Thống kê sau bấm X: «${s.tot}».`);
  });
  if (want('HKG_SDC_69')) await shared('HKG_SDC_69', 'Tìm tên không có trong danh sách đã xếp → «Không có dữ liệu phù hợp»', async (c) => {
    if (!(await withMapArranged())) return B('FEATURE', 'Không dựng được trạng thái.'); await searchBox(1, 'zzzkhongco'); await c.ev(page, 'ket-qua'); const t = (await (await seatModal()).innerText()).replace(/\s+/g, ' '); return V(/Không có dữ liệu phù hợp/.test(t), `Có «Không có dữ liệu phù hợp» = ${/Không có dữ liệu phù hợp/.test(t)}.`);
  });
  if (want('HKG_SDC_72')) await shared('HKG_SDC_72', 'Danh sách đã xếp: lọc vai trò mặc định «Lọc tất cả», có mục thư ký', async (c) => {
    if (!(await withMapArranged())) return B('FEATURE', 'Không dựng được trạng thái.'); const r = await roleSelect(1); await c.ev(page, 'vai-tro-da-xep'); await closeDd(); return V(/Lọc tất cả/.test(r.cur) && r.opts.some((o) => /Thư k[ýí]/.test(o)), `Mặc định «${r.cur}»; mục: ${r.opts.join(' | ')}.`);
  });
  if (want('HKG_SDC_73')) await shared('HKG_SDC_73', 'Danh sách đã xếp: lọc «Thư ký» → chỉ thu_ky', async (c) => {
    if (!(await withMapArranged())) return B('FEATURE', 'Không dựng được trạng thái.'); await roleSelect(1); const ok = await pickRole(/Thư k[ýí]/); await c.ev(page, 'loc-thu-ky'); const sm = await seatModal(); const t = (await sm.innerText()).replace(/\s+/g, ' '); const right = t.slice(t.indexOf('Danh sách đã xếp chỗ'));
    return V(ok && right.includes('QA-AUTOTEST Thư ký') && !right.includes('QA-AUTOTEST Chủ trì') && !right.includes('QA-AUTOTEST Hỗ trợ'), `Chọn được «Thư ký» = ${ok}; khu đã xếp: Thư ký = ${right.includes('QA-AUTOTEST Thư ký')}, Chủ trì = ${right.includes('QA-AUTOTEST Chủ trì')}, Hỗ trợ = ${right.includes('QA-AUTOTEST Hỗ trợ')}.`);
  });

  // ── nhóm CÓ lưu (phiên riêng)
  if (want('HKG_SDC_81')) await ownSess('HKG_SDC_81', 'Chọn sơ đồ, không xếp ai → Lưu → mở lại có sơ đồ, 0/4', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await closeSeat(true); const t1 = await W.toastPoll(page, 8); const t2 = await saveForm(); await closeForm();
    if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại form.'); await openSeat(); const s = await stats(); await c.ev(page, 'mo-lai'); return V(!s.none && /Đã xếp chỗ:\s*0\/4/.test(s.tot), `Toast Lưu popup «${t1}»; Lưu phiên «${t2}»; mở lại: «${s.tot}», còn chữ «Chưa có sơ đồ…» = ${s.none}.`);
  });
  if (want('HKG_SDC_85')) await ownSess('HKG_SDC_85', 'Xếp chỗ → Hủy popup → Lưu phiên → mở lại không có sơ đồ', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await arrangeAll(); const s0 = await stats(); await closeSeat(false); const t2 = await saveForm(); await closeForm();
    if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại.'); await openSeat(); const s = await stats(); await c.ev(page, 'mo-lai'); return V(s.none && /Đã xếp chỗ:\s*0\/4/.test(s.tot), `Trước Hủy: «${s0.tot}»; Lưu phiên «${t2}»; mở lại: «${s.tot}», «Chưa có sơ đồ…» = ${s.none}.`);
  });
  if (want('HKG_SDC_88')) await ownSess('HKG_SDC_88', 'Xếp chỗ → Lưu popup → Đóng form (không Lưu phiên) → mở lại không có sơ đồ', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await arrangeAll(); await closeSeat(true); const t1 = await W.toastPoll(page, 8); const ask = await closeForm();
    if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại.'); await openSeat(); const s = await stats(); await c.ev(page, 'mo-lai'); return V(s.none && /Đã xếp chỗ:\s*0\/4/.test(s.tot), `Toast Lưu popup «${t1}»; hộp khi Đóng form «${ask}»; mở lại: «${s.tot}», «Chưa có sơ đồ…» = ${s.none}.`);
  });
  if (want('HKG_SDC_92')) await ownSess('HKG_SDC_92', 'Bỏ 1 người bằng X → Lưu → mở lại người đó ở chưa xếp', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await arrangeAll(); const card = await cardOf('QA-AUTOTEST Hỗ trợ'); await card.locator('button').first().click({ timeout: 6000 }); await page.waitForTimeout(1200); const s0 = await stats(); await closeSeat(true); await W.toastPoll(page, 8); const t2 = await saveForm(); await closeForm();
    if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại.'); await openSeat(); const s = await stats(); await c.ev(page, 'mo-lai'); return V(/Đã xếp chỗ:\s*3\/4/.test(s0.tot) && /Đã xếp chỗ:\s*3\/4/.test(s.tot) && /Chưa xếp chỗ:\s*1\/4/.test(s.tot), `Trước Lưu: «${s0.tot}»; Lưu phiên «${t2}»; mở lại: «${s.tot}».`);
  });
  if (want('HKG_SDC_122')) await R.run('HKG_SDC_122', 'Hai phiên cùng phòng: sơ đồ phiên A không ghi sang phiên B', 'P1', async (c) => {
    if (!rSv.id) return B('FEATURE', 'Không có phòng nền.'); const A = await seed('SDC_122A', rSv, 9); let Bm; let out;
    try { Bm = await seed('SDC_122B', rSv, 14); } catch (e) { await killMeeting(A).catch(() => null); return B('FEATURE', 'Không dựng được phiên B cùng phòng: ' + String(e.message).slice(0, 160) + ' (TC: báo trùng lịch → chép nguyên văn, Blocked).'); }
    try { if (!(await openEdit(A))) return B('FEATURE', 'Không mở A.'); await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn sơ đồ ở A.'); await arrangeAll(); await closeSeat(true); await W.toastPoll(page, 8); await saveForm(); await closeForm();
      if (!(await openEdit(Bm))) return B('FEATURE', 'Không mở B.'); await openSeat(); const sB = await stats(); await c.ev(page, 'phien-B'); await closeSeat(false); await closeForm();
      await openEdit(A); await openSeat(); const sA = await stats(); await c.ev(page, 'phien-A'); await closeSeat(false); await closeForm();
      out = V(/Đã xếp chỗ:\s*4\/4/.test(sA.tot) && sB.none && /Đã xếp chỗ:\s*0\/4/.test(sB.tot), `Phiên A: «${sA.tot}»; phiên B: «${sB.tot}», «Chưa có sơ đồ…» = ${sB.none}.`);
    } finally { await closeSeat(false).catch(() => null); await closeForm().catch(() => null); const a = await killMeeting(A).catch((e) => 'ERR ' + e.message); const b = await killMeeting(Bm).catch((e) => 'ERR ' + e.message); c.cleanup = `A ${a} · B ${b}`; }
    return out;
  });

  // ── NOT-RUN (có lý do, không bịa)
  const nr = (ids2, cause, why) => ids2.forEach((k) => want('HKG_' + k) && R.results.push({ id: 'HKG_' + k, title: '', priority: 'P1', status: 'NOT-RUN', cause, actual: why, evidence: [] }));
  nr(['SDC_09', 'SDC_26', 'SDC_27', 'SDC_90'], 'SPEC', 'Kỳ vọng còn [PENDING Q-HKG] — K-01, chưa chấm; chưa thao tác UI.');
  nr(['SDC_12', 'SDC_117'], 'GATE', '[security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.');
  nr(['SDC_91'], 'ACCOUNT', 'Cần tài khoản `nguoi_duyet_tl` (Q-HKG-01 chưa cấp) — không bịa tài khoản.');
  nr(['SDC_02', 'SDC_03', 'SDC_04', 'SDC_106', 'SDC_107', 'SDC_108', 'SDC_102'], 'TOOL', 'Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).');
  nr(['SDC_07'], 'TOOL', 'Chưa chạy trong lượt này (thanh_vien không có lối vào form phiên): cần login thanh_vien kiểm /admin/meetings — làm ở lượt kế.');
  nr(['SDC_29', 'SDC_93', 'SDC_98', 'SDC_104'], 'TOOL', 'Chưa dựng runner: cần sửa phòng thêm ảnh JPG / đổi sang ảnh khác / «Đồng bộ từ phiên họp» ở ND / Sao chép phiên — control chưa khảo sát.');

  // ── dọn cuối lượt: phiên nền + phòng nền (đúng tên đã tạo)
  const fin = [];
  for (const m of [sUI, sNo]) if (m) fin.push(await killMeeting(m).catch((e) => 'CLEANUP_FAILED ' + e.message));
  await page.waitForTimeout(3000);
  for (const n of rooms) { let last = ''; for (let i = 0; i < 4; i++) { last = await deleteRoom(n).catch((e) => String(e.message)); if (/còn 0 dòng/.test(last)) break; await page.waitForTimeout(20000); } fin.push(`phòng ${n}: ${last}`); }
  R.cleanups.push(fin.join(' · ')); for (const r of R.results) if (/dọn cuối lượt/.test(r.cleanup || '')) r.cleanup += ' → ' + (fin.some((x) => /CLEANUP_FAILED|không xóa|còn [1-9]/.test(x)) ? 'CÓ MỤC CHƯA SẠCH (xem Dọn chung)' : 'đã dọn sạch cuối lượt');
  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH'; R.write('- Dọn chung: ' + fin.join(' · ')); await browser.close(); console.log('Dọn:', fin.join(' · ')); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
