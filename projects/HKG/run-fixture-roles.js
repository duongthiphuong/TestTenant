/**
 * Fixture: admin_A sao chép phiên → gán chu_tri / thu_ky / thanh_vien / ho_tro
 * rồi ghi nhận trạng thái (để chạy SM_08+).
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
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `fixture-roles-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAcc(alias) {
  const line = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes(`\`${alias}\``));
  const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias, user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1500);
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return p;
}

(async () => {
  const admin = loadAcc('admin_A');
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
  await login(page, admin);

  await page.goto(BASE + '/meetings');
  await page.waitForTimeout(1500);
  // Prefer a "Công bố" meeting to copy if possible
  const published = page.locator('.e-gridcontent .e-row').filter({ hasText: 'Công bố' }).first();
  if ((await published.count()) > 0) {
    await published.locator('button[title="Sao chép"]').click({ force: true });
  } else {
    await page.locator('.e-gridcontent .e-row button[title="Sao chép"]').first().click({ force: true });
  }
  await page.waitForTimeout(2500);

  const title = `QA-AUTOTEST fixture roles ${STAMP}`;
  await page.locator('input[name="title"]').fill(title);
  await shot(page, '01-copied');

  // Dump labels related to participants / chủ trì
  const modal = page.locator('.modal-dialog.modal-fullscreen').filter({ hasText: /Tạo mới phiên họp|Sửa phiên/i }).first();
  const text = await modal.innerText();
  fs.writeFileSync(path.join(OUT, 'modal-text.txt'), text.slice(0, 8000));

  // Try find "Chủ trì" section and search users
  const rolesToAdd = [
    { label: 'Chủ trì', query: 'QA_chutri' },
    { label: 'Thư ký', query: 'QA_TK' },
    { label: 'Hỗ trợ', query: 'QA_hotro' },
  ];

  for (const r of rolesToAdd) {
    const label = modal.locator(`text=${r.label}`).first();
    if ((await label.count()) === 0) {
      console.log('missing label', r.label);
      continue;
    }
    await label.scrollIntoViewIfNeeded();
    const search = modal
      .locator(`xpath=//*[contains(normalize-space(.),"${r.label}")]/following::input[@placeholder="Tìm kiếm đối tượng" or @type="search"][1]`)
      .first();
    if ((await search.count()) === 0) {
      console.log('no search near', r.label);
      continue;
    }
    await search.click();
    await search.fill(r.query);
    await page.waitForTimeout(1200);
    const opt = page.locator('.e-popup .e-list-item, [role="option"], .e-list-item').filter({ hasText: r.query }).first();
    if ((await opt.count()) > 0 && (await opt.isVisible().catch(() => false))) {
      await opt.click();
      console.log('added', r.label, r.query);
    } else {
      const any = page.locator('.e-popup-open .e-list-item, .e-ddl.e-popup-open .e-list-item').first();
      if ((await any.count()) > 0) {
        const t = await any.innerText();
        await any.click();
        console.log('added fallback', r.label, t);
      } else {
        console.log('NO OPTION for', r.label, r.query);
        await shot(page, `no-opt-${r.label}`);
      }
    }
    await page.waitForTimeout(500);
  }

  // Thành viên / thành phần tham dự
  const tvSearch = modal.locator('input[placeholder="Tìm kiếm đối tượng"]').first();
  if ((await tvSearch.count()) > 0) {
    await tvSearch.click();
    await tvSearch.fill('QA_TV');
    await page.waitForTimeout(1200);
    const opt = page.locator('.e-popup .e-list-item, .e-list-item').filter({ hasText: /QA_TV|TV/i }).first();
    if ((await opt.count()) > 0) await opt.click().catch(() => {});
    else console.log('NO OPTION QA_TV');
  }

  await shot(page, '02-after-roles');

  // Set future dates
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const ds = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  const dates = modal.locator('input[placeholder="Chọn một ngày"]');
  if ((await dates.count()) >= 2) {
    await dates.nth(0).fill(ds);
    await dates.nth(1).fill(ds);
  }
  await modal.locator('input[placeholder="Giờ bắt đầu"]').first().fill('14:00');
  await modal.locator('input[placeholder="Giờ kết thúc"]').first().fill('16:00');

  await modal.locator('.modal-footer button.qc-btn-primary').filter({ hasText: /^Lưu$/ }).click();
  await page.waitForTimeout(3000);
  await shot(page, '03-after-save');

  await page.goto(BASE + '/meetings');
  await page.waitForTimeout(1500);
  await page.locator('#txt-search').fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  await shot(page, '04-list');
  const listText = await page.locator('body').innerText();
  const found = listText.includes(title);
  console.log('found on list', found);

  // Try Gửi Duyệt / Công bố if edit open
  if (found) {
    await page.locator('.e-gridcontent .e-row').filter({ hasText: 'QA-AUTOTEST fixture' }).locator('button[title="Chỉnh sửa"]').click({ force: true });
    await page.waitForTimeout(2000);
    await shot(page, '05-edit');
    const editModal = page.locator('.modal-dialog.modal-fullscreen').filter({ hasText: /Tạo mới phiên họp|Sửa|Thông tin phiên/i }).first();
    const footerBtns = await editModal.locator('.modal-footer button').allInnerTexts();
    console.log('footer', footerBtns);
  }

  fs.writeFileSync(
    path.join(OUT, 'RESULT.json'),
    JSON.stringify({ title, found, stamp: STAMP }, null, 2),
  );
  await browser.close();
  console.log('OUT', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
