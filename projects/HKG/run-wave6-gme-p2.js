/**
 * HKG wave 6 · Giấy mời & Email (sheet 08) — P2/P3 nhóm A «Bảng giấy mời · Tải lên · Xem trước · Màn chờ».
 * Phiên dựng bằng API admin (D-25, Công bố, bắt đầu NGÀY MAI); giấy mời thêm/lưu bằng UI thật. Mỗi case dựng + dọn phiên riêng (D-01/D-02).
 * Phần kỳ vọng còn [PENDING Q-HKG] của một case: chép nguyên văn vào actual, KHÔNG chấm; các vế còn lại + sàn (không 5xx / trắng trang / stack trace) vẫn chấm.
 * Case mà TOÀN BỘ kỳ vọng dựa vào câu hỏi chưa chốt / [security] / tải nặng → NOT-RUN có lý do (K-01).
 *   node --use-system-ca projects/HKG/run-wave6-gme-p2.js [HKG_GME_50,...]
 */
const fs = require('fs');
const path = require('path');
const H = require('./w6-gme-p2-lib');
const TC = require('./testcases/imeeting/tc-data/gme.js');
const PR = Object.fromEntries(TC.map((t) => [t.id, t.priority]));
const ERR = /\b50[0-4]\b|Internal Server Error|Exception|stack ?trace|Cannot read/i;
const EXTS = 'doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg';

(async () => {
  const S = await H.init('w6-gme-p2', ['admin_A', 'thanh_vien', 'chu_tri', 'thu_ky', 'ho_tro']);
  const { W, RUN, V, B, want } = S; const P = () => S.page;
  const gm = (id, title, fn, o) => S.gm(id, title, PR[id], fn, o);
  const NAME = (tag, s) => `QA-AUTOTEST ${tag} ${RUN} ${s}`;
  const body = () => W.bodyText(P());
  const search = async (v) => { const s = P().locator('input[placeholder="Tìm kiếm theo tên giấy mời"]'); await s.fill(v); await s.press('Enter'); await P().waitForTimeout(2200); };
  const emptyText = () => P().evaluate(() => { const d = [...document.querySelectorAll('.ant-modal')].filter((m) => m.innerText.includes('Cập nhật phiên họp')).pop(); const e = (d || document).querySelector('.ant-table-placeholder, .ant-empty-description'); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; });
  const modalIcons = async () => { const m = await S.addModal(); if (!m) return []; return m.locator('button').filter({ hasNotText: /./ }); };
  const fx = (f) => fs.readFileSync(H.V_(f));

  // ═════ Nhóm A — bảng giấy mời, tìm kiếm ═════
  if (want('HKG_GME_05')) await gm('HKG_GME_05', 'Tài khoản không có quyền Sửa phiên không thêm / xóa được giấy mời (dùng thanh_vien; «ai không có quyền» còn PENDING Q-HKG-01)', async (c, m) => {
    await S.closeForm(); const tv = await W.login(S.browser, 'thanh_vien'); let r;
    try {
      const p = tv.page; await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3000);
      const menu = await p.evaluate(() => [...document.querySelectorAll('.ant-menu-item, .ant-menu-submenu-title, nav a')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
      const s = p.locator('input[type=search], input[placeholder*="Tìm" i]').first(); if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await p.waitForTimeout(2800); }
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first(); const hasRow = (await row.count()) > 0; const edit = hasRow ? await row.locator('button[aria-label="Sửa"]').count() : 0;
      await c.ev(p, 'buoc3-danh-sach'); let formNote = 'không có icon Sửa';
      let bad = [];
      if (edit) { await row.locator('button[aria-label="Sửa"]').first().click(); await p.waitForTimeout(4500); const t = await W.bodyText(p); bad = ['Tạo mới giấy mời', 'Tải lên giấy mời'].filter((x) => t.includes(x)); formNote = `form mở; nút thấy: ${bad.join(', ') || 'không có nút thêm/xóa'}`; await c.ev(p, 'buoc4-form'); }
      const t2 = await W.bodyText(p);
      r = V(!ERR.test(t2) && edit === 0 ? true : !ERR.test(t2) && bad.length === 0, `thanh_vien: menu [${menu.join(' | ').slice(0, 160)}]; thấy dòng phiên = ${hasRow}; icon Sửa = ${edit}; ${formNote}. [PENDING Q-HKG-01: «tài khoản nào thuộc nhóm không quyền Sửa» — chép lại, không chấm; dùng thanh_vien làm đại diện]`);
    } finally { await tv.ctx.close().catch(() => null); }
    return r;
  }, { noOpen: true });

  if (want('HKG_GME_08')) await gm('HKG_GME_08', 'Phiên có 2 giấy mời (1 tải lên, 1 tạo mới): bảng 2 dòng, cột Tiêu đề đúng', async (c, m, tag) => {
    const tl = await S.addDocx(tag, 'TL'); const cr = await S.editorCreate(`Giấy mời QA ${tag} ${RUN} TM`); if (!cr.ok) return B('TOOL', 'Không bấm được «Lưu» của trình soạn.');
    const tm = NAME(tag, 'TM'); const rr = await S.renameRow(P().locator('.ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: 'Giấy mời' }).first(), tm);
    const rows = await S.gmRows(); await c.ev(P(), 'buoc5-bang'); const toast = await S.saveForm(); await S.closeForm(); if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại.'); const rows2 = await S.gmRows(); await c.ev(P(), 'buoc7-mo-lai');
    const has = (rs) => rs.some((r) => r.includes(tl.replace(/\.docx$/, ''))) && rs.some((r) => r.includes(tm));
    return V(rr.ok && rows.length === 2 && has(rows) && /thành công/i.test(toast) && rows2.length === 2 && has(rows2), `Đổi tên TM = ${rr.ok}${rr.why}; bảng ${rows.length} dòng [${rows.map((r) => r.slice(0, 60)).join(' | ')}]; Lưu «${toast}»; mở lại ${rows2.length} dòng. [PENDING Q-HKG-72: thứ tự dòng / phân trang — chép, không chấm]`);
  });

  if (want('HKG_GME_10')) await gm('HKG_GME_10', 'Tìm chuỗi con <RUN_ID> → mọi giấy mời chứa chuỗi; xóa từ khóa → đủ dòng', async (c, m, tag) => {
    await S.addDocx(tag, 'A'); await S.addDocx(tag, 'B'); const n0 = (await S.gmRows()).length;
    await search(RUN); const r1 = await S.gmRows(); await c.ev(P(), 'buoc5-tim-runid'); await search(`${RUN} B`); const r2 = await S.gmRows(); await c.ev(P(), 'buoc6-tim-B'); await search(''); const r3 = await S.gmRows();
    return V(n0 === 2 && r1.length === 2 && r2.length === 1 && r2[0].includes(' B') && r3.length === 2, `Trước tìm ${n0}; tìm «${RUN}» → ${r1.length}; tìm «${RUN} B» → ${r2.length} («${(r2[0] || '').slice(0, 60)}»); xóa ô → ${r3.length}.`);
  });

  if (want('HKG_GME_11')) await gm('HKG_GME_11', 'Tìm tên không tồn tại → bảng rỗng, chữ thông báo rỗng', async (c, m, tag) => {
    await S.addDocx(tag, 'GM'); await search(NAME(tag, 'KHONGCO')); const rows = await S.gmRows(); const t = await emptyText(); await c.ev(P(), 'buoc4-rong');
    const same = /Không có dữ liệu nào để hiển thị/.test(t);
    return V(rows.length === 0 && t.length > 0 && !ERR.test(await body()), `Sau tìm: ${rows.length} dòng; chữ rỗng thật = «${t}»${same ? ' (khớp spec BMTPH_5)' : ' — KHÁC spec «Không có dữ liệu nào để hiển thị» → Spec mismatch, chép nguyên văn, không kết luận bug'}.`);
  });

  if (want('HKG_GME_12')) await gm('HKG_GME_12', 'Tìm chữ thường / không dấu với tên có dấu — ghi nhận (PENDING Q-HKG-76)', async (c, m, tag) => {
    const n = NAME(tag, 'Giấy mời Hội đồng') + '.docx'; await S.uploadFile(n, await S.docxBuf(tag, 'HD')); await S.confirmUpload();
    await search('giấy mời hội đồng'); const a = (await S.gmRows()).length; await c.ev(P(), 'buoc4-thuong'); await search('Giay moi Hoi dong'); const b = (await S.gmRows()).length; await c.ev(P(), 'buoc5-khong-dau'); await search('');
    return V(!ERR.test(await body()) && (await S.gmRows()).length === 1, `Ghi nhận (không chấm — Q-HKG-76): tìm chữ thường → ${a} dòng; tìm không dấu → ${b} dòng. Sàn: không lỗi hệ thống, xóa ô tìm → 1 dòng.`);
  });

  if (want('HKG_GME_13')) await gm('HKG_GME_13', 'Từ khóa %, _, </td> → không lỗi, ô tìm hiện nguyên văn (PENDING Q-HKG-135 cho % và _)', async (c, m, tag) => {
    await S.addDocx(tag, 'GM'); const out = [];
    for (const k of ['%', '_', '</td>']) { await search(k); const v = await P().locator('input[placeholder="Tìm kiếm theo tên giấy mời"]').inputValue(); out.push({ k, v, n: (await S.gmRows()).length, err: ERR.test(await body()) }); await c.ev(P(), 'tim-' + (k === '%' ? 'phantram' : k === '_' ? 'gachduoi' : 'the')); }
    const cols = await P().evaluate(() => { const d = [...document.querySelectorAll('.ant-modal')].filter((m) => m.innerText.includes('Cập nhật phiên họp')).pop(); return [...(d || document).querySelectorAll('.ant-table-thead th')].filter((e) => e.getClientRects().length).map((e) => e.innerText.trim()); });
    return V(out.every((o) => o.v === o.k && !o.err) && cols.includes('Tiêu đề') && cols.includes('Hành động'), `Ghi nhận số dòng (không chấm % và _ — Q-HKG-135): ${out.map((o) => `«${o.k}» → ô hiện «${o.v}», ${o.n} dòng`).join('; ')}; cột bảng: ${cols.join(', ')}.`);
  });

  // ═════ Nhóm U — modal «Thêm giấy mời» ═════
  if (want('HKG_GME_50')) await gm('HKG_GME_50', 'Modal «Thêm giấy mời» đủ chữ hướng dẫn, đuôi, «Tối đa 50MB»', async (c) => {
    await S.btn(P(), /Tải lên giấy mời/); await P().waitForTimeout(2200); const m = await S.addModal(); const t = m ? (await m.innerText()).replace(/\s+/g, ' ') : ''; await c.ev(P(), 'buoc3-modal');
    const ck = { 'tiêu đề Thêm giấy mời': /Thêm giấy mời/.test(t), 'Kéo file từ máy vào': /Kéo file từ máy vào/.test(t), 'đủ đuôi': EXTS.split(', ').every((e) => t.includes(e)), 'Tối đa 50MB': /Tối đa 50\s?MB/i.test(t) };
    await S.cancelUpload(); return V(!!m && Object.values(ck).every(Boolean), `Chữ modal: «${t.slice(0, 330)}»; kiểm: ${JSON.stringify(ck)}.`);
  });
  const blockCase = (id, title, name, bufFn, mime) => want(id) && gm(id, title, async (c, m, tag) => {
    const n = NAME(tag, name); const u = await S.uploadFile(n, await bufFn(), mime); await c.ev(P(), 'buoc3-thong-bao'); const inWait = /File chờ xác nhận/.test(u.info) && u.info.includes(name); await S.cancelUpload(); const rows = await S.gmRows();
    return V(/Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg/.test(u.toast + ' ' + u.info) && !inWait && rows.length === 0, `Toast: «${u.toast.slice(0, 170)}»; vào File chờ = ${inWait}; bảng ${rows.length} dòng.`);
  });
  blockCase('HKG_GME_56', '.html → chặn như .exe', 'GM.html', async () => Buffer.from('<html><body>QA-AUTOTEST</body></html>'), 'text/html');
  blockCase('HKG_GME_57', '.xls (không có trong danh sách) → chặn', 'GM.xls', async () => fx('valid_xls_50KB.xls'));
  blockCase('HKG_GME_59', 'Đuôi kép .pdf.exe → chặn', 'Hóa đơn.pdf.exe', async () => fs.readFileSync(H.INV_('invalid_exe_10KB.exe')));

  if (want('HKG_GME_54')) await gm('HKG_GME_54', '.ppt: UI cho, spec không có → ghi nhận', async (c, m, tag) => {
    const n = NAME(tag, 'GM.ppt'); const r = await S.addFile(n, fx('valid_ppt_50KB.ppt')); await c.ev(P(), 'buoc3-sau-xac-nhan'); const rows = await S.gmRows();
    return V(r.added && rows.length === 1, `Upload .ppt: ${r.added ? 'nhận vào File chờ' : 'BỊ CHẶN «' + r.toast.slice(0, 120) + '»'}; bảng ${rows.length} dòng. UI liệt kê ppt; spec BMTPH_78–79 không có ppt → Spec mismatch (chép nguyên văn, không kết luận bug).`);
  });
  if (want('HKG_GME_58')) await gm('HKG_GME_58', 'Đuôi viết hoa .PDF → nhận như .pdf', async (c, m, tag) => {
    const r = await S.addFile(NAME(tag, 'GM.PDF'), fx('valid_pdf_100KB.pdf'), 'application/pdf'); await c.ev(P(), 'buoc3-sau-xac-nhan'); const rows = await S.gmRows();
    return V(r.added && rows.length === 1 && !/Không đúng định dạng/.test(r.toast), `.PDF: ${r.added ? 'nhận' : 'BỊ CHẶN «' + r.toast.slice(0, 120) + '»'}; bảng ${rows.length} dòng.`);
  });
  if (want('HKG_GME_60')) await gm('HKG_GME_60', 'Nội dung .exe đổi đuôi .pdf → không cho nhận (D-97 / Q-HKG-132)', async (c, m, tag) => {
    const r = await S.addFile(NAME(tag, 'GM.pdf'), fs.readFileSync(H.INV_('invalid_exe_10KB.exe')), 'application/pdf'); await c.ev(P(), 'buoc3-ket-qua'); const rows = await S.gmRows(); const err = ERR.test(await body());
    const blocked = !r.added && rows.length === 0;
    return V(blocked && !err, `D-97: không cho nhận. ${r.added || rows.length ? 'NHẬN vào File chờ/bảng → ' + rows.length + ' dòng' : 'CHẶN «' + (r.toast || '(không toast)').slice(0, 120) + '»'}. Sàn không 5xx = ${!err}.`);
  });
  if (want('HKG_GME_61')) await gm('HKG_GME_61', 'Tệp .docx 0 byte → không cho nhận (D-97 / Q-HKG-132)', async (c, m, tag) => {
    const r = await S.addFile(NAME(tag, 'GM.docx'), Buffer.alloc(0)); await c.ev(P(), 'buoc3-ket-qua'); const rows = await S.gmRows(); const err = ERR.test(await body());
    const blocked = !r.added && rows.length === 0;
    return V(blocked && !err, `D-97: 0 byte không nhận. ${r.added || rows.length ? 'NHẬN → ' + rows.length + ' dòng' : 'CHẶN «' + (r.toast || '(không toast)').slice(0, 120) + '»'}. Sàn không 5xx = ${!err}.`);
  });

  if (want('HKG_GME_64')) await gm('HKG_GME_64', 'File chờ: «Xem» mở đúng tệp; «Tải xuống» tải đúng tên', async (c, m, tag) => {
    const n = NAME(tag, 'GM.docx'); const u = await S.uploadFile(n, await S.docxBuf(tag, 'GM')); await c.ev(P(), 'buoc3-file-cho');
    const icons = await modalIcons(); const cnt = await icons.count(); if (cnt < 3) { await S.cancelUpload(); return B('FEATURE', `File chờ chỉ có ${cnt} nút icon (kỳ vọng 3: Xem · Tải xuống · Xóa). Chữ: ${u.info.slice(0, 160)}`); }
    const [d] = await Promise.all([P().waitForEvent('download', { timeout: 20000 }).catch(() => null), icons.nth(1).click().catch(() => null)]);
    const buf = await S.dlBytes(d); const xml = buf ? await S.docXml(buf) : ''; await c.ev(P(), 'buoc5-sau-tai');
    await icons.nth(0).click().catch(() => null); await P().waitForTimeout(5000); await c.ev(P(), 'buoc4-xem'); const t = await body(); const xemOk = t.includes(n.replace(/\.docx$/, '')) && !ERR.test(t);
    await P().keyboard.press('Escape').catch(() => null); await S.cancelUpload();
    return V(!!d && d.suggestedFilename() === n && xml.includes(`Giấy mời QA ${tag} ${RUN} GM`) && xemOk, `Tải xuống: ${d ? 'tên «' + d.suggestedFilename() + '»' : 'KHÔNG có tải về'}; document.xml chứa dòng nội dung = ${xml.includes(`Giấy mời QA ${tag} ${RUN} GM`)}; Xem: tiêu đề tệp hiện, không lỗi = ${xemOk} (nội dung trong khung xem: xác nhận bằng ảnh buoc4-xem).`);
  });
  if (want('HKG_GME_65')) await gm('HKG_GME_65', 'File chờ: «Xóa» → mất khỏi «File chờ xác nhận»; Xác nhận không thêm dòng', async (c, m, tag) => {
    await S.uploadFile(NAME(tag, 'GM.docx'), await S.docxBuf(tag, 'GM')); const icons = await modalIcons(); if ((await icons.count()) < 3) return B('FEATURE', 'File chờ không đủ 3 nút icon.');
    await icons.nth(2).click().catch(() => null); await P().waitForTimeout(1200); const ask = await P().locator('.ant-modal-confirm, .ant-popover, .ant-popconfirm, [role=dialog]').filter({ hasText: /xóa|chắc chắn/i }).last().innerText().catch(() => ''); await W.dlgBtn(P(), /^(Xóa|Đồng ý|OK|Xác nhận)$/).catch(() => null); await P().waitForTimeout(1500);
    const m2 = await S.addModal(); const t = m2 ? (await m2.innerText()).replace(/\s+/g, ' ') : ''; await c.ev(P(), 'buoc4-sau-xoa'); const gone = !/File chờ xác nhận \(1\)/.test(t) && !t.includes(`${tag} ${RUN} GM`);
    if (m2) await S.btn(P(), /^\s*Xác nhận\s*$/, m2); await P().waitForTimeout(2000); const rows = await S.gmRows(); await c.ev(P(), 'buoc5-sau-xac-nhan');
    return V(gone && rows.length === 0, `Hộp hỏi khi xóa file chờ: «${ask.replace(/\s+/g, ' ').slice(0, 100)}»; sau xóa chữ modal: «${t.slice(0, 200)}»; mất khỏi danh sách chờ = ${gone}; bảng sau Xác nhận ${rows.length} dòng.`);
  });
  if (want('HKG_GME_66')) await gm('HKG_GME_66', 'Sửa tên tài liệu chờ (spec BMTPH_106–107) — UI chỉ có Xem · Tải xuống · Xóa', async (c, m, tag) => {
    const u = await S.uploadFile(NAME(tag, 'GM.docx'), await S.docxBuf(tag, 'GM')); const icons = await modalIcons(); const cnt = await icons.count(); const hasInput = await (await S.addModal()).locator('input[type=text]').count(); await c.ev(P(), 'buoc3-file-cho'); await S.cancelUpload();
    return V(cnt === 3 && hasInput === 0, `File chờ: ${cnt} nút icon, ô sửa tên = ${hasInput}. Spec BMTPH_106–107 có sửa tên tài liệu chờ; UI Observed chỉ Xem · Tải xuống · Xóa → ${cnt === 3 && hasInput === 0 ? 'Spec mismatch (ghi nhận, không kết luận bug)' : 'khác Observed — chép lại'}. Chữ: ${u.info.slice(0, 120)}`);
  });
  if (want('HKG_GME_67')) await gm('HKG_GME_67', 'Chọn 3 tệp → «File chờ xác nhận (3)» → Xác nhận → 3 dòng (PENDING Q-HKG-130: chọn nhiều một lần)', async (c, m, tag) => {
    await S.btn(P(), /Tải lên giấy mời/); await P().waitForTimeout(2000); const multi = await P().locator('input[type=file]').last().evaluate((e) => e.multiple); const mk = async (s) => ({ name: NAME(tag, s + '.docx'), mimeType: 'application/octet-stream', buffer: await S.docxBuf(tag, s) });
    let how = 'một lần';
    if (multi) { await P().locator('input[type=file]').last().setInputFiles([await mk('A'), await mk('B'), await mk('C')]); await P().waitForTimeout(3500); }
    else { how = 'từng tệp (input không multiple)'; for (const s of ['A', 'B', 'C']) { await P().locator('input[type=file]').last().setInputFiles(await mk(s)); await P().waitForTimeout(2500); } }
    const mod = await S.addModal(); const t = mod ? (await mod.innerText()).replace(/\s+/g, ' ') : ''; await c.ev(P(), 'buoc3-file-cho'); const cntOk = /File chờ xác nhận \(3\)/.test(t);
    await S.confirmUpload(); const rows = await S.gmRows(); await c.ev(P(), 'buoc4-3-dong');
    return V(cntOk && rows.length === 3 && !ERR.test(await body()), `input multiple = ${multi} [PENDING Q-HKG-130 — chép, không chấm]; chọn ${how}; chữ «${(t.match(/File chờ xác nhận \(\d+\)/) || ['không thấy'])[0]}»; sau Xác nhận ${rows.length} dòng.`);
  });
  if (want('HKG_GME_68')) await gm('HKG_GME_68', 'Có file chờ → «Hủy» → không thêm dòng', async (c, m, tag) => {
    await S.uploadFile(NAME(tag, 'GM.docx'), await S.docxBuf(tag, 'GM')); await S.cancelUpload(); await c.ev(P(), 'buoc4-sau-huy'); const rows = await S.gmRows();
    await S.btn(P(), /Tải lên giấy mời/); await P().waitForTimeout(1800); const mod = await S.addModal(); const t = mod ? (await mod.innerText()).replace(/\s+/g, ' ') : ''; const left = /File chờ xác nhận \(\d+\)/.test(t); await S.cancelUpload();
    return V(rows.length === 0 && !!mod, `Sau Hủy: modal đóng, bảng ${rows.length} dòng. Mở lại modal: ${left ? 'CÒN tệp chờ cũ («' + (t.match(/File chờ xác nhận \(\d+\)/) || [''])[0] + '»)' : 'không còn tệp chờ cũ'} (ghi nhận).`);
  });
  if (want('HKG_GME_69')) await gm('HKG_GME_69', 'Xác nhận khi chưa chọn tệp → ghi nhận', async (c) => {
    await S.btn(P(), /Tải lên giấy mời/); await P().waitForTimeout(2000); const mod = await S.addModal(); const b = mod ? await W.visibleLast(mod.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })) : null; const disabled = b ? await b.isDisabled() : null;
    if (b && !disabled) await b.click().catch(() => null); await P().waitForTimeout(1500); const toast = await W.toasts(P()); const still = !!(await S.addModal()); await c.ev(P(), 'buoc3-ket-qua'); const rows = await S.gmRows(); const err = ERR.test(await body()); if (still) await S.cancelUpload();
    return V(!err && rows.length === 0, `Nút «Xác nhận»: ${b ? (disabled ? 'mờ (disabled)' : 'bấm được') : 'không thấy'}; sau bấm: modal ${still ? 'còn mở' : 'đóng'}, toast «${toast.slice(0, 120)}», bảng ${rows.length} dòng. Ghi nhận (không chấm hành vi); sàn: không lỗi hệ thống = ${!err}.`);
  });
  if (want('HKG_GME_70')) await gm('HKG_GME_70', 'Tệp trùng tên giấy mời đã có → ghi nhận (PENDING Q-HKG-137)', async (c, m, tag) => {
    const n = NAME(tag, 'GM.docx'); await S.addFile(n, await S.docxBuf(tag, 'GM')); const r2 = await S.addFile(n, await S.docxBuf(tag, 'GM2')); await c.ev(P(), 'buoc4-sau-trung'); const rows = await S.gmRows(); const err = ERR.test(await body());
    return V(!err, `Ghi nhận (không chấm — Q-HKG-137): tải lần 2 cùng tên: ${r2.added ? 'nhận' : 'chặn «' + r2.toast.slice(0, 100) + '»'}; bảng ${rows.length} dòng [${rows.map((r) => r.slice(0, 50)).join(' | ')}]. Sàn: không lỗi hệ thống = ${!err}.`);
  });
  if (want('HKG_GME_71')) await gm('HKG_GME_71', 'Tên tệp tiếng Việt có dấu, khoảng trắng, ngoặc, # → hiện đúng tên; tải về giữ tên', async (c, m, tag) => {
    const base = NAME(tag, 'Đơn kiến nghị (bản chính) #1'); const r = await S.addFile(base + '.docx', await S.docxBuf(tag, 'DK')); const rows = await S.gmRows(); await c.ev(P(), 'buoc3-bang'); const shown = rows.some((x) => x.includes('Đơn kiến nghị (bản chính) #1'));
    const row = S.rowEl('Đơn kiến nghị'); const dl = row.locator('[aria-label=download]').first(); const [d] = await Promise.all([P().waitForEvent('download', { timeout: 20000 }).catch(() => null), dl.click().catch(() => null)]);
    return V(r.added && shown && !!d && d.suggestedFilename() === base + '.docx', `Dòng hiện đúng = ${shown} («${(rows[0] || '').slice(0, 90)}»); tên tải về = «${d ? d.suggestedFilename() : 'không tải được'}» (kỳ vọng «${base}.docx»).`);
  });
  if (want('HKG_GME_72')) await gm('HKG_GME_72', 'Kéo-thả tệp vào modal → nhận như chọn', async (c, m, tag) => {
    await S.btn(P(), /Tải lên giấy mời/); await P().waitForTimeout(2000); const n = NAME(tag, 'GM.docx'); const b64 = (await S.docxBuf(tag, 'GM')).toString('base64');
    const dropped = await P().evaluate(({ n, b64 }) => { const mods = [...document.querySelectorAll('.ant-modal-content,.ant-modal-container')].filter((e) => e.getClientRects().length && /Thêm giấy mời/.test(e.innerText)); const m = mods[mods.length - 1]; if (!m) return 'no-modal'; const zone = m.querySelector('.ant-upload-drag, [class*=dragger], [class*=drop], [class*=upload]') || m; const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); const dt = new DataTransfer(); dt.items.add(new File([bin], n, { type: 'application/octet-stream' })); for (const t of ['dragenter', 'dragover', 'drop']) zone.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt })); return zone.className.toString().slice(0, 60); }, { n, b64 });
    await P().waitForFunction(() => /File chờ xác nhận/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => null); const mod = await S.addModal(); const t = mod ? (await mod.innerText()).replace(/\s+/g, ' ') : ''; await c.ev(P(), 'buoc4-sau-tha');
    const queued = /File chờ xác nhận \(1\)/.test(t); if (!queued) { await S.cancelUpload(); return B('TOOL', `Sự kiện kéo-thả giả lập (vùng «${dropped}») không được trang nhận — chưa kết luận về sản phẩm; chữ modal: ${t.slice(0, 160)}`); }
    await S.confirmUpload(); const rows = await S.gmRows(); await c.ev(P(), 'buoc5-bang'); const icons = await S.rowIcons(S.rowEl(tag));
    return V(rows.length === 1 && rows[0].includes(n.replace(/\.docx$/, '')), `Thả vào vùng «${dropped}» → File chờ (1); bảng ${rows.length} dòng «${(rows[0] || '').slice(0, 80)}» (có kèm đuôi = ${/\.docx/.test(rows[0] || '')}); icon dòng: ${icons.join(', ')}.`);
  });
  if (want('HKG_GME_74')) await gm('HKG_GME_74', 'Chọn từ thư viện tệp .zip → chặn', async (c) => {
    await S.btn(P(), /Tải lên giấy mời/); await P().waitForTimeout(2000); const mod = await S.addModal(); const t = mod ? (await mod.innerText()).replace(/\s+/g, ' ') : ''; const lib = /thư viện/i.test(t); await c.ev(P(), 'modal-them-giay-moi');
    const zip = fs.existsSync(path.join(W.FIX, '..', 'archive', 'archive_zip_chua_pdf_hop_le.zip')) ? fs.readFileSync(path.join(W.FIX, '..', 'archive', 'archive_zip_chua_pdf_hop_le.zip')) : null; let side = 'không có fixture zip';
    if (zip) { const u = await S.uploadFile(`QA-AUTOTEST HKG_GME_74 ${RUN} TV.zip`, zip, 'application/zip'); side = `tải .zip trực tiếp: ${/Không đúng định dạng/.test(u.toast + u.info) ? 'bị chặn «' + u.toast.slice(0, 90) + '»' : 'KHÔNG bị chặn'}`; await S.cancelUpload(); } else await S.cancelUpload();
    return B('FEATURE', `Modal «Thêm giấy mời» ${lib ? 'có chữ «thư viện» (chưa tìm ra lối chọn tự động)' : 'KHÔNG có lối «Chọn từ thư viện»'}; không dựng được bước 1 «tệp .zip trong Thư viện cá nhân» theo TC. Quan sát phụ (không thay thế TC): ${side}. Chữ modal: ${t.slice(0, 200)}`);
  });

  // ═════ Nhóm R — hàng giấy mời, xem trước ═════
  const iconOf = (tag, a) => S.rowEl(tag).locator(`[aria-label=${a}]`).first();
  const title0 = (d) => d ? d.evaluate((el) => { const x = [...el.querySelectorAll('*')].filter((e) => e.children.length === 0 && /\.(docx|pdf|xlsx|pptx|txt|png|jpg|jpeg)\s*$/i.test((e.innerText || '').trim())).map((e) => e.innerText.trim()); return x[0] || null; }) : Promise.resolve(null);
  const closePrev = async () => {
    // Preview overlay: nút X / aria-label close (Esc đôi khi không đóng — GME_79 TOOL 2026-12-07).
    for (let i = 0; i < 3; i++) {
      const closed = await P().evaluate(() => {
        const btns = [...document.querySelectorAll('button, [role=button], .anticon-close')].filter((e) => e.getClientRects().length);
        const hit = btns.find((b) => {
          const a = (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '');
          return /^(close|đóng)$/i.test(a.trim()) || /anticon-close/.test(b.className || '') || b.classList.contains('ant-modal-close-x');
        });
        if (hit) { (hit.closest('button') || hit).click(); return true; }
        return false;
      }).catch(() => false);
      await P().keyboard.press('Escape').catch(() => null);
      await P().waitForTimeout(700);
      const still = await P().locator('.ant-modal, [role=dialog]').filter({ hasText: /\.(docx|pdf|xlsx|pptx|txt|png)\b/i }).count().catch(() => 0);
      if (!still) break;
      if (!closed) await P().mouse.click(20, 20).catch(() => null);
    }
  };
  if (want('HKG_GME_77')) await gm('HKG_GME_77', 'Tải về từ xem trước → đúng tên và đuôi', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM'); await S.saveForm(); await iconOf(tag, 'eye').click(); await P().waitForTimeout(6000); await c.ev(P(), 'buoc3-xem-truoc');
    const [d] = await Promise.all([P().waitForEvent('download', { timeout: 20000 }).catch(() => null), P().locator('[aria-label=download]').last().click().catch(() => null)]); const buf = await S.dlBytes(d); const xml = buf ? await S.docXml(buf) : ''; await c.ev(P(), 'buoc5-sau-tai'); await closePrev();
    return V(!!d && d.suggestedFilename() === n && xml.includes(`Giấy mời QA ${tag} ${RUN} GM`), `Tải từ xem trước: «${d ? d.suggestedFilename() : 'không tải được'}» (kỳ vọng «${n}»); document.xml chứa nội dung = ${xml.includes(`Giấy mời QA ${tag} ${RUN} GM`)}.`);
  });
  if (want('HKG_GME_78')) await gm('HKG_GME_78', 'Toàn màn hình với .docx: có thanh công cụ; tải về; thu nhỏ → về xem trước', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM'); await S.saveForm(); await iconOf(tag, 'eye').click(); await P().waitForTimeout(6000);
    const labels = await P().evaluate(() => [...document.querySelectorAll('[role=img][aria-label], button[aria-label]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('aria-label'))); await c.ev(P(), 'buoc3-xem-truoc');
    const fs_ = P().locator('[aria-label*=fullscreen i], [aria-label*=expand i], [aria-label*=arrows-alt i]').last(); if (!(await fs_.count())) { await closePrev(); return V(false, `Xem trước không có icon toàn màn hình (aria-label thấy: ${[...new Set(labels)].join(', ')}).`, 'Potential Failure — chưa phân loại (không thấy icon toàn màn hình; có thể Testcase Issue — QA xác nhận UI)'); }
    await fs_.click().catch(() => null); await P().waitForTimeout(4000); await c.ev(P(), 'buoc5-toan-man-hinh'); const tools = await P().evaluate(() => [...document.querySelectorAll('.e-toolbar-item, .e-tbar-btn, [class*=toolbar] button')].filter((e) => e.getClientRects().length).map((e) => (e.getAttribute('title') || e.getAttribute('aria-label') || e.innerText || '').trim()).filter(Boolean).slice(0, 30));
    const [d] = await Promise.all([P().waitForEvent('download', { timeout: 15000 }).catch(() => null), P().locator('[aria-label=download]').last().click().catch(() => null)]);
    const back = P().locator('[aria-label*=fullscreen-exit i], [aria-label*=compress i], [aria-label*=shrink i], [aria-label*=close i]').last(); if (await back.count()) await back.click().catch(() => null); await P().waitForTimeout(2000); await c.ev(P(), 'buoc7-thu-nho'); const dlg = await S.previewDlg(n.replace(/\.docx$/, ''));
    await closePrev();
    return V(tools.length > 0 && !!d && d.suggestedFilename() === n && !!dlg, `Icon: ${[...new Set(labels)].join(', ')}; công cụ thấy ở toàn màn hình: ${tools.join(' | ') || 'không có'}; tải: «${d ? d.suggestedFilename() : 'không'}»; sau thu nhỏ về dialog xem trước = ${!!dlg}.`);
  });
  if (want('HKG_GME_79')) await gm('HKG_GME_79', 'Mỗi định dạng .docx, .pdf, .xlsx, .pptx, .txt, .png xem được', async (c, m, tag) => {
    const set = [['docx', null], ['pdf', 'valid_pdf_100KB.pdf'], ['xlsx', 'valid_xlsx_50KB.xlsx'], ['pptx', 'valid_pptx_50KB.pptx'], ['txt', 'valid_txt_1KB.txt'], ['png', 'valid_png_500KB.png']];
    for (const [e, f] of set) { const n = NAME(tag, `GM.${e}`); const r = await S.addFile(n, f ? fx(f) : await S.docxBuf(tag, 'GM')); if (!r.added) return B('TOOL', `Không thêm được .${e}: ${r.toast.slice(0, 100)}`); }
    await S.saveForm(); const out = [];
    for (const [e] of set) {
      await closePrev();
      const eye = S.rowEl(`GM.${e}`).locator('[aria-label=eye], button:has([aria-label=eye]), .anticon-eye').first();
      if (!(await eye.count())) { out.push(`${e}: không có icon Xem`); continue; }
      await eye.click({ force: true, timeout: 15000 }).catch(async () => {
        await S.rowEl(`GM.${e}`).locator('button').nth(0).click({ force: true }).catch(() => null);
      });
      await P().waitForTimeout(6500); await c.ev(P(), 'xem-' + e); const t = await body(); const kinds = await P().evaluate(() => ({ canvas: document.querySelectorAll('canvas').length, iframe: document.querySelectorAll('iframe').length, img: [...document.querySelectorAll('img')].filter((i) => i.getClientRects().length && i.naturalWidth > 50).length }));
      out.push(`${e}: ${ERR.test(t) ? 'LỖI hiển thị' : 'ok'} (canvas ${kinds.canvas}, iframe ${kinds.iframe}, img ${kinds.img})`); await closePrev(); if (!(await S.editDlg())) { out.push('  (không về được form — dừng)'); break; }
    }
    return V(out.length === 6 && out.every((x) => /: ok/.test(x)), `Xem trước từng định dạng: ${out.join('; ')}. Nội dung hiển thị: xác nhận bằng ảnh xem-<đuôi> (DOM không đọc được).`);
  });
  if (want('HKG_GME_80')) await gm('HKG_GME_80', '1 giấy mời: không có < >; 3 giấy mời: < > chuyển trái / phải', async (c, m, tag) => {
    const nm = (s) => NAME(tag, s + '.docx'); await S.addDocx(tag, 'A'); await S.saveForm(); await iconOf(tag, 'eye').click(); await P().waitForTimeout(6000);
    const navCnt = () => P().locator('[aria-label=left], [aria-label=right], [aria-label*=chevron-left i], [aria-label*=chevron-right i], [aria-label*=arrow-left i], [aria-label*=arrow-right i]').count();
    const one = await navCnt(); await c.ev(P(), 'buoc4-1-giay-moi'); await closePrev(); await S.addDocx(tag, 'B'); await S.addDocx(tag, 'C'); await S.saveForm();
    await S.rowEl(`${RUN} A.docx`).locator('[aria-label=eye]').first().click(); await P().waitForTimeout(6000); const three = await navCnt(); await c.ev(P(), 'buoc6-3-giay-moi');
    const next = P().locator('[aria-label=right], [aria-label*=chevron-right i], [aria-label*=arrow-right i]').last(); const prev = P().locator('[aria-label=left], [aria-label*=chevron-left i], [aria-label*=arrow-left i]').last();
    const cur = async () => { const t = await title0(await S.previewDlg(RUN)); return t ? (t.match(/ ([ABC])\.docx/) || [])[1] || t : null; };
    if (!three) { await closePrev(); return V(false, `1 giấy mời: ${one} nút < >; 3 giấy mời: không thấy nút < > (dò aria-label left/right/chevron/arrow).`, 'Potential Failure — chưa phân loại (không thấy nút chuyển; có thể selector — xem ảnh buoc6)'); }
    const seq = [await cur()]; for (const [b, k] of [[next, 'A→'], [next, ''], [prev, ''], [prev, '']]) { await b.click().catch(() => null); await P().waitForTimeout(2500); seq.push(await cur()); }
    await c.ev(P(), 'buoc7-chuyen'); await prev.click().catch(() => null); await P().waitForTimeout(2200); const wrapPrev = await cur(); await next.click().catch(() => null); await P().waitForTimeout(2200); const wrapNext = await cur(); await closePrev();
    return V(one === 0 && three > 0 && seq.join('') === 'ABCBA' && wrapPrev === 'C' && wrapNext === 'A', `1 giấy mời: ${one} nút < >; 3 giấy mời: ${three}; dãy A→…: ${seq.join(' → ')} (kỳ vọng A→B→C→B→A); từ A bấm <: ${wrapPrev} (kỳ vọng C); rồi bấm >: ${wrapNext} (kỳ vọng A).`);
  });
  if (want('HKG_GME_81')) await gm('HKG_GME_81', 'Ảnh: xoay trái / phải 90°, phóng to / thu nhỏ, kéo, về ban đầu', async (c, m, tag) => {
    const r = await S.addFile(NAME(tag, 'GM.png'), fx('valid_png_500KB.png'), 'image/png'); if (!r.added) return B('TOOL', 'Không thêm được ảnh.'); await S.saveForm(); await S.rowEl('GM.png').locator('[aria-label=eye]').first().click(); await P().waitForTimeout(6000);
    const labels = [...new Set(await P().evaluate(() => [...document.querySelectorAll('[role=img][aria-label], button[aria-label]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('aria-label'))))]; await c.ev(P(), 'buoc3-xem-anh');
    const tf = () => P().evaluate(() => { const i = [...document.querySelectorAll('img')].filter((x) => x.getClientRects().length && x.naturalWidth > 50).pop(); if (!i) return null; const r = i.getBoundingClientRect(); const p = i.closest('[style*=transform]'); return { t: (i.style.transform || '') + '|' + (p ? p.style.transform : ''), w: Math.round(r.width), h: Math.round(r.height) }; });
    const find = (re) => P().locator('[role=img][aria-label], button[aria-label]').filter({ has: P().locator('xpath=.') }).evaluateAll((els, s) => els.filter((e) => new RegExp(s, 'i').test(e.getAttribute('aria-label')) && e.getClientRects().length).length, re.source);
    const hasCtl = { rotl: await find(/rotate-left/), rotr: await find(/rotate-right/), zin: await find(/zoom-in/), zout: await find(/zoom-out/) };
    if (!Object.values(hasCtl).every((x) => x > 0)) { await closePrev(); return B('TOOL', `Không dò được đủ nút xoay/zoom theo aria-label (thấy: ${labels.join(', ')}). Chưa kết luận sản phẩm — cần khảo sát selector.`); }
    const click = async (re) => { await P().locator(`[aria-label*=${re}]`).last().click().catch(() => null); await P().waitForTimeout(700); };
    const t0 = await tf(); await click('rotate-right'); const t1 = await tf(); await click('rotate-left'); await click('rotate-left'); const t2 = await tf(); await click('rotate-right'); await click('zoom-in'); const t3 = await tf(); await click('zoom-out'); await click('zoom-out'); const t4 = await tf();
    const reset = P().locator('[aria-label*=reload i], [aria-label*=undo i], [aria-label*=sync i], [aria-label*=redo i]').last(); if (await reset.count()) await reset.click().catch(() => null); await P().waitForTimeout(800); const t5 = await tf(); await c.ev(P(), 'buoc5-sau-thao-tac'); await closePrev();
    const rot = t1 && t0 && t1.t !== t0.t; const zoom = t3 && t4 && t3.w > t4.w;
    return V(!!rot && !!zoom && t5 && t0 && t5.w === t0.w, `Trạng thái ảnh: ban đầu ${JSON.stringify(t0)}; xoay phải ${JSON.stringify(t1)}; xoay trái×2 ${JSON.stringify(t2)}; phóng to ${JSON.stringify(t3)}; thu nhỏ×2 ${JSON.stringify(t4)}; về ban đầu ${JSON.stringify(t5)} (nút về ban đầu ${(await reset.count()) ? 'có' : 'KHÔNG thấy'}). Kéo ảnh: chưa tự động hóa (chuột kéo) — không chấm.`);
  });
  if (want('HKG_GME_84')) await gm('HKG_GME_84', 'Icon «Tải xuống» → tên tệp = tiêu đề giấy mời; sau khi đổi tên → ghi nhận', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM'); await S.saveForm(); const dl = () => Promise.all([P().waitForEvent('download', { timeout: 20000 }).catch(() => null), iconOf(tag, 'download').click().catch(() => null)]).then(([d]) => d);
    const d1 = await dl(); const buf = await S.dlBytes(d1); const xml = buf ? await S.docXml(buf) : ''; await c.ev(P(), 'buoc4-tai-lan-1');
    const nn = NAME(tag, 'DOI'); const rr = await S.renameRow(S.rowEl(tag), nn); const d2 = await Promise.all([P().waitForEvent('download', { timeout: 20000 }).catch(() => null), S.rowEl('DOI').locator('[aria-label=download]').first().click().catch(() => null)]).then(([d]) => d);
    return V(!!d1 && d1.suggestedFilename() === n && xml.includes(`Giấy mời QA ${tag} ${RUN} GM`), `Tải lần 1: «${d1 ? d1.suggestedFilename() : 'không'}» (kỳ vọng «${n}»), nội dung đúng = ${xml.includes(`Giấy mời QA ${tag} ${RUN} GM`)}. Ghi nhận (không chấm): đổi tên ${rr.ok ? 'xong' : 'không đổi được (' + rr.why + ')'} → tải lần 2 tên «${d2 ? d2.suggestedFilename() : 'không tải được'}».`);
  });
  if (want('HKG_GME_87')) await gm('HKG_GME_87', 'Popup xóa → Hủy → còn; X / Esc / bấm ra ngoài → ghi nhận (PENDING Q-HKG-68 cho Esc/ngoài)', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM'); await S.saveForm(); const askPop = () => P().locator('.ant-modal-confirm, .ant-popover, .ant-popconfirm, [role=dialog]').filter({ hasText: /Bạn có chắc chắn muốn xóa/ }).last();
    await iconOf(tag, 'delete').click(); await P().waitForTimeout(1200); const t1 = await askPop().innerText().catch(() => ''); await c.ev(P(), 'buoc3-popup'); await W.dlgBtn(P(), /^Hủy$/); await P().waitForTimeout(1200); const r1 = (await S.gmRows()).length; const open1 = await askPop().isVisible().catch(() => false);
    await iconOf(tag, 'delete').click(); await P().waitForTimeout(1000); await P().keyboard.press('Escape'); await P().waitForTimeout(1000); const escOpen = await askPop().isVisible().catch(() => false); const r2 = (await S.gmRows()).length; if (escOpen) await W.dlgBtn(P(), /^Hủy$/);
    await iconOf(tag, 'delete').click(); await P().waitForTimeout(1000); await P().mouse.click(8, 450); await P().waitForTimeout(1000); const outOpen = await askPop().isVisible().catch(() => false); const r3 = (await S.gmRows()).length; await c.ev(P(), 'buoc5-sau-ngoai'); if (outOpen) await W.dlgBtn(P(), /^Hủy$/);
    return V(/Bạn có chắc chắn muốn xóa/.test(t1) && r1 === 1 && !open1 && r2 === 1 && r3 === 1, `Popup: «${t1.replace(/\s+/g, ' ').slice(0, 100)}»; Hủy → popup ${open1 ? 'còn' : 'đóng'}, ${r1} dòng. Ghi nhận (không chấm — Q-HKG-68): Esc → popup ${escOpen ? 'còn mở' : 'đóng'}; bấm ra ngoài → popup ${outOpen ? 'còn mở' : 'đóng'}. Dòng còn sau mỗi lần = ${r2}/${r3}.`);
  });
  if (want('HKG_GME_88')) await gm('HKG_GME_88', '«Thêm vào thư viện cá nhân» → toast; Thư viện cá nhân có tệp (vế «thêm lần 2» còn PENDING Q-HKG-213 — không chạy)', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM'); await S.saveForm(); const hit = await S.rowIconByTip(S.rowEl(tag), /thư viện cá nhân/i); if (!hit) return B('FEATURE', `Không tìm được icon «Thêm vào thư viện cá nhân» ở dòng (icon: ${(await S.rowIcons(S.rowEl(tag))).join(', ')}).`);
    await hit.el.click().catch(() => null); const toast = await W.toastPoll(P(), 16); await c.ev(P(), 'buoc4-toast'); await S.closeForm();
    const lib = await P().context().newPage(); let found = 'không thấy', clean = '';
    try {
      await W.sfOpen(lib); await W.sfEnter(lib, 'Thư viện cá nhân'); let names = await W.sfRowNames(lib); let where = 'Thư viện cá nhân';
      if (!names.some((x) => x.includes(`${tag} ${RUN}`)) && names.some((x) => /Tài liệu của tôi/.test(x))) { await W.sfEnter(lib, 'Tài liệu của tôi'); names = await W.sfRowNames(lib); where = 'Tài liệu của tôi'; }
      const row = names.find((x) => x.includes(`${tag} ${RUN}`)); found = row ? `có «${row.slice(0, 80)}» ở ${where}` : `không thấy ở ${where} (${names.length} dòng)`; await c.ev(lib, 'buoc7-thu-vien');
      for (let i = 0; i < 3 && row; i++) { if (!(await W.sfRowNames(lib)).some((x) => x.includes(`${tag} ${RUN}`))) break; clean += (await W.sfDeleteRow(lib, `QA-AUTOTEST ${tag} ${RUN}`)) + '; '; await W.sfTool(lib, /Làm mới/); await lib.waitForTimeout(2200); }
      const left = (await W.sfRowNames(lib)).filter((x) => x.includes(`${tag} ${RUN}`)).length; c.cleanupExtra = `thư viện cá nhân: ${clean || 'không có gì để dọn'}còn ${left} dòng «${tag} ${RUN}» sau dọn (đọc lại bằng duyệt lưới)`;
    } finally { await lib.close().catch(() => null); }
    const ok = /thành công|đã thêm/i.test(toast) && /^có/.test(found);
    const r = V(ok, `Toast: «${toast.slice(0, 140)}»; Thư viện: ${found}. Dọn: ${c.cleanupExtra}.`); return r;
  });

  // ═════ Nhóm W — màn chờ ═════
  const waitScreen = async (p, m, { want: re = /Xem giấy mời|Tải giấy mời/, tries = 4 } = {}) => {
    for (let i = 0; i < tries; i++) {
      if (i === 0) await p.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); else await p.reload({ waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await p.waitForTimeout(5000); const ok = await S.btn(p, /^Xác nhận tham gia$/); if (ok) { await p.waitForTimeout(1500); await W.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/); await p.waitForTimeout(3000); }
      const info = await p.evaluate(() => ({ text: document.body.innerText.replace(/\s+/g, ' '), btns: [...document.querySelectorAll('button,a,[role=button]')].filter((b) => b.getClientRects().length).map((b) => (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(Boolean) }));
      if (info.btns.some((b) => re.test(b)) || info.text.includes('Giấy mời ')) return { ...info, tries: i + 1 };
      if (i === tries - 1) return { ...info, tries: i + 1 };
    }
  };
  const seeGm = (i) => ({ xem: i.btns.filter((b) => /Xem giấy mời/.test(b)).length, tai: i.btns.filter((b) => /Tải giấy mời/.test(b)).length });
  if (want('HKG_GME_92')) await gm('HKG_GME_92', 'Màn chờ: «Tải giấy mời» → tải đúng tệp, mở được', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM'); const toast = await S.saveForm(); await S.closeForm(); const tv = await W.login(S.browser, 'thanh_vien'); let r;
    try {
      const i = await waitScreen(tv.page, m); await c.ev(tv.page, 'buoc5-man-cho', true); const s = seeGm(i); if (!s.tai) return V(false, `Lưu «${toast}»; màn chờ thanh_vien (thử ${i.tries} lần): «Xem giấy mời» = ${s.xem}, «Tải giấy mời» = ${s.tai} — không có mục giấy mời (xem ảnh).`, 'Potential Failure — chưa phân loại (Giấy mời trống ở màn chờ — trùng KS 2026-10-08 §7 #5, GME_90/93)');
      const [d] = await Promise.all([tv.page.waitForEvent('download', { timeout: 25000 }).catch(() => null), W.clickText(tv.page, /Tải giấy mời/, 'button,a,[role=button]')]); const buf = await S.dlBytes(d); const xml = buf ? await S.docXml(buf) : '';
      r = V(!!d && d.suggestedFilename() === n && xml.includes(`Giấy mời QA ${tag} ${RUN} GM`), `Lưu «${toast}»; tải từ màn chờ: «${d ? d.suggestedFilename() : 'không tải được'}» (kỳ vọng «${n}»); mở được và có nội dung đúng = ${xml.includes(`Giấy mời QA ${tag} ${RUN} GM`)}.`);
    } finally { await tv.ctx.close().catch(() => null); }
    return r;
  });
  if (want('HKG_GME_94')) await gm('HKG_GME_94', 'chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ', async (c, m, tag) => {
    await S.addDocx(tag, 'GM'); const toast = await S.saveForm(); await S.closeForm(); const out = [];
    for (const a of ['chu_tri', 'thu_ky', 'ho_tro']) {
      const u = await W.login(S.browser, a); try { const i = await waitScreen(u.page, m); const s = seeGm(i); await c.ev(u.page, 'man-cho-' + a, true); let xemOk = null; if (s.xem) { await W.clickText(u.page, /Xem giấy mời/, 'button,a,[role=button]'); await u.page.waitForTimeout(5500); const t = await W.bodyText(u.page); xemOk = t.includes(`${tag} ${RUN} GM`) && !ERR.test(t); await c.ev(u.page, 'xem-' + a); } out.push({ a, ...s, xemOk, tries: i.tries }); } finally { await u.ctx.close().catch(() => null); }
    }
    return V(out.every((o) => o.xem > 0 && o.xemOk), `Lưu «${toast}»; ${out.map((o) => `${o.a}: Xem=${o.xem}, Tải=${o.tai}, xem được=${o.xemOk} (thử ${o.tries})`).join('; ')}.`, 'Potential Failure — chưa phân loại (Giấy mời trống ở màn chờ có thể trùng KS 2026-10-08 §7 #5)');
  });
  if (want('HKG_GME_95')) await gm('HKG_GME_95', 'Xóa giấy mời + Lưu → màn chờ không còn; thêm mới + Lưu → màn chờ có', async (c, m, tag) => {
    const a = await S.addDocx(tag, 'A'); const t1 = await S.saveForm(); const tv = await W.login(S.browser, 'thanh_vien'); let r;
    try {
      const i1 = await waitScreen(tv.page, m); const has1 = i1.text.includes(`${tag} ${RUN} A`) || seeGm(i1).xem > 0; await c.ev(tv.page, 'buoc5-co-A', true);
      await iconOf(tag, 'delete').click(); await P().waitForTimeout(1200); await W.dlgBtn(P(), /^(Xóa|Đồng ý|OK)$/); await P().waitForTimeout(1500); await S.addDocx(tag, 'B'); const t2 = await S.saveForm();
      const i2 = await waitScreen(tv.page, m, { tries: 4 }); const txt = i2.text; const hasB = txt.includes(`${tag} ${RUN} B`) || seeGm(i2).xem > 0; const hasA = txt.includes(`${tag} ${RUN} A.docx`) || txt.includes(`${tag} ${RUN} A`); await c.ev(tv.page, 'buoc8-chi-B', true);
      r = V(has1 && hasB && !hasA && /thành công/i.test(t1 + t2), `Lưu 1 «${t1}»; màn chờ có A = ${has1} (số «Xem giấy mời» ${seeGm(i1).xem}); sau xóa A + thêm B + Lưu «${t2}»: có B = ${hasB}, còn A = ${hasA} (số «Xem giấy mời» ${seeGm(i2).xem}).`, 'Potential Failure — chưa phân loại (Giấy mời trống ở màn chờ có thể trùng KS 2026-10-08 §7 #5)');
    } finally { await tv.ctx.close().catch(() => null); }
    return r;
  });

  // ═════ NOT-RUN có lý do ═════
  const pr = (k) => PR['HKG_' + k];
  S.nr(['GME_02', 'GME_07', 'GME_14', 'GME_15'].filter((k) => !['GME_14', 'GME_15'].includes(k)), pr, 'TOOL', 'GME_02: cần dựng phiên Bản nháp qua form Thêm mới (nhiều bước UI + mở form sửa Bản nháp) — chưa dựng trong lượt này. GME_07: đánh giá thị giác (font, chính tả, căn lề, zoom 80/200%) — không có tiêu chí khách quan đo bằng DOM; cần QA xem ảnh.');
  S.nr(['GME_04'], pr, 'SPEC', 'Kỳ vọng chính dựa vào [PENDING Q-HKG-94] (chu_tri có dùng được khối Giấy mời không) — K-01, chưa chấm.');
  S.nr(['GME_75', 'GME_82', 'GME_89'], pr, 'SPEC', 'Kỳ vọng dựa hoàn toàn vào câu hỏi chưa chốt (GME_75/89: Q-HKG-145 giấy mời chọn từ thư viện là bản sao hay liên kết; GME_82: Q-HKG-193) — K-01, chưa chấm.');
  S.nr(['GME_83'], pr, 'GATE', 'Giấy mời 45–50MB: tải ~48MB lên server dùng chung và đo 3 lần xem trước — thuộc nhóm tải nặng, chưa được đồng ý rõ ràng (AGENTS «Việc KHÔNG được làm»); ngoài ra TC không đặt ngưỡng (K-01).');
  await S.finish();
})().catch((e) => { console.error(e); process.exit(1); });
