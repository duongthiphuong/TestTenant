/**
 * Sheet «Tài liệu phiên - Chủ đề, duyệt» — nhóm case thứ hai (người duyệt, người chuẩn bị, truy cập, công tắc, thanh công cụ).
 * Gọi từ run-wave4-s1.js. Case «ghi nhận» (spec chưa chốt) → trạng thái OBSERVED, không chấm PASS/FAIL (K-01).
 */
const fs = require('fs');
const path = require('path');

module.exports = async function more(E) {
  const { T, OK, long, Form, L, seedPub, cleanupOne, rec, OUT } = E;
  const ADM = E.adm();
  const pdf = (n, rel = 'valid/valid_pdf_1KB.pdf') => ({ name: n, mimeType: 'application/pdf', buffer: fs.readFileSync(path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', rel)) });
  const NGUOI_DUYET = 'QA-AUTOTEST Người duyệt TL', THU_KY = 'QA-AUTOTEST Thư ký', TV = 'QA-AUTOTEST Thành viên', HT = 'QA-AUTOTEST Hỗ trợ', UQ = 'QA-AUTOTEST Người được ủy quyền';
  const emptyText = (D) => D.page.evaluate(() => ((document.querySelector('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-empty') || {}).innerText || '').replace(/\s+/g, ' '));

  // ───────────── Cấu trúc tab Tài liệu ─────────────
  await T('TLC_02', 'P2', async (D, x) => {
    const tabs = await D.page.locator('.ant-tabs-tab').evaluateAll((e) => e.map((t) => t.innerText.replace(/\s+/g, ' ').trim()));
    x.obs(`hàng tab: ${tabs.join(' · ')}`);
    x.chk('Tiêu đề form «Cập nhật phiên họp»', (await D.dlg().locator('text=Cập nhật phiên họp').count()) > 0);
    for (const t of ['Thông tin phiên họp', 'Nội dung phiên họp', 'Tài liệu', 'Phiếu lấy ý kiến', 'Sơ đồ chỗ ngồi']) x.chk(`Có tab «${t}»`, tabs.some((s) => s === t));
    const i = await D.addTopic(x.name('CĐ1')); await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click().catch(() => null); await D.page.waitForTimeout(1200);
    x.obs(`popup nhóm: ${(await D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Nhóm tài liệu' }).last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 220)}`); await x.shot('popup-nhom');
  });
  await T('TLC_03', 'P3', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.expand(i);
    const body = (await D.cards().nth(i).innerText()).replace(/\s+/g, ' ');
    for (const l of ['Tự động duyệt', 'Người duyệt tài liệu của chủ đề', 'Tên chủ đề']) x.chk(`Nhãn «${l}» (Observed)`, body.includes(l));
    x.chk('Placeholder «Tìm kiếm theo tên chủ đề»', (await D.dlg().locator('input[placeholder="Tìm kiếm theo tên chủ đề"]').count()) > 0);
    x.note('Phần «so với biên bản» (Q-HKG-139, D-33 R-24): chép nhãn thật làm bằng chứng, không chấm.'); await x.shot('nhan');
  });
  await T('TLC_06', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.upload(pdf(x.name('TL1.pdf')));
    const before = (await D.dlg().locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).join(' ');
    await D.tab(/^\s*Thông tin phiên họp\s*$/); await D.tab(/^\s*Nội dung phiên họp\s*$/); await D.tab(/^\s*Tài liệu\s*$/);
    x.chk('Chủ đề còn đúng tên sau khi đổi tab', (await D.names()).includes(x.name('CĐ1')), (await D.names()).join(' / '));
    x.chk('TL1 còn ở lưới', (await D.dlg().locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).join(' ').includes('TL1.pdf'), before.slice(0, 80));
  });
  await T('TLC_10', 'P3', async (D, x) => {
    const N = 30; for (let k = 1; k <= N; k++) { const i = await D.addTopic(null); await D.setName(i, x.name('CĐ' + k), { settle: 150 }); }
    await D.page.waitForTimeout(3000); const n = await D.count(); x.chk(`Thêm đủ ${N} chủ đề trên giao diện`, n === N, `${n}`);
    const t = await D.save(); x.chk('Toast thành công', OK.test(t), t);
    const api = await D.topicsApi(); x.chk('API có đủ 30 chủ đề đúng thứ tự CĐ1…CĐ30', api.length === N && api.every((a, k) => a.name === x.name('CĐ' + (k + 1))), `${api.length} chủ đề`);
    x.note('30 là mẫu, không phải ngưỡng (K-01). Thời gian lưu không chấm.');
  });
  await T('TLC_16', 'P1', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.upload(pdf(x.name('TL1.pdf'))); await D.upload(pdf(x.name('TL2.pdf')));
    let t = await D.save(); x.chk('Lưu CĐ1 + 2 tài liệu', OK.test(t), t); await D.closeConfirm().catch(() => null); await D.open();
    const f0 = ((await D.topicsApi())[0] || { files: [] }).files.length; x.chk('CĐ1 còn 2 file sau mở lại', f0 === 2, `API ${f0} file`);
    await D.clickDelete(0); await D.confirmYes(); await D.page.waitForTimeout(800); t = await D.save(); x.chk('Xóa chủ đề + Lưu: toast thành công', OK.test(t), t);
    const api = await D.topicsApi(); x.chk('Tab không còn CĐ1', api.length === 0, `API ${api.length} chủ đề`);
    x.obs('Tài liệu của chủ đề đã xóa: xóa hẳn hay mềm — chưa chốt (Q-HKG-138, D-33 R-23): chỉ ghi nhận API không còn chủ đề.');
  });
  await T('TLC_18', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); const asked = await D.close(); x.chk('Đóng khi có thay đổi → hộp hỏi hủy thay đổi (Observed)', asked); await x.shot('hop-hoi');
    await L.dlgBtn(D.page, /^Xác nhận$/); await D.page.waitForTimeout(1000); await D.open();
    x.chk('Mở lại không có chủ đề', (await D.count()) === 0);
    await D.addTopic(x.name('CĐ2')); await D.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await D.page.waitForTimeout(3000); await D.open();
    x.chk('Thêm chủ đề rồi F5 → không có chủ đề', (await D.count()) === 0);
    x.obs('Trình duyệt có hỏi «rời trang?» khi F5 — không có hộp thoại native bắt được trong headless (Q-HKG-92, D-31 R-2).');
  });
  await T('TLC_19', 'P3', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await D.saveReopen(); await D.addTopic(x.name('CĐ2'));
    const asked = await D.close(); x.chk('Đóng khi thêm CĐ2 chưa lưu → hỏi xác nhận', asked);
    x.obs(`chữ hộp hỏi: «${(await D.page.locator('.ant-modal-confirm, [role=dialog].ant-modal').filter({ hasText: /thay đổi/i }).last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160)}» (spec «Bạn đã có thay đổi» — D-31 R-2)`); await x.shot('hop-hoi');
    await L.dlgBtn(D.page, /^Xác nhận$/);
  });
  await T('TLC_26', 'P3', async (D, x) => {
    await D.addTopic(x.name('cđ1')); await D.addTopic(x.name('CĐ1')); const t = await D.save(); const api = await D.topicsApi();
    x.obs(`toast: ${t} · API: ${api.length} chủ đề`); x.chk('Không lỗi hệ thống (sàn R-28)', !/nội bộ|thất bại: Có một lỗi/i.test(t), t);
    x.note('«chặn như trùng tên hay lưu cả hai»: chấm theo D-31 R-4 — tìm không phân biệt HOA/thường; phân biệt dấu chỉ ghi nhận.');
  });
  await T('TLC_31', 'P3', async (D, x) => {
    const s = long(x.name('CĐ1') + ' ', 300); const i = await D.addTopic(null); await D.setName(i, s, { paste: true });
    const v = await D.nameOf(i); x.obs(`ô sau dán 300: dài ${v.length} (${v.length <= 256 ? 'cắt khi dán' : 'nhận 300'})`);
    const t = await D.save(); const api = await D.topicsApi(); x.obs(`toast: ${t}`);
    x.chk('Không lưu chuỗi 300', api.every((a) => a.name.length <= 256), api.map((a) => a.name.length).join(','));
  });
  await T('TLC_40', 'P2', async (D, x) => {
    const a = await D.addTopic(x.name('Alpha')); await D.upload(pdf(x.name('TLALPHA.pdf'))); await D.addTopic(x.name('Beta'));
    const t = await D.save(); x.chk('Dựng được chủ đề + tài liệu', OK.test(t), t);
    await D.keyword('TLALPHA'); const n = await D.visibleNames(); x.obs(`tìm theo tên tài liệu → hiện: ${n.join(' / ') || '(không)'}`);
    x.note('«có ra chủ đề Alpha theo tên tài liệu không» — Q-HKG-142 (D-31 R-16): ghi nhận hành vi, không chấm.');
  });

  // ───────────── Sắp xếp chủ đề (popup kéo thả) ─────────────
  const sortPopup = async (D) => { await D.page.locator('button').filter({ hasText: /Sắp xếp chủ đề/ }).last().click(); await D.page.waitForTimeout(1200); return D.page.locator('[role=dialog].ant-modal').filter({ hasText: /Sắp xếp/ }).last(); };
  const popupItems = async (pop) => pop.locator('tr').evaluateAll((e) => e.map((n) => n.innerText.replace(/s+/g, ' ').trim()).filter((t) => /CĐd/.test(t)));
  const dragRow = async (D, pop, from, to) => {
    const hs = async (re) => { const r = pop.locator('tr').filter({ hasText: re }).last(); const h = r.locator('.anticon, [class*=drag], [class*=handle]').last(); return (await h.count()) ? h.boundingBox() : r.boundingBox(); };
    const b3 = await hs(from), b1 = await (async () => pop.locator('tr').filter({ hasText: to }).last().boundingBox())();
    if (!b3 || !b1) throw new Error('TOOL: không xác định được tay cầm kéo thả trong popup');
    const P = D.page.mouse; await P.move(b3.x + b3.width / 2, b3.y + b3.height / 2); await P.down(); await P.move(b3.x + b3.width / 2, b3.y + b3.height / 2 - 12, { steps: 6 }); await P.move(b3.x + b3.width / 2, b1.y + 2, { steps: 20 }); await P.up(); await D.page.waitForTimeout(900);
  };
  await T('TLC_41', 'P1', async (D, x) => {
    for (const k of [1, 2, 3]) await D.addTopic(x.name('CĐ' + k)); await D.saveReopen();
    const pop = await sortPopup(D); const items = await popupItems(pop); x.chk('Popup liệt kê CĐ1, CĐ2, CĐ3', items.length === 3 && items[0].includes('CĐ1'), items.join(' | ')); await x.shot('popup-sap-xep');
    await dragRow(D, pop, /CĐ3/, /CĐ1/);
    const after = await popupItems(pop); x.chk('Kéo CĐ3 lên đầu: popup hiện CĐ3, CĐ1, CĐ2', after[0] && after[0].includes('CĐ3'), after.join(' | ')); await x.shot('sau-keo');
    await L.dlgBtn(D.page, /^Áp dụng$/); await D.page.waitForTimeout(800);
    const n = await D.names(); x.chk('Danh sách theo thứ tự CĐ3, CĐ1, CĐ2', n[0] && n[0].includes('CĐ3'), n.join(' / '));
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); const m = await D.names(); x.chk('Mở lại giữ thứ tự mới', m[0] && m[0].includes('CĐ3'), m.join(' / '));
  });
  await T('TLC_42', 'P2', async (D, x) => {
    for (const k of [1, 2, 3]) await D.addTopic(x.name('CĐ' + k)); await D.saveReopen();
    const pop = await sortPopup(D); await dragRow(D, pop, /CĐ3/, /CĐ1/);
    x.chk('Kéo được (popup CĐ3 lên đầu)', ((await popupItems(pop))[0] || '').includes('CĐ3'));
    await L.dlgBtn(D.page, /^(Đóng|Hủy)$/); await D.page.waitForTimeout(800); const n = await D.names(); x.chk('Đóng popup → thứ tự cũ CĐ1, CĐ2, CĐ3', n[0] && n[0].includes('CĐ1') && n[2] && n[2].includes('CĐ3'), n.join(' / '));
  });

  // ───────────── Người duyệt tài liệu chung ─────────────
  await T('TLC_45', 'P2', async (D, x) => {
    const o = await D.options(D.generalSel(), 'Người duyệt');     x.chk('Danh sách lọc: có «QA-AUTOTEST Người duyệt TL»', o.some((s) => s.includes(NGUOI_DUYET)), o.slice(0, 5).join(' / '));
    x.chk('Không có dòng không chứa «Người duyệt» (vd Thành viên)', !o.some((s) => s.includes(TV)), o.join(' / ')); await x.shot('loc'); await D.closeDropdown();
  });
  await T('TLC_46', 'P2', async (D, x) => {
    await D.tab(/^\s*Tài liệu\s*$/);
    const body46 = (await D.dlg().innerText().catch(() => '')).replace(/\s+/g, ' ');
    if (!/Người duyệt tài liệu chung/.test(body46)) {
      x.blocked = {
        cause: 'FEATURE',
        msg: 'UI Tài liệu đổi sang nhóm/cây; không còn ô «Người duyệt tài liệu chung» để chấm chọn 2 người (cùng TLC_51). Cần viết lại harness theo UI mới.',
      };
      await x.shot('khong-o-duyet-chung');
      return;
    }
    let r = await D.pick(D.generalSel(), NGUOI_DUYET); x.chk('Chọn nguoi_duyet_tl', r.ok);
    const o = await D.options(D.generalSel(), ''); x.chk('Người đã chọn ẩn khỏi danh sách', !o.some((s) => s.includes(NGUOI_DUYET)), o.slice(0, 5).join(' / ')); x.chk('Có «QA-AUTOTEST Thư ký»', o.some((s) => s.includes(THU_KY))); await D.closeDropdown();
    r = await D.pick(D.generalSel(), THU_KY); x.chk('Chọn thêm thu_ky', r.ok); const c = await D.generalChips(); x.chk('Ô có 2 thẻ', c.length === 2, c.join(' / '));
    await D.closeDropdown(); await D.page.waitForTimeout(500);
    const t = await D.save(); x.chk('Toast thành công', OK.test(t), t); await D.closeConfirm().catch(() => null); await D.open(); x.chk('Mở lại còn đủ 2 thẻ', (await D.generalChips()).length === 2);
  });
  await T('TLC_47', 'P2', async (D, x) => {
    await D.pick(D.generalSel(), NGUOI_DUYET); const o = await D.options(D.generalSel(), NGUOI_DUYET);     x.chk('Không chọn được lần hai (không còn dòng)', !o.some((s) => s.includes(NGUOI_DUYET)), o.join(' / ')); await D.closeDropdown();
    x.chk('Ô chỉ 1 thẻ', (await D.generalChips()).length === 1); await x.shot('mot-the');
  });
  await T('TLC_48', 'P3', async (D, x) => {
    const o = await D.options(D.generalSel(), 'khongcotenay'); const e = await emptyText(D); x.chk('Danh sách rỗng', o.length === 0, `${o.length}`); x.obs(`chữ trạng thái rỗng: «${e}» (D-31 R-1: chữ UI quan sát là kỳ vọng; lệch spec «Không tìm thấy kết quả» thì ghi Spec mismatch, không chấm FAIL vì chữ)`); await x.shot('rong'); await D.closeDropdown();
  });
  await T('TLC_49', 'P2', async (D, x) => {
    await D.tab(/^\s*Tài liệu\s*$/);
    const body49 = (await D.dlg().innerText().catch(() => '')).replace(/\s+/g, ' ');
    if (!/Người duyệt tài liệu chung/.test(body49)) {
      x.blocked = {
        cause: 'FEATURE',
        msg: 'UI Tài liệu đổi sang nhóm/cây; không còn ô «Người duyệt tài liệu chung» để bỏ thẻ (cùng TLC_51). Cần viết lại harness theo UI mới.',
      };
      await x.shot('khong-o-duyet-chung');
      return;
    }
    await D.pick(D.generalSel(), NGUOI_DUYET); let t = await D.save(); x.chk('Lưu có thẻ', OK.test(t), t); await D.closeConfirm().catch(() => null); await D.open();
    x.chk('Mở lại có thẻ', (await D.generalChips()).length === 1);
    await D.generalSel().locator('.ant-tag:not(.cannot-remove) .anticon-close').first().click({ force: true, timeout: 8000 }).catch(() => null); await D.page.waitForTimeout(600); x.chk('Bỏ thẻ → ô trống', (await D.generalChips()).length === 0);
    t = await D.save(); x.chk('Toast thành công', OK.test(t), t); await D.closeConfirm().catch(() => null); await D.open(); x.chk('Mở lại ô «Người duyệt tài liệu chung» trống', (await D.generalChips()).length === 0); await x.shot('bo-the');
  });
  await T('TLC_51', 'P3', async (D, x) => {
    // UI 12/2026: tab Tài liệu = nhóm/cây «Tài liệu chung», không còn ô «Người duyệt tài liệu chung» cũ.
    await D.tab(/^\s*Tài liệu\s*$/);
    const body = (await D.dlg().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const hasOld = /Người duyệt tài liệu chung/.test(body);
    await x.shot('tab-tai-lieu');
    if (!hasOld) {
      x.blocked = {
        cause: 'FEATURE',
        msg: 'UI Tài liệu đổi sang nhóm/cây («Tài liệu chung»); không còn ô «Người duyệt tài liệu chung» để chấm nhãn «chưa tham gia» (Q-HKG-49/D-42). Cần viết lại harness theo UI mới.',
      };
      return;
    }
    await D.pick(D.generalSel(), NGUOI_DUYET);
    x.obs(`thẻ người duyệt chung: «${(await D.generalChips()).join(' / ')}» (spec «chưa tham gia» — D-42/Q-HKG-49 đã chốt phạm vi người duyệt)`);
    await x.shot('the');
  });

  // ───────────── Người duyệt chủ đề ─────────────
  await T('TLC_57', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'tuDongDuyet', false);
    for (const w of [NGUOI_DUYET, THU_KY]) { const r = await D.pick(D.selectOf(i, 'duyetCD'), w); x.chk(`Chọn ${w}`, r.ok); }
    x.chk('Ô có 2 thẻ', (await D.chips(i, 'duyetCD')).length === 2); const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); x.chk('Còn đủ 2 thẻ', (await D.chips(0, 'duyetCD')).length === 2);
  });
  await T('TLC_58', 'P3', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'tuDongDuyet', false); await D.pick(D.selectOf(i, 'duyetCD'), NGUOI_DUYET);
    const o = await D.options(D.selectOf(i, 'duyetCD'), NGUOI_DUYET); x.chk('Không chọn được lần hai', !o.some((s) => s.includes(NGUOI_DUYET)), o.join(' / ')); await D.closeDropdown();
    const o2 = await D.options(D.selectOf(i, 'duyetCD'), 'khongcotenay'); x.chk('Gõ tên không có → rỗng', o2.length === 0); x.obs(`chữ rỗng: «${await emptyText(D)}»`); await D.closeDropdown();
  });
  await T('TLC_59', 'P2', async (D, x) => {
    const a = await D.addTopic(x.name('CĐ1')); await D.setSw(a, 'tuDongDuyet', false); await D.pick(D.selectOf(a, 'duyetCD'), NGUOI_DUYET);
    const b = await D.addTopic(x.name('CĐ2')); await D.setSw(b, 'tuDongDuyet', false); await D.pick(D.selectOf(b, 'duyetCD'), THU_KY);
    x.chk('CĐ1 vẫn chỉ người duyệt TL', (await D.chips(a, 'duyetCD')).join('|').includes('Người duyệt TL') && (await D.chips(a, 'duyetCD')).length === 1);
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t);
    const c1 = await D.chips(0, 'duyetCD'), c2 = await D.chips(1, 'duyetCD'); x.chk('CĐ1 chỉ Người duyệt TL; CĐ2 chỉ Thư ký (không lẫn)', c1.length === 1 && c1[0].includes('Người duyệt TL') && c2.length === 1 && c2[0].includes('Thư ký'), `${c1.join(',')} / ${c2.join(',')}`);
  });
  await T('TLC_75', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'tuDongDuyet', false); await D.pick(D.selectOf(i, 'duyetCD'), NGUOI_DUYET);
    await D.setSw(i, 'tuDongDuyet', true); x.chk('Bật lại → ô người duyệt chủ đề bị khóa', await D.selDisabled(i, 'duyetCD'));
    x.obs(`thẻ sau Bật lại: ${JSON.stringify(await D.chips(i, 'duyetCD'))} (xóa hay giữ mờ — PENDING Q-HKG-136, không chấm)`);
    const t = await D.saveReopen(); x.obs(`toast ${t}; mở lại: Tự động duyệt ${(await D.swOn(0, 'tuDongDuyet')) ? 'Bật' : 'Tắt'}, thẻ ${JSON.stringify(await D.chips(0, 'duyetCD'))}`);
  });
  await T('TLC_77', 'P3', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); const sw = D.sw(i, 'tuDongDuyet');
    await sw.click(); await sw.click(); await D.page.waitForTimeout(500); x.chk('Bấm nhanh 2 lần → về Bật; ô người duyệt vẫn khóa', (await D.swOn(i, 'tuDongDuyet')) && (await D.selDisabled(i, 'duyetCD')));
    await sw.focus(); await D.page.keyboard.press('Space'); await D.page.waitForTimeout(500); x.chk('Focus + Space → Tắt; ô mở', !(await D.swOn(i, 'tuDongDuyet')) && !(await D.selDisabled(i, 'duyetCD')));
    await D.page.keyboard.press('Space'); await D.page.waitForTimeout(500); x.chk('Space lần nữa → Bật', await D.swOn(i, 'tuDongDuyet'));
  });

  // ───────────── Truy cập chủ đề ─────────────
  await T('TLC_68', 'P3', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'dongBo', false);
    for (const w of [TV, HT]) { const r = await D.pick(D.selectOf(i, 'truyCap'), w); x.chk(`Chọn ${w}`, r.ok); }
    await x.shot('sau-chon'); x.chk('Ô truy cập có 2 thẻ', (await D.chips(i, 'truyCap')).length === 2, (await D.chips(i, 'truyCap')).join(' / '));
    const o = await D.options(D.selectOf(i, 'truyCap'), TV); x.chk('Không chọn trùng', !o.some((s) => s.includes(TV))); await D.closeDropdown();
    const t = await D.saveReopen(); x.chk('Toast thành công', OK.test(t), t); x.chk('Đồng bộ Tắt; đúng 2 thẻ', !(await D.swOn(0, 'dongBo')) && (await D.chips(0, 'truyCap')).length === 2, (await D.chips(0, 'truyCap')).join(' / '));
  });
};
