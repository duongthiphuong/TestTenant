/**
 * D-112..D-115 probe — GME cases chưa có handler đo được ở run-wave6-gme-p2.js / p2b.js.
 * Skip (đã cover): 92,94,98,125,126,127,129,130,131,132,135
 * Own: 49,75,82,83,89,99,100 · 103–105,108,111–112,114–117 · 118–123,128 · 133,134,136–138
 *
 * GATE: 103/104/105/108/111 cần Lưu khi «Gửi Email» Bật → BLOCKED(GATE) Q-HKG-25 (không Save Email ON).
 * GME_83: D-01 cho phép tải nặng → đo; không chấm SLA (Q-HKG-194).
 *
 *   node --use-system-ca projects/HKG/probe-d112-115.js
 *   node --use-system-ca projects/HKG/probe-d112-115.js HKG_GME_49,HKG_GME_75
 */
const fs = require('fs');
const path = require('path');
const H = require('./w6-gme-p2-lib');
const TC = require('./testcases/imeeting/tc-data/gme.js');
const PR = Object.fromEntries(TC.map((t) => [t.id, t.priority]));
const ERR = /\b50[0-4]\b|Internal Server Error|Exception|stack ?trace|Cannot read/i;

(async () => {
  const S = await H.init('probe-d112-115', ['admin_A']);
  const { W, RUN, V, B, want } = S;
  const P = () => S.page;
  // Giảm modal «phòng trùng giờ»: ưu tiên khung trống (vẫn xử lý «Vẫn lưu» trong safeSave).
  const _seed = S.seed;
  S.seed = async (tag) => {
    try { return await W.seedMeetingFree(S.adm, S.ids, S.tpl, { tag, durMin: 60 }); }
    catch (_) { return _seed(tag); }
  };
  const body = () => W.bodyText(P());
  const NAME = (tag, s) => `QA-AUTOTEST ${tag} ${RUN} ${s}`;
  const evShot = async (c, n) => c.ev(P(), n);
  /** Form «Cập nhật phiên họp» hiện là trang full — không luôn có .ant-modal. */
  const formScope = async () => {
    const d = await S.editDlg();
    if (d) return d;
    if (await P().getByText(/Cập nhật phiên họp|Cập nhật/).first().isVisible().catch(() => false)) return P().locator('body');
    return P().locator('body');
  };
  const safeSave = async () => {
    await P().evaluate(() => {
      const b = [...document.querySelectorAll('button')].filter((x) => x.getClientRects().length && /^\s*Lưu\s*$/.test((x.innerText || '').replace(/\s+/g, ' ').trim())).pop();
      if (b) { b.scrollIntoView({ block: 'center' }); b.click(); }
    });
    await P().waitForTimeout(1200);
    // UI: phòng trùng giờ → modal «Vẫn lưu»
    for (let i = 0; i < 3; i++) {
      const still = P().locator('.ant-modal button, [role=dialog] button').filter({ hasText: /^\s*Vẫn lưu\s*$/ }).last();
      if (await still.isVisible().catch(() => false)) {
        await still.click().catch(() => null);
        await P().waitForTimeout(1000);
      } else break;
    }
    let toast = await W.toastPoll(P(), 20);
    if (!/thành công/i.test(toast)) {
      const b = P().locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last();
      if (await b.count()) await b.click({ force: true }).catch(() => null);
      await P().waitForTimeout(800);
      const still = P().locator('button').filter({ hasText: /^\s*Vẫn lưu\s*$/ }).last();
      if (await still.isVisible().catch(() => false)) await still.click().catch(() => null);
      toast = (toast + ' | ' + await W.toastPoll(P(), 16)).trim();
    }
    return toast;
  };
  const safeClose = async () => {
    await P().evaluate(() => {
      const b = [...document.querySelectorAll('button')].filter((x) => x.getClientRects().length && /^\s*Đóng\s*$/.test((x.innerText || '').trim())).pop();
      if (b) b.click();
    });
    await P().waitForTimeout(1000);
    const ask = await P().locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy|bỏ|thay đổi|lưu/i }).last().innerText().catch(() => '');
    if (ask) { await W.dlgBtn(P(), /^(Xác nhận|Đồng ý|OK|Có|Không lưu|Bỏ qua)$/); await P().waitForTimeout(800); }
    return String(ask || '').replace(/\s+/g, ' ').slice(0, 140);
  };
  const expandGm = async () => {
    await P().locator('.ant-tabs-tab').filter({ hasText: /^\s*Thông tin phiên họp\s*$/ }).first().click().catch(() => null);
    await P().waitForTimeout(400);
    for (let i = 0; i < 10; i++) {
      const vis = await P().getByText(/Kéo thả.*giấy mời|Tạo mới từ biểu mẫu/i).first().isVisible().catch(() => false);
      if (vis) break;
      await P().keyboard.press('PageDown');
      await P().waitForTimeout(120);
    }
    await P().getByText(/Danh sách giấy mời/i).first().scrollIntoViewIfNeeded().catch(() => null);
    await P().waitForTimeout(400);
  };
  const gmRow = (needle) => P().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: needle }).first();
  const gmRows = async () => {
    await P().getByText(/Danh sách giấy mời/i).first().scrollIntoViewIfNeeded().catch(() => null);
    await P().waitForTimeout(300);
    return P().evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr')]
      .map((r) => r.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && /QA-AUTOTEST|\.docx|DOCX|\.pdf|GM\b/i.test(t) && !/Chủ trì|Thư ký|thành viên/i.test(t)));
  };
  const iconOf = (tag, a) => gmRow(tag).locator(`[aria-label=${a}]`).first();
  const rowIcons = async (row) => row.evaluate((r) => [...r.querySelectorAll('[aria-label]')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('aria-label')));
  const rowIconByTip = async (row, re) => {
    await row.scrollIntoViewIfNeeded().catch(() => null);
    const btns = row.locator('button, .anticon, [role=button], span[aria-label]');
    const n = await btns.count();
    for (let i = 0; i < n; i++) {
      const b = btns.nth(i);
      if (!(await b.isVisible().catch(() => false))) continue;
      await b.hover({ timeout: 5000, force: true }).catch(() => null);
      await P().waitForTimeout(500);
      const tip = await P().evaluate(() => [...document.querySelectorAll('.ant-tooltip')].filter((e) => !e.classList.contains('ant-tooltip-hidden') && e.getClientRects().length).map((e) => e.innerText.trim()).join('|'));
      const aria = await b.getAttribute('aria-label').catch(() => '') || '';
      if (re.test(tip) || re.test(aria)) return { el: b, tip: tip || aria };
    }
    // fallback: icon folder/cloud thường dùng cho «Thêm vào thư viện»
    if (/thư viện/i.test(re.source || '')) {
      const fb = row.locator('[aria-label*=folder i], [aria-label*=cloud i], .anticon-folder, .anticon-cloud').first();
      if (await fb.count()) return { el: fb, tip: 'fallback-folder' };
    }
    return null;
  };
  const renameRow = async (row, newName) => {
    const pencil = row.locator('td').first().locator('[aria-label=edit], .anticon-edit').first();
    if (!(await pencil.count())) return { ok: false, why: 'không thấy bút chì' };
    await pencil.click();
    await P().waitForTimeout(800);
    await row.locator('input').first().fill(newName).catch(() => null);
    const ok = row.locator('[aria-label*=check], .anticon-check-circle, .anticon-check').first();
    if (await ok.count()) await ok.click().catch(() => null);
    else await P().keyboard.press('Enter');
    await P().waitForTimeout(1200);
    return { ok: true, why: '' };
  };
  /** Modal «Đưa vào thư viện cá nhân»: ant-select «Chọn thư mục lưu» → Lưu thông tin (TVT putShared pattern). */
  const addGmToPersonalLib = async (tag) => {
    const addLib = gmRow(tag).locator('[aria-label="Thêm vào thư viện cá nhân"], button[aria-label=folder]').first();
    if (!(await addLib.count())) {
      const tip = await rowIconByTip(gmRow(tag), /thư viện/i);
      if (!tip) return { ok: false, toast: '', why: `Không thấy «Thêm vào thư viện cá nhân» (icons: ${(await rowIcons(gmRow(tag))).join(', ')})` };
      await tip.el.click({ force: true, timeout: 15000 });
    } else {
      await addLib.click({ force: true, timeout: 15000 });
    }
    await P().waitForTimeout(1500);
    const m0 = P().locator('.ant-modal:visible').filter({ hasText: /Đưa vào thư viện cá nhân/i }).last();
    if (!(await m0.count()) || !(await m0.isVisible().catch(() => false))) {
      return { ok: false, toast: '', why: 'Không mở modal «Đưa vào thư viện cá nhân».' };
    }
    // Tránh ant-select phân trang «7 / trang» — chọn đúng ô placeholder «Chọn thư mục»
    let sel = m0.locator('.ant-form-item').filter({ hasText: /^\s*Chọn thư mục lưu/i }).locator('.ant-select').first();
    if (!(await sel.count())) sel = m0.locator('.ant-select').filter({ hasText: /^\s*Chọn thư mục\s*$/i }).first();
    if (!(await sel.count())) sel = m0.locator('.ant-select').filter({ hasText: /Chọn thư mục/i }).filter({ hasNotText: /trang/i }).first();
    if (!(await sel.count())) {
      const n = await m0.locator('.ant-select').count();
      for (let i = 0; i < n; i++) {
        const cand = m0.locator('.ant-select').nth(i);
        const t = (await cand.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
        if (/\/\s*trang|^\d+\s*\/\s*trang/i.test(t)) continue;
        if (/Chọn thư mục/i.test(t)) { sel = cand; break; }
      }
    }
    if (!(await sel.count())) {
      const texts = await m0.locator('.ant-select').evaluateAll((els) => els.map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()));
      return { ok: false, toast: '', why: `Modal không có ant-select «Chọn thư mục lưu». selects=[${texts.join(' || ')}]` };
    }
    await sel.click({ force: true }).catch(() => null);
    await P().waitForTimeout(1500);
    const dd = P().locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden), .ant-tree-select-dropdown:not(.ant-select-dropdown-hidden)').last();
    const opts = await dd.locator('[title], .ant-select-tree-node-content-wrapper, .ant-select-item, .ant-select-tree-title, .ant-tree-title')
      .evaluateAll((els) => els.map((e) => (e.getAttribute('title') || e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean))
      .catch(() => []);
    // bỏ option page-size nếu lỡ mở nhầm
    const cleanOpts = opts.filter((x) => !/\/\s*trang|^\d+$/i.test(x));
    const prefer = [/Tài liệu của tôi/i, /Thư mục gốc/i, /Thư viện cá nhân/i, /Personal/i];
    let picked = '';
    for (const re of prefer) {
      const hit = dd.locator('[title], .ant-select-tree-node-content-wrapper, .ant-select-item, .ant-select-tree-title, .ant-tree-title').filter({ hasText: re }).first();
      if (await hit.count()) {
        picked = (await hit.innerText().catch(() => re.source)).replace(/\s+/g, ' ').trim();
        await hit.click({ force: true }).catch(() => null);
        break;
      }
    }
    if (!picked) {
      const first = dd.locator('.ant-select-tree-node-content-wrapper, .ant-select-item-option, .ant-select-tree-title, .ant-tree-title')
        .filter({ hasNotText: /\/\s*trang/i }).first();
      if (await first.count()) {
        picked = (await first.innerText().catch(() => 'first')).replace(/\s+/g, ' ').trim();
        if (!/\/\s*trang/i.test(picked)) await first.click({ force: true }).catch(() => null);
        else picked = '';
      }
    }
    if (!picked && cleanOpts.length) {
      return { ok: false, toast: '', why: `Có options thư mục nhưng click miss. Options=[${cleanOpts.slice(0, 12).join(' | ')}]` };
    }
    await P().waitForTimeout(800);
    if (!picked) {
      await m0.locator('button').filter({ hasText: /Đóng|Hủy|Close/i }).first().click().catch(async () => {
        await m0.locator('[aria-label=Close], .ant-modal-close').first().click().catch(() => null);
      });
      return { ok: false, toast: '', why: `Không chọn được thư mục. Options=[${opts.slice(0, 12).join(' | ')}]` };
    }
    await m0.locator('button').filter({ hasText: /^\s*Lưu thông tin\s*$/ }).last().click({ force: true }).catch(() => null);
    const toast = await W.toastPoll(P(), 20);
    await P().waitForTimeout(800);
    const still = await m0.isVisible().catch(() => false);
    if (still && !/thành công|đã thêm/i.test(toast)) {
      await m0.locator('.ant-modal-close, [aria-label=Close]').first().click().catch(() => null);
      await P().waitForTimeout(500);
    }
    return {
      ok: /thành công|đã thêm/i.test(toast),
      toast,
      why: `folder=«${picked}»; opts=[${opts.slice(0, 8).join(' | ')}]`,
    };
  };
  /** Tải GM qua dropzone input[type=file] (UI full-page không còn modal «Thêm giấy mời»). */
  const addGmDocx = async (tag, suffix = 'GM') => {
    const name = NAME(tag, `${suffix}.docx`);
    const buf = await S.docxBuf(tag, suffix);
    await expandGm();
    const nInp = await P().locator('input[type=file]').count();
    if (!nInp) {
      const err = new Error('UPLOAD_GM_FAIL: không có input[type=file]');
      err.blocked = 'TOOL';
      throw err;
    }
    const tmp = path.join(S.R.OUT, name);
    fs.writeFileSync(tmp, buf);
    await P().locator('input[type=file]').last().setInputFiles(tmp);
    await P().waitForTimeout(4000);
    try { fs.unlinkSync(tmp); } catch (_) {}
    const added = await P().evaluate((needle) => {
      const rows = [...document.querySelectorAll('.ant-table-tbody tr')].map((r) => r.innerText.replace(/\s+/g, ' ').trim());
      return { toast: /Đã thêm \d+ giấy mời/i.test(document.body.innerText), hit: rows.some((r) => r.includes(needle)), rows: rows.filter((r) => /docx|DOCX|QA-AUTOTEST/i.test(r)).slice(0, 5) };
    }, `${tag} ${RUN}`);
    if (!added.hit && !added.toast) {
      const err = new Error(`UPLOAD_GM_FAIL toast=${added.toast} rows=${JSON.stringify(added.rows)}`);
      err.blocked = 'TOOL';
      throw err;
    }
    return name;
  };
  const closePrev = async () => {
    await P().keyboard.press('Escape').catch(() => null);
    await P().waitForTimeout(800);
    if (!(await S.editDlg()) && !(await P().getByText(/Danh sách giấy mời|Cấu hình nâng cao/).first().isVisible().catch(() => false))) {
      await P().mouse.click(1410, 25).catch(() => null);
      await P().waitForTimeout(800);
    }
  };

  /** UI hiện «Gửi Email thông báo» — lib cũ neo /Gửi Email\\s*$/ nên miss. */
  const emailFind = async () => P().evaluate(() => {
    const s = [...document.querySelectorAll('.ant-switch')].filter((x) => x.getClientRects().length).find((x) => {
      let p = x;
      for (let i = 0; i < 5 && p.parentElement; i++) p = p.parentElement;
      return /Gửi Email/i.test(p.innerText || '');
    });
    if (!s) return null;
    s.setAttribute('data-qa-email', '1');
    return s.getAttribute('aria-checked') === 'true';
  });
  const emailToggle = async () => {
    await emailFind();
    await P().evaluate(() => { const s = document.querySelector('[data-qa-email="1"]'); if (s) s.click(); });
    await P().waitForTimeout(1500);
  };
  const emailOn = async () => {
    await expandGm();
    await P().getByText(/Cấu hình gửi Email|Gửi Email/i).first().scrollIntoViewIfNeeded().catch(() => null);
    await P().waitForTimeout(500);
    let st = await emailFind();
    if (st === null) return false;
    if (st === false) await emailToggle();
    st = await emailFind();
    await P().locator('#emailSubject').first().scrollIntoViewIfNeeded().catch(() => null);
    return st === true;
  };
  /** Case email: Bật Gửi Email; cuối TẮT (không Lưu). */
  const em = (id, title, fn) => S.gm(id, title, PR[id], async (c, m, tag) => {
    const on = await emailOn();
    if (!on) return B('TOOL', 'Không bật được công tắc «Gửi Email» / «Gửi Email thông báo».');
    let out;
    try { out = await fn(c, m, tag); }
    finally {
      const st = await emailFind();
      if (st === true) await emailToggle().catch(() => null);
    }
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
  const popItems = () => P().evaluate(() => [...document.querySelectorAll('.e-rte-dropdown-popup.e-popup-open li, .e-dropdown-popup.e-popup-open li, .e-popup-open .e-item')]
    .filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
  const popPick = async (re) => {
    const it = await W.visibleLast(P().locator('.e-popup-open li, .e-popup-open .e-item').filter({ hasText: re }));
    if (!it) return false;
    await it.click().catch(() => null);
    await P().waitForTimeout(700);
    return true;
  };
  const focusRte = async () => { await S.rte().click(); await P().waitForTimeout(300); };
  const typeRte = async (t) => { await focusRte(); await P().keyboard.type(t, { delay: 12 }); };
  const html = () => S.rteHtml();
  const tbTitles = () => P().evaluate(() => [...document.querySelectorAll('#email-Content-id_toolbar .e-toolbar-item')]
    .filter((e) => e.getClientRects().length).map((e) => e.getAttribute('title') || '').filter(Boolean));

  const sideOpen = async () => {
    await P().getByText(/Chọn mẫu Email|Chọn mẫu email/i).first().scrollIntoViewIfNeeded().catch(() => null);
    await P().waitForTimeout(400);
    const clicked = await W.clickText(P(), /Chọn mẫu Email/i, 'button, a, span');
    if (!clicked) return null;
    await P().waitForTimeout(2500);
    // UI: .ant-drawer.email-template-drawer (không phải .ant-drawer-content)
    const d = await W.visibleLast(P().locator('.ant-drawer.email-template-drawer, .email-template-drawer, .ant-drawer-content, .ant-drawer').filter({ hasText: /Chọn mẫu Email|mẫu email/i }));
    if (d) return d;
    return W.visibleLast(P().locator('.ant-drawer-body').filter({ hasText: /Mẫu email|Người tạo/i }));
  };
  const sideClose = async (side) => {
    if (!side) return;
    const btn = side.locator('button').filter({ hasText: /^\s*(Đóng|Hủy|Huỷ)\s*$/ }).first();
    if (await btn.count()) await btn.click().catch(() => null);
    else await P().keyboard.press('Escape').catch(() => null);
    await P().waitForTimeout(1000);
  };
  const sideSearch = async (side, q) => {
    const inp = side.locator('input[type=search], input[placeholder*="Tìm" i], .ant-drawer-body input, input').first();
    if (!(await inp.count())) return;
    await inp.fill('');
    await inp.fill(q);
    await inp.press('Enter');
    await P().waitForTimeout(1800);
  };
  const sideList = async (side) => side.evaluate((el) => {
    // UI drawer: thẻ mẫu dạng «Mẫu email … Người tạo: …»
    let rows = [...el.querySelectorAll('.ant-list-item, tr.ant-table-row, .ant-card, [class*=template], .email-template-drawer-body > div, .ant-drawer-body > div > div')]
      .filter((e) => e.getClientRects().length)
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && /Mẫu email|Người tạo/i.test(t) && t.length < 200);
    if (!rows.length) {
      const body = (el.querySelector('.ant-drawer-body, .email-template-drawer-body') || el).innerText || '';
      const parts = body.split(/(?=Mẫu email)/i).map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => /^Mẫu email/i.test(s));
      rows = parts;
    }
    rows = [...new Set(rows)];
    const searchEl = el.querySelector('input[type=search], input[placeholder*="Tìm" i], input');
    const search = searchEl ? searchEl.value || '' : '';
    const empty = /Không tìm thấy mẫu email/i.test(el.innerText);
    const eye = [...el.querySelectorAll('[aria-label*=eye i], [aria-label*=xem i], .anticon-eye, button')].filter((e) => e.getClientRects().length && /eye|xem/i.test((e.getAttribute('aria-label') || e.className || '') + (e.innerText || ''))).length;
    return { rows, n: rows.length, search, empty, eye, slice: el.innerText.replace(/\s+/g, ' ').slice(0, 240) };
  });
  const pickFirstMau = async (side) => {
    const card = side.locator('.ant-drawer-body, .email-template-drawer-body').getByText(/Mẫu email/i).first();
    if (await card.count()) {
      await card.click({ force: true });
      await P().waitForTimeout(800);
      return { how: 'card', ok: true };
    }
    return { how: 'none', ok: false };
  };
  const pickMauByIndex = async (side, idx) => {
    const cards = side.locator('.ant-drawer-body, .email-template-drawer-body').getByText(/Mẫu email/i);
    // getByText may match many; click nth unique card via evaluate
    const ok = await side.evaluate((el, i) => {
      const nodes = [...el.querySelectorAll('.ant-drawer-body *, .email-template-drawer-body *')]
        .filter((e) => e.children.length === 0 && /^Mẫu email/i.test((e.innerText || '').trim()));
      // unique parents
      const cards = [];
      for (const n of [...el.querySelectorAll('div')]) {
        const t = (n.innerText || '').replace(/\s+/g, ' ').trim();
        if (/^Mẫu email/i.test(t) && t.length < 120 && n.getClientRects().length) cards.push(n);
      }
      const uniq = cards.filter((c, ix, arr) => arr.findIndex((x) => x.innerText === c.innerText) === ix);
      if (!uniq[i]) return false;
      uniq[i].click();
      return true;
    }, idx);
    await P().waitForTimeout(1000);
    return ok;
  };
  const confirmMauIfAny = async () => {
    const conf = P().locator('.ant-drawer-footer button, .email-template-drawer button, .ant-drawer button').filter({ hasText: /^\s*(Xác nhận|Đồng ý|OK|Áp dụng)\s*$/ }).last();
    if (await conf.count()) { await conf.click({ force: true }).catch(() => null); await P().waitForTimeout(1500); return true; }
    return false;
  };
  const mauTitles = async (side) => {
    const info = await sideList(side);
    return info.rows.map((r) => r.split('\n')[0] || r).map((r) => r.slice(0, 120));
  };

  const gateMailSave = (id, title) => {
    if (!want(id)) return;
    S.R.results.push({
      id, title, priority: PR[id] || 'P2', status: 'BLOCKED', cause: 'GATE', blockedCause: 'GATE',
      actual: 'BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON.',
      evidence: [],
    });
    console.log(`[BLOCKED] ${id} — GATE Q-HKG-25`);
  };

  // ═══════════ D-112 ═══════════
  if (want('HKG_GME_49')) await S.gm('HKG_GME_49', 'Sửa tên rồi «Đóng» form phiên không Lưu → tên cũ (D-112)', PR.HKG_GME_49, async (c, m, tag) => {
    const oldName = await addGmDocx(tag, 'GM');
    await expandGm();
    await evShot(c, 'sau-upload');
    const rows0 = await gmRows();
    if (!rows0.length) return B('TOOL', 'Sau tải lên không thấy dòng GM.');
    const toast = await safeSave();
    await evShot(c, 'sau-luu');
    if (!/thành công/i.test(toast)) return B('TOOL', `Lưu GM không toast thành công: «${toast}». rows=${rows0.join(' | ')}`);
    await safeClose();
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form sau Lưu.');
    await expandGm();
    const newName = NAME(tag, 'DOI');
    await gmRow(tag).scrollIntoViewIfNeeded().catch(() => null);
    const rr = await renameRow(gmRow(tag), newName);
    await evShot(c, 'buoc6-doi-ten');
    const ask = await safeClose();
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại sau Đóng không Lưu.');
    await expandGm();
    const rows = await gmRows();
    await evShot(c, 'buoc8-mo-lai');
    const hasOld = rows.some((r) => r.includes(oldName.replace(/\.docx$/, '')) || r.includes(`${tag} ${RUN} GM`));
    const hasNew = rows.some((r) => r.includes('DOI'));
    return V(rr.ok && hasOld && !hasNew,
      `Lưu lần 1 «${toast}»; rename ok=${rr.ok}${rr.why ? ' (' + rr.why + ')' : ''}; Đóng ask «${ask.slice(0, 80)}»; mở lại dòng: [${rows.map((r) => r.slice(0, 70)).join(' | ')}] — giữ tên cũ=${hasOld}, hiện tên mới=${hasNew} (D-112: tên mới = FAIL).`);
  });

  if (want('HKG_GME_75')) await S.gm('HKG_GME_75', 'Xóa tệp gốc TV sau chọn → giấy mời phiên còn xem (D-112 / Q-HKG-145)', PR.HKG_GME_75, async (c, m, tag) => {
    await addGmDocx(tag, 'GM');
    let toast0 = await safeSave();
    if (!/thành công/i.test(toast0)) return B('TOOL', `Lưu GM trước thêm TV thất bại: «${toast0}»`);
    await expandGm();
    const tv = await addGmToPersonalLib(tag);
    await evShot(c, 'them-tv');
    if (!tv.ok) return B('TOOL', `Thêm TV thất bại: toast «${tv.toast.slice(0, 100)}»; ${tv.why}`);
    const toastTv = tv.toast;
    await iconOf(tag, 'delete').click({ force: true, timeout: 15000 });
    await P().waitForTimeout(1000);
    await W.dlgBtn(P(), /^(Xóa|Đồng ý|OK)$/);
    await P().waitForTimeout(1200);
    const pickBtn = P().locator('button, a, span').filter({ hasText: /Chọn từ thư viện tài liệu|Chọn từ thư viện/i }).first();
    if (!(await pickBtn.count())) return B('FEATURE', 'Không thấy «Chọn từ thư viện tài liệu».');
    await pickBtn.click({ force: true, timeout: 15000 });
    await P().waitForTimeout(3500);
    await evShot(c, 'popup-tv');
    const pop = P().locator('.ant-modal:visible, .ant-drawer-content:visible, .e-dialog:visible').last();
    await pop.getByText('Thư viện cá nhân').first().click({ force: true }).catch(() => null);
    await P().waitForTimeout(1500);
    const mine = pop.locator('.e-row, tr, .ant-table-row').filter({ hasText: /Tài liệu của tôi/i }).first();
    if (await mine.count()) { await mine.dblclick().catch(() => null); await P().waitForTimeout(2000); }
    const row = pop.locator('.e-row, tr.ant-table-row, .ant-list-item').filter({ hasText: `${tag} ${RUN}` }).first();
    if (!(await row.count())) return B('DATA', `Không thấy tệp «${tag} ${RUN}» trong picker sau thêm TV. Toast TV «${toastTv.slice(0, 100)}»; ${tv.why}`);
    await row.locator('.e-checkbox-wrapper, input[type=checkbox]').first().click({ force: true }).catch(async () => { await row.click({ force: true }); });
    await P().waitForTimeout(600);
    const conf = P().locator('#document-library-select-file_tb_comfirmselectfile, button').filter({ hasText: /Xác nhận|Chọn file|OK/i }).last();
    await conf.click({ force: true }).catch(() => null);
    await P().waitForTimeout(2500);
    const toast = await safeSave();
    await safeClose();
    const lib = await P().context().newPage();
    let libDel = '';
    try {
      await W.sfOpen(lib);
      await W.sfEnter(lib, 'Thư viện cá nhân');
      let names = await W.sfRowNames(lib);
      if (!names.some((x) => x.includes(`${tag} ${RUN}`)) && names.some((x) => /Tài liệu của tôi/.test(x))) {
        await W.sfEnter(lib, 'Tài liệu của tôi');
        names = await W.sfRowNames(lib);
      }
      if (names.some((x) => x.includes(`${tag} ${RUN}`))) {
        libDel = await W.sfDeleteRow(lib, `QA-AUTOTEST ${tag} ${RUN}`);
        await W.sfTool(lib, /Làm mới/);
        await lib.waitForTimeout(1500);
      } else libDel = 'không thấy tệp để xóa';
      await c.ev(lib, 'sau-xoa-tv');
    } finally { await lib.close().catch(() => null); }
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form sau xóa TV.');
    const rows = await gmRows();
    const still = rows.some((r) => r.includes(`${tag} ${RUN}`));
    let xemOk = false, taiOk = false, xemErr = false;
    if (still) {
      const eye = iconOf(tag, 'eye');
      if (await eye.count()) {
        await eye.click();
        await P().waitForTimeout(6500);
        const t = await body();
        xemErr = ERR.test(t);
        xemOk = !xemErr && (await P().locator('canvas, iframe, img').count()) >= 0;
        await evShot(c, 'xem-sau-xoa-tv');
        await closePrev();
      }
      const [d] = await Promise.all([
        P().waitForEvent('download', { timeout: 20000 }).catch(() => null),
        iconOf(tag, 'download').click().catch(() => null),
      ]);
      taiOk = !!d;
    }
    await evShot(c, 'ket-thuc');
    const pass = /thành công/i.test(toast) && still && xemOk && !xemErr;
    return V(pass,
      `Toast TV «${toastTv.slice(0, 80)}» (${tv.why}); Lưu «${toast}»; xóa TV: ${libDel}; dòng GM còn=${still}; xem ok=${xemOk} err=${xemErr}; tải=${taiOk}. GHI Q-HKG-145: giấy mời chọn từ TV ${still && xemOk ? 'còn xem sau xóa gốc → nghi bản sao' : still ? 'còn dòng nhưng xem lỗi → nghi liên kết/hỏng' : 'mất dòng → nghi liên kết'}.`);
  });

  if (want('HKG_GME_82')) await S.gm('HKG_GME_82', 'Fullscreen comment/sửa — ghi nhận hiện/vắng (D-112)', PR.HKG_GME_82, async (c, m, tag) => {
    await addGmDocx(tag, 'GM');
    const tSave = await safeSave();
    if (!/thành công/i.test(tSave)) return B('TOOL', `Lưu trước xem fullscreen thất bại: «${tSave}»`);
    await expandGm();
    await iconOf(tag, 'eye').click();
    await P().waitForTimeout(5500);
    await evShot(c, 'xem-truoc');
    const fsBtn = P().locator('[aria-label*=fullscreen i], [aria-label*=expand i], [aria-label*=arrows-alt i]').last();
    if (!(await fsBtn.count())) {
      await closePrev();
      return { status: 'OBSERVED', actual: 'Không thấy icon toàn màn hình ở xem trước — không đo được comment/sửa fullscreen. Q-HKG-193 ghi nhận.' };
    }
    await fsBtn.click().catch(() => null);
    await P().waitForTimeout(3500);
    await evShot(c, 'fullscreen');
    const found = await P().evaluate(() => {
      const labels = [...document.querySelectorAll('button, [aria-label], [title], .e-tbar-btn, .e-toolbar-item')]
        .filter((e) => e.getClientRects().length)
        .map((e) => (e.getAttribute('aria-label') || e.getAttribute('title') || e.innerText || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      const hit = labels.filter((x) => /comment|chú thích|ghi chú|annotate|edit|chỉnh sửa|sửa|lưu|save/i.test(x));
      return { labels: [...new Set(labels)].slice(0, 40), hit };
    });
    await closePrev();
    return {
      status: 'OBSERVED',
      actual: `Fullscreen: có chức năng comment/sửa/lưu = ${found.hit.length ? 'CÓ [' + found.hit.join(' | ') + ']' : 'KHÔNG thấy'}. Toolbar/labels: ${found.labels.join(' · ')}. Q-HKG-193 ghi nhận hiện/vắng.`,
    };
  });

  if (want('HKG_GME_83')) await S.gm('HKG_GME_83', 'Xem trước GM 45–50MB — ghi thời gian (D-01 + D-112)', PR.HKG_GME_83, async (c, m, tag) => {
    // D-01: môi trường test được chạy case tải nặng
    const MIN = 47185920, MAX = 50000000;
    const name = NAME(tag, 'GM.docx');
    const heavyPath = path.join(S.R.OUT, name);
    const z = new W.JSZip();
    z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="bin" ContentType="application/octet-stream"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Giấy mời QA ${tag} ${RUN} GM heavy</w:t></w:r></w:p></w:body></w:document>`);
    // STORE zip + overhead Content_Types → pad ~47.2MiB để tổng nằm trong 45–50MB
    z.file('word/media/pad.bin', Buffer.alloc(Math.floor(47.2 * 1024 * 1024), 0x41));
    const buf = await z.generateAsync({ type: 'nodebuffer', compression: 'STORE' });
    fs.writeFileSync(heavyPath, buf);
    let sz = fs.statSync(heavyPath).size;
    if (sz < MIN) {
      // bổ sung padding thô vào cuối file zip (vẫn mở được nếu không phá EOCD — an toàn hơn: sinh lại)
      const need = MIN + 1024 * 100 - sz;
      z.file('word/media/pad2.bin', Buffer.alloc(Math.max(need, 1024), 0x42));
      const buf2 = await z.generateAsync({ type: 'nodebuffer', compression: 'STORE' });
      fs.writeFileSync(heavyPath, buf2);
      sz = fs.statSync(heavyPath).size;
    }
    if (sz < MIN || sz > MAX) {
      try { fs.unlinkSync(heavyPath); } catch (_) {}
      return B('TOOL', `Sinh tệp ${sz} B ngoài khoảng ${MIN}–${MAX}; không upload.`);
    }
    await expandGm();
    const input = P().locator('input[type=file]').last();
    await input.waitFor({ state: 'attached', timeout: 20000 });
    try { await input.setInputFiles(heavyPath); } catch (e) {
      try { fs.unlinkSync(heavyPath); } catch (_) {}
      return B('ENV', `Không setInputFiles tệp ${sz} B: ${String(e.message).slice(0, 120)}`);
    }
    await P().waitForFunction(() => /Đã thêm \d+ giấy mời|Không đúng định dạng|tối đa|50\s*MB/i.test(document.body.innerText), null, { timeout: 120000 }).catch(() => null);
    await P().waitForTimeout(3000);
    const conf = P().locator('.ant-modal button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last();
    if (await conf.count()) { await conf.click().catch(() => null); await P().waitForTimeout(4000); }
    let rowsH = await gmRows();
    for (let i = 0; i < 10 && !rowsH.some((r) => r.includes(tag) || r.includes('GM')); i++) {
      await P().waitForTimeout(2000);
      rowsH = await gmRows();
    }
    if (!rowsH.some((r) => r.includes(tag) || r.includes('GM'))) {
      try { fs.unlinkSync(heavyPath); } catch (_) {}
      return B('ENV', `Sau upload ${sz} B không thấy dòng GM (toast «${(await W.toasts(P())).slice(0, 120)}»). Có thể chặn dung lượng.`);
    }
    const tHeavy = await safeSave();
    if (!/thành công/i.test(tHeavy)) {
      try { fs.unlinkSync(heavyPath); } catch (_) {}
      return B('ENV', `Lưu GM 45–50MB thất bại: «${tHeavy}»`);
    }
    await expandGm();
    await gmRow(tag).scrollIntoViewIfNeeded().catch(() => null);
    const times = [];
    for (let i = 0; i < 3; i++) {
      const eye = iconOf(tag, 'eye');
      if (!(await eye.count())) {
        try { fs.unlinkSync(heavyPath); } catch (_) {}
        return B('TOOL', `Không thấy icon Xem sau Lưu heavy (lần ${i + 1}). rows=${(await gmRows()).join(' | ')}`);
      }
      const t0 = Date.now();
      try {
        await eye.click({ force: true, timeout: 60000 });
      } catch (e) {
        try { fs.unlinkSync(heavyPath); } catch (_) {}
        return B('ENV', `Click Xem GM ${sz} B lần ${i + 1} timeout: ${String(e.message).slice(0, 120)}`);
      }
      await P().waitForFunction(() => {
        const bad = /50[0-4]|Internal Server Error|Exception/i.test(document.body.innerText);
        const ok = document.querySelectorAll('canvas').length > 0 || document.querySelectorAll('iframe').length > 0 || /Tải xuống/.test(document.body.innerText);
        return bad || ok;
      }, null, { timeout: 180000 }).catch(() => null);
      const ms = Date.now() - t0;
      const t = await body();
      const fail = ERR.test(t) || /trắng|không có dữ liệu/i.test(t);
      times.push({ i: i + 1, sec: +(ms / 1000).toFixed(1), fail });
      await evShot(c, `xem-${i + 1}`);
      await closePrev();
      await P().waitForTimeout(800);
    }
    try { fs.unlinkSync(heavyPath); } catch (_) {}
    if (times.some((x) => x.fail)) return V(false, `Tệp ${sz} B; 3 lần xem: ${times.map((x) => `#${x.i}=${x.sec}s fail=${x.fail}`).join('; ')} — treo/5xx/trắng → FAIL sàn.`);
    return {
      status: 'OBSERVED',
      actual: `D-01 OK tải nặng. Tệp ${sz} B (~${(sz / 1048576).toFixed(1)} MiB). Thời gian hiện trang đầu (giây): ${times.map((x) => x.sec).join(', ')}. Không chấm SLA tới Q-HKG-194.`,
    };
  });

  if (want('HKG_GME_89')) await S.gm('HKG_GME_89', 'Xóa GM phiên sau thêm TV → tệp TV còn (D-112 / Q-HKG-145)', PR.HKG_GME_89, async (c, m, tag) => {
    await addGmDocx(tag, 'GM');
    let toast0 = await safeSave();
    if (!/thành công/i.test(toast0)) return B('TOOL', `Lưu GM trước thêm TV thất bại: «${toast0}»`);
    await expandGm();
    const tv = await addGmToPersonalLib(tag);
    await evShot(c, 'them-tv');
    if (!tv.ok) return B('TOOL', `Thêm TV thất bại: toast «${tv.toast.slice(0, 100)}»; ${tv.why}`);
    const toastTv = tv.toast;
    await iconOf(tag, 'delete').click({ force: true, timeout: 15000 });
    await P().waitForTimeout(1000);
    await W.dlgBtn(P(), /^(Xóa|Đồng ý|OK)$/);
    await P().waitForTimeout(1000);
    const toast = await safeSave();
    await safeClose();
    const lib = await P().context().newPage();
    let found = 'không thấy', clean = '';
    try {
      await W.sfOpen(lib);
      await W.sfEnter(lib, 'Thư viện cá nhân');
      let names = await W.sfRowNames(lib);
      let where = 'Thư viện cá nhân';
      if (!names.some((x) => x.includes(`${tag} ${RUN}`)) && names.some((x) => /Tài liệu của tôi/.test(x))) {
        await W.sfEnter(lib, 'Tài liệu của tôi');
        names = await W.sfRowNames(lib);
        where = 'Tài liệu của tôi';
      }
      const row = names.find((x) => x.includes(`${tag} ${RUN}`));
      found = row ? `còn «${row.slice(0, 80)}» ở ${where}` : `không còn ở ${where} (${names.length} dòng)`;
      await c.ev(lib, 'tv-sau-xoa-gm');
      for (let i = 0; i < 3 && row; i++) {
        if (!(await W.sfRowNames(lib)).some((x) => x.includes(`${tag} ${RUN}`))) break;
        clean += (await W.sfDeleteRow(lib, `QA-AUTOTEST ${tag} ${RUN}`)) + '; ';
        await W.sfTool(lib, /Làm mới/);
        await lib.waitForTimeout(1800);
      }
      const left = (await W.sfRowNames(lib)).filter((x) => x.includes(`${tag} ${RUN}`)).length;
      c.cleanupExtra = `thư viện: ${clean || 'không dọn'}còn ${left}`;
    } finally { await lib.close().catch(() => null); }
    const ok = /thành công|đã thêm/i.test(toastTv) && /^còn/.test(found) && /thành công/i.test(toast);
    return V(ok, `Toast TV «${toastTv.slice(0, 100)}» (${tv.why}); Lưu xóa GM «${toast}»; Thư viện: ${found}. GHI Q-HKG-145: kỳ vọng tệp TV còn sau xóa GM phiên.`);
  });

  if (want('HKG_GME_99')) await em('HKG_GME_99', 'Tổng thể khi Bật: font/căn/zoom — chụp 80/100/200 (D-112)', async (c) => {
    await P().getByText(/Cấu hình gửi Email/).first().scrollIntoViewIfNeeded().catch(() => null);
    await P().waitForTimeout(400);
    const info100 = await P().evaluate(() => {
      const blk = [...document.querySelectorAll('*')].find((e) => /Cấu hình gửi Email/.test(e.innerText || '') && e.children.length < 40) || document.body;
      const s = getComputedStyle(blk);
      return { font: s.fontFamily, size: s.fontSize, align: s.textAlign, zz: window.devicePixelRatio };
    });
    await evShot(c, 'zoom-100');
    const setZoom = async (pct) => {
      const cdp = await P().context().newCDPSession(P()).catch(() => null);
      if (cdp) {
        await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: pct / 100 }).catch(() => null);
        await P().waitForTimeout(600);
        return 'cdp';
      }
      await P().evaluate((z) => { document.body.style.zoom = z + '%'; }, pct).catch(() => null);
      await P().waitForTimeout(600);
      return 'css-zoom';
    };
    const how80 = await setZoom(80); await evShot(c, 'zoom-80');
    const how200 = await setZoom(200); await evShot(c, 'zoom-200');
    await setZoom(100);
    const t = await body();
    return {
      status: 'OBSERVED',
      actual: `Đã chụp zoom 100/80/200 (cách: ${how80}/${how200}). Font khối «${info100.font}» size ${info100.size} align ${info100.align}. Sàn không 5xx=${!ERR.test(t)}. Không bịa tiêu chí thị giác — chờ QA xem ảnh nếu cần Pass/Fail.`,
    };
  });

  if (want('HKG_GME_100')) await em('HKG_GME_100', 'Tab / Shift+Tab qua khối Email — ghi đường focus (D-112)', async (c) => {
    await S.subj().click();
    await P().waitForTimeout(300);
    const pathFwd = [];
    const desc = async () => P().evaluate(() => {
      const e = document.activeElement;
      if (!e) return '(null)';
      const id = e.id ? '#' + e.id : '';
      const ph = e.getAttribute('placeholder') || '';
      const role = e.getAttribute('role') || e.tagName;
      const txt = (e.innerText || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      return `${role}${id}${ph ? '[' + ph.slice(0, 30) + ']' : ''}${txt ? '{' + txt + '}' : ''}`;
    });
    pathFwd.push(await desc());
    for (let i = 0; i < 12; i++) {
      await P().keyboard.press('Tab');
      await P().waitForTimeout(180);
      pathFwd.push(await desc());
      if (/email-Content|contenteditable|rte/i.test(pathFwd[pathFwd.length - 1])) break;
    }
    const pathBack = [pathFwd[pathFwd.length - 1]];
    for (let i = 0; i < Math.min(12, pathFwd.length); i++) {
      await P().keyboard.press('Shift+Tab');
      await P().waitForTimeout(180);
      pathBack.push(await desc());
    }
    await evShot(c, 'tab-path');
    return {
      status: 'OBSERVED',
      actual: `Tab →: ${pathFwd.join(' → ')}. Shift+Tab ←: ${pathBack.join(' → ')}. Q-HKG-195 có thể còn mở cho «thứ tự đúng» — đo thực tế, không chấm đúng/sai theo spec chưa chốt.`,
    };
  });

  // ═══════════ D-113 GATE saves ═══════════
  gateMailSave('HKG_GME_103', 'Tiêu đề email trim khi Lưu (GATE — không Save Email ON)');
  gateMailSave('HKG_GME_104', 'Thẻ HTML tiêu đề + Lưu (GATE)');
  gateMailSave('HKG_GME_105', 'Tiêu đề email = tiêu đề phiên + Lưu (GATE)');
  gateMailSave('HKG_GME_108', 'Tiêu đề 5000 ký tự + Lưu (GATE)');
  gateMailSave('HKG_GME_111', 'Nội dung trống + Lưu (GATE)');

  // ═══════════ D-113 sidebar / no-save ═══════════
  if (want('HKG_GME_112')) await em('HKG_GME_112', 'Sidebar mẫu: tìm trống · list · icon xem (D-113)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở được sidebar «Chọn mẫu email».');
    await evShot(c, 'sidebar');
    const info = await sideList(side);
    await sideClose(side);
    if (!info.n) return B('DATA', `Sidebar mở nhưng không có mẫu email (MAU_A thiếu — K-02). Slice: ${info.slice}`);
    const ok = info.n > 0 && !ERR.test(await body());
    return V(ok, `Ô tìm «${info.search}» (trống=${info.search === ''}); ${info.n} mẫu; icon xem≈${info.eye} (0=UI có thể không có icon riêng). Mẫu: ${info.rows.slice(0, 3).map((r) => r.slice(0, 60)).join(' | ')}.`);
  });

  if (want('HKG_GME_114')) await em('HKG_GME_114', 'Chọn mẫu rồi Đóng sidebar → bỏ chọn; nội dung không đổi (D-113)', async (c, m, tag) => {
    const sub = NAME(tag, 'Email');
    await S.subj().fill(sub);
    const before = { s: await S.subj().inputValue(), t: (await S.rteText() || '').trim() };
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const info0 = await sideList(side);
    if (!info0.n) { await sideClose(side); return B('DATA', 'Thiếu mẫu email (MAU_A).'); }
    await pickFirstMau(side);
    // Đóng không Xác nhận
    await sideClose(side);
    const after = { s: await S.subj().inputValue(), t: (await S.rteText() || '').trim() };
    const side2 = await sideOpen();
    const info2 = side2 ? await sideList(side2) : { rows: [], slice: '' };
    const selected = side2 ? await side2.locator('.ant-list-item-selected, .ant-table-row-selected, [aria-selected=true], .selected').count() : -1;
    if (side2) await sideClose(side2);
    await evShot(c, 'sau-dong');
    const keep = after.s === sub && after.t === before.t;
    return V(keep && selected <= 0, `Trước: tiêu đề «${before.s}» nội dung «${before.t.slice(0, 40)}»; sau Đóng: tiêu đề «${after.s}» nội dung «${after.t.slice(0, 40)}» giữ=${keep}; selected count=${selected}.`);
  });

  if (want('HKG_GME_115')) await em('HKG_GME_115', 'Chọn B thay A (D-113)', async (c) => {
    let side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const info = await sideList(side);
    if (info.n < 2) { await sideClose(side); return B('DATA', `Cần ≥2 mẫu (MAU_A/MAU_B); thấy ${info.n}.`); }
    await pickMauByIndex(side, 0);
    await confirmMauIfAny();
    await P().waitForTimeout(1000);
    const aSub = await S.subj().inputValue();
    const aTxt = (await S.rteText() || '').trim();
    await typeRte(`Sửa QA HKG_GME_115 ${RUN}`);
    const edited = (await S.rteText() || '');
    side = await sideOpen();
    if (!side) return B('TOOL', 'Không mở lại sidebar.');
    await pickMauByIndex(side, 1);
    await confirmMauIfAny();
    await P().waitForTimeout(1200);
    // có thể có confirm dialog thay mẫu
    await W.dlgBtn(P(), /^(Đồng ý|Xác nhận|OK|Có)$/).catch(() => null);
    await P().waitForTimeout(800);
    const bSub = await S.subj().inputValue();
    const bTxt = (await S.rteText() || '').trim();
    await evShot(c, 'sau-mau-b');
    const replaced = bSub !== aSub || bTxt !== edited;
    const noEdit = !bTxt.includes(`Sửa QA HKG_GME_115 ${RUN}`);
    return V(replaced && noEdit, `A: tiêu đề «${aSub.slice(0, 60)}»…; sau sửa có marker; B: tiêu đề «${bSub.slice(0, 60)}»; còn marker sửa=${!noEdit}; thay bằng B=${replaced}.`);
  });

  if (want('HKG_GME_116')) await em('HKG_GME_116', 'Xóa trống tiêu đề sau chọn mẫu → lỗi (D-113)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const info = await sideList(side);
    if (!info.n) { await sideClose(side); return B('DATA', 'Thiếu mẫu.'); }
    await pickFirstMau(side);
    await confirmMauIfAny();
    await P().waitForTimeout(1000);
    await S.subj().fill('');
    await S.subj().blur().catch(() => null);
    await P().locator('body').click({ position: { x: 20, y: 20 } }).catch(() => null);
    await P().waitForTimeout(800);
    const err = await P().evaluate(() => [...document.querySelectorAll('.ant-form-item-explain-error')].map((e) => e.innerText.trim()).join(' | '));
    const val = await S.subj().inputValue();
    await evShot(c, 'tieu-de-trong');
    const ok = !val && /Vui lòng không bỏ trống/i.test(err);
    return V(ok, `Tiêu đề sau xóa «${val}»; lỗi «${err || 'không'}».`);
  });

  if (want('HKG_GME_117')) await em('HKG_GME_117', 'Tìm tiêu đề đầy đủ → đúng mẫu (D-113)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const before = await sideList(side);
    if (!before.n) { await sideClose(side); return B('DATA', 'Thiếu mẫu.'); }
    const full = (before.rows[0] || '').split(/\s{2,}|\n/)[0].trim() || before.rows[0].slice(0, 40);
    // lấy dòng tiêu đề ngắn hơn nếu có cấu trúc «title + date»
    const titleGuess = full.replace(/\d{2}\/\d{2}\/\d{4}.*$/, '').trim() || full;
    await sideSearch(side, titleGuess);
    const hit = await sideList(side);
    await sideSearch(side, '');
    const back = await sideList(side);
    await evShot(c, 'tim-day-du');
    await sideClose(side);
    const ok = hit.n >= 1 && hit.n <= before.n && back.n === before.n;
    return V(ok, `Tìm «${titleGuess.slice(0, 60)}» → ${hit.n} (trước ${before.n}); xóa ô → ${back.n}.`);
  });

  // ═══════════ D-114 ═══════════
  if (want('HKG_GME_118')) await em('HKG_GME_118', 'Tìm không phân biệt HOA-thường (D-114)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const before = await sideList(side);
    if (!before.n) { await sideClose(side); return B('DATA', 'Thiếu mẫu.'); }
    const words = (before.rows[0] || '').split(/\s+/).filter((w) => w.length >= 3 && !/^\d/.test(w));
    const mid = words[Math.min(1, words.length - 1)] || words[0];
    if (!mid) { await sideClose(side); return B('DATA', 'Không tách được từ giữa tiêu đề mẫu.'); }
    await sideSearch(side, mid);
    const a = await sideList(side);
    await sideSearch(side, mid.toUpperCase());
    const b = await sideList(side);
    await evShot(c, 'hoa-thuong');
    await sideClose(side);
    return V(a.n > 0 && a.n === b.n, `Từ «${mid}» → ${a.n}; HOA «${mid.toUpperCase()}» → ${b.n}.`);
  });

  if (want('HKG_GME_119')) await em('HKG_GME_119', 'Tìm không có → Không tìm thấy mẫu email (D-114)', async (c, m, tag) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const q = `QA-AUTOTEST ${tag} ${RUN} KHONGCO`;
    await sideSearch(side, q);
    const info = await sideList(side);
    await evShot(c, 'khong-co');
    await sideClose(side);
    const msg = /Không tìm thấy mẫu email/i.test(info.slice);
    // empty state có thể còn 1 «dòng» UI giả — chấm theo chữ thông báo
    return V(msg && (info.n === 0 || info.empty), `Tìm «${q}»: ${info.n} dòng; empty=${info.empty}; có chữ «Không tìm thấy mẫu email»=${msg}. Slice: ${info.slice.slice(0, 120)}`);
  });

  if (want('HKG_GME_120')) await em('HKG_GME_120', 'Tìm keyword có spaces → trim → ra mẫu (D-113/D-114)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const before = await sideList(side);
    if (!before.n) { await sideClose(side); return B('DATA', 'Thiếu mẫu.'); }
    const words = (before.rows[0] || '').split(/\s+/).filter((w) => /[àáạảãâăèéêìíòóôơùúưỳýđÀÁẠẢÃÂĂÈÉÊÌÍÒÓÔƠÙÚƯỲÝĐ]/.test(w) || w.length >= 4);
    const w = words[0] || (before.rows[0] || '').split(/\s+/).find((x) => x.length >= 3);
    if (!w) { await sideClose(side); return B('DATA', 'Không lấy được từ có dấu/đủ dài.'); }
    const q = `  ${w}  `;
    await P().context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => null);
    const inp = side.locator('input[type=search], input[placeholder*="Tìm" i], input').first();
    await inp.click();
    await inp.fill('');
    await P().evaluate(async (text) => { await navigator.clipboard.writeText(text); }, q).catch(() => null);
    await P().keyboard.press('Control+V');
    await P().waitForTimeout(400);
    const typed = await inp.inputValue().catch(() => '');
    if (!typed.includes(w)) await inp.fill(q);
    await inp.press('Enter');
    await P().waitForTimeout(1800);
    const hit = await sideList(side);
    await evShot(c, 'tim-spaces');
    await sideClose(side);
    return V(hit.n >= 1, `Keyword «${q}» (ô=«${typed || q}») → ${hit.n} mẫu (D-113 trim). Không ra = FAIL.`);
  });

  if (want('HKG_GME_121')) await em('HKG_GME_121', 'Tìm %, _, </table> không lỗi (D-114)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const out = [];
    for (const q of ['%', '_', '</table>']) {
      await sideSearch(side, q);
      const info = await sideList(side);
      const inp = await side.locator('input').first().inputValue().catch(() => '');
      out.push(`${q}→ô«${inp}» n=${info.n} err=${ERR.test(info.slice)}`);
    }
    await evShot(c, 'ky-tu-db');
    await sideClose(side);
    return V(out.every((x) => /err=false/.test(x)) && !ERR.test(await body()), `Lần lượt: ${out.join('; ')}.`);
  });

  if (want('HKG_GME_122')) await em('HKG_GME_122', 'Xem trước mẫu: tiêu đề đậm + nội dung (D-114)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    const info = await sideList(side);
    if (!info.n) { await sideClose(side); return B('DATA', 'Thiếu mẫu.'); }
    const eye = side.locator('[aria-label*=eye i], [aria-label*=xem i], .anticon-eye, button').filter({ has: P().locator('.anticon-eye') }).first();
    let clicked = false;
    if (await eye.count()) { await eye.click().catch(() => null); clicked = true; }
    else {
      // fallback: nút có title xem
      const byTip = side.locator('button[title*="xem" i], button[aria-label*="xem" i], a').first();
      if (await byTip.count()) { await byTip.click().catch(() => null); clicked = true; }
    }
    await P().waitForTimeout(2000);
    const prev = await W.visibleLast(P().locator('.ant-modal-content, .ant-modal-container, [role=dialog]').filter({ hasNotText: /Cập nhật phiên họp|Chọn mẫu email/i }));
    await evShot(c, 'preview-mau');
    let detail = 'không mở popup';
    let ok = false;
    if (prev) {
      const t = (await prev.innerText()).replace(/\s+/g, ' ').trim();
      const bold = await prev.evaluate((el) => {
        const h = el.querySelector('b, strong, h1, h2, h3, [style*=font-weight]');
        return !!(h && getComputedStyle(h).fontWeight >= 600 || h);
      }).catch(() => false);
      detail = `popup «${t.slice(0, 140)}»; nghi tiêu đề đậm=${bold}`;
      ok = t.length > 10;
      await prev.locator('button').filter({ hasText: /^\s*(Đóng|Hủy|Huỷ)\s*$/ }).first().click().catch(() => null);
      await P().keyboard.press('Escape').catch(() => null);
    }
    await sideClose(side);
    if (!clicked) return B('TOOL', `Không bấm được icon xem trước (eye≈${info.eye}).`);
    return V(ok, `Xem trước: ${detail}.`);
  });

  if (want('HKG_GME_123')) await em('HKG_GME_123', 'Đóng popup xem trước: đóng/X/Esc/ngoài (D-114)', async (c) => {
    const side = await sideOpen();
    if (!side) return B('FEATURE', 'Không mở sidebar.');
    if (!(await sideList(side)).n) { await sideClose(side); return B('DATA', 'Thiếu mẫu.'); }
    const openPrev = async () => {
      const eye = side.locator('.anticon-eye, [aria-label*=eye i], button[title*="xem" i]').first();
      if (!(await eye.count())) return false;
      await eye.click().catch(() => null);
      await P().waitForTimeout(1500);
      return !!(await W.visibleLast(P().locator('.ant-modal-content, [role=dialog]').filter({ hasNotText: /Cập nhật phiên họp/ })));
    };
    const closed = async () => !(await W.visibleLast(P().locator('.ant-modal-content, [role=dialog]').filter({ hasText: /Tiêu đề|Nội dung|email/i }).filter({ hasNotText: /Cập nhật phiên họp|Chọn mẫu/ })));
    const ways = [];
    // 1 đóng nút
    if (await openPrev()) {
      const b = P().locator('.ant-modal-content:visible button').filter({ hasText: /^\s*(Đóng|Hủy|Huỷ)\s*$/ }).last();
      if (await b.count()) await b.click().catch(() => null); else await P().keyboard.press('Escape');
      await P().waitForTimeout(800);
      ways.push(`nútĐóng→${await closed() ? 'đóng' : 'còn'}`);
    } else ways.push('nútĐóng→không mở được preview');
    // 2 X
    if (await openPrev()) {
      await P().locator('.ant-modal-content:visible .ant-modal-close, button[aria-label=Close]').last().click().catch(() => null);
      await P().waitForTimeout(800);
      ways.push(`X→${await closed() ? 'đóng' : 'còn'}`);
    }
    // 3 Esc
    if (await openPrev()) {
      await P().keyboard.press('Escape');
      await P().waitForTimeout(800);
      ways.push(`Esc→${await closed() ? 'đóng' : 'còn'}`);
    }
    // 4 ngoài
    if (await openPrev()) {
      await P().mouse.click(8, 400);
      await P().waitForTimeout(800);
      ways.push(`ngoài→${await closed() ? 'đóng' : 'còn'}`);
      if (!(await closed())) await P().keyboard.press('Escape');
    }
    await evShot(c, 'dong-preview');
    await sideClose(side);
    const ok = ways.every((w) => /→đóng/.test(w));
    return V(ok, `Cách đóng: ${ways.join('; ')}.`);
  });

  if (want('HKG_GME_128')) await em('HKG_GME_128', 'Màu chữ / màu đánh dấu (D-114)', async (c) => {
    await focusRte();
    if (!(await tbClick(/font color|màu chữ|foreground/i))) {
      // thử id toolbar
      const fc = S.tb('FontColor');
      if (await fc.count()) await fc.click().catch(() => null);
      else return B('FEATURE', `Không thấy bảng màu chữ (titles: ${(await tbTitles()).join(' | ')}).`);
    }
    await P().waitForTimeout(500);
    const swatch = P().locator('.e-rte-colorpicker-wrapper .e-tile, .e-colorpicker-container .e-tile, .e-palette .e-tile, span[style*=background]').first();
    if (await swatch.count()) await swatch.click().catch(() => null);
    else await P().locator('.e-popup-open span, .e-popup-open button').first().click().catch(() => null);
    await typeRte('Do');
    await P().keyboard.press('Control+A');
    const bgOk = await tbClick(/background|highlight|đánh dấu|back color/i) || await (async () => {
      const b = S.tb('BackgroundColor'); if (await b.count()) { await b.click(); return true; } return false;
    })();
    if (bgOk) {
      await P().waitForTimeout(400);
      const tile = P().locator('.e-popup-open .e-tile, .e-palette .e-tile').nth(3);
      if (await tile.count()) await tile.click().catch(() => null);
    }
    const h = await html();
    await evShot(c, 'mau');
    const color = /color\s*:|#(?:ff|FF)|rgb\(/i.test(h || '');
    const mark = /background(-color)?\s*:/i.test(h || '');
    return V(color || mark, `HTML có màu chữ=${color}; nền/đánh dấu=${mark}. HTML: ${(h || '').slice(0, 220)}`);
  });

  // ═══════════ D-115 ═══════════
  if (want('HKG_GME_133')) await em('HKG_GME_133', 'Chèn ảnh (D-115)', async (c) => {
    await focusRte();
    if (!(await tbClick(/image|ảnh|hình/i))) return B('FEATURE', `Không thấy nút chèn ảnh (${(await tbTitles()).join(' | ')}).`);
    await P().waitForTimeout(800);
    const png = path.join(W.FIX, 'valid_png_500KB.png');
    const jpg = path.join(W.FIX, 'valid_jpg_500KB.jpg');
    const jpeg = path.join(W.FIX, 'valid_jpeg_500KB.jpeg');
    const files = [png, jpg, jpeg].filter((f) => fs.existsSync(f));
    if (!files.length) return B('TOOL', 'Thiếu fixture ảnh valid_png/jpg/jpeg.');
    // Syncfusion image dialog: browse
    const [fc] = await Promise.all([
      P().waitForEvent('filechooser', { timeout: 8000 }).catch(() => null),
      P().locator('.e-rte-image-dialog input[type=file], .e-dialog input[type=file], input[type=file]').last().click({ force: true }).catch(() => null),
    ]);
    if (fc) await fc.setFiles(files[0]);
    else {
      const inp = P().locator('.e-dialog input[type=file], input[type=file]').last();
      if (await inp.count()) await inp.setInputFiles(files[0]);
      else return B('TOOL', 'Không gắn được filechooser cho chèn ảnh.');
    }
    await P().waitForTimeout(1000);
    await P().locator('.e-dialog button, .e-footer-content button').filter({ hasText: /insert|chèn|ok|đồng ý|lưu/i }).first().click().catch(() => null);
    await P().waitForTimeout(1500);
    let h = await html();
    const imgs1 = (h || '').match(/<img\b/gi) || [];
    // chèn thêm jpg nếu dialog cho
    if (files[1] && await tbClick(/image|ảnh|hình/i)) {
      const inp2 = P().locator('.e-dialog input[type=file], input[type=file]').last();
      if (await inp2.count()) {
        await inp2.setInputFiles(files[1]);
        await P().locator('.e-dialog button').filter({ hasText: /insert|chèn|ok|đồng ý/i }).first().click().catch(() => null);
        await P().waitForTimeout(1200);
      }
    }
    h = await html();
    const imgs = (h || '').match(/<img\b/gi) || [];
    await evShot(c, 'chen-anh');
    // xóa ảnh nếu chọn được
    await P().locator('#email-Content-id .e-content img').first().click().catch(() => null);
    await P().keyboard.press('Delete').catch(() => null);
    const h2 = await html();
    const afterDel = ((h2 || '').match(/<img\b/gi) || []).length;
    return V(imgs.length >= 1, `Chèn được ${imgs.length} ảnh (lần 1=${imgs1.length}); sau Delete còn ${afterDel}. HTML: ${(h || '').slice(0, 180)}`);
  });

  if (want('HKG_GME_134')) await em('HKG_GME_134', 'Chèn bảng 10×10 (D-115)', async (c) => {
    await focusRte();
    if (!(await tbClick(/create table|bảng|table|insert table/i))) {
      const titles = await tbTitles();
      // Syncfusion đôi khi title «Create Table»
      const byId = S.tb('CreateTable');
      if (await byId.count()) await byId.click().catch(() => null);
      else return B('FEATURE', `Không thấy nút bảng (${titles.join(' | ')}).`);
    }
    await P().waitForTimeout(600);
    // chọn ô lưới lớn nhất
    const cell = P().locator('.e-rte-table-popup td, .e-table-popup td, .e-popup-open td').last();
    let grid = '';
    if (await cell.count()) {
      grid = await P().evaluate(() => {
        const cells = [...document.querySelectorAll('.e-popup-open td, .e-rte-table-popup td')];
        return `cells=${cells.length}`;
      });
      await cell.hover().catch(() => null);
      await cell.click().catch(() => null);
    } else {
      // custom table dialog
      const dlg = P().locator('.e-rte-edit-table, .e-dialog').last();
      if (await dlg.count()) {
        const inputs = dlg.locator('input');
        if ((await inputs.count()) >= 2) {
          await inputs.nth(0).fill('10');
          await inputs.nth(1).fill('10');
        }
        await dlg.locator('button').filter({ hasText: /insert|chèn|ok|đồng ý/i }).first().click().catch(() => null);
        grid = 'dialog 10x10';
      } else return B('TOOL', 'Không thấy lưới/dialog chèn bảng.');
    }
    await P().waitForTimeout(1000);
    await P().keyboard.type('A1', { delay: 20 });
    const h = await html();
    const rows = ((h || '').match(/<tr\b/gi) || []).length;
    const cols = ((h || '').match(/<td\b/gi) || []).length;
    await evShot(c, 'bang');
    return V(rows >= 1 && cols >= 1, `Lưới ${grid}; bảng HTML rows≈${rows} cells≈${cols}. Gõ A1 ok. HTML: ${(h || '').slice(0, 200)}`);
  });

  if (want('HKG_GME_136')) await em('HKG_GME_136', 'Cắt/copy/paste/di chuyển; dán không đậm (D-115)', async (c) => {
    await P().context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => null);
    await focusRte();
    await P().keyboard.press('Control+B');
    await P().keyboard.type('Doan1', { delay: 20 });
    await P().keyboard.press('Control+B');
    await P().keyboard.press('Enter');
    await P().keyboard.type('Doan2', { delay: 20 });
    await P().keyboard.press('Control+Home');
    await P().keyboard.down('Shift');
    await P().keyboard.press('End');
    await P().keyboard.up('Shift');
    await P().keyboard.press('Control+X');
    await P().waitForTimeout(300);
    await P().keyboard.press('End');
    await P().keyboard.press('Enter');
    await P().keyboard.press('Control+V');
    await P().waitForTimeout(400);
    await P().keyboard.press('Control+C');
    await P().keyboard.press('Control+V');
    const h1 = await html();
    // plain paste
    await P().keyboard.press('Enter');
    await P().keyboard.press('Control+Shift+V').catch(() => null);
    await P().waitForTimeout(400);
    const h2 = await html();
    await evShot(c, 'cut-copy');
    const boldKeep = /<(strong|b)\b[^>]*>\s*Doan1/i.test(h1 || '') || /font-weight:\s*(bold|[6-9]00)/i.test(h1 || '');
    const has2 = (h1 || '').includes('Doan2') && (h1 || '').includes('Doan1');
    return V(has2 && boldKeep, `Sau cắt/dán: có Doan1+Doan2=${has2}; giữ đậm=${boldKeep}. Plain paste HTML slice: ${(h2 || '').slice(0, 200)}`);
  });

  if (want('HKG_GME_137')) await em('HKG_GME_137', 'Dán Word-like (đậm+bảng+ảnh) giữ định dạng (D-115)', async (c) => {
    await P().context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => null);
    await focusRte();
    const png = path.join(W.FIX, 'valid_png_500KB.png');
    let dataUrl = '';
    if (fs.existsSync(png)) {
      dataUrl = 'data:image/png;base64,' + fs.readFileSync(png).toString('base64').slice(0, 120000);
    }
    const wordHtml = `<b>Dong dam Word QA ${RUN}</b><br/><table border="1"><tr><td>A1</td><td>A2</td></tr><tr><td>B1</td><td>B2</td></tr></table>${dataUrl ? `<img src="${dataUrl}" width="80" height="40" />` : ''}`;
    const clipOk = await P().evaluate(async (html) => {
      try {
        if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
          const item = new ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob(['Dong dam Word'], { type: 'text/plain' }),
          });
          await navigator.clipboard.write([item]);
          return 'clipboard-write';
        }
      } catch (e) { return 'err:' + String(e.message || e).slice(0, 80); }
      return 'no-ClipboardItem';
    }, wordHtml);
    if (!/^clipboard/.test(clipOk)) {
      // fallback: execCommand insertHTML — vẫn là giả lập dán rich HTML, không phải clipboard Word thật
      const inserted = await P().evaluate((html) => {
        const e = document.querySelector('#email-Content-id .e-content, #email-Content-id [contenteditable=true]');
        if (!e) return false;
        e.focus();
        return document.execCommand('insertHTML', false, html);
      }, wordHtml);
      if (!inserted) {
        return B('TOOL', `Headless thiếu Word clipboard / ClipboardItem (${clipOk}); không dán được HTML mô phỏng → không PASS giả.`);
      }
      await P().waitForTimeout(500);
      const h = await html();
      const bold = /<(strong|b)\b/i.test(h || '');
      const table = /<table\b/i.test(h || '');
      const img = /<img\b/i.test(h || '');
      await evShot(c, 'dan-html-exec');
      // execCommand không phải dán Word thật — ghi rõ
      if (!(bold && table)) return V(false, `insertHTML (không phải clipboard Word): đậm=${bold} bảng=${table} ảnh=${img}. Không đạt giữ định dạng Word.`);
      return {
        status: 'OBSERVED',
        actual: `Không có clipboard Word thật (${clipOk}); đã insertHTML mô phỏng: đậm=${bold} bảng=${table} ảnh=${img}. D-115 kỳ vọng dán Word — chưa đo clipboard Word → không PASS.`,
      };
    }
    await P().keyboard.press('Control+V');
    await P().waitForTimeout(800);
    const h = await html();
    const bold = /<(strong|b)\b[^>]*>[^<]*Dong dam Word/i.test(h || '') || /Dong dam Word/.test(h || '') && /<(strong|b)\b/i.test(h || '');
    const table = /<table\b/i.test(h || '') && ((h || '').match(/<td\b/gi) || []).length >= 4;
    const img = /<img\b/i.test(h || '');
    await evShot(c, 'dan-word-html');
    if (!(bold && table && (img || !dataUrl))) {
      return V(false, `Dán HTML (mô phỏng Word) qua clipboard: đậm=${bold} bảng2×2=${table} ảnh=${img}. Mất định dạng → FAIL. HTML: ${(h || '').slice(0, 220)}`);
    }
    return V(true, `Dán HTML mô phỏng Word (bold+table+img) qua ClipboardItem: đậm=${bold} bảng=${table} ảnh=${img}. (Không phải app Word thật — headless.)`);
  });

  if (want('HKG_GME_138')) await em('HKG_GME_138', 'Xóa định dạng → mặc định; ghi nhận cỡ 12 vs 13 (D-115)', async (c) => {
    await typeRte('ChuQA');
    await P().keyboard.press('Control+A');
    await tbClick(/bold/);
    await tbClick(/font color|màu chữ/i);
    await P().locator('.e-popup-open .e-tile, .e-palette .e-tile').first().click().catch(() => null);
    await tbClick(/font size|cỡ/i);
    await popPick(/^\s*20\s*$/);
    const h1 = await html();
    await P().keyboard.press('Control+A');
    let cleared = await tbClick(/clear|xóa định dạng|remove format|clear all|clear format|clearall/i);
    if (!cleared) {
      for (const nm of ['ClearFormat', 'Clear All', 'ClearFormat-']) {
        const b = S.tb(nm);
        if (await b.count()) { await b.click().catch(() => null); cleared = true; break; }
      }
    }
    if (!cleared) return B('FEATURE', `Không thấy nút xóa định dạng (${(await tbTitles()).join(' | ')}).`);
    await P().waitForTimeout(500);
    const h2 = await html();
    const info = await P().evaluate(() => {
      const e = document.querySelector('#email-Content-id .e-content, #email-Content-id [contenteditable=true]');
      const s = getComputedStyle(e || document.body);
      const sel = window.getSelection();
      let fs = s.fontSize;
      if (sel && sel.rangeCount) {
        const n = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode);
        if (n) fs = getComputedStyle(n).fontSize;
      }
      return { fs, family: s.fontFamily, htmlLen: (e && e.innerHTML || '').length };
    });
    await evShot(c, 'clear-format');
    const lostBold = !/<(strong|b)\b/i.test(h2 || '');
    const lostColor = !(/color\s*:\s*(?!inherit)/i.test(h2 || '') && /<(span|font)\b/i.test(h2 || ''));
    return V(lostBold, `Trước clear HTML có đậm/cỡ20: ${/<(strong|b)\b|font-size:\s*20/i.test(h1 || '')}; sau: mất đậm=${lostBold}; fontSize computed=${info.fs}. GHI Q-HKG-197: cỡ sau xóa = ${info.fs} (spec 12 vs 13). HTML: ${(h2 || '').slice(0, 180)}`);
  });

  await S.finish();
  console.log('RESULT:', path.join(S.R.OUT, 'results.json'));
})().catch((e) => { console.error(e); process.exit(1); });
