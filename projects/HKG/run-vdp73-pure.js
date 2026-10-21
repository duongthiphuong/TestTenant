const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib');

const LOCAL = path.join(__dirname, '.env.readiness.local');
const OUT_DIR = path.join(__dirname, 'evidence', 'HKG_VDP_73');
fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const state = JSON.parse(fs.readFileSync(LOCAL, 'utf8'));
  const uInfo = state.users.find((x) => x.alias === 'ready_chutri_pure');
  if (!uInfo) {
    console.error('User ready_chutri_pure not found in readiness state!');
    process.exit(1);
  }

  const browser = await W.chromium.launch({ headless: true });
  const admin = await W.session(browser, 'admin_A');
  const quanly = await W.session(browser, 'quan_ly');

  const id = 'HKG_VDP_73';
  const RUN_ID = 'PURE' + Date.now();
  const T = (suffix) => `QA-AUTOTEST ${id} ${RUN_ID} ${suffix}`;

  const nhap = T('NHAP');
  const cd = T('CD');
  const cb = T('CB');
  const CHAIR = 'QA-AUTOTEST Chủ trì thuần túy';

  console.log(`[1/5] Seeding 3 meetings with chair = "${CHAIR}"...`);

  // 1. Tạo bản nháp
  console.log(`Creating draft: ${nhap}...`);
  const rNhap = await W.createDraft(admin.page, { title: nhap, chair: CHAIR });
  console.log('Draft created toast:', rNhap.toast);

  // 2. Tạo bản chờ duyệt
  console.log(`Creating pending: ${cd}...`);
  const rCd = await W.createDraft(admin.page, { title: cd, chair: CHAIR });
  console.log('Pending created toast:', rCd.toast);
  await W.openEdit(admin.page, cd);
  await W.clickSave(admin.page, 'Gửi Duyệt');
  console.log('Pending sent for approval.');

  // 3. Tạo bản công bố
  console.log(`Creating published: ${cb}...`);
  const rCb = await W.createDraft(admin.page, { title: cb, chair: CHAIR });
  console.log('Published created toast:', rCb.toast);
  await W.openEdit(admin.page, cb);
  await W.clickSave(admin.page, 'Gửi Duyệt');
  await admin.page.waitForTimeout(2000);
  await W.openEdit(quanly.page, cb);
  await W.clickSave(quanly.page, 'Công bố');
  console.log('Published approved and published.');

  // Verify on admin API
  const found = await W.findLike(admin, `QA-AUTOTEST ${id} ${RUN_ID}`);
  console.log(`[2/5] Seeded meetings found in API: ${found.length} (expected 3)`);
  for (const m of found) {
    console.log(` - ID: ${m.id}, Title: ${m.title}, Status: ${W.ST[m.status] || m.status}`);
  }

  // Session for pure chair
  console.log(`[3/5] Logging in as pure chair: ${uInfo.user}...`);
  const userCtx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const userPage = await userCtx.newPage();
  await userPage.goto(W.BASE + '/auth/login', { waitUntil: 'networkidle' });
  await userPage.fill('input[name="LoginInput.UserNameOrEmailAddress"]', uInfo.user);
  await userPage.fill('input[type="password"]', uInfo.pass);
  await userPage.locator('button[type="submit"]').click();
  await userPage.waitForTimeout(5000);

  await userPage.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await userPage.waitForTimeout(3000);

  console.log('[4/5] Checking visible buttons on each meeting under ready_chutri_pure...');
  const results = [];
  let allPass = true;

  for (const [stName, title] of [['Bản nháp', nhap], ['Chờ duyệt', cd], ['Công bố', cb]]) {
    await W.searchTitle(userPage, title);
    const row = W.rowOf(userPage, title);
    const count = await row.count();
    if (!count) {
      console.log(`[!] ${stName} (${title}): NOT FOUND in table!`);
      results.push({ stName, title, found: false });
      allPass = false;
      continue;
    }

    const editBtn = row.locator('button[aria-label="Sửa"], button[title="Sửa"], button[aria-label="Xem"], button[title="Xem"]').first();
    const btnCount = await editBtn.count();
    if (!btnCount) {
      console.log(`[!] ${stName}: Row found but NO view/edit button!`);
      results.push({ stName, title, found: true, noButton: true });
      allPass = false;
      continue;
    }

    await editBtn.click();
    await userPage.waitForTimeout(2500);

    const buttons = await userPage.locator(`${W.MODAL} button`).evaluateAll((els) =>
      els.map((b) => b.innerText.trim()).filter(Boolean)
    );
    const shotPath = path.join(OUT_DIR, `${id}__${stName.replace(/\s+/g, '_')}.png`);
    await userPage.screenshot({ path: shotPath, fullPage: true });

    console.log(` -> ${stName}: Buttons = ${JSON.stringify(buttons)}`);
    results.push({ stName, title, found: true, buttons, shotPath });

    // Expecting only ['Đóng']
    if (JSON.stringify(buttons) !== JSON.stringify(['Đóng'])) {
      console.log(`    FAIL: Expected ['Đóng'], got ${JSON.stringify(buttons)}`);
      allPass = false;
    } else {
      console.log(`    PASS: Form only has ['Đóng'] button as expected!`);
    }

    const closeBtn = userPage.locator(`${W.MODAL} button`).filter({ hasText: /Đóng|Hủy|Huỷ/ }).last();
    if (await closeBtn.count()) await closeBtn.click().catch(() => null);
    await userPage.waitForTimeout(1000);
  }

  // 5. Cleanup
  console.log('[5/5] Cleaning up seeded meetings (D-01/D-02)...');
  const left = await W.sweepApi(admin, `QA-AUTOTEST ${id} ${RUN_ID}`);
  console.log(`Cleanup verification: ${left} items left.`);

  await browser.close();

  console.log('\n================ FINAL RESULT ================');
  console.log(`Case ${id}: ${allPass ? 'PASS' : 'FAIL'}`);
  console.log(JSON.stringify(results, null, 2));
  console.log('==============================================');
})();
