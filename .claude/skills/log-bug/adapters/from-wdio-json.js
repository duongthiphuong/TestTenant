'use strict';

const fs = require('fs');
const path = require('path');
const { normalizeBundle } = require('../scripts/normalize-bundle');

/**
 * Adapter: WebdriverIO `@wdio/json-reporter` output (DiGo App · projects/DiGo/mobile-automation).
 * Nguồn: projects/DiGo/mobile-automation/.wdio-json/results-<cid>.json (đường dẫn thô, gitignored —
 * xem projects/DiGo/mobile-automation/wdio.conf.js `reporters`).
 *
 * Khác Playwright ở hai điểm bắt buộc xử lý riêng:
 *
 *  1. Bằng chứng (ảnh + XML) KHÔNG nằm trong file JSON này — `@wdio/json-reporter` chỉ
 *     có tên test + trạng thái + error. Ảnh/XML do `src/utils/evidence.js` ghi riêng vào
 *     `projects/DiGo/results/mobile/<runId>/evidence/`, đặt tên theo nhãn đã sanitize
 *     (hàm `antoan()`) + timestamp. Adapter này phải dò đúng thư mục đó rồi khớp theo nhãn.
 *
 *  2. Không phải mọi Mocha `state: 'failed'` là FAIL sản phẩm. Bộ này tự ném lỗi cho hai
 *     tình huống KHÔNG phải bug (`AGENTS.md` E-01b/E-04, BaseTest.js `chotBuoc`/`veManGoc`):
 *       - `E-01b · DỮ LIỆU BẨN ... INVALIDATED` — dụng cụ đo hỏng, KHÔNG log bug (E-04).
 *       - `BLOCKED của môi trường` — app chưa vẽ xong, môi trường chưa sẵn sàng.
 *     Adapter LỌC BỎ hai loại này trước khi chọn test để đóng gói — lẫn vào là vi phạm
 *     luật số 5 của log-bug/SKILL.md ("Không log bug từ lượt chạy INVALIDATED").
 */
function fromWdioJson(jsonPath, opts = {}) {
  const reportPath = resolveReportPath(jsonPath);
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));

  const projectKey = opts.projectKey || 'DiGo';
  const runDir = opts.runDir
    ? path.resolve(opts.runDir)
    : findLatestRunDir(projectKey, reportPath);
  const evidenceDir = runDir ? path.join(runDir, 'evidence') : null;

  const all = collectTests(report);
  const failedAll = all.filter((t) => t.test.state === 'failed');
  const invalidated = failedAll.filter((t) => isInvalidated(t.test));
  const harnessBlocked = failedAll.filter((t) => !isInvalidated(t.test) && isHarnessBlocked(t.test));
  const genuineFails = failedAll.filter((t) => !isInvalidated(t.test) && !isHarnessBlocked(t.test));

  if (!genuineFails.length) {
    const parts = [];
    if (invalidated.length) {
      parts.push(`${invalidated.length} INVALIDATED (E-01b · dụng cụ đo — KHÔNG log bug, E-04)`);
    }
    if (harnessBlocked.length) {
      parts.push(`${harnessBlocked.length} BLOCKED (môi trường/harness, chưa đủ căn cứ gọi là bug sản phẩm)`);
    }
    throw new Error(
      `Không có FAIL sản phẩm nào trong ${reportPath}.` +
        (parts.length ? ` Có ${parts.join(' · ')}.` : ' Mọi test đều passed/skipped.')
    );
  }

  const titleFilter = opts.testTitle || opts.testId;
  let picked = genuineFails[0];
  if (titleFilter) {
    picked = genuineFails.find((t) => t.test.name.includes(titleFilter)) || picked;
  }

  const { test, suiteName } = picked;
  const error = test.error || {};
  const label = `FAIL_${test.name}`;
  const files = evidenceDir ? findEvidenceFiles(evidenceDir, label) : {};

  return normalizeBundle({
    source: 'wdio-json',
    sourcePath: path.relative(process.cwd(), reportPath).replace(/\\/g, '/'),
    project: projectKey,
    projectKey,
    env: opts.env || 'unknown',
    testId: extractTestId(test.name),
    testName: test.name,
    testTitle: test.name,
    testFile: report.specs && report.specs[0]
      ? path.relative(process.cwd(), report.specs[0]).replace(/\\/g, '/')
      : null,
    status: 'FAIL',
    url: buildTarget(report.capabilities),
    browser: null,
    os: 'Android · MuMu Player (x86_64, giả lập) — xem projects/DiGo/mobile-automation/README.md §7.1: '
      + 'không kết luận cho case định vị/camera/offline/push từ lượt chạy giả lập',
    expected: opts.expected || null,
    actual: error.message || null,
    errorMessage: error.message || null,
    stackTrace: error.stack || null,
    evidence: {
      screenshot: files.screenshot || null,
      trace: null,
      video: null,
      networkTrace: null,
      domSnippet: files.xml
        ? `Cây view UiAutomator2 (chứng minh phần tử tồn tại với nhãn đó): `
          + path.relative(process.cwd(), files.xml).replace(/\\/g, '/')
        : null,
      httpStatus: null,
    },
    timestamp: test.end ? new Date(test.end).toISOString() : new Date().toISOString(),
    run: {
      gitSha: opts.gitSha || null,
      runId: runDir ? path.basename(runDir) : null,
    },
    raw: {
      test,
      suiteName,
      logcat: files.logcat ? path.relative(process.cwd(), files.logcat).replace(/\\/g, '/') : null,
      fingerprint: runDir
        ? path.relative(process.cwd(), path.join(runDir, 'FINGERPRINT.md')).replace(/\\/g, '/')
        : null,
      invalidatedSkipped: invalidated.length,
      harnessBlockedSkipped: harnessBlocked.length,
    },
  });
}

/** Nhận file `.json` trực tiếp, hoặc thư mục `.wdio-json/` — tự lấy `results-*.json` mới nhất. */
function resolveReportPath(inputPath) {
  const abs = path.resolve(inputPath);
  const stat = fs.statSync(abs);
  if (stat.isFile()) return abs;

  const files = fs.readdirSync(abs).filter((f) => /^results-.*\.json$/.test(f));
  if (!files.length) {
    throw new Error(
      `Không thấy results-*.json trong ${abs}. `
        + `Kiểm tra reporters trong projects/DiGo/mobile-automation/wdio.conf.js đã bật 'json' chưa.`
    );
  }
  files.sort((a, b) => fs.statSync(path.join(abs, b)).mtimeMs - fs.statSync(path.join(abs, a)).mtimeMs);
  return path.join(abs, files[0]);
}

function collectTests(report) {
  const out = [];
  for (const suite of report.suites || []) {
    for (const test of suite.tests || []) {
      out.push({ test, suiteName: suite.name });
    }
  }
  return out;
}

/** `chotBuoc()` trong test/base/BaseTest.js ném lỗi bắt đầu bằng chuỗi này khi E-01b bắt lỗi. */
function isInvalidated(test) {
  const msg = test.error && test.error.message ? test.error.message : '';
  return msg.includes('E-01b · DỮ LIỆU BẨN') || msg.includes('INVALIDATED');
}

/** `veManGoc()` trong test/base/BaseTest.js ném lỗi này khi app chưa vẽ xong màn gốc kịp timeout. */
function isHarnessBlocked(test) {
  const msg = test.error && test.error.message ? test.error.message : '';
  return msg.includes('BLOCKED của môi trường');
}

/**
 * Khớp file bằng chứng theo nhãn. Phải PHẢN CHIẾU ĐÚNG hàm `antoan()` trong
 * `projects/DiGo/mobile-automation/src/utils/evidence.js` — sai một ký tự là không khớp được file nào.
 */
function sanitizeLabel(s) {
  return s.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 80);
}

function findEvidenceFiles(evidenceDir, label) {
  if (!fs.existsSync(evidenceDir)) return {};
  const needle = sanitizeLabel(label);
  const entries = fs
    .readdirSync(evidenceDir)
    .filter((f) => f.includes(needle))
    .map((f) => {
      const full = path.join(evidenceDir, f);
      return { f, full, mtime: fs.statSync(full).mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);

  const pick = (ext) => {
    const hit = entries.find((e) => e.f.endsWith(ext));
    return hit ? hit.full : null;
  };
  return {
    screenshot: pick('.png'),
    xml: pick('.xml'),
    logcat: pick('.logcat.txt'),
  };
}

/**
 * Kết quả không nằm trong `projects/DiGo/mobile-automation/` mà ở `projects/DiGo/results/mobile/<runId>/`
 * (xem `config/device.js` RESULTS_DIR). Tự dò thư mục lượt chạy MỚI NHẤT khi không truyền `runDir`.
 * Tên thư mục là ISO timestamp đã escape (`moLuotChay` trong evidence.js) nên sort chuỗi = sort thời gian.
 */
function findLatestRunDir(projectKey, hintPath) {
  const candidates = [path.resolve(process.cwd(), 'projects', projectKey, 'results', 'mobile')];

  let dir = path.dirname(path.resolve(hintPath));
  for (let i = 0; i < 6 && dir; i += 1) {
    candidates.push(path.join(dir, 'projects', projectKey, 'results', 'mobile'));
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  for (const base of candidates) {
    if (!fs.existsSync(base)) continue;
    const runs = fs.readdirSync(base).filter((f) => fs.statSync(path.join(base, f)).isDirectory());
    if (!runs.length) continue;
    runs.sort().reverse();
    return path.join(base, runs[0]);
  }
  return null;
}

/** Hỗ trợ cả `SMOKE-01` (gạch ngang) lẫn `DIGO_W1_64` (gạch dưới) — hai kiểu ID đang dùng trong specs. */
function extractTestId(name) {
  const m = name.match(/\b([A-Z]{2,10}[-_][A-Z0-9_]*\d)\b/);
  return m ? m[1] : null;
}

/** Mobile không có URL — dùng udid + package làm định danh "đã bắn vào đâu" (`E-02`). */
function buildTarget(caps) {
  const c = caps || {};
  const udid = c['appium:udid'] || c.udid || c.deviceUDID || null;
  const pkg = c['appium:appPackage'] || c.appPackage || null;
  if (!udid && !pkg) return null;
  return [udid && `udid=${udid}`, pkg && `package=${pkg}`].filter(Boolean).join(' · ');
}

module.exports = { fromWdioJson };
