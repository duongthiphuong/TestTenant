/**
 * HKG wave 6 · Giấy mời & Email (sheet 08) — P0 (GME_03 · 28 · 51; GME_145 là lane security → không chạy).
 * Phiên dựng bằng API admin (D-25, Công bố, bắt đầu NGÀY MAI — không chạm L-02); giấy mời thêm/lưu bằng UI thật.
 * Dọn theo id + đọc lại (D-01/D-02); không xóa hàng loạt.
 *   node --use-system-ca projects/HKG/run-wave6-gme.js [HKG_GME_51,...]
 */
const fs = require('fs');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;

(async () => {
  const R = W.createRun('w6-gme', { accounts: ['admin_A', 'thanh_vien'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);

  // E-01a: dụng cụ đo — API đọc được cấu hình phiên mẫu + danh sách phiên có dòng + nút Sửa bắt được
  await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(3000);
  const nRows = await page.locator('.ant-table-tbody tr.ant-table-row').count();
  const nEdit = await page.locator('.ant-table-tbody tr.ant-table-row button[aria-label="Sửa"]').count();
  const selfOk = !!(ids.chu_tri && ids.thanh_vien && tpl.typeId && nRows > 0 && nEdit > 0);
  R.FP.selftest = selfOk ? `ĐẠT — id 4 alias, phiên mẫu, ${nRows} dòng phiên, ${nEdit} nút Sửa` : `KHÔNG ĐẠT — ids=${JSON.stringify(Object.keys(ids).filter((k) => !ids[k]))} rows=${nRows} edit=${nEdit}`;
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt — không chạy batch (E-01a).**'); await browser.close(); process.exit(1); }

  const docx = async (t) => ({ name: `QA-AUTOTEST ${t} ${RUN} GM.docx`, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: await W.makeDocx(`Giấy mời QA ${t} ${RUN} GM`) });
  const seed = (tag) => W.seedMeeting(adm, ids, tpl, { tag, tomorrow: { hh: 9 }, durMin: 120 });
  const cleanMeeting = async (m) => { const r = await W.cleanupMeeting(adm, m.id, m.title); return `phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên «${m.title}» sau dọn (đọc lại OData)`; };

  const openEdit = async (p, m) => {
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
    const s = p.locator('input[type=search], input[placeholder*="Tìm" i]').first();
    if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await p.waitForTimeout(3000); }
    const ed = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"]');
    if (!(await ed.count())) return false;
    await ed.first().click(); await p.waitForTimeout(4500);
    await p.getByText(/^\s*Giấy mời\s*$/).first().scrollIntoViewIfNeeded().catch(() => null); await p.waitForTimeout(800);
    return true;
  };
  const editDlg = (p) => W.visibleLast(p.locator('[role=dialog].ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
  const gmRows = (p) => p.evaluate(() => [...(([...document.querySelectorAll('[role=dialog].ant-modal')].filter((m) => m.innerText.includes('Cập nhật phiên họp')).pop()) || document).querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter((r) => r.getClientRects().length && /GM/.test(r.innerText)).map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
  const btn = async (p, re, scope = p) => { const b = await W.visibleLast(scope.locator('button').filter({ hasText: re })); if (!b) return false; await b.click().catch(() => null); return true; };
  const saveForm = async (p) => { const d = await editDlg(p); await btn(p, /^\s*Lưu\s*$/, d); return W.toastPoll(p, 16); };
  const closeForm = async (p) => { const d = await editDlg(p); await btn(p, /^\s*Đóng\s*$/, d); await p.waitForTimeout(1000); const ask = await p.locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy|bỏ|thay đổi/i }).last().innerText().catch(() => ''); if (ask) { await W.dlgBtn(p, /^(Xác nhận|Đồng ý|OK|Có)$/); await p.waitForTimeout(800); } return ask.replace(/\s+/g, ' ').slice(0, 160); };
  const uploadDocx = async (p, tag) => {
    await btn(p, /Tải lên giấy mời/); await p.waitForTimeout(2200);
    const f = await docx(tag); const fi = p.locator('input[type=file]').last();
    await fi.setInputFiles(f); await p.getByText(/File chờ xác nhận/).first().waitFor({ timeout: 20000 }).catch(() => null); await p.waitForTimeout(800);
    const pending = await p.evaluate(() => {
      const ms = [...document.querySelectorAll('.ant-modal-container, .ant-modal-content')].filter((e) => e.getClientRects().length && /Thêm giấy mời/.test(e.innerText));
      const m = ms[ms.length - 1]; if (!m) return null;
      const iconBtns = [...m.querySelectorAll('button')].filter((b) => !b.innerText.trim() && b.getClientRects().length).length; // Xem · Tải xuống · Xóa là icon, không phải chữ
      return m.innerText.replace(/\s+/g, ' ') + ' ⟦nút icon: ' + iconBtns + '⟧';
    });
    return { f, pending };
  };

  // ───── HKG_GME_51 · Tải lên .docx → File chờ → Xác nhận → dòng; Lưu phiên → còn (P0) ─────
  if (want('HKG_GME_51')) await R.run('HKG_GME_51', 'Tải lên .docx → «File chờ xác nhận (1)» → Xác nhận → dòng mới; Lưu phiên → còn', 'P0', async (c) => {
    const m = await seed('HKG_GME_51'); let out;
    try {
      if (!(await openEdit(page, m))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được form «Cập nhật phiên họp» của phiên vừa dựng.' };
      const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /UploadFileTemp|MeetingInvitation/.test(r.url())) net.push(`${r.request().method()} ${new URL(r.url()).pathname.split('/').slice(-2).join('/')} ${r.status()}`); }; page.on('response', h);
      const up = await uploadDocx(page, 'HKG_GME_51');
      await c.ev(page, 'buoc3-file-cho-xac-nhan');
      const waitOk = /File chờ xác nhận \(1\)/.test(up.pending || '') && /nút icon: [3-9]/.test(up.pending || '');
      await btn(page, /^\s*Xác nhận\s*$/, await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: 'Thêm giấy mời' }))); await page.waitForTimeout(2500);
      const rows = await gmRows(page); const row = rows.find((r) => r.includes(up.f.name.replace(/\.docx$/, '')));
      await c.ev(page, 'buoc4-dong-giay-moi');
      const toast = await saveForm(page); await c.ev(page, 'buoc5-sau-luu');
      await closeForm(page);
      const reopened = await openEdit(page, m); const rows2 = reopened ? await gmRows(page) : []; const still = rows2.some((r) => r.includes(up.f.name.replace(/\.docx$/, '')));
      await c.ev(page, 'buoc6-mo-lai'); await closeForm(page); page.off('response', h);
      const tail = `Khối chờ: «${((up.pending || '').match(/File chờ xác nhận \(\d+\).*$/) || [up.pending ? 'KHÔNG KHỚP: ' + up.pending.slice(0, 120) : 'KHÔNG THẤY MODAL'])[0].slice(0, 190)}» (đủ 3 nút icon Xem/Tải xuống/Xóa = ${waitOk}). Dòng bảng sau Xác nhận: «${row || 'KHÔNG THẤY'}». Toast Lưu: «${toast}». Request: ${net.join(', ') || 'không bắt được'}. Mở lại còn dòng = ${still}.`;
      const ok = waitOk && !!row && /thành công/i.test(toast) && still && net.some((x) => /UploadFileTemp.* 2\d\d/.test(x));
      out = { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại', actual: tail };
    } finally { c.cleanup = await cleanMeeting(m); }
    return out;
  });

  // ───── HKG_GME_28 · Soạn → Lưu → đặt tên → dòng mới; Lưu phiên → còn (P0) ─────
  if (want('HKG_GME_28')) await R.run('HKG_GME_28', 'Soạn giấy mời → «Lưu» → nhập tên → dòng mới; Lưu phiên → mở lại còn', 'P0', async (c) => {
    const m = await seed('HKG_GME_28'); let out; const gmName = `QA-AUTOTEST HKG_GME_28 ${RUN} GM`;
    try {
      if (!(await openEdit(page, m))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được form Sửa.' };
      await btn(page, /Tạo mới giấy mời/); await page.waitForTimeout(7000);
      const ed = await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp/i }));
      await c.ev(page, 'buoc3-trinh-soan');
      const paper = await page.evaluate(() => { const e = document.querySelector('.e-de-viewer-container, .e-de-pages-container, .e-de-container'); const pg = document.querySelector('.e-de-page, [id$=_viewerContainer] canvas, canvas'); const r = (pg || e || document.body).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
      // Quan sát 12/10: trình soạn có hộp «Chọn biểu mẫu giấy mời» tự mở nếu click nhầm «Chọn mẫu» → click vào GIỮA tờ giấy, đóng hộp nếu đang mở.
      // Hộp «Chọn biểu mẫu giấy mời» tự bật SAU khi trình soạn mở (trễ ~vài giây) → chờ nó, đóng bằng nút Đóng CỦA CHÍNH HỘP ĐÓ (nút Đóng của form phía sau bị chắn).
      const pickerShown = await page.getByText('Chọn biểu mẫu giấy mời').first().waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false);
      if (pickerShown) { const pk = page.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last(); await pk.getByRole('button', { name: 'Đóng', exact: true }).last().click().catch(() => null); await page.waitForTimeout(1000); }
      await page.mouse.click(Math.max(700, paper.x + paper.w / 2), Math.max(260, paper.y + 140)); await page.waitForTimeout(600);
      await page.keyboard.type(`Giấy mời QA HKG_GME_28 ${RUN} GM`, { delay: 25 }); await page.waitForTimeout(800);
      await c.ev(page, 'buoc4-da-go');
      // «Lưu» thật nằm trên thanh công cụ trình soạn (nút «Lưu» ở chân form là của form phiên phía sau).
      await ed.locator('button.e-tbar-btn').filter({ hasText: /^\s*Lưu\s*$/ }).first().click({ timeout: 8000 }).catch(() => null); await page.waitForTimeout(3500);
      // Quan sát 12/10: KHÔNG còn popup «Thông tin giấy mời» như KS 08/10 — Lưu thêm luôn dòng tên mặc định, đổi tên bằng bút chì cạnh tên.
      const named = await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /Thông tin giấy mời/ }));
      const tableRows = () => page.evaluate(() => [...(([...document.querySelectorAll('[role=dialog].ant-modal')].filter((m) => m.innerText.includes('Cập nhật phiên họp')).pop()) || document).querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter((r) => r.getClientRects().length).map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
      let popupText; let renamed = false;
      if (named) {
        popupText = 'CÓ popup: ' + (await named.innerText()).replace(/\s+/g, ' ').slice(0, 120);
        await named.locator('input').first().fill(gmName); await c.ev(page, 'buoc6-popup-ten');
        await btn(page, /^(Lưu|Xác nhận|Đồng ý)$/, named); await page.waitForTimeout(3000); renamed = true;
      } else {
        popupText = 'KHÔNG có popup «Thông tin giấy mời» (lệch TC bước 5–6); dòng mặc định sau Lưu: «' + ((await tableRows())[0] || 'không thấy dòng') + '»';
        await c.ev(page, 'buoc5-sau-luu-trinh-soan');
        const row0 = page.locator('[role=dialog].ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().locator('.ant-table-tbody tr.ant-table-row').first();
        const pencil = row0.locator('[aria-label=edit], .anticon-edit').first();
        if (await pencil.count()) {
          await pencil.click().catch(() => null); await page.waitForTimeout(1200);
          // Quan sát 12/10: bút chì mở ô nhập ngay trong dòng, kèm nút ✓ (xác nhận) và ✗ (hủy).
          await row0.locator('input').first().fill(gmName).catch(() => null); await page.waitForTimeout(500);
          await c.ev(page, 'buoc6a-o-doi-ten');
          const okBtn = row0.locator('[aria-label*=check], .anticon-check-circle, .anticon-check').first();
          if (await okBtn.count()) await okBtn.click().catch(() => null); else await page.keyboard.press('Enter');
          await page.waitForTimeout(2500); renamed = true;
        }
      }
      const rows = await tableRows(); const row = rows.find((r) => r.includes(gmName));
      await c.ev(page, 'buoc6-dong-giay-moi');
      const toast = await saveForm(page); await closeForm(page);
      const reopened = await openEdit(page, m); const rows2 = reopened ? await gmRows(page) : []; const still = rows2.find((r) => r.includes(gmName));
      await c.ev(page, 'buoc8-mo-lai');
      let view = '(không bấm được Xem)';
      const rowEl = () => page.locator('[role=dialog].ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: gmName }).first();
      const xem = rowEl().locator('[aria-label=eye], .anticon-eye').first();
      if (await xem.count()) { await xem.click().catch(() => null); await page.waitForTimeout(6000); view = 'xem trước mở: ' + ((await page.evaluate(() => document.body.innerText.replace(/s+/g, ' '))).includes('Giấy mời QA HKG_GME_28 ' + RUN + ' GM') ? 'thấy nội dung đã gõ' : 'KHÔNG hiện nội dung trong DOM (chỉ link «Tải xuống …») — xem ảnh buoc9'); await c.ev(page, 'buoc9-xem'); await page.keyboard.press('Escape').catch(() => null); await page.waitForTimeout(800); const x = page.locator('button[aria-label=close], .anticon-close').last(); if (await page.getByText('Tải xuống ' + gmName).count()) await page.mouse.click(1410, 25); await page.waitForTimeout(800); }
      // Bằng chứng khách quan cho NỘI DUNG đã lưu: tải tệp về, đọc word/document.xml trong .docx.
      let dl = '(không tải được)'; let contentOk = false;
      const dBtn = rowEl().locator('[aria-label=download], .anticon-download').first();
      if (await dBtn.count()) { const [d] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }).catch(() => null), dBtn.click().catch(() => null)]); if (d) { const p = await d.path(); const zip = await W.JSZip.loadAsync(fs.readFileSync(p)).catch(() => null); const xml = zip && zip.file('word/document.xml') ? await zip.file('word/document.xml').async('string') : ''; contentOk = xml.includes('Giấy mời QA HKG_GME_28 ' + RUN + ' GM'); dl = 'tải về «' + d.suggestedFilename() + '», document.xml ' + (contentOk ? 'CÓ' : 'KHÔNG có') + ' dòng đã gõ (' + xml.length + ' ký tự)'; } }
      await closeForm(page);
      const ok = !!row && /thành công/i.test(toast) && !!still && contentOk && !!named;
      out = { status: ok ? 'PASS' : 'FAIL', label: ok ? null : (named ? 'Potential Failure — chưa phân loại' : 'Testcase Issue (nghi) — UI đã đổi so với KS 08/10; QA quyết sửa TC hay coi là Application Bug'), actual: `Popup tên: ${popupText.slice(0, 220)}. Đổi tên bằng bút chì = ${renamed}. Dòng sau đặt tên: «${row || 'KHÔNG THẤY'}». Toast Lưu: «${toast}». Mở lại còn dòng = ${!!still}. Xem: ${view}. Nội dung đã lưu: ${dl}.` };
    } finally { c.cleanup = await cleanMeeting(m); }
    return out;
  });

  // ───── HKG_GME_03 · thanh_vien ở màn chờ chỉ có Xem / Tải giấy mời (P0) ─────
  if (want('HKG_GME_03')) await R.run('HKG_GME_03', 'thanh_vien ở màn chờ chỉ có «Xem giấy mời» · «Tải giấy mời», không sửa / xóa', 'P0', async (c) => {
    const m = await seed('HKG_GME_03'); let out; const tv = await W.login(browser, 'thanh_vien');
    try {
      if (!(await openEdit(page, m))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được form Sửa.' };
      const up = await uploadDocx(page, 'HKG_GME_03');
      await btn(page, /^\s*Xác nhận\s*$/, await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: 'Thêm giấy mời' }))); await page.waitForTimeout(2500);
      const toast = await saveForm(page); await closeForm(page);
      await tv.page.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await tv.page.waitForTimeout(6000);
      await btn(tv.page, /^Xác nhận tham gia$/); await tv.page.waitForTimeout(1500); await W.dlgBtn(tv.page, /^(Đồng ý|Xác nhận|OK)$/); await tv.page.waitForTimeout(3000);
      const info = await tv.page.evaluate(() => ({ text: document.body.innerText.replace(/\s+/g, ' '), btns: [...document.querySelectorAll('button,a,[role=button]')].filter((b) => b.getClientRects().length).map((b) => (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(Boolean) }));
      await c.ev(tv.page, 'buoc2-man-cho-thanh_vien', true);
      const hasBlock = /Giấy mời/.test(info.text); const hasXem = info.btns.some((b) => /Xem giấy mời/.test(b)); const hasTai = info.btns.some((b) => /Tải giấy mời/.test(b));
      const bad = info.btns.filter((b) => /^(Sửa|Xóa|Sửa tên giấy mời|Tạo mới giấy mời|Tải lên giấy mời)/.test(b));
      const actual = `Lưu giấy mời: «${toast}». Màn chờ thanh_vien: có mục «Giấy mời» = ${hasBlock}; «Xem giấy mời» = ${hasXem}; «Tải giấy mời» = ${hasTai}; nút sửa/xóa/tạo/tải lên = ${bad.join(' | ') || 'không có'}. Nút hiện: ${info.btns.filter((b) => b.length < 40).slice(0, 14).join(' | ')}.`;
      if (!hasBlock) out = { status: 'FAIL', label: 'Potential Failure — chưa phân loại (liên quan KS 2026-10-08 §7 #5 giấy mời rỗng ở màn chờ)', actual };
      else out = { status: hasXem && hasTai && !bad.length ? 'PASS' : 'FAIL', label: hasXem && hasTai && !bad.length ? null : 'Potential Failure — chưa phân loại', actual };
    } finally { await tv.ctx.close().catch(() => null); c.cleanup = await cleanMeeting(m); }
    return out;
  });

  R.results.push({ id: 'HKG_GME_145', title: '[security] thanh_vien phát lại request Lưu phiên (xóa giấy mời) trên phiên không có quyền sửa', priority: 'P0', status: 'NOT-RUN', cause: 'GATE', actual: 'Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy, không hỏi vòng vo.', evidence: [] });
  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
  R.write(); await browser.close(); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
