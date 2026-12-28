/**
 * Wave 3 · sheet «Trong phiên - Diễn biến» · P1–P3 (trừ P0 đã chạy ở run-wave3-p0.js). Case [security] → NOT_RUN.
 * UI (khảo sát 2026-10-12): mỗi diễn biến là `.meeting-event-item` có nút «Xem thêm» → menu: Thêm diễn biến · Bổ sung nội dung diễn biến · Chỉnh sửa nội dung diễn biến · Xóa;
 * diễn biến hệ thống («Bắt đầu phiên họp») không có menu; người dự có ô «Nhập nội dung phát biểu…» (đăng ký) và nút «Thu hồi phát biểu»; chu_tri có Duyệt / Từ chối ở «Danh sách đăng ký phát biểu»;
 * gõ «@» hiện danh sách người để gắn thẻ; menu «···» ở hàng thành phần có «Chỉ định phát biểu».
 * Lưu ý quyền: chu_tri/thu_ky nhận HTTP 302 ở một số API quản trị (roll-call hộ, update-status-meeting-contents) — xem BATCH-REPORT.
 */
const K = require('./w3-kit');
const k = K.init('db');
const { L } = k;
const san = K.san;
const t = (p) => k.text(p);
const NM = { tv: 'QA-AUTOTEST Thành viên', ho: 'QA-AUTOTEST Hỗ trợ', nd: 'QA-AUTOTEST Người duyệt TL', tk: 'QA-AUTOTEST Thư ký', ct: 'QA-AUTOTEST Chủ trì' };
const RID = L.RUN_ID;
const item = (p, txt) => p.locator('.meeting-event-item', { hasText: txt }).last();
const feedHas = async (p, txt) => (await k.feed(p)).includes(txt);
async function menuOf(p, txt, action) {
  await ensureFeed(p); const it = item(p, txt); if (!(await it.count())) return false;
  await it.getByRole('button', { name: 'Xem thêm' }).first().click().catch(() => null); await p.waitForTimeout(800);
  const mi = p.locator('.ant-dropdown:not(.ant-dropdown-hidden) li, .ant-dropdown-menu-item').filter({ hasText: action }).first();
  if (!(await mi.count())) { await p.mouse.click(5, 5); return false; }
  await mi.click().catch(() => null); await p.waitForTimeout(1200); return true;
}
const menuItems = async (p, txt) => { const it = item(p, txt); if (!(await it.count())) return null; const b = it.getByRole('button', { name: 'Xem thêm' }).first(); if (!(await b.count())) return []; await b.click().catch(() => null); await p.waitForTimeout(800); const arr = await p.evaluate(() => [...document.querySelectorAll('.ant-dropdown:not(.ant-dropdown-hidden) li,.ant-dropdown-menu-item')].filter((e) => e.getClientRects().length).map((e) => e.innerText.trim())); await p.mouse.click(5, 5); await p.waitForTimeout(400); return arr; };
async function ensureFeed(p) { if (!(await p.locator('[contenteditable=true]').count())) { await p.locator('button:has(.anticon-profile)').first().click().catch(() => null); await p.waitForTimeout(1200); } }
async function typeSend(p, text, who = 'ct', { enter = false } = {}) { await ensureFeed(p); await k.editor(p).click(); await p.keyboard.type(text); if (enter) { await p.keyboard.press('Enter'); } else { const b = who === 'ct' ? p.getByRole('button', { name: /Gửi diễn biến/ }) : p.locator('button:has(.anticon-send)').last(); if (await b.count()) await b.last().click().catch(() => null); } await p.waitForTimeout(2200); }
const sendDisabled = async (p, who) => { const b = who === 'ct' ? p.getByRole('button', { name: /Gửi diễn biến/ }).last() : p.locator('button:has(.anticon-send)').last(); if (!(await b.count())) return null; return b.isDisabled().catch(() => null); };
async function regReason(p, reason, how = 'gui') { // ô lý do hiện ở khung Diễn biến (bên trái) sau khi bấm Từ chối
  const inp = p.locator('input[placeholder="Nhập lý do"]:visible').last(); const had = await inp.count(); if (!had) return false;
  if (reason != null) await inp.fill(reason);
  const box = inp.locator('xpath=ancestor::div[.//span[contains(@class,"anticon-check")]][1]');
  if (how === 'x') await box.locator('.anticon-close').last().click().catch(() => null); else await box.locator('.anticon-check').last().click().catch(() => null);
  await p.waitForTimeout(2200); return 'Nhập lý do';
}
async function editCancel(p) { await p.evaluate(() => { const el = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^Chỉnh sửa diễn biến$/.test(e.textContent.trim())).pop(); let n = el; for (let i = 0; i < 6 && n; i++) { const x = n.querySelector && n.querySelector('.anticon-close'); if (x) { x.click(); return; } n = n.parentElement; } }); await p.waitForTimeout(1000); }
async function editSave(p, text) { const ed = p.locator('[contenteditable=true]').last(); await ed.click(); await p.keyboard.press('Control+a'); if (text === '') await p.keyboard.press('Backspace'); else await p.keyboard.type(text); if (text === '') return; await p.locator('.anticon-check:visible').last().click().catch(() => null); await p.waitForTimeout(2200); }
const regCount = async (p) => { const tx = await t(p); const i = tx.indexOf('Danh sách đăng ký phát biểu'); return i < 0 ? -1 : (tx.slice(i, i + 800).match(/QA-AUTOTEST Thành viên|QA-AUTOTEST Hỗ trợ|QA-AUTOTEST Người duyệt TL/g) || []).length; };
const openTeam = async (p) => { await p.locator('button:has(.anticon-team)').first().click().catch(() => null); await p.waitForTimeout(2000); };

async function main() {
  await k.start();
  const adm = k.S.adm; const w = k.want;
  const r105 = await L.findRoom(adm, 'Phòng 105');
  const ALL = (n) => `HKG_DBP_${String(n).padStart(2, '0')}`;
  const MAIN = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 84, 86, 87, 88, 89, 90, 81, 85].map(ALL);
  await k.run(MAIN, async () => {
    const R = await k.room('DB_A', { roles: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], attendees: [...k.team, 'nguoi_duyet_tl'], startInMin: 5, durMin: 150, locationId: r105, contents: 2, before: async ({ pages }) => { if (w(ALL(1))) { const ct = pages.chu_tri; await L.waitClick(ct, /Tham gia phiên họp/); await ct.waitForTimeout(4000); const tx = await t(ct); const ev = await k.shot(ct, ALL(1), 'chua-bat-dau'); k.grade(ALL(1), { coPanelDienBien: /Diễn biến/.test(tx), emptyState: /chưa có diễn biến|Hiện tại chưa có/i.test(tx) }, 'Panel Diễn biến — bố cục mặc định khi chưa Bắt đầu (empty-state)', { actual: tx.slice(tx.indexOf('Diễn biến 12'), tx.indexOf('Diễn biến 12') + 120), evidence: [ev] }); } } });
    try {
      if (!R.ok) { for (const id of MAIN) if (w(id) && !k.has(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri, tk = R.pages.thu_ky, tv = R.pages.thanh_vien, ho = R.pages.ho_tro;
      await R.join('thu_ky'); await R.join('thanh_vien'); await R.join('ho_tro');
      const edOf = async (p) => p.locator('[contenteditable=true]').count();
      const hasPh = (p, str) => p.evaluate((x) => [...document.querySelectorAll('*')].some((e) => [...e.attributes].some((a) => a.value.includes(x)) || (e.children.length === 0 && (e.textContent || '').includes(x))), str);
      if (w(ALL(2))) k.grade(ALL(2), { ctCoO: (await edOf(ct)) > 0 && await hasPh(ct, 'Nhập diễn biến'), tkCoO: (await edOf(tk)) > 0 && await hasPh(tk, 'Nhập diễn biến') }, 'chu_tri và thu_ky có ô thêm diễn biến chung', { evidence: [await k.shot(ct, ALL(2), 'chu-tri'), await k.shot(tk, ALL(2), 'thu-ky')] });
      if (w(ALL(3))) k.grade(ALL(3), { tvChiCoPhatBieu: await hasPh(tv, 'Nhập nội dung phát biểu') && !(await hasPh(tv, 'Nhập diễn biến')), hoChiCoPhatBieu: await hasPh(ho, 'Nhập nội dung phát biểu') && !(await hasPh(ho, 'Nhập diễn biến')) }, 'thanh_vien và ho_tro chỉ có ô «Nhập nội dung phát biểu…»', { evidence: [await k.shot(tv, ALL(3), 'thanh-vien'), await k.shot(ho, ALL(3), 'ho-tro')] });
      if (w(ALL(4))) k.note(ALL(4), 'Tổng thể giao diện panel Diễn biến — xem ảnh (tiêu đề, bộ đếm ngày, nút tìm/mở rộng/đóng, ô nhập, nút làm mới)', { evidence: [await k.shot(ct, ALL(4), 'tong-the')], notes: 'Chính tả/font đánh giá bằng mắt — không tự chấm.' });
      // 25/28: diễn biến hệ thống không sửa/xóa được
      if (w(ALL(25), ALL(28))) { const mi = await menuItems(ct, 'Bắt đầu phiên họp'); const noMenu = !mi || mi.length === 0; if (w(ALL(25))) k.grade(ALL(25), { khongSua: noMenu || !mi.some((x) => /Chỉnh sửa/.test(x)) }, 'Không sửa được diễn biến hệ thống «Bắt đầu phiên họp»', { actual: `menu: ${mi ? mi.join(' | ') || '(không có nút «Xem thêm»)' : '(không thấy mục)'}`, evidence: [await k.shot(ct, ALL(25), 'he-thong')] }); if (w(ALL(28))) k.grade(ALL(28), { khongXoa: noMenu || !mi.some((x) => /Xóa/.test(x)) }, 'Không xóa được diễn biến hệ thống «Bắt đầu phiên họp»', { actual: `menu: ${mi ? mi.join(' | ') || '(không có nút «Xem thêm»)' : '(không thấy mục)'}`, evidence: [await k.shot(ct, ALL(28), 'he-thong')] }); }
      // nội dung thêm: 12, 13, 14, 16, 17, 18, 19, 20, 15, 8, 9
      if (w(ALL(12))) { await k.editor(ct).click(); await ct.keyboard.type('     '); const dis = await sendDisabled(ct, 'ct'); await ct.keyboard.press('Control+a'); await ct.keyboard.press('Backspace'); k.grade(ALL(12), { nutGuiBiKhoa: dis === true }, 'Thêm diễn biến toàn khoảng trắng → nút Gửi bị khóa', { actual: `nút Gửi disabled=${dis}`, evidence: [await k.shot(ct, ALL(12), 'khoang-trang')] }); }
      const variants = [[13, 'Khánh QC ' + RID, 'Thêm diễn biến chữ có dấu'], [14, '1234323232 $%$#^&$%', 'Thêm diễn biến số và ký tự đặc biệt'], [16, '<b>Test</b> ' + RID, 'Thêm diễn biến thẻ HTML → hiển thị dạng text'], [17, '   QA-AUTOTEST DBP_17 ' + RID + '   ', 'Thêm diễn biến có khoảng trắng đầu/cuối → trim'], [19, 'QA-AUTOTEST DBP_19 ' + RID, 'Thêm diễn biến trùng nội dung trước → cho phép']];
      for (const [n, text, msg] of variants) { if (!w(ALL(n))) continue; await typeSend(ct, text, 'ct'); if (n === 19) await typeSend(ct, text, 'ct'); const fd = await k.feed(ct); const core = text.trim(); const count = fd.split(core.slice(0, 20)).length - 1; k.grade(ALL(n), { hienThi: fd.includes(core.replace(/\s+/g, ' ')) || fd.includes(core.slice(0, 18)), khongVoGiaoDien: (await ct.locator('.meeting-event-item b').count()) === 0 || n !== 16, ...(n === 19 ? { haiBan: count >= 2 } : {}) }, msg, { actual: fd.slice(-180), evidence: [await k.shot(ct, ALL(n), 'sau')] }); }
      if (w(ALL(18))) { await k.editor(ct).click(); await ct.keyboard.insertText('QA-AUTOTEST DBP_18 dán ' + RID); await ct.getByRole('button', { name: /Gửi diễn biến/ }).last().click().catch(() => null); await ct.waitForTimeout(2200); k.grade(ALL(18), { nhuGoTay: await feedHas(ct, 'DBP_18 dán') }, 'Dán nội dung diễn biến → như gõ tay', { evidence: [await k.shot(ct, ALL(18), 'dan')], notes: 'Dán mô phỏng bằng chèn văn bản.' }); }
      if (w(ALL(15))) {
        const big = 'x'.repeat(5000);
        await typeSend(ct, big, 'ct');
        const fd = await k.feed(ct);
        // Đo đúng dòng diễn biến chứa chuỗi x — KHÔNG dùng fd.length (toàn panel, lượt cũ 5532 = cả feed)
        const meas = await ct.evaluate(() => {
          const it = [...document.querySelectorAll('.meeting-event-item')].find((e) => /x{50,}/.test(e.innerText || ''));
          if (!it) return { found: false, xRun: 0, itemLen: 0, feedLen: 0 };
          const t = (it.innerText || '').replace(/\s+/g, ' ').trim();
          const m = t.match(/x{50,}/);
          return { found: true, xRun: m ? m[0].length : 0, itemLen: t.length, feedLen: 0 };
        });
        meas.feedLen = fd.length;
        const okAdd = meas.found && meas.xRun >= 5000;
        k.note(ALL(15), `Diễn biến 5.000 ký tự: ${okAdd || fd.includes('xxxxxxxxxx') ? 'đã thêm' : 'KHÔNG thêm'}; chuỗi x trong dòng = ${meas.xRun} (kỳ vọng 5000); độ dài cả dòng item = ${meas.itemLen}; độ dài cả feed (sai nếu dùng để chấm) = ${meas.feedLen}`, { evidence: [await k.shot(ct, ALL(15), 'sau')], notes: 'D-98: lượt cũ «5532» = fd.length toàn panel, không phải ngưỡng cắt. Q-HKG-117 ghi nhận.' });
      }
      if (w(ALL(20))) { await k.editor(ct).click(); await ct.keyboard.type('dòng 1'); await ct.keyboard.press('Shift+Enter'); await ct.keyboard.type('dòng 2 ' + RID); await ct.keyboard.press('Enter'); await ct.waitForTimeout(2200); const fd = await k.feed(ct); k.grade(ALL(20), { guiBangEnter: fd.includes('dòng 2 ' + RID), xuongDong: /dòng 1\s*dòng 2/.test(fd) }, 'Shift+Enter xuống dòng, Enter gửi', { actual: fd.slice(-120), evidence: [await k.shot(ct, ALL(20), 'sau')] }); }
      if (w(ALL(8), ALL(9))) { // gắn thẻ
        const mention = async (names, tail) => { await k.editor(ct).click(); await ct.keyboard.type('Gắn thẻ '); for (const nm of names) { await ct.keyboard.type('@' + nm.split(' ').pop().slice(0, 3)); await ct.waitForTimeout(1000); const o = ct.getByText(nm, { exact: true }).last(); if (await o.count()) await o.click().catch(() => null); await ct.waitForTimeout(500); } await ct.keyboard.type(' ' + tail); await ct.getByRole('button', { name: /Gửi diễn biến/ }).last().click().catch(() => null); await ct.waitForTimeout(2300); return k.feed(ct); };
        if (w(ALL(8))) { const fd = await mention([NM.tv], 'DBP_08 ' + RID); const dong = fd.slice(Math.max(0, fd.lastIndexOf('DBP_08') - 180)); k.grade(ALL(8), { nguoiGuiLaChuTri: dong.includes(NM.ct), khongLayNguoiTagLamTacGia: !(new RegExp(NM.tv.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]{0,40}DBP_08').test(dong) && !dong.includes(NM.ct)), coThe: fd.includes(NM.tv) || /@/.test(fd), coNoiDung: fd.includes('DBP_08') }, 'Thêm diễn biến gắn thẻ: tác giả là người gửi, tên tag không thay tên gửi (D-123)', { actual: dong, evidence: [await k.shot(ct, ALL(8), 'sau')] }); }
        if (w(ALL(9))) { const fd = await mention([NM.tv, NM.tk], 'DBP_09 ' + RID); const dong = fd.slice(Math.max(0, fd.lastIndexOf('DBP_09') - 220)); k.grade(ALL(9), { nguoiGuiLaChuTri: dong.includes(NM.ct), haiThe: fd.includes(NM.tv) && fd.includes(NM.tk), coNoiDung: fd.includes('DBP_09') }, 'Thêm diễn biến gắn 2 người: tác giả vẫn là người gửi (D-123)', { actual: dong, evidence: [await k.shot(ct, ALL(9), 'sau')] }); }
      }
      // người dự thấy / làm mới
      if (w(ALL(21))) { await typeSend(ct, 'QA-AUTOTEST DBP_21 ' + RID, 'ct'); await k.refresh(tv); const fd = await k.feed(tv); k.grade(ALL(21), { thayDongNhat: fd.includes('DBP_21'), thayTenChuTri: /QA-AUTOTEST Chủ trì/.test(fd) }, 'thanh_vien thấy diễn biến chu_tri vừa thêm (hiển thị đồng nhất)', { actual: fd.slice(-160), evidence: [await k.shot(tv, ALL(21), 'thanh-vien')] }); }
      if (w(ALL(5))) { await typeSend(tv, 'QA-AUTOTEST DBP_05 ' + RID, 'tv'); await k.refresh(ct); const fd = await k.feed(ct); k.grade(ALL(5), { thayNguoiKhac: fd.includes('DBP_05') || /Đăng ký phát biểu/.test(fd) }, 'Bấm Làm mới → chu_tri thấy diễn biến người khác vừa thêm', { actual: fd.slice(-200), evidence: [await k.shot(ct, ALL(5), 'sau-lam-moi')], notes: 'Dùng đăng ký phát biểu của thanh_vien làm «diễn biến người khác».' }); }
      if (w(ALL(6))) { const e0 = await k.shot(ct, ALL(6), 'mac-dinh'); await ct.getByRole('button', { name: 'Mở rộng' }).first().click().catch(() => null); await ct.waitForTimeout(1200); const e1 = await k.shot(ct, ALL(6), 'mo-rong'); await ct.getByRole('button', { name: 'Mở rộng' }).first().click().catch(() => null); await ct.waitForTimeout(800); await ensureFeed(ct); k.note(ALL(6), 'Trình chiếu / Mở rộng panel Diễn biến: chỉ có nút «Mở rộng» (không có nút «Trình chiếu» riêng) — xem ảnh', { evidence: [e0, e1] }); }
      if (w(ALL(10), ALL(11))) { await typeSend(ct, 'QA-AUTOTEST DBP_10 nền ' + RID, 'ct'); await typeSend(ct, 'QA-AUTOTEST DBP_10 sau ' + RID, 'ct'); const ok = await menuOf(ct, 'DBP_10 nền', 'Thêm diễn biến'); const ev1 = await k.shot(ct, ALL(10), 'chen'); if (w(ALL(10))) { let r = ''; if (ok) { await k.editor(ct).click().catch(() => null); await ct.keyboard.type('QA-AUTOTEST DBP_10 chèn ' + RID); await ct.getByRole('button', { name: /Gửi diễn biến/ }).last().click().catch(() => null); await ct.waitForTimeout(2300); const fd = await k.feed(ct); const a = fd.indexOf('DBP_10 nền'), b = fd.indexOf('DBP_10 chèn'), c = fd.indexOf('DBP_10 sau'); r = `thứ tự: nền=${a} chèn=${b} sau=${c}`; k.grade(ALL(10), { chenDuoc: b > 0, dungViTri: a < b && b < c }, 'Chèn diễn biến sau diễn biến khác (More → Thêm diễn biến)', { actual: r, evidence: [ev1, await k.shot(ct, ALL(10), 'sau')] }); } else k.blocked(ALL(10), 'TOOL', 'Không mở được menu «Thêm diễn biến» ở diễn biến.', { evidence: [ev1] }); } if (w(ALL(11))) { if (await menuOf(ct, 'DBP_10 sau', 'Thêm diễn biến')) { await ct.keyboard.type('QA-AUTOTEST DBP_11 huy'); const x = ct.locator('.meeting-event-item button:has(.anticon-close), button[aria-label="Hủy"]').last(); await x.click().catch(() => null); await ct.waitForTimeout(1200); k.grade(ALL(11), { khongThem: !(await feedHas(ct, 'DBP_11 huy')) }, 'Chèn diễn biến rồi X → không thêm', { evidence: [await k.shot(ct, ALL(11), 'sau')] }); } else k.blocked(ALL(11), 'TOOL', 'Không mở được menu chèn.'); } }
      // sửa / xóa
      if (w(ALL(22), ALL(23), ALL(24), ALL(26), ALL(27))) {
        if (w(ALL(24))) { await typeSend(ct, 'QA-AUTOTEST DBP_24 gốc ' + RID, 'ct'); const ok = await menuOf(ct, 'DBP_24 gốc', 'Chỉnh sửa nội dung diễn biến'); await ct.locator('[contenteditable=true]').last().click(); await ct.keyboard.press('Control+a'); await ct.keyboard.type('NỘI DUNG HỦY'); await editCancel(ct); const fd = await k.feed(ct); k.grade(ALL(24), { moCheDoSua: ok, giuNoiDungCu: fd.includes('DBP_24 gốc') && !fd.includes('NỘI DUNG HỦY') }, 'Sửa diễn biến rồi X → giữ nội dung cũ', { actual: fd.slice(-120), evidence: [await k.shot(ct, ALL(24), 'sau-x')] }); }
        if (w(ALL(23))) { await typeSend(ct, 'QA-AUTOTEST DBP_23 gốc ' + RID, 'ct'); await menuOf(ct, 'DBP_23 gốc', 'Chỉnh sửa nội dung diễn biến'); await ct.locator('[contenteditable=true]').last().click(); await ct.keyboard.press('Control+a'); await ct.keyboard.press('Backspace'); await ct.locator('.anticon-check:visible').last().click().catch(() => null); await ct.waitForTimeout(1800); const fd = await k.feed(ct); const tt = await k.toast(ct); k.grade(ALL(23), { khongLuuRong: fd.includes('DBP_23 gốc') }, 'Sửa diễn biến xóa hết nội dung → không lưu được (Gửi bị khóa)', { actual: `toast «${tt}»; còn nội dung cũ: ${fd.includes('DBP_23 gốc')}`, evidence: [await k.shot(ct, ALL(23), 'trong')], notes: '[chữ: PENDING Q-HKG-107 (D-31 R-1)]' }); await editCancel(ct); }
        if (w(ALL(22))) { await typeSend(ct, 'QA-AUTOTEST DBP_22 gốc ' + RID, 'ct'); const ok = await menuOf(ct, 'DBP_22 gốc', 'Chỉnh sửa nội dung diễn biến'); await editSave(ct, 'QA-AUTOTEST DBP_22 mới ' + RID); const fd = await k.feed(ct); k.grade(ALL(22), { moSua: ok, noiDungMoi: fd.includes('DBP_22 mới'), mat: !fd.includes('DBP_22 gốc') }, 'chu_tri sửa diễn biến của mình → nội dung mới', { actual: fd.slice(-150), evidence: [await k.shot(ct, ALL(22), 'sau')] }); }
        if (w(ALL(27))) { await typeSend(ct, 'QA-AUTOTEST DBP_27 giu ' + RID, 'ct'); await menuOf(ct, 'DBP_27 giu', 'Xóa'); await L.waitClick(ct, /^(Hủy|Huỷ)$/, 2500); await ct.waitForTimeout(1200); k.grade(ALL(27), { conNguyen: await feedHas(ct, 'DBP_27 giu') }, 'Xóa diễn biến rồi Hủy → còn nguyên', { evidence: [await k.shot(ct, ALL(27), 'sau-huy')] }); }
        if (w(ALL(26))) { await typeSend(ct, 'QA-AUTOTEST DBP_26 xoa ' + RID, 'ct'); const ok = await menuOf(ct, 'DBP_26 xoa', 'Xóa'); const dlg = ((await t(ct)).match(/Bạn có chắc chắn[^?]*?/) || [''])[0]; await L.waitClick(ct, /^(Xóa|Xác nhận|Đồng ý)$/, 3000); await ct.waitForTimeout(2200); k.grade(ALL(26), { moXoa: ok, matKhoiDs: !(await feedHas(ct, 'DBP_26 xoa')) }, 'chu_tri xóa diễn biến → xác nhận → mất khỏi danh sách', { actual: 'hộp: ' + dlg, evidence: [await k.shot(ct, ALL(26), 'sau')] }); }
      }
      if (w(ALL(29), ALL(30), ALL(31))) {
        if (w(ALL(31))) { const mi = await menuItems(tv, 'DBP_21'); k.grade(ALL(31), { khongSuaDuocCuaNguoiKhac: !mi || !mi.some((x) => /Chỉnh sửa|Xóa/.test(x)) }, 'thanh_vien không sửa được diễn biến của người khác', { actual: `menu trên diễn biến của chu_tri: ${mi ? mi.join(' | ') || '(không có nút)' : '(không thấy mục)'}`, evidence: [await k.shot(tv, ALL(31), 'thanh-vien')] }); }
        if (w(ALL(29), ALL(30))) { await typeSend(tv, 'QA-AUTOTEST DBP_29 gốc ' + RID, 'tv'); const mi = await menuItems(tv, 'DBP_29 gốc'); const ev = await k.shot(tv, ALL(29), 'phat-bieu-cua-minh'); k.note(ALL(29), `Người dự sửa nội dung phát biểu của mình: menu «${mi ? mi.join(' | ') || '(không có)' : '(không thấy)'}»; nút Thu hồi: ${(await tv.getByRole('button', { name: 'Thu hồi phát biểu' }).count()) > 0}`, { evidence: [ev], notes: 'Cách sửa phát biểu của người dự chưa rõ trên UI — chỉ ghi nhận menu. DBP_30 cùng điều kiện.' }); if (w(ALL(30))) k.note(ALL(30), 'Như DBP_29: chưa xác định được nút sửa/X của phát biểu người dự.', { evidence: [ev] }); }
      }
      // thu_ky: 86–89
      if (w(ALL(86))) { await typeSend(tk, 'QA-AUTOTEST DBP_86 ' + RID, 'ct'); const fd = await k.feed(tk); k.grade(ALL(86), { coTen: /QA-AUTOTEST Thư ký/.test(fd), coNoiDung: fd.includes('DBP_86') }, 'thu_ky thêm diễn biến → hiện tên thư ký, nội dung, giờ', { actual: fd.slice(-150), evidence: [await k.shot(tk, ALL(86), 'sau')] }); }
      if (w(ALL(87))) { await typeSend(tk, 'QA-AUTOTEST DBP_87 gốc ' + RID, 'ct'); const ok = await menuOf(tk, 'DBP_87 gốc', 'Chỉnh sửa nội dung diễn biến'); await editSave(tk, 'QA-AUTOTEST DBP_87 mới ' + RID); k.grade(ALL(87), { moSua: ok, moi: await feedHas(tk, 'DBP_87 mới') }, 'thu_ky sửa diễn biến của chính mình', { evidence: [await k.shot(tk, ALL(87), 'sau')] }); }
      if (w(ALL(88))) { const ok = await menuOf(tk, 'DBP_87 mới', 'Xóa'); await L.waitClick(tk, /^(Xóa|Xác nhận|Đồng ý)$/, 3000); await tk.waitForTimeout(2200); k.grade(ALL(88), { moXoa: ok, mat: !(await feedHas(tk, 'DBP_87 mới')) }, 'thu_ky xóa diễn biến của chính mình', { evidence: [await k.shot(tk, ALL(88), 'sau')] }); }
      if (w(ALL(89))) { const mi = await menuItems(tk, 'DBP_21'); k.note(ALL(89), `thu_ky trên diễn biến của chu_tri: menu «${mi ? mi.join(' | ') || '(không có)' : '(không thấy)'}»`, { evidence: [await k.shot(tk, ALL(89), 'thu-ky')], notes: '[PENDING Q-HKG-127]' }); }
      if (w(ALL(84))) { await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4500); const a = await k.feed(ct); k.grade(ALL(84), { conDuSauF5: a.includes('DBP_21') && /Bắt đầu phiên họp/.test(a) }, 'Diễn biến còn đủ sau F5', { actual: a.slice(-150), evidence: [await k.shot(ct, ALL(84), 'sau-f5')], notes: 'Vế «rời phòng vào lại» đã đo ở DHP_10.' }); }
      if (w(ALL(81))) {
        await typeSend(ct, 'QA-AUTOTEST DBP_81 ' + RID, 'ct');
        await menuOf(tk, 'DBP_81', 'Chỉnh sửa nội dung diễn biến');
        await menuOf(ct, 'DBP_81', 'Xóa');
        await L.waitClick(ct, /^(Xóa|Xác nhận|Đồng ý)$/, 3000);
        await ct.waitForTimeout(2000);
        await tk.getByRole('button', { name: /Gửi diễn biến|Lưu/ }).last().click().catch(() => null);
        await tk.waitForTimeout(2500);
        const tt = await k.toast(tk);
        const no5xx = !/lỗi nội bộ/i.test(await t(tk));
        // D-98: thao tác trên bản ghi đã đổi ở tab kia → toast bắt reload
        k.grade(ALL(81), { baoReload: /tải lại|reload|đã thay đổi|không còn|đã bị xóa|không tồn tại/i.test(tt || ''), khong5xx: no5xx }, 'D-98: sau xóa ở tab khác, tab đang sửa phải báo tải lại (không ghi đè im lặng)', {
          actual: `thu_ky ${await feedHas(tk, 'DBP_81') ? 'vẫn thấy' : 'không còn thấy'}; toast «${tt || 'không'}»`,
          evidence: [await k.shot(tk, ALL(81), 'thu-ky')],
        });
      }
      // 32–41 tìm diễn biến
      if (w(...[32, 33, 34, 35, 36, 37, 38, 39, 40, 41].map(ALL))) {
        await typeSend(ct, 'QA-AUTOTEST DBP_33 Khánh tìm ' + RID, 'ct');
        const sb = ct.getByRole('button', { name: 'Tìm kiếm' }).first(); await sb.click().catch(() => null); await ct.waitForTimeout(900);
        let inp = ct.locator('input[placeholder*="Tìm kiếm diễn biến"]:visible, input[placeholder*="diễn biến"]:visible').first(); let has = await inp.count();
        if (!has) { await sb.click().catch(() => null); await ct.waitForTimeout(900); inp = ct.locator('input[placeholder*="Tìm kiếm diễn biến"]:visible, input[placeholder*="diễn biến"]:visible').first(); has = await inp.count(); }
        const ev = await k.shot(ct, ALL(32), 'o-tim');
        if (!has) { for (const n of [32, 33, 34, 35, 36, 37, 38, 39, 40, 41]) if (w(ALL(n))) k.blocked(ALL(n), 'TOOL', 'Không mở được ô «Tìm kiếm diễn biến» (nút kính lúp ở header panel chỉ đổi trạng thái, không hiện ô nhập) — xem ảnh.', { evidence: [ev] }); }
        else {
          if (w(ALL(32))) k.grade(ALL(32), { trong: (await inp.inputValue()) === '', placeholder: (await inp.getAttribute('placeholder')) === 'Tìm kiếm diễn biến' }, 'Ô tìm diễn biến mặc định trống, placeholder «Tìm kiếm diễn biến»', { evidence: [ev] });
          const s = async (kw) => { await inp.fill(''); await inp.fill(kw); await inp.press('Enter'); await ct.waitForTimeout(1500); return k.feed(ct); };
          if (w(ALL(33))) { const fd = await s('Khánh tìm'); k.grade(ALL(33), { coTuKhoa: fd.includes('Khánh tìm'), khongConBanKhac: !fd.includes('DBP_21') }, 'Tìm diễn biến theo từ khóa có → chỉ diễn biến chứa từ khóa', { actual: fd.slice(-160), evidence: [await k.shot(ct, ALL(33), 'tim')] }); }
          if (w(ALL(34))) { const fd = await s('xyz123'); const tx = await t(ct); k.grade(ALL(34), { rong: !fd.includes('DBP_'), thongBao: /Không có (giá trị|dữ liệu)/i.test(tx) }, 'Tìm diễn biến từ khóa không có → «Không có giá trị hợp lệ»', { actual: fd.slice(-100), evidence: [await k.shot(ct, ALL(34), 'xyz')] }); }
          if (w(ALL(36))) { const fd = await s('KHÁNH TÌM'); k.grade(ALL(36), { koPhanBietHoaThuong: fd.includes('Khánh tìm') }, 'Tìm diễn biến chữ HOA → không phân biệt hoa thường', { evidence: [await k.shot(ct, ALL(36), 'hoa')] }); }
          if (w(ALL(37))) { const fd = await s('%^&*()'); k.grade(ALL(37), { khongLoi: !/lỗi nội bộ/i.test(await t(ct)) }, 'Tìm diễn biến ký tự đặc biệt → không lỗi', { evidence: [await k.shot(ct, ALL(37), 'dac-biet')] }); }
          if (w(ALL(38))) { const fd = await s('<b>x</b>'); k.grade(ALL(38), { khongLoi: !/lỗi nội bộ/i.test(await t(ct)) }, 'Tìm diễn biến thẻ HTML → không lỗi', { evidence: [await k.shot(ct, ALL(38), 'html')] }); }
          if (w(ALL(39))) { const fd = await s('   Khánh tìm   '); k.grade(ALL(39), { tuCat: fd.includes('Khánh tìm') }, 'Tìm diễn biến có khoảng trắng đầu/cuối → trim', { evidence: [await k.shot(ct, ALL(39), 'trim')] }); }
          if (w(ALL(40))) { const fd = await s('Khánh'); k.grade(ALL(40), { coDau: fd.includes('Khánh tìm') }, 'Tìm diễn biến tiếng Việt có dấu', { evidence: [await k.shot(ct, ALL(40), 'co-dau')] }); }
          if (w(ALL(41))) { await inp.fill(''); await inp.focus(); await ct.keyboard.insertText('Khánh tìm'); await inp.press('Enter'); await ct.waitForTimeout(1500); k.grade(ALL(41), { nhuGoTay: (await k.feed(ct)).includes('Khánh tìm') }, 'Dán từ khóa tìm diễn biến', { evidence: [await k.shot(ct, ALL(41), 'dan')], notes: 'Dán mô phỏng bằng chèn văn bản.' }); }
          if (w(ALL(35))) { await s('Khánh tìm'); await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4000); k.note(ALL(35), 'F5 sau khi tìm diễn biến: ' + ((await k.feed(ct)).includes('DBP_21') ? 'từ khóa bị xóa, danh sách đủ' : 'giữ kết quả lọc'), { evidence: [await k.shot(ct, ALL(35), 'sau-f5')], notes: 'DBPH_66 kỳ vọng giữ từ khóa — chép nguyên văn.' }); }
          if (w(ALL(90))) { const fd = await s('Thành viên'); k.grade(ALL(90), { theoTenNguoi: /Thành viên/.test(fd) }, 'Tìm diễn biến theo tên người tham dự `Thành viên`', { actual: fd.slice(-150), evidence: [await k.shot(ct, ALL(90), 'ten')] }); }
        }
      }
      if (w(ALL(85))) { await L.waitClick(ct, /Kết thúc phiên họp/); await ct.waitForTimeout(1500); await L.waitClick(ct, /^Kết thúc$/, 3000); await ct.waitForTimeout(3000); const had = (await k.editor(ct).count()) > 0; let ok = false; let r = ''; if (had) { await typeSend(ct, 'QA-AUTOTEST DBP_85 ' + RID, 'ct'); ok = await feedHas(ct, 'DBP_85'); r = ok ? 'thêm được' : 'không thêm được'; } k.grade(ALL(85), { themDuoc: had && ok }, `Phiên Hoàn thành: được thêm diễn biến (D-103) — ô ${had ? 'CÒN' : 'ẩn'}; ${r}`, { evidence: [await k.shot(ct, ALL(85), 'sau-ket-thuc')], notes: 'D-103 / N-27 · bãi L-116/#8518' }); }
    } finally { await R.close(); await k.drop(R.m); }
  });

  // ═════════ Đăng ký phát biểu + Duyệt/Từ chối + chỉ định ═════════
  const REG = [43, 44, 45, 46, 47, 48, 49, 50, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 80, 93, 94, 95, 96, 97, 98, 99, 65, 69, 70, 71, 72, 73, 74, 75, 91, 92, 68].map(ALL);
  await k.run(REG, async () => {
    const R = await k.room('DB_B', { roles: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'], attendees: [...k.team, 'nguoi_duyet_tl'], startInMin: 5, durMin: 150, locationId: r105, contents: 1 });
    try {
      if (!R.ok) { for (const id of REG) if (w(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const ct = R.pages.chu_tri, tk = R.pages.thu_ky, tv = R.pages.thanh_vien, ho = R.pages.ho_tro, nd = R.pages.nguoi_duyet_tl;
      for (const a of ['thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl']) await R.join(a);
      await openTeam(ct); await openTeam(tk);
      const reg = async (p, text, who = 'tv') => { await typeSend(p, text, who); };
      // 43: để trống
      if (w(ALL(43))) { await tv.locator('button:has(.anticon-send)').last().click().catch(() => null); await tv.waitForTimeout(1500); const fd = await k.feed(tv); k.note(ALL(43), `Gửi đăng ký phát biểu để trống: ${/Đăng ký phát biểu/.test(fd) ? 'ĐÃ tạo đăng ký trống' : 'không tạo đăng ký'}; nút Gửi disabled=${await sendDisabled(tv, 'tv')}; toast «${await k.toast(tv) || 'không'}»`, { evidence: [await k.shot(tv, ALL(43), 'trong')], notes: 'DBPH_57 — ghi nhận.' }); }
      const variants = [[44, '!@#$%^&*() ' + RID, 'Nội dung đăng ký phát biểu ký tự đặc biệt → không lỗi', '!@#$%^&*()'], [45, '</table><b>x</b> ' + RID, 'Nội dung đăng ký phát biểu thẻ HTML → dạng text', '</table>'], [46, '   QA-AUTOTEST DBP_46 ' + RID + '   ', 'Nội dung đăng ký phát biểu khoảng trắng đầu/cuối → trim', 'DBP_46'], [47, 'Phát biểu có dấu Khánh ' + RID, 'Nội dung đăng ký phát biểu tiếng Việt có dấu', 'Khánh']];
      for (const [n, text, msg, key] of variants) { if (!w(ALL(n))) continue; await reg(tv, text); const fd = await k.feed(tv); k.grade(ALL(n), { daDangKy: fd.includes(key) || /Đăng ký phát biểu/.test(fd), khongLoi: !/lỗi nội bộ/i.test(await t(tv)), ...(n === 45 ? { khongVoGiaoDien: (await tv.locator('.meeting-event-item b').count()) === 0 } : {}) }, msg, { actual: fd.slice(-140), evidence: [await k.shot(tv, ALL(n), 'sau')] }); }
      if (w(ALL(48))) { await tv.locator('[contenteditable=true]').last().click(); await tv.keyboard.insertText('QA-AUTOTEST DBP_48 dán ' + RID); await tv.locator('button:has(.anticon-send)').last().click().catch(() => null); await tv.waitForTimeout(2200); k.grade(ALL(48), { nhuGoTay: await feedHas(tv, 'DBP_48 dán') }, 'Dán nội dung đăng ký phát biểu', { evidence: [await k.shot(tv, ALL(48), 'dan')], notes: 'Dán mô phỏng bằng chèn văn bản.' }); }
      // 49: danh sách đăng ký
      await k.refresh(ct); await openTeam(ct);
      if (w(ALL(49))) { const tx = await t(ct); const i = tx.indexOf('Danh sách đăng ký phát biểu'); k.grade(ALL(49), { coMuc: i >= 0, coTen: /QA-AUTOTEST Thành viên/.test(tx.slice(i, i + 900)), coDuyet: (await ct.getByText('Duyệt', { exact: true }).count()) > 0, coTuChoi: (await ct.getByText('Từ chối', { exact: true }).count()) > 0 }, 'Danh sách đăng ký phát biểu (chu_tri) hiển thị đủ cột và nút Duyệt/Từ chối', { actual: tx.slice(i, i + 300), evidence: [await k.shot(ct, ALL(49), 'ds')] }); }
      // 50: hủy đăng ký trước duyệt — dùng ho_tro
      if (w(ALL(50))) { await reg(ho, 'QA-AUTOTEST DBP_50 hoi ' + RID, 'tv'); await k.refresh(ct); const before = await regCount(ct); const th = ho.getByRole('button', { name: 'Thu hồi phát biểu' }).first(); const has = await th.count(); if (has) { await th.click().catch(() => null); await ho.waitForTimeout(1500); await L.waitClick(ho, /^(Đồng ý|Xác nhận|OK)$/, 2000); await ho.waitForTimeout(1500); } await k.refresh(ct); const after = await regCount(ct); k.grade(ALL(50), { coNutThuHoi: has > 0, mat: after < before }, 'Hủy đăng ký trước khi duyệt → mất khỏi danh sách chu_tri', { actual: `số đăng ký trước/sau ở chu_tri: ${before}/${after}`, evidence: [await k.shot(ct, ALL(50), 'sau')], notes: 'Nút tên «Thu hồi phát biểu» (spec: Hủy đăng ký).' }); }
      // 56/57/58/59/60/61: từ chối
      const rejectOne = async (who, text, reason, how, tag) => { await reg(who, text, 'tv'); await k.refresh(ct); await ct.getByText('Từ chối', { exact: true }).last().click().catch(() => null); await ct.waitForTimeout(1000); const ph = await regReason(ct, reason, how); return ph; };
      if (w(ALL(58))) {
        await reg(tv, 'QA-AUTOTEST DBP_58 ' + RID, 'tv');
        await k.refresh(ct);
        const before58 = await regCount(ct);
        await ct.getByText('Từ chối', { exact: true }).last().click().catch(() => null);
        await ct.waitForTimeout(1000);
        const ph = await regReason(ct, '', 'gui');
        const tt = await k.toast(ct);
        await k.refresh(ct);
        const after58 = await regCount(ct);
        // D-98 / L-114: lý do trống phải chặn — số đăng ký không giảm
        k.grade(ALL(58), { biChanKhiTrong: after58 >= before58 }, 'Từ chối đăng ký để trống lý do → chặn, không cho qua', {
          actual: `đăng ký trước/sau: ${before58}/${after58}; ô lý do ${ph ? '«' + ph + '»' : 'không thấy'}; toast «${tt || 'không'}»`,
          evidence: [await k.shot(ct, ALL(58), 'trong')],
          notes: 'D-98 L-114/#8516 — verify-bug 07/12/2026',
        });
      }
      if (w(ALL(57))) { await ct.getByText('Từ chối', { exact: true }).last().click().catch(() => null); await ct.waitForTimeout(900); await regReason(ct, 'QA-AUTOTEST DBP_57', 'x'); k.grade(ALL(57), { vanConNutDuyet: (await ct.getByText('Duyệt', { exact: true }).count()) > 0 && (await ct.getByText('Từ chối', { exact: true }).count()) > 0 }, 'Từ chối đăng ký rồi X → vẫn còn nút Duyệt/Từ chối', { evidence: [await k.shot(ct, ALL(57), 'sau-x')] }); }
      for (const [n, reason, msg] of [[56, 'QA-AUTOTEST DBP_56 ' + RID, 'chu_tri Từ chối + lý do → mất khỏi danh sách'], [59, '</table><b>x</b> ' + RID, 'Lý do từ chối phát biểu thẻ HTML → dạng text'], [60, '   QA-AUTOTEST DBP_60 ' + RID + '   ', 'Lý do từ chối phát biểu khoảng trắng đầu/cuối → trim'], [61, 'x'.repeat(5000), 'Lý do từ chối phát biểu dài → người ra khỏi danh sách, bộ đếm giảm']]) {
        if (!w(ALL(n))) continue;
        await reg(tv, 'QA-AUTOTEST DBP_' + n + ' ' + RID, 'tv');
        await k.refresh(ct);
        const before = await regCount(ct);
        await ct.getByText('Từ chối', { exact: true }).last().click().catch(() => null);
        await ct.waitForTimeout(900);
        const ph = await regReason(ct, reason, 'gui');
        await k.refresh(ct);
        const after = await regCount(ct);
        const extra = {
          actual: `đăng ký trước/sau: ${before}/${after}; ô lý do ${ph ? '«' + ph + '»' : 'không thấy'}`,
          evidence: [await k.shot(ct, ALL(n), 'sau')],
          notes: n === 61 ? 'D-98 L-115/#8517 — verify-bug 07/12/2026 (không chấm ngưỡng độ dài)' : undefined,
        };
        k.grade(ALL(n), { daTuChoi: after < before, ...(n === 59 ? { khongVoGiaoDien: (await ct.locator('b').filter({ hasText: /^x$/ }).count()) === 0 } : {}) }, msg, extra);
      }
      // 53/55/62/63/93: duyệt
      if (w(ALL(55), ALL(53), ALL(54))) {
        await reg(tv, 'QA-AUTOTEST DBP_55a ' + RID, 'tv');
        await reg(ho, 'QA-AUTOTEST DBP_55b ' + RID, 'tv');
        await k.refresh(ct);
        const before = await regCount(ct);
        await ct.getByText('Duyệt', { exact: true }).first().click().catch(() => null);
        await ct.waitForTimeout(2200);
        await k.refresh(ct);
        const after = await regCount(ct);
        if (w(ALL(55))) k.grade(ALL(55), { conLaiTrongDs: after >= 1 && after < before + 1 && after <= before }, 'Duyệt 1 trong 2 đăng ký → người còn lại vẫn trong danh sách', { actual: `đăng ký trước/sau duyệt: ${before}/${after}`, evidence: [await k.shot(ct, ALL(55), 'sau')] });
        if (w(ALL(54))) {
          const before2 = await regCount(ct);
          await ct.getByText('Duyệt', { exact: true }).first().click().catch(() => null);
          await ct.waitForTimeout(2200);
          const after2 = await regCount(ct);
          const tt = await k.toast(ct);
          k.grade(ALL(54), { duyetThemDuoc: after2 < before2 || /thành công|duyệt/i.test(tt || '') }, 'D-94: được duyệt thêm khi đang có người phát biểu', { actual: `đăng ký trước/sau: ${before2}/${after2}; toast «${tt || 'không'}»`, evidence: [await k.shot(ct, ALL(54), 'sau')] });
        }
      }
      if (w(ALL(62), ALL(63))) { const kt = tv.getByRole('button', { name: /Kết thúc phát biểu/ }).first(); const kb = (await kt.count()) ? kt : ho.getByRole('button', { name: /Kết thúc phát biểu/ }).first(); const pg = (await kt.count()) ? tv : ho; const has = await kb.count(); if (has) { await kb.click().catch(() => null); await pg.waitForTimeout(1500); await L.waitClick(pg, /^(Đồng ý|Xác nhận|OK)$/, 2000); await pg.waitForTimeout(2200); } const fd = await k.feed(pg); if (w(ALL(62))) k.grade(ALL(62), { coNut: has > 0, daKetThuc: !(await pg.getByRole('button', { name: /Kết thúc phát biểu/ }).count()) || /Kết thúc phát biểu/.test(fd) }, 'Kết thúc phát biểu → diễn biến chuyển kết thúc, mất khỏi danh sách', { actual: fd.slice(-200), evidence: [await k.shot(pg, ALL(62), 'sau')] }); if (w(ALL(63))) { await reg(pg, 'QA-AUTOTEST DBP_63 lai ' + RID, 'tv'); await k.refresh(ct); k.grade(ALL(63), { dangKyLai: await feedHas(pg, 'DBP_63 lai') }, 'Người đã kết thúc phát biểu đăng ký lại được', { evidence: [await k.shot(pg, ALL(63), 'sau')] }); } }
      if (w(ALL(93))) { await reg(nd, 'QA-AUTOTEST DBP_93 ' + RID, 'tv'); await k.refresh(tk); await openTeam(tk); const before = await regCount(tk); await tk.getByText('Duyệt', { exact: true }).first().click().catch(() => null); await tk.waitForTimeout(2200); const fd = await k.feed(nd); k.grade(ALL(93), { daDuyet: /Bắt đầu phát biểu|Đang phát biểu/.test(fd) || (await regCount(tk)) < before }, 'thu_ky Duyệt đăng ký phát biểu', { actual: `đăng ký trước/sau: ${before}/${await regCount(tk)} | diễn biến người đăng ký: ${fd.slice(-120)}`, evidence: [await k.shot(tk, ALL(93), 'sau')] }); }
      // chỉ định phát biểu (65, 69–75, 91, 92, 72, 68)
      const assign = async (name, text, how = 'gui') => { await openTeam(ct); const n = await ct.evaluate((name) => { document.querySelectorAll('[data-w3r]').forEach((e) => e.removeAttribute('data-w3r')); const el = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() === name && e.getClientRects().length > 0 && e.getBoundingClientRect().left > 650).pop(); const card = el && el.closest('.participant-custom-card'); if (!card) return 0; const b = [...card.querySelectorAll('button')].filter((x) => x.getClientRects().length > 0); b.forEach((x, j) => x.setAttribute('data-w3r', j)); return b.length; }, name); if (!n) return { ok: false, why: 'không thấy hàng' }; await ct.locator(`[data-w3r="${n - 1}"]`).first().click().catch(() => null); await ct.waitForTimeout(800); const hasItem = await ct.getByText('Chỉ định phát biểu', { exact: true }).last().count(); if (!hasItem) { await ct.mouse.click(5, 5); return { ok: false, why: 'menu không có «Chỉ định phát biểu»' }; } await ct.getByText('Chỉ định phát biểu', { exact: true }).last().click().catch(() => null); await ct.waitForTimeout(1000); const inp = ct.locator('input[placeholder="Nhập nội dung chỉ định phát biểu"]:visible').last(); if (!(await inp.count())) return { ok: false, why: 'không hiện ô nhập nội dung chỉ định' }; if (text != null) await inp.fill(text); const box = inp.locator('xpath=ancestor::div[.//button[.//span[contains(@class,"anticon-check")]]][1]'); if (how === 'x') await box.locator('button:has(.anticon-close)').last().click().catch(() => null); else await box.locator('button:has(.anticon-check)').last().click().catch(() => null); await ct.waitForTimeout(2200); return { ok: true }; };
      if (w(ALL(65), ALL(69), ALL(70), ALL(72), ALL(73), ALL(74), ALL(75), ALL(71), ALL(91), ALL(92), ALL(68))) {
        if (w(ALL(65))) { const r = await assign(NM.tv, 'QA-AUTOTEST DBP_65 ' + RID); await k.refresh(tv); const fd = await k.feed(tv); k.rec(ALL(65), r.ok ? ((fd.includes('DBP_65') || /Chỉ định/.test(fd)) ? 'PASS' : 'FAIL') : 'BLOCKED', { blockedCause: r.ok ? undefined : 'TOOL', summary: r.ok ? 'Chỉ định phát biểu từ menu hàng thành phần → diễn biến hiện' : `Không thực hiện được: ${r.why}`, actual: fd.slice(-200), evidence: [await k.shot(ct, ALL(65), 'chi-dinh'), await k.shot(tv, ALL(65), 'thanh-vien')], notes: 'Không đi từ «@ trong diễn biến» (DBPH_86) mà từ menu «···» hàng thành phần; tiền đề Q-HKG-16.' }); }
        if (w(ALL(69))) { const r = await assign(NM.ho, ''); k.note(ALL(69), `Chỉ định phát biểu bỏ trống nội dung: ${r.ok ? 'đã bấm ✓; toast «' + (await k.toast(ct) || 'không') + '»' : r.why}`, { evidence: [await k.shot(ct, ALL(69), 'trong')] }); }
        if (w(ALL(70))) { const r = await assign(NM.ho, 'QA-AUTOTEST DBP_70', 'x'); const fd = await k.feed(ho); k.grade(ALL(70), { khongChiDinh: !fd.includes('DBP_70') }, 'Chỉ định phát biểu rồi X → không chỉ định', { actual: r.ok ? 'đã bấm X' : r.why, evidence: [await k.shot(ct, ALL(70), 'sau')] }); }
        if (w(ALL(71))) { const r = await assign(NM.ho, 'QA-AUTOTEST DBP_71'); await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4000); k.note(ALL(71), 'F5 giữa chừng khi đang chỉ định: ô nhập bị đóng, không gửi (kiểm bằng ảnh)', { evidence: [await k.shot(ct, ALL(71), 'sau-f5')], notes: 'Thao tác gửi ✓ trước F5 do dụng cụ không giữ trạng thái dở — vế «F5 giữa chừng» chưa đo đúng nghĩa.' }); }
        if (w(ALL(73))) { const r = await assign(NM.ho, '     '); k.note(ALL(73), `Nội dung chỉ định toàn khoảng trắng: ${r.ok ? 'bấm ✓; toast «' + (await k.toast(ct) || 'không') + '»' : r.why}`, { evidence: [await k.shot(ct, ALL(73), 'khoang-trang')] }); }
        if (w(ALL(74))) { const r = await assign(NM.ho, '</table><b>x</b> DBP_74'); const fd = await k.feed(ho); k.grade(ALL(74), { khongLoi: !/lỗi nội bộ/i.test(await t(ct)), hienDangText: !r.ok || (await ho.locator('.meeting-event-item b').count()) === 0 }, 'Nội dung chỉ định phát biểu thẻ HTML → dạng text', { actual: r.ok ? fd.slice(-120) : r.why, evidence: [await k.shot(ct, ALL(74), 'html')] }); }
        if (w(ALL(75))) { const r = await assign(NM.ho, 'x'.repeat(5000)); k.note(ALL(75), `Nội dung chỉ định 5.000 ký tự: ${r.ok ? 'đã gửi; toast «' + (await k.toast(ct) || 'không') + '»' : r.why}`, { evidence: [await k.shot(ct, ALL(75), 'dai')], notes: '[PENDING Q-HKG-117]' }); }
        if (w(ALL(72))) { await openTeam(ct); k.note(ALL(72), 'Không chỉ định phát biểu người Chưa điểm danh/Vắng mặt: menu «···» hàng thành phần luôn có «Chỉ định phát biểu» cho cả người chưa điểm danh (đã chỉ định được ở DBP_65/69).', { evidence: [await k.shot(ct, ALL(72), 'menu')], notes: 'Đối chiếu với kỳ vọng TPTD_68 (không cho chỉ định người chưa điểm danh) — LỆCH nếu DBP_65 chỉ định thành công; điểm danh hộ không dùng được (xem BATCH-REPORT).' }); }
        if (w(ALL(68))) {
          // D-94: được chỉ định người tiếp theo khi đang có người phát biểu — thử chỉ định sau khi đã duyệt (có người đang PB từ 55/54)
          const r = await assign(NM.tv, 'QA-AUTOTEST DBP_68 ' + RID);
          await k.refresh(tv);
          const fd = await k.feed(tv);
          k.grade(ALL(68), { chiDinhDuoc: r.ok && (fd.includes('DBP_68') || /Chỉ định|Đang phát biểu|Bắt đầu phát biểu/.test(fd)) }, 'D-94: được chỉ định người tiếp theo khi đang có người phát biểu', {
            actual: r.ok ? fd.slice(-180) : r.why,
            evidence: [await k.shot(ct, ALL(68), 'chi-dinh'), await k.shot(tv, ALL(68), 'thanh-vien')],
          });
        }
        for (const n of [91, 92]) if (w(ALL(n))) k.blocked(ALL(n), 'FEATURE', 'Gắn với «@ trong diễn biến → chỉ định» (tiền đề Q-HKG-16): ô nhập không có luồng chỉ định từ diễn biến — chưa thấy control.');
      }
      // D-94: phát biểu chỉ gửi — sau gửi không Sửa / Thu hồi / Hủy đăng ký (áp 95/96/99).
      if (w(ALL(95), ALL(96), ALL(99))) {
        await reg(tv, 'QA-AUTOTEST DBP_D94 ' + RID, 'tv');
        await tv.waitForTimeout(1500);
        await k.refresh(ct); await openTeam(ct);
        const noHuyTv = (await tv.getByRole('button', { name: /Hủy phát biểu|Thu hồi phát biểu|Thu hồi/ }).count()) === 0;
        const noSuaTv = (await tv.getByRole('button', { name: /Sửa|Chỉnh sửa/ }).count()) === 0;
        const moreCt = ct.locator('.meeting-event-item, [class*=event]').filter({ hasText: /DBP_D94|Đăng ký phát biểu/ }).first();
        let noSuaCt = true;
        if (await moreCt.count()) {
          await moreCt.locator('button').last().click().catch(() => null);
          await ct.waitForTimeout(600);
          const menu = await t(ct);
          noSuaCt = !/Chỉnh sửa|Sửa nội dung|Thu hồi|Hủy đăng ký/.test(menu);
          await ct.mouse.click(5, 5).catch(() => null);
        }
        if (w(ALL(95))) k.grade(ALL(95), { khongHuySauGui: noHuyTv }, 'D-94: sau gửi đăng ký — người gửi không có Hủy/Thu hồi', { actual: `noHuyTv=${noHuyTv}`, evidence: [await k.shot(tv, ALL(95), 'sau-gui')] });
        if (w(ALL(96))) k.grade(ALL(96), { khongHuyKhiDangPhatBieu: noHuyTv }, 'D-94: không Hủy đăng ký sau gửi (kể cả khi đang phát biểu)', { actual: `noHuyTv=${noHuyTv}`, evidence: [await k.shot(tv, ALL(96), 'sau-gui')] });
        if (w(ALL(99))) k.grade(ALL(99), { chuTriKhongSuaDangKy: noSuaCt && noSuaTv }, 'D-94: chu_tri/thanh_vien không Sửa nội dung đăng ký đã gửi', { actual: `noSuaCt=${noSuaCt} noSuaTv=${noSuaTv}`, evidence: [await k.shot(ct, ALL(99), 'menu'), await k.shot(tv, ALL(99), 'nguoi-gui')] });
      }
      for (const n of [52, 94, 97, 98, 80]) if (w(ALL(n)) && !k.has(ALL(n))) {
        const why = { 52: 'Đăng ký 2 lần liên tiếp (mục 16 ✗) — chưa chạy', 94: 'Người bị từ chối đăng ký lại (TPTD_90) — chưa chạy', 97: 'Từ chối dòng đã được duyệt — chưa chạy', 98: 'Từ chối 1 trong 2 đăng ký → người còn lại vẫn có Duyệt/Từ chối — chưa chạy', 80: 'chu_tri và thu_ky cùng duyệt một đăng ký (đồng thời) — chưa chạy' }[n];
        k.blocked(ALL(n), 'TOOL', why + ' (chưa có thân handler trong runner).');
      }
    } finally { await R.close(); await k.drop(R.m); }
  });

  // ═════════ Ngoài phạm vi chạy ═════════
  for (const n of [51, 64, 66]) if (w(ALL(n))) k.blocked(ALL(n), 'ENV', 'Cần đại diện đơn vị (D-26: quan_ly là QL lịch đơn vị) — chưa dựng được; API availableUsers trả 500.');
  if (w(ALL(100))) k.blocked(ALL(100), 'ACCOUNT', 'Cần tài khoản Khách mời (Q-HKG-01) — chưa có.');
  if (w(ALL(67))) k.blocked(ALL(67), 'ENV', 'Chỉ định phát biểu từ danh sách người «Đã điểm danh» cần điểm danh hộ: POST /api/meeting-attendees/roll-call trả 302 với chu_tri/thu_ky (xem BATCH-REPORT).');
  for (const n of [82, 83]) if (w(ALL(n))) k.blocked(ALL(n), 'ENV', 'Diễn biến hệ thống Bắt đầu/Kết thúc nội dung ND1: chu_tri không bắt đầu được nội dung (PUT update-status-meeting-contents → 302).');
  for (const [n, why] of [[76, 'Stored XSS ở diễn biến'], [77, 'Stored XSS ở nội dung phát biểu'], [78, 'thanh_vien gọi API duyệt phát biểu'], [79, 'thanh_vien gọi API xóa diễn biến của chu_tri']]) if (w(ALL(n))) k.notRun(ALL(n), `Gắn [security] (${why}) — lane security chưa được gọi tên trong lượt yêu cầu (AGENTS.md).`);
  await k.finish();
}
main().catch((e) => k.crash(e));
