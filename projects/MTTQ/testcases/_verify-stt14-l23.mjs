/**
 * Verify L-23 / Excel STT 14 — Devon (verify-bug).
 * Phase 1: chứng nhân LN_242 → case gốc LN_233·234·235 (PASS thì lặp đủ 3).
 * Không chạy regression (chờ QA duyệt scope).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const RUN = '2026-09-18-verify-l23-stt14';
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
const MARK = `QA-AUTOTEST-V14-${STAMP}`;

const USERS = {
  ban: 'QA-AUTOTEST-ban-xa',
  mttq: 'QA-AT-mttq-xa-a',
  hdnd: 'QA-AT-hdnd-xa-a',
  ubnd: 'QA-AT-ubnd-xa-a',
};

const results = {};
const attempts = { LN_233: [], LN_234: [], LN_235: [] };
const created = [];
const log = [];

function set(id, status, note, evidence = []) {
  results[id] = { status, note, evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${note.slice(0, 200)}`);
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
    'Input.SenderEmail': `v14-${STAMP}@example.com`,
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
  let sameSamples = [];
  let otherSamples = [];
  for (const m of modals) {
    const opts = (m.opts || []).filter((o) => o && !/^(—|--|chọn)/i.test(o));
    const unitOpts = opts.filter((o) => /ủy ban mttq|mttq việt nam|hđnd |ubnd |xã |phường /i.test(o));
    const other = unitOpts.filter((o) => !/đình phong/i.test(o));
    const same = other.filter((o) => kindRe.test(o));
    if (unitOpts.length) hasUnitPicker = true;
    if (same.length) hasSameType = true;
    if (other.length && !same.length) hasWrongTypeOnly = true;
    sameSamples = sameSamples.concat(same.slice(0, 4));
    otherSamples = otherSamples.concat(other.slice(0, 4));
    notes.push(`${m.action}: same=${same.length} other=${other.slice(0, 4).join('|')}`);
  }
  return { hasSameType, hasUnitPicker, hasWrongTypeOnly, notes, sameSamples, otherSamples };
}

async function probeChuyen(page, hsId, user, kindRe, tag) {
  await page.context().clearCookies();
  await loginPage(page, user, QA_PASS);
  let d = await openDetail(page, hsId);
  if (d.is404) {
    await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const href = await page.locator('a[href*="/Petitions/Detail/"]').first().getAttribute('href').catch(() => null);
    if (!href) return { status: 'BLOCKED', note: `${tag}: không mở HS / list trống`, modals: [] };
    await page.goto(new URL(href, BASE).toString(), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    d = await openDetail(page, href.match(/[a-f0-9-]{36}/i)?.[0]);
  }
  const chuyen = d.buttons.filter((b) => /chuyển/i.test(b) && !/xác nhận|hủy/i.test(b));
  const modals = [];
  for (const t of chuyen.slice(0, 5)) {
    await closeModal(page);
    await clickText(page, t.slice(0, 60));
    await page.waitForTimeout(900);
    const m = await readModal(page);
    modals.push({ action: t, ...m });
    await shot(page, `${tag}-${t.slice(0, 24).replace(/\W/g, '_')}`);
    await closeModal(page);
  }
  const a = analyzeSameType(modals, kindRe);
  if (a.hasSameType) return { status: 'PASS', note: a.notes.join(' · '), modals, a };
  if (chuyen.length && a.hasUnitPicker)
    return { status: 'FAIL', note: `Có chọn ĐV nhưng chưa cùng loại. ${a.notes.join(' · ')}`, modals, a };
  if (chuyen.length) return { status: 'FAIL', note: `Có nút chuyển nhưng không picker xã. ${a.notes.join(' · ')}`, modals, a };
  return { status: 'FAIL', note: `Không nút chuyển. btns=${d.buttons.slice(0, 12).join(';')}`, modals, a };
}

if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error('Sai hệ: ' + BASE);
const admin = new Client('v14-admin');
{
  const login = await admin.login('admin', ADMIN_PASS);
  if (!login.ok) throw new Error('admin login fail: ' + login.reason);
}

const fingerprint = {
  at: new Date().toISOString(),
  base: BASE,
  expectHost: 'ubmattran-caobang.ddns.net',
  mark: MARK,
  scope: 'verify L-23 / Excel STT 14',
  excel:
    'STT 14 — Bổ sung quy trình xã-xã (MTTQ A→MTTQ B, HĐND A→HĐND B, UBND A→UBND B) · ready for test',
  bug: 'L-23',
  caseGoc: ['LN_234', 'LN_235'],
  caseOkTruoc: ['LN_233'],
};
fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

let hsXa;

try {
  // ═══ 1. Chứng nhân LN_242 ═══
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
    set(
      'LN_242',
      ok ? 'PASS' : 'FAIL',
      `Ban+MTTQ admin login. banOk=${/hồ sơ|kiến nghị/i.test(banHome)} mttqOk=${/hồ sơ|kiến nghị/i.test(mttqHome)}`,
      [ev1, ev2],
    );
    if (!ok) {
      fs.writeFileSync(path.join(OUT, 'STOP-WITNESS.md'), 'Chứng nhân FAIL — dừng, không kết luận L-23\n');
      throw new Error('witness fail');
    }
  }

  // ═══ Seed + Ban → MTTQ ═══
  hsXa = await createHs(admin, { level: 'XA', suffix: 'l23' });
  log.push({ seedXa: hsXa });
  if (!hsXa.id) throw new Error('Không tạo được HS xã');

  await ctx.clearCookies();
  const afterBan = await banSendToMttq(page, hsXa.id);
  await shot(page, 'ban-sent-mttq');
  log.push({ afterBan: { step: afterBan.step, holding: afterBan.holding, code: hsXa.code } });

  const probes = [
    { id: 'LN_233', user: USERS.mttq, re: /ủy ban mttq|mttq việt nam.*(xã|phường)/i, tag: 'LN233' },
    { id: 'LN_234', user: USERS.hdnd, re: /hđnd /i, tag: 'LN234' },
    { id: 'LN_235', user: USERS.ubnd, re: /ubnd /i, tag: 'LN235' },
  ];

  for (const p of probes) {
    // Lần 1 bắt buộc
    let r = await probeChuyen(page, hsXa.id, p.user, p.re, `${p.tag}-a1`);
    attempts[p.id].push({ n: 1, status: r.status, note: r.note, a: r.a });
    console.log(`  ${p.id} attempt 1 → ${r.status}`);

    if (r.status === 'PASS') {
      // Lặp thêm 2 lần (verify-bug: PASS 3/3)
      for (let n = 2; n <= 3; n++) {
        r = await probeChuyen(page, hsXa.id, p.user, p.re, `${p.tag}-a${n}`);
        attempts[p.id].push({ n, status: r.status, note: r.note, a: r.a });
        console.log(`  ${p.id} attempt ${n} → ${r.status}`);
        if (r.status !== 'PASS') break;
      }
    }

    const statuses = attempts[p.id].map((x) => x.status);
    const allPass = statuses.length === 3 && statuses.every((s) => s === 'PASS');
    const anyFail = statuses.includes('FAIL');
    const flaky = statuses.includes('PASS') && statuses.includes('FAIL');
    let overall = 'FAIL';
    if (allPass) overall = 'PASS';
    else if (flaky) overall = 'FLAKY';
    else if (statuses.includes('BLOCKED') && !anyFail) overall = 'BLOCKED';
    else if (statuses[0] === 'FAIL') overall = 'FAIL';

    const note = attempts[p.id].map((x) => `#${x.n}:${x.status} ${x.note}`).join(' || ').slice(0, 500);
    set(p.id, overall, note, []);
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

const verdict = (() => {
  if (results.LN_242?.status === 'FAIL') return { status: 'BLOCKED', reason: 'Chứng nhân FAIL — môi trường đổi' };
  const goc = ['LN_234', 'LN_235'];
  if (goc.some((id) => results[id]?.status === 'FLAKY')) return { status: 'FLAKY', reason: 'Case gốc đổi kết quả giữa các lần' };
  if (goc.some((id) => results[id]?.status === 'FAIL')) return { status: 'REOPEN', reason: 'Case gốc vẫn FAIL' };
  if (goc.every((id) => results[id]?.status === 'PASS') && results.LN_233?.status === 'PASS')
    return { status: 'VERIFIED', reason: 'LN_233·234·235 PASS 3/3' };
  if (goc.some((id) => results[id]?.status === 'BLOCKED')) return { status: 'BLOCKED', reason: 'Case gốc BLOCKED' };
  return { status: 'PARTIAL', reason: 'Một phần nhánh PASS' };
})();

fs.writeFileSync(
  path.join(OUT, 'results.json'),
  JSON.stringify({ fingerprint, verdict, results, attempts, created, log, cleanup }, null, 2),
);
fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify(cleanup, null, 2));

const lines = [
  '# Verify L-23 / Excel STT 14 — 2026-09-18',
  '',
  '| | |',
  '|---|---|',
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${fingerprint.at} |`,
  `| Mark | \`${MARK}\` |`,
  `| Excel | STT 14 · ready for test · xã↔xã cùng loại |`,
  `| Bug | **L-23** |`,
  `| Case gốc | LN_234 (HĐND) · LN_235 (UBND) |`,
  `| Chứng nhân | LN_242 → **${results.LN_242?.status || '?'}** |`,
  `| **Kết luận** | **${verdict.status}** — ${verdict.reason} |`,
  `| Cleanup | ${cleanup.filter((c) => c.del === 200 || c.del === 204).length}/${created.length} HS |`,
  '',
  '## Kết quả từng case',
  '',
  '| ID | KQ | Số lần | Ghi chú |',
  '|---|---|---|---|',
];
for (const id of ['LN_242', 'LN_233', 'LN_234', 'LN_235']) {
  const r = results[id];
  if (!r) continue;
  const n = attempts[id]?.length || 1;
  lines.push(`| ${id} | **${r.status}** | ${n} | ${(r.note || '').replace(/\|/g, '/').slice(0, 280)} |`);
}
lines.push('', '## Attempts chi tiết', '');
for (const id of ['LN_233', 'LN_234', 'LN_235']) {
  lines.push(`### ${id}`);
  for (const a of attempts[id] || []) {
    lines.push(`- Lần ${a.n}: **${a.status}** — ${(a.note || '').slice(0, 300)}`);
  }
  lines.push('');
}
if (verdict.status === 'VERIFIED') {
  lines.push('## Đề xuất scope regression (chờ QA duyệt — H-03)', '');
  lines.push('```');
  lines.push('========================================');
  lines.push('ĐỀ XUẤT SCOPE REGRESSION — Bug L-23 / STT 14');
  lines.push('========================================');
  lines.push('Dev sửa:     filter Đơn vị chính cùng loại (HĐND→HĐND, UBND→UBND)');
  lines.push('Đã VERIFIED: LN_233·234·235 — PASS 3/3');
  lines.push('');
  lines.push('VÒNG 1 (~10 phút)');
  lines.push('  LN_236  Chuyển khác loại bị chặn / đo picker MTTQ');
  lines.push('  LN_239·240·241  Ban đầu luồng (cạnh STT 15)');
  lines.push('VÒNG 2 (~10 phút)');
  lines.push('  LN_198  Chuyển đơn vị 3 màn');
  lines.push('  LN_209  Hạn xử lý sau chuyển (L-19 còn mở)');
  lines.push('VÒNG 3');
  lines.push('  E2E_BAN_TINH  Ban tỉnh đầu luồng');
  lines.push('========================================');
  lines.push('```');
  lines.push('');
  lines.push('QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `bỏ qua` — **chưa chạy regression**.');
} else if (verdict.status === 'REOPEN') {
  lines.push('## REOPEN — so với lần trước', '');
  lines.push('- Lần 16/09: LN_233 PASS · LN_234 FAIL (thấy MTTQ) · LN_235 FAIL (thấy HĐND)');
  lines.push('- Lần 18/09 regression sáng: LN_233 PASS · LN_234 PASS (HĐND) · LN_235 FAIL (không picker)');
  lines.push('- Lần verify này: xem bảng trên — cập nhật triệu chứng nếu khác.');
  lines.push('');
  lines.push('Giữ **L-23** trên `BUG-LIST-lang-nghe.md`. Không đóng ADO.');
}
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
console.log('\nVERDICT', verdict);
console.log('OUT', OUT);
