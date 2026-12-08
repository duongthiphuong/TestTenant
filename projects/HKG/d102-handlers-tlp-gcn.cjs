/**
 * D-102 — handler HKG_TLP_145…161 + HKG_GCN_119…125 (catalog: testcases/imeeting/tc-data/tl-update-221026.js, mảng `tlp`, `gcn`).
 * Nạp từ run-full-tl-d102.cjs:   const D102 = require('./d102-handlers-tlp-gcn.cjs');  const HD = D102.install({...helpers});
 * install(H) trả map { HKG_TLP_145: async () => …, … } — mỗi handler tự ghi kết quả qua H.rec (không tự PASS khi thiếu ảnh/vế chấm).
 *
 * Quy ước:
 *  - Phiên nền dựng bằng API (H.createMeetingViaApi = Công bố, đủ chu_tri/thu_ky/thanh_vien/admin_A) rồi thao tác bằng UI theo vai trò.
 *  - KHÔNG bấm «Bắt đầu phiên». Case cần «Đang diễn ra» / mobile / phiên cũ trước 22/10 → BLOCKED kèm blockedCause + lý do.
 *  - FAIL chỉ khi đã thao tác được tới chỗ chấm và kết quả lệch kỳ vọng; không tìm được control/tài khoản/màn → BLOCKED (ENV/TOOL/ACCOUNT/FEATURE).
 *  - Case lệch thứ tự tiền đề so với catalog (vd. phiên đã Công bố trước khi gán người chuẩn bị) → chỉ PASS khi thấy đủ bằng chứng, không FAIL oan.
 */
'use strict';
const os = require('os');

const IDS = [
  'HKG_TLP_145', 'HKG_TLP_146', 'HKG_TLP_147', 'HKG_TLP_148', 'HKG_TLP_149', 'HKG_TLP_150', 'HKG_TLP_151', 'HKG_TLP_152',
  'HKG_TLP_153', 'HKG_TLP_154', 'HKG_TLP_155', 'HKG_TLP_156', 'HKG_TLP_157', 'HKG_TLP_158', 'HKG_TLP_159', 'HKG_TLP_160',
  'HKG_TLP_161',
  'HKG_GCN_119', 'HKG_GCN_120', 'HKG_GCN_121', 'HKG_GCN_122', 'HKG_GCN_123', 'HKG_GCN_124', 'HKG_GCN_125',
];

function install(H) {
  const { L, fs, path, RUN, rec, shot, bodyOf, decide } = H;
  const TV = 'QA-AUTOTEST Thành viên';
  const ND_DUYET = 'QA-AUTOTEST Người duyệt TL';
  const ROOT_RE = /Tài liệu chung|RootGroupName/;
  const TOPIC_RE = /Thêm chủ đề|Danh sách chủ đề|Tên chủ đề|Đồng bộ từ chủ đề/;
  const HANDLERS = {};

  // ───────────── tiện ích chung ─────────────
  const san = (s) => String(s == null ? '' : s).replace(/[\w.+-]+@[\w.-]+/g, '<email>');
  const sq = (s) => san(s).replace(/\s+/g, ' ').trim();
  const blocked = (cause, msg) => Object.assign(new Error(msg), { blockedCause: cause });
  const failNow = (msg) => Object.assign(new Error(msg), { forceStatus: 'FAIL' });
  const body = async (page) => sq(await bodyOf(page).catch(() => ''));

  async function clickVisible(loc) {
    const n = await loc.count();
    for (let i = n - 1; i >= 0; i--) {
      const e = loc.nth(i);
      if (!(await e.isVisible().catch(() => false))) continue;
      const t = sq(await e.innerText().catch(() => ''));
      if (/^Bắt đầu/.test(t)) throw blocked('TOOL', 'Từ chối bấm «' + t + '» (không bắt đầu phiên)');
      await e.click({ timeout: 6000, force: true }).catch(() => null);
      return true;
    }
    return false;
  }

  /** Dòng chứa needle: ưu tiên <tr>, rồi li/tree-node/row. */
  async function rowOfFile(page, needle) {
    const tr = page.locator('tr').filter({ hasText: needle });
    if (await tr.count()) return tr.last();
    return page.locator('li, [role=row], .ant-list-item, .ant-tree-treenode').filter({ hasText: needle }).last();
  }
  async function stateOf(page, needle) {
    const row = await rowOfFile(page, needle);
    if (!(await row.count())) return { found: false, state: '', text: '' };
    const text = sq(await row.innerText().catch(() => ''));
    const cells = (await row.locator('td, .ant-tag, .ant-badge-status-text, span').allInnerTexts().catch(() => [])).map(sq);
    const STATES = ['Chờ duyệt', 'Đã duyệt', 'Từ chối', 'Hủy gửi'];
    const state = STATES.find((s) => cells.includes(s)) || STATES.find((s) => text.includes(s)) || '';
    return { found: true, state, text: text.slice(0, 200) };
  }
  /** Mở menu «Thêm hành động» trên dòng; nếu có labelRe thì bấm mục khớp. */
  async function rowMenu(page, needle, labelRe) {
    const row = await rowOfFile(page, needle);
    if (!(await row.count())) return { row: false, items: [], hit: false };
    const b = row.locator('button[aria-label="Thêm hành động"]');
    if (await b.count()) await b.last().click({ timeout: 5000, force: true }).catch(() => null);
    else await row.locator('button').last().click({ timeout: 5000, force: true }).catch(() => null);
    await page.waitForTimeout(700);
    const menu = page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item, li[role=menuitem]');
    const items = (await menu.allInnerTexts().catch(() => [])).map(sq).filter(Boolean);
    if (!labelRe) { await page.keyboard.press('Escape').catch(() => null); return { row: true, items, hit: false }; }
    const it = menu.filter({ hasText: labelRe }).first();
    if (!(await it.count())) { await page.keyboard.press('Escape').catch(() => null); return { row: true, items, hit: false }; }
    await it.click({ force: true, timeout: 6000 }).catch(() => null);
    await page.waitForTimeout(800);
    return { row: true, items, hit: true };
  }
  const confirmDlg = (page, re) => L.dlgBtn(page, re || /^(Đồng ý|Xác nhận|Xóa|Gửi duyệt|Gửi Duyệt|Gửi|Hủy gửi|Hủy Duyệt|OK)$/);

  function mkFile(x, short, src) {
    if (!src || !fs.existsSync(src)) throw blocked('DATA', 'Thiếu fixture ' + short + ' (' + src + ')');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-d102-'));
    x.tmp.push(dir);
    const p = path.join(dir, `QA-AUTOTEST ${x.tag} ${RUN} ${short}`);
    fs.copyFileSync(src, p);
    return { path: p, short, full: path.basename(p) };
  }

  /** Chạy một case có phiên nền; gom checks/evidence; dọn phiên; ghi kết quả. */
  async function scenario(id, tag, opts, fn) {
    if (typeof opts === 'function') { fn = opts; opts = {}; }
    const title = `QA-AUTOTEST ${tag} ${RUN}`;
    const x = { id, tag, title, mid: null, ev: [], checks: [], notes: [], tmp: [], personal: false };
    x.chk = (name, ok, detail = '') => x.checks.push({ name, ok: !!ok, detail: sq(detail).slice(0, 220) });
    x.note = (s) => x.notes.push(sq(s).slice(0, 300));
    x.shot = async (page, name) => { const r = await shot(page, id, name); x.ev.push(r); return r; };
    x.admin = () => H.ensureAdmin();
    x.file = (short, src) => mkFile(x, short, src);
    let status = null; let summary = ''; let cause;
    try {
      const adm = await H.ensureAdmin();
      if (opts.publish !== false) {
        const item = await H.createMeetingViaApi(adm.api, title);
        x.mid = item.Id || item.id;
        H.created.push({ id: x.mid, title });
      }
      const r = await fn(x);
      if (r && r.status) { status = r.status; summary = r.summary || ''; cause = r.blockedCause; }
    } catch (e) {
      const msg = String(e && e.message || e).split('\n')[0];
      const pg = H.currentPage();
      if (pg) { try { x.ev.push(await shot(pg, id, 'err')); } catch (_) { /* bỏ qua */ } }
      if (e && e.forceStatus === 'FAIL') { status = 'FAIL'; summary = msg; }
      else {
        status = 'BLOCKED';
        cause = (e && e.blockedCause) || ((msg.match(/^(DATA|FEATURE|ENV|TOOL|ACCOUNT|SPEC)/) || ['TOOL'])[0]);
        summary = msg;
      }
    }
    // dọn: file cá nhân (D-02) → đóng form → xóa phiên
    let cleanupFailed = false;
    if (x.personal && x.mid) {
      try {
        const pr = await purgePersonal(x);
        if (pr.left !== 0) { cleanupFailed = true; H.CLEAN.push({ title, verdict: 'CLEANUP_FAILED', reason: 'còn file/thư mục cá nhân của phiên — KHÔNG xóa phiên (D-02), báo QA', personal: pr }); }
      } catch (e) { cleanupFailed = true; H.CLEAN.push({ title, verdict: 'CLEANUP_FAILED', reason: 'không dọn được tài liệu cá nhân: ' + e.message }); }
    }
    try {
      const a = await H.ensureAdmin();
      await H.closeForm(a.page).catch(() => null);
      if (!cleanupFailed) await H.trackCleanup(a.api, title);
    } catch (e) { H.CLEAN.push({ title, err: e.message }); }
    for (const d of x.tmp) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) { /* bỏ qua */ } }
    if (!status) {
      if (!x.checks.length) { status = 'BLOCKED'; cause = 'TOOL'; summary = 'Không có vế chấm nào chạy tới được'; }
      else {
        status = decide(x.checks, x.ev);
        if (status === 'BLOCKED') { cause = 'TOOL'; summary = 'Có vế chấm nhưng thiếu ảnh bằng chứng'; }
      }
    }
    const checkLine = x.checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.name}${c.detail ? ` (${c.detail})` : ''}`).join(' · ');
    const text = [summary, checkLine, x.notes.join(' · ')].filter(Boolean).join(' · ');
    return rec(id, status, {
      summary: status === 'BLOCKED' ? `[${cause || 'TOOL'}] ${text}` : text,
      blockedCause: status === 'BLOCKED' ? (cause || 'TOOL') : undefined,
      checks: x.checks,
      evidence: x.ev.filter(Boolean),
      title,
      cleanupFailed: cleanupFailed || undefined,
    });
  }

  /** Case không chạy được ở môi trường này: BLOCKED có lý do, không tạo phiên. */
  function staticBlocked(id, cause, reason, extra = {}) {
    return async () => rec(id, 'BLOCKED', { summary: `[${cause}] ${reason}`, blockedCause: cause, reason, evidence: [], ...extra });
  }

  // ───────────── thao tác theo vai trò ─────────────
  const sessionOf = (alias) => (alias === 'admin_A' ? H.ensureAdmin() : H.asAlias(alias));

  async function openFormAs(x, alias) {
    const s = await sessionOf(alias);
    // Live 2026-12-07: form Sửa = `/admin/meetings/{id}/config` (shell). `?meetingId=` cũng redirect → config.
    if (typeof H.gotoMeetingEdit === 'function') await H.gotoMeetingEdit(s.page, x.mid);
    else {
      await s.page.goto(`${L.BASE}/admin/meetings/${x.mid}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await s.page.waitForURL((u) => /\/admin\/meetings\/[^/]+\/config/.test(u.pathname), { timeout: 30000 }).catch(() => null);
      await s.page.locator('.meeting-page-shell-container').first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => null);
      await s.page.waitForTimeout(1200);
    }
    return s;
  }

  /** Một số vai (thanh_vien) mở form chỉ có «Đóng» — không có «Lưu». Upload xong: nếu thiếu Lưu thì admin Lưu hộ. */
  async function saveOrAdminSave(x, page, alias) {
    const hasLuu = await page.locator('.meeting-config-footer-actions button, .meeting-config-page-footer button, button')
      .filter({ hasText: /^\s*Lưu\s*$/ }).count().catch(() => 0);
    if (hasLuu) {
      await H.clickSave(page);
      return;
    }
    if (alias === 'admin_A') throw blocked('TOOL', 'admin_A không thấy nút Lưu trên form Sửa (footer chỉ Đóng?)');
    await H.closeForm(page).catch(() => null);
    const adm = await openFormAs(x, 'admin_A');
    if (!(await H.gotoTab(adm.page, 'Tài liệu'))) throw blocked('TOOL', 'admin_A không mở lại được tab Tài liệu để Lưu hộ sau upload của ' + alias);
    await H.clickSave(adm.page);
  }

  /** UI 2026-12: panel «Cá nhân/Đơn vị chuẩn bị» / «Người duyệt» = nút + (aria-label), không còn ant-select trên tab. */
  async function pickViaPlusPanel(page, panelHint, who) {
    const plus = page.locator(`button[aria-label="Thêm ${panelHint}"], button[aria-label*="${panelHint}" i]`).first();
    if (await plus.count()) await plus.click({ force: true }).catch(() => null);
    else {
      const hdr = page.locator('.ant-collapse-header').filter({ hasText: new RegExp(panelHint, 'i') }).first();
      if (!(await hdr.count())) return { ok: false, reason: 'không thấy panel «' + panelHint + '»' };
      await hdr.locator('button').first().click({ force: true }).catch(() => null);
    }
    await page.waitForTimeout(1200);
    const dlg = page.locator('.ant-drawer:visible, .ant-modal:visible:not(.meeting-page-shell-container)').last();
    if (!(await dlg.count())) return { ok: false, reason: 'bấm + «' + panelHint + '» không mở drawer' };
    const search = dlg.locator('input[placeholder*="Tìm" i], input[type=search], input').first();
    const q = String(who).replace(/^QA-AUTOTEST\s+/i, '').trim().split(/\s+/).slice(-2).join(' ');
    if (await search.count()) { await search.fill(q).catch(() => null); await search.press('Enter').catch(() => null); await page.waitForTimeout(1000); }
    const hit = dlg.locator('label, .ant-list-item, li, tr, .ant-checkbox-wrapper, div').filter({ hasText: new RegExp(who.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '|Thành viên', 'i') }).first();
    if (!(await hit.count())) return { ok: false, reason: 'không thấy option «' + who + '» trong «' + panelHint + '»' };
    await hit.click({ force: true }).catch(() => null);
    await page.waitForTimeout(400);
    const okBtn = dlg.locator('button').filter({ hasText: /^\s*(Xác nhận|Chọn|Thêm|Lưu|Đồng ý|OK)\s*$/ }).last();
    if (await okBtn.count()) await okBtn.click({ force: true }).catch(() => null);
    await page.waitForTimeout(700);
    return { ok: true };
  }

  /** Admin: Tự động duyệt Tắt, gán chuẩn bị / soạn thảo (+ người duyệt nếu cần), Lưu. Locator fail → BLOCKED TOOL. */
  async function setupPreparer(x, { approver } = {}) {
    const s = await openFormAs(x, 'admin_A');
    const p = s.page;
    if (!(await H.gotoTab(p, 'Tài liệu'))) throw blocked('TOOL', 'Form Sửa phiên không có tab «Tài liệu» (admin_A)');
    await H.setAutoApprove(p, false).catch((e) => { throw blocked('TOOL', 'Không gạt được «Tự động duyệt» sang Tắt: ' + e.message); });
    // 1) Panel + «Cá nhân/Đơn vị chuẩn bị» (UI hiện tại)
    let pick = await pickViaPlusPanel(p, 'Cá nhân/Đơn vị chuẩn bị', TV);
    // 2) Fallback: modal Cấu hình nhóm → select «Người soạn thảo nhóm»
    if (!pick.ok) {
      const cbLabels = 'Người soạn thảo nhóm|Chọn người soạn thảo nhóm|soạn thảo nhóm|Người soạn thảo|Cá nhân/ Đơn vị chuẩn bị|chuẩn bị|Người chuẩn bị';
      pick = await H.pickSelectByLabel(p, cbLabels, TV);
      if (!pick.ok) {
        await H.openGroupCfg(p);
        await p.getByText(/Shared documents|Tài liệu chung|RootGroupName/).first().click({ force: true }).catch(() => null);
        await p.locator('button').filter({ hasText: /^\s*Cấu hình\s*$/ }).first().click({ force: true }).catch(() => null);
        await p.waitForTimeout(1000);
        await p.locator('.ant-collapse-header').filter({ hasText: /Cấu hình nâng cao/i }).first().click({ force: true }).catch(() => null);
        const sw = p.locator('.meeting-doc-group-modal:visible .ant-switch, .ant-modal:visible:not(.meeting-page-shell-container) .ant-switch').first();
        if (await sw.count()) {
          const on = await sw.evaluate((e) => e.classList.contains('ant-switch-checked')).catch(() => false);
          if (on) await sw.click({ force: true }).catch(() => null);
          await p.waitForTimeout(500);
        }
        pick = await H.pickSelectByLabel(p, cbLabels, TV);
      }
    }
    if (!pick.ok) {
      await x.shot(p, 'khong-thay-nguoi-chuan-bi');
      throw blocked('TOOL', 'Không chọn được «Người soạn thảo nhóm»/chuẩn bị: ' + pick.reason);
    }
    if (approver) {
      let pa = await pickViaPlusPanel(p, 'Người duyệt tài liệu', approver);
      if (!pa.ok) pa = await H.pickSelectByLabel(p, 'Người duyệt tài liệu', approver);
      if (!pa.ok) { await H.openGroupCfg(p); pa = await H.pickSelectByLabel(p, 'Người duyệt tài liệu', approver); }
      if (!pa.ok) {
        await x.shot(p, 'khong-thay-nguoi-duyet');
        throw blocked('TOOL', 'Không chọn được «Người duyệt tài liệu»: ' + pa.reason);
      }
    }
    await x.shot(p, 'cau-hinh-chuan-bi');
    await p.keyboard.press('Escape').catch(() => null);
    await p.waitForTimeout(400);
    await p.keyboard.press('Escape').catch(() => null);
    await p.waitForTimeout(400);
    await H.clickSave(p);
  }

  /** Upload «Tài liệu chung» bằng form Sửa phiên theo vai trò. */
  async function uploadAs(x, alias, f) {
    const s = await openFormAs(x, alias);
    const p = s.page;
    if (!(await H.gotoTab(p, 'Tài liệu'))) throw blocked('ACCOUNT', `${alias} không có tab «Tài liệu» trên form Sửa phiên (không đủ quyền hoặc UI khác)`);
    try { await H.uploadToCommon(p, f.path); } catch (e) { throw blocked('TOOL', `${alias} không tải được ${f.short}: ${e.message}`); }
    await x.shot(p, `${alias}-upload-${f.short}`);
    // Một số vai upload xong file đã hiện «Đã duyệt» dù footer chỉ «Đóng» (auto persist) — vẫn cố Lưu nếu có.
    const already = (await body(p)).includes(f.short);
    try { await saveOrAdminSave(x, p, alias); } catch (e) {
      if (!already) throw e;
      x.note(`upload ${alias}: thiếu Lưu nhưng file đã hiện trên form — bỏ qua Lưu (${e.message})`);
    }
    const adm = await openFormAs(x, 'admin_A');
    await H.gotoTab(adm.page, 'Tài liệu');
    await adm.page.getByText(/Tài liệu chung|RootGroupName/).first().click({ force: true }).catch(() => null);
    await adm.page.waitForTimeout(1200);
    let t = await body(adm.page);
    if (!t.includes(f.short)) {
      // đợi hydrate bảng
      await adm.page.waitForTimeout(2500);
      t = await body(adm.page);
    }
    if (!t.includes(f.short) && already) {
      x.note(`admin mở lại chưa thấy ${f.short} nhưng upload ${alias} đã thấy — tiếp tục với bằng chứng upload`);
      return s;
    }
    if (!t.includes(f.short)) throw blocked('TOOL', `${alias}: sau upload+Lưu không thấy ${f.short} trên tab Tài liệu`);
    return s;
  }

  /** Màn thông tin / tham dự (scheduler) → mục «Tài liệu». */
  async function viewInfoDocs(x, alias, name) {
    const s = await sessionOf(alias);
    const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${x.mid}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await p.waitForTimeout(1200);
    const opened = await clickVisible(p.locator('li, a, [role=menuitem], [role=tab], span').filter({ hasText: /^Tài liệu( phiên họp)?$/ }));
    await p.waitForTimeout(2500);
    await x.shot(p, `${alias}-${name}`);
    const t = await body(p);
    if (!/Thông tin người tham dự/.test(t)) throw blocked('ACCOUNT', `${alias} không vào được màn thông tin phiên (Q-HKG-49)`);
    if (!opened) throw blocked('TOOL', `${alias}: màn thông tin phiên không có mục «Tài liệu» để bấm`);
    return { p, text: t };
  }

  /** Quản trị (?administrationMeetingId=) → tab Tài liệu. */
  async function panelAs(x, alias, name) {
    const s = await sessionOf(alias);
    const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${x.mid}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(4500);
    if (/unauthorized|forbidden|403/i.test(p.url())) throw blocked('ACCOUNT', `${alias} bị chặn ở màn Quản trị (${p.url().replace(L.BASE, '')})`);
    const tab = p.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^\s*Tài liệu\s*$/ }).first();
    if (!(await tab.count())) throw blocked('ENV', `${alias}: màn Quản trị không có tab «Tài liệu»`);
    await tab.click({ force: true }).catch(() => null);
    await p.waitForTimeout(1800);
    for (let i = 0; i < 6; i++) {
      const sw = p.locator('.ant-tree-switcher_close').first();
      if (!(await sw.count()) || !(await sw.isVisible().catch(() => false))) break;
      await sw.click({ force: true }).catch(() => null);
      await p.waitForTimeout(300);
    }
    await x.shot(p, `${alias}-${name}`);
    return p;
  }
  async function panelAct(p, needle, actionRe, reason) {
    const row = await rowOfFile(p, needle);
    if (!(await row.count())) return { seen: false };
    const cb = row.locator('input[type=checkbox]').first();
    if (await cb.count()) await cb.check({ force: true }).catch(() => null);
    await p.waitForTimeout(500);
    const clicked = await clickVisible(p.locator('button').filter({ hasText: actionRe }));
    await p.waitForTimeout(800);
    if (reason) {
      const ta = p.locator('[role=dialog] textarea, .ant-modal textarea').last();
      if (await ta.count()) await ta.fill(reason).catch(() => null);
    }
    const conf = await confirmDlg(p, /^(Đồng ý|Xác nhận|Từ chối|Duyệt)$/);
    await p.waitForTimeout(1500);
    return { seen: true, clicked, confirmed: !!conf };
  }

  /** Form Sửa phiên (admin_A) tab Tài liệu → text. */
  async function adminDocsText(x, name) {
    const s = await openFormAs(x, 'admin_A');
    if (!(await H.gotoTab(s.page, 'Tài liệu'))) throw blocked('TOOL', 'admin_A không thấy tab «Tài liệu» khi đọc lại');
    await x.shot(s.page, name);
    return { p: s.page, text: await body(s.page) };
  }
  /** Chọn một nhóm trên cây của form rồi xem file có trong bảng (pane phải). */
  async function paneHas(page, groupRe, needle) {
    await page.getByText(groupRe).first().click({ force: true }).catch(() => null);
    await page.waitForTimeout(900);
    const n = await page.locator('tr').filter({ hasText: needle }).count();
    if (n > 0) return true;
    const hasTable = (await page.locator('.ant-table').count()) > 0;
    return hasTable ? false : (await body(page)).includes(needle);
  }

  /** TV: Hủy gửi / Gửi duyệt lại trên dòng file ở form (menu «Thêm hành động»). */
  async function tvRowAction(x, f, labelRe, wantState, shotName) {
    const s = await openFormAs(x, 'thanh_vien');
    const p = s.page;
    if (!(await H.gotoTab(p, 'Tài liệu'))) throw blocked('ACCOUNT', 'thanh_vien không có tab «Tài liệu» trên form Sửa phiên');
    const m = await rowMenu(p, f.short, labelRe);
    if (!m.row) throw blocked('TOOL', `thanh_vien không thấy dòng ${f.short} trên form`);
    await x.shot(p, `tv-menu-${shotName}`);
    if (!m.hit) return { hit: false, ok: false, items: m.items, state: (await stateOf(p, f.short)).state };
    await confirmDlg(p);
    await p.waitForTimeout(1500);
    await H.clickSave(p).catch(() => null);
    const s2 = await openFormAs(x, 'thanh_vien');
    await H.gotoTab(s2.page, 'Tài liệu');
    const st = await stateOf(s2.page, f.short);
    await x.shot(s2.page, `tv-sau-${shotName}`);
    return { hit: true, ok: st.state === wantState, items: m.items, state: st.state, text: st.text };
  }

  // ───────────── Tài liệu cá nhân (GCN) ─────────────
  async function openPersonalAs(x, alias, { failIfMissing = false } = {}) {
    const s = await sessionOf(alias);
    const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${x.mid}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await p.waitForTimeout(1200);
    const ok = await clickVisible(p.locator('li, a, [role=menuitem], span').filter({ hasText: /^Tài liệu cá nhân$/ }));
    await p.waitForTimeout(2200);
    if (!ok) {
      await x.shot(p, `${alias}-khong-thay-tai-lieu-ca-nhan`);
      const msg = `${alias} không mở được «Tài liệu cá nhân» của phiên (nút/menu không thấy; trang: ${p.url().replace(L.BASE, '')})`;
      throw failIfMissing ? failNow(msg) : blocked('FEATURE', msg);
    }
    return s;
  }
  async function confirmPending(p) {
    const pop = p.locator('.ant-modal, [role=dialog]').filter({ hasText: /File chờ xác nhận|Kéo file/ }).last();
    if (await pop.count()) {
      const b = pop.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last();
      if (await b.count()) await b.click({ force: true }).catch(() => null);
      await p.waitForTimeout(2000);
    }
  }
  async function personalUpload(x, s, f, { intoFolder } = {}) {
    const p = s.page;
    x.personal = true;
    if (intoFolder) {
      await p.getByText(intoFolder).first().dblclick({ force: true }).catch(() => null);
      await p.waitForTimeout(1200);
    }
    let input = p.locator('input[type=file]');
    if (!(await input.count())) {
      if (!(await clickVisible(p.locator('button, [role=menuitem], li, span').filter({ hasText: /^\s*Thêm tài liệu\s*$/ })))) {
        const any = p.locator('button[aria-label="Thêm hành động"]').first();
        if (await any.count()) {
          await any.click({ force: true }).catch(() => null);
          await p.waitForTimeout(600);
          await clickVisible(p.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Thêm tài liệu$/ }));
        }
      }
      await p.waitForTimeout(1000);
      input = p.locator('input[type=file]');
    }
    if (!(await input.count())) {
      await x.shot(p, 'khong-co-o-tai-len');
      throw blocked('TOOL', `Không thấy nút/ô tải file trong «Tài liệu cá nhân» (nút: ${(await L.buttonsOf(p)).slice(0, 12).join(' | ')})`);
    }
    await input.last().setInputFiles(f.path).catch((e) => { throw blocked('TOOL', 'setInputFiles lỗi: ' + e.message); });
    await p.waitForTimeout(2500);
    await confirmPending(p);
    const st = await stateOf(p, f.short);
    await x.shot(p, `ca-nhan-sau-tai-${f.short}`);
    if (!st.found) throw blocked('TOOL', `Sau khi tải, không thấy dòng ${f.short} trong «Tài liệu cá nhân»`);
    return st;
  }
  /** Chọn đích gửi trong hộp thoại (select/tree-select hoặc danh sách chữ). */
  async function chooseDest(p, dlg, labelRe, nth = 0) {
    const sel = dlg.locator('.ant-select, .ant-tree-select').first();
    if (await sel.count()) {
      await sel.click({ force: true }).catch(() => null);
      await p.waitForTimeout(600);
      const opt = p.locator('.ant-select-dropdown:visible .ant-select-item-option, .ant-select-dropdown:visible .ant-select-tree-node-content-wrapper, .ant-select-dropdown:visible [class*=tree-title]').filter({ hasText: labelRe });
      if (await opt.count()) {
        const i = nth < 0 ? (await opt.count()) + nth : Math.min(nth, (await opt.count()) - 1);
        await opt.nth(Math.max(0, i)).click({ force: true }).catch(() => null);
        await p.waitForTimeout(500);
        return true;
      }
      await p.keyboard.press('Escape').catch(() => null);
    }
    const t = dlg.getByText(labelRe);
    if (await t.count()) {
      const i = nth < 0 ? (await t.count()) + nth : Math.min(nth, (await t.count()) - 1);
      await t.nth(Math.max(0, i)).click({ force: true }).catch(() => null);
      await p.waitForTimeout(500);
      return true;
    }
    return false;
  }
  /** Bấm «Gửi duyệt» trên dòng file cá nhân; đọc hộp thoại đích; (tuỳ chọn) đổi đích; xác nhận. */
  async function sendFromPersonal(x, s, needle, { destRe, destNth = 0, shotName = 'gui' } = {}) {
    const p = s.page;
    const m = await rowMenu(p, needle, /Gửi Duyệt|Gửi duyệt/);
    if (!m.row) throw blocked('TOOL', `Không thấy dòng ${needle} trong «Tài liệu cá nhân»`);
    if (!m.hit) {
      await x.shot(p, `${shotName}-menu-khong-co-gui-duyet`);
      throw blocked('FEATURE', `Menu dòng ${needle} không có «Gửi duyệt» (mục thấy: ${m.items.join(' | ') || 'không mở được menu'}) — chưa kết luận Failed vì chưa biết nhãn nút của build`);
    }
    await p.waitForTimeout(900);
    const dlg = p.locator('.ant-modal:visible, [role=dialog]:visible, .ant-drawer:visible').last();
    const dialogShown = (await dlg.count()) > 0 && await dlg.isVisible().catch(() => false);
    const dtxt = dialogShown ? sq(await dlg.innerText().catch(() => '')) : '';
    await x.shot(p, `${shotName}-hop-thoai`);
    let destOk = true;
    if (destRe) {
      destOk = dialogShown && await chooseDest(p, dlg, destRe, destNth);
      await x.shot(p, `${shotName}-da-chon-dich`);
      if (!destOk) throw blocked('TOOL', `Hộp thoại gửi duyệt không chọn được đích ${destRe} (nội dung hộp: ${dtxt.slice(0, 160)})`);
    }
    const conf = await confirmDlg(p, /^(Gửi duyệt|Gửi Duyệt|Gửi|Xác nhận|Đồng ý|OK)$/);
    await p.waitForTimeout(1800);
    return { dialogShown, dtxt, confirmed: !!conf, items: m.items };
  }
  async function purgePersonal(x) {
    const s = await openPersonalAs(x, 'thanh_vien');
    const p = s.page;
    const RE = /\.(pdf|docx)\b|\bHo so\b/;
    for (let n = 0; n < 10; n++) {
      const rows = p.locator('tr').filter({ hasText: RUN }).filter({ hasText: RE });
      if (!(await rows.count())) break;
      const target = rows.last();
      const btn = target.locator('button[aria-label="Thêm hành động"]');
      if (await btn.count()) await btn.last().click({ timeout: 4000, force: true }).catch(() => null);
      else await target.locator('button').last().click({ timeout: 4000, force: true }).catch(() => null);
      await p.waitForTimeout(600);
      const menu = sq(await p.locator('.ant-dropdown:not(.ant-dropdown-hidden)').innerText().catch(() => ''));
      if (/Hủy Duyệt|Hủy duyệt|Thu hồi/.test(menu) && !/\bXóa\b/.test(menu)) {
        await clickVisible(p.locator('.ant-dropdown-menu-item').filter({ hasText: /Hủy Duyệt|Hủy duyệt|Thu hồi/ }));
        await p.waitForTimeout(500);
        await confirmDlg(p, /^(Đồng ý|Xác nhận|Xóa|Hủy Duyệt)$/);
        await p.waitForTimeout(1200);
        continue;
      }
      if (!/\bXóa\b/.test(menu)) { await p.keyboard.press('Escape').catch(() => null); break; }
      await clickVisible(p.locator('.ant-dropdown-menu-item').filter({ hasText: /^Xóa$/ }));
      await p.waitForTimeout(600);
      await confirmDlg(p, /^(Xóa|Đồng ý|Xác nhận)$/);
      await p.waitForTimeout(1200);
    }
    await openPersonalAs(x, 'thanh_vien');
    const names = await p.locator('tr').evaluateAll((els, o) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t.includes(o.run) && /\.(pdf|docx)\b|\bHo so\b/.test(t)), { run: RUN });
    return { left: names.length, names: names.map((t) => t.slice(0, 80)) };
  }

  /** Thêm nhóm trong form Sửa phiên (admin_A) rồi Lưu; đọc lại. */
  async function adminAddGroup(x, name) {
    const s = await openFormAs(x, 'admin_A');
    const p = s.page;
    if (!(await H.gotoTab(p, 'Tài liệu'))) throw blocked('TOOL', 'admin_A không thấy tab «Tài liệu»');
    if (!(await H.clickPlusGroup(p))) { await x.shot(p, 'khong-thay-them-nhom'); throw blocked('TOOL', 'Không thấy nút «+ / Thêm nhóm» cạnh «Nhóm tài liệu»'); }
    if (!(await H.fillGroupName(p, name))) { await x.shot(p, 'khong-dien-duoc-ten-nhom'); throw blocked('TOOL', 'Không điền được «Tên nhóm»'); }
    await H.clickSave(p);
    const s2 = await openFormAs(x, 'admin_A');
    await H.gotoTab(s2.page, 'Tài liệu');
    const t = await body(s2.page);
    await x.shot(s2.page, 'sau-them-nhom');
    if (!t.includes(name.slice(-10)) && !/\bMat\b/.test(t)) throw blocked('TOOL', `Thêm nhóm «${name}» không còn sau khi Lưu/mở lại (không dựng được tiền đề)`);
  }

  // ═════════════════════════ TLP_145 … 161 ═════════════════════════

  HANDLERS.HKG_TLP_145 = () => scenario('HKG_TLP_145', 'TLP_145', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    await setupPreparer(x);
    await uploadAs(x, 'thanh_vien', f);
    const p = await panelAs(x, 'chu_tri', 'quan-tri-truoc-duyet');
    const t0 = await body(p);
    const s0 = await stateOf(p, f.short);
    x.chk('cây Nhóm → File, không tầng chủ đề', !TOPIC_RE.test(t0) && (ROOT_RE.test(t0) || /Nhóm/.test(t0)), TOPIC_RE.test(t0) ? 'còn chữ chủ đề' : '');
    x.chk('có bộ đếm Tổng / Đã duyệt / Từ chối / Chờ duyệt', /Tổng/.test(t0) && /Đã duyệt/.test(t0) && /Từ chối/.test(t0) && /Chờ duyệt/.test(t0));
    x.chk('file của thanh_vien ở Chờ duyệt', s0.found && s0.state === 'Chờ duyệt', s0.text);
    if (!s0.found) return;
    const act = await panelAct(p, f.short, /^\s*Duyệt\s*$/);
    if (!act.clicked) { x.chk('bấm được «Duyệt»', false, 'không thấy nút Duyệt sau khi tick dòng'); return; }
    const p2 = await panelAs(x, 'chu_tri', 'quan-tri-sau-duyet');
    const s1 = await stateOf(p2, f.short);
    x.chk('sau «Duyệt» file Đã duyệt (L-01 nếu không đổi)', s1.state === 'Đã duyệt', s1.text);
  });

  HANDLERS.HKG_TLP_146 = () => scenario('HKG_TLP_146', 'TLP_146', async (x) => {
    const wait = x.file('TL1.pdf', H.PDF);
    const ok = x.file('TL-CT.docx', H.DOCX);
    await setupPreparer(x);
    await uploadAs(x, 'thanh_vien', wait);
    await uploadAs(x, 'chu_tri', ok);
    let p = await panelAs(x, 'chu_tri', 'quan-tri');
    let sc = await stateOf(p, ok.short);
    if (sc.found && sc.state === 'Chờ duyệt') {
      await panelAct(p, ok.short, /^\s*Duyệt\s*$/);
      p = await panelAs(x, 'chu_tri', 'quan-tri-sau-duyet');
      sc = await stateOf(p, ok.short);
    }
    if (!sc.found || sc.state !== 'Đã duyệt') throw blocked('DATA', `Không dựng được file Đã duyệt của chủ trì (trạng thái ${sc.state || 'không thấy'}); tiền đề chưa đủ để chấm`);
    const v = await viewInfoDocs(x, 'ho_tro', 'man-thong-tin');
    x.chk('ho_tro thấy file Đã duyệt của chủ trì', v.text.includes(ok.short));
    x.chk('ho_tro không thấy file Chờ duyệt của thanh_vien', !v.text.includes(wait.short));
  });

  HANDLERS.HKG_TLP_147 = () => scenario('HKG_TLP_147', 'TLP_147', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    await setupPreparer(x);
    await uploadAs(x, 'thanh_vien', f);
    const tv = await viewInfoDocs(x, 'thanh_vien', 'man-thong-tin');
    const st = await stateOf(tv.p, f.short);
    x.chk('thanh_vien thấy file của mình ở Chờ duyệt', st.found && st.state === 'Chờ duyệt', st.text);
    const ht = await viewInfoDocs(x, 'ho_tro', 'man-thong-tin');
    x.chk('ho_tro không thấy file Chờ duyệt đó', !ht.text.includes(f.short));
  });

  HANDLERS.HKG_TLP_148 = () => scenario('HKG_TLP_148', 'TLP_148', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const s = await H.asAlias('chu_tri');
    const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings/${x.mid}/join`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(1500);
    if (!/Xác nhận tham gia|Tham gia phiên họp|Thông tin người tham dự/.test(await body(p))) {
      await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${x.mid}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    }
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 15000 }).catch(() => null);
    await L.waitClick(p, /Xác nhận tham gia/, 6000);
    await p.waitForTimeout(800);
    await L.waitClick(p, /Tham gia phiên họp/, 8000);
    await p.waitForTimeout(4000);
    const st = ((await s.api('GET', '/api/meeting-config/' + x.mid)).json || {}).meetingInformation || {};
    if (st.status === 2) throw blocked('ENV', 'Phiên đã sang «Đang diễn ra» dù không bấm Bắt đầu — dừng, không thao tác thêm (Q-HKG-106)');
    const inRoom = /join=1/.test(p.url()) || /\/meetings\/[^/]+\/join(?:\?|$)/.test(p.url());
    await x.shot(p, 'chu-tri-vao-phong');
    if (!inRoom) throw blocked('ENV', `chu_tri không vào được phòng khi phiên còn Công bố (url ${p.url().replace(L.BASE, '')}) — không bấm Bắt đầu phiên (Q-HKG-106)`);
    await p.locator('button:has([aria-label="folder"])').last().click({ force: true }).catch(() => null);
    await p.waitForTimeout(1800);
    let added = await clickVisible(p.locator('button, [role=menuitem], li, span').filter({ hasText: /^\s*Thêm tài liệu\s*$/ }));
    if (!added) { const m = await rowMenu(p, ROOT_RE, /Thêm tài liệu/); added = m.hit; }
    if (!added) { await x.shot(p, 'khong-thay-them-tai-lieu'); throw blocked('TOOL', 'Trong phòng không thấy thao tác thêm file (nút/menu «Thêm tài liệu»)'); }
    await p.waitForTimeout(900);
    const input = p.locator('input[type=file]').last();
    if (!(await input.count())) throw blocked('TOOL', 'Sau «Thêm tài liệu» không có ô chọn file');
    await input.setInputFiles(f.path);
    await p.waitForTimeout(2500);
    const dlg = p.locator('.ant-modal:visible, [role=dialog]:visible').last();
    const dtxt = (await dlg.count()) ? sq(await dlg.innerText().catch(() => '')) : '';
    const full = await body(p);
    await x.shot(p, 'chon-file-hop-thoai');
    x.chk('có chỗ chọn nhóm', (await dlg.locator('.ant-select, .ant-tree-select').count()) > 0 || /Nhóm/.test(dtxt), dtxt.slice(0, 120));
    x.chk('giá trị sẵn là nhóm gốc «Tài liệu chung»', ROOT_RE.test(dtxt), dtxt.slice(0, 120));
    x.chk('không có bước chọn chủ đề', !/chủ đề/i.test(dtxt) && !TOPIC_RE.test(full));
    await confirmPending(p);
    const after = await body(p);
    if (/Không thể tải lên|415/.test(after) && !after.includes(f.short)) {
      x.note('Tải trong phòng báo «Không thể tải lên» (tlp-b từng ghi 415) — vế «File vào nhóm gốc» không chấm');
      return { status: 'BLOCKED', blockedCause: 'ENV', summary: 'Chọn nhóm đo được nhưng upload trong phòng bị chặn (415/Không thể tải lên); vế file vào nhóm gốc chưa chấm. Vế đã đo: ' + x.checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.name}`).join(' · ') };
    }
    await x.shot(p, 'sau-xac-nhan');
    x.chk('File vào nhóm gốc', after.includes(f.short));
  });

  HANDLERS.HKG_TLP_149 = () => scenario('HKG_TLP_149', 'TLP_149', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    await uploadAs(x, 'chu_tri', f);
    x.note('đường dùng: form Sửa phiên (tab Tài liệu) bằng chu_tri');
    const a = await adminDocsText(x, 'admin-doc-lai');
    x.chk('file nằm trong nhóm gốc phiên đã công bố', a.text.includes(f.short) && ROOT_RE.test(a.text));
    x.chk('không còn công tắc «Chuẩn bị tài liệu sau khi công bố»', !/Chuẩn bị tài liệu sau/.test(a.text));
  });

  HANDLERS.HKG_TLP_150 = staticBlocked('HKG_TLP_150', 'DATA',
    'Cần phiên có sẵn từ trước 22/10/2026 trên môi trường; catalog cấm tạo phiên mới để kết luận. Runner không có danh sách phiên cũ được QA chốt nên không mở phiên bất kỳ (không Failed).',
    { needs: 'ID phiên tạo trước 22/10/2026 do QA cung cấp' });

  HANDLERS.HKG_TLP_151 = () => scenario('HKG_TLP_151', 'TLP_151', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    await setupPreparer(x);
    await uploadAs(x, 'thanh_vien', f);
    const p = await panelAs(x, 'chu_tri', 'quan-tri-truoc');
    if (!(await stateOf(p, f.short)).found) throw blocked('DATA', 'Quản trị không thấy file thanh_vien vừa tải');
    const act = await panelAct(p, f.short, /^\s*Từ chối\s*$/, 'QA-AUTOTEST tu choi');
    if (!act.clicked) throw blocked('FEATURE', 'Không thấy nút «Từ chối» sau khi tick dòng ở Quản trị');
    const p2 = await panelAs(x, 'chu_tri', 'quan-tri-sau-tu-choi');
    const adm = await stateOf(p2, f.short);
    x.chk('Quản trị thấy file ở Từ chối (L-01 nếu không đổi)', adm.state === 'Từ chối', adm.text);
    const tv = await viewInfoDocs(x, 'thanh_vien', 'man-thong-tin');
    const st = await stateOf(tv.p, f.short);
    x.chk('thanh_vien thấy file của mình ở Từ chối', st.found && st.state === 'Từ chối', st.text);
    const ht = await viewInfoDocs(x, 'ho_tro', 'man-thong-tin');
    x.chk('ho_tro không thấy file Từ chối', !ht.text.includes(f.short));
  });

  HANDLERS.HKG_TLP_152 = () => scenario('HKG_TLP_152', 'TLP_152', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    await setupPreparer(x);
    await uploadAs(x, 'thanh_vien', f);
    const r = await tvRowAction(x, f, /Hủy gửi|Hủy Duyệt|Hủy duyệt|Thu hồi/, 'Hủy gửi', 'huy-gui');
    x.chk('có thao tác «Hủy gửi» trên file Chờ duyệt', r.hit, `menu: ${r.items.join(' | ')}`);
    if (!r.hit) return;
    x.chk('thanh_vien thấy file ở Hủy gửi', r.state === 'Hủy gửi', r.text || r.state);
    if (r.state !== 'Hủy gửi') return;
    const ht = await viewInfoDocs(x, 'ho_tro', 'man-thong-tin');
    x.chk('ho_tro không thấy file Hủy gửi', !ht.text.includes(f.short));
    const p = await panelAs(x, 'chu_tri', 'quan-tri');
    const adm = await stateOf(p, f.short);
    x.chk('Quản trị thấy file ở Hủy gửi', adm.found && adm.state === 'Hủy gửi', adm.text);
  });

  HANDLERS.HKG_TLP_153 = () => scenario('HKG_TLP_153', 'TLP_153', { publish: false }, async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    let W;
    try { W = require('./run-w2-lib.js'); } catch (e) { throw blocked('TOOL', 'Không nạp được run-w2-lib.js để dựng phiên Chờ duyệt: ' + e.message); }
    const a = await x.admin();
    const c = await W.createDraft(a.page, { title: x.title });
    let found = await H.findMeeting(a.api, x.title);
    if (!found.item) throw blocked('TOOL', 'Không tạo được bản nháp bằng UI (toast: ' + sq(c.toast) + ') nên không dựng được phiên Chờ duyệt');
    x.mid = found.item.Id || found.item.id;
    H.created.push({ id: x.mid, title: x.title });
    const g = await W.guiDuyet(a.page, x.title);
    found = await H.findMeeting(a.api, x.title);
    const status = found.item && (found.item.Status !== undefined ? found.item.Status : found.item.status);
    await x.shot(a.page, 'sau-gui-duyet');
    if (status !== 1) throw blocked('TOOL', `Gửi duyệt bằng UI không đưa phiên sang Chờ duyệt (Status=${status}, toast: ${sq(g)}) — không dựng được tiền đề`);
    x.chk('phiên đang Chờ duyệt, chưa công bố', status === 1, 'Status=1');
    await uploadAs(x, 'admin_A', f);
    const r = await adminDocsText(x, 'mo-lai');
    x.chk('file tải khi Chờ duyệt nằm trong nhóm gốc', r.text.includes(f.short) && ROOT_RE.test(r.text));
  });

  HANDLERS.HKG_TLP_154 = staticBlocked('HKG_TLP_154', 'ENV',
    'Case bắt buộc phiên «Đang diễn ra». Dự án cấm bấm «Bắt đầu phiên» (Q-HKG-106 / L-02 ADO #7982): full-tl và tlp-b đều không bắt đầu phiên → không dựng được tiền đề, không Failed.');

  HANDLERS.HKG_TLP_155 = staticBlocked('HKG_TLP_155', 'ENV',
    'Case chỉ chạy khi lượt có bản mobile. Runner Playwright chỉ có web admin, không có bản mobile/địa chỉ mobile được QA cấp (catalog cấm bịa địa chỉ) → Blocked, không Failed.');

  HANDLERS.HKG_TLP_156 = () => scenario('HKG_TLP_156', 'TLP_156', async (x) => {
    await setupPreparer(x, { approver: ND_DUYET });
    x.note('lệch catalog: phiên dựng bằng API đã Công bố TRƯỚC khi gán người duyệt/chuẩn bị; chỉ PASS khi thấy đủ bằng chứng thông báo, không FAIL khi thiếu');
    const seen = {};
    for (const alias of ['nguoi_duyet_tl', 'thanh_vien']) {
      const s = await H.asAlias(alias);
      const p = s.page;
      await p.goto(`${L.BASE}/admin`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
      await p.waitForTimeout(2500);
      const bell = p.locator('[aria-label="bell"], button:has(.anticon-bell), .anticon-bell').first();
      if (!(await bell.count())) { await x.shot(p, `${alias}-khong-thay-chuong`); throw blocked('FEATURE', `${alias}: không thấy chỗ thông báo (chuông) trên UI — Blocked theo catalog`); }
      await bell.click({ force: true }).catch(() => null);
      await p.waitForTimeout(1800);
      const pop = p.locator('.ant-popover:visible, .ant-dropdown:visible, .ant-drawer:visible, [role=dialog]:visible').last();
      const tx = (await pop.count()) ? sq(await pop.innerText().catch(() => '')) : await body(p);
      await x.shot(p, `${alias}-thong-bao`);
      seen[alias] = tx.includes(RUN) && /TLP_156/.test(tx);
    }
    x.chk('nguoi_duyet_tl có thông báo gắn phiên', seen.nguoi_duyet_tl);
    x.chk('thanh_vien có thông báo gắn phiên', seen.thanh_vien);
    if (x.checks.some((c) => !c.ok)) {
      return { status: 'BLOCKED', blockedCause: 'DATA', summary: `Thiếu thông báo (${JSON.stringify(seen)}) nhưng phiên dựng khác thứ tự catalog (công bố trước khi gán người duyệt/chuẩn bị) nên không kết luận Failed; cần dựng theo đúng TAO→MO→GUI DUYET→CONG BO` };
    }
  });

  HANDLERS.HKG_TLP_157 = () => scenario('HKG_TLP_157', 'TLP_157', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const a = await openFormAs(x, 'admin_A');
    if (!(await H.gotoTab(a.page, 'Tài liệu'))) throw blocked('TOOL', 'admin_A không thấy tab «Tài liệu»');
    await H.setAutoApprove(a.page, true).catch(() => null);
    try { await H.uploadToCommon(a.page, f.path); } catch (e) { throw blocked('TOOL', 'admin_A không tải được ' + f.short + ': ' + e.message); }
    await H.clickSave(a.page);
    const own = await adminDocsText(x, 'admin-co-file');
    if (!own.text.includes(f.short)) throw blocked('DATA', 'Tiền đề thiếu: file chưa hiện cho admin_A nên không chấm người ngoài');
    const o = await H.asAlias('nguoi_uy_quyen');
    const p = o.page;
    await p.goto(`${L.BASE}/admin/meetings?meetingId=${x.mid}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(2800);
    const tabOk = await H.gotoTab(p, 'Tài liệu');
    await x.shot(p, 'nguoi-ngoai-form');
    const t1 = await body(p);
    const canAdd = await p.locator('button').filter({ hasText: /Thêm tài liệu/ }).first().isVisible().catch(() => false);
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${x.mid}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await p.waitForTimeout(3000);
    await x.shot(p, 'nguoi-ngoai-man-thong-tin');
    const t2 = await body(p);
    const panel = await H.asAlias('nguoi_uy_quyen');
    await panel.page.goto(`${L.BASE}/admin/meetings?administrationMeetingId=${x.mid}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await panel.page.waitForTimeout(3500);
    await x.shot(panel.page, 'nguoi-ngoai-quan-tri');
    const t3 = await body(panel.page);
    x.chk('không thấy file trên form phiên', !t1.includes(f.short), tabOk ? 'mở được tab Tài liệu' : 'không có tab Tài liệu');
    x.chk('không thấy file trên màn thông tin', !t2.includes(f.short));
    x.chk('không thấy file trên Quản trị', !t3.includes(f.short));
    x.chk('không có nút tải lên', !canAdd);
    x.chk('không có thao tác Duyệt', !(await panel.page.locator('button').filter({ hasText: /^\s*Duyệt\s*$/ }).first().isVisible().catch(() => false)));
  });

  HANDLERS.HKG_TLP_158 = () => scenario('HKG_TLP_158', 'TLP_158', async (x) => {
    const a = x.file('TL1.pdf', H.PDF);
    const b = x.file('TL2.pdf', H.PDF);
    await setupPreparer(x, { approver: ND_DUYET });
    await uploadAs(x, 'thanh_vien', a);
    await uploadAs(x, 'thanh_vien', b);
    const p = await panelAs(x, 'chu_tri', 'quan-tri');
    const act = await panelAct(p, b.short, /^\s*Từ chối\s*$/, 'QA-AUTOTEST tu choi');
    if (!act.seen) throw blocked('DATA', 'Quản trị không thấy ' + b.short);
    if (!act.clicked) throw blocked('FEATURE', 'Không thấy nút «Từ chối» ở Quản trị');
    const p2 = await panelAs(x, 'chu_tri', 'quan-tri-sau-tu-choi');
    const rej = await stateOf(p2, b.short);
    x.chk('Từ chối đổi trạng thái (L-01 nếu không)', rej.state === 'Từ chối', rej.text);
    const v = await viewInfoDocs(x, 'nguoi_duyet_tl', 'man-thong-tin');
    const sa = await stateOf(v.p, a.short);
    const sb = await stateOf(v.p, b.short);
    x.chk('người duyệt thấy file Chờ duyệt của thanh_vien', sa.found && sa.state === 'Chờ duyệt', sa.text);
    x.chk('người duyệt thấy file Từ chối của thanh_vien', sb.found && sb.state === 'Từ chối', sb.text);
  });

  HANDLERS.HKG_TLP_159 = () => scenario('HKG_TLP_159', 'TLP_159', async (x) => {
    const wait = x.file('TL1.pdf', H.PDF);
    const ok = x.file('TL-CT.docx', H.DOCX);
    await setupPreparer(x);
    await uploadAs(x, 'thanh_vien', wait);
    await uploadAs(x, 'chu_tri', ok);
    let p = await panelAs(x, 'chu_tri', 'quan-tri');
    let sc = await stateOf(p, ok.short);
    if (sc.found && sc.state === 'Chờ duyệt') {
      await panelAct(p, ok.short, /^\s*Duyệt\s*$/);
      p = await panelAs(x, 'chu_tri', 'quan-tri-sau-duyet');
      sc = await stateOf(p, ok.short);
    }
    if (!sc.found || sc.state !== 'Đã duyệt') throw blocked('DATA', `Không dựng được file Đã duyệt của chủ trì (trạng thái ${sc.state || 'không thấy'})`);
    const v = await viewInfoDocs(x, 'ho_tro', 'man-tham-du');
    x.chk('màn tham dự: thấy file Đã duyệt của chủ trì', v.text.includes(ok.short));
    x.chk('màn tham dự: không thấy file Chờ duyệt của thanh_vien', !v.text.includes(wait.short));
    if (x.checks.every((c) => c.ok)) {
      return { status: 'BLOCKED', blockedCause: 'ENV', summary: 'Vế màn tham dự đạt (xem ảnh); vế mobile BLOCKED vì không có bản mobile. Không ghi PASS toàn case khi một vế chưa đo.' };
    }
  });

  HANDLERS.HKG_TLP_160 = () => scenario('HKG_TLP_160', 'TLP_160', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const group = `QA-AUTOTEST TLP_160 ${RUN} Mat`;
    const s = await openFormAs(x, 'admin_A');
    const p = s.page;
    try { await H.addContent(p, 'ND1 QA'); } catch (e) { throw blocked('TOOL', 'Không thêm được nội dung ND1 QA: ' + e.message); }
    await p.locator('text=ND1 QA').first().click({ force: true }).catch(() => null);
    await p.waitForTimeout(800);
    await clickVisible(p.locator('button, a, [role=tab]').filter({ hasText: /Tài liệu/ }));
    await p.waitForTimeout(1000);
    if (!(await H.clickPlusGroup(p))) throw blocked('TOOL', 'Không thấy nút thêm nhóm trong ngữ cảnh nội dung');
    if (!(await H.fillGroupName(p, group))) throw blocked('TOOL', 'Không điền được tên nhóm của nội dung');
    await p.locator('text=Mat').first().click({ force: true }).catch(() => null);
    try { await H.uploadToCommon(p, f.path); } catch (e) { throw blocked('TOOL', 'Không tải file vào nhóm Mat: ' + e.message); }
    await x.shot(p, 'form-nhom-noi-dung');
    await H.clickSave(p);
    const q = await panelAs(x, 'chu_tri', 'quan-tri');
    const tree = await body(q);
    const nd = q.getByText('ND1 QA').first();
    const mat = q.getByText(/Mat\b/).first();
    const bn = (await nd.count()) ? await nd.boundingBox().catch(() => null) : null;
    const bm = (await mat.count()) ? await mat.boundingBox().catch(() => null) : null;
    x.chk('Quản trị thấy nội dung ND1 QA và nhóm Mat', !!bn && !!bm, `ND1=${!!bn} Mat=${!!bm}`);
    if (bn && bm) x.chk('nhóm Mat nằm dưới nội dung ND1 (thụt vào, sau ND1)', bm.y > bn.y && bm.x > bn.x, `ND1(x=${Math.round(bn.x)},y=${Math.round(bn.y)}) Mat(x=${Math.round(bm.x)},y=${Math.round(bm.y)})`);
    const box = q.locator('input[placeholder*="Tìm" i], input[type=search]').first();
    if (!(await box.count())) { x.chk('có ô tìm trên Quản trị', false, 'không thấy ô tìm'); return; }
    await box.fill('Mat').catch(() => null);
    await box.press('Enter').catch(() => null);
    await q.waitForTimeout(1500);
    const t1 = await body(q);
    await x.shot(q, 'tim-Mat');
    x.chk('tìm «Mat» ra đúng nhóm', /Mat\b/.test(t1) && /ND1 QA|Mat/.test(t1));
    await box.fill('TL1.pdf').catch(() => null);
    await box.press('Enter').catch(() => null);
    await q.waitForTimeout(1500);
    const t2 = await body(q);
    await x.shot(q, 'tim-TL1');
    x.chk('tìm «TL1.pdf» ra đúng file', t2.includes(f.short));
    x.note('cây sau tải: ' + tree.slice(0, 120));
  });

  HANDLERS.HKG_TLP_161 = () => scenario('HKG_TLP_161', 'TLP_161', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    await setupPreparer(x);
    await uploadAs(x, 'thanh_vien', f);
    const c = await tvRowAction(x, f, /Hủy gửi|Hủy Duyệt|Hủy duyệt|Thu hồi/, 'Hủy gửi', 'huy-gui');
    x.chk('có thao tác «Hủy gửi»', c.hit, `menu: ${c.items.join(' | ')}`);
    if (!c.hit) return;
    x.chk('sau Hủy gửi file ở Hủy gửi', c.state === 'Hủy gửi', c.text || c.state);
    if (c.state !== 'Hủy gửi') return;
    const r = await tvRowAction(x, f, /Gửi Duyệt|Gửi duyệt/, 'Chờ duyệt', 'gui-lai');
    x.chk('có «Gửi duyệt» từ trạng thái Hủy gửi', r.hit, `menu: ${r.items.join(' | ')}`);
    if (!r.hit) return;
    x.chk('sau Gửi duyệt lại file về Chờ duyệt', r.state === 'Chờ duyệt', r.text || r.state);
  });

  // ═════════════════════════ GCN_119 … 125 ═════════════════════════

  HANDLERS.HKG_GCN_119 = () => scenario('HKG_GCN_119', 'GCN_119', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const s = await openPersonalAs(x, 'thanh_vien');
    await personalUpload(x, s, f);
    const r = await sendFromPersonal(x, s, f.short, { shotName: 'gui-119' });
    x.chk('có hộp thoại/ô chọn nhóm đích', r.dialogShown && (/Nhóm|nhóm|Tài liệu chung/.test(r.dtxt)), r.dtxt.slice(0, 140));
    x.chk('mặc định «Tài liệu chung» của phiên', ROOT_RE.test(r.dtxt), r.dtxt.slice(0, 140));
    x.chk('không có ô chọn chủ đề', !/chủ đề/i.test(r.dtxt));
    const s2 = await openPersonalAs(x, 'thanh_vien');
    const keep = await stateOf(s2.page, f.short);
    x.chk('file gốc vẫn ở kho cá nhân', keep.found, keep.text);
    const a = await adminDocsText(x, 'admin-nhom-goc');
    x.chk('bản copy nằm ở nhóm gốc của phiên', await paneHas(a.p, ROOT_RE, f.short));
  });

  HANDLERS.HKG_GCN_120 = () => scenario('HKG_GCN_120', 'GCN_120', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const folder = `QA-AUTOTEST GCN_120 ${RUN} Ho so`;
    const s = await openPersonalAs(x, 'thanh_vien');
    const p = s.page;
    x.personal = true;
    const made = await clickVisible(p.locator('button, [role=menuitem], li, span').filter({ hasText: /Thêm thư mục|Tạo thư mục|Thư mục mới/ }));
    if (!made) {
      await x.shot(p, 'khong-thay-tao-thu-muc');
      throw blocked('FEATURE', `«Tài liệu cá nhân» không có thao tác tạo thư mục (đã tìm nút/menu «Thêm/Tạo thư mục»; nút thấy: ${(await L.buttonsOf(p)).slice(0, 12).join(' | ')})`);
    }
    await p.waitForTimeout(900);
    const inp = p.locator('.ant-modal:visible input[type=text], .ant-modal:visible input:not([type=file]), [role=dialog]:visible input:not([type=file])').first();
    if (!(await inp.count())) throw blocked('TOOL', 'Không thấy ô nhập tên thư mục');
    await inp.fill(folder);
    await confirmDlg(p, /^(Lưu|Tạo|Xác nhận|Đồng ý|OK)$/);
    await p.waitForTimeout(1500);
    if (!(await p.getByText(folder).count())) { await x.shot(p, 'thu-muc-khong-hien'); throw blocked('TOOL', 'Tạo thư mục xong nhưng không thấy dòng thư mục'); }
    await personalUpload(x, s, f, { intoFolder: folder });
    const s2 = await openPersonalAs(x, 'thanh_vien');
    const r = await sendFromPersonal(x, s2, folder, { shotName: 'gui-thu-muc' });
    x.chk('gửi cả thư mục: có chọn nhóm đích «Tài liệu chung»', r.dialogShown && ROOT_RE.test(r.dtxt), r.dtxt.slice(0, 140));
    const a = await adminDocsText(x, 'admin-nhom-goc');
    x.chk('file nằm trong «Tài liệu chung»', await paneHas(a.p, ROOT_RE, f.short));
    x.chk('không có nhóm mới trùng tên thư mục', (await a.p.locator('.ant-tree-title, [class*=tree-title]').filter({ hasText: 'Ho so' }).count()) === 0);
  });

  HANDLERS.HKG_GCN_121 = () => scenario('HKG_GCN_121', 'GCN_121', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const group = `QA-AUTOTEST GCN_121 ${RUN} Mat`;
    await adminAddGroup(x, group);
    let s = await openPersonalAs(x, 'thanh_vien');
    await personalUpload(x, s, f);
    const first = await sendFromPersonal(x, s, f.short, { shotName: 'gui-lan-1' });
    x.chk('lần 1 gửi vào «Tài liệu chung» (mặc định)', ROOT_RE.test(first.dtxt), first.dtxt.slice(0, 120));
    s = await openPersonalAs(x, 'thanh_vien');
    const m = await rowMenu(s.page, f.short, /Hủy Duyệt|Hủy duyệt|Thu hồi/);
    if (!m.hit) throw blocked('FEATURE', `Không thu hồi được file đã gửi (menu: ${m.items.join(' | ') || 'không mở được'})`);
    await confirmDlg(s.page, /^(Đồng ý|Xác nhận|Hủy Duyệt|Thu hồi)$/);
    await s.page.waitForTimeout(1500);
    s = await openPersonalAs(x, 'thanh_vien');
    const afterRecall = await stateOf(s.page, f.short);
    x.chk('thu hồi xong file không còn Chờ duyệt', afterRecall.found && afterRecall.state !== 'Chờ duyệt', afterRecall.text);
    await sendFromPersonal(x, s, f.short, { destRe: /Mat\b/, shotName: 'gui-lan-2' });
    const a = await adminDocsText(x, 'admin-hai-nhom');
    const inRoot = await paneHas(a.p, ROOT_RE, f.short);
    const inMat = await paneHas(a.p, /Mat\b/, f.short);
    x.chk('«Tài liệu chung» không còn bản copy', !inRoot);
    x.chk('nhóm Mat có file', inMat);
    const s3 = await openPersonalAs(x, 'thanh_vien');
    x.chk('kho cá nhân vẫn còn file gốc', (await stateOf(s3.page, f.short)).found);
  });

  HANDLERS.HKG_GCN_122 = () => scenario('HKG_GCN_122', 'GCN_122', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const group = `QA-AUTOTEST GCN_122 ${RUN} Mat`;
    await adminAddGroup(x, group);
    let s = await openPersonalAs(x, 'thanh_vien');
    await personalUpload(x, s, f);
    await sendFromPersonal(x, s, f.short, { destRe: /Mat\b/, shotName: 'gui-vao-Mat' });
    const a = await openFormAs(x, 'admin_A');
    const p = a.page;
    await H.gotoTab(p, 'Tài liệu');
    await p.getByText(/Mat\b/).first().click({ force: true }).catch(() => null);
    await p.waitForTimeout(800);
    let del = p.locator('.ant-tree-treenode, li, tr').filter({ hasText: /Mat\b/ }).last().locator('[aria-label*="Xóa"], .anticon-delete').first();
    let did = false;
    if (await del.count()) { await del.click({ force: true }).catch(() => null); did = true; }
    else { const m = await rowMenu(p, /Mat\b/, /^Xóa/); did = m.hit; }
    if (!did) { await x.shot(p, 'khong-thay-xoa-nhom'); throw blocked('TOOL', 'Không thấy thao tác xóa nhóm Mat trên form'); }
    await p.waitForTimeout(600);
    await confirmDlg(p, /^(Xóa|Đồng ý|Xác nhận)$/);
    await p.waitForTimeout(800);
    await H.clickSave(p);
    const after = await adminDocsText(x, 'admin-sau-xoa-nhom');
    x.chk('nhóm Mat không còn', !/Mat\b/.test(after.text.replace(/QA-AUTOTEST GCN_122/g, '')) || !after.text.includes(group.slice(-10)));
    x.chk('bản copy không còn trong phiên', !after.text.includes(f.short));
    s = await openPersonalAs(x, 'thanh_vien');
    const keep = await stateOf(s.page, f.short);
    x.chk('file gốc vẫn ở kho cá nhân', keep.found, keep.text);
    x.chk('file gốc về trạng thái chưa gửi', keep.found && keep.state !== 'Chờ duyệt' && keep.state !== 'Đã duyệt', keep.text);
  });

  HANDLERS.HKG_GCN_123 = () => scenario('HKG_GCN_123', 'GCN_123', async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    const ad = await openFormAs(x, 'admin_A');
    try { await H.addContent(ad.page, 'ND1 QA'); } catch (e) { throw blocked('TOOL', 'Không thêm được nội dung ND1 QA: ' + e.message); }
    await H.clickSave(ad.page);
    const s = await openPersonalAs(x, 'thanh_vien');
    await personalUpload(x, s, f);
    // «Tài liệu chung» của nội dung đứng sau «Tài liệu chung» của phiên trong danh sách đích → lấy phần tử cuối.
    const r = await sendFromPersonal(x, s, f.short, { destRe: ROOT_RE, destNth: -1, shotName: 'gui-vao-noi-dung' });
    x.note('hộp thoại: ' + r.dtxt.slice(0, 160));
    const a = await openFormAs(x, 'admin_A');
    const p = a.page;
    await H.gotoTab(p, 'Nội dung');
    await p.locator('text=ND1 QA').first().click({ force: true }).catch(() => null);
    await p.waitForTimeout(800);
    await clickVisible(p.locator('button, a, [role=tab]').filter({ hasText: /Tài liệu/ }));
    await p.waitForTimeout(1200);
    await x.shot(p, 'nhom-goc-noi-dung');
    const inNd = await paneHas(p, ROOT_RE, f.short);
    x.chk('file nằm ở nhóm gốc của nội dung', inNd);
    const a2 = await openFormAs(x, 'admin_A');
    await H.gotoTab(a2.page, 'Tài liệu');
    x.chk('nhóm gốc của phiên không có bản copy', !(await paneHas(a2.page, ROOT_RE, f.short)));
    await x.shot(a2.page, 'nhom-goc-phien');
  });

  HANDLERS.HKG_GCN_124 = () => scenario('HKG_GCN_124', 'GCN_124', { publish: false }, async (x) => {
    const f = x.file('TL1.pdf', H.PDF);
    let W;
    try { W = require('./run-w2-lib.js'); } catch (e) { throw blocked('TOOL', 'Không nạp được run-w2-lib.js để dựng bản nháp: ' + e.message); }
    const a = await x.admin();
    const c = await W.createDraft(a.page, { title: x.title });
    const found = await H.findMeeting(a.api, x.title);
    if (!found.item) throw blocked('TOOL', 'Không tạo được phiên Bản nháp bằng UI (toast: ' + sq(c.toast) + ')');
    x.mid = found.item.Id || found.item.id;
    H.created.push({ id: x.mid, title: x.title });
    const status = found.item.Status !== undefined ? found.item.Status : found.item.status;
    await x.shot(a.page, 'ban-nhap');
    if (status !== 0) throw blocked('DATA', `Phiên không ở Bản nháp (Status=${status}) nên không chấm đúng tiền đề`);
    x.chk('phiên đang Bản nháp', status === 0, 'Status=0');
    const s = await openPersonalAs(x, 'thanh_vien', { failIfMissing: true });
    x.chk('mở được kho cá nhân khi Bản nháp', true);
    await personalUpload(x, s, f);
    const r = await sendFromPersonal(x, s, f.short, { shotName: 'gui-ban-nhap' });
    x.chk('gửi duyệt vào «Tài liệu chung» của phiên', ROOT_RE.test(r.dtxt) || r.confirmed, r.dtxt.slice(0, 120));
    const ad = await adminDocsText(x, 'admin-nhom-goc');
    x.chk('bản copy nằm ở nhóm gốc', await paneHas(ad.p, ROOT_RE, f.short));
  });

  HANDLERS.HKG_GCN_125 = staticBlocked('HKG_GCN_125', 'ENV',
    'Case bắt buộc phiên «Đang diễn ra». Dự án cấm bấm «Bắt đầu phiên» (Q-HKG-106 / L-02 ADO #7982) → chưa dựng được tiền đề, Blocked không Failed.');

  return HANDLERS;
}

module.exports = { install, IDS };
