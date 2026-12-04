'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;

let scenes = fs.readFileSync(path.join(dir, '_scenes-v5-snip.js'), 'utf8');
const i30 = scenes.indexOf("timings.push(await sync('30'");
if (i30 < 0) throw new Error('scene 30 not found');
scenes = scenes.slice(i30);
for (let old = 30; old <= 43; old++) {
  const neu = String(old - 28).padStart(2, '0');
  scenes = scenes.split(`sync('${old}'`).join(`sync('${neu}'`);
  scenes = scenes.split(`${old} thiếu`).join(`${neu} thiếu`);
  scenes = scenes.split(`${old} không`).join(`${neu} không`);
}
fs.writeFileSync(path.join(dir, '_scenes-p2-snip.js'), scenes + '\n');

const helpers = fs.readFileSync(path.join(dir, '_record-helpers-snip.js'), 'utf8');
const sleepIdx = helpers.indexOf('const sleep = ');
const helpersFixed = helpers.slice(sleepIdx);

const head = `'use strict';
/**
 * Quay Hồ sơ kiến nghị — PHẦN 2 (cảnh 01–15): chi tiết → chuyển → KQ → CK.
 * Seed hồ sơ trước trim. File đang theo: YEU-CAU §1 1b · 01b-kich-ban-ho-so-kien-nghi-phan-2.md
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
const META = JSON.parse(fs.readFileSync(path.join(OUT, 'ho-so-kien-nghi-phan-2-segments-meta.json'), 'utf8'));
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
  const ADMIN_PASS = loadAdminPass();
  const videoDir = path.join(OUT, \`_raw-ho-so-p2-\${STAMP}\`);
  fs.mkdirSync(videoDir, { recursive: true });

  await cleanupHdsdDemo(ADMIN_PASS, 'cleanup-pre-p2');

  const browser = await chromium.launch({ headless: true, slowMo: 20, ignoreHTTPSErrors: true });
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
    await page.goto(\`\${BASE}/admin/Home\`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await sleep(400);

    // Seed hồ sơ *Mới tiếp nhận* (trim khỏi clip)
    await page.goto(\`\${BASE}/admin/Petitions/CreateManual\`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await sleep(700);
    await ej2Pick(page, 'SituationStatus', 'mới tiếp nhận|.').catch(() => {});
    await ej2Pick(page, 'CategoryId', 'chưa phân loại|.').catch(() => {});
    await ej2Pick(page, 'ReceptionSource', 'tiếp xúc cử tri|TXCT|.').catch(() => {});
    await ej2Pick(page, 'HandlingLevel', 'tỉnh|^TINH$|TINH').catch(() => {});
    await ej2Pick(page, 'AreaWardId', 'Thục Phán|.').catch(() => {});
    await page.evaluate(() => {
      const anon = document.querySelector('#IsAnonymousPublic');
      if (anon && anon.checked) { anon.checked = false; anon.dispatchEvent(new Event('change', { bubbles: true })); }
    }).catch(() => {});
    for (const [sel, val] of [
      ['#SenderFullName', SENDER],
      ['#SenderPhone', PHONE],
      ['#SenderEmail', EMAIL],
      ['#SenderAddress', ADDR],
      ['#Content', CONTENT],
      ['#Proposal', PROPOSAL],
    ]) {
      const el = page.locator(sel).first();
      if (await el.count()) await el.fill(val);
    }
    await ej2Pick(page, 'CitizenAudienceIds', 'nông dân|.').catch(() => {});
    const save = page.locator('#CreateManualSubmitBtn').or(page.getByRole('button', { name: /Lưu/i })).first();
    if (await save.count()) await save.click();
    await sleep(1200);
    await page.evaluate(() => {
      const btn = document.querySelector('#PetitionDuplicateForceCreateBtn');
      if (btn && btn.offsetParent !== null) btn.click();
    }).catch(() => {});
    await page.waitForURL(/Detail|Workspace/i, { timeout: 45000 }).catch(() => {});
    await sleep(600);
    let m = page.url().match(/\\/([0-9a-f-]{36})/i);
    if (m) petitionId = m[1];
    if (!petitionId) {
      try {
        const admin = new Client('seed-p2-find');
        if ((await admin.login('admin', ADMIN_PASS)).ok) {
          const q = await admin.json(
            'GET',
            \`/api/app/petition?\` + new URLSearchParams({ accessMode: 'Processing', filter: 'Thành', sorting: 'CreationTime DESC', maxResultCount: '8', skipCount: '0' }).toString(),
          );
          const items = q.json?.items || [];
          const hit = items.find((it) => /Nguyễn Văn Thành|đường liên tổ/i.test(JSON.stringify(it)));
          if (hit) petitionId = hit.id || hit.Id;
        }
      } catch (e) {
        console.warn('seed find', e.message);
      }
    }
    if (!petitionId) throw new Error('P2 seed thất bại — không có petitionId');
    await page.goto(\`\${BASE}/admin/Petitions/Detail/\${petitionId}\`, { waitUntil: 'domcontentloaded' });
    await ensureCursorDom(page);
    await sleep(700);
    await page.mouse.move(960, 480, { steps: 12 });
    await sleep(400);
    trimStart = (Date.now() - tLogin) / 1000;
    console.log('P2 seed ok', petitionId, 'trimStart', trimStart.toFixed(1));

    timings.push(await sync('01', async () => {
      await page.mouse.move(880, 340, { steps: 12 });
      await sleep(350);
      await page.mouse.move(900, 520, { steps: 12 });
      await sleep(350);
    }));

${scenes}

  } catch (e) {
    fatal = e;
    console.error('RECORD_FAIL', e.message || e);
  } finally {
    await page.video().path().catch(() => null);
    await context.close();
    await browser.close();

    const webm = fs.readdirSync(videoDir).find((f) => f.endsWith('.webm'));
    const okEnough = !fatal && timings.length >= 15 && petitionId;
    if (!okEnough) {
      console.error('Bỏ mux P2', { fatal: fatal && String(fatal.message || fatal).slice(0, 180), timings: timings.length, petitionId });
      if (petitionId) {
        try {
          const admin = new Client('cleanup-hdsd-p2');
          if ((await admin.login('admin', ADMIN_PASS)).ok) await admin.json('DELETE', \`/api/app/petition/\${petitionId}\`);
        } catch (_) {}
      }
      process.exitCode = 1;
      return;
    }

    const narr = path.join(OUT, \`ho-so-p2-padded-\${STAMP}.mp3\`);
    const lines = [];
    for (const seg of META) {
      const file = path.isAbsolute(seg.file) ? seg.file : path.join(OUT, path.basename(seg.file));
      if (!fs.existsSync(file)) throw new Error('Thiếu audio ' + file);
      lines.push(\`file '\${file.replace(/\\\\/g, '/')}'\`);
      const t = timings.find((x) => x.id === seg.id);
      const pad = Math.max(0, Number(t?.padSilenceSec) || 0);
      if (pad > 0.05) {
        const sil = path.join(OUT, \`_sil_p2_\${seg.id}_\${Math.round(pad * 1000)}.mp3\`);
        execFileSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', String(pad), '-c:a', 'libmp3lame', '-q:a', '9', sil], { stdio: 'pipe' });
        lines.push(\`file '\${sil.replace(/\\\\/g, '/')}'\`);
      }
    }
    const list = path.join(OUT, \`ho-so-p2-pad-concat-\${STAMP}.txt\`);
    fs.writeFileSync(list, lines.join('\\n'));
    execFileSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', narr], { stdio: 'inherit' });
    const outMp4 = path.join(OUT, 'Huong-dan-ho-so-kien-nghi-phan-2.mp4');
    const arch = path.join(OUT, 'archive');
    fs.mkdirSync(arch, { recursive: true });
    if (fs.existsSync(outMp4)) {
      fs.renameSync(outMp4, path.join(arch, \`Huong-dan-ho-so-kien-nghi-phan-2-before-\${STAMP}.mp4\`));
    }
    mux(path.join(videoDir, webm), narr, outMp4, Math.max(0, trimStart - 0.15));
    console.log('OUT_P2', outMp4, 'sizeMB', (fs.statSync(outMp4).size / 1e6).toFixed(1));

    try {
      const admin = new Client('cleanup-hdsd-p2');
      if ((await admin.login('admin', ADMIN_PASS)).ok) {
        const del = await admin.json('DELETE', \`/api/app/petition/\${petitionId}\`);
        console.log('cleanup', del.status);
      }
    } catch (e) {
      console.warn('cleanup warn', e.message);
    }

    fs.writeFileSync(
      path.join(OUT, 'ho-so-kien-nghi-phan-2.status.json'),
      JSON.stringify(
        {
          clipId: 'ho-so-kien-nghi-phan-2',
          tts: 'done',
          record: 'done',
          qa: 'pending',
          part: 2,
          scenes: '01-15',
          outputFile: 'Huong-dan-ho-so-kien-nghi-phan-2.mp4',
          updatedAt: new Date().toISOString(),
          notes: 'P2: sửa/phối hợp/chuyển/KQ/CK; seed trim; CK công tắc D-35',
          petitionId,
          silentOver3: timings.filter((t) => (t.padSilenceSec || 0) > 2.9).map((t) => t.id),
          depthCheckS07: true,
          depthCheckS08: true,
          scriptFile: '01b-kich-ban-ho-so-kien-nghi-phan-2.md',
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
fs.writeFileSync(path.join(dir, 'record-ho-so-kien-nghi-phan-2.js'), out);
console.log('wrote record-ho-so-kien-nghi-phan-2.js', out.length, 'scenesP2chars', scenes.length);
