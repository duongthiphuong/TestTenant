/**
 * Wave 7 · Đăng nhập (HKG_DN_*) — P0+P1 không gắn [security]. Không tạo dữ liệu → không cần dọn (D-01).
 * Case [security] (DN_06/45/57/58/59) KHÔNG chạy: chưa gọi tên lane security trong lượt (run-tc Phase 5.5).
 *   node --use-system-ca projects/HKG/run-w7-dn.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('dn', ['thanh_vien', 'admin_A', 'chu_tri', 'quan_ly']);
const { rec, shot } = R;
const T = (page) => L.bodyText(page).then(san);
const onLogin = (u) => /\/Account\/Login|\/auth\/login/i.test(u);
const inApp = (u) => /hopkhonggiay\.ddns\.net\/admin/.test(u);

async function loginUI(page, alias) {
  const a = L.loadAlias(alias);
  await page.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await W.fillLogin(page, a.user, a.pass);
  await W.submit(page);
  await page.waitForURL(/\/admin/, { timeout: 45000 }).catch(() => null);
  await page.waitForLoadState('networkidle').catch(() => null);
  await page.waitForTimeout(2500);
}
async function toLogin(page) { await page.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 }); await page.waitForTimeout(800); }
const errTexts = (page) => page.evaluate(() => [...document.querySelectorAll('.text-danger,.field-validation-error,.alert,.invalid-feedback,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));

const ALIAS41 = process.env.ALIAS41 || 'thanh_vien';
const NOTE41 = ALIAS41 === 'thanh_vien' ? '' : ' [LỆCH BƯỚC TC: dùng ' + ALIAS41 + ' thay thanh_vien vì lưới Phiên họp của thanh_vien trả 0 bản ghi theo API — QA quyết định coi là bằng chứng bổ sung]';
async function main() {
  const browser = await L.chromium.launch({ headless: true });
  const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const run = async (id, fn) => {
    if (ONLY && !ONLY.includes(id)) return;
    const g = await W.guest(browser);
    try { await fn(g); } catch (e) { rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] }); }
    await g.ctx.close().catch(() => null);
  };

  await run('HKG_DN_01', async (g) => {
    const p = g.page;
    await p.goto(L.BASE + '/', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(1500);
    const t1 = await T(p), title = await p.title(), sider = await p.locator('.ant-layout-sider').count();
    const hasBtn = await p.getByText('Đăng nhập', { exact: true }).count();
    const ev1 = await shot(p, 'HKG_DN_01', 'landing');
    await p.getByText('Đăng nhập', { exact: true }).first().click(); await p.waitForLoadState('networkidle').catch(() => null); await p.waitForTimeout(1500);
    const url = p.url(), inputs = await p.locator('input[name="LoginInput.UserNameOrEmailAddress"], input[name="LoginInput.Password"]').count(), btn = await p.locator('button[type=submit]').count();
    const ev2 = await shot(p, 'HKG_DN_01', 'form-dang-nhap');
    const ok = /Họp thông minh - iMeeting/.test(title + t1) && hasBtn && !sider && onLogin(url) && inputs === 2 && btn >= 1;
    rec('HKG_DN_01', ok ? 'PASS' : 'FAIL', { summary: `tiêu đề «${title}»; nút Đăng nhập=${hasBtn}; menu trái=${sider}; sau bấm → ${new URL(url).pathname}; ô nhập=${inputs}, nút gửi=${btn}`, actual: t1.slice(0, 200), evidence: [ev1, ev2] });
  });

  await run('HKG_DN_03', async (g) => {
    const p = g.page;
    await p.goto(L.BASE + '/', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2500);
    const ev = await shot(p, 'HKG_DN_03', 'landing');
    const data200 = g.net.filter((n) => n.status === 200 && /\/api\/|\/odata\//.test(n.path));
    const s5 = g.net.filter((n) => n.status >= 500);
    const btn = await p.getByText('Đăng nhập', { exact: true }).count();
    const ok = !data200.length && !s5.length && btn > 0;
    rec('HKG_DN_03', ok ? 'PASS' : 'FAIL', { summary: `request api/odata 200=${data200.length}; 5xx=${s5.length} ${s5.map((x) => x.status + ' ' + x.path).join(', ')}; console lỗi=${g.cons.length}; nút Đăng nhập=${btn}`, actual: JSON.stringify({ net: g.net.slice(0, 15), cons: g.cons.slice(0, 5) }), evidence: [ev], label: !ok ? 'Potential Failure — chuyển analyze-failure, không tự log bug (H-02)' : undefined });
  });

  await run('HKG_DN_04', async (g) => {
    const p = g.page;
    await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2500);
    const url = p.url(), sider = await p.locator('.ant-layout-sider').count(), ev = await shot(p, 'HKG_DN_04', 'anon-admin');
    const data200 = g.net.filter((n) => n.status === 200 && /\/odata\/|\/api\/(?!abp)/.test(n.path));
    const ok = onLogin(url) && !sider && !data200.length;
    rec('HKG_DN_04', ok ? 'PASS' : 'FAIL', { summary: `→ ${new URL(url).pathname}; menu trái=${sider}; api/odata 200=${data200.length}`, actual: JSON.stringify(g.net.slice(0, 10)), evidence: [ev] });
  });

  await run('HKG_DN_07', async (g) => {
    const p = g.page; await toLogin(p);
    const info = await p.evaluate(() => ({
      inputs: [...document.querySelectorAll('input')].map((i) => ({ name: i.name, type: i.type, ph: i.placeholder, max: i.maxLength })),
      labels: [...document.querySelectorAll('label')].map((l) => l.innerText.trim()),
      links: [...document.querySelectorAll('a')].map((a) => a.innerText.trim()).filter(Boolean),
      btns: [...document.querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean),
    }));
    const ev = await shot(p, 'HKG_DN_07', 'form');
    const hasU = info.inputs.some((i) => /UserName/.test(i.name)), hasP = info.inputs.some((i) => i.type === 'password'), hasBtn = info.btns.includes('Đăng nhập'), hasForgot = info.links.some((l) => /Forgot password\?/.test(l));
    rec('HKG_DN_07', hasU && hasP && hasBtn ? 'PASS' : 'FAIL', { summary: `ô tên=${hasU}, ô mật khẩu=${hasP}, nút Đăng nhập=${hasBtn}, «Forgot password?»=${hasForgot}; nhãn tiếng Anh lẫn Việt (ghi «giao diện không Việt hóa», D-29)`, actual: JSON.stringify(info), evidence: [ev] });
  });

  const emptyCase = async (id, user, pass, expectUser, expectPass) => run(id, async (g) => {
    const p = g.page; await toLogin(p);
    if (user) await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
    if (pass) await p.fill('input[name="LoginInput.Password"]', pass);
    await W.submit(p); await p.waitForTimeout(2500);
    const errs = await errTexts(p), url = p.url(), ev = await shot(p, id, 'sau-gui'), t = await T(p);
    const needU = expectUser ? /User name or email address là bắt buộc|bắt buộc|required/i.test(errs.join(' ') + t) : true;
    const needP = expectPass ? /Password là bắt buộc|bắt buộc|required/i.test(errs.join(' ') + t) : true;
    const ok = onLogin(url) && needU && needP && (expectUser ? errs.some((e) => /User name/i.test(e)) : true) && (expectPass ? errs.some((e) => /Password/i.test(e)) : true);
    rec(id, ok ? 'PASS' : 'FAIL', { summary: `ở lại trang đăng nhập=${onLogin(url)}; thông báo: ${errs.join(' | ') || '(không)'}`, actual: errs.join(' | '), evidence: [ev] });
  });
  await emptyCase('HKG_DN_13', null, null, true, true);
  await emptyCase('HKG_DN_14', null, `QA-AUTOTEST-thamdo-${L.RUN_ID}`, true, false);
  await emptyCase('HKG_DN_25', `qa_autotest_khong_ton_tai_${L.RUN_ID}`, null, false, true);

  await run('HKG_DN_16', async (g) => {
    const p = g.page; await toLogin(p);
    const posts = [];
    p.on('response', (r) => { if (r.request().method() === 'POST' && /Account\/Login/i.test(r.url())) posts.push(r.status()); });
    const u = `qa_autotest_khong_ton_tai_${L.RUN_ID}`;
    await W.fillLogin(p, u, `QA-AUTOTEST-thamdo-${L.RUN_ID}`);
    await W.submit(p); await p.waitForTimeout(3500);
    const t = await T(p), url = p.url(), ev = await shot(p, 'HKG_DN_16', 'sau-gui');
    const uVal = await p.inputValue('input[name="LoginInput.UserNameOrEmailAddress"]').catch(() => null), pVal = await p.inputValue('input[name="LoginInput.Password"]').catch(() => null);
    const msg = (t.match(/Invalid username or password!?/i) || [''])[0];
    const sider = await p.locator('.ant-layout-sider').count();
    const ok = onLogin(url) && !!msg && !sider && posts.every((s) => s < 500) && !/at .*\.cs|Exception|stack trace/i.test(t);
    rec('HKG_DN_16', ok ? 'PASS' : 'FAIL', { summary: `lỗi «${msg}» (tiếng Anh — «giao diện không Việt hóa», D-29/D-31 R-8); ở lại trang=${onLogin(url)}; POST=${posts.join(',')}; ô tên còn giữ=${uVal === u}; ô mật khẩu còn giá trị=${!!pVal}`, actual: t.slice(0, 250), evidence: [ev] });
  });

  await run('HKG_DN_23', async (g) => {
    const p = g.page; await toLogin(p);
    const pw = `QA-AUTOTEST-thamdo-${L.RUN_ID}`;
    await p.fill('input[name="LoginInput.Password"]', pw);
    const type = await p.locator('input[name="LoginInput.Password"]').getAttribute('type');
    await p.locator('input[name="LoginInput.Password"]').click();
    await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C');
    await p.locator('input[name="LoginInput.UserNameOrEmailAddress"]').click(); await p.keyboard.press('Control+V');
    const uVal = await p.inputValue('input[name="LoginInput.UserNameOrEmailAddress"]');
    const ev = await shot(p, 'HKG_DN_23', 'sau-dan');
    const leaked = uVal.includes(pw);
    rec('HKG_DN_23', type === 'password' && !leaked ? 'PASS' : 'FAIL', { summary: `type ô mật khẩu=${type}; dán vào ô tên → ${leaked ? 'LỘ chuỗi rõ' : 'không nhận chuỗi rõ (giá trị: «' + uVal.length + ' ký tự»)'}`, actual: `type=${type}, độ dài ô tên sau dán=${uVal.length}`, evidence: [ev] });
  });

  // ── đăng nhập đúng theo vai trò + đăng xuất ──
  const MENU_EXPECT = {
    admin_A: { id: 'HKG_DN_31', must: ['Trang chủ', 'Quản lý phiên họp', 'Quản lý phiếu', 'Thư viện tài liệu', 'QL lịch đơn vị'], mustNot: [] },
    thanh_vien: { id: 'HKG_DN_32', must: ['Trang chủ', 'Phiên họp', 'Lịch họp cá nhân', 'Phiếu của tôi', 'Thư viện tài liệu', 'Tải ứng dụng'], mustNot: ['QL lịch đơn vị'] },
    chu_tri: { id: 'HKG_DN_33', must: ['Trang chủ', 'Phiên họp', 'Lịch họp cá nhân', 'Quản lý phiếu', 'Thư viện tài liệu', 'Tải ứng dụng'], mustNot: ['QL lịch đơn vị'] },
    quan_ly: { id: 'HKG_DN_34', must: ['Trang chủ', 'Phiên họp', 'Loại phiên họp', 'Phòng họp', 'Lịch họp cá nhân', 'Lịch họp đơn vị', 'Phiếu lấy ý kiến', 'Phiếu của tôi', 'Thư viện tài liệu', 'Tải ứng dụng'], mustNot: ['QL lịch đơn vị'] },
  };
  for (const [alias, ex] of Object.entries(MENU_EXPECT)) {
    await run(ex.id, async (g) => {
      const p = g.page;
      await loginUI(p, alias);
      const url1 = p.url(), menu = await W.sideMenu(p), card = await W.userCard(p), ev1 = await shot(p, ex.id, 'menu');
      const missing = ex.must.filter((m) => !menu.some((x) => x === m || x.startsWith(m)));
      const extra = ex.mustNot.filter((m) => menu.some((x) => x === m));
      const lo = W.logoutBtn(p), hasLo = await lo.count();
      let url2 = null, sider2 = null, ev2 = null;
      if (hasLo) { await lo.click(); await p.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null); await p.waitForLoadState('networkidle').catch(() => null); await p.waitForTimeout(1500); url2 = p.url(); sider2 = await p.locator('.ant-layout-sider').count(); ev2 = await shot(p, ex.id, 'sau-dang-xuat'); }
      const ok = inApp(url1) && !missing.length && !extra.length && hasLo && sider2 === 0 && !/\/admin/.test(url2 || '');
      rec(ex.id, ok ? 'PASS' : 'FAIL', { summary: `${alias}: vào ${new URL(url1).pathname}; thiếu mục: [${missing}]; thừa mục cấm: [${extra}]; nút Đăng xuất=${hasLo}; sau đăng xuất → ${url2 && new URL(url2).pathname}, menu trái=${sider2}`, actual: `menu: ${menu.join(' · ')} | thẻ người dùng: ${card}`, evidence: [ev1, ev2].filter(Boolean) });
    });
  }

  await run('HKG_DN_27', async (g) => {
    const p = g.page; const a = L.loadAlias('thanh_vien');
    const posts = [], urls = [];
    p.on('request', (r) => { urls.push(r.url()); if (r.method() === 'POST' && /Account\/Login/i.test(r.url())) posts.push({ url: r.url(), body: r.postData() || '' }); });
    await loginUI(p, 'thanh_vien');
    const inUrl = urls.some((u) => u.includes(encodeURIComponent(a.pass)) || u.includes(a.pass)) || p.url().includes(a.pass);
    const inBody = posts.some((x) => x.body.includes(encodeURIComponent(a.pass)) || x.body.includes(a.pass));
    const stor = await p.evaluate((pw) => { const dump = (s) => { let o = ''; for (let i = 0; i < s.length; i++) o += s.key(i) + '=' + s.getItem(s.key(i)) + ';'; return o; }; return dump(localStorage).includes(pw) || dump(sessionStorage).includes(pw); }, a.pass);
    const ev = await shot(p, 'HKG_DN_27', 'sau-dang-nhap');
    const ok = inApp(p.url()) && posts.length > 0 && posts.every((x) => true) && !inUrl && !stor;
    rec('HKG_DN_27', ok ? 'PASS' : 'FAIL', { summary: `vào app=${inApp(p.url())}; số POST form=${posts.length}; mật khẩu trong URL=${inUrl}; trong thân POST=${inBody}; trong Local/Session Storage=${stor}`, actual: `POST: ${posts.map((x) => new URL(x.url).pathname).join(',')}`, evidence: [ev] });
  });

  await run('HKG_DN_36', async (g) => {
    const p = g.page; await loginUI(p, 'thanh_vien');
    await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(3000);
    const url = p.url(), sider = await p.locator('.ant-layout-sider').count(), card = await W.userCard(p), ev = await shot(p, 'HKG_DN_36', 'sau-F5');
    rec('HKG_DN_36', inApp(url) && sider ? 'PASS' : 'FAIL', { summary: `sau F5 → ${new URL(url).pathname}; menu trái=${sider}; thẻ người dùng: ${card}`, actual: card, evidence: [ev] });
  });

  await run('HKG_DN_40', async (g) => {
    const p = g.page; await loginUI(p, 'thanh_vien');
    const hasLo = await W.logoutBtn(p).count();
    let dlg = 0, url = null, sider = null, ev = null;
    if (hasLo) { await W.logoutBtn(p).click(); await p.waitForTimeout(800); dlg = await p.locator('.ant-modal-confirm, [role=dialog], .ant-popconfirm, .ant-popover').filter({ hasText: /\S/ }).count(); await p.waitForLoadState('networkidle').catch(() => null); await p.waitForTimeout(2000); url = p.url(); sider = await p.locator('.ant-layout-sider').count(); ev = await shot(p, 'HKG_DN_40', 'sau-dang-xuat'); }
    const ok = hasLo && sider === 0 && (new URL(url).pathname === '/' || onLogin(url));
    rec('HKG_DN_40', ok ? 'PASS' : 'FAIL', { summary: `nút Đăng xuất=${hasLo}; hộp xác nhận=${dlg ? 'có' : 'KHÔNG có (khớp D-31 R-8: không cần xác nhận)'}; sau đăng xuất → ${url && new URL(url).pathname}; menu trái=${sider}`, actual: `dialog=${dlg}`, evidence: [ev].filter(Boolean) });
  });

  // 41/42/43 dùng chung kịch bản: có phiên trên lưới (đối chứng R-59) → đăng xuất → kiểm
  const meetingsGrid = async (p) => { await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.locator('.ant-table-tbody tr.ant-table-row').first().waitFor({ timeout: 25000 }).catch(() => null); await p.waitForTimeout(1000); return p.locator('.ant-table-tbody tr.ant-table-row').count(); };
  await run('HKG_DN_41', async (g) => {
    const p = g.page; await loginUI(p, ALIAS41);
    const rows = await meetingsGrid(p), ev0 = await shot(p, 'HKG_DN_41', 'luoi-truoc');
    if (rows < 1) { rec('HKG_DN_41', 'BLOCKED', { blockedCause: 'DATA', summary: 'đối chứng R-59: lưới Phiên họp của thanh_vien 0 dòng → vế «không lộ dữ liệu» không chấm được', evidence: [ev0], need: 'seed phiên có mời thanh_vien (seed-fixtures-imeeting.js)' }); return; }
    await W.logoutBtn(p).click(); await p.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null); await p.waitForTimeout(1500);
    const urlOut = p.url();
    await p.goBack().catch(() => null); await p.waitForTimeout(3000);
    const urlBack = p.url(), rowsBack = await p.locator('.ant-table-tbody tr.ant-table-row').count(), ev1 = await shot(p, 'HKG_DN_41', 'sau-Back');
    await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2500);
    const urlF5 = p.url(), rowsF5 = await p.locator('.ant-table-tbody tr.ant-table-row').count(), ev2 = await shot(p, 'HKG_DN_41', 'sau-F5');
    const ok = rowsBack === 0 && rowsF5 === 0 && (onLogin(urlF5) || new URL(urlF5).pathname === '/');
    rec('HKG_DN_41', ok ? 'PASS' : 'FAIL', { summary: NOTE41 + `lưới trước=${rows} dòng; đăng xuất → ${new URL(urlOut).pathname}; Back → ${new URL(urlBack).pathname}, ${rowsBack} dòng; F5 → ${new URL(urlF5).pathname}, ${rowsF5} dòng`, actual: `rowsBack=${rowsBack} rowsF5=${rowsF5}`, evidence: [ev0, ev1, ev2] });
  });
  await run('HKG_DN_42', async (g) => {
    const p = g.page; await loginUI(p, ALIAS41);
    const rows = await meetingsGrid(p), ev0 = await shot(p, 'HKG_DN_42', 'luoi-truoc');
    if (rows < 1) { rec('HKG_DN_42', 'BLOCKED', { blockedCause: 'DATA', summary: 'đối chứng R-59: lưới 0 dòng', evidence: [ev0], need: 'seed phiên mời thanh_vien' }); return; }
    await W.logoutBtn(p).click(); await p.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null); await p.waitForTimeout(1500);
    g.net.length = 0;
    await p.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3000);
    const url = p.url(), rows2 = await p.locator('.ant-table-tbody tr.ant-table-row').count(), ev = await shot(p, 'HKG_DN_42', 'sau-dang-xuat-goi-lai');
    const data200 = g.net.filter((n) => n.status === 200 && /\/odata\/Meetings/.test(n.path));
    rec('HKG_DN_42', onLogin(url) && !rows2 && !data200.length ? 'PASS' : 'FAIL', { summary: NOTE41 + `lưới trước=${rows}; sau đăng xuất gõ /admin/meetings → ${new URL(url).pathname}; dòng=${rows2}; odata Meetings 200=${data200.length}`, actual: JSON.stringify(g.net.slice(0, 8)), evidence: [ev0, ev] });
  });
  await run('HKG_DN_43', async (g) => {
    const A = g.page; await loginUI(A, ALIAS41);
    const B = await g.ctx.newPage(); const netB = [];
    B.on('response', (r) => { if (/\/odata\/|\/api\//.test(r.url())) netB.push({ s: r.status(), p: new URL(r.url()).pathname }); });
    const rows = await meetingsGrid(B), evB0 = await shot(B, 'HKG_DN_43', 'tab-B-truoc');
    if (rows < 1) { rec('HKG_DN_43', 'BLOCKED', { blockedCause: 'DATA', summary: 'đối chứng R-59: lưới tab B 0 dòng', evidence: [evB0], need: 'seed phiên mời thanh_vien' }); return; }
    await W.logoutBtn(A).click(); await A.waitForURL((u) => !/\/admin|\/auth\/logout/.test(u.pathname), { timeout: 20000 }).catch(() => null); await A.waitForTimeout(1500);
    netB.length = 0;
    await B.reload({ waitUntil: 'networkidle' }).catch(() => null); await B.waitForTimeout(3500);
    const url = B.url(), rowsB = await B.locator('.ant-table-tbody tr.ant-table-row').count(), evB = await shot(B, 'HKG_DN_43', 'tab-B-sau-F5');
    const data200 = netB.filter((n) => n.s === 200 && /\/odata\/Meetings/.test(n.p));
    rec('HKG_DN_43', (onLogin(url) || new URL(url).pathname === '/') && !rowsB && !data200.length ? 'PASS' : 'FAIL', { summary: NOTE41 + `tab B trước=${rows} dòng; sau khi tab A đăng xuất, F5 tab B → ${new URL(url).pathname}; dòng=${rowsB}; odata 200=${data200.length}`, actual: JSON.stringify(netB.slice(0, 8)), evidence: [evB0, evB] });
  });

  await run('HKG_DN_47', async (g) => {
    const p = g.page; await toLogin(p);
    const link = p.getByText('Forgot password?').first();
    const has = await link.count(); let info = null, url = null, ev = null;
    if (has) {
      await link.click(); await p.waitForLoadState('networkidle').catch(() => null); await p.waitForTimeout(1500); url = p.url();
      info = await p.evaluate(() => ({ h: [...document.querySelectorAll('h1,h2,h3,h4,h5')].map((e) => e.innerText.trim()), body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 400), inputs: [...document.querySelectorAll('input')].filter((i) => i.type !== 'hidden').map((i) => ({ n: i.name, t: i.type, ph: i.placeholder, max: i.maxLength })), btns: [...document.querySelectorAll('button')].map((b) => b.innerText.trim()), links: [...document.querySelectorAll('a')].map((a) => a.innerText.trim()).filter(Boolean) }));
      ev = await shot(p, 'HKG_DN_47', 'quen-mat-khau');
    }
    const ok = has && /ForgotPassword/i.test(url || '') && info.inputs.some((i) => i.t === 'email' || /Email/i.test(i.n)) && info.btns.some((b) => /Gửi/.test(b)) && info.links.some((l) => /Đăng nhập/.test(l));
    rec('HKG_DN_47', ok ? 'PASS' : 'FAIL', { summary: `liên kết=${has}; URL ${url && new URL(url).pathname}; control: ${JSON.stringify(info && { inputs: info.inputs, btns: info.btns, links: info.links })}`, actual: info && info.body, evidence: [ev].filter(Boolean) });
  });

  for (const [id, why] of [['HKG_DN_06', 'open redirect'], ['HKG_DN_45', 'phát lại token sau đăng xuất'], ['HKG_DN_57', 'SQLi ô tên'], ['HKG_DN_58', 'SQLi ô mật khẩu'], ['HKG_DN_59', 'XSS ô tên']]) {
    rec(id, 'NOT_RUN', { summary: `[security] ${why}: lane security chưa được gọi tên trong lượt này (run-tc Phase 5.5) — không chạy`, need: 'QA gọi tên lane security trong lượt yêu cầu' });
  }
  await browser.close();
}
main().catch((e) => { console.error('LỖI CHẠY:', e); R.save(); process.exit(1); });
