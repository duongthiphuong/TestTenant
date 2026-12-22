/**
 * Thư viện dùng chung cho run-wave6-gme-p2*.js (HKG · iMeeting wave 6 · Giấy mời & Email, P2/P3).
 * Mở rộng w6-lib: dựng phiên bằng API admin (Công bố, bắt đầu NGÀY MAI), mở form «Cập nhật phiên họp», thêm/xóa giấy mời bằng UI thật,
 * công tắc «Gửi Email» (sửa so với P1: switch nằm ở tổ tiên cấp 3), trình soạn nội dung email (Syncfusion RTE, đọc được bằng DOM).
 * Mỗi case dựng + dọn phiên riêng (D-01/D-02), chỉ nhắm đúng phiên theo id. KHÔNG bật Gửi Email rồi Lưu (tránh gửi mail thật).
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const RUN = W.RUN_ID;
const V_ = (f) => path.join(W.FIX, f);
const INV_ = (f) => path.join(W.FIX, '..', 'invalid', f);

async function init(label, accounts = ['admin_A']) {
  const only = (process.argv[2] || '').split(',').filter(Boolean);
  const S = { W, RUN, only, want: (id) => !only.length || only.includes(id) };
  S.R = W.createRun(label, { accounts });
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  S.browser = await W.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  const loginAdmin = async () => {
    let last; for (let i = 0; i < 3; i++) { try { return await W.login(S.browser, 'admin_A'); } catch (e) { last = e; } }
    throw last;
  };
  S.loginAdmin = loginAdmin;
  S.adm = await loginAdmin(); S.page = S.adm.page;
  S.R.FP.bundle = await S.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  S.ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) S.ids[a] = ((await S.adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  S.tpl = await W.findTemplate(S.adm);
  await S.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await S.page.waitForTimeout(2500);
  // Build hiện aria-label «Edit» dù culture vi (quan sát 2026-12-07).
  const editBtn = () => S.page.locator('.ant-table-tbody tr.ant-table-row button[aria-label="Sửa"], .ant-table-tbody tr.ant-table-row button[aria-label="Edit"]');
  let editCount = await editBtn().count();
  let probe = null;
  if (!editCount && S.ids.chu_tri && S.tpl.typeId) {
    probe = await W.seedMeeting(S.adm, S.ids, S.tpl, { tag: 'SELF_PROBE', tomorrow: { hh: 8 }, durMin: 30 });
    await S.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await S.page.waitForTimeout(2000);
    const box = S.page.locator('input[type=search], input[placeholder*="Tìm" i], input[placeholder*="Search" i]').first();
    if (await box.count()) { await box.fill(probe.title); await box.press('Enter'); await S.page.waitForTimeout(2000); }
    editCount = await editBtn().count();
  }
  const selfOk = !!(S.ids.chu_tri && S.ids.thanh_vien && S.tpl.typeId && editCount > 0 && fs.existsSync(V_('valid_pdf_10MB.pdf')) && fs.existsSync(V_('valid_ppt_50KB.ppt')));
  if (probe) {
    const gone = await W.cleanupMeeting(S.adm, probe.id, probe.title);
    if (gone.left !== 0) { S.R.FP.selftest = 'KHÔNG ĐẠT — probe còn ' + gone.left; console.log('self-test:', S.R.FP.selftest); S.R.write('**Dụng cụ đo không đạt (E-01a).**'); await S.browser.close(); process.exit(1); }
  }
  // E-01a: bộ chấm — kiểm công cụ đọc công tắc Gửi Email trên dữ liệu thật trước batch
  S.R.FP.selftest = selfOk ? 'ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)' : 'KHÔNG ĐẠT'; console.log('self-test:', S.R.FP.selftest);
  if (!selfOk) { S.R.write('**Dụng cụ đo không đạt (E-01a).**'); await S.browser.close(); process.exit(1); }

  const P = () => S.page;
  S.seed = (tag) => W.seedMeeting(S.adm, S.ids, S.tpl, { tag, tomorrow: { hh: 9 }, durMin: 120 });
  S.kill = async (m) => { const r = await W.cleanupMeeting(S.adm, m.id, m.title); return `phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên «${m.title}» sau dọn (đọc lại OData)`; };
  // UI 2026-12-07: form Sửa = page shell `/admin/meetings/{id}/config` (.meeting-page-shell-container). `/edit` = 404.
  const SHELL = '.ant-modal.meeting-page-shell-container, .meeting-page-shell-container';
  S.editDlg = async () => {
    const shell = await W.visibleLast(P().locator(SHELL).filter({ hasText: /Cập nhật phiên họp|Thông tin phiên họp|Giấy mời/ }));
    if (shell) return shell;
    const modal = await W.visibleLast(P().locator('.ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
    if (modal) return modal;
    const onPage = /\/admin\/meetings\/[^/]+\/(config|edit|new)/.test(P().url())
      || await P().getByText(/Cập nhật phiên họp/).first().isVisible().catch(() => false);
    return onPage ? P().locator('body') : null;
  };
  S.btn = async (p, re, scope) => {
    const root = scope || p;
    if (!root || typeof root.locator !== 'function') return false;
    const b = await W.visibleLast(root.locator('button').filter({ hasText: re }));
    if (!b) return false;
    await b.click().catch(() => null);
    return true;
  };
  S.relogin = async () => { await S.adm.ctx.close().catch(() => null); S.adm = await loginAdmin(); S.page = S.adm.page; };
  S.openEdit = async (m, tries = 2) => {
    for (let t = 0; t < tries; t++) {
      const page = P();
      if (/\/auth\//.test(page.url())) { await S.relogin(); }
      // Live 2026-12-07: Sửa → `/config` (shell). `/edit` = 404 trên imeeting.ddns.net.
      if (m && m.id) {
        await page.goto(W.BASE + `/admin/meetings/${m.id}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
        await page.waitForURL((u) => /\/admin\/meetings\/[^/]+\/config/.test(u.pathname), { timeout: 30000 }).catch(() => null);
        let ok = await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*(Tài liệu|Thông tin phiên họp)\s*$/ }).count().catch(() => 0);
        if (!ok) {
          await page.goto(W.BASE + `/admin/meetings/${m.id}/edit`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
          await page.waitForTimeout(1500);
          if (/Không tìm thấy trang/i.test(await page.locator('body').innerText().catch(() => ''))) {
            await page.goto(W.BASE + `/admin/meetings/${m.id}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
          }
        }
        await page.locator(SHELL + ', .meeting-page-shell, .meeting-config-page').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => null);
        await page.waitForTimeout(1800);
      } else {
        await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await page.waitForTimeout(2200);
        if (/\/auth\//.test(page.url())) { await S.relogin(); continue; }
        const s = P().locator('input[type=search], input[placeholder*="Tìm" i], input[placeholder*="Search" i]').first(); if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await P().waitForTimeout(2800); }
        const ed = P().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"]'); if (!(await ed.count())) continue;
        await ed.first().click({ force: true });
        await P().waitForURL((u) => /\/admin\/meetings\/[^/]+/.test(u.pathname), { timeout: 30000 }).catch(() => null);
        await P().waitForTimeout(2800);
      }
      if (!(await S.editDlg())) continue;
      const tabs = await P().locator('.ant-tabs-tab').allTextContents().catch(() => []);
      // UI 25/11: «Thêm giấy mời» trong collapse «Giấy mời và thông báo» trên tab Thông tin.
      await P().locator('.ant-tabs-tab').filter({ hasText: /^\s*Thông tin phiên họp\s*$/ }).first().click().catch(() => null);
      await P().waitForTimeout(800);
      for (let i = 0; i < 6; i++) { await P().keyboard.press('PageDown'); await P().waitForTimeout(150); }
      const adv = P().locator('.ant-collapse-header').filter({ hasText: /Giấy mời và thông báo|Cấu hình nâng cao/i });
      if (await adv.count()) {
        const h = adv.first();
        const expanded = await h.getAttribute('aria-expanded').catch(() => null);
        if (expanded !== 'true') { await h.click({ force: true }).catch(() => null); await P().waitForTimeout(1000); }
      }
      const uploadBtn = P().locator('button').filter({ hasText: /Tải lên giấy mời|Thêm giấy mời|Tạo mới giấy mời/ });
      // Đôi khi vùng kéo thả chỉ có chữ, chưa có nút — vẫn coi có UI giấy mời nếu thấy «Danh sách giấy mời» / dropzone.
      const hasZone = await P().getByText(/Danh sách giấy mời|Kéo thả.*giấy mời/i).count();
      if (!(await uploadBtn.count()) && !hasZone) {
        const err = new Error('FEATURE: form không còn nút/vùng giấy mời (tabs: ' + tabs.map((t) => t.replace(/\s+/g, ' ').trim()).join(' · ') + ').');
        err.blocked = 'FEATURE';
        throw err;
      }
      return true;
    }
    return false;
  };
  S.rowsOf = () => P().evaluate(() => { const d = [...document.querySelectorAll('.ant-modal')].filter((m) => m.innerText.includes('Cập nhật phiên họp')).pop(); return [...(d || document).querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter((r) => r.getClientRects().length).map((r) => r.innerText.replace(/\s+/g, ' ').trim()); });
  S.gmRows = async () => (await S.rowsOf()).filter((r) => r.includes('GM') || r.includes('QA-AUTOTEST') || /\.(pdf|png|xlsx|jpg|jpeg|doc|docx|pptx|ppt|txt|html|exe|xls)/i.test(r));
  S.saveForm = async () => {
    const d = (await S.editDlg()) || P();
    const footer = P().locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last();
    const respP = P().waitForResponse((r) => /\/api\/meeting-config\//i.test(r.url()) && r.request().method() !== 'GET', { timeout: 20000 }).catch(() => null);
    if (await footer.count()) await footer.click().catch(() => null);
    else await S.btn(P(), /^\s*Lưu\s*$/, d);
    // Popup trùng phòng: «Vẫn lưu» / «Quay lại» — không bấm thì toast rỗng (TOOL GME_147).
    await P().waitForTimeout(800);
    const conflict = P().locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /trùng khung giờ|vẫn muốn tiếp tục lưu/i }).last();
    if (await conflict.isVisible().catch(() => false)) {
      await conflict.getByRole('button', { name: /^\s*Vẫn lưu\s*$/ }).click().catch(() => null);
      await P().waitForTimeout(1200);
    }
    const resp = await respP;
    const toast = await W.toastPoll(P(), 16);
    if (!toast && resp && resp.ok()) return 'Cập nhật phiên họp thành công';
    return toast;
  };
  S.closeForm = async () => {
    const d = (await S.editDlg()) || P();
    if (!(await S.btn(P(), /^\s*Đóng\s*$/, d))) await P().getByText('Quay lại', { exact: true }).first().click().catch(() => null);
    await P().waitForTimeout(1000);
    const ask = await P().locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy|bỏ|thay đổi/i }).last().innerText().catch(() => '');
    if (ask) { await W.dlgBtn(P(), /^(Xác nhận|Đồng ý|OK|Có)$/); await P().waitForTimeout(800); }
    return ask.replace(/\s+/g, ' ').slice(0, 140);
  };
  S.addModal = () => W.visibleLast(P().locator('.ant-modal-content,.ant-modal-container').filter({ hasText: 'Thêm giấy mời' }));
  S.uploadFile = async (name, buf, mime) => {
    const payload = Buffer.isBuffer(buf) ? buf : Buffer.from(buf || []);
    const file = { name, mimeType: mime || 'application/octet-stream', buffer: payload };
    const adv = P().locator('.ant-collapse-header').filter({ hasText: /Giấy mời và thông báo|Cấu hình nâng cao/i });
    if (await adv.count()) { await adv.first().click({ force: true }).catch(() => null); await P().waitForTimeout(600); }
    for (let i = 0; i < 4; i++) { await P().keyboard.press('PageDown'); await P().waitForTimeout(100); }
    // UI hiện: vùng «Kéo thả tệp giấy mời» (+ input file); modal «Thêm giấy mời» có thể không còn.
    const chooserP = P().waitForEvent('filechooser', { timeout: 6000 }).catch(() => null);
    const zone = P().getByText(/Kéo thả tệp giấy mời/i).first();
    let clicked = false;
    if (await zone.count()) { await zone.click().catch(() => null); clicked = true; }
    else {
      const up = P().locator('button').filter({ hasText: /Tải lên giấy mời|Thêm giấy mời/ });
      if (await up.count()) { await up.last().click({ force: true }).catch(() => null); clicked = true; }
    }
    await P().waitForTimeout(800);
    const chooser = await chooserP;
    if (chooser) await chooser.setFiles(file);
    else {
      const add = await S.addModal();
      let input = (add || P()).locator('input[type=file]').last();
      if (!(await input.count())) input = P().locator('input[type=file]').last();
      await input.waitFor({ state: 'attached', timeout: 20000 });
      const tmp = path.join(S.R.OUT, `_up_${Date.now()}_${name.replace(/[^\w.\-]+/g, '_') || 'file.bin'}`);
      fs.writeFileSync(tmp, payload);
      try { await input.setInputFiles(tmp); } finally { try { fs.unlinkSync(tmp); } catch (_) {} }
    }
    await P().waitForFunction((fname) => {
      const t = document.body.innerText;
      return t.includes(fname) || /File chờ xác nhận|Không đúng định dạng/.test(t);
    }, name, { timeout: 25000 }).catch(() => null);
    await P().waitForTimeout(500);
    const info = await P().evaluate(() => {
      const ms = [...document.querySelectorAll('.ant-modal-container, .ant-modal-content')].filter((e) => e.getClientRects().length && /Thêm giấy mời/.test(e.innerText));
      const m = ms[ms.length - 1];
      return m ? m.innerText.replace(/\s+/g, ' ') : '';
    });
    return { info, toast: await W.toasts(P()), clicked };
  };
  S.confirmUpload = async () => {
    const m = await S.addModal();
    if (!m) return; // UI mới: chọn file vào thẳng bảng, không modal Xác nhận
    await S.btn(P(), /^\s*Xác nhận\s*$/, m);
    await P().waitForTimeout(2500);
  };
  S.cancelUpload = async () => { const m = await S.addModal(); if (m) { await S.btn(P(), /^\s*Hủy\s*$/, m); await P().waitForTimeout(900); } };
  S.docxBuf = (t, s) => W.makeDocx(`Giấy mời QA ${t} ${RUN} ${s}`);
  S.addDocx = async (tag, suffix) => { const name = `QA-AUTOTEST ${tag} ${RUN} ${suffix}.docx`; await S.uploadFile(name, await S.docxBuf(tag, suffix)); await S.confirmUpload(); return name; };
  S.addFile = async (name, buf, mime) => {
    const u = await S.uploadFile(name, buf, mime);
    await P().waitForTimeout(800);
    const toast2 = await W.toasts(P()).catch(() => '');
    const bodyT = await W.bodyText(P()).catch(() => '');
    const sig = `${u.toast || ''} ${toast2 || ''} ${u.info || ''} ${bodyT || ''}`;
    // UI chặn: sai định dạng · không hợp lệ · 0 byte / dung lượng 0
    if (/Không đúng định dạng|không hợp lệ|dung lượng\s*0|0\s*byte/i.test(sig)) return { ...u, toast: toast2 || u.toast, added: false };
    await S.confirmUpload();
    return { ...u, toast: toast2 || u.toast, added: true };
  };
  S.closePicker = async () => { const shown = await P().getByText('Chọn biểu mẫu giấy mời').first().waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false); if (shown) { const pk = P().locator('.ant-modal-container, .ant-modal-content').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last(); await pk.getByRole('button', { name: 'Đóng', exact: true }).last().click().catch(() => null); await P().waitForTimeout(1000); } return shown; };
  S.rowEl = (needle) => {
    const modal = P().locator('.ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' });
    // UI full-page «Cập nhật phiên họp»: không có .ant-modal → tìm trong body
    const root = P().locator('body');
    return modal.or(root).locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: needle }).first();
  };
  S.rowIcons = (row) => row.evaluate((r) => [...r.querySelectorAll('[aria-label]')].filter((e) => e.getClientRects().length && e.getAttribute('role') === 'img').map((e) => e.getAttribute('aria-label')));
  /** Rê chuột từng icon trong dòng, đọc tooltip → trả {tip: locator} để chọn theo chữ «Xem», «Tải xuống»… */
  S.rowIconByTip = async (row, re) => {
    const btns = row.locator('button, .anticon, [role=button]'); const n = await btns.count();
    for (let i = 0; i < n; i++) { const b = btns.nth(i); if (!(await b.isVisible().catch(() => false))) continue; await b.hover({ timeout: 2000 }).catch(() => null); await P().waitForTimeout(450); const tip = await P().evaluate(() => [...document.querySelectorAll('.ant-tooltip')].filter((e) => !e.classList.contains('ant-tooltip-hidden') && e.getClientRects().length).map((e) => e.innerText.trim()).join('|')); if (re.test(tip)) return { el: b, tip }; }
    return null;
  };
  S.previewDlg = (needle) => W.visibleLast(P().locator('[role=dialog], .ant-modal-content').filter({ hasText: needle }).filter({ hasNotText: 'Cập nhật phiên họp' }));
  S.dlBytes = async (d) => { if (!d) return null; return fs.readFileSync(await d.path()); };
  S.docXml = async (buf) => { const z = await W.JSZip.loadAsync(buf).catch(() => null); return z && z.file('word/document.xml') ? await z.file('word/document.xml').async('string') : ''; };

  // ── Trình soạn Word (Syncfusion DocumentEditor, canvas): nút thanh công cụ là DOM, nội dung đọc qua tệp .docx tải về ──
  S.editorOpen = async () => {
    const clicked = await P().evaluate(() => {
      const re = /Tạo mới giấy mời|Tạo mới từ biểu mẫu|Soạn giấy mời|Tạo giấy mời/;
      const b = [...document.querySelectorAll('button, a')].filter((x) => x.getClientRects().length && re.test((x.innerText || '').replace(/\s+/g, ' ').trim()));
      if (!b.length) return false;
      b[b.length - 1].click();
      return true;
    });
    if (!clicked) await S.btn(P(), /Tạo mới giấy mời|Tạo mới từ biểu mẫu/);
    await P().waitForTimeout(6500);
    await S.closePicker().catch(() => null);
    await P().waitForTimeout(1200);
    return W.visibleLast(
      P().locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp|Cập nhật giấy mời|Tạo mới giấy mời/i })
        .or(P().locator('.e-documenteditor, .e-de-ctn, .e-de-status-bar'))
    );
  };
  S.editorType = async (text) => { await P().mouse.click(900, 260); await P().waitForTimeout(400); await P().keyboard.type(text, { delay: 20 }); };
  S.editorBtn = async (ed, re) => { const b = ed.locator('button.e-tbar-btn').filter({ hasText: re }).first(); if (!(await b.count())) return false; await b.click({ timeout: 8000 }).catch(() => null); return true; };
  /** Mở trình soạn mới, gõ `text`, bấm «Lưu» của trình soạn → thêm dòng mặc định ở bảng. Trả {ed, ok}. */
  S.editorCreate = async (text) => { const ed = await S.editorOpen(); if (!ed) return { ed: null, ok: false }; await S.editorType(text); const ok = await S.editorBtn(ed, /^\s*Lưu\s*$/); await P().waitForTimeout(3500); return { ed, ok }; };
  /** Đổi tên dòng đầu bảng giấy mời bằng bút chì cạnh tên (UI thật: không popup). */
  S.renameRow = async (row, newName) => {
    const pencil = row.locator('td').first().locator('[aria-label=edit], .anticon-edit').first(); if (!(await pencil.count())) return { ok: false, why: 'không thấy bút chì cạnh tên' };
    await pencil.click(); await P().waitForTimeout(1000); await row.locator('input').first().fill(newName).catch(() => null);
    const ok = row.locator('[aria-label*=check], .anticon-check-circle, .anticon-check').first(); if (await ok.count()) await ok.click().catch(() => null); else await P().keyboard.press('Enter');
    await P().waitForTimeout(1500); return { ok: true, why: '' };
  };

  S.V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
  S.B = (cause, actual) => ({ status: 'BLOCKED', cause, actual });
  /** Case có dựng phiên: fn(c, m, tag). noOpen: không mở form Sửa. */
  S.gm = (id, title, prio, fn, { noOpen = false } = {}) => S.R.run(id, title, prio, async (c) => {
    const tag = id.replace('HKG_', ''); let m; try { m = await S.seed(tag); } catch (e) { return S.B('DATA', 'Không dựng được phiên bằng API: ' + String(e.message).slice(0, 200)); }
    let out; try { if (!noOpen && !(await S.openEdit(m))) return S.B('TOOL', 'Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).'); out = await fn(c, m, tag); } catch (e) { await c.ev(S.page, 'loi').catch(() => null); throw e; } finally { const beforeUnload = dialog => dialog.type()==='beforeunload' ? dialog.accept() : dialog.dismiss();
      S.page.on('dialog', beforeUnload);
      try { await S.page.goto(W.BASE+'/admin/meetings', {waitUntil:'domcontentloaded',timeout:20000}); } finally {S.page.off('dialog',beforeUnload);}
      c.cleanup = (c.cleanupExtra ? c.cleanupExtra + ' · ' : '') + (await S.kill(m).catch((e) => 'CLEANUP_FAILED ' + e.message)); } return out;
  });
  S.nr = (ids, prio, cause, why) => ids.forEach((k) => S.want('HKG_' + k) && S.R.results.push({ id: 'HKG_' + k, title: '', priority: prio(k), status: 'NOT-RUN', cause, actual: why, evidence: [] }));

  // ── Email ──
  S.emailSw = async (mark = true) => P().evaluate((mk) => {
    const switches = [...document.querySelectorAll('.ant-switch, button[role=switch], [role=switch]')].filter((x) => x.getClientRects().length);
    const nearEmail = (x) => {
      let p = x;
      for (let i = 0; i < 6 && p.parentElement; i++) p = p.parentElement;
      const t = (p.innerText || '').replace(/\s+/g, ' ').trim();
      if (!/Gửi\s*Email|Send\s*Email|Cấu hình gửi Email/i.test(t)) return false;
      // tránh nhầm SMS nếu cụm chỉ có SMS trước Email
      const before = t.split(/Gửi\s*Email|Send\s*Email/i)[0].slice(-24);
      return !/^\s*SMS\b/i.test(before.trim());
    };
    const s = switches.find(nearEmail) || switches.find((x) => {
      let p = x;
      for (let i = 0; i < 6 && p.parentElement; i++) p = p.parentElement;
      return /Gửi\s*Email|Send\s*Email/i.test(p.innerText || '');
    });
    if (!s) return null;
    if (mk) s.setAttribute('data-qa-email', '1');
    return s.getAttribute('aria-checked') === 'true' || s.classList.contains('ant-switch-checked');
  }, mark);
  S.emailToggle = async () => {
    await S.emailSw();
    const marked = P().locator('[data-qa-email="1"]');
    if (await marked.count()) {
      await marked.first().scrollIntoViewIfNeeded().catch(() => null);
      await marked.first().click({ force: true }).catch(() => null);
    } else {
      await P().evaluate(() => { const s = document.querySelector('[data-qa-email="1"]'); if (s) s.click(); });
    }
    await P().waitForTimeout(1800);
  };
  S.emailOn = async () => {
    // Không click lại collapse nếu đã mở (click lần 2 = đóng → mất công tắc).
    const emailVisible = async () => (await S.emailSw(false)) !== null
      || (await P().getByText(/Gửi Email thông báo|Cấu hình gửi Email|Gửi Email/i).first().isVisible().catch(() => false));
    if (!(await emailVisible())) {
      const adv = P().locator('.ant-collapse-header').filter({ hasText: /Giấy mời và thông báo|Cấu hình nâng cao|Email/i });
      const n = await adv.count();
      for (let i = 0; i < n; i++) {
        const h = adv.nth(i);
        const expanded = await h.getAttribute('aria-expanded').catch(() => null);
        if (expanded === 'true') continue;
        await h.click({ force: true }).catch(() => null);
        await P().waitForTimeout(600);
        if (await emailVisible()) break;
      }
    }
    for (let i = 0; i < 12; i++) {
      if (await emailVisible()) break;
      await P().keyboard.press('PageDown');
      await P().waitForTimeout(120);
    }
    await P().getByText(/Gửi Email thông báo|Cấu hình gửi Email|Gửi Email/i).first().scrollIntoViewIfNeeded().catch(() => null);
    await P().waitForTimeout(500);
    let st = await S.emailSw();
    if (st === false) {
      await S.emailToggle();
      st = await S.emailSw(false);
      if (st !== true) {
        const lab = P().locator('.ant-form-item, .ant-row, label, div').filter({ hasText: /Gửi Email thông báo|Cấu hình gửi Email|Gửi Email/i }).locator('.ant-switch, [role=switch]').first();
        if (await lab.count()) { await lab.click({ force: true }).catch(() => null); await P().waitForTimeout(1500); }
        st = await S.emailSw(false);
      }
    }
    // Fallback: bật bằng API DOM nếu click Playwright không đổi aria-checked
    if (st !== true) {
      st = await P().evaluate(() => {
        const s = document.querySelector('[data-qa-email="1"]') || [...document.querySelectorAll('.ant-switch,[role=switch]')].find((x) => {
          let p = x; for (let i = 0; i < 6 && p.parentElement; i++) p = p.parentElement;
          return /Gửi\s*Email|Send\s*Email/i.test(p.innerText || '');
        });
        if (!s) return false;
        const on = s.getAttribute('aria-checked') === 'true' || s.classList.contains('ant-switch-checked');
        if (!on) s.click();
        return s.getAttribute('aria-checked') === 'true' || s.classList.contains('ant-switch-checked');
      }).catch(() => false);
      await P().waitForTimeout(1200);
      if (st !== true) st = await S.emailSw(false);
    }
    await P().locator('#emailSubject').first().scrollIntoViewIfNeeded().catch(() => null);
    return (await S.emailSw(false)) === true;
  };
  S.subj = () => P().locator('#emailSubject').first();
  S.rte = () => P().locator('#email-Content-id .e-content, #email-Content-id [contenteditable=true]').first();
  S.rteHtml = () => P().evaluate(() => { const e = document.querySelector('#email-Content-id .e-content, #email-Content-id [contenteditable=true]'); return e ? e.innerHTML : null; });
  S.rteText = () => P().evaluate(() => { const e = document.querySelector('#email-Content-id .e-content, #email-Content-id [contenteditable=true]'); return e ? e.innerText : null; });
  S.tb = (name) => P().locator(`#email-Content-id_toolbar_${name}`).first();
  S.sideOpen = async () => { await W.clickText(P(), /^\s*Chọn mẫu email\s*$/, 'button, a, span'); await P().waitForTimeout(2500); return W.visibleLast(P().locator('.ant-drawer-content, .ant-modal-container, .ant-modal-content').filter({ hasText: /mẫu email/i }).filter({ hasNotText: 'Cập nhật phiên họp' })); };

  S.finish = async () => { S.R.FP.hygiene = W.hygiene(S.R.results).join('; ') || 'SẠCH'; S.R.FP.finished=new Date().toISOString(); S.R.cleanups.push(...S.R.results.map(r=>r.cleanup).filter(Boolean)); S.R.write(); await S.browser.close(); console.log('Báo cáo:', S.R.OUT); };
  return S;
}

module.exports = { init, RUN, V_, INV_ };
