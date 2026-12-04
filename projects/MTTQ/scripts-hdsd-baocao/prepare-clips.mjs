/**
 * Cắt scene mp3 thành clip từng câu bằng silencedetect (không cắt giữa từ).
 * Fallback: tỉ lệ ký tự nếu số khoảng lặng không khớp.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { ffmpegBin, probeMs } from './ffmpeg-path.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO = path.join(__dirname, 'audio');
const THOAI = path.join(__dirname, 'thoai');
const CLIPS = path.join(AUDIO, 'clips');
fs.mkdirSync(CLIPS, { recursive: true });

const SCENE_AUDIO = {
  '0': '00-intro.mp3',
  '1': '01-mo-hop-thu.mp3',
  '2': '02-bon-tab.mp3',
  '3a': '03a-bo-loc.mp3',
  '3b': '03b-bo-loc.mp3',
  '4a': '04a-sinh.mp3',
  '4b': '04b-sinh.mp3',
  '5': '05-upload.mp3',
  '6': '06-gui.mp3',
  '8': '08-outro.mp3',
};

function noteFor(scene, lineIdx) {
  if (scene === '3a') return `3.${lineIdx + 1}`;
  if (scene === '3b') return `3.${lineIdx + 7}`; // 3.7 … 3.15
  if (scene === '4a') return `4.${lineIdx + 1}`;
  if (scene === '4b') return `4.${lineIdx + 7}`;
  return `${scene}.${lineIdx + 1}`;
}

/** @returns {{start:number,dur:number}[]} */
function silenceSpans(file) {
  const ff = ffmpegBin();
  const r = spawnSync(
    ff,
    ['-i', file, '-af', 'silencedetect=noise=-40dB:d=0.15', '-f', 'null', '-'],
    { encoding: 'utf8' },
  );
  const stderr = `${r.stderr || ''}${r.stdout || ''}`;
  const spans = [];
  let cur = null;
  for (const line of stderr.split(/\r?\n/)) {
    const s = line.match(/silence_start:\s*([0-9.]+)/);
    if (s) cur = { start: parseFloat(s[1]), dur: 0 };
    const e = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
    if (e && cur) {
      cur.dur = parseFloat(e[2]);
      spans.push(cur);
      cur = null;
    }
  }
  return spans;
}

/**
 * Cắt tại khoảng lặng thật, mốc theo tỉ lệ ký tự từng câu.
 * Tránh cắt sát cuối file (đoạn cuối bị cụt / mất chữ).
 */
function pickCuts(spans, totalSec, weights) {
  const nLines = weights.length;
  const need = nLines - 1;
  if (need <= 0) return [];
  const sum = weights.reduce((a, b) => a + b, 0);
  const pool = spans
    .filter((s) => s.dur >= 0.28 && s.start > 0.45 && s.start < totalSec - 1.4)
    .sort((a, b) => b.dur - a.dur || a.start - b.start);

  if (pool.length < need) return null;

  const chosen = [];
  let prev = 0;
  let cum = 0;
  for (let i = 0; i < need; i++) {
    cum += weights[i];
    const target = (cum / sum) * totalSec;
    let best = null;
    let bestScore = Infinity;
    for (const s of pool) {
      if (s.start <= prev + 0.7) continue;
      if (chosen.includes(s.start)) continue;
      // ưu tiên gần mốc + khoảng lặng dài
      const score = Math.abs(s.start - target) - Math.min(s.dur, 0.9) * 0.35;
      if (score < bestScore) {
        bestScore = score;
        best = s.start;
      }
    }
    if (best == null) return null;
    chosen.push(best);
    prev = best;
  }
  return chosen;
}

function splitRanges(totalSec, weights, spans) {
  const cuts = pickCuts(spans, totalSec, weights);
  if (!cuts || cuts.length !== weights.length - 1) return null;
  const ranges = [];
  let from = 0;
  for (const cut of cuts) {
    ranges.push([from, cut]);
    from = cut;
  }
  ranges.push([from, totalSec]);
  // bảo toàn đoạn cuối ≥ 1.2s
  const last = ranges[ranges.length - 1];
  if (last[1] - last[0] < 1.2 && ranges.length > 1) return null;
  return ranges;
}

const ff = ffmpegBin();
const manifest = {};

for (const [scene, mp3] of Object.entries(SCENE_AUDIO)) {
  const src = path.join(AUDIO, mp3);
  const txtPath = path.join(THOAI, mp3.replace(/\.mp3$/, '.txt'));
  if (!fs.existsSync(src) || !fs.existsSync(txtPath)) {
    console.warn('skip missing', scene);
    continue;
  }
  const lines = fs
    .readFileSync(txtPath, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const totalMs = probeMs(src);
  const totalSec = totalMs / 1000;
  const weights = lines.map((l) => Math.max(1, l.replace(/\s+/g, ' ').length));
  const sil = silenceSpans(src);
  let ranges = splitRanges(totalSec, weights, sil);
  let mode = 'silence';
  if (!ranges) {
    mode = 'chars';
    const sum = weights.reduce((a, b) => a + b, 0);
    ranges = [];
    let cursor = 0;
    lines.forEach((_, i) => {
      const isLast = i === lines.length - 1;
      const dur = isLast ? totalSec - cursor : (weights[i] / sum) * totalSec;
      ranges.push([cursor, cursor + dur]);
      cursor += dur;
    });
  }

  const dir = path.join(CLIPS, scene);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  lines.forEach((text, i) => {
    const [from, to] = ranges[i];
    let dur = Math.max(0.25, to - from);
    // trim nhẹ đầu/cuối khoảng lặng thừa (giữ 80ms pad)
    const pad = 0.05;
    const ss = Math.max(0, from);
    const out = path.join(dir, `${String(i + 1).padStart(2, '0')}.wav`);
    execFileSync(
      ff,
      ['-y', '-ss', ss.toFixed(3), '-t', dur.toFixed(3), '-i', src, '-ar', '44100', '-ac', '1', out],
      { stdio: 'pipe' },
    );
    const note = noteFor(scene, i);
    const realMs = probeMs(out);
    manifest[note] = { file: path.relative(AUDIO, out).replace(/\\/g, '/'), ms: realMs, scene, text };
    console.log(`${note} [${mode}] ${realMs}ms — ${text.slice(0, 52)}`);
  });
}

fs.writeFileSync(path.join(__dirname, 'clips-manifest.json'), JSON.stringify(manifest, null, 2));
console.log('CLIPS_OK', Object.keys(manifest).length);
