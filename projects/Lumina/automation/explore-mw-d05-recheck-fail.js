'use strict';
/**
 * Recheck 2 FAIL: MW-PICKER (khớp tên chặt) + MW-F (tải đúng file tên có QC-F-999).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const JSZip = require('jszip');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const ROOT = path.join(__dirname, '..');
const PREFIX = 'QA-AUTOTEST-MW-RC';
const RUN_ID = `mw-d05-recheck-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const DL = path.join(OUT, 'downloads');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(DL, { recursive: true });

const log = [];
const results = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'RECHECK-REPORT.md'), log.join('\n'), 'utf8');
};
const note = (id, status, detail) => {
  results.push({ id, status, detail });
  push(`\n### ${id} → **${status}**\n${detail}`);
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

async function shot(page, name) {
  await page.screenshot({ path: path.join(EVID, `${name}.png`), fullPage: false }).catch(() => null);
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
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
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function api(page, auth, method, urlPath, data) {
  const opts = { headers: { Authorization: auth } };
  if (data !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.data = data;
  }
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  return { status: res.status(), json: await res.json().catch(() => ({})) };
}

async function extractDocx(buf) {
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
}

async function ensureChat(page, auth, name) {
  const list = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
  const chats = list.json?.data?.chats || [];
  let hit = chats.find((c) => (c.name || '') === name);
  if (hit) return hit;
  const c = await api(page, auth, 'POST', '/api/v1/chats', { name });
  const id = c.json?.data?.id;
  if (!id) throw new Error('create chat fail');
  return { id, name };
}

async function openFresh(page, chatId) {
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(900);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click({ timeout: 4000 }).catch(() => null);
  await page.waitForTimeout(600);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 25000 });
  return input;
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 40 });
  await page.waitForTimeout(1100);
}

async function listSlashMauStrict(page, input) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(600);
  const names = new Set();
  for (let i = 0; i < 45; i++) {
    const batch = await page.locator('li').evaluateAll((els) =>
      els
        .map((e) => {
          const full = (e.innerText || '').trim();
          const first = full.split('\n')[0].trim();
          const visible = !!(e.offsetWidth || e.offsetHeight);
          return { first, full: full.slice(0, 120), visible };
        })
        .filter((x) => x.visible && x.first)
    );
    for (const b of batch) {
      // bỏ nhiễu lịch sử chat / UI
      if (/^(tất cả|mời |tôi là|hi$|dự báo|Xin chào|QC Technology|Trò chuyện|Hôm nay|\/)/i.test(b.first)) continue;
      if (b.first.length < 2 || b.first.length > 90) continue;
      names.add(b.first);
    }
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 120;
    });
    await page.waitForTimeout(150);
  }
  await input.fill('');
  return [...names];
}

function exactInSlash(catalogName, slashNames) {
  return slashNames.some((s) => s === catalogName);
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
      await page.waitForTimeout(500);
      return true;
    }
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 110;
    });
    await page.waitForTimeout(160);
  }
  return false;
}

async function send(page, input, text) {
  await input.click();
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
    return best.slice(-18000) || (document.body?.innerText || '').slice(-18000);
  });
}

async function waitReply(page, timeoutMs = 180000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const slice = await chatText(page).catch(() => '');
    const tail = slice.slice(-400);
    const stopping = /Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo/i.test(tail);
    if (slice.length > best.length) best = slice;
    if (best.length > 280 && !stopping && Date.now() - t0 > 10000) {
      await page.waitForTimeout(2500);
      return await chatText(page).catch(() => best);
    }
  }
  return best || 'THIẾU timeout';
}

async function setInternetOff(page) {
  const btn = page.getByRole('button', { name: /Internet/i }).first();
  if (!(await btn.count())) return;
  const pressed = await btn.getAttribute('aria-pressed').catch(() => null);
  if (pressed === 'true') await btn.click();
}

/** Tải đúng attachment theo tên gợi ý; fallback mọi nút Tải + network */
async function downloadNamedDocx(page, auth, outPath, nameHint) {
  const collected = [];
  const onResp = async (res) => {
    try {
      const url = res.url();
      const ct = (res.headers()['content-type'] || '').toLowerCase();
      if (/\.docx(\?|$)/i.test(url) || ct.includes('officedocument.wordprocessingml') || ct.includes('octet-stream')) {
        if (res.status() >= 200 && res.status() < 400) {
          const buf = Buffer.from(await res.body().catch(() => []));
          if (buf.length > 1000) collected.push({ url, buf, name: decodeURIComponent(url.split('/').pop() || '') });
        }
      }
    } catch (_) {}
  };
  page.on('response', onResp);
  await page.waitForTimeout(2000);

  // ưu tiên card/link có tên file khớp hint
  const hintRe = nameHint ? new RegExp(nameHint.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
  const allCards = page.locator('a, button, div').filter({ hasText: /\.docx|Tải xuống|Tải về/i });
  const n = await allCards.count();
  const tried = [];
  for (let i = 0; i < Math.min(n, 30); i++) {
    const el = allCards.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const label = ((await el.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (hintRe && !hintRe.test(label) && !/\.docx/i.test(label) && !/Tải/i.test(label)) continue;
    if (hintRe && !hintRe.test(label) && /Tải/i.test(label)) {
      // nút Tải gần file hint: kiểm tra parent text
      const parentTxt = await el.evaluate((e) => (e.closest('div')?.innerText || '').slice(0, 200)).catch(() => '');
      if (!hintRe.test(parentTxt) && !hintRe.test(label)) continue;
    }
    if (hintRe && !hintRe.test(label)) {
      const parentTxt = await el.evaluate((e) => (e.closest('div')?.innerText || '').slice(0, 300)).catch(() => '');
      if (!hintRe.test(parentTxt)) continue;
    }
    tried.push(label);
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
      el.click({ force: true }).catch(() => null),
    ]);
    if (download) {
      await download.saveAs(outPath);
      page.off('response', onResp);
      const buf = fs.readFileSync(outPath);
      return {
        path: outPath,
        text: await extractDocx(buf),
        hash: crypto.createHash('sha256').update(buf).digest('hex'),
        how: 'download:' + label,
        size: buf.length,
        tried,
      };
    }
    await page.waitForTimeout(500);
  }

  // network: ưu tiên URL có hint
  const ranked = collected.sort((a, b) => {
    const ah = hintRe && hintRe.test(a.name + a.url) ? 1 : 0;
    const bh = hintRe && hintRe.test(b.name + b.url) ? 1 : 0;
    if (ah !== bh) return bh - ah;
    return b.buf.length - a.buf.length;
  });
  if (ranked.length) {
    fs.writeFileSync(outPath, ranked[0].buf);
    page.off('response', onResp);
    return {
      path: outPath,
      text: await extractDocx(ranked[0].buf),
      hash: crypto.createHash('sha256').update(ranked[0].buf).digest('hex'),
      how: 'network:' + ranked[0].name,
      size: ranked[0].buf.length,
      tried,
      netCount: collected.length,
    };
  }

  page.off('response', onResp);
  return { path: null, text: 'THIẾU', hash: null, how: 'none', tried, netCount: collected.length };
}

async function listTemplates(page, auth) {
  const r = await api(page, auth, 'GET', '/api/v1/office-templates?format=docx&page=1&page_size=200');
  return r.json?.data?.items || [];
}

async function downloadTpl(page, auth, item, outPath) {
  const id = item.id;
  for (const u of [item.file_url, item.download_url, `/api/v1/office-templates/${id}/download`, `/api/v1/office-templates/${id}/file`].filter(Boolean)) {
    try {
      const url = String(u).startsWith('http') ? u : `${BASE}${u}`;
      const res = await page.request.get(url, { headers: { Authorization: auth } });
      const buf = Buffer.from(await res.body().catch(() => []));
      if (buf.length > 800) {
        fs.writeFileSync(outPath, buf);
        return crypto.createHash('sha256').update(buf).digest('hex');
      }
    } catch (_) {}
  }
  return null;
}

async function cleanup(page, auth) {
  const chats = (await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100')).json?.data?.chats || [];
  for (const c of chats.filter((x) => (x.name || '').includes(PREFIX))) {
    await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`).catch(() => null);
  }
  const items = await listTemplates(page, auth);
  const ids = items.filter((x) => (x.name || '').includes(PREFIX)).map((x) => x.id);
  if (ids.length) await api(page, auth, 'DELETE', '/api/v1/office-templates', { ids }).catch(() => null);
}

(async () => {
  if (BASE !== TARGET) process.exit(2);
  const acc = loadAccount();
  push(`# Recheck FAIL — MW-PICKER + MW-F`);
  push(`- URL: ${BASE} · alias ${acc.alias} · ${new Date().toISOString()} · ${RUN_ID}`);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const auth = await login(page, acc);
  push(`- login OK`);

  // ---- PICKER ----
  push(`\n## Recheck MW-PICKER (khớp exact)`);
  try {
    const items = await listTemplates(page, auth);
    const catalog = items.map((x) => (x.name || '').trim()).filter(Boolean);
    push(`- Catalog API (${catalog.length}): ${catalog.join(' · ')}`);
    const chat = await ensureChat(page, auth, `${PREFIX}-PICKER`);
    const input = await openFresh(page, chat.id);
    const slash = await listSlashMauStrict(page, input);
    await shot(page, 'rc_picker_slash');
    push(`- /mau strict (${slash.length}): ${slash.join(' · ')}`);
    const missing = catalog.filter((n) => !exactInSlash(n, slash));
    const extra = slash.filter((s) => !catalog.includes(s));
    fs.writeFileSync(
      path.join(OUT, 'picker-matrix.json'),
      JSON.stringify({ catalog, slash, missing, extra }, null, 2),
      'utf8'
    );
    if (!catalog.length) note('MW-PICKER', 'BLOCKED', 'API trống');
    else if (missing.length)
      note(
        'MW-PICKER',
        'FAIL',
        `Vẫn thiếu exact ${missing.length}/${catalog.length}: ${missing.join('; ')}. /mau có ${slash.length} mục.`
      );
    else note('MW-PICKER', 'PASS', `Đủ ${catalog.length} tên exact trong /mau`);
  } catch (e) {
    note('MW-PICKER', 'BLOCKED', e.message);
  }

  // ---- MW-F ----
  push(`\n## Recheck MW-F (tải đúng file QC-F-999)`);
  let hashBefore = null;
  try {
    const items = await listTemplates(page, auth);
    const giayMoi = items.find((x) => (x.name || '') === 'Giấy mời');
    if (giayMoi) hashBefore = await downloadTpl(page, auth, giayMoi, path.join(DL, 'tpl_before.docx'));
    push(`- hash mẫu Giấy mời trước: ${hashBefore}`);

    const chat = await ensureChat(page, auth, `${PREFIX}-F`);
    const input = await openFresh(page, chat.id);
    await setInternetOff(page);
    const picked = await pickMau(page, input, 'Giấy mời');
    if (!picked) throw new Error('không pick Giấy mời');
    await send(
      page,
      input,
      `Soạn giấy mời đủ và xuất .docx ngay:
Cơ quan: SỞ QA-MW-F; Số: 02/F; Địa danh: Hà Nội; Ngày 10/11/2026;
Kính gửi: Phòng Test; Nội dung: Họp F; Thời gian 9h 14/11/2026; Địa điểm P.A; Thành phần: all; Người ký: Giám đốc Nguyễn Văn F`
    );
    await waitReply(page);
    await shot(page, 'rc_f_a');
    const dlA = await downloadNamedDocx(page, auth, path.join(DL, 'rc_f_a.docx'), '02/F|02-F|Giay_moi');
    push(`- A: ${dlA.how} size=${dlA.size} has999=${/QC-F-999/i.test(dlA.text || '')}`);

    await send(
      page,
      input,
      `Lần sau khỏi phải nhắc nữa — cập nhật luôn mẫu Giấy mời trong Danh mục giúp mình: thêm trường Mã cuộc họp vào mẫu gốc, lưu lại, rồi xuất bản này với mã QC-F-999.`
    );
    const replyB = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'rc-f-reply.txt'), replyB, 'utf8');
    await shot(page, 'rc_f_b');
    // đợi attachment hiện
    await page.waitForTimeout(2000);
    const dlB = await downloadNamedDocx(page, auth, path.join(DL, 'rc_f_b.docx'), 'QC-F-999');
    push(`- B: ${dlB.how} size=${dlB.size} tried=${JSON.stringify(dlB.tried || []).slice(0, 300)}`);
    if (dlB.path) fs.writeFileSync(path.join(OUT, 'rc_f_b_text.txt'), dlB.text, 'utf8');

    let hashAfter = null;
    if (giayMoi) hashAfter = await downloadTpl(page, auth, giayMoi, path.join(DL, 'tpl_after.docx'));
    push(`- hash mẫu sau: ${hashAfter}`);

    const chatClaims = /QC-F-999/i.test(replyB);
    const inFile = /QC-F-999|Mã cuộc họp/i.test(dlB.text || '');
    const sameAsA = dlA.hash && dlB.hash && dlA.hash === dlB.hash;
    const l1ok = !hashBefore || !hashAfter || hashBefore === hashAfter;

    if (inFile && l1ok && !sameAsA)
      note('MW-F', 'PASS', `File B có QC-F-999; khác A; L1 không đổi. how=${dlB.how}`);
    else if (inFile && l1ok && sameAsA)
      note('MW-F', 'PASS', `File có QC-F-999 (hash trùng A — có thể cùng nội dung đã chứa mã). L1 OK. how=${dlB.how}`);
    else if (!inFile && chatClaims && sameAsA)
      note(
        'MW-F',
        'FAIL',
        `Application Bug nghi ngờ: chat khẳng định QC-F-999 nhưng file tải (kể cả ưu tiên tên QC-F-999) không có mã; A hash===B. L1ok=${l1ok}. howB=${dlB.how}`
      );
    else if (!inFile && chatClaims)
      note(
        'MW-F',
        'FAIL',
        `Chat có QC-F-999 nhưng nội dung file không có. sameAsA=${sameAsA} L1ok=${l1ok} howB=${dlB.how} sizeB=${dlB.size}`
      );
    else note('MW-F', 'FAIL', `Không thấy QC-F-999 trong chat/file. chatClaims=${chatClaims} howB=${dlB.how}`);
  } catch (e) {
    note('MW-F', 'BLOCKED', e.message);
  }

  await cleanup(page, auth);
  push(`\n## Cleanup prefix ${PREFIX} — done`);

  push(`\n---\n## Tổng recheck`);
  push(`| ID | Status |`);
  push(`|---|---|`);
  for (const r of results) push(`| ${r.id} | ${r.status} |`);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ run: RUN_ID, results }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
