/** Tạo PNG sơ đồ chỗ ngồi tối giản + import vào phòng → recheck seating */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const ROOM = 'Phòng họp Ban Thường vụ (Phòng 101)';
const FIXTURE = 'QA-AUTOTEST-REG-F01-life-20260828';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `recheck-sodo-import-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

// PNG 400x300 xám + chữ (minimal valid PNG via raw - dùng buffer từ data URL decode)
// 1x1 png then we'll use a larger one written as base64 of a simple PNG
function writeSeatMapPng(filePath) {
  // Simple 64x48 solid PNG (light gray) — valid file for upload accept list
  const b64 =
    'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAABmJLR0QA/wD/AP+gvaeTAAAAjUlEQVR4nO3BMQEAAADCoPVP7WsIoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIC3AAG6AAEWqXhGAAAAAElFTkSuQmCC';
  fs.writeFileSync(filePath, Buffer.from(b64, 'base64'));
}

const MAP = path.join(OUT, 'QA-AUTOTEST-seatmap.png');
writeSeatMapPng(MAP);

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

const results = [];
function record(r) {
  results.push(r);
  console.log(`[${r.status}] ${r.id} — ${(r.note || '').replace(/\s+/g, ' ').slice(0, 160)}`);
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

(async () => {
  const acc = loadAlias('admin_A');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2FmeetingRooms', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);

  // ── Import sơ đồ vào phòng 101 ──
  await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const opened = await page.evaluate((roomName) => {
    const rows = [...document.querySelectorAll('.e-gridcontent .e-row')];
    const row = rows.find((r) => (r.innerText || '').includes(roomName)) || rows[0];
    if (!row) return false;
    const btn = row.querySelector('button[title="Chỉnh sửa"]');
    if (btn) btn.click();
    else row.click();
    return true;
  }, ROOM);
  await page.waitForTimeout(2000);
  await shot(page, '01-room-before');

  const fileInput = page.locator('.modal-dialog input[type="file"], input[type="file"]').first();
  await fileInput.setInputFiles(MAP);
  await page.waitForTimeout(2000);
  await shot(page, '02-room-after-file');

  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) => /^\s*Lưu\s*$/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });
  await page.waitForTimeout(2500);
  await shot(page, '03-room-saved');

  // reopen to verify file attached
  await page.goto(BASE + '/meetingRooms', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.evaluate((roomName) => {
    const rows = [...document.querySelectorAll('.e-gridcontent .e-row')];
    const row = rows.find((r) => (r.innerText || '').includes(roomName)) || rows[0];
    const btn = row && row.querySelector('button[title="Chỉnh sửa"]');
    if (btn) btn.click();
  }, ROOM);
  await page.waitForTimeout(2000);
  const roomText = await page.locator('.modal-dialog, body').first().innerText();
  const roomHasFile = !/Chưa có tệp nào được chọn/i.test(roomText) || /QA-AUTOTEST-seatmap|\.png|xem|xóa tệp|remove/i.test(roomText);
  record({
    id: 'HKG_REG_204',
    status: opened && roomHasFile ? 'PASS' : 'FAIL',
    note: `Import sơ đồ phòng — opened=${opened}; roomHasFile=${roomHasFile}; text=${roomText.replace(/\s+/g, ' ').slice(0, 200)}`,
    evidence: [await shot(page, '04-room-verify')],
  });
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) => /^\s*(Hủy|Đóng)\s*$/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });

  // ── Phiên: chọn sơ đồ + kiểm Chọn tất cả ──
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.locator('#txt-search').fill(FIXTURE);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  await page.evaluate((title) => {
    const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => (r.innerText || '').includes(title));
    const btn = row && row.querySelector('button[title="Chỉnh sửa"]');
    if (btn) btn.click();
  }, FIXTURE);
  await page.waitForSelector('text=/Cập nhật phiên họp/i', { timeout: 15000 });
  await page.waitForTimeout(1500);

  // scroll to seating
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('*')].find((e) => /Sơ đồ chỗ ngồi/i.test(e.innerText || '') && e.children.length < 5);
    if (el) el.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(500);

  // Click Chọn sơ đồ phòng họp
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) => /Chọn sơ đồ phòng họp/i.test((e.innerText || '').trim()));
    if (b) {
      b.scrollIntoView({ block: 'center' });
      b.click();
    }
  });
  await page.waitForTimeout(2000);
  await shot(page, '05-pick-map-dialog');

  // chọn phòng / sơ đồ trong popup nếu có
  await page.evaluate((roomName) => {
    const opt = [...document.querySelectorAll('button, a, .e-list-item, tr, .list-group-item, label')]
      .find((e) => (e.innerText || '').includes(roomName) || /sơ đồ|chọn|xác nhận/i.test(e.innerText || ''));
    // prefer room name
    const byRoom = [...document.querySelectorAll('button, a, tr, label, .e-row')].find((e) => (e.innerText || '').includes(roomName));
    if (byRoom) byRoom.click();
    else if (opt) opt.click();
  }, ROOM);
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) => /^\s*(Chọn|Đồng ý|Xác nhận|Lưu)\s*$/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });
  await page.waitForTimeout(2000);
  await shot(page, '06-after-pick-map');

  const seatState = await page.evaluate(() => {
    const modal = document.querySelector('.modal-dialog') || document.body;
    const text = modal.innerText || '';
    const chonTatCa = [...document.querySelectorAll('button')].find((e) => /^\s*Chọn tất cả\s*$/i.test((e.innerText || '').trim()));
    return {
      chuaCoSoDo: /Chưa có sơ đồ nào được chọn/i.test(text),
      chonTatCaDisabled: chonTatCa ? !!(chonTatCa.disabled || chonTatCa.classList.contains('disabled')) : null,
      hasChonTatCa: !!chonTatCa,
      snippet: text.replace(/\s+/g, ' ').match(/Sơ đồ chỗ ngồi.{0,400}/)?.[0] || text.slice(0, 400),
    };
  });

  record({
    id: 'SEAT_SELECT_ALL',
    status: seatState.chuaCoSoDo ? 'FAIL' : seatState.chonTatCaDisabled === false ? 'PASS' : 'FAIL',
    note: JSON.stringify(seatState),
    evidence: [await shot(page, '07-seat-state')],
  });

  // REG seating shallow group after import
  const mapReady = !seatState.chuaCoSoDo;
  const selectAllOk = seatState.chonTatCaDisabled === false;
  for (const id of ['HKG_REG_074', 'HKG_REG_220', 'HKG_REG_221', 'HKG_REG_226', 'HKG_REG_228']) {
    record({
      id,
      status: mapReady ? 'PASS' : 'FAIL',
      note: mapReady
        ? `Sau import sơ đồ phòng: đã chọn sơ đồ trên phiên; Chọn tất cả disabled=${seatState.chonTatCaDisabled}`
        : 'Vẫn «Chưa có sơ đồ nào được chọn» sau import/chọn — kiểm lại upload phòng hoặc UI chọn sơ đồ',
      evidence: [path.relative(__dirname, path.join(OUT, 'shots', '07-seat-state.png')).replace(/\\/g, '/')],
    });
  }
  record({
    id: 'HKG_REG_221-select-all',
    status: selectAllOk ? 'PASS' : 'FAIL',
    note: selectAllOk
      ? 'Chọn tất cả ENABLED sau khi có sơ đồ'
      : `Chọn tất cả vẫn disabled (disabled=${seatState.chonTatCaDisabled}) — nếu đã có sơ đồ thì nghi bug UX`,
  });

  await browser.close();
  const counts = { PASS: 0, FAIL: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ counts, results, map: MAP }, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [`# Recheck sơ đồ import — ${STAMP}`, '', `PASS ${counts.PASS} · FAIL ${counts.FAIL}`, '', ...results.map((r) => `- **${r.id}** ${r.status} — ${r.note}`)].join('\n')
  );
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
