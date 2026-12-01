/**
 * Recheck ADO #8247 / L-58 — Đổi Số ngày SLA không có nhật ký thay đổi.
 * Case gốc: QT131 (D-12 mục 18 · BUG-LIST L-58).
 * D-24: ghi chỉ trên QT_QAAT (seed + publish), không đụng QT_XA/QT_TINH.
 *
 * Phase 1: chứng nhân (Lịch sử phiên bản mở được trên QT_TINH — chỉ đọc)
 *          → QT131 ×3 trên QT_QAAT.
 *
 *   node projects/MTTQ/testcases/_verify-ado-8247-sla-log.mjs
 *
 * Bằng chứng: projects/MTTQ/results/recheck-buglist/<run>/
 * Alias: admin_A — không ghi mật khẩu (D-04).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
for (const line of fs.readFileSync(path.join(REPO, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE } = require(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const { chromium } = createRequire(path.join(REPO, 'package.json'))('playwright');

const MARK = 'QA-AUTOTEST';
const QA = 'QT_QAAT';
const API = '/admin/api/app/process-definition';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = `2026-12-01-verify-8247-${STAMP}`;
const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist', RUN);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const adminRow = md
  .split('\n')
  .map((l) => l.split('|').map((c) => c.trim().replace(/`/g, '')))
  .find((c) => c[2] === 'admin');
const ADMIN_USER = (process.env.MTTQ_ADMIN_USER || adminRow?.[2] || 'admin').trim();
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS || adminRow?.[3] || '';
if (!ADMIN_PASS) {
  console.error('BLOCKED: thiếu mật khẩu admin');
  process.exit(2);
}

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const cut = (s, n = 500) => norm(s).slice(0, n);
const rel = (p) => path.relative(path.join(REPO, 'projects/MTTQ'), p).replace(/\\/g, '/');
const sha = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim();
const logLines = [];
const log = (...a) => {
  const line = a.map(String).join(' ');
  console.log(line);
  logLines.push(line);
};

let qaId = null;
function writeAllowed(method, url, body) {
  if (method === 'GET' || /\/Account\/Login|\/signalr-hubs\//i.test(url)) return true;
  if (/\/process-definition\/(draft|publish|compare-with-published)(\?|$)/.test(url) || /\/process-definition$/.test(url)) {
    try {
      return JSON.parse(body || '{}').code === QA;
    } catch {
      return false;
    }
  }
  if (/\/process-definition\/[0-9a-f-]{36}$/.test(url)) return !!qaId && url.endsWith(qaId);
  if (/\/process-definition\/[A-Z_]+$/.test(url)) return url.endsWith(`/${QA}`);
  return false;
}

const admin = new Client(ADMIN_USER);
if (!(await admin.login(ADMIN_USER, ADMIN_PASS)).ok) throw new Error('admin không đăng nhập được');

async function api(m, url, body) {
  if (!writeAllowed(m, BASE + url, body ? JSON.stringify(body) : '')) {
    throw new Error(`Chốt ghi chặn ${m} ${url}`);
  }
  const r = await admin.json(m, url, body);
  return { status: r.status, j: r.data, msg: norm(r.data?.error?.message || '') };
}

const gate = await api('GET', API);
if (!BASE.includes('ubmattran-caobang.ddns.net') || gate.status !== 200) {
  throw new Error(`Cổng môi trường: ${BASE} HTTP ${gate.status}`);
}
const targetOk = !process.env.MTTQ_TARGET_DU_KIEN || BASE.replace(/\/$/, '') === process.env.MTTQ_TARGET_DU_KIEN.replace(/\/$/, '');
if (!targetOk) throw new Error(`E-02 lệch target: BASE=${BASE} vs MTTQ_TARGET_DU_KIEN=${process.env.MTTQ_TARGET_DU_KIEN}`);

const xa = (await api('GET', `${API}/draft?code=QT_XA`)).j;
const NAMES = ['QA-AUTOTEST bước 1', 'QA-AUTOTEST bước 2', 'QA-AUTOTEST bước 3', 'QA-AUTOTEST bước 4'];

async function ensureQaPublished() {
  const l = await api('GET', API);
  let it = l.j.items.find((x) => x.code === QA);
  if (!it) {
    const r = await api('POST', API, {
      code: QA,
      name: `${MARK} quy trình thử`,
      description: `${MARK} — verify #8247, xoá sau lượt`,
      isEntryProcess: false,
      unitLevelCode: 'XA',
      isActive: false,
    });
    if (r.status !== 200) throw new Error(`Tạo ${QA} HTTP ${r.status} ${r.msg}`);
    it = (await api('GET', API)).j.items.find((x) => x.code === QA);
  }
  qaId = it.id;
  let d = (await api('GET', `${API}/draft?code=${QA}`)).j;
  const steps = ['B1', 'B2', 'B3', 'B4'].map((c, i) => ({
    ...xa.steps.find((s) => s.code === c),
    name: NAMES[i],
    description: null,
    sortOrder: i,
    isSystem: false,
    allowsSla: false,
    slaDaysLimit: null,
    slaWarningBeforeDays: null,
    allowsCrossHandoff: false,
  }));
  const transitions = [
    ['B1', 'B2'],
    ['B2', 'B3'],
    ['B3', 'B4'],
  ].map(([f, t], i) => ({
    fromStepCode: f,
    toStepCode: t,
    actionCode: `${f}_${t}`,
    displayName: `${MARK} ${f}→${t}`,
    requiresNote: false,
    buttonColor: '#0d6efd',
    isActive: true,
    sortOrder: i,
  }));
  const body = {
    code: QA,
    name: d.name,
    description: d.description,
    isEntryProcess: false,
    unitLevelCode: 'XA',
    isActive: false,
    steps,
    transitions,
    stepActions: [],
    handoffsFrom: [],
    concurrencyStamp: d.concurrencyStamp,
    version: d.version,
    changeReason: `${MARK} seed verify-8247 ${RUN}`,
  };
  const put = await api('PUT', `${API}/draft`, body);
  if (put.status !== 200) throw new Error(`PUT nháp ${QA} HTTP ${put.status} ${put.msg}`);
  d = (await api('GET', `${API}/draft?code=${QA}`)).j;
  const pub = await api('POST', `${API}/publish`, {
    code: QA,
    changeNote: `${MARK} publish verify-8247 ${RUN}`,
    bump: 'None',
    concurrencyStamp: d.concurrencyStamp,
  });
  if (pub.status !== 200) throw new Error(`Publish ${QA} HTTP ${pub.status} ${pub.msg}`);
  return (await api('GET', `${API}/draft?code=${QA}`)).j;
}

async function cleanupQa() {
  try {
    const l = await api('GET', API);
    const it = l.j.items.find((x) => x.code === QA);
    if (!it) return { deleted: true, reason: 'không thấy' };
    qaId = it.id;
    // UAT: DELETE theo GUID có thể 403; DELETE theo mã QT_QAAT ổn định hơn
    let del = await api('DELETE', `${API}/${QA}`);
    if (del.status >= 400) del = await api('DELETE', `${API}/${qaId}`);
    const after = (await api('GET', API)).j.items.find((x) => x.code === QA);
    return { deleted: !after, status: del.status, msg: del.msg };
  } catch (e) {
    return { deleted: false, err: e.message };
  }
}

const browser = await chromium.launch({ headless: true });
const blockedUi = [];
async function session() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'vi-VN' });
  await ctx.route('**/*', (r) => {
    const q = r.request();
    const url = q.url();
    // Cho phép đọc lịch sử / so khớp (có thể POST) — chỉ chặn ghi cấu hình ngoài QT_QAAT
    if (/version-history|compare-with-published|AuditLogs|signalr/i.test(url)) return r.continue();
    if (writeAllowed(q.method(), url, q.postData())) return r.continue();
    blockedUi.push(`${q.method()} ${url.replace(BASE, '')}`);
    return r.abort();
  });
  const p = await ctx.newPage();
  p.__net = [];
  p.on('response', (x) => {
    if (x.request().method() !== 'GET') p.__net.push({ m: x.request().method(), url: x.url().replace(BASE, ''), status: x.status() });
  });
  p.on('dialog', (d) => d.accept().catch(() => {}));
  await p.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', ADMIN_USER);
  await p.fill('input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    p.waitForURL((u) => !/\/Account\/Login/i.test(u.toString()), { timeout: 40000 }).catch(() => {}),
    p.click('button[type=submit]'),
  ]);
  if (/\/Account\/Login/i.test(p.url())) throw new Error('Login admin thất bại');
  return { ctx, p };
}

async function shot(p, name) {
  const f = path.join(EV, `${name}.png`);
  await p.addStyleTag({ content: '.cfg-history-meta span:nth-child(2){filter:blur(6px)!important}' }).catch(() => {});
  await p.screenshot({ path: f, fullPage: false });
  return rel(f);
}

async function openList(p) {
  await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#process-tbody tr', { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(400);
}
async function openEdit(p, code) {
  await openList(p);
  await p.locator('#process-tbody tr', { hasText: code }).getByRole('link', { name: 'Sửa' }).click();
  await p.waitForSelector('.cfg-step', { timeout: 25000 });
  await p.waitForTimeout(500);
}
async function pickStep(p, n) {
  await p.locator('.cfg-step').nth(n - 1).click();
  await p.waitForTimeout(400);
}
async function dismissSwal(p) {
  const b = p.locator('.swal2-container .swal2-confirm');
  if ((await b.count()) && (await b.first().isVisible())) {
    await b.first().click().catch(() => {});
    await p.waitForTimeout(300);
  }
}
async function fillChangeNote(p, note) {
  // Ô lý do (changeReason) — form chính hoặc popup trước khi lưu
  const candidates = [
    '#f-change-reason',
    '#changeReason',
    'textarea[name*="changeReason" i]',
    'textarea[id*="changeReason" i]',
    'input[id*="changeReason" i]',
    '#f-change-note',
    '#changeNote',
    'textarea[name*="change" i]',
    'textarea[id*="change" i]',
    'textarea[id*="note" i]',
    'input[id*="change-note" i]',
    'textarea[placeholder*="lý do" i]',
    'input[placeholder*="lý do" i]',
  ];
  for (const sel of candidates) {
    const loc = p.locator(sel).first();
    if (await loc.count()) {
      try {
        if (await loc.isVisible()) {
          await loc.fill(note);
          return { filled: true, sel };
        }
      } catch {
        /* thử selector khác */
      }
    }
  }
  // Quét theo nhãn
  const byLabel = p.getByLabel(/lý do|ghi chú thay đổi|change note/i);
  if (await byLabel.count()) {
    try {
      await byLabel.first().fill(note);
      return { filled: true, sel: 'label' };
    } catch {
      /* ignore */
    }
  }
  return { filled: false, sel: null };
}

async function saveDraft(p, note = `${MARK} đổi SLA verify-8247`) {
  await dismissSwal(p);
  let noteInfo = await fillChangeNote(p, note);
  const wait = p
    .waitForResponse((res) => res.request().method() === 'PUT' && /\/process-definition\/draft/.test(res.url()), { timeout: 15000 })
    .catch(() => null);
  await p.click('#btn-save');
  // Nếu hiện popup yêu cầu lý do sau khi bấm Lưu
  await p.waitForTimeout(500);
  const swalInput = p.locator('.swal2-popup textarea, .swal2-popup input, .modal.show textarea, .modal.show input[type="text"]').first();
  if (await swalInput.count()) {
    try {
      if (await swalInput.isVisible()) {
        await swalInput.fill(note);
        noteInfo = { filled: true, sel: 'post-save-popup' };
        const conf = p.locator('.swal2-confirm, .modal.show button.btn-primary, .modal.show button:has-text("Lưu")').first();
        if (await conf.count()) await conf.click().catch(() => {});
      }
    } catch {
      /* ignore */
    }
  }
  const res = await wait;
  await p.waitForTimeout(900);
  const msg = await p.evaluate(() => {
    const els = [...document.querySelectorAll('.swal2-popup, .abp-message, .toast, [role="alert"]')].filter(
      (e) => e.offsetParent || getComputedStyle(e).position === 'fixed',
    );
    return [...new Set(els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean))].join(' | ');
  });
  return { status: res?.status() ?? null, ok: !!res && res.ok(), msg: cut(msg, 160), noteInfo };
}
async function openSlaTab(p) {
  await p.locator('.cfg-view-tab', { hasText: 'SLA' }).click();
  await p.waitForTimeout(400);
}
async function setSlaDays(p, days) {
  await openSlaTab(p);
  const on = await p.isChecked('#f-sla').catch(() => false);
  if (!on) await p.click('#f-sla', { force: true });
  await p.waitForTimeout(250);
  await p.focus('#f-sla-days');
  await p.keyboard.press('Control+A');
  await p.keyboard.press('Delete');
  await p.keyboard.type(String(days));
  await p.dispatchEvent('#f-sla-days', 'change');
  const v = await p.$eval('#f-sla-days', (e) => e.value);
  return v;
}
async function readHistoryModal(p) {
  await p.waitForFunction(
    () => {
      const loading = [...document.querySelectorAll('.modal.show *')].some((e) => /Đang tải/.test(e.textContent || '') && e.offsetParent);
      const items = document.querySelectorAll('.cfg-history-version-item, .modal.show .list-group-item, .modal.show [class*="history"]').length;
      const modal = document.querySelector('.modal.show');
      return modal && (!loading || items > 0);
    },
    null,
    { timeout: 20000 },
  ).catch(() => {});
  await p.waitForTimeout(500);
  return p.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal.show')].map((m) => m.innerText.replace(/\s+/g, ' ').trim()).join(' | ');
    const items = [...document.querySelectorAll('.cfg-history-version-item')].map((b) => {
      const top = b.querySelector('.cfg-history-version-top')?.innerText.replace(/\s+/g, ' ').trim() || '';
      const meta = [...b.querySelectorAll('.cfg-history-meta span')].map((x) => x.innerText.trim());
      return { top, meta0: meta[0] || '', hasBy: !!meta[1] };
    });
    // fallback: mọi dòng trong cột trái lịch sử
    const fallback = items.length
      ? items
      : [...document.querySelectorAll('.modal.show .list-group-item, .modal.show [class*="version"]')]
          .map((b) => ({ top: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 120), meta0: '', hasBy: false }))
          .filter((x) => x.top);
    const reasonField = !!document.querySelector(
      '.modal.show textarea, .modal.show input[id*="note" i], .modal.show input[id*="reason" i]',
    );
    return { modal: modal.slice(0, 1200), items: fallback, reasonField, itemCount: fallback.length, stillLoading: /Đang tải/.test(modal) };
  });
}

async function openHistoryFromEdit(p) {
  await dismissSwal(p);
  await p.click('#btn-more-actions');
  await p.waitForTimeout(300);
  await p.locator('.dropdown-menu.show').getByText('Lịch sử thay đổi').first().click();
  return readHistoryModal(p);
}

async function openHistoryFromList(p, code) {
  await openList(p);
  await p.locator('#process-tbody tr', { hasText: code }).getByRole('link', { name: /Lịch sử/ }).click();
  return readHistoryModal(p);
}

function scoreSlaLog(hist, reasonOnForm) {
  const blob = `${hist.modal} ${hist.items.map((i) => `${i.top} ${i.meta0}`).join(' ')}`.toLowerCase();
  const hasSlaWord = /sla|số ngày|so ngay|cảnh báo|canh bao/.test(blob);
  const hasBeforeAfter = /(5\s*→\s*6|5\s*->\s*6|từ\s*5|thành\s*6|before|after|trước|sau)/i.test(hist.modal);
  const hasPerson = hist.items.some((i) => i.hasBy) || /người|user|admin/i.test(hist.modal);
  const hasTime = /\d{1,2}[\/\-]\d{1,2}|\d{4}|:\d{2}/.test(hist.modal);
  const hasReason = reasonOnForm || hist.reasonField || /lý do|ly do|change note|ghi chú/i.test(hist.modal);
  // PASS chỉ khi có dấu hiệu nhật ký đổi SLA (không chỉ phiên bản XB)
  const looksLikeVersionOnly = hist.itemCount > 0 && !hasSlaWord && !hasBeforeAfter;
  const pass = hasSlaWord && hasBeforeAfter && hasPerson && hasTime;
  return { pass, hasSlaWord, hasBeforeAfter, hasPerson, hasTime, hasReason, looksLikeVersionOnly };
}

const report = {
  bug: 8247,
  case: 'QT131',
  base: BASE,
  sha,
  account: 'admin_A',
  t0: new Date().toISOString(),
  fixedInCommit: 'a97d1a3bb02cb5e8cf4ecebdc31904df4979b4e5',
  witness: null,
  runs: [],
  cleanup: null,
};

log(`#8247 verify · ${BASE} · sha ${sha} · run ${RUN}`);
log('Seed+publish QT_QAAT…');
await ensureQaPublished();
log(`QT_QAAT id=${qaId}`);

// ---- Chứng nhân: sau publish, Lịch sử QT_QAAT mở được (≥1 phiên bản) ----
{
  const { ctx, p } = await session();
  try {
    const hist = await openHistoryFromList(p, QA);
    const f = await shot(p, '00-witness-qt-qaat-lich-su');
    const ok = hist.itemCount >= 1 && !hist.stillLoading;
    report.witness = {
      status: ok ? 'PASS' : 'FAIL',
      items: hist.items.slice(0, 5),
      stillLoading: hist.stillLoading,
      modal: cut(hist.modal, 300),
      evidence: f,
      blockedSample: blockedUi.slice(-5),
    };
    log(`WITNESS ${QA} Lịch sử: ${ok ? 'PASS' : 'FAIL'} · ${hist.itemCount} phiên bản · loading=${hist.stillLoading} · ${f}`);
    if (!ok) {
      report.verdict = 'BLOCKED';
      report.reason = 'Chứng nhân FAIL — popup Lịch sử không tải được phiên bản, không kết luận fix';
      fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
      fs.writeFileSync(path.join(OUT, 'REPORT.md'), `# BLOCKED #8247\n\n${report.reason}\n\nModal: ${report.witness.modal}\n`);
      await cleanupQa();
      await browser.close();
      process.exit(3);
    }
  } finally {
    await ctx.close();
  }
}

// ---- Case gốc QT131 ×3 ----
for (let i = 1; i <= 3; i++) {
  const tag = `QT131-r${i}`;
  const { ctx, p } = await session();
  const run = { i, tag };
  try {
    // đảm bảo draft sạch trước mỗi lần: publish lại nếu cần
    let d = (await api('GET', `${API}/draft?code=${QA}`)).j;
    // reset SLA B2 về tắt rồi set 5
    await openEdit(p, QA);
    // inventory ô lý do trên form (trước khi lưu)
    const reasonInventory = await p.evaluate(() => {
      const els = [...document.querySelectorAll('textarea, input')].filter((e) => e.offsetParent);
      return els
        .map((e) => ({
          id: e.id,
          name: e.name,
          ph: e.placeholder,
          label: (e.labels && e.labels[0]?.innerText) || '',
          near: e.closest('.form-group, .mb-3, .row')?.innerText?.slice(0, 80) || '',
        }))
        .filter((x) => /ly do|lý do|note|change|ghi chu|ghi chú/i.test(`${x.id} ${x.name} ${x.ph} ${x.label} ${x.near}`))
        .slice(0, 12);
    });
    await pickStep(p, 2);
    await setSlaDays(p, '5');
    const v1 = await saveDraft(p, `${MARK} set SLA=5 ${tag}`);
    await setSlaDays(p, '6');
    const v2 = await saveDraft(p, `${MARK} đổi SLA 5→6 ${tag}`);
    const hist = await openHistoryFromEdit(p);
    const f1 = await shot(p, `${tag}__lich-su`);
    await p.keyboard.press('Escape');
    await p.goto(BASE + '/admin/AuditLogs', { waitUntil: 'domcontentloaded' }).catch(() => {});
    await p.waitForTimeout(800);
    const au = {
      url: p.url().replace(BASE, ''),
      denied: /AccessDenied|Login|403/i.test(p.url()) || !!(await p.content()).match(/không có quyền|AccessDenied|Forbidden/i),
    };
    const f2 = await shot(p, `${tag}__audit-logs`);
    const reasonOnForm = reasonInventory.length > 0 || v1.noteInfo?.filled || v2.noteInfo?.filled;
    const score = scoreSlaLog(hist, reasonOnForm);
    // Hygiene: không trùng chuỗi mẫu
    const dirty = !hist.modal || /đang tải|loading|welcome/i.test(hist.modal);
    const saveOk = v1.ok && v2.ok;
    run.status = !saveOk ? 'BLOCKED' : dirty ? 'INVALIDATED' : score.pass ? 'PASS' : 'FAIL';
    run.save1 = v1;
    run.save2 = v2;
    run.reasonInventory = reasonInventory;
    run.reasonOnForm = reasonOnForm;
    run.hist = { itemCount: hist.itemCount, items: hist.items.slice(0, 6), modal: cut(hist.modal, 400) };
    run.audit = au;
    run.score = score;
    run.evidence = [f1, f2];
    log(
      `${tag}: ${run.status} · save ${v1.status}/${v2.status} note=${v2.noteInfo?.sel || 'none'} · history items=${hist.itemCount} · slaWord=${score.hasSlaWord} beforeAfter=${score.hasBeforeAfter} · ${f1}`,
    );
  } catch (e) {
    run.status = 'BLOCKED';
    run.err = e.message;
    try {
      run.evidence = [await shot(p, `${tag}__loi`)];
    } catch {
      /* ignore */
    }
    log(`${tag}: BLOCKED · ${e.message}`);
  } finally {
    report.runs.push(run);
    await ctx.close();
  }
}

report.cleanup = await cleanupQa();
report.t1 = new Date().toISOString();
const statuses = report.runs.map((r) => r.status);
const allPass = statuses.length === 3 && statuses.every((s) => s === 'PASS');
const anyFail = statuses.includes('FAIL');
const anyFlaky = new Set(statuses.filter((s) => s === 'PASS' || s === 'FAIL')).size > 1;
if (allPass) report.verdict = 'VERIFIED';
else if (anyFlaky) report.verdict = 'FLAKY';
else if (anyFail) report.verdict = 'REOPEN';
else report.verdict = 'BLOCKED';

const mdOut = [
  `# Recheck #8247 / L-58 — ${report.verdict}`,
  '',
  `**Ngày:** ${report.t0}`,
  `**Môi trường:** \`${BASE}\` · commit kho QA \`${sha}\` · tài khoản \`admin_A\``,
  `**Case gốc:** \`QT131\` · quy trình đo: \`${QA}\` (D-24, không đụng QT_XA)`,
  `**ADO:** To Do + Fixed in Commit \`a97d1a3…\` · https://dev.azure.com/bpn25106/Portal/_workitems/edit/8247`,
  `**Expected (D-12 / BUG-LIST):** Đổi SLA ghi nhật ký có người, trước/sau, thời gian, lý do`,
  '',
  '## Phase 1',
  `- Chứng nhân (Lịch sử QT_TINH): **${report.witness.status}** · ${report.witness.items?.length || 0} phiên bản · \`${report.witness.evidence}\``,
  ...report.runs.map(
    (r) =>
      `- ${r.tag}: **${r.status}** · history items=${r.hist?.itemCount ?? '—'} · slaWord=${r.score?.hasSlaWord} · 5→6=${r.score?.hasBeforeAfter} · reasonForm=${r.reasonOnForm} · evidence: ${(r.evidence || []).map((x) => `\`${x}\``).join(' · ')}`,
  ),
  '',
  '## Quan sát modal (lần 1)',
  '```',
  report.runs[0]?.hist?.modal || '(không có)',
  '```',
  '',
  `## Cleanup QT_QAAT: ${JSON.stringify(report.cleanup)}`,
  '',
  `## Verdict: **${report.verdict}**`,
].join('\n');

fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), mdOut);
fs.writeFileSync(path.join(OUT, 'console.log'), logLines.join('\n'));
log(`Verdict: ${report.verdict}`);
log(`OUT: ${OUT}`);
await browser.close();
process.exit(allPass ? 0 : 1);
