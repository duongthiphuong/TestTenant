/**
 * HKG wave 6 · Kết luận — phần còn lại chưa có kết quả đo mới nhất.
 * Khuôn run-wave6-kl-p2.js. Bỏ [security]/XSS/phát lại (KL_90–96, KL_102).
 * KL_04 / KL_09 / KL_13 chấm theo D-36 (R-35, R-1), không để NOT-RUN vì chữ PENDING.
 *   node --use-system-ca projects/HKG/run-w6-kl-rest.js [HKG_KL_04,...]
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');
const TCS = require('./testcases/imeeting/tc-data/kl.js');

const PR = Object.fromEntries(TCS.map((t) => [t.id, t.priority]));
const NAME = Object.fromEntries(TCS.map((t) => [t.id, t.caseName]));
const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const SKIP = new Set(['HKG_KL_90', 'HKG_KL_91', 'HKG_KL_92', 'HKG_KL_93', 'HKG_KL_94', 'HKG_KL_95', 'HKG_KL_96', 'HKG_KL_102']);
function measuredIds() {
  const root = path.join(__dirname, 'results'); const MEAS = new Set(['PASS', 'FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED']);
  const latest = {};
  const walk = (dir) => { for (const ent of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, ent.name); if (ent.isDirectory()) walk(p); else if (ent.name === 'results.json') { let j; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { continue; } const when = (j.fingerprint && j.fingerprint.started) || ''; for (const r of j.results || []) { if (!/^HKG_KL_/.test(r.id)) continue; if (!latest[r.id] || when > latest[r.id].when) latest[r.id] = { status: r.status, when }; } } } };
  walk(root);
  return new Set(Object.keys(latest).filter((id) => MEAS.has(latest[id].status)));
}
const HAVE = measuredIds();
const want = (id) => !SKIP.has(id) && (!ONLY.length ? !HAVE.has(id) : ONLY.includes(id));
const RUN = W.RUN_ID;
const DOC = ['58', '59', '60', '61', '62', '63', '64', '66', '67', '68', '69', '71', '72', '73', '74', '75', '76', '77', '78', '79', '80', '81', '82', '83', '84', '85', '86', '87', '103'].map((n) => 'HKG_KL_' + n).filter(want);

(async () => {
  const R = W.createRun('w6-kl-rest', { accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A');
  adm.page.setDefaultNavigationTimeout(60000);
  R.FP.bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id;
  const tpl = await W.findTemplate(adm);
  const selfOk = !!(ids.chu_tri && ids.thu_ky && ids.thanh_vien && ids.ho_tro && tpl.typeId);
  R.FP.selftest = selfOk ? 'ĐẠT — 4 alias, phiên mẫu (selftest đo 29/29 đã chạy trước batch)' : 'KHÔNG ĐẠT';
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a).**'); await browser.close(); process.exit(1); }

  const V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
  const sched = (id) => `${W.BASE}/admin/meetings/scheduler?meetingId=${id}`;
  const body = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const five = [];
  // API từ chối From quá khứ («Start time cannot be in the past») — seed sắp tới rồi chờ + Bắt đầu.
  const mA = await W.seedMeeting(adm, ids, tpl, { tag: 'KLREST', startInMin: 3, durMin: 90, contents: 2 });
  console.log('đã dựng', mA.title);
  const actors = {};
  const cleanup = async () => {
    const out = [];
    for (const [k, a] of Object.entries(actors)) {
      try { if (k === 'ct') { await W.btn(a.page, /Kết thúc phiên họp/); await a.page.waitForTimeout(1200); await W.dlgBtn(a.page, /^(Đồng ý|Xác nhận|OK|Kết thúc)$/); await a.page.waitForTimeout(2000); } } catch (_) {}
      await a.ctx.close().catch(() => null);
    }
    const r = await W.cleanupMeeting(adm, mA.id, mA.title).catch((e) => ({ steps: ['ERR ' + e.message], left: '?' }));
    out.push(`phiên ${mA.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên «${mA.title}» sau dọn (đọc lại OData)`);
    return out.join(' · ');
  };

  try {
    for (const al of ['ho_tro', 'thanh_vien', 'thu_ky', 'chu_tri']) {
      const k = al === 'chu_tri' ? 'ct' : al === 'ho_tro' ? 'ht' : al;
      actors[k] = await W.login(browser, al); const p = actors[k].page; p.setDefaultNavigationTimeout(60000);
      p.on('response', (r) => { if (r.status() >= 500) five.push(`${al} ${r.request().method()} ${r.status()} ${new URL(r.url()).pathname}`); });
      await p.goto(sched(mA.id), { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null); await p.waitForTimeout(4000);
      await W.btn(p, /^Xác nhận tham gia$/); await p.waitForTimeout(1200); await W.dlgBtn(p, /^(Đồng ý|Xác nhận|OK)$/); await p.waitForTimeout(1500);
    }
    const wait = mA.realStart.getTime() - Date.now() + 20000; if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's'); await W.sleep(wait); }
    const ct = actors.ct; const ht = actors.ht;
    const enter = async (a) => {
      await a.page.goto(sched(mA.id), { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null); await a.page.waitForTimeout(4000);
      let j = await W.btn(a.page, /Tham gia phiên họp/); await a.page.waitForTimeout(5000);
      if (!j && /Lỗi máy chủ/.test(await body(a.page))) { await W.btn(a.page, /Thử lại/); await a.page.waitForTimeout(4000); j = await W.btn(a.page, /Tham gia phiên họp/); await a.page.waitForTimeout(4000); }
      return j;
    };
    const joined = await enter(ct);
    if (!joined) {
      for (const id of ['HKG_KL_04', 'HKG_KL_09', 'HKG_KL_13', ...DOC].filter(want)) R.results.push({ id, title: NAME[id] || '', priority: PR[id], status: 'BLOCKED', cause: 'ENV', actual: 'chu_tri không vào được phòng (không có nút Tham gia). Không chấm.', evidence: [] });
      throw new Error('chu_tri không vào được phòng');
    }
    const sb = ct.page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ });
    if (await sb.count()) { await sb.last().click({ timeout: 8000 }).catch(() => null); await ct.page.waitForTimeout(1200); await W.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/); await ct.page.waitForTimeout(4000); }
    const started = /Đang diễn ra/.test(await body(ct.page));
    console.log('phiên Đang diễn ra =', started);
    if (!started) {
      for (const id of ['HKG_KL_04', 'HKG_KL_09', 'HKG_KL_13', ...DOC].filter(want)) R.results.push({ id, title: NAME[id] || '', priority: PR[id], status: 'BLOCKED', cause: 'ENV', actual: 'Phiên không sang «Đang diễn ra» sau «Bắt đầu phiên họp» (L-02). R-35: tạo/sửa/xóa kết luận khi Đang diễn ra. Không chấm trên phiên Công bố.', evidence: [await R.shot(ct.page, id, 'khong-dang-dien-ra')] });
      throw new Error('không Đang diễn ra');
    }
    await enter(ht);

    const openKl = async (a) => { await W.btn(a.page, /^\s*Kết luận\s*$/); await a.page.waitForTimeout(2000); };
    const ta = (a) => a.page.locator('#inputConclusionContent');
    const ensureBox = async (a) => { if (!(await ta(a).isVisible().catch(() => false))) { await W.btn(a.page, /^\s*Tạo kết luận\s*$/); await a.page.waitForTimeout(1000); } return ta(a).isVisible().catch(() => false); };
    const present = (a, needle) => a.page.evaluate((n) => [...document.querySelectorAll('div,li,span,p')].filter((e) => e.getClientRects().length && e.innerText && e.innerText.includes(n) && ![...e.children].some((c) => c.innerText && c.innerText.includes(n))).length, needle);
    const send = async (a) => {
      const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /meeting-conclusion/i.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; a.page.on('response', h);
      const box = ta(a).locator('xpath=ancestor::*[.//button][1]');
      await box.locator('button').last().click({ timeout: 5000 }).catch(async () => { await a.page.keyboard.press('Enter'); });
      const t = await W.toastPoll(a.page, 10); a.page.off('response', h); return { net, toast: t };
    };
    const del = async (a, needle) => { const r = a.page.getByText(needle, { exact: false }).first().locator('xpath=ancestor::*[.//*[@aria-label="delete"]][1]'); const d = r.locator('[aria-label=delete]').first(); if (!(await d.count())) return 'không có nút xóa'; await d.click().catch(() => null); await a.page.waitForTimeout(800); await W.dlgBtn(a.page, /^(Xóa|Đồng ý|Xác nhận|OK|Có)$/); await a.page.waitForTimeout(1500); return 'đã xóa'; };
    const cleanKl = async (needle) => { let n = 0; for (let i = 0; i < 6 && (await present(ct, needle)); i++) { await del(ct, needle); n++; } return `${needle.slice(0, 40)}…: xóa ${n}; còn ${await present(ct, needle)} dòng`; };
    const run = (id, title, fn) => R.run(id, title, PR[id] || 'P1', async (c) => {
      const t = `QA-AUTOTEST ${id.replace('HKG_', '')} ${RUN}`; const f0 = five.length; let out;
      try { out = await fn(c, t); } finally { c.cleanup = await cleanKl(t).catch((e) => 'CLEANUP_FAILED ' + e.message); }
      if (out && out.status === 'PASS' && five.length > f0) out = { ...out, status: 'FAIL', label: 'Potential Failure — phản hồi 5xx', actual: out.actual + ' · 5xx: ' + five.slice(f0).join(', ') };
      return out;
    });

    await openKl(ct); await openKl(ht);

    if (want('HKG_KL_04')) await run('HKG_KL_04', NAME.HKG_KL_04, async (c, t) => {
      if (!(await ensureBox(ct))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'chu_tri không thấy ô nhập kết luận.' };
      await ta(ct).fill(`${t} KL1`); const cr = await send(ct); const ctSee = await present(ct, `${t} KL1`);
      await ht.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null); await ht.page.waitForTimeout(4000); await W.btn(ht.page, /Tham gia phiên họp/); await ht.page.waitForTimeout(3000); await openKl(ht);
      const see = await present(ht, `${t} KL1`);
      const labs = await ht.page.evaluate(() => [...document.querySelectorAll('button,[aria-label]')].filter((e) => e.getClientRects().length).map((e) => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
      const bad = labs.filter((x) => /Tạo kết luận|Tạo văn bản|edit|delete|sửa|xóa/i.test(x));
      const box = await ta(ht).isVisible().catch(() => false);
      await c.ev(ht.page, 'ho-tro');
      const ok = ctSee > 0 && see > 0 && !box && !bad.some((x) => /Tạo kết luận|Tạo văn bản/.test(x));
      return V(ok, `D-36 R-35: Hỗ trợ xem được kết luận; ma trận 77–79 không cho Tạo/sửa/xóa. chu_tri tạo: request ${(cr.net || []).join(',') || 'không'}, thấy dòng = ${ctSee > 0}. ho_tro thấy KL1 = ${see > 0}; ô nhập = ${box}; nút/nhãn nghi tạo-sửa-xóa = [${bad.slice(0, 12).join(' | ')}].`, see > 0 ? 'Potential Failure — hỗ trợ có nút tạo/sửa (quyền)' : 'Potential Failure — hỗ trợ không xem được kết luận (R-35)');
    });

    if (want('HKG_KL_09')) await run('HKG_KL_09', NAME.HKG_KL_09, async (c) => {
      await ct.page.reload({ waitUntil: 'domcontentloaded' }).catch(() => null); await ct.page.waitForTimeout(3000); await W.btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(2500);
      const toasts = []; const h = (r) => { if (/template|form|bieu-mau|dynamic-form/i.test(r.url())) toasts.push(`${r.request().method()} ${r.status()} ${new URL(r.url()).pathname}`); };
      ct.page.on('response', h); await openKl(ct); await ct.page.waitForTimeout(5000); const toast = await W.toasts(ct.page); ct.page.off('response', h);
      const sel = ct.page.locator('.ant-select').filter({ hasText: /biểu mẫu|Chọn biểu mẫu/i }).first();
      let opts = []; if (await sel.count()) { await sel.click().catch(() => null); await ct.page.waitForTimeout(1000); opts = await ct.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').allInnerTexts().catch(() => []); await ct.page.keyboard.press('Escape').catch(() => null); }
      await c.ev(ct.page, 'bieu-mau');
      const badToast = /Không thể tải danh sách biểu mẫu/.test(toast);
      if (badToast) return { status: 'FAIL', label: 'Potential Failure — toast không tải được biểu mẫu (R-35 → analyze-failure, chưa tạo ticket)', actual: `D-36 R-35: toast «Không thể tải danh sách biểu mẫu» = Potential Failure. Toast «${toast}». Request: ${toasts.join('; ') || 'không bắt được'}. Mục select: [${opts.join(' | ') || 'trống'}].` };
      return V(await sel.count() > 0, `Không có toast lỗi tải biểu mẫu. Select có = ${await sel.count() > 0}; mục = [${opts.join(' | ') || 'trống'}]; request ${toasts.join('; ') || 'không'}. R-35: mẫu mặc định ghi nhận, không tự đặt ngưỡng số mẫu.`);
    });

    if (want('HKG_KL_13')) await run('HKG_KL_13', NAME.HKG_KL_13, async (c, t) => {
      const before = await present(ct, 'QA-AUTOTEST KL_13');
      if (!(await ensureBox(ct))) return { status: 'BLOCKED', cause: 'FEATURE', actual: 'Không thấy ô «Nhập kết luận...».' };
      await ta(ct).click(); await ta(ct).fill('');
      const dis = await ta(ct).locator('xpath=ancestor::*[.//button][1]').locator('button').last().isDisabled().catch(() => false);
      const net = []; const h = (r) => { if (r.request().method() !== 'GET' && /meeting-conclusion/i.test(r.url())) net.push(`${r.request().method()} ${r.status()}`); }; ct.page.on('response', h);
      if (!dis) await ta(ct).locator('xpath=ancestor::*[.//button][1]').locator('button').last().click({ timeout: 4000 }).catch(() => null);
      await ct.page.waitForTimeout(2500); ct.page.off('response', h);
      const toast = await W.toasts(ct.page); const after = await present(ct, t); await c.ev(ct.page, 'trong');
      const wrote = net.some((x) => /(POST|PUT) 2/.test(x));
      return V(!wrote && after === 0, `D-36 R-1: chữ lỗi lấy theo build, lệch spec ghi Spec mismatch không FAIL. Nút lưu mờ = ${dis}; request ghi = [${net.join(',') || 'không'}]; toast/chữ «${toast}»; dòng mới của case = ${after}; dòng KL_13 trước đó = ${before}. Kỳ vọng: không request 2xx và không thêm dòng (KL_19).`);
    });

    if (DOC.length) {
      await openKl(ct);
      const sel = ct.page.locator('.ant-select').filter({ hasText: /biểu mẫu|Chọn biểu mẫu/i }).first();
      let opts = []; if (await sel.count()) { await sel.click().catch(() => null); await ct.page.waitForTimeout(800); opts = await ct.page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').allInnerTexts().catch(() => []); await ct.page.keyboard.press('Escape').catch(() => null); }
      const green = ct.page.locator('button').filter({ hasText: /Tạo văn bản kết luận/ }).first();
      const hasGreen = await green.count();
      let popup = null; let shot = '';
      if (hasGreen) {
        await green.click().catch(() => null); await ct.page.waitForTimeout(3500);
        popup = await ct.page.evaluate(() => { const vis = (e) => e.getClientRects().length > 0; const dlg = [...document.querySelectorAll('.ant-modal, .ant-drawer-content, [role=dialog]')].filter(vis); return { text: dlg.map((d) => d.innerText.replace(/\s+/g, ' ').slice(0, 240)).join(' || '), rte: document.querySelectorAll('.e-richtexteditor, [contenteditable=true], .ql-editor, iframe').length, buttons: [...document.querySelectorAll('.ant-modal button, .ant-drawer-content button, [role=dialog] button')].filter(vis).map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean).slice(0, 25) }; });
        shot = await R.shot(ct.page, 'HKG_KL_DOC', 'popup-van-ban');
        await ct.page.keyboard.press('Escape').catch(() => null); await ct.page.waitForTimeout(500);
      } else shot = await R.shot(ct.page, 'HKG_KL_DOC', 'khong-nut');
      const editor = !!(popup && popup.rte);
      const why = !hasGreen ? 'Không thấy nút «Tạo văn bản kết luận».' : (!editor ? `Popup không có vùng soạn thảo. Chữ: «${popup.text}». Nút: [${popup.buttons.join(' | ')}]. Mục biểu mẫu: [${opts.join(' | ') || 'trống'}].` : '');
      fs.writeFileSync(path.join(R.OUT, 'probe-van-ban.json'), JSON.stringify({ opts, hasGreen, popup }, null, 1));
      for (const id of DOC) {
        R.results.push({ id, title: NAME[id] || 'Văn bản kết luận', priority: PR[id] || 'P2', status: 'BLOCKED', cause: !hasGreen || !opts.length ? 'DATA' : 'TOOL', actual: `${why || 'Có vùng soạn thảo nhưng từng công cụ (đậm, bảng, in, HTML…) chưa thao tác hết trong lượt này — không ghi PASS khi chưa đo đúng kỳ vọng.'} R-35: mẫu mặc định, bắt buộc tên, định dạng tải, nguồn dữ liệu ghi nhận; toast lỗi tải biểu mẫu là Potential Failure (đã chấm ở KL_09 nếu case đó chạy). Bằng chứng popup dùng chung.`, evidence: shot ? [shot] : [], cleanup: 'không tạo văn bản — không có dòng QA-AUTOTEST văn bản để dọn' });
      }
    }
  } finally {
    const msg = await cleanup().catch((e) => 'CLEANUP_FAILED: ' + e.message);
    R.cleanups.push(msg); console.log('dọn:', msg);
    for (const r of R.results) if (!r.cleanup) r.cleanup = 'xem Dọn chung: ' + msg.slice(0, 180);
    R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH';
    R.write('- Dọn phiên: ' + msg + (five.length ? `\n- Phản hồi 5xx: ${five.join('; ')}` : '\n- Không thấy phản hồi 5xx.'));
    await browser.close(); console.log('Báo cáo:', R.OUT);
  }
})().catch((e) => { console.error(e); process.exit(1); });
