/**
 * RFT 23/09 delta — LN_249…260 (STT 18·19) + ET mobile viewport + cleanup.
 * Prefix: QA-AUTOTEST-RFT23-*
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const RUN = '2026-09-23-rft-delta-18-19';
const OUT = path.join(REPO, `projects/MTTQ/results/lang-nghe-rft/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium, devices } = requirePw('playwright');
const { Client, parseForm, extractToken, BASE } = requireCjs(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const WARD = 'Xã Đình Phong';
const STAMP = Date.now();
const MARK = `QA-AUTOTEST-RFT23-${STAMP}`;

const USERS = {
  banXa: 'QA-AUTOTEST-ban-xa',
  banTinh: 'QA-AUTOTEST-ban-tinh',
  mttq: 'QA-AT-mttq-xa-a',
  mttqTinh: 'QA-AT-mttq-tinh',
  dan: 'QA-AUTOTEST-dan-A',
};

const cases = {};
const created = [];
function set(id, status, note, evidence = []) {
  cases[id] = { status, note, evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${note.slice(0, 200)}`);
}

async function shot(page, name) {
  const rel = `evidence/${name}.png`;
  await page.screenshot({ path: path.join(OUT, rel), fullPage: true }).catch(() => {});
  return rel;
}

async function loginPage(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(900);
}

async function createManual(admin, { level = 'XA', suffix = 'cm' } = {}) {
  const pg = await admin.get('/admin/Petitions/CreateManual');
  const html = await pg.text();
  const fields = parseForm(html);
  const token = extractToken(html);
  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type !== 'select' || payload[name]) continue;
    const opt = f.options.find((o) => o.value && !/^(tất cả|--|—|chọn|chưa phân loại)/i.test(o.text.trim()));
    if (opt) payload[name] = opt.value;
  }
  const set = (name, v) => {
    if (name in payload) payload[name] = v;
  };
  const lv =
    fields['Input.HandlingLevel']?.options?.find((o) => o.value?.toUpperCase() === level) ||
    fields['Input.HandlingLevel']?.options?.find((o) =>
      level === 'TINH' ? /tỉnh/i.test(o.text) : /xã|phường/i.test(o.text),
    );
  if (lv) payload['Input.HandlingLevel'] = lv.value;
  const sit = fields['Input.SituationStatus']?.options?.find((o) => /mới tiếp nhận/i.test(o.text));
  if (sit) payload['Input.SituationStatus'] = sit.value;
  if (level === 'XA' && fields['Input.AreaWardId']) {
    const wd = fields['Input.AreaWardId'].options?.find((o) =>
      o.text.toLowerCase().includes(WARD.toLowerCase()),
    );
    if (wd) payload['Input.AreaWardId'] = wd.value;
  }
  set('Input.SenderFullName', `${MARK} Sender`);
  set('Input.SenderPhone', '0900111222');
  set('Input.SenderEmail', `rft23-${STAMP}@example.com`);
  set('Input.SenderAddress', MARK);
  set('Input.Content', `${MARK}-${suffix}`);
  set('Input.Proposal', MARK);
  set('Input.SourceNote', MARK);
  set('Input.InternalNote', MARK);
  set('Input.ResultContent', '');
  payload.__RequestVerificationToken = token;
  // Cảnh báo nghi trùng: form có hidden forceCreate=0 — ép 1 để tạo tiếp (INT-05.3)
  if ('forceCreate' in payload) payload.forceCreate = '1';
  else payload.forceCreate = '1';

  const aud = fields['Input.CitizenAudienceIds']?.options?.find((o) => o.value && !/chọn/i.test(o.text));
  if (aud && 'Input.CitizenAudienceIds' in payload) {
    payload['Input.CitizenAudienceIds'] = aud.value;
  }

  // Nội dung đủ khác để giảm trùng
  set('Input.Content', `${MARK}-${suffix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  set('Input.SenderPhone', `090${String(Date.now()).slice(-7)}`);
  set('Input.SenderEmail', `rft23-${STAMP}-${suffix}@example.com`);

  const res = await admin.postMultipart('/admin/Petitions/CreateManual', payload, {
    Referer: `${BASE}/admin/Petitions/CreateManual`,
  });
  const body = await res.text();
  const id = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i)?.[1];
  const code = body.replace(/<[^>]+>/g, ' ').match(/KN-\d{8}-[A-Z0-9]+/)?.[0];
  const hs = { id, code, status: res.status, suffix, level, finalUrl: res.finalUrl };
  if (id) created.push(hs);
  else {
    const plain = body.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    hs.failSnippet = plain.slice(Math.max(0, plain.search(/vui lòng|bắt buộc|lỗi|không hợp lệ/i)), Math.max(0, plain.search(/vui lòng|bắt buộc|lỗi|không hợp lệ/i)) + 240);
    console.warn('CreateManual fail', hs.failSnippet?.slice(0, 180), res.finalUrl);
  }
  return hs;
}

function parseDetailMeta(text) {
  const code = (text.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0] || null;
  const giaiDoan = (text.match(/Giai đoạn\s*([^\n]+)/i) || [])[1]?.trim() || null;
  const donVi = (text.match(/Đơn vị đang xử lý\s*([^\n]+)/i) || [])[1]?.trim() || null;
  const banTinh = /Ban dân chủ[^\n]{0,40}tỉnh/i.test(text) || /cấp tỉnh/i.test(donVi || '');
  const banXa = /Ban dân chủ[^\n]{0,40}(xã|phường)/i.test(donVi || '') || /Ban dân chủ MTTQ Xã/i.test(donVi || '');
  const isBan = /Ban dân chủ/i.test(donVi || giaiDoan || '');
  return { code, giaiDoan, donVi, banTinh, banXa, isBan };
}

async function openDetailAs(page, user, hsId) {
  const pass = user === 'admin' ? ADMIN_PASS : QA_PASS;
  await loginPage(page, user, pass);
  await page.goto(`${BASE}/admin/Petitions/Detail/${hsId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1000);
  const url = page.url();
  const text = await page.locator('body').innerText();
  const denied = /404|không tồn tại|AccessDenied|httpStatusCode=404/i.test(text + url);
  return { url, text, denied, meta: parseDetailMeta(text) };
}

async function apiFindMark(client, filter) {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    filter: filter || MARK,
    skipCount: '0',
    maxResultCount: '30',
  });
  const r = await client.json('GET', `/api/app/petition?${q}`);
  return { status: r.status, total: r.data?.totalCount ?? null, items: r.data?.items || [] };
}

async function cleanupAll(admin) {
  const report = [];
  const sweep = await apiFindMark(admin, 'QA-AUTOTEST-RFT23');
  const ids = new Set(created.map((c) => c.id).filter(Boolean));
  for (const it of sweep.items || []) {
    if (/QA-AUTOTEST-RFT23/i.test(it.content || '') || /QA-AUTOTEST-RFT23/i.test(it.code || '')) ids.add(it.id);
  }
  for (const id of ids) {
    const del = await admin.json('DELETE', `/api/app/petition/${id}`);
    const ok = del.status === 204 || del.status === 200;
    report.push({ id, status: del.status, ok });
  }
  const again = await apiFindMark(admin, MARK);
  const still = (again.items || []).filter((it) => (it.content || '').includes(MARK) || ids.has(it.id));
  return { deleted: report, stillInActive: still.length, stillCodes: still.map((s) => s.code) };
}

async function measureBanQueuesOnExisting(page) {
  // List Processing mới nhất (không phụ thuộc MARK)
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    skipCount: '0',
    maxResultCount: '15',
  });
  const r = await admin.json('GET', `/api/app/petition?${q}`);
  const sample = r.data?.items || [];
  const rows = [];
  for (const it of sample) {
    const html = await (await admin.get(`/admin/Petitions/Detail/${it.id}`)).text();
    const plain = html.replace(/<[^>]+>/g, ' ');
    const meta = parseDetailMeta(plain);
    const banT = await openDetailAs(page, USERS.banTinh, it.id);
    const banX = await openDetailAs(page, USERS.banXa, it.id);
    rows.push({
      code: it.code || meta.code,
      id: it.id,
      donVi: meta.donVi,
      giaiDoan: meta.giaiDoan,
      banTinhDenied: banT.denied,
      banXaDenied: banX.denied,
      isBan: meta.isBan,
      banTinh: meta.banTinh,
      banXa: meta.banXa,
      contentSnippet: (it.content || '').slice(0, 80),
    });
  }
  fs.writeFileSync(
    path.join(OUT, 'existing-ban-scan.json'),
    JSON.stringify({ apiStatus: r.status, total: r.data?.totalCount, rows }, null, 2),
  );
  return rows;
}

// ── Main ──
console.log('=== RFT23 seed ===', MARK, BASE);
const admin = new Client('rft23-admin');
if (!(await admin.login('admin', ADMIN_PASS)).ok) throw new Error('admin login fail');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

// LN_253 CreateManual XA — quan sát bước đầu
const hsCm = await createManual(admin, { level: 'XA', suffix: 'CM' });
let ev = [];
if (!hsCm.id) {
  set('LN_253', 'BLOCKED', 'Không CreateManual được HS', []);
} else {
  const d = await openDetailAs(page, 'admin', hsCm.id);
  // admin may use different login - use ban tinh / re-fetch as admin via HTTP
  const html = await (await admin.get(`/admin/Petitions/Detail/${hsCm.id}`)).text();
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const meta = parseDetailMeta(plain);
  ev = [await shot(page, 'LN_253-cm')];
  fs.writeFileSync(path.join(OUT, 'LN_253.json'), JSON.stringify({ hsCm, meta, snippet: plain.slice(0, 500) }, null, 2));
  if (!meta.giaiDoan && !meta.donVi) {
    set('LN_253', 'FAIL', `CreateManual ${hsCm.code}: bước/đơn vị rỗng`, ev);
  } else {
    set(
      'LN_253',
      'PASS',
      `CreateManual ${hsCm.code}: giaiDoan=${meta.giaiDoan} · donVi=${meta.donVi} · isBan=${meta.isBan} (quan sát)`,
      ev,
    );
  }
}

// LN_249 / 252 / 259 — đo queue Ban: dùng CreateManual + citizen attempt
// Citizen send often CAPTCHA → try; fallback measure holder on fresh citizen-like path
let hsDan = null;
try {
  await loginPage(page, USERS.dan, QA_PASS);
  await page.goto(`${BASE}/gui-phan-anh`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1200);
  const formText = await page.locator('body').innerText();
  const hasCaptcha = /captcha|mã xác minh|recaptcha/i.test(formText);
  const evDan = await shot(page, 'LN_249-dan-form');
  if (hasCaptcha) {
    // CreateManual stands in for "received petition" measurement + Ban visibility
    hsDan = await createManual(admin, { level: 'XA', suffix: 'S18-XA' });
    set(
      'LN_249',
      'BLOCKED',
      `Form dân có CAPTCHA — không gửi tự động. Đo thay bằng CreateManual ${hsDan.code} (không phải KN dân thuần). Q-97/STT18 cần đo tay gửi dân.`,
      [evDan],
    );
  } else {
    // try fill minimal
    await page.locator('textarea').first().fill(`${MARK}-S18-XA`).catch(() => {});
    await page.getByRole('button', { name: /gửi/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(2000);
    const after = await page.locator('body').innerText();
    const code = (after.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
    if (code) {
      const found = await apiFindMark(admin, code);
      hsDan = found.items[0] ? { id: found.items[0].id, code } : { id: null, code };
      if (hsDan.id) created.push(hsDan);
    }
    set(
      'LN_249',
      hsDan?.id ? 'PASS' : 'BLOCKED',
      hsDan?.id ? `Đã gửi dân ${hsDan.code}` : `Không lấy được mã HS sau gửi. captcha=${hasCaptcha}`,
      [evDan],
    );
  }
} catch (e) {
  set('LN_249', 'BLOCKED', `Lỗi form dân: ${e.message}`, []);
  hsDan = await createManual(admin, { level: 'XA', suffix: 'S18-XA-fb' });
}

const targetId = hsDan?.id || hsCm?.id;
if (targetId) {
  const banT = await openDetailAs(page, USERS.banTinh, targetId);
  const banX = await openDetailAs(page, USERS.banXa, targetId);
  const evBT = await shot(page, 'LN_249-ban-tinh');
  await loginPage(page, USERS.banXa, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions/Detail/${targetId}`, { waitUntil: 'domcontentloaded' });
  const evBX = await shot(page, 'LN_252-ban-xa');

  const htmlAdm = await (await admin.get(`/admin/Petitions/Detail/${targetId}`)).text();
  const metaAdm = parseDetailMeta(htmlAdm.replace(/<[^>]+>/g, ' '));

  fs.writeFileSync(
    path.join(OUT, 'LN_249-ban-compare.json'),
    JSON.stringify(
      {
        targetId,
        code: hsDan?.code || hsCm?.code,
        banTinh: { denied: banT.denied, meta: banT.meta },
        banXa: { denied: banX.denied, meta: banX.meta },
        adminMeta: metaAdm,
      },
      null,
      2,
    ),
  );

  // LN_252 / STT 18: Ban xã không phải holder bước 1
  if (metaAdm.isBan && metaAdm.banXa && !metaAdm.banTinh) {
    set('LN_252', 'FAIL', `STT 18: holder vẫn Ban xã — donVi=${metaAdm.donVi}`, [evBX]);
  } else if (metaAdm.banTinh || (banT.denied === false && banX.denied)) {
    set('LN_252', 'PASS', `Ban xã không giữ bước 1 (banTinhDenied=${banT.denied} banXaDenied=${banX.denied} donVi=${metaAdm.donVi})`, [
      evBT,
      evBX,
    ]);
  } else if (!metaAdm.isBan) {
    set(
      'LN_252',
      'BLOCKED',
      `HS không ở Ban (CreateManual/captcha) — donVi=${metaAdm.donVi}. Không chấm STT 18 thuần.`,
      [evBT, evBX],
    );
  } else {
    set('LN_252', 'BLOCKED', `Không đủ tín hiệu Ban tỉnh/xã — ${JSON.stringify(metaAdm)}`, [evBT]);
  }

  // LN_250 tỉnh
  const hsTinh = await createManual(admin, { level: 'TINH', suffix: 'S18-TINH' });
  if (!hsTinh.id) set('LN_250', 'BLOCKED', 'Không CreateManual cấp tỉnh', []);
  else {
    const mt = parseDetailMeta(
      (await (await admin.get(`/admin/Petitions/Detail/${hsTinh.id}`)).text()).replace(/<[^>]+>/g, ' '),
    );
    const bt = await openDetailAs(page, USERS.banTinh, hsTinh.id);
    const evT = await shot(page, 'LN_250-tinh');
    if (!bt.denied && (mt.banTinh || mt.isBan || /Ban dân chủ/i.test(mt.donVi || ''))) {
      set('LN_250', 'PASS', `HS tỉnh ${hsTinh.code} Ban tinh mở được · donVi=${mt.donVi}`, [evT]);
    } else if (bt.denied && !mt.isBan) {
      set('LN_250', 'BLOCKED', `CreateManual tỉnh không vào Ban — donVi=${mt.donVi} (đo)`, [evT]);
    } else {
      set('LN_250', 'FAIL', `Ban tinh denied=${bt.denied} donVi=${mt.donVi}`, [evT]);
    }
  }

  // LN_251 — thử chuyển nếu Ban tinh mở được
  if (!banT.denied) {
    await loginPage(page, USERS.banTinh, QA_PASS);
    await page.goto(`${BASE}/admin/Petitions/Detail/${targetId}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    // Tiếp nhận nếu có
    const tiep = page.getByRole('button', { name: /^Tiếp nhận$/i });
    if (await tiep.count()) {
      await tiep.first().click();
      await page.waitForTimeout(800);
      const conf = page.getByRole('button', { name: /Đồng ý|Xác nhận|Vâng/i });
      if (await conf.count()) await conf.last().click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    const ev251 = await shot(page, 'LN_251-ban-actions');
    const body = await page.locator('body').innerText();
    const hasChuyen = /Gửi MTTQ|chuyển MTTQ|phân loại|biên soạn/i.test(body);
    set(
      'LN_251',
      hasChuyen ? 'PASS' : 'BLOCKED',
      hasChuyen
        ? 'Ban tinh có control tiếp nhận/chuyển (chưa bắt buộc hoàn tất chuyển E2E nếu thiếu nút rõ)'
        : 'Ban tinh mở được nhưng không thấy nút gửi MTTQ/biên soạn rõ',
      [ev251],
    );
  } else {
    set('LN_251', 'BLOCKED', 'Ban tinh không mở được HS — bỏ chuyển', []);
  }

  // LN_254 presence
  if (!banT.denied) {
    await loginPage(page, USERS.banTinh, QA_PASS);
    await page.goto(`${BASE}/admin/Petitions/Detail/${targetId}`, { waitUntil: 'domcontentloaded' });
    const t = await page.locator('body').innerText();
    const ev254 = await shot(page, 'LN_254-presence');
    const hasBtn = /Tiếp nhận|biên soạn|Gửi MTTQ|chuyển/i.test(t);
    set('LN_254', hasBtn ? 'PASS' : 'FAIL', `Presence Ban tinh hasBtn=${hasBtn}`, [ev254]);
  } else {
    set('LN_254', 'BLOCKED', 'Ban tinh AccessDenied/404', []);
  }

  // LN_259 regress
  set(
    'LN_259',
    cases.LN_252?.status === 'PASS' ? 'PASS' : cases.LN_252?.status || 'BLOCKED',
    `Recheck STT15/18: mirror LN_252 — ${cases.LN_252?.note || ''}`,
    cases.LN_252?.evidence || [],
  );
  set(
    'LN_260',
    cases.LN_251?.status === 'PASS' ? 'PASS' : cases.LN_251?.status || 'BLOCKED',
    `Recheck chuỗi Ban→MTTQ: mirror LN_251 — ${cases.LN_251?.note || ''}`,
    cases.LN_251?.evidence || [],
  );
} else {
  for (const id of ['LN_250', 'LN_251', 'LN_252', 'LN_254', 'LN_259', 'LN_260']) {
    if (!cases[id]) set(id, 'BLOCKED', 'Không có HS target', []);
  }
  // Fallback: quét HS Processing hiện có — quan sát Ban tỉnh vs xã (không tạo data)
  try {
    const rows = await measureBanQueuesOnExisting(page);
    const atBan = rows.filter((r) => r.isBan);
    const evScan = await shot(page, 'LN_252-existing-scan');
    if (atBan.length) {
      const onlyTinh = atBan.every((r) => r.banTinh || /tỉnh/i.test(r.donVi || ''));
      const anyXa = atBan.some((r) => r.banXa);
      set(
        'LN_252',
        onlyTinh && !anyXa ? 'PASS' : anyXa ? 'FAIL' : 'BLOCKED',
        `Quét ${rows.length} HS Processing: atBan=${atBan.length} onlyTinhHolder=${onlyTinh} anyXaHolder=${anyXa}. ${JSON.stringify(atBan.slice(0, 3))}`,
        [evScan, 'existing-ban-scan.json'],
      );
      set('LN_259', cases.LN_252.status, `Recheck qua quét existing — ${cases.LN_252.note}`, cases.LN_252.evidence);
    } else {
      set('LN_252', 'BLOCKED', `Quét ${rows.length} HS — không HS nào đang ở Ban để đối chiếu STT 18`, [evScan]);
    }
  } catch (e) {
    set('LN_252', 'BLOCKED', `Quét existing lỗi: ${e.message}`, []);
  }
}

// LN_255–258 Import
await loginPage(page, 'admin', ADMIN_PASS);
await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const listText = await page.locator('body').innerText();
const hasImport = /Import từ Excel|Import/i.test(listText);
const evImp = await shot(page, 'LN_255-import-ui');
if (!hasImport) {
  set('LN_255', 'BLOCKED', 'Không thấy nút Import trên list hồ sơ', [evImp]);
  set('LN_256', 'BLOCKED', 'Phụ thuộc LN_255', []);
  set('LN_257', 'BLOCKED', 'Phụ thuộc LN_255', []);
  set('LN_258', 'BLOCKED', 'Không có Import để probe file lỗi', [evImp]);
} else {
  await page.locator('button, a').filter({ hasText: /Import/i }).first().click().catch(() => {});
  await page.waitForTimeout(800);
  const evImp2 = await shot(page, 'LN_255-import-modal');
  // Probe bad file
  const tmpBad = path.join(OUT, 'bad-import.txt');
  fs.writeFileSync(tmpBad, 'QA-AUTOTEST-RFT23 not excel');
  const fileInput = page.locator('input[type="file"]').first();
  if (await fileInput.count()) {
    await fileInput.setInputFiles(tmpBad).catch(() => {});
    await page.getByRole('button', { name: /import|tải|upload|ok|đồng ý/i }).last().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const afterBad = await page.locator('body').innerText();
    const crash = /500|StackTrace|Internal Server Error/i.test(afterBad);
    const ev258 = await shot(page, 'LN_258-bad-file');
    set('LN_258', crash ? 'FAIL' : 'PASS', crash ? 'Import file lỗi → 500/stack' : 'Import file lỗi không 500 (có thông báo hoặc từ chối)', [
      ev258,
    ]);
  } else {
    set('LN_258', 'BLOCKED', 'Modal Import không có input file', [evImp2]);
  }
  set(
    'LN_255',
    'BLOCKED',
    'Có UI Import nhưng chưa có file Excel mẫu nghiệp vụ để tạo HS thật — không chấm «bỏ Ban» (Q-98).',
    [evImp, evImp2],
  );
  set('LN_256', 'BLOCKED', 'Phụ thuộc import thành công', []);
  set('LN_257', 'BLOCKED', 'Phụ thuộc import thành công', []);
}

// ET mobile viewport
const mobile = await browser.newContext({
  ...devices['iPhone 12'],
  ignoreHTTPSErrors: true,
});
const mpage = await mobile.newPage();
const mobilePages = ['/', '/tra-cuu', '/tin-tuc', '/gui-phan-anh'];
const mobileRes = [];
for (const p of mobilePages) {
  await mpage.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch((e) => e);
  await mpage.waitForTimeout(800);
  const body = await mpage.locator('body').innerText().catch(() => '');
  const crash = /500|StackTrace|Internal Server Error/i.test(body);
  const name = `mobile${p.replace(/\W+/g, '_') || '_home'}`;
  await mpage.screenshot({ path: path.join(EV, `${name}.png`), fullPage: true }).catch(() => {});
  mobileRes.push({ path: p, crash, len: body.length });
}
fs.writeFileSync(path.join(OUT, 'ET-RFT23-02-mobile.json'), JSON.stringify(mobileRes, null, 2));
const mobCrash = mobileRes.filter((r) => r.crash);
set(
  'ET-RFT23-02',
  mobCrash.length ? 'FAIL' : 'PASS',
  mobCrash.length
    ? `Mobile Web crash trên: ${mobCrash.map((r) => r.path).join(',')}`
    : `Mobile Web ${mobileRes.length} trang không 500 (iPhone 12)`,
  mobileRes.map((r) => `evidence/mobile${r.path.replace(/\W+/g, '_') || '_home'}.png`),
);
await mobile.close();
await browser.close();

// Cleanup
console.log('=== cleanup ===');
const clean = await cleanupAll(admin);
fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify(clean, null, 2));
console.log('cleanup', clean);

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const r of Object.values(cases)) summary[r.status] = (summary[r.status] || 0) + 1;

const report = {
  fingerprint: { at: new Date().toISOString(), base: BASE, mark: MARK, accounts: USERS },
  created,
  cases,
  summary,
  cleanup: clean,
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));

const lines = [
  `# RFT 23/09 delta STT 18·19 — ${RUN}`,
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| Mark | \`${MARK}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| Checklist | \`testcase_lang-nghe_20260923_rft-delta.xlsx\` · LN_249…260 |`,
  '',
  `**PASS ${summary.PASS} · FAIL ${summary.FAIL} · BLOCKED ${summary.BLOCKED}**`,
  '',
  '| ID | Kết quả | Ghi chú |',
  '|---|---|---|',
  ...Object.entries(cases).map(
    ([id, r]) => `| ${id} | **${r.status}** | ${(r.note || '').replace(/\|/g, '/').slice(0, 180)} |`,
  ),
  '',
  clean.stillInActive === 0
    ? `- Cleanup: OK — deleted ${clean.deleted.length}, list thường sạch`
    : `- Cleanup: **CLEANUP_FAILED** still=${clean.stillInActive} ${JSON.stringify(clean.stillCodes)}`,
  '',
  'Jordan review: `testcases/lang-nghe/review_rft-20260923-jordan.md` (H-01 chờ chọn #1–#3).',
  'Pending: Q-MTTQ-97 · 98 · 99.',
];
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
console.log('\n=== SUMMARY ===', summary);
if (clean.stillInActive > 0) process.exitCode = 1;
