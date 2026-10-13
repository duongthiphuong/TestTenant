/**
 * HKG wave 6 · Kết luận (sheet 17) — P0 (KL_03 · KL_11; KL_93/KL_95 là lane security → không chạy).
 * Phiên dựng bằng API admin (D-25, Công bố, bắt đầu sau ~2 phút để vào phòng được); chu_tri / thanh_vien vào phòng bằng UI thật.
 * L-02 / ADO #7982 (Bắt đầu phiên họp thất bại): KL_03 cần phiên «Đang diễn ra» → không đạt được thì BLOCKED gắn L-02, không FAIL.
 * Dọn: kết thúc phiên nếu đang diễn ra → deletes (403 → cancel → deletes) → đọc lại OData (D-01/D-02).
 *   node --use-system-ca projects/HKG/run-wave6-kl.js [HKG_KL_11,HKG_KL_03]
 */
const W = require('./w6-lib');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const want = (id) => !ONLY.length || ONLY.includes(id);
const RUN = W.RUN_ID;
const sleep = W.sleep;

(async () => {
  const R = W.createRun('w6-kl', { accounts: ['admin_A', 'chu_tri', 'thanh_vien'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A');
  R.FP.bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);

  // E-01a: dụng cụ đo — 4 alias đọc được, phiên mẫu, chu_tri đăng nhập được và thấy Trang chủ (không phải /auth/login)
  const probe = await W.login(browser, 'chu_tri'); const url0 = new URL(probe.page.url()).pathname; await probe.ctx.close();
  const selfOk = !!(ids.chu_tri && ids.thanh_vien && ids.thu_ky && ids.ho_tro && tpl.typeId && !/login/i.test(url0));
  R.FP.selftest = selfOk ? `ĐẠT — 4 alias, phiên mẫu, chu_tri đăng nhập (${url0})` : `KHÔNG ĐẠT — url0=${url0}`;
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt — không chạy batch (E-01a).**'); await browser.close(); process.exit(1); }

  const btn = async (p, re, scope = p) => { const b = await W.visibleLast(scope.locator('button').filter({ hasText: re })); if (!b) return false; await b.click().catch(() => null); return true; };
  const tagToolbar = (p) => p.evaluate(() => {
    const bs = [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.top > 780 && r.width > 0 && !(b.innerText || '').trim(); });
    bs.forEach((b, i) => b.setAttribute('data-qa-tool', String(i)));
    return bs.map((b) => (b.querySelector('[aria-label]') || { getAttribute: () => null }).getAttribute('aria-label'));
  });
  const panelByIcon = async (p, re) => { const icons = await tagToolbar(p); const i = icons.findIndex((x) => re.test(x || '')); if (i < 0) return { icons, opened: false }; await p.locator(`[data-qa-tool="${i}"]`).click().catch(() => null); await p.waitForTimeout(2500); return { icons, opened: true }; };
  const statusOf = async (id) => ((await adm.api('GET', '/api/meeting-config/' + id)).json || {}).meetingInformation?.status;
  const san = W.san;
  const sched = (id, join) => `${W.BASE}/admin/meetings/scheduler?meetingId=${id}${join ? '&join=1' : ''}`;
  const confirmJoin = async (p, id) => { await p.goto(sched(id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await p.waitForTimeout(5000); const ok = await btn(p, /^Xác nhận tham gia$/); await p.waitForTimeout(1500); await W.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/); await p.waitForTimeout(2500); return ok; };
  const seed = (tag) => W.seedMeeting(adm, ids, tpl, { tag, startInMin: 2, durMin: 90 });
  const cleanMeeting = async (m, ct) => {
    const pre = [];
    try { if (ct && (await statusOf(m.id)) !== undefined) { const ended = await btn(ct.page, /Kết thúc phiên họp/); if (ended) { await ct.page.waitForTimeout(1200); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK|Kết thúc)$/); await ct.page.waitForTimeout(2500); pre.push('kết thúc phiên'); } } } catch (_) {}
    const r = await W.cleanupMeeting(adm, m.id, m.title);
    return `${pre.join(',') ? pre.join(',') + ' · ' : ''}phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên «${m.title}» sau dọn (đọc lại OData)`;
  };
  /** chu_tri vào phòng sau giờ bắt đầu. Trả {ct, joined, status, notes} */
  const enterRoom = async (m, c) => {
    const ct = await W.login(browser, 'chu_tri'); const notes = [];
    await confirmJoin(ct.page, m.id); await c.ev(ct.page, 'man-cho-sau-xac-nhan');
    const wait = m.realStart.getTime() - Date.now() + 45e3; if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's tới giờ bắt đầu'); await sleep(wait); }
    await ct.page.goto(sched(m.id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await ct.page.waitForTimeout(6000);
    let joined = await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(7000);
    for (let i = 0; i < 3 && !joined && /Lỗi máy chủ/.test(await ct.page.evaluate(() => document.body.innerText)); i++) { notes.push('Lỗi máy chủ (thử lại ' + (i + 1) + ')'); await btn(ct.page, /Thử lại/); await ct.page.waitForTimeout(8000); await ct.page.goto(sched(m.id), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await ct.page.waitForTimeout(6000); joined = await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(6000); }
    return { ct, joined, notes };
  };
  // Quan sát 13/10: «Diễn biến» · «Kết luận» là nút pill góc dưới trái của phòng (không còn tab trong panel Điều hành).
  const openKl = async (ct, c, shot) => {
    const opened = await btn(ct.page, /^s*Kết luậns*$/); await ct.page.waitForTimeout(3000);
    const toast = await W.toasts(ct.page); if (shot) await c.ev(ct.page, shot);
    return { icons: null, opened, toast };
  };
  const createKl = async (ct, text) => {
    const ta = ct.page.locator('#inputConclusionContent');
    if (!(await ta.isVisible().catch(() => false))) { await btn(ct.page, /^\s*Tạo kết luận\s*$/); await ct.page.waitForTimeout(1500); }
    const shown = await ta.isVisible().catch(() => false); if (!shown) return { shown: false };
    await ta.click(); await ct.page.keyboard.type(text, { delay: 12 });
    const box = ta.locator('xpath=ancestor::*[.//button][1]'); const btns = await box.locator('button').evaluateAll((bs) => bs.map((b) => (b.innerText || '').trim() || b.getAttribute('aria-label') || (b.querySelector('[aria-label]') || { getAttribute: () => '' }).getAttribute('aria-label') || '(icon)')).catch(() => []);
    const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /onclusion|KetLuan|MeetingConclusion/i.test(r.url())) net.push(`${r.request().method()} ${new URL(r.url()).pathname} ${r.status()}`); }; ct.page.on('response', h);
    await box.locator('button').last().click({ timeout: 5000 }).catch(async () => { await ct.page.keyboard.press('Enter'); });
    const toast = await W.toastPoll(ct.page, 14); ct.page.off('response', h);
    return { shown: true, btns, net, toast };
  };
  const klRows = (p, needle) => p.evaluate((n) => { const hit = [...document.querySelectorAll('div,li,span,p,td')].filter((e) => e.getClientRects().length && e.innerText && e.innerText.includes(n) && ![...e.children].some((c) => c.innerText && c.innerText.includes(n))); return hit.map((e) => e.innerText.replace(/s+/g, ' ').trim().slice(0, 120)).slice(0, 3); }, needle);

  // ───── HKG_KL_11 · chu_tri nhập → lưu → kết luận hiện ở danh sách, còn sau F5 (phiên còn Công bố) (P0) ─────
  if (want('HKG_KL_11')) await R.run('HKG_KL_11', 'chu_tri nhập nội dung → lưu → kết luận hiện ở danh sách và còn sau F5', 'P0', async (c) => {
    const m = await seed('HKG_KL_11'); let out; let ct;
    try {
      const e = await enterRoom(m, c); ct = e.ct;
      const st0 = await statusOf(m.id);
      await c.ev(ct.page, 'buoc2-phong');
      if (!e.joined) return { status: 'BLOCKED', cause: 'FEATURE', cause: /Lỗi máy chủ/.test(await ct.page.evaluate(() => document.body.innerText)) ? 'ENV' : 'FEATURE', actual: `Không vào được phòng: ${(await ct.page.evaluate(() => document.body.innerText)).includes('Lỗi máy chủ') ? 'trang hiện «Lỗi máy chủ — Không thể kết nối đến máy chủ» sau ' + e.notes.length + ' lần thử lại (môi trường, không phải L-02)' : 'không có nút «Tham gia phiên họp»'} (status API=${st0}).` };
      const kl = await openKl(ct, c, 'buoc2-tab-ket-luan');
      if (!kl.opened) return { status: 'BLOCKED', cause: 'TOOL', actual: 'Không bắt được icon Điều hành (aria-label «solution») ở thanh công cụ đáy. Icon thấy: ' + JSON.stringify(kl.icons) };
      const text = `QA-AUTOTEST KL_11 ${RUN} KL1`;
      const cr = await createKl(ct, text);
      await c.ev(ct.page, 'buoc3-sau-tao');
      if (!cr.shown) return { status: 'BLOCKED', cause: 'TOOL', actual: `Không thấy ô «Nhập kết luận...» sau khi bấm «Tạo kết luận» (toast khi mở tab: «${kl.toast}»).` };
      const rows = await klRows(ct.page, text);
      await ct.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await ct.page.waitForTimeout(8000);
      await btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(5000);
      await openKl(ct, c, null); const rows2 = await klRows(ct.page, text); await c.ev(ct.page, 'buoc5-sau-F5');
      const actual = `Phiên «Công bố»=${st0 === 1 || st0 === undefined ? 'xem trường status=' + st0 : 'status=' + st0}. Tab «Kết luận» mở (toast khi mở: «${kl.toast}»). Nút cạnh ô nhập: ${JSON.stringify(cr.btns)}. Sau lưu: toast «${cr.toast}»; request ghi: ${(cr.net || []).join(', ') || 'không bắt được'}; dòng ở danh sách = ${JSON.stringify(rows)}. Sau F5 còn = ${JSON.stringify(rows2)}. [Q-HKG-206: chép nguyên văn kết quả tạo khi phiên còn Công bố, không chấm vế này.]`;
      const ok = rows.length > 0 && rows2.length > 0 && !(cr.net || []).some((x) => / 5\d\d$/.test(x));
      out = { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại', actual };
    } finally { c.cleanup = await cleanMeeting(m, ct).catch((e) => 'CLEANUP_FAILED: ' + e.message); if (ct) await ct.ctx.close().catch(() => null); }
    return out;
  });

  // ───── HKG_KL_03 · thanh_vien trong phòng Đang diễn ra: thấy kết luận + ô tìm, không có Tạo/sửa/xóa (P0) ─────
  if (want('HKG_KL_03')) await R.run('HKG_KL_03', 'thanh_vien trong phòng Đang diễn ra thấy kết luận chu_tri và ô tìm; không có Tạo/sửa/xóa', 'P0', async (c) => {
    const m = await seed('HKG_KL_03'); let out; let ct; let tv;
    try {
      tv = await W.login(browser, 'thanh_vien'); await confirmJoin(tv.page, m.id); // bước 2: xác nhận trước giờ bắt đầu
      const e = await enterRoom(m, c); ct = e.ct;
      if (!e.joined) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không vào được phòng (không có nút «Tham gia phiên họp») — chặn bởi L-02 / ADO #7982.' };
      // bắt đầu phiên (L-02)
      const startBtn = ct.page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ });
      const hasStart = await startBtn.count();
      if (hasStart) { await startBtn.last().scrollIntoViewIfNeeded().catch(() => null); await startBtn.last().click({ timeout: 5000 }).catch(() => null); await ct.page.waitForTimeout(1200); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/); await ct.page.waitForTimeout(4500); }
      const st = await statusOf(m.id); const startToast = await W.toasts(ct.page); await c.ev(ct.page, 'buoc3-sau-bat-dau');
      if (!hasStart || !(st === 2 || /Đang diễn ra/i.test(await ct.page.evaluate(() => document.body.innerText)))) return { status: 'BLOCKED', cause: 'FEATURE', actual: `Phiên không sang «Đang diễn ra» sau «Bắt đầu phiên họp» (nút Bắt đầu thấy=${hasStart}, status API=${st}, toast «${startToast}») — theo TC: Blocked, gắn L-02 / ADO #7982, vẫn dọn.` };
      const kl = await openKl(ct, c, 'buoc4-tab-ket-luan'); const text = `QA-AUTOTEST KL_03 ${RUN} KL1`;
      const cr = await createKl(ct, text); await c.ev(ct.page, 'buoc4-sau-tao');
      if (!cr.shown) return { status: 'BLOCKED', cause: 'TOOL', actual: 'chu_tri không tạo được kết luận (không thấy ô nhập) nên không có gì cho thanh_vien xem — case gốc KL_11 bước 3.' };
      await tv.page.goto(sched(m.id, true), { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null); await tv.page.waitForTimeout(8000);
      const toolbar = await tagToolbar(tv.page); await c.ev(tv.page, 'buoc5-thanh_vien-phong');
      const klv = await openKl(tv, c, 'buoc5-thanh_vien-ket-luan');
      if (!klv.opened) return { status: 'BLOCKED', cause: 'FEATURE', actual: `thanh_vien không thấy icon Điều hành/Kết luận; icon đáy thấy: ${JSON.stringify(toolbar)} — Spec mismatch (R-75), chép danh sách icon.` };
      const see = await klRows(tv.page, text);
      const info = await tv.page.evaluate(() => { const vis = (e) => e.getClientRects().length > 0; const txt = document.body.innerText; return { icons: [...document.querySelectorAll('[aria-label=edit],[aria-label=delete]')].filter(vis).map((e) => e.getAttribute('aria-label')), hasCreate: /Tạo kết luận|Tạo văn bản kết luận/.test(txt), hasInput: !!document.querySelector('#inputConclusionContent') && vis(document.querySelector('#inputConclusionContent')), hasSearch: !!document.querySelector('input[placeholder*="Tìm kiếm kết luận"]') }; });
      const forbidden = [...info.icons.map((x) => 'icon ' + x), ...(info.hasCreate ? ['Tạo kết luận/Tạo văn bản kết luận'] : []), ...(info.hasInput ? ['ô Nhập kết luận...'] : [])];
      const hasSearch = info.hasSearch;
      const actual = `thanh_vien: thấy kết luận của chu_tri = ${JSON.stringify(see)}; ô «Tìm kiếm kết luận» = ${hasSearch}; nút/ô bị cấm đang hiện = ${forbidden.join(' | ') || 'không có'}. Toast khi mở tab: «${klv.toast}». `;
      const ok = see.length > 0 && hasSearch && !forbidden.length;
      out = { status: ok ? 'PASS' : 'FAIL', label: ok ? null : 'Potential Failure — chưa phân loại', actual };
    } finally { c.cleanup = await cleanMeeting(m, ct).catch((e) => 'CLEANUP_FAILED: ' + e.message); if (ct) await ct.ctx.close().catch(() => null); if (tv) await tv.ctx.close().catch(() => null); }
    return out;
  });

  for (const [id, title] of [['HKG_KL_93', '[security] thanh_vien phát lại request Tạo kết luận bằng token của mình → 4xx'], ['HKG_KL_95', '[security] thanh_vien phát lại request Xóa kết luận của chu_tri → 4xx']])
    R.results.push({ id, title, priority: 'P0', status: 'NOT-RUN', cause: 'GATE', actual: 'Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.', evidence: [] });
  R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
  R.write(); await browser.close(); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
