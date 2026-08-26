/** Lớp bọc adb. Mọi chỗ cần nói chuyện với máy ảo đều đi qua đây, không gọi adb rải rác. */
import { execFileSync } from 'node:child_process';
import { ADB, UDID } from '../../config/device.js';

/** Chạy adb có pin -s <udid>. Luôn pin, không có ngoại lệ — xem chú thích UDID ở device.js. */
export function adb(args, { timeout = 30000 } = {}) {
  return execFileSync(ADB, ['-s', UDID, ...args], {
    encoding: 'utf8',
    timeout,
    maxBuffer: 32 * 1024 * 1024,
  }).trim();
}

/** Chạy adb KHÔNG pin device (dùng cho `devices`, `version`). */
export function adbGlobal(args, { timeout = 30000 } = {}) {
  return execFileSync(ADB, args, { encoding: 'utf8', timeout }).trim();
}

export const shell = (cmd) => adb(['shell', cmd]);
export const getprop = (key) => shell(`getprop ${key}`);

export function adbVersion() {
  const out = adbGlobal(['version']);
  return out.split('\n').find((l) => l.includes('Version'))?.trim() ?? out.split('\n')[0];
}

/**
 * Danh sách transport. MuMu trả nhiều dòng cho cùng một máy — hàm này giữ nguyên
 * để cổng môi trường nhìn thấy sự thật đó, không lọc bớt cho đẹp.
 */
export function devices() {
  return adbGlobal(['devices', '-l'])
    .split('\n')
    .slice(1)
    .filter(Boolean)
    .map((line) => {
      const [serial, state, ...rest] = line.trim().split(/\s+/);
      return { serial, state, detail: rest.join(' ') };
    });
}

/** versionName / versionCode của app — bắt buộc có trong dấu vân tay báo cáo. */
export function appVersion(pkg) {
  const dump = shell(`dumpsys package ${pkg}`);
  return {
    versionName: /versionName=(\S+)/.exec(dump)?.[1] ?? null,
    versionCode: /versionCode=(\d+)/.exec(dump)?.[1] ?? null,
    primaryCpuAbi: /primaryCpuAbi=(\S+)/.exec(dump)?.[1] ?? null,
    lastUpdateTime: /lastUpdateTime=(.+)/.exec(dump)?.[1]?.trim() ?? null,
  };
}

/**
 * Activity đang ở foreground. Dùng để xác nhận đúng app trước khi chấm điểm —
 * không thì hoàn toàn có thể assert trúng màn hình của app khác.
 */
export function currentFocus() {
  return /mCurrentFocus=Window\{[^}]*?\s(\S+)\}/.exec(shell('dumpsys window'))?.[1] ?? null;
}

export const clearLogcat = () => adb(['logcat', '-c']);
export const dumpLogcat = () => adb(['logcat', '-d', '-v', 'time']);

if (process.argv[2] === 'devices') {
  console.log(adbVersion());
  console.table(devices());
}
