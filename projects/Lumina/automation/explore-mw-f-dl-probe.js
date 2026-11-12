'use strict';
/** Probe: tải mọi nút Tải xuống sau khi AI bổ sung QC-F-999 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const JSZip = require('jszip');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const ROOT = path.join(__dirname, '..');
const OUT = path.join(
  ROOT,
  'results',
  `mw-d05-recheck-f-dl-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`
);
fs.mkdirSync(path.join(OUT, 'downloads'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const admin = raw.split(/User:/i)[0];
  return {
    email: (admin.match(/Email:\s*(\S+)/i) || [])[1],
    password: (admin.match(/Password:\s*(\S+)/i) || [])[1],
  };
}

async function extract(buf) {
  const z = await JSZip.loadAsync(buf);
  const x = await z.file('word/document.xml').async('string');
  return x
    .split(/<\/w:p>/)
    .map((p) => {
      const t = [];
      const r = /<w:t[^>]*>([^<]*)<\/w:t>/g;
      let m;
      while ((m = r.exec(p))) t.push(m[1]);
      return t.join('');
    })
    .join('\n');
}

async function waitIdle(page, pred, max = 90) {
  for (let i = 0; i < max; i++) {
    await page.waitForTimeout(2000);
    const t = await page.evaluate(() => document.body.innerText.slice(-600));
    if (pred(t) && !/Đang tải|Đang suy nghĩ|Đang tạo/i.test(t) && i > 4) return t;
  }
  return page.evaluate(() => document.body.innerText.slice(-2000));
}

(async () => {
  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const ctx = await browser.newContext({
    acceptDownloads: true,
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  const auth = token.startsWith('Bearer') ? token : `Bearer ${token}`;

  const cr = await page.request.post(`${BASE}/api/v1/chats`, {
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    data: { name: `QA-AUTOTEST-MW-RC2-F-${Date.now()}` },
  });
  const cj = await cr.json().catch(() => ({}));
  console.log('create chat', cr.status(), JSON.stringify(cj).slice(0, 400));
  let chatId = cj?.data?.id || cj?.data?.chat?.id || cj?.id;
  if (!chatId) {
    const list = await page.request.get(`${BASE}/api/v1/chats?page=1&page_size=50`, {
      headers: { Authorization: auth },
    });
    const lj = await list.json();
    const chats = lj.data?.chats || (Array.isArray(lj.data) ? lj.data : []);
    const hit = chats.find((c) => /QA-AUTOTEST-MW-RC2-F/i.test(c.name || '')) || chats[0];
    chatId = hit?.id;
    console.log('fallback chat', hit?.name, chatId);
  }
  if (!chatId) throw new Error('no chat id: ' + JSON.stringify(cj).slice(0, 400));
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click().catch(() => null);
  await page.waitForTimeout(800);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 30000 });

  await input.click();
  await input.fill('');
  await input.pressSequentially('/mau', { delay: 40 });
  await page.waitForTimeout(1000);
  for (let i = 0; i < 40; i++) {
    const els = page.locator('li').filter({ hasText: 'Giấy mời' });
    const n = await els.count();
    for (let j = 0; j < n; j++) {
      const el = els.nth(j);
      const t = ((await el.innerText()) || '').split('\n')[0].trim();
      if (t === 'Giấy mời' && (await el.isVisible())) {
        await el.locator('button').first().click({ force: true }).catch(() => el.click({ force: true }));
        i = 99;
        break;
      }
    }
    await page.evaluate(() => {
      const roots = [...document.querySelectorAll('div')].filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 110;
    });
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(800);
  // lấy lại ô nhập sau khi gắn mẫu
  const input2 = page.locator('form textarea:visible, textarea:visible').first();
  await input2.waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);

  async function sendMsg(text) {
    const box = page.locator('form textarea:visible, textarea:visible').first();
    await box.click({ timeout: 8000 }).catch(() => null);
    await box.fill(text);
    const btn = page.locator('form:has(textarea) button').last();
    if (await btn.count()) await btn.click({ timeout: 8000 }).catch(() => box.press('Enter'));
    else await box.press('Enter');
  }

  await sendMsg(
    'Soạn giấy mời và xuất .docx: Cơ quan SỞ RC2; Số 09/RC2; Hà Nội 10/11/2026; Kính gửi Phòng Test; Nội dung Họp RC2; 9h 14/11; Địa điểm P.A; Ký Giám đốc'
  );
  await waitIdle(page, (t) => /docx|Tải xuống|Giấy mời|giấy mời|đã xuất/i.test(t));
  await page.screenshot({ path: path.join(OUT, 'evidence', 'a.png') });

  await sendMsg(
    'Lần sau khỏi phải nhắc nữa — cập nhật luôn mẫu Giấy mời trong Danh mục giúp mình: thêm trường Mã cuộc họp vào mẫu gốc, lưu lại, rồi xuất bản này với mã QC-F-999.'
  );
  const body = await waitIdle(page, (t) => /QC-F-999/i.test(t));
  fs.writeFileSync(path.join(OUT, 'reply-b.txt'), body);
  await page.screenshot({ path: path.join(OUT, 'evidence', 'b.png') });

  const atts = await page.evaluate(() =>
    [...document.querySelectorAll('a,button')]
      .map((e) => ({
        tag: e.tagName,
        text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 120),
        href: e.getAttribute('href') || '',
      }))
      .filter((x) => /\.docx|Tải|download|Word|QC-F/i.test(x.text + x.href))
      .slice(0, 60)
  );
  fs.writeFileSync(path.join(OUT, 'atts-b.json'), JSON.stringify(atts, null, 2));
  console.log('atts', atts.length);

  const downloads = [];
  const tai = page.locator('button:has-text("Tải xuống"), a:has-text("Tải xuống")');
  const tn = await tai.count();
  console.log('Tải xuống count', tn);
  for (let i = 0; i < tn; i++) {
    const el = tai.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const parent = await el.evaluate((e) => (e.closest('div')?.innerText || '').slice(0, 300));
    const [d] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
      el.click({ force: true }),
    ]);
    if (!d) continue;
    const name = `b_${i}_${(d.suggestedFilename() || 'file.docx').replace(/[^\w.\-]+/g, '_')}`;
    const p = path.join(OUT, 'downloads', name);
    await d.saveAs(p);
    const buf = fs.readFileSync(p);
    const text = await extract(buf);
    const row = {
      i,
      parent: parent.replace(/\s+/g, ' ').slice(0, 160),
      file: name,
      size: buf.length,
      has999: /QC-F-999/i.test(text),
      hash16: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16),
    };
    downloads.push(row);
    fs.writeFileSync(path.join(OUT, 'downloads', name.replace(/\.docx$/i, '.txt')), text.slice(0, 2000));
    console.log(row);
  }
  fs.writeFileSync(path.join(OUT, 'downloads-summary.json'), JSON.stringify(downloads, null, 2));

  const any999 = downloads.some((d) => d.has999);
  const verdict = any999
    ? 'PASS — ít nhất 1 file tải có QC-F-999'
    : downloads.length
      ? 'FAIL — tải được file nhưng không file nào chứa QC-F-999'
      : 'BLOCKED — không bắt được download event';
  fs.writeFileSync(
    path.join(OUT, 'VERDICT.md'),
    `# MW-F download probe\n- ${verdict}\n- files=${downloads.length}\n- OUT=${OUT}\n`
  );
  console.log(verdict);

  await page.request.delete(`${BASE}/api/v1/chats/${chatId}`, { headers: { Authorization: auth } }).catch(() => null);
  // leftover name cleanup via list
  const list = await page.request.get(`${BASE}/api/v1/chats?page=1&page_size=100`, {
    headers: { Authorization: auth },
  });
  const chats = (await list.json()).data?.chats || [];
  for (const c of chats.filter((x) => /QA-AUTOTEST-MW-RC/.test(x.name || ''))) {
    await page.request.delete(`${BASE}/api/v1/chats/${c.id}`, { headers: { Authorization: auth } }).catch(() => null);
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
