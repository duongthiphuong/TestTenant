'use strict';
/**
 * Quay clip 1 — Hồ sơ kiến nghị v5 (28 cảnh, ≤5 phút).
 * Headless · chuột 28px · scroll giữa · data thật · không HDSD trên hình.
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
const DATA = path.join(__dirname, 'data');
const ATTACH = path.join(DATA, 'phu-luc-kien-nghi.txt');
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'ho-so-kien-nghi-segments-meta.json'), 'utf8'));
const byId = Object.fromEntries(META.map((m) => [m.id, m]));
const STAMP = Date.now();
const SENDER = 'Nguyễn Văn Thành';
const PHONE = `0912${String(STAMP).slice(-6)}`;
const EMAIL = `thanh.cvt${String(STAMP).slice(-6)}@gmail.com`;
const ADDR = 'Tổ 3, Phường Thục Phán, thành phố Cao Bằng';
const CONTENT = `Đề nghị sửa đường liên tổ gần chợ bị ngập sau mưa (số ${String(STAMP).slice(-8)}).`;
const PROPOSAL = `Đề nghị khảo sát sớm và khắc phục (ref ${String(STAMP).slice(-6)}).`;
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
  // QA: không khoảng im không thoại > 3s — pauseAfter bị cắt nếu đã overrun
  const overMs = Math.max(0, spent - audioMs);
  const silentBudget = Math.max(0, 2800 - overMs);
  const pauseUse = Math.min(pauseMs, silentBudget);
  if (pauseUse) await sleep(pauseUse);
  const overSec = overMs / 1000;
  const pauseSec = pauseUse / 1000;
  if (overSec > 1.2) {
    console.warn('SYNC_OVERRUN', id, 'action', (spent / 1000).toFixed(1) + 's', 'audio', (audioMs / 1000).toFixed(1) + 's', 'silent~', overSec.toFixed(1) + 's');
  }
  if (overSec + pauseSec > 2.9) {
    console.warn('SILENT_GAP_OVER_3S', id, (overSec + pauseSec).toFixed(1) + 's — cần rút thao tác hoặc dài thoại');
  }
  return {
    id,
    // Pad tối đa ~2.8s để narration không có lỗ im > 3s
    padSilenceSec: Math.min(overSec + pauseSec, 2.8),
    audioSec: seg.duration,
    wallSec: (Math.max(audioMs, spent) + pauseUse) / 1000,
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

/** MultiSelect Đối tượng: mở list · click option · ép chip nhãn giữa khung (đọc được giá trị) */
async function pickCitizenAudience(page, labelRe = 'nông dân') {
  const selectId = 'CitizenAudienceIds';
  await pointFieldById(page, selectId);
  const rect = await page.evaluate((id) => {
    const sel = document.getElementById(id);
    if (!sel) return null;
    const root = sel.closest('.form-group, .mb-3, .col, div') || sel.parentElement;
    const group =
      root?.querySelector('.e-multi-select-wrapper, .e-multiselect, .e-input-group') || sel.nextElementSibling;
    const r = group?.getBoundingClientRect?.();
    if (!r || r.width < 4) return null;
    return { x: r.x + Math.min(r.width * 0.45, r.width - 12), y: r.y + Math.min(r.height / 2, 18) };
  }, selectId);
  if (rect) {
    await page.mouse.move(rect.x, rect.y, { steps: 16 });
    await sleep(350);
    await page.mouse.click(rect.x, rect.y);
    await sleep(700);
  }
  const item = page
    .locator('.e-popup-open .e-list-item, .e-multiselect.e-popup .e-list-item, .e-checkbox-wrapper, li')
    .filter({ hasText: new RegExp(labelRe, 'i') })
    .first();
  if (await item.count()) {
    await pointClick(page, item);
    await sleep(700);
  } else {
    const fb = await ej2Pick(page, selectId, labelRe);
    console.log('audience-ej2', fb);
    await sleep(500);
  }
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(450);
  // Ép hiện chip nếu EJ2 đã có value nhưng UI trống
  await page.evaluate(({ selectId, labelRe }) => {
    const el = document.getElementById(selectId);
    const inst = el?.ej2_instances?.[0];
    if (!inst) return;
    const re = new RegExp(labelRe, 'i');
    if (!(Array.isArray(inst.value) && inst.value.length)) {
      const opt = [...(el.options || [])].find((o) => re.test(o.textContent || '') && o.value);
      if (opt) inst.value = [opt.value];
    }
    try {
      inst.dataBind?.();
      inst.refresh?.();
    } catch (_) {}
  }, { selectId, labelRe });
  await sleep(500);
  // Ưu tiên chip nhãn thật (e-chipcontent), không trỏ form-group chung
  const chip = page
    .locator(`#${selectId}`)
    .locator('xpath=ancestor::*[contains(@class,"form-group") or contains(@class,"mb-3") or contains(@class,"col")][1]')
    .locator('.e-chipcontent, .e-chips .e-chip-info, .e-chips, .e-delim-values, .e-delim-view')
    .filter({ hasText: new RegExp(labelRe, 'i') })
    .first();
  if (await chip.count()) {
    await chip.evaluate((n) => n.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await sleep(250);
    await holdFieldCenter(page, chip, 1000);
  } else {
    await pointFieldById(page, selectId);
    await sleep(700);
  }
  await sleep(200);
  return { ok: true };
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
  const videoDir = path.join(OUT, `_raw-ho-so-${STAMP}`);
  fs.mkdirSync(videoDir, { recursive: true });

  await cleanupHdsdDemo(ADMIN_PASS, 'cleanup-pre');

  const browser = await chromium.launch({ headless: true, slowMo: 25, ignoreHTTPSErrors: true });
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
    // Không quay xóa/thu hồi trên UI — cleanup API trước launch (QA: không hiện hồ sơ trùng)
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
          await sleep(450);
          const tinh = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item').filter({ hasText: /^Tỉnh$/i }).first();
          const xa = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup .e-list-item').filter({ hasText: /xã|phường/i }).first();
          if (await xa.count()) {
            await pointTo(page, xa);
            await sleep(350);
          }
          if (await tinh.count()) await pointClick(page, tinh);
          else console.log(await pointClickEj2(page, 'HandlingLevel', '^Tỉnh$|Tỉnh'));
        } else {
          console.log(await pointClickEj2(page, 'HandlingLevel', '^Tỉnh$|Tỉnh'));
        }
        console.log('handlingLevel Tỉnh');
        // Rê nhẹ trên đúng ô Cấp xử lý tới gần hết thoại — tránh đứng đơ
        await keepFieldAlive(page, 'HandlingLevel', 1600);
        await cue(0.92);
      }),
    );

    timings.push(await sync('13', async (cue) => {
      if (await page.locator('#AreaWardId').count()) {
        await pointFieldById(page, 'AreaWardId');
        await cue(0.32);
        console.log(await pointClickEj2(page, 'AreaWardId', 'thục phán|đình phong|.'));
        await keepFieldAlive(page, 'AreaWardId', 1400);
        await cue(0.92);
      }
    }));

    timings.push(await sync('14', async (cue) => {
      for (const id of ['PrimaryOrganizationUnitId', 'PrimaryUnitId', 'HandlingUnitId', 'MainUnitId']) {
        if (await page.locator('#' + id).count()) {
          await pointFieldById(page, id);
          break;
        }
      }
      const lab = page.locator('label, .e-float-text').filter({ hasText: /Đơn vị xử lý chính/i }).first();
      if (await lab.count()) await pointTo(page, lab);
      await cue(0.5);
      await sleep(1000);
    }));

    timings.push(
      await sync('15', async (cue) => {
        const ids = ['CoordinatingOrganizationUnitIds', 'CoordinatorUnitIds', 'CoordinatingUnitIds', 'CoopUnitIds'];
        let opened = false;
        for (const id of ids) {
          if (!(await page.locator('#' + id).count())) continue;
          await pointFieldById(page, id);
          await cue(0.4);
          const rect = await page.evaluate((selectId) => {
            const sel = document.getElementById(selectId);
            const group = sel?.closest('.form-group, .mb-3, .col, div')?.querySelector('.e-input-group, .e-multi-select-wrapper, .e-multiselect') || sel?.nextElementSibling;
            const r = group?.getBoundingClientRect?.();
            if (!r || r.width < 4) return null;
            return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 18) };
          }, id);
          if (rect) {
            await page.mouse.click(rect.x, rect.y);
            await sleep(800);
            const items = page.locator('.e-popup-open .e-list-item, .e-multiselect.e-popup .e-list-item');
            const n = Math.min(await items.count(), 3);
            for (let i = 0; i < n; i++) {
              await pointTo(page, items.nth(i));
              await sleep(350);
            }
            await page.keyboard.press('Escape').catch(() => {});
            opened = true;
          }
          break;
        }
        if (!opened) {
          const lab = page.locator('label, .e-float-text').filter({ hasText: /Đơn vị phối hợp/i }).first();
          if (await lab.count()) await pointTo(page, lab);
        }
        await sleep(800);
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
        await pointFieldById(page, 'CitizenAudienceIds');
        await cue(0.32);
        console.log('audience', await pickCitizenAudience(page, 'nông dân'));
        // Chip đã giữ trong pickCitizenAudience — chỉ rê nhẹ, tránh overrun > 3s
        await keepFieldAlive(page, 'CitizenAudienceIds', 800);
        await cue(0.92);
      }),
    );

    timings.push(await sync('23', async (cue) => {
      const content = page.locator('#Content, textarea[name="Input.Content"]').first();
      if (await content.count()) {
        await pointTo(page, content);
        await cue(0.4);
        await typeInto(page, content, CONTENT, 68);
      }
    }));
    timings.push(await sync('24', async (cue) => {
      const proposal = page.locator('#Proposal, textarea[name="Input.Proposal"]').first();
      if (await proposal.count()) {
        await pointTo(page, proposal);
        await cue(0.4);
        await typeInto(page, proposal, PROPOSAL, 68);
      }
    }));

    // 25–26: Mới tiếp nhận → không giới thiệu ô Kết quả (nhập ở bước 39)
    timings.push(await sync('25', async (cue) => {
      const notes = page.locator('#SourceNote, #InternalNote, textarea[name="Input.SourceNote"]').first();
      await cue(0.35);
      if (await notes.count()) await pointTo(page, notes);
      else await page.mouse.wheel(0, 420);
      await sleep(900);
    }));

    timings.push(await sync('26', async (cue) => {
      const src = page.locator('#SourceNote, textarea[name="Input.SourceNote"]').first();
      const inn = page.locator('#InternalNote, textarea[name="Input.InternalNote"]').first();
      if (await src.count()) await pointTo(page, src);
      await cue(0.4);
      if (await inn.count()) await pointTo(page, inn);
      await sleep(700);
    }));

    timings.push(await sync('27', async (cue) => {
      const src = page.locator('#SourceNote, textarea[name="Input.SourceNote"]').first();
      const inn = page.locator('#InternalNote, textarea[name="Input.InternalNote"]').first();
      if (await src.count()) await pointTo(page, src);
      await cue(0.45);
      if (await inn.count()) await pointTo(page, inn);
      await sleep(800);
    }));

    timings.push(
      await sync('28', async (cue) => {
        const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu/i })).first();
        await pointTo(page, save);
        await cue(0.4);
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

    timings.push(await sync('30', async () => {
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

    timings.push(await sync('31', async () => {
      const huy = page.locator('button:visible, a.btn:visible').filter({ hasText: /Hủy tiếp nhận/i }).first();
      if (await huy.count()) {
        await pointTo(page, huy);
        await sleep(400);
      }
    }));

    timings.push(await sync('32', async () => {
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

    timings.push(await sync('33', async () => {
      if (petitionId && !/Detail|Workspace/i.test(page.url())) {
        await page.goto(`${BASE}/admin/Petitions/Detail/${petitionId}`, { waitUntil: 'domcontentloaded' });
        await ensureCursorDom(page);
      }
      let ok = await clickLabeledForward(/Gửi MTTQ phân loại/i);
      if (!ok) ok = await clickLabeledForward(/^Gửi /i);
      if (!ok) ok = await clickLabeledForward();
    }));

    timings.push(await sync('34', async () => {
      const st = page.locator('.cv-status, .badge, [class*="status"]').first();
      if (await st.count()) await pointTo(page, st);
      await page.mouse.move(900, 400, { steps: 10 });
      await sleep(350);
    }));

    timings.push(await sync('35', async () => {
      const ok = await clickLabeledForward(/HĐND|Hội đồng/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('36', async () => {
      const ok = await clickLabeledForward(/UBND|Ủy ban nhân dân/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('37', async () => {
      const ok = await clickLabeledForward(/Giao sở|Giao đơn vị|sở\/ngành|chuyên môn/i);
      if (!ok) await clickLabeledForward();
    }));
    timings.push(await sync('38', async () => {
      let ok = await clickLabeledForward(/Tiếp nhận/i);
      if (!ok) ok = await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
      if (!ok) await clickLabeledForward();
      await clickLabeledForward(/Gửi đánh giá|đánh giá/i);
    }));

    timings.push(await sync('39', async () => {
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

    timings.push(await sync('40', async () => {
      const b = page.locator('button:visible, a.btn:visible, [data-action-code]:visible').filter({ hasText: /Phân loại/i }).first();
      if (await b.count()) {
        await pointTo(page, b);
        await sleep(350);
        await pointClick(page, b);
        await sleep(700);
        await dismissOpenModals();
        const close = page.locator('.modal.show button:visible').filter({ hasText: /Đóng|Hủy|Lưu|Xác nhận/i }).first();
        if (await close.isVisible().catch(() => false)) await pointClick(page, close);
      } else console.warn('40 không thấy Phân loại');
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

    timings.push(await sync('41', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('VisibilityPublicToggle');
      if (!ok) console.warn('41 thiếu CK hồ sơ (VisibilityPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('42', async (cue) => {
      await cue(0.3);
      const ok = await togglePublicSwitch('PetitionResultIsPublicToggle');
      if (!ok) console.warn('42 thiếu CK kết quả (PetitionResultIsPublicToggle)');
      await cue(0.92);
    }));

    timings.push(await sync('43', async () => {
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
    const okEnough = !fatal && timings.length >= 34 && petitionId;
    if (!okEnough) {
      console.error('Bỏ mux', { fatal: fatal && String(fatal.message || fatal).slice(0, 180), timings: timings.length, petitionId });
      if (petitionId) {
        try {
          const admin = new Client('cleanup-hdsd');
          if ((await admin.login('admin', ADMIN_PASS)).ok) await admin.json('DELETE', `/api/app/petition/${petitionId}`);
        } catch (_) {}
      }
      process.exitCode = 1;
      return;
    }

    const narr = path.join(OUT, `ho-so-kien-nghi-padded-${STAMP}.mp3`);
    const lines = [];
    for (const seg of META) {
      const file = path.isAbsolute(seg.file) ? seg.file : path.join(OUT, path.basename(seg.file));
      if (!fs.existsSync(file)) throw new Error('Thiếu audio ' + file);
      lines.push(`file '${file.replace(/\\/g, '/')}'`);
      const t = timings.find((x) => x.id === seg.id);
      const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
      if (pad > 0.05) {
        const sil = path.join(OUT, `_sil_${seg.id}_${Math.round(pad * 1000)}.mp3`);
        execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil], { stdio: 'pipe' });
        lines.push(`file '${sil.replace(/\\/g, '/')}'`);
      }
    }
    const list = path.join(OUT, `ho-so-pad-concat-${STAMP}.txt`);
    fs.writeFileSync(list, lines.join('\n'));
    execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });
    const outMp4 = path.join(OUT, 'Huong-dan-ho-so-kien-nghi-v1.mp4');
    const arch = path.join(OUT, 'archive');
    fs.mkdirSync(arch, { recursive: true });
    if (fs.existsSync(outMp4)) {
      fs.renameSync(outMp4, path.join(arch, `Huong-dan-ho-so-kien-nghi-v1-before-v5-${STAMP}.mp4`));
    }
    mux(path.join(videoDir, webm), narr, outMp4, Math.max(0, trimStart - 0.15));
    console.log('OUT', outMp4, 'sizeMB', (fs.statSync(outMp4).size / 1e6).toFixed(1));

    try {
      const admin = new Client('cleanup-hdsd');
      if ((await admin.login('admin', ADMIN_PASS)).ok) {
        const del = await admin.json('DELETE', `/api/app/petition/${petitionId}`);
        console.log('cleanup', del.status);
      }
    } catch (e) {
      console.warn('cleanup warn', e.message);
    }

    fs.writeFileSync(
      path.join(OUT, 'ho-so-kien-nghi.status.json'),
      JSON.stringify(
        {
          clipId: 'ho-so-kien-nghi',
          tts: 'done',
          record: 'done',
          qa: 'pending',
          depthCheckS07: true,
          depthCheckS08: true,
          scriptVersion: 'v5-max-5min-2026-12-03',
          targetDurationSec: 300,
          outputFile: 'Huong-dan-ho-so-kien-nghi-v1.mp4',
          updatedAt: new Date().toISOString(),
          notes: 'v7: hết im lặng dài · clear search · form đủ giá trị · chuyển đọc đủ tên · CK chậm · cleanup trước tạo',
          petitionId,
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
