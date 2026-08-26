import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ANDROID_HOME, APP, APPIUM, UDID } from './config/device.js';
import { androidCaps } from './src/driver/capabilities.js';
import { devices, appVersion } from './src/utils/adb.js';
import { KiemVeSinh } from './src/utils/hygiene.js';
import { collect, toMarkdown } from './src/utils/fingerprint.js';
import { moLuotChay, ghiBaoCao, thu } from './src/utils/evidence.js';

// Tiêm ANDROID_HOME vào tiến trình Appium con thay vì set biến môi trường toàn cục.
// Lý do: cấu hình nằm trong git thì người sau clone về chạy ra cùng kết quả (`E-02`).
process.env.ANDROID_HOME = ANDROID_HOME;

/**
 * Appium 3 lấy THƯ MỤC PROJECT làm APPIUM_HOME khi phát hiện bản cài cục bộ, nên nó
 * không nhìn thấy driver đã cài ở kho dùng chung `~/.appium`. Trỏ về đó: cài driver
 * một lần, mọi project dùng chung, không nhân bản ~100MB binary vào từng repo.
 */
const APPIUM_HOME = process.env.APPIUM_HOME || path.join(os.homedir(), '.appium');
process.env.APPIUM_HOME = APPIUM_HOME;

export const config = {
  runner: 'local',
  specs: ['./test/specs/**/*.spec.js'],
  maxInstances: 1, // MỘT máy ảo — chạy song song là tự tạo nhiễu, không phải tăng tốc
  capabilities: [androidCaps()],

  hostname: APPIUM.host,
  port: APPIUM.port,
  path: '/',

  services: [['appium', { args: { port: APPIUM.port, relaxedSecurity: false } }]],
  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 180000 },
  reporters: [
    'spec',
    // JSON để sau này viết adapter nối vào .claude/skills/log-bug/adapters/
    ['json', { outputDir: './.wdio-json', outputFileFormat: (o) => `results-${o.cid}.json` }],
  ],

  logLevel: 'warn',
  waitforTimeout: 15000,
  connectionRetryCount: 2,
  retries: 0, // `E-05`: mặc định kho này retries = 0 — một lần fail là fail thật

  /**
   * BA CỔNG CỨNG trước batch. Không đạt → ném lỗi, batch KHÔNG chạy. Đây là chủ đích:
   * chạy batch bằng dụng cụ hỏng hoặc sai máy thì mọi con số thu được đều là rác.
   */
  onPrepare() {
    console.log('\n=== E-00 · cổng dụng cụ ===');
    const driverDir = path.join(APPIUM_HOME, 'node_modules', 'appium-uiautomator2-driver');
    if (!fs.existsSync(driverDir)) {
      throw new Error(
        `E-00 FAIL: chưa có driver UiAutomator2 trong APPIUM_HOME=${APPIUM_HOME}\n` +
          `  Sửa (chạy một lần):  npx cross-env APPIUM_HOME="${APPIUM_HOME}" appium driver install uiautomator2`,
      );
    }
    console.log(`  ✔ driver UiAutomator2 · APPIUM_HOME=${APPIUM_HOME}`);
    console.log(`  ✔ ANDROID_HOME=${ANDROID_HOME}`);

    console.log('=== E-01a · self-test dụng cụ đo ===');
    const k = new KiemVeSinh();
    const mau = '<android.view.View/>'.repeat(10);
    const pkg = APP.package;
    const a = k.kiem('selftest-1', mau, `${pkg}/.Main`, pkg);
    const b = k.kiem('selftest-2', mau, `${pkg}/.Main`, pkg);
    const c = k.kiem('selftest-3', '<android.view.View/>', `${pkg}/.Main`, pkg);
    const d = k.kiem('selftest-4', mau + 'Đang tải', 'app.lawnchair/.Launcher', pkg);
    if (a.sach !== true) throw new Error('E-01a FAIL: bộ kiểm báo bẩn trên dữ liệu sạch');
    if (b.sach !== false) throw new Error('E-01a FAIL: không bắt được kết quả trùng byte');
    if (c.sach !== false) throw new Error('E-01a FAIL: không bắt được màn hình rỗng');
    if (d.sach !== false) throw new Error('E-01a FAIL: không bắt được sai app / chuỗi mẫu');
    console.log('  ✔ bộ kiểm vệ sinh phát hiện đúng cả 4 tình huống dựng sẵn');

    console.log('=== E-02 · cổng môi trường ===');
    const ds = devices();
    const target = ds.find((x) => x.serial === UDID);
    if (!target) {
      throw new Error(
        `E-02 FAIL: không thấy ${UDID} trong adb devices.\n` +
          `  Đang thấy: ${ds.map((x) => `${x.serial}(${x.state})`).join(', ') || '(rỗng)'}\n` +
          `  Sửa: bật MuMu → "MuMuManager.exe info -v all" lấy adb_port → adb connect 127.0.0.1:<port>`,
      );
    }
    if (target.state !== 'device') {
      throw new Error(`E-02 FAIL: ${UDID} đang ở trạng thái "${target.state}", không phải "device".`);
    }
    console.log(`  ✔ ${UDID} · ${target.detail}`);
    if (ds.length > 1) {
      console.log(`  ℹ MuMu phơi ${ds.length} transport cho cùng 1 máy — đã pin udid, không nhầm được.`);
    }

    const v = appVersion(APP.package);
    if (!v.versionCode) throw new Error(`E-02 FAIL: ${APP.package} chưa cài trên máy đích.`);
    console.log(`  ✔ ${APP.package} v${v.versionName} (versionCode ${v.versionCode})`);

    const dir = moLuotChay(); // set QA_RUN_DIR để worker ghi bằng chứng CÙNG chỗ với vân tay
    ghiBaoCao('FINGERPRINT.md', toMarkdown(collect()));
    console.log(`  ✔ dấu vân tay đã ghi: ${dir}\n`);
  },

  beforeSession() {
    globalThis.veSinh = new KiemVeSinh();
  },

  /** `E-03`: FAIL thì phải có bằng chứng, không thì không ai điều tra được. */
  async afterTest(test, ctx, { passed }) {
    if (!passed) {
      const files = await thu(browser, `FAIL_${test.title}`, { kemLogcat: true });
      console.log(`  📎 bằng chứng: ${files.join(' · ')}`);
    }
  },

  onComplete() {
    console.log('\n📁 Kết quả + bằng chứng: projects/DiGo/results/mobile/');
  },
};
