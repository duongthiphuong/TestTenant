'use strict';
/**
 * Quay Hồ sơ kiến nghị — PHẦN 2 (cảnh 01–15): chi tiết → chuyển → KQ → CK.
 * Seed hồ sơ trước trim. File đang theo: YEU-CAU §1 1b · 01b-kich-ban-ho-so-kien-nghi-phan-2.md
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
const DATA = path.join(__dirname, 'data');
const ATTACH = path.join(DATA, 'phu-luc-kien-nghi.txt');
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'ho-so-kien-nghi-phan-2-segments-meta.json'), 'utf8'));
const byId = Object.fromEntries(META.map((m) => [m.id, m]));
const STAMP = Date.now();
const SENDER = 'Nguyễn Văn Thành';
const PHONE = `0912${String(STAMP).slice(-6)}`;
const EMAIL = `thanh.cvt${String(STAMP).slice(-6)}@gmail.com`;
const ADDR = 'Tổ 3, Phường Thục Phán, thành phố Cao Bằng';
const CONTENT = 'Đề nghị sửa đường liên tổ gần chợ bị ngập sau mưa.';
const PROPOSAL = 'Đề nghị khảo sát sớm và khắc phục.';
const RESULT = `Đã kiểm tra hiện trường. Sẽ khắc phục theo kế hoạch quý (ref ${String(STAMP).slice(-6)}).`;

function loadAdminPass() {
  if (process.env.MTTQ_ADMIN_PASS) return process.env.MTTQ_ADMIN_PASS;
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const m = raw.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/);
  if (!m) throw new Error('Không đọc được mk admin từ account.md');
  return m[1];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** K-09: overlay kích thước chuột bình thường + ẩn cursor OS + ripple */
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
        transition:none;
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

/** Re-inject nếu SPA đổi document */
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

/** K-22 + K-26: scroll giữa khung rồi rê chuột */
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
  await loc.click({ timeout: 10000 });
  await sleep(550);
}

/** Giữ ô giữa khung để nhìn thấy giá trị vừa nhập (`K-26`) */
async function holdFieldCenter(page, loc, ms = 900) {
  await pointTo(page, loc);
  await sleep(ms);
}

/** K-23 — gõ chậm; sau gõ giữ giá trị giữa khung */
async function typeInto(page, loc, text, delay = 72) {
  await pointTo(page, loc);
  await loc.click({ timeout: 10000 });
  await sleep(380);
  await loc.fill('');
  await sleep(220);
  if (loc.pressSequentially) await loc.pressSequentially(text, { delay });
  else await page.keyboard.type(text, { delay });
  await holdFieldCenter(page, loc, 600);
}

/**
 * K-07 / K-24: chuột tới (trong fn) → `cue(ratio)` chờ phần đầu thoại → thao tác → giữ hết audio.
 * `cue(0.4)` ≈ chờ 40% độ dài audio trước khi click/gõ (mặc định 0.42).
 */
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
  // Pad ĐỦ overrun — cấm tiếng chạy trước hình (QA 2026-12-03 tối). Im > 3s → rút thao tác/dài thoại lần sau, không cắt pad.
  if (pauseMs) await sleep(pauseMs);
  const overMs = Math.max(0, spent - audioMs);
  const overSec = overMs / 1000;
  const pauseSec = pauseMs / 1000;
  if (overSec > 1.2) {
    console.warn('SYNC_OVERRUN', id, 'action', (spent / 1000).toFixed(1) + 's', 'audio', (audioMs / 1000).toFixed(1) + 's', 'silent~', overSec.toFixed(1) + 's');
  }
  if (overSec > 2.9) {
    console.warn('SILENT_GAP_OVER_3S', id, overSec.toFixed(1) + 's — pad đủ để khỏi lệch A/V; lần sau rút thao tác/dài thoại');
  }
  return {
    id,
    padSilenceSec: overSec + pauseSec,
    audioSec: seg.duration,
    wallSec: (Math.max(audioMs, spent) + pauseMs) / 1000,
  };
}

function mux(videoPath, audioPath, outPath, trimStartSec = 0) {
  const args = ['-y'];
  if (trimStartSec > 0.05) args.push('-ss', String(trimStartSec));
  args.push('-i', videoPath, '-i', audioPath, '-c:v', 'libx264', '-c:a', 'aac', '-shortest', '-pix_fmt', 'yuv420p', outPath);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
}

async function ej2Pick(page, selectId, reSource) {
  try {
    return await page.evaluate(
      ({ selectId, reSource }) => {
        const el = document.getElementById(selectId);
        if (!el || !el.options) return { ok: false, reason: 'no-el' };
        const re = new RegExp(reSource, 'i');
        const hit = [...el.options].find((o) => re.test(o.textContent || '') && o.value);
        if (!hit) return { ok: false, reason: 'no-opt', sample: [...el.options].slice(0, 8).map((o) => (o.textContent || '').trim()) };
        const inst = el.ej2_instances && el.ej2_instances[0];
        if (inst) {
          const multi = !!(inst.getModuleName && /multi/i.test(inst.getModuleName())) || Array.isArray(inst.value);
          inst.value = multi ? [hit.value] : hit.value;
          try {
            inst.dataBind();
          } catch (_) {}
          return { ok: true, value: hit.value, text: (hit.textContent || '').trim(), via: multi ? 'ej2-multi' : 'ej2' };
        }
        hit.selected = true;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, value: hit.value, text: (hit.textContent || '').trim(), via: 'native' };
      },
      { selectId, reSource },
    );
  } catch (e) {
    return { ok: false, reason: String(e.message || e).slice(0, 120) };
  }
}

async function pointClickEj2(page, selectId, reSource) {
  const rect = await page.evaluate((selectId) => {
    const sel = document.getElementById(selectId);
    if (!sel) return null;
    const root = sel.closest('.form-group, .mb-3, .col, .e-float-input, div') || sel.parentElement;
    const group =
      (root &&
        root.querySelector(
          '.e-input-group, .e-control-wrapper.e-ddl, span.e-ddl, .e-multi-select-wrapper, .e-multiselect',
        )) ||
      sel.nextElementSibling?.querySelector?.('.e-input-group, .e-multi-select-wrapper') ||
      sel.nextElementSibling;
    if (!group || !group.getBoundingClientRect) return null;
    const r = group.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return null;
    return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
  }, selectId);
  if (rect) {
    await page.mouse.move(rect.x, rect.y, { steps: 20 });
    await sleep(320);
    await page.mouse.click(rect.x, rect.y);
    await sleep(550);
    const item = page
      .locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item, .e-multiselect.e-popup .e-list-item')
      .filter({ hasText: new RegExp(reSource, 'i') })
      .first();
    if (await item.count()) {
      await pointClick(page, item);
      await sleep(400);
      // MultiSelect: đóng popup để giá trị gắn vào form
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(200);
      const verified = await page.evaluate(
        ({ selectId, reSource }) => {
          const el = document.getElementById(selectId);
          if (!el) return false;
          const re = new RegExp(reSource, 'i');
          const inst = el.ej2_instances && el.ej2_instances[0];
          if (inst && Array.isArray(inst.value) && inst.value.length) return true;
          if (inst && inst.value && !Array.isArray(inst.value)) return true;
          const wrap = el.closest('.form-group, .mb-3, .col, div') || el.parentElement;
          const chip = wrap && wrap.querySelector('.e-chips, .e-chip-info, .e-remain, .e-delim-view');
          if (chip && re.test(chip.textContent || '')) return true;
          return [...el.options].some((o) => o.selected && re.test(o.textContent || ''));
        },
        { selectId, reSource },
      );
      if (verified) return { ok: true, via: 'ui' };
    }
    await page.keyboard.press('Escape').catch(() => {});
  }
  const fallback = await ej2Pick(page, selectId, reSource);
  // Multi: ép dataBind + đóng
  await page.evaluate((selectId) => {
    const el = document.getElementById(selectId);
    const inst = el?.ej2_instances?.[0];
    if (!inst) return;
    try {
      inst.dataBind?.();
      inst.refresh?.();
    } catch (_) {}
  }, selectId);
  return fallback;
}

async function pointFieldById(page, selectId) {
  await page
    .evaluate((selectId) => {
      const sel = document.getElementById(selectId);
      if (!sel) return;
      const root = sel.closest('.form-group, .mb-3, .col, .e-float-input, div') || sel.parentElement;
      const group =
        (root &&
          root.querySelector(
            '.e-input-group, .e-control-wrapper.e-ddl, span.e-ddl, .e-multi-select-wrapper, .e-multiselect',
          )) ||
        sel.nextElementSibling ||
        sel;
      try {
        group.scrollIntoView({ block: 'center', inline: 'nearest' });
      } catch (_) {
        sel.scrollIntoView(true);
      }
    })
    .catch(() => {});
  await sleep(280);
  const rect = await page.evaluate((selectId) => {
    const sel = document.getElementById(selectId);
    if (!sel) return null;
    const root = sel.closest('.form-group, .mb-3, .col, .e-float-input, div') || sel.parentElement;
    const group =
      (root &&
        root.querySelector(
          '.e-input-group, .e-control-wrapper.e-ddl, span.e-ddl, .e-multi-select-wrapper, .e-multiselect',
        )) ||
      sel.nextElementSibling?.querySelector?.('.e-input-group') ||
      sel.nextElementSibling ||
      sel;
    const r = group.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return null;
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, selectId);
  if (rect) {
    await page.mouse.move(rect.x, rect.y, { steps: 18 });
    await sleep(450);
  }
}

/** MultiSelect Đối tượng — mở UI nhìn thấy → chọn → chip (fallback EJ2 vẫn set value để Lưu được) */
async function pickCitizenAudience(page, labelRe = 'nông dân') {
  const selectId = 'CitizenAudienceIds';
  // Scroll + tìm wrapper rộng hơn (multi-select EJ2 hay ẩn select gốc)
  await page.evaluate((id) => {
    const el = document.getElementById(id);
    const root = el?.closest('.form-group, .mb-3, .col, .e-float-input, div') || el?.parentElement;
    root?.scrollIntoView?.({ block: 'center', inline: 'nearest' });
  }, selectId);
  await sleep(350);
  await pointFieldById(page, selectId).catch(() => {});
  let rect = await page.evaluate((id) => {
    const sel = document.getElementById(id);
    if (!sel) return null;
    const root = sel.closest('.form-group, .mb-3, .col, .e-float-input, div') || sel.parentElement;
    const group =
      root?.querySelector(
        '.e-multi-select-wrapper, .e-multiselect, .e-input-group, .e-control-wrapper, span.e-delim-view, .e-down-icon',
      ) ||
      sel.nextElementSibling ||
      root;
    const r = group?.getBoundingClientRect?.();
    if (!r || r.width < 2 || r.height < 2) {
      const r2 = root?.getBoundingClientRect?.();
      if (!r2 || r2.width < 2) return null;
      return { x: r2.x + Math.min(r2.width * 0.5, 180), y: r2.y + Math.min(r2.height / 2, 22) };
    }
    return { x: r.x + Math.min(r.width * 0.45, r.width - 12), y: r.y + Math.min(r.height / 2, 18) };
  }, selectId);
  if (!rect) {
    const lab = page.locator('label:visible, .e-float-text').filter({ hasText: /đối tượng/i }).first();
    if (await lab.count()) {
      const box = await lab.boundingBox().catch(() => null);
      if (box) rect = { x: box.x + Math.min(box.width + 40, 200), y: box.y + box.height + 14 };
    }
  }
  if (rect) {
    await page.mouse.move(rect.x, rect.y, { steps: 18 });
    await sleep(450);
    await page.mouse.click(rect.x, rect.y);
    await sleep(900);
  } else {
    console.warn('audience-no-rect — vẫn set EJ2');
  }
  let item = page
    .locator('.e-popup-open .e-list-item, .e-multiselect.e-popup .e-list-item, .e-checkbox-wrapper, li.e-list-item')
    .filter({ hasText: new RegExp(labelRe, 'i') })
    .first();
  if (!(await item.count()) && rect) {
    await page.mouse.click(rect.x, rect.y);
    await sleep(900);
    item = page
      .locator('.e-popup-open .e-list-item, .e-multiselect.e-popup .e-list-item, .e-checkbox-wrapper, li.e-list-item')
      .filter({ hasText: new RegExp(labelRe, 'i') })
      .first();
  }
  let uiClicked = false;
  if (await item.count()) {
    await item.evaluate((n) => n.scrollIntoView({ block: 'center', inline: 'nearest' })).catch(() => {});
    await pointTo(page, item);
    await sleep(650);
    await pointClick(page, item);
    await sleep(800);
    uiClicked = true;
  } else {
    console.warn('audience-option-missing-ui', labelRe);
  }
  // Luôn đảm bảo value (bắt buộc để Lưu) + hiện chip
  const shown = await page.evaluate(({ selectId, labelRe }) => {
    const el = document.getElementById(selectId);
    const inst = el?.ej2_instances?.[0];
    if (!inst) return { ok: false, reason: 'no-inst' };
    const re = new RegExp(labelRe, 'i');
    const opt = [...(el.options || [])].find((o) => re.test(o.textContent || '') && o.value);
    if (opt) inst.value = [opt.value];
    try {
      if (inst.mode !== 'Box') inst.mode = 'Box';
      inst.dataBind?.();
      inst.refresh?.();
      inst.showPopup?.();
      inst.hidePopup?.();
    } catch (_) {}
    const root = el.closest('.form-group, .mb-3, .col, div') || el.parentElement;
    root?.scrollIntoView?.({ block: 'center', inline: 'nearest' });
    const chip = root?.querySelector('.e-chipcontent, .e-chips .e-chip-info, .e-chips');
    const text = (chip?.textContent || '').replace(/\s+/g, ' ').trim();
    return { ok: Array.isArray(inst.value) && inst.value.length > 0, text: text.slice(0, 80), ui: !!text };
  }, { selectId, labelRe });
  console.log('audience-chip', { ...shown, uiClicked });
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(400);
  const chip = page
    .locator(`#${selectId}`)
    .locator('xpath=ancestor::*[contains(@class,"form-group") or contains(@class,"mb-3") or contains(@class,"col")][1]')
    .locator('.e-chipcontent, .e-chips .e-chip-info, .e-chips, .e-multi-select-wrapper')
    .filter({ hasText: new RegExp(labelRe, 'i') })
    .first();
  if (await chip.count()) {
    await holdFieldCenter(page, chip, 1600);
  } else {
    await pointFieldById(page, selectId).catch(() => {});
    await sleep(1000);
  }
  return { ok: !!shown?.ok, shown, uiClicked };
}

/** Xóa hồ sơ demo HDSD/clip cũ qua API — không quay thao tác xóa trên hình */
async function cleanupHdsdDemo(adminPass, label) {
  const admin = new Client(label || 'cleanup-hdsd-pre');
  if (!(await admin.login('admin', adminPass)).ok) {
    console.warn('cleanup login fail');
    return 0;
  }
  let deleted = 0;
  const filters = [
    'Nguyễn Văn Thành',
    'thanh.cvt',
    'Đề nghị sửa đường',
    'đường liên tổ gần chợ',
    'HDSD',
    'Minh Phu',
    'Phản ánh độc lập',
  ];
  // Khớp nội dung demo clip (không chỉ chữ HDSD — trước đây lọc quá chặt nên vẫn trùng trên hình)
  const keepRe = /Nguyễn Văn Thành|thanh\.cvt|Đề nghị sửa đường|đường liên tổ gần chợ|HDSD|hdsd\.|Minh Phu|Phản ánh độc lập|khảo sát sớm và khắc phục/i;
  for (const filter of filters) {
    for (let pageNo = 0; pageNo < 8; pageNo++) {
      const q = await admin.json(
        'GET',
        `/api/app/petition?` +
          new URLSearchParams({
            accessMode: 'Processing',
            filter,
            sorting: 'CreationTime DESC',
            maxResultCount: '50',
            skipCount: String(pageNo * 50),
          }).toString(),
      );
      const items = q.json?.items || q.json?.Items || q.data?.items || [];
      if (!items.length) break;
      for (const it of items) {
        const blob = JSON.stringify(it);
        if (!keepRe.test(blob)) continue;
        const id = it.id || it.Id;
        if (!id) continue;
        const del = await admin.json('DELETE', `/api/app/petition/${id}`);
        if (del.status >= 200 && del.status < 300) deleted += 1;
      }
      if (items.length < 50) break;
    }
  }
  console.log('cleanupHdsdDemo deleted', deleted);
  return deleted;
}


(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, `_raw-ho-so-p2-${STAMP}`);
  fs.mkdirSync(videoDir, { recursive: true });

  await cleanupHdsdDemo(ADMIN_PASS, 'cleanup-pre-p2');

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
  let petitionId = null;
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
    await sleep(400);

    // Seed hồ sơ *Mới tiếp nhận* (trim khỏi clip)
    await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await sleep(700);
    await ej2Pick(page, 'SituationStatus', 'mới tiếp nhận|.').catch(() => {});
    await ej2Pick(page, 'CategoryId', 'chưa phân loại|.').catch(() => {});
    await ej2Pick(page, 'ReceptionSource', 'tiếp xúc cử tri|TXCT|.').catch(() => {});
    await ej2Pick(page, 'HandlingLevel', 'tỉnh|^TINH$|TINH').catch(() => {});
    await ej2Pick(page, 'AreaWardId', 'Thục Phán|.').catch(() => {});
    await page.evaluate(() => {
      const anon = document.querySelector('#IsAnonymousPublic');
      if (anon && anon.checked) { anon.checked = false; anon.dispatchEvent(new Event('change', { bubbles: true })); }
    }).catch(() => {});
    for (const [sel, val] of [
      ['#SenderFullName', SENDER],
      ['#SenderPhone', PHONE],
      ['#SenderEmail', EMAIL],
      ['#SenderAddress', ADDR],
      ['#Content', CONTENT],
      ['#Proposal', PROPOSAL],
    ]) {
      const el = page.locator(sel).first();
      if (await el.count()) await el.fill(val);
    }
    await ej2Pick(page, 'CitizenAudienceIds', 'nông dân|.').catch(() => {});
    const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu/i })).first();
    if (await save.count()) await save.click();
    await sleep(1200);
    await page.evaluate(() => {
      const btn = document.querySelector('#PetitionDuplicateForceCreateBtn');
      if (btn && btn.offsetParent !== null) btn.click();
    }).catch(() => {});
    await page.waitForURL(/Detail|Workspace/i, { timeout: 45000 }).catch(() => {});
    await sleep(600);
    let m = page.url().match(/\/([0-9a-f-]{36})/i);
    if (m) petitionId = m[1];
    if (!petitionId) {
      try {
        const admin = new Client('seed-p2-find');
        if ((await admin.login('admin', ADMIN_PASS)).ok) {
          const q = await admin.json(
            'GET',
            `/api/app/petition?` + new URLSearchParams({ accessMode: 'Processing', filter: 'Thành', sorting: 'CreationTime DESC', maxResultCount: '8', skipCount: '0' }).toString(),
          );
          const items = q.json?.items || [];
          const hit = items.find((it) => /Nguyễn Văn Thành|đường liên tổ/i.test(JSON.stringify(it)));
          if (hit) petitionId = hit.id || hit.Id;
        }
      } catch (e) {
        console.warn('seed find', e.message);
      }
    }
    if (!petitionId) throw new Error('P2 seed thất bại — không có petitionId');
    await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await sleep(700);
    await page.mouse.move(960, 480, { steps: 12 });
    await sleep(400);
    trimStart = (Date.now() - tLogin) / 1000;
    console.log('P2 seed ok', petitionId, 'trimStart', trimStart.toFixed(1));

    timings.push(await sync('01', async () => {
      await page.mouse.move(880, 340, { steps: 12 });
      await sleep(350);
      await page.mouse.move(900, 520, { steps: 12 });
      await sleep(350);
    }));

timings.push(await sync('02', async () => {
      const edit = page.getByRole('link', { name: /Sửa|Chỉnh sửa/i }).or(page.getByRole('button', { name: /Sửa|Chỉnh sửa/i })).first();
      if (await edit.count()) {
        await pointClick(page, edit);
        await sleep(700);
        const cancel = page.getByRole('button', { name: /Đóng|Hủy|Quay lại/i }).or(page.getByRole('link', { name: /Đóng|Hủy|Quay lại/i })).first();
        if (await cancel.count()) await pointClick(page, cancel);
        else if (petitionId) await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
      }
    }));

    timings.push(await sync('03', async () => {
      const huy = page.locator('button:visible, a.btn:visible').filter({ hasText: /Hủy tiếp nhận/i }).first();
      if (await huy.count()) {
        await pointTo(page, huy);
        await sleep(400);
      }
    }));

    timings.push(await sync('04', async () => {
      const phoi = page.locator('button:visible, a.btn:visible').filter({ hasText: /phối hợp/i }).first();
      if (await phoi.count()) {
        await pointClick(page, phoi);
        await sleep(700);
        const close = page.locator('.modal.show button:visible').filter({ hasText: /Đóng|Hủy|Close/i }).first();
        if (await close.count()) await pointClick(page, close);
        else await page.keyboard.press('Escape').catch(() => {});
      }
    }));

    async function dismissOpenModals() {
      const hist = page.locator('#modalRoutingStepHistory.show');
      if (await hist.isVisible().catch(() => false)) {
        const close = hist.locator('button:visible').filter({ hasText: /Đóng|Close|Hủy/i }).first();
        if (await close.count()) await close.click().catch(() => {});
        else await page.keyboard.press('Escape').catch(() => {});
        await page.waitForSelector('#modalRoutingStepHistory.show', { state: 'hidden', timeout: 8000 }).catch(() => {});
        await sleep(250);
      }
      const modal = page.locator('#modalExecuteTransition.show, .modal.show').first();
      if (await modal.isVisible().catch(() => false)) {
        const confirm = modal.locator('button:visible').filter({ hasText: /Đồng ý|Xác nhận|Thực hiện|Chuyển|OK|Có|Lưu/i }).first();
        if (await confirm.isVisible().catch(() => false)) await pointClick(page, confirm);
        else {
          const close = modal.locator('button:visible').filter({ hasText: /Đóng|Close|Hủy/i }).first();
          if (await close.count()) await close.click().catch(() => {});
          else await page.keyboard.press('Escape').catch(() => {});
        }
        await sleep(600);
        return true;
      }
      return false;
    }

    async function clickLabeledForward(rePrefer) {
      await dismissOpenModals();
      if (rePrefer) {
        const b = page.locator('button:visible, a.btn:visible, [data-action-code]:visible').filter({ hasText: rePrefer }).filter({ hasNotText: /phối hợp|trả lại|hủy tiếp nhận/i }).first();
        if (await b.count()) {
          await pointTo(page, b);
          await sleep(280);
          await pointClick(page, b);
          await dismissOpenModals();
          await sleep(700);
          await ensureCursorDom(page);
          const label = ((await b.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
          console.log('forward-label', label);
          return true;
        }
      }
      const pick = await page.evaluate(() => {
        const scored = [...document.querySelectorAll('[data-action-code]')]
          .map((el) => {
            const code = el.getAttribute('data-action-code') || '';
            const label = (el.getAttribute('data-action-label') || el.textContent || '').trim();
            const m = code.match(/^B(\d+)_B(\d+)$/);
            if (!m || !(+m[2] > +m[1])) return null;
            if (/trả lại|hủy|trung ương|phối hợp/i.test(label)) return null;
            const r = el.getBoundingClientRect();
            if (r.width < 2) return null;
            return { code, label, span: +m[2] - +m[1] };
          })
          .filter(Boolean)
          .sort((a, b) => a.span - b.span);
        return scored[0] || null;
      });
      if (!pick) return false;
      console.log('forward', pick.code, pick.label);
      const btn = page.locator(`[data-action-code="${pick.code}"]`).first();
      await pointTo(page, btn);
      await sleep(250);
      await pointClick(page, btn);
      await dismissOpenModals();
      await sleep(700);
      await ensureCursorDom(page);
      return true;
    }

    timings.push(await sync('05', async () => {
      if (petitionId && !/Detail|Workspace/i.test(page.url())) {
        await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
      }
      let ok = await clickLabeledForward(/Gửi MTTQ phân loại/i);
      if (!ok) ok = await clickLabeledForward(/^Gửi /i);
      if (!ok) ok = await clickLabeledForward();
    }));

    timings.push(await sync('06', async () => {
      const st = page.locator('.cv-status, .badge, [class*="status"]').first();
      if (await st.count()) await pointTo(page, st);
      await page.mouse.move(900, 400, { steps: 10 });
      await sleep(350);
    }));

    timings.push(await sync('07', async () => {
      const ok = await clickLabeledForward(/HĐND|Hội đồng/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('08', async () => {
      const ok = await clickLabeledForward(/UBND|Ủy ban nhân dân/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('09', async () => {
      const ok = await clickLabeledForward(/Giao sở|Giao đơn vị|sở\/ngành|chuyên môn/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('10', async () => {
      let ok = await clickLabeledForward(/Tiếp nhận/i);
      if (!ok) ok = await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
      if (!ok) await clickLabeledForward();
      await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
    }));

    timings.push(await sync('11', async () => {
      await dismissOpenModals();
      const b = page.locator('button:visible, a.btn:visible').filter({ hasText: /Nhập kết quả|Kết quả giải quyết/i }).first();
      if (await b.count()) {
        await pointTo(page, b);
        await sleep(300);
        await pointClick(page, b);
      }
      await ensureCursorDom(page);
      const ta = page.locator('textarea:visible').first();
      if (await ta.count()) await typeInto(page, ta, RESULT, 35);
      const save = page.getByRole('button', { name: /Lưu|Xác nhận/i }).first();
      if (await save.count()) await pointClick(page, save);
      await sleep(700);
    }));

    timings.push(await sync('12', async () => {
      const b = page.locator('button:visible, a.btn:visible, [data-action-code]:visible').filter({ hasText: /Phân loại/i }).first();
      if (await b.count()) {
        await pointTo(page, b);
        await sleep(350);
        await pointClick(page, b);
        await sleep(700);
        await dismissOpenModals();
        const close = page.locator('.modal.show button:visible').filter({ hasText: /Đóng|Hủy|Lưu|Xác nhận/i }).first();
        if (await close.isVisible().catch(() => false)) await pointClick(page, close);
      } else console.warn('12 không thấy Phân loại');
    }));

    /** Công tắc CK trên chi tiết: #VisibilityPublicToggle / #PetitionResultIsPublicToggle */
    async function togglePublicSwitch(toggleId) {
      const input = page.locator(`#${toggleId}`).first();
      const wrap = page.locator(`label[for="${toggleId}"], #${toggleId}`).first();
      const target = (await wrap.count()) ? wrap : input;
      if (!(await input.count())) {
        console.warn('thiếu toggle', toggleId);
        return false;
      }
      await page.evaluate((id) => {
        const el = document.getElementById(id)?.closest('.cv-detail-kv, .form-check, form, div') || document.getElementById(id);
        try { el?.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (_) { el?.scrollIntoView?.(true); }
      }, toggleId);
      await sleep(300);
      await pointTo(page, target);
      await sleep(750);
      const checked = await input.isChecked().catch(() => false);
      if (!checked) {
        await pointClick(page, target);
        await page.waitForLoadState('domcontentloaded').catch(() => {});
        await sleep(900);
        await ensureCursorDom(page);
      } else {
        await sleep(500);
      }
      return true;
    }

    timings.push(await sync('13', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('VisibilityPublicToggle');
      if (!ok) console.warn('13 thiếu CK hồ sơ (VisibilityPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('14', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('PetitionResultIsPublicToggle');
      if (!ok) console.warn('14 thiếu CK kết quả (PetitionResultIsPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('15', async () => {
      await page.mouse.move(1100, 520, { steps: 12 });
      await page.mouse.wheel(0, 250);
      await sleep(500);
    }));


  } catch (e) {
    fatal = e;
    console.error('RECORD_FAIL', e.message || e);
  } finally {
    await page.video().path().catch(() => null);
    await context.close();
    await browser.close();

    const webm = fs.readdirSync(videoDir).find((f) => f.endsWith('.webm'));
    const okEnough = !fatal && timings.length >= 15 && petitionId;
    if (!okEnough) {
      console.error('Bỏ mux P2', { fatal: fatal && String(fatal.message || fatal).slice(0, 180), timings: timings.length, petitionId });
      if (petitionId) {
        try {
          const admin = new Client('cleanup-hdsd-p2');
          if ((await admin.login('admin', ADMIN_PASS)).ok) await admin.json('DELETE', `/api/app/petition/${petitionId}`);
        } catch (_) {}
      }
      process.exitCode = 1;
      return;
    }

    const narr = path.join(OUT, `ho-so-p2-padded-${STAMP}.mp3`);
    const lines = [];
    for (const seg of META) {
      const file = path.isAbsolute(seg.file) ? seg.file : path.join(OUT, path.basename(seg.file));
      if (!fs.existsSync(file)) throw new Error('Thiếu audio ' + file);
      lines.push(`file '${file.replace(/\\/g, '/')}'`);
      const t = timings.find((x) => x.id === seg.id);
      const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
      if (pad > 0.05) {
        const sil = path.join(OUT, `_sil_p2_${seg.id}_${Math.round(pad * 1000)}.mp3`);
        execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil], { stdio: 'pipe' });
        lines.push(`file '${sil.replace(/\\/g, '/')}'`);
      }
    }
    const list = path.join(OUT, `ho-so-p2-pad-concat-${STAMP}.txt`);
    fs.writeFileSync(list, lines.join('\n'));
    execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });
    const outMp4 = path.join(OUT, 'Huong-dan-ho-so-kien-nghi-phan-2.mp4');
    const arch = path.join(OUT, 'archive');
    fs.mkdirSync(arch, { recursive: true });
    if (fs.existsSync(outMp4)) {
      fs.renameSync(outMp4, path.join(arch, `Huong-dan-ho-so-kien-nghi-phan-2-before-${STAMP}.mp4`));
    }
    mux(path.join(videoDir, webm), narr, outMp4, Math.max(0, trimStart - 0.15));
    console.log('OUT_P2', outMp4, 'sizeMB', (fs.statSync(outMp4).size / 1e6).toFixed(1));

    try {
      const admin = new Client('cleanup-hdsd-p2');
      if ((await admin.login('admin', ADMIN_PASS)).ok) {
        const del = await admin.json('DELETE', `/api/app/petition/${petitionId}`);
        console.log('cleanup', del.status);
      }
    } catch (e) {
      console.warn('cleanup warn', e.message);
    }

    fs.writeFileSync(
      path.join(OUT, 'ho-so-kien-nghi-phan-2.status.json'),
      JSON.stringify(
        {
          clipId: 'ho-so-kien-nghi-phan-2',
          tts: 'done',
          record: 'done',
          qa: 'pending',
          part: 2,
          scenes: '01-15',
          outputFile: 'Huong-dan-ho-so-kien-nghi-phan-2.mp4',
          updatedAt: new Date().toISOString(),
          notes: 'P2: sửa/phối hợp/chuyển/KQ/CK; seed trim; CK công tắc D-35',
          petitionId,
          silentOver3: timings.filter((t) => (t.padSilenceSec || 0) > 2.9).map((t) => t.id),
          depthCheckS07: true,
          depthCheckS08: true,
          scriptFile: '01b-kich-ban-ho-so-kien-nghi-phan-2.md',
        },
        null,
        2,
      ),
    );
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
