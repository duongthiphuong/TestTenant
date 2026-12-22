/**
 * Bộ dụng cụ chạy case wave 3 (HKG · iMeeting) — dùng chung cho run-wave3-uq.js / -dh.js / -db.js / -mc-low.js.
 * Dựng phiên bằng API admin (giờ VN), ghi kết quả + bằng chứng, dọn + verify từng phiên (D-01/D-02). Log chỉ alias (D-04).
 *   ONLY=HKG_UQ_01,HKG_UQ_02 node …  → chỉ chạy vài case.
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');

const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');

function init(name) {
  const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const OUT = path.join(__dirname, 'results', `wave3-${name}${process.env.ONLY ? '-rerun' : ''}-${STAMP}`);
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
  const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
  const results = [], created = [], CLEAN = [];
  let commit = null;
  try { commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8' }).trim(); } catch { commit = null; }
  const FP = {
    url: L.BASE,
    runId: L.RUN_ID,
    started: new Date().toISOString(),
    accounts: ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'nguoi_duyet_tl', 'quan_ly'],
    bundle: null,
    commit: commit || null,
  };
  const S = { adm: null, ids: {}, tpl: null, ou: null, browser: null };
  const save = () => fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN }, null, 2), 'utf8');
  const want = (...a) => !ONLY || a.some((i) => ONLY.has(i));
  const has = (id) => results.some((r) => r.id === id);

  const k = {
    L, OUT, S, san, results, want, has, save,
    rec(id, status, o = {}) {
      results.push({ id, status, ...o, actual: san(o.actual), time: new Date().toISOString() });
      console.log(`[${status}] ${id} — ${san(o.summary || '').slice(0, 170)}`);
      save();
    },
    async shot(page, id, name) {
      const dir = path.join(OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true });
      const p = path.join(dir, `${id}__${name}.png`); await page.screenshot({ path: p }).catch(() => null);
      return path.relative(OUT, p).replace(/\\/g, '/');
    },
    text: async (page) => san(await L.bodyText(page)),
    sched: (id) => `${L.BASE}/admin/meetings/scheduler?meetingId=${id}`,
    async openWait(page, id, join = false) { await page.goto(k.sched(id) + (join ? '&join=1' : ''), { waitUntil: 'domcontentloaded', timeout: 60000, timeout: 60000 }).catch(() => null); await page.waitForTimeout(3500); },
    async block(page) { const t = await k.text(page); const i = t.indexOf('Thông tin người tham dự'); const j = t.indexOf('Nội dung phiên họp', i); return i < 0 ? '(không thấy khối)' : t.slice(i, j > i ? j : i + 400); },
    async infoBlock(page) { const t = await k.text(page); const i = t.indexOf('Thông tin phiên họp'); const j = t.indexOf('Thông tin người tham dự', i); return i < 0 ? '' : t.slice(i, j > i ? j : i + 500); },
    async btnsOf(page) { return (await L.buttonsOf(page)).filter((b) => /Xác nhận tham gia|Ủy quyền thay mặt|Ủy quyền đại diện|Chỉnh sửa người thay mặt|Báo vắng|Tham gia phiên họp|Đồng ý ủy quyền|Từ chối ủy quyền/.test(b)); },
    async counters(page) {
      const t = await k.text(page);
      const m = t.match(/Tổng:\s*(\d+)\s*(?:Tham gia|Đã điểm danh):\s*(\d+)\/(\d+)\s*Vắng mặt:\s*(\d+)\/(\d+)\s*Chưa (?:phản hồi|điểm danh):\s*(\d+)\/(\d+)/);
      return m ? { tong: +m[1], dat: +m[2], vang: +m[4], chua: +m[6] } : null;
    },
    toast: (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.ant-form-item-explain-error')].map((e) => e.innerText.trim()).filter(Boolean).join(' | ')).then(san),
    async dialogText(page) { return san(await page.evaluate(() => { const els = [...document.querySelectorAll('.ant-modal-confirm,.ant-popconfirm,.ant-popover-inner,.ant-modal-content,.ant-drawer-right')].filter((e) => (e.offsetParent !== null || e.getClientRects().length) && (e.innerText || '').trim().length > 0); const e = els.filter((x) => (x.innerText || '').length < 600).pop() || els[els.length - 1]; return e ? e.innerText.replace(/s+/g, ' ').slice(0, 400) : ''; })); },
    async openParticipants(page) { await page.getByText('Thành phần tham dự').first().click().catch(() => null); await page.waitForTimeout(2500); },
    async sendAbsence(page, reason, { confirm = false } = {}) {
      await L.waitClick(page, /Báo vắng/); await page.waitForTimeout(1500);
      if (confirm) { await L.waitClick(page, /^Đồng ý$/, 4000); await page.waitForTimeout(1500); }
      const ta = page.locator('textarea:visible').last();
      if (reason != null && await ta.count()) await ta.fill(reason);
      await L.dlgBtn(page, /^Gửi$/); await page.waitForTimeout(2500);
    },
    /** Mở ngăn kéo ủy quyền, tìm và chọn một người (theo tên) — trả true nếu bấm được nút chọn. */
    async openDelegate(page) { await L.waitClick(page, /Ủy quyền thay mặt|Chỉnh sửa người thay mặt tôi|Ủy quyền đại diện/); await page.waitForTimeout(2200); },
    async searchDelegate(page, kw) {
      const s = page.locator('input[placeholder="Tìm kiếm theo tên"]').last();
      if (await s.count()) { await s.fill(kw); await s.press('Enter'); await page.waitForTimeout(2500); }
    },
    async expandCandidates(page) {
      const dr = page.locator('.ant-drawer-right').last();
      const vis = await dr.getByText(/QA-AUTOTEST|Không có dữ liệu/).first().isVisible().catch(() => false);
      if (!vis) { await dr.getByText(/Danh sách cá nhân/).first().click().catch(() => null); await page.waitForTimeout(2000); }
    },
    async pickCandidate(page, nameRe) {
      const cnt = async () => { const t = await page.locator('.ant-drawer-right').last().innerText().catch(() => ''); return +((t.match(/Đã ủy quyền\s*(\d+)/) || [])[1] || 0); };
      const before = await cnt();
      await page.evaluate((src) => {
        const re = new RegExp(src, 'u');
        const el = [...document.querySelectorAll('.ant-drawer-right *')].filter((e) => e.children.length === 0 && re.test(e.textContent.normalize('NFC'))).pop();
        let n = el; for (let i = 0; i < 8 && n; i++) { const b = n.querySelectorAll && n.querySelectorAll('button'); if (b && b.length) { if (b.length === 1) b[0].click(); return; } n = n.parentElement; }
      }, nameRe.source.normalize('NFC'));
      for (let i = 0; i < 10; i++) { await page.waitForTimeout(500); if ((await cnt()) !== before) return true; }
      return false; // true = số «Đã ủy quyền» đổi sau khi bấm (thêm hoặc bỏ)
    },
    async delegateTo(page, nameRe = /QA-AUTOTEST Người được ủy quyền/, kw = 'QA-AUTOTEST Người được') {
      await k.openDelegate(page); await k.searchDelegate(page, kw); await k.expandCandidates(page);
      const ok = await k.pickCandidate(page, nameRe);
      await L.waitClick(page, /^Lưu$/); await page.waitForTimeout(3000); return ok;
    },
    async openFromCalendar(np, title) {
      await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 }); await np.waitForTimeout(3500);
      const n = await np.locator('.e-appointment').count();
      const ev = np.locator('.e-appointment').filter({ hasText: title }).first();
      if (!(await ev.count())) return { opened: false, n };
      const cls = (await ev.getAttribute('class')) || '';
      await ev.dblclick().catch(() => null); await np.waitForTimeout(4000);
      return { opened: /meetingId=/.test(np.url()) && (await k.text(np)).includes(title), n, delegated: /cal-event-delegated/.test(cls), url: np.url().replace(L.BASE, '') };
    },
    async onCalendar(alias, title) { return k.as(alias, async (np) => { await np.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded', timeout: 60000 }); await np.waitForTimeout(3500); return (await np.locator('.e-appointment').filter({ hasText: title }).count()) > 0; }); },
    async bellText(page) { await page.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded', timeout: 60000 }); await page.waitForTimeout(2500); await page.locator('button:has(.anticon-bell)').first().click().catch(() => null); await page.waitForTimeout(3000); return k.text(page); },
    fails: (c) => Object.entries(c).filter(([, v]) => !v).map(([kk]) => kk).join(','),
    grade(id, c, okMsg, extra = {}) { const ok = Object.values(c).every(Boolean); k.rec(id, ok ? 'PASS' : 'FAIL', { summary: ok ? okMsg : 'Lệch: ' + k.fails(c), checks: c, ...extra }); },
    async ensureEv(id, name = 'trang') {
      try {
        const page = (S.adm && S.adm.page) || null;
        if (!page) return [];
        const ev = await k.shot(page, id, name);
        return ev ? [ev] : [];
      } catch { return []; }
    },
    tool: async (id, e) => {
      const evidence = await k.ensureEv(id, 'loi');
      k.rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'Lỗi chạy: ' + san(e.message).slice(0, 140), evidence });
    },
    note: (id, summary, extra = {}) => k.rec(id, 'RECORDED', { summary, ...extra }),
    blocked: async (id, cause, summary, extra = {}) => {
      const evidence = extra.evidence || await k.ensureEv(id, 'chan');
      k.rec(id, 'BLOCKED', { blockedCause: cause, summary, ...extra, evidence });
    },
    notRun: (id, summary) => k.rec(id, 'NOT_RUN', { summary }),
    /** Chạy một nhóm case: bỏ qua nếu không có id nào được chọn; lỗi → BLOCKED TOOL cho id chưa có kết quả. */
    async run(ids, fn) {
      if (!want(...ids)) return;
      try { await fn(); } catch (e) {
        console.error('  lỗi nhóm', ids[0], san(e.message).split('\n')[0].slice(0, 160));
        for (const id of ids) if (want(id) && !has(id)) await k.tool(id, e);
      }
    },
    async as(alias, fn) { const s = await L.login(S.browser, alias); try { return await fn(s.page, s); } finally { await s.ctx.close().catch(() => null); } },
    async start() {
      S.browser = await L.chromium.launch({ headless: true });
      S.adm = await L.login(S.browser, 'admin_A');
      FP.bundle = await S.adm.page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /assets\/app-/.test(s)) || null).catch(() => null);
      for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'nguoi_duyet_tl', 'quan_ly']) S.ids[a] = ((await S.adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
      S.tpl = await L.findTemplate(S.adm);
      const ouRes = await S.adm.api('GET', '/api/identity/organization-units/all');
      const ouItems = (ouRes.json && (ouRes.json.items || ouRes.json.value)) || [];
      S.ou = ouItems.find((o) => o.code === L.OU_CODE) || ouItems[0];
      if (!S.ou) throw new Error('DATA: không có đơn vị tổ chức');
      if (S.ou.code !== L.OU_CODE) console.log('Đơn vị cấu hình', L.OU_CODE, 'không còn; seed dùng', S.ou.code);
      k.withUnit = { unit: { type: 2, id: S.ou.id } };
      save();
      return k;
    },
    team: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'],
    async seed(tag, o = {}) {
      const m = await L.seedMeeting(S.adm, S.ids, S.tpl, { tag, tomorrow: { hh: 9 }, durMin: 120, attendees: k.team, ...o });
      created.push({ id: m.id, title: m.title }); return m;
    },
    async drop(m) {
      const r = await L.cleanupMeeting(S.adm, m.id, m.title);
      CLEAN.push({ title: m.title.replace(/\s\d{12}$/, ' <RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
      const i = created.findIndex((x) => x.id === m.id); if (i >= 0) created.splice(i, 1); save();
    },
    /** Dựng phòng đã Đang diễn ra: mọi vai trò cần dùng đã đăng nhập + xác nhận; chu_tri đã bắt đầu. */
    async room(tag, { roles = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], attendees, startInMin = 3, durMin = 120, confirm = roles, unit = null, before = null, startDouble = false, locationId = null, contents = 1 } = {}) {
      const m = await k.seed(tag, { attendees: attendees || roles.filter((r) => ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'].includes(r)), startInMin, durMin, tomorrow: null, unit, locationId, contents });
      const pages = {}, sessions = {};
      for (const a of roles) {
        sessions[a] = await L.login(S.browser, a); pages[a] = sessions[a].page;
        await pages[a].goto(k.sched(m.id), { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null); await pages[a].waitForTimeout(3000);
        if (confirm.includes(a)) { await L.waitClick(pages[a], /Xác nhận tham gia/); await pages[a].waitForTimeout(1500); }
      }
      if (before) await before({ m, pages, sessions });
      const ct = pages.chu_tri;
      await L.waitClick(ct, /Tham gia phiên họp/); await ct.waitForTimeout(3000);
      const w = m.realStart.getTime() - Date.now() + 20e3; if (w > 0) { console.log(`  [${tag}] chờ ${Math.round(w / 1000)}s tới giờ bắt đầu`); await L.sleep(w); }
      if (startDouble) { await ct.getByRole('button', { name: /Bắt đầu phiên họp/ }).first().dblclick().catch(() => null); } else await L.waitClick(ct, /Bắt đầu phiên họp/);
      await ct.waitForTimeout(3000);
      const status = (await S.adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status;
      const R = { m, pages, sessions, status, ok: status === 2,
        async join(a) { const p = pages[a]; await p.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null); await p.waitForTimeout(3500); const j = await L.waitClick(p, /Tham gia phiên họp/); await p.waitForTimeout(5000); return j && /join=1/.test(p.url()); },
        async close() { for (const s of Object.values(sessions)) await s.ctx.close().catch(() => null); } };
      return R;
    },
    // ── trong phòng ──
    editor: (p) => p.locator('[contenteditable=true]').last(),
    async dbSend(p, text, who = 'ct') {
      await k.editor(p).click(); await p.keyboard.type(text);
      const b = who === 'ct' ? p.getByRole('button', { name: /Gửi diễn biến/ }) : p.locator('button:has(.anticon-send)').last();
      if (await b.count()) await b.last().click().catch(() => null); else await p.keyboard.press('Enter');
      await p.waitForTimeout(2200);
    },
    feed: (p) => p.evaluate(() => { const c = [...document.querySelectorAll('*')].filter((e) => e.children.length > 0 && /^Diễn biến\s*\d{1,2}\/\d{1,2}/.test((e.innerText || '').trim()) && !/Điểm danh\/Chưa điểm danh|Danh sách đăng ký phát biểu/.test(e.innerText)); const n = c.sort((a, b) => b.innerText.length - a.innerText.length)[0]; return n ? n.innerText.replace(/\s+/g, ' ') : ''; }).then(san),
    refresh: async (p) => { await p.getByRole('button', { name: /Làm mới diễn biến/ }).first().click().catch(() => null); await p.waitForTimeout(2000); },
    async finish() {
      for (const m of [...created]) await k.drop(m);
      const sw = await S.adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${L.RUN_ID}')&$select=Id`);
      CLEAN.push({ sweepSauCung: ((sw.json && sw.json.value) || []).length, left: ((sw.json && sw.json.value) || []).length });
      FP.finished = new Date().toISOString(); save(); await S.browser.close();
      console.log(OUT); console.table(results.map((r) => ({ id: r.id, status: r.status, cause: r.blockedCause || '' }))); console.log(JSON.stringify(CLEAN).slice(0, 900));
    },
    async crash(e) {
      console.error(san(e && e.stack || e));
      try { for (const m of [...created]) await k.drop(m); } catch (x) { console.error('cleanup lỗi', san(x.message)); }
      save(); process.exit(1);
    },
  };
  return k;
}
module.exports = { init, san };
