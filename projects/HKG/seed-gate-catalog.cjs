'use strict';
/** Danh mục tối thiểu để dựng phiên khi tenant không còn loại/phòng mẫu. Idempotent. --purge chỉ xóa đúng hai tên này. */
const fs = require('fs');
const path = require('path');
const L = require('./w3-lib');

const PAIRS = [
  ['QA-AUTOTEST GATE-TPL TYPE', 'QA-AUTOTEST GATE-TPL ROOM'],
  ['QA-AUTOTEST U247_KEEP Loại', 'QA-AUTOTEST U247_KEEP Phòng'],
];
const purge = process.argv.includes('--purge');
const URLS = {
  types: ['/admin/meetings/types', 'Tìm theo tên, mô tả', '#name'],
  rooms: ['/admin/meetings/rooms', 'Tìm theo tên, mã phòng', '#meetingRoomName'],
};

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await L.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  const adm = await L.login(browser, 'admin_A');
  const page = adm.page;
  const list = async (set) => {
    const r = await adm.api('GET', `/odata/${set}?$top=50&$orderby=creationTime desc`);
    if (r.status !== 200 || !Array.isArray(r.json && r.json.value)) throw new Error('Không đọc được ' + set + ' HTTP ' + r.status);
    return r.json.value;
  };
  const hit = (rows, name) => rows.find((x) => Object.values(x).some((v) => v === name));
  const open = async (key) => {
    await page.goto(L.BASE + URLS[key][0], { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
  };
  const search = async (key, name) => {
    const box = page.locator(`input[placeholder="${URLS[key][1]}"]`);
    await box.fill(name);
    await box.press('Enter');
    await page.waitForTimeout(1500);
    return page.locator('.ant-table-tbody tr.ant-table-row', { hasText: name });
  };
  const confirm = () => page.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click();
  if (purge) {
    for (const [typeName, roomName] of PAIRS) for (const [key, name] of [['types', typeName], ['rooms', roomName]]) {
      await open(key);
      let left = 0;
      for (let i = 0; i < 5; i++) {
        const rows = await search(key, name);
        left = await rows.count();
        if (!left) break;
        await rows.first().getByRole('button', { name: 'Xóa' }).click();
        await page.waitForTimeout(600);
        await confirm();
        await page.waitForTimeout(1200);
        await open(key);
      }
      const still = hit(await list(key === 'types' ? 'MeetingTypes' : 'MeetingRooms'), name);
      console.log(JSON.stringify({ purge: key, left, still: !!still }));
      if (still) throw new Error('CLEANUP_FAILED ' + key);
    }
    await adm.ctx.close();
    await browser.close();
    return;
  }
  const jobs = PAIRS.flatMap(([typeName, roomName]) => [['types', 'MeetingTypes', typeName], ['rooms', 'MeetingRooms', roomName]]);
  for (const [key, set, name] of jobs) {
    if (hit(await list(set), name)) {
      console.log(JSON.stringify({ created: key, already: true }));
      continue;
    }
    await open(key);
    await page.locator('button:has-text("Thêm mới")').last().click();
    await page.waitForTimeout(800);
    await page.locator(URLS[key][2]).fill(name);
    const toastP = page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 }).then(async (el) => (await el.innerText()).replace(/\s+/g, ' ').trim()).catch(() => '');
    await page.locator('.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")').last().click();
    const toast = await toastP;
    await page.waitForTimeout(1200);
    const row = hit(await list(set), name);
    console.log(JSON.stringify({ created: key, toast: String(toast).slice(0, 140), ok: !!row }));
    if (!row) {
      const shot = path.join(__dirname, 'results', `gate-catalog-${key}-fail.png`);
      await page.screenshot({ path: shot });
      throw new Error('Không đọc lại được ' + key + ' sau khi lưu');
    }
  }
  await adm.ctx.close();
  await browser.close();
})().catch((e) => {
  console.error(String(e && e.message || e).split('\n')[0].slice(0, 300));
  process.exit(1);
});
