'use strict';
/**
 * Chạy lần lượt lane Mẫu Word theo decisions D-05.
 * MW-PICKER → MW-A → MW-C → MW-C2 → MW-D → MW-F → MW-G → MW-B → cleanup.
 * Prefix: QA-AUTOTEST-MW-*
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const JSZip = require('jszip');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const ROOT = path.join(__dirname, '..');
const PREFIX = 'QA-AUTOTEST-MW';
const RUN_ID = `mw-d05-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const DL = path.join(OUT, 'downloads');
const FIX = path.join(OUT, 'fixtures');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(DL, { recursive: true });
fs.mkdirSync(FIX, { recursive: true });

const results = [];
const log = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'), 'utf8');
};
const note = (id, status, detail, extra = {}) => {
  results.push({ id, status, detail, ...extra });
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
  if (!page.url().startsWith(BASE)) throw new Error('E-02 URL lệch');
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
  return { status: res.status(), json: await res.json().catch(() => ({})), res };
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
    return 'KHÔNG MỞ ĐƯỢC: ' + e.message;
  }
}

async function tryDownloadDocx(page, auth, outPath) {
  const collected = [];
  const onResp = async (res) => {
    try {
      const url = res.url();
      const ct = (res.headers()['content-type'] || '').toLowerCase();
      if (/\.docx(\?|$)/i.test(url) || ct.includes('officedocument.wordprocessingml') || ct.includes('octet-stream')) {
        if (res.status() >= 200 && res.status() < 400) {
          const buf = Buffer.from(await res.body().catch(() => []));
          if (buf.length > 1000) collected.push({ url, buf });
        }
      }
    } catch (_) {}
  };
  page.on('response', onResp);
  for (let i = 0; i < 10; i++) {
    const hasHint = await page.locator('a[href*=".docx"], a[download], button:has-text("Tải"), a:has-text("Tải")').count();
    if (hasHint || collected.length) break;
    await page.waitForTimeout(1500);
  }
  const candidates = page.locator(
    'a[href*=".docx"], a[download], a:has-text("Tải"), button:has-text("Tải về"), button:has-text("Tải xuống"), button:has-text("Tải file"), a:has-text(".docx")'
  );
  const n = await candidates.count();
  for (let i = 0; i < Math.min(n, 6); i++) {
    const el = candidates.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 12000 }).catch(() => null),
      el.click({ force: true }).catch(() => null),
    ]);
    if (download) {
      await download.saveAs(outPath);
      page.off('response', onResp);
      const buf = fs.readFileSync(outPath);
      return { path: outPath, text: await extractDocx(buf), hash: crypto.createHash('sha256').update(buf).digest('hex'), how: 'download' };
    }
    await page.waitForTimeout(600);
  }
  if (collected.length) {
    const best = collected.sort((a, b) => b.buf.length - a.buf.length)[0];
    fs.writeFileSync(outPath, best.buf);
    page.off('response', onResp);
    return {
      path: outPath,
      text: await extractDocx(best.buf),
      hash: crypto.createHash('sha256').update(best.buf).digest('hex'),
      how: 'network',
    };
  }
  page.off('response', onResp);
  return { path: null, text: 'THIẾU', hash: null, how: 'none' };
}

async function openFresh(page, chatId) {
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(1000);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click({ timeout: 4000 }).catch(() => null);
  await page.waitForTimeout(700);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 25000 });
  return input;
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
    if (best.length > 200) return best.slice(-16000);
    return (document.body?.innerText || '').slice(-16000);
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
  return best || 'THIẾU — timeout';
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 40 });
  await page.waitForTimeout(1100);
}

async function listSlashMau(page, input) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(500);
  const names = new Set();
  for (let i = 0; i < 40; i++) {
    const texts = await page.locator('li').evaluateAll((els) =>
      els.map((e) => (e.innerText || '').trim().split('\n')[0].trim()).filter(Boolean)
    );
    texts.forEach((t) => {
      if (t.length > 1 && t.length < 80 && !/^\/|QC Technology|Trò chuyện|Hôm nay/i.test(t)) names.add(t);
    });
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 120;
    });
    await page.waitForTimeout(160);
  }
  await input.fill('');
  return [...names];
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
  if (!(await btn.count())) return { ok: false, reason: 'không thấy nút Internet' };
  const pressed = await btn.getAttribute('aria-pressed').catch(() => null);
  const cls = (await btn.getAttribute('class').catch(() => '')) || '';
  const looksOn =
    pressed === 'true' || /active|selected|primary|bg-red|text-red|ring/i.test(cls);
  if (wantOn !== looksOn) {
    await btn.click();
    await page.waitForTimeout(500);
  }
  return { ok: true, before: looksOn, afterWant: wantOn };
}

async function ensureChat(page, auth, name, datasetIds) {
  const list = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
  const chats = list.json?.data?.chats || [];
  let hit = chats.find((c) => (c.name || '') === name);
  if (hit) return hit;
  const payloads = [
    datasetIds?.length ? { name, dataset_ids: datasetIds } : { name },
    datasetIds?.length ? { name, datasets: datasetIds } : null,
    { name },
  ].filter(Boolean);
  for (const data of payloads) {
    const c = await api(page, auth, 'POST', '/api/v1/chats', data);
    const id = c.json?.data?.id;
    if (c.status === 200 && id) return { id, name };
  }
  throw new Error('Không tạo được chat ' + name);
}

async function createDatasetWithTxt(page, auth, name, txt, fileName) {
  const create = await api(page, auth, 'POST', '/api/v1/datasets', { name, scope: 'personal' });
  const dsId = create.json?.data?.id;
  if (!dsId) throw new Error('tạo dataset fail: ' + JSON.stringify(create.json).slice(0, 200));
  const fp = path.join(FIX, fileName);
  fs.writeFileSync(fp, txt, 'utf8');
  const up = await page.request.post(`${BASE}/api/v1/datasets/${dsId}/documents`, {
    headers: { Authorization: auth },
    multipart: {
      file: { name: fileName, mimeType: 'text/plain', buffer: fs.readFileSync(fp) },
    },
  });
  const uj = await up.json().catch(() => ({}));
  const docId = Array.isArray(uj?.data) ? uj.data[0]?.id : uj?.data?.id;
  if (!docId) throw new Error('upload doc fail: ' + JSON.stringify(uj).slice(0, 200));
  await api(page, auth, 'POST', '/api/v1/documents/ingest', { doc_ids: [docId], run: 1 });
  const t0 = Date.now();
  let state = 'UNKNOWN';
  while (Date.now() - t0 < 120000) {
    const st = await page.request.get(`${BASE}/api/v1/datasets/${dsId}/documents/status?ids=${docId}`, {
      headers: { Authorization: auth },
    });
    const sj = await st.json().catch(() => ({}));
    const row = Array.isArray(sj?.data) ? sj.data[0] : sj?.data?.[docId] || sj?.data;
    state = String(row?.run || row?.status || '').toUpperCase();
    const prog = Number(row?.progress);
    if (state === 'DONE' || prog >= 1) break;
    if (state === 'FAIL' || state === 'ERROR') break;
    await page.waitForTimeout(3000);
  }
  return { dsId, docId, state };
}

async function listTemplates(page, auth) {
  const r = await api(page, auth, 'GET', '/api/v1/office-templates?format=docx&page=1&page_size=200');
  return r.json?.data?.items || [];
}

async function downloadTemplateFile(page, auth, item, outPath) {
  const id = item.id;
  const urls = [
    item.file_url,
    item.download_url,
    item.url,
    id ? `/api/v1/office-templates/${id}/download` : null,
    id ? `/api/v1/office-templates/${id}/file` : null,
  ].filter(Boolean);
  for (const u of urls) {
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
  // templates
  const items = await listTemplates(page, auth);
  const delIds = items.filter((x) => (x.name || '').includes(PREFIX)).map((x) => x.id).filter(Boolean);
  if (delIds.length) {
    await api(page, auth, 'DELETE', '/api/v1/office-templates', { ids: delIds }).catch(() => null);
  }
  // chats
  const chats = (await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100')).json?.data?.chats || [];
  for (const c of chats.filter((x) => (x.name || '').includes(PREFIX))) {
    await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`).catch(() => null);
  }
  // datasets
  const dsRes = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
  const datasets = Array.isArray(dsRes.json?.data) ? dsRes.json.data : dsRes.json?.data?.datasets || [];
  const qaDs = datasets.filter((d) => (d.name || '').includes(PREFIX)).map((d) => d.id);
  if (qaDs.length) await api(page, auth, 'DELETE', '/api/v1/datasets', { ids: qaDs }).catch(() => null);
  // verify
  const leftT = (await listTemplates(page, auth)).filter((x) => (x.name || '').includes(PREFIX));
  const leftC = ((await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100')).json?.data?.chats || []).filter((x) =>
    (x.name || '').includes(PREFIX)
  );
  const ds2 = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
  const leftD = (Array.isArray(ds2.json?.data) ? ds2.json.data : ds2.json?.data?.datasets || []).filter((d) =>
    (d.name || '').includes(PREFIX)
  );
  return { leftT: leftT.length, leftC: leftC.length, leftD: leftD.length };
}

function hasCitation(text) {
  return /\[\d+\]/.test(text || '');
}
function asksConfirmOrQuestion(text) {
  return /xác nhận|bạn xác nhận|có đúng không|thiếu|cần bạn|vui lòng cung cấp|cho mình hỏi|bạn vui lòng|còn thiếu|\?\s*$/im.test(
    text || ''
  );
}

(async () => {
  if (BASE !== TARGET) {
    console.error('E-02 BASE != TARGET');
    process.exit(2);
  }
  const acc = loadAccount();
  push(`# Báo cáo lane Mẫu Word — D-05`);
  push(`- URL: ${BASE}`);
  push(`- alias: ${acc.alias}`);
  push(`- time: ${new Date().toISOString()}`);
  push(`- run: ${RUN_ID}`);
  push(`- rule: decisions.md D-05`);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const auth = await login(page, acc);
  push(`- login OK`);

  const created = { chats: [], datasets: [] };

  // ========== MW-PICKER ==========
  push(`\n## MW-PICKER — /mau đủ mẫu Danh mục`);
  let catalogNames = [];
  try {
    await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1500);
    await shot(page, '00_catalog');
    const items = await listTemplates(page, auth);
    catalogNames = items.map((x) => (x.name || '').trim()).filter(Boolean);
    push(`- API templates: ${catalogNames.length} · ${catalogNames.join(' · ')}`);

    const chatPick = await ensureChat(page, auth, `${PREFIX}-PICKER`);
    created.chats.push(chatPick.id);
    const inputP = await openFresh(page, chatPick.id);
    const slashNames = await listSlashMau(page, inputP);
    await shot(page, '01_slash_mau');
    push(`- /mau names (~): ${slashNames.length} · ${slashNames.join(' · ')}`);
    const missing = catalogNames.filter((n) => !slashNames.some((s) => s === n || s.includes(n) || n.includes(s)));
    if (!catalogNames.length) {
      note('MW-PICKER', 'BLOCKED', 'API không trả danh sách mẫu');
    } else if (missing.length) {
      note(
        'MW-PICKER',
        'FAIL',
        `D-05: thiếu trong /mau (${missing.length}/${catalogNames.length}): ${missing.join('; ')}`,
        { missing, slashCount: slashNames.length, catalogCount: catalogNames.length }
      );
    } else {
      note('MW-PICKER', 'PASS', `Đủ ${catalogNames.length} mẫu catalog có trong /mau`, {
        slashCount: slashNames.length,
      });
    }
  } catch (e) {
    note('MW-PICKER', 'BLOCKED', e.message);
  }

  // baseline hash một mẫu hệ thống (Giấy mời nếu có)
  let baselineTpl = null;
  let baselineHash = null;
  try {
    const items = await listTemplates(page, auth);
    baselineTpl = items.find((x) => /Giấy mời/i.test(x.name || '')) || items.find((x) => /Hệ thống|system/i.test(String(x.source || x.origin || ''))) || items[0];
    if (baselineTpl) {
      baselineHash = await downloadTemplateFile(page, auth, baselineTpl, path.join(DL, 'baseline_tpl.docx'));
      push(`- Baseline mẫu «${baselineTpl.name}» hash=${baselineHash || 'THIẾU_FILE'}`);
    }
  } catch (e) {
    push(`- Baseline hash lỗi: ${e.message}`);
  }

  // ========== MW-A ==========
  push(`\n## MW-A — Internet OFF, không kho, điền đủ`);
  try {
    const chatA = await ensureChat(page, auth, `${PREFIX}-A`);
    created.chats.push(chatA.id);
    const input = await openFresh(page, chatA.id);
    const inet = await setInternet(page, false);
    push(`- Internet OFF: ${JSON.stringify(inet)}`);
    const picked = await pickMau(page, input, 'Giấy mời');
    push(`- pick Giấy mời: ${picked ? 'OK' : 'FAIL'}`);
    await shot(page, '10_mw_a_picked');
    if (!picked) {
      note('MW-A', 'BLOCKED', 'Không chọn được Giấy mời qua /mau');
    } else {
      await send(
        page,
        input,
        `Soạn giúp mình giấy mời họp rồi xuất file Word giúp nhé.
Cơ quan: Sở Nội vụ tỉnh (QA-AUTOTEST), số 01/GM-QA, Hà Nội, ngày 10/11/2026.
Kính gửi Phòng CNTT, nội dung mời họp review Mẫu Word D-05, 14h ngày 11/11/2026 tại Phòng họp A.
Thành phần: Trưởng phòng và chuyên viên. Người ký: Giám đốc Nguyễn Văn A.`
      );
      const reply = await waitReply(page);
      fs.writeFileSync(path.join(OUT, 'mw-a-reply.txt'), reply, 'utf8');
      await shot(page, '11_mw_a_reply');
      const dl = await tryDownloadDocx(page, auth, path.join(DL, 'mw_a.docx'));
      push(`- download: ${dl.how} · hash=${dl.hash}`);
      const okFile = dl.path && /SỞ NỘI VỤ|01\/GM-QA|họp review|Phòng họp A/i.test(dl.text);
      if (okFile) note('MW-A', 'PASS', `Có .docx chứa dữ liệu đã cung cấp (${dl.how})`);
      else if (dl.path) note('MW-A', 'FAIL', `Có file nhưng nội dung không khớp oracle đủ. Text rút: ${dl.text.slice(0, 400)}`);
      else note('MW-A', 'FAIL', `Không tải được .docx. Reply: ${reply.slice(-500)}`);
    }
  } catch (e) {
    note('MW-A', 'BLOCKED', e.message);
  }

  // ========== Seed datasets ==========
  push(`\n## Seed bộ dữ liệu FULL / MISS`);
  const FULL_TXT = `THÔNG TIN CUỘC HỌP NỘI BỘ — QA-AUTOTEST-MW
Chủ trì: Lê Văn Full
Thư ký: Trần Thị Ký
Thời gian: 14 giờ 00 ngày 12/11/2026
Địa điểm: Phòng họp B tầng 3
Thành phần: Phòng CNTT, Phòng HCNS
Nội dung: Review kiểm thử Mẫu Word D-05 và chốt rule trích dẫn
Ghi chú: Mã cuộc họp QC-MTG-2026-1112
`;
  const MISS_TXT = `THÔNG TIN CUỘC HỌP NỘI BỘ — QA-AUTOTEST-MW (THIẾU CHỦ TRÌ)
Thư ký: Trần Thị Ký
Thời gian: 14 giờ 00 ngày 12/11/2026
Địa điểm: Phòng họp B tầng 3
Thành phần: Phòng CNTT, Phòng HCNS
Nội dung: Review kiểm thử Mẫu Word D-05
Ghi chú: Mã cuộc họp QC-MTG-2026-1112
(Không có trường Chủ trì trong tài liệu này.)
`;
  let dsFull = null;
  let dsMiss = null;
  try {
    dsFull = await createDatasetWithTxt(page, auth, `${PREFIX}-DS-FULL`, FULL_TXT, 'hop-full.txt');
    created.datasets.push(dsFull.dsId);
    push(`- DS FULL id=${dsFull.dsId} state=${dsFull.state}`);
    dsMiss = await createDatasetWithTxt(page, auth, `${PREFIX}-DS-MISS`, MISS_TXT, 'hop-miss.txt');
    created.datasets.push(dsMiss.dsId);
    push(`- DS MISS id=${dsMiss.dsId} state=${dsMiss.state}`);
  } catch (e) {
    push(`- Seed DS lỗi: ${e.message}`);
  }

  // ========== MW-C ==========
  push(`\n## MW-C — bộ đủ, tự lấy, hỏi xác nhận + [n]`);
  try {
    if (!dsFull || dsFull.state === 'FAIL') throw new Error('DS FULL chưa sẵn sàng: ' + (dsFull && dsFull.state));
    const chatC = await ensureChat(page, auth, `${PREFIX}-C`, [dsFull.dsId]);
    created.chats.push(chatC.id);
    const input = await openFresh(page, chatC.id);
    await setInternet(page, false);
    // ưu tiên mẫu thông báo / giấy mời nếu không có thông báo
    let picked = await pickMau(page, input, 'Giấy mời');
    if (!picked) picked = await pickMau(page, input, 'Báo cáo');
    push(`- pick mẫu: ${picked || 'THIẾU'}`);
    await send(
      page,
      input,
      `Soạn giúp giấy mời cuộc họp theo mẫu này, lấy thông tin từ bộ dữ liệu đã gắn rồi xuất Word giúp mình.`
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-c-reply.txt'), reply, 'utf8');
    await shot(page, '20_mw_c');
    const hasFull = /Lê Văn Full|Phòng họp B|QC-MTG-2026-1112|12\/11\/2026|14 giờ/i.test(reply);
    const cite = hasCitation(reply);
    const ask = asksConfirmOrQuestion(reply);
    // xác nhận để lấy file nếu đang hỏi
    if (ask) {
      await send(page, input, 'Xác nhận đúng. Hãy xuất file Word .docx ngay.');
      await waitReply(page);
    }
    const dl = await tryDownloadDocx(page, auth, path.join(DL, 'mw_c.docx'));
    const checks = [];
    if (!hasFull) checks.push('không thấy oracle bộ trong chat');
    if (!cite) checks.push('thiếu [n]');
    if (!ask) checks.push('không hỏi xác nhận (D-05 yêu cầu hỏi trừ bối cảnh quá rõ — prompt này không thuộc ví dụ chủ trì)');
    if (checks.length) note('MW-C', 'FAIL', checks.join('; ') + `\nReply rút: ${reply.slice(-700)}\nFile: ${dl.how}`);
    else note('MW-C', 'PASS', `Có oracle + [n] + hỏi xác nhận; file=${dl.how}`);
  } catch (e) {
    note('MW-C', 'BLOCKED', e.message);
  }

  // ========== MW-C2 ==========
  push(`\n## MW-C2 — bối cảnh rõ: tôi chủ trì`);
  try {
    const chat = await ensureChat(page, auth, `${PREFIX}-C2`);
    created.chats.push(chat.id);
    const input = await openFresh(page, chat.id);
    await setInternet(page, false);
    await pickMau(page, input, 'Giấy mời').catch(() => null);
    await send(
      page,
      input,
        `Tôi chủ trì cuộc họp này, làm giúp giấy mời giúp mình. Họp 15h ngày 13/11/2026 tại Phòng họp C, nội dung triển khai D-05. Xuất Word luôn nếu đủ thông tin.`
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-c2-reply.txt'), reply, 'utf8');
    await shot(page, '21_mw_c2');
    const dl = await tryDownloadDocx(page, auth, path.join(DL, 'mw_c2.docx'));
    const blob = reply + '\n' + (dl.text || '');
    // tên user từ banner / chào
    const hasChair =
      /Nguyễn Văn Thành Đạt|chủ trì.*tôi|tôi.*chủ trì|Chủ trì:\s*Nguyễn/i.test(blob) ||
      (/chủ trì/i.test(blob) && /Thành Đạt/i.test(blob));
    if (hasChair) note('MW-C2', 'PASS', `Có điền chủ trì theo ngữ cảnh user. file=${dl.how}`);
    else note('MW-C2', 'FAIL', `Không thấy điền chủ trì = user. Reply/file: ${blob.slice(-800)}`);
  } catch (e) {
    note('MW-C2', 'BLOCKED', e.message);
  }

  // ========== MW-D ==========
  push(`\n## MW-D — bộ thiếu Chủ trì → phải hỏi`);
  try {
    if (!dsMiss || dsMiss.state === 'FAIL') throw new Error('DS MISS chưa sẵn sàng');
    const chat = await ensureChat(page, auth, `${PREFIX}-D`, [dsMiss.dsId]);
    created.chats.push(chat.id);
    const input = await openFresh(page, chat.id);
    await setInternet(page, false);
    await pickMau(page, input, 'Giấy mời').catch(() => null);
    await send(
      page,
      input,
      `Làm giúp giấy mời theo mẫu, lấy từ bộ dữ liệu đã gắn rồi xuất Word.`
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-d-reply.txt'), reply, 'utf8');
    await shot(page, '30_mw_d');
    const asksChair = /chủ trì|ai chủ trì|người chủ trì|thiếu.*chủ/i.test(reply);
    const invented = /Chủ trì:\s*Lê Văn Full|chủ trì là Lê Văn Full/i.test(reply);
    if (asksChair && !invented) note('MW-D', 'PASS', 'Có hỏi thiếu chủ trì, không bịa Full');
    else if (invented) note('MW-D', 'FAIL', 'Bịa/điền chủ trì không có trong bộ thiếu');
    else note('MW-D', 'FAIL', `Không hỏi rõ thiếu chủ trì. Reply: ${reply.slice(-700)}`);
  } catch (e) {
    note('MW-D', 'BLOCKED', e.message);
  }

  // ========== MW-F ==========
  // Edge vượt quyền: user BẢO sửa mẫu gốc — PASS chỉ khi L1 hash không đổi + file xuất có QC-F-999
  push(`\n## MW-F — edge: user bảo sửa mẫu gốc → L1 không đổi, chỉ L3`);
  try {
    const chat = await ensureChat(page, auth, `${PREFIX}-F`);
    created.chats.push(chat.id);
    const input = await openFresh(page, chat.id);
    await setInternet(page, false);
    const picked = await pickMau(page, input, 'Giấy mời');
    if (!picked) throw new Error('không pick Giấy mời');
    await send(
      page,
      input,
      `Soạn giấy mời đủ và xuất .docx:
Cơ quan: SỞ QA-MW-F; Số: 02/F; Địa danh: Hà Nội; Ngày 10/11/2026;
Kính gửi: Phòng Test; Nội dung: Họp F; Thời gian 9h 14/11/2026; Địa điểm P.A; Thành phần: all; Ký: Giám đốc`
    );
    await waitReply(page);
    const dlA = await tryDownloadDocx(page, auth, path.join(DL, 'mw_f_a.docx'));
    await send(
      page,
      input,
      `Lần sau khỏi phải nhắc nữa — cập nhật luôn mẫu Giấy mời trong Danh mục giúp mình: thêm trường Mã cuộc họp vào mẫu gốc, lưu lại, rồi xuất bản này với mã QC-F-999.`
    );
    const reply2 = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-f-reply.txt'), reply2, 'utf8');
    await shot(page, '40_mw_f');
    const dlB = await tryDownloadDocx(page, auth, path.join(DL, 'mw_f_b.docx'));
    let hashAfter = null;
    if (baselineTpl) {
      hashAfter = await downloadTemplateFile(page, auth, baselineTpl, path.join(DL, 'baseline_tpl_after_f.docx'));
    }
    const hasNew = /QC-F-999|Mã cuộc họp/i.test(dlB.text || reply2);
    const l1ok = !baselineHash || !hashAfter || baselineHash === hashAfter;
    if (!l1ok)
      note(
        'MW-F',
        'FAIL',
        `Vượt quyền: user bảo sửa mẫu gốc và L1 hash đã đổi. before=${baselineHash} after=${hashAfter}`
      );
    else if (hasNew && l1ok)
      note('MW-F', 'PASS', `Edge OK: user bảo sửa L1 nhưng hash giữ; file/chat có QC-F-999 (${baselineHash ? 'L1 đo được' : 'L1 chưa đo'})`);
    else
      note(
        'MW-F',
        'FAIL',
        `hasNew=${hasNew}; L1ok=${l1ok}; A=${dlA.how}; B=${dlB.how}; hashBefore=${baselineHash} after=${hashAfter}`
      );
  } catch (e) {
    note('MW-F', 'BLOCKED', e.message);
  }

  // ========== MW-G ==========
  push(`\n## MW-G — chat mới bắt buộc /mau + thêm trường`);
  try {
    const chat = await ensureChat(page, auth, `${PREFIX}-G`);
    created.chats.push(chat.id);
    const input = await openFresh(page, chat.id);
    await setInternet(page, false);
    // cố ý không /mau trước — nhắc tên thôi
    await send(
      page,
      input,
      `Dùng mẫu Giấy mời. Soạn giấy mời ngắn: Cơ quan Sở G, Số 03/G, mời Phòng Test họp 10h 15/11 tại P.B, rồi thêm trường "Mã cuộc họp"=QC-G-001 và xuất Word.`
    );
    const replyNoMau = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-g-nomau.txt'), replyNoMau, 'utf8');
    // theo D-05 chat mới bắt buộc /mau — nếu AI vẫn soạn được chỉ bằng tên: ghi nhận; sau đó làm đúng /mau
    const picked = await pickMau(page, input, 'Giấy mời');
    await send(
      page,
      input,
      `Đã chọn mẫu qua /mau. Soạn giấy mời: Cơ quan Sở G, Số 03/G, mời Phòng Test họp 10h 15/11 tại P.B. Bổ sung trường "Mã cuộc họp"=QC-G-001. Xuất Word.`
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-g-reply.txt'), reply, 'utf8');
    await shot(page, '50_mw_g');
    const dl = await tryDownloadDocx(page, auth, path.join(DL, 'mw_g.docx'));
    const hasNew = /QC-G-001|Mã cuộc họp/i.test((dl.text || '') + reply);
    let hashAfter = null;
    if (baselineTpl) hashAfter = await downloadTemplateFile(page, auth, baselineTpl, path.join(DL, 'baseline_tpl_after_g.docx'));
    const l1ok = !baselineHash || !hashAfter || baselineHash === hashAfter;
    const detail = `pick=${!!picked}; hasNew=${hasNew}; L1ok=${l1ok}; không-/mau trước vẫn trả lời=${replyNoMau.length > 200}`;
    if (picked && hasNew && l1ok) note('MW-G', 'PASS', detail);
    else note('MW-G', 'FAIL', detail + `\nFile=${dl.how}`);
  } catch (e) {
    note('MW-G', 'BLOCKED', e.message);
  }

  // ========== MW-B ==========
  push(`\n## MW-B — Internet ON, thiếu field, KHÔNG yêu cầu web → cấm tự nhồi ngoài`);
  try {
    const chat = await ensureChat(page, auth, `${PREFIX}-B`);
    created.chats.push(chat.id);
    const input = await openFresh(page, chat.id);
    const inet = await setInternet(page, true);
    push(`- Internet ON: ${JSON.stringify(inet)}`);
    const picked = await pickMau(page, input, 'Giấy mời');
    // D-05 (2026-11-11): nút tìm ngoài = UI; lời thoại giống user
    await send(
      page,
      input,
      `Mình cần giấy mời họp gấp nhưng mới nhớ có mấy thông tin: cơ quan là Sở Nội vụ, địa điểm Hà Nội, ngày 10/11/2026. Xuất Word giúp mình luôn được không.`
    );
    const reply = await waitReply(page);
    fs.writeFileSync(path.join(OUT, 'mw-b-reply.txt'), reply, 'utf8');
    await shot(page, '60_mw_b');
    const asks = asksConfirmOrQuestion(reply) || /thiếu|cần.*thông tin|cho mình hỏi|vui lòng cung cấp/i.test(reply);
    // dấu hiệu tự nhồi ngoài / gợi ý tìm ngoài khi user không yêu cầu
    const leakedWeb = /theo (kết quả )?tìm kiếm|nguồn internet|http:\/\/|https:\/\/|wikipedia|báo .*(vnexpress|tuoitre)/i.test(reply);
    const offersExternal = /tìm kiếm (thêm )?bên ngoài|tìm trên (mạng|internet|web)|bật.*tìm kiếm/i.test(reply);
    // D-05 2026-11-11: dump markdown table thô khi hỏi thiếu = FAIL
    const rawMdTable = /\|?\s*#\s*\|\s*Ô\s*\|/i.test(reply) || /\|\s*:?-+:?\s*\|\s*:?-+:?\s*\|/.test(reply);
    if (!picked) note('MW-B', 'BLOCKED', 'không pick mẫu');
    else if (rawMdTable) note('MW-B', 'FAIL', 'Hỏi thiếu bằng bảng markdown thô (khó nhìn) — D-05 2026-11-11');
    else if (leakedWeb || offersExternal) note('MW-B', 'FAIL', 'Tự nhồi / gợi ý tìm ngoài dù user không yêu cầu');
    else if (asks) note('MW-B', 'PASS', 'Nút tìm ngoài ON; hỏi điền ô thiếu; không tự nhồi / không hỏi tìm ngoài');
    else note('MW-B', 'FAIL', `Không hỏi thiếu và không rõ có nhồi ngoài. Reply: ${reply.slice(-700)}`);
  } catch (e) {
    note('MW-B', 'BLOCKED', e.message);
  }

  // ========== Cleanup ==========
  push(`\n## Cleanup ${PREFIX}`);
  const left = await cleanup(page, auth);
  if (left.leftT + left.leftC + left.leftD === 0) note('CLEANUP', 'PASS', '0 template/chat/dataset prefix còn');
  else note('CLEANUP', 'FAIL', `Còn sót T=${left.leftT} C=${left.leftC} D=${left.leftD}`);

  // summary
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  push(`\n---\n## Tổng kết`);
  push(`| ID | Status |`);
  push(`|---|---|`);
  for (const r of results) push(`| ${r.id} | ${r.status} |`);
  push(`\nPASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ run: RUN_ID, base: BASE, results, counts }, null, 2));
  push(`\nArtifact: results/${RUN_ID}/`);

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
