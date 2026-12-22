/**
 * HKG wave 6 · Thư viện tài liệu (sheet 20) — chạy case P0 / P1 đã tự động hoá được. Nguồn: tc-data/tvt*.js.
 * Dữ liệu tự sinh QA-AUTOTEST TVT_xx <RUN_ID>; dọn sau từng case + đọc lại (D-01/D-02), guard xóa theo RUN_ID.
 *   node --use-system-ca projects/HKG/run-wave6-tvt.js [TVT_04,TVT_21,...]
 */
const path = require('path');
const fs = require('fs');
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const PDF = path.join(W.FIX, 'valid_pdf_100KB.pdf');

(async () => {
  const R = W.createRun('w6-tvt', { accounts: ['admin_A', 'thanh_vien'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A');
  R.FP.bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const page = adm.page;
  const RUN = W.RUN_ID;
  const apiWrites = [];
  page.on('response', async (r) => { if (r.request().method() !== 'GET' && r.url().includes('/api/DocumentLibrary')) { let b = ''; try { b = (await r.text()).slice(0, 200); } catch (_) {} apiWrites.push({ s: r.status(), p: new URL(r.url()).pathname, b: W.san(b) }); } });

  // ── E-01a: dụng cụ đo tự chứng minh — selector chính phải bắt được phần tử trên UI hiện tại ──
  await W.sfOpen(page);
  const self = { rows: (await W.sfRowNames(page)).length, tree: await W.sfTreeNames(page) };
  const selfOk = self.rows >= 2 && self.tree.some((t) => /Thư viện văn bản/.test(t));
  R.FP.selftest = selfOk ? `ĐẠT — bắt được ${self.rows} dòng lưới + cây «Thư viện văn bản»` : `KHÔNG ĐẠT — rows=${self.rows} tree=${self.tree.join('|')}`;
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt — không chạy batch (E-01a).**'); await browser.close(); process.exit(1); }

  // Quan sát 12/10: gốc «Thư viện cá nhân» chỉ có 4 thư mục hệ thống; «Thư mục mới» ở gốc không mở dialog, ở «Tài liệu của tôi» mở được → case làm theo UI thật (R-75), ghi lệch vào báo cáo.
  const toPersonal = async (p) => { await W.sfOpen(p); await W.sfEnter(p, 'Thư viện cá nhân'); return W.sfEnter(p, 'Tài liệu của tôi'); };
  const dirty = []; // thư mục/tệp đã tạo, để sweeper theo RUN_ID
  const cleanLib = async (tag) => {
    // Dọn bằng duyệt lưới: vào Thư viện cá nhân, xóa đúng dòng chứa `QA-AUTOTEST <tag> <RUN>`; đọc lại.
    const needle = `QA-AUTOTEST ${tag} ${RUN}`;
    await toPersonal(page);
    let msg = '';
    for (let i = 0; i < 3; i++) {
      const names = (await W.sfRowNames(page)).filter((n) => n.includes(needle));
      if (!names.length) break;
      msg += await W.sfDeleteRow(page, needle) + '; ';
      await W.sfTool(page, /Làm mới/); await page.waitForTimeout(2000);
    }
    const left = (await W.sfRowNames(page)).filter((n) => n.includes(needle)).length;
    return `${msg}còn ${left} dòng «${needle}» ở Thư viện cá nhân sau dọn (đọc lại bằng duyệt lưới)`;
  };

  // ───── HKG_TVT_04 · chưa đăng nhập mở thẳng /admin/document-library (P0) ─────
  if (want('HKG_TVT_04')) await R.run('HKG_TVT_04', 'Chưa đăng nhập mở /admin/document-library → về /auth/login, không FileOperations', 'P0', async (c) => {
    const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage(); const calls = [];
    p.on('response', (r) => { if (r.url().includes('/api/DocumentLibrary')) calls.push(`${r.request().method()} ${new URL(r.url()).pathname} ${r.status()}`); });
    await p.goto(W.BASE + '/admin/document-library', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(4000);
    const u1 = new URL(p.url()).pathname; const hasGrid = await p.locator('.e-filemanager .e-row').count();
    await c.ev(p, 'buoc1-url-sau-mo');
    await p.goBack().catch(() => null); await p.waitForTimeout(3500);
    const u2 = new URL(p.url()).pathname; const hasGrid2 = await p.locator('.e-filemanager .e-row').count();
    await c.ev(p, 'buoc3-sau-back');
    await ctx.close();
    const ok = /\/(auth\/login|Account\/Login)/i.test(u1) && !hasGrid && !calls.length && !hasGrid2;
    return { status: ok ? 'PASS' : 'FAIL', actual: `(Quan sát: trang đăng nhập thật là /Account/Login — TC ghi /auth/login, lệch chữ trong TC, không lệch hành vi.) Bước 1: URL = ${u1}, lưới=${hasGrid}; request DocumentLibrary: ${calls.join(' ; ') || 'không có'}. Sau Back: URL = ${u2}, lưới=${hasGrid2}.` };
  });

  // ───── HKG_TVT_21 · tạo thư mục trong Thư viện cá nhân (P0) ─────
  if (want('HKG_TVT_21')) await R.run('HKG_TVT_21', 'Tạo thư mục trong Thư viện cá nhân → hiện ở lưới và cây; F5 vẫn còn', 'P0', async (c) => {
    const name = `QA-AUTOTEST TVT_21 ${RUN} TM`; apiWrites.length = 0;
    await W.sfOpen(page);
    const e1 = await toPersonal(page); const addr = await W.sfAddress(page);
    const mk = await W.sfMkdir(page, name);
    await page.waitForTimeout(1500);
    const rows = await W.sfRowNames(page); const inGrid = rows.find((r) => r.includes(name));
    await page.locator('.e-filemanager .e-treeview li').filter({ hasText: 'Tài liệu của tôi' }).first().locator('.e-icon-expandable').first().click().catch(() => null); await page.waitForTimeout(1800);
    const tree = (await W.sfTreeNames(page)).some((t) => t.includes(name));
    await c.ev(page, 'buoc3-sau-tao');
    const w = apiWrites.filter((x) => /FileOperations/.test(x.p));
    await toPersonal(page);
    const after = (await W.sfRowNames(page)).find((r) => r.includes(name));
    await c.ev(page, 'buoc5-sau-F5');
    c.cleanup = await W.sfOpen(page).then(() => cleanLib('TVT_21'));
    const actual = `(Lệch TC, theo UI thật: gốc «Thư viện cá nhân» không mở dialog «Thư mục mới»; tạo trong «Tài liệu của tôi» và cây hiện thư mục dưới nút đó, không dưới «Thư viện cá nhân» trực tiếp.) Địa chỉ: ${addr.join(' › ')} (vào được: ${e1}). Sau Tạo: dòng lưới = «${inGrid || 'KHÔNG THẤY'}»; cây trái có thư mục = ${tree}; toast = «${mk.toast}». FileOperations: ${w.map((x) => x.s).join(',') || 'không thấy request'} ${w[0] ? w[0].b.slice(0, 80) : ''}. Sau F5 còn = ${!!after}.`;
    const ok = !!inGrid && tree && !!after && w.length && w.every((x) => x.s < 300);
    return { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại', actual };
  });

  // ───── HKG_TVT_38 · tải 1 PDF 100KB vào thư mục QA (P0) ─────
  if (want('HKG_TVT_38')) await R.run('HKG_TVT_38', 'Tải 1 PDF 100KB vào thư mục QA trong Thư viện cá nhân', 'P0', async (c) => {
    const folder = `QA-AUTOTEST TVT_38 ${RUN} TM`; const fname = `QA-AUTOTEST TVT_38 ${RUN} Tài liệu.pdf`; apiWrites.length = 0;
    await toPersonal(page);
    const mk = await W.sfMkdir(page, folder);
    if (!(await W.sfEnter(page, folder))) return { status: 'BLOCKED', cause: 'FEATURE', actual: `Không tạo / vào được thư mục (toast «${mk.toast}») — chặn bởi HKG_TVT_21 (R-55).` };
    const addr = await W.sfAddress(page); const emptyGrid = (await W.sfRowNames(page)).length;
    const fi = page.locator('.e-filemanager input[type=file]'); const accept = await fi.first().getAttribute('accept').catch(() => null);
    await fi.first().setInputFiles({ name: fname, mimeType: 'application/pdf', buffer: fs.readFileSync(PDF) });
    await page.waitForTimeout(6000);
    const dlg = await W.sfDlg(page); const dlgText = dlg ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 200) : '(không có dialog)';
    await c.ev(page, 'buoc3-dialog-tai-len');
    await W.sfClose(page); await W.sfTool(page, /Làm mới/); await page.waitForTimeout(2500);
    const inGrid = (await W.sfRowNames(page)).find((r) => r.includes(fname));
    await c.ev(page, 'buoc4-luoi-sau-tai');
    const up = apiWrites.filter((x) => !/FileOperations/.test(x.p) || /Upload|upload/.test(x.p));
    await toPersonal(page); await W.sfEnter(page, folder);
    const after = (await W.sfRowNames(page)).find((r) => r.includes(fname));
    await c.ev(page, 'buoc5-sau-F5');
    c.cleanup = await cleanLib('TVT_38');
    const ok = !!inGrid && !!after;
    return { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại', actual: `Địa chỉ: ${addr.join(' › ')}; lưới ban đầu ${emptyGrid} dòng; accept=${accept}. Dialog: «${dlgText}». Dòng tệp ở lưới = «${inGrid || 'KHÔNG THẤY'}»; request ghi: ${apiWrites.map((x) => x.p.split('/').pop() + ':' + x.s).join(', ') || 'không'}. Sau F5 còn = ${!!after}.` };
  });

  // ───── HKG_TVT_06 · cách ly Thư viện cá nhân admin_A ↔ thanh_vien (P0) ─────
  if (want('HKG_TVT_06')) await R.run('HKG_TVT_06', 'Cách ly Thư viện cá nhân: thư mục/tệp admin_A không hiện với thanh_vien', 'P0', async (c) => {
    const folder = `QA-AUTOTEST TVT_06 ${RUN} TM`; const fname = `QA-AUTOTEST TVT_06 ${RUN} Riêng.pdf`;
    const tv = await W.login(browser, 'thanh_vien');
    // mốc: lưới Thư viện cá nhân của thanh_vien trước lô
    await toPersonal(tv.page); const mocTv = await W.sfRowNames(tv.page);
    await toPersonal(page);
    const mk = await W.sfMkdir(page, folder);
    if (!(await W.sfEnter(page, folder))) { await tv.ctx.close(); return { status: 'BLOCKED', cause: 'FEATURE', actual: `Không dựng được thư mục ở admin_A (toast «${mk.toast}») — chặn bởi TVT_21 (R-55).` }; }
    await page.locator('.e-filemanager input[type=file]').first().setInputFiles({ name: fname, mimeType: 'application/pdf', buffer: fs.readFileSync(PDF) });
    await page.waitForTimeout(6000); await W.sfClose(page); await W.sfTool(page, /Làm mới/); await page.waitForTimeout(2000);
    const adminHas = (await W.sfRowNames(page)).some((r) => r.includes(fname));
    await toPersonal(page);
    const adminRoot = (await W.sfRowNames(page)).some((r) => r.includes(folder));
    await c.ev(page, 'buoc3-admin-thay-thu-muc');
    // search phía admin (gốc cá nhân)
    const search = async (p, q) => { const s = p.locator('.e-filemanager input[placeholder*="Tìm"]').first(); await s.fill(q); await s.press('Enter'); await p.waitForTimeout(3000); return p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); };
    const adminSearch = await search(page, `TVT_06 ${RUN}`); const adminFind = adminSearch.includes(fname) || adminSearch.includes(folder);
    // thanh_vien
    await toPersonal(tv.page);
    const tvRows = await W.sfRowNames(tv.page); const tvLeak = tvRows.some((r) => r.includes(`TVT_06 ${RUN}`));
    await c.ev(tv.page, 'buoc4-thanh_vien-luoi');
    const tvS1 = await search(tv.page, `TVT_06 ${RUN}`); const leak1 = tvS1.includes(`TVT_06 ${RUN} `) && !/Không có kết quả/.test(tvS1);
    await c.ev(tv.page, 'buoc5-thanh_vien-tim');
    await W.sfOpen(tv.page); const tvS2 = await search(tv.page, `TVT_06 ${RUN}`); const leak2 = /TVT_06 \d+ (TM|Riêng)/.test(tvS2) && !/Không có kết quả/.test(tvS2);
    await c.ev(tv.page, 'buoc6-thanh_vien-tim-goc');
    await tv.ctx.close();
    c.cleanup = await cleanLib('TVT_06');
    const leaked = tvLeak || leak1 || leak2;
    const note = `Dựng: admin_A thấy tệp trong thư mục = ${adminHas}, thư mục ở gốc cá nhân = ${adminRoot}, tìm bằng ô tìm = ${adminFind}${adminFind ? '' : ' (ô tìm không phủ thư mục con → vế tìm của admin Blocked theo TC)'}. thanh_vien: lưới cá nhân ${mocTv.length} dòng trước lô; thấy dữ liệu case = ${tvLeak}; tìm ở cá nhân = ${leak1}; tìm ở gốc = ${leak2}.`;
    return { status: leaked ? 'FAIL' : 'PASS', label: leaked ? 'Potential Failure — lộ thư viện cá nhân (Application Bug nếu QA xác nhận)' : null, actual: note };
  });

  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
  R.write();
  await browser.close();
  console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
