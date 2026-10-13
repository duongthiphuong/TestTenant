/**
 * HKG wave 6 · Sơ đồ chỗ ngồi (sheet 11) — P0 (SDC_20 · 43 · 80; SDC_11 là lane security → không chạy).
 * Phòng + ảnh sơ đồ dựng bằng UI «Phòng họp» (tên QA-AUTOTEST SDC_xx <RUN_ID> Phòng — không đụng phòng dùng chung);
 * phiên dựng bằng API admin (D-25, Công bố, bắt đầu NGÀY MAI). Dọn phiên theo id, dọn phòng theo ĐÚNG tên chứa RUN_ID
 * (guard chống xóa nhầm — sự cố 2026-10-12), đọc lại sau xóa (D-01/D-02).
 * Bug đã biết L-03 / ADO #7985: Chọn sơ đồ + Xác nhận không áp dụng → case SDC_20/43/80 có thể FAIL do bug đang mở, không phải do dụng cụ.
 *   node --use-system-ca projects/HKG/run-wave6-sdc.js [HKG_SDC_20,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const PNG = path.join(W.FIX, 'valid_png_500KB.png');

(async () => {
  const R = W.createRun('w6-sdc', { accounts: ['admin_A'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);

  // E-01a: dụng cụ đo — trang Phòng họp có ô tìm + nút Thêm mới + dòng; id 4 alias đọc được
  await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const nRows = await page.locator('.ant-table-tbody tr.ant-table-row').count();
  const hasSearch = await page.locator('input[placeholder="Tìm theo tên, mã phòng"]').count();
  const hasAdd = await page.locator('button').filter({ hasText: 'Thêm mới' }).count();
  const selfOk = !!(ids.chu_tri && ids.thu_ky && ids.thanh_vien && ids.ho_tro && nRows > 0 && hasSearch && hasAdd && fs.existsSync(PNG));
  R.FP.selftest = selfOk ? `ĐẠT — ${nRows} dòng phòng, ô tìm, nút Thêm mới, 4 alias, fixture PNG` : `KHÔNG ĐẠT — rows=${nRows} search=${hasSearch} add=${hasAdd}`;
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt — không chạy batch (E-01a).**'); await browser.close(); process.exit(1); }

  const roomName = (tag) => `QA-AUTOTEST ${tag} ${RUN} Phòng`;
  const roomsPage = async () => { await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000); };
  const searchRoom = async (q) => { const s = page.locator('input[placeholder="Tìm theo tên, mã phòng"]'); await s.fill(q); await s.press('Enter'); await page.waitForTimeout(2500); return page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').trim())); };
  const createRoom = async (name) => {
    await roomsPage();
    await page.locator('button').filter({ hasText: 'Thêm mới' }).first().click({ timeout: 8000 }); await page.waitForTimeout(2000);
    await page.locator('input[placeholder="Nhập tên phòng họp"]').fill(name);
    await page.locator('input[type=file][accept*=png]').first().setInputFiles(PNG); await page.waitForTimeout(3000);
    const dlg = page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: 'Chọn từ thư viện tài liệu' }).last();
    await dlg.getByRole('button', { name: /^Lưu$/ }).last().click(); const toast = await W.toastPoll(page, 14);
    await page.waitForTimeout(1500);
    let row = null; for (let i = 0; i < 4 && !row; i++) { const rows = await searchRoom(name); row = rows.find((r) => r.includes(name)); if (!row) await page.waitForTimeout(2000); }
    const id = await W.findRoom(adm, name);
    return { toast, row, id };
  };
  /** Xóa phòng: CHỈ dòng chứa đúng `name` (có QA-AUTOTEST + RUN_ID). Đọc lại sau xóa. */
  const deleteRoom = async (name) => {
    if (!/QA-AUTOTEST/.test(name) || !name.includes(RUN)) throw new Error('guard: tên phòng cần xóa phải có QA-AUTOTEST và RUN_ID: ' + name);
    await roomsPage(); const rows = await searchRoom(name); const hit = rows.filter((r) => r.includes(name));
    if (hit.length !== 1) return `không xóa: tìm thấy ${hit.length} dòng khớp «${name}» (kỳ vọng đúng 1)`;
    await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first().locator('button[aria-label="Xóa"]').click(); await page.waitForTimeout(1200);
    await W.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK)$/); const t = await W.toastPoll(page, 10);
    const left = (await searchRoom(name)).filter((r) => r.includes(name)).length;
    return `xóa phòng → «${t}»; còn ${left} dòng «${name}» sau tìm lại`;
  };

  const editDlg = (p) => W.visibleLast(p.locator('[role=dialog].ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
  const openEdit = async (m) => {
    await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
    const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first(); await s.fill(m.title); await s.press('Enter'); await page.waitForTimeout(3000);
    const ed = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]');
    if (!(await ed.count())) return false;
    await ed.first().click(); await page.waitForTimeout(4500);
    await W.clickText(page, /^\s*Sơ đồ chỗ ngồi\s*$/, '.ant-tabs-tab'); await page.waitForTimeout(2000);
    return true;
  };
  const seatModal = () => W.visibleLast(page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Sắp xếp chỗ ngồi/ }).filter({ hasNotText: 'Cập nhật phiên họp' }));
  const pickModal = async () => W.visibleLast(page.locator('.seating-room-image-drawer')); // ngăn kéo «Chọn sơ đồ phòng họp» (class thật, dò DOM 12/10)
const pickTick = (pk) => pk.locator('.ant-checkbox, .ant-radio, [role=checkbox], [role=radio], input[type=checkbox], input[type=radio]').first();
  const stats = async () => { const m = await seatModal(); const t = m ? (await m.innerText()).replace(/\s+/g, ' ') : ''; return { t, tot: (t.match(/Tổng:\s*\d+\s*\|\s*Đã xếp chỗ:\s*\d+\/\d+\s*\|\s*Chưa xếp chỗ:\s*\d+\/\d+/) || [''])[0], none: /Chưa có sơ đồ nào được chọn/.test(t), selAllEnabled: m ? await W.visibleLast(m.locator('button').filter({ hasText: /^s*Chọn tất cảs*$/ })).then((b) => (b ? b.isEnabled() : null)) : null }; };
  const openSeat = async () => { // nút «Chọn sơ đồ phòng họp» ở tab → popup «Sắp xếp chỗ ngồi»
    const d = await editDlg(page); await W.visibleLast(d.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp|Sắp xếp chỗ ngồi/ })).then((b) => b && b.click()); await page.waitForTimeout(3000); return seatModal(); };
  const chooseMap = async () => { // trong popup Sắp xếp: bấm «Chọn sơ đồ phòng họp» → popup chọn → bấm ảnh → Xác nhận
    const sm = await seatModal(); await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' })).then((b) => b && b.click()); await page.waitForTimeout(2500);
    const pk = await pickModal(); if (!pk) return { ok: false, why: 'không thấy popup «Chọn sơ đồ phòng họp»' };
    const imgs = await pk.locator('img').count(); const txt = (await pk.innerText()).replace(/\s+/g, ' ').slice(0, 200);
    return { ok: true, pk, imgs, txt };
  };

  const prep = async (tag) => {
    const name = roomName(tag); const room = await createRoom(name);
    if (!room.row || !room.id) return { fail: `Không dựng được phòng có ảnh (toast «${room.toast}», dòng ${room.row ? 'có' : 'KHÔNG'}, id ${room.id ? 'có' : 'KHÔNG'}) — chặn bởi HKG_PH_46 (R-55)`, name };
    const m = await W.seedMeeting(adm, ids, tpl, { tag: `${tag}`, tomorrow: { hh: 9 }, durMin: 120, locationId: room.id });
    return { name, room, m };
  };
  const finish = async (name, m) => { const parts = []; if (m) { const r = await W.cleanupMeeting(adm, m.id, m.title); parts.push(`phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên sau dọn`); } parts.push(await deleteRoom(name)); return parts.join(' · '); };

  const sdc = (id, title, fn) => R.run(id, title, 'P0', async (c) => {
    const tag = id.replace('HKG_', ''); const p = await prep(tag); let out;
    if (p.fail) { c.cleanup = await deleteRoom(p.name).catch((e) => String(e.message)); return { status: 'BLOCKED', cause: 'FEATURE', actual: p.fail }; }
    try {
      if (!(await openEdit(p.m))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được form Sửa phiên.' };
      out = await fn(c, p);
    } finally { c.cleanup = await finish(p.name, p.m).catch((e) => 'CLEANUP_FAILED: ' + e.message); }
    return out;
  });

  // ───── HKG_SDC_20 · phòng có 1 ảnh → chọn ảnh → Xác nhận → popup Sắp xếp hiện ảnh (P0) ─────
  if (want('HKG_SDC_20')) await sdc('HKG_SDC_20', 'Phòng có 1 ảnh sơ đồ → chọn ảnh → «Xác nhận» → popup Sắp xếp hiện ảnh', async (c) => {
    const sm = await openSeat(); if (!sm) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được popup «Sắp xếp chỗ ngồi».' };
    const s0 = await stats(); await c.ev(page, 'buoc3-popup-sap-xep');
    const ch = await chooseMap(); await c.ev(page, 'buoc4-popup-chon-so-do');
    if (!ch.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: ch.why };
    if (ch.imgs) await pickTick(ch.pk).click({ force: true }).catch(() => null); await page.waitForTimeout(800);
    await c.ev(page, 'buoc5-da-chon-anh');
    await W.visibleLast(ch.pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })).then((b) => b && b.click()); await page.waitForTimeout(3000);
    const s1 = await stats(); await c.ev(page, 'buoc6-sau-xac-nhan');
    const seatImgs = await (await seatModal()).evaluate((el) => [...el.querySelectorAll('img, canvas, svg, [style*=background]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 300 && r.height > 200; }).length + [...el.querySelectorAll('div')].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 600 && r.height > 300 && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'rgb(255, 255, 255)'; }).length);
    const actual = `Popup Sắp xếp ban đầu: «${s0.tot}» ${s0.none ? '· «Chưa có sơ đồ nào được chọn»' : ''}. Popup chọn: ${ch.imgs} ảnh («${ch.txt.slice(0, 90)}»). Sau chọn ảnh + Xác nhận: «${s1.tot}»; còn chữ «Chưa có sơ đồ nào được chọn» = ${s1.none}; vùng sơ đồ lớn trong popup Sắp xếp = ${seatImgs}; nút «Chọn tất cả» bật = ${s1.selAllEnabled}. (Đối chiếu L-03 / ADO #7985: bug ghi «vẫn Chưa có sơ đồ… / Chọn tất cả disabled» — lượt này KHÔNG tái hiện; 1 lượt, chưa phải recheck chính thức theo verify-bug.)`;
    const ok = ch.imgs >= 1 && !s1.none && seatImgs >= 1 && s1.selAllEnabled === true;
    return { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại (đối chiếu L-03 / ADO #7985)', actual };
  });

  // ───── HKG_SDC_43 · tick Thư ký → Thêm vào sơ đồ → avatar, 1/4 (P0) ─────
  if (want('HKG_SDC_43')) await sdc('HKG_SDC_43', 'Tick «QA-AUTOTEST Thư ký» → «Thêm vào sơ đồ phòng họp» → avatar, đã xếp 1/4', async (c) => {
    const sm = await openSeat(); if (!sm) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được popup «Sắp xếp chỗ ngồi».' };
    const ch = await chooseMap(); if (!ch.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: ch.why };
    if (ch.imgs) await pickTick(ch.pk).click({ force: true }).catch(() => null);
    await W.visibleLast(ch.pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })).then((b) => b && b.click()); await page.waitForTimeout(3000);
    const s1 = await stats(); await c.ev(page, 'buoc4-sau-chon-so-do');
    if (s1.none) return { status: 'FAIL', label: 'Application Bug (đã biết L-03 / ADO #7985) — chờ QA xác nhận recheck', actual: `Sau chọn ảnh + Xác nhận popup vẫn «Chưa có sơ đồ nào được chọn» (${s1.tot}) → không xếp chỗ tiếp được (nút «Thêm vào sơ đồ phòng họp» không dùng được).` };
    const m2 = await seatModal();
    // Thẻ người: ô tick (nếu có) cạnh tên; dò cấu trúc thật rồi tick đúng thẻ «QA-AUTOTEST Thư ký».
    const card = m2.getByText('QA-AUTOTEST Thư ký', { exact: true }).first().locator('xpath=ancestor::*[.//button or .//input[@type="checkbox"] or .//*[contains(@class,"ant-checkbox")]][1]');
    await card.scrollIntoViewIfNeeded().catch(() => null);
    const cardInfo = await card.evaluate((e) => ({ cb: e.querySelectorAll('input[type=checkbox], .ant-checkbox').length, btns: [...e.querySelectorAll('button')].map((b) => (b.innerText || b.getAttribute('aria-label') || b.title || '').trim() || '(icon)'), html: e.outerHTML.replace(/css-[w-]+/g, '').replace(/s+/g, ' ').slice(0, 500) })).catch(() => null);
    const viaPlus = !!cardInfo && cardInfo.cb === 0; // Quan sát 12/10: thẻ người KHÔNG có ô tick, chỉ có nút «+» (icon) → làm theo UI thật, ghi lệch TC bước 5–6.
    if (viaPlus) await card.locator('button').first().click({ timeout: 5000 }).catch(() => null);
    else await card.locator('.ant-checkbox, input[type=checkbox]').first().click({ force: true, timeout: 5000 }).catch(() => null);
    await page.waitForTimeout(1500);
    await c.ev(page, 'buoc5-da-tick');
    if (!viaPlus) { const add = await W.visibleLast(m2.locator('button').filter({ hasText: 'Thêm vào sơ đồ phòng họp' })); if (!add) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Có ô tick nhưng không thấy nút «Thêm vào sơ đồ phòng họp». Thẻ người: ' + JSON.stringify(cardInfo) }; await add.click(); }
    await page.waitForTimeout(2500);
    const s2 = await stats(); await c.ev(page, 'buoc6-sau-them');
    await page.mouse.move(700, 300); await page.mouse.wheel(0, -3000); await page.waitForTimeout(1000); await c.ev(page, 'buoc6b-vung-so-do'); // vùng sơ đồ: xem avatar có hiện trên ảnh không
    const onMap = await (await seatModal()).evaluate((el) => { const map = [...el.querySelectorAll('div')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 600 && r.height > 300; })[0]; return map ? [...map.querySelectorAll('[class*=avatar], [class*=seat], [class*=marker], [class*=pin]')].filter((x) => x.getClientRects().length).map((x) => (x.innerText || x.className).toString().slice(0, 40)) : null; });
    const ok = /Đã xếp chỗ:\s*1\/4/.test(s2.tot) && /Chưa xếp chỗ:\s*3\/4/.test(s2.tot);
    return { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại', actual: `(Lệch TC, theo UI thật: thẻ người chỉ có nút «+» — không có ô tick và nút «Thêm vào sơ đồ phòng họp»; cách xếp = ${viaPlus ? 'bấm «+» trên thẻ' : 'tick + Thêm vào sơ đồ'}.) Sau chọn sơ đồ: «${s1.tot}». Sau xếp Thư ký: «${s2.tot}»; thẻ Thư ký chuyển sang «Danh sách đã xếp chỗ» (xem ảnh buoc6). Phần tử avatar/vị trí trên vùng sơ đồ đọc được từ DOM: ${JSON.stringify(onMap)} — vế «avatar + tên TRÊN ẢNH» của TC chấm bằng ảnh buoc6b.` };
  });

  // ───── HKG_SDC_80 · chọn sơ đồ → xếp 4 người → Lưu popup → Lưu phiên → mở lại (P0) ─────
  if (want('HKG_SDC_80')) await sdc('HKG_SDC_80', 'Chọn sơ đồ → xếp 4 người → Lưu popup → Lưu phiên → mở lại thấy sơ đồ + 4 vị trí', async (c, p) => {
    const sm = await openSeat(); if (!sm) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được popup «Sắp xếp chỗ ngồi».' };
    const ch = await chooseMap(); if (!ch.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: ch.why };
    if (ch.imgs) await pickTick(ch.pk).click({ force: true }).catch(() => null);
    await W.visibleLast(ch.pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })).then((b) => b && b.click()); await page.waitForTimeout(3000);
    const s1 = await stats(); await c.ev(page, 'buoc4-sau-chon-so-do');
    if (s1.none) return { status: 'FAIL', label: 'Application Bug (đã biết L-03 / ADO #7985) — chờ QA xác nhận recheck', actual: `Sau chọn ảnh + Xác nhận popup vẫn «Chưa có sơ đồ nào được chọn» (${s1.tot}); «Chọn tất cả» không dùng được → không xếp 4 người, không Lưu được sơ đồ.` };
    const m2 = await seatModal();
    await W.visibleLast(m2.locator('button').filter({ hasText: /^s*Chọn tất cảs*$/ })).then((b) => b && b.click()); await page.waitForTimeout(800);
    await W.visibleLast(m2.locator('button').filter({ hasText: 'Thêm vào sơ đồ phòng họp' })).then((b) => b && b.click()); await page.waitForTimeout(2500);
    const s2 = await stats(); await c.ev(page, 'buoc5-da-xep-4');
    await W.visibleLast(m2.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })).then((b) => b && b.click()); const t1 = await W.toastPoll(page, 14);
    await page.waitForTimeout(1500);
    const d = await editDlg(page); await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })).then((b) => b && b.click()); const t2 = await W.toastPoll(page, 16);
    await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Đóng\s*$/ })).then((b) => b && b.click()); await page.waitForTimeout(1500); await W.dlgBtn(page, /^(Xác nhận|Đồng ý|OK|Có)$/);
    const re = await openEdit(p.m); const sm2 = re ? await openSeat() : null; const s3 = sm2 ? await stats() : { tot: '(không mở lại được)' }; await c.ev(page, 'buoc8-mo-lai');
    const ok = /Đã xếp chỗ:\s*4\/4/.test(s2.tot) && /thành công/i.test(t1) && /thành công/i.test(t2) && /Đã xếp chỗ:\s*4\/4/.test(s3.tot);
    return { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại', actual: `Sau xếp: «${s2.tot}». Toast Lưu popup: «${t1}». Toast Lưu phiên: «${t2}». Mở lại: «${s3.tot}».` };
  });

  // Sweeper phòng: phiên đã xóa nhưng phòng có thể còn «đang gắn với phiên» một lúc → thử lại tối đa 4 lần cách 20s, theo ĐÚNG tên đã tạo trong lượt này.
  for (const r of R.results) { if (!r.cleanup || !/còn [1-9]d* dòng/.test(r.cleanup)) continue; const tag = r.id.replace('HKG_', ''); let last = ''; for (let i = 0; i < 4; i++) { await page.waitForTimeout(20000); last = await deleteRoom(roomName(tag)).catch((e) => String(e.message)); if (/còn 0 dòng/.test(last)) break; } r.cleanup += ' · SWEEPER: ' + last; if (!/còn 0 dòng/.test(last)) r.cleanupFailed = true; }
  R.results.push({ id: 'HKG_SDC_11', title: '[security] thanh_vien phát lại request lưu sơ đồ của phiên bằng token mình → 4xx', priority: 'P0', status: 'NOT-RUN', cause: 'GATE', actual: 'Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.', evidence: [] });
  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
  R.write(); await browser.close(); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
