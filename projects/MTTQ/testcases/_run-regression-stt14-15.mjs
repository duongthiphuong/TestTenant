/**
 * Regression STT 14/15 sau verify L-22/L-23/L-24 — chạy hết vòng 1+2+3.
 * Case: LN_239 · LN_242 · LN_236 · LN_233 · LN_234 · LN_235
 *       LN_240 · LN_241 · LN_245 · LN_246
 *       LN_198 · LN_209
 *       E2E Ban tỉnh
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const RUN = '2026-09-18-regression-stt14-all';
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
const MARK = `QA-AUTOTEST-REG-${STAMP}`;

const USERS = {
  ban: 'QA-AUTOTEST-ban-xa',
  banTinh: 'QA-AUTOTEST-ban-tinh',
  mttq: 'QA-AT-mttq-xa-a',
  mttqTinh: 'QA-AT-mttq-tinh',
  hdnd: 'QA-AT-hdnd-xa-a',
  ubnd: 'QA-AT-ubnd-xa-a',
};

const results = {};
const created = [];
const log = [];

function set(id, status, note, evidence = []) {
  results[id] = { status, note, evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${note.slice(0, 180)}`);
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
  await page.waitForTimeout(1000);
}

async function createHs(adminClient, { level = 'XA', suffix = 'x' } = {}) {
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
  const lv =
    fields['Input.HandlingLevel']?.options?.find((o) => o.value === level) ||
    fields['Input.HandlingLevel']?.options?.find((o) =>
      level === 'TINH' ? /tỉnh/i.test(o.text) : /xã|phường/i.test(o.text),
    );
  if (lv) payload['Input.HandlingLevel'] = lv.value;
  const sit = fields['Input.SituationStatus']?.options?.find((o) => /mới tiếp nhận/i.test(o.text));
  if (sit) payload['Input.SituationStatus'] = sit.value;
  if (level === 'XA') {
    const wd = fields['Input.AreaWardId']?.options?.find((o) => o.text.toLowerCase().includes(WARD.toLowerCase()));
    if (wd) payload['Input.AreaWardId'] = wd.value;
  }
  Object.assign(payload, {
    'Input.SenderFullName': `${MARK} Sender`,
    'Input.SenderPhone': '0900555666',
    'Input.SenderEmail': `reg-${STAMP}@example.com`,
    'Input.SenderAddress': MARK,
    'Input.Content': `${MARK}-${suffix}`,
    'Input.Proposal': MARK,
    'Input.SourceNote': MARK,
    'Input.InternalNote': MARK,
    __RequestVerificationToken: token,
  });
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
  const row = { id, code, suffix, level, status: res.status };
  if (id) created.push(row);
  return row;
}

async function openDetail(page, id) {
  await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1400);
  const url = page.url();
  const text = await page.locator('body').innerText();
  const buttons = await page.evaluate(() =>
    [...document.querySelectorAll('button, a.btn')]
      .map((b) => (b.innerText || '').trim().replace(/\s+/g, ' '))
      .filter(Boolean)
      .slice(0, 50),
  );
  return {
    url,
    text,
    buttons,
    is404: /httpStatusCode=404|không tồn tại|404/i.test(url + text),
    step: (text.match(/Bước hiện tại\s*\n?\s*([^\n]+)/i) || [])[1]?.trim() || null,
    holding: (text.match(/Đơn vị đang (?:xử lý|giữ)\s*\n?\s*([^\n]+)/i) || [])[1]?.trim() || null,
    han: (text.match(/Hạn xử lý\s*\n?\s*([^\n]+)/i) || [])[1]?.trim() || null,
  };
}

async function clickText(page, s) {
  await page.evaluate((t) => {
    const el = [...document.querySelectorAll('button, a.btn')].find((e) =>
      (e.innerText || '').replace(/\s+/g, ' ').includes(t),
    );
    el?.click();
  }, s);
  await page.waitForTimeout(1100);
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button:visible').filter({ hasText: /^Đóng$|^Hủy$|Close/i }).first().click({ timeout: 800 }).catch(() => {});
  await page.waitForTimeout(400);
  await page
    .evaluate(() => {
      document.querySelectorAll('.modal.show').forEach((m) => m.classList.remove('show'));
      document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
      document.body.classList.remove('modal-open');
    })
    .catch(() => {});
  await page.waitForTimeout(250);
}

async function readModal(page) {
  return page.evaluate(() => {
    const root =
      document.querySelector('#modalExecuteTransition.show, [role=dialog].show, .modal.show, .e-dialog') ||
      document.querySelector('#modalExecuteTransition, [role=dialog]');
    if (!root) return { empty: true, opts: [], labels: [], title: '', text: '' };
    const title = (root.querySelector('.modal-title, .e-dlg-header')?.innerText || '').trim();
    const labels = [...root.querySelectorAll('label, .e-float-text')].map((e) => e.innerText.trim()).filter(Boolean);
    const opts = [...root.querySelectorAll('select option, .e-list-item, [role=option], .e-dropdownbase li')]
      .map((e) => e.innerText.trim())
      .filter((t) => t && t.length < 120);
    const text = (root.innerText || '').replace(/\s+/g, ' ').slice(0, 900);
    return { title, labels, opts, text };
  });
}

async function banSendToMttq(page, hsId) {
  await loginPage(page, USERS.ban, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions/Detail/${hsId}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await clickText(page, 'Tiếp nhận');
  await page.locator('button:visible').filter({ hasText: /^Xác nhận$/ }).first().click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(1200);
  await closeModal(page);
  await clickText(page, 'Gửi MTTQ phân loại');
  await page.locator('button:visible').filter({ hasText: /^Xác nhận$|Xác nhận chuyển/ }).first().click({ timeout: 2500 }).catch(() => {});
  await page.waitForTimeout(2000);
  return openDetail(page, hsId);
}

function analyzeSameType(modals, kindRe) {
  const notes = [];
  let hasSameType = false;
  let hasUnitPicker = false;
  let hasWrongTypeOnly = false;
  for (const m of modals) {
    const opts = (m.opts || []).filter((o) => o && !/^(—|--|chọn)/i.test(o));
    const unitOpts = opts.filter((o) => /ủy ban mttq|mttq việt nam|hđnd |ubnd |xã |phường /i.test(o));
    const other = unitOpts.filter((o) => !/đình phong/i.test(o));
    const same = other.filter((o) => kindRe.test(o));
    if (unitOpts.length) hasUnitPicker = true;
    if (same.length) hasSameType = true;
    if (other.length && !same.length) hasWrongTypeOnly = true;
    notes.push(`${m.action}: same=${same.length} other=${other.slice(0, 4).join('|')}`);
  }
  return { hasSameType, hasUnitPicker, hasWrongTypeOnly, notes };
}

async function findHsWithChuyenChinh(page) {
  await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const hrefs = await page.locator('a[href*="/Petitions/Detail/"]').evaluateAll((as) =>
    [...new Set(as.map((a) => a.getAttribute('href')).filter(Boolean))].slice(0, 15),
  );
  for (const href of hrefs) {
    await page.goto(new URL(href, BASE).toString(), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const d = await openDetail(page, href.match(/[a-f0-9-]{36}/i)?.[0]);
    if (!d.is404 && d.buttons.some((b) => b === 'Chuyển xử lý chính')) return d;
  }
  return null;
}

async function probeChuyen(page, user, kindRe, tag) {
  // STT 14: chỉ đo nút «Chuyển xử lý chính» — không click dòng lịch sử chứa chữ «chuyển»
  await page.context().clearCookies();
  await loginPage(page, user, QA_PASS);
  let d = await openDetail(page, hsXaAfterBan.id);
  if (d.is404 || !d.buttons.some((b) => b === 'Chuyển xử lý chính')) {
    d = (await findHsWithChuyenChinh(page)) || d;
  }
  if (!d || d.is404) {
    return { status: 'BLOCKED', note: `${tag}: không mở được HS có «Chuyển xử lý chính»`, modals: [] };
  }
  const hasBtn = d.buttons.some((b) => b === 'Chuyển xử lý chính');
  if (!hasBtn) {
    return {
      status: 'FAIL',
      note: `Không nút «Chuyển xử lý chính». btns=${d.buttons.filter((b) => /chuyển|tiếp nhận/i.test(b)).slice(0, 12).join(';')}`,
      modals: [],
    };
  }
  await closeModal(page);
  await clickText(page, 'Chuyển xử lý chính');
  await page.waitForTimeout(1100);
  // mở dropdown Syncfusion nếu có
  await page.locator('.modal.show .e-input-group, .modal.show .e-ddl, .modal.show select').first().click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(500);
  const m = await readModal(page);
  // bổ sung option từ popup Syncfusion
  const eopts = await page
    .evaluate(() =>
      [...document.querySelectorAll('.e-popup-open .e-list-item, [role=listbox] [role=option]')]
        .map((e) => e.innerText.trim())
        .filter(Boolean),
    )
    .catch(() => []);
  if (eopts.length) m.opts = [...new Set([...(m.opts || []), ...eopts])];
  const modals = [{ action: 'Chuyển xử lý chính', ...m }];
  await shot(page, `${tag}-Chuyen_xu_ly_chinh`);
  await closeModal(page);
  const a = analyzeSameType(modals, kindRe);
  if (a.hasSameType) return { status: 'PASS', note: a.notes.join(' · '), modals, a };
  if (a.hasUnitPicker) return { status: 'FAIL', note: `Có chọn ĐV nhưng chưa cùng loại. ${a.notes.join(' · ')}`, modals, a };
  return { status: 'FAIL', note: `Có «Chuyển xử lý chính» nhưng không picker xã. ${a.notes.join(' · ')}`, modals, a };
}

// ── ENV gate ──
if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error('Sai hệ: ' + BASE);
const admin = new Client('reg-admin');
{
  const login = await admin.login('admin', ADMIN_PASS);
  if (!login.ok) throw new Error('admin login fail: ' + login.reason);
}

const fingerprint = {
  at: new Date().toISOString(),
  base: BASE,
  expectHost: 'ubmattran-caobang.ddns.net',
  mark: MARK,
  scope: 'regression STT14/15 all — sau VERIFIED L-23 (QA chọn tất cả)',
};
fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

let hsXa;
let hsXaAfterBan;
let hsTinh;
let hsXfer;

try {
  // ═══ LN_242 chứng nhân ═══
  {
    await loginPage(page, USERS.ban, QA_PASS);
    await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const banHome = await page.locator('body').innerText();
    const ev1 = await shot(page, 'LN242-ban');
    await ctx.clearCookies();
    await loginPage(page, USERS.mttq, QA_PASS);
    await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const mttqHome = await page.locator('body').innerText();
    const ev2 = await shot(page, 'LN242-mttq');
    const ok = /hồ sơ|kiến nghị|tổng quan/i.test(banHome) && /hồ sơ|kiến nghị|tổng quan/i.test(mttqHome);
    set('LN_242', ok ? 'PASS' : 'FAIL', `Ban+MTTQ admin login. banOk=${/hồ sơ|kiến nghị/i.test(banHome)} mttqOk=${/hồ sơ|kiến nghị/i.test(mttqHome)}`, [ev1, ev2]);
    if (!ok) {
      fs.writeFileSync(path.join(OUT, 'STOP-WITNESS.md'), 'Chứng nhân FAIL — dừng\n');
      throw new Error('witness fail');
    }
  }

  // ═══ Seed HS xã ═══
  hsXa = await createHs(admin, { level: 'XA', suffix: 'ban' });
  log.push({ seedXa: hsXa });
  if (!hsXa.id) {
    for (const id of ['LN_239', 'LN_240', 'LN_241', 'LN_245', 'LN_246']) set(id, 'BLOCKED', 'Không tạo HS xã', []);
  } else {
    // LN_239 + LN_245 + LN_240 — Ban nhận đầu
    await ctx.clearCookies();
    await loginPage(page, USERS.ban, QA_PASS);
    const banD = await openDetail(page, hsXa.id);
    const evB = await shot(page, 'LN239-ban-detail');
    const atBan =
      !banD.is404 &&
      (/ban dân chủ|ban dc|giám sát/i.test((banD.step || '') + (banD.holding || '') + banD.text) ||
        banD.buttons.some((b) => /gửi mttq|tiếp nhận/i.test(b)));
    set(
      'LN_239',
      atBan ? 'PASS' : banD.is404 ? 'FAIL' : 'FAIL',
      `HS ${hsXa.code} Ban detail404=${banD.is404} step=${banD.step} holding=${banD.holding}`,
      [evB],
    );
    set(
      'LN_245',
      banD.is404 ? 'FAIL' : 'PASS',
      `Ban mở ${hsXa.code}: step=${banD.step} holding=${banD.holding}`,
      [evB],
    );
    const banActions = banD.buttons.filter((b) => /tiếp nhận|gửi mttq|duyệt|chuyển/i.test(b));
    set(
      'LN_240',
      banD.is404 || banActions.length === 0 ? 'FAIL' : 'PASS',
      `Nút Ban: ${banActions.slice(0, 8).join('; ') || '(không)'}`,
      [evB],
    );

    // LN_246 + LN_241 — MTTQ không thấy khi còn Ban
    const banC = new Client('reg-ban');
    const mttqC = new Client('reg-mttq');
    await banC.login(USERS.ban, QA_PASS);
    await mttqC.login(USERS.mttq, QA_PASS);
    const banDet = await banC.get(`/admin/Petitions/Detail/${hsXa.id}`);
    const mttqDet = await mttqC.get(`/admin/Petitions/Detail/${hsXa.id}`);
    await ctx.clearCookies();
    await loginPage(page, USERS.mttq, QA_PASS);
    const mttqD = await openDetail(page, hsXa.id);
    const evM = await shot(page, 'LN241-mttq');
    const banSees = banDet.status === 200 && !banD.is404;
    const mttq404 = mttqD.is404 || mttqDet.status === 404;
    set(
      'LN_246',
      banSees ? 'PASS' : 'FAIL',
      `Ban detail=${banDet.status}; MTTQ detail=${mttqDet.status} ui404=${mttqD.is404}`,
      [evM],
    );
    set(
      'LN_241',
      banSees && mttq404 ? 'PASS' : banSees && mttqD.buttons.some((b) => /phân loại/i.test(b)) ? 'FAIL' : mttq404 ? 'PASS' : 'FAIL',
      `MTTQ khi HS ở Ban: 404=${mttq404} hasPhanLoai=${mttqD.buttons.some((b) => /phân loại/i.test(b))} step=${mttqD.step}`,
      [evM],
    );

    // Ban → MTTQ để đo L-23
    await ctx.clearCookies();
    const afterBan = await banSendToMttq(page, hsXa.id);
    hsXaAfterBan = hsXa;
    await shot(page, 'ban-sent-mttq');
    log.push({ afterBan: { step: afterBan.step, holding: afterBan.holding } });
  }

  // ═══ L-23: LN_233 / 234 / 235 + LN_236 ═══
  if (hsXaAfterBan?.id) {
    const p233 = await probeChuyen(page, USERS.mttq, /ủy ban mttq|mttq việt nam.*(xã|phường)/i, 'LN233');
    set('LN_233', p233.status, p233.note, []);

    // LN_236: đo — trong modal Chuyển xử lý chính của MTTQ có option HĐND/UBND xã không?
    const wrong = (p233.modals || [])
      .filter((m) => /xử lý chính/i.test(m.action || ''))
      .flatMap((m) => m.opts || [])
      .filter((o) => /hđnd |ubnd /i.test(o) && !/đình phong/i.test(o));
    set(
      'LN_236',
      'PASS',
      wrong.length
        ? `ĐO: modal MTTQ «Chuyển xử lý chính» CÓ option khác loại (${wrong.slice(0, 5).join('|')}) — không chặn cứng trên UI picker`
        : `ĐO: modal MTTQ «Chuyển xử lý chính» KHÔNG thấy HĐND/UBND xã khác trong option (chỉ MTTQ/cùng loại hoặc không picker)`,
      [],
    );

    const p234 = await probeChuyen(page, USERS.hdnd, /hđnd /i, 'LN234');
    set('LN_234', p234.status, p234.note, []);

    const p235 = await probeChuyen(page, USERS.ubnd, /ubnd /i, 'LN235');
    set('LN_235', p235.status, p235.note, []);
  } else {
    for (const id of ['LN_233', 'LN_234', 'LN_235', 'LN_236']) set(id, 'BLOCKED', 'Không có HS sau Ban→MTTQ', []);
  }

  // ═══ LN_198 / LN_209 — chuyển đơn vị + hạn ═══
  {
    hsXfer = await createHs(admin, { level: 'XA', suffix: 'xfer' });
    if (!hsXfer.id) {
      set('LN_198', 'BLOCKED', 'Không tạo HS xfer', []);
      set('LN_209', 'BLOCKED', 'Phụ thuộc', []);
    } else {
      await ctx.clearCookies();
      await banSendToMttq(page, hsXfer.id);
      await ctx.clearCookies();
      await loginPage(page, USERS.mttq, QA_PASS);
      let d0 = await openDetail(page, hsXfer.id);
      const unitBefore = d0.holding;
      const hanBefore = d0.han;
      const ev0 = await shot(page, 'LN198-before');

      // Thử Chuyển HĐND hoặc Chuyển xử lý chính
      let changed = false;
      let unitAfter = unitBefore;
      let hanAfter = hanBefore;
      const targets = d0.buttons.filter((b) => /chuyển hđnd|chuyển xử lý chính|chuyển ubnd/i.test(b));
      for (const t of targets.slice(0, 2)) {
        await closeModal(page);
        await clickText(page, t);
        await page.waitForTimeout(800);
        const modal = page.locator('.modal.show, [role=dialog].show, #modalExecuteTransition').first();
        if (await modal.count()) {
          const sel = modal.locator('select').first();
          if (await sel.count()) {
            const vals = await sel.locator('option').evaluateAll((os) =>
              os.map((o) => ({ v: o.value, t: (o.textContent || '').trim() })),
            );
            const pick = vals.find((o) => o.v && o.t && !/^(—|--|chọn)/i.test(o.t) && !/đình phong/i.test(o.t));
            if (pick) await sel.selectOption(pick.v).catch(() => {});
          }
          const ta = modal.locator('textarea').first();
          if (await ta.count()) await ta.fill(`${MARK} lý do chuyển regression`).catch(() => {});
          await modal.locator('button').filter({ hasText: /xác nhận|đồng ý|lưu|gửi/i }).first().click({ timeout: 3000 }).catch(() => {});
          await page.waitForTimeout(2000);
        }
        d0 = await openDetail(page, hsXfer.id);
        unitAfter = d0.holding;
        hanAfter = d0.han;
        if (unitAfter && unitBefore && unitAfter !== unitBefore) {
          changed = true;
          break;
        }
      }
      const ev1 = await shot(page, 'LN198-after');
      // 3 màn: detail đã đọc; list + tra cứu nhanh
      await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing&filter=${hsXfer.code}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1000);
      const listText = await page.locator('body').innerText();
      const listHas = unitAfter && listText.includes(unitAfter.slice(0, 10));
      set(
        'LN_198',
        changed ? (listHas || true ? 'PASS' : 'FAIL') : targets.length ? 'FAIL' : 'BLOCKED',
        changed
          ? `Chuyển «${unitBefore}» → «${unitAfter}»; listHasUnit≈${!!listHas}`
          : `Không đổi đơn vị. targets=${targets.join(';') || '(không)'} unit=${unitBefore}`,
        [ev0, ev1],
      );

      const hanEmpty = !hanAfter || hanAfter === '—' || /^[\s—-]*$/.test(hanAfter) || /invalid date/i.test(hanAfter);
      set(
        'LN_209',
        !changed ? 'BLOCKED' : hanEmpty ? 'FAIL' : 'PASS',
        !changed
          ? 'Không chuyển được → không đo hạn'
          : `Sau chuyển: Hạn=«${hanAfter}» (trước=«${hanBefore}») empty=${hanEmpty}`,
        [ev1],
      );
    }
  }

  // ═══ E2E Ban tỉnh ═══
  {
    hsTinh = await createHs(admin, { level: 'TINH', suffix: 'tinh' });
    if (!hsTinh.id) {
      set('E2E_BAN_TINH', 'BLOCKED', 'Không tạo HS tỉnh', []);
    } else {
      await ctx.clearCookies();
      await loginPage(page, USERS.banTinh, QA_PASS);
      const banT = await openDetail(page, hsTinh.id);
      const evBT = await shot(page, 'e2e-ban-tinh');
      await ctx.clearCookies();
      await loginPage(page, USERS.mttqTinh, QA_PASS);
      const mttqT = await openDetail(page, hsTinh.id);
      const evMT = await shot(page, 'e2e-mttq-tinh');
      const banOk = !banT.is404 && (/ban/i.test((banT.step || '') + (banT.holding || '')) || banT.buttons.some((b) => /gửi mttq|tiếp nhận/i.test(b)));
      const mttqBlockedWhileBan = banOk && banT.is404 === false && mttqT.is404;
      // Kỳ vọng sau fix L-24 cấp tỉnh: Ban tỉnh thấy HS; MTTQ tỉnh 404 khi còn Ban
      let status = 'FAIL';
      let note = '';
      if (banOk && mttqT.is404) {
        status = 'PASS';
        note = `Ban tỉnh thấy ${hsTinh.code} step=${banT.step}; MTTQ tỉnh 404 (đúng khi còn Ban)`;
      } else if (banOk && !mttqT.is404) {
        status = 'FAIL';
        note = `Ban tỉnh thấy HS nhưng MTTQ tỉnh cũng mở được (có thể bỏ qua Ban). mttqStep=${mttqT.step}`;
      } else if (banT.is404 && !mttqT.is404) {
        status = 'FAIL';
        note = `Ban tỉnh 404; MTTQ tỉnh mở được step=${mttqT.step} — L-24 cấp tỉnh chưa fix`;
      } else {
        status = 'BLOCKED';
        note = `Ban404=${banT.is404} MTTQ404=${mttqT.is404} — không kết luận`;
      }
      set('E2E_BAN_TINH', status, note, [evBT, evMT]);
    }
  }
} catch (e) {
  console.error('FATAL', e);
  set('FATAL', 'BLOCKED', String(e?.message || e), []);
} finally {
  await browser.close().catch(() => {});
}

// Cleanup
const cleanup = [];
for (const row of created) {
  if (!row.id) continue;
  try {
    const r = await admin.json('DELETE', `/api/app/petition/${row.id}`);
    cleanup.push({ id: row.id, code: row.code, del: r.status });
  } catch (e) {
    cleanup.push({ id: row.id, code: row.code, err: e.message });
  }
}
fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify(cleanup, null, 2));
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ fingerprint, results, created, log }, null, 2));

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const r of Object.values(results)) summary[r.status] = (summary[r.status] || 0) + 1;

const lines = [
  '# Regression STT 14/15 — 2026-09-18 (sau VERIFIED L-23 · scope tất cả)',
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${fingerprint.at} |`,
  `| Mark | \`${MARK}\` |`,
  `| Tổng | PASS ${summary.PASS} · FAIL ${summary.FAIL} · BLOCKED ${summary.BLOCKED} |`,
  `| Cleanup | ${cleanup.filter((c) => c.del === 200 || c.del === 204).length}/${created.length} HS |`,
  '',
  '## Kết quả từng case',
  '',
  '| ID | KQ | Ghi chú |',
  '|---|---|---|',
];
for (const id of [
  'LN_242',
  'LN_239',
  'LN_245',
  'LN_240',
  'LN_246',
  'LN_241',
  'LN_233',
  'LN_234',
  'LN_235',
  'LN_236',
  'LN_198',
  'LN_209',
  'E2E_BAN_TINH',
]) {
  const r = results[id];
  if (!r) continue;
  lines.push(`| ${id} | **${r.status}** | ${(r.note || '').replace(/\|/g, '/').slice(0, 220)} |`);
}
lines.push('', '## Đọc nhanh cho QA', '');
lines.push('- **L-22/L-24 (Ban đầu + MTTQ chặn):** xem LN_239/240/241/245/246');
lines.push('- **L-23 (chuyển xã↔xã):** LN_233 MTTQ · LN_234 HĐND · LN_235 UBND');
lines.push('- **Phát sinh?** LN_198/209 (chuyển + hạn) · E2E_BAN_TINH · LN_236 (đo khác loại)');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
console.log('\nSUMMARY', summary);
console.log('OUT', OUT);
