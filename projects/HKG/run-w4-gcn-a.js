/**
 * HKG · Ghi chú & Tài liệu cá nhân — nửa đầu HKG_GCN_01…60.
 * Chỉ case chưa có kết quả đo (actual/evidence). Bỏ [security]/XSS. Không đụng GCN_61+.
 * Không bấm «Bắt đầu phiên». Không đổi vai trò. Dọn đúng QA-AUTOTEST GCN_* + RUN_ID của lượt này.
 *
 *   node --use-system-ca projects/HKG/run-w4-gcn-a.js
 */
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');
const REPO = path.join(__dirname, '..', '..');
const { xacNhanDungHe } = require(path.join(REPO, 'shared', 'measurement-integrity', 'dau-van-tay'));

const EXPECTED = 'https://hopkhonggiay.ddns.net';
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
const { Form } = require('./w4-form');
const CASES = require('./testcases/imeeting/tc-data/gcn');

const RUN = L.RUN_ID;
const FIX = path.join(REPO, 'shared', 'upload-fixtures', 'data');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-gcn-a-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const results = [];
const CLEAN = [];
const QUESTIONS = [];
const LESSONS = [];
const T0 = new Date();
const FP = {
  url: L.BASE, runId: RUN, started: T0.toISOString(),
  accounts: ['admin_A', 'chu_tri', 'thanh_vien'],
  selftest: null, hygiene: 'chưa chấm', envGate: 'chưa', bundle: null, commit: null,
};
const WAIT_RE = [/^Đang tải/i, /^Loading/i, /^Đang tìm kiếm/i, /^Vui lòng thử lại$/i, /^\.{2,}$/, /^$/];

function q(id, title, why, affected) {
  if (QUESTIONS.some((x) => x.id === id)) return;
  QUESTIONS.push({ id, title, why, affected });
}

function lesson(obs, deXuat) {
  LESSONS.push({ obs, deXuat });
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
    { id: 'A', status: 'PASS', actual: 'A bộ đếm Tổng 1' },
    { id: 'B', status: 'PASS', actual: 'B bộ đếm Tổng 0 và toast khác' },
  ]);
  const fxOk = ['valid/valid_pdf_100KB.pdf', 'valid/valid_pdf_1MB.pdf', 'valid/valid_docx_50KB.docx', 'valid/valid_png_500KB.png', 'empty/empty_pdf_0B.pdf', 'invalid/invalid_exe_10KB.exe']
    .every((r) => fs.existsSync(path.join(FIX, r)));
  let aliasOk = true;
  try { for (const a of ['admin_A', 'chu_tri', 'thanh_vien', 'ho_tro']) if (!L.loadAlias(a).user) aliasOk = false; }
  catch (_) { aliasOk = false; }
  const sec = isSecurity({ id: 'X', caseName: '[security] XSS', prerequisites: '', steps: '', expectedResult: '' });
  const keep = !isSecurity(CASES.find((c) => c.id === 'HKG_GCN_01'));
  return { ok: bad.length === 1 && good.length === 0 && fxOk && aliasOk && sec && keep, fxOk, aliasOk, sec, keep, bad: bad.length, good: good.length };
}

function isSecurity(c) {
  const blob = [c.caseName, c.prerequisites, c.steps, c.expectedResult, c.technique].join('\n');
  return /\[security\]|lane `security`|document\.title=.XSS|<img src=x onerror/i.test(blob);
}
function numOf(id) { return Number(String(id).replace(/\D/g, '')); }

function latestMeasured() {
  const dir = path.join(__dirname, 'results');
  const map = {};
  let dirs = [];
  try { dirs = fs.readdirSync(dir); } catch (_) { return map; }
  for (const d of dirs) {
    if (d.startsWith('w4-gcn-a-')) continue;
    for (const name of ['RESULT.json', 'results.json']) {
      const f = path.join(dir, d, name);
      if (!fs.existsSync(f)) continue;
      let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { continue; }
      for (const r of j.results || []) {
        if (!r || !/^HKG_GCN_/.test(r.id || '')) continue;
        const n = numOf(r.id);
        if (n < 1 || n > 60) continue;
        const ev = (r.evidence && r.evidence.length) || 0;
        const actual = String(r.actual || '').trim();
        const real = ['PASS', 'FAIL', 'OBSERVED', 'INVALIDATED'].includes(r.status)
          || (r.status === 'BLOCKED' && (ev > 0 || actual.length > 40));
        if (!real) continue;
        if (!map[r.id] || d > map[r.id].run) map[r.id] = { run: d, status: r.status };
      }
    }
  }
  return map;
}

const MEASURED = latestMeasured();const ONLY=(process.argv[2]||'').split(',').filter(Boolean);if(ONLY.length)for(const id of ONLY)delete MEASURED[id];
const ROOM = new Set([2, 3, 4, 6, 7, 10, 12, 13, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 40, 42, 43, 44, 45, 49, 50, 51, 57, 59, 60]);

function writeReport(extra) {
  const c = (s) => results.filter((r) => r.status === s).length;
  const md = [];
  md.push('# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_01–60)', '');
  md.push('## Dấu vân tay môi trường');
  md.push(`- URL đã bắn vào: ${FP.urlFired || FP.url}`);
  md.push(`- Commit / phiên bản: ${FP.commit || '?'}${FP.bundle ? ' · bundle ' + String(FP.bundle).split('/').pop() : ''}`);
  md.push(`- Tài khoản: ${FP.accounts.join(', ')}`);
  md.push(`- Thời điểm: ${FP.started} → ${new Date().toISOString()}`);
  md.push(`- Run ID: ${RUN} | Môi trường: stag`);
  md.push(`- Tiến độ: ${results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · NOT-RUN ${c('NOT-RUN')} · OBSERVED ${c('OBSERVED')} · INVALIDATED ${c('INVALIDATED')}`);
  md.push(`- Cổng dụng cụ đo: ${FP.selftest || '—'} · Vệ sinh dữ liệu: ${FP.hygiene}`);
  md.push(`- Cổng môi trường: ${FP.envGate}`);
  md.push('- Phân tầng: T2 (Playwright). Lane: ui. security không chạy (không được gọi tên).');
  md.push('');
  if (FP.invalidated) {
    md.push('> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số ở trên sang báo cáo khác. Giữ file làm bằng chứng dụng cụ.', '');
  }
  md.push('## Giới hạn của phép đo này');
  md.push('- Không bấm «Bắt đầu phiên», không đổi vai trò, không đụng GCN_61 trở đi, không đụng dữ liệu agent Thư viện.');
  md.push('- Case trong phòng của `thanh_vien` cần phiên «Đang diễn ra». Lượt này không bắt đầu phiên (phiên đã bắt đầu khó xóa sạch — Q-HKG-106).');
  md.push('- Q-HKG-26 chưa chốt [MAX_SIZE] → HKG_GCN_16 không sinh file, không tự đặt ngưỡng.');
  md.push('- Nhãn lệch spec UI cũ ghi «Spec mismatch», không kết luận bug và không tạo ticket.');
  if (extra) md.push('', extra);
  md.push('');
  for (const stt of ['FAIL', 'BLOCKED', 'OBSERVED', 'INVALIDATED', 'NOT-RUN', 'PASS']) {
    const rs = results.filter((r) => r.status === stt);
    if (!rs.length) continue;
    md.push(`## ${stt}`);
    if (stt === 'PASS') { md.push(rs.map((r) => r.id.replace('HKG_', '')).join(' · '), ''); continue; }
    for (const r of rs) {
      md.push(`### ${r.id} — ${r.title || ''}`);
      md.push(`- Ưu tiên: ${r.priority || '?'}${r.cause ? ' · nguyên nhân: ' + r.cause : ''}`);
      md.push(`- Thực tế: ${san(r.actual || r.summary || '')}`);
      if (r.evidence && r.evidence.length) md.push(`- Bằng chứng: ${r.evidence.join(' · ')}`);
      if (r.cleanup) md.push(`- Dọn: ${r.cleanup}`);
      md.push('');
    }
  }
  const filesLeft = CLEAN.filter((x) => typeof x.filesLeft === 'number' && x.filesLeft > 0);
  const meetLeft = CLEAN.filter((x) => x.meetingLeft > 0);
  md.push('## Dọn dẹp');
  md.push(`- Đã dọn ${CLEAN.length} phiên mang \`QA-AUTOTEST GCN_\` + \`${RUN}\`.`);
  md.push(`- Phiên còn sót (API đọc lại): ${meetLeft.length}. File/nhóm cá nhân còn sót sau khi đọc lại: ${filesLeft.length}.`);
  if (filesLeft.length) md.push(`- CLEANUP_FAILED file: ${filesLeft.map((x) => x.title + '=' + x.filesLeft).join('; ')}`);
  if (meetLeft.length) md.push(`- CLEANUP_FAILED phiên: ${meetLeft.map((x) => x.title).join('; ')}`);
  md.push(`- Sweeper cuối: ${FP.sweeper || 'chưa'}`);
  md.push('');
  md.push('## Bài học UI / TC đề xuất');
  if (!LESSONS.length) md.push('- Chưa thấy control mới ngoài bước case (hoặc lượt dừng trước khi vào UI).');
  else LESSONS.forEach((l, i) => md.push(`| L${i + 1} | ${l.obs} | ${l.deXuat} | chưa (ngoài file được phép sửa) |`));
  md.push('');
  md.push('## Sổ câu hỏi');
  if (!QUESTIONS.length) md.push('- Không phát sinh câu mới ngoài các Q đã có trong case.');
  else for (const x of QUESTIONS) md.push(`### ${x.id} — ${x.title}`, `- Vấn đề: ${x.why}`, `- Ảnh hưởng: ${x.affected}`, '');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN, questions: QUESTIONS }, null, 2));
  fs.writeFileSync(path.join(OUT, 'QUESTIONS.md'), QUESTIONS.map((x) => `### ${x.id} — ${x.title}\n- Vấn đề: ${x.why}\n- Ảnh hưởng: ${x.affected}\n`).join('\n') || '# Không có câu mới\n', 'utf8');
}

function rec(id, status, o = {}) {
  if (status === 'PASS' && !(o.evidence && o.evidence.length)) {
    status = 'BLOCKED';
    o.cause = o.cause || 'TOOL';
    o.actual = 'Không có ảnh bằng chứng — không ghi PASS (E-03). ' + (o.actual || '');
  }
  const r = { id, status, title: o.title || '', priority: o.priority || '', cause: o.cause, actual: san(o.actual || o.summary || ''), summary: san(o.summary || o.actual || ''), evidence: o.evidence || [], cleanup: o.cleanup, time: new Date().toISOString() };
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
const mime = (name) => {
  const e = (name.split('.').pop() || '').toLowerCase();
  return { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', png: 'image/png', exe: 'application/octet-stream' }[e] || 'application/octet-stream';
};
const fx = (rel, name) => ({ name, mimeType: mime(name), buffer: fs.readFileSync(path.join(FIX, rel)) });
const nm = (tag, suffix) => `QA-AUTOTEST ${tag} ${RUN} ${suffix}`;
const counters = (t) => (String(t).match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt)[^\d]{0,6}\d+(\/\d+)?/g) || []).join(' · ');
const toastOf = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
async function toastPoll(page, n = 10) { let t = ''; for (let i = 0; i < n; i++) { await page.waitForTimeout(250); const x = await toastOf(page); if (x && !t.includes(x)) t += (t ? ' | ' : '') + x; } return san(t); }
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
async function clickChip(page, re) {
  const loc = page.locator('button, [role=button], [role=tab], a, span, div').filter({ hasText: re });
  let best = null; let bestLen = 80; const n = Math.min(await loc.count(), 40);
  for (let i = 0; i < n; i++) {
    const e = loc.nth(i);
    if (!(await e.isVisible().catch(() => false))) continue;
    const t = ((await e.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
    if (t && t.length < bestLen && re.test(t)) { best = e; bestLen = t.length; }
  }
  if (!best) return false;
  const t = ((await best.innerText().catch(() => '')) || '').trim();
  if (/^Bắt đầu/.test(t)) throw new Error('TOOL: từ chối bấm «' + t + '»');
  await best.click({ timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(800);
  return true;
}

let ADM, TV, CT, IDS = {}, TPL, BROWSER;
const created = [];

async function seed(tag, opts = {}) {
  for (let k = 1; k <= 3; k++) {
    try {
      const m = await L.seedMeeting(ADM, IDS, TPL, { tag, durMin: 120, ...opts });
      created.push(m);
      return m;
    } catch (e) {
      if (k === 3 || !/409/.test(String(e.message))) throw e;
      await L.sleep(4000 * k);
    }
  }
}
async function topicOf(m, tag, extra = {}) {
  const topic = nm(tag, 'CĐ1');
  const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
  await D.open();
  const i = await D.addTopic(topic);
  await D.setSw(i, 'tuDongDuyet', false);
  const a = await D.pick(D.selectOf(i, 'duyetCD'), 'QA-AUTOTEST Chủ trì');
  if (!a.ok) throw new Error('DATA: không chọn người duyệt chủ đề. Gợi ý: ' + (a.opts || []).slice(0, 4).join(' / '));
  const who = extra.preparers || ['QA-AUTOTEST Thành viên'];
  for (const w of who) {
    const b = await D.pick(D.selectOf(i, 'chuanBi'), w);
    if (!b.ok) throw new Error('DATA: không chọn người chuẩn bị «' + w + '»');
  }
  const toast = await D.save();
  if (!/thành công/i.test(toast)) throw new Error('DATA: Lưu chủ đề không thành công: ' + toast);
  await D.closeConfirm().catch(() => null);
  await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  return topic;
}
async function openPersonal(page, meetingId) {
  await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
  await page.waitForTimeout(1200);
  const ok = await clickVisible(page.locator('li, a, [role=menuitem], span').filter({ hasText: /^Tài liệu cá nhân$/ }));
  await page.waitForTimeout(2200);
  return ok;
}
async function body(page) { return san(await L.bodyText(page)); }
async function menuOf(page, rowText) {
  const row = page.locator('tr').filter({ hasText: rowText }).last();
  if (!(await row.count())) return { ok: false, items: '', row: false };
  const b = row.locator('button[aria-label="Thêm hành động"]');
  if (await b.count()) await b.last().click({ timeout: 5000 }).catch(() => null);
  else await row.locator('button').last().click({ timeout: 5000 }).catch(() => null);
  await page.waitForTimeout(700);
  const menu = page.locator('.ant-dropdown:not(.ant-dropdown-hidden)');
  const items = san(await menu.innerText().catch(() => '')).replace(/\s+/g, ' | ');
  return { ok: true, items, row: true, menu };
}
async function pickMenu(page, rowText, re) {
  const m = await menuOf(page, rowText);
  if (!m.ok) return m;
  const hit = await clickVisible(page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item, [role=menuitem]').filter({ hasText: re }));
  return { ...m, hit };
}
async function addFile(page, topic, file) {
  const m = await pickMenu(page, topic, /^Thêm tài liệu$/);
  if (!m.hit) return { ok: false, menu: m.items, toast: '', pending: '' };
  await page.waitForTimeout(1200);
  await page.locator('input[type=file]').last().setInputFiles(file);
  let pop = '';
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(250);
    const d = page.locator('.ant-modal').filter({ hasText: /Kéo file|File chờ|không hợp lệ|tải lên/i }).last();
    if (await d.count()) pop = san(await d.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
  }
  const toast = await toastPoll(page, 6);
  const confirm = page.locator('.ant-modal').filter({ hasText: /File chờ xác nhận|Kéo file/ }).last().locator('button').filter({ hasText: /^Xác nhận$/ });
  let confirmed = false;
  if (await confirm.count() && await confirm.last().isVisible().catch(() => false) && /File chờ xác nhận \([1-9]/.test(pop)) {
    await confirm.last().click({ timeout: 5000 }).catch(() => null);
    confirmed = true;
    await page.waitForTimeout(2000);
  }
  return { ok: confirmed || /thành công/i.test(toast), menu: m.items, toast: toast || await toastPoll(page, 4), pending: pop, confirmed };
}
async function closePop(page) {
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(300);
}
function mineRows(text, tag) {
  return String(text).split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.includes(RUN) && s.includes(tag) && s.includes('QA-AUTOTEST') && (/\.(pdf|docx|png|exe)/i.test(s) || /Nhóm/.test(s)));
}
async function countMine(page, tag) {
  const rows = await page.locator('tr').evaluateAll((els, rid) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t.includes(rid)), RUN);
  return rows.filter((t) => t.includes(tag) && t.includes('QA-AUTOTEST') && (/\.(pdf|docx|png|exe)/i.test(t) || /Nhóm/.test(t)));
}
async function deleteMine(page, meetingId, tag) {
  await openPersonal(page, meetingId);
  for (let n = 0; n < 10; n++) {
    const rows = page.locator('tr').filter({ hasText: RUN }).filter({ hasText: tag });
    let target = null;
    const c = await rows.count();
    for (let i = c - 1; i >= 0; i--) {
      const t = ((await rows.nth(i).innerText().catch(() => '')) || '').replace(/\s+/g, ' ');
      if (!t.includes(RUN) || !t.includes('QA-AUTOTEST')) continue;
      if (/CĐ1/.test(t) && !/\.(pdf|docx|png|exe)/i.test(t) && !/Nhóm/.test(t)) continue;
      if (/\.(pdf|docx|png|exe)/i.test(t) || /Nhóm/.test(t)) { target = rows.nth(i); break; }
    }
    if (!target) break;
    const label = ((await target.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 80);
    const btn = target.locator('button[aria-label="Thêm hành động"]');
    if (await btn.count()) await btn.last().click({ timeout: 4000 }).catch(() => null);
    else await target.locator('button').last().click({ timeout: 4000 }).catch(() => null);
    await page.waitForTimeout(600);
    const menu = san(await page.locator('.ant-dropdown:not(.ant-dropdown-hidden)').innerText().catch(() => ''));
    if (/Hủy Duyệt|Thu hồi/.test(menu) && !/\bXóa\b/.test(menu)) {
      await clickVisible(page.locator('.ant-dropdown-menu-item').filter({ hasText: /Hủy Duyệt|Thu hồi/ }));
      await page.waitForTimeout(500);
      await L.dlgBtn(page, /^(Đồng ý|Xác nhận|Xóa|Hủy Duyệt)$/);
      await page.waitForTimeout(1200);
      continue;
    }
    if (!/Xóa/.test(menu)) { await closePop(page); continue; }
    await clickVisible(page.locator('.ant-dropdown-menu-item').filter({ hasText: /^Xóa$/ }));
    await page.waitForTimeout(600);
    await L.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận)$/);
    await page.waitForTimeout(1200);
  }
  await openPersonal(page, meetingId);
  const left = await countMine(page, tag);
  return { left: left.length, names: left.map((t) => t.slice(0, 80)) };
}
async function dropMeeting(m, tag, who = null) {
  const page = (who && who.page) || (TV && TV.page);
  let files = { left: null, names: [] };
  if (page && m) {
    try { files = await deleteMine(page, m.id, tag); }
    catch (e) { files = { left: -1, err: String(e.message).split('\n')[0] }; }
  }
  let meet = { left: null, steps: [] };
  if (ADM && m) {
    await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
    meet = await L.cleanupMeeting(ADM, m.id, m.title);
  }
  const row = { id: m && m.id, title: m ? m.title.replace(RUN, '<RUN_ID>') : tag, filesLeft: files.left, names: files.names, meetingLeft: meet.left, steps: meet.steps, err: files.err };
  CLEAN.push(row);
  return row;
}

async function reloadPersonal(page, meetingId) {
  await openPersonal(page, meetingId);
  return body(page);
}
async function rowText(page, fileName) {
  const row = page.locator('tr').filter({ hasText: fileName }).last();
  if (!(await row.count())) return '';
  return san(await row.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 220);
}
async function openPanel(meetingId) {
  await CT.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await CT.page.waitForTimeout(4000);
  return body(CT.page);
}
async function panelAct(meetingId, fileName, action, reason) {
  await openPanel(meetingId);
  const row = CT.page.locator('tr').filter({ hasText: fileName }).first();
  const seen = (await row.count()) > 0;
  if (!seen) return { seen: false, toast: '', row: '' };
  const cb = row.locator('input[type=checkbox]').first();
  if (await cb.count()) await cb.check({ force: true }).catch(() => null);
  await CT.page.waitForTimeout(500);
  const clicked = await clickVisible(CT.page.locator('button').filter({ hasText: new RegExp('^\\s*' + action + '\\s*$') }));
  await CT.page.waitForTimeout(800);
  if (reason) {
    const ta = CT.page.locator('[role=dialog] textarea, .ant-modal textarea').last();
    if (await ta.count()) await ta.fill(reason).catch(() => null);
  }
  await L.dlgBtn(CT.page, /^(Đồng ý|Xác nhận|Từ chối|Duyệt)$/);
  const toast = await toastPoll(CT.page, 8);
  await CT.page.waitForTimeout(1200);
  const after = await rowText(CT.page, fileName);
  return { seen, clicked, toast, row: after };
}

function budget(ms, fn) {
  let timer;
  return Promise.race([
    fn(),
    new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('TOOL: quá thời gian ' + ms + 'ms')), ms); }),
  ]).finally(() => clearTimeout(timer));
}

const roomProbe = { done: false, ok: false, actual: '', evidence: [] };

async function probeRoom() {
  if (roomProbe.done) return roomProbe;
  roomProbe.done = true;
  let m = null;
  try {
    m = await seed('GCN_ROOM', { startInMin: 2, durMin: 90 });
    const topic = await topicOf(m, 'GCN_ROOM');
    const wait = (m.realStart ? m.realStart.getTime() : Date.now()) - Date.now() + 15000;
    if (wait > 0 && wait < 180000) { console.log('chờ tới giờ phiên thăm dò', Math.round(wait / 1000), 's'); await L.sleep(wait); }
    const p = TV.page;
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await L.waitClick(p, /Xác nhận tham gia/).catch(() => null);
    await p.waitForTimeout(1000);
    const joined = await L.waitClick(p, /Tham gia phiên họp/);
    await p.waitForTimeout(3500);
    const stt = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingInformation || {};
    const url = p.url();
    const ev = await shot(p, 'HKG_GCN_ROOM', 'tham-gia-khong-bat-dau');
    const btns = (await L.buttonsOf(p)).filter((s) => /Bắt đầu|Tham gia|Rời|Tài liệu|Ghi chú/.test(s)).join(' / ');
    roomProbe.evidence = [ev];
    roomProbe.ok = /join=1/.test(url) && Number(stt.status) === 2;
    roomProbe.actual = `thanh_vien bấm Tham gia=${joined}; URL ${url.replace(L.BASE, '')}; status API=${stt.status}; không bấm «Bắt đầu phiên». Nút thấy: ${btns}. Hàng chủ đề «${topic}».`;
    roomProbe.ev = ev;
    if (!roomProbe.ok) {
      q('Q-HKG-106', 'Phiên đã bắt đầu có xóa sạch được không', 'Lượt này không bấm Bắt đầu phiên. thanh_vien không vào phòng khi phiên còn Công bố.', 'mọi HKG_GCN trong phòng (02–04, 06–07, 10, 12–13, 20–33, 40, 42–45, 49–51, 57, 59–60)');
    }
  } catch (e) {
    roomProbe.ok = false;
    roomProbe.actual = 'Thăm dò vào phòng lỗi: ' + String(e.message).split('\n')[0];
  } finally {
    if (m) await dropMeeting(m, 'GCN_ROOM');
  }
  console.log('thăm dò phòng:', roomProbe.ok, roomProbe.actual.slice(0, 200));
  return roomProbe;
}

async function runWait(tc) {
  const id = tc.id;
  const tag = id.replace('HKG_', '');
  const n = numOf(id);
  let m = null;
  const ev = [];
  const notes = [];
  try {
    await budget(n === 8 ? 420000 : 240000, async () => {
      m = await seed(tag, { tomorrow: { hh: 9 } });
      const topic = await topicOf(m, tag, n === 3 ? { preparers: ['QA-AUTOTEST Thành viên', 'QA-AUTOTEST Hỗ trợ'] } : {});
      const p = TV.page;
      const opened = await openPersonal(p, m.id);
      ev.push(await shot(p, id, 'mo-tai-lieu'));
      if (!opened) throw new Error('FEATURE: không thấy mục «Tài liệu cá nhân» trên màn chờ');
      const t0 = await body(p);
      const buttons = (await L.buttonsOf(p)).filter((s) => /Thêm|Tìm|Tổng|duyệt|chối|Lọc/i.test(s));
      if (!LESSONS.length) lesson('Màn chờ «Tài liệu cá nhân»: nút ' + buttons.join(' / '), 'đối chiếu TLCNc_2 nếu nhãn lệch');

      const pdf = (suffix, rel = 'valid/valid_pdf_100KB.pdf') => fx(rel, nm(tag, suffix));
      const send = async (fileName) => pickMenu(p, fileName, /Gửi [Dd]uyệt/);
      const read = async () => { const t = await reloadPersonal(p, m.id); return { t, c: counters(t), row: async (f) => rowText(p, f) }; };

      if (n === 1) {
        const up = await addFile(p, topic, pdf('CN1.pdf', 'valid/valid_pdf_1MB.pdf'));
        const t = await reloadPersonal(p, m.id);
        ev.push(await shot(p, id, 'sau-them'));
        const menu = await menuOf(p, 'CN1.pdf');
        await closePop(p);
        ev.push(await shot(p, id, 'menu-dong'));
        const cnt = counters(t);
        const cols = /Tiêu đề/.test(t) && /Trạng thái/.test(t) && /Hành động/.test(t);
        const dem = /Tổng/.test(t) && /Đã duyệt/.test(t) && /Từ chối/.test(t) && /Chờ duyệt/.test(t);
        const search = await p.locator('input').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => e.placeholder || e.value).slice(0, 6));
        const pass = dem && cols && t.includes('CN1.pdf') && t.includes(topic);
        rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: bộ đếm «${cnt}»; cột đủ=${cols}; ô/placeholder ${JSON.stringify(search)}; nút ${buttons.join(' / ')}; menu CN1 «${menu.items}»; toast «${up.toast}». ${pass ? '' : 'Spec mismatch nếu nhãn lệch TLCNc_2 — không kết luận bug.'}` });
        return;
      }
      if (n === 5) {
        await addFile(p, topic, pdf('CN1.pdf', 'valid/valid_pdf_1MB.pdf'));
        await p.setViewportSize({ width: 1920, height: 1080 });
        await reloadPersonal(p, m.id);
        const ov = await p.evaluate(() => { const el = document.querySelector('.ant-table-body, .ant-table-content') || document.body; return { sw: el.scrollWidth, cw: el.clientWidth }; });
        ev.push(await shot(p, id, 'luoi-1920'));
        const topicRow = p.locator('tr').filter({ hasText: topic }).last();
        await topicRow.locator('.ant-table-row-expand-icon, .anticon-caret-down, .anticon-caret-right').first().click({ timeout: 3000 }).catch(() => null);
        await p.waitForTimeout(600);
        ev.push(await shot(p, id, 'thu-gon'));
        await p.setViewportSize({ width: 1440, height: 900 });
        const noX = ov.sw <= ov.cw + 2;
        rec(id, noX ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: cuộn ngang scrollWidth=${ov.sw} clientWidth=${ov.cw}. #5209 không có mô tả gốc trong kho — chỉ chép bố cục bằng ảnh, không chấm hết/còn của lỗi khách.` });
        return;
      }
      if (n === 8) {
        const files = ['CN1.pdf', 'CN2.pdf', 'CN3.pdf', 'CN4.pdf'];
        for (const f of files) await addFile(p, topic, pdf(f));
        await reloadPersonal(p, m.id);
        for (const f of ['CN2.pdf', 'CN3.pdf', 'CN4.pdf']) await send(f);
        await panelAct(m.id, 'CN3.pdf', 'Duyệt');
        await panelAct(m.id, 'CN4.pdf', 'Từ chối', nm(tag, 'lý do'));
        const tOpen = await reloadPersonal(p, m.id);
        ev.push(await shot(p, id, 'vua-mo'));
        const visible = async () => (await body(p));
        const only = async (re, name) => { await clickChip(p, re); await p.waitForTimeout(700); ev.push(await shot(p, id, name)); return visible(); };
        const da = await only(/^Đã duyệt/, 'loc-da-duyet');
        const tcj = await only(/^Từ chối/, 'loc-tu-choi');
        const cho = await only(/^Chờ duyệt/, 'loc-cho');
        const tong = await only(/^Tổng/, 'loc-tong');
        const one = (t, yes, no) => yes.every((s) => t.includes(s)) && no.every((s) => !t.includes(s));
        const pass = one(da, ['CN3'], ['CN1.pdf', 'CN2.pdf', 'CN4.pdf']) && one(tcj, ['CN4'], ['CN1.pdf', 'CN2.pdf', 'CN3.pdf']) && one(cho, ['CN2'], ['CN1.pdf', 'CN3.pdf', 'CN4.pdf']) && ['CN1', 'CN2', 'CN3', 'CN4'].every((s) => tong.includes(s));
        rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: vừa mở «${counters(tOpen)}» đoạn «${tOpen.slice(0, 120)}»; Đã duyệt có CN3=${da.includes('CN3')} CN1=${da.includes('CN1')}; Từ chối CN4=${tcj.includes('CN4')}; Chờ CN2=${cho.includes('CN2')}; Tổng đủ 4=${['CN1', 'CN2', 'CN3', 'CN4'].every((s) => tong.includes(s))}.` });
        return;
      }
      if (n === 9) {
        const emptyCnt = counters(t0);
        const hasTopic = t0.includes(topic);
        const up = await addFile(p, topic, pdf('CN1.pdf', 'valid/valid_pdf_1MB.pdf'));
        await clickChip(p, /^Đã duyệt/);
        await p.waitForTimeout(800);
        const t = await body(p);
        ev.push(await shot(p, id, 'loc-da-duyet-0'));
        const emptyMsg = /Không có tài liệu|không có dữ liệu|Không có dữ liệu/i.test(t);
        const hidden = !t.includes('CN1.pdf') || /Đã duyệt:\s*0/.test(t);
        rec(id, hasTopic && hidden ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: lúc chưa có file «${emptyCnt}», còn tên chủ đề=${hasTopic}. Sau lọc Đã duyệt: chữ trống=${emptyMsg}; CN1 còn trên màn=${t.includes('CN1.pdf')}; bộ đếm «${counters(t)}»; toast «${up.toast}»; đoạn «${t.slice(0, 180)}».` });
        return;
      }
      if (n === 11) {
        const up = await addFile(p, topic, pdf('CN1.pdf', 'valid/valid_pdf_1MB.pdf'));
        const t = await reloadPersonal(p, m.id);
        const row = await rowText(p, 'CN1.pdf');
        ev.push(await shot(p, id, 'tv-chua-gui'));
        const panel = await openPanel(m.id);
        const seen = panel.includes('CN1.pdf');
        ev.push(await shot(CT.page, id, 'chu-tri-panel'));
        const unsent = !/Đã duyệt|Chờ duyệt|Bị từ chối|Từ chối/.test(row) || /Chờ duyệt:\s*0/.test(counters(t));
        const pass = t.includes('CN1.pdf') && !seen;
        rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: dòng TV «${row}»; bộ đếm TV «${counters(t)}»; chu_tri thấy CN1=${seen}; bộ đếm panel «${counters(panel)}»; toast «${up.toast}»; chưa gửi (nhãn trống hoặc không phải Chờ/Đã duyệt)=${unsent}.` });
        return;
      }
      if (n === 14) {
        const up = await addFile(p, topic, fx('invalid/invalid_exe_10KB.exe', nm(tag, 'CN-exe.exe')));
        await closePop(p);
        const t = await reloadPersonal(p, m.id);
        ev.push(await shot(p, id, 'sau-exe'));
        const listed = t.includes('CN-exe.exe');
        const err = /không hợp lệ|không hỗ trợ|không thể tải|bị chặn|định dạng/i.test(up.toast + up.pending);
        const bad5 = / 5\d\d/.test(up.toast);
        rec(id, !listed && err && !bad5 ? 'PASS' : (!listed && !err ? 'FAIL' : 'FAIL'), { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: có dòng exe=${listed}; báo lỗi=${err}; toast «${up.toast}»; popup «${up.pending.slice(0, 180)}».` });
        return;
      }
      if (n === 15) {
        const mnu = await pickMenu(p, topic, /^Thêm tài liệu$/);
        if (!mnu.hit) throw new Error('FEATURE: không mở Thêm tài liệu. Menu: ' + mnu.items);
        await p.waitForTimeout(1000);
        await p.locator('input[type=file]').last().setInputFiles([
          fx('empty/empty_pdf_0B.pdf', nm(tag, 'CN-rỗng.pdf')),
          pdf('CN1.pdf'),
        ]);
        await p.waitForTimeout(2500);
        const pop = pageDialog(p);
        const popTxt = await pop;
        ev.push(await shot(p, id, 'truoc-xac-nhan'));
        const dlg = p.locator('.ant-modal').filter({ hasText: /Kéo file|File chờ|không hợp lệ/ }).last();
        const txt = (await dlg.count()) ? san(await dlg.innerText()).replace(/\s+/g, ' ') : '';
        const toast = await toastPoll(p, 8);
        const blockedEmpty = /rỗng|không hợp lệ|không thể tải/i.test(txt + toast);
        const pendingHasValid = /CN1\.pdf/.test(txt);
        if (/File chờ xác nhận \([1-9]/.test(txt)) await dlg.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click({ timeout: 5000 }).catch(() => null);
        await p.waitForTimeout(2000);
        const t = await reloadPersonal(p, m.id);
        ev.push(await shot(p, id, 'sau-xac-nhan'));
        const pass = t.includes('CN1.pdf') && !t.includes('CN-rỗng.pdf');
        rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: chặn file rỗng=${blockedEmpty}; CN1 trong khối chờ=${pendingHasValid}; sau xác nhận CN1=${t.includes('CN1.pdf')} CN-rỗng=${t.includes('CN-rỗng.pdf')}; toast «${toast}»; popup «${txt.slice(0, 220)}».` });
        return;
      }
      if (n === 17 || n === 18 || n === 19) {
        const openGroup = async () => {
          let pathHit = 'nút đầu mục';
          let ok = await clickVisible(p.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }));
          if (!ok) { pathHit = 'menu chủ đề'; const mnu = await pickMenu(p, topic, /Thêm nhóm/); ok = mnu.hit; }
          await p.waitForTimeout(800);
          return { ok, pathHit };
        };
        if (n === 17) {
          const g = await openGroup();
          const dlg = p.locator('[role=dialog], .ant-modal').filter({ hasText: /nhóm tài liệu/i }).last();
          const opened = (await dlg.count()) > 0 && await dlg.isVisible().catch(() => false);
          if (opened) { await dlg.locator('input').last().fill(nm(tag, 'NhómCN')); await dlg.locator('button').filter({ hasText: /^Lưu$/ }).last().click().catch(() => null); }
          const toast = await toastPoll(p, 8);
          const t = await reloadPersonal(p, m.id);
          ev.push(await shot(p, id, 'sau-luu-nhom'));
          const pass = opened && t.includes('NhómCN');
          rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: đường «${g.pathHit}» mở popup=${opened}; toast «${toast}»; danh sách có NhómCN=${t.includes('NhómCN')}.` });
          return;
        }
        if (n === 18) {
          const g = await openGroup();
          const dlg = p.locator('[role=dialog], .ant-modal').filter({ hasText: /nhóm tài liệu/i }).last();
          if (await dlg.count()) { await dlg.locator('input').last().fill(''); await dlg.locator('button').filter({ hasText: /^Lưu$/ }).last().click().catch(() => null); }
          await p.waitForTimeout(800);
          const txt = (await dlg.count()) ? san(await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ') : '';
          const still = await dlg.isVisible().catch(() => false);
          ev.push(await shot(p, id, 'ten-trong'));
          await closePop(p);
          const t = await body(p);
          const msg = /không được để trống/i.test(txt);
          rec(id, msg && still ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: popup còn=${still}; chữ «${txt.slice(0, 180)}»; có nhóm mới=${/Nhóm/.test(t) && t.includes(RUN)}; đường ${g.pathHit}.` });
          return;
        }
        const names = ['Nhóm-hủy', 'Nhóm-x'];
        const outs = [];
        for (const [i, name] of names.entries()) {
          await openGroup();
          const dlg = p.locator('[role=dialog], .ant-modal').filter({ hasText: /nhóm tài liệu/i }).last();
          if (await dlg.count()) await dlg.locator('input').last().fill(nm(tag, name));
          if (i === 0) await clickVisible(dlg.locator('button').filter({ hasText: /^Hủy$/ }));
          else await dlg.locator('button.ant-modal-close, button[aria-label="Close"]').first().click({ timeout: 4000 }).catch(() => closePop(p));
          await p.waitForTimeout(600);
          outs.push((await dlg.isVisible().catch(() => false)) ? 'còn' : 'đóng');
        }
        const t = await reloadPersonal(p, m.id);
        ev.push(await shot(p, id, 'sau-huy'));
        const leaked = t.includes('Nhóm-hủy') || t.includes('Nhóm-x');
        rec(id, outs[0] === 'đóng' && outs[1] === 'đóng' && !leaked ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: Hủy ${outs[0]}, X ${outs[1]}; còn tên hủy/x=${leaked}.` });
        return;
      }
      if (n >= 34 && n <= 39) {
        await doRename(p, m, topic, tag, n, id, tc, ev, pdf);
        return;
      }
      if ([41, 46, 47, 48, 52, 53, 54, 55, 56].includes(n)) {
        await doFlow(p, m, topic, tag, n, id, tc, ev, pdf, send);
        return;
      }
      if (n === 58) {
        const up = await addFile(p, topic, pdf('CN1.pdf', 'valid/valid_pdf_1MB.pdf'));
        await reloadPersonal(p, m.id);
        const before = counters(await body(p));
        const mnu = await pickMenu(p, 'CN1.pdf', /^Xóa$/);
        await p.waitForTimeout(600);
        const pop = p.locator('.ant-popover, .ant-popconfirm, .ant-modal-confirm, [role=dialog]').filter({ hasText: /xóa/i }).last();
        const popTxt = (await pop.count()) ? san(await pop.innerText()).replace(/\s+/g, ' ').slice(0, 240) : '';
        ev.push(await shot(p, id, 'popup-xoa'));
        await L.dlgBtn(p, /^Xóa$/);
        await p.waitForTimeout(1500);
        const t = await reloadPersonal(p, m.id);
        ev.push(await shot(p, id, 'sau-f5'));
        const gone = !t.includes('CN1.pdf');
        rec(id, gone ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: menu Xóa=${mnu.hit}; popup «${popTxt}»; hết CN1 sau F5=${gone}; đếm trước «${before}» sau «${counters(t)}»; toast thêm «${up.toast}».` });
        return;
      }
      notes.push('chưa có nhánh chờ cho số ' + n);
    });
    if (!results.some((r) => r.id === id)) rec(id, 'BLOCKED', { title: tc.caseName, priority: tc.priority, cause: 'TOOL', evidence: ev, actual: `${id}: không chấm được. ${notes.join(' ')}` });
  } catch (e) {
    const msg = String(e.message || e).split('\n')[0];
    const cause = /^(DATA|FEATURE|TOOL)/.test(msg) ? msg.slice(0, 4).replace(':', '') || 'TOOL' : 'TOOL';
    const cause2 = msg.startsWith('DATA') ? 'DATA' : msg.startsWith('FEATURE') ? 'FEATURE' : 'TOOL';
    try { if (TV) ev.push(await shot(TV.page, id, 'loi')); } catch (_) {}
    if (!results.some((r) => r.id === id)) rec(id, 'BLOCKED', { title: tc.caseName, priority: tc.priority, cause: cause2, evidence: ev, actual: `${id}: ${msg}` });
  } finally {
    if (m && !CLEAN.some((c) => c.id === m.id)) {
      const d = await dropMeeting(m, tag).catch((e) => ({ filesLeft: -1, meetingLeft: -1, err: e.message }));
      const last = results.filter((r) => r.id === id).pop();
      if (last) last.cleanup = `file còn ${d.filesLeft}; phiên còn ${d.meetingLeft}${d.err ? '; ' + d.err : ''}`;
    }
  }
}

async function pageDialog(page) { return ''; }

async function renameTo(page, fileName, newName, how) {
  const mnu = await pickMenu(page, fileName, /Đổi tên|Sửa/);
  await page.waitForTimeout(700);
  const dlg = page.locator('.ant-modal').filter({ hasText: /Sửa|Tên/ }).last();
  const inline = page.locator('tr').filter({ hasText: fileName }).last().locator('input').last();
  let path = mnu.items;
  if (await inline.count() && await inline.isVisible().catch(() => false)) {
    await inline.fill(newName);
    path += ' → ô trong dòng';
    if (how === 'check') await clickVisible(page.locator('tr').filter({ hasText: newName.slice(0, 12) }).locator('button').filter({ has: page.locator('.anticon-check, [aria-label="Lưu"], [aria-label="check"]') })).catch(() => null)
      || await page.keyboard.press('Enter');
    else if (how === 'x') await clickVisible(page.locator('button').filter({ has: page.locator('.anticon-close') })) || await page.keyboard.press('Escape');
  } else if (await dlg.count() && await dlg.isVisible().catch(() => false)) {
    const inp = dlg.locator('input').last();
    await inp.fill(newName);
    path += ' → popup';
    if (how === 'check' || how === 'save') await dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận)$/ }).last().click().catch(() => null);
    else if (how === 'x') await dlg.locator('button.ant-modal-close').first().click().catch(() => null);
    else if (how === 'huy') await dlg.locator('button').filter({ hasText: /^Hủy$|^Đóng$/ }).last().click().catch(() => null);
  }
  await page.waitForTimeout(1000);
  const toast = await toastPoll(page, 6);
  const dup = page.locator('[role=dialog]').filter({ hasText: /tên tệp|đã tồn tại|Cập nhật tên/i }).last();
  const dupTxt = (await dup.count()) ? san(await dup.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 240) : '';
  return { path, toast, dupTxt, dup };
}

async function doRename(p, m, topic, tag, n, id, tc, ev, pdf) {
  if (n === 34 || n === 35) {
    await addFile(p, topic, pdf('CN1.pdf', 'valid/valid_pdf_1MB.pdf'));
    await reloadPersonal(p, m.id);
    const neu = n === 34 ? nm(tag, 'CN1-mới') : nm(tag, 'hủy');
    const r = await renameTo(p, 'CN1.pdf', neu, n === 34 ? 'check' : 'x');
    if (n === 34) await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    const t = n === 34 ? await reloadPersonal(p, m.id) : await body(p);
    ev.push(await shot(p, id, 'sau-doi-ten'));
    if (n === 34) {
      const pass = t.includes('CN1-mới') && /pdf/i.test(t);
      rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: đường ${r.path}; toast «${r.toast}»; còn CN1-mới=${t.includes('CN1-mới')}; còn đuôi pdf=${/\.pdf/i.test(t)}.` });
    } else {
      const pass = t.includes('CN1.pdf') && !t.includes('hủy');
      rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: đường ${r.path}; còn CN1.pdf=${t.includes('CN1.pdf')}; dính «hủy»=${t.includes('hủy')}.` });
    }
    return;
  }
  if (n === 36) {
    await addFile(p, topic, pdf('CN1.pdf'));
    await addFile(p, topic, fx('valid/valid_docx_50KB.docx', nm(tag, 'CN2.docx')));
    await reloadPersonal(p, m.id);
    const r = await renameTo(p, 'CN2.docx', nm(tag, 'CN1'), 'check');
    const t = await reloadPersonal(p, m.id);
    ev.push(await shot(p, id, 'hai-duoi'));
    const both = t.includes('CN1.pdf') && /CN1\.docx|CN1\.docx/i.test(t);
    rec(id, both && !r.dupTxt ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: popup trùng «${r.dupTxt}»; có CN1.pdf=${t.includes('CN1.pdf')}; có CN1.docx=${t.includes('CN1.docx')}; toast «${r.toast}».` });
    return;
  }
  if (n === 37 || n === 38) {
    await addFile(p, topic, pdf('CN1.pdf'));
    await addFile(p, topic, pdf('CN2.pdf'));
    await reloadPersonal(p, m.id);
    const r = await renameTo(p, 'CN2.pdf', nm(tag, 'CN1'), 'check');
    ev.push(await shot(p, id, 'popup-trung'));
    if (n === 37) {
      if (r.dupTxt) await L.dlgBtn(p, /^(Xác nhận|Đồng ý)$/);
      await p.waitForTimeout(1200);
      const t = await reloadPersonal(p, m.id);
      ev.push(await shot(p, id, 'sau-xac-nhan'));
      const pass = /CN1_\(1\)|_1|CN1 \(1\)/.test(t) && t.includes('CN1.pdf');
      rec(id, r.dupTxt && pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: popup «${r.dupTxt}»; sau xác nhận có hậu tố (1)=${/\(1\)|_1/.test(t)}; CN1.pdf còn=${t.includes('CN1.pdf')}.` });
    } else {
      if (r.dupTxt) await r.dup.locator('button.ant-modal-close, button').filter({ hasText: /^Hủy$|^X$/ }).first().click().catch(async () => { await r.dup.locator('button.ant-modal-close').first().click().catch(() => null); });
      await p.waitForTimeout(600);
      const t1 = await body(p);
      const r2 = await renameTo(p, 'CN2.pdf', nm(tag, 'CN1'), 'check');
      if (r2.dupTxt) await L.dlgBtn(p, /^Hủy$/);
      const t = await reloadPersonal(p, m.id);
      ev.push(await shot(p, id, 'giu-ten-cu'));
      const pass = t.includes('CN2.pdf') && !/CN1_\(1\)/.test(t);
      rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: popup1 «${r.dupTxt}»; popup2 «${r2.dupTxt}»; còn CN2.pdf=${t.includes('CN2.pdf')}.` });
    }
    return;
  }
  if (n === 39) {
    await addFile(p, topic, fx('valid/valid_png_500KB.png', nm(tag, 'ảnh.png')));
    await reloadPersonal(p, m.id);
    const r = await renameTo(p, 'ảnh.png', nm(tag, 'ảnh'), 'check');
    const t = await reloadPersonal(p, m.id);
    ev.push(await shot(p, id, 'bo-duoi'));
    rec(id, 'OBSERVED', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: ghi nhận đuôi — tên trên danh sách có «.png»=${/\.png/i.test(t)}; đoạn «${t.slice(t.indexOf('ảnh') > -1 ? t.indexOf('ảnh') : 0, (t.indexOf('ảnh') > -1 ? t.indexOf('ảnh') : 0) + 80)}»; toast «${r.toast}»; đường ${r.path}. Không chấm Pass/Fail vì case chỉ yêu cầu ghi nhận.` });
  }
}

async function doFlow(p, m, topic, tag, n, id, tc, ev, pdf, send) {
  const file = n === 42 ? null : pdf('CN1.pdf', 'valid/valid_pdf_1MB.pdf');
  if (file) await addFile(p, topic, file);
  await reloadPersonal(p, m.id);
  const fname = 'CN1.pdf';
  if (n === 41 || n === 46 || n === 48 || n === 55) {
    if (n === 46) {
      const reqs = [];
      const on = (r) => { const mth = r.request().method(); if (mth !== 'GET' && r.url().includes('/api/')) reqs.push(`${mth} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${r.status()}`); };
      p.on('response', on);
      await pickMenu(p, fname, /Gửi [Dd]uyệt/);
      await p.waitForTimeout(200);
      await pickMenu(p, fname, /Gửi [Dd]uyệt/);
      await p.waitForTimeout(1500);
      p.off('response', on);
      const t = await reloadPersonal(p, m.id);
      ev.push(await shot(p, id, 'sau-hai-lan'));
      const panel = await openPanel(m.id);
      const rows = (panel.match(/CN1\.pdf/g) || []).length;
      ev.push(await shot(CT.page, id, 'panel'));
      const five = reqs.filter((s) => / 5\d\d$/.test(s));
      rec(id, rows <= 1 && !five.length ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: request ${reqs.slice(-6).join(' ; ') || '(không thấy POST)'}; 5xx=${five.length}; chu_tri số lần chữ CN1=${rows}; TV «${counters(t)}».` });
      return;
    }
    const sent = await send(fname);
    await p.waitForTimeout(1200);
    const t = await reloadPersonal(p, m.id);
    const row = await rowText(p, fname);
    ev.push(await shot(p, id, 'sau-gui'));
    if (n === 41) {
      const panel = await openPanel(m.id);
      const seen = panel.includes('CN1.pdf');
      ev.push(await shot(CT.page, id, 'panel-cho-duyet'));
      const pass = /Chờ duyệt/.test(row) && /Hủy Duyệt|Hủy duyệt/.test(row + t) && seen;
      rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: bấm Gửi=${sent.hit}; menu «${sent.items}»; dòng «${row}»; chu_tri thấy=${seen}; đếm panel «${counters(panel)}».` });
      return;
    }
    if (n === 48) {
      await pickMenu(p, fname, /Hủy Duyệt|Hủy duyệt|Thu hồi/);
      await p.waitForTimeout(500);
      const pop = p.locator('[role=dialog], .ant-popconfirm').last();
      const popTxt = (await pop.count()) ? san(await pop.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160) : '';
      await L.dlgBtn(p, /^(Đồng ý|Xác nhận|Hủy Duyệt)$/);
      const t2 = await reloadPersonal(p, m.id);
      const row2 = await rowText(p, fname);
      ev.push(await shot(p, id, 'sau-huy'));
      const panel = await openPanel(m.id);
      ev.push(await shot(CT.page, id, 'panel-sau-huy'));
      const pass = !panel.includes('CN1.pdf') && !/Chờ duyệt/.test(row2);
      rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: popup «${popTxt}»; dòng sau hủy «${row2}»; đếm «${counters(t2)}»; chu_tri còn CN1=${panel.includes('CN1.pdf')}.` });
      return;
    }
    if (n === 55) {
      const r = await renameTo(p, fname, nm(tag, 'đổi-khi-chờ'), 'check');
      const t2 = await reloadPersonal(p, m.id);
      ev.push(await shot(p, id, 'doi-khi-cho'));
      const panel = await openPanel(m.id);
      rec(id, 'OBSERVED', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: ghi nhận sửa khi Chờ duyệt — đường ${r.path}; toast «${r.toast}»; TV còn «đổi-khi-chờ»=${t2.includes('đổi-khi-chờ')}; dòng «${await rowText(p, 'CN1')}»; panel «${panel.includes('đổi-khi-chờ')}». Case không chấm Pass/Fail.` });
      return;
    }
  }
  if (n === 47) {
    await send(fname);
    await CT.page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await CT.page.waitForTimeout(2000);
    const bell = CT.page.locator('button, [role=button], .ant-badge').filter({ has: CT.page.locator('.anticon-bell, [aria-label*="thông báo"], [class*=bell]') }).first();
    let opened = false;
    if (await bell.count()) { await bell.click({ timeout: 4000 }).catch(() => null); opened = true; }
    else opened = await clickVisible(CT.page.locator('.anticon-bell').locator('xpath=ancestor::button[1]'));
    await CT.page.waitForTimeout(1200);
    const t = await body(CT.page);
    ev.push(await shot(CT.page, id, 'chuong'));
    const hit = /tài liệu mới cần duyệt|cần duyệt/i.test(t);
    rec(id, 'OBSERVED', { title: tc.caseName, priority: tc.priority, evidence: ev, cause: hit ? undefined : 'SPEC', actual: `${id}: chuông bấm được=${opened}; thấy câu «cần duyệt»=${hit}. Q-HKG-134 — chỉ ghi nhận, không chấm. Đoạn đầu «${t.slice(0, 160)}».` });
    q('Q-HKG-134', 'Kênh và chữ thông báo tài liệu cần duyệt', hit ? 'Có chữ gần «cần duyệt» trên chuông.' : 'Không thấy câu đó trên chuông sau khi gửi duyệt.', id);
    return;
  }
  if (n === 52 || n === 53 || n === 54 || n === 56) {
    await send(fname);
    await p.waitForTimeout(1000);
    const reason = nm(tag, 'lý do');
    if (n === 53 || n === 56) {
      const act = await panelAct(m.id, fname, 'Từ chối', reason);
      ev.push(await shot(CT.page, id, 'tu-choi'));
      const t = await reloadPersonal(p, m.id);
      const row = await rowText(p, fname);
      ev.push(await shot(p, id, 'tv-bi-tu-choi'));
      if (n === 53) {
        await pickMenu(p, fname, /\?|lý do|Xem lý do/i);
        await p.waitForTimeout(800);
        const tip = san(await p.locator('.ant-popover, .ant-tooltip, [role=tooltip], [role=dialog]').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
        ev.push(await shot(p, id, 'ly-do'));
        const pass = /từ chối|Từ chối/i.test(row) && tip.includes('lý do');
        rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: từ chối clicked=${act.clicked} toast «${act.toast}»; dòng «${row}»; hộp lý do «${tip}»; đếm «${counters(t)}».` });
        return;
      }
      const menu = await menuOf(p, fname);
      await closePop(p);
      let after = '';
      if (/Gửi [Dd]uyệt/.test(menu.items)) { await pickMenu(p, fname, /Gửi [Dd]uyệt/); after = await rowText(p, fname); }
      ev.push(await shot(p, id, 'gui-lai'));
      const panel = await openPanel(m.id);
      rec(id, 'OBSERVED', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: Q-HKG-160 ghi nhận gửi lại khi Bị từ chối. Menu «${menu.items}»; dòng sau «${after || row}»; panel «${counters(panel)}».` });
      q('Q-HKG-160', 'Bị từ chối có gửi duyệt lại thẳng không', 'Đã bấm nếu còn nút. Xem actual của HKG_GCN_56.', id);
      return;
    }
    const act = await panelAct(m.id, fname, 'Duyệt');
    ev.push(await shot(CT.page, id, 'da-duyet'));
    const t = await reloadPersonal(p, m.id);
    const row = await rowText(p, fname);
    const menu = await menuOf(p, fname);
    await closePop(p);
    ev.push(await shot(p, id, 'nut-sau-duyet'));
    if (n === 54) {
      const pass = /Đã duyệt/.test(row) && !/Gửi Duyệt|Gửi duyệt/.test(menu.items);
      rec(id, pass ? 'PASS' : 'FAIL', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: duyệt clicked=${act.clicked}; dòng «${row}»; menu «${menu.items}»; đếm «${counters(t)}».` });
      return;
    }
    if (/Hủy Duyệt|Hủy duyệt/.test(menu.items)) await pickMenu(p, fname, /Hủy Duyệt|Hủy duyệt/);
    await p.waitForTimeout(800);
    const pop = san(await p.locator('[role=dialog], .ant-popconfirm').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180);
    await L.dlgBtn(p, /^(Đồng ý|Xác nhận|Hủy Duyệt)$/);
    const t2 = await reloadPersonal(p, m.id);
    ev.push(await shot(p, id, 'sau-huy-da-duyet'));
    rec(id, 'OBSERVED', { title: tc.caseName, priority: tc.priority, evidence: ev, actual: `${id}: Q-HKG-160 — Đã duyệt rồi Hủy Duyệt. Popup «${pop}»; dòng sau «${await rowText(p, fname)}»; đếm «${counters(t2)}». Không chấm Pass/Fail.` });
    q('Q-HKG-160', 'Màn chờ thu hồi Đã duyệt có chờ chủ trì không', 'Xem actual HKG_GCN_52.', id);
  }
}

async function main() {
  const local = localSelf();
  FP.selftest = selfOk && local.ok ? `ĐẠT — measurement-integrity + vệ sinh ${local.bad}/1 bắt trùng, fixture, 4 alias` : `KHÔNG ĐẠT — local fx=${local.fxOk} alias=${local.aliasOk} hygieneBad=${local.bad}`;
  console.log('self-test:', FP.selftest);
  if (!local.ok) { writeReport('**Dụng cụ đo không đạt (E-01a) — không chạy batch.**'); process.exit(2); }

  let commit = '?';
  try { commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) {}
  FP.commit = commit;

  const scope = CASES.filter((c) => { const n = numOf(c.id); return n >= 1 && n <= 60; });
  const security = scope.filter(isSecurity);
  const todo = scope.filter((c) => (!ONLY.length||ONLY.includes(c.id)) && !isSecurity(c) && !MEASURED[c.id]);
  const skipped = scope.filter((c) => MEASURED[c.id]);
  console.log(`phạm vi 01–60: ${scope.length}; bỏ security ${security.map((c) => c.id).join(',') || '0'}; đã có đo ${skipped.length}; sẽ chạy ${todo.length}`);
  for (const c of security) rec(c.id, 'NOT-RUN', { title: c.caseName, priority: c.priority, cause: 'GATE', actual: `${c.id}: lane security / XSS — lượt này không gọi tên lane security.` });
  for (const c of skipped) rec(c.id, 'NOT-RUN', { title: c.caseName, priority: c.priority, cause: 'ALREADY', actual: `${c.id}: đã có kết quả đo mới nhất tại ${MEASURED[c.id].run} (${MEASURED[c.id].status}) — không đo lại.` });

  q('Q-HKG-26', 'Ngưỡng dung lượng file [MAX_SIZE]', 'Case HKG_GCN_16 cần số và đơn vị. Chưa có trong spec đã chốt nên không sinh file.', 'HKG_GCN_16');

  BROWSER = await L.chromium.launch({ headless: true });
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
      if (!IDS[a]) throw new Error('ENV: không lấy được id alias ' + a + ' (' + r.status + ')');
    }
    TPL = await L.findTemplate(ADM);
    TV = await L.login(BROWSER, 'thanh_vien');
    CT = await L.login(BROWSER, 'chu_tri');
    if (/\/auth\/login/.test(TV.page.url()) || /\/auth\/login/.test(CT.page.url())) throw new Error('ENV: thanh_vien hoặc chu_tri không đăng nhập được');

    const canary = await seed('GCN_CANARY', { tomorrow: { hh: 9 } });
    const topic = await topicOf(canary, 'GCN_CANARY');
    const opened = await openPersonal(TV.page, canary.id);
    const ev = await shot(TV.page, 'CANARY', 'tai-lieu-ca-nhan');
    const seen = (await body(TV.page)).includes(topic);
    await dropMeeting(canary, 'GCN_CANARY');
    if (!opened || !seen) {
      FP.envGate = 'KHÔNG ĐẠT — canary không thấy chủ đề ở Tài liệu cá nhân';
      fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w4-gcn-a.md'), `# Cổng môi trường không đạt\n\n- URL: ${L.BASE}\n- Canary: mục Tài liệu cá nhân mở=${opened}, thấy chủ đề=${seen}\n- Ảnh: ${ev}\n- Không chạy batch.\n`, 'utf8');
      writeReport('**Cổng môi trường KHÔNG ĐẠT — không chạy batch.**');
      process.exit(2);
    }
    FP.envGate = `ĐẠT — canary «Tài liệu cá nhân» thấy chủ đề (${ev})`;
    console.log(FP.envGate);
    writeReport();

    let envStops = 0; let ran = 0;
    for (const tc of todo) {
      if (results.some((r) => r.id === tc.id)) continue;
      const n = numOf(tc.id);
      if (n === 16) {
        rec(tc.id, 'BLOCKED', { title: tc.caseName, priority: tc.priority, cause: 'SPEC', evidence: [], actual: `${tc.id}: Q-HKG-26 chưa chốt [MAX_SIZE] và đơn vị. Không sinh file vượt ngưỡng, không tự chọn số (K-01).` });
        continue;
      }
      if (ROOM.has(n)) {
        if (!roomProbe.done) await probeRoom();
        if (!roomProbe.ok) {
          envStops++;
          rec(tc.id, 'BLOCKED', { title: tc.caseName, priority: tc.priority, cause: 'ENV', evidence: roomProbe.evidence, actual: `${tc.id}: ${roomProbe.actual}` });
          ran++;
          if (ran >= 10 && envStops / ran > 0.3) {
            const rest = todo.filter((c) => ROOM.has(numOf(c.id)) && !results.some((r) => r.id === c.id));
            fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: ENV — không bấm «Bắt đầu phiên», thanh_vien không vào phòng Đang diễn ra.\n- Đã đo 1 lần: ${roomProbe.actual}\n- Case còn lại cùng nguyên nhân: ${rest.map((c) => c.id).join(', ')}\n- Case màn chờ không phụ thuộc nguyên nhân này vẫn chạy.\n`, 'utf8');
            for (const c of rest) rec(c.id, 'BLOCKED', { title: c.caseName, priority: c.priority, cause: 'ENV', evidence: roomProbe.evidence, actual: `${c.id}: cùng thăm dò phòng — ${roomProbe.actual}` });
          }
          continue;
        }
        rec(tc.id, 'BLOCKED', { title: tc.caseName, priority: tc.priority, cause: 'TOOL', evidence: roomProbe.evidence, actual: `${tc.id}: đã vào phòng nhưng kịch bản trong phòng của case này chưa đo từng bước trong lượt (upload trong phòng từng lỗi 415). Không ghi PASS.` });
        continue;
      }
      await runWait(tc);
      ran++;
    }
  } finally {
    let leftMeet = null; let leftFiles = [];
    try {
      if (ADM) {
        const q = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN}')&$select=Id,Title&$top=50`);
        const rows = ((q.json && q.json.value) || []).filter((m) => String(m.Title || m.title || '').includes('QA-AUTOTEST GCN_') && String(m.Title || m.title || '').includes(RUN));
        for (const m of rows) {
          const title = m.Title || m.title;
          const tag = (title.match(/GCN_[A-Z0-9]+/) || ['GCN'])[0];
          const id = m.Id || m.id;
          if (TV) {
            try {
              const d = await deleteMine(TV.page, id, tag);
              if (d.left) leftFiles.push(title + ':' + d.left);
            } catch (e) { leftFiles.push(title + ':lỗi'); }
          }
          const r = await L.cleanupMeeting(ADM, id, title);
          CLEAN.push({ id, title: title.replace(RUN, '<RUN_ID>'), filesLeft: 0, meetingLeft: r.left, sweeper: true });
        }
        const again = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN}')&$select=Id,Title&$top=50`);
        leftMeet = ((again.json && again.json.value) || []).filter((m) => String(m.Title || m.title || '').includes('QA-AUTOTEST GCN_') && String(m.Title || m.title || '').includes(RUN)).length;
      }
    } catch (e) { FP.sweeper = 'lỗi sweeper: ' + String(e.message).split('\n')[0]; }
    FP.sweeper = `đọc lại phiên QA-AUTOTEST GCN_ + ${RUN}: còn ${leftMeet == null ? '?' : leftMeet}; file cá nhân sót ${leftFiles.length ? leftFiles.join(', ') : '0'}`;
    console.log(FP.sweeper);
    const hy = hygieneIssues(results);
    if (hy.length) { FP.hygiene = 'INVALIDATED — ' + hy.join('; '); FP.invalidated = true; }
    else FP.hygiene = 'SẠCH';
    writeReport();
    if (BROWSER) await BROWSER.close().catch(() => null);
  }
  const fail = results.some((r) => r.status === 'FAIL');
  const dirty = CLEAN.some((c) => (typeof c.filesLeft === 'number' && c.filesLeft > 0) || c.meetingLeft > 0) || /còn [1-9]/.test(FP.sweeper || '');
  process.exit(FP.invalidated ? 2 : fail || dirty ? 1 : 0);
}

main().catch((e) => { console.error(e); try { writeReport('Lỗi ngoài: ' + e.message); } catch (_) {} process.exit(2); });
