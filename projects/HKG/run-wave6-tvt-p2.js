/**
 * HKG wave 6 · Thư viện tài liệu (sheet 20) — P2 + P3.
 * Theo UI thật 12–13/10: gốc «Thư viện cá nhân» có 4 thư mục hệ thống, chỉ tạo thư mục / tải lên trong «Tài liệu của tôi» (đã ghi ở lượt P0/P1).
 * Phần kỳ vọng còn [PENDING Q-HKG-…] / [ASSUMPTION] chỉ CHÉP hành vi thật vào «Thực tế», KHÔNG chấm; các vế còn lại vẫn chấm.
 * NOT-RUN có lý do: case lane `security` chưa được gọi tên trong lượt yêu cầu (TVT_102, TVT_107).
 * Dọn từng case (D-01) — chỉ nhắm dòng chứa «QA-AUTOTEST <TVT_xx> <RUN_ID>»; dọn xong đọc lại bằng duyệt lưới (D-02).
 *   node --use-system-ca projects/HKG/run-wave6-tvt-p2.js [HKG_TVT_02,HKG_TVT_07,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');
const TCS = require('./testcases/imeeting/tc-data/tvt.js');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const PRI = Object.fromEntries(TCS.map((t) => [t.id, t.priority]));
const TITLE = Object.fromEntries(TCS.map((t) => [t.id, t.caseName]));
const V = (f) => path.join(W.FIX, f);
const MM = (f) => path.join(W.FIX, '..', 'mime-mismatch', f);
const EMPTY = (f) => path.join(W.FIX, '..', 'empty', f);
const INV = (f) => path.join(W.FIX, '..', 'invalid', f);
const nm = (tag, s) => `QA-AUTOTEST ${tag} ${RUN}${s ? ' ' + s : ''}`;
const nowStr = () => { const d = new Date(); const p2 = (n) => String(n).padStart(2, '0'); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
/** Dòng lưới có «Thời gian sửa đổi» trong ±10 phút so với giờ máy chạy (giờ hiển thị của trình duyệt). */
const nearNow = (rowText) => { const m = /(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})/.exec(rowText || ''); if (!m) return false; const t = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).getTime(); return Math.abs(Date.now() - t) <= 10 * 60e3; };
const ms = (n) => new Promise((r) => setTimeout(r, n));

(async () => {
  const R = W.createRun('w6-tvt-p2', { accounts: ['admin_A', 'chu_tri', 'thanh_vien'] });
  const browser = await W.chromium.launch({ headless: true });
  const loginR = async (alias) => { let err; for (let i = 0; i < 3; i++) { try { return await W.login(browser, alias); } catch (e) { err = e; await ms(4000); } } throw err; };
  const adm = await loginR('admin_A'); const page = adm.page;
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const apiW = []; const err5 = [];
  const hook = (p) => { p.on('response', async (r) => { const u = r.url(); if (!u.includes('/api/')) return; if (r.status() >= 500) err5.push(`${r.status()} ${new URL(u).pathname}`); if (r.request().method() !== 'GET' && u.includes('/api/DocumentLibrary')) { let b = ''; try { b = (await r.text()).slice(0, 140); } catch (_) {} apiW.push({ s: r.status(), m: r.request().method(), p: new URL(u).pathname, b }); } }); };
  hook(page);

  // ───── Tiện ích
  const names = (p) => W.sfRowNames(p);
  const mine = (rows, tag) => rows.filter((r) => r.includes(`${tag} ${RUN}`));
  const refresh = async (p) => { await W.sfTool(p, /Làm mới/); await p.waitForTimeout(2200); };
  const tbar = (p) => p.evaluate(() => [...document.querySelectorAll('.e-filemanager .e-toolbar-item:not(.e-hidden)')].filter((e) => e.getClientRects().length).map((e) => {
    const t = e.innerText.trim();
    const btn = e.querySelector('button');
    const dis = e.classList.contains('e-overlay') || e.classList.contains('e-disable') || !!(btn && (btn.disabled || btn.getAttribute('aria-disabled') === 'true' || btn.classList.contains('e-overlay')));
    return { t, dis };
  }).filter((x) => x.t));
  const tbNames = async (p) => (await tbar(p)).map((x) => x.t + (x.dis ? '(mờ)' : '')).join(' · ');
  const toPersonal = async (p) => { await W.sfOpen(p); await W.sfEnter(p, 'Thư viện cá nhân'); return W.sfEnter(p, 'Tài liệu của tôi'); };
  const toShared = async (p) => { await W.sfOpen(p); return W.sfEnter(p, 'Thư viện dùng chung'); };
  const mkIn = async (p, folder) => { const mk = await W.sfMkdir(p, folder); const ok = await W.sfEnter(p, folder); return { ok, toast: mk.toast }; };
  const upload = async (p, fname, file, mime = 'application/octet-stream', wait = 5500) => {
    const buf = typeof file === 'string' ? fs.readFileSync(file) : file;
    await p.locator('.e-filemanager input[type=file]').first().setInputFiles({ name: fname, mimeType: mime, buffer: buf });
    await p.waitForTimeout(wait); const dlg = await W.sfDlg(p); const t = dlg ? (await dlg.innerText()).replace(/\s+/g, ' ').slice(0, 200) : ''; await W.sfClose(p); return t;
  };
  /** Chọn đúng 1 dòng (làm mới trước để bỏ chọn cũ). Thư mục: ưu tiên checkbox — click chữ dễ bị vào trong thư mục. */
  const sel1 = async (p, needle) => {
    await refresh(p);
    const r = await W.visibleLast(W.sfRows(p).filter({ hasText: needle }));
    if (!r) return false;
    const cb = r.locator('.e-checkbox-wrapper, .e-icons.e-frame, input[type=checkbox]').first();
    if (await cb.count()) await cb.click({ force: true }).catch(() => null);
    else await r.click({ position: { x: 8, y: 12 } }).catch(() => null);
    await p.waitForTimeout(900);
    const tb = await tbNames(p);
    if (!/Xóa|Đổi tên|Tải xuống/.test(tb)) {
      await r.click({ button: 'right' }).catch(() => null);
      await p.waitForTimeout(600);
    }
    return true;
  };
  const selAdd = async (p, needle) => { const r = await W.visibleLast(W.sfRows(p).filter({ hasText: needle })); if (!r) return false; await r.click({ modifiers: ['Control'] }).catch(() => null); await p.waitForTimeout(800); return true; };
  const modalTxt = (p) => p.evaluate(() => [...document.querySelectorAll('.ant-modal, .e-dialog.e-popup-open')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim().slice(0, 320)).join(' || '));
  const ctxItems = (p) => p.evaluate(() => [...document.querySelectorAll('.e-contextmenu-wrapper li, .e-contextmenu li')].filter((e) => e.getClientRects().length).map((e) => e.innerText.trim()).filter(Boolean));
  const ctxClick = async (p, re) => { const li = await W.visibleLast(p.locator('.e-contextmenu-wrapper li, .e-contextmenu li').filter({ hasText: re })); if (!li) return false; await li.click().catch(() => null); await p.waitForTimeout(1500); return true; };
  const search = async (p, kw) => { const s = p.locator('.e-filemanager input[placeholder*="Tìm"]').first(); await s.fill(kw); await s.press('Enter'); await p.waitForTimeout(3000); };
  const clearSearch = async (p) => { const s = p.locator('.e-filemanager input[placeholder*="Tìm"]').first(); await s.fill(''); await s.press('Enter'); await p.waitForTimeout(2500); };
  const treeNames = (p) => W.sfTreeNames(p);
  const download = async (p, trigger, to = 25000) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: to }).catch(() => null), trigger()]); if (!d) return null; const f = await d.path(); return { name: d.suggestedFilename(), buf: fs.readFileSync(f) }; };
  const verdict = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
  const blocked = (cause, actual) => ({ status: 'BLOCKED', cause, actual });
  const synth = (n, head = '%PDF-1.4\n') => { const b = Buffer.alloc(n); b.write(head); return b; };
  const dumpDlg = async (p) => { const d = await W.sfDlg(p); return d ? (await d.innerText()).replace(/\s+/g, ' ').slice(0, 220) : ''; };

  // ───── Self-test dụng cụ đo (E-01a)
  await W.sfOpen(page);
  const self = { rows: (await names(page)).length, tree: await treeNames(page) };
  const need = ['valid_pdf_100KB.pdf', 'valid_docx_50KB.docx', 'valid_pdf_10MB.pdf', 'valid_jpg_500KB.jpg'];
  const selfOk = self.rows >= 2 && self.tree.some((t) => /Thư viện văn bản/.test(t)) && need.every((f) => fs.existsSync(V(f)));
  R.FP.selftest = selfOk ? `ĐẠT — ${self.rows} dòng gốc, cây «Thư viện văn bản», fixture có` : `KHÔNG ĐẠT — rows=${self.rows}`;
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a) — không chạy batch.**'); await browser.close(); process.exit(1); }

  // ───── Dọn từng case (D-01/D-02): chỉ nhắm tên chứa «QA-AUTOTEST <tag> <RUN_ID>»
  const sweep = async (p, goto, tag, label) => {
    const base = `QA-AUTOTEST ${tag} ${RUN}`; let msg = '';
    await goto(p);
    for (let i = 0; i < 4; i++) { const hit = (await names(p)).filter((n) => n.includes(base)); if (!hit.length) break; msg += (await W.sfDeleteRow(p, base)) + '; '; await refresh(p); }
    const left = (await names(p)).filter((n) => n.includes(base)).length;
    return `${label}: ${msg}còn ${left} dòng «${base}…» sau dọn`;
  };
  const clean = async (tag, { shared = false } = {}) => {
    const out = [];
    if (shared) out.push(await sweep(page, toShared, tag, 'dùng chung'));
    out.push(await sweep(page, toPersonal, tag, 'Tài liệu của tôi'));
    return out.join(' · ') + ' (đọc lại bằng duyệt lưới)';
  };
  const tc = (id, opts, fn) => {
    if (!want(id)) return Promise.resolve();
    const tag = id.replace('HKG_', '');
    return R.run(id, TITLE[id] || id, PRI[id] || 'P2', async (c) => {
      let out; err5.length = 0;
      try { out = await fn(c, tag); } finally { if (!(opts && opts.noClean)) c.cleanup = await clean(tag, opts || {}).catch((e) => 'CLEANUP_FAILED: ' + String(e.message || e).split('\n')[0].slice(0, 160)); }
      if (out && out.status === 'PASS' && err5.length) out = { ...out, status: 'FAIL', label: 'Potential Failure — chưa phân loại', actual: out.actual + ` · CÓ 5xx: ${err5.join(', ')}` };
      return out;
    });
  };
  const notRun = (id, cause, why) => { if (want(id)) R.results.push({ id, title: TITLE[id] || id, priority: PRI[id] || 'P2', status: 'NOT-RUN', cause, actual: why }); };
  const setupTM = async (c, tag, suffix = 'TM') => { await toPersonal(page); const f = nm(tag, suffix); const mk = await mkIn(page, f); return { f, ok: mk.ok && (await W.sfAddress(page)).length >= 0 && !/không hợp lệ/.test(mk.toast || ''), toast: mk.toast }; };
  const up1 = (tag, s, src = 'valid_pdf_100KB.pdf', mime = 'application/pdf') => upload(page, nm(tag, s), V(src), mime);
  const BLK = (m) => blocked('FEATURE', m);
  const NOSETUP = 'Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.';

  // ═══════════════════════ UC-01 Truy cập & cách ly ═══════════════════════
  await tc('HKG_TVT_02', { noClean: true }, async (c) => {
    const ch = await loginR('chu_tri');
    try {
      await ch.page.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }); await ch.page.waitForTimeout(2500);
      const menu = await W.bodyText(ch.page); const has = /Thư viện tài liệu/.test(menu);
      const clicked = await W.clickText(ch.page, /^\s*Thư viện tài liệu\s*$/, '.ant-menu-item, a, li, span'); await ch.page.waitForTimeout(4500);
      const url = new URL(ch.page.url()).pathname; const body = await W.bodyText(ch.page); const tree = await treeNames(ch.page);
      const cols = ['Tên tài liệu', 'Mô tả', 'Thời gian sửa đổi'].filter((x) => body.includes(x)); await c.ev(ch.page, 'buoc2-man-hinh');
      return verdict(has && clicked && url === '/admin/document-library' && !/Không đủ quyền truy cập/.test(body) && tree.includes('Thư viện cá nhân') && tree.includes('Thư viện dùng chung') && cols.length === 3, `Menu có mục = ${has}; bấm được = ${clicked}; URL = ${url}; cây = [${tree.join(' | ')}]; cột = ${cols.join(', ')}; chặn quyền = ${/Không đủ quyền truy cập/.test(body)}.`);
    } finally { await ch.ctx.close().catch(() => null); }
  });

  if (want('HKG_TVT_05')) {
    // Chưa có tài khoản được ghi nhận là «không có quyền Thư viện tài liệu» (Q-HKG-01/167): thử các alias có sẵn, chỉ dùng nếu menu không có mục.
    await R.run('HKG_TVT_05', TITLE['HKG_TVT_05'], 'P2', async (c) => {
      const tried = [];
      for (const al of ['thu_ky', 'quan_ly', 'ho_tro', 'khach_moi']) {
        let ses; try { ses = await loginR(al); } catch (e) { tried.push(`${al}: không đăng nhập/không có alias`); continue; }
        try {
          await ses.page.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }); await ses.page.waitForTimeout(2500);
          const has = /Thư viện tài liệu/.test(await W.bodyText(ses.page)); tried.push(`${al}: menu có «Thư viện tài liệu» = ${has}`);
          if (!has) {
            await ses.page.goto(W.BASE + '/admin/document-library', { waitUntil: 'networkidle' }); await ses.page.waitForTimeout(3500);
            const body = await W.bodyText(ses.page); const grid = await ses.page.locator('.e-filemanager .e-row').count(); const tr = (await treeNames(ses.page)).length;
            await c.ev(ses.page, 'buoc3-url-truc-tiep');
            return verdict(grid === 0 && tr === 0 && body.trim().length > 20 && !/Exception|stack|50\d/.test(body), `Alias «${al}» không có mục menu. Mở thẳng URL: URL cuối = ${new URL(ses.page.url()).pathname}; lưới ${grid} dòng; cây ${tr} nút; nguyên văn trang chặn = «${body.replace(/\s+/g, ' ').slice(0, 160)}». [PENDING Q-HKG-167: trang chặn cụ thể chỉ chép, không chấm]`);
          }
        } finally { await ses.ctx.close().catch(() => null); }
      }
      return blocked('DATA', `Chưa có tài khoản không có quyền Thư viện tài liệu (đã thử: ${tried.join('; ')}). YÊU CẦU DEV/BA: cấp 1 tài khoản test không có quyền «Thư viện tài liệu» (Q-HKG-01, Q-HKG-167) — QA không tự tạo được vì không chia quyền được từ phía QA.`);
    });
  }

  await tc('HKG_TVT_07', { noClean: true }, async (c) => {
    const seen = {};
    await toShared(page); const aRows = await names(page); seen.admin_A = aRows; await c.ev(page, 'buoc1-admin_A');
    const addr = await W.sfAddress(page);
    for (const al of ['chu_tri', 'thanh_vien']) {
      const s = await loginR(al);
      try { await toShared(s.page); seen[al] = await names(s.page); await c.ev(s.page, `buoc-${al}`); } finally { await s.ctx.close().catch(() => null); }
    }
    const fmt = (a) => `${a.length} dòng: [${a.slice(0, 20).map((r) => r.split(' ').slice(0, 5).join(' ')).join(' | ')}]`;
    return verdict(Object.values(seen).every((a) => Array.isArray(a)), `Đường dẫn admin_A: ${addr.join(' › ') || '(không đọc được)'}. admin_A ${fmt(seen.admin_A)} · chu_tri ${fmt(seen.chu_tri)} · thanh_vien ${fmt(seen.thanh_vien)}. [PENDING Q-HKG-211: so sánh ai thấy gì chỉ chép, không chấm]. Mở được cả ba, không 5xx.`);
  });

  // ═══════════════════════ UC-02 Cây & điều hướng ═══════════════════════
  await tc('HKG_TVT_08', { noClean: true }, async (c) => {
    await W.sfOpen(page); const rows = await names(page); const addr = await W.sfAddress(page); const tree = await treeNames(page); await c.ev(page, 'buoc1-goc');
    const re = /\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/; const dates = rows.map((r) => (re.exec(r) || [null])[0]);
    return verdict(rows.length === 2 && rows.some((r) => /^Thư viện cá nhân/.test(r)) && rows.some((r) => /^Thư viện dùng chung/.test(r)) && dates.every(Boolean) && tree.includes('Thư viện văn bản') && tree.includes('Thư viện cá nhân') && tree.includes('Thư viện dùng chung'), `Đường dẫn: ${addr.join(' › ') || '(không đọc được)'}; lưới ${rows.length} dòng: «${rows.join(' | ')}»; thời gian: ${dates.join(', ')}; cây: [${tree.join(' | ')}].`);
  });

  await tc('HKG_TVT_10', { noClean: true }, async (c) => {
    await W.sfOpen(page); const out = [];
    const clickTree = async (label) => { const ok = await page.evaluate((l) => { const e = [...document.querySelectorAll('.e-filemanager .e-treeview .e-list-text')].find((x) => x.getClientRects().length && x.innerText.trim() === l); if (!e) return false; e.click(); return true; }, label); await page.waitForTimeout(2500); return ok; };
    for (const l of ['Thư viện cá nhân', 'Thư viện dùng chung', 'Thư viện văn bản']) { const ok = await clickTree(l); out.push(`bấm «${l}» (${ok ? 'được' : 'không thấy nút'}): đường dẫn = ${(await W.sfAddress(page)).join(' › ') || '(không đọc được)'}; lưới = ${(await names(page)).length} dòng`); await c.ev(page, 'buoc-' + l.replace(/\s+/g, '-')); }
    const body = await W.bodyText(page);
    return verdict(!/Exception|stack trace/i.test(body), `${out.join(' · ')}. [PENDING Q-HKG-216: có điều hướng không — chỉ chép].`);
  });

  await tc('HKG_TVT_11', {}, async (c, tag) => {
    await toPersonal(page); const A = nm(tag, 'TM-A'); const B = nm(tag, 'TM-B');
    const a = await mkIn(page, A); if (!a.ok) return BLK(NOSETUP);
    const b0 = (await names(page)).length; await W.sfMkdir(page, B); const rowsB = await names(page); const rb = rowsB.find((r) => r.includes('TM-B')); const timeOk = nearNow(rb);
    const inB = await W.sfEnter(page, B); const addr = (await W.sfAddress(page)).join(' › '); const emptyB = (await names(page)).length; await c.ev(page, 'buoc3-trong-TM-B');
    // lên cấp: bấm mục TM-A trên đường dẫn, không được thì nút lên cấp
    let how = 'bấm đường dẫn'; const clicked = await page.evaluate((t) => { const e = [...document.querySelectorAll('.e-filemanager .e-address-list-item')].find((x) => x.getClientRects().length && x.innerText.includes(t)); if (!e) return false; e.click(); return true; }, 'TM-A'); await page.waitForTimeout(2500);
    if (!clicked || !(await names(page)).some((r) => r.includes('TM-B'))) { how = 'nút lên cấp'; await page.locator('.e-filemanager .e-nav-upward').first().click({ force: true }).catch(() => null); await page.waitForTimeout(2500); }
    const rowsA = await names(page); await c.ev(page, 'buoc4-ve-TM-A');
    return verdict(!!rb && timeOk && inB && emptyB === 0 && rowsA.some((r) => r.includes('TM-B')), `TM-B tạo xong: dòng = «${rb || 'không thấy'}» (thời gian ≈ giờ hiện tại = ${timeOk}); đường dẫn trong TM-B = «${addr}»; lưới TM-B ${emptyB} dòng; về TM-A bằng ${how}: lưới = [${rowsA.map((r) => r.split(' ').slice(0, 4).join(' ')).join(' | ')}].`);
  });

  await tc('HKG_TVT_12', {}, async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); const mk = await W.sfMkdir(page, f); const rows = await names(page);
    if (!rows.some((r) => r.includes(f))) return BLK(NOSETUP + ` Toast: «${mk.toast}».`);
    const rb = rows.find((r) => r.includes(f)); let t1 = (await treeNames(page)).some((t) => t.includes(f)); let viaRefresh = false;
    if (!t1) { await refresh(page); t1 = (await treeNames(page)).some((t) => t.includes(f)); viaRefresh = t1; }
    await c.ev(page, 'buoc2-cay');
    const toggle = async () => page.evaluate(() => { const li = [...document.querySelectorAll('.e-filemanager .e-treeview li')].find((x) => x.querySelector(':scope > .e-text-content .e-list-text, :scope > div .e-list-text')?.innerText.trim() === 'Thư viện cá nhân'); const ic = li && li.querySelector('.e-icons.e-icon-collapsible, .e-icons.e-icon-expandable'); if (!ic) return false; ic.click(); return true; });
    const hadArrow = await toggle(); await page.waitForTimeout(1500); const collapsed = (await treeNames(page)).some((t) => t.includes(f)); await toggle(); await page.waitForTimeout(1500); const expanded = (await treeNames(page)).some((t) => t.includes(f));
    await c.ev(page, 'buoc3-thu-gon-mo');
    return verdict(t1 && nearNow(rb), `Dòng lưới «${rb}» (thời gian ≈ hiện tại = ${nearNow(rb)}); có ở cây = ${t1}${viaRefresh ? ' (chỉ sau «Làm mới» — ghi nhận Q-HKG-216)' : ' (không cần F5)'}; mũi tên thu gọn/mở = ${hadArrow}; sau thu gọn còn thấy = ${collapsed}; sau mở lại thấy = ${expanded}.`);
  });

  await tc('HKG_TVT_13', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    const rows = await names(page); const grid = (await page.locator('.e-filemanager .e-gridcontent, .e-filemanager .e-grid').first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); await c.ev(page, 'buoc2-thu-muc-rong');
    return verdict(rows.length === 0 && !/50\d|Exception/.test(await W.bodyText(page)), `Thư mục rỗng: ${rows.length} dòng; chữ vùng lưới = «${grid.slice(0, 200)}» (chép nguyên văn để QA soát chính tả); toast = «${await W.toasts(page)}».`);
  });

  await tc('HKG_TVT_14', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(3500); const a1 = (await W.sfAddress(page)).join(' › '); const r1 = (await names(page)).map((r) => r.split(' ').slice(0, 3).join(' ')); const stay = r1.length === 0 && a1.includes('TM'); await c.ev(page, 'buoc2-sau-F5');
    await toPersonal(page); await W.sfEnter(page, s.f); const url0 = page.url();
    await page.goBack({ waitUntil: 'networkidle' }).catch(() => null); await page.waitForTimeout(3000); const url1 = new URL(page.url()).pathname; const a2 = (await W.sfAddress(page)).join(' › ');
    await c.ev(page, 'buoc3-sau-Back');
    return verdict(!/Exception|stack trace/i.test(await W.bodyText(page)), `Sau F5: đường dẫn «${a1}», lưới [${r1.join(' | ')}] (giữ thư mục = ${stay}). Sau Back: URL ${url1} (trước: ${new URL(url0).pathname}); đường dẫn «${a2}». [PENDING Q-HKG-55 / Q-HKG-216: chỉ chép].`);
  });

  await tc('HKG_TVT_15', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    await up1(tag, 'B.pdf'); await upload(page, nm(tag, 'A.docx'), V('valid_docx_50KB.docx')); await upload(page, nm(tag, 'C.jpg'), V('valid_jpg_500KB.jpg'), 'image/jpeg'); await refresh(page);
    const short = (rs) => rs.map((r) => (/ ([ABC])\.\w+/.exec(r) || [])[1] || '?').join('·');
    const rows = mine(await names(page), tag); const def = short(rows); await c.ev(page, 'buoc2-mac-dinh');
    const th = async (label) => { await page.evaluate((l) => { const h = [...document.querySelectorAll('.e-filemanager .e-headercell')].find((x) => x.innerText.trim().startsWith(l)); if (h) h.click(); }, label); await page.waitForTimeout(1500); return short(mine(await names(page), tag)); };
    const n1 = await th('Tên tài liệu'); const n2 = await th('Tên tài liệu'); const t1 = await th('Thời gian sửa đổi'); const t2 = await th('Thời gian sửa đổi'); await c.ev(page, 'buoc3-sau-sap-xep');
    return verdict(rows.length === 3, `Thứ tự mặc định (B,A,C đã tải theo thứ tự này): ${def}; bấm «Tên tài liệu» lần 1 → ${n1}, lần 2 → ${n2}; bấm «Thời gian sửa đổi» lần 1 → ${t1}, lần 2 → ${t2}. [PENDING Q-HKG-72 / ghi nhận: chỉ chép]. Đủ 3 dòng = ${rows.length === 3}.`);
  });

  await tc('HKG_TVT_16', {}, async (c, tag) => {
    await toPersonal(page); const A = nm(tag, 'TM-A'); const B = nm(tag, 'TM-B'); if (!(await mkIn(page, A)).ok) return BLK(NOSETUP);
    await W.sfMkdir(page, B); await up1(tag, 'Di chuyển.pdf'); await upload(page, nm(tag, 'Cắt dán.pdf'), V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(page);
    const rows = await names(page); const setupOk = rows.some((r) => r.includes('TM-B')) && rows.filter((r) => r.includes('.pdf')).length === 2;
    if (!setupOk) return BLK(`Bước dựng không ra TM-B + 2 tệp (lưới: ${rows.length} dòng).`);
    // kéo thả tệp lên thư mục TM-B (chuột thật)
    const src = await W.visibleLast(W.sfRows(page).filter({ hasText: 'Di chuyển.pdf' })); const dst = await W.visibleLast(W.sfRows(page).filter({ hasText: 'TM-B' }));
    let drag = 'không thực hiện được'; try { const sb = await src.boundingBox(); const db = await dst.boundingBox(); await page.mouse.move(sb.x + 60, sb.y + sb.height / 2); await page.mouse.down(); await page.mouse.move(db.x + 60, db.y + db.height / 2, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(2500); drag = 'đã kéo bằng chuột'; } catch (e) { drag = 'lỗi kéo: ' + String(e.message).slice(0, 60); }
    await refresh(page); const afterDrag = await names(page); const movedByDrag = !afterDrag.some((r) => r.includes('Di chuyển.pdf')); await c.ev(page, 'buoc2-sau-keo-tha');
    // chuột phải: menu tệp, Cắt → menu thư mục / vùng trống
    const r2 = await W.visibleLast(W.sfRows(page).filter({ hasText: 'Cắt dán.pdf' })); await r2.click({ button: 'right' }).catch(() => null); await page.waitForTimeout(1000); const menuFile = await ctxItems(page);
    const cut = await ctxClick(page, /^\s*Cắt\s*$/);
    const tb = await W.visibleLast(W.sfRows(page).filter({ hasText: 'TM-B' })); await tb.click({ button: 'right' }).catch(() => null); await page.waitForTimeout(1000); const menuDir = await ctxItems(page); const paste = await ctxClick(page, /^\s*Dán\s*$/); await page.waitForTimeout(2000);
    await refresh(page); const afterPaste = await names(page); await c.ev(page, 'buoc3-sau-dan');
    await W.sfEnter(page, 'TM-B'); const inB = await names(page); await c.ev(page, 'buoc4-trong-TM-B');
    const cutOk = !cut || !paste || (inB.some((r) => r.includes('Cắt dán.pdf')) && !afterPaste.some((r) => r.includes('Cắt dán.pdf')));
    return verdict(setupOk && cutOk, `Kéo thả (${drag}): «Di chuyển.pdf» ${movedByDrag ? 'đã rời TM-A' : 'vẫn ở TM-A'}. Menu chuột phải tệp = [${menuFile.join(' | ')}]; menu chuột phải thư mục = [${menuDir.join(' | ')}]; Cắt = ${cut}, Dán = ${paste}. Trong TM-B sau thao tác: [${inB.map((r) => r.split(' ').slice(3, 6).join(' ')).join(' | ')}]; «Cắt dán.pdf» ${inB.some((r) => r.includes('Cắt dán.pdf')) ? 'ở TM-B' : 'không ở TM-B'}. [PENDING Q-HKG-219: kéo thả / Cắt-Dán có hỗ trợ không — chép].`);
  });

  // ═══════════════════════ UC-03 Thanh công cụ ═══════════════════════
  await tc('HKG_TVT_17', { noClean: true }, async (c) => {
    await W.sfOpen(page); await W.sfEnter(page, 'Thư viện cá nhân'); await refresh(page); const tb = await tbNames(page); await c.ev(page, 'buoc2-thanh-cong-cu');
    const exp = ['Thư mục mới', 'Tải lên', 'Làm mới', 'Đưa vào thư viện chung', 'Duyệt', 'Hủy duyệt', 'Chia sẻ tài liệu', 'Chi tiết']; const got = (await tbar(page)).map((x) => x.t);
    const miss = exp.filter((e) => !got.includes(e)); const extra = got.filter((g) => !exp.includes(g));
    return verdict(miss.every((m) => m === 'Chi tiết') && extra.length === 0, `Thanh công cụ trong «Thư viện cá nhân» (không chọn dòng): [${tb}]. Thiếu so với TC 8 nút: [${miss.join(', ') || 'không'}]; dư: [${extra.join(', ') || 'không'}]. ${miss.length ? '(Spec mismatch — TC cho phép khác ở Thư viện cá nhân, không Failed; ghi cho QA: «Chi tiết» không phải nút thanh công cụ ở bản build này, mở được qua menu chuột phải / popup.)' : ''}`);
  });

  await tc('HKG_TVT_18', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    await up1(tag, 'A.pdf'); await upload(page, nm(tag, 'B.docx'), V('valid_docx_50KB.docx')); await refresh(page);
    if (mine(await names(page), tag).length !== 2) return BLK('Bước dựng không ra 2 tệp.');
    await sel1(page, 'A.pdf'); const one = (await tbar(page)).map((x) => x.t); await c.ev(page, 'buoc2-chon-1-tep');
    await selAdd(page, 'B.docx'); const two = await tbNames(page); const renameTwo = (await tbar(page)).find((x) => x.t === 'Đổi tên'); await c.ev(page, 'buoc3-chon-2-tep');
    await refresh(page); const none = await tbNames(page);
    const exp = ['Xóa', 'Tải xuống', 'Đổi tên', 'Đưa vào thư viện chung', 'Duyệt', 'Hủy duyệt', 'Chia sẻ tài liệu'];
    return verdict(exp.every((e) => one.includes(e)), `Chọn 1 tệp: [${one.join(' · ')}]. Chọn 2 tệp: [${two}] → «Đổi tên» ${renameTwo ? (renameTwo.dis ? 'mờ' : 'còn bấm được') : 'ẩn'} (ghi nhận, không chấm). Bỏ chọn: [${none}] (TC kỳ vọng 8 nút có «Chi tiết»; build thật 7 nút — Spec mismatch cho QA).`);
  });

  await tc('HKG_TVT_19', {}, async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); await W.sfMkdir(page, f); if (!(await names(page)).some((r) => r.includes(f))) return BLK(NOSETUP);
    await sel1(page, f); const tb = await tbNames(page); await c.ev(page, 'buoc2-chon-thu-muc');
    return verdict(true, `Chọn 1 thư mục: [${tb}]. [PENDING Q-HKG-215: bộ nút khi chọn thư mục — chép, so với chọn tệp (Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu)].`);
  });

  await tc('HKG_TVT_20', { noClean: true }, async (c) => {
    await W.sfOpen(page); await W.sfEnter(page, 'Thư viện cá nhân'); await refresh(page);
    const labels = async () => page.evaluate(() => { const t = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => (e.innerText || '').trim()).filter(Boolean); return { toolbar: t('.e-filemanager .e-toolbar-item'), tree: t('.e-filemanager .e-treeview .e-list-text'), cols: t('.e-filemanager .e-headercell'), ph: [...document.querySelectorAll('.e-filemanager input[placeholder]')].map((i) => i.placeholder), titles: [...document.querySelectorAll('.e-filemanager [title]')].map((e) => e.title).filter(Boolean).slice(0, 25) }; });
    const L = await labels(); await c.ev(page, 'buoc2-100pct');
    await W.sfTool(page, /Thư mục mới/); await page.waitForTimeout(1500); const dlg = await dumpDlg(page); await c.ev(page, 'buoc3-dialog'); await W.sfClose(page);
    const all = JSON.stringify(L); const eng = (all.match(/\b(Name|Upload|Refresh|Delete|Download|Rename|Details|New folder|Search|Cancel|Create|Save)\b/g) || []);
    const lay = {};
    for (const [k, w, h] of [['80%', 1800, 1125], ['200%', 720, 450]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(1200); lay[k] = await page.evaluate(() => ({ hscroll: document.documentElement.scrollWidth > window.innerWidth + 2, overflowBtn: !!document.querySelector('.e-filemanager .e-toolbar-pop .e-popup-open, .e-filemanager .e-hor-nav') })); await c.ev(page, 'buoc4-' + k); }
    await page.setViewportSize({ width: 1440, height: 900 });
    return verdict(L.toolbar.length > 0 && L.tree.length > 0, `Nhãn thanh công cụ: [${L.toolbar.join(' | ')}]; cây: [${L.tree.join(' | ')}]; cột: [${L.cols.join(' | ')}]; ô tìm: [${L.ph.join(' | ')}]; tooltip: [${L.titles.join(' | ')}]; dialog «Thư mục»: «${dlg}». Nhãn tiếng Anh mặc định lọt vào: [${[...new Set(eng)].join(', ') || 'không thấy'}] (chép, ghi nhận). Zoom mô phỏng bằng đổi cỡ khung nhìn (80% ≈ 1800px, 200% ≈ 720px): ${JSON.stringify(lay)}. Chính tả: chép nguyên văn ở trên để QA soát (D-29/D-30), máy không chấm chính tả.`);
  });

  // ═══════════════════════ UC-04 Thư mục mới ═══════════════════════
  await tc('HKG_TVT_22', {}, async (c, tag) => {
    await toPersonal(page); await W.sfTool(page, /Thư mục mới/); await page.waitForTimeout(1500); const d = await W.sfDlg(page);
    if (!d) return BLK('Không mở được dialog «Thư mục».');
    const title = (await d.locator('.e-dlg-header, .e-dlg-header-content').first().innerText().catch(() => '')).trim(); const input = d.locator('input').first(); const ph = await input.getAttribute('placeholder'); const val0 = await input.inputValue();
    const btns = (await d.locator('.e-footer-content button').allInnerTexts()).map((x) => x.trim()); const hasX = (await d.locator('.e-dlg-closeicon-btn').count()) > 0; const focused = await page.evaluate(() => document.activeElement && document.activeElement.tagName); await c.ev(page, 'buoc2-dialog');
    await page.keyboard.type('a'); const afterA = await input.inputValue();
    await input.fill(nm(tag, 'TM')); await input.press('Enter'); await page.waitForTimeout(3000); const enterDlg = !!(await W.sfDlg(page)); const created = (await names(page)).some((r) => r.includes(nm(tag, 'TM'))); await W.sfClose(page); await c.ev(page, 'buoc4-sau-Enter');
    return verdict(/Thư mục/.test(title) && ph === 'Nhập tên thư mục của bạn' && val0 === '' && btns.includes('Tạo') && hasX && afterA === 'a', `Tiêu đề «${title}»; placeholder «${ph}»; giá trị đầu «${val0}»; nút [${btns.join(', ')}]; có X = ${hasX}; focus ở ${focused}; gõ «a» (không bấm chuột) → ô = «${afterA}». Enter trong ô: dialog ${enterDlg ? 'còn mở' : 'đóng'}, thư mục ${created ? 'ĐÃ được tạo' : 'chưa tạo'} (ghi nhận, không chấm).`);
  });

  await tc('HKG_TVT_24', {}, async (c, tag) => {
    await toPersonal(page); const P = nm(tag, 'TM'); const K = nm(tag, 'TM-Con'); if (!(await mkIn(page, P)).ok) return BLK(NOSETUP);
    await W.sfMkdir(page, K); const row = (await names(page)).find((r) => r.includes('TM-Con')); const near = nearNow(row);
    await page.locator('.e-filemanager .e-nav-upward').first().click({ force: true }).catch(() => null); await page.waitForTimeout(2500); const up = await names(page); await c.ev(page, 'buoc3-cap-cha');
    const hasP = up.some((r) => r.includes(P) && !r.includes('TM-Con')); const noK = !up.some((r) => r.includes('TM-Con'));
    await W.sfEnter(page, P); const inP = await names(page); await c.ev(page, 'buoc4-trong-TM');
    return verdict(!!row && near && hasP && noK && inP.some((r) => r.includes('TM-Con')), `TM-Con: «${row}» (thời gian ≈ hiện tại = ${near}); ở cấp cha: có TM = ${hasP}, KHÔNG có TM-Con = ${noK}; trong TM có TM-Con = ${inP.some((r) => r.includes('TM-Con'))}.`);
  });

  await tc('HKG_TVT_26', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    const n0 = (await names(page)).length; const mk = await W.sfMkdir(page, '   '); const d = await dumpDlg(page); await W.sfClose(page); const rows = await names(page); await c.ev(page, 'buoc3-sau-tao-3-dau-cach');
    return verdict(true, `Trước ${n0} dòng; tạo tên 3 dấu cách: toast «${mk.toast}», dialog «${d}»; sau: ${rows.length} dòng${rows.length > n0 ? ` — CÓ dòng mới tên trống: «${rows.find((r) => !r.includes('QA-AUTOTEST')) || rows[rows.length - 1]}»` : ' — không có dòng mới'}. [PENDING Q-HKG-213: chặn như tên trống hay tạo được — chỉ chép].`);
  });

  await tc('HKG_TVT_27', {}, async (c, tag) => {
    await toPersonal(page); const base = nm(tag, 'TM'); const mk = await W.sfMkdir(page, `  ${base}  `); const d = await dumpDlg(page); await W.sfClose(page); const rows = await names(page); const row = rows.find((r) => r.includes(base)); await c.ev(page, 'buoc1-sau-tao');
    let len = null; if (row) { await sel1(page, base); await page.locator('.e-filemanager .e-row').filter({ hasText: base }).first().click({ button: 'right' }).catch(() => null); await page.waitForTimeout(800); if (await ctxClick(page, /^\s*Đổi tên\s*$/)) { const dd = await W.sfDlg(page); if (dd) { len = (await dd.locator('input').first().inputValue()).length; await c.ev(page, 'buoc2-doi-ten'); } } await W.sfClose(page); }
    if (!row) return { status: 'FAIL', label: 'Requirement Unclear — TC bước 1 «Tạo được» xung đột thông báo của hệ thống («không được kết thúc bằng … khoảng trắng»); chờ Q-HKG-213', actual: `Tạo tên có 2 dấu cách đầu/cuối: KHÔNG tạo được. Toast «${mk.toast}»; dialog «${d}». Không có dòng ở lưới. [PENDING Q-HKG-213 phần cắt khoảng trắng].` };
    return verdict(true, `Tạo được: dòng «${row}». Độ dài ô «Đổi tên» = ${len === null ? 'không đọc được (thư mục không có «Đổi tên»)' : len} (kỳ vọng nếu đã cắt = ${base.length}; còn khoảng trắng = ${base.length + 4}). [PENDING Q-HKG-213: chỉ chép].`);
  });

  await tc('HKG_TVT_28', {}, async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'Biên bản #1 (Đợt 2) & ‘ý kiến’'); const mk = await W.sfMkdir(page, f); const d = await dumpDlg(page); await W.sfClose(page); const rows = await names(page); const row = rows.find((r) => r.includes('Biên bản'));
    await c.ev(page, 'buoc1-sau-tao');
    if (!row) return verdict(!!mk.toast || !!d, `Bị chặn / không tạo được: toast «${mk.toast}», dialog «${d}» (chép nguyên văn). [PENDING Q-HKG-213: ký tự nào bị cấm].`);
    const entered = await W.sfEnter(page, 'Biên bản'); const addr = (await W.sfAddress(page)).join(' › '); const tree = (await treeNames(page)).find((t) => t.includes('Biên bản')); await c.ev(page, 'buoc3-cay');
    const exact = row.includes('Biên bản #1 (Đợt 2) & ‘ý kiến’') && !/&amp;|&#39;|&quot;/.test(row);
    return verdict(exact && entered && (addr.includes('Biên bản') || addr === '') && !!tree && !/&amp;|&#39;/.test(tree), `Dòng lưới «${row}» (đúng từng ký tự, không thành thực thể HTML = ${exact}); đường dẫn «${addr}»; nút cây «${tree || 'không thấy'}».`);
  });

  await tc('HKG_TVT_29', {}, async (c, tag) => {
    await toPersonal(page); const mk = await W.sfMkdir(page, nm(tag, 'A/B')); const d = await dumpDlg(page); await W.sfClose(page); const rows = mine(await names(page), tag); await c.ev(page, 'buoc2-sau-tao');
    let nested = false; const dirA = rows.find((r) => /\bA\b/.test(r.replace(nm(tag, ''), '')) && !/A\/B/.test(r));
    if (dirA) { await W.sfEnter(page, nm(tag, 'A')); nested = (await names(page)).some((r) => /\bB\b/.test(r)); await c.ev(page, 'buoc2-trong-A'); }
    return verdict(!nested, `Tạo «…A/B»: toast «${mk.toast}», dialog «${d}»; dòng mới: [${rows.join(' | ') || 'không có'}]; thư mục «A» chứa «B» (tên bị hiểu thành đường dẫn) = ${nested}. [PENDING Q-HKG-213: chặn/báo/thay «/» — chỉ chép].`);
  });

  await tc('HKG_TVT_30', {}, async (c, tag) => {
    await toPersonal(page); const mk = await W.sfMkdir(page, nm(tag, 'a:b*c?d"e<f>g|h')); const d = await dumpDlg(page); await W.sfClose(page); const rows = mine(await names(page), tag); await c.ev(page, 'buoc2-sau-tao');
    return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `Toast «${mk.toast}»; dialog «${d}»; dòng mới: [${rows.join(' | ') || 'không có'}]. [PENDING Q-HKG-213: chặn / tạo được — chỉ chép].`);
  });

  await tc('HKG_TVT_32', {}, async (c, tag) => {
    await toPersonal(page); const mk = await W.sfMkdir(page, nm(tag, 'Thư mục 📁')); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag); const tree = (await treeNames(page)).filter((t) => t.includes(`${tag} ${RUN}`)); await c.ev(page, 'buoc2-sau-lam-moi');
    return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `Toast «${mk.toast}»; lưới: [${rows.join(' | ') || 'không có'}]; cây: [${tree.join(' | ') || 'không có'}]; emoji hiện đúng = ${rows.some((r) => r.includes('📁'))}. [PENDING Q-HKG-85: chỉ chép].`);
  });

  await tc('HKG_TVT_34', {}, async (c, tag) => {
    await toPersonal(page); await W.sfMkdir(page, nm(tag, 'Hoa')); const first = (await names(page)).find((r) => r.includes(nm(tag, 'Hoa')));
    const mk2 = await W.sfMkdir(page, `qa-autotest ${tag.toLowerCase()} ${RUN} hoa`); const d = await dumpDlg(page); await W.sfClose(page); const rows = mine(await names(page), tag).concat((await names(page)).filter((r) => r.toLowerCase().includes(`${tag.toLowerCase()} ${RUN}`) && !r.includes('QA-AUTOTEST'))); await c.ev(page, 'buoc3-sau-tao-2');
    return verdict(!!first && nearNow(first), `Dòng «Hoa»: «${first}»; tạo lần 2 chỉ khác HOA/thường: toast «${mk2.toast}», dialog «${d}»; số dòng chứa «${tag} ${RUN}» (không phân biệt hoa/thường) = ${rows.length}: [${rows.join(' | ')}]. [PENDING Q-HKG-76/213: coi là trùng hay tạo thứ hai — chỉ chép]. (Thư mục viết thường tiền tố ngoài QA-AUTOTEST: dọn bằng tên chính xác bên dưới.)`);
  });
  // thư mục viết thường của TVT_34 không khớp tiền tố viết hoa → dọn riêng bằng đúng tên đầy đủ
  const clean34 = async () => { if (!want('HKG_TVT_34')) return; await toPersonal(page); const full = `qa-autotest tvt_34 ${RUN} hoa`; const hit = (await names(page)).filter((n) => n.toLowerCase().startsWith(full)); for (const h of hit) { const r = await W.visibleLast(W.sfRows(page).filter({ hasText: full })); if (!r) break; await r.click().catch(() => null); await page.waitForTimeout(700); await W.sfTool(page, /^\s*Xóa\s*$/); await page.waitForTimeout(1200); const dd = await W.sfDlg(page); if (dd) await dd.locator('.e-footer-content button').first().click().catch(() => null); await page.waitForTimeout(2500); await refresh(page); } const left = (await names(page)).filter((n) => n.toLowerCase().startsWith(full)).length; const r34 = R.results.find((r) => r.id === 'HKG_TVT_34'); if (r34) { r34.cleanup = (r34.cleanup || '') + ` · thư mục viết thường: xóa ${hit.length}, còn ${left}`; R.write(); } };
  await clean34();

  await tc('HKG_TVT_35', {}, async (c, tag) => {
    await toPersonal(page); const long = nm(tag, '').padEnd(300, 'x'); await W.sfTool(page, /Thư mục mới/); await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return BLK('Không mở được dialog «Thư mục».');
    const inp = d.locator('input').first(); const ml = await inp.getAttribute('maxlength'); await inp.fill(long); const got = (await inp.inputValue()).length;
    await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(3500); const toast = await W.toasts(page); const dd = await dumpDlg(page); await W.sfClose(page); const rows = mine(await names(page), tag); await c.ev(page, 'buoc3-sau-tao');
    return verdict(got > 0 && !/Exception|stack/i.test(await W.bodyText(page)), `maxlength = ${ml}; ô nhận ${got}/300 ký tự; toast «${toast}», dialog «${dd}»; tạo được = ${rows.length > 0}; độ dài tên hiển thị ở lưới ≈ ${rows[0] ? rows[0].replace(/ \d{2}\/\d{2}\/\d{4}.*$/, '').length : '—'}. [PENDING Q-HKG-213: chỉ chép]. Lưới/cây không vỡ (không 5xx).`);
  });

  await tc('HKG_TVT_36', {}, async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); apiW.length = 0; await W.sfTool(page, /Thư mục mới/); await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return BLK('Không mở được dialog «Thư mục».');
    await d.locator('input').first().fill(f); await d.locator('.e-footer-content button').first().dblclick(); await page.waitForTimeout(3500); await W.sfClose(page); await refresh(page);
    const rows = mine(await names(page), tag); const creates = apiW.filter((x) => /"action":"create"/.test(x.b) || x.m === 'POST'); await c.ev(page, 'buoc2-sau-dbl-click');
    return verdict(rows.length === 1, `Lưới sau «Làm mới»: ${rows.length} dòng «${f}». Request ghi (POST) = ${creates.length}: ${creates.map((x) => x.s + ' ' + x.b.slice(0, 90)).join(' ; ')}.`);
  });

  await tc('HKG_TVT_37', {}, async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); await W.sfTool(page, /Thư mục mới/); await page.waitForTimeout(1500); let d = await W.sfDlg(page); if (!d) return BLK('Không mở được dialog «Thư mục».');
    await d.locator('input').first().fill(f); await page.keyboard.press('Escape'); await page.waitForTimeout(1000); const afterEsc = !!(await W.sfDlg(page)); let afterOut = null;
    if (afterEsc) { await page.mouse.click(5, 450); await page.waitForTimeout(1000); afterOut = !!(await W.sfDlg(page)); }
    let afterX = null; if (afterEsc && afterOut !== false) { const x = await W.visibleLast(page.locator('.e-dialog.e-popup-open .e-dlg-closeicon-btn')); if (x) await x.click().catch(() => null); await page.waitForTimeout(800); afterX = !!(await W.sfDlg(page)); }
    await c.ev(page, 'buoc3-sau-dong'); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag);
    return verdict(rows.length === 0 && afterX !== true, `Esc: dialog ${afterEsc ? 'còn mở' : 'đóng'}; bấm ngoài: ${afterOut === null ? '(không cần)' : afterOut ? 'còn mở' : 'đóng'}; X: ${afterX === null ? '(không cần)' : afterX ? 'còn mở' : 'đóng'}; dòng «${f}» ở lưới = ${rows.length} (có → Failed: đóng dialog mà vẫn tạo). [PENDING Q-HKG-68: đóng hay giữ — chỉ chép].`);
  });

  // ═══════════════════════ UC-05 Tải lên ═══════════════════════
  await tc('HKG_TVT_39', {}, async (c, tag) => {
    await W.sfOpen(page); const n0 = (await names(page)).length; apiW.length = 0;
    if (!(await page.locator('.e-filemanager input[type=file]').count())) return BLK('Không có ô chọn tệp ở gốc «Thư viện văn bản».');
    const t = await upload(page, nm(tag, 'Gốc.pdf'), V('valid_pdf_100KB.pdf'), 'application/pdf', 4500); const toast = await W.toasts(page); await c.ev(page, 'buoc2-thong-bao'); await refresh(page); const n1 = (await names(page)).length; const ups = apiW.filter((x) => /Upload/i.test(x.p) && x.s < 300);
    await toPersonal(page); await search(page, `${tag} ${RUN}`); const body = await W.bodyText(page); const noRes = /Không có kết quả/.test(body); const found = mine(await names(page), tag).length; await c.ev(page, 'buoc3-tim-trong-ca-nhan'); await clearSearch(page);
    return verdict(n0 === 2 && n1 === 2 && ups.length === 0 && found === 0 && noRes, `Thông báo = «${(toast + ' ' + t).trim()}»; request tải lên 2xx = ${ups.length}; lưới gốc ${n0}→${n1}; tìm «${tag} ${RUN}» ở thư viện cá nhân: ${found} dòng, «Không có kết quả» = ${noRes}. [PENDING Q-HKG-216: chữ thông báo — chép].`);
  });

  await tc('HKG_TVT_41', {}, async (c, tag) => {
    await toPersonal(page); const A = nm(tag, 'TM-A'); const B = nm(tag, 'TM-B'); if (!(await mkIn(page, A)).ok) return BLK(NOSETUP);
    if (!(await mkIn(page, B)).ok) return BLK('Không tạo/vào được TM-B.');
    const t = await upload(page, nm(tag, 'Cấp 2.pdf'), V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(page); const inB = await names(page); const row = inB.find((r) => r.includes('Cấp 2.pdf')); await c.ev(page, 'buoc3-trong-TM-B');
    await page.locator('.e-filemanager .e-nav-upward').first().click({ force: true }).catch(() => null); await page.waitForTimeout(2500); const inA = await names(page); await c.ev(page, 'buoc4-TM-A');
    return verdict(!!row && nearNow(row) && inA.length === 1 && inA[0].includes('TM-B'), `Trong TM-B: «${row || 'không thấy'}» (thời gian ≈ hiện tại = ${nearNow(row)}); TM-A: ${inA.length} dòng [${inA.map((r) => r.split(' ').slice(3, 5).join(' ')).join(' | ')}] (chỉ TM-B, không tệp = ${inA.length === 1 && inA[0].includes('TM-B')}). Dialog tải: «${t}».`);
  });

  await tc('HKG_TVT_43', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypmp42'), Buffer.alloc(8), Buffer.from('mp42isom'), Buffer.alloc(2048)]); const mp3 = Buffer.concat([Buffer.from('ID3'), Buffer.from([3, 0, 0, 0, 0, 0, 0]), Buffer.from([0xff, 0xfb, 0x90, 0x00]), Buffer.alloc(2048)]);
    const t1 = await upload(page, nm(tag, 'Video.mp4'), mp4, 'video/mp4'); const t2 = await upload(page, nm(tag, 'Âm thanh.mp3'), mp3, 'audio/mpeg'); await refresh(page); const rows = await names(page); const v = rows.find((r) => r.includes('Video.mp4')); const a = rows.find((r) => r.includes('Âm thanh.mp3')); await c.ev(page, 'buoc3-luoi');
    return verdict(!!v && !!a && nearNow(v) && nearNow(a), `mp4: «${v || 'KHÔNG lên'}» (dialog «${t1}»); mp3: «${a || 'KHÔNG lên'}» (dialog «${t2}»). (Không có fixture mp4/mp3 trong shared/ — dùng tệp tổng hợp tối thiểu đúng chữ ký, K-02; chỉ kiểm cổng đuôi.)`);
  });

  const uploadObs = async (c, tag, nameSuffix, buf, mime, what, pend) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    apiW.length = 0; const t = await upload(page, nm(tag, nameSuffix), buf, mime); const toast = await W.toasts(page); await c.ev(page, 'buoc3-thong-bao'); await refresh(page); const rows = mine(await names(page), tag); const up = apiW.filter((x) => /Upload/i.test(x.p));
    return { s, t, toast, rows, up };
  };
  await tc('HKG_TVT_46', {}, async (c, tag) => { const o = await uploadObs(c, tag, 'Bảng.csv', fs.readFileSync(V('valid_csv_1KB.csv')), 'text/csv'); if (o.status) return o; return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `.csv: dialog «${o.t}», toast «${o.toast}»; có dòng .csv ở lưới = ${o.rows.some((r) => r.includes('.csv'))}; request tải lên: ${o.up.map((x) => x.s).join(',') || 'không'}. [PENDING Q-HKG-212: chặn hay nhận — chỉ chép].`); });
  await tc('HKG_TVT_47', {}, async (c, tag) => { const o = await uploadObs(c, tag, 'HOA.PDF', fs.readFileSync(V('valid_pdf_100KB.pdf')), 'application/pdf'); if (o.status) return o; return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `Đuôi .PDF: dialog «${o.t}», toast «${o.toast}»; dòng ở lưới: [${o.rows.join(' | ') || 'không có'}] (tên giữ «.PDF» = ${o.rows.some((r) => r.includes('HOA.PDF'))}). [PENDING Q-HKG-212: chỉ chép].`); });
  await tc('HKG_TVT_48', {}, async (c, tag) => {
    const src = MM('mismatch_pe_content_as_pdf.pdf'); if (!fs.existsSync(src)) return blocked('DATA', 'Thiếu fixture mismatch_pe_content_as_pdf.pdf.');
    const o = await uploadObs(c, tag, 'Giả.pdf', fs.readFileSync(src), 'application/pdf'); if (o.status) return o;
    let dl = 'không lên nên không tải'; const row = o.rows.find((r) => r.includes('Giả.pdf'));
    if (row) { await sel1(page, 'Giả.pdf'); const d = await download(page, () => W.sfTool(page, /^\s*Tải xuống\s*$/)); dl = d ? `tải về «${d.name}», ${d.buf.length} B, 2 byte đầu = ${d.buf.slice(0, 2).toString('latin1')}` : 'bấm Tải xuống nhưng không có sự kiện tải về'; await c.ev(page, 'buoc3-tai-xuong'); }
    const ok = !row && !/Exception|stack/i.test(await W.bodyText(page));
    return verdict(ok, `D-97 / Q-HKG-132: không cho nhận .exe đổi đuôi .pdf. dialog «${o.t}», toast «${o.toast}»; ở lưới = ${!!row}; ${dl}. Nhận vào lưới → Failed.`);
  });
  await tc('HKG_TVT_49', {}, async (c, tag) => { const o = await uploadObs(c, tag, 'Rỗng.pdf', fs.readFileSync(EMPTY('empty_pdf_0B.pdf')), 'application/pdf'); if (o.status) return o; return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `Tệp 0 byte: dialog «${o.t}», toast «${o.toast}»; dòng ở lưới: [${o.rows.join(' | ') || 'không có'}]. [PENDING Q-HKG-212: chỉ chép].`); });
  await tc('HKG_TVT_50', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    // Playwright cấm buffer >50MB → ghi file tạm rồi truyền path (cùng pattern w4-s4).
    const bytes = 50 * 1024 * 1024 + 1024;
    const tmpDir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'qa-tvt50-'));
    const tmpFp = path.join(tmpDir, nm(tag, 'Lớn.pdf'));
    const big = synth(bytes);
    fs.writeFileSync(tmpFp, big);
    const t0 = Date.now(); apiW.length = 0;
    try {
      await page.locator('.e-filemanager input[type=file]').first().setInputFiles(tmpFp);
      let done = false; for (let i = 0; i < 40 && !done; i++) { await page.waitForTimeout(3000); const d = await W.sfDlg(page); const txt = d ? (await d.innerText()).replace(/\s+/g, ' ') : ''; done = !d || /Đã hoàn thành|thành công|lỗi|không|Failed|Success|100%/i.test(txt); }
      const secs = Math.round((Date.now() - t0) / 1000); const dtxt = await dumpDlg(page); const toast = await W.toasts(page); await c.ev(page, 'buoc2-sau-tai'); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag); const alive = await page.evaluate(() => document.readyState);
      return verdict(alive === 'complete' && !/Exception|stack/i.test(await W.bodyText(page)), `Tệp tổng hợp 50 MB + 1 KB (không có fixture ~50MB trong shared/ — sinh tại chỗ, K-02): ${secs}s từ lúc chọn; dialog «${dtxt}»; toast «${toast}»; dòng ở lưới: [${rows.join(' | ') || 'không có'}]; request tải lên: ${apiW.filter((x) => /Upload/i.test(x.p)).map((x) => x.s).join(',') || 'không'}. Giao diện phản hồi (không treo) = true. [PENDING Q-HKG-26: nhận/chặn — chỉ chép].`);
    } finally {
      try { fs.unlinkSync(tmpFp); } catch (_) {}
      try { fs.rmdirSync(tmpDir); } catch (_) {}
    }
  });
  await tc('HKG_TVT_51', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    apiW.length = 0; await page.locator('.e-filemanager input[type=file]').first().setInputFiles([{ name: nm(tag, 'Hợp lệ.pdf'), mimeType: 'application/pdf', buffer: fs.readFileSync(V('valid_pdf_100KB.pdf')) }, { name: nm(tag, 'x.exe'), mimeType: 'application/octet-stream', buffer: fs.readFileSync(INV('invalid_exe_10KB.exe')) }]);
    await page.waitForTimeout(8000); const dtxt = await dumpDlg(page); await c.ev(page, 'buoc3-dialog'); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag);
    return verdict(!rows.some((r) => r.includes('.exe')), `Dialog «${dtxt}»; dòng ở lưới: [${rows.join(' | ') || 'không có'}]; có .exe = ${rows.some((r) => r.includes('.exe'))} (có → Failed như TVT_44); có «Hợp lệ.pdf» = ${rows.some((r) => r.includes('Hợp lệ.pdf'))}. [PENDING Q-HKG-212: hợp lệ lên + .exe báo riêng hay từ chối cả lô — chỉ chép].`);
  });
  await tc('HKG_TVT_52', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP); const fname = nm(tag, 'Biên bản họp đợt 2 — Ủy ban.pdf');
    await upload(page, fname, V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(page); const row = (await names(page)).find((r) => r.includes('Biên bản họp đợt 2 — Ủy ban.pdf')); await c.ev(page, 'buoc1-luoi');
    if (!row) return verdict(false, 'Tệp tên tiếng Việt không hiện ở lưới.');
    await sel1(page, 'Ủy ban.pdf'); const d = await download(page, () => W.sfTool(page, /^\s*Tải xuống\s*$/)); await c.ev(page, 'buoc2-sau-tai-xuong');
    return verdict(row.includes(fname) && !!d && d.name === fname && d.buf.slice(0, 4).toString() === '%PDF', `Lưới «${row}» (đúng từng ký tự = ${row.includes(fname)}); tải về «${d ? d.name : 'không có'}» (đúng tên = ${d && d.name === fname}), ${d ? d.buf.length : 0} B, mở được PDF (%PDF) = ${!!d && d.buf.slice(0, 4).toString() === '%PDF'}.`);
  });
  await tc('HKG_TVT_53', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP); const long = nm(tag, '').padEnd(251, 'a') + '.pdf'; apiW.length = 0;
    const t = await upload(page, long, V('valid_pdf_100KB.pdf'), 'application/pdf'); const toast = await W.toasts(page); await refresh(page); const rows = mine(await names(page), tag); await c.ev(page, 'buoc3-luoi');
    const tip = await page.evaluate(() => { const e = [...document.querySelectorAll('.e-filemanager .e-row')].find((r) => r.getClientRects().length && /aaaa/.test(r.innerText)); const t = e && (e.querySelector('[title]') || e); return t ? (t.getAttribute('title') || '').length : null; });
    const hs = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `Tên ${long.length} ký tự: dialog «${t}», toast «${toast}»; tạo được = ${rows.length > 0}; độ dài tên hiện ở lưới ≈ ${rows[0] ? rows[0].replace(/ \d{2}\/\d{2}\/\d{4}.*$/, '').length : '—'}; tooltip title dài ${tip === null ? 'không có' : tip}; cuộn ngang trang = ${hs}. [PENDING Q-HKG-213: chỉ chép].`);
  });
  await tc('HKG_TVT_55', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    await page.locator('.e-filemanager input[type=file]').first().setInputFiles({ name: nm(tag, 'Hủy.pdf'), mimeType: 'application/pdf', buffer: fs.readFileSync(V('valid_pdf_10MB.pdf')) });
    let cancelled = false; let how = 'không thấy nút hủy';
    for (let i = 0; i < 12 && !cancelled; i++) { await page.waitForTimeout(250); const btn = await W.visibleLast(page.locator('.e-dialog.e-popup-open .e-file-remove-btn, .e-dialog.e-popup-open .e-file-delete-btn, .e-dialog.e-popup-open .e-file-abort-btn, .e-dialog.e-popup-open [class*="remove"], .e-dialog.e-popup-open [class*="abort"]')); if (btn) { await btn.click().catch(() => null); cancelled = true; how = 'đã bấm nút hủy trên dòng tệp'; } }
    await page.waitForTimeout(3000); const dtxt = await dumpDlg(page); await c.ev(page, 'buoc2-sau-huy'); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag); await c.ev(page, 'buoc3-luoi');
    if (!cancelled) return blocked('TOOL', `Không bấm được hủy trước khi tải xong (${how}; tải 10 MB xong quá nhanh hoặc dialog không có nút hủy) — vế «hủy khi đang tải» Blocked theo TC. Dialog «${dtxt}»; dòng ở lưới: [${rows.join(' | ') || 'không có'}].`);
    const bad = rows.filter((r) => /\b0 KB\b|\b0 B\b/.test(r));
    return verdict(bad.length === 0, `${how}; dialog «${dtxt}»; dòng ở lưới: [${rows.join(' | ') || 'không có'}]; dòng hỏng (0 byte) = ${bad.length}.`);
  });
  await tc('HKG_TVT_56', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    const fname = nm(tag, 'Kéo thả.pdf'); const b64 = fs.readFileSync(V('valid_pdf_100KB.pdf')).toString('base64');
    const dropped = await page.evaluate(async ({ b64, fname }) => { const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); const f = new File([bin], fname, { type: 'application/pdf' }); const dt = new DataTransfer(); dt.items.add(f); const t = document.querySelector('.e-filemanager .e-content') || document.querySelector('.e-filemanager'); const r = t.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.x + 50, clientY: r.y + 50 }; for (const ev of ['dragenter', 'dragover', 'drop']) t.dispatchEvent(new DragEvent(ev, o)); return true; }, { b64, fname });
    await page.waitForTimeout(6000); const dtxt = await dumpDlg(page); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag); await c.ev(page, 'buoc3-luoi');
    if (!rows.length) return blocked('TOOL', `Mô phỏng sự kiện drop (DataTransfer) lên vùng lưới không sinh tệp (dialog «${dtxt}»). Không phân biệt được «không hỗ trợ kéo thả» với «sự kiện giả không kích hoạt» — Playwright không kéo tệp từ cửa sổ hệ điều hành; QA kiểm tay.`);
    return verdict(rows.some((r) => r.includes('Kéo thả.pdf') && nearNow(r)), `Sau drop mô phỏng: [${rows.join(' | ')}]; dialog «${dtxt}».`);
  });

  // ═══════════════════════ UC-06 Tải xuống, Chi tiết ═══════════════════════
  await tc('HKG_TVT_58', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    await up1(tag, 'A.pdf'); await upload(page, nm(tag, 'B.docx'), V('valid_docx_50KB.docx')); await refresh(page); if (mine(await names(page), tag).length !== 2) return BLK('Bước dựng không ra 2 tệp.');
    await sel1(page, 'A.pdf'); await selAdd(page, 'B.docx'); const dls = []; page.on('download', (d) => dls.push(d));
    await W.sfTool(page, /^\s*Tải xuống\s*$/); await page.waitForTimeout(10000); page.removeAllListeners('download'); await c.ev(page, 'buoc2-sau-tai-xuong');
    const infos = []; for (const d of dls) { const p = await d.path(); const buf = fs.readFileSync(p); infos.push({ name: d.suggestedFilename(), size: buf.length, zip: buf.slice(0, 2).toString() === 'PK', buf }); }
    let inside = []; for (const i of infos) if (i.zip) { try { const z = await W.JSZip.loadAsync(i.buf); inside = Object.keys(z.files); } catch (_) {} }
    const okAll = infos.length === 2 || (infos.length === 1 && infos[0].zip && inside.length === 2);
    return verdict(okAll, `Số tải về = ${infos.length}: ${infos.map((i) => `«${i.name}» ${i.size} B${i.zip ? ' (zip)' : ''}`).join(' ; ') || 'không có'}${inside.length ? `; trong zip: [${inside.join(' | ')}]` : ''}. [PENDING Q-HKG-215: tệp nén hay hai tệp — chép].`);
  });
  await tc('HKG_TVT_59', {}, async (c, tag) => {
    await toPersonal(page); const P = nm(tag, 'TM'); if (!(await mkIn(page, P)).ok) return BLK(NOSETUP);
    if (!(await mkIn(page, nm(tag, 'TM-Con'))).ok) return BLK('Không tạo/vào được TM-Con.');
    await up1(tag, 'A.pdf'); await upload(page, nm(tag, 'B.docx'), V('valid_docx_50KB.docx')); await refresh(page); if (mine(await names(page), tag).length !== 2) return BLK('Bước dựng không ra 2 tệp.');
    await page.locator('.e-filemanager .e-nav-upward').first().click({ force: true }).catch(() => null); await page.waitForTimeout(2500); await sel1(page, 'TM-Con'); const tb = await tbar(page); await c.ev(page, 'buoc2-chon-thu-muc');
    const has = tb.find((x) => x.t === 'Tải xuống' && !x.dis);
    if (!has) return blocked('FEATURE', `Chọn thư mục «TM-Con» (có 2 tệp): thanh công cụ [${tb.map((x) => x.t + (x.dis ? '(mờ)' : '')).join(' · ')}] — không có nút «Tải xuống» → vế tải thư mục Blocked theo TC. [PENDING Q-HKG-215].`);
    const d = await download(page, () => W.sfTool(page, /^\s*Tải xuống\s*$/)); let inside = []; if (d && d.buf.slice(0, 2).toString() === 'PK') { const z = await W.JSZip.loadAsync(d.buf); inside = Object.keys(z.files); }
    return verdict(!!d && inside.filter((x) => /\.(pdf|docx)$/.test(x)).length >= 2, `Tải thư mục: «${d ? d.name : 'không có'}» ${d ? d.buf.length : 0} B; trong zip: [${inside.join(' | ')}]. [PENDING Q-HKG-215: dạng tải về — chép].`);
  });
  await tc('HKG_TVT_60', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP); await up1(tag, 'Xem.pdf'); await refresh(page); const row = (await names(page)).find((r) => r.includes('Xem.pdf')); if (!row || !nearNow(row)) return BLK('Bước dựng không ra tệp «Xem.pdf».');
    const pages0 = page.context().pages().length; let dl = null; page.once('download', (d) => { dl = d.suggestedFilename(); });
    const r = await W.visibleLast(W.sfRows(page).filter({ hasText: 'Xem.pdf' })); await r.dblclick(); await page.waitForTimeout(4000); const pages1 = page.context().pages().length; const modal = await modalTxt(page); await c.ev(page, 'buoc2-sau-nhap-dup');
    const extra = page.context().pages().filter((x) => x !== page); const urls = extra.map((x) => x.url()); for (const x of extra) await x.close().catch(() => null); await W.sfClose(page); const back = (await names(page)).some((r2) => r2.includes('Xem.pdf'));
    return verdict(back && !/Exception|stack/i.test(await W.bodyText(page)), `Nhấp đúp tệp: số tab ${pages0}→${pages1}${urls.length ? ` (tab mới: ${urls.join(', ')})` : ''}; popup «${modal}»; tải về = ${dl || 'không'}; quay về lưới thấy lại tệp = ${back}. [PENDING Q-HKG-215: mở xem trước / tải / không làm gì — chép].`);
  });
  await tc('HKG_TVT_61', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP); await up1(tag, 'Chi tiết.pdf'); await refresh(page); const row = (await names(page)).find((r) => r.includes('Chi tiết.pdf')); if (!row || !nearNow(row)) return BLK('Bước dựng không ra tệp.');
    await sel1(page, 'Chi tiết.pdf'); let opened = await W.sfTool(page, /Chi tiết/); if (!opened) { const r = await W.visibleLast(W.sfRows(page).filter({ hasText: 'Chi tiết.pdf' })); await r.click({ button: 'right' }).catch(() => null); await page.waitForTimeout(800); opened = await ctxClick(page, /^\s*Chi tiết\s*$/); }
    await page.waitForTimeout(1500); const d1 = await dumpDlg(page); await c.ev(page, 'buoc2-chi-tiet-tep'); await W.sfClose(page);
    await refresh(page); const op2 = await W.sfTool(page, /Chi tiết/); await page.waitForTimeout(1500); const d2 = await dumpDlg(page); await c.ev(page, 'buoc3-chi-tiet-khong-chon'); await W.sfClose(page);
    const kb = /(\d+(?:[.,]\d+)?)\s*KB/.exec(d1); const sizeOk = kb && Math.abs(parseFloat(kb[1].replace(',', '.')) - 100) < 15;
    return verdict(opened && /Kích thước/.test(d1) && !!sizeOk, `Chi tiết tệp: «${d1}» (kích thước ≈ 100 KB = ${!!sizeOk}). Không chọn dòng: nút «Chi tiết» ${op2 ? 'bấm được' : 'không có ở thanh công cụ'}, popup «${d2}». Cột «Mô tả»: nhập ở đâu — [PENDING Q-HKG-215: chỉ chép]. Chính tả: nguyên văn ở trên cho QA soát.`);
  });

  // ═══════════════════════ UC-07 Đổi tên · UC-08 Xóa ═══════════════════════
  const withFile = async (c, tag, suffix, src = 'valid_pdf_100KB.pdf', mime = 'application/pdf') => { const s = await setupTM(c, tag); if (!s.ok) return null; await upload(page, nm(tag, suffix), V(src), mime); await refresh(page); const row = (await names(page)).find((r) => r.includes(suffix)); return row && nearNow(row) ? { f: s.f, row } : null; };
  await tc('HKG_TVT_64', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Giữ tên.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    await sel1(page, 'Giữ tên.pdf'); if (!(await W.sfTool(page, /^\s*Đổi tên\s*$/))) return BLK('Không có nút «Đổi tên» khi chọn tệp (Spec mismatch R-75).');
    await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return BLK('Không mở dialog đổi tên.'); await d.locator('input').first().fill(''); await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(2000);
    const txt = (await dumpDlg(page)) + ' ' + (await W.toasts(page)); await c.ev(page, 'buoc3-bao-loi'); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag).filter((r) => r.includes('.pdf'));
    return verdict(rows.length === 1 && rows[0].includes('Giữ tên.pdf') && txt.trim().length > 0, `Thông báo = «${txt.trim().slice(0, 200)}» (chép nguyên văn; chữ khác «Tên tệp hoặc thư mục không được để trống.» không Failed); tệp sau: [${rows.join(' | ')}].`);
  });
  await tc('HKG_TVT_66', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'DoiDuoi.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    await sel1(page, 'DoiDuoi.pdf'); if (!(await W.sfTool(page, /^\s*Đổi tên\s*$/))) return BLK('Không có nút «Đổi tên».');
    await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return BLK('Không mở dialog đổi tên.');
    // Thử đổi sang .exe
    await d.locator('input').first().fill(nm(tag, 'DoiDuoi.exe'));
    await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(2000);
    const txtExe = (await dumpDlg(page)) + ' ' + (await W.toasts(page)); await c.ev(page, 'buoc2-doi-sang-exe');
    // Thử bỏ đuôi file
    await d.locator('input').first().fill(nm(tag, 'DoiDuoiKhongDuoi'));
    await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(2000);
    const txtNoExt = (await dumpDlg(page)) + ' ' + (await W.toasts(page)); await c.ev(page, 'buoc3-bo-duoi');
    await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag);
    return verdict(!/Exception|stack|50\d/i.test(await W.bodyText(page)), `Đổi tên .pdf -> .exe: thông báo «${txtExe.trim().slice(0, 160)}»; bỏ đuôi: thông báo «${txtNoExt.trim().slice(0, 160)}»; tệp sau đó: [${rows.join(' | ')}].`);
  });
  await tc('HKG_TVT_67', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Nguyên.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    await sel1(page, 'Nguyên.pdf'); if (!(await W.sfTool(page, /^\s*Đổi tên\s*$/))) return BLK('Không có nút «Đổi tên».'); await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return BLK('Không mở dialog đổi tên.');
    apiW.length = 0; await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(2500); const txt = (await dumpDlg(page)) + ' ' + (await W.toasts(page)); await c.ev(page, 'buoc3-sau-luu'); await W.sfClose(page); await refresh(page); const rows = mine(await names(page), tag).filter((r) => r.includes('.pdf'));
    return verdict(rows.length === 1 && !/đã tồn tại|already exist/i.test(txt), `Giữ nguyên tên → lưu: thông báo «${txt.trim().slice(0, 160)}»; request ghi: ${apiW.map((x) => x.s).join(',') || 'không'}; lưới sau: ${rows.length} dòng [${rows.join(' | ')}].`);
  });
  await tc('HKG_TVT_70', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Còn.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    await sel1(page, 'Còn.pdf'); await W.sfTool(page, /^\s*Xóa\s*$/); await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return BLK('Không mở hộp xác nhận xóa.'); const txt = await dumpDlg(page); await c.ev(page, 'buoc2-hop-xac-nhan');
    const btn = d.locator('button').filter({ hasText: /^\s*Không\s*$/ }).first(); await btn.click(); await page.waitForTimeout(1500); const still = !!(await W.sfDlg(page)); await refresh(page); const rows = (await names(page)).filter((r) => r.includes('Còn.pdf'));
    return verdict(!still && rows.length === 1, `Hộp «${txt}»; bấm «Không» → hộp ${still ? 'còn mở' : 'đóng'}; tệp còn = ${rows.length === 1}.`);
  });
  await tc('HKG_TVT_71', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    await up1(tag, 'A.pdf'); await upload(page, nm(tag, 'B.docx'), V('valid_docx_50KB.docx')); await upload(page, nm(tag, 'C.jpg'), V('valid_jpg_500KB.jpg'), 'image/jpeg'); await refresh(page); if (mine(await names(page), tag).length !== 3) return BLK('Bước dựng không ra 3 tệp.');
    await sel1(page, 'A.pdf'); await selAdd(page, 'B.docx'); await W.sfTool(page, /^\s*Xóa\s*$/); await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return BLK('Không mở hộp xác nhận xóa.'); const txt = await dumpDlg(page); await c.ev(page, 'buoc2-hop-xac-nhan');
    await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(3000); await refresh(page); const rows = mine(await names(page), tag); await c.ev(page, 'buoc3-sau-xoa');
    return verdict(rows.length === 1 && rows[0].includes('C.jpg'), `Hộp xác nhận «${txt}»; sau xóa còn: [${rows.join(' | ')}] (kỳ vọng chỉ …C.jpg).`);
  });
  await tc('HKG_TVT_72', {}, async (c, tag) => {
    await toPersonal(page); const f = nm(tag, 'TM'); await W.sfMkdir(page, f); const row = (await names(page)).find((r) => r.includes(f)); if (!row) return BLK(NOSETUP);
    await sel1(page, f);
    let used = 'toolbar';
    if (!(await W.sfTool(page, /^\s*Xóa\s*$/))) {
      const r = await W.visibleLast(W.sfRows(page).filter({ hasText: f }));
      if (!r) return blocked('TOOL', 'Không còn dòng thư mục để xóa sau khi chọn.');
      await r.click({ button: 'right' }); await page.waitForTimeout(800);
      if (!(await ctxClick(page, /^\s*Xóa\s*$/))) return blocked('TOOL', 'Không bấm được «Xóa» trên toolbar cũng như context menu — không chấm FEATURE.');
      used = 'context-menu';
    }
    await page.waitForTimeout(1500); const d = await W.sfDlg(page); if (!d) return blocked('TOOL', `Đã bấm Xóa (${used}) nhưng không mở hộp xác nhận — có thể xóa ngay không hỏi; không gắn FEATURE.`); const txt = await dumpDlg(page); await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(3000); await refresh(page);
    const inGrid = (await names(page)).some((r) => r.includes(f)); const inTree = (await treeNames(page)).some((t) => t.includes(f)); await c.ev(page, 'buoc2-sau-xoa');
    await page.reload({ waitUntil: 'networkidle' }); await toPersonal(page); const after = (await names(page)).some((r) => r.includes(f)); await c.ev(page, 'buoc3-sau-F5');
    return verdict(!inGrid && !inTree && !after, `Xóa qua ${used}. Hộp «${txt}»; sau xóa: còn ở lưới = ${inGrid}, còn ở cây = ${inTree}; sau F5 còn = ${after}.`);
  });
  await tc('HKG_TVT_74', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Hai tab.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const B = await adm.ctx.newPage(); hook(B);
    try {
      await toPersonal(B); await W.sfEnter(B, w.f); const seenB = (await names(B)).some((r) => r.includes('Hai tab.pdf')); await c.ev(B, 'buoc2-tab-B');
      await sel1(page, 'Hai tab.pdf'); await W.sfTool(page, /^\s*Xóa\s*$/); await page.waitForTimeout(1200); const d = await W.sfDlg(page); if (d) await d.locator('.e-footer-content button').first().click(); await page.waitForTimeout(3000); await refresh(page); const goneA = !(await names(page)).some((r) => r.includes('Hai tab.pdf')); await c.ev(page, 'buoc3-tab-A');
      const r = await W.visibleLast(W.sfRows(B).filter({ hasText: 'Hai tab.pdf' })); let dl = 'không chọn được'; let toast1 = ''; let ren = 'không có'; let toast2 = '';
      if (r) { await r.click(); await B.waitForTimeout(800); const got = await download(B, () => W.sfTool(B, /^\s*Tải xuống\s*$/), 12000); toast1 = await W.toastPoll(B, 12); dl = got ? `tải được ${got.buf.length} B` : 'không có tệp tải về'; await c.ev(B, 'buoc4-tai-xuong');
        await W.sfTool(B, /^\s*Đổi tên\s*$/); await B.waitForTimeout(1200); const dd = await W.sfDlg(B); if (dd) { await dd.locator('input').first().fill(nm(tag, 'Hồi sinh.pdf')); await dd.locator('.e-footer-content button').first().click(); await B.waitForTimeout(2500); ren = 'đã gửi đổi tên'; toast2 = (await dumpDlg(B)) + ' ' + (await W.toasts(B)); } await W.sfClose(B); await c.ev(B, 'buoc5-doi-ten'); }
      await refresh(B); const rowsB = mine(await names(B), tag).filter((x) => /Hai tab|Hồi sinh/.test(x));
      return verdict(seenB && goneA && rowsB.length === 0, `Tab B thấy tệp = ${seenB}; tab A xóa → mất = ${goneA}. Tab B (chưa làm mới) Tải xuống: ${dl}, thông báo «${toast1}» (chép — Q-HKG-81); Đổi tên: ${ren}, thông báo «${toast2.trim().slice(0, 160)}». Sau làm mới tab B còn tệp «Hai tab»/«Hồi sinh» = ${rowsB.length} (có → Failed: thao tác trên tệp đã xóa tạo lại tệp).`);
    } finally { await B.close().catch(() => null); }
  });

  // ═══════════════════════ UC-09 Tìm kiếm ═══════════════════════
  await tc('HKG_TVT_76', {}, async (c, tag) => {
    await toPersonal(page); const A = nm(tag, 'TM-A'); const Bn = nm(tag, 'TM-B'); if (!(await mkIn(page, A)).ok) return BLK(NOSETUP); if (!(await mkIn(page, Bn)).ok) return BLK('Không vào được TM-B.');
    await up1(tag, 'Sâu.pdf'); await refresh(page); const row = (await names(page)).find((r) => r.includes('Sâu.pdf')); if (!row || !nearNow(row)) return BLK('Bước dựng không ra tệp.');
    await W.sfOpen(page); await search(page, RUN); const fromRoot = await names(page); const bodyR = (await W.bodyText(page)).includes('Đường dẫn'); await c.ev(page, 'buoc2-tim-tu-goc'); await clearSearch(page);
    await toPersonal(page); await search(page, RUN); const fromPer = await names(page); await c.ev(page, 'buoc3-tim-tu-ca-nhan'); await clearSearch(page);
    const sh = (a) => `${a.length} dòng [${a.map((r) => r.split(' ').slice(2, 6).join(' ')).slice(0, 8).join(' | ')}]`;
    return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `Tìm «${RUN}» từ gốc «Thư viện văn bản»: ${sh(fromRoot)} (cột «Đường dẫn» = ${bodyR}); từ «Tài liệu của tôi»: ${sh(fromPer)}. [PENDING Q-HKG-217: phạm vi tìm sâu — chỉ chép].`);
  });
  await tc('HKG_TVT_77', { noClean: true }, async (c) => {
    await W.sfOpen(page); await W.sfEnter(page, 'Thư viện cá nhân'); const n0 = (await names(page)).length; const k = `QA-KHONG-TON-TAI-${RUN}`;
    await search(page, k); const body = await W.bodyText(page); const rows1 = (await names(page)).length; await c.ev(page, 'buoc2-khong-co-ket-qua');
    await clearSearch(page); const n2 = (await names(page)).length; await c.ev(page, 'buoc3-xoa-tu-khoa');
    return verdict(/Không có kết quả/.test(body) && /Thử với từ khóa khác/.test(body) && /Đường dẫn/.test(body) && rows1 === 0 && n2 === n0, `Trước ${n0} dòng; tìm «${k}»: «Không có kết quả» = ${/Không có kết quả/.test(body)}, «Thử với từ khóa khác» = ${/Thử với từ khóa khác/.test(body)}, cột «Đường dẫn» = ${/Đường dẫn/.test(body)}, ${rows1} dòng; xóa từ khóa → ${n2} dòng.`);
  });
  await tc('HKG_TVT_78', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Biên Bản Họp.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const out = []; for (const [lab, kw] of [['chữ thường', `tvt_78 ${RUN} biên bản họp`], ['không dấu', `tvt_78 ${RUN} bien ban hop`]]) { await search(page, kw); const r = mine(await names(page), tag).length + (await names(page)).filter((x) => x.toLowerCase().includes(RUN) && !x.includes('QA-AUTOTEST')).length; out.push(`${lab} «${kw}» → ${r} dòng`); await c.ev(page, 'tim-' + lab.replace(/\s+/g, '-')); await clearSearch(page); }
    return verdict(true, `${out.join('; ')}. [PENDING Q-HKG-76: chữ thường / không dấu có ra tệp không — chỉ chép].`);
  });
  await tc('HKG_TVT_79', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP);
    for (const sx of ['Thường.pdf', 'ab_cd.pdf', 'abXcd.pdf']) await up1(tag, sx); await refresh(page); const have = mine(await names(page), tag); if (have.length !== 3) return BLK(`Bước dựng không ra 3 tệp (${have.length}).`);
    const out = []; let kept = true;
    for (const kw of ['%', '_', '</td>']) { await search(page, kw); const rows = (await names(page)); const mineRows = rows.filter((r) => r.includes(`${tag} ${RUN}`)); const val = await page.locator('.e-filemanager input[placeholder*="Tìm"]').first().inputValue(); if (kw === '</td>') kept = val === '</td>'; out.push(`«${kw}» → ${rows.length} dòng, trong đó tệp case [${mineRows.map((r) => r.split(' ').slice(3, 4).join('')).join(',') || 'không'}]`); await c.ev(page, 'tim-' + (kw === '%' ? 'phan-tram' : kw === '_' ? 'gach-duoi' : 'td')); await clearSearch(page); }
    return verdict(kept && !/Exception|stack/i.test(await W.bodyText(page)), `${out.join('; ')}; ô tìm giữ nguyên «</td>» = ${kept}. Ghi nhận ký tự đại diện SQL nếu «%»/«_» trả mọi tệp / abXcd [PENDING Q-HKG-217].`);
  });
  await tc('HKG_TVT_80', {}, async (c, tag) => {
    const s = await setupTM(c, tag); if (!s.ok) return BLK(NOSETUP); await up1(tag, 'Sao A.pdf'); await upload(page, nm(tag, 'Sao B.docx'), V('valid_docx_50KB.docx')); await refresh(page); if (mine(await names(page), tag).length !== 2) return BLK('Bước dựng không ra 2 tệp.');
    const out = []; for (const kw of [`${tag} ${RUN} Sao*`, `${tag} ${RUN} Sao?.pdf`]) { await search(page, kw); out.push(`«${kw}» → ${mine(await names(page), tag).length} dòng`); await c.ev(page, 'tim-' + (kw.includes('*') ? 'sao' : 'hoi')); await clearSearch(page); }
    return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `${out.join('; ')}. [PENDING Q-HKG-217: «*» «?» là ký tự đại diện hay chữ thường — chỉ chép].`);
  });
  await tc('HKG_TVT_81', {}, async (c, tag) => {
    await toPersonal(page); const A = nm(tag, 'TM-A'); const Bn = nm(tag, 'TM-B'); if (!(await mkIn(page, A)).ok) return BLK(NOSETUP); if (!(await mkIn(page, Bn)).ok) return BLK('Không vào được TM-B.');
    await up1(tag, 'Kết quả.pdf'); await refresh(page); if (!(await names(page)).some((r) => r.includes('Kết quả.pdf'))) return BLK('Bước dựng không ra tệp.');
    await toPersonal(page); await search(page, `${tag} ${RUN}`); const res = await names(page); await c.ev(page, 'buoc2-ket-qua');
    const dirRow = await W.visibleLast(W.sfRows(page).filter({ hasText: 'TM-A' })); let r1 = 'không có dòng thư mục'; if (dirRow) { await dirRow.dblclick().catch(() => null); await page.waitForTimeout(2500); r1 = `đường dẫn «${(await W.sfAddress(page)).join(' › ')}», lưới [${(await names(page)).map((x) => x.split(' ').slice(2, 5).join(' ')).join(' | ')}]`; await c.ev(page, 'buoc2-dup-thu-muc'); }
    await toPersonal(page); await search(page, `${tag} ${RUN}`); const fileRow = await W.visibleLast(W.sfRows(page).filter({ hasText: 'Kết quả.pdf' })); let r2 = 'không có dòng tệp trong kết quả'; if (fileRow) { const pages0 = page.context().pages().length; await fileRow.dblclick().catch(() => null); await page.waitForTimeout(3000); r2 = `tab ${pages0}→${page.context().pages().length}; đường dẫn «${(await W.sfAddress(page)).join(' › ')}»; popup «${await modalTxt(page)}»`; await c.ev(page, 'buoc3-dup-tep'); for (const x of page.context().pages().filter((y) => y !== page)) await x.close().catch(() => null); await W.sfClose(page); }
    await toPersonal(page); await clearSearch(page).catch(() => null);
    return verdict(res.length > 0, `Kết quả tìm «${tag} ${RUN}»: ${res.length} dòng. Nhấp đúp thư mục: ${r1}. Nhấp đúp tệp: ${r2}. [PENDING Q-HKG-217: chỉ chép].`);
  });
  await tc('HKG_TVT_82', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Làm mới.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    await search(page, `${tag} ${RUN} Làm`); const before = mine(await names(page), tag).length; await refresh(page); const kw = await page.locator('.e-filemanager input[placeholder*="Tìm"]').first().inputValue(); const after = mine(await names(page), tag).length; await c.ev(page, 'buoc2-lam-moi-co-tu-khoa');
    const B = await adm.ctx.newPage(); hook(B); let mkB = '';
    try { await toPersonal(B); await W.sfEnter(B, w.f); const m = await W.sfMkdir(B, nm(tag, 'Tab2')); mkB = m.toast; } finally { await B.close().catch(() => null); }
    await clearSearch(page); await refresh(page); const rows = await names(page); await c.ev(page, 'buoc4-sau-lam-moi'); const tab2 = rows.find((r) => r.includes('Tab2'));
    return verdict(!!tab2 && nearNow(tab2), `Làm mới khi có từ khóa: ô tìm = «${kw}»; kết quả ${before}→${after} dòng (giữ từ khóa hay về lưới thường — chép, Q-HKG-55). Tab khác tạo «Tab2» (toast «${mkB}»); sau «Làm mới» ở tab A: dòng «${tab2 || 'KHÔNG thấy'}» (không có → Failed: «Làm mới» không tải dữ liệu mới).`);
  });

  // ═══════════════════════ UC-10/11 Thư viện dùng chung, Chia sẻ ═══════════════════════
  /** Đưa tệp (đang chọn trong thư mục hiện tại) vào dùng chung (thư mục gốc). Trả {toast, modal}. */
  const putShared = async (p, needle) => {
    if (!(await sel1(p, needle))) return { ok: false, toast: 'không chọn được dòng' };
    await W.sfTool(p, /Đưa vào thư viện chung/); await p.waitForTimeout(2500);
    const m0 = p.locator('.ant-modal').last(); if (!(await m0.count())) return { ok: false, toast: 'không mở popup «Đưa vào thư viện chung»' };
    await m0.locator('.ant-select').first().click().catch(() => null); await p.waitForTimeout(1500);
    await p.locator('.ant-select-dropdown [title], .ant-select-dropdown .ant-select-tree-node-content-wrapper, .ant-select-dropdown .ant-select-item').filter({ hasText: 'Thư mục gốc' }).first().click().catch(() => null); await p.waitForTimeout(800);
    await m0.locator('button').filter({ hasText: 'Lưu thông tin' }).click().catch(() => null); const toast = await W.toastPoll(p, 16); await p.waitForTimeout(1500);
    return { ok: /thành công/i.test(toast), toast };
  };
  const clickNamed = async (p, needle) => { const r = await W.visibleLast(W.sfRows(p).filter({ hasText: needle })); if (!r) return false; await r.click().catch(() => null); await p.waitForTimeout(800); return true; };
  /** UI hiện tại: «Đưa vào… › Thư mục gốc» lưu bên trong folder «Thư mục gốc» của Thư viện dùng chung, không nằm ngay root. */
  const sharedRow = async (p, needle) => {
    await toShared(p); await refresh(p);
    let hit = (await names(p)).find((r) => r.includes(needle));
    if (hit) return hit;
    if ((await names(p)).some((r) => /Thư mục gốc/.test(r))) {
      await W.sfEnter(p, 'Thư mục gốc').catch(() => null);
      await refresh(p);
      hit = (await names(p)).find((r) => r.includes(needle));
    }
    return hit;
  };
  const rowState = (r) => (r || '').replace(/QA-AUTOTEST \S+ \d+ /, '').slice(0, 120);

  await tc('HKG_TVT_83', { shared: true }, async (c, tag) => {
    const w = await withFile(c, tag, 'Chung.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    await sel1(page, 'Chung.pdf');
    await W.sfTool(page, /Đưa vào thư viện chung/); await page.waitForTimeout(2500);
    const m0 = page.locator('.ant-modal').last();
    const modalOpened = (await m0.count()) > 0;
    const popupTxt = modalOpened ? (await modalTxt(page)) : 'không mở popup';
    await c.ev(page, 'buoc2-popup-dua-vao');

    let toast = '';
    let apiStatus = 0;
    if (modalOpened) {
      await m0.locator('.ant-select').first().click().catch(() => null); await page.waitForTimeout(1500);
      await page.locator('.ant-select-dropdown [title], .ant-select-dropdown .ant-select-tree-node-content-wrapper, .ant-select-dropdown .ant-select-item').filter({ hasText: 'Thư mục gốc' }).first().click().catch(() => null); await page.waitForTimeout(800);
      apiW.length = 0;
      await m0.locator('button').filter({ hasText: 'Lưu thông tin' }).click().catch(() => null);
      toast = await W.toastPoll(page, 16); await page.waitForTimeout(1500);
      apiStatus = (apiW.find((x) => x.p.includes('FileOperations')) || {}).s || 0;
    }
    await c.ev(page, 'buoc3-sau-luu');

    // Kiểm tra tệp xuất hiện ở Thư viện dùng chung
    const inShared = await sharedRow(page, 'Chung.pdf');
    await c.ev(page, 'buoc4-dung-chung');

    // Kiểm tra tệp gốc còn ở Thư viện cá nhân hay không
    await toPersonal(page); await W.sfEnter(page, w.f); await refresh(page);
    const stillInPersonal = (await names(page)).some((r) => r.includes('Chung.pdf'));
    await c.ev(page, 'buoc5-ca-nhan-kiem-lai');

    return verdict(modalOpened && !!inShared, `Popup: «${popupTxt}»; Lưu thông tin: toast «${toast}», API status ${apiStatus || 'chưa ghi nhận'}; tệp ở Thư viện dùng chung: «${rowState(inShared) || 'KHÔNG THẤY'}»; tệp gốc ở Thư viện cá nhân còn = ${stillInPersonal} (kỳ vọng là bản sao theo D-36 R-36).`);
  });

  await tc('HKG_TVT_84', { shared: true }, async (c, tag) => {
    const w = await withFile(c, tag, 'Chờ duyệt.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const put = await putShared(page, 'Chờ duyệt.pdf'); await c.ev(page, 'buoc2-sau-dua-vao');
    const inA = await sharedRow(page, 'Chờ duyệt.pdf'); await c.ev(page, 'buoc3-dung-chung-admin');
    const ch = await loginR('chu_tri'); let seeCh;
    try { await toShared(ch.page); await refresh(ch.page); seeCh = (await names(ch.page)).find((r) => r.includes('Chờ duyệt.pdf')); await c.ev(ch.page, 'buoc3-dung-chung-chu_tri'); } finally { await ch.ctx.close().catch(() => null); }
    return verdict(put.ok, `Đưa vào chung: thông báo «${put.toast}»; admin_A thấy ở «Thư viện dùng chung»: «${rowState(inA) || 'không thấy'}»; chu_tri thấy: «${rowState(seeCh) || 'không thấy'}». [PENDING Q-HKG-210/211: chu_tri thấy tệp chưa duyệt không — chỉ chép].`);
  });
  await tc('HKG_TVT_85', { shared: true }, async (c, tag) => {
    const w = await withFile(c, tag, 'Duyệt.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const put = await putShared(page, 'Duyệt.pdf'); if (!put.ok) return BLK(`Không đưa được vào dùng chung (${put.toast}) — chặn bởi case gốc TVT_84.`);
    const before = await sharedRow(page, 'Duyệt.pdf'); if (!before) return BLK('Tệp không thấy ở dùng chung sau khi đưa vào.');
    await sel1(page, 'Duyệt.pdf'); const tb = await tbNames(page); await W.sfTool(page, /^\s*Duyệt\s*$/); await page.waitForTimeout(2000); const modal = await modalTxt(page); const toast = await W.toastPoll(page, 14); await c.ev(page, 'buoc2-sau-duyet'); await W.sfClose(page);
    const after = await sharedRow(page, 'Duyệt.pdf');
    const ch = await loginR('chu_tri'); let seeCh; try { seeCh = await sharedRow(ch.page, 'Duyệt.pdf'); await c.ev(ch.page, 'buoc3-chu_tri'); } finally { await ch.ctx.close().catch(() => null); }
    return verdict(true, `Tệp ở dùng chung: «${rowState(before)}». Thanh công cụ khi chọn: [${tb}]. Bấm «Duyệt»: popup «${modal}», thông báo «${toast}»; dòng sau: «${rowState(after)}»; chu_tri thấy: «${rowState(seeCh) || 'không thấy'}». [PENDING Q-HKG-210: chỉ chép]; chính tả: nguyên văn ở trên.`);
  });
  await tc('HKG_TVT_86', { shared: true }, async (c, tag) => {
    const w = await withFile(c, tag, 'Hủy duyệt.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const put = await putShared(page, 'Hủy duyệt.pdf'); if (!put.ok) return BLK(`Không đưa được vào dùng chung (${put.toast}).`);
    await sharedRow(page, 'Hủy duyệt.pdf'); await sel1(page, 'Hủy duyệt.pdf'); await W.sfTool(page, /^\s*Duyệt\s*$/); await page.waitForTimeout(2500); const t1 = await W.toastPoll(page, 10); await W.sfClose(page);
    const mid = await sharedRow(page, 'Hủy duyệt.pdf'); await sel1(page, 'Hủy duyệt.pdf'); await W.sfTool(page, /^\s*Hủy duyệt\s*$/); await page.waitForTimeout(2500); const modal = await modalTxt(page); const t2 = await W.toastPoll(page, 14); await c.ev(page, 'buoc3-sau-huy-duyet'); await W.sfClose(page);
    const end = await sharedRow(page, 'Hủy duyệt.pdf'); const pers = await toPersonal(page) && (await W.sfEnter(page, w.f)) && (await names(page)).some((r) => r.includes('Hủy duyệt.pdf'));
    return verdict(!!mid, `Sau Duyệt (thông báo «${t1}»): «${rowState(mid)}». «Hủy duyệt»: popup «${modal}», thông báo «${t2}»; dòng sau: «${rowState(end) || 'không còn ở dùng chung'}»; bản ở Thư viện cá nhân còn = ${pers}. [PENDING Q-HKG-210: chỉ chép].`);
  });
  await tc('HKG_TVT_87', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Cá nhân.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    await sel1(page, 'Cá nhân.pdf'); const tb = await tbar(page); const duyet = tb.find((x) => x.t === 'Duyệt'); const huy = tb.find((x) => x.t === 'Hủy duyệt');
    let r1 = 'nút mờ — không bấm được'; if (duyet && !duyet.dis) { await W.sfTool(page, /^\s*Duyệt\s*$/); await page.waitForTimeout(2000); r1 = `bấm được: popup «${await modalTxt(page)}», thông báo «${await W.toastPoll(page, 8)}»`; await W.sfClose(page); }
    let r2 = 'nút mờ — không bấm được'; if (huy && !huy.dis) { await W.sfTool(page, /^\s*Hủy duyệt\s*$/); await page.waitForTimeout(2000); r2 = `bấm được: popup «${await modalTxt(page)}», thông báo «${await W.toastPoll(page, 8)}»`; await W.sfClose(page); }
    await c.ev(page, 'buoc2-3-nut'); const inShared = await sharedRow(page, 'Cá nhân.pdf');
    return verdict(true, `Chọn tệp ở Thư viện cá nhân: Duyệt = ${duyet ? (duyet.dis ? 'mờ' : 'bấm được') : 'ẩn'} → ${r1}; Hủy duyệt = ${huy ? (huy.dis ? 'mờ' : 'bấm được') : 'ẩn'} → ${r2}; tệp tự xuất hiện ở dùng chung = ${!!inShared}. [PENDING Q-HKG-210: chỉ chép].`);
  });
  await tc('HKG_TVT_108', { shared: true }, async (c, tag) => {
    // D-120: tệp đã duyệt → «Duyệt» disabled; sau «Hủy duyệt» → «Duyệt» bật lại và duyệt tiếp được.
    // Needle kèm RUN_ID để không dính tệp leftover run trước (đã duyệt → Duyệt mờ).
    const fname = nm(tag, 'ChoDuyetLai.pdf');
    const needle = `${tag} ${RUN} ChoDuyetLai`;
    const w = await withFile(c, tag, 'ChoDuyetLai.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const put = await putShared(page, needle); if (!put.ok) return BLK(`Không đưa được vào dùng chung (${put.toast}).`);
    let row = await sharedRow(page, needle);
    if (!row) return BLK(`Không thấy tệp «${fname}» ở dùng chung sau đưa vào.`);
    let duy0 = null;
    for (let i = 0; i < 3 && (!duy0 || duy0.dis); i++) {
      await sel1(page, needle);
      await page.waitForTimeout(800);
      const tb0 = await tbar(page);
      duy0 = tb0.find((x) => x.t === 'Duyệt');
      if (!duy0 || duy0.dis) await refresh(page);
    }
    await c.ev(page, 'buoc1-truoc-duyet');
    const clicked = await W.sfTool(page, /^\s*Duyệt\s*$/).catch(() => false);
    if ((!duy0 || duy0.dis) && !clicked) return BLK(`Trước duyệt lần 1: nút Duyệt ${!duy0 ? 'không có' : 'đã mờ'} — dòng «${rowState(row)}»; không dựng được trạng thái chờ duyệt.`);
    await page.waitForTimeout(2500); const t1 = await W.toastPoll(page, 10); await W.sfClose(page);
    const st1 = await sharedRow(page, needle); await sel1(page, needle);
    const tb1 = await tbar(page); const duy1 = tb1.find((x) => x.t === 'Duyệt'); const huy1 = tb1.find((x) => x.t === 'Hủy duyệt');
    await c.ev(page, 'buoc2-sau-duyet-disabled');
    const disabledOk = !!(duy1 && duy1.dis);
    if (!huy1 || huy1.dis) {
      return verdict(false, `Sau Duyệt lần 1 (toast «${t1}»): dòng «${rowState(st1)}»; Duyệt=${duy1 ? (duy1.dis ? 'mờ' : 'bấm được') : 'ẩn'}; Hủy duyệt=${huy1 ? (huy1.dis ? 'mờ' : 'bấm được') : 'ẩn'} — không hủy được để đo lại (D-120).`);
    }
    await W.sfTool(page, /^\s*Hủy duyệt\s*$/); await page.waitForTimeout(2500); const tHuy = await W.toastPoll(page, 12); await W.sfClose(page);
    const st2 = await sharedRow(page, needle); await sel1(page, needle);
    const tb2 = await tbar(page); const duy2 = tb2.find((x) => x.t === 'Duyệt');
    await c.ev(page, 'buoc3-sau-huy-duyet-enabled');
    const enabledOk = !!(duy2 && !duy2.dis);
    let reApprove = 'không thử'; let t3 = '';
    if (enabledOk) {
      await W.sfTool(page, /^\s*Duyệt\s*$/); await page.waitForTimeout(2500); t3 = await W.toastPoll(page, 12); await c.ev(page, 'buoc4-duyet-lai'); await W.sfClose(page);
      reApprove = `đã bấm Duyệt lại: toast «${t3}»`;
    }
    const st3 = await sharedRow(page, needle);
    const ok = disabledOk && enabledOk && err5.length === 0;
    return verdict(ok, `D-120: sau Duyệt lần 1 (toast «${t1}») dòng «${rowState(st1)}» → Duyệt ${duy1 ? (duy1.dis ? 'mờ ✓' : 'VẪN BẬT ✗') : 'ẩn ✗'}; sau Hủy duyệt (toast «${tHuy}») dòng «${rowState(st2)}» → Duyệt ${duy2 ? (duy2.dis ? 'vẫn mờ ✗' : 'bật ✓') : 'ẩn ✗'}; ${reApprove}; dòng cuối «${rowState(st3)}».`);
  });

  await tc('HKG_TVT_88', { shared: true }, async (c, tag) => {
    const w = await withFile(c, tag, 'TV Duyet.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const put = await putShared(page, 'TV Duyet.pdf'); if (!put.ok) return BLK(`Không đưa được vào dùng chung (${put.toast}).`);
    const tv = await loginR('thanh_vien'); hook(tv.page);
    try {
      await toShared(tv.page); await refresh(tv.page);
      const seen = (await names(tv.page)).find((r) => r.includes('TV Duyet.pdf'));
      await c.ev(tv.page, 'buoc2-thanh_vien-thay');
      if (!seen) return verdict(true, 'thanh_vien không thấy tệp chưa duyệt ở dùng chung (đúng phân quyền)');
      await sel1(tv.page, 'TV Duyet.pdf'); const tb = await tbNames(tv.page);
      const duyetBtn = (await tbar(tv.page)).find((x) => x.t === 'Duyệt');
      let act = 'nút Duyệt không có / ẩn';
      if (duyetBtn) {
        if (duyetBtn.dis) act = 'nút Duyệt bị làm mờ (không bấm được)';
        else { await W.sfTool(tv.page, /^\s*Duyệt\s*$/); await tv.page.waitForTimeout(2000); act = `bấm được Duyệt: popup «${await modalTxt(tv.page)}», toast «${await W.toastPoll(tv.page, 8)}»`; await W.sfClose(tv.page); }
      }
      await c.ev(tv.page, 'buoc3-thanh_vien-bam-duyet');
      return verdict(!duyetBtn || duyetBtn.dis, `thanh_vien ở Thư viện dùng chung: thanh công cụ [${tb}]; nút Duyệt: ${act} (kỳ vọng: không có quyền duyệt theo D-36 R-36).`);
    } finally { await tv.ctx.close().catch(() => null); }
  });

  await tc('HKG_TVT_91', { shared: true }, async (c, tag) => {
    const w = await withFile(c, tag, 'Cua admin.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const put = await putShared(page, 'Cua admin.pdf'); if (!put.ok) return BLK(`Không đưa được vào dùng chung (${put.toast}).`);
    const tv = await loginR('thanh_vien'); hook(tv.page);
    try {
      await toShared(tv.page); await refresh(tv.page);
      const seen = (await names(tv.page)).find((r) => r.includes('Cua admin.pdf'));
      await c.ev(tv.page, 'buoc2-thanh_vien-thay');
      if (!seen) return verdict(true, 'thanh_vien không thấy tệp của admin ở dùng chung');
      await sel1(tv.page, 'Cua admin.pdf'); const tb = await tbNames(tv.page);
      const renBtn = (await tbar(tv.page)).find((x) => x.t === 'Đổi tên');
      const delBtn = (await tbar(tv.page)).find((x) => x.t === 'Xóa');
      let renAct = 'không có nút Đổi tên';
      if (renBtn) renAct = renBtn.dis ? 'nút Đổi tên bị mờ' : 'bấm được Đổi tên';
      let delAct = 'không có nút Xóa';
      if (delBtn) delAct = delBtn.dis ? 'nút Xóa bị mờ' : 'bấm được Xóa';
      await c.ev(tv.page, 'buoc3-quyen-doi-ten-xoa');
      return verdict((!renBtn || renBtn.dis) && (!delBtn || delBtn.dis), `thanh_vien chọn tệp admin ở dùng chung: thanh công cụ [${tb}]; Đổi tên: ${renAct}; Xóa: ${delAct} (kỳ vọng: không sửa/xóa được tệp người khác theo D-36 R-36).`);
    } finally { await tv.ctx.close().catch(() => null); }
  });

  await tc('HKG_TVT_89', { shared: true }, async (c, tag) => {
    await toShared(page); const f = nm(tag, 'Chung'); const tb0 = await tbNames(page); const mk = await W.sfMkdir(page, f); const d = await dumpDlg(page); await W.sfClose(page); await refresh(page); const made = (await names(page)).some((r) => r.includes(f)); await c.ev(page, 'buoc1-tao-thu-muc');
    let up = 'không thử (không tạo được thư mục)'; if (made) { await W.sfEnter(page, f); const t = await upload(page, nm(tag, 'Trực tiếp.pdf'), V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(page); const rows = (await names(page)).filter((r) => r.includes('Trực tiếp.pdf')); up = `dialog «${t}», dòng ở lưới: [${rows.map(rowState).join(' | ') || 'không có'}]`; await c.ev(page, 'buoc2-tai-len'); }
    return verdict(!/Exception|stack/i.test(await W.bodyText(page)), `admin_A ở «Thư viện dùng chung»: thanh công cụ [${tb0}]; Thư mục mới: toast «${mk.toast}», dialog «${d}», tạo được = ${made}; tải lên: ${up}. [PENDING Q-HKG-211: được hay chặn — chỉ chép].`);
  });
  await tc('HKG_TVT_90', { noClean: true }, async (c, tag) => {
    const tv = await loginR('thanh_vien'); hook(tv.page); let res; let cleanMsg = '';
    try {
      await toShared(tv.page); const f = nm(tag, 'Chung'); const tb0 = await tbNames(tv.page); const mk = await W.sfMkdir(tv.page, f); const d = await dumpDlg(tv.page); await W.sfClose(tv.page); await refresh(tv.page); const made = (await names(tv.page)).some((r) => r.includes(f)); await c.ev(tv.page, 'buoc1-tao-thu-muc');
      let up = 'không thử (không tạo được thư mục)'; if (made) { await W.sfEnter(tv.page, f); const t = await upload(tv.page, nm(tag, 'Cán bộ.pdf'), V('valid_pdf_100KB.pdf'), 'application/pdf'); await refresh(tv.page); up = `dialog «${t}», dòng: [${(await names(tv.page)).filter((r) => r.includes('Cán bộ.pdf')).map(rowState).join(' | ') || 'không có'}]`; await c.ev(tv.page, 'buoc2-tai-len'); }
      await toShared(page); await refresh(page); const adminSees = (await names(page)).filter((r) => r.includes(`${tag} ${RUN}`)).length;
      res = verdict(!/Exception|stack/i.test(await W.bodyText(tv.page)), `thanh_vien ở «Thư viện dùng chung»: thanh công cụ [${tb0}]; Thư mục mới: toast «${mk.toast}», dialog «${d}», tạo được = ${made}; tải lên: ${up}. admin_A thấy dữ liệu thanh_vien vừa tạo = ${adminSees} dòng. [PENDING Q-HKG-211: được hay chặn — chỉ chép].`);
    } finally {
      try { cleanMsg = await sweep(tv.page, toShared, tag, 'thanh_vien · dùng chung'); } catch (e) { cleanMsg = 'CLEANUP_FAILED(thanh_vien): ' + String(e.message).slice(0, 100); }
      let adm2 = ''; try { adm2 = await sweep(page, toShared, tag, 'admin_A · dùng chung'); } catch (e) { adm2 = 'CLEANUP_FAILED(admin): ' + String(e.message).slice(0, 100); }
      c.cleanup = cleanMsg + ' · ' + adm2; await tv.ctx.close().catch(() => null);
    }
    return res;
  });

  // ── Chia sẻ
  const meName = async (al) => { const s = await loginR(al); try { await s.page.goto(W.BASE + '/admin', { waitUntil: 'networkidle' }); await s.page.waitForTimeout(2500); return await s.page.evaluate(() => { const e = [...document.querySelectorAll('aside, .ant-layout-sider, nav')].map((x) => x.innerText).join('\n').split('\n').map((x) => x.trim()).filter(Boolean); return e[e.length - 2] || ''; }); } finally { await s.ctx.close().catch(() => null); } };
  let chuTriName = null;
  const shareTo = async (p, needle, who) => {
    if (!(await sel1(p, needle))) return { ok: false, msg: 'không chọn được tệp' };
    await W.sfTool(p, /Chia sẻ tài liệu/); await p.waitForTimeout(3500); const m = p.locator('.ant-modal').last(); if (!(await m.count())) return { ok: false, msg: 'không mở popup chia sẻ' };
    const si = m.locator('input[placeholder*="Tìm"]').first(); await si.fill(who); await si.press('Enter'); await p.waitForTimeout(3000);
    const row = m.locator('tr, .ant-table-row').filter({ hasText: who }).first(); if (!(await row.count())) return { ok: false, msg: `không thấy «${who}» trong danh sách: «${(await modalTxt(p)).slice(0, 200)}»` };
    await row.locator('input[type=checkbox], .ant-checkbox').first().click().catch(() => null); await p.waitForTimeout(500);
    await m.locator('button').filter({ hasText: /^\s*Chia sẻ\s*$/ }).last().click().catch(() => null); const toast = await W.toastPoll(p, 16); await p.waitForTimeout(1500);
    return { ok: /thành công/i.test(toast), msg: toast };
  };
  const chuTriSees = async (needle) => { const ch = await loginR('chu_tri'); try { await ch.page.goto(W.BASE + '/admin/document-library', { waitUntil: 'networkidle' }); await ch.page.waitForTimeout(3500); await W.sfEnter(ch.page, 'Thư viện cá nhân'); await W.sfEnter(ch.page, 'Tài liệu được chia sẻ'); await refresh(ch.page); const rows = await names(ch.page); const hit = rows.find((r) => r.includes(needle)); return { hit: !!hit, rows, page: ch.page, ctx: ch.ctx }; } catch (e) { await ch.ctx.close().catch(() => null); throw e; } };
  const cleanShareChuTri = async (tag) => { try { const r = await chuTriSees(`${tag} ${RUN}`); try { let n = 0; for (let i = 0; i < 3 && (await names(r.page)).some((x) => x.includes(`QA-AUTOTEST ${tag} ${RUN}`)); i++) { await W.sfDeleteRow(r.page, `QA-AUTOTEST ${tag} ${RUN}`); await refresh(r.page); n++; } return `chu_tri · Tài liệu được chia sẻ: còn ${(await names(r.page)).filter((x) => x.includes(`QA-AUTOTEST ${tag} ${RUN}`)).length} dòng sau dọn (${n} lần xóa)`; } finally { await r.ctx.close().catch(() => null); } } catch (e) { return 'CLEANUP_FAILED(chu_tri): ' + String(e.message).slice(0, 100); } };

  await tc('HKG_TVT_92', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Chia sẻ.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    if (!chuTriName) chuTriName = await meName('chu_tri');
    if (!chuTriName) return blocked('TOOL', 'Không đọc được họ tên của chu_tri để chọn người nhận trong popup chia sẻ.');

    await sel1(page, 'Chia sẻ.pdf');
    await W.sfTool(page, /Chia sẻ tài liệu/); await page.waitForTimeout(3500);
    const m = page.locator('.ant-modal').last();
    if (!(await m.count())) return BLK('Không mở popup chia sẻ tài liệu.');

    const popupContent = await modalTxt(page);
    await c.ev(page, 'buoc2-popup-chia-se');

    // Bước 3: Không chọn người nhận -> bấm nút xác nhận
    const confirmBtn = m.locator('button').filter({ hasText: /^\s*Chia sẻ\s*$/ }).last();
    await confirmBtn.click().catch(() => null);
    await page.waitForTimeout(1500);
    const toastNoSelect = await W.toastPoll(page, 10);
    await c.ev(page, 'buoc3-xac-nhan-chua-chon');

    // Bước 4: Chọn người nhận chu_tri -> bấm nút xác nhận
    const si = m.locator('input[placeholder*="Tìm"]').first();
    await si.fill(chuTriName); await si.press('Enter'); await page.waitForTimeout(3000);
    const row = m.locator('tr, .ant-table-row').filter({ hasText: chuTriName }).first();
    let shareResult = 'không tìm thấy người dùng ' + chuTriName;
    let toastSuccess = '';
    if (await row.count()) {
      await row.locator('input[type=checkbox], .ant-checkbox').first().click().catch(() => null);
      await page.waitForTimeout(500);
      apiW.length = 0;
      await confirmBtn.click().catch(() => null);
      toastSuccess = await W.toastPoll(page, 16);
      await page.waitForTimeout(1500);
      shareResult = toastSuccess;
    }
    await c.ev(page, 'buoc4-sau-chia-se-chu-tri');
    await W.sfClose(page).catch(() => null);

    const apiShare = apiW.find((x) => x.p.includes('Share') || x.p.includes('DocumentLibrary'));

    return verdict(/thành công/i.test(toastSuccess), `Popup chia sẻ: «${popupContent.slice(0, 160)}»; chưa chọn người nhận: toast «${toastNoSelect || 'không thấy toast'}»; chia sẻ chu_tri: toast «${shareResult}», API status ${apiShare ? apiShare.s : 'chưa ghi nhận'}. [PENDING Q-HKG-218: ghi nhận hành vi chưa chọn người nhận].`);
  });
  const r92 = R.results.find((x) => x.id === 'HKG_TVT_92'); if (r92) { r92.cleanup = (r92.cleanup || '') + ' · ' + await cleanShareChuTri('TVT_92'); }

  await tc('HKG_TVT_93', {}, async (c, tag) => {
    const w = await withFile(c, tag, 'Nhan.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    if (!chuTriName) chuTriName = await meName('chu_tri');
    if (!chuTriName) return blocked('TOOL', 'Không đọc được họ tên của chu_tri.');
    const sh = await shareTo(page, 'Nhan.pdf', chuTriName); await c.ev(page, 'buoc1-admin-chia-se'); await W.sfClose(page).catch(() => null);
    if (!sh.ok) return blocked('TOOL', `Chia sẻ cho chu_tri không thành công: ${sh.msg}`);
    const r = await chuTriSees('Nhan.pdf');
    try {
      await c.ev(r.page, 'buoc2-chu_tri-thay');
      if (!r.hit) return verdict(false, `chu_tri không thấy tệp «Nhan.pdf» ở «Tài liệu được chia sẻ» (lưới: [${r.rows.map(rowState).join(' | ')}])`);
      await sel1(r.page, 'Nhan.pdf');
      const got = await download(r.page, () => W.sfTool(r.page, /^\s*Tải xuống\s*$/), 12000);
      await c.ev(r.page, 'buoc3-chu_tri-tai-xuong');
      const dlOk = got && got.buf.length > 50000;
      return verdict(dlOk, `chu_tri thấy tệp được chia sẻ = true; Tải xuống: ${got ? `tải được ${got.buf.length} B` : 'không tải được'}.`);
    } finally { await r.ctx.close().catch(() => null); }
  });
  const r93 = R.results.find((x) => x.id === 'HKG_TVT_93'); if (r93) { r93.cleanup = (r93.cleanup || '') + ' · ' + await cleanShareChuTri('TVT_93'); }

  for (const [id, suffix, kind] of [['HKG_TVT_95', 'Quyền nhận.pdf', 'perm'], ['HKG_TVT_96', 'Thu hồi.pdf', 'revoke']]) {
    await tc(id, {}, async (c, tag) => {
      const w = await withFile(c, tag, suffix); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
      if (!chuTriName) chuTriName = await meName('chu_tri'); if (!chuTriName) return blocked('TOOL', 'Không đọc được họ tên của chu_tri để chọn người nhận trong popup chia sẻ.');
      const sh = await shareTo(page, suffix, chuTriName); await c.ev(page, 'buoc1-chia-se'); await W.sfClose(page);
      if (!sh.ok) return blocked('TOOL', `Chia sẻ cho chu_tri («${chuTriName}») không thành công: ${sh.msg}.`);
      const r = await chuTriSees(suffix);
      try {
        await c.ev(r.page, 'buoc2-chu_tri-thay'); if (!r.hit) return blocked('DATA', `Đã chia sẻ (toast «${sh.msg}») nhưng chu_tri không thấy tệp ở «Tài liệu được chia sẻ» (lưới: [${r.rows.map(rowState).join(' | ')}]) — chưa dựng được trạng thái đã chia sẻ.`);
        if (kind === 'perm') {
          await sel1(r.page, suffix); const tb = await tbNames(r.page); await W.sfTool(r.page, /^\s*Đổi tên\s*$/); await r.page.waitForTimeout(1500); const dd = await W.sfDlg(r.page); let ren = 'không có nút «Đổi tên» / không mở'; if (dd) { await dd.locator('input').first().fill(nm(tag, 'Nhận đổi.pdf')); await dd.locator('.e-footer-content button').first().click(); await r.page.waitForTimeout(2500); ren = `đã gửi đổi tên: «${(await dumpDlg(r.page)) + ' ' + (await W.toasts(r.page))}»`; } await W.sfClose(r.page);
          await refresh(r.page); const nowRows = (await names(r.page)).filter((x) => x.includes(`${tag} ${RUN}`)); await sel1(r.page, `${tag} ${RUN}`); await W.sfTool(r.page, /^\s*Xóa\s*$/); await r.page.waitForTimeout(1500); const xd = await W.sfDlg(r.page); let del = 'không có nút «Xóa» / không mở hộp'; if (xd) { del = `hộp «${await dumpDlg(r.page)}»`; await xd.locator('.e-footer-content button').first().click().catch(() => null); await r.page.waitForTimeout(3000); del += `; toast «${await W.toasts(r.page)}»`; } await c.ev(r.page, 'buoc3-chu_tri-xoa');
          await toPersonal(page); await W.sfEnter(page, w.f); await refresh(page); const orig = (await names(page)).filter((x) => x.includes(`${tag} ${RUN}`));
          return verdict(true, `Chia sẻ thành công («${sh.msg}»); chu_tri thấy tệp; thanh công cụ của chu_tri: [${tb}]; Đổi tên: ${ren}; Xóa: ${del}. Tệp gốc của admin_A sau đó: [${orig.map(rowState).join(' | ') || 'MẤT'}]. [PENDING Q-HKG-218: quyền người nhận — chỉ chép, chưa chấm].`);
        }
        // revoke: admin tìm đường thu hồi
        await c.ev(page, 'buoc3-tim-thu-hoi'); const tbA = await tbNames(page); await sel1(page, suffix); const tbA2 = await tbNames(page); const rr = await W.visibleLast(W.sfRows(page).filter({ hasText: suffix })); await rr.click({ button: 'right' }).catch(() => null); await page.waitForTimeout(800); const menu = await ctxItems(page); await page.keyboard.press('Escape'); await c.ev(page, 'buoc3-menu-chuot-phai');
        const revoke = [...tbA2.split(' · '), ...menu].find((x) => /thu hồi|bỏ chia sẻ|hủy chia sẻ/i.test(x));
        return verdict(true, `Chia sẻ thành công («${sh.msg}»); chu_tri thấy tệp = true. Tìm đường thu hồi: thanh công cụ khi chọn [${tbA2}], menu chuột phải [${menu.join(' | ')}] → ${revoke ? `có «${revoke}» (chưa bấm thử trong lượt này)` : 'KHÔNG có nút thu hồi / bỏ chia sẻ'}. [PENDING Q-HKG-218: có thu hồi chia sẻ không — chép; Q-HKG-214 bản chu_tri thấy mất theo hay còn].`);
      } finally { await r.ctx.close().catch(() => null); }
    });
    const rr = R.results.find((x) => x.id === id); if (rr) { rr.cleanup = (rr.cleanup || '') + ' · ' + await cleanShareChuTri(id.replace('HKG_', '')); R.write(); }
  }

  await tc('HKG_TVT_97', { noClean: true }, async (c) => {
    await W.sfOpen(page); await W.sfEnter(page, 'Thư viện cá nhân'); await refresh(page); const tb = await tbar(page); const cs = tb.find((x) => x.t === 'Chia sẻ tài liệu'); let r = 'nút không có';
    if (cs) { if (cs.dis) r = 'nút mờ (không bấm được khi không chọn dòng)'; else { await W.sfTool(page, /Chia sẻ tài liệu/); await page.waitForTimeout(2500); r = `bấm được: popup «${(await modalTxt(page)).slice(0, 200)}»`; await W.sfClose(page); await page.keyboard.press('Escape'); } }
    await c.ev(page, 'buoc1-chia-se-khong-chon');
    return verdict(true, `Không chọn dòng: «Chia sẻ tài liệu» ${r}; thanh công cụ [${await tbNames(page)}]. [PENDING Q-HKG-218: chỉ chép]. Không 5xx; không có dữ liệu để dọn.`);
  });

  // ═══════════════════════ UC-12 Đầu nhận từ màn khác ═══════════════════════
  if (want('HKG_TVT_98')) await R.run('HKG_TVT_98', TITLE['HKG_TVT_98'], 'P2', async () => blocked('DATA', 'Dựng được phiên Công bố + tài liệu nhưng bước «Thêm vào thư viện cá nhân» là thao tác của thanh_vien ở màn chờ phiên (TLP_14, sheet khác) và chưa có bộ chọn/dữ liệu đã chạy ở wave 4 để tái dùng — YÊU CẦU: chạy chuỗi TLP_14 trước (kịch bản liên sheet), sau đó TVT_98 chỉ kiểm phía thư viện.'));
  if (want('HKG_TVT_99')) await R.run('HKG_TVT_99', TITLE['HKG_TVT_99'], 'P2', async () => blocked('DATA', 'Cần mở form phiên (Thêm mới/Sửa) và popup «Chọn từ thư viện tài liệu» — kịch bản liên sheet (GME/TSP); chưa dựng trong lượt này.'));
  notRun('HKG_TVT_102', 'GATE', 'Case thuộc UC-13 «An toàn thông tin» (SVG chứa script) — lane `security` chưa được gọi tên trong lượt yêu cầu; không chạy (quy tắc kho).');
  notRun('HKG_TVT_107', 'GATE', 'Case thuộc UC-13 «An toàn thông tin» (phát lại request «Duyệt» bằng token thanh_vien, API trái quyền) — lane `security` chưa được gọi tên trong lượt yêu cầu; không chạy (quy tắc kho).');

  // ═══════════════════════ UC-14 ═══════════════════════
  await tc('HKG_TVT_110', {}, async (c, tag) => {
    const x = await loginR('admin_A'); hook(x.page); let out;
    try {
      await toPersonal(x.page); const f = nm(tag, 'TM'); const sub = nm(tag, 'Hết phiên'); const m0 = await mkIn(x.page, f); if (!m0.ok) return BLK(NOSETUP);
      const keys = await x.page.evaluate(() => { const k = { ls: Object.keys(localStorage), ss: Object.keys(sessionStorage) }; localStorage.clear(); sessionStorage.clear(); return k; }); await x.ctx.clearCookies(); await c.ev(x.page, 'buoc2-sau-xoa-token');
      apiW.length = 0; const m1 = await W.sfMkdir(x.page, sub); await x.page.waitForTimeout(2500); const url1 = new URL(x.page.url()).pathname; const toast1 = await W.toasts(x.page); const api1 = apiW.map((a) => `${a.s} ${a.m}`).join(', '); await c.ev(x.page, 'buoc3-sau-tao-thu-muc'); await W.sfClose(x.page);
      let up = 'không thấy ô tải lên'; apiW.length = 0; if (await x.page.locator('.e-filemanager input[type=file]').count()) { const t = await upload(x.page, nm(tag, 'Hết phiên.pdf'), V('valid_pdf_100KB.pdf'), 'application/pdf'); up = `dialog «${t}», request: ${apiW.map((a) => `${a.s} ${a.m}`).join(', ') || 'không'}, URL ${new URL(x.page.url()).pathname}, toast «${await W.toasts(x.page)}»`; await c.ev(x.page, 'buoc4-tai-len'); }
      out = { keys, m1, url1, toast1, api1, up };
    } finally { await x.ctx.close().catch(() => null); }
    if (!out) return BLK('Không dựng được.');
    await toPersonal(page); await W.sfEnter(page, nm(tag, 'TM')); await refresh(page); const rows = (await names(page)).filter((r) => r.includes('Hết phiên')); await c.ev(page, 'buoc5-kiem-lai-bang-admin-khac');
    return verdict(rows.length === 0 && err5.length === 0, `Đã xóa khóa: localStorage [${out.keys.ls.join(', ')}], sessionStorage [${out.keys.ss.join(', ')}] + cookie. Tạo thư mục: URL sau = ${out.url1}, toast «${out.toast1}», request: ${out.api1 || 'không'}. Tải lên: ${out.up}. Kiểm lại bằng phiên admin_A khác: dòng «Hết phiên» = ${rows.length} (có → Failed: không còn phiên vẫn ghi dữ liệu).`);
  });

  await tc('HKG_TVT_111', { shared: true }, async (c, tag) => {
    const w = await withFile(c, tag, 'Người khác xóa.pdf'); if (!w) return BLK(NOSETUP + ' / không ra tệp.');
    const put = await putShared(page, 'Người khác xóa.pdf'); if (!put.ok) return BLK(`Không đưa được vào dùng chung (${put.toast}).`);
    const tv = await loginR('thanh_vien'); hook(tv.page);
    try {
      await toShared(tv.page); const seen = (await names(tv.page)).find((r) => r.includes('Người khác xóa.pdf')); await c.ev(tv.page, 'buoc2-thanh_vien-thay'); if (!seen) return blocked('DATA', 'thanh_vien không thấy tệp ở dùng chung (tiên quyết) — chưa dựng được.');
      await sharedRow(page, 'Người khác xóa.pdf'); await sel1(page, 'Người khác xóa.pdf'); await W.sfTool(page, /^\s*Xóa\s*$/); await page.waitForTimeout(1500); const d = await W.sfDlg(page); let delTxt = 'không mở hộp xóa'; if (d) { delTxt = await dumpDlg(page); await d.locator('.e-footer-content button').first().click().catch(() => null); await page.waitForTimeout(3000); } await refresh(page); const goneA = !(await names(page)).some((r) => r.includes('Người khác xóa.pdf')); await c.ev(page, 'buoc3-admin-xoa');
      if (!goneA) return blocked('FEATURE', `admin_A không xóa được tệp ở «Thư viện dùng chung» (hộp «${delTxt}») — vế xóa Blocked; tệp còn ở dùng chung (cần dev/QA quản trị dọn: «QA-AUTOTEST ${tag} ${RUN} Người khác xóa.pdf»).`);
      await refresh(tv.page); const stillTv = (await names(tv.page)).find((r) => r.includes('Người khác xóa.pdf')); await c.ev(tv.page, 'buoc4-thanh_vien-lam-moi');
      let dlTxt = 'không còn dòng nên không thử tải'; if (stillTv) { await sel1(tv.page, 'Người khác xóa.pdf'); const g = await download(tv.page, () => W.sfTool(tv.page, /^\s*Tải xuống\s*$/), 12000); dlTxt = `${g ? 'tải được ' + g.buf.length + ' B' : 'không tải được'}; thông báo «${await W.toastPoll(tv.page, 10)}»`; await c.ev(tv.page, 'buoc5-tai-xuong'); }
      return verdict(!stillTv && err5.length === 0, `admin_A xóa (hộp «${delTxt}») → mất ở cửa sổ admin = ${goneA}. thanh_vien bấm «Làm mới»: dòng ${stillTv ? 'VẪN CÒN (Failed: «Làm mới» không tải lại dữ liệu)' : 'đã mất'}; ${dlTxt}. Không 5xx = ${err5.length === 0}. [Q-HKG-81: chữ thông báo — chép].`);
    } finally { await tv.ctx.close().catch(() => null); }
  });

  // ───── Tổng kết
  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
  R.write(); await browser.close(); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
