/** Retry upload sơ đồ phòng — chờ tên file hiện rồi Lưu; rồi Chọn sơ đồ trên phiên */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const OUT = path.join(__dirname, 'results', `probe-sodo-upload2-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

// Larger simple PNG (~200x150) 
function writePng(p) {
  // use playwright to generate? fallback tiny png
  const { createCanvas } = (() => {
    try {
      return require('canvas');
    } catch {
      return {};
    }
  })();
  if (createCanvas) {
    const c = createCanvas(400, 300);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e8eef5';
    ctx.fillRect(0, 0, 400, 300);
    ctx.fillStyle = '#333';
    ctx.font = '20px sans-serif';
    ctx.fillText('QA-AUTOTEST seatmap', 80, 150);
    fs.writeFileSync(p, c.toBuffer('image/png'));
  } else {
    // 100x100 gray PNG (precomputed)
    const b64 =
      'iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAAnElEQVR4nO3BMQEAAADCoPVP7WsIoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIC3ARm+AAFQqG+2AAAAAElFTkSuQmCC';
    fs.writeFileSync(p, Buffer.from(b64, 'base64'));
  }
}

const MAP = path.join(OUT, 'QA-AUTOTEST-seatmap.png');
writePng(MAP);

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

(async () => {
  const acc = loadAlias('admin_A');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  page.on('console', (m) => fs.appendFileSync(path.join(OUT, 'console.log'), m.type() + ': ' + m.text() + '\n'));
  page.on('response', async (res) => {
    if (/upload|meetingRoom|blob|file/i.test(res.url()) && res.request().method() !== 'GET') {
      fs.appendFileSync(path.join(OUT, 'net.log'), res.status() + ' ' + res.request().method() + ' ' + res.url() + '\n');
    }
  });

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2FmeetingRooms', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);

  await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => /PH-BTV-101|Ban Thường vụ/i.test(r.innerText || ''));
    row?.querySelector('button[title="Chỉnh sửa"]')?.click();
  });
  await page.waitForTimeout(2000);

  // click the visible Chọn button in upload zone then set files on the input
  const input = page.locator('input[type="file"]').first();
  await input.setInputFiles(MAP);
  // wait for filename or preview
  await page.waitForTimeout(3000);
  let modal = await page.locator('.modal-dialog').innerText();
  fs.writeFileSync(path.join(OUT, 'after-setfiles.txt'), modal);
  await page.screenshot({ path: path.join(OUT, 'after-setfiles.png'), fullPage: true });

  // If still empty, try FileChooser
  if (/Chưa có tệp nào được chọn/i.test(modal)) {
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => [null]),
      page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((e) => /^\s*Chọn\s*$/i.test((e.innerText || '').trim()));
        if (b) b.click();
      }),
    ]);
    const fc = Array.isArray(chooser) ? chooser[0] : chooser;
    if (fc) await fc.setFiles(MAP);
    await page.waitForTimeout(3000);
    modal = await page.locator('.modal-dialog').innerText();
    fs.writeFileSync(path.join(OUT, 'after-chooser.txt'), modal);
    await page.screenshot({ path: path.join(OUT, 'after-chooser.png'), fullPage: true });
  }

  const hasFile = !/Chưa có tệp nào được chọn/i.test(modal);
  console.log(JSON.stringify({ hasFile, modalSlice: modal.replace(/\s+/g, ' ').slice(0, 500) }, null, 2));

  if (hasFile) {
    await page.evaluate(() => {
      [...document.querySelectorAll('button')].find((e) => /^\s*Lưu\s*$/i.test((e.innerText || '').trim()))?.click();
    });
    await page.waitForTimeout(3000);
  }

  // Meeting: open seating, click center Chọn sơ đồ, dump dialog HTML-ish text
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.locator('#txt-search').fill('QA-AUTOTEST-REG-F01-life-20260828');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  await page.evaluate(() => {
    const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => /F01-life/i.test(r.innerText || ''));
    row?.querySelector('button[title="Chỉnh sửa"]')?.click();
  });
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    [...document.querySelectorAll('button')].find((e) => /Chọn sơ đồ phòng họp/i.test(e.innerText || ''))?.click();
  });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, 'seat-1.png'), fullPage: true });
  // click again center button if still there
  await page.evaluate(() => {
    const bs = [...document.querySelectorAll('button')].filter((e) => /Chọn sơ đồ phòng họp/i.test(e.innerText || ''));
    bs[bs.length - 1]?.click();
  });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, 'seat-2.png'), fullPage: true });
  const body = await page.locator('body').innerText();
  fs.writeFileSync(path.join(OUT, 'seat-body.txt'), body);
  console.log('SEAT_SLICE', body.replace(/\s+/g, ' ').match(/Sắp xếp|sơ đồ|Chọn|phòng.{0,200}/gi)?.slice(0, 20));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
