'use strict';
/**
 * Chạy lại các phiên smoke bị LỖI trên rebuild gần nhất (không wipe).
 * Env: LUMINA_EMAIL, LUMINA_PASSWORD, LUMINA_BASE_URL?
 * Args: --run=mw-rebuild-... (mặc định lấy folder mới nhất)
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL;
const PASSWORD = process.env.LUMINA_PASSWORD;
const ROOT = path.join(__dirname, '..');
const RESULTS = path.join(ROOT, 'results');

function latestRebuild() {
  const dirs = fs
    .readdirSync(RESULTS)
    .filter((d) => d.startsWith('mw-rebuild-'))
    .sort();
  return dirs[dirs.length - 1];
}

const runArg = (process.argv.find((a) => a.startsWith('--run=')) || '').slice(6);
const RUN = runArg || latestRebuild();
const OUT = path.join(RESULTS, RUN);
const EVID = path.join(OUT, 'evidence');
const seed = JSON.parse(fs.readFileSync(path.join(OUT, 'seed.json'), 'utf8'));

// Chỉ retry các case đã fail lần trước
const RETRY = ['MW-CV', 'MW-QD', 'MW-CD', 'MW-HC'];

async function login(page) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(800 * attempt);
      await page.getByTestId('auth-email').fill(EMAIL);
      await page.getByTestId('auth-password').fill(PASSWORD);
      await page
        .waitForFunction(() => {
          const b = document.querySelector('[data-testid="auth-submit"]');
          return b && !b.disabled;
        }, { timeout: 20000 })
        .catch(() => null);
      await Promise.all([
        page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 25000 }).catch(() => null),
        page.getByTestId('auth-submit').click({ force: true }),
      ]);
      await page.waitForTimeout(2800);
      const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
      if (!token) throw new Error('no token');
      return token.startsWith('Bearer') ? token : `Bearer ${token}`;
    } catch (e) {
      lastErr = e;
      await page.waitForTimeout(4000 * attempt);
    }
  }
  throw lastErr;
}

async function openChat(page, chatId) {
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'commit', timeout: 60000 });
  await page.waitForTimeout(1500);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click({ timeout: 3000 }).catch(() => null);
  await page.waitForTimeout(700);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 30000 });
  return input;
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 40 });
  await page.waitForTimeout(1100);
}

async function pickMau(page, input, title) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(600);
  const want = String(title).replace(/\s+/g, ' ').trim().toLowerCase();
  const seen = [];
  for (let i = 0; i < 55; i++) {
    const candidates = page.locator('li');
    const n = await candidates.count();
    for (let j = 0; j < n; j++) {
      const el = candidates.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim();
      if (!t) continue;
      const first = t.split('\n')[0].replace(/\s+/g, ' ').trim();
      if (!seen.includes(first)) seen.push(first);
      if (first.toLowerCase() !== want) continue;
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
      if (roots[0]) roots[0].scrollTop += 120;
    });
    await page.waitForTimeout(180);
  }
  fs.writeFileSync(path.join(OUT, `slash-seen-${title.replace(/\s+/g, '_')}.json`), JSON.stringify(seen, null, 2));
  return null;
}

async function send(page, input, text) {
  await input.click({ timeout: 5000 }).catch(() => null);
  await input.fill(text);
  await page.locator('form:has(textarea) button').last().click().catch(() => input.press('Enter'));
}

async function waitReply(page, timeoutMs = 150000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const slice = await page.evaluate(() => (document.body?.innerText || '').slice(-12000));
    const tail = slice.slice(-400);
    if (slice.length > best.length) best = slice;
    if (best.length > 280 && !/Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo|Đang phân tích/i.test(tail) && Date.now() - t0 > 8000) {
      await page.waitForTimeout(2000);
      return await page.evaluate(() => (document.body?.innerText || '').slice(-12000));
    }
  }
  return best || 'THIẾU';
}

async function setInternet(page, wantOn) {
  const btn = page.getByRole('button', { name: /Internet/i }).or(page.locator('button[aria-label*="Internet" i]')).first();
  if (!(await btn.count())) return;
  const pressed = await btn.getAttribute('aria-pressed').catch(() => null);
  const on = pressed === 'true';
  if (on !== wantOn) await btn.click().catch(() => null);
  await page.waitForTimeout(400);
}

const PROMPTS = {
  'MW-CV': {
    title: 'Công văn',
    text: `Soạn giúp công văn: Sở Nội vụ, số 12/CV-SNV, Hà Nội ngày 12/11/2026, kính gửi các phòng ban, nội dung đôn đốc báo cáo tiến độ tháng 11, ký Giám đốc. Xuất Word giúp.`,
  },
  'MW-QD': {
    title: 'Quyết định',
    text: `Soạn giúp quyết định: Sở Nội vụ số 08/QĐ-SNV, Hà Nội 12/11/2026, về việc thành lập tổ kiểm thử nội bộ, giao Phòng CNTT chủ trì. Xuất Word.`,
  },
  'MW-CD': {
    title: 'Công điện',
    text: `Soạn giúp công điện khẩn: Sở Nội vụ số 03/CĐ-SNV, Hà Nội 12/11/2026, yêu cầu các đơn vị báo cáo trước 17h ngày 13/11/2026 về sẵn sàng hệ thống. Xuất Word.`,
  },
  'MW-HC': {
    title: 'Văn bản hành chính chung',
    text: `Soạn giúp văn bản hành chính chung: đơn vị Phòng HCNS, số 09/HC-SNV, Hà Nội 12/11/2026, thông báo lịch trực lễ, kính gửi toàn thể công chức. Xuất Word.`,
  },
};

async function main() {
  if (!EMAIL || !PASSWORD) throw new Error('thiếu credential');
  const log = [];
  const push = (m) => {
    console.log(m);
    log.push(m);
  };
  push(`# Retry fail — ${RUN}`);
  push(`Ids: ${RETRY.join(', ')}`);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  try {
    for (const id of RETRY) {
      const chat = seed.chatMap?.[id];
      const spec = PROMPTS[id];
      if (!chat || !spec) {
        push(`| **${id}** | SKIP — thiếu chat/prompt |`);
        continue;
      }
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
      const page = await context.newPage();
      try {
        push(`\n### ${id} · retry…`);
        await login(page);
        const input = await openChat(page, chat.id);
        await setInternet(page, false);
        const picked = await pickMau(page, input, spec.title);
        if (!picked) throw new Error(`không pick ${spec.title} · xem slash-seen`);
        await send(page, input, spec.text);
        await waitReply(page);
        await page.screenshot({ path: path.join(EVID, `${id}.png`), fullPage: false }).catch(() => null);
        push(`| **${id}** | OK · phiên \`${chat.id}\` |`);
      } catch (e) {
        push(`| **${id}** | LỖI: ${e.message} |`);
        await page.screenshot({ path: path.join(EVID, `${id}-RETRY-ERR.png`), fullPage: false }).catch(() => null);
      } finally {
        await context.close().catch(() => null);
        await new Promise((r) => setTimeout(r, 5000)); // nghỉ giữa case tránh login kẹt
      }
    }
  } finally {
    await browser.close().catch(() => null);
  }

  const mapPath = path.join(OUT, 'SEED-MAP.md');
  const prev = fs.existsSync(mapPath) ? fs.readFileSync(mapPath, 'utf8') : '';
  fs.writeFileSync(path.join(OUT, 'RETRY.md'), log.join('\n'), 'utf8');
  fs.writeFileSync(mapPath, prev + '\n\n' + log.join('\n') + '\n', 'utf8');
  console.log('RETRY map appended →', mapPath);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
