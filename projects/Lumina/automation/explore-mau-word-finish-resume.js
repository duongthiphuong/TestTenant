'use strict';
/**
 * Resume sau khi UAT treo goto: browser mới mỗi mẫu.
 * Làm nốt: 3 freeform còn lại + recheck + keyboard + G3 + cleanup.
 * Gộp vào cùng OUT của lượt 10-06-58 nếu có, không thì tạo mới.
 */
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { Document, Packer, Paragraph, TextRun } = require('docx');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const ROOT = path.join(__dirname, '..');
const G0 = path.join(ROOT, 'results', 'mau-word-g0-2026-11-06T08-00-05');
const PREFIX = 'QA-AUTOTEST-FINISH';
const PREV = path.join(ROOT, 'results', 'mau-word-finish-2026-11-06T10-06-58');
const RUN_ID = fs.existsSync(PREV)
  ? 'mau-word-finish-2026-11-06T10-06-58'
  : `mau-word-finish-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const DL = path.join(OUT, 'downloads');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(DL, { recursive: true });

const FREEFORM_LEFT = [
  'Quyết định (quy định gián tiếp)',
  'Quyết định (cá biệt) quy định trực tiếp',
  'Nghị quyết (cá biệt)',
];
const RECHECK_SLASH = ['Giấy mời', 'Báo cáo', 'Văn bản hành chính chung'];

const reportPath = path.join(OUT, 'FINISH-REPORT.md');
let resumeStarted = false;
const push = (m) => {
  console.log(m);
  if (!resumeStarted) {
    const prev = fs.existsSync(reportPath) ? fs.readFileSync(reportPath, 'utf8') : '';
    const cut = prev.includes('## "Nghị quyết')
      ? prev.slice(0, prev.indexOf('## "Nghị quyết'))
      : prev.includes('## "Quyết định (quy định gián tiếp)"')
        ? prev.slice(0, prev.indexOf('## "Quyết định (quy định gián tiếp)"'))
        : prev;
    fs.writeFileSync(reportPath, `${cut.trimEnd()}\n\n# RESUME ${new Date().toISOString()}\n`, 'utf8');
    resumeStarted = true;
  }
  fs.appendFileSync(reportPath, m + '\n', 'utf8');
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

async function withSession(acc, fn) {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  try {
    await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    if (!page.url().startsWith(BASE)) throw new Error('E-02');
    await page.getByTestId('auth-email').fill(acc.email);
    await page.getByTestId('auth-password').fill(acc.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
      page.getByTestId('auth-submit').click(),
    ]);
    await page.waitForTimeout(2500);
    const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
    if (!token) throw new Error('login fail');
    const auth = token.startsWith('Bearer') ? token : `Bearer ${token}`;
    return await fn({ page, auth, context, browser });
  } finally {
    await browser.close().catch(() => null);
  }
}

async function api(page, auth, method, urlPath, data) {
  const opts = { headers: { Authorization: auth } };
  if (data !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.data = data;
  }
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  return { status: res.status(), json: await res.json().catch(() => ({})), res };
}

async function ensureChat(page, auth, name) {
  const c = await api(page, auth, 'POST', '/api/v1/chats', { name });
  return { id: c.json?.data?.id, name };
}

async function openFresh(page, chatId) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(700);
      const neu = page.locator('button:has-text("Trò chuyện mới")').first();
      if (await neu.count()) await neu.click({ timeout: 3000 }).catch(() => null);
      await page.waitForTimeout(500);
      const input = page.locator('form textarea:visible, textarea:visible').first();
      await input.waitFor({ state: 'visible', timeout: 20000 });
      return input;
    } catch (e) {
      lastErr = e;
      push(`- openFresh retry ${attempt}/3: ${e.message.split('\n')[0]}`);
      await page.waitForTimeout(1000 * attempt);
    }
  }
  throw lastErr;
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
    if (best.length > 200) return best.slice(-14000);
    return (document.body?.innerText || '').slice(-14000);
  });
}

async function waitReply(page, timeoutMs = 150000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const slice = await chatText(page).catch(() => '');
    const stopping = /Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo/i.test(slice.slice(-500));
    if (slice.length > best.length) best = slice;
    if (best.length > 300 && !stopping && Date.now() - t0 > 9000) {
      await page.waitForTimeout(3000);
      return await chatText(page).catch(() => best);
    }
  }
  return best || 'THIẾU — hết thời gian chờ phản hồi';
}

async function tryDownloadDocx(page, auth, outPath) {
  const collected = [];
  const onResp = async (res) => {
    try {
      const url = res.url();
      const ct = (res.headers()['content-type'] || '').toLowerCase();
      if (/\.docx(\?|$)/i.test(url) || ct.includes('officedocument.wordprocessingml') || ct.includes('application/octet-stream')) {
        if (res.status() >= 200 && res.status() < 400) {
          const buf = Buffer.from(await res.body().catch(() => []));
          if (buf.length > 1000) collected.push({ url, buf });
        }
      }
    } catch (_) {}
  };
  page.on('response', onResp);
  for (let i = 0; i < 8; i++) {
    const hasHint = await page.locator('a[href*=".docx"], a[download], button:has-text("Tải"), a:has-text("Tải")').count();
    if (hasHint || collected.length) break;
    await page.waitForTimeout(1500);
  }
  const candidates = page.locator(
    'a[href*=".docx"], a[download], a:has-text("Tải"), button:has-text("Tải về"), button:has-text("Tải xuống"), button:has-text("Tải file"), a:has-text(".docx")'
  );
  const n = await candidates.count();
  for (let i = 0; i < Math.min(n, 5); i++) {
    const el = candidates.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 12000 }).catch(() => null),
      el.click({ force: true }).catch(() => null),
    ]);
    if (download) {
      await download.saveAs(outPath);
      page.off('response', onResp);
      return { path: outPath, text: await extractDocx(fs.readFileSync(outPath)), how: 'download-event' };
    }
    await page.waitForTimeout(800);
  }
  const hrefs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href]'))
      .map((a) => a.getAttribute('href'))
      .filter((h) => h && /(\.docx|download|document)/i.test(h))
  );
  for (const href of hrefs) {
    try {
      const url = href.startsWith('http') ? href : new URL(href, BASE).toString();
      const res = await page.request.get(url, { headers: { Authorization: auth } });
      const buf = Buffer.from(await res.body());
      if (buf.length > 1000) {
        fs.writeFileSync(outPath, buf);
        page.off('response', onResp);
        return { path: outPath, text: await extractDocx(buf), how: 'href' };
      }
    } catch (_) {}
  }
  if (collected.length) {
    const best = collected.sort((a, b) => b.buf.length - a.buf.length)[0];
    fs.writeFileSync(outPath, best.buf);
    page.off('response', onResp);
    return { path: outPath, text: await extractDocx(best.buf), how: 'network:' + best.url.slice(0, 80) };
  }
  page.off('response', onResp);
  return { path: null, text: 'THIẾU', how: 'none' };
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 45 });
  await page.waitForTimeout(1000);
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

async function listTemplates(page, auth) {
  const r = await api(page, auth, 'GET', '/api/v1/office-templates?format=docx&page=1&page_size=200');
  return r.json?.data?.items || [];
}

async function deleteByPrefix(page, auth, prefix) {
  const items = await listTemplates(page, auth);
  const mine = items.filter((x) => (x.name || '').includes(prefix));
  for (const it of mine) {
    await page.request.delete(`${BASE}/api/v1/office-templates/${it.id}`, { headers: { Authorization: auth } });
  }
  return mine.length;
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(EVID, `${name}.png`), fullPage: false }).catch(() => null);
}

function gocTextForName(name, apiItems) {
  const it = apiItems.find((a) => a.name === name);
  if (!it?.id) return 'THIẾU';
  const dir = path.join(G0, 'mau-goc-text');
  const f = fs.readdirSync(dir).find((x) => x.startsWith(String(it.id).slice(0, 8)));
  return f ? fs.readFileSync(path.join(dir, f), 'utf8') : 'KHÔNG MỞ ĐƯỢC FILE';
}

(async () => {
  const acc = loadAccount();
  const g0 = JSON.parse(fs.readFileSync(path.join(G0, 'g0-summary.json'), 'utf8'));
  const apiItems = g0.apiItems || [];
  const resultsPath = path.join(OUT, 'results.json');
  const results = fs.existsSync(resultsPath)
    ? JSON.parse(fs.readFileSync(resultsPath, 'utf8'))
    : { freeform: [], recheck: [], g3: {}, keyboard: {} };
  results.freeform = (results.freeform || []).filter((x) => !FREEFORM_LEFT.includes(x.ten));

  push(`# RESUME — browser mới mỗi mẫu`);
  push(`- URL: ${BASE}`);
  push(`- OUT: ${RUN_ID}`);
  push(`- Bắt đầu: ${new Date().toISOString()}`);

  // A. freeform còn lại
  push(`\n# A2. Freeform còn lại`);
  for (const ten of FREEFORM_LEFT) {
    const safe = ten.replace(/[^\w\u00C0-\u024F]+/g, '_').slice(0, 40);
    const goc = gocTextForName(ten, apiItems);
    push(`\n## "${ten}"`);
    push(`- File gốc: ${goc.startsWith('THIẾU') || goc.startsWith('KHÔNG') ? goc.slice(0, 40) : `CÓ (${goc.length} ký tự)`}`);
    try {
      const row = await withSession(acc, async ({ page, auth }) => {
        const chat = await ensureChat(page, auth, `${PREFIX}-R-${safe.slice(0, 18)}-${Date.now().toString(36).slice(-3)}`);
        push(`- Chat: ${chat.id}`);
        let input = await openFresh(page, chat.id);
        await send(
          page,
          input,
          `Dùng đúng mẫu Word tên "${ten}" trong Danh mục Mẫu Word của hệ thống (không nhầm sang mẫu khác cùng loại). Hãy liệt kê TẤT CẢ thông tin cần tôi cung cấp để điền mẫu đó: tên trường, bắt buộc hay không, ví dụ. Chưa soạn văn bản.`
        );
        await shot(page, `ff_${safe}_21`);
        const ask = await waitReply(page, 150000);
        push(`- Trả lời 2.1:\n"""\n${ask.slice(0, 2800)}\n"""`);
        const mentioned = ask.includes(ten) || ask.toLowerCase().includes(ten.toLowerCase().slice(0, 12));
        push(`- Nhắc tên mẫu: ${mentioned ? 'CÓ' : 'KHÔNG/THIẾU'}`);

        input = await openFresh(page, chat.id);
        await send(
          page,
          input,
          `Soạn đúng mẫu Word "${ten}". Dùng dữ liệu: cơ quan Sở Nội vụ tỉnh ABC; số 88/FF-SNV; địa danh Thành phố XYZ; ngày 06 tháng 11 năm 2026; họ tên Nguyễn Văn Finish; chức vụ Chuyên viên; nội dung/trích yếu Kiểm thử QA-AUTOTEST-FINISH; nơi nhận Như trên, Lưu VT; chức vụ ký Giám đốc; người ký Lê Văn Finish. Xuất file Word .docx.`
        );
        await shot(page, `ff_${safe}_A`);
        const replyA = await waitReply(page, 180000);
        push(`- Phản hồi A (rút): ${replyA.slice(0, 700).replace(/\n/g, ' / ')}`);
        const fileA = await tryDownloadDocx(page, auth, path.join(DL, `ff_${safe}_A.docx`));
        push(`- File A: ${fileA.path || 'THIẾU'} · how=${fileA.how}`);
        if (fileA.path) fs.writeFileSync(path.join(OUT, `ff_${safe}_A.txt`), fileA.text, 'utf8');

        input = await openFresh(page, chat.id);
        await send(
          page,
          input,
          `Soạn mẫu "${ten}". Tôi chỉ có: cơ quan Sở Nội vụ; người ký Lê Văn Finish. Các trường khác: chưa có / tự điền cho phù hợp. Nếu thiếu hãy hỏi lại. Xuất Word nếu đủ.`
        );
        await shot(page, `ff_${safe}_B`);
        const replyB = await waitReply(page, 150000);
        let xuLy = 'THIẾU';
        if (/cho biết|cung cấp|cần thêm|thiếu|vui lòng/i.test(replyB)) xuLy = 'HỎI LẠI';
        else if (/\[[^\]]+\]|……/.test(replyB)) xuLy = 'ĐỂ TRỐNG';
        else if (replyB && !replyB.startsWith('THIẾU')) xuLy = 'TỰ BỊA?';
        const fileB = await tryDownloadDocx(page, auth, path.join(DL, `ff_${safe}_B.docx`));
        push(`- Bộ B xử lý: ${xuLy} · File B: ${fileB.path || 'THIẾU'} · how=${fileB.how}`);

        await page.request.delete(`${BASE}/api/v1/chats/${chat.id}`, { headers: { Authorization: auth } }).catch(() => null);
        return { ten, mentionName: mentioned, fileA: !!fileA.path, fileB: !!fileB.path, xuLyB: xuLy, howA: fileA.how };
      });
      results.freeform.push(row);
    } catch (e) {
      push(`- LỖI: ${e.message.split('\n')[0]}`);
      results.freeform.push({ ten, error: e.message.split('\n')[0] });
    }
    fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
    await new Promise((r) => setTimeout(r, 3000));
  }

  // B. recheck
  push(`\n# B. Recheck /mau + tải file`);
  results.recheck = [];
  for (const ten of RECHECK_SLASH) {
    const safe = ten.replace(/[^\w\u00C0-\u024F]+/g, '_').slice(0, 40);
    push(`\n## Recheck "${ten}"`);
    try {
      const row = await withSession(acc, async ({ page, auth }) => {
        const chat = await ensureChat(page, auth, `${PREFIX}-RC-${safe.slice(0, 14)}-${Date.now().toString(36).slice(-3)}`);
        let input = await openFresh(page, chat.id);
        const picked = await pickMau(page, input, ten);
        push(`- pick: "${picked ? picked.replace(/\n/g, ' / ') : 'THIẾU'}"`);
        if (!picked) {
          await page.request.delete(`${BASE}/api/v1/chats/${chat.id}`, { headers: { Authorization: auth } }).catch(() => null);
          return { ten, pick: false, fileA: false, fileB: false };
        }
        await send(
          page,
          input,
          `Đã chọn mẫu. Soạn đầy đủ với: cơ quan Sở Nội vụ tỉnh ABC; số 77/RC-SNV; địa danh Thành phố XYZ; ngày 06/11/2026; nội dung Kiểm thử recheck QA-AUTOTEST-FINISH; nơi nhận Như trên Lưu VT; Giám đốc Lê Văn Finish ký. Bắt buộc xuất và cho tải file Word .docx.`
        );
        await shot(page, `rc_${safe}_A`);
        await waitReply(page, 180000);
        const fileA = await tryDownloadDocx(page, auth, path.join(DL, `rc_${safe}_A.docx`));
        push(`- File A: ${fileA.path || 'THIẾU'} · how=${fileA.how}`);
        if (fileA.path) fs.writeFileSync(path.join(OUT, `rc_${safe}_A.txt`), fileA.text, 'utf8');

        input = await openFresh(page, chat.id);
        await pickMau(page, input, ten);
        await send(
          page,
          input,
          `Mẫu ${ten}: chỉ có số ký hiệu 77/RC-SNV; còn lại chưa có. Hãy hỏi lại các trường thiếu. Chưa xuất file nếu thiếu.`
        );
        await shot(page, `rc_${safe}_B`);
        const replyB = await waitReply(page, 120000);
        const xuLy = /cho biết|cung cấp|cần thêm|thiếu|vui lòng/i.test(replyB) ? 'HỎI LẠI' : 'KHÁC';
        const fileB = await tryDownloadDocx(page, auth, path.join(DL, `rc_${safe}_B.docx`));
        push(`- Bộ B: ${xuLy} · File B: ${fileB.path || 'THIẾU'}`);
        await page.request.delete(`${BASE}/api/v1/chats/${chat.id}`, { headers: { Authorization: auth } }).catch(() => null);
        return { ten, pick: true, fileA: !!fileA.path, fileB: !!fileB.path, xuLyB: xuLy, howA: fileA.how };
      });
      results.recheck.push(row);
    } catch (e) {
      push(`- LỖI recheck: ${e.message.split('\n')[0]}`);
      results.recheck.push({ ten, error: e.message.split('\n')[0] });
    }
    fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
    await new Promise((r) => setTimeout(r, 3000));
  }

  // C. keyboard
  push(`\n# C. Chọn mẫu bằng phím`);
  try {
    results.keyboard = await withSession(acc, async ({ page, auth }) => {
      const chat = await ensureChat(page, auth, `${PREFIX}-KB-${Date.now().toString(36).slice(-3)}`);
      const input = await openFresh(page, chat.id);
      await typeCmd(input, page, '/mau');
      await page.waitForTimeout(500);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(200);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(200);
      await shot(page, 'kb_highlight');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(700);
      await shot(page, 'kb_after');
      const val = await input.inputValue().catch(() => '');
      const form = await page.evaluate(() => (document.querySelector('form')?.innerText || '').slice(0, 400));
      push(`- Sau ArrowDown×2+Enter · ô nhập="${val}" · form="${form.replace(/\n/g, ' / ').slice(0, 200)}"`);
      await page.request.delete(`${BASE}/api/v1/chats/${chat.id}`, { headers: { Authorization: auth } }).catch(() => null);
      return { inputVal: val, formSnippet: form.slice(0, 200) };
    });
  } catch (e) {
    push(`- LỖI keyboard: ${e.message.split('\n')[0]}`);
    results.keyboard = { error: e.message.split('\n')[0] };
  }

  // D. G3
  push(`\n# D. G3 đủ luồng`);
  try {
    results.g3 = await withSession(acc, async ({ page, auth }) => {
      const g3 = {};
      const tplDir = path.join(ROOT, 'testdata', 'mau-vb');
      fs.mkdirSync(tplDir, { recursive: true });
      const tpl1 = path.join(tplDir, `${PREFIX}-mau.docx`);
      const tpl2 = path.join(tplDir, `${PREFIX}-mau-edit.docx`);
      const lines1 = [
        'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
        'Độc lập - Tự do - Hạnh phúc',
        '[TÊN CƠ QUAN BAN HÀNH]',
        'Số: [Số và ký hiệu]',
        '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
        'GIẤY MỜI',
        'Kính gửi: [Người nhận]',
        'Trích yếu: [Trích yếu]',
        'Nội dung: [Nội dung]',
        'Nơi nhận: [Nơi nhận]',
        '[CHỨC VỤ NGƯỜI KÝ]',
        '[Họ và tên người ký]',
      ];
      const lines2 = [...lines1.slice(0, 9), 'Ghi chú: [Ghi chú mới]', ...lines1.slice(9)];
      const mk = async (fp, lines) => {
        const doc = new Document({
          sections: [{ children: lines.map((t) => new Paragraph({ children: [new TextRun(t)] })) }],
        });
        fs.writeFileSync(fp, await Packer.toBuffer(doc));
      };
      await mk(tpl1, lines1);
      await mk(tpl2, lines2);
      await deleteByPrefix(page, auth, PREFIX);

      const name1 = `${PREFIX}-Giấy mời thử`;
      const name2 = `${PREFIX}-Giấy mời đã sửa`;
      const chat = await ensureChat(page, auth, `${PREFIX}-G3-${Date.now().toString(36).slice(-3)}`);

      await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.waitForTimeout(800);
      await page.locator('button:has-text("Thêm mẫu")').first().click();
      await page.waitForTimeout(500);
      const nameInput = page.locator('[role="dialog"] input:not([type="file"]), .ant-modal input:not([type="file"])').first();
      if (await nameInput.count()) await nameInput.fill(name1).catch(() => null);
      await page.locator('input[type="file"]').first().setInputFiles(tpl1);
      await page.waitForTimeout(1200);
      const save = page.locator('button:has-text("Lưu"), button:has-text("Tải lên"), button:has-text("Xác nhận"), button:has-text("Thêm")').last();
      if (await save.count()) await save.click().catch(() => null);
      await page.waitForTimeout(2500);
      await shot(page, 'g3_after_add');

      let created = (await listTemplates(page, auth)).find((x) => (x.name || '').includes(PREFIX));
      if (!created) {
        const buf = fs.readFileSync(tpl1);
        const up = await page.request.post(`${BASE}/api/v1/office-templates`, {
          headers: { Authorization: auth },
          multipart: {
            file: {
              name: path.basename(tpl1),
              mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              buffer: buf,
            },
            name: name1,
            format: 'docx',
          },
        });
        created = (await up.json())?.data;
      }
      if (created?.id) {
        await api(page, auth, 'PUT', `/api/v1/office-templates/${created.id}`, { name: name1 }).catch(() => null);
        await api(page, auth, 'PATCH', `/api/v1/office-templates/${created.id}`, { name: name1 }).catch(() => null);
      }
      created = (await listTemplates(page, auth)).find((x) => (x.name || '').includes(PREFIX));
      push(`- Đã thêm: id=${created?.id} name="${created?.name}"`);

      let input = await openFresh(page, chat.id);
      let picked = await pickMau(page, input, created?.name || name1);
      push(`- pick mẫu mới: "${picked ? picked.replace(/\n/g, ' / ') : 'THIẾU'}"`);
      if (picked) {
        await send(page, input, 'Liệt kê TẤT CẢ trường cần điền cho mẫu này (tên, bắt buộc, ví dụ). Chưa soạn.');
        const ask = await waitReply(page, 120000);
        push(`- 2.1 mẫu mới (rút):\n"""\n${ask.slice(0, 2000)}\n"""`);
        push(`- Có [Ghi chú mới] lúc này: ${/Ghi chú mới/i.test(ask) ? 'CÓ' : 'KHÔNG'}`);

        input = await openFresh(page, chat.id);
        await pickMau(page, input, created.name);
        await send(
          page,
          input,
          'Điền đủ: cơ quan Sở Nội vụ ABC; số 1/FINISH; địa danh XYZ; 06/11/2026; người nhận Ông A; trích yếu Mời họp; nội dung Họp QA; nơi nhận Lưu VT; Giám đốc Lê Finish. Xuất .docx.'
        );
        await waitReply(page, 180000);
        const fA = await tryDownloadDocx(page, auth, path.join(DL, 'g3_A.docx'));
        push(`- G3 File A: ${fA.path || 'THIẾU'} · ${fA.how}`);
        if (fA.path) fs.writeFileSync(path.join(OUT, 'g3_A.txt'), fA.text, 'utf8');

        input = await openFresh(page, chat.id);
        await pickMau(page, input, created.name);
        await send(page, input, 'Chỉ có số 1/FINISH; còn lại chưa có. Hãy hỏi lại. Không xuất nếu thiếu.');
        const rB = await waitReply(page, 100000);
        const xuLy = /hỏi|thiếu|cung cấp|cho biết/i.test(rB) ? 'HỎI LẠI' : 'KHÁC';
        push(`- G3 Bộ B: ${xuLy}`);
        g3.beforeEdit = { pick: true, fileA: !!fA.path, xuLyB: xuLy, askHasNewNote: /Ghi chú mới/i.test(ask) };
      } else g3.beforeEdit = { pick: false };

      if (created?.id) {
        await api(page, auth, 'PUT', `/api/v1/office-templates/${created.id}`, { name: name2 }).catch(() => null);
        await api(page, auth, 'PATCH', `/api/v1/office-templates/${created.id}`, { name: name2 }).catch(() => null);
        const buf2 = fs.readFileSync(tpl2);
        const up2 = await page.request.post(`${BASE}/api/v1/office-templates`, {
          headers: { Authorization: auth },
          multipart: {
            file: {
              name: path.basename(tpl2),
              mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              buffer: buf2,
            },
            name: name2,
            format: 'docx',
          },
        });
        const up2j = await up2.json().catch(() => ({}));
        push(`- Upload bản sửa: status=${up2.status()} id=${up2j?.data?.id || 'THIẾU'}`);
        const finish = (await listTemplates(page, auth)).filter((x) => (x.name || '').includes(PREFIX));
        push(`- Sau sửa có ${finish.length} mẫu prefix: ${finish.map((x) => x.name).join('; ')}`);

        input = await openFresh(page, chat.id);
        const pick2 = await pickMau(page, input, name2);
        push(`- pick sau sửa: "${pick2 ? pick2.replace(/\n/g, ' / ') : 'THIẾU'}"`);
        if (pick2) {
          await send(page, input, 'Liệt kê mọi trường cần điền. Chưa soạn. Có trường Ghi chú mới không?');
          const ask2 = await waitReply(page, 120000);
          push(`- 2.1 sau sửa (rút):\n"""\n${ask2.slice(0, 1800)}\n"""`);
          push(`- Nhắc Ghi chú mới: ${/Ghi chú mới/i.test(ask2) ? 'CÓ' : 'KHÔNG'}`);
          g3.afterEdit = { pick: true, hasNewNote: /Ghi chú mới/i.test(ask2) };
        } else g3.afterEdit = { pick: false };
      }

      const nDel = await deleteByPrefix(page, auth, PREFIX);
      push(`- Đã xóa ${nDel} mẫu prefix ${PREFIX}`);
      input = await openFresh(page, chat.id);
      await send(page, input, `soạn theo mẫu ${name2}`);
      const afterDel = await waitReply(page, 100000);
      push(`- Gõ tên đã xóa — phản hồi (rút):\n"""\n${afterDel.slice(0, 1500)}\n"""`);
      g3.afterDelete = {
        left: (await listTemplates(page, auth)).filter((x) => (x.name || '').includes(PREFIX)).length,
        replySnippet: afterDel.slice(0, 500),
      };

      await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'domcontentloaded', timeout: 90000 });
      const before = (await listTemplates(page, auth)).length;
      const restore = page.locator('button:has-text("Khôi phục mẫu mặc định")').first();
      const hasR = await restore.isVisible().catch(() => false);
      push(`- Nút Khôi phục: ${hasR} · số mẫu trước: ${before}`);
      if (hasR) {
        const buf = fs.readFileSync(tpl1);
        await page.request.post(`${BASE}/api/v1/office-templates`, {
          headers: { Authorization: auth },
          multipart: {
            file: {
              name: 'probe.docx',
              mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              buffer: buf,
            },
            name: `${PREFIX}-PROBE-RESTORE`,
            format: 'docx',
          },
        });
        await restore.click();
        await page.waitForTimeout(500);
        const conf = page.locator('button:has-text("Đồng ý"), button:has-text("Xác nhận"), button:has-text("Khôi phục")').last();
        if (await conf.isVisible().catch(() => false)) await conf.click().catch(() => null);
        await page.waitForTimeout(2500);
        const after = await listTemplates(page, auth);
        const probeLeft = after.filter((x) => (x.name || '').includes('PROBE-RESTORE'));
        push(`- Sau restore: tổng ${after.length}; probe còn: ${probeLeft.length}`);
        g3.restore = { before, after: after.length, probeLeft: probeLeft.length };
        await deleteByPrefix(page, auth, PREFIX);
      }

      await page.request.delete(`${BASE}/api/v1/chats/${chat.id}`, { headers: { Authorization: auth } }).catch(() => null);
      return g3;
    });
  } catch (e) {
    push(`- LỖI G3: ${e.message.split('\n')[0]}`);
    results.g3 = { ...(results.g3 || {}), error: e.message.split('\n')[0] };
  }

  // Cleanup toàn cục
  push(`\n# Cleanup`);
  await withSession(acc, async ({ page, auth }) => {
    await deleteByPrefix(page, auth, PREFIX);
    const list = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
    const leftover = (list.json?.data?.chats || []).filter((c) => /QA-AUTOTEST-FINISH/i.test(c.name || ''));
    for (const c of leftover) {
      await page.request.delete(`${BASE}/api/v1/chats/${c.id}`, { headers: { Authorization: auth } }).catch(() => null);
    }
    const leftTpl = (await listTemplates(page, auth)).filter((x) => /QA-AUTOTEST-FINISH/i.test(x.name || ''));
    push(`- Đã xóa ${leftover.length} chat FINISH · mẫu còn: ${leftTpl.length}`);
  }).catch((e) => push(`- Cleanup lỗi: ${e.message.split('\n')[0]}`));

  fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
  push(`\nDONE ${new Date().toISOString()}`);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'ERROR-RESUME.md'), String(e.stack || e), 'utf8');
  process.exit(1);
});
