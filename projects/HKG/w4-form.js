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
async function clickVisible(loc) {
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    if (await loc.nth(i).isVisible().catch(() => false)) {
      await loc.nth(i).click({ force: true, timeout: 8000 }).catch(() => null);
      return true;
    }
  }
  return false;
}

/** Điều khiển form của một phiên đã có. `page` = trang admin_A.
 * UI 25/11/2026: form tạo/sửa là trang full (không còn chỉ .ant-modal «Cập nhật phiên họp»). */
function Form(page, meeting) {
  const dlg = () => {
    const modal = page.locator('.ant-modal').filter({ hasText: /Cập nhật phiên họp|Tạo mới phiên họp/ });
    // Ưu tiên modal nếu còn; không thì shell trang form.
    return modal.or(page.locator('.meeting-page-shell-container, .meeting-config, main, body')).last();
  };
  const root = () => page.locator('.ant-modal').filter({ hasText: /Cập nhật phiên họp|Tạo mới phiên họp/ }).or(page.locator('body')).last();
  const cards = () => page.locator('[data-qa-topic]');
  // Nhóm tài liệu (D-78) hoặc chủ đề cũ — đánh dấu data-qa-topic để đếm.
  const tagTopics = async () => {
    // Tránh evaluate treo trên DOM nặng: timeout 8s + fallback đếm collapse
    const run = page.evaluate(() => {
      document.querySelectorAll('[data-qa-topic]').forEach((e) => e.removeAttribute('data-qa-topic'));
      const rootEl = [...document.querySelectorAll('.ant-modal')].filter((m) => /Cập nhật phiên họp|Tạo mới phiên họp/.test(m.innerText || '')).pop() || document.body;
      const groupItems = [...rootEl.querySelectorAll('.ant-collapse-item')]
        .filter((it) => {
          const h = ((it.querySelector('.ant-collapse-header') || it).innerText || '').replace(/\s+/g, ' ').trim();
          return /Tài liệu|Nhóm|Chủ đề/i.test(h) && h.length < 120;
        });
      if (groupItems.length) {
        groupItems.forEach((it, i) => it.setAttribute('data-qa-topic', String(i)));
        return groupItems.length;
      }
      return 0;
    });
    try {
      return await Promise.race([
        run,
        page.waitForTimeout(8000).then(() => -1),
      ]);
    } catch {
      return 0;
    }
  };
  const D = {
    page, meeting, dlg, cards,
    async open() {
      // UI hiện tại: trang full `/admin/meetings/{id}/config` (query ?meetingId= dễ về /admin → fill timeout).
      await page.goto(`${L.BASE}/admin/meetings/${meeting.id}/config`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await page.waitForTimeout(2500);
      let onForm = await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).count();
      if (!onForm) {
        await page.goto(`${L.BASE}/admin/meetings?meetingId=${meeting.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
        await page.waitForTimeout(2000);
        onForm = await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).count();
      }
      if (!onForm) {
        await page.goto(`${L.BASE}/admin/meetings`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
        await page.waitForTimeout(2000);
        const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
        if (await s.count()) {
          await s.click({ force: true }).catch(() => null);
          await s.fill(meeting.title, { force: true, timeout: 15000 }).catch(async () => {
            await s.evaluate((el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, meeting.title);
          });
          await s.press('Enter').catch(() => null);
          await page.waitForTimeout(2500);
        }
        const ed = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: meeting.title }).first().locator('button[aria-label="Sửa"]');
        if (await ed.count()) { await ed.first().click({ force: true, timeout: 8000 }).catch(() => null); await page.waitForTimeout(3500); }
      }
      const t = page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }); await clickVisible(t); await page.waitForTimeout(1500);
    },
    async tab(re) { await clickVisible(page.locator('.ant-tabs-tab').filter({ hasText: re })); await page.waitForTimeout(1200); },
    async tag() { return tagTopics(); },
    async count() { await tagTopics(); return cards().count(); },
    async expand(i) {
      await tagTopics();
      const c = cards().nth(i);
      if (!(await c.count())) return;
      const active = await c.evaluate((e) => e.classList.contains('ant-collapse-item-active'), { timeout: 5000 }).catch(() => false);
      if (!active) { await c.locator(':scope > .ant-collapse-header').click().catch(() => null); await page.waitForTimeout(700); }
    },
    /** Thêm chủ đề/nhóm (D-78). UI 25/11 edit: nút «+» cạnh «Tự động duyệt» (không còn chữ «Thêm nhóm»). */
    async addTopic(name) {
      const before = await D.count();
      const scope = page.locator('.ant-tabs-tabpane-active, .meeting-page-shell-container, main, body').last();
      let added = await clickVisible(scope.locator('button').filter({ hasText: /Thêm chủ đề|Thêm nhóm tài liệu|Thêm nhóm/ }));
      if (!added) {
        // Nút + cạnh «Tự động duyệt tài liệu»
        const plusNear = page.locator('button').filter({ has: page.locator('.anticon-plus, [aria-label="plus"]') });
        added = await clickVisible(plusNear);
      }
      if (!added) {
        const anyPlus = page.getByRole('button', { name: /^\s*\+\s*$/ });
        added = await clickVisible(anyPlus);
      }
      if (!added) throw new Error('không thấy nút Thêm chủ đề/nhóm/+ trên tab Tài liệu');
      await page.waitForTimeout(1200);
      // Modal «Nhóm tài liệu» nếu có — điền tên rồi Lưu
      const groupModal = page.locator('.ant-modal').filter({ hasText: /Nhóm tài liệu|Tên nhóm/i }).last();
      if (await groupModal.count()) {
        const inp = groupModal.locator('input').first();
        if (name != null && await inp.count()) {
          await inp.click({ force: true }).catch(() => null);
          await inp.fill(name, { force: true, timeout: 15000 }).catch(async () => {
            await inp.evaluate((el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, name);
          });
        }
        await clickVisible(groupModal.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }));
        await page.waitForTimeout(800);
      } else if (name != null) {
        const i = (await D.count()) - 1;
        if (i >= 0) await D.setName(i, name);
      }
      return Math.max((await D.count()) - 1, 0);
    },
    nameInp: (i) => cards().nth(i).locator('input[placeholder="Tên chủ đề"], input[placeholder="Tên nhóm tài liệu"], input[placeholder*="Tên nhóm"], input[placeholder*="Tên chủ đề"]'),
    async setName(i, name, { paste = false, ...opts } = {}) {
      await D.expand(i); const inp = D.nameInp(i);
      await inp.click({ force: true }).catch(() => null); await page.keyboard.press('Control+A'); await page.keyboard.press('Delete');
      if (name) {
        if (paste || name.length > 60) {
          await inp.fill(name, { force: true, timeout: 15000 }).catch(async () => {
            await inp.evaluate((el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, name);
          });
        } else await page.keyboard.type(name, { delay: 8 });
      }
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
    async swOn(i, k) {
      await D.expand(i);
      const sw = D.sw(i, k);
      if (!(await sw.count())) return false;
      return sw.evaluate((e) => e.classList.contains('ant-switch-checked'), { timeout: 5000 }).catch(() => false);
    },
    async swDisabled(i, k) {
      await D.expand(i);
      const sw = D.sw(i, k);
      if (!(await sw.count())) return true;
      return sw.evaluate((e) => e.classList.contains('ant-switch-disabled') || e.disabled, { timeout: 5000 }).catch(() => true);
    },
    async setSw(i, k, on) {
      await D.expand(i);
      const sw = D.sw(i, k);
      if (!(await sw.count())) return;
      if ((await D.swOn(i, k)) !== on) { await sw.click({ force: true }).catch(() => null); await page.waitForTimeout(500); }
    },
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
      await btn.click({ force: true, timeout: 8000 }).catch(async () => {
        await btn.evaluate((el) => el.click()).catch(() => null);
      });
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
      let added = await clickVisible(dlg().locator('button').filter({ hasText: /Thêm tài liệu/ }));
      if (!added) added = await clickVisible(page.locator('button').filter({ has: page.locator('.anticon-plus') }));
      await page.waitForTimeout(1500);
      const input = page.locator('input[type=file]').last();
      await input.waitFor({ state: 'attached', timeout: 15000 });
      await Promise.race([
        input.setInputFiles(file),
        page.waitForTimeout(30000).then(() => { throw new Error('TOOL: setInputFiles timeout khi Thêm tài liệu'); }),
      ]);
      await page.waitForTimeout(3000);
      const conf = page.locator('.ant-modal').filter({ hasText: /File chờ xác nhận|Kéo file|Xác nhận/ }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last();
      if (await conf.count()) {
        await conf.click({ force: true, timeout: 8000 }).catch(async () => {
          await conf.evaluate((el) => el.click()).catch(() => null);
        });
      }
      await page.waitForTimeout(2000);
    },
  };
  return D;
}

module.exports = { Form, SW, LBL, toastOf, toastPoll, clickVisible, san };
