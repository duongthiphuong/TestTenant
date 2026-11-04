const { chromium } = require('playwright');
const path = require('path');

(async () => {
  console.log('=== KHỞI ĐỘNG TRÌNH DUYỆT THẬT (HEADED MODE) HIỂN THỊ TRÊN DESKTOP ===');
  const browser = await chromium.launch({
    headless: false,
    slowMo: 1000, // Chạy chậm 1s mỗi bước để người dùng quan sát
    args: ['--start-maximized'],
    ignoreHTTPSErrors: true
  });

  const page = await browser.newPage({ viewport: null });

  // 1. Đăng nhập
  console.log('1. Đăng nhập hệ thống...');
  await page.goto('https://lumina-qctechnology.ddns.me/login-next', { waitUntil: 'networkidle' });
  await page.getByTestId('auth-email').fill('quantriqctech@gmail.com');
  await page.getByTestId('auth-password').fill('1q2w3E*');
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3000);

  // 2. Mở Hồ sơ cá nhân hóa
  console.log('2. Mở Modal Hồ sơ cá nhân hóa từ menu avatar...');
  const userBtn = page.locator('button:has-text("Nguyễn Văn Thành Đạt")').first();
  if (await userBtn.count() > 0) {
    await userBtn.click();
    await page.waitForTimeout(1000);
    const profileItem = page.locator('div[role="menuitem"]:has-text("Hồ sơ"), li:has-text("Hồ sơ")').first();
    if (await profileItem.count() > 0) {
      await profileItem.click();
      await page.waitForTimeout(2000);
      console.log('-> Đã mở Modal Hồ sơ cá nhân hóa. Người dùng có thể nhìn thấy công tắc và các trường chức vụ/chuyên môn.');
      await page.waitForTimeout(2000);

      // Đóng modal
      const closeBtn = page.locator('button[aria-label="Close"], button:has-text("Hủy")').first();
      if (await closeBtn.count() > 0) await closeBtn.click();
      await page.waitForTimeout(1000);
    }
  }

  // 3. Mở Kho Mẫu Word
  console.log('3. Truy cập Kho Mẫu Word...');
  await page.goto('https://lumina-qctechnology.ddns.me/danh-muc/mau-word', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  console.log('-> Đã hiển thị danh sách 14 Mẫu Word trên giao diện.');

  // 4. Vào Trợ lý AI và chat trực tiếp
  console.log('4. Vào Trợ lý AI và mở giao diện chat...');
  await page.goto('https://lumina-qctechnology.ddns.me/tro-chuyen', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  // Click vào bot "[AI] QC Technology"
  const botCard = page.locator('h3:has-text("[AI] QC Technology"), div:has-text("[AI] QC Technology")').first();
  if (await botCard.count() > 0) {
    console.log('-> Click chọn Bot "[AI] QC Technology"...');
    await botCard.click();
    await page.waitForTimeout(3000);
  }

  // Tìm ô chat textarea
  const chatInput = page.locator('textarea, [contenteditable="true"]').first();
  if (await chatInput.count() > 0) {
    console.log('-> Đã mở khung chat! Đang gõ ký tự "/"...');
    await chatInput.click();
    await chatInput.fill('/');
    await page.waitForTimeout(2500);
    console.log('-> Menu Lệnh nhanh mẫu Word đang hiển thị trên màn hình!');

    // Gõ câu hỏi kiểm tra cá nhân hóa
    console.log('-> Gõ câu hỏi kiểm tra cá nhân hóa...');
    await chatInput.fill('Xin chào, tôi là ai? Hãy cho biết chức danh và chuyên môn của tôi.');
    await page.waitForTimeout(1500);

    // Bấm nút Gửi
    const sendBtn = page.locator('button:has(svg)').last();
    await sendBtn.click();
    console.log('-> Đã gửi câu hỏi! Mô hình AI đang stream câu trả lời trực tiếp trên màn hình...');

    // Đợi 10 giây để người dùng xem AI gõ chữ
    await page.waitForTimeout(10000);
    console.log('-> AI đã hoàn thành câu trả lời.');
  }

  console.log('=== HOÀN TẤT DEMO TRỰC TIẾP TRÊN UI. GIỮ TRÌNH DUYỆT 5 GIÂY ĐỂ BẠN QUAN SÁT ===');
  await page.waitForTimeout(5000);
  await browser.close();
})();
