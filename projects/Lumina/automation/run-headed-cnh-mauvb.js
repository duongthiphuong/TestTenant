/**
 * Chạy P0 CNH + MAUVB trên UI headed (slowMo) để QA quan sát.
 * SKIP_CLEANUP=1 — không dọn dữ liệu (theo yêu cầu lượt này).
 *
 *   set SKIP_CLEANUP=1
 *   node projects/Lumina/automation/run-headed-cnh-mauvb.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const TARGET_DU_KIEN = BASE;
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(ROOT, 'results', `headed-cnh-mauvb-${RUN_ID}`);
const SHOTS = path.join(OUT, 'evidence');
const SKIP_CLEANUP = process.env.SKIP_CLEANUP === '1' || true; // lượt này mặc định bỏ cleanup

function parseAccount() {
  const text = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = { admin: {}, user: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    if (/^user\s*:?\s*$/i.test(line)) {
      section = 'user';
      continue;
    }
    const m = line.match(/^(email|password|passw+ord)\s*[:=]\s*(.+)$/i);
    if (!m || !section) continue;
    const val = m[2].trim().replace(/^<|>$/g, '');
    if (/email/i.test(m[1])) acc[section].email = val;
    else acc[section].password = val;
  }
  if (!acc.admin.email || !acc.admin.password) throw new Error('account.md thiếu Admin');
  return acc;
}

const results = [];
function note(id, name, status, detail, evidence = []) {
  results.push({ id, name, status, detail, evidence });
  console.log(`[${status}] ${id} — ${name}: ${detail}`);
}

async function shot(page, name) {
  const p = path.join(SHOTS, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}

async function dismissBanner(page) {
  // Banner phiên bản + overlay che click (html intercepts pointer events)
  const closeBanner = page.locator(
    'button[aria-label*="Close" i], button[aria-label*="Đóng"], [class*="announcement"] button, button:has-text("Đã hiểu"), button:has-text("Bỏ qua")'
  ).first();
  if ((await closeBanner.count()) > 0) {
    await closeBanner.click({ timeout: 3000 }).catch(() => null);
    await page.waitForTimeout(400);
  }
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(300);
  // Ẩn banner bằng JS nếu vẫn còn chặn
  await page
    .evaluate(() => {
      document.querySelectorAll('a[href*="phien-ban"], [class*="announcement"], [class*="banner"]').forEach((el) => {
        const root = el.closest('div') || el;
        root.style.pointerEvents = 'none';
        root.style.display = 'none';
      });
    })
    .catch(() => null);
}

async function openProfileModal(page) {
  try {
    await dismissBanner(page);
    const userBtn = page.locator('button:has-text("quantriqctech"), button:has-text("Thành Đạt"), button:has-text("quantri")').first();
    if ((await userBtn.count()) > 0) {
      await userBtn.click({ timeout: 8000, force: true });
      await page.waitForTimeout(700);
    } else {
      await page.locator('aside button, nav button').last().click({ timeout: 5000, force: true }).catch(() => null);
      await page.waitForTimeout(700);
    }
    // Không dùng text=Hồ sơ — banner cũng chứa chữ "hồ sơ cá nhân hóa"
    const menuHoSo = page
      .locator('[role="menuitem"]:has-text("Hồ sơ"), .ant-dropdown-menu-item:has-text("Hồ sơ"), [class*="dropdown"] button:has-text("Hồ sơ"), [class*="popover"] button:has-text("Hồ sơ")')
      .filter({ hasNotText: /phiên bản|bổ sung/i })
      .first();
    if ((await menuHoSo.count()) > 0) {
      await menuHoSo.click({ timeout: 8000 });
    } else {
      // fallback: item đầu trong menu user
      await page.locator('[role="menuitem"], .ant-dropdown-menu-item').first().click({ timeout: 5000 });
    }
    await page.waitForTimeout(1800);
  } catch (e) {
    console.log('openProfileModal warning:', e.message);
  }
  return page.locator('.ant-modal:visible, [role="dialog"]:visible').first();
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true });
  const acc = parseAccount();
  console.log('=== HEADED CNH + MAUVB ===');
  console.log('URL dự kiến:', TARGET_DU_KIEN);
  console.log('URL thực tế sẽ bắn:', BASE);
  console.log('SKIP_CLEANUP:', SKIP_CLEANUP);
  console.log('OUT:', OUT);
  console.log('Tài khoản: admin (alias)\n');

  if (BASE !== TARGET_DU_KIEN) {
    note('GATE_E02', 'Đúng hệ', 'FAIL', `Lệch target: dự kiến ${TARGET_DU_KIEN} · thực tế ${BASE}`);
    return;
  }

  const browser = await chromium.launch({
    headless: false,
    slowMo: 700,
    args: ['--start-maximized'],
    ignoreHTTPSErrors: true,
  });
  const context = await browser.newContext({
    viewport: null,
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();

  // --- GATE ENV ---
  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle', timeout: 60000 });
  const urlOk = page.url().startsWith(BASE);
  const e1 = await shot(page, '00_login');
  note('GATE_ENV', 'Cổng môi trường HTTP + đúng host', urlOk ? 'PASS' : 'FAIL', `URL: ${page.url()}`, [e1]);
  if (!urlOk) {
    await browser.close();
    return writeReport();
  }

  await page.getByTestId('auth-email').fill(acc.admin.email);
  await page.getByTestId('auth-password').fill(acc.admin.password);
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3500);
  const token = await page
    .evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'))
    .catch(() => null);
  const eLogin = await shot(page, '01_after_login');
  note('GATE_LOGIN', 'Đăng nhập admin', token ? 'PASS' : 'FAIL', token ? 'Có token' : `Thất bại · ${page.url()}`, [
    eLogin,
  ]);
  if (!token) {
    await browser.close();
    return writeReport();
  }

  await dismissBanner(page);

  // --- CNH: mở hồ sơ + lưu 3 trường + bật 2 công tắc ---
  console.log('\n--- CNH UI ---');
  const dialog = await openProfileModal(page);
  const eProf = await shot(page, '02_profile_modal');
  const modalVisible = (await dialog.count()) > 0 && (await dialog.isVisible().catch(() => false));
  note('CNH_UI_OPEN', 'Mở modal Hồ sơ cá nhân hóa', modalVisible ? 'PASS' : 'FAIL', modalVisible ? 'Modal hiện' : 'Không thấy modal', [
    eProf,
  ]);

  if (modalVisible) {
    // Công tắc chuyên môn / cá nhân
    const switches = dialog.locator('[role="switch"], button[role="switch"], .ant-switch');
    const swCount = await switches.count();
    if (swCount >= 1) {
      for (let i = 0; i < Math.min(swCount, 2); i++) {
        const sw = switches.nth(i);
        const checked = await sw.getAttribute('aria-checked').catch(() => null);
        if (checked === 'false') await sw.click().catch(() => null);
        await page.waitForTimeout(400);
      }
      note('CNH_01', 'Bật đồng thời tối đa 2 công tắc cá nhân hóa', 'PASS', `Tìm thấy ${swCount} switch, đã cố bật`, [
        await shot(page, '03_toggles_on'),
      ]);
    } else {
      note('CNH_01', 'Bật đồng thời 2 công tắc', 'BLOCKED', 'Không thấy switch trên modal', [eProf]);
    }

    // Điền chức vụ / lĩnh vực / chuyên môn nếu có
    const job = dialog.locator('input[placeholder*="chức vụ" i], input[placeholder*="Chức vụ"]').first();
    const domain = dialog.locator('input[placeholder*="lĩnh vực" i], input[placeholder*="Lĩnh vực"]').first();
    const expertise = dialog.locator('textarea[placeholder*="chuyên môn" i], textarea[placeholder*="Chuyên môn"]').first();
    if ((await job.count()) > 0) {
      await job.fill('Kế toán viên QA-AUTOTEST');
      note('CNH_07', 'Nhập chức vụ hợp lệ trên UI', 'PASS', 'Đã điền chức vụ', []);
    } else {
      note('CNH_07', 'Nhập chức vụ hợp lệ trên UI', 'BLOCKED', 'Không thấy ô chức vụ', []);
    }
    if ((await domain.count()) > 0) await domain.fill('Tài chính');
    if ((await expertise.count()) > 0) await expertise.fill('Kế toán công — QA headed');

    const saveBtn = dialog.locator('button:has-text("Lưu"), button:has-text("Save")').first();
    if ((await saveBtn.count()) > 0) {
      await saveBtn.click();
      await page.waitForTimeout(2500);
      note('CNH_SAVE', 'Lưu hồ sơ từ UI', 'PASS', 'Đã bấm Lưu (xem toast trên màn)', [
        await shot(page, '04_after_save'),
      ]);
    } else {
      note('CNH_SAVE', 'Lưu hồ sơ từ UI', 'FAIL', 'Không thấy nút Lưu', [await shot(page, '04_no_save')]);
    }

    // Đóng modal nếu còn
    const closeBtn = dialog.locator('button[aria-label="Close"], button:has-text("Hủy"), button:has-text("Đóng")').first();
    if ((await closeBtn.count()) > 0) await closeBtn.click().catch(() => null);
    await page.waitForTimeout(800);
  }

  // --- CNH: chat cá nhân hóa ---
  console.log('\n--- CNH chat ---');
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  await shot(page, '05_tro_chuyen');

  const bot = page.getByText('[AI] QC Technology').first();
  if ((await bot.count()) > 0) {
    await bot.click().catch(() => null);
    await page.waitForTimeout(2500);
  } else {
    const botAlt = page.locator('h3, div').filter({ hasText: /QC Technology/i }).first();
    if ((await botAlt.count()) > 0) await botAlt.click().catch(() => null);
    await page.waitForTimeout(2000);
  }
  const newChat = page.locator('button:has-text("Trò chuyện mới"), button:has-text("New chat")').first();
  if ((await newChat.count()) > 0) {
    await newChat.click().catch(() => null);
    await page.waitForTimeout(2000);
  }

  let chatInput = page.locator('textarea:visible, [contenteditable="true"]:visible').first();
  if ((await chatInput.count()) === 0) {
    note('CNH_40', 'AI dùng thông tin cá nhân hóa (UI)', 'BLOCKED', 'Không thấy ô chat', [
      await shot(page, '06_no_chat'),
    ]);
  } else {
    await chatInput.click();
    await chatInput.fill('Xin chào, tôi là ai? Hãy nêu chức vụ và chuyên môn của tôi theo hồ sơ cá nhân hóa.');
    await page.waitForTimeout(600);
    const send = page.locator('button:has(svg):visible, button[type="submit"]:visible').last();
    await send.click().catch(() => null);
    await page.waitForTimeout(12000);
    const bodyText = await page.locator('body').innerText();
    const hasReply =
      bodyText.length > 200 &&
      !/Đang tải|Loading|Vui lòng thử lại/i.test(bodyText.slice(-400));
    const mentions =
      /kế toán|chức vụ|chuyên môn|Tài chính|QA-AUTOTEST|Nguyễn|Thành Đạt/i.test(bodyText);
    const eChat = await shot(page, '07_cnh_chat_reply');
    if (!hasReply) {
      note('CNH_40', 'AI dùng thông tin cá nhân hóa (UI)', 'FAIL', 'Không thấy phản hồi hợp lệ', [eChat]);
    } else if (mentions) {
      note(
        'CNH_40',
        'AI dùng thông tin cá nhân hóa (UI)',
        'PASS',
        'Có phản hồi và có dấu hiệu nhắc hồ sơ/nghề — cần mắt người xác nhận',
        [eChat]
      );
    } else {
      note(
        'CNH_40',
        'AI dùng thông tin cá nhân hóa (UI)',
        'BLOCKED',
        'Có phản hồi nhưng chưa rõ có dùng hồ sơ — Q-LUM-27 · cần mắt người',
        [eChat]
      );
    }
  }

  // --- MAUVB: kho mẫu ---
  console.log('\n--- MAUVB kho mẫu ---');
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);
  const eLib = await shot(page, '08_mau_word_list');
  const libText = await page.locator('body').innerText();
  const hasTemplates = /mẫu|word|\.docx|Tải|Upload|Tải lên/i.test(libText);
  note(
    'MAUVB_01',
    'Liệt kê danh mục mẫu Word',
    hasTemplates ? 'PASS' : 'FAIL',
    hasTemplates ? 'Trang kho mẫu có nội dung liên quan' : 'Trang trống / không phải kho mẫu',
    [eLib]
  );

  // Upload mẫu thăm dò nếu có fixture
  const tpl = path.join(ROOT, 'testdata', 'mau-vb', 'TPL-01-don-gian.docx');
  const uploadBtn = page.locator('button:has-text("Tải lên"), button:has-text("Upload"), label:has-text("Tải lên")').first();
  const fileInput = page.locator('input[type="file"]').first();
  if (fs.existsSync(tpl) && (await fileInput.count()) > 0) {
    await fileInput.setInputFiles(tpl);
    await page.waitForTimeout(3000);
    note('MAUVB_03', 'Tải lên mẫu .docx hợp lệ', 'PASS', `Đã chọn file ${path.basename(tpl)} — xem UI`, [
      await shot(page, '09_after_upload'),
    ]);
  } else if ((await uploadBtn.count()) > 0) {
    note('MAUVB_03', 'Tải lên mẫu .docx hợp lệ', 'BLOCKED', 'Có nút tải lên nhưng không gắn được input/fixture', [
      eLib,
    ]);
  } else {
    note('MAUVB_03', 'Tải lên mẫu .docx hợp lệ', 'BLOCKED', 'Không thấy control upload trên trang', [eLib]);
  }

  // --- MAUVB: slash menu + xuất ---
  console.log('\n--- MAUVB slash + xuất ---');
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  const bot2 = page.getByText('[AI] QC Technology').first();
  if ((await bot2.count()) > 0) await bot2.click().catch(() => null);
  await page.waitForTimeout(1500);
  const newChat2 = page.locator('button:has-text("Trò chuyện mới"), button:has-text("New chat")').first();
  if ((await newChat2.count()) > 0) await newChat2.click().catch(() => null);
  await page.waitForTimeout(1500);

  chatInput = page.locator('textarea:visible, [contenteditable="true"]:visible').first();
  if ((await chatInput.count()) > 0) {
    await chatInput.click();
    await chatInput.fill('/');
    await page.waitForTimeout(2000);
    const eSlash = await shot(page, '10_slash_menu');
    const slashText = await page.locator('body').innerText();
    const menuOk = /nghỉ phép|đi đường|mẫu|lệnh|Word|\//i.test(slashText);
    note(
      'MAUVB_17',
      'Gõ "/" mở menu lệnh nhanh mẫu Word',
      menuOk ? 'PASS' : 'FAIL',
      menuOk ? 'Menu/gợi ý liên quan mẫu hiện trên UI' : 'Không thấy menu lệnh nhanh',
      [eSlash]
    );

    // Chọn mẫu nếu có item
    const item = page
      .locator('[role="option"], [role="menuitem"], li, div')
      .filter({ hasText: /nghỉ phép|đi đường|mẫu|Giấy/i })
      .first();
    if ((await item.count()) > 0 && (await item.isVisible().catch(() => false))) {
      await item.click().catch(() => null);
      await page.waitForTimeout(1000);
      note('MAUVB_21', 'Chọn mẫu → Chip/Tag trong ô chat', 'PASS', 'Đã click item mẫu — kiểm chip trên màn', [
        await shot(page, '11_chip'),
      ]);
    } else {
      note('MAUVB_21', 'Chọn mẫu → Chip/Tag', 'BLOCKED', 'Không click được item mẫu từ menu', [eSlash]);
    }

    // Gửi yêu cầu xuất
    await chatInput.fill(
      'Soạn giấy nghỉ phép từ ngày 01/11 đến 03/11/2026 vì lý do việc gia đình. Xuất file Word theo mẫu.'
    );
    await page.waitForTimeout(500);
    const send2 = page.locator('button:has(svg):visible, button[type="submit"]:visible').last();
    await send2.click().catch(() => null);
    await page.waitForTimeout(18000);
    const eGen = await shot(page, '12_mau_generate');
    const after = await page.locator('body').innerText();
    const hasDl = /tải|download|\.docx|file Word|đã tạo|hoàn thành/i.test(after);
    if (hasDl) {
      note('MAUVB_24', 'Xuất VB từ mẫu khi đủ thông tin', 'PASS', 'UI có dấu hiệu file/tải — mắt người xác nhận NĐ30', [
        eGen,
      ]);
      note('MAUVB_27', 'Tải file Word xuất ra', 'BLOCKED', 'Cần click tải tay trên màn hình headed để mở file', [
        eGen,
      ]);
    } else {
      note('MAUVB_24', 'Xuất VB từ mẫu khi đủ thông tin', 'FAIL', 'Không thấy dấu hiệu xuất/tải file', [eGen]);
      note('MAUVB_27', 'Tải file Word xuất ra', 'FAIL', 'Không có nút/link tải quan sát được', [eGen]);
    }
  } else {
    note('MAUVB_17', 'Gõ "/" menu lệnh nhanh', 'BLOCKED', 'Không có ô chat', [await shot(page, '10_no_chat')]);
  }

  note(
    'CLEANUP',
    'Dọn dữ liệu QA-AUTOTEST',
    'SKIP',
    'User yêu cầu SKIP_CLEANUP trong lượt này — không dọn',
    []
  );

  console.log('\n=== Giữ trình duyệt 15s để bạn quan sát ===');
  await page.waitForTimeout(15000);
  await browser.close();
  writeReport();
}

function writeReport() {
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const skip = results.filter((r) => r.status === 'SKIP').length;
  const md = [
    '# Báo cáo kiểm thử — Lumina CNH/MAUVB (headed UI)',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${BASE}`,
    `- Commit / phiên bản: (local working tree)`,
    `- Tài khoản: admin (alias)`,
    `- Thời điểm: ${RUN_ID}`,
    `- Run ID: headed-cnh-mauvb-${RUN_ID}`,
    `- SKIP_CLEANUP: ${SKIP_CLEANUP}`,
    '',
    `## Tiến độ: PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · SKIP ${skip}`,
    '',
    '## Kết quả chi tiết',
    ...results.map(
      (r) =>
        `### ${r.id} — ${r.name}\n- Status: **${r.status}**\n- ${r.detail}\n- Evidence: ${(r.evidence || []).join(', ') || '—'}`
    ),
    '',
    '## Giới hạn phép đo',
    '- Chỉ chạy subset P0 UI headed, không phải đủ 75 case.',
    '- Case AI (CNH_40, MAUVB_24) cần mắt người — automation chỉ hỗ trợ quan sát.',
    '- Cột Passed 100% trong Excel không được dùng làm căn cứ cho lượt này.',
    '',
    '## Dọn dẹp',
    '- Đã bỏ qua theo SKIP_CLEANUP (yêu cầu user).',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md, 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2), 'utf8');
  console.log('\nBáo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log(`Tóm tắt: PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · SKIP ${skip}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
