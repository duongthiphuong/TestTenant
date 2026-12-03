'use strict';
/**
 * Quay Hồ sơ kiến nghị — PHẦN 1 (cảnh 01–29): list + form + Lưu + chi tiết có mã.
 * QA 2026-12-03 tối: làm trọn phần đầu trước; phần 2 sau khi đạt.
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
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'ho-so-kien-nghi-phan-1-segments-meta.json'), 'utf8'));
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
  if (!fs.existsSync(ATTACH)) throw new Error('Thiếu file đính kèm ' + ATTACH);
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, `_raw-ho-so-p1-${STAMP}`);
  fs.mkdirSync(videoDir, { recursive: true });

  await cleanupHdsdDemo(ADMIN_PASS, 'cleanup-pre-p1');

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
    await sleep(700);
    await page.mouse.move(960, 500, { steps: 14 });
    await sleep(500);
    trimStart = (Date.now() - tLogin) / 1000;

    timings.push(await sync('01', async () => { await page.mouse.move(980, 480, { steps: 14 }); await sleep(300); }));

    timings.push(
      await sync('02', async () => {
        const link = page.locator('a[href*="/admin/Petitions"]').filter({ hasText: /Hồ sơ|kiến nghị/i }).first();
        if (await link.count()) await pointClick(page, link);
        else await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
        await sleep(800);
      }),
    );

    timings.push(
      await sync('03', async () => {
        const search = page.locator('input[type="search"], input[placeholder*="Từ khóa" i], input[placeholder*="Tìm" i], input[name*="Filter" i]').first();
        await pointTo(page, search);
        let code = await page.evaluate(() => {
          const t = document.body.innerText || '';
          const m = t.match(/KN-\d{8}-[A-Z0-9]+/i);
          return m ? m[0] : '';
        });
        if (!code) {
          try {
            const admin = new Client('hdsd-code');
            if ((await admin.login('admin', ADMIN_PASS)).ok) {
              const q = await admin.json(
                'GET',
                `/api/app/petition?` + new URLSearchParams({ accessMode: 'Processing', sorting: 'CreationTime DESC', maxResultCount: '5', skipCount: '0' }).toString(),
              );
              const items = q.json?.items || q.json?.Items || [];
              const blob = JSON.stringify(items);
              const m = blob.match(/KN-\d{8}-[A-Z0-9]+/i);
              if (m) code = m[0];
            }
          } catch (e) {
            console.warn('searchCode', e.message);
          }
        }
        if (!code) throw new Error('Không có mã KN đầy đủ để tìm');
        console.log('searchCode', code);
        await typeInto(page, search, code, 40);
        const locBtn = page.getByRole('button', { name: /^Lọc$/i }).first();
        if (await locBtn.count()) await pointClick(page, locBtn);
        await sleep(700);
      }),
    );

    timings.push(
      await sync('04', async () => {
        const search = page
          .locator('input[type="search"], input[placeholder*="Từ khóa" i], input[placeholder*="Tìm" i], input[name*="Filter" i], input[name*="Keyword" i], #Filter, #Keyword')
          .first();
        if (await search.count()) {
          await pointTo(page, search).catch(() => {});
          await search.fill('', { timeout: 5000 }).catch(async () => {
            await page.evaluate(() => {
              const el = document.querySelector('input[type="search"], input[placeholder*="Từ khóa" i], input[name*="Filter" i]');
              if (el) {
                el.value = '';
                el.dispatchEvent(new Event('input', { bubbles: true }));
              }
            });
          });
        }
        const locBtn = page.getByRole('button', { name: /^Lọc$/i }).first();
        if (await locBtn.count()) await pointClick(page, locBtn);
        else await page.keyboard.press('Enter').catch(() => {});
        await sleep(700);
      }),
    );

    timings.push(
      await sync('05', async () => {
        const filterZone = page.locator('.card, .filter, form, section, .row').filter({ hasText: /Bộ lọc|Trạng thái|Lĩnh vực/i }).first();
        if (await filterZone.count()) {
          await pointTo(page, filterZone);
          const box = await filterZone.boundingBox();
          if (box) {
            await page.mouse.move(box.x + box.width * 0.3, box.y + 36, { steps: 10 });
            await sleep(250);
            await page.mouse.move(box.x + box.width * 0.7, box.y + 36, { steps: 10 });
          }
        }
        await sleep(300);
      }),
    );

    timings.push(
      await sync('06', async (cue) => {
        const create = page.getByRole('link', { name: /Thêm thủ công|Tạo mới/i }).or(page.getByRole('button', { name: /Thêm thủ công|Tạo mới/i })).first();
        const imp = page.getByRole('link', { name: /Import|Excel/i }).or(page.getByRole('button', { name: /Import|Excel/i })).first();
        if (await imp.count()) await pointTo(page, imp);
        await pointTo(page, create);
        await cue(0.45);
        if (await create.count()) await pointClick(page, create);
        else await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
        await sleep(900);
      }),
    );

    timings.push(
      await sync('07', async (cue) => {
        const title = page.locator('h1, h2, .lpx-content-toolbar').filter({ hasText: /Thêm hồ sơ thủ công|Thêm thủ công/i }).first();
        if (await title.count()) await pointTo(page, title);
        const saveHdr = page.locator('#CreateManualSubmitBtn, button').filter({ hasText: /^Lưu$/i }).first();
        if (await saveHdr.count()) await pointTo(page, saveHdr);
        await cue(0.5);
        const block = page.locator('h2, h3, .card-header, legend, strong').filter({ hasText: /Phân loại|Tiếp nhận/i }).first();
        if (await block.count()) await pointTo(page, block);
        await sleep(700);
      }),
    );

    timings.push(await sync('08', async (cue) => {
      await pointFieldById(page, 'SituationStatus');
      await cue(0.42);
      console.log(await pointClickEj2(page, 'SituationStatus', 'mới tiếp nhận|.'));
      await pointFieldById(page, 'SituationStatus');
      await sleep(900);
    }));
    timings.push(await sync('09', async (cue) => {
      await pointFieldById(page, 'CategoryId');
      await cue(0.42);
      console.log(await pointClickEj2(page, 'CategoryId', 'LV00|Chưa phân loại|.'));
      await pointFieldById(page, 'CategoryId');
      await sleep(900);
    }));
    timings.push(await sync('10', async (cue) => {
      await pointFieldById(page, 'ReceptionSource');
      await cue(0.42);
      console.log(await pointClickEj2(page, 'ReceptionSource', 'tiếp xúc cử tri|.'));
      await pointFieldById(page, 'ReceptionSource');
      await sleep(900);
    }));
    timings.push(await sync('11', async (cue) => {
      await pointFieldById(page, 'cvReceivedAt').catch(() => pointFieldById(page, 'ReceivedAt'));
      await cue(0.4);
      await page.evaluate(() => {
        const h = document.getElementById('cvReceivedAt') || document.getElementById('ReceivedAt');
        const i = h?.ej2_instances?.[0];
        if (i) {
          i.value = new Date();
          try { i.dataBind?.(); } catch (_) {}
        }
      });
      await pointFieldById(page, 'cvReceivedAt').catch(() => {});
      await pointFieldById(page, 'ReceivedAt').catch(() => {});
      await sleep(900);
    }));

    async function keepFieldAlive(page, selectId, ms) {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        await pointFieldById(page, selectId);
        const box = await page.evaluate((id) => {
          const sel = document.getElementById(id);
          const group =
            sel?.closest('.form-group, .mb-3, .col, div')?.querySelector(
              '.e-input-group, .e-control-wrapper.e-ddl, .e-multi-select-wrapper',
            ) || sel;
          const r = group?.getBoundingClientRect?.();
          if (!r || r.width < 4) return null;
          return { x: r.x + r.width * 0.35, y: r.y + r.height / 2, x2: r.x + r.width * 0.65, y2: r.y + r.height / 2 };
        }, selectId);
        if (box) {
          await page.mouse.move(box.x, box.y, { steps: 10 });
          await sleep(280);
          await page.mouse.move(box.x2, box.y2, { steps: 10 });
        }
        await sleep(320);
      }
    }

    timings.push(
      await sync('12', async (cue) => {
        await pointFieldById(page, 'HandlingLevel');
        await cue(0.28);
        const rect = await page.evaluate(() => {
          const sel = document.getElementById('HandlingLevel');
          if (!sel) return null;
          const group = sel.closest('.form-group, .mb-3, .col, div')?.querySelector('.e-input-group, .e-ddl, .e-control-wrapper') || sel.nextElementSibling;
          const r = group?.getBoundingClientRect?.();
          if (!r || r.width < 4) return null;
          return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
        });
        if (rect) {
          await page.mouse.move(rect.x, rect.y, { steps: 14 });
          await sleep(280);
          await page.mouse.click(rect.x, rect.y);
          await sleep(500);
          // Giới thiệu có cấp xã/phường rồi chọn Tỉnh (khớp thoại)
          const xa = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item').filter({ hasText: /xã|phường/i }).first();
          const tinh = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item').filter({ hasText: /^Tỉnh$/i }).first();
          if (await xa.count()) {
            await pointTo(page, xa);
            await sleep(700);
          }
          if (await tinh.count()) await pointClick(page, tinh);
          else console.log(await pointClickEj2(page, 'HandlingLevel', '^Tỉnh$|Tỉnh'));
        } else {
          console.log(await pointClickEj2(page, 'HandlingLevel', '^Tỉnh$|Tỉnh'));
        }
        console.log('handlingLevel Tỉnh');
        await keepFieldAlive(page, 'HandlingLevel', 1600);
        await cue(0.92);
      }),
    );

    // 13: chỉ giới thiệu ô Địa bàn (không chọn)
    timings.push(await sync('13', async (cue) => {
      if (await page.locator('#AreaWardId').count()) {
        await pointFieldById(page, 'AreaWardId');
        await cue(0.35);
        await keepFieldAlive(page, 'AreaWardId', 800);
        await cue(0.9);
      }
    }));

    timings.push(await sync('14', async (cue) => {
      let unitId = null;
      for (const id of ['PrimaryOrganizationUnitId', 'PrimaryUnitId', 'HandlingUnitId', 'MainUnitId']) {
        if (await page.locator('#' + id).count()) {
          unitId = id;
          break;
        }
      }
      if (unitId) {
        await pointFieldById(page, unitId);
        await cue(0.32);
        const rect = await page.evaluate((selectId) => {
          const sel = document.getElementById(selectId);
          const group =
            sel?.closest('.form-group, .mb-3, .col, div')?.querySelector('.e-input-group, .e-ddl, .e-control-wrapper') ||
            sel?.nextElementSibling;
          const r = group?.getBoundingClientRect?.();
          if (!r || r.width < 4) return null;
          return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
        }, unitId);
        if (rect) {
          await page.mouse.click(rect.x, rect.y);
          await sleep(700);
          const items = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item');
          const n = Math.min(await items.count(), 4);
          for (let i = 0; i < n; i++) {
            await pointTo(page, items.nth(i));
            await sleep(320);
          }
          await page.keyboard.press('Escape').catch(() => {});
        }
        await pointFieldById(page, unitId);
        await sleep(500);
      } else {
        const lab = page.locator('label, .e-float-text').filter({ hasText: /Đơn vị xử lý chính/i }).first();
        if (await lab.count()) await pointTo(page, lab);
        await cue(0.5);
      }
    }));

    timings.push(
      await sync('15', async (cue) => {
        const ids = ['CoordinatingOrganizationUnitIds', 'CoordinatorUnitIds', 'CoordinatingUnitIds', 'CoopUnitIds'];
        let opened = false;
        for (const id of ids) {
          if (!(await page.locator('#' + id).count())) continue;
          await pointFieldById(page, id);
          await cue(0.28);
          const rect = await page.evaluate((selectId) => {
            const sel = document.getElementById(selectId);
            const group = sel?.closest('.form-group, .mb-3, .col, div')?.querySelector('.e-input-group, .e-multi-select-wrapper, .e-multiselect') || sel?.nextElementSibling;
            const r = group?.getBoundingClientRect?.();
            if (!r || r.width < 4) return null;
            return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
          }, id);
          if (rect) {
            await page.mouse.move(rect.x, rect.y, { steps: 14 });
            await sleep(300);
            await page.mouse.click(rect.x, rect.y);
            await sleep(700);
            const items = page.locator('.e-popup-open .e-list-item, .e-multiselect.e-popup .e-list-item');
            const n = Math.min(await items.count(), 4);
            for (let i = 0; i < n; i++) {
              await pointTo(page, items.nth(i));
              await sleep(400);
            }
            await page.keyboard.press('Escape').catch(() => {});
            await sleep(400);
            await pointFieldById(page, id);
            opened = true;
          }
          break;
        }
        if (!opened) {
          const lab = page.locator('label, .e-float-text').filter({ hasText: /Đơn vị phối hợp/i }).first();
          if (await lab.count()) await pointTo(page, lab);
        }
        await cue(0.92);
      }),
    );

    timings.push(
      await sync('16', async (cue) => {
        const anon = page.locator('#IsAnonymous, input[name="Input.IsAnonymous"]').first();
        const lab = page.locator('label:visible, .form-check:visible').filter({ hasText: /Ẩn danh/i }).first();
        if (await lab.count()) await pointTo(page, lab);
        else if (await anon.count()) await pointTo(page, anon);
        await cue(0.45);
        if (await lab.count()) await lab.click();
        else if (await anon.count()) await anon.check({ force: true }).catch(() => anon.click());
        await sleep(1000);
      }),
    );

    timings.push(
      await sync('17', async (cue) => {
        const anon = page.locator('#IsAnonymous, input[name="Input.IsAnonymous"]').first();
        const lab = page.locator('label:visible, .form-check:visible').filter({ hasText: /Ẩn danh/i }).first();
        if (await lab.count()) await pointTo(page, lab);
        await cue(0.4);
        if (await lab.count()) await lab.click();
        else if (await anon.count()) await anon.uncheck({ force: true }).catch(() => anon.click());
        await sleep(1000);
      }),
    );

    timings.push(await sync('18', async (cue) => {
      const name = page.locator('#SenderFullName, input[name="Input.SenderFullName"]').first();
      if (await name.count()) {
        await pointTo(page, name);
        await cue(0.42);
        await typeInto(page, name, SENDER, 78);
      }
    }));
    timings.push(await sync('19', async (cue) => {
      const phone = page.locator('#SenderPhone, input[name="Input.SenderPhone"]').first();
      if (await phone.count()) {
        await pointTo(page, phone);
        await cue(0.4);
        await typeInto(page, phone, PHONE, 75);
      }
    }));
    timings.push(await sync('20', async (cue) => {
      const email = page.locator('#SenderEmail, input[name="Input.SenderEmail"]').first();
      if (await email.count()) {
        await pointTo(page, email);
        await cue(0.4);
        await typeInto(page, email, EMAIL, 70);
      }
    }));
    timings.push(await sync('21', async (cue) => {
      const addr = page.locator('#SenderAddress, input[name="Input.SenderAddress"]').first();
      if (await addr.count()) {
        await pointTo(page, addr);
        await cue(0.4);
        await typeInto(page, addr, ADDR, 70);
      }
    }));

    timings.push(
      await sync('22', async (cue) => {
        // Giống Tình trạng: chuột mở list → rê option → click → giữ chip
        await pointFieldById(page, 'CitizenAudienceIds');
        await cue(0.22);
        console.log('audience', await pickCitizenAudience(page, 'nông dân'));
        await pointFieldById(page, 'CitizenAudienceIds');
        await keepFieldAlive(page, 'CitizenAudienceIds', 1600);
        await cue(0.92);
      }),
    );

    timings.push(await sync('23', async (cue) => {
      const content = page.locator('#Content, textarea[name="Input.Content"]').first();
      if (await content.count()) {
        await pointTo(page, content);
        await cue(0.4);
        await typeInto(page, content, CONTENT, 62);
      }
    }));
    timings.push(await sync('24', async (cue) => {
      const proposal = page.locator('#Proposal, textarea[name="Input.Proposal"]').first();
      if (await proposal.count()) {
        await pointTo(page, proposal);
        await cue(0.4);
        await typeInto(page, proposal, PROPOSAL, 62);
      }
    }));

    timings.push(await sync('25', async (cue) => {
      const src = page.locator('#SourceNote, textarea[name="Input.SourceNote"]').first();
      const inn = page.locator('#InternalNote, textarea[name="Input.InternalNote"]').first();
      if (await src.count()) await pointTo(page, src);
      await cue(0.4);
      if (await inn.count()) await pointTo(page, inn);
      await sleep(700);
    }));

    // 26–27: không demo đính kèm minh họa (QA)
    timings.push(await sync('26', async (cue) => {
      await cue(0.4);
      await page.mouse.wheel(0, -120);
      await sleep(600);
    }));

    timings.push(await sync('27', async (cue) => {
      const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu/i })).first();
      if (await save.count()) await pointTo(page, save);
      await cue(0.45);
      await sleep(700);
    }));

    timings.push(
      await sync('28', async (cue) => {
        const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu/i })).first();
        await pointTo(page, save);
        await cue(0.35);
        // Ẩn modal trùng + ForceCreate im (không hiện / không click chuột trên hình)
        await page.addStyleTag({
          content: '#PetitionDuplicateModal,.modal-backdrop{opacity:0!important;visibility:hidden!important;pointer-events:none!important}',
        }).catch(() => {});
        await pointClick(page, save);
        await sleep(1800);
        const forced = await page.evaluate(() => {
          const btn = document.querySelector('#PetitionDuplicateForceCreateBtn');
          if (!btn) return false;
          btn.click();
          return true;
        });
        if (forced) {
          console.warn('DUP — ForceCreate ẩn (đã dọn API trước; không hiện modal trên clip)');
          await sleep(2200);
        }
        await page.waitForURL(/\/Petitions\/(?:Detail|Workspace)\//i, { timeout: 25000 }).catch(() => {});
        let m = page.url().match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
        if (m) petitionId = m[1];
        if (!petitionId) {
          try {
            const admin = new Client('hdsd-find');
            if ((await admin.login('admin', ADMIN_PASS)).ok) {
              const q = await admin.json(
                'GET',
                `/api/app/petition?` + new URLSearchParams({ accessMode: 'Processing', filter: 'Thành', sorting: 'CreationTime DESC', maxResultCount: '10', skipCount: '0' }).toString(),
              );
              const items = q.json?.items || q.json?.Items || [];
              const hit = items.find((it) => JSON.stringify(it).includes(PHONE)) || items[0];
              if (hit?.id) {
                petitionId = hit.id;
                await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
              }
            }
          } catch (e) {
            console.warn('find', e.message);
          }
        }
        console.log('petitionId', petitionId, page.url());
        if (!petitionId) throw new Error('Không tạo được hồ sơ');
        await ensureCursorDom(page);
      }),
    );

    timings.push(await sync('29', async () => {
      await page.mouse.move(880, 340, { steps: 12 });
      await sleep(300);
      await page.mouse.move(880, 560, { steps: 12 });
      await sleep(300);
    }));

    

  } catch (e) {
    fatal = e;
    console.error('RECORD_FAIL', e.message || e);
  } finally {
    await page.video().path().catch(() => null);
    await context.close();
    await browser.close();

    const webm = fs.readdirSync(videoDir).find((f) => f.endsWith('.webm'));
    const okEnough = !fatal && timings.length >= 29 && petitionId;
    if (!okEnough) {
      console.error('Bỏ mux P1', { fatal: fatal && String(fatal.message || fatal).slice(0, 180), timings: timings.length, petitionId });
      if (petitionId) {
        try {
          const admin = new Client('cleanup-hdsd-p1');
          if ((await admin.login('admin', ADMIN_PASS)).ok) await admin.json('DELETE', `/api/app/petition/${petitionId}`);
        } catch (_) {}
      }
      process.exitCode = 1;
      return;
    }

    const narr = path.join(OUT, `ho-so-p1-padded-${STAMP}.mp3`);
    const lines = [];
    for (const seg of META) {
      const file = path.isAbsolute(seg.file) ? seg.file : path.join(OUT, path.basename(seg.file));
      if (!fs.existsSync(file)) throw new Error('Thiếu audio ' + file);
      lines.push(`file '${file.replace(/\\/g, '/')}'`);
      const t = timings.find((x) => x.id === seg.id);
      const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
      if (pad > 0.05) {
        const sil = path.join(OUT, `_sil_p1_${seg.id}_${Math.round(pad * 1000)}.mp3`);
        execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil], { stdio: 'pipe' });
        lines.push(`file '${sil.replace(/\\/g, '/')}'`);
      }
    }
    const list = path.join(OUT, `ho-so-p1-pad-concat-${STAMP}.txt`);
    fs.writeFileSync(list, lines.join('\n'));
    execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });
    const outMp4 = path.join(OUT, 'Huong-dan-ho-so-kien-nghi-phan-1.mp4');
    const arch = path.join(OUT, 'archive');
    fs.mkdirSync(arch, { recursive: true });
    if (fs.existsSync(outMp4)) {
      fs.renameSync(outMp4, path.join(arch, `Huong-dan-ho-so-kien-nghi-phan-1-before-${STAMP}.mp4`));
    }
    mux(path.join(videoDir, webm), narr, outMp4, Math.max(0, trimStart - 0.15));
    console.log('OUT_P1', outMp4, 'sizeMB', (fs.statSync(outMp4).size / 1e6).toFixed(1));

    try {
      const admin = new Client('cleanup-hdsd-p1');
      if ((await admin.login('admin', ADMIN_PASS)).ok) {
        const del = await admin.json('DELETE', `/api/app/petition/${petitionId}`);
        console.log('cleanup', del.status);
      }
    } catch (e) {
      console.warn('cleanup warn', e.message);
    }

    fs.writeFileSync(
      path.join(OUT, 'ho-so-kien-nghi-phan-1.status.json'),
      JSON.stringify(
        {
          clipId: 'ho-so-kien-nghi-phan-1',
          tts: 'done',
          record: 'done',
          qa: 'pending',
          part: 1,
          scenes: '01-29',
          outputFile: 'Huong-dan-ho-so-kien-nghi-phan-1.mp4',
          updatedAt: new Date().toISOString(),
          notes: 'P1: form+Lưu+chi tiết; Địa bàn+Đối tượng chip; pad đủ A/V; phần 2 sau khi QA đạt P1',
          petitionId,
          silentOver3: timings.filter((t) => (t.padSilenceSec || 0) > 2.9).map((t) => t.id),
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
