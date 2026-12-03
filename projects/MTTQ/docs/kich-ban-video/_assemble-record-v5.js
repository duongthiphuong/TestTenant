'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const helpers = fs.readFileSync(path.join(dir, '_record-helpers-snip.js'), 'utf8');
// drop old header/constants from helpers — keep from enableCursor onward after sleep
const sleepIdx = helpers.indexOf('const sleep = ');
const helpersBody = helpers.slice(sleepIdx);
// pointTo / sync / typeInto đã chỉnh trong _record-helpers-snip.js (giữa khung + cue thoại)
const helpersFixed = helpersBody;

const scenes = fs.readFileSync(path.join(dir, '_scenes-v5-snip.js'), 'utf8');

const head = `'use strict';
/**
 * Quay clip 1 — Hồ sơ kiến nghị v5 (28 cảnh, ≤5 phút).
 * Headless · chuột 28px · scroll giữa · data thật · không HDSD trên hình.
 * Prerequisite: output/ho-so-kien-nghi-segments-meta.json
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createRequire } = require('module');
const { chromium } = createRequire(path.join(__dirname, '../../automation/playwright/package.json'))('playwright');
const { Client } = require('../../automation/lib/client.js');

const ROOT = path.join(__dirname, '../..');
const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\\/+$/, '');
const OUT = path.join(__dirname, 'output');
const DATA = path.join(__dirname, 'data');
const ATTACH = path.join(DATA, 'phu-luc-kien-nghi.txt');
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'ho-so-kien-nghi-segments-meta.json'), 'utf8'));
const byId = Object.fromEntries(META.map((m) => [m.id, m]));
const STAMP = Date.now();
const SENDER = 'Nguyễn Văn Thành';
const PHONE = \`0912\${String(STAMP).slice(-6)}\`;
const EMAIL = \`thanh.cvt\${String(STAMP).slice(-6)}@gmail.com\`;
const ADDR = 'Tổ 3, Phường Thục Phán, thành phố Cao Bằng';
const CONTENT = 'Đề nghị sửa đường liên tổ gần chợ bị ngập sau mưa.';
const PROPOSAL = 'Đề nghị khảo sát sớm và khắc phục.';
const RESULT = \`Đã kiểm tra hiện trường. Sẽ khắc phục theo kế hoạch quý (ref \${String(STAMP).slice(-6)}).\`;

function loadAdminPass() {
  if (process.env.MTTQ_ADMIN_PASS) return process.env.MTTQ_ADMIN_PASS;
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const m = raw.match(/\\|\\s*\`admin\`\\s*\\|\\s*\`([^\`]+)\`/);
  if (!m) throw new Error('Không đọc được mk admin từ account.md');
  return m[1];
}

`;

const main = `
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  if (!fs.existsSync(ATTACH)) throw new Error('Thiếu file đính kèm ' + ATTACH);
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, \`_raw-ho-so-\${STAMP}\`);
  fs.mkdirSync(videoDir, { recursive: true });

  await cleanupHdsdDemo(ADMIN_PASS, 'cleanup-pre');

  const browser = await chromium.launch({ headless: true, slowMo: 25, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
    recordVideo: { dir: videoDir, size: { width: 1920, height: 1080 } },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  await enableCursor(page);

  const timings = [];
  let petitionId = null;
  let trimStart = 0;
  let fatal = null;

  try {
    const tLogin = Date.now();
    await page.goto(\`\${BASE}/admin/Account/Login\`, { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
    await page.fill('input[name="LoginInput.Password"]', ADMIN_PASS);
    await page.click('button[type=submit]');
    await page.waitForURL(/\\/admin/, { timeout: 45000 }).catch(() => {});
    // Không quay xóa/thu hồi trên UI — cleanup API trước launch (QA: không hiện hồ sơ trùng)
    await page.goto(\`\${BASE}/admin/Home\`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await sleep(700);
    await page.mouse.move(960, 500, { steps: 14 });
    await sleep(500);
    trimStart = (Date.now() - tLogin) / 1000;

${scenes}

  } catch (e) {
    fatal = e;
    console.error('RECORD_FAIL', e.message || e);
  } finally {
    await page.video().path().catch(() => null);
    await context.close();
    await browser.close();

    const webm = fs.readdirSync(videoDir).find((f) => f.endsWith('.webm'));
    const okEnough = !fatal && timings.length >= 34 && petitionId;
    if (!okEnough) {
      console.error('Bỏ mux', { fatal: fatal && String(fatal.message || fatal).slice(0, 180), timings: timings.length, petitionId });
      if (petitionId) {
        try {
          const admin = new Client('cleanup-hdsd');
          if ((await admin.login('admin', ADMIN_PASS)).ok) await admin.json('DELETE', \`/api/app/petition/\${petitionId}\`);
        } catch (_) {}
      }
      process.exitCode = 1;
      return;
    }

    const narr = path.join(OUT, \`ho-so-kien-nghi-padded-\${STAMP}.mp3\`);
    const lines = [];
    for (const seg of META) {
      const file = path.isAbsolute(seg.file) ? seg.file : path.join(OUT, path.basename(seg.file));
      if (!fs.existsSync(file)) throw new Error('Thiếu audio ' + file);
      lines.push(\`file '\${file.replace(/\\\\/g, '/')}'\`);
      const t = timings.find((x) => x.id === seg.id);
      const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
      if (pad > 0.05) {
        const sil = path.join(OUT, \`_sil_\${seg.id}_\${Math.round(pad * 1000)}.mp3\`);
        execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil], { stdio: 'pipe' });
        lines.push(\`file '\${sil.replace(/\\\\/g, '/')}'\`);
      }
    }
    const list = path.join(OUT, \`ho-so-pad-concat-\${STAMP}.txt\`);
    fs.writeFileSync(list, lines.join('\\n'));
    execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });
    const outMp4 = path.join(OUT, 'Huong-dan-ho-so-kien-nghi-v1.mp4');
    const arch = path.join(OUT, 'archive');
    fs.mkdirSync(arch, { recursive: true });
    if (fs.existsSync(outMp4)) {
      fs.renameSync(outMp4, path.join(arch, \`Huong-dan-ho-so-kien-nghi-v1-before-v5-\${STAMP}.mp4\`));
    }
    mux(path.join(videoDir, webm), narr, outMp4, Math.max(0, trimStart - 0.15));
    console.log('OUT', outMp4, 'sizeMB', (fs.statSync(outMp4).size / 1e6).toFixed(1));

    try {
      const admin = new Client('cleanup-hdsd');
      if ((await admin.login('admin', ADMIN_PASS)).ok) {
        const del = await admin.json('DELETE', \`/api/app/petition/\${petitionId}\`);
        console.log('cleanup', del.status);
      }
    } catch (e) {
      console.warn('cleanup warn', e.message);
    }

    fs.writeFileSync(
      path.join(OUT, 'ho-so-kien-nghi.status.json'),
      JSON.stringify(
        {
          clipId: 'ho-so-kien-nghi',
          tts: 'done',
          record: 'done',
          qa: 'pending',
          depthCheckS07: true,
          depthCheckS08: true,
          scriptVersion: 'v5-max-5min-2026-12-03',
          targetDurationSec: 300,
          outputFile: 'Huong-dan-ho-so-kien-nghi-v1.mp4',
          updatedAt: new Date().toISOString(),
          notes: 'v7: hết im lặng dài · clear search · form đủ giá trị · chuyển đọc đủ tên · CK chậm · cleanup trước tạo',
          petitionId,
        },
        null,
        2,
      ),
    );
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
`;

const out = head + helpersFixed + main;
fs.writeFileSync(path.join(dir, 'record-ho-so-kien-nghi.js'), out);
console.log('wrote record-ho-so-kien-nghi.js', out.length);
