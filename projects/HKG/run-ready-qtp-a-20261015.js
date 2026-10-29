require('./readiness-safe-evidence');
﻿/**
 * Quản trị phiên — nửa đầu HKG_QTP_01…55 (trừ ID đã có kết quả đo mới nhất).
 * Không chạy [security] / XSS / IDOR / phát lại API. Không đụng QTP_56 trở đi.
 * Không bấm «Bắt đầu phiên». Không đổi vai trò. Dọn phiên QA-AUTOTEST của đúng RUN_ID.
 *
 *   node --use-system-ca projects/HKG/run-w4-qtp-a.js
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const L = require('./w3-lib');
const { Form, toastPoll, clickVisible } = require('./w4-form');
const { kiemVeSinh } = require('../../shared/measurement-integrity/ve-sinh');
const { xacNhanDungHe } = require('../../shared/measurement-integrity/dau-van-tay');

const EXPECT_URL = 'https://hopkhonggiay.ddns.net';
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const QTP_SRC = path.join(__dirname, 'testcases', 'imeeting', 'tc-data', 'qtp.js');
const NM = {
  ct: 'QA-AUTOTEST Chủ trì', tk: 'QA-AUTOTEST Thư ký', tv: 'QA-AUTOTEST Thành viên',
  ht: 'QA-AUTOTEST Hỗ trợ', nd: 'QA-AUTOTEST Người duyệt TL', ql: 'QA-AUTOTEST Quản lý lịch',
};
const STT = { APPROVED: 'Đã duyệt', REJECTED: 'Bị từ chối', WAIT_APPROVE: 'Chờ duyệt' };
const MEASURED = new Set(['PASS', 'FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED']);
const SEC_RE = /\[security\]|\bXSS\b|\bIDOR\b|phát lại API|Copy as cURL|lane `security`/i;

function selftest() {
  const script = path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js');
  const out = execSync(`node "${script}"`, { encoding: 'utf8' });
  const m = out.match(/(\d+) đạt,\s*(\d+) hỏng/);
  const dat = m ? +m[1] : 0;
  const hong = m ? +m[2] : 1;
  if (hong || !dat) {
    console.error('CỔNG DỤNG CỤ ĐO KHÔNG ĐẠT — dừng, không chạy batch.\n' + out);
    process.exit(2);
  }
  console.log('self-test: ĐẠT — ' + dat + '/' + dat);
  return dat + '/' + dat;
}

function priorMeasured() {
  const root = path.join(__dirname, 'results');
  const latest = {};
  const stampOf = (p) => (p.match(/(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2})/) || [])[1] || '';
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.name.endsWith('.json')) {
        let j; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch { continue; }
        if (require('./valid-execution-source').invalidBatch(j, p)) continue;
        const arr = Array.isArray(j) ? j : (j.results || []);
        const st = stampOf(p) || fs.statSync(p).mtime.toISOString();
        for (const r of arr) {
          if (!r || !MEASURED.has(r.status)) continue;
          const mm = String(r.id || '').match(/^HKG_QTP_(\d+)$/);
          if (!mm || +mm[1] < 1 || +mm[1] > 55) continue;
          if (!latest[r.id] || st >= latest[r.id].st) latest[r.id] = { st, status: r.status, file: path.relative(root, p) };
        }
      }
    }
  };
  if (fs.existsSync(root)) walk(root);
  return latest;
}

const SELF = selftest();
xacNhanDungHe(L.BASE, EXPECT_URL);
const PRIOR = priorMeasured();
const CASES = require('./testcases/imeeting/tc-data/qtp.js').filter((c) => {
  const n = +(String(c.id).match(/HKG_QTP_(\d+)/) || [])[1];
  return n >= 1 && n <= 55;
});
const SEC_IDS = CASES.filter((c) => SEC_RE.test([c.caseName, c.prerequisites, c.steps, c.group].join('\n'))).map((c) => c.id);

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-qtp-a-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const results = [];
const created = [];
const CLEAN = [];
const lessons = [];
const questions = [];
const san = (s) => String(s == null ? '' : s).replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const FP = {
  url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(),
  accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl'],
  selftest: 'ĐẠT — ' + SELF, lane: 'ui', security: 'KHÔNG chạy (không gọi tên lane security)',
  commit: null, bundle: null, skipped: PRIOR, scope: 'HKG_QTP_01…55',
  checklistSha: crypto.createHash('sha256').update(fs.readFileSync(QTP_SRC)).digest('hex').slice(0, 16),
};
try { FP.commit = execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8' }).trim(); } catch { FP.commit = '?'; }

const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN, lessons, questions }, null, 2), 'utf8');
function rec(id, status, o = {}) {
  let st = status;
  const ev = (o.evidence || []).filter(Boolean);
  if ((st === 'PASS' || st === 'FAIL') && !ev.length) {
    st = 'BLOCKED';
    o.blockedCause = o.blockedCause || 'TOOL';
    o.summary = 'Thiếu ảnh bằng chứng ở bước assert — không ghi ' + status + '. ' + (o.summary || '');
  }
  const r = { id, status: st, ...o, evidence: ev, summary: san(o.summary), actual: san(o.actual), time: new Date().toISOString() };
  results.push(r);
  console.log(`[${st}] ${id} — ${(r.summary || '').slice(0, 180)}`);
  save();
  return r;
}
async function shot(page, id, name) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => null);
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const fx = (rel, name) => ({
  name,
  mimeType: name.endsWith('.docx') ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
  buffer: fs.readFileSync(path.join(FIX, rel)),
});
const fname = (tag, leaf) => `QA-AUTOTEST ${tag} ${L.RUN_ID} ${leaf}`;
const tomorrowBits = () => {
  const vn = new Date(Date.now() + 7 * 3600e3);
  const d = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1));
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return { slash: `${dd}/${mm}/${d.getUTCFullYear()}`, dash: `${dd}-${mm}-${d.getUTCFullYear()}` };
};
const counters = (t) => (String(t).match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt|Tham gia|Vắng mặt|Chưa phản hồi):\s*\d+(?:\/\d+)?/g) || []).join(' · ');
const num = (t, k) => { const m = String(t).match(new RegExp(k + ':\\s*(\\d+)')); return m ? +m[1] : null; };
const floorOk = (t, net) => {
  const blob = String(t || '');
  const five = (net || []).some((n) => n.s >= 500);
  const stack = /stack trace|at .+\.cs:|Exception in|System\./i.test(blob);
  const blank = blob.trim().length < 40;
  return { ok: !five && !stack && !blank, five, stack, blank };
};

let browser, ADM, IDS = {}, TPL, state = { l01: null, search: null };
const pool = {};

async function refreshAdmin() {
  if (ADM && Date.now() - ADM.t < 4 * 60e3) return;
  const old = ADM;
  ADM = await L.login(browser, 'admin_A');
  ADM.t = Date.now();
  if (old && old !== ADM) await old.ctx.close().catch(() => null);
}
async function S(alias) {
  if (pool[alias] && Date.now() - pool[alias].t < 4 * 60e3) return pool[alias];
  if (pool[alias]) await pool[alias].ctx.close().catch(() => null);
  pool[alias] = await L.login(browser, alias);
  pool[alias].t = Date.now();
  return pool[alias];
}
async function seedPub(tag, extra = {}) {
  await refreshAdmin();
  for (let k = 1; ; k++) {
    try {
      const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, contents: extra.contents || 1 });
      created.push({ id: m.id, title: m.title });
      return m;
    } catch (e) {
      if (k >= 3 || !/409/.test(String(e.message))) throw e;
      await L.sleep(4000 * k);
    }
  }
}
async function seedRaw(tag, pathApi) {
  await refreshAdmin();
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0));
  const to = new Date(f.getTime() + 2 * 3600e3);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const att = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] }));
  const body = {
    MeetingInformation: {
      Title: title, TypeId: TPL.typeId, From: L.isoNoZ(f), To: L.isoNoZ(to), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: [{ MeetingContentInformation: { Title: `QA-AUTOTEST ND1 ${tag}`, From: L.isoNoZ(f), To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: 0 }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
  const c = await ADM.api('POST', pathApi, body);
  const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`);
  const v = found.json && found.json.value && found.json.value[0];
  const id = v && (v.Id || v.id);
  if (!id) throw new Error(`DATA: không dựng được phiên ${title}: ${c.status} ${JSON.stringify(c.json || c.text).slice(0, 180)}`);
  created.push({ id, title });
  return { id, title, status: v.Status ?? v.status, http: c.status };
}
const filesOf = async (id) => {
  await refreshAdmin();
  const c = (await ADM.api('GET', '/api/meeting-config/' + id)).json || {};
  return (c.documentTopics || []).flatMap((t) => (t.files || []).map((f) => ({
    topic: t.name, name: f.displayName, status: f.status, note: f.approvalNote || '', author: f.authorName, auto: t.autoApprove, id: f.id,
  })));
};
const meetStatus = async (id) => {
  const r = await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${id}&$select=Id,Status`);
  const v = r.json && r.json.value && r.json.value[0];
  return v ? (v.Status ?? v.status) : null;
};

async function withDocs(tag, opts) {
  const m = await seedPub(tag, { contents: opts.contents || 1 });
  const D = Form(ADM.page, m);
  D.adm = ADM; D.out = OUT;
  await D.open();
  if (opts.general) {
    const g = await D.pick(D.generalSel(), opts.general);
    if (!g.ok) throw new Error('DATA: không chọn được người duyệt chung «' + opts.general + '»');
  }
  const i = await D.addTopic(opts.topic || fname(tag, 'CĐ1'));
  await D.setSw(i, 'tuDongDuyet', !!opts.auto);
  if (opts.approver) {
    const r = await D.pick(D.selectOf(i, 'duyetCD'), opts.approver);
    if (!r.ok) throw new Error('DATA: không chọn được người duyệt chủ đề «' + opts.approver + '» — lựa chọn: ' + (r.opts || []).slice(0, 4).join(' / '));
  }
  if (opts.preparer) {
    const r = await D.pick(D.selectOf(i, 'chuanBi'), opts.preparer);
    if (!r.ok) throw new Error('DATA: không chọn được người chuẩn bị «' + opts.preparer + '» — lựa chọn: ' + (r.opts || []).slice(0, 4).join(' / '));
  }
  for (const f of opts.files || []) await D.upload(f);
  const toast = await D.save();
  await D.closeConfirm().catch(() => null);
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  const files = await filesOf(m.id);
  if ((opts.files || []).length && !files.length) throw new Error('DATA: tài liệu không còn sau Lưu (toast «' + toast + '»)');
  if (toast && !/thành công/i.test(toast)) throw new Error('DATA: Lưu chủ đề không thành công: ' + toast);
  return { m, files, toast };
}

function watchNet(page) {
  const net = [];
  const on = (r) => {
    try {
      const u = r.url();
      if (/\/api\/|\/odata\//.test(u)) net.push({ s: r.status(), p: new URL(u).pathname.replace(/[0-9a-f-]{36}/gi, '<id>') });
    } catch { /* bỏ URL lạ */ }
  };
  page.on('response', on);
  return net;
}
async function scopeOf(page) {
  const m = page.locator('.ant-modal, [role=dialog]').filter({ hasText: /Tài liệu|Thành phần tham dự|Phiếu biểu quyết/ }).last();
  if (await m.count() && await m.isVisible().catch(() => false)) return m;
  return page.locator('body');
}
async function snap(page) {
  const sc = await scopeOf(page);
  const data = await sc.evaluate((root) => {
    const vis = (e) => e.getClientRects().length > 0;
    const tabs = [...root.querySelectorAll('.ant-tabs-tab')].filter(vis).map((e) => ({ t: e.innerText.replace(/\s+/g, ' ').trim(), on: e.classList.contains('ant-tabs-tab-active') }));
    const rows = [...root.querySelectorAll('.ant-table-tbody tr')].filter((tr) => {
      if (!vis(tr)) return false;
      if (tr.classList.contains('ant-table-measure-row') || tr.classList.contains('ant-table-placeholder') || tr.getAttribute('aria-hidden') === 'true') return false;
      const t = (tr.innerText || '').replace(/\s+/g, ' ').trim();
      if (!t) return false;
      if (/Chưa có tài liệu|Không có dữ liệu|Không có giá trị hợp lệ/.test(t) && !/QA-AUTOTEST|\.pdf|\.docx/.test(t)) return false;
      if (/^Tiêu đề\b/.test(t) && /Trạng thái/.test(t) && !/QA-AUTOTEST|\.pdf/.test(t)) return false;
      return true;
    }).map((tr) => tr.innerText.replace(/\s+/g, ' ').trim().slice(0, 200));
    const buttons = [...new Set([...root.querySelectorAll('button')].filter(vis).map((b) => (b.innerText || b.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 60))];
    const inputs = [...root.querySelectorAll('input')].filter(vis).map((i) => i.getAttribute('placeholder') || i.getAttribute('aria-label') || '').filter(Boolean);
    const tree = [...root.querySelectorAll('.ant-tree-title')].filter(vis).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const pag = !!root.querySelector('.ant-pagination');
    return { tabs, rows: rows.slice(0, 40), buttons, inputs, tree: tree.slice(0, 30), pag, text: (root.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1800) };
  }).catch(() => ({ tabs: [], rows: [], buttons: [], inputs: [], tree: [], pag: false, text: '' }));
  return data;
}
async function openPanel(alias, meetingId, id, name) {
  const s = alias === 'admin_A' ? ADM : await S(alias);
  const net = watchNet(s.page);
  await s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await s.page.waitForTimeout(4500);
  const ui = await snap(s.page);
  const ev = await shot(s.page, id, name);
  return { s, ui, ev, net, url: s.page.url() };
}
async function listRow(alias, title, id, name) {
  const s = alias === 'admin_A' ? ADM : await S(alias);
  await s.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await s.page.waitForTimeout(2500);
  const inp = s.page.locator('input[type=search], input[placeholder*="Tìm"]').first();
  if (await inp.count()) { await inp.fill(title).catch(() => null); await inp.press('Enter').catch(() => null); await s.page.waitForTimeout(2000); }
  const row = s.page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first();
  const n = await row.count();
  const btns = n ? await row.locator('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') || (b.innerText || '').trim()).filter(Boolean)) : [];
  const ev = await shot(s.page, id, name);
  return { s, n, btns, ev, url: s.page.url(), unauth: /unauthorized/.test(s.page.url()) };
}
async function clickQuanTri(rowPage, title) {
  const row = rowPage.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title }).first();
  const b = row.locator('button[aria-label="Quản trị"]').first();
  if (!(await b.count())) return false;
  await b.click().catch(() => null);
  await rowPage.waitForTimeout(3500);
  return true;
}
async function tick(page, part) {
  const sc = await scopeOf(page);
  const row = sc.locator('tr').filter({ hasText: part }).first();
  if (!(await row.count())) return false;
  const box = row.locator('input[type=checkbox]').first();
  if (await box.count()) { await box.check({ force: true }).catch(() => null); }
  else await row.locator('.ant-checkbox').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(400);
  return true;
}
async function toolBtn(page, label) {
  const re = new RegExp('^\\s*' + label + '\\s*$');
  const b = page.locator('button').filter({ hasText: re });
  for (let i = (await b.count()) - 1; i >= 0; i--) {
    const e = b.nth(i);
    const t = ((await e.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    if (/Bắt đầu phiên/.test(t)) continue;
    if (await e.isVisible().catch(() => false) && await e.isEnabled().catch(() => false)) { await e.click(); return true; }
  }
  return false;
}
const timeInfo = (text) => {
  const d = tomorrowBits();
  const hasDate = text.includes(d.slash) || text.includes(d.dash);
  const ok = /09:00/.test(text) && /11:00/.test(text);
  const shift = !ok && /16:00/.test(text);
  return { hasDate, ok, shift, want: d.slash + ' 09:00 - 11:00' };
};
const hasStartBtn = (ui) => (ui.buttons || []).some((b) => /Bắt đầu phiên/.test(b));
function headerOk(ui, title) {
  const tm = timeInfo(ui.text || '');
  const tabs = (ui.tabs || []).map((t) => t.t);
  const need = ['Tài liệu', 'Phiếu biểu quyết', 'Thành phần tham dự'];
  const miss = need.filter((n) => !tabs.some((t) => t.includes(n)));
  const active = (ui.tabs || []).find((t) => t.on);
  return { tm, miss, active: active && active.t, hasTitle: (ui.text || '').includes(title), badge: /Công bố/.test(ui.text || ''), start: hasStartBtn(ui) };
}

async function cleanupAll() {
  if (!ADM) return;
  await refreshAdmin();
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    let r = await L.cleanupMeeting(ADM, m.id, m.title);
    if (r.left > 0) {
      await L.sleep(4000);
      const r2 = await L.cleanupMeeting(ADM, m.id, m.title);
      r = { steps: [...r.steps, 'thử lại', ...r2.steps], left: r2.left };
    }
    CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
  const q = await ADM.api('GET', `/odata/Meetings?$select=Id,Title&$top=200&$orderby=CreationTime desc`);
  const rows = ((q.json && q.json.value) || []).filter((v) => {
    const t = v.Title || v.title || '';
    return t.includes(L.RUN_ID) && /QA-AUTOTEST QTP_(0[1-9]|[1-4]\d|5[0-5]) /.test(t + ' ');
  });
  for (const v of rows) {
    const id = v.Id || v.id;
    const title = v.Title || v.title;
    if (CLEAN.some((c) => c.id === id && c.verdict === 'sạch')) continue;
    const r = await L.cleanupMeeting(ADM, id, title);
    CLEAN.push({ id, title: title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED', sweeper: true });
  }
  const q2 = await ADM.api('GET', `/odata/Meetings?$select=Id,Title&$top=200&$orderby=CreationTime desc`);
  const left = ((q2.json && q2.json.value) || []).filter((v) => {
    const t = v.Title || v.title || '';
    return t.includes(L.RUN_ID) && /QA-AUTOTEST QTP_/.test(t);
  });
  FP.leftover = left.map((v) => ({ id: v.Id || v.id, title: (v.Title || v.title || '').replace(new RegExp(L.RUN_ID), '<RUN_ID>') }));
  save();
}

const done = () => new Set(results.map((r) => r.id));
const ONLY=(process.argv[2]||'').split(',').filter(Boolean);
const skipMeasured = id=>ONLY.length?!ONLY.includes(id):!!PRIOR[id];
async function guard(id, fn) {
  if (skipMeasured(id) || done().has(id)) return;const n=results.filter(r=>r.status!=='NOT-RUN').length;if(n>=10){const counts={};for(const r of results)if(r.blockedCause)counts[r.blockedCause]=(counts[r.blockedCause]||0)+1;const top=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];if(top&&top[1]/n>0.3){rec(id,'NOT-RUN',{summary:'Ngắt mạch '+top[0]+'; chờ xử lý sau'});return;}}
  if (SEC_IDS.includes(id)) {
    rec(id, 'NOT-RUN', { summary: 'Case [security] / XSS / IDOR / phát lại API — lane security không được gọi tên trong lượt này.' });
    return;
  }
  for (let attempt = 1; attempt <= 1; attempt++) {
    try { await fn(); return; } catch (e) {
      const msg = String(e.message || e).split('\n')[0];
      const crashed = /Target crashed|has been closed|Browser closed|Target page, context or browser/.test(msg);
      if (crashed) {
        rec(id, 'BLOCKED', { blockedCause: 'ENV', summary: 'Trình duyệt bị sập, dừng batch: ' + msg });
        throw e;
      }
      const env = /ERR_CONNECTION|ERR_NAME|ERR_TIMED|ECONNRESET|ETIMEDOUT|ENOTFOUND|net::/.test(msg);
      if (env) { rec(id, 'BLOCKED', { blockedCause: 'ENV', summary: 'Sự cố môi trường: ' + msg }); return; }
      if (/^DATA/.test(msg) || attempt === 1) {
        const ev = await shot(ADM.page, id, 'loi').catch(() => null);
        rec(id, 'BLOCKED', { blockedCause: /^DATA/.test(msg) ? 'DATA' : (/^FEATURE/.test(msg) ? 'FEATURE' : 'TOOL'), summary: msg, evidence: ev ? [ev] : [] });
        return;
      }
      console.log(`  ↻ ${id}: «${msg.slice(0, 90)}» — thử lại 1 lần`);
      await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
    }
  }
}

function blockedRatio() {
  const b = results.filter((r) => r.status === 'BLOCKED');
  if (results.length < 10 || !b.length) return null;
  const by = {};
  for (const r of b) by[r.blockedCause || '?'] = (by[r.blockedCause || '?'] || 0) + 1;
  const top = Object.entries(by).sort((a, c) => c[1] - a[1])[0];
  if (top && top[1] / results.length > 0.3) return top;
  return null;
}

async function main() {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(L.BASE + '/auth/login', { signal: AbortSignal.timeout(25000) });
      FP.httpLogin = r.status;
      if (r.status < 500) break;
    } catch (e) { FP.httpLogin = String(e.message || e).slice(0, 80); }
    await L.sleep(4000);
  }
  if (!(FP.httpLogin < 500)) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# Cổng môi trường không đạt\n\n- URL: ${L.BASE}\n- HTTP login: ${FP.httpLogin}\n- Self-test: ${FP.selftest}\n`);
    console.error('CỔNG MÔI TRƯỜNG KHÔNG ĐẠT');
    process.exit(2);
  }
  browser = await L.chromium.launch({ headless: true });
  await refreshAdmin();
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  const tCan = Date.now();
  await ADM.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await ADM.page.waitForTimeout(3000);
  const canTxt = san(await L.bodyText(ADM.page));
  const canRows = await ADM.page.locator('.ant-table-tbody tr.ant-table-row').count();
  FP.canary = { ms: Date.now() - tCan, rows: canRows, ok: canRows > 0 || /Phiên họp/.test(canTxt) };
  await shot(ADM.page, 'CANARY', 'danh-sach-phien');
  if (!FP.canary.ok) {
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# Cổng môi trường không đạt\n\nCanary mở /admin/meetings không thấy danh sách phiên.\n- URL: ${L.BASE}\n- Thời gian: ${FP.canary.ms} ms\n- Dòng lưới: ${canRows}\n`);
    console.error('CANARY KHÔNG ĐẠT');
    await browser.close();
    process.exit(2);
  }
  console.log('canary: ĐẠT —', FP.canary.ms, 'ms, dòng', canRows);
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl']) {
    const r = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
    IDS[a] = r.json && r.json.id;
    if (!IDS[a]) throw new Error('ACCOUNT: không lấy được id alias ' + a);
  }
  TPL = await L.findTemplate(ADM);

  for (const id of SEC_IDS) if (!skipMeasured(id)) rec(id, 'NOT-RUN', { summary: 'Case [security] / XSS / IDOR / phát lại API — không chạy.' });

  // ── 05, 27, 53: không đủ điều kiện, không bịa tài khoản / bộ gõ ──
  await guard('HKG_QTP_05', async () => {
    rec('HKG_QTP_05', 'BLOCKED', { blockedCause: 'ACCOUNT', summary: 'Không có tài khoản Khách mời trong account.md. Không tự tạo tài khoản và không bịa khách (K-01).' });
    questions.push({ id: 'HKG_QTP_05', q: 'Cần một tài khoản Khách mời được mời vào phiên QA để chạy HKG_QTP_05.', who: 'QA' });
  });
  await guard('HKG_QTP_27', async () => {
    rec('HKG_QTP_27', 'BLOCKED', { blockedCause: 'ACCOUNT', summary: 'Spec có số 10 (hiện tối đa 10, cuộn tới người thứ 11). Kho chỉ có vài alias QA, không đủ 11 người chuẩn bị khác nhau. Không tạo user mới.' });
  });
  await guard('HKG_QTP_53', async () => {
    rec('HKG_QTP_53', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Case yêu cầu gõ Telex bằng Unikey/EVKey. Trình duyệt headless không gắn bộ gõ Telex — không gõ sẵn chữ «Thiếu chữ ký» để thay cho bước gõ.' });
  });

  // ── 01, 02, 13, 04 ──
  await guard('HKG_QTP_01', async () => {
    const m = await seedPub('QTP_01');
    const list = await listRow('chu_tri', m.title, 'HKG_QTP_01', 'danh-sach');
    const clicked = list.n ? await clickQuanTri(list.s.page, m.title) : false;
    if (!clicked) await list.s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await list.s.page.waitForTimeout(3500);
    const ui = await snap(list.s.page);
    const ev = await shot(list.s.page, 'HKG_QTP_01', 'panel');
    const h = headerOk(ui, m.title);
    const urlOk = /administrationMeetingId=/.test(list.s.page.url()) && !/unauthorized/.test(list.s.page.url());
    const tabNote = h.active && !/Tài liệu/.test(h.active) ? ` Spec mismatch: tab đang chọn «${h.active}», không phải Tài liệu (không Failed theo case).` : '';
    const dateNote = h.tm.hasDate ? '' : ' Không thấy ngày mai dạng dd/mm/yyyy trên header.';
    let status = 'PASS';
    let why = '';
    if (!urlOk || h.miss.length || !h.hasTitle || !h.badge) { status = 'FAIL'; why = 'panel/tab/header lệch'; }
    if (h.tm.shift) { status = 'FAIL'; why = 'giờ lệch 7 tiếng (cùng kiểu HKG_TSP_77), không log bug riêng'; }
    if (!h.tm.ok && !h.tm.shift) { status = 'FAIL'; why = 'không thấy giờ 09:00 - 11:00'; }
    rec('HKG_QTP_01', status, {
      summary: `chu_tri: dòng danh sách=${list.n}, nút [${list.btns.join(', ')}], bấm Quản trị=${clicked}. URL có administrationMeetingId=${urlOk}. Tab [${(ui.tabs || []).map((t) => t.t + (t.on ? '*' : '')).join(' | ')}]. Thiếu tab [${h.miss.join(', ')}]. Tiêu đề thấy=${h.hasTitle}, badge Công bố=${h.badge}, ngày=${h.tm.hasDate}, giờ 09:00-11:00=${h.tm.ok}, lệch 7h=${h.tm.shift}. Nút Bắt đầu phiên thấy=${h.start} (không bấm).${tabNote}${dateNote}`,
      actual: (ui.text || '').slice(0, 400), evidence: [list.ev, ev],
      label: status === 'FAIL' ? 'Potential Failure — không tạo bug ticket (H-02)' : undefined,
    });
    if (h.start) lessons.push('Panel Quản trị có nút «Bắt đầu phiên họp» trên header — case QTP_12 kỳ vọng thấy nút này; runner không bấm.');
  });

  await guard('HKG_QTP_02', async () => {
    const m = await seedPub('QTP_02');
    const list = await listRow('thu_ky', m.title, 'HKG_QTP_02', 'danh-sach');
    const clicked = list.n ? await clickQuanTri(list.s.page, m.title) : false;
    if (!/administrationMeetingId=/.test(list.s.page.url())) await list.s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await list.s.page.waitForTimeout(3000);
    const ui = await snap(list.s.page);
    const ev = await shot(list.s.page, 'HKG_QTP_02', 'panel');
    const h = headerOk(ui, m.title);
    const hasBtn = list.btns.some((b) => /Quản trị/.test(b)) || clicked;
    const urlOk = /administrationMeetingId=/.test(list.s.page.url()) && !/unauthorized/.test(list.s.page.url());
    const ok = hasBtn && urlOk && !h.miss.length;
    rec('HKG_QTP_02', ok ? 'PASS' : 'FAIL', {
      summary: `thu_ky: thấy dòng=${list.n}, nút dòng [${list.btns.join(', ')}], có Quản trị=${hasBtn}, URL panel=${urlOk}, thiếu tab [${h.miss.join(', ') || 'không'}].`,
      actual: (ui.text || '').slice(0, 300), evidence: [list.ev, ev],
      label: ok ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
    });
  });

  await guard('HKG_QTP_13', async () => {
    const m = await seedPub('QTP_13');
    const o = await openPanel('chu_tri', m.id, 'HKG_QTP_13', 'panel-trong');
    const fl = floorOk(o.ui.text, o.net);
    const tong = num(o.ui.text, 'Tổng');
    const d = num(o.ui.text, 'Đã duyệt');
    const tc = num(o.ui.text, 'Từ chối');
    const ch = num(o.ui.text, 'Chờ duyệt');
    const ghost = (o.ui.rows || []).some((r) => /checkbox|Duyệt|Xóa/.test(r));
    const ok = fl.ok && tong === 0 && d === 0 && tc === 0 && ch === 0 && (o.ui.rows || []).length === 0;
    rec('HKG_QTP_13', ok ? 'PASS' : 'FAIL', {
      summary: `Bộ đếm [${counters(o.ui.text) || 'không đọc được'}]; dòng lưới=${(o.ui.rows || []).length}; dòng có nút=${ghost}; 5xx=${fl.five}; trang trắng=${fl.blank}.`,
      actual: (o.ui.text || '').slice(0, 300), evidence: [o.ev],
      label: ok ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
    });
  });

  await guard('HKG_QTP_04', async () => {
    let pack = null;
    try { pack = await withDocs('QTP_04', { files: [fx('valid/valid_pdf_1KB.pdf', fname('QTP_04', 'TL1.pdf'))], auto: false, preparer: NM.tv }); }
    catch (e) {
      if (!/^DATA/.test(e.message)) throw e;
      pack = { m: await seedPub('QTP_04b'), files: [] };
    }
    const mid = pack.m.id;
    const adm = await openPanel('admin_A', mid, 'HKG_QTP_04', 'doi-chung-admin');
    const list = await listRow('ho_tro', pack.m.title, 'HKG_QTP_04', 'danh-sach-ho-tro');
    const net = watchNet(list.s.page);
    await list.s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${mid}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await list.s.page.waitForTimeout(4000);
    const ui = await snap(list.s.page);
    const ev = await shot(list.s.page, 'HKG_QTP_04', 'mo-url');
    const leak = (ui.text || '').includes('TL1.pdf') || /Thành phần tham dự/.test(ui.text || '') && (ui.rows || []).length > 0 && (ui.tabs || []).length >= 3;
    const blocked = /unauthorized/.test(list.s.page.url()) || !((ui.tabs || []).length >= 3 && (ui.text || '').includes('TL1.pdf'));
    const hasBtn = list.btns.some((b) => /Quản trị/.test(b));
    const admOk = (adm.ui.tabs || []).length >= 1 || /administrationMeetingId/.test(adm.url);
    const ok = admOk && !hasBtn && !leak && blocked;
    rec('HKG_QTP_04', admOk ? (ok ? 'PASS' : 'FAIL') : 'BLOCKED', {
      blockedCause: admOk ? undefined : 'DATA',
      summary: `Đối chứng admin mở panel=${admOk} (file sau Lưu=${pack.files.length}). ho_tro: nút Quản trị=${hasBtn}, URL ${new URL(list.s.page.url()).pathname}, thấy TL1=${(ui.text || '').includes('TL1.pdf')}, tab=${(ui.tabs || []).map((t) => t.t).join('|') || 'không'}. Không bấm Bắt đầu phiên.`,
      actual: `API file: ${JSON.stringify(pack.files).slice(0, 200)} · HTTP [${[...new Set(net.map((n) => n.s))].join(',')}]`,
      evidence: [adm.ev, list.ev, ev],
      label: ok || !admOk ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
    });
  });

  // ── 09, 10 ──
  await guard('HKG_QTP_09', async () => {
    const nhap = await seedRaw('QTP_09_NHAP', '/api/meeting-config');
    const cho = await seedRaw('QTP_09_CHO', '/api/meeting-config/create-and-request-publish');
    const bits = [];
    const evs = [];
    for (const [lab, mm] of [['nhap', nhap], ['cho', cho]]) {
      const list = await listRow('chu_tri', mm.title, 'HKG_QTP_09', lab + '-danh-sach');
      evs.push(list.ev);
      const o = await openPanel('chu_tri', mm.id, 'HKG_QTP_09', lab + '-panel');
      evs.push(o.ev);
      const st = await meetStatus(mm.id);
      const fl = floorOk(o.ui.text, o.net);
      bits.push(`${lab}: Status API=${st}, nút dòng [${list.btns.join(', ')}], tab [${(o.ui.tabs || []).map((t) => t.t).join('|') || 'không'}], nút [${(o.ui.buttons || []).filter((b) => /Duyệt|Từ chối|Bắt đầu/.test(b)).join(', ')}], 5xx=${fl.five}, trắng=${fl.blank}`);
      if (!fl.ok) bits.push(lab + ' CHẠM SÀN');
    }
    const bad = bits.some((b) => /CHẠM SÀN/.test(b));
    rec('HKG_QTP_09', bad ? 'FAIL' : 'RECORDED', {
      summary: 'Q-HKG-147 chưa chấm Pass/Fail phần panel Bản nháp / Chờ duyệt. Quan sát: ' + bits.join(' || ') + '. Không bấm Bắt đầu phiên, không đổi trạng thái.',
      evidence: evs,
      label: bad ? 'Potential Failure — sàn 5xx/trang trắng. Không tạo bug ticket (H-02)' : undefined,
    });
    questions.push({ id: 'HKG_QTP_09', q: 'Q-HKG-147: panel Quản trị ở Bản nháp và Chờ duyệt được mở và thao tác đến đâu?', who: 'BA' });
  });

  await guard('HKG_QTP_10', async () => {
    let target;
    let fileNote = 'chưa gắn file';
    try {
      const w = await withDocs('QTP_10_HUY', { files: [fx('valid/valid_pdf_1KB.pdf', fname('QTP_10_HUY', 'TL1.pdf'))], auto: false });
      target = w.m;
      fileNote = 'file=' + w.files.length;
    } catch (e) {
      if (!/^DATA/.test(e.message)) throw e;
      fileNote = e.message.split('\n')[0];
      target = created.filter((c) => /QTP_10_HUY/.test(c.title)).pop() || await seedPub('QTP_10_HUYb');
    }
    const canc = await ADM.api('PUT', `/api/meeting-config/${target.id}/cancel-request-publish`, {});
    await L.sleep(1500);
    const st = await meetStatus(target.id);
    const o = await openPanel('chu_tri', target.id, 'HKG_QTP_10', 'da-huy');
    const fl = floorOk(o.ui.text, o.net);
    rec('HKG_QTP_10', fl.ok ? 'RECORDED' : 'FAIL', {
      summary: `Vế Đã hủy: HTTP hủy ${canc.status}, Status sau=${st} (6 là Đã hủy theo mã wave 2), ${fileNote}. Panel: tab [${(o.ui.tabs || []).map((t) => t.t).join('|')}], nút [${(o.ui.buttons || []).filter((b) => /Duyệt|Từ chối|Bắt đầu/.test(b)).join(', ') || 'không thấy Duyệt/Từ chối/Bắt đầu'}], bộ đếm [${counters(o.ui.text)}]. Vế Hoàn thành không dựng: không bấm «Bắt đầu phiên» nên không có phiên Hoàn thành. Q-HKG-147 chưa chấm thao tác trên phiên đã hủy.`,
      actual: (o.ui.text || '').slice(0, 350), evidence: [o.ev],
      label: fl.ok ? undefined : 'Potential Failure — sàn. Không tạo bug ticket (H-02)',
    });
    questions.push({ id: 'HKG_QTP_10', q: 'Q-HKG-147: phiên Đã hủy / Hoàn thành còn Duyệt tài liệu và đổi trạng thái thành phần không? Vế Hoàn thành cần được phép bấm Bắt đầu phiên.', who: 'BA' });
  });

  const trip = blockedRatio();
  if (trip) console.log('Ngắt mạch theo dõi:', trip[0], trip[1]);

  // ── dựng tài liệu dùng chung + canary duyệt (không ghi đè QTP_32/44) ──
  const UI_DEPS = ['HKG_QTP_15', 'HKG_QTP_16', 'HKG_QTP_18', 'HKG_QTP_19', 'HKG_QTP_20', 'HKG_QTP_21', 'HKG_QTP_22', 'HKG_QTP_23', 'HKG_QTP_24', 'HKG_QTP_25', 'HKG_QTP_28', 'HKG_QTP_30', 'HKG_QTP_31', 'HKG_QTP_47'];
  const needUI = UI_DEPS.some((id) => !skipMeasured(id));
  async function seedUiShared() {
    return withDocs('QTP_UI', {
      contents: 2, auto: false, preparer: NM.tv,
      files: ['TL1.pdf', 'TL2.pdf', 'TL3.pdf', 'Tài liệu một.pdf', 'TL5.pdf'].map((leaf) => fx('valid/valid_pdf_1KB.pdf', fname('QTP_UI', leaf))),
    });
  }
  let UI = null;
  await guard('HKG_QTP_12', async () => {
    UI = await seedUiShared();
    const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_12', 'tab-tai-lieu');
    state.search = (o.ui.inputs || []).some((p) => /tìm|tiêu đề|search/i.test(p));
    if (!state.search) lessons.push('Tab Tài liệu panel Quản trị không thấy ô tìm theo tiêu đề (input placeholder). Các case tìm 18–24, 31 sẽ Blocked Spec mismatch nếu đúng vậy.');
    const h = headerOk(o.ui, UI.m.title);
    const cols = /Tiêu đề/.test(o.ui.text) && /Trạng thái/.test(o.ui.text);
    const tools = /Duyệt/.test((o.ui.buttons || []).join(' ')) && /Từ chối/.test((o.ui.buttons || []).join(' '));
    const filter = /Lọc theo thành phần chuẩn bị|thành phần chuẩn bị/i.test(o.ui.text);
    const tree = (o.ui.tree || []).slice(0, 8).join(' > ');
    const ok = h.hasTitle && h.badge && h.tm.ok && !h.tm.shift && !h.miss.length && cols && tools;
    rec('HKG_QTP_12', ok ? 'PASS' : 'FAIL', {
      summary: `Header tiêu đề=${h.hasTitle}, Công bố=${h.badge}, giờ 09:00-11:00=${h.tm.ok}, lệch 7h=${h.tm.shift}, nút Bắt đầu phiên thấy=${h.start} (không bấm). Cột Tiêu đề/Trạng thái=${cols}. Nút Duyệt·Từ chối=${tools}. Lọc thành phần=${filter}. Ô tìm=${state.search} (không thấy → Spec mismatch phần ô tìm, không tính bug). Cây: ${tree || '(không đọc được nút cây)'}. File API=${UI.files.length}.`,
      actual: `đếm [${counters(o.ui.text)}] · input [${(o.ui.inputs || []).join(' | ')}]`,
      evidence: [o.ev],
      label: ok ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
    });
  });

  // QTP_12 đã PASS trên sổ → guard bỏ qua seed; vẫn phải dựng QTP_UI khi còn case phụ thuộc.
  if (!UI && needUI) {
    try {
      UI = await Promise.race([
        seedUiShared(),
        new Promise((_, rej) => setTimeout(() => rej(new Error('TOOL: seed QTP_UI quá 120s (form Lưu/nhóm D-78)')), 120000)),
      ]);
      const o = await openPanel('chu_tri', UI.m.id, 'QTP_UI_SEED', 'tab-tai-lieu');
      state.search = (o.ui.inputs || []).some((p) => /tìm|tiêu đề|search/i.test(p));
      if (!state.search) lessons.push('Seed QTP_UI (không chạy QTP_12): tab Tài liệu không thấy ô tìm.');
      console.log('seed QTP_UI (force):', UI.m && UI.m.id, 'ô tìm=', state.search);
    } catch (e) {
      console.log('seed QTP_UI (force) thất bại:', String(e.message || e).slice(0, 160));
      try {
        const m = await seedPub('QTP_UI_BARE');
        UI = { m, files: [], toast: 'bare' };
        const o = await openPanel('chu_tri', UI.m.id, 'QTP_UI_BARE', 'tab-tai-lieu');
        state.search = (o.ui.inputs || []).some((p) => /tìm|tiêu đề|search/i.test(p));
        console.log('seed QTP_UI bare:', m.id, 'ô tìm=', state.search);
        lessons.push('Seed đủ file thất bại — dùng phiên trần; case tìm file có thể FAIL/FEATURE. «' + String(e.message || e).slice(0, 80) + '»');
      } catch (e2) {
        console.log('seed QTP_UI bare thất bại:', String(e2.message || e2).slice(0, 120));
        UI = null;
      }
    }
  }

  if (!UI) {
    for (const id of UI_DEPS) {
      if (!skipMeasured(id) && !done().has(id)) rec(id, 'BLOCKED', { blockedCause: 'DATA', summary: 'Không dựng được phiên tài liệu dùng chung (HKG_QTP_12). Không chấm case soi lưới.' });
    }
  } else {
    await guard('HKG_QTP_16', async () => {
      const s = await S('chu_tri');
      const notes = [];
      const evs = [];
      for (const [w, h, lab] of [[1800, 900, 'rong'], [720, 900, 'hep']]) {
        await s.page.setViewportSize({ width: w, height: h });
        await s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${UI.m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
        await s.page.waitForTimeout(3000);
        const ui = await snap(s.page);
        evs.push(await shot(s.page, 'HKG_QTP_16', lab));
        const tabs = (ui.tabs || []).length;
        notes.push(`${lab} ${w}px: tab=${tabs}, đếm [${counters(ui.text) || 'không'}], cuộn ngang=${await s.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 40)}`);
      }
      await s.page.setViewportSize({ width: 1440, height: 900 });
      const ok = notes.every((n) => /tab=[1-9]/.test(n));
      rec('HKG_QTP_16', ok ? 'PASS' : 'FAIL', {
        summary: 'Zoom mô phỏng bằng bề rộng khung (1800px ≈ 80%, 720px ≈ 200%): ' + notes.join(' ; ') + '. Chính tả/font chép trên ảnh để người đọc, máy không chấm chính tả.',
        evidence: evs,
      });
    });

    await guard('HKG_QTP_15', async () => {
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_15', 'truoc-hover');
      const sc = await scopeOf(o.s.page);
      const row = sc.locator('tr').filter({ hasText: 'TL1.pdf' }).first();
      if (!(await row.count())) {
        rec('HKG_QTP_15', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không thấy dòng TL1.pdf để hover.', evidence: [o.ev] });
        return;
      }
      await row.hover().catch(() => null);
      await o.s.page.waitForTimeout(500);
      const tips = await row.locator('button').evaluateAll((bs) => bs.map((b) => ({ t: (b.innerText || '').trim(), title: b.getAttribute('title') || b.getAttribute('aria-label') || '' })));
      const ev = await shot(o.s.page, 'HKG_QTP_15', 'hover');
      const want = ['Duyệt', 'Từ chối', 'Xem', 'Tải xuống', 'Xóa'];
      const got = tips.map((x) => x.title || x.t).join(' | ');
      const miss = want.filter((w) => !got.includes(w));
      rec('HKG_QTP_15', miss.length ? 'FAIL' : 'PASS', {
        summary: `Tooltip/nhãn nút trên dòng: [${got || '(trống)'}]. Thiếu so với tên case kỳ vọng: [${miss.join(', ')}].`,
        evidence: [o.ev, ev],
        label: miss.length ? 'Potential Failure — không tạo bug ticket (H-02). Nếu nút là icon không chữ, đối chiếu ảnh.' : undefined,
      });
    });

    const searchBlocked = async (id) => {
      if (state.search) return false;
      const o = await openPanel('chu_tri', UI.m.id, id, 'khong-o-tim');
      rec(id, 'BLOCKED', {
        blockedCause: 'FEATURE',
        summary: 'Không có ô tìm theo tiêu đề trên tab Tài liệu (placeholder input: [' + (o.ui.inputs || []).join(' | ') + ']). Spec mismatch QTPH R28 — không Failed.',
        evidence: [o.ev],
      });
      questions.push({ id, q: 'Ô tìm theo tiêu đề ở tab Tài liệu panel Quản trị có còn trong sản phẩm không?', who: 'BA' });
      return true;
    };

    await guard('HKG_QTP_18', async () => {
      if (await searchBlocked('HKG_QTP_18')) return;
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_18', 'truoc');
      const sc = await scopeOf(o.s.page);
      const inp = sc.locator('input').first();
      await inp.fill(fname('QTP_UI', 'TL1.pdf'));
      await inp.press('Enter');
      await o.s.page.waitForTimeout(1500);
      const ui = await snap(o.s.page);
      const ev = await shot(o.s.page, 'HKG_QTP_18', 'sau-tim');
      const rows = ui.rows || [];
      const only = rows.length === 1 && /TL1\.pdf/.test(rows[0]) && !rows.some((r) => /TL2\.pdf|TL5\.pdf/.test(r));
      rec('HKG_QTP_18', only ? 'PASS' : 'FAIL', { summary: `Sau Enter, ${rows.length} dòng: ${rows.slice(0, 4).join(' || ') || '(trống)'}`, evidence: [o.ev, ev], label: only ? undefined : 'Potential Failure — không tạo bug ticket (H-02)' });
    });
    await guard('HKG_QTP_19', async () => {
      if (await searchBlocked('HKG_QTP_19')) return;
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_19', 'truoc');
      const sc = await scopeOf(o.s.page);
      await sc.locator('input').first().fill('ND1 QA');
      await o.s.page.keyboard.press('Enter');
      await o.s.page.waitForTimeout(1500);
      const ui = await snap(o.s.page);
      const ev = await shot(o.s.page, 'HKG_QTP_19', 'tim-nd1');
      rec('HKG_QTP_19', 'RECORDED', { summary: `Tìm «ND1 QA»: ${ui.rows.length} dòng [${ui.rows.slice(0, 3).join(' || ')}], cây [${(ui.tree || []).slice(0, 6).join(' > ')}]. Chủ đề form là cấp phiên, chưa gắn vào nội dung — nếu không lọc theo ND1 thì là Spec mismatch, không kết luận bug.`, evidence: [o.ev, ev] });
    });
    await guard('HKG_QTP_20', async () => {
      if (await searchBlocked('HKG_QTP_20')) return;
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_20', 'truoc');
      const sc = await scopeOf(o.s.page);
      await sc.locator('input').first().fill('không-tồn-tại-QA');
      await o.s.page.keyboard.press('Enter');
      await o.s.page.waitForTimeout(1500);
      const ui = await snap(o.s.page);
      const ev = await shot(o.s.page, 'HKG_QTP_20', 'khong-thay');
      const empty = (ui.rows || []).length === 0;
      const msg = /Không có giá trị hợp lệ/.test(ui.text);
      const fl = floorOk(ui.text, []);
      rec('HKG_QTP_20', empty && msg && fl.ok ? 'PASS' : 'FAIL', {
        summary: `Lưới trống=${empty}; có đúng câu «Không có giá trị hợp lệ»=${msg}; 5xx/trắng=${!fl.ok}. Chữ thấy: «${(ui.text || '').slice(0, 180)}»`,
        evidence: [o.ev, ev], label: empty && msg ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
      });
    });
    await guard('HKG_QTP_21', async () => {
      if (await searchBlocked('HKG_QTP_21')) return;
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_21', 'truoc');
      const sc = await scopeOf(o.s.page);
      const inp = sc.locator('input').first();
      await inp.fill(fname('QTP_UI', 'tl1.pdf').toLowerCase());
      await inp.press('Enter');
      await o.s.page.waitForTimeout(1200);
      const a = await snap(o.s.page);
      const ev1 = await shot(o.s.page, 'HKG_QTP_21', 'chu-thuong');
      await inp.fill('Tai lieu mot');
      await inp.press('Enter');
      await o.s.page.waitForTimeout(1200);
      const b = await snap(o.s.page);
      const ev2 = await shot(o.s.page, 'HKG_QTP_21', 'khong-dau');
      const hit = (a.rows || []).some((r) => /TL1\.pdf/.test(r));
      rec('HKG_QTP_21', hit ? 'PASS' : 'FAIL', {
        summary: `Chữ thường ra TL1=${hit} (${(a.rows || []).length} dòng). Không dấu «Tai lieu mot»: ${(b.rows || []).length} dòng [${(b.rows || []).slice(0, 2).join(' || ')}] — vế không dấu ghi nhận, không có ngưỡng chấm.`,
        evidence: [o.ev, ev1, ev2],
      });
    });
    await guard('HKG_QTP_22', async () => {
      if (await searchBlocked('HKG_QTP_22')) return;
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_22', 'truoc');
      const notes = [];
      const evs = [o.ev];
      for (const kw of ['%', 'T_1', '</table>']) {
        const sc = await scopeOf(o.s.page);
        const inp = sc.locator('input').first();
        await inp.fill(kw);
        await inp.press('Enter');
        await o.s.page.waitForTimeout(1000);
        const ui = await snap(o.s.page);
        evs.push(await shot(o.s.page, 'HKG_QTP_22', 'kw-' + kw.replace(/\W/g, '').slice(0, 8)));
        const fl = floorOk(ui.text, []);
        const wild = kw === '%' && (ui.rows || []).length > 1;
        const under = kw === 'T_1' && (ui.rows || []).some((r) => /TL1\.pdf/.test(r));
        notes.push(`«${kw}»: dòng=${(ui.rows || []).length}, sàn=${fl.ok}, % thành đại diện=${wild}, T_1 khớp TL1=${under}`);
      }
      const bad = notes.some((n) => /sàn=false|đại diện=true|khớp TL1=true/.test(n));
      rec('HKG_QTP_22', bad ? 'FAIL' : 'PASS', { summary: notes.join(' ; ') + '. Đây là tìm ký tự đặc biệt, không phải case XSS.', evidence: evs, label: bad ? 'Potential Failure — không tạo bug ticket (H-02)' : undefined });
    });
    await guard('HKG_QTP_23', async () => {
      if (await searchBlocked('HKG_QTP_23')) return;
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_23', 'truoc');
      const kw = 'QA' + 'x'.repeat(498);
      const sc = await scopeOf(o.s.page);
      const inp = sc.locator('input').first();
      await inp.fill(kw);
      const kept = (await inp.inputValue()).length;
      await inp.press('Enter');
      await o.s.page.waitForTimeout(1200);
      const ui = await snap(o.s.page);
      const ev = await shot(o.s.page, 'HKG_QTP_23', '500');
      const fl = floorOk(ui.text, []);
      rec('HKG_QTP_23', fl.ok ? 'RECORDED' : 'FAIL', { summary: `Dán 500 ký tự (không phải ngưỡng spec). Ô giữ ${kept} ký tự. Sau Enter sàn ok=${fl.ok}, dòng=${(ui.rows || []).length}.`, evidence: [o.ev, ev] });
    });
    await guard('HKG_QTP_24', async () => {
      if (await searchBlocked('HKG_QTP_24')) return;
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_24', 'truoc');
      const sc = await scopeOf(o.s.page);
      const inp = sc.locator('input').first();
      const kw = fname('QTP_UI', 'TL5.pdf');
      await inp.fill(kw);
      await inp.press('Enter');
      await o.s.page.waitForTimeout(800);
      await o.s.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
      await o.s.page.waitForTimeout(3500);
      const ui = await snap(o.s.page);
      const ev = await shot(o.s.page, 'HKG_QTP_24', 'sau-f5');
      const still = ((await scopeOf(o.s.page)).locator('input').first().inputValue().catch(() => '')) ;
      const val = await still;
      const rows = ui.rows || [];
      const ok = val.includes('TL5') && rows.some((r) => /TL5\.pdf/.test(r));
      rec('HKG_QTP_24', ok ? 'PASS' : 'FAIL', { summary: `Sau F5 ô tìm=«${val.slice(0, 80)}», dòng TL5=${rows.some((r) => /TL5/.test(r))}, số dòng=${rows.length}.`, evidence: [o.ev, ev] });
    });

    await guard('HKG_QTP_25', async () => {
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_25', 'loc');
      const has = /Lọc theo thành phần chuẩn bị|Chọn tất cả|thành phần chuẩn bị/i.test(o.ui.text);
      if (!has) {
        rec('HKG_QTP_25', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Không thấy ô «Lọc theo thành phần chuẩn bị» / «Chọn tất cả». Spec mismatch, không Failed.', evidence: [o.ev] });
        return;
      }
      rec('HKG_QTP_25', /Chọn tất cả/.test(o.ui.text) ? 'PASS' : 'RECORDED', {
        summary: `Thấy vùng lọc. «Chọn tất cả»=${/Chọn tất cả/.test(o.ui.text)}. Chữ quanh lọc: «${(o.ui.text.match(/.{0,40}chuẩn bị.{0,80}/) || [''])[0]}».`,
        evidence: [o.ev],
      });
    });
    await guard('HKG_QTP_28', async () => {
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_28', 'truoc');
      const before = (await snap(o.s.page)).rows.length;
      const clicked = await toolBtn(o.s.page, 'Chờ duyệt') || await clickVisible(o.s.page.locator('button, [role=button], div').filter({ hasText: /Chờ duyệt/ }));
      await o.s.page.waitForTimeout(1200);
      const mid = await snap(o.s.page);
      const ev1 = await shot(o.s.page, 'HKG_QTP_28', 'cho-duyet');
      await toolBtn(o.s.page, 'Tổng') || await clickVisible(o.s.page.locator('button, [role=button], div').filter({ hasText: /^Tổng/ }));
      await o.s.page.waitForTimeout(1200);
      const after = await snap(o.s.page);
      const ev2 = await shot(o.s.page, 'HKG_QTP_28', 'tong');
      const onlyWait = (mid.rows || []).every((r) => /Chờ duyệt|Chờ phê duyệt/.test(r) || !r);
      rec('HKG_QTP_28', clicked && (mid.rows || []).length >= 1 ? 'PASS' : 'FAIL', {
        summary: `Bấm được bộ đếm=${clicked}. Trước ${before} dòng, sau «Chờ duyệt» ${(mid.rows || []).length} dòng (mọi dòng có chữ chờ=${onlyWait}), sau «Tổng» ${(after.rows || []).length} dòng. Đếm [${counters(mid.text)}] → [${counters(after.text)}].`,
        evidence: [o.ev, ev1, ev2],
      });
    });
    await guard('HKG_QTP_30', async () => {
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_30', 'truoc');
      if (num(o.ui.text, 'Từ chối') !== 0) {
        rec('HKG_QTP_30', 'BLOCKED', { blockedCause: 'DATA', summary: 'Bộ đếm Từ chối không phải 0 lúc vào: ' + counters(o.ui.text), evidence: [o.ev] });
        return;
      }
      await clickVisible(o.s.page.locator('button, [role=button], div, span').filter({ hasText: /Từ chối:\s*0/ }));
      await o.s.page.waitForTimeout(1200);
      const ui = await snap(o.s.page);
      const ev = await shot(o.s.page, 'HKG_QTP_30', 'tu-choi-0');
      const empty = (ui.rows || []).length === 0;
      const msg = /Không có tài liệu/.test(ui.text);
      rec('HKG_QTP_30', empty ? 'PASS' : 'FAIL', {
        summary: `Bấm Từ chối 0 → dòng=${(ui.rows || []).length}, có chữ «Không có tài liệu»=${msg}. ${msg ? '' : 'Spec mismatch nếu chữ khác, lưới trống vẫn là vế chính.'} Chữ: «${(ui.text || '').slice(0, 160)}»`,
        evidence: [o.ev, ev],
      });
    });
    await guard('HKG_QTP_47', async () => {
      const o = await openPanel('chu_tri', UI.m.id, 'HKG_QTP_47', 'truoc');
      const c0 = counters(o.ui.text);
      await tick(o.s.page, fname('QTP_UI', 'TL5.pdf'));
      const opened = await toolBtn(o.s.page, 'Từ chối');
      await o.s.page.waitForTimeout(800);
      const dlg = o.s.page.locator('[role=dialog]').last();
      const info = await dlg.evaluate((el) => ({
        text: (el.innerText || '').replace(/\s+/g, ' ').slice(0, 300),
        star: (el.innerText || '').includes('*'),
        buttons: [...el.querySelectorAll('button')].map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean),
        empty: !((el.querySelector('textarea') || {}).value),
      })).catch(() => ({ text: '', buttons: [], star: false, empty: false }));
      const ev = await shot(o.s.page, 'HKG_QTP_47', 'popup');
      await L.dlgBtn(o.s.page, /^Đóng$/);
      await o.s.page.waitForTimeout(800);
      const ui = await snap(o.s.page);
      const ev2 = await shot(o.s.page, 'HKG_QTP_47', 'sau-dong');
      const files = await filesOf(UI.m.id);
      const tl5 = files.find((f) => /TL5\.pdf/.test(f.name || ''));
      const ok = opened && info.empty && info.star && info.buttons.some((b) => b === 'Từ chối') && info.buttons.some((b) => b === 'Đóng') && tl5 && tl5.status === 'WAIT_APPROVE';
      rec('HKG_QTP_47', ok ? 'PASS' : 'FAIL', {
        summary: `Popup mở=${opened}. Ô trống=${info.empty}, có dấu *=${info.star}, nút [${info.buttons.join(', ')}]. Sau Đóng TL5 status=${tl5 && tl5.status}. Đếm trước [${c0}] sau [${counters(ui.text)}].`,
        actual: info.text, evidence: [o.ev, ev, ev2],
        label: ok ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
      });
    });
  }

  // ── 11 + 29: ba trạng thái ──
  await guard('HKG_QTP_11', async () => {
    const w = await withDocs('QTP_11', {
      auto: false,
      files: [1, 2, 3].map((n) => fx('valid/valid_pdf_1KB.pdf', fname('QTP_11', 'TL' + n + '.pdf'))),
    });
    const s = await S('chu_tri');
    await s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${w.m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await s.page.waitForTimeout(4000);
    await tick(s.page, fname('QTP_11', 'TL1.pdf'));
    await toolBtn(s.page, 'Duyệt');
    await L.dlgBtn(s.page, /^(Đồng ý|Xác nhận|OK)$/);
    await toastPoll(s.page, 8);
    await tick(s.page, fname('QTP_11', 'TL2.pdf'));
    await toolBtn(s.page, 'Từ chối');
    await s.page.locator('[role=dialog] textarea').last().fill('thiếu chữ ký').catch(() => null);
    await L.dlgBtn(s.page, /^Từ chối$/);
    await toastPoll(s.page, 8);
    await s.page.waitForTimeout(1500);
    const ui = await snap(s.page);
    const ev = await shot(s.page, 'HKG_QTP_11', 'ba-trang-thai');
    const files = await filesOf(w.m.id);
    state.l01 = files.some((f) => f.status === 'APPROVED');
    FP.l01Canary = { approved: state.l01, reject: files.some((f) => f.status === 'REJECTED'), bundle: FP.bundle };
    const cOk = num(ui.text, 'Tổng') === 3 && num(ui.text, 'Đã duyệt') === 1 && num(ui.text, 'Từ chối') === 1 && num(ui.text, 'Chờ duyệt') === 1;
    const apiOk = files.filter((f) => f.status === 'APPROVED').length === 1 && files.filter((f) => f.status === 'REJECTED').length === 1 && files.filter((f) => f.status === 'WAIT_APPROVE').length === 1;
    rec('HKG_QTP_11', cOk && apiOk && (ui.rows || []).length === 3 ? 'PASS' : 'FAIL', {
      summary: `UI [${counters(ui.text)}], dòng=${(ui.rows || []).length}. API: ${files.map((f) => f.status).join(',')}.`,
      actual: (ui.rows || []).join(' || '), evidence: [ev],
      label: cOk && apiOk ? undefined : 'Potential Failure — nếu duyệt/từ chối không đổi trạng thái thì khớp L-01. Không tạo bug ticket (H-02)',
    });
    if (!skipMeasured('HKG_QTP_29') && !done().has('HKG_QTP_29')) {
      await s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${w.m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
      await s.page.waitForTimeout(2500);
      await clickVisible(s.page.locator('button, div, span').filter({ hasText: /Đã duyệt:\s*1/ }));
      await s.page.waitForTimeout(1000);
      const a = await snap(s.page);
      const evA = await shot(s.page, 'HKG_QTP_29', 'da-duyet');
      await clickVisible(s.page.locator('button, div, span').filter({ hasText: /Từ chối:\s*1/ }));
      await s.page.waitForTimeout(1000);
      const b = await snap(s.page);
      const evB = await shot(s.page, 'HKG_QTP_29', 'tu-choi');
      const okA = (a.rows || []).length === 1 && /Đã duyệt/.test((a.rows || [])[0] || '');
      const okB = (b.rows || []).length === 1 && /Từ chối|Bị từ chối/.test((b.rows || [])[0] || '');
      rec('HKG_QTP_29', okA && okB ? 'PASS' : 'FAIL', {
        summary: `Lọc Đã duyệt: ${((a.rows || [])[0] || '(trống)').slice(0, 100)}. Lọc Từ chối: ${((b.rows || [])[0] || '(trống)').slice(0, 100)}.`,
        evidence: [evA, evB],
      });
    }
  });

  async function oneWait(tag) {
    return withDocs(tag, { auto: false, preparer: NM.tv, files: [fx('valid/valid_pdf_1KB.pdf', fname(tag, 'TL1.pdf'))] });
  }
  async function actApprove(alias, m, id, leaf) {
    const o = await openPanel(alias, m.id, id, 'truoc');
    const c0 = counters(o.ui.text);
    const ticked = await tick(o.s.page, leaf);
    const clicked = await toolBtn(o.s.page, 'Duyệt');
    await L.dlgBtn(o.s.page, /^(Đồng ý|Xác nhận|OK)$/);
    const toast = await toastPoll(o.s.page, 10);
    await o.s.page.waitForTimeout(1200);
    const ev = await shot(o.s.page, id, 'sau');
    const files = await filesOf(m.id);
    const ui = await snap(o.s.page);
    return { o, c0, ticked, clicked, toast, ev, files, ui };
  }

  await guard('HKG_QTP_34', async () => {
    const w = await oneWait('QTP_34');
    if (w.files[0].status !== 'WAIT_APPROVE') { rec('HKG_QTP_34', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không ở Chờ duyệt: ' + JSON.stringify(w.files[0]) }); return; }
    const a = await actApprove('admin_A', w.m, 'HKG_QTP_34', 'TL1.pdf');
    const ok = a.files[0] && a.files[0].status === 'APPROVED';
    state.l01 = ok;
    rec('HKG_QTP_34', ok ? 'PASS' : 'FAIL', {
      summary: `admin_A tick=${a.ticked} Duyệt=${a.clicked}. ${w.files[0].status} → ${a.files[0] && a.files[0].status}. Đếm [${a.c0}] → [${counters(a.ui.text)}]. Toast «${a.toast || 'không có'}».`,
      evidence: [a.o.ev, a.ev],
      label: ok ? undefined : 'Potential Failure — lệch có thể là L-01. Không tạo bug ticket (H-02)',
    });
  });
  await guard('HKG_QTP_35', async () => {
    const w = await oneWait('QTP_35');
    const a = await actApprove('thu_ky', w.m, 'HKG_QTP_35', 'TL1.pdf');
    const ok = a.files[0] && a.files[0].status === 'APPROVED';
    rec('HKG_QTP_35', ok ? 'PASS' : 'FAIL', {
      summary: `thu_ky Duyệt: ${w.files[0] && w.files[0].status} → ${a.files[0] && a.files[0].status}. Toast «${a.toast || 'không có'}».`,
      evidence: [a.o.ev, a.ev],
      label: ok ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
    });
  });
  await guard('HKG_QTP_38', async () => {
    const w = await oneWait('QTP_38');
    const a = await actApprove('chu_tri', w.m, 'HKG_QTP_38', 'TL1.pdf');
    await a.o.s.page.keyboard.press('Escape').catch(() => null);
    await a.o.s.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${w.m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await a.o.s.page.waitForTimeout(2000);
    await a.o.s.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await a.o.s.page.waitForTimeout(3500);
    const ui = await snap(a.o.s.page);
    const ev = await shot(a.o.s.page, 'HKG_QTP_38', 'mo-lai-f5');
    const files = await filesOf(w.m.id);
    const ok = files[0] && files[0].status === 'APPROVED' && num(ui.text, 'Đã duyệt') === 1 && num(ui.text, 'Chờ duyệt') === 0;
    rec('HKG_QTP_38', ok ? 'PASS' : 'FAIL', { summary: `Sau đóng panel, mở lại và F5: API ${files[0] && files[0].status}, đếm [${counters(ui.text)}].`, evidence: [a.o.ev, a.ev, ev] });
  });
  await guard('HKG_QTP_39', async () => {
    const w = await oneWait('QTP_39');
    const o = await openPanel('chu_tri', w.m.id, 'HKG_QTP_39', 'truoc');
    await tick(o.s.page, 'TL1.pdf');
    const b = o.s.page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/ });
    const n = await b.count();
    if (n) { await b.nth(n - 1).click().catch(() => null); await b.nth(n - 1).click({ timeout: 1000 }).catch(() => null); }
    await L.dlgBtn(o.s.page, /^(Đồng ý|Xác nhận|OK)$/);
    const toast = await toastPoll(o.s.page, 10);
    const ev = await shot(o.s.page, 'HKG_QTP_39', 'sau');
    const files = await filesOf(w.m.id);
    const ui = await snap(o.s.page);
    const fl = floorOk(ui.text + toast, o.net);
    const ok = files.length === 1 && files[0].status === 'APPROVED' && num(ui.text, 'Đã duyệt') === 1 && fl.ok;
    rec('HKG_QTP_39', ok ? 'PASS' : 'FAIL', { summary: `Bấm Duyệt hai lần. API status=${files[0] && files[0].status}, số file=${files.length}, đếm [${counters(ui.text)}], toast «${toast || 'không'}», sàn=${fl.ok}.`, evidence: [o.ev, ev] });
  });
  await guard('HKG_QTP_55', async () => {
    const w = await withDocs('QTP_55', { auto: false, files: [1, 2].map((n) => fx('valid/valid_pdf_1KB.pdf', fname('QTP_55', 'TL' + n + '.pdf'))) });
    const o = await openPanel('chu_tri', w.m.id, 'HKG_QTP_55', 'truoc');
    const c0 = counters(o.ui.text);
    await tick(o.s.page, fname('QTP_55', 'TL1.pdf'));
    await tick(o.s.page, fname('QTP_55', 'TL2.pdf'));
    const clicked = await toolBtn(o.s.page, 'Duyệt');
    await L.dlgBtn(o.s.page, /^(Đồng ý|Xác nhận|OK)$/);
    const toast = await toastPoll(o.s.page, 10);
    const ev = await shot(o.s.page, 'HKG_QTP_55', 'sau');
    const files = await filesOf(w.m.id);
    const ui = await snap(o.s.page);
    const ok = files.length === 2 && files.every((f) => f.status === 'APPROVED') && num(ui.text, 'Đã duyệt') === 2 && num(ui.text, 'Chờ duyệt') === 0;
    rec('HKG_QTP_55', ok ? 'PASS' : 'FAIL', {
      summary: `Tick 2 dòng, Duyệt=${clicked}. Trước [${c0}] sau [${counters(ui.text)}]. API ${files.map((f) => f.status).join(',')}. Toast «${toast || 'không'}».`,
      evidence: [o.ev, ev],
      label: ok ? undefined : 'Potential Failure — có thể L-01. Không tạo bug ticket (H-02)',
    });
  });

  await guard('HKG_QTP_33', async () => {
    const w = await oneWait('QTP_33');
    const ho = await S('ho_tro');
    const net = watchNet(ho.page);
    await ho.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${w.m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await ho.page.waitForTimeout(3500);
    await clickVisible(ho.page.locator('li, a, span, div').filter({ hasText: /^Tài liệu phiên họp$/ }));
    await ho.page.waitForTimeout(2000);
    const before = san(await L.bodyText(ho.page));
    const ev0 = await shot(ho.page, 'HKG_QTP_33', 'truoc-duyet');
    const seen0 = before.includes('TL1.pdf');
    const a = await actApprove('chu_tri', w.m, 'HKG_QTP_33', 'TL1.pdf');
    await ho.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await ho.page.waitForTimeout(3000);
    await clickVisible(ho.page.locator('li, a, span, div').filter({ hasText: /^Tài liệu phiên họp$/ }));
    await ho.page.waitForTimeout(2000);
    const after = san(await L.bodyText(ho.page));
    const ev1 = await shot(ho.page, 'HKG_QTP_33', 'sau-duyet');
    const approved = a.files[0] && a.files[0].status === 'APPROVED';
    if (!approved) {
      rec('HKG_QTP_33', 'BLOCKED', { blockedCause: 'DATA', summary: `Trước duyệt ho_tro thấy TL1=${seen0}. Duyệt không đổi trạng thái (${a.files[0] && a.files[0].status}) — vế sau Blocked theo HKG_QTP_32 / L-01, không Failed.`, evidence: [ev0, a.o.ev, a.ev] });
      return;
    }
    const ok = !seen0 && after.includes('TL1.pdf');
    rec('HKG_QTP_33', ok ? 'PASS' : 'FAIL', {
      summary: `Trước duyệt ho_tro thấy TL1=${seen0}. Sau duyệt thấy=${after.includes('TL1.pdf')}. HTTP [${[...new Set(net.map((n) => n.s))].join(',')}]`,
      evidence: [ev0, a.ev, ev1],
      label: ok ? undefined : 'Potential Failure — không tạo bug ticket (H-02)',
    });
  });

  await guard('HKG_QTP_36', async () => {
    const w = await withDocs('QTP_36', { auto: false, approver: NM.nd, preparer: NM.tv, files: [fx('valid/valid_pdf_1KB.pdf', fname('QTP_36', 'TL1.pdf'))] });
    const o = await openPanel('nguoi_duyet_tl', w.m.id, 'HKG_QTP_36', 'duong-vao');
    const entered = (o.ui.tabs || []).some((t) => /Tài liệu/.test(t.t)) && (o.ui.text || '').includes('TL1.pdf');
    if (!entered) {
      rec('HKG_QTP_36', 'BLOCKED', { blockedCause: 'FEATURE', summary: `Q-HKG-146: nguoi_duyet_tl không vào được tab Tài liệu có TL1. URL ${new URL(o.url).pathname}. Tab [${(o.ui.tabs || []).map((t) => t.t).join('|') || 'không'}]. Bước duyệt Blocked, không Failed.`, evidence: [o.ev] });
      questions.push({ id: 'HKG_QTP_36', q: 'Q-HKG-146: người duyệt tài liệu vào panel bằng đường nào?', who: 'BA' });
      return;
    }
    const a = await actApprove('nguoi_duyet_tl', w.m, 'HKG_QTP_36', 'TL1.pdf');
    const ok = a.files[0] && a.files[0].status === 'APPROVED';
    rec('HKG_QTP_36', ok ? 'PASS' : 'FAIL', { summary: `Đường vào: có TL1. Duyệt → ${a.files[0] && a.files[0].status}. Đếm [${counters(a.ui.text)}].`, evidence: [o.ev, a.ev] });
  });

  await guard('HKG_QTP_06', async () => {
    const w = await withDocs('QTP_06', { auto: false, general: NM.nd, files: [fx('valid/valid_pdf_1KB.pdf', fname('QTP_06', 'TL1.pdf'))] });
    const o = await openPanel('nguoi_duyet_tl', w.m.id, 'HKG_QTP_06', 'panel');
    const fl = floorOk(o.ui.text, o.net);
    const btns = (o.ui.buttons || []).filter((b) => /Duyệt|Từ chối/.test(b));
    rec('HKG_QTP_06', fl.ok ? 'RECORDED' : 'FAIL', {
      summary: `Q-HKG-146 chưa chấm đường vào. URL ${new URL(o.url).pathname}. Thấy TL1=${(o.ui.text || '').includes('TL1.pdf')}. Nút duyệt [${btns.join(', ') || 'không'}]. Tab [${(o.ui.tabs || []).map((t) => t.t).join('|')}]. Sàn ok=${fl.ok}. ${btns.length && (o.ui.text || '').includes('TL1.pdf') ? 'Observed: người duyệt chung thấy nút duyệt.' : ''}`,
      evidence: [o.ev],
    });
  });

  await guard('HKG_QTP_43', async () => {
    const w = await oneWait('QTP_43');
    const ct = await openPanel('chu_tri', w.m.id, 'HKG_QTP_43', 'doi-chung');
    const ctBtns = (ct.ui.buttons || []).filter((b) => /Duyệt|Từ chối/.test(b));
    const tv = await openPanel('thanh_vien', w.m.id, 'HKG_QTP_43', 'thanh-vien');
    const entered = (tv.ui.tabs || []).length >= 3 && (tv.ui.text || '').includes(w.m.title);
    const tvBtns = (tv.ui.buttons || []).filter((b) => /^Duyệt$|^Từ chối$/.test(b.trim()) || /Duyệt|Từ chối/.test(b));
    if (!ctBtns.length) {
      rec('HKG_QTP_43', 'BLOCKED', { blockedCause: 'DATA', summary: 'Đối chứng chu_tri không thấy nút Duyệt/Từ chối.', evidence: [ct.ev] });
      return;
    }
    if (!entered) {
      rec('HKG_QTP_43', 'BLOCKED', { blockedCause: 'FEATURE', summary: `Đối chứng chu_tri có nút [${ctBtns.join(', ')}]. thanh_vien không vào panel (URL ${new URL(tv.url).pathname}) — vế nút Blocked theo Q-HKG-146, không Failed.`, evidence: [ct.ev, tv.ev] });
      return;
    }
    const ok = tvBtns.length === 0;
    rec('HKG_QTP_43', ok ? 'PASS' : 'FAIL', { summary: `chu_tri nút [${ctBtns.join(', ')}]. thanh_vien vào panel, nút [${tvBtns.join(', ') || 'không có Duyệt/Từ chối'}].`, evidence: [ct.ev, tv.ev] });
  });

  await guard('HKG_QTP_07', async () => {
    const w = await withDocs('QTP_07', { auto: false, preparer: NM.tv, files: [fx('valid/valid_pdf_1KB.pdf', fname('QTP_07', 'TL1.pdf'))] });
    const tv = await S('thanh_vien');
    await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${w.m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await tv.page.waitForTimeout(3000);
    const menu = await tv.page.locator('li, a, span').evaluateAll((els) => [...new Set(els.map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => /Tài liệu/.test(t)))]);
    const ev = await shot(tv.page, 'HKG_QTP_07', 'man-cho');
    const panel = await openPanel('thanh_vien', w.m.id, 'HKG_QTP_07', 'panel');
    const sees = (panel.ui.text || '').includes('TL1.pdf') || san(await L.bodyText(tv.page)).includes('TL1.pdf');
    if (!sees) {
      rec('HKG_QTP_07', 'BLOCKED', { blockedCause: 'FEATURE', summary: `Q-HKG-146: thanh_vien không thấy TL1 ở màn chờ (menu [${menu.join(' | ')}]) cũng không thấy ở URL panel. Vế «thấy mọi tài liệu» Blocked, không Failed. TL2 do chính thanh_vien tải chưa dựng được (đường Gửi Duyệt chưa thành Chờ duyệt ở các lượt trước).`, evidence: [ev, panel.ev] });
      return;
    }
    rec('HKG_QTP_07', 'RECORDED', { summary: `Thấy TL1 (admin tải ở form, người chuẩn bị gán thanh_vien). Menu tài liệu [${menu.join(' | ')}]. Chưa có TL2 do thanh_vien tự tải — vế «cả hai file» chưa đủ để PASS.`, evidence: [ev, panel.ev] });
  });

  await guard('HKG_QTP_08', async () => {
    let picked = null;
    try {
      const m = await seedPub('QTP_08');
      const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
      await D.open();
      const i = await D.addTopic(fname('QTP_08', 'CĐ1'));
      await D.setSw(i, 'tuDongDuyet', false);
      picked = await D.pick(D.selectOf(i, 'chuanBi'), 'Công nghệ thông tin');
      if (!picked.ok) picked = await D.pick(D.selectOf(i, 'chuanBi'), NM.ql);
      const ev = await shot(ADM.page, 'HKG_QTP_08', 'chon-don-vi');
      if (!picked.ok) {
        rec('HKG_QTP_08', 'BLOCKED', { blockedCause: 'DATA', summary: 'Không chọn được đơn vị Phòng Công nghệ thông tin hay «' + NM.ql + '» ở ô chuẩn bị. Lựa chọn: ' + (picked.opts || []).slice(0, 6).join(' / '), evidence: [ev] });
        await D.closeConfirm().catch(() => null);
        return;
      }
      await D.upload(fx('valid/valid_pdf_1KB.pdf', fname('QTP_08', 'TL1.pdf')));
      await D.save();
      await D.closeConfirm().catch(() => null);
      const o = await openPanel('quan_ly', m.id, 'HKG_QTP_08', 'quan-ly');
      const sees = (o.ui.text || '').includes('TL1.pdf');
      if (!sees) {
        rec('HKG_QTP_08', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Đã gán người/đơn vị chuẩn bị. quan_ly không thấy TL1 ở panel — Blocked theo Q-HKG-146, không Failed.', evidence: [ev, o.ev] });
        return;
      }
      rec('HKG_QTP_08', 'RECORDED', { summary: `quan_ly thấy TL1. Chưa thêm được TL2 bằng tay quan_ly (đường thêm của người chuẩn bị chưa chốt). Nút [${(o.ui.buttons || []).slice(0, 8).join(', ')}].`, evidence: [ev, o.ev] });
    } catch (e) { throw e; }
  });

  await guard('HKG_QTP_14', async () => {
    const m = await seedPub('QTP_14', { contents: 2 });
    const o = await openPanel('chu_tri', m.id, 'HKG_QTP_14', 'cay');
    const tree = (o.ui.tree || []).join(' | ');
    const hasNd = /ND1|ND2/.test(tree + o.ui.text);
    rec('HKG_QTP_14', 'BLOCKED', {
      blockedCause: 'FEATURE',
      summary: `Form chưa có chỗ gắn chủ đề vào từng nội dung (KS 08/10). Cây đọc được: [${tree || 'không có nút cây'}]. Thấy ND1/ND2 trên panel=${hasNd}. Vế «tài liệu đúng nhánh Nội dung» Blocked, không Failed. Nhóm tài liệu không thấy → Blocked Q-HKG-148.`,
      evidence: [o.ev],
    });
  });

  await guard('HKG_QTP_26', async () => {
    const w = await withDocs('QTP_26', { auto: false, preparer: NM.tv, files: [fx('valid/valid_pdf_1KB.pdf', fname('QTP_26', 'TL1.pdf'))] });
    const o = await openPanel('chu_tri', w.m.id, 'HKG_QTP_26', 'loc');
    if (!/thành phần chuẩn bị/i.test(o.ui.text)) {
      rec('HKG_QTP_26', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Không thấy bộ lọc thành phần chuẩn bị.', evidence: [o.ev] });
      return;
    }
    const sel = (await scopeOf(o.s.page)).locator('.ant-select').filter({ hasText: /thành phần|Chọn tất cả|chuẩn bị/i }).first();
    if (!(await sel.count())) {
      rec('HKG_QTP_26', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Có chữ lọc nhưng không thấy ô chọn để lọc thanh_vien / chu_tri.', evidence: [o.ev] });
      return;
    }
    await sel.click().catch(() => null);
    await o.s.page.waitForTimeout(800);
    const opts = await o.s.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').allInnerTexts().catch(() => []);
    const ev = await shot(o.s.page, 'HKG_QTP_26', 'dropdown');
    rec('HKG_QTP_26', 'RECORDED', { summary: `Danh sách lọc: [${opts.map((x) => x.replace(/\s+/g, ' ').trim()).slice(0, 12).join(' | ')}]. Chỉ có một file do admin tải, người chuẩn bị gán ${NM.tv} — chưa đủ hai nguồn tải để chấm giao của hai người.`, evidence: [o.ev, ev] });
  });

  await guard('HKG_QTP_31', async () => {
    if (!state.search) {
      rec('HKG_QTP_31', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Không có ô tìm — không kết hợp được từ khóa với bộ đếm và người chuẩn bị. Spec mismatch, không Failed.' });
      return;
    }
    rec('HKG_QTP_31', 'BLOCKED', { blockedCause: 'DATA', summary: 'Ô tìm có, nhưng chưa dựng được đúng bộ ba: tài liệu Chờ duyệt do thanh_vien tải + từ khóa TL + lọc đúng người. File form đang mang tác giả admin.' });
  });

  await guard('HKG_QTP_37', async () => {
    const m = await seedPub('QTP_37');
    const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
    await D.open();
    const i = await D.addTopic(fname('QTP_37', 'CĐ1'));
    await D.setSw(i, 'tuDongDuyet', false);
    await D.save();
    await D.closeConfirm().catch(() => null);
    const panel = await openPanel('chu_tri', m.id, 'HKG_QTP_37', 'panel-nut-them');
    const addOnPanel = (panel.ui.buttons || []).some((b) => /Thêm tài liệu|Thêm/.test(b));
    lessons.push('Panel Quản trị ' + (addOnPanel ? 'CÓ' : 'KHÔNG có') + ' nút thêm tài liệu (Q-HKG-155).');
    const ct = await S('chu_tri');
    await ct.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await ct.page.waitForTimeout(3000);
    if (await ct.page.getByRole('button', { name: /Xác nhận tham gia/ }).count()) {
      await L.btn(ct.page, /Xác nhận tham gia/);
      await ct.page.waitForTimeout(1200);
    }
    const join = await L.btn(ct.page, /Tham gia phiên họp/);
    await ct.page.waitForTimeout(4000);
    const evRoom = await shot(ct.page, 'HKG_QTP_37', 'phong');
    if (!/join=1/.test(ct.page.url())) {
      rec('HKG_QTP_37', 'BLOCKED', { blockedCause: 'FEATURE', summary: `Nút thêm trên panel=${addOnPanel} (ghi nhận, không chấm). chu_tri bấm Tham gia phiên họp=${join}, URL không có join=1 (${new URL(ct.page.url()).pathname}). Không bấm Bắt đầu phiên. Không tìm được chỗ tải TL2.docx.`, evidence: [panel.ev, evRoom] });
      return;
    }
    const file = fx('valid/valid_docx_50KB.docx', fname('QTP_37', 'TL2.docx'));
    const input = ct.page.locator('input[type=file]').last();
    let uploaded = false;
    if (await input.count()) { await input.setInputFiles(file).catch(() => null); uploaded = true; await ct.page.waitForTimeout(2500); }
    const ev2 = await shot(ct.page, 'HKG_QTP_37', 'sau-tai');
    const files = await filesOf(m.id);
    const doc = files.find((f) => /TL2\.docx/.test(f.name || ''));
    if (!doc) {
      rec('HKG_QTP_37', 'BLOCKED', { blockedCause: 'FEATURE', summary: `Vào phòng join=1. setInputFiles=${uploaded}. API không thấy TL2.docx. Nút thêm panel=${addOnPanel}.`, evidence: [panel.ev, evRoom, ev2] });
      return;
    }
    const ok = doc.status === 'APPROVED';
    rec('HKG_QTP_37', ok ? 'PASS' : 'FAIL', { summary: `TL2.docx status=${doc.status}, tác giả «${doc.author}». Kỳ vọng Đã duyệt ngay. Nút thêm panel=${addOnPanel} (ghi nhận).`, evidence: [panel.ev, evRoom, ev2] });
  });

  await guard('HKG_QTP_17', async () => {
    const m = await seedPub('QTP_17');
    const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
    await D.open();
    await D.addTopic(fname('QTP_17', 'CĐ1'));
    const files = [];
    for (let n = 1; n <= 30; n++) files.push(fx('valid/valid_pdf_1KB.pdf', fname('QTP_17', 'TL' + n + '.pdf')));
    const t0 = Date.now();
    await clickVisible(D.dlg().locator('button').filter({ hasText: /Thêm tài liệu/ }));
    await ADM.page.waitForTimeout(1000);
    await ADM.page.locator('input[type=file]').last().setInputFiles(files);
    await ADM.page.waitForTimeout(4000);
    const pop = ADM.page.locator('[role=dialog]').filter({ hasText: 'File chờ xác nhận' }).last();
    const popTxt = san(await pop.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180);
    await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    await ADM.page.waitForTimeout(2000);
    const toast = await D.save();
    await D.closeConfirm().catch(() => null);
    const loadMs = Date.now() - t0;
    const got = await filesOf(m.id);
    if (got.length < 30) {
      const ev = await shot(ADM.page, 'HKG_QTP_17', 'thieu-file');
      rec('HKG_QTP_17', 'BLOCKED', { blockedCause: 'DATA', summary: `Tải 30 file một lượt: popup «${popTxt}», toast «${toast}», API còn ${got.length}/30 file. Không chấm lưới/duyệt khi thiếu file. Thời gian thao tác ${loadMs} ms (không có SLA).`, evidence: [ev] });
      return;
    }
    const t1 = Date.now();
    const o = await openPanel('chu_tri', m.id, 'HKG_QTP_17', 'luoi');
    const openMs = Date.now() - t1;
    const fl = floorOk(o.ui.text, o.net);
    await tick(o.s.page, fname('QTP_17', 'TL30.pdf'));
    await toolBtn(o.s.page, 'Duyệt');
    await L.dlgBtn(o.s.page, /^(Đồng ý|Xác nhận|OK)$/);
    await toastPoll(o.s.page, 8);
    const ev = await shot(o.s.page, 'HKG_QTP_17', 'sau-duyet-tl30');
    const after = await filesOf(m.id);
    const tl30 = after.find((f) => /TL30\.pdf/.test(f.name || ''));
    rec('HKG_QTP_17', 'RECORDED', {
      summary: `Thời gian chọn+Lưu 30 file: ${loadMs} ms; mở panel: ${openMs} ms (không chấm ngưỡng). Phân trang=${o.ui.pag} (${o.ui.pag ? 'Spec mismatch, không kết luận bug' : 'không thấy phân trang'}). Dòng DOM=${(o.ui.rows || []).length} (lưới có thể không render hết 30). Sàn=${fl.ok}. TL30 sau Duyệt=${tl30 && tl30.status}. Đã duyệt API=${after.filter((f) => f.status === 'APPROVED').length}/30.`,
      evidence: [o.ev, ev],
    });
  });

  async function rejectCase(id, tag, fill, expectFn) {
    await guard(id, async () => {
      const w = await oneWait(tag);
      const o = await openPanel('chu_tri', w.m.id, id, 'truoc');
      await tick(o.s.page, 'TL1.pdf');
      const opened = await toolBtn(o.s.page, 'Từ chối');
      await o.s.page.waitForTimeout(700);
      if (fill) await fill(o.s.page);
      const ev = await shot(o.s.page, id, 'popup');
      const out = await expectFn(o, w, opened, ev);
      if (out) rec(id, out.status, out);
    });
  }

  await rejectCase('HKG_QTP_48', 'QTP_48', async () => {}, async (o, w, opened, ev) => {
    await L.dlgBtn(o.s.page, /^Từ chối$/);
    await o.s.page.waitForTimeout(800);
    const err = san(await o.s.page.locator('.ant-form-item-explain-error, [role=alert]').allInnerTexts().catch(() => [])).slice(0, 200);
    const still = await o.s.page.locator('[role=dialog] textarea').count();
    const ev2 = await shot(o.s.page, 'HKG_QTP_48', 'loi');
    const files = await filesOf(w.m.id);
    const stay = files[0] && files[0].status === 'WAIT_APPROVE';
    const ok = opened && still > 0 && stay;
    return { status: ok ? 'PASS' : 'FAIL', summary: `Bấm Từ chối khi ô trống. Popup còn=${still > 0}. Chữ lỗi «${err}» (Q-HKG-107 chưa chấm đúng câu). Trạng thái vẫn Chờ duyệt=${stay}.`, evidence: [o.ev, ev, ev2] };
  });
  await rejectCase('HKG_QTP_49', 'QTP_49', async (page) => { await page.locator('[role=dialog] textarea').last().fill('     '); }, async (o, w, opened, ev) => {
    await L.dlgBtn(o.s.page, /^Từ chối$/);
    await o.s.page.waitForTimeout(800);
    const err = san(await o.s.page.locator('.ant-form-item-explain-error, [role=alert]').allInnerTexts().catch(() => [])).slice(0, 180);
    const files = await filesOf(w.m.id);
    const ev2 = await shot(o.s.page, 'HKG_QTP_49', 'sau');
    const stay = files[0] && files[0].status === 'WAIT_APPROVE';
    return { status: opened && stay ? 'PASS' : 'FAIL', summary: `Lý do toàn khoảng trắng. Popup/lỗi «${err}». Vẫn Chờ duyệt=${stay}, note API «${files[0] && files[0].note}».`, evidence: [o.ev, ev, ev2] };
  });
  await rejectCase('HKG_QTP_46', 'QTP_46', async (page) => { await page.locator('[role=dialog] textarea').last().fill(fname('QTP_46', 'thiếu')); }, async (o, w, opened, ev) => {
    await L.dlgBtn(o.s.page, /^Đóng$/);
    const toast = await toastPoll(o.s.page, 6);
    const files = await filesOf(w.m.id);
    const ev2 = await shot(o.s.page, 'HKG_QTP_46', 'sau-dong');
    const stay = files[0] && files[0].status === 'WAIT_APPROVE';
    const noToast = !/thành công/i.test(toast);
    return { status: opened && stay && noToast ? 'PASS' : 'FAIL', summary: `Đóng popup. Toast «${toast || 'không có'}». Vẫn Chờ duyệt=${stay}.`, evidence: [o.ev, ev, ev2] };
  });
  await rejectCase('HKG_QTP_50', 'QTP_50', async (page) => { await page.locator('[role=dialog] textarea').last().fill('Khánh QC 1234323232 $%$#^&$%'); }, async (o, w, opened, ev) => {
    await L.dlgBtn(o.s.page, /^Từ chối$/);
    const toast = await toastPoll(o.s.page, 8);
    const files = await filesOf(w.m.id);
    const ev2 = await shot(o.s.page, 'HKG_QTP_50', 'sau');
    const note = files[0] && files[0].note;
    const ok = files[0] && files[0].status === 'REJECTED' && note === 'Khánh QC 1234323232 $%$#^&$%';
    return { status: ok ? 'PASS' : 'FAIL', summary: `Toast «${toast || 'không'}». status=${files[0] && files[0].status}, lý do API «${note}».`, evidence: [o.ev, ev, ev2], label: ok ? undefined : 'Potential Failure — không tạo bug ticket (H-02)' };
  });
  await rejectCase('HKG_QTP_51', 'QTP_51', async (page) => { await page.locator('[role=dialog] textarea').last().fill('  ' + fname('QTP_51', 'thiếu chữ ký') + '  '); }, async (o, w, opened, ev) => {
    await L.dlgBtn(o.s.page, /^Từ chối$/);
    await toastPoll(o.s.page, 8);
    const files = await filesOf(w.m.id);
    const ev2 = await shot(o.s.page, 'HKG_QTP_51', 'sau');
    const want = fname('QTP_51', 'thiếu chữ ký');
    const note = (files[0] && files[0].note) || '';
    const ok = files[0] && files[0].status === 'REJECTED' && note === want;
    return { status: ok ? 'PASS' : 'FAIL', summary: `Lý do API «${note}». Đã cắt hai đầu=${note === want}.`, evidence: [o.ev, ev, ev2] };
  });
  await rejectCase('HKG_QTP_52', 'QTP_52', async (page) => { await page.locator('[role=dialog] textarea').last().fill('Lý do ' + 'á'.repeat(4994)); }, async (o, w, opened, ev) => {
    await L.dlgBtn(o.s.page, /^Từ chối$/);
    const toast = await toastPoll(o.s.page, 8);
    const files = await filesOf(w.m.id);
    const ev2 = await shot(o.s.page, 'HKG_QTP_52', 'sau');
    const n = ((files[0] && files[0].note) || '').length;
    return { status: 'RECORDED', summary: `5000 ký tự không phải ngưỡng. Toast «${toast || 'không'}». status=${files[0] && files[0].status}. Độ dài lý do lưu=${n}.`, evidence: [o.ev, ev, ev2] };
  });
  await guard('HKG_QTP_54', async () => {
    const w = await oneWait('QTP_54');
    const o = await openPanel('chu_tri', w.m.id, 'HKG_QTP_54', 'truoc');
    await tick(o.s.page, 'TL1.pdf');
    await toolBtn(o.s.page, 'Từ chối');
    await o.s.page.locator('[role=dialog] textarea').last().fill(fname('QTP_54', 'thiếu')).catch(() => null);
    await o.s.page.keyboard.press('Escape');
    await o.s.page.waitForTimeout(600);
    const afterEsc = await o.s.page.locator('[role=dialog] textarea').count();
    const ev1 = await shot(o.s.page, 'HKG_QTP_54', 'sau-esc');
    if (!afterEsc) {
      await tick(o.s.page, 'TL1.pdf');
      await toolBtn(o.s.page, 'Từ chối');
      await o.s.page.locator('[role=dialog] textarea').last().fill(fname('QTP_54', 'thiếu')).catch(() => null);
    }
    await o.s.page.mouse.click(8, 8).catch(() => null);
    await o.s.page.waitForTimeout(600);
    const afterOut = await o.s.page.locator('[role=dialog] textarea').count();
    const ev2 = await shot(o.s.page, 'HKG_QTP_54', 'bam-ngoai');
    const files = await filesOf(w.m.id);
    rec('HKG_QTP_54', 'RECORDED', { summary: `Q-HKG-68: sau Esc textarea còn=${afterEsc > 0}; sau bấm góc màn textarea còn=${afterOut > 0}. Status=${files[0] && files[0].status} (kỳ vọng giữ Chờ duyệt).`, evidence: [o.ev, ev1, ev2] });
  });

  await guard('HKG_QTP_40', async () => {
    const w = await oneWait('QTP_40');
    const o = await openPanel('chu_tri', w.m.id, 'HKG_QTP_40', 'truoc');
    await tick(o.s.page, 'TL1.pdf');
    await toolBtn(o.s.page, 'Từ chối');
    await o.s.page.locator('[role=dialog] textarea').last().fill('thiếu chữ ký');
    await L.dlgBtn(o.s.page, /^Từ chối$/);
    await toastPoll(o.s.page, 8);
    await o.s.page.waitForTimeout(1000);
    const ui = await snap(o.s.page);
    const hasDuyet = (ui.buttons || []).some((b) => /Duyệt/.test(b));
    const ev = await shot(o.s.page, 'HKG_QTP_40', 'sau-tu-choi');
    let extra = 'không bấm Duyệt lại';
    if (hasDuyet) {
      await tick(o.s.page, 'TL1.pdf');
      await toolBtn(o.s.page, 'Duyệt');
      await L.dlgBtn(o.s.page, /^(Đồng ý|Xác nhận|OK)$/);
      await toastPoll(o.s.page, 8);
      const files = await filesOf(w.m.id);
      extra = `bấm Duyệt trên bản bị từ chối → ${files[0] && files[0].status}, note còn «${files[0] && files[0].note}»`;
    }
    const ev2 = await shot(o.s.page, 'HKG_QTP_40', 'sau-duyet-lai');
    rec('HKG_QTP_40', 'RECORDED', { summary: `Sau Từ chối, còn nút Duyệt=${hasDuyet}. ${extra}.`, evidence: [o.ev, ev, ev2] });
  });
  await guard('HKG_QTP_41', async () => {
    const w = await oneWait('QTP_41');
    const a = await actApprove('chu_tri', w.m, 'HKG_QTP_41', 'TL1.pdf');
    const ui = await snap(a.o.s.page);
    const btns = (ui.buttons || []).filter((b) => /Từ chối|Hủy duyệt|Duyệt/.test(b));
    rec('HKG_QTP_41', 'RECORDED', { summary: `Sau khi Đã duyệt (${a.files[0] && a.files[0].status}), nút còn [${btns.join(', ') || 'không thấy Từ chối/Hủy duyệt'}].`, evidence: [a.o.ev, a.ev] });
  });
  await guard('HKG_QTP_45', async () => {
    const w = await oneWait('QTP_45');
    const o = await openPanel('chu_tri', w.m.id, 'HKG_QTP_45', 'tu-choi');
    await tick(o.s.page, 'TL1.pdf');
    await toolBtn(o.s.page, 'Từ chối');
    await o.s.page.locator('[role=dialog] textarea').last().fill(fname('QTP_45', 'thiếu chữ ký'));
    await L.dlgBtn(o.s.page, /^Từ chối$/);
    await toastPoll(o.s.page, 8);
    const files = await filesOf(w.m.id);
    const tv = await S('thanh_vien');
    await tv.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${w.m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await tv.page.waitForTimeout(3000);
    await clickVisible(tv.page.locator('li, span, a').filter({ hasText: /^Tài liệu phiên họp$/ }));
    await tv.page.waitForTimeout(1500);
    const t = san(await L.bodyText(tv.page));
    const ev = await shot(tv.page, 'HKG_QTP_45', 'thanh-vien');
    const seen = t.includes('TL1.pdf');
    if (!seen || !(files[0] && files[0].status === 'REJECTED')) {
      rec('HKG_QTP_45', 'BLOCKED', { blockedCause: 'DATA', summary: `API status=${files[0] && files[0].status}. thanh_vien thấy TL1 ở Tài liệu phiên họp=${seen}. File do admin tải, không phải thanh_vien — nếu không thấy thì không Failed.`, evidence: [o.ev, ev] });
      return;
    }
    rec('HKG_QTP_45', /thiếu chữ ký|QTP_45/.test(t) ? 'PASS' : 'RECORDED', { summary: `thanh_vien thấy TL1. Thấy lý do trên màn=${/thiếu chữ ký|QTP_45/.test(t)}. API note «${files[0].note}».`, evidence: [o.ev, ev] });
  });

  await guard('HKG_QTP_42', async () => {
    const before = await S('chu_tri');
    const n0 = ((await before.api('GET', '/api/app/notification?SkipCount=0&MaxResultCount=20')).json || {}).items || [];
    const w = await oneWait('QTP_42');
    await L.sleep(2000);
    const items = ((await before.api('GET', '/api/app/notification?SkipCount=0&MaxResultCount=20')).json || {}).items || [];
    const fresh = items.slice(0, 5).map((it) => san(it.title || it.message || it.content || JSON.stringify(it).slice(0, 80)));
    const a = await actApprove('chu_tri', w.m, 'HKG_QTP_42', 'TL1.pdf');
    const tv = await S('thanh_vien');
    const tvItems = ((await tv.api('GET', '/api/app/notification?SkipCount=0&MaxResultCount=10')).json || {}).items || [];
    rec('HKG_QTP_42', 'RECORDED', {
      summary: `Q-HKG-134 chưa chấm chữ thông báo. chu_tri số thông báo trước=${n0.length}, sau khi có file chờ, 5 dòng đầu: [${fresh.join(' | ') || 'không có'}]. Duyệt xong status=${a.files[0] && a.files[0].status}. thanh_vien 3 thông báo đầu: [${tvItems.slice(0, 3).map((it) => san(it.title || it.message || '')).join(' | ')}].`,
      evidence: [a.o.ev, a.ev],
    });
  });

  // ID trong phạm vi chưa ghi — không bỏ im lặng
  for (const c of CASES) {
    if (skipMeasured(c.id) || done().has(c.id)) continue;
    rec(c.id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'Runner không có nhánh cho case này trong lượt — không để trống và không ghi PASS.' });
  }

  await cleanupAll();
  for (const s of Object.values(pool)) await s.ctx.close().catch(() => null);
  if (ADM) await ADM.ctx.close().catch(() => null);
  await browser.close();

  const vs = kiemVeSinh(results.map((r) => ({ id: r.id, text: `${r.id} ${r.status} ${r.summary || ''} ${r.actual || ''}`.slice(0, 2000) })));
  FP.hygiene = vs.tomTat();
  if (!vs.sach) {
    FP.invalidated = true;
    for (const r of results) if (r.status === 'PASS' || r.status === 'FAIL') r.status = 'INVALIDATED';
  }
  save();
  writeReport(vs);
  const fail = results.filter((r) => r.status === 'FAIL').length;
  process.exit(FP.invalidated ? 2 : (fail ? 1 : 0));
}

function writeReport(vs) {
  const c = (s) => results.filter((r) => r.status === s).length;
  const lines = [];
  lines.push('# Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)', '', '## Dấu vân tay môi trường');
  lines.push(`- URL đã bắn vào: ${FP.url}`);
  lines.push(`- Commit / phiên bản: ${FP.commit || '?'} · bundle: ${FP.bundle || '?'}`);
  lines.push(`- Tài khoản (alias): ${FP.accounts.join(', ')}`);
  lines.push(`- Thời điểm: ${FP.started} → ${new Date().toISOString()}`);
  lines.push(`- Run ID: ${FP.runId} | Môi trường: stag`);
  if (FP.invalidated) lines.push('', '> **INVALIDATED** — vệ sinh dữ liệu không đạt. Không trích số liệu lượt này sang báo cáo khác.', '');
  lines.push(`- Tiến độ: ${results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · RECORDED ${c('RECORDED')} · OBSERVED ${c('OBSERVED')} · NOT-RUN ${c('NOT-RUN')} · INVALIDATED ${c('INVALIDATED')}`);
  lines.push(`- Cổng dụng cụ đo: ${FP.selftest} · Vệ sinh dữ liệu: ${FP.hygiene}`);
  lines.push(`- Canary: ${FP.canary ? FP.canary.ms + ' ms, dòng ' + FP.canary.rows : '?'}`);
  lines.push('- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.');
  lines.push('', '## Giới hạn của phép đo này');
  lines.push('- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.');
  lines.push('- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.');
  lines.push('- Bỏ qua vì đã có kết quả: ' + (Object.keys(PRIOR).map((id) => `${id}=${PRIOR[id].status} (${PRIOR[id].file})`).join('; ') || 'không'));
  lines.push('', '## Dọn dẹp');
  const bad = CLEAN.filter((x) => x.verdict !== 'sạch');
  lines.push(`- Đã dọn ${CLEAN.filter((x) => x.verdict === 'sạch').length} phiên. CLEANUP_FAILED: ${bad.length}.`);
  lines.push(`- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): ${(FP.leftover || []).length}.`);
  if ((FP.leftover || []).length) lines.push('- Sót: ' + FP.leftover.map((x) => x.title).join('; '));
  lines.push('');
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED', 'NOT-RUN', 'INVALIDATED', 'PASS']) {
    const rs = results.filter((r) => r.status === st);
    if (!rs.length) continue;
    lines.push('## ' + st);
    for (const r of rs) {
      lines.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`);
      lines.push(`- ${r.summary || ''}`);
      if (r.label) lines.push(`- Nhãn: ${r.label}`);
      if (r.evidence && r.evidence.length) lines.push(`- Bằng chứng: ${r.evidence.join(' · ')}`);
      lines.push('');
    }
  }
  if (questions.length) {
    lines.push('## Câu hỏi');
    questions.forEach((q, i) => lines.push(`### Qn-${i + 1} — ${q.id}`, `- ${q.q}`, `- Cần: ${q.who}`, ''));
  }
  lines.push('## Bài học UI / TC đề xuất');
  if (!lessons.length) lines.push('| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |');
  else lessons.forEach((l, i) => lines.push(`| ${i + 1} | ${l} | QTP | chưa |`));
  lines.push('');
  if (!vs.sach) lines.unshift('> INVALIDATED — ' + vs.tomTat() + '\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
  console.log('Báo cáo:', OUT);
  console.log(FP.hygiene);
  console.log('Dọn sót:', (FP.leftover || []).length);
}

main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  try { await cleanupAll(); } catch (err) { console.error('DỌN LỖI', err.message); }
  save();
  process.exit(1);
});
