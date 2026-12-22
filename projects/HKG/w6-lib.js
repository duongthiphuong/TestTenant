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
const sha = () => { try { return execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..') }).toString().trim(); } catch (_) { return 'b0158ee'; } };

/** Khung chạy: `const R = createRun('w6-p0')`; `await R.run(id, title, async (c) => {...; return {status, actual}})`. */
function createRun(label, { accounts = [] } = {}) {
  require('../../shared/measurement-integrity/selftest');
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
    if(res.cause)r.blockedCause=res.cause;results.push(r); R.write();
    if(/CLEANUP_FAILED/.test(r.cleanup||'')){FP.finished=new Date().toISOString();R.write('Dừng vì cleanup chưa được xác minh.');throw Error('CLEANUP_FAILED');}
    if(results.length%10===0)for(const cause of ['ENV','TOOL','DATA','ACCOUNT','SPEC','FEATURE'])if(results.filter(x=>x.status==='BLOCKED'&&x.blockedCause===cause).length/results.length>0.30){FP.finished=new Date().toISOString();R.write('Ngắt mạch BLOCKED '+cause);throw Error('Ngắt mạch BLOCKED '+cause);}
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
// Không lấy [role=alert] toàn trang — switch «Gửi Email thông báo…» cũng role=alert → nhiễu toastPoll (GME_96).
const toasts = (page) => page.evaluate(() => {
  const noise = /Gửi Email thông báo|Tự động gửi email đến người tham dự|Cấu hình nâng cao/i;
  return [...new Set([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,.e-toast,.ant-form-item-explain-error')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t && !noise.test(t)))].join(' | ');
});
async function toastPoll(page, n = 14, step = 250) { let t = ''; for (let i = 0; i < n; i++) { await page.waitForTimeout(step); const x = await toasts(page); if (x && !t.includes(x)) t += (t ? ' | ' : '') + x; } return t; }

// ───── Syncfusion FileManager (Thư viện tài liệu) ─────
const sfRows = (page) => page.locator('.e-filemanager .e-row');
const sfRowNames = (page) => page.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-row')].filter((r) => r.getClientRects().length).map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
const sfAddress = (page) => page.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-address-list-item')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const sfTreeNames = (page) => page.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-treeview .e-list-text')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const sfDlg = (page) => visibleLast(page.locator('.e-dialog.e-popup-open'));
const sfTool=async(page,re)=>{const item=await visibleLast(page.locator('.e-filemanager .e-toolbar-item:not(.e-hidden)').filter({hasText:re}));if(!item)return false;const cl=await item.getAttribute('class')||'';if(/e-overlay|e-disabled/.test(cl)||(await item.getAttribute('aria-disabled'))==='true')return false;const b=await visibleLast(item.locator('button,[role=button]'));await(b||item).click({timeout:10000});return true;};
// FileManager nhớ thư mục lần trước (quan sát 13/10) → luôn bấm nút gốc «Thư viện văn bản» ở cây để về gốc thật.
async function sfState(page){return page.evaluate(()=>{const fm=[...document.querySelectorAll('.e-filemanager')].flatMap(e=>e.ej2_instances||[]).find(x=>typeof x.path==='string');const records=[...document.querySelectorAll('.e-filemanager .e-grid')].filter(e=>e.getClientRects().length).flatMap(e=>(e.ej2_instances||[]).flatMap(x=>typeof x.getCurrentViewRecords==='function'?x.getCurrentViewRecords():[]));return {path:fm?.path,names:fm?.pathNames||[],records:records.map(x=>({name:x.name,id:x.id,path:x.path,isFile:x.isFile,size:x.size}))};});}
async function sfOpen(page){await page.goto(L.BASE+'/admin/document-library',{waitUntil:'networkidle',timeout:60000});await page.waitForSelector('.e-filemanager',{timeout:30000});const isRoot=x=>x.path==='/'&&['Thư viện cá nhân','Thư viện dùng chung'].every(n=>x.records.some(r=>r.name===n));let state=await sfState(page);if(!isRoot(state)){const label=page.getByText('Thư viện văn bản',{exact:true}).first();const full=label.locator('xpath=ancestor::li[1]').locator(':scope > .e-fullrow');if(await full.count())await full.click({timeout:10000});else await label.click({force:true,timeout:10000});}for(let i=0;i<30;i++){state=await sfState(page);if(isRoot(state))return state;await page.waitForTimeout(300);}throw Error('TOOL: không xác minh được thư mục gốc FileManager, path='+state.path);}
/** Nhấp đúp dòng ở lưới theo tên (đúng chữ đầu dòng hoặc chứa). */
async function sfEnter(page,name){const before=await sfState(page),records=before.records.filter(x=>x.name===name&&!x.isFile);if(!records.length)return false;if(records.length!==1)throw Error('TOOL: tên thư mục không duy nhất, cần chọn ID: '+name);let row=sfRows(page).filter({has:page.getByText(name,{exact:true})});if(await row.count()!==1)row=sfRows(page).filter({hasText:name});const visible=await visibleLast(row);if(!visible)return false;const pending=page.waitForResponse(r=>{if(r.request().method()!=='POST'||!r.url().includes('/api/DocumentLibrary/FileOperations'))return false;try{const b=JSON.parse(r.request().postData()||'{}');return b.action==='read'&&(String(b.path||'').includes(records[0].id)||(b.data||[]).some(x=>x.id===records[0].id));}catch{return false;}},{timeout:20000});await visible.dblclick({timeout:15000});const response=await pending,data=await response.json();if(response.status()!==200||data.error)throw Error('TOOL: đọc thư mục không thành công');const wanted=(data.files||[]).map(x=>x.id||x.name).sort().join('|');for(let i=0;i<40;i++){const after=await sfState(page),last=after.names.at(-1)||'',shown=after.records.map(x=>x.id||x.name).sort().join('|');if(after.path!==before.path&&(String(last).trim()===name.trim()||after.path.endsWith('/'+records[0].id+'/'))&&shown===wanted)return true;await page.waitForTimeout(200);}throw Error('TOOL: path đổi nhưng lưới chưa khớp response đúng thư mục: '+name);}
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
  await r.click({timeout:10000}); await page.waitForTimeout(400);
  if (!(await sfTool(page, /^\s*Xóa\s*$/))) return 'không có nút Xóa';
  await page.waitForTimeout(1200);
  const d = await sfDlg(page); if (d) { const ok = d.locator('.e-footer-content button').first(); await ok.click().catch(() => null); }
  await page.waitForTimeout(2500);
  return 'đã bấm Xóa';
}

module.exports = { ...L, JSZip, createRun, hygiene, makeDocx, san, FIX, visibleLast, clickText, toasts, toastPoll, sfRows, sfRowNames, sfAddress, sfTreeNames, sfDlg, sfTool, sfState, sfOpen, sfEnter, sfClose, sfMkdir, sfDeleteRow, sha };
