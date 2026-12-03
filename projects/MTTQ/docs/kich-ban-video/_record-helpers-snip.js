'use strict';
/**
 * Quay clip 1 — Hồ sơ kiến nghị v2 (27 cảnh).
 * Luật: K-09 overlay+ẩn OS cursor · K-22/K-24 nhịp · K-23 gõ từng ký tự · K-25 đã duyệt S-07.
 * Prerequisite: output/ho-so-kien-nghi-segments-meta.json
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
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'ho-so-kien-nghi-segments-meta.json'), 'utf8'));
const byId = Object.fromEntries(META.map((m) => [m.id, m]));
const STAMP = Date.now();
const DEMO = `HDSDClip${String(STAMP).slice(-8)}`;
const DEMO_PHONE = `09${String(STAMP).slice(-8)}`;
const DEMO_CONTENT = `Huong dan video ${DEMO} ma doc lap ${STAMP} — khong dung noi dung mau cu.`;
const DEMO_PROPOSAL = `De xuat clip ${DEMO} ${STAMP}.`;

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

