import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const CANDIDATES = [
  process.env.FFMPEG_PATH,
  'ffmpeg',
  String.raw`C:\Users\menhd\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe`,
];

export function ffmpegBin() {
  for (const c of CANDIDATES) {
    if (!c) continue;
    if (c === 'ffmpeg') {
      try {
        execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
        return 'ffmpeg';
      } catch {
        continue;
      }
    }
    if (fs.existsSync(c)) return c;
  }
  throw new Error('ffmpeg not found — set FFMPEG_PATH');
}

export function ffprobeBin() {
  const ff = ffmpegBin();
  if (ff === 'ffmpeg') return 'ffprobe';
  const probe = path.join(path.dirname(ff), 'ffprobe.exe');
  if (fs.existsSync(probe)) return probe;
  return path.join(path.dirname(ff), 'ffprobe');
}

export function probeMs(file) {
  const out = execFileSync(
    ffprobeBin(),
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file],
    { encoding: 'utf8' },
  );
  return Math.round(parseFloat(out) * 1000);
}
