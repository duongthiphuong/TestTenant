/**
 * Chạy P1 sheet «Màn chờ» wave 3 HKG (iMeeting stag). Phiên dựng bằng API admin (D-25, giờ VN), mỗi nhóm trạng thái một phiên riêng.
 * Không chạy: MC_91 (Stored XSS — nhóm security chưa được gọi tên) · MC_103 (cần phiên Chờ duyệt: chưa có API dựng → BLOCKED DATA).
 *   node --use-system-ca projects/HKG/run-wave3-mc-p1.js        (ONLY=HKG_MC_27,… để chạy lại vài case)
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `wave3-mc-p1${process.env.ONLY ? '-rerun' : ''}-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = (...ids) => !ONLY || ids.some((i) => ONLY.has(i));
const results = [], created = [], CLEAN = [];
let ADM = null;
const FP = { url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(), accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'quan_ly'] };
const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8');
function rec(id, status, o = {}) { results.push({ id, status, ...o, actual: san(o.actual), time: new Date().toISOString() }); console.log(`[${status}] ${id} — ${san(o.summary || '').slice(0, 170)}`); save(); }
async function shot(page, id, name) {
  const dir = path.join(OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`); await page.screenshot({ path: p }).catch(() => null);
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const text = async (page) => san(await L.bodyText(page));
const sched = (id) => `${L.BASE}/admin/meetings/scheduler?meetingId=${id}`;
async function openWait(page, id) { await page.goto(sched(id), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await page.waitForTimeout(3500); }
async function block(page) { const t = await text(page); const i = t.indexOf('Thông tin người tham dự'); const j = t.indexOf('Nội dung phiên họp', i); return i < 0 ? '(không thấy khối)' : t.slice(i, j > i ? j : i + 400); }
async function infoBlock(page) { const t = await text(page); const i = t.indexOf('Thông tin phiên họp'); const j = t.indexOf('Thông tin người tham dự', i); return i < 0 ? '' : t.slice(i, j > i ? j : i + 500); }
const btnsOf = async (page) => (await L.buttonsOf(page)).filter((b) => /Xác nhận tham gia|Ủy quyền thay mặt|Chỉnh sửa người thay mặt|Báo vắng|Tham gia phiên họp|Đồng ý ủy quyền|Từ chối ủy quyền/.test(b));
const counters = async (page) => {
  const t = await text(page);
  const m = t.match(/Tổng:\s*(\d+)\s*Tham gia:\s*(\d+)\/(\d+)\s*Vắng mặt:\s*(\d+)\/(\d+)\s*Chưa phản hồi:\s*(\d+)\/(\d+)/);
  return m ? { tong: +m[1], thamGia: +m[2], vang: +m[4], chua: +m[6], mau: +m[3] } : null;
};
async function openParticipants(page) { await page.getByText('Thành phần tham dự').first().click().catch(() => null); await page.waitForTimeout(2500); }
const toast = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.ant-form-item-explain-error')].map((e) => e.innerText.trim()).filter(Boolean).join(' | ')).then(san);
async function sendAbsence(page, reason) {
  await L.waitClick(page, /Báo vắng/); await page.waitForTimeout(1500);
  const ta = page.locator('[role=dialog] textarea, .ant-modal textarea').last();
  if (reason != null && await ta.count()) await ta.fill(reason);
  await L.dlgBtn(page, /^Gửi$/); await page.waitForTimeout(2500);
}
const fails = (c) => Object.entries(c).filter(([, v]) => !v).map(([k]) => k).join(',');
const grade = (id, c, okMsg, extra = {}) => { const ok = Object.values(c).every(Boolean); rec(id, ok ? 'PASS' : 'FAIL', { summary: ok ? okMsg : 'Lệch: ' + fails(c), checks: c, ...extra }); };
const tool = (id, e) => rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 140) });

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A'); ADM = adm; const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'quan_ly']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  const tpl = await L.findTemplate(adm);
  const ouItems = ((await adm.api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
  const ou = ouItems.find((o) => o.code === L.OU_CODE) || ouItems.find((o) => /Công nghệ thông tin|CNTT/i.test(o.displayName || o.name || '')) || null;
  if (!ou) console.log('WARN: không tìm thấy OU', L.OU_CODE, '— seed không gắn đơn vị');
  const team = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'];
  const seed = async (tag, o = {}) => { const m = await L.seedMeeting(adm, ids, tpl, { tag, tomorrow: { hh: 9 }, durMin: 120, attendees: team, ...o }); created.push({ id: m.id, title: m.title }); return m; };
  const withUnit = ou ? { unit: { type: 2, id: ou.id } } : {};
  const as = async (alias, fn) => { const s = await L.login(browser, alias); try { return await fn(s.page, s); } finally { await s.ctx.close().catch(() => null); } };

  // ───────── S1: phiên nguyên vẹn (đọc) ─────────
  if (want('HKG_MC_02', 'HKG_MC_09', 'HKG_MC_10', 'HKG_MC_11', 'HKG_MC_18', 'HKG_MC_22', 'HKG_MC_58', 'HKG_MC_86', 'HKG_MC_37')) {
    const S1 = await seed('MC_S1', withUnit);
    if (want('HKG_MC_02')) try {
      await as('thanh_vien', async (p) => {
        await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000);
        await p.getByText(S1.title).first().click().catch(() => null); await p.waitForTimeout(4000);
        const fromHome = p.url();
        await p.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
        const evn = p.locator('.e-appointment').filter({ hasText: S1.title }).first();
        const has = await evn.count(); if (has) { await evn.dblclick().catch(() => null); await p.waitForTimeout(4000); }
        const fromCal = p.url();
        const idOf = (u) => (u.match(/meetingId=([^&]+)/) || [])[1];
        const ev = [await shot(p, 'HKG_MC_02', 'tu-lich')];
        grade('HKG_MC_02', { thayTrenLich: !!has, cungMeetingId: !!idOf(fromCal) && idOf(fromCal) === idOf(fromHome) && idOf(fromHome) === S1.id, hienTieuDe: (await text(p)).includes(S1.title) }, 'Mở từ Lịch họp cá nhân → đúng phiên, cùng meetingId với thẻ Trang chủ', { actual: `idTrangChu==idLich==idPhiên: ${idOf(fromCal) === idOf(fromHome)}`, evidence: ev });
      });
    } catch (e) { tool('HKG_MC_02', e); }
    for (const [id, who] of [['HKG_MC_09', 'chu_tri'], ['HKG_MC_10', 'thu_ky'], ['HKG_MC_11', 'ho_tro']]) if (want(id)) try {
      await as(who, async (p) => {
        await openWait(p, S1.id);
        const t = await text(p); const b = await btnsOf(p); const info = await infoBlock(p);
        const ev = [await shot(p, id, 'man-cho')];
        grade(id, { coTieuDe: t.includes(S1.title), coKhoiThongTin: /Chủ trì.*Thư ký.*Địa điểm/.test(info), coKhoiNguoiThamDu: /Thông tin người tham dự/.test(t), co3Nut: ['Xác nhận tham gia', 'Ủy quyền thay mặt', 'Báo vắng'].every((x) => b.includes(x)) }, `${who} mở màn chờ: xem đủ khối + 3 nút`, { actual: `nút: ${b.join('/')} | thông tin: ${info.slice(0, 200)}`, evidence: ev });
      });
    } catch (e) { tool(id, e); }
    if (want('HKG_MC_18', 'HKG_MC_22', 'HKG_MC_58', 'HKG_MC_86', 'HKG_MC_37')) try {
      await as('thanh_vien', async (p) => {
        await openWait(p, S1.id);
        if (want('HKG_MC_18')) {
          const info = await infoBlock(p); const ev = [await shot(p, 'HKG_MC_18', 'thong-tin')];
          grade('HKG_MC_18', { chuTri: /Chủ trì\s*QA-AUTOTEST Chủ trì/.test(info), thuKy: /Thư ký\s*QA-AUTOTEST Thư ký/.test(info), diaDiem: /Địa điểm\s*Phòng họp/.test(info), batDauDinhDang: /Thời gian bắt đầu\s*\d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}/.test(info), ketThucDinhDang: /Thời gian kết thúc\s*\d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}/.test(info), nguoiTao: /Người tạo\s*admin/.test(info), giayMoiTrong: /Giấy mời\s*$/.test(info.trim()) }, 'Khối Thông tin phiên họp đúng nhãn và định dạng', { actual: info.slice(0, 420), evidence: ev });
        }
        if (want('HKG_MC_22')) {
          const b = await block(p); const ev = [await shot(p, 'HKG_MC_22', 'nguoi-tham-du')];
          grade('HKG_MC_22', { ten: /Người tham dự\s*QA-AUTOTEST Thành viên/.test(b), chuaPhanHoi: /Trạng thái tham gia\s*Chưa phản hồi/.test(b), khongLyDo: !/Lý do vắng mặt/.test(b), khongNguoiThayMat: !/Người thay mặt|Người được ủy quyền/.test(b) }, 'Khối Thông tin người tham dự mặc định: tên, «Chưa phản hồi», không lý do / không người thay mặt', { actual: b.slice(0, 300), evidence: ev });
        }
        if (want('HKG_MC_58')) {
          await openParticipants(p); const t = await text(p); const c = await counters(p); const ev = [await shot(p, 'HKG_MC_58', 'thanh-phan')];
          const hasSearch = (await p.locator('input[placeholder*="Tìm kiếm theo tên"]').count()) > 0;
          grade('HKG_MC_58', { oTimKiem: hasSearch, boDem: !!c, tongDungSo: !!c && c.tong === 5, chuaPhanHoiBang5: !!c && c.chua === 5, coCotTrangThai: /Người tham dự\s*Vai trò\s*Trạng thái/.test(t) }, 'Thành phần tham dự mặc định: ô tìm kiếm, bộ đếm Tổng/Tham gia/Vắng mặt/Chưa phản hồi', { actual: `bộ đếm: ${JSON.stringify(c)} | ${t.slice(t.indexOf('Lọc theo vai trò'), t.indexOf('Lọc theo vai trò') + 260)}`, evidence: ev });
        }
        if (want('HKG_MC_86')) {
          await openWait(p, S1.id);
          await p.getByText('QA-AUTOTEST ND1 MC_S1').first().click().catch(() => null); await p.waitForTimeout(2500);
          const t = await text(p); const ev = [await shot(p, 'HKG_MC_86', 'nd1')];
          grade('HKG_MC_86', { tieuDeND1: t.includes('QA-AUTOTEST ND1 MC_S1'), thoiGianDinhDang: /\d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}/.test(t), coMucChuongTrinh: /Chương trình/.test(t) }, 'Chọn ND1 ở menu trái → tiêu đề, thời gian, chương trình', { actual: t.slice(t.indexOf('QA-AUTOTEST ND1 MC_S1'), t.indexOf('QA-AUTOTEST ND1 MC_S1') + 300), evidence: ev });
        }
        if (want('HKG_MC_37')) {
          await openWait(p, S1.id);
          const before = await block(p); await sendAbsence(p, ''); const tt = await toast(p); const after = await block(p); const ev = [await shot(p, 'HKG_MC_37', 'sau-gui-trong')];
          grade('HKG_MC_37', { baoLoiBatBuoc: /không được để trống|bắt buộc|trống/i.test(tt) || /không được để trống|bắt buộc/i.test(await text(p)), trangThaiKhongDoi: /Chưa phản hồi/.test(after) && /Chưa phản hồi/.test(before) }, 'Báo vắng để trống → báo lỗi bắt buộc, không đổi trạng thái', { actual: `thông báo: ${tt || '(không có toast)'} | trạng thái sau: ${after.slice(0, 160)}`, evidence: ev, notes: '[chữ thông báo: PENDING Q-HKG-107] chép nguyên văn ở actual.' });
        }
      });
    } catch (e) { for (const id of ['HKG_MC_18', 'HKG_MC_22', 'HKG_MC_58', 'HKG_MC_86', 'HKG_MC_37']) if (want(id) && !results.find((r) => r.id === id)) tool(id, e); }
  }

  // ───────── S2: MC_27 (chu_tri thấy thanh_vien Tham gia, bộ đếm +1) ─────────
  if (want('HKG_MC_27')) try {
    const S = await seed('MC_27'); const ct = await L.login(browser, 'chu_tri');
    await openWait(ct.page, S.id); await openParticipants(ct.page); const c0 = await counters(ct.page);
    await as('thanh_vien', async (p) => { await openWait(p, S.id); await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); });
    await openWait(ct.page, S.id); await openParticipants(ct.page); const c1 = await counters(ct.page); const t = await text(ct.page); const ev = [await shot(ct.page, 'HKG_MC_27', 'chu-tri')];
    grade('HKG_MC_27', { boDemTangDung1: !!c0 && !!c1 && c1.thamGia === c0.thamGia + 1, chuaGiam1: !!c0 && !!c1 && c1.chua === c0.chua - 1, dongThanhVienThamGia: /QA-AUTOTEST Thành viên[^]{0,120}Tham gia/.test(t) }, 'chu_tri thấy thanh_vien «Tham gia», bộ đếm +1', { actual: `trước ${JSON.stringify(c0)} → sau ${JSON.stringify(c1)}`, evidence: ev }); await ct.ctx.close();
  } catch (e) { tool('HKG_MC_27', e); }

  // ───────── S3: MC_28 (vắng → xác nhận lại) ─────────
  if (want('HKG_MC_28')) try {
    const S = await seed('MC_28');
    await as('thanh_vien', async (p) => {
      await openWait(p, S.id); await sendAbsence(p, `QA-AUTOTEST MC_28 ${L.RUN_ID} vắng`); const b0 = await block(p);
      await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); const b1 = await block(p); const ev = [await shot(p, 'HKG_MC_28', 'sau-xac-nhan')];
      grade('HKG_MC_28', { truocLaVang: /Vắng mặt/.test(b0) && /Lý do vắng mặt/.test(b0), sauThamGia: /Trạng thái tham gia\s*Tham gia/.test(b1), khongConLyDo: !/Lý do vắng mặt/.test(b1) }, 'Đã Báo vắng → Xác nhận tham gia → «Tham gia», lý do không còn', { actual: `trước: ${b0.slice(0, 150)} | sau: ${b1.slice(0, 150)}`, evidence: ev });
    });
  } catch (e) { tool('HKG_MC_28', e); }

  // ───────── S4: MC_29 (ủy quyền → xác nhận → hủy ủy quyền) ─────────
  async function delegateTo(p) {
    await L.waitClick(p, /Ủy quyền thay mặt/); await p.waitForTimeout(2200);
    const s = p.locator('input[placeholder="Tìm kiếm theo tên"]').last();
    if (await s.count()) { await s.fill('QA-AUTOTEST Người được'); await s.press('Enter'); await p.waitForTimeout(2500); }
    const dr = p.locator('.ant-drawer-right').last();
    if (!(await dr.getByText(/QA-AUTOTEST Người được ủy quyền/).first().isVisible().catch(() => false))) { await dr.getByText(/Danh sách cá nhân/).first().click().catch(() => null); await p.waitForTimeout(2000); }
    const ok = await p.evaluate(() => { const el = [...document.querySelectorAll('.ant-drawer-right *')].filter((e) => e.children.length === 0 && /QA-AUTOTEST Người được ủy quyền/.test(e.textContent)).pop(); let n = el; for (let i = 0; i < 8 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { b[b.length - 1].click(); return true; } n = n.parentElement; } return false; });
    await p.waitForTimeout(1200); await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(3000); return ok;
  }
  const delegatedOnCalendar = async (title) => as('nguoi_uy_quyen', async (np) => { await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await np.waitForTimeout(3500); return (await np.locator('.e-appointment').filter({ hasText: title }).count()) > 0; });
  if (want('HKG_MC_29', 'HKG_MC_53')) {
    for (const [id, how] of [['HKG_MC_29', 'xacnhan'], ['HKG_MC_53', 'baovang']]) if (want(id)) try {
      const S = await seed(id.replace('HKG_', ''));
      await as('thanh_vien', async (p) => {
        await openWait(p, S.id); const picked = await delegateTo(p); const b0 = await block(p); const onCal0 = await delegatedOnCalendar(S.title);
        await openWait(p, S.id);
        if (how === 'xacnhan') { await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(1500); await shot(p, id, 'popup-xac-nhan'); await L.waitClick(p, /^Đồng ý$/); await p.waitForTimeout(3000); } else { await L.waitClick(p, /Báo vắng/); await p.waitForTimeout(1500); await shot(p, id, 'sau-bam-bao-vang'); const dlgTxt = san(await p.evaluate(() => [...document.querySelectorAll('.ant-modal-content,.ant-popover-inner,[role=dialog]')].filter((e) => e.offsetParent).map((e) => e.innerText.replace(/s+/g, ' ')).join(' || ').slice(0, 300))); console.log('MC_53 hộp thoại:', dlgTxt); if (!(await p.locator('textarea:visible').count())) { await L.waitClick(p, /Đồng ý/); await p.waitForTimeout(2000); await shot(p, id, 'sau-dong-y-xac-nhan'); } const ta = p.locator('textarea:visible').last(); if (await ta.count()) { await ta.fill(`QA-AUTOTEST MC_53 ${L.RUN_ID} vắng`); await L.dlgBtn(p, /^Gửi$/); await p.waitForTimeout(2500); } }
        await openWait(p, S.id); const b1 = await block(p); const tt = await toast(p); const onCal1 = await delegatedOnCalendar(S.title); const ev = [await shot(p, id, 'sau')];
        if (how === 'xacnhan') grade(id, { daUyQuyenTruoc: picked && /Người thay mặt/.test(b0), nguoiNhanCoLichTruoc: onCal0, sauThamGia: /Trạng thái tham gia\s*Tham gia/.test(b1), huyUyQuyen: !/Người thay mặt/.test(b1), nguoiNhanMatLich: !onCal1 }, 'Đã ủy quyền → Xác nhận tham gia → ủy quyền hủy, người nhận mất phiên trên lịch', { actual: `trước: ${b0.slice(0, 160)} | sau: ${b1.slice(0, 160)} | lịch người nhận trước/sau: ${onCal0}/${onCal1}`, evidence: ev, notes: '[PENDING Q-HKG-112] cách hủy ủy quyền (có/không thông báo cho người nhận) chép ở actual.' });
        else rec(id, 'RECORDED', { summary: 'Ghi nhận (spec chưa chốt: hủy ủy quyền hay chặn): sau Báo vắng khi đã ủy quyền', actual: `trước: ${b0.slice(0, 160)} | sau: ${b1.slice(0, 200)} | thông báo: ${tt || 'không'} | lịch người nhận trước/sau: ${onCal0}/${onCal1}`, evidence: ev });
      });
    } catch (e) { tool(id, e); }
  }

  // ───────── S6: MC_52 · MC_54 · MC_56 · MC_100 (báo vắng) ─────────
  if (want('HKG_MC_52', 'HKG_MC_54', 'HKG_MC_56', 'HKG_MC_100')) try {
    const S = await seed('MC_52', withUnit); const reason = `QA-AUTOTEST MC_52 ${L.RUN_ID} đi công tác`;
    await as('thanh_vien', async (p) => {
      await openWait(p, S.id); await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500);
      const bt = await btnsOf(p); const joinBefore = bt.includes('Tham gia phiên họp');
      await sendAbsence(p, reason); const b1 = await block(p); const bt1 = await btnsOf(p); const ev = [await shot(p, 'HKG_MC_52', 'sau-bao-vang')];
      if (want('HKG_MC_52')) grade('HKG_MC_52', { truocCoNutThamGia: joinBefore, sauVang: /Vắng mặt/.test(b1), anNutThamGiaPhien: !bt1.includes('Tham gia phiên họp') }, 'Đã Tham gia → Báo vắng → vắng mặt, nút «Tham gia phiên họp» ẩn', { actual: `trước: ${bt.join('/')} | sau: ${bt1.join('/')} | ${b1.slice(0, 160)}`, evidence: ev });
    });
    if (want('HKG_MC_54')) await as('chu_tri', async (p) => {
      await openWait(p, S.id); await openParticipants(p);
      await p.getByText('QA-AUTOTEST Thành viên').last().click().catch(() => null); await p.waitForTimeout(2500);
      const t = await text(p); const ev = [await shot(p, 'HKG_MC_54', 'chi-tiet')];
      grade('HKG_MC_54', { thayVang: /QA-AUTOTEST Thành viên[^]{0,200}Vắng mặt/.test(t), thayLyDo: t.includes(reason) }, 'chu_tri thấy thanh_vien vắng + lý do ở chi tiết Thành phần tham dự', { actual: t.slice(Math.max(0, t.indexOf('Thành phần tham dự') + 20), t.indexOf('Thành phần tham dự') + 520), evidence: ev });
    });
    for (const [id, who] of [['HKG_MC_56', 'admin_A'], ['HKG_MC_100', 'quan_ly']]) if (want(id)) await as(who, async (p) => {
      await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
      await p.locator('button:has(.anticon-bell)').first().click().catch(() => null); await p.waitForTimeout(3000);
      const t = await text(p); const ev = [await shot(p, id, 'chuong')];
      const hit = t.includes(reason);
      if (hit) rec(id, 'PASS', { summary: `${who} nhận thông báo kèm lý do vắng`, actual: t.slice(t.indexOf('QA-AUTOTEST MC_52') - 60, t.indexOf('QA-AUTOTEST MC_52') + 160), evidence: ev });
      else if (id === 'HKG_MC_100') rec(id, 'BLOCKED', { blockedCause: 'ENV', summary: 'quan_ly không nhận thông báo; tiên quyết D-26 (QL lịch đơn vị) chưa dựng được — cần dev (xem BATCH-REPORT P0)', evidence: ev });
      else rec(id, 'BLOCKED', { blockedCause: 'SPEC', summary: 'Không thấy thông báo kèm lý do ở chuông của người tạo — kênh thông báo chưa chốt (Q-HKG-109), không chấm', actual: `chuông: ${t.slice(0, 200)}`, evidence: ev, notes: 'Quan sát: chuông admin chỉ có «[Đã duyệt] Phiên họp …»; không có thông báo báo vắng. Nếu BA chốt «phải có thông báo chuông» thì đây là FAIL.' });
    });
  } catch (e) { for (const id of ['HKG_MC_52', 'HKG_MC_54', 'HKG_MC_56', 'HKG_MC_100']) if (want(id) && !results.find((r) => r.id === id)) tool(id, e); }

  // ───────── S7: MC_59 (bộ đếm: 1 Tham gia + 1 Vắng + 1 đơn vị) ─────────
  if (want('HKG_MC_59')) try {
    const S = await seed('MC_59', withUnit);
    await as('thanh_vien', async (p) => { await openWait(p, S.id); await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); });
    await as('ho_tro', async (p) => { await openWait(p, S.id); await sendAbsence(p, `QA-AUTOTEST MC_59 ${L.RUN_ID} vắng`); });
    await as('chu_tri', async (p) => {
      await openWait(p, S.id); await openParticipants(p); const c = await counters(p); const ev = [await shot(p, 'HKG_MC_59', 'bo-dem')];
      grade('HKG_MC_59', { tong5: !!c && c.tong === 5, thamGia1: !!c && c.thamGia === 1, vang1: !!c && c.vang === 1, chua3: !!c && c.chua === 3 }, 'Bộ đếm: Tham gia 1/5 · Vắng mặt 1/5 · Chưa phản hồi 3/5', { actual: JSON.stringify(c), evidence: ev });
    });
  } catch (e) { tool('HKG_MC_59', e); }

  rec('HKG_MC_91', 'NOT_RUN', { summary: 'Stored XSS ở lý do vắng — nhóm security chưa được gọi tên trong lượt yêu cầu (AGENTS.md).' });
  rec('HKG_MC_103', 'BLOCKED', { blockedCause: 'DATA', summary: 'Cần phiên ở trạng thái Chờ duyệt: chưa có API dựng (chỉ có create-and-approve-publish); dựng qua UI «Gửi duyệt» sẽ chạy cùng nhóm Vòng đời. Cần dev: endpoint tạo + gửi duyệt, hoặc chạy tay một phiên.' });

  // ───────── dọn ─────────
  for (const m of created) { const r = await L.cleanupMeeting(adm, m.id, m.title); CLEAN.push({ title: m.title.replace(/\s\d{12}$/, ' <RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); }
  const sweep = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${L.RUN_ID}')&$select=Id`);
  CLEAN.push({ sweepSauCung: ((sweep.json && sweep.json.value) || []).length });
  FP.finished = new Date().toISOString(); save(); await browser.close();
  console.log(OUT); console.table(results.map((r) => ({ id: r.id, status: r.status, cause: r.blockedCause || '' }))); console.log(JSON.stringify(CLEAN));
}
main().catch(async (e) => {
  console.error(san(e && e.stack || e));
  try { if (ADM) for (const m of created) { if (CLEAN.some((c) => c.id === m.id)) continue; const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, ...r }); } } catch (x) { console.error('cleanup lỗi', san(x.message)); }
  save(); process.exit(1);
});
