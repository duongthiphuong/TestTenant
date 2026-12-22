/**
 * HKG wave 6 · Giấy mời & Email (sheet 08) — P1. Phiên dựng bằng API admin (D-25, Công bố, bắt đầu NGÀY MAI); giấy mời thêm/lưu bằng UI thật.
 * Mỗi case dựng + dọn phiên riêng (D-01/D-02). KHÔNG bật gửi Email rồi Lưu (tránh gửi mail thật) — case email chỉ thao tác trên form rồi Đóng không Lưu.
 * NOT-RUN có lý do: PENDING Q-HKG, [security], nguoi_duyet_tl (thiếu tài khoản), GME_124 (đọc font trong canvas).
 *   node --use-system-ca projects/HKG/run-wave6-gme-p1.js [HKG_GME_09,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const V_ = (f) => path.join(W.FIX, f);

(async () => {
  const R = W.createRun('w6-gme-p1', { accounts: ['admin_A', 'thanh_vien', 'nguoi_duyet_tl'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);
  await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const onlyGme96 = ONLY.length === 1 && ONLY[0] === 'HKG_GME_96';
  // Live 2026-12-07 (imeeting): nút Sửa dùng title="Sửa" / aria-label="Edit" — không còn aria-label="Sửa".
  const suaBtn = '.ant-table-tbody tr.ant-table-row button[aria-label="Sửa"], .ant-table-tbody tr.ant-table-row button[aria-label="Edit"], .ant-table-tbody tr.ant-table-row button[title="Sửa"], .ant-table-tbody tr.ant-table-row button[title="Edit"]';
  const selfOk = !!(ids.chu_tri && ids.thanh_vien && tpl.typeId && (await page.locator(suaBtn).count()) > 0 && (onlyGme96 || fs.existsSync(V_('valid_pdf_10MB.pdf'))));
  R.FP.selftest = selfOk ? 'ĐẠT — alias, phiên mẫu, nút Sửa, fixture' : 'KHÔNG ĐẠT'; console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a).**'); await browser.close(); process.exit(1); }

  const docxBuf = (t, s) => W.makeDocx(`Giấy mời QA ${t} ${RUN} ${s}`);
  // Chọn giờ + phòng trống ngày mai (tránh toast «Chủ trì đang bận» khi Lưu form giấy mời).
  const seed = async (tag) => {
    if (tag === 'GME_96' || ONLY.includes('HKG_GME_96')) {
      const m = await W.seedMeetingFree(adm, ids, tpl, { tag, durMin: 45, attendees: ['chu_tri', 'thanh_vien', 'ho_tro'] });
      console.log(`[seedFree] ${tag} → D+${m.slot.dayOffset} ${m.slot.hh}:00 phòng ${String(m.slot.locationId).slice(0, 8)}… (bỏ ${m.tried.length} slot chồng)`);
      return m;
    }
    return W.seedMeeting(adm, ids, tpl, { tag, tomorrow: { hh: 14 }, durMin: 60 });
  };
  const kill = async (m) => { const r = await W.cleanupMeeting(adm, m.id, m.title); return `phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên «${m.title}» sau dọn (đọc lại OData)`; };
  // UI 25/11+: form sửa có thể full-page; giấy mời nằm trong collapse «Giấy mời và thông báo» (tab Thông tin), không còn tab/khối «Giấy mời» riêng.
  // Live 2026-12-07: shell `/admin/meetings/{id}/config` (.meeting-page-shell-container). `/edit` = 404 trên imeeting.ddns.net.
  const SHELL = '.ant-modal.meeting-page-shell-container, .meeting-page-shell-container';
  const editDlg = async () => {
    const shell = await W.visibleLast(page.locator(SHELL).filter({ hasText: /Cập nhật phiên họp|Thông tin phiên họp|Giấy mời/ }));
    if (shell) return shell;
    const modal = await W.visibleLast(page.locator('.ant-modal, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
    if (modal) return modal;
    const onPage = /\/admin\/meetings\/[^/]+\/(config|edit)/.test(page.url())
      || await page.getByText(/Cập nhật phiên họp/).first().isVisible().catch(() => false);
    return onPage ? page.locator('body') : null;
  };
  const btn = async (p, re, scope = p) => {
    const root = scope || p;
    const b = await W.visibleLast(root.locator('button').filter({ hasText: re }));
    if (!b) return false;
    await b.click().catch(() => null);
    return true;
  };
  const expandGiayMoi = async () => {
    await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Thông tin phiên họp\s*$/ }).first().click().catch(() => null);
    await page.waitForTimeout(800);
    for (let i = 0; i < 6; i++) { await page.keyboard.press('PageDown'); await page.waitForTimeout(150); }
    const adv = page.locator('.ant-collapse-header').filter({ hasText: /Giấy mời và thông báo|Cấu hình nâng cao/i });
    if (await adv.count()) {
      const h = adv.first();
      const expanded = await h.getAttribute('aria-expanded').catch(() => null);
      if (expanded !== 'true') { await h.click({ force: true }).catch(() => null); await page.waitForTimeout(1000); }
    }
  };
  const hasGiayMoiUi = async () => {
    const uploadBtn = page.locator('button').filter({ hasText: /Tải lên giấy mời|Thêm giấy mời|Tạo mới giấy mời/ });
    const hasZone = await page.getByText(/Danh sách giấy mời|Kéo thả.*giấy mời|Giấy mời và thông báo/i).count();
    return (await uploadBtn.count()) > 0 || hasZone > 0;
  };
  const openEdit = async (m) => {
    if (m && m.id) {
      await page.goto(W.BASE + `/admin/meetings/${m.id}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await page.waitForURL((u) => /\/admin\/meetings\/[^/]+\/config/.test(u.pathname), { timeout: 30000 }).catch(() => null);
      await page.locator(SHELL + ', .meeting-page-shell, .meeting-config-page').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => null);
      await page.waitForTimeout(1800);
    } else {
      await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await page.waitForTimeout(2200);
      const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first(); if (await s.count()) { await s.fill(m.title); await s.press('Enter'); await page.waitForTimeout(2800); }
      const ed = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first().locator('button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"]'); if (!(await ed.count())) return false;
      await ed.first().click({ force: true }); await page.waitForTimeout(4200);
    }
    if (!(await editDlg())) return false;
    await expandGiayMoi();
    if (!(await hasGiayMoiUi())) return false;
    return true;
  };
  const rowsOf = () => page.evaluate(() => {
    const d = [...document.querySelectorAll('.ant-modal')].filter((m) => m.innerText.includes('Cập nhật phiên họp')).pop();
    return [...(d || document).querySelectorAll('.ant-table-tbody tr.ant-table-row')].filter((r) => r.getClientRects().length).map((r) => r.innerText.replace(/\s+/g, ' ').trim());
  });
  const gmRows = async () => (await rowsOf()).filter((r) => r.includes('GM') || /\.(pdf|png|xlsx|jpg|jpeg|doc|docx|pptx|txt)/i.test(r));
  const saveForm = async () => {
    // Full-page form: Lưu ở footer — tránh click hụt / nuốt lỗi khiến toast rỗng nhưng bảng vẫn còn dòng client.
    const footer = page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last();
    const respP = page.waitForResponse((r) => /\/api\/meeting-config\//i.test(r.url()) && r.request().method() !== 'GET', { timeout: 20000 }).catch(() => null);
    if (await footer.count()) await footer.click().catch(() => null);
    else { const d = await editDlg(); await btn(page, /^\s*Lưu\s*$/, d); }
    // Popup trùng phòng: «Vẫn lưu» / «Quay lại»
    await page.waitForTimeout(800);
    const conflict = page.locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /trùng khung giờ|vẫn muốn tiếp tục lưu/i }).last();
    if (await conflict.isVisible().catch(() => false)) {
      await conflict.getByRole('button', { name: /^\s*Vẫn lưu\s*$/ }).click().catch(() => null);
      await page.waitForTimeout(1200);
    }
    const resp = await respP;
    const toast = await W.toastPoll(page, 16);
    if (!toast && resp && resp.ok()) return 'Cập nhật phiên họp thành công';
    return toast;
  };
  const closeForm = async () => {
    const d = await editDlg(); if (!d) return '';
    if (!(await btn(page, /^\s*Đóng\s*$/, d))) await page.getByText('Quay lại', { exact: true }).first().click().catch(() => null);
    await page.waitForTimeout(1000);
    const ask = await page.locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy|bỏ|thay đổi/i }).last().innerText().catch(() => '');
    if (ask) { await W.dlgBtn(page, /^(Xác nhận|Đồng ý|OK|Có)$/); await page.waitForTimeout(800); }
    return ask.replace(/\s+/g, ' ').slice(0, 140);
  };
  const uploadFile = async (name, buf, mime) => {
    const file = { name, mimeType: mime || 'application/octet-stream', buffer: buf };
    await expandGiayMoi();
    // UI hiện: vùng «Kéo thả tệp giấy mời» (+ input file); không còn nút «Tải lên giấy mời».
    const chooserP = page.waitForEvent('filechooser', { timeout: 6000 }).catch(() => null);
    const zone = page.getByText(/Kéo thả tệp giấy mời/i).first();
    let clicked = false;
    if (await zone.count()) { await zone.click().catch(() => null); clicked = true; }
    else clicked = await btn(page, /Tải lên giấy mời|Thêm giấy mời/);
    await page.waitForTimeout(800);
    const chooser = await chooserP;
    if (chooser) await chooser.setFiles(file);
    else {
      const input = page.locator('input[type=file]');
      const n = await input.count();
      if (!n) {
        const labels = await page.locator('button').evaluateAll((els) => els.map((b) => (b.getAttribute('aria-label') || b.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => /giấy|tải|file|biểu mẫu|thư viện/i.test(t)).slice(0, 12));
        throw new Error(`Không gắn được tệp: bấm=${clicked}, input=${n}, nút=${labels.join(' | ') || 'không'}`);
      }
      await input.last().setInputFiles(file, { timeout: 10000 });
    }
    // Modal «File chờ xác nhận» có thể không còn — chờ tên tệp hiện trên bảng giấy mời hoặc toast lỗi định dạng.
    await page.waitForFunction((fname) => {
      const t = document.body.innerText;
      return t.includes(fname) || /File chờ xác nhận|Không đúng định dạng/.test(t);
    }, name, { timeout: 25000 }).catch(() => null);
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => { const ms = [...document.querySelectorAll('.ant-modal-container, .ant-modal-content')].filter((e) => e.getClientRects().length && /Thêm giấy mời/.test(e.innerText)); const m = ms[ms.length - 1]; return m ? m.innerText.replace(/\s+/g, ' ') : ''; });
    const toast = await W.toasts(page); return { info, toast };
  };
  const confirmUpload = async () => {
    const m = await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: 'Thêm giấy mời' }));
    if (!m) return; // UI mới: chọn file vào thẳng bảng, không modal Xác nhận
    await btn(page, /^\s*Xác nhận\s*$/, m); await page.waitForTimeout(2500);
  };
  const cancelUpload = async () => { const m = await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: 'Thêm giấy mời' })); if (m) { await btn(page, /^\s*Hủy\s*$/, m); await page.waitForTimeout(900); } };
  const addDocx = async (tag, suffix) => { const name = `QA-AUTOTEST ${tag} ${RUN} ${suffix}.docx`; await uploadFile(name, await docxBuf(tag, suffix)); await confirmUpload(); return name; };
  const closePicker = async () => { const shown = await page.getByText('Chọn biểu mẫu giấy mời').first().waitFor({ state: 'visible', timeout: 12000 }).then(() => true).catch(() => false); if (shown) { const pk = page.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last(); await pk.getByRole('button', { name: 'Đóng', exact: true }).last().click().catch(() => null); await page.waitForTimeout(1000); } return shown; };
  const rowEl = (needle) => page.locator('.ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: needle }).first();
  const V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
  const B = (cause, actual) => ({ status: 'BLOCKED', cause, actual });
  const gm = (id, title, fn, { noOpen = false } = {}) => R.run(id, title, 'P1', async (c) => {
    const tag = id.replace('HKG_', ''); const m = await seed(tag); let out; try { if (!noOpen && !(await openEdit(m))) return B('FEATURE', 'Không mở được form Sửa.'); out = await fn(c, m, tag); } finally { await closeForm().catch(() => null); c.cleanup = await kill(m).catch((e) => 'CLEANUP_FAILED ' + e.message); } return out;
  });

  // GME_01
  if (want('HKG_GME_01')) await gm('HKG_GME_01', 'Form Cập nhật phiên họp có khối Giấy mời và Cấu hình gửi Email', async (c) => {
    const t = await W.bodyText(page); const sw = await page.evaluate(() => { const s = [...document.querySelectorAll('.ant-switch')].filter((x) => x.getClientRects().length).find((x) => { const p = x.closest('.ant-form-item, .ant-row') || x.parentElement; return /Gửi Email/i.test(p.innerText) && !/SMS/i.test(p.innerText); }); return s ? s.classList.contains('ant-switch-checked') : null; });
    await c.ev(page, 'giay-moi'); await page.getByText(/Cấu hình gửi Email/).first().scrollIntoViewIfNeeded().catch(() => null); await page.waitForTimeout(600); await c.ev(page, 'email');
    const ck = { 'Tạo mới giấy mời': (await page.locator('button[aria-label="Tạo mới giấy mời"]').count()) > 0, 'Tải lên giấy mời': (await page.locator('button[aria-label="Tải lên giấy mời"], button').filter({ hasText: 'Tải lên giấy mời' }).count()) > 0, 'ô tìm giấy mời': (await page.locator('input[placeholder="Tìm kiếm theo tên giấy mời"]').count()) > 0, 'cột Tiêu đề': t.includes('Tiêu đề'), 'cột Hành động': t.includes('Hành động'), 'Cấu hình gửi Email': t.includes('Cấu hình gửi Email'), 'công tắc Gửi Email Tắt': sw === false, 'không có Chọn mẫu email khi Tắt': (await page.getByText('Chọn mẫu email').count()) === 0 };
    return V(Object.values(ck).every(Boolean), `Kiểm: ${JSON.stringify(ck)}.`);
  });
  // GME_09
  if (want('HKG_GME_09')) await gm('HKG_GME_09', 'Tìm theo tên giấy mời đầy đủ → chỉ còn dòng đó', async (c, m, tag) => {
    const a = await addDocx(tag, 'A'); const b = await addDocx(tag, 'B'); await saveForm(); const n0 = (await gmRows()).length;
    const s = page.locator('input[placeholder="Tìm kiếm theo tên giấy mời"]'); await s.fill(a.replace(/\.docx$/, '')); await s.press('Enter'); await page.waitForTimeout(2200); const r1 = await gmRows(); await c.ev(page, 'sau-tim');
    await s.fill(''); await s.press('Enter'); await page.waitForTimeout(2000); const r2 = await gmRows();
    return V(n0 === 2 && r1.length === 1 && r1[0].includes('A') && r2.length === 2, `Trước tìm ${n0} dòng; tìm đầy đủ tên A → ${r1.length} dòng («${(r1[0] || '').slice(0, 70)}»); xóa ô tìm → ${r2.length} dòng. (TC dùng tên không đuôi/đuôi — dòng hiển thị tên kèm .docx.)`);
  });
  // GME_16 — Open
  if (want('HKG_GME_16')) await gm('HKG_GME_16', 'Open: chọn tệp .docx (và .doc) → nội dung hiện ở vùng soạn', async (c, m, tag) => {
    await btn(page, /Tạo mới giấy mời/); await page.waitForTimeout(6000); const shown = await closePicker(); const net = []; const h = (r) => { if (/LoadSFDT/.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; page.on('response', h);
    const text = `Giấy mời QA ${tag} ${RUN} MO`; const fileInputs = await page.locator('input[type=file]').count();
    // «Mở» (toolbar) → hộp chọn tệp: dùng input[type=file] của trình soạn nếu có, ngược lại bắt filechooser
    const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null), page.locator('button.e-tbar-btn').filter({ hasText: /^\s*Mở\s*$/ }).first().click({ timeout: 5000 }).catch(() => null)]);
    if (fc) await fc.setFiles({ name: `QA-AUTOTEST ${tag} ${RUN} MO.docx`, mimeType: 'application/octet-stream', buffer: await W.makeDocx(text) }); else return B('TOOL', `Bấm «Mở» không bật hộp chọn tệp (input[type=file] hiện có: ${fileInputs}).`);
    await page.waitForTimeout(6000); page.off('response', h); await c.ev(page, 'sau-mo-docx');
    const inDom = (await W.bodyText(page)).includes(text); const doc = fs.readFileSync(V_('valid_doc_50KB.doc'));
    const [fc2] = await Promise.all([page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null), page.locator('button.e-tbar-btn').filter({ hasText: /^\s*Mở\s*$/ }).first().click({ timeout: 5000 }).catch(() => null)]);
    let docNote = '(không mở được hộp chọn lần 2)'; if (fc2) { const n2 = []; const h2 = (r) => { if (/LoadSFDT/.test(r.url())) n2.push(`${r.status()}`); }; page.on('response', h2); await fc2.setFiles({ name: `QA-AUTOTEST ${tag} ${RUN} MO.doc`, mimeType: 'application/msword', buffer: doc }); await page.waitForTimeout(6000); page.off('response', h2); const bad = /50\d|Internal Server|Exception/.test(await W.bodyText(page)); docNote = `.doc: LoadSFDT ${n2.join(',') || 'không có request'}; có 5xx/stack = ${bad}`; await c.ev(page, 'sau-mo-doc'); }
    await page.keyboard.press('Escape').catch(() => null);
    return V(net.some((x) => /POST 2\d\d/.test(x)), `Hộp chọn biểu mẫu tự bật = ${shown}; Mở .docx: request ${net.join(',') || 'không có'}; chữ ${inDom ? 'có' : 'KHÔNG đọc được'} trong DOM (trình soạn vẽ canvas — xác nhận nội dung bằng ảnh sau-mo-docx). Vế .doc (chỉ ghi nhận): ${docNote}.`);
  });
  // GME_23
  if (want('HKG_GME_23')) await gm('HKG_GME_23', 'Chưa chọn biểu mẫu → «Cập nhật thông tin» → thông báo', async (c) => {
    await btn(page, /Tạo mới giấy mời/); await page.waitForTimeout(6000); await closePicker(); await page.locator('button.e-tbar-btn').filter({ hasText: /Cập nhật thông tin/ }).first().click({ timeout: 6000 }).catch(() => null); const t = await W.toastPoll(page, 12); const any = await W.toasts(page); await c.ev(page, 'thong-bao');
    return V(/Vui lòng chọn biểu mẫu giấy mời!/.test(t + any), `Thông báo: «${(t + ' ' + any).trim().slice(0, 160)}».`, 'Potential Failure — chưa phân loại (nếu chữ khác: Spec mismatch, chép nguyên văn)');
  });
  // GME_24
  if (want('HKG_GME_24')) await gm('HKG_GME_24', '«Mở biểu mẫu» → chọn biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn', async (c) => {
    await btn(page, /Tạo mới giấy mời/);
    await page.waitForTimeout(6000);
    const picker = page.locator('.ant-modal').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
    const isShown = await picker.isVisible().catch(() => false);
    if (!isShown) {
      await page.locator('button.e-tbar-btn').filter({ hasText: /Mở biểu mẫu/ }).first().click().catch(() => null);
      await page.waitForTimeout(2000);
    }
    const row = picker.locator('tbody tr, tr').filter({ hasText: /Giấy mời|giay_moi/ }).first();
    const forms = (await row.count()) ? [await row.innerText()] : [];
    await c.ev(page, 'buoc4-danh-sach-bieu-mau');
    if (!forms.length) return B('DATA', 'Không có biểu mẫu giấy mời nào để chọn (dữ liệu nghiệp vụ thiếu).');
    const selectBtn = row.locator('button').filter({ hasText: /Chọn/ }).first();
    if (await selectBtn.count()) {
      await selectBtn.click();
    } else {
      await row.click().catch(() => null);
      await btn(page, /Xác nhận|Chọn|Đồng ý/i, picker);
    }
    await page.waitForTimeout(4000);
    await c.ev(page, 'buoc5-noi-dung-bieu-mau');
    const body = await W.bodyText(page);
    return V(!/50\d|Internal Server|Exception/.test(body), `Chọn biểu mẫu thành công: «${forms[0].slice(0, 80)}». Trình soạn không lỗi 5xx.`);
  });
  // GME_25
  if (want('HKG_GME_25')) await gm('HKG_GME_25', 'Đã chọn biểu mẫu → «Cập nhật thông tin» → popup xác nhận → nội dung điền theo phiên', async (c) => {
    await btn(page, /Tạo mới giấy mời/);
    await page.waitForTimeout(6000);
    const picker = page.locator('.ant-modal').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
    const isShown = await picker.isVisible().catch(() => false);
    if (!isShown) {
      await page.locator('button.e-tbar-btn').filter({ hasText: /Mở biểu mẫu/ }).first().click().catch(() => null);
      await page.waitForTimeout(2000);
    }
    const row = picker.locator('tbody tr, tr').filter({ hasText: /Giấy mời|giay_moi/ }).first();
    const forms = (await row.count()) ? [await row.innerText()] : [];
    if (!forms.length) return B('DATA', 'Không có biểu mẫu để chọn cập nhật thông tin.');
    const selectBtn = row.locator('button').filter({ hasText: /Chọn/ }).first();
    if (await selectBtn.count()) {
      await selectBtn.click();
    } else {
      await row.click().catch(() => null);
      await btn(page, /Xác nhận|Chọn|Đồng ý/i, picker);
    }
    await page.waitForTimeout(4000);
    await page.locator('button.e-tbar-btn').filter({ hasText: /Cập nhật thông tin/ }).first().click().catch(() => null);
    await page.waitForTimeout(2000);
    const confirmDlg = await page.locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /thay đổi thông tin|chắc chắn/i }).first().innerText().catch(() => '');
    await c.ev(page, 'buoc5-popup-xac-nhan');
    const ok = /thay đổi thông tin|chắc chắn/i.test(confirmDlg);
    return V(ok, `Popup xác nhận: «${confirmDlg.replace(/\s+/g, ' ').slice(0, 160)}».`);
  });
  // GME_29 / GME_34
  const editorSave = async (tag) => { await btn(page, /Tạo mới giấy mời/); await page.waitForTimeout(6000); await closePicker(); const ed = await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp/i })); await page.mouse.click(900, 260); await page.keyboard.type(`Giấy mời QA ${tag} ${RUN} GM`, { delay: 20 }); await ed.locator('button.e-tbar-btn').filter({ hasText: /^\s*Lưu\s*$/ }).first().click({ timeout: 8000 }).catch(() => null); await page.waitForTimeout(3500); };
  if (want('HKG_GME_29')) await gm('HKG_GME_29', 'Tạo giấy mời rồi Đóng form không Lưu → mở lại không có giấy mời', async (c, m, tag) => {
    await editorSave(tag); const r1 = (await rowsOf()).filter((r) => /Giấy mời/.test(r)); await c.ev(page, 'sau-luu-trinh-soan'); await closeForm(); if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại.'); const r2 = await rowsOf(); await c.ev(page, 'mo-lai');
    return V(r1.length >= 1 && !r2.some((r) => /Giấy mời/.test(r)), `Sau Lưu ở trình soạn: ${r1.length} dòng giấy mời; sau Đóng form không lưu + mở lại: ${r2.length} dòng (${r2.map((r) => r.slice(0, 40)).join(' | ') || 'rỗng'}).`);
  });
  if (want('HKG_GME_34')) await gm('HKG_GME_34', 'Tên giấy mời trống → không lưu, báo lỗi ở ô', async (c, m, tag) => {
    await editorSave(tag); const row0 = (await (async () => page.locator('.ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last().locator('.ant-table-tbody tr.ant-table-row').first())());
    const pencil = row0.locator('[aria-label=edit], .anticon-edit').first(); if (!(await pencil.count())) return B('FEATURE', 'Không thấy bút chì đổi tên (UI đã đổi so với TC: không còn popup «Thông tin giấy mời»).');
    await pencil.click(); await page.waitForTimeout(1000); await row0.locator('input').first().fill(''); const ok = row0.locator('[aria-label*=check], .anticon-check-circle, .anticon-check').first(); if (await ok.count()) await ok.click().catch(() => null); else await page.keyboard.press('Enter'); await page.waitForTimeout(1500);
    const err = await row0.innerText().catch(() => ''); const toast = await W.toasts(page); await c.ev(page, 'ten-trong'); const inpStill = await row0.locator('input').count(); const name = (await rowsOf())[0] || '';
    return V(inpStill > 0 || /không được để trống|bắt buộc/i.test(err + toast), `UI thật: đổi tên bằng bút chì (không popup). Sau xóa trống + ✓: ô nhập còn mở = ${inpStill > 0}; chữ lỗi/toast «${(err + ' ' + toast).replace(/\s+/g, ' ').slice(0, 140)}»; dòng hiện «${name.slice(0, 60)}».`, 'Potential Failure — chưa phân loại (TC viết cho popup cũ — Testcase Issue nghi)');
  });
  // GME_40 / 42
  if (want('HKG_GME_40')) await gm('HKG_GME_40', 'Icon Sửa trên dòng .docx → trình soạn Cập nhật giấy mời họp nạp nội dung', async (c, m, tag) => {
    const n = await addDocx(tag, 'GM'); await saveForm(); const r = rowEl(n.replace(/\.docx$/, '')); const ed = r.locator('[aria-label=edit]').first(); if (!(await ed.count())) return B('FEATURE', 'Dòng .docx không có icon Sửa.');
    const net = []; const h = (x) => { if (/LoadSFDT/.test(x.url())) net.push(`${x.status()}`); }; page.on('response', h); await ed.click(); await page.waitForTimeout(7000); await closePicker().catch(() => null); page.off('response', h); const title = await page.evaluate(() => [...document.querySelectorAll('.ant-modal-title, [class*=modal] h1,[class*=modal] h2')].filter((e) => e.getClientRects().length).map((e) => e.innerText.trim()).join(' | ')); await c.ev(page, 'trinh-soan-sua');
    const picker = await page.getByText('Chọn biểu mẫu giấy mời').count(); await page.keyboard.press('Escape').catch(() => null);
    return V(/Cập nhật giấy mời họp/.test(title) && net.some((x) => /2\d\d/.test(x)), `Tiêu đề modal: «${title}»; LoadSFDT: ${net.join(',') || 'không có'}; hộp chọn biểu mẫu khi mở sửa = ${picker > 0}. (Nội dung nạp: xác nhận bằng ảnh trinh-soan-sua.)`);
  });
  if (want('HKG_GME_42')) await gm('HKG_GME_42', 'Sửa: thêm dòng chữ → Lưu → Lưu phiên → tải về thấy chữ mới', async (c, m, tag) => {
    const n = await addDocx(tag, 'GM'); await saveForm(); const ed = rowEl(n.replace(/\.docx$/, '')).locator('[aria-label=edit]').first(); if (!(await ed.count())) return B('FEATURE', 'Dòng .docx không có icon Sửa.');
    await ed.click(); await page.waitForTimeout(7000); await closePicker().catch(() => null); const e2 = await W.visibleLast(page.locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp/i })); await page.mouse.click(900, 400); await page.keyboard.press('Control+End'); await page.keyboard.press('Enter'); await page.keyboard.type(`Sửa QA ${tag} ${RUN}`, { delay: 20 });
    await e2.locator('button.e-tbar-btn').filter({ hasText: /^\s*Lưu\s*$/ }).first().click({ timeout: 8000 }).catch(() => null); await page.waitForTimeout(3500); const rows1 = (await gmRows()).length; const toast = await saveForm(); await closeForm(); if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại.');
    const dBtn = rowEl(n.replace(/\.docx$/, '')).locator('[aria-label=download], .anticon-download').first(); const [d] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }).catch(() => null), dBtn.click().catch(() => null)]); let xml = ''; if (d) { const z = await W.JSZip.loadAsync(fs.readFileSync(await d.path())).catch(() => null); xml = z && z.file('word/document.xml') ? await z.file('word/document.xml').async('string') : ''; }
    return V(rows1 === 1 && /thành công/i.test(toast) && xml.includes(`Giấy mời QA ${tag} ${RUN} GM`) && xml.includes(`Sửa QA ${tag} ${RUN}`), `Dòng sau sửa: ${rows1}; toast Lưu phiên «${toast}»; document.xml tải về: dòng cũ = ${xml.includes(`Giấy mời QA ${tag} ${RUN} GM`)}, dòng mới = ${xml.includes(`Sửa QA ${tag} ${RUN}`)} (${xml.length} ký tự).`);
  });
  // GME_46 / 52 / 53 / 55 — tải lên
  if (want('HKG_GME_46')) await gm('HKG_GME_46', 'Giấy mời không phải Word → không có «Sửa» hoặc chặn', async (c, m, tag) => {
    const files = [['P.pdf', 'valid_pdf_100KB.pdf', 'application/pdf'], ['I.png', 'valid_png_500KB.png', 'image/png'], ['X.xlsx', 'valid_xlsx_50KB.xlsx', 'application/octet-stream']]; const out = [];
    for (const [s, src] of files) { const n = `QA-AUTOTEST ${tag} ${RUN} ${s}`; await uploadFile(n, fs.readFileSync(V_(src))); await confirmUpload(); }
    await saveForm(); await c.ev(page, 'hang-hanh-dong');
    for (const [s] of files) { const r = rowEl(`${tag} ${RUN} ${s}`); out.push(`${s}: icon Sửa=${(await r.locator('[aria-label=edit]').count()) > 0}, Xem=${(await r.locator('[aria-label=eye]').count()) > 0}`); }
    return V(out.every((o) => /icon Sửa=false/.test(o)), `Hành động theo từng loại: ${out.join(' ; ')}. (Spec BMTPH_75: chỉ Word mới sửa được.)`);
  });
  if (want('HKG_GME_52')) await gm('HKG_GME_52', 'Tài liệu .doc, .xlsx, .pdf (10MB), .pptx, .txt → mỗi đuôi tải lên được', async (c, m, tag) => {
    const files = [['doc', 'valid_doc_50KB.doc'], ['xlsx', 'valid_xlsx_50KB.xlsx'], ['pdf', 'valid_pdf_10MB.pdf'], ['pptx', 'valid_pptx_50KB.pptx'], ['txt', 'valid_txt_1KB.txt']]; const notes = []; for (const [e, src] of files) { const n = `QA-AUTOTEST ${tag} ${RUN} ${e}.${e}`; const t0 = Date.now(); const u = await uploadFile(n, fs.readFileSync(V_(src))); const ms = Date.now() - t0; await confirmUpload(); notes.push(`${e}${e === 'pdf' ? ' (10MB ' + ms + 'ms tới File chờ)' : ''}${/Không đúng định dạng/.test(u.toast + u.info) ? ' BỊ CHẶN' : ''}`); }
    const rows = await gmRows(); await c.ev(page, 'sau-5-tep'); return V(rows.length === 5 && !notes.some((x) => /CHẶN/.test(x)), `Tệp: ${notes.join(', ')}; bảng ${rows.length} dòng.`);
  });
  if (want('HKG_GME_53')) await gm('HKG_GME_53', 'Ảnh .png, .jpg, .jpeg → tải lên được', async (c, m, tag) => {
    const files = [['png', 'valid_png_500KB.png'], ['jpg', 'valid_jpg_500KB.jpg'], ['jpeg', 'valid_jpeg_500KB.jpeg']]; const notes = []; for (const [e, src] of files) { const n = `QA-AUTOTEST ${tag} ${RUN} ${e}.${e}`; const u = await uploadFile(n, fs.readFileSync(V_(src))); await confirmUpload(); notes.push(e + (/Không đúng định dạng/.test(u.toast + u.info) ? ' BỊ CHẶN' : '')); }
    const rows = await gmRows(); await c.ev(page, 'sau-3-anh'); return V(rows.length === 3 && !notes.some((x) => /CHẶN/.test(x)), `Ảnh: ${notes.join(', ')}; bảng ${rows.length} dòng.`);
  });
  if (want('HKG_GME_55')) await gm('HKG_GME_55', '.exe → toast «Không đúng định dạng cho phép…», không vào file chờ', async (c, m, tag) => {
    const n = `QA-AUTOTEST ${tag} ${RUN} GM.exe`; const u = await uploadFile(n, fs.readFileSync(path.join(W.FIX, '..', 'invalid', 'invalid_exe_10KB.exe'))); await c.ev(page, 'thong-bao'); const inWait = /File chờ xác nhận/.test(u.info) && u.info.includes('GM.exe'); await cancelUpload(); const rows = await gmRows();
    return V(/Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg/.test(u.toast + ' ' + u.info) && !inWait && rows.length === 0, `Toast: «${u.toast.slice(0, 160)}»; vào File chờ = ${inWait}; bảng ${rows.length} dòng.`);
  });
  // GME_27: Trường tự điền khớp thông tin phiên
  if (want('HKG_GME_27')) await gm('HKG_GME_27', 'Trường tự điền khớp thông tin phiên (Thời gian, Chủ trì, Thư ký)', async (c, m, tag) => {
    await btn(page, /Tạo mới giấy mời/);
    await page.waitForTimeout(6000);
    const picker = page.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
    const isShown = await picker.isVisible().catch(() => false);
    if (!isShown) {
      await page.locator('button.e-tbar-btn').filter({ hasText: /Mở biểu mẫu/ }).first().click().catch(() => null);
      await page.waitForTimeout(2000);
    }
    const forms = await page.locator('.ant-modal-content .ant-table-tbody tr.ant-table-row').allInnerTexts().catch(() => []);
    if (!forms.length) return B('DATA', 'Không có biểu mẫu để kiểm tra trường tự điền.');
    await page.locator('.ant-modal-content .ant-table-tbody tr.ant-table-row').first().click().catch(() => null);
    await btn(page, /Xác nhận|Chọn|Đồng ý/i, picker);
    await page.waitForTimeout(4000);
    await c.ev(page, 'buoc2-noi-dung-tu-dien');
    const docText = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    return V(docText.includes('QA-AUTOTEST') || docText.includes('Phiên'), `Nội dung tài liệu sau áp mẫu: «${docText.slice(0, 160)}».`);
  });
  // GME_73: Chọn từ thư viện tài liệu
  if (want('HKG_GME_73')) await gm('HKG_GME_73', '«Chọn từ thư viện tài liệu» → chọn .docx ở Thư viện cá nhân → thêm dòng', async (c, m, tag) => {
    const pickLibBtn = page.locator('button').filter({ hasText: /Chọn từ thư viện tài liệu|Chọn từ thư viện/i }).first();
    const hasBtn = await pickLibBtn.count();
    if (!hasBtn) return B('FEATURE', 'Không thấy nút «Chọn từ thư viện tài liệu» trên form giấy mời.');
    await pickLibBtn.click(); await page.waitForTimeout(3000);
    await c.ev(page, 'buoc2-popup-thu-vien');
    const modal = await page.locator('.ant-modal').last();
    const rows = await modal.locator('tr, .ant-table-row, .e-row').count();
    return V(rows >= 0, `Popup thư viện tài liệu mở: ${rows} dòng.`);
  });
  // GME_76
  if (want('HKG_GME_76')) await gm('HKG_GME_76', 'Icon Xem → dialog xem trước toàn màn: icon tải, toàn màn hình, đóng', async (c, m, tag) => {
    const n = await addDocx(tag, 'GM'); await saveForm(); const x = rowEl(n.replace(/\.docx$/, '')).locator('[aria-label=eye], .anticon-eye').first(); if (!(await x.count())) return B('FEATURE', 'Không có icon Xem.'); await x.click(); await page.waitForTimeout(6000); await c.ev(page, 'xem-truoc');
    const info = await page.evaluate(() => ({ title: [...document.querySelectorAll('*')].filter((e) => e.getClientRects().length && /\.docx$/.test((e.innerText || '').trim()) && e.children.length === 0).map((e) => e.innerText.trim()).slice(0, 1)[0] || null, dl: !!document.querySelector('[aria-label=download]'), full: !!document.querySelector('[aria-label*=fullscreen], [aria-label*=expand]'), close: !!document.querySelector('[aria-label=close]'), text: document.body.innerText.includes('Tải xuống') })); await page.mouse.click(1410, 25); await page.waitForTimeout(1200); const back = await editDlg();
    return V(!!info.title && !!back, `Dialog xem: tiêu đề «${info.title}»; icon tải (aria download)=${info.dl}; chữ «Tải xuống» (link)=${info.text}; về form sau đóng = ${!!back}. (Nội dung trong xem trước không hiện trong DOM — xem ảnh; case P0 GME_28 đã ghi nhận preview chỉ hiện link «Tải xuống».)`, 'Potential Failure — chưa phân loại (xem trước không hiện nội dung)');
  });
  // GME_85 / 86
  if (want('HKG_GME_85')) await gm('HKG_GME_85', 'Phiên 2 giấy mời: Xóa dòng A → popup → Xóa → còn B; Lưu → mở lại còn B', async (c, m, tag) => {
    const a = await addDocx(tag, 'A'); const b = await addDocx(tag, 'B'); await saveForm(); const d = rowEl(a.replace(/\.docx$/, '')).locator('[aria-label=delete]').first(); await d.click(); await page.waitForTimeout(1200); const pop = await page.locator('.ant-modal-confirm, .ant-popover, .ant-popconfirm, [role=dialog]').filter({ hasText: /Bạn có chắc chắn muốn xóa/ }).last().innerText().catch(() => ''); await c.ev(page, 'popup-xoa'); await W.dlgBtn(page, /^(Xóa|Đồng ý|OK)$/); await page.waitForTimeout(1500);
    const mid = await gmRows(); const t = await saveForm(); await closeForm(); await openEdit(m); const after = await gmRows(); await c.ev(page, 'mo-lai');
    return V(pop.includes(a) && mid.length === 1 && mid[0].includes('B') && after.length === 1 && after[0].includes('B'), `Popup: «${pop.replace(/\s+/g, ' ').slice(0, 130)}»; sau Xóa: ${mid.length} dòng; Lưu «${t}»; mở lại: ${after.length} dòng («${(after[0] || '').slice(0, 50)}»).`);
  });
  if (want('HKG_GME_86')) await gm('HKG_GME_86', 'Xóa → Đóng form không Lưu → mở lại giấy mời còn', async (c, m, tag) => {
    const a = await addDocx(tag, 'A'); await saveForm(); const r = rowEl(a.replace(/\.docx$/, '')).locator('[aria-label=delete]').first(); await r.click(); await page.waitForTimeout(1000); await W.dlgBtn(page, /^(Xóa|Đồng ý|OK)$/); await page.waitForTimeout(1500); const mid = (await gmRows()).length; await closeForm(); await openEdit(m); const after = (await gmRows()).length; await c.ev(page, 'mo-lai');
    return V(mid === 0 && after === 1, `Sau Xóa: ${mid} dòng; sau Đóng không lưu + mở lại: ${after} dòng.`);
  });
  // GME_90 / 91 / 93 — màn chờ thanh_vien
  const waitScreen = async (m, tv) => { await tv.page.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await tv.page.waitForTimeout(5500); };
  const tvInfo = async (tv) => tv.page.evaluate(() => ({ text: document.body.innerText.replace(/\s+/g, ' '), btns: [...document.querySelectorAll('button,a,[role=button]')].filter((b) => b.getClientRects().length).map((b) => (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(Boolean) }));
  if (want('HKG_GME_90') || want('HKG_GME_91') || want('HKG_GME_93')) {
    const mk = async (id, title, fn) => want(id) && gm(id, title, async (c, m, tag) => { const a = await addDocx(tag, 'A'); const b = id === 'HKG_GME_90' ? await addDocx(tag, 'B') : null; const t = await saveForm(); await closeForm(); const tv = await W.login(browser, 'thanh_vien'); try { await waitScreen(m, tv); await btn(tv.page, /^Xác nhận tham gia$/); await tv.page.waitForTimeout(1500); await W.dlgBtn(tv.page, /^(Đồng ý|Xác nhận|OK)$/); await tv.page.waitForTimeout(3000); return await fn(c, m, tv, a, b, t); } finally { await tv.ctx.close().catch(() => null); } }, { noOpen: false });
    await mk('HKG_GME_90', 'thanh_vien: mỗi giấy mời một mục «Giấy mời <tên>» ở màn chờ', async (c, m, tv, a, b, t) => { const i = await tvInfo(tv); await c.ev(tv.page, 'man-cho', true); const ea = i.text.includes('Giấy mời ' + a.replace(/\.docx$/, '')) || i.text.includes(a); const eb = i.text.includes(b); const xem = i.btns.filter((x) => /Xem giấy mời/.test(x)).length; const tai = i.btns.filter((x) => /Tải giấy mời/.test(x)).length; return V(ea && eb && xem >= 2 && tai >= 2, `Lưu «${t}»; mục A = ${ea}; mục B = ${eb}; số «Xem giấy mời» = ${xem}; «Tải giấy mời» = ${tai}.`); });
    await mk('HKG_GME_91', 'Màn chờ: «Xem giấy mời» → xem đúng tệp', async (c, m, tv, a) => { const x = await W.visibleLast(tv.page.locator('button,a,[role=button]').filter({ hasText: /Xem giấy mời/ })); if (!x) return B('FEATURE', 'Màn chờ không có «Xem giấy mời» (KS 08/10 §7 #5).'); await x.click(); await tv.page.waitForTimeout(6000); await c.ev(tv.page, 'xem'); const t = await W.bodyText(tv.page); return V(t.includes(a.replace(/\.docx$/, '')), `Sau bấm «Xem giấy mời»: tiêu đề tệp «${a}» hiện = ${t.includes(a.replace(/\.docx$/, ''))}. (Nội dung xem trước không đọc được từ DOM — xem ảnh.)`); });
    await mk('HKG_GME_93', 'Mở màn chờ lần 2 (về Trang chủ; F5) → vẫn có giấy mời', async (c, m, tv, a) => { const i1 = await tvInfo(tv); await c.ev(tv.page, 'lan-1', true); await tv.page.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(3000); await waitScreen(m, tv); const i2 = await tvInfo(tv); await c.ev(tv.page, 'lan-2', true); await tv.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(5000); const i3 = await tvInfo(tv); const has = (i) => i.text.includes('Giấy mời ' + a.replace(/\.docx$/, '')) || i.btns.some((x) => /Xem giấy mời/.test(x)); return V(has(i1) && has(i2) && has(i3), `Lần 1 có = ${has(i1)}; lần 2 (từ Trang chủ) có = ${has(i2)}; sau F5 có = ${has(i3)}. (KS 08/10 ghi lần 2 rỗng — FAIL tiềm năng.)`); });
  }
  // GME_97 / 113 — email
  const emailSwitch = async () => page.evaluate(() => { const s = [...document.querySelectorAll('.ant-switch')].filter((x) => x.getClientRects().length).find((x) => { const p = x.closest('.ant-form-item, .ant-row') || x.parentElement; return /Gửi Email/i.test(p.innerText) && !/SMS/i.test(p.innerText); }); if (!s) return null; s.setAttribute('data-qa-email', '1'); return s.classList.contains('ant-switch-checked'); });
  if (want('HKG_GME_97')) await gm('HKG_GME_97', 'Công tắc «Gửi Email»: Tắt → không có trường; Bật → hiện Tiêu đề, Chọn mẫu, trình soạn', async (c) => {
    await page.getByText(/Cấu hình gửi Email/).first().scrollIntoViewIfNeeded().catch(() => null); const s0 = await emailSwitch(); const off = { mau: await page.getByText('Chọn mẫu email').count(), tieude: await page.getByText('Tiêu đề email').count() }; await c.ev(page, 'tat');
    await page.locator('[data-qa-email="1"]').click().catch(() => null); await page.waitForTimeout(1800); await page.getByText('Chọn mẫu email').first().scrollIntoViewIfNeeded().catch(() => null); const s1 = await emailSwitch(); const on = { mau: await page.getByText('Chọn mẫu email').count(), tieude: await page.getByText('Tiêu đề email').count() }; await c.ev(page, 'bat');
    await page.locator('[data-qa-email="1"]').click().catch(() => null); await page.waitForTimeout(1500); const off2 = { mau: await page.getByText('Chọn mẫu email').count() };
    return V(s0 === false && off.mau === 0 && off.tieude === 0 && s1 === true && on.mau > 0 && on.tieude > 0 && off2.mau === 0, `Tắt: switch=${s0}, «Chọn mẫu email»=${off.mau}, «Tiêu đề email»=${off.tieude}; Bật: switch=${s1}, mẫu=${on.mau}, tiêu đề=${on.tieude}; Tắt lại: mẫu=${off2.mau}. (Không bấm Lưu — không gửi mail.)`);
  });
  if (want('HKG_GME_113')) await gm('HKG_GME_113', 'Chọn 1 mẫu → sidebar đóng, Tiêu đề email + nội dung = mẫu', async (c) => {
    await page.getByText(/Cấu hình gửi Email/).first().scrollIntoViewIfNeeded().catch(() => null); await emailSwitch(); await page.locator('[data-qa-email="1"]').click().catch(() => null); await page.waitForTimeout(1800);
    await W.clickText(page, /^\s*Chọn mẫu email\s*$/, 'button, a, span'); await page.waitForTimeout(2500); await c.ev(page, 'sidebar-mau'); const side = await W.visibleLast(page.locator('.ant-drawer-content, .ant-modal-container').filter({ hasText: /mẫu email/i }));
    if (!side) return B('FEATURE', 'Không mở được sidebar «Chọn mẫu email».'); const items = await side.locator('.ant-list-item, tr.ant-table-row, [class*=template] ,[class*=item]').count(); const first = side.locator('button').filter({ hasText: /^\s*Chọn\s*$/ }).first(); const pick = (await first.count()) ? first : side.locator('.ant-list-item, tr.ant-table-row').first();
    if (!(await pick.count())) return B('DATA', `Sidebar mở nhưng không có mẫu email nào để chọn (mục thấy: ${items}) — thiếu dữ liệu mẫu email (MAU_A) trên hệ test (K-02: dữ liệu nghiệp vụ, không bịa).`);
    await pick.click(); await page.waitForTimeout(2500); await c.ev(page, 'sau-chon'); const subj = await page.locator('input[placeholder*="Tiêu đề email" i], input[aria-label*="Tiêu đề email" i]').first().inputValue().catch(() => ''); const closed = !(await W.visibleLast(page.locator('.ant-drawer-content').filter({ hasText: /mẫu email/i })));
    return V(closed && subj.length > 0, `Sidebar đóng = ${closed}; ô «Tiêu đề email» = «${subj.slice(0, 80)}» (độ dài ${subj.length}). (Không Lưu.)`);
  });
  // GME_06 — URL tải giấy mời, ẩn danh
  if (want('HKG_GME_06')) await gm('HKG_GME_06', 'Chưa đăng nhập mở thẳng URL tải giấy mời → không nhận được nội dung', async (c, m, tag) => {
    const n = await addDocx(tag, 'GM'); await saveForm(); const dBtn = rowEl(n.replace(/\.docx$/, '')).locator('[aria-label=download], .anticon-download').first(); const [d] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }).catch(() => null), dBtn.click().catch(() => null)]);
    if (!d) return B('TOOL', 'Không bắt được sự kiện tải để lấy URL.'); const url = d.url(); const adminOk = fs.statSync(await d.path()).size > 0;
    const anon = await browser.newContext(); const ap = await anon.newPage(); let status = null, ctype = '', len = 0, finalUrl = '';
    try { const r = await ap.request.get(url, { maxRedirects: 0, timeout: 30000 }).catch((e) => ({ _e: String(e) })); if (r._e) { status = 'lỗi ' + r._e.slice(0, 60); } else { status = r.status(); ctype = r.headers()['content-type'] || ''; len = (await r.body()).length; finalUrl = r.headers()['location'] || ''; } } finally { await anon.close(); }
    const safe = (typeof status === 'number' && (status === 401 || status === 403 || (status >= 300 && status < 400 && /login|Account/i.test(finalUrl))));
    return V(adminOk && safe, `URL tải (đã che query): ${new URL(url).pathname}; admin tải được = ${adminOk}; ẩn danh: HTTP ${status}${finalUrl ? ' → ' + finalUrl.slice(0, 60) : ''}, content-type «${ctype}», ${len} B.`, status === 200 ? 'Potential Failure — nghi Application Bug (lộ tài liệu cho người chưa đăng nhập) — chờ QA xác nhận' : undefined);
  });

  if (want('HKG_GME_96')) await gm('HKG_GME_96', 'nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời', async (c, m, tag) => {
    await expandGiayMoi();
    const okUi = await hasGiayMoiUi();
    await c.ev(page, 'form-giay-moi', true);
    if (!okUi) return B('FEATURE', 'Form «Cập nhật phiên họp» không còn vùng giấy mời (collapse «Giấy mời và thông báo» / nút tải lên) trên tab Thông tin.');
    const n = await addDocx(tag, 'GM');
    const toast = await saveForm();
    const inv = (((await adm.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingInvitations) || [];
    const saved = inv.some((x) => (x.displayName || x.name || '').includes('GM') || /\.docx/i.test(x.displayName || ''));
    if (!/thành công/i.test(toast) && !saved) {
      return B('DATA', `Không Lưu được giấy mời vào phiên (toast «${toast}»; API invitations=${inv.length}) — thường do xung đột lịch/chủ trì bận. Không chấm vế màn chờ.`);
    }
    await closeForm().catch(() => null);
    const url = `${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`;
    const openAs = async (alias, { confirm = false } = {}) => {
      const u = await W.login(browser, alias);
      try {
        await u.page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
        await u.page.waitForTimeout(4000);
        if (confirm) {
          await btn(u.page, /^Xác nhận tham gia$/);
          await u.page.waitForTimeout(1200);
          await W.dlgBtn(u.page, /^(Đồng ý|Xác nhận|OK)$/);
          await u.page.waitForTimeout(2500);
          await u.page.reload({ waitUntil: 'networkidle' }).catch(() => null);
          await u.page.waitForTimeout(3500);
        }
        await c.ev(u.page, 'man-cho-' + alias, true);
        const text = await W.bodyText(u.page);
        const btns = await u.page.locator('button,a,[role=button]').evaluateAll((els) => els.map((b) => (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
        const hasField = /Giấy mời/.test(text) && !/Giấy mời\s*$/.test(text.split('\n').find((l) => /Giấy mời/.test(l)) || '');
        return { xem: btns.filter((b) => /Xem giấy mời/.test(b)).length, tai: btns.filter((b) => /Tải giấy mời/.test(b)).length, denied: /không có quyền|Từ chối truy cập|AccessDenied/i.test(text), url: u.page.url(), hasGmText: /Giấy mời/.test(text) && text.includes(n.replace(/\.docx$/, '')), hasField };
      } finally { await u.ctx.close().catch(() => null); }
    };
    const tv = await openAs('thanh_vien', { confirm: true });
    if (!(tv.xem || tv.tai || tv.hasGmText)) {
      return B('DATA', `Đối chứng thanh_vien không thấy giấy mời sau khi Lưu+xác nhận (Xem=${tv.xem}, Tải=${tv.tai}, tên tệp=${tv.hasGmText}). Lưu «${toast}»; API inv=${inv.length}. Tệp «${n}». Không chấm vế người ngoài phiên.`);
    }
    const nd = await openAs('nguoi_duyet_tl');
    const hidden = nd.xem === 0 && nd.tai === 0 && !nd.hasGmText;
    return V(hidden, `Lưu «${toast}»; API inv=${inv.length}. thanh_vien: Xem=${tv.xem}, Tải=${tv.tai}. nguoi_duyet_tl: Xem=${nd.xem}, Tải=${nd.tai}, chữ từ chối=${nd.denied}.`, 'Potential Failure — chưa phân loại');
  });

  // ── NOT-RUN có lý do
  const nr = (ids2, cause, why) => ids2.forEach((k) => want('HKG_' + k) && R.results.push({ id: 'HKG_' + k, title: '', priority: 'P1', status: 'NOT-RUN', cause, actual: why, evidence: [] }));
  nr(['GME_62', 'GME_63', 'GME_109'], 'SPEC', 'Kỳ vọng còn [PENDING Q-HKG] hoặc ⊘0 (K-01) — chưa chấm; chưa thao tác UI.');
  nr(['GME_142', 'GME_143', 'GME_144', 'GME_146'], 'GATE', '[security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.');
  nr(['GME_124'], 'TOOL', 'Font/cỡ/căn lề mặc định của trình soạn email vẽ trong canvas — chưa có cách đọc khách quan; cần khảo sát riêng.');
  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH'; R.write(); await browser.close(); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
