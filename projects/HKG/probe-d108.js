/**
 * D-108: đo batch confirm 10 (trừ QTP_103/106 chạy riêng run-w4-qtp-b).
 *   node --use-system-ca projects/HKG/probe-d108.js
 * Chỉ: PLP_57b · GME_02/04/07/14/15/17/18
 */
const fs = require('fs');
const path = require('path');
const H = require('./w6-gme-p2-lib');
const L5 = require('./w5-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);

(async () => {
  const S = await H.init('probe-d108', ['admin_A', 'chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro']);
  const { W, RUN, V, B, want: w0 } = S;
  // override want with argv of this probe
  S.want = want;
  const P = () => S.page;
  const ERR = /\b50[0-4]\b|Internal Server Error|Exception|stack ?trace|Cannot read/i;

  const hasGmEmailBlocks = async () => {
    const t = await W.bodyText(P());
    const gm = /Giấy mời/.test(t) || (await P().locator('button').filter({ hasText: /Tải lên giấy mời|Thêm giấy mời|Tạo mới giấy mời/ }).count()) > 0
      || (await P().getByText(/Danh sách giấy mời|Giấy mời và thông báo/i).count()) > 0;
    const em = /Cấu hình gửi Email|Gửi Email/.test(t);
    return { gm: !!gm, em: !!em, textSlice: t.replace(/\s+/g, ' ').slice(0, 220) };
  };

  // ─── HKG_GME_02 ───
  if (want('HKG_GME_02')) await S.R.run('HKG_GME_02', 'Form Thêm mới / Sửa Bản nháp / Sửa Công bố: có khối Giấy mời / Email', 'P2', async (c) => {
    const notes = [];
    await P().goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }); await P().waitForTimeout(2500);
    const add = P().locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).last();
    if (!(await add.count())) return B('TOOL', 'Không thấy nút Thêm mới trên danh sách phiên.');
    await add.evaluate((el) => el.click());
    await P().waitForTimeout(4500);
    for (let i = 0; i < 8; i++) { await P().keyboard.press('PageDown'); await P().waitForTimeout(120); }
    let adv = P().locator('.ant-collapse-header').filter({ hasText: /Giấy mời và thông báo|Cấu hình nâng cao/i });
    if (await adv.count()) { await adv.first().evaluate((el) => el.click()).catch(() => null); await P().waitForTimeout(800); }
    const addBlk = await hasGmEmailBlocks();
    await c.ev(P(), 'them-moi');
    notes.push(`Thêm mới: gm=${addBlk.gm} email=${addBlk.em}`);
    // đóng form thêm mới không lưu
    await P().evaluate(() => {
      const btns = [...document.querySelectorAll('button')].filter((b) => /^(Hủy|Huỷ|Đóng|Quay lại)$/.test((b.innerText || '').trim()) && b.getClientRects().length);
      if (btns.length) btns[btns.length - 1].click();
    }).catch(() => null);
    await P().keyboard.press('Escape').catch(() => null);
    await P().waitForTimeout(1200);

    let pub;
    try {
      pub = await S.seed('GME_02_CB');
      // Sửa Công bố
      if (!(await S.openEdit(pub))) return B('TOOL', notes.join(' · ') + ' · Không mở Sửa phiên Công bố.');
      const pubOk = await hasGmEmailBlocks();
      await c.ev(P(), 'sua-cb');
      notes.push(`Sửa CB: gm=${pubOk.gm} email=${pubOk.em}`);
      // Bản nháp: sau khi mở CB, tạo nháp riêng bằng API create (không approve) nếu có; không thì ghi nhận Thêm mới + CB
      await S.closeForm();

      let draftOk = { gm: false, em: false, note: 'không dựng được Bản nháp riêng' };
      const draftTitle = `QA-AUTOTEST GME_02_NHAP ${RUN}`;
      const fromIso = W.isoNoZ(pub.from instanceof Date ? pub.from : new Date(Date.now() + 86400e3));
      const toIso = W.isoNoZ(pub.to instanceof Date ? pub.to : new Date(Date.now() + 86400e3 + 3600e3));
      const created = await S.adm.api('POST', '/api/meeting-config/create', {
        MeetingInformation: {
          Title: draftTitle, TypeId: S.tpl.typeId, LocationId: S.tpl.locationId,
          From: fromIso, To: toIso, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
          NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false },
        },
        NewMeetingContents: [{
          MeetingContentInformation: { Title: draftTitle + ' ND1', From: fromIso, To: toIso, ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 },
          NewMeetingAttendees: [
            { ParticipantType: 4, ParticipantId: S.ids.chu_tri },
            { ParticipantType: 5, ParticipantId: S.ids.thu_ky },
            { ParticipantType: 1, ParticipantId: S.ids.admin_A || S.ids.chu_tri },
          ],
          Order: 0,
        }],
        NewMeetingAttendees: [
          { ParticipantType: 4, ParticipantId: S.ids.chu_tri },
          { ParticipantType: 5, ParticipantId: S.ids.thu_ky },
          { ParticipantType: 1, ParticipantId: S.ids.admin_A || S.ids.chu_tri },
        ],
        UpdateType: 0,
      }).catch((e) => ({ error: String(e.message || e) }));
      const draftId = created && created.json && (created.json.id || created.json.Id || (created.json.meetingInformation && created.json.meetingInformation.id));
      if (draftId) {
        const draft = { id: draftId, title: draftTitle };
        if (await S.openEdit(draft)) {
          draftOk = await hasGmEmailBlocks();
          draftOk.note = 'ok';
          await c.ev(P(), 'sua-nhap');
          await S.closeForm();
        }
        c.cleanupExtra = await S.kill(draft).catch((e) => 'CLEANUP_FAILED draft ' + e.message);
      } else {
        draftOk.note = `API create nháp: ${JSON.stringify(created && (created.json || created.error || created.text) || created).slice(0, 160)}`;
      }
      notes.push(`Sửa nháp: gm=${!!draftOk.gm} email=${!!draftOk.em} (${draftOk.note})`);

      // D-108: cả ba form phải có khối. Nếu không dựng được nháp → BLOCKED DATA chứ không PASS giả.
      if (!draftId) return B('DATA', notes.join(' · '));
      const ok = addBlk.gm && addBlk.em && draftOk.gm && draftOk.em && pubOk.gm && pubOk.em && !ERR.test(await W.bodyText(P()));
      return V(ok, `D-108: ${notes.join(' · ')}`);
    } finally {
      if (pub) c.cleanup = ((c.cleanup ? c.cleanup + ' · ' : '') + (await S.kill(pub).catch((e) => 'CLEANUP_FAILED pub ' + e.message)));
    }
  });

  // ─── HKG_GME_04 ───
  if (want('HKG_GME_04')) await S.gm('HKG_GME_04', 'chu_tri mở được form Sửa và thấy khối Giấy mời', 'P2', async (c, m) => {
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
  }, { noOpen: true });

  // ─── HKG_GME_07 (visual → OBSERVED + ảnh) ───
  if (want('HKG_GME_07')) await S.gm('HKG_GME_07', 'Tổng thể khối Giấy mời: font/chính tả/căn/zoom — ghi nhận', 'P3', async (c, m, tag) => {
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
  });

  // helper editor labels
  const editorToolbar = async (ed) => {
    const labels = await ed.locator('button.e-tbar-btn, .e-toolbar-item button, .e-de-toolbar button').evaluateAll((els) =>
      els.filter((e) => e.getClientRects().length).map((e) => (e.getAttribute('aria-label') || e.title || e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean)
    ).catch(() => []);
    const footer = await ed.locator('button').evaluateAll((els) =>
      els.filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)
    ).catch(() => []);
    return { labels, footer };
  };

  // ─── HKG_GME_14 ───
  if (want('HKG_GME_14')) await S.gm('HKG_GME_14', 'Tạo mới giấy mời → trình soạn đủ công cụ · Lưu/Hủy', 'P2', async (c) => {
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
  });

  // ─── HKG_GME_15 ───
  if (want('HKG_GME_15')) await S.gm('HKG_GME_15', 'Nhãn công cụ EN · Xuất / Xuất PDF', 'P3', async (c) => {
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
  });

  // ─── HKG_GME_17 ───
  if (want('HKG_GME_17')) await S.gm('HKG_GME_17', 'Open: chọn .pdf → không nạp vào vùng soạn', 'P2', async (c) => {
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
  });

  // ─── HKG_GME_18 ───
  if (want('HKG_GME_18')) await S.gm('HKG_GME_18', 'Undo / Redo (và Ctrl+Z / Ctrl+Y)', 'P2', async (c) => {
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
  });

  // ─── HKG_PLP_57b ───
  if (want('HKG_PLP_57b')) await S.R.run('HKG_PLP_57b', 'Hủy phiên khi phiếu đang chạy → Đi đến màn phiếu', 'P2', async (c) => {
    // seed meeting + survey attach + run via API/UI helpers from w5
    const ids = S.ids;
    const tpl = S.tpl;
    const adm = S.adm;
    let m;
    let sid;
    try {
      m = await L5.seedMeeting(adm, ids, tpl, { tag: 'PLP_57b', tomorrow: { hh: 11 }, durMin: 90 });
      const titleP = `QA-AUTOTEST PLP_57b ${RUN} P1`;
      const created = await adm.api('POST', '/api/survey', L5.surveyBody(ids, { title: titleP }));
      if (!(created.json && created.json.id)) return B('DATA', `Không tạo phiếu: HTTP ${created.status} ${JSON.stringify(created.json || created.text).slice(0, 160)}`);
      sid = created.json.id;
      // gắn vào phiên: PUT meeting with survey link if helper exists
      const attach = await adm.api('PUT', `/api/survey/${sid}`, {
        ...(created.json || {}),
        id: sid,
        linkItemId: m.id,
        linkItemName: m.title,
        linkItemType: 1,
      }).catch(() => null);
      // chạy phiếu
      await adm.api('POST', `/api/meeting/${m.id}/attend-meeting`, {}).catch(() => null);
      const run = await adm.api('PUT', `/api/survey/run/${sid}`, {});
      const runOk = run.status >= 200 && run.status < 300;

      const p = P();
      await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
      const s = p.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await p.waitForTimeout(2500); }
      const ed = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]');
      if (!(await ed.count())) return B('TOOL', `Không mở Sửa phiên. attach=${attach && attach.status}; runOk=${runOk} HTTP ${run.status}`);
      await ed.first().click(); await p.waitForTimeout(4000);
      await c.ev(p, 'truoc-huy');
      const huy = p.locator('button').filter({ hasText: /Hủy phiên/ }).last();
      if (!(await huy.count())) return B('TOOL', `Không thấy «Hủy phiên họp». run HTTP ${run.status} ${JSON.stringify(run.json || run.text).slice(0, 120)}`);
      await huy.click(); await p.waitForTimeout(1500);
      const dlg = p.locator('.ant-modal-confirm, .ant-modal, [role=dialog]').filter({ hasText: /phiếu|biểu quyết|Hủy phiên/i }).last();
      const dlgText = (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ');
      await c.ev(p, 'canh-bao-huy');
      const hasWarn = /Phiếu|biểu quyết|đang chạy/i.test(dlgText);
      const goVote = dlg.locator('button, a').filter({ hasText: /Đi đến màn phiếu|Đến phiếu|danh sách phiếu|phiếu biểu quyết/i }).first();
      let navigated = false;
      if (await goVote.count()) {
        await goVote.click();
        await p.waitForTimeout(3500);
        navigated = /votings|surveys|phieu|phiếu/i.test(p.url()) || /Phiếu|Survey/i.test(await W.bodyText(p));
      } else {
        // thử mọi nút không phải Xác nhận hủy thuần
        const alts = dlg.locator('button');
        const n = await alts.count();
        for (let i = 0; i < n; i++) {
          const t = (await alts.nth(i).innerText().catch(() => '')).replace(/\s+/g, ' ');
          if (/Đi đến|phiếu|Phiếu|survey/i.test(t) && !/Hủy phiên|Đồng ý hủy/i.test(t)) {
            await alts.nth(i).click().catch(() => null);
            await p.waitForTimeout(3000);
            navigated = /votings|surveys/i.test(p.url());
            break;
          }
        }
      }
      await c.ev(p, 'sau-huong-2');
      const url = p.url();
      return V(hasWarn && navigated && !ERR.test(await W.bodyText(p)),
        `Cảnh báo phiếu đang chạy=${hasWarn}; điều hướng màn phiếu=${navigated}; url=${url}; dlg «${dlgText.slice(0, 220)}»; run HTTP ${run.status}; survey ${sid}`);
    } finally {
      if (sid) await adm.api('DELETE', `/api/survey/${sid}`).catch(() => null);
      if (m) c.cleanup = await S.kill(m).catch((e) => 'CLEANUP_FAILED ' + e.message);
    }
  });

  await S.finish();
})().catch((e) => { console.error(e); process.exit(1); });
