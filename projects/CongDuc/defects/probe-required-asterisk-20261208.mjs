/**
 * Probe Admin Product QC: trường bắt buộc thiếu dấu *
 * node projects/CongDuc/defects/probe-required-asterisk-20261208.mjs
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(dir, 'probe-required-asterisk-20261208.json');
const BASE = 'https://congduc-qc.qchub.vn';
const ADMIN = `${BASE}/Admin`;
const USER = 'admin';
const PASS = 'Qc@06#286';

const findings = [];
const visited = new Set();
const notes = [];

function pushFinding(f) {
  const key = `${f.screen}|${f.field}|${f.context}`;
  if (findings.some((x) => `${x.screen}|${x.field}|${x.context}` === key)) return;
  findings.push(f);
}

async function login(page) {
  await page.goto(ADMIN, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  // login form variants
  const user = page.locator('input[name="UserName"], input[name="username"], input[type="email"], input[placeholder*="đăng nhập" i], input[placeholder*="email" i], input[placeholder*="Username" i]').first();
  const pass = page.locator('input[type="password"]').first();
  if (await user.count()) {
    await user.fill(USER);
    await pass.fill(PASS);
    const btn = page.locator('button[type="submit"], button:has-text("Đăng nhập"), input[type="submit"]').first();
    await btn.click();
    await page.waitForTimeout(3000);
  }
  // if still on login, try ABP style
  if (page.url().toLowerCase().includes('login') || (await page.locator('input[type="password"]').count())) {
    const u2 = page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').first();
    if (await u2.count()) {
      await u2.fill(USER);
      await page.locator('#LoginInput_Password, input[name="LoginInput.Password"], input[type="password"]').first().fill(PASS);
      await page.locator('button[type="submit"]').first().click();
      await page.waitForTimeout(4000);
    }
  }
  notes.push({ step: 'afterLogin', url: page.url() });
}

async function collectNavHrefs(page) {
  return page.evaluate(() => {
    const anchors = [...document.querySelectorAll('a[href]')];
    const hrefs = [];
    for (const a of anchors) {
      const href = a.getAttribute('href') || '';
      const text = (a.innerText || a.textContent || '').trim().replace(/\s+/g, ' ');
      if (!href || href === '#' || href.startsWith('javascript:')) continue;
      if (!/Admin|Merit|CongDuc|quan-tri|quantri/i.test(href) && !href.startsWith('/')) continue;
      try {
        const u = new URL(href, location.origin);
        if (u.origin !== location.origin) continue;
        if (!/Admin/i.test(u.pathname)) continue;
        hrefs.push({ href: u.href, text: text.slice(0, 80) });
      } catch {}
    }
    // unique
    const seen = new Set();
    return hrefs.filter((h) => {
      if (seen.has(h.href)) return false;
      seen.add(h.href);
      return true;
    });
  });
}

async function scanVisibleForms(page, screen) {
  const items = await page.evaluate((screenName) => {
    const out = [];
    const formItems = [...document.querySelectorAll('.ant-form-item, .form-group, .mb-3, [class*="FormItem"], label')];
    const seen = new Set();

    function labelText(el) {
      const lab = el.querySelector?.('label') || (el.tagName === 'LABEL' ? el : null);
      const t = (lab?.innerText || lab?.textContent || el.getAttribute?.('aria-label') || '').replace(/\s+/g, ' ').trim();
      return t;
    }

    function hasAsteriskVisual(el) {
      const lab = el.querySelector?.('label') || (el.tagName === 'LABEL' ? el : null);
      if (!lab) return false;
      const text = lab.innerText || '';
      if (/\*/.test(text)) return true;
      // ant design required mark
      const mark = lab.querySelector('.ant-form-item-required, .ant-form-item-tooltip') || el.querySelector('.ant-form-item-required');
      // CSS ::before content often has *; check computed on label.ant-form-item-required
      const styleEl = lab.classList?.contains('ant-form-item-required') ? lab : el.querySelector('label.ant-form-item-required, .ant-form-item-label > label');
      if (styleEl) {
        const before = getComputedStyle(styleEl, '::before').content || '';
        const after = getComputedStyle(styleEl, '::after').content || '';
        if (/[*＊]/.test(before + after) && before !== 'none' && before !== '""' && before !== "''") return true;
        // some themes put * in ::before with content "\"*\"" 
        if (before.includes('*') || after.includes('*')) return true;
      }
      // red required indicator span
      if (lab.querySelector('[class*="required"], .required, .text-danger')) {
        const rt = lab.querySelector('[class*="required"], .required, .text-danger')?.textContent || '';
        if (/\*/.test(rt)) return true;
      }
      return false;
    }

    function isRequired(el) {
      if (el.classList?.contains('ant-form-item-required')) return true;
      if (el.querySelector?.('label.ant-form-item-required, .ant-form-item-required')) return true;
      const ctrl = el.querySelector?.('input, textarea, select, [role="combobox"]');
      if (ctrl?.required || ctrl?.getAttribute('aria-required') === 'true') return true;
      // ant form with required rule often has aria-required after mount
      const inputs = el.querySelectorAll?.('input, textarea, select') || [];
      for (const i of inputs) {
        if (i.required || i.getAttribute('aria-required') === 'true') return true;
      }
      return false;
    }

    for (const el of document.querySelectorAll('.ant-form-item')) {
      const label = labelText(el);
      if (!label || label.length < 2) continue;
      const req = isRequired(el);
      const star = hasAsteriskVisual(el);
      const key = label;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        screen: screenName,
        field: label.replace(/\s*\*\s*$/, '').trim(),
        requiredMarked: req,
        hasAsterisk: star,
        context: location.pathname + location.hash,
        rawLabel: label,
      });
    }
    return out;
  }, screen);

  for (const it of items) {
    if (it.requiredMarked && !it.hasAsterisk) {
      pushFinding({
        screen,
        field: it.field,
        context: it.context,
        evidence: 'ant-form-item-required / aria-required nhưng label không hiện *',
        rawLabel: it.rawLabel,
      });
    }
  }
  return items;
}

async function tryOpenCreateDialogs(page) {
  const btnTexts = [
    'Thêm',
    'Tạo mới',
    'Tạo',
    'Lập',
    'Thêm mới',
    'Thêm loại',
    'Lập biên bản',
    'Lập phiếu',
    'New',
    'Add',
    'Create',
  ];
  const clicked = [];
  for (const t of btnTexts) {
    const btns = page.locator(`button:visible:has-text("${t}"), a:visible:has-text("${t}")`);
    const n = Math.min(await btns.count(), 4);
    for (let i = 0; i < n; i++) {
      const b = btns.nth(i);
      const txt = ((await b.innerText().catch(() => '')) || '').trim().slice(0, 60);
      try {
        await b.click({ timeout: 2000 });
        await page.waitForTimeout(800);
        clicked.push(txt);
        await scanVisibleForms(page, `${page.url()} :: dialog after «${txt}»`);
        // close modal if any
        const close = page.locator('.ant-modal-close:visible, button:has-text("Hủy"):visible, button:has-text("Đóng"):visible, button:has-text("Cancel"):visible').first();
        if (await close.count()) {
          await close.click({ timeout: 1500 }).catch(() => {});
          await page.waitForTimeout(400);
        } else {
          await page.keyboard.press('Escape');
          await page.waitForTimeout(300);
        }
      } catch {}
    }
  }
  return clicked;
}

async function submitEmptyToDetectRequired(page, screen) {
  // In open modal/form: click Lưu/OK with empty fields and read validation messages; map to labels without *
  const save = page.locator('button:visible:has-text("Lưu"), button:visible:has-text("OK"), button:visible:has-text("Xác nhận"), button:visible:has-text("Gửi"), button[type="submit"]:visible').first();
  if (!(await save.count())) return [];
  try {
    await save.click({ timeout: 1500 });
    await page.waitForTimeout(700);
  } catch {
    return [];
  }
  const msgs = await page.evaluate((screenName) => {
    const out = [];
    const explains = [...document.querySelectorAll('.ant-form-item-explain-error, .invalid-feedback, .field-validation-error, .text-danger')];
    for (const e of explains) {
      const msg = (e.innerText || '').trim();
      if (!msg) continue;
      const item = e.closest('.ant-form-item');
      const lab = item?.querySelector('label');
      const label = (lab?.innerText || '').replace(/\s+/g, ' ').trim();
      const hasStar = /\*/.test(label) || (() => {
        if (!lab) return false;
        const before = getComputedStyle(lab, '::before').content || '';
        const after = getComputedStyle(lab, '::after').content || '';
        return before.includes('*') || after.includes('*');
      })();
      const looksRequired = /bắt buộc|required|không được để trống|is required/i.test(msg);
      if (looksRequired && label && !hasStar) {
        out.push({ screen: screenName, field: label.replace(/\*$/, '').trim(), msg, context: location.pathname + location.hash });
      }
    }
    return out;
  }, screen);
  for (const m of msgs) {
    pushFinding({
      screen: m.screen,
      field: m.field,
      context: m.context,
      evidence: `Validation bắt buộc («${m.msg}») nhưng label thiếu *`,
    });
  }
  return msgs;
}

async function probePage(page, href, text) {
  if (visited.has(href)) return;
  visited.add(href);
  try {
    await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1200);
  } catch (e) {
    notes.push({ href, error: String(e.message || e) });
    return;
  }
  const screen = text || href;
  await scanVisibleForms(page, screen);
  const opened = await tryOpenCreateDialogs(page);
  // targeted: open first modal again and submit empty
  for (const t of ['Thêm', 'Tạo mới', 'Lập', 'Thêm mới', 'Thêm loại']) {
    const b = page.locator(`button:visible:has-text("${t}")`).first();
    if (!(await b.count())) continue;
    try {
      await b.click({ timeout: 1500 });
      await page.waitForTimeout(700);
      await submitEmptyToDetectRequired(page, `${screen} :: ${t}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      const close = page.locator('.ant-modal-close:visible').first();
      if (await close.count()) await close.click().catch(() => {});
    } catch {}
  }
  notes.push({ href, text, opened });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  await login(page);
  // land on admin home
  await page.goto(ADMIN, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);

  let nav = await collectNavHrefs(page);
  // also sidebar menu items that may need expand
  const menuTexts = await page.locator('.ant-menu-item, .ant-menu-submenu-title, .lpx-menu-item, nav a, .sidebar a').allTextContents().catch(() => []);
  notes.push({ menuSample: menuTexts.map((t) => t.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 80) });

  // Prefer Merit / CongDuc related
  const priority = nav.filter((n) =>
    /Merit|CongDuc|Công đức|Đối soát|Hiện vật|Phiếu|Biên bản|Bảng vàng|Thu|Chi|Danh mục|Loại/i.test(n.href + n.text),
  );
  const rest = nav.filter((n) => !priority.includes(n));
  const queue = [...priority, ...rest].slice(0, 60);

  // Explicit deep links commonly used
  const extra = [
    '/Admin/Merit/CongDuc',
    '/Admin/Merit/CongDuc/Dashboard',
    '/Admin',
  ];
  for (const p of extra) {
    queue.unshift({ href: BASE + p, text: p });
  }

  for (const n of queue) {
    await probePage(page, n.href, n.text);
  }

  // Second pass: search menu by text click for specific screens
  const targets = [
    'Đối soát',
    'biên bản',
    'Hiện vật',
    'Loại hiện vật',
    'Phiếu chi',
    'Lập phiếu',
    'Quản lí công đức',
    'Quản lý công đức',
    'Bảng vàng',
    'Danh mục',
  ];
  for (const t of targets) {
    const item = page.locator(`.ant-menu-item:has-text("${t}"), a:has-text("${t}"), .lpx-menu-item:has-text("${t}")`).first();
    if (await item.count()) {
      try {
        await item.click({ timeout: 2000 });
        await page.waitForTimeout(1200);
        await scanVisibleForms(page, `menu:${t}`);
        await tryOpenCreateDialogs(page);
        await submitEmptyToDetectRequired(page, `menu:${t}`);
      } catch {}
    }
  }

  await browser.close();

  const result = {
    env: 'Product',
    url: ADMIN,
    probedAt: new Date().toISOString(),
    pagesVisited: [...visited],
    findings,
    notes,
  };
  fs.writeFileSync(OUT, JSON.stringify(result, null, 2), 'utf8');
  console.log('FINDINGS', findings.length);
  for (const f of findings) console.log('-', f.screen.slice(0, 60), '|', f.field, '|', f.evidence);
  console.log('Wrote', OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
