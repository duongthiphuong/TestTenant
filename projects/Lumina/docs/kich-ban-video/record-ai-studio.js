'use strict';
/**
 * Quay video hướng dẫn AI Studio — Admin + icon chuột.
 * Demo: Tạo ảnh (sửa chỗ bôi vàng → gen → giới thiệu) → Tạo slide → HDSD Video → HDSD Nhạc.
 * Quy trình: quay hình trước; chỉ giữ take slide PASS; sau đó TTS + ghép.
 *
 *   VIDEO_ONLY=1  — chỉ quay + lưu timings (ước lượng duration nếu chưa có TTS)
 *   (mặc định)    — cần TTS meta; mux cuối nếu slide PASS
 *
 * Env: LUMINA_BASE_URL · SKIP_MUX=1
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const {
  loadAdminAccount,
  enableCursorOverlay,
  sleep,
  point,
  warmupStableHome,
  dismissPopups,
  runSyncedSegment,
  loginAdminStorage,
  muxVideoAudio,
} = require('./record-helpers');

const ROOT = path.join(__dirname, '../..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const OUT = path.join(__dirname, 'output');
const SEG_PATH = path.join(__dirname, 'segments-ai-studio.json');
const META_PATH = path.join(OUT, 'ai-studio-segments-meta.json');
const VIDEO_ONLY = process.env.VIDEO_ONLY === '1' || process.argv.includes('--video-only');

const PROMPT_SLIDE =
  'Báo cáo kết quả công tác quý IV năm 2026 của UBND xã Minh Phú, gồm thành tựu kinh tế xã hội và phương hướng';

/** Ước lượng duration (giây) khi chưa có TTS — ~14 ký tự/giây + buffer. */
function estimateDuration(text) {
  const t = String(text || '').trim();
  return Math.max(3.5, Math.min(45, t.length / 14 + 0.6));
}

function loadSegmentMeta() {
  const segs = JSON.parse(fs.readFileSync(SEG_PATH, 'utf8'));
  if (!VIDEO_ONLY && fs.existsSync(META_PATH)) {
    const meta = JSON.parse(fs.readFileSync(META_PATH, 'utf8'));
    const byId = Object.fromEntries(meta.map((m) => [m.id, m]));
    const ok = segs.every((s) => byId[s.id] && byId[s.id].duration > 0);
    if (ok) {
      console.log('using TTS meta', META_PATH);
      return meta;
    }
    console.warn('TTS meta lệch segments — fallback ước lượng duration');
  }
  const est = segs.map((s) => ({
    id: s.id,
    scene: s.scene,
    text: s.text,
    duration: estimateDuration(s.text),
    file: null,
  }));
  fs.writeFileSync(path.join(OUT, 'ai-studio-segments-meta-EST.json'), JSON.stringify(est, null, 2), 'utf8');
  console.log('using ESTIMATED durations (VIDEO_ONLY / chưa TTS)');
  return est;
}

function navAiStudio(page) {
  return page.locator('a[href*="/ai-studio"]').filter({ hasText: /AI Studio/i }).first();
}

async function waitAiResult(page, timeoutMs = 180000, kind = 'any') {
  const start = Date.now();
  let sawBusy = false;
  // Bỏ fail cũ trên màn trước khi poll (toast / lần gen trước)
  const failAtStart = await page.evaluate(() =>
    /Không tạo được bài thuyết trình|Tạo ảnh không thành công/i.test(document.body.innerText)
  );

  while (Date.now() - start < Math.min(12000, timeoutMs)) {
    const body = await page.locator('body').innerText();
    if (/Đang tạo|đang xử lý|vui lòng chờ|generating|đang sinh|đang đóng gói|Đang vẽ|Đang hòa âm/i.test(body)) {
      sawBusy = true;
      break;
    }
    await sleep(400);
  }
  while (Date.now() - start < timeoutMs) {
    const st = await page.evaluate((k) => {
      const t = document.body.innerText;
        const busy =
        /Đang tạo (ảnh|hình ảnh|video|bản nhạc|infographic|biểu đồ|bài thuyết trình)|Đang tạo .* của bạn|Đang hoàn thiện|Đang vẽ chi tiết|Đang đóng gói|Đang hòa âm|Đang làm mượt|vui lòng đợi|đang xử lý|generating/i.test(
          t
        );
      const failImg = /Tạo ảnh không thành công/i.test(t);
      const failSlide = /Không tạo được bài thuyết trình/i.test(t);
      const fail =
        k === 'slide' ? failSlide : k === 'image' ? failImg : failImg || failSlide;
      const hasTai = [...document.querySelectorAll('button,a')].some((el) =>
        /Tải xuống|Tải về|Download|Tải PPTX/i.test(el.innerText || el.getAttribute('aria-label') || '')
      );
      const hasFull = [...document.querySelectorAll('button')].some((b) =>
        /Xem ảnh đầy đủ|Chỉnh sửa ảnh/i.test(b.innerText || '')
      );
      const hasPptx = [...document.querySelectorAll('button,a')].some((el) =>
        /Tải PPTX/i.test(el.innerText || el.getAttribute('aria-label') || '')
      );
      const hasXemTruoc = /Xem trước/i.test(t);
      return { busy, fail, hasTai, hasFull, hasPptx, hasXemTruoc, failSlide, failImg };
    }, kind);
    if (st.busy) {
      sawBusy = true;
      await sleep(1200);
      continue;
    }
    if (kind === 'slide' && (st.hasPptx || st.hasXemTruoc)) {
      await sleep(1200);
      return { ms: Date.now() - start, ok: true, hasPptx: true };
    }
    if (kind !== 'slide' && (st.hasTai || st.hasFull || st.hasPptx)) {
      await sleep(1200);
      return { ms: Date.now() - start, ok: true, hasPptx: st.hasPptx };
    }
    // Fail chỉ tính sau khi đã thấy busy (tránh dính fail cũ trên DOM)
    if (sawBusy && st.fail) {
      await sleep(900);
      return { ms: Date.now() - start, ok: false, reason: 'fail-after-busy' };
    }
    if (!sawBusy && !failAtStart && Date.now() - start > 20000 && st.fail) {
      await sleep(900);
      return { ms: Date.now() - start, ok: false, reason: 'fail-no-busy' };
    }
    await sleep(1200);
  }
  return { ms: timeoutMs, ok: false, reason: 'timeout' };
}

async function pointDownloadActions(page) {
  const xem = page.getByRole('button', { name: /Xem ảnh đầy đủ/i }).first();
  if (await xem.count()) await point(page, xem, 350);
  const copy = page.getByRole('button', { name: /Sao chép ảnh|Sao chép/i }).first();
  if (await copy.count()) await point(page, copy, 280);
  const pptx = page.getByRole('button', { name: /Tải PPTX/i }).first();
  if (await pptx.count()) await point(page, pptx, 500);
  const tai = page.getByRole('button', { name: /Tải xuống|Tải về|Download/i }).first();
  if (await tai.count()) await point(page, tai, 450);
  else await sleep(500);
}

async function clickLibraryCard(page, labelRe) {
  const ok = await page.evaluate((reSource) => {
    const re = new RegExp(reSource, 'i');
    const heading = [...document.querySelectorAll('*')].find((e) =>
      /^Thư viện câu lệnh mẫu$/i.test((e.textContent || '').trim())
    );
    let root = heading && heading.parentElement;
    for (let i = 0; i < 6 && root; i++) {
      const btns = [...root.querySelectorAll('button')].filter((b) => b.querySelector('img'));
      if (btns.length >= 3) {
        const hit = btns.find((b) => re.test(b.innerText || '')) || btns[0];
        hit.click();
        return (hit.innerText || '').trim().slice(0, 40);
      }
      root = root.parentElement;
    }
    return '';
  }, labelRe.source || String(labelRe));
  await sleep(900);
  return ok;
}

/**
 * Click mẫu form (không click phiên lịch sử sidebar).
 * UI mới: card dạng «Họp & báo cáo» + aria «Họp & báo cáo. Báo cáo kết quả».
 */
async function clickTemplateExact(page, exactLabel) {
  const hit = await page.evaluate((label) => {
    const inSidebar = (el) => {
      let n = el;
      for (let i = 0; i < 12 && n; i++) {
        const t = (n.innerText || '').slice(0, 80);
        if (/PHIÊN GẦN ĐÂY/i.test(t) && !/Thư viện câu lệnh mẫu/i.test(t)) return true;
        n = n.parentElement;
      }
      return false;
    };
    const all = [...document.querySelectorAll('button, [role="radio"], [role="button"]')].filter(
      (b) => !inSidebar(b)
    );
    // 1) aria-label chứa đúng tên mẫu (vd Báo cáo kết quả)
    let preferred = all.find((b) => {
      const aria = b.getAttribute('aria-label') || '';
      return new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(aria) && b.querySelector('img');
    });
    // 2) dòng đầu === label
    if (!preferred) {
      preferred = all.find((b) => (b.innerText || '').trim().split('\n')[0].trim() === label);
    }
    // 3) thư viện có img + text khớp
    if (!preferred) {
      preferred = all.find(
        (b) => b.querySelector('img') && new RegExp(label, 'i').test((b.innerText || '') + (b.getAttribute('aria-label') || ''))
      );
    }
    if (!preferred) return '';
    preferred.scrollIntoView({ block: 'center' });
    preferred.click();
    return ((preferred.getAttribute('aria-label') || preferred.innerText || '') + '').trim().slice(0, 80);
  }, exactLabel);
  await sleep(900);
  return hit;
}

/** Click chỗ bôi vàng trong ô câu lệnh (mark / span highlight) rồi gõ nội dung thay thế. */
async function editYellowPlaceholders(page, replacements, opts = {}) {
  const defaultPrompt =
    opts.defaultPrompt ||
    'Poster sự kiện Ngày hội Đại đoàn kết toàn dân tộc tại UBND xã Minh Phú, phong cách hiện đại, ấm áp, không lỗi chữ trên ảnh';
  const info = await page.evaluate(() => {
    const isYellow = (el) => {
      const s = getComputedStyle(el);
      const bg = s.backgroundColor || '';
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) return false;
      const r = +m[1],
        g = +m[2],
        b = +m[3];
      // vàng / amber highlight
      return r > 180 && g > 150 && b < 120;
    };
    const roots = [
      ...document.querySelectorAll('[contenteditable="true"]'),
      ...document.querySelectorAll('textarea'),
      ...document.querySelectorAll('[role="textbox"]'),
    ];
    const marks = [];
    for (const root of roots) {
      const cands = root.querySelectorAll
        ? [...root.querySelectorAll('mark, span, strong, em, b, u, font')]
        : [];
      for (const el of cands) {
        if (!el.innerText || !el.innerText.trim()) continue;
        if (isYellow(el) || el.tagName === 'MARK' || /highlight|yellow|placeholder/i.test(el.className || '')) {
          marks.push({
            text: el.innerText.trim().slice(0, 80),
            tag: el.tagName,
          });
        }
      }
    }
    // Fallback: placeholder dạng [tên …] trong textarea
    let textareaVal = '';
    const ta = document.querySelector('textarea');
    if (ta) textareaVal = ta.value || '';
    return { marks, textareaVal: textareaVal.slice(0, 400), hasCe: !!document.querySelector('[contenteditable="true"]') };
  });
  console.log('yellow probe', JSON.stringify(info).slice(0, 500));

  // Ưu tiên: click từng mark vàng trong contenteditable
  const clicked = await page.evaluate((reps) => {
    const isYellow = (el) => {
      const s = getComputedStyle(el);
      const bg = s.backgroundColor || '';
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!m) return false;
      const r = +m[1],
        g = +m[2],
        b = +m[3];
      return r > 180 && g > 150 && b < 120;
    };
    const ce = document.querySelector('[contenteditable="true"]');
    if (!ce) return { mode: 'none' };
    const els = [...ce.querySelectorAll('mark, span, strong, em, b, u, font')].filter(
      (el) =>
        el.innerText &&
        el.innerText.trim() &&
        (isYellow(el) || el.tagName === 'MARK' || /highlight|yellow|placeholder/i.test(el.className || ''))
    );
    if (!els.length) return { mode: 'ce-empty' };
    const done = [];
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      const old = (el.innerText || '').trim();
      el.scrollIntoView({ block: 'center' });
      el.click();
      const rep = reps[i] || reps[reps.length - 1] || 'UBND xã Minh Phú';
      el.textContent = rep;
      el.dispatchEvent(new InputEvent('input', { bubbles: true }));
      done.push({ from: old.slice(0, 40), to: rep });
    }
    return { mode: 'ce', done };
  }, replacements);

  if (clicked.mode === 'ce' && clicked.done?.length) {
    console.log('edited yellow marks', clicked.done);
    await sleep(600);
    return clicked;
  }

  // Fallback textarea: thay [placeholder] hoặc fill prompt hành chính
  const ta = page.locator('textarea').first();
  if (await ta.count()) {
    await point(page, ta, 300);
    await ta.click();
    const cur = await ta.inputValue().catch(() => '');
    let next = cur;
    if (/\[.+?\]/.test(cur)) {
      next = cur
        .replace(/\[[^\]]*tên[^\]]*sự[^\]]*kiện[^\]]*\]/gi, 'Ngày hội Đại đoàn kết toàn dân tộc')
        .replace(/\[[^\]]*đơn\s*vị[^\]]*\]/gi, 'UBND xã Minh Phú')
        .replace(/\[[^\]]*phong\s*trào[^\]]*\]/gi, 'Ngày hội Đại đoàn kết toàn dân tộc')
        .replace(/\[[^\]]+\]/g, (m, i) => replacements[Math.min(i, replacements.length - 1)] || m);
    } else if (!cur || cur.length < 20) {
      next = defaultPrompt;
    } else {
      next = cur
        .replace(/\[tên phong trào\]/gi, 'Ngày hội Đại đoàn kết toàn dân tộc')
        .replace(/tên sự kiện/gi, 'Ngày hội Đại đoàn kết toàn dân tộc');
      if (next === cur && !/Minh Phú/i.test(cur)) {
        next = cur.trim() + ' — UBND xã Minh Phú';
      }
    }
    // Simulate click-edit feel: select all then type
    await ta.fill(next);
    console.log('textarea edit', next.slice(0, 120));
    await sleep(500);
    return { mode: 'textarea', next: next.slice(0, 120) };
  }
  return { mode: 'fail' };
}

(async () => {
  const acc = loadAdminAccount(ROOT);
  const videoDir = path.join(OUT, 'raw-ai-studio');
  fs.mkdirSync(videoDir, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });

  const META = loadSegmentMeta();
  const byId = Object.fromEntries(META.map((m) => [m.id, m]));

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const storage = path.join(OUT, 'lumina-admin-storage.json');
  await loginAdminStorage(browser, BASE, acc, storage);

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } },
    locale: 'vi-VN',
    storageState: storage,
  });
  const page = await context.newPage();
  await enableCursorOverlay(page);

  const trimStartSec = await warmupStableHome(page, BASE);
  const timings = [];
  let slidePass = false;
  let anhPass = false;

  // A1 — Intro
  timings.push(
    await runSyncedSegment(byId.S00, async () => {
      await point(page, page.getByRole('link', { name: /^Trang chủ$/i }), 200);
      await point(page, page.locator('a[href*="/cong-cu"]').filter({ hasText: /Công cụ/i }).first(), 250);
      await point(page, navAiStudio(page), 700);
    })
  );

  // A2 — Click AI Studio
  timings.push(
    await runSyncedSegment(byId.S01, async () => {
      await point(page, navAiStudio(page), 250);
      await navAiStudio(page).click();
      await page.waitForURL(/\/ai-studio/, { timeout: 15000 });
      await sleep(800);
      await dismissPopups(page);
    })
  );

  // Hub 4 thẻ
  timings.push(
    await runSyncedSegment(byId.S02, async () => {
      await point(page, page.getByText(/^Tạo ảnh$/i).first(), 500);
      await point(page, page.getByText(/^Tạo video$/i).first(), 500);
      await point(page, page.getByText(/^Tạo nhạc$/i).first(), 500);
      await point(page, page.getByText(/^Tạo slide$/i).first(), 600);
      const recent = page.getByText(/Đã tạo gần đây/i).first();
      if (await recent.count()) await point(page, recent, 400);
    })
  );

  // Scope
  timings.push(
    await runSyncedSegment(byId.S03, async () => {
      await point(page, page.getByText(/^Tạo ảnh$/i).first(), 450);
      await point(page, page.getByText(/^Tạo slide$/i).first(), 450);
      await point(page, page.getByText(/^Tạo video$/i).first(), 400);
      await point(page, page.getByText(/^Tạo nhạc$/i).first(), 500);
    })
  );

  // B1 — Mở Tạo ảnh
  timings.push(
    await runSyncedSegment(byId.S04, async () => {
      const card = page.getByText(/^Tạo ảnh$/i).first();
      await point(page, card, 300);
      await card.click();
      await page.waitForURL(/tao-anh/i, { timeout: 15000 }).catch(() => {});
      await sleep(900);
      await dismissPopups(page);
    })
  );

  // B2 — UI
  timings.push(
    await runSyncedSegment(byId.S05, async () => {
      const taoAnh = page.getByText(/^Tạo ảnh$/i).nth(1);
      await point(page, (await taoAnh.count()) ? taoAnh : page.getByText(/Tạo ảnh với Lumina/i).first(), 350);
      await point(page, page.getByText(/^Tạo biểu đồ$/i).first(), 350);
      await point(page, page.getByText(/Tạo infographic/i).first(), 400);
      const tiLe = page.getByText(/Tỉ lệ khung hình/i).first();
      if (await tiLe.count()) await point(page, tiLe, 350);
      const phongCach = page.getByText(/^Phong cách$/i).first();
      if (await phongCach.count()) await point(page, phongCach, 350);
      await point(page, page.getByText(/Thư viện câu lệnh mẫu/i).first(), 600);
    })
  );

  // B3 — Chọn mẫu + sửa bôi vàng
  timings.push(
    await runSyncedSegment(byId.S06, async () => {
      await point(page, page.getByText(/Thư viện câu lệnh mẫu/i).first(), 350);
      const picked = await clickLibraryCard(page, /Sự kiện/);
      console.log('library card', picked || '(none)');
      await sleep(700);
      const edit = await editYellowPlaceholders(page, [
        'Ngày hội Đại đoàn kết toàn dân tộc',
        'UBND xã Minh Phú',
      ]);
      console.log('edit yellow', edit.mode);
      const tiLe = page.getByText(/Tỉ lệ khung hình/i).first();
      if (await tiLe.count()) await point(page, tiLe, 300);
    })
  );

  // B4 — Tạo ảnh (chờ AI)
  timings.push(
    await runSyncedSegment(byId.S07, async () => {
      const send = page
        .getByRole('button', { name: /^Gửi$/i })
        .or(page.locator('button[aria-label="Gửi"]'))
        .first();
      await point(page, send, 400);
      await send.click();
      const res = await waitAiResult(page, 150000, 'image');
      console.log('tao-anh result', res);
      anhPass = !!res.ok;
    })
  );

  // B5 — Giới thiệu ảnh
  timings.push(
    await runSyncedSegment(byId.S08, async () => {
      const resultImg = page.locator('img[src*="blob:"], img[alt*="ảnh"], img[src*="ai-studio"]').last();
      if (await resultImg.count()) await point(page, resultImg, 800);
      else await sleep(800);
      await pointDownloadActions(page);
      await sleep(600);
    })
  );

  // C1 — Mở Tạo slide
  timings.push(
    await runSyncedSegment(byId.S09, async () => {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(800);
      await dismissPopups(page);
      const slide = page.getByText(/^Tạo slide$/i).first();
      await point(page, slide, 500);
      await slide.click();
      await page.waitForURL(/tao-slide/i, { timeout: 15000 }).catch(() => {});
      await sleep(900);
      await dismissPopups(page);
    })
  );

  // C2 — UI slide
  timings.push(
    await runSyncedSegment(byId.S10, async () => {
      for (const lab of [/Báo cáo kết quả/i, /Giới thiệu doanh nghiệp/i, /Bài giảng/i, /Số trang slide/i, /Thư viện câu lệnh mẫu/i]) {
        const el = page.getByText(lab).first();
        if (await el.count()) await point(page, el, 320);
      }
    })
  );

  // C3 — Chọn mẫu + mô tả
  timings.push(
    await runSyncedSegment(byId.S11, async () => {
      const picked = await clickTemplateExact(page, 'Báo cáo kết quả');
      console.log('slide template', picked || '(none)');
      if (!picked) {
        const lib = await clickLibraryCard(page, /Báo cáo kết quả/);
        console.log('slide library card', lib || '(none)');
      }
      const tpl = page.getByRole('button', { name: /^Báo cáo kết quả$/i }).first();
      if (await tpl.count()) await point(page, tpl, 350);
      await sleep(900);
      const ta = page.locator('textarea').first();
      if (await ta.count()) {
        await point(page, ta, 300);
        await ta.click();
        await ta.fill(PROMPT_SLIDE);
      }
      await sleep(500);
    })
  );

  // C4 — Tạo slide + giới thiệu (PASS gate; retry trong take nếu flaky)
  timings.push(
    await runSyncedSegment(byId.S12, async () => {
      for (let attempt = 1; attempt <= 3; attempt++) {
        const send = page
          .getByRole('button', { name: /^Gửi$/i })
          .or(page.locator('button[aria-label="Gửi"]'))
          .first();
        const retryBtn = page.getByRole('button', { name: /Thử lại/i }).first();
        if (attempt > 1 && (await retryBtn.count()) && (await retryBtn.isVisible().catch(() => false))) {
          await point(page, retryBtn, 400);
          await retryBtn.click().catch(() => {});
        } else {
          await point(page, send, 400);
          await send.click().catch(() => {});
        }
        const res = await waitAiResult(page, 360000, 'slide');
        console.log(`tao-slide attempt ${attempt}`, res);
        if (res.ok) {
          slidePass = true;
          await pointDownloadActions(page);
          break;
        }
        await sleep(1500);
      }
      if (!slidePass) {
        const retry = page.getByRole('button', { name: /Thử lại/i }).first();
        if (await retry.count()) await point(page, retry, 500);
        await sleep(800);
      }
    })
  );

  // D1 — Mở Tạo video (HDSD)
  timings.push(
    await runSyncedSegment(byId.S13, async () => {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(700);
      await dismissPopups(page);
      const card = page.getByText(/^Tạo video$/i).first();
      await point(page, card, 400);
      await card.click();
      await page.waitForURL(/tao-video/i, { timeout: 15000 }).catch(() => {});
      await sleep(800);
      await dismissPopups(page);
    })
  );

  // D2 — HDSD video controls (không Gửi)
  timings.push(
    await runSyncedSegment(byId.S14, async () => {
      await point(page, page.getByText(/Tạo video với Lumina|Tạo video/i).first(), 400);
      const ta = page.locator('textarea').first();
      if (await ta.count()) await point(page, ta, 400);
      for (const lab of [/Chế độ/i, /Tỉ lệ khung hình/i, /Thời lượng/i, /Tạo cảnh tiếp theo/i]) {
        const el = page.getByText(lab).first();
        if (await el.count()) await point(page, el, 350);
      }
      await sleep(400);
    })
  );

  // E1 — Mở Tạo nhạc
  timings.push(
    await runSyncedSegment(byId.S15, async () => {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(700);
      await dismissPopups(page);
      const card = page.getByText(/^Tạo nhạc$/i).first();
      await point(page, card, 400);
      await card.click();
      await page.waitForURL(/tao-nhac/i, { timeout: 15000 }).catch(() => {});
      await sleep(800);
      await dismissPopups(page);
    })
  );

  // E2 — HDSD nhạc (chọn minh họa nhẹ, không Gửi)
  timings.push(
    await runSyncedSegment(byId.S16, async () => {
      for (const label of [/Lời hát/i, /Độ dài/i, /Thể loại/i, /Tâm trạng/i]) {
        const el = page.getByText(label).first();
        if (await el.count()) await point(page, el, 280);
      }
      const khongLoi = page.getByRole('radio', { name: /^Không lời$/i }).first();
      if (await khongLoi.count()) {
        await point(page, khongLoi, 350);
        await khongLoi.click().catch(() => {});
      }
      const lib = page.getByText(/Thư viện câu lệnh mẫu/i).first();
      if (await lib.count()) await point(page, lib, 400);
      const ta = page.locator('textarea').first();
      if (await ta.count()) await point(page, ta, 400);
      // Không nhấn Gửi
      await sleep(500);
    })
  );

  // F — Outro
  timings.push(
    await runSyncedSegment(byId.S17, async () => {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(800);
      await dismissPopups(page);
      await point(page, page.getByText(/^Tạo ảnh$/i).first(), 400);
      await point(page, page.getByText(/^Tạo slide$/i).first(), 400);
      await point(page, page.getByText(/^Tạo video$/i).first(), 350);
      await point(page, page.getByText(/^Tạo nhạc$/i).first(), 350);
      const recent = page.getByText(/Đã tạo gần đây/i).first();
      if (await recent.count()) await point(page, recent, 400);
    })
  );

  const takeReport = {
    at: new Date().toISOString(),
    anhPass,
    slidePass,
    trimStartSec,
    videoOnly: VIDEO_ONLY,
  };
  fs.writeFileSync(path.join(OUT, 'ai-studio-timings.json'), JSON.stringify(timings, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT, 'ai-studio-take-report.json'), JSON.stringify(takeReport, null, 2), 'utf8');
  console.log('TAKE REPORT', takeReport);

  const videoPath = await page.video().path();
  await context.close();
  await browser.close();
  await sleep(1500);

  const raw = path.join(OUT, 'ai-studio-RAW.webm');
  if (videoPath && fs.existsSync(videoPath)) fs.copyFileSync(videoPath, raw);
  else {
    const files = fs.readdirSync(videoDir).filter((f) => f.endsWith('.webm'));
    files.sort((a, b) => fs.statSync(path.join(videoDir, b)).mtimeMs - fs.statSync(path.join(videoDir, a)).mtimeMs);
    fs.copyFileSync(path.join(videoDir, files[0]), raw);
  }

  // Convert video-only luôn (để xem take)
  const { execFileSync } = require('child_process');
  const silent = path.join(OUT, 'Huong-dan-AI-Studio-VIDEO-ONLY.mp4');
  const ffIn = ['-y'];
  if (trimStartSec > 0.05) ffIn.push('-ss', String(trimStartSec));
  ffIn.push('-i', raw, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent);
  execFileSync('ffmpeg', ffIn, { stdio: 'inherit' });
  console.log('VIDEO-ONLY', silent);

  if (!slidePass) {
    console.error('SLIDE FAIL — không giữ take để TTS/ghép. Xem VIDEO-ONLY và chạy lại.');
    process.exit(2);
  }

  if (VIDEO_ONLY || process.env.SKIP_MUX === '1') {
    console.log('slide PASS — dừng ở VIDEO-ONLY (chờ TTS rồi mux).');
    process.exit(0);
  }

  if (!fs.existsSync(META_PATH) || !META.every((m) => m.file && fs.existsSync(m.file))) {
    console.log('slide PASS nhưng chưa có TTS đầy đủ — giữ VIDEO-ONLY. Chạy TTS rồi mux.');
    process.exit(0);
  }

  muxVideoAudio(raw, path.join(OUT, 'ai-studio-loi-thoai-thuy-trang.mp3'), path.join(OUT, 'Huong-dan-AI-Studio.mp4'), {
    trimStartSec,
    segmentsMeta: META,
    timings,
  });
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
