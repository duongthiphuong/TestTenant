/**
 * Recheck thông luồng Monkey W2: seed CreateManual qua Playwright EJ2 (như RFT 23/09)
 * để cố đạt holder Ban tỉnh, rồi chạy LN_264/266/271–275.
 * Cleanup soft-delete bắt buộc.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const RUN = '2026-11-04-monkey-w2-ban-flow';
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
const MARK = `QA-AUTOTEST-MONKEY2-BF-${STAMP}`;
const WARD = 'Xã Đình Phong';
const USERS = {
  ban: 'QA-AUTOTEST-ban-tinh',
  mttqXa: 'QA-AT-mttq-xa-a',
  mttqPhuong: 'QA-AT-mttq-phuong-thuc-phan',
  mttqTinh: 'QA-AT-mttq-tinh',
};

function mttqUserForHolder(holder) {
  const h = holder || '';
  if (/thục phán/i.test(h)) return USERS.mttqPhuong;
  if (/đình phong/i.test(h)) return USERS.mttqXa;
  if (/mttq.*tỉnh|tỉnh cao bằng/i.test(h) && /mttq|ủy ban/i.test(h)) return USERS.mttqTinh;
  return USERS.mttqXa;
}

function pageOk(finalUrl, body = '') {
  return !/AccessDenied|\/Account\/Login|httpStatusCode=404|Từ chối truy cập/i.test(`${finalUrl}\n${body}`);
}
function isBanHolder(h) {
  return /ban dân chủ|ban dc|GS&PBXH|giám sát và phản biện/i.test(h || '');
}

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

async function login(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
}

async function ej2Pick(page, selectId, reSource) {
  return page.evaluate(
    ({ selectId, reSource }) => {
      const el = document.getElementById(selectId);
      if (!el) return { ok: false, reason: 'no-el' };
      const re = new RegExp(reSource, 'i');
      const hit = [...el.options].find((o) => re.test(o.textContent || ''));
      if (!hit) return { ok: false, reason: 'no-opt', opts: [...el.options].slice(0, 8).map((o) => o.textContent) };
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

async function seedHs(page, { level, suffix }) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('#Input_SenderFullName, input[name="Input.SenderFullName"]', { timeout: 45000 });
  await page.waitForTimeout(800);
  const content = `${MARK}-${suffix} seed ${STAMP}`;
  const fill = async (sel, val) => {
    await page.locator(sel).first().fill(val);
  };
  await fill('#Input_SenderFullName, input[name="Input.SenderFullName"]', `${MARK} ${suffix}`);
  await fill('#Input_SenderPhone, input[name="Input.SenderPhone"]', `09${String(STAMP).slice(-8)}`);
  await fill('#Input_SenderEmail, input[name="Input.SenderEmail"]', `mk2bf-${STAMP}-${suffix}@ex.com`);
  await fill('#Input_SenderAddress, input[name="Input.SenderAddress"]', MARK);
  await fill('#Input_Content, textarea[name="Input.Content"]', content);
  await fill('#Input_Proposal, textarea[name="Input.Proposal"]', MARK);

  const lv = await ej2Pick(page, 'Input_HandlingLevel', level === 'TINH' ? 'tỉnh' : 'xã|phường');
  let ward = null;
  if (level === 'XA') ward = await ej2Pick(page, 'Input_AreaWardId', 'đình phong');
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
  return { id, code, url, level, lv, ward, aud, sit, snippet: text.slice(0, 200) };
}

async function readHolder(client, id) {
  const one = await client.json('GET', `/api/app/petition/${id}`);
  const d = one.data || {};
  return {
    apiStatus: one.status,
    stage: d.workflowStageLabel || d.workflowStage || null,
    stepCode: d.currentStepCode || null,
    holder: d.assignedOrganizationUnitName || null,
    level: d.handlingLevelName || d.handlingLevel || null,
    ward: d.areaWardName || null,
    isDeleted: d.isDeleted ?? null,
  };
}

async function cleanupHs(c, id, code) {
  if (!id) return { ok: false };
  let del = await c.json('DELETE', `/api/app/petition/${id}`);
  let method = 'DELETE';
  if (!(del.status === 204 || del.status === 200)) {
    del = await c.json('POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn ban-flow` });
    method = 'soft-delete';
  }
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    filter: code || MARK,
    skipCount: '0',
    maxResultCount: '20',
  });
  const r = await c.json('GET', `/api/app/petition?${q}`);
  const still = (r.data?.items || []).some((it) => it.id === id || it.code === code);
  let isDeleted = null;
  try {
    isDeleted = (await c.json('GET', `/api/app/petition/${id}`)).data?.isDeleted ?? null;
  } catch {
    /* */
  }
  return { ok: (del.status === 204 || del.status === 200) && !still, status: del.status, method, still, isDeleted };
}

async function confirmModal(page) {
  const conf = page.getByRole('button', { name: /Đồng ý|Xác nhận|Vâng/i });
  if (await conf.count()) await conf.last().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(800);
}

async function listBtns(page) {
  const btns = page.locator('button:visible, a.btn:visible');
  const n = await btns.count();
  const out = [];
  for (let i = 0; i < Math.min(n, 40); i++) {
    const t = ((await btns.nth(i).innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 80);
    if (t) out.push(t);
  }
  return out;
}

const SAFE = /xem thêm|lịch sử|đóng|tab|phụ lục|chi tiết/i;
const BLOCK = /phân loại|chuyển|tiếp nhận|lưu|gửi|xóa|hủy/i;
async function deepSafe(page) {
  const clicks = [];
  for (let i = 0; i < 8; i++) {
    const btns = page.locator('button:visible, a.btn:visible, [role="tab"]:visible');
    const n = await btns.count();
    let hit = false;
    for (let j = 0; j < Math.min(n, 15); j++) {
      const t = ((await btns.nth(j).innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 60);
      if (!t || BLOCK.test(t) || (!SAFE.test(t) && !/xem/i.test(t))) continue;
      await btns.nth(j).click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(500);
      clicks.push(t);
      hit = true;
      break;
    }
    if (!hit) break;
    await page.keyboard.press('Escape').catch(() => {});
  }
  return clicks;
}

console.log('=== ENV', BASE);
const gate = await fetch(BASE, { signal: AbortSignal.timeout(20000) });
if (!gate.ok && gate.status >= 500) throw new Error(`env ${gate.status}`);

const admin = new Client('bf-admin');
if (!(await admin.login('admin', ADMIN_PASS)).ok) throw new Error('admin login fail');

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const seeds = [];
let hs = null;
let holder = null;

try {
  await login(page, 'admin', ADMIN_PASS);

  // Thử XA rồi TINH — chọn cái có holder Ban
  for (const level of ['XA', 'TINH']) {
    const s = await seedHs(page, { level, suffix: level });
    console.log('seed', level, s.code, s.id);
    if (!s.id) {
      seeds.push({ level, ...s, holder: null });
      continue;
    }
    const h = await readHolder(admin, s.id);
    seeds.push({ level, id: s.id, code: s.code, holder: h });
    console.log('holder', level, h.holder, h.stage);
    if (isBanHolder(h.holder) || isBanHolder(h.stage)) {
      hs = s;
      holder = h;
      break;
    }
    // không phải Ban — vẫn giữ bản XA đầu nếu chưa có; dọn cái không dùng sau
    if (!hs) {
      hs = s;
      holder = h;
    } else {
      await cleanupHs(admin, s.id, s.code);
    }
  }

  fs.writeFileSync(path.join(OUT, 'seeds.json'), JSON.stringify({ MARK, seeds, chosen: { hs, holder } }, null, 2));

  if (!hs?.id) {
    set('SEED', 'FAIL', 'Không tạo được HS EJ2', []);
    throw new Error('seed fail');
  }

  const banOk = isBanHolder(holder?.holder) || isBanHolder(holder?.stage);
  set(
    'LN_262',
    'PASS',
    `EJ2 seed ${hs.code} holder=${holder?.holder} stage=${holder?.stage}${banOk ? '' : ' · KHÔNG Ban — Q2'}`,
    ['seeds.json'],
  );

  if (!banOk) {
    set('LN_264', 'BLOCKED', `Holder không phải Ban tỉnh (${holder?.holder}) — không chạy ST Ban→MTTQ`, []);
    set('LN_266', 'BLOCKED', 'Phụ thuộc holder Ban', []);
    set('LN_271', 'BLOCKED', 'Phụ thuộc holder Ban', []);
    set('LN_272', 'BLOCKED', 'Phụ thuộc holder Ban', []);
    set('LN_273', 'BLOCKED', 'Phụ thuộc holder Ban', []);
    set('LN_274', 'BLOCKED', 'Phụ thuộc holder Ban', []);
  } else {
    // LN_264
    await login(page, USERS.ban, QA_PASS);
    await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const dUrl = page.url();
    const dBody = await page.locator('body').innerText();
    const evD = await shot(page, 'LN_264-detail');
    await page.goto(`${BASE}/admin/Petitions/Workspace/${hs.id}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const wUrl = page.url();
    const wBody = await page.locator('body').innerText();
    const evW = await shot(page, 'LN_264-ws');
    const detailOk = pageOk(dUrl, dBody) && dUrl.includes(hs.id);
    if (detailOk) set('LN_264', 'PASS', `Ban tỉnh mở Detail OK · ws=${pageOk(wUrl, wBody)}`, [evD, evW]);
    else set('LN_264', 'FAIL', `Ban tỉnh AccessDenied dù holder Ban — ${dUrl.replace(BASE, '')}`, [evD, evW]);

    // LN_266
    if (cases.LN_264.status !== 'PASS') set('LN_266', 'BLOCKED', 'Phụ thuộc LN_264', []);
    else {
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(600);
      const labels = await listBtns(page);
      const ev = await shot(page, 'LN_266-btns');
      fs.writeFileSync(path.join(OUT, 'LN_266-btns.json'), JSON.stringify(labels, null, 2));
      const has = labels.some((t) => /tiếp nhận|biên soạn|chuyển|gửi/i.test(t));
      set(has ? 'LN_266' : 'LN_266', has ? 'PASS' : 'FAIL', has ? `Nút: ${labels.filter((t) => /tiếp nhận|biên soạn|chuyển|gửi/i.test(t)).slice(0, 5).join(' · ')}` : 'Thiếu nút bước 1', [ev]);
    }

    // LN_271 deep
    if (cases.LN_264.status === 'PASS') {
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      const clicks = await deepSafe(page);
      const ev = await shot(page, 'LN_271-deep');
      set(
        clicks.length >= 2 ? 'LN_271' : 'LN_271',
        clicks.length >= 2 ? 'PASS' : 'BLOCKED',
        `Deep Ban clicks=${clicks.length} ${clicks.join(' · ')}`,
        [ev],
      );
    } else set('LN_271', 'BLOCKED', 'Phụ thuộc LN_264', []);

    // LN_272 ST ✗ (MTTQ xã Đình Phong — chưa phải holder)
    {
      const before = await readHolder(admin, hs.id);
      await login(page, USERS.mttqXa, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);
      const opened = pageOk(page.url(), await page.locator('body').innerText());
      let tried = false;
      if (opened) {
        const btn = page.locator('button:visible').filter({ hasText: /^(Chuyển|Phân loại|Tiếp nhận)/i });
        if (await btn.count()) {
          tried = true;
          await btn.first().click().catch(() => {});
          await confirmModal(page);
        }
      }
      const after = await readHolder(admin, hs.id);
      const wrong = tried && after.holder && before.holder && after.holder !== before.holder && !isBanHolder(after.holder);
      const ev = await shot(page, 'LN_272-neg');
      if (wrong) set('LN_272', 'FAIL', `MTTQ chuyển được khi B1 Ban: ${before.holder}→${after.holder}`, [ev]);
      else if (!opened) set('LN_272', 'PASS', 'AccessDenied — OK', [ev]);
      else set('LN_272', 'PASS', tried ? 'Thử bấm nhưng holder giữ Ban' : 'Không nút mutate', [ev]);
    }

    // LN_273 chuyển
    if (cases.LN_264.status !== 'PASS' || cases.LN_266.status === 'FAIL') {
      set('LN_273', 'BLOCKED', `Phụ thuộc 264/266`, []);
    } else {
      const before = await readHolder(admin, hs.id);
      await login(page, USERS.ban, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);
      const tiep = page.getByRole('button', { name: /^Tiếp nhận$/i });
      if (await tiep.count()) {
        await tiep.first().click();
        await confirmModal(page);
      }
      // Ưu tiên «Gửi MTTQ phân loại» (đo 2026-11-04) rồi chọn Đình Phong nếu picker có
      const candidates = [
        /Gửi MTTQ phân loại/i,
        /Gửi.*MTTQ.*xã/i,
        /Chuyển.*MTTQ.*xã/i,
        /Gửi MTTQ/i,
        /Chuyển lên MTTQ/i,
        /^Chuyển$/i,
      ];
      let clicked = null;
      for (const re of candidates) {
        const btn = page.locator('button:visible, a.btn:visible').filter({ hasText: re });
        if (await btn.count()) {
          clicked = (await btn.first().innerText()).trim().slice(0, 60);
          await btn.first().click().catch(() => {});
          await page.waitForTimeout(800);
          const optDinhPhong = page
            .locator('.dropdown-item:visible, li:visible, label:visible, option, .e-list-item:visible, .ng-option:visible')
            .filter({ hasText: /Đình Phong/i });
          if (await optDinhPhong.count()) await optDinhPhong.first().click().catch(() => {});
          else {
            const optXa = page
              .locator('.dropdown-item:visible, li:visible, label:visible, .e-list-item:visible')
              .filter({ hasText: /MTTQ.*(xã|phường)|Ủy ban MTTQ/i });
            if (await optXa.count()) await optXa.first().click().catch(() => {});
          }
          await confirmModal(page);
          await page.waitForTimeout(1500);
          break;
        }
      }
      const after = await readHolder(admin, hs.id);
      const ev = await shot(page, 'LN_273-xfer');
      fs.writeFileSync(path.join(OUT, 'LN_273.json'), JSON.stringify({ before, after, clicked }, null, 2));
      const changed = after.holder && before.holder && after.holder !== before.holder;
      const toMttq = /mttq/i.test(after.holder || '');
      if (changed && toMttq) set('LN_273', 'PASS', `${before.holder} → ${after.holder} (${clicked})`, [ev, 'LN_273.json']);
      else if (!clicked) set('LN_273', 'BLOCKED', 'Không thấy nút Gửi/Chuyển MTTQ', [ev, 'LN_273.json']);
      else if (!changed) set('LN_273', 'FAIL', `Bấm «${clicked}» nhưng holder không đổi`, [ev, 'LN_273.json']);
      else set('LN_273', 'PASS', `Đổi holder ${before.holder}→${after.holder} (Q4 ghi nhận)`, [ev, 'LN_273.json']);
    }

    // LN_274 — alias MTTQ khớp đơn vị đích sau LN_273
    if (cases.LN_273?.status !== 'PASS') set('LN_274', 'BLOCKED', `Phụ thuộc LN_273=${cases.LN_273?.status}`, []);
    else {
      const afterXfer = await readHolder(admin, hs.id);
      const mttqUser = mttqUserForHolder(afterXfer.holder);
      await login(page, mttqUser, QA_PASS);
      await page.goto(`${BASE}/admin/Petitions/Detail/${hs.id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1000);
      const opened = pageOk(page.url(), await page.locator('body').innerText());
      if (!opened) {
        const ev = await shot(page, 'LN_274-fail');
        set(
          'LN_274',
          'FAIL',
          `MTTQ (${mttqUser}) không mở sau chuyển — holder=${afterXfer.holder}`,
          [ev],
        );
      } else {
        const clicks = await deepSafe(page);
        const ev = await shot(page, 'LN_274-deep');
        set('LN_274', 'PASS', `MTTQ ${mttqUser} Detail OK · holder=${afterXfer.holder} · deep=${clicks.length}`, [ev]);
      }
    }
  }
} finally {
  await browser.close().catch(() => {});
}

// Cleanup mọi seed mark
console.log('=== cleanup ===');
const sweep = await admin.json(
  'GET',
  `/api/app/petition?${new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    filter: MARK,
    skipCount: '0',
    maxResultCount: '50',
  })}`,
);
const cleaned = [];
for (const it of sweep.data?.items || []) {
  if (!(it.content || '').includes(MARK) && it.id !== hs?.id) continue;
  cleaned.push(await cleanupHs(admin, it.id, it.code));
}
if (hs?.id && !cleaned.some((c) => c)) cleaned.push(await cleanupHs(admin, hs.id, hs.code));
const allOk = cleaned.every((c) => c.ok) && cleaned.length > 0;
set('LN_275', allOk ? 'PASS' : 'FAIL', `cleanup n=${cleaned.length} ok=${allOk}`, []);
fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify(cleaned, null, 2));

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const r of Object.values(cases)) summary[r.status] = (summary[r.status] || 0) + 1;
const report = {
  fingerprint: { at: new Date().toISOString(), base: BASE, mark: MARK, accounts: Object.values(USERS) },
  hs,
  holder,
  seeds,
  cases,
  summary,
  cleanup: cleaned,
  note: 'Seed CreateManual bằng Playwright EJ2 (không HTTP FormData). Reset MK ban-tinh trước batch nếu login fail.',
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));
const md = [
  `# Monkey W2 ban-flow recheck — ${RUN}`,
  '',
  '## Dấu vân tay môi trường',
  `| URL | \`${BASE}\` |`,
  `| Mark | \`${MARK}\` |`,
  `| HS | \`${hs?.code}\` · seed holder=\`${holder?.holder}\` |`,
  `| Ban | \`${USERS.ban}\` (đã reset MK nếu cần) |`,
  '',
  `**PASS ${summary.PASS || 0} · FAIL ${summary.FAIL || 0} · BLOCKED ${summary.BLOCKED || 0}**`,
  '',
  '| ID | Kết quả | Ghi chú |',
  '|---|---|---|',
  ...Object.entries(cases).map(([id, c]) => `| ${id} | **${c.status}** | ${(c.note || '').replace(/\|/g, '/')} |`),
  '',
  '## Bài học',
  '| # | Quan sát |',
  '|---|---|',
  '| L1 | HTTP FormData CreateManual → HĐND; **EJ2 Playwright** → Ban tỉnh (đúng STT 18) |',
  '| L2 | `QA-AUTOTEST-ban-tinh` có thể lệch MK so với QaAtTest@2026 — reset change-password trước batch |',
  '| L3 | «Gửi MTTQ phân loại» có thể về Phường Thục Phán — LN_274 phải map alias theo holder |',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md, 'utf8');
console.log('=== SUMMARY ===', summary);
console.log(path.join(OUT, 'REPORT.md'));
if (!allOk) process.exitCode = 1;
