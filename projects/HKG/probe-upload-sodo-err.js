/** Probe UploadFileTemp — bắt status/body + requestfailed (như F12) */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-upload-sodo-err-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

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

function writeJpg(p) {
  const b64 =
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDAREAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AKwA//9k=';
  fs.writeFileSync(p, Buffer.from(b64, 'base64'));
}

(async () => {
  const acc = loadAlias('admin_A');
  const net = [];
  const failed = [];
  const cons = [];
  const toasts = [];

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (m) => cons.push({ type: m.type(), text: m.text().slice(0, 500) }));
  page.on('pageerror', (e) => cons.push({ type: 'pageerror', text: String(e.message || e).slice(0, 500) }));
  page.on('requestfailed', (req) => {
    failed.push({
      url: req.url(),
      method: req.method(),
      failure: req.failure() && req.failure().errorText,
      resourceType: req.resourceType(),
    });
  });
  page.on('response', async (res) => {
    const url = res.url();
    if (!/Upload|SaveFile|MeetingRoom|meetingroom|blob|document/i.test(url)) return;
    let body = '';
    try {
      body = (await res.text()).slice(0, 3000);
    } catch (e) {
      body = '[read body fail: ' + String(e.message || e) + ']';
    }
    const headers = res.headers();
    net.push({
      status: res.status(),
      statusText: res.statusText(),
      ok: res.ok(),
      method: res.request().method(),
      url,
      contentType: headers['content-type'] || '',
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

  await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => /PH-BTV-101/i.test(r.innerText || ''));
    row?.querySelector('button[title="Chỉnh sửa"]')?.click();
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, '00-modal.png'), fullPage: true });

  async function uploadCase(label, fileName) {
    const filePath = path.join(OUT, fileName);
    writeJpg(filePath);
    // ensure modal open
    if ((await page.locator('.modal-dialog').filter({ hasText: /Chỉnh sửa phòng họp/i }).count()) === 0) {
      await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1000);
      await page.evaluate(() => {
        const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => /PH-BTV-101/i.test(r.innerText || ''));
        row?.querySelector('button[title="Chỉnh sửa"]')?.click();
      });
      await page.waitForTimeout(2000);
    }

    const beforeNet = net.length;
    const beforeFail = failed.length;
    const input = page.locator('.modal-dialog input[type="file"], input[type="file"]').first();
    await input.setInputFiles({ name: fileName, mimeType: 'image/jpeg', buffer: fs.readFileSync(filePath) });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: path.join(OUT, `${label}.png`), fullPage: true });
    const bodyText = await page.locator('body').innerText();
    const loi = (bodyText.match(/Lỗi[^\n]{0,160}/g) || []).slice(0, 5);
    toasts.push({ label, fileName, loi, bodyHasLoi: /Lỗi tải tài liệu/i.test(bodyText) });
    return {
      label,
      fileName,
      newNet: net.slice(beforeNet),
      newFail: failed.slice(beforeFail),
      loi,
    };
  }

  const caseA = await uploadCase('A-ascii', 'QA-AUTOTEST-seatmap.jpg');
  const caseB = await uploadCase('B-unicode', 'ảnh sơ đồ phòng họp.jpg');

  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), endpoint: '/api/MeetingRooms/UploadFileTemp' },
    caseA,
    caseB,
    netAll: net,
    failedAll: failed,
    consErrors: cons.filter((c) => c.type === 'error' || c.type === 'pageerror' || /error|fail|lỗi/i.test(c.text)).slice(0, 50),
    toasts,
  };
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Probe UploadFileTemp — ${STAMP}`,
      '',
      '## Case A ASCII',
      '```json',
      JSON.stringify(caseA, null, 2),
      '```',
      '',
      '## Case B unicode filename',
      '```json',
      JSON.stringify(caseB, null, 2),
      '```',
      '',
      '## All net',
      '```json',
      JSON.stringify(net, null, 2),
      '```',
      '',
      '## requestfailed',
      '```json',
      JSON.stringify(failed, null, 2),
      '```',
    ].join('\n'),
    'utf8'
  );
  console.log(
    JSON.stringify(
      {
        out: OUT,
        caseA: { loi: caseA.loi, net: caseA.newNet.map((n) => ({ status: n.status, url: n.url, body: n.body.slice(0, 200) })), fail: caseA.newFail },
        caseB: { loi: caseB.loi, net: caseB.newNet.map((n) => ({ status: n.status, url: n.url, body: n.body.slice(0, 200) })), fail: caseB.newFail },
        failedAll: failed,
      },
      null,
      2
    )
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
