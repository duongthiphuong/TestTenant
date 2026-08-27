/** Chạy riêng HKG_SM_53 + SM_54 sau khi fix resetListPage */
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
const OUT = path.join(__dirname, 'results', `sm53-54-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAccount() {
  const cells = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n').find((l) => l.includes('`admin_A`')).split('|').map((s) => s.trim()).filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

function fmtVN(d) {
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

(async () => {
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings');
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);

  const results = [];
  const record = (r) => { results.push(r); console.log(`[${r.status}] ${r.id}`, r.note || r.reason || ''); };

  await page.goto(BASE + '/meetings');
  await page.waitForTimeout(1500);
  await page.locator('.e-gridcontent .e-row button[title="Sao chép"]').first().click({ force: true });
  await page.waitForTimeout(2000);

  const title = `QA-AUTOTEST lịch smoke ${STAMP}`;
  await page.locator('input[name="title"]').fill(title);
  const d = new Date(); d.setDate(d.getDate() + 2);
  const ds = fmtVN(d);
  const m = page.locator('.modal-dialog.modal-fullscreen');
  const dates = m.locator('input[placeholder="Chọn một ngày"]');
  await dates.nth(0).fill(ds);
  await dates.nth(1).fill(ds);
  await m.locator('input[placeholder="Giờ bắt đầu"]').first().fill('09:00');
  await m.locator('input[placeholder="Giờ kết thúc"]').first().fill('11:00');

  const before = await shot(page, 'HKG_SM_53-before');
  await page.locator('.modal-dialog.modal-fullscreen .modal-footer button.qc-btn-primary').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(2500);
  const after = await shot(page, 'HKG_SM_53-after');

  await page.goto(BASE + '/meetings');
  await page.waitForTimeout(1500);
  await page.locator('#txt-search').fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  const list = await shot(page, 'HKG_SM_53-list');
  const text = await page.locator('body').innerText();

  if (text.includes(title)) {
    record({ id: 'HKG_SM_53', status: 'PASS', evidence: [before, after, list], note: `Sao chép + lưu nháp OK. ${title}` });
    const okTime = /09:00|9:00|11:00/.test(text);
    record({
      id: 'HKG_SM_54',
      status: okTime ? 'PASS' : 'FAIL',
      evidence: [list],
      note: okTime ? 'List có tiêu đề + giờ 09:00–11:00' : 'Không thấy giờ trên list',
    });
  } else {
    record({ id: 'HKG_SM_53', status: 'FAIL', evidence: [before, after, list], reason: 'Không thấy trên list sau Lưu' });
    record({ id: 'HKG_SM_54', status: 'BLOCKED', reason: 'Phụ thuộc SM_53' });
  }

  // cleanup
  const row = page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA-AUTOTEST' });
  if ((await row.count()) > 0) {
    await row.first().locator('button[title="Xóa"]').click({ force: true });
    await page.waitForTimeout(500);
    await page.locator('button:has-text("Đồng ý"), button:has-text("OK")').last().click().catch(() => {});
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ results }, null, 2));
  console.log('OUT', OUT);
})().catch(console.error);
