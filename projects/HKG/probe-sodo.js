/** Probe: Quản lý phòng họp + sơ đồ chỗ ngồi trên phiên */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const FIXTURE = 'QA-AUTOTEST-REG-F01-life-20260828';
const OUT = path.join(__dirname, 'results', `probe-sodo-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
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

(async () => {
  const acc = loadAlias('admin_A');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2F', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);

  const info = { url: BASE, steps: [] };

  // 1) Quản lý phòng họp — đi thẳng URL
  await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, '01-rooms.png'), fullPage: true });
  const roomBody = await page.locator('body').innerText();
  info.steps.push({
    step: 'rooms-list',
    url: page.url(),
    hasImport: /import|tải lên|upload|sơ đồ/i.test(roomBody),
    snippet: roomBody.replace(/\s+/g, ' ').slice(0, 1200),
  });

  // Mở phòng đầu tiên nếu có — force / evaluate
  const opened = await page.evaluate(() => {
    const row = document.querySelector('.e-gridcontent .e-row, .e-row');
    if (!row) return { ok: false, reason: 'no-row' };
    const btn =
      row.querySelector('button[title="Chỉnh sửa"]') ||
      row.querySelector('button[title*="Sửa"]') ||
      row.querySelector('button[title*="Chi tiết"]') ||
      row.querySelector('button');
    if (btn) {
      btn.click();
      return { ok: true, via: 'button', title: btn.getAttribute('title') || btn.innerText };
    }
    row.click();
    return { ok: true, via: 'row' };
  });
  await page.waitForTimeout(2000);
  if (!opened.ok) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, a')].find((e) => /Thêm|Tạo mới/i.test(e.innerText || ''));
      if (b) b.click();
    });
    await page.waitForTimeout(1500);
  }
  info.steps.push({ step: 'open-room', opened });
  await page.screenshot({ path: path.join(OUT, '02-room-detail.png'), fullPage: true });
  {
    const detail = await page.locator('body').innerText();
    const btns = await page.evaluate(() =>
      [...document.querySelectorAll('button, a.btn, label, input[type=file]')]
        .map((e) => ({
          text: (e.innerText || e.value || e.getAttribute('title') || e.getAttribute('accept') || '').replace(/\s+/g, ' ').trim(),
          tag: e.tagName,
          type: e.getAttribute('type') || '',
          disabled: !!(e.disabled || e.getAttribute('disabled') != null),
        }))
        .filter((x) => x.text && /sơ đồ|import|tải|upload|thư viện|ảnh|chọn|lưu|file|png|jpg/i.test(x.text + x.type))
        .slice(0, 50)
    );
    info.steps.push({
      step: 'room-detail',
      url: page.url(),
      hasSoDo: /sơ đồ/i.test(detail),
      hasImport: /import|tải lên|upload|thư viện|input type=\"file\"|type=\"file\"/i.test(detail) || btns.some((b) => b.type === 'file'),
      buttons: btns,
      snippet: detail.replace(/\s+/g, ' ').slice(0, 1500),
    });
  }

  // 2) Phiên fixture — section chỗ ngồi
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.locator('#txt-search').fill(FIXTURE);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  const meetRow = page.locator('.e-gridcontent .e-row').filter({ hasText: FIXTURE }).first();
  if ((await meetRow.count()) > 0) {
    await meetRow.locator('button[title="Chỉnh sửa"]').click({ force: true });
    await page.waitForSelector('text=/Cập nhật phiên họp|Thông tin phiên họp/i', { timeout: 15000 });
    await page.waitForTimeout(1500);

    // scroll / click tới chỗ ngồi
    const seatTab = page.locator('a, button, .nav-link, span').filter({ hasText: /chỗ ngồi|Sơ đồ/i });
    const n = await seatTab.count();
    for (let i = 0; i < Math.min(n, 8); i++) {
      const t = ((await seatTab.nth(i).innerText()) || '').trim();
      if (/chỗ ngồi|Sơ đồ/i.test(t)) {
        await seatTab.nth(i).click({ force: true }).catch(() => null);
        await page.waitForTimeout(800);
      }
    }
    // scroll modal
    await page.evaluate(() => {
      const m = document.querySelector('.modal-dialog, .modal-body, .modal-content');
      if (m) m.scrollTop = m.scrollHeight;
    });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, '03-meeting-seat.png'), fullPage: true });

    const modalText = await page.locator('.modal-dialog').first().innerText();
    const seatBtns = await page.evaluate(() =>
      [...document.querySelectorAll('.modal-dialog button, .modal-dialog a, .modal-dialog label, .modal-dialog input')]
        .map((e) => ({
          text: (e.innerText || e.value || e.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 80),
          disabled: !!(e.disabled || e.getAttribute('disabled') != null || e.classList.contains('disabled')),
          tag: e.tagName,
        }))
        .filter((x) => x.text && /chọn|tất cả|sơ đồ|phòng|ghế|xếp|import|lưu/i.test(x.text))
        .slice(0, 50)
    );
    info.steps.push({
      step: 'meeting-seat',
      hasChuaXep: /chưa xếp/i.test(modalText),
      hasChonTatCa: /chọn tất cả/i.test(modalText),
      hasSoDoPhong: /sơ đồ phòng|phòng họp/i.test(modalText),
      snippet: modalText.replace(/\s+/g, ' ').slice(0, 1500),
      seatBtns,
    });
  } else {
    info.steps.push({ step: 'meeting-seat', error: 'fixture not found' });
  }

  fs.writeFileSync(path.join(OUT, 'probe.json'), JSON.stringify(info, null, 2), 'utf8');
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
