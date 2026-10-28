/**
 * Recheck các case Pass giả / INVALIDATED lần trước:
 *   CNH_40 · MAUVB_17 · MAUVB_21 · MAUVB_24 · MAUVB_27
 * Headed + slowMo. Giữ trên /tro-chuyen — không click suggestion «Báo cáo…».
 * SKIP_CLEANUP=1 mặc định.
 *
 *   node projects/Lumina/automation/recheck-fake-pass-cnh-mauvb.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(ROOT, 'results', `recheck-fake-pass-${RUN_ID}`);
const SHOTS = path.join(OUT, 'evidence');
const DL_DIR = path.join(OUT, 'downloads');

function parseAccount() {
  const text = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = { admin: {} };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^admin\s*:?\s*$/i.test(line)) {
      section = 'admin';
      continue;
    }
    if (/^user\s*:?\s*$/i.test(line)) {
      section = null;
      continue;
    }
    const m = line.match(/^(email|password|passw+ord)\s*[:=]\s*(.+)$/i);
    if (!m || section !== 'admin') continue;
    const val = m[2].trim().replace(/^<|>$/g, '');
    if (/email/i.test(m[1])) acc.admin.email = val;
    else acc.admin.password = val;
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

/** E-01b: assert đang ở đúng màn chat, không phải Công cụ */
function assertOnChat(page) {
  const url = page.url();
  if (!/tro-chuyen|chat/i.test(url)) {
    return { ok: false, reason: `URL lệch khỏi chat: ${url}` };
  }
  return { ok: true, reason: url };
}

async function dismissOverlays(page) {
  await page.keyboard.press('Escape').catch(() => null);
  await page
    .evaluate(() => {
      document.querySelectorAll('a[href*="phien-ban"], [class*="announcement"]').forEach((el) => {
        const root = el.closest('div') || el;
        root.style.pointerEvents = 'none';
        root.style.display = 'none';
      });
    })
    .catch(() => null);
}

async function openFreshChat(page) {
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1500);
  await dismissOverlays(page);

  // Ưu tiên «Trò chuyện mới» — tránh click suggestion chip dưới khung chat
  const newChat = page.locator('button:has-text("Trò chuyện mới"), a:has-text("Trò chuyện mới")').first();
  if ((await newChat.count()) > 0) {
    await newChat.click({ timeout: 8000 }).catch(() => null);
    await page.waitForTimeout(2000);
  }

  // Nếu vẫn chưa có textarea: click phiên «Hội thoại mới» hoặc bot trong sidebar gần đây
  let input = page.locator('form textarea:visible, textarea:visible').first();
  if ((await input.count()) === 0) {
    const recent = page.locator('text=Hội thoại mới').first();
    if ((await recent.count()) > 0) await recent.click().catch(() => null);
    await page.waitForTimeout(1500);
    input = page.locator('form textarea:visible, textarea:visible').first();
  }
  return input;
}

async function sendChat(page, input, text) {
  await input.click();
  await input.fill('');
  await input.fill(text);
  await page.waitForTimeout(400);
  // Nút gửi trong composer — tránh click suggestion bên dưới
  const composer = page.locator('form:has(textarea), div:has(> textarea)').last();
  const send = composer.locator('button[type="submit"], button:has(svg)').last();
  if ((await send.count()) > 0) {
    await send.click({ timeout: 5000 });
  } else {
    await input.press('Enter');
  }
}

async function waitForAssistantReply(page, timeoutMs = 45000) {
  const start = Date.now();
  let last = '';
  while (Date.now() - start < timeoutMs) {
    const gate = assertOnChat(page);
    if (!gate.ok) return { ok: false, text: '', reason: gate.reason };
    // Lấy text vùng main (không lấy suggestion grid nếu có thể)
    const main = page.locator('main, [class*="chat"], [class*="message"]').first();
    const text = (await main.innerText().catch(() => page.locator('body').innerText())).slice(0, 8000);
    last = text;
    const streamingDone =
      text.length > 80 &&
      !/Đang tải…|Đang suy nghĩ|Loading/i.test(text.slice(-120)) &&
      (/Xin chào|chức|Kế toán|Thành Đạt|nghỉ phép|docx|Tải|tải về|file|Word|mẫu/i.test(text) ||
        text.split('\n').length > 8);
    if (streamingDone && Date.now() - start > 5000) {
      return { ok: true, text, reason: 'có nội dung phản hồi' };
    }
    await page.waitForTimeout(1500);
  }
  return { ok: last.length > 100, text: last, reason: 'hết timeout — lấy text cuối' };
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync(DL_DIR, { recursive: true });
  const acc = parseAccount();

  console.log('=== RECHECK Pass giả: CNH_40 · MAUVB_17/21/24/27 ===');
  console.log('URL:', BASE);
  console.log('OUT:', OUT);

  const browser = await chromium.launch({
    headless: false,
    slowMo: 500,
    args: ['--start-maximized'],
    ignoreHTTPSErrors: true,
  });
  const context = await browser.newContext({
    viewport: null,
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();

  await page.goto(`${BASE}/login-next`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByTestId('auth-email').fill(acc.admin.email);
  await page.getByTestId('auth-password').fill(acc.admin.password);
  await page.getByTestId('auth-submit').click();
  await page.waitForTimeout(3500);
  const token = await page
    .evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'))
    .catch(() => null);
  note('GATE_LOGIN', 'Đăng nhập', token ? 'PASS' : 'FAIL', token ? 'OK' : page.url(), [
    await shot(page, '00_login'),
  ]);
  if (!token) {
    await browser.close();
    return writeReport();
  }
  await dismissOverlays(page);

  // ========== CNH_40 ==========
  console.log('\n--- CNH_40 ---');
  let input = await openFreshChat(page);
  await shot(page, '01_cnh40_ready');
  if ((await input.count()) === 0) {
    note('CNH_40', 'AI dùng thông tin cá nhân hóa', 'BLOCKED', 'Không có ô chat trên /tro-chuyen', [
      await shot(page, '01_cnh40_no_input'),
    ]);
  } else {
    await sendChat(
      page,
      input,
      'Xin chào, tôi là ai? Hãy nêu rõ họ tên, chức vụ và chuyên môn của tôi theo hồ sơ cá nhân hóa đang bật.'
    );
    const reply = await waitForAssistantReply(page, 50000);
    const e = await shot(page, '02_cnh40_reply');
    const gate = assertOnChat(page);
    if (!gate.ok) {
      note('CNH_40', 'AI dùng thông tin cá nhân hóa', 'INVALIDATED', gate.reason, [e]);
    } else if (!reply.ok) {
      note('CNH_40', 'AI dùng thông tin cá nhân hóa', 'FAIL', `Không có phản hồi · ${reply.reason}`, [e]);
    } else {
      const hit =
        /Thành Đạt|Nguyễn Văn|Kế toán|chức vụ|chuyên môn|Tài chính|Thẩm tra|quyết toán/i.test(reply.text);
      if (hit) {
        note(
          'CNH_40',
          'AI dùng thông tin cá nhân hóa',
          'PASS',
          'Còn trên /tro-chuyen + trả lời có dấu hiệu hồ sơ — mắt người xác nhận đủ/không',
          [e]
        );
      } else {
        note(
          'CNH_40',
          'AI dùng thông tin cá nhân hóa',
          'BLOCKED',
          'Có trả lời trên chat nhưng chưa khớp hồ sơ rõ — Q-LUM-27 · mắt người',
          [e]
        );
      }
    }
  }

  // ========== MAUVB_17 / 21 / 24 / 27 ==========
  console.log('\n--- MAUVB slash + xuất ---');
  input = await openFreshChat(page);
  await page.waitForTimeout(1000);
  input = page.locator('form textarea:visible, textarea:visible').first();

  if ((await input.count()) === 0) {
    note('MAUVB_17', 'Menu / lệnh nhanh', 'BLOCKED', 'Không có ô chat', [await shot(page, '03_no_chat')]);
    note('MAUVB_21', 'Chọn mẫu', 'BLOCKED', 'Phụ thuộc chat', []);
    note('MAUVB_24', 'Xuất VB từ mẫu', 'BLOCKED', 'Phụ thuộc chat', []);
    note('MAUVB_27', 'Tải file Word', 'BLOCKED', 'Phụ thuộc chat', []);
  } else {
    // MAUVB_17: gõ /
    await input.click();
    await input.fill('/');
    await page.waitForTimeout(1800);
    const eSlash = await shot(page, '03_slash');
    const slashBody = await page.locator('body').innerText();
    const slashOk =
      assertOnChat(page).ok && /Lệnh nhanh|\/mau|\/h|Mẫu Word|Hướng dẫn/i.test(slashBody);
    note(
      'MAUVB_17',
      'Gõ "/" mở menu lệnh nhanh',
      slashOk ? 'PASS' : 'FAIL',
      slashOk ? 'Menu Lệnh nhanh hiện trên /tro-chuyen' : 'Không thấy menu hoặc lệch URL',
      [eSlash]
    );

    // Chọn /mau
    const mauCmd = page.locator('text=/mau').first();
    if ((await mauCmd.count()) > 0) {
      await mauCmd.click();
      await page.waitForTimeout(1500);
    } else {
      await input.fill('/mau');
      await page.waitForTimeout(1500);
    }

    // MAUVB_21: chọn loại mẫu (ưu tiên nghỉ phép / công văn — KHÔNG click «Báo cáo tình hình kinh doanh»)
    const templateItem = page
      .locator('[role="option"], [role="menuitem"], li, button, div')
      .filter({ hasText: /^(Giấy nghỉ phép|Công văn|Biên bản|Giấy mời)$|nghỉ phép|Công văn/i })
      .first();
    let picked = false;
    if ((await templateItem.count()) > 0 && (await templateItem.isVisible().catch(() => false))) {
      await templateItem.click();
      picked = true;
      await page.waitForTimeout(1200);
    }
    const eChip = await shot(page, '04_template_pick');
    const stillChat = assertOnChat(page);
    if (!stillChat.ok) {
      note('MAUVB_21', 'Chọn mẫu Word', 'INVALIDATED', stillChat.reason, [eChip]);
    } else if (picked) {
      note('MAUVB_21', 'Chọn mẫu Word trong /mau', 'PASS', 'Đã chọn item mẫu, vẫn trên chat', [eChip]);
    } else {
      note('MAUVB_21', 'Chọn mẫu Word trong /mau', 'FAIL', 'Không chọn được item mẫu từ dropdown', [eChip]);
    }

    // Gõ yêu cầu xuất — không fill đè nếu đã có chip; append bằng pressSequentially nếu cần
    await input.click();
    const prompt =
      'Soạn giấy nghỉ phép từ ngày 01/11/2026 đến 03/11/2026 vì lý do việc gia đình. Xuất file Word .docx để tải về.';
    // Clear nhẹ rồi gõ (tránh navigation)
    await input.fill(prompt);
    await page.waitForTimeout(500);
    await sendChat(page, input, prompt);

    const gen = await waitForAssistantReply(page, 70000);
    const eGen = await shot(page, '05_generate');
    const gate2 = assertOnChat(page);
    if (!gate2.ok) {
      note('MAUVB_24', 'Xuất VB từ mẫu khi đủ thông tin', 'INVALIDATED', gate2.reason, [eGen]);
      note('MAUVB_27', 'Tải file Word xuất ra', 'INVALIDATED', 'Phụ thuộc MAUVB_24', [eGen]);
    } else {
      const hasFileCue =
        /\.docx|Tải về|tải xuống|Download|file Word|đính kèm|đã tạo|xuất thành công/i.test(gen.text) ||
        (await page.locator('a[href*=".docx"], a[download], button:has-text("Tải")').count()) > 0;

      if (!gen.ok) {
        note('MAUVB_24', 'Xuất VB từ mẫu khi đủ thông tin', 'FAIL', `Không có phản hồi · ${gen.reason}`, [eGen]);
        note('MAUVB_27', 'Tải file Word xuất ra', 'FAIL', 'Không có phản hồi để tải', [eGen]);
      } else if (!hasFileCue) {
        note(
          'MAUVB_24',
          'Xuất VB từ mẫu khi đủ thông tin',
          'FAIL',
          'Có chat trả lời nhưng không thấy dấu hiệu file/tải .docx',
          [eGen]
        );
        note('MAUVB_27', 'Tải file Word xuất ra', 'FAIL', 'Không có control tải', [eGen]);
      } else {
        note(
          'MAUVB_24',
          'Xuất VB từ mẫu khi đủ thông tin',
          'PASS',
          'Còn trên /tro-chuyen + có dấu hiệu file/tải — NĐ30 để mắt người',
          [eGen]
        );

        // MAUVB_27: thử click tải
        const dlBtn = page
          .locator('a[href*=".docx"], a[download], button:has-text("Tải"), a:has-text("Tải")')
          .first();
        if ((await dlBtn.count()) > 0) {
          try {
            const [download] = await Promise.all([
              page.waitForEvent('download', { timeout: 20000 }),
              dlBtn.click(),
            ]);
            const saveAs = path.join(DL_DIR, download.suggestedFilename() || 'mau.docx');
            await download.saveAs(saveAs);
            const size = fs.statSync(saveAs).size;
            note(
              'MAUVB_27',
              'Tải file Word xuất ra',
              size > 1000 ? 'PASS' : 'FAIL',
              size > 1000 ? `Đã tải ${path.basename(saveAs)} (${size} bytes)` : `File quá nhỏ (${size} bytes)`,
              [eGen, saveAs]
            );
          } catch (err) {
            note('MAUVB_27', 'Tải file Word xuất ra', 'FAIL', `Click tải lỗi: ${err.message}`, [eGen]);
          }
        } else {
          note(
            'MAUVB_27',
            'Tải file Word xuất ra',
            'BLOCKED',
            'Thấy hint file trong text nhưng không bắt được nút/link tải — mắt người click trên headed',
            [eGen]
          );
        }
      }
    }
  }

  note('CLEANUP', 'Dọn dữ liệu', 'SKIP', 'SKIP_CLEANUP — không dọn', []);

  console.log('\n=== Giữ trình duyệt 12s ===');
  await page.waitForTimeout(12000);
  await browser.close();
  writeReport();
}

function writeReport() {
  const tallies = { PASS: 0, FAIL: 0, BLOCKED: 0, INVALIDATED: 0, SKIP: 0 };
  for (const r of results) tallies[r.status] = (tallies[r.status] || 0) + 1;
  const md = [
    '# Recheck Pass giả — CNH_40 / MAUVB_17·21·24·27',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${BASE}`,
    `- Tài khoản: admin (alias)`,
    `- Thời điểm: ${RUN_ID}`,
    `- SKIP_CLEANUP: true`,
    '',
    `## Tiến độ: PASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0} · INVALIDATED ${tallies.INVALIDATED || 0} · SKIP ${tallies.SKIP || 0}`,
    '',
    '## Chi tiết',
    ...results.map(
      (r) =>
        `### ${r.id} — ${r.name}\n- **${r.status}** — ${r.detail}\n- Evidence: ${(r.evidence || []).join(', ') || '—'}`
    ),
    '',
    '## Gate vệ sinh',
    '- Mọi PASS chat bắt buộc URL còn `/tro-chuyen` (ảnh assert không được là trang Công cụ).',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md, 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2), 'utf8');
  console.log('\nBáo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log(
    `Tóm tắt: PASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0} · INVALIDATED ${tallies.INVALIDATED || 0}`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
