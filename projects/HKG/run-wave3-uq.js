/**
 * Wave 3 · sheet «Ủy quyền» · P1–P3 (trừ P0 đã chạy ở run-wave3-p0.js).
 * Phiên dựng bằng API admin (giờ VN). Case cần đơn vị có QL lịch (D-26) → BLOCKED ENV; case [security] → NOT_RUN.
 *   node --use-system-ca projects/HKG/run-wave3-uq.js       (ONLY=HKG_UQ_01,… để chạy lại vài case)
 */
const K = require('./w3-kit');
const k = K.init('uq');
const { L } = k;

const NAME_RECV = /QA-AUTOTEST Người được ủy quyền/;
const reasonOf = (tag) => `QA-AUTOTEST ${tag} ${L.RUN_ID} lý do`;

async function openDrawerAs(p, S) { await k.openWait(p, S.id); await k.openDelegate(p); }
const closeDrawer = async (p) => { await p.locator('.ant-drawer-close').last().click().catch(() => null); await p.waitForTimeout(1200); };
const drawerText = async (p) => K.san(await p.locator('.ant-drawer-right').last().innerText().then((t) => t.replace(/\s+/g, ' ')).catch(() => '(không có ngăn kéo)'));
const delegatesOf = async (id) => ((await k.S.adm.api('GET', '/api/meeting-config/' + id)).json.meetingAttendeeDelegates || []);
async function reject(np, reason) {
  await L.waitClick(np, /Từ chối ủy quyền/); await np.waitForTimeout(1500);
  const ta = np.locator('textarea:visible').last();
  if (reason != null && await ta.count()) await ta.fill(reason);
  await L.dlgBtn(np, /^Gửi$/); await np.waitForTimeout(2500);
}
const accept = async (np) => { await L.waitClick(np, /Đồng ý ủy quyền/); await np.waitForTimeout(1500); await L.dlgBtn(np, /^(Đồng ý|Xác nhận|OK)$/); await np.waitForTimeout(3000); };
/** Mở màn chờ của người nhận qua sự kiện «Được ủy quyền» trên lịch (có delegatedPath). */
const recvOpen = async (np, S) => { const r = await k.openFromCalendar(np, S.title); if (!r.opened) await k.openWait(np, S.id); return r; };

async function main() {
  await k.start();
  const adm = k.S.adm;

  // ═════════ NGĂN KÉO (không lưu) — một phiên, thanh_vien ═════════
  const drawerIds = ['HKG_UQ_01', 'HKG_UQ_02', 'HKG_UQ_03', 'HKG_UQ_04', 'HKG_UQ_05', 'HKG_UQ_06', 'HKG_UQ_07', 'HKG_UQ_08', 'HKG_UQ_09', 'HKG_UQ_10', 'HKG_UQ_11', 'HKG_UQ_12', 'HKG_UQ_13', 'HKG_UQ_14', 'HKG_UQ_15', 'HKG_UQ_16', 'HKG_UQ_17', 'HKG_UQ_18', 'HKG_UQ_19', 'HKG_UQ_20', 'HKG_UQ_21', 'HKG_UQ_22'];
  await k.run(drawerIds, async () => {
    const S = await k.seed('UQ_UA', { attendees: [...k.team, 'nguoi_duyet_tl'] });
    const tv = await L.login(k.S.browser, 'thanh_vien'); const p = tv.page;
    try {
      await k.openWait(p, S.id); await k.openDelegate(p);
      const t0 = await drawerText(p); const ev1 = await k.shot(p, 'HKG_UQ_01', 'ngan-keo');
      const hasSearch = (await p.locator('input[placeholder="Tìm kiếm theo tên"]').count()) > 0;
      if (k.want('HKG_UQ_01')) k.grade('HKG_UQ_01', { tieuDe: /Ủy quyền thay mặt/.test(t0), nutLuu: /Lưu/.test(t0), nutX: (await p.locator('.ant-drawer-close').count()) > 0, oTim: hasSearch, nutTim: (await p.locator('.ant-drawer-right button:has(.anticon-search)').count()) > 0, muc1: /Đã ủy quyền\s*0/.test(t0), muc2: /Danh sách cá nhân\/đơn vị có thể ủy quyền\s*\d+/.test(t0) }, 'Ngăn kéo: tiêu đề, X, Lưu, ô tìm + nút tìm, 2 mục gập', { actual: t0.slice(0, 260), evidence: [ev1] });
      if (k.want('HKG_UQ_07')) { const inp = p.locator('input[placeholder="Tìm kiếm theo tên"]').last(); k.grade('HKG_UQ_07', { trong: (await inp.inputValue()) === '', placeholder: (await inp.getAttribute('placeholder')) === 'Tìm kiếm theo tên' }, 'Ô tìm mặc định trống, có placeholder', { evidence: [ev1] }); }
      await k.expandCandidates(p);
      const list = await drawerText(p); const ev2 = await k.shot(p, 'HKG_UQ_02', 'danh-sach');
      const count = (list.match(/Danh sách cá nhân\/đơn vị có thể ủy quyền\s*(\d+)/) || [])[1];
      if (k.want('HKG_UQ_02')) k.rec('HKG_UQ_02', /QA-AUTOTEST/.test(list) ? 'PASS' : 'FAIL', { summary: `Danh sách liệt kê ${count} mục (cá nhân + đơn vị)`, actual: list.slice(0, 600), evidence: [ev2] });
      if (k.want('HKG_UQ_03')) k.grade('HKG_UQ_03', { coNguoiCungDonViChuaMoi: NAME_RECV.test(list) }, 'Danh sách có người cùng đơn vị, chưa được mời «QA-AUTOTEST Người được ủy quyền» (D-38)', { evidence: [ev2] });
      if (k.want('HKG_UQ_04')) {
        if (!NAME_RECV.test(list)) k.blocked('HKG_UQ_04', 'DATA', 'Thiếu người cùng đơn vị chưa được mời làm đối chứng dương', { evidence: [ev2] });
        else k.grade('HKG_UQ_04', { khongCoNguoiDaMoi: !/QA-AUTOTEST Người duyệt TL/.test(list) }, 'Người đã được mời, dù chưa xác nhận, không có trong danh sách chọn (D-38)', { evidence: [ev2] });
      }
      if (k.want('HKG_UQ_05')) k.blocked('HKG_UQ_05', 'SPEC', `Dòng đơn vị «Phòng Công nghệ thông tin» ${/Phòng Công nghệ thông tin/.test(list) ? 'có' : 'không có'} trong danh sách; rule chọn đơn vị chưa chốt`, { evidence: [ev2] });
      if (k.want('HKG_UQ_06')) {
        await k.searchDelegate(p, 'QA-AUTOTEST Người được');
        const positive = NAME_RECV.test(await drawerText(p));
        await k.searchDelegate(p, 'QA-AUTOTEST Thành viên');
        const own = /QA-AUTOTEST Thành viên/.test((await drawerText(p)).split('Danh sách cá nhân/đơn vị có thể ủy quyền').pop());
        const ev6 = await k.shot(p, 'HKG_UQ_06', 'khong-tu-uy-quyen');
        if (!positive) k.blocked('HKG_UQ_06', 'DATA', 'Thiếu đối chứng dương cùng đơn vị chưa được mời', { evidence: [ev6] });
        else k.grade('HKG_UQ_06', { khongCoChinhMinh: !own }, 'Không được tự ủy quyền cho chính mình (D-38)', { evidence: [ev6] });
        await k.searchDelegate(p, '');
      }
      // tìm kiếm
      const search = async (kw) => { await k.searchDelegate(p, kw); await k.expandCandidates(p); return drawerText(p); };
      if (k.want('HKG_UQ_08')) { const t = await search('QA-AUTOTEST Người được'); k.grade('HKG_UQ_08', { coNguoiKhop: NAME_RECV.test(t), khongConNguoiKhac: !/QA-AUTOTEST Hỗ trợ|QA-AUTOTEST Thư ký/.test(t) }, 'Tìm theo tên → chỉ còn người có tên chứa chuỗi', { actual: t.slice(0, 300), evidence: [await k.shot(p, 'HKG_UQ_08', 'tim')] }); }
      if (k.want('HKG_UQ_09')) { const t = await search('xyz123'); const e = await k.shot(p, 'HKG_UQ_09', 'khong-co'); const t2 = await search(''); const n2 = (t2.match(/Danh sách cá nhân\/đơn vị có thể ủy quyền\s*(\d+)/) || [])[1]; k.grade('HKG_UQ_09', { rong: /\s0\s|Không có dữ liệu/.test(t) && !/QA-AUTOTEST/.test(t.split('Danh sách')[1] || ''), khoiPhuc: n2 === count }, 'Tìm xyz123 → rỗng, không lỗi; xóa từ khóa → đủ lại', { actual: `rỗng: ${t.slice(0, 200)} | sau xóa: ${n2}/${count}`, evidence: [e] }); }
      if (k.want('HKG_UQ_10')) { const t = await search('QA-AUTOTEST NGƯỜI ĐƯỢC'); k.grade('HKG_UQ_10', { koPhanBietHoaThuong: NAME_RECV.test(t) }, 'Tìm chữ HOA vẫn ra người đúng', { evidence: [await k.shot(p, 'HKG_UQ_10', 'hoa')] }); }
      if (k.want('HKG_UQ_11')) { const t = await search('!@#$%^&*()'); k.grade('HKG_UQ_11', { khongLoi: !/lỗi nội bộ|Internal|500/i.test(t), oTimConDung: (await p.locator('input[placeholder="Tìm kiếm theo tên"]').count()) > 0 }, 'Tìm ký tự đặc biệt → không lỗi', { actual: t.slice(0, 200), evidence: [await k.shot(p, 'HKG_UQ_11', 'dac-biet')] }); }
      if (k.want('HKG_UQ_12')) { const t = await search('</table>'); k.grade('HKG_UQ_12', { khongLoi: !/lỗi nội bộ|Internal|500/i.test(t), khongVoGiaoDien: (await p.locator('.ant-drawer-right').count()) > 0 }, 'Tìm thẻ HTML → không lỗi, hiện text', { actual: t.slice(0, 200), evidence: [await k.shot(p, 'HKG_UQ_12', 'html')] }); }
      if (k.want('HKG_UQ_13')) { const t = await search('   QA-AUTOTEST Người được   '); k.grade('HKG_UQ_13', { tuCat: NAME_RECV.test(t) }, 'Tìm có khoảng trắng đầu/cuối → tự cắt', { evidence: [await k.shot(p, 'HKG_UQ_13', 'khoang-trang')] }); }
      if (k.want('HKG_UQ_14')) { const t = await search('Người được ủy quyền'); k.grade('HKG_UQ_14', { ra: NAME_RECV.test(t) }, 'Tìm tiếng Việt có dấu → ra đúng người', { evidence: [await k.shot(p, 'HKG_UQ_14', 'co-dau')] }); }
      if (k.want('HKG_UQ_15')) {
        const inp = p.locator('input[placeholder="Tìm kiếm theo tên"]').last(); await inp.fill(''); await inp.focus(); await p.evaluate(() => navigator.clipboard && navigator.clipboard.writeText('QA-AUTOTEST Người được').catch(() => null)).catch(() => null);
        await p.keyboard.insertText('QA-AUTOTEST Người được'); await inp.press('Enter'); await p.waitForTimeout(2500); await k.expandCandidates(p); const t = await drawerText(p);
        k.grade('HKG_UQ_15', { nhuGoTay: NAME_RECV.test(t) }, 'Dán từ khóa → như gõ tay', { notes: 'Dán mô phỏng bằng chèn văn bản (insertText), không dùng Ctrl+V thật.', evidence: [await k.shot(p, 'HKG_UQ_15', 'dan')] });
      }
      if (k.want('HKG_UQ_16')) { const t = await search('Phòng Công nghệ thông tin'); k.note('HKG_UQ_16', `Tìm theo tên phòng ban: ${/Phòng Công nghệ thông tin/.test(t.split('Danh sách')[1] || '') ? 'CÓ ra đơn vị' : 'KHÔNG ra đơn vị (đúng ghi chú demo «chưa cho tìm theo phòng ban»)'}`, { actual: t.slice(0, 300), evidence: [await k.shot(p, 'HKG_UQ_16', 'phong-ban')] }); }
      // chọn / bỏ chọn (chưa lưu)
      await search('');
      let picked = false;
      if (k.want('HKG_UQ_17', 'HKG_UQ_18', 'HKG_UQ_19', 'HKG_UQ_20', 'HKG_UQ_21', 'HKG_UQ_22')) {
        await search('QA-AUTOTEST Người được'); picked = await k.pickCandidate(p, NAME_RECV); const t = await drawerText(p);
        if (k.want('HKG_UQ_17')) k.grade('HKG_UQ_17', { chon: picked, sangMucDaUyQuyen: /Đã ủy quyền\s*1/.test(t) }, 'Chọn 1 người → sang mục «Đã ủy quyền (1)»', { actual: t.slice(0, 300), evidence: [await k.shot(p, 'HKG_UQ_17', 'da-chon')] });
        if (k.want('HKG_UQ_18')) {
          await p.locator('.ant-drawer-right').last().getByText(/^Đã ủy quyền/).first().click().catch(() => null); await p.waitForTimeout(1200);
          const removed = await k.pickCandidate(p, NAME_RECV); const t2 = await drawerText(p); const ev = await k.shot(p, 'HKG_UQ_18', 'bo-chon');
          await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(2500); const dl = await delegatesOf(S.id);
          k.grade('HKG_UQ_18', { daBo: removed && /Đã ủy quyền\s*0/.test(t2), khongTaoUyQuyen: dl.length === 0 }, 'Chọn rồi bỏ bằng X đỏ → Lưu → không tạo ủy quyền', { actual: `sau bỏ: ${t2.slice(0, 160)} | số ủy quyền trên server: ${dl.length}`, evidence: [ev] });
          await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); await k.openDelegate(p);
        }
      }
      if (k.want('HKG_UQ_19')) {
        await search('QA-AUTOTEST Người được'); const ok = await k.pickCandidate(p, NAME_RECV); await closeDrawer(p); const dl = await delegatesOf(S.id); const b = await k.block(p);
        k.grade('HKG_UQ_19', { daChon: ok, khongTaoUyQuyen: dl.length === 0 && !/Người thay mặt/.test(b) }, 'Chọn rồi đóng ngăn kéo bằng X (không Lưu) → không tạo ủy quyền', { actual: `server: ${dl.length} ủy quyền | khối: ${b.slice(0, 160)}`, evidence: [await k.shot(p, 'HKG_UQ_19', 'sau-dong')] });
        await k.openDelegate(p);
      }
      if (k.want('HKG_UQ_20')) {
        await search('QA-AUTOTEST Người được'); await k.pickCandidate(p, NAME_RECV); await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
        const openEsc = (await p.locator('.ant-drawer-right:visible').count()) > 0 && /Ủy quyền thay mặt cá nhân/.test(await drawerText(p));
        let openOut = openEsc; if (openEsc) { await p.mouse.click(60, 450); await p.waitForTimeout(1200); openOut = /Ủy quyền thay mặt cá nhân/.test(await drawerText(p)); }
        k.note('HKG_UQ_20', `Sau khi chọn người: Esc → ngăn kéo ${openEsc ? 'CÒN mở' : 'đóng'}; bấm ra ngoài → ${openOut ? 'CÒN mở' : 'đóng'}`, { evidence: [await k.shot(p, 'HKG_UQ_20', 'esc-ngoai')], notes: '[PENDING Q-HKG-68]' });
        await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); await k.openDelegate(p);
      }
      if (k.want('HKG_UQ_21')) {
        await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(2500); const tt = await k.toast(p); const dl = await delegatesOf(S.id); const open = /Ủy quyền thay mặt cá nhân/.test(await drawerText(p));
        k.note('HKG_UQ_21', `Lưu khi chưa chọn ai: toast «${tt || 'không'}», ngăn kéo ${open ? 'còn mở' : 'đóng'}, số ủy quyền trên server ${dl.length}`, { evidence: [await k.shot(p, 'HKG_UQ_21', 'luu-trong')], notes: '[PENDING Q-HKG-112]' });
        if (!open) await k.openDelegate(p);
      }
      if (k.want('HKG_UQ_22')) {
        await search('QA-AUTOTEST'); const a = await k.pickCandidate(p, NAME_RECV); const b = await k.pickCandidate(p, /QA-AUTOTEST Hỗ trợ/); const t = await drawerText(p); const ev = await k.shot(p, 'HKG_UQ_22', 'chon-2');
        await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(2500); const tt = await k.toast(p); const dl = await delegatesOf(S.id);
        k.note('HKG_UQ_22', `Chọn 2 người: bấm được ${a ? 1 : 0}+${b ? 1 : 0}; mục «Đã ủy quyền»: ${(t.match(/Đã ủy quyền\s*(\d+)/) || [])[1]}; sau Lưu server có ${dl.length} ủy quyền, toast «${tt || 'không'}»`, { actual: t.slice(0, 300), evidence: [ev], notes: '[PENDING Q-HKG-112] số người nhận tối đa chưa chốt.' });
      }
    } finally { await tv.ctx.close().catch(() => null); await k.drop(S); }
  });

  // ═════════ UQ_23: Lưu 2 lần nhanh ═════════
  await k.run(['HKG_UQ_23'], async () => {
    const S = await k.seed('UQ_23');
    await k.as('thanh_vien', async (p) => {
      await k.openWait(p, S.id); await k.openDelegate(p); await k.searchDelegate(p, 'QA-AUTOTEST Người được'); await k.expandCandidates(p); await k.pickCandidate(p, NAME_RECV);
      const save = p.locator('.ant-drawer-right').last().getByRole('button', { name: /^Lưu$/ }).first();
      await Promise.all([save.click({ timeout: 3000 }).catch(() => null), save.click({ timeout: 3000 }).catch(() => null)]); await p.waitForTimeout(3500);
      const dl = await delegatesOf(S.id); const ev = [await k.shot(p, 'HKG_UQ_23', 'sau-luu-2-lan')];
      k.grade('HKG_UQ_23', { chiMotUyQuyen: dl.length === 1 }, 'Bấm Lưu 2 lần nhanh → chỉ 1 ủy quyền', { actual: `server có ${dl.length} bản ghi ủy quyền`, evidence: ev });
    }); await k.drop(S);
  });

  // ═════════ UQ_25 · UQ_26 · UQ_28 · UQ_29 · UQ_84 — ủy quyền cho người khác nhau ═════════
  await k.run(['HKG_UQ_25', 'HKG_UQ_28'], async () => {
    const S = await k.seed('UQ_25');
    await k.as('thanh_vien', async (p) => {
      await k.openWait(p, S.id); const ok = await k.delegateTo(p); await k.openWait(p, S.id); const b = await k.block(p);
      if (k.want('HKG_UQ_25')) k.note('HKG_UQ_25', `Sau Lưu, người ủy quyền thấy: ${b.slice(0, 200)}`, { evidence: [await k.shot(p, 'HKG_UQ_25', 'nhan-trang-thai')], notes: '[PENDING Q-HKG-111] nhãn trạng thái chờ người nhận — chép nguyên văn.' });
    });
    if (k.want('HKG_UQ_28')) await k.as('nguoi_uy_quyen', async (np) => {
      const r = await recvOpen(np, S); const b = await k.btnsOf(np);
      k.grade('HKG_UQ_28', { moTuLich: r.opened, coDongY: b.includes('Đồng ý ủy quyền'), coTuChoi: b.includes('Từ chối ủy quyền') }, 'Người nhận mở màn chờ → có Đồng ý / Từ chối ủy quyền', { actual: `nút: ${b.join('/')} | ${r.url || ''}`, evidence: [await k.shot(np, 'HKG_UQ_28', 'nguoi-nhan')] });
    });
    await k.drop(S);
  });
  await k.run(['HKG_UQ_26'], async () => {
    const inspect = async (tag, attendees, keyword, expectedName, shotName) => {
      const S = await k.seed(tag, { attendees });
      try {
        return await k.as('thanh_vien', async (p) => {
          await k.openWait(p, S.id); await k.openDelegate(p); await k.expandCandidates(p);
          await k.searchDelegate(p, 'QA-AUTOTEST Người được');
          const positive = NAME_RECV.test(await drawerText(p));
          await k.searchDelegate(p, keyword);
          const invited = expectedName.test((await drawerText(p)).split('Danh sách cá nhân/đơn vị có thể ủy quyền').pop());
          const evidence = await k.shot(p, 'HKG_UQ_26', shotName);
          const noDelegate = (await delegatesOf(S.id)).length === 0;
          return { positive, invited, noDelegate, evidence };
        });
      } finally { await k.drop(S); }
    };
    const a = await inspect('UQ_26', ['chu_tri', 'thu_ky', 'thanh_vien', 'nguoi_duyet_tl'], 'QA-AUTOTEST Người duyệt', /QA-AUTOTEST Người duyệt TL/, 'nguoi-duyet-chua-xac-nhan');
    const b = await inspect('UQ_26_HT', k.team, 'QA-AUTOTEST Hỗ trợ', /QA-AUTOTEST Hỗ trợ/, 'ho-tro-chua-xac-nhan');
    const evidence = [a.evidence, b.evidence];
    if (!a.positive || !b.positive) k.blocked('HKG_UQ_26', 'DATA', 'Thiếu đối chứng dương cùng đơn vị chưa được mời ở một trong hai phiên', { evidence });
    else k.grade('HKG_UQ_26', { nguoiDuyetKhongXuatHien: !a.invited, hoTroKhongXuatHien: !b.invited, khongTaoUyQuyen: a.noDelegate && b.noDelegate }, 'Người đã được mời nhưng chưa xác nhận không được nhận ủy quyền (D-38)', { evidence });
  });
  await k.run(['HKG_UQ_27'], async () => {
    const S = await k.seed('UQ_27');
    const inspect = async (label) => k.as('thanh_vien', async (p) => {
      await k.openWait(p, S.id); await k.openDelegate(p); await k.searchDelegate(p, 'QA-AUTOTEST Người được'); await k.expandCandidates(p);
      const positive = NAME_RECV.test(await drawerText(p));
      await k.searchDelegate(p, 'QA-AUTOTEST Thư ký');
      const invited = /QA-AUTOTEST Thư ký/.test((await drawerText(p)).split('Danh sách cá nhân/đơn vị có thể ủy quyền').pop());
      const evidence = await k.shot(p, 'HKG_UQ_27', label);
      return { positive, invited, evidence };
    });
    try {
      const before = await inspect('thu-ky-chua-xac-nhan');
      await k.as('thu_ky', async (p) => { await k.openWait(p, S.id); await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); });
      const after = await inspect('thu-ky-da-xac-nhan');
      const evidence = [before.evidence, after.evidence];
      if (!before.positive || !after.positive) k.blocked('HKG_UQ_27', 'DATA', 'Thiếu đối chứng dương cùng đơn vị chưa được mời', { evidence });
      else k.grade('HKG_UQ_27', { truocKhongXuatHien: !before.invited, sauKhongXuatHien: !after.invited, khongTaoUyQuyen: (await delegatesOf(S.id)).length === 0 }, 'Người đã được mời không xuất hiện cả trước và sau xác nhận tham gia (D-38)', { evidence });
    } finally { await k.drop(S); }
  });
  await k.run(['HKG_UQ_29', 'HKG_UQ_84'], async () => {
    const S = await k.seed('UQ_29');
    if (k.want('HKG_UQ_29')) await k.as('thanh_vien', async (p) => {
      await k.openWait(p, S.id); await k.openDelegate(p); await k.searchDelegate(p, 'QA-AUTOTEST Người được'); await k.expandCandidates(p);
      const positive = NAME_RECV.test(await drawerText(p));
      await k.searchDelegate(p, 'QA-AUTOTEST Chủ trì');
      const invited = /QA-AUTOTEST Chủ trì/.test((await drawerText(p)).split('Danh sách cá nhân/đơn vị có thể ủy quyền').pop());
      const ev = await k.shot(p, 'HKG_UQ_29', 'chu-tri-da-moi');
      if (!positive) k.blocked('HKG_UQ_29', 'DATA', 'Thiếu đối chứng dương cùng đơn vị chưa được mời', { evidence: [ev] });
      else k.grade('HKG_UQ_29', { khongCoChuTriDaMoi: !invited }, 'Không thể ủy quyền cho Chủ trì đã được mời (D-38)', { evidence: [ev] });
    });
    if (k.want('HKG_UQ_84')) await k.as('ho_tro', async (p) => {
      await k.openWait(p, S.id); await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); const b = await k.btnsOf(p); const bl = await k.block(p);
      await L.waitClick(p, /Ủy quyền thay mặt/); await p.waitForTimeout(2200); const d = await drawerText(p);
      k.note('HKG_UQ_84', `Đã Xác nhận tham gia → nút còn: ${b.join('/')}; bấm «Ủy quyền thay mặt» → ${/Ủy quyền thay mặt cá nhân/.test(d) ? 'mở ngăn kéo bình thường' : 'không mở / báo: ' + d.slice(0, 120)}`, { actual: bl.slice(0, 200), evidence: [await k.shot(p, 'HKG_UQ_84', 'da-xac-nhan')], notes: '[PENDING Q-HKG-112]' });
    });
    await k.drop(S);
  });

  // ═════════ Phản hồi của người nhận: UQ_32–39 ═════════
  await k.run(['HKG_UQ_32', 'HKG_UQ_33', 'HKG_UQ_34', 'HKG_UQ_35', 'HKG_UQ_36', 'HKG_UQ_37', 'HKG_UQ_38', 'HKG_UQ_39'], async () => {
    const S = await k.seed('UQ_32');
    await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); });
    const stateOf = async (np) => (await k.block(np));
    await k.as('nguoi_uy_quyen', async (np) => {
      await recvOpen(np, S);
      if (k.want('HKG_UQ_33')) { await reject(np, ''); const tt = await k.toast(np); const b = await stateOf(np); k.grade('HKG_UQ_33', { baoBatBuoc: /không được để trống|bắt buộc|trống/i.test(tt) || /không được để trống/i.test(await k.text(np)), vanChuaPhanHoi: /Chưa phản hồi/.test(b) }, 'Từ chối để trống lý do → báo bắt buộc, vẫn Chưa phản hồi', { actual: `toast «${tt}» | ${b.slice(0, 140)}`, evidence: [await k.shot(np, 'HKG_UQ_33', 'trong')], notes: '[chữ: PENDING Q-HKG-107]' }); await np.reload({ waitUntil: 'networkidle' }); await np.waitForTimeout(3000); }
      if (k.want('HKG_UQ_36')) { await reject(np, '     '); const tt = await k.toast(np); const b = await stateOf(np); k.grade('HKG_UQ_36', { nhuTrong: /không được để trống|bắt buộc|trống/i.test(tt) || /không được để trống/i.test(await k.text(np)), vanChuaPhanHoi: /Chưa phản hồi/.test(b) }, 'Lý do toàn khoảng trắng → như để trống', { actual: `toast «${tt}»`, evidence: [await k.shot(np, 'HKG_UQ_36', 'khoang-trang')] }); await np.reload({ waitUntil: 'networkidle' }); await np.waitForTimeout(3000); }
      if (k.want('HKG_UQ_34')) { await L.waitClick(np, /Từ chối ủy quyền/); await np.waitForTimeout(1500); await np.locator('textarea:visible').last().fill(reasonOf('UQ_34')); await L.dlgBtn(np, /^(Hủy|Huỷ)$/); await np.waitForTimeout(1500); const b = await stateOf(np); k.grade('HKG_UQ_34', { vanChuaPhanHoi: /Chưa phản hồi/.test(b) }, 'Nhập lý do → Hủy → vẫn Chưa phản hồi', { actual: b.slice(0, 160), evidence: [await k.shot(np, 'HKG_UQ_34', 'huy')] }); await np.reload({ waitUntil: 'networkidle' }); await np.waitForTimeout(3000); }
      if (k.want('HKG_UQ_35')) { await L.waitClick(np, /Từ chối ủy quyền/); await np.waitForTimeout(1500); await np.locator('textarea:visible').last().fill(reasonOf('UQ_35')); await np.locator('.ant-modal-close:visible').last().click().catch(() => null); await np.waitForTimeout(1500); const b = await stateOf(np); k.grade('HKG_UQ_35', { vanChuaPhanHoi: /Chưa phản hồi/.test(b) }, 'Nhập lý do → X → vẫn Chưa phản hồi', { actual: b.slice(0, 160), evidence: [await k.shot(np, 'HKG_UQ_35', 'x')] }); await np.reload({ waitUntil: 'networkidle' }); await np.waitForTimeout(3000); }
      if (k.want('HKG_UQ_37')) { /* ghép với lượt từ chối chính bên dưới */ }
      const html = '</table><b>từ chối</b> QA-AUTOTEST UQ_32';
      const big = k.want('HKG_UQ_38') ? 'x'.repeat(5000) : null;
      const reason = k.want('HKG_UQ_37') ? html : (big || reasonOf('UQ_32'));
      await reject(np, reason); const tt = await k.toast(np); await np.waitForTimeout(1500); const bAfter = await stateOf(np); const evR = await k.shot(np, 'HKG_UQ_32', 'sau-tu-choi');
      const onCal = await k.onCalendar('nguoi_uy_quyen', S.title);
      if (k.want('HKG_UQ_32')) k.grade('HKG_UQ_32', { vang: /Vắng mặt/.test(bAfter) || /Từ chối/.test(bAfter), lyDo: bAfter.includes('QA-AUTOTEST') || bAfter.includes('</table>') || (big && /Lý do/.test(bAfter)), mat: !onCal }, 'Từ chối + lý do → vắng, phiên không còn trên lịch người nhận', { actual: `${bAfter.slice(0, 260)} | lịch người nhận còn phiên: ${onCal} | toast «${tt}»`, evidence: [evR], notes: 'Lý do nhập: ' + (k.want('HKG_UQ_37') ? 'chuỗi HTML (dùng chung với UQ_37)' : big ? '5.000 ký tự (dùng chung với UQ_38)' : 'thường') });
      if (k.want('HKG_UQ_37')) k.grade('HKG_UQ_37', { hienDangText: bAfter.includes('</table><b>') || (await np.locator('table b').count()) === 0 && bAfter.includes('từ chối') }, 'Lý do có thẻ HTML → hiển thị dạng text, không vỡ giao diện', { actual: bAfter.slice(0, 260), evidence: [evR] });
      if (k.want('HKG_UQ_38')) k.note('HKG_UQ_38', `Lý do 5.000 ký tự: toast «${tt || 'không'}»; hiển thị: ${bAfter.slice(0, 120)}… (độ dài hiển thị ${bAfter.length})`, { evidence: [evR], notes: '[PENDING Q-HKG-117] không chấm.' });
    });
    if (k.want('HKG_UQ_39')) await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); const b = await k.block(p); k.note('HKG_UQ_39', `Người ủy quyền thấy sau khi người nhận Từ chối: ${b.slice(0, 260)}`, { evidence: [await k.shot(p, 'HKG_UQ_39', 'nguoi-uy-quyen')], notes: '[PENDING Q-HKG-111]' }); });
    await k.drop(S);
  });

  // UQ_42 / UQ_43 / UQ_41 / UQ_45 / UQ_46 / UQ_47 / UQ_48 / UQ_77
  await k.run(['HKG_UQ_42'], async () => {
    const S = await k.seed('UQ_42');
    await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); });
    await k.as('nguoi_uy_quyen', async (np) => {
      await recvOpen(np, S); await reject(np, reasonOf('UQ_42')); const b1 = await k.btnsOf(np); const r = await recvOpen(np, S);
      const b2 = await k.btnsOf(np); let acted = '(không còn nút Đồng ý)';
      if (b2.includes('Đồng ý ủy quyền')) { await accept(np); acted = 'bấm Đồng ý → ' + (await k.block(np)).slice(0, 150); }
      k.note('HKG_UQ_42', `Sau Từ chối, nút còn: ${b1.join('/') || '(không)'}; mở lại: ${b2.join('/') || '(không)'}; ${acted}`, { evidence: [await k.shot(np, 'HKG_UQ_42', 'sau-tu-choi')], notes: 'Spec mục 16 ✗: hành vi không được định nghĩa.' });
    }); await k.drop(S);
  });
  await k.run(['HKG_UQ_43'], async () => {
    const S = await k.seed('UQ_43');
    await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); });
    await k.as('nguoi_uy_quyen', async (np) => {
      await recvOpen(np, S); await accept(np); const b1 = await k.btnsOf(np); let res = '(không có nút Từ chối)';
      if (b1.includes('Từ chối ủy quyền')) { await reject(np, reasonOf('UQ_43')); res = `bấm Từ chối + lý do → ${(await k.block(np)).slice(0, 160)} | toast «${await k.toast(np) || 'không'}»`; }
      k.note('HKG_UQ_43', `Sau Đồng ý, nút còn: ${b1.join('/')}; ${res}`, { evidence: [await k.shot(np, 'HKG_UQ_43', 'sau')], notes: 'Liên quan UQ_30 (Từ chối ủy quyền vẫn hiện sau Đồng ý).' });
    }); await k.drop(S);
  });
  await k.run(['HKG_UQ_41'], async () => {
    const S = await k.seed('UQ_41');
    await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); });
    await k.as('ho_tro', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); });
    const before = await k.as('nguoi_uy_quyen', async (np) => { await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await np.waitForTimeout(3500); return np.locator('.e-appointment').filter({ hasText: S.title }).count(); });
    await k.as('nguoi_uy_quyen', async (np) => {
      const r = await recvOpen(np, S); await accept(np);
      const sameTitleAfter = await (async () => { await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }); await np.waitForTimeout(3500); return np.locator('.e-appointment').filter({ hasText: S.title }).count(); })();
      const other = await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); return k.block(p); });
      const other2 = await k.as('ho_tro', async (p) => { await k.openWait(p, S.id); return k.block(p); });
      const gone = [other, other2].filter((x) => !/Người thay mặt/.test(x)).length; const stillShows = [other, other2].filter((x) => /Người thay mặt/.test(x)).length;
      k.grade('HKG_UQ_41', { coHaiTruoc: before >= 2, conLaiMotSau: sameTitleAfter === 1, mucDaHuy: gone === 1 && stillShows === 1 }, 'Nhận 2 ủy quyền → Đồng ý 1 → ủy quyền còn lại tự hủy, mất khỏi lịch', { actual: `sự kiện trên lịch người nhận trước/sau: ${before}/${sameTitleAfter} | thanh_vien: ${other.slice(0, 120)} | ho_tro: ${other2.slice(0, 120)}`, evidence: [await k.shot(np, 'HKG_UQ_41', 'sau-dong-y')] });
    }); await k.drop(S);
  });
  await k.run(['HKG_UQ_45'], async () => {
    const S = await k.seed('UQ_45', { attendees: [...k.team, 'nguoi_duyet_tl'] });
    await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); });
    await k.as('nguoi_uy_quyen', async (np) => {
      await recvOpen(np, S); await accept(np); const b = await k.btnsOf(np); let r = '(không có nút ủy quyền)';
      if (b.some((x) => /Ủy quyền thay mặt|Chỉnh sửa người thay mặt/.test(x))) { await k.openDelegate(np); await k.searchDelegate(np, 'QA-AUTOTEST Người duyệt'); await k.expandCandidates(np); const ok = await k.pickCandidate(np, /QA-AUTOTEST Người duyệt TL/); await L.waitClick(np, /^Lưu$/); await np.waitForTimeout(2500); r = `chọn được=${ok}; Lưu → toast «${await k.toast(np) || 'không'}»; server ${(await delegatesOf(S.id)).length} ủy quyền`; }
      k.note('HKG_UQ_45', `Người nhận đã Đồng ý → nút: ${b.join('/')}; ủy quyền tiếp cho thứ 3: ${r}`, { evidence: [await k.shot(np, 'HKG_UQ_45', 'uy-quyen-tiep')], notes: 'Ghi chú demo: người nhận có thể ủy quyền cho người thứ 3.' });
    }); await k.drop(S);
  });
  await k.run(['HKG_UQ_46', 'HKG_UQ_47', 'HKG_UQ_48'], async () => {
    const S = await k.seed('UQ_46');
    await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); await k.delegateTo(p); });
    const A = await k.onCalendar('nguoi_uy_quyen', S.title);
    if (k.want('HKG_UQ_46')) {
      await k.as('thanh_vien', async (p) => {
        await k.openWait(p, S.id); await k.openDelegate(p); await k.searchDelegate(p, 'QA-AUTOTEST'); await k.expandCandidates(p);
        await p.locator('.ant-drawer-right').last().getByText(/^Đã ủy quyền/).first().click().catch(() => null); await p.waitForTimeout(1200);
        const rem = await k.pickCandidate(p, NAME_RECV); await k.expandCandidates(p); const add = await k.pickCandidate(p, /QA-AUTOTEST Quản lý lịch/); const t = await drawerText(p);
        await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(3000); const dl = await delegatesOf(S.id);
        const aAfter = await k.onCalendar('nguoi_uy_quyen', S.title); const bAfter = await k.onCalendar('quan_ly', S.title);
        const bell = await k.as('nguoi_uy_quyen', async (np) => (await k.bellText(np)).includes(S.title)); const bellB = await k.as('quan_ly', async (np) => (await k.bellText(np)).includes(S.title));
        k.grade('HKG_UQ_46', { boA: rem, themB: add, aMatLich: A && !aAfter, bCoLich: bAfter }, 'Đổi người nhận A → B: A mất lịch, B có lịch', { actual: `ngăn kéo: ${t.slice(0, 200)} | server ${dl.length} ủy quyền | lịch A trước/sau ${A}/${aAfter}; lịch B sau ${bAfter} | chuông A có tiêu đề=${bell}, chuông B có tiêu đề=${bellB}`, evidence: [await k.shot(p, 'HKG_UQ_46', 'doi-nguoi')], notes: 'Vế «A nhận thông báo hủy» chỉ ghi nhận qua chuông (Q-HKG-109).' });
      });
    }
    if (k.want('HKG_UQ_47')) {
      await k.as('thanh_vien', async (p) => {
        await k.openWait(p, S.id); await k.openDelegate(p); await p.locator('.ant-drawer-right').last().getByText(/^Đã ủy quyền/).first().click().catch(() => null); await p.waitForTimeout(1200);
        const removed = await k.pickCandidate(p, k.want('HKG_UQ_46') ? /QA-AUTOTEST Quản lý lịch/ : NAME_RECV); await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(3000);
        const dl = await delegatesOf(S.id); const stillA = await k.onCalendar('nguoi_uy_quyen', S.title); const stillB = await k.onCalendar('quan_ly', S.title);
        k.grade('HKG_UQ_47', { daXoa: removed && dl.length === 0, nguoiNhanMatLich: !stillA && !stillB }, 'Xóa ủy quyền trước khi người nhận phản hồi → người nhận mất phiên trên lịch', { actual: `server ${dl.length} ủy quyền | lịch A/B còn phiên: ${stillA}/${stillB}`, evidence: [await k.shot(p, 'HKG_UQ_47', 'sau-xoa')] });
      });
    }
    await k.drop(S);
    if (k.want('HKG_UQ_48')) {
      const S2 = await k.seed('UQ_48');
      await k.as('thanh_vien', async (p) => { await k.openWait(p, S2.id); await k.delegateTo(p); });
      await k.as('nguoi_uy_quyen', async (np) => { await recvOpen(np, S2); await accept(np); });
      await k.as('thanh_vien', async (p) => {
        await k.openWait(p, S2.id); const b0 = await k.block(p); await k.openDelegate(p); const t0 = await drawerText(p); await p.locator('.ant-drawer-right').last().getByText(/^Đã ủy quyền/).first().click().catch(() => null); await p.waitForTimeout(1200);
        const removed = await k.pickCandidate(p, NAME_RECV); await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(3000); const tt = await k.toast(p); const dl = await delegatesOf(S2.id); const b1 = await k.block(p);
        k.note('HKG_UQ_48', `Sau khi người nhận đã Đồng ý, xóa ủy quyền: bỏ được=${removed}; toast «${tt || 'không'}»; server ${dl.length} ủy quyền; khối trước: ${b0.slice(0, 130)} → sau: ${b1.slice(0, 130)}`, { actual: t0.slice(0, 200), evidence: [await k.shot(p, 'HKG_UQ_48', 'sau-xoa')], notes: '[PENDING Q-HKG-112]' });
      });
      await k.drop(S2);
    }
  });
  await k.run(['HKG_UQ_77'], async () => {
    const S = await k.seed('UQ_77');
    const tv = await L.login(k.S.browser, 'thanh_vien'); const p1 = tv.page; const p2 = await tv.ctx.newPage();
    try {
      await k.openWait(p1, S.id); await k.openWait(p2, S.id);
      await k.openDelegate(p1); await k.searchDelegate(p1, 'QA-AUTOTEST Người được'); await k.expandCandidates(p1); await k.pickCandidate(p1, NAME_RECV);
      await L.waitClick(p2, /Xác nhận tham gia/); await p2.waitForTimeout(2500);
      await L.waitClick(p1, /^Lưu$/); await p1.waitForTimeout(3000); await L.waitClick(p2, /^Đồng ý$/, 2500);
      await p1.reload({ waitUntil: 'networkidle' }); await p1.waitForTimeout(3500); const b = await k.block(p1); const dl = await delegatesOf(S.id);
      const att = (await L.readAtt(adm, S.id, k.S.ids)).find((x) => x.who === 'thanh_vien');
      k.note('HKG_UQ_77', `Tab 1 ủy quyền, tab 2 Xác nhận: trạng thái cuối: ${b.slice(0, 200)} | server: status=${att && att.status}, ${dl.length} ủy quyền`, { evidence: [await k.shot(p1, 'HKG_UQ_77', 'cuoi')], notes: 'Không 5xx/không trắng trang (quan sát bằng ảnh); trạng thái cuối chép nguyên văn.' });
    } finally { await tv.ctx.close().catch(() => null); await k.drop(S); }
  });

  // ═════════ UQ_87 — Lưu ủy quyền không HTTP 500 (L-51 / #8384) ═════════
  await k.run(['HKG_UQ_87'], async () => {
    const S = await k.seed('UQ_87'); // Công bố; nguoi_uy_quyen ngoài danh sách mời (D-38)
    await k.as('thanh_vien', async (p) => {
      await k.openWait(p, S.id);
      const network = [];
      const onRes = async (r) => {
        const m = r.request().method();
        if (['GET', 'OPTIONS'].includes(m)) return;
        if (!/\/api\/meeting/i.test(r.url())) return;
        network.push({ method: m, path: new URL(r.url()).pathname, status: r.status() });
      };
      p.on('response', onRes);
      try {
        const picked = await k.delegateTo(p);
        const toast = await k.toast(p) || '';
        const dl = await delegatesOf(S.id);
        const info = await k.block(p);
        const posts = network.filter((n) => /delegate/i.test(n.path));
        const has500 = network.some((n) => n.status >= 500);
        const saved = dl.length > 0 || /Người thay mặt/.test(info);
        const bizReject = /thất bại|không thành công|bắt buộc|không hợp lệ/i.test(toast) && !has500;
        k.grade(
          'HKG_UQ_87',
          { chonDuoc: picked, khong500: !has500, luuHopLeHoacBaoNghiepVu: saved || bizReject },
          'Lưu ủy quyền cá nhân không HTTP 500; hợp lệ thì có người thay mặt',
          {
            actual: `picked=${picked} dl=${dl.length} toast«${toast || 'không'}» posts=${JSON.stringify(posts).slice(0, 220)} net5xx=${has500}`,
            evidence: [await k.shot(p, 'HKG_UQ_87', 'sau-luu')],
            notes: 'L-51 · ADO #8384 · alias nguoi_uy_quyen ngoài mời',
          }
        );
      } finally {
        p.off('response', onRes);
      }
    });
    await k.drop(S);
  });

  // ═════════ UQ_31 · UQ_40 · UQ_44 — phòng họp (seed Đang diễn ra qua k.room) ═════════
  await k.run(['HKG_UQ_31', 'HKG_UQ_40'], async () => {
    const R = await k.room('UQ_31', { roles: ['chu_tri'], attendees: k.team, confirm: ['chu_tri'], startInMin: 6, before: async ({ m }) => {
      const picked = await k.as('thanh_vien', async (p) => { await k.openWait(p, m.id); return k.delegateTo(p); });
      await k.as('nguoi_uy_quyen', async (np) => { const o = await recvOpen(np, { id: m.id, title: m.title }); const b0 = await k.btnsOf(np); await accept(np); console.log('  [UQ_31 tiên quyết] chọn người nhận:', picked, '| mở từ lịch:', o.opened, '| nút trước:', b0.join('/'), '| sau Đồng ý:', (await k.block(np)).slice(0, 120)); });
    } });
    try {
      if (!R.ok) { for (const id of ['HKG_UQ_31', 'HKG_UQ_40']) if (k.want(id)) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      const nu = await L.login(k.S.browser, 'nguoi_uy_quyen'); const np = nu.page;
      const r = await recvOpen(np, R.m); const b = await k.btnsOf(np); const joined = await L.waitClick(np, /Tham gia phiên họp/); await np.waitForTimeout(5000); const inRoom = /join=1/.test(np.url()); const ev = await k.shot(np, 'HKG_UQ_31', 'phong');
      if (k.want('HKG_UQ_31')) k.grade('HKG_UQ_31', { coNutThamGia: b.includes('Tham gia phiên họp'), vaoPhong: joined && inRoom }, 'Đồng ý ủy quyền → sau khi phiên bắt đầu, người nhận có «Tham gia phiên họp» và vào phòng được', { actual: `nút: ${b.join('/')} | url có join=1: ${inRoom}`, evidence: [ev] });
      if (k.want('HKG_UQ_40')) {
        const ct = R.pages.chu_tri; await ct.reload({ waitUntil: 'networkidle' }); await ct.waitForTimeout(4500);
        await ct.locator('button:has(.anticon-team)').first().click().catch(() => null); await ct.waitForTimeout(2500);
        const inp = ct.locator('input[placeholder="Tìm kiếm"]').last(); await inp.fill('QA-AUTOTEST Người được'); await inp.press('Enter'); await ct.waitForTimeout(2000); const t = await k.text(ct);
        const lst = t.slice(t.indexOf('Danh sách thành phần tham dự'), t.indexOf('Danh sách thành phần tham dự') + 400);
        k.grade('HKG_UQ_40', { thayNguoiDuocUyQuyen: /QA-AUTOTEST Người được ủy quyền/.test(lst) }, 'chu_tri tìm tên người được ủy quyền ở panel Thành phần → hiện', { actual: lst, evidence: [await k.shot(ct, 'HKG_UQ_40', 'tim-thanh-phan')], notes: '[lỗi khách #5513]' });
      }
      await nu.ctx.close();
    } finally { await R.close(); await k.drop(R.m); }
  });
  await k.run(['HKG_UQ_44'], async () => {
    const R = await k.room('UQ_44', { roles: ['chu_tri'], attendees: k.team, confirm: ['chu_tri'], startInMin: 6, before: async ({ m }) => { await k.as('thanh_vien', async (p) => { await k.openWait(p, m.id); await k.delegateTo(p); }); } });
    try {
      if (!R.ok) return k.blocked('HKG_UQ_44', 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`);
      await k.as('nguoi_uy_quyen', async (np) => {
        await recvOpen(np, R.m);
        const b0 = await k.btnsOf(np);
        await accept(np);
        const b1 = await k.btnsOf(np);
        const bl = await k.block(np);
        const toast = (await k.toast(np)) || 'không';
        // Rule: phiên Đang diễn ra vẫn Đồng ý được → Tham gia; sau Đồng ý không còn Từ chối (D-101/L-09). «Tham gia phiên họp» để vào phòng là đúng.
        k.grade(
          'HKG_UQ_44',
          {
            coDongYTruoc: b0.includes('Đồng ý ủy quyền'),
            sauDongYThamGia: /Trạng thái tham gia\s*Tham gia/.test(bl),
            khongTuChoiSau: !b1.includes('Từ chối ủy quyền'),
            coThamGiaPhien: b1.includes('Tham gia phiên họp'),
          },
          'Đồng ý ủy quyền khi Đang diễn ra: Tham gia, không Từ chối, còn «Tham gia phiên họp»',
          {
            actual: `nút trước ${b0.join('/')}; Đồng ý → ${bl.slice(0, 140)}; nút sau ${b1.join('/')}; toast «${toast}»`,
            evidence: [await k.shot(np, 'HKG_UQ_44', 'sau-dong-y')],
            notes: 'QA 03/12: đúng rule → PASS (không gắn L-09 cho vế Tham gia phiên họp khi vừa Đồng ý)',
          }
        );
      });
    } finally { await R.close(); await k.drop(R.m); }
  });

  // ═════════ Đơn vị — cần D-26 / đơn vị thứ hai ═════════
  const d26 = (await adm.api('GET', `/api/identity/organization-units/${k.S.ou.id}/calendarManagers?maxResultCount=1000`)).json || {};
  const hasMgr = JSON.stringify(d26).includes('Quản lý lịch');
  const unitEnv = ['HKG_UQ_49', 'HKG_UQ_53', 'HKG_UQ_54', 'HKG_UQ_55', 'HKG_UQ_56', 'HKG_UQ_57', 'HKG_UQ_58', 'HKG_UQ_59', 'HKG_UQ_60', 'HKG_UQ_61', 'HKG_UQ_62', 'HKG_UQ_63', 'HKG_UQ_64', 'HKG_UQ_65', 'HKG_UQ_66', 'HKG_UQ_67', 'HKG_UQ_68', 'HKG_UQ_69', 'HKG_UQ_70', 'HKG_UQ_71', 'HKG_UQ_79', 'HKG_UQ_80', 'HKG_UQ_81', 'HKG_UQ_83', 'HKG_UQ_85'];
  if (!hasMgr) {
    for (const id of unitEnv) {
      if (k.want(id)) await k.blocked(id, 'ENV', 'Cần quan_ly là QL lịch «Phòng Công nghệ thông tin» (D-26) để đại diện đơn vị thao tác — chưa dựng được: GET …/calendarManagers/availableUsers trả HTTP 500 (xem báo cáo P0, N6). Cần dev.');
    }
  }
  for (const id of ['HKG_UQ_76', 'HKG_UQ_82']) if (k.want(id)) await k.blocked(id, 'TOOL', 'Đơn vị thứ hai đã tạo theo D-38 nhưng runner chưa dựng luồng đối chứng; cần hoàn thiện kịch bản riêng trước khi chấm.');
  if (k.want('HKG_UQ_75')) await k.blocked('HKG_UQ_75', 'DATA', 'Cần phiếu biểu quyết trong phiên (mẫu phiếu + phiên có phiếu) — thuộc wave 5; chưa dựng được ở lượt này.');
  for (const [id, why] of [['HKG_UQ_73', 'replay request «Đồng ý» của người khác'], ['HKG_UQ_74', 'Stored XSS ở lý do từ chối ủy quyền']]) if (k.want(id)) k.notRun(id, `Gắn [security] (${why}) — lane security chưa được gọi tên trong lượt yêu cầu (AGENTS.md).`);
  if (k.want('HKG_UQ_78')) await k.blocked('HKG_UQ_78', 'TOOL', 'Chạy cùng nhóm Điều hành (xóa thành phần trong phòng) — xem run-wave3-dh.js; chưa có kết quả ở lượt này.');
  if (k.want('HKG_UQ_86')) await k.run(['HKG_UQ_86'], async () => {
    const S = await k.seed('UQ_86');
    await k.as('thanh_vien', async (p) => { await k.openWait(p, S.id); const b = await k.btnsOf(p); k.rec('HKG_UQ_86', 'BLOCKED', { blockedCause: 'ENV', summary: 'Vế «thanh_vien không có nút Ủy quyền đại diện đơn vị» đạt (nút: ' + b.join('/') + ') nhưng vế «đại diện đơn vị CÓ nút» cần D-26 chưa dựng được', actual: b.join('/'), evidence: [await k.shot(p, 'HKG_UQ_86', 'thanh-vien')] }); });
    await k.drop(S);
  });
  // UQ_50/51: chọn đơn vị rồi bỏ / đóng — đo được phần «không tạo ủy quyền»
  await k.run(['HKG_UQ_50', 'HKG_UQ_51'], async () => {
    const S = await k.seed('UQ_50');
    await k.as('thanh_vien', async (p) => {
      await k.openWait(p, S.id); await k.openDelegate(p); await k.searchDelegate(p, 'Phòng Công nghệ'); await k.expandCandidates(p);
      const pick = await k.pickCandidate(p, /Phòng Công nghệ thông tin/); const t = await drawerText(p);
      if (k.want('HKG_UQ_50')) {
        await p.locator('.ant-drawer-right').last().getByText(/^Đã ủy quyền/).first().click().catch(() => null); await p.waitForTimeout(1000);
        const rm = await k.pickCandidate(p, /Phòng Công nghệ thông tin/); await L.waitClick(p, /^Lưu$/); await p.waitForTimeout(2500); const dl = await delegatesOf(S.id);
        k.rec('HKG_UQ_50', pick && rm && dl.length === 0 ? 'PASS' : (pick ? 'FAIL' : 'BLOCKED'), { blockedCause: pick ? undefined : 'TOOL', summary: pick ? `Chọn đơn vị rồi bỏ → Lưu → server ${dl.length} ủy quyền (vế «lịch đơn vị không có phiên» chưa đo — cần D-26)` : 'Không chọn được đơn vị trong danh sách', actual: t.slice(0, 200), evidence: [await k.shot(p, 'HKG_UQ_50', 'bo-don-vi')] });
        await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); await k.openDelegate(p); await k.searchDelegate(p, 'Phòng Công nghệ'); await k.expandCandidates(p); await k.pickCandidate(p, /Phòng Công nghệ thông tin/);
      }
      if (k.want('HKG_UQ_51')) { await closeDrawer(p); const dl = await delegatesOf(S.id); k.rec('HKG_UQ_51', dl.length === 0 ? 'PASS' : 'FAIL', { summary: `Chọn đơn vị rồi đóng X → server ${dl.length} ủy quyền`, evidence: [await k.shot(p, 'HKG_UQ_51', 'dong-x')] }); }
    }); await k.drop(S);
  });

  await k.finish();
}
main().catch((e) => k.crash(e));
