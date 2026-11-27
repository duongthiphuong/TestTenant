/**
 * HKG · Ghi chú & Tài liệu cá nhân — nửa sau HKG_GCN_61…118.
 * Chỉ ID chưa có kết quả đo (ảnh hoặc actual đủ dài). Bỏ 110–113 và mọi case [security]/XSS.
 * Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng GCN_01–60.
 * Phiên đặt tên QA-AUTOTEST GCNB (không chứa «GCN_») để sweeper agent kia không xóa nhầm.
 * Dọn đúng phiên mình tạo và file/ghi chú QA-AUTOTEST của RUN_ID này, số case ≥ 61.
 *
 *   node --use-system-ca projects/HKG/run-w4-gcn-b.js
 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawnSync, execSync } = require('child_process');
const REPO = path.join(__dirname, '..', '..');
const { xacNhanDungHe } = require(path.join(REPO, 'shared', 'measurement-integrity', 'dau-van-tay'));

// FE UI 2026-11: imeeting (API vẫn hopkhonggiay trong w3-lib.login)
const EXPECTED = 'https://imeeting.ddns.net';
try { xacNhanDungHe(EXPECTED, EXPECTED); }
catch (e) { console.error(e.message); process.exit(2); }

const st = spawnSync(process.execPath, [path.join(REPO, 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
const selfLines = (st.stdout || '') + (st.stderr || '');
const selfOk = st.status === 0 && /đạt/.test(selfLines);
console.log(selfLines.trim());
if (!selfOk) {
  console.error('Cổng dụng cụ đo KHÔNG ĐẠT — dừng, không chạy batch (E-01a).');
  process.exit(2);
}

const L = require('./w3-lib');
const { Form, toastOf, toastPoll } = require('./w4-form');
const CASES = require('./testcases/imeeting/tc-data/gcn');

const RUN = L.RUN_ID;
const FIX = path.join(REPO, 'shared', 'upload-fixtures', 'data');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-gcn-b-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const results = [];
const CLEAN = [];
const QUESTIONS = [];
const LESSONS = [];
const FP = {
  url: L.BASE, runId: RUN, started: new Date().toISOString(),
  accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
  selftest: null, hygiene: 'chưa chấm', envGate: 'chưa', bundle: null, commit: null,
};
const WAIT_RE = [/^Đang tải/i, /^Loading/i, /^Đang tìm kiếm/i, /^Vui lòng thử lại$/i, /^\.{2,}$/, /^$/];

function q(id, title, why, affected) {
  if (QUESTIONS.some((x) => x.id === id)) return;
  QUESTIONS.push({ id, title, why, affected });
}
function lesson(obs, deXuat) { LESSONS.push({ obs, deXuat }); }
function numOf(id) { return Number(String(id).replace(/\D/g, '')); }
function isSecurity(c) {
  const blob = [c.caseName, c.prerequisites, c.steps, c.expectedResult, c.technique, c.coverage].join('\n');
  return /\[security\]|lane `security`|XSS|document\.title=.XSS|<img src=x onerror/i.test(blob) || c.coverage === 'Security';
}
function ownedTag(tag) {
  if (tag === 'GCNB' || tag === 'GCNB2') return true;
  const m = /^GCN_(\d+)$/.exec(tag);
  return !!(m && Number(m[1]) >= 61 && Number(m[1]) <= 118);
}
function hygieneIssues(rows) {
  const issues = [];
  const ran = rows.filter((r) => r.status === 'PASS' || r.status === 'FAIL');
  const body = (r) => String(r.actual || '').replace(new RegExp(r.id, 'g'), '').trim();
  for (let i = 1; i < ran.length; i++) if (body(ran[i]) && body(ran[i]) === body(ran[i - 1])) issues.push(`${ran[i - 1].id} ≡ ${ran[i].id}`);
  for (const r of ran) if (WAIT_RE.some((re) => re.test(String(r.actual || '').trim()))) issues.push(`${r.id}: chuỗi mẫu chờ`);
  return issues;
}
function localSelf() {
  const bad = hygieneIssues([
    { id: 'A', status: 'PASS', actual: 'A cùng một câu đo' },
    { id: 'B', status: 'PASS', actual: 'B cùng một câu đo' },
  ]);
  const good = hygieneIssues([
    { id: 'A', status: 'PASS', actual: 'A ghi chú còn sau F5' },
    { id: 'B', status: 'PASS', actual: 'B ô tìm ra 0 dòng Beta' },
  ]);
  const fxOk = ['valid/valid_pdf_1KB.pdf', 'valid/valid_pdf_2trang.pdf', 'valid/valid_docx_50KB.docx'].every((r) => fs.existsSync(path.join(FIX, r)));
  let aliasOk = true;
  try { for (const a of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) if (!L.loadAlias(a).user) aliasOk = false; }
  catch (_) { aliasOk = false; }
  const sec = isSecurity(CASES.find((c) => c.id === 'HKG_GCN_111'));
  const keep = !isSecurity(CASES.find((c) => c.id === 'HKG_GCN_68'));
  const guard = /bắt đầu/i.test('Bắt đầu phiên họp') && !/bắt đầu/i.test('Tham gia phiên họp');
  const own = ownedTag('GCN_61') && ownedTag('GCNB') && !ownedTag('GCN_01') && !ownedTag('GCN_60');
  return { ok: bad.length === 1 && good.length === 0 && fxOk && aliasOk && sec && keep && guard && own, fxOk, aliasOk, bad: bad.length };
}
function latestMeasured() {
  const dir = path.join(__dirname, 'results');
  const map = {};
  let dirs = [];
  try { dirs = fs.readdirSync(dir); } catch (_) { return map; }
  for (const d of dirs) {
    if (d.startsWith('w4-gcn-b-')) continue;
    for (const name of ['RESULT.json', 'results.json']) {
      const f = path.join(dir, d, name);
      if (!fs.existsSync(f)) continue;
      let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { continue; }
      for (const r of j.results || []) {
        if (!r || !/^HKG_GCN_/.test(r.id || '')) continue;
        const n = numOf(r.id);
        if (n < 61 || n > 118) continue;
        const ev = (r.evidence && r.evidence.length) || 0;
        const actual = String(r.actual || '').trim();
        const real = ['PASS', 'FAIL', 'OBSERVED', 'INVALIDATED'].includes(r.status) || (r.status === 'BLOCKED' && (ev > 0 || actual.length > 40));
        if (!real) continue;
        if (!map[r.id] || d > map[r.id].run) map[r.id] = { run: d, status: r.status };
      }
    }
  }
  return map;
}
const MEASURED = latestMeasured();

function writeReport(extra) {
  const c = (s) => results.filter((r) => r.status === s).length;
  const md = [];
  md.push('# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_61–118)', '');
  md.push('## Dấu vân tay môi trường');
  md.push(`- URL đã bắn vào: ${FP.urlFired || FP.url}`);
  md.push(`- Commit / phiên bản: ${FP.commit || '?'}${FP.bundle ? ' · bundle ' + String(FP.bundle).split('/').pop() : ''}`);
  md.push(`- Tài khoản: ${FP.accounts.join(', ')}`);
  md.push(`- Thời điểm: ${FP.started} → ${new Date().toISOString()}`);
  md.push(`- Run ID: ${RUN} | Môi trường: stag`);
  md.push(`- Tiến độ: ${results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · NOT-RUN ${c('NOT-RUN')} · INVALIDATED ${c('INVALIDATED')}`);
  md.push(`- Cổng dụng cụ đo: ${FP.selftest || '—'} · Vệ sinh dữ liệu: ${FP.hygiene}`);
  md.push(`- Cổng môi trường: ${FP.envGate}`);
  md.push('- Phân tầng: T2 (Playwright). Lane: ui. security không chạy.');
  md.push('');
  if (FP.invalidated) md.push('> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số ở trên sang báo cáo khác.', '');
  md.push('## Giới hạn của phép đo này');
  md.push('- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng GCN_01–60 và không xóa dữ liệu agent khác.');
  md.push('- Case ghi «thanh_vien trong phòng / Đang diễn ra» không vào được khi phiên còn Công bố. Panel Ghi chú đo trên `chu_tri` đã «Tham gia phiên họp» (Công bố). Kết quả đó không kết luận quyền của thanh_vien.');
  md.push('- HKG_GCN_116 chỉ ghi nhận (Q-HKG-26 chưa chốt ngưỡng) — không chấm Pass/Fail.');
  md.push('- FAIL là Potential Failure. Không tạo bug ticket.');
  if (extra) md.push('', extra);
  md.push('');
  for (const stt of ['FAIL', 'BLOCKED', 'INVALIDATED', 'NOT-RUN', 'PASS']) {
    const rs = results.filter((r) => r.status === stt);
    if (!rs.length) continue;
    md.push(`## ${stt}`);
    if (stt === 'PASS') { md.push(rs.map((r) => r.id.replace('HKG_', '')).join(' · '), ''); continue; }
    for (const r of rs) {
      md.push(`### ${r.id} — ${r.title || ''}`);
      md.push(`- Ưu tiên: ${r.priority || '?'}${r.cause ? ' · nguyên nhân: ' + r.cause : ''}`);
      md.push(`- Thực tế: ${san(r.actual || '')}`);
      if (r.evidence && r.evidence.length) md.push(`- Bằng chứng: ${r.evidence.join(' · ')}`);
      if (r.cleanup) md.push(`- Dọn: ${r.cleanup}`);
      md.push('');
    }
  }
  md.push('## Dọn dẹp');
  md.push(CLEAN.map((x) => `- ${x.title || x.id}: phiên còn ${x.meetingLeft} · file/ghi chú còn ${x.filesLeft == null ? '?' : x.filesLeft}${x.names && x.names.length ? ' · ' + x.names.join('; ') : ''}`).join('\n') || '- (chưa)');
  md.push(`- Sweeper: ${FP.sweeper || 'chưa'}`);
  md.push('');
  md.push('## Bài học UI / TC đề xuất');
  if (!LESSONS.length) md.push('- Không thấy control mới ngoài bước đã có trong case.');
  else {
    md.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |');
    md.push('|---|---|---|---|');
    LESSONS.forEach((l, i) => md.push(`| L${i + 1} | ${l.obs} | ${l.deXuat} | chưa |`));
  }
  md.push('');
  md.push('## Sổ câu hỏi');
  if (!QUESTIONS.length) md.push('- Không phát sinh câu mới ngoài Q đã ghi trong case.');
  else for (const x of QUESTIONS) md.push(`### ${x.id} — ${x.title}`, `- Vấn đề: ${x.why}`, `- Ảnh hưởng: ${x.affected}`, '');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN, questions: QUESTIONS }, null, 2));
  fs.writeFileSync(path.join(OUT, 'QUESTIONS.md'), QUESTIONS.length ? QUESTIONS.map((x) => `### ${x.id} — ${x.title}\n- Vấn đề: ${x.why}\n- Ảnh hưởng: ${x.affected}\n`).join('\n') : '# Không có câu mới\n', 'utf8');
}
function rec(id, status, o = {}) {
  if (status === 'PASS' && !(o.evidence && o.evidence.length)) {
    status = 'BLOCKED';
    o.cause = 'TOOL';
    o.actual = 'Không có ảnh bằng chứng — không ghi PASS (E-03). ' + (o.actual || '');
  }
  const r = {
    id, status, title: o.title || '', priority: o.priority || '', cause: o.cause,
    actual: san(o.actual || ''), evidence: o.evidence || [], cleanup: o.cleanup, time: new Date().toISOString(),
  };
  results.push(r);
  console.log(`[${status}] ${id} — ${String(r.actual).slice(0, 180)}`);
  writeReport();
  return r;
}

async function mask(page) {
  await page.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) if (n.nodeValue && /@/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[\w.+-]+@[\w.-]+/g, '<email>');
  }).catch(() => null);
}
async function shot(page, id, name) {
  await mask(page);
  const d = path.join(OUT, 'evidence', id);
  fs.mkdirSync(d, { recursive: true });
  const p = path.join(d, `${id}__${name}.png`);
  await page.screenshot({ path: p }).catch(() => null);
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const mime = (name) => ({ pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }[(name.split('.').pop() || '').toLowerCase()] || 'application/octet-stream');
const fx = (rel, name) => ({ name, mimeType: mime(name), buffer: fs.readFileSync(path.join(FIX, rel)) });
const nm = (tag, suffix) => `QA-AUTOTEST ${tag} ${RUN} ${suffix}`;
const gt = (tag, suffix) => nm(tag, suffix);

async function safeWait(page, re) {
  if (/bắt đầu/i.test(String(re))) throw new Error('TOOL: từ chối bấm Bắt đầu phiên');
  return L.waitClick(page, re);
}
async function clickVisible(loc) {
  const n = await loc.count();
  for (let i = n - 1; i >= 0; i--) {
    const e = loc.nth(i);
    if (!(await e.isVisible().catch(() => false))) continue;
    const t = ((await e.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    if (/^Bắt đầu/.test(t)) throw new Error('TOOL: từ chối bấm «' + t + '»');
    await e.click({ timeout: 5000 }).catch(() => null);
    return true;
  }
  return false;
}

let ADM, CT, TV, IDS = {}, TPL, BROWSER;
const created = [];
const sessions = [];

/** D-78: UI mới = tab Tài liệu + «Tài liệu chung» / «Thêm nhóm» / nút + (không còn «Thêm chủ đề»). */
async function ensureTopics(page, meeting) {
  const onForm = async () => {
    const modal = page.locator('.ant-modal').filter({ hasText: /Cập nhật phiên họp/ });
    if ((await modal.count()) && await modal.last().isVisible().catch(() => false)) return true;
    return page.getByText(/Cập nhật phiên họp/).first().isVisible().catch(() => false);
  };
  for (let attempt = 1; attempt <= 3; attempt++) {
    await page.goto(`${L.BASE}/admin/meetings?meetingId=${meeting.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2000);
    if (!(await onForm())) {
      // Fallback: danh sách → Sửa
      await page.goto(`${L.BASE}/admin/meetings`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await page.waitForTimeout(1500);
      const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      if (await s.count()) { await s.fill(meeting.title); await s.press('Enter'); await page.waitForTimeout(2200); }
      const ed = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: meeting.title }).locator('button[aria-label="Sửa"]');
      if (await ed.count()) { await ed.first().click(); await page.waitForTimeout(3500); }
    }
    const tab = page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ });
    if (await tab.count()) await tab.last().click().catch(() => null);
    await page.waitForTimeout(1000);
    const ok = await page.evaluate(() => {
      const t = document.body.innerText || '';
      const hasTab = /Tài liệu chung|Nhóm tài liệu|Danh sách nhóm/i.test(t);
      const hasBtn = [...document.querySelectorAll('button')].some((b) => /Thêm chủ đề|Thêm nhóm/.test(b.innerText || '') || b.querySelector('.anticon-plus'));
      return hasTab || hasBtn;
    });
    if (ok) return true;
    await shot(page, 'CANARY', 'form-lan-' + attempt).catch(() => null);
  }
  return false;
}
async function addNamed(D, name) {
  let last;
  for (let k = 1; k <= 2; k++) {
    try { return await D.addTopic(name); }
    catch (e) {
      last = e;
      const info = await D.page.evaluate(() => {
        const root = [...document.querySelectorAll('.ant-modal')].filter((m) => (m.innerText || '').includes('Cập nhật phiên họp')).pop();
        if (!root) return 'không có dialog Cập nhật phiên họp';
        const heads = [...root.querySelectorAll('.ant-collapse-header')].slice(0, 8).map((h) => h.innerText.replace(/\s+/g, ' ').trim().slice(0, 60));
        const btn = [...root.querySelectorAll('button')].some((b) => /Thêm chủ đề/.test(b.innerText || ''));
        return `nút Thêm chủ đề=${btn}; header=${heads.join(' | ')}`;
      }).catch((err) => err.message);
      await shot(D.page, 'CANARY', 'add-topic-' + k).catch(() => null);
      console.log('addTopic lần', k, info);
      if (k === 2) throw new Error('ENV: không thêm được chủ đề. ' + info);
      await ensureTopics(D.page, D.meeting);
    }
  }
  throw last;
}
async function seed(tag) {
  let last;
  for (let k = 1; k <= 3; k++) {
    try {
      const m = await L.seedMeeting(ADM, IDS, TPL, { tag, durMin: 120, tomorrow: { hh: 9 } });
      created.push(m);
      return m;
    } catch (e) {
      last = e;
      if (k === 3 || !/409/.test(String(e.message))) throw e;
      await L.sleep(4000 * k);
    }
  }
  throw last;
}
/** UI mới: sau Tham gia → `/admin/meetings/{id}/join` (cũ: scheduler?...&join=1). */
function inRoomUrl(url) {
  return /join=1/.test(url) || /\/meetings\/[^/]+\/join(?:\?|$)/.test(url);
}
async function joinRoom(page, meetingId) {
  // Thử URL mới trước, fallback scheduler
  await page.goto(`${L.BASE}/admin/meetings/${meetingId}/join`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1500);
  if (!inRoomUrl(page.url()) && !/Tham gia|Xác nhận|người tham dự|Phòng họp/i.test(await L.bodyText(page).catch(() => ''))) {
    await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  }
  await page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 15000 }).catch(() => null);
  await safeWait(page, /Xác nhận tham gia/).catch(() => null);
  await page.waitForTimeout(800);
  const joined = await safeWait(page, /Tham gia phiên họp/);
  await page.waitForTimeout(4000);
  // Nếu còn nút Tham gia mà URL chưa vào phòng — bấm lại / đi thẳng /join
  if (!inRoomUrl(page.url())) {
    await page.goto(`${L.BASE}/admin/meetings/${meetingId}/join`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(3000);
  }
  const stt = ((await ADM.api('GET', '/api/meeting-config/' + meetingId)).json || {}).meetingInformation || {};
  return { joined, inRoom: inRoomUrl(page.url()), url: page.url().replace(L.BASE, ''), status: stt.status };
}
async function notesPanelOpen(page) {
  // UI mới: panel «Ghi chú» + placeholder «Nhập ghi chú...» (không còn nút «Gửi ghi chú»).
  if (await page.locator('textarea[placeholder*="Nhập ghi chú"], input[placeholder*="Nhập ghi chú"], [placeholder*="Nhập ghi chú"]').count()) return true;
  if (await page.getByRole('button', { name: /Gửi ghi chú/ }).count()) return true;
  return false;
}
async function openNotes(page) {
  if (await notesPanelOpen(page)) return true;
  // Dock: aria-label=form (UI mới) hoặc edit (cũ) — ưu tiên gần đáy màn hình
  const loc = page.locator('button:has([aria-label="form"]), button:has([aria-label="edit"]), [aria-label="form"], [aria-label="edit"]');
  const n = await loc.count();
  const vh = (page.viewportSize() || { height: 900 }).height;
  let best = null; let y = -1;
  for (let i = 0; i < n; i++) {
    const b = loc.nth(i);
    if (!(await b.isVisible().catch(() => false))) continue;
    const box = await b.boundingBox();
    if (box && box.y > vh - 200 && box.y >= y) { y = box.y; best = b; }
  }
  if (!best && n) best = loc.last();
  if (best) await best.click({ timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(1500);
  if (await notesPanelOpen(page)) return true;
  // Fallback: tooltip «Ghi chú»
  const dock = page.locator('button').filter({ has: page.locator('[aria-label="form"], [aria-label="edit"]') });
  if (await dock.count()) { await dock.last().click({ force: true }).catch(() => null); await page.waitForTimeout(1200); }
  return notesPanelOpen(page);
}
async function openDocs(page) {
  const dock = page.locator('button:has([aria-label="folder"])');
  const n = await dock.count();
  const vh = (page.viewportSize() || { height: 900 }).height;
  let best = null; let y = -1;
  for (let i = 0; i < n; i++) {
    const b = dock.nth(i);
    if (!(await b.isVisible().catch(() => false))) continue;
    const box = await b.boundingBox();
    if (box && box.y > vh - 180 && box.y >= y) { y = box.y; best = b; }
  }
  if (!best && n) best = dock.last();
  if (best) await best.click({ timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(1500);
  return (await page.locator('.meeting-tree-title').count()) > 0 || /Cá nhân|Phiên họp/.test(await L.bodyText(page));
}
async function setComposer(page, text) {
  const noteInp = page.locator('textarea[placeholder*="Nhập ghi chú"], input[placeholder*="Nhập ghi chú"], [placeholder*="Nhập ghi chú"]').first();
  if (await noteInp.count()) {
    await noteInp.click({ timeout: 5000 }).catch(() => null);
    await noteInp.fill(text);
    return 'placeholder-nhap';
  }
  const ta = page.locator('textarea:visible').last();
  if (await ta.count()) {
    await ta.click({ timeout: 5000 }).catch(() => null);
    await ta.fill(text);
    return 'textarea';
  }
  const ce = page.locator('[contenteditable="true"]:visible').last();
  await ce.click({ timeout: 5000 }).catch(() => null);
  await page.keyboard.press('Control+A').catch(() => null);
  await page.keyboard.insertText(text);
  return 'contenteditable';
}
async function clickSendNote(page) {
  // UI mới: icon paper-plane cạnh ô «Nhập ghi chú»; cũ: nút «Gửi ghi chú»
  if (await page.getByRole('button', { name: /Gửi ghi chú/ }).count()) {
    await safeWait(page, /Gửi ghi chú/);
    return 'btn-gui';
  }
  const panel = page.locator('div').filter({ hasText: /^Ghi chú$/ }).locator('..').locator('button, [role=button]').last();
  // Gửi = nút gần input placeholder
  const near = page.locator('[placeholder*="Nhập ghi chú"]').locator('xpath=ancestor::*[self::div][1]//button').last();
  if (await near.count()) { await near.click({ force: true }).catch(() => null); return 'near-input'; }
  const send = page.locator('button:has([aria-label="send"]), [aria-label="send"], button:has(.anticon-send), .anticon-send').last();
  if (await send.count()) { await send.click({ force: true }).catch(() => null); return 'send-icon'; }
  await page.keyboard.press('Enter');
  return 'enter';
}
async function sendNote(page, text, { enter = false, type = false } = {}) {
  const net = [];
  const on = async (r) => {
    if (r.request().method() === 'GET' || !/\/api\//.test(r.url())) return;
    let body = '';
    try { body = (await r.text()).slice(0, 240); } catch (_) {}
    net.push(`${r.request().method()} ${r.status()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${body.replace(/\s+/g, ' ').slice(0, 160)}`);
  };
  page.on('response', on);
  if (type) {
    const ta = page.locator('[placeholder*="Nhập ghi chú"], textarea:visible').last();
    await ta.click({ timeout: 4000 }).catch(() => null);
    await ta.fill('');
    await page.keyboard.type(text, { delay: 8 });
  } else await setComposer(page, text);
  if (enter) await page.keyboard.press('Enter');
  else await clickSendNote(page);
  await page.waitForTimeout(1800);
  const toast = await toastPoll(page, 8);
  page.off('response', on);
  return { net: net.filter((x) => /note|comment|ghi|personal/i.test(x) || /POST|PUT/.test(x)).slice(0, 6), toast };
}
async function countText(page, needle) {
  return page.evaluate((n) => [...document.querySelectorAll('div,li,span,p')].filter((e) => e.getClientRects().length && e.innerText && e.innerText.includes(n) && ![...e.children].some((c) => c.innerText && c.innerText.includes(n))).length, needle);
}
async function leaf(page, needle) {
  return page.evaluate((n) => {
    const e = [...document.querySelectorAll('div,li,span,p')].find((x) => x.getClientRects().length && x.innerText && x.innerText.includes(n) && ![...x.children].some((c) => c.innerText && c.innerText.includes(n)));
    if (!e) return null;
    return { text: e.textContent, inner: e.innerText, html: (e.innerHTML || '').slice(0, 240), len: (e.innerText || '').length };
  }, needle);
}
async function clickRow(page, needle, reSrc) {
  return page.evaluate(({ n, reSrc }) => {
    const re = new RegExp(reSrc, 'i');
    const vh = innerHeight;
    const e = [...document.querySelectorAll('div,li,span,p')].find((x) => x.getClientRects().length && x.innerText && x.innerText.includes(n) && ![...x.children].some((c) => c.innerText && c.innerText.includes(n)));
    if (!e) return 'NO_ROW';
    let p = e;
    for (let i = 0; i < 10 && p; i++) {
      const btn = [...p.querySelectorAll('button')].find((b) => {
        if (b.getBoundingClientRect().y > vh - 80) return false;
        const al = `${b.getAttribute('aria-label') || ''} ${b.title || ''} ${b.innerText || ''}`;
        return re.test(al);
      });
      if (btn) { btn.click(); return 'OK ' + (btn.getAttribute('aria-label') || btn.innerText || 'nút'); }
      p = p.parentElement;
    }
    return 'NO_BTN';
  }, { n: needle, reSrc });
}
async function composerBtn(page, which) {
  return page.evaluate((which) => {
    const ta = [...document.querySelectorAll('textarea, [contenteditable=true]')].filter((e) => e.getClientRects().length).pop();
    if (!ta) return 'NO_TA';
    let p = ta.parentElement;
    for (let i = 0; i < 8 && p; i++) {
      const btns = [...p.querySelectorAll('button')].filter((b) => b.getClientRects().length && b.getBoundingClientRect().y < innerHeight - 80);
      if (btns.length >= 1 && btns.length <= 4) {
        const prefer = btns.find((b) => (which === 'ok' ? /check|save|ok|xác|lưu/i : /close|cancel|hủy/i).test(`${b.getAttribute('aria-label') || ''} ${b.className}`));
        const b = prefer || btns[which === 'ok' ? btns.length - 1 : 0];
        b.click();
        return 'CLICK ' + (b.getAttribute('aria-label') || b.className.slice(0, 40));
      }
      p = p.parentElement;
    }
    return 'NO_BTN';
  }, which);
}
async function searchNote(page, q) {
  const s = page.locator('input[placeholder*="Tìm"], input[placeholder*="tìm"]').last();
  if (!(await s.count())) return false;
  await s.fill(q);
  await s.press('Enter');
  await page.waitForTimeout(1500);
  return true;
}
async function reloadNotes(page, meetingId) {
  await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
  await page.waitForTimeout(3000);
  if (!inRoomUrl(page.url())) {
    await page.goto(`${L.BASE}/admin/meetings/${meetingId}/join`, { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(2500);
    if (!inRoomUrl(page.url())) {
      await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}&join=1`, { waitUntil: 'domcontentloaded' }).catch(() => null);
      await page.waitForTimeout(2500);
      if (!inRoomUrl(page.url())) await safeWait(page, /Tham gia phiên họp/);
    }
    await page.waitForTimeout(2500);
  }
  return openNotes(page);
}
async function purgeNotes(page, needle) {
  let n = 0;
  for (let i = 0; i < 8; i++) {
    if (!(await countText(page, needle))) break;
    const how = await clickRow(page, needle, 'delete|xóa');
    if (!/OK/.test(how)) break;
    await page.waitForTimeout(600);
    await L.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận)$/);
    await page.waitForTimeout(1200);
    n++;
  }
  return { n, left: await countText(page, needle) };
}
async function openPersonal(page, meetingId) {
  await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
  const ok = await clickVisible(page.locator('li, a, [role=menuitem], span').filter({ hasText: /^Tài liệu cá nhân$/ }));
  await page.waitForTimeout(2000);
  return ok;
}
async function deleteTagged(page, meetingId, tag) {
  if (!ownedTag(tag)) return { left: -1, names: ['từ chối tag lạ ' + tag] };
  await openPersonal(page, meetingId);
  for (let n = 0; n < 8; n++) {
    const rows = page.locator('tr').filter({ hasText: RUN }).filter({ hasText: tag });
    if (!(await rows.count())) break;
    const target = rows.last();
    const btn = target.locator('button[aria-label="Thêm hành động"]');
    if (await btn.count()) await btn.last().click({ timeout: 4000 }).catch(() => null);
    else await target.locator('button').last().click({ timeout: 4000 }).catch(() => null);
    await page.waitForTimeout(500);
    const menu = await page.locator('.ant-dropdown:not(.ant-dropdown-hidden)').innerText().catch(() => '');
    if (!/Xóa/.test(menu)) { await page.keyboard.press('Escape').catch(() => null); break; }
    await clickVisible(page.locator('.ant-dropdown-menu-item').filter({ hasText: /^Xóa$/ }));
    await page.waitForTimeout(500);
    await L.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận)$/);
    await page.waitForTimeout(1200);
  }
  await openPersonal(page, meetingId);
  const names = await page.locator('tr').evaluateAll((els, o) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t.includes(o.run) && t.includes(o.tag)), { run: RUN, tag });
  return { left: names.length, names: names.map((t) => t.slice(0, 80)) };
}

function meta(id) { return CASES.find((c) => c.id === id) || {}; }
function done(id) { return results.some((r) => r.id === id); }

async function main() {
  const local = localSelf();
  FP.selftest = selfOk && local.ok ? `ĐẠT — measurement-integrity 29/29 + tự kiểm vệ sinh/fixture/alias/guard` : `KHÔNG ĐẠT — local fx=${local.fxOk} alias=${local.aliasOk} bad=${local.bad}`;
  console.log('self-test:', FP.selftest);
  if (!local.ok) { writeReport('**Dụng cụ đo không đạt (E-01a) — không chạy batch.**'); process.exit(2); }
  try { FP.commit = execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) { FP.commit = '?'; }

  const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',').map((s) => {
    const t = s.trim();
    if (!t) return '';
    // Cho phép ONLY=GCN_118 hoặc HKG_GCN_118
    if (/^HKG_GCN_\d+$/i.test(t)) return t.replace(/^hkg_gcn_/i, 'HKG_GCN_');
    if (/^GCN_\d+$/i.test(t)) return 'HKG_' + t.replace(/^gcn_/i, 'GCN_');
    return t;
  }).filter(Boolean)) : null;
  const scope = CASES.filter((c) => { const n = numOf(c.id); return n >= 61 && n <= 118; }).filter((c) => !ONLY || ONLY.has(c.id));
  const security = scope.filter(isSecurity);
  const skipped = scope.filter((c) => !ONLY && MEASURED[c.id] && !isSecurity(c));
  const todo = scope.filter((c) => !isSecurity(c) && (ONLY ? ONLY.has(c.id) : !MEASURED[c.id]));
  console.log(`[môi trường] ${L.BASE} · phạm vi ${scope.length} · security ${security.length} · đã đo ${skipped.length} · sẽ chạy ${todo.length}${ONLY ? ' · ONLY=' + [...ONLY].join(',') : ''}`);
  for (const c of security) rec(c.id, 'NOT-RUN', { title: c.caseName, priority: c.priority, cause: 'GATE', actual: `${c.id}: lane security / XSS — lượt này không gọi tên lane security.` });
  for (const c of skipped) rec(c.id, 'NOT-RUN', { title: c.caseName, priority: c.priority, cause: 'ALREADY', actual: `${c.id}: đã có kết quả đo mới nhất tại ${MEASURED[c.id].run} (${MEASURED[c.id].status}) — không đo lại.` });

  const headed = process.env.HEADED === '1' || process.env.HEADED === 'true';
  BROWSER = await L.chromium.launch({ headless: !headed, slowMo: headed ? 80 : 0 });
  let meeting = null;
  let meetingB = null;
  try {
    const ping = await fetch(L.BASE, { redirect: 'manual' });
    if (ping.status >= 400) throw new Error('ENV: HTTP ' + ping.status);
    ADM = await L.login(BROWSER, 'admin_A');
    FP.urlFired = ADM.page.url().startsWith(L.BASE) ? L.BASE : ADM.page.url();
    xacNhanDungHe(L.BASE, EXPECTED);
    if (/\/auth\/login/.test(ADM.page.url())) throw new Error('ENV: admin_A không đăng nhập được');
    FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /assets\/app-/.test(s)) || null).catch(() => null);
    for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
      const r = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
      IDS[a] = r.json && r.json.id;
      if (!IDS[a]) throw new Error('ENV: không lấy được id ' + a);
    }
    TPL = await L.findTemplate(ADM);
    CT = await L.login(BROWSER, 'chu_tri');
    TV = await L.login(BROWSER, 'thanh_vien');
    sessions.push(CT, TV);
    if (/\/auth\/login/.test(CT.page.url()) || /\/auth\/login/.test(TV.page.url())) throw new Error('ENV: không đăng nhập được chu_tri hoặc thanh_vien');

    meeting = await seed('GCNB');
    // GCN_100..118 (ghi chú) không cần nhóm tài liệu — ONLY chỉ ghi chú → bỏ seed Tài liệu (D-78).
    const onlyIds = ONLY ? [...ONLY] : null;
    const notesOnly = onlyIds && onlyIds.length > 0 && onlyIds.every((id) => {
      const n = numOf(id); return n >= 100 && n <= 118;
    });
    if (!notesOnly) {
      const D = Form(ADM.page, meeting); D.adm = ADM; D.out = OUT;
      if (!(await ensureTopics(ADM.page, meeting))) throw new Error('ENV: không mở được form Tài liệu (tab Tài liệu / Tài liệu chung / Thêm nhóm)');
      const iCt = await addNamed(D, nm('GCNB', 'CĐ-CT'));
      await D.setSw(iCt, 'tuDongDuyet', false);
      const p1 = await D.pick(D.selectOf(iCt, 'duyetCD'), 'QA-AUTOTEST Chủ trì');
      const p2 = await D.pick(D.selectOf(iCt, 'chuanBi'), 'QA-AUTOTEST Chủ trì');
      const iTv = await addNamed(D, nm('GCNB', 'CĐ-TV'));
      await D.setSw(iTv, 'tuDongDuyet', false);
      const p3 = await D.pick(D.selectOf(iTv, 'duyetCD'), 'QA-AUTOTEST Chủ trì');
      const p4 = await D.pick(D.selectOf(iTv, 'chuanBi'), 'QA-AUTOTEST Thành viên');
      await addNamed(D, nm('GCNB', 'CĐ-TL'));
      await D.upload(fx('valid/valid_pdf_2trang.pdf', nm('GCNB', 'TL1.pdf')));
      // HEADED_PAUSE_SAVE=1 mới dừng ở Lưu form Tài liệu; mặc định headed chạy tới màn ghi chú.
      let saved = '';
      if (headed && process.env.HEADED_PAUSE_SAVE === '1') {
        console.log('\n>>> HEADED: dừng trước Lưu form Tài liệu — sửa tay rồi Resume Inspector.\n');
        await ADM.page.pause();
        saved = await toastOf(ADM.page);
        if (!/thành công/i.test(saved)) saved = await D.save();
      } else {
        saved = await D.save();
      }
      await D.closeConfirm().catch(() => null);
      if (!/thành công/i.test(saved) || !p2.ok || !p4.ok) {
        throw new Error('DATA: dựng chủ đề không xong: toast «' + saved + '» duyệtCT=' + p1.ok + ' chuẩnBịCT=' + p2.ok + ' duyệtTV=' + p3.ok + ' chuẩnBịTV=' + p4.ok);
      }
    } else {
      console.log('[seed] ONLY ghi chú — bỏ dựng nhóm tài liệu / Thêm chủ đề');
    }
    await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);

    if (!notesOnly) {
      const can = await openPersonal(TV.page, meeting.id);
      const canEv = await shot(TV.page, 'CANARY', 'tai-lieu-ca-nhan');
      const canSee = (await L.bodyText(TV.page)).includes('CĐ-TV');
      if (!can || !canSee) {
        FP.envGate = 'KHÔNG ĐẠT — canary Tài liệu cá nhân';
        fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w4-gcn-b.md'), `# Cổng môi trường không đạt\n\n- URL: ${L.BASE}\n- Mở Tài liệu cá nhân=${can}, thấy chủ đề CĐ-TV=${canSee}\n- Ảnh: ${canEv}\n`, 'utf8');
        writeReport('**Cổng môi trường KHÔNG ĐẠT — không chạy batch.**');
        process.exitCode = 2;
        return;
      }
      FP.envGate = `ĐẠT — canary Tài liệu cá nhân thấy CĐ-TV (${canEv})`;
    } else {
      FP.envGate = 'ĐẠT — ONLY ghi chú: bỏ canary Tài liệu cá nhân / CĐ-TV';
    }
    console.log(FP.envGate);

    const tvJoin = await joinRoom(TV.page, meeting.id);
    const tvEv = await shot(TV.page, 'HKG_GCN_61', 'thanh-vien-khong-bat-dau');
    const tvActual = `thanh_vien Tham gia=${tvJoin.joined}; URL ${tvJoin.url}; status API=${tvJoin.status}; không bấm «Bắt đầu phiên».`;
    console.log(tvActual);
    for (const n of [61, 62, 63, 64, 65, 66]) {
      const id = 'HKG_GCN_' + n;
      if (done(id)) continue;
      const c = meta(id);
      if (tvJoin.inRoom && Number(tvJoin.status) === 2) {
        rec(id, 'BLOCKED', { title: c.caseName, priority: c.priority, cause: 'TOOL', evidence: [tvEv], actual: `${id}: thanh_vien đã vào phòng Đang diễn ra nhưng lượt này không chạy nhánh xóa theo trạng thái (tránh bấm Bắt đầu). ${tvActual}` });
      } else {
        rec(id, 'BLOCKED', { title: c.caseName, priority: c.priority, cause: 'ENV', evidence: [tvEv], actual: `${id}: cần thanh_vien trong phòng khi Đang diễn ra. ${tvActual} Phiên Công bố không bắt đầu — không ghi Fail.` });
      }
    }

    const ctJoin = await joinRoom(CT.page, meeting.id);
    const ctEv = await shot(CT.page, 'HKG_GCN_114', 'chu-tri-vao-phong');
    const noteOk = ctJoin.inRoom && await openNotes(CT.page);
    const panelEv = await shot(CT.page, 'HKG_GCN_114', 'panel-ghi-chu');
    const placeholders = noteOk ? await CT.page.locator('input[placeholder], textarea[placeholder]').evaluateAll((e) => e.map((n) => n.placeholder)).catch(() => []) : [];
    if (placeholders.length) lesson('Panel Ghi chú placeholder: ' + placeholders.join(' | '), 'đối chiếu GC_3 nếu thiếu ô Tiêu đề');
    console.log('chu_tri vào phòng', ctJoin.inRoom, 'panel', noteOk, placeholders.join('|'));

    const noteIds = todo.map((c) => numOf(c.id)).filter((n) => n >= 67 && n <= 95);
    if (!noteOk) {
      fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: ENV — chu_tri không mở được panel Ghi chú khi không bấm Bắt đầu phiên.\n- ${JSON.stringify(ctJoin)}\n- Case ghi chú không chạy tiếp: ${noteIds.map((n) => 'HKG_GCN_' + n).join(', ')}\n`, 'utf8');
      for (const n of noteIds) {
        const id = 'HKG_GCN_' + n;
        if (done(id)) continue;
        const c = meta(id);
        rec(id, 'BLOCKED', { title: c.caseName, priority: c.priority, cause: 'ENV', evidence: [ctEv, panelEv].filter(Boolean), actual: `${id}: chu_tri join=${ctJoin.inRoom} URL ${ctJoin.url} status=${ctJoin.status}; panel Ghi chú=${noteOk}. Không bấm Bắt đầu phiên.` });
      }
    } else {
      const P = CT.page;
      const mid = meeting.id;
      const actor = `Tác nhân: chu_tri, phiên Công bố (status API ${ctJoin.status}), không bấm Bắt đầu phiên.`;
      let empty73 = null;

      const run = async (n, fn) => {
        const id = 'HKG_GCN_' + n;
        if (done(id) || !todo.some((c) => c.id === id)) return;
        const c = meta(id);
        const ev = [];
        const tag = 'GCN_' + n;
        try {
          await openNotes(P);
          const out = await fn(id, ev, tag);
          const left = await purgeNotes(P, nm(tag, '')).catch((e) => ({ n: 0, left: -1, err: e.message }));
          await searchNote(P, '').catch(() => null);
          rec(id, out.status, { title: c.caseName, priority: c.priority, cause: out.cause, evidence: ev, actual: `${id}: ${actor} ${out.actual}`, cleanup: `ghi chú «${tag}» xóa ${left.n}, còn ${left.left}` });
        } catch (e) {
          ev.push(await shot(P, id, 'loi').catch(() => null));
          rec(id, 'BLOCKED', { title: c.caseName, priority: c.priority, cause: 'TOOL', evidence: ev.filter(Boolean), actual: `${id}: ${String(e.message).split('\n')[0]}` });
        }
      };

      await run(67, async (id, ev) => {
        const b = await L.bodyText(P);
        ev.push(await shot(P, id, 'panel'));
        const hasSend = /Gửi ghi chú/.test(b);
        const ph = placeholders.join(' | ');
        const titleField = ph.includes('Tiêu đề') || /Tiêu đề ghi chú/.test(b);
        lesson('Ô tiêu đề ghi chú: ' + (titleField ? 'có' : 'không thấy'), 'HKG_GCN_82/83/95');
        return { status: hasSend ? 'PASS' : 'FAIL', actual: `có «Gửi ghi chú»=${hasSend}; placeholder «${ph}»; thân có Tiêu đề=${/Tiêu đề/.test(b)}. Spec GC_3 nếu thiếu ô thì Spec mismatch, không kết luận bug.` };
      });
      await run(68, async (id, ev, tag) => {
        const text = gt(tag, 'ghi chú 1');
        const s = await sendNote(P, text);
        const shown = await countText(P, text);
        const val = await P.locator('textarea:visible').last().inputValue().catch(() => '');
        ev.push(await shot(P, id, 'sau-gui'));
        await reloadNotes(P, mid);
        const after = await countText(P, text);
        ev.push(await shot(P, id, 'sau-f5'));
        const ok = shown > 0 && after > 0 && !val.includes(text);
        return { status: ok ? 'PASS' : 'FAIL', actual: `hiện=${shown > 0}; ô sau gửi còn chữ=${val.includes(text)}; sau F5=${after > 0}; request ${s.net.join(' | ') || 'không bắt được'}; toast «${s.toast}».` };
      });
      await run(69, async (id, ev, tag) => {
        const text = gt(tag, 'enter');
        const s = await sendNote(P, text, { enter: true, type: true });
        const shown = await countText(P, text);
        ev.push(await shot(P, id, 'sau-enter'));
        return { status: shown > 0 ? 'PASS' : 'FAIL', actual: `Enter tạo ghi chú=${shown > 0}; request ${s.net.join(' | ') || 'không'}; toast «${s.toast}».` };
      });
      await run(71, async (id, ev, tag) => {
        const prefix = gt(tag, 'dai');
        const text = (prefix + ' ').padEnd(1000, 'a').slice(0, 1000);
        await sendNote(P, text);
        const more = await P.getByText('Xem thêm', { exact: true }).count();
        const row = await leaf(P, prefix);
        ev.push(await shot(P, id, '1000'));
        let full = row && row.len;
        if (more) { await P.getByText('Xem thêm', { exact: true }).first().click().catch(() => null); await P.waitForTimeout(800); full = (await leaf(P, prefix) || {}).len; ev.push(await shot(P, id, 'xem-them')); }
        q('Q-HKG-117', 'Độ dài tối đa nội dung ghi chú', `Chuỗi 1000: hiện ${row && row.len} ký tự, Xem thêm=${more > 0}.`, id);
        const ok = !!(row && row.text && row.text.includes(prefix));
        return { status: ok ? 'PASS' : 'FAIL', actual: `lưu được=${ok}; độ dài innerText=${row && row.len}; «Xem thêm»=${more > 0}; sau khi bấm=${full}. Không có «Xem thêm» thì không Fail (case không có ngưỡng rút gọn).` };
      });
      await run(73, async (id, ev) => {
        const before = await countText(P, 'QA-AUTOTEST');
        const dis = await P.getByRole('button', { name: /Gửi ghi chú/ }).last().isDisabled().catch(() => null);
        await setComposer(P, '');
        await safeWait(P, /Gửi ghi chú/);
        await P.waitForTimeout(1200);
        const toast = await toastPoll(P, 6);
        const after = await countText(P, 'QA-AUTOTEST');
        ev.push(await shot(P, id, 'trong'));
        empty73 = { dis, toast, grew: after > before };
        q('Q-HKG-156', 'Nội dung ghi chú có bắt buộc không', `Nút Gửi disabled=${dis}; toast «${toast}»; số dòng QA-AUTOTEST ${before}→${after}.`, id);
        return { status: 'BLOCKED', cause: 'SPEC', actual: `chỉ ghi nhận Q-HKG-156: nút mờ=${dis}; toast «${toast}»; danh sách tăng=${after > before}. Không chấm Pass/Fail.` };
      });
      await run(74, async (id, ev) => {
        const before = await countText(P, 'QA-AUTOTEST');
        const dis = await P.getByRole('button', { name: /Gửi ghi chú/ }).last().isDisabled().catch(() => null);
        await setComposer(P, '     ');
        await safeWait(P, /Gửi ghi chú/);
        await P.waitForTimeout(1200);
        const toast = await toastPoll(P, 6);
        const after = await countText(P, 'QA-AUTOTEST');
        ev.push(await shot(P, id, 'khoang-trang'));
        const grew = after > before;
        const same = empty73 && empty73.dis === dis && empty73.grew === grew;
        return { status: same ? 'PASS' : 'FAIL', actual: `5 dấu cách: nút mờ=${dis}; toast «${toast}»; danh sách tăng=${grew}. So với GCN_73 (mờ=${empty73 && empty73.dis}, tăng=${empty73 && empty73.grew}) giống=${same}.` };
      });
      await run(75, async (id, ev, tag) => {
        const core = gt(tag, 'ghi chú trim');
        const s = await sendNote(P, `  ${core}  `);
        const row = await leaf(P, core);
        ev.push(await shot(P, id, 'trim'));
        const resp = s.net.join(' ');
        const trimmed = resp.includes(core) && !resp.includes(`  ${core}`);
        if (!s.net.length) return { status: 'BLOCKED', cause: 'TOOL', actual: `không bắt được response ghi chú để đọc trim (case cấm chấm bằng mắt). Toast «${s.toast}». Dòng thấy=${!!row}.` };
        return { status: trimmed ? 'PASS' : 'FAIL', actual: `response có lõi=${resp.includes(core)}; còn 2 dấu cách trước lõi=${resp.includes('  ' + core)}; request ${s.net.join(' | ')}.` };
      });
      await run(76, async (id, ev, tag) => {
        const text = gt(tag, 'Khánh QC 0123 !@#$%^&*()');
        await sendNote(P, text);
        await reloadNotes(P, mid);
        const row = await leaf(P, 'Khánh QC');
        ev.push(await shot(P, id, 'ky-tu'));
        const ok = row && row.text && row.text.includes('!@#$%^&*()') && row.text.includes('Khánh');
        return { status: ok ? 'PASS' : 'FAIL', actual: `sau F5 text=«${row && row.text && row.text.slice(0, 180)}».` };
      });
      await run(77, async (id, ev, tag) => {
        const text = gt(tag, '</table><b>x</b>');
        await sendNote(P, text);
        const row = await leaf(P, '</table>');
        ev.push(await shot(P, id, 'html'));
        const realTag = row && /<b>\s*x\s*<\/b>/i.test(row.html) && !row.html.includes('&lt;b&gt;');
        const asText = row && row.text && row.text.includes('<b>x</b>');
        const alive = /Gửi ghi chú/.test(await L.bodyText(P));
        return { status: asText && !realTag && alive ? 'PASS' : 'FAIL', actual: `dạng chữ=${asText}; thẻ <b> thật=${!!realTag}; panel còn=${alive}; html «${row && row.html && row.html.slice(0, 120)}».` };
      });
      await run(78, async (id, ev, tag) => {
        const a = gt(tag, 'dòng 1');
        await setComposer(P, '');
        await P.locator('textarea:visible').last().click().catch(() => null);
        await P.keyboard.type(a, { delay: 8 });
        await P.keyboard.press('Shift+Enter');
        await P.keyboard.type('dòng 2', { delay: 8 });
        const raw = await P.locator('textarea:visible').last().inputValue().catch(() => '');
        await safeWait(P, /Gửi ghi chú/);
        await P.waitForTimeout(1500);
        const row = await leaf(P, a);
        ev.push(await shot(P, id, 'nhieu-dong'));
        const kept = raw.includes(a) && raw.includes('dòng 2');
        return { status: kept && row ? 'PASS' : 'FAIL', actual: `Shift+Enter trong ô=«${raw.replace(/\n/g, '\\n')}»; dòng lưu inner=«${row && row.inner && row.inner.slice(0, 160)}».` };
      });
      await run(79, async (id, ev, tag) => {
        const prefix = gt(tag, '5k');
        const text = (prefix + ' ').padEnd(5000, 'b').slice(0, 5000);
        const s = await sendNote(P, text);
        const row = await leaf(P, prefix);
        ev.push(await shot(P, id, '5000'));
        q('Q-HKG-117', 'Độ dài tối đa nội dung ghi chú', `5000 ký tự: request ${s.net.join('|') || 'không'}; độ dài thấy ${row && row.len}; toast «${s.toast}».`, id);
        return { status: 'BLOCKED', cause: 'SPEC', actual: `chỉ ghi nhận Q-HKG-117: request ${s.net.join(' | ') || 'không có'}; toast «${s.toast}»; innerText.length=${row && row.len}. 5000 không phải ngưỡng đã chốt.` };
      });
      await run(80, async (id, ev, tag) => {
        const text = gt(tag, 'trùng');
        await sendNote(P, text);
        await sendNote(P, text);
        await searchNote(P, text);
        const n = await countText(P, text);
        ev.push(await shot(P, id, 'hai-dong'));
        return { status: n === 2 ? 'PASS' : 'FAIL', actual: `sau tìm, số dòng cùng nội dung=${n}.` };
      });
      await run(81, async (id, ev, tag) => {
        const text = gt(tag, 'Ghi chú 📝');
        const s = await sendNote(P, text);
        await reloadNotes(P, mid);
        const row = await leaf(P, 'Ghi chú');
        ev.push(await shot(P, id, 'emoji'));
        const kept = row && row.text && row.text.includes('📝');
        q('Q-HKG-85', 'Emoji trong ghi chú', kept ? '📝 còn sau F5.' : '📝 không còn nguyên sau F5.', id);
        return { status: 'BLOCKED', cause: 'SPEC', actual: `chỉ ghi nhận Q-HKG-85: emoji còn=${!!kept}; toast «${s.toast}»; dòng «${row && row.text && row.text.slice(0, 80)}». Không chấm Pass/Fail.` };
      });
      await run(82, async (id, ev, tag) => {
        const ph = (await P.locator('input[placeholder], textarea[placeholder]').evaluateAll((e) => e.map((n) => n.placeholder)).catch(() => [])).join(' | ');
        const has = /Tiêu đề/.test(ph);
        ev.push(await shot(P, id, 'tieu-de'));
        q('Q-HKG-157', 'Ô tiêu đề ghi chú có trên UI không', has ? 'Có placeholder tiêu đề: ' + ph : 'Không thấy ô tiêu đề. Placeholder: ' + ph, id);
        return { status: 'BLOCKED', cause: 'SPEC', actual: `ô tiêu đề=${has}; placeholder «${ph}». Vế hiện tiêu đề ở danh sách ${has ? 'chưa tách' : 'Blocked vì không có ô'}.` };
      });
      await run(83, async (id, ev) => {
        ev.push(await shot(P, id, 'khong-co-tieu-de'));
        return { status: 'BLOCKED', cause: 'FEATURE', actual: 'HKG_GCN_82 không thấy ô «Tiêu đề ghi chú» — case biên tiêu đề Blocked, không chấm.' };
      });
      await run(84, async (id, ev, tag) => {
        const goc = gt(tag, 'gốc');
        const s1 = gt(tag, 'sửa 1');
        const s2 = gt(tag, 'sửa 2');
        await sendNote(P, goc);
        const ed = await clickRow(P, goc, 'edit|sửa|chỉnh');
        await P.waitForTimeout(600);
        await setComposer(P, s1);
        const ok1 = await composerBtn(P, 'ok');
        await P.waitForTimeout(1200);
        const a = await countText(P, s1);
        ev.push(await shot(P, id, 'sua-1'));
        const ed2 = await clickRow(P, s1, 'edit|sửa|chỉnh');
        await setComposer(P, s2);
        await P.keyboard.press('Enter');
        await P.waitForTimeout(1200);
        await reloadNotes(P, mid);
        const b = await countText(P, s2);
        const old = await countText(P, goc);
        ev.push(await shot(P, id, 'sau-f5'));
        if (/NO_/.test(ed)) return { status: 'BLOCKED', cause: 'FEATURE', actual: `không có nút sửa (${ed}). Không chấm các bước sau.` };
        const ok = a > 0 && b > 0 && old === 0;
        return { status: ok ? 'PASS' : 'FAIL', actual: `sửa lần 1 (${ed} / ${ok1}) hiện sửa 1=${a > 0}; Enter lần 2 (${ed2}) sau F5 sửa 2=${b > 0}; còn gốc=${old > 0}.` };
      });
      await run(85, async (id, ev, tag) => {
        const goc = gt(tag, 'gốc');
        const huy = gt(tag, 'hủy');
        await sendNote(P, goc);
        const ed = await clickRow(P, goc, 'edit|sửa|chỉnh');
        await setComposer(P, huy);
        const x = await composerBtn(P, 'cancel');
        await P.waitForTimeout(800);
        const still = await countText(P, goc);
        const gone = await countText(P, huy);
        ev.push(await shot(P, id, 'huy-sua'));
        if (/NO_/.test(ed)) return { status: 'BLOCKED', cause: 'FEATURE', actual: `không có nút sửa (${ed}).` };
        return { status: still > 0 && gone === 0 ? 'PASS' : 'FAIL', actual: `bấm X (${x}); còn gốc=${still > 0}; còn bản hủy=${gone > 0}.` };
      });
      await run(86, async (id, ev, tag) => {
        const goc = gt(tag, 'gốc');
        await sendNote(P, goc);
        await clickRow(P, goc, 'edit|sửa|chỉnh');
        await setComposer(P, '');
        const v = await composerBtn(P, 'ok');
        await P.waitForTimeout(800);
        const toast = await toastPoll(P, 6);
        const still = await countText(P, goc);
        ev.push(await shot(P, id, 'sua-rong'));
        q('Q-HKG-156', 'Sửa ghi chú để trống', `Nút V (${v}); toast «${toast}»; gốc còn=${still > 0}.`, id);
        return { status: still > 0 ? 'PASS' : 'FAIL', actual: `gốc còn=${still > 0}; toast «${toast}»; nút ${v}. Chữ thông báo gắn Q-HKG-156, không tự đặt câu.` };
      });
      await run(87, async (id, ev, tag) => {
        const text = gt(tag, 'xóa');
        await sendNote(P, text);
        const del = await clickRow(P, text, 'delete|xóa');
        await P.waitForTimeout(700);
        const pop = san(await P.locator('[role=dialog], .ant-modal, .ant-popconfirm').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 220);
        ev.push(await shot(P, id, 'popup-xoa'));
        await L.dlgBtn(P, /^(Xóa|Đồng ý|Xác nhận)$/);
        await P.waitForTimeout(1200);
        await reloadNotes(P, mid);
        const left = await countText(P, text);
        ev.push(await shot(P, id, 'sau-f5'));
        const nameOk = pop.includes(text) || pop.includes('xóa');
        return { status: /OK/.test(del) && left === 0 ? 'PASS' : 'FAIL', actual: `nút xóa ${del}; popup «${pop}»; nêu đúng nội dung=${nameOk}; sau F5 còn=${left}. Chính tả lệch spec thì Spec mismatch.` };
      });
      await run(88, async (id, ev, tag) => {
        const text = gt(tag, 'giữ');
        await sendNote(P, text);
        await clickRow(P, text, 'delete|xóa');
        await P.waitForTimeout(500);
        await L.dlgBtn(P, /^Hủy$/);
        await P.waitForTimeout(800);
        const left = await countText(P, text);
        ev.push(await shot(P, id, 'huy-xoa'));
        return { status: left > 0 ? 'PASS' : 'FAIL', actual: `Hủy popup xóa; ghi chú còn=${left > 0}. GC_41 [Spec UI cũ] viết ngược — đối chiếu ảnh, không kết luận bug.` };
      });
      await run(89, async (id, ev, tag) => {
        await sendNote(P, gt(tag, 'Alpha'));
        await sendNote(P, gt(tag, 'Beta'));
        await sendNote(P, gt(tag, 'Gamma'));
        await searchNote(P, 'Beta');
        const b = await countText(P, 'Beta');
        const a = await countText(P, 'Alpha');
        const g = await countText(P, 'Gamma');
        ev.push(await shot(P, id, 'tim-beta'));
        return { status: b > 0 && a === 0 && g === 0 ? 'PASS' : 'FAIL', actual: `gõ Beta: Beta=${b} Alpha=${a} Gamma=${g}.` };
      });
      await run(90, async (id, ev, tag) => {
        await sendNote(P, gt(tag, 'Alpha'));
        const searched = await searchNote(P, 'khongco123');
        const n = await countText(P, 'Alpha');
        const empty = san(await L.bodyText(P)).replace(/\s+/g, ' ');
        const snip = (empty.match(/Không có[^.]{0,40}/) || [''])[0];
        ev.push(await shot(P, id, 'khong-thay'));
        q('Q-HKG-107', 'Chữ khi tìm ghi chú không ra', snip || 'không thấy câu «Không có giá trị hợp lệ» trong thân trang', id);
        if (!searched) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'không thấy ô tìm ghi chú.' };
        return { status: n === 0 ? 'PASS' : 'FAIL', actual: `Alpha còn=${n}; đoạn rỗng «${snip || empty.slice(0, 80)}». Câu chữ gắn Q-HKG-107.` };
      });
      await run(91, async (id, ev, tag) => {
        await sendNote(P, gt(tag, 'Alpha'));
        await sendNote(P, gt(tag, 'Beta'));
        await searchNote(P, 'beta');
        const b = await countText(P, 'Beta');
        const a = await countText(P, 'Alpha');
        ev.push(await shot(P, id, 'beta-thuong'));
        return { status: b > 0 && a === 0 ? 'PASS' : 'FAIL', actual: `gõ beta: Beta=${b} Alpha=${a}.` };
      });
      await run(92, async (id, ev, tag) => {
        await sendNote(P, gt(tag, 'Kết luận cuộc họp'));
        await sendNote(P, gt(tag, 'Beta'));
        await searchNote(P, 'Kết luận');
        const k = await countText(P, 'Kết luận');
        const b = await countText(P, 'Beta');
        ev.push(await shot(P, id, 'co-dau'));
        return { status: k > 0 && b === 0 ? 'PASS' : 'FAIL', actual: `điền Unicode «Kết luận» (không có bộ gõ Telex trong trình duyệt tự động): Kết luận=${k} Beta=${b}.` };
      });
      await run(93, async (id, ev, tag) => {
        await sendNote(P, gt(tag, 'Alpha'));
        await searchNote(P, '%^&*()');
        const a1 = await countText(P, 'Alpha');
        const alive = /Gửi ghi chú/.test(await L.bodyText(P));
        ev.push(await shot(P, id, 'ky-tu-dac-biet'));
        await searchNote(P, '</table>');
        const a2 = await countText(P, 'Alpha');
        ev.push(await shot(P, id, 'the-html'));
        const ok = a1 === 0 && a2 === 0 && alive;
        return { status: ok ? 'PASS' : 'FAIL', actual: `từ khóa %^&*() còn Alpha=${a1}; </table> còn Alpha=${a2}; panel còn=${alive}.` };
      });
      await run(94, async (id, ev, tag) => {
        await sendNote(P, gt(tag, 'Alpha'));
        await sendNote(P, gt(tag, 'Beta'));
        await searchNote(P, '  Beta  ');
        const b = await countText(P, 'Beta');
        const a = await countText(P, 'Alpha');
        ev.push(await shot(P, id, 'trim-tim'));
        return { status: b > 0 && a === 0 ? 'PASS' : 'FAIL', actual: `từ khóa có dấu cách: Beta=${b} Alpha=${a}.` };
      });
      await run(95, async (id, ev) => {
        ev.push(await shot(P, id, 'khong-tieu-de'));
        return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không có ô tiêu đề (HKG_GCN_82) — không tìm theo tiêu đề được. Blocked, không Fail.' };
      });

      if (todo.some((c) => c.id === 'HKG_GCN_70')) {
        const id = 'HKG_GCN_70';
        const ev = [await shot(P, id, 'chu-tri')];
        const textCt = gt('GCN_70', 'GC-chủ-trì');
        await sendNote(P, textCt);
        const who = {};
        for (const al of ['thu_ky', 'ho_tro']) {
          const s = await L.login(BROWSER, al);
          sessions.push(s);
          const j = await joinRoom(s.page, mid);
          who[al] = j;
          ev.push(await shot(s.page, id, al));
          if (j.inRoom) {
            await openNotes(s.page);
            await sendNote(s.page, gt('GCN_70', al === 'thu_ky' ? 'GC-thư-ký' : 'GC-hỗ-trợ'));
            await s.page.waitForTimeout(800);
          }
        }
        await reloadNotes(P, mid);
        await searchNote(P, 'GCN_70');
        const seeTk = await countText(P, 'GC-thư-ký');
        const seeHt = await countText(P, 'GC-hỗ-trợ');
        const seeCt = await countText(P, 'GC-chủ-trì');
        ev.push(await shot(P, id, 'chi-minh'));
        const both = who.thu_ky.inRoom && who.ho_tro.inRoom;
        if (!both) {
          rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'ENV', evidence: ev, actual: `${id}: ${actor} thu_ky vào phòng=${who.thu_ky.inRoom} (status ${who.thu_ky.status}); ho_tro vào phòng=${who.ho_tro.inRoom} (status ${who.ho_tro.status}). Không đổi vai trò, không bấm Bắt đầu.` });
        } else {
          const ok = seeCt > 0 && seeTk === 0 && seeHt === 0;
          rec(id, ok ? 'PASS' : 'FAIL', { title: meta(id).caseName, priority: meta(id).priority, evidence: ev, actual: `${id}: chu_tri thấy chủ-trì=${seeCt > 0}, thấy thư-ký=${seeTk > 0}, thấy hỗ-trợ=${seeHt > 0}.` });
        }
        await purgeNotes(P, nm('GCN_70', '')).catch(() => null);
      }

      if (todo.some((c) => c.id === 'HKG_GCN_72')) {
        const id = 'HKG_GCN_72';
        const ev = [];
        const text = gt('GCN_72', 'GC-A');
        await openNotes(P);
        await sendNote(P, text);
        await safeWait(P, /Rời phòng/).catch(() => null);
        await L.dlgBtn(P, /^(Đồng ý|Xác nhận|Rời|OK)$/);
        await P.waitForTimeout(1500);
        const back = await joinRoom(P, mid);
        await openNotes(P);
        const still = await countText(P, text);
        ev.push(await shot(P, id, 'vao-lai'));
        meetingB = await seed('GCNB2');
        const jb = await joinRoom(P, meetingB.id);
        await openNotes(P);
        const onB = await countText(P, text);
        ev.push(await shot(P, id, 'phien-b'));
        q('Q-HKG-157', 'Ghi chú gắn theo phiên hay theo người', `Phòng phiên B thấy GC-A=${onB > 0} (vào được=${jb.inRoom}).`, id);
        const ok = back.inRoom && still > 0;
        rec(id, ok ? 'PASS' : 'FAIL', { title: meta(id).caseName, priority: meta(id).priority, evidence: ev, actual: `${id}: ${actor} vào lại phòng A còn GC-A=${still > 0}; phòng B thấy GC-A=${onB > 0} (join B=${jb.inRoom}). Vế phạm vi chỉ ghi nhận Q-HKG-157.` });
        await joinRoom(P, mid);
        await openNotes(P);
        await purgeNotes(P, text).catch(() => null);
      }
    }

    if (todo.some((c) => c.id === 'HKG_GCN_114') && !done('HKG_GCN_114')) {
      const id = 'HKG_GCN_114';
      const ev = [ctEv, panelEv].filter(Boolean);
      if (!noteOk) {
        rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'ENV', evidence: ev, actual: `${id}: không mở được panel. join=${ctJoin.inRoom} status=${ctJoin.status}.` });
      } else {
        const P = CT.page;
        const text = gt('GCN_114', 'GC-ct');
        const sua = gt('GCN_114', 'GC-ct-sửa');
        const st0 = ((await ADM.api('GET', '/api/meeting-config/' + meeting.id)).json || {}).meetingInformation || {};
        await sendNote(P, text);
        const shown = await countText(P, text);
        ev.push(await shot(P, id, 'sau-gui'));
        await reloadNotes(P, meeting.id);
        const f5 = await countText(P, text);
        await clickRow(P, text, 'edit|sửa|chỉnh');
        await setComposer(P, sua);
        await composerBtn(P, 'ok');
        await P.waitForTimeout(1000);
        await reloadNotes(P, meeting.id);
        const edited = await countText(P, sua);
        const old = await countText(P, text);
        ev.push(await shot(P, id, 'sau-sua'));
        await clickRow(P, sua, 'delete|xóa');
        await L.dlgBtn(P, /^(Xóa|Đồng ý|Xác nhận)$/);
        await P.waitForTimeout(1000);
        await reloadNotes(P, meeting.id);
        await searchNote(P, 'GCN_114');
        const left = await countText(P, 'GCN_114');
        const st1 = ((await ADM.api('GET', '/api/meeting-config/' + meeting.id)).json || {}).meetingInformation || {};
        ev.push(await shot(P, id, 'sau-xoa'));
        const ok = Number(st0.status) !== 2 && Number(st1.status) !== 2 && shown > 0 && f5 > 0 && edited > 0 && old === 0 && left === 0;
        rec(id, ok ? 'PASS' : 'FAIL', { title: meta(id).caseName, priority: meta(id).priority, evidence: ev, actual: `${id}: status trước/sau=${st0.status}/${st1.status} (2 = Đang diễn ra); thêm=${shown > 0}; F5=${f5 > 0}; sửa=${edited > 0} còn cũ=${old > 0}; sau xóa còn=${left}.`, cleanup: 'đã xóa ghi chú GCN_114 trong case' });
      }
    }

    if (todo.some((c) => c.id === 'HKG_GCN_115') && !done('HKG_GCN_115')) {
      const id = 'HKG_GCN_115';
      const ev = [];
      if (!ctJoin.inRoom) {
        rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'ENV', evidence: [ctEv].filter(Boolean), actual: `${id}: chu_tri không ở trong phòng.` });
      } else {
        const P = CT.page;
        await openDocs(P);
        await clickVisible(P.locator('div,span,li,[role=tab]').filter({ hasText: /^Cá nhân$/ }));
        await P.waitForTimeout(1000);
        ev.push(await shot(P, id, 'tab-ca-nhan'));
        const file = fx('valid/valid_pdf_1KB.pdf', nm('GCN_115', 'CN1.pdf'));
        const row = P.locator('div,li,tr').filter({ hasText: 'CĐ-CT' }).filter({ has: P.locator('button[aria-label="Thêm hành động"]') }).last();
        let up = 'không mở menu';
        if (await row.count()) {
          await row.locator('button[aria-label="Thêm hành động"]').last().click().catch(() => null);
          await P.waitForTimeout(500);
          const item = P.locator('.ant-dropdown-menu-item').filter({ hasText: /^Thêm tài liệu$/ }).first();
          if (await item.count()) {
            await item.click();
            await P.locator('input[type=file]').last().setInputFiles(file).catch((e) => { up = e.message; });
            await P.waitForTimeout(2000);
            const pop = P.locator('.ant-modal').filter({ hasText: /File chờ|Không thể tải/ }).last();
            up = san(await pop.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180);
            if (/File chờ xác nhận \([1-9]/.test(up)) await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
            const fail = P.locator('[role=dialog]').filter({ hasText: 'Không thể tải lên' }).last();
            if (await fail.count() && await fail.isVisible().catch(() => false)) up = 'Không thể tải lên tệp';
          }
        }
        await P.waitForTimeout(1500);
        const body1 = await L.bodyText(P);
        ev.push(await shot(P, id, 'sau-them'));
        await clickVisible(P.locator('button,span,div').filter({ hasText: /^Đã duyệt$/ }));
        await P.waitForTimeout(800);
        const bodyF = await L.bodyText(P);
        ev.push(await shot(P, id, 'loc-da-duyet'));
        await clickVisible(P.locator('div,span,li,[role=tab]').filter({ hasText: /^Phiên họp$/ }));
        await P.waitForTimeout(800);
        const bodyP = await L.bodyText(P);
        ev.push(await shot(P, id, 'tab-phien'));
        const got = body1.includes('CN1.pdf');
        const unsent = got && !/CN1\.pdf[\s\S]{0,40}(Đã duyệt|Chờ duyệt)/.test(body1);
        const filterEmpty = /Không có tài liệu/.test(bodyF) && !bodyF.includes('CN1.pdf');
        const notInMeeting = !bodyP.includes('CN1.pdf');
        const failedUp = /Không thể tải lên/.test(up);
        const ok = got && unsent && filterEmpty && notInMeeting && !failedUp;
        rec(id, ok ? 'PASS' : 'FAIL', {
          title: meta(id).caseName, priority: meta(id).priority, evidence: ev,
          label: ok ? undefined : 'Potential Failure — không log bug (H-02)',
          actual: `${id}: tải «${up}»; CN1 trên tab Cá nhân=${got}; chưa gửi=${unsent}; lọc Đã duyệt không còn file=${filterEmpty}; tab Phiên họp không có CN1=${notInMeeting}.`,
        });
        await deleteTagged(CT.page, meeting.id, 'GCN_115').catch(() => null);
      }
    }

    if (todo.some((c) => c.id === 'HKG_GCN_96')) {
      const id = 'HKG_GCN_96';
      const ev = [];
      if (!ctJoin.inRoom) {
        rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'ENV', evidence: [ctEv].filter(Boolean), actual: `${id}: không ở trong phòng để mở PDF.` });
      } else {
        await openDocs(CT.page);
        await clickVisible(CT.page.locator('div,span,li,[role=tab]').filter({ hasText: /^Phiên họp$/ }));
        const title = CT.page.locator('.meeting-tree-title').filter({ hasText: /TL1\.pdf/ }).first();
        if (await title.count()) await title.dblclick().catch(() => null);
        await CT.page.waitForTimeout(2500);
        ev.push(await shot(CT.page, id, 'trinh-xem'));
        const info = await CT.page.evaluate(() => {
          const t = document.body.innerText || '';
          const btns = [...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => (b.getAttribute('aria-label') || b.title || b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
          return { hasSave: /Lưu và Đồng bộ|Lưu và đồng bộ/.test(t), btns: [...new Set(btns)].slice(0, 25) };
        });
        lesson('Trình xem PDF nút: ' + info.btns.slice(0, 12).join(' | '), 'HKG_GCN_96–106 chú thích');
        const rest = [];
        for (let n = 97; n <= 106; n++) if (todo.some((c) => c.id === 'HKG_GCN_' + n)) rest.push('HKG_GCN_' + n);
        if (!info.hasSave) {
          fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch công cụ chú thích PDF\n\n- Đã mở TL1 trên chu_tri (phiên Công bố).\n- Không thấy «Lưu và Đồng bộ». Nút: ${info.btns.join(', ')}\n- Case cùng nguyên nhân không chạy lặp: ${rest.join(', ')}\n`, 'utf8');
          rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'FEATURE', evidence: ev, actual: `${id}: không có «Lưu và Đồng bộ» / công cụ chú thích. Nút trình xem: ${info.btns.join(' | ') || '(không đọc được)'}. Case Blocked theo tiền đề, không Fail.` });
          for (const rid of rest) {
            const c = meta(rid);
            rec(rid, 'NOT-RUN', { title: c.caseName, priority: c.priority, cause: 'FEATURE', actual: `${rid}: cùng phát hiện HKG_GCN_96 — không có công cụ chú thích PDF. Không lặp 10 lần cùng một quan sát.` });
          }
        } else {
          rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'TOOL', evidence: ev, actual: `${id}: có chữ «Lưu và Đồng bộ» nhưng lượt này chưa thêm được chú thích trang 2 (chưa map control vẽ). Không ghi PASS.` });
          for (const rid of rest) rec(rid, 'NOT-RUN', { title: meta(rid).caseName, priority: meta(rid).priority, cause: 'TOOL', actual: `${rid}: công cụ có mặt; chưa có bước vẽ chú thích nên không chạy tiếp.` });
        }
        await CT.page.keyboard.press('Escape').catch(() => null);
      }
    }

    if (todo.some((c) => c.id === 'HKG_GCN_116') && !done('HKG_GCN_116')) {
      const id = 'HKG_GCN_116';
      const ev = [];
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gcn116-'));
        const fp = path.join(dir, nm('GCN_116', 'CN-bien.pdf'));
      try {
        const head = Buffer.from('%PDF-1.4\n%QA-AUTOTEST sized\n');
        const buf = Buffer.alloc(52428800, 0x20);
        head.copy(buf);
        fs.writeFileSync(fp, buf);
        const len = fs.statSync(fp).size;
        const writes = [];
        TV.page.on('response', (r) => { if (r.request().method() !== 'GET' && /\/api\//.test(r.url())) writes.push(`${r.request().method()} ${r.status()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')}`); });
        await openPersonal(TV.page, meeting.id);
        const topic = nm('GCNB', 'CĐ-TV');
        const row = TV.page.locator('tr').filter({ hasText: topic }).last();
        await row.locator('button[aria-label="Thêm hành động"], button').last().click({ timeout: 5000 }).catch(() => null);
        await TV.page.waitForTimeout(600);
        await clickVisible(TV.page.locator('.ant-dropdown-menu-item').filter({ hasText: /^Thêm tài liệu$/ }));
        await TV.page.locator('input[type=file]').last().setInputFiles(fp);
        let pop = '';
        for (let i = 0; i < 40; i++) {
          await TV.page.waitForTimeout(500);
          const d = TV.page.locator('.ant-modal').last();
          if (await d.count()) pop = san(await d.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 240);
          if (/File chờ|không|vượt|tải lên|lỗi/i.test(pop)) break;
        }
        const toast = await toastPoll(TV.page, 8);
        ev.push(await shot(TV.page, id, 'sau-tai'));
        q('Q-HKG-26', 'Ngưỡng dung lượng tài liệu cá nhân', `File đúng ${len} byte: popup «${pop}»; toast «${toast}»; HTTP ${writes.filter((w) => /upload|attachment/i.test(w)).join(' | ') || writes.slice(-4).join(' | ')}.`, id);
        rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'SPEC', evidence: ev, actual: `${id}: chỉ ghi nhận, không chấm. Kích thước đo được ${len} byte. Popup «${pop}». Toast «${toast}». Request ${writes.slice(-6).join(' | ') || 'không'}. Gắn Q-HKG-26.` });
        await deleteTagged(TV.page, meeting.id, 'GCN_116').catch(() => null);
        const name116 = nm('GCN_116', 'CN-biên.pdf');
        if ((await L.bodyText(TV.page)).includes('CN-biên') || (await L.bodyText(TV.page)).includes('CN-bien')) {
          await deleteTagged(TV.page, meeting.id, 'GCN_116');
        }
        void name116;
      } finally { fs.rmSync(dir, { recursive: true, force: true }); }
    }

    if (todo.some((c) => c.id === 'HKG_GCN_118') && !done('HKG_GCN_118')) {
      const id = 'HKG_GCN_118';
      const ev = [];
      if (!noteOk) {
        rec(id, 'BLOCKED', { title: meta(id).caseName, priority: meta(id).priority, cause: 'ENV', evidence: [panelEv].filter(Boolean), actual: `${id}: không có panel Ghi chú để sửa đồng thời.` });
      } else {
        const P = CT.page;
        const goc = gt('GCN_118', 'GC-gốc');
        const t1 = gt('GCN_118', 'GC-tab1');
        const t2 = gt('GCN_118', 'GC-tab2');
        await openNotes(P);
        await sendNote(P, goc);
        const p2 = await CT.ctx.newPage();
        await p2.goto(P.url(), { waitUntil: 'domcontentloaded' }).catch(() => null);
        await p2.waitForTimeout(3000);
        if (!inRoomUrl(p2.url())) await safeWait(p2, /Tham gia phiên họp/);
        if (!inRoomUrl(p2.url())) {
          await p2.goto(`${L.BASE}/admin/meetings/${meeting.id}/join`, { waitUntil: 'domcontentloaded' }).catch(() => null);
          await p2.waitForTimeout(2500);
        }
        await p2.waitForTimeout(2000);
        await openNotes(p2);
        if (headed) {
          console.log('\n>>> HEADED GCN_118: panel Ghi chú đã mở ở 2 tab cửa sổ chu_tri (cùng phiên); đã có ghi chú gốc.');
          console.log('>>> Bỏ qua cửa sổ admin_A (seed) và thanh_vien (canary) — chỉ thao tác 2 tab chu_tri.');
          console.log('>>> Bạn: sửa/lưu đè 2 tab → F5 → xem còn đúng 1 ghi chú. Xong → Resume Inspector.\n');
          await P.pause();
          ev.push(await shot(P, id, 'tab1-manual'));
          ev.push(await shot(p2, id, 'tab2-manual'));
          await reloadNotes(P, meeting.id).catch(() => null);
          const n1 = await countText(P, 'GCN_118');
          const has1 = await countText(P, t1);
          const has2 = await countText(P, t2);
          const has0 = await countText(P, goc);
          ev.push(await shot(P, id, 'sau-f5-manual'));
          rec(id, 'RECORDED', {
            title: meta(id).caseName, priority: meta(id).priority, evidence: ev,
            actual: `${id}: QA headed thủ công. Sau pause/F5: số dòng GCN_118=${n1}; thấy tab1=${has1 > 0}; tab2=${has2 > 0}; còn gốc=${has0 > 0}.`,
          });
        } else {
          await clickRow(P, goc, 'edit|sửa|chỉnh');
          await clickRow(p2, goc, 'edit|sửa|chỉnh');
          await setComposer(p2, t2);
          await composerBtn(p2, 'ok');
          await p2.waitForTimeout(1000);
          const toast2 = await toastPoll(p2, 6);
          await setComposer(P, t1);
          await composerBtn(P, 'ok');
          await P.waitForTimeout(1000);
          const toast1 = await toastPoll(P, 6);
          ev.push(await shot(P, id, 'tab1'));
          ev.push(await shot(p2, id, 'tab2'));
          await reloadNotes(P, meeting.id);
          await reloadNotes(p2, meeting.id);
          const n1 = await countText(P, 'GCN_118');
          const has1 = await countText(P, t1);
          const has2 = await countText(P, t2);
          const has0 = await countText(P, goc);
          ev.push(await shot(P, id, 'sau-f5'));
          const one = (has1 > 0) !== (has2 > 0) && has0 === 0;
          rec(id, one && n1 === 1 ? 'PASS' : (n1 === 0 ? 'FAIL' : 'FAIL'), {
            title: meta(id).caseName, priority: meta(id).priority, evidence: ev,
            actual: `${id}: toast tab2 «${toast2}»; toast tab1 «${toast1}»; sau F5 số dòng GCN_118=${n1}; tab1=${has1 > 0}; tab2=${has2 > 0}; còn gốc=${has0 > 0}. Bản thắng: ${has1 && !has2 ? 'tab1' : has2 && !has1 ? 'tab2' : 'không tách được'}.`,
          });
        }
        await purgeNotes(P, 'GCN_118').catch(() => null);
        await p2.close().catch(() => null);
      }
    }
  } catch (e) {
    console.error(e);
    FP.envGate = FP.envGate.startsWith('ĐẠT') ? FP.envGate : ('KHÔNG ĐẠT — ' + String(e.message).split('\n')[0]);
    if (!/ENV-GATE-FAILED/.test(String(e.message)) && process.exitCode !== 2) {
      const rest = CASES.filter((c) => numOf(c.id) >= 61 && numOf(c.id) <= 118 && !done(c.id));
      for (const c of rest) rec(c.id, 'BLOCKED', { title: c.caseName, priority: c.priority, cause: /^DATA|^ENV|^FEATURE/.test(e.message) ? e.message.slice(0, 3) === 'DAT' ? 'DATA' : e.message.slice(0, 3) : 'TOOL', actual: `${c.id}: dừng batch — ${String(e.message).split('\n')[0]}` });
    }
  } finally {
    let fileLeft = null;
    try {
      const notePages = sessions.filter((s) => s && s !== TV && noteOkSafe(s));
      let leftNotes = 0;
      for (const s of notePages) {
        if (!meeting) break;
        await joinRoom(s.page, meeting.id).catch(() => null);
        if (!inRoomUrl(s.page.url())) continue;
        await openNotes(s.page).catch(() => null);
        await searchNote(s.page, '').catch(() => null);
        const blob = await L.bodyText(s.page);
        for (let n = 61; n <= 118; n++) {
          const needle = `GCN_${n} ${RUN}`;
          if (!blob.includes(needle)) continue;
          const r = await purgeNotes(s.page, needle).catch(() => ({ left: 0 }));
          leftNotes += r.left || 0;
        }
      }
      if (meetingB && CT && noteOkSafe(CT)) {
        await joinRoom(CT.page, meetingB.id).catch(() => null);
        if (inRoomUrl(CT.page.url())) {
          await openNotes(CT.page).catch(() => null);
          const r = await purgeNotes(CT.page, `GCN_72 ${RUN}`).catch(() => ({ left: 0 }));
          leftNotes += r.left || 0;
        }
      }
      if (meeting) CLEAN.push({ id: meeting.id, title: 'ghi chú GCN_61–118 trong phòng GCNB', meetingLeft: 0, filesLeft: leftNotes, names: [] });
      if (TV && meeting && noteOkSafe(TV)) {
        await openPersonal(TV.page, meeting.id);
        const blob = await L.bodyText(TV.page);
        for (let n = 61; n <= 118; n++) {
          if (blob.includes(`GCN_${n}`) && blob.includes(RUN)) await deleteTagged(TV.page, meeting.id, `GCN_${n}`).catch(() => null);
        }
        await openPersonal(TV.page, meeting.id);
        const again = await L.bodyText(TV.page);
        fileLeft = (again.match(new RegExp(`QA-AUTOTEST GCN_(6[1-9]|[7-9]\\d|1[01]\\d) ${RUN}`, 'g')) || []).length;
      }
    } catch (_) {}
    for (const s of sessions) await s.ctx.close().catch(() => null);
    if (ADM) {
      await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
      for (const m of created) {
        const r = await L.cleanupMeeting(ADM, m.id, m.title).catch((e) => ({ steps: [e.message], left: '?' }));
        CLEAN.push({ id: m.id, title: (m.title || '').replace(RUN, '<RUN_ID>'), meetingLeft: r.left, filesLeft: null, names: r.steps });
      }
      const titles = created.map((m) => m.title);
      let left = 0;
      for (const title of titles) {
        const q = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${String(title).replace(/'/g, "''")}'&$select=Id`);
        left += ((q.json && q.json.value) || []).length;
      }
      FP.sweeper = `đọc lại ${titles.length} phiên GCNB/GCNB2 của RUN ${RUN}: còn ${left}. Dòng tài liệu cá nhân GCN_61–118 trên màn thanh_vien: ${fileLeft == null ? 'không đọc lại được' : fileLeft}.`;
      console.log(FP.sweeper);
      await ADM.ctx.close().catch(() => null);
    }
    const hy = hygieneIssues(results);
    if (hy.length) { FP.hygiene = 'INVALIDATED — ' + hy.join('; '); FP.invalidated = true; }
    else FP.hygiene = 'SẠCH';
    writeReport();
    if (BROWSER) await BROWSER.close().catch(() => null);
  }
  const fail = results.some((r) => r.status === 'FAIL');
  const dirty = /còn [1-9]/.test(FP.sweeper || '') || /thanh_vien: ([1-9]|không đọc)/.test(FP.sweeper || '') || CLEAN.some((c) => c.meetingLeft > 0 || (typeof c.filesLeft === 'number' && c.filesLeft > 0));
  if (!process.exitCode) process.exit(FP.invalidated ? 2 : fail || dirty ? 1 : 0);
}

function noteOkSafe(s) { return s && s.page && !s.page.isClosed(); }

main().catch((e) => { console.error(e); try { writeReport('Lỗi ngoài: ' + e.message); } catch (_) {} process.exit(2); });
