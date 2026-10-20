/**
 * Sheet «Tài liệu phiên - Tệp, nhóm» — nhóm HKG_TLT_* chưa có kết quả đo mới nhất.
 * Bỏ HKG_TLT_73, 94, 95, 96, 97, 98 và mọi case [security] / XSS / IDOR / phát lại API.
 * Không bấm «Bắt đầu phiên». Không đổi vai trò. Dọn đúng phiên và file QA-AUTOTEST của RUN_ID này.
 *
 *   node --use-system-ca projects/HKG/run-w4-tlt-rest.js
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const W = require('./w6-lib');
const { Form } = require('./w4-form');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w4-tlt-rest-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const DATA = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const TC = require('./testcases/imeeting/tc-data/tlt');
const titleOf = (id) => { const c = TC.find((x) => x.id === id); return (c && (c.name || c.title || c.ten)) || id; };
const san = W.san;
const OK = /thành công/i;
const results = [];
const created = [];
const CLEAN = [];
const LESSONS = [];
const FP = { url: W.BASE, expectedUrl: 'https://hopkhonggiay.ddns.net', runId: W.RUN_ID, commit: W.sha(), started: new Date().toISOString(), accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen'], bundle: null, selftest: null, hygiene: null };
const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN, lessons: LESSONS }, null, 2));

const WAIT_RE = [/^Đang tải/i, /^Loading/i, /^Đang tìm kiếm/i, /^Vui lòng thử lại$/i, /^\.{2,}$/, /^$/];
const isBad = (s) => WAIT_RE.some((re) => re.test(String(s || '').trim()));

function rec(id, status, o = {}) {
  const r = { id, title: titleOf(id), status, pr: o.pr, blockedCause: o.blockedCause, summary: san(o.summary), actual: san(o.actual), evidence: o.evidence || [], notes: o.notes, label: o.label, time: new Date().toISOString() };
  results.push(r);
  console.log(`[${status}] ${id} — ${String(r.summary || r.actual || '').slice(0, 180)}`);
  save();
  return r;
}

function writeReport(extra) {
  const c = (s) => results.filter((r) => r.status === s).length;
  const md = [];
  md.push('# Báo cáo kiểm thử — HKG · Tài liệu phiên - Tệp, nhóm (nhóm còn thiếu)', '');
  md.push('## Dấu vân tay môi trường');
  md.push(`- URL đã bắn vào: ${FP.hitUrl || FP.url}`);
  md.push(`- Commit / phiên bản: ${FP.commit || '?'}${FP.bundle ? ' · bundle ' + String(FP.bundle).split('/').pop() : ''}   | Tài khoản: ${FP.accounts.join(', ')}`);
  md.push(`- Thời điểm: ${FP.started} → ${new Date().toISOString()}`);
  md.push(`- Run ID: ${FP.runId} | Môi trường: stag`);
  md.push(`- Tiến độ: ${results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · NOT-RUN ${c('NOT-RUN')} · OBSERVED ${c('OBSERVED')} · INVALIDATED ${c('INVALIDATED')}`);
  md.push(`- Cổng dụng cụ đo: ${FP.selftest || '—'}  ·  Vệ sinh dữ liệu: ${FP.hygiene || '—'}`);
  md.push('- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api replay / perf.');
  md.push('');
  md.push('## Giới hạn của phép đo này');
  md.push('- Không bấm «Bắt đầu phiên». Vào phòng (nếu có) chỉ qua «Xác nhận tham gia» + «Tham gia phiên họp» trên phiên Công bố.');
  md.push('- Không đổi vai trò tài khoản. Không chạy XSS / IDOR / phát lại API / EICAR.');
  md.push('- Không tải file ~50MB (TLT_72) — tải nặng lên server dùng chung chưa được đồng ý trong lượt này.');
  md.push('- TLT_52 chạy ngoài batch trên 2 ngày — không dựng dữ liệu giữ lại.');
  md.push('- FAIL là Potential Failure. Không tạo bug ticket (H-02).');
  if (extra) md.push('', extra);
  md.push('');
  for (const st of ['FAIL', 'BLOCKED', 'NOT-RUN', 'OBSERVED', 'INVALIDATED', 'PASS']) {
    const rs = results.filter((r) => r.status === st);
    if (!rs.length) continue;
    md.push(`## ${st}`);
    if (st === 'PASS') { md.push(rs.map((r) => r.id.replace('HKG_', '')).join(' · '), ''); continue; }
    for (const r of rs) {
      md.push(`### ${r.id} — ${r.title}`);
      md.push(`- ${r.blockedCause ? 'blockedCause: ' + r.blockedCause + ' · ' : ''}${r.summary || r.actual || ''}`);
      if (r.evidence && r.evidence.length) md.push(`- Bằng chứng: ${r.evidence.join(' · ')}`);
      if (r.label) md.push(`- Nhãn: ${r.label}`);
      md.push('');
    }
  }
  md.push('## Dọn dẹp');
  md.push(CLEAN.map((x) => `- ${x.kind}: ${x.detail}`).join('\n') || '- (chưa chạy)');
  md.push('');
  md.push('## Bài học UI / TC đề xuất');
  md.push(LESSONS.length ? LESSONS.map((s, i) => `- L${i + 1}: ${s}`).join('\n') : '- Không thấy control mới ngoài các nút đã có trong case.');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  save();
}

async function selftestPure() {
  const rows = [];
  const push = (name, ok) => rows.push({ name, ok: !!ok });
  push('BASE đúng site stag', W.BASE === 'https://hopkhonggiay.ddns.net');
  push('bộ lọc chuỗi rỗng', isBad('') === true);
  push('bộ lọc Đang tải', isBad('Đang tải…') === true);
  push('bộ lọc dấu chấm', isBad('...') === true);
  push('toast thật không bị lọc', isBad('Cập nhật phiên họp thành công') === false);
  push('hai actual khác nhau không trùng byte', 'a' !== 'b');
  for (const f of ['valid/valid_pdf_100KB.pdf', 'valid/valid_pdf_1KB.pdf', 'valid/valid_docx_50KB.docx', 'valid/valid_xlsx_50KB.xlsx', 'valid/valid_jpg_500KB.jpg', 'valid/valid_pptx_50KB.pptx', 'valid/valid_ppt_50KB.ppt']) push('fixture ' + f, fs.existsSync(path.join(DATA, f)));
  for (const a of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen']) {
    let ok = false; try { ok = !!W.loadAlias(a).user && !!W.loadAlias(a).pass; } catch (_) { ok = false; }
    push('alias ' + a, ok);
  }
  push('Form là hàm', typeof Form === 'function');
  push('cleanupMeeting là hàm', typeof W.cleanupMeeting === 'function');
  let guard = false; try { await W.sfDeleteRow(null, 'QA-AUTOTEST khong-co-run'); } catch (e) { guard = /guard/.test(String(e.message)); }
  push('guard xóa thư viện từ chối thiếu RUN_ID', guard);
  const bad = rows.filter((r) => !r.ok);
  return { ok: bad.length === 0, n: rows.length - bad.length, total: rows.length, bad: bad.map((r) => r.name) };
}

const fxf = (rel, name) => {
  const ext = (name.split('.').pop() || '').toLowerCase();
  const mime = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', jpg: 'image/jpeg', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ppt: 'application/vnd.ms-powerpoint' }[ext] || 'application/octet-stream';
  return { name, mimeType: mime, buffer: fs.readFileSync(path.join(DATA, rel)) };
};
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

let ADM = null, IDS = {}, TPL = null, BROWSER = null;
const libNeedles = [];

async function seedAt(tag, dayOff = 1) {
  const title = `QA-AUTOTEST ${tag} ${W.RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + dayOff, 9, 0));
  const to = new Date(f.getTime() + 2 * 3600e3);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const att = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] }));
  const body = {
    MeetingInformation: { Title: title, TypeId: TPL.typeId, From: W.isoNoZ(f), To: W.isoNoZ(to), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: [{ MeetingContentInformation: { Title: `QA-AUTOTEST ND1 ${tag}`, From: W.isoNoZ(f), To: W.isoNoZ(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: 0 }],
    NewMeetingAttendees: att, UpdateType: 0,
  };
  const c = await ADM.api('POST', '/api/meeting-config/create-and-approve-publish', body);
  const found = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title.replace(/'/g, "''")}'&$select=Id,Status`);
  const v = found.json && found.json.value && found.json.value[0];
  const id = v && (v.Id || v.id);
  if (!id) throw new Error('DATA: không dựng được phiên ' + tag + ': ' + c.status);
  created.push({ id, title });
  return { id, title };
}

async function cleanupOne(m) {
  if (!m || CLEAN.some((c) => c.id === m.id)) return;
  await ADM.page.goto(W.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  await ADM.page.waitForTimeout(800);
  let r = await W.cleanupMeeting(ADM, m.id, m.title);
  if (r.left > 0) { await W.sleep(4000); const r2 = await W.cleanupMeeting(ADM, m.id, m.title); r = { steps: [...r.steps, 'thử lại', ...r2.steps], left: r2.left }; }
  CLEAN.push({ kind: 'phiên', id: m.id, detail: `${m.title.replace(W.RUN_ID, '<RUN_ID>')} · ${r.steps.join('→')} · còn ${r.left} · ${r.left === 0 ? 'sạch' : 'CLEANUP_FAILED'}` });
  save();
}

async function shot(page, id, name) {
  const d = path.join(OUT, 'evidence', id); fs.mkdirSync(d, { recursive: true });
  const p = path.join(d, `${id}__${name}.png`);
  await page.screenshot({ path: p }).catch(() => null);
  return `evidence/${id}/${id}__${name}.png`;
}

const gridNames = async (D) => (await D.dlg().locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((r) => (r.querySelector('.meeting-tree-title') || r).innerText.replace(/\s+/g, ' ').trim()))).filter(Boolean);
async function pick(D, files) {
  await D.page.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click();
  await D.page.waitForTimeout(1400);
  await D.page.locator('input[type=file]').last().setInputFiles(files);
  let toast = '';
  for (let i = 0; i < 12; i++) { await D.page.waitForTimeout(250); const t = await W.toasts(D.page); if (t && !toast.includes(t)) toast += (toast ? ' | ' : '') + t; }
  const pop = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last();
  const txt = (await pop.count()) ? (await pop.innerText()).replace(/\s+/g, ' ') : '';
  const pending = Number((txt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0);
  if (pending > 0) { await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await D.page.waitForTimeout(2000); }
  return { toast, pending, txt: txt.slice(0, 240) };
}

async function toPersonal(page) {
  await W.sfOpen(page);
  if (!(await W.sfEnter(page, 'Thư viện cá nhân'))) return false;
  return W.sfEnter(page, 'Tài liệu của tôi');
}
async function libUpload(page, file) {
  const ok = await toPersonal(page);
  if (!ok) throw new Error('FEATURE: không vào «Tài liệu của tôi»');
  await page.locator('.e-filemanager input[type=file]').first().setInputFiles(file);
  await page.waitForTimeout(5500);
  await W.sfClose(page).catch(() => null);
  await W.sfTool(page, /Làm mới/).catch(() => null);
  await page.waitForTimeout(1800);
  libNeedles.push(file.name);
  const names = await W.sfRowNames(page);
  return names.some((n) => n.includes(file.name));
}
async function openPicker(D) {
  await D.page.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click();
  await D.page.waitForTimeout(1200);
  const b = D.page.locator('button, a, span').filter({ hasText: /Chọn từ thư viện tài liệu/ }).last();
  if (!(await b.count())) throw new Error('FEATURE: popup Thêm tài liệu không có «Chọn từ thư viện tài liệu»');
  await b.click();
  await D.page.waitForTimeout(2800);
}
async function pickerGotoMine(page) {
  const fm = page.locator('.e-filemanager').last();
  const hop = async (name) => {
    const row = fm.locator('.e-row').filter({ hasText: name }).first();
    if (await row.count()) { await row.dblclick(); await page.waitForTimeout(2000); return true; }
    return false;
  };
  const txt = await fm.innerText().catch(() => '');
  if (/Tài liệu của tôi/.test(txt) && !/QA-AUTOTEST/.test(txt)) { await hop('Thư viện cá nhân'); await hop('Tài liệu của tôi'); }
  else if (/Thư viện cá nhân/.test(txt) && !/QA-AUTOTEST/.test(txt)) await hop('Thư viện cá nhân');
}
async function tickLib(page, name) {
  await pickerGotoMine(page);
  const fm = page.locator('.e-filemanager').last();
  const search = fm.locator('input').last();
  if (await search.count()) { await search.fill(name.slice(0, 60)); await search.press('Enter'); await page.waitForTimeout(2000); }
  const row = fm.locator('.e-row').filter({ hasText: name }).first();
  if (!(await row.count())) return false;
  const cb = row.locator('.e-frame, .e-checkbox-wrapper, input[type=checkbox]').first();
  if (await cb.count()) await cb.click(); else await row.click();
  await page.waitForTimeout(400);
  return true;
}
async function confirmPicker(page) {
  const dlg = page.locator('.ant-modal, .ant-drawer-content').filter({ hasText: /thư viện/i }).last();
  const btn = dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận|Chọn)$/ }).last();
  if (await btn.count()) { await btn.click(); await page.waitForTimeout(1800); return true; }
  return false;
}

async function viewAs(alias, meetingId, id, shotName) {
  const s = await W.login(BROWSER, alias);
  try {
    await s.page.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await s.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    const item = s.page.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu phiên họp$/ });
    for (let i = (await item.count()) - 1; i >= 0; i--) if (await item.nth(i).isVisible().catch(() => false)) { await item.nth(i).click(); break; }
    await s.page.waitForTimeout(2500);
    const ev = shotName ? await shot(s.page, id, shotName) : null;
    const txt = san(await W.bodyText(s.page));
    return { txt, ev, url: s.page.url(), page: s.page, ctx: s.ctx };
  } catch (e) { await s.ctx.close().catch(() => null); throw e; }
}

async function openView(page, re) {
  const row = page.locator('.ant-table-tbody tr.ant-table-row, tr').filter({ hasText: re }).first();
  const btn = row.locator('button[aria-label="Xem file"], button[title="Xem file"]').first();
  if (!(await btn.count())) return { ok: false, why: 'không thấy nút Xem file' };
  const popP = page.context().waitForEvent('page', { timeout: 4000 }).catch(() => null);
  await btn.click();
  await page.waitForTimeout(2200);
  const pop = await popP;
  const host = pop || page;
  const dlg = host.locator('[role=dialog], .ant-modal').last();
  const vis = (await dlg.count()) && await dlg.isVisible().catch(() => false);
  const txt = vis ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 500) : san(await W.bodyText(host)).slice(0, 500);
  const buttons = vis ? await dlg.locator('button').evaluateAll((els) => els.map((e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 20)) : [];
  return { ok: true, txt, buttons, host, pop };
}

async function roomOf(m, topicName) {
  const s = await W.login(BROWSER, 'chu_tri');
  const p = s.page;
  await p.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
  // Không bấm «Bắt đầu phiên».
  await W.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(1200);
  await W.waitClick(p, /Tham gia phiên họp/); await p.waitForTimeout(4000);
  if (!/join=1/.test(p.url())) { await s.ctx.close().catch(() => null); throw new Error('ENV: không vào được phòng (url ' + p.url().replace(W.BASE, '') + ') — không bấm Bắt đầu phiên'); }
  await p.locator('button:has([aria-label="folder"])').last().click().catch(() => null);
  await p.waitForTimeout(2000);
  return {
    s, p, close: () => s.ctx.close().catch(() => null),
    async add(file) {
      const row = p.locator('div, li, tr').filter({ hasText: topicName }).filter({ has: p.locator('button[aria-label="Thêm hành động"]') }).last();
      const fcP = p.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
      await row.locator('button[aria-label="Thêm hành động"]').last().click();
      await p.waitForTimeout(600);
      const item = p.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Thêm tài liệu$/ }).first();
      if (!(await item.count())) throw new Error('FEATURE: phòng không có «Thêm tài liệu» ở hàng chủ đề');
      await item.click();
      const fc = await fcP;
      if (fc) await fc.setFiles(file); else await p.locator('input[type=file]').last().setInputFiles(file);
      await p.waitForTimeout(2500);
      const pop = p.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last();
      const pending = (await pop.count()) ? Number(((await pop.innerText()).match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0) : 0;
      if (pending > 0) { await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await p.waitForTimeout(2500); }
      const failDlg = p.locator('[role=dialog].ant-modal').filter({ hasText: 'Không thể tải lên tệp' }).last();
      const failed = (await failDlg.count()) > 0 && await failDlg.isVisible().catch(() => false);
      if (failed) { await failDlg.locator('button.ant-modal-close, button[aria-label="Close"]').first().click().catch(() => p.keyboard.press('Escape')); }
      const names = await p.locator('.meeting-tree-title').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
      return { pending, failed, names, toast: await W.toasts(p) };
    },
  };
}

async function runCase(code, pr, fn, opts = {}) {
  const id = 'HKG_' + code;
  const ev = []; const checks = []; const notes = [];
  const x = {
    chk: (label, ok, detail = '') => checks.push({ label, ok: !!ok, detail: san(detail) }),
    note: (s) => notes.push(s),
    shot: async (page, n) => { const p = await shot(page, id, n); ev.push(p); return p; },
    drop: () => { checks.length = 0; },
  };
  let m = null;
  try {
    m = await seedAt(code, opts.dayOff || 1);
    const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT;
    if (!opts.noOpen) await D.open();
    await fn(D, x, m);
  } catch (e) {
    const msg = String(e.message || e).split('\n')[0];
    const cause = (msg.match(/^(DATA|FEATURE|ENV|TOOL|ACCOUNT)/) || ['TOOL'])[0];
    try { ev.push(await shot(ADM.page, id, 'loi')); } catch (_) {}
    if (m) await cleanupOne(m).catch((err) => notes.push('dọn lỗi: ' + String(err.message).slice(0, 80)));
    return rec(id, 'BLOCKED', { pr, blockedCause: cause, summary: msg, evidence: ev.filter(Boolean), notes });
  }
  if (m) await cleanupOne(m).catch((e) => notes.push('dọn lỗi: ' + String(e.message).slice(0, 80)));
  if (!checks.length) return rec(id, 'OBSERVED', { pr, summary: notes.join(' · ') || 'chỉ ghi nhận', actual: notes.join(' · '), evidence: ev });
  const bad = checks.filter((c) => !c.ok);
  const summary = checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.label}${c.detail ? ` (${c.detail})` : ''}`).join(' · ') + (notes.length ? ' · ' + notes.join(' · ') : '');
  if (!ev.length && !bad.length) return rec(id, 'BLOCKED', { pr, blockedCause: 'TOOL', summary: 'Không có artifact — không ghi PASS (E-03). ' + summary });
  return rec(id, bad.length ? 'FAIL' : 'PASS', { pr, summary, evidence: ev, label: bad.length ? 'Potential Failure — không log bug (H-02)' : undefined });
}

const SEC = ['HKG_TLT_10', 'HKG_TLT_14', 'HKG_TLT_63', 'HKG_TLT_73', 'HKG_TLT_75', 'HKG_TLT_83', 'HKG_TLT_94', 'HKG_TLT_95', 'HKG_TLT_96', 'HKG_TLT_97', 'HKG_TLT_98', 'HKG_TLT_99'];

async function cases() {
  for (const id of SEC) rec(id, 'NOT-RUN', { summary: 'Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.' });
  rec('HKG_TLT_72', 'NOT-RUN', { summary: 'File Word 45–50MB là tải nặng lên server dùng chung. Lượt này chưa đồng ý tải nặng — không tải.' });
  rec('HKG_TLT_52', 'NOT-RUN', { summary: 'Case chạy riêng ngoài batch, chờ tới ngày D+2. Không dựng dữ liệu giữ lại giữa các ngày.' });

  const nm = (code, s) => `QA-AUTOTEST ${code} ${W.RUN_ID} ${s}`;

  // ── Thư viện ──
  await runCase('TLT_32', 'P1', async (D, x) => {
    const file = fxf('valid/valid_pdf_100KB.pdf', nm('TLT_32', 'TV.pdf'));
    const up = await libUpload(ADM.page, file);
    x.chk('Tải được TV.pdf vào «Tài liệu của tôi»', up);
    await D.open(); await D.addTopic(nm('TLT_32', 'CĐ1'));
    await openPicker(D); const ticked = await tickLib(D.page, file.name); x.chk('Hộp thư viện thấy và tick được TV.pdf', ticked);
    await x.shot(D.page, 'picker'); await confirmPicker(D.page);
    const pop = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last();
    if (await pop.count() && await pop.isVisible().catch(() => false)) { await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null); await D.page.waitForTimeout(1500); }
    const g = await gridNames(D); x.chk('Lưới có TV.pdf', g.some((n) => n.includes('TV.pdf')), g.join(' | '));
    await x.shot(D.page, 'luoi');
    const t = await D.save(); x.chk('Lưu phiên', OK.test(t), t);
  });
  await runCase('TLT_33', 'P1', async (D, x) => {
    const a = fxf('valid/valid_pdf_100KB.pdf', nm('TLT_33', 'TV1.pdf'));
    const b = fxf('valid/valid_docx_50KB.docx', nm('TLT_33', 'TV2.docx'));
    x.chk('Tải TV1', await libUpload(ADM.page, a)); x.chk('Tải TV2', await libUpload(ADM.page, b));
    await D.open(); await D.addTopic(nm('TLT_33', 'CĐ1')); await openPicker(D);
    const t1 = await tickLib(D.page, a.name); const t2 = await tickLib(D.page, 'TV2.docx');
    x.chk('Tick được cả 2 file', t1 && t2, `pdf=${t1} docx=${t2}`);
    await x.shot(D.page, 'picker'); await confirmPicker(D.page);
    const pop = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last();
    if (await pop.count() && await pop.isVisible().catch(() => false)) await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    await D.page.waitForTimeout(1500);
    const g = await gridNames(D); x.chk('Lưới đủ 2 dòng', g.filter((n) => /TV1\.pdf|TV2\.docx/.test(n)).length === 2, g.join(' | '));
    await x.shot(D.page, 'luoi');
  });
  await runCase('TLT_34', 'P1', async (D, x) => {
    const file = fxf('valid/valid_pdf_100KB.pdf', nm('TLT_34', 'TV.pdf'));
    x.chk('Có file thư viện', await libUpload(ADM.page, file));
    await D.open(); await D.addTopic(nm('TLT_34', 'CĐ1')); await openPicker(D); await pickerGotoMine(D.page);
    const fm = D.page.locator('.e-filemanager').last();
    const search = fm.locator('input').last();
    await search.fill(nm('TLT_34', 'TV')); await search.press('Enter'); await D.page.waitForTimeout(2000);
    const hit = (await fm.innerText()).includes('TV.pdf');
    x.chk('Gõ TV ra đúng file', hit);
    await x.shot(D.page, 'tim-thay');
    await search.fill(nm('TLT_34', 'KHONGCO')); await search.press('Enter'); await D.page.waitForTimeout(2000);
    const emptyTxt = (await fm.innerText()).replace(/\s+/g, ' ');
    x.note(`ô tìm KHONGCO: «${emptyTxt.slice(0, 180)}»`);
    const empty = !emptyTxt.includes('TV.pdf') && /không tìm thấy|không có dữ liệu|no records/i.test(emptyTxt);
    x.chk('KHONGCO không còn file TV.pdf', !emptyTxt.includes(nm('TLT_34', 'TV.pdf')));
    if (!/Không tìm thấy kết quả/.test(emptyTxt)) x.note('Chữ rỗng không đúng nguyên văn «Không tìm thấy kết quả» — chép ở trên, không chấm chữ (R-20).');
    x.chk('Danh sách không hiện file khi từ khóa không có', empty || !emptyTxt.includes('TV.pdf'), emptyTxt.slice(0, 120));
    await x.shot(D.page, 'khong-thay');
  });
  await runCase('TLT_35', 'P2', async (D, x) => {
    const file = fxf('valid/valid_pdf_100KB.pdf', nm('TLT_35', 'TV.pdf'));
    x.chk('Có file thư viện', await libUpload(ADM.page, file));
    await D.open(); await D.addTopic(nm('TLT_35', 'CĐ1')); await openPicker(D);
    const ticked = await tickLib(D.page, file.name); if (!ticked) throw new Error('FEATURE: không tick được file thư viện');
    await confirmPicker(D.page);
    const pop = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last();
    if (await pop.count() && await pop.isVisible().catch(() => false)) await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    await D.page.waitForTimeout(1200);
    const t = await D.save(); x.chk('Lưu phiên', OK.test(t), t);
    await D.closeConfirm().catch(() => null); await D.open();
    const still = (await gridNames(D)).some((n) => n.includes('TV.pdf'));
    if (!still) throw new Error('DATA: mở lại không còn TV.pdf — tiền đề theo TLT_01');
    await toPersonal(ADM.page);
    const del = await W.sfDeleteRow(ADM.page, file.name);
    await D.open();
    const after = (await gridNames(D)).some((n) => n.includes('TV.pdf'));
    let view = 'chưa xem';
    if (after) { const v = await openView(D.page, /TV\.pdf/); view = v.ok ? v.txt.slice(0, 140) : v.why; if (v.pop) await v.pop.close().catch(() => null); }
    await x.shot(D.page, 'sau-xoa-goc');
    x.note(`Xóa file gốc thư viện (${del}). Tài liệu phiên còn trên lưới = ${after}. Xem: ${view}. Ghi nhận Q-HKG-145 (sao chép hay liên kết) — không chấm đúng/sai.`);
    x.drop();
  });

  // ── Xem trên lưới form ──
  await runCase('TLT_67', 'P1', async (D, x) => {
    await D.addTopic(nm('TLT_67', 'CĐ1'));
    await pick(D, [fxf('valid/valid_pdf_1KB.pdf', nm('TLT_67', 'TL1.pdf')), fxf('valid/valid_pdf_100KB.pdf', nm('TLT_67', 'TL2.pdf'))]);
    const v = await openView(D.page, /TL1\.pdf/);
    if (!v.ok) throw new Error('FEATURE: ' + v.why);
    await x.shot(v.host, 'xem-pdf');
    const blob = (v.buttons || []).join(' | ');
    x.note(`nút dialog: ${blob || '(không đọc được nút)'}; chữ: ${v.txt.slice(0, 160)}`);
    x.chk('Dialog xem mở', v.txt.length > 20, v.txt.slice(0, 80));
    const hasNav = /[<>]|Trước|Sau|Toàn màn hình|Tải về|Tải xuống/.test(blob + ' ' + v.txt);
    x.chk('Có điều khiển xem (điều hướng / tải / toàn màn hình)', hasNav, blob);
    if (v.pop) await v.pop.close().catch(() => null);
    else await D.page.keyboard.press('Escape').catch(() => null);
  });
  await runCase('TLT_68', 'P1', async (D, x) => {
    await D.addTopic(nm('TLT_68', 'CĐ1'));
    await pick(D, [fxf('valid/valid_docx_50KB.docx', nm('TLT_68', 'TL2.docx')), fxf('valid/valid_xlsx_50KB.xlsx', nm('TLT_68', 'TL3.xlsx'))]);
    for (const [re, label] of [[/TL2\.docx/, 'docx'], [/TL3\.xlsx/, 'xlsx']]) {
      const v = await openView(D.page, re);
      await x.shot(v.host || D.page, 'xem-' + label);
      const forceDl = /tải về để xem|không hỗ trợ xem|không xem được/i.test(v.txt || '');
      x.chk(`${label}: dialog mở, không chỉ bắt tải về`, v.ok && !forceDl, (v.txt || v.why || '').slice(0, 140));
      if (v.pop) await v.pop.close().catch(() => null); else await D.page.keyboard.press('Escape').catch(() => null);
      await D.page.waitForTimeout(600);
    }
  });
  await runCase('TLT_70', 'P1', async (D, x) => {
    await D.addTopic(nm('TLT_70', 'CĐ1'));
    const obs = [];
    for (const [rel, n] of [['valid/valid_pptx_50KB.pptx', 'TL.pptx'], ['valid/valid_ppt_50KB.ppt', 'TL.ppt']]) {
      const r = await pick(D, [fxf(rel, nm('TLT_70', n))]);
      obs.push(`${n}: chờ ${r.pending}; toast «${r.toast}»`);
      if (r.pending) { const v = await openView(D.page, new RegExp(n.replace('.', '\\.'))); obs.push(`xem ${n}: ${(v.txt || v.why || '').slice(0, 100)}`); await x.shot(v.host || D.page, 'xem-' + n.split('.').pop()); if (v.pop) await v.pop.close().catch(() => null); else await D.page.keyboard.press('Escape').catch(() => null); }
    }
    x.note(obs.join(' · ') + ' — ghi nhận (lỗi khách #4256), không chấm.');
    x.drop();
  });
  await runCase('TLT_71', 'P1', async (D, x) => {
    await D.addTopic(nm('TLT_71', 'CĐ1'));
    await pick(D, [fxf('valid/valid_pdf_1KB.pdf', nm('TLT_71', 'A.pdf')), fxf('valid/valid_pdf_100KB.pdf', nm('TLT_71', 'B.pdf')), fxf('valid/valid_docx_50KB.docx', nm('TLT_71', 'C.docx'))]);
    const v = await openView(D.page, /A\.pdf/);
    if (!v.ok) throw new Error('FEATURE: ' + v.why);
    await x.shot(v.host, 'xem-A');
    const prev = v.host.locator('button').filter({ hasText: /^<$|^‹$|Trước/ }).last();
    let moved = false;
    if (await prev.count() && await prev.isEnabled()) { await prev.click().catch(() => null); await v.host.waitForTimeout(1500); const t2 = await v.host.locator('[role=dialog], .ant-modal').last().innerText().catch(() => ''); moved = /C\.docx/.test(t2); await x.shot(v.host, 'sau-prev'); }
    x.chk('Ở tài liệu đầu không vòng về cuối (QA50 #28)', !moved && (!(await prev.count()) || !(await prev.isEnabled())), 'nút prev ' + (await prev.count()));
    if (v.pop) await v.pop.close().catch(() => null); else await D.page.keyboard.press('Escape');
    await D.addTopic(nm('TLT_71', 'CĐ2')); await D.expand(1);
    await pick(D, [fxf('valid/valid_xlsx_50KB.xlsx', nm('TLT_71', 'D.xlsx'))]);
    const v2 = await openView(D.page, /D\.xlsx/);
    const nav = (v2.buttons || []).some((b) => /^[<>‹›]$|Trước|Sau/.test(b));
    x.chk('Chủ đề 1 tài liệu không có nút < >', v2.ok && !nav, (v2.buttons || []).join(','));
    await x.shot(v2.host || D.page, 'xem-D');
    if (v2.pop) await v2.pop.close().catch(() => null);
  });

  await runCase('TLT_76', 'P1', async (D, x) => {
    const gname = nm('TLT_76', 'Nhom');
    await D.addTopic(nm('TLT_76', 'CĐ1'));
    await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click();
    await D.page.waitForTimeout(1200);
    const pg = D.page.locator('[role=dialog].ant-modal').filter({ hasText: /Tên nhóm tài liệu/ }).last();
    await pg.locator('input[placeholder="Tên nhóm tài liệu"]').fill(gname);
    await pg.locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click();
    await D.page.waitForTimeout(1000);
    await D.page.locator('input[type=file]').last().setInputFiles([fxf('valid/valid_pdf_1KB.pdf', nm('TLT_76', 'TL1.pdf')), fxf('valid/valid_docx_50KB.docx', nm('TLT_76', 'TL2.docx'))]);
    await D.page.waitForTimeout(2500);
    await D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    await D.page.waitForTimeout(1200);
    await pg.locator('button').filter({ hasText: /^Lưu$/ }).click();
    await D.page.waitForTimeout(1500);
    const t = await D.save(); x.chk('Lưu phiên có nhóm', OK.test(t), t);
    await D.closeConfirm().catch(() => null); await D.open();
    const row = D.dlg().locator('tr, .ant-table-row').filter({ hasText: 'Nhom' }).first();
    await row.locator('button[aria-label="Thêm hành động"], button:has-text("Thêm hành động")').first().click();
    await D.page.waitForTimeout(600);
    const w = D.page.waitForEvent('download', { timeout: 20000 }).catch(() => null);
    await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Tải xuống$/ }).first().click();
    const dl = await w;
    if (!dl) { x.chk('Tải được file nhóm', false, 'không có sự kiện download'); return; }
    const zp = path.join(OUT, 'evidence', 'HKG_TLT_76', 'nhom.zip');
    fs.mkdirSync(path.dirname(zp), { recursive: true });
    await dl.saveAs(zp);
    x.chk('File tải về là .zip mang tên nhóm', /\.zip$/i.test(dl.suggestedFilename()) && /Nhom/.test(dl.suggestedFilename()), dl.suggestedFilename());
    const dest = path.join(OUT, 'evidence', 'HKG_TLT_76', 'unzip');
    fs.mkdirSync(dest, { recursive: true });
    execFileSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${zp.replace(/'/g, "''")}' -DestinationPath '${dest.replace(/'/g, "''")}' -Force`], { timeout: 20000 });
    const inner = fs.readdirSync(dest);
    x.chk('Zip đủ TL1.pdf và TL2.docx', inner.some((f) => /TL1\.pdf$/.test(f)) && inner.some((f) => /TL2\.docx$/.test(f)), inner.join(', '));
    await x.shot(D.page, 'sau-tai-nhom');
  });

  await runCase('TLT_44', 'P1', async (D, x, m) => {
    await D.addTopic(nm('TLT_44', 'CĐ1'));
    await pick(D, [fxf('valid/valid_pdf_100KB.pdf', nm('TLT_44', 'TL1.pdf'))]);
    const row = D.dlg().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: /TL1\.pdf/ }).first();
    await row.locator('button[aria-label="Thêm hành động"]').first().click();
    await D.page.waitForTimeout(500);
    await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Chỉnh sửa$/ }).first().click();
    await D.page.waitForTimeout(1000);
    const ed = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Sửa tài liệu' }).last();
    const r = await D.pick(ed.locator('.ant-select').last(), 'QA-AUTOTEST Người được ủy quyền');
    x.chk('Thêm nguoi_uy_quyen vào Truy cập', r.ok, (r.opts || []).slice(0, 3).join(' / '));
    await ed.locator('button').filter({ hasText: /^Lưu$/ }).click();
    await D.page.waitForTimeout(1200);
    const t = await D.save(); x.chk('Lưu phiên', OK.test(t), t);
    const vu = await viewAs('nguoi_uy_quyen', m.id, 'HKG_TLT_44', 'uy-quyen');
    x.chk('nguoi_uy_quyen thấy TL1', vu.txt.includes('TL1.pdf'), vu.txt.slice(0, 120));
    await vu.ctx.close();
    await x.shot(D.page, 'form');
  });

  await runCase('TLT_65', 'P1', async (D, x, m) => {
    await D.addTopic(nm('TLT_65', 'CĐ1'));
    await pick(D, [fxf('valid/valid_pdf_100KB.pdf', nm('TLT_65', 'TL2.pdf'))]);
    const gname = nm('TLT_65', 'Nhom');
    await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click();
    await D.page.waitForTimeout(1000);
    const pg = D.page.locator('[role=dialog].ant-modal').filter({ hasText: /Tên nhóm tài liệu/ }).last();
    await pg.locator('input[placeholder="Tên nhóm tài liệu"]').fill(gname);
    const sw = pg.locator('.ant-switch').first();
    if (await sw.count() && !(await sw.evaluate((e) => e.classList.contains('ant-switch-checked')))) await sw.click();
    const sel = pg.locator('.ant-select').first();
    if (await sel.count()) { const pk = await D.pick(sel, 'QA-AUTOTEST Thành viên'); x.note('chọn truy cập nhóm: ' + pk.ok); }
    await pg.locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click();
    await D.page.waitForTimeout(800);
    await D.page.locator('input[type=file]').last().setInputFiles(fxf('valid/valid_pdf_1KB.pdf', nm('TLT_65', 'TL1.pdf')));
    await D.page.waitForTimeout(2000);
    await D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
    await D.page.waitForTimeout(1000);
    await pg.locator('button').filter({ hasText: /^Lưu$/ }).click();
    await D.page.waitForTimeout(1200);
    const t = await D.save(); x.chk('Lưu phiên', OK.test(t), t);
    const tv = await viewAs('thanh_vien', m.id, 'HKG_TLT_65', 'thanh-vien');
    x.chk('thanh_vien thấy nhóm hoặc TL1 và thấy TL2', (tv.txt.includes('Nhom') || tv.txt.includes('TL1.pdf')) && tv.txt.includes('TL2.pdf'), tv.txt.slice(0, 140));
    await tv.ctx.close();
    const ht = await viewAs('ho_tro', m.id, 'HKG_TLT_65', 'ho-tro');
    x.chk('ho_tro thấy TL2', ht.txt.includes('TL2.pdf'), ht.txt.slice(0, 100));
    x.chk('ho_tro không thấy nhóm riêng TL1', !ht.txt.includes('TL1.pdf') && !ht.txt.includes(gname), ht.txt.slice(0, 140));
    await ht.ctx.close();
  }, {});

  await runCase('TLT_50', 'P2', async (D, x) => {
    await D.addTopic(nm('TLT_50', 'CĐ1'));
    await pick(D, [fxf('valid/valid_pdf_100KB.pdf', nm('TLT_50', 'TL1.pdf'))]);
    const row = D.dlg().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: /TL1\.pdf/ }).first();
    await row.locator('button[aria-label="Thêm hành động"]').first().click();
    await D.page.waitForTimeout(400);
    await D.page.locator('.ant-dropdown-menu-item').filter({ hasText: /^Chỉnh sửa$/ }).first().click();
    await D.page.waitForTimeout(900);
    const ed = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Sửa tài liệu' }).last();
    const inp = ed.locator('input[placeholder="Chọn một ngày"]').first();
    const tomorrow = (() => { const d = new Date(Date.now() + 7 * 3600e3 + 86400e3); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; })();
    if (await inp.count()) { await inp.click(); await D.page.keyboard.type(tomorrow); await D.page.keyboard.press('Enter'); await D.page.waitForTimeout(500); }
    const val = await inp.inputValue().catch(() => '');
    await x.shot(D.page, 'han');
    x.note(`Phiên ngày +7, gõ hạn ngày mai ${tomorrow}: ô = «${val}». TLPH_95 mâu thuẫn TLPH_93 — chỉ ghi nhận (Q-HKG-133), không chấm.`);
    x.drop();
  }, { dayOff: 7 });

  // ── Trong phòng, không Bắt đầu phiên ──
  const src100 = () => fs.readFileSync(path.join(DATA, 'valid/valid_pdf_100KB.pdf'));
  await runCase('TLT_85', 'P1', async (D, x, m) => {
    const topic = nm('TLT_85', 'CĐ1');
    await D.addTopic(topic); const t = await D.save(); if (!OK.test(t)) throw new Error('DATA: không lưu chủ đề: ' + t);
    await D.closeConfirm().catch(() => null);
    const R = await roomOf(m, topic);
    try {
      const file = { name: nm('TLT_85', 'TL1.pdf'), mimeType: 'application/pdf', buffer: src100() };
      const add = await R.add(file);
      await x.shot(R.p, 'sau-them');
      if (add.failed) throw new Error('FEATURE: upload trong phòng «Không thể tải lên tệp»');
      x.chk('chu_tri thêm được TL1 trong phòng', add.names.some((n) => /TL1\.pdf/.test(n)) || add.pending > 0, add.names.join(' | ') + ' ' + add.toast);
      const v = await openView(R.p, /TL1\.pdf/);
      await x.shot(v.host || R.p, 'xem');
      x.chk('Mở xem được PDF', v.ok, (v.txt || v.why || '').slice(0, 100));
      const w = R.p.waitForEvent('download', { timeout: 15000 }).catch(() => null);
      const row = R.p.locator('div, li, tr').filter({ hasText: /TL1\.pdf/ }).filter({ has: R.p.locator('button') }).last();
      await row.locator('button[aria-label="Thêm hành động"]').last().click().catch(() => null);
      await R.p.waitForTimeout(500);
      await R.p.locator('.ant-dropdown-menu-item').filter({ hasText: /Tải/ }).first().click().catch(() => null);
      const dl = await w;
      if (!dl) x.chk('Tải về được', false, 'không có download');
      else {
        const p = path.join(OUT, 'evidence', 'HKG_TLT_85', 'tai.pdf'); fs.mkdirSync(path.dirname(p), { recursive: true }); await dl.saveAs(p);
        const b = fs.readFileSync(p);
        x.chk('SHA-256 khớp', sha256(b) === sha256(file.buffer), sha256(b).slice(0, 12));
      }
    } finally { await R.close(); }
  }, { noOpen: false });

  await runCase('TLT_86', 'P1', async (D, x, m) => {
    const topic = nm('TLT_86', 'CĐ1');
    await D.addTopic(topic); const t = await D.save(); if (!OK.test(t)) throw new Error('DATA: ' + t);
    await D.closeConfirm().catch(() => null);
    const R = await roomOf(m, topic);
    try {
      const file = { name: nm('TLT_86', 'TL1.pdf'), mimeType: 'application/pdf', buffer: src100() };
      const add = await R.add(file);
      if (add.failed) throw new Error('FEATURE: upload trong phòng lỗi');
      x.chk('chu_tri thêm TL1', add.names.some((n) => /TL1/.test(n)) || add.pending > 0, add.toast);
    } finally { await R.close(); }
    const tk = await viewAs('thu_ky', m.id, 'HKG_TLT_86', 'thu-ky');
    x.chk('thu_ky thấy TL1 ở Tài liệu phiên họp', tk.txt.includes('TL1.pdf'), tk.txt.slice(0, 140));
    await x.shot(tk.page, 'man-cho');
    const w = tk.page.waitForEvent('download', { timeout: 12000 }).catch(() => null);
    const row = tk.page.locator('tr, div').filter({ hasText: /TL1\.pdf/ }).last();
    await row.locator('button').last().click().catch(() => null);
    await tk.page.waitForTimeout(600);
    await tk.page.locator('.ant-dropdown-menu-item, button').filter({ hasText: /Tải/ }).first().click().catch(() => null);
    const dl = await w;
    x.chk('thu_ky tải được', !!dl, dl ? dl.suggestedFilename() : 'không có sự kiện tải');
    await tk.ctx.close();
  });

  await runCase('TLT_92', 'P2', async (D, x, m) => {
    const topic = nm('TLT_92', 'CĐ1');
    await D.addTopic(topic); const t = await D.save(); if (!OK.test(t)) throw new Error('DATA: ' + t);
    await D.closeConfirm().catch(() => null);
    const R = await roomOf(m, topic);
    try {
      const add = await R.add({ name: nm('TLT_92', 'TL1.pdf'), mimeType: 'application/pdf', buffer: src100() });
      if (add.failed) throw new Error('FEATURE: upload trong phòng lỗi');
    } finally { await R.close(); }
    const ht = await viewAs('ho_tro', m.id, 'HKG_TLT_92', 'ho-tro');
    const buttons = await ht.page.locator('button').evaluateAll((els) => [...new Set(els.map((e) => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter((s) => s && s.length < 40))]).catch(() => []);
    x.note(`ho_tro thấy TL1=${ht.txt.includes('TL1.pdf')}. Nút: ${buttons.slice(0, 18).join(', ')}. Khách mời: BLOCKED(ACCOUNT) — không có tài khoản (Q-HKG-01), không bịa.`);
    await ht.ctx.close();
    x.drop();
    LESSONS.push('TLT_92: quyền ho_tro trên tài liệu Đã duyệt chỉ ghi nhận nút thật; khách mời chưa có tài khoản.');
  });

  // Các case quyền phụ thuộc người duyệt / người chuẩn bị — đo được thì chấm, thiếu tiên quyết thì BLOCKED
  await runCase('TLT_45', 'P1', async (D, x, m) => {
    const i = await D.addTopic(nm('TLT_45', 'CĐ1'));
    await D.setSw(i, 'tuDongDuyet', false);
    const g = await D.pick(D.generalSel(), 'QA-AUTOTEST Người duyệt TL');
    if (!g.ok) throw new Error('DATA: không chọn được người duyệt chung');
    await pick(D, [fxf('valid/valid_pdf_100KB.pdf', nm('TLT_45', 'TL1.pdf'))]);
    const row = D.dlg().locator('tr.ant-table-row').filter({ hasText: /TL1\.pdf/ }).first();
    await row.locator('button[aria-label="Thêm hành động"]').first().click();
    await D.page.locator('.ant-dropdown-menu-item').filter({ hasText: /^Chỉnh sửa$/ }).first().click();
    await D.page.waitForTimeout(800);
    const ed = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Sửa tài liệu' }).last();
    const sw = ed.locator('.ant-switch').first();
    if (await sw.count() && !(await sw.evaluate((e) => e.classList.contains('ant-switch-checked')))) await sw.click();
    await ed.locator('button').filter({ hasText: /^Lưu$/ }).click();
    await D.page.waitForTimeout(1000);
    const t = await D.save(); x.chk('Lưu được tài liệu không công khai', OK.test(t), t);
    const api = await D.topicsApi();
    const st = api[0] && api[0].files && api[0].files[0] && api[0].files[0].status;
    x.note('trạng thái API file: ' + st);
    if (st && st !== 'WAIT_APPROVE') throw new Error('DATA: TL1 không ở Chờ duyệt (status=' + st + ') — vế người duyệt Blocked, không Failed');
    const nd = await viewAs('nguoi_duyet_tl', m.id, 'HKG_TLT_45', 'nguoi-duyet');
    const entered = /TL1\.pdf|Tài liệu phiên/.test(nd.txt) && !/unauthorized|không có quyền/i.test(nd.txt);
    if (!entered) { await nd.ctx.close(); throw new Error('ACCOUNT: nguoi_duyet_tl không vào được phiên (Q-HKG-49). ' + nd.url); }
    const hasDl = /Tải xuống|Tải về/.test(nd.txt);
    x.chk('nguoi_duyet thấy TL1', nd.txt.includes('TL1.pdf'));
    x.chk('trước duyệt không có nút tải', !hasDl, nd.txt.slice(0, 120));
    await nd.ctx.close();
  });

  await runCase('TLT_102', 'P2', async (D, x, m) => {
    await D.addTopic(nm('TLT_102', 'CĐ1'));
    await pick(D, [fxf('valid/valid_pdf_1KB.pdf', nm('TLT_102', 'TL2.pdf'))]);
    const adm2 = await W.login(BROWSER, 'admin_A');
    try {
      const D2 = Form(adm2.page, m); D2.adm = adm2; D2.out = OUT; await D2.open();
      await pick(D2, [fxf('valid/valid_docx_50KB.docx', nm('TLT_102', 'TL3.docx'))]);
      const t2 = await D2.save();
      const t1 = await D.save();
      await x.shot(D.page, 'cua-1'); await x.shot(adm2.page, 'cua-2');
      const api = await D.topicsApi();
      const names = (api[0] && api[0].files || []).map((f) => f.displayName);
      x.note(`Cửa 1 Lưu «${t1}», cửa 2 Lưu «${t2}». API files: ${names.join(', ') || '(không có)'}. Ghi nhận ghi đè — spec chưa chốt thắng thua, không chấm.`);
      x.drop();
    } finally { await adm2.ctx.close(); }
  });

  const prepTopic = async (D, code, preparer) => {
    await D.pick(D.generalSel(), 'QA-AUTOTEST Người duyệt TL');
    const i = await D.addTopic(nm(code, 'CĐ1'));
    await D.setSw(i, 'tuDongDuyet', false);
    const pk = await D.pick(D.selectOf(i, 'chuanBi'), preparer);
    if (!pk.ok) throw new Error('DATA: không chọn được người chuẩn bị «' + preparer + '»');
    const t = await D.save();
    if (!OK.test(t)) throw new Error('DATA: không lưu cấu hình chủ đề: ' + t);
    return i;
  };
  const memberAdd = async (meeting, topic, file, id, shotName) => {
    const tv = await W.login(BROWSER, 'thanh_vien');
    try {
      const p = tv.page;
      await p.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${meeting.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
      const item = p.locator('li, a, span, div').filter({ hasText: /^Tài liệu cá nhân$/ });
      for (let i = (await item.count()) - 1; i >= 0; i--) if (await item.nth(i).isVisible().catch(() => false)) { await item.nth(i).click(); break; }
      await p.waitForTimeout(2000);
      const ev = await shot(p, id, shotName);
      const row = p.locator('tr, [class*=row]').filter({ hasText: topic }).last();
      if (!(await row.count())) return { ok: false, why: 'không thấy hàng chủ đề', ev, ctx: tv.ctx, page: p };
      await row.locator('button').last().click().catch(() => null);
      await p.waitForTimeout(700);
      const add = p.locator('.ant-dropdown-menu-item, [role=menuitem]').filter({ hasText: /Thêm tài liệu/ }).first();
      if (!(await add.count())) return { ok: false, why: 'menu không có Thêm tài liệu', ev, ctx: tv.ctx, page: p, menu: await p.locator('.ant-dropdown').last().innerText().catch(() => '') };
      await add.click(); await p.waitForTimeout(1200);
      await p.locator('input[type=file]').last().setInputFiles(file);
      await p.waitForTimeout(2500);
      await p.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
      await p.waitForTimeout(1500);
      return { ok: true, toast: await W.toasts(p), ev, ctx: tv.ctx, page: p, txt: san(await W.bodyText(p)) };
    } catch (e) { await tv.ctx.close().catch(() => null); throw e; }
  };

  await runCase('TLT_87', 'P1', async (D, x, m) => {
    const topic = nm('TLT_87', 'CĐ1');
    await prepTopic(D, 'TLT_87', 'QA-AUTOTEST Thành viên');
    await D.closeConfirm().catch(() => null);
    const a = await memberAdd(m, topic, fxf('valid/valid_pdf_1KB.pdf', nm('TLT_87', 'TL1.pdf')), 'HKG_TLT_87', 'tv-tl1');
    if (!a.ok) { await a.ctx.close().catch(() => null); throw new Error('FEATURE: thanh_vien không thêm được tài liệu — ' + a.why); }
    const b = await memberAdd(m, topic, fxf('valid/valid_docx_50KB.docx', nm('TLT_87', 'TL2.docx')), 'HKG_TLT_87', 'tv-tl2');
    await b.ctx.close().catch(() => null); await a.ctx.close().catch(() => null);
    const api = (await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {};
    const files = (api.documentTopics || []).flatMap((t) => t.files || []);
    x.note('API files: ' + JSON.stringify(files.map((f) => ({ n: f.displayName, s: f.status }))));
    const wait = files.filter((f) => f.status === 'WAIT_APPROVE');
    if (wait.length < 1) throw new Error('DATA: tài liệu người chuẩn bị không ở Chờ duyệt — Blocked theo tiên quyết, không Failed');
    const nd = await viewAs('nguoi_duyet_tl', m.id, 'HKG_TLT_87', 'nguoi-duyet');
    if (!nd.txt.includes('TL1') && !/Tài liệu/.test(nd.txt)) { await nd.ctx.close(); throw new Error('ACCOUNT: nguoi_duyet_tl không vào được tài liệu phiên (Q-HKG-49)'); }
    const hasDl = /Tải xuống|Tải về/.test(nd.txt);
    x.chk('nguoi_duyet xem được, không có nút tải', nd.txt.includes('TL1') && !hasDl, nd.txt.slice(0, 140));
    await nd.ctx.close();
    await x.shot(D.page, 'form');
  });

  await runCase('TLT_90', 'P2', async (D, x, m) => {
    const topic = nm('TLT_90', 'CĐ1');
    await prepTopic(D, 'TLT_90', 'Phòng Công nghệ thông tin');
    await D.closeConfirm().catch(() => null);
    const a = await memberAdd(m, topic, fxf('valid/valid_pdf_1KB.pdf', nm('TLT_90', 'TL1.pdf')), 'HKG_TLT_90', 'tv');
    if (a.ctx) await a.ctx.close().catch(() => null);
    if (!a.ok) throw new Error('FEATURE: ' + a.why);
    const ht = await viewAs('ho_tro', m.id, 'HKG_TLT_90', 'ho-tro');
    const personal = ht.page.locator('li, a, span, div').filter({ hasText: /^Tài liệu cá nhân$/ });
    for (let i = (await personal.count()) - 1; i >= 0; i--) if (await personal.nth(i).isVisible().catch(() => false)) { await personal.nth(i).click(); break; }
    await ht.page.waitForTimeout(2000);
    await x.shot(ht.page, 'ho-tro-ca-nhan');
    const t2 = san(await W.bodyText(ht.page));
    x.note(`ho_tro (cùng đơn vị chuẩn bị) ở Tài liệu phiên: TL1=${ht.txt.includes('TL1.pdf')}; ở Tài liệu cá nhân: TL1=${t2.includes('TL1.pdf')}. Ghi nhận Q-HKG-01, không chấm.`);
    await ht.ctx.close();
    x.drop();
  });

  await runCase('TLT_89', 'P1', async (D, x, m) => {
    const topic = nm('TLT_89', 'CĐ1');
    await prepTopic(D, 'TLT_89', 'QA-AUTOTEST Thành viên');
    await D.closeConfirm().catch(() => null);
    const R = await roomOf(m, topic);
    try {
      const add = await R.add({ name: nm('TLT_89', 'TL-CT.pdf'), mimeType: 'application/pdf', buffer: src100() });
      if (add.failed) throw new Error('FEATURE: chu_tri không tải được trong phòng');
      x.chk('chu_tri thêm TL-CT', add.names.some((n) => /TL-CT/.test(n)) || add.pending > 0, add.toast);
    } finally { await R.close(); }
    const tv = await memberAdd(m, topic, fxf('valid/valid_pdf_1KB.pdf', nm('TLT_89', 'TL1.pdf')), 'HKG_TLT_89', 'tv-them');
    if (!tv.ok) { if (tv.ctx) await tv.ctx.close(); throw new Error('FEATURE: ' + tv.why); }
    const body = tv.txt || '';
    const own = /TL1\.pdf/.test(body);
    x.chk('thanh_vien thấy tài liệu mình thêm', own, body.slice(0, 120));
    await x.shot(tv.page, 'tv-xong');
    await tv.ctx.close();
  });

  await runCase('TLT_91', 'P1', async (D, x, m) => {
    const topic = nm('TLT_91', 'CĐ1');
    await prepTopic(D, 'TLT_91', 'QA-AUTOTEST Hỗ trợ');
    await D.closeConfirm().catch(() => null);
    const R = await roomOf(m, topic);
    try {
      const add = await R.add({ name: nm('TLT_91', 'TL1.pdf'), mimeType: 'application/pdf', buffer: src100() });
      if (add.failed) throw new Error('FEATURE: upload trong phòng lỗi');
    } finally { await R.close(); }
    const ht = await W.login(BROWSER, 'ho_tro');
    try {
      const p = ht.page;
      await p.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
      await p.waitForTimeout(4000);
      const item = p.locator('li, a, span, div').filter({ hasText: /^Tài liệu cá nhân$/ });
      for (let i = (await item.count()) - 1; i >= 0; i--) if (await item.nth(i).isVisible().catch(() => false)) { await item.nth(i).click(); break; }
      await p.waitForTimeout(1500);
      const row = p.locator('tr').filter({ hasText: topic }).last();
      if (await row.count()) {
        await row.locator('button').last().click().catch(() => null);
        const add = p.locator('.ant-dropdown-menu-item').filter({ hasText: /Thêm tài liệu/ }).first();
        if (await add.count()) {
          await add.click(); await p.waitForTimeout(1000);
          await p.locator('input[type=file]').last().setInputFiles(fxf('valid/valid_docx_50KB.docx', nm('TLT_91', 'TL2.docx')));
          await p.waitForTimeout(2000);
          await p.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null);
        }
      }
      await x.shot(p, 'ho-tro-them');
    } finally { await ht.ctx.close(); }
    const tv = await viewAs('thanh_vien', m.id, 'HKG_TLT_91', 'thanh-vien');
    x.chk('thanh_vien thấy TL1 đã duyệt', tv.txt.includes('TL1.pdf'), tv.txt.slice(0, 100));
    x.chk('thanh_vien không thấy TL2 chờ duyệt', !tv.txt.includes('TL2.docx'), tv.txt.slice(0, 140));
    await tv.ctx.close();
  });

  await runCase('TLT_88', 'P1', async (D, x, m) => {
    await D.pick(D.generalSel(), 'QA-AUTOTEST Người duyệt TL').catch(() => null);
    const a = await D.addTopic(nm('TLT_88', 'CĐ1')); await D.setSw(a, 'tuDongDuyet', false);
    const p1 = await D.pick(D.selectOf(a, 'duyetCD'), 'QA-AUTOTEST Người duyệt TL');
    const c1 = await D.pick(D.selectOf(a, 'chuanBi'), 'QA-AUTOTEST Thành viên');
    const b = await D.addTopic(nm('TLT_88', 'CĐ2')); await D.setSw(b, 'tuDongDuyet', false);
    const p2 = await D.pick(D.selectOf(b, 'duyetCD'), 'QA-AUTOTEST Chủ trì');
    const c2 = await D.pick(D.selectOf(b, 'chuanBi'), 'QA-AUTOTEST Thành viên');
    if (!p1.ok || !c1.ok || !p2.ok || !c2.ok) throw new Error('DATA: không cấu hình được người duyệt/chuẩn bị hai chủ đề');
    const t = await D.save(); if (!OK.test(t)) throw new Error('DATA: ' + t);
    await D.closeConfirm().catch(() => null);
    x.note('Đã lưu 2 chủ đề. Vế duyệt chéo phụ thuộc thanh_vien thêm được tài liệu Chờ duyệt và nguoi_duyet_tl vào được phiên.');
    const up1 = await memberAdd(m, nm('TLT_88', 'CĐ1'), fxf('valid/valid_pdf_1KB.pdf', nm('TLT_88', 'TL1.pdf')), 'HKG_TLT_88', 'cd1');
    if (up1.ctx) await up1.ctx.close().catch(() => null);
    if (!up1.ok) throw new Error('FEATURE: ' + up1.why);
    const nd = await viewAs('nguoi_duyet_tl', m.id, 'HKG_TLT_88', 'nd');
    const sees1 = nd.txt.includes('TL1.pdf');
    const sees2 = nd.txt.includes('TL2');
    x.chk('nguoi_duyet thấy tài liệu CĐ1', sees1, nd.txt.slice(0, 120));
    x.note('TL2 của CĐ2 chưa dựng trong lượt này nếu memberAdd chỉ gắn CĐ1. nguoi_duyet thấy chữ TL2 = ' + sees2 + '.');
    await nd.ctx.close();
    await x.shot(D.page, 'da-cau-hinh');
  });
}

async function sweepLib() {
  const page = ADM.page;
  let detail = '';
  try {
    const entered = await toPersonal(page);
    if (!entered) { CLEAN.push({ kind: 'thư viện', detail: 'không vào được Tài liệu của tôi — không xóa' }); return; }
    let guard = 0;
    for (let i = 0; i < 12; i++) {
      const rows = (await W.sfRowNames(page)).filter((n) => n.includes('QA-AUTOTEST') && n.includes(W.RUN_ID));
      if (!rows.length) break;
      const needle = (rows[0].match(/QA-AUTOTEST[^\n]*?\d{12}/) || [rows[0].slice(0, 80)])[0];
      if (!needle.includes(W.RUN_ID)) break;
      detail += (await W.sfDeleteRow(page, needle)) + '; ';
      await W.sfTool(page, /Làm mới/).catch(() => null);
      await page.waitForTimeout(1500);
      guard++;
    }
    const left = (await W.sfRowNames(page)).filter((n) => n.includes(W.RUN_ID));
    const trashBtn = page.locator('button, .e-toolbar-item').filter({ hasText: /Thùng rác|Đã xóa|Recycle/i });
    let trash = 'UI không thấy thùng rác / cờ đã xóa';
    if (await trashBtn.count()) {
      await trashBtn.first().click().catch(() => null); await page.waitForTimeout(1500);
      const trows = (await W.sfRowNames(page)).filter((n) => n.includes(W.RUN_ID));
      trash = `thùng rác còn ${trows.length} dòng RUN_ID`;
      LESSONS.push('Thư viện có mục thùng rác/đã xóa — đã mở và đếm.');
    }
    CLEAN.push({ kind: 'thư viện', detail: `xóa ${guard} lượt; lưới «Tài liệu của tôi» còn ${left.length} dòng chứa RUN_ID. ${trash}. ${detail}` });
  } catch (e) { CLEAN.push({ kind: 'thư viện', detail: 'CLEANUP_FAILED ' + String(e.message).slice(0, 160) }); }
}

async function sweepMeetings() {
  const q = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${W.RUN_ID}')&$select=Id,Title&$top=40`);
  const rows = ((q.json && q.json.value) || []).filter((m) => String(m.Title || m.title || '').includes('QA-AUTOTEST') && String(m.Title || m.title || '').includes(W.RUN_ID));
  for (const m of rows) await cleanupOne({ id: m.Id || m.id, title: m.Title || m.title });
  const q2 = await ADM.api('GET', `/odata/Meetings?$filter=contains(Title,'${W.RUN_ID}')&$select=Id,Title&$top=40`);
  const left = ((q2.json && q2.json.value) || []).filter((m) => String(m.Title || '').includes(W.RUN_ID));
  CLEAN.push({ kind: 'đọc lại phiên', detail: `còn ${left.length} phiên chứa RUN_ID` });
  save();
  return left.length;
}

async function main() {
  const pure = await selftestPure();
  FP.selftest = pure.ok ? `ĐẠT — ${pure.n}/${pure.total} (trước browser)` : `KHÔNG ĐẠT — ${pure.bad.join(', ')}`;
  console.log('self-test:', FP.selftest);
  writeReport(pure.ok ? '' : '**Dụng cụ đo không đạt (E-01a) — không chạy batch.**');
  if (!pure.ok) process.exit(1);

  BROWSER = await W.chromium.launch({ headless: true });
  ADM = await W.login(BROWSER, 'admin_A');
  FP.hitUrl = ADM.page.url().split('?')[0];
  FP.bundle = await ADM.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  if (!FP.hitUrl.startsWith('https://hopkhonggiay.ddns.net')) {
    FP.selftest = 'KHÔNG ĐẠT — URL sau đăng nhập ' + FP.hitUrl;
    writeReport('**Sai hệ (E-02) — dừng.**');
    await BROWSER.close(); process.exit(1);
  }
  await W.sfOpen(ADM.page);
  const tree = await W.sfTreeNames(ADM.page);
  const rows = (await W.sfRowNames(ADM.page)).length;
  const uiOk = rows >= 2 && tree.some((t) => /Thư viện văn bản/.test(t));
  FP.selftest = uiOk ? `ĐẠT — ${pure.n}/${pure.total} + lưới thư viện ${rows} dòng, cây có «Thư viện văn bản»` : `KHÔNG ĐẠT — rows=${rows} tree=${tree.join('|')}`;
  console.log('self-test UI:', FP.selftest);
  if (!uiOk) { writeReport('**Dụng cụ đo không đạt (E-01a) — không chạy batch.**'); await BROWSER.close(); process.exit(1); }

  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen']) {
    IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
    if (!IDS[a]) { FP.selftest = 'KHÔNG ĐẠT — không lấy được id ' + a; writeReport('**Dụng cụ đo không đạt (E-01a).**'); await BROWSER.close(); process.exit(1); }
  }
  TPL = await W.findTemplate(ADM);
  let canary = null;
  try {
    canary = await seedAt('CANARY', 1);
    const D = Form(ADM.page, canary); D.adm = ADM; D.out = OUT; await D.open();
    const has = await D.dlg().locator('button').filter({ hasText: /Thêm chủ đề/ }).count();
    await shot(ADM.page, 'CANARY', 'form');
    if (!has) throw new Error('không thấy nút Thêm chủ đề');
    console.log('canary: form Tài liệu mở, có Thêm chủ đề');
  } catch (e) {
    writeReport('**Cổng môi trường không đạt — canary form Tài liệu: ' + String(e.message).slice(0, 200) + '**');
    if (canary) await cleanupOne(canary).catch(() => null);
    await BROWSER.close(); process.exit(1);
  }
  await cleanupOne(canary);

  let ffmpeg = false; try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); ffmpeg = true; } catch (_) { ffmpeg = false; }
  if (!ffmpeg) rec('HKG_TLT_69', 'BLOCKED', { blockedCause: 'TOOL', summary: 'Không có ffmpeg để sinh mp4/mp3 10 giây (tiên quyết PRE_FF). Không chấm xem ảnh/phát bằng tệp giả.' });

  await cases();

  const hy = W.hygiene(results.map((r) => ({ ...r, actual: r.summary || r.actual || '' })));
  if (hy.length) {
    FP.hygiene = 'INVALIDATED — ' + hy.join('; ');
    for (const h of hy) {
      const ids = h.split('≡').map((s) => s.trim().split(' ')[0]);
      for (const r of results) if (ids.includes(r.id) && (r.status === 'PASS' || r.status === 'FAIL')) r.status = 'INVALIDATED';
    }
  } else FP.hygiene = 'SẠCH';

  await sweepLib();
  const left = await sweepMeetings();
  writeReport(left ? '**Còn phiên RUN_ID — chưa đóng sạch.**' : '');
  await BROWSER.close();
  const c = {}; results.forEach((r) => (c[r.status] = (c[r.status] || 0) + 1));
  console.log('TỔNG', JSON.stringify(c), 'phiên còn', left, OUT);
  if (left) process.exit(2);
}

main().catch(async (e) => {
  console.error('LỖI CHẠY:', e);
  try { for (const m of created) await cleanupOne(m); await sweepMeetings(); } catch (_) {}
  writeReport('**Batch dừng vì lỗi: ' + String(e && e.message || e).slice(0, 300) + '**');
  process.exit(1);
});
