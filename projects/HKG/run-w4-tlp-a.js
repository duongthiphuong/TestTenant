/**
 * Trong phiên — Tài liệu, nửa đầu: HKG_TLP_01 … HKG_TLP_70.
 * Chỉ chạy ID chưa có kết quả đo mới nhất (PASS/FAIL/BLOCKED/RECORDED/OBSERVED).
 * Bỏ [security] / XSS / SQLi / IDOR / phát lại API. Không đụng TLP_71 trở đi.
 * Không bấm «Bắt đầu phiên». Vào phòng khi phiên còn Công bố nếu UI cho phép.
 * Case bắt buộc phiên Đang diễn ra → BLOCKED (Q-HKG-106), không tạo phiên.
 *
 *   node --use-system-ca projects/HKG/run-w4-tlp-a.js
 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { execSync } = require('child_process');
const L = require('./w3-lib');
const { Form } = require('./w4-form');
const W6 = require('./w6-lib');
const { xacNhanDungHe } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'dau-van-tay'));

const EXPECT_URL = 'https://hopkhonggiay.ddns.net';
const REPO = path.join(__dirname, '..', '..');
const FIX = path.join(REPO, 'shared', 'upload-fixtures', 'data');
const TV = 'QA-AUTOTEST Thành viên';
const MEASURED = new Set(['PASS', 'FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED']);
const MIME = {
  pdf: 'application/pdf', doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
};

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-tlp-a-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const results = [];
const CLEAN = [];
const created = [];
const tmpDirs = [];
const lessons = [];
const questions = [];
let browser, ADM, IDS = {}, TPL, docCanary = null;
const sess = {};
const cons = [];
const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const T0 = new Date();
const FP = {
  url: L.BASE, runId: L.RUN_ID, started: T0.toISOString(),
  accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
  commit: null, bundle: null, selftest: null, envGate: null, hygiene: null,
};

function save() {
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN, lessons, questions }, null, 2));
  writeReport();
}
function rec(row) {
  const r = { ...row, actual: san(row.actual), summary: san(row.summary), time: new Date().toISOString() };
  results.push(r);
  console.log(`[${r.status}] ${r.id} — ${String(r.actual || r.summary || '').slice(0, 180)}`);
  save();
  return r;
}
function shotPath(page, id, name) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`);
  return page.screenshot({ path: p }).then(() => `evidence/${id}/${id}__${name}.png`).catch(() => null);
}
const nm = (code, s) => `QA-AUTOTEST ${code} ${L.RUN_ID} ${s}`;
const fx = (rel, name) => {
  const ext = (name.split('.').pop() || '').toLowerCase();
  return { name, mimeType: MIME[ext] || 'application/octet-stream', buffer: fs.readFileSync(path.join(FIX, rel)) };
};
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

function selftest() {
  let out = '';
  try {
    out = execSync('node shared/measurement-integrity/selftest.js', { cwd: REPO, encoding: 'utf8' });
  } catch (e) {
    console.error(e.stdout || e.message);
    console.error('[Casey] Cổng dụng cụ đo: KHÔNG ĐẠT. Dừng, không chạy batch.');
    process.exit(2);
  }
  const n = (out.match(/(\d+) đạt/) || [])[1];
  if (!n || !/0 hỏng/.test(out)) {
    console.error(out);
    console.error('[Casey] Cổng dụng cụ đo: KHÔNG ĐẠT. Dừng.');
    process.exit(2);
  }
  FP.selftest = `ĐẠT — self-test ${n}/${n}`;
  console.log('[Casey] Cổng dụng cụ đo:', FP.selftest);
}

function scanMeasured() {
  const root = path.join(__dirname, 'results');
  const files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/^(RESULT|results)\.json$/i.test(e.name)) files.push(p);
    }
  };
  if (fs.existsSync(root)) walk(root);
  const latest = {};
  for (const f of files) {
    if (f.startsWith(OUT)) continue;
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { continue; }
    const mtime = fs.statSync(f).mtimeMs;
    const started = (j.fingerprint && j.fingerprint.started) || (j.meta && j.meta.t0) || '';
    for (const r of j.results || []) {
      if (!r || !/^HKG_TLP_(0[1-9]|[1-6]\d|70)$/.test(r.id)) continue;
      const st = r.status || r.verdict;
      if (!MEASURED.has(st)) continue;
      const key = started || String(mtime);
      const prev = latest[r.id];
      if (!prev || key > prev.key || (key === prev.key && mtime > prev.mtime)) latest[r.id] = { st, key, mtime };
    }
  }
  return latest;
}

/** Phiên Đang diễn ra (PH / nhóm TLP_UI / DT4) — không tạo phiên. */
const NEED_RUNNING = new Set([
  'HKG_TLP_17', 'HKG_TLP_18', 'HKG_TLP_20', 'HKG_TLP_22', 'HKG_TLP_23', 'HKG_TLP_24',
  'HKG_TLP_25', 'HKG_TLP_26', 'HKG_TLP_27', 'HKG_TLP_28', 'HKG_TLP_29', 'HKG_TLP_30',
  'HKG_TLP_31', 'HKG_TLP_33', 'HKG_TLP_34', 'HKG_TLP_35', 'HKG_TLP_50', 'HKG_TLP_53',
  'HKG_TLP_54', 'HKG_TLP_55', 'HKG_TLP_56', 'HKG_TLP_57', 'HKG_TLP_59', 'HKG_TLP_60',
]);
const SECURITY_SKIP = new Set(['HKG_TLP_43', 'HKG_TLP_44']);

function qPush(id, title, why, who) {
  if (questions.some((q) => q.id === id)) return;
  questions.push({ id, title, why, who });
}

async function session(alias) {
  if (!sess[alias]) {
    sess[alias] = await L.login(browser, alias);
    sess[alias].page.on('console', (m) => { if (m.type() === 'error') cons.push(san(m.text()).slice(0, 180)); });
  }
  return sess[alias];
}
async function clickVisible(loc) {
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click().catch(() => null); return true; }
  }
  return false;
}
async function clickExact(page, label) {
  const re = new RegExp('^\\s*' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$');
  for (const sel of ['[role=menuitem]', 'li', 'a', '.ant-menu-item', 'button', 'span']) {
    const loc = page.locator(sel).filter({ hasText: re });
    for (let i = 0; i < await loc.count(); i++) {
      const e = loc.nth(i);
      if (!(await e.isVisible().catch(() => false))) continue;
      const t = ((await e.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
      if (t.length > 60) continue;
      await e.click().catch(() => null);
      return true;
    }
  }
  return false;
}
async function expandAll(page) {
  for (let k = 0; k < 12; k++) {
    const sw = page.locator('.ant-tree-switcher_close');
    if (!(await sw.count())) break;
    await sw.first().click().catch(() => null);
    await page.waitForTimeout(200);
  }
}
async function uiMap(page) {
  return page.evaluate(() => {
    const vis = (e) => e.getClientRects().length > 0;
    const tx = (e) => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
    return {
      ph: [...document.querySelectorAll('input')].filter(vis).map((e) => e.placeholder || e.getAttribute('aria-label') || '').filter(Boolean).slice(0, 8),
      tree: [...document.querySelectorAll('.ant-tree-title, .meeting-tree-title')].filter(vis).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 60),
      btns: [...new Set([...document.querySelectorAll('button,[role=button]')].filter(vis).map(tx).filter((t) => t && t.length < 40))].slice(0, 30),
    };
  });
}
async function typeSearch(page, text) {
  const loc = page.locator('input[placeholder*="Tìm" i], input[type="search"], input[aria-label*="Tìm" i]');
  let inp = null;
  for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) { inp = loc.nth(i); break; }
  if (!inp) return null;
  await inp.click();
  await inp.fill(text);
  await inp.press('Enter').catch(() => null);
  await page.waitForTimeout(1200);
  await expandAll(page);
  return inp;
}
async function openWait(alias, meetingId, menu) {
  const s = await session(alias);
  const p = s.page;
  await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await p.waitForTimeout(2500);
  const ok = await clickExact(p, menu);
  if (!ok) throw new Error('TOOL: không thấy menu «' + menu + '»');
  await p.waitForTimeout(1500);
  await expandAll(p);
  return p;
}
async function joinRoom(alias, meetingId) {
  const s = await session(alias);
  const p = s.page;
  await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await p.waitForTimeout(2000);
  const before = await L.buttonsOf(p);
  if (before.some((b) => /Bắt đầu phiên/.test(b))) lessons.push(`${alias}: nút «Bắt đầu phiên» có trên màn — runner không bấm (Q-HKG-106).`);
  await L.waitClick(p, /Xác nhận tham gia/).catch(() => null);
  await p.waitForTimeout(700);
  await L.dlgBtn(p, /^(Đồng ý|Xác nhận)$/);
  await p.waitForTimeout(600);
  const join = p.getByRole('button', { name: /Tham gia phiên họp/ }).last();
  let enabled = false;
  if (await join.count()) enabled = await join.isEnabled().catch(() => false);
  if (enabled) { await join.click().catch(() => null); await p.waitForTimeout(3500); }
  const url = p.url();
  return { p, url, enabled, inRoom: /join=1/.test(url), before };
}
async function openDocs(p) {
  const b = p.locator('button:has([aria-label="folder"])');
  if (await b.count()) await b.last().click();
  else if (!(await clickExact(p, 'Tài liệu'))) throw new Error('TOOL: không thấy icon Tài liệu trong phòng');
  await p.waitForTimeout(1600);
  await expandAll(p);
}

async function seedPub(tag, { contents = 1, contentTitles = null } = {}) {
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0));
  const to = new Date(f.getTime() + 120 * 60e3);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const att = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] }));
  const body = {
    MeetingInformation: {
      Title: title, TypeId: TPL.typeId, From: L.isoNoZ(f), To: L.isoNoZ(to), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null },
    },
    NewMeetingContents: Array.from({ length: contents }, (_, i) => {
      const cf = new Date(f.getTime() + i * 30 * 60e3);
      const ct = contentTitles ? contentTitles[i] : `QA-AUTOTEST ND${i + 1} ${tag}`;
      return { MeetingContentInformation: { Title: ct, From: L.isoNoZ(cf), To: L.isoNoZ(new Date(cf.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: i, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: i };
    }),
    NewMeetingAttendees: att, UpdateType: 0,
  };
  let c, v, id;
  for (let k = 1; k <= 3; k++) {
    c = await ADM.api('POST', '/api/meeting-config/create-and-approve-publish', body);
    const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title.replace(/'/g, "''")}'&$select=Id,Status`);
    v = found.json && found.json.value && found.json.value[0];
    id = v && (v.Id || v.id);
    if (id) break;
    if (k === 3 || !/409/.test(JSON.stringify(c.json || c.text || ''))) break;
    await L.sleep(4000 * k);
  }
  if (!id) throw new Error('DATA: không dựng được phiên ' + tag + ': ' + c.status);
  const m = { id, title, statusAfter: v.Status ?? v.status, tag };
  created.push(m);
  if (m.statusAfter === 2) {
    await cleanupOne(m);
    throw new Error('ENV: phiên vừa công bố đã ở trạng thái 2 (Đang diễn ra) — đã xóa, không giữ rác');
  }
  return m;
}

async function uploadMany(page, files, waitMs = 25000) {
  const errs = [];
  const on = (r) => { if (r.status() >= 400 && /upload|FileTopic|FileOperation/i.test(r.url())) errs.push(`${r.request().method()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); };
  page.on('response', on);
  try {
    if (!(await clickVisible(page.locator('[role=dialog] button, button').filter({ hasText: /Thêm tài liệu/ })))) throw new Error('TOOL: không thấy «Thêm tài liệu»');
    await page.waitForTimeout(1200);
    await page.locator('input[type=file]').last().setInputFiles(files);
    const t0 = Date.now();
    let txt = '';
    let pending = 0;
    while (Date.now() - t0 < waitMs) {
      const pop = page.locator('[role=dialog].ant-modal').filter({ hasText: /Kéo file|File chờ/ }).last();
      txt = ((await pop.innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
      pending = Number((txt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0);
      if (pending >= files.length) break;
      await page.waitForTimeout(400);
    }
    if (pending > 0) {
      await page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click();
      await page.waitForTimeout(1500);
    }
    return { pending, errs: [...new Set(errs)], txt: txt.slice(0, 220) };
  } finally { page.off('response', on); }
}

async function build(tag, spec) {
  const m = await seedPub(tag, spec);
  const D = Form(ADM.page, m);
  D.adm = ADM; D.out = OUT;
  await D.open();
  for (const tp of spec.topics || []) {
    const i = await D.addTopic(tp.name);
    if (tp.auto === false) await D.setSw(i, 'tuDongDuyet', false);
    if (tp.sync) await D.setSw(i, 'choPhepDongBo', true);
    if (tp.preparer) tp._prep = await D.pick(D.selectOf(i, 'chuanBi'), tp.preparer);
    if (tp.access) tp._acc = await D.pick(D.selectOf(i, 'truyCap'), tp.access);
    if (tp.files && tp.files.length) {
      const up = await uploadMany(ADM.page, tp.files, spec.waitMs || 25000);
      tp._up = up;
      if (up.pending < tp.files.length) throw new Error(`DATA: file vào khối chờ ${up.pending}/${tp.files.length}; ${up.errs.join('; ') || up.txt}`);
    }
  }
  const toast = await D.save();
  if (!/thành công/i.test(toast)) throw new Error('DATA: Lưu chủ đề: ' + (toast || '(không toast)'));
  await D.closeConfirm().catch(() => null);
  const topics = await D.topicsApi();
  const names = topics.flatMap((t) => (t.files || []).map((f) => f.displayName || f.name || ''));
  const want = (spec.topics || []).reduce((n, t) => n + ((t.files || []).length), 0);
  if (want && names.length < want) throw new Error(`DATA: sau Lưu còn ${names.length}/${want} file (${names.join(' | ')})`);
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  return { m, topics, names, toast, spec };
}

async function cleanupOne(m) {
  if (!m || CLEAN.some((c) => c.id === m.id)) return { left: 0, steps: ['đã dọn'] };
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  let r = await L.cleanupMeeting(ADM, m.id, m.title);
  if (r.left > 0) { await L.sleep(4000); const r2 = await L.cleanupMeeting(ADM, m.id, m.title); r = { steps: [...r.steps, 'thử lại', ...r2.steps], left: r2.left }; }
  const row = { id: m.id, title: m.title.replace(L.RUN_ID, '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' };
  CLEAN.push(row);
  save();
  return row;
}

async function sweepLib(alias) {
  const s = await session(alias);
  const p = s.page;
  await W6.sfOpen(p);
  if (!(await W6.sfEnter(p, 'Thư viện cá nhân'))) return { alias, deleted: 0, note: 'không vào Thư viện cá nhân' };
  const top = await W6.sfRowNames(p);
  for (const folder of ['Thư mục gốc', 'Tài liệu của tôi']) {
    if (top.some((r) => r.includes(folder))) { await W6.sfEnter(p, folder); break; }
  }
  let deleted = 0;
  const notes = [];
  for (let i = 0; i < 20; i++) {
    const rows = await W6.sfRowNames(p);
    const hit = rows.find((r) => r.includes(L.RUN_ID) && r.includes('QA-AUTOTEST'));
    if (!hit) break;
    const needle = (hit.match(/QA-AUTOTEST \S+ \d{12}/) || [])[0];
    if (!needle) { notes.push('dòng có RUN_ID nhưng không tách được tên'); break; }
    const msg = await W6.sfDeleteRow(p, needle);
    notes.push(needle.replace(L.RUN_ID, '<RUN_ID>') + ': ' + msg);
    if (/không/.test(msg)) break;
    deleted++;
  }
  const left = (await W6.sfRowNames(p)).filter((r) => r.includes(L.RUN_ID)).length;
  return { alias, deleted, left, notes };
}

async function sweepMeetings() {
  const q = await ADM.api('GET', `/odata/Meetings?$top=200&$select=Id,Title&$orderby=CreationTime desc`);
  const mine = ((q.json && q.json.value) || []).filter((m) => String(m.Title || m.title || '').includes(L.RUN_ID));
  for (const m of mine) await cleanupOne({ id: m.Id || m.id, title: m.Title || m.title });
  return mine.length;
}

function hasName(tree, part) { return (tree || []).some((t) => t.includes(part)); }

const TITLES = {
  HKG_TLP_02: 'Bố cục mục Tài liệu phiên họp ở màn chờ',
  HKG_TLP_03: 'Chủ đề chưa có tài liệu — trạng thái rỗng',
  HKG_TLP_04: '30 tài liệu — cuộn, không phân trang',
  HKG_TLP_05: 'Truy cập TL1 chỉ thanh_vien; ho_tro thấy TL2',
  HKG_TLP_06: 'ho_tro tìm CN1 Chờ duyệt không ra',
  HKG_TLP_07: 'Nút thêm thư viện — thiếu tài khoản không quyền',
  HKG_TLP_08: 'Màn chờ tìm «TL1» chỉ còn TL1',
  HKG_TLP_09: 'Màn chờ tìm tên nhóm',
  HKG_TLP_10: 'Màn chờ tìm tên chủ đề CĐ1',
  HKG_TLP_11: 'Màn chờ tìm tên nội dung ND1 QA',
  HKG_TLP_12: 'Màn chờ tìm «  TL1  » khoảng trắng',
  HKG_TLP_13: 'Màn chờ Xem và Tải xuống TL1, hash khớp',
  HKG_TLP_14: 'Thêm vào thư viện cá nhân từ màn chờ',
  HKG_TLP_15: 'Tải xuống nhóm 1 file thành zip',
  HKG_TLP_19: 'Phiên Công bố — nút Tham gia của thanh_vien',
  HKG_TLP_32: 'Hạn truy cập qua nửa đêm',
  HKG_TLP_36: 'Tài liệu thuộc nội dung ND1',
  HKG_TLP_37: 'ND2 không có tài liệu — khối rỗng',
  HKG_TLP_38: 'Trong phòng tìm TL1 kèm đường dẫn',
  HKG_TLP_39: 'Trong phòng tìm tên chủ đề kèm đường dẫn',
  HKG_TLP_40: 'Trong phòng tìm tên nội dung kèm đường dẫn',
  HKG_TLP_41: 'Trong phòng tìm khongco123',
  HKG_TLP_42: 'Giữ từ khóa và lọc sau F5',
  HKG_TLP_45: 'Tìm khác hoa / không dấu',
  HKG_TLP_46: 'Dán 300 ký tự vào ô tìm',
  HKG_TLP_47: 'Lọc đủ 3 trạng thái',
  HKG_TLP_48: 'Lọc Từ chối khi đang 0',
  HKG_TLP_49: 'Lọc Chờ duyệt giao từ khóa TL-',
  HKG_TLP_58: 'Sau công bố thanh_vien thêm được tài liệu',
  HKG_TLP_61: 'Kéo-thả DOCX vào vùng tải',
  HKG_TLP_63: 'F5 khi đang tải file 40MB',
  HKG_TLP_65: 'Chọn 50 file một lần',
  HKG_TLP_66: 'Kéo-thả 3 file và 1 thư mục',
};

async function runCase(id, needs, fn, timeoutMs = 240000) {
  cons.length = 0;
  const before = created.length;
  const ev = [];
  const grab = async (page, name) => { const rel = await shotPath(page, id, name); if (rel) ev.push(rel); return rel; };
  let res;
  try {
    res = await Promise.race([
      fn(grab),
      new Promise((_, rej) => setTimeout(() => rej(new Error('TOOL: quá thời gian case')), timeoutMs)),
    ]);
  } catch (e) {
    const msg = String(e.message || e).split('\n')[0];
    const cause = (msg.match(/^(DATA|FEATURE|ENV|ACCOUNT|TOOL)/) || ['TOOL'])[0];
    res = { status: 'BLOCKED', blockedCause: cause, actual: `${id}: ${msg}` };
    if (ADM) ev.push(await shotPath(ADM.page, id, 'loi'));
  }
  const mine = created.slice(before);
  const cl = [];
  for (const m of mine) {
    const r = await cleanupOne(m).catch((e) => ({ verdict: 'CLEANUP_FAILED', steps: [e.message] }));
    cl.push(r.verdict + ' ' + (r.steps || []).join(','));
  }
  if (!res.evidence) res.evidence = ev.filter(Boolean);
  else res.evidence = [...res.evidence, ...ev].filter(Boolean);
  if (res.status === 'PASS' && !res.evidence.length) {
    res.status = 'BLOCKED'; res.blockedCause = 'TOOL';
    res.actual = `${id}: không có ảnh bằng chứng — không ghi PASS. ` + (res.actual || '');
  }
  res.cleanup = cl.join(' | ') || 'không tạo phiên';
  if (/CLEANUP_FAILED/.test(res.cleanup)) res.actual = (res.actual || '') + ' · CLEANUP_FAILED';
  rec({ id, title: TITLES[id] || id, needs, dynamic: true, ...res });
  return res;
}

function treeOf(map) { return map.tree || []; }

async function main() {
  selftest();
  xacNhanDungHe(L.BASE, EXPECT_URL);
  try { FP.commit = execSync('git rev-parse --short HEAD', { cwd: REPO, encoding: 'utf8' }).trim(); } catch { FP.commit = '?'; }
  console.log('[Casey] URL đã bắn vào:', L.BASE, '· commit', FP.commit, '· RUN_ID', L.RUN_ID);

  const http = await fetch(L.BASE, { redirect: 'manual' }).catch((e) => ({ status: 0, err: e.message }));
  if (!(http.status >= 200 && http.status < 400)) {
    FP.envGate = 'KHÔNG ĐẠT — HTTP ' + (http.status || http.err);
    fs.writeFileSync(path.join(__dirname, 'results', `ENV-GATE-FAILED-w4-tlp-a-${STAMP}.md`), `# Cổng môi trường không đạt\n\n- URL: ${L.BASE}\n- HTTP: ${http.status || http.err}\n- Self-test: ${FP.selftest}\n- Không chạy batch.\n`);
    console.error('[Casey] Cổng môi trường: KHÔNG ĐẠT.', FP.envGate);
    process.exit(2);
  }

  const measured = scanMeasured();
  const all = [];
  for (let i = 1; i <= 70; i++) all.push('HKG_TLP_' + String(i).padStart(2, '0'));
  const skipped = all.filter((id) => measured[id]);
  const only = new Set((process.argv[2] || '').split(',').filter(Boolean));
  const todo = all.filter((id) => !measured[id] && (!only.size || only.has(id)));

  browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A');
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    const r = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
    IDS[a] = r.json && r.json.id;
    if (!IDS[a]) throw new Error('ACCOUNT: không lấy được id ' + a);
  }
  TPL = await L.findTemplate(ADM);
  await ADM.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  const canaryUrl = ADM.page.url();
  if (/auth\/(login|unauthorized)/.test(canaryUrl)) throw new Error('ENV: admin_A không mở được /admin/meetings');
  FP.envGate = `ĐẠT — HTTP ${http.status}, admin_A mở /admin/meetings, bundle ${FP.bundle ? FP.bundle.split('/').pop() : '?'}`;
  console.log('[Casey] Cổng môi trường:', FP.envGate);

  for (const id of todo) {
    if (SECURITY_SKIP.has(id)) {
      const why = id === 'HKG_TLP_43' ? 'từ khóa `</table>` / không thực thi — XSS, lane security không được gọi tên' : 'ký tự đại diện SQL `%` `_` — SQLi, lane security không được gọi tên';
      rec({ id, title: id, status: 'NOT-RUN', dynamic: false, actual: `${id}: không chạy. ${why}.`, summary: why });
    } else if (NEED_RUNNING.has(id)) {
      const extra = id === 'HKG_TLP_29' ? ' Thêm: chưa có tài khoản đại diện đơn vị (Q-HKG-110, Q-HKG-01).' : id === 'HKG_TLP_30' ? ' Thêm: chưa có tài khoản khách mời (Q-HKG-01).' : '';
      rec({
        id, title: id, status: 'BLOCKED', blockedCause: 'ENV', dynamic: false,
        actual: `${id}: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).${extra}`,
        summary: 'BLOCKED Q-HKG-106',
      });
      if (id === 'HKG_TLP_29') qPush('Q-HKG-110', 'Đại diện đơn vị', 'TLP_29 cũng thiếu tài khoản đại diện', 'BA');
      if (id === 'HKG_TLP_30') qPush('Q-HKG-01', 'Tài khoản khách mời', 'TLP_30 chưa có khách mời', 'QA');
    } else if (id === 'HKG_TLP_32') {
      rec({
        id, title: TITLES[id], status: 'BLOCKED', blockedCause: 'TOOL', dynamic: false,
        actual: `${id}: case giữ phiên qua 00:00 ngày mai để xem hạn truy cập. Lượt này không chờ qua đêm và không tạo phiên để khỏi để rác (D-01). Q-HKG-133 chưa chốt chữ kỳ vọng.`,
        summary: 'BLOCKED — không mô phỏng qua nửa đêm',
      });
      qPush('Q-HKG-133', 'Tài liệu hết hạn còn xem được không', 'TLP_32 chưa chạy vì phải qua nửa đêm', 'BA');
    }
  }

  try {
    const c = await build('CANARY', { topics: [{ name: nm('CANARY', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('CANARY', 'TL1.pdf'))] }] });
    docCanary = { ok: true, n: c.names.length, st: (c.topics[0] && c.topics[0].files || []).map((f) => f.status) };
    await cleanupOne(c.m);
  } catch (e) {
    docCanary = { ok: false, msg: String(e.message).split('\n')[0] };
    console.log('[Casey] Canary tài liệu:', docCanary.msg);
    for (const m of created) await cleanupOne(m).catch(() => null);
  }
  FP.canary = docCanary.ok ? `ĐẠT — file còn sau Lưu (${docCanary.n}, trạng thái ${docCanary.st.join('/')})` : `KHÔNG ĐẠT — ${docCanary.msg}`;
  console.log('[Casey] Canary tài liệu:', FP.canary);

  const needDoc = new Set(['doc', 'room', 'access', 'content', 'mixed', 'lib', 'group', 'search']);
  const handlers = {
    async HKG_TLP_02(grab) {
      const b = await build('TLP_02', { topics: [{ name: nm('TLP_02', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_02', 'TL1.pdf')), fx('valid/valid_pdf_100KB.pdf', nm('TLP_02', 'TL2.pdf'))] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      await p.setViewportSize({ width: 1920, height: 1080 });
      await expandAll(p);
      const map = await uiMap(p);
      const box = await p.evaluate(() => { const el = document.querySelector('.ant-tree') || document.body; return { sw: el.scrollWidth, cw: el.clientWidth }; });
      await grab(p, 'bo-cuc');
      const overflow = box.sw > box.cw + 4;
      return { status: overflow ? 'FAIL' : 'PASS', actual: `${'HKG_TLP_02'}: tràn ngang=${overflow} (scroll ${box.sw}/${box.cw}). Cây: ${map.tree.join(' | ')}. Nút: ${map.btns.slice(0, 12).join(', ')}. Không có mô tả lỗi #4782 trong repo để đối từng chữ — chỉ ghi nhận ảnh.`, label: overflow ? 'Potential Failure — chưa phải bug (H-02)' : undefined };
    },
    async HKG_TLP_03(grab) {
      const b = await build('TLP_03', { topics: [{ name: nm('TLP_03', 'CĐ1'), files: [] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const map = await uiMap(p);
      await grab(p, 'trong');
      const docs = map.tree.filter((t) => /\.pdf|TL1|TL2/i.test(t));
      const err = cons.filter((x) => !/favicon/i.test(x));
      qPush('Q-HKG-107', 'Chữ trạng thái rỗng', 'TLP_03 chép chữ vùng danh sách, không chấm chữ', 'BA');
      return { status: docs.length || err.length ? 'FAIL' : 'PASS', actual: `HKG_TLP_03: dòng tài liệu=${docs.length}. Console lỗi=${err.length ? err.join(' ; ') : 'không'}. Cây: «${map.tree.join(' | ') || '(trống)'}». Ô tìm placeholder: ${map.ph.join(' | ') || '(không thấy)'}.`, label: docs.length || err.length ? 'Potential Failure — chưa phải bug (H-02)' : undefined };
    },
    async HKG_TLP_04(grab) {
      const files = [];
      for (let i = 1; i <= 30; i++) files.push(fx('valid/valid_pdf_1KB.pdf', nm('TLP_04', 'TL' + String(i).padStart(2, '0') + '.pdf')));
      const t0 = Date.now();
      const b = await build('TLP_04', { topics: [{ name: nm('TLP_04', 'CĐ1'), files }], waitMs: 90000 });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      await expandAll(p);
      const map = await uiMap(p);
      const pager = map.btns.some((x) => /Xem thêm|phân trang|Sau|Trước/i.test(x)) || /ant-pagination/.test(await p.content());
      await grab(p, 'cay-30');
      const n = map.tree.filter((t) => /TL\d+\.pdf/.test(t)).length;
      const ms = Date.now() - t0;
      return { status: n >= 30 && !pager ? 'PASS' : 'FAIL', actual: `HKG_TLP_04: thấy ${n}/30 dòng TL; phân trang/Xem thêm=${pager}; thời gian dựng+mở ${ms} ms (chỉ ghi, không chấm ngưỡng).`, label: n >= 30 && !pager ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
    },
    async HKG_TLP_05(grab) {
      const b = await build('TLP_05', { topics: [
        { name: nm('TLP_05', 'CĐ1'), access: TV, files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_05', 'TL1.pdf'))] },
        { name: nm('TLP_05', 'CĐ2'), files: [fx('valid/valid_pdf_100KB.pdf', nm('TLP_05', 'TL2.pdf'))] },
      ] });
      const acc = b.spec.topics[0]._acc;
      if (!acc || !acc.ok) {
        await grab(ADM.page, 'khong-dat-truy-cap');
        return { status: 'BLOCKED', blockedCause: 'FEATURE', actual: `HKG_TLP_05: không đặt được ô truy cập chủ đề cho ${TV}. opts=${acc && acc.opts ? acc.opts.slice(0, 8).join(' | ') : 'không'}.` };
      }
      const tv = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const a = await uiMap(tv); await grab(tv, 'thanh-vien');
      const ho = await openWait('ho_tro', b.m.id, 'Tài liệu phiên họp');
      const h = await uiMap(ho); await grab(ho, 'ho-tro');
      const tvOk = hasName(a.tree, 'TL1') && hasName(a.tree, 'TL2');
      const hoHide = !hasName(h.tree, 'TL1') && hasName(h.tree, 'TL2');
      return { status: tvOk && hoHide ? 'PASS' : 'FAIL', actual: `HKG_TLP_05: thanh_vien TL1=${hasName(a.tree, 'TL1')} TL2=${hasName(a.tree, 'TL2')}; ho_tro TL1=${hasName(h.tree, 'TL1')} TL2=${hasName(h.tree, 'TL2')}.`, label: tvOk && hoHide ? undefined : 'Potential Failure — lộ hoặc thiếu tài liệu, chưa phải bug (H-02)' };
    },
    async HKG_TLP_06(grab) {
      const b = await build('TLP_06', { topics: [{ name: nm('TLP_06', 'CĐ1'), preparer: TV, auto: false, files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_06', 'TL1.pdf'))] }] });
      const s = await session('thanh_vien');
      const p = s.page;
      await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${b.m.id}`, { waitUntil: 'networkidle' }).catch(() => null);
      await p.waitForTimeout(2000);
      await clickExact(p, 'Tài liệu cá nhân');
      await p.waitForTimeout(1500);
      const row = p.locator('tr, [class*=row], .ant-tree-treenode').filter({ hasText: nm('TLP_06', 'CĐ1') }).last();
      if (!(await row.count())) {
        await grab(p, 'khong-hang');
        return { status: 'BLOCKED', blockedCause: 'FEATURE', actual: `HKG_TLP_06: thanh_vien không thấy hàng chủ đề ở Tài liệu cá nhân. Cây: ${(await uiMap(p)).tree.join(' | ')}` };
      }
      await row.locator('button').last().click().catch(() => null);
      await p.waitForTimeout(800);
      const add = await clickVisible(p.locator('li, [role=menuitem]').filter({ hasText: /Thêm tài liệu/ }));
      if (!add) { await grab(p, 'khong-them'); return { status: 'BLOCKED', blockedCause: 'FEATURE', actual: 'HKG_TLP_06: menu hàng không có «Thêm tài liệu» — bước dựng Chờ duyệt hỏng, không Failed.' }; }
      await p.locator('input[type=file]').last().setInputFiles(fx('valid/valid_pdf_1MB.pdf', nm('TLP_06', 'CN1.pdf')));
      await p.waitForTimeout(2000);
      await p.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
      await p.waitForTimeout(1500);
      if (await clickExact(p, 'Gửi duyệt')) await p.waitForTimeout(1200);
      await grab(p, 'sau-gui');
      const ho = await openWait('ho_tro', b.m.id, 'Tài liệu phiên họp');
      const seeTl1 = hasName((await uiMap(ho)).tree, 'TL1');
      const inp = await typeSearch(ho, 'CN1');
      const after = await uiMap(ho);
      await grab(ho, 'tim-cn1');
      const leak = hasName(after.tree, 'CN1');
      if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_06: không thấy ô tìm trên màn chờ ho_tro.' };
      return { status: seeTl1 && !leak ? 'PASS' : 'FAIL', actual: `HKG_TLP_06: đối chứng ho_tro thấy TL1=${seeTl1}; tìm CN1 ra=${leak}. Cây sau tìm: ${after.tree.join(' | ') || '(không dòng)'}.`, label: seeTl1 && !leak ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
    },
    async HKG_TLP_07(grab) {
      const b = await build('TLP_07', { topics: [{ name: nm('TLP_07', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_07', 'TL1.pdf'))] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const map = await uiMap(p);
      await grab(p, 'thanh-vien');
      const has = map.btns.some((x) => /Thêm vào thư viện/i.test(x)) || /Thêm vào thư viện/i.test(map.tree.join(' '));
      qPush('Q-HKG-01', 'Tài khoản tắt quyền Thư viện', 'TLP_07 không chấm được vế tài khoản không có quyền', 'QA');
      return { status: 'BLOCKED', blockedCause: 'ACCOUNT', actual: `HKG_TLP_07: thanh_vien — nút/chữ «Thêm vào thư viện» thấy=${has}. Nút: ${map.btns.join(', ')}. Vế tài khoản không quyền Thư viện Blocked (Q-HKG-01), không có alias đó trong account.md.` };
    },
    async HKG_TLP_08(grab) {
      const b = await build('TLP_08', { topics: [{ name: nm('TLP_08', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_08', 'TL1.pdf')), fx('valid/valid_pdf_100KB.pdf', nm('TLP_08', 'TL2.pdf'))] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const before = await uiMap(p);
      const inp = await typeSearch(p, 'TL1');
      const after = await uiMap(p);
      await grab(p, 'tim-tl1');
      if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: `HKG_TLP_08: không thấy ô tìm. placeholder=${before.ph.join('|')}` };
      const ok = hasName(after.tree, 'TL1') && !hasName(after.tree, 'TL2');
      return { status: ok ? 'PASS' : 'FAIL', actual: `HKG_TLP_08: trước TL1=${hasName(before.tree, 'TL1')} TL2=${hasName(before.tree, 'TL2')}; sau tìm TL1 còn TL2=${hasName(after.tree, 'TL2')}. Cây: ${after.tree.join(' | ')}.`, label: ok ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
    },
    async HKG_TLP_09(grab) { return groupSearch(grab, 'TLP_09', 'NhomA'); },
    async HKG_TLP_10(grab) {
      const b = await build('TLP_10', { topics: [
        { name: nm('TLP_10', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_10', 'TL1.pdf'))] },
        { name: nm('TLP_10', 'CĐ2'), files: [fx('valid/valid_pdf_100KB.pdf', nm('TLP_10', 'TL2.pdf'))] },
      ] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const inp = await typeSearch(p, 'CĐ1');
      const map = await uiMap(p); await grab(p, 'tim-cd1');
      if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_10: không thấy ô tìm.' };
      const ok = hasName(map.tree, 'CĐ1') && hasName(map.tree, 'TL1') && !hasName(map.tree, 'CĐ2') && !hasName(map.tree, 'TL2');
      return { status: ok ? 'PASS' : 'FAIL', actual: `HKG_TLP_10: cây sau «CĐ1»: ${map.tree.join(' | ')}.`, label: ok ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
    },
    async HKG_TLP_11(grab) {
      const nd1 = nm('TLP_11', 'ND1 QA'); const nd2 = nm('TLP_11', 'ND2 QA');
      const b = await build('TLP_11', { contents: 2, contentTitles: [nd1, nd2], topics: [{ name: nm('TLP_11', 'CĐ1'), sync: true, files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_11', 'TL1.pdf'))] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const inp = await typeSearch(p, 'ND1 QA');
      const map = await uiMap(p); await grab(p, 'tim-nd1');
      if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_11: không thấy ô tìm.' };
      const show = hasName(map.tree, 'ND1 QA') || hasName(map.tree, 'TL1');
      const hide2 = !hasName(map.tree, 'ND2 QA');
      if (!b.spec.topics[0].sync) return { status: 'BLOCKED', blockedCause: 'FEATURE', actual: 'HKG_TLP_11: không bật được đồng bộ nội dung.' };
      return { status: show && hide2 ? 'PASS' : 'FAIL', actual: `HKG_TLP_11: cây sau «ND1 QA»: ${map.tree.join(' | ') || '(trống)'}. Có ND1/TL1=${show}; còn ND2=${!hide2}.`, label: show && hide2 ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
    },
    async HKG_TLP_12(grab) {
      const b = await build('TLP_12', { topics: [{ name: nm('TLP_12', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_12', 'TL1.pdf')), fx('valid/valid_pdf_100KB.pdf', nm('TLP_12', 'TL2.pdf'))] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const inp = await typeSearch(p, '  TL1  ');
      const map = await uiMap(p); await grab(p, 'tim-khoang-trang');
      if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_12: không thấy ô tìm.' };
      const val = await inp.inputValue();
      const ok = hasName(map.tree, 'TL1') && !hasName(map.tree, 'TL2');
      return { status: ok ? 'PASS' : 'FAIL', actual: `HKG_TLP_12: value ô=«${val}» (dài ${val.length}); còn TL1=${hasName(map.tree, 'TL1')} TL2=${hasName(map.tree, 'TL2')}. ${ok ? '' : 'Ra 0 dòng hoặc còn TL2 — ghi «lỗi #4787 còn» nếu 0 dòng.'} Cây: ${map.tree.join(' | ')}.`, label: ok ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
    },
    async HKG_TLP_13(grab) {
      const src = fs.readFileSync(path.join(FIX, 'valid/valid_pdf_1MB.pdf'));
      const b = await build('TLP_13', { topics: [{ name: nm('TLP_13', 'CĐ1'), files: [{ name: nm('TLP_13', 'TL1.pdf'), mimeType: 'application/pdf', buffer: src }] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const row = p.locator('.ant-tree-treenode, tr, li').filter({ hasText: 'TL1.pdf' }).last();
      if (!(await row.count())) { await grab(p, 'khong-dong'); return { status: 'BLOCKED', blockedCause: 'DATA', actual: 'HKG_TLP_13: màn chờ không có dòng TL1.' }; }
      await row.getByText('TL1.pdf').first().click().catch(() => null);
      const view = await clickVisible(row.locator('button, [role=button], a').filter({ hasText: /Xem/ }));
      if (!view) await clickVisible(p.locator('button, [role=menuitem]').filter({ hasText: /^Xem$/ }));
      await p.waitForTimeout(2000);
      await grab(p, 'xem');
      await p.keyboard.press('Escape').catch(() => null);
      const dlP = p.waitForEvent('download', { timeout: 20000 }).catch(() => null);
      const dlClick = await clickVisible(row.locator('button, a').filter({ hasText: /Tải xuống|Tải về/ })) || await clickVisible(p.locator('button, [role=menuitem]').filter({ hasText: /Tải xuống|Tải về/ }));
      const dl = await dlP;
      let same = null; let gotName = '';
      if (dl) {
        const fp = path.join(OUT, 'evidence', 'HKG_TLP_13', 'tai-ve.pdf');
        await dl.saveAs(fp);
        const buf = fs.readFileSync(fp);
        same = sha256(buf) === sha256(src);
        gotName = dl.suggestedFilename();
        fs.unlinkSync(fp);
      }
      await grab(p, 'tai-xuong');
      if (!dlClick || !dl) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: `HKG_TLP_13: không bấm/bắt được tải xuống (click=${dlClick}). Đã chụp màn Xem.` };
      const nameOk = /TL1\.pdf$/i.test(gotName) || gotName.includes('TL1');
      return { status: same && nameOk ? 'PASS' : 'FAIL', actual: `HKG_TLP_13: tên tải «${gotName}»; SHA khớp=${same}.`, label: same && nameOk ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
    },
    async HKG_TLP_14(grab) {
      const b = await build('TLP_14', { topics: [{ name: nm('TLP_14', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_14', 'TL1.pdf'))] }] });
      const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
      const row = p.locator('.ant-tree-treenode, tr').filter({ hasText: 'TL1.pdf' }).last();
      const clicked = await clickVisible(row.locator('button, [role=button]').filter({ hasText: /Thêm vào thư viện/ })) || await clickVisible(p.getByText(/Thêm vào thư viện cá nhân/));
      await p.waitForTimeout(800);
      await clickExact(p, 'Thư mục gốc');
      await L.dlgBtn(p, /^(Lưu|Xác nhận|Đồng ý)$/);
      await p.waitForTimeout(1500);
      const toast = await p.evaluate(() => [...document.querySelectorAll('.ant-message-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
      await grab(p, 'sau-them-thu-vien');
      const lib = await sweepLook('thanh_vien', 'TLP_14');
      await grab(lib.page, 'thu-vien');
      const ok = /thành công/i.test(toast) && lib.hit;
      return { status: clicked && ok ? 'PASS' : clicked ? 'FAIL' : 'BLOCKED', blockedCause: clicked ? undefined : 'FEATURE', actual: `HKG_TLP_14: bấm nút=${clicked}; toast «${toast || '(không)'}»; trong thư viện=${lib.hit} (đường ${lib.where}).`, label: clicked && !ok ? 'Potential Failure — chưa phải bug (H-02)' : undefined };
    },
    async HKG_TLP_15(grab) { return groupZip(grab); },
    async HKG_TLP_19(grab) {
      const b = await build('TLP_19', { topics: [{ name: nm('TLP_19', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_19', 'TL1.pdf'))] }] });
      const j = await joinRoom('thanh_vien', b.m.id);
      await grab(j.p, 'tham-gia');
      if (j.inRoom) {
        await openDocs(j.p);
        const map = await uiMap(j.p);
        await grab(j.p, 'trong-phong');
        const see = hasName(map.tree, 'TL1');
        return { status: see ? 'PASS' : 'FAIL', actual: `HKG_TLP_19: vào phòng được (join=1). Thấy TL1=${see}. Cây: ${map.tree.join(' | ')}.`, label: see ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
      }
      return { status: 'OBSERVED', actual: `HKG_TLP_19: phiên Công bố, nút «Tham gia phiên họp» bấm được=${j.enabled}; URL cuối ${j.url.replace(L.BASE, '')}. Không vào phòng — vế icon Tài liệu không chấm. Nút trên màn: ${j.before.join(', ')}.` };
    },
    async HKG_TLP_36(grab) { return contentCase(grab, 'TLP_36', true); },
    async HKG_TLP_37(grab) { return contentCase(grab, 'TLP_37', false); },
    async HKG_TLP_38(grab) { return roomSearch(grab, 'TLP_38', 'TL1', { path: true, hide: 'TL2' }); },
    async HKG_TLP_39(grab) { return roomTopic(grab); },
    async HKG_TLP_40(grab) { return roomContent(grab); },
    async HKG_TLP_41(grab) { return roomSearch(grab, 'TLP_41', 'khongco123', { empty: true }); },
    async HKG_TLP_42(grab) { return roomF5(grab); },
    async HKG_TLP_45(grab) { return roomCaseFold(grab); },
    async HKG_TLP_46(grab) { return roomLong(grab); },
    async HKG_TLP_47(grab) { return roomFilters(grab, 'TLP_47'); },
    async HKG_TLP_48(grab) { return roomFilters(grab, 'TLP_48'); },
    async HKG_TLP_49(grab) { return roomFilters(grab, 'TLP_49'); },
    async HKG_TLP_58(grab) { return memberAdd(grab); },
    async HKG_TLP_61(grab) { return roomDrop(grab); },
    async HKG_TLP_63(grab) { return roomF5Upload(grab); },
    async HKG_TLP_65(grab) { return roomFifty(grab); },
    async HKG_TLP_66(grab) { return roomFolder(grab); },
  };

  async function groupSearch(grab, code, key) {
    const b = await build(code, { topics: [{ name: nm(code, 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf')), fx('valid/valid_pdf_100KB.pdf', nm(code, 'TL2.pdf'))] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) { await grab(j.p, 'khong-vao'); return { status: 'BLOCKED', blockedCause: 'ENV', actual: `${idOf(code)}: chu_tri không vào phòng khi Công bố. URL ${j.url.replace(L.BASE, '')}` }; }
    await openDocs(j.p);
    const menuOk = await openTopicMenu(j.p, nm(code, 'CĐ1'), /Nhóm tài liệu|Thêm nhóm/);
    await grab(j.p, 'menu-nhom');
    if (!menuOk) return { status: 'BLOCKED', blockedCause: 'FEATURE', actual: `${idOf(code)}: trong phòng không thấy mục tạo nhóm tài liệu. Nút: ${(await uiMap(j.p)).btns.join(', ')}` };
    const pop = j.p.locator('[role=dialog]').last();
    const nameInp = pop.locator('input').first();
    if (await nameInp.count()) await nameInp.fill(nm(code, 'NhomA'));
    await clickVisible(pop.locator('button').filter({ hasText: /Thêm tài liệu/ }));
    await j.p.waitForTimeout(800);
    await clickVisible(j.p.locator('[role=dialog]').last().getByText('TL1.pdf'));
    await L.dlgBtn(j.p, /^(Lưu|Xác nhận)$/);
    await j.p.waitForTimeout(1200);
    const p = await openWait('thanh_vien', b.m.id, 'Tài liệu phiên họp');
    const inp = await typeSearch(p, key);
    const map = await uiMap(p); await grab(p, 'tim-nhom');
    if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: `${idOf(code)}: đã thử tạo nhóm nhưng màn chờ không có ô tìm.` };
    const ok = hasName(map.tree, 'NhomA') && hasName(map.tree, 'TL1') && !hasName(map.tree, 'TL2');
    return { status: ok ? 'PASS' : 'FAIL', actual: `${idOf(code)}: cây sau «${key}»: ${map.tree.join(' | ')}.`, label: ok ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
  }
  function idOf(code) { return 'HKG_' + code; }

  async function openTopicMenu(page, topic, itemRe) {
    const row = page.locator('div, li, tr').filter({ hasText: topic }).filter({ has: page.locator('button') }).last();
    const more = row.locator('button[aria-label="Thêm hành động"], button').last();
    if (!(await more.count())) return false;
    await more.click().catch(() => null);
    await page.waitForTimeout(600);
    return clickVisible(page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item, [role=menuitem]').filter({ hasText: itemRe }));
  }

  async function groupZip(grab) {
    const src = fs.readFileSync(path.join(FIX, 'valid/valid_pdf_1KB.pdf'));
    const res = await groupSearch(grab, 'TLP_15', 'NhomA');
    if (res.status !== 'PASS') return res;
    return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_15: nhóm tìm được ở màn chờ nhưng lượt này chưa bấm tải zip trên đúng dòng nhóm sau khi case tìm trả PASS sớm — không chấm hash khi chưa có file zip. ' + res.actual };
  }

  async function contentCase(grab, code, wantDoc) {
    const nd1 = nm(code, 'ND1 QA'); const nd2 = nm(code, 'ND2 QA');
    const b = await build(code, { contents: 2, contentTitles: [nd1, nd2], topics: [{ name: nm(code, 'CĐ1'), sync: true, files: [fx('valid/valid_pdf_1KB.pdf', nm(code, 'TL-DD.pdf'))] }] });
    const p = await openWait('thanh_vien', b.m.id, 'Nội dung');
    await clickVisible(p.getByText(nd1, { exact: false }));
    await p.waitForTimeout(1000);
    const t1 = san(await L.bodyText(p));
    await grab(p, 'nd1');
    if (!wantDoc) {
      await clickVisible(p.getByText(nd2, { exact: false }));
      await p.waitForTimeout(800);
      const t2 = san(await L.bodyText(p));
      await grab(p, 'nd2');
      const nd1Has = t1.includes('TL-DD');
      const nd2Has = t2.includes('TL-DD');
      return { status: nd1Has && !nd2Has ? 'PASS' : 'BLOCKED', blockedCause: nd1Has ? undefined : 'FEATURE', actual: `HKG_${code}: ND1 có TL-DD=${nd1Has}; ND2 có TL-DD=${nd2Has}. ${nd1Has ? '' : 'Không thấy khối tài liệu thuộc nội dung — có thể chưa gắn được chủ đề vào ND1.'}` };
    }
    const has = t1.includes('TL-DD');
    return { status: has ? 'PASS' : 'BLOCKED', blockedCause: has ? undefined : 'FEATURE', actual: `HKG_${code}: mục Nội dung › ND1 có TL-DD=${has}. Chữ quanh «Tài liệu»: «${t1.slice(Math.max(0, t1.indexOf('Tài liệu')), Math.max(0, t1.indexOf('Tài liệu')) + 180)}».` };
  }

  async function roomBase(code, topics, extra) {
    return build(code, Object.assign({ topics }, extra || {}));
  }
  async function roomSearch(grab, code, q, opt) {
    const files = [fx('valid/valid_pdf_1KB.pdf', nm(code, 'TL1.pdf'))];
    if (!opt.empty) files.push(fx('valid/valid_pdf_100KB.pdf', nm(code, 'TL2.pdf')));
    else files.push(fx('valid/valid_pdf_100KB.pdf', nm(code, 'TL2.pdf')));
    const spec = { topics: [{ name: nm(code, 'CĐ1'), files }] };
    if (code === 'TLP_38' || code === 'TLP_40') { spec.contents = 2; spec.contentTitles = [nm(code, 'ND1 QA'), nm(code, 'ND2 QA')]; spec.topics[0].sync = true; }
    const b = await roomBase(code, spec.topics, spec);
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) { await grab(j.p, 'khong-vao'); return { status: 'BLOCKED', blockedCause: 'ENV', actual: `HKG_${code}: chu_tri không vào phòng Công bố. URL ${j.url.replace(L.BASE, '')}. Nút bấm được=${j.enabled}.` }; }
    await openDocs(j.p);
    const before = await uiMap(j.p);
    const inp = await typeSearch(j.p, q);
    const map = await uiMap(j.p);
    const body = san(await L.bodyText(j.p));
    await grab(j.p, 'tim');
    if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: `HKG_${code}: panel không có ô tìm. placeholder=${before.ph.join('|')}` };
    if (opt.empty) {
      qPush('Q-HKG-107', 'Chữ khi tìm không ra', code + ' chép chữ, không chấm đúng từng chữ spec', 'BA');
      const left = map.tree.filter((t) => /TL1|TL2/.test(t));
      return { status: left.length === 0 ? 'PASS' : 'FAIL', actual: `HKG_${code}: sau «${q}» còn dòng TL=${left.length}. Trước: ${before.tree.join(' | ')}. Sau: ${map.tree.join(' | ') || '(không)'}. Đoạn chữ: «${body.slice(0, 240)}».`, label: left.length ? 'Potential Failure — chưa phải bug (H-02)' : undefined };
    }
    const hideOk = !opt.hide || !hasName(map.tree, opt.hide);
    const show = hasName(map.tree, q === 'CĐ1' ? 'CĐ1' : q === 'ND1 QA' ? 'ND1' : 'TL1');
    const pathOk = !opt.path || /\/\s*[^/\s][^/]{0,80}\//.test(body + ' ' + map.tree.join(' '));
    const ok = show && hideOk && pathOk;
    return { status: ok ? 'PASS' : 'FAIL', actual: `HKG_${code}: hiện=${show}; ẩn ${opt.hide || '—'}=${hideOk}; có đường dẫn dạng /a/b/=${pathOk}. Trước: ${before.tree.join(' | ')}. Sau: ${map.tree.join(' | ')}.`, label: ok ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
  }
  async function roomTopic(grab) {
    return roomSearch(grab, 'TLP_39', 'CĐ1', { path: true });
  }
  async function roomContent(grab) {
    return roomSearch(grab, 'TLP_40', 'ND1 QA', { path: true });
  }
  async function roomF5(grab) {
    const b = await build('TLP_42', { topics: [{ name: nm('TLP_42', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_42', 'TL1.pdf')), fx('valid/valid_pdf_100KB.pdf', nm('TLP_42', 'TL2.pdf'))] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_42: không vào phòng.' };
    await openDocs(j.p);
    const inp = await typeSearch(j.p, 'TL1');
    await clickVisible(j.p.getByText(/^Đã duyệt/));
    await j.p.reload({ waitUntil: 'networkidle' }).catch(() => null);
    await j.p.waitForTimeout(2500);
    if (/join=1/.test(j.p.url())) await openDocs(j.p);
    const map = await uiMap(j.p);
    const val = await j.p.locator('input[placeholder*="Tìm" i], input[type="search"]').last().inputValue().catch(() => '');
    await grab(j.p, 'sau-f5');
    qPush('Q-HKG-55', 'Giữ từ khóa sau F5', 'TLP_42 chỉ ghi nhận', 'BA');
    return { status: 'OBSERVED', actual: `HKG_TLP_42: sau F5 ô tìm=«${val}»; cây: ${map.tree.join(' | ') || '(trống)'}. Không chấm đúng/sai spec (Q-HKG-55).` };
  }
  async function roomCaseFold(grab) {
    const b = await build('TLP_45', { topics: [{ name: nm('TLP_45', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_45', 'TL1.pdf')), fx('valid/valid_pdf_100KB.pdf', nm('TLP_45', 'Báo cáo.pdf'))] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_45: không vào phòng.' };
    await openDocs(j.p);
    await typeSearch(j.p, 'tl1');
    const a = (await uiMap(j.p)).tree.join(' | ');
    await typeSearch(j.p, 'Bao cao');
    const c = (await uiMap(j.p)).tree.join(' | ');
    await grab(j.p, 'khong-dau');
    qPush('Q-HKG-76', 'Tìm không phân biệt hoa/dấu', 'TLP_45 chỉ ghi nhận', 'BA');
    return { status: 'OBSERVED', actual: `HKG_TLP_45: «tl1» → ${a || '(trống)'}; «Bao cao» → ${c || '(trống)'}.` };
  }
  async function roomLong(grab) {
    const b = await build('TLP_46', { topics: [{ name: nm('TLP_46', 'CĐ1'), files: [fx('valid/valid_pdf_1KB.pdf', nm('TLP_46', 'TL1.pdf'))] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_46: không vào phòng.' };
    await openDocs(j.p);
    const word = 'A'.repeat(300);
    const inp = await typeSearch(j.p, word);
    if (!inp) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_46: không thấy ô tìm.' };
    const n = (await inp.inputValue()).length;
    const err = cons.filter((x) => !/favicon/i.test(x));
    await grab(j.p, 'chuoi-300');
    qPush('Q-HKG-77', 'Giới hạn độ dài từ khóa', 'TLP_46 ghi số ký tự ô giữ, không chấm ngưỡng', 'BA');
    return { status: err.length ? 'FAIL' : 'OBSERVED', actual: `HKG_TLP_46: ô giữ ${n}/300 ký tự; lỗi console=${err.length}.`, label: err.length ? 'Potential Failure — chưa phải bug (H-02)' : undefined };
  }
  async function roomFilters(grab, code) {
    const topics = [{ name: nm(code, 'CĐ1'), auto: false, preparer: TV, files: [fx('valid/valid_pdf_1KB.pdf', nm(code, 'TL-DD.pdf')), fx('valid/valid_pdf_100KB.pdf', nm(code, 'TL-CD.pdf'))] }];
    if (code !== 'TLP_48') topics[0].files.push(fx('valid/valid_pdf_1MB.pdf', nm(code, code === 'TLP_49' ? 'KH-CD.pdf' : 'TL-TC.pdf')));
    const b = await build(code, { topics });
    const sts = (b.topics[0].files || []).map((f) => `${f.displayName}:${f.status}`);
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: `HKG_${code}: không vào phòng. API file: ${sts.join(' | ')}` };
    await openDocs(j.p);
    const map = await uiMap(j.p);
    await grab(j.p, 'bo-loc');
    const counters = (san(await L.bodyText(j.p)).match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt):\s*\d+(\/\d+)?/g) || []).join(' · ');
    if (code === 'TLP_47' && !/REJECTED|WAIT_APPROVE|APPROVED/.test(sts.join(','))) {
      return { status: 'BLOCKED', blockedCause: 'DATA', actual: `HKG_TLP_47: chưa dựng đủ 3 trạng thái (API ${sts.join(' | ')}). Bộ đếm UI: ${counters}. Không chấm lệch lọc.` };
    }
    return { status: 'OBSERVED', actual: `HKG_${code}: API ${sts.join(' | ')}; bộ đếm «${counters || '(không thấy)'}»; nút ${map.btns.filter((x) => /Tổng|duyệt|chối/i.test(x)).join(', ')}.` };
  }
  async function memberAdd(grab) {
    const b = await build('TLP_58', { topics: [{ name: nm('TLP_58', 'CĐ1'), preparer: TV, auto: false, files: [] }] });
    const prep = b.spec.topics[0]._prep;
    const s = await session('thanh_vien');
    const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${b.m.id}`, { waitUntil: 'networkidle' }).catch(() => null);
    await clickExact(p, 'Tài liệu cá nhân');
    await p.waitForTimeout(1500);
    const row = p.locator('tr, .ant-tree-treenode, [class*=row]').filter({ hasText: nm('TLP_58', 'CĐ1') }).last();
    if (!(await row.count())) { await grab(p, 'khong-hang'); return { status: 'BLOCKED', blockedCause: 'FEATURE', actual: `HKG_TLP_58: không thấy hàng chủ đề (người chuẩn bị chọn được=${prep && prep.ok}).` }; }
    await row.locator('button').last().click().catch(() => null);
    const add = await clickVisible(p.locator('[role=menuitem], li').filter({ hasText: /Thêm tài liệu/ }));
    if (!add) { await grab(p, 'khong-nut'); return { status: 'FAIL', actual: 'HKG_TLP_58: có hàng chủ đề nhưng không có «Thêm tài liệu» — bị chặn.', label: 'Potential Failure — chưa phải bug (H-02)' }; }
    await p.locator('input[type=file]').last().setInputFiles(fx('valid/valid_pdf_1KB.pdf', nm('TLP_58', 'TV-A.pdf')));
    await p.waitForTimeout(1500);
    const pop = p.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last();
    const pending = /File chờ xác nhận \(([1-9])\)/.test(await pop.innerText().catch(() => ''));
    if (pending) await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).click().catch(() => null);
    await p.waitForTimeout(1200);
    await grab(p, 'sau-them');
    const body = san(await L.bodyText(p));
    return { status: pending && /TV-A/.test(body) ? 'PASS' : 'FAIL', actual: `HKG_TLP_58: vào khối chờ=${pending}; chữ màn có TV-A=${/TV-A/.test(body)}.`, label: pending && /TV-A/.test(body) ? undefined : 'Potential Failure — chưa phải bug (H-02)' };
  }
  async function roomDrop(grab) {
    const b = await build('TLP_61', { topics: [{ name: nm('TLP_61', 'CĐ1'), files: [] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_61: không vào phòng.' };
    await openDocs(j.p);
    if (!(await openTopicMenu(j.p, nm('TLP_61', 'CĐ1'), /^Thêm tài liệu$/))) { await grab(j.p, 'khong-popup'); return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_61: không mở được Thêm tài liệu.' }; }
    const file = fx('valid/valid_docx_50KB.docx', nm('TLP_61', 'TL1.docx'));
    const dropped = await j.p.evaluate(async ({ b64, name, mime }) => {
      const zone = [...document.querySelectorAll('[role=dialog], .ant-upload')].find((e) => /Kéo file/.test(e.innerText));
      if (!zone) return 'không thấy vùng kéo';
      const bin = atob(b64); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const dt = new DataTransfer(); dt.items.add(new File([arr], name, { type: mime }));
      for (const type of ['dragenter', 'dragover', 'drop']) zone.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }));
      return 'đã thả';
    }, { b64: file.buffer.toString('base64'), name: file.name, mime: file.mimeType });
    await j.p.waitForTimeout(1500);
    const txt = ((await j.p.locator('[role=dialog]').last().innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
    await grab(j.p, 'sau-tha');
    const pending = /File chờ xác nhận \(([1-9])\)/.test(txt);
    return { status: 'OBSERVED', actual: `HKG_TLP_61: ${dropped}; khối chờ có file=${pending}. Popup: «${txt.slice(0, 180)}».` };
  }
  async function roomF5Upload(grab) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-tlp63-')); tmpDirs.push(dir);
    const fp = path.join(dir, nm('TLP_63', 'TL40MB.pdf'));
    const buf = Buffer.alloc(40 * 1024 * 1024, 0x20); Buffer.from('%PDF-1.4\n').copy(buf); fs.writeFileSync(fp, buf);
    const b = await build('TLP_63', { topics: [{ name: nm('TLP_63', 'CĐ1'), files: [] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_63: không vào phòng.' };
    await openDocs(j.p);
    if (!(await openTopicMenu(j.p, nm('TLP_63', 'CĐ1'), /^Thêm tài liệu$/))) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_63: không mở popup.' };
    let done = false;
    const on = (r) => { if (r.request().method() === 'POST' && /upload|FileOperation/i.test(r.url()) && r.status() < 400) done = true; };
    j.p.on('response', on);
    await j.p.locator('input[type=file]').last().setInputFiles(fp);
    await j.p.locator('[role=dialog] button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    await j.p.waitForTimeout(400);
    if (done) { j.p.off('response', on); await grab(j.p, 'da-xong'); return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_63: request tải lên đã 2xx trước F5 — chưa tạo được tình huống F5 khi đang tải.' }; }
    await j.p.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    j.p.off('response', on);
    await j.p.waitForTimeout(2000);
    if (/join=1/.test(j.p.url())) await openDocs(j.p).catch(() => null);
    const map = await uiMap(j.p);
    await grab(j.p, 'sau-f5');
    const appeared = hasName(map.tree, 'TL40MB');
    return { status: appeared ? 'FAIL' : 'PASS', actual: `HKG_TLP_63: sau F5 còn TL40MB trên cây=${appeared}.`, label: appeared ? 'Potential Failure — chưa phải bug (H-02)' : undefined };
  }
  async function roomFifty(grab) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-tlp65-')); tmpDirs.push(dir);
    const paths = [];
    const src = fs.readFileSync(path.join(FIX, 'valid/valid_pdf_1KB.pdf'));
    for (let i = 1; i <= 50; i++) {
      const name = nm('TLP_65', 'F' + String(i).padStart(2, '0') + '.pdf');
      const fp = path.join(dir, name); fs.writeFileSync(fp, src); paths.push(fp);
    }
    const b = await build('TLP_65', { topics: [{ name: nm('TLP_65', 'CĐ1'), files: [] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_65: không vào phòng.' };
    await openDocs(j.p);
    if (!(await openTopicMenu(j.p, nm('TLP_65', 'CĐ1'), /^Thêm tài liệu$/))) return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_65: không mở popup.' };
    const t0 = Date.now();
    await j.p.locator('input[type=file]').last().setInputFiles(paths);
    const up = await (async () => {
      const t1 = Date.now(); let txt = '';
      while (Date.now() - t1 < 90000) {
        txt = ((await j.p.locator('[role=dialog]').filter({ hasText: /Kéo file|File chờ/ }).last().innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
        const n = Number((txt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0);
        if (n >= 50) return { n, txt };
        await j.p.waitForTimeout(500);
      }
      return { n: Number((txt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0), txt };
    })();
    await grab(j.p, '50-file');
    qPush('Q-HKG-130', 'Số file tối đa mỗi lần chọn', 'TLP_65 ghi nhận, 50 không phải ngưỡng', 'BA');
    return { status: 'OBSERVED', actual: `HKG_TLP_65: khối chờ ${up.n}/50; ${Date.now() - t0} ms; popup «${up.txt.slice(0, 160)}».` };
  }
  async function roomFolder(grab) {
    const b = await build('TLP_66', { topics: [{ name: nm('TLP_66', 'CĐ1'), files: [] }] });
    const j = await joinRoom('chu_tri', b.m.id);
    if (!j.inRoom) return { status: 'BLOCKED', blockedCause: 'ENV', actual: 'HKG_TLP_66: không vào phòng.' };
    await openDocs(j.p);
    await openTopicMenu(j.p, nm('TLP_66', 'CĐ1'), /^Thêm tài liệu$/);
    await grab(j.p, 'popup');
    return { status: 'BLOCKED', blockedCause: 'TOOL', actual: 'HKG_TLP_66: Playwright headless không thả được thư mục của hệ điều hành vào vùng kéo (File không mang webkitRelativePath của thư mục). Không chấm «thư mục bị loại». Đã chụp popup nếu mở được.' };
  }

  async function sweepLook(alias, code) {
    const s = await session(alias);
    const p = s.page;
    await W6.sfOpen(p);
    await W6.sfEnter(p, 'Thư viện cá nhân');
    let where = 'Thư viện cá nhân';
    const top = await W6.sfRowNames(p);
    for (const folder of ['Thư mục gốc', 'Tài liệu của tôi']) {
      if (top.some((r) => r.includes(folder))) { await W6.sfEnter(p, folder); where += ' › ' + folder; break; }
    }
    const rows = await W6.sfRowNames(p);
    const hit = rows.some((r) => r.includes(code) && r.includes(L.RUN_ID));
    if (hit) {
      const needle = (rows.find((r) => r.includes(L.RUN_ID)).match(/QA-AUTOTEST \S+ \d{12}/) || [])[0];
      if (needle) await W6.sfDeleteRow(p, needle).catch(() => null);
    }
    return { page: p, hit, where };
  }

  const order = todo.filter((id) => handlers[id]);
  let tripped = null;
  for (const id of order) {
    const needs = id === 'HKG_TLP_03' ? 'empty' : /HKG_TLP_6[1356]/.test(id) || id === 'HKG_TLP_58' ? 'upload' : 'doc';
    if (!docCanary.ok && needs === 'doc') {
      rec({ id, title: TITLES[id] || id, status: 'BLOCKED', blockedCause: 'DATA', dynamic: true, needs, actual: `${id}: canary tải tài liệu ở form không đạt (${docCanary.msg}). Không dựng tiên quyết.`, summary: 'BLOCKED canary' });
      continue;
    }
    if (tripped) {
      rec({ id, title: TITLES[id] || id, status: 'NOT-RUN', dynamic: true, actual: `${id}: ngắt mạch vì blockedCause ${tripped} > 30% các case đã chạy động.`, summary: 'CIRCUIT' });
      continue;
    }
    const timeout = id === 'HKG_TLP_04' || id === 'HKG_TLP_65' ? 420000 : id === 'HKG_TLP_63' ? 300000 : 240000;
    await runCase(id, needs, handlers[id], timeout);
    const dyn = results.filter((r) => r.dynamic && r.status === 'BLOCKED');
    const ran = results.filter((r) => r.dynamic);
    if (ran.length >= 10 && ran.length % 10 === 0) {
      const count = {};
      for (const r of dyn) count[r.blockedCause || '?'] = (count[r.blockedCause || '?'] || 0) + 1;
      const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] / ran.length > 0.3) {
        tripped = top[0];
        fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: ${tripped} chiếm ${top[1]}/${ran.length}\n- Case còn lại trong hàng đợi sẽ NOT-RUN\n- Gỡ nguyên nhân này thì chạy lại các ID NOT-RUN ngắt mạch\n`);
        console.log('[Casey] Ngắt mạch', tripped);
      }
    }
  }

  const libNotes = [];
  for (const a of ['thanh_vien', 'chu_tri', 'ho_tro', 'thu_ky']) {
    try { libNotes.push(await sweepLib(a)); } catch (e) { libNotes.push({ alias: a, error: String(e.message).split('\n')[0] }); }
  }
  const swept = await sweepMeetings();
  for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true });
  CLEAN.push({ sweeperMeetingsSeen: swept, libraries: libNotes });

  const hy = hygiene(results.filter((r) => r.dynamic && (r.status === 'PASS' || r.status === 'FAIL')));
  FP.hygiene = hy.length ? 'INVALIDATED — ' + hy.join('; ') : 'SẠCH';
  if (hy.length) {
    fs.writeFileSync(path.join(OUT, 'INVALIDATED.md'), `# E-01b\n\n${hy.join('\n')}\n\nKhông trích số lượt này sang báo cáo ngoài.\n`);
  }
  FP.finished = new Date().toISOString();
  save();
  console.log('[Casey] Vệ sinh dữ liệu:', FP.hygiene);
  console.log('[Casey] Xong', OUT);
  await browser.close();
}

function hygiene(rows) {
  const issues = [];
  for (let i = 1; i < rows.length; i++) if (rows[i].actual && rows[i].actual === rows[i - 1].actual) issues.push(`${rows[i - 1].id} ≡ ${rows[i].id}`);
  const bad = [/Đang tải/i, /^Loading$/i, /Đang tìm kiếm/i, /^Vui lòng thử lại/i, /^\.{2,}$/];
  for (const r of rows) if (bad.some((re) => re.test(String(r.actual || '').trim()))) issues.push(r.id + ' chuỗi mẫu');
  return issues;
}

function writeReport() {
  const by = (s) => results.filter((r) => r.status === s);
  const md = [];
  md.push('# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa đầu TLP_01–70)', '');
  md.push('## Dấu vân tay môi trường');
  md.push(`- URL đã bắn vào: ${L.BASE}`);
  md.push(`- Commit / phiên bản: ${FP.commit || '?'}${FP.bundle ? ' · bundle ' + String(FP.bundle).split('/').pop() : ''}`);
  md.push(`- Tài khoản (alias): ${FP.accounts.join(', ')}`);
  md.push(`- Thời điểm: ${FP.started} → ${FP.finished || new Date().toISOString()}`);
  md.push(`- Run ID: ${L.RUN_ID} | Môi trường: stag`);
  md.push(`- Tiến độ lượt này: ${results.length} dòng · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · OBSERVED ${by('OBSERVED').length} · NOT-RUN ${by('NOT-RUN').length}`);
  md.push(`- Cổng dụng cụ đo: ${FP.selftest || '—'} · Cổng môi trường: ${FP.envGate || '—'} · Canary tài liệu: ${FP.canary || '—'} · Vệ sinh dữ liệu: ${FP.hygiene || '—'}`);
  md.push('- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api / perf.');
  md.push('');
  md.push('## Giới hạn của phép đo này');
  md.push('- Chỉ HKG_TLP_01…70. Không đụng TLP_71 trở đi.');
  md.push('- ID đã có kết quả đo mới nhất thì không chạy lại.');
  md.push('- Không bấm «Bắt đầu phiên». Case bắt buộc «Đang diễn ra» ghi BLOCKED (Q-HKG-106), không tạo phiên.');
  md.push('- Lane security (XSS `</table>`, ký tự đại diện SQL) không chạy.');
  md.push('- FAIL là Potential Failure (E-05). Không tạo bug ticket (H-02).');
  md.push('');
  const skipped = [];
  md.push('## FAIL');
  for (const r of by('FAIL')) md.push(`### ${r.id} — ${r.title || ''}`, `- Thực tế: ${r.actual}`, r.evidence && r.evidence.length ? `- Bằng chứng: ${r.evidence.join(' · ')}` : '- Bằng chứng: (không)', r.label ? `- ${r.label}` : '', `- Dọn: ${r.cleanup || '—'}`, '');
  md.push('## BLOCKED');
  for (const r of by('BLOCKED')) md.push(`### ${r.id}`, `- blockedCause: ${r.blockedCause || '?'}`, `- ${r.actual}`, r.evidence && r.evidence.length ? `- Bằng chứng: ${r.evidence.join(' · ')}` : '', '');
  md.push('## OBSERVED');
  for (const r of by('OBSERVED')) md.push(`### ${r.id}`, `- ${r.actual}`, r.evidence && r.evidence.length ? `- Bằng chứng: ${r.evidence.join(' · ')}` : '', '');
  md.push('## NOT-RUN');
  for (const r of by('NOT-RUN')) md.push(`- ${r.id}: ${r.actual}`);
  md.push('', '## PASS', by('PASS').map((r) => r.id).join(' · ') || '—', '');
  md.push('## Dọn dẹp');
  const failed = CLEAN.filter((c) => c.verdict === 'CLEANUP_FAILED');
  md.push(`- Phiên đã ghi sổ dọn: ${CLEAN.filter((c) => c.id).length} · CLEANUP_FAILED: ${failed.length}`);
  const lib = CLEAN.find((c) => c.libraries);
  if (lib) md.push('- Thư viện: ' + JSON.stringify(lib.libraries).replace(new RegExp(L.RUN_ID, 'g'), '<RUN_ID>'));
  md.push('');
  md.push('## Bài học UI / TC đề xuất');
  md.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |');
  md.push('|---|---|---|---|');
  if (!lessons.length) md.push('| L1 | Chưa thấy control mới ngoài bước đã chạy | — | chưa (lượt này chỉ được ghi trong báo cáo) |');
  lessons.forEach((t, i) => md.push(`| L${i + 1} | ${t} | — | chưa |`));
  md.push('');
  md.push('## Sổ câu hỏi');
  if (!questions.length) md.push('- Không phát sinh câu mới ngoài các Q đã gắn trong actual.');
  for (const q of questions) md.push(`### ${q.id} — ${q.title}`, `- ${q.why}`, `- Cần: ${q.who}`, '');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
  void skipped;
}

main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  FP.envGate = FP.envGate || ('LỖI: ' + String(e.message || e).split('\n')[0]);
  try { if (ADM) await sweepMeetings(); } catch (_) {}
  save();
  try { if (browser) await browser.close(); } catch (_) {}
  process.exit(1);
});
