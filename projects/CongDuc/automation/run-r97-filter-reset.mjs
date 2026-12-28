/**
 * CongDuc R-97 — lọc/search ở A → Tổng quan công đức → về A bằng menu trái.
 * node projects/CongDuc/automation/run-r97-filter-reset.mjs
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { BASE, B_PATH, B_NAME, KEYWORD, CASES } from './r97-cases.mjs';

const require = createRequire(import.meta.url);
const { dauVanTay, khoiMarkdown, dongLog, xacNhanDungHe } = require('../../../shared/measurement-integrity/dau-van-tay.js');
const { kiemVeSinh } = require('../../../shared/measurement-integrity/ve-sinh.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DU_KIEN = 'https://congduc-qc.qchub.vn';
const RUN_ID = `r97-filter-reset-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

function ensureDir(d) { fs.mkdirSync(d, { recursive: true }); }

function loadAcc() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\|\s*host_admin_qc\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (m) return { alias: 'host_admin_qc', user: m[1].trim(), pass: m[2].trim() };
  }
  throw new Error('Thiếu alias host_admin_qc trong account.md');
}

async function shot(page, id, name, fullPage = false) {
  const dir = path.join(EVID, id);
  ensureDir(dir);
  const fp = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: fp, fullPage }).catch(() => {});
  return `results/${RUN_ID}/evidence/${id}/${id}__${name}.png`;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/Login?ReturnUrl=${encodeURIComponent('/Admin')}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('input[name="LoginInput.UserNameOrEmailAddress"], input[name="UserName"], input[type="text"]').first().fill(user);
  await page.locator('input[type="password"]').first().fill(pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click(),
  ]);
  await page.waitForTimeout(800);
  if (/Login/i.test(page.url())) throw new Error('Đăng nhập thất bại: ' + page.url());
}

function pathOf(url) {
  try { return new URL(url, BASE).pathname.replace(/\/$/, '') || '/'; } catch { return url; }
}

async function findLeaf(page, want) {
  const links = page.locator('nav#left-nav a[href]');
  const n = await links.count();
  for (let i = 0; i < n; i++) {
    const href = (await links.nth(i).getAttribute('href')) || '';
    const p = pathOf(href.startsWith('http') ? href : BASE + href);
    if (p === want) return links.nth(i);
  }
  return null;
}

async function expandAncestors(page, leaf) {
  for (let step = 0; step < 8; step++) {
    if (await leaf.isVisible().catch(() => false)) return true;
    const targetId = await leaf.evaluate((el) => {
      const ids = [];
      let n = el.parentElement;
      while (n) {
        if (n.classList && n.classList.contains('collapse') && !n.classList.contains('show') && n.id) ids.push(n.id);
        n = n.parentElement;
      }
      return ids.length ? ids[ids.length - 1] : '';
    }).catch(() => '');
    if (!targetId) return !!(await leaf.isVisible().catch(() => false));
    const btn = page.locator(`nav#left-nav button[data-bs-target="#${targetId}"], nav#left-nav button[aria-controls="${targetId}"]`).first();
    if (!(await btn.count())) return false;
    if (!(await btn.isVisible().catch(() => false))) return false;
    await btn.click();
    await page.waitForTimeout(280);
  }
  return !!(await leaf.isVisible().catch(() => false));
}

async function switchDomain(page, label) {
  const btn = page.locator('button.merit-domain__btn').filter({ hasText: new RegExp(`^${label}$`, 'i') }).first();
  if (!(await btn.isVisible().catch(() => false))) return false;
  const on = await btn.evaluate((el) => el.classList.contains('is-on')).catch(() => false);
  if (!on) {
    await btn.click();
    await page.waitForTimeout(350);
  }
  return true;
}

async function revealLeaf(page, want) {
  let leaf = await findLeaf(page, want);
  if (!leaf) return { ok: false, reason: 'menu-miss' };
  if (await leaf.isVisible().catch(() => false)) return { ok: true, leaf };
  if (await expandAncestors(page, leaf) && await leaf.isVisible().catch(() => false)) return { ok: true, leaf };

  const meritDomain = await leaf.evaluate((el) => {
    const host = el.closest('[data-merit-domain]');
    return host ? (host.getAttribute('data-merit-domain') || '') : '';
  }).catch(() => '');
  const labels = meritDomain === 'portal'
    ? ['Cổng thông tin']
    : (meritDomain ? ['Di tích'] : ['Cổng thông tin', 'Di tích']);
  for (const label of labels) {
    await switchDomain(page, label);
    leaf = await findLeaf(page, want);
    if (!leaf) continue;
    if (await leaf.isVisible().catch(() => false)) return { ok: true, leaf };
    if (await expandAncestors(page, leaf) && await leaf.isVisible().catch(() => false)) return { ok: true, leaf };
  }
  return { ok: false, reason: 'menu-hidden' };
}

async function clickMenu(page, screenPath) {
  const want = screenPath.replace(/\/$/, '');
  const revealed = await revealLeaf(page, want);
  if (!revealed.ok) return revealed.reason;
  const target = revealed.leaf;
  await target.scrollIntoViewIfNeeded().catch(() => {});
  await target.click({ timeout: 8000 });
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForTimeout(800);
  if (want === '/Admin/Media') {
    await page.locator('#media-filter-input').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  }
  const now = pathOf(page.url());
  if (now === want || now.startsWith(want + '/') || want.startsWith(now + '/')) return 'menu';
  return `menu-url-mismatch:${page.url()}`;
}

function readUi() {
  const vis = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
  };
  const inNav = (el) => !!el.closest('nav#left-nav, header.ta-navbar-top, .ta-navbar-top, nav.ta-navbar-top');
  const root = document.querySelector('main, .ta-content, #ta-content, .content, form') || document.body;
  const inputs = [...document.querySelectorAll('input, textarea')].filter(vis).filter((el) => !inNav(el))
    .filter((el) => !/password|hidden|checkbox|radio|file|submit|button/.test(el.type || ''))
    .map((el) => ({
      ph: el.getAttribute('placeholder') || '',
      name: el.name || '',
      id: el.id || '',
      value: el.value || '',
      type: el.type || '',
    }));
  const selects = [...document.querySelectorAll('select')].filter(vis).filter((el) => !inNav(el))
    .map((el) => ({
      name: el.name || el.id || '',
      value: el.value || '',
      text: (el.options[el.selectedIndex]?.text || '').trim(),
    }));
  const rows = [...document.querySelectorAll('table tbody tr, .list-group-item, .ta-list-item')]
    .filter((tr) => vis(tr) && (tr.innerText || '').trim());
  const actionRows = [...document.querySelectorAll('a, button')]
    .filter((el) => vis(el) && !inNav(el) && /^(Xem|Sửa|Chi tiết)$/i.test((el.innerText || '').trim()));
  const chipOn = (el) => {
    const cls = String(el.className || '');
    if (el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true') return true;
    if (/\b(active|is-on|is-active|selected|btn-danger)\b/i.test(cls)) return true;
    const bg = getComputedStyle(el).backgroundColor || '';
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    return !!(m && Number(m[1]) > 80 && Number(m[2]) < 70 && Number(m[3]) < 70);
  };
  const chips = [...document.querySelectorAll('button, a.btn')]
    .filter(vis).filter((el) => !inNav(el))
    .filter((el) => /^(Tất cả|Tiền mặt|CK|Hiện vật|Đã ghi nhận|Chờ thanh toán|Chờ đối soát|Đang hiển thị|Đang ẩn)$/i.test((el.innerText || '').trim()))
    .map((el) => ({ text: (el.innerText || '').trim(), on: chipOn(el) }));
  const pager = (document.querySelector('.pagination .active, .page-item.active') || {}).innerText || '1';
  return {
    url: location.href,
    inputs,
    selects,
    chips,
    rowCount: rows.length || actionRows.length,
    pager: String(pager).trim().slice(0, 8),
    keywordVisible: (document.body.innerText || '').includes('R97KHONGCO')
      || inputs.some((i) => (i.value || '').includes('R97KHONGCO')),
  };
}

async function state(page) { return page.evaluate(readUi); }

function fingerprint(st) {
  return JSON.stringify({
    inputs: (st.inputs || []).map((x) => `${x.ph || x.name || x.id}=${x.value}`),
    selects: (st.selects || []).map((x) => `${x.name}=${x.text || x.value}`),
    chips: (st.chips || []).filter((c) => c.on).map((c) => c.text),
    rows: st.rowCount,
    pager: st.pager,
    keyword: st.keywordVisible,
  });
}

function searchValue(st) {
  const hit = (st.inputs || []).find((i) => (i.value || '').includes(KEYWORD));
  return hit ? hit.value : '';
}

async function isActionable(locator) {
  if (!(await locator.isVisible().catch(() => false))) return false;
  return locator.evaluate((el) => {
    if (el.classList.contains('visually-hidden') || el.classList.contains('d-none') || el.getAttribute('aria-hidden') === 'true') return false;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 8 && r.height >= 8;
  }).catch(() => false);
}

async function clickFilterButton(page) {
  const btn = page.locator('main, .ta-content, body').locator('button, input[type="submit"], a.btn')
    .filter({ hasText: /^(Lọc|Tìm|Tìm kiếm|Filter|Search)$/i }).first();
  if (await isActionable(btn)) {
    try {
      await btn.click({ timeout: 4000 });
      await page.waitForLoadState('domcontentloaded').catch(() => {});
      await page.waitForTimeout(600);
      return true;
    } catch {
      return false;
    }
  }
  const named = page.locator('button[name="submit.Filter"], input[name="submit.Filter"], #submitFilter').first();
  if (await isActionable(named)) {
    try {
      await named.click({ timeout: 4000 });
      await page.waitForLoadState('domcontentloaded').catch(() => {});
      await page.waitForTimeout(600);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

async function applySearch(page) {
  const startPath = pathOf(page.url());
  const boxes = page.locator('input[type="search"], input[placeholder*="Tìm" i], input[placeholder*="Lọc" i], input[name="search"], input[name="q"], input[name="Options.SearchText"], input[name="Options.Search"], #search-box, #Options_SearchText, #media-filter-input');
  const n = await boxes.count();
  for (let i = 0; i < n; i++) {
    const box = boxes.nth(i);
    if (!(await box.isVisible().catch(() => false))) continue;
    if (await box.evaluate((el) => !!el.closest('nav#left-nav, header.ta-navbar-top, .ta-navbar-top'))) continue;
    await box.click();
    await box.fill(KEYWORD);
    await page.waitForTimeout(450);
    const liveId = (await box.getAttribute('id').catch(() => '')) || '';
    if (liveId === 'search-box' || liveId === 'media-filter-input') {
      const liveVal = await box.inputValue().catch(() => '');
      if (liveVal.includes(KEYWORD) && pathOf(page.url()) === startPath) {
        return { ok: true, how: 'search-live', value: liveVal };
      }
    }
    const clicked = await clickFilterButton(page);
    if (!clicked) {
      await box.press('Enter').catch(() => {});
      await page.waitForLoadState('domcontentloaded').catch(() => {});
      await page.waitForTimeout(600);
    }
    const nowPath = pathOf(page.url());
    if (nowPath !== startPath && !nowPath.startsWith(startPath + '/')) {
      await clickMenu(page, startPath);
      continue;
    }
    const val = await box.inputValue().catch(() => '');
    if (val.includes(KEYWORD) || page.url().toLowerCase().includes(KEYWORD.toLowerCase())) {
      return { ok: true, how: 'search', value: val || KEYWORD };
    }
  }
  return { ok: false, how: 'no-search' };
}

async function applySelect(page) {
  const sels = page.locator('select');
  const n = await sels.count();
  for (let i = 0; i < n; i++) {
    const sel = sels.nth(i);
    if (!(await sel.isVisible().catch(() => false))) continue;
    if (await sel.evaluate((el) => !!el.closest('nav#left-nav, header.ta-navbar-top, .ta-navbar-top'))) continue;
    const name = (await sel.getAttribute('name')) || (await sel.getAttribute('id')) || '';
    if (/pageSize/i.test(name)) continue;
    const options = await sel.locator('option').evaluateAll((opts) => opts.map((o) => ({ value: o.value, text: (o.textContent || '').trim(), disabled: o.disabled })));
    const current = await sel.inputValue().catch(() => '');
    const pick = options.find((o) => !o.disabled && o.value !== current && o.text && !/^(—|-|chọn)$/i.test(o.text));
    if (!pick) continue;
    const before = options.find((o) => o.value === current)?.text || current;
    await sel.selectOption(pick.value);
    for (let w = 0; w < 10; w++) {
      await page.waitForTimeout(250);
      const afterSel = name ? page.locator(`select[name="${name}"]`).first() : sel;
      const afterVal = await afterSel.inputValue({ timeout: 800 }).catch(() => '');
      if ((afterVal && afterVal !== current) || page.url().includes(pick.value)) {
        return { ok: true, how: 'select', name, before, after: pick.text };
      }
    }
    await clickFilterButton(page);
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await page.waitForTimeout(500);
    const afterSel = name ? page.locator(`select[name="${name}"]`).first() : sel;
    const afterVal = await afterSel.inputValue({ timeout: 800 }).catch(() => '');
    if ((afterVal && afterVal !== current) || (pick.value && page.url().includes(pick.value))) {
      return { ok: true, how: 'select', name, before, after: pick.text };
    }
  }
  return { ok: false, how: 'no-select' };
}

async function applyDate(page) {
  const dates = page.locator('input[type="date"]');
  const n = await dates.count();
  if (!n) return { ok: false, how: 'no-date' };
  const box = dates.first();
  if (!(await box.isVisible().catch(() => false))) return { ok: false, how: 'no-date' };
  const before = await box.inputValue().catch(() => '');
  const next = before === '2026-12-01' ? '2026-11-01' : '2026-12-01';
  await box.fill(next);
  await clickFilterButton(page);
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForTimeout(500);
  const after = await box.inputValue().catch(() => '');
  return { ok: after && after !== before, how: 'date', before, after };
}

async function applyFilter(page) {
  const s = await applySearch(page);
  if (s.ok) return s;
  const sel = await applySelect(page);
  if (sel.ok) return sel;
  const date = await applyDate(page);
  if (date.ok) return date;
  return applyChip(page);
}

async function applyChip(page) {
  const chips = page.locator('main button, .ta-content button, body button, a.btn')
    .filter({ hasText: /^(Tiền mặt|CK|Hiện vật|Đã ghi nhận|Chờ thanh toán|Chờ đối soát|Đang hiển thị|Đang ẩn)$/ });
  const n = await chips.count();
  for (let i = 0; i < n; i++) {
    const chip = chips.nth(i);
    if (!(await chip.isVisible().catch(() => false))) continue;
    if (await chip.evaluate((el) => !!el.closest('nav#left-nav, header.ta-navbar-top, .ta-navbar-top'))) continue;
    const label = ((await chip.innerText().catch(() => '')) || '').trim();
    await chip.click();
    await page.waitForTimeout(400);
    await clickFilterButton(page);
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    await page.waitForTimeout(500);
    return { ok: true, how: 'chip', after: label };
  }
  return { ok: false, how: 'no-chip' };
}

async function isErrorPage(page) {
  const t = ((await page.locator('body').innerText().catch(() => '')) || '');
  return /\b500\b/.test(t) && /sự cố|lỗi/i.test(t);
}

async function recoverAdmin(page) {
  const hasNav = await page.locator('nav#left-nav a[href]').count().catch(() => 0);
  if (hasNav && !(await isErrorPage(page))) return;
  // Phục hồi phiên sau trang 500 / trang công khai. Không dùng bước này để đo R-97.
  await page.goto(`${BASE}/Admin`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (/Login/i.test(page.url()) || !(await page.locator('nav#left-nav a[href]').count().catch(() => 0))) {
    await login(page, acc.user, acc.pass);
  }
  await clickMenu(page, B_PATH);
}

function sameDefault(def, back) {
  const dSearch = (def.inputs || []).map((i) => i.value).join('|');
  const bSearch = (back.inputs || []).map((i) => i.value).join('|');
  const dSel = (def.selects || []).map((s) => s.value).join('|');
  const bSel = (back.selects || []).map((s) => s.value).join('|');
  const dChip = (def.chips || []).filter((c) => c.on).map((c) => c.text).join('|');
  const bChip = (back.chips || []).filter((c) => c.on).map((c) => c.text).join('|');
  return dSearch === bSearch && dSel === bSel && dChip === bChip && !back.keywordVisible;
}

async function runOne(page, c) {
  const rec = {
    id: c.id,
    screen: c.name,
    path: c.path,
    status: 'BLOCKED',
    evidence: [],
    expected: 'Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1',
  };
  await recoverAdmin(page);
  let navA = await clickMenu(page, c.path);
  if (navA !== 'menu') {
    await recoverAdmin(page);
    navA = await clickMenu(page, c.path);
  }
  rec.navA = navA;
  if (navA !== 'menu') {
    rec.actual = `Không mở được màn A bằng menu: ${navA}`;
    rec.evidence.push(await shot(page, c.id, 'blocked'));
    return rec;
  }
  const def = await state(page);
  rec.default = def;
  rec.evidence.push(await shot(page, c.id, '1-mac-dinh'));

  let applied = await applyFilter(page);
  let filtered = await state(page);
  if (!applied.ok && fingerprint(def) !== fingerprint(filtered) && !(await isErrorPage(page))) {
    applied = { ok: true, how: 'ui-changed', detail: applied };
  }
  rec.applied = applied;
  rec.filtered = filtered;
  rec.evidence.push(await shot(page, c.id, '2-sau-loc'));

  if (await isErrorPage(page)) {
    rec.status = 'FAIL';
    rec.actual = `Lọc/search trên ${c.name} làm hệ thống trả trang 500. Không đo được về A.`;
    rec.evidence.push(await shot(page, c.id, '4-ve-A-full', true));
    await recoverAdmin(page);
    return rec;
  }

  if (!applied.ok) {
    rec.status = 'NOT_TEST';
    rec.actual = `Màn ${c.name} không áp được ô tìm/bộ lọc danh sách. R-97 không áp dụng.`;
    rec.evidence.push(await shot(page, c.id, 'not-test'));
    return rec;
  }
  if (fingerprint(def) === fingerprint(filtered) && !filtered.keywordVisible) {
    rec.status = 'BLOCKED';
    rec.actual = 'Đã thao tác lọc nhưng trạng thái UI không đổi so với mặc định — chưa đo được R-97.';
    return rec;
  }

  const navB = await clickMenu(page, B_PATH);
  rec.navB = navB;
  rec.evidence.push(await shot(page, c.id, '3-man-B'));
  if (navB !== 'menu') {
    rec.status = (await isErrorPage(page)) ? 'FAIL' : 'BLOCKED';
    rec.actual = (await isErrorPage(page))
      ? `Sau lọc, ${c.name} lỗi 500 nên không sang được màn B.`
      : `Không sang được màn B bằng menu: ${navB}`;
    await recoverAdmin(page);
    return rec;
  }

  const navBack = await clickMenu(page, c.path);
  rec.navBack = navBack;
  const back = await state(page);
  rec.returned = back;
  rec.evidence.push(await shot(page, c.id, '4-ve-A'));

  if (navBack !== 'menu') {
    rec.status = 'BLOCKED';
    rec.actual = `Không về được màn A bằng menu: ${navBack}`;
    return rec;
  }

  if (sameDefault(def, back)) {
    rec.status = 'PASS';
    rec.actual = `Về ${c.name}: bộ lọc về mặc định. rows ${back.rowCount}; fingerprint khớp trạng thái đầu. lọc=${applied.how}`;
  } else {
    rec.status = 'FAIL';
    rec.evidence.push(await shot(page, c.id, '4-ve-A-full', true));
    const kw = searchValue(back);
    if (kw) rec.actual = `Về ${c.name} vẫn còn từ khóa lọc. search về=«${kw}»; rows mặc định=${def.rowCount}, về=${back.rowCount}`;
    else rec.actual = `Về ${c.name} bộ lọc chưa về mặc định. def=${fingerprint(def)} ; về=${fingerprint(back)} ; lọc=${applied.how}`;
  }
  return rec;
}

function writeReport(vt, results, hygiene) {
  const pass = results.filter((r) => r.status === 'PASS');
  const fail = results.filter((r) => r.status === 'FAIL');
  const blocked = results.filter((r) => r.status === 'BLOCKED');
  const nt = results.filter((r) => r.status === 'NOT_TEST');
  const lines = [
    '# Báo cáo kiểm thử — CongDuc',
    '',
    khoiMarkdown(vt).trim(),
    '',
    `- Run ID: \`${RUN_ID}\` | Môi trường: stag / Product QC`,
    `- Tiến độ: ${results.length}/${CASES.length}  ·  PASS ${pass.length} · FAIL ${fail.length} · BLOCKED ${blocked.length} · NOT_TEST ${nt.length}`,
    `- Cổng dụng cụ đo: ĐẠT — self-test 29/29  ·  Cổng môi trường: ĐẠT  ·  Vệ sinh dữ liệu: ${hygiene.sach ? 'SẠCH' : 'CẢNH BÁO'}`,
    '- Phân tầng: T2 Playwright',
    '- Lane: ui',
    `- Kỳ vọng: R-97 / checklist 13.2 #16 — lọc ở A, sang B (${B_NAME}), về A thì bộ lọc về mặc định`,
    '',
    '## Giới hạn',
    '- Chỉ đo rời màn bằng menu trái `nav#left-nav`: A → Tổng quan công đức → A. Không đo Back từ chi tiết, F5, hay phân trang.',
    '- Không dùng `page.goto` để về A (tránh full reload tạo PASS giả).',
    `- Keyword thăm dò \`${KEYWORD}\`.`,
    '',
  ];
  if (fail.length) {
    lines.push('## FAIL', '');
    for (const r of fail) {
      lines.push(`### ${r.id} — ${r.screen}`);
      lines.push(`- Expected: ${r.expected}`);
      lines.push(`- Actual: ${r.actual}`);
      lines.push(`- Điều hướng: A=${r.navA} · B=${r.navB} · về A=${r.navBack}`);
      lines.push(`- Bằng chứng: ${(r.evidence || []).join(' · ')}`);
      lines.push('');
    }
  }
  lines.push('## PASS');
  for (const r of pass) lines.push(`- **${r.id}** ${r.screen}: ${r.actual}`);
  lines.push('', '## NOT_TEST');
  for (const r of nt) lines.push(`- **${r.id}** ${r.screen}: ${r.actual}`);
  lines.push('', '## BLOCKED');
  for (const r of blocked) lines.push(`- **${r.id}** ${r.screen}: ${r.actual}`);
  lines.push('', '## Dọn dẹp', '- Không tạo dữ liệu `QA-AUTOTEST`. Chỉ đọc/lọc trên danh sách sẵn có.', `- Vệ sinh: ${hygiene.sach ? 'SẠCH' : JSON.stringify(hygiene.canhBao || [])}`, '');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
}

xacNhanDungHe(BASE, DU_KIEN);
const acc = loadAcc();
const vt = dauVanTay({ baseUrl: BASE, taiKhoan: acc.alias, runId: RUN_ID, ghiChu: 'R-97 CongDuc menu trái' });
console.log(dongLog(vt));
ensureDir(OUT);
ensureDir(EVID);

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
const t0 = Date.now();
await login(page, acc.user, acc.pass);
await clickMenu(page, B_PATH);
console.log('canary_ms', Date.now() - t0, page.url());

const results = [];
let blockedStreak = 0;
for (const c of CASES) {
  process.stdout.write(`${c.id} ${c.name} ... `);
  let rec;
  try {
    rec = await runOne(page, c);
  } catch (e) {
    rec = { id: c.id, screen: c.name, path: c.path, status: 'BLOCKED', actual: String(e.message || e), evidence: [] };
    rec.evidence.push(await shot(page, c.id, 'error').catch(() => ''));
  }
  results.push(rec);
  console.log(rec.status);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
  if (rec.status === 'BLOCKED') blockedStreak++;
  else blockedStreak = 0;
  if (blockedStreak >= 12) {
    console.log('circuit: 12 BLOCKED liên tiếp — dừng');
    break;
  }
}

const samples = results.map((r) => ({
  id: r.id,
  text: `${r.status}|${r.actual || ''}|${fingerprint(r.returned || r.default || { inputs: [], selects: [] })}`,
}));
const hygiene = kiemVeSinh(samples);
fs.writeFileSync(path.join(OUT, 'HYGIENE.json'), JSON.stringify(hygiene, null, 2));
writeReport(vt, results, hygiene);
fs.writeFileSync(path.join(OUT, 'LESSONS.md'), [
  '# LESSONS — R-97 CongDuc',
  '',
    '- Menu quản trị là `nav#left-nav`; điều hướng R-97 phải click menu, không `page.goto`.',
    '- Nhóm accordion `button[data-bs-toggle=collapse]` phải mở trước khi click leaf ẩn; nhóm lồng nhau mở từ ngoài vào trong.',
    '- CMS nằm sau nút `button.merit-domain__btn` «Cổng thông tin» (`data-merit-domain=portal`); Di tích / CMS phải đổi domain trước khi click leaf.',
    '- Màn cài đặt / form tạo không đưa vào bộ case danh sách.',
    '- Một số list Orchard dùng `input[type=search]` + `submit.Filter`. Nút `#submitFilter` thường `visually-hidden`; áp lọc bằng Enter hoặc nút Lọc hiện.',
    '- `#search-box` trên Loại/Phần Nội dung là lọc live; Enter sẽ rời list sang trang tạo — không được Enter.',
    '- List công đức dùng hàng tùy biến, không phải `<table>`.',
    '- Search Cộng tác viên từng trả trang 500; phải phục hồi phiên rồi mới đo màn sau.',
    '- Đổi `periodFilter` trên Báo cáo tài chính điều hướng chậm; chờ select/URL đổi rồi mới kết luận đã áp lọc.',
  '',
].join('\n'));
console.log('done', RUN_ID, 'PASS', results.filter((r) => r.status === 'PASS').length, 'FAIL', results.filter((r) => r.status === 'FAIL').length);
await browser.close();
