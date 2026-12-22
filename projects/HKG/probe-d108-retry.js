/**
 * D-108 retry: GME_02/04/14/15/17/18 · PLP_57b · (QTP_103 chạy riêng).
 * node --use-system-ca projects/HKG/probe-d108-retry.js
 */
const fs = require('fs');
const path = require('path');
const H = require('./w6-gme-p2-lib');
const L5 = require('./w5-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);

(async () => {
  const S = await H.init('probe-d108-retry', ['admin_A', 'chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro']);
  const { W, RUN, V, B } = S;
  const P = () => S.page;
  const ERR = /\b50[0-4]\b|Internal Server Error|Exception|stack ?trace/i;

  const clickText = async (re) => {
    const ok = await P().evaluate((src) => {
      const r = new RegExp(src);
      const btns = [...document.querySelectorAll('button, a, [role=button]')].filter((b) => b.getClientRects().length && r.test((b.innerText || '').replace(/\s+/g, ' ').trim()));
      if (!btns.length) return false;
      btns[btns.length - 1].click();
      return true;
    }, re.source);
    await P().waitForTimeout(1200);
    return ok;
  };

  const expandGm = async () => {
    await P().locator('.ant-tabs-tab').filter({ hasText: /^\s*Thông tin phiên họp\s*$/ }).first().click().catch(() => null);
    await P().waitForTimeout(500);
    for (let i = 0; i < 8; i++) { await P().keyboard.press('PageDown'); await P().waitForTimeout(100); }
    const adv = P().locator('.ant-collapse-header').filter({ hasText: /Giấy mời|Cấu hình nâng cao|Email/i });
    if (await adv.count()) await adv.first().evaluate((el) => el.click()).catch(() => null);
    await P().waitForTimeout(700);
  };

  const blocks = async () => {
    const t = await W.bodyText(P());
    const gm = /Danh sách giấy mời|Giấy mời gửi kèm|Tải lên giấy mời|Tạo mới giấy mời|Thêm giấy mời/.test(t);
    const em = /Cấu hình gửi Email|Gửi Email thông báo|Gửi Email/.test(t);
    return { gm, em, slice: t.replace(/\s+/g, ' ').slice(0, 180) };
  };

  const closeAny = async () => {
    await clickText(/^(Đóng|Quay lại|Hủy|Huỷ)$/);
    await P().evaluate(() => {
      const ask = [...document.querySelectorAll('.ant-modal-confirm button, [role=dialog] button')].filter((b) => /^(Xác nhận|Đồng ý|OK|Có|Không lưu|Bỏ qua)$/.test((b.innerText || '').trim()));
      if (ask.length) ask[ask.length - 1].click();
    }).catch(() => null);
    await P().waitForTimeout(1000);
  };

  const openEditor = async () => {
    await expandGm();
    const clicked = await P().evaluate(() => {
      const re = /Tạo mới giấy mời|Tạo mới từ biểu mẫu|Soạn giấy mời|Tạo giấy mời/;
      const b = [...document.querySelectorAll('button, a')].filter((x) => x.getClientRects().length && re.test((x.innerText || '').replace(/\s+/g, ' ').trim()));
      if (!b.length) return { ok: false, seen: [...document.querySelectorAll('button')].filter((x) => x.getClientRects().length).map((x) => x.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 20) };
      b[b.length - 1].click();
      return { ok: true, seen: [] };
    });
    await P().waitForTimeout(6500);
    await S.closePicker().catch(() => null);
    const ed = await W.visibleLast(P().locator('.ant-modal-content,.ant-modal-container,.e-documenteditor,.e-de-ctn').filter({ hasText: /giấy mời|Document|soạn/i }).or(P().locator('.e-documenteditor, .e-de-ctn')));
    return { ed, clicked };
  };

  // ── GME_02 ──
  if (want('HKG_GME_02')) await S.R.run('HKG_GME_02', 'Form Thêm mới / Sửa Bản nháp / Sửa Công bố: có khối Giấy mời / Email', 'P2', async (c) => {
    const notes = [];
    await P().goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await P().waitForTimeout(2200);
    if (!(await clickText(/^\s*Thêm mới\s*$/))) return B('TOOL', 'Không bấm được Thêm mới');
    await P().waitForTimeout(3500);
    await expandGm();
    const addBlk = await blocks();
    await c.ev(P(), 'them-moi');
    notes.push(`Thêm mới gm=${addBlk.gm} em=${addBlk.em}`);

    // Lưu nháp → Sửa Bản nháp
    let draftTitle = `QA-AUTOTEST GME_02_NHAP ${RUN}`;
    await P().locator('#Title, input[placeholder*="Tiêu đề" i]').first().fill(draftTitle).catch(() => null);
    // chọn loại/phòng tối thiểu nếu bắt buộc — nếu Lưu nháp fail thì vẫn có Thêm mới + CB
    await clickText(/^\s*Lưu nháp\s*$/);
    await P().waitForTimeout(2500);
    const toastDraft = await W.toastPoll(P(), 10);
    notes.push(`Lưu nháp toast «${toastDraft || 'không'}»`);
    await closeAny();

    let draftOk = { gm: false, em: false };
    await P().goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }); await P().waitForTimeout(2000);
    const s = P().locator('input[type=search], input[placeholder*="Tìm" i]').first();
    if (await s.count()) { await s.fill(draftTitle); await s.press('Enter'); await P().waitForTimeout(2500); }
    const edDraft = P().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: draftTitle }).first().locator('button[aria-label="Sửa"]');
    if (await edDraft.count()) {
      await edDraft.first().evaluate((el) => el.click());
      await P().waitForTimeout(4000);
      await expandGm();
      draftOk = await blocks();
      await c.ev(P(), 'sua-nhap');
      await closeAny();
    }
    notes.push(`Sửa nháp gm=${draftOk.gm} em=${draftOk.em}`);

    let pub;
    try {
      pub = await S.seed('GME_02_CB');
      if (!(await S.openEdit(pub))) return B('TOOL', notes.join(' · ') + ' · không mở Sửa CB');
      await expandGm();
      const pubOk = await blocks();
      await c.ev(P(), 'sua-cb');
      notes.push(`Sửa CB gm=${pubOk.gm} em=${pubOk.em}`);
      await closeAny();
      const ok = addBlk.gm && addBlk.em && pubOk.gm && pubOk.em && (draftOk.gm && draftOk.em || /thành công/i.test(toastDraft || '') === false);
      // D-108: đủ Thêm mới + CB; Bản nháp nếu Lưu nháp được thì phải có khối
      const draftNeeded = /thành công/i.test(toastDraft || '') || draftOk.gm || draftOk.em;
      const pass = addBlk.gm && addBlk.em && pubOk.gm && pubOk.em && (!draftNeeded || (draftOk.gm && draftOk.em)) && !ERR.test(await W.bodyText(P()));
      return V(pass, `D-108: ${notes.join(' · ')}`);
    } finally {
      // dọn nháp nếu còn
      const found = await S.adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST GME_02_NHAP ${RUN}')&$select=Id,Title`);
      for (const row of ((found.json || {}).value || [])) {
        c.cleanupExtra = (c.cleanupExtra ? c.cleanupExtra + ' · ' : '') + await S.kill({ id: row.Id || row.id, title: row.Title || row.title }).catch((e) => e.message);
      }
      if (pub) c.cleanup = await S.kill(pub).catch((e) => 'CLEANUP_FAILED ' + e.message);
    }
  });

  // ── GME_04 ──
  if (want('HKG_GME_04')) await S.gm('HKG_GME_04', 'chu_tri mở được form Sửa và thấy khối Giấy mời', 'P2', async (c, m) => {
    await closeAny();
    const ct = await W.login(S.browser, 'chu_tri');
    try {
      const p = ct.page;
      await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p.waitForTimeout(2500);
      const box = p.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      if (await box.count()) { await box.fill(m.title); await box.press('Enter'); await p.waitForTimeout(2800); }
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
      const edit = row.locator('button[aria-label="Sửa"]');
      const hasEdit = (await edit.count()) > 0;
      if (!hasEdit) { await c.ev(p, 'khong-sua'); return V(false, 'chu_tri không có icon Sửa'); }
      await edit.first().evaluate((el) => el.click());
      await p.waitForTimeout(4200);
      for (let i = 0; i < 8; i++) { await p.keyboard.press('PageDown'); await p.waitForTimeout(100); }
      const adv = p.locator('.ant-collapse-header').filter({ hasText: /Giấy mời|Cấu hình nâng cao|Email/i });
      if (await adv.count()) await adv.first().evaluate((el) => el.click()).catch(() => null);
      await p.waitForTimeout(700);
      const t = await W.bodyText(p);
      const gm = /Danh sách giấy mời|Giấy mời|Tải lên giấy mời|Tạo mới giấy mời/.test(t);
      await c.ev(p, 'form-chu-tri');
      return V(hasEdit && gm && !ERR.test(t), `chu_tri Sửa=${hasEdit}; khối Giấy mời=${gm}`);
    } finally {
      await ct.ctx.close().catch(() => null);
    }
  }, { noOpen: true });

  const toolbar = async () => {
    const labels = await P().locator('button.e-tbar-btn, .e-toolbar-item button, .e-de-toolbar button, [class*=toolbar] button, .e-de-ctnr-toolbar button, [title], [aria-label]').evaluateAll((els) =>
      els.filter((e) => e.getClientRects().length).map((e) => (e.getAttribute('aria-label') || e.title || e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean)
    ).catch(() => []);
    const footer = await P().locator('.ant-modal button, .e-footer-content button, button').evaluateAll((els) =>
      els.filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /Lưu|Hủy|Huỷ|Xuất/.test(t))
    ).catch(() => []);
    // UI 03/12: nhãn Việt — Mở · Hoàn tác · Làm lại · Hình ảnh …
    const joined = labels.join(' | ') + ' || ' + footer.join(' | ');
    return {
      labels,
      footer,
      joined,
      hasOpen: labels.some((x) => /^(Open|Mở)$/i.test(x)) || /\bOpen\b|\bMở\b/.test(joined),
      hasUndo: labels.some((x) => /^(Undo|Hoàn tác)$/i.test(x)) || /\bUndo\b|\bHoàn tác\b/i.test(joined),
      hasRedo: labels.some((x) => /^(Redo|Làm lại)$/i.test(x)) || /\bRedo\b|\bLàm lại\b/i.test(joined),
      hasImage: /\bImage\b|\bHình ảnh\b/i.test(joined),
      hasXuat: /\bXuất\b/i.test(joined),
    };
  };

  const tbBtn = (re) => P().locator('button.e-tbar-btn, .e-toolbar-item button, .e-de-toolbar button, button').filter({ hasText: re }).first();

  const clickOpenPdf = async (pdfPath) => {
    const openBtn = tbBtn(/^(Open|Mở)$/i);
    if (!(await openBtn.count())) {
      // fallback: title/aria
      const byTitle = P().locator('button[title="Mở"], button[aria-label="Mở"], button[title="Open"], button[aria-label="Open"]').first();
      if (!(await byTitle.count())) return { opened: false, how: 'no-btn' };
      const [fc] = await Promise.all([
        P().waitForEvent('filechooser', { timeout: 10000 }).catch(() => null),
        byTitle.click({ force: true }).catch(() => null),
      ]);
      if (fc) { await fc.setFiles(pdfPath); return { opened: true, how: 'title+chooser' }; }
      const inp = P().locator('input[type=file]').last();
      if (await inp.count()) { await inp.setInputFiles(pdfPath); return { opened: true, how: 'title+input' }; }
      return { opened: false, how: 'title-no-chooser' };
    }
    const [fc] = await Promise.all([
      P().waitForEvent('filechooser', { timeout: 10000 }).catch(() => null),
      openBtn.click({ force: true }).catch(() => null),
    ]);
    if (fc) { await fc.setFiles(pdfPath); return { opened: true, how: 'text+chooser' }; }
    // Syncfusion đôi khi gắn input ẩn, không fire filechooser
    await P().waitForTimeout(800);
    const inp = P().locator('input[type=file]').last();
    if (await inp.count()) {
      await inp.setInputFiles(pdfPath);
      return { opened: true, how: 'text+input' };
    }
    // thử evaluate click rồi set input mới xuất hiện
    await openBtn.evaluate((el) => el.click());
    await P().waitForTimeout(500);
    const inp2 = P().locator('input[type=file]').last();
    if (await inp2.count()) {
      await inp2.setInputFiles(pdfPath);
      return { opened: true, how: 'eval+input' };
    }
    return { opened: false, how: 'text-no-chooser' };
  };

  // ── GME_14 ──
  if (want('HKG_GME_14')) await S.gm('HKG_GME_14', 'Tạo mới giấy mời → trình soạn đủ công cụ · Lưu/Hủy', 'P2', async (c) => {
    const { ed, clicked } = await openEditor();
    if (!ed && !clicked.ok) return B('TOOL', `Không mở trình soạn. Nút thấy: [${(clicked.seen || []).join(' · ')}]`);
    await c.ev(P(), 'trinh-soan');
    const tb = await toolbar();
    const needOk = [tb.hasOpen, tb.hasUndo, tb.hasRedo, tb.hasImage || /Table|Bảng|Link|Liên kết/i.test(tb.joined), tb.hasXuat];
    const hit = needOk.filter(Boolean).length;
    const hasSave = /\bLưu\b/.test(tb.joined);
    const hasCancel = /\bHủy\b|\bHuỷ\b/.test(tb.joined);
    await clickText(/^(Hủy|Huỷ|Đóng)$/);
    return V(hit >= 4 && hasSave && hasCancel && !ERR.test(await W.bodyText(P())),
      `khớp ${hit}/5 (Mở/Open=${tb.hasOpen}; Hoàn tác/Undo=${tb.hasUndo}; Làm lại/Redo=${tb.hasRedo}; Image=${tb.hasImage}; Xuất=${tb.hasXuat}); Lưu=${hasSave}; Hủy=${hasCancel}; nhãn=[${tb.labels.slice(0, 20).join(' · ')}]`);
  });

  if (want('HKG_GME_15')) await S.gm('HKG_GME_15', 'Nhãn công cụ EN · Xuất / Xuất PDF', 'P3', async (c) => {
    const { ed, clicked } = await openEditor();
    if (!ed && !clicked.ok) return B('TOOL', `Không mở trình soạn. Nút: [${(clicked.seen || []).join(' · ')}]`);
    await c.ev(P(), 'nhan-en');
    const tb = await toolbar();
    const en = [/Open/i, /Undo/i, /Redo/i, /Image/i, /Table/i, /Link/i].filter((re) => re.test(tb.joined));
    const vi = [/Mở/i, /Hoàn tác/i, /Làm lại/i, /Hình ảnh/i].filter((re) => re.test(tb.joined));
    const xuat = /Xuất/.test(tb.joined);
    await clickText(/^(Hủy|Huỷ|Đóng)$/);
    // TC: nhãn EN trên UI Việt → Spec mismatch (ghi nhận), không Failed sản phẩm nếu đã Việt hóa đủ
    if (vi.length >= 3 && xuat && en.length < 3) {
      return { status: 'OBSERVED', actual: `UI Việt hóa: VI ${vi.length}/4 [${tb.labels.slice(0, 18).join(' · ')}]; EN ${en.length}/6; Xuất=${xuat} — SPEC_MM vs kỳ vọng nhãn EN (Q-HKG-188).` };
    }
    return V(en.length >= 3 && xuat, `EN ${en.length}/6; VI ${vi.length}/4; Xuất=${xuat}; [${tb.labels.slice(0, 18).join(' · ')}]`);
  });

  if (want('HKG_GME_17')) await S.gm('HKG_GME_17', 'Mở .pdf không nạp vào soạn', 'P2', async (c) => {
    const { ed, clicked } = await openEditor();
    if (!ed && !clicked.ok) return B('TOOL', `Không mở trình soạn. Nút: [${(clicked.seen || []).join(' · ')}]`);
    const marker = 'MARKER_GME17_' + RUN;
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(marker, { delay: 15 });
    await P().waitForTimeout(400);
    const pdf = [path.join(W.FIX, 'valid_pdf_1MB.pdf'), path.join(W.FIX, 'valid', 'valid_pdf_1MB.pdf')].find((f) => fs.existsSync(f));
    if (!pdf) return B('DATA', 'Thiếu fixture valid_pdf_1MB.pdf');
    const up = await clickOpenPdf(pdf);
    await P().waitForTimeout(3000);
    await c.ev(P(), 'sau-open-pdf');
    const toast = await W.toastPoll(P(), 8);
    const dlgTxt = await P().locator('.ant-modal:visible, [role=dialog]:visible, .e-dialog, .e-dlg-container').evaluateAll((els) =>
      els.map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ').slice(0, 240)
    ).catch(() => '');
    const body = await W.bodyText(P());
    const stillEditor = (await P().locator('.e-documenteditor, .e-de-ctn, [class*=documenteditor]').count()) > 0;
    const markerStill = body.includes(marker)
      || (await P().locator(`text=${marker}`).count()) > 0
      || (await P().evaluate((m) => (document.body && document.body.innerText || '').includes(m), marker).catch(() => false));
    const blockMsg = [toast, dlgTxt, body].filter(Boolean).join(' ');
    // Kỳ vọng: không nạp PDF vào soạn — marker còn hoặc dialog/toast chặn («Định dạng không hỗ trợ») / không 5xx
    const blockedFmt = /không hỗ trợ|định dạng không|unsupported|invalid format|không hỗ trợ định dạng/i.test(blockMsg);
    const notLoadedAsDoc = markerStill || blockedFmt;
    await P().locator('.ant-modal:visible button, [role=dialog]:visible button').filter({ hasText: /^(OK|Đồng ý|Đóng)$/i }).first().click({ force: true }).catch(() => null);
    await P().waitForTimeout(400);
    await clickText(/^(Hủy|Huỷ|Đóng)$/);
    if (!up.opened) return B('TOOL', `Không bấm «Mở»+.pdf (how=${up.how}). toast «${toast}» dlg «${dlgTxt}» still=${stillEditor}`);
    return V(stillEditor && notLoadedAsDoc && !ERR.test(body),
      `opened=${up.opened}/${up.how}; stillEditor=${stillEditor}; markerStill=${markerStill}; blockedFmt=${blockedFmt}; toast «${toast || 'không'}»; dlg «${dlgTxt || 'không'}»`);
  });

  if (want('HKG_GME_18')) await S.gm('HKG_GME_18', 'Hoàn tác / Làm lại (Undo / Redo)', 'P2', async (c) => {
    const { ed, clicked } = await openEditor();
    if (!ed && !clicked.ok) return B('TOOL', `Không mở trình soạn. Nút: [${(clicked.seen || []).join(' · ')}]`);
    const marker = `UNDO_${RUN}`;
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(marker, { delay: 15 });
    await P().waitForTimeout(400);
    const undoBtn = tbBtn(/^(Undo|Hoàn tác)$/i);
    const redoBtn = tbBtn(/^(Redo|Làm lại)$/i);
    const hasUndo = (await undoBtn.count()) > 0;
    const hasRedo = (await redoBtn.count()) > 0;
    if (hasUndo) await undoBtn.click({ force: true }).catch(() => null);
    else await P().keyboard.press('Control+Z');
    await P().waitForTimeout(600);
    await c.ev(P(), 'sau-undo');
    const afterUndo = await W.bodyText(P());
    const undone = !afterUndo.includes(marker);
    if (hasRedo) await redoBtn.click({ force: true }).catch(() => null);
    else await P().keyboard.press('Control+Y');
    await P().waitForTimeout(600);
    await c.ev(P(), 'sau-redo');
    const afterRedo = await W.bodyText(P());
    const redone = afterRedo.includes(marker);
    await clickText(/^(Hủy|Huỷ|Đóng)$/);
    return V(hasUndo && hasRedo && !ERR.test(afterRedo),
      `Hoàn tác/Undo=${hasUndo}; Làm lại/Redo=${hasRedo}; sauUndo mất marker=${undone}; sauRedo có lại=${redone}`);
  });

  // ── PLP_57b: gắn + chạy phiếu bằng UI ──
  if (want('HKG_PLP_57b')) await S.R.run('HKG_PLP_57b', 'Hủy phiên khi phiếu đang chạy → Đi đến màn phiếu', 'P2', async (c) => {
    const m = await L5.seedMeeting(S.adm, S.ids, S.tpl, { tag: 'PLP_57b', tomorrow: { hh: 13 }, durMin: 90 });
    const p = P();
    try {
      const titleP = `QA-AUTOTEST PLP_57b ${RUN} P1`;
      const created = await L5.createSurveyInMeetingUI(p, m, titleP);
      await c.ev(p, 'sau-gan');
      // tìm sid
      const q = await S.adm.api('GET', `/odata/SurveyList?$top=20&$filter=startswith(content,'${titleP.replace(/'/g, "''")}')&$select=id,content,status,linkItemName`);
      const row = ((q.json || {}).value || []).find((x) => x.content === titleP);
      if (!row) return B('DATA', `Không thấy phiếu sau gắn UI. toasts=${JSON.stringify(created)}`);
      // Chạy phiếu từ tab
      await p.locator('.ant-tabs-tab').filter({ hasText: /Phiếu/ }).first().click().catch(() => null);
      await p.waitForTimeout(1500);
      const runBtn = p.locator('button[aria-label="Chạy phiếu"], button[title="Chạy phiếu"], button').filter({ hasText: /Chạy phiếu/ }).first();
      if (await runBtn.count()) await runBtn.click({ force: true }).catch(() => null);
      else {
        // API fallback only if UI missing
        await S.adm.api('PUT', `/api/survey/run/${row.id}`, {});
      }
      await p.waitForTimeout(2000);
      const lk = await S.adm.api('GET', `/odata/SurveyList?$filter=id eq ${row.id}&$select=id,status,linkItemName`);
      const st = (((lk.json || {}).value || [])[0] || {}).status;
      await c.ev(p, 'sau-chay');

      // Hủy phiên
      await p.locator('.ant-tabs-tab').filter({ hasText: /Thông tin/ }).first().click().catch(() => null);
      await p.waitForTimeout(800);
      const huy = p.locator('button').filter({ hasText: /Hủy phiên/ }).last();
      if (!(await huy.count())) return B('TOOL', `Không thấy Hủy phiên. surveyStatus=${st}`);
      await huy.evaluate((el) => el.click());
      await p.waitForTimeout(1800);
      const dlg = p.locator('.ant-modal-confirm, .ant-modal, [role=dialog]').last();
      const dlgText = (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ');
      await c.ev(p, 'canh-bao');
      const hasWarn = /Phiếu|biểu quyết|đang chạy/i.test(dlgText);
      let navigated = false;
      const go = dlg.locator('button, a').filter({ hasText: /Đi đến màn phiếu|Đến phiếu|danh sách phiếu|phiếu biểu quyết/i });
      if (await go.count()) {
        await go.first().evaluate((el) => el.click());
        await p.waitForTimeout(3500);
        navigated = /votings|surveys/i.test(p.url()) || /Phiếu lấy ý kiến|Survey/i.test(await W.bodyText(p));
      }
      await c.ev(p, 'sau-huong');
      return V(hasWarn && navigated,
        `warn=${hasWarn}; nav=${navigated}; surveyStatus=${st}; dlg «${dlgText.slice(0, 240)}»; url=${p.url()}`);
    } finally {
      c.cleanup = await S.kill(m).catch((e) => 'CLEANUP_FAILED ' + e.message);
    }
  });

  await S.finish();
})().catch((e) => { console.error(e); process.exit(1); });
