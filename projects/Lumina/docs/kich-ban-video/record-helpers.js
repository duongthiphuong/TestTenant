'use strict';
/**
 * Helper chung cho quay video hướng dẫn Lumina.
 * Quy ước: Admin + overlay icon chuột (xem YEU-CAU-QUAY-VIDEO.md).
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function loadAdminAccount(projectRoot) {
  const raw = fs.readFileSync(path.join(projectRoot, 'account.md'), 'utf8');
  let section = null;
  const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (/^admin:/i.test(l)) {
      section = 'admin';
      acc[section] = {};
      continue;
    }
    if (/^user:/i.test(l)) {
      section = 'user';
      acc[section] = {};
      continue;
    }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    acc[section][m[1].toLowerCase()] = m[2].replace(/^<|>$/g, '').trim();
  }
  if (!acc.admin?.email || !acc.admin?.password) {
    throw new Error('Thiếu Admin email/password trong projects/Lumina/account.md');
  }
  return acc.admin;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function enableCursorOverlay(page) {
  await page.addInitScript(() => {
    const install = () => {
      if (window.__qaGuideCursorInstalled) return;
      window.__qaGuideCursorInstalled = true;

      const style = document.createElement('style');
      style.id = 'qa-guide-cursor-style';
      style.textContent = `
        #qa-guide-cursor {
          position: fixed; left: 0; top: 0; width: 32px; height: 32px;
          pointer-events: none !important; z-index: 2147483647;
          transform: translate3d(720px, 450px, 0);
          filter: drop-shadow(0 1px 2px rgba(0,0,0,.45));
          /* Không CSS transition — tránh giật chồng với mouse.move từng bước */
          transition: none;
        }
        #qa-guide-ripple {
          position: fixed; left: 0; top: 0; width: 44px; height: 44px;
          margin-left: -22px; margin-top: -22px; border-radius: 50%;
          border: 3px solid #ef4444; background: rgba(239, 68, 68, 0.18);
          pointer-events: none !important; z-index: 2147483646; opacity: 0;
        }
        #qa-guide-ripple.pulse { animation: qa-guide-ripple 0.42s ease-out; }
        @keyframes qa-guide-ripple {
          0% { opacity: 0.9; transform: scale(0.35); }
          100% { opacity: 0; transform: scale(1.45); }
        }
      `;
      (document.head || document.documentElement).appendChild(style);

      const cursor = document.createElement('div');
      cursor.id = 'qa-guide-cursor';
      cursor.innerHTML = `<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M4 3 L4 24 L10.5 18.5 L15 28 L18.5 26.5 L14 17 L22 17 Z"
          fill="#ffffff" stroke="#111827" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
      document.documentElement.appendChild(cursor);

      const ripple = document.createElement('div');
      ripple.id = 'qa-guide-ripple';
      document.documentElement.appendChild(ripple);

      const moveTo = (x, y) => {
        const scale = cursor.classList.contains('is-down') ? ' scale(0.88)' : '';
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0)${scale}`;
      };

      window.addEventListener('mousemove', (e) => moveTo(e.clientX, e.clientY), true);
      window.addEventListener(
        'mousedown',
        (e) => {
          moveTo(e.clientX, e.clientY);
          cursor.classList.add('is-down');
          ripple.style.left = `${e.clientX}px`;
          ripple.style.top = `${e.clientY}px`;
          ripple.classList.remove('pulse');
          void ripple.offsetWidth;
          ripple.classList.add('pulse');
        },
        true
      );
      window.addEventListener('mouseup', () => cursor.classList.remove('is-down'), true);
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', install, { once: true });
    } else {
      install();
    }
  });
}

async function point(page, loc, ms = 180) {
  try {
    await loc.scrollIntoViewIfNeeded({ timeout: 5000 });
    await loc.waitFor({ state: 'visible', timeout: 8000 });
    const box = await loc.boundingBox();
    // steps thấp hơn → chuột tới chỗ click nhanh, khớp lời thoại hơn
    if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
  } catch (e) {
    console.warn('point warn:', e.message || e);
  }
  await sleep(ms);
}

/**
 * Warmup trước cảnh thoại đầu: vào trang ổn định, đặt chuột giữa màn, giữ tĩnh.
 * Trả về số giây warmup để mux cắt đầu clip (chống giật/lag).
 */
async function warmupStableHome(page, baseUrl) {
  const t0 = Date.now();
  await page.goto(`${baseUrl}/trang-chu`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  await sleep(800);
  await dismissPopups(page);
  await page
    .locator('a[href*="/cong-cu"]')
    .filter({ hasText: /Công cụ/i })
    .first()
    .waitFor({ state: 'visible', timeout: 20000 });
  await page.mouse.move(720, 450, { steps: 1 });
  await sleep(1600);
  const sec = (Date.now() - t0) / 1000;
  console.log(`warmup stable home ${sec.toFixed(2)}s`);
  return sec;
}

async function dismissPopups(page) {
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole('button', { name: /^(Đóng|Bỏ qua|Skip|OK|Đã hiểu)$/i })
      .first()
      .click({ timeout: 800 })
      .catch(() => {});
    await sleep(150);
  }
}

async function holdForSegment(seg, actionMsAlreadySpent) {
  const need = Math.max(0, seg.duration * 1000 - actionMsAlreadySpent);
  console.log(`hold ${seg.id} +${(need / 1000).toFixed(2)}s (audio ${seg.duration.toFixed(2)}s)`);
  await sleep(need);
}

/**
 * Chạy 1 cảnh đồng bộ «nói ↔ làm cùng lúc»:
 * - Bắt đầu action ngay khi đoạn thoại bắt đầu (không để nói xong mới làm).
 * - Nếu action ngắn hơn audio → giữ màn hình đến hết câu.
 * - Nếu action dài hơn audio (chờ quét/AI) → ghi padSilenceSec để mux chèn silence
 *   ĐÚNG chỗ đó (không dồn silence cuối file — tránh lời chạy trước hình).
 */
async function runSyncedSegment(seg, actionFn) {
  if (!seg) throw new Error('Thiếu segment meta — chạy TTS trước');
  const audioMs = Math.max(0, Number(seg.duration) || 0) * 1000;
  const t0 = Date.now();
  await actionFn();
  const spent = Date.now() - t0;
  if (spent < audioMs) {
    await sleep(audioMs - spent);
    const wallSec = audioMs / 1000;
    console.log(`sync ${seg.id} action=${(spent / 1000).toFixed(2)}s audio=${seg.duration.toFixed(2)}s pad=0`);
    return { id: seg.id, audioSec: seg.duration, wallSec, padSilenceSec: 0 };
  }
  const padSilenceSec = (spent - audioMs) / 1000;
  console.log(
    `sync ${seg.id} action=${(spent / 1000).toFixed(2)}s audio=${seg.duration.toFixed(2)}s pad=${padSilenceSec.toFixed(2)}s (chờ AI/quét)`
  );
  return { id: seg.id, audioSec: seg.duration, wallSec: spent / 1000, padSilenceSec };
}

/** Ghép mp3 từng đoạn + silence đúng chỗ chờ, để audio timeline = video timeline. */
function buildPaddedNarration(segmentsMeta, timings, outMp3) {
  const dir = path.dirname(outMp3);
  const listPath = path.join(dir, path.basename(outMp3, path.extname(outMp3)) + '-padded-concat.txt');
  const lines = [];
  const byId = Object.fromEntries((timings || []).map((t) => [t.id, t]));
  for (const seg of segmentsMeta) {
    const file = seg.file;
    if (!file || !fs.existsSync(file)) throw new Error('Thiếu audio segment: ' + (seg.id || file));
    lines.push(`file '${String(file).replace(/\\/g, '/')}'`);
    const pad = Math.max(0, Number(byId[seg.id]?.padSilenceSec) || 0);
    if (pad > 0.05) {
      const sil = path.join(dir, `_silence_${seg.id}_${Math.round(pad * 1000)}.mp3`);
      execFileSync(
        'ffmpeg',
        ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-b:a', '128k', sil],
        { stdio: 'pipe' }
      );
      lines.push(`file '${sil.replace(/\\/g, '/')}'`);
      console.log(`audio pad after ${seg.id}: ${pad.toFixed(2)}s`);
    }
  }
  fs.writeFileSync(listPath, lines.join('\n'), 'utf8');
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', outMp3], {
    stdio: 'inherit',
  });
  console.log('padded narration', outMp3, 'dur', ffprobeDuration(outMp3).toFixed(2));
  return outMp3;
}

async function waitFileScan(page, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(body)) {
      await sleep(600);
      const b2 = await page.locator('body').innerText();
      if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(b2)) return Date.now() - start;
    }
    await sleep(700);
  }
  return timeoutMs;
}

async function waitToolResult(page, timeoutMs = 180000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/Chưa có kết quả/i.test(body) && !/đang (soạn|xử lý|phân tích|lập|tạo)/i.test(body) && /Sao chép|Word|Kết quả/i.test(body)) {
      await sleep(800);
      return Date.now() - start;
    }
    await sleep(1000);
  }
  return timeoutMs;
}

async function loginAdminStorage(browser, baseUrl, acc, storagePath) {
  const prep = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    locale: 'vi-VN',
  });
  const page = await prep.newPage();
  await page.goto(`${baseUrl}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await page.getByTestId('auth-submit').click();
  await sleep(3500);
  await page.waitForURL(/trang-chu|cong-cu|ai-studio/i, { timeout: 20000 }).catch(() => {});
  await prep.storageState({ path: storagePath });
  await prep.close();
  console.log('Login role: Admin — storage saved');
}

function ffprobeDuration(file) {
  return Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file], {
      encoding: 'utf8',
    }).trim()
  );
}

function muxVideoAudio(rawWebm, audioMp3, finalMp4, opts = {}) {
  const trimStart = Math.max(0, Number(opts.trimStartSec) || 0);
  const silent = finalMp4.replace(/\.mp4$/i, '-VIDEO-ONLY.mp4');
  const ffIn = ['-y'];
  if (trimStart > 0.05) {
    ffIn.push('-ss', String(trimStart));
    console.log('trim video start', trimStart.toFixed(2), 's (warmup)');
  }
  ffIn.push('-i', rawWebm, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent);
  execFileSync('ffmpeg', ffIn, { stdio: 'inherit' });

  let narr = audioMp3;
  if (opts.segmentsMeta && opts.timings) {
    narr = finalMp4.replace(/\.mp4$/i, '-NARRATION-PADDED.mp3');
    buildPaddedNarration(opts.segmentsMeta, opts.timings, narr);
  }

  const vDur = ffprobeDuration(silent);
  const aDur = ffprobeDuration(narr);
  console.log('video', vDur, 'audio', aDur, '(padded timeline)');
  // Sau khi pad đúng chỗ, lệch còn lại chỉ tinh chỉnh cuối (±0.3s).
  const padV = Math.max(0, aDur - vDur + 0.05);
  const padA = Math.max(0, vDur - aDur + 0.05);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      silent,
      '-i',
      narr,
      '-filter_complex',
      `[0:v]tpad=stop_mode=clone:stop_duration=${padV}[v];[1:a]apad=pad_dur=${padA}[a]`,
      '-map',
      '[v]',
      '-map',
      '[a]',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      '-t',
      String(Math.max(vDur, aDur) + 0.15),
      finalMp4,
    ],
    { stdio: 'inherit' }
  );
  console.log('FINAL', finalMp4);
  return finalMp4;
}

/** Đọc text thô từ .docx (không cần Word/mammoth). */
function extractDocxText(docxPath) {
  const tmp = path.join(path.dirname(docxPath), `_docx_${Date.now()}`);
  fs.mkdirSync(tmp, { recursive: true });
  const zipPath = path.join(tmp, 'doc.zip');
  fs.copyFileSync(docxPath, zipPath);
  execFileSync(
    'powershell',
    ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${path.join(tmp, 'unz').replace(/'/g, "''")}' -Force`],
    { stdio: 'pipe' }
  );
  const xmlPath = path.join(tmp, 'unz', 'word', 'document.xml');
  if (!fs.existsSync(xmlPath)) throw new Error('Không đọc được document.xml từ ' + docxPath);
  const xml = fs.readFileSync(xmlPath, 'utf8');
  return xml
    .replace(/<w:tab\/>/g, '\t')
    .replace(/<w:br\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function buildWordPreviewHtml(title, fileName, docText) {
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"/>
<title>${esc(title)}</title>
<style>
  body{margin:0;font-family:"Segoe UI",Arial,sans-serif;background:#e8eef5;color:#111}
  .bar{background:#1f4e79;color:#fff;padding:14px 22px;font-size:18px}
  .bar small{opacity:.85;display:block;margin-top:4px;font-size:13px}
  .sheet{max-width:900px;margin:24px auto;background:#fff;padding:40px 48px;min-height:70vh;
    box-shadow:0 8px 24px rgba(0,0,0,.12);white-space:pre-wrap;line-height:1.55;font-size:15px}
  .badge{display:inline-block;background:#e01018;color:#fff;border-radius:999px;padding:2px 10px;font-size:12px;margin-left:8px}
</style></head><body>
<div class="bar">File Word đã xuất <span class="badge">đối chiếu</span>
<small>${esc(fileName)}</small></div>
<div class="sheet">${esc(docText)}</div>
</body></html>`;
}

module.exports = {
  loadAdminAccount,
  enableCursorOverlay,
  sleep,
  point,
  warmupStableHome,
  dismissPopups,
  holdForSegment,
  runSyncedSegment,
  buildPaddedNarration,
  waitFileScan,
  waitToolResult,
  loginAdminStorage,
  ffprobeDuration,
  muxVideoAudio,
  extractDocxText,
  buildWordPreviewHtml,
};
