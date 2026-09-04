/**
 * Dig upload/preview sơ đồ phòng — ảnh thật (không 1×1), bắt size API, preview card, Save phòng, reload.
 * Không đụng L-03 (confirm trên phiên). Cleanup: bỏ ảnh QA-AUTOTEST khỏi phòng nếu Save được.
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const ROOM = 'PH-BTV-101';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-upload-sodo-dig-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const CHROME =
  'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe';

function loadAlias(alias) {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`' + alias + '`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(OUT, p);
}

async function makeRealJpeg(page, filePath, w, h, label) {
  // Vẽ canvas → JPEG bytes thật (không 1×1)
  const b64 = await page.evaluate(
    ({ w, h, label }) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#e8f0fe';
      ctx.fillRect(40, 40, w - 80, h - 80);
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        ctx.strokeRect(60 + i * 70, 80, 50, 40);
      }
      ctx.fillStyle = '#111';
      ctx.font = '24px sans-serif';
      ctx.fillText(label, 60, 50);
      return c.toDataURL('image/jpeg', 0.92).split(',')[1];
    },
    { w, h, label }
  );
  const buf = Buffer.from(b64, 'base64');
  fs.writeFileSync(filePath, buf);
  return buf.length;
}

(async () => {
  const acc = loadAlias('admin_A');
  const net = [];
  const cons = [];
  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A', room: ROOM },
    findings: [],
  };

  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (m) => {
    if (m.type() === 'error' || /error|fail|lỗi/i.test(m.text())) cons.push({ type: m.type(), text: m.text().slice(0, 400) });
  });
  page.on('pageerror', (e) => cons.push({ type: 'pageerror', text: String(e.message || e).slice(0, 400) }));
  page.on('response', async (res) => {
    const url = res.url();
    if (!/UploadFileTemp|SaveFile|DocumentBytes|MeetingRoom/i.test(url)) return;
    let body = '';
    try {
      const ct = res.headers()['content-type'] || '';
      if (/json/i.test(ct)) body = (await res.text()).slice(0, 2500);
      else if (/image/i.test(ct)) body = `[image ${ct} len≈${(await res.body()).length}]`;
      else body = (await res.text()).slice(0, 200);
    } catch (e) {
      body = '[read fail] ' + String(e.message || e).slice(0, 80);
    }
    net.push({
      status: res.status(),
      method: res.request().method(),
      url: url.slice(0, 220),
      body,
    });
  });

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2FmeetingRooms', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);

  // Tạo file JPEG thật trên document trống
  const fileName = `QA-AUTOTEST-sodo-${STAMP.replace(/[:.]/g, '')}.jpg`;
  const filePath = path.join(OUT, fileName);
  const byteLen = await makeRealJpeg(page, filePath, 800, 500, 'QA-AUTOTEST SODO DIG');
  report.uploadFile = { fileName, byteLen };

  async function openEditRoom() {
    await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForTimeout(1500);
    await page.evaluate((code) => {
      const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => new RegExp(code, 'i').test(r.innerText || ''));
      row?.querySelector('button[title="Chỉnh sửa"]')?.click();
    }, ROOM);
    await page.waitForTimeout(2500);
  }

  await openEditRoom();
  report.beforeModal = await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /Chỉnh sửa phòng họp|phòng họp/i.test(m.innerText || ''));
    const imgs = [...(modal || document).querySelectorAll('img')].map((img) => ({
      src: (img.getAttribute('src') || '').slice(0, 120),
      w: img.naturalWidth,
      h: img.naturalHeight,
      complete: img.complete,
      display: getComputedStyle(img).display,
      box: img.getBoundingClientRect(),
    }));
    const cards = [...(modal || document).querySelectorAll('[class*=card], [class*=preview], [class*=image], .e-card')].length;
    return {
      modalText: modal ? (modal.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 600) : null,
      imgCount: imgs.length,
      imgs: imgs.slice(0, 10),
      cards,
      hasEmptyHint: /Chưa có|không có sơ đồ|empty/i.test(modal ? modal.innerText : ''),
    };
  });
  report.beforeModal.shot = await shot(page, '00-before-upload');

  const beforeNet = net.length;
  const input = page.locator('.modal-dialog input[type="file"], input[type="file"]').first();
  await input.setInputFiles({ name: fileName, mimeType: 'image/jpeg', buffer: fs.readFileSync(filePath) });
  await page.waitForTimeout(6000);
  report.afterUploadShot = await shot(page, '01-after-upload');

  const uploadRes = net.slice(beforeNet).filter((n) => /UploadFileTemp/i.test(n.url));
  const saveFileRes = net.slice(beforeNet).filter((n) => /SaveFile/i.test(n.url));
  const docBytes = net.slice(beforeNet).filter((n) => /DocumentBytes/i.test(n.url));

  let uploadJson = null;
  try {
    uploadJson = uploadRes[0] ? JSON.parse(uploadRes[0].body) : null;
  } catch (_) {}

  report.uploadApi = {
    uploadRes,
    saveFileRes: saveFileRes.map((r) => ({ status: r.status, body: r.body.slice(0, 500) })),
    docBytes: docBytes.map((r) => ({ status: r.status, body: r.body.slice(0, 120) })),
    parsed: uploadJson,
    sizeField: uploadJson && uploadJson.size,
    sizeIsZero: uploadJson && uploadJson.size === 0,
    clientBytes: byteLen,
  };

  if (uploadJson && uploadJson.size === 0 && byteLen > 1000) {
    report.findings.push({
      id: 'UPLOAD_SIZE_ZERO',
      severity: 'HIGH',
      note: `UploadFileTemp trả size:0 trong khi file client ${byteLen} bytes — metadata sai / blob rỗng nghi ngờ`,
    });
  }

  report.previewAfterUpload = await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /phòng họp/i.test(m.innerText || '')) || document.body;
    const imgs = [...modal.querySelectorAll('img')].map((img) => ({
      src: (img.getAttribute('src') || '').slice(0, 160),
      nw: img.naturalWidth,
      nh: img.naturalHeight,
      cw: img.clientWidth,
      ch: img.clientHeight,
      complete: img.complete,
    }));
    const whiteOrEmpty = imgs.filter((i) => i.complete && (i.nw === 0 || i.nh === 0 || (i.cw > 20 && i.ch > 20 && i.nw <= 1)));
    const bodyLoi = (document.body.innerText.match(/Lỗi[^\n]{0,120}/g) || []).slice(0, 5);
    return { imgs: imgs.slice(0, 12), whiteOrEmpty, bodyLoi, textSlice: (modal.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 500) };
  });

  if (report.previewAfterUpload.whiteOrEmpty.length) {
    report.findings.push({
      id: 'PREVIEW_WHITE_OR_ZERO',
      severity: 'MED',
      note: `Preview có ${report.previewAfterUpload.whiteOrEmpty.length} img naturalWidth/Height = 0 hoặc 1px`,
    });
  }

  // Save phòng họp (Lưu) — rồi mở lại xem sơ đồ còn không
  const saveClicked = await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /phòng họp/i.test(m.innerText || ''));
    if (!modal) return null;
    const btn = [...modal.querySelectorAll('button')].find((b) => /^\s*Lưu\s*$/i.test((b.innerText || '').trim()));
    if (!btn) return 'no-save-btn';
    btn.click();
    return (btn.innerText || '').trim();
  });
  report.saveClicked = saveClicked;
  await page.waitForTimeout(4000);
  report.afterSaveShot = await shot(page, '02-after-save');

  await openEditRoom();
  report.afterReload = await page.evaluate((fname) => {
    const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /phòng họp/i.test(m.innerText || '')) || document.body;
    const text = (modal.innerText || '').replace(/\s+/g, ' ');
    const imgs = [...modal.querySelectorAll('img')].map((img) => ({
      src: (img.getAttribute('src') || '').slice(0, 160),
      nw: img.naturalWidth,
      nh: img.naturalHeight,
    }));
    return {
      hasFileName: text.includes(fname) || /QA-AUTOTEST-sodo/i.test(text),
      textSlice: text.slice(0, 600),
      imgs: imgs.slice(0, 12),
      imgBroken: imgs.filter((i) => i.nw === 0 && i.nh === 0),
    };
  }, fileName);
  report.afterReload.shot = await shot(page, '03-reload-edit');

  if (report.afterReload.hasFileName && report.afterReload.imgBroken.length) {
    report.findings.push({
      id: 'PERSIST_BUT_PREVIEW_BROKEN',
      severity: 'HIGH',
      note: 'Tên file còn sau Save/reload nhưng img natural size 0 — preview hỏng',
    });
  }
  if (saveClicked === 'Lưu' && !report.afterReload.hasFileName && uploadJson) {
    report.findings.push({
      id: 'UPLOAD_NOT_PERSISTED',
      severity: 'HIGH',
      note: 'UploadTemp OK nhưng sau Lưu + mở lại không thấy tên file QA-AUTOTEST',
    });
  }

  // Cleanup best-effort: xóa ảnh QA-AUTOTEST trong modal nếu có nút xóa
  const cleaned = await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /phòng họp/i.test(m.innerText || ''));
    if (!modal) return { ok: false, reason: 'no-modal' };
    const cards = [...modal.querySelectorAll('*')].filter((e) => /QA-AUTOTEST-sodo/i.test(e.innerText || ''));
    let deleted = 0;
    for (const c of cards) {
      const btn = c.querySelector('button[title*="Xóa"], button[title*="xóa"], .bi-trash, .fa-trash') ||
        c.parentElement?.querySelector('button[title*="Xóa"], button[title*="Delete"]');
      if (btn) {
        btn.click();
        deleted++;
      }
    }
    // confirm nếu có
    const yes = [...document.querySelectorAll('button')].find((b) => /^\s*(Đồng ý|Xóa|OK|Yes)\s*$/i.test((b.innerText || '').trim()));
    if (yes && deleted) yes.click();
    return { ok: deleted > 0, deleted };
  });
  report.cleanup = cleaned;
  if (cleaned.ok) {
    await page.waitForTimeout(1000);
    await page.evaluate(() => {
      const modal = [...document.querySelectorAll('.modal-dialog')].find((m) => /phòng họp/i.test(m.innerText || ''));
      const btn = [...(modal || document).querySelectorAll('button')].find((b) => /^\s*Lưu\s*$/i.test((b.innerText || '').trim()));
      btn?.click();
    });
    await page.waitForTimeout(2000);
  }
  report.cleanupShot = await shot(page, '04-cleanup');
  report.consErrors = cons.slice(0, 30);
  report.netRelevant = net.filter((n) => /UploadFileTemp|SaveFile/i.test(n.url));

  // Verdict
  if (!report.findings.length) {
    report.verdict =
      uploadJson && uploadJson.size > 0
        ? 'Upload OK — size>0; không thấy preview hỏng trong lượt này'
        : uploadJson
          ? 'Upload 200 nhưng size:0 với file lớn — nghi Application Bug metadata/blob'
          : 'Không bắt được UploadFileTemp';
  } else {
    report.verdict = 'Có finding — xem findings[]';
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Probe upload sơ đồ dig — ${STAMP}`,
      '',
      `Room: ${ROOM} · file: ${fileName} · clientBytes: ${byteLen}`,
      '',
      `## Verdict`,
      report.verdict,
      '',
      '## Findings',
      ...report.findings.map((f) => `- **${f.id}** (${f.severity}): ${f.note}`),
      !report.findings.length ? '- (none)' : '',
      '',
      '## Upload API',
      '```json',
      JSON.stringify(report.uploadApi, null, 2).slice(0, 3500),
      '```',
      '',
      '## Preview after upload',
      '```json',
      JSON.stringify(report.previewAfterUpload, null, 2).slice(0, 2000),
      '```',
      '',
      '## After Save + reload',
      '```json',
      JSON.stringify(report.afterReload, null, 2).slice(0, 2000),
      '```',
      '',
      `Shots: ${OUT}/shots`,
    ].join('\n'),
    'utf8'
  );
  console.log(
    JSON.stringify(
      {
        out: OUT,
        byteLen,
        sizeField: report.uploadApi.sizeField,
        findings: report.findings.map((f) => f.id),
        verdict: report.verdict,
      },
      null,
      2
    )
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
