'use strict';
/**
 * TTS Thùy Trang dùng everai-auth.json (không cần EVERAI_EMAIL).
 * Usage: node tts-thuy-trang-auth.js segments-ho-so-kien-nghi.json
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createRequire } = require('module');
const { chromium } = createRequire(path.join(__dirname, '../../automation/playwright/package.json'))('playwright');

const OUT = path.join(__dirname, 'output');
const AUTH = path.join(__dirname, '../../../Lumina/automation/_video-tools/everai-auth.json');
const SEG_FILE = process.argv[2];
if (!SEG_FILE) {
  console.error('Usage: node tts-thuy-trang-auth.js <segments-xxx.json>');
  process.exit(1);
}
if (!fs.existsSync(AUTH)) {
  console.error('Thiếu everai-auth.json — chạy wait-everai-real-chrome ở Lumina/_video-tools');
  process.exit(1);
}
const crypto = require('crypto');
const SEGMENTS = JSON.parse(fs.readFileSync(path.resolve(__dirname, SEG_FILE), 'utf8'));
const PREFIX = path.basename(SEG_FILE, '.json').replace(/^segments-/, '');
fs.mkdirSync(OUT, { recursive: true });
const META_PATH = path.join(OUT, `${PREFIX}-segments-meta.json`);
/** Khi PREFIX đổi (phan-1…), vẫn reuse mp3 + meta từ pack gốc nếu textHash khớp — tránh đốt credit */
const REUSE_PREFIXES = [PREFIX, 'ho-so-kien-nghi', 'ho-so-kien-nghi-phan-1', 'ho-so-kien-nghi-phan-2'].filter(
  (v, i, a) => a.indexOf(v) === i,
);

function textHash(text) {
  return crypto.createHash('sha256').update(String(text || ''), 'utf8').digest('hex').slice(0, 16);
}

const prevMetaById = (() => {
  const map = {};
  for (const pref of REUSE_PREFIXES) {
    const p = path.join(OUT, `${pref}-segments-meta.json`);
    try {
      if (!fs.existsSync(p)) continue;
      const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
      for (const m of arr || []) {
        if (m?.id && !map[m.id]) map[m.id] = m;
      }
    } catch (_) {}
  }
  return map;
})();
/** Reuse theo textHash khi id đổi (vd phan-2 02 ← full 30) */
const prevMetaByHash = (() => {
  const map = {};
  for (const pref of REUSE_PREFIXES) {
    const p = path.join(OUT, `${pref}-segments-meta.json`);
    try {
      if (!fs.existsSync(p)) continue;
      const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
      for (const m of arr || []) {
        const h = m?.textHash || (m?.text ? textHash(m.text) : null);
        if (h && !map[h]) map[h] = { ...m, _pref: pref };
      }
    } catch (_) {}
  }
  return map;
})();

function isGoodMp3(buf) {
  if (!buf || buf.length < 1000) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true;
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true;
  return false;
}
function ffprobeDuration(file) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nk=1:nw=1', file],
    { encoding: 'utf8' },
  );
  return Number(out.trim()) || 0;
}

async function selectThuyTrang(page) {
  for (let i = 1; i <= 6; i++) {
    await page.evaluate(() => {
      try {
        if (typeof setSpeakerId === 'function') {
          setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb');
          return;
        }
      } catch (_) {}
      const name = [...document.querySelectorAll('.speaker-name')].find((e) =>
        /^Thùy Trang$/i.test((e.textContent || '').trim()),
      );
      if (!name) return;
      (name.closest('.speaker-element') || name).click();
    });
    await page.waitForTimeout(1000);
    const ok = await page.evaluate(() => /Thùy Trang/i.test(document.body.innerText.slice(0, 400)));
    console.log('select Thùy Trang', i, ok);
    if (ok) return;
  }
  throw new Error('Chưa chọn được Thùy Trang');
}

async function dismissSwal(page) {
  for (let i = 0; i < 3; i++) {
    const swal = page.locator('.swal2-container');
    if (!(await swal.count()) || !(await swal.first().isVisible().catch(() => false))) break;
    await page.locator('.swal2-confirm, .swal2-close, button:has-text("OK"), button:has-text("Đóng")').first().click({ force: true }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(400);
  }
}

async function fillText(page, text) {
  await dismissSwal(page);
  if (await page.locator('#inputText').count()) {
    await page.fill('#inputText', text);
    return;
  }
  const input = page.locator('[contenteditable="true"], textarea').first();
  await input.click({ timeout: 10000, force: true });
  await page.keyboard.press('Control+A');
  await page.keyboard.insertText(text);
}

async function createAndDownload(page, context, outFile, text, speed = 1) {
  await dismissSwal(page);
  await page.evaluate(() => {
    try {
      if (typeof setSpeakerId === 'function') setSpeakerId('speakervi_female_thuytrang_mb', 'vi_female_thuytrang_mb');
    } catch (_) {}
  });
  const csrf =
    (await page.locator('input[name=csrfmiddlewaretoken]').inputValue().catch(() => '')) ||
    (await page.evaluate(() => {
      const m = document.cookie.match(/csrftoken=([^;]+)/);
      return m ? m[1] : '';
    }));
  const speedStr = String(Number(speed) > 0 ? Number(speed) : 1);
  const create = await context.request.post('https://www.everai.vn/text-to-speech/create-request', {
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrf,
      'X-Requested-With': 'XMLHttpRequest',
      Referer: 'https://www.everai.vn/text-to-speech',
      Origin: 'https://www.everai.vn',
    },
    data: {
      input_text: text,
      audio_type: 'mp3',
      speed: speedStr,
      pitch: '1.0',
      volume: '100',
      bitrate: '128 kbps',
      speaker_id: 'vi_female_thuytrang_mb',
    },
  });
  const raw = await create.text();
  let j = null;
  try {
    j = JSON.parse(raw);
  } catch (_) {}
  const requestId = j?.request_id || j?.result?.request_id;
  if (!requestId) {
    const msg = raw.slice(0, 240);
    if (j?.error_code === 422 || /422|không đủ credit|credit/i.test(msg)) {
      const err = new Error('EVERAI_CREDIT_EXHAUSTED: ' + msg + ' — DỪNG, không fallback Google');
      err.code = 422;
      throw err;
    }
    if (/429|giới hạn|limit/i.test(msg) || j?.error_code === 429) {
      const err = new Error('RATE_LIMIT: ' + msg);
      err.code = 429;
      throw err;
    }
    throw new Error('create-request fail: ' + msg);
  }
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(1500);
    const st = await context.request.get(
      `https://www.everai.vn/text-to-speech/get-request?request_id=${requestId}`,
    );
    const txt = await st.text();
    let pj = null;
    try {
      pj = JSON.parse(txt);
    } catch (_) {}
    const url =
      pj?.audio_link ||
      pj?.result?.audio_link ||
      pj?.download_url ||
      (i >= 2 ? `https://www.everai.vn/text-to-speech/download?request_id=${requestId}` : null);
    if (i % 4 === 0) console.log('poll', i, txt.slice(0, 160));
    if (!url) continue;
    const dl = await context.request.get(url);
    const buf = Buffer.from(await dl.body());
    if (isGoodMp3(buf)) {
      fs.writeFileSync(outFile, buf);
      return;
    }
  }
  throw new Error('TTS timeout ' + outFile + ' rid=' + requestId);
}

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    storageState: AUTH,
    acceptDownloads: true,
    locale: 'vi-VN',
    viewport: { width: 1400, height: 900 },
  });
  const page = await context.newPage();
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2500);
  // probe auth
  const body = await page.locator('body').innerText();
  if (/đăng nhập|login/i.test(body.slice(0, 200)) && !/Thùy Trang|Free|TẠO AUDIO/i.test(body)) {
    throw new Error('everai-auth hết hạn — cần login lại Chrome CDP');
  }
  await selectThuyTrang(page);
  console.log('CONFIRMED speaker attempt done');

  const meta = [];
  let prevHash = null;
  let nReuse = 0;
  let nGen = 0;
  for (const seg of SEGMENTS) {
    const outFile = path.join(OUT, `${PREFIX}-${seg.id}.mp3`);
    const th = textHash(seg.text);
    console.log('===', seg.id, seg.text.slice(0, 40));
    // Copy từ prefix cũ nếu text khớp (cùng id hoặc cùng textHash) và file hiện thiếu
    if (!fs.existsSync(outFile) || !isGoodMp3(fs.readFileSync(outFile))) {
      const old = prevMetaById[seg.id];
      const byHash = prevMetaByHash[th];
      const textOk = (old && (old.textHash === th || old.text === seg.text)) || !!byHash;
      if (textOk) {
        // Ưu tiên file khớp textHash — cấm copy cùng id khi lời thoại khác (phan-2 02 ≠ full 02)
        const candidates = [];
        if (byHash?.file) {
          const f = path.isAbsolute(byHash.file) ? byHash.file : path.join(OUT, path.basename(byHash.file));
          candidates.push(f);
          if (byHash.id && byHash._pref) candidates.push(path.join(OUT, `${byHash._pref}-${byHash.id}.mp3`));
        }
        if (old && (old.textHash === th || old.text === seg.text)) {
          if (old.file) {
            const f = path.isAbsolute(old.file) ? old.file : path.join(OUT, path.basename(old.file));
            candidates.push(f);
          }
          for (const pref of REUSE_PREFIXES) {
            candidates.push(path.join(OUT, `${pref}-${seg.id}.mp3`));
          }
        }
        for (const cand of candidates) {
          if (!cand || cand === outFile) continue;
          if (fs.existsSync(cand) && isGoodMp3(fs.readFileSync(cand))) {
            let sr = 0;
            try {
              sr = Number(
                execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'default=nk=1:nw=1', cand], {
                  encoding: 'utf8',
                }).trim(),
              );
            } catch (_) {}
            if (sr && sr < 40000) continue;
            fs.copyFileSync(cand, outFile);
            console.log('copy-reuse', path.basename(cand), '→', path.basename(outFile));
            break;
          }
        }
      }
    }
    if (fs.existsSync(outFile) && isGoodMp3(fs.readFileSync(outFile))) {
      // EverAI Thùy Trang = 44.1kHz/128k; Google gtrans = 24kHz/64k — cấm reuse giọng ngoài
      let sr = 0;
      try {
        sr = Number(
          execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'default=nk=1:nw=1', outFile], {
            encoding: 'utf8',
          }).trim(),
        );
      } catch (_) {}
      const old = prevMetaById[seg.id];
      const byHash = prevMetaByHash[th];
      const textOk =
        (old && (old.textHash === th || old.text === seg.text)) || !!byHash || (!old && !byHash);
      if (sr && sr < 40000) {
        console.warn('reject non-EverAI sample_rate', sr, seg.id, '— TTS lại');
        fs.unlinkSync(outFile);
      } else if (old && !textOk && !byHash) {
        console.warn('stale text', seg.id, '— TTS lại (tiết kiệm: chỉ đoạn này)');
        fs.unlinkSync(outFile);
      } else {
        const buf = fs.readFileSync(outFile);
        const hash = crypto.createHash('sha1').update(buf).digest('hex');
        if (prevHash && hash === prevHash) {
          console.warn('reuse file trùng audio hash — TTS lại', seg.id);
          fs.unlinkSync(outFile);
        } else {
          const duration = ffprobeDuration(outFile);
          meta.push({ ...seg, file: outFile, duration, textHash: th });
          prevHash = hash;
          nReuse += 1;
          console.log('reuse', duration.toFixed(2), 'sr', sr || '?', textOk ? 'textOk' : 'no-meta-assume-ok');
          continue;
        }
      }
    }
    await dismissSwal(page);
    await selectThuyTrang(page);
    let okDup = false;
    for (let attempt = 1; attempt <= 6 && !okDup; attempt++) {
      const text = seg.text + (attempt > 1 ? ' ' : '');
      if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
      try {
        await createAndDownload(page, context, outFile, text, seg.speed ?? 1);
      } catch (e) {
        if (e.code === 429 || /RATE_LIMIT|429|giới hạn/i.test(String(e.message || e))) {
          const waitMs = Math.min(120000, 15000 * attempt);
          console.warn(`429 rate limit ${seg.id} — chờ ${Math.round(waitMs / 1000)}s (lần ${attempt}/6)`);
          await page.waitForTimeout(waitMs);
          continue;
        }
        throw e;
      }
      const buf = fs.readFileSync(outFile);
      const hash = crypto.createHash('sha1').update(buf).digest('hex');
      if (prevHash && hash === prevHash) {
        console.warn(`WARN ${seg.id} trùng hash — thử lại ${attempt}/6`);
        continue;
      }
      okDup = true;
      prevHash = hash;
      const duration = ffprobeDuration(outFile);
      meta.push({ ...seg, file: outFile, duration, textHash: th });
      nGen += 1;
      console.log('ok', duration.toFixed(2));
    }
    if (!okDup) throw new Error(`TTS ${seg.id} thất bại sau nhiều lần (429/trùng hash)`);
    await page.waitForTimeout(1200);
  }
  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2));
  const list = path.join(OUT, `${PREFIX}-concat.txt`);
  fs.writeFileSync(list, meta.map((m) => `file '${m.file.replace(/\\/g, '/')}'`).join('\n'));
  const full = path.join(OUT, `${PREFIX}-loi-thoai-thuy-trang.mp3`);
  execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', full], { stdio: 'inherit' });
  console.log('DONE', full, 'total', meta.reduce((s, m) => s + m.duration, 0).toFixed(2), `reuse ${nReuse} gen ${nGen}`);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
