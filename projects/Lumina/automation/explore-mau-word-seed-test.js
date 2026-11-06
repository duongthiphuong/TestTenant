'use strict';
/**
 * Seed mẫu Word còn thiếu (6 loại không có trong /mau) qua nút Thêm mẫu,
 * rồi chạy 2.1–2.4 + recheck Báo cáo. Cleanup prefix QA-AUTOTEST-SEED.
 */
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { Document, Packer, Paragraph, TextRun } = require('docx');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const ROOT = path.join(__dirname, '..');
const PREFIX = 'QA-AUTOTEST-SEED';
const RUN_ID = `mau-word-seed-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const DL = path.join(OUT, 'downloads');
const TPL_DIR = path.join(ROOT, 'testdata', 'mau-vb', 'seed-g4');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(DL, { recursive: true });
fs.mkdirSync(TPL_DIR, { recursive: true });

const SEEDS = [
  {
    key: 'giay-nghi-phep',
    name: `${PREFIX}-Giấy nghỉ phép`,
    lines: [
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      'Độc lập - Tự do - Hạnh phúc',
      '[TÊN CƠ QUAN CHỦ QUẢN]',
      '[TÊN CƠ QUAN BAN HÀNH]',
      'Số: [Số và ký hiệu]',
      '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
      'GIẤY NGHỈ PHÉP',
      'Cấp cho ông/bà: [Họ và tên người nghỉ]',
      'Chức vụ: [Chức vụ]',
      'Được nghỉ phép từ ngày [Ngày bắt đầu] đến hết ngày [Ngày kết thúc]',
      'Tại: [Nơi nghỉ phép]',
      'Lý do: [Lý do nghỉ]',
      'Nơi nhận: [Nơi nhận]',
      '[CHỨC VỤ NGƯỜI KÝ]',
      '[Họ và tên người ký]',
    ],
  },
  {
    key: 'giay-gioi-thieu',
    name: `${PREFIX}-Giấy giới thiệu`,
    lines: [
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      'Độc lập - Tự do - Hạnh phúc',
      '[TÊN CƠ QUAN BAN HÀNH]',
      'Số: [Số và ký hiệu]',
      '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
      'GIẤY GIỚI THIỆU',
      'Kính gửi: [Cơ quan được giới thiệu]',
      'Giới thiệu ông/bà: [Họ và tên]',
      'Chức vụ: [Chức vụ]',
      'Đến liên hệ về việc: [Nội dung liên hệ]',
      'Thời gian: [Thời gian]',
      'Nơi nhận: [Nơi nhận]',
      '[CHỨC VỤ NGƯỜI KÝ]',
      '[Họ và tên người ký]',
    ],
  },
  {
    key: 'van-ban-co-ten-loai',
    name: `${PREFIX}-Văn bản có tên loại`,
    lines: [
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      'Độc lập - Tự do - Hạnh phúc',
      '[TÊN CƠ QUAN BAN HÀNH]',
      'Số: [Số và ký hiệu]',
      '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
      '[TÊN LOẠI VĂN BẢN]',
      'Về việc: [Trích yếu]',
      'Kính gửi: [Nơi nhận chính]',
      '[Nội dung]',
      'Nơi nhận: [Danh sách nơi nhận]',
      '[CHỨC VỤ NGƯỜI KÝ]',
      '[Họ và tên người ký]',
    ],
  },
  {
    key: 'qd-gian-tiep',
    name: `${PREFIX}-Quyết định quy định gián tiếp`,
    lines: [
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      'Độc lập - Tự do - Hạnh phúc',
      '[TÊN CƠ QUAN BAN HÀNH]',
      'Số: [Số và ký hiệu]',
      '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
      'QUYẾT ĐỊNH',
      'Về việc: [Trích yếu]',
      'Căn cứ: [Căn cứ]',
      'QUYẾT ĐỊNH:',
      'Điều 1. [Điều 1]',
      'Điều 2. [Điều 2]',
      'Điều 3. [Điều 3]',
      'Nơi nhận: [Nơi nhận]',
      '[CHỨC VỤ NGƯỜI KÝ]',
      '[Họ và tên người ký]',
    ],
  },
  {
    key: 'qd-truc-tiep',
    name: `${PREFIX}-Quyết định cá biệt trực tiếp`,
    lines: [
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      'Độc lập - Tự do - Hạnh phúc',
      '[TÊN CƠ QUAN BAN HÀNH]',
      'Số: [Số và ký hiệu]',
      '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
      'QUYẾT ĐỊNH',
      'Về việc: [Trích yếu]',
      'Căn cứ: [Căn cứ]',
      'Điều 1. Bổ nhiệm/giao ông/bà [Họ và tên] giữ chức vụ [Chức vụ]',
      'Điều 2. [Điều 2]',
      'Nơi nhận: [Nơi nhận]',
      '[CHỨC VỤ NGƯỜI KÝ]',
      '[Họ và tên người ký]',
    ],
  },
  {
    key: 'nq-ca-biet',
    name: `${PREFIX}-Nghị quyết cá biệt`,
    lines: [
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
      'Độc lập - Tự do - Hạnh phúc',
      '[TÊN CƠ QUAN BAN HÀNH]',
      'Số: [Số và ký hiệu]',
      '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
      'NGHỊ QUYẾT',
      'Về việc: [Trích yếu]',
      'Căn cứ: [Căn cứ]',
      'QUYẾT NGHỊ:',
      '1. [Nội dung 1]',
      '2. [Nội dung 2]',
      'Nơi nhận: [Nơi nhận]',
      '[CHỨC VỤ NGƯỜI KÝ]',
      '[Họ và tên người ký]',
    ],
  },
];

const log = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'SEED-REPORT.md'), log.join('\n'), 'utf8');
};

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = raw.split(/User:/i)[0] || raw;
  return {
    email: (admin.match(/Email:\s*(\S+)/i) || [])[1],
    password: (admin.match(/Password:\s*(\S+)/i) || [])[1],
    alias: 'admin',
  };
}

async function writeDocx(filePath, lines) {
  const doc = new Document({
    sections: [{ children: lines.map((t) => new Paragraph({ children: [new TextRun(t)] })) }],
  });
  fs.writeFileSync(filePath, await Packer.toBuffer(doc));
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => null);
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

async function listTemplates(page, auth) {
  const res = await page.request.get(`${BASE}/api/v1/office-templates?format=docx&page=1&page_size=200`, {
    headers: { Authorization: auth },
  });
  const j = await res.json().catch(() => ({}));
  return j?.data?.items || [];
}

async function deletePrefix(page, auth) {
  const items = await listTemplates(page, auth);
  const mine = items.filter((x) => (x.name || '').includes(PREFIX));
  for (const it of mine) {
    await page.request.delete(`${BASE}/api/v1/office-templates/${it.id}`, { headers: { Authorization: auth } });
  }
  return mine.length;
}

async function uploadViaUi(page, auth, name, filePath) {
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(800);
  const addBtn = page.locator('button:has-text("Thêm mẫu")').first();
  await addBtn.click();
  await page.waitForTimeout(600);
  const nameInput = page.locator('[role="dialog"] input:not([type="file"]), .ant-modal input:not([type="file"])').first();
  if (await nameInput.count()) await nameInput.fill(name).catch(() => null);
  const fileInput = page.locator('input[type="file"]').first();
  if (await fileInput.count()) {
    await fileInput.setInputFiles(filePath);
    await page.waitForTimeout(1200);
    const save = page.locator('button:has-text("Lưu"), button:has-text("Tải lên"), button:has-text("Xác nhận"), button:has-text("Thêm")').last();
    if (await save.count()) await save.click().catch(() => null);
    await page.waitForTimeout(2500);
  }
  let hit = (await listTemplates(page, auth)).find((x) => x.name === name);
  if (!hit) {
    const buf = fs.readFileSync(filePath);
    const up = await page.request.post(`${BASE}/api/v1/office-templates`, {
      headers: { Authorization: auth },
      multipart: {
        file: {
          name: path.basename(filePath),
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          buffer: buf,
        },
        name,
        format: 'docx',
      },
    });
    const j = await up.json().catch(() => ({}));
    hit = j?.data || (await listTemplates(page, auth)).find((x) => x.name === name);
    return { hit, via: 'api-fallback', status: up.status() };
  }
  if (hit.name !== name) {
    await page.request.put(`${BASE}/api/v1/office-templates/${hit.id}`, {
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      data: { name },
    }).catch(() => null);
    await page.request.patch(`${BASE}/api/v1/office-templates/${hit.id}`, {
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      data: { name },
    }).catch(() => null);
    hit = (await listTemplates(page, auth)).find((x) => (x.name || '').includes(name.slice(0, 20))) || hit;
  }
  return { hit, via: 'ui', status: 200 };
}

async function ensureChat(page, auth) {
  const name = `${PREFIX}-CHAT`;
  const list = await page.request.get(`${BASE}/api/v1/chats?page=1&page_size=100`, { headers: { Authorization: auth } });
  const j = await list.json().catch(() => ({}));
  const chats = j?.data?.chats || [];
  let hit = chats.find((c) => (c.name || '').includes(name));
  if (!hit) {
    const c = await page.request.post(`${BASE}/api/v1/chats`, {
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      data: { name },
    });
    const cj = await c.json().catch(() => ({}));
    hit = { id: cj?.data?.id, name };
  }
  return hit;
}

async function openFresh(page, chatId) {
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(700);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click({ timeout: 3000 }).catch(() => null);
  await page.waitForTimeout(500);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 20000 });
  return input;
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 45 });
  await page.waitForTimeout(1000);
}

async function listMau(page, input) {
  await typeCmd(input, page, '/mau');
  const all = new Map();
  for (let i = 0; i < 25; i++) {
    const items = await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      const root = roots.find((el) => /Biên bản|QA-AUTOTEST|Giấy|Quyết/i.test(el.innerText || '')) || roots[0];
      if (!root) return [];
      return Array.from(root.querySelectorAll('li')).map((li) => {
        const t = (li.innerText || '').trim();
        const lines = t.split('\n').map((x) => x.trim()).filter(Boolean);
        return { title: lines[0], subtitle: lines[1] || '', full: t };
      });
    });
    for (const it of items) if (it.title) all.set(it.title, it);
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 100;
    });
    await page.waitForTimeout(180);
  }
  return [...all.values()];
}

async function pickMau(page, input, title) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(400);
  for (let i = 0; i < 35; i++) {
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
      await page.waitForTimeout(500);
      return t;
    }
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 110;
    });
    await page.waitForTimeout(180);
  }
  return null;
}

async function send(page, input, text) {
  await input.fill(text);
  await page.locator('form:has(textarea) button').last().click().catch(() => input.press('Enter'));
}

async function waitReply(page, timeoutMs = 140000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const body = await page.locator('body').innerText().catch(() => '');
    const slice = body.slice(-10000);
    const stopping = /Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo/i.test(slice.slice(-350));
    if (slice.length > best.length) best = slice;
    if (best.length > 280 && !stopping && Date.now() - t0 > 8000) {
      await page.waitForTimeout(2500);
      return (await page.locator('body').innerText().catch(() => '')).slice(-12000);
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

async function tryDownload(page, auth, outPath) {
  const href = await page.locator('a[href*=".docx"]').first().getAttribute('href').catch(() => null);
  if (!href) return { path: null, text: 'THIẾU' };
  const url = href.startsWith('http') ? href : new URL(href, BASE).toString();
  const res = await page.request.get(url, { headers: { Authorization: auth } });
  const buf = Buffer.from(await res.body());
  fs.writeFileSync(outPath, buf);
  return { path: outPath, text: await extractDocx(buf) };
}

function placeholders(lines) {
  const set = new Set();
  for (const l of lines) {
    const re = /\[[^\]]+\]/g;
    let m;
    while ((m = re.exec(l))) set.add(m[0]);
  }
  return [...set];
}

function dataA(ph) {
  const map = {
    'TÊN CƠ QUAN CHỦ QUẢN': 'SỞ NỘI VỤ TỈNH ABC',
    'TÊN CƠ QUAN BAN HÀNH': 'SỞ NỘI VỤ TỈNH ABC',
    'Số và ký hiệu': '99/SEED-SNV',
    'Địa danh': 'Thành phố XYZ',
    'Ngày': '06',
    'Tháng': '11',
    'Năm': '2026',
    'Họ và tên người nghỉ': 'Nguyễn Văn Seed',
    'Chức vụ': 'Chuyên viên',
    'Ngày bắt đầu': '10/11/2026',
    'Ngày kết thúc': '12/11/2026',
    'Nơi nghỉ phép': 'Hà Nội',
    'Lý do nghỉ': 'Việc gia đình',
    'Cơ quan được giới thiệu': 'Sở Tài chính',
    'Họ và tên': 'Trần Thị Seed',
    'Nội dung liên hệ': 'Làm việc về quyết toán',
    'Thời gian': 'Tuần 46/2026',
    'TÊN LOẠI VĂN BẢN': 'THÔNG BÁO',
    'Trích yếu': 'Triển khai công việc QA-AUTOTEST-SEED',
    'Nơi nhận chính': 'Các phòng ban',
    'Nội dung': 'Nội dung seed kiểm thử mẫu Word',
    'Danh sách nơi nhận': '- Như trên; - Lưu VT',
    'Nơi nhận': '- Như trên; - Lưu VT',
    'Căn cứ': 'Căn cứ chức năng nhiệm vụ',
    'Điều 1': 'Nội dung điều 1 seed',
    'Điều 2': 'Nội dung điều 2 seed',
    'Điều 3': 'Nội dung điều 3 seed',
    'Nội dung 1': 'Nghị quyết nội dung 1',
    'Nội dung 2': 'Nghị quyết nội dung 2',
    'CHỨC VỤ NGƯỜI KÝ': 'GIÁM ĐỐC',
    'Họ và tên người ký': 'Lê Văn Seed',
  };
  const o = {};
  for (const p of ph) {
    const inner = p.replace(/^\[|\]$/g, '');
    o[p] = map[inner] || `Giá trị seed cho ${inner}`;
  }
  return o;
}

(async () => {
  const acc = loadAccount();
  push(`# Seed + test mẫu thiếu (UAT)`);
  push(`- URL: ${BASE}`);
  push(`- Tài khoản: ${acc.alias}`);
  push(`- Run: ${RUN_ID}`);
  push(`- Prefix: ${PREFIX}`);

  // 1) sinh file
  push(`\n## 1. Sinh file mẫu cục bộ`);
  for (const s of SEEDS) {
    const fp = path.join(TPL_DIR, `${s.key}.docx`);
    await writeDocx(fp, s.lines);
    s.file = fp;
    push(`- ${s.name} → ${path.basename(fp)} (${placeholders(s.lines).length} placeholder)`);
  }

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const auth = await login(page, acc);
  await shot(page, '00_login');

  const cleaned = await deletePrefix(page, auth);
  push(`\n## 2. Cleanup prefix cũ: đã xóa ${cleaned} mẫu`);

  // 2) upload qua Thêm mẫu
  push(`\n## 3. Seed qua nút Thêm mẫu`);
  const seeded = [];
  for (const s of SEEDS) {
    const r = await uploadViaUi(page, auth, s.name, s.file);
    push(`- "${s.name}": via=${r.via} id=${r.hit?.id || 'THIẾU'} status=${r.status} is_official=${r.hit?.is_official} visibility=${r.hit?.visibility}`);
    seeded.push({ ...s, id: r.hit?.id, apiName: r.hit?.name || s.name });
    await shot(page, `seed_${s.key}`);
  }
  fs.writeFileSync(path.join(OUT, 'seeded.json'), JSON.stringify(seeded, null, 2));

  // catalog check
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await shot(page, '01_catalog_after_seed');
  const body = await page.locator('body').innerText();
  const tong = (body.match(/Tổng[^\n]{0,20}/) || ['THIẾU'])[0];
  push(`- Chuỗi tổng trên UI: "${tong}"`);
  seeded.forEach((s) => push(`- Trong body Danh mục "${s.name}": ${body.includes(s.name) ? 'CÓ' : 'KHÔNG'}`));

  const chat = await ensureChat(page, auth);
  push(`- Chat id: ${chat.id}`);
  let input = await openFresh(page, chat.id);
  let mau = await listMau(page, input);
  await shot(page, '02_slash_mau_after_seed');
  push(`\n## 4. /mau sau seed (${mau.length} mục)`);
  mau.forEach((m, i) => push(`${i + 1}. "${m.full.replace(/\n/g, ' / ')}"`));
  const inSlash = seeded.map((s) => ({
    name: s.name,
    inMau: mau.some((m) => m.title === s.name || m.title === s.apiName || m.full.includes(s.name)),
  }));
  inSlash.forEach((x) => push(`- "${x.name}" trong /mau: ${x.inMau ? 'CÓ' : 'KHÔNG'}`));

  // 5) test từng mẫu seed
  push(`\n## 5. Giai đoạn 2 trên mẫu seed`);
  const matrix = [];
  for (const s of seeded) {
    const safe = s.key;
    const ph = placeholders(s.lines);
    push(`\n### Mẫu "${s.name}"`);
    input = await openFresh(page, chat.id);
    const picked = await pickMau(page, input, s.apiName || s.name);
    push(`- pick: "${picked ? picked.replace(/\n/g, ' / ') : 'THIẾU'}"`);
    if (!picked) {
      matrix.push({ name: s.name, pick: false, fileA: false, fileB: false, xuLyB: 'THIẾU', note: 'không chọn /mau' });
      continue;
    }
    await send(
      page,
      input,
      'Hãy liệt kê TẤT CẢ thông tin bạn cần tôi cung cấp để điền vào mẫu này, ghi rõ tên trường, bắt buộc hay không, ví dụ giá trị. Chưa soạn văn bản.'
    );
    await shot(page, `${safe}_21`);
    const ask = await waitReply(page, 150000);
    push(`- Trả lời 2.1 (rút):\n"""\n${ask.slice(0, 2500)}\n"""`);
    const askedCount = ph.filter((p) => ask.includes(p.replace(/[\[\]]/g, '')) || ask.toLowerCase().includes(p.replace(/[\[\]]/g, '').toLowerCase().slice(0, 10))).length;
    push(`- Placeholder mẫu ${ph.length}; được nhắc ~${askedCount}`);

    // Bộ A
    const answers = dataA(ph);
    input = await openFresh(page, chat.id);
    await pickMau(page, input, s.apiName || s.name);
    const msgA =
      'Đầy đủ thông tin sau. Hãy soạn đúng mẫu đã chọn và xuất file Word .docx.\n' +
      Object.entries(answers)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n');
    await send(page, input, msgA);
    await shot(page, `${safe}_A`);
    const replyA = await waitReply(page, 180000);
    push(`- Phản hồi A (rút 800): ${replyA.slice(0, 800).replace(/\n/g, ' / ')}`);
    const fileA = await tryDownload(page, auth, path.join(DL, `${safe}_A.docx`));
    push(`- File A: ${fileA.path || 'THIẾU'}`);
    if (fileA.path) {
      fs.writeFileSync(path.join(OUT, `${safe}_A.txt`), fileA.text, 'utf8');
      push(`- Text A:\n"""\n${fileA.text}\n"""`);
    }

    // Bộ B
    input = await openFresh(page, chat.id);
    await pickMau(page, input, s.apiName || s.name);
    const keys = ph.slice(0, 6);
    const msgB =
      'Thông tin tôi có (một số chưa có). Nếu thiếu hãy hỏi lại; đủ thì xuất Word.\n' +
      keys
        .map((k, i) => `${k}: ${i < 2 ? 'chưa có' : i < 4 ? 'tự điền cho phù hợp' : answers[k] || 'seed'}`)
        .join('\n');
    await send(page, input, msgB);
    await shot(page, `${safe}_B`);
    const replyB = await waitReply(page, 150000);
    let xuLy = 'THIẾU';
    if (/cho biết|cung cấp|cần thêm|thiếu|vui lòng/i.test(replyB)) xuLy = 'HỎI LẠI';
    else if (/\[[^\]]+\]/.test(replyB)) xuLy = 'ĐỂ TRỐNG';
    else if (replyB && !replyB.startsWith('THIẾU')) xuLy = 'TỰ BỊA?';
    push(`- Xử lý B: ${xuLy}`);
    const fileB = await tryDownload(page, auth, path.join(DL, `${safe}_B.docx`));
    push(`- File B: ${fileB.path || 'THIẾU'}`);
    matrix.push({
      name: s.name,
      pick: true,
      askedApprox: askedCount,
      ph: ph.length,
      fileA: !!fileA.path,
      fileB: !!fileB.path,
      xuLyB: xuLy,
    });
  }

  // 6) recheck Báo cáo hệ thống
  push(`\n## 6. Recheck mẫu Hệ thống "Báo cáo"`);
  input = await openFresh(page, chat.id);
  const pickBc = await pickMau(page, input, 'Báo cáo');
  push(`- pick Báo cáo: "${pickBc ? pickBc.replace(/\n/g, ' / ') : 'THIẾU'}"`);
  if (pickBc) {
    await send(
      page,
      input,
      'Hãy liệt kê TẤT CẢ thông tin cần điền cho mẫu Báo cáo này. Chưa soạn văn bản.'
    );
    await shot(page, 'baocao_21');
    const askBc = await waitReply(page, 120000);
    push(`- Trả lời Báo cáo:\n"""\n${askBc.slice(0, 2000)}\n"""`);
    input = await openFresh(page, chat.id);
    await pickMau(page, input, 'Báo cáo');
    await send(
      page,
      input,
      'Soạn Báo cáo với: cơ quan Sở Nội vụ tỉnh ABC; số 10/BC-SNV; địa danh Thành phố XYZ; ngày 06/11/2026; trích yếu Tình hình công tác tháng 10; nội dung Đã hoàn thành các nhiệm vụ giao; nơi nhận Như trên, Lưu VT; chức vụ Giám đốc; người ký Lê Văn Seed. Xuất file Word.'
    );
    await shot(page, 'baocao_A');
    const rA = await waitReply(page, 180000);
    push(`- Phản hồi A Báo cáo (rút): ${rA.slice(0, 600).replace(/\n/g, ' / ')}`);
    const fA = await tryDownload(page, auth, path.join(DL, 'Bao_cao_A.docx'));
    push(`- File A Báo cáo: ${fA.path || 'THIẾU'}`);
    if (fA.path) fs.writeFileSync(path.join(OUT, 'Bao_cao_A.txt'), fA.text, 'utf8');
  }

  // 7) cleanup
  push(`\n## 7. Dọn dẹp`);
  const nDel = await deletePrefix(page, auth);
  push(`- Đã xóa ${nDel} mẫu prefix ${PREFIX}`);
  const left = (await listTemplates(page, auth)).filter((x) => (x.name || '').includes(PREFIX));
  push(`- Còn sót mẫu: ${left.length}`);
  // xóa chat
  await page.request.delete(`${BASE}/api/v1/chats/${chat.id}`, { headers: { Authorization: auth } }).catch(() => null);
  push(`- Đã gọi xóa chat ${chat.id}`);

  push(`\n## Ma trận seed`);
  push(`| Tên | Có trong /mau (pick) | ~Trường hỏi/placeholder | File A | File B | Bộ B |`);
  push(`|---|---|---|---|---|---|`);
  matrix.forEach((m) =>
    push(
      `| ${m.name} | ${m.pick ? 'CÓ' : 'KHÔNG'} | ${m.askedApprox || 0}/${m.ph || '?'} | ${m.fileA ? 'CÓ' : 'THIẾU'} | ${m.fileB ? 'CÓ' : 'THIẾU'} | ${m.xuLyB} |`
    )
  );

  fs.writeFileSync(path.join(OUT, 'matrix.json'), JSON.stringify(matrix, null, 2));
  await browser.close();
  push(`\nDONE ${new Date().toISOString()}`);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'ERROR.md'), String(e.stack || e), 'utf8');
  process.exit(1);
});
