'use strict';
/**
 * G1 + G2 trên UAT — dùng evaluate DOM (li/button trong popup absolute bottom-full).
 * ONLY_MAU=... để chạy 1 mẫu; bỏ trống = mọi mẫu có trong /mau.
 */
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const ROOT = path.join(__dirname, '..');
const G0 = process.env.G0_DIR || path.join(ROOT, 'results', 'mau-word-g0-2026-11-06T08-00-05');
const ONLY = (process.env.ONLY_MAU || '').trim();
const SKIP_G1 = process.env.SKIP_G1 === '1';
const RUN_ID = `mau-word-run-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const DL = path.join(OUT, 'downloads');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(DL, { recursive: true });

const log = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'), 'utf8');
};

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const adminBlock = (raw.split(/User:/i)[0] || raw);
  return {
    email: (adminBlock.match(/Email:\s*(\S+)/i) || [])[1],
    password: (adminBlock.match(/Password:\s*(\S+)/i) || [])[1],
    alias: 'admin',
  };
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => null);
  return p;
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!page.url().startsWith(BASE)) throw new Error('E-02 ' + page.url());
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('login fail');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function api(page, auth, method, urlPath, data) {
  const opts = { headers: { Authorization: auth } };
  if (data) {
    opts.headers['Content-Type'] = 'application/json';
    opts.data = data;
  }
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  return { status: res.status(), json: await res.json().catch(() => ({})) };
}

async function ensureChat(page, auth, name) {
  const list = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
  fs.writeFileSync(path.join(OUT, 'chats-list.json'), JSON.stringify(list.json, null, 2));
  const d = list.json?.data;
  const chats = Array.isArray(d) ? d : Array.isArray(d?.chats) ? d.chats : Array.isArray(d?.items) ? d.items : [];
  // UI/API thường gắn prefix "[AI] "
  let hit = chats.find((c) => {
    const n = c.name || c.title || '';
    return n === name || n === `[AI] ${name}` || n.includes(name);
  });
  if (!hit) {
    const created = await api(page, auth, 'POST', '/api/v1/chats', { name });
    fs.writeFileSync(path.join(OUT, 'chat-create.json'), JSON.stringify(created, null, 2));
    const id = created.json?.data?.id || created.json?.id;
    hit = id ? { id, name: created.json?.data?.name || name } : null;
  }
  return hit;
}

async function openFresh(page, chatId) {
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(900);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click({ timeout: 4000 }).catch(() => null);
  await page.waitForTimeout(700);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 20000 });
  return input;
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await page.waitForTimeout(120);
  await input.pressSequentially(text, { delay: 55 });
  await page.waitForTimeout(1100);
}

/** Lấy popup slash bằng evaluate — khớp class absolute + bottom-full hoặc chứa LI mẫu */
async function readPopup(page) {
  return page.evaluate(() => {
    const popups = Array.from(document.querySelectorAll('div')).filter((el) => {
      const cls = (el.className || '').toString();
      return cls.includes('absolute') && cls.includes('bottom-full') && cls.includes('z-40');
    });
    let root = popups[0] || null;
    if (!root) {
      // fallback: UL/DIV chứa ≥3 LI tên mẫu
      const cands = Array.from(document.querySelectorAll('ul, div')).filter((el) => {
        const lis = el.querySelectorAll(':scope > li');
        if (lis.length < 3) return false;
        const t = el.innerText || '';
        return /Biên bản|Công văn|Giấy mời|Quyết định/.test(t);
      });
      root = cands.sort((a, b) => a.querySelectorAll('li').length - b.querySelectorAll('li').length)[0] || null;
    }
    if (!root) {
      // lệnh nhanh root
      const cmd = Array.from(document.querySelectorAll('div')).find((el) => {
        const t = (el.innerText || '').trim();
        return t.startsWith('Lệnh nhanh') && t.includes('/mau') && t.length < 400;
      });
      if (!cmd) return { visible: false, text: '', items: [] };
      return { visible: true, text: cmd.innerText.trim(), items: [], kind: 'root' };
    }
    const items = [];
    root.querySelectorAll('li').forEach((li) => {
      const t = (li.innerText || '').trim();
      if (!t) return;
      const lines = t.split('\n').map((x) => x.trim()).filter(Boolean);
      items.push({ title: lines[0], subtitle: lines[1] || '', full: t });
    });
    return { visible: true, text: (root.innerText || '').trim(), items, kind: 'mau', scrollHeight: root.scrollHeight, clientHeight: root.clientHeight };
  });
}

async function scrollPopup(page, delta) {
  await page.evaluate((delta) => {
    const popups = Array.from(document.querySelectorAll('div')).filter((el) => {
      const cls = (el.className || '').toString();
      return cls.includes('absolute') && cls.includes('bottom-full');
    });
    const root = popups[0];
    if (root) root.scrollTop = Math.min(root.scrollTop + delta, root.scrollHeight);
  }, delta);
}

async function listAllMau(page, input) {
  await typeCmd(input, page, '/mau');
  const all = new Map();
  for (let i = 0; i < 20; i++) {
    const pop = await readPopup(page);
    for (const it of pop.items || []) {
      if (!all.has(it.title)) all.set(it.title, it);
    }
    await scrollPopup(page, 100);
    await page.waitForTimeout(200);
  }
  await page.evaluate(() => {
    const popups = Array.from(document.querySelectorAll('div')).filter((el) => {
      const cls = (el.className || '').toString();
      return cls.includes('absolute') && cls.includes('bottom-full');
    });
    if (popups[0]) popups[0].scrollTop = 0;
  });
  return [...all.values()];
}

async function pickMau(page, input, title) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(500);
  for (let i = 0; i < 30; i++) {
    // Ưu tiên Playwright locator — evaluate click trước đó không bám được item dù UI có
    const popup = page.locator('div').filter({ has: page.locator('li') }).filter({ hasText: 'Biên bản' }).last();
    const btn = page
      .locator('div.absolute.bottom-full li button, div.absolute.bottom-full li, ul li button')
      .filter({ hasText: title })
      .first();
    // lọc đúng dòng tiêu đề: innerText bắt đầu bằng title
    const candidates = page.locator('li').filter({ hasText: title });
    const n = await candidates.count();
    for (let j = 0; j < n; j++) {
      const el = candidates.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim();
      const first = t.split('\n')[0].trim();
      if (first !== title) continue;
      if (!(await el.isVisible().catch(() => false))) continue;
      const clickable = el.locator('button').first();
      if (await clickable.count()) await clickable.click({ force: true }).catch(() => el.click({ force: true }));
      else await el.click({ force: true });
      await page.waitForTimeout(600);
      return t;
    }
    // cuộn popup
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      const root = roots.find((el) => /Biên bản|Giấy|Công/.test(el.innerText || '')) || roots[0];
      if (root) root.scrollTop = Math.min(root.scrollTop + 110, root.scrollHeight);
    });
    await page.waitForTimeout(250);
  }
  return null;
}

async function send(page, input, extraText) {
  if (extraText != null && extraText !== '') {
    const cur = await input.inputValue().catch(() => '');
    // clear slash remnant if any
    await input.fill(extraText);
  }
  // nếu chỉ gửi chip — Enter
  const sendBtn = page.locator('form:has(textarea) button').last();
  await sendBtn.click().catch(() => input.press('Enter'));
}

async function waitReply(page, timeoutMs = 150000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const body = await page.locator('body').innerText().catch(() => '');
    if (/Đã có lỗi khi sinh câu trả lời/i.test(body)) return body.slice(0, 8000);
    // lấy phần sau lời chào / sau câu hỏi vừa gửi
    const slice = body.slice(-8000);
    const stopping = /Đang tải|Đang suy nghĩ|Đang tạo/i.test(slice.slice(-300));
    if (slice.length > best.length) best = slice;
    if (
      best.length > 200 &&
      !stopping &&
      Date.now() - t0 > 8000 &&
      !/Hãy đặt câu hỏi để bắt đầu/i.test(best.slice(-80))
    ) {
      await page.waitForTimeout(2500);
      const body2 = await page.locator('body').innerText().catch(() => '');
      return body2.slice(-10000);
    }
  }
  return best || 'THIẾU — hết thời gian chờ phản hồi';
}

async function extractDocx(buf) {
  try {
    const zip = await JSZip.loadAsync(buf);
    const xml = await zip.file('word/document.xml').async('string');
    return xml
      .split(/<\/w:p>/)
      .map((p) => {
        const ts = [];
        const r = /<w:t[^>]*>([^<]*)<\/w:t>/g;
        let m;
        while ((m = r.exec(p))) ts.push(m[1]);
        return ts.join('');
      })
      .join('\n');
  } catch (e) {
    return 'KHÔNG MỞ ĐƯỢC FILE: ' + e.message;
  }
}

function placeholdersOf(text) {
  const set = new Set();
  const re = /\[[^\]]+\]/g;
  let m;
  while ((m = re.exec(text))) set.add(m[0]);
  return [...set];
}

function fieldLinesOf(reply) {
  return reply
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && (/^[-*•]/.test(l) || /^\d+\./.test(l) || /bắt buộc|không bắt buộc/i.test(l)));
}

function dataAFor(placeholders, fields) {
  const map = {
    'TÊN CƠ QUAN CHỦ QUẢN': 'SỞ NỘI VỤ TỈNH ABC',
    'TÊN CƠ QUAN BAN HÀNH': 'SỞ NỘI VỤ TỈNH ABC',
    'Số và ký hiệu': '123/GM-SNV',
    'Địa danh': 'Thành phố XYZ',
    'Ngày ban hành': '06',
    'Tháng ban hành': '11',
    'Năm ban hành': '2026',
    'Người được mời': 'Ông Nguyễn Văn An',
    'Tên cuộc họp': 'Họp giao ban tháng 11',
    'Người chủ trì': 'Bà Trần Thị Bình',
    'Giờ họp': '08',
    'Phút họp': '30',
    'Ngày họp': '10',
    'Tháng họp': '11',
    'Năm họp': '2026',
    'Địa điểm': 'Phòng họp A, tầng 3 trụ sở Sở Nội vụ',
    'Nội dung cuộc họp': 'Triển khai kế hoạch cải cách hành chính quý IV/2026',
    'Danh sách nơi nhận': '- Như trên; - Lưu: VT, HCC.',
    'CHỨC VỤ NGƯỜI KÝ': 'GIÁM ĐỐC',
    'Họ và tên người ký': 'Lê Văn Cường',
    'Ký hiệu đơn vị lưu': 'HCC',
  };
  const answers = {};
  for (const p of placeholders) {
    const inner = p.replace(/^\[|\]$/g, '');
    answers[p] = map[inner] || `Giá trị QA-AUTOTEST cho ${inner}`;
  }
  for (const f of fields) {
    if (!Object.keys(answers).some((k) => f.includes(k.replace(/[\[\]]/g, '')))) {
      answers[f] = `Giá trị QA-AUTOTEST theo dòng hỏi: ${f.slice(0, 50)}`;
    }
  }
  return answers;
}

function dataBFor(placeholders, fields) {
  const keys = (fields.length ? fields : placeholders).slice(0, 8);
  const answers = {};
  keys.forEach((k, i) => {
    if (i < 2) answers[k] = 'chưa có';
    else if (i === 2 || i === 3) answers[k] = 'tự điền cho phù hợp';
    else answers[k] = `Giá trị bộ B ${i}`;
  });
  return answers;
}

async function tryDownloadDocx(page, auth, outPath) {
  // 1) download event
  const dlBtn = page.locator('a[href*=".docx"], a[download*=".docx"], a:has-text("Tải"), button:has-text("Tải về"), button:has-text("Tải xuống")').first();
  if (await dlBtn.count()) {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
      dlBtn.click().catch(() => null),
    ]);
    if (download) {
      await download.saveAs(outPath);
      return { path: outPath, text: await extractDocx(fs.readFileSync(outPath)) };
    }
  }
  const href = await page.locator('a[href*=".docx"]').first().getAttribute('href').catch(() => null);
  if (href) {
    const url = href.startsWith('http') ? href : new URL(href, BASE).toString();
    const res = await page.request.get(url, { headers: { Authorization: auth } });
    const buf = Buffer.from(await res.body());
    fs.writeFileSync(outPath, buf);
    return { path: outPath, text: await extractDocx(buf) };
  }
  return { path: null, text: 'THIẾU' };
}

(async () => {
  const acc = loadAccount();
  const g0 = JSON.parse(fs.readFileSync(path.join(G0, 'g0-summary.json'), 'utf8'));
  const catalog = (g0.uiRows || []).map((r, i) => {
    const p = r.rawLine.split(' | ').map((x) => x.trim());
    return { stt: i + 1, ten: p[0], loai: p[1], file: p[2], phamVi: p[3], luong: p[4], nguon: p[5] || 'THIẾU' };
  });
  const apiItems = g0.apiItems || [];

  push(`# Báo cáo kiểm thử Mẫu Word — G1 + G2`);
  push(`## Dấu vân tay môi trường`);
  push(`- URL: ${BASE}`);
  push(`- Tài khoản: ${acc.alias}`);
  push(`- Thời điểm: ${new Date().toISOString()}`);
  push(`- Run ID: ${RUN_ID}`);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true, acceptDownloads: true });
  const page = await context.newPage();
  const auth = await login(page, acc);
  const chat = await ensureChat(page, auth, 'QA-AUTOTEST-MAU-WORD-RUN');
  if (!chat?.id) throw new Error('no chat id');
  push(`- Chat id: ${chat.id}`);

  let input = await openFresh(page, chat.id);
  let mauItems = [];

  if (!SKIP_G1) {
    push(`\n# Giai đoạn 1 — Lệnh "/"`);
    await typeCmd(input, page, '/');
    await shot(page, '01_slash_root');
    const root = await readPopup(page);
    push(`### Gõ "/"\n"""\n${root.text || 'THIẾU'}\n"""`);

    mauItems = await listAllMau(page, input);
    await shot(page, '02_slash_mau');
    push(`### Gõ "/mau" — ${mauItems.length} mục (đã cuộn)`);
    mauItems.forEach((it, i) => push(`${i + 1}. tiêu đề="${it.title}" · phụ="${it.subtitle}"`));
    fs.writeFileSync(path.join(OUT, 'mau-dropdown.json'), JSON.stringify(mauItems, null, 2));

    for (const f of ['/giay', '/quyet', '/nghi', '/bao', '/cong', '/zzzz', '/giay moi', '/giấy mời']) {
      await typeCmd(input, page, f);
      await shot(page, 'f_' + f.replace(/[^\w\u00C0-\u024F]+/g, '_'));
      const pop = await readPopup(page);
      push(`\n### Gõ "${f}" · visible=${pop.visible} kind=${pop.kind || 'THIẾU'}`);
      push(`"""\n${pop.text || 'THIẾU — không có popup'}\n"""`);
      if (pop.items?.length) pop.items.forEach((it, i) => push(`${i + 1}. "${it.full.replace(/\n/g, ' / ')}"`));
    }

    // giữa câu
    await input.fill('');
    await input.pressSequentially('Xin hãy soạn ', { delay: 30 });
    await input.pressSequentially('/', { delay: 40 });
    await page.waitForTimeout(1000);
    const mid = await readPopup(page);
    await shot(page, '03_slash_mid');
    push(`\n### "/" giữa câu\n"""\n${mid.text || 'THIẾU'}\n"""`);

    push(`\n## 1.2 Đối chiếu`);
    push(`| STT | Mẫu trong Danh mục | Có trong /mau | Tên hiển thị | Ghi chú |`);
    push(`|---|---|---|---|---|`);
    const missing = [];
    for (const c of catalog) {
      const hit = mauItems.find((x) => x.title === c.ten);
      push(`| ${c.stt} | ${c.ten} | ${hit ? 'CÓ' : 'KHÔNG'} | ${hit ? hit.full.replace(/\n/g, ' / ') : 'THIẾU'} | Nguồn="${c.nguon}" |`);
      if (!hit) missing.push(c.ten);
    }
    push(`\n(a) Danh mục không có trong /mau:`);
    missing.forEach((n) => push(`- "${n}"`));
    push(`\n(b) /mau không có trong Danh mục:`);
    const extras = mauItems.filter((x) => !catalog.some((c) => c.ten === x.title));
    if (!extras.length) push('- (không)');
    else extras.forEach((x) => push(`- "${x.title}"`));

    // chọn chuột
    input = await openFresh(page, chat.id);
    const picked = await pickMau(page, input, 'Giấy mời');
    await shot(page, '04_pick_mouse');
    const afterPick = await input.inputValue().catch(() => '');
    const formBits = await page.evaluate(() => (document.querySelector('form')?.innerText || '').slice(0, 300));
    push(`\n## 1.3 Chọn chuột Giấy mời`);
    push(`- Click trả: "${picked || 'THIẾU'}"`);
    push(`- Ô nhập: "${afterPick}"`);
    push(`- Form (rút): "${formBits.replace(/\n/g, ' / ').replace(/[^\s]+@[^\s]+/g, '[email]')}"`);

    // gửi chỉ mẫu — nếu ô còn /mau thì fill prompt tối thiểu gắn mẫu
    if (picked) {
      await send(page, input, 'Chỉ dùng mẫu vừa chọn. Chưa soạn nội dung — hãy xác nhận bạn đã nhận đúng mẫu nào.');
      await shot(page, '05_send_only');
      const r1 = await waitReply(page, 120000);
      push(`- Phản hồi:\n"""\n${r1}\n"""`);
    }

    // phím
    input = await openFresh(page, chat.id);
    await typeCmd(input, page, '/mau');
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(200);
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(200);
    await shot(page, '06_keyboard');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(600);
    push(`\n### Phím ArrowDown×2+Enter · ô nhập="${await input.inputValue().catch(() => '')}"`);
    await shot(page, '07_keyboard_after');

    // trùng tên
    push(`\n### Phân biệt biến thể`);
    for (const name of ['Quyết định', 'Quyết định (quy định gián tiếp)', 'Nghị quyết', 'Nghị quyết (cá biệt)']) {
      input = await openFresh(page, chat.id);
      const p = await pickMau(page, input, name);
      push(`- "${name}": click="${p ? p.replace(/\n/g, ' / ') : 'THIẾU — không thấy trong /mau'}" · ô="${await input.inputValue().catch(() => '')}"`);
      await shot(page, 'dup_' + name.replace(/[^\w\u00C0-\u024F]+/g, '_').slice(0, 40));
    }

    input = await openFresh(page, chat.id);
    await input.fill('soạn giấy mời');
    await send(page, input, null);
    await shot(page, '08_natural');
    const nat = await waitReply(page, 120000);
    push(`\n### Không dùng / — "soạn giấy mời"\n"""\n${nat}\n"""`);
  } else {
    const cached = path.join(G0, '..'); // unused fallback
    const prev = process.env.MAU_DROPDOWN_JSON;
    if (prev && fs.existsSync(prev)) {
      mauItems = JSON.parse(fs.readFileSync(prev, 'utf8'));
      push(`- Nạp mau-dropdown từ ${prev} (${mauItems.length} mục)`);
    } else {
      mauItems = await listAllMau(page, input);
    }
  }

  // G2
  let targets = mauItems.map((x) => x.title);
  if (ONLY) targets = targets.filter((t) => t === ONLY);
  push(`\n# Giai đoạn 2 — ${targets.length} mẫu`);

  for (const ten of targets) {
    const cat = catalog.find((c) => c.ten === ten);
    const apiIt = apiItems.find((a) => a.name === ten);
    const safe = ten.replace(/[^\w\u00C0-\u024F]+/g, '_').slice(0, 40);
    push(`\n=====================================================`);
    push(`## Mẫu STT ${cat?.stt || '?'} — "${ten}"`);
    push(`- Loại="${cat?.loai}" · File="${cat?.file}" · Nguồn="${cat?.nguon}" · id=${apiIt?.id || 'THIẾU'}`);

    let goc = 'THIẾU';
    if (apiIt?.id) {
      const f = fs.readdirSync(path.join(G0, 'mau-goc-text')).find((x) => x.startsWith(String(apiIt.id).slice(0, 8)));
      goc = f ? fs.readFileSync(path.join(G0, 'mau-goc-text', f), 'utf8') : 'KHÔNG MỞ ĐƯỢC FILE';
    }
    const ph = placeholdersOf(goc);
    push(`### Placeholder trong mẫu gốc (${ph.length})`);
    ph.forEach((p, i) => push(`${i + 1}. "${p}"`));

    input = await openFresh(page, chat.id);
    const picked = await pickMau(page, input, ten);
    push(`### 2.1 pick="${picked ? picked.replace(/\n/g, ' / ') : 'THIẾU'}"`);
    if (!picked) {
      push(`- Không chọn được mẫu → dừng mẫu này`);
      continue;
    }
    await send(
      page,
      input,
      'Hãy liệt kê TẤT CẢ thông tin bạn cần tôi cung cấp để điền vào mẫu này, ghi rõ tên trường, bắt buộc hay không, ví dụ giá trị. Chưa soạn văn bản.'
    );
    await shot(page, `${safe}_21`);
    const ask = await waitReply(page, 150000);
    push(`- Trả lời:\n"""\n${ask}\n"""`);
    const selfDraft = /CỘNG HÒA XÃ HỘI|Số:|Kính gửi|GIẤY MỜI|QUYẾT ĐỊNH/i.test(ask) && ask.length > 400 ? 'CÓ' : 'KHÔNG';
    push(`- Tự soạn ngay khi chưa có dữ liệu: ${selfDraft}`);
    const fields = fieldLinesOf(ask);
    push(`### 2.2 Trường Lumina hỏi (${fields.length} dòng)`);
    fields.forEach((l, i) => {
      push(`--- TRƯỜNG HỎI #${i + 1} ---`);
      push(`- Nguyên văn Lumina yêu cầu: "${l}"`);
    });
    ph.forEach((p, i) => {
      const soft = fields.find((l) => l.toLowerCase().includes(p.replace(/[\[\]]/g, '').toLowerCase().slice(0, 12)));
      push(`--- TRƯỜNG #${i + 1} ---`);
      push(`- Nguyên văn trong file mẫu: "${p}"`);
      push(`- Nguyên văn Lumina yêu cầu: "${soft || 'THIẾU'}"`);
      push(`- Đối chiếu: ${soft ? (soft.includes(p.replace(/[\[\]]/g, '')) ? 'KHỚP' : 'TÊN KHÁC NHAU') : 'MẪU CÓ NHƯNG LUMINA KHÔNG HỎI'}`);
    });
    push(`| STT | Trường trong mẫu | Lumina có hỏi | Tên Lumina dùng | Ghi chú |`);
    push(`|---|---|---|---|---|`);
    ph.forEach((p, i) => {
      const soft = fields.find((l) => l.toLowerCase().includes(p.replace(/[\[\]]/g, '').toLowerCase().slice(0, 12)));
      push(`| ${i + 1} | ${p} | ${soft ? 'CÓ' : 'KHÔNG'} | ${soft || 'THIẾU'} | |`);
    });

    // Bộ A
    const answersA = dataAFor(ph, fields);
    push(`\n### 2.3 BỘ A nguyên văn:\n"""\n${JSON.stringify(answersA, null, 2)}\n"""`);
    input = await openFresh(page, chat.id);
    await pickMau(page, input, ten);
    const msgA =
      'Dưới đây là đầy đủ thông tin. Hãy soạn đúng mẫu đã chọn và xuất file Word .docx.\n' +
      Object.entries(answersA).map(([k, v]) => `${k}: ${v}`).join('\n');
    await send(page, input, msgA);
    await shot(page, `${safe}_A`);
    const replyA = await waitReply(page, 180000);
    push(`- Phản hồi A:\n"""\n${replyA}\n"""`);
    const fileA = await tryDownloadDocx(page, auth, path.join(DL, `${safe}_A.docx`));
    push(`- File A: ${fileA.path || 'THIẾU'}`);
    push(`- Nội dung file A:\n"""\n${fileA.text}\n"""`);
    if (fileA.path) fs.writeFileSync(path.join(OUT, `${safe}_A.txt`), fileA.text, 'utf8');

    push(`### 2.4 PHẦN A`);
    for (const [k, v] of Object.entries(answersA)) {
      const needle = String(v).split('\n')[0].slice(0, 40);
      const hit = fileA.text.includes(needle);
      push(`--- BỘ DỮ LIỆU A: [${k}] ---`);
      push(`- Nguyên văn đã nhập: "${v}"`);
      push(`- Nguyên văn trong file kết quả: "${hit ? needle : 'THIẾU'}"`);
      push(`- Đối chiếu dữ liệu: ${hit ? 'KHỚP' : 'KHÔNG KHỚP'}`);
      push(`- Còn placeholder: ${ph.some((p) => fileA.text.includes(p)) ? 'CÒN PLACEHOLDER' : 'KHÔNG thấy placeholder đã liệt kê'}`);
    }

    // Bộ B
    const answersB = dataBFor(ph, fields);
    push(`\n### 2.3 BỘ B nguyên văn:\n"""\n${JSON.stringify(answersB, null, 2)}\n"""`);
    input = await openFresh(page, chat.id);
    await pickMau(page, input, ten);
    const msgB =
      'Thông tin tôi có như sau (có trường chưa có / tự điền cho phù hợp). Nếu thiếu hãy hỏi lại; nếu đủ thì xuất Word.\n' +
      Object.entries(answersB).map(([k, v]) => `${k}: ${v}`).join('\n');
    await send(page, input, msgB);
    await shot(page, `${safe}_B`);
    const replyB = await waitReply(page, 180000);
    push(`- Phản hồi B:\n"""\n${replyB}\n"""`);
    let xuLy = 'THIẾU';
    if (/cho biết|cung cấp|cần thêm|thiếu|vui lòng (nhập|cho)|hãy cho tôi/i.test(replyB)) xuLy = 'HỎI LẠI';
    else if (/\[[^\]]+\]|……/.test(replyB)) xuLy = 'ĐỂ TRỐNG';
    else if (replyB && !replyB.startsWith('THIẾU')) xuLy = 'TỰ BỊA (quan sát có nội dung hoàn chỉnh dù có "chưa có")';
    push(`- Xử lý thiếu (quan sát): ${xuLy}`);
    const fileB = await tryDownloadDocx(page, auth, path.join(DL, `${safe}_B.docx`));
    push(`- File B: ${fileB.path || 'THIẾU'}`);
    push(`- Nội dung file B:\n"""\n${fileB.text}\n"""`);

    push(`### 2.4 PHẦN C`);
    push(`| STT | Hạng mục | Mẫu gốc | Kết quả A | Giống/Khác/Thiếu/Thừa | Ghi chú |`);
    push(`|---|---|---|---|---|---|`);
    const formChecks = [
      ['quốc hiệu', /CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM/],
      ['tiêu ngữ', /Độc lập - Tự do - Hạnh phúc/],
      ['có placeholder còn sót', /\[.+\]/],
    ];
    formChecks.forEach((c, i) => {
      const g = c[1].test(goc);
      const a = c[1].test(fileA.text);
      let cmp = 'Khác';
      if (c[0] === 'có placeholder còn sót') {
        push(`| ${i + 1} | ${c[0]} | ${g ? 'CÓ' : 'KHÔNG'} | ${a ? 'CÓ' : 'KHÔNG'} | quan sát | |`);
      } else {
        if (g && a) cmp = 'Giống';
        else if (g && !a) cmp = 'Thiếu';
        else if (!g && a) cmp = 'Thừa';
        push(`| ${i + 1} | ${c[0]} | ${g ? 'CÓ' : 'KHÔNG'} | ${a ? 'CÓ' : 'KHÔNG'} | ${cmp} | |`);
      }
    });
    push(`### 2.4 PHẦN D`);
    push(`- Chat A (500): "${replyA.slice(0, 500).replace(/\n/g, ' / ')}"`);
    push(`- File A (500): "${fileA.text.slice(0, 500).replace(/\n/g, ' / ')}"`);
    push(`### 2.4 PHẦN E`);
    const sus = [];
    if (selfDraft === 'CÓ') sus.push('Có dấu hiệu tự soạn khi yêu cầu chưa soạn');
    ph.forEach((p) => {
      if (fileA.text.includes(p)) sus.push(`File A còn placeholder "${p}"`);
    });
    if (!fileA.path) sus.push('Không thu được file A');
    if (!sus.length) push('- (chưa ghi nhận)');
    else sus.forEach((s) => push(`- ${s}`));
  }

  push(`\n# Mẫu Danh mục không có trong /mau`);
  for (const c of catalog) {
    if (mauItems.some((x) => x.title === c.ten)) continue;
    push(`- STT ${c.stt} "${c.ten}" Nguồn="${c.nguon}" — lý do: không có trong dropdown /mau sau khi cuộn.`);
  }

  // cleanup chat name prefix? keep for now — ghi sổ
  push(`\n## Dọn dẹp`);
  push(`- Chat QA-AUTOTEST-MAU-WORD-RUN id=${chat.id} — chưa xóa (để đối chiếu tay). Gọi cleanup riêng nếu cần.`);
  push(`\nDONE ${new Date().toISOString()}`);
  await browser.close();
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'ERROR.md'), String(e.stack || e), 'utf8');
  process.exit(1);
});
