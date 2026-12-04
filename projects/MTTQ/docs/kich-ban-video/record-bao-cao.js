'use strict';
/**
 * Quay HDSD — Báo cáo (1 clip) · sync VO Thùy Trang (bao-cao-01..46.mp3)
 * Theo: HDSD/KICH-BAN-QUAY-BAO-CAO.md · YEU-CAU-QUAY-VIDEO.md · feedback QA 2026-12-04
 *   — lời chậm · 1 câu = 1 thao tác · chuột tới trước · lọc thật chậm · nháy đúng chỗ đang nói
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createRequire } = require('module');
const { chromium } = createRequire(path.join(__dirname, '../../automation/playwright/package.json'))('playwright');

const ROOT = path.join(__dirname, '../..');
const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(__dirname, 'output');
const SAMPLE_PDF = path.join(__dirname, '../../HDSD/quay-bao-cao/mau-upload.pdf');
const SEGS = JSON.parse(fs.readFileSync(path.join(__dirname, 'segments-bao-cao.json'), 'utf8'));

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
        /* */
      }
    }
  }
  throw new Error('ffmpeg not found');
}
function ffprobeBin() {
  const ff = ffmpegBin();
  if (ff === 'ffmpeg') return 'ffprobe';
  const probe = path.join(path.dirname(ff), 'ffprobe.exe');
  return fs.existsSync(probe) ? probe : path.join(path.dirname(ff), 'ffprobe');
}
function probeDuration(file) {
  try {
    return (
      Number(
        execFileSync(ffprobeBin(), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nk=1:nw=1', file], {
          encoding: 'utf8',
        }).trim(),
      ) || 0
    );
  } catch {
    return 0;
  }
}
function estimateSec(text) {
  return Math.max(2.5, String(text || '').replace(/\s+/g, ' ').trim().length * 0.085 + 0.8);
}

const META = SEGS.map((s) => {
  const id = String(s.id).padStart(2, '0');
  const mp3 = path.join(OUT, `bao-cao-${id}.mp3`);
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
fs.writeFileSync(path.join(OUT, 'bao-cao-segments-meta.json'), JSON.stringify(META, null, 2));

const STAMP = Date.now();
const TITLE_SYS = `HDSD Bao cao sinh ${new Date().toISOString().slice(5, 10).replace('-', '')}`;
const TITLE_UP = `HDSD Bao cao upload ${new Date().toISOString().slice(5, 10).replace('-', '')}`;
const MAX_OVERRUN_SEC = 22; // đoạn lọc/dropdown chậm cố ý · audio ngắn
/** Gán trong main — sync() dùng để gắn lại chuột mỗi nhịp */
let pageRef = null;

function loadEnv() {
  for (const envPath of [path.join(ROOT, '../../.env'), path.resolve('.env')]) {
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
  if (!m) throw new Error('Thiếu mk admin');
  return m[1];
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CURSOR_CSS = `
  html, body, * { cursor: none !important; }
  #qa-guide-cursor{
    position:fixed;left:0;top:0;width:26px;height:26px;
    pointer-events:none!important;z-index:2147483647;
    transform:translate3d(960px,540px,0);
    filter:drop-shadow(0 1px 3px rgba(0,0,0,.55));
  }
  #qa-guide-ripple{
    position:fixed;width:36px;height:36px;margin-left:-18px;margin-top:-18px;
    border-radius:50%;border:2px solid #ef4444;background:rgba(239,68,68,.32);
    pointer-events:none!important;z-index:2147483646;opacity:0;
  }
  #qa-guide-ripple.pulse{animation:qaRipple .65s ease-out}
  @keyframes qaRipple{0%{opacity:1;transform:scale(.35)}100%{opacity:0;transform:scale(1.55)}}
`;
const CURSOR_SVG = `<svg width="26" height="26" viewBox="0 0 32 32"><path d="M4 3 L4 24 L10.5 18.5 L15 28 L18.5 26.5 L14 17 L22 17 Z" fill="#ffffff" stroke="#111827" stroke-width="2.2" stroke-linejoin="round"/></svg>`;

async function enableCursor(page) {
  await page.addInitScript(
    (payload) => {
      const { css, svg } = payload;
      window.__QA_CURSOR_CSS = css;
      window.__QA_CURSOR_SVG = svg;
      const boot = () => {
        // Luôn gắn lại nếu DOM bị SPA thay — không tin flag cũ
        window.__qaGuideCursorInstalled = false;
        window.__qaGuideListeners = false;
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
        window.__qaGuideMove = moveTo;
        window.__qaGuidePulse = (x, y) => {
          moveTo(x, y);
          ripple.style.left = `${x}px`;
          ripple.style.top = `${y}px`;
          ripple.classList.remove('pulse');
          void ripple.offsetWidth;
          ripple.classList.add('pulse');
        };
        window.addEventListener('mousemove', (e) => moveTo(e.clientX, e.clientY), true);
        window.addEventListener(
          'mousedown',
          (e) => {
            if (typeof window.__qaGuidePulse === 'function') window.__qaGuidePulse(e.clientX, e.clientY);
          },
          true,
        );
        window.__qaGuideCursorInstalled = true;
        window.__qaGuideListeners = true;
      };
      boot();
      document.addEventListener('DOMContentLoaded', boot);
    },
    { css: CURSOR_CSS, svg: CURSOR_SVG },
  );
}

async function ensureCursorDom(page) {
  await page.evaluate(
    ({ css, svg }) => {
      window.__QA_CURSOR_CSS = css;
      window.__QA_CURSOR_SVG = svg;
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
      // Đưa lên trên cùng DOM
      document.documentElement.appendChild(cursor);
      let ripple = document.getElementById('qa-guide-ripple');
      if (!ripple) {
        ripple = document.createElement('div');
        ripple.id = 'qa-guide-ripple';
        document.documentElement.appendChild(ripple);
      }
      document.documentElement.appendChild(ripple);
      const moveTo = (x, y) => {
        cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
      };
      window.__qaGuideMove = moveTo;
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
      window.__qaGuideCursorInstalled = true;
    },
    { css: CURSOR_CSS, svg: CURSOR_SVG },
  );
}

async function pulseAt(page, x, y) {
  await page.evaluate(
    ({ x, y }) => {
      if (typeof window.__qaGuidePulse === 'function') window.__qaGuidePulse(x, y);
      else if (typeof window.__qaGuideMove === 'function') window.__qaGuideMove(x, y);
    },
    { x, y },
  );
}

async function mouseMoveVisible(page, x, y, steps = 14) {
  await page.mouse.move(x, y, { steps });
  await page.evaluate(
    ({ x, y }) => {
      if (typeof window.__qaGuideMove === 'function') window.__qaGuideMove(x, y);
    },
    { x, y },
  );
}

async function mouseClickAt(page, x, y) {
  await mouseMoveVisible(page, x, y, 12);
  await sleep(120);
  await pulseAt(page, x, y);
  await page.mouse.down();
  await sleep(80);
  await page.mouse.up();
  await sleep(350);
}

async function pointTo(page, loc, holdMs = 350) {
  await loc.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
  await loc
    .evaluate((el) => {
      try {
        el.scrollIntoView({ block: 'center', inline: 'nearest' });
      } catch (_) {}
    })
    .catch(() => {});
  await sleep(180);
  const box = await loc.boundingBox().catch(() => null);
  if (box) {
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await mouseMoveVisible(page, x, y, 18);
    await sleep(holdMs);
  }
  return box;
}

/** Giữ chuột yên trên control — không rung / không nháy liên tục (tránh giật lag) */
async function holdPoint(page, loc, ms = 800) {
  const box = await pointTo(page, loc, 250);
  if (!box) return null;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await pulseAt(page, x, y); // một lần nháy đầu
  await sleep(Math.max(200, ms));
  return box;
}

async function pointClick(page, loc) {
  const box = await pointTo(page, loc, 280);
  if (!box) throw new Error('pointClick: no box');
  await mouseClickAt(page, box.x + box.width / 2, box.y + box.height / 2);
}

async function typeInto(page, loc, text, delay = 75) {
  const box = await pointTo(page, loc, 400);
  if (box) await mouseClickAt(page, box.x + box.width / 2, box.y + box.height / 2);
  await sleep(250);
  await page.keyboard.press('Control+A');
  await sleep(100);
  await page.keyboard.press('Backspace');
  await page.keyboard.type(text, { delay });
  await sleep(350);
}

/**
 * Sync 1 đoạn: chuột tới trước (fn chạy), giữ hết audio + pause.
 * padSilenceSec = phần hành động vượt audio (mux sẽ pad tiếng).
 */
async function sync(id, fn) {
  const seg = byId[id];
  if (!seg) throw new Error('missing ' + id);
  const audioMs = (Number(seg.duration) || 2) * 1000;
  const pauseMs = Number(seg.pauseAfterMs) || 0;
  const t0 = Date.now();
  // Mỗi nhịp: gắn lại chuột overlay trước khi làm gì
  if (pageRef) await ensureCursorDom(pageRef);
  await fn();
  if (pageRef) await ensureCursorDom(pageRef);
  const spent = Date.now() - t0;
  const catchUp = Math.max(0, audioMs - spent);
  if (catchUp) await sleep(catchUp);
  if (pauseMs) await sleep(pauseMs);
  const overSec = Math.max(0, spent - audioMs) / 1000;
  if (overSec > 1.5) console.warn('SYNC_OVERRUN', id, overSec.toFixed(1) + 's');
  if (overSec > MAX_OVERRUN_SEC) throw new Error(`SILENCE_OVER segment ${id}: ${overSec.toFixed(1)}s`);
  return {
    id,
    padSilenceSec: overSec + pauseMs / 1000,
    audioSec: seg.duration,
    wallSec: (Math.max(audioMs, spent) + pauseMs) / 1000,
  };
}

function mux(videoPath, audioPath, outPath, trimStartSec = 0) {
  const ff = ffmpegBin();
  const vDur = Math.max(0.1, probeDuration(videoPath) - Math.max(0, trimStartSec));
  const aDur = probeDuration(audioPath);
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
    const file = path.join(OUT, `bao-cao-${seg.id}.mp3`);
    if (!fs.existsSync(file)) throw new Error('Thiếu ' + file);
    lines.push(`file '${file.replace(/\\/g, '/')}'`);
    const t = timings.find((x) => x.id === seg.id);
    const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
    if (pad > 0.05) {
      const sil = path.join(OUT, `_sil_bc_${seg.id}_${Math.round(pad * 1000)}.mp3`);
      execFileSync(
        ff,
        ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil],
        { stdio: 'pipe' },
      );
      lines.push(`file '${sil.replace(/\\/g, '/')}'`);
    }
  }
  const list = path.join(OUT, `bao-cao-pad-concat-${STAMP}.txt`);
  const narr = path.join(OUT, `bao-cao-padded-${STAMP}.mp3`);
  fs.writeFileSync(list, lines.join('\n'));
  execFileSync(ff, ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });
  return narr;
}

function main(page) {
  return page.locator('#main, .lpx-content, .content-body, main, .card').first();
}

async function openReportsMenu(page) {
  await ensureCursorDom(page);
  // Di chuột vào cột menu trái trước — người xem thấy đường đi
  await mouseMoveVisible(page, 88, 220, 22);
  await sleep(400);
  const link = page
    .locator('a.lpx-menu-item-link, .lpx-menu-item a, .lpx-nav a, aside a, .menu a')
    .filter({ hasText: /^Báo cáo$/i })
    .locator('visible=true')
    .first();
  if (await link.count()) {
    await holdPoint(page, link, 1100);
    await pointClick(page, link);
    await page.waitForURL(/\/admin\/Reports/i, { timeout: 25000 }).catch(() => {});
    await sleep(1100);
    await ensureCursorDom(page);
    if (/Reports/i.test(page.url())) return;
  }
  // Fallback: vẫn rê chuột menu rồi mới đổi URL (không nhảy tức thì)
  await mouseMoveVisible(page, 90, 300, 18);
  await sleep(500);
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
  await sleep(1100);
  await ensureCursorDom(page);
  await mouseMoveVisible(page, 420, 220, 16);
}

/** Syncfusion e-dropdownlist wrap quanh #id */
function sfWrap(page, selectId) {
  return page.locator('span.e-ddl').filter({ has: page.locator(`#${selectId}`) }).first();
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Mở SF dropdown → rê từng option (yên) → chọn đúng text */
async function sfOpenShowAndSelect(page, selectId, optionText, { showAll = false } = {}) {
  await ensureCursorDom(page);
  const wrap = sfWrap(page, selectId);
  if (!(await wrap.count())) {
    console.warn('SF wrap missing', selectId);
    return false;
  }
  await holdPoint(page, wrap, 700);
  await pointClick(page, wrap);
  await sleep(450);
  const popup = page.locator('.e-popup-open').last();
  await popup.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  if (showAll) {
    const items = popup.locator('.e-list-item');
    const n = Math.min(8, await items.count());
    for (let i = 0; i < n; i++) {
      await holdPoint(page, items.nth(i), 420); // rê chậm từng dòng, không giật
    }
  }
  const opt = popup
    .locator('.e-list-item')
    .filter({ hasText: new RegExp(`^\\s*${escapeRe(optionText)}\\s*$`, 'i') })
    .first();
  if (!(await opt.count())) {
    const loose = popup.locator('.e-list-item').filter({ hasText: new RegExp(escapeRe(optionText), 'i') }).first();
    if (await loose.count()) {
      await holdPoint(page, loose, 500);
      await pointClick(page, loose);
      await sleep(400);
      return true;
    }
    console.warn('SF option missing', selectId, optionText);
    await page.keyboard.press('Escape').catch(() => {});
    return false;
  }
  await holdPoint(page, opt, 550);
  await pointClick(page, opt);
  await sleep(400);
  return true;
}

/** Mở Trạng thái (#AssignmentStatus) — UI thật: Tất cả / Chưa đọc / Đã đọc */
async function openStatusShowAllThenChuaDoc(page) {
  const label = main(page).locator('label, .form-label').filter({ hasText: /^Trạng thái$/i }).first();
  if (await label.count()) await holdPoint(page, label, 600);
  return sfOpenShowAndSelect(page, 'AssignmentStatus', 'Chưa đọc', { showAll: true });
}

async function clickTab(page, name) {
  await ensureCursorDom(page);
  const re = new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  // Tabs Reports: a.cv-al-tabs__link (href /admin/Reports/Create | ?Mailbox=…)
  let tab = page.locator('a.cv-al-tabs__link').filter({ hasText: re }).first();
  if (!(await tab.count())) {
    tab = page.locator('.nav-tabs a, .nav-link, [role=tab], a').filter({ hasText: re }).locator('visible=true').first();
  }
  await holdPoint(page, tab, 600);
  await pointClick(page, tab);
  await sleep(1200);
  await ensureCursorDom(page);
}

/** Chọn SF dropdown theo label — map id đúng list vs form Create */
async function select2NearLabel(page, labelRe, optionText) {
  const scope = main(page);
  const label = scope.locator('label, .form-label').filter({ hasText: labelRe }).first();
  if (await label.count()) await holdPoint(page, label, 500);

  let selectId = null;
  if (/Trạng thái/i.test(String(labelRe))) selectId = 'AssignmentStatus';
  else if (/Mẫu báo cáo/i.test(String(labelRe))) {
    selectId = (await page.locator('#TemplateCode').count()) ? 'TemplateCode' : 'ReportType';
  } else if (/Đơn vị/i.test(String(labelRe))) {
    selectId = (await page.locator('#OwnerOrganizationUnitId').count())
      ? 'OwnerOrganizationUnitId'
      : 'OrganizationUnitId';
  } else if (/Cấp xử lý/i.test(String(labelRe))) selectId = 'HandlingLevels';
  else if (/Lĩnh vực/i.test(String(labelRe))) selectId = 'CategoryIds';

  if (!selectId || !(await page.locator(`#${selectId}`).count())) {
    console.warn('SF id missing for', String(labelRe), selectId);
    return false;
  }
  // Multi-select (Cấp xử lý / Lĩnh vực)
  if (selectId === 'HandlingLevels' || selectId === 'CategoryIds') {
    return sfMultiPick(page, selectId, optionText);
  }
  return sfOpenShowAndSelect(page, selectId, optionText, { showAll: false });
}

/** Syncfusion multi-select: mở → chọn 1 option rồi đóng */
async function sfMultiPick(page, selectId, optionText) {
  await ensureCursorDom(page);
  const wrap = page
    .locator('.e-multiselect, .e-multi-select-wrapper, span.e-ddl')
    .filter({ has: page.locator(`#${selectId}`) })
    .first();
  const fallback = page.locator(`#${selectId}`).locator('xpath=ancestor::*[contains(@class,"e-multiselect") or contains(@class,"e-input-group")][1]');
  const target = (await wrap.count()) ? wrap : fallback;
  if (!(await target.count())) {
    console.warn('SF multi missing', selectId);
    return false;
  }
  await holdPoint(page, target, 500);
  await pointClick(page, target);
  await sleep(400);
  const popup = page.locator('.e-popup-open').last();
  await popup.waitFor({ state: 'visible', timeout: 4000 }).catch(() => {});
  let opt = popup.locator('.e-list-item').filter({ hasText: new RegExp(escapeRe(optionText), 'i') }).first();
  if (!(await opt.count())) opt = popup.locator('.e-list-item').nth(1);
  if (await opt.count()) {
    await holdPoint(page, opt, 450);
    await pointClick(page, opt);
  }
  await sleep(300);
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(250);
  return true;
}

async function setPeriodLast30(page) {
  const to = new Date();
  const from = new Date(to.getTime() - 30 * 86400000);
  const fmt = (d) => {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };
  const f = fmt(from);
  const t = fmt(to);
  const label = page.locator('label, .form-label').filter({ hasText: /Khoảng thời gian|Từ ngày|thời gian/i }).first();
  if (await label.count()) await holdPoint(page, label, 500);
  const range = page.locator('#cvPeriodRange:visible, #cvReportPeriod:visible').first();
  if (await range.count()) {
    await holdPoint(page, range, 600);
    await pointClick(page, range);
    await sleep(350);
  }
  // Set qua Syncfusion DateRangePicker nếu có instance
  const ok = await page.evaluate(
    ({ f, t }) => {
      const el =
        document.querySelector('#cvPeriodRange') ||
        document.querySelector('#cvReportPeriod');
      if (!el) return false;
      const parse = (s) => {
        const [dd, mm, yyyy] = s.split('/').map(Number);
        return new Date(yyyy, mm - 1, dd);
      };
      const inst = el.ej2_instances && el.ej2_instances[0];
      if (inst && typeof inst.value !== 'undefined') {
        try {
          inst.value = [parse(f), parse(t)];
          if (typeof inst.dataBind === 'function') inst.dataBind();
          return true;
        } catch (_) {}
      }
      el.value = `${f} - ${t}`;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    },
    { f, t },
  );
  await sleep(500);
  // Đóng popup calendar nếu còn mở
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(300);
  if (!ok) console.warn('period set failed');
}

async function clickBtn(page, nameRe) {
  const scope = main(page);
  const btn = scope
    .getByRole('button', { name: nameRe })
    .or(scope.locator('a, button, .btn').filter({ hasText: nameRe }))
    .locator('visible=true')
    .first();
  if (await btn.count()) {
    await holdPoint(page, btn, 800);
    await pointClick(page, btn);
    return true;
  }
  const any = page.locator('a, button, .btn').filter({ hasText: nameRe }).locator('visible=true').first();
  if (await any.count()) {
    await holdPoint(page, any, 800);
    await pointClick(page, any);
    return true;
  }
  return false;
}

(async () => {
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, `_raw-bao-cao-${STAMP}`);
  fs.mkdirSync(videoDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, slowMo: 20, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
    recordVideo: { dir: videoDir, size: { width: 1920, height: 1080 } },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  pageRef = page;
  await enableCursor(page);
  const timings = [];
  let trimStart = 0;
  let fatal = null;
  const createdTitles = [TITLE_SYS, TITLE_UP];

  try {
    const tLogin = Date.now();
    await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
    await page.fill('input[name="LoginInput.Password"]', ADMIN_PASS);
    await page.click('button[type=submit]');
    await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => {});
    await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await mouseMoveVisible(page, 960, 480, 18);
    await sleep(700);
    trimStart = (Date.now() - tLogin) / 1000;

    // 01–02 intro
    timings.push(
      await sync('01', async () => {
        await page.mouse.move(980, 500, { steps: 20 });
        await sleep(1200);
      }),
    );
    timings.push(
      await sync('02', async () => {
        await page.mouse.move(1000, 520, { steps: 16 });
        await sleep(1400);
      }),
    );

    // 03–06 mở Báo cáo
    timings.push(
      await sync('03', async () => {
        await page.mouse.move(960, 480, { steps: 14 });
        await sleep(900);
      }),
    );
    timings.push(
      await sync('04', async () => {
        await openReportsMenu(page);
      }),
    );
    timings.push(
      await sync('05', async () => {
        const tab = page.locator('.nav-link, [role=tab]').filter({ hasText: /Báo cáo đến/i }).first();
        if (await tab.count()) await holdPoint(page, tab, 1800);
        else await sleep(1600);
      }),
    );
    timings.push(
      await sync('06', async () => {
        const grid = page.locator('table tbody, .e-gridcontent, .lpx-content').first();
        if (await grid.count()) await holdPoint(page, grid, 2000);
        else await sleep(1800);
      }),
    );

    // 07–12 bốn tab
    timings.push(
      await sync('07', async () => {
        const tabsBar = page.locator('.nav-tabs, [role=tablist]').first();
        if (await tabsBar.count()) await holdPoint(page, tabsBar, 2000);
        else await sleep(1800);
      }),
    );
    timings.push(
      await sync('08', async () => {
        await clickTab(page, 'Báo cáo đến');
        const row = page.locator('table tbody tr, .e-row').locator('visible=true').first();
        if (await row.count()) await holdPoint(page, row, 1200);
      }),
    );
    timings.push(
      await sync('09', async () => {
        await clickTab(page, 'Tự lập báo cáo');
        const form = page.locator('form, .card, .lpx-content').first();
        if (await form.count()) await holdPoint(page, form, 1000);
      }),
    );
    timings.push(
      await sync('10', async () => {
        await clickTab(page, 'Báo cáo đi');
        const grid = page.locator('table tbody, .e-gridcontent').first();
        if (await grid.count()) await holdPoint(page, grid, 900);
      }),
    );
    timings.push(
      await sync('11', async () => {
        await clickTab(page, 'Tra cứu báo cáo');
        const st = page.locator('table th, .e-headercell').filter({ hasText: /trạng thái/i }).first();
        if (await st.count()) await holdPoint(page, st, 1100);
        else {
          const grid = page.locator('table tbody').first();
          if (await grid.count()) await holdPoint(page, grid, 1100);
        }
      }),
    );
    timings.push(
      await sync('12', async () => {
        await clickTab(page, 'Báo cáo đến');
      }),
    );

    // 13–21 lọc thật
    timings.push(
      await sync('13', async () => {
        const locFilter = page.locator('label, .card-header, h5, h6, legend, .form-label').filter({ hasText: /Lọc/i }).first();
        if (await locFilter.count()) await holdPoint(page, locFilter, 2200);
        else {
          const btn = page.getByRole('button', { name: /^Lọc$/i }).first();
          if (await btn.count()) await holdPoint(page, btn, 2200);
        }
      }),
    );
    timings.push(
      await sync('14', async () => {
        await openStatusShowAllThenChuaDoc(page);
        await sleep(500);
      }),
    );
    timings.push(
      await sync('15', async () => {
        const lab = main(page).locator('label, .form-label').filter({ hasText: /Mẫu báo cáo/i }).first();
        if (await lab.count()) await holdPoint(page, lab, 500);
        await sfOpenShowAndSelect(page, 'ReportType', 'Tổng hợp', { showAll: true });
        await sleep(300);
      }),
    );
    timings.push(
      await sync('16', async () => {
        const lab = main(page).locator('label, .form-label').filter({ hasText: /Đơn vị lập/i }).first();
        if (await lab.count()) await holdPoint(page, lab, 500);
        // Chọn đơn vị thật trên UI (probe: HĐND tỉnh…)
        const ok = await sfOpenShowAndSelect(page, 'OrganizationUnitId', 'HĐND tỉnh', { showAll: false });
        if (!ok) await sfOpenShowAndSelect(page, 'OrganizationUnitId', 'Ban dân chủ', { showAll: false });
        await sleep(300);
      }),
    );
    timings.push(
      await sync('17', async () => {
        await setPeriodLast30(page);
      }),
    );
    timings.push(
      await sync('18', async () => {
        const kw = page.locator('input[placeholder*="từ khóa" i], input[name*=Keyword], #FilterText, #Keyword').first();
        if (await kw.count()) await holdPoint(page, kw, 2200);
        else await sleep(2000);
      }),
    );
    timings.push(
      await sync('19', async () => {
        await clickBtn(page, /^Lọc$/i);
        await sleep(1800);
      }),
    );
    timings.push(
      await sync('20', async () => {
        const rows = page.locator('table tbody tr, .e-row').locator('visible=true');
        const n = Math.min(4, await rows.count());
        if (n === 0) {
          const empty = page.getByText(/không có|không tìm thấy|0 kết quả/i).first();
          if (await empty.count()) await holdPoint(page, empty, 2500);
          else await sleep(2400);
        } else {
          for (let i = 0; i < n; i++) {
            await holdPoint(page, rows.nth(i), 900);
            const statusCell = rows.nth(i).locator('td').nth(2);
            if (await statusCell.count()) await holdPoint(page, statusCell, 600);
          }
        }
      }),
    );
    timings.push(
      await sync('21', async () => {
        await clickBtn(page, /Xóa bộ lọc/i);
        await sleep(1200);
      }),
    );

    // 22–26 chi tiết + tệp
    timings.push(
      await sync('22', async () => {
        const xem = page.locator('table tbody tr a, table tbody tr button, .btn').filter({ hasText: /^Xem$/i }).first();
        if (await xem.count()) {
          await holdPoint(page, xem, 800);
          await pointClick(page, xem);
        } else await clickBtn(page, /^Xem$/i);
        await sleep(1400);
        await ensureCursorDom(page);
      }),
    );
    timings.push(
      await sync('23', async () => {
        const title = page.locator('h1, h2, h3, .card-title, dt, .form-label').filter({ hasText: /tiêu đề|Chi tiết|mẫu|kỳ|trạng thái/i }).first();
        if (await title.count()) await holdPoint(page, title, 1600);
        const actions = page.locator('.btn-toolbar, .card-header .btn, .lpx-content .btn').first();
        if (await actions.count()) await holdPoint(page, actions, 1200);
        else await sleep(1000);
      }),
    );
    timings.push(
      await sync('24', async () => {
        const attach = page.getByText(/Tệp đính kèm/i).first();
        if (await attach.count()) {
          await attach.scrollIntoViewIfNeeded().catch(() => {});
          await holdPoint(page, attach, 2000);
        } else await sleep(1800);
      }),
    );
    timings.push(
      await sync('25', async () => {
        const dl = page.locator('a, button').filter({ hasText: /Tải xuống|Xem/i }).first();
        if (await dl.count()) await holdPoint(page, dl, 2400); // K-20: không tải thật
        else await sleep(2200);
      }),
    );
    timings.push(
      await sync('26', async () => {
        const attach = page.getByText(/Tệp đính kèm/i).first();
        if (await attach.count()) await holdPoint(page, attach, 2200);
        else await sleep(2000);
      }),
    );

    // 27–37 lập sinh hệ thống
    timings.push(
      await sync('27', async () => {
        await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
        await sleep(800);
        await ensureCursorDom(page);
        const menu = page.locator('a').filter({ hasText: /^Báo cáo$/i }).first();
        if (await menu.count()) await holdPoint(page, menu, 900);
        await sleep(600);
      }),
    );
    timings.push(
      await sync('28', async () => {
        await clickTab(page, 'Tự lập báo cáo');
        const mode = page.getByText(/Sinh từ hệ thống/i).first();
        if (await mode.count()) {
          await holdPoint(page, mode, 900);
          await pointClick(page, mode);
        }
        await sleep(500);
      }),
    );
    timings.push(
      await sync('29', async () => {
        const title = page.locator('#Title, input[name="Title"]').first();
        await typeInto(page, title, TITLE_SYS, 70);
      }),
    );
    timings.push(
      await sync('30', async () => {
        await select2NearLabel(page, /Đơn vị báo cáo/i, 'Ban dân chủ');
        await sleep(300);
      }),
    );
    timings.push(
      await sync('31', async () => {
        await select2NearLabel(page, /Mẫu báo cáo/i, 'Tổng hợp');
        await sleep(300);
      }),
    );
    timings.push(
      await sync('32', async () => {
        await setPeriodLast30(page);
      }),
    );
    timings.push(
      await sync('33', async () => {
        await select2NearLabel(page, /Cấp xử lý/i, 'Tỉnh');
        await sleep(300);
      }),
    );
    timings.push(
      await sync('34', async () => {
        await select2NearLabel(page, /Lĩnh vực/i, 'Chưa phân loại');
        await sleep(300);
      }),
    );
    timings.push(
      await sync('35', async () => {
        await clickBtn(page, /Tạo dự thảo từ dữ liệu hồ sơ/i);
        await sleep(4200);
      }),
    );
    timings.push(
      await sync('36', async () => {
        const preview = page.getByText(/xem trước|hồ sơ đưa vào|nội dung/i).first();
        if (await preview.count()) await holdPoint(page, preview, 1600);
        const phu = page.getByRole('button', { name: /phụ lục/i }).or(page.getByText(/phụ lục chi tiết/i)).first();
        if (await phu.count()) {
          await holdPoint(page, phu, 800);
          await pointClick(page, phu);
          await sleep(1400);
          await page.keyboard.press('Escape');
          await sleep(500);
        } else await sleep(1200);
      }),
    );
    timings.push(
      await sync('37', async () => {
        const done = page.getByRole('button', { name: /^Hoàn tất$/i }).first();
        if (await done.count() && (await done.isEnabled().catch(() => true))) {
          await holdPoint(page, done, 900);
          await pointClick(page, done);
        } else await clickBtn(page, /Lưu nháp/i);
        await sleep(2200);
        await ensureCursorDom(page);
      }),
    );

    // 38–41 upload
    timings.push(
      await sync('38', async () => {
        await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
        await sleep(700);
        await ensureCursorDom(page);
        await clickTab(page, 'Tự lập báo cáo');
        const up = page.getByText(/Upload báo cáo từ thiết bị/i).first();
        if (await up.count()) {
          await holdPoint(page, up, 1000);
          await pointClick(page, up);
        }
        await sleep(900);
      }),
    );
    timings.push(
      await sync('39', async () => {
        const zone = page.getByText(/kéo|thả|chọn tệp|upload|đính kèm/i).first();
        if (await zone.count()) await holdPoint(page, zone, 900);
        const title = page.locator('#Title, input[name="Title"]').first();
        await typeInto(page, title, TITLE_UP, 65);
      }),
    );
    timings.push(
      await sync('40', async () => {
        await select2NearLabel(page, /Đơn vị/i, 'tỉnh');
        await setPeriodLast30(page);
        const fileInput = page.locator('input[type=file]').first();
        if ((await fileInput.count()) && fs.existsSync(SAMPLE_PDF)) {
          const zone = page.getByText(/kéo|thả|chọn tệp|upload|đính kèm/i).first();
          if (await zone.count()) await holdPoint(page, zone, 800);
          await fileInput.setInputFiles(SAMPLE_PDF);
          await sleep(1200);
          const fileName = page.getByText(/\.pdf|\.docx|\.xlsx/i).first();
          if (await fileName.count()) await holdPoint(page, fileName, 900);
        }
      }),
    );
    timings.push(
      await sync('41', async () => {
        const fileName = page.getByText(/\.pdf|\.docx|\.xlsx/i).first();
        if (await fileName.count()) await holdPoint(page, fileName, 1200);
        await clickBtn(page, /^Hoàn tất$/i);
        await sleep(2200);
        await ensureCursorDom(page);
      }),
    );

    // 42–44 gửi
    timings.push(
      await sync('42', async () => {
        if (!/\/admin\/Reports\//i.test(page.url())) {
          await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
          await clickTab(page, 'Tra cứu báo cáo');
          const kw = page.locator('input[placeholder*="từ khóa" i], input[name*=Keyword], #Filter, #Title').first();
          if (await kw.count()) {
            await typeInto(page, kw, 'HDSD Bao cao', 50);
            await clickBtn(page, /^Lọc$/i);
            await sleep(1200);
          }
          const xem = page.locator('tr').filter({ hasText: /HDSD Bao cao/i }).locator('a, button').filter({ hasText: /^Xem$/i }).first();
          if (await xem.count()) await pointClick(page, xem);
          else await clickBtn(page, /^Xem$/i);
          await sleep(1400);
          await ensureCursorDom(page);
        }
        const send = page.getByRole('button', { name: /Gửi báo cáo/i }).first();
        if (await send.count()) {
          await holdPoint(page, send, 900);
          await pointClick(page, send);
          await sleep(1000);
        } else {
          console.warn('Không thấy Gửi báo cáo');
          await sleep(1500);
        }
      }),
    );
    timings.push(
      await sync('43', async () => {
        const recvLab = page.locator('label, .form-label, .modal label').filter({ hasText: /Đơn vị nhận|Người nhận/i }).first();
        if (await recvLab.count()) {
          await holdPoint(page, recvLab, 800);
          await pointClick(page, recvLab);
          await sleep(400);
        }
        const opt = page
          .locator('.select2-results__option, [role=option], .dropdown-item, .form-check-label')
          .filter({ hasText: /HĐND|UBND|tỉnh|Ban/i })
          .first();
        if (await opt.count()) {
          await holdPoint(page, opt, 700);
          await pointClick(page, opt);
        } else {
          await page.keyboard.press('ArrowDown');
          await sleep(200);
          await page.keyboard.press('Enter');
        }
        await sleep(500);
        await page.mouse.move(700, 200, { steps: 12 });
        await page.mouse.click(700, 200);
        await sleep(500);
        const gui = page.getByRole('button', { name: /^(Gửi báo cáo|Gửi)$/i }).last();
        if (await gui.count()) {
          await holdPoint(page, gui, 700);
          await pointClick(page, gui);
        }
        await sleep(700);
        const ok = page.getByRole('button', { name: /Đồng ý|OK|Xác nhận/i }).last();
        if (await ok.count()) {
          await holdPoint(page, ok, 700);
          await pointClick(page, ok);
        }
        await sleep(1600);
      }),
    );
    timings.push(
      await sync('44', async () => {
        await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
        await clickTab(page, 'Báo cáo đi');
        await sleep(900);
        const row = page.locator('tr').filter({ hasText: /HDSD Bao cao/i }).first();
        if (await row.count()) await holdPoint(page, row, 2000);
        else {
          const grid = page.locator('table tbody').first();
          if (await grid.count()) await holdPoint(page, grid, 1800);
        }
      }),
    );

    // 45–46 outro
    timings.push(
      await sync('45', async () => {
        const tabsBar = page.locator('.nav-tabs, [role=tablist]').first();
        if (await tabsBar.count()) await holdPoint(page, tabsBar, 2200);
        await page.mouse.move(960, 500, { steps: 16 });
        await sleep(800);
      }),
    );
    timings.push(
      await sync('46', async () => {
        await page.mouse.move(980, 520, { steps: 14 });
        await sleep(2800);
      }),
    );

    await sleep(1500);
  } catch (e) {
    fatal = e;
    console.error('FATAL', e);
    await page.screenshot({ path: path.join(OUT, `_bao-cao-error-${STAMP}.png`), fullPage: true }).catch(() => {});
  }

  const pageVideo = page.video();
  await context.close();
  await browser.close();
  if (fatal) {
    console.error('Record failed:', String(fatal.message || fatal).slice(0, 400));
    process.exit(1);
  }

  const webm = await pageVideo.path();
  const narr = buildPaddedNarration(timings);
  const outMp4 = path.join(OUT, 'Huong-dan-bao-cao-v1.mp4');
  const arch = path.join(OUT, 'archive');
  fs.mkdirSync(arch, { recursive: true });
  if (fs.existsSync(outMp4)) fs.renameSync(outMp4, path.join(arch, `Huong-dan-bao-cao-v1-before-${STAMP}.mp4`));
  mux(webm, narr, outMp4, Math.max(0, trimStart - 0.15));

  let tCursor = 0;
  const cues = timings.map((t) => {
    const seg = byId[t.id];
    const start = tCursor;
    const wall = Number(t.wallSec) || 0;
    tCursor += wall;
    return {
      id: t.id,
      startSec: +start.toFixed(2),
      durationSec: +wall.toFixed(2),
      endSec: +tCursor.toFixed(2),
      padSilenceSec: t.padSilenceSec,
      text: seg?.text || '',
    };
  });
  fs.writeFileSync(path.join(OUT, 'bao-cao-cue-sheet.json'), JSON.stringify(cues, null, 2));

  const statusPath = path.join(OUT, 'bao-cao.status.json');
  const st = fs.existsSync(statusPath) ? JSON.parse(fs.readFileSync(statusPath, 'utf8')) : {};
  st.clipId = 'bao-cao';
  st.tts = 'done';
  st.record = 'done';
  st.qa = 'pending';
  st.outputFile = 'Huong-dan-bao-cao-v1.mp4';
  st.updatedAt = new Date().toISOString();
  st.notes =
    'Take chỉnh chu: 46 nhịp · speed 0.9 · chuột hold+nháy khớp lời · lọc thật chậm. Demo: ' +
    createdTitles.join(' · ');
  st.silentOver3 = timings.filter((t) => (t.padSilenceSec || 0) > 2.9).map((t) => t.id);
  fs.writeFileSync(statusPath, JSON.stringify(st, null, 2));
  console.log('DONE', outMp4, 'MB', (fs.statSync(outMp4).size / 1e6).toFixed(1), 'duration~', tCursor.toFixed(0) + 's');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
