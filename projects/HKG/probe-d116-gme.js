/**
 * D-116 + GME_155 (D-117): đo UI thật — KHÔNG PASS giả (D-106).
 *   cd TestTenant
 *   node --use-system-ca projects/HKG/probe-d116-gme.js
 *   node --use-system-ca projects/HKG/probe-d116-gme.js HKG_GME_139,HKG_GME_147
 *
 * IDs: 139,140,141,147,149,150,151,152,153,154,155
 */
const fs = require('fs');
const path = require('path');
const H = require('./w6-gme-p2-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);

(async () => {
  const S = await H.init('probe-d116-gme', ['admin_A', 'chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro']);
  S.want = want;
  const { W, RUN, V, B } = S;
  const P = () => S.page;
  const ERR = /\b50[0-4]\b|Internal Server Error|Exception|stack ?trace|Cannot read/i;
  const body = () => W.bodyText(P());
  const obs = (actual) => ({ status: 'OBSERVED', actual });
  const evShot = async (c, n) => c.ev(P(), n);

  // ── Email RTE helpers (giống p2b) ──
  const em = (id, title, prio, fn) => S.gm(id, title, prio, async (c, m, tag) => {
    const on = await S.emailOn();
    if (!on) return B('TOOL', 'Không bật được công tắc «Gửi Email».');
    let out;
    try { out = await fn(c, m, tag); }
    finally { if ((await S.emailSw(false)) === true) await S.emailToggle().catch(() => null); }
    return out;
  });
  const tbNth = async (re) => {
    const idx = await P().evaluate((s) => [...document.querySelectorAll('#email-Content-id_toolbar .e-toolbar-item')]
      .findIndex((e) => new RegExp(s, 'i').test(e.getAttribute('title') || '') && e.getClientRects().length), re.source);
    return idx < 0 ? null : P().locator('#email-Content-id_toolbar .e-toolbar-item').nth(idx);
  };
  const tbClick = async (re) => {
    const t = await tbNth(re);
    if (!t) return false;
    await t.locator('button').first().click().catch(() => null);
    await P().waitForTimeout(700);
    return true;
  };
  const tbTitles = () => P().evaluate(() => [...document.querySelectorAll('#email-Content-id_toolbar .e-toolbar-item')]
    .filter((e) => e.getClientRects().length).map((e) => e.getAttribute('title') || '').filter(Boolean));
  const focusRte = async () => { await S.rte().click(); await P().waitForTimeout(300); };
  const typeRte = async (t) => { await focusRte(); await P().keyboard.type(t, { delay: 15 }); };
  const html = () => S.rteHtml();

  // ── Document editor toolbar ──
  const clickTb = async (re) => {
    const hit = await P().evaluate((pat) => {
      const re2 = new RegExp(pat, 'i');
      const els = [...document.querySelectorAll('button.e-tbar-btn, .e-toolbar-item button, button')];
      const el = els.find((e) => e.getClientRects().length && re2.test((e.getAttribute('aria-label') || '') + ' ' + (e.title || '') + ' ' + (e.innerText || '')));
      if (!el) return false;
      el.click();
      return true;
    }, String(re).replace(/^\/|\/[a-z]*$/gi, '').replace(/\\/g, ''));
    await P().waitForTimeout(800);
    return !!hit;
  };
  const editorCancel = async (ed) => {
    const scope = ed || P();
    const b = scope.locator('button').filter({ hasText: /^\s*Hủy\s*$|^\s*Huỷ\s*$/ }).last();
    if (await b.count()) await b.click({ force: true }).catch(() => null);
    await P().waitForTimeout(800);
    const dlg = P().locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy|bỏ|thay đổi/i }).last();
    if (await dlg.isVisible().catch(() => false)) await W.dlgBtn(P(), /^(Hủy|Huỷ|Không|Đóng)$/).catch(() => null);
    await P().waitForTimeout(600);
  };
  const delGmRow = async (needle) => {
    const row = P().locator('.ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last()
      .locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: needle }).first();
    if (!(await row.count())) return { ok: false, why: 'không thấy dòng' };
    const tip = await S.rowIconByTip(row, /Xóa|Delete/i);
    if (!tip) {
      const btn = row.locator('button[aria-label="Xóa"], button').filter({ hasText: /Xóa/ }).first();
      if (await btn.count()) await btn.click({ force: true }).catch(() => null);
      else return { ok: false, why: 'không thấy nút Xóa' };
    } else await tip.el.click({ force: true }).catch(() => null);
    await P().waitForTimeout(1000);
    await W.dlgBtn(P(), /^(Xóa|Xác nhận|Đồng ý|OK)$/).catch(() => null);
    await P().waitForTimeout(1500);
    return { ok: true };
  };

  // ═════ HKG_GME_139 — Tìm / Thay thế / In (email RTE) ═════
  if (want('HKG_GME_139')) await em('HKG_GME_139', 'Tìm và thay thế, Tìm kiếm, In', 'P2', async (c) => {
    await typeRte('QA QA QA');
    await evShot(c, 'go-qa');
    const titles = await tbTitles();
    const findOk = await tbClick(/find|tìm/i);
    await P().waitForTimeout(800);
    let findCount = null;
    if (findOk) {
      const inp = P().locator('.e-rte-find-text, .e-dlg-container input, .e-dialog input, input[placeholder*="Find" i], input[placeholder*="Tìm" i]').last();
      if (await inp.count()) {
        await inp.fill('QA').catch(() => null);
        await P().keyboard.press('Enter').catch(() => null);
        await P().waitForTimeout(700);
        const dlgTxt = await P().locator('.e-dlg-container, .e-dialog, .e-popup-open, .e-rte-find').evaluateAll((els) =>
          els.filter((e) => e.getClientRects().length).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).join(' | ')
        ).catch(() => '');
        const m = String(dlgTxt).match(/(\d+)\s*(of|\/|trên|trong|kết quả|match)/i) || String(dlgTxt).match(/\b(\d+)\b/);
        findCount = m ? Number(m[1]) : dlgTxt;
        await evShot(c, 'tim-qa');
      }
    }
    const replaceOk = await tbClick(/replace|thay thế/i);
    let replaced = false;
    if (replaceOk || findOk) {
      const findI = P().locator('input[placeholder*="Find" i], input[placeholder*="Tìm" i], .e-rte-find-text input').first();
      const repI = P().locator('input[placeholder*="Replace" i], input[placeholder*="Thay" i]').first();
      if (await findI.count()) await findI.fill('QA').catch(() => null);
      if (await repI.count()) await repI.fill('XX').catch(() => null);
      const allBtn = P().locator('button').filter({ hasText: /Replace All|Thay tất cả|Thay hết/i }).first();
      if (await allBtn.count()) { await allBtn.click().catch(() => null); await P().waitForTimeout(800); }
      else {
        // thử Ctrl+H flow rồi Escape
        await P().keyboard.press('Escape').catch(() => null);
      }
      await P().keyboard.press('Escape').catch(() => null);
      const t = await S.rteText();
      replaced = /XX XX XX/.test((t || '').replace(/\s+/g, ' ')) || ((t || '').match(/XX/g) || []).length >= 3;
      await evShot(c, 'sau-thay');
    }
    await P().keyboard.press('Escape').catch(() => null);
    const printOk = await tbClick(/print|in\b/i);
    await P().waitForTimeout(1000);
    await evShot(c, 'in');
    // hủy hộp thoại in nếu mở (headless thường không mở)
    await P().keyboard.press('Escape').catch(() => null);
    if (!findOk && !replaceOk) return B('FEATURE', `Không thấy nút Tìm/Thay thế trên RTE (title: ${titles.join(' | ')}).`);
    const countOk = findCount === 3 || findCount === '3' || (typeof findCount === 'string' && /3/.test(findCount));
    return V(!!findOk && (replaced || countOk) && !ERR.test(await body()),
      `Tìm click=${findOk} count=${JSON.stringify(findCount)}; Thay tất cả → XX×3=${replaced}; In click=${printOk}. Toolbar: ${titles.slice(0, 12).join(' | ')}.`);
  });

  // ═════ HKG_GME_140 ═════
  if (want('HKG_GME_140')) await em('HKG_GME_140', 'Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng', 'P2', async (c) => {
    await focusRte();
    if (!(await tbClick(/source|html|mã/))) return B('FEATURE', `Không thấy nút Mã HTML (title: ${(await tbTitles()).join(' | ')}).`);
    const ta = P().locator('#email-Content-id textarea.e-rte-srctextarea, #email-Content-id .e-rte-srctextarea').first();
    await ta.waitFor({ timeout: 6000 }).catch(() => null);
    if (!(await ta.count())) return B('TOOL', 'Không thấy khung mã HTML sau khi bấm nút.');
    await ta.fill('<b>Đậm QA</b><i>Nghiêng QA</i>');
    await tbClick(/preview|trình soạn|xem|source|html|mã/);
    await P().waitForTimeout(800);
    const h = await html();
    await evShot(c, 'sau-html');
    const ok = /<(b|strong)\b[^>]*>Đậm QA/i.test(h || '') && /<(i|em)\b[^>]*>Nghiêng QA/i.test(h || '');
    await focusRte();
    await P().keyboard.press('Control+A');
    await P().keyboard.press('Delete');
    await P().keyboard.type('<b>', { delay: 15 });
    const h2 = await html();
    const esc = /&lt;b&gt;/.test(h2 || '');
    return V(ok && esc, `Nhập mã → đậm+nghiêng=${ok}; gõ nguyên văn <b> → &lt;b&gt;=${esc} (${(h2 || '').slice(0, 80)}).`);
  });

  // ═════ HKG_GME_141 ═════
  if (want('HKG_GME_141')) await em('HKG_GME_141', 'Nội dung email 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận', 'P3', async (c) => {
    const line = 'Kính mời quý vị tham dự phiên họp theo giấy mời đính kèm đúng giờ. ';
    let s = '';
    while (s.length < 5000) s += line + '\n';
    s = s.slice(0, 5000);
    await focusRte();
    await P().keyboard.insertText(s);
    await P().waitForTimeout(1500);
    const len = (await S.rteText() || '').replace(/\n/g, '').length;
    await evShot(c, 'buoc5-5000');
    return obs(`Ghi nhận (không chấm giới hạn Q-HKG-197): dán 5000 ký tự → innerText.length≈${len}; treo/5xx=${ERR.test(await body())}.`);
  });

  // ═════ HKG_GME_147 — Sao chép phiên có GM ═════
  if (want('HKG_GME_147')) await S.gm('HKG_GME_147', 'Sao chép phiên có giấy mời → bản sao có giấy mời', 'P2', async (c, m, tag) => {
    const name = await S.addDocx(tag, 'GM');
    const toast = await S.saveForm();
    await evShot(c, 'sau-luu-gm');
    await S.closeForm();
    const copyTitle = `QA-AUTOTEST GME_147 ${RUN} Sao chép`;
    await P().goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' });
    await P().waitForTimeout(2500);
    const search = P().locator('input[type=search], input[placeholder*="Tìm" i]').first();
    if (await search.count()) { await search.fill(m.title); await search.press('Enter'); await P().waitForTimeout(2500); }
    const row = P().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
    const cp = row.locator('button[aria-label="Sao chép"]');
    if (!(await cp.count())) { await evShot(c, 'khong-sao-chep'); return B('FEATURE', 'Không thấy nút Sao chép trên dòng phiên.'); }
    await cp.click();
    await P().waitForTimeout(2500);
    const titleInp = P().locator('[role=dialog] input[id^="title"], .ant-modal input[id^="title"], .ant-modal input').first();
    if (!(await titleInp.count())) { await evShot(c, 'form-sao-chep'); return B('TOOL', 'Form sao chép không bắt được ô Tiêu đề.'); }
    await titleInp.fill(copyTitle);
    await evShot(c, 'form-sao-chep');
    // Form sao chép hiện là «Tạo mới phiên họp»: footer = Lưu nháp / Gửi duyệt / Công bố (không còn nút Lưu đơn).
    const form = P().locator('[role=dialog], .ant-modal').filter({ hasText: /Tạo mới phiên họp|Sao chép|Cập nhật phiên họp/i }).last();
    const pub = form.getByRole('button', { name: /^\s*Công bố\s*$/ }).last();
    const luu = form.getByRole('button', { name: /^\s*Lưu\s*$/ }).last();
    if (await pub.count()) await pub.click().catch(() => null);
    else if (await luu.count()) await luu.click().catch(() => null);
    else await form.getByRole('button', { name: /Gửi duyệt|Lưu nháp/ }).last().click().catch(() => null);
    await P().waitForTimeout(800);
    const conflict = P().locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /trùng khung giờ|vẫn muốn tiếp tục lưu|trùng với thời gian/i }).last();
    if (await conflict.isVisible().catch(() => false)) {
      await conflict.getByRole('button', { name: /^\s*Vẫn lưu\s*$/ }).click().catch(() => null);
      await P().waitForTimeout(1200);
    }
    const toast2 = await W.toastPoll(P(), 16);
    await P().waitForTimeout(2000);
    let copyId = null;
    const q = await S.adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN}')&$select=Id,Title&$top=100`);
    const copies = ((q.json && q.json.value) || []).filter((x) => (x.Title || x.title) === copyTitle);
    if (copies[0]) copyId = copies[0].Id || copies[0].id;
    let hasGm = false;
    if (copyId) {
      const copy = { id: copyId, title: copyTitle };
      if (await S.openEdit(copy)) {
        const rows = await S.gmRows();
        hasGm = rows.some((r) => r.includes(name.replace(/\.docx$/i, '')) || /GM|\.docx/i.test(r));
        await evShot(c, 'ban-sao-gm');
        await S.closeForm();
      }
      c.cleanupExtra = await S.kill(copy).catch((e) => 'CLEANUP_FAILED copy ' + e.message);
    }
    return V(!!copyId && hasGm && !ERR.test(await body()),
      `Lưu GM nguồn toast=«${toast}»; Sao chép toast=«${toast2}»; bản sao id=${copyId || 'không'}; có GM trên bản sao=${hasGm} (file «${name}»).`);
  });

  // ═════ HKG_GME_149 — F5 trong trình soạn GM ═════
  if (want('HKG_GME_149')) await S.gm('HKG_GME_149', 'F5 khi đang ở trình soạn giấy mời → ghi nhận', 'P3', async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', 'Không mở được trình soạn giấy mời.');
    await S.editorType(`QA GME_149 ${RUN}`);
    await evShot(c, 'truoc-f5');
    let warn = '';
    P().once('dialog', async (d) => { warn = d.type() + ':' + d.message(); await d.dismiss().catch(() => null); });
    await P().keyboard.press('F5').catch(() => null);
    await P().reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await P().waitForTimeout(3500);
    await evShot(c, 'sau-f5');
    const url = P().url();
    const rows = await S.gmRows().catch(() => []);
    const half = rows.filter((r) => /GME_149|nửa|untitled|không tên/i.test(r));
    return obs(`F5/reload khi soạn dở (Q-HKG-55): dialog=«${warn || 'không'}»; URL sau=«${url.replace(W.BASE, '')}»; dòng GM nửa vời=${half.length}; bảng=${rows.length}.`);
  });

  // ═════ HKG_GME_150 — Esc / bấm ngoài ═════
  if (want('HKG_GME_150')) await S.gm('HKG_GME_150', 'Esc / bấm ra ngoài trình soạn khi đang soạn dở → ghi nhận', 'P3', async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', 'Không mở được trình soạn giấy mời.');
    await S.editorType(`QA GME_150 ${RUN}`);
    await evShot(c, 'dang-soan');
    await P().keyboard.press('Escape');
    await P().waitForTimeout(1200);
    const still1 = !!(await W.visibleLast(P().locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp/i })));
    await evShot(c, 'sau-esc');
    if (still1) {
      // bấm ngoài
      await P().mouse.click(20, 20).catch(() => null);
      await P().waitForTimeout(1000);
    }
    const still2 = !!(await W.visibleLast(P().locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp/i })));
    await evShot(c, 'sau-bam-ngoai');
    if (still2) await editorCancel(ed);
    const rows = await S.gmRows().catch(() => []);
    return obs(`Esc đóng soạn=${!still1}; bấm ngoài đóng=${still1 && !still2}; còn mở sau cả hai=${still2}; dòng bảng=${rows.length} (Q-HKG-68).`);
  });

  // ═════ HKG_GME_151 — SMS không có trên UI ═════
  if (want('HKG_GME_151')) await S.gm('HKG_GME_151', 'Cấu hình gửi SMS không có trên UI → ghi nhận', 'P3', async (c) => {
    await P().getByText(/Cấu hình gửi Email|Giấy mời và thông báo/i).first().scrollIntoViewIfNeeded().catch(() => null);
    await P().waitForTimeout(600);
    const t = await body();
    const hasEmail = /Gửi Email/.test(t);
    const hasSms = /Gửi SMS|Cấu hình gửi SMS|EnableSendSMS/i.test(t)
      || (await P().locator('.ant-switch').evaluateAll((sw) => sw.filter((x) => x.getClientRects().length).some((x) => {
        let p = x; for (let i = 0; i < 4 && p.parentElement; i++) p = p.parentElement;
        return /SMS/.test(p.innerText || '');
      })).catch(() => false));
    await evShot(c, 'cau-hinh');
    return obs(`Công tắc «Gửi Email»=${hasEmail}; công tắc/khối SMS trên form=${hasSms} (Q-HKG-198 / SPEC_MM nếu tài liệu còn ghi Email/SMS).`);
  });

  // ═════ HKG_GME_152 — chèn icon email ═════
  if (want('HKG_GME_152')) await em('HKG_GME_152', 'Chèn icon trong nội dung email: tại con trỏ và thay đoạn bôi đen', 'P2', async (c) => {
    const marker = `Icon QA HKG_GME_152 ${RUN}`;
    await typeRte(marker);
    await evShot(c, 'go');
    const titles = await tbTitles();
    const iconBtn = await tbClick(/emoji|icon|chèn biểu tượng|insert emoticon|smiley/i);
    if (!iconBtn) return B('FEATURE', `Không thấy nút chèn icon trên RTE (title: ${titles.join(' | ')}).`);
    await P().waitForTimeout(1000);
    const pop = P().locator('.e-popup-open, .e-dropdown-popup, .e-rte-emoji-popup, .e-dialog').last();
    const popVis = await pop.isVisible().catch(() => false);
    await evShot(c, 'bang-icon');
    let inserted = false;
    if (popVis) {
      const cell = pop.locator('button, span, td, li, .e-emoji').first();
      if (await cell.count()) { await cell.click().catch(() => null); await P().waitForTimeout(800); }
      inserted = /img|emoji|&#|🙂|😀|🎉/i.test(await html() || '') || (await S.rteText() || '').length > marker.length;
    }
    // bôi đen "Icon" + chèn lại
    await focusRte();
    await P().keyboard.press('Control+Home');
    await P().keyboard.down('Shift');
    for (let i = 0; i < 4; i++) await P().keyboard.press('ArrowRight');
    await P().keyboard.up('Shift');
    await tbClick(/emoji|icon|chèn biểu tượng|insert emoticon|smiley/i);
    await P().waitForTimeout(800);
    const pop2 = P().locator('.e-popup-open, .e-dropdown-popup, .e-rte-emoji-popup').last();
    if (await pop2.isVisible().catch(() => false)) {
      const cell2 = pop2.locator('button, span, td, li, .e-emoji').nth(1);
      if (await cell2.count()) await cell2.click().catch(() => null);
      else await pop2.locator('button, span, td, li').first().click().catch(() => null);
    }
    await evShot(c, 'sau-thay-boi-den');
    const h = await html();
    const previewBtn = await tbClick(/preview|xem trước/i);
    return V(popVis && inserted && !ERR.test(await body()),
      `Bảng icon hiện=${popVis}; chèn tại con trỏ≈${inserted}; xem trước click=${previewBtn}; HTML slice=${(h || '').slice(0, 180)}.`);
  });

  // ═════ HKG_GME_153 — chọn mẫu → sửa → mở lại sidebar ═════
  if (want('HKG_GME_153')) await em('HKG_GME_153', 'Chọn mẫu → sửa nội dung → mở lại sidebar: mẫu bỏ chọn, nội dung sửa giữ', 'P2', async (c) => {
    const side = await S.sideOpen();
    if (!side) return B('FEATURE', 'Không mở được sidebar «Chọn mẫu email».');
    await evShot(c, 'sidebar');
    const row = side.locator('.ant-list-item, .ant-card, tr, [class*=template], .ant-radio-wrapper, label').filter({ hasText: /./ }).first();
    const any = side.locator('button, .ant-list-item, tr.ant-table-row').filter({ hasText: /Chọn|mẫu|MAU|email/i }).first();
    let picked = false;
    if (await any.count()) {
      await any.click({ force: true }).catch(() => null);
      picked = true;
    } else if (await row.count()) {
      await row.click({ force: true }).catch(() => null);
      picked = true;
    }
    const confirm = side.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).first();
    if (await confirm.count()) await confirm.click().catch(() => null);
    await P().waitForTimeout(1500);
    if (!picked) {
      const empty = await side.innerText().catch(() => '');
      await P().keyboard.press('Escape').catch(() => null);
      return B('DATA', `Sidebar mở nhưng không chọn được mẫu (MAU_A thiếu?). Text: «${String(empty).replace(/\s+/g, ' ').slice(0, 160)}».`);
    }
    const subj0 = await S.subj().inputValue().catch(() => '');
    await typeRte(`\nSửa QA HKG_GME_153 ${RUN}`);
    await evShot(c, 'sau-sua');
    const side2 = await S.sideOpen();
    if (!side2) return B('TOOL', 'Không mở lại sidebar sau khi sửa.');
    const sideTxt = (await side2.innerText().catch(() => '')).replace(/\s+/g, ' ');
    const selected = await side2.locator('.ant-radio-checked, .ant-list-item-selected, .selected, [aria-checked=true]').count();
    await evShot(c, 'sidebar-lai');
    await side2.locator('button').filter({ hasText: /^\s*Đóng\s*$/ }).first().click().catch(() => null);
    await P().keyboard.press('Escape').catch(() => null);
    await P().waitForTimeout(800);
    const rt = await S.rteText();
    const keep = (rt || '').includes(`Sửa QA HKG_GME_153 ${RUN}`);
    const subj1 = await S.subj().inputValue().catch(() => '');
    return V(keep && selected === 0 && !ERR.test(await body()),
      `Sau chọn mẫu tiêu đề=«${subj0}»; mở lại sidebar selectedCount=${selected}; Đóng → nội dung giữ sửa=${keep}; tiêu đề=«${subj1}». Side: «${sideTxt.slice(0, 120)}».`);
  });

  // ═════ HKG_GME_154 — xóa GM + F5 còn; tạo mới + F5 mất ═════
  if (want('HKG_GME_154')) await S.gm('HKG_GME_154', 'Xóa giấy mời rồi F5 trước Lưu → còn; tạo mới rồi F5 → không có', 'P2', async (c, m, tag) => {
    const nameA = await S.addDocx(tag, 'A');
    const toast = await S.saveForm();
    await evShot(c, 'luu-a');
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form sau Lưu A.');
    const del = await delGmRow(nameA.replace(/\.docx$/i, ''));
    await evShot(c, 'xoa-a-tam');
    if (!del.ok) return B('TOOL', `Không xóa tạm dòng A: ${del.why}`);
    await P().reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await P().waitForTimeout(3000);
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form sau F5 (xóa A).');
    const rows1 = await S.gmRows();
    const aStill = rows1.some((r) => r.includes(nameA.replace(/\.docx$/i, '')) || r.includes(' A'));
    await evShot(c, 'sau-f5-xoa');
    const cr = await S.editorCreate(`MOI QA ${tag} ${RUN}`);
    if (!cr.ok) return B('TOOL', 'Không tạo được giấy mời MOI trong trình soạn.');
    const rows2 = await S.gmRows();
    const moiName = rows2.find((r) => /MOI|GM/.test(r)) || '';
    await evShot(c, 'tao-moi');
    await P().reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await P().waitForTimeout(3000);
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form sau F5 (MOI).');
    const rows3 = await S.gmRows();
    const moiGone = !rows3.some((r) => /MOI QA/.test(r));
    const aStill2 = rows3.some((r) => r.includes(nameA.replace(/\.docx$/i, '')) || /\bA\b/.test(r));
    await evShot(c, 'sau-f5-moi');
    return V(aStill && moiGone && aStill2 && !ERR.test(await body()),
      `Lưu A toast=«${toast}»; sau xóa+F5 A còn=${aStill}; tạo MOI (ok=${cr.ok}, «${String(moiName).slice(0, 60)}»); sau F5 MOI mất=${moiGone}, A còn=${aStill2}.`);
  });

  // ═════ HKG_GME_155 — Cập nhật thông tin GM ═════
  if (want('HKG_GME_155')) await S.gm('HKG_GME_155', 'Đổi thông tin phiên rồi «Cập nhật thông tin» trên giấy mời → giá trị mới', 'P2', async (c, m) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', 'Không mở được trình soạn.');
    // chọn biểu mẫu nếu có
    const openedPicker = await clickTb(/Mở biểu mẫu|Open template|Chọn mẫu/i);
    await P().waitForTimeout(1500);
    const picker = P().locator('.ant-modal').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
    let bm = 'không';
    if (await picker.isVisible().catch(() => false)) {
      const any = picker.locator('.ant-table-tbody tr.ant-table-row, tbody tr').first();
      if (!(await any.count())) {
        await picker.locator('button').filter({ hasText: /Đóng/ }).click().catch(() => null);
        await editorCancel(ed);
        return B('DATA', 'Danh sách biểu mẫu giấy mời rỗng (PRE_BM) — không đo được Cập nhật thông tin.');
      }
      bm = (await any.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 60);
      const sel = any.locator('button').filter({ hasText: /Chọn/ }).first();
      if (await sel.count()) await sel.click();
      else await any.click().catch(() => null);
      await P().waitForTimeout(2500);
    } else if (!openedPicker) {
      // vẫn thử Cập nhật thông tin trên nội dung trống/template mặc định
      bm = 'không mở được hộp BM';
    }
    const upd = await clickTb(/Cập nhật thông tin/i);
    await P().waitForTimeout(1200);
    await evShot(c, 'cap-nhat-tt');
    if (!upd) {
      await editorCancel(ed);
      return B('FEATURE', `Không thấy nút «Cập nhật thông tin» (BM=«${bm}»).`);
    }
    await W.dlgBtn(P(), /^(Xác nhận|Đồng ý|OK|Cập nhật)$/).catch(() => null);
    await P().waitForTimeout(1500);
    // thử đổi Thời gian / Chủ trì trên form phiên — Công bố có thể khóa
    await S.editorBtn(ed, /^\s*Lưu\s*$/);
    await P().waitForTimeout(3000);
    const rows = await S.gmRows();
    await evShot(c, 'sau-luu-gm');
    // kiểm control Thời gian / Chủ trì có editable không
    await P().keyboard.press('Home').catch(() => null);
    for (let i = 0; i < 4; i++) { await P().keyboard.press('PageUp'); await P().waitForTimeout(100); }
    const timeDisabled = await P().evaluate(() => {
      const labs = [...document.querySelectorAll('label, .ant-form-item-label')].filter((e) => /Thời gian bắt đầu|Chủ trì/i.test(e.innerText || ''));
      return labs.map((l) => {
        const item = l.closest('.ant-form-item') || l.parentElement;
        const inp = item && item.querySelector('input, .ant-select-selector, .ant-picker-input input');
        const dis = !inp || inp.disabled || inp.getAttribute('disabled') != null || (inp.closest('.ant-select-disabled, .ant-picker-disabled') != null);
        return { lab: (l.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40), dis };
      });
    });
    const locked = (timeDisabled || []).filter((x) => /Thời gian|Chủ trì/i.test(x.lab) && x.dis);
    if (locked.length >= 1) {
      return B('FEATURE', `Form phiên Công bố khóa field (${JSON.stringify(timeDisabled)}) — theo TC: Blocked, không Failed. Đã thử «Cập nhật thông tin» (BM=«${bm}»); bảng GM ${rows.length} dòng.`);
    }
    // nếu editable — ghi nhận OBSERVED vì đổi Chủ trì sang quan_ly cần control phức tạp
    return obs(`«Cập nhật thông tin» bấm được; BM=«${bm}»; field time/chu_tri: ${JSON.stringify(timeDisabled)}; GM rows=${rows.length}. Chưa đổi được Chủ trì→quan_ly + xác minh nội dung 09:30 trong lượt này (cần bước UI dài) — không PASS giả.`);
  }, { noOpen: false });

  await S.finish();
})().catch((e) => { console.error(e); process.exit(1); });
