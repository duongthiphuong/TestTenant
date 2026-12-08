/** Phiên họp — Tạo/Sửa còn thiếu (HKG_TSP_* chưa có PASS/FAIL/BLOCKED/RECORDED/OBSERVED).
 *  Bỏ HKG_TSP_150–154 và mọi case [security] / XSS / phát lại API.
 *  Mỗi phiên: tiêu đề QA-AUTOTEST + mã case + RUN_ID. Không bấm «Bắt đầu phiên». Không đổi vai trò.
 *  node --use-system-ca projects/HKG/run-w2-tsp-rest.js [HKG_TSP_11,HKG_TSP_13]
 */
const fs = require('fs'), path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('w2-tsp-rest');
const R = [];
const only = (process.argv[2] || '').split(',').filter(Boolean);
const SKIP = new Set(['HKG_TSP_150', 'HKG_TSP_151', 'HKG_TSP_152', 'HKG_TSP_153', 'HKG_TSP_154']);
const T = (id, hau = '') => `QA-AUTOTEST ${id.replace('HKG_', '')} ${W.RUN_ID}${hau}`;
const ORDER = ['HKG_TSP_02','HKG_TSP_03','HKG_TSP_04','HKG_TSP_05','HKG_TSP_07','HKG_TSP_11','HKG_TSP_13','HKG_TSP_14','HKG_TSP_17','HKG_TSP_18','HKG_TSP_21','HKG_TSP_22','HKG_TSP_24','HKG_TSP_25','HKG_TSP_31','HKG_TSP_32','HKG_TSP_35','HKG_TSP_38','HKG_TSP_39','HKG_TSP_40','HKG_TSP_41','HKG_TSP_42','HKG_TSP_43','HKG_TSP_44','HKG_TSP_45','HKG_TSP_48','HKG_TSP_50','HKG_TSP_52','HKG_TSP_54','HKG_TSP_55','HKG_TSP_56','HKG_TSP_57','HKG_TSP_61','HKG_TSP_62','HKG_TSP_64','HKG_TSP_65','HKG_TSP_66','HKG_TSP_67','HKG_TSP_68','HKG_TSP_76','HKG_TSP_79','HKG_TSP_80','HKG_TSP_83','HKG_TSP_85','HKG_TSP_89','HKG_TSP_91','HKG_TSP_92','HKG_TSP_93','HKG_TSP_94','HKG_TSP_95','HKG_TSP_96','HKG_TSP_98','HKG_TSP_100','HKG_TSP_102','HKG_TSP_103','HKG_TSP_104','HKG_TSP_107','HKG_TSP_108','HKG_TSP_109','HKG_TSP_113','HKG_TSP_114','HKG_TSP_115','HKG_TSP_116','HKG_TSP_117','HKG_TSP_118','HKG_TSP_119','HKG_TSP_120','HKG_TSP_121','HKG_TSP_122','HKG_TSP_123','HKG_TSP_124','HKG_TSP_125','HKG_TSP_126','HKG_TSP_127','HKG_TSP_128','HKG_TSP_129','HKG_TSP_130','HKG_TSP_131','HKG_TSP_132','HKG_TSP_133','HKG_TSP_136','HKG_TSP_137','HKG_TSP_138','HKG_TSP_139','HKG_TSP_140','HKG_TSP_141','HKG_TSP_142','HKG_TSP_143','HKG_TSP_146','HKG_TSP_147','HKG_TSP_148','HKG_TSP_149','HKG_TSP_156','HKG_TSP_157','HKG_TSP_158','HKG_TSP_159','HKG_TSP_161','HKG_TSP_162','HKG_TSP_163','HKG_TSP_164'];
let commit = 'unknown';
try { commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..'), timeout: 8000 }).toString().trim(); } catch (_) {}
const FP = { url: W.BASE, commit, runId: W.RUN_ID, start: new Date().toISOString(), account: 'admin_A', loaiFixture: W.FIX.loai, tier: 'T2', lane: 'ui' };
const lessons = [], questions = [], cleanup = [];
let browser, admin, lastActual = '', toolStreak = 0, stopTool = false, pageErrors = [];
const want = (id) => !SKIP.has(id) && (!only.length || only.includes(id));
const shot = (p, id, n) => W.shot(p, OUT, id, n).catch(() => null);
const squ = (s) => (s || '').replace(/\s+/g, ' ').trim();
// 2026-12-07: form tạo/sửa = trang shell (.meeting-page-shell-container), không còn chỉ .ant-modal-container
const scope = (p) => p.locator('.ant-modal.meeting-page-shell-container, .meeting-page-shell-container, .ant-modal-container:visible, [role=dialog]').last();
// UI 2026-12: trước khi có dòng = icon aria-label «Thêm nội dung»; sau dòng 1+ = ant-btn chữ «Thêm nội dung»
const btnThemNoiDung = (root) => root.getByRole('button', { name: /Thêm nội dung|Add content/i });
async function goNoiDungTab(p) {
  await p.locator('.ant-tabs-tab').filter({ hasText: /Nội dung phiên họp|Meeting content/i }).first().click({ force: true }).catch(() => null);
  await p.waitForTimeout(700);
  await btnThemNoiDung(p).last().waitFor({ state: 'attached', timeout: 15000 }).catch(() => null);
}
/** Đóng overlay picker/select; không click h1/breadcrumb (dễ rời tab Nội dung trên shell /new). */
async function settleNoiDungForm(p) {
  const overlay = await p.locator('.ant-select-dropdown:visible, .ant-picker-dropdown:visible, .ant-popover:visible').count().catch(() => 0);
  if (overlay) {
    await p.keyboard.press('Escape').catch(() => null);
    await p.waitForTimeout(300);
  }
  // Blur ô đang focus trong tab nội dung — không đụng title trang
  await p.locator('.ant-tabs-tabpane-active, .meeting-page-shell-container').locator('.ant-tabs-tab-active, [class*="content"]').first()
    .click({ force: true }).catch(() => null);
  await p.waitForTimeout(200);
}
const P = (id, ok, actual, ev, extra) => [id, ok ? 'PASS' : 'FAIL', `[${id}] ${actual}`, ev, extra || {}];
const BL = (id, actual, ev, cause) => [id, 'BLOCKED', `[${id}] ${actual}`, ev, { blockedCause: cause || 'SPEC' }];
const RC = (id, actual, ev) => [id, 'RECORDED', `[${id}] ${actual}`, ev, {}];
function record(id, status, actual, evidence, extra = {}) {
  if (!want(id) && !SKIP.has(id)) return;
  const x = extra || {};
  if ((status === 'PASS' || status === 'FAIL' || status === 'RECORDED') && !evidence) {
    status = 'BLOCKED'; x.blockedCause = x.blockedCause || 'TOOL'; actual += ' · thiếu ảnh bằng chứng nên không chấm PASS/FAIL/RECORDED';
  }
  if (status !== 'NOT-RUN' && (W.isBadSample(actual) || (lastActual && actual === lastActual))) { status = 'INVALIDATED'; x.hygiene = 'E-01b'; }
  if (status !== 'NOT-RUN') lastActual = actual;
  if (status === 'BLOCKED' && x.blockedCause === 'TOOL') { toolStreak++; if (toolStreak >= 8) stopTool = true; } else if (status !== 'NOT-RUN') toolStreak = 0;
  R.push({ id, status, actual, evidence, ...x });
  console.log(id, status, '|', squ(actual).slice(0, 220));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, lessons, results: R }, null, 2));
  writeReport();
}
function writeReport() {
  const c = {}; R.forEach((r) => { c[r.status] = (c[r.status] || 0) + 1; });
  const line = (st) => R.filter((r) => r.status === st).map((r) => `### ${r.id}\n- ${r.actual}\n- Bằng chứng: ${r.evidence || '—'}${r.blockedCause ? '\n- blockedCause: ' + r.blockedCause : ''}`).join('\n\n');
  const md = `# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu\n\n## Dấu vân tay môi trường\n- URL đã bắn vào: ${FP.urlHit || W.BASE}\n- Commit / phiên bản: ${commit} | Tài khoản: admin_A\n- Thời điểm: ${FP.start} → ${new Date().toISOString()}\n- Run ID: ${W.RUN_ID} | Môi trường: stag\n- Tiến độ: ${R.length}/${ORDER.length} · PASS ${c.PASS || 0} · FAIL ${c.FAIL || 0} · BLOCKED ${c.BLOCKED || 0} · RECORDED ${c.RECORDED || 0} · INVALIDATED ${c.INVALIDATED || 0} · NOT-RUN ${c['NOT-RUN'] || 0}\n- Cổng dụng cụ đo: ${FP.selfTest || '—'} · Vệ sinh dữ liệu: ${R.some((r) => r.status === 'INVALIDATED') ? 'INVALIDATED' : 'SẠCH'}\n- Phân tầng: T2 ${R.length} · Lane: ui\n\n## Giới hạn của phép đo này\nKhông chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID ${W.RUN_ID}. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).\n\n## FAIL\n${line('FAIL') || '—'}\n\n## BLOCKED\n${line('BLOCKED') || '—'}\n\n## RECORDED\n${line('RECORDED') || '—'}\n\n## INVALIDATED\n${line('INVALIDATED') || '—'}\n\n## NOT-RUN\n${line('NOT-RUN') || '—'}\n\nHKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.\n\n## PASS\n${R.filter((r) => r.status === 'PASS').map((r) => r.id).join(', ') || '—'}\n\n## Dọn dẹp\n${cleanup.map((x) => `- ${x.id}: còn ${x.left} · ${JSON.stringify(x.log || []).slice(0, 180)}`).join('\n') || '—'}\n- Còn sót RUN_ID này: ${FP.sotSauDon === undefined ? '(chưa quét cuối)' : FP.sotSauDon}\n\n## Bài học UI / TC đề xuất\n${lessons.map((l, i) => `| L${i + 1} | ${l} | chưa ghi CASE-LIST (lượt này chỉ được sửa runner) |`).join('\n') || '| — | — | — |'}\n\n## Câu hỏi\n${questions.map((q, i) => `### Q${i + 1} — ${q}`).join('\n') || '—'}\n`;
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
}
const inlineErr = (p) => p.evaluate(() => [...document.querySelectorAll('.ant-modal-container [class*="error"]')].filter((x) => x.getClientRects().length).map((x) => x.innerText.trim()).filter(Boolean).join(' | ')).catch(() => '');
async function dismiss(p) {
  // UI 2026-12: tạo/sửa phiên = trang /new|/edit (shell), không còn modal chồng list.
  // Escape/Đóng trên shell dễ để lại trạng thái nửa vời → luôn về list khi đang ở form trang.
  if (/\/admin\/meetings\/(?:new|[^/]+(?:\/edit)?)/.test(p.url()) && !/\/admin\/meetings\/?$/.test(new URL(p.url()).pathname)) {
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(800);
    return;
  }
  for (let i = 0; i < 4; i++) {
    const n = await p.locator('.ant-modal-container:visible').count().catch(() => 0);
    if (!n) return;
    const top = scope(p);
    const dong = top.locator('button').filter({ hasText: /^\s*(Đóng|Hủy)\s*$/ });
    if (await dong.count()) await dong.last().click().catch(() => null); else await p.keyboard.press('Escape').catch(() => null);
    await p.waitForTimeout(400);
  }
}
async function openForm(p) {
  await dismiss(p);
  await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(1500);
  const btn = p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first();
  await btn.waitFor({ timeout: 20000 });
  await btn.click();
  await p.locator(W.MODAL).first().waitFor({ timeout: 20000 });
  await p.waitForTimeout(1200);
}
async function opts(p) {
  const seen = [];
  for (let i = 0; i < 40; i++) {
    const t = await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts().catch(() => []);
    t.forEach((x) => { const s = squ(x); if (s && !seen.includes(s) && !/không có dữ liệu/i.test(s)) seen.push(s); });
    const more = await p.evaluate(() => {
      const d = [...document.querySelectorAll('.ant-select-dropdown')].filter((e) => e.getClientRects().length && !e.classList.contains('ant-select-dropdown-hidden')).pop();
      if (!d) return false;
      const h = d.querySelector('.rc-virtual-list-holder') || d.querySelector('.rc-virtual-list') || d;
      const b = h.scrollTop;
      h.scrollTop = b + Math.max(160, (h.clientHeight || 200) - 8);
      return h.scrollTop !== b;
    }).catch(() => false);
    if (!more) break;
    await p.waitForTimeout(120);
  }
  return seen;
}
async function openSel(p, idPrefix, text) {
  const inp = p.locator(`${W.MODAL} input[id^="${idPrefix}"]`).first();
  await inp.click({ force: true }).catch(() => null);
  await p.waitForTimeout(700);
  if (text) { await inp.fill('').catch(() => null); await inp.type(text, { delay: 20 }).catch(() => null); await p.waitForTimeout(900); }
  return opts(p);
}
async function clearSel(p, idPrefix) {
  const box = p.locator(`${W.MODAL} .ant-select`).filter({ has: p.locator(`input[id^="${idPrefix}"]`) }).first();
  await box.hover().catch(() => null);
  const c = box.locator('.ant-select-clear');
  if (await c.count() && await c.isVisible().catch(() => false)) { await c.click(); await p.waitForTimeout(300); return true; }
  return false;
}
const selText = (p, id) => p.locator(`${W.MODAL} input[id^="${id}"]`).first().evaluate((i) => ((i.closest('.ant-select') || i.parentElement).innerText || '').replace(/\s+/g, ' ').trim()).catch(() => '');
async function typePicker(p, index, val) {
  // ant-picker input thường readonly — gỡ readonly / gõ bàn phím, không fill() treo timeout
  const inp = scope(p).locator('.ant-picker input').nth(index);
  if (!(await inp.count())) return '';
  await inp.click({ force: true }).catch(() => null);
  await inp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
  await inp.fill(val || '', { force: true, timeout: 3000 }).catch(async () => {
    await p.keyboard.press('Control+A').catch(() => null);
    if (val) await p.keyboard.type(val, { delay: 15 }).catch(() => null);
  });
  await p.keyboard.press('Enter').catch(() => null);
  await p.waitForTimeout(200);
  if (await p.locator('.ant-picker-dropdown:visible').count()) await p.keyboard.press('Escape').catch(() => null);
  return inp.inputValue().catch(() => '');
}
async function pickerVals(p) { return scope(p).locator('.ant-picker input').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => e.value)).catch(() => []); }
async function idsNow() {
  const r = await admin.api('GET', '/odata/Meetings?$orderby=CreationTime desc&$top=20&$select=Id,Title,CreationTime');
  return ((r.json && r.json.value) || []).map((m) => ({ id: m.Id || m.id, title: m.Title || m.title || '' }));
}
async function wipeDelta(before) {
  const now = await idsNow();
  const known = new Set(before.map((m) => m.id));
  const neu = now.filter((m) => !known.has(m.id));
  const mine = neu.filter((m) => (m.title || '').includes(W.RUN_ID) || !squ(m.title).replace(/[\u00A0\u200B]/g, ''));
  for (const m of mine) await admin.api('POST', '/api/meeting-config/deletes', [m.id]);
  return mine;
}
async function made(pre) { return W.findLike(admin, pre); }
async function titleOf(id) {
  const rows = await made(T('HKG_' + id.replace('HKG_', '')));
  if (!rows.length) return '';
  const cfg = await admin.api('GET', '/api/meeting-config/' + rows[0].id);
  return (cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.title) || rows[0].title || '';
}
async function sweepId(id) {
  const pre = T(id);
  const log = [];
  let left = -1;
  try {
    const rows = await made(pre);
    for (const m of rows) {
      const st = String(m.status);
      if (st === '4' || st === 'ANNOUNCED' || /công bố/i.test(st)) {
        try {
          await W.openEdit(admin.page, m.title);
          const b = admin.page.locator(W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last();
          if (await b.count()) {
            await b.click();
            await admin.page.waitForTimeout(800);
            const box = admin.page.locator('.ant-modal-container:visible').last();
            const ta = box.locator('textarea, input[type=text]');
            if (await ta.count()) await ta.last().fill('QA-AUTOTEST dọn ' + id);
            const w = W.watch(admin.page);
            const ok = box.locator('button.ant-btn-primary').last();
            if (await ok.count()) await ok.click();
            log.push({ step: 'ui-cancel', toast: await w });
          }
        } catch (e) { log.push({ step: 'ui-cancel-err', e: String(e.message).slice(0, 100) }); }
      }
    }
    left = await W.sweepApi(admin, pre, log);
  } catch (e) { log.push({ step: 'sweep-err', e: String(e.message).slice(0, 120) }); left = -1; }
  cleanup.push({ id, left, log });
  const rec = R.find((r) => r.id === id && !r.cleanup);
  if (rec) rec.cleanup = left === 0 ? 'sạch (đọc lại 0)' : 'CLEANUP_FAILED';
  return left;
}
async function recover() {
  try { await admin.ctx.close(); } catch (_) {}
  admin = await W.session(browser, 'admin_A');
  pageErrors = [];
  admin.page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 140)));
  admin.page.setDefaultTimeout(20000);
  admin.page.setDefaultNavigationTimeout(60000);
}
async function clickAddNd(p) {
  await goNoiDungTab(p);
  await btnThemNoiDung(p).first().click();
  await p.waitForTimeout(900);
}
async function ndInfo(p) {
  return p.evaluate(() => {
    const m = [...document.querySelectorAll('.ant-modal.meeting-page-shell-container, .meeting-page-shell-container, .ant-modal-container, [role=dialog]')]
      .filter((x) => x.getClientRects().length).pop();
    if (!m) return { buttons: [], inputs: [], text: '', req: [] };
    const buttons = [...m.querySelectorAll('button')].filter((b) => b.offsetParent || b.getClientRects().length)
      .map((b) => (b.getAttribute('aria-label') || b.getAttribute('title') || b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const inputs = [...m.querySelectorAll('input,textarea')].filter((i) => i.offsetParent || i.getClientRects().length)
      .map((i) => `${i.id}|${i.placeholder || ''}|${i.value}`);
    const req = [...m.querySelectorAll('.ant-form-item-required')].filter((e) => e.offsetParent || e.getClientRects().length)
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim());
    return { buttons, inputs, req, text: m.innerText.replace(/\s+/g, ' ').slice(0, 900) };
  });
}
async function fillContentTitle(p, title) {
  // UI 2026-12: textarea id^=title, placeholder «Nhập "tiêu đề" của nội dung» (chữ thường) — không dùng *=Tiêu đề (CSS phân biệt hoa thường).
  const s = scope(p);
  let target = s.locator('textarea[id^="title"], input[id^="title"]').last();
  if (!(await target.count())) {
    target = s.getByPlaceholder(/tiêu đề|title/i).last();
  }
  if (!(await target.count())) {
    target = s.locator('textarea:visible, input:visible').filter({
      hasNot: p.locator('.ant-picker input, [type=search], [type=file], [readonly]'),
    }).last();
  }
  if (!(await target.count())) return false;
  await target.waitFor({ state: 'visible', timeout: 10000 });
  await target.click({ force: true }).catch(() => null);
  await target.fill('');
  await target.fill(title);
  return true;
}
async function setContentTimes(p, d, t0, t1) {
  const n = await scope(p).locator('.ant-picker input').count();
  if (n >= 4) {
    await typePicker(p, n - 4, d);
    await typePicker(p, n - 3, t0);
    await typePicker(p, n - 2, d);
    await typePicker(p, n - 1, t1);
  } else if (n >= 2) {
    await typePicker(p, n - 2, t0);
    await typePicker(p, n - 1, t1);
  }
  return pickerVals(p);
}
async function clickAct(p, name) {
  if (/bắt đầu phiên/i.test(name)) return false;
  const s = scope(p);
  const en = ({ Sửa: 'Edit', Xóa: 'Delete', 'Sao chép': 'Copy' })[name] || name;
  let b = s.locator(`button[aria-label="${name}"], button[aria-label="${en}"], button[title="${name}"], button[title="${en}"]`);
  if (!(await b.count())) b = p.getByRole('button', { name: new RegExp(`^\\s*(?:${name}|${en})\\s*$`) });
  if (!(await b.count())) b = s.locator('button').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) });
  if (!(await b.count())) return false;
  await b.first().click({ force: true });
  await p.waitForTimeout(600);
  return true;
}
async function confirmBox(p, how) {
  await p.waitForTimeout(500);
  const box = p.locator('.ant-popover:visible, .ant-popconfirm:visible, .ant-modal-confirm:visible').last();
  const text = squ(await box.innerText().catch(() => ''));
  const btn = how === 'huy'
    ? box.locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).last()
    : box.locator('button.ant-btn-primary').last();
  if (await btn.count()) await btn.click().catch(() => null);
  await p.waitForTimeout(600);
  return text;
}
const tomorrowD = () => W.fmtD(W.tomorrow(9));
async function withForm(id, fn) {
  const p = admin.page;
  await W.openAndFill(p, { title: T(id) });
  return fn(p);
}
async function saveMeasured(id, afterFill) {
  const p = admin.page;
  const pre = T(id);
  await W.openAndFill(p, { title: pre });
  if (afterFill) await afterFill(p);
  const toast = await W.clickSave(p, 'Lưu');
  const inl = await inlineErr(p);
  const rows = await made(pre);
  const ev = await shot(p, id, 'ket-qua');
  await dismiss(p);
  return { toast, inl, n: rows.length, rows, ev, p };
}
function blockedTool(ids, msg) { return ids.filter(want).map((id) => BL(id, msg, null, 'TOOL')); }

const GROUPS = [];
function group(name, ids, fn) { GROUPS.push({ name, ids, fn }); }

group('form-doc', ['HKG_TSP_164', 'HKG_TSP_02', 'HKG_TSP_03', 'HKG_TSP_04', 'HKG_TSP_05', 'HKG_TSP_07', 'HKG_TSP_156', 'HKG_TSP_159'], async () => {
  const out = []; const p = admin.page;
  await openForm(p);
  if (want('HKG_TSP_164')) {
    // ADO #8367 / L-43: form Thêm mới vừa mở — không gõ, không Lưu → KHÔNG được hiện lỗi bắt buộc Tiêu đề. Chạy trước TSP_02 (02 có gõ phím).
    const RE_ERR = /Tiêu đề không được để trống/i;
    await p.waitForTimeout(500);
    const titleInp = p.locator(`${W.MODAL} input[id^="title"]`).first();
    const formOpen = (await p.locator(W.MODAL).count()) > 0 && (await titleInp.count()) > 0 && await titleInp.isVisible().catch(() => false);
    const titleVal = formOpen ? await titleInp.inputValue().catch(() => '?') : '';
    const item = p.locator(`${W.MODAL} .ant-form-item`).filter({ has: p.locator('input[id^="title"]') }).first();
    const itemTx = (await item.count()) ? squ(await item.innerText().catch(() => '')) : '';
    const explain = (await item.count()) ? squ(await item.locator('.ant-form-item-explain-error, [class*="explain"], [class*="error"]').allInnerTexts().then((a) => a.join(' | ')).catch(() => '')) : '';
    const scopeTx = squ(await p.locator(W.MODAL).first().innerText().catch(() => ''));
    const bodyTx = squ(await p.evaluate(() => document.body.innerText).catch(() => ''));
    const shownUnderTitle = RE_ERR.test(itemTx) || RE_ERR.test(explain);
    const shownInForm = RE_ERR.test(scopeTx);
    const shownBody = RE_ERR.test(bodyTx);
    const ev = await shot(p, 'HKG_TSP_164', 'ket-qua');
    if (!formOpen) out.push(BL('HKG_TSP_164', 'không mở được form Thêm mới / không thấy ô Tiêu đề nên không chấm lỗi sớm', ev, 'TOOL'));
    else out.push(P('HKG_TSP_164', !shownUnderTitle && !shownInForm && !shownBody, `mở form Thêm mới, chờ 500ms, không gõ/không Lưu · ô Tiêu đề=${JSON.stringify(titleVal)} · lỗi «Tiêu đề không được để trống» dưới ô=${shownUnderTitle} · trong form=${shownInForm} · trên trang=${shownBody} · explain=${JSON.stringify(explain)} · form-item=${itemTx.slice(0, 80)}`, ev));
    await dismiss(p); await openForm(p);
  }
  if (want('HKG_TSP_02')) {
    await p.keyboard.type('abc', { delay: 30 });
    await p.waitForTimeout(300);
    const focus = await p.evaluate(() => { const e = document.activeElement; return { id: e && e.id, ph: e && e.placeholder, val: e && e.value, tag: e && e.tagName }; });
    const ev = await shot(p, 'HKG_TSP_02', 'ket-qua');
    out.push(P('HKG_TSP_02', !!(focus.val && String(focus.val).includes('abc')), `gõ abc không click → focus id=${focus.id} placeholder=${focus.ph} value=${JSON.stringify(focus.val)}`, ev));
    await dismiss(p); await openForm(p);
  }
  if (want('HKG_TSP_03')) {
    const req = await p.locator(`${W.MODAL} .ant-form-item-required`).evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => e.innerText.replace(/[\s*]+/g, ' ').trim()));
    const need = ['Loại phiên họp', 'Tiêu đề', 'Địa điểm', 'Ngày bắt đầu', 'Giờ bắt đầu', 'Ngày kết thúc', 'Giờ kết thúc', 'Chủ trì'];
    const missing = need.filter((n) => !req.some((l) => l.includes(n)));
    const extra = req.filter((l) => l && !need.some((n) => l.includes(n)) && !/^\s*$/.test(l));
    const tx = await scope(p).innerText();
    const dau = /Phiên họp/.test(tx) && /Tiêu đề/.test(tx) && /Địa điểm/.test(tx) && !/Phien hop/.test(tx);
    const ev = await shot(p, 'HKG_TSP_03', 'ket-qua');
    out.push(P('HKG_TSP_03', !missing.length && !extra.length && dau, `nhãn có * = ${JSON.stringify(req)} · thiếu=${JSON.stringify(missing)} · thừa=${JSON.stringify(extra)} · tiếng Việt có dấu=${dau}`, ev));
  }
  if (want('HKG_TSP_04')) {
    await scope(p).locator('input:visible').first().click().catch(() => null);
    const seq = [];
    for (let i = 0; i < 8; i++) { seq.push(await p.evaluate(() => { const e = document.activeElement; return (e && (e.id || e.placeholder || e.getAttribute('aria-label') || e.tagName) || '').slice(0, 40); })); await p.keyboard.press('Tab'); }
    const back = [];
    for (let i = 0; i < 3; i++) { await p.keyboard.press('Shift+Tab'); back.push(await p.evaluate(() => { const e = document.activeElement; return (e && (e.id || e.placeholder || '') || '').slice(0, 40); })); }
    const distinct = new Set(seq.filter(Boolean)).size;
    const ev = await shot(p, 'HKG_TSP_04', 'ket-qua');
    out.push(P('HKG_TSP_04', distinct >= 4 && back.some(Boolean), `Tab: ${JSON.stringify(seq)} · Shift+Tab: ${JSON.stringify(back)}`, ev));
  }
  if (want('HKG_TSP_05')) {
    const headers = p.locator(`${W.MODAL} .ant-collapse-header`);
    const n = await headers.count();
    let note = `số header gập=${n}`;
    let ok = false;
    if (n) {
      const name = squ(await headers.first().innerText());
      await headers.first().click(); await p.waitForTimeout(400);
      const closed = await p.locator(`${W.MODAL} .ant-collapse-item`).first().evaluate((e) => !e.classList.contains('ant-collapse-item-active')).catch(() => false);
      await headers.first().click(); await p.waitForTimeout(400);
      const open = await p.locator(`${W.MODAL} .ant-collapse-item`).first().evaluate((e) => e.classList.contains('ant-collapse-item-active')).catch(() => false);
      ok = closed && open; note += ` · «${name}» gập=${closed} mở lại=${open}`;
    } else note += ' · không có .ant-collapse-header trong modal';
    const ev = await shot(p, 'HKG_TSP_05', 'ket-qua');
    out.push(P('HKG_TSP_05', ok, note, ev));
    if (!n) lessons.push('Form Thêm phiên không có vùng ant-collapse để gập Thông tin / Thành phần / Email — TSP_05');
  }
  if (want('HKG_TSP_07')) {
    await p.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await p.waitForTimeout(400);
    const foot = await scope(p).locator('button').filter({ hasText: /^\s*(Lưu|Gửi Duyệt|Công bố|Đóng)\s*$/ }).evaluateAll((bs) => bs.map((b) => ({ t: b.innerText.trim(), y: b.getBoundingClientRect().bottom, h: b.getBoundingClientRect().height })));
    const vh = 900;
    const ev = await shot(p, 'HKG_TSP_07', 'zoom-200');
    await p.evaluate(() => { document.documentElement.style.zoom = '1'; });
    out.push(P('HKG_TSP_07', foot.length >= 4 && foot.every((b) => b.h > 8), `zoom 200% footer=${JSON.stringify(foot)} (viewport cao ${vh})`, ev));
  }
  if (want('HKG_TSP_156')) {
    await openForm(p);
    const before = await idsNow();
    const open = async () => (await p.locator(W.MODAL).count()) > 0;
    await p.mouse.click(8, 8);
    await p.waitForTimeout(400);
    const still = await open();
    const y0 = await p.evaluate(() => window.scrollY || document.scrollingElement.scrollTop || 0);
    await p.mouse.wheel(0, 600);
    await p.waitForTimeout(300);
    const y1 = await p.evaluate(() => window.scrollY || document.scrollingElement.scrollTop || 0);
    const ev = await shot(p, 'HKG_TSP_156', 'ket-qua');
    const delta = await wipeDelta(before);
    out.push(P('HKG_TSP_156', still && y0 === y1 && !delta.length, `click góc màn: modal còn=${still} · scrollY ${y0}→${y1} · phiên mới=${delta.length}`, ev));
  }
  if (want('HKG_TSP_159')) {
    if (!(await p.locator(W.MODAL).count())) await openForm(p);
    const orphan = await p.evaluate(() => {
      const m = [...document.querySelectorAll('.ant-modal-container')].filter((x) => x.getClientRects().length).pop();
      const inputs = [...m.querySelectorAll('input,textarea')].filter((i) => i.offsetParent && i.type !== 'hidden');
      return inputs.filter((i) => { const id = i.id; const lab = id && m.querySelector(`label[for="${CSS.escape(id)}"]`); const item = i.closest('.ant-form-item'); const has = item && item.querySelector('.ant-form-item-label'); return !(lab || has); }).map((i) => i.id || i.placeholder || i.type);
    });
    const ev = await shot(p, 'HKG_TSP_159', 'ket-qua');
    questions.push('Q-HKG-70 chuẩn accessibility — Lighthouse không chạy trong lượt này');
    out.push(RC('HKG_TSP_159', `Q-HKG-70: Lighthouse không chạy. Ô không gắn nhãn form-item/label[for]=${JSON.stringify(orphan)}`, ev));
  }
  await dismiss(p);
  return out;
});

group('loai-phong', ['HKG_TSP_18', 'HKG_TSP_21', 'HKG_TSP_22', 'HKG_TSP_44', 'HKG_TSP_48', 'HKG_TSP_52'], async () => {
  const out = []; const p = admin.page;
  async function gridActive(url) {
    await p.goto(W.BASE + url, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1500);
    const names = [];
    for (let page = 0; page < 6; page++) {
      const rows = await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts();
      rows.forEach((r) => { const lines = r.split('\n').map((s) => s.trim()).filter(Boolean); if (lines.includes('Hoạt động') && !lines.includes('Không hoạt động')) names.push(lines[0]); });
      const next = p.locator('.ant-pagination-next:not(.ant-pagination-disabled) button, .ant-pagination-next:not(.ant-pagination-disabled)');
      if (!(await next.count())) break;
      await next.first().click().catch(() => null); await p.waitForTimeout(800);
    }
    return names;
  }
  if (want('HKG_TSP_18') || want('HKG_TSP_21') || want('HKG_TSP_22')) {
    const active = await gridActive('/admin/meetings/types');
    await openForm(p);
    const all = await openSel(p, 'typeId', '');
    await p.keyboard.press('Escape').catch(() => null);
    if (want('HKG_TSP_18')) {
      const coll = new Intl.Collator('vi');
      const sorted = [...all].sort((a, b) => coll.compare(a, b));
      const setOk = active.length && all.length && active.every((n) => all.some((o) => o.includes(n))) && all.every((o) => active.some((n) => o.includes(n)));
      const ev = await shot(p, 'HKG_TSP_18', 'ket-qua');
      out.push(P('HKG_TSP_18', setOk && all.join('|') === sorted.join('|'), `lưới Hoạt động (${active.length})=${JSON.stringify(active.slice(0, 12))} · ô Loại (${all.length}) xếp chữ cái=${all.join('|') === sorted.join('|')}`, ev));
    }
    if (want('HKG_TSP_21')) {
      const z = await openSel(p, 'typeId', 'xyz123');
      const empty = !z.length || z.every((x) => /không có dữ liệu/i.test(x));
      const ev = await shot(p, 'HKG_TSP_21', 'ket-qua');
      await p.keyboard.press('Escape').catch(() => null);
      out.push(P('HKG_TSP_21', empty && !pageErrors.length, `gõ xyz123 → ${JSON.stringify(z)} · lỗi trang=${pageErrors.length}`, ev));
    }
    if (want('HKG_TSP_22')) {
      const a = await openSel(p, 'typeId', 'thuong ky'); await p.keyboard.press('Escape').catch(() => null);
      const b = await openSel(p, 'typeId', 'THƯỜNG KỲ');
      const ev = await shot(p, 'HKG_TSP_22', 'ket-qua');
      await p.keyboard.press('Escape').catch(() => null);
      questions.push('Q-HKG-76 lọc Loại không dấu / HOA');
      out.push(RC('HKG_TSP_22', `Q-HKG-76: gõ «thuong ky» → ${JSON.stringify(a.slice(0, 8))} · gõ «THƯỜNG KỲ» → ${JSON.stringify(b.slice(0, 8))}`, ev));
    }
    await dismiss(p);
  }
  if (want('HKG_TSP_44') || want('HKG_TSP_48') || want('HKG_TSP_52')) {
    const rooms = await gridActive('/admin/meetings/rooms');
    await openForm(p);
    const all = await openSel(p, 'locationId', '');
    const panel = squ(await p.locator('.ant-select-dropdown:visible').innerText().catch(() => ''));
    if (want('HKG_TSP_52')) {
      const ev = await shot(p, 'HKG_TSP_52', 'ket-qua');
      const has = /timeline|lịch phòng|khung giờ|trống/i.test(panel);
      questions.push('Q timeline phòng họp có trên ô Địa điểm hay không');
      out.push(RC('HKG_TSP_52', `dropdown Địa điểm có chữ timeline/lịch=${has} · đoạn: ${panel.slice(0, 180)}`, ev));
    }
    await p.keyboard.press('Escape').catch(() => null);
    if (want('HKG_TSP_44')) {
      const coll = new Intl.Collator('vi');
      const sorted = [...all].sort((a, b) => coll.compare(a, b));
      const setOk = rooms.length && all.length && rooms.every((n) => all.some((o) => o.includes(n)));
      const ev = await shot(p, 'HKG_TSP_44', 'ket-qua');
      out.push(P('HKG_TSP_44', setOk && all.join('|') === sorted.join('|'), `phòng Hoạt động trên lưới=${rooms.length} · ô Địa điểm=${all.length} · chữ cái=${all.join('|') === sorted.join('|')}`, ev));
    }
    if (want('HKG_TSP_48')) {
      const z = await openSel(p, 'locationId', 'xyz123');
      const ev = await shot(p, 'HKG_TSP_48', 'ket-qua');
      await p.keyboard.press('Escape').catch(() => null);
      out.push(P('HKG_TSP_48', !z.length || z.every((x) => /không có dữ liệu/i.test(x)), `gõ xyz123 địa điểm → ${JSON.stringify(z)}`, ev));
    }
    await dismiss(p);
  }
  return out;
});

group('ngay-gio', ['HKG_TSP_54', 'HKG_TSP_55', 'HKG_TSP_56', 'HKG_TSP_57', 'HKG_TSP_61', 'HKG_TSP_62', 'HKG_TSP_67', 'HKG_TSP_68', 'HKG_TSP_76'], async () => {
  const out = []; const p = admin.page; await openForm(p);
  if (want('HKG_TSP_54')) {
    for (let i = 0; i < 4; i++) await typePicker(p, i, '');
    const vals = await pickerVals(p);
    const ph = await scope(p).locator('.ant-picker input').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => e.placeholder));
    const ev = await shot(p, 'HKG_TSP_54', 'ket-qua');
    out.push(P('HKG_TSP_54', vals.every((v) => !v) && ph.some(Boolean), `sau xóa: giá trị=${JSON.stringify(vals)} · placeholder=${JSON.stringify(ph)}`, ev));
    await openForm(p);
  }
  if (want('HKG_TSP_55') || want('HKG_TSP_56') || want('HKG_TSP_57')) {
    await scope(p).locator('.ant-picker input').nth(0).click();
    await p.waitForTimeout(400);
    const cell = p.locator('.ant-picker-dropdown:visible .ant-picker-cell-in-view:not(.ant-picker-cell-disabled)').nth(8);
    const title = await cell.getAttribute('title').catch(() => '');
    await cell.click().catch(() => null);
    await p.waitForTimeout(400);
    const closed = (await p.locator('.ant-picker-dropdown:visible').count()) === 0;
    const val = await scope(p).locator('.ant-picker input').nth(0).inputValue().catch(() => '');
    let expect = '';
    if (title && /^\d{4}-\d{2}-\d{2}$/.test(title)) { const [y, m, d] = title.split('-'); expect = `${d}-${m}-${y}`; }
    if (want('HKG_TSP_55')) { const ev = await shot(p, 'HKG_TSP_55', 'ket-qua'); out.push(P('HKG_TSP_55', closed && !!expect && val === expect, `chọn lịch title=${title} → ô=${val} · lịch đóng=${closed}`, ev)); }
    if (want('HKG_TSP_56')) {
      await scope(p).locator('.ant-picker input').nth(0).click();
      await p.waitForTimeout(400);
      const sel = await p.locator('.ant-picker-dropdown:visible .ant-picker-cell-selected').first().getAttribute('title').catch(() => '');
      const ev = await shot(p, 'HKG_TSP_56', 'ket-qua');
      out.push(P('HKG_TSP_56', !!sel && sel === title, `mở lại lịch, ô đang ${val}, ngày selected=${sel}, ngày đã chọn=${title}`, ev));
    }
    if (want('HKG_TSP_57')) {
      if (!(await p.locator('.ant-picker-dropdown:visible').count())) await scope(p).locator('.ant-picker input').nth(0).click();
      const head0 = squ(await p.locator('.ant-picker-dropdown:visible .ant-picker-header').innerText().catch(() => ''));
      await p.locator('.ant-picker-dropdown:visible .ant-picker-header-next-btn').click().catch(() => null);
      await p.waitForTimeout(300);
      const head1 = squ(await p.locator('.ant-picker-dropdown:visible .ant-picker-header').innerText().catch(() => ''));
      await p.locator('.ant-picker-dropdown:visible .ant-picker-year-btn').click().catch(() => null);
      await p.waitForTimeout(300);
      const year = (await p.locator('.ant-picker-dropdown:visible .ant-picker-cell').count()) > 0;
      const ev = await shot(p, 'HKG_TSP_57', 'ket-qua');
      out.push(P('HKG_TSP_57', head0 !== head1 && year, `header «${head0}» → «${head1}» · bảng năm/tháng hiện=${year}`, ev));
      await p.keyboard.press('Escape').catch(() => null);
    }
  }
  async function typeDateCase(id, raw, accept) {
    if (!want(id)) return;
    const got = await typePicker(p, 0, raw);
    const err = await inlineErr(p);
    const toast = (await W.toasts(p)).join(' | ');
    const ev = await shot(p, id, 'ket-qua');
    const received = got === raw;
    out.push(P(id, accept ? received : (!received || !!err || !!toast), `gõ «${raw}» → ô=${JSON.stringify(got)} · inline=${JSON.stringify(err)} · toast=${JSON.stringify(toast)}`, ev));
  }
  await typeDateCase('HKG_TSP_61', '29-02-2028', true);
  await typeDateCase('HKG_TSP_62', '29-02-2027', false);
  if (want('HKG_TSP_67')) {
    await scope(p).locator('.ant-picker input').nth(1).click();
    await p.waitForTimeout(400);
    const cells = await p.locator('.ant-picker-dropdown:visible .ant-picker-time-panel-cell').count();
    const now = await p.locator('.ant-picker-dropdown:visible').getByText('Bây giờ').count();
    const ev = await shot(p, 'HKG_TSP_67', 'ket-qua');
    out.push(P('HKG_TSP_67', cells >= 24 && now > 0, `ô giờ: số ô panel=${cells} · nút Bây giờ=${now}`, ev));
    await p.keyboard.press('Escape').catch(() => null);
  }
  if (want('HKG_TSP_68')) {
    const before = await scope(p).locator('.ant-picker input').nth(1).inputValue().catch(() => '');
    const got = await typePicker(p, 1, '24:60');
    const ev = await shot(p, 'HKG_TSP_68', 'ket-qua');
    out.push(P('HKG_TSP_68', got !== '24:60', `gõ 24:60 → ô=${JSON.stringify(got)} (trước ${JSON.stringify(before)})`, ev));
  }
  if (want('HKG_TSP_76')) {
    const d0 = await pickerVals(p);
    const plus = new Date(); plus.setDate(plus.getDate() + 3);
    await typePicker(p, 0, W.fmtD(plus));
    const d1 = await pickerVals(p);
    const ev = await shot(p, 'HKG_TSP_76', 'ket-qua');
    questions.push('Q đổi Ngày bắt đầu có kéo Ngày kết thúc theo không');
    out.push(RC('HKG_TSP_76', `trước=${JSON.stringify(d0)} · sau khi đổi ngày bắt đầu +3=${JSON.stringify(d1)}`, ev));
  }
  await dismiss(p);
  return out;
});

group('thanh-phan', ['HKG_TSP_79', 'HKG_TSP_80', 'HKG_TSP_83', 'HKG_TSP_85', 'HKG_TSP_89', 'HKG_TSP_92', 'HKG_TSP_94', 'HKG_TSP_95', 'HKG_TSP_98', 'HKG_TSP_100', 'HKG_TSP_102', 'HKG_TSP_103', 'HKG_TSP_104', 'HKG_TSP_108', 'HKG_TSP_109'], async () => {
  const out = []; const p = admin.page; await openForm(p);
  const personish = (s) => !/nhóm người|đơn vị|phòng ban|phòng họp/i.test(s);
  if (want('HKG_TSP_79') || want('HKG_TSP_80') || want('HKG_TSP_83')) {
    const list = await openSel(p, 'id-meeting-chair', '');
    if (want('HKG_TSP_79')) { const ev = await shot(p, 'HKG_TSP_79', 'ket-qua'); const bad = list.filter((x) => !personish(x)); out.push(P('HKG_TSP_79', list.length > 0 && !bad.length, `Chủ trì ${list.length} mục, mục không giống cá nhân=${JSON.stringify(bad.slice(0, 5))}`, ev)); }
    if (want('HKG_TSP_80')) {
      const coll = new Intl.Collator('vi'); const names = list.map((x) => x.split(' Email')[0]); const sorted = [...names].sort((a, b) => coll.compare(a, b));
      const ev = await shot(p, 'HKG_TSP_80', 'ket-qua');
      out.push(P('HKG_TSP_80', names.length > 2 && names.join('|') === sorted.join('|'), `thứ tự Chủ trì chữ cái=${names.join('|') === sorted.join('|')} · ${names.length} mục · mẫu ${JSON.stringify(names.slice(0, 6))}`, ev));
    }
    await p.keyboard.press('Escape').catch(() => null);
    await W.pick(p, 'id-meeting-chair', W.FIX.chuTri);
    const av = await scope(p).locator('.ant-select').filter({ has: p.locator('input[id^="id-meeting-chair"]') }).locator('.ant-avatar, img').evaluateAll((els) => els.map((e) => e.tagName === 'IMG' ? 'img' : (e.innerText || '').trim())).catch(() => []);
    if (want('HKG_TSP_83')) { const ev = await shot(p, 'HKG_TSP_83', 'ket-qua'); const ok = av.some((x) => x === 'img' || /^[\p{L}]{1,3}$/u.test(x)); out.push(P('HKG_TSP_83', ok, `avatar Chủ trì sau khi chọn=${JSON.stringify(av)}`, ev)); }
  }
  if (want('HKG_TSP_85')) { const t = await selText(p, 'id-meeting-secretary'); const ev = await shot(p, 'HKG_TSP_85', 'ket-qua'); out.push(P('HKG_TSP_85', /Chọn Thư ký/.test(t) || t.length < 40 && !/QA-AUTOTEST/.test(t), `ô Thư ký mặc định=${JSON.stringify(t)}`, ev)); }
  if (want('HKG_TSP_102')) {
    await scope(p).locator('button').filter({ hasText: /Chi tiết thành phần tham dự/ }).first().click().catch(() => null);
    await p.waitForTimeout(800);
    const tx = squ(await p.locator('.ant-modal-container:visible, .ant-drawer:visible').last().innerText().catch(() => ''));
    const ev = await shot(p, 'HKG_TSP_102', 'ket-qua');
    const empty = /không có dữ liệu|chưa có|trống/i.test(tx) || !/QA-AUTOTEST/.test(tx);
    out.push(P('HKG_TSP_102', empty, `chi tiết khi chưa chọn (trừ mặc định): ${tx.slice(0, 240)}`, ev));
    const top = p.locator('.ant-modal-container:visible, .ant-drawer:visible').last();
    if ((await p.locator('.ant-modal-container:visible').count()) > 1 || await p.locator('.ant-drawer:visible').count()) await top.locator('button').filter({ hasText: /^\s*Đóng\s*$/ }).last().click().catch(() => null);
  }
  if (want('HKG_TSP_89') || want('HKG_TSP_92') || want('HKG_TSP_94') || want('HKG_TSP_95') || want('HKG_TSP_104') || want('HKG_TSP_103')) {
    if (!/QA-AUTOTEST Chủ trì/.test(await selText(p, 'id-meeting-chair'))) await W.pick(p, 'id-meeting-chair', W.FIX.chuTri);
    await W.pick(p, 'id-meeting-secretary', W.FIX.thuKy);
    const list = await openSel(p, 'id-meeting-participant', '');
    const groups = await p.locator('.ant-select-dropdown:visible .ant-select-item-group').allInnerTexts().catch(() => []);
    if (want('HKG_TSP_89')) {
      const ev = await shot(p, 'HKG_TSP_89', 'ket-qua');
      const leak = list.some((x) => /QA-AUTOTEST Chủ trì|QA-AUTOTEST Thư ký/.test(x));
      const hasUnit = groups.some((g) => /nhóm|đơn vị/i.test(g)) || list.some((x) => /nhóm|đơn vị|Phòng Công nghệ/i.test(x));
      out.push(P('HKG_TSP_89', list.length > 0 && !leak && hasUnit, `Người tham gia ${list.length} mục · nhóm header=${JSON.stringify(groups)} · còn Chủ trì/Thư ký=${leak}`, ev));
    }
    if (want('HKG_TSP_92')) {
      const f = await openSel(p, 'id-meeting-participant', 'QA-AUTOTEST');
      const ev = await shot(p, 'HKG_TSP_92', 'ket-qua');
      out.push(P('HKG_TSP_92', f.length > 0 && f.every((x) => /QA-AUTOTEST/i.test(x)), `gõ QA-AUTOTEST → ${f.length} mục, mẫu ${JSON.stringify(f.slice(0, 4).map((x) => x.split(' Email')[0]))}`, ev));
    }
    await p.keyboard.press('Escape').catch(() => null);
    if (want('HKG_TSP_95')) {
      await W.pick(p, 'id-meeting-participant', W.FIX.thanhVien);
      await W.pick(p, 'id-meeting-participant', W.FIX.thanhVien);
      const tags = await selText(p, 'id-meeting-participant');
      const n = (tags.match(/QA-AUTOTEST Thành viên/g) || []).length;
      const ev = await shot(p, 'HKG_TSP_95', 'ket-qua');
      out.push(P('HKG_TSP_95', n === 1, `chọn 2 lần cùng người → số lần hiện «QA-AUTOTEST Thành viên»=${n} · ô=${tags.slice(0, 180)}`, ev));
    }
    if (want('HKG_TSP_94')) {
      await W.pick(p, 'id-meeting-participant', 'QA-AUTOTEST Người duyệt TL');
      const box = scope(p).locator('.ant-select').filter({ has: p.locator('input[id^="id-meeting-participant"]') });
      const before = await box.locator('.ant-select-selection-item').count();
      await box.locator('.ant-select-selection-item').filter({ hasText: 'Người duyệt TL' }).locator('.ant-select-selection-item-remove').click().catch(() => null);
      await p.waitForTimeout(400);
      const after = await selText(p, 'id-meeting-participant');
      const ev = await shot(p, 'HKG_TSP_94', 'ket-qua');
      out.push(P('HKG_TSP_94', before >= 2 && /Thành viên/.test(after) && !/Người duyệt TL/.test(after), `trước ${before} thẻ · sau bỏ 1: ${after.slice(0, 180)}`, ev));
    }
    if (want('HKG_TSP_103')) {
      await scope(p).locator('button').filter({ hasText: /Chi tiết thành phần tham dự/ }).first().click().catch(() => null);
      await p.waitForTimeout(800);
      const tx = squ(await p.locator('.ant-drawer:visible, .ant-modal-container:visible').last().innerText().catch(() => ''));
      const inputs = await p.locator('.ant-drawer:visible input:visible, .ant-modal-container:visible').last().locator('input:visible').count().catch(() => 0);
      const ev = await shot(p, 'HKG_TSP_103', 'ket-qua');
      out.push(P('HKG_TSP_103', /Chủ trì/.test(tx) && /Thành viên/.test(tx), `chi tiết: ${tx.slice(0, 300)} · ô nhập hiện=${inputs}`, ev));
      lessons.push('Nút «Chi tiết thành phần tham dự» trên form phiên — đọc danh sách đã chọn');
      await p.locator('.ant-drawer:visible button, .ant-modal-container:visible button').filter({ hasText: /^\s*Đóng\s*$/ }).last().click().catch(() => null);
    }
    if (want('HKG_TSP_104')) {
      const pool = list.filter((x) => !/QA-AUTOTEST Chủ trì|QA-AUTOTEST Thư ký/.test(x)).slice(0, 15);
      if (pool.length < 15) { const ev = await shot(p, 'HKG_TSP_104', 'ket-qua'); out.push(BL('HKG_TSP_104', `dropdown Người tham gia chỉ thấy ${pool.length} mục khác Chủ trì/Thư ký, không đủ 15 người để chọn`, ev, 'DATA')); }
      else {
        for (const name of pool) await W.pick(p, 'id-meeting-participant', name.split(' Email')[0].slice(0, 40));
        const box = scope(p).locator('.ant-select').filter({ has: p.locator('input[id^="id-meeting-participant"]') });
        const n = await box.locator('.ant-select-selection-item').count();
        const h = await box.evaluate((e) => e.getBoundingClientRect().height).catch(() => 0);
        const ev = await shot(p, 'HKG_TSP_104', 'ket-qua');
        out.push(P('HKG_TSP_104', n >= 15 && h > 36, `đã chọn ${n} thẻ · cao ô=${Math.round(h)}px`, ev));
      }
    }
  }
  if (want('HKG_TSP_98')) {
    const all = await openSel(p, 'id-meeting-guest', '');
    const sample = (all[0] || '').split(' Email')[0];
    const f = sample ? await openSel(p, 'id-meeting-guest', sample.slice(0, 8)) : [];
    const ev = await shot(p, 'HKG_TSP_98', 'ket-qua');
    await p.keyboard.press('Escape').catch(() => null);
    if (!all.length) out.push(BL('HKG_TSP_98', 'ô Khách mời không có mục nào để gõ tìm', ev, 'DATA'));
    else out.push(P('HKG_TSP_98', f.length > 0 && f.every((x) => x.toLowerCase().includes(sample.slice(0, 8).toLowerCase())), `gõ «${sample.slice(0, 8)}» → ${f.length} mục`, ev));
  }
  if (want('HKG_TSP_100')) {
    const list = await openSel(p, 'id-meeting-supporter', '');
    const ev = await shot(p, 'HKG_TSP_100', 'ket-qua');
    const bad = list.filter((x) => !personish(x));
    await p.keyboard.press('Escape').catch(() => null);
    out.push(P('HKG_TSP_100', list.length > 0 && !bad.length, `Người hỗ trợ ${list.length} mục · không giống cá nhân=${JSON.stringify(bad.slice(0, 4))}`, ev));
  }
  if (want('HKG_TSP_108') || want('HKG_TSP_109')) {
    const sw = scope(p).locator('.ant-switch').first();
    const a0 = await sw.getAttribute('aria-checked');
    await sw.click(); await sw.click();
    const a1 = await sw.getAttribute('aria-checked');
    if (want('HKG_TSP_108')) { const ev = await shot(p, 'HKG_TSP_108', 'ket-qua'); out.push(P('HKG_TSP_108', a0 === a1, `bấm công tắc 2 lần: ${a0} → ${a1}`, ev)); }
    if (want('HKG_TSP_109')) {
      await sw.focus();
      await p.keyboard.press('Space');
      const a2 = await sw.getAttribute('aria-checked');
      const ev = await shot(p, 'HKG_TSP_109', 'ket-qua');
      out.push(P('HKG_TSP_109', a2 !== a1, `Space khi focus: ${a1} → ${a2}`, ev));
    }
  }
  await dismiss(p);
  return out;
});

group('noi-dung-form', ['HKG_TSP_113', 'HKG_TSP_122', 'HKG_TSP_124', 'HKG_TSP_125', 'HKG_TSP_130', 'HKG_TSP_131'], async () => {
  const out = []; const p = admin.page; await openForm(p);
  await W.pick(p, 'id-meeting-chair', W.FIX.chuTri);
  await W.pick(p, 'id-meeting-participant', W.FIX.thanhVien);
  await clickAddNd(p);
  const info = await ndInfo(p);
  FP.ndProbe = { buttons: info.buttons, inputs: info.inputs.slice(0, 12) };
  console.log('ND probe', JSON.stringify(FP.ndProbe).slice(0, 500));
  if (want('HKG_TSP_113')) {
    const ev = await shot(p, 'HKG_TSP_113', 'ket-qua');
    const hasTitle = info.req.some((x) => /Tiêu đề/.test(x)) || info.inputs.some((x) => /tiêu đề/i.test(x)) || /Tiêu đề/.test(info.text);
    const hasTime = (info.inputs.filter((x) => /\|/.test(x)).length >= 4) || /Giờ bắt đầu/.test(info.text);
    const hasDur = /phút|giờ/.test(info.text);
    // UI 2026-12: aria icon = Copy/Edit/Delete (EN); bản cũ = Sao chép/Sửa/Xóa
    const hasBtns = [['Sao chép', 'Copy'], ['Sửa', 'Edit'], ['Xóa', 'Delete']].every((names) => names.some((n) => info.buttons.some((b) => b.includes(n)) || info.text.includes(n)));
    const struct = hasTitle && hasTime && hasDur && hasBtns;
    questions.push('Q-HKG-102 giờ mặc định của nội dung');
    out.push(struct ? P('HKG_TSP_113', true, `khối có tiêu đề=${hasTitle} · giờ=${hasTime} · thời lượng=${hasDur} · nút=${hasBtns} · nhãn*=${JSON.stringify(info.req)} · giờ mặc định chưa chấm (Q-HKG-102). Nút=${JSON.stringify(info.buttons.slice(0, 12))}`, ev) : P('HKG_TSP_113', false, `thiếu cấu trúc khối: tiêu đề=${hasTitle} giờ=${hasTime} thời lượng=${hasDur} nút=${hasBtns} · text=${info.text.slice(0, 240)} · inputs=${JSON.stringify(info.inputs.slice(0, 8))}`, ev));
  }
  if (want('HKG_TSP_122')) {
    const d = tomorrowD();
    await setContentTimes(p, d, '09:00', '10:30');
    const tx = squ(await scope(p).innerText());
    const ev = await shot(p, 'HKG_TSP_122', 'ket-qua');
    out.push(P('HKG_TSP_122', /1 giờ 30 phút/.test(tx), `sau 09:00–10:30, chữ thời lượng trong form: ${((tx.match(/\d+ giờ[^.]{0,20}|(\d+ phút)/) || [])[0]) || tx.slice(tx.indexOf('phút') - 20, tx.indexOf('phút') + 10)}`, ev));
  }
  if (want('HKG_TSP_124')) {
    const clicked = await clickAct(p, 'Sửa');
    await p.waitForTimeout(800);
    const tx = squ(await p.locator('.ant-modal-container:visible, .ant-drawer:visible').last().innerText().catch(() => ''));
    const ev = await shot(p, 'HKG_TSP_124', 'ket-qua');
    out.push(P('HKG_TSP_124', clicked && /Tiêu đề|Nội dung/.test(tx), `bấm Sửa=${clicked} · mặt hiện: ${tx.slice(0, 220)}`, ev));
    if ((await p.locator('.ant-modal-container:visible').count()) > 1) await p.locator('.ant-modal-container:visible').last().locator('button').filter({ hasText: /^\s*(Đóng|Hủy)\s*$/ }).last().click().catch(() => null);
  }
  if (want('HKG_TSP_125')) {
    await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).first().click().catch(() => null);
    await btnThemNoiDung(scope(p)).first().click().catch(() => null);
    await p.waitForTimeout(700);
    const before = (squ(await scope(p).innerText()).match(/Thêm nội dung/g) || []).length;
    await clickAct(p, 'Xóa');
    const pop = await confirmBox(p, 'huy');
    const mid = squ(await scope(p).innerText());
    await clickAct(p, 'Xóa');
    await confirmBox(p, 'xoa');
    const after = squ(await scope(p).innerText());
    const ev = await shot(p, 'HKG_TSP_125', 'ket-qua');
    out.push(P('HKG_TSP_125', /xóa|chắc/i.test(pop) && after.length < mid.length, `popup=${pop.slice(0, 160)} · độ dài chữ form ${mid.length}→${after.length}`, ev));
  }
  if (want('HKG_TSP_130')) {
    let opened = false;
    for (const n of ['Thêm hành động', '...', '…']) { if (await clickAct(p, n)) { opened = true; break; } }
    if (!opened) {
      const icons = scope(p).locator('button').filter({ hasText: /^$/ });
      if (await icons.count()) { await icons.last().click().catch(() => null); opened = true; }
    }
    await p.waitForTimeout(500);
    const items = await p.locator('.ant-dropdown-menu-item:visible, .ant-dropdown-menu-title-content').allInnerTexts().catch(() => []);
    const ev = await shot(p, 'HKG_TSP_130', 'ket-qua');
    const names = items.map(squ).filter(Boolean);
    let err = 0;
    for (const name of names) {
      if (/bắt đầu phiên/i.test(name)) { lessons.push('Menu nội dung có mục liên quan Bắt đầu — runner không bấm'); continue; }
      await p.locator('.ant-dropdown-menu-item:visible').filter({ hasText: name }).first().click().catch(() => null);
      await p.waitForTimeout(400);
      if (pageErrors.length) err++;
      await p.keyboard.press('Escape').catch(() => null);
      if (!(await p.locator('.ant-dropdown:visible').count())) await clickAct(p, 'Thêm hành động');
    }
    out.push(P('HKG_TSP_130', opened && !err, `menu mở=${opened} · mục=${JSON.stringify(names)} · lỗi trang=${err}`, ev));
    lessons.push('Menu … của khối nội dung: ' + (names.join(', ') || '(không đọc được mục)'));
  }
  if (want('HKG_TSP_131')) {
    await clickAct(p, 'Sửa');
    await p.waitForTimeout(700);
    const tx = squ(await p.locator('.ant-modal-container:visible, .ant-drawer:visible').last().innerText().catch(() => ''));
    const sw = await p.locator('.ant-modal-container:visible .ant-switch, .ant-drawer:visible .ant-switch').count();
    const ev = await shot(p, 'HKG_TSP_131', 'ket-qua');
    questions.push('Q-HKG-102 đồng bộ thành phần tham gia vào nội dung');
    out.push(RC('HKG_TSP_131', `Q-HKG-102: công tắc trong Sửa nội dung=${sw} · có chữ đồng bộ=${/đồng bộ/i.test(tx)} · đoạn=${tx.slice(0, 200)}`, ev));
  }
  await dismiss(p);
  return out;
});

group('luu-tieu-de', ['HKG_TSP_11', 'HKG_TSP_13', 'HKG_TSP_14', 'HKG_TSP_17', 'HKG_TSP_24', 'HKG_TSP_25', 'HKG_TSP_31', 'HKG_TSP_32', 'HKG_TSP_35', 'HKG_TSP_38', 'HKG_TSP_39', 'HKG_TSP_40', 'HKG_TSP_41', 'HKG_TSP_42', 'HKG_TSP_43'], async () => {
  const out = []; const p = admin.page;
  async function oneTitle(id, title, judge) {
    if (!want(id)) return;
    await W.openAndFill(p, { title });
    const toast = await W.clickSave(p, 'Lưu');
    const rows = await made(T(id));
    let stored = rows[0] ? (await admin.api('GET', '/api/meeting-config/' + rows[0].id)).json : null;
    stored = stored && stored.meetingInformation && stored.meetingInformation.title;
    const ev = await shot(p, id, 'ket-qua');
    await dismiss(p);
    out.push(await judge({ toast, n: rows.length, stored, ev }));
  }
  if (want('HKG_TSP_11')) {
    const pre = T('HKG_TSP_11');
    const c = await W.createDraft(p, { title: pre });
    await openForm(p);
    const title = await p.locator(`${W.MODAL} input[id^="title"]`).inputValue();
    const ev = await shot(p, 'HKG_TSP_11', 'ket-qua');
    await dismiss(p);
    out.push(P('HKG_TSP_11', /thành công/i.test(c.toast) && title === '', `toast tạo=${c.toast} · form lần sau Tiêu đề=${JSON.stringify(title)}`, ev));
  }
  if (want('HKG_TSP_13')) {
    const pre = T('HKG_TSP_13');
    const c = await W.createDraft(p, { title: pre });
    await p.goBack({ waitUntil: 'domcontentloaded' }).catch((e) => ({ e }));
    await p.waitForTimeout(800);
    await p.goForward({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await p.waitForTimeout(800);
    const n = (await made(pre)).length;
    const ev = await shot(p, 'HKG_TSP_13', 'ket-qua');
    out.push(P('HKG_TSP_13', /thành công/i.test(c.toast) && n === 1, `toast=${c.toast} · sau Back/Forward còn ${n} phiên`, ev));
  }
  if (want('HKG_TSP_14')) {
    const pre = T('HKG_TSP_14');
    await openForm(p);
    await p.locator(`${W.MODAL} input[id^="title"]`).fill(pre);
    p.once('dialog', (d) => d.accept().catch(() => null));
    await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => null);
    await p.waitForTimeout(1500);
    const onForm = (await p.locator(W.MODAL).count()) > 0;
    const n = (await made(pre)).length;
    const ev = await shot(p, 'HKG_TSP_14', 'ket-qua');
    questions.push('Q-HKG-92 F5 trên form Thêm mới');
    if (n) out.push(P('HKG_TSP_14', false, `F5 tạo ${n} phiên (kỳ vọng 0)`, ev));
    else out.push(RC('HKG_TSP_14', `Q-HKG-92: sau F5 còn form=${onForm} · phiên tạo=${n}`, ev));
  }
  if (want('HKG_TSP_17')) {
    const notes = [];
    const before = await idsNow();
    for (const how of ['esc', 'out', 'x']) {
      await openForm(p);
      await p.locator(`${W.MODAL} input[id^="title"]`).fill(T('HKG_TSP_17'));
      if (how === 'esc') await p.keyboard.press('Escape');
      else if (how === 'out') await p.mouse.click(6, 6);
      else await scope(p).locator('.ant-modal-close, button[aria-label="Close"]').first().click().catch(() => null);
      await p.waitForTimeout(500);
      notes.push(how + ':form=' + (await p.locator(W.MODAL).count()));
    }
    const ev = await shot(p, 'HKG_TSP_17', 'ket-qua');
    const neu = await wipeDelta(before);
    questions.push('Q-HKG-92 Esc / click ngoài / X');
    if (neu.length) out.push(P('HKG_TSP_17', false, `Esc/ngoài/X tạo thêm phiên ${neu.map((m) => m.id).join(',')}`, ev));
    else out.push(RC('HKG_TSP_17', `Q-HKG-92: ${notes.join(' · ')} · phiên mới=${neu.length}`, ev));
    await dismiss(p);
  }
  if (want('HKG_TSP_24') || want('HKG_TSP_25')) {
    if (want('HKG_TSP_24')) {
      await W.openAndFill(p, { title: T('HKG_TSP_24') });
      const cleared = await clearSel(p, 'typeId');
      const toast = await W.clickSave(p, 'Lưu');
      const inl = await inlineErr(p);
      const n = (await made(T('HKG_TSP_24'))).length;
      const ev = await shot(p, 'HKG_TSP_24', 'ket-qua');
      await dismiss(p);
      if (!cleared) out.push(BL('HKG_TSP_24', 'ô Loại không có nút xóa nên không bỏ chọn được trên UI', ev, 'ENV'));
      else out.push(P('HKG_TSP_24', n === 0 && /loại phiên họp|không được để trống/i.test(toast + inl), `xóa Loại được=${cleared} · toast=${toast} · inline=${inl} · tạo=${n}`, ev));
    }
    if (want('HKG_TSP_25')) {
      await W.openAndFill(p, { title: T('HKG_TSP_25'), skip: ['loai'] });
      const cleared = await clearSel(p, 'typeId');
      const inp = p.locator(`${W.MODAL} input[id^="typeId"]`).first();
      await inp.click({ force: true }).catch(() => null);
      await inp.type('Thường', { delay: 20 }).catch(() => null);
      await scope(p).locator('.ant-modal-title').click().catch(() => null);
      const toast = await W.clickSave(p, 'Lưu');
      const n = (await made(T('HKG_TSP_25'))).length;
      const ev = await shot(p, 'HKG_TSP_25', 'ket-qua');
      await dismiss(p);
      if (!cleared) out.push(BL('HKG_TSP_25', 'ô Loại đang có sẵn giá trị và không xóa được — chưa đo cảnh gõ dở', ev, 'ENV'));
      else out.push(P('HKG_TSP_25', n === 0 && /loại/i.test(toast), `gõ «Thường» không chọn · toast=${toast} · tạo=${n}`, ev));
    }
  }
  await oneTitle('HKG_TSP_31', T('HKG_TSP_31', ' 1234323232'), async (o) => P('HKG_TSP_31', o.n === 1 && o.stored && o.stored.endsWith('1234323232'), `toast=${o.toast} · tạo=${o.n} · title API=${JSON.stringify(o.stored)}`, o.ev));
  await oneTitle('HKG_TSP_32', T('HKG_TSP_32', ' $%$#^&$%'), async (o) => { if (o.n) { await W.searchTitle(p, T('HKG_TSP_32')); } const row = o.n ? (await W.rowStatus(p, T('HKG_TSP_32'))).text : ''; return P('HKG_TSP_32', o.n === 1 && /\$%\$#\^&\$%/.test((o.stored || '') + row), `toast=${o.toast} · API=${JSON.stringify(o.stored)} · lưới có chuỗi=${/\$%\$#/.test(row)}`, o.ev); });
  if (want('HKG_TSP_35')) {
    const title = (T('HKG_TSP_35') + ' ').padEnd(5000, 'Họp ').slice(0, 5000);
    await W.openAndFill(p, { title });
    const toast = await W.clickSave(p, 'Lưu');
    const rows = await made(T('HKG_TSP_35'));
    let len = 0;
    if (rows[0]) { const cfg = await admin.api('GET', '/api/meeting-config/' + rows[0].id); len = ((cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.title) || '').length; }
    const ev = await shot(p, 'HKG_TSP_35', 'ket-qua');
    await dismiss(p);
    questions.push('Q-HKG-104 giới hạn tiêu đề');
    if (rows.length && len !== 5000 && /thành công/i.test(toast)) out.push(P('HKG_TSP_35', false, `lưu thành công nhưng độ dài API=${len} (cắt im lặng, kỳ vọng không cắt)`, ev));
    else out.push(RC('HKG_TSP_35', `Q-HKG-104: toast=${toast} · tạo=${rows.length} · độ dài API=${len}`, ev));
  }
  if (want('HKG_TSP_38')) {
    const title = T('HKG_TSP_38', ' 📢');
    await W.openAndFill(p, { title });
    const toast = await W.clickSave(p, 'Lưu');
    const rows = await made(T('HKG_TSP_38'));
    let stored = '';
    if (rows[0]) { const cfg = await admin.api('GET', '/api/meeting-config/' + rows[0].id); stored = (cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.title) || ''; }
    const ev = await shot(p, 'HKG_TSP_38', 'ket-qua');
    await dismiss(p);
    const silent = rows.length && !stored.includes('📢') && /\?/.test(stored);
    if (/5\d\d|exception/i.test(toast)) out.push(P('HKG_TSP_38', false, `toast lỗi hệ thống=${toast}`, ev));
    else if (silent) out.push(P('HKG_TSP_38', false, `emoji bị thành dấu ? im lặng · API=${JSON.stringify(stored)}`, ev));
    else out.push(RC('HKG_TSP_38', `Q-HKG-85: toast=${toast} · API=${JSON.stringify(stored)}`, ev));
  }
  if (want('HKG_TSP_39')) {
    const pre = T('HKG_TSP_39');
    await W.openAndFill(p, { title: pre, skip: [] });
    const clip = pre + '\ndòng 2';
    let pasted = false;
    try {
      await admin.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: W.BASE });
      await p.evaluate(async (t) => navigator.clipboard.writeText(t), clip);
      const inp = p.locator(`${W.MODAL} input[id^="title"]`);
      await inp.click(); await inp.fill(''); await p.keyboard.press('Control+V'); pasted = true;
    } catch (e) { pasted = false; }
    const toast = await W.clickSave(p, 'Lưu');
    const rows = await made(pre);
    let stored = '';
    if (rows[0]) { const cfg = await admin.api('GET', '/api/meeting-config/' + rows[0].id); stored = (cfg.json && cfg.json.meetingInformation && cfg.json.meetingInformation.title) || ''; }
    const ev = await shot(p, 'HKG_TSP_39', 'ket-qua');
    await dismiss(p);
    if (!pasted) out.push(BL('HKG_TSP_39', 'không dán được clipboard trong trình duyệt headless', ev, 'TOOL'));
    else out.push(RC('HKG_TSP_39', `Q-HKG-85: dán 2 dòng · toast=${toast} · API=${JSON.stringify(stored).slice(0, 180)}`, ev));
  }
  if (want('HKG_TSP_40')) {
    const pre = T('HKG_TSP_40');
    await openForm(p);
    let pasted = false;
    try {
      await admin.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: W.BASE });
      await p.evaluate(async (t) => navigator.clipboard.writeText(t), pre);
      await p.locator(`${W.MODAL} input[id^="title"]`).click();
      await p.keyboard.press('Control+A'); await p.keyboard.press('Control+V'); pasted = true;
    } catch (_) {}
    if (!pasted) { const ev = await shot(p, 'HKG_TSP_40', 'ket-qua'); out.push(BL('HKG_TSP_40', 'không dán được từ clipboard', ev, 'TOOL')); await dismiss(p); }
    else {
      await W.pick(p, 'typeId', W.FIX.loai); await W.pick(p, 'locationId', W.FIX.phong);
      await W.setPicker(p, 'from0', W.fmtD(W.tomorrow(9))); await W.setPicker(p, 'from-time0', '09:00'); await W.setPicker(p, 'to0', W.fmtD(W.tomorrow(11))); await W.setPicker(p, 'to-time0', '11:00');
      await W.pick(p, 'id-meeting-chair', W.FIX.chuTri); await W.pick(p, 'id-meeting-secretary', W.FIX.thuKy); await W.addGiayMoi(p);
      const sw = p.locator(`${W.MODAL} .ant-switch`).last(); if ((await sw.getAttribute('aria-checked')) === 'true') await sw.click();
      const toast = await W.clickSave(p, 'Lưu');
      const n = (await made(pre)).length;
      const ev = await shot(p, 'HKG_TSP_40', 'ket-qua');
      await dismiss(p);
      out.push(P('HKG_TSP_40', n === 1 && /thành công/i.test(toast), `dán tiêu đề rồi Lưu · toast=${toast} · tạo=${n}`, ev));
    }
  }
  if (want('HKG_TSP_41')) {
    const notes = [];
    for (const [label, val] of [['NBSP', '\u00A0\u00A0\u00A0'], ['ZWSP', '\u200B\u200B\u200B']]) {
      const before = await idsNow();
      await W.openAndFill(p, { title: val });
      const toast = await W.clickSave(p, 'Lưu');
      const neu = await wipeDelta(before);
      notes.push(`${label}: toast=${toast} · tạo thêm=${neu.length} · title=${JSON.stringify((neu[0] && neu[0].title) || '')}`);
      await dismiss(p);
    }
    const ev = await shot(p, 'HKG_TSP_41', 'ket-qua');
    questions.push('Q-HKG-78 NBSP / zero-width có coi là khoảng trắng không');
    out.push(RC('HKG_TSP_41', notes.join(' · '), ev));
  }
  if (want('HKG_TSP_42')) {
    const a = T('HKG_TSP_42', ' null'); const b = T('HKG_TSP_42', " O'Brien Anh-Tuấn");
    const c1 = await W.createDraft(p, { title: a }); const c2 = await W.createDraft(p, { title: b });
    const rows = await made(T('HKG_TSP_42'));
    const ev = await shot(p, 'HKG_TSP_42', 'ket-qua');
    const titles = rows.map((m) => m.title);
    out.push(P('HKG_TSP_42', rows.length === 2 && titles.some((t) => / null$/.test(t)) && titles.some((t) => /O'Brien Anh-Tuấn/.test(t)) && /thành công/i.test(c1.toast + c2.toast), `toast=${c1.toast} | ${c2.toast} · ${JSON.stringify(titles)}`, ev));
  }
  if (want('HKG_TSP_43')) { const ev = await shot(p, 'HKG_TSP_43', 'ket-qua').catch(() => null); out.push(BL('HKG_TSP_43', 'Playwright headless không bật được bộ gõ Telex của Windows nên không đo cảnh gõ dở «Hojp»', ev, 'TOOL')); }
  return out;
});

group('luu-gio-bat-buoc', ['HKG_TSP_45', 'HKG_TSP_50', 'HKG_TSP_64', 'HKG_TSP_65', 'HKG_TSP_66', 'HKG_TSP_91', 'HKG_TSP_96', 'HKG_TSP_107'], async () => {
  const out = []; const p = admin.page;
  async function reject(id, prep, re) {
    if (!want(id)) return;
    await W.openAndFill(p, { title: T(id) });
    if (prep) await prep(p);
    const toast = await W.clickSave(p, 'Lưu');
    const inl = await inlineErr(p);
    const n = (await made(T(id))).length;
    const ev = await shot(p, id, 'ket-qua');
    await dismiss(p);
    out.push(P(id, n === 0 && re.test(toast + ' ' + inl), `toast=${toast} · inline=${inl} · tạo=${n}`, ev));
  }
  if (want('HKG_TSP_50')) {
    await W.openAndFill(p, { title: T('HKG_TSP_50') });
    const cleared = await clearSel(p, 'locationId');
    const toast = await W.clickSave(p, 'Lưu');
    const n = (await made(T('HKG_TSP_50'))).length;
    const ev = await shot(p, 'HKG_TSP_50', 'ket-qua');
    await dismiss(p);
    if (!cleared) out.push(BL('HKG_TSP_50', 'ô Địa điểm không có nút xóa', ev, 'ENV'));
    else out.push(P('HKG_TSP_50', n === 0 && /địa điểm/i.test(toast), `toast=${toast} · tạo=${n}`, ev));
  }
  await reject('HKG_TSP_64', async () => { await typePicker(p, 1, ''); }, /giờ bắt đầu|không được để trống/i);
  await reject('HKG_TSP_65', async () => { await typePicker(p, 2, ''); }, /ngày kết thúc|không được để trống/i);
  await reject('HKG_TSP_66', async () => { await typePicker(p, 3, ''); }, /giờ kết thúc|không được để trống/i);
  if (want('HKG_TSP_91')) {
    const c = await W.createDraft(p, { title: T('HKG_TSP_91'), full: false });
    const n = (await made(T('HKG_TSP_91'))).length;
    const ev = await shot(p, 'HKG_TSP_91', 'ket-qua');
    out.push(P('HKG_TSP_91', n === 1 && /thành công/i.test(c.toast), `không chọn Người tham gia · toast=${c.toast} · tạo=${n}`, ev));
  }
  if (want('HKG_TSP_107')) {
    await W.openAndFill(p, { title: T('HKG_TSP_107') });
    const sw = p.locator(`${W.MODAL} .ant-switch`).first();
    if ((await sw.getAttribute('aria-checked')) !== 'true') await sw.click();
    if ((await sw.getAttribute('aria-checked')) !== 'false') await sw.click();
    const toast = await W.clickSave(p, 'Lưu');
    let on = null;
    if (/thành công/i.test(toast)) { await W.openEdit(p, T('HKG_TSP_107')); on = await p.locator(`${W.MODAL} .ant-switch`).first().getAttribute('aria-checked'); }
    const ev = await shot(p, 'HKG_TSP_107', 'ket-qua');
    await dismiss(p);
    out.push(P('HKG_TSP_107', on === 'false', `toast=${toast} · mở lại aria-checked=${on}`, ev));
  }
  async function inactiveEntity(kind, id) {
    if (!want(id)) return;
    const name = T(id, kind === 'rooms' ? ' PH-A' : ' KM-OFF');
    const url = kind === 'rooms' ? '/admin/meetings/rooms' : '/admin/meetings/guests';
    const field = kind === 'rooms' ? '#meetingRoomName' : '#fullName';
    await p.goto(W.BASE + url, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1200);
    await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
    await p.waitForTimeout(1000);
    const inp = p.locator(field).first();
    if (!(await inp.count())) { const ev = await shot(p, id, 'ket-qua'); out.push(BL(id, `không thấy ô tên trên ${url}`, ev, 'TOOL')); await dismiss(p); return; }
    await inp.fill(name);
    const selects = p.locator('.ant-modal-container:visible .ant-select');
    const ns = await selects.count();
    for (let i = 0; i < ns; i++) {
      const t = squ(await selects.nth(i).innerText());
      if (/^Hoạt động$|Trạng thái/.test(t) || t === 'Hoạt động') {
        await selects.nth(i).click(); await p.waitForTimeout(300);
        const opt = p.locator('.ant-select-item-option').filter({ hasText: /^\s*Không hoạt động\s*$/ }).first();
        if (await opt.count()) await opt.click();
        break;
      }
    }
    const toast = await W.clickSave(p, 'Lưu');
    await dismiss(p);
    await openForm(p);
    const prefix = kind === 'rooms' ? 'locationId' : 'id-meeting-guest';
    const found = await openSel(p, prefix, name.slice(0, 24));
    const ev = await shot(p, id, 'ket-qua');
    await p.keyboard.press('Escape').catch(() => null);
    await dismiss(p);
    const hidden = !found.some((x) => x.includes(name.slice(-6)));
    out.push(/thành công/i.test(toast) ? P(id, hidden, `tạo ${kind} «Không hoạt động» toast=${toast} · trong ô phiên=${JSON.stringify(found.slice(0, 3))}`, ev) : BL(id, `không tạo được bản ghi Không hoạt động · toast=${toast}`, ev, 'TOOL'));
    await p.goto(W.BASE + url, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(800);
    const search = p.locator('input[type=search], input[placeholder*="Tìm"]').first();
    if (await search.count()) { await search.fill(name); await search.press('Enter'); await p.waitForTimeout(800); }
    const row = p.locator('.ant-table-tbody tr').filter({ hasText: name }).first();
    if (await row.count()) {
      await row.locator('button[aria-label="Xóa"]').click().catch(() => null);
      await p.waitForTimeout(400);
      await p.locator('.ant-popover:visible button.ant-btn-primary, .ant-popconfirm:visible button.ant-btn-primary').last().click().catch(() => null);
    }
  }
  await inactiveEntity('rooms', 'HKG_TSP_45');
  await inactiveEntity('guests', 'HKG_TSP_96');
  return out;
});

group('noi-dung-luu', ['HKG_TSP_114', 'HKG_TSP_115', 'HKG_TSP_116', 'HKG_TSP_117', 'HKG_TSP_118', 'HKG_TSP_119', 'HKG_TSP_120', 'HKG_TSP_121', 'HKG_TSP_123', 'HKG_TSP_126', 'HKG_TSP_127', 'HKG_TSP_128', 'HKG_TSP_129', 'HKG_TSP_132', 'HKG_TSP_133'], async () => {
  const out = []; const p = admin.page; const d = tomorrowD();
  async function base(id) {
    await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(800);
    await W.openAndFill(p, { title: T(id) });
    console.log('[nd-luu] after fill', p.url());
    await goNoiDungTab(p);
    const n = await btnThemNoiDung(p).count();
    const vis = await btnThemNoiDung(p).first().isVisible().catch(() => false);
    console.log('[nd-luu] tab content · btn count=', n, 'visible=', vis);
    if (!vis) await shot(p, id, 'no-them-nd');
  }
  async function addOne(title, t0, t1) {
    await goNoiDungTab(p);
    await settleNoiDungForm(p);
    let btn = btnThemNoiDung(p).last();
    if (!(await btn.count())) {
      await goNoiDungTab(p);
      btn = btnThemNoiDung(p).last();
    }
    await btn.waitFor({ state: 'attached', timeout: 20000 });
    await btn.evaluate((b) => b.scrollIntoView({ block: 'center' })).catch(() => null);
    await btn.click({ force: true });
    await p.waitForTimeout(800);
    const ok = await fillContentTitle(p, title);
    await setContentTimes(p, d, t0, t1);
    await settleNoiDungForm(p);
    return ok;
  }
  async function reopenNd(id) { await dismiss(p); await W.openEdit(p, T(id)); await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).first().click(); await p.waitForTimeout(800); const s = scope(p); return squ(await s.innerText()) + ' ' + (await s.locator('textarea, input').evaluateAll((xs) => xs.filter((x) => x.getClientRects().length).map((x) => x.value).join(' | '))); }
  if (want('HKG_TSP_116')) {
    const c = await W.createDraft(p, { title: T('HKG_TSP_116') });
    const n = (await made(T('HKG_TSP_116'))).length;
    const ev = await shot(p, 'HKG_TSP_116', 'ket-qua');
    out.push(P('HKG_TSP_116', n === 1 && /thành công/i.test(c.toast), `không nội dung · toast=${c.toast} · tạo=${n}`, ev));
  }
  if (want('HKG_TSP_114')) {
    await base('HKG_TSP_114'); const ok = await addOne('ND1 QA', '09:00', '10:00');
    const toast = await W.clickSave(p, 'Lưu'); const tx = /thành công/i.test(toast) ? await reopenNd('HKG_TSP_114') : '';
    const ev = await shot(p, 'HKG_TSP_114', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_114', ok && /thành công/i.test(toast) && /ND1 QA/.test(tx) && /09:00/.test(tx), `điền tiêu đề=${ok} · toast=${toast} · mở lại=${tx.slice(0, 180)}`, ev));
  }
  if (want('HKG_TSP_115')) {
    await base('HKG_TSP_115');
    const slots = [['ND1 QA', '09:00', '09:40'], ['ND2 QA', '09:40', '10:20'], ['ND3 QA', '10:20', '11:00']];
    let ok = true; for (const s of slots) ok = (await addOne(...s)) && ok;
    const toast = await W.clickSave(p, 'Lưu'); const tx = /thành công/i.test(toast) ? await reopenNd('HKG_TSP_115') : '';
    const ev = await shot(p, 'HKG_TSP_115', 'ket-qua'); await dismiss(p);
    const order = tx.indexOf('ND1') >= 0 && tx.indexOf('ND1') < tx.indexOf('ND2') && tx.indexOf('ND2') < tx.indexOf('ND3');
    out.push(P('HKG_TSP_115', ok && order, `toast=${toast} · thứ tự ND1<ND2<ND3=${order}`, ev));
  }
  async function ndFail(id, setup, re) {
    if (!want(id)) return;
    await base(id); await setup();
    const toast = await W.clickSave(p, 'Lưu'); const inl = await inlineErr(p); const n = (await made(T(id))).length;
    const ev = await shot(p, id, 'ket-qua'); await dismiss(p);
    const bag = toast + ' ' + inl;
    if (id === 'HKG_TSP_117') out.push(P(id, n === 0 && /tiêu đề/i.test(bag), `toast=${toast} · inline=${inl} · tạo=${n}`, ev));
    else out.push(P(id, n === 0 && re.test(bag), `toast=${toast} · inline=${inl} · tạo=${n}`, ev));
  }
  await ndFail('HKG_TSP_117', async () => { await addOne('ND1 QA', '09:00', '10:00'); await fillContentTitle(p, ''); }, /tiêu đề/i);
  await ndFail('HKG_TSP_118', async () => { await addOne('ND1 QA', '09:00', '10:00'); const n = await scope(p).locator('.ant-picker input').count(); await typePicker(p, Math.max(0, n - 3), ''); }, /giờ|không được để trống/i);
  await ndFail('HKG_TSP_119', async () => { await addOne('ND1 QA', '10:00', '09:30'); }, /kết thúc|nhỏ hơn|không hợp lệ/i);
  async function ndRecord(id, setup) {
    if (!want(id)) return;
    await base(id); await setup();
    const toast = await W.clickSave(p, 'Lưu'); const n = (await made(T(id))).length;
    const ev = await shot(p, id, 'ket-qua'); await dismiss(p);
    questions.push('Q-HKG-102 nội dung ngoài giờ / chồng giờ');
    out.push(RC(id, `Q-HKG-102: toast=${toast} · tạo=${n}`, ev));
  }
  await ndRecord('HKG_TSP_120', async () => { await addOne('ND1 QA', '12:00', '13:00'); });
  await ndRecord('HKG_TSP_121', async () => { await addOne('ND1 QA', '09:00', '10:00'); await addOne('ND2 QA', '09:30', '10:30'); });
  if (want('HKG_TSP_123')) {
    await base('HKG_TSP_123'); await addOne('ND1 QA', '09:00', '10:00');
    const copied = await clickAct(p, 'Sao chép');
    const toast = await W.clickSave(p, 'Lưu'); const tx = /thành công/i.test(toast) ? await reopenNd('HKG_TSP_123') : '';
    const ev = await shot(p, 'HKG_TSP_123', 'ket-qua'); await dismiss(p);
    const twice = (tx.match(/ND1 QA/g) || []).length >= 2;
    out.push(P('HKG_TSP_123', copied && (twice || /trùng|chồng/i.test(toast)), `Sao chép=${copied} · toast=${toast} · số «ND1 QA» khi mở lại=${(tx.match(/ND1 QA/g) || []).length}`, ev));
  }
  async function threeThenDelete(id, which) {
    if (!want(id)) return;
    await base(id);
    await addOne('ND1 QA', '09:00', '09:40'); await addOne('ND2 QA', '09:40', '10:20'); await addOne('ND3 QA', '10:20', '11:00');
    // UI EN: Delete / VI: Xóa — mỗi khối nội dung một nút
    const btns = scope(p).locator('button[aria-label="Xóa"], button[aria-label="Delete"], button[title="Xóa"], button[title="Delete"]');
    const nBtn = await btns.count();
    const idx = which === 'first' ? 0 : which === 'mid' ? 1 : Math.max(0, nBtn - 1);
    if (nBtn) {
      await btns.nth(idx).click({ force: true });
      await confirmBox(p, 'xoa');
    }
    const toast = await W.clickSave(p, 'Lưu');
    const tx = /thành công/i.test(toast) ? await reopenNd(id) : '';
    const ev = await shot(p, id, 'ket-qua'); await dismiss(p);
    const keep = { first: ['ND2 QA', 'ND3 QA'], mid: ['ND1 QA', 'ND3 QA'], last: ['ND1 QA', 'ND2 QA'] }[which];
    const drop = { first: 'ND1 QA', mid: 'ND2 QA', last: 'ND3 QA' }[which];
    out.push(P(id, nBtn >= 3 && keep.every((k) => tx.includes(k)) && (tx.match(new RegExp(drop, 'g')) || []).length === 0, `nút Xóa=${nBtn} · toast=${toast} · còn ND1=${tx.includes('ND1 QA')} ND2=${tx.includes('ND2 QA')} ND3=${tx.includes('ND3 QA')}`, ev));
  }
  if (want('HKG_TSP_126')) {
    await base('HKG_TSP_126'); await addOne('ND1 QA', '09:00', '10:00');
    await clickAct(p, 'Xóa'); await confirmBox(p, 'xoa');
    const toast = await W.clickSave(p, 'Lưu'); const tx = /thành công/i.test(toast) ? await reopenNd('HKG_TSP_126') : '';
    const ev = await shot(p, 'HKG_TSP_126', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_126', /thành công/i.test(toast) && !/ND1 QA/.test(tx), `toast=${toast} · mở lại còn ND1=${/ND1 QA/.test(tx)}`, ev));
  }
  await threeThenDelete('HKG_TSP_127', 'first');
  await threeThenDelete('HKG_TSP_128', 'mid');
  await threeThenDelete('HKG_TSP_129', 'last');
  if (want('HKG_TSP_132')) {
    await base('HKG_TSP_132'); await addOne('ND1 QA', '09:00', '10:00');
    let toast = await W.clickSave(p, 'Lưu');
    for (let i = 0; i < 2 && /thành công/i.test(toast); i++) { await W.openEdit(p, T('HKG_TSP_132')); toast = await W.clickSave(p, 'Lưu'); }
    const tx = await reopenNd('HKG_TSP_132');
    const ev = await shot(p, 'HKG_TSP_132', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_132', (tx.match(/ND1 QA/g) || []).length === 1, `sau Lưu thêm 2 lần, số ND1=${(tx.match(/ND1 QA/g) || []).length} · toast cuối=${toast}`, ev));
  }
  if (want('HKG_TSP_133')) {
    await base('HKG_TSP_133'); await addOne('ND1 QA', '09:00', '09:06');
    let copies = 0;
    for (let i = 0; i < 19; i++) { if (await clickAct(p, 'Sao chép')) copies++; else break; }
    const toast = await W.clickSave(p, 'Lưu');
    const tx = /thành công/i.test(toast) ? await reopenNd('HKG_TSP_133') : '';
    const ev = await shot(p, 'HKG_TSP_133', 'ket-qua'); await dismiss(p);
    const n = (tx.match(/ND1 QA/g) || []).length;
    out.push(P('HKG_TSP_133', copies === 19 && n === 20, `sao chép thêm=${copies} · toast=${toast} · mở lại số khối chữ ND1=${n}`, ev));
  }
  return out;
});

group('sua-sao', ['HKG_TSP_93', 'HKG_TSP_136', 'HKG_TSP_137', 'HKG_TSP_138', 'HKG_TSP_139', 'HKG_TSP_140', 'HKG_TSP_141', 'HKG_TSP_142', 'HKG_TSP_143', 'HKG_TSP_146', 'HKG_TSP_147', 'HKG_TSP_148', 'HKG_TSP_149', 'HKG_TSP_157', 'HKG_TSP_158', 'HKG_TSP_161', 'HKG_TSP_162', 'HKG_TSP_163'], async () => {
  const out = []; const p = admin.page; const d = tomorrowD();
  async function draftWithNd(id, titleNd, t0, t1, hau = '') {
    await W.openAndFill(p, { title: T(id, hau), full: false });
    if (titleNd) { await clickAddNd(p); await fillContentTitle(p, titleNd); await setContentTimes(p, d, t0, t1); }
    return W.clickSave(p, 'Lưu');
  }
  if (want('HKG_TSP_93')) {
    await W.openAndFill(p, { title: T('HKG_TSP_93') });
    const list = await openSel(p, 'id-meeting-participant', 'Phòng Công nghệ thông tin');
    const hit = list.find((x) => /Phòng Công nghệ thông tin/.test(x));
    if (!hit) { const ev = await shot(p, 'HKG_TSP_93', 'ket-qua'); await dismiss(p); out.push(BL('HKG_TSP_93', `không thấy đơn vị «Phòng Công nghệ thông tin» trong Người tham gia · mẫu=${JSON.stringify(list.slice(0, 4))}`, ev, 'DATA')); }
    else {
      await W.pick(p, 'id-meeting-participant', 'Phòng Công nghệ thông tin');
      const toast = await W.clickSave(p, 'Lưu');
      let tx = '';
      if (/thành công/i.test(toast)) { await W.openEdit(p, T('HKG_TSP_93')); tx = await selText(p, 'id-meeting-participant'); }
      const ev = await shot(p, 'HKG_TSP_93', 'ket-qua'); await dismiss(p);
      questions.push('Q-HKG-53 chọn đơn vị bung người hay giữ 1 thành phần');
      out.push(RC('HKG_TSP_93', `Q-HKG-53: toast=${toast} · mở lại Người tham gia=${tx.slice(0, 200)}`, ev));
    }
  }
  if (want('HKG_TSP_136')) {
    const toast0 = await W.createDraft(p, { title: T('HKG_TSP_136') });
    await W.openEdit(p, T('HKG_TSP_136'));
    await p.locator(`${W.MODAL} input[id^="title"]`).fill('');
    const toast = await W.clickSave(p, 'Lưu');
    await dismiss(p);
    const n = (await made(T('HKG_TSP_136'))).length;
    const ev = await shot(p, 'HKG_TSP_136', 'ket-qua');
    out.push(P('HKG_TSP_136', /thành công/i.test(toast0.toast) && n === 1 && /tiêu đề/i.test(toast), `tạo=${toast0.toast} · xóa tiêu đề toast=${toast} · còn phiên gốc=${n}`, ev));
  }
  if (want('HKG_TSP_137')) {
    const t0 = await draftWithNd('HKG_TSP_137', 'ND1 QA', '09:00', '10:00');
    await W.openEdit(p, T('HKG_TSP_137'));
    const b = await pickerVals(p);
    await W.setPicker(p, 'from-time0', '10:00');
    const a = await pickerVals(p);
    await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).click().catch(() => null);
    const nd = await pickerVals(p);
    const ev = await shot(p, 'HKG_TSP_137', 'ket-qua'); await dismiss(p);
    questions.push('Q-HKG-102 dời giờ phiên có kéo nội dung');
    out.push(/thành công/i.test(t0) ? RC('HKG_TSP_137', `Q-HKG-102: giờ phiên trước=${JSON.stringify(b)} sau đổi bắt đầu 10:00=${JSON.stringify(a)} · picker nội dung=${JSON.stringify(nd)}`, ev) : BL('HKG_TSP_137', 'không tạo được phiên nền: ' + t0, ev, 'TOOL'));
  }
  if (want('HKG_TSP_138')) {
    const t0 = await draftWithNd('HKG_TSP_138', 'ND1 QA', '09:00', '10:00');
    await W.openEdit(p, T('HKG_TSP_138'));
    await W.setPicker(p, 'to-time0', '12:00');
    const toast = await W.clickSave(p, 'Lưu');
    await W.openEdit(p, T('HKG_TSP_138'));
    const meet = await pickerVals(p);
    await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).click();
    const nd = squ(await scope(p).innerText());
    const ev = await shot(p, 'HKG_TSP_138', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_138', /thành công/i.test(t0) && /thành công/i.test(toast) && meet.some((v) => v === '12:00') && /09:00/.test(nd) && /10:00/.test(nd), `toast sửa=${toast} · giờ phiên=${JSON.stringify(meet)} · ND có 09:00 và 10:00=${/09:00/.test(nd) && /10:00/.test(nd)}`, ev));
  }
  if (want('HKG_TSP_139')) {
    const t0 = await draftWithNd('HKG_TSP_139', 'ND1 QA', '10:00', '11:00');
    await W.openEdit(p, T('HKG_TSP_139'));
    await W.setPicker(p, 'to-time0', '10:30');
    const toast = await W.clickSave(p, 'Lưu');
    await dismiss(p);
    await W.openEdit(p, T('HKG_TSP_139'));
    const meet = await pickerVals(p);
    const ev = await shot(p, 'HKG_TSP_139', 'ket-qua'); await dismiss(p);
    const kept = meet.some((v) => v === '11:00') && !meet.some((v) => v === '10:30');
    questions.push('Q-HKG-102 chữ lỗi khi nội dung vượt giờ phiên');
    out.push(P('HKG_TSP_139', /thành công/i.test(t0) && kept, `toast=${toast} · giờ sau khi định giảm=${JSON.stringify(meet)} (kỳ vọng vẫn 11:00). Chữ lỗi ghi nhận, chưa chấm đúng câu chữ`, ev));
  }
  if (want('HKG_TSP_140')) {
    await W.openAndFill(p, { title: T('HKG_TSP_140'), full: true });
    const toast0 = await W.clickSave(p, 'Lưu');
    await W.openEdit(p, T('HKG_TSP_140'));
    const boxS = scope(p).locator('.ant-select').filter({ has: p.locator('input[id^="id-meeting-supporter"]') });
    await boxS.locator('.ant-select-selection-item').filter({ hasText: 'Hỗ trợ' }).locator('.ant-select-selection-item-remove').click().catch(() => null);
    await W.pick(p, 'id-meeting-participant', 'QA-AUTOTEST Người được ủy quyền');
    const toast = await W.clickSave(p, 'Lưu');
    await W.openEdit(p, T('HKG_TSP_140'));
    const sup = await selText(p, 'id-meeting-supporter'); const mem = await selText(p, 'id-meeting-participant'); const ch = await selText(p, 'id-meeting-chair');
    const ev = await shot(p, 'HKG_TSP_140', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_140', /thành công/i.test(toast0) && /thành công/i.test(toast) && !/QA-AUTOTEST Hỗ trợ/.test(sup) && /ủy quyền/.test(mem) && /Chủ trì/.test(ch), `toast=${toast} · hỗ trợ=${sup.slice(0, 80)} · tham gia=${mem.slice(0, 120)} · chủ trì=${ch.slice(0, 60)}`, ev));
  }
  if (want('HKG_TSP_141')) {
    const pre = T('HKG_TSP_141');
    const before = await idsNow();
    await W.createDraft(p, { title: pre });
    await W.openEdit(p, pre);
    await p.locator(`${W.MODAL} input[id^="title"]`).fill('ĐÃ ĐỔI');
    await W.footerBtn(p, 'Đóng').click();
    await p.waitForTimeout(800);
    const nOld = (await made(pre)).length;
    const now = await idsNow();
    const doi = now.filter((m) => m.title === 'ĐÃ ĐỔI' && !before.some((b) => b.id === m.id));
    for (const m of doi) await admin.api('POST', '/api/meeting-config/deletes', [m.id]);
    const ev = await shot(p, 'HKG_TSP_141', 'ket-qua');
    out.push(P('HKG_TSP_141', nOld === 1 && doi.length === 0, `Đóng không lưu · còn tiêu đề cũ=${nOld} · phiên mới tiêu đề ĐÃ ĐỔI=${doi.length}`, ev));
  }
  if (want('HKG_TSP_142')) {
    const pre = T('HKG_TSP_142');
    await W.createDraft(p, { title: pre });
    const p2 = await admin.ctx.newPage();
    p2.setDefaultTimeout(20000);
    await W.openEdit(p, pre); await W.openEdit(p2, pre);
    await p.locator(`${W.MODAL} input[id^="title"]`).fill(pre + ' T1');
    const t1 = await W.clickSave(p, 'Lưu');
    await p2.locator('.ant-modal-container:visible input[id^="title"]').fill(pre + ' T2');
    const t2 = await W.clickSave(p2, 'Lưu');
    const rows = await made(pre);
    const ev = await shot(p, 'HKG_TSP_142', 'ket-qua');
    await p2.close().catch(() => null);
    questions.push('Q-HKG-81 hai tab cùng sửa một phiên');
    out.push(RC('HKG_TSP_142', `Q-HKG-81: tab1 toast=${t1} · tab2 toast=${t2} · còn ${rows.length} phiên · title=${JSON.stringify(rows.map((m) => m.title))}`, ev));
  }
  if (want('HKG_TSP_143')) {
    const pre = T('HKG_TSP_143');
    await W.createDraft(p, { title: pre });
    await W.openEdit(p, pre);
    await p.locator(`${W.MODAL} input[id^="title"]`).fill(pre + ' SUA');
    await W.clickSave(p, 'Lưu');
    await W.openEdit(p, pre + ' SUA');
    const who = await p.locator(`${W.MODAL} input[id^="name"]`).first().inputValue().catch(() => '');
    const ev = await shot(p, 'HKG_TSP_143', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_143', who.toLowerCase() === 'admin', `Người tạo sau sửa=${JSON.stringify(who)} (alias admin_A, tên đăng nhập admin)`, ev));
  }
  async function saoChep(pre) {
    await W.searchTitle(p, pre);
    await W.rowOf(p, pre).first().locator('button[aria-label="Sao chép"]').click();
    await p.waitForTimeout(2000);
    const sw = p.locator(`${W.MODAL} .ant-switch`).last();
    if ((await sw.getAttribute('aria-checked').catch(() => 'false')) === 'true') await sw.click();
  }
  if (want('HKG_TSP_146')) {
    const pre = T('HKG_TSP_146');
    await W.createDraft(p, { title: pre });
    await saoChep(pre);
    await W.addGiayMoi(p);
    const toast = await W.clickSave(p, 'Lưu');
    const n = (await made(pre)).length;
    const ev = await shot(p, 'HKG_TSP_146', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_146', n === 1 && /tiêu đề/i.test(toast), `bản sao tiêu đề trống (đã tải giấy mời vì bản sao không chép file) · toast=${toast} · số phiên=${n}`, ev));
  }
  if (want('HKG_TSP_147')) {
    const pre = T('HKG_TSP_147');
    await W.createDraft(p, { title: pre });
    await saoChep(pre);
    await p.locator(`${W.MODAL} input[id^="title"]`).fill(pre + ' COPY');
    await W.footerBtn(p, 'Đóng').click();
    await p.waitForTimeout(800);
    const n = (await made(pre + ' COPY')).length;
    const ev = await shot(p, 'HKG_TSP_147', 'ket-qua');
    out.push(P('HKG_TSP_147', n === 0, `Đóng bản sao · phiên COPY=${n}`, ev));
  }
  if (want('HKG_TSP_148')) {
    const pre = T('HKG_TSP_148'); const copy = pre + ' COPY';
    await W.createDraft(p, { title: pre });
    await saoChep(pre);
    await p.locator(`${W.MODAL} input[id^="title"]`).fill(copy);
    await W.addGiayMoi(p);
    const toast = await W.clickSave(p, 'Gửi Duyệt');
    await W.searchTitle(p, pre);
    const src = await W.rowStatus(p, pre); const cp = await W.rowStatus(p, copy);
    const ev = await shot(p, 'HKG_TSP_148', 'ket-qua');
    out.push(P('HKG_TSP_148', /Bản nháp/.test(src.text) && /Chờ duyệt/.test(cp.text), `toast=${toast} · nguồn=${src.text.slice(-40)} · bản sao=${cp.text.slice(-40)}`, ev));
  }
  if (want('HKG_TSP_149')) {
    const pre = T('HKG_TSP_149'); const copy = pre + ' COPY';
    await W.openAndFill(p, { title: pre, full: true });
    await clickAddNd(p); await fillContentTitle(p, 'ND1 QA'); await setContentTimes(p, d, '09:00', '10:00');
    let toast = await W.clickSave(p, 'Lưu');
    if (!/thành công/i.test(toast)) { const ev = await shot(p, 'HKG_TSP_149', 'ket-qua'); out.push(BL('HKG_TSP_149', 'không tạo được nguồn: ' + toast, ev, 'TOOL')); }
    else {
      const g = await W.guiDuyet(p, pre);
      let quanly;
      try { quanly = await W.session(browser, 'quan_ly'); const cb = await W.congBo(quanly, pre); toast = cb; }
      catch (e) { toast = e.message; }
      await p.locator('.ant-tabs-tab').filter({ hasText: 'Phiếu' }).click().catch(() => null);
      const phieuTx = squ(await scope(p).innerText().catch(() => ''));
      const phieuBlocked = !/Thêm phiếu|Tạo phiếu|Thêm mới/.test(phieuTx);
      await saoChep(pre);
      await p.locator(`${W.MODAL} input[id^="title"]`).fill(copy);
      await W.addGiayMoi(p);
      const tCopy = await W.clickSave(p, 'Lưu');
      let tx = '';
      if (/thành công/i.test(tCopy)) { await W.openEdit(p, copy); await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).click().catch(() => null); tx = squ(await scope(p).innerText()) + ' ' + (await scope(p).locator('textarea').evaluateAll((xs) => xs.map((x) => x.value).join(' | '))); await p.locator('.ant-tabs-tab').filter({ hasText: 'Phiếu' }).click().catch(() => null); tx += ' || ' + squ(await scope(p).innerText()); }
      const src = (await made(pre)).find((x) => x.title === pre) || {};
      const ev = await shot(p, 'HKG_TSP_149', 'ket-qua'); await dismiss(p);
      if (quanly) await quanly.ctx.close().catch(() => null);
      const cp = (await made(copy)).find((x) => x.title === copy) || {};
      const ok = cp.status === 0 && /ND1 QA/.test(tx) && src.status === 4;
      out.push(P('HKG_TSP_149', ok, `Gửi duyệt=${g} · Công bố=${toast} · Lưu bản sao=${tCopy} · ND1=${/ND1 QA/.test(tx)} · nguồn=${W.ST[src.status] || src.status} · bản sao=${W.ST[cp.status] || cp.status} · vế phiếu: ${phieuBlocked ? 'BLOCKED không tạo được phiếu trên tab (wave 5)' : phieuTx.slice(0, 80)}`, ev));
    }
  }
  if (want('HKG_TSP_157')) {
    await openForm(p);
    const notes = [];
    for (const [w, h] of [[768, 1024], [375, 812]]) {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(400);
      const box = await scope(p).boundingBox().catch(() => null);
      notes.push(`${w}x${h}: modal=${box ? Math.round(box.width) + 'x' + Math.round(box.height) : 'không thấy'}`);
      await shot(p, 'HKG_TSP_157', 'vp-' + w);
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    const ev = await shot(p, 'HKG_TSP_157', 'ket-qua'); await dismiss(p);
    questions.push('Q-HKG-70 yêu cầu responsive');
    out.push(RC('HKG_TSP_157', `Q-HKG-70: ${notes.join(' · ')}`, ev));
  }
  if (want('HKG_TSP_158')) {
    await openForm(p);
    const ev = await shot(p, 'HKG_TSP_158', 'ket-qua');
    const ua = await p.evaluate(() => navigator.userAgent);
    await dismiss(p);
    questions.push('Q-HKG-70 danh sách trình duyệt — lượt này chỉ Chromium');
    out.push(RC('HKG_TSP_158', `Q-HKG-70: chỉ mở Chromium headless (${ua.slice(0, 80)}). Edge và Firefox không mở trong lượt này`, ev));
  }
  if (want('HKG_TSP_161')) {
    const tA = await draftWithNd('HKG_TSP_161', 'ND1 QA', '09:00', '10:00', ' A');
    await W.openEdit(p, T('HKG_TSP_161', ' A'));
    await W.setPicker(p, 'to-time0', '10:00');
    const sA = await W.clickSave(p, 'Lưu');
    await W.openEdit(p, T('HKG_TSP_161', ' A'));
    const vA = await pickerVals(p); await dismiss(p);
    const tB = await W.createDraft(p, { title: T('HKG_TSP_161', ' B') });
    await W.openEdit(p, T('HKG_TSP_161', ' B'));
    await W.setPicker(p, 'to-time0', '09:30');
    const sB = await W.clickSave(p, 'Lưu');
    await W.openEdit(p, T('HKG_TSP_161', ' B'));
    const vB = await pickerVals(p);
    const ev = await shot(p, 'HKG_TSP_161', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_161', /thành công/i.test(tA + sA + tB.toast + sB) && vA.includes('10:00') && vB.includes('09:30'), `A tạo=${tA} sửa=${sA} giờ=${JSON.stringify(vA)} · B tạo=${tB.toast} sửa=${sB} giờ=${JSON.stringify(vB)}`, ev));
  }
  if (want('HKG_TSP_162')) {
    await W.openAndFill(p, { title: T('HKG_TSP_162') });
    await openSel(p, 'id-meeting-participant', '');
    const groups = await p.locator('.ant-select-dropdown:visible .ant-select-item-group').allInnerTexts().catch(() => []);
    const gi = groups.findIndex((g) => /nhóm/i.test(g));
    let name = '';
    if (gi >= 0) {
      name = await p.evaluate((idx) => { const g = [...document.querySelectorAll('.ant-select-dropdown .ant-select-item-group')][idx]; let n = g && g.nextElementSibling; while (n && !n.classList.contains('ant-select-item-option')) n = n.nextElementSibling; return n ? n.innerText.trim() : ''; }, gi);
    }
    if (!name) { const ev = await shot(p, 'HKG_TSP_162', 'ket-qua'); await dismiss(p); out.push(BL('HKG_TSP_162', `không thấy nhóm người dùng trong ô Người tham gia · header=${JSON.stringify(groups)}`, ev, 'DATA')); }
    else {
      await W.pick(p, 'id-meeting-participant', name.split('\n')[0].slice(0, 40));
      await scope(p).locator('button').filter({ hasText: /Chi tiết thành phần tham dự/ }).click().catch(() => null);
      await p.waitForTimeout(600);
      const detail = squ(await p.locator('.ant-drawer:visible, .ant-modal-container:visible').last().innerText().catch(() => ''));
      await p.locator('button').filter({ hasText: /^\s*Đóng\s*$/ }).last().click().catch(() => null);
      const toast = await W.clickSave(p, 'Lưu');
      await W.openEdit(p, T('HKG_TSP_162'));
      const back = await selText(p, 'id-meeting-participant');
      const ev = await shot(p, 'HKG_TSP_162', 'ket-qua'); await dismiss(p);
      questions.push('Q-HKG-53 nhóm người dùng giữ một thành phần hay bung');
      out.push(/thành công/i.test(toast) && back.includes(name.slice(0, 12)) ? RC('HKG_TSP_162', `Q-HKG-53: chọn «${name.slice(0, 40)}» · toast=${toast} · mở lại=${back.slice(0, 160)} · chi tiết=${detail.slice(0, 120)}`, ev) : P('HKG_TSP_162', false, `toast=${toast} · mở lại=${back.slice(0, 120)}`, ev));
    }
  }
  if (want('HKG_TSP_163')) {
    const t0 = await draftWithNd('HKG_TSP_163', 'ND1 QA', '09:00', '10:00');
    await W.openEdit(p, T('HKG_TSP_163'));
    await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).click();
    await clickAct(p, 'Sửa');
    await fillContentTitle(p, 'ND1 QA SUA');
    await setContentTimes(p, d, '09:00', '09:30');
    const confirm = p.locator('.ant-modal-container:visible button, .ant-drawer:visible button').filter({ hasText: /^\s*(Xác nhận|Lưu|Đồng ý)\s*$/ }).last();
    if ((await p.locator('.ant-modal-container:visible').count()) > 1 && await confirm.count()) await confirm.click();
    const toast = await W.clickSave(p, 'Lưu');
    const tx = /thành công/i.test(toast) ? await (async () => { await W.openEdit(p, T('HKG_TSP_163')); await p.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).click(); return squ(await scope(p).innerText()); })() : '';
    const ev = await shot(p, 'HKG_TSP_163', 'ket-qua'); await dismiss(p);
    out.push(P('HKG_TSP_163', /thành công/i.test(t0) && /ND1 QA SUA/.test(tx) && /09:30/.test(tx) && /30 phút/.test(tx), `tạo=${t0} · sửa=${toast} · mở lại có SUA=${/ND1 QA SUA/.test(tx)} 09:30=${/09:30/.test(tx)} 30 phút=${/30 phút/.test(tx)}`, ev));
  }
  return out;
});

(async () => {
  const st = W.SELFTEST();
  FP.selfTest = st;
  console.log('[Casey] Cổng dụng cụ đo:', st === '2/2 · lọc mẫu 4/4' ? 'ĐẠT' : 'KHÔNG ĐẠT', st);
  if (st !== '2/2 · lọc mẫu 4/4') { fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), '# Dừng\n\nSelf-test không đạt: ' + st + '\n'); process.exit(2); }
  if (ORDER.length !== 100) { console.log('ORDER', ORDER.length); process.exit(2); }
  browser = await W.chromium.launch({ headless: true, args: ['--disable-gpu', '--disable-dev-shm-usage', '--no-sandbox'] });
  admin = await W.session(browser, 'admin_A');
  admin.page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 140)));
  admin.page.setDefaultTimeout(20000);
  admin.page.setDefaultNavigationTimeout(60000);
  FP.urlHit = admin.page.url();
  console.log('[Casey] URL thực tế', FP.urlHit, 'bearer', !!admin.bearer);
  if (!FP.urlHit.startsWith(W.BASE) || !admin.bearer) {
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w2-tsp-rest.md'), `# Cổng môi trường không đạt\n\n- URL: ${FP.urlHit}\n- Bearer: ${!!admin.bearer}\n- Kỳ vọng: ${W.BASE}\n`);
    await browser.close(); process.exit(2);
  }
  const tCanary = Date.now();
  try {
    await openForm(admin.page);
    const title = squ(await scope(admin.page).locator('.ant-modal-title').innerText());
    const api = await admin.api('GET', '/odata/Meetings?$top=1&$select=Id');
    await dismiss(admin.page);
    if (!/Tạo mới phiên họp/.test(title) || !(api.status >= 200 && api.status < 300)) throw new Error('canary modal=' + title + ' api=' + api.status);
    // Form tạo phiên là trang /new (shell), dismiss đôi khi để lại /new — luôn về list trước batch
    await admin.page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await admin.page.waitForTimeout(800);
    console.log('[Casey] Cổng môi trường: ĐẠT. Canary mở form Thêm mới —', Date.now() - tCanary, 'ms');
  } catch (e) {
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w2-tsp-rest.md'), `# Cổng môi trường không đạt\n\n- URL: ${FP.urlHit}\n- Canary: ${e.message}\n- Đã chờ: ${Date.now() - tCanary} ms\n`);
    await browser.close(); process.exit(2);
  }
  for (const g of GROUPS) {
    const ids = g.ids.filter(want);
    if (!ids.length) continue;
    if (stopTool) { ids.forEach((id) => record(id, 'NOT-RUN', `[${id}] dừng vì TOOL liên tiếp (circuit)`, null, { blockedCause: 'TOOL' })); continue; }
    console.log('—', g.name);
    let tuples = [];
    try { tuples = await g.fn(); }
    catch (e) {
      console.log('NHÓM LỖI', g.name, e.message.slice(0, 200));
      tuples = ids.map((id) => BL(id, 'lỗi dụng cụ/UI: ' + String(e.message).split('\n')[0].slice(0, 200), null, 'TOOL'));
      try { await recover(); } catch (e2) { console.log('không mở lại được phiên', e2.message); }
    }
    const got = new Set();
    for (const [id, status, actual, ev, extra] of tuples || []) { if (!id) continue; got.add(id); record(id, status, actual, ev, extra || {}); }
    for (const id of ids) if (!got.has(id)) record(id, 'BLOCKED', `[${id}] nhóm ${g.name} không trả kết quả cho case này`, null, { blockedCause: 'TOOL' });
    for (const id of ids) {
      try { const left = await sweepId(id); if (left) console.log('dọn', id, 'còn', left); } catch (e) { console.log('lỗi dọn', id, e.message.slice(0, 80)); }
    }
    const n = R.filter((r) => r.status === 'BLOCKED').length;
    if (R.length >= 10 && n / R.length > 0.3) {
      const cause = {};
      R.filter((r) => r.blockedCause).forEach((r) => { cause[r.blockedCause] = (cause[r.blockedCause] || 0) + 1; });
      const top = Object.entries(cause).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] / R.length > 0.3) {
        fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\nNguyên nhân ${top[0]} chiếm ${top[1]}/${R.length}. Các case chưa chạy ghi NOT-RUN.\n`);
        if (top[0] === 'TOOL' || top[0] === 'ENV') stopTool = true;
      }
    }
  }
  for (const id of ORDER) if (want(id) && !R.some((r) => r.id === id)) record(id, 'NOT-RUN', `[${id}] không được gọi`, null, {});
  try {
    let mine = (await W.findLike(admin, 'QA-AUTOTEST TSP_')).filter((m) => (m.title || '').includes(W.RUN_ID));
    for (const m of mine) {
      let d = await admin.api('POST', '/api/meeting-config/deletes', [m.id]);
      if (d.status >= 400) { await admin.api('PUT', `/api/meeting-config/${m.id}/cancel-request-publish`); await admin.api('POST', '/api/meeting-config/deletes', [m.id]); }
    }
    const again = (await W.findLike(admin, 'QA-AUTOTEST TSP_')).filter((m) => (m.title || '').includes(W.RUN_ID));
    FP.sotSauDon = again.length;
    FP.sotIds = again.map((m) => m.id);
  } catch (e) { FP.sotSauDon = -1; FP.sotErr = e.message; }
  FP.end = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, lessons, questions, results: R }, null, 2));
  writeReport();
  console.log('sót RUN_ID', FP.sotSauDon, OUT);
  await browser.close();
  process.exit(R.some((r) => r.status === 'FAIL') ? 1 : 0);
})().catch((e) => { console.error(e); try { writeReport(); } catch (_) {} process.exit(2); });
