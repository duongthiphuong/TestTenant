#!/usr/bin/env node
/**
 * verify-output.js — kiểm đầu ra clip HDSD trước bàn giao (K-21).
 *
 * Usage:
 *   node .claude/skills/hdsd-video/scripts/verify-output.js \
 *     --mp4 path/to/Huong-dan-ten-v1.mp4 \
 *     [--audio-dir path/to/output] \
 *     [--audio-glob "ten-*.mp3"] \
 *     [--frames-dir path/to/frames] \
 *     [--expect-w 1920] [--expect-h 1080] \
 *     [--duration-skew 0.08] [--duration-skew-sec 2] \
 *     [--frame-every-sec 5] \
 *     [--banned "QA-AUTOTEST"]
 *
 * Exit: 0 = pass · !=0 = fail (in ra các lỗi).
 *
 * Phụ thuộc: ffprobe + ffmpeg trên PATH.
 * OCR khung hình: tùy chọn (đã chốt). Không có tesseract → WARN, không fail
 * trừ khi --require-ocr.
 */
'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function arg(name, def) {
  const i = process.argv.indexOf(name);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return def;
}
function flag(name) {
  return process.argv.includes(name);
}

const mp4 = arg('--mp4');
if (!mp4) {
  console.error('Thiếu --mp4');
  process.exit(2);
}
const expectW = Number(arg('--expect-w', '1920'));
const expectH = Number(arg('--expect-h', '1080'));
const skewPct = Number(arg('--duration-skew', '0.08')); // chốt: ±8%
const skewSec = Number(arg('--duration-skew-sec', '2')); // chốt: ±2s
const frameEvery = Number(arg('--frame-every-sec', '5'));
const audioDir = arg('--audio-dir', path.dirname(mp4));
const audioGlob = arg('--audio-glob', ''); // nếu trống: bỏ so duration audio
const framesDir = arg('--frames-dir', path.join(path.dirname(mp4), '_verify-frames'));
const banned = (arg('--banned', 'QA-AUTOTEST') || '').split(',').map((s) => s.trim()).filter(Boolean);
const requireOcr = flag('--require-ocr');

const errors = [];
const warns = [];

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  return r;
}

function ffprobeJson(file) {
  const r = run('ffprobe', [
    '-v', 'quiet',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    file,
  ]);
  if (r.status !== 0) {
    errors.push(`ffprobe thất bại: ${file} · ${r.stderr || r.error}`);
    return null;
  }
  try {
    return JSON.parse(r.stdout);
  } catch (e) {
    errors.push(`ffprobe JSON lỗi: ${e.message}`);
    return null;
  }
}

function durationOf(file) {
  const j = ffprobeJson(file);
  if (!j) return null;
  const d = Number(j.format?.duration);
  return Number.isFinite(d) ? d : null;
}

// --- 1) mp4 streams + resolution + duration ---
if (!fs.existsSync(mp4)) {
  errors.push(`Không thấy mp4: ${mp4}`);
} else {
  const j = ffprobeJson(mp4);
  if (j) {
    const vs = (j.streams || []).filter((s) => s.codec_type === 'video');
    const as_ = (j.streams || []).filter((s) => s.codec_type === 'audio');
    if (!vs.length) errors.push('Thiếu stream video');
    if (!as_.length) errors.push('Thiếu stream audio');
    const v = vs[0];
    if (v) {
      const w = Number(v.width);
      const h = Number(v.height);
      if (w !== expectW || h !== expectH) {
        errors.push(`Độ phân giải ${w}x${h} ≠ kỳ vọng ${expectW}x${expectH}`);
      }
    }
    const dur = Number(j.format?.duration);
    if (!(dur > 0)) errors.push('Thời lượng video ≤ 0 hoặc không đọc được');
    else console.log(`OK duration video=${dur.toFixed(2)}s`);
  }
}

// --- 2) so với tổng mp3 ---
if (audioGlob) {
  // Không phụ thuộc glob package — match đơn giản prefix-*.mp3
  let files = [];
  if (fs.existsSync(audioDir)) {
    const all = fs.readdirSync(audioDir);
    const re = new RegExp(
      '^' +
        audioGlob
          .replace(/[.+^${}()|[\]\\]/g, '\\$&')
          .replace(/\*/g, '.*') +
        '$',
      'i',
    );
    files = all.filter((f) => re.test(f)).map((f) => path.join(audioDir, f));
  }
  if (!files.length) {
    warns.push(`Không khớp audio-glob «${audioGlob}» trong ${audioDir}`);
  } else {
    let sum = 0;
    for (const f of files) {
      const d = durationOf(f);
      if (d == null) errors.push(`Không đọc duration: ${f}`);
      else sum += d;
    }
    const vid = durationOf(mp4);
    if (vid != null && sum > 0) {
      const tol = Math.max(sum * skewPct, skewSec);
      const delta = Math.abs(vid - sum);
      console.log(`OK audioSum=${sum.toFixed(2)}s video=${vid.toFixed(2)}s Δ=${delta.toFixed(2)}s tol=${tol.toFixed(2)}s`);
      if (delta > tol) {
        errors.push(`Lệch duration video vs tổng mp3: Δ=${delta.toFixed(2)}s > tol=${tol.toFixed(2)}s`);
      }
    }
  }
}

// --- 3) trích khung mỗi N giây ---
fs.mkdirSync(framesDir, { recursive: true });
const vidDur = durationOf(mp4);
if (vidDur != null && vidDur > 0) {
  const times = [];
  for (let t = 0; t < vidDur; t += frameEvery) times.push(t);
  if (times[times.length - 1] < vidDur - 0.5) times.push(Math.max(0, vidDur - 0.1));
  for (const t of times) {
    const out = path.join(framesDir, `frame-${String(Math.floor(t)).padStart(4, '0')}.jpg`);
    const r = run('ffmpeg', [
      '-y', '-ss', String(t), '-i', mp4, '-frames:v', '1', '-q:v', '3', out,
    ]);
    if (r.status !== 0) errors.push(`ffmpeg frame t=${t}: ${r.stderr?.slice(0, 200) || r.error}`);
  }
  console.log(`OK frames → ${framesDir} (${times.length} ảnh)`);

  // OCR optional
  const hasTesseract = run('tesseract', ['--version']).status === 0;
  if (!hasTesseract) {
    const msg = 'Chưa có tesseract — bỏ qua OCR chữ cấm trên frame (rà tay hoặc cài tesseract)';
    if (requireOcr) errors.push(msg);
    else warns.push(msg);
  } else {
    const frameFiles = fs.readdirSync(framesDir).filter((f) => /\.jpe?g$/i.test(f));
    for (const f of frameFiles) {
      const fp = path.join(framesDir, f);
      const r = run('tesseract', [fp, 'stdout', '-l', 'vie+eng']);
      const text = (r.stdout || '') + (r.stderr || '');
      for (const b of banned) {
        if (b && text.includes(b)) errors.push(`Frame ${f} chứa chữ cấm «${b}»`);
      }
      // Heuristic email / phone — WARN, rà tay (không fail cứng)
      if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text)) {
        warns.push(`Frame ${f}: nghi email trên hình — rà tay`);
      }
      if (/(?:\+?84|0)\d{8,10}\b/.test(text.replace(/\s/g, ''))) {
        warns.push(`Frame ${f}: nghi SĐT trên hình — rà tay`);
      }
    }
  }
}

for (const w of warns) console.warn('WARN', w);
if (errors.length) {
  console.error('FAIL');
  for (const e of errors) console.error('-', e);
  process.exit(1);
}
console.log('PASS verify-output');
process.exit(0);
