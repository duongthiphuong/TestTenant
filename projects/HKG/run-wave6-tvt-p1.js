/**
 * HKG wave 6 · Thư viện tài liệu (sheet 20) — P1. Chạy được: TVT_01 09 23 25 31 40 42 44 45 57 62 63 75 94 109.
 * NOT-RUN có lý do: case dính câu hỏi chưa chốt (PENDING Q-HKG-…) và case [security] (lane chưa được gọi tên).
 * Theo UI thật 12–13/10: gốc «Thư viện cá nhân» không tạo được thư mục → làm trong «Tài liệu của tôi» (đã ghi ở lượt P0).
 *   node --use-system-ca projects/HKG/run-wave6-tvt-p1.js [TVT_01,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const V = (f) => path.join(W.FIX, f);
const INV = (f) => path.join(W.FIX, '..', 'invalid', f);
const SEC = (f) => path.join(W.FIX, '..', 'security', f);

(async () => {
  const R = W.createRun('w6-tvt-p1', { accounts: ['admin_A', 'thanh_vien', 'chu_tri'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const apiW = []; page.on('response', async (r) => { if (r.request().method() !== 'GET' && r.url().includes('/api/DocumentLibrary')) { let b = ''; try { b = (await r.text()).slice(0, 160); } catch (_) {} apiW.push({ s: r.status(), p: new URL(r.url()).pathname.split('/').pop(), b: W.san(b) }); } });

  await W.sfOpen(page);
  const self = { rows: (await W.sfRowNames(page)).length, tree: await W.sfTreeNames(page) };
  const selfOk = self.rows >= 2 && self.tree.some((t) => /Thư viện văn bản/.test(t)) && ['valid_pdf_100KB.pdf', 'valid_docx_50KB.docx'].every((f) => fs.existsSync(V(f)));
  R.FP.selftest = selfOk ? `ĐẠT — ${self.rows} dòng gốc, cây «Thư viện văn bản», fixture có` : `KHÔNG ĐẠT — rows=${self.rows}`;
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a).**'); await browser.close(); process.exit(1); }

  const toPersonal = async (p) => { await W.sfOpen(p); await W.sfEnter(p, 'Thư viện cá nhân'); return W.sfEnter(p, 'Tài liệu của tôi'); };
  const names = (p) => W.sfRowNames(p);
  const nm = (tag, s) => `QA-AUTOTEST ${tag} ${RUN} ${s}`;
  const mkIn = async (p, folder) => { const mk = await W.sfMkdir(p, folder); const ok = await W.sfEnter(p, folder); return { ok, toast: mk.toast }; };
  const upload = async (p, fname, file, mime = 'application/octet-stream') => {
    const buf = typeof file === 'string' ? fs.readFileSync(file) : file;
    await p.locator('.e-filemanager input[type=file]').first().setInputFiles({ name: fname, mimeType: mime, buffer: buf });
    await p.waitForTimeout(5500); const dlg = await W.sfDlg(p); const t = dlg ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 160) : ''; await W.sfClose(p); return t;
  };
  const refresh = async (p) => { await W.sfTool(p, /Làm mới/); await p.waitForTimeout(2200); };
  const pick = async (p, needle) => { const r = await W.visibleLast(W.sfRows(p).filter({ hasText: needle })); if (!r) return false; await r.click().catch(() => null); await p.waitForTimeout(900); return true; };
  const clean = async (tag) => {
    const needle = nm(tag, ''); const base = `QA-AUTOTEST ${tag} ${RUN}`; let msg = '';
    await toPersonal(page);
    for (let i = 0; i < 4; i++) { const hit = (await names(page)).filter((n) => n.includes(base)); if (!hit.length) break; msg += (await W.sfDeleteRow(page, base)) + '; '; await refresh(page); }
    const left = (await names(page)).filter((n) => n.includes(base)).length;
    return `${msg}còn ${left} dòng «${base}…» ở «Tài liệu của tôi» sau dọn (đọc lại bằng duyệt lưới)`;
  };
  const tvc = (id, title, fn) => R.run(id, title, 'P1', async (c) => { const tag = id.replace('HKG_', ''); let out; try { out = await fn(c, tag); } finally { if (!/TVT_(01|09|23|25)$/.test(id)) c.cleanup = (await clean(tag).catch((e) => 'CLEANUP_FAILED: ' + e.message)) + (c.cleanupExtra ? ' · ' + c.cleanupExtra : ''); } return out; });
  const verdict = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });

  // ── TVT_01
  if (want('HKG_TVT_01')) await tvc('HKG_TVT_01', 'admin_A mở «Thư viện tài liệu» từ menu: URL, tiêu đề, cây, cột, ô tìm', async (c) => {
    await page.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
    const menuHas = await page.getByText('Thư viện tài liệu', { exact: true }).count(); const clicked = await W.clickText(page, /^\s*Thư viện tài liệu\s*$/, '.ant-menu-item, a, li, span'); await page.waitForTimeout(4500);
    const url = new URL(page.url()).pathname; const body = await W.bodyText(page); const tree = await W.sfTreeNames(page);
    const cols = ['Tên tài liệu', 'Mô tả', 'Thời gian sửa đổi'].filter((x) => body.includes(x)); const ph = await page.locator('input[placeholder="Tìm kiếm Thư viện văn bản"]').count();
    await c.ev(page, 'buoc3-man-hinh');
    return verdict(menuHas > 0 && clicked && url === '/admin/document-library' && /Thư viện tài liệu/.test(body) && tree.includes('Thư viện cá nhân') && tree.includes('Thư viện dùng chung') && cols.length === 3 && ph > 0, `Menu có mục = ${menuHas > 0}; URL = ${url}; cây = ${tree.join(' | ')}; cột có = ${cols.join(', ')}; ô tìm placeholder đúng = ${ph > 0}.`);
  });
  // ── TVT_09
  if (want('HKG_TVT_09')) await tvc('HKG_TVT_09', 'Nhấp đúp «Thư viện cá nhân» → vào thư viện cá nhân', async (c) => {
    await W.sfOpen(page); const ok = await W.sfEnter(page, 'Thư viện cá nhân'); const rows = await names(page); const tb = await page.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-toolbar-item:not(.e-hidden)')].map((e) => e.innerText.trim()).filter(Boolean));
    await c.ev(page, 'buoc1-trong-thu-vien-ca-nhan');
    const tree = await W.sfTreeNames(page); await W.sfOpen(page); const back = (await names(page)).length;
    await c.ev(page, 'buoc3-ve-goc');
    return verdict(ok && rows.length >= 1 && ['Thư mục mới', 'Tải lên', 'Làm mới'].every((x) => tb.includes(x)) && back === 2, `Vào được = ${ok}; lưới cá nhân ${rows.length} dòng: ${rows.map((r) => r.split(' ').slice(0, 5).join(' ')).join(' | ')}; thanh công cụ: ${tb.join(', ')}; về gốc ${back} dòng. (Lưu ý: bên trong có 4 thư mục hệ thống — xem lượt P0.)`);
  });
  // ── TVT_23
  if (want('HKG_TVT_23')) await tvc('HKG_TVT_23', 'Tạo thư mục tại gốc «Thư viện văn bản» → thông báo chặn', async (c) => {
    await W.sfOpen(page); apiW.length = 0; const before = (await names(page)).length;
    await W.sfTool(page, /Thư mục mới/); await page.waitForTimeout(1500); let dlg = await W.sfDlg(page); let toast = await W.toastPoll(page, 6);
    if (dlg) { await dlg.locator('input').first().fill(nm('TVT_23', 'TM')); await dlg.locator('.e-footer-content button').first().click().catch(() => null); await page.waitForTimeout(2500); toast += ' ' + await W.toastPoll(page, 8); const d2 = await W.sfDlg(page); if (d2) toast += ' | dialog: ' + (await d2.innerText()).replace(/\s+/g, ' ').slice(0, 160); }
    await c.ev(page, 'buoc2-thong-bao'); await W.sfClose(page); const after = await names(page);
    const msg = /Không thể tạo thư mục mới tại đây\. Vui lòng chọn thư mục khác để tạo thư mục mới!/.test(toast);
    return verdict(msg && after.length === before && !after.some((r) => r.includes('TVT_23')), `Dialog mở = ${!!dlg}; thông báo = «${toast.trim().slice(0, 220)}»; lưới gốc ${before}→${after.length} dòng; có thư mục case = ${after.some((r) => r.includes('TVT_23'))}.`);
  });
  // ── TVT_25
  if (want('HKG_TVT_25')) await tvc('HKG_TVT_25', 'Tên thư mục trống → báo, không tạo', async (c) => {
    await toPersonal(page); apiW.length = 0; const n0 = (await names(page)).length;
    await W.sfTool(page, /Thư mục mới/); await page.waitForTimeout(1500); const dlg = await W.sfDlg(page);
    if (!dlg) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở được dialog «Thư mục».' };
    await dlg.locator('.e-footer-content button').first().click(); await page.waitForTimeout(1800);
    const txt = (await W.sfDlg(page).then((d) => (d ? d.innerText() : ''))).replace(/\s+/g, ' ') + ' ' + await W.toasts(page); await c.ev(page, 'buoc2-bao-loi'); const stillOpen = !!(await W.sfDlg(page)); await W.sfClose(page);
    const n1 = (await names(page)).length; const creates = apiW.filter((x) => x.s < 300 && !/"error":\s*null/.test('') && /"action":"create"/.test(x.b));
    return verdict(/Tên tệp hoặc thư mục không được để trống\./.test(txt) && n0 === n1, `Thông báo = «${txt.trim().slice(0, 180)}»; dialog còn mở = ${stillOpen}; số dòng ${n0}→${n1}; request FileOperations ghi: ${apiW.map((x) => x.s).join(',') || 'không'}.`);
  });
  // ── TVT_31
  if (want('HKG_TVT_31')) await tvc('HKG_TVT_31', 'Tên thư mục `..` → không thoát ra ngoài Thư viện cá nhân', async (c) => {
    await toPersonal(page); const A = nm('TVT_31', 'TM-A'); const B = nm('TVT_31', 'TM-B'); const base = (await names(page)).length;
    await W.sfMkdir(page, A); await W.sfEnter(page, A); await W.sfMkdir(page, B); await W.sfEnter(page, B);
    const mk = await W.sfMkdir(page, '..'); const toast = mk.toast; await page.waitForTimeout(1500);
    const dlg = await W.sfDlg(page); const dtxt = dlg ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 160) : ''; await W.sfClose(page);
    const inB = await names(page); const addr = await W.sfAddress(page); const body5xx = /50\d|Internal Server|Exception|stack/i.test(await W.bodyText(page)); await c.ev(page, 'buoc2-sau-tao-hai-cham');
    await W.sfEnter(page, 'Tài liệu của tôi').catch(() => null); await toPersonal(page); const tree = await names(page);
    const hasA = tree.some((r) => r.includes(A)); const extra = tree.filter((r) => r.includes('..')).length;
    return verdict(!body5xx && hasA && extra === 0, `Hành vi khi tạo «..» (ghi nhận, chưa chấm): toast «${toast}» · dialog «${dtxt}» · lưới TM-B sau tạo: ${inB.length} dòng [${inB.map((r) => r.split(' ').slice(0, 2).join(' ')).join('|')}]; đường dẫn: ${addr.join(' › ') || '(không đọc được)'}. Ở «Tài liệu của tôi» ${base}→${tree.length} dòng; TM-A còn = ${hasA}; dòng chứa «..» ngoài TM = ${extra}; có 5xx/stack = ${body5xx}. (Quy tắc dọn: không chọn dòng «..» để xóa.)`);
  });
  // ── TVT_40
  if (want('HKG_TVT_40')) await tvc('HKG_TVT_40', 'Chọn 3 tệp hợp lệ một lần → đủ 3 tệp ở lưới', async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await mkIn(page, f); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục — chặn bởi TVT_21.' };
    apiW.length = 0; const files = [['A.pdf', 'valid_pdf_100KB.pdf', 'application/pdf'], ['B.docx', 'valid_docx_50KB.docx', 'application/octet-stream'], ['C.png', 'valid_png_500KB.png', 'image/png']].map(([s, src, mime]) => ({ name: nm(tag, s), mimeType: mime, buffer: fs.readFileSync(V(src)) }));
    await page.locator('.e-filemanager input[type=file]').first().setInputFiles(files); await page.waitForTimeout(8000);
    const dlg = await W.sfDlg(page); const dtxt = dlg ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 260) : ''; await c.ev(page, 'buoc2-dialog'); await W.sfClose(page); await refresh(page);
    const rows = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`)); await c.ev(page, 'buoc3-luoi');
    return verdict(rows.length === 3 && files.every((x) => rows.some((r) => r.includes(x.name))), `Dialog: «${dtxt}»; lưới sau tải = ${rows.length} dòng; request tải lên: ${apiW.filter((x) => /Upload/i.test(x.p)).map((x) => x.s).join(',') || 'xem FileOperations ' + apiW.map((x) => x.s).join(',')}.`);
  });
  // ── TVT_42
  if (want('HKG_TVT_42')) await tvc('HKG_TVT_42', 'Từng đuôi trong accept → đều tải lên được, tên đúng', async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await mkIn(page, f); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục.' };
    const map = { doc: 'valid_doc_50KB.doc', docx: 'valid_docx_50KB.docx', txt: 'valid_txt_1KB.txt', pdf: 'valid_pdf_100KB.pdf', xls: 'valid_xls_50KB.xls', xlsx: 'valid_xlsx_50KB.xlsx', ppt: 'valid_ppt_50KB.ppt', pptx: 'valid_pptx_50KB.pptx', jpg: 'valid_jpg_500KB.jpg', jpeg: 'valid_jpeg_500KB.jpeg', png: 'valid_png_500KB.png' };
    const out = {}; for (const [ext, src] of Object.entries(map)) { out[ext] = await upload(page, nm(tag, `${ext}.${ext}`), V(src)); }
    const zip = await W.makeDocx('zip'); out.zip = await upload(page, nm(tag, 'zip.zip'), zip, 'application/zip');
    await refresh(page); const rows = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`)); await c.ev(page, 'luoi-cuoi');
    const miss = Object.keys(out).filter((e) => !rows.some((r) => r.includes(nm(tag, `${e}.${e}`))));
    return verdict(!miss.length, `Tải ${Object.keys(out).length} đuôi; lưới có ${rows.length} dòng; đuôi KHÔNG lên: ${miss.join(', ') || 'không'}${miss.length ? ' · chữ báo: ' + miss.map((e) => e + '=«' + out[e] + '»').join(' ; ') : ''}. (Tệp .zip là bản tổng hợp tự sinh: nội dung không phải zip thật — chỉ kiểm đuôi; TC dùng zip thật nếu có.)`);
  });
  // ── TVT_44 / 45
  for (const [id, tag, file, label] of [['HKG_TVT_44', 'TVT_44', INV('invalid_exe_10KB.exe'), 'Tệp .exe'], ['HKG_TVT_45', 'TVT_45', SEC('security_double_ext_hoa-don.pdf.exe'), 'Tệp hai đuôi .pdf.exe']]) if (want(id)) await tvc(id, `${label} → bị chặn «Loại tệp không được phép»`, async (c) => {
    if (!fs.existsSync(file)) return { status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu fixture ' + path.basename(file) };
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await mkIn(page, f); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục.' };
    apiW.length = 0; const fname = nm(tag, id === 'HKG_TVT_44' ? 'x.exe' : 'Hóa đơn.pdf.exe'); const t = await upload(page, fname, file); const tt = t + ' ' + await W.toasts(page); await c.ev(page, 'buoc2-thong-bao');
    await refresh(page); const rows = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`)); const up = apiW.filter((x) => /Upload/i.test(x.p) && x.s < 300);
    return verdict(/Loại tệp không được phép/.test(tt) && !rows.length && !up.length, `Thông báo = «${tt.trim().slice(0, 160)}»; request tải lên 2xx = ${up.length}; dòng tệp ở lưới = ${rows.length}.`);
  });
  // ── TVT_57
  if (want('HKG_TVT_57')) await tvc('HKG_TVT_57', 'Chọn 1 tệp → «Tải xuống» → đúng tên, đúng kích thước', async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await mkIn(page, f); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục.' };
    const fname = nm(tag, 'Tải.pdf'); await upload(page, fname, V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(page);
    if (!(await pick(page, fname))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không thấy dòng tệp sau tải lên.' };
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 25000 }).catch(() => null), W.sfTool(page, /^\s*Tải xuống\s*$/)]);
    await c.ev(page, 'buoc2-sau-tai-xuong'); if (!d) return verdict(false, 'Không có sự kiện tải về sau khi bấm «Tải xuống».');
    const p = await d.path(); const got = fs.readFileSync(p); const src = fs.readFileSync(V('valid_pdf_100KB.pdf'));
    return verdict(d.suggestedFilename() === fname && Buffer.compare(got, src) === 0 && got.slice(0, 4).toString() === '%PDF', `Tên tải về = «${d.suggestedFilename()}»; ${got.length} B vs nguồn ${src.length} B; giống từng byte = ${Buffer.compare(got, src) === 0}; đầu tệp = ${got.slice(0, 4).toString()}.`);
  });
  // ── TVT_62
  if (want('HKG_TVT_62')) await tvc('HKG_TVT_62', 'Đổi tên tệp → dialog điền sẵn → lưới đổi tên, F5 giữ, tải đúng tên mới', async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await mkIn(page, f); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục.' };
    const oldN = nm(tag, 'Cũ.pdf'); const newN = nm(tag, 'Mới.pdf'); await upload(page, oldN, V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(page);
    await pick(page, oldN); apiW.length = 0; if (!(await W.sfTool(page, /^\s*Đổi tên\s*$/))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không có nút «Đổi tên» khi chọn tệp.' };
    await page.waitForTimeout(1500); const dlg = await W.sfDlg(page); const pre = dlg ? await dlg.locator('input').first().inputValue().catch(() => '') : null; await c.ev(page, 'buoc2-dialog-doi-ten');
    if (!dlg) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở dialog đổi tên (Spec mismatch R-75).' };
    await dlg.locator('input').first().fill(newN); await dlg.locator('.e-footer-content button').first().click(); await page.waitForTimeout(3000);
    const w = apiW.map((x) => x.s + ' ' + x.b.slice(0, 60)); await refresh(page); const rows1 = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`));
    await toPersonal(page); await W.sfEnter(page, f); const rows2 = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`)); await c.ev(page, 'buoc4-sau-F5');
    await pick(page, newN); const [d] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }).catch(() => null), W.sfTool(page, /^\s*Tải xuống\s*$/)]);
    const dn = d ? d.suggestedFilename() : null; const size = d ? fs.statSync(await d.path()).size : null;
    return verdict(pre === oldN && rows1.some((r) => r.includes('Mới.pdf')) && !rows1.some((r) => r.includes('Cũ.pdf')) && rows2.some((r) => r.includes('Mới.pdf')) && dn === newN, `Ô điền sẵn = «${pre}»; request: ${w.join(' ; ')}; lưới sau đổi: ${rows1.length} dòng (có Mới = ${rows1.some((r) => r.includes('Mới.pdf'))}, còn Cũ = ${rows1.some((r) => r.includes('Cũ.pdf'))}); sau F5 còn Mới = ${rows2.some((r) => r.includes('Mới.pdf'))}; tải về tên «${dn}», ${size} B.`);
  });
  // ── TVT_63
  if (want('HKG_TVT_63')) await tvc('HKG_TVT_63', 'Đổi tên thư mục có 1 tệp → tên mới ở lưới và cây; tệp còn nguyên', async (c, tag) => {
    await toPersonal(page); const oldF = nm(tag, 'Cũ'); const newF = nm(tag, 'Mới'); const mk = await mkIn(page, oldF); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục.' };
    const inner = nm(tag, 'Bên trong.pdf'); await upload(page, inner, V('valid_pdf_100KB.pdf'), 'application/pdf');
    await toPersonal(page); await pick(page, oldF); if (!(await W.sfTool(page, /^\s*Đổi tên\s*$/))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không có nút «Đổi tên» khi chọn thư mục.' };
    await page.waitForTimeout(1500); const dlg = await W.sfDlg(page); if (!dlg) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không mở dialog đổi tên.' };
    await dlg.locator('input').first().fill(newF); await dlg.locator('.e-footer-content button').first().click(); await page.waitForTimeout(3000); await refresh(page);
    const rows = await names(page); await page.locator('.e-filemanager .e-treeview li').filter({ hasText: 'Tài liệu của tôi' }).first().locator('.e-icon-expandable').first().click().catch(() => null); await page.waitForTimeout(1500);
    const tree = await W.sfTreeNames(page); await c.ev(page, 'buoc2-luoi-cay'); const entered = await W.sfEnter(page, newF); const inside = await names(page); await c.ev(page, 'buoc3-ben-trong');
    return verdict(rows.some((r) => r.includes(newF)) && !rows.some((r) => r.includes(oldF)) && tree.some((t) => t.includes(newF)) && inside.some((r) => r.includes('Bên trong.pdf')), `Lưới có tên mới = ${rows.some((r) => r.includes(newF))}, còn tên cũ = ${rows.some((r) => r.includes(oldF))}; cây có tên mới = ${tree.some((t) => t.includes(newF))}; vào lại được = ${entered}, tệp bên trong còn = ${inside.some((r) => r.includes('Bên trong.pdf'))}.`);
  });
  // ── TVT_75
  if (want('HKG_TVT_75')) await tvc('HKG_TVT_75', 'Tìm tên đầy đủ một tệp + Enter → chỉ dòng đó, có cột «Đường dẫn»', async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await mkIn(page, f); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục.' };
    const a = nm(tag, 'Tìm A.pdf'); const b = nm(tag, 'Tìm B.docx'); await upload(page, a, V('valid_pdf_100KB.pdf'), 'application/pdf'); await upload(page, b, V('valid_docx_50KB.docx')); await refresh(page);
    const n0 = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`)).length;
    const s = page.locator('.e-filemanager input[placeholder*="Tìm"]').first(); await s.fill(a); await s.press('Enter'); await page.waitForTimeout(3000);
    const rows = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`)); const body = await W.bodyText(page); await c.ev(page, 'buoc2-ket-qua-tim');
    return verdict(n0 === 2 && rows.length === 1 && rows[0].includes('Tìm A.pdf') && /Đường dẫn/.test(body), `Trước tìm ${n0} dòng; sau tìm ${rows.length} dòng: «${rows.join(' | ')}»; có cột «Đường dẫn» = ${/Đường dẫn/.test(body)}.`);
  });
  // ── TVT_94
  if (want('HKG_TVT_94')) await tvc('HKG_TVT_94', 'thanh_vien (không được chia sẻ) không thấy tệp admin_A', async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await mkIn(page, f); if (!mk.ok) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không tạo/vào được thư mục.' };
    await upload(page, nm(tag, 'Không cho.pdf'), V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(page);
    // Bước chia sẻ cho chu_tri là điều kiện nền của case; popup Chia sẻ chưa chốt (Q-HKG-… PENDING ở TVT_92) → chỉ chia sẻ nếu popup có ô chọn người rõ ràng.
    await pick(page, nm(tag, 'Không cho.pdf')); const shared = await W.sfTool(page, /Chia sẻ tài liệu/); await page.waitForTimeout(2000); const dlg = await W.sfDlg(page); const dtxt = dlg ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 200) : '(không mở popup)'; await c.ev(page, 'buoc1-popup-chia-se'); await W.sfClose(page);
    const tv = await W.login(browser, 'thanh_vien'); const seen = []; try {
      await toPersonal(tv.page); seen.push(...(await names(tv.page)).filter((r) => r.includes(RUN)));
      await W.sfOpen(tv.page); await W.sfEnter(tv.page, 'Thư viện dùng chung'); seen.push(...(await names(tv.page)).filter((r) => r.includes(RUN)));
      const s = tv.page.locator('.e-filemanager input[placeholder*="Tìm"]').first(); await s.fill(RUN); await s.press('Enter'); await tv.page.waitForTimeout(3000); const t = await W.bodyText(tv.page); if (!/Không có kết quả/.test(t)) seen.push('(ô tìm có kết quả)'); await c.ev(tv.page, 'buoc2-thanh_vien-tim');
    } finally { await tv.ctx.close(); }
    return verdict(!seen.length, `Chia sẻ cho chu_tri: popup «${dtxt}» (bước này chưa chốt — Q-HKG liên quan TVT_92, KHÔNG xác nhận chia sẻ, nên đây là kiểm cách ly chưa chia sẻ). thanh_vien thấy dữ liệu case: ${seen.join(' | ') || 'không'}.`);
  });
  // ── TVT_109
  if (want('HKG_TVT_109')) await tvc('HKG_TVT_109', 'thanh_vien tạo thư mục + tệp → admin_A không thấy ở lưới và ô tìm', async (c, tag) => {
    const tv = await W.login(browser, 'thanh_vien'); const f = nm(tag, 'TM'); const fn = nm(tag, 'Của cán bộ.pdf'); let res;
    try {
      await toPersonal(tv.page); const mk = await W.sfMkdir(tv.page, f); if (!(await W.sfEnter(tv.page, f))) return { status: 'BLOCKED', cause: 'FEATURE', actual: `thanh_vien không tạo được thư mục (toast «${mk.toast}»).` };
      await upload(tv.page, fn, V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(tv.page);
      const own = (await names(tv.page)).some((r) => r.includes(fn)); const s = tv.page.locator('.e-filemanager input[placeholder*="Tìm"]').first(); await s.fill(fn); await s.press('Enter'); await tv.page.waitForTimeout(2500); const ownFind = (await names(tv.page)).some((r) => r.includes(fn)); await c.ev(tv.page, 'buoc1-thanh_vien');
      await toPersonal(page); const adminRows = (await names(page)).filter((r) => r.includes(RUN) && r.includes(tag)); const s2 = page.locator('.e-filemanager input[placeholder*="Tìm"]').first(); await s2.fill(`${tag} ${RUN}`); await s2.press('Enter'); await page.waitForTimeout(2500); const adminFind = (await names(page)).filter((r) => r.includes(tag) && r.includes(RUN)); await c.ev(page, 'buoc3-admin');
      res = verdict(own && adminRows.length === 0 && adminFind.length === 0, `thanh_vien thấy tệp của mình = ${own}, tìm ra = ${ownFind}; admin_A thấy ở «Tài liệu của tôi» = ${adminRows.length} dòng, tìm ra = ${adminFind.length} dòng. [PENDING Q-HKG-229: vế «admin_A xem được thư viện cá nhân của người khác» chỉ chép nguyên văn, không chấm.]`);
    } finally {
      // dọn bằng chính thanh_vien (thư viện cá nhân của thanh_vien chỉ họ thấy)
      await toPersonal(tv.page); let msg = ''; for (let i = 0; i < 3; i++) { if (!(await names(tv.page)).some((r) => r.includes(`${tag} ${RUN}`))) break; msg += await W.sfDeleteRow(tv.page, `QA-AUTOTEST ${tag} ${RUN}`) + '; '; await refresh(tv.page); }
      c.cleanupExtra = `thanh_vien: ${msg}còn ${(await names(tv.page)).filter((r) => r.includes(`${tag} ${RUN}`)).length} dòng sau dọn`; await tv.ctx.close().catch(() => null);
    }
    return res;
  });

  // ── NOT-RUN có lý do (không thao tác UI, không đoán)
  const pend = { TVT_03: 'Q-HKG (quyền Duyệt/Hủy duyệt của thanh_vien)', TVT_33: 'Q-HKG (trùng tên thư mục)', TVT_54: 'Q-HKG (tải trùng tên)', TVT_65: 'Q-HKG (đổi tên trùng)', TVT_66: 'Q-HKG (đổi đuôi .exe)', TVT_68: 'Q-HKG (đổi tên/xóa dòng gốc)', TVT_69: 'Q-HKG (xóa tệp)', TVT_73: 'Q-HKG (xóa thư mục có tệp)', TVT_83: 'Q-HKG (Đưa vào thư viện chung)', TVT_88: 'Q-HKG (thanh_vien Duyệt)', TVT_91: 'Q-HKG (thanh_vien sửa/xóa ở dùng chung)', TVT_92: 'Q-HKG (popup Chia sẻ)', TVT_93: 'Q-HKG (chu_tri nhận chia sẻ)' };
  for (const [k, q] of Object.entries(pend)) if (want('HKG_' + k)) R.results.push({ id: 'HKG_' + k, title: '(TC dính câu hỏi chưa chốt)', priority: 'P1', status: 'NOT-RUN', cause: 'SPEC', actual: `Kỳ vọng còn [PENDING] ${q} — TC yêu cầu «ghi nhận» hành vi, chưa chấm được (K-01). Chưa thao tác UI trong lượt này; cần QA/PO chốt hoặc cho chạy ở chế độ chỉ-ghi-nhận.`, evidence: [] });
  for (const k of ['TVT_100', 'TVT_101', 'TVT_105', 'TVT_106']) if (want('HKG_' + k)) R.results.push({ id: 'HKG_' + k, title: '[security]', priority: 'P1', status: 'NOT-RUN', cause: 'GATE', actual: 'Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng Phase 5.5).', evidence: [] });
  for (const r of R.results) if (r.cleanupExtra) r.cleanup = (r.cleanup || '') + ' · ' + r.cleanupExtra;
  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
  R.write(); await browser.close(); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
