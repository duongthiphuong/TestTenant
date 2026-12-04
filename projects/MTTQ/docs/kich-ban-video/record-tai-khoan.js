'use strict';
/**
 * Quay HDSD — Quản trị tài khoản (1 clip) — VIDEO KHÔNG VO.
 * Nhịp theo ước thời lượng thoại (hoặc mp3 nếu có). User tự ghép âm sau.
 * Theo: 03-kich-ban-tai-khoan.md · YEU-CAU-QUAY-VIDEO.md
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createRequire } = require('module');
const { chromium } = createRequire(path.join(__dirname, '../../automation/playwright/package.json'))('playwright');
const { Client } = require('../../automation/lib/client.js');

const ROOT = path.join(__dirname, '../..');
const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(__dirname, 'output');
const SEGS = JSON.parse(fs.readFileSync(path.join(__dirname, 'segments-tai-khoan.json'), 'utf8'));

const FFMPEG_CANDIDATES = [
  process.env.FFMPEG_PATH,
  String.raw`C:\Users\menhd\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe`,
  'ffmpeg',
];
function ffmpegBin() {
  for (const c of FFMPEG_CANDIDATES) {
    if (!c) continue;
    if (c !== 'ffmpeg' && fs.existsSync(c)) return c;
    if (c === 'ffmpeg') {
      try {
        execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
        return 'ffmpeg';
      } catch {
        /* continue */
      }
    }
  }
  throw new Error('ffmpeg not found — set FFMPEG_PATH');
}
function ffprobeBin() {
  const ff = ffmpegBin();
  if (ff === 'ffmpeg') return 'ffprobe';
  const probe = path.join(path.dirname(ff), 'ffprobe.exe');
  return fs.existsSync(probe) ? probe : path.join(path.dirname(ff), 'ffprobe');
}
function probeDuration(file) {
  try {
    const out = execFileSync(
      ffprobeBin(),
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nk=1:nw=1', file],
      { encoding: 'utf8' },
    );
    return Number(out.trim()) || 0;
  } catch {
    return 0;
  }
}
/** ~70ms/ký tự + 0.6s ≈ nhịp Thùy Trang vừa phải */
function estimateSec(text) {
  return Math.max(1.8, (String(text || '').replace(/\s+/g, ' ').trim().length * 0.07) + 0.6);
}

const META = SEGS.map((s) => {
  const id = String(s.id).padStart(2, '0');
  const mp3 = path.join(OUT, `tai-khoan-${id}.mp3`);
  const fromMp3 = fs.existsSync(mp3) ? probeDuration(mp3) : 0;
  return {
    id,
    text: s.text,
    pauseAfterMs: s.pauseAfterMs || 0,
    duration: fromMp3 > 0.5 ? fromMp3 : estimateSec(s.text),
    durationSource: fromMp3 > 0.5 ? 'mp3' : 'estimate',
  };
});
const byId = Object.fromEntries(META.map((m) => [m.id, m]));
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'tai-khoan-segments-meta.json'), JSON.stringify(META, null, 2));

const DEMO_USER = 'hdsd.viewer.demo';
const DEMO_EMAIL = 'hdsd.viewer.demo@example.com';
const DEMO_PASS = 'Hdsd@Demo123';
const DEMO_PHONE = '0912000111';
const DEMO_PHONE2 = '0912000222';
const DEMO_ADDR = 'Phường Thục Phán, Cao Bằng';
const ROLE = 'VIEWER_TINH';
const ORG = 'Bộ Chỉ huy Quân sự tỉnh';
const STAMP = Date.now();

function loadEnv() {
  const p = path.join(ROOT, '../../.env');
  const alt = path.resolve(__dirname, '../../../../.env');
  for (const envPath of [p, alt, path.resolve('.env')]) {
    if (!fs.existsSync(envPath)) continue;
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  }
}
loadEnv();

function loadAdminPass() {
  if (process.env.MTTQ_ADMIN_PASS) return process.env.MTTQ_ADMIN_PASS;
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const m = raw.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/);
  if (!m) throw new Error('Không đọc được mk admin từ account.md');
  return m[1];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function enableCursor(page) {
  await page.addInitScript(() => {
    if (window.__qaGuideCursorInstalled) return;
    window.__qaGuideCursorInstalled = true;
    const style = document.createElement('style');
    style.textContent = `
      html, body, * { cursor: none !important; }
      #qa-guide-cursor{
        position:fixed;left:0;top:0;width:28px;height:28px;
        pointer-events:none!important;z-index:2147483647;
        transform:translate3d(960px,540px,0);
        filter:drop-shadow(0 1px 2px rgba(0,0,0,.45));
      }
      #qa-guide-ripple{
        position:fixed;width:36px;height:36px;margin-left:-18px;margin-top:-18px;
        border-radius:50%;border:2px solid #ef4444;background:rgba(239,68,68,.22);
        pointer-events:none!important;z-index:2147483646;opacity:0;
      }
      #qa-guide-ripple.pulse{animation:qaRipple .45s ease-out}
      @keyframes qaRipple{0%{opacity:.9;transform:scale(.35)}100%{opacity:0;transform:scale(1.45)}}
    `;
    document.documentElement.appendChild(style);
    const cursor = document.createElement('div');
    cursor.id = 'qa-guide-cursor';
    cursor.innerHTML = `<svg width="28" height="28" viewBox="0 0 32 32"><path d="M4 3 L4 24 L10.5 18.5 L15 28 L18.5 26.5 L14 17 L22 17 Z" fill="#ffffff" stroke="#111827" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    document.documentElement.appendChild(cursor);
    const ripple = document.createElement('div');
    ripple.id = 'qa-guide-ripple';
    document.documentElement.appendChild(ripple);
    const moveTo = (x, y) => {
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    window.addEventListener('mousemove', (e) => moveTo(e.clientX, e.clientY), true);
    window.addEventListener(
      'mousedown',
      (e) => {
        moveTo(e.clientX, e.clientY);
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        ripple.classList.remove('pulse');
        void ripple.offsetWidth;
        ripple.classList.add('pulse');
      },
      true,
    );
  });
}

async function ensureCursorDom(page) {
  await page.evaluate(() => {
    if (document.getElementById('qa-guide-cursor')) return;
    const style = document.createElement('style');
    style.textContent = `
      html, body, * { cursor: none !important; }
      #qa-guide-cursor{
        position:fixed;left:0;top:0;width:28px;height:28px;
        pointer-events:none!important;z-index:2147483647;
        transform:translate3d(960px,540px,0);
        filter:drop-shadow(0 1px 2px rgba(0,0,0,.45));
      }
      #qa-guide-ripple{
        position:fixed;width:36px;height:36px;margin-left:-18px;margin-top:-18px;
        border-radius:50%;border:2px solid #ef4444;background:rgba(239,68,68,.22);
        pointer-events:none!important;z-index:2147483646;opacity:0;
      }
      #qa-guide-ripple.pulse{animation:qaRipple .45s ease-out}
      @keyframes qaRipple{0%{opacity:.9;transform:scale(.35)}100%{opacity:0;transform:scale(1.45)}}
    `;
    document.documentElement.appendChild(style);
    const cursor = document.createElement('div');
    cursor.id = 'qa-guide-cursor';
    cursor.innerHTML = `<svg width="28" height="28" viewBox="0 0 32 32"><path d="M4 3 L4 24 L10.5 18.5 L15 28 L18.5 26.5 L14 17 L22 17 Z" fill="#ffffff" stroke="#111827" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    document.documentElement.appendChild(cursor);
    const ripple = document.createElement('div');
    ripple.id = 'qa-guide-ripple';
    document.documentElement.appendChild(ripple);
    const moveTo = (x, y) => {
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    window.addEventListener('mousemove', (e) => moveTo(e.clientX, e.clientY), true);
    window.addEventListener(
      'mousedown',
      (e) => {
        moveTo(e.clientX, e.clientY);
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        ripple.classList.remove('pulse');
        void ripple.offsetWidth;
        ripple.classList.add('pulse');
      },
      true,
    );
  });
}

async function pointTo(page, loc) {
  await loc.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
  await loc
    .evaluate((el) => {
      try {
        el.scrollIntoView({ block: 'center', inline: 'nearest' });
      } catch (_) {
        el.scrollIntoView(true);
      }
    })
    .catch(() => {});
  await sleep(280);
  const box = await loc.boundingBox().catch(() => null);
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
    await sleep(420);
  }
}

async function pointClick(page, loc) {
  await pointTo(page, loc);
  try {
    await loc.click({ timeout: 5000, force: true });
  } catch {
    const box = await loc.boundingBox().catch(() => null);
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    } else {
      await loc.evaluate((el) => el.click());
    }
  }
  await sleep(550);
}

function modal(page) {
  return page.locator('.modal.show, .modal.fade.show, .ui-dialog, [role=dialog]').last();
}

async function formField(page, selectors) {
  const m = modal(page);
  if (await m.count()) {
    const inModal = m.locator(selectors).first();
    if (await inModal.count()) return inModal;
  }
  return page.locator(selectors).locator('visible=true').first();
}

async function typeInto(page, loc, text, delay = 72) {
  await loc.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
  await pointTo(page, loc);
  try {
    await loc.click({ timeout: 5000, force: true });
  } catch {
    await loc.evaluate((el) => el.focus());
  }
  await sleep(380);
  await loc.fill('').catch(() => {});
  await sleep(220);
  if (loc.pressSequentially) await loc.pressSequentially(text, { delay });
  else await page.keyboard.type(text, { delay });
  await sleep(500);
}

async function sync(id, fn) {
  const seg = byId[id];
  if (!seg) throw new Error('missing meta ' + id);
  const audioMs = (Number(seg.duration) || 2) * 1000;
  const pauseMs = Number(seg.pauseAfterMs) || 0;
  const t0 = Date.now();
  const cue = async (ratio = 0.42) => {
    const r = Math.max(0.25, Math.min(Number(ratio) || 0.42, 0.7));
    const target = Math.max(900, Math.min(audioMs * r, Math.max(0, audioMs - 700)));
    const wait = target - (Date.now() - t0);
    if (wait > 0) await sleep(wait);
  };
  await fn(cue);
  const spent = Date.now() - t0;
  const catchUp = Math.max(0, audioMs - spent);
  if (catchUp) await sleep(catchUp);
  if (pauseMs) await sleep(pauseMs);
  const overMs = Math.max(0, spent - audioMs);
  if (overMs > 1200) console.warn('SYNC_OVERRUN', id, (overMs / 1000).toFixed(1) + 's');
  return {
    id,
    padSilenceSec: overMs / 1000 + pauseMs / 1000,
    audioSec: seg.duration,
    wallSec: (Math.max(audioMs, spent) + pauseMs) / 1000,
  };
}

function encodeSilentMp4(videoPath, outPath, trimStartSec = 0) {
  const args = ['-y'];
  if (trimStartSec > 0.05) args.push('-ss', String(trimStartSec));
  // Video only — user ghép VO sau; thêm silent track ngắn để editor dễ import
  args.push(
    '-i',
    videoPath,
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=44100:cl=mono',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-shortest',
    outPath,
  );
  execFileSync(ffmpegBin(), args, { stdio: 'inherit' });
}

function main(page) {
  return page.locator('#AbpContentToolbar, .lpx-content, #main, main, .card, body').first();
}

async function openFilterPanel(page) {
  const role = page.locator('#IdentityRole');
  if ((await role.count()) && (await role.isVisible().catch(() => false))) return;

  const btn = page.locator('button, a').filter({ hasText: /^Bộ lọc$/i }).first();
  if (await btn.count()) {
    await btn.click({ force: true });
    await sleep(600);
  }
  // Advanced filter accordion / collapse
  const adv = page.locator('button, a, [data-bs-toggle="collapse"]').filter({ hasText: /Bộ lọc|Filter|Nâng cao/i }).first();
  if (await adv.count()) {
    await adv.click({ force: true }).catch(() => {});
    await sleep(400);
  }
  // Ensure filter form shown via JS if still hidden
  await page.evaluate(() => {
    const el = document.getElementById('IdentityRole');
    if (!el) return;
    let p = el.parentElement;
    for (let i = 0; i < 8 && p; i++) {
      if (p.classList?.contains('collapse') && !p.classList.contains('show')) p.classList.add('show');
      if (p.style && p.style.display === 'none') p.style.display = '';
      p = p.parentElement;
    }
  });
  await page.locator('#IdentityRole').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
}

async function selectNativeById(page, selectId, optionText) {
  await openFilterPanel(page);
  const sel = page.locator(`#${selectId}`);
  // Prefer visible interaction; fallback set value via DOM (select still not visible in some layouts)
  const visible = await sel.isVisible().catch(() => false);
  if (visible) {
    await pointTo(page, sel);
    await sel.selectOption({ label: optionText }).catch(async () => {
      await sel.selectOption({ label: new RegExp(optionText, 'i') });
    });
  } else {
    const ok = await page.evaluate(
      ({ selectId, optionText }) => {
        const el = document.getElementById(selectId);
        if (!el) return { ok: false, reason: 'missing' };
        const re = new RegExp(optionText, 'i');
        const opt = [...el.options].find((o) => re.test((o.textContent || '').trim()));
        if (!opt) {
          return { ok: false, reason: 'no-opt', sample: [...el.options].slice(0, 10).map((o) => o.textContent.trim()) };
        }
        el.value = opt.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return { ok: true, text: opt.textContent.trim() };
      },
      { selectId, optionText },
    );
    if (!ok.ok) throw new Error(`selectNativeById ${selectId}: ${JSON.stringify(ok)}`);
    // mouse point near filter area for camera
    const box = await page.locator('button, a').filter({ hasText: /^Bộ lọc$/i }).first().boundingBox().catch(() => null);
    if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
  }
  await sleep(500);
}

async function clickSearchOrApply(page) {
  const apply = page
    .locator('button.applyBtn, button, a, input[type=submit]')
    .filter({ hasText: /^(Apply|Áp dụng|Tìm|Tìm kiếm|Lọc|Search)$/i })
    .locator('visible=true')
    .first();
  if (await apply.count()) {
    const disabled = await apply.isDisabled().catch(() => false);
    if (!disabled) {
      await apply.click({ force: true });
      await sleep(1200);
      return;
    }
  }
  // DataTables / ABP: Enter trên ô lọc
  await page.locator('#UserName, #IdentityRole').first().focus().catch(() => {});
  await page.keyboard.press('Enter');
  await sleep(1000);
}

async function clearFilters(page) {
  await openFilterPanel(page);
  // Reset via DOM — Cancel/Apply trong DataTables thường ẩn
  await page.evaluate(() => {
    const role = document.getElementById('IdentityRole');
    if (role) {
      role.selectedIndex = 0;
      role.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const user = document.getElementById('UserName');
    if (user) {
      user.value = '';
      user.dispatchEvent(new Event('input', { bubbles: true }));
      user.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const org = document.getElementById('OrganizationUnit');
    if (org) {
      org.selectedIndex = 0;
      org.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  const clearVisible = page
    .locator('button, a')
    .filter({ hasText: /Xóa bộ lọc|Clear|Reset/i })
    .locator('visible=true')
    .first();
  if (await clearVisible.count()) {
    await clearVisible.click({ force: true }).catch(() => {});
  }
  await page.keyboard.press('Enter').catch(() => {});
  await sleep(1000);
  // reload list sạch nếu vẫn còn filter
  await page.goto(`${BASE}/admin/Identity/Users`, { waitUntil: 'domcontentloaded' });
  await sleep(800);
  await ensureCursorDom(page);
}

async function setCheckboxById(page, id, wantChecked) {
  const box = modal(page).locator(`#${id}`).first();
  const el = (await box.count()) ? box : page.locator(`#${id}`).first();
  await pointTo(page, el);
  const checked = await el.isChecked().catch(() => false);
  if (checked !== wantChecked) {
    await el.click({ force: true });
  } else {
    await sleep(250);
  }
}

async function setCheckboxNearLabel(page, labelRe, wantChecked) {
  const root = (await modal(page).count()) ? modal(page) : page;
  const label = root.locator('label, .form-check-label, .custom-control-label').filter({ hasText: labelRe }).first();
  await pointTo(page, label);
  const input = label.locator('xpath=preceding::input[@type="checkbox"][1]').or(
    label.locator('xpath=ancestor::*[contains(@class,"form-check") or contains(@class,"custom-control") or contains(@class,"mb-")][1]//input[@type="checkbox"]'),
  );
  const box = (await input.count()) ? input.first() : root.getByRole('checkbox', { name: labelRe }).first();
  const checked = await box.isChecked().catch(() => false);
  if (checked !== wantChecked) {
    await pointClick(page, box);
  } else {
    await sleep(300);
  }
}

async function openTab(page, nameRe) {
  const root = (await modal(page).count()) ? modal(page) : page;
  const tab = root
    .locator('[role=tab], .nav-link, .e-tab-text, a.nav-link, button.nav-link')
    .filter({ hasText: nameRe })
    .first();
  await pointClick(page, tab);
  await sleep(700);
}

async function tickRole(page, roleName) {
  const lab = page.locator('label, .form-check-label').filter({ hasText: new RegExp(`^\\s*${roleName}\\s*$`, 'i') }).first();
  if (await lab.count()) {
    await pointClick(page, lab);
    return;
  }
  const cb = page.getByRole('checkbox', { name: new RegExp(roleName, 'i') }).first();
  await pointClick(page, cb);
}

async function tickOrg(page, orgName) {
  const root = modal(page);
  // search box inside org tab if any
  const search = root.locator('input[type=search], input[placeholder*="Tìm" i], input.form-control').last();
  if (await search.count()) {
    const ph = (await search.getAttribute('placeholder').catch(() => '')) || '';
    if (/tìm|search|filter/i.test(ph) || (await search.isVisible().catch(() => false))) {
      await search.fill('');
      await search.type(orgName.slice(0, 24), { delay: 40 }).catch(async () => {
        await search.fill(orgName.slice(0, 24));
      });
      await sleep(700);
    }
  }
  const candidates = root.locator(
    'label, .form-check-label, .jstree-anchor, .e-list-item, .e-list-text, li, span, a',
  ).filter({ hasText: new RegExp(orgName, 'i') });
  const n = await candidates.count();
  if (!n) {
    // fallback: click via DOM text match
    const ok = await page.evaluate((name) => {
      const re = new RegExp(name, 'i');
      const modal = document.querySelector('.modal.show') || document.body;
      const el = [...modal.querySelectorAll('label, .jstree-anchor, .e-list-item, span, a, li')].find((e) =>
        re.test((e.textContent || '').trim()),
      );
      if (!el) return false;
      el.scrollIntoView({ block: 'center' });
      el.click();
      const cb = el.querySelector('input[type=checkbox]') || el.closest('label')?.querySelector('input[type=checkbox]');
      if (cb && !cb.checked) cb.click();
      return true;
    }, orgName);
    if (!ok) throw new Error('Không thấy đơn vị: ' + orgName);
    await sleep(500);
    return;
  }
  const lab = candidates.first();
  await pointClick(page, lab);
  await sleep(400);
}

async function cleanupDemoUserApi(adminPass) {
  try {
    const admin = new Client({ baseUrl: BASE });
    const login = await admin.login('admin', adminPass);
    if (!login.ok) {
      console.warn('api cleanup login fail', login.reason);
      return 0;
    }
    const q = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(DEMO_USER)}&MaxResultCount=20`);
    const items = q.data?.items || q.json?.items || [];
    let n = 0;
    for (const u of items) {
      if (!u?.userName || String(u.userName).toLowerCase() !== DEMO_USER.toLowerCase()) continue;
      const d = await admin.json('DELETE', `/api/identity/users/${u.id}`);
      if (d.status >= 200 && d.status < 300) n += 1;
    }
    console.log('api cleanup deleted', n);
    return n;
  } catch (e) {
    console.warn('api cleanup', e.message || e);
    return 0;
  }
}

async function cleanupDemoUser(page) {
  // best-effort: filter by username then delete via Actions if exists
  await page.goto(`${BASE}/admin/Identity/Users`, { waitUntil: 'domcontentloaded' });
  await sleep(1200);
  await openFilterPanel(page);
  await sleep(500);
  const user = page.locator('#UserName');
  if (await user.count()) {
    await user.fill(DEMO_USER, { force: true }).catch(async () => {
      await page.evaluate(
        ({ id, val }) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.value = val;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        },
        { id: 'UserName', val: DEMO_USER },
      );
    });
    await clickSearchOrApply(page);
    await sleep(800);
  }
  const row = page.locator('tr, .e-row').filter({ hasText: DEMO_USER }).first();
  if (!(await row.count())) return false;
  const actions = row.locator('button, a').filter({ hasText: /Hành động|Actions/i }).first();
  if (await actions.count()) await actions.click({ force: true });
  else await row.locator('button.dropdown-toggle, .dropdown-toggle').first().click({ force: true });
  await sleep(400);
  const del = page.locator('.dropdown-menu.show a, .dropdown-menu.show button, .dropdown-item').filter({ hasText: /^Xóa$|^Delete$/i }).first();
  if (await del.count()) {
    await del.click({ force: true });
    await sleep(600);
    const confirm = page.locator('button, .swal2-confirm').filter({ hasText: /Xóa|Đồng ý|Yes|OK|Confirm/i }).last();
    if (await confirm.count()) await confirm.click({ force: true });
    await sleep(1200);
    return true;
  }
  return false;
}

async function openUsersViaMenu(page) {
  // Cố gắng click menu; nếu sidebar ẩn / collapsed → goto trực tiếp (không throw).
  try {
    await page.evaluate(() => {
      const links = [...document.querySelectorAll('a.lpx-menu-item-link, a[href]')];
      const group = links.find((a) => /Quản lý danh tính|Identity Management/i.test(a.textContent || ''));
      if (group) group.click();
    });
    await sleep(500);
    const clicked = await page.evaluate(() => {
      const a = [...document.querySelectorAll('a[href*="/Identity/Users"]')].find((x) =>
        /Người dùng|Users/i.test(x.textContent || ''),
      );
      if (!a) return false;
      a.click();
      return true;
    });
    if (clicked) {
      await page.waitForURL(/Identity\/Users/i, { timeout: 15000 }).catch(() => {});
      await sleep(900);
      if (/Identity\/Users/i.test(page.url())) return;
    }
  } catch (e) {
    console.warn('menu click soft-fail', e.message || e);
  }
  await page.goto(`${BASE}/admin/Identity/Users`, { waitUntil: 'domcontentloaded' });
  await sleep(900);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, `_raw-tai-khoan-${STAMP}`);
  fs.mkdirSync(videoDir, { recursive: true });

  const browser = await chromium.launch({ headless: true, slowMo: 20, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
    recordVideo: { dir: videoDir, size: { width: 1920, height: 1080 } },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  await enableCursor(page);

  const timings = [];
  let trimStart = 0;
  let fatal = null;

  try {
    const tLogin = Date.now();
    await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
    await page.fill('input[name="LoginInput.Password"]', ADMIN_PASS);
    await page.click('button[type=submit]');
    await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => {});
    await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await sleep(700);
    // cleanup demo user before take (off-narration)
    await cleanupDemoUserApi(ADMIN_PASS);
    // UI cleanup optional — API là nguồn chính
    await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await page.mouse.move(960, 500, { steps: 14 });
    await sleep(500);
    trimStart = (Date.now() - tLogin) / 1000;

    // 01–02 intro
    timings.push(await sync('01', async () => {
      await page.mouse.move(980, 480, { steps: 14 });
      await sleep(300);
    }));
    timings.push(await sync('02', async () => {
      await page.mouse.move(1000, 520, { steps: 12 });
      await sleep(400);
    }));

    // 03 dashboard
    timings.push(await sync('03', async () => {
      await page.mouse.move(960, 480, { steps: 10 });
      await sleep(400);
    }));

    // 04 open Users
    timings.push(await sync('04', async (cue) => {
      await cue(0.3);
      await openUsersViaMenu(page);
      await ensureCursorDom(page);
      await sleep(600);
    }));

    // 05 list overview
    timings.push(await sync('05', async () => {
      const grid = page.locator('table, .e-grid, .lpx-content').first();
      await pointTo(page, grid);
      await sleep(600);
    }));

    // 06 create button (point only)
    timings.push(await sync('06', async () => {
      const create = page.locator('button, a').filter({ hasText: /Tạo người dùng mới/i }).first();
      await pointTo(page, create);
    }));

    // 07 import/export (point only)
    timings.push(await sync('07', async () => {
      const imp = page.locator('button, a').filter({ hasText: /^Nhập$/i }).first();
      const exp = page.locator('button, a').filter({ hasText: /^Xuất$/i }).first();
      if (await imp.count()) await pointTo(page, imp);
      if (await exp.count()) await pointTo(page, exp);
    }));

    // 08 filter region
    timings.push(await sync('08', async () => {
      await openFilterPanel(page);
      const roleLab = page.locator('label').filter({ hasText: /^Vai trò$/i }).first();
      await pointTo(page, roleLab.count() ? roleLab : page.locator('#IdentityRole'));
    }));

    // 09 select VIEWER_TINH + apply
    timings.push(await sync('09', async (cue) => {
      await cue(0.3);
      await selectNativeById(page, 'IdentityRole', ROLE);
      await clickSearchOrApply(page);
    }));

    // 10 verify rows
    timings.push(await sync('10', async () => {
      const rows = page.locator('table tbody tr, .e-row');
      const n = Math.min(3, await rows.count());
      for (let i = 0; i < n; i++) {
        const cell = rows.nth(i).locator('td').filter({ hasText: /VIEWER|vai/i }).first();
        if (await cell.count()) await pointTo(page, cell);
        else await pointTo(page, rows.nth(i));
        await sleep(350);
      }
    }));

    // 11 clear filter
    timings.push(await sync('11', async (cue) => {
      await cue(0.35);
      await clearFilters(page);
    }));

    // 12 create
    timings.push(await sync('12', async (cue) => {
      const create = page.locator('button, a').filter({ hasText: /Tạo người dùng mới/i }).first();
      await pointTo(page, create);
      await cue(0.4);
      await create.click({ force: true });
      await modal(page).waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await sleep(800);
      await ensureCursorDom(page);
    }));

    // 13 tabs
    timings.push(await sync('13', async () => {
      const tabs = page.locator('[role=tab], .nav-link').filter({ hasText: /Thông tin|Vai trò|Đơn vị/i });
      const n = Math.min(3, await tabs.count());
      for (let i = 0; i < n; i++) {
        await pointTo(page, tabs.nth(i));
        await sleep(280);
      }
      await openTab(page, /Thông tin người dùng/i);
    }));

    // 14–20 fields — id thật trên UAT: UserInfo_*
    timings.push(await sync('14', async (cue) => {
      const f = await formField(page, '#UserInfo_UserName, input[name="UserInfo.UserName"]');
      await pointTo(page, f);
      await cue(0.4);
      await typeInto(page, f, DEMO_USER, 65);
    }));
    timings.push(await sync('15', async (cue) => {
      const f = await formField(page, '#UserInfo_Name, input[name="UserInfo.Name"]');
      await cue(0.35);
      await typeInto(page, f, 'Minh', 70);
    }));
    timings.push(await sync('16', async (cue) => {
      const f = await formField(page, '#UserInfo_Surname, input[name="UserInfo.Surname"]');
      await cue(0.35);
      await typeInto(page, f, 'Nguyễn', 70);
    }));
    timings.push(await sync('17', async (cue) => {
      const f = await formField(page, '#UserInfo_Password, input[name="UserInfo.Password"]');
      await cue(0.35);
      await typeInto(page, f, DEMO_PASS, 55);
    }));
    timings.push(await sync('18', async (cue) => {
      const f = await formField(page, '#UserInfo_Email, input[name="UserInfo.Email"]');
      await cue(0.35);
      await typeInto(page, f, DEMO_EMAIL, 55);
    }));
    timings.push(await sync('19', async (cue) => {
      const f = await formField(page, '#UserInfo_ExtraProperties_Address_, input[name="UserInfo.ExtraProperties[Address]"]');
      await cue(0.35);
      if (await f.count()) await typeInto(page, f, DEMO_ADDR, 45);
      else await sleep(800);
    }));
    timings.push(await sync('20', async (cue) => {
      const f = await formField(page, '#UserInfo_PhoneNumber, input[name="UserInfo.PhoneNumber"]');
      await cue(0.35);
      await typeInto(page, f, DEMO_PHONE, 60);
    }));

    // 21 checkboxes
    timings.push(await sync('21', async (cue) => {
      await cue(0.3);
      await setCheckboxById(page, 'UserInfo_IsActive', true);
      await setCheckboxById(page, 'UserInfo_EmailConfirmed', true);
      await setCheckboxById(page, 'UserInfo_LockoutEnabled', false);
      await setCheckboxById(page, 'UserInfo_ShouldChangePasswordOnNextLogin', false);
      await setCheckboxById(page, 'UserInfo_PhoneNumberConfirmed', false);
    }));

    // 22–23 roles
    timings.push(await sync('22', async (cue) => {
      await cue(0.4);
      await openTab(page, /Vai trò/i);
    }));
    timings.push(await sync('23', async (cue) => {
      await cue(0.35);
      await tickRole(page, ROLE);
      await sleep(500);
    }));

    // 24–25 org
    timings.push(await sync('24', async (cue) => {
      await cue(0.4);
      await openTab(page, /Đơn vị/i);
    }));
    timings.push(await sync('25', async (cue) => {
      await cue(0.3);
      await tickOrg(page, ORG);
    }));

    // 26 save
    timings.push(await sync('26', async (cue) => {
      await cue(0.4);
      const clicked = await page.evaluate(() => {
        const m = document.querySelector('.modal.show');
        if (!m) return { ok: false, reason: 'no-modal' };
        const buttons = [...m.querySelectorAll('.modal-footer button, button, input[type=submit]')];
        const b =
          buttons.find((x) => /Lưu|Save/i.test((x.textContent || x.value || '').trim()) && !x.disabled) ||
          m.querySelector('.modal-footer button.btn-primary') ||
          m.querySelector('button[type=submit]');
        if (!b) {
          return {
            ok: false,
            reason: 'no-btn',
            sample: buttons.map((x) => (x.textContent || x.value || '').trim()).slice(0, 12),
          };
        }
        b.scrollIntoView({ block: 'center' });
        b.click();
        return { ok: true, text: (b.textContent || b.value || '').trim() };
      });
      if (!clicked.ok) throw new Error('Save click failed: ' + JSON.stringify(clicked));
      console.log('save clicked', clicked.text);
      await sleep(2500);
      await modal(page).waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
      await ensureCursorDom(page);
    }));

    // 27 find — ô lọc trên list (không phải modal)
    timings.push(await sync('27', async (cue) => {
      await openFilterPanel(page);
      await cue(0.35);
      await page.evaluate((val) => {
        const el = document.getElementById('UserName');
        if (!el) return;
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, DEMO_USER);
      const box = await page.locator('button, a').filter({ hasText: /^Bộ lọc$/i }).first().boundingBox().catch(() => null);
      if (box) await page.mouse.move(box.x + 20, box.y + 40, { steps: 10 });
      await clickSearchOrApply(page);
    }));

    // 28 point row
    timings.push(await sync('28', async () => {
      const row = page.locator('tr, .e-row').filter({ hasText: DEMO_USER }).first();
      await pointTo(page, row);
      await sleep(600);
    }));

    // 29 Actions
    timings.push(await sync('29', async (cue) => {
      const row = page.locator('tr, .e-row').filter({ hasText: DEMO_USER }).first();
      const actions = row.locator('button, a').filter({ hasText: /Hành động|Actions/i }).first();
      await pointTo(page, actions);
      await cue(0.4);
      await actions.click({ force: true });
      await sleep(700);
    }));

    // 30 introduce menu items (point only)
    timings.push(await sync('30', async () => {
      const items = page.locator('.dropdown-menu.show a, .dropdown-menu.show button, .dropdown-item, .e-menu-item');
      const n = Math.min(6, await items.count());
      for (let i = 0; i < n; i++) {
        await pointTo(page, items.nth(i));
        await sleep(280);
      }
    }));

    // 31 Edit
    timings.push(await sync('31', async (cue) => {
      const edit = page.locator('.dropdown-menu.show a, .dropdown-menu.show button, .dropdown-item').filter({ hasText: /^Sửa$|^Edit$/i }).first();
      await pointTo(page, edit);
      await cue(0.4);
      await edit.click({ force: true });
      await sleep(1200);
      await ensureCursorDom(page);
    }));

    // 32 phone + save
    timings.push(await sync('32', async (cue) => {
      await openTab(page, /Thông tin người dùng/i).catch(() => {});
      const f = await formField(page, '#UserInfo_PhoneNumber, input[name="UserInfo.PhoneNumber"]');
      await cue(0.3);
      await typeInto(page, f, DEMO_PHONE2, 60);
      await page.evaluate(() => {
        const m = document.querySelector('.modal.show');
        const b =
          [...(m?.querySelectorAll('button, input[type=submit]') || [])].find((x) =>
            /Lưu|Save/i.test((x.textContent || x.value || '').trim()),
          ) || m?.querySelector('.modal-footer button.btn-primary');
        if (b) b.click();
      });
      await sleep(1600);
    }));

    // 33 confirm list
    timings.push(await sync('33', async () => {
      const row = page.locator('tr, .e-row').filter({ hasText: DEMO_USER }).first();
      if (await row.count()) await pointTo(page, row);
      else await page.mouse.move(980, 480, { steps: 10 });
      await sleep(500);
    }));

    // 34 outro
    timings.push(await sync('34', async () => {
      await page.mouse.move(960, 500, { steps: 12 });
      await sleep(800);
    }));
  } catch (e) {
    fatal = e;
    console.error('FATAL', e);
  }

  const pageVideo = page.video();
  await context.close();
  await browser.close();

  if (fatal) {
    console.error('Record failed — không mux:', String(fatal.message || fatal).slice(0, 300));
    process.exit(1);
  }

  const webm = await pageVideo.path();
  const outMp4 = path.join(OUT, 'Huong-dan-tai-khoan-v1.mp4');
  encodeSilentMp4(webm, outMp4, Math.max(0, trimStart - 0.15));

  // Cue sheet để ghép VO thủ công
  let tCursor = 0;
  const cues = timings.map((t) => {
    const seg = byId[t.id];
    const start = tCursor;
    const wall = Number(t.wallSec) || Number(seg?.duration) || 0;
    tCursor += wall;
    return {
      id: t.id,
      startSec: Number(start.toFixed(2)),
      durationSec: Number(wall.toFixed(2)),
      endSec: Number(tCursor.toFixed(2)),
      text: seg?.text || '',
      durationSource: seg?.durationSource || 'estimate',
    };
  });
  fs.writeFileSync(path.join(OUT, 'tai-khoan-cue-sheet.json'), JSON.stringify(cues, null, 2));
  const cueTxt = cues
    .map((c) => `[${c.id}] ${c.startSec.toFixed(1)}s–${c.endSec.toFixed(1)}s\n${c.text}`)
    .join('\n\n');
  fs.writeFileSync(path.join(OUT, 'tai-khoan-cue-sheet.txt'), cueTxt);

  console.log('DONE silent video', outMp4);
  console.log('CUE', path.join(OUT, 'tai-khoan-cue-sheet.txt'));

  const statusPath = path.join(OUT, 'tai-khoan.status.json');
  const st = fs.existsSync(statusPath) ? JSON.parse(fs.readFileSync(statusPath, 'utf8')) : {};
  st.clipId = 'tai-khoan';
  st.tts = 'skipped-user-will-mux';
  st.record = 'done';
  st.qa = st.qa || 'approved-script';
  st.updatedAt = new Date().toISOString();
  st.outputFile = 'Huong-dan-tai-khoan-v1.mp4';
  st.notes = 'Video silent/no VO — user tự ghép âm. Cue sheet: tai-khoan-cue-sheet.txt';
  fs.writeFileSync(statusPath, JSON.stringify(st, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
