/**
 * Bộ công cụ dùng chung cho các runner wave 4 P1–P3 (HKG · iMeeting): form «Cập nhật phiên họp» › tab «Tài liệu».
 * Mỗi chủ đề = một `div.ant-collapse` chứa `input[placeholder="Tên chủ đề"]` (dò DOM 12/10).
 * Công tắc trong chủ đề theo thứ tự: 0 Đồng bộ từ phiên họp · 1 Cho phép đồng bộ · 2 Tự động duyệt.
 * Log chỉ alias (D-04). Phiên dựng bằng API admin (D-25), dọn theo id + đọc lại (D-01/D-02).
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');

const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const SW = { dongBo: 0, choPhepDongBo: 1, tuDongDuyet: 2 };
const LBL = { duyetCD: 'Người duyệt tài liệu của chủ đề', chuanBi: 'Cá nhân/ Đơn vị chuẩn bị', truyCap: 'Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu' };

const toastOf = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
async function toastPoll(page, n = 12, step = 250) { let t = ''; for (let i = 0; i < n; i++) { await page.waitForTimeout(step); const x = await toastOf(page); if (x && !t.includes(x)) t += (t ? ' | ' : '') + x; } return t; }
async function clickVisible(loc) { for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click(); return true; } return false; }

/** Điều khiển form của một phiên đã có. `page` = trang admin_A. */
function Form(page, meeting) {
  const dlg = () => page.locator('.ant-modal').filter({ hasText: 'Cập nhật phiên họp' }).last();
  const cards = () => dlg().locator('[data-qa-topic]');
  // Mỗi chủ đề là .ant-collapse-item nằm trực tiếp trong mục «Tài liệu phiên họp»; panel thu gọn không render ô nhập → phải mở trước khi thao tác.
  const tagTopics = () => page.evaluate(() => {
    const root = [...document.querySelectorAll('.ant-modal')].filter((m) => m.innerText.includes('Cập nhật phiên họp')).pop(); if (!root) return 0;
    document.querySelectorAll('[data-qa-topic]').forEach((e) => e.removeAttribute('data-qa-topic'));
    const outer = [...root.querySelectorAll('.ant-collapse-item')].find((it) => { const h = it.querySelector(':scope > .ant-collapse-header'); return h && h.innerText.replace(/s+/g, ' ').trim() === 'Tài liệu phiên họp'; });
    if (!outer) return 0;
    const items = [...outer.querySelectorAll('.ant-collapse-item')].filter((it) => it.parentElement.closest('.ant-collapse-item') === outer);
    items.forEach((it, i) => it.setAttribute('data-qa-topic', String(i))); return items.length;
  });
  const D = {
    page, meeting, dlg, cards,
    async open() {
      await page.goto(`${L.BASE}/admin/meetings?meetingId=${meeting.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await page.waitForTimeout(3500);
      const t = page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }); await clickVisible(t); await page.waitForTimeout(1500);
    },
    async tab(re) { await clickVisible(page.locator('.ant-tabs-tab').filter({ hasText: re })); await page.waitForTimeout(1200); },
    async tag() { return tagTopics(); },
    async count() { await tagTopics(); return cards().count(); },
    async expand(i) { await tagTopics(); const c = cards().nth(i); if (!(await c.evaluate((e) => e.classList.contains('ant-collapse-item-active')))) { await c.locator(':scope > .ant-collapse-header').click(); await page.waitForTimeout(700); } },
    /** Thêm chủ đề/nhóm (D-78: UI đổi «Thêm nhóm tài liệu»). name=null → giữ tên mặc định. Trả chỉ số thẻ. */
    async addTopic(name) {
      const before = await D.count();
      const added = await clickVisible(dlg().locator('button').filter({ hasText: /Thêm chủ đề|Thêm nhóm tài liệu|Thêm nhóm/ }));
      if (!added) throw new Error('không thấy nút Thêm chủ đề/nhóm trên tab Tài liệu');
      await page.waitForTimeout(900);
      const i = (await D.count()) - 1;
      if (i < before) throw new Error('không thêm được chủ đề/nhóm');
      if (name != null) await D.setName(i, name);
      return i;
    },
    nameInp: (i) => cards().nth(i).locator('input[placeholder="Tên chủ đề"], input[placeholder="Tên nhóm tài liệu"], input[placeholder*="Tên nhóm"], input[placeholder*="Tên chủ đề"]'),
    async setName(i, name, { paste = false, ...opts } = {}) {
      await D.expand(i); const inp = D.nameInp(i);
      await inp.click(); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete');
      if (name) { if (paste || name.length > 60) await inp.fill(name); else await page.keyboard.type(name, { delay: 8 }); }
      await page.keyboard.press('Tab'); // KHÔNG bấm tiêu đề danh sách: nó thu gọn cả danh sách
      // Quirk dò 12/10: Lưu trong <~1,5 s sau khi gõ tên → tên chưa được ghi nhận. Nhịp người thật ≥3 s.
      await page.waitForTimeout(opts.settle ?? 3000);
    },
    nameInput: (i) => D.nameInp(i),
    async nameOf(i) { await D.expand(i); return D.nameInp(i).inputValue(); },
    /** Tên hiển thị ở tiêu đề panel của các chủ đề đang hiện (đúng cả khi panel thu gọn). */
    async visibleNames() { await tagTopics(); return cards().evaluateAll((e) => e.filter((x) => x.offsetParent !== null).map((x) => x.querySelector(':scope > .ant-collapse-header').innerText.replace(/s+/g, ' ').trim())); },
    async names() { await tagTopics(); return cards().evaluateAll((e) => e.map((x) => x.querySelector(':scope > .ant-collapse-header').innerText.replace(/s+/g, ' ').trim())); },
    sw: (i, k) => cards().nth(i).locator('.ant-switch').nth(SW[k] ?? k),
    async swOn(i, k) { await D.expand(i); return D.sw(i, k).evaluate((e) => e.classList.contains('ant-switch-checked')); },
    async swDisabled(i, k) { await D.expand(i); return D.sw(i, k).evaluate((e) => e.classList.contains('ant-switch-disabled') || e.disabled); },
    async setSw(i, k, on) { await D.expand(i); if ((await D.swOn(i, k)) !== on) { await D.sw(i, k).click(); await page.waitForTimeout(500); } },
    /** Ô chọn theo nhãn trong thẻ chủ đề. */
    selectOf(i, key) { return cards().nth(i).locator(`xpath=.//*[normalize-space(text())="${LBL[key]}"]/following::div[contains(concat(" ",normalize-space(@class)," ")," ant-select ")][1]`); },
    async selDisabled(i, key) { await D.expand(i); return D.selectOf(i, key).evaluate((e) => e.classList.contains('ant-select-disabled')); },
    async chips(i, key) { await D.expand(i); return D.selectOf(i, key).locator('.ant-tag').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim())); },
    /** Mở dropdown, gõ lọc, trả danh sách tùy chọn đang hiện. */
    async options(sel, typed) {
      await sel.click(); await page.waitForTimeout(700);
      if (typed) { await page.keyboard.type(typed, { delay: 15 }); await page.waitForTimeout(1500); }
      return page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
    },
    async pick(sel, who) {
      const opts = await D.options(sel, who);
      const o = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: who }).first();
      if (!(await o.count())) { await page.keyboard.press('Escape'); return { ok: false, opts }; }
      await o.click(); await page.waitForTimeout(500); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      await page.keyboard.press('Tab'); // KHÔNG bấm tiêu đề «Danh sách chủ đề»: nó thu gọn cả danh sách
      return { ok: true, opts };
    },
    async closeDropdown() { await page.keyboard.press('Escape'); await page.waitForTimeout(300); },
    /** Người duyệt chung (ô đầu tiên của tab). */
    generalSel: () => dlg().locator('xpath=.//*[normalize-space(text())="Người duyệt tài liệu chung"]/following::div[contains(concat(" ",normalize-space(@class)," ")," ant-select ")][1]'),
    async generalChips() { return D.generalSel().locator('.ant-tag').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim())); },
    async keyword(text) { const k = dlg().locator('input[placeholder="Tìm kiếm theo tên chủ đề"]'); await k.click(); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete'); if (text) await page.keyboard.type(text, { delay: 12 }); await page.keyboard.press('Enter'); await page.waitForTimeout(1200); },
    async keywordClear() { await D.keyword(''); },
    /** Xóa chủ đề i: bấm icon thùng rác của thẻ → trả chữ popup. */
    async clickDelete(i) {
      await D.expand(i); const t = cards().nth(i).locator('button[aria-label="Xóa chủ đề"]').first();
      await t.click({ timeout: 8000 }); await page.waitForTimeout(900);
      return D.confirmText();
    },
    async confirmText() { return san(await page.locator('.ant-modal-confirm, .ant-popconfirm, .ant-modal').filter({ hasText: /xóa|Xóa|xác nhận/i }).last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200); },
    async confirmYes() { return L.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/); },
    async confirmNo() { return L.dlgBtn(page, /^(Hủy|Không|Đóng)$/); },
    /** Lưu ở chân form; trả toast. */
    async save() {
      // Đóng dropdown / modal phụ còn treo (upload «File chờ») trước khi bấm Lưu.
      await page.keyboard.press('Escape').catch(() => null);
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape').catch(() => null);
      await page.waitForTimeout(400);
      const btn = dlg().locator('button').filter({ hasText: /^Lưu$/ }).last();
      await btn.scrollIntoViewIfNeeded().catch(() => null);
      for (let i = 0; i < 40; i++) {
        const disabled = await btn.isDisabled().catch(() => true);
        if (!disabled) break;
        await page.waitForTimeout(400);
      }
      const disabled = await btn.isDisabled().catch(() => true);
      if (disabled) {
        const tip = await page.evaluate(() => {
          const root = [...document.querySelectorAll('.ant-modal')].filter((m) => (m.innerText || '').includes('Cập nhật phiên họp')).pop();
          if (!root) return 'không dialog';
          const err = [...root.querySelectorAll('.ant-form-item-explain-error, .ant-form-item-has-error')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 5);
          return 'Lưu disabled; lỗi form: ' + (err.join(' | ') || '(không thấy)');
        }).catch(() => 'Lưu disabled');
        throw new Error('TOOL: ' + tip);
      }
      await btn.click({ timeout: 15000 });
      return toastPoll(page, 12);
    },
    async close() { await dlg().locator('button').filter({ hasText: /^Đóng$/ }).last().click().catch(() => null); await page.waitForTimeout(1000); const asked = await page.locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy thay đổi|thay đổi/i }).count(); return asked > 0; },
    async closeConfirm() { const asked = await D.close(); if (asked) await L.dlgBtn(page, /^Xác nhận$/); await page.waitForTimeout(800); return asked; },
    /** Lưu → đóng → mở lại tab Tài liệu. Trả toast. */
    async saveReopen() { const t = await D.save(); await D.closeConfirm().catch(() => null); await D.open(); return t; },
    async cfg() { return (await D.api('GET', '/api/meeting-config/' + meeting.id)).json || {}; },
    api: (...a) => D.adm.api(...a),
    async topicsApi() { return ((await D.cfg()).documentTopics || []); },
    async shot(dir, name) { const d = path.join(D.out, 'evidence', dir); fs.mkdirSync(d, { recursive: true }); const p = path.join(d, `${dir}__${name}.png`); await page.screenshot({ path: p }).catch(() => null); return path.relative(D.out, p).replace(/\\/g, '/'); },
    async upload(file) {
      await clickVisible(dlg().locator('button').filter({ hasText: /Thêm tài liệu/ }));
      await page.waitForTimeout(1500);
      const input = page.locator('input[type=file]').last();
      await input.waitFor({ state: 'attached', timeout: 15000 });
      await Promise.race([
        input.setInputFiles(file),
        page.waitForTimeout(30000).then(() => { throw new Error('TOOL: setInputFiles timeout khi Thêm tài liệu'); }),
      ]);
      await page.waitForTimeout(3000);
      const conf = page.locator('.ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last();
      await conf.click({ timeout: 15000 });
      await page.waitForTimeout(2000);
    },
  };
  return D;
}

module.exports = { Form, SW, LBL, toastOf, toastPoll, clickVisible, san };
