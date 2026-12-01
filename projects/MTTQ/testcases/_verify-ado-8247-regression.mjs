/**
 * Regression #8247 / L-58 — scope QA chọn «tất cả» (V1+V2+V3) · 2026-12-01.
 * D-24: ghi chỉ QT_QAAT. Case chỉ đọc: QT13, QT146 trên QT_TINH.
 *
 *   node projects/MTTQ/testcases/_verify-ado-8247-regression.mjs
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
const RUN = `2026-12-01-reg-8247-${STAMP}`;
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
const cut = (s, n = 400) => norm(s).slice(0, n);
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
  if (/version-history|compare-with-published|AuditLogs|signalr/i.test(url)) return true;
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
if (!(await admin.login(ADMIN_USER, ADMIN_PASS)).ok) throw new Error('admin login fail');
async function api(m, url, body) {
  if (!writeAllowed(m, BASE + url, body ? JSON.stringify(body) : '')) throw new Error(`Chốt ghi chặn ${m} ${url}`);
  const r = await admin.json(m, url, body);
  return { status: r.status, j: r.data, msg: norm(r.data?.error?.message || '') };
}
const gate = await api('GET', API);
if (!BASE.includes('ubmattran-caobang.ddns.net') || gate.status !== 200) throw new Error(`Cổng: ${BASE} ${gate.status}`);

const xa = (await api('GET', `${API}/draft?code=QT_XA`)).j;
const NAMES = ['QA-AUTOTEST bước 1', 'QA-AUTOTEST bước 2', 'QA-AUTOTEST bước 3', 'QA-AUTOTEST bước 4'];

async function ensureQaPublished() {
  const l = await api('GET', API);
  let it = l.j.items.find((x) => x.code === QA);
  if (!it) {
    const r = await api('POST', API, {
      code: QA,
      name: `${MARK} quy trình thử`,
      description: `${MARK} — regression #8247`,
      isEntryProcess: false,
      unitLevelCode: 'XA',
      isActive: false,
    });
    if (r.status !== 200) throw new Error(`Tạo ${QA} ${r.status} ${r.msg}`);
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
  const put = await api('PUT', `${API}/draft`, {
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
    changeReason: `${MARK} seed reg-8247 ${RUN}`,
  });
  if (put.status !== 200) throw new Error(`PUT ${QA} ${put.status} ${put.msg}`);
  d = (await api('GET', `${API}/draft?code=${QA}`)).j;
  const pub = await api('POST', `${API}/publish`, {
    code: QA,
    changeNote: `${MARK} publish reg-8247 ${RUN}`,
    bump: 'None',
    concurrencyStamp: d.concurrencyStamp,
  });
  if (pub.status !== 200) throw new Error(`Publish ${QA} ${pub.status} ${pub.msg}`);
  return (await api('GET', `${API}/draft?code=${QA}`)).j;
}
async function cleanupQa() {
  const l = await api('GET', API);
  const it = l.j.items.find((x) => x.code === QA);
  if (!it) return { deleted: true };
  qaId = it.id;
  const del = await api('DELETE', `${API}/${QA}`);
  const after = (await api('GET', API)).j.items.find((x) => x.code === QA);
  return { deleted: !after, status: del.status, msg: del.msg };
}

const browser = await chromium.launch({ headless: true });
async function session() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'vi-VN' });
  await ctx.route('**/*', (r) => {
    const q = r.request();
    if (writeAllowed(q.method(), q.url(), q.postData())) return r.continue();
    return r.abort();
  });
  const p = await ctx.newPage();
  p.__net = [];
  p.__dialogs = [];
  p.on('response', (x) => {
    if (x.request().method() !== 'GET') p.__net.push({ m: x.request().method(), url: x.url().replace(BASE, ''), status: x.status() });
  });
  p.on('dialog', async (d) => {
    p.__dialogs.push(d.type() + ':' + d.message());
    if (d.type() === 'beforeunload') await d.accept();
    else await d.dismiss();
  });
  await p.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', ADMIN_USER);
  await p.fill('input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    p.waitForURL((u) => !/\/Account\/Login/i.test(u.toString()), { timeout: 40000 }).catch(() => {}),
    p.click('button[type=submit]'),
  ]);
  if (/\/Account\/Login/i.test(p.url())) throw new Error('login fail');
  return { ctx, p };
}
async function shot(p, name) {
  const f = path.join(EV, `${name}.png`);
  await p.addStyleTag({ content: '.cfg-history-meta span:nth-child(2){filter:blur(6px)!important}' }).catch(() => {});
  await p.screenshot({ path: f });
  return rel(f);
}
async function openList(p) {
  await p.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#process-tbody tr', { timeout: 25000 });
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
  await p.waitForTimeout(350);
}
async function dismissSwal(p) {
  const b = p.locator('.swal2-container .swal2-confirm');
  if ((await b.count()) && (await b.first().isVisible())) {
    await b.first().click().catch(() => {});
    await p.waitForTimeout(300);
  }
}
async function popupText(p) {
  return p.evaluate(() => {
    const els = [...document.querySelectorAll('.swal2-popup, .abp-message, .toast, [role="alert"]')].filter(
      (e) => e.offsetParent || getComputedStyle(e).position === 'fixed',
    );
    return [...new Set(els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean))].join(' | ');
  });
}
async function saveDraft(p, note) {
  await dismissSwal(p);
  const wait = p
    .waitForResponse((res) => res.request().method() === 'PUT' && /\/process-definition\/draft/.test(res.url()), { timeout: 15000 })
    .catch(() => null);
  await p.click('#btn-save');
  await p.waitForTimeout(400);
  const swalInput = p.locator('.swal2-popup textarea, .swal2-popup input, .modal.show textarea').first();
  if (await swalInput.count()) {
    try {
      if (await swalInput.isVisible()) {
        await swalInput.fill(note);
        const conf = p.locator('.swal2-confirm, .modal.show button.btn-primary').first();
        if (await conf.count()) await conf.click().catch(() => {});
      }
    } catch {
      /* ignore */
    }
  }
  const res = await wait;
  await p.waitForTimeout(800);
  const msg = await popupText(p);
  return { status: res?.status() ?? null, ok: !!res && res.ok(), msg: cut(msg, 160) };
}
async function openSlaTab(p) {
  await p.locator('.cfg-view-tab', { hasText: 'SLA' }).click();
  await p.waitForTimeout(350);
}
async function slaSet(p, { on, days, warn }) {
  await openSlaTab(p);
  const cur = await p.isChecked('#f-sla');
  if (on !== undefined && cur !== on) await p.click('#f-sla', { force: true });
  await p.waitForTimeout(200);
  const out = {};
  if (days !== undefined) {
    await p.focus('#f-sla-days');
    await p.keyboard.press('Control+A');
    await p.keyboard.press('Delete');
    await p.keyboard.type(String(days));
    await p.dispatchEvent('#f-sla-days', 'change');
    out.days = await p.$eval('#f-sla-days', (e) => e.value);
  }
  if (warn !== undefined) {
    await p.focus('#f-sla-warn');
    await p.keyboard.press('Control+A');
    await p.keyboard.press('Delete');
    await p.keyboard.type(String(warn));
    await p.dispatchEvent('#f-sla-warn', 'change');
    out.warn = await p.$eval('#f-sla-warn', (e) => e.value);
  }
  return out;
}
async function slaRead(p) {
  await openSlaTab(p);
  return p.evaluate(() => ({
    on: !!document.getElementById('f-sla')?.checked,
    days: document.getElementById('f-sla-days')?.value ?? '',
    warn: document.getElementById('f-sla-warn')?.value ?? '',
  }));
}
async function readHistory(p) {
  await dismissSwal(p);
  await p.click('#btn-more-actions');
  await p.waitForTimeout(250);
  await p.locator('.dropdown-menu.show').getByText('Lịch sử thay đổi').first().click();
  await p
    .waitForFunction(
      () => {
        const loading = [...document.querySelectorAll('.modal.show *')].some((e) => /Đang tải/.test(e.textContent || '') && e.offsetParent);
        const items = document.querySelectorAll('.cfg-history-version-item').length;
        return document.querySelector('.modal.show') && (!loading || items > 0);
      },
      null,
      { timeout: 20000 },
    )
    .catch(() => {});
  await p.waitForTimeout(400);
  return p.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal.show')].map((m) => m.innerText.replace(/\s+/g, ' ').trim()).join(' | ');
    return { modal: modal.slice(0, 1000), hasDraftChanges: /Thay đổi bản nháp|Số ngày SLA|Có SLA|Tên/i.test(modal) };
  });
}
async function listLabel(p, code) {
  await openList(p);
  return p.evaluate((c) => {
    const tr = [...document.querySelectorAll('#process-tbody tr')].find((t) => t.querySelector('td')?.innerText.trim() === c);
    if (!tr) return null;
    const tds = [...tr.querySelectorAll('td')].map((td) => td.innerText.replace(/\s+/g, ' ').trim());
    return { draft: tds[3], pub: tds[4], all: tds };
  }, code);
}
const meta = (p) =>
  p.evaluate(() => ({
    pub: document.getElementById('meta-published')?.innerText.trim() || '',
    draft: document.getElementById('meta-draft')?.innerText.trim() || '',
    all: [...document.querySelectorAll('[id^="meta-"]')].map((e) => `${e.id}=${e.innerText.trim()}`),
  }));

const report = {
  bug: 8247,
  scope: 'tất cả V1+V2+V3',
  base: BASE,
  sha,
  account: 'admin_A',
  t0: new Date().toISOString(),
  cases: [],
};
const okSaved = (v) => v.ok && /lưu/i.test(v.msg || '');

async function runCase(id, vong, fn) {
  const { ctx, p } = await session();
  const rec = { id, vong };
  try {
    const r = await fn(p);
    Object.assign(rec, r);
  } catch (e) {
    rec.status = 'BLOCKED';
    rec.note = e.message;
    try {
      rec.evidence = [await shot(p, `${id}__loi`)];
    } catch {
      /* */
    }
  }
  report.cases.push(rec);
  log(`${id} [${vong}]: ${rec.status} · ${cut(rec.note, 180)}`);
  await ctx.close();
  return rec;
}

log(`#8247 regression ALL · ${BASE} · ${sha} · ${RUN}`);
await ensureQaPublished();
log(`QT_QAAT ready id=${qaId}`);

// ===== V1 =====
await runCase('QT132', 'V1', async (p) => {
  const l0 = await listLabel(p, QA);
  await openEdit(p, QA);
  await pickStep(p, 4);
  const ten0 = await p.$eval('#f-name', (e) => e.value);
  await p.fill('#f-name', `${MARK} lưu nháp`);
  await p.dispatchEvent('#f-name', 'change');
  const v = await saveDraft(p, `${MARK} QT132 đổi tên`);
  const f1 = await shot(p, 'QT132__sau-luu');
  const hist = await readHistory(p);
  const fH = await shot(p, 'QT132__lich-su');
  await p.keyboard.press('Escape');
  const l1 = await listLabel(p, QA);
  await openEdit(p, QA);
  await pickStep(p, 4);
  const ten1 = await p.$eval('#f-name', (e) => e.value);
  const f2 = await shot(p, 'QT132__mo-lai');
  const nameInHist = /Tên|lưu nháp/i.test(hist.modal) && (hist.modal.includes(ten0) || /→/.test(hist.modal));
  const ok = v.ok && /[À-ỹ]/.test(v.msg) && ten1 === `${MARK} lưu nháp` && !!l1 && l1.draft !== '—' && nameInHist;
  return {
    status: ok ? 'PASS' : 'FAIL',
    note: `B4 «${ten0}»→«${ten1}». ${v.status} «${v.msg}». nháp ${l0?.draft}→${l1?.draft}. histName=${nameInHist}`,
    evidence: [f1, fH, f2],
  };
});

await runCase('QT104', 'V1', async (p) => {
  await openEdit(p, QA);
  await pickStep(p, 3);
  await slaSet(p, { on: true, days: '5', warn: '2' });
  const v1 = await saveDraft(p, `${MARK} QT104 bật SLA`);
  await openEdit(p, QA);
  await pickStep(p, 3);
  const a = await slaRead(p);
  const f1 = await shot(p, 'QT104__da-tich');
  await p.click('#f-sla', { force: true });
  const v2 = await saveDraft(p, `${MARK} QT104 bỏ SLA`);
  await openEdit(p, QA);
  await pickStep(p, 3);
  const b = await slaRead(p);
  const f2 = await shot(p, 'QT104__bo-tich');
  const hist = await readHistory(p);
  const fH = await shot(p, 'QT104__lich-su');
  const histOk = /Có SLA|Số ngày SLA/i.test(hist.modal);
  const ok = okSaved(v1) && a.on && a.days === '5' && a.warn === '2' && okSaved(v2) && b.on === false && histOk;
  return {
    status: ok ? 'PASS' : 'FAIL',
    note: `Bật 5/2: ${v1.status} mở lại on=${a.on} ${a.days}/${a.warn}. Bỏ: ${v2.status} on=${b.on}. histSLA=${histOk}`,
    evidence: [f1, f2, fH],
  };
});

await runCase('QT13', 'V1', async (p) => {
  await openEdit(p, 'QT_TINH');
  const m = await meta(p);
  const f = await shot(p, 'QT13__meta');
  const ok = m.all.length >= 1 && (!!m.pub || !!m.draft || m.all.some((x) => /meta-/.test(x)));
  return { status: ok ? 'PASS' : 'FAIL', note: `Meta QT_TINH: ${m.all.join(' · ')}`, evidence: [f] };
});

await runCase('QT146', 'V1', async (p) => {
  await openList(p);
  await p.locator('#process-tbody tr', { hasText: 'QT_TINH' }).getByRole('link', { name: /Lịch sử/ }).click();
  await p
    .waitForFunction(
      () => {
        const loading = [...document.querySelectorAll('.modal.show *')].some((e) => /Đang tải/.test(e.textContent || '') && e.offsetParent);
        const n = document.querySelectorAll('.cfg-history-version-item').length;
        return document.querySelector('.modal.show') && (!loading || n > 0);
      },
      null,
      { timeout: 20000 },
    )
    .catch(() => {});
  const items = await p.evaluate(() =>
    [...document.querySelectorAll('.cfg-history-version-item')].map((b) => b.querySelector('.cfg-history-version-top')?.innerText.replace(/\s+/g, ' ').trim()),
  );
  const f = await shot(p, 'QT146__lich-su');
  return {
    status: items.length >= 1 ? 'PASS' : 'FAIL',
    note: `Lịch sử QT_TINH: ${items.length} phiên bản — ${items.slice(0, 3).join(' | ')}`,
    evidence: [f],
  };
});

// ===== V2 =====
await runCase('QT108', 'V2', async (p) => {
  await openEdit(p, QA);
  await pickStep(p, 2);
  await slaSet(p, { on: true, days: '5' });
  const v = await saveDraft(p, `${MARK} QT108 SLA=5`);
  await openEdit(p, QA);
  await pickStep(p, 2);
  const after = await slaRead(p);
  const f = await shot(p, 'QT108__mo-lai');
  const d = (await api('GET', `${API}/draft?code=${QA}`)).j;
  const st = d.steps.find((s) => s.code === 'B2');
  const ok = v.ok && after.days === '5' && after.on && String(st?.slaDaysLimit) === '5';
  return {
    status: ok ? 'PASS' : 'FAIL',
    note: `Lưu ${v.status}. Mở lại days=${after.days} on=${after.on}. API slaDaysLimit=${st?.slaDaysLimit}`,
    evidence: [f],
  };
});

await runCase('QT130', 'V2', async (p) => {
  await openEdit(p, QA);
  await pickStep(p, 3);
  await slaSet(p, { on: true, days: '5', warn: '2' });
  const v1 = await saveDraft(p, `${MARK} QT130 bật`);
  await openSlaTab(p);
  await p.click('#f-sla', { force: true });
  const v2 = await saveDraft(p, `${MARK} QT130 bỏ`);
  const d = (await api('GET', `${API}/draft?code=${QA}`)).j;
  const st = d.steps.find((s) => s.code === 'B3');
  await openEdit(p, QA);
  await pickStep(p, 3);
  await openSlaTab(p);
  await p.click('#f-sla', { force: true });
  const v = await slaRead(p);
  const f = await shot(p, 'QT130__tich-lai');
  const cleared = st?.allowsSla === false && (st?.slaDaysLimit == null || st?.slaDaysLimit === 0) && (st?.slaWarningBeforeDays == null || st?.slaWarningBeforeDays === 0);
  // D-12 mục 7: bỏ tích xoá cả hai số — chấm theo server sau bỏ tích
  const ok = v1.ok && v2.ok && cleared;
  return {
    status: ok ? 'PASS' : 'FAIL',
    note: `Bật ${v1.status}; bỏ ${v2.status}; server allowsSla=${st?.allowsSla} days=${st?.slaDaysLimit} warn=${st?.slaWarningBeforeDays}; tích lại UI days/warn=${v.days}/${v.warn}`,
    evidence: [f],
  };
});

await runCase('QT137', 'V2', async (p) => {
  await openEdit(p, QA);
  await pickStep(p, 4);
  const orig = await p.$eval('#f-name', (e) => e.value);
  await p.fill('#f-name', `${MARK} chưa lưu`);
  const d0 = p.__dialogs.length;
  await p.locator('a[href*="/admin/Petitions"]').first().click();
  await p.waitForTimeout(2500);
  const left = !/WorkflowConfig/.test(p.url());
  const pop = await popupText(p);
  const dlg = p.__dialogs.slice(d0);
  const f1 = await shot(p, 'QT137__roi-man');
  await openEdit(p, QA);
  await pickStep(p, 4);
  const now = await p.$eval('#f-name', (e) => e.value);
  const f2 = await shot(p, 'QT137__quay-lai');
  const warned = dlg.length > 0 || /chưa lưu|thay đổi|rời|leave|unsaved/i.test(pop);
  // D-12.17: phải cảnh báo. Nếu vẫn rời không cảnh báo → FAIL (đã biết L-57 #8246)
  const ok = warned && (!left || now === orig);
  return {
    status: ok ? 'PASS' : 'FAIL',
    note: `Đổi tên → rời menu HS: left=${left} dlg=${dlg.join('|') || 'không'} pop=«${pop || 'không'}». Quay lại tên «${now}» (giữ cũ=${now === orig}). known=L-57#8246 nếu FAIL không cảnh báo`,
    evidence: [f1, f2],
    knownBug: ok ? null : 'L-57 #8246',
  };
});

// ===== V3 =====
await runCase('QT144', 'V3', async (p) => {
  // đã publish lần đầu ở seed; sửa + lưu nháp + xuất bản UI
  await openEdit(p, QA);
  await pickStep(p, 4);
  await p.fill('#f-name', `${NAMES[3]} sửa`);
  await p.dispatchEvent('#f-name', 'change');
  const v = await saveDraft(p, `${MARK} QT144 trước XB`);
  if (!v.ok) return { status: 'BLOCKED', note: `Lưu nháp trước XB fail ${v.status} ${v.msg}`, evidence: [await shot(p, 'QT144__loi-luu')] };
  const m0 = await meta(p);
  await p.click('#btn-publish');
  await p.waitForSelector('#modal-publish.show', { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(800);
  await p.fill('#publish-note', `${MARK} QT144 ${RUN}`).catch(() => {});
  const fModal = await shot(p, 'QT144__hop-xac-nhan');
  const n0 = p.__net.length;
  await p.click('#btn-publish-confirm');
  await p.waitForTimeout(5000);
  const pubReq = p.__net.slice(n0).filter((x) => /process-definition\/publish/.test(x.url));
  const row = await listLabel(p, QA);
  const fDs = await shot(p, 'QT144__danh-sach');
  await openEdit(p, QA);
  const m1 = await meta(p);
  await pickStep(p, 4);
  const ten4 = await p.$eval('#f-name', (e) => e.value);
  const fSua = await shot(p, 'QT144__man-sua');
  const i2 = (await api('GET', API)).j.items.find((x) => x.code === QA);
  const conNhap = i2?.draftStatus === 'DRAFT' || (/Nháp/i.test(m1.draft) && !/không|—|^$/i.test(m1.draft));
  const ok = pubReq.some((x) => x.status === 200) && !conNhap;
  return {
    status: ok ? 'PASS' : 'FAIL',
    note: `Lưu ${v.status}; XB req ${pubReq.map((x) => x.status).join(',')}; meta trước XB ${m0.pub}/${m0.draft}; sau XB ${m1.pub}/${m1.draft}; API draftStatus=${i2?.draftStatus}; còn nháp=${conNhap}; B4 «${ten4}»; row draft/pub ${row?.draft}/${row?.pub}. known=L-60#8250 nếu còn nháp`,
    evidence: [fModal, fDs, fSua],
    knownBug: ok ? null : conNhap ? 'L-60 #8250' : null,
  };
});

report.cleanup = await cleanupQa();
report.t1 = new Date().toISOString();
const fails = report.cases.filter((c) => c.status === 'FAIL');
const blocked = report.cases.filter((c) => c.status === 'BLOCKED');
const knownOnly = fails.length > 0 && fails.every((c) => c.knownBug);
const newFails = fails.filter((c) => !c.knownBug);
if (blocked.length) report.verdict = 'BLOCKED';
else if (newFails.length) report.verdict = 'REGRESSION_FAIL';
else if (knownOnly) report.verdict = 'CLEAN_KNOWN_PREEXISTING';
else report.verdict = 'CLEAN';

const mdOut = [
  `# Regression #8247 — ${report.verdict}`,
  '',
  `**Scope QA:** tất cả V1+V2+V3`,
  `**Môi trường:** \`${BASE}\` · sha \`${sha}\` · \`admin_A\` · ${report.t0}`,
  `**OUT:** \`${rel(OUT)}\``,
  '',
  '| Vòng | Case | Status | Ghi chú |',
  '|---|---|---|---|',
  ...report.cases.map((c) => `| ${c.vong} | ${c.id} | **${c.status}** | ${cut(c.note, 120)}${c.knownBug ? ` · ${c.knownBug}` : ''} |`),
  '',
  `Cleanup: ${JSON.stringify(report.cleanup)}`,
  '',
  `## Verdict: **${report.verdict}**`,
  newFails.length
    ? `Fail mới (không gắn bug cũ): ${newFails.map((c) => c.id).join(', ')} — cần analyze-failure.`
    : knownOnly
      ? 'Chỉ fail bug đã biết (L-57/L-60) — không coi là hỏng do fix #8247.'
      : 'Regression sạch.',
].join('\n');

fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), mdOut);
fs.writeFileSync(path.join(OUT, 'console.log'), logLines.join('\n'));
log(`Verdict: ${report.verdict}`);
log(`OUT: ${OUT}`);
await browser.close();
process.exit(report.verdict === 'CLEAN' || report.verdict === 'CLEAN_KNOWN_PREEXISTING' ? 0 : 1);
