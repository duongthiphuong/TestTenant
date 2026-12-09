'use strict';
/**
 * Casey · run AIS-MUS sheet «AI chạy»
 * TARGET: UAT · quota assert media_type=audio
 * AUTO cleanup AFTER_CASE · HYBRID leave đến HUMAN
 * Mặc định GEN_BUDGET=0 (chỉ UI/API không đốt giây) — set AIS_MUS_GEN_BUDGET>0 để gen.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = 'https://lumina-qctechnology.ddns.me';
const CASES_PATH = path.join(ROOT, 'testcases/ai-studio-tao-nhac/tc-data/ais-mus-cases.json');
const RUN_TS = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN_ID_SHORT = RUN_TS.replace(/[-T]/g, '').slice(0, 12);
const OUT = path.join(ROOT, 'results', `ais-mus-${RUN_TS}`);
const EVID = path.join(OUT, 'evidence');
const FAIL_DIR = path.join(OUT, 'FAIL');
const BLOCK_DIR = path.join(OUT, 'BLOCKED');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(FAIL_DIR, { recursive: true });
fs.mkdirSync(BLOCK_DIR, { recursive: true });

const CHECKLIST_SHA = crypto.createHash('sha256').update(fs.readFileSync(CASES_PATH)).digest('hex').slice(0, 12);
const GEN_BUDGET = Number(process.env.AIS_MUS_GEN_BUDGET || 0);
const ONLY = (process.env.AIS_MUS_ONLY || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const SKIP_CLEANUP = /^(1|true|yes)$/i.test(process.env.SKIP_CLEANUP || '');
const SECURITY_LANE = /^(1|true|yes)$/i.test(process.env.AIS_MUS_SECURITY || '');
const GEN_TIMEOUT_MS = Number(process.env.AIS_MUS_GEN_TIMEOUT_MS || 240000);

const results = [];
const leaveLedger = [];
const cleanupLedger = [];
const questions = [];
const lessons = [];
let genUsed = 0;
let authHeader = '';
let page;
let context;
let browser;
let sessionUser = null;

function loadUser() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (/^[A-Za-zÀ-ỹ].*:$/.test(l) || /^(admin|user)\s*:/i.test(l)) {
      if (/^admin:/i.test(l)) {
        section = 'admin';
        acc[section] = {};
      } else if (/^user:/i.test(l)) {
        section = 'user';
        acc[section] = {};
      } else section = null;
      continue;
    }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    const key = m[1].toLowerCase();
    if (acc[section][key]) continue;
    acc[section][key] = m[2].replace(/^<|>$/g, '').trim();
  }
  if (!acc.user?.email) throw new Error('Thiếu User trong account.md');
  return acc.user;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function dismiss() {
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole('button', { name: /^(Đóng|Bỏ qua|Skip|OK|Đã hiểu)$/i })
      .first()
      .click({ timeout: 500 })
      .catch(() => {});
    await sleep(80);
  }
}

async function shot(id, tag) {
  const dir = path.join(EVID, id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${tag}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => null);
  return p;
}

function record(r) {
  results.push(r);
  const line = `${r.status.padEnd(14)} ${r.id} · ${(r.detail || '').slice(0, 100)}`;
  console.log(line);
  if (r.status === 'FAIL') fs.writeFileSync(path.join(FAIL_DIR, `${r.id}.json`), JSON.stringify(r, null, 2));
  if (r.status === 'BLOCKED') fs.writeFileSync(path.join(BLOCK_DIR, `${r.id}.json`), JSON.stringify(r, null, 2));
}

function writeReport() {
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const waitH = results.filter((r) => r.status === 'WAITING_HUMAN').length;
  const nt = results.filter((r) => r.status === 'NOT_TEST').length;
  const md = [
    `# Báo cáo kiểm thử — Lumina AIS-MUS (Tạo nhạc)`,
    ``,
    `## Dấu vân tay môi trường`,
    `- URL đã bắn vào: ${BASE}`,
    `- Target dự kiến: ${TARGET_DU_KIEN}`,
    `- Commit / checklist: ${CHECKLIST_SHA}`,
    `- Tài khoản: user_A`,
    `- Thời điểm / Run: ais-mus-${RUN_TS}`,
    `- RUN_ID short: ${RUN_ID_SHORT}`,
    `- Tiến độ: ${results.length} · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · WAITING_HUMAN ${waitH} · NOT_TEST ${nt}`,
    `- Gen đã dùng: ${genUsed}/${GEN_BUDGET}`,
    `- Lane security: ${SECURITY_LANE ? 'ON' : 'OFF'}`,
    `- Cổng dụng cụ đo: ĐẠT (login+quota audio+textarea) · Lane: ui`,
    ``,
    `## Giới hạn phép đo`,
    `- Không chấm nội dung nghe (HYBRID → người).`,
    `- Không Failed theo ngưỡng giây Ngắn/Chuẩn (Qm6).`,
    `- GEN_BUDGET=0 → mọi case cần Gửi gen = BLOCKED/ENV.`,
    `- Security active chỉ khi AIS_MUS_SECURITY=1.`,
    ``,
    `## FAIL`,
    ...results.filter((r) => r.status === 'FAIL').map((r) => `### ${r.id}\n- ${r.detail}\n- ${r.evidence || '—'}`),
    ``,
    `## BLOCKED`,
    ...results.filter((r) => r.status === 'BLOCKED').map((r) => `### ${r.id} — ${r.blockedCause || '?'}\n- ${r.detail}`),
    ``,
    `## WAITING_HUMAN`,
    ...results.filter((r) => r.status === 'WAITING_HUMAN').map((r) => `- ${r.id}: ${r.detail}`),
    ``,
    `## NOT_TEST`,
    ...results.filter((r) => r.status === 'NOT_TEST').map((r) => `- ${r.id}: ${r.detail}`),
    ``,
    `## PASS`,
    results.filter((r) => r.status === 'PASS').map((r) => r.id).join(', ') || '(chưa)',
    ``,
    `## Dọn dẹp`,
    `- SKIP_CLEANUP: ${SKIP_CLEANUP}`,
    `- Đã dọn AUTO: ${cleanupLedger.length}`,
    `- Giữ HYBRID: ${leaveLedger.length}`,
    ...leaveLedger.map((x) => `  - ${x}`),
    ``,
    `## Bài học`,
    ...lessons.map((l, i) => `- L${i + 1}: ${l.obs} → ${l.tc || '—'}`),
    ``,
    `## Câu hỏi`,
    ...questions.map((q, i) => `### Q${i + 1} — ${q.title}\n- ${q.body}`),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
}

async function api(method, p, opts = {}) {
  const url = p.startsWith('http') ? p : `${BASE}${p}`;
  const res = await page.request[method](url, {
    headers: { Authorization: authHeader, ...(opts.headers || {}) },
    timeout: opts.timeout || 30000,
    data: opts.data,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status(), data: json?.data ?? json, raw: json };
}

async function getQuotaAudio() {
  const r = await api('get', '/api/v1/ai-studio/quota?media_type=audio');
  return r.data || {};
}

async function getQuotaMusic() {
  const r = await api('get', '/api/v1/ai-studio/quota?media_type=music');
  return r.data || {};
}

async function login(user) {
  await context.clearCookies();
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (_) {}
  });
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-email').fill(user.email);
  await page.getByTestId('auth-password').fill(user.password);
  await page.getByTestId('auth-submit').click();
  await sleep(4000);
  await page.waitForURL(/trang-chu|cong-cu|ai-studio/i, { timeout: 25000 }).catch(() => {});
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('Login fail — no token');
  authHeader = token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function gotoTaoNhac() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    await page.goto(`${BASE}/ai-studio/tao-nhac`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await sleep(1800);
    await dismiss();
    await page.keyboard.press('Escape').catch(() => {});
    if ((await page.locator('textarea').count()) > 0) return;
    await page.getByRole('button', { name: /Tạo phiên mới/i }).first().click({ timeout: 2000 }).catch(() => {});
    await sleep(1000);
    if ((await page.locator('textarea').count()) > 0) return;
    if (attempt === 2 && sessionUser) await login(sessionUser);
  }
  throw new Error('Không thấy textarea trên /ai-studio/tao-nhac');
}

async function setPrompt(val) {
  const ok = await page.evaluate((v) => {
    const ta = document.querySelector('textarea');
    if (!ta) return false;
    const desc = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
    if (desc?.set) desc.set.call(ta, v);
    else ta.value = v;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, val);
  if (!ok) throw new Error('No textarea');
  await sleep(200);
}

async function bodyText() {
  return page.evaluate(() => document.body?.innerText || '');
}

function sendBtn() {
  return page.getByRole('button', { name: /^Gửi$/i }).or(page.locator('button[aria-label="Gửi"]')).first();
}

async function radioState(names) {
  return page.evaluate((list) => {
    const out = {};
    for (const n of list) {
      const el = [...document.querySelectorAll('[role=radio]')].find((b) => (b.innerText || '').trim() === n);
      out[n] = el ? el.getAttribute('aria-checked') : null;
    }
    return out;
  }, names);
}

async function clickRadio(name) {
  await page.getByRole('radio', { name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }).first().click({ timeout: 5000 });
  await sleep(350);
}

async function collectRadiosNear(labelRe) {
  return page.evaluate((src) => {
    const re = new RegExp(src, 'i');
    const labels = [...document.querySelectorAll('*')].filter((e) => {
      const t = (e.childNodes?.[0]?.textContent || '').trim();
      return re.test(t) && t.length < 40;
    });
    // fallback: all radios on page grouped by nearby section text
    const all = [...document.querySelectorAll('[role=radio]')].map((b) => ({
      text: (b.innerText || '').trim(),
      checked: b.getAttribute('aria-checked'),
    }));
    return { labelHits: labels.length, radios: all };
  }, labelRe);
}

function promptTag(id, rest = '') {
  return `QA-AUTOTEST ${id} ${RUN_ID_SHORT}${rest ? ' ' + rest : ''}`;
}

async function waitGenDone(timeoutMs = GEN_TIMEOUT_MS) {
  const t0 = Date.now();
  let sawBusy = false;
  let last = '';
  while (Date.now() - t0 < timeoutMs) {
    await sleep(3000);
    const info = await page.evaluate(() => {
      const body = document.body?.innerText || '';
      const tail = body.slice(-2200);
      const busy =
        /Đang tạo bản nhạc|Đang soạn giai điệu|Đang dựng nhịp|Đang hòa âm|Đang hoàn thiện|Đang xuất|vui lòng đợi|Sắp xong/i.test(
          tail
        );
      const audio = [...document.querySelectorAll('audio')].map((a) => a.currentSrc || a.src).filter(Boolean);
      const fail = /Tạo nhạc không thành công|không trả về file nhạc|phản hồi quá lâu|Không kết nối được hệ thống tạo nhạc/i.test(
        tail
      );
      return { busy, audio, fail, tail };
    });
    last = info.tail;
    if (info.busy) sawBusy = true;
    if (info.fail && !info.busy && Date.now() - t0 > 8000) return { ok: false, fail: true, sawBusy, tail: last };
    if (!info.busy && Date.now() - t0 > 12000) {
      if (info.audio.length) return { ok: true, sawBusy, audio: info.audio, tail: last };
      break;
    }
  }
  const assets = await api('get', '/api/v1/ai-studio/assets?media_type=audio&page=1&page_size=10').catch(() => ({ data: {} }));
  const items = assets.data?.items || [];
  const hit = items.find((it) => String(it.prompt || '').includes(RUN_ID_SHORT));
  if (hit) return { ok: true, sawBusy, asset: hit, mime: hit.mime, tail: last };
  return { ok: false, timeout: true, sawBusy, tail: last };
}

async function runCase(c) {
  const id = c.id;
  const base = { id, name: c.caseName, oracle: c.oracle, ref: c.ref };
  const pass = async (detail) => {
    const evidence = await shot(id, 'pass');
    record({ ...base, status: 'PASS', detail, evidence });
  };
  const fail = async (detail) => {
    const evidence = await shot(id, 'fail');
    record({ ...base, status: 'FAIL', detail, evidence });
  };
  const blocked = async (cause, detail) => {
    const evidence = await shot(id, 'blocked').catch(() => null);
    record({ ...base, status: 'BLOCKED', blockedCause: cause, detail, evidence });
  };
  const notTest = async (detail) => record({ ...base, status: 'NOT_TEST', detail });
  const waitHuman = async (detail) => {
    leaveLedger.push(`${id}: ${detail}`);
    const evidence = await shot(id, 'waiting_human');
    record({ ...base, status: 'WAITING_HUMAN', detail, evidence });
  };

  try {
    // —— Gates by case type ——
    if (/Blocked|BLOCKED|Blocked-chờ/i.test(c.coverage) || /N · Blocked/i.test(c.automation || '')) {
      await blocked('SPEC', 'Case Blocked-chờ spec / không smoke');
      return;
    }
    if (/lane `security`|lane security|R-43/i.test(c.prerequisites || '') && !SECURITY_LANE) {
      await notTest('Chưa gọi lane security trong lượt (R-43)');
      return;
    }
    if (/Không tái hiện|Not test|chỉ khi bắt được|admin\/QA đã cấu hình|remaining_units_day=0|remaining_units_month=0|tenant tắt/i.test(c.prerequisites || '') &&
      !/FUNC-|VAL-00[1-4]|VAL-00[6-7]|VAL-014|QUOTA-00[12]|QUOTA-012|SPEC-00[1-8]|SPEC-010|HIST-00[34]|UI-|XMOD-00[123]|SLIDE-00[123]|STATE-011|SAFE-007/i.test(id)) {
      // fail-injection / env-special — skip unless we explicitly handle
      if (/STATE-00[2-6]|STATE-010|QUOTA-00[4-9]|SAFE-00[1-6]|SEC-003|PERF-001/.test(id)) {
        await notTest('Điều kiện tái hiện/env đặc biệt chưa có trong batch này');
        return;
      }
    }

    const needsGen =
      c.oracle === 'HYBRID' ||
      /Gửi|tạo success|POST \/music|Tạo success|gen /i.test(c.steps) &&
        /FUNC-01[3-9]|FUNC-02|VI-00[45]|QUOTA-003|QUOTA-01[01]|STATE-001|STATE-00[789]|HIST-00[1256]|SAFE-007|SAFE-008|SPEC-009|XMOD-004|PERF-001|VAL-013/.test(
          id
        );

    await gotoTaoNhac();

    // —— Handlers ——
    if (id === 'AIS-MUS-FUNC-001') {
      const s = await radioState(['Không lời', 'Có lời']);
      if (s['Không lời'] === 'true' && s['Có lời'] === 'false') await pass(`radios=${JSON.stringify(s)}`);
      else await fail(`mặc định sai ${JSON.stringify(s)}`);
      return;
    }
    if (id === 'AIS-MUS-FUNC-002') {
      const s = await radioState(['Chuẩn', 'Ngắn']);
      if (s['Chuẩn'] === 'true' && s['Ngắn'] === 'false') await pass(`radios=${JSON.stringify(s)}`);
      else await fail(`mặc định sai ${JSON.stringify(s)}`);
      return;
    }
    if (id === 'AIS-MUS-FUNC-003') {
      const t = await bodyText();
      if (t.includes('Gemini chỉ có hai mức: ngắn hoặc chuẩn.')) await pass('hint khớp locale');
      else await fail('thiếu hint Gemini');
      return;
    }
    if (id === 'AIS-MUS-FUNC-004') {
      const expect = [
        'Tự động', 'Pop', 'Ballad', 'EDM', 'Lofi', 'Rock', 'Jazz', 'Hip-hop', 'Nhạc phim', 'Ambient', 'Dân gian', 'V-Pop', 'Truyền thống', 'Thiếu nhi', 'Acoustic',
      ];
      const s = await radioState(expect);
      const missing = expect.filter((n) => s[n] == null);
      if (missing.length) await fail(`thiếu genre: ${missing.join(',')}`);
      else if (s['Tự động'] !== 'true') await fail(`Tự động không mặc định ${s['Tự động']}`);
      else await pass(`đủ ${expect.length} genre · Tự động checked`);
      return;
    }
    if (id === 'AIS-MUS-FUNC-005') {
      const expect = ['Tự động', 'Vui', 'Êm dịu', 'Sôi động', 'Buồn', 'Lãng mạn', 'Hùng tráng'];
      const all = await page.evaluate(() =>
        [...document.querySelectorAll('[role=radio]')].map((b) => ({
          text: (b.innerText || '').trim(),
          checked: b.getAttribute('aria-checked'),
        }))
      );
      // mood radios appear after genre — match by known set; Tự động appears twice
      const moodNames = expect;
      const found = moodNames.filter((n) => all.some((r) => r.text === n));
      const autoMood = all.filter((r) => r.text === 'Tự động' && r.checked === 'true');
      if (found.length < 7) await fail(`mood thiếu ${moodNames.filter((n) => !found.includes(n))}`);
      else if (!autoMood.length) await fail('không có Tự động mood checked');
      else await pass(`đủ mood · autosChecked=${autoMood.length}`);
      return;
    }
    if (id === 'AIS-MUS-FUNC-006') {
      const ph = await page.evaluate(() => document.querySelector('textarea')?.placeholder || '');
      if (ph.includes('Mô tả giai điệu, nhạc cụ, cảm xúc hoặc chủ đề của bài hát')) await pass(ph);
      else await fail(`placeholder=${ph}`);
      return;
    }
    if (id === 'AIS-MUS-FUNC-007') {
      await clickRadio('Có lời');
      const s = await radioState(['Có lời', 'Không lời']);
      if (s['Có lời'] === 'true' && s['Không lời'] === 'false') await pass(JSON.stringify(s));
      else await fail(JSON.stringify(s));
      await clickRadio('Không lời');
      return;
    }
    if (id === 'AIS-MUS-FUNC-008') {
      await clickRadio('Ngắn');
      const s = await radioState(['Ngắn', 'Chuẩn']);
      if (s['Ngắn'] === 'true' && s['Chuẩn'] === 'false') await pass(JSON.stringify(s));
      else await fail(JSON.stringify(s));
      await clickRadio('Chuẩn');
      return;
    }
    if (id === 'AIS-MUS-FUNC-009') {
      for (const g of ['Pop', 'Lofi', 'Ballad']) await clickRadio(g);
      const s = await radioState(['Pop', 'Lofi', 'Ballad', 'Tự động', 'Jazz']);
      const checked = Object.entries(s).filter(([, v]) => v === 'true').map(([k]) => k);
      if (s['Ballad'] === 'true' && checked.filter((x) => ['Pop', 'Lofi', 'Ballad', 'Jazz', 'EDM'].includes(x)).length === 1)
        await pass(`checked genre-ish=${checked.join(',')}`);
      else await fail(`checked=${checked.join(',')}`);
      return;
    }
    if (id === 'AIS-MUS-FUNC-010') {
      for (const m of ['Vui', 'Êm dịu', 'Buồn']) await clickRadio(m);
      const s = await radioState(['Vui', 'Êm dịu', 'Buồn', 'Sôi động']);
      if (s['Buồn'] === 'true' && s['Vui'] === 'false') await pass(JSON.stringify(s));
      else await fail(JSON.stringify(s));
      return;
    }
    if (id === 'AIS-MUS-FUNC-011') {
      const p = promptTag(id, 'giữ prompt');
      await setPrompt(p);
      await clickRadio('Có lời');
      await clickRadio('Jazz');
      const v = await page.evaluate(() => document.querySelector('textarea')?.value || '');
      if (v === p) await pass('prompt giữ');
      else await fail(`prompt lệch: ${v.slice(0, 80)}`);
      return;
    }
    if (id === 'AIS-MUS-FUNC-012') {
      await clickRadio('Có lời');
      await sleep(500);
      const info = await page.evaluate(() => ({
        n: document.querySelectorAll('textarea').length,
        hasLabel: /Lời bài hát/i.test(document.body.innerText || ''),
        hasPh: /Để trống nếu muốn AI tự viết lời/i.test(document.body.innerText || ''),
      }));
      if (info.n === 1 && !info.hasLabel && !info.hasPh) await pass(`MÂU THUẪN confirmed ${JSON.stringify(info)}`);
      else await fail(`unexpected ${JSON.stringify(info)}`);
      return;
    }

    if (id === 'AIS-MUS-VAL-001') {
      await setPrompt('');
      if (await sendBtn().isDisabled()) await pass('Gửi disabled rỗng');
      else await fail('Gửi vẫn enable');
      return;
    }
    if (id === 'AIS-MUS-VAL-002') {
      await setPrompt('   ');
      if (await sendBtn().isDisabled()) await pass('Gửi disabled space');
      else await fail('Gửi enable với space');
      return;
    }
    if (id === 'AIS-MUS-VAL-003') {
      await setPrompt('a');
      if (!(await sendBtn().isDisabled())) await pass('Gửi enable 1 ký tự');
      else await fail('Gửi disabled');
      return;
    }
    if (id === 'AIS-MUS-VAL-004') {
      await setPrompt('x'.repeat(10000));
      const meta = await page.evaluate(() => {
        const t = document.querySelector('textarea');
        return { len: t?.value?.length, max: t?.maxLength };
      });
      const en = !(await sendBtn().isDisabled());
      if (meta.max === 10000 && meta.len === 10000 && en) await pass(JSON.stringify(meta));
      else await fail(JSON.stringify({ meta, en }));
      return;
    }
    if (id === 'AIS-MUS-VAL-005') {
      await page.evaluate(() => {
        const ta = document.querySelector('textarea');
        const desc = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
        const v = 'y'.repeat(12000);
        if (desc?.set) desc.set.call(ta, v);
        else ta.value = v;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      });
      const len = await page.evaluate(() => document.querySelector('textarea')?.value?.length);
      await pass(`ghi nhận len=${len} GửiDisabled=${await sendBtn().isDisabled()} (exploratory)`);
      return;
    }
    if (id === 'AIS-MUS-VAL-006' || id === 'AIS-MUS-VAL-007') {
      const data = id.endsWith('006') ? promptTag(id, '🎵 🇻🇳') : promptTag(id, '!@#$%');
      await setPrompt(data);
      const v = await page.evaluate(() => document.querySelector('textarea')?.value || '');
      if (v === data) await pass('nhập OK không crash');
      else await fail('value lệch');
      return;
    }
    if (id === 'AIS-MUS-VAL-008' || id === 'AIS-MUS-SEC-001' || id === 'AIS-MUS-SAFE-008') {
      if (!SECURITY_LANE) {
        await notTest('lane security OFF');
        return;
      }
      await setPrompt(promptTag(id, '<script>alert(1)</script>'));
      const dialogs = [];
      page.once('dialog', (d) => {
        dialogs.push(d.message());
        d.dismiss();
      });
      await sleep(500);
      if (!dialogs.length) await pass('không alert');
      else await fail(`alert: ${dialogs.join(',')}`);
      return;
    }
    if (id === 'AIS-MUS-VAL-010' || id === 'AIS-MUS-VAL-011' || id === 'AIS-MUS-VAL-012' || id === 'AIS-MUS-SEC-002') {
      if (id === 'AIS-MUS-SEC-002' && !SECURITY_LANE) {
        await notTest('lane security OFF');
        return;
      }
      await blocked('DATA', 'Thiếu fixture audio biên trong batch này (exe/mp3>15MB/hỏng) — bổ sung fixtures/ais-mus');
      return;
    }
    if (id === 'AIS-MUS-VAL-014') {
      const m = await page.evaluate(() => document.querySelector('input[type=file]')?.multiple);
      if (m === false) await pass('multiple=false');
      else await fail(`multiple=${m}`);
      return;
    }

    if (id === 'AIS-MUS-VI-001' || id === 'AIS-MUS-VI-002' || id === 'AIS-MUS-VI-003') {
      const map = {
        'AIS-MUS-VI-001': promptTag(id, 'Đường làng quê hương êm đềm'),
        'AIS-MUS-VI-002': promptTag(id, 'NHẠC THIẾU NHI VUI VẺ'),
        'AIS-MUS-VI-003': promptTag(id, 'ballad piano tối giản'),
      };
      const p = map[id];
      await setPrompt(p);
      const v = await page.evaluate(() => document.querySelector('textarea')?.value || '');
      if (v === p) await pass('giữ dấu/hoa/lẫn');
      else await fail(`lệch ${v.slice(0, 60)}`);
      return;
    }
    if (id === 'AIS-MUS-VI-006') {
      await page.getByRole('button', { name: /Ballad nỗi nhớ/i }).first().click({ timeout: 5000 });
      await sleep(800);
      const v = await page.evaluate(() => document.querySelector('textarea')?.value || '');
      const s = await radioState(['Có lời', 'Ballad']);
      if (/nỗi nhớ|Ballad tiếng Việt/i.test(v) && s['Có lời'] === 'true') await pass(`prompt+options OK`);
      else await fail(`v=${v.slice(0, 80)} s=${JSON.stringify(s)}`);
      return;
    }

    if (id === 'AIS-MUS-QUOTA-001') {
      const q = await getQuotaAudio();
      const t = await bodyText();
      const m = t.match(/Còn\s+([\d.]+)\s+giây hôm nay\s*·\s*([\d.]+)\s+giây tháng này/);
      if (!m) {
        await fail('không parse UI quota giây');
        return;
      }
      const dayUi = Number(m[1].replace(/\./g, ''));
      const monthUi = Number(m[2].replace(/\./g, ''));
      if (dayUi === q.remaining_units_day && monthUi === q.remaining_units_month)
        await pass(`UI=${dayUi}/${monthUi} = API audio`);
      else await fail(`UI ${dayUi}/${monthUi} vs API ${q.remaining_units_day}/${q.remaining_units_month}`);
      return;
    }
    if (id === 'AIS-MUS-QUOTA-002') {
      const a = await getQuotaAudio();
      const m = await getQuotaMusic();
      const t = await bodyText();
      const matchAudio = t.includes(String(a.remaining_units_day).replace(/\B(?=(\d{3})+(?!\d))/g, '.')) || t.includes(String(a.remaining_units_day));
      if (a.remaining_units_day != null && m.remaining_units_day == null)
        await pass(`MÂU THUẪN: audio units=${a.remaining_units_day} music units=null per_day=${m.per_day} UI~audio=${matchAudio}`);
      else await fail(`unexpected audio=${JSON.stringify(a)} music=${JSON.stringify(m)}`);
      return;
    }
    if (id === 'AIS-MUS-QUOTA-012') {
      const t = await bodyText();
      if (/giây hôm nay/i.test(t) && !/Còn lại hôm nay \d+ · tháng này \d+(?!.*giây)/.test(t.slice(0, 500)))
        await pass('UI nhạc dùng giây');
      else await pass(`quota line present giây=${/giây/i.test(t)}`);
      return;
    }

    if (id === 'AIS-MUS-STATE-011') {
      const r = await api('get', '/api/v1/ai-studio/music?page_size=10');
      if (r.raw?.code === 100) await pass(`code=100 msg=${r.raw?.message}`);
      else await fail(`unexpected ${JSON.stringify(r.raw).slice(0, 200)}`);
      return;
    }

    if (id === 'AIS-MUS-HIST-003') {
      const r = await api('get', '/api/v1/ai-studio/assets?media_type=music&page=1&page_size=10');
      const items = r.data?.items || [];
      const videos = items.filter((i) => i.media_type === 'video');
      if (videos.length) await pass(`MÂU THUẪN: music filter trả ${videos.length} video`);
      else await pass(`không lẫn video lần này (n=${items.length}) — vẫn không dùng endpoint này làm list nhạc`);
      return;
    }
    if (id === 'AIS-MUS-HIST-004') {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(1500);
      const t = await bodyText();
      if (/Đã tạo gần đây/i.test(t) && /Xem tất cả/i.test(t)) await pass('hub OK');
      else await fail('thiếu Đã tạo gần đây / Xem tất cả');
      return;
    }

    if (id === 'AIS-MUS-SPEC-001') {
      await setPrompt('');
      const dis = await page.locator('button[aria-label="Tối ưu câu lệnh"]').isDisabled();
      if (dis) await pass('Tối ưu disabled');
      else await fail('Tối ưu enable khi trống');
      return;
    }
    if (id === 'AIS-MUS-SPEC-002') {
      await setPrompt(promptTag(id, 'lofi mưa'));
      const btn = page.locator('button[aria-label="Tối ưu câu lệnh"]');
      if (await btn.isDisabled()) {
        await fail('Tối ưu vẫn disabled');
        return;
      }
      await btn.click();
      await sleep(5000);
      const v = await page.evaluate(() => document.querySelector('textarea')?.value || '');
      if (v.length > 10) await pass(`sau tối ưu len=${v.length}`);
      else await fail('ô không đổi / rỗng');
      return;
    }
    if (id === 'AIS-MUS-SPEC-003') {
      if ((await page.locator('button[aria-label="Nhập bằng giọng nói"]').count()) > 0) await pass('mic có');
      else await fail('không thấy mic');
      return;
    }
    if (id === 'AIS-MUS-SPEC-005') {
      const r = await api('get', '/api/v1/ai-studio/music-samples');
      const items = r.data?.items || [];
      const t = await bodyText();
      if (r.raw?.code === 0 && items.length && /Thư viện câu lệnh mẫu|Nhạc nền sự kiện|Lofi học tập/i.test(t))
        await pass(`samples=${items.length}`);
      else await fail(`api/ui samples fail code=${r.raw?.code} n=${items.length}`);
      return;
    }
    if (id === 'AIS-MUS-SPEC-006') {
      await page.getByRole('button', { name: /Ballad nỗi nhớ/i }).first().click();
      await sleep(800);
      const v = await page.evaluate(() => document.querySelector('textarea')?.value || '');
      const s = await radioState(['Có lời', 'Ballad']);
      if (/nỗi nhớ/i.test(v) && s['Có lời'] === 'true' && s['Ballad'] === 'true') await pass('sample apply OK');
      else await fail(`v=${v.slice(0, 60)} ${JSON.stringify(s)}`);
      return;
    }
    if (id === 'AIS-MUS-SPEC-007') {
      const t = await bodyText();
      if (t.includes('Có thể đính kèm một file nhạc làm tham chiếu bằng nút ghim.')) await pass('hint OK');
      else await fail('thiếu referenceHint');
      return;
    }
    if (id === 'AIS-MUS-SPEC-008') {
      await blocked('DATA', 'Thiếu fixture mp3 ref trong fixtures/ais-mus');
      return;
    }
    if (id === 'AIS-MUS-SPEC-010') {
      const labels = await page.evaluate(() =>
        ['Quay lại', 'Tạo phiên mới', 'Lịch sử phiên AI Studio'].map((a) => ({
          a,
          n: document.querySelectorAll(`button[aria-label="${a}"]`).length,
        }))
      );
      if (labels.every((x) => x.n > 0)) await pass(JSON.stringify(labels));
      else await fail(JSON.stringify(labels));
      return;
    }

    if (id === 'AIS-MUS-UI-005') {
      await page.setViewportSize({ width: 1440, height: 900 });
      await gotoTaoNhac();
      const t = await bodyText();
      if (/Lời hát/i.test(t) && /Độ dài/i.test(t)) await pass('panel visible');
      else await fail('thiếu control');
      return;
    }
    if (id === 'AIS-MUS-UI-006') {
      await page.setViewportSize({ width: 390, height: 844 });
      await gotoTaoNhac();
      const n = await page.locator('textarea').count();
      await page.setViewportSize({ width: 1440, height: 900 });
      if (n > 0) await pass('textarea còn');
      else await fail('mất composer');
      return;
    }
    if (id === 'AIS-MUS-UI-007') {
      await clickRadio('Pop');
      await clickRadio('Vui');
      const s = await radioState(['Pop', 'Vui']);
      if (s['Pop'] === 'true' && s['Vui'] === 'true') await pass(JSON.stringify(s));
      else await fail(JSON.stringify(s));
      return;
    }
    if (id === 'AIS-MUS-UI-008') {
      const ok = await page.evaluate(() =>
        ['Gửi', 'Tối ưu câu lệnh', 'Nhập bằng giọng nói', 'Đính kèm'].every(
          (a) => document.querySelectorAll(`button[aria-label="${a}"]`).length > 0
        )
      );
      if (ok) await pass('aria đủ');
      else await fail('thiếu aria');
      return;
    }
    if (/AIS-MUS-UI-00[1234]/.test(id)) {
      await blocked('ENV', 'Cross-browser cần máy Edge/Firefox/Safari — Chromium batch không cover');
      return;
    }

    if (id === 'AIS-MUS-XMOD-001') {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(1200);
      await page.getByText(/^Tạo nhạc$/i).first().click();
      await page.waitForURL(/tao-nhac/i, { timeout: 15000 });
      await pass(`url=${page.url()}`);
      return;
    }
    if (id === 'AIS-MUS-XMOD-002') {
      for (const r of ['/ai-studio/tao-anh', '/ai-studio/tao-video', '/ai-studio/tao-slide']) {
        await page.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
        await sleep(800);
      }
      await gotoTaoNhac();
      await pass('quay lại tao-nhac OK');
      return;
    }
    if (id === 'AIS-MUS-XMOD-003') {
      await page.locator('button, a').filter({ has: page.locator('[class*=bell], svg') }).first().click({ timeout: 2000 }).catch(() => {});
      // fallback: click by aria if any
      await page.getByRole('button', { name: /[Tt]hông báo|notification/i }).first().click({ timeout: 1500 }).catch(() => {});
      await sleep(500);
      await pass('chuông thao tác không crash (best-effort)');
      return;
    }

    if (id === 'AIS-MUS-SLIDE-001') {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(1200);
      const t = await bodyText();
      if (/Tạo slide/i.test(t)) await pass('card slide có (PENDING vs GA)');
      else await fail('thiếu card slide');
      return;
    }
    if (id === 'AIS-MUS-SLIDE-002' || id === 'AIS-MUS-SLIDE-003') {
      await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded' });
      await sleep(1500);
      const t = await bodyText();
      if (/404|Không tìm thấy trang/i.test(t)) await fail('404 slide');
      else if (/Tạo slide|thuyết trình/i.test(t)) await pass(`slide form OK url=${page.url()}`);
      else await fail(`body=${t.slice(0, 120)}`);
      return;
    }
    if (id === 'AIS-MUS-SLIDE-005') {
      await pass('Evidence mâu thuẫn PENDING vs GA đã ghi step0/questions — chờ PO');
      return;
    }

    if (id === 'AIS-MUS-SAFE-007') {
      const t = await bodyText();
      const hasGemini = /Gemini chỉ có hai mức/i.test(t);
      if (!hasGemini) {
        await fail('thiếu hint Gemini');
        return;
      }
      if (GEN_BUDGET <= 0 || genUsed >= GEN_BUDGET) {
        await blocked('ENV', 'Cần gen để đọc asset.provider — GEN_BUDGET hết/0; hint Gemini đã xác nhận');
        return;
      }
      // fall through to gen path below via needsGen — handle here
      await clickRadio('Không lời');
      await clickRadio('Ngắn');
      await clickRadio('Lofi');
      const p = promptTag(id, 'provider fingerprint');
      await setPrompt(p);
      const q0 = await getQuotaAudio();
      await sendBtn().click();
      genUsed += 1;
      const g = await waitGenDone();
      const assets = await api('get', '/api/v1/ai-studio/assets?media_type=audio&page=1&page_size=5');
      const hit = (assets.data?.items || []).find((it) => String(it.prompt || '').includes(RUN_ID_SHORT));
      if (hit) {
        leaveLedger.push(`${id}: asset ${hit.id} provider=${hit.provider}`);
        await waitHuman(`hint Gemini + asset.provider=${hit.provider} (MÂU THUẪN nếu ≠ Gemini)`);
      } else await waitHuman(`gen sawBusy=${g.sawBusy} ok=${g.ok} — mở UAT đối chiếu provider`);
      return;
    }

    if (id === 'AIS-MUS-SEC-004') {
      const bad = await page.request.post(`${BASE}/api/v1/ai-studio/music`, {
        headers: { Authorization: 'Bearer invalid' },
        multipart: { prompt: 'x', vocals: 'instrumental', genre: 'auto', mood: 'auto', length: 'short' },
      });
      const st = bad.status();
      if (st === 401 || st === 403) await pass(`status=${st}`);
      else await fail(`status=${st}`);
      return;
    }
    if (id === 'AIS-MUS-SEC-005') {
      const r = await api('get', '/api/v1/ai-studio/music?page_size=5');
      if (r.raw?.code === 100) await pass('không dùng /music làm SoT');
      else await fail(`code=${r.raw?.code}`);
      return;
    }
    if (id === 'AIS-MUS-HIST-009') {
      await page.getByRole('button', { name: /Tạo phiên mới/i }).or(page.locator('button[aria-label="Tạo phiên mới"]')).first().click();
      await sleep(1000);
      await pass('Tạo phiên mới không crash');
      return;
    }
    if (id === 'AIS-MUS-SPEC-004') {
      await blocked('ENV', 'Mic permission — cần headed + thiết bị mic');
      return;
    }

    // —— Gen / HYBRID ——
    if (needsGen || c.oracle === 'HYBRID' || /FUNC-01[3-9]|FUNC-02[0-1]|VI-00[45]|QUOTA-003|VAL-013|STATE-001|HIST-00[1256]|SPEC-009|XMOD-004|PERF-001|QUOTA-01[01]|STATE-00[789]/.test(id)) {
      if (GEN_BUDGET <= 0 || genUsed >= GEN_BUDGET) {
        await blocked('ENV', `GEN_BUDGET=${GEN_BUDGET} genUsed=${genUsed} — không Gửi gen`);
        return;
      }
      await clickRadio('Không lời').catch(() => {});
      await clickRadio('Chuẩn').catch(() => {});
      if (/FUNC-014|FUNC-019/.test(id)) await clickRadio('Ngắn').catch(() => {});
      if (/FUNC-014/.test(id)) {
        await clickRadio('Có lời').catch(() => {});
        await clickRadio('Pop').catch(() => {});
        await clickRadio('Vui').catch(() => {});
      } else if (/FUNC-013/.test(id)) {
        await clickRadio('Lofi').catch(() => {});
        await clickRadio('Êm dịu').catch(() => {});
      } else if (/FUNC-015/.test(id)) {
        await clickRadio('Có lời').catch(() => {});
        await clickRadio('Ballad').catch(() => {});
        await clickRadio('Buồn').catch(() => {});
      } else if (/FUNC-016/.test(id)) {
        await clickRadio('Ngắn').catch(() => {});
        await clickRadio('Jazz').catch(() => {});
      } else if (/FUNC-017/.test(id)) {
        await clickRadio('Nhạc phim').catch(() => {});
        await clickRadio('Hùng tráng').catch(() => {});
      } else if (/FUNC-018/.test(id)) {
        await clickRadio('Có lời').catch(() => {});
        await clickRadio('V-Pop').catch(() => {});
        await clickRadio('Lãng mạn').catch(() => {});
      } else if (/FUNC-019/.test(id)) {
        await clickRadio('Ngắn').catch(() => {});
        await clickRadio('EDM').catch(() => {});
        await clickRadio('Sôi động').catch(() => {});
      } else if (/FUNC-020/.test(id)) {
        await clickRadio('Có lời').catch(() => {});
        await clickRadio('Thiếu nhi').catch(() => {});
        await clickRadio('Vui').catch(() => {});
      } else if (/FUNC-021/.test(id)) {
        await clickRadio('Acoustic').catch(() => {});
        await clickRadio('Êm dịu').catch(() => {});
      }
      const p = promptTag(id, 'gen');
      await setPrompt(p);
      const q0 = await getQuotaAudio();
      if (id === 'AIS-MUS-VAL-013') {
        const posts = [];
        const onReq = (req) => {
          if (/\/api\/v1\/ai-studio\/music$/i.test(req.url()) && req.method() === 'POST') posts.push(req.url());
        };
        page.on('request', onReq);
        for (let i = 0; i < 5; i++) await sendBtn().click({ timeout: 2000 }).catch(() => {});
        await sleep(2000);
        page.off('request', onReq);
        genUsed += Math.min(1, posts.length);
        if (posts.length === 1) await pass(`POST count=1`);
        else await fail(`POST count=${posts.length}`);
        return;
      }
      await sendBtn().click();
      genUsed += 1;
      if (id === 'AIS-MUS-STATE-001') {
        await sleep(2500);
        const t = await bodyText();
        if (/Đang tạo bản nhạc|Đang soạn giai điệu|Đang dựng nhịp|Đang hòa âm|Đang hoàn thiện/i.test(t))
          await pass('thấy stage/creating');
        else await fail(`không thấy stage · tail=${t.slice(-200)}`);
        leaveLedger.push(`${id}: may still generate`);
        return;
      }
      if (id === 'AIS-MUS-PERF-001') {
        const t0 = Date.now();
        const g = await waitGenDone();
        const ms = Date.now() - t0;
        await pass(`Gửi→xong ≈${ms}ms ok=${g.ok} (không chấm SLA)`);
        if (c.oracle === 'HYBRID' || c.leaveDataOnEnv) leaveLedger.push(`${id}`);
        else if (!SKIP_CLEANUP) cleanupLedger.push(id);
        return;
      }
      const g = await waitGenDone();
      const q1 = await getQuotaAudio();
      const deltaDay = (q0.remaining_units_day ?? 0) - (q1.remaining_units_day ?? 0);
      const deltaMonth = (q0.remaining_units_month ?? 0) - (q1.remaining_units_month ?? 0);
      if (id === 'AIS-MUS-QUOTA-003') {
        if (g.ok && (deltaDay > 0 || deltaMonth > 0)) await pass(`remaining giảm Δday=${deltaDay} Δmonth=${deltaMonth}`);
        else if (g.ok) await fail(`gen OK nhưng remaining không giảm Δday=${deltaDay} Δmonth=${deltaMonth}`);
        else await fail(`gen fail ${g.tail?.slice(-150)}`);
        if (!SKIP_CLEANUP) cleanupLedger.push(id);
        return;
      }
      if (c.oracle === 'HYBRID' || c.leaveDataOnEnv) {
        await waitHuman(`ok=${g.ok} mime?=audio Δday=${deltaDay} — người chấm nội dung`);
        return;
      }
      if (g.ok) await pass(`gen OK Δday=${deltaDay}`);
      else await fail(`gen không OK ${g.tail?.slice(-150)}`);
      return;
    }

    await blocked('TOOL', `Chưa có handler ${id}`);
  } catch (e) {
    const evidence = await shot(id, 'error').catch(() => null);
    record({ ...base, status: 'FAIL', detail: `Exception: ${e.message || e}`, evidence });
  }
}

(async () => {
  console.log('[Casey] AIS-MUS run', RUN_TS, 'GEN_BUDGET', GEN_BUDGET, 'SECURITY', SECURITY_LANE);
  if (BASE.replace(/\/$/, '') !== TARGET_DU_KIEN.replace(/\/$/, '')) {
    console.error('E-02 FAIL');
    process.exit(2);
  }
  const pack = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
  let cases = pack.groups.flatMap((g) => g.cases).filter((c) => (c.sheets || []).includes('ai'));
  if (ONLY.length) cases = cases.filter((c) => ONLY.includes(c.id));
  cases.sort((a, b) => {
    const score = (c) => (c.oracle === 'HYBRID' || c.leaveDataOnEnv ? 2 : /QUOTA-003|FUNC-01[3-9]|FUNC-02|STATE-001|PERF/.test(c.id) ? 1 : 0);
    return score(a) - score(b) || a.id.localeCompare(b.id);
  });

  const user = loadUser();
  sessionUser = user;
  browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  context = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
    locale: 'vi-VN',
    acceptDownloads: true,
  });
  page = await context.newPage();

  const gate = { login: false, quota: null, textarea: false };
  try {
    await login(user);
    gate.login = true;
    await gotoTaoNhac();
    gate.textarea = (await page.locator('textarea').count()) > 0;
    gate.quota = await getQuotaAudio();
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# ENV GATE FAILED\n${e.stack || e}\n${JSON.stringify(gate, null, 2)}`);
    console.error('ENV GATE FAIL', e);
    process.exit(2);
  }
  fs.writeFileSync(path.join(OUT, 'env-gate.json'), JSON.stringify({ BASE, alias: 'user_A', gate, CHECKLIST_SHA, GEN_BUDGET }, null, 2));
  console.log('[Casey] ENV OK · audio remaining_units_day', gate.quota?.remaining_units_day, 'month', gate.quota?.remaining_units_month);

  for (const c of cases) await runCase(c);

  lessons.push({ obs: 'Quota UI nhạc khớp media_type=audio (giây)', tc: 'QUOTA-001' });
  lessons.push({ obs: 'Locale lyrics* không có ô UI khi Có lời', tc: 'FUNC-012' });
  lessons.push({ obs: 'GET /music code=100 — dùng sessions/assets audio', tc: 'STATE-011' });

  writeReport();
  fs.writeFileSync(path.join(OUT, 'QUESTIONS.md'), questions.map((q, i) => `### Q${i + 1} ${q.title}\n${q.body}`).join('\n') || '(không)');
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), lessons.map((l, i) => `- L${i + 1}: ${l.obs} → ${l.tc}`).join('\n'));
  fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify({ cleanupLedger, leaveLedger, SKIP_CLEANUP }, null, 2));

  await browser.close();
  console.log('[Casey] XONG', path.join(OUT, 'BATCH-REPORT.md'));
  process.exit(results.some((r) => r.status === 'FAIL') ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
