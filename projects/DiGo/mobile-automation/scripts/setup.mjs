/**
 * `npm run setup` — dựng môi trường trên máy mới, tự dò thay vì bắt người đọc chép tay.
 *
 * Thay cho 6 bước tay trong README §2. Chạy được nhiều lần (idempotent): cái nào đã có
 * thì bỏ qua, chỉ làm phần còn thiếu.
 *
 * Ba thứ script này KHÔNG làm được, và sẽ nói rõ nếu thiếu:
 *   1. Cài MuMu Player  — phải tự cài, tự bật
 *   2. Cài APK cần test — phải xin dev/PO đúng bản build (`K-01`, không đoán)
 *   3. Sửa PATH hệ thống — không đụng, mọi thứ khoanh trong ~/.mumu-sdk và ~/.appium
 *
 * Cờ:
 *   --check      chỉ kiểm tra và báo cáo, KHÔNG tạo/cài gì
 *   --no-driver  bỏ qua bước cài driver UiAutomator2 (bước lâu nhất)
 */
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHECK_ONLY = process.argv.includes('--check');
const SKIP_DRIVER = process.argv.includes('--no-driver');

const SDK_HOME = path.join(os.homedir(), '.mumu-sdk');
const PLATFORM_TOOLS = path.join(SDK_HOME, 'platform-tools');
const APPIUM_HOME = path.join(os.homedir(), '.appium');
const DRIVER_DIR = path.join(APPIUM_HOME, 'node_modules', 'appium-uiautomator2-driver');

const APP_PACKAGE = 'com.digitalgov.mobile';

let buoc = 0;
const loi = [];
const cay = [];

const B = (s) => console.log(`\n[${++buoc}] ${s}`);
const ok = (s) => console.log(`    \u2714 ${s}`);
const info = (s) => console.log(`    \u2139 ${s}`);
const canh = (s) => { cay.push(s); console.log(`    \u26a0 ${s}`); };
const hong = (s) => { loi.push(s); console.log(`    \u2716 ${s}`); };

/* ─────────────────────────────────────────────────── 1. tìm MuMu */

B('Tìm MuMu Player');

const UNG_VIEN = [
  'C:\\Program Files\\Netease\\MuMuPlayer',
  'C:\\Program Files\\Netease\\MuMuPlayerGlobal',
  'C:\\Program Files (x86)\\Netease\\MuMuPlayer',
  'D:\\Program Files\\Netease\\MuMuPlayer',
  'D:\\Netease\\MuMuPlayer',
];

/** MuMu đời khác nhau để adb ở thư mục khác nhau — thử hết, đừng giả định một chỗ. */
const THU_MUC_ADB = ['nx_main', 'shell', 'vmonitor', '.'];

function timMuMu() {
  const found = [];
  for (const goc of UNG_VIEN) {
    if (!fs.existsSync(goc)) continue;
    for (const con of THU_MUC_ADB) {
      const d = path.resolve(goc, con);
      if (fs.existsSync(path.join(d, 'adb.exe'))) found.push({ goc, adbDir: d });
    }
  }
  return found;
}

let mumu = timMuMu()[0];

if (!mumu) {
  // Không thấy ở chỗ quen thuộc → hỏi registry, vẫn rẻ hơn bắt người dùng tự tìm.
  try {
    const ps =
      "Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*'," +
      "'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*' " +
      "-ErrorAction SilentlyContinue | Where-Object { $_.DisplayName -match 'MuMu' } | " +
      'Select-Object -First 1 -ExpandProperty InstallLocation';
    const loc = execSync(`powershell -NoProfile -Command "${ps}"`, { encoding: 'utf8' }).trim();
    if (loc && fs.existsSync(loc)) {
      for (const con of THU_MUC_ADB) {
        const d = path.resolve(loc, con);
        if (fs.existsSync(path.join(d, 'adb.exe'))) { mumu = { goc: loc, adbDir: d }; break; }
      }
    }
  } catch { /* registry không trả lời thì thôi */ }
}

if (!mumu) {
  hong('Không tìm thấy MuMu Player (đã dò các đường dẫn quen thuộc + registry).');
  info('Cài MuMu rồi chạy lại. Đã cài chỗ khác thì đặt biến: $env:MUMU_ADB_DIR = "<thư mục chứa adb.exe>"');
  if (process.env.MUMU_ADB_DIR && fs.existsSync(path.join(process.env.MUMU_ADB_DIR, 'adb.exe'))) {
    mumu = { goc: process.env.MUMU_ADB_DIR, adbDir: process.env.MUMU_ADB_DIR };
    loi.pop();
    ok(`Dùng MUMU_ADB_DIR: ${mumu.adbDir}`);
  } else {
    ketThuc();
  }
} else {
  ok(`MuMu: ${mumu.goc}`);
  ok(`adb:  ${path.join(mumu.adbDir, 'adb.exe')}`);
}

/* ──────────────────────────────────── 2. hỏi MuMu cổng adb thật */

B('Lấy cổng adb thật từ MuMuManager');

let adbPort = null;
const manager = path.join(mumu.adbDir, 'MuMuManager.exe');

if (fs.existsSync(manager)) {
  try {
    const raw = execFileSync(manager, ['info', '-v', 'all'], { encoding: 'utf8', timeout: 20000 });
    const data = JSON.parse(raw);
    // MuMuManager trả về hoặc { "0": {...} } (nhiều instance) hoặc thẳng một object.
    const dsInstance = data.adb_port ? [data] : Object.values(data);
    const dangChay = dsInstance.filter((x) => x.is_android_started);

    if (dangChay.length === 0) {
      canh(`Thấy ${dsInstance.length} instance nhưng CHƯA instance nào boot xong Android.`);
      info('Bật MuMu, đợi vào tới màn hình Android rồi chạy lại.');
      adbPort = dsInstance[0]?.adb_port ?? null;
    } else {
      if (dangChay.length > 1) {
        canh(`Có ${dangChay.length} instance đang chạy — lấy cái đầu. Muốn cái khác thì đặt MOBILE_UDID.`);
        dangChay.forEach((x) => info(`  index ${x.index} · "${x.name}" · cổng ${x.adb_port}`));
      }
      adbPort = dangChay[0].adb_port;
      ok(`Cổng adb: ${adbPort} · Android ${dangChay[0].android_version} · "${dangChay[0].name}"`);
      if (dangChay[0].hyperv_enabled) canh('Hyper-V đang bật — MuMu sẽ chạy chậm hơn đáng kể.');
      if (dangChay[0].vt_enabled === false) canh('VT (ảo hoá phần cứng) đang TẮT trong BIOS — máy ảo sẽ rất chậm.');
    }
  } catch (e) {
    canh(`Không đọc được MuMuManager: ${e.message.split('\n')[0]}`);
  }
} else {
  canh(`Không thấy MuMuManager.exe ở ${mumu.adbDir}`);
}

if (!adbPort) {
  info('Không lấy được cổng tự động — sẽ thử các cổng MuMu hay dùng ở bước 4.');
}

/* ─────────────────────────── 3. junction ANDROID_HOME → adb MuMu */

B('Dựng ANDROID_HOME trỏ về adb của MuMu');

if (fs.existsSync(path.join(PLATFORM_TOOLS, 'adb.exe'))) {
  ok(`Đã có: ${PLATFORM_TOOLS}`);
} else if (CHECK_ONLY) {
  hong(`Chưa có junction ${PLATFORM_TOOLS} (--check nên không tạo)`);
} else {
  info('Tạo directory junction — lối tắt thư mục, KHÔNG nhân bản file, nên adb luôn là');
  info('chính binary của MuMu và không bao giờ lệch version (README §8 bẫy 1).');
  try {
    fs.mkdirSync(SDK_HOME, { recursive: true });
    execFileSync('cmd', ['/c', 'mklink', '/J', PLATFORM_TOOLS, mumu.adbDir], { stdio: 'pipe' });
    ok(`Đã tạo: ${PLATFORM_TOOLS}  ->  ${mumu.adbDir}`);
  } catch (e) {
    hong(`Tạo junction thất bại: ${e.message.split('\n')[0]}`);
  }
}

const ADB = path.join(PLATFORM_TOOLS, 'adb.exe');
if (fs.existsSync(ADB)) {
  const v = execFileSync(ADB, ['version'], { encoding: 'utf8' }).split('\n')[1]?.trim();
  ok(`adb ${v}`);
  info('KHÔNG cài thêm Google platform-tools — hai adb khác version sẽ kill nhau ở cổng 5037.');
}

/* ────────────────────────────────── 4. nối adb tới máy ảo */

B('Nối adb tới máy ảo');

let udid = null;
if (fs.existsSync(ADB)) {
  const thuCong = adbPort ? [adbPort] : [16384, 7555, 5555];
  for (const p of thuCong) {
    try { execFileSync(ADB, ['connect', `127.0.0.1:${p}`], { encoding: 'utf8', timeout: 15000 }); } catch { /* thử tiếp */ }
  }

  const ds = execFileSync(ADB, ['devices'], { encoding: 'utf8' })
    .split('\n').slice(1).filter(Boolean)
    .map((l) => { const [serial, state] = l.trim().split(/\s+/); return { serial, state }; })
    .filter((d) => d.serial);

  const song = ds.filter((d) => d.state === 'device');
  if (song.length === 0) {
    hong('adb không thấy máy ảo nào ở trạng thái "device".');
    ds.forEach((d) => info(`  ${d.serial} -> ${d.state}`));
    info('Bật MuMu và đợi boot xong, rồi chạy lại.');
  } else {
    // Ưu tiên cổng MuMuManager khai; nếu không có thì lấy transport TCP đầu tiên.
    udid = song.find((d) => adbPort && d.serial === `127.0.0.1:${adbPort}`)?.serial
        || song.find((d) => d.serial.startsWith('127.0.0.1:'))?.serial
        || song[0].serial;
    ok(`Máy đích: ${udid}`);
    if (song.length > 1) {
      info(`MuMu phơi ${song.length} transport cho CÙNG một máy ảo — bình thường, không phải lỗi:`);
      song.forEach((d) => info(`  ${d.serial}`));
      info('Đã pin udid nên không nhầm được (README §8 bẫy 2).');
    }
  }
}

/* ────────────────────────────── 5. driver UiAutomator2 */

B('Driver UiAutomator2');

if (fs.existsSync(DRIVER_DIR)) {
  let ver = '';
  try { ver = '@' + JSON.parse(fs.readFileSync(path.join(DRIVER_DIR, 'package.json'), 'utf8')).version; } catch { /* không đọc được version thì thôi */ }
  ok(`Đã có: appium-uiautomator2-driver${ver}`);
} else if (CHECK_ONLY || SKIP_DRIVER) {
  hong('Chưa có driver UiAutomator2.');
  info(`Cài: $env:APPIUM_HOME="${APPIUM_HOME}"; npx appium driver install uiautomator2`);
} else {
  info('Đang cài (~88MB, vài phút)...');
  info(`Cài vào kho dùng chung ${APPIUM_HOME} để mọi project dùng lại, không nhân bản vào từng repo.`);
  try {
    execSync('npx appium driver install uiautomator2', {
      stdio: 'inherit',
      env: { ...process.env, APPIUM_HOME },
    });
    ok('Đã cài driver UiAutomator2.');
  } catch {
    hong('Cài driver thất bại.');
    info(`Chạy tay: $env:APPIUM_HOME="${APPIUM_HOME}"; npx appium driver install uiautomator2`);
  }
}

/* ────────────────────────────── 6. app cần test */

B(`App cần test (${APP_PACKAGE})`);

if (udid && fs.existsSync(ADB)) {
  try {
    const dump = execFileSync(ADB, ['-s', udid, 'shell', `dumpsys package ${APP_PACKAGE}`], {
      encoding: 'utf8', timeout: 30000, maxBuffer: 16 * 1024 * 1024,
    });
    const vName = /versionName=(\S+)/.exec(dump)?.[1];
    const vCode = /versionCode=(\d+)/.exec(dump)?.[1];
    if (vCode) {
      ok(`Đã cài: v${vName} (versionCode ${vCode})`);
      if (vCode !== '1') {
        canh(`Máy gốc dựng bộ này trên versionCode 1. Máy này là ${vCode} —`);
        canh('locator bám vào chữ tiếng Việt hiển thị, build khác nhãn là gãy (README §5).');
      }
    } else {
      hong(`${APP_PACKAGE} CHƯA được cài trên máy ảo.`);
      info('Xin dev/PO đúng bản APK rồi cài: adb -s <udid> install <file.apk>');
      info('Không tự đoán bản nào — locator phụ thuộc build (`K-01`).');
    }
  } catch {
    hong(`Không kiểm được ${APP_PACKAGE}.`);
  }
} else {
  info('Bỏ qua — chưa nối được máy ảo ở bước 4.');
}

/* ────────────────────────────── tổng kết */

ketThuc();

function ketThuc() {
  console.log('\n' + '─'.repeat(72));
  if (loi.length === 0) {
    console.log('SẴN SÀNG. Chạy:  npm run test:smoke');
    if (udid) {
      const mac_dinh = '127.0.0.1:16384';
      if (udid !== mac_dinh) {
        console.log('');
        console.log(`⚠ Máy này dùng udid ${udid}, khác mặc định ${mac_dinh} trong config/device.js.`);
        console.log(`  Đặt biến trước khi chạy:   $env:MOBILE_UDID = "${udid}"`);
        console.log('  Hoặc sửa hẳn UDID trong config/device.js.');
      }
    }
  } else {
    console.log(`CHƯA XONG — còn ${loi.length} việc phải xử:`);
    loi.forEach((l, i) => console.log(`  ${i + 1}. ${l}`));
    console.log('\nSửa xong chạy lại:  npm run setup');
  }
  if (cay.length) {
    console.log(`\nLưu ý (${cay.length}):`);
    cay.forEach((c) => console.log(`  · ${c}`));
  }
  console.log('─'.repeat(72));
  process.exit(loi.length ? 1 : 0);
}
