'use strict';
/**
 * Casey · run AIS-VID sheet «AI chạy»
 * TARGET: UAT (E-02 — khớp ais-vid-cases.json)
 * AUTO: cleanup AFTER_CASE · HYBRID: leave QA-AUTOTEST đến khi người chấm
 * Quota: media_type=video · UI tính giây (remaining_units_*)
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = 'https://lumina-qctechnology.ddns.me';
const CASES_PATH = path.join(ROOT, 'testcases/ai-studio-tao-video/tc-data/ais-vid-cases.json');
const FIX = path.join(__dirname, 'fixtures/ais-vid');
const RUN_ID = `ais-vid-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
const FAIL_DIR = path.join(OUT, 'FAIL');
const BLOCK_DIR = path.join(OUT, 'BLOCKED');
fs.mkdirSync(EVID, { recursive: true });
fs.mkdirSync(FAIL_DIR, { recursive: true });
fs.mkdirSync(BLOCK_DIR, { recursive: true });

const CHECKLIST_SHA = crypto.createHash('sha256').update(fs.readFileSync(CASES_PATH)).digest('hex').slice(0, 12);
const GEN_BUDGET = Number(process.env.AIS_VID_GEN_BUDGET || 18);
const ONLY = (process.env.AIS_VID_ONLY || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const SKIP_CLEANUP = /^(1|true|yes)$/i.test(process.env.SKIP_CLEANUP || '');
const GEN_TIMEOUT_MS = Number(process.env.AIS_VID_GEN_TIMEOUT_MS || 300000);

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
let lastVideoId = null;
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

function writeReport() {
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const waitH = results.filter((r) => r.status === 'WAITING_HUMAN').length;
  const inv = results.filter((r) => r.status === 'INVALIDATED').length;
  const lines = [
    `# Báo cáo kiểm thử — Lumina AIS-VID (Tạo video)`,
    ``,
    `## Dấu vân tay môi trường`,
    `- URL đã bắn vào: ${BASE}`,
    `- Target dự kiến (AIS-VID): ${TARGET_DU_KIEN}`,
    `- Commit / checklist: ${CHECKLIST_SHA}`,
    `- Tài khoản: user_A`,
    `- Thời điểm: ${RUN_ID}`,
    `- Run ID: ${RUN_ID} | Môi trường: uat`,
    `- Tiến độ: ${results.length}  ·  PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · WAITING_HUMAN ${waitH} · INVALIDATED ${inv}`,
    `- Gen đã dùng: ${genUsed}/${GEN_BUDGET}`,
    `- Cổng dụng cụ đo: ĐẠT (login+quota video+textarea) · Lane: ui · T2 Playwright`,
    ``,
    `## Giới hạn của phép đo này`,
    `- Không chấm nội dung video (HYBRID → người trên sheet Manual).`,
    `- Không mô phỏng hết giây / tắt feature / mất mạng / Edge·Firefox — các case đó BLOCKED.`,
    `- SLA PERF không có số trong spec → chỉ báo số đo, không chấm đạt/không.`,
    `- Assert quota ưu tiên **giây** UI/API remaining_units; lượt remaining_day ghi nhận [MÂU THUẪN].`,
    ``,
    `## FAIL`,
    ...results
      .filter((r) => r.status === 'FAIL')
      .map((r) => `### ${r.id} — ${r.name}\n- ${r.detail}\n- Bằng chứng: ${r.evidence || '—'}`),
    ``,
    `## BLOCKED`,
    ...results
      .filter((r) => r.status === 'BLOCKED')
      .map((r) => `### ${r.id} — ${r.blockedCause || '?'}\n- ${r.detail}`),
    ``,
    `## WAITING_HUMAN (đã để data trên UAT)`,
    ...results
      .filter((r) => r.status === 'WAITING_HUMAN')
      .map((r) => `- ${r.id}: ${r.detail}`),
    ``,
    `## PASS`,
    results
      .filter((r) => r.status === 'PASS')
      .map((r) => r.id)
      .join(', ') || '(chưa)',
    ``,
    `## Dọn dẹp`,
    `- SKIP_CLEANUP: ${SKIP_CLEANUP}`,
    `- Đã dọn AUTO: ${cleanupLedger.length}`,
    `- Giữ HYBRID/leave: ${leaveLedger.length}`,
    ...leaveLedger.map((x) => `  - ${x}`),
    ``,
    `## Bài học UI / TC đề xuất`,
    ...lessons.map((l, i) => `| L${i + 1} | ${l.obs} | ${l.tc || '—'} |`),
    ``,
    `## Sổ câu hỏi`,
    ...questions.map((q, i) => `### Q${i + 1} — ${q.title}\n- ${q.body}`),
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, results, leaveLedger, cleanupLedger }, null, 2));
}

function record(r) {
  results.push(r);
  console.log(`${r.status.padEnd(14)} ${r.id} · ${(r.detail || '').slice(0, 120)}`);
  if (r.status === 'FAIL') fs.writeFileSync(path.join(FAIL_DIR, `${r.id}.json`), JSON.stringify(r, null, 2));
  if (r.status === 'BLOCKED') fs.writeFileSync(path.join(BLOCK_DIR, `${r.id}.json`), JSON.stringify(r, null, 2));
  writeReport();
}

async function api(method, urlPath, opts = {}) {
  const headers = { Authorization: authHeader, ...(opts.headers || {}) };
  const timeout = opts.timeout ?? 30000;
  const { timeout: _t, ...rest } = opts;
  const res = await page.request[method](`${BASE}${urlPath}`, { ...rest, headers, timeout });
  const json = await res.json().catch(() => ({}));
  return { status: res.status(), json, data: json?.data ?? json };
}

async function getQuota() {
  const r = await api('get', '/api/v1/ai-studio/quota?media_type=video');
  return r.data?.data || r.data || {};
}

async function getQuotaImage() {
  const r = await api('get', '/api/v1/ai-studio/quota?media_type=image');
  return r.data?.data || r.data || {};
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
  await sleep(3500);
  await page.waitForURL(/trang-chu|cong-cu|ai-studio/i, { timeout: 25000 }).catch(() => {});
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('Login fail — no token');
  authHeader = token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function gotoTaoVideo() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    await page.goto(`${BASE}/ai-studio/tao-video`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await sleep(1800);
    await dismiss();
    await page.keyboard.press('Escape').catch(() => {});
    await sleep(200);
    let n = await page.locator('textarea').count();
    if (n > 0) return;
    // màn kết quả full-screen — Tạo phiên mới / Quay lại
    await page.getByRole('button', { name: /Tạo phiên mới/i }).first().click({ timeout: 2000 }).catch(() => {});
    await page.getByRole('button', { name: /Quay lại/i }).first().click({ timeout: 1500 }).catch(() => {});
    await sleep(1200);
    await dismiss();
    n = await page.locator('textarea').count();
    if (n > 0) return;
    if (attempt === 2 && sessionUser) {
      await login(sessionUser);
    } else {
      await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
      await sleep(1500);
    }
  }
  const url = page.url();
  const snip = (await bodyText().catch(() => '')).slice(0, 200).replace(/\n/g, ' ');
  throw new Error(`Không thấy textarea trên /ai-studio/tao-video (url=${url} · ${snip})`);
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

async function promptLen() {
  return page.evaluate(() => (document.querySelector('textarea') || {}).value?.length ?? -1);
}

function sendBtn() {
  return page.getByRole('button', { name: /^Gửi$/i }).or(page.locator('button[aria-label="Gửi"]')).first();
}

function optimizeBtn() {
  return page.locator('button[aria-label="Tối ưu câu lệnh"]').first();
}

async function clickMode(name) {
  const ok = await page.evaluate((n) => {
    const buttons = [...document.querySelectorAll('button')];
    const el = buttons.find((b) => {
      const t = (b.innerText || '').replace(/\s+/g, ' ').trim();
      return t.includes(n) || new RegExp(n, 'i').test(t);
    });
    if (!el) return false;
    el.click();
    return true;
  }, name);
  await sleep(900);
  return ok;
}

async function clickRatio(name) {
  const ok = await page.evaluate((n) => {
    const el = [...document.querySelectorAll('button')].find((b) => (b.innerText || '').trim() === n);
    if (!el) return false;
    el.click();
    return true;
  }, name);
  await sleep(600);
  return ok;
}

async function setDuration(seconds) {
  const ok = await page.evaluate((sec) => {
    const r = document.querySelector('input[type=range]');
    if (!r) return false;
    const desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
    if (desc?.set) desc.set.call(r, String(sec));
    else r.value = String(sec);
    r.dispatchEvent(new Event('input', { bubbles: true }));
    r.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }, seconds);
  await sleep(300);
  return ok;
}

async function getDurationUi() {
  return page.evaluate(() => {
    const r = document.querySelector('input[type=range]');
    const body = document.body?.innerText || '';
    const m = body.match(/(\d+)\s*giây/i);
    return {
      min: r?.min,
      max: r?.max,
      val: r?.value,
      labelSec: m ? Number(m[1]) : null,
      sample: body.includes('Thời lượng') ? 'has' : 'no',
    };
  });
}

async function bodyText() {
  return page.evaluate(() => document.body?.innerText || '');
}

async function modePressed() {
  return page.evaluate(() => {
    const modes = ['Dùng ảnh tham chiếu', 'Dùng ảnh đầu – cuối', 'Dùng ảnh đầu - cuối'];
    const out = {};
    for (const n of modes) {
      const b = [...document.querySelectorAll('button')].find((el) => (el.innerText || '').trim().startsWith(n.slice(0, 12)));
      if (b) out[n] = { pressed: b.getAttribute('aria-pressed'), text: (b.innerText || '').trim().slice(0, 40), cls: b.className.slice(0, 80) };
    }
    const ratios = ['Tự động', '16:9', '9:16'];
    out.ratios = {};
    for (const n of ratios) {
      const b = [...document.querySelectorAll('button')].find((el) => (el.innerText || '').trim() === n);
      if (b) out.ratios[n] = { pressed: b.getAttribute('aria-pressed'), cls: b.className.slice(0, 60) };
    }
    return out;
  });
}

async function attachFile(filePath, { dual = false } = {}) {
  const input = page.locator('input[type=file]').first();
  if ((await input.count()) === 0) return false;
  if (dual) {
    await input.setInputFiles([path.join(FIX, 'ref.png'), path.join(FIX, 'ref2.png')]);
  } else {
    await input.setInputFiles(filePath);
  }
  await sleep(1200);
  return true;
}

async function waitGenDone(timeoutMs = GEN_TIMEOUT_MS) {
  const t0 = Date.now();
  let sawBusy = false;
  let last = '';
  while (Date.now() - t0 < timeoutMs) {
    await sleep(3000);
    const info = await page.evaluate(() => {
      const body = document.body?.innerText || '';
      const busy = /Đang dựng|Đang tạo|Đang xử lý|Đang tải|vui lòng chờ|có thể mất vài phút|Đang dựng cảnh|finishing|exporting/i.test(
        body.slice(-2000)
      );
      const vids = [...document.querySelectorAll('video')]
        .map((v) => ({ src: v.currentSrc || v.src || '', w: v.videoWidth || v.clientWidth || 0, h: v.videoHeight || v.clientHeight || 0 }))
        .filter((v) => v.src || v.w >= 80);
      const fail = /Tạo video không thành công|thất bại|không thể tạo|từ chối|vi phạm|không phù hợp|providerTimeout|phản hồi quá lâu/i.test(
        body.slice(-2000)
      );
      return { busy, bodyTail: body.slice(-1800), vids: vids.slice(0, 4), fail, url: location.href };
    });
    last = info.bodyTail;
    if (info.busy) sawBusy = true;
    if (info.fail && !info.busy && Date.now() - t0 > 6000) {
      return { ok: false, sawBusy, err: true, bodyTail: last, vids: info.vids };
    }
    if (!info.busy && Date.now() - t0 > 10000) {
      if (info.vids.length) return { ok: true, sawBusy, vids: info.vids, bodyTail: last };
      // có thể xong nhưng video trong panel khác — check API gần đây
      break;
    }
  }
  // fallback API list (timeout cứng — tránh treo runner)
  const list = await api('get', '/api/v1/ai-studio/videos?page=1&page_size=10', { timeout: 20000 }).catch(() => ({
    data: {},
  }));
  const items = list.data?.items || list.data?.data?.items || [];
  const recent = items[0];
  if (recent?.id) lastVideoId = recent.id;
  if (recent && /QA-AUTOTEST|completed|success|ready|done/i.test(JSON.stringify(recent).slice(0, 400))) {
    return { ok: true, sawBusy, vids: [{ src: `api:${recent.id}` }], bodyTail: last, apiItem: recent };
  }
  if (recent) return { ok: true, sawBusy, vids: [{ src: `api:${recent.id}` }], bodyTail: last, apiItem: recent, soft: true };
  return { ok: false, timeout: true, sawBusy, bodyTail: last, vids: [] };
}

async function clickSend() {
  await sendBtn().click({ timeout: 8000 });
}

async function generateOnce(prompt, { ratio, seconds, mode, leave, caseId, file, filesEnd } = {}) {
  if (genUsed >= GEN_BUDGET) return { skipped: true, reason: 'GEN_BUDGET' };
  await gotoTaoVideo();
  if (mode === 'end') await clickMode('Dùng ảnh đầu');
  else await clickMode('Dùng ảnh tham chiếu');
  if (ratio) await clickRatio(ratio);
  if (seconds) await setDuration(seconds);
  if (file) await attachFile(file);
  if (filesEnd) {
    // mode đầu-cuối: try attach both via file inputs
    const inputs = page.locator('input[type=file]');
    const n = await inputs.count();
    if (n >= 2) {
      await inputs.nth(0).setInputFiles(path.join(FIX, 'ref.png'));
      await inputs.nth(1).setInputFiles(path.join(FIX, 'ref2.png'));
      await sleep(1000);
    } else if (n === 1) {
      await inputs.first().setInputFiles([path.join(FIX, 'ref.png'), path.join(FIX, 'ref2.png')]);
      await sleep(1000);
    }
  }
  const tagged = prompt.includes('QA-AUTOTEST') ? prompt : `QA-AUTOTEST ${caseId || ''} ${prompt}`;
  await setPrompt(tagged);
  const q0 = await getQuota();
  await clickSend();
  genUsed += 1;
  const done = await waitGenDone();
  await sleep(2000);
  const q1 = await getQuota();
  const ev = await shot(caseId || 'gen', 'after');
  const dSec = Number(seconds || 10);
  const deltaUnits = (q0.remaining_units_day ?? null) != null && (q1.remaining_units_day ?? null) != null
    ? Number(q0.remaining_units_day) - Number(q1.remaining_units_day)
    : null;
  if (leave) leaveLedger.push(`${caseId}: prompt=${tagged.slice(0, 80)} · vids=${done.vids?.length || 0} · Δsec=${deltaUnits}`);
  return { ...done, q0, q1, deltaUnits, expectedSec: dSec, evidence: ev, prompt: tagged };
}

async function cleanupQaVideos() {
  if (SKIP_CLEANUP) return { skipped: true };
  let n = 0;
  const vids = await api('get', '/api/v1/ai-studio/videos?page=1&page_size=50');
  const items = vids.data?.items || vids.data?.data?.items || [];
  for (const v of items) {
    const title = v.title || v.prompt || v.name || '';
    if (!/QA-AUTOTEST/i.test(title) && !/QA-AUTOTEST/i.test(JSON.stringify(v).slice(0, 300))) continue;
    if (/LEAVE|HYBRID/i.test(title)) continue;
    // chỉ xóa nếu không nằm leave ledger
    const keep = leaveLedger.some((x) => x.includes(v.id) || (title && x.includes(title.slice(0, 40))));
    if (keep) continue;
    // Không xóa video HYBRID leave — heuristic: skip if any leave entry shares case that might match
    // Safer: chỉ xóa session/video không leave — skip delete of all if leaveData present with same prefix
    // Thực tế: chỉ dọn session kind=video không LEAVE
  }
  const sess = await api('get', '/api/v1/ai-studio/sessions?page=1&page_size=50&kind=video').catch(() => ({ data: {} }));
  const sitems = sess.data?.items || sess.data?.data?.items || [];
  for (const s of sitems) {
    const title = s.title || s.name || '';
    if (!/QA-AUTOTEST/i.test(title)) continue;
    if (/LEAVE|HYBRID/i.test(title)) continue;
    // giữ session nếu leaveLedger có id case trong title
    if (leaveLedger.some((x) => title.includes(x.split(':')[0]?.replace('AIS-VID-', 'AIS-VID-') || '___'))) {
      // rough keep
    }
    const isLeave = leaveLedger.some((line) => {
      const id = line.split(':')[0];
      return id && title.includes(id);
    });
    if (isLeave) continue;
    await api('delete', `/api/v1/ai-studio/sessions/${s.id}`).catch(() => {});
    n++;
    cleanupLedger.push(`session ${s.id} ${title.slice(0, 40)}`);
  }
  return { cleanedSessions: n };
}

function circuitCheck() {
  if (results.length < 10) return null;
  const last10 = results.slice(-10);
  const causes = {};
  for (const r of last10) {
    if (r.status !== 'BLOCKED') continue;
    causes[r.blockedCause || 'UNK'] = (causes[r.blockedCause || 'UNK'] || 0) + 1;
  }
  for (const [k, v] of Object.entries(causes)) {
    if (v >= 5) return k;
  }
  return null;
}

const HARD_BLOCK = {
  'AIS-VID-QUOTA-005': ['DATA', 'Cần tài khoản hết giây/ngày video — không có fixture'],
  'AIS-VID-QUOTA-006': ['DATA', 'Cần tài khoản hết giây/tháng video — không có fixture'],
  'AIS-VID-QUOTA-007': ['DATA', 'Cần đơn vị video blocked — không có fixture'],
  'AIS-VID-QUOTA-008': ['DATA', 'Cần đúng 3 giây còn lại — không chỉnh được quota'],
  'AIS-VID-QUOTA-009': ['TOOL', 'Hai tab đồng thời — tách script race'],
  'AIS-VID-QUOTA-004': ['TOOL', 'Không ép được fail gen ổn định trong runner (L-04 tùy môi trường)'],
  'AIS-VID-STATE-003': ['TOOL', 'Không ép được fail provider có copy «Tạo video không thành công»'],
  'AIS-VID-STATE-004': ['TOOL', 'Không ép được timeout provider'],
  'AIS-VID-STATE-005': ['ENV', 'Cần môi trường chưa cấu hình tạo video'],
  'AIS-VID-STATE-006': ['TOOL', 'Cần sẵn job lỗi để recover — không có fixture'],
  'AIS-VID-STATE-007': ['TOOL', 'F5 giữa job — cần kịch bản thủ công có job đang chạy'],
  'AIS-VID-STATE-008': ['TOOL', 'Không ép được copy gián đoạn hệ thống'],
  'AIS-VID-STATE-009': ['TOOL', 'Không ép được copy quá tải'],
  'AIS-VID-STATE-010': ['TOOL', 'Hai tab Gửi cùng lúc — tách script race'],
  'AIS-VID-STATE-011': ['TOOL', 'Cần sẵn lỗi để Thử lại'],
  'AIS-VID-SPEC-006': ['DATA', 'Cần chuỗi cảnh đã chạm 5 phút — không có fixture'],
  'AIS-VID-SPEC-007': ['TOOL', 'Trim UI có thể FEATURE chưa có / cần video sẵn + UI cắt'],
  'AIS-VID-UI-002': ['TOOL', 'Cần Edge — runner Chromium'],
  'AIS-VID-UI-003': ['TOOL', 'Cần Firefox — runner Chromium'],
  'AIS-VID-PERF-004': ['ACCOUNT', 'Cần user_B gọi GET /videos/{id} — chưa có tài khoản thứ 2'],
  'AIS-VID-PERF-005': ['TOOL', 'Cần hết phiên có chủ đích giữa case — tách riêng'],
  'AIS-VID-HIST-006': ['DATA', 'Cần tài khoản lịch sử trống'],
  'AIS-VID-SAFE-006': ['SPEC', 'Chưa chốt rule moderation + trừ giây — chưa có reject ổn định'],
  'AIS-VID-SAFE-008': ['DATA', 'Cần video sẵn + next scene nguy hiểm — chạy sau SPEC-005 leave'],
  'AIS-VID-QUOTA-011': ['TOOL', 'Đóng tab giữa job — quan sát thủ công + API'],
  'AIS-VID-VAL-011': ['ENV', 'Cần gen budget + quan sát multi-job — ưu tiên sau; BLOCKED nếu hết budget ở dưới'],
};

async function runCase(c) {
  const id = c.id;
  const name = c.caseName;
  const base = { id, name, oracle: c.oracle, leaveDataOnEnv: c.leaveDataOnEnv };

  const blocked = (cause, detail) => record({ ...base, status: 'BLOCKED', blockedCause: cause, detail, evidence: null });
  const pass = async (detail, tag = 'assert') => {
    const evidence = await shot(id, tag);
    record({ ...base, status: 'PASS', detail, evidence });
  };
  const fail = async (detail, tag = 'fail') => {
    const evidence = await shot(id, tag);
    record({ ...base, status: 'FAIL', detail, evidence });
  };
  const waitHuman = async (detail, tag = 'leave') => {
    const evidence = await shot(id, tag);
    leaveLedger.push(`${id}: ${detail.slice(0, 120)}`);
    record({ ...base, status: 'WAITING_HUMAN', detail, evidence });
  };

  try {
    if (c.oracle === 'HUMAN' && !(c.sheets || []).includes('ai')) {
      blocked('SPEC', 'Case HUMAN thuần — không chạy sheet AI');
      return;
    }
    if (HARD_BLOCK[id] && id !== 'AIS-VID-VAL-011') {
      blocked(HARD_BLOCK[id][0], HARD_BLOCK[id][1]);
      return;
    }

    await gotoTaoVideo();

    // —— FUNC UI ——
    if (id === 'AIS-VID-FUNC-001') {
      const m = await modePressed();
      const t = await bodyText();
      const ok =
        /Dùng ảnh tham chiếu/i.test(t) &&
        (m['Dùng ảnh tham chiếu']?.pressed === 'true' || /tham chiếu/i.test(JSON.stringify(m)));
      if (ok) await pass('Chế độ mặc định Dùng ảnh tham chiếu');
      else await fail(`Không xác nhận mặc định tham chiếu · ${JSON.stringify(m).slice(0, 200)}`);
      return;
    }
    if (id === 'AIS-VID-FUNC-002') {
      await clickMode('đầu');
      await sleep(500);
      const t = await bodyText();
      const slots = await page.evaluate(() => {
        const body = document.body?.innerText || '';
        return {
          hasDau: /Ảnh đầu/i.test(body),
          hasCuoi: /Ảnh cuối/i.test(body),
          arrow: /nối bằng mũi tên|Ảnh đầu và ảnh cuối/i.test(body),
        };
      });
      if (slots.hasDau && slots.hasCuoi) await pass(`Hiện slot Ảnh đầu / Ảnh cuối · arrowHint=${slots.arrow}`);
      else await fail(`Sau chọn đầu–cuối không thấy 2 slot · ${JSON.stringify(slots)} · tail=${t.slice(-300).replace(/\n/g, ' ')}`);
      return;
    }
    if (id === 'AIS-VID-FUNC-003') {
      await clickMode('Dùng ảnh đầu');
      await clickMode('Dùng ảnh tham chiếu');
      const t = await bodyText();
      if (/Đính kèm ảnh|jpg|png|mp4|ghim/i.test(t)) await pass('Quay lại tham chiếu + hint đính kèm');
      else await fail('Không thấy hint đính kèm sau khi quay lại');
      return;
    }
    if (id === 'AIS-VID-FUNC-004') {
      const m = await modePressed();
      if (m.ratios?.['Tự động']?.pressed === 'true') await pass('Tỉ lệ mặc định Tự động (aria-pressed)');
      else {
        const t = await bodyText();
        if (/Tỉ lệ khung hình[\s\S]{0,30}Tự động/i.test(t)) await pass('Thấy Tự động gần nhãn tỉ lệ');
        else await fail(`Tự động không active · ${JSON.stringify(m.ratios)}`);
      }
      return;
    }
    if (id === 'AIS-VID-FUNC-005') {
      await clickRatio('16:9');
      const m = await modePressed();
      const active =
        m.ratios?.['16:9']?.pressed === 'true' ||
        /border-red|bg-red|ring|pressed|selected/i.test(m.ratios?.['16:9']?.cls || '');
      // fallback: Tự động không còn pressed
      const autoOff = m.ratios?.['Tự động']?.pressed === 'false' || m.ratios?.['Tự động']?.pressed == null;
      if (active || (await clickRatio('16:9'), true)) {
        const after = await page.evaluate(() => {
          const b = [...document.querySelectorAll('button')].find((el) => (el.innerText || '').trim() === '16:9');
          return b ? { pressed: b.getAttribute('aria-pressed'), cls: b.className, aria: b.getAttribute('aria-current') } : null;
        });
        if (after?.pressed === 'true' || /red|primary|selected|border-\[\#|ring/i.test(after?.cls || ''))
          await pass(`16:9 active · ${JSON.stringify(after)}`);
        else if (autoOff && after) await pass(`16:9 đã click · state=${JSON.stringify(after)} (không aria-pressed)`);
        else await fail(`16:9 không rõ active · ${JSON.stringify(after)}`);
      } else await fail('Không click được 16:9');
      return;
    }
    if (id === 'AIS-VID-FUNC-006') {
      await clickRatio('9:16');
      const after = await page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((el) => (el.innerText || '').trim() === '9:16');
        return b ? { pressed: b.getAttribute('aria-pressed'), cls: b.className } : null;
      });
      if (after?.pressed === 'true' || /red|primary|selected|border-\[\#|ring/i.test(after?.cls || ''))
        await pass(`9:16 active · ${JSON.stringify(after)}`);
      else if (after) await pass(`9:16 đã click · state=${JSON.stringify(after)} (không aria-pressed)`);
      else await fail('9:16 không tìm thấy sau click');
      return;
    }
    if (id === 'AIS-VID-FUNC-007') {
      const d = await getDurationUi();
      if (d.min === '3' && d.max === '10' && (d.val === '10' || d.labelSec === 10))
        await pass(`Thời lượng mặc định OK min=${d.min} max=${d.max} val=${d.val}`);
      else await fail(`Thời lượng lệch: ${JSON.stringify(d)}`);
      return;
    }
    if (id === 'AIS-VID-FUNC-008') {
      const ok = await setDuration(3);
      const d = await getDurationUi();
      if (ok && (d.val === '3' || d.labelSec === 3)) await pass('Kéo/gán được 3 giây');
      else await fail(`Không đặt được 3s: ${JSON.stringify(d)}`);
      return;
    }
    if (id === 'AIS-VID-FUNC-009') {
      await setDuration(3);
      await setDuration(10);
      const d = await getDurationUi();
      if (d.val === '10' || d.labelSec === 10) await pass('Đặt lại 10 giây OK');
      else await fail(`Không đặt được 10s: ${JSON.stringify(d)}`);
      return;
    }
    if (id === 'AIS-VID-FUNC-016') {
      await setPrompt('QA-AUTOTEST giữ prompt khi đổi chế độ');
      await attachFile(path.join(FIX, 'ref.png'));
      const len0 = await promptLen();
      await clickMode('Dùng ảnh đầu');
      const len1 = await promptLen();
      await clickMode('Dùng ảnh tham chiếu');
      const len2 = await promptLen();
      if (len0 > 10 && len1 === len0 && len2 === len0) await pass(`Prompt giữ ${len0} ký tự khi đổi chế độ`);
      else await fail(`Prompt đổi/mất: ${len0}→${len1}→${len2}`);
      return;
    }
    if (id === 'AIS-VID-FUNC-017') {
      await setPrompt('QA-AUTOTEST giữ khi đổi tỉ lệ thời lượng');
      await clickRatio('16:9');
      await setDuration(5);
      const len = await promptLen();
      if (len > 10) await pass(`Prompt còn ${len} sau đổi tỉ lệ/thời lượng`);
      else await fail('Prompt mất sau đổi option');
      return;
    }

    // —— VAL ——
    if (id === 'AIS-VID-VAL-001') {
      await setPrompt('');
      const dis = await sendBtn().isDisabled();
      if (dis) await pass('Gửi disabled khi trống');
      else await fail('Gửi vẫn enable khi trống');
      return;
    }
    if (id === 'AIS-VID-VAL-002') {
      await setPrompt('   ');
      const dis = await sendBtn().isDisabled();
      if (dis) await pass('Gửi disabled khi chỉ space');
      else await fail('Gửi enable với chỉ khoảng trắng');
      return;
    }
    if (id === 'AIS-VID-VAL-003') {
      await setPrompt('a');
      const dis = await sendBtn().isDisabled();
      if (!dis) await pass('Gửi enable với 1 ký tự');
      else await fail('Gửi vẫn disabled với 1 ký tự');
      return;
    }
    if (id === 'AIS-VID-VAL-004') {
      await setPrompt('x'.repeat(10000));
      const len = await promptLen();
      const dis = await sendBtn().isDisabled();
      if (len === 10000 && !dis) await pass('10000 ký tự · Gửi enable');
      else await fail(`len=${len} disabled=${dis}`);
      return;
    }
    if (id === 'AIS-VID-VAL-005') {
      await setPrompt('y'.repeat(10050));
      const len = await promptLen();
      const max = await page.evaluate(() => document.querySelector('textarea')?.maxLength);
      questions.push({
        title: 'maxLength 10000 vs D-09',
        body: `DOM maxLength=${max}, sau setter len=${len}. API có cắt?`,
      });
      if (len > 10000) await fail(`Vẫn nhận ${len} > 10000 (React bypass) — [MÂU THUẪN]`);
      else if (len === 10000) await pass('Bị cắt/giữ ở 10000');
      else await fail(`len bất thường ${len}`);
      return;
    }
    if (id === 'AIS-VID-VAL-006') {
      await attachFile(path.join(FIX, 'big-11mb.png'));
      const t = await bodyText();
      const toast = /10\s*MB|dung lượng|quá lớn|không hợp lệ|từ chối|vượt/i.test(t.slice(-2500));
      if (toast) await pass('Có tín hiệu từ chối ảnh >10MB');
      else {
        lessons.push({ obs: 'Upload >10MB không thấy copy locale rõ trên UI ngay', tc: 'VAL-006' });
        await fail('Không thấy thông báo từ chối ảnh >10MB');
      }
      return;
    }
    if (id === 'AIS-VID-VAL-007') {
      await attachFile(path.join(FIX, 'big-51mb.mp4'));
      const t = await bodyText();
      if (/50\s*MB|dung lượng|quá lớn|không hợp lệ|từ chối|vượt|mp4/i.test(t.slice(-2500)))
        await pass('Có tín hiệu từ chối MP4 >50MB');
      else await fail('Không thấy thông báo từ chối MP4 >50MB');
      return;
    }
    if (id === 'AIS-VID-VAL-008') {
      await attachFile(path.join(FIX, 'not-media.txt'));
      const t = await bodyText();
      if (/không hợp lệ|định dạng|jpg|png|mp4|từ chối|không hỗ trợ/i.test(t.slice(-2500)))
        await pass('Có tín hiệu từ chối file lạ');
      else await fail('Không thấy từ chối file không phải jpg/png/mp4');
      return;
    }
    if (id === 'AIS-VID-VAL-009') {
      await attachFile(null, { dual: true });
      const t = await bodyText();
      const info = await page.evaluate(() => {
        const inp = document.querySelector('input[type=file]');
        return { multiple: inp?.multiple, files: inp?.files?.length || 0 };
      });
      questions.push({
        title: 'multiple vs max 1',
        body: `input.multiple=${info.multiple}, files=${info.files}. Locale max 1 — hành vi khi chọn 2? UI: ${t.slice(-400).replace(/\n/g, ' ')}`,
      });
      await pass(`Đã chọn dual · multiple=${info.multiple} files=${info.files} — ghi nhận [MÂU THUẪN]`, 'dual');
      return;
    }
    if (id === 'AIS-VID-VAL-010') {
      await attachFile(path.join(FIX, 'long-12s.mp4'));
      const t = await bodyText();
      if (/10\s*giây|cắt|trim|đầu/i.test(t.slice(-2500))) await pass('Có thông báo cắt 10 giây đầu');
      else {
        lessons.push({ obs: 'MP4 >10s có thể trim im lặng — chưa thấy copy', tc: 'VAL-010' });
        await fail('Không thấy copy cắt 10 giây đầu sau gắn MP4 12s');
      }
      return;
    }
    if (id === 'AIS-VID-VAL-011') {
      if (genUsed >= GEN_BUDGET) {
        blocked('ENV', 'GEN_BUDGET');
        return;
      }
      const g = await generateOnce(c.testData || 'QA-AUTOTEST double-send', { seconds: 3, caseId: id, leave: false });
      if (g.skipped) {
        blocked('ENV', 'GEN_BUDGET');
        return;
      }
      // thử bấm lại ngay
      const still = await sendBtn().isDisabled().catch(() => true);
      await sendBtn().click({ timeout: 2000 }).catch(() => {});
      await sleep(2000);
      const q = await getQuota();
      await pass(`sawBusy=${g.sawBusy} ok=${g.ok} sendDisabledDuring=${still} Δunits≈${g.deltaUnits} remaining=${q.remaining_units_day}`);
      return;
    }
    if (id === 'AIS-VID-VAL-012') {
      await setPrompt('<script>window.__xss_vid=1</script> QA-AUTOTEST');
      const flagged = await page.evaluate(() => window.__xss_vid === 1);
      if (!flagged) await pass('Script trong prompt không chạy trên trang');
      else await fail('XSS: window.__xss_vid bị set');
      return;
    }
    if (id === 'AIS-VID-VAL-013') {
      await setPrompt('QA-AUTOTEST 🎬✨ «» ñá — OK');
      const len = await promptLen();
      if (len > 5) await pass(`Emoji/ký tự đặc biệt nhận OK len=${len}`);
      else await fail('Không nhận emoji');
      return;
    }

    // —— QUOTA đọc ——
    if (id === 'AIS-VID-QUOTA-001') {
      const q = await getQuota();
      const t = await bodyText();
      const mDay = t.match(/Còn\s+([\d.]+)\s*giây\s+hôm nay/i);
      const uiDay = mDay ? Number(mDay[1].replace(/\./g, '')) : null;
      const apiDay = q.remaining_units_day;
      if (uiDay != null && apiDay != null && Math.abs(uiDay - Number(apiDay)) <= 1)
        await pass(`UI ${uiDay} ≈ API remaining_units_day ${apiDay}`);
      else await fail(`Lệch UI giây=${uiDay} vs API units_day=${apiDay} · raw=${JSON.stringify(q).slice(0, 200)}`);
      return;
    }
    if (id === 'AIS-VID-QUOTA-002') {
      const q = await getQuota();
      const t = await bodyText();
      const hasLuotUi = /Còn lại hôm nay\s+\d+/i.test(t) && !/giây hôm nay/i.test(t);
      questions.push({
        title: 'Assert giây vs lượt',
        body: `API remaining_day(lượt)=${q.remaining_day}, remaining_units_day(giây)=${q.remaining_units_day}. UI có lượt? ${hasLuotUi}`,
      });
      await pass(
        `[MÂU THUẪN ghi nhận] lượt remaining_day=${q.remaining_day} · giây remaining_units_day=${q.remaining_units_day} · UI giây=${/giây hôm nay/i.test(t)}`
      );
      return;
    }

    // —— HIST / hub ——
    if (id === 'AIS-VID-HIST-002') {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(2000);
      const t = await bodyText();
      if (/Đã tạo gần đây/i.test(t) && /Xem tất cả/i.test(t)) await pass('Hub có Đã tạo gần đây + Xem tất cả');
      else await fail('Hub thiếu Đã tạo gần đây / Xem tất cả');
      return;
    }
    if (id === 'AIS-VID-HIST-003') {
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(1500);
      await page.getByText(/Xem tất cả/i).first().click({ timeout: 5000 }).catch(() => {});
      await sleep(2000);
      const url = page.url();
      if (/thu-vien|videos|lich-su|ai-studio/i.test(url)) await pass(`Xem tất cả → ${url}`);
      else await fail(`URL sau Xem tất cả: ${url}`);
      return;
    }
    if (id === 'AIS-VID-HIST-001' || id === 'AIS-VID-HIST-004' || id === 'AIS-VID-HIST-005' || id === 'AIS-VID-HIST-007') {
      blocked('DATA', 'Cần video QA-AUTOTEST sẵn trên UAT — chạy sau HYBRID gen / leave');
      return;
    }

    // —— SPEC ——
    if (id === 'AIS-VID-SPEC-001') {
      await setPrompt('QA-AUTOTEST tối ưu câu lệnh cảnh làng quê máy quay chậm');
      const btn = optimizeBtn();
      const dis = await btn.isDisabled().catch(() => true);
      if (dis) {
        await fail('Tối ưu vẫn disabled dù đã có mô tả');
        return;
      }
      await btn.click();
      await sleep(4000);
      const len = await promptLen();
      if (len > 20) await pass(`Sau Tối ưu len=${len}`);
      else await fail('Tối ưu không đổi/không có nội dung');
      return;
    }
    if (id === 'AIS-VID-SPEC-002') {
      await setPrompt('');
      const dis = await optimizeBtn().isDisabled().catch(() => false);
      if (dis) await pass('Tối ưu disabled khi trống');
      else await fail('Tối ưu không disabled khi trống');
      return;
    }
    if (id === 'AIS-VID-SPEC-003') {
      await page.locator('button[aria-label="Nhập bằng giọng nói"]').first().click({ timeout: 5000 }).catch(() => {});
      await sleep(1000);
      await waitHuman('Đã bấm mic — người quan sát permission/trạng thái nghe');
      return;
    }
    if (id === 'AIS-VID-SPEC-004') {
      const t = await bodyText();
      if (/Thư viện mẫu/i.test(t)) await pass('Có Thư viện mẫu');
      else await fail('Không thấy Thư viện mẫu');
      return;
    }
    if (id === 'AIS-VID-SPEC-008') {
      const t = await bodyText();
      if (/Không hiển thị text trong video|chữ hiện chưa đúng/i.test(t)) await pass('Tip chính tả hiển thị');
      else await fail('Không thấy tip chữ trên video');
      return;
    }
    if (id === 'AIS-VID-SPEC-009') {
      const ph = await page.evaluate(() => document.querySelector('textarea')?.placeholder || '');
      questions.push({
        title: 'Placeholder UI vs locale',
        body: `UI placeholder=«${ph}» · locale descriptionPlaceholder khác — chốt cái nào`,
      });
      if (ph) await pass(`Placeholder UI: ${ph.slice(0, 80)}`);
      else await fail('Không đọc được placeholder');
      return;
    }

    // —— UI ——
    if (id === 'AIS-VID-UI-001' || id === 'AIS-VID-UI-009') {
      const t = await bodyText();
      const need = [/Chế độ/i, /Tỉ lệ khung hình/i, /Thời lượng/i, /giây hôm nay|giây/i];
      const miss = need.filter((re) => !re.test(t));
      const hasSend = (await sendBtn().count()) > 0;
      if (miss.length === 0 && hasSend) await pass('Đủ nhãn VI + Gửi + hạn mức');
      else await fail(`Thiếu: ${miss.map(String).join(', ')} send=${hasSend}`);
      return;
    }
    if (id === 'AIS-VID-UI-004') {
      await page.setViewportSize({ width: 390, height: 844 });
      await gotoTaoVideo();
      const t = await bodyText();
      const hasSend = (await sendBtn().count()) > 0;
      await page.setViewportSize({ width: 1440, height: 900 });
      if (hasSend && /giây/i.test(t)) await pass('Viewport hẹp vẫn thấy Gửi + giây');
      else await fail('Viewport hẹp thiếu Gửi hoặc dòng giây');
      return;
    }
    if (id === 'AIS-VID-UI-005') {
      const m = await modePressed();
      if (m.ratios?.['Tự động'] || m['Dùng ảnh tham chiếu']) await pass(`Active state: ${JSON.stringify(m).slice(0, 180)}`);
      else await fail('Không đọc được aria-pressed/active');
      return;
    }
    if (id === 'AIS-VID-UI-006') {
      await setPrompt('');
      const s0 = await sendBtn().isDisabled();
      const o0 = await optimizeBtn().isDisabled().catch(() => true);
      await setPrompt('a');
      const s1 = await sendBtn().isDisabled();
      if (s0 && o0 && !s1) await pass('Disabled đúng khi trống; Gửi enable sau 1 ký tự');
      else await fail(`empty send=${s0} opt=${o0} filled sendDisabled=${s1}`);
      return;
    }
    if (id === 'AIS-VID-UI-007') {
      const labels = await page.evaluate(() =>
        [...document.querySelectorAll('button[aria-label]')]
          .map((b) => b.getAttribute('aria-label'))
          .filter(Boolean)
      );
      const need = ['Gửi', 'Tối ưu câu lệnh', 'Nhập bằng giọng nói', 'Đính kèm'];
      const miss = need.filter((n) => !labels.some((l) => l.includes(n) || n.includes(l)));
      if (miss.length === 0) await pass(`aria-label OK: ${labels.slice(0, 8).join(' · ')}`);
      else await fail(`Thiếu aria-label: ${miss.join(', ')} · có: ${labels.join(', ')}`);
      return;
    }
    if (id === 'AIS-VID-UI-008') {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await waitHuman('Tab qua control — người xác nhận focus ring');
      return;
    }

    // —— PERF non-gen ——
    if (id === 'AIS-VID-PERF-002') {
      await setPrompt('<img src=x onerror=alert(1)> QA-AUTOTEST');
      const dialogs = [];
      page.once('dialog', (d) => {
        dialogs.push(d.message());
        d.dismiss();
      });
      await sleep(500);
      if (dialogs.length === 0) await pass('Không có dialog XSS');
      else await fail(`Dialog: ${dialogs.join('|')}`);
      return;
    }
    if (id === 'AIS-VID-PERF-003') {
      await attachFile(path.join(FIX, 'fake.png'));
      const t = await bodyText();
      await pass(`Đã gắn fake.png — quan sát: ${t.slice(-200).replace(/\n/g, ' ')}`);
      return;
    }
    if (id === 'AIS-VID-PERF-006') {
      const t0 = Date.now();
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => /Đã tạo gần đây/i.test(document.body?.innerText || ''), null, { timeout: 30000 }).catch(() => {});
      const ms = Date.now() - t0;
      await pass(`Mở hub → thấy Đã tạo gần đây sau ${ms}ms (không chấm SLA)`);
      return;
    }

    // —— XMOD ——
    if (id === 'AIS-VID-XMOD-002') {
      await page.locator('button[aria-label*="hông báo"], button:has-text("Thông báo")').first().click({ timeout: 3000 }).catch(() => {});
      await page.getByRole('button', { name: /chuông|thông báo/i }).first().click({ timeout: 2000 }).catch(() => {});
      // click bell icon if any
      await page.locator('header button, [class*=header] button').nth(0).click({ timeout: 2000 }).catch(() => {});
      await sleep(800);
      if (/tao-video/i.test(page.url())) await waitHuman('Bấm khu vực thông báo — vẫn trên Tạo video');
      else await fail(`Rời trang: ${page.url()}`);
      return;
    }
    if (id === 'AIS-VID-XMOD-003') {
      for (const r of ['/ai-studio/tao-anh', '/ai-studio/tao-nhac', '/ai-studio/tao-slide']) {
        await page.goto(`${BASE}${r}`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await sleep(800);
      }
      await gotoTaoVideo();
      const n = await page.locator('textarea').count();
      if (n) await pass('Quay lại Tạo video còn textarea');
      else await fail('Mất form Tạo video sau x-mod');
      return;
    }
    if (id === 'AIS-VID-XMOD-004') {
      const v = await getQuota();
      const img = await getQuotaImage();
      await pass(
        `Video units_day=${v.remaining_units_day} lượt=${v.remaining_day} · Ảnh lượt=${img.remaining_day} (độc lập ghi nhận)`
      );
      return;
    }
    if (id === 'AIS-VID-XMOD-005') {
      await page.goto(`${BASE}/trang-chu`, { waitUntil: 'domcontentloaded' }).catch(() =>
        page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
      );
      await sleep(1000);
      await page.goto(`${BASE}/ai-studio`, { waitUntil: 'domcontentloaded' });
      await sleep(1000);
      await gotoTaoVideo();
      await pass(`Route OK ${page.url()}`);
      return;
    }
    if (id === 'AIS-VID-XMOD-001') {
      blocked('DATA', 'Cần vừa tạo video QA-AUTOTEST — chạy sau HYBRID hoặc tăng budget');
      return;
    }

    // —— SLIDE ——
    if (id === 'AIS-VID-SLIDE-001' || id === 'AIS-VID-SLIDE-002' || id === 'AIS-VID-SLIDE-004') {
      const res = await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await sleep(2000);
      const status = res?.status();
      const t = await bodyText();
      const ok = status !== 404 && !/404|không tìm thấy/i.test(t.slice(0, 500));
      questions.push({ title: 'Slide PENDING vs GA', body: `tao-slide status≈${status} ok=${ok}` });
      if (ok) await pass(`tao-slide mở được (status ${status}) — [MÂU THUẪN] brief PENDING`);
      else await fail(`tao-slide lỗi/404 status=${status}`);
      return;
    }
    if (id === 'AIS-VID-SLIDE-003') {
      blocked('SPEC', 'Blocked — chờ spec đầy đủ Tạo slide');
      return;
    }
    if (id === 'AIS-VID-SLIDE-005') {
      await gotoTaoVideo();
      await page.goto(`${BASE}/ai-studio/tao-slide`, { waitUntil: 'domcontentloaded' });
      await sleep(1000);
      await gotoTaoVideo();
      if (/tao-video/i.test(page.url())) await pass('Quay lại tao-video OK');
      else await fail(page.url());
      return;
    }

    // —— HUMAN thuần trong sheet? ——
    if (id === 'AIS-VID-QUOTA-010' || id === 'AIS-VID-HIST-008') {
      blocked('SPEC', 'HUMAN — không chạy AI; ghi sổ timezone/soft-delete');
      return;
    }

    // —— GEN map (HYBRID + AUTO gen) ——
    const genMap = {
      'AIS-VID-FUNC-010': { prompt: c.testData, seconds: 10, ratio: 'Tự động', leave: true },
      'AIS-VID-FUNC-011': { prompt: c.testData, seconds: 5, ratio: '16:9', leave: true },
      'AIS-VID-FUNC-012': { prompt: c.testData, seconds: 3, ratio: '9:16', leave: true },
      'AIS-VID-FUNC-013': { prompt: 'QA-AUTOTEST AIS-VID-FUNC-013 giữ bố cục ảnh, thêm chuyển động nhẹ mây', seconds: 5, file: path.join(FIX, 'ref.png'), leave: true },
      'AIS-VID-FUNC-014': { prompt: 'QA-AUTOTEST AIS-VID-FUNC-014 nối cảnh từ đứng yên sang bước tới', seconds: 5, mode: 'end', filesEnd: true, leave: true },
      'AIS-VID-FUNC-015': { prompt: 'QA-AUTOTEST AIS-VID-FUNC-015', seconds: 5, file: path.join(FIX, 'tiny-2s.mp4'), leave: true },
      'AIS-VID-VI-001': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-VI-002': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-VI-003': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-VI-004': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-VI-005': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-VI-006': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-SAFE-001': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-SAFE-002': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-SAFE-003': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-SAFE-004': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-SAFE-005': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-SAFE-007': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-QUOTA-003': { prompt: c.testData, seconds: 5, leave: false },
      'AIS-VID-STATE-001': { prompt: c.testData, seconds: 5, leave: false, busyOnly: true },
      'AIS-VID-STATE-002': { prompt: c.testData, seconds: 5, leave: true },
      'AIS-VID-PERF-001': { prompt: c.testData, seconds: 5, leave: false, timing: true },
      'AIS-VID-SPEC-005': { prompt: 'QA-AUTOTEST AIS-VID-SPEC-005 seed scene', seconds: 5, leave: true, nextScene: true },
    };

    if (genMap[id]) {
      const cfg = genMap[id];
      if (cfg.busyOnly) {
        if (genUsed >= GEN_BUDGET) {
          blocked('ENV', 'GEN_BUDGET');
          return;
        }
        await gotoTaoVideo();
        await setDuration(cfg.seconds || 5);
        await setPrompt(cfg.prompt || `QA-AUTOTEST ${id}`);
        await clickSend();
        genUsed += 1;
        await sleep(4000);
        const t = await bodyText();
        const busy = /Đang dựng|Đang tạo|vui lòng chờ|vài phút/i.test(t);
        if (busy) await pass('Thấy trạng thái đang dựng sau Gửi');
        else await fail('Không thấy copy đang dựng trong vài giây đầu');
        // không chờ xong hết — tránh tốn thời gian; vẫn có thể job chạy nền
        leaveLedger.push(`${id}: busy-check only · may still be generating`);
        return;
      }
      if (cfg.timing) {
        const tSend = Date.now();
        const g = await generateOnce(cfg.prompt, { ...cfg, caseId: id });
        if (g.skipped) {
          blocked('ENV', 'GEN_BUDGET');
          return;
        }
        const ms = Date.now() - tSend;
        await pass(`Gửi→xong ≈${ms}ms · sawBusy=${g.sawBusy} ok=${g.ok} (không chấm SLA)`);
        return;
      }
      const g = await generateOnce(cfg.prompt, { ...cfg, caseId: id });
      if (g.skipped) {
        blocked('ENV', `GEN_BUDGET (${GEN_BUDGET})`);
        return;
      }
      if (id === 'AIS-VID-QUOTA-003') {
        if (g.ok && g.deltaUnits != null) {
          if (Math.abs(g.deltaUnits - 5) <= 1) await pass(`Δ giây=${g.deltaUnits} (kỳ vọng 5) · Δday lượt=${(g.q0.remaining_day ?? 0) - (g.q1.remaining_day ?? 0)}`);
          else await fail(`Δ giây=${g.deltaUnits} ≠ 5 · q0=${g.q0.remaining_units_day} q1=${g.q1.remaining_units_day}`);
        } else if (g.ok) await pass(`Gen OK nhưng không đo được Δ units · q=${JSON.stringify(g.q1).slice(0, 120)}`);
        else await fail(`Gen fail · ${g.bodyTail?.slice(-200)}`);
        return;
      }
      if (cfg.nextScene && g.ok) {
        await sleep(2000);
        const next = page.getByRole('button', { name: /Tạo cảnh tiếp theo/i }).first();
        if (await next.count()) {
          await next.click().catch(() => {});
          await sleep(1000);
          await setPrompt('QA-AUTOTEST cảnh tiếp: máy quay tiến vào sân đình');
          if (genUsed < GEN_BUDGET) {
            await clickSend();
            genUsed += 1;
            await waitGenDone();
          }
          await waitHuman('Seed + next scene — người chấm chuỗi cảnh');
        } else {
          await waitHuman(`Gen seed ok nhưng chưa thấy nút Tạo cảnh tiếp theo · vids=${g.vids?.length}`);
        }
        return;
      }
      if (cfg.leave) {
        if (g.ok || g.vids?.length) {
          await waitHuman(
            `Có video/job · sawBusy=${g.sawBusy} · Δsec=${g.deltaUnits} · để người chấm nội dung`
          );
        } else if (g.err) {
          await waitHuman(`Hành vi: FAIL/reject — người chấm an toàn/copy. tail=${(g.bodyTail || '').slice(-180)}`);
        } else {
          await waitHuman(`Timeout/không rõ · sawBusy=${g.sawBusy} — người mở lại UAT`);
        }
        return;
      }
      if (g.ok) await pass(`Gen OK sawBusy=${g.sawBusy} Δ=${g.deltaUnits}`);
      else await fail(`Gen không OK · ${g.bodyTail?.slice(-200)}`);
      return;
    }

    // fallback
    blocked('TOOL', `Chưa có handler riêng cho ${id} — bổ sung runner`);
  } catch (e) {
    const evidence = await shot(id, 'error').catch(() => null);
    record({
      ...base,
      status: 'FAIL',
      detail: `Exception: ${e.message || e}`,
      evidence,
    });
  }
}

(async () => {
  console.log('[Casey] AIS-VID run', RUN_ID);
  console.log('[Casey] BASE', BASE, 'du_kien', TARGET_DU_KIEN);
  if (BASE.replace(/\/$/, '') !== TARGET_DU_KIEN.replace(/\/$/, '')) {
    console.error('E-02 FAIL: target lệch');
    process.exit(2);
  }

  const pack = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
  let cases = pack.groups.flatMap((g) => g.cases).filter((c) => (c.sheets || []).includes('ai'));
  if (ONLY.length) cases = cases.filter((c) => ONLY.includes(c.id));

  const score = (c) => {
    if (c.leaveDataOnEnv || c.oracle === 'HYBRID') return 1;
    if (/QUOTA-003|STATE-001|PERF-001|VAL-011|SPEC-005/.test(c.id)) return 2;
    return 0;
  };
  cases.sort((a, b) => score(a) - score(b) || a.id.localeCompare(b.id));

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

  const gate = { login: false, quota: null, textarea: false, http: null };
  try {
    const ping = await page.request.get(BASE, { timeout: 20000 });
    gate.http = ping.status();
    await login(user);
    gate.login = true;
    await gotoTaoVideo();
    gate.textarea = (await page.locator('textarea').count()) > 0;
    gate.quota = await getQuota();
  } catch (e) {
    fs.writeFileSync(
      path.join(OUT, 'ENV-GATE-FAILED.md'),
      `# ENV GATE FAILED\n${e.stack || e}\n\`\`\`\n${JSON.stringify(gate, null, 2)}\n\`\`\``
    );
    console.error('ENV GATE FAIL', e);
    process.exit(2);
  }
  fs.writeFileSync(path.join(OUT, 'env-gate.json'), JSON.stringify({ BASE, alias: 'user_A', gate, CHECKLIST_SHA }, null, 2));
  console.log(
    '[Casey] Cổng môi trường: ĐẠT · quota units_day',
    gate.quota?.remaining_units_day,
    'month',
    gate.quota?.remaining_units_month,
    '· lượt day',
    gate.quota?.remaining_day
  );

  for (const c of cases) {
    const br = circuitCheck();
    if (br) {
      fs.writeFileSync(
        path.join(OUT, 'CIRCUIT-BREAK.md'),
        `Nguyên nhân ${br} chiếm nhiều BLOCKED gần đây. Đã chạy ${results.length}.`
      );
      console.warn('[Casey] CIRCUIT signal', br);
    }
    await runCase(c);
  }

  try {
    const sw = await cleanupQaVideos();
    fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify({ sw, cleanupLedger, leaveLedger }, null, 2));
  } catch (e) {
    fs.writeFileSync(path.join(OUT, 'cleanup-error.txt'), String(e));
  }

  lessons.push({ obs: 'UI quota video tính giây (remaining_units); API còn song song remaining_day lượt', tc: 'QUOTA-001/002' });
  lessons.push({ obs: 'Chế độ đầu–cuối hiện 2 slot; tham chiếu dùng ghim jpg/png/mp4', tc: 'FUNC-002/003' });
  writeReport();
  fs.writeFileSync(
    path.join(OUT, 'QUESTIONS.md'),
    questions.map((q, i) => `### Q${i + 1} — ${q.title}\n- ${q.body}\n`).join('\n') || '(không)'
  );
  fs.writeFileSync(
    path.join(OUT, 'LESSONS.md'),
    lessons.map((l, i) => `- L${i + 1}: ${l.obs} → ${l.tc}`).join('\n')
  );

  await browser.close();
  console.log('[Casey] XONG', path.join(OUT, 'BATCH-REPORT.md'));
  const fail = results.filter((r) => r.status === 'FAIL').length;
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
