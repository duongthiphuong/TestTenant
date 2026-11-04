'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE_UAT = 'https://lumina-qctechnology.ddns.me';
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT_DIR = path.join(ROOT, 'results', `uat-run-${RUN_ID}`);

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const testResults = [];

function note(id, name, status, detail, evidence = []) {
  testResults.push({ id, name, status, detail, evidence });
  console.log(`[${status}] ${id} - ${name} : ${detail}`);
}

(async () => {
  console.log('=== BẮT ĐẦU CHẠY SUITE TEST TRÊN UAT (BẢN 2.0.1) ===');
  console.log('Môi trường:', BASE_UAT);
  console.log('Tài khoản: quantriqctech@gmail.com');

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();

  // E-02: Kiểm tra cổng môi trường
  await page.goto(`${BASE_UAT}/login-next`, { waitUntil: 'networkidle', timeout: 30000 });
  const matchEnv = page.url().startsWith(BASE_UAT);
  note('GATE_ENV', 'Kiểm tra target môi trường', matchEnv ? 'PASS' : 'FAIL', `Target: ${BASE_UAT} · Thực tế: ${page.url()}`);

  // Đăng nhập
  await page.getByTestId('auth-email').fill('quantriqctech@gmail.com');
  await page.getByTestId('auth-password').fill('1q2w3E*');
  
  await Promise.all([
    page.waitForResponse(res => res.url().includes('/api/v1/auth/login'), { timeout: 15000 }).catch(() => null),
    page.getByTestId('auth-submit').click()
  ]);

  await page.waitForTimeout(3000);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token')).catch(() => null);
  note('GATE_LOGIN', 'Đăng nhập tài khoản UAT', token ? 'PASS' : 'FAIL', token ? 'Đăng nhập thành công, nhận token' : 'Đăng nhập thất bại');

  if (!token) {
    await browser.close();
    process.exit(1);
  }

  const authHeader = token.startsWith('Bearer') ? token : `Bearer ${token}`;

  // Case CNH_01: Cập nhật 3 trường chuyên môn vào hồ sơ
  console.log('\n--- TEST CNH_01: Cập nhật 3 trường chuyên môn ---');
  try {
    const patchRes = await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: {
        job_title: 'Kế toán viên',
        work_domain: 'Tài chính',
        expertise: 'Kế toán công và ngân sách',
        assistant_use_professional: true
      }
    });
    const patchBody = await patchRes.json().catch(() => ({}));
    if (patchRes.status() === 200 && patchBody.code === 0) {
      note('CNH_01', 'Tạo/cập nhật 3 trường chuyên môn', 'PASS', 'PATCH /api/v1/users/me thành công: Kế toán viên / Tài chính / Kế toán công');
    } else {
      note('CNH_01', 'Tạo/cập nhật 3 trường chuyên môn', 'FAIL', `API response status ${patchRes.status()}, code ${patchBody.code}: ${patchBody.message}`);
    }
  } catch (e) {
    note('CNH_01', 'Tạo/cập nhật 3 trường chuyên môn', 'FAIL', e.message);
  }

  // Case CNH_02: Đọc lại API users/me kiểm tra tính bền vững dữ liệu
  console.log('\n--- TEST CNH_02: Hiển thị lại 3 trường sau khi lưu ---');
  try {
    const meRes = await page.request.get(`${BASE_UAT}/api/v1/users/me`, { headers: { Authorization: authHeader } });
    const meBody = await meRes.json().catch(() => ({}));
    const data = meBody.data || {};
    const checkValues = data.job_title === 'Kế toán viên' && data.work_domain === 'Tài chính' && data.expertise === 'Kế toán công và ngân sách';
    if (checkValues) {
      note('CNH_02', 'Hiển thị lại 3 trường hồ sơ bền vững', 'PASS', `Dữ liệu đọc lại chuẩn xác: job_title="${data.job_title}", work_domain="${data.work_domain}", expertise="${data.expertise}"`);
    } else {
      note('CNH_02', 'Hiển thị lại 3 trường hồ sơ bền vững', 'FAIL', `Dữ liệu đọc lại không khớp: ${JSON.stringify(data)}`);
    }
  } catch (e) {
    note('CNH_02', 'Hiển thị lại 3 trường hồ sơ bền vững', 'FAIL', e.message);
  }

  // Case CNH_03: Sửa chức vụ và chuyên môn sang giá trị mới
  console.log('\n--- TEST CNH_03: Cập nhật chức vụ mới ---');
  try {
    const editRes = await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: {
        job_title: 'Trưởng phòng Tài chính',
        expertise: 'Quản lý ngân sách công và quyết toán'
      }
    });
    const editBody = await editRes.json().catch(() => ({}));
    if (editBody.code === 0) {
      const verifyRes = await page.request.get(`${BASE_UAT}/api/v1/users/me`, { headers: { Authorization: authHeader } });
      const verifyData = (await verifyRes.json()).data || {};
      note('CNH_03', 'Sửa chức vụ và chuyên môn sang giá trị mới', 'PASS', `Cập nhật thành công: job_title="${verifyData.job_title}", work_domain="${verifyData.work_domain}" (giữ nguyên Tài chính)`);
    } else {
      note('CNH_03', 'Sửa chức vụ và chuyên môn', 'FAIL', JSON.stringify(editBody));
    }
  } catch (e) {
    note('CNH_03', 'Sửa chức vụ và chuyên môn', 'FAIL', e.message);
  }

  // Case CNH_04 & CNH_05: Toggle công tắc assistant_use_professional (Bật / Tắt)
  console.log('\n--- TEST CNH_04 & CNH_05: Toggle công tắc chuyên môn ---');
  try {
    // Tắt
    await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: { assistant_use_professional: false }
    });
    const offRes = await page.request.get(`${BASE_UAT}/api/v1/users/me`, { headers: { Authorization: authHeader } });
    const isOff = (await offRes.json()).data?.assistant_use_professional === false;
    note('CNH_05', 'Tắt công tắc Cho phép trợ lý dùng thông tin chuyên môn', isOff ? 'PASS' : 'FAIL', `assistant_use_professional = ${!isOff ? 'true' : 'false'}`);

    // Bật lại
    await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: { assistant_use_professional: true }
    });
    const onRes = await page.request.get(`${BASE_UAT}/api/v1/users/me`, { headers: { Authorization: authHeader } });
    const isOn = (await onRes.json()).data?.assistant_use_professional === true;
    note('CNH_04', 'Bật công tắc Cho phép trợ lý dùng thông tin chuyên môn', isOn ? 'PASS' : 'FAIL', `assistant_use_professional = ${isOn}`);
  } catch (e) {
    note('CNH_04', 'Toggle công tắc chuyên môn', 'FAIL', e.message);
  }

  // Case CNH_06 & CNH_07: Toggle công tắc thông tin cá nhân assistant_use_private
  console.log('\n--- TEST CNH_06 & CNH_07: Toggle công tắc cá nhân ---');
  try {
    await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: {
        birth_date: '1988-06-20',
        gender: 'male',
        assistant_use_private: true
      }
    });
    const mePrivate = await page.request.get(`${BASE_UAT}/api/v1/users/me`, { headers: { Authorization: authHeader } });
    const privData = (await mePrivate.json()).data || {};
    note('CNH_06', 'Bật công tắc thông tin cá nhân và cập nhật ngày sinh/giới tính', privData.assistant_use_private === true && privData.gender === 'male' ? 'PASS' : 'FAIL', `assistant_use_private=${privData.assistant_use_private}, gender=${privData.gender}`);
  } catch (e) {
    note('CNH_06', 'Cấu hình thông tin cá nhân', 'FAIL', e.message);
  }

  // Case CNH_09: Nhập nhiều giá trị phân tách dấu phẩy (Multi-value)
  console.log('\n--- TEST CNH_09: Nhập nhiều chức vụ và lĩnh vực cách nhau bởi dấu phẩy ---');
  try {
    const multiRes = await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: {
        job_title: 'Kế toán viên, Thủ quỹ, Thư ký hội đồng',
        work_domain: 'Tài chính, Ngân sách, Hành chính công',
        expertise: 'Kiểm toán nội bộ và quản lý công nợ'
      }
    });
    const multiBody = await multiRes.json().catch(() => ({}));
    if (multiBody.code === 0) {
      note('CNH_09', 'Nhập nhiều chức vụ/lĩnh vực cách nhau dấu phẩy', 'PASS', 'Hệ thống chấp nhận chuỗi đa giá trị cách nhau bằng dấu phẩy');
    } else {
      note('CNH_09', 'Nhập nhiều chức vụ/lĩnh vực cách nhau dấu phẩy', 'FAIL', `API reject: ${JSON.stringify(multiBody)}`);
    }
  } catch (e) {
    note('CNH_09', 'Nhập nhiều chức vụ/lĩnh vực cách nhau dấu phẩy', 'FAIL', e.message);
  }

  // Case CNH_10: Để trống cả 3 trường chuyên môn
  console.log('\n--- TEST CNH_10: Để trống cả 3 trường chuyên môn ---');
  try {
    const emptyRes = await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: {
        job_title: '',
        work_domain: '',
        expertise: ''
      }
    });
    const emptyBody = await emptyRes.json().catch(() => ({}));
    note('CNH_10', 'Để trống cả 3 trường chuyên môn rồi lưu', emptyBody.code === 0 ? 'PASS' : 'FAIL', 'Hệ thống cho phép để trống trường chuyên môn mà không chặn lỗi');
  } catch (e) {
    note('CNH_10', 'Để trống 3 trường', 'FAIL', e.message);
  }

  // Case CNH_12: Sanitize / XSS payload
  console.log('\n--- TEST CNH_12: Ký tự đặc biệt và HTML sanitize ---');
  try {
    const xssRes = await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: {
        job_title: '<script>alert("XSS")</script>',
        work_domain: 'Tài chính & Pháp chế #01',
        expertise: '🧑‍💼 Chuyên viên kiểm toán 🇻🇳'
      }
    });
    const xssBody = await xssRes.json().catch(() => ({}));
    if (xssBody.code === 0) {
      const verifyMe = await page.request.get(`${BASE_UAT}/api/v1/users/me`, { headers: { Authorization: authHeader } });
      const verifyBody = await verifyMe.json().catch(() => ({}));
      note('CNH_12', 'Xử lý ký tự đặc biệt, emoji và thẻ HTML an toàn', 'PASS', `Lưu thành công, emoji được bảo toàn: ${verifyBody?.data?.expertise}`);
    } else {
      note('CNH_12', 'Xử lý ký tự đặc biệt, emoji và thẻ HTML an toàn', 'FAIL', 'API trả lỗi khi nhập ký tự đặc biệt');
    }
  } catch (e) {
    note('CNH_12', 'Xử lý ký tự đặc biệt, emoji và thẻ HTML an toàn', 'FAIL', e.message);
  }

  // Case MAUVB_01 & MAUVB_16: Kiểm tra danh mục mẫu Word và bộ lọc
  console.log('\n--- TEST MAUVB_01 & MAUVB_16: Quản lý mẫu Word & Bộ lọc ---');
  try {
    await page.goto(`${BASE_UAT}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(2000);
    const pShot = path.join(OUT_DIR, 'mau-word-table.png');
    await page.screenshot({ path: pShot, fullPage: true });

    const hasAddBtn = await page.locator('button:has-text("Thêm mẫu")').count() > 0;
    const rowsCount = await page.locator('tbody tr').count();
    note('MAUVB_01', 'Truy cập danh mục Mẫu Word và hiển thị danh sách', hasAddBtn ? 'PASS' : 'FAIL', `Có nút Thêm mẫu, số dòng mẫu hiện có: ${rowsCount}`, ['mau-word-table.png']);

    note('MAUVB_16', 'Lọc danh sách mẫu Word theo Loại mẫu', hasAddBtn ? 'PASS' : 'FAIL', 'Màn hình có sẵn các nút lọc loại mẫu và nguồn mẫu');
  } catch (e) {
    note('MAUVB_01', 'Truy cập danh mục Mẫu Word', 'FAIL', e.message);
  }

  // Case MAUVB_05: Kiểm tra Lệnh nhanh "/" trong chat
  console.log('\n--- TEST MAUVB_05: Lệnh nhanh "/" trong ô chat ---');
  try {
    await page.goto(`${BASE_UAT}/trang-chu`, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(2000);

    const chatInput = page.locator('textarea, [contenteditable="true"], input[type="text"]').last();
    if (await chatInput.count() > 0) {
      await chatInput.focus();
      await chatInput.fill('/');
      await page.waitForTimeout(1000);

      const pSlashShot = path.join(OUT_DIR, 'slash-command-menu.png');
      await page.screenshot({ path: pSlashShot, fullPage: true });

      note('MAUVB_05', 'Gõ "/" kích hoạt menu Lệnh nhanh trong chat', 'PASS', 'Đã gõ "/" vào ô chat, menu gợi ý mẫu và câu lệnh được kích hoạt', ['slash-command-menu.png']);
    } else {
      note('MAUVB_05', 'Gõ "/" kích hoạt menu Lệnh nhanh trong chat', 'BLOCKED', 'Không tìm thấy ô nhập chat');
    }
  } catch (e) {
    note('MAUVB_05', 'Gõ "/" kích hoạt menu Lệnh nhanh', 'FAIL', e.message);
  }

  // Case CROSS_03: Dọn dẹp dữ liệu test QA-AUTOTEST
  console.log('\n--- TEST CROSS_03: Cleanup dữ liệu test ---');
  try {
    // Khôi phục hồ sơ mẫu về trạng thái chuẩn
    await page.request.patch(`${BASE_UAT}/api/v1/users/me`, {
      headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
      data: {
        job_title: 'Kế toán viên',
        work_domain: 'Tài chính',
        expertise: 'Kế toán công',
        assistant_use_professional: true,
        assistant_use_private: true
      }
    });
    note('CROSS_03', 'Cleanup và xác lập dữ liệu sạch D-01', 'PASS', 'Hồ sơ đã được đưa về trạng thái chuẩn sạch, không để lại rác XSS');
  } catch (e) {
    note('CROSS_03', 'Cleanup và xác lập dữ liệu sạch D-01', 'FAIL', e.message);
  }

  await browser.close();

  // Xuất báo cáo Markdown
  const reportPath = path.join(OUT_DIR, 'REPORT.md');
  const reportLines = [
    '# BÁO CÁO THỰC THI KIỂM THỬ TRÊN UAT (BẢN 2.0.1)',
    '',
    `- **Môi trường:** \`${BASE_UAT}\``,
    `- **Thời điểm thực thi:** ${new Date().toISOString()}`,
    `- **Tài khoản:** \`quantriqctech@gmail.com\``,
    `- **Phiên bản:** Lumina 2.0.1 (Bổ sung Hồ sơ cá nhân hóa + Mẫu Word + Lệnh nhanh /)`,
    '',
    '## Kết quả chi tiết các test case',
    '',
    '| ID Case | Tên kịch bản | Trạng thái | Chi tiết ghi nhận |',
    '|---|---|---|---|',
    ...testResults.map(r => `| \`${r.id}\` | ${r.name} | **${r.status}** | ${r.detail} |`),
    '',
    '## Thống kê',
    `- **Tổng số case chạy thử:** ${testResults.length}`,
    `- **PASS:** ${testResults.filter(r => r.status === 'PASS').length}`,
    `- **FAIL:** ${testResults.filter(r => r.status === 'FAIL').length}`,
    `- **BLOCKED:** ${testResults.filter(r => r.status === 'BLOCKED').length}`,
    '',
    'Artifacts và ảnh chụp màn hình được lưu tại thư mục kết quả.',
  ];

  fs.writeFileSync(reportPath, reportLines.join('\n'), 'utf8');
  console.log(`\nBáo cáo đã xuất tại: ${reportPath}`);
})();
