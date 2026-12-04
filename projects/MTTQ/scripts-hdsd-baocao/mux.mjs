/**
 * Ghép timeline (clip wav từng câu + silence) vào video.
 * node projects/MTTQ/scripts-hdsd-baocao/mux.mjs [video.webm]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { ffmpegBin, probeMs } from './ffmpeg-path.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUDIO = path.join(__dirname, 'audio');
const OUT = path.join(__dirname, 'out');
const ff = ffmpegBin();

const timelinePath = path.join(OUT, 'timeline.json');
if (!fs.existsSync(timelinePath)) {
  console.error('Missing', timelinePath);
  process.exit(1);
}
const { timeline, stamp } = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));

const partsDir = path.join(OUT, 'mux-parts');
fs.rmSync(partsDir, { recursive: true, force: true });
fs.mkdirSync(partsDir, { recursive: true });

const partFiles = [];
let i = 0;
for (const ev of timeline) {
  const outPart = path.join(partsDir, `p${String(i).padStart(4, '0')}.wav`);
  if (ev.type === 'silence') {
    const sec = Math.max(0.05, ev.ms / 1000);
    execFileSync(
      ff,
      ['-y', '-f', 'lavfi', '-i', `anullsrc=r=44100:cl=mono`, '-t', String(sec), outPart],
      { stdio: 'pipe' },
    );
  } else if (ev.type === 'clip') {
    const src = path.isAbsolute(ev.file) ? ev.file : path.join(AUDIO, ev.file);
    if (!fs.existsSync(src)) {
      console.error('Missing audio', src);
      process.exit(1);
    }
    execFileSync(ff, ['-y', '-i', src, '-ar', '44100', '-ac', '1', outPart], { stdio: 'pipe' });
  } else continue;
  partFiles.push(outPart);
  i++;
}

const listPath = path.join(OUT, 'mux-list.txt');
// ffmpeg concat on Windows: forward slashes
fs.writeFileSync(listPath, partFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'));
const narration = path.join(OUT, 'narration-synced.wav');
execFileSync(ff, ['-y', '-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', narration], {
  stdio: 'inherit',
});

let video = process.argv[2];
if (!video) {
  const vids = fs
    .readdirSync(OUT)
    .filter((f) => /\.(webm|mp4)$/i.test(f) && /^HDSD-BaoCao-20/i.test(f) && !/with-audio/i.test(f))
    .map((f) => ({ f, t: fs.statSync(path.join(OUT, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  if (!vids.length) {
    console.error('No source video');
    process.exit(1);
  }
  video = path.join(OUT, vids[0].f);
} else if (!path.isAbsolute(video)) {
  video = path.resolve(video);
}

let videoMp4 = video;
if (/\.webm$/i.test(video)) {
  videoMp4 = video.replace(/\.webm$/i, '.mp4');
  execFileSync(
    ff,
    ['-y', '-i', video, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'fast', '-crf', '23', '-an', videoMp4],
    { stdio: 'inherit' },
  );
}

const dest = path.join(OUT, `HDSD-BaoCao-with-audio-${stamp || Date.now()}.mp4`);
const vDur = probeMs(videoMp4) / 1000;
const aDur = probeMs(narration) / 1000;
console.log('video_s', vDur, 'audio_s', aDur);

execFileSync(
  ff,
  [
    '-y',
    '-i',
    videoMp4,
    '-i',
    narration,
    '-filter_complex',
    `[1:a]apad,atrim=0:${vDur.toFixed(3)},asetpts=PTS-STARTPTS[a]`,
    '-map',
    '0:v:0',
    '-map',
    '[a]',
    '-c:v',
    'copy',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-shortest',
    '-movflags',
    '+faststart',
    dest,
  ],
  { stdio: 'inherit' },
);

console.log('MUX_OK', dest, 'duration_s', probeMs(dest) / 1000);
fs.rmSync(partsDir, { recursive: true, force: true });
