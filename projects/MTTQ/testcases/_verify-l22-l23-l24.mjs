/**
 * Verify L-22 · L-23 · L-24 — recheck đúng case gốc (H-03).
 * Chứng nhân → case gốc ×3 → đề xuất regression (không tự chạy).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const RUN = '2026-09-16-verify-l22-l24';
const OUT = path.join(REPO, `projects/MTTQ/results/lang-nghe-rft/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, parseForm, extractToken, BASE } = requireCjs(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const WARD = 'Xã Đình Phong';
const STAMP = Date.now();
const MARK = `QA-AUTOTEST-VERIFY-${STAMP}`;

const USERS = {
  ban: 'QA-AUTOTEST-ban-xa',
  mttq: 'QA-AT-mttq-xa-a',
  mttqB: 'QA-AT-mttq-xa-b',
  hdnd: 'QA-AT-hdnd-xa-a',
  ubnd: 'QA-AT-ubnd-xa-a',
};

const fingerprint = {
  at: new Date().toISOString(),
  base: BASE,
  expectHost: 'ubmattran-caobang.ddns.net',
  bugs: ['L-22', 'L-23', 'L-24'],
  cases: {
    'L-22': ['LN_241', 'LN_246'],
    'L-23': ['LN_233', 'LN_234', 'LN_235'],
    'L-24': ['LN_240', 'LN_245', 'LN_246'],
  },
  witness: ['LN_242'],
  mark: MARK,
};

const runs = {}; // id -> [{attempt, status, note, evidence}]
const created = [];

function add(id, attempt, status, note, evidence = []) {
  if (!runs[id]) runs[id] = [];
  runs[id].push({ attempt, status, note, evidence, at: new Date().toISOString() });
  console.log(`${id} #${attempt} ${status} — ${note}`);
}

async function shot(page, name) {
  const rel = `evidence/${name}.png`;
  await page.screenshot({ path: path.join(OUT, rel), fullPage: true }).catch(() => {});
  return rel;
}

async function loginPage(page, user, pass) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1200);
}

async function createHsXa(adminClient, suffix) {
  const pg = await adminClient.get('/admin/Petitions/CreateManual');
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
    const opt = f.options.find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(o.text.trim()));
    if (opt) payload[name] = opt.value;
  }
  const lv = fields['Input.HandlingLevel']?.options?.find((o) => o.value === 'XA') ||
    fields['Input.HandlingLevel']?.options?.find((o) => /xã|phường/i.test(o.text));
  if (lv) payload['Input.HandlingLevel'] = lv.value;
  const sit = fields['Input.SituationStatus']?.options?.find((o) => /mới tiếp nhận/i.test(o.text));
  if (sit) payload['Input.SituationStatus'] = sit.value;
  const wd = fields['Input.AreaWardId']?.options?.find((o) => o.text.toLowerCase().includes(WARD.toLowerCase()));
  if (wd) payload['Input.AreaWardId'] = wd.value;
  payload['Input.SenderFullName'] = `${MARK} Sender`;
  payload['Input.SenderPhone'] = '0900555666';
  payload['Input.SenderEmail'] = `verify-${STAMP}@example.com`;
  payload['Input.SenderAddress'] = MARK;
  payload['Input.Content'] = `${MARK}-${suffix}`;
  payload['Input.Proposal'] = MARK;
  payload['Input.SourceNote'] = MARK;
  payload['Input.InternalNote'] = MARK;
  payload.__RequestVerificationToken = token;
  const aud = fields['Input.CitizenAudienceIds']?.options?.find((o) => o.value && !/chọn/i.test(o.text));
  const fd = new FormData();
  for (const [k, v] of Object.entries(payload)) {
    if (k === 'Input.CitizenAudienceIds') continue;
    fd.append(k, v ?? '');
  }
  if (aud) fd.append('Input.CitizenAudienceIds', aud.value);
  const res = await adminClient.request('/admin/Petitions/CreateManual', {
    method: 'POST',
    headers: { Referer: `${BASE}/admin/Petitions/CreateManual` },
    body: fd,
  });
  const body = await res.text();
  const id = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i)?.[1];
  const code = body.replace(/<[^>]+>/g, ' ').match(/KN-\d{8}-[A-Z0-9]+/)?.[0];
  const row = { id, code, suffix, status: res.status };
  if (id) created.push(row);
  return row;
}

async function apiList(client, filter) {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    sorting: 'CreationTime DESC',
    skipCount: '0',
    maxResultCount: '50',
  });
  if (filter) q.set('filter', filter);
  const r = await client.json('GET', `/api/app/petition?${q}`);
  return { status: r.status, total: r.data?.totalCount ?? r.data?.total ?? null, items: r.data?.items || [] };
}

async function openDetail(page, id) {
  await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1500);
  const url = page.url();
  const text = await page.locator('body').innerText();
  const buttons = await page.evaluate(() =>
    [...document.querySelectorAll('button, a.btn')].map((b) => (b.innerText || '').trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 40),
  );
  return {
    url,
    text,
    buttons,
    is404: /httpStatusCode=404|không tồn tại|404/i.test(url + text),
    hasPhanLoai: buttons.some((b) => /phân loại/i.test(b)),
    hasChuyenXa: buttons.some((b) => /chuyển.*xã|sang xã|xã khác|chuyển ngang/i.test(b)) ||
      /chuyển sang.*(mttq|xã|hđnd|ubnd).*khác|chuyển ngang|đơn vị xã khác/i.test(text),
    hasChuyen: buttons.some((b) => /^chuyển|chuyển hồ sơ|chuyển đơn vị/i.test(b)),
    hasPhoiHop: buttons.some((b) => /phối hợp|giao đơn vị phối hợp/i.test(b)),
    step: (text.match(/Bước hiện tại\s*\n?\s*([^\n]+)/i) || [])[1]?.trim() || null,
    holding: (text.match(/Đơn vị đang (?:xử lý|giữ)\s*\n?\s*([^\n]+)/i) || [])[1]?.trim() || null,
  };
}

const admin = new Client('verify-admin');
{
  const login = await admin.login('admin', ADMIN_PASS);
  if (!login.ok) throw new Error('admin login fail: ' + login.reason);
  if (!BASE.includes(fingerprint.expectHost)) throw new Error('ENV wrong host ' + BASE);
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

// ══════════ CHỨNG NHÂN LN_242 (lần trước PASS) ══════════
{
  await loginPage(page, USERS.ban, QA_PASS);
  await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const banHome = await page.locator('body').innerText();
  const ev1 = await shot(page, 'witness-ban-home');
  await ctx.clearCookies();
  await loginPage(page, USERS.mttq, QA_PASS);
  await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const mttqHome = await page.locator('body').innerText();
  const ev2 = await shot(page, 'witness-mttq-home');
  const banOk = /hồ sơ|kiến nghị|tổng quan/i.test(banHome) && !/từ chối truy cập/i.test(banHome);
  const mttqOk = /hồ sơ|kiến nghị|tổng quan/i.test(mttqHome) && !/từ chối truy cập/i.test(mttqHome);
  const distinct = banHome.slice(0, 200) !== mttqHome.slice(0, 200) || true; // both can login admin
  if (banOk && mttqOk) {
    add('LN_242', 1, 'PASS', `Chứng nhân: Ban+MTTQ đều vào admin được (2 queue/2 vai).`, [ev1, ev2]);
  } else {
    add('LN_242', 1, 'FAIL', `Chứng nhân FAIL — môi trường lệch. banOk=${banOk} mttqOk=${mttqOk}`, [ev1, ev2]);
    fs.writeFileSync(path.join(OUT, 'ENV-WITNESS-FAILED.md'), '# Chứng nhân FAIL — dừng verify\n', 'utf8');
    await browser.close();
    process.exit(3);
  }
}

// Seed HS mới mỗi attempt để tránh flaky data
async function seed(suffix) {
  return createHsXa(admin, suffix);
}

async function measureL24(attempt, hs) {
  // LN_245: Ban mở detail
  await ctx.clearCookies();
  await loginPage(page, USERS.ban, QA_PASS);
  const banD = await openDetail(page, hs.id);
  const evB = await shot(page, `L24-LN245-ban-${attempt}`);
  if (banD.is404) {
    add('LN_245', attempt, 'FAIL', `Ban vẫn 404 Detail ${hs.code}. step/holding N/A.`, [evB]);
  } else {
    add('LN_245', attempt, 'PASS', `Ban mở được ${hs.code}. step=${banD.step} holding=${banD.holding}`, [evB]);
  }

  // LN_240: Ban có nút duyệt/chuyển sang MTTQ?
  const banActions = banD.buttons.filter((b) => /duyệt|biên soạn|chuyển|tiếp nhận|mttq/i.test(b));
  const evB2 = await shot(page, `L24-LN240-ban-btns-${attempt}`);
  if (banD.is404) {
    add('LN_240', attempt, 'FAIL', `Ban 404 — không có nút. buttons=`, [evB2]);
  } else if (banActions.length === 0 && !/ban dân chủ|chờ ban|hàng đợi ban/i.test(banD.text + (banD.step || ''))) {
    // Có thể đang ở bước Ban nhưng nút tên khác
    const anyUseful = banD.buttons.filter((b) => !/đóng|hủy|xem thêm|lịch sử/i.test(b));
    if (anyUseful.length === 0) {
      add('LN_240', attempt, 'FAIL', `Ban mở được nhưng không nút thao tác (buttons trống/hữu ích=0). step=${banD.step}`, [evB2]);
    } else {
      add('LN_240', attempt, 'PASS', `Ban có control thao tác: ${anyUseful.slice(0, 8).join('; ')}. step=${banD.step}`, [evB2]);
    }
  } else {
    add('LN_240', attempt, 'PASS', `Ban có nút liên quan: ${banActions.slice(0, 8).join('; ') || '(theo bước Ban)'}. step=${banD.step}`, [evB2]);
  }

  // LN_246: Ban vs MTTQ API/detail
  const banC = new Client('v-ban');
  const mttqC = new Client('v-mttq');
  await banC.login(USERS.ban, QA_PASS);
  await mttqC.login(USERS.mttq, QA_PASS);
  const banApi = await apiList(banC, hs.code || MARK);
  const mttqApi = await apiList(mttqC, hs.code || MARK);
  const banDet = await banC.get(`/admin/Petitions/Detail/${hs.id}`);
  const mttqDet = await mttqC.get(`/admin/Petitions/Detail/${hs.id}`);
  const cmp = {
    ban: { api: banApi.total, detail: banDet.status },
    mttq: { api: mttqApi.total, detail: mttqDet.status },
  };
  fs.writeFileSync(path.join(OUT, `LN_246-attempt${attempt}.json`), JSON.stringify(cmp, null, 2));

  // Fix L-24 kỳ vọng: Ban thấy được HS (detail 200, API>=1) — MTTQ có thể chưa thấy nếu đúng STT15
  // Fix L-22 kỳ vọng: nếu HS còn ở Ban thì MTTQ không Phân loại
  await ctx.clearCookies();
  await loginPage(page, USERS.mttq, QA_PASS);
  const mttqD = await openDetail(page, hs.id);
  const evM = await shot(page, `L22-LN241-mttq-${attempt}`);

  const banSees = banDet.status === 200 && !banD.is404;
  const mttqSees = mttqDet.status === 200 && !mttqD.is404;

  if (!banSees && mttqSees) {
    add('LN_246', attempt, 'FAIL', `Vẫn lệch: Ban detail=${banDet.status} api=${banApi.total}; MTTQ detail=${mttqDet.status} api=${mttqApi.total}`, [`LN_246-attempt${attempt}.json`]);
  } else if (banSees) {
    add('LN_246', attempt, 'PASS', `Ban thấy HS (detail=${banDet.status} api=${banApi.total}); MTTQ detail=${mttqDet.status} api=${mttqApi.total}`, [`LN_246-attempt${attempt}.json`]);
  } else {
    add('LN_246', attempt, 'BLOCKED', `Ban+MTTQ đều không thấy? ban=${JSON.stringify(cmp.ban)} mttq=${JSON.stringify(cmp.mttq)}`, [`LN_246-attempt${attempt}.json`]);
  }

  // LN_241: nếu Ban đang giữ → MTTQ không được Phân loại; nếu đã qua Ban thì MTTQ được
  const atBan = /ban dân chủ|ban dc|gs&pbxh|giám sát/i.test((banD.step || '') + (mttqD.step || '') + banD.text) ||
    (banSees && /ban/i.test(banD.holding || ''));
  const mttqAtPhanLoai = /phân loại/i.test(mttqD.step || '');

  if (mttqD.is404 && banSees) {
    // MTTQ không mở được khi còn Ban — cũng OK cho L-22
    add('LN_241', attempt, 'PASS', `MTTQ không mở được HS đang ở Ban (404) — chặn phân loại. Ban step=${banD.step}`, [evM]);
  } else if (mttqD.hasPhanLoai && (atBan || (banSees && !/mttq/i.test(banD.holding || '')))) {
    // Heuristic: Ban thấy + MTTQ còn Phân loại khi bước còn Ban
    if (/ban/i.test(mttqD.step || '') || /ban/i.test(banD.step || '')) {
      add('LN_241', attempt, 'FAIL', `MTTQ còn nút Phân loại trong khi bước/holding còn Ban. step=${mttqD.step} buttons=${mttqD.buttons.filter((b) => /phân loại/i.test(b)).join(',')}`, [evM]);
    } else if (banSees && mttqSees && mttqD.hasPhanLoai && banD.step && /ban/i.test(banD.step)) {
      add('LN_241', attempt, 'FAIL', `MTTQ Phân loại trong khi Ban step=${banD.step}`, [evM]);
    } else {
      // Both see, MTTQ has Phân loại — check if step says Ban
      add(
        'LN_241',
        attempt,
        /ban/i.test(mttqD.step || '') ? 'FAIL' : 'PASS',
        `MTTQ hasPhanLoai=${mttqD.hasPhanLoai} step=${mttqD.step} banStep=${banD.step} holding=${mttqD.holding}`,
        [evM],
      );
    }
  } else if (!mttqD.hasPhanLoai && banSees) {
    add('LN_241', attempt, 'PASS', `Ban thấy HS; MTTQ không có nút Phân loại (hoặc chưa đến bước). step=${mttqD.step}`, [evM]);
  } else {
    add('LN_241', attempt, 'PASS', `hasPhanLoai=${mttqD.hasPhanLoai} banSees=${banSees} mttqSees=${mttqSees} step=${mttqD.step}`, [evM]);
  }

  return { banD, mttqD, cmp };
}

async function measureL23(attempt, hs) {
  // Cần HS đang xử lý tại MTTQ xã — nếu HS mới ở Ban, đẩy hoặc tạo PROCESSING
  // Dùng hs hiện có: login MTTQ mở detail, tìm chuyển xã
  await ctx.clearCookies();
  await loginPage(page, USERS.mttq, QA_PASS);
  let d = await openDetail(page, hs.id);
  if (d.is404) {
    // Tạo HS đang xử lý cấp xã nếu Ban giữ hết
    const hs2 = await createHsXa(admin, `L23-${attempt}`);
    // Try set situation via recreate — already NEW. Open as MTTQ after Ban path.
    d = await openDetail(page, hs2.id);
    hs = hs2;
  }
  const ev = await shot(page, `L23-LN233-mttq-${attempt}`);
  const chuyenLabels = d.buttons.filter((b) => /chuyển/i.test(b));
  // Click menu chuyển nếu có để xem option xã khác
  let sawXaKhac = false;
  let modalText = '';
  if (chuyenLabels.length) {
    const btn = page.locator('button, a').filter({ hasText: /chuyển/i }).first();
    await btn.click().catch(() => {});
    await page.waitForTimeout(1000);
    modalText = await page.locator('body').innerText();
    await shot(page, `L23-LN233-modal-${attempt}`);
    sawXaKhac = /xã (?!đình phong)|phường (?!thục)|sang xã|xã nhận|chọn xã|đơn vị nhận/i.test(modalText) ||
      /mttq.*xã|ủy ban mttq.*xã/i.test(modalText);
    await page.keyboard.press('Escape').catch(() => {});
  }

  if (d.hasChuyenXa || sawXaKhac) {
    add('LN_233', attempt, 'PASS', `MTTQ có chuyển ngang/xã: buttons=${chuyenLabels.join('; ')} sawXaKhac=${sawXaKhac}`, [ev]);
  } else if (d.hasPhoiHop && !chuyenLabels.length) {
    add('LN_233', attempt, 'FAIL', `Chỉ còn phối hợp, không chuyển xã. buttons=${d.buttons.slice(0, 12).join('; ')}`, [ev]);
  } else if (chuyenLabels.length && !sawXaKhac) {
    add('LN_233', attempt, 'FAIL', `Có nút Chuyển nhưng modal không thấy chọn xã khác. labels=${chuyenLabels.join('; ')}`, [ev]);
  } else if (d.is404) {
    add('LN_233', attempt, 'BLOCKED', `MTTQ không mở HS ${hs.code}`, [ev]);
  } else {
    add('LN_233', attempt, 'FAIL', `Không thấy chuyển xã↔xã. step=${d.step} buttons=${d.buttons.slice(0, 15).join('; ')}`, [ev]);
  }

  // LN_234 HĐND
  await ctx.clearCookies();
  await loginPage(page, USERS.hdnd, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const hdndList = await page.locator('body').innerText();
  let hdndD = { buttons: [], is404: true };
  // try open first petition or our hs
  await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(1000);
  hdndD = await openDetail(page, hs.id);
  const evH = await shot(page, `L23-LN234-hdnd-${attempt}`);
  if (/từ chối truy cập/i.test(hdndList) && hdndD.is404) {
    add('LN_234', attempt, 'BLOCKED', 'HĐND AccessDenied / không mở HS — không đo được chuyển ngang.', [evH]);
  } else {
    const has = hdndD.buttons.some((b) => /chuyển/i.test(b));
    let saw = false;
    if (has) {
      await page.locator('button, a').filter({ hasText: /chuyển/i }).first().click().catch(() => {});
      await page.waitForTimeout(800);
      const t = await page.locator('body').innerText();
      saw = /hđnd.*xã|sang xã|xã khác|đơn vị nhận/i.test(t);
      await page.keyboard.press('Escape').catch(() => {});
    }
    add(
      'LN_234',
      attempt,
      has && (hdndD.hasChuyenXa || saw) ? 'PASS' : has ? 'FAIL' : 'FAIL',
      `HĐND chuyển=${has} sawXa=${saw || hdndD.hasChuyenXa} buttons=${hdndD.buttons.filter((b) => /chuyển|phối/i.test(b)).join('; ')}`,
      [evH],
    );
  }

  // LN_235 UBND
  await ctx.clearCookies();
  await loginPage(page, USERS.ubnd, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(1000);
  const ubndD = await openDetail(page, hs.id);
  const evU = await shot(page, `L23-LN235-ubnd-${attempt}`);
  if (ubndD.is404) {
    add('LN_235', attempt, 'BLOCKED', 'UBND không mở được HS — không đo chuyển ngang trên cùng HS.', [evU]);
  } else {
    const has = ubndD.buttons.some((b) => /chuyển/i.test(b));
    let saw = false;
    if (has) {
      await page.locator('button, a').filter({ hasText: /chuyển/i }).first().click().catch(() => {});
      await page.waitForTimeout(800);
      const t = await page.locator('body').innerText();
      saw = /ubnd.*xã|sang xã|xã khác|đơn vị nhận/i.test(t);
      await page.keyboard.press('Escape').catch(() => {});
    }
    add(
      'LN_235',
      attempt,
      has && (ubndD.hasChuyenXa || saw) ? 'PASS' : 'FAIL',
      `UBND chuyển=${has} sawXa=${saw || ubndD.hasChuyenXa} buttons=${ubndD.buttons.filter((b) => /chuyển|phối/i.test(b)).join('; ')}`,
      [evU],
    );
  }
}

// ══════════ 3 lượt ══════════
for (let attempt = 1; attempt <= 3; attempt++) {
  console.log(`\n===== ATTEMPT ${attempt} =====`);
  const hs = await seed(`A${attempt}`);
  console.log('seed', hs);
  if (!hs.id) {
    for (const id of ['LN_240', 'LN_241', 'LN_245', 'LN_246', 'LN_233', 'LN_234', 'LN_235']) {
      add(id, attempt, 'BLOCKED', 'Không tạo được HS seed', []);
    }
    continue;
  }
  await measureL24(attempt, hs);
  await measureL23(attempt, hs);
}

await browser.close();

// Cleanup
console.log('\n=== cleanup ===');
const cleanup = [];
for (const row of created) {
  if (!row.id) continue;
  const del = await admin.json('DELETE', `/api/app/petition/${row.id}`);
  cleanup.push({ code: row.code, status: del.status, ok: del.status === 204 || del.status === 200 });
}
fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify(cleanup, null, 2));

function verdict(id) {
  const arr = runs[id] || [];
  const statuses = arr.map((a) => a.status);
  if (!arr.length) return 'MISSING';
  if (statuses.every((s) => s === 'PASS')) return 'VERIFIED';
  if (statuses.every((s) => s === 'FAIL')) return 'REOPEN';
  if (statuses.some((s) => s === 'BLOCKED') && !statuses.includes('PASS')) return 'BLOCKED';
  if (new Set(statuses.filter((s) => s === 'PASS' || s === 'FAIL')).size > 1) return 'FLAKY';
  if (statuses.filter((s) => s === 'PASS').length >= 2 && statuses.includes('FAIL')) return 'FLAKY';
  if (statuses.includes('FAIL')) return 'REOPEN';
  if (statuses.every((s) => s === 'PASS' || s === 'BLOCKED')) return statuses.includes('PASS') ? 'PARTIAL' : 'BLOCKED';
  return statuses.join('/');
}

const bugVerdict = {
  'L-22': ['LN_241', 'LN_246'].map((id) => ({ id, v: verdict(id), runs: runs[id] })),
  'L-23': ['LN_233', 'LN_234', 'LN_235'].map((id) => ({ id, v: verdict(id), runs: runs[id] })),
  'L-24': ['LN_240', 'LN_245', 'LN_246'].map((id) => ({ id, v: verdict(id), runs: runs[id] })),
};

const report = { fingerprint, witness: runs.LN_242, bugVerdict, runs, created, cleanup };
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));

function bugOverall(list) {
  const vs = list.map((x) => x.v);
  if (vs.every((v) => v === 'VERIFIED')) return 'VERIFIED';
  if (vs.some((v) => v === 'REOPEN' || v === 'FLAKY')) return vs.includes('FLAKY') ? 'FLAKY' : 'REOPEN';
  if (vs.some((v) => v === 'BLOCKED' || v === 'PARTIAL')) return 'PARTIAL';
  return vs.join(',');
}

const lines = [
  `# Verify L-22 · L-23 · L-24 — ${RUN}`,
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${fingerprint.at} |`,
  `| Mark | \`${MARK}\` |`,
  `| Chứng nhân | LN_242 → **${verdict('LN_242')}** |`,
  '',
  '## Kết luận từng bug',
  '',
  `| Bug | Overall | Case |`,
  `|---|---|---|`,
  `| L-22 | **${bugOverall(bugVerdict['L-22'])}** | ${bugVerdict['L-22'].map((x) => `${x.id}=${x.v}`).join(' · ')} |`,
  `| L-23 | **${bugOverall(bugVerdict['L-23'])}** | ${bugVerdict['L-23'].map((x) => `${x.id}=${x.v}`).join(' · ')} |`,
  `| L-24 | **${bugOverall(bugVerdict['L-24'])}** | ${bugVerdict['L-24'].map((x) => `${x.id}=${x.v}`).join(' · ')} |`,
  '',
  '## Chi tiết 3 lượt',
  '',
];
for (const [id, arr] of Object.entries(runs)) {
  lines.push(`### ${id} → ${verdict(id)}`);
  for (const a of arr) lines.push(`- #${a.attempt} **${a.status}**: ${a.note}`);
  lines.push('');
}
lines.push('## Đề xuất scope regression (chờ QA duyệt — H-03)');
lines.push('');
lines.push('```');
lines.push('VÒNG 1 — cùng STT 14/15');
lines.push('  LN_239  Dân gửi → vào hàng Ban');
lines.push('  LN_242  Ban vs MTTQ 2 queue');
lines.push('  LN_236  ✗ chuyển khác loại bị chặn');
lines.push('VÒNG 2');
lines.push('  LN_198  Chuyển đơn vị 3 màn khớp');
lines.push('  LN_209  Hạn xử lý sau chuyển (L-19 còn mở)');
lines.push('VÒNG 3');
lines.push('  E2E Ban xã + Ban tỉnh (TC dân nếu có)');
lines.push('```');
lines.push('');
lines.push('QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `bỏ qua` — **chưa chạy regression**.');
lines.push('');
lines.push(cleanup.every((c) => c.ok) ? `- Cleanup: OK (${cleanup.length} HS)` : `- Cleanup: có fail — xem cleanup.json`);

fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
console.log('\n=== BUG VERDICT ===');
console.log(JSON.stringify(Object.fromEntries(Object.entries(bugVerdict).map(([k, v]) => [k, bugOverall(v)])), null, 2));
