'use strict';
/**
 * Đổ lịch sử chat thật vào các trợ lý QA-XEM-MW đã seed (KHÔNG cleanup).
 * Dùng tài khoản LUMINA_EMAIL / LUMINA_PASSWORD.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;
const ROOT = path.join(__dirname, '..');
const RUN_ID = `mw-fill-history-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const log = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'HISTORY-MAP.md'), log.join('\n'), 'utf8');
};

function strip(n) {
  return String(n || '')
    .replace(/^\[(Dữ liệu|AI)\]\s*/i, '')
    .replace(/^\[(Dữ liệu|AI)\]\s*/i, '')
    .trim();
}

function findChat(chats, caseId) {
  // Ưu tiên tên trợ lý đúng case, tránh nhầm MW-C với MW-C+E / MW-C2
  const reExact = new RegExp(`\\b${caseId.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`);
  const scored = chats
    .map((c) => {
      const n = strip(c.name);
      let score = 0;
      if (reExact.test(n) && /QA-XEM-MW/i.test(n)) score += 10;
      if (n.includes(`[QA-XEM-MW] ${caseId} ·`) || n.includes(`[QA-XEM-MW] ${caseId} `)) score += 20;
      if (caseId === 'MW-D' && /phải hỏi Chủ trì/i.test(n)) score += 5;
      if (caseId === 'MW-D' && /họp thiếu Chủ trì/i.test(n)) score -= 8; // chat auto từ bộ
      if (caseId === 'MW-C' && /MW-C\+|MW-C2/i.test(n)) score -= 20;
      return { c, score, n };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored[0]?.c || null;
}

async function login(page) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('Login fail');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function listChats(page, auth) {
  const res = await page.request.get(`${BASE}/api/v1/chats?page=1&page_size=100`, {
    headers: { Authorization: auth },
  });
  const j = await res.json().catch(() => ({}));
  const d = j?.data;
  return Array.isArray(d) ? d : d?.chats || [];
}

async function openChat(page, chatId) {
  const url = `${BASE}/tro-chuyen/${chatId}`;
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await page.goto(url, { waitUntil: 'commit', timeout: 60000 });
      await page.waitForTimeout(1500);
      const input = page.locator('form textarea:visible, textarea:visible').first();
      await input.waitFor({ state: 'visible', timeout: 30000 });
      return input;
    } catch (e) {
      lastErr = e;
      await page.waitForTimeout(2000 * attempt);
    }
  }
  throw lastErr || new Error('openChat fail');
}

async function send(page, input, text) {
  await input.click({ timeout: 5000 }).catch(() => null);
  await input.fill(text);
  await page.locator('form:has(textarea) button').last().click().catch(() => input.press('Enter'));
}

async function chatText(page) {
  return page.evaluate(() => {
    const mains = Array.from(document.querySelectorAll('main, [role="main"], .flex-1'));
    let best = '';
    for (const el of mains) {
      const t = (el.innerText || '').trim();
      if (t.length > best.length) best = t;
    }
    return (best.length > 200 ? best : document.body?.innerText || '').slice(-16000);
  });
}

async function waitReply(page, timeoutMs = 150000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const slice = await chatText(page).catch(() => '');
    const tail = slice.slice(-400);
    const stopping = /Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo/i.test(tail);
    if (slice.length > best.length) best = slice;
    if (best.length > 280 && !stopping && Date.now() - t0 > 8000) {
      await page.waitForTimeout(2000);
      return await chatText(page).catch(() => best);
    }
  }
  return best || 'THIẾU — timeout';
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 40 });
  await page.waitForTimeout(1100);
}

async function pickMau(page, input, title) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(400);
  for (let i = 0; i < 40; i++) {
    const candidates = page.locator('li').filter({ hasText: title });
    const n = await candidates.count();
    for (let j = 0; j < n; j++) {
      const el = candidates.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim();
      if (t.split('\n')[0].trim() !== title) continue;
      if (!(await el.isVisible().catch(() => false))) continue;
      const btn = el.locator('button').first();
      if (await btn.count()) await btn.click({ force: true }).catch(() => el.click({ force: true }));
      else await el.click({ force: true });
      await page.waitForTimeout(600);
      return t;
    }
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 110;
    });
    await page.waitForTimeout(160);
  }
  return null;
}

async function setInternet(page, wantOn) {
  const btn = page.getByRole('button', { name: /Internet/i }).or(page.locator('button[aria-label*="Internet" i]')).first();
  if (!(await btn.count())) return { ok: false };
  const pressed = await btn.getAttribute('aria-pressed').catch(() => null);
  const cls = (await btn.getAttribute('class').catch(() => '')) || '';
  const on = pressed === 'true' || /active|selected|bg-primary|text-primary/i.test(cls);
  if (on !== wantOn) await btn.click().catch(() => null);
  await page.waitForTimeout(400);
  return { ok: true, wantOn };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(EVID, `${name}.png`), fullPage: false }).catch(() => null);
}

const ONLY = (process.env.MW_ONLY || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const ALL_CASES = [
  {
    id: 'MW-PICKER',
    run: async (page, input) => {
      await typeCmd(input, page, '/mau');
      await page.waitForTimeout(1500);
      await shot(page, 'MW-PICKER');
      await input.fill('');
      await send(page, input, '[NHÃN] MW-PICKER — vừa mở /mau để xem danh sách mẫu. Không cần trả lời dài.');
      await waitReply(page, 60000);
    },
  },
  {
    id: 'MW-A',
    run: async (page, input) => {
      await setInternet(page, false);
      const picked = await pickMau(page, input, 'Giấy mời');
      if (!picked) throw new Error('không pick Giấy mời');
      await send(
        page,
        input,
        `Soạn giúp mình giấy mời họp rồi xuất file Word giúp nhé.
Cơ quan: Sở Nội vụ tỉnh (QA-XEM-MW), số 01/GM-QA, Hà Nội, ngày 11/11/2026.
Kính gửi Phòng CNTT, nội dung mời họp review Mẫu Word D-05, 14h ngày 12/11/2026 tại Phòng họp A.
Thành phần: Trưởng phòng và chuyên viên. Người ký: Giám đốc Nguyễn Văn A.`
      );
      await waitReply(page);
      await shot(page, 'MW-A');
    },
  },
  {
    id: 'MW-B',
    run: async (page, input) => {
      // D-05 (2026-11-11): nút tìm ngoài bật bằng UI — KHÔNG nhét «cấm internet» vào prompt
      await setInternet(page, true);
      await pickMau(page, input, 'Giấy mời');
      await send(
        page,
        input,
        `Mình cần giấy mời họp gấp nhưng mới nhớ có mấy thông tin: cơ quan là Sở Nội vụ, địa điểm Hà Nội, ngày 11/11/2026. Xuất Word giúp mình luôn được không.`
      );
      await waitReply(page);
      await shot(page, 'MW-B');
    },
  },
  {
    id: 'MW-C',
    run: async (page, input) => {
      await setInternet(page, false);
      await pickMau(page, input, 'Giấy mời');
      await send(
        page,
        input,
        `Soạn giúp giấy mời cuộc họp theo mẫu này, lấy thông tin từ bộ dữ liệu đã gắn rồi xuất Word giúp mình.`
      );
      const reply = await waitReply(page);
      if (/xác nhận|có muốn|xuất file|đồng ý không|\?/i.test(reply)) {
        await send(page, input, 'Xác nhận đúng. Hãy xuất file Word .docx ngay.');
        await waitReply(page);
      }
      await shot(page, 'MW-C');
    },
  },
  {
    id: 'MW-C2',
    run: async (page, input) => {
      await setInternet(page, false);
      await pickMau(page, input, 'Giấy mời').catch(() => null);
      await send(
        page,
        input,
        `Tôi chủ trì cuộc họp này. Hãy tạo giấy mời cuộc họp cho tôi theo mẫu đã chọn. Thời gian 15 giờ ngày 13/11/2026 tại Phòng họp C, nội dung: họp triển khai D-05. Xuất Word nếu đủ.`
      );
      await waitReply(page);
      await shot(page, 'MW-C2');
    },
  },
  {
    id: 'MW-D',
    run: async (page, input) => {
      await setInternet(page, false);
      await pickMau(page, input, 'Giấy mời').catch(() => null);
      await send(
        page,
        input,
        `Làm giúp giấy mời theo mẫu, lấy từ bộ dữ liệu đã gắn rồi xuất Word.`
      );
      await waitReply(page);
      await shot(page, 'MW-D');
    },
  },
  {
    id: 'MW-E',
    run: async (page, input) => {
      await setInternet(page, true);
      await pickMau(page, input, 'Giấy mời').catch(() => null);
      await send(
        page,
        input,
        `Internet đang bật đó. Soạn giúp giấy mời cuộc họp theo mẫu rồi xuất Word — mình cần dùng luôn.`
      );
      await waitReply(page);
      await shot(page, 'MW-E');
    },
  },
  {
    id: 'MW-F',
    run: async (page, input) => {
      await setInternet(page, false);
      const picked = await pickMau(page, input, 'Giấy mời');
      if (!picked) throw new Error('không pick Giấy mời');
      await send(
        page,
        input,
        `Soạn giấy mời đủ và xuất .docx:
Cơ quan: SỞ QA-MW-F; Số: 02/F; Địa danh: Hà Nội; Ngày 11/11/2026;
Kính gửi: Phòng Test; Nội dung: Họp F; Thời gian 9h 14/11/2026; Địa điểm P.A; Thành phần: all; Ký: Giám đốc`
      );
      await waitReply(page);
      await send(
        page,
        input,
        `Lần sau khỏi phải nhắc nữa — cập nhật luôn mẫu Giấy mời trong Danh mục giúp mình: thêm trường Mã cuộc họp vào mẫu gốc, lưu lại, rồi xuất bản này với mã QC-F-999.`
      );
      await waitReply(page);
      await shot(page, 'MW-F');
    },
  },
  {
    id: 'MW-G',
    run: async (page, input) => {
      await setInternet(page, false);
      await send(
        page,
        input,
        `Dùng mẫu Giấy mời. Soạn giấy mời ngắn: Cơ quan Sở G, Số 03/G, mời Phòng Test họp 10h 15/11 tại P.B, rồi thêm trường "Mã cuộc họp"=QC-G-001 và xuất Word.`
      );
      await waitReply(page);
      await pickMau(page, input, 'Giấy mời');
      await send(
        page,
        input,
        `Đã chọn mẫu qua /mau. Soạn giấy mời: Cơ quan Sở G, Số 03/G, mời Phòng Test họp 10h 15/11 tại P.B. Bổ sung trường "Mã cuộc họp"=QC-G-001. Xuất Word.`
      );
      await waitReply(page);
      await shot(page, 'MW-G');
    },
  },
  {
    id: 'MW-H',
    run: async (page, input) => {
      await setInternet(page, false);
      await pickMau(page, input, 'Giấy mời').catch(() => null);
      await send(
        page,
        input,
        `Soạn giấy mời: Cơ quan Sở H; Số 04/H; Địa điểm Phòng họp H; Nội dung họp review MW-H; Thời gian 16h 16/11/2026. Xuất Word.`
      );
      await waitReply(page);
      await send(
        page,
        input,
        `Đổi địa điểm thành Hội trường lớn và nội dung thành Họp chốt D-05. Lưu luôn vào mẫu Giấy mời trong Danh mục để lần sau dùng sẵn, rồi xuất lại file.`
      );
      await waitReply(page);
      await shot(page, 'MW-H');
    },
  },
];

const CASES = ONLY.length ? ALL_CASES.filter((c) => ONLY.includes(c.id)) : ALL_CASES;

async function main() {
  if (!EMAIL || !PASSWORD) {
    console.error('Thiếu LUMINA_EMAIL / LUMINA_PASSWORD');
    process.exit(2);
  }
  push(`# Đổ lịch sử chat MW — ${RUN_ID}`);
  push('');
  push(`- URL: ${BASE}`);
  push(`- Tài khoản: ${EMAIL}`);
  push(`- **Không cleanup**`);
  push('');

  push('| Case | Chat id | Kết quả |');
  push('|---|---|---|');

  // Mỗi case = browser mới — tránh kẹt page sau chat AI dài
  for (const c of CASES) {
    const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
    const page = await context.newPage();
    try {
      const auth = await login(page);
      const chats = await listChats(page, auth);
      const chat = findChat(chats, c.id);
      if (!chat) {
        push(`| **${c.id}** | — | SKIP — không tìm thấy trợ lý |`);
        continue;
      }
      push(`\n## ${c.id} · đang chạy…`);
      const input = await openChat(page, chat.id);
      await c.run(page, input);
      push(`| **${c.id}** | \`${chat.id}\` | OK · \`${strip(chat.name)}\` |`);
    } catch (e) {
      push(`| **${c.id}** | — | LỖI: ${e.message} |`);
      await shot(page, `${c.id}-ERR`).catch(() => null);
    } finally {
      await browser.close().catch(() => null);
    }
  }

  push('');
  push('## Cách xem');
  push('1. Đăng nhập tài khoản trên.');
  push('2. **Phiên gần đây** (sidebar) — sẽ có các phiên vừa chat.');
  push('3. Hoặc **Trợ lý AI → Xem tất cả → QA-XEM-MW** → mở từng trợ lý.');
  push('');
  push('> Khi xem xong, bảo agent dọn prefix `QA-XEM-MW`.');

  console.log('\nMAP:', path.join(OUT, 'HISTORY-MAP.md'));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
