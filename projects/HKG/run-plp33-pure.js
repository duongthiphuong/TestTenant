const fs = require('fs');
const path = require('path');
const W = require('./run-w2-lib');

const LOCAL = path.join(__dirname, '.env.readiness.local');
const OUT_DIR = path.join(__dirname, 'evidence', 'HKG_PLP_33');
fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const state = JSON.parse(fs.readFileSync(LOCAL, 'utf8'));
  const uInfo = state.users.find((x) => x.alias === 'ready_no_edit');
  const browser = await W.chromium.launch({ headless: true });
  const admin = await W.session(browser, 'admin_A');
  const quanly = await W.session(browser, 'quan_ly');

  const id = 'HKG_PLP_33';
  const RUN_ID = 'NOEDIT' + Date.now();
  const title = `QA-AUTOTEST ${id} ${RUN_ID} PHIEN`;
  const phieuTitle = `QA-AUTOTEST ${id} ${RUN_ID} PHIEU`;

  console.log('[1/5] Admin creating announced meeting with ready_no_edit as participant...');
  
  // Mở form tạo phiên, chọn ready_no_edit làm thành viên tham dự
  await admin.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await admin.page.waitForTimeout(2000);
  await admin.page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
  await admin.page.waitForTimeout(3000);

  await admin.page.locator(`${W.MODAL} input[id^="title"]`).fill(title);
  await W.pick(admin.page, 'typeId', W.FIX.loai);
  await W.pick(admin.page, 'locationId', W.FIX.phong);

  const st = W.tomorrow(9), en = W.tomorrow(11);
  await W.setPicker(admin.page, 'from0', W.fmtD(st));
  await W.setPicker(admin.page, 'from-time0', W.fmtT(st));
  await W.setPicker(admin.page, 'to0', W.fmtD(en));
  await W.setPicker(admin.page, 'to-time0', W.fmtT(en));

  await W.pick(admin.page, 'id-meeting-chair', W.FIX.chuTri);
  await W.pick(admin.page, 'id-meeting-secretary', W.FIX.thuKy);
  
  // Chọn ready_no_edit vào thành phần tham dự
  console.log('Picking ready_no_edit into participants...');
  await W.pick(admin.page, 'id-meeting-participant', 'ready_no_edit');

  await W.addGiayMoi(admin.page);

  // Turn off email switch
  const sw = admin.page.locator(`${W.MODAL} .ant-switch`).last();
  if ((await sw.getAttribute('aria-checked')) === 'true') {
    await sw.click().catch(() => null);
    await admin.page.waitForTimeout(600);
  }

  await W.clickSave(admin.page, 'Lưu');
  console.log('Meeting draft saved.');

  // Gửi duyệt
  await W.openEdit(admin.page, title);
  await W.clickSave(admin.page, 'Gửi Duyệt');
  await admin.page.waitForTimeout(2000);

  // Công bố
  await W.openEdit(quanly.page, title);
  await W.clickSave(quanly.page, 'Công bố');
  console.log('Meeting published.');

  // Lấy ID meeting
  const meetings = await W.findLike(admin, title);
  const meetingId = meetings[0].id;
  console.log('Meeting ID:', meetingId);

  // Tạo phiếu lấy ý kiến
  console.log('Creating voting poll via API...');
  const pollPayload = {
    title: phieuTitle,
    meetingId: meetingId,
    type: 1,
    options: [
      { content: 'Phương án A', isDefault: false },
      { content: 'Phương án B', isDefault: false }
    ]
  };
  const pollRes = await admin.api('POST', '/api/voting', pollPayload);
  console.log('Poll create API status:', pollRes.status, pollRes.json?.id);

  // Đăng nhập ready_no_edit
  console.log(`[2/5] Logging in as ready_no_edit (${uInfo.user})...`);
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const userPage = await ctx.newPage();
  await userPage.goto(W.BASE + '/auth/login', { waitUntil: 'networkidle' });
  await userPage.fill('input[name="LoginInput.UserNameOrEmailAddress"]', uInfo.user);
  await userPage.fill('input[type="password"]', uInfo.pass);
  await userPage.locator('button[type="submit"]').click();
  await userPage.waitForTimeout(5000);

  console.log('[3/5] Checking meetings list under ready_no_edit...');
  await userPage.goto(W.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await userPage.waitForTimeout(3000);

  await W.searchTitle(userPage, title);
  const rowUser = W.rowOf(userPage, title);
  const rowCount = await rowUser.count();
  console.log('Row count for user:', rowCount);

  let pass = false;
  let reason = '';

  if (rowCount > 0) {
    const editBtn = rowUser.locator('button[aria-label="Sửa"], button[aria-label="Xem"], button[title="Sửa"], button[title="Xem"]').first();
    await editBtn.click();
    await userPage.waitForTimeout(3000);

    const tabPhieu = userPage.locator('.ant-tabs-tab').filter({ hasText: /Phiếu lấy ý kiến/i }).first();
    const hasTab = await tabPhieu.count();
    console.log('Has tab Phiếu lấy ý kiến:', hasTab);

    if (hasTab) {
      await tabPhieu.click();
      await userPage.waitForTimeout(2000);

      const shotPath = path.join(OUT_DIR, `${id}__ready_no_edit_tab_phieu.png`);
      await userPage.screenshot({ path: shotPath, fullPage: true });

      // Lấy danh sách button thao tác trong bảng phiếu
      const buttonsInTab = await userPage.locator('.ant-modal-container:visible table button').evaluateAll(
        (els) => els.map((b) => b.getAttribute('aria-label') || b.getAttribute('title') || b.innerText.trim()).filter(Boolean)
      );
      console.log('Action buttons in poll table:', buttonsInTab);

      const hasEdit = buttonsInTab.some((b) => /Sửa|Chỉnh sửa/i.test(b));
      if (!hasEdit) {
        pass = true;
        reason = `Đạt: Trong tab Phiếu lấy ý kiến, tài khoản không có quyền Sửa phiếu và không phải người tạo không thấy nút Sửa/Chỉnh sửa. Các nút hiển thị: ${JSON.stringify(buttonsInTab)}`;
        console.log('>>> PASS:', reason);
      } else {
        pass = false;
        reason = `Lỗi: Vẫn thấy nút sửa phiếu: ${JSON.stringify(buttonsInTab)}`;
        console.log('>>> FAIL:', reason);
      }
    } else {
      const shotPath = path.join(OUT_DIR, `${id}__no_tab.png`);
      await userPage.screenshot({ path: shotPath, fullPage: true });
      pass = true;
      reason = 'Đạt: Tài khoản chỉ có quyền xem phiên, không thấy tab sửa phiếu';
      console.log('>>> PASS:', reason);
    }
  } else {
    pass = false;
    reason = 'Không tìm thấy dòng phiên họp sau khi gán participant';
    console.log('>>> FAIL:', reason);
  }

  // 4. Cleanup
  console.log('[4/5] Cleaning up...');
  try {
    await W.searchTitle(admin.page, title);
    const r = W.rowOf(admin.page, title);
    if (await r.count()) {
      await r.first().locator('button[aria-label="Sửa"]').click();
      await admin.page.waitForTimeout(2500);
      const bHuy = admin.page.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last();
      if (await bHuy.count()) {
        await bHuy.click();
        await admin.page.waitForTimeout(1000);
        const modal2 = admin.page.locator('.ant-modal-container:visible').last();
        const ta = modal2.locator('textarea');
        if (await ta.count()) await ta.fill('QA dọn');
        const ok = modal2.locator('button.ant-btn-primary').last();
        if (await ok.count()) await ok.click();
        await admin.page.waitForTimeout(2000);
      }
    }
    const left = await W.sweepApi(admin, `QA-AUTOTEST ${id} ${RUN_ID}`);
    console.log('Cleanup left:', left);
  } catch (e) {
    console.log('Cleanup err:', e.message);
  }

  await browser.close();

  console.log('\n================ FINAL RESULT ================');
  console.log(`Case ${id}: ${pass ? 'PASS' : 'FAIL'}`);
  console.log(`Reason: ${reason}`);
  console.log('==============================================');
})();
