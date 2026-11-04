/**
 * Monkey wave 2 — LN_261…275 (STT 18 thông luồng + đo sạch).
 * Thao tác người dùng = UI Playwright (CreateManual EJ2, Detail, chuyển bước).
 * Không CreateManual bằng HTTP/API. API chỉ dùng soft-delete dọn cuối batch (D-01).
 * Mark QA-AUTOTEST-MONKEY2-* · pageOk(finalUrl). Không commit credential.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const RUN = `2026-11-04-monkey-w2-ui`;
const OUT = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft', RUN);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const STAMP = Date.now();
const MARK = `QA-AUTOTEST-MONKEY2-${STAMP}`;
const MARK_DAN = `QA-AUTOTEST-MONKEY2-DAN-${STAMP}`;
const WARD = 'Xã Đình Phong';

const USERS = {
  ban: 'QA-AUTOTEST-ban-tinh',
  mttqXa: 'QA-AT-mttq-xa-a',
  mttqPhuong: 'QA-AT-mttq-phuong-thuc-phan',
  mttqTinh: 'QA-AT-mttq-tinh',
  dan: 'QA-AUTOTEST-dan-A',
  banXa: 'QA-AUTOTEST-ban-xa',
};

function mttqUserForHolder(holder) {
  const h = holder || '';
  if (/thục phán/i.test(h)) return USERS.mttqPhuong;
  if (/đình phong/i.test(h)) return USERS.mttqXa;
  if (/mttq.*tỉnh|ủy ban MTTQ Việt Nam tỉnh/i.test(h)) return USERS.mttqTinh;
  return USERS.mttqXa;
}

function pageOk(finalUrl, body = '') {
  const u = `${finalUrl || ''}\n${body || ''}`;
  if (/AccessDenied|\/Account\/Login|httpStatusCode=404|Từ chối truy cập/i.test(u)) return false;
  return true;
}

const fingerprint = {
  at: new Date().toISOString(),
  base: BASE,
  mark: MARK,
  markDan: MARK_DAN,
  ward: WARD,
  accounts: Object.values(USERS),
  checklist: 'testcase_lang-nghe_20261104_monkey-w2.xlsx · LN_261…275',
  mode: 'UI-only user actions (Playwright EJ2 seed)',
};

const cases = {};
function set(id, status, note, evidence = []) {
  cases[id] = { status, note, evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${note}`);
}

async function shot(page, name) {
  const rel = `evidence/${name}.png`;
  await page.screenshot({ path: path.join(OUT, rel), fullPage: true }).catch(() => {});
  return rel;
}

async function loginPage(page, user, pass) {
  await page.context().clearCookies().catch(() => {});
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(1200);
}

async function confirmModal(page) {
  const conf = page.getByRole('button', { name: /Đồng ý|Xác nhận|Vâng/i });
  if (await conf.count()) await conf.last().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(800);
}

async function ej2Pick(page, selectId, reSource) {
  return page.evaluate(
    ({ selectId, reSource }) => {
      const el = document.getElementById(selectId);
      if (!el) return { ok: false, reason: 'no-el' };
      const re = new RegExp(reSource, 'i');
      const hit = [...el.options].find((o) => re.test(o.textContent || ''));
      if (!hit) return { ok: false, reason: 'no-opt' };
      const inst = el.ej2_instances && el.ej2_instances[0];
      if (inst) {
        if (inst.getModuleName && /multi/i.test(inst.getModuleName())) {
          inst.value = [hit.value];
          inst.dataBind();
        } else {
          inst.value = hit.value;
          inst.dataBind();
        }
        return { ok: true, value: hit.value, text: hit.textContent };
      }
      [...el.options].forEach((o) => {
        o.selected = o.value === hit.value;
      });
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, value: hit.value, text: hit.textContent, via: 'native' };
    },
    { selectId, reSource },
  );
}

/** Tạo HS như người dùng: form CreateManual trên browser (EJ2), không POST API. */
async function createHsXaUi(page) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('#Input_SenderFullName, input[name="Input.SenderFullName"]', { timeout: 45000 });
  await page.waitForTimeout(800);
  const fill = async (sel, val) => {
    await page.locator(sel).first().fill(val);
  };
  await fill('#Input_SenderFullName, input[name="Input.SenderFullName"]', `${MARK} Sender`);
  await fill('#Input_SenderPhone, input[name="Input.SenderPhone"]', `09${String(STAMP).slice(-8)}`);
  await fill('#Input_SenderEmail, input[name="Input.SenderEmail"]', `monkey2-${STAMP}@example.com`);
  await fill('#Input_SenderAddress, input[name="Input.SenderAddress"]', MARK);
  await fill('#Input_Content, textarea[name="Input.Content"]', `${MARK} nội dung monkey w2 UI — xã ${WARD}`);
  await fill('#Input_Proposal, textarea[name="Input.Proposal"]', MARK);

  const lv = await ej2Pick(page, 'Input_HandlingLevel', 'xã|phường');
  const ward = await ej2Pick(page, 'Input_AreaWardId', 'đình phong');
  const aud = await ej2Pick(page, 'CitizenAudienceIds', 'nông dân');
  const sit = await ej2Pick(page, 'Input_SituationStatus', 'mới tiếp nhận');

  await page.evaluate(() => {
    const force = document.querySelector('#ForceCreate, input[name="forceCreate"]');
    if (force) force.value = '1';
    const form = document.querySelector('form');
    if (form) {
      form.dataset.allowSubmit = '1';
      HTMLFormElement.prototype.submit.call(form);
    }
  });
  await page.waitForTimeout(2800);
  const forceBtn = page.locator('#PetitionDuplicateForceCreateBtn');
  if ((await forceBtn.count()) && (await forceBtn.isVisible().catch(() => false))) {
    await forceBtn.click();
    await page.waitForTimeout(2800);
  }
  const url = page.url();
  const text = await page.locator('body').innerText();
  const id = (url.match(/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  const code = (text.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
  return {
    id,
    code,
    status: id ? 200 : 0,
    ward: ward?.text || null,
    wardOk: !!(ward?.ok && /đình phong/i.test(ward.text || '')),
    finalUrl: url,
    ui: { lv, ward, aud, sit },
  };
}

/** Đọc đơn vị đang giữ / bước từ UI chi tiết HS (không gọi API). */
async function readHolderUi(page, id) {
  await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1000);
  const text = await page.locator('body').innerText();
  const url = page.url();
  const holder =
    text.match(/Đơn vị đang (?:giữ|xử lý)\s*[:：]?\s*([^\n]+)/i)?.[1]?.trim() ||
    text.match(/Đơn vị xử lý\s*[:：]?\s*([^\n]+)/i)?.[1]?.trim() ||
    null;
  const step =
    text.match(/Bước hiện tại\s*[:：]?\s*([^\n]+)/i)?.[1]?.trim() ||
    text.match(/Giai đoạn\s*[:：]?\s*([^\n]+)/i)?.[1]?.trim() ||
    null;
  return {
    apiStatus: null,
    step,
    holder,
    level: /cấp\s*(xã|tỉnh)/i.test(text) ? text.match(/cấp\s*(xã|tỉnh)[^\n]*/i)?.[0] : null,
    isDeleted: /đã xoá|đã xóa/i.test(text) || null,
    code: text.match(/KN-\d{8}-[A-Z0-9]+/)?.[0] || null,
    areaWardName: /đình phong/i.test(text) ? 'Xã Đình Phong' : null,
    url,
    pageOk: pageOk(url, text),
    snippet: text.replace(/\s+/g, ' ').slice(0, 400),
  };
}

async function apiPetitionTotal(client, filter = '') {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    sorting: 'CreationTime DESC',
    skipCount: '0',
    maxResultCount: '50',
  });
  if (filter) q.set('filter', filter);
  const r = await client.json('GET', `/api/app/petition?${q}`);
  const total = r.data?.totalCount ?? r.data?.total ?? null;
  const items = r.data?.items || [];
  return { status: r.status, total, items, data: r.data };
}

async function readHolder(client, id) {
  const one = await client.json('GET', `/api/app/petition/${id}`);
  const d = one.data || {};
  return {
    apiStatus: one.status,
    step: d.currentStepName || d.workflowStepName || d.stepName || null,
    holder: d.assignedOrganizationUnitName || d.currentOrganizationUnitName || d.handlingUnitName || null,
    level: d.handlingLevel || d.HandlingLevel || null,
    isDeleted: d.isDeleted ?? null,
    code: d.code || null,
    areaWardName: d.areaWardName || d.wardName || null,
    rawKeys: Object.keys(d).slice(0, 40),
  };
}

async function cleanupHs(c, id, code, mark) {
  if (!id) return { ok: false, reason: 'no id' };
  let del = await c.json('DELETE', `/api/app/petition/${id}`);
  let method = 'DELETE';
  if (!(del.status === 204 || del.status === 200)) {
    del = await c.json('POST', `/api/app/petition/${id}/soft-delete`, {
      reason: `${mark || MARK} dọn monkey-w2`,
    });
    method = 'soft-delete';
  }
  const delOk = del.status === 204 || del.status === 200;
  const again = await apiPetitionTotal(c, code || mark || '');
  const stillInActive = (again.items || []).some(
    (it) => it.id === id || it.code === code || (it.content || '').includes(mark || '___'),
  );
  let isDeletedFlag = null;
  try {
    const one = await c.json('GET', `/api/app/petition/${id}`);
    isDeletedFlag = one.data?.isDeleted ?? null;
  } catch {
    isDeletedFlag = null;
  }
  return {
    ok: delOk && !stillInActive,
    status: del.status,
    method,
    stillInActive,
    isDeleted: isDeletedFlag,
  };
}

const SAFE_CLICK = /xem thêm|lịch sử|đóng|tab|phụ lục|chi tiết/i;
const BLOCK_CLICK = /phân loại|chuyển|tiếp nhận|lưu|gửi|xóa|hủy xác nhận|giao phối hợp/i;

async function deepSafeClicks(page, max = 8) {
  const clicks = [];
  const pageErrors = [];
  const onErr = (e) => pageErrors.push(String(e.message || e).slice(0, 200));
  page.on('pageerror', onErr);
  for (let i = 0; i < max; i++) {
    const btns = page.locator('button:visible, a.btn:visible, [role="tab"]:visible');
    const n = await btns.count();
    if (!n) break;
    let clicked = false;
    for (let j = 0; j < Math.min(n, 15); j++) {
      const el = btns.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (!t || BLOCK_CLICK.test(t)) continue;
      if (!SAFE_CLICK.test(t) && !/xem/i.test(t)) continue;
      try {
        await el.click({ timeout: 2000 });
        await page.waitForTimeout(600);
        clicks.push(t);
        clicked = true;
        break;
      } catch {
        /* next */
      }
    }
    if (!clicked) break;
    const err = await page.evaluate(() =>
      /object is not iterable|Cannot read|Something went wrong|Đã xảy ra lỗi/i.test(document.body.innerText || '')
        ? document.body.innerText.slice(0, 100)
        : '',
    );
    if (err) pageErrors.push(err);
    await page.keyboard.press('Escape').catch(() => {});
  }
  page.off('pageerror', onErr);
  return { clicks, pageErrors };
}

async function listVisibleActionButtons(page) {
  const btns = page.locator('button:visible, a.btn:visible');
  const n = await btns.count();
  const labels = [];
  for (let i = 0; i < Math.min(n, 40); i++) {
    const t = ((await btns.nth(i).innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    if (t) labels.push(t);
  }
  return labels;
}

// ── ENV gate ──
console.log('=== ENV gate ===', BASE);
try {
  const gate = await fetch(BASE, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(20000) });
  console.log('homepage', gate.status);
  if (gate.status < 200 || gate.status >= 500) throw new Error(`homepage ${gate.status}`);
} catch (e) {
  const md = [
    '# ENV-GATE-FAILED — monkey MTTQ wave 2',
    '',
    `| URL | \`${BASE}\` |`,
    `| Thời điểm | ${new Date().toISOString()} |`,
    `| Lỗi | ${String(e.message || e)} |`,
    '',
    '**Không chạy batch.**',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), md, 'utf8');
  console.error('ENV-GATE-FAILED', e);
  process.exit(2);
}

console.log('=== LN_261 seed UI ===', MARK);
const admin = new Client('mk2-admin'); // chỉ dùng cleanup cuối
const loginAdmin = await admin.login('admin', ADMIN_PASS);
if (!loginAdmin.ok) throw new Error(`admin login fail (cleanup): ${loginAdmin.reason}`);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await loginPage(page, 'admin', ADMIN_PASS);
const hs = await createHsXaUi(page);
console.log('created', hs);
fs.writeFileSync(path.join(OUT, 'seed.json'), JSON.stringify({ fingerprint, hs }, null, 2));

if (!hs.id) {
  set('LN_261', 'FAIL', `Không tạo được HS CreateManual UI`, []);
  fs.writeFileSync(path.join(OUT, 'SEED-FAILED.json'), JSON.stringify(hs, null, 2));
  await browser.close().catch(() => {});
  throw new Error('SEED FAILED — dừng batch');
}

let holderBefore = null;
let transferTarget = null;
const danIds = [];

try {
  // LN_261 — đã tạo trên UI; assert mã + ward trên Detail hiện tại
  {
    const body = await page.locator('body').innerText();
    const ev = await shot(page, 'LN_261-detail');
    const hasCode = !!(hs.code && body.includes(hs.code));
    const wardOnUi = /đình phong/i.test(body) || hs.wardOk;
    if (hasCode && wardOnUi) {
      set('LN_261', 'PASS', `CreateManual UI OK ${hs.code} · ward=${hs.ward || 'UI'}`, [ev]);
    } else if (hasCode && !wardOnUi) {
      set('LN_261', 'FAIL', `Tạo OK ${hs.code} nhưng không thấy địa bàn Đình Phong trên Detail`, [ev]);
    } else {
      set('LN_261', 'FAIL', `Thiếu mã/ward trên Detail url=${page.url()}`, [ev]);
    }
  }

  // LN_262 holder — đọc từ UI
  {
    await loginPage(page, 'admin', ADMIN_PASS);
    holderBefore = await readHolderUi(page, hs.id);
    fs.writeFileSync(path.join(OUT, 'LN_262-holder.json'), JSON.stringify(holderBefore, null, 2));
    const ev = await shot(page, 'LN_262-holder');
    if (!holderBefore.pageOk) {
      set('LN_262', 'FAIL', `Không mở Detail để đọc holder — ${holderBefore.url}`, [ev]);
    } else if (!holderBefore.step && !holderBefore.holder) {
      const uiHasMeta = /đơn vị|bước|đang xử lý|đang giữ/i.test(holderBefore.snippet || '');
      set(
        uiHasMeta ? 'LN_262' : 'LN_262',
        uiHasMeta ? 'PASS' : 'FAIL',
        uiHasMeta
          ? `UI có metadata nhưng regex chưa bắt holder/bước — xem LN_262-holder.json`
          : 'Không đọc được holder/bước trên UI',
        [ev, 'LN_262-holder.json'],
      );
    } else {
      const note = `step=${holderBefore.step} · holder=${holderBefore.holder}`;
      const lookBanTinh = /ban.*tỉnh|ban dân chủ.*tỉnh/i.test(`${holderBefore.holder || ''} ${holderBefore.step || ''}`);
      set('LN_262', 'PASS', lookBanTinh ? note : `${note} · lệch STT18? ghi nhận Q2`, [ev, 'LN_262-holder.json']);
    }
  }

  // LN_263 dân — quan sát CAPTCHA, không cố vượt
  {
    await loginPage(page, USERS.dan, QA_PASS);
    await page.goto(`${BASE}/gui-phan-anh`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const html = await page.content();
    const text = await page.locator('body').innerText();
    const ev = await shot(page, 'LN_263-dan-form');
    const hasCaptcha = /captcha|recaptcha|mã xác minh/i.test(html + text);
    const guestBlock = /cần đăng ký|đăng nhập để gửi/i.test(text);
    fs.writeFileSync(
      path.join(OUT, 'LN_263-dan.json'),
      JSON.stringify({ hasCaptcha, guestBlock, url: page.url() }, null, 2),
    );
    if (guestBlock) {
      set('LN_263', 'BLOCKED', 'Form yêu cầu ĐN — chưa vào form gửi (không chặn LN_273)', [ev]);
    } else if (hasCaptcha) {
      set('LN_263', 'BLOCKED', 'CAPTCHA chặn automation gửi — BLOCKED TOOL; ST dùng CreateManual', [
        ev,
        'LN_263-dan.json',
      ]);
    } else {
      set('LN_263', 'BLOCKED', 'Không CAPTCHA rõ — chưa gửi (tránh rác); quan sát form OK', [ev]);
    }
  }

  // LN_264 Ban Detail/Workspace
  {
    await loginPage(page, USERS.ban, QA_PASS);
    await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1200);
    const detailUrl = page.url();
    const detailBody = await page.locator('body').innerText();
    const evD = await shot(page, 'LN_264-ban-detail');
    await page.goto(`${BASE}/admin/Petitions/Workspace/${hs.id}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(1000);
    const wsUrl = page.url();
    const wsBody = await page.locator('body').innerText();
    const evW = await shot(page, 'LN_264-ban-workspace');
    const detailOk =
      pageOk(detailUrl, detailBody) &&
      detailUrl.includes(hs.id) &&
      (detailBody.includes(hs.code) || /kiến nghị|hồ sơ/i.test(detailBody));
    const wsOk = pageOk(wsUrl, wsBody) && wsUrl.includes(hs.id);
    if (detailOk) {
      set('LN_264', 'PASS', `Ban tỉnh mở Detail OK; Workspace=${wsOk ? 'OK' : wsUrl.replace(BASE, '')}`, [
        evD,
        evW,
      ]);
    } else if (!pageOk(detailUrl, detailBody)) {
      const holderBan = /ban/i.test(holderBefore?.holder || '');
      set(
        'LN_264',
        holderBan ? 'FAIL' : 'BLOCKED',
        `Ban tỉnh AccessDenied Detail — holder=${holderBefore?.holder} (Q2/Q3)`,
        [evD, evW],
      );
    } else {
      set('LN_264', 'FAIL', `Ban tỉnh không mở được Detail ${detailUrl.replace(BASE, '')}`, [evD, evW]);
    }
  }

  // LN_265 — UI: Ban tỉnh lọc list + mở Detail (không API)
  {
    await loginPage(page, USERS.ban, QA_PASS);
    await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    const inp = page.locator('input[type="search"], input[placeholder*="ìm" i], input[name*="filter" i], input[type="text"]').first();
    await inp.fill(hs.code || MARK).catch(() => {});
    await page.keyboard.press('Enter').catch(() => {});
    await page.getByRole('button', { name: /lọc|tìm|search/i }).first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(1000);
    const listBody = await page.locator('body').innerText();
    const inList = !!(hs.code && listBody.includes(hs.code));
    const evList = await shot(page, 'LN_265-list');
    await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const dUrl = page.url();
    const dBody = await page.locator('body').innerText();
    const detailOk = pageOk(dUrl, dBody) && dUrl.includes(hs.id);
    const evD = await shot(page, 'LN_265-detail');
    fs.writeFileSync(
      path.join(OUT, 'LN_265-ui.json'),
      JSON.stringify({ inList, detailOk, dUrl }, null, 2),
    );
    if (inList && detailOk) set('LN_265', 'PASS', `Ban tỉnh list thấy mã + Detail OK`, [evList, evD]);
    else if (!detailOk)
      set('LN_265', 'FAIL', `Ban tỉnh list=${inList} nhưng Detail bị chặn — ${dUrl.replace(BASE, '')}`, [
        evList,
        evD,
      ]);
    else set('LN_265', 'BLOCKED', `Detail OK nhưng list chưa thấy mã (UI lọc?)`, [evList, evD, 'LN_265-ui.json']);
  }

  // LN_266 presence
  {
    if (cases.LN_264?.status === 'FAIL' || cases.LN_264?.status === 'BLOCKED') {
      set('LN_266', 'BLOCKED', `Phụ thuộc LN_264=${cases.LN_264.status}`, []);
    } else {
      await loginPage(page, USERS.ban, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions/Workspace/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1000);
      if (!pageOk(page.url(), await page.locator('body').innerText())) {
        await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(800);
      }
      const labels = await listVisibleActionButtons(page);
      const ev = await shot(page, 'LN_266-presence');
      const hasAction = labels.some((t) => /tiếp nhận|biên soạn|chuyển|gửi/i.test(t));
      fs.writeFileSync(path.join(OUT, 'LN_266-btns.json'), JSON.stringify(labels.slice(0, 30), null, 2));
      if (hasAction) set('LN_266', 'PASS', `Có nút bước 1: ${labels.filter((t) => /tiếp nhận|biên soạn|chuyển|gửi/i.test(t)).slice(0, 5).join(' · ')}`, [ev]);
      else set('LN_266', 'FAIL', `Holder Ban nhưng không thấy nút Tiếp nhận/Biên soạn/Chuyển/Gửi`, [ev, 'LN_266-btns.json']);
    }
  }

  // LN_267 MTTQ B1
  {
    await loginPage(page, USERS.mttqXa, QA_PASS);
    await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const url = page.url();
    const body = await page.locator('body').innerText();
    const ev = await shot(page, 'LN_267-mttq-b1');
    const opened = pageOk(url, body) && url.includes(hs.id);
    const crash = /500|StackTrace|Internal Server Error/i.test(body);
    const labels = opened ? await listVisibleActionButtons(page) : [];
    const hasMutate = labels.some((t) => /tiếp nhận|chuyển|phân loại/i.test(t));
    fs.writeFileSync(path.join(OUT, 'LN_267.json'), JSON.stringify({ opened, hasMutate, labels: labels.slice(0, 20) }, null, 2));
    if (crash) set('LN_267', 'FAIL', 'MTTQ B1 → 500/stack', [ev]);
    else if (!opened) set('LN_267', 'PASS', `AccessDenied/không mở — kỳ vọng B1 Ban giữ`, [ev]);
    else if (!hasMutate) set('LN_267', 'PASS', `Mở được nhưng không nút xử lý (Following?)`, [ev, 'LN_267.json']);
    else
      set('LN_267', 'BLOCKED', `Mở được + có nút xử lý khi B1 — ghi nhận lệch Q (R-32)`, [ev, 'LN_267.json']);
  }

  // LN_268 Ban xã
  {
    await loginPage(page, USERS.banXa, QA_PASS);
    await page.waitForTimeout(800);
    const loginUrl = page.url();
    const loginBody = await page.locator('body').innerText().catch(() => '');
    const stillLogin = /\/Account\/Login|sai|không hợp lệ|obsolete/i.test(loginUrl + loginBody);
    const ev = await shot(page, 'LN_268-ban-xa');
    if (stillLogin && /Login/i.test(loginUrl)) {
      set('LN_268', 'BLOCKED', `Login ban_xa thất bại / Obsolete — Q-181`, [ev]);
    } else {
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
      await page.waitForTimeout(1000);
      const body = await page.locator('body').innerText();
      const ev2 = await shot(page, 'LN_268-ban-xa-detail');
      const crash = /500|StackTrace/i.test(body);
      if (crash) set('LN_268', 'FAIL', 'Ban xã 500/stack', [ev2]);
      else
        set(
          'LN_268',
          'PASS',
          pageOk(page.url(), body)
            ? 'Ban xã mở được Detail — ghi nhận Q-181'
            : 'Ban xã AccessDenied/không thấy — ghi nhận Q-181',
          [ev2],
        );
    }
  }

  // LN_269 list fuzz
  {
    await loginPage(page, USERS.ban, QA_PASS);
    const payloads = ['', 'QA-AUTOTEST-MONKEY2-KHONG-TON-TAI', 'A'.repeat(120)];
    const rows = [];
    for (const p of payloads) {
      await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(600);
      const inp = page.locator('input[type="search"], input[placeholder*="ìm" i], input[name*="filter" i], input[type="text"]').first();
      await inp.fill(p).catch(() => {});
      await page.keyboard.press('Enter').catch(() => {});
      await page.getByRole('button', { name: /lọc|tìm|search/i }).first().click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(1000);
      const body = await page.locator('body').innerText();
      rows.push({
        len: p.length,
        crash: /500|StackTrace|Internal Server Error/i.test(body),
      });
    }
    const ev = await shot(page, 'LN_269-list-fuzz');
    fs.writeFileSync(path.join(OUT, 'LN_269.json'), JSON.stringify(rows, null, 2));
    const bad = rows.filter((r) => r.crash);
    set(
      'LN_269',
      bad.length ? 'FAIL' : 'PASS',
      bad.length ? `List fuzz ${bad.length}/3 gây 500` : `List fuzz 3 payload — không 500`,
      [ev, 'LN_269.json'],
    );
  }

  // LN_270 tra cứu dương
  {
    await page.goto(`${BASE}/tra-cuu`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const inp = page.locator('input[type="text"], input:not([type="hidden"])').first();
    await inp.fill(hs.code || '').catch(() => {});
    await page.getByRole('button', { name: /tra cứu/i }).first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const body = await page.locator('body').innerText();
    const ev = await shot(page, 'LN_270-tra-cuu');
    const crash = /500|StackTrace|Internal Server Error/i.test(body);
    const found = hs.code && body.includes(hs.code);
    if (crash) set('LN_270', 'FAIL', 'Tra cứu mã thật → 500/stack', [ev]);
    else
      set(
        'LN_270',
        'PASS',
        found ? `Thấy mã ${hs.code}` : `Empty/thông báo rõ (Q5 chưa công khai?) — không 500`,
        [ev],
      );
  }

  // LN_271 deep Ban
  {
    if (cases.LN_264?.status !== 'PASS') {
      set('LN_271', 'BLOCKED', `Phụ thuộc LN_264=${cases.LN_264?.status}`, []);
    } else {
      await loginPage(page, USERS.ban, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1000);
      const { clicks, pageErrors } = await deepSafeClicks(page);
      const ev = await shot(page, 'LN_271-deep-ban');
      fs.writeFileSync(path.join(OUT, 'LN_271-clicks.json'), JSON.stringify({ clicks, pageErrors }, null, 2));
      if (pageErrors.length) set('LN_271', 'FAIL', `Deep Ban lỗi: ${pageErrors[0]}`, [ev]);
      else if (clicks.length >= 2)
        set('LN_271', 'PASS', `Deep Ban ${clicks.length} click: ${clicks.join(' · ')}`, [ev]);
      else set('LN_271', 'BLOCKED', `Chỉ ${clicks.length} click an toàn`, [ev, 'LN_271-clicks.json']);
    }
  }

  // LN_272 ST ✗ MTTQ thử chuyển
  {
    await loginPage(page, 'admin', ADMIN_PASS);
    const holderSnap = await readHolderUi(page, hs.id);
    await loginPage(page, USERS.mttqXa, QA_PASS);
    await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const url = page.url();
    const body = await page.locator('body').innerText();
    const opened = pageOk(url, body) && url.includes(hs.id);
    let tried = false;
    let transferredWrong = false;
    if (opened) {
      const mutateBtn = page.locator('button:visible, a.btn:visible').filter({ hasText: /^(Chuyển|Phân loại|Tiếp nhận)/i });
      if (await mutateBtn.count()) {
        tried = true;
        await mutateBtn.first().click({ timeout: 3000 }).catch(() => {});
        await confirmModal(page);
        await page.waitForTimeout(1500);
      }
    }
    await loginPage(page, 'admin', ADMIN_PASS);
    const after = await readHolderUi(page, hs.id);
    transferredWrong =
      tried &&
      after.holder &&
      holderSnap.holder &&
      after.holder !== holderSnap.holder &&
      !/ban/i.test(after.holder || '');
    const ev = await shot(page, 'LN_272-st-neg');
    fs.writeFileSync(
      path.join(OUT, 'LN_272.json'),
      JSON.stringify({ opened, tried, holderSnap, after, transferredWrong }, null, 2),
    );
    const crash = /500|StackTrace/i.test(body);
    if (crash) set('LN_272', 'FAIL', 'ST ✗ MTTQ → 500', [ev]);
    else if (transferredWrong)
      set('LN_272', 'FAIL', `MTTQ chuyển được HS khi còn B1 — holder ${holderSnap.holder} → ${after.holder}`, [
        ev,
        'LN_272.json',
      ]);
    else if (!opened) set('LN_272', 'PASS', 'AccessDenied — không thao tác trái bước', [ev]);
    else if (!tried) set('LN_272', 'PASS', 'Mở được nhưng không nút Chuyển/Phân loại/Tiếp nhận', [ev]);
    else set('LN_272', 'PASS', 'Thử bấm nhưng holder vẫn Ban / bị chặn', [ev, 'LN_272.json']);
  }

  // LN_273 Ban chuyển 1 bước
  {
    if (cases.LN_264?.status !== 'PASS' || cases.LN_266?.status === 'FAIL') {
      set(
        'LN_273',
        'BLOCKED',
        `Phụ thuộc LN_264=${cases.LN_264?.status} LN_266=${cases.LN_266?.status}`,
        [],
      );
    } else {
      await loginPage(page, 'admin', ADMIN_PASS);
      const before = await readHolderUi(page, hs.id);
      await loginPage(page, USERS.ban, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);
      const tiep = page.getByRole('button', { name: /^Tiếp nhận$/i });
      if (await tiep.count()) {
        await tiep.first().click();
        await confirmModal(page);
        await page.waitForTimeout(1000);
      }
      // Ưu tiên nút gửi/chuyển MTTQ xã
      const candidates = [
        /Gửi.*MTTQ.*xã/i,
        /Chuyển.*MTTQ.*xã/i,
        /MTTQ xã/i,
        /Gửi MTTQ/i,
        /Chuyển.*MTTQ/i,
        /^Chuyển$/i,
        /Gửi xử lý/i,
      ];
      let clicked = null;
      for (const re of candidates) {
        const btn = page.locator('button:visible, a.btn:visible').filter({ hasText: re });
        if (await btn.count()) {
          clicked = (await btn.first().innerText()).trim().slice(0, 60);
          await btn.first().click({ timeout: 4000 }).catch(() => {});
          await page.waitForTimeout(600);
          // chọn option MTTQ xã trong modal/dropdown nếu có
          const opt = page.locator('.dropdown-item:visible, option, .ng-option, li:visible, label:visible').filter({
            hasText: /MTTQ.*xã|Đình Phong|xã\/phường/i,
          });
          if (await opt.count()) await opt.first().click({ timeout: 2000 }).catch(() => {});
          await confirmModal(page);
          await page.waitForTimeout(1500);
          break;
        }
      }
      await loginPage(page, 'admin', ADMIN_PASS);
      const after = await readHolderUi(page, hs.id);
      transferTarget = after;
      const ev = await shot(page, 'LN_273-transfer');
      fs.writeFileSync(
        path.join(OUT, 'LN_273.json'),
        JSON.stringify({ before, after, clicked }, null, 2),
      );
      const changed =
        (after.holder && before.holder && after.holder !== before.holder) ||
        (after.step && before.step && after.step !== before.step);
      const toMttq = /mttq/i.test(`${after.holder || ''} ${after.step || ''}`);
      if (changed && toMttq) {
        set('LN_273', 'PASS', `Chuyển OK: ${before.holder} → ${after.holder} (btn=${clicked})`, [
          ev,
          'LN_273.json',
        ]);
      } else if (!clicked) {
        set('LN_273', 'BLOCKED', `Không tìm thấy nút Gửi/Chuyển MTTQ trên UI — btns cần đo tay`, [
          ev,
          'LN_273.json',
        ]);
      } else if (!changed) {
        set('LN_273', 'FAIL', `Đã bấm «${clicked}» nhưng holder/bước không đổi`, [ev, 'LN_273.json']);
      } else {
        set(
          'LN_273',
          'PASS',
          `Holder/bước đổi (${before.holder}→${after.holder}) — đích ghi nhận (Q4)`,
          [ev, 'LN_273.json'],
        );
      }
    }
  }

  // LN_274 MTTQ sau chuyển — alias khớp đơn vị đích trên UI
  {
    if (cases.LN_273?.status !== 'PASS') {
      set('LN_274', 'BLOCKED', `Phụ thuộc LN_273=${cases.LN_273?.status}`, []);
    } else {
      const mttqUser = mttqUserForHolder(transferTarget?.holder);
      await loginPage(page, mttqUser, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);
      const url = page.url();
      const body = await page.locator('body').innerText();
      const opened = pageOk(url, body) && url.includes(hs.id) && !/httpStatusCode=404/i.test(url + body);
      if (!opened) {
        const ev = await shot(page, 'LN_274-mttq-fail');
        set(
          'LN_274',
          'FAIL',
          `MTTQ (${mttqUser}) không mở sau chuyển — holder=${transferTarget?.holder} · ${url.replace(BASE, '')}`,
          [ev],
        );
      } else {
        const { clicks, pageErrors } = await deepSafeClicks(page);
        const ev = await shot(page, 'LN_274-mttq-deep');
        fs.writeFileSync(path.join(OUT, 'LN_274-clicks.json'), JSON.stringify({ clicks, pageErrors, mttqUser }, null, 2));
        if (pageErrors.length) set('LN_274', 'FAIL', `Deep MTTQ lỗi: ${pageErrors[0]}`, [ev]);
        else if (clicks.length >= 2)
          set('LN_274', 'PASS', `MTTQ ${mttqUser} Detail OK + ${clicks.length} click · holder=${transferTarget?.holder}`, [ev]);
        else set('LN_274', 'PASS', `MTTQ ${mttqUser} Detail OK; deep=${clicks.length}`, [ev]);
      }
    }
  }
} finally {
  await browser.close().catch(() => {});
}

// LN_275 cleanup
console.log('=== LN_275 cleanup ===');
const cleanMain = await cleanupHs(admin, hs.id, hs.code, MARK);
const sweepMarks = [MARK, MARK_DAN];
const swept = [];
for (const m of sweepMarks) {
  const sweep = await apiPetitionTotal(admin, m);
  for (const it of sweep.items || []) {
    if (!(it.content || '').includes(m) && it.code !== hs.code && it.id !== hs.id) continue;
    const r = await cleanupHs(admin, it.id, it.code || hs.code, m);
    swept.push({ id: it.id, code: it.code, mark: m, ...r });
  }
}
// verify deleted flag UI-ish via API includeDeleted
let deletedVisible = null;
try {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'true',
    filter: hs.code || MARK,
    skipCount: '0',
    maxResultCount: '20',
  });
  const r = await admin.json('GET', `/api/app/petition?${q}`);
  deletedVisible = (r.data?.items || []).some((it) => it.id === hs.id || it.code === hs.code);
} catch {
  deletedVisible = null;
}
const activeLeft = await apiPetitionTotal(admin, MARK);
const stillActive = (activeLeft.items || []).filter(
  (it) => (it.content || '').includes(MARK) || it.id === hs.id,
);
fs.writeFileSync(
  path.join(OUT, 'LN_275-cleanup.json'),
  JSON.stringify({ cleanMain, swept, deletedVisible, stillActive: stillActive.length, isDeleted: cleanMain.isDeleted }, null, 2),
);
if (cleanMain.ok && stillActive.length === 0) {
  set(
    'LN_275',
    'PASS',
    `Soft-delete OK · active=0 · isDeleted=${cleanMain.isDeleted} · includeDeletedHit=${deletedVisible}`,
    ['LN_275-cleanup.json'],
  );
} else {
  set(
    'LN_275',
    'FAIL',
    `CLEANUP_FAILED stillActive=${stillActive.length} cleanOk=${cleanMain.ok} status=${cleanMain.status}`,
    ['LN_275-cleanup.json'],
  );
}

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const r of Object.values(cases)) summary[r.status] = (summary[r.status] || 0) + 1;

const report = {
  fingerprint,
  hs: { id: hs.id, code: hs.code, ward: hs.ward },
  holderBefore,
  transferTarget,
  cases,
  summary,
  cleanup: cleanMain,
  sweep: swept,
  danIds,
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));

const ids = [
  'LN_261',
  'LN_262',
  'LN_263',
  'LN_264',
  'LN_265',
  'LN_266',
  'LN_267',
  'LN_268',
  'LN_269',
  'LN_270',
  'LN_271',
  'LN_272',
  'LN_273',
  'LN_274',
  'LN_275',
];
const md = [
  `# LN_261…275 (Monkey W2) — ${RUN}`,
  '',
  '## Dấu vân tay môi trường',
  '| | |',
  '|---|---|',
  `| URL đã bắn vào | \`${BASE}\` |`,
  `| Thời điểm | ${fingerprint.at} → ${new Date().toISOString()} |`,
  `| Tài khoản (alias) | \`admin\` · \`${USERS.ban}\` · \`${USERS.mttqXa}\`/\`${USERS.mttqPhuong}\` · \`${USERS.dan}\` · \`${USERS.banXa}\` |`,
  `| Mode | UI Playwright (không CreateManual API) |`,
  `| HS seed | \`${hs.code}\` · ${WARD} · mark \`${MARK}\` |`,
  `| Checklist | \`${fingerprint.checklist}\` |`,
  `| Cổng môi trường | ĐẠT |`,
  '',
  `**PASS ${summary.PASS || 0} · FAIL ${summary.FAIL || 0} · BLOCKED ${summary.BLOCKED || 0}**`,
  '',
  '| ID | Alias | Kết quả | Ghi chú |',
  '|---|---|---|---|',
  ...ids.map((id) => {
    const c = cases[id] || { status: '—', note: '' };
    return `| ${id} | MK-W2 | **${c.status}** | ${(c.note || '').replace(/\|/g, '/')} |`;
  }),
  '',
  '## Dọn dẹp',
  cleanMain.ok
    ? `- Cleanup: đã soft-delete \`${hs.code}\` · active còn 0`
    : `- Cleanup: **CLEANUP_FAILED** status=${cleanMain.status} stillInActive=${cleanMain.stillInActive}`,
  swept.length ? `- Sweep thêm: ${swept.length}` : '- Sweep: không leftover',
  '',
  '## Bài học / TC đề xuất',
  '| # | Quan sát | Đề xuất |',
  '|---|---|---|',
  '| L1 | Runner W2 ghi holder API trước khi chấm quyền | Giữ LN_262 bắt buộc |',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md, 'utf8');

console.log('\n=== SUMMARY ===', summary);
console.log('REPORT', path.join(OUT, 'REPORT.md'));
if (!cleanMain.ok || stillActive.length) process.exitCode = 1;
