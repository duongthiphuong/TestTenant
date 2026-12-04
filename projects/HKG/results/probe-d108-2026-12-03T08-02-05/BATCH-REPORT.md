# Báo cáo kiểm thử — HKG wave 6 (probe-d108)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-03T08:02:05.886Z → 2026-12-03T08:05:10.536Z

- Run ID: 202612031502 | Môi trường: stag
- Tiến độ: 8 case · PASS 0 · FAIL 1 · BLOCKED 7 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_PLP_57b — Hủy phiên khi phiếu đang chạy → Đi đến màn phiếu
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Cảnh báo phiếu đang chạy=false; điều hướng màn phiếu=false; url=https://imeeting.ddns.net/admin/meetings/1c4d253a-2e39-86a8-84a3-8ae706d55c21/config; dlg «Hủy phiên họp QA-AUTOTEST PLP_57b 202612031502 Lý do hủy * Gửi Hủy»; run HTTP 200; survey 0aa5c54e-0952-4f56-965c-ce8c37e8248a
- Bằng chứng: evidence/HKG_PLP_57b/HKG_PLP_57b__truoc-huy.png · evidence/HKG_PLP_57b/HKG_PLP_57b__canh-bao-huy.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-huong-2.png
- Dọn: phiên 1c4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST PLP_57b 202612031502» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_02 — Form Thêm mới / Sửa Bản nháp / Sửa Công bố: có khối Giấy mời / Email
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_GME_02/HKG_GME_02__them-moi.png · evidence/HKG_GME_02/HKG_GME_02__sua-cb.png
- Dọn: phiên 1a4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_02_CB 202612031502» sau dọn (đọc lại OData)

### HKG_GME_04 — chu_tri mở được form Sửa và thấy khối Giấy mời
- Priority: async (c, m) => {
    await S.closeForm();
    const ct = await W.login(S.browser, 'chu_tri');
    try {
      const p = ct.page;
      await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
      const s = p.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await p.waitForTimeout(2800); }
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
      const edit = row.locator('button[aria-label="Sửa"]');
      const hasEdit = (await edit.count()) > 0;
      if (!hasEdit) {
        await c.ev(p, 'khong-sua');
        return V(false, `chu_tri không thấy icon Sửa trên dòng «${m.title}».`);
      }
      await edit.first().click(); await p.waitForTimeout(4200);
      for (let i = 0; i < 6; i++) { await p.keyboard.press('PageDown'); await p.waitForTimeout(120); }
      const adv = p.locator('.ant-collapse-header').filter({ hasText: /Giấy mời và thông báo|Cấu hình nâng cao/i });
      if (await adv.count()) { await adv.first().click({ force: true }).catch(() => null); await p.waitForTimeout(800); }
      const t = await W.bodyText(p);
      const gm = /Giấy mời/.test(t) || (await p.locator('button').filter({ hasText: /Tải lên giấy mời|Thêm giấy mời|Tạo mới giấy mời/ }).count()) > 0;
      await c.ev(p, 'form-chu-tri');
      return V(hasEdit && gm && !ERR.test(t), `chu_tri: icon Sửa=${hasEdit}; có khối Giấy mời=${gm}.`);
    } finally {
      await ct.ctx.close().catch(() => null);
    }
  } · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: fn is not a function
- Bằng chứng: evidence/HKG_GME_04/HKG_GME_04__loi.png
- Dọn: phiên 1a4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_04 202612031502» sau dọn (đọc lại OData)

### HKG_GME_07 — Tổng thể khối Giấy mời: font/chính tả/căn/zoom — ghi nhận
- Priority: async (c, m, tag) => {
    await S.addDocx(tag, 'GM').catch(() => null);
    await c.ev(P(), 'zoom-100');
    await P().evaluate(() => { document.body.style.zoom = '0.8'; });
    await P().waitForTimeout(400);
    await c.ev(P(), 'zoom-80');
    await P().evaluate(() => { document.body.style.zoom = '2'; });
    await P().waitForTimeout(400);
    await c.ev(P(), 'zoom-200');
    await P().evaluate(() => { document.body.style.zoom = '1'; });
    const t = await W.bodyText(P());
    return { status: 'OBSERVED', actual: `Đã chụp khối Giấy mời ở zoom 100/80/200. Sàn: không 5xx=${!ERR.test(t)}. D-108: QA ok kỳ vọng TC — chờ QA xem ảnh nếu cần chấm Pass/Fail thị giác.` };
  } · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: fn is not a function
- Bằng chứng: evidence/HKG_GME_07/HKG_GME_07__loi.png
- Dọn: phiên 1b4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_07 202612031502» sau dọn (đọc lại OData)

### HKG_GME_14 — Tạo mới giấy mời → trình soạn đủ công cụ · Lưu/Hủy
- Priority: async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', 'Không mở được trình soạn «Tạo mới giấy mời».');
    const tb = await editorToolbar(ed);
    await c.ev(P(), 'trinh-soan');
    const need = [/Open/i, /Undo/i, /Redo/i, /Image/i, /Table/i, /Link/i, /Xuất/i];
    const joined = (tb.labels.join(' | ') + ' || ' + tb.footer.join(' | '));
    const hasTools = need.filter((re) => re.test(joined));
    const hasSave = /\bLưu\b/.test(joined);
    const hasCancel = /\bHủy\b|\bHuỷ\b/.test(joined);
    await S.editorBtn(ed, /^\s*Hủy\s*$/).catch(() => null);
    await P().waitForTimeout(800);
    return V(hasTools.length >= 4 && hasSave && hasCancel && !ERR.test(await W.bodyText(P())),
      `Toolbar/aria: [${tb.labels.slice(0, 25).join(' · ')}]; footer btns: [${tb.footer.slice(0, 12).join(' · ')}]; khớp ${hasTools.length}/${need.length}; Lưu=${hasSave}; Hủy=${hasCancel}`);
  } · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: fn is not a function
- Bằng chứng: evidence/HKG_GME_14/HKG_GME_14__loi.png
- Dọn: phiên 1b4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_14 202612031502» sau dọn (đọc lại OData)

### HKG_GME_15 — Nhãn công cụ EN · Xuất / Xuất PDF
- Priority: async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', 'Không mở được trình soạn.');
    const tb = await editorToolbar(ed);
    await c.ev(P(), 'nhan-en');
    const joined = tb.labels.join(' | ');
    const en = [/Open/i, /Undo/i, /Redo/i, /Image/i, /Table/i, /Link/i].filter((re) => re.test(joined));
    const xuat = /Xuất/.test(joined) || /Xuất/.test(tb.footer.join(' '));
    const xuatPdf = /Xuất PDF|Export PDF|PDF/i.test(joined + ' ' + tb.footer.join(' '));
    await S.editorBtn(ed, /^\s*Hủy\s*$/).catch(() => null);
    return V(en.length >= 3 && xuat && !ERR.test(await W.bodyText(P())),
      `Nhãn EN khớp ${en.length}/6; có Xuất=${xuat}; Xuất PDF/PDF=${xuatPdf}; mẫu nhãn: [${tb.labels.slice(0, 20).join(' · ')}]`);
  } · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: fn is not a function
- Bằng chứng: evidence/HKG_GME_15/HKG_GME_15__loi.png
- Dọn: phiên 1b4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_15 202612031502» sau dọn (đọc lại OData)

### HKG_GME_17 — Open: chọn .pdf → không nạp vào vùng soạn
- Priority: async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', 'Không mở được trình soạn.');
    await S.editorType('MARKER_GME17_' + RUN);
    const before = await P().evaluate(() => document.body.innerText.includes('MARKER_GME17_') || !!document.querySelector('.e-de-content, .e-documenteditor'));
    // bấm Open nếu có
    const openBtn = ed.locator('button.e-tbar-btn').filter({ hasText: /Open/i }).first();
    let opened = false;
    if (await openBtn.count()) {
      const [fileChooser] = await Promise.all([
        P().waitForEvent('filechooser', { timeout: 8000 }).catch(() => null),
        openBtn.click().catch(() => null),
      ]);
      if (fileChooser) {
        const pdf = path.join(W.FIX, 'valid_pdf_1MB.pdf');
        const alt = path.join(W.FIX, 'valid', 'valid_pdf_1MB.pdf');
        const f = fs.existsSync(pdf) ? pdf : (fs.existsSync(alt) ? alt : null);
        if (!f) return B('DATA', 'Thiếu fixture valid_pdf_1MB.pdf');
        await fileChooser.setFiles(f);
        opened = true;
        await P().waitForTimeout(3000);
      }
    }
    await c.ev(P(), 'sau-open-pdf');
    const toast = await W.toastPoll(P(), 8);
    const body = await W.bodyText(P());
    // Kỳ vọng: không nạp PDF vào soạn — marker còn hoặc toast chặn / không đổi thành PDF viewer trắng lỗi
    const stillEditor = !!(await P().locator('.e-documenteditor, .e-de-ctn, [class*=documenteditor]').count());
    const failLoad = /MARKER_GME17_/.test(body) === false && /application\/pdf|Embed|pdf.js/i.test(body);
    await S.editorBtn(ed, /^\s*Hủy\s*$/).catch(() => null);
    if (!opened) return B('TOOL', `Không bấm/chọn được Open+.pdf. Toast «${toast}». stillEditor=${stillEditor}`);
    return V(stillEditor && !failLoad && !ERR.test(body),
      `Open pdf=${opened}; stillEditor=${stillEditor}; toast «${toast}»; marker còn=${/MARKER_GME17_/.test(body)}; beforeProbe=${before}`);
  } · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: fn is not a function
- Bằng chứng: evidence/HKG_GME_17/HKG_GME_17__loi.png
- Dọn: phiên 1b4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_17 202612031502» sau dọn (đọc lại OData)

### HKG_GME_18 — Undo / Redo (và Ctrl+Z / Ctrl+Y)
- Priority: async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', 'Không mở được trình soạn.');
    const marker = `UNDO_${RUN}`;
    await S.editorType(marker);
    await P().waitForTimeout(500);
    const undoBtn = ed.locator('button.e-tbar-btn').filter({ hasText: /Undo/i }).first();
    const redoBtn = ed.locator('button.e-tbar-btn').filter({ hasText: /Redo/i }).first();
    const hasUndo = (await undoBtn.count()) > 0;
    const hasRedo = (await redoBtn.count()) > 0;
    if (hasUndo) await undoBtn.click().catch(() => null);
    else await P().keyboard.press('Control+Z');
    await P().waitForTimeout(600);
    await c.ev(P(), 'sau-undo');
    if (hasRedo) await redoBtn.click().catch(() => null);
    else await P().keyboard.press('Control+Y');
    await P().waitForTimeout(600);
    await c.ev(P(), 'sau-redo');
    await S.editorBtn(ed, /^\s*Hủy\s*$/).catch(() => null);
    return V(hasUndo && hasRedo && !ERR.test(await W.bodyText(P())),
      `Có nút Undo=${hasUndo}; Redo=${hasRedo}; đã bấm Undo rồi Redo (hoặc Ctrl+Z/Y). Marker gõ «${marker}».`);
  } · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: fn is not a function
- Bằng chứng: evidence/HKG_GME_18/HKG_GME_18__loi.png
- Dọn: phiên 1b4d253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_18 202612031502» sau dọn (đọc lại OData)
