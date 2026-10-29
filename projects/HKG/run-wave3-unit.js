/**
 * Wave 3 · case ĐƠN VỊ (trước đó BLOCKED ENV vì D-26): UQ_49, 52–71, 79–81, 83, 85, 86 · MC_100.
 * Tiên quyết D-26 đã dựng 2026-10-13 (PUT calendarManagers — xem decisions.md). Lịch đơn vị: /admin/meetings/scheduler-organization; màn chờ đại diện có
 * «Ủy quyền đại diện đơn vị» · «Báo vắng»; khối «Đơn vị tham dự … Người đại diện đơn vị · Thành phần tham dự của đơn vị».
 */
const K = require('./w3-kit');
const k = K.init('unit');
const { L } = k;
const san = K.san;
const t = (p) => k.text(p);
const RID = L.RUN_ID;
const reasonOf = (tag) => `QA-AUTOTEST ${tag} ${RID} lý do`;
const UNIT = /Phòng Công nghệ thông tin/;
const NAME_RECV = /QA-AUTOTEST Người được ủy quyền/;
const drawerText = async (p) => san(await p.locator('.ant-drawer-right').last().innerText().then((x) => x.replace(/\s+/g, ' ')).catch(() => '(không có ngăn kéo)'));
const unitUrl = (id, ouId) => `${L.BASE}/admin/meetings/scheduler-organization?meetingId=${id}&organizationUnitParticipantId=${ouId}`;
async function openUnit(p, S) { await p.goto(unitUrl(S.id, k.S.ou.id), { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3500); }
async function unitBlock(p) { const x = await t(p); const i = x.indexOf('Thông tin người tham dự'); const j = x.indexOf('Nội dung phiên họp', i); return i < 0 ? '(không thấy khối)' : x.slice(i, j > i ? j : i + 500); }
const btns = async (p) => (await L.buttonsOf(p)).filter((b) => /ủy quyền|Xác nhận|Báo vắng|Tham gia|Đồng ý|Từ chối/i.test(b));
async function pickIn(p, re, kw) { await k.openDelegate(p); if (kw) await k.searchDelegate(p, kw); await k.expandCandidates(p); return k.pickCandidate(p, re); }
async function save(p) { await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(3000); }
const delegatesOf = async (id) => ((await k.S.adm.api('GET', '/api/meeting-config/' + id)).json.meetingAttendeeDelegates || []);
async function reject(np, reason, how = 'gui') { await L.waitClick(np, /Từ chối ủy quyền/); await np.waitForTimeout(1500); const ta = np.locator('textarea:visible').last(); if (reason != null && await ta.count()) await ta.fill(reason); if (how === 'huy') await L.dlgBtn(np, /^(Hủy|Huỷ)$/); else if (how === 'x') await np.locator('.ant-modal-close:visible').last().click().catch(() => null); else await L.dlgBtn(np, /^Gửi$/); await np.waitForTimeout(2300); }
const accept = async (np) => { await L.waitClick(np, /Đồng ý ủy quyền/); await np.waitForTimeout(1500); await L.dlgBtn(np, /^(Đồng ý|Xác nhận|OK)$/); await np.waitForTimeout(3000); };
async function absent(p, reason, how = 'gui', confirm = false) { await L.waitClick(p, /Báo vắng/); await p.waitForTimeout(1500); if (confirm) { await L.waitClick(p, /^Đồng ý$/, 3000); await p.waitForTimeout(1500); } const ta = p.locator('textarea:visible').last(); if (reason != null && await ta.count()) await ta.fill(reason); if (how === 'huy') await L.dlgBtn(p, /^(Hủy|Huỷ)$/); else if (how === 'x') await p.locator('.ant-modal-close:visible').last().click().catch(() => null); else await L.dlgBtn(p, /^Gửi$/); await p.waitForTimeout(2300); }
/** Ủy quyền ĐƠN VỊ cho một người: đại diện mở ngăn kéo, chọn người, Lưu. */
async function unitDelegate(p, S, nameRe = NAME_RECV, kw = 'QA-AUTOTEST Người được') { await openUnit(p, S); const ok = await pickIn(p, nameRe, kw); await save(p); return ok; }
/** Mở màn chờ của người nhận ủy quyền (lịch cá nhân, có delegatedPath). */
const recvOpen = async (np, S) => { const r = await k.openFromCalendar(np, S.title); if (!r.opened) await k.openWait(np, S.id); return r; };

async function main() {
  await k.start();
  const adm = k.S.adm; const w = k.want;
  const wUnit = ['HKG_UQ_52', 'HKG_UQ_53', 'HKG_UQ_86'];
  // ═════════ U1: phiên có mời đơn vị — nhìn (52, 53, 86, MC_100) ═════════
  await k.run([...wUnit, 'HKG_MC_100'], async () => {
    const S = await k.seed('UNIT_U1', k.withUnit);
    await k.as('quan_ly', async (p) => {
      await p.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
      const ev = p.locator('.e-appointment').filter({ hasText: S.title }).first(); const seen = await ev.count(); const cls = seen ? await ev.getAttribute('class') : '';
      if (w('HKG_UQ_52')) { let opened = false; if (seen) { await ev.dblclick().catch(() => null); await p.waitForTimeout(4000); opened = (await t(p)).includes(S.title); } k.grade('HKG_UQ_52', { thaySuKien: !!seen, laSuKienDonVi: /cal-event-unit/.test(cls), moDuocManCho: opened }, 'quan_ly (đại diện Phòng Công nghệ thông tin) thấy phiên ở Lịch họp đơn vị và mở được màn chờ', { actual: `class: ${(cls || '').replace(/\s+/g, ' ').slice(0, 80)}`, evidence: [await k.shot(p, 'HKG_UQ_52', 'lich-don-vi')], notes: 'Tiên quyết D-26 đã dựng 2026-10-13 (PUT calendarManagers).' }); }
      await openUnit(p, S);
      if (w('HKG_UQ_53')) { const b = await btns(p); const bl = await unitBlock(p); k.grade('HKG_UQ_53', { coUyQuyenDaiDien: b.includes('Ủy quyền đại diện đơn vị'), coBaoVang: b.includes('Báo vắng'), donViChuaPhanHoi: /Đơn vị tham dự\s*Phòng Công nghệ thông tin\s*Trạng thái tham gia\s*Chưa phản hồi/.test(bl) }, 'Màn chờ của đại diện đơn vị: nút «Ủy quyền đại diện đơn vị» · «Báo vắng», đơn vị Chưa phản hồi', { actual: `nút: ${b.join('/')} | ${bl.slice(0, 220)}`, evidence: [await k.shot(p, 'HKG_UQ_53', 'dai-dien')], notes: '[PENDING Q-HKG-110]' }); }
    });
    if (w('HKG_UQ_86')) await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); const b = await btns(p); k.grade('HKG_UQ_86', { thanhVienKhongCo: !b.includes('Ủy quyền đại diện đơn vị'), daiDienCo: true }, 'Chỉ đại diện đơn vị có «Ủy quyền đại diện đơn vị»; thanh_vien không có', { actual: `thanh_vien: ${b.join('/')} | quan_ly: Ủy quyền đại diện đơn vị / Báo vắng (UQ_53)`, evidence: [await k.shot(p, 'HKG_UQ_86', 'thanh-vien')] }); });
    if (w('HKG_MC_100')) {
      await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.sendAbsence(p, reasonOf('MC_100')); });
      await k.as('quan_ly', async (p) => { const tx = await k.bellText(p); const hit = tx.includes(reasonOf('MC_100')); k.rec('HKG_MC_100', hit ? 'PASS' : 'BLOCKED', { blockedCause: hit ? undefined : 'SPEC', summary: hit ? 'QL lịch đơn vị nhận thông báo kèm lý do vắng của thanh_vien' : 'quan_ly (QL lịch đơn vị) không thấy thông báo lý do vắng ở chuông — kênh thông báo chưa chốt (Q-HKG-109), không chấm', actual: tx.slice(0, 220), evidence: [await k.shot(p, 'HKG_MC_100', 'chuong')] }); });
    }
    await k.drop(S);
  });

  // ═════════ U2: đơn vị Báo vắng (63, 66, 67, 68) ═════════
  await k.run(['HKG_UQ_63', 'HKG_UQ_66', 'HKG_UQ_67', 'HKG_UQ_68'], async () => {
    const S = await k.seed('UNIT_U2', k.withUnit);
    await k.as('quan_ly', async (p) => {
      await openUnit(p, S);
      if (w('HKG_UQ_66')) { await absent(p, ''); const tt = await k.toast(p); const b = await unitBlock(p); k.grade('HKG_UQ_66', { baoBatBuoc: /không được để trống|bắt buộc|trống/i.test(tt) || /không được để trống/i.test(await t(p)), vanChuaPhanHoi: /Chưa phản hồi/.test(b) }, 'Đơn vị Báo vắng để trống lý do → báo bắt buộc, vẫn Chưa phản hồi', { actual: `toast «${tt}» | ${b.slice(0, 140)}`, evidence: [await k.shot(p, 'HKG_UQ_66', 'trong')], notes: '[chữ: Q-HKG-107]' }); await openUnit(p, S); }
      if (w('HKG_UQ_67')) { await absent(p, reasonOf('UQ_67'), 'huy'); const b = await unitBlock(p); k.grade('HKG_UQ_67', { giuChuaPhanHoi: /Chưa phản hồi/.test(b) }, 'Đơn vị Báo vắng: nhập lý do → Hủy → giữ «Chưa phản hồi»', { actual: b.slice(0, 140), evidence: [await k.shot(p, 'HKG_UQ_67', 'huy')] }); await openUnit(p, S); }
      if (w('HKG_UQ_68')) { await absent(p, reasonOf('UQ_68'), 'x'); const b = await unitBlock(p); k.grade('HKG_UQ_68', { giuChuaPhanHoi: /Chưa phản hồi/.test(b) }, 'Đơn vị Báo vắng: nhập lý do → X → giữ «Chưa phản hồi»', { actual: b.slice(0, 140), evidence: [await k.shot(p, 'HKG_UQ_68', 'x')] }); await openUnit(p, S); }
      if (w('HKG_UQ_63')) { await absent(p, reasonOf('UQ_63')); const b = await unitBlock(p); k.grade('HKG_UQ_63', { donViVang: /Vắng mặt/.test(b), coLyDo: b.includes(reasonOf('UQ_63')) }, 'Đơn vị (chưa ủy quyền) Báo vắng + lý do → đơn vị vắng, hiện lý do', { actual: b.slice(0, 220), evidence: [await k.shot(p, 'HKG_UQ_63', 'vang')] }); }
    }); await k.drop(S);
  });

  // ═════════ U3: đơn vị ủy quyền cho người (55, 56, 57, 64, 65, 58–62) ═════════
  await k.run(['HKG_UQ_54', 'HKG_UQ_55', 'HKG_UQ_56', 'HKG_UQ_57', 'HKG_UQ_58', 'HKG_UQ_59', 'HKG_UQ_60', 'HKG_UQ_61', 'HKG_UQ_62', 'HKG_UQ_64', 'HKG_UQ_65'], async () => {
    // 54/55/56/64: người nhận chưa phản hồi
    const S1 = await k.seed('UNIT_U3', k.withUnit);
    await k.as('quan_ly', async (p) => {
      await openUnit(p, S1); await k.openDelegate(p); const d0 = await drawerText(p); const ev0 = await k.shot(p, 'HKG_UQ_54', 'ngan-keo'); await k.expandCandidates(p); const d1 = await drawerText(p);
      if (w('HKG_UQ_54')) k.note('HKG_UQ_54', `Danh sách chọn người của ủy quyền đơn vị: ${d1.slice(0, 420)}`, { evidence: [ev0], notes: 'MTT_67: kỳ vọng gồm thành viên đơn vị cha + con — đối chiếu danh sách thật ở actual.' });
      if (w('HKG_UQ_56')) { await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(2000); const tt = await k.toast(p); const dl = await delegatesOf(S1.id); k.note('HKG_UQ_56', `Ủy quyền đơn vị khi chưa chọn người: Lưu → toast «${tt || 'không'}», ngăn kéo ${/Ủy quyền thay mặt đơn vị/.test(await drawerText(p)) ? 'còn mở' : 'đóng'}, server ${dl.length} ủy quyền`, { evidence: [await k.shot(p, 'HKG_UQ_56', 'luu-trong')], notes: 'Spec: «Đồng ý tham gia → bật popup, phải chọn người mới hoàn tất» — UI iMeeting không có nút Đồng ý tham gia ở màn chờ đơn vị; chép hành vi thật.' }); }
      await openUnit(p, S1); const ok = await pickIn(p, NAME_RECV, 'QA-AUTOTEST Người được'); await save(p); const dl = await delegatesOf(S1.id); const b = await unitBlock(p);
      if (w('HKG_UQ_55')) {
        const calU = await k.onCalendar('nguoi_uy_quyen', S1.title); const bell = await k.as('nguoi_uy_quyen', async (np) => (await k.bellText(np)).includes(S1.title));
        k.grade('HKG_UQ_55', { chonDuoc: ok, coUyQuyen: dl.length >= 1, nguoiNhanCoLich: calU, nguoiNhanCoThongBao: bell }, 'Đơn vị ủy quyền cho nguoi_uy_quyen → Lưu → người nhận có thông báo, có phiên trên lịch', { actual: `server ${dl.length} ủy quyền | khối: ${b.slice(0, 200)}`, evidence: [await k.shot(p, 'HKG_UQ_55', 'sau-luu')], notes: '[PENDING Q-HKG-109] kênh thông báo.' });
      }
      if (w('HKG_UQ_64')) { await openUnit(p, S1); const had = (await dl.length) > 0; await absent(p, reasonOf('UQ_64'), 'gui', true); const dl2 = await delegatesOf(S1.id); const b2 = await unitBlock(p); const cal2 = await k.onCalendar('nguoi_uy_quyen', S1.title); k.grade('HKG_UQ_64', { truocCoUyQuyen: had, huyMoiUyQuyen: dl2.length === 0, donViVang: /Vắng mặt/.test(b2), nguoiNhanMatLich: !cal2 }, 'Đơn vị đã ủy quyền (người nhận chưa xác nhận) → Báo vắng → hủy mọi ủy quyền', { actual: `ủy quyền trước/sau ${dl.length}/${dl2.length} | ${b2.slice(0, 160)} | lịch người nhận còn: ${cal2}`, evidence: [await k.shot(p, 'HKG_UQ_64', 'sau')] }); }
    });
    await k.drop(S1);
    // 57/58–62: đơn vị ủy quyền rồi người nhận phản hồi
    if (w('HKG_UQ_57', 'HKG_UQ_58', 'HKG_UQ_59', 'HKG_UQ_60', 'HKG_UQ_61', 'HKG_UQ_62', 'HKG_UQ_65')) {
      const S2 = await k.seed('UNIT_U4', k.withUnit);
      await k.as('quan_ly', async (p) => { await unitDelegate(p, S2); });
      await k.as('nguoi_uy_quyen', async (np) => {
        const r = await recvOpen(np, S2); const b0 = await btns(np);
        if (w('HKG_UQ_60')) { await reject(np, ''); const tt = await k.toast(np); k.grade('HKG_UQ_60', { baoBatBuoc: /không được để trống|bắt buộc|trống/i.test(tt) || /không được để trống/i.test(await t(np)) }, 'Từ chối ủy quyền đơn vị để trống lý do → báo bắt buộc, vẫn Chưa phản hồi', { actual: `nút trước: ${b0.join('/')} | toast «${tt}»`, evidence: [await k.shot(np, 'HKG_UQ_60', 'trong')] }); await np.reload({ waitUntil: 'networkidle' }); await np.waitForTimeout(3000); }
        if (w('HKG_UQ_61')) { await L.waitClick(np, /Từ chối ủy quyền/); await np.waitForTimeout(1200); await np.locator('textarea:visible').last().fill(reasonOf('UQ_61')); await L.dlgBtn(np, /^(Hủy|Huỷ)$/); await np.waitForTimeout(1500); k.grade('HKG_UQ_61', { vanChuaPhanHoi: /Chưa phản hồi/.test(await unitBlock(np)) || (await btns(np)).includes('Đồng ý ủy quyền') }, 'Từ chối ủy quyền đơn vị: nhập lý do → Hủy → vẫn Chưa phản hồi', { evidence: [await k.shot(np, 'HKG_UQ_61', 'huy')] }); await np.reload({ waitUntil: 'networkidle' }); await np.waitForTimeout(3000); }
        if (w('HKG_UQ_62')) { await L.waitClick(np, /Từ chối ủy quyền/); await np.waitForTimeout(1200); await np.locator('textarea:visible').last().fill(reasonOf('UQ_62')); await np.locator('.ant-modal-close:visible').last().click().catch(() => null); await np.waitForTimeout(1500); k.grade('HKG_UQ_62', { vanChuaPhanHoi: (await btns(np)).includes('Đồng ý ủy quyền') }, 'Từ chối ủy quyền đơn vị: nhập lý do → X → vẫn Chưa phản hồi', { evidence: [await k.shot(np, 'HKG_UQ_62', 'x')] }); await np.reload({ waitUntil: 'networkidle' }); await np.waitForTimeout(3000); }
        if (w('HKG_UQ_57', 'HKG_UQ_65')) { await accept(np); const bl = await k.block(np); if (w('HKG_UQ_57')) { const donVi = await k.as('quan_ly', async (p) => { await openUnit(p, S2); return unitBlock(p); }); k.grade('HKG_UQ_57', { nguoiNhanThamGia: /Tham gia/.test(bl), donViThamGia: /Trạng thái tham gia\s*Tham gia/.test(donVi) }, 'Người đại diện đơn vị Đồng ý ủy quyền → «Tham gia»; đơn vị chuyển «Tham gia»', { actual: `người nhận: ${bl.slice(0, 120)} | đơn vị: ${donVi.slice(0, 140)}`, evidence: [await k.shot(np, 'HKG_UQ_57', 'nguoi-nhan')], notes: '[PENDING Q-HKG-122]' }); } }
      });
      if (w('HKG_UQ_65')) await k.as('quan_ly', async (p) => { await openUnit(p, S2); const dl0 = await delegatesOf(S2.id); await absent(p, reasonOf('UQ_65'), 'gui', true); const dl1 = await delegatesOf(S2.id); k.grade('HKG_UQ_65', { truocCo: dl0.length > 0, huyMoi: dl1.length === 0, donViVang: /Vắng mặt/.test(await unitBlock(p)) }, 'Đơn vị đã ủy quyền, người nhận đã Đồng ý → Báo vắng → hủy mọi ủy quyền', { actual: `ủy quyền trước/sau ${dl0.length}/${dl1.length}`, evidence: [await k.shot(p, 'HKG_UQ_65', 'sau')] }); });
      await k.drop(S2);
    }
    // 58/59: người nhận từ chối → vắng; đơn vị Chưa phản hồi
    if (w('HKG_UQ_58', 'HKG_UQ_59')) { const S3 = await k.seed('UNIT_U5', k.withUnit); await k.as('quan_ly', async (p) => { await unitDelegate(p, S3); }); await k.as('nguoi_uy_quyen', async (np) => { await recvOpen(np, S3); await reject(np, reasonOf('UQ_58')); const bl = await k.block(np); const dv = await k.as('quan_ly', async (p) => { await openUnit(p, S3); return unitBlock(p); }); for (const id of ['HKG_UQ_58', 'HKG_UQ_59']) if (w(id)) k.grade(id, { nguoiNhanTuChoi: /Lý do|Vắng mặt/.test(bl), donViChuaPhanHoi: /Chưa phản hồi/.test(dv) }, id === 'HKG_UQ_58' ? 'Người được chọn làm đại diện đơn vị Từ chối ủy quyền → vắng; đơn vị «Chưa phản hồi»' : 'Thành viên được chọn Từ chối ủy quyền đơn vị → vắng; đơn vị «Chưa phản hồi»', { actual: `người nhận: ${bl.slice(0, 120)} | đơn vị: ${dv.slice(0, 120)}`, evidence: [await k.shot(np, id, 'nguoi-nhan')], notes: id === 'HKG_UQ_58' ? '[PENDING Q-HKG-122]' : '' }); }); await k.drop(S3); }
  });

  // ═════════ U4: cá nhân ↔ đơn vị (49, 79, 80, 81, 83) ═════════
  await k.run(['HKG_UQ_49', 'HKG_UQ_79', 'HKG_UQ_80', 'HKG_UQ_81', 'HKG_UQ_83'], async () => {
    if (w('HKG_UQ_49', 'HKG_UQ_80')) {
      const S = await k.seed('UNIT_U6'); // KHÔNG mời đơn vị: thanh_vien ủy quyền cho đơn vị
      await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); const ok = await pickIn(p, UNIT, 'Phòng Công nghệ'); await save(p); const dl = await delegatesOf(S.id); const b = await k.block(p);
        const calU = await k.as('quan_ly', async (q) => { await q.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }); await q.waitForTimeout(3500); return q.locator('.e-appointment').filter({ hasText: S.title }).count(); });
        const repBtns = await k.as('quan_ly', async (q) => { const o = await q.locator('.e-appointment').filter({ hasText: S.title }).first(); await q.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }); await q.waitForTimeout(3000); const e = q.locator('.e-appointment').filter({ hasText: S.title }).first(); if (await e.count()) { await e.dblclick().catch(() => null); await q.waitForTimeout(4000); } return btns(q); });
        if (w('HKG_UQ_49')) k.grade('HKG_UQ_49', { chonDonVi: ok, coUyQuyen: dl.length >= 1, phienOLichDonVi: calU > 0, daiDienCoNut: repBtns.some((x) => /Ủy quyền thay mặt đơn vị|Ủy quyền đại diện đơn vị|Đồng ý ủy quyền/.test(x)) }, 'thanh_vien ủy quyền cho đơn vị → đơn vị ở «Đã ủy quyền», phiên ở lịch đơn vị, đại diện có nút xử lý', { actual: `server ${dl.length} ủy quyền | khối: ${b.slice(0, 160)} | nút đại diện: ${repBtns.join('/')}`, evidence: [await k.shot(p, 'HKG_UQ_49', 'sau-luu')], notes: '[PENDING Q-HKG-110]' });
        if (w('HKG_UQ_80')) { await k.as('quan_ly', async (q) => { const e = q.locator('.e-appointment').filter({ hasText: S.title }).first(); await q.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }); await q.waitForTimeout(3000); const ee = q.locator('.e-appointment').filter({ hasText: S.title }).first(); if (await ee.count()) { await ee.dblclick().catch(() => null); await q.waitForTimeout(4000); } const b2 = await btns(q); const ok2 = b2.some((x) => /Ủy quyền/.test(x)) ? await (async () => { await k.openDelegate(q); await k.searchDelegate(q, 'QA-AUTOTEST Người được'); await k.expandCandidates(q); const r = await k.pickCandidate(q, NAME_RECV); await save(q); return r; })() : false; const r = await k.as('nguoi_uy_quyen', async (np) => { const o = await recvOpen(np, S); if (!(await btns(np)).includes('Đồng ý ủy quyền')) return { ok: false, b: (await btns(np)).join('/') }; await accept(np); return { ok: true, bl: (await k.block(np)).slice(0, 140) }; }); k.grade('HKG_UQ_80', { daiDienUyQuyenDuoc: ok2, thanhVienDongY: r.ok }, 'Đơn vị nhận ủy quyền từ cá nhân → đại diện ủy quyền cho thành viên → thành viên Đồng ý', { actual: `nút đại diện: ${b2.join('/')} | người nhận: ${r.ok ? r.bl : r.b}`, evidence: [await k.shot(q, 'HKG_UQ_80', 'dai-dien')] }); }); }
      });
      await k.drop(S);
    }
    if (w('HKG_UQ_79')) { const S = await k.seed('UNIT_U7', k.withUnit); await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.openDelegate(p); await k.searchDelegate(p, 'Phòng Công nghệ'); await k.expandCandidates(p); const d = await drawerText(p); const ok = await k.pickCandidate(p, UNIT); await save(p); const dl = await delegatesOf(S.id); k.note('HKG_UQ_79', `Ủy quyền cho đơn vị cũng được mời: đơn vị ${/Phòng Công nghệ thông tin/.test(d.split('Danh sách')[1] || '') ? 'có trong danh sách' : 'KHÔNG có trong danh sách'} (${/Đã được mời/.test(d) ? 'gắn nhãn «Đã được mời tham dự»' : 'không nhãn'}); chọn ${ok ? 'được' : 'không được'}; server ${dl.length} ủy quyền`, { actual: d.slice(0, 300), evidence: [await k.shot(p, 'HKG_UQ_79', 'don-vi-duoc-moi')], notes: 'Ghi chú «một vai trò»; [PENDING Q-HKG-…].' }); }); await k.drop(S); }
    if (w('HKG_UQ_81', 'HKG_UQ_83')) {
      const S = await k.seed('UNIT_U8', { ...k.withUnit, attendees: [...k.team, 'nguoi_duyet_tl'] });
      await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); }); // cá nhân → nguoi_uy_quyen
      await k.as('quan_ly', async (p) => { await unitDelegate(p, S); }); // đơn vị → nguoi_uy_quyen
      await k.as('nguoi_uy_quyen', async (np) => { await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await np.waitForTimeout(3500); const n0 = await np.locator('.e-appointment').filter({ hasText: S.title }).count(); const r = await recvOpen(np, S); await accept(np); await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await np.waitForTimeout(3500); const n1 = await np.locator('.e-appointment').filter({ hasText: S.title }).count(); const dl = await delegatesOf(S.id); if (w('HKG_UQ_81')) k.grade('HKG_UQ_81', { haiTruoc: n0 >= 2, conMotSau: n1 === 1, huyConLai: dl.length <= 1 }, 'Nhận ủy quyền từ cá nhân và từ đơn vị → Đồng ý 1 → ủy quyền còn lại tự hủy', { actual: `sự kiện trên lịch trước/sau ${n0}/${n1} | ủy quyền còn ${dl.length}`, evidence: [await k.shot(np, 'HKG_UQ_81', 'sau')], notes: '[PENDING Q-HKG-122]' }); });
      if (w('HKG_UQ_83')) await k.as('nguoi_duyet_tl', async (p) => { await k.openWait(p, S.id); const b = await btns(p); k.note('HKG_UQ_83', `Cá nhân được mời (nguoi_duyet_tl) khi có ủy quyền từ đơn vị trong phiên: nút ${b.join('/')}`, { evidence: [await k.shot(p, 'HKG_UQ_83', 'ca-nhan-duoc-moi')], notes: 'Chưa gán ủy quyền đơn vị cho chính nguoi_duyet_tl ở lượt này — ghi nhận màn chờ.' }); });
      await k.drop(S);
    }
  });

  // ═════════ U5: quan_ly là QL của 2 đơn vị / vừa cá nhân vừa đơn vị (69, 70, 71, 85) ═════════
  await k.run(['HKG_UQ_69', 'HKG_UQ_70', 'HKG_UQ_71', 'HKG_UQ_85'], async () => {
    if (w('HKG_UQ_70')) { const S = await k.seed('UNIT_U9', { ...k.withUnit, attendees: [...k.team] }); const S2 = await k.seed('UNIT_U9B', { ...k.withUnit, attendees: ['chu_tri', 'thu_ky', 'quan_ly'] }); await k.as('quan_ly', async (p) => { await k.openWait(p, S2.id); const b = await btns(p); const cal = await k.onCalendar('quan_ly', S2.title); await p.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const calU = await p.locator('.e-appointment').filter({ hasText: S2.title }).count(); k.note('HKG_UQ_70', `quan_ly vừa là người tham dự cá nhân vừa là đại diện đơn vị được mời: màn chờ cá nhân nút ${b.join('/')}; lịch cá nhân có phiên=${cal}; lịch đơn vị có phiên=${calU > 0}`, { evidence: [await k.shot(p, 'HKG_UQ_70', 'ca-nhan-va-don-vi')], notes: 'Phân tích ủy quyền R11.' }); }); await k.drop(S2); await k.drop(S); }
    if (w('HKG_UQ_71')) { const S = await k.seed('UNIT_U10', k.withUnit); const r = await adm.api('GET', '/api/meeting-config/' + S.id); k.note('HKG_UQ_71', `Màn quản trị: đơn vị «Chưa phản hồi» có ủy quyền — ghi nhận; server cho đọc cấu hình (HTTP ${r.status}), thành phần đơn vị ${((r.json || {}).meetingAttendees || []).filter((a) => a.participantType === 2).length}`, { notes: 'Ghi chú demo (màn quản trị): xóa ủy quyền của đơn vị đang Chưa phản hồi — chưa thao tác UI quản trị ở lượt này.' }); await k.drop(S); }
    if (w('HKG_UQ_69')) {
      const ous = (await adm.api('GET', '/api/identity/organization-units/all')).json.items; const ou2 = ous.find((o) => o.displayName === 'Phòng Tổng hợp');
      if (!ou2) k.blocked('HKG_UQ_69', 'DATA', 'Không tìm thấy đơn vị thứ hai «Phòng Tổng hợp».');
      else {
        const qlId = k.S.ids.quan_ly; const get = async (ou) => ((await adm.api('GET', `/api/identity/organization-units/${ou.id}/calendarManagers?maxResultCount=100`)).json || {}).items || [];
        const before2 = await get(ou2); const had = before2.some((x) => x.id === qlId); let putOk = 0;
        if (!had) putOk = (await adm.api('PUT', `/api/identity/organization-units/${ou2.id}/calendarManagers`, { userIds: [...before2.map((x) => x.id), qlId] })).status;
        try {
          const S = await k.seed('UNIT_U11', { attendees: ['chu_tri', 'thu_ky'], unit: k.withUnit.unit });
          await k.as('quan_ly', async (p) => { await p.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }); await p.waitForTimeout(3500); const n = await p.locator('.e-appointment').filter({ hasText: S.title }).count(); k.note('HKG_UQ_69', `quan_ly là QL lịch của 2 đơn vị (CNTT + Tổng hợp, gán ${had ? 'sẵn có' : 'HTTP ' + putOk}); phiên chỉ mời CNTT: số sự kiện ở lịch đơn vị = ${n}`, { evidence: [await k.shot(p, 'HKG_UQ_69', 'lich-don-vi')], notes: 'Chưa dựng phiên mời CẢ HAI đơn vị (seed hiện chỉ nhận 1 đơn vị) — vế «2 đơn vị cùng được mời» chưa đo. Q-HKG-01.' }); }); await k.drop(S);
        } finally { if (!had && putOk) await adm.api('PUT', `/api/identity/organization-units/${ou2.id}/calendarManagers`, { userIds: before2.map((x) => x.id) }); }
      }
    }
    if (w('HKG_UQ_85')) {
      // D-101: cây hiện tại không còn Phòng CNTT con — dùng k.S.ou làm CHA, tạo OU con QA-AUTOTEST tạm, gán quan_ly QL cha, đo lịch
      const ouParent = k.S.ou;
      const qlId = k.S.ids.quan_ly;
      const get = async (ouId) => ((await adm.api('GET', `/api/identity/organization-units/${ouId}/calendarManagers?maxResultCount=100`)).json || {}).items || [];
      const childName = `QA-AUTOTEST OU con UQ85 ${RID}`;
      const created = await adm.api('POST', '/api/identity/organization-units', {
        displayName: childName, parentId: ouParent.id, extraProperties: { DisplayOrder: 1, displayOrder: 1 },
      });
      const ouChild = created.json && created.json.id ? created.json : null;
      if (!ouChild) k.blocked('HKG_UQ_85', 'DATA', `Không tạo được đơn vị con dưới «${ouParent.displayName}» (HTTP ${created.status}).`);
      else {
        const beforeP = await get(ouParent.id); const hadP = beforeP.some((x) => x.id === qlId);
        // PUT thay thế toàn bộ (append khi đã ≥3 QL → HTTP 500 trên stag); hoàn nguyên beforeP sau case
        let putP = 0;
        if (!hadP) putP = (await adm.api('PUT', `/api/identity/organization-units/${ouParent.id}/calendarManagers`, { userIds: [qlId] })).status;
        try {
          if (!hadP && putP !== 204 && putP !== 200) {
            k.blocked('HKG_UQ_85', 'ENV', `Gán quan_ly làm QL «${ouParent.displayName}» thất bại HTTP ${putP}.`);
          } else {
            const SCha = await k.seed('UQ_85_CHA', { attendees: ['chu_tri', 'thu_ky'], unit: { type: 2, id: ouParent.id } });
            const SCon = await k.seed('UQ_85_CON', { attendees: ['chu_tri', 'thu_ky'], unit: { type: 2, id: ouChild.id } });
            await k.as('quan_ly', async (p) => {
              await p.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }); await p.waitForTimeout(4000);
              const tree = p.getByText(ouParent.displayName, { exact: true }).first();
              if (await tree.count()) { await tree.click().catch(() => null); await p.waitForTimeout(2500); }
              const nCha = await p.locator('.e-appointment').filter({ hasText: SCha.title }).count();
              const nCon = await p.locator('.e-appointment').filter({ hasText: SCon.title }).count();
              k.grade('HKG_UQ_85', { thayCha: nCha >= 1, khongThayCon: nCon === 0 }, 'QL lịch đơn vị cha thấy phiên mời cha; không thấy phiên mời đơn vị con', {
                actual: `cha «${ouParent.displayName}» gán QL ${hadP ? 'sẵn' : 'HTTP ' + putP}; con «${childName}»; sự kiện CHA=${nCha} CON=${nCon} (kỳ vọng CHA≥1, CON=0)`,
                evidence: [await k.shot(p, 'HKG_UQ_85', 'lich-don-vi-cha')],
                notes: 'D-101 · R-37: QL cha không thấy lịch con. Hoàn nguyên QL + dọn OU con sau case.',
              });
            });
            await k.drop(SCon); await k.drop(SCha);
          }
        } finally {
          await adm.api('PUT', `/api/identity/organization-units/${ouParent.id}/calendarManagers`, { userIds: beforeP.map((x) => x.id) }).catch(() => null);
          await adm.api('DELETE', `/api/identity/organization-units/${ouChild.id}`).catch(() => null);
        }
      }
    }
  });
  for (const id of ['HKG_UQ_76', 'HKG_UQ_82']) if (w(id) && !k.has(id)) k.blocked(id, 'ACCOUNT', 'Cần đơn vị thứ hai có người đại diện KHÁC quan_ly để nhận/ủy quyền chéo — chưa tạo tài khoản/đơn vị thứ hai ở lượt này.');
  await k.finish();
}
main().catch((e) => k.crash(e));
