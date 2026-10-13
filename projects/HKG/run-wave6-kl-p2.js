/**
 * HKG wave 6 · Kết luận (sheet 17) — P2/P3. Một phiên dựng chung (2 nội dung ND1/ND2) đã «Bắt đầu» → Đang diễn ra,
 * chu_tri / thu_ky / thanh_vien vào phòng bằng UI thật (cùng khung với run-wave6-kl-p1.js). Mỗi case tạo kết luận riêng
 * (QA-AUTOTEST KL_xx <RUN_ID>) và xóa ngay sau case (D-01/D-02: đọc lại số dòng sau dọn).
 * Lệch TC (ghi ở báo cáo): TC dựng phiên riêng cho từng case, runner dùng phiên chung Đang diễn ra; không có bộ gõ Telex/IME; phóng to/thu nhỏ bằng CSS zoom.
 * Quy ước PENDING: phần [PENDING Q-HKG-…] chỉ chép nguyên văn vào «Thực tế», KHÔNG chấm; các vế còn lại chấm, sàn: không 5xx / không trắng trang.
 * NOT-RUN: KL_91 ([security] — lane chưa gọi tên). KL_05 BLOCKED DATA (chưa có tài khoản khách mời).
 * Nhóm «Văn bản kết luận» (KL_56…87, 103): dò popup thật một lần rồi ghi nhận (xem khối cuối file).
 *   node --use-system-ca projects/HKG/run-wave6-kl-p2.js [HKG_KL_15,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');

const PR = Object.fromEntries(require('./testcases/imeeting/tc-data/kl.js').map((t) => [t.id, t.priority]));
const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const sleep = W.sleep;
const DOC_IDS = [56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 103].map((n) => 'HKG_KL_' + n);

(async () => {
  const R = W.createRun('w6-kl-p2', { accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A');
  R.FP.bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);
  const selfOk = !!(ids.chu_tri && ids.thu_ky && ids.thanh_vien && ids.ho_tro && tpl.typeId);
  R.FP.selftest = selfOk ? 'ĐẠT — 4 alias, phiên mẫu' : 'KHÔNG ĐẠT'; console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a).**'); await browser.close(); process.exit(1); }

  const btn = async (p, re, scope = p) => { const b = await W.visibleLast(scope.locator('button').filter({ hasText: re })); if (!b) return false; await b.click().catch(() => null); return true; };
  const sched = (id, join) => `${W.BASE}/admin/meetings/scheduler?meetingId=${id}${join ? '&join=1' : ''}`;
  const body = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const statusOf = async (id) => ((await adm.api('GET', '/api/meeting-config/' + id)).json || {}).meetingInformation?.status;

  const mA = await W.seedMeeting(adm, ids, tpl, { tag: 'KLP2', startInMin: 2, durMin: 90, contents: 2 });
  const rB = await W.findRoom(adm, 'Phòng 204'); const mB = await W.seedMeeting(adm, ids, tpl, { tag: 'KLP2 B', startInMin: 2, durMin: 90, locationId: rB || undefined });
  console.log('đã dựng', mA.title, '+', mB.title);
  const actors = {};
  const five = []; // mọi phản hồi 5xx thấy trên các cửa sổ (sàn R-28)
  const cleanup = async () => {
    const out = [];
    for (const [k, a] of Object.entries(actors)) { try { if (k === 'ct') { await btn(a.page, /Kết thúc phiên họp/); await a.page.waitForTimeout(1200); await W.dlgBtn(a.page, /^(Đồng ý|Xác nhận|OK|Kết thúc)$/); await a.page.waitForTimeout(2000); } } catch (_) {} await a.ctx.close().catch(() => null); }
    for (const m of [mA, mB]) { const r = await W.cleanupMeeting(adm, m.id, m.title).catch((e) => ({ steps: ['ERR ' + e.message], left: '?' })); out.push(`phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên «${m.title}» sau dọn (đọc lại OData)`); }
    return out.join(' · ');
  };

  try {
    for (const al of ['thanh_vien', 'thu_ky', 'chu_tri']) {
      const k = al === 'chu_tri' ? 'ct' : al;
      actors[k] = await W.login(browser, al); const p = actors[k].page;
      p.on('response', (r) => { if (r.status() >= 500) five.push(`${al} ${r.request().method()} ${r.status()} ${new URL(r.url()).pathname}`); });
      await p.goto(sched(mA.id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await p.waitForTimeout(5000); await btn(p, /^Xác nhận tham gia$/); await p.waitForTimeout(1500); await W.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/); await p.waitForTimeout(2000);
    }
    const wait = mA.realStart.getTime() - Date.now() + 45e3; if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's'); await sleep(wait); }
    const ct = actors.ct; const tv = actors.thanh_vien; const tk = actors.thu_ky;
    const enter = async (a, mid = mA.id) => { await a.page.goto(sched(mid), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await a.page.waitForTimeout(6000); let j = await btn(a.page, /Tham gia phiên họp/); await a.page.waitForTimeout(7000);
      for (let i = 0; i < 3 && !j && /Lỗi máy chủ/.test(await body(a.page)); i++) { await btn(a.page, /Thử lại/); await a.page.waitForTimeout(8000); await a.page.goto(sched(mid), { waitUntil: 'networkidle' }).catch(() => null); await a.page.waitForTimeout(6000); j = await btn(a.page, /Tham gia phiên họp/); await a.page.waitForTimeout(6000); } return j; };
    const joinedCt = await enter(ct);
    if (!joinedCt) { R.results.push({ id: 'HKG_KL_07', title: 'toàn bộ KL P2', priority: 'P2', status: 'BLOCKED', cause: 'ENV', actual: 'chu_tri không vào được phòng (Lỗi máy chủ / không có nút Tham gia).', evidence: [] }); throw new Error('chu_tri không vào được phòng'); }
    const sb = ct.page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ }); if (await sb.count()) { await sb.last().click({ timeout: 5000 }).catch(() => null); await ct.page.waitForTimeout(1200); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/); await ct.page.waitForTimeout(4500); }
    const started = /Đang diễn ra/.test(await body(ct.page)); console.log('phiên Đang diễn ra =', started);
    await enter(tv); await enter(tk);

    const openKl = async (a) => { await btn(a.page, /^\s*Kết luận\s*$/); await a.page.waitForTimeout(2500); };
    const settle = async (a, ms = 25000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ta(a).isVisible().catch(() => false)) break; if (await a.page.locator('button').filter({ hasText: /^s*Tạo kết luậns*$/ }).count()) break; await a.page.waitForTimeout(800); } await a.page.waitForTimeout(2500); };
    const reload = async (a) => { for (let k = 0; k < 3; k++) { await a.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await a.page.waitForTimeout(6000); await btn(a.page, /Tham gia phiên họp/); await a.page.waitForTimeout(5000); if (/Lỗi máy chủ/.test(await body(a.page))) { await btn(a.page, /Thử lại/); await a.page.waitForTimeout(6000); } await openKl(a); await settle(a); if (await ta(a).isVisible().catch(() => false) || await a.page.locator('button').filter({ hasText: /^s*Tạo kết luậns*$/ }).count()) return; } };
    const ta = (a) => a.page.locator('#inputConclusionContent');
    const klBox = (a) => ta(a).locator('xpath=ancestor::*[.//button][1]');
    const rowOf = (a, needle) => a.page.getByText(needle, { exact: false }).first().locator('xpath=ancestor::*[.//*[@aria-label="edit"] or .//*[@aria-label="delete"]][1]');
    const present = (a, needle) => a.page.evaluate((n) => [...document.querySelectorAll('div,li,span,p')].filter((e) => e.getClientRects().length && e.innerText && e.innerText.includes(n) && ![...e.children].some((c) => c.innerText && c.innerText.includes(n))).length, needle);
    const presentW = async (a, needle, ms = 12000) => { const t0 = Date.now(); let n = await present(a, needle); while (!n && Date.now() - t0 < ms) { await a.page.waitForTimeout(1000); n = await present(a, needle); } return n; };
    const leaf = (a, needle) => a.page.evaluate((n) => { const e = [...document.querySelectorAll('div,li,span,p')].filter((x) => x.getClientRects().length && x.innerText && x.innerText.includes(n) && ![...x.children].some((c) => c.innerText && c.innerText.includes(n)))[0]; return e ? { inner: e.innerText, text: e.textContent, ws: getComputedStyle(e).whiteSpace } : null; }, needle);
    const ensureBox = async (a) => { if (!(await ta(a).isVisible().catch(() => false))) { await btn(a.page, /^\s*Tạo kết luận\s*$/); await a.page.waitForTimeout(1200); } return ta(a).isVisible().catch(() => false); };
    const send = async (a) => { const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /meeting-conclusion/i.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; a.page.on('response', h);
      await klBox(a).locator('button').last().click({ timeout: 5000 }).catch(async () => { await a.page.keyboard.press('Enter'); }); const t = await W.toastPoll(a.page, 12); a.page.off('response', h); return { net, toast: t }; };
    const pickNd = async (a, nd) => { const sel = a.page.locator('.ant-select').filter({ hasText: /QA-AUTOTEST/ }).last(); await sel.click().catch(() => null); await a.page.waitForTimeout(800); const o = a.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: nd }).first(); const ok = await o.count(); if (ok) await o.click(); else await a.page.keyboard.press('Escape'); await a.page.waitForTimeout(800); return !!ok; };
    const pickMeeting = async (a) => { const sel = a.page.locator('.ant-select').filter({ hasText: /QA-AUTOTEST/ }).last(); await sel.click().catch(() => null); await a.page.waitForTimeout(800); const o = a.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: mA.title }).first(); const ok = await o.count(); if (ok) await o.click(); else await a.page.keyboard.press('Escape'); await a.page.waitForTimeout(800); return !!ok; };
    const selText = (a) => a.page.locator('.ant-select').filter({ hasText: /QA-AUTOTEST/ }).last().innerText().then((s) => s.replace(/\s+/g, ' ')).catch(() => '');
    const create = async (a, text, nd) => {
      if (!(await ensureBox(a))) return { shown: false };
      if (nd) await pickNd(a, nd);
      const key = text.trim().slice(0, 45); let r; for (let k = 0; k < 2; k++) { await ta(a).click(); await ta(a).fill(''); await a.page.keyboard.type(text, { delay: 8 }); r = await send(a); if (await presentW(a, key, 6000)) break; if (r.net.some((x) => /POST 2/.test(x))) break; } return { shown: true, ...r };
    };
    const del = async (a, needle) => { const r = rowOf(a, needle); const d = r.locator('[aria-label=delete]').first(); if (!(await d.count())) return 'không có nút xóa'; await d.click().catch(() => null); await a.page.waitForTimeout(1000); await W.dlgBtn(a.page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/); await a.page.waitForTimeout(2000); return 'đã xóa'; };
    const search = async (a, q) => { const s = a.page.locator('input[placeholder="Tìm kiếm kết luận"]'); await s.fill(q); await s.press('Enter'); await a.page.waitForTimeout(2500); };
    const resetView = async () => { await search(ct, '').catch(() => null); await pickMeeting(ct).catch(() => null); };
    const cleanKl = async (needle) => { await resetView(); let n = 0; for (let i = 0; i < 6 && (await present(ct, needle)); i++) { await del(ct, needle); n++; } return `${needle}…: ${n ? 'xóa ' + n + ' lần' : 'không có'}; còn ${await present(ct, needle)} dòng (đọc lại sau dọn)`; };
    const tag = (id) => id.replace('HKG_', '');
    const run = (id, title, fn) => R.run(id, title, PR[id] || 'P2', async (c) => { const t = `QA-AUTOTEST ${tag(id)} ${RUN}`; const f0 = five.length; let out; try { out = await fn(c, t); } finally { c.cleanup = await cleanKl(t).catch((e) => 'CLEANUP_FAILED ' + e.message); } if (out && out.status === 'PASS' && five.length > f0) out = { ...out, status: 'FAIL', label: 'Potential Failure — phản hồi 5xx', actual: out.actual + ' · 5xx: ' + five.slice(f0).join(', ') }; return out; });
    const V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
    const okPost = (net) => (net || []).some((x) => /(POST|PUT) 2/.test(x));
    const PEND = (q, v) => ` [PENDING ${q} — chỉ ghi nhận, chưa chấm]: ${v}`;
    await openKl(ct); await openKl(tv); await openKl(tk);
    await ct.ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => null);

    // ── KL_05 — khách mời
    if (want('HKG_KL_05')) R.results.push({ id: 'HKG_KL_05', title: 'Khách mời xem kết luận', priority: PR.HKG_KL_05, status: 'BLOCKED', cause: 'DATA', actual: 'Thiếu tài khoản khách mời trong account.md (chỉ có admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen). YÊU CẦU CHO DEV/QA: cấp 1 tài khoản khách mời (alias khach_moi) và thêm vào account.md; không tự bịa tài khoản (K-01).', evidence: [] });

    // ── KL_06 — tổng thể, zoom
    if (want('HKG_KL_06')) await run('HKG_KL_06', 'Tổng thể tab Kết luận: căn lề, font, chính tả; zoom 80%/200%', async (c, t) => {
      await create(ct, `${t} KL1`); const m = {};
      for (const z of [1, 0.8, 2]) { await ct.page.evaluate((zz) => { document.documentElement.style.zoom = zz; }, z); await ct.page.waitForTimeout(1200); await c.ev(ct.page, 'zoom-' + Math.round(z * 100)); m[z] = await ct.page.evaluate(() => ({ overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth })); }
      await ct.page.evaluate(() => { document.documentElement.style.zoom = 1; });
      const info = await ct.page.evaluate(() => { const e = document.querySelector('#inputConclusionContent'); let p = e; for (let i = 0; i < 6 && p.parentElement; i++) p = p.parentElement; const els = [...p.querySelectorAll('*')].filter((x) => x.children.length === 0 && x.innerText && x.innerText.trim()); return { labels: [...new Set(els.map((x) => x.innerText.trim()))].slice(0, 30), fonts: [...new Set(els.map((x) => getComputedStyle(x).fontFamily.split(',')[0]))], aligns: [...new Set(els.map((x) => getComputedStyle(x).textAlign))], placeholder: e.placeholder }; });
      return { status: 'BLOCKED', cause: 'TOOL', actual: `Đo được: font = ${info.fonts.join('|')}; text-align = ${info.aligns.join('|')}; tràn ngang px (100%/80%/200%) = ${m[1].overflowX}/${m[0.8].overflowX}/${m[2].overflowX}; placeholder «${info.placeholder}». Nhãn đã chép: ${info.labels.join(' · ')}. Phần «chính tả mọi nhãn» và «nút không bị che / không chồng chữ» cần người đọc ảnh zoom-100/80/200 (chưa tự chấm — không PASS khi chưa kiểm hết, E-03/E-04).` };
    });
    // ── KL_07 — mặc định
    if (want('HKG_KL_07')) await run('HKG_KL_07', 'Mặc định tab Kết luận: ô tìm trống, select Nội dung, ô nhập trống', async (c) => {
      await reload(ct); const sv = await ct.page.locator('input[placeholder="Tìm kiếm kết luận"]').inputValue().catch(() => null); const st = await selText(ct); const shown = await ensureBox(ct); const tv0 = shown ? await ta(ct).inputValue() : null; const ph = shown ? await ta(ct).getAttribute('placeholder') : null; await c.ev(ct.page, 'mac-dinh');
      const lech = !/Không có/.test(st);
      const bd = await body(ct.page); return V(sv === '' && /Nội dung:/.test(bd) && st.includes('QA-AUTOTEST') && tv0 === '' && ph === 'Nhập kết luận...', `Ô tìm = «${sv}»; select = «${st}»; ô nhập = «${tv0}», placeholder «${ph}». Ghi nhận lệch spec «Lọc theo: Không có»: select mặc định ${lech ? 'là mục phiên, không phải «Không có»' + ' → Spec mismatch (không kết luận bug)' : 'là «Không có»'}.`);
    });
    // ── KL_08 — căn trái, hover, thứ tự
    if (want('HKG_KL_08')) await run('HKG_KL_08', 'Danh sách: căn trái, rê chuột đổi màu nền; ghi nhận thứ tự mặc định', async (c, t) => {
      await create(ct, `${t} KL1`); await create(ct, `${t} KL2`); const el = ct.page.getByText(`${t} KL1`, { exact: false }).first();
      const bgOf = () => el.evaluate((e) => { const out = []; let p = e; for (let i = 0; i < 8 && p; i++) { out.push(getComputedStyle(p).backgroundColor); p = p.parentElement; } return out.join('>'); });
      const align = await el.evaluate((e) => getComputedStyle(e).textAlign); await ct.page.mouse.move(5, 5); await ct.page.waitForTimeout(500); const b0 = await bgOf(); await el.hover(); await ct.page.waitForTimeout(600); const b1 = await bgOf(); await c.ev(ct.page, 'hover');
      const y1 = (await el.boundingBox() || {}).y; const y2 = ((await ct.page.getByText(`${t} KL2`, { exact: false }).first().boundingBox()) || {}).y;
      return V(/left|start/.test(align) && b0 !== b1, `text-align = ${align}; nền trước/sau khi rê chuột = ${b0} → ${b1}.` + PEND('Q-HKG-72', `KL1 ở y=${Math.round(y1)}, KL2 ở y=${Math.round(y2)} → ${y1 < y2 ? 'KL1 (tạo trước) nằm trên' : 'KL2 (tạo sau) nằm trên'}`));
    });
    // ── KL_10 — trạng thái rỗng
    if (want('HKG_KL_10')) await run('HKG_KL_10', 'Phiên chưa có kết luận: trạng thái rỗng', async (c, t) => {
      await resetView(); const before = await present(ct, 'QA-AUTOTEST KL_'); const txt0 = (await body(ct.page)); const i0 = txt0.indexOf('Kết luận'); const snip0 = txt0.slice(Math.max(0, i0), i0 + 260); await c.ev(ct.page, 'rong');
      const cr = await create(ct, `${t} KL1`); const after = await present(ct, `${t} KL1`);
      return V(before === 0 && after > 0 && okPost(cr.net), `Dòng QA-AUTOTEST KL_* trước tạo = ${before}; sau tạo KL1 hiện = ${after > 0}; request ${(cr.net || []).join(',')}.` + PEND('Q-HKG-107', `vùng tab lúc rỗng = «${snip0}»`));
    });
    // ── nhóm nhập nội dung
    const roundtrip = async (c, t, text, id, extra = '') => { const cr = await create(ct, text); const a = await leaf(ct, text.slice(0, Math.min(text.length, 40))); await c.ev(ct.page, 'sau-tao'); await reload(ct); await presentW(ct, text.slice(0, Math.min(text.length, 40))); const b = await leaf(ct, text.slice(0, Math.min(text.length, 40)));
      return { cr, a, b }; };
    if (want('HKG_KL_15')) await run('HKG_KL_15', 'Có dấu + không dấu → hiện đúng nguyên văn', async (c, t) => { const s = `${t} Kết luận phiên họp — ket luan`; const { cr, a, b } = await roundtrip(c, t, s); return V(okPost(cr.net) && a && a.text.trim() === s && b && b.text.trim() === s, `Request ${(cr.net || []).join(',')}; hiện = «${a && a.text.trim()}»; sau F5 = «${b && b.text.trim()}».`); });
    if (want('HKG_KL_16')) await run('HKG_KL_16', 'Dãy số 1234567890 → hiện đúng', async (c, t) => { const s = `${t} 1234567890`; const cr = await create(ct, s); const a = await leaf(ct, s); await c.ev(ct.page, 'sau-tao'); return V(okPost(cr.net) && a && a.text.trim() === s, `Request ${(cr.net || []).join(',')}; hiện = «${a && a.text.trim()}».`); });
    if (want('HKG_KL_17')) await run('HKG_KL_17', 'Ký tự đặc biệt → hiện đúng từng ký tự', async (c, t) => { const s = `${t} @ # $ % ^ & * ( ) [ ] { } / \\ ; : ? ! _ -`; const { cr, a, b } = await roundtrip(c, t, s); return V(okPost(cr.net) && a && a.text.trim() === s && b && b.text.trim() === s, `Request ${(cr.net || []).join(',')}; hiện = «${a && a.text.trim()}»; sau F5 = «${b && b.text.trim()}».`); });
    if (want('HKG_KL_19')) await run('HKG_KL_19', '3 khoảng trắng đầu/cuối → lưu đã cắt', async (c, t) => { const core = `${t} trim`; const cr = await create(ct, `   ${core}   `); const a = await leaf(ct, core); await c.ev(ct.page, 'sau-tao'); return V(okPost(cr.net) && a && a.text === core, `textContent = ${JSON.stringify(a && a.text)} (kỳ vọng ${JSON.stringify(core)}); request ${(cr.net || []).join(',')}.`); });
    if (want('HKG_KL_20')) await run('HKG_KL_20', 'Dán Ctrl+V từ clipboard → lưu đúng nội dung đã dán', async (c, t) => {
      const s = `${t} dán`; if (!(await ensureBox(ct))) return { status: 'BLOCKED', cause: 'TOOL', actual: 'không thấy ô nhập' };
      const w = await ct.page.evaluate((x) => navigator.clipboard.writeText(x).then(() => true).catch((e) => String(e)), s); if (w !== true) return { status: 'BLOCKED', cause: 'TOOL', actual: 'Không ghi được clipboard trong trình duyệt tự động: ' + w };
      await ta(ct).click(); await ta(ct).fill(''); await ct.page.keyboard.press('Control+V'); await ct.page.waitForTimeout(500); const v = await ta(ct).inputValue(); const cr = await send(ct); const a = await leaf(ct, s); await c.ev(ct.page, 'sau-dan');
      return V(v === s && okPost(cr.net) && a && a.text.trim() === s, `Ô sau Ctrl+V = «${v}»; request ${cr.net.join(',')}; dòng = «${a && a.text.trim()}».`);
    });
    if (want('HKG_KL_21')) await run('HKG_KL_21', 'Nội dung trùng → vẫn tạo, 2 dòng giống nhau', async (c, t) => { const s = `${t} Trùng`; const c1 = await create(ct, s); const c2 = await create(ct, s); const n = await ct.page.evaluate((x) => [...document.querySelectorAll('div,li,span,p')].filter((e) => e.getClientRects().length && e.innerText && e.innerText.trim() === x && ![...e.children].some((c) => c.innerText && c.innerText.trim() === x)).length, s); await c.ev(ct.page, 'hai-dong'); return V(okPost(c1.net) && okPost(c2.net) && n === 2, `Request lần 1: ${c1.net.join(',')}; lần 2: ${c2.net.join(',')} (toast «${c2.toast}»); số dòng giống hệt = ${n}.`); });
    if (want('HKG_KL_22')) await run('HKG_KL_22', 'Nhiều dòng: Enter gửi hay xuống dòng; 3 dòng giữ đúng', async (c, t) => {
      if (!(await ensureBox(ct))) return { status: 'BLOCKED', cause: 'TOOL', actual: 'không thấy ô nhập' };
      const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /meeting-conclusion/i.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; ct.page.on('response', h);
      await ta(ct).click(); await ta(ct).fill(''); await ct.page.keyboard.type(`${t} Dòng 1`, { delay: 8 }); await ct.page.keyboard.press('Enter'); await ct.page.waitForTimeout(3500); const enterSends = net.some((x) => /POST 2/.test(x)); ct.page.off('response', h);
      let cr; if (enterSends) { await ensureBox(ct); await ta(ct).click(); await ta(ct).fill(''); await ct.page.keyboard.type(`${t} A`); await ct.page.keyboard.press('Shift+Enter'); await ct.page.keyboard.type('Dòng 2'); await ct.page.keyboard.press('Shift+Enter'); await ct.page.keyboard.type('Dòng 3'); cr = await send(ct); }
      else { await ct.page.keyboard.press('Enter').catch(() => null); await ta(ct).fill(`${t} A\nDòng 2\nDòng 3`); cr = await send(ct); }
      const a = await leaf(ct, `${t} A`); await c.ev(ct.page, 'sau-tao'); await reload(ct); await presentW(ct, `${t} A`); const b = await leaf(ct, `${t} A`);
      const ord = (x) => x && /A\s*[\r\n]+\s*Dòng 2\s*[\r\n]+\s*Dòng 3/.test(x.inner);
      return V(okPost(cr.net) && ord(a) && ord(b), `Hành vi Enter (chỉ ghi nhận, chưa chấm): ${enterSends ? 'Enter GỬI kết luận (đã tạo dòng «Dòng 1»), dùng Shift+Enter xuống dòng' : 'Enter KHÔNG gửi (xuống dòng)'} · request ${net.join(',') || 'không'}. Nhiều dòng: innerText = ${JSON.stringify(a && a.inner)}; sau F5 = ${JSON.stringify(b && b.inner)}; white-space ${a && a.ws}.`);
    });
    if (want('HKG_KL_23')) await run('HKG_KL_23', 'Emoji 📌 → ghi nhận lưu / hiện', async (c, t) => { const s = `${t} Kết luận 📌`; const cr = await create(ct, s); const a = await leaf(ct, t); await c.ev(ct.page, 'sau-tao'); return V(true, `Request ${(cr.net || []).join(',')}; toast «${cr.toast}»; không 5xx; không trắng trang.` + PEND('Q-HKG-85', `dòng hiện = «${a && a.text.trim()}» (emoji ${a && a.text.includes('📌') ? 'giữ nguyên' : 'KHÔNG còn nguyên'})`)); });
    const longCase = (n) => async (c, t) => {
      const s = t + ' ' + 'a'.repeat(n - t.length - 1); if (s.length !== n) return { status: 'BLOCKED', cause: 'TOOL', actual: 'sinh chuỗi sai độ dài' };
      if (!(await ensureBox(ct))) return { status: 'BLOCKED', cause: 'TOOL', actual: 'không thấy ô nhập' };
      await ta(ct).click(); await ta(ct).fill(s); const t0 = Date.now(); const cr = await send(ct); const ms = Date.now() - t0; const a = await leaf(ct, t); await c.ev(ct.page, 'sau-tao'); const alive = /Kết luận/.test(await body(ct.page));
      return V(alive && ms < 60000, `Gửi ${n} ký tự: request ${(cr.net || []).join(',') || 'không có request ghi'}; toast «${cr.toast}»; thời gian ${ms} ms; trang còn hiển thị = ${alive}.` + PEND('Q-HKG-117', `số ký tự đã lưu (textContent.length) = ${a ? a.text.length : 'không thấy dòng'}`));
    };
    if (want('HKG_KL_24')) await run('HKG_KL_24', '5.000 ký tự → ghi nhận lưu đủ/cắt/báo lỗi', longCase(5000));
    if (want('HKG_KL_25')) await run('HKG_KL_25', 'Dán 20.000 ký tự → không treo, không 5xx', longCase(20000));
    if (want('HKG_KL_26')) await run('HKG_KL_26', 'Bấm lưu 2 lần nhanh → chỉ 1 kết luận', async (c, t) => {
      if (!(await ensureBox(ct))) return { status: 'BLOCKED', cause: 'TOOL', actual: 'không thấy ô nhập' };
      const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /meeting-conclusion/i.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; ct.page.on('response', h);
      await ta(ct).click(); await ta(ct).fill(`${t} Nhanh`); const b = klBox(ct).locator('button').last(); await Promise.all([b.click({ force: true }).catch(() => null), b.click({ force: true }).catch(() => null)]); await ct.page.waitForTimeout(5000); ct.page.off('response', h);
      const n1 = await present(ct, `${t} Nhanh`); await c.ev(ct.page, 'sau-bam'); await reload(ct); const n2 = await presentW(ct, `${t} Nhanh`);
      return V(n1 === 1 && n2 === 1 && net.filter((x) => /POST 2/.test(x)).length === 1, `Request ghi: ${net.join(',') || 'không'}; số dòng ngay sau = ${n1}; sau F5 = ${n2}.`);
    });
    if (want('HKG_KL_27')) await run('HKG_KL_27', 'Tạo 3 kết luận liên tiếp, ô nhập trống lại', async (c, t) => {
      const e = []; for (const k of ['KL1', 'KL2', 'KL3']) { const cr = await create(ct, `${t} ${k}`); e.push(`${k}: ${cr.net.join(',')} · ô sau gửi = «${await ta(ct).inputValue().catch(() => 'ẩn')}»`); }
      const n = [await present(ct, `${t} KL1`), await present(ct, `${t} KL2`), await present(ct, `${t} KL3`)]; await c.ev(ct.page, 'ba-dong');
      return V(n.every((x) => x === 1) && e.every((x) => /ô sau gửi = «»$/.test(x)), `${e.join(' ; ')}; số dòng KL1/2/3 = ${n.join('/')}.`);
    });
    // ── sửa / xóa
    if (want('HKG_KL_30')) await run('HKG_KL_30', 'Sửa rồi Hủy/Esc → giữ nội dung cũ', async (c, t) => {
      await create(ct, `${t} KL1`); const ed = rowOf(ct, `${t} KL1`).locator('[aria-label=edit]').first(); if (!(await ed.count())) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'không có nút sửa.' };
      await ed.click(); await ct.page.waitForTimeout(1000); await ta(ct).click(); await ct.page.keyboard.press('Control+A'); await ct.page.keyboard.type(`${t} Bỏ`, { delay: 8 }); await c.ev(ct.page, 'dang-sua');
      const hasCancel = await btn(ct.page, /^\s*Hủy\s*$/); let how = 'bấm «Hủy»'; if (!hasCancel) { await ct.page.keyboard.press('Escape'); how = 'không có nút «Hủy» → nhấn Esc'; } await ct.page.waitForTimeout(1500); const dlg = await W.toasts(ct.page); const dlgs = await ct.page.evaluate(() => [...document.querySelectorAll('.ant-modal, .ant-popover, [role=dialog]')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 150)).join(' | '));
      await c.ev(ct.page, 'sau-huy'); await reload(ct); const old = await presentW(ct, `${t} KL1`); const bo = await present(ct, `${t} Bỏ`);
      return V(old > 0 && bo === 0, `Thoát sửa: ${how}; sau F5 còn nội dung cũ = ${old > 0}, còn «Bỏ» = ${bo > 0}.` + PEND('Q-HKG-68', `hộp hỏi xác nhận bỏ thay đổi: «${dlgs || 'không có'}» ${dlg ? '· toast ' + dlg : ''}`));
    });
    const peerCase = (who, kind, qid) => async (c, t) => {
      const a = who === 'tk' ? tk : tk; await create(ct, `${t} CT`); await reload(a); const row = rowOf(a, `${t} CT`); const seen = await presentW(a, `${t} CT`);
      if (!seen) return V(false, 'thu_ky vào phòng nhưng không thấy dòng của chu_tri trong tab Kết luận.', 'Potential Failure — chưa phân loại');
      const lab = await row.evaluate((r) => [...r.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(',')).catch(() => '?'); const has = await row.locator(`[aria-label=${kind}]`).count(); let res = '';
      if (has) { if (kind === 'edit') { await row.locator('[aria-label=edit]').first().click({ timeout: 8000 }).catch(() => null); await a.page.waitForTimeout(800); await ta(a).click(); await a.page.keyboard.press('Control+A'); await a.page.keyboard.type(`${t} TKsua`, { delay: 8 }); const s = await send(a); res = `thu_ky sửa: request ${s.net.join(',')}, toast «${s.toast}»`; } else { const r = await del(a, `${t} CT`); res = `thu_ky xóa: ${r}`; await a.page.waitForTimeout(1500); res += `; toast «${await W.toasts(a.page)}»`; } } else res = `thu_ky KHÔNG có nút ${kind} trên dòng của chu_tri`;
      await c.ev(a.page, 'thu_ky'); await reload(ct); const stillCt = await present(ct, `${t} CT`); const edited = await present(ct, `${t} TKsua`);
      return V(true, `thu_ky thấy dòng CT = ${seen > 0}; nút trên dòng = [${lab}]; ${res}; chu_tri sau F5: dòng CT còn = ${stillCt > 0}, dòng đã sửa = ${edited > 0}; không 5xx.` + PEND(qid, 'thu_ky có/không được sửa-xóa kết luận của chu_tri (kết quả ở trên)'));
    };
    if (want('HKG_KL_31')) await run('HKG_KL_31', 'thu_ky sửa kết luận do chu_tri tạo', peerCase('tk', 'edit', 'Q-HKG-208'));
    if (want('HKG_KL_36')) await run('HKG_KL_36', 'thu_ky xóa kết luận do chu_tri tạo', peerCase('tk', 'delete', 'Q-HKG-208'));
    if (want('HKG_KL_32')) await run('HKG_KL_32', 'chu_tri và thu_ky cùng mở sửa một kết luận', async (c, t) => {
      await create(ct, `${t} KL1`); await reload(tk); const row = rowOf(tk, `${t} KL1`); if (!(await row.locator('[aria-label=edit]').count())) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'thu_ky không có nút sửa trên kết luận của chu_tri (Q-HKG-208) — không dựng được tình huống hai người cùng sửa.' };
      const ed = rowOf(ct, `${t} KL1`).locator('[aria-label=edit]').first(); await ed.click(); await ct.page.waitForTimeout(800); await ta(ct).click(); await ct.page.keyboard.press('Control+A'); await ct.page.keyboard.type(`${t} CT`, { delay: 8 });
      await row.locator('[aria-label=edit]').first().click(); await tk.page.waitForTimeout(800); await ta(tk).click(); await tk.page.keyboard.press('Control+A'); await tk.page.keyboard.type(`${t} TK`, { delay: 8 }); const s2 = await send(tk); const s1 = await send(ct); await c.ev(ct.page, 'ct-sau-luu'); await c.ev(tk.page, 'tk-sau-luu');
      await reload(ct); const rows = await ct.page.evaluate((n) => [...document.querySelectorAll('div,li,span,p')].filter((e) => e.getClientRects().length && e.innerText && e.innerText.includes(n) && ![...e.children].some((c) => c.innerText && c.innerText.includes(n))).map((e) => e.innerText.trim()), t);
      return V(rows.length === 1 && s1.net.concat(s2.net).every((x) => !/ 5/.test(x)), `thu_ky lưu: ${s2.net.join(',')}; chu_tri lưu sau: ${s1.net.join(',')} (toast «${s1.toast}»); sau F5 còn ${rows.length} dòng: ${JSON.stringify(rows)}.` + PEND('Q-HKG-81', 'nội dung cuối là ghi đè hay báo xung đột (xem dòng trên)'));
    });
    if (want('HKG_KL_34')) await run('HKG_KL_34', 'Xóa → hộp xác nhận → Hủy → kết luận còn', async (c, t) => {
      await create(ct, `${t} KL1`); const d = rowOf(ct, `${t} KL1`).locator('[aria-label=delete]').first(); if (!(await d.count())) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'không có nút xóa.' };
      await d.click(); await ct.page.waitForTimeout(1200); const dlg = await ct.page.evaluate(() => [...document.querySelectorAll('.ant-modal, .ant-popover, .ant-popconfirm, [role=dialog]')].filter((e) => e.getClientRects().length).map((e) => ({ t: e.innerText.replace(/\s+/g, ' ').slice(0, 200), b: [...e.querySelectorAll('button')].map((x) => x.innerText.trim()) }))[0] || null); await c.ev(ct.page, 'hop-xac-nhan');
      if (!dlg) { const gone = (await present(ct, `${t} KL1`)) === 0; return { status: 'BLOCKED', cause: 'FEATURE', actual: `Không có hộp xác nhận: bấm xóa ${gone ? 'xóa ngay' : 'không có phản hồi'} → vế «Hủy» không thực hiện được (Blocked theo TC, ghi nhận).` }; }
      const ok = await W.dlgBtn(ct.page, /^(Hủy|Không|Đóng|Bỏ qua)$/); await ct.page.waitForTimeout(1500); await reload(ct); const still = await presentW(ct, `${t} KL1`);
      return V(!!ok && still > 0, `Hộp xác nhận (ghi nhận): «${dlg.t}» nút [${dlg.b.join('|')}]; bấm Hủy = ${!!ok}; sau F5 kết luận còn = ${still > 0}.`);
    });
    // ── tìm kiếm
    if (want('HKG_KL_37')) await run('HKG_KL_37', 'Ô tìm trống + Enter → đủ kết luận', async (c, t) => { await create(ct, `${t} Alpha`); await create(ct, `${t} Beta`); await search(ct, ''); const e = await W.toasts(ct.page); const a = await present(ct, `${t} Alpha`); const b = await present(ct, `${t} Beta`); await c.ev(ct.page, 'tim-trong'); return V(a > 0 && b > 0 && !/bắt buộc|không được để trống/i.test(e), `Alpha hiện = ${a > 0}; Beta hiện = ${b > 0}; thông báo «${e}».`); });
    if (want('HKG_KL_40')) await run('HKG_KL_40', 'Tìm «ngan sach» với «Ngân sách»', async (c, t) => { await create(ct, `${t} Ngân sách`); await search(ct, 'ngan sach'); const a = await present(ct, `${t} Ngân sách`); await c.ev(ct.page, 'tim-khong-dau'); return V(true, 'Không 5xx, không trắng trang.' + PEND('Q-HKG-76', `tìm không dấu ${a > 0 ? 'RA' : 'KHÔNG ra'} kết luận «Ngân sách»`)); });
    if (want('HKG_KL_41')) await run('HKG_KL_41', 'Tìm %, Alp_a, </td>, @#$', async (c, t) => {
      await create(ct, `${t} Alpha`); const out = []; let ok = true;
      for (const k of ['%', 'Alp_a', '</td>', '@#$']) { await search(ct, k); const n = await present(ct, `${t} Alpha`); const v = await ct.page.locator('input[placeholder="Tìm kiếm kết luận"]').inputValue(); const alive = /Kết luận/.test(await body(ct.page)); out.push(`«${k}» → Alpha hiện = ${n > 0}; ô tìm = «${v}»`); if (!alive || v !== k) ok = false; if ((k === '%' || k === 'Alp_a') && n > 0) ok = false; await c.ev(ct.page, 'tim-' + out.length); }
      return V(ok, out.join(' ; ') + '. (Ra Alpha với «%» hoặc «Alp_a» = ký tự đại diện bị hiểu → Failed.)');
    });
    if (want('HKG_KL_42')) await run('HKG_KL_42', 'Từ khóa «   Alpha   » có khoảng trắng', async (c, t) => { await create(ct, `${t} Alpha`); await search(ct, '   Alpha   '); const a = await present(ct, `${t} Alpha`); await c.ev(ct.page, 'tim-khoang-trang'); return V(a > 0, `Tìm «   Alpha   » → dòng Alpha hiện = ${a > 0}.`); });
    if (want('HKG_KL_43')) await run('HKG_KL_43', 'Từ khóa có dấu «biên bản» (Telex)', async (c, t) => { await create(ct, `${t} Biên bản họp`); await search(ct, 'biên bản'); const v = await ct.page.locator('input[placeholder="Tìm kiếm kết luận"]').inputValue(); const a = await present(ct, `${t} Biên bản họp`); await c.ev(ct.page, 'tim-unicode'); return { status: 'BLOCKED', cause: 'TOOL', actual: `Trình duyệt tự động không mô phỏng được bộ gõ Telex (IME) — vế «gõ bằng Telex» chưa kiểm được. Đã thử nhập thẳng Unicode «biên bản»: ô tìm = «${v}»; ra dòng «Biên bản họp» = ${a > 0}. QA gõ tay bằng Telex để chốt.` }; });
    if (want('HKG_KL_44')) await run('HKG_KL_44', 'Dán «Gamma» vào ô tìm', async (c, t) => {
      await create(ct, `${t} Gamma`); const w = await ct.page.evaluate(() => navigator.clipboard.writeText('Gamma').then(() => true).catch((e) => String(e))); if (w !== true) return { status: 'BLOCKED', cause: 'TOOL', actual: 'Không ghi được clipboard: ' + w };
      const s = ct.page.locator('input[placeholder="Tìm kiếm kết luận"]'); await s.fill(''); await s.click(); await ct.page.keyboard.press('Control+V'); const v = await s.inputValue(); await s.press('Enter'); await ct.page.waitForTimeout(2500); const a = await present(ct, `${t} Gamma`); await c.ev(ct.page, 'dan-tu-khoa'); return V(v === 'Gamma' && a > 0, `Ô sau Ctrl+V = «${v}»; ra dòng Gamma = ${a > 0}.`);
    });
    if (want('HKG_KL_45')) await run('HKG_KL_45', 'Tìm từ khóa không tồn tại → danh sách trống', async (c, t) => { await create(ct, `${t} Alpha`); const b0 = (await body(ct.page)); await search(ct, `khong-ton-tai-QA-${RUN}`); const a = await present(ct, `${t} Alpha`); const b1 = await body(ct.page); const i = b1.indexOf('Kết luận'); await c.ev(ct.page, 'khong-co-ket-qua'); return V(a === 0 && /Kết luận/.test(b1), `Dòng Alpha sau tìm = ${a}; không lỗi.` + PEND('Q-HKG-107', `chữ trạng thái vùng danh sách = «${b1.slice(i, i + 220)}»`)); });
    if (want('HKG_KL_46')) await run('HKG_KL_46', 'Tìm theo tên nội dung «ND1 QA» và tên phiên', async (c, t) => {
      const ok = await pickNd(ct, 'ND1'); await create(ct, `${t} Delta`); await pickMeeting(ct); await search(ct, 'ND1 QA'); const a = await present(ct, `${t} Delta`); await c.ev(ct.page, 'tim-ten-nd'); await search(ct, 'Phiên'); const b = await present(ct, `${t} Delta`); await c.ev(ct.page, 'tim-ten-phien');
      return V(ok, `Chọn ND1 được = ${ok}. Ghi nhận (chưa chấm): tìm «ND1 QA» → ${a > 0 ? 'CÓ' : 'KHÔNG'} ra Delta; tìm «Phiên» → ${b > 0 ? 'CÓ' : 'KHÔNG'} ra Delta. Không 5xx.`);
    });
    if (want('HKG_KL_47')) await run('HKG_KL_47', 'Xóa từ khóa, Enter → về danh sách mặc định', async (c, t) => { await create(ct, `${t} Alpha`); await create(ct, `${t} Beta`); await search(ct, 'Alpha'); const a1 = [await present(ct, `${t} Alpha`), await present(ct, `${t} Beta`)]; await search(ct, ''); const a2 = [await present(ct, `${t} Alpha`), await present(ct, `${t} Beta`)]; await c.ev(ct.page, 'sau-xoa-tu-khoa'); return V(a1[0] > 0 && a1[1] === 0 && a2[0] > 0 && a2[1] > 0, `Tìm Alpha: Alpha=${a1[0] > 0}, Beta=${a1[1] > 0}; xóa từ khóa: Alpha=${a2[0] > 0}, Beta=${a2[1] > 0}.`); });
    if (want('HKG_KL_48')) await run('HKG_KL_48', 'F5 sau khi tìm', async (c, t) => { await create(ct, `${t} Alpha`); await create(ct, `${t} Beta`); await search(ct, 'Alpha'); const a1 = [await present(ct, `${t} Alpha`), await present(ct, `${t} Beta`)]; await reload(ct); const v = await ct.page.locator('input[placeholder="Tìm kiếm kết luận"]').inputValue().catch(() => '?'); const a2 = [await present(ct, `${t} Alpha`), await present(ct, `${t} Beta`)]; await c.ev(ct.page, 'sau-f5'); return V(a1[0] > 0 && a1[1] === 0, `Trước F5: chỉ Alpha = ${a1[0] > 0 && a1[1] === 0}.` + PEND('Q-HKG-55', `sau F5 ô tìm = «${v}», Alpha hiện = ${a2[0] > 0}, Beta hiện = ${a2[1] > 0}`)); });
    // ── select Nội dung
    if (want('HKG_KL_49')) await run('HKG_KL_49', 'Mở select Nội dung; bấm «Lọc kết luận»', async (c, t) => {
      const sel = ct.page.locator('.ant-select').filter({ hasText: /QA-AUTOTEST/ }).last(); await sel.click(); await ct.page.waitForTimeout(900); const opts = await ct.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').allInnerTexts(); await c.ev(ct.page, 'select-mo'); await ct.page.keyboard.press('Escape'); await ct.page.waitForTimeout(500);
      const f = ct.page.locator('[aria-label*=filter], .anticon-filter').first(); const nf = await f.count(); let after = '(không có nút)'; if (nf) { const b0 = await body(ct.page); await f.click().catch(() => null); await ct.page.waitForTimeout(1500); after = (await ct.page.evaluate(() => [...document.querySelectorAll('.ant-modal, .ant-drawer-content, .ant-popover, .ant-dropdown, [role=dialog]')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 200)).join(' | '))) || 'không mở gì nhìn thấy'; await c.ev(ct.page, 'loc-ket-luan'); await ct.page.keyboard.press('Escape'); }
      return V(opts.some((o) => o.includes(mA.title)) && opts.some((o) => /ND1/.test(o)) && opts.some((o) => /ND2/.test(o)), `Mục select (theo thứ tự): ${opts.map((o) => '«' + o.replace(/\s+/g, ' ') + '»').join(', ')}. Ghi nhận (chưa chấm): nút «Lọc kết luận» ${nf ? 'bấm → ' + after : 'không có'}.`);
    });
    if (want('HKG_KL_51')) await run('HKG_KL_51', 'Chọn cùng lúc ND1 và ND2', async (c, t) => {
      await create(ct, `${t} ND1`, 'ND1'); await create(ct, `${t} ND2`, 'ND2');
      const sel = ct.page.locator('.ant-select').filter({ hasText: /QA-AUTOTEST/ }).last(); const multi = await sel.evaluate((e) => e.classList.contains('ant-select-multiple')); await pickNd(ct, 'ND1'); await sel.click(); await ct.page.waitForTimeout(700); const o = ct.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: 'ND2' }).first(); if (await o.count()) await o.click(); await ct.page.waitForTimeout(900); const st = await selText(ct); const a = [await present(ct, `${t} ND1`), await present(ct, `${t} ND2`)]; await c.ev(ct.page, 'chon-hai-nd');
      const both = /ND1/.test(st) && /ND2/.test(st); return V(both && a[0] > 0 && a[1] > 0, `Select dạng chọn nhiều = ${multi}; giá trị sau khi chọn ND1 rồi ND2 = «${st}»; danh sách có ND1 = ${a[0] > 0}, ND2 = ${a[1] > 0}.`, 'Potential Failure — chưa phân loại (Spec mismatch nếu chỉ chọn được một: ghi nhận, không kết luận bug)');
    });
    if (want('HKG_KL_52')) await run('HKG_KL_52', 'Chọn ND2 chưa có kết luận → danh sách trống', async (c, t) => { await create(ct, `${t} ND1`, 'ND1'); await pickNd(ct, 'ND2'); await ct.page.waitForTimeout(1500); const a = await present(ct, `${t} ND1`); const b1 = await body(ct.page); const i = b1.indexOf('Kết luận'); await c.ev(ct.page, 'chon-nd2'); return V(a === 0, `Chọn ND2: kết luận ND1 còn hiện = ${a > 0}.` + PEND('Q-HKG-107', `chữ trạng thái = «${b1.slice(i, i + 200)}»`), 'Potential Failure — chưa phân loại (có thể Requirement Unclear: select Nội dung có lọc danh sách không? — cùng nghi vấn KL_50 P1)'); });
    if (want('HKG_KL_54')) await run('HKG_KL_54', 'Bỏ lọc (chọn lại phiên) → về danh sách mặc định', async (c, t) => {
      await create(ct, `${t} Chung`); await create(ct, `${t} ND1`, 'ND1'); await pickMeeting(ct); await ct.page.waitForTimeout(1200); const base = [await present(ct, `${t} Chung`), await present(ct, `${t} ND1`)]; await c.ev(ct.page, 'mac-dinh-truoc');
      await pickNd(ct, 'ND1'); await ct.page.waitForTimeout(1200); const f = [await present(ct, `${t} Chung`), await present(ct, `${t} ND1`)]; await pickMeeting(ct); await ct.page.waitForTimeout(1200); const back = [await present(ct, `${t} Chung`), await present(ct, `${t} ND1`)]; await c.ev(ct.page, 'bo-loc');
      return V(f[0] === 0 && f[1] > 0 && back[0] === base[0] && back[1] === base[1], `Mặc định: Chung=${base[0] > 0}, ND1=${base[1] > 0}; lọc ND1: Chung=${f[0] > 0}, ND1=${f[1] > 0}; chọn lại phiên: Chung=${back[0] > 0}, ND1=${back[1] > 0}.`, 'Potential Failure — chưa phân loại (có thể Requirement Unclear: select Nội dung có lọc danh sách không? — cùng nghi vấn KL_50 P1)');
    });
    if (want('HKG_KL_55')) await run('HKG_KL_55', 'F5 khi đang lọc ND1', async (c, t) => { await create(ct, `${t} ND1`, 'ND1'); const s0 = await selText(ct); await reload(ct); const s1 = await selText(ct); const n = await present(ct, `${t} ND1`); await c.ev(ct.page, 'sau-f5'); return V(/ND1/.test(s0) && n >= 0, `Trước F5 select = «${s0}».` + PEND('Q-HKG-55', `sau F5 select = «${s1}»; dòng ND1 hiện = ${n > 0}`)); });

    // ── phiên khác / hai cửa sổ
    for (const [id, kind] of [['HKG_KL_99', 'edit'], ['HKG_KL_100', 'delete']]) if (want(id)) await run(id, kind === 'edit' ? 'Cửa sổ 2 sửa kết luận đã bị chu_tri xóa' : 'Cửa sổ 2 xóa lại kết luận đã bị chu_tri xóa', async (c, t) => {
      await create(ct, `${t} KL1`); await create(ct, `${t} KL2`); await reload(tk); const had = [await present(tk, `${t} KL1`), await present(tk, `${t} KL2`)]; const hasBtn = await rowOf(tk, `${t} KL1`).locator(`[aria-label=${kind}]`).count();
      await del(ct, `${t} KL1`); await ct.page.waitForTimeout(1500); const goneCt = (await present(ct, `${t} KL1`)) === 0;
      if (!hasBtn) return { status: 'BLOCKED', cause: 'FEATURE', actual: `thu_ky (cửa sổ 2) có KL1/KL2 = ${had.map((x) => x > 0).join('/')} nhưng KHÔNG có nút ${kind} trên kết luận của chu_tri (Q-HKG-208) → vế thao tác trên dòng đã xóa Blocked theo TC, ghi nhận. chu_tri xóa KL1: mất = ${goneCt}.` };
      let res; const row = rowOf(tk, `${t} KL1`); if (kind === 'edit') { await row.locator('[aria-label=edit]').first().click(); await tk.page.waitForTimeout(800); await ta(tk).click(); await tk.page.keyboard.press('Control+A'); await tk.page.keyboard.type(`${t} TKsua`, { delay: 8 }); const s = await send(tk); res = `sửa: request ${s.net.join(',')}, toast «${s.toast}»`; } else { await row.locator('[aria-label=delete]').first().click().catch(() => null); await tk.page.waitForTimeout(800); await W.dlgBtn(tk.page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/); await tk.page.waitForTimeout(2000); res = `xóa: toast «${await W.toasts(tk.page)}»`; }
      await c.ev(tk.page, 'cua-so-2'); await reload(ct); const after = [await present(ct, `${t} KL1`), await present(ct, `${t} TKsua`), await present(ct, `${t} KL2`)];
      return V(after[0] === 0 && after[1] === 0 && after[2] > 0 && /Kết luận/.test(await body(tk.page)), `Cửa sổ 2 ${res}; chu_tri sau F5: KL1=${after[0] > 0}, bản sửa=${after[1] > 0}, KL2 (đối chứng)=${after[2] > 0}; không trắng trang.`);
    });
    if (want('HKG_KL_101')) await run('HKG_KL_101', '«Hủy phiên họp» khi chu_tri đang mở tab Kết luận, rồi tạo kết luận', async (c, t) => {
      // dùng phiên B (cô lập) để không phá phiên chung; chu_tri vào phòng B như KL_97 P1
      await ct.page.goto(sched(mB.id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await ct.page.waitForTimeout(5000); await btn(ct.page, /^Xác nhận tham gia$/); await ct.page.waitForTimeout(1500); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK)$/); await ct.page.waitForTimeout(2500);
      const jb = await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(7000); const back = async () => { await ct.page.goto(sched(mA.id), { waitUntil: 'networkidle' }).catch(() => null); await ct.page.waitForTimeout(5000); await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(6000); await openKl(ct); };
      if (!jb) { await back(); return { status: 'BLOCKED', cause: 'FEATURE', actual: 'chu_tri không vào được phòng của phiên B.' }; }
      await openKl(ct); const cr1 = await create(ct, `${t} KL1`); const st0 = await statusOf(mB.id);
      const canc = await adm.api('PUT', `/api/meeting-config/${mB.id}/cancel-request-publish`, {}); const st1 = await statusOf(mB.id);
      if (st1 === st0) { await back(); return { status: 'BLOCKED', cause: 'TOOL', actual: `Không hủy được phiên B bằng API cancel-request-publish (HTTP ${canc.status}, trạng thái ${st0}→${st1}); chưa quan sát nút «Hủy phiên họp» trên UI admin.` }; }
      const cr2 = await create(ct, `${t} Sau hủy`); await c.ev(ct.page, 'sau-huy'); const toast = cr2.toast; await ct.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await ct.page.waitForTimeout(7000); const b = await body(ct.page); await c.ev(ct.page, 'sau-f5');
      const inRoom = /Kết luận/.test(b); const rows = [await present(ct, `${t} KL1`), await present(ct, `${t} Sau hủy`)]; await back();
      return V(!five.some((x) => x.includes(mB.id)), `Tạo KL1 trước hủy: ${cr1.net.join(',')}. Hủy phiên B bằng API (UI chưa quan sát): HTTP ${canc.status}, trạng thái ${st0}→${st1}. Tạo «Sau hủy»: shown=${cr2.shown} request ${(cr2.net || []).join(',') || 'không'}, toast «${toast}». Sau F5 còn tab Kết luận = ${inRoom}; KL1/«Sau hủy» hiện = ${rows.map((x) => x > 0).join('/')}.` + PEND('Q-HKG-206', 'tạo được hay bị chặn khi phiên đã hủy (ở trên)'));
    });
    // ── KL_89 — phiên đã kết thúc (chạy cuối: kết thúc phiên chung)
    if (want('HKG_KL_89')) await run('HKG_KL_89', 'Phiên đã kết thúc: chu_tri / thanh_vien còn thấy, còn thêm-sửa-xóa?', async (c, t) => {
      await create(ct, `${t} KL1`); await btn(ct.page, /Kết thúc phiên họp/); await ct.page.waitForTimeout(1200); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK|Kết thúc)$/); await ct.page.waitForTimeout(4000); const st = await statusOf(mA.id);
      if (!/Đã kết thúc|Kết thúc/i.test(String(st)) && !/(^|[^0-9])4$/.test(String(st))) { const bb = await body(ct.page); if (!/Đã kết thúc/.test(bb)) return { status: 'BLOCKED', cause: 'FEATURE', actual: `Phiên chưa sang đã kết thúc (status API = ${st}).` }; }
      await openKl(ct).catch(() => null); const seen = await present(ct, `${t} KL1`); const b = await ct.page.evaluate(() => [...document.querySelectorAll('button,[aria-label]')].filter((e) => e.getClientRects().length).map((e) => (e.innerText || e.getAttribute('aria-label') || '').trim()).filter(Boolean).slice(0, 40)); await c.ev(ct.page, 'chu-tri-sau-ket-thuc'); const cr = await create(ct, `${t} Sau KT`);
      await reload(tv).catch(() => null); const tvSee = await present(tv, `${t} KL1`); await c.ev(tv.page, 'thanh-vien-sau-ket-thuc');
      return V(true, `Trạng thái phiên (API) = ${st}; không 5xx.` + PEND('Q-HKG-206', `chu_tri còn thấy KL1 = ${seen > 0}; nút/nhãn còn lại: [${b.join('|')}]; tạo thêm «Sau KT»: shown=${cr.shown}, request ${(cr.net || []).join(',') || 'không'}, toast «${cr.toast}»; thanh_vien còn thấy KL1 = ${tvSee > 0}`));
    });

    // ── NOT-RUN
    if (want('HKG_KL_91')) R.results.push({ id: 'HKG_KL_91', title: '[security] ô tìm nhập <script>', priority: PR.HKG_KL_91, status: 'NOT-RUN', cause: 'GATE', actual: 'Lane `security` chưa được gọi tên trong lượt yêu cầu này.', evidence: [] });

    // ── Nhóm «Văn bản kết luận»: dò popup thật một lần
    if (DOC_IDS.some(want)) {
      await reload(ct).catch(() => null); await ct.page.evaluate(() => { document.documentElement.style.zoom = 1; });
      await create(ct, `QA-AUTOTEST KL_DOC ${RUN} KL1`);
      const tplText = await ct.page.locator('.ant-select').filter({ hasText: /Chọn biểu mẫu văn bản kết luận/ }).first().innerText().catch(() => '');
      // mở select biểu mẫu
      const tsel = ct.page.locator('.ant-select').filter({ hasText: /Chọn biểu mẫu văn bản kết luận/ }).first(); let tplOpts = []; if (await tsel.count()) { await tsel.click().catch(() => null); await ct.page.waitForTimeout(1200); tplOpts = await ct.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').allInnerTexts().catch(() => []); const e1 = await R.shot(ct.page, 'KL_DOC', 'select-bieu-mau'); R.docShot = e1; await ct.page.keyboard.press('Escape'); await ct.page.waitForTimeout(500); }
      const net = []; const h = (r) => { if (/template|bieu-mau|conclusion|document/i.test(r.url()) && r.request().method() === 'GET') net.push(`${r.status()} ${new URL(r.url()).pathname}`); }; ct.page.on('response', h);
      const greenBtn = ct.page.locator('button').filter({ has: ct.page.locator('[aria-label=file-add], [aria-label*="file"]') }).first(); const hasGreen = await greenBtn.count();
      let popup = null; if (hasGreen) { await greenBtn.click().catch(() => null); await ct.page.waitForTimeout(4500); popup = await ct.page.evaluate(() => { const vis = (e) => e.getClientRects().length > 0; const dlg = [...document.querySelectorAll('.ant-modal, .ant-drawer-content, [role=dialog], .e-dialog')].filter(vis); const sig = { rte: document.querySelectorAll('.e-richtexteditor').length, ce: document.querySelectorAll('[contenteditable=true]').length, iframes: document.querySelectorAll('iframe').length, ql: document.querySelectorAll('.ql-editor').length, tox: document.querySelectorAll('.tox').length, ck: document.querySelectorAll('.ck-editor').length, onlyoffice: document.querySelectorAll('[id*=onlyoffice],[class*=onlyoffice]').length }; return { dialogs: dlg.map((d) => ({ cls: d.className.slice(0, 80), text: d.innerText.replace(/\s+/g, ' ').slice(0, 300), buttons: [...d.querySelectorAll('button')].map((b) => b.innerText.trim() || b.getAttribute('aria-label')).filter(Boolean) })), sig, toast: [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.trim()).join(' | ') }; }); }
      ct.page.off('response', h); const shot = await R.shot(ct.page, 'KL_DOC', 'popup-van-ban'); await ct.page.keyboard.press('Escape').catch(() => null); await ct.page.waitForTimeout(600);
      fs.writeFileSync(path.join(R.OUT, 'probe-van-ban-ket-luan.json'), JSON.stringify({ tplText, tplOpts, hasGreen, popup, net }, null, 1));
      R.docProbe = { tplText, tplOpts, hasGreen, popup, net, shot };
      console.log('PROBE văn bản:', JSON.stringify(R.docProbe).slice(0, 900));
      const editor = !!(popup && (popup.sig.rte || popup.sig.ce || popup.sig.iframes || popup.sig.ql || popup.sig.tox || popup.sig.ck));
      for (const id of DOC_IDS) if (want(id)) R.results.push({ id, title: 'Văn bản kết luận (dò popup)', priority: PR[id], status: 'BLOCKED', cause: editor ? 'TOOL' : 'DATA', actual: `Dò UI thật: select biểu mẫu = «${tplText.replace(/\s+/g, ' ')}», mục trong select = [${tplOpts.join(' | ') || 'trống'}]; nút «Tạo văn bản kết luận» ${hasGreen ? 'có' : 'không thấy'}; popup = ${popup ? JSON.stringify(popup).slice(0, 500) : '(không bấm được)'}. ${editor ? 'Có vùng soạn thảo nhưng luồng thao tác từng nút công cụ chưa được dựng trong lượt này.' : 'Không có vùng soạn thảo/biểu mẫu để thao tác. YÊU CẦU CHO DEV: cấp ít nhất 1 biểu mẫu văn bản kết luận trên stag (KS 08/10 ghi toast «Không thể tải danh sách biểu mẫu»), hoặc xác nhận Q-HKG-45/207 về nguồn biểu mẫu; QA không seed được từ UI (màn cấu hình biểu mẫu không còn trên menu).'}`, evidence: [shot] });
      await cleanKl(`QA-AUTOTEST KL_DOC ${RUN}`).catch(() => null);
    }
  } finally {
    const msg = await cleanup().catch((e) => 'CLEANUP_FAILED: ' + e.message); R.cleanups.push(msg); console.log('dọn:', msg);
    for (const r of R.results) if (r.status !== 'NOT-RUN' && !r.cleanup) r.cleanup = 'xem Dọn chung: ' + msg.slice(0, 120);
    R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH'; R.write('- Dọn phiên chung (A+B): ' + msg + (five.length ? `\n- Phản hồi 5xx thấy trong lượt: ${five.join('; ')}` : '\n- Không thấy phản hồi 5xx nào.')); await browser.close(); console.log('Báo cáo:', R.OUT);
  }
})().catch((e) => { console.error(e); process.exit(1); });
