/**
 * HKG wave 6 · Kết luận (sheet 17) — P1, dùng MỘT phiên dựng chung (2 nội dung ND1/ND2) đã «Bắt đầu» → Đang diễn ra,
 * chu_tri / thu_ky / thanh_vien vào phòng bằng UI thật. Mỗi case tạo kết luận riêng (tiền tố QA-AUTOTEST KLxx <RUN_ID>) và xóa ngay sau case.
 * Lệch TC (ghi vào báo cáo): TC dựng phiên riêng cho từng case, ở trạng thái Công bố — runner dùng phiên chung Đang diễn ra (L-02 không tái hiện ở P0).
 * NOT-RUN: KL_04/09/13 (PENDING Q-HKG), 5 case [security] (lane chưa gọi tên).
 *   node --use-system-ca projects/HKG/run-wave6-kl-p1.js [HKG_KL_14,...]
 */
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const sleep = W.sleep;

(async () => {
  const R = W.createRun('w6-kl-p1', { accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien'] });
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

  // ── dựng 2 phiên: A (chính) và B (cô lập, KL_97). Bắt đầu sau ~2 phút.
  const mA = await W.seedMeeting(adm, ids, tpl, { tag: 'KLP1', startInMin: 2, durMin: 90, contents: 2 });
  const rB = await W.findRoom(adm, 'Phòng 204'); const mB = await W.seedMeeting(adm, ids, tpl, { tag: 'KLP1 B', startInMin: 2, durMin: 90, locationId: rB || undefined });
  console.log('đã dựng', mA.title, '+', mB.title);
  const actors = {};
  const cleanup = async () => {
    const out = [];
    for (const [k, a] of Object.entries(actors)) { try { if (k === 'ct') { await btn(a.page, /Kết thúc phiên họp/); await a.page.waitForTimeout(1200); await W.dlgBtn(a.page, /^(Đồng ý|Xác nhận|OK|Kết thúc)$/); await a.page.waitForTimeout(2000); } } catch (_) {} await a.ctx.close().catch(() => null); }
    for (const m of [mA, mB]) { const r = await W.cleanupMeeting(adm, m.id, m.title).catch((e) => ({ steps: ['ERR ' + e.message], left: '?' })); out.push(`phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên «${m.title}» sau dọn (đọc lại OData)`); }
    return out.join(' · ');
  };

  try {
    // trước giờ bắt đầu: thanh_vien + thu_ky + chu_tri xác nhận tham gia (cả A)
    for (const al of ['thanh_vien', 'thu_ky', 'chu_tri']) {
      actors[al === 'chu_tri' ? 'ct' : al] = await W.login(browser, al); const p = actors[al === 'chu_tri' ? 'ct' : al].page;
      await p.goto(sched(mA.id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await p.waitForTimeout(5000); await btn(p, /^Xác nhận tham gia$/); await p.waitForTimeout(1500); await W.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/); await p.waitForTimeout(2000);
    }
    const wait = mA.realStart.getTime() - Date.now() + 45e3; if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's'); await sleep(wait); }
    const ct = actors.ct; const tv = actors.thanh_vien; const tk = actors.thu_ky;
    const enter = async (a, join = true) => { await a.page.goto(sched(mA.id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await a.page.waitForTimeout(6000); let j = await btn(a.page, /Tham gia phiên họp/); await a.page.waitForTimeout(7000);
      for (let i = 0; i < 3 && !j && /Lỗi máy chủ/.test(await body(a.page)); i++) { await btn(a.page, /Thử lại/); await a.page.waitForTimeout(8000); await a.page.goto(sched(mA.id), { waitUntil: 'networkidle' }).catch(() => null); await a.page.waitForTimeout(6000); j = await btn(a.page, /Tham gia phiên họp/); await a.page.waitForTimeout(6000); } return j; };
    const joinedCt = await enter(ct);
    if (!joinedCt) { for (const id of ['HKG_KL_01']) R.results.push({ id, title: 'toàn bộ KL P1', priority: 'P1', status: 'BLOCKED', cause: 'ENV', actual: 'chu_tri không vào được phòng (Lỗi máy chủ / không có nút Tham gia).', evidence: [] }); throw new Error('chu_tri không vào được phòng'); }
    // Bắt đầu phiên
    const sb = ct.page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ }); if (await sb.count()) { await sb.last().click({ timeout: 5000 }).catch(() => null); await ct.page.waitForTimeout(1200); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/); await ct.page.waitForTimeout(4500); }
    const started = /Đang diễn ra/.test(await body(ct.page)); console.log('phiên Đang diễn ra =', started);
    await enter(tv); await enter(tk);

    const openKl = async (a) => { await btn(a.page, /^\s*Kết luận\s*$/); await a.page.waitForTimeout(2500); };
    const ta = (a) => a.page.locator('#inputConclusionContent');
    const klBox = (a) => ta(a).locator('xpath=ancestor::*[.//button][1]');
    const rowOf = (a, needle) => a.page.getByText(needle, { exact: false }).first().locator('xpath=ancestor::*[.//*[@aria-label="edit"] or .//*[@aria-label="delete"]][1]');
    const present = (a, needle) => a.page.evaluate((n) => [...document.querySelectorAll('div,li,span,p')].filter((e) => e.getClientRects().length && e.innerText && e.innerText.includes(n) && ![...e.children].some((c) => c.innerText && c.innerText.includes(n))).length, needle);
    const send = async (a) => { const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /meeting-conclusion/i.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; a.page.on('response', h);
      await klBox(a).locator('button').last().click({ timeout: 5000 }).catch(async () => { await a.page.keyboard.press('Enter'); }); const t = await W.toastPoll(a.page, 12); a.page.off('response', h); return { net, toast: t }; };
    const create = async (a, text, nd) => {
      if (!(await ta(a).isVisible().catch(() => false))) { await btn(a.page, /^\s*Tạo kết luận\s*$/); await a.page.waitForTimeout(1200); }
      if (!(await ta(a).isVisible().catch(() => false))) return { shown: false };
      if (nd) await pickNd(a, nd);
      await ta(a).click(); await ta(a).fill(''); await a.page.keyboard.type(text, { delay: 8 }); return { shown: true, ...(await send(a)) };
    };
    const pickNd = async (a, nd) => { const sel = a.page.locator('.ant-select').filter({ hasText: /QA-AUTOTEST/ }).last(); await sel.click().catch(() => null); await a.page.waitForTimeout(800); const o = a.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: nd }).first(); const ok = await o.count(); if (ok) await o.click(); else await a.page.keyboard.press('Escape'); await a.page.waitForTimeout(800); return !!ok; };
    const del = async (a, needle) => { const r = rowOf(a, needle); const d = r.locator('[aria-label=delete]').first(); if (!(await d.count())) return 'không có nút xóa'; await d.click().catch(() => null); await a.page.waitForTimeout(1000); await W.dlgBtn(a.page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/); await a.page.waitForTimeout(2000); return 'đã xóa'; };
    const cleanKl = async (needle) => { let n = 0; for (let i = 0; i < 4 && (await present(ct, needle)); i++) { await del(ct, needle); n++; } return `${needle}…: ${n ? 'xóa ' + n : 'không có'}; còn ${await present(ct, needle)} dòng`; };
    await openKl(ct); await openKl(tv); await openKl(tk);
    const tag = (id) => id.replace('HKG_', '');
    const run = (id, title, fn, who = ct) => R.run(id, title, 'P1', async (c) => { const t = `QA-AUTOTEST ${tag(id)} ${RUN}`; let out; try { out = await fn(c, t); } finally { c.cleanup = await cleanKl(t).catch((e) => 'CLEANUP_FAILED ' + e.message); } return out; });
    const V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });

    // KL_01 — hiện control
    if (want('HKG_KL_01')) await run('HKG_KL_01', 'chu_tri: tab «Kết luận» đủ nút/ô theo spec', async (c) => {
      await c.ev(ct.page, 'tab-ket-luan'); const t = await body(ct.page); const has = (x) => t.includes(x);
      const need = { 'Lọc kết luận': !!(await ct.page.locator('[aria-label*=filter], .anticon-filter').count()) || has('Lọc kết luận'), 'Tạo văn bản kết luận': has('Tạo văn bản kết luận') || !!(await ct.page.locator('button[aria-label*="văn bản"], button[title*="văn bản"]').count()), 'Tạo kết luận': has('Tạo kết luận') || (await ta(ct).count()) > 0, 'Chọn biểu mẫu văn bản kết luận': has('Chọn biểu mẫu văn bản kết luận'), 'Tìm kiếm kết luận': !!(await ct.page.locator('input[placeholder="Tìm kiếm kết luận"]').count()), 'Nhập kết luận...': (await ct.page.locator('#inputConclusionContent[placeholder="Nhập kết luận..."]').count()) > 0, 'Nội dung:': has('Nội dung:') };
      return V(Object.values(need).every(Boolean), `Control thấy (UI 13/10: «Lọc kết luận» và «Tạo văn bản kết luận» là nút icon, không chữ): ${JSON.stringify(need)}.`);
    });
    // KL_14 — 5 khoảng trắng
    if (want('HKG_KL_14')) await run('HKG_KL_14', '5 khoảng trắng → bị chặn như trống', async (c) => {
      const before = await ct.page.locator('#inputConclusionContent').count(); const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /meeting-conclusion/i.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; ct.page.on('response', h);
      if (!(await ta(ct).isVisible().catch(() => false))) { await btn(ct.page, /^\s*Tạo kết luận\s*$/); await ct.page.waitForTimeout(1200); }
      await ta(ct).click(); await ta(ct).fill('     '); const sendBtn = klBox(ct).locator('button').last(); const dis = await sendBtn.isDisabled().catch(() => null); await sendBtn.click({ timeout: 3000, force: true }).catch(() => null); const toast = await W.toastPoll(ct.page, 10); ct.page.off('response', h); await c.ev(ct.page, 'sau-gui');
      const n = await present(ct, 'QA-AUTOTEST KL_14'); return V(!net.some((x) => /POST 2/.test(x)), `Nút gửi disabled = ${dis}; toast «${toast}»; request ghi: ${net.join(',') || 'không có'}; dòng mới chứa khoảng trắng: không kiểm được bằng chữ (không có chữ) — dựa vào request.`);
    });
    // KL_18 — HTML hiện nguyên văn
    if (want('HKG_KL_18')) await run('HKG_KL_18', 'Thẻ HTML hiện nguyên văn, không in đậm', async (c, t) => {
      const txt = `${t} <b>đậm</b> <i>nghiêng</i>`; const cr = await create(ct, txt); await c.ev(ct.page, 'sau-tao'); if (!cr.shown) return { status: 'BLOCKED', cause: 'TOOL', actual: 'không thấy ô nhập' };
      const info = await ct.page.evaluate((n) => { const e = [...document.querySelectorAll('div,li,span,p')].filter((x) => x.getClientRects().length && x.innerText && x.innerText.includes(n) && ![...x.children].some((c) => c.innerText && c.innerText.includes(n)))[0]; return e ? { text: e.innerText.replace(/\s+/g, ' '), hasB: !!e.querySelector('b,i,strong,em') || !!e.parentElement.querySelector('b,i') } : null; }, t);
      return V(!!info && info.text.includes('<b>đậm</b> <i>nghiêng</i>') && !info.hasB, `Dòng hiển thị: «${info ? info.text : 'KHÔNG THẤY'}»; có thẻ b/i thật trong DOM = ${info ? info.hasB : '?'}; request: ${(cr.net || []).join(',')}.`);
    });
    // KL_28 — sửa
    if (want('HKG_KL_28')) await run('HKG_KL_28', 'chu_tri sửa kết luận → lưu → nội dung mới, còn sau F5', async (c, t) => {
      const cr = await create(ct, `${t} KL1`); if (!cr.shown) return { status: 'BLOCKED', cause: 'TOOL', actual: 'không thấy ô nhập' };
      const ed = rowOf(ct, `${t} KL1`).locator('[aria-label=edit]').first(); if (!(await ed.count())) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'dòng kết luận không có nút sửa (aria-label=edit).' };
      await ed.click(); await ct.page.waitForTimeout(1200); const pre = await ta(ct).inputValue().catch(() => null); await c.ev(ct.page, 'buoc-sua');
      await ta(ct).click(); await ct.page.keyboard.press('Control+A'); await ct.page.keyboard.type(`${t} KL1 đã sửa`, { delay: 8 }); const s = await send(ct); await c.ev(ct.page, 'sau-sua');
      const shown = await present(ct, `${t} KL1 đã sửa`);
      await ct.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await ct.page.waitForTimeout(8000); await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(5000); await openKl(ct); const after = await present(ct, `${t} KL1 đã sửa`); const old = await present(ct, `${t} KL1`) - after;
      return V(shown > 0 && after > 0 && (pre || '').includes('KL1'), `Ô sửa điền sẵn = «${pre}»; request: ${s.net.join(',')}; hiện nội dung mới = ${shown > 0}; sau F5 còn bản mới = ${after > 0}; còn bản cũ riêng = ${old > 0}.`);
    });
    // KL_29 — sửa thành trống
    if (want('HKG_KL_29')) await run('HKG_KL_29', 'Sửa, xóa trống → lưu bị chặn, giữ nội dung cũ', async (c, t) => {
      const cr = await create(ct, `${t} KL1`); if (!cr.shown) return { status: 'BLOCKED', cause: 'TOOL', actual: 'không thấy ô nhập' };
      const ed = rowOf(ct, `${t} KL1`).locator('[aria-label=edit]').first(); if (!(await ed.count())) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'không có nút sửa.' };
      await ed.click(); await ct.page.waitForTimeout(1000); await ta(ct).click(); await ct.page.keyboard.press('Control+A'); await ct.page.keyboard.press('Delete'); const s = await send(ct); await c.ev(ct.page, 'sau-gui-trong');
      const still = await present(ct, `${t} KL1`); return V(still > 0 && !s.net.some((x) => /PUT 2|POST 2/.test(x)), `Request ghi: ${s.net.join(',') || 'không có'}; toast «${s.toast}»; nội dung cũ còn = ${still > 0}.`);
    });
    // KL_33 + KL_35 — xóa
    if (want('HKG_KL_33')) await run('HKG_KL_33', 'chu_tri xóa kết luận → dòng mất, F5 không còn; đối chứng còn', async (c, t) => {
      await create(ct, `${t} KL1`); await create(ct, `${t} KL2`); const r = await del(ct, `${t} KL1`); await c.ev(ct.page, 'sau-xoa'); const gone = (await present(ct, `${t} KL1`)) === 0;
      await ct.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await ct.page.waitForTimeout(8000); await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(5000); await openKl(ct); const f5 = await present(ct, `${t} KL1`); const ctl = await present(ct, `${t} KL2`);
      return V(gone && f5 === 0 && ctl > 0, `Xóa KL1: ${r}; mất ngay = ${gone}; sau F5 còn KL1 = ${f5}; KL2 (đối chứng) còn = ${ctl > 0}.`);
    });
    if (want('HKG_KL_35')) await run('HKG_KL_35', 'Sau khi chu_tri xóa, thanh_vien không còn thấy kết luận', async (c, t) => {
      await create(ct, `${t} KL1`); await create(ct, `${t} KL2`); await tv.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(6000); await btn(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(6000); await openKl(tv);
      const seen = [await present(tv, `${t} KL1`), await present(tv, `${t} KL2`)]; await del(ct, `${t} KL1`); await tv.page.waitForTimeout(4000); await tv.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(6000); await btn(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(6000); await openKl(tv); const after = [await present(tv, `${t} KL1`), await present(tv, `${t} KL2`)]; await c.ev(tv.page, 'thanh_vien-sau-xoa');
      return V(seen[0] > 0 && seen[1] > 0 && after[0] === 0 && after[1] > 0, `thanh_vien thấy trước xóa: KL1=${seen[0] > 0}, KL2=${seen[1] > 0}; sau xóa (tải lại phòng): KL1=${after[0] > 0}, KL2=${after[1] > 0}.`);
    });
    // KL_38 / 39 — tìm
    const search = async (a, q) => { const s = a.page.locator('input[placeholder="Tìm kiếm kết luận"]'); await s.fill(q); await s.press('Enter'); await a.page.waitForTimeout(2500); };
    if (want('HKG_KL_38')) await run('HKG_KL_38', 'Tìm «ngân sách» → chỉ kết luận chứa từ khóa', async (c, t) => {
      await create(ct, `${t} Alpha ngân sách`); await create(ct, `${t} Beta nhân sự`); await search(ct, 'ngân sách'); await c.ev(ct.page, 'ket-qua-tim'); const a = await present(ct, `${t} Alpha ngân sách`); const b = await present(ct, `${t} Beta nhân sự`); await search(ct, '');
      return V(a > 0 && b === 0, `Tìm «ngân sách»: Alpha(ngân sách) hiện = ${a > 0}; Beta(nhân sự) hiện = ${b > 0}.`);
    });
    if (want('HKG_KL_39')) await run('HKG_KL_39', 'Tìm KẾT LUẬN ALPHA / kết luận alpha → cùng kết quả', async (c, t) => {
      await create(ct, `${t} Kết luận Alpha`); await search(ct, 'KẾT LUẬN ALPHA'); const u = await present(ct, `${t} Kết luận Alpha`); await c.ev(ct.page, 'tim-hoa'); await search(ct, 'kết luận alpha'); const l = await present(ct, `${t} Kết luận Alpha`); await search(ct, '');
      return V(u > 0 && l > 0, `Tìm HOA: ${u > 0}; tìm thường: ${l > 0}.`);
    });
    // KL_12 / 50 / 53 — nội dung ND1
    if (want('HKG_KL_12')) await run('HKG_KL_12', 'Chọn Nội dung = ND1 rồi tạo → kết luận thuộc ND1', async (c, t) => {
      const ok = await pickNd(ct, 'ND1'); const sel = await ct.page.locator('.ant-select').filter({ hasText: /ND1/ }).count(); const cr = await create(ct, `${t} ND1`); await c.ev(ct.page, 'sau-tao-nd1');
      const grp = await ct.page.evaluate((n) => { const e = [...document.querySelectorAll('div,li,span,p')].filter((x) => x.getClientRects().length && x.innerText && x.innerText.includes(n) && ![...x.children].some((c) => c.innerText && c.innerText.includes(n)))[0]; if (!e) return null; let p = e; for (let i = 0; i < 6 && p; i++) { p = p.parentElement; if (p && /ND\d/.test(p.innerText.slice(0, 200)) && p.innerText.length < 600) return p.innerText.replace(/\s+/g, ' ').slice(0, 200); } return '(không tìm được nhóm cha)'; }, `${t} ND1`);
      return V(ok && sel > 0 && (cr.net || []).some((x) => /2\d\d/.test(x)) && /ND1/.test(grp || ''), `Chọn ND1 được = ${ok}; select hiện ND1 = ${sel > 0}; request: ${(cr.net || []).join(',')}; nhóm chứa dòng: «${grp}». [Ghi nhận hiển thị khi chọn lại phiên: xem ảnh.]`);
    });
    if (want('HKG_KL_50')) await run('HKG_KL_50', 'Chọn Nội dung = ND1 → chỉ kết luận của ND1', async (c, t) => {
      await create(ct, `${t} ND1`, 'ND1'); await create(ct, `${t} ND2`, 'ND2'); await pickNd(ct, 'ND1'); await ct.page.waitForTimeout(1500); await c.ev(ct.page, 'chon-nd1'); const a = await present(ct, `${t} ND1`); const b = await present(ct, `${t} ND2`);
      return V(a > 0 && b === 0, `Sau chọn ND1: kết luận ND1 hiện = ${a > 0}; kết luận ND2 hiện = ${b > 0}. (Nếu select «Nội dung» chỉ dùng để tạo chứ không lọc danh sách thì đây là Spec mismatch — QA quyết.)`, 'Potential Failure — chưa phân loại (có thể Requirement Unclear: select Nội dung có lọc danh sách không?)');
    });
    if (want('HKG_KL_53')) await run('HKG_KL_53', 'Chọn ND1 + từ khóa Alpha → chỉ kết luận ND1 chứa từ khóa', async (c, t) => {
      await create(ct, `${t} ND1 Alpha`, 'ND1'); await create(ct, `${t} ND1 Beta`, 'ND1'); await create(ct, `${t} ND2 Alpha`, 'ND2'); await pickNd(ct, 'ND1'); await search(ct, 'Alpha'); await c.ev(ct.page, 'nd1-alpha');
      const r = [await present(ct, `${t} ND1 Alpha`), await present(ct, `${t} ND1 Beta`), await present(ct, `${t} ND2 Alpha`)]; await search(ct, '');
      return V(r[0] > 0 && r[1] === 0 && r[2] === 0, `ND1+Alpha: ND1 Alpha=${r[0] > 0}, ND1 Beta=${r[1] > 0}, ND2 Alpha=${r[2] > 0}.`, 'Potential Failure — chưa phân loại (có thể Requirement Unclear như KL_50)');
    });
    // KL_88 — tv thấy kết luận khi Đang diễn ra
    if (want('HKG_KL_88')) await run('HKG_KL_88', 'Đang diễn ra: chu_tri tạo kết luận → thanh_vien thấy', async (c, t) => {
      await create(ct, `${t} Chạy 1`); await tv.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(6000); await btn(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(6000); await openKl(tv); const a = await present(tv, `${t} Chạy 1`);
      await create(ct, `${t} Chạy 2`); await tv.page.waitForTimeout(5000); const live = await present(tv, `${t} Chạy 2`); await tv.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await tv.page.waitForTimeout(6000); await btn(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(6000); await openKl(tv); const b = await present(tv, `${t} Chạy 2`); await c.ev(tv.page, 'thanh_vien');
      return V(a > 0 && b > 0, `thanh_vien thấy «Chạy 1» = ${a > 0}; «Chạy 2» tự cập nhật không tải lại = ${live > 0}; sau tải lại = ${b > 0}.`);
    });
    // KL_02 / KL_98 — thu_ky
    if (want('HKG_KL_02')) await run('HKG_KL_02', 'thu_ky vào phòng: tạo được kết luận', async (c, t) => {
      const cr = await create(tk, `${t} TK1`); await c.ev(tk.page, 'thu_ky'); const has = await present(tk, `${t} TK1`); const t2 = await body(tk.page);
      const x = await cleanKlBy(tk, `${t} TK1`); return V(cr.shown && has > 0, `Ô nhập hiện = ${cr.shown}; dòng TK1 hiện = ${has > 0}; request: ${(cr.net || []).join(',')}; thấy «Tạo văn bản kết luận» = ${t2.includes('Tạo văn bản kết luận')}. ${x}`);
    });
    async function cleanKlBy(a, needle) { let n = 0; for (let i = 0; i < 3 && (await present(a, needle)); i++) { await del(a, needle); n++; } return `(thu_ky dọn ${n})`; }
    if (want('HKG_KL_98')) await run('HKG_KL_98', 'thu_ky sửa và xóa kết luận của chính mình', async (c, t) => {
      await create(tk, `${t} TK1`); await create(tk, `${t} DC`); const ed = rowOf(tk, `${t} TK1`).locator('[aria-label=edit]').first(); if (!(await ed.count())) { await cleanKlBy(tk, t); return { status: 'BLOCKED', cause: 'FEATURE', actual: 'thu_ky không thấy nút sửa trên dòng của mình.' }; }
      await ed.click(); await tk.page.waitForTimeout(1000); await ta(tk).click(); await tk.page.keyboard.press('Control+A'); await tk.page.keyboard.type(`${t} TK sửa`, { delay: 8 }); await send(tk); const edited = await present(tk, `${t} TK sửa`); const d = await del(tk, `${t} TK sửa`);
      await tk.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await tk.page.waitForTimeout(6000); await btn(tk.page, /Tham gia phiên họp/); await tk.page.waitForTimeout(6000); await openKl(tk); const left = await present(tk, `${t} TK`); const dc = await present(tk, `${t} DC`); await c.ev(tk.page, 'sau-F5');
      await cleanKlBy(tk, t); return V(edited > 0 && d === 'đã xóa' && dc > 0 && (await present(tk, `${t} TK sửa`)) === 0, `Sửa thành công = ${edited > 0}; xóa = ${d}; sau F5 còn TK sửa/TK1 = ${left}; dòng đối chứng còn = ${dc > 0}.`);
    });
    // KL_97 — cô lập theo phiên (A tạo, vào phòng B xem)
    if (want('HKG_KL_97')) await run('HKG_KL_97', 'Kết luận tạo ở phiên A không hiện ở phiên B', async (c, t) => {
      await create(ct, `${t} A1`); const inA = await present(ct, `${t} A1`);
      // vào phiên B bằng chu_tri (xác nhận + tham gia); phiên B cùng giờ bắt đầu
      await ct.page.goto(sched(mB.id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await ct.page.waitForTimeout(5000); await btn(ct.page, /^Xác nhận tham gia$/); await ct.page.waitForTimeout(1500); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK)$/); await ct.page.waitForTimeout(2500);
      const jb = await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(7000); if (!jb) { await ct.page.goto(sched(mA.id), { waitUntil: 'networkidle' }).catch(() => null); return { status: 'BLOCKED', cause: 'FEATURE', actual: `chu_tri không vào được phòng của phiên B (có thể do đang ở phòng A). Kết luận A1 ở A hiện = ${inA > 0}.` }; }
      await openKl(ct); await c.ev(ct.page, 'phong-B'); const inB = await present(ct, `${t} A1`);
      await ct.page.goto(sched(mA.id), { waitUntil: 'networkidle' }).catch(() => null); await ct.page.waitForTimeout(5000); await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(6000); await openKl(ct);
      return V(inA > 0 && inB === 0, `A1 hiện ở phiên A = ${inA > 0}; hiện ở phòng phiên B = ${inB > 0}.`);
    });

    // ── NOT-RUN có lý do / cần tài nguyên chưa có
    for (const [k, why] of [['KL_04', 'PENDING Q-HKG (ho_tro xem kết luận?)'], ['KL_09', 'PENDING Q-HKG (toast «Không thể tải danh sách biểu mẫu»)'], ['KL_13', 'PENDING Q-HKG (lưu kết luận trống)']]) if (want('HKG_' + k)) R.results.push({ id: 'HKG_' + k, title: '(TC dính câu hỏi chưa chốt)', priority: 'P1', status: 'NOT-RUN', cause: 'SPEC', actual: `Kỳ vọng còn [${why}] — K-01, chưa chấm; chưa thao tác UI.`, evidence: [] });
    for (const k of ['KL_90', 'KL_92', 'KL_94', 'KL_96', 'KL_102']) if (want('HKG_' + k)) R.results.push({ id: 'HKG_' + k, title: '[security]', priority: 'P1', status: 'NOT-RUN', cause: 'GATE', actual: 'Lane `security` chưa được gọi tên trong lượt yêu cầu này.', evidence: [] });

    // ── Tạo văn bản kết luận (KL_56/57/65/70): dò UI thật; chưa quan sát popup → ghi nhận và BLOCKED nếu không dùng được
    if (['HKG_KL_56', 'HKG_KL_57', 'HKG_KL_65', 'HKG_KL_70'].some(want)) {
      await openKl(ct); const greenBtn = ct.page.locator('button').filter({ has: ct.page.locator('[aria-label=file-add], [aria-label*="file"]') }).first();
      const tplText = await ct.page.locator('.ant-select').filter({ hasText: /Chọn biểu mẫu văn bản kết luận/ }).first().innerText().catch(() => '');
      let popup = '(không bấm được nút Tạo văn bản kết luận)'; let editor = false;
      if (await greenBtn.count()) { await greenBtn.click().catch(() => null); await ct.page.waitForTimeout(4000); const tt = await W.toasts(ct.page); const m = await W.visibleLast(ct.page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content, [role=dialog]').filter({ hasNotText: 'Cập nhật phiên họp' })); popup = (m ? (await m.innerText()).replace(/\s+/g, ' ').slice(0, 220) : '(không có popup)') + (tt ? ' · toast: ' + tt : ''); editor = !!m; }
      const shot = await R.shot(ct.page, 'KL_56', 'popup-van-ban'); await ct.page.keyboard.press('Escape').catch(() => null); await ct.page.waitForTimeout(800);
      for (const id of ['HKG_KL_56', 'HKG_KL_57', 'HKG_KL_65', 'HKG_KL_70']) if (want(id)) R.results.push({ id, title: 'Văn bản kết luận', priority: 'P1', status: 'BLOCKED', cause: editor ? 'FEATURE' : 'DATA', actual: `Khảo sát: select biểu mẫu văn bản = «${tplText.replace(/\s+/g, ' ')}»; bấm nút «Tạo văn bản kết luận» → ${popup}. ${editor ? 'Popup mở nhưng luồng soạn/lưu/đặt tên văn bản chưa được dựng trong runner (chưa quan sát) — cần khảo sát thêm.' : 'Không mở được popup (có thể thiếu biểu mẫu văn bản kết luận trên hệ test: KS 08/10 ghi toast «Không thể tải danh sách biểu mẫu»).'}`, evidence: [shot] });
    }
  } finally {
    const msg = await cleanup().catch((e) => 'CLEANUP_FAILED: ' + e.message); R.cleanups.push(msg); console.log('dọn:', msg);
    for (const r of R.results) if (r.status !== 'NOT-RUN' && !r.cleanup) r.cleanup = 'xem Dọn chung: ' + msg.slice(0, 120);
    R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH'; R.write('- Dọn phiên chung (A+B): ' + msg); await browser.close(); console.log('Báo cáo:', R.OUT);
  }
})().catch((e) => { console.error(e); process.exit(1); });
