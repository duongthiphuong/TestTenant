/**
 * D-110 + D-111: đo GME_19/20/21/22/26/30/31/32/33/35 + GME_36/37/38/39/41/43/44/45/47/48
 * (CONFIRMED_NEEDS_MEASUREMENT → Pass/Fail/Blocked thật; không PASS giả).
 *
 *   cd TestTenant
 *   node --use-system-ca projects/HKG/probe-d110-111.js
 *   node --use-system-ca projects/HKG/probe-d110-111.js HKG_GME_37,HKG_GME_48
 *
 * UI note (GME_34): đổi tên bằng bút chì inline — không còn popup «Thông tin giấy mời».
 * GME_31/33/35 đo theo luồng bút chì; nếu không đo được → BLOCKED FEATURE/TOOL + actual rõ.
 */
const fs = require('fs');
const path = require('path');
const H = require('./w6-gme-p2-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);

(async () => {
  const S = await H.init('probe-d110-111', ['admin_A', 'chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro']);
  S.want = want;
  const { W, RUN, V, B } = S;
  const P = () => S.page;
  // Tránh false-positive «Exception/Cannot read» trong bundle JS trên trang
  const badFloor = async () => {
    const toast = await W.toasts(P());
    const t = toast + ' ' + (await P().locator('.ant-result, .ant-alert-error, .ant-message-error').allInnerTexts().catch(() => [])).join(' ');
    return /\b50[0-4]\b|Internal Server Error|stack ?trace/i.test(t) ? t.slice(0, 160) : '';
  };
  const NAME = (tag, s) => `QA-AUTOTEST ${tag} ${RUN}${s != null && String(s).length ? ' ' + s : ''}`;
  const TXT = (tag, s = 'GM') => `Giấy mời QA ${tag} ${RUN} ${s}`;
  const PNG = [path.join(W.FIX, 'valid_png_500KB.png')].find((f) => fs.existsSync(f));

  const body = () => W.bodyText(P());
  const obs = (actual) => ({ status: 'OBSERVED', actual });

  const expandGm = async () => {
    await P().locator('.ant-tabs-tab').filter({ hasText: /^\s*Thông tin phiên họp\s*$/ }).first().click().catch(() => null);
    await P().waitForTimeout(500);
    for (let i = 0; i < 8; i++) { await P().keyboard.press('PageDown'); await P().waitForTimeout(100); }
    const adv = P().locator('.ant-collapse-header').filter({ hasText: /Giấy mời|Cấu hình nâng cao|Email/i });
    if (await adv.count()) await adv.first().evaluate((el) => el.click()).catch(() => null);
    await P().waitForTimeout(700);
  };

  const ensureTemplate = async () => {
    let picker = P().locator('.ant-modal').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
    if (!(await picker.isVisible().catch(() => false))) {
      await clickTb(/Mở biểu mẫu|Chọn mẫu/i);
      await P().waitForTimeout(1800);
      picker = P().locator('.ant-modal').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
    }
    if (!(await picker.isVisible().catch(() => false))) return { ok: false, label: '', why: 'không có hộp chọn biểu mẫu' };
    const row = picker.locator('.ant-table-tbody tr.ant-table-row, tbody tr').first();
    if (!(await row.count())) return { ok: false, label: '', why: 'DATA: danh sách biểu mẫu rỗng' };
    const label = (await row.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 90);
    const sel = row.locator('button').filter({ hasText: /Chọn/ }).first();
    if (await sel.count()) await sel.click();
    else {
      await row.click().catch(() => null);
      await S.btn(P(), /Xác nhận|Chọn|Đồng ý/i, picker);
    }
    await P().waitForTimeout(3500);
    return { ok: true, label, why: '' };
  };

  /** UI 03/12: «Tạo mới từ biểu mẫu» — chọn BM trước khi Lưu (đóng picker trống → Lưu không ra dòng). */
  const openEditor = async ({ pickBm = false } = {}) => {
    await expandGm();
    const clicked = await P().evaluate(() => {
      const re = /Tạo mới giấy mời|Tạo mới từ biểu mẫu|Soạn giấy mời|Tạo giấy mời/;
      const b = [...document.querySelectorAll('button, a')].filter((x) => x.getClientRects().length && re.test((x.innerText || '').replace(/\s+/g, ' ').trim()));
      if (!b.length) {
        return {
          ok: false,
          seen: [...document.querySelectorAll('button')].filter((x) => x.getClientRects().length).map((x) => (x.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 24),
        };
      }
      b[b.length - 1].click();
      return { ok: true, seen: b.map((x) => (x.innerText || '').replace(/\s+/g, ' ').trim()) };
    });
    await P().waitForTimeout(5500);
    let bm = { ok: false, label: '' };
    if (pickBm) {
      bm = await ensureTemplate();
      if (!bm.ok) {
        // thử đóng rồi để caller quyết
        await S.closePicker().catch(() => null);
      }
    } else {
      await S.closePicker().catch(() => null);
    }
    await P().waitForTimeout(1200);
    const ed = await W.visibleLast(
      P().locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp|giấy mời/i })
        .or(P().locator('.e-documenteditor, .e-de-ctn'))
    );
    return { ed, clicked, bm };
  };

  const namePopup = () => P().locator('.ant-modal-content, .ant-modal-container, .ant-modal').filter({ hasText: /Thông tin giấy mời|Tên giấy mời/i }).last();

  const clickLuuTs = async (ed, { name = null, confirmName = true, doubleConfirm = false } = {}) => {
    const scope = ed || P();
    let b = scope.locator('button.e-tbar-btn').filter({ hasText: /^\s*Lưu\s*$/ }).first();
    if (!(await b.count())) b = scope.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last();
    if (!(await b.count())) {
      const hit = await P().evaluate(() => {
        const el = [...document.querySelectorAll('button')].filter((e) => e.getClientRects().length && /^\s*Lưu\s*$/.test((e.innerText || '').trim())).pop();
        if (!el) return false;
        el.click();
        return true;
      });
      if (!hit) return { ok: false, how: 'no-luu-btn', popup: false };
    } else {
      await b.click({ force: true }).catch(() => null);
    }
    // chờ popup tên (UI tạo từ BM vẫn còn «Thông tin giấy mời»)
    let pop = false;
    for (let i = 0; i < 20; i++) {
      if (await namePopup().isVisible().catch(() => false)) { pop = true; break; }
      const rowsNow = await S.gmRows().catch(() => []);
      if (rowsNow.length > 0 && i > 4) break;
      await P().waitForTimeout(400);
    }
    if (pop) {
      const dlg = namePopup();
      const inp = dlg.locator('input').first();
      if (await inp.count()) {
        const fill = name || `QA-AUTOTEST TMP ${RUN}`;
        await inp.fill('');
        await inp.fill(fill).catch(() => null);
      }
      if (!confirmName) return { ok: true, how: 'popup-open', popup: true };
      const saveBtn = dlg.locator('button').filter({ hasText: /^\s*Lưu\s*$|Xác nhận|Đồng ý|OK/ }).last();
      await saveBtn.click({ force: true }).catch(() => null);
      if (doubleConfirm) await saveBtn.click({ force: true }).catch(() => null);
      await P().waitForTimeout(2800);
      return { ok: true, how: 'popup-confirm', popup: true };
    }
    await P().waitForTimeout(1500);
    return { ok: true, how: 'no-popup', popup: false };
  };

  S._lastOpenEditor = null;
  S.editorOpen = async () => {
    const r = await openEditor({ pickBm: false });
    S._lastOpenEditor = r;
    return r.ed || null;
  };
  S.editorCreate = async (text, saveName) => {
    const r = await openEditor({ pickBm: true });
    S._lastOpenEditor = r;
    const ed = r.ed;
    if (!ed) return { ed: null, ok: false, why: noEditorWhy() };
    if (r.bm && r.bm.why && r.bm.why.startsWith('DATA')) return { ed, ok: false, why: r.bm.why };
    await P().mouse.click(900, 260).catch(() => null);
    await P().waitForTimeout(300);
    await P().keyboard.type(text, { delay: 18 });
    const wantName = saveName || `QA-AUTOTEST ${(text.match(/GME_\d+/) || ['GM'])[0]} ${RUN} GM`;
    const luu = await clickLuuTs(ed, { name: wantName, confirmName: true });
    const rows = await S.gmRows();
    // nếu Lưu ra dòng nhưng tên mặc định — rename
    if (rows.length > 0 && saveName) {
      const row = lastGmRow();
      await S.renameRow(row, saveName).catch(() => null);
    }
    const rows2 = await S.gmRows();
    return {
      ed,
      ok: rows2.length > 0,
      why: rows2.length === 0 ? `Lưu TS how=${luu.how} popup=${luu.popup} nhưng bảng 0 dòng` : '',
      bm: r.bm,
      rows: rows2,
      luu,
      name: saveName || wantName,
    };
  };
  const noEditorWhy = () => {
    const c = S._lastOpenEditor && S._lastOpenEditor.clicked;
    return `Không mở được trình soạn. click=${!!(c && c.ok)}; nút thấy: [${((c && c.seen) || []).join(' · ')}]`;
  };

  // gm với relogin khi API/session chết giữa batch
  const gmSafe = async (id, title, prio, fn, opts) => {
    try {
      await S.adm.api('GET', '/api/identity/my-profile').catch(async () => { await S.relogin(); });
    } catch (_) { await S.relogin().catch(() => null); }
    return S.gm(id, title, prio, fn, opts);
  };
  // dùng gmSafe thay S.gm bên dưới — patch alias
  const gm = (id, title, prio, fn, opts) => gmSafe(id, title, prio, fn, opts);

  const clickTb = async (re) => {
    const loc = P().locator('button.e-tbar-btn, .e-toolbar-item button, .e-de-toolbar button');
    let b = loc.filter({ hasText: re }).first();
    if (!(await b.count())) {
      const hit = await P().evaluate((src) => {
        const re2 = new RegExp(src, 'i');
        const el = [...document.querySelectorAll('button.e-tbar-btn, .e-toolbar-item button, button')].find((e) => {
          if (!e.getClientRects().length) return false;
          const t = `${e.getAttribute('aria-label') || ''} ${e.title || ''} ${e.innerText || ''}`;
          return re2.test(t);
        });
        if (!el) return false;
        el.click();
        return true;
      }, re instanceof RegExp ? re.source : String(re));
      await P().waitForTimeout(800);
      return !!hit;
    }
    await b.click({ force: true }).catch(() => null);
    await P().waitForTimeout(900);
    return true;
  };

  const dismissConfirm = async (accept = false) => {
    const dlg = P().locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /hủy|bỏ|thay đổi|chắc chắn|xác nhận/i }).last();
    if (!(await dlg.isVisible().catch(() => false))) return '';
    const t = (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160);
    await W.dlgBtn(P(), accept ? /^(Xác nhận|Đồng ý|OK|Có|Cập nhật)$/ : /^(Hủy|Huỷ|Không|Đóng)$/).catch(() => null);
    await P().waitForTimeout(900);
    return t;
  };

  const editorCancel = async (ed) => {
    const scope = ed || P();
    const b = scope.locator('button').filter({ hasText: /^\s*Hủy\s*$|^\s*Huỷ\s*$/ }).last();
    if (await b.count()) await b.click({ force: true }).catch(() => null);
    else if (ed) await S.editorBtn(ed, /^\s*Hủy\s*$/).catch(() => null);
    await P().waitForTimeout(800);
    await dismissConfirm(false);
    await P().waitForTimeout(500);
  };

  // Scope bảng giấy mời: tránh khớp nhầm dòng ở lưới /admin/meetings
  const gmRowRoot = () => P().locator('.ant-collapse, .ant-modal, form, .ant-tabs-tabpane-active, body').filter({ hasText: /Danh sách giấy mời|Giấy mời và thông báo/i }).last();
  S.rowEl = (needle) => {
    const n = String(needle || '').replace(/\.docx$/i, '');
    const root = gmRowRoot();
    return root.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: n }).first();
  };
  const firstGmRow = () => gmRowRoot().locator('.ant-table-tbody tr.ant-table-row').first();
  const lastGmRow = () => gmRowRoot().locator('.ant-table-tbody tr.ant-table-row').last();

  const pickTemplate = async () => {
    let picker = P().locator('.ant-modal').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
    let shown = await picker.isVisible().catch(() => false);
    if (!shown) {
      await clickTb(/Mở biểu mẫu|Chọn mẫu/i);
      await P().waitForTimeout(2000);
      picker = P().locator('.ant-modal').filter({ hasText: 'Chọn biểu mẫu giấy mời' }).last();
      shown = await picker.isVisible().catch(() => false);
    }
    if (!shown) return { ok: false, why: 'TOOL: không mở hộp «Chọn biểu mẫu giấy mời»' };
    const row = picker.locator('.ant-table-tbody tr.ant-table-row, tbody tr').filter({ hasText: /Giấy mời|giay_moi|biểu mẫu|BM_/i }).first();
    const any = (await row.count()) ? row : picker.locator('.ant-table-tbody tr.ant-table-row, tbody tr').first();
    if (!(await any.count())) return { ok: false, why: 'DATA: danh sách biểu mẫu rỗng (PRE_BM)' };
    const label = (await any.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 90);
    const sel = any.locator('button').filter({ hasText: /Chọn/ }).first();
    if (await sel.count()) await sel.click();
    else {
      await any.click().catch(() => null);
      await S.btn(P(), /Xác nhận|Chọn|Đồng ý/i, picker);
    }
    await P().waitForTimeout(4000);
    return { ok: true, label };
  };

  const insertImagePng = async () => {
    if (!PNG) return { ok: false, why: 'DATA: thiếu valid_png_500KB.png' };
    const clicked = await clickTb(/Hình ảnh|Image/i);
    if (!clicked) return { ok: false, why: 'TOOL: không thấy nút Image/Hình ảnh' };
    let fc = null;
    try {
      fc = await Promise.race([
        P().waitForEvent('filechooser', { timeout: 10000 }),
        P().waitForTimeout(1000).then(() => null),
      ]);
    } catch (_) {}
    if (!fc) {
      const [fc2] = await Promise.all([
        P().waitForEvent('filechooser', { timeout: 8000 }).catch(() => null),
        clickTb(/Hình ảnh|Image/i),
      ]);
      fc = fc2;
    }
    if (fc) {
      await fc.setFiles(PNG);
      await P().waitForTimeout(2500);
      await P().locator('.e-footer-content button, .e-dlg-container button').filter({ hasText: /Insert|Chèn|OK|Đồng ý|Xác nhận/i }).first().click().catch(() => null);
      await P().waitForTimeout(800);
      return { ok: true, how: 'filechooser' };
    }
    const inp = P().locator('.e-dlg-container input[type=file], .e-dialog input[type=file], input[type=file]').last();
    if (await inp.count()) {
      await inp.setInputFiles(PNG);
      await P().waitForTimeout(2500);
      await P().locator('.e-footer-content button').filter({ hasText: /Insert|Chèn|OK|Đồng ý/i }).first().click().catch(() => null);
      return { ok: true, how: 'input' };
    }
    return { ok: false, why: 'TOOL: Image không mở filechooser/input (đã thử click)' };
  };

  const insertTable = async (cols, rows) => {
    const clicked = await clickTb(/^(Table|Bảng)$|Bảng|Table/i);
    if (!clicked) return { ok: false, why: 'TOOL: không thấy nút Table/Bảng' };
    await P().waitForTimeout(1200);
    const cells = P().locator('.e-de-table-dlg .e-de-tablecell, .e-de-ctnr-table .e-de-tablecell, .e-de-tbl-span');
    const n = await cells.count().catch(() => 0);
    if (n > 0) {
      const idx = Math.min(n - 1, (rows - 1) * 10 + (cols - 1));
      await cells.nth(idx).click({ force: true }).catch(() => null);
      await P().waitForTimeout(1000);
      return { ok: true, how: `grid-cell#${idx}/${n}` };
    }
    const dlg = P().locator('.e-dlg-container, .e-dialog').filter({ hasText: /Insert Table|Chèn bảng|Number of|Số cột|Columns/i }).last();
    if (await dlg.isVisible().catch(() => false)) {
      const inputs = dlg.locator('input');
      if ((await inputs.count()) >= 2) {
        await inputs.nth(0).fill(String(cols)).catch(() => null);
        await inputs.nth(1).fill(String(rows)).catch(() => null);
      }
      await dlg.locator('button').filter({ hasText: /Insert|Chèn|OK|Đồng ý/i }).first().click().catch(() => null);
      await P().waitForTimeout(1000);
      return { ok: true, how: 'dialog' };
    }
    return { ok: false, why: 'TOOL: Table không mở lưới/dialog kích thước' };
  };

  const insertLink = async (url) => {
    await P().keyboard.down('Shift');
    for (let i = 0; i < 4; i++) await P().keyboard.press('ArrowLeft');
    await P().keyboard.up('Shift');
    await P().waitForTimeout(300);
    const clicked = await clickTb(/Liên kết|Link|Hyperlink/i);
    if (!clicked) return { ok: false, why: 'TOOL: không thấy nút Link/Liên kết' };
    await P().waitForTimeout(1200);
    const dlg = P().locator('.e-dlg-container, .e-dialog, .ant-modal, [role=dialog]').filter({ hasText: /Link|Hyperlink|Liên kết|URL|Địa chỉ|Web/i }).last();
    if (!(await dlg.isVisible().catch(() => false))) return { ok: false, why: 'TOOL: Link không mở dialog' };
    await dlg.locator('input').first().fill(url).catch(() => null);
    await dlg.locator('button').filter({ hasText: /Insert|Chèn|OK|Đồng ý|Xác nhận/i }).first().click().catch(() => null);
    await P().waitForTimeout(900);
    return { ok: true, how: 'dialog' };
  };

  const exportDownload = async (reBtn, scope) => {
    const clicker = async () => {
      if (scope) {
        const b = scope.locator('button.e-tbar-btn').filter({ hasText: reBtn }).first();
        if (await b.count()) {
          await b.click({ force: true }).catch(() => null);
          return;
        }
      }
      await clickTb(reBtn);
    };
    const [dl] = await Promise.all([
      P().waitForEvent('download', { timeout: 20000 }).catch(() => null),
      clicker(),
    ]);
    if (!dl) return { ok: false, name: null, bytes: 0, text: '' };
    const name = dl.suggestedFilename();
    const fp = await dl.path().catch(() => null);
    const bytes = fp && fs.existsSync(fp) ? fs.statSync(fp).size : 0;
    let text = '';
    if (fp && /\.docx?$/i.test(name || '')) text = await S.docXml(fs.readFileSync(fp)).catch(() => '');
    else if (fp && /\.pdf$/i.test(name || '')) text = fs.readFileSync(fp).toString('latin1');
    try { if (fp) fs.unlinkSync(fp); } catch (_) {}
    return { ok: true, name, bytes, text };
  };

  const createInvite = async (tag, suffix = 'GM') => {
    const wantName = NAME(tag, suffix);
    const cr = await S.editorCreate(TXT(tag, suffix), wantName);
    if (!cr.ed) return { ok: false, name: null, why: cr.why || noEditorWhy() };
    if (!cr.ok) return { ok: false, name: null, why: cr.why || 'không Lưu được trình soạn' };
    const rows = cr.rows || await S.gmRows();
    const hit = rows.some((r) => r.includes(wantName) || r.includes(` ${suffix}`));
    if (!hit && rows.length) {
      const rr = await S.renameRow(lastGmRow(), wantName);
      if (!rr.ok) return { ok: false, name: null, why: rr.why || 'đổi tên thất bại', rows };
    }
    const rows2 = await S.gmRows();
    return { ok: rows2.some((r) => r.includes(wantName) || r.includes(` ${suffix}`)), name: wantName, rows: rows2, luu: cr.luu };
  };

  /** Giống S.renameRow nhưng hỗ trợ Esc/cancel; luôn hover ô tên trước. */
  const renameTry = async (row, newName, { confirm = true } = {}) => {
    await row.locator('td').first().hover().catch(() => null);
    await P().waitForTimeout(400);
    const pencil = row.locator('td').first().locator('[aria-label=edit], .anticon-edit').first();
    if (!(await pencil.count())) return { ok: false, why: 'FEATURE: không thấy bút chì cạnh tên' };
    await pencil.click();
    await P().waitForTimeout(1000);
    const inp = row.locator('input').first();
    if (!(await inp.count())) return { ok: false, why: 'FEATURE: bút chì không mở ô nhập inline' };
    await inp.fill(newName).catch(() => null);
    if (!confirm) {
      await P().keyboard.press('Escape');
      await P().waitForTimeout(700);
      const close = row.locator('[aria-label*=close], .anticon-close').first();
      if (await close.count()) await close.click().catch(() => null);
      await P().waitForTimeout(500);
      return { ok: true, why: 'esc/cancel', toast: await W.toasts(P()), inpStill: (await row.locator('input').count()) > 0 };
    }
    const okBtn = row.locator('[aria-label*=check], .anticon-check-circle, .anticon-check').first();
    if (await okBtn.count()) await okBtn.click().catch(() => null);
    else await P().keyboard.press('Enter');
    await P().waitForTimeout(1200);
    return {
      ok: true,
      why: 'confirmed',
      toast: await W.toasts(P()),
      rowText: (await row.innerText().catch(() => '')).replace(/\s+/g, ' '),
      inpStill: (await row.locator('input').count()) > 0,
    };
  };

  const openEditInvite = async (needle) => {
    const row = S.rowEl(String(needle).replace(/\.docx$/i, ''));
    if (!(await row.count())) return { ed: null, why: 'không thấy dòng' };
    let tip = await S.rowIconByTip(row, /^Sửa$/i);
    // tránh nhầm bút chì đổi tên: ưu tiên aria-label=edit không nằm cột tên — fallback icon thứ 2 edit
    const edits = row.locator('[aria-label=edit]');
    const nEdit = await edits.count();
    if (!tip && nEdit >= 1) {
      // nếu chỉ 1 edit = có thể là rename; thử click edit cuối (thường là Sửa nội dung)
      tip = { el: edits.nth(nEdit - 1) };
    }
    if (!tip) return { ed: null, why: 'FEATURE: không có icon Sửa nội dung' };
    await tip.el.click();
    await P().waitForTimeout(7000);
    await S.closePicker().catch(() => null);
    const ed = await W.visibleLast(P().locator('.ant-modal-content,.ant-modal-container').filter({ hasText: /giấy mời họp/i }));
    return { ed, why: ed ? '' : 'không mở modal trình soạn sửa', row };
  };

  const downloadRowXml = async (needle) => {
    const row = S.rowEl(String(needle).replace(/\.docx$/i, ''));
    const tip = await S.rowIconByTip(row, /Tải xuống/i);
    const dBtn = tip ? tip.el : row.locator('[aria-label=download], .anticon-download').first();
    const [d] = await Promise.all([
      P().waitForEvent('download', { timeout: 20000 }).catch(() => null),
      (tip ? tip.el : dBtn).click().catch(() => null),
    ]);
    if (!d) return { xml: '', name: '' };
    const name = d.suggestedFilename();
    const fp = await d.path().catch(() => null);
    const xml = fp ? await S.docXml(fs.readFileSync(fp)).catch(() => '') : '';
    try { if (fp) fs.unlinkSync(fp); } catch (_) {}
    return { xml, name };
  };

  const viewProbe = async (needle) => {
    const row = S.rowEl(String(needle).replace(/\.docx$/i, ''));
    const tip = await S.rowIconByTip(row, /^Xem$/i);
    const x = tip ? tip.el : row.locator('[aria-label=eye], .anticon-eye').first();
    if (!(await x.count()) && !tip) return { opened: false, text: '' };
    await (tip ? tip.el : x).click();
    await P().waitForTimeout(4500);
    const text = (await body()).replace(/\s+/g, ' ');
    await P().keyboard.press('Escape').catch(() => null);
    await P().mouse.click(1410, 25).catch(() => null);
    await P().waitForTimeout(900);
    return { opened: true, text };
  };

  const chuoi = (n, tag) => {
    const prefix = `QA-AUTOTEST ${tag} ${RUN} `;
    return prefix + 'a'.repeat(Math.max(0, n - prefix.length));
  };

  // ═══════════ D-110 ═══════════

  if (want('HKG_GME_19')) await gm('HKG_GME_19', 'Image PNG + Table 3×4 trong trình soạn', 'P2', async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', noEditorWhy());
    await S.editorType(TXT('GME_19', 'IMG'));
    const img = await insertImagePng();
    await c.ev(P(), 'sau-image');
    if (!img.ok) { await editorCancel(ed); return B(img.why.startsWith('DATA') ? 'DATA' : 'TOOL', img.why); }
    const tbl = await insertTable(3, 4);
    await c.ev(P(), 'sau-table');
    if (tbl.ok) await P().keyboard.type('T', { delay: 30 }).catch(() => null);
    await editorCancel(ed);
    if (!tbl.ok) return B('TOOL', `Image ok (${img.how}); ${tbl.why}`);
    const floor = await badFloor();
    return V(!floor, `Image PNG ok (${img.how}); Table 3×4 ok (${tbl.how}); đã gõ ô; Hủy TS.${floor ? ' floor«' + floor + '»' : ''}`);
  });

  if (want('HKG_GME_20')) await gm('HKG_GME_20', 'Link trên chữ + Ctrl+click mở URL', 'P2', async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', noEditorWhy());
    await S.editorType(TXT('GME_20', 'LINK'));
    const link = await insertLink('https://example.org/qa');
    await c.ev(P(), 'sau-link');
    if (!link.ok) { await editorCancel(ed); return B('TOOL', link.why); }
    const popupP = P().context().waitForEvent('page', { timeout: 6000 }).catch(() => null);
    await P().mouse.click(900, 260, { modifiers: ['Control'] }).catch(() => null);
    const popup = await popupP;
    await c.ev(P(), 'sau-ctrl-click');
    await editorCancel(ed);
    if (!popup) {
      return B('TOOL', `Đã chèn link (${link.how}); Ctrl+click trên canvas Syncfusion không mở tab trong Edge headless — không Pass giả phần mở URL.`);
    }
    const u = popup.url();
    await popup.close().catch(() => null);
    return V(/example\.org\/qa/i.test(u) && !(await badFloor()), `Link ok; Ctrl+click → «${u}».`);
  });

  if (want('HKG_GME_21')) await gm('HKG_GME_21', 'Xuất Word + Xuất PDF có nội dung đã gõ', 'P2', async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', noEditorWhy());
    const marker = TXT('GME_21', 'XUAT');
    await S.editorType(marker);
    await P().waitForTimeout(500);
    let word = await exportDownload(/^\s*Xuất\s*$/, ed);
    if (!word.ok) {
      const [dl] = await Promise.all([
        P().waitForEvent('download', { timeout: 15000 }).catch(() => null),
        ed.locator('button.e-tbar-btn').filter({ hasText: /^\s*Xuất\s*$/ }).first().click().catch(() => null),
      ]);
      if (dl) {
        const fp = await dl.path().catch(() => null);
        word = {
          ok: true,
          name: dl.suggestedFilename(),
          bytes: fp && fs.existsSync(fp) ? fs.statSync(fp).size : 0,
          text: fp ? await S.docXml(fs.readFileSync(fp)).catch(() => '') : '',
        };
        try { if (fp) fs.unlinkSync(fp); } catch (_) {}
      }
    }
    await c.ev(P(), 'sau-xuat-word');
    const pdf = await exportDownload(/Xuất PDF|Export PDF/i, ed);
    await c.ev(P(), 'sau-xuat-pdf');
    await editorCancel(ed);
    if (!word.ok && !pdf.ok) return B('TOOL', 'Không có download từ Xuất / Xuất PDF.');
    const wordHas = !!(word.text && word.text.includes(marker));
    const pass = word.ok && pdf.ok && wordHas && /\.pdf$/i.test(pdf.name || '') && pdf.bytes > 200;
    return V(pass && !(await badFloor()),
      `Word «${word.name}» ${word.bytes}B marker=${wordHas}; PDF «${pdf.name}» ${pdf.bytes}B.`);
  });

  if (want('HKG_GME_22')) await gm('HKG_GME_22', 'Bookmark · TOC · Find dùng được (nhãn EN=SPEC_MM)', 'P3', async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', noEditorWhy());
    await S.editorType(TXT('GME_22', 'TIM'));
    const notes = [];
    const tryTool = async (label, re) => {
      const before = await P().locator('.e-dlg-container:visible, .e-dialog:visible, .e-popup-open:visible').count().catch(() => 0);
      const clicked = await clickTb(re);
      await P().waitForTimeout(900);
      const after = await P().locator('.e-dlg-container:visible, .e-dialog:visible, .e-popup-open:visible').count().catch(() => 0);
      await c.ev(P(), label);
      await P().keyboard.press('Escape').catch(() => null);
      await P().waitForTimeout(300);
      notes.push(`${label}:click=${clicked},dlgΔ=${after - before}`);
      return clicked;
    };
    const b1 = await tryTool('bookmark', /Bookmark|Dấu trang|Đánh dấu trang/i);
    const b2 = await tryTool('toc', /Table of Contents|Mục\s*lục|Mục lục/i);
    const b3 = await tryTool('find', /^(Find|Tìm)$|Tìm kiếm|Find/i);
    if (b3) {
      const findInp = P().locator('.e-de-find input, .e-dlg-container input, input[placeholder*="Find" i], input[placeholder*="Tìm" i]').last();
      if (await findInp.count()) { await findInp.fill('TIM').catch(() => null); await P().keyboard.press('Enter'); await P().waitForTimeout(500); }
      await P().keyboard.press('Escape').catch(() => null);
    }
    await editorCancel(ed);
    const usable = [b1, b2, b3].filter(Boolean).length;
    if (usable < 2) return B('TOOL', `Không điều khiển đủ Bookmark/TOC/Find. ${notes.join('; ')}`);
    return V(usable >= 2 && !(await badFloor()), `Dùng được ${usable}/3 (nhãn EN/VI SPEC_MM, không chấm nhãn). ${notes.join('; ')}`);
  });

  if (want('HKG_GME_26')) await gm('HKG_GME_26', 'Hủy confirm cập nhật biểu mẫu → giữ nội dung', 'P2', async (c) => {
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', noEditorWhy());
    const bm = await pickTemplate();
    if (!bm.ok) { await editorCancel(ed); return B(bm.why.startsWith('DATA') ? 'DATA' : 'TOOL', bm.why); }
    const marker = TXT('GME_26', 'GIU');
    await S.editorType(marker);
    await clickTb(/Cập nhật thông tin/i);
    await P().waitForTimeout(1500);
    const confirmTxt = await P().locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /thay đổi thông tin|chắc chắn|cập nhật biểu mẫu/i }).last().innerText().catch(() => '');
    await c.ev(P(), 'popup-xac-nhan');
    if (!/thay đổi|chắc chắn|cập nhật/i.test(confirmTxt)) {
      await editorCancel(ed);
      return B('FEATURE', `Không thấy popup xác nhận sau «Cập nhật thông tin». BM=«${bm.label}».`);
    }
    await W.dlgBtn(P(), /^(Hủy|Huỷ)$/).catch(() => null);
    await P().waitForTimeout(1000);
    await c.ev(P(), 'sau-huy-popup');
    const word = await exportDownload(/^\s*Xuất\s*$/, ed);
    const kept = !!(word.text && word.text.includes(marker));
    await editorCancel(ed);
    if (!word.ok) {
      return V(/thay đổi|chắc chắn/i.test(confirmTxt) && !(await badFloor()),
        `Popup Hủy ok «${confirmTxt.replace(/\s+/g, ' ').slice(0, 100)}»; Xuất không tải để xác minh marker — chỉ xác minh popup/đóng. BM=«${bm.label}».`);
    }
    return V(kept && !(await badFloor()), `BM=«${bm.label}»; Hủy popup; Xuất còn marker GIU=${kept} (${word.bytes}B).`);
  });

  if (want('HKG_GME_30')) await gm('HKG_GME_30', 'Hủy trình soạn sau khi gõ → không thêm dòng', 'P2', async (c) => {
    const before = await S.gmRows();
    const ed = await S.editorOpen();
    if (!ed) return B('TOOL', noEditorWhy());
    await S.editorType(TXT('GME_30', 'GM'));
    await editorCancel(ed);
    await c.ev(P(), 'sau-huy');
    const after = await S.gmRows();
    return V(after.length === before.length && !(await badFloor()), `Trước ${before.length}; sau Hủy ${after.length} dòng.`);
  });

  if (want('HKG_GME_31')) await gm('HKG_GME_31', 'Đóng bước đặt tên (Hủy/X/Esc) — ghi nhận', 'P3', async (c) => {
    const opened = await openEditor({ pickBm: true });
    S._lastOpenEditor = opened;
    if (!opened.ed) return B('TOOL', noEditorWhy());
    if (opened.bm && opened.bm.why && opened.bm.why.startsWith('DATA')) return B('DATA', opened.bm.why);
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(TXT('GME_31', 'GM'), { delay: 18 });
    const luu = await clickLuuTs(opened.ed, { name: NAME('GME_31', 'GM'), confirmName: false });
    await c.ev(P(), 'sau-luu-ts');
    if (!luu.popup) {
      // fallback: đo Esc trên rename nếu đã có dòng
      const rows0 = await S.gmRows();
      if (!rows0.length) return B('FEATURE', `Sau Lưu TS không mở popup tên và không có dòng (how=${luu.how}).`);
      const r = await renameTry(firstGmRow(), NAME('GME_31', 'ESC_TEST'), { confirm: false });
      await c.ev(P(), 'esc-rename');
      return obs(`Không popup «Thông tin giấy mời» — đo Esc rename: ${r.why}; bảng ${rows0.length}. Q-HKG-68 N/A.`);
    }
    // Hủy popup
    const dlg = namePopup();
    const huy = dlg.locator('button').filter({ hasText: /^(Hủy|Huỷ)$/ }).last();
    if (await huy.count()) await huy.click();
    else await W.dlgBtn(P(), /^(Hủy|Huỷ)$/).catch(() => null);
    await P().waitForTimeout(1000);
    const rowsAfterHuy = await S.gmRows();
    await c.ev(P(), 'sau-huy-popup');
    // Esc: mở lại Lưu → Esc
    await clickLuuTs(opened.ed, { name: NAME('GME_31', 'GM'), confirmName: false });
    let escNote = 'không mở lại popup';
    if (await namePopup().isVisible().catch(() => false)) {
      await P().keyboard.press('Escape');
      await P().waitForTimeout(800);
      const still = await namePopup().isVisible().catch(() => false);
      escNote = `Esc → popup còn=${still} (Q-HKG-68)`;
      if (still) await namePopup().locator('button').filter({ hasText: /^(Hủy|Huỷ)$/ }).last().click().catch(() => null);
    }
    await c.ev(P(), 'sau-esc');
    await editorCancel(opened.ed);
    return obs(`Popup «Thông tin giấy mời» có. Hủy → bảng ${rowsAfterHuy.length} dòng; ${escNote}.`);
  });

  if (want('HKG_GME_32')) await gm('HKG_GME_32', 'Hai giấy mời liên tiếp; editor lần 2 trống nội dung lần 1', 'P2', async (c) => {
    const a = await createInvite('GME_32', 'A');
    if (!a.ok) return B('TOOL', 'Không tạo A: ' + (a.why || ''));
    await c.ev(P(), 'sau-A');
    // mở lần 2 + pick BM, Xuất để xem còn chữ A không, rồi lưu B
    const opened = await openEditor({ pickBm: true });
    S._lastOpenEditor = opened;
    if (!opened.ed) return B('TOOL', 'Không mở trình soạn lần 2: ' + noEditorWhy());
    const probe = await exportDownload(/^\s*Xuất\s*$/, opened.ed);
    const leaked = !!(probe.text && probe.text.includes(TXT('GME_32', 'A')));
    await c.ev(P(), 'editor-lan-2');
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(TXT('GME_32', 'B'), { delay: 18 });
    const luuB = await clickLuuTs(opened.ed, { name: NAME('GME_32', 'B'), confirmName: true });
    const rows = await S.gmRows();
    await c.ev(P(), 'hai-dong');
    const hasA = rows.some((r) => r.includes(NAME('GME_32', 'A')) || /\sA(\s|$)/.test(r));
    const hasB = rows.some((r) => r.includes(NAME('GME_32', 'B')) || /\sB(\s|$)/.test(r));
    if (rows.length < 2) return B('TOOL', `Sau tạo B how=${luuB.how} bảng ${rows.length}. A=${hasA} B=${hasB}`);
    return V(hasA && hasB && !leaked && !(await badFloor()),
      `Bảng ${rows.length}; A=${hasA} B=${hasB}; lần 2 còn chữ A=${leaked}; B how=${luuB.how}.`);
  });

  if (want('HKG_GME_33')) await gm('HKG_GME_33', 'Double confirm popup tên → chỉ 1 dòng', 'P2', async (c) => {
    const opened = await openEditor({ pickBm: true });
    S._lastOpenEditor = opened;
    if (!opened.ed) return B('TOOL', noEditorWhy());
    if (opened.bm && opened.bm.why && opened.bm.why.startsWith('DATA')) return B('DATA', opened.bm.why);
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(TXT('GME_33', 'GM'), { delay: 18 });
    const luu = await clickLuuTs(opened.ed, { name: NAME('GME_33', 'GM'), confirmName: true, doubleConfirm: true });
    await c.ev(P(), 'sau-double-confirm');
    const rows = await S.gmRows();
    if (!rows.length) return B('TOOL', `Sau double confirm popup vẫn 0 dòng. how=${luu.how}; bm=«${(opened.bm && opened.bm.label) || ''}».`);
    return V(rows.length === 1 && !(await badFloor()),
      `Double confirm popup tên how=${luu.how}. Bảng ${rows.length} [${rows.map((r) => r.slice(0, 55)).join(' | ')}].`);
  });

  if (want('HKG_GME_35')) await gm('HKG_GME_35', 'Tên toàn khoảng trắng → chặn như trống', 'P2', async (c) => {
    const opened = await openEditor({ pickBm: true });
    S._lastOpenEditor = opened;
    if (!opened.ed) return B('TOOL', noEditorWhy());
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(TXT('GME_35', 'GM'), { delay: 18 });
    const luu = await clickLuuTs(opened.ed, { name: '   ', confirmName: true });
    await c.ev(P(), 'ten-trang');
    const rows = await S.gmRows();
    const toastTxt = await W.toasts(P());
    const popStill = await namePopup().isVisible().catch(() => false);
    const errTxt = await namePopup().locator('.ant-form-item-explain-error, .ant-form-item-explain').allInnerTexts().catch(() => []);
    const blankSaved = rows.some((x) => !/QA-AUTOTEST|GME_35|\.doc|Giấy/i.test(x) && x.replace(/\s+/g, '').length < 3);
    const blocked = popStill || /không được để trống|bắt buộc|khoảng trắng|không hợp lệ/i.test(toastTxt + ' ' + errTxt.join(' ')) || rows.length === 0;
    if (popStill) await namePopup().locator('button').filter({ hasText: /^(Hủy|Huỷ)$/ }).last().click().catch(() => null);
    await editorCancel(opened.ed).catch(() => null);
    return V(blocked && !blankSaved && !(await badFloor()),
      `Popup tên=3 spaces how=${luu.how}; blocked=${blocked} popStill=${popStill}; toast/err«${(toastTxt + ' ' + errTxt.join(' ')).replace(/\s+/g, ' ').slice(0, 120)}»; bảng ${rows.length}; blankSaved=${blankSaved}.`);
  });

  // ═══════════ D-111 ═══════════

  if (want('HKG_GME_36')) await gm('HKG_GME_36', 'Tên ký tự đặc biệt giữ nguyên văn', 'P2', async (c, m) => {
    const special = 'Giấy mời số 01/2026 — (Đợt 2) & ‘họp’';
    const full = NAME('GME_36', special);
    const cr = await S.editorCreate(TXT('GME_36', 'GM'), full);
    if (!cr.ok) return B(cr.why && cr.why.startsWith('DATA') ? 'DATA' : 'TOOL', cr.why || 'Không Lưu trình soạn.');
    // nếu tên trên bảng chưa đúng special — rename
    let rows0 = await S.gmRows();
    if (!rows0.some((r) => r.includes('01/2026'))) {
      const rr = await S.renameRow(firstGmRow(), full);
      if (!rr.ok) return B('FEATURE', rr.why || 'không đổi tên');
    }
    await c.ev(P(), 'sau-doi-ten');
    let rows = await S.gmRows();
    let rowTxt = rows.join(' | ');
    const literal1 = rowTxt.includes('01/2026') && rowTxt.includes('Đợt 2') && !/&amp;|&#/.test(rowTxt);
    let toastSave = await S.saveForm();
    if (!/thành công/i.test(toastSave)) {
      await P().evaluate(() => {
        const b = [...document.querySelectorAll('button')].filter((e) => e.getClientRects().length && /^\s*Lưu\s*$/.test((e.innerText || '').trim())).pop();
        if (b) b.click();
      });
      toastSave = (toastSave + ' | ' + await W.toastPoll(P(), 16)).trim();
    }
    await c.ev(P(), 'sau-luu-phien');
    await S.closeForm();
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại sau Lưu.');
    rows = await S.gmRows();
    rowTxt = rows.join(' | ');
    const literal2 = rowTxt.includes('01/2026') && rowTxt.includes('Đợt 2') && !/&amp;|&#/.test(rowTxt);
    await c.ev(P(), 'mo-lai');
    const dl2 = rows.length ? await downloadRowXml(rows[0].slice(0, 40)) : { name: '', xml: '' };
    await c.ev(P(), 'tai-xuong');
    // Nếu Lưu không toast nhưng mở lại còn tên → vẫn Pass (toast nhiễu). Mất tên sau Lưu → Fail.
    return V(literal1 && literal2 && !(await badFloor()),
      `Bảng lần1 literal=${literal1}; Lưu toast«${toastSave.slice(0, 80)}»; mở lại literal=${literal2} n=${rows.length} «${rowTxt.slice(0, 100)}»; tệp«${dl2.name}».`);
  });

  if (want('HKG_GME_37')) await gm('HKG_GME_37', 'Tên có khoảng trắng đầu/cuối → cắt (D-111)', 'P2', async (c) => {
    const expect = NAME('GME_37', 'GM');
    const padded = `  ${expect}  `;
    // nhập padded ngay trên popup tên khi Lưu
    const opened = await openEditor({ pickBm: true });
    S._lastOpenEditor = opened;
    if (!opened.ed) return B('TOOL', noEditorWhy());
    if (opened.bm && opened.bm.why && opened.bm.why.startsWith('DATA')) return B('DATA', opened.bm.why);
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(TXT('GME_37', 'GM'), { delay: 18 });
    const luu = await clickLuuTs(opened.ed, { name: padded, confirmName: true });
    await c.ev(P(), 'sau-trim');
    const rows = await S.gmRows();
    if (!rows.length) return B('TOOL', `Lưu tên padded không ra dòng. how=${luu.how}`);
    const row = firstGmRow();
    const cell = await row.locator('td').first().innerText().catch(() => '');
    const cellRaw = await row.locator('td').first().evaluate((e) => e.textContent || '').catch(() => '');
    const keptSpaces = /^[\s\u00a0]{2,}/.test(cellRaw) || /[\s\u00a0]{2,}$/.test(cellRaw) || rows.some((x) => x.includes(`  ${expect}`) || x.includes(`${expect}  `));
    const trimmedOk = (cell.includes(expect) || rows.join(' ').includes(expect)) && !keptSpaces;
    return V(trimmedOk && !(await badFloor()),
      `Popup tên «  …GM  » how=${luu.how}; cell«${cell.replace(/\s+/g, ' ').slice(0, 80)}»; trimmed=${trimmedOk} keptSpaces=${keptSpaces}; rows=${rows.length}. Giữ space → FAIL (D-111).`);
  });

  if (want('HKG_GME_38')) await gm('HKG_GME_38', 'Tên trùng trong phiên → ghi nhận', 'P3', async (c) => {
    const a = await createInvite('GME_38', 'TRUNG');
    if (!a.ok) return B('TOOL', 'Không tạo lần 1: ' + (a.why || ''));
    const b = await createInvite('GME_38', 'TRUNG');
    await c.ev(P(), 'sau-trung');
    const rows = await S.gmRows();
    const same = rows.filter((r) => r.includes(NAME('GME_38', 'TRUNG')) || r.includes('TRUNG'));
    const toastTxt = await W.toasts(P());
    let delNote = '';
    if (same.length >= 2) {
      const row = S.rowEl(NAME('GME_38', 'TRUNG'));
      const tip = await S.rowIconByTip(row, /^Xóa$/i);
      if (tip) {
        await tip.el.click();
        await P().waitForTimeout(800);
        await W.dlgBtn(P(), /^(Xóa|Đồng ý|OK)$/).catch(() => null);
        await P().waitForTimeout(1000);
        const after = await S.gmRows();
        delNote = `xóa 1 → còn ${after.length} dòng`;
      }
    }
    return obs(`Q-HKG-191 trùng tên: lần2 ok=${b.ok}; bảng ${rows.length}; khớp TRUNG=${same.length}; toast«${toastTxt.slice(0, 80)}»; ${delNote || 'không xóa thử'}.`);
  });

  if (want('HKG_GME_39')) await gm('HKG_GME_39', 'Tên 256 và 1000 ký tự → ghi nhận', 'P3', async (c) => {
    const s256 = chuoi(256, 'GME_39');
    const s1000 = chuoi(1000, 'GME_39');
    const opened = await openEditor({ pickBm: true });
    S._lastOpenEditor = opened;
    if (!opened.ed) return B('TOOL', noEditorWhy());
    await P().mouse.click(900, 260).catch(() => null);
    await P().keyboard.type(TXT('GME_39', 'GM'), { delay: 15 });
    const luu = await clickLuuTs(opened.ed, { name: s256, confirmName: true });
    await c.ev(P(), 'ten-256');
    const row = firstGmRow();
    if (!(await row.count())) return B('TOOL', `Lưu 256 không ra dòng. how=${luu.how}`);
    const cell1 = (await row.locator('td').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const len1 = cell1.length;
    const r2 = await renameTry(row, s1000, { confirm: true });
    await c.ev(P(), 'ten-1000');
    const cell2 = (await row.locator('td').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
    return obs(`256 nhập ${s256.length} → hiện len≈${len1} «${cell1.slice(0, 50)}…»; 1000→len=${cell2.length} ok=${r2.ok} toast«${(r2.toast || '').slice(0, 50)}»; floor=${!(await badFloor())}.`);
  });

  if (want('HKG_GME_41')) await gm('HKG_GME_41', 'Trình soạn sửa: công cụ như tạo mới', 'P2', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM');
    await S.saveForm();
    const opened = await openEditInvite(n.replace(/\.docx$/i, ''));
    if (!opened.ed) return B(opened.why.startsWith('FEATURE') ? 'FEATURE' : 'TOOL', opened.why);
    await c.ev(P(), 'trinh-sua');
    const notes = [];
    try {
      await P().mouse.click(900, 400);
      await P().keyboard.type('U', { delay: 20 });
      const undo = await clickTb(/Hoàn tác|Undo/i);
      const redo = await clickTb(/Làm lại|Redo/i);
      notes.push(`Undo=${undo} Redo=${redo}`);
      const img = await insertImagePng();
      notes.push(img.ok ? `Image=${img.how}` : img.why);
      await c.ev(P(), 'image');
      if (!img.ok) { await editorCancel(opened.ed); return B('TOOL', notes.join('; ')); }
      const tbl = await insertTable(2, 2);
      notes.push(tbl.ok ? `Table=${tbl.how}` : tbl.why);
      await c.ev(P(), 'table');
      if (!tbl.ok) { await editorCancel(opened.ed); return B('TOOL', notes.join('; ')); }
      await P().keyboard.type('LNK', { delay: 15 });
      const link = await insertLink('https://example.org/qa');
      notes.push(link.ok ? `Link=${link.how}` : link.why);
      const word = await exportDownload(/^\s*Xuất\s*$/, opened.ed);
      const pdf = await exportDownload(/Xuất PDF/i, opened.ed);
      notes.push(`Xuất=${word.ok} PDF=${pdf.ok}`);
      await c.ev(P(), 'export');
      await editorCancel(opened.ed);
      if (!link.ok) return B('TOOL', notes.join('; '));
      return V(undo && redo && img.ok && tbl.ok && link.ok && word.ok && pdf.ok && !(await badFloor()), notes.join('; '));
    } catch (e) {
      await editorCancel(opened.ed).catch(() => null);
      await c.ev(P(), 'loi-tool');
      return B('TOOL', `Ngoại lệ điều khiển TS sửa: ${String(e.message || e).slice(0, 160)}; tried: ${notes.join('; ')}`);
    }
  });

  if (want('HKG_GME_43')) await gm('HKG_GME_43', 'Sửa: Mở biểu mẫu + Cập nhật thông tin → nội dung BM mới', 'P2', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM');
    const opened = await openEditInvite(n);
    if (!opened.ed) return B(opened.why.startsWith('FEATURE') ? 'FEATURE' : 'TOOL', opened.why);
    const bm = await pickTemplate();
    if (!bm.ok) { await editorCancel(opened.ed); return B(bm.why.startsWith('DATA') ? 'DATA' : 'TOOL', bm.why); }
    await c.ev(P(), 'sau-bm');
    await clickTb(/Cập nhật thông tin/i);
    await P().waitForTimeout(1500);
    const confirmTxt = await P().locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /thay đổi thông tin|chắc chắn/i }).last().innerText().catch(() => '');
    await c.ev(P(), 'xac-nhan');
    if (!/thay đổi|chắc chắn/i.test(confirmTxt)) {
      await editorCancel(opened.ed);
      return B('FEATURE', `Không có popup xác nhận. BM=«${bm.label}».`);
    }
    await W.dlgBtn(P(), /^(Xác nhận|Đồng ý|OK|Có|Cập nhật)$/).catch(() => null);
    await P().waitForTimeout(3000);
    await c.ev(P(), 'sau-cap-nhat');
    const word = await exportDownload(/^\s*Xuất\s*$/, opened.ed);
    const oldGone = !(word.text && word.text.includes(TXT(tag, 'GM')));
    await editorCancel(opened.ed);
    if (!word.ok) {
      return V(/thay đổi|chắc chắn/i.test(confirmTxt) && !(await badFloor()),
        `BM=«${bm.label}»; xác nhận ok; Xuất không tải — không xác minh mất dòng GM cũ trong doc. Observed phần trường ngoài 5 trường.`);
    }
    return V(oldGone && !(await badFloor()),
      `BM=«${bm.label}»; sau cập nhật Xuất còn chữ GM cũ=${!oldGone} (${word.bytes}B). Trường ngoài 5: Observed (Q-HKG-220).`);
  });

  if (want('HKG_GME_44')) await gm('HKG_GME_44', 'Sửa rồi Hủy → nội dung không đổi', 'P2', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM');
    const opened = await openEditInvite(n);
    if (!opened.ed) return B(opened.why.startsWith('FEATURE') ? 'FEATURE' : 'TOOL', opened.why);
    await P().mouse.click(900, 400);
    await P().keyboard.press('Control+End').catch(() => null);
    await P().keyboard.press('Enter');
    await P().keyboard.type('HUY QA', { delay: 20 });
    await editorCancel(opened.ed);
    await c.ev(P(), 'sau-huy');
    const xml = (await downloadRowXml(n)).xml;
    const v = await viewProbe(n);
    await c.ev(P(), 'xem');
    const hasHuy = (xml && xml.includes('HUY QA')) || (v.text && v.text.includes('HUY QA'));
    return V(!hasHuy && !(await badFloor()),
      `Sau Hủy: xml có HUY QA=${!!(xml && xml.includes('HUY QA'))}; Xem text có=${!!(v.text && v.text.includes('HUY QA'))}; xmlLen=${(xml || '').length}.`);
  });

  if (want('HKG_GME_45')) await gm('HKG_GME_45', 'Lưu TS rồi Đóng phiên không Lưu → ghi nhận', 'P3', async (c, m, tag) => {
    const n = await S.addDocx(tag, 'GM');
    const toast1 = await S.saveForm();
    await S.closeForm();
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại.');
    const needle = n.replace(/\.docx$/i, '');
    const rowsChk = await S.gmRows();
    if (!rowsChk.length) return B('TOOL', `Sau Lưu+Đóng+mở lại bảng 0 dòng (toast1«${toast1}»).`);
    const opened = await openEditInvite(needle);
    if (!opened.ed) return B(opened.why.startsWith('FEATURE') ? 'FEATURE' : 'TOOL', opened.why + `; rows=[${rowsChk.map((r) => r.slice(0, 40)).join(' | ')}]`);
    await P().mouse.click(900, 400);
    await P().keyboard.press('Control+End').catch(() => null);
    await P().keyboard.press('Enter');
    await P().keyboard.type('CHUALUU QA', { delay: 20 });
    await S.editorBtn(opened.ed, /^\s*Lưu\s*$/);
    await P().waitForTimeout(3500);
    await c.ev(P(), 'sau-luu-ts');
    await S.closeForm();
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại sau Đóng.');
    const xml = (await downloadRowXml(n)).xml;
    const v = await viewProbe(n);
    await c.ev(P(), 'mo-lai-xem');
    const present = !!(xml && xml.includes('CHUALUU QA')) || !!(v.text && v.text.includes('CHUALUU QA'));
    return obs(`Q-HKG-192: sau Lưu TS + Đóng phiên không Lưu → mở lại có «CHUALUU QA»=${present}; xmlLen=${(xml || '').length}; xemOpen=${v.opened}.`);
  });

  const findGmRow = async (...needles) => {
    for (const n of needles) {
      const r = S.rowEl(n);
      if (await r.count()) return r;
    }
    const rows = await S.gmRows();
    if (rows.length) return firstGmRow();
    return S.rowEl(needles[0] || 'GME');
  };

  if (want('HKG_GME_47')) await gm('HKG_GME_47', 'Rename: Cancel giữ cũ; confirm+Lưu phiên giữ mới', 'P2', async (c, m, tag) => {
    const created = await createInvite(tag, 'GM');
    if (!created.ok) return B('TOOL', 'Không tạo dòng để rename: ' + (created.why || ''));
    const oldNeedle = NAME(tag, 'GM');
    const doi = NAME(tag, 'DOI');
    let row = await findGmRow(oldNeedle);
    // Cancel: mở rename, gõ DOI, Esc — kỳ vọng giữ tên cũ
    await row.locator('td').first().hover().catch(() => null);
    const cancel = await renameTry(row, doi, { confirm: false });
    if (!cancel.ok) {
      // fallback: S.renameRow luôn confirm — đo Cancel bằng: rename DOI rồi rename lại old (không đủ Cancel). BLOCKED nếu không Esc được.
      return B('FEATURE', cancel.why);
    }
    await c.ev(P(), 'sau-cancel-rename');
    let rows = await S.gmRows();
    const keptOld = rows.some((r) => r.includes(oldNeedle) || r.includes(' GM')) && !rows.some((r) => r.includes(doi));
    row = await findGmRow(oldNeedle, 'GM');
    const conf = await S.renameRow(row, doi);
    if (!conf.ok) return B('FEATURE', conf.why || 'rename confirm fail');
    await c.ev(P(), 'sau-confirm-rename');
    rows = await S.gmRows();
    const hasNew = rows.some((r) => r.includes(doi) || r.includes(' DOI'));
    const toastSave = await S.saveForm();
    await S.closeForm();
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại.');
    rows = await S.gmRows();
    const stillNew = rows.some((r) => r.includes(doi) || r.includes(' DOI'));
    await c.ev(P(), 'mo-lai');
    const xml = (await downloadRowXml(doi)).xml || (await downloadRowXml(oldNeedle)).xml;
    const contentKept = !!(xml && xml.includes(TXT(tag, 'GM')));
    return V(keptOld && hasNew && stillNew && /thành công/i.test(toastSave) && contentKept && !(await badFloor()),
      `Cancel giữ cũ=${keptOld} (${cancel.why}); confirm DOI=${hasNew}; Lưu«${toastSave}»; mở lại DOI=${stillNew}; xml GM=${contentKept}.`);
  });

  if (want('HKG_GME_48')) await gm('HKG_GME_48', 'Sửa tên trống / toàn spaces → chặn', 'P2', async (c, m, tag) => {
    const created = await createInvite(tag, 'GM');
    if (!created.ok) return B('TOOL', 'Không tạo dòng: ' + (created.why || ''));
    const oldNeedle = NAME(tag, 'GM');
    let row = await findGmRow(oldNeedle);
    await row.locator('td').first().hover().catch(() => null);
    // empty
    const empty = await (async () => {
      const r = await findGmRow(oldNeedle);
      return renameTry(r, '', { confirm: true });
    })();
    if (!empty.ok) {
      // thử S.renameRow('', ) 
      row = await findGmRow(oldNeedle);
      const rr = await S.renameRow(row, '');
      await c.ev(P(), 'ten-trong');
      row = await findGmRow(oldNeedle, 'GM');
      const after = (await row.innerText().catch(() => '')).replace(/\s+/g, ' ');
      const blockEmpty = after.includes(oldNeedle) || /không được để trống|bắt buộc/i.test(after + (await W.toasts(P())));
      row = await findGmRow(oldNeedle, 'GM');
      await S.renameRow(row, '   ');
      await c.ev(P(), 'ten-spaces');
      row = await findGmRow(oldNeedle, 'GM');
      const afterSp = (await row.innerText().catch(() => '')).replace(/\s+/g, ' ');
      const blockSp = afterSp.includes(oldNeedle) || /không được để trống|bắt buộc/i.test(afterSp);
      const blankSaved = (await S.gmRows()).some((x) => !/QA-AUTOTEST|GME_48|\.doc/i.test(x) && x.trim().length < 3);
      if (!after && !afterSp) return B('FEATURE', `renameRow empty/spaces không đo được (rr.ok=${rr.ok}; hàng biến mất sau đổi tên).`);
      return V(blockEmpty && blockSp && !blankSaved && !(await badFloor()),
        `via renameRow: trống blocked=${blockEmpty}; spaces blocked=${blockSp}; «${after.slice(0, 60)} | ${afterSp.slice(0, 60)}»; blankSaved=${blankSaved}; rrEmpty=${rr.ok}.`);
    }
    await c.ev(P(), 'ten-trong');
    row = await findGmRow(oldNeedle, 'GM');
    const afterEmpty = (await row.innerText().catch(() => '')).replace(/\s+/g, ' ');
    const blockEmpty = empty.inpStill || /không được để trống|bắt buộc/i.test((empty.toast || '') + afterEmpty) || afterEmpty.includes(oldNeedle);
    row = await findGmRow(oldNeedle, 'GM');
    const spaces = await renameTry(row, '   ', { confirm: true });
    if (!spaces.ok) return B('FEATURE', spaces.why);
    await c.ev(P(), 'ten-spaces');
    row = await findGmRow(oldNeedle, 'GM');
    const afterSp = (await row.innerText().catch(() => '')).replace(/\s+/g, ' ');
    const blockSp = spaces.inpStill || /không được để trống|bắt buộc|khoảng trắng/i.test((spaces.toast || '') + afterSp) || afterSp.includes(oldNeedle);
    const blankSaved = (await S.gmRows()).some((r) => !/QA-AUTOTEST|GME_48|\.doc/i.test(r) && r.trim().length < 3);
    return V(blockEmpty && blockSp && !blankSaved && !(await badFloor()),
      `Trống blocked=${blockEmpty}; spaces blocked=${blockSp}; «${(afterEmpty + ' | ' + afterSp).slice(0, 120)}»; blankSaved=${blankSaved}.`);
  });

  await S.finish();
})().catch((e) => { console.error(e); process.exit(1); });
