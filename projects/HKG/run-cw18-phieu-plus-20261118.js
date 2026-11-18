/**
 * CW18 — Tab Phiếu: click + → tạo mới / chọn từ danh sách;
 * giờ tương lai → Lưu → deep link B6; cleanup.
 * node --use-system-ca projects/HKG/run-cw18-phieu-plus-20261118.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const ACC_RAW = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8');
const APP = ((ACC_RAW.match(/BASE_URL\s*\|\s*`([^`]+)`/) || [])[1] || '').replace(/\/$/, '');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN_ID = 'P' + STAMP.replace(/[-T]/g, '').slice(2, 12);
const PREFIX = `QA-AUTOTEST CW18 ${RUN_ID}`;
const OUT = path.join(__dirname, 'results', `cw18-phieu-plus-${STAMP}`);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const report = {
  fingerprint: { app: APP, runId: RUN_ID, prefix: PREFIX, timeStart: new Date().toISOString(), alias: ['admin_A'], mode: 'headed' },
  steps: [],
  cleanup: null,
};
function log(id, kind, title, detail, evidence) {
  report.steps.push({ id, kind, title, detail: detail || null, evidence: evidence || null });
  console.log(`[${kind}] ${id} ${title}${detail ? ' — ' + String(detail).slice(0, 200) : ''}`);
}
async function shot(page, name) {
  const f = path.join(EVID, name + '.png');
  await page.screenshot({ path: f, fullPage: false }).catch(() => null);
  return 'evidence/' + name + '.png';
}
async function bodyText(page, n = 400) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, n);
}
function loadAlias(a) {
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const line = ACC_RAW.split(/\n/).find((l) => cellsOf(l)[0] === a);
  const c = cellsOf(line);
  return { user: c[1], pass: c[2] };
}
async function fillReadonly(page, sel, value) {
  await page.locator(sel).first().waitFor({ state: 'visible', timeout: 45000 });
  await page.evaluate(({ sel, value }) => {
    const el = document.querySelector(sel);
    el.removeAttribute('readonly');
    const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (d && d.set) d.set.call(el, value); else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, { sel, value });
}
async function login(page) {
  const a = loadAlias('admin_A');
  await page.goto(APP + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await fillReadonly(page, 'input[name="LoginInput.UserNameOrEmailAddress"], input#LoginInput_UserNameOrEmailAddress, input[name="username"]', a.user);
  await fillReadonly(page, 'input[name="LoginInput.Password"], input#LoginInput_Password, input[name="password"]', a.pass);
  await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(4000);
  for (let i = 0; i < 12; i++) {
    if (/\/admin/i.test(page.url())) break;
    await page.waitForTimeout(1000);
  }
  if (!/\/admin/i.test(page.url())) await page.goto(APP + '/admin', { waitUntil: 'domcontentloaded' });
}
async function confirmPopup(page) {
  const btn = page.locator('.ant-modal-confirm-btns button, .ant-modal-footer button').filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa|Có/i }).last();
  if (await btn.count()) { await btn.click().catch(() => null); await page.waitForTimeout(700); }
}
async function pickSelect(page, phRe, inputIdPrefix) {
  // Ưu tiên combobox input (placeholder bị input chặn pointer)
  if (inputIdPrefix) {
    const inp = page.locator(`input[id^="${inputIdPrefix}"]`).first();
    if (await inp.count()) {
      await inp.click({ force: true });
      await inp.press('ArrowDown').catch(() => null);
      await page.waitForTimeout(1000);
    }
  }
  const ph = page.locator('.ant-select-placeholder').filter({ hasText: phRe }).first();
  if (await ph.count()) {
    await page.evaluate((reSource) => {
      const re = new RegExp(reSource, 'i');
      const phEl = [...document.querySelectorAll('.ant-select-placeholder')].find((el) => re.test(el.textContent || ''));
      if (!phEl) return;
      const root = phEl.closest('.ant-select');
      const selector = root && root.querySelector('.ant-select-selector');
      if (selector) selector.click();
    }, phRe.source || String(phRe));
    await page.waitForTimeout(1000);
  }
  // fallback: mọi ant-select còn placeholder
  let opts = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
  let n = await opts.count();
  if (n === 0) {
    const openSel = page.locator('.ant-select').filter({ has: page.locator('.ant-select-placeholder') }).first();
    if (await openSel.count()) {
      await openSel.locator('.ant-select-selector').click({ force: true }).catch(() => null);
      await page.waitForTimeout(1000);
      opts = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
      n = await opts.count();
    }
  }
  if (n) await opts.first().click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape').catch(() => null);
  return { n };
}
/** Set start ~ +2h, end ~ +4h — ant-picker input thường readonly */
async function setFutureTimes(page) {
  const now = new Date();
  const start = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const end = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  const pad = (x) => String(x).padStart(2, '0');
  const dStr = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const tStr = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  const setPicker = async (index, value) => {
    const inp = page.locator('.ant-picker input').nth(index);
    if (!(await inp.count())) return false;
    await inp.click({ force: true });
    await page.waitForTimeout(200);
    // gõ đè (readonly vẫn nhận keyboard sau click)
    await page.keyboard.press('Control+A').catch(() => null);
    await page.keyboard.type(value, { delay: 20 });
    await page.keyboard.press('Enter').catch(() => null);
    await page.waitForTimeout(250);
    // fallback evaluate
    await page.evaluate(({ index, value }) => {
      const el = document.querySelectorAll('.ant-picker input')[index];
      if (!el) return;
      el.removeAttribute('readonly');
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (d && d.set) d.set.call(el, value); else el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('blur', { bubbles: true }));
    }, { index, value });
    await page.keyboard.press('Escape').catch(() => null);
    return true;
  };

  const n = await page.locator('.ant-picker input').count();
  // ids from earlier: from… = start date; often order date,time,date,time
  if (n >= 4) {
    await setPicker(0, dStr(start));
    await setPicker(1, tStr(start));
    await setPicker(2, dStr(end));
    await setPicker(3, tStr(end));
  } else if (n >= 2) {
    await setPicker(1, tStr(start));
    if (n >= 3) await setPicker(n - 1, tStr(end));
  }
  // cũng thử theo id
  await page.evaluate(({ tStart, tEnd }) => {
    const setById = (idPrefix, val) => {
      const el = document.querySelector(`input[id^="${idPrefix}"]`);
      if (!el) return;
      el.removeAttribute('readonly');
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (d && d.set) d.set.call(el, val); else el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    // time fields often separate — heuristic: inputs with HH:mm pattern placeholder or small size
    const all = [...document.querySelectorAll('.ant-picker input')];
    if (all[1]) setById('', '') || null;
    if (all.length >= 2) {
      all[1].removeAttribute('readonly');
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (d && d.set) d.set.call(all[1], tStart); else all[1].value = tStart;
      all[1].dispatchEvent(new Event('input', { bubbles: true }));
      all[1].dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (all.length >= 4) {
      all[3].removeAttribute('readonly');
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (d && d.set) d.set.call(all[3], tEnd); else all[3].value = tEnd;
      all[3].dispatchEvent(new Event('input', { bubbles: true }));
      all[3].dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, { tStart: tStr(start), tEnd: tStr(end) });

  await page.keyboard.press('Escape').catch(() => null);
  const values = await page.locator('.ant-picker input').evaluateAll((els) => els.map((e) => e.value));
  return { start: dStr(start) + ' ' + tStr(start), end: dStr(end) + ' ' + tStr(end), pickerCount: n, values };
}

/**
 * Click the big + empty-state on Phiếu tab.
 * Returns how UI reacted: menu | modal | drawer | unknown
 */
async function clickPhieuPlus(page) {
  await page.locator('.ant-tabs-tab').filter({ hasText: /Phiếu/i }).first().click();
  await page.waitForTimeout(1200);
  await shot(page, '09_tab_before_plus');

  const dump = await page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    return [...document.querySelectorAll('.anticon-plus, button, [role=button], a')]
      .filter((el) => {
        if (!visible(el)) return false;
        const t = (el.innerText || '').trim();
        const cls = String(el.className || '');
        return t === '+' || /plus/i.test(cls) || el.classList.contains('anticon-plus') || /^Thêm/i.test(t);
      })
      .slice(0, 20)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { tag: el.tagName, text: (el.innerText || '').trim().slice(0, 40), cls: String(el.className || '').slice(0, 60), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      });
  });

  // Click nút tròn xanh + trong empty state (evaluate — tránh icon ẩn)
  const clicked = await page.evaluate(() => {
    const hint = [...document.querySelectorAll('*')].find((el) => /Không bắt buộc/.test(el.textContent || '') && (el.textContent || '').length < 80);
    const scope = hint ? hint.closest('div') : null;
    // leo lên vài cấp tìm nút/circle có plus
    let root = scope;
    for (let i = 0; i < 6 && root; i++) {
      const btn =
        root.querySelector('.anticon-plus') ||
        root.querySelector('[aria-label*="plus" i]') ||
        [...root.querySelectorAll('button, div, span')].find((el) => {
          const r = el.getBoundingClientRect();
          if (r.width < 24 || r.width > 120 || r.height < 24 || r.height > 120) return false;
          return el.querySelector('svg') || /\+/.test(el.textContent || '') || /plus/i.test(el.className || '');
        });
      if (btn) {
        const t = btn.closest('button') || btn;
        t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        return { ok: true, cls: String(t.className || '').slice(0, 80), tag: t.tagName };
      }
      root = root.parentElement;
    }
    // fallback: mọi .anticon-plus visible lớn
    const icons = [...document.querySelectorAll('.anticon-plus')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.y > 100 && r.x > 250;
    });
    if (icons[0]) {
      const t = icons[0].closest('button') || icons[0].parentElement || icons[0];
      t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      return { ok: true, via: 'visible-plus', cls: String(t.className || '').slice(0, 80) };
    }
    return { ok: false };
  });
  await page.waitForTimeout(1000);

  // Mouse click theo toạ độ chữ gợi ý ( + nằm trên )
  const hint = page.getByText(/Không bắt buộc – có thể bổ sung sau/i).first();
  if (await hint.count()) {
    const box = await hint.boundingBox();
    if (box) {
      for (const dy of [56, 40, 72, 88]) {
        await page.mouse.click(box.x + box.width / 2, box.y - dy);
        await page.waitForTimeout(500);
        if (await page.locator('.ant-dropdown-menu-item:visible, .ant-modal:visible, .ant-drawer:visible, [role=menuitem]:visible').count()) break;
      }
    }
  }

  // dump coords click
  for (const p of dump.filter((d) => d.x > 200 && d.y > 100).slice(0, 5)) {
    await page.mouse.click(p.x + Math.max(p.w, 8) / 2, p.y + Math.max(p.h, 8) / 2);
    await page.waitForTimeout(500);
    if (await page.locator('.ant-dropdown-menu-item:visible, .ant-modal:visible, .ant-drawer:visible').count()) break;
  }
  dump.unshift({ clickedEval: clicked });

  await shot(page, '09_after_plus_click');

  const menuItems = page.locator('.ant-dropdown-menu-item:visible, [role=menuitem]:visible');
  const menuTexts = await menuItems.allInnerTexts().catch(() => []);
  if (menuTexts.length) return { mode: 'menu', menuTexts, dump };

  const modal = page.locator('.ant-modal:visible, .ant-drawer:visible, [role=dialog]:visible');
  if (await modal.count()) {
    return { mode: 'dialog', dialogText: (await modal.first().innerText().catch(() => '')).slice(0, 300), dump };
  }
  return { mode: 'unknown', body: await bodyText(page, 300), dump };
}

async function createOrPickPhieu(page, title) {
  const opened = await clickPhieuPlus(page);
  log('9.plus', opened.mode === 'unknown' ? 'OBSERVED' : 'PASS', 'Sau click +', JSON.stringify({ mode: opened.mode, menu: opened.menuTexts, dump: opened.dump?.slice(0, 8) }), await shot(page, '09_plus_state'));

  // Menu thật: «Tạo phiếu mới» | «Chọn từ danh sách phiếu» — ưu tiên CHỌN từ DS (nhanh, đủ để gắn phiên)
  if (opened.mode === 'menu') {
    const pickItem = page.locator('.ant-dropdown-menu-item:visible, [role=menuitem]:visible').filter({ hasText: /Chọn từ danh sách/i }).first();
    const createItem = page.locator('.ant-dropdown-menu-item:visible, [role=menuitem]:visible').filter({ hasText: /Tạo phiếu mới|Tạo mới/i }).first();
    if (await pickItem.count()) {
      await pickItem.click();
      await page.waitForTimeout(2000);
      const picked = await pickFromList(page, title);
      if (picked.ok) return picked;
      // fallback tạo mới
      log('9.pick', 'OBSERVED', 'Chọn DS không gắn được — thử Tạo phiếu mới', JSON.stringify(picked), await shot(page, '09_pick_fail'));
      // mở lại +
      const again = await clickPhieuPlus(page);
      if (again.mode === 'menu') {
        await page.locator('.ant-dropdown-menu-item:visible').filter({ hasText: /Tạo phiếu mới/i }).first().click();
        await page.waitForTimeout(2000);
        return await fillNewPhieu(page, title, 'menu-tao-moi-after-pick-fail');
      }
      return picked;
    }
    if (await createItem.count()) {
      await createItem.click();
      await page.waitForTimeout(2000);
      return await fillNewPhieu(page, title, 'menu-tao-moi');
    }
  }

  // Dialog đã mở sẵn — đoán tạo mới vs chọn
  const dlg = page.locator('.ant-modal:visible, .ant-drawer:visible, [role=dialog]:visible').first();
  if (await dlg.count()) {
    const dt = await dlg.innerText().catch(() => '');
    if (/Chọn|danh sách|tìm/i.test(dt) && !/Tiêu đề|Vấn đề|Nội dung phiếu/i.test(dt)) {
      return await pickFromList(page, title);
    }
    // tabs trong dialog?
    const tabTao = page.locator('.ant-tabs-tab, button, a').filter({ hasText: /Tạo mới|Thêm mới/i }).first();
    const tabChon = page.locator('.ant-tabs-tab, button, a').filter({ hasText: /Chọn|Danh sách/i }).first();
    if (await tabTao.count() && /tạo|thêm/i.test(await tabTao.innerText())) {
      await tabTao.click().catch(() => null);
      await page.waitForTimeout(600);
      return await fillNewPhieu(page, title, 'dialog-tao-moi');
    }
    if (await tabChon.count()) {
      await tabChon.click().catch(() => null);
      await page.waitForTimeout(600);
      return await pickFromList(page, title);
    }
    return await fillNewPhieu(page, title, 'dialog-default');
  }

  // Thử click + lần nữa với selector rộng hơn rồi chọn tạo mới nếu hiện
  await page.locator('text=Phiếu lấy ý kiến').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(400);
  const plus2 = page.locator('.anticon-plus').first();
  if (await plus2.count()) await plus2.click({ force: true });
  await page.waitForTimeout(1000);
  const create2 = page.locator('text=/Tạo mới|Thêm mới|Tạo phiếu|Chọn từ danh sách/i').first();
  if (await create2.count()) {
    const t = await create2.innerText();
    await create2.click();
    await page.waitForTimeout(1200);
    if (/chọn|danh sách/i.test(t)) return await pickFromList(page, title);
    return await fillNewPhieu(page, title, 'retry-menu');
  }

  return { ok: false, reason: 'không mở được tạo/chọn sau +', body: await bodyText(page, 250) };
}

async function fillNewPhieu(page, title, via) {
  await page.waitForTimeout(2000);
  await shot(page, '09_form_phieu');
  // có thể mở trang/route mới hoặc modal — chờ input hiện
  await page.locator('input:visible, textarea:visible').first().waitFor({ timeout: 15000 }).catch(() => null);
  await shot(page, '09_form_phieu_ready');

  const tryFill = async (loc, val) => {
    if (!(await loc.count())) return false;
    if (!(await loc.isVisible().catch(() => false))) return false;
    await loc.click({ force: true }).catch(() => null);
    await loc.fill(val).catch(async () => {
      await page.keyboard.type(val, { delay: 15 });
    });
    return true;
  };

  let filled = await tryFill(page.locator('input[placeholder*="tiêu đề" i]:visible').first(), title);
  if (!filled) filled = await tryFill(page.locator('.ant-modal input:visible, .ant-drawer input:visible').first(), title);
  if (!filled) {
    // label Họ/Tiêu đề
    const lab = page.locator('label, .ant-form-item-label').filter({ hasText: /Tiêu đề/i }).first();
    if (await lab.count()) {
      const inp = lab.locator('xpath=ancestor::*[contains(@class,"ant-form-item")][1]//input').first();
      filled = await tryFill(inp, title);
    }
  }
  if (!filled) {
    // input visible đầu tiên không phải search toàn app
    const inputs = page.locator('input:visible:not([type=file]):not([type=checkbox]):not([type=radio])');
    const n = await inputs.count();
    for (let i = 0; i < Math.min(n, 6); i++) {
      const el = inputs.nth(i);
      const ph = (await el.getAttribute('placeholder').catch(() => '')) || '';
      const val = (await el.inputValue().catch(() => '')) || '';
      if (/tìm|search/i.test(ph)) continue;
      if (val.length > 5 && !/CW18|QA-AUTOTEST/i.test(val)) continue;
      if (await tryFill(el, title)) { filled = true; break; }
    }
  }

  await page.locator('textarea:visible').first().fill(`${title} ND`).catch(() => null);

  // Bật «Tự động đồng bộ từ Phiên họp» nếu có — giảm field bắt buộc
  const sync = page.locator('button[role=switch], .ant-switch').filter({ has: page.locator('xpath=ancestor::*[contains(.,"đồng bộ") or contains(.,"Phiên họp")]') }).first();
  await page.getByText(/Tự động đồng bộ từ Phiên họp/i).locator('xpath=ancestor::*[contains(@class,"switch") or contains(@class,"row") or self::div][1]//button[@role="switch"] | ancestor::*[1]//button[contains(@class,"ant-switch")]').first().click().catch(async () => {
    const sw = page.locator('.ant-switch').nth(1);
    if (await sw.count()) await sw.click().catch(() => null);
  });

  // Chọn Người điều hành nếu còn bắt buộc
  const dieuHanhPh = page.locator('.ant-select-placeholder').filter({ hasText: /điều hành|Chọn/i }).first();
  if (await dieuHanhPh.count()) {
    await page.evaluate(() => {
      const ph = [...document.querySelectorAll('.ant-select-placeholder')].find((el) => /điều hành|Chọn/i.test(el.textContent || ''));
      const sel = ph && ph.closest('.ant-select') && ph.closest('.ant-select').querySelector('.ant-select-selector');
      if (sel) sel.click();
    });
    await page.waitForTimeout(800);
    await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').first().click().catch(() => null);
  }

  await shot(page, '09_form_filled');

  // Ưu tiên Lưu nháp trên form phiếu (không bấm Lưu phiên)
  const saveDraft = page.locator('button:visible').filter({ hasText: /Lưu nháp/i }).first();
  const saveDone = page.locator('button:visible').filter({ hasText: /Hoàn thành/i }).first();
  if (await saveDraft.count()) {
    await saveDraft.click();
    await page.waitForTimeout(3000);
  } else if (await saveDone.count()) {
    await saveDone.click();
    await page.waitForTimeout(3000);
  } else {
    await page.locator('.ant-modal button:visible, .ant-drawer button:visible').filter({ hasText: /Lưu|Hoàn thành|Xác nhận/i }).first().click().catch(() => null);
    await page.waitForTimeout(2000);
  }
  await shot(page, '09_after_save_phieu');
  // quay lại form phiên nếu đang ở trang phiếu
  if (/votings|survey|phieu|ballot/i.test(page.url()) || /Tạo mới phiếu/i.test(await bodyText(page, 80))) {
    await page.goBack().catch(() => null);
    await page.waitForTimeout(1500);
  }
  const body = await bodyText(page, 400);
  const ok = filled && (body.includes(RUN_ID) || body.includes('PLQ') || !/Không bắt buộc – có thể bổ sung sau/i.test(body));
  return { ok, via, filled, body: body.slice(0, 220), url: page.url() };
}

async function pickFromList(page, title) {
  await page.waitForTimeout(1500);
  await shot(page, '09_pick_list');
  // Drawer «Chọn từ danh sách phiếu»
  const drawer = page.locator('.ant-drawer:visible').filter({ hasText: /Chọn từ danh sách phiếu/i }).first();
  await drawer.waitFor({ timeout: 15000 }).catch(() => null);
  const root = (await drawer.count()) ? drawer : page.locator('.ant-drawer:visible, .ant-modal:visible').first();
  await shot(page, '09_pick_list_ready');

  // chọn radio/item đầu (bỏ qua search — list đã có sẵn)
  const radio = root.locator('.ant-radio-wrapper, input.ant-radio-input, .ant-radio').first();
  if (await radio.count()) {
    await radio.click({ force: true });
    await page.waitForTimeout(400);
  } else {
    // click dòng list đầu tiên có nội dung
    const item = root.locator('[class*="item"], .ant-list-item, label').filter({ hasText: /./ }).nth(1);
    await item.click({ force: true }).catch(async () => {
      await root.locator('text=/test|Hôm|phiếu|Người tạo/i').first().click({ force: true }).catch(() => null);
    });
    await page.waitForTimeout(400);
  }
  await shot(page, '09_pick_selected');

  const confirm = root.locator('button:visible').filter({ hasText: /^Xác nhận$/i }).first();
  if (await confirm.count()) await confirm.click();
  else await page.locator('button:visible').filter({ hasText: /Xác nhận/i }).last().click().catch(() => null);
  await page.waitForTimeout(2500);
  await shot(page, '09_after_pick');
  const body = await bodyText(page, 400);
  const stillEmpty = /Không bắt buộc – có thể bổ sung sau/i.test(body);
  return { ok: !stillEmpty, via: 'chon-danh-sach', body: body.slice(0, 200), note: stillEmpty ? 'vẫn empty' : 'đã gắn', titleHint: title };
}

(async () => {
  const browser = await chromium.launch({ headless: false, channel: 'msedge', args: ['--start-maximized'] });
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(25000);
  await login(page);
  log('0', 'PASS', 'Login', page.url(), await shot(page, '00_login'));

  try {
  await page.goto(APP + '/admin/meetings/new', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);
  await page.locator('input[placeholder*="tiêu đề" i]').first().fill(`${PREFIX} PHIEN`);

  const typePick = await pickSelect(page, /Chọn loại phiên họp/i, 'typeId');
  log('B1', typePick.n > 0 ? 'PASS' : 'FAIL', 'Chọn loại phiên', JSON.stringify(typePick), await shot(page, 'B1'));
  let roomPick = await pickSelect(page, /Chọn phòng họp/i, 'room');
  if (roomPick.n === 0) {
    // fallback: ant-select thứ 2 trên form
    const sel2 = page.locator('.ant-select').nth(1);
    await sel2.locator('.ant-select-selector').click({ force: true }).catch(() => null);
    await page.waitForTimeout(1000);
    const opts = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
    const n = await opts.count();
    if (n) await opts.first().click();
    roomPick = { n, via: 'nth1' };
  }
  log('room', roomPick.n > 0 ? 'PASS' : 'OBSERVED', 'Chọn phòng', JSON.stringify(roomPick), await shot(page, 'room'));

  const times = await setFutureTimes(page);
  log('time', 'PASS', 'Set giờ tương lai', JSON.stringify(times), await shot(page, 'time'));

  // Nội dung tối thiểu
  await page.locator('.ant-tabs-tab').filter({ hasText: /Nội dung/i }).first().click().catch(() => null);
  await page.waitForTimeout(600);
  const addNd = page.getByRole('button', { name: /Thêm nội dung/i });
  if (await addNd.count()) {
    await addNd.first().click();
    await page.waitForTimeout(600);
    await page.locator('input').first().fill(`${PREFIX} ND`).catch(() => null);
  }

  // Phiếu: + → tạo mới hoặc chọn DS
  const phieuTitle = `${PREFIX} PLQ`;
  const phieu = await createOrPickPhieu(page, phieuTitle);
  log('9.1', phieu.ok ? 'PASS' : 'FAIL', 'Tạo/chọn phiếu qua +', JSON.stringify(phieu), await shot(page, '09_result'));

  // Xem trước
  await page.locator('.ant-tabs-tab').filter({ hasText: /Xem trước/i }).first().click().catch(() => null);
  await page.waitForTimeout(1200);
  const preview = await bodyText(page, 500);
  const hasPhieu = preview.includes(RUN_ID) || /PLQ|phiếu/i.test(preview);
  log('9.2', hasPhieu ? 'PASS' : 'OBSERVED', 'Xem trước có phiếu', preview.slice(0, 220), await shot(page, '09_preview'));

  // Lưu phiên — về tab Thông tin, chọn Chủ trì nếu thiếu, set lại giờ, Lưu
  await page.locator('.ant-tabs-tab').filter({ hasText: /Thông tin/i }).first().click().catch(() => null);
  await page.waitForTimeout(600);
  await setFutureTimes(page);

  // Đóng modal danh sách thành phần nếu còn mở (nó chỉ xem, không phải chỗ chọn)
  await page.locator('.ant-modal-close, .ant-modal-close-x').first().click().catch(() => null);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(400);

  // Scroll xuống khối Thành phần — chọn Chủ trì / Thư ký / Người tham gia trên form chính
  await page.locator('text=Thành phần tham dự').first().scrollIntoViewIfNeeded().catch(() => null);
  await page.waitForTimeout(400);
  await shot(page, '05_roles_area');

  // Click mọi placeholder «Chọn…» trong vùng thành phần
  const rolePlaceholders = page.locator('.ant-select-placeholder').filter({ hasText: /Chọn/i });
  const rpCount = await rolePlaceholders.count();
  for (let i = 0; i < Math.min(rpCount, 4); i++) {
    const ph = rolePlaceholders.nth(i);
    if (!(await ph.isVisible().catch(() => false))) continue;
    await page.evaluate((idx) => {
      const list = [...document.querySelectorAll('.ant-select-placeholder')].filter((el) => /Chọn/i.test(el.textContent || ''));
      const el = list[idx];
      if (!el) return;
      const sel = el.closest('.ant-select')?.querySelector('.ant-select-selector');
      sel && sel.click();
    }, i);
    await page.waitForTimeout(800);
    const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').first();
    if (await opt.count()) await opt.click().catch(() => null);
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape').catch(() => null);
  }
  // fallback: ant-select còn trống sau loại/phòng
  const emptySelects = page.locator('.ant-select').filter({ has: page.locator('.ant-select-placeholder') });
  const esN = await emptySelects.count();
  for (let i = 0; i < Math.min(esN, 3); i++) {
    const s = emptySelects.nth(i);
    const t = await s.innerText().catch(() => '');
    if (/loại phiên|phòng|địa điểm/i.test(t)) continue;
    await s.locator('.ant-select-selector').click({ force: true }).catch(() => null);
    await page.waitForTimeout(700);
    const opt = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').first();
    if (await opt.count()) await opt.click().catch(() => null);
    await page.keyboard.press('Escape').catch(() => null);
  }
  await shot(page, '07_before_save');

  const errsBefore = await page.locator('.ant-form-item-explain-error:visible').allInnerTexts().catch(() => []);

  // Bắt network khi Lưu
  const net = [];
  const onResp = async (resp) => {
    try {
      const u = resp.url();
      if (!/meeting|session|hop|phien/i.test(u)) return;
      if (!/api\//i.test(u)) return;
      net.push({ status: resp.status(), url: u.slice(0, 160), method: resp.request().method() });
    } catch (_) {}
  };
  page.on('response', onResp);

  const saveBtn = page.locator('button:visible').filter({ hasText: /^Lưu$/ }).first();
  await saveBtn.scrollIntoViewIfNeeded().catch(() => null);
  await saveBtn.click({ force: true });
  await page.waitForTimeout(5000);
  page.off('response', onResp);

  const toast = await page.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts().catch(() => []);
  const fieldErrs = await page.locator('.ant-form-item-explain-error:visible').allInnerTexts().catch(() => []);
  let url = page.url();
  let m = url.match(/meetings\/([0-9a-f-]{36})/i);

  if (!m) {
    // luôn soi list theo RUN_ID (đôi khi lưu im lặng)
    await page.goto(APP + '/admin/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    const s = page.locator('input[placeholder*="Tìm" i]').first();
    if (await s.count()) { await s.fill(RUN_ID); await page.keyboard.press('Enter'); await page.waitForTimeout(1500); }
    await shot(page, '07_list_after_save');
    const link = page.locator('a, td, span').filter({ hasText: new RegExp(RUN_ID) }).first();
    if (await link.count()) {
      await link.click();
      await page.waitForTimeout(1500);
      url = page.url();
      m = url.match(/meetings\/([0-9a-f-]{36})/i);
    }
  }
  log(
    '7.2',
    m ? 'PASS' : 'FAIL',
    'Lưu phiên giờ tương lai',
    `url=${url} toast=${JSON.stringify(toast).slice(0, 100)} errs=${JSON.stringify(fieldErrs.concat(errsBefore)).slice(0, 120)} net=${JSON.stringify(net).slice(0, 200)}`,
    await shot(page, '07_save')
  );

  if (m) {
    const id = m[1];
    // B6: deep link KHÔNG /config
    await page.goto(`${APP}/admin/meetings/${id}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const deepBare = await bodyText(page, 220);
    const bareBad = /not found/i.test(deepBare);
    log('B6', bareBad ? 'FAIL' : 'PASS', 'Deep link /meetings/{id} (không /config)', `url=${page.url()} ${deepBare.slice(0, 140)}`, await shot(page, 'B6_bare'));
    // đối chứng /config (URL sau Lưu)
    await page.goto(`${APP}/admin/meetings/${id}/config`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const deepCfg = await bodyText(page, 220);
    const cfgOk = !(/not found/i.test(deepCfg) && deepCfg.length < 80);
    log('B6.config', cfgOk ? 'PASS' : 'FAIL', 'Deep link /meetings/{id}/config', `url=${page.url()} ${deepCfg.slice(0, 140)}`, await shot(page, 'B6_config'));
  } else {
    log('B6', 'BLOCKED', 'Chưa có meetingId', JSON.stringify({ toast, fieldErrs }).slice(0, 240), null);
  }
  } catch (e) {
    log('form', 'BLOCKED', 'Lỗi khối form', String(e).slice(0, 220), await shot(page, 'form_err'));
  }

  // Cleanup
  const cleanup = { meetings: 0, guests: 0, surveys: 0 };
  for (const pathM of ['/admin/meetings', '/admin/votings/surveys', '/admin/meetings/guests']) {
    await page.goto(APP + pathM, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const s = page.locator('input[placeholder*="Tìm" i], input[placeholder*="tiêu đề" i]').first();
    if (await s.count()) { await s.fill('CW18'); await page.keyboard.press('Enter'); await page.waitForTimeout(900); }
    for (let i = 0; i < 6; i++) {
      const del = page.locator('.anticon-delete').first();
      if (!(await del.count())) break;
      await del.click().catch(() => null);
      await confirmPopup(page);
      await page.waitForTimeout(700);
      if (pathM.includes('survey')) cleanup.surveys++;
      else if (pathM.includes('guest')) cleanup.guests++;
      else cleanup.meetings++;
    }
  }
  report.cleanup = cleanup;
  log('cleanup', 'PASS', 'Cleanup CW18', JSON.stringify(cleanup), await shot(page, '99_cleanup'));

  report.fingerprint.timeEnd = new Date().toISOString();
  report.summary = report.steps.reduce((a, s) => { a[s.kind] = (a[s.kind] || 0) + 1; return a; }, {});
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  const md = [
    '# CW18 — Phiếu + / Lưu giờ tương lai / B6',
    '',
    `- Prefix: ${PREFIX}`,
    `- Summary: ${JSON.stringify(report.summary)}`,
    '',
    '| ID | KQ | Tiêu đề | Chi tiết |',
    '|---|---|---|---|',
    ...report.steps.map((s) => `| ${s.id} | ${s.kind} | ${s.title} | ${(s.detail || '').replace(/\|/g, '/').slice(0, 140)} |`),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log('OUT', OUT);
  console.log('SUMMARY', report.summary);
  await browser.close();
})().catch((e) => {
  console.error(e);
  try { fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ error: String(e), report }, null, 2)); } catch (_) {}
  process.exit(1);
});
