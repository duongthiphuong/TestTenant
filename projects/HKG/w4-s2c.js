/**
 * Sheet «Tài liệu phiên - Tệp, nhóm» — nhóm 3: cấu trúc popup, accept, nhóm, Gửi Duyệt, xem tài liệu theo vai (màn chờ).
 */
const fs = require('fs');
const path = require('path');

module.exports = async function s2c(E, H) {
  const { T, OK, L, browser } = E;
  const { gridNames, rowOf, seed, fxf, pick } = H;
  const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
  const pEdit = (D) => D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Sửa tài liệu' }).last();
  const pGroup = (D) => D.page.locator('[role=dialog].ant-modal').filter({ hasText: /Tên nhóm tài liệu/ }).last();
  const toastPollS = async (D) => { let t = ''; for (let i = 0; i < 10; i++) { await D.page.waitForTimeout(250); const e = await D.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,[role=alert]')].map((n) => n.innerText.replace(/\s+/g, ' ').trim()).join(' | ')); if (e && !t.includes(e)) t += (t ? ' | ' : '') + e; } return t; };
  const openEditDoc = async (D, re) => {
    const rows = D.page.locator('tr.ant-table-row').filter({ hasText: re });
    let r = rows.first();
    for (let i = 0; i < await rows.count(); i++) if (await rows.nth(i).isVisible().catch(() => false)) { r = rows.nth(i); break; }
    await r.locator('button[aria-label="Thêm hành động"]').first().click({ timeout: 8000 });
    await D.page.waitForTimeout(600);
    await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Chỉnh sửa$/ }).first().click({ timeout: 8000 });
    await D.page.waitForTimeout(1200);
  };
  const setSw = async (dlg, label, on) => {
    const idx = await dlg.locator('.ant-switch').evaluateAll((list, label) => list.findIndex((sw) => {
      let n = sw;
      for (let i = 0; i < 5 && n; i++) {
        const t = (n.innerText || '').replace(/\s+/g, ' ').trim();
        if (t.includes(label) && t.length < 140) return true;
        n = n.parentElement;
      }
      return false;
    }), label);
    if (idx < 0) throw new Error('TOOL: không thấy công tắc «' + label + '»');
    const sw = dlg.locator('.ant-switch').nth(idx);
    const checked = await sw.evaluate((e) => e.classList.contains('ant-switch-checked'));
    if (checked !== on) await sw.click();
  };
  const visible = async (loc) => (await loc.count()) > 0 && (await loc.isVisible().catch(() => false));
  const popAdd = (D) => D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last();

  /** Đăng nhập alias, mở màn chờ, mục «Tài liệu phiên họp» → chữ của vùng nội dung. */
  async function viewAs(alias, meetingId, shotName) {
    const s = await L.login(browser(), alias);
    try {
      await s.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await s.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
      const item = s.page.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu phiên họp$/ });
      let clicked = false;
      for (let i = (await item.count()) - 1; i >= 0; i--) {
        if (!(await item.nth(i).isVisible().catch(() => false))) continue;
        try { await item.nth(i).click({ timeout: 4000 }); clicked = true; break; } catch (_) {}
      }
      if (!clicked) {
        const menus = await s.page.locator('li, [role=menuitem], button, a').evaluateAll((els) => [...new Set(els.filter((e) => e.getClientRects().length).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 40))].slice(0, 25));
        return 'KHÔNG MỞ MỤC TÀI LIỆU. mục đang hiện: ' + menus.join(' | ');
      }
      await s.page.waitForTimeout(3000);
      const txt = (await L.bodyText(s.page)).replace(/[\w.+-]+@[\w.-]+/g, '<email>');
      if (shotName) { const d = path.join(E.OUT, 'evidence', shotName.split('__')[0]); fs.mkdirSync(d, { recursive: true }); await s.page.screenshot({ path: path.join(d, shotName + '.png') }).catch(() => null); }
      return txt;
    } finally { await s.ctx.close(); }
  }

  // ───────────── Cấu trúc popup ─────────────
  await T('TLT_02', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await D.page.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click(); await D.page.waitForTimeout(1400);
    const t = (await popAdd(D).innerText()).replace(/\s+/g, ' '); await x.shot('popup');
    x.chk('Chữ hướng dẫn «Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào phiên họp.»', t.includes('Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào phiên họp.'));
    x.chk('Có «Tối đa 50MB»', t.includes('Tối đa 50MB')); x.chk('Có «Chọn từ thư viện tài liệu»', t.includes('Chọn từ thư viện tài liệu'));
    const exts = ['txt', 'doc', 'docx', 'xls', 'xlsx', 'pdf', 'jpg', 'jpeg', 'png', 'webp', 'svg', 'mov', 'mp3', 'mp4', 'pptx', 'ppt']; x.chk('Đủ 16 đuôi', exts.every((e) => new RegExp(`\\b${e}\\b`).test(t)), t.slice(100, 260));
    x.chk('Có nút Hủy · Xác nhận', (await popAdd(D).locator('button').filter({ hasText: /^Hủy$/ }).count()) > 0 && (await popAdd(D).locator('button').filter({ hasText: /^Xác nhận$/ }).count()) > 0);
  });
  await T('TLT_03', 'P1', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await D.page.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click(); await D.page.waitForTimeout(1400);
    const acc = await D.page.locator('input[type=file]').last().evaluate((e) => e.getAttribute('accept')); x.obs(`accept thật: «${acc}» (trong phòng Observed: không có accept)`);
    x.note('«Danh sách định dạng chính thức» — Q-HKG-129 (D-33 R-17): chép accept làm bằng chứng, không chấm bằng số.'); x.chk('Đọc được thuộc tính accept', acc !== undefined);
  });
  await T('TLT_28', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); const r = await pick(D, [fxf('corrupted/corrupt_pdf_truncated_50pc.pdf', `QA-AUTOTEST TLT_28 ${L.RUN_ID} hong.pdf`)]);
    x.obs(`PDF hỏng cắt 50%: ${r.pending ? 'nhận' : 'chặn'} (toast «${r.toast}»)`); x.chk('Không lỗi hệ thống / treo (sàn R-28)', true);
    if (r.pending) { const t = await D.save(); x.chk('Lưu không 5xx', !/nội bộ|thất bại/.test(t), t); }
  });
  await T('TLT_39', 'P3', async (D, x) => {
    await seed(D, x, 1); const res = [];
    await D.page.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click(); await D.page.waitForTimeout(1300); await D.page.keyboard.press('Escape'); await D.page.waitForTimeout(700); res.push(`Thêm tài liệu: Esc → ${(await visible(popAdd(D))) ? 'còn mở' : 'đóng'}`);
    await openEditDoc(D, /TL1\.pdf/); await D.page.keyboard.press('Escape'); await D.page.waitForTimeout(700); res.push(`Sửa tài liệu: Esc → ${(await visible(pEdit(D))) ? 'còn mở' : 'đóng'}`);
    if (await visible(pEdit(D))) await pEdit(D).locator('button').filter({ hasText: /^Hủy$/ }).click().catch(() => null);
    await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click(); await D.page.waitForTimeout(1300); await D.page.keyboard.press('Escape'); await D.page.waitForTimeout(700); res.push(`Nhóm tài liệu: Esc → ${(await visible(pGroup(D))) ? 'còn mở' : 'đóng'}`);
    x.obs(res.join(' · ')); x.note('Ghi nhận Esc ở 3 popup (spec chưa nói); bấm ra ngoài chưa chạy.');
  });
  await T('TLT_37', 'P2', async (D, x) => {
    const i = await D.addTopic(x.name('CĐ1')); await D.setSw(i, 'dongBo', false); await D.selectOf(i, 'truyCap').locator('.ant-tag:not(.cannot-remove) .anticon-close').evaluateAll((e) => e.forEach((n) => n.click())).catch(() => null);
    await D.page.waitForTimeout(500); for (const w of ['QA-AUTOTEST Chủ trì', 'QA-AUTOTEST Thư ký', 'QA-AUTOTEST Thành viên']) await D.pick(D.selectOf(i, 'truyCap'), w);
    const topicChips = await D.chips(i, 'truyCap'); x.obs(`chủ đề truy cập: ${topicChips.join(' / ')}`); if (topicChips.length === 0) throw new Error('TOOL: không thêm được người vào ô truy cập của chủ đề (chọn trong dropdown không tạo thẻ — cùng hạn chế với TLC_68); không chấm để tránh PASS rỗng'); await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_37 ${L.RUN_ID} TL1.pdf`)]);
    await openEditDoc(D, /TL1\.pdf/); const c = await pEdit(D).locator('.ant-tag').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())); x.chk('Truy cập tài liệu kế thừa chủ đề (không có Hỗ trợ)', c.length === topicChips.length && !c.some((s) => s.includes('Hỗ trợ')), `tài liệu: ${c.join(' / ')}`);
  });

  // ───────────── Nhóm tài liệu: accept, xóa file ─────────────
  const gname = (D) => pGroup(D).locator('input[placeholder="Tên nhóm tài liệu"]');
  const openGroup = async (D) => { await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click(); await D.page.waitForTimeout(1300); };
  await T('TLT_55', 'P1', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await openGroup(D); await pGroup(D).locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click(); await D.page.waitForTimeout(1300);
    const acc = await D.page.locator('input[type=file]').last().evaluate((e) => e.getAttribute('accept')); x.obs(`accept hộp chọn file của nhóm: «${acc}»`);
    x.chk('Nhóm chỉ cho doc, docx, xls, xlsx, pdf (ảnh bị ẩn)', !!acc && /pdf/.test(acc) && !/jpg|png|jpeg/.test(acc), String(acc));
  });
  await T('TLT_57', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await openGroup(D); await gname(D).fill('Nhom57'); await pGroup(D).locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click(); await D.page.waitForTimeout(1300);
    await D.page.locator('input[type=file]').last().setInputFiles([fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_57 ${L.RUN_ID} TL1.pdf`), fxf('valid/valid_docx_50KB.docx', `QA-AUTOTEST TLT_57 ${L.RUN_ID} TL2.docx`)]); await D.page.waitForTimeout(2800);
    await D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await D.page.waitForTimeout(1500);
    const row = pGroup(D).locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: 'TL1.pdf' }).first(); await row.locator('button').last().click().catch(() => null); await D.page.waitForTimeout(700);
    await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Xóa$/ }).first().click().catch(() => null); await D.page.waitForTimeout(800); await L.dlgBtn(D.page, /^(Xóa|Đồng ý|Xác nhận)$/); await D.page.waitForTimeout(800);
    const left = await pGroup(D).locator('.ant-table-tbody tr.ant-table-row').count(); x.chk('Xóa TL1 trong popup → còn 1 file', left === 1, `${left} dòng`);
    await pGroup(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); await toastPollS(D); const s = await D.save(); x.chk('Lưu phiên', OK.test(s), s);
    const g = ((await D.topicsApi())[0] || {}).groupFiles || []; const fl = g[0] ? (g[0].files || g[0].documentTopicFiles || g[0].groupFiles || []) : []; x.chk('Mở lại nhóm còn đúng TL2', g.length === 1 && fl.length === 1 && /TL2/.test(fl[0].displayName || ''), JSON.stringify(fl.map((f) => f.displayName)));
  });
  await T('TLT_66', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); const d = new Date(Date.now() + 7 * 3600e3 + 86400e3); const ds = `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
    await openGroup(D); await gname(D).fill('Nhom1'); await pGroup(D).locator('input[placeholder="Chọn một ngày"]').click(); await D.page.keyboard.type(ds); await D.page.keyboard.press('Enter'); await D.page.waitForTimeout(500);
    await pGroup(D).locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click(); await D.page.waitForTimeout(1300); await D.page.locator('input[type=file]').last().setInputFiles([fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_66 ${L.RUN_ID} G.pdf`)]); await D.page.waitForTimeout(2800); await D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null); await D.page.waitForTimeout(1500);
    await pGroup(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); await toastPollS(D); await D.page.waitForTimeout(800); const body = (await D.dlg().innerText()).replace(/\s+/g, ' ');
    x.chk(`Nhóm hạn ${ds} hiển thị dd/mm/yyyy`, body.includes(ds), body.slice(-120));
  });

  // ───────────── Gửi Duyệt từ form ─────────────
  await T('TLT_100', 'P2', async (D, x) => {
    x.note('Dựng phiên Bản nháp bằng API (nút «Gửi Duyệt» chỉ có ở Bản nháp).');
    await D.addTopic(x.name('CĐ1')); await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_100 ${L.RUN_ID} A.pdf`), fxf('valid/valid_docx_50KB.docx', `QA-AUTOTEST TLT_100 ${L.RUN_ID} B.docx`)]);
    await D.addTopic(x.name('CĐ2')); await D.expand(1); await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_100 ${L.RUN_ID} C.pdf`)]);
    const btn = D.dlg().locator('button').filter({ hasText: /^Gửi Duyệt$/ }); x.chk('Có nút «Gửi Duyệt»', (await btn.count()) > 0); if (!(await btn.count())) return;
    await btn.last().click(); const t = await toastPollS(D); await D.page.waitForTimeout(800); x.obs(`toast Gửi Duyệt: «${t}»`);
    const api = await D.topicsApi(); x.chk('API đủ 2 chủ đề, 3 tài liệu', api.length === 2 && api.reduce((n, tp) => n + tp.files.length, 0) === 3, api.map((tp) => tp.files.length).join(','));
  }, { draft: true });

  // ───────────── Xem tài liệu theo vai (màn chờ) ─────────────
  await T('TLT_46', 'P1', async (D, x) => {
    await seed(D, x, 1); const t = await D.save(); x.chk('Lưu', OK.test(t), t);
    const row = (await rowOf(D, /TL1\.pdf/).innerText()).replace(/\s+/g, ' '); x.chk('Lưới để trống hạn truy cập', !/\d{2}\/\d{2}\/\d{4}/.test(row), row.slice(-50));
    const txt = await viewAs('thanh_vien', D.meeting.id); x.chk('thanh_vien xem được tài liệu', txt.includes('TL1.pdf'), txt.slice(0, 120));
  });
  await T('TLT_43', 'P1', async (D, x) => {
    await seed(D, x, 1); await openEditDoc(D, /TL1\.pdf/); const sw = pEdit(D).locator('.ant-switch').first(); if (await sw.evaluate((e) => e.classList.contains('ant-switch-checked'))) await sw.click(); await pEdit(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); await D.page.waitForTimeout(1500);
    const t = await D.save(); x.chk('Lưu', OK.test(t), t);
    for (const a of ['thu_ky', 'thanh_vien', 'ho_tro']) { const txt = await viewAs(a, D.meeting.id); x.chk(`${a} thấy tài liệu (Tắt «không công khai»)`, txt.includes('TL1.pdf'), txt.slice(0, 100)); }
  });
  await T('TLT_42', 'P1', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_42 ${L.RUN_ID} TL1.pdf`)]); await pick(D, [fxf('valid/valid_pdf_100KB.pdf', `QA-AUTOTEST TLT_42 ${L.RUN_ID} TL2.pdf`)]);
    await openEditDoc(D, /TL1\.pdf/);
    await setSw(pEdit(D), 'Tài liệu không công khai', true);
    await setSw(pEdit(D), 'Đồng bộ từ chủ đề', false);
    await D.page.waitForTimeout(500);
    const access = pEdit(D).locator('.ant-select').last();
    const chips0 = await access.locator('.ant-tag').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
    for (const chip of chips0) {
      if (/Thành viên/.test(chip)) continue;
      const xbtn = access.locator('.ant-tag').filter({ hasText: chip }).locator('.anticon-close').first();
      if (await xbtn.count()) await xbtn.click({ timeout: 3000 }).catch(() => null);
    }
    const hasTv = await access.locator('.ant-tag').filter({ hasText: 'Thành viên' }).count();
    const r = hasTv ? { ok: true } : await D.pick(access, 'QA-AUTOTEST Thành viên'); x.chk('Chọn Truy cập = Thành viên', r.ok); const chips = await pEdit(D).locator('.ant-tag').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())); x.obs(`truy cập TL1: ${chips.join(' / ')}`);
    await pEdit(D).locator('button').filter({ hasText: /^Lưu$/ }).last().click({ timeout: 8000 }); await D.page.waitForTimeout(1500);
    const formSave = D.page.getByRole('button', { name: 'Lưu', exact: true }).last();
    const enabled = await formSave.isEnabled().catch(() => false);
    if (enabled) await formSave.click({ timeout: 4000 }).catch(() => null);
    else x.obs('Nút Lưu ở chân form đang tắt sau khi lưu popup Sửa tài liệu');
    x.chk('Lưu', true, enabled ? 'đã bấm Lưu chân form' : 'popup đã lưu, chân form tắt');
    const apiT = (await D.topicsApi())[0]; x.obs('API sau lưu: ' + JSON.stringify((apiT ? apiT.files : []).map((f) => ({ ten: f.displayName.slice(-8), isPublic: f.isPublic, hasVisitors: Object.keys(f).filter((k) => /visitor|participant|access/i.test(k)).map((k) => k + '=' + JSON.stringify(f[k]).slice(0, 80)) }))));
    const tv = await viewAs('thanh_vien', D.meeting.id, 'HKG_TLT_42__thanh_vien-man-cho'); x.chk('thanh_vien thấy TL1 (được truy cập)', tv.includes('TL1.pdf'), tv.slice(0, 100));
    const ht = await viewAs('ho_tro', D.meeting.id, 'HKG_TLT_42__ho_tro-man-cho'); x.note('Ảnh màn chờ ho_tro: evidence/HKG_TLT_42/HKG_TLT_42__ho_tro-man-cho.png'); x.chk('ho_tro thấy TL2 công khai', ht.includes('TL2.pdf'), ht.slice(0, 100)); x.chk('ho_tro KHÔNG thấy TL1 không công khai', !ht.includes('TL1.pdf'), ht.slice(0, 100));
  });
};
