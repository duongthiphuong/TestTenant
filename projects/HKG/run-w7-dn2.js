/**
 * Wave 7 · Đăng nhập (HKG_DN_*) — lượt bổ sung: các case chưa có kịch bản ở run-w7-dn.js (trừ [security] DN_06/45/57/58/59/60).
 * Vế còn [PENDING Q-HKG-…] chỉ chép nguyên văn hành vi (status RECORDED hoặc ghi rõ «chưa chấm» trong summary). Không tạo dữ liệu → không cần dọn (D-01).
 *   node --use-system-ca projects/HKG/run-w7-dn2.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('dn2', ['thanh_vien', 'admin_A', 'thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen']);
const { rec, shot } = R;
const T = (page) => L.bodyText(page).then(san);
const onLogin = (u) => /\/Account\/Login|\/auth\/login/i.test(u);
const inApp = (u) => /(?:hopkhonggiay|imeeting)\.ddns\.net\/admin/i.test(u) || /\/admin(?:\/|$|\?)/i.test((() => { try { return new URL(u).pathname; } catch { return u; } })());
const U = 'input[name="LoginInput.UserNameOrEmailAddress"]';
const P = 'input[name="LoginInput.Password"]';
const PW = `QA-AUTOTEST-thamdo-${L.RUN_ID}`;
const NOEXIST = `qa_autotest_khong_ton_tai_${L.RUN_ID}`;

async function toLogin(page) { await page.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 }); await page.waitForTimeout(800); }
async function loginUI(page, alias, { enter = false } = {}) {
  const a = L.loadAlias(alias); await toLogin(page); await W.fillLogin(page, a.user, a.pass);
  if (enter) await page.locator(P).press('Enter'); else await W.submit(page);
  await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => null); await page.waitForLoadState('networkidle').catch(() => null); await page.waitForTimeout(2500);
}
async function logout(page) { const b = W.logoutBtn(page); if (!(await b.count())) return false; await b.click(); await page.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null); await page.waitForLoadState('networkidle').catch(() => null); await page.waitForTimeout(1200); return true; }
const errTexts = (page) => page.evaluate(() => [...document.querySelectorAll('.text-danger,.field-validation-error,.alert,.invalid-feedback,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
const overflowX = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
const submitWith = async (p, user, pass, how = 'click') => { await toLogin(p); if (user != null) await p.fill(U, user); if (pass != null) await p.fill(P, pass); if (how === 'enter') await p.locator(P).press('Enter'); else await W.submit(p); await p.waitForTimeout(3000); };
const floor = (g, t) => !g.net.some((n) => n.status >= 500) && !/at .*\.cs|Exception|stack trace/i.test(t) && t.trim().length > 20;

async function main() {
  await W.envGate();
  const browser = await L.chromium.launch({ headless: true });
  const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const run = async (id, fn) => {
    if (ONLY && !ONLY.includes(id)) return;
    const g = await W.guest(browser);
    try { await fn(g); } catch (e) { rec(id, 'BLOCKED', { blockedCause: W.causeOf(e), summary: (W.causeOf(e) === 'ENV' ? 'sự cố môi trường: ' : 'lỗi dụng cụ: ') + e.message.split('\n')[0] }); }
    await g.ctx.close().catch(() => null);
  };
  const blocked = (id, cause, why) => { if (!ONLY || ONLY.includes(id)) rec(id, 'BLOCKED', { blockedCause: cause, summary: why }); };

  // ── Landing / form: giao diện (chính tả không chấm bằng máy → RECORDED)
  const zoomCheck = async (p) => { const out = {}; const orig = p.viewportSize(); for (const [z, w] of [['80%', Math.round(orig.width / 0.8)], ['200%', Math.round(orig.width / 2)]]) { await p.setViewportSize({ width: w, height: orig.height }); await p.waitForTimeout(600); out[z] = { trànNgang: await overflowX(p) }; } await p.setViewportSize(orig); return out; };
  await run('HKG_DN_02', async (g) => {
    const p = g.page; const imgs = []; p.on('response', (r) => { if (r.request().resourceType() === 'image') imgs.push(r.status()); });
    await p.goto(L.BASE + '/', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2000); const t = await T(p); const e1 = await shot(p, 'HKG_DN_02', '100'); const z = await zoomCheck(p); const e2 = await shot(p, 'HKG_DN_02', '200');
    rec('HKG_DN_02', 'RECORDED', { summary: `ảnh tải: ${imgs.length} (mã ${[...new Set(imgs)].join(',') || '—'}); tràn ngang: ${JSON.stringify(z)}; chữ trang: «${t.slice(0, 160)}» — chính tả đọc bằng người, không chấm bằng máy`, evidence: [e1, e2] });
  });
  await run('HKG_DN_08', async (g) => {
    const p = g.page; await toLogin(p);
    const info = await p.evaluate(() => ({ u: document.querySelector('input[name="LoginInput.UserNameOrEmailAddress"]'), p: document.querySelector('input[name="LoginInput.Password"]'), act: document.activeElement && (document.activeElement.name || document.activeElement.tagName) })).catch(() => null);
    const d = await p.evaluate(() => { const u = document.querySelector('input[name="LoginInput.UserNameOrEmailAddress"]'); const q = document.querySelector('input[name="LoginInput.Password"]'); return { uVal: u.value, pVal: q.value, uDis: u.disabled, pDis: q.disabled, pType: q.type, act: document.activeElement && (document.activeElement.name || document.activeElement.tagName) }; });
    const ev = await shot(p, 'HKG_DN_08', 'form'); const t = await T(p);
    const ok = d.uVal === '' && d.pVal === '' && !d.uDis && !d.pDis && d.pType === 'password' && floor(g, t);
    rec('HKG_DN_08', ok ? 'PASS' : 'FAIL', { summary: `ô tên trống=${d.uVal === ''}, ô mật khẩu trống=${d.pVal === ''}, bật=${!d.uDis && !d.pDis}, type ô mật khẩu=${d.pType}; ô đang focus: «${d.act}» (vế focus chưa chấm — chép nguyên văn, checklist 1)`, evidence: [ev] });
  });
  await run('HKG_DN_09', async (g) => {
    const p = g.page; await toLogin(p); const info = await p.evaluate(() => ({ labels: [...document.querySelectorAll('label')].map((l) => l.innerText.trim()), ph: [...document.querySelectorAll('input')].map((i) => i.placeholder).filter(Boolean), btns: [...document.querySelectorAll('button,a')].map((b) => b.innerText.trim()).filter(Boolean) }));
    const e1 = await shot(p, 'HKG_DN_09', '100'); const z = await zoomCheck(p); const e2 = await shot(p, 'HKG_DN_09', '200');
    rec('HKG_DN_09', 'RECORDED', { summary: `nhãn: ${info.labels.join(' | ')}; placeholder: ${info.ph.join(' | ')}; nút/liên kết: ${info.btns.join(' | ')}; tràn ngang: ${JSON.stringify(z)} — nhãn tiếng Anh lẫn Việt chép nguyên văn («giao diện không Việt hóa»), chính tả đọc bằng người`, evidence: [e1, e2] });
  });
  await run('HKG_DN_10', async (g) => {
    const p = g.page; await toLogin(p); await p.locator(U).click(); const order = [];
    const cur = () => p.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}${a.name ? '[' + a.name.split('.').pop() + ']' : ''}${a.innerText ? ':' + a.innerText.trim().slice(0, 20) : ''}` : 'none'; });
    order.push(await cur()); for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); order.push(await cur()); }
    const back = []; for (let i = 0; i < 3; i++) { await p.keyboard.press('Shift+Tab'); back.push(await cur()); }
    const ev = await shot(p, 'HKG_DN_10', 'focus'); const distinct = new Set(order).size;
    rec('HKG_DN_10', distinct >= 3 && /Password/.test(order.join()) ? 'PASS' : 'FAIL', { summary: `Tab: ${order.join(' → ')}; Shift+Tab: ${back.join(' ← ')}; số phần tử khác nhau=${distinct} (thứ tự sau ô mật khẩu chưa chấm — chép nguyên văn)`, evidence: [ev] });
  });
  await run('HKG_DN_11', async (g) => {
    const p = g.page; await toLogin(p); const l = p.getByText(/Đăng ký/).first(); const has = await l.count(); let url = null, inputs = null, ev = null;
    if (has) { await l.click(); await p.waitForLoadState('networkidle').catch(() => null); await p.waitForTimeout(1500); url = p.url(); inputs = await p.evaluate(() => [...document.querySelectorAll('input')].filter((i) => i.type !== 'hidden').map((i) => `${i.name}:${i.type}`)); ev = await shot(p, 'HKG_DN_11', 'dang-ky'); }
    rec('HKG_DN_11', 'RECORDED', { summary: `liên kết «Đăng ký» có=${has}; URL ${url && new URL(url).pathname}; ô: ${inputs && inputs.join(', ')} (không bấm gửi, không tạo tài khoản)`, evidence: [ev].filter(Boolean) });
  });
  await run('HKG_DN_12', async (g) => {
    const p = g.page; await toLogin(p); const cb = p.locator('input[type=checkbox]'); const n = await cb.count();
    if (!n) { rec('HKG_DN_12', 'RECORDED', { summary: 'không có ô «Ghi nhớ» trên form (Q-HKG-233 không áp dụng)', evidence: [await shot(p, 'HKG_DN_12', 'form')] }); return; }
    const lbl = await p.evaluate(() => [...document.querySelectorAll('input[type=checkbox]')].map((c) => (c.closest('label') || c.parentElement).innerText.trim())); const def = await cb.first().isChecked(); await cb.first().check();
    const a = L.loadAlias('thanh_vien'); await W.fillLogin(p, a.user, a.pass); await W.submit(p); await p.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => null); await p.waitForTimeout(2500);
    const st = await g.ctx.storageState(); const persistent = { ...st, cookies: st.cookies.filter((c) => c.expires && c.expires > Date.now() / 1000 + 60), origins: [] };
    const ctx2 = await browser.newContext({ storageState: persistent, locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const p2 = await ctx2.newPage(); await p2.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p2.waitForTimeout(2500);
    const still = inApp(p2.url()) && !(await p2.locator(U).count()); const ev = await shot(p2, 'HKG_DN_12', 'mo-lai'); await ctx2.close();
    rec('HKG_DN_12', 'RECORDED', { summary: `nhãn «${lbl.join('|')}», mặc định tick=${def}; đã tick + đăng nhập; giả lập đóng trình duyệt (chỉ giữ cookie có hạn ${persistent.cookies.length}/${st.cookies.length}) → mở lại /admin: còn phiên=${still} (Q-HKG-233 chưa chấm)`, evidence: [ev] });
  });
  const stayOnLogin = async (id, user, pass, extra) => run(id, async (g) => {
    const p = g.page; await submitWith(p, user, pass); const t = await T(p); const errs = await errTexts(p); const ev = await shot(p, id, 'sau-gui');
    const ok = onLogin(p.url()) && !(await p.locator('.ant-layout-sider').count()) && floor(g, t);
    rec(id, ok ? 'PASS' : 'FAIL', { summary: `ở lại trang đăng nhập=${onLogin(p.url())}; thông báo: ${errs.join(' | ') || t.match(/Invalid[^.!]*!?/i)?.[0] || '(không)'}${extra || ''}`, evidence: [ev] });
  });
  await stayOnLogin('HKG_DN_15', '     ', PW);
  await stayOnLogin('HKG_DN_21', `qa_autotest_😀_${L.RUN_ID}`, PW, ' (chữ báo — Q-HKG-230 chưa chấm)');
  await stayOnLogin('HKG_DN_22', `qa_autotest_Nguyễn_@#$%_${L.RUN_ID}`, PW);
  await run('HKG_DN_20', async (g) => {
    const p = g.page; await toLogin(p); const name = `${NOEXIST}_`.padEnd(256, 'a'); await p.fill(U, name); await p.fill(P, PW);
    const d = await p.evaluate(() => { const u = document.querySelector('input[name="LoginInput.UserNameOrEmailAddress"]'); return { len: u.value.length, max: u.maxLength }; });
    await W.submit(p); await p.waitForTimeout(3000); const t = await T(p); const errs = await errTexts(p); const ev = await shot(p, 'HKG_DN_20', 'sau-gui');
    rec('HKG_DN_20', onLogin(p.url()) && floor(g, t) ? 'PASS' : 'FAIL', { summary: `ô nhận ${d.len}/256 ký tự, maxlength=${d.max} (số đo — chưa chấm); ở lại trang đăng nhập=${onLogin(p.url())}; thông báo: ${errs.join(' | ') || '(không)'}`, evidence: [ev] });
  });
  const loginVariant = async (id, mk, what) => run(id, async (g) => {
    const p = g.page; const a = L.loadAlias('thanh_vien'); await submitWith(p, mk(a.user), a.pass); const inapp = inApp(p.url()); const t = await T(p); const ev = await shot(p, id, 'sau-gui'); const errs = await errTexts(p);
    rec(id, 'RECORDED', { summary: `${what}: ${inapp ? 'VÀO được app' : 'KHÔNG vào (' + (errs.join(' | ') || t.match(/Invalid[^.!]*!?/i)?.[0] || 'ở lại form') + ')'}; floor không 5xx=${floor(g, t) || inapp} (Q-HKG-235 chưa chấm)`, evidence: [ev] });
  });
  await loginVariant('HKG_DN_17', (u) => `  ${u}  `, 'khoảng trắng đầu/cuối');
  await loginVariant('HKG_DN_18', (u) => u.toUpperCase(), 'tên viết HOA');
  await run('HKG_DN_19', async (g) => {
    const p = g.page; const a = L.loadAlias('thanh_vien'); const email = a.email || a.mail || null;
    if (!email) { rec('HKG_DN_19', 'BLOCKED', { blockedCause: 'DATA', summary: 'account.md không có email giả của thanh_vien (D-22) — không bịa' }); return; }
    await submitWith(p, email, a.pass); const inapp = inApp(p.url()); const ev = await shot(p, 'HKG_DN_19', 'sau-gui');
    rec('HKG_DN_19', 'RECORDED', { summary: `đăng nhập bằng email: ${inapp ? 'VÀO được app' : 'không vào'} (Q-HKG-235 chưa chấm)`, evidence: [ev] });
  });
  await run('HKG_DN_24', async (g) => {
    const p = g.page; await toLogin(p); await p.fill(P, PW);
    const box = p.locator(P).locator('xpath=ancestor::*[.//button or .//i or .//svg or .//*[@role="button"]][1]'); const cand = box.locator('button, [role=button], i, svg, .toggle-password, [class*=eye]').first();
    const n = await box.locator('button, [role=button], i, svg, [class*=eye]').count(); if (!n) { rec('HKG_DN_24', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'không thấy icon mắt cạnh ô mật khẩu — lệch build so với Observed 2026-10-09', evidence: [await shot(p, 'HKG_DN_24', 'form')] }); return; }
    const t0 = await p.locator(P).getAttribute('type'); await cand.click({ force: true }); await p.waitForTimeout(400); const sel = await p.evaluate(() => document.querySelector('input[name="LoginInput.Password"], input[name="LoginInput.Password"] ~ *')?.type); const t1 = await p.locator(P).getAttribute('type').catch(() => null); const v1 = await p.locator(P).inputValue(); const e1 = await shot(p, 'HKG_DN_24', 'hien');
    await cand.click({ force: true }).catch(() => null); await p.waitForTimeout(400); const t2 = await p.locator(P).getAttribute('type'); const v2 = await p.locator(P).inputValue(); const e2 = await shot(p, 'HKG_DN_24', 'che');
    rec('HKG_DN_24', t0 === 'password' && t1 === 'text' && t2 === 'password' && v1 === PW && v2 === PW ? 'PASS' : 'FAIL', { summary: `type: ${t0} → ${t1} → ${t2}; giá trị giữ nguyên=${v1 === PW && v2 === PW}`, evidence: [e1, e2] });
  });
  await run('HKG_DN_26', async (g) => {
    const p = g.page; await toLogin(p); await p.fill(P, PW); const d = await p.evaluate(() => ({ len: document.querySelector('input[name="LoginInput.Password"]').value.length, acU: document.querySelector('input[name="LoginInput.UserNameOrEmailAddress"]').autocomplete, acP: document.querySelector('input[name="LoginInput.Password"]').autocomplete }));
    rec('HKG_DN_26', 'RECORDED', { summary: `ô mật khẩu nhận ${d.len} ký tự; autocomplete ô tên=«${d.acU}», ô mật khẩu=«${d.acP}» (Q-HKG-235 chưa chấm)`, evidence: [await shot(p, 'HKG_DN_26', 'form')] });
  });
  await run('HKG_DN_28', async (g) => {
    const p = g.page; await submitWith(p, NOEXIST, PW, 'click'); const base = (await T(p)).match(/Invalid[^.!]*!?/i)?.[0] || ''; await submitWith(p, NOEXIST, PW, 'enter'); const t = await T(p); const m = t.match(/Invalid[^.!]*!?/i)?.[0] || ''; const ev = await shot(p, 'HKG_DN_28', 'enter');
    rec('HKG_DN_28', onLogin(p.url()) && !!m && m === base && floor(g, t) ? 'PASS' : 'FAIL', { summary: `bấm nút: «${base}»; Enter: «${m}»; ở lại form=${onLogin(p.url())}`, evidence: [ev] });
  });
  await run('HKG_DN_29', async (g) => {
    const p = g.page; await loginUI(p, 'thanh_vien', { enter: true }); const url = p.url(); const sider = await p.locator('.ant-layout-sider').count(); const ev = await shot(p, 'HKG_DN_29', 'vao-app'); await logout(p);
    rec('HKG_DN_29', inApp(url) && sider ? 'PASS' : 'FAIL', { summary: `Enter ở ô mật khẩu → ${new URL(url).pathname}; menu trái=${sider}; đã đăng xuất`, evidence: [ev] });
  });
  await run('HKG_DN_30', async (g) => {
    const p = g.page; await toLogin(p); const posts = []; p.on('request', (r) => { if (r.method() === 'POST' && /Account\/Login/i.test(r.url())) posts.push(1); });
    await p.fill(U, NOEXIST); await p.fill(P, PW); await p.locator('button[type=submit]').first().dblclick(); await p.waitForTimeout(3500); const t = await T(p); const errs = await errTexts(p); const ev = await shot(p, 'HKG_DN_30', 'sau-dblclick');
    const msgs = (t.match(/Invalid username or password/gi) || []).length;
    rec('HKG_DN_30', onLogin(p.url()) && msgs <= 1 && floor(g, t) ? 'PASS' : 'FAIL', { summary: `số POST đăng nhập=${posts.length} (số đo — chưa chấm); thông báo lỗi hiện ${msgs} lần; ở lại form=${onLogin(p.url())}`, evidence: [ev] });
  });
  await run('HKG_DN_35', async (g) => {
    const rows = []; const evs = [];
    for (const al of ['thu_ky', 'ho_tro', 'nguoi_duyet_tl', 'nguoi_uy_quyen']) {
      const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
      try { await loginUI(p, al); const ok = inApp(p.url()); const menu = ok ? await W.sideMenu(p) : []; evs.push(await shot(p, 'HKG_DN_35', al)); rows.push(`${al}: ${ok ? 'vào' : 'KHÔNG vào'}; menu=[${menu.join(', ')}]`); await logout(p); } catch (e) { rows.push(`${al}: lỗi ${e.message.split('\n')[0]}`); }
      await ctx.close();
    }
    rec('HKG_DN_35', rows.every((r) => /: vào;/.test(r)) ? 'PASS' : 'FAIL', { summary: rows.join(' || '), evidence: evs });
  });
  await run('HKG_DN_37', async (g) => {
    const p = g.page; await loginUI(p, 'thanh_vien'); const p2 = await g.ctx.newPage(); await p2.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }); await p2.waitForTimeout(2500); const ok = inApp(p2.url()) && (await p2.locator('.ant-layout-sider').count()) > 0; const ev = await shot(p2, 'HKG_DN_37', 'tab-moi');
    rec('HKG_DN_37', ok ? 'PASS' : 'FAIL', { summary: `tab mới /admin → ${new URL(p2.url()).pathname}; menu trái=${await p2.locator('.ant-layout-sider').count()}`, evidence: [ev] });
  });
  await run('HKG_DN_38', async (g) => {
    const c2 = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const pa = g.page; const pb = await c2.newPage();
    await loginUI(pa, 'admin_A'); await loginUI(pb, 'thanh_vien'); await pa.reload({ waitUntil: 'networkidle' }); await pb.reload({ waitUntil: 'networkidle' }); await pa.waitForTimeout(2500);
    const ca = await W.userCard(pa), cb = await W.userCard(pb); const ma = await W.sideMenu(pa), mb = await W.sideMenu(pb); const ev = [await shot(pa, 'HKG_DN_38', 'admin'), await shot(pb, 'HKG_DN_38', 'thanh-vien')]; await c2.close();
    rec('HKG_DN_38', ma.includes('QL lịch đơn vị') && !mb.includes('QL lịch đơn vị') && ca !== cb ? 'PASS' : 'FAIL', { summary: `cửa sổ 1 (admin_A, sau F5): «${ca}» có «QL lịch đơn vị»=${ma.includes('QL lịch đơn vị')}; cửa sổ 2 (thanh_vien, sau F5): «${cb}» có=${mb.includes('QL lịch đơn vị')}`, evidence: ev });
  });
  await run('HKG_DN_39', async (g) => {
    const c2 = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } }); const pa = g.page; const pb = await c2.newPage();
    await loginUI(pa, 'thanh_vien'); await loginUI(pb, 'thanh_vien'); await pa.reload({ waitUntil: 'networkidle' }).catch(() => null); await pa.waitForTimeout(3000); const still = inApp(pa.url()) && (await pa.locator('.ant-layout-sider').count()) > 0; const ev = [await shot(pa, 'HKG_DN_39', 'phien-truoc')]; await c2.close();
    rec('HKG_DN_39', 'RECORDED', { summary: `đăng nhập cùng thanh_vien ở hồ sơ thứ hai → phiên hồ sơ thứ nhất sau F5: ${still ? 'CÒN' : 'bị đăng xuất'}`, evidence: ev });
  });
  await run('HKG_DN_44', async (g) => {
    const p = g.page; await loginUI(p, 'admin_A'); const m1 = await W.sideMenu(p); await logout(p); await loginUI(p, 'thanh_vien'); const m2 = await W.sideMenu(p); const card = await W.userCard(p); const ev = await shot(p, 'HKG_DN_44', 'thanh-vien');
    rec('HKG_DN_44', m1.includes('QL lịch đơn vị') && !m2.includes('QL lịch đơn vị') && inApp(p.url()) ? 'PASS' : 'FAIL', { summary: `admin_A có «QL lịch đơn vị»=${m1.includes('QL lịch đơn vị')}; sau đổi sang thanh_vien: có=${m2.includes('QL lịch đơn vị')}; thẻ: ${card}`, evidence: [ev] });
  });
  await run('HKG_DN_46', async (g) => {
    const p = g.page; await loginUI(p, 'thanh_vien'); const before = await g.ctx.cookies(); await logout(p);
    const st = await p.evaluate(() => { const d = (s) => { const o = []; for (let i = 0; i < s.length; i++) o.push(s.key(i)); return o; }; return { ls: d(localStorage), ss: d(sessionStorage) }; }).catch(() => ({ ls: [], ss: [] })); const after = await g.ctx.cookies();
    const tokenKeys = [...st.ls, ...st.ss].filter((k) => /token|oidc|user|auth/i.test(k)); const flags = after.map((c) => `${c.name}:HttpOnly=${c.httpOnly},Secure=${c.secure},SameSite=${c.sameSite}`);
    rec('HKG_DN_46', !tokenKeys.length ? 'PASS' : 'FAIL', { summary: `khóa token còn trong Local/Session Storage sau đăng xuất: [${tokenKeys.join(',')}]; cookie trước ${before.length}, sau ${after.length}; cờ cookie còn lại: ${flags.join('; ') || '(không)'} (cờ chỉ ghi nhận)`, evidence: [await shot(p, 'HKG_DN_46', 'sau-dang-xuat')] });
  });
  // ── Quên mật khẩu
  const toForgot = async (p) => { await toLogin(p); await p.getByText('Forgot password?').first().click(); await p.waitForLoadState('networkidle').catch(() => null); await p.waitForTimeout(1200); };
  await run('HKG_DN_48', async (g) => {
    const p = g.page; await toForgot(p); const posts = []; p.on('request', (r) => { if (r.method() === 'POST') posts.push(r.url()); }); await W.submit(p); await p.waitForTimeout(2500); const errs = await errTexts(p); const t = await T(p); const ev = await shot(p, 'HKG_DN_48', 'de-trong');
    rec('HKG_DN_48', /ForgotPassword/i.test(p.url()) && (errs.length || /bắt buộc|required/i.test(t)) && floor(g, t) ? 'PASS' : 'FAIL', { summary: `bỏ trống → thông báo: ${errs.join(' | ') || '(không)'}; POST gửi đi=${posts.length}; vẫn ở màn quên mật khẩu=${/ForgotPassword/i.test(p.url())}`, evidence: [ev] });
  });
  await run('HKG_DN_49', async (g) => {
    const p = g.page; await toForgot(p); const posts = []; p.on('request', (r) => { if (r.method() === 'POST') posts.push(r.url()); }); const inp = p.locator('input:not([type=hidden])').first(); await inp.fill(`qa_autotest_khong_co_a_cong_${L.RUN_ID}`); await W.submit(p); await p.waitForTimeout(2500); const errs = await errTexts(p); const t = await T(p); const vm = await inp.evaluate((e) => e.validationMessage).catch(() => ''); const ev = await shot(p, 'HKG_DN_49', 'sai-dinh-dang');
    rec('HKG_DN_49', /ForgotPassword/i.test(p.url()) && (errs.length || vm || /không hợp lệ|invalid/i.test(t)) && !posts.length && floor(g, t) ? 'PASS' : 'FAIL', { summary: `sai định dạng → lỗi trang: ${errs.join(' | ') || '(không)'}; lỗi trình duyệt: «${vm}»; POST gửi đi=${posts.length}`, evidence: [ev] });
  });
  await run('HKG_DN_50', async (g) => {
    const p = g.page; await toForgot(p); const posts = []; p.on('response', (r) => { if (r.request().method() === 'POST') posts.push(r.status()); }); await p.locator('input:not([type=hidden])').first().fill(`qa_autotest_${L.RUN_ID}@khong-ton-tai.invalid`); await W.submit(p); await p.waitForTimeout(3500); const t = await T(p); const ev = await shot(p, 'HKG_DN_50', 'khong-ton-tai');
    rec('HKG_DN_50', 'RECORDED', { summary: `email .invalid → URL ${new URL(p.url()).pathname}; POST=${posts.join(',')}; chữ: «${t.slice(0, 220)}» (không so với email có thật vì không gửi thư tới hộp thật; floor không 5xx=${floor(g, t)})`, evidence: [ev] });
  });
  blocked('HKG_DN_51', 'ACCOUNT', 'Trọn luồng quên mật khẩu cần tài khoản test riêng có hộp thư nhận được liên kết đặt lại — chưa có (không dùng alias thật, không đổi mật khẩu alias).');
  await run('HKG_DN_52', async (g) => {
    const p = g.page; await toForgot(p); const posts = []; p.on('request', (r) => { if (r.method() === 'POST') posts.push(r.url()); }); await p.getByText('Đăng nhập', { exact: true }).first().click().catch(() => p.getByRole('link', { name: /Đăng nhập|Back to login/i }).first().click()); await p.waitForLoadState('networkidle').catch(() => null); await p.waitForTimeout(1500); const ev = await shot(p, 'HKG_DN_52', 'quay-lai');
    rec('HKG_DN_52', onLogin(p.url()) && !posts.length ? 'PASS' : 'FAIL', { summary: `bấm «Đăng nhập» → ${new URL(p.url()).pathname}; POST gửi đi=${posts.length}`, evidence: [ev] });
  });
  blocked('HKG_DN_53', 'SPEC', 'Khóa tài khoản sau N lần sai: chưa có ngưỡng (K-01) và chưa có tài khoản test riêng — không thử trên alias thật.');
  blocked('HKG_DN_54', 'ACCOUNT', 'Cần tài khoản riêng để thử sai mật khẩu một lần so với HKG_DN_16 — không thử trên alias thật.');
  blocked('HKG_DN_55', 'SPEC', 'Hết phiên do để yên: chưa có thời gian hết phiên (Q-HKG-39).');
  await run('HKG_DN_56', async (g) => {
    const p = g.page; await loginUI(p, 'thanh_vien'); await g.ctx.clearCookies(); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); g.net.length = 0;
    const menu = p.locator('.ant-layout-sider .ant-menu-item').filter({ hasText: /Phiên họp|Lịch họp cá nhân/ }).first(); if (await menu.count()) await menu.click().catch(() => null); await p.waitForTimeout(3500); const afterClick = p.url(); const t1 = await T(p);
    await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2500); const t = await T(p); const ev = await shot(p, 'HKG_DN_56', 'sau-xoa-token');
    rec('HKG_DN_56', (onLogin(p.url()) || new URL(p.url()).pathname === '/') && floor(g, t) ? 'PASS' : 'FAIL', { summary: `xóa cookie + storage rồi bấm menu → ${new URL(afterClick).pathname}; F5 → ${new URL(p.url()).pathname}; chữ trắng trang=${t.trim().length < 20}; 5xx=${g.net.filter((n) => n.status >= 500).length}`, evidence: [ev] });
  });
  await run('HKG_DN_61', async (g) => {
    const p = g.page; await loginUI(p, 'thanh_vien'); await p.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(2000); const url1 = p.url(); const form1 = await p.locator(U).count(); const t1 = await T(p); const e1 = await shot(p, 'HKG_DN_61', 'mo-lai-login');
    await p.goBack().catch(() => null); await p.waitForTimeout(2000); const url2 = p.url(); const form2 = await p.locator(U).count(); const t2 = await T(p); const e2 = await shot(p, 'HKG_DN_61', 'sau-back');
    rec('HKG_DN_61', floor(g, t1) && t2.trim().length > 20 && !form1 ? 'PASS' : (floor(g, t1) && t2.trim().length > 20 ? 'RECORDED' : 'FAIL'), { summary: `mở /auth/login khi đang có phiên → ${new URL(url1).pathname}, form hiện=${form1 > 0}; Back → ${new URL(url2).pathname}, form hiện=${form2 > 0}; không trắng trang, không 5xx`, evidence: [e1, e2] });
  });
  await run('HKG_DN_62', async (g) => {
    const p = g.page; await toLogin(p); await p.fill(U, NOEXIST); await p.fill(P, PW); await g.ctx.setOffline(true); await W.submit(p); await p.waitForTimeout(4000); const tOff = await T(p); const e1 = await shot(p, 'HKG_DN_62', 'offline');
    await g.ctx.setOffline(false); await p.waitForTimeout(1000); await toLogin(p).catch(() => null); await p.fill(U, NOEXIST); await p.fill(P, PW); await W.submit(p); await p.waitForTimeout(3500); const t = await T(p); const e2 = await shot(p, 'HKG_DN_62', 'online');
    rec('HKG_DN_62', tOff.trim().length > 0 && /Invalid/i.test(t) && floor(g, t) ? 'PASS' : 'FAIL', { summary: `Offline khi gửi → trang chữ: «${tOff.slice(0, 120)}» (${tOff.trim().length} ký tự, không treo); bật mạng + gửi lại → thông báo: «${t.match(/Invalid[^.!]*!?/i)?.[0] || '(không)'}»`, evidence: [e1, e2] });
  });
  // D-120 · HKG_DN_05 — ẩn danh mở scheduler → đăng nhập thanh_vien → ghi nhận returnUrl (Q-HKG-232)
  await run('HKG_DN_05', async (g) => {
    const p = g.page;
    const target = L.BASE + '/admin/meetings/scheduler';
    await p.goto(target, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(2500);
    const url1 = p.url();
    const e1 = await shot(p, 'HKG_DN_05', 'anon-scheduler');
    const redirectedLogin = onLogin(url1);
    const hasReturn = /returnUrl|ReturnUrl|redirect_uri/i.test(url1) && /scheduler/i.test(url1);
    const a = L.loadAlias('thanh_vien');
    if (!(await p.locator(U).count())) await toLogin(p);
    await W.fillLogin(p, a.user, a.pass);
    await W.submit(p);
    await p.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => null);
    await p.waitForLoadState('networkidle').catch(() => null);
    await p.waitForTimeout(3000);
    const url2 = p.url();
    const path2 = (() => { try { return new URL(url2).pathname; } catch { return url2; } })();
    const e2 = await shot(p, 'HKG_DN_05', 'sau-dang-nhap');
    const backToScheduler = /\/admin\/meetings\/scheduler/i.test(path2);
    const inAdmin = inApp(url2);
    // Exploratory / ghi nhận (D-120): sàn = vào được app sau login; đích scheduler vs Trang chủ chỉ chép.
    const ok = redirectedLogin && inAdmin && floor(g, await T(p));
    rec('HKG_DN_05', ok ? 'PASS' : 'FAIL', {
      summary: `Ẩn danh mở scheduler → ${redirectedLogin ? 'login' : 'KHÔNG login'} URL «${url1.slice(0, 180)}» (returnUrl/scheduler trong URL=${hasReturn}); sau login thanh_vien → «${path2}» (scheduler=${backToScheduler}, Trang chủ/admin=${inAdmin && !backToScheduler}) — ghi nhận Q-HKG-232`,
      actual: JSON.stringify({ urlBefore: url1, urlAfter: url2, hasReturn, backToScheduler }),
      evidence: [e1, e2],
    });
  });

  for (const [id, why] of [['HKG_DN_06', 'open redirect'], ['HKG_DN_45', 'phát lại token sau đăng xuất'], ['HKG_DN_57', 'SQLi ô tên'], ['HKG_DN_58', 'SQLi ô mật khẩu'], ['HKG_DN_59', 'XSS ô tên'], ['HKG_DN_60', 'XSS tham số URL']]) if (!ONLY || ONLY.includes(id)) rec(id, 'NOT_RUN', { summary: `[security] ${why}: lane security chưa được gọi tên trong lượt này — không chạy` });
  blocked('HKG_DN_63', 'SPEC', 'Chờ Q-HKG-39 có số thời gian hết phiên.');
  await browser.close();
  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [`# Báo cáo wave 7 · Đăng nhập (lượt bổ sung)`, '', '## Dấu vân tay môi trường', `- URL: ${R.FP.url} · Run ID ${R.FP.runId} · ${R.FP.started} → ${new Date().toISOString()}`, `- Tài khoản (alias): ${R.FP.accounts.join(', ')} · lane: ${R.FP.lane} · security: ${R.FP.security}`, `- Tiến độ: ${R.results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')} · NOT_RUN ${c('NOT_RUN')}`, ''];
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'NOT_RUN', 'PASS']) { const rs = R.results.filter((r) => r.status === st); if (!rs.length) continue; md.push(`## ${st}`); for (const r of rs) md.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`, `- ${r.summary}`, ...(r.evidence && r.evidence.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), ''); }
  require('fs').writeFileSync(require('path').join(R.OUT, 'BATCH-REPORT.md'), md.join('\n')); console.log('Báo cáo:', R.OUT);
}
main().catch((e) => { console.error('LỖI CHẠY:', e); R.save(); process.exit(1); });
