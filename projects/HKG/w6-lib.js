/**
 * Thư viện dùng chung cho run-wave6-*.js (HKG · iMeeting wave 6: Giấy mời & Email · Sơ đồ chỗ ngồi · Kết luận · Thư viện tài liệu).
 * Mở rộng w3-lib (login/seed/cleanup) + khung chạy case (bằng chứng, báo cáo ghi đè sau mỗi case, vệ sinh dữ liệu E-01b)
 * + công cụ Syncfusion FileManager. Log chỉ alias (D-04). Không xóa hàng loạt: mọi lệnh xóa nhắm đúng tên chứa RUN_ID.
 */
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execSync } = require('child_process');
const L = require('./w3-lib');
const JSZip = require(path.join(__dirname, '..', '..', 'node_modules', 'jszip'));

const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid');
const sha = () => { try { return execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) { return '?'; } };

/** Khung chạy: `const R = createRun('w6-p0')`; `await R.run(id, title, async (c) => {...; return {status, actual}})`. */
function createRun(label, { accounts = [] } = {}) {
  const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const OUT = path.join(__dirname, 'results', `${label}-${STAMP}`);
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
  const results = [];
  const cleanups = [];
  const T0 = new Date();
  const FP = { url: L.BASE, runId: L.RUN_ID, commit: sha(), started: T0.toISOString(), accounts, bundle: null };
  const R = { OUT, results, cleanups, FP, label };

  R.shot = async (page, id, name, full = false) => {
    const d = path.join(OUT, 'evidence', id); fs.mkdirSync(d, { recursive: true });
    const p = path.join(d, `${id}__${name}.png`);
    await page.screenshot({ path: p, fullPage: full }).catch(() => null);
    return path.relative(OUT, p).replace(/\\/g, '/');
  };
  R.write = (extra = '') => {
    const c = (s) => results.filter((r) => r.status === s).length;
    const md = [];
    md.push(`# Báo cáo kiểm thử — HKG wave 6 (${label})`, '');
    md.push('## Dấu vân tay môi trường', `- URL đã bắn vào: ${FP.url}`, `- Commit / phiên bản: ${FP.commit}${FP.bundle ? ' · bundle ' + FP.bundle : ''}   | Tài khoản: ${FP.accounts.join(', ')}`, `- Thời điểm: ${FP.started} → ${new Date().toISOString()}`, '');
    md.push(`- Run ID: ${FP.runId} | Môi trường: stag`, `- Tiến độ: ${results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · INVALIDATED ${c('INVALIDATED')} · NOT-RUN ${c('NOT-RUN')}`, `- Cổng dụng cụ đo: ${FP.selftest || '—'}  ·  Vệ sinh dữ liệu: ${FP.hygiene || '—'}`, '');
    if (extra) md.push(extra, '');
    for (const st of ['FAIL', 'BLOCKED', 'INVALIDATED', 'NOT-RUN', 'PASS']) {
      const rs = results.filter((r) => r.status === st); if (!rs.length) continue;
      md.push(`## ${st}`);
      for (const r of rs) md.push(`### ${r.id} — ${r.title}`, `- Priority: ${r.priority || '?'}${r.cause ? ' · blockedCause: ' + r.cause : ''}${r.label ? ' · nhãn: ' + r.label : ''}`, `- Thực tế: ${san(r.actual)}`, ...(r.evidence && r.evidence.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), ...(r.cleanup ? [`- Dọn: ${r.cleanup}`] : []), '');
    }
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ fingerprint: FP, results, cleanups }, null, 1));
  };
  /** fn(c) trả {status, actual, label?, cause?}; c.ev(page,name) chụp bằng chứng. Ném lỗi → BLOCKED (TOOL) chứ không im lặng. */
  R.run = async (id, title, priority, fn) => {
    const t0 = Date.now(); const ev = [];
    const c = { id, ev: async (page, name, full) => { const p = await R.shot(page, id, name, full); ev.push(p); return p; }, evidence: ev, cleanup: null };
    let res;
    try { res = await fn(c); } catch (e) { res = { status: 'BLOCKED', cause: 'TOOL', actual: 'Ngoại lệ khi chạy: ' + san(String(e && e.message || e).split('\n')[0]).slice(0, 300) }; }
    if (res.status === 'PASS' && !ev.length) res = { ...res, status: 'BLOCKED', cause: 'TOOL', actual: 'Không có artifact bằng chứng — không được ghi PASS (E-03). ' + (res.actual || '') };
    const r = { id, title, priority, ms: Date.now() - t0, evidence: ev, cleanup: c.cleanup, ...res };
    results.push(r); R.write();
    console.log(`[${r.status}] ${id} — ${String(r.actual).slice(0, 160)}`);
    return r;
  };
  return R;
}

/** E-01b: hai case liên tiếp không được có `actual` trùng từng byte; không trùng chuỗi mẫu trạng thái chờ. */
const WAIT_STRINGS = [/^Đang tải/i, /^Loading/i, /^Đang tìm kiếm/i, /^Vui lòng thử lại$/i, /^\.{2,}$/, /^$/];
function hygiene(results) {
  const issues = [];
  const ran = results.filter((r) => r.status === 'PASS' || r.status === 'FAIL');
  for (let i = 1; i < ran.length; i++) if (ran[i].actual && ran[i].actual === ran[i - 1].actual) issues.push(`${ran[i - 1].id} ≡ ${ran[i].id} (trùng từng byte)`);
  for (const r of ran) if (WAIT_STRINGS.some((re) => re.test(String(r.actual || '').trim()))) issues.push(`${r.id}: actual trùng chuỗi mẫu chờ/rỗng`);
  return issues;
}

async function makeDocx(text) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`);
  return z.generateAsync({ type: 'nodebuffer' });
}

const visibleLast = async (loc) => { for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i); return null; };
const clickText = async (page, re, sel = 'button, a, [role=button], [role=menuitem], [role=tab], li, .ant-menu-item, span') => { const b = await visibleLast(page.locator(sel).filter({ hasText: re })); if (!b) return false; await b.click().catch(() => null); return true; };
const toasts = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.e-toast,.ant-form-item-explain-error')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean))].join(' | '));
async function toastPoll(page, n = 14, step = 250) { let t = ''; for (let i = 0; i < n; i++) { await page.waitForTimeout(step); const x = await toasts(page); if (x && !t.includes(x)) t += (t ? ' | ' : '') + x; } return t; }

// ───── Syncfusion FileManager (Thư viện tài liệu) ─────
const sfRows = (page) => page.locator('.e-filemanager .e-row');
const sfRowNames = (page) => page.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-row')].filter((r) => r.getClientRects().length).map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
const sfAddress = (page) => page.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-address-list-item')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const sfTreeNames = (page) => page.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-treeview .e-list-text')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const sfDlg = (page) => visibleLast(page.locator('.e-dialog.e-popup-open'));
const sfTool = (page, re) => clickText(page, re, '.e-filemanager .e-toolbar-item:not(.e-hidden)');
// FileManager nhớ thư mục lần trước (quan sát 13/10) → luôn bấm nút gốc «Thư viện văn bản» ở cây để về gốc thật.
async function sfOpen(page) {
  await page.goto(L.BASE + '/admin/document-library', { waitUntil: 'networkidle', timeout: 60000 }); await page.waitForSelector('.e-filemanager .e-row', { timeout: 30000 }).catch(() => null); await page.waitForTimeout(2500);
  const atRoot = async () => (await sfRowNames(page)).some((r) => /^Thư viện dùng chung/.test(r)) && (await sfRowNames(page)).some((r) => /^Thư viện cá nhân/.test(r));
  if (!(await atRoot())) { const n = page.locator('.e-filemanager .e-treeview .e-list-text').filter({ hasText: /^s*Thư viện văn bảns*$/ }).first(); await n.click().catch(() => null); await page.waitForTimeout(2500); }
}
/** Nhấp đúp dòng ở lưới theo tên (đúng chữ đầu dòng hoặc chứa). */
async function sfEnter(page, name) {
  const r = await visibleLast(sfRows(page).filter({ hasText: name })); if (!r) return false;
  await r.dblclick().catch(() => null); await page.waitForTimeout(2500); return true;
}
async function sfClose(page) {
  await page.keyboard.press('Escape').catch(() => null); await page.waitForTimeout(400);
  for (const sel of ['.e-dialog.e-popup-open .e-dlg-closeicon-btn']) { const b = await visibleLast(page.locator(sel)); if (b) { await b.click().catch(() => null); await page.waitForTimeout(500); } }
}
/** Tạo thư mục ở thư mục hiện tại; trả {ok, toast}. */
async function sfMkdir(page, name) {
  if (!(await sfTool(page, /Thư mục mới/))) return { ok: false, toast: 'không có nút Thư mục mới' };
  await page.waitForTimeout(1200);
  const d = await sfDlg(page); if (!d) return { ok: false, toast: 'không mở dialog Thư mục' };
  await d.locator('input').first().fill(name);
  await d.locator('.e-footer-content button').first().click().catch(() => null);
  await page.waitForTimeout(3000);
  return { ok: true, toast: await toasts(page) };
}
/** Xóa đúng dòng có tên chứa `needle` (BẮT BUỘC chứa RUN_ID — guard chống xóa nhầm). */
async function sfDeleteRow(page, needle) {
  if (!needle || !/QA-AUTOTEST/.test(needle) || !L.RUN_ID || !needle.includes(L.RUN_ID)) throw new Error('guard: needle xóa phải chứa QA-AUTOTEST và RUN_ID — từ chối: ' + needle);
  const r = await visibleLast(sfRows(page).filter({ hasText: needle })); if (!r) return 'không thấy dòng';
  await r.click().catch(() => null); await page.waitForTimeout(800);
  if (!(await sfTool(page, /^\s*Xóa\s*$/))) return 'không có nút Xóa';
  await page.waitForTimeout(1200);
  const d = await sfDlg(page); if (d) { const ok = d.locator('.e-footer-content button').first(); await ok.click().catch(() => null); }
  await page.waitForTimeout(2500);
  return 'đã bấm Xóa';
}

module.exports = { ...L, JSZip, createRun, hygiene, makeDocx, san, FIX, visibleLast, clickText, toasts, toastPoll, sfRows, sfRowNames, sfAddress, sfTreeNames, sfDlg, sfTool, sfOpen, sfEnter, sfClose, sfMkdir, sfDeleteRow, sha };
