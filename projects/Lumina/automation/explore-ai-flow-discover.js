'use strict';
/**
 * Discover AI flows trên UI — chỉ quan sát, không chấm PASS/FAIL.
 * Mục tiêu: xác nhận nhóm nào THỰC SỰ có (tra cứu kho, tạo ảnh/video,
 * tìm ngoài, mẫu Word / bổ sung trường, Vision, slash, AI Studio).
 *
 * Env:
 *   LUMINA_BASE_URL / LUMINA_TARGET_DU_KIEN (mặc định ddns UAT đã có Mẫu Word)
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const ROOT = path.join(__dirname, '..');
const RUN_ID = `ai-flow-discover-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');

fs.mkdirSync(EVID, { recursive: true });

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const email = (raw.match(/Admin:\s*\n\s*Email:\s*(\S+)/i) || [])[1];
  const password = (raw.match(/Admin:\s*\n\s*Email:.*\n\s*Password:\s*(\S+)/i) || [])[1];
  if (!email || !password) throw new Error('Thiếu Admin email/password trong account.md');
  return { email, password, alias: 'admin' };
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.basename(p);
}

async function visibleTexts(page, sel, limit = 80) {
  return page.$$eval(
    sel,
    (els, lim) =>
      els
        .filter((e) => {
          const r = e.getBoundingClientRect();
          const st = getComputedStyle(e);
          return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';
        })
        .map((e) => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, lim),
    limit
  );
}

async function collectNav(page) {
  const candidates = [
    'nav a',
    'aside a',
    '[class*="sidebar"] a',
    '[class*="menu"] a',
    '[role="menuitem"]',
    'a[href^="/"]',
  ];
  const set = new Map();
  for (const sel of candidates) {
    const items = await page
      .$$eval(sel, (els) =>
        els.map((e) => ({
          href: e.getAttribute('href') || '',
          text: (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        }))
      )
      .catch(() => []);
    for (const it of items) {
      if (!it.text && !it.href) continue;
      const key = `${it.href}|${it.text}`;
      if (!set.has(key)) set.set(key, it);
    }
  }
  return [...set.values()];
}

async function tryGoto(page, pathOrUrl, label, push) {
  const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${BASE}${pathOrUrl}`;
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1200);
    const status = resp ? resp.status() : null;
    const shotName = await shot(page, label);
    const title = await page.title().catch(() => '');
    const bodyHint = await page
      .evaluate(() => document.body?.innerText?.slice(0, 500) || '')
      .catch(() => '');
    push(`### ${label}`);
    push(`- URL: ${page.url()}`);
    push(`- HTTP: ${status}`);
    push(`- title: ${title}`);
    push(`- ảnh: evidence/${shotName}`);
    push(`- body (500): ${JSON.stringify(bodyHint)}`);
    return { ok: status && status < 400, status, url: page.url(), bodyHint };
  } catch (e) {
    push(`### ${label}`);
    push(`- LỖI goto: ${e.message}`);
    await shot(page, `${label}_error`);
    return { ok: false, error: e.message };
  }
}

(async () => {
  const acc = loadAccount();
  const log = [];
  const push = (m) => {
    console.log(m);
    log.push(m);
  };
  const findings = {
    co_tao_anh: null,
    co_tao_video: null,
    co_tim_ngoai_toggle: null,
    co_mau_word: null,
    co_vision_upload: null,
    co_ai_studio: null,
    slash_commands: [],
    nav_urls: [],
    keywords_seen: [],
  };

  push(`# Discover AI flows — chỉ quan sát UI`);
  push(`- URL dự kiến: ${TARGET_DU_KIEN}`);
  push(`- Tài khoản: ${acc.alias}`);
  push(`- Thời điểm: ${new Date().toISOString()}`);
  push(`- Run: ${RUN_ID}`);
  push(``);

  if (BASE !== TARGET_DU_KIEN) {
    push(`DỪNG E-02: BASE != TARGET_DU_KIEN`);
    process.exit(2);
  }

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();

  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  push(`- Login URL: ${page.url()}`);
  if (!page.url().startsWith(BASE)) {
    push('DỪNG E-02: URL không khớp target');
    await browser.close();
    process.exit(2);
  }
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(
    () => localStorage.getItem('Authorization') || localStorage.getItem('token')
  );
  await shot(page, '00_after_login');
  if (!token) {
    push('DỪNG: không có token — login fail');
    fs.writeFileSync(path.join(OUT, 'DISCOVER-REPORT.md'), log.join('\n'), 'utf8');
    await browser.close();
    process.exit(1);
  }
  push(`- Đăng nhập OK (alias=${acc.alias})`);
  push(``);

  // 1) Home + nav
  await tryGoto(page, '/', '01_home', push);
  const nav = await collectNav(page);
  findings.nav_urls = nav;
  push(`## Nav / link nhìn thấy (${nav.length})`);
  for (const n of nav.slice(0, 60)) push(`- [${n.text || '(no text)'}](${n.href})`);
  push(``);

  const interestingPaths = [
    ['/tro-chuyen', '02_tro_chuyen'],
    ['/cong-cu', '03_cong_cu'],
    ['/ai-studio', '04_ai_studio'],
    ['/studio', '04b_studio'],
    ['/bo-du-lieu', '05_bo_du_lieu'],
    ['/thu-muc', '05b_thu_muc'],
    ['/danh-muc/mau-word', '06_mau_word'],
    ['/danh-muc', '06b_danh_muc'],
    ['/cong-viec', '07_cong_viec'],
  ];

  push(`## Thăm route ứng viên`);
  for (const [p, label] of interestingPaths) {
    const r = await tryGoto(page, p, label, push);
    const blob = `${r.bodyHint || ''} ${r.url || ''}`.toLowerCase();
    if (/ảnh|image|hình ảnh|generate image|tạo ảnh/.test(blob)) findings.keywords_seen.push('anh@' + label);
    if (/video|tạo video/.test(blob)) findings.keywords_seen.push('video@' + label);
    if (/tìm kiếm|web search|internet|tìm ngoài|browse/.test(blob)) findings.keywords_seen.push('search@' + label);
    if (/mẫu word|mau-word|mẫu văn bản/.test(blob)) findings.co_mau_word = true;
    if (/ai studio|studio/.test(blob) && r.ok) findings.co_ai_studio = true;
  }
  push(``);

  // 2) Chat: slash menu + composer controls
  push(`## Chat — lệnh / và control quanh ô nhập`);
  await tryGoto(page, '/tro-chuyen', '10_tro_chuyen_list', push);

  // Mở trợ lý đầu tiên nếu có
  const firstAsst = page.locator('a[href*="/tro-chuyen/"]').first();
  if (await firstAsst.count()) {
    await firstAsst.click().catch(() => null);
    await page.waitForTimeout(2000);
  } else {
    // thử nút tạo mới / hội thoại mới
    const neu = page.getByText(/Trò chuyện mới|Hội thoại mới|Tạo mới|New chat/i).first();
    if (await neu.count()) {
      await neu.click().catch(() => null);
      await page.waitForTimeout(2000);
    }
  }
  await shot(page, '11_chat_open');
  push(`- Chat URL: ${page.url()}`);

  const chatBody = await page.evaluate(() => document.body?.innerText?.slice(0, 2500) || '');
  push(`- Chat body (2500): ${JSON.stringify(chatBody)}`);

  // Tìm control: upload, toggle, tool icons
  const controlHints = await page.evaluate(() => {
    const out = [];
    const els = [...document.querySelectorAll('button, [role="button"], label, input, [class*="tool"], [class*="attach"]')];
    for (const e of els.slice(0, 200)) {
      const t = (e.innerText || e.getAttribute('aria-label') || e.getAttribute('title') || e.getAttribute('placeholder') || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 100);
      const href = e.getAttribute?.('href') || '';
      if (!t && !href) continue;
      if (
        /ảnh|image|video|tìm|search|web|upload|đính|file|công cụ|tool|studio|mẫu|vision|mic|ghi âm|internet|ngoài/i.test(
          t
        )
      ) {
        out.push({ tag: e.tagName, t, type: e.getAttribute('type') || '', aria: e.getAttribute('aria-label') || '' });
      }
    }
    return out.slice(0, 80);
  });
  push(`### Control gợi ý quanh chat (${controlHints.length})`);
  for (const c of controlHints) push(`- <${c.tag}> ${JSON.stringify(c.t)} type=${c.type} aria=${JSON.stringify(c.aria)}`);

  // Slash
  const input =
    page.getByTestId('chat-input').or(page.locator('textarea')).or(page.locator('[contenteditable="true"]')).first();
  if (await input.count()) {
    await input.click().catch(() => null);
    await input.fill('/').catch(async () => {
      await page.keyboard.type('/');
    });
    await page.waitForTimeout(1200);
    await shot(page, '12_slash_menu');
    const slashTexts = await visibleTexts(page, '[role="option"], [role="menuitem"], [class*="command"], [class*="slash"], li, button', 100);
    const slashFiltered = slashTexts.filter((t) => t.length < 120 && (/^\//.test(t) || /mẫu|hướng|câu lệnh|mau|caulenh|ảnh|video|tìm/i.test(t)));
    findings.slash_commands = [...new Set(slashFiltered)].slice(0, 40);
    push(`### Slash gợi ý`);
    for (const s of findings.slash_commands) push(`- ${s}`);

    await input.fill('').catch(() => null);
    await input.fill('/mau').catch(async () => {
      await page.keyboard.type('/mau');
    });
    await page.waitForTimeout(1000);
    await shot(page, '13_slash_mau');
    const mauItems = await visibleTexts(page, '[role="option"], [role="menuitem"], li, button', 40);
    push(`### /mau items (rút)`);
    for (const s of mauItems.filter((x) => x.length < 100).slice(0, 20)) push(`- ${s}`);
  } else {
    push('- Không tìm thấy ô nhập chat');
  }

  // Keyword sweep trên DOM hiện tại
  const allText = await page.evaluate(() => document.body?.innerText || '');
  const checks = [
    ['tạo ảnh|sinh ảnh|generate image|image generation', 'co_tao_anh'],
    ['tạo video|sinh video|generate video|video generation', 'co_tao_video'],
    ['tìm kiếm web|tìm trên web|web search|tìm ngoài|duyệt web|internet', 'co_tim_ngoai_toggle'],
    ['mẫu word|mẫu văn bản|/mau', 'co_mau_word'],
    ['vision|hỏi đáp.*ảnh|phân tích ảnh|upload.*ảnh', 'co_vision_upload'],
    ['ai studio', 'co_ai_studio'],
  ];
  push(``);
  push(`## Quét từ khóa trên trang chat hiện tại`);
  for (const [re, key] of checks) {
    const hit = new RegExp(re, 'i').test(allText);
    if (findings[key] == null) findings[key] = hit;
    else findings[key] = findings[key] || hit;
    push(`- ${key}: ${findings[key] ? 'THẤY dấu hiệu text' : 'KHÔNG thấy text'}`);
  }

  // 3) API nhẹ nếu có token — list assistants / tools (không đoán schema)
  const authHeader = token.startsWith('Bearer') ? token : `Bearer ${token}`;
  push(``);
  push(`## API probe (quan sát status + keys)`);
  const apiPaths = [
    '/api/v1/chats',
    '/api/v1/assistants',
    '/api/v1/tools',
    '/api/v1/plugins',
    '/api/v1/ai-studio',
    '/api/v1/templates/word',
    '/api/v1/document-templates',
  ];
  for (const ap of apiPaths) {
    try {
      const res = await page.request.get(`${BASE}${ap}`, {
        headers: { Authorization: authHeader },
        timeout: 20000,
      });
      const status = res.status();
      let keys = '';
      try {
        const j = await res.json();
        keys = Array.isArray(j)
          ? `array len=${j.length}`
          : typeof j === 'object' && j
            ? Object.keys(j).slice(0, 20).join(',')
            : typeof j;
      } catch {
        keys = (await res.text().catch(() => '')).slice(0, 120);
      }
      push(`- GET ${ap} → ${status} · ${keys}`);
    } catch (e) {
      push(`- GET ${ap} → ERR ${e.message}`);
    }
  }

  push(``);
  push(`## Kết luận tạm (chỉ từ quan sát — chưa phải spec)`);
  push(`| Khả năng | Quan sát UI/API |`);
  push(`|---|---|`);
  push(`| Tạo ảnh | ${findings.co_tao_anh ? 'có dấu hiệu' : 'chưa thấy'} |`);
  push(`| Tạo video | ${findings.co_tao_video ? 'có dấu hiệu' : 'chưa thấy'} |`);
  push(`| Tìm ngoài / web | ${findings.co_tim_ngoai_toggle ? 'có dấu hiệu' : 'chưa thấy'} |`);
  push(`| Mẫu Word | ${findings.co_mau_word ? 'có dấu hiệu' : 'chưa thấy'} |`);
  push(`| Vision / hỏi ảnh | ${findings.co_vision_upload ? 'có dấu hiệu' : 'chưa thấy'} |`);
  push(`| AI Studio | ${findings.co_ai_studio ? 'có dấu hiệu' : 'chưa thấy'} |`);
  push(`| Slash | ${findings.slash_commands.length} mục ghi nhận |`);
  push(``);
  push(`> Không suy diễn Expected Result. Mục "chưa thấy" ≠ chắc chắn không có — có thể nằm sâu menu/role khác.`);
  push(`> Bước tiếp: click tay các mục nghi ngờ trên evidence/, rồi mới viết Scenario In-scope.`);

  fs.writeFileSync(path.join(OUT, 'DISCOVER-REPORT.md'), log.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'findings.json'), JSON.stringify(findings, null, 2), 'utf8');
  push(``);
  push(`Đã ghi: results/${RUN_ID}/DISCOVER-REPORT.md`);

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
