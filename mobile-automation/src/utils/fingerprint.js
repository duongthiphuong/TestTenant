/**
 * `E-02` — dấu vân tay môi trường.
 *
 * Luật: "mọi báo cáo phải có dấu vân tay môi trường ở đầu file: URL đã bắn vào ·
 * commit/phiên bản · thời điểm · tài khoản (alias)".
 *
 * Với mobile, "URL đã bắn vào" = udid + package + versionCode. Không có nó thì
 * ba tháng sau đọc lại báo cáo không ai biết nó đo bản build nào.
 */
import { execSync } from 'node:child_process';
import { APP, UDID, ANDROID_HOME } from '../../config/device.js';
import { adbVersion, appVersion, devices, getprop } from './adb.js';

function gitCommit() {
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

export function collect({ accountAlias = null } = {}) {
  const app = appVersion(APP.package);
  return {
    thoiDiem: new Date().toISOString(),
    udid: UDID,
    transportsThayDuoc: devices().map((d) => `${d.serial}(${d.state})`),
    thietBi: {
      model: getprop('ro.product.model'),
      androidVersion: getprop('ro.build.version.release'),
      sdk: getprop('ro.build.version.sdk'),
      abi: getprop('ro.product.cpu.abi'),
    },
    app: { package: APP.package, ...app },
    congCu: { adb: adbVersion(), androidHome: ANDROID_HOME },
    repoCommit: gitCommit(),
    taiKhoan: accountAlias, // CHỈ alias — không bao giờ ghi username/password thật (`D-04`)
  };
}

/** Bản in ra đầu file báo cáo, dạng người đọc được. */
export function toMarkdown(fp) {
  return [
    '## Dấu vân tay môi trường (`E-02`)',
    '',
    '| | |',
    '|---|---|',
    `| Thời điểm | \`${fp.thoiDiem}\` |`,
    `| Máy đích (udid) | \`${fp.udid}\` |`,
    `| Transport adb nhìn thấy | ${fp.transportsThayDuoc.map((t) => `\`${t}\``).join(' · ')} |`,
    `| Thiết bị | ${fp.thietBi.model} · Android ${fp.thietBi.androidVersion} (SDK ${fp.thietBi.sdk}) · ${fp.thietBi.abi} |`,
    `| App | \`${fp.app.package}\` v${fp.app.versionName} (versionCode ${fp.app.versionCode}, abi ${fp.app.primaryCpuAbi}) |`,
    `| App cài lúc | ${fp.app.lastUpdateTime} |`,
    `| adb | ${fp.congCu.adb} |`,
    `| Repo commit | \`${fp.repoCommit ?? 'n/a'}\` |`,
    `| Tài khoản | ${fp.taiKhoan ?? '_không đăng nhập / dùng phiên sẵn có_'} |`,
    '',
    '> ⚠ Chạy trên **giả lập MuMu (x86_64)**, không phải máy thật (arm64). Nhóm case chạm',
    '> định vị · camera · offline · push **không** kết luận từ lượt chạy này (xem README §Giới hạn).',
  ].join('\n');
}

if (process.argv[1]?.endsWith('fingerprint.js')) {
  console.log(toMarkdown(collect()));
}
