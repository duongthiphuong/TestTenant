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

const DEMO_USER = 'nguyenvana';
const DEMO_EMAIL = 'nguyenvana@example.com';
const DEMO_PASS = 'Hdsd@Demo123';
const DEMO_NAME = 'Văn A';
const DEMO_SURNAME = 'Nguyễn';
const DEMO_PHONE = '0912000111';
const DEMO_PHONE2 = '0912000222';
const DEMO_ADDR = 'Cao Bằng';
/** Mã trên UI; thoại đọc «Ban Dân chủ tỉnh» — không đọc mã kiểu VIEWER */
const ROLE = 'BAN_DAN_CHU_TINH';
const ROLE_LABEL_RE = /BAN_DAN_CHU_TINH|Ban\s*Dân\s*chủ\s*tỉnh/i;
const ORG = 'Bộ Chỉ huy Quân sự tỉnh';
/** YEU-CAU: không im > 3s · record-defaults: pad > ~1.5s = FAIL nhịp */
const MAX_PAD_SILENCE_SEC = 1.5;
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

const CURSOR_CSS = `
  html, body, * { cursor: none !important; }
  #qa-guide-cursor{
    position:fixed;left:0;top:0;width:40px;height:40px;
    pointer-events:none!important;z-index:2147483647;
    transform:translate3d(960px,540px,0);
    filter:drop-shadow(0 2px 4px rgba(0,0,0,.55));
  }
  #qa-guide-ripple{
    position:fixed;width:52px;height:52px;margin-left:-26px;margin-top:-26px;
    border-radius:50%;border:3px solid #ef4444;background:rgba(239,68,68,.35);
    pointer-events:none!important;z-index:2147483646;opacity:0;
  }
  #qa-guide-ripple.pulse{animation:qaRipple .7s ease-out}
  @keyframes qaRipple{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(1.6)}}
`;
const CURSOR_SVG = `<svg width="40" height="40" viewBox="0 0 32 32"><path d="M4 3 L4 24 L10.5 18.5 L15 28 L18.5 26.5 L14 17 L22 17 Z" fill="#ffffff" stroke="#111827" stroke-width="2" stroke-linejoin="round"/></svg>`;

async function enableCursor(page) {
  await page.addInitScript((payload) => {
    const { css, svg } = payload;
    window.__QA_CURSOR_CSS = css;
    window.__QA_CURSOR_SVG = svg;
    const boot = () => {
      if (window.__qaGuideCursorInstalled && document.getElementById('qa-guide-cursor')) return;
      window.__qaGuideCursorInstalled = true;
      if (!document.getElementById('qa-guide-style')) {
        const style = document.createElement('style');
        style.id = 'qa-guide-style';
        style.textContent = css;
        document.documentElement.appendChild(style);
      }
      let cursor = document.getElementById('qa-guide-cursor');
      if (!cursor) {
        cursor = document.createElement('div');
        cursor.id = 'qa-guide-cursor';
        cursor.innerHTML = svg;
        document.documentElement.appendChild(cursor);
      }
      let ripple = document.getElementById('qa-guide-ripple');
      if (!ripple) {
        ripple = document.createElement('div');
        ripple.id = 'qa-guide-ripple';
        document.documentElement.appendChild(ripple);
      }
      const moveTo = (x, y) => {
        cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
      };
      window.__qaGuidePulse = (x, y) => {
        moveTo(x, y);
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.classList.remove('pulse');
        void ripple.offsetWidth;
        ripple.classList.add('pulse');
      };
      if (!window.__qaGuideListeners) {
        window.__qaGuideListeners = true;
        window.addEventListener('mousemove', (e) => moveTo(e.clientX, e.clientY), true);
        window.addEventListener(
          'mousedown',
          (e) => {
            if (typeof window.__qaGuidePulse === 'function') window.__qaGuidePulse(e.clientX, e.clientY);
          },
          true,
        );
      }
    };
    boot();
    document.addEventListener('DOMContentLoaded', boot);
  }, { css: CURSOR_CSS, svg: CURSOR_SVG });
}

async function ensureCursorDom(page) {
  await page.evaluate(
    ({ css, svg }) => {
      window.__QA_CURSOR_CSS = css;
      window.__QA_CURSOR_SVG = svg;
      if (window.__qaGuideCursorInstalled && document.getElementById('qa-guide-cursor')) {
        const c = document.getElementById('qa-guide-cursor');
        if (c && c.innerHTML !== svg) c.innerHTML = svg;
        return;
      }
      window.__qaGuideCursorInstalled = true;
      let style = document.getElementById('qa-guide-style');
      if (!style) {
        style = document.createElement('style');
        style.id = 'qa-guide-style';
        document.documentElement.appendChild(style);
      }
      style.textContent = css;
      let cursor = document.getElementById('qa-guide-cursor');
      if (!cursor) {
        cursor = document.createElement('div');
        cursor.id = 'qa-guide-cursor';
        document.documentElement.appendChild(cursor);
      }
      cursor.innerHTML = svg;
      let ripple = document.getElementById('qa-guide-ripple');
      if (!ripple) {
        ripple = document.createElement('div');
        ripple.id = 'qa-guide-ripple';
        document.documentElement.appendChild(ripple);
      }
      const moveTo = (x, y) => {
        cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
      };
      window.__qaGuidePulse = (x, y) => {
        moveTo(x, y);
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.classList.remove('pulse');
        void ripple.offsetWidth;
        ripple.classList.add('pulse');
      };
      if (!window.__qaGuideListeners) {
        window.__qaGuideListeners = true;
        window.addEventListener('mousemove', (e) => moveTo(e.clientX, e.clientY), true);
        window.addEventListener(
          'mousedown',
          (e) => {
            if (typeof window.__qaGuidePulse === 'function') window.__qaGuidePulse(e.clientX, e.clientY);
          },
          true,
        );
      }
    },
    { css: CURSOR_CSS, svg: CURSOR_SVG },
  );
}

async function mouseClickAt(page, x, y) {
  await page.mouse.move(x, y, { steps: 8 });
  await sleep(120);
  await page.evaluate(({ x, y }) => {
    if (typeof window.__qaGuidePulse === 'function') window.__qaGuidePulse(x, y);
  }, { x, y });
  await page.mouse.down();
  await sleep(90);
  await page.mouse.up();
  await sleep(420);
}

async function pointTo(page, loc) {
  await loc.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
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
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 22 });
    await sleep(450);
  }
  return box;
}

async function pointClick(page, loc) {
  const box = await pointTo(page, loc);
  if (!box) throw new Error('pointClick: không lấy được boundingBox');
  await mouseClickAt(page, box.x + box.width / 2, box.y + box.height / 2);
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

async function typeInto(page, loc, text, delay = 70) {
  await loc.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
  const box = await pointTo(page, loc);
  if (box) await mouseClickAt(page, box.x + box.width / 2, box.y + box.height / 2);
  await sleep(280);
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A');
  await sleep(100);
  await page.keyboard.press('Backspace');
  await sleep(160);
  await page.keyboard.type(text, { delay });
  await sleep(360);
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
  const overSec = overMs / 1000;
  const padSilenceSec = overSec + pauseMs / 1000;
  if (overMs > 1200) console.warn('SYNC_OVERRUN', id, overSec.toFixed(1) + 's');
  // Nhịp chậm (chuột rõ) — cấm im dài; cảnh báo >2s, fail >5s
  if (overSec > 5) {
    throw new Error(`SILENCE_OVER_5S segment ${id}: overrun ${overSec.toFixed(1)}s (max 5s)`);
  }
  if (overSec > MAX_PAD_SILENCE_SEC) {
    console.warn('PAD_OVER_1_5', id, overSec.toFixed(2) + 's');
  }
  return {
    id,
    padSilenceSec,
    audioSec: seg.duration,
    wallSec: (Math.max(audioMs, spent) + pauseMs) / 1000,
  };
}

function mux(videoPath, audioPath, outPath, trimStartSec = 0) {
  const ff = ffmpegBin();
  const vDur = Math.max(0.1, probeDuration(videoPath) - Math.max(0, trimStartSec));
  const aDur = probeDuration(audioPath);
  // Đủ tiếng outro: kéo video bằng khung cuối nếu audio dài hơn (không -shortest cắt cảm ơn)
  const padVid = Math.max(0, aDur - vDur + 0.35);
  const args = ['-y'];
  if (trimStartSec > 0.05) args.push('-ss', String(trimStartSec));
  args.push('-i', videoPath, '-i', audioPath);
  if (padVid > 0.05) {
    args.push(
      '-filter_complex',
      `[0:v]tpad=stop_mode=clone:stop_duration=${padVid.toFixed(3)}[v]`,
      '-map',
      '[v]',
      '-map',
      '1:a',
      '-c:v',
      'libx264',
      '-c:a',
      'aac',
      '-t',
      String(aDur.toFixed(3)),
      '-pix_fmt',
      'yuv420p',
      outPath,
    );
  } else {
    args.push('-c:v', 'libx264', '-c:a', 'aac', '-t', String(aDur.toFixed(3)), '-pix_fmt', 'yuv420p', outPath);
  }
  execFileSync(ff, args, { stdio: 'inherit' });
}

function buildPaddedNarration(timings) {
  const ff = ffmpegBin();
  const lines = [];
  for (const seg of META) {
    const file = path.join(OUT, `tai-khoan-${seg.id}.mp3`);
    if (!fs.existsSync(file)) throw new Error('Thiếu audio ' + file);
    lines.push(`file '${file.replace(/\\/g, '/')}'`);
    const t = timings.find((x) => x.id === seg.id);
    const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
    if (pad > 0.05) {
      const sil = path.join(OUT, `_sil_tk_${seg.id}_${Math.round(pad * 1000)}.mp3`);
      execFileSync(
        ff,
        ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil],
        { stdio: 'pipe' },
      );
      lines.push(`file '${sil.replace(/\\/g, '/')}'`);
    }
  }
  const list = path.join(OUT, `tai-khoan-pad-concat-${STAMP}.txt`);
  const narr = path.join(OUT, `tai-khoan-padded-${STAMP}.mp3`);
  fs.writeFileSync(list, lines.join('\n'));
  execFileSync(ff, ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });
  return narr;
}

function main(page) {
  return page.locator('#AbpContentToolbar, .lpx-content, #main, main, .card, body').first();
}

async function openFilterPanel(page) {
  const role = page.locator('#IdentityRole');
  if ((await role.count()) && (await role.isVisible().catch(() => false))) return;

  const btn = page.locator('button, a').filter({ hasText: /^Bộ lọc$/i }).locator('visible=true').first();
  if (await btn.count()) {
    await pointClick(page, btn);
    await sleep(400);
  }
  const adv = page
    .locator('button, a, [data-bs-toggle="collapse"]')
    .filter({ hasText: /Bộ lọc|Filter|Nâng cao/i })
    .locator('visible=true')
    .first();
  if (await adv.count()) {
    await pointClick(page, adv).catch(() => {});
    await sleep(300);
  }
  await page.locator('#IdentityRole').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
}

async function selectNativeById(page, selectId, optionText) {
  await openFilterPanel(page);
  const sel = page.locator(`#${selectId}`);
  await sel.waitFor({ state: 'visible', timeout: 8000 });
  await pointClick(page, sel);
  await sleep(350);
  const idx = await sel.evaluate((el, text) => {
    const re = new RegExp(text, 'i');
    return [...el.options].findIndex((o) => re.test((o.textContent || '').trim()));
  }, optionText);
  if (idx < 0) throw new Error(`selectNativeById: không thấy option ${optionText}`);
  await page.keyboard.press('Home');
  await sleep(150);
  for (let i = 0; i < idx; i++) {
    await page.keyboard.press('ArrowDown');
    await sleep(90);
  }
  await page.keyboard.press('Enter');
  await sleep(250);
  await sel.selectOption({ index: idx }).catch(() => {});
  await sleep(400);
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
      await pointClick(page, apply);
      await sleep(900);
      return;
    }
  }
  const roleOrUser = page.locator('#UserName, #IdentityRole').locator('visible=true').first();
  if (await roleOrUser.count()) await pointTo(page, roleOrUser);
  await page.keyboard.press('Enter');
  await sleep(800);
}

async function clearFilters(page) {
  // Gọn: chuột tới ô Vai trò → chọn trống → Enter (tránh reload trang)
  const sel = page.locator('#IdentityRole');
  if (!(await sel.isVisible().catch(() => false))) await openFilterPanel(page);
  if ((await sel.count()) && (await sel.isVisible().catch(() => false))) {
    await pointClick(page, sel);
    await sleep(200);
    await page.keyboard.press('Home');
    await sleep(120);
    await page.keyboard.press('Enter');
    await sel.selectOption({ index: 0 }).catch(() => {});
  }
  const clearVisible = page
    .locator('button, a')
    .filter({ hasText: /Xóa bộ lọc|Clear|Reset/i })
    .locator('visible=true')
    .first();
  if (await clearVisible.count()) {
    await pointClick(page, clearVisible);
    await sleep(500);
    return;
  }
  await page.keyboard.press('Enter');
  await sleep(500);
}

async function setCheckboxById(page, id, wantChecked) {
  const box = modal(page).locator(`#${id}`).first();
  const el = (await box.count()) ? box : page.locator(`#${id}`).first();
  const label = modal(page).locator(`label[for="${id}"]`).first();
  const target = (await label.count()) ? label : el;
  await target.evaluate((n) => {
    try {
      n.scrollIntoView({ block: 'center' });
    } catch (_) {}
  }).catch(() => {});
  const b = await target.boundingBox().catch(() => null);
  if (!b) return;
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await page.mouse.move(x, y, { steps: 12 });
  await sleep(220);
  const checked = await el.isChecked().catch(() => false);
  if (checked !== wantChecked) {
    await mouseClickAt(page, x, y);
  } else {
    await sleep(180);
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
  await sleep(450);
}

/** Chuột tới nút Lưu — lấy tọa độ rồi mouse.move/click (nhìn thấy trên hình) */
async function clickSave(page) {
  const box = await page.evaluate(() => {
    const m = document.querySelector('.modal.show, .ui-dialog, [role=dialog]') || document.body;
    const buttons = [...m.querySelectorAll('.modal-footer button, button, input[type=submit], a.btn')];
    const b = buttons.find((x) => {
      const t = (x.textContent || x.value || '').replace(/\s+/g, ' ').trim();
      if (!t || /hủy|cancel|không|đóng|close/i.test(t)) return false;
      return /^(Lưu|Save)$/i.test(t) || /^Lưu\b/i.test(t);
    });
    if (!b) {
      return {
        ok: false,
        sample: buttons.map((x) => (x.textContent || x.value || '').trim()).slice(0, 15),
      };
    }
    b.scrollIntoView({ block: 'center' });
    const r = b.getBoundingClientRect();
    return { ok: true, x: r.x + r.width / 2, y: r.y + r.height / 2, text: (b.textContent || b.value || '').trim() };
  });
  if (!box.ok) throw new Error('Save button missing: ' + JSON.stringify(box));
  await page.mouse.move(box.x, box.y, { steps: 20 });
  await sleep(400);
  await mouseClickAt(page, box.x, box.y);
  return box.text;
}

async function tickRole(page, roleName) {
  const root = (await modal(page).count()) ? modal(page) : page;
  let lab = root.locator('label, .form-check-label').filter({ hasText: ROLE_LABEL_RE }).first();
  if (!(await lab.count())) {
    lab = root.locator('label, .form-check-label').filter({ hasText: new RegExp(`^\\s*${roleName}\\s*$`, 'i') }).first();
  }
  if (await lab.count()) {
    await pointClick(page, lab);
    return;
  }
  const cb = root.getByRole('checkbox', { name: new RegExp(roleName, 'i') }).first();
  await pointClick(page, cb);
}

async function tickOrg(page, orgName) {
  const root = modal(page);
  const search = root.locator('input[type=search], input[placeholder*="Tìm" i]').locator('visible=true').first();
  if (await search.count()) {
    await typeInto(page, search, orgName.slice(0, 24), 40);
    await sleep(500);
  }
  const lab = root
    .locator('label, .form-check-label, .jstree-anchor, .e-list-item, .e-list-text')
    .filter({ hasText: new RegExp(orgName, 'i') })
    .locator('visible=true')
    .first();
  if (!(await lab.count())) throw new Error('Không thấy đơn vị: ' + orgName);
  await pointClick(page, lab);
  await sleep(350);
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
  // Chuột thật tới menu — cấm DOM click ẩn (K-07 / K-09)
  const identity = page
    .locator('a.lpx-menu-item-link, .lpx-menu-item a, a')
    .filter({ hasText: /Quản lý danh tính|Identity Management/i })
    .locator('visible=true')
    .first();
  if (await identity.count()) {
    await pointClick(page, identity);
    await sleep(450);
  } else {
    // sidebar thu gọn: mở hamburger rồi thử lại
    const burger = page.locator('button.lpx-toggle, #lpx-toggle, .lpx-nav-toggle, button').filter({ hasText: /menu/i }).first();
    if (await burger.count()) await pointClick(page, burger).catch(() => {});
    await sleep(350);
  }
  const users = page
    .locator('a[href*="/Identity/Users"], a.lpx-menu-item-link, .lpx-menu-item a')
    .filter({ hasText: /Người dùng|^Users$/i })
    .locator('visible=true')
    .first();
  if (await users.count()) {
    await pointClick(page, users);
    await page.waitForURL(/Identity\/Users/i, { timeout: 15000 }).catch(() => {});
    await sleep(700);
    await ensureCursorDom(page);
    if (/Identity\/Users/i.test(page.url())) return;
  }
  // Fallback cuối: vẫn rê chuột sidebar rồi điều hướng (có hình chuột)
  await page.mouse.move(90, 300, { steps: 16 });
  await sleep(400);
  await page.goto(`${BASE}/admin/Identity/Users`, { waitUntil: 'domcontentloaded' });
  await sleep(700);
  await ensureCursorDom(page);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, `_raw-tai-khoan-${STAMP}`);
  fs.mkdirSync(videoDir, { recursive: true });

  const browser = await chromium.launch({ headless: true, slowMo: 45, ignoreHTTPSErrors: true });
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

    // 09 select Ban Dân chủ tỉnh + apply
    timings.push(await sync('09', async (cue) => {
      await cue(0.3);
      await selectNativeById(page, 'IdentityRole', ROLE);
      await clickSearchOrApply(page);
    }));

    // 10 verify rows
    timings.push(await sync('10', async () => {
      const rows = page.locator('table tbody tr, .e-row').locator('visible=true');
      const n = Math.min(3, await rows.count());
      for (let i = 0; i < n; i++) {
        const cell = rows.nth(i).locator('td').filter({ hasText: ROLE_LABEL_RE }).first();
        if (await cell.count()) await pointTo(page, cell);
        else await pointTo(page, rows.nth(i));
        await sleep(280);
      }
    }));

    // 11 clear filter
    timings.push(await sync('11', async (cue) => {
      await cue(0.2);
      await clearFilters(page);
    }));

    // 12 create
    timings.push(await sync('12', async (cue) => {
      const create = page.locator('button, a').filter({ hasText: /Tạo người dùng mới/i }).first();
      await pointTo(page, create);
      await cue(0.4);
      await pointClick(page, create);
      await modal(page).waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
      await sleep(500);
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
      await typeInto(page, f, DEMO_USER, 70);
    }));
    timings.push(await sync('15', async (cue) => {
      const f = await formField(page, '#UserInfo_Name, input[name="UserInfo.Name"]');
      await cue(0.3);
      await typeInto(page, f, DEMO_NAME, 70);
    }));
    timings.push(await sync('16', async (cue) => {
      const f = await formField(page, '#UserInfo_Surname, input[name="UserInfo.Surname"]');
      await cue(0.3);
      await typeInto(page, f, DEMO_SURNAME, 70);
    }));
    timings.push(await sync('17', async (cue) => {
      const f = await formField(page, '#UserInfo_Password, input[name="UserInfo.Password"]');
      await cue(0.3);
      await typeInto(page, f, DEMO_PASS, 60);
    }));
    timings.push(await sync('18', async (cue) => {
      const f = await formField(page, '#UserInfo_Email, input[name="UserInfo.Email"]');
      await cue(0.2);
      await typeInto(page, f, DEMO_EMAIL, 55);
    }));
    timings.push(await sync('19', async (cue) => {
      const f = await formField(page, '#UserInfo_ExtraProperties_Address_, input[name="UserInfo.ExtraProperties[Address]"]');
      await cue(0.15);
      if (await f.count()) await typeInto(page, f, DEMO_ADDR, 45);
      else await sleep(400);
    }));
    timings.push(await sync('20', async (cue) => {
      const f = await formField(page, '#UserInfo_PhoneNumber, input[name="UserInfo.PhoneNumber"]');
      await cue(0.25);
      await typeInto(page, f, DEMO_PHONE, 60);
    }));

    // 21 checkboxes — chuột tới từng ô (đã đúng thì chỉ rê, lệch thì click)
    timings.push(await sync('21', async (cue) => {
      await cue(0.08);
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

    // 26 save — chuột tới Lưu; chờ đóng tối đa ~2.5s
    timings.push(await sync('26', async (cue) => {
      await cue(0.25);
      const label = await clickSave(page);
      console.log('save clicked', label);
      let closed = false;
      for (let i = 0; i < 6; i++) {
        await sleep(400);
        const vis = await modal(page).isVisible().catch(() => false);
        if (!vis) {
          closed = true;
          break;
        }
      }
      if (!closed) {
        const tip = await modal(page).innerText().catch(() => '');
        console.warn('save modal still open', tip.slice(0, 200));
      }
      await ensureCursorDom(page);
    }));

    // 27 find — gõ tên đăng nhập bằng chuột + bàn phím
    timings.push(await sync('27', async (cue) => {
      await openFilterPanel(page);
      await cue(0.3);
      const userBox = page.locator('#UserName').locator('visible=true').first();
      if (!(await userBox.count())) throw new Error('#UserName filter missing');
      await typeInto(page, userBox, DEMO_USER, 60);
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
      await pointClick(page, actions);
      await sleep(450);
    }));

    // 30 introduce menu items (point only — chỉ mục đang mở)
    timings.push(await sync('30', async () => {
      const items = page.locator('.dropdown-menu.show a, .dropdown-menu.show button, .dropdown-menu.show .dropdown-item');
      const n = Math.min(5, await items.count());
      if (!n) throw new Error('Menu Hành động không mở — không có mục visible');
      for (let i = 0; i < n; i++) {
        const it = items.nth(i);
        if (!(await it.isVisible().catch(() => false))) continue;
        await pointTo(page, it);
        await sleep(450);
      }
    }));

    // 31 Edit
    timings.push(await sync('31', async (cue) => {
      const edit = page
        .locator('.dropdown-menu.show a, .dropdown-menu.show button, .dropdown-menu.show .dropdown-item')
        .filter({ hasText: /^Sửa$|^Edit$/i })
        .first();
      await pointTo(page, edit);
      await cue(0.4);
      await pointClick(page, edit);
      await sleep(700);
      await ensureCursorDom(page);
    }));

    // 32 phone + save (thoại ngắn — thao tác gọn, không chờ modal lâu)
    timings.push(await sync('32', async (cue) => {
      const infoTab = modal(page)
        .locator('[role=tab], .nav-link')
        .filter({ hasText: /Thông tin người dùng/i })
        .first();
      if (await infoTab.count()) {
        const selected = await infoTab.evaluate((el) => el.classList.contains('active') || el.getAttribute('aria-selected') === 'true').catch(() => false);
        if (!selected) await pointClick(page, infoTab);
      }
      const f = await formField(page, '#UserInfo_PhoneNumber, input[name="UserInfo.PhoneNumber"]');
      await cue(0.2);
      await typeInto(page, f, DEMO_PHONE2, 55);
      await clickSave(page);
      await sleep(600);
      // đóng modal tối đa 2.5s — tránh im lặng dài nếu validate chậm
      await modal(page).waitFor({ state: 'hidden', timeout: 2500 }).catch(() => {});
    }));

    // 33 confirm list
    timings.push(await sync('33', async () => {
      const row = page.locator('tr, .e-row').filter({ hasText: DEMO_USER }).first();
      if (await row.count()) await pointTo(page, row);
      else await page.mouse.move(980, 480, { steps: 10 });
      await sleep(400);
    }));

    // 34 outro — giữ màn đủ hết «Cảm ơn»
    timings.push(await sync('34', async () => {
      await page.mouse.move(960, 500, { steps: 12 });
      await sleep(1200);
    }));
    // thêm đuôi hình sau hết thoại để mux không cắt cảm ơn
    await sleep(1500);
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
  const narr = buildPaddedNarration(timings);
  const outMp4 = path.join(OUT, 'Huong-dan-tai-khoan-v1.mp4');
  const arch = path.join(OUT, 'archive');
  fs.mkdirSync(arch, { recursive: true });
  if (fs.existsSync(outMp4)) {
    fs.renameSync(outMp4, path.join(arch, `Huong-dan-tai-khoan-v1-before-${STAMP}.mp4`));
  }
  mux(webm, narr, outMp4, Math.max(0, trimStart - 0.15));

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
      padSilenceSec: Number(t.padSilenceSec) || 0,
      text: seg?.text || '',
      durationSource: seg?.durationSource || 'estimate',
    };
  });
  fs.writeFileSync(path.join(OUT, 'tai-khoan-cue-sheet.json'), JSON.stringify(cues, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'tai-khoan-cue-sheet.txt'),
    cues.map((c) => `[${c.id}] ${c.startSec.toFixed(1)}s–${c.endSec.toFixed(1)}s\n${c.text}`).join('\n\n'),
  );

  // cleanup demo user sau take
  try {
    await cleanupDemoUserApi(loadAdminPass());
  } catch (e) {
    console.warn('post cleanup', e.message || e);
  }

  console.log('DONE', outMp4, 'sizeMB', (fs.statSync(outMp4).size / 1e6).toFixed(1));

  const statusPath = path.join(OUT, 'tai-khoan.status.json');
  const st = fs.existsSync(statusPath) ? JSON.parse(fs.readFileSync(statusPath, 'utf8')) : {};
  st.clipId = 'tai-khoan';
  st.tts = 'done';
  st.record = 'done';
  st.qa = 'pending';
  st.updatedAt = new Date().toISOString();
  st.outputFile = 'Huong-dan-tai-khoan-v1.mp4';
  st.notes = 'Quay + mux VO Thùy Trang (pad A/V). Chờ QA duyệt video.';
  st.silentOver3 = timings.filter((t) => (t.padSilenceSec || 0) > 2.9).map((t) => t.id);
  fs.writeFileSync(statusPath, JSON.stringify(st, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
