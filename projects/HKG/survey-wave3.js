/**
 * Khảo sát UI wave 3 (Màn chờ · Ủy quyền · Phòng họp điều hành) trên hệ iMeeting — trước blueprint wave 3 (K-04, R-38).
 * Dựng 1 phiên mới `QA-AUTOTEST W3KS <RUN_ID>` (Công bố thẳng qua API — D-25), bắt đầu sau ~5 phút.
 *  Phần W — màn chờ: thanh_vien ủy quyền cho nguoi_uy_quyen (chưa được mời) · nguoi_uy_quyen xem/Từ chối(hủy)/Đồng ý ·
 *           ho_tro Báo vắng (để trống → nhập lý do) rồi Xác nhận tham gia lại · quan_ly xem phía đơn vị · thu_ky xác nhận.
 *  Phần R — phòng: chu_tri thử Bắt đầu trước giờ → chờ qua giờ → Bắt đầu · mở Điều hành / Chỉnh sửa thời gian ·
 *           thêm diễn biến · ho_tro đăng ký phát biểu · chu_tri xem Thành phần tham dự / danh sách đăng ký.
 *  Cuối: admin hủy + xóa phiên qua API, đọc lại xác nhận đã mất (D-01/D-02).
 * Không đụng phiên/fixture khác. Log chỉ alias (D-04).
 *
 *   node projects/HKG/survey-wave3.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const OU_CODE = '00003.00001.00003'; // Phòng Công nghệ thông tin
const RUN_ID = new Date(Date.now() + 7 * 3600e3).toISOString().replace(/[-:T]/g, '').slice(0, 12);
const TITLE = `QA-AUTOTEST W3KS ${RUN_ID}`;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-wave3-luot3-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const loadAlias = (a) => { const c = ACC.find((l) => l.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
const isoNoZ = (d) => d.toISOString().slice(0, 19);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name.replace(/[^\w-]+/g, '_')}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

function snap(page) {
  return page.evaluate(() => {
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
    const txt = (e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim();
    const u = (a) => [...new Set(a.filter(Boolean))];
    const modal = [...document.querySelectorAll('.ant-modal-content,.ant-drawer-content,.ant-popover-inner,.ant-popconfirm')].filter(vis).pop();
    return {
      url: location.pathname + location.search,
      headings: u([...document.querySelectorAll('h1,h2,h3,h4,h5,.ant-drawer-title,.ant-modal-title,.ant-card-head-title')].filter(vis).map(txt)).slice(0, 15),
      buttons: u([...document.querySelectorAll('button,a.btn,[role=button],[role=menuitem],[role=tab]')].filter(vis).map(txt))
        .filter((b) => b.length < 70 && !/^(Đăng xuất|Đóng menu|Previous|Next|Today|Day|Week|Month|Year|Agenda)$/.test(b)).slice(0, 80),
      inputs: [...document.querySelectorAll('input,textarea,[contenteditable=true]')].filter(vis).map((e) => ({ tag: e.tagName.toLowerCase(), type: e.type || '', ph: e.placeholder || e.getAttribute('aria-placeholder') || '', val: (e.value || '').slice(0, 40), dis: !!e.disabled })).slice(0, 20),
      toasts: u([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.ant-form-item-explain-error')].filter(vis).map(txt)),
      modal: modal ? modal.innerText.replace(/\s+/g, ' ').slice(0, 900) : null,
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 1800),
    };
  });
}

async function login(browser, alias) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const a = loadAlias(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  return { ctx, page };
}

async function clickByText(page, re, scope = 'button, a, [role=button], [role=menuitem], [role=tab], li, .ant-select-item-option') {
  const loc = page.locator(scope).filter({ hasText: re });
  const n = await loc.count();
  for (let i = n - 1; i >= 0; i--) { // phần tử sau cùng thường là của modal đang mở
    const b = loc.nth(i);
    if (await b.isVisible().catch(() => false)) {
      const t = (await b.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
      await b.click().catch(() => null);
      return t || true;
    }
  }
  return null;
}

// Mở phiên: Trang chủ (thẻ phiên) → Lịch họp cá nhân → Lịch họp đơn vị
let MEETING_ID = null;
async function openMeeting(page, where = ['/admin', '/admin/scheduler', '/admin/scheduler-organization']) {
  if (MEETING_ID && where.length > 2) {
    await page.goto(BASE + '/admin/scheduler?meetingId=' + MEETING_ID, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
    await page.waitForTimeout(5000);
    if (/meetingId=/.test(page.url()) && (await page.getByText('W3KS').count())) return 'url-truc-tiep';
  }
  for (const r of where) {
    await page.goto(BASE + r, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
    await page.waitForTimeout(3000);
    let el = page.getByText(TITLE, { exact: false }).first();
    if (!(await el.count())) el = page.locator('.e-appointment').filter({ hasText: 'W3KS' }).first();
    if (await el.count()) { await el.click().catch(() => null); await page.waitForTimeout(4000); return r; }
  }
  return null;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), title: TITLE, runId: RUN_ID }, steps: [] };
  const log = async (who, step, page, extra = {}) => {
    const s = await snap(page);
    const row = { who, step, ...extra, url: s.url, headings: s.headings, buttons: s.buttons, inputs: s.inputs, toasts: s.toasts, modal: s.modal, text: s.text.slice(0, 700), shot: await shot(page, `${report.steps.length + 1}-${who}-${step}`) };
    report.steps.push(row);
    console.log('·', who, step, JSON.stringify(extra).slice(0, 120));
    return s;
  };

  // ───── Dựng phiên (admin, API) ─────
  const adm = await login(browser, 'admin_A');
  let bearer = null;
  adm.page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  await adm.page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await adm.page.waitForTimeout(3000);
  const api = (method, url, body) => adm.page.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer });

  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'quan_ly']) {
    const r = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(loadAlias(a).user));
    ids[a] = r.json && r.json.id;
  }
  const ous = ((await api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
  const ou = ous.find((o) => o.code === OU_CODE);
  const ouIds = new Set(ous.map((o) => o.id));
  // Xác định participantType của đơn vị: kiểu nào có participantId thuộc danh sách đơn vị (quan sát phiên demo)
  const list = await api('GET', `/odata/Meetings?$select=Id&$top=40`);
  let unitType = null;
  for (const m of (list.json && list.json.value) || []) {
    const cfg = (await api('GET', '/api/meeting-config/' + (m.Id || m.id))).json || {};
    const hit = (cfg.meetingAttendees || []).find((x) => ouIds.has(x.participantId));
    if (hit) { unitType = hit.participantType; break; }
  }
  report.lookup = { unitType, ouFound: !!ou, quanLyFound: !!ids.quan_ly, nguoiUyQuyenFound: !!ids.nguoi_uy_quyen };

  const demo = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST-FIX-QC')&$select=Id,Title`);
  report.templateFrom = demo.status + ' ' + JSON.stringify(demo.json && demo.json.value && demo.json.value.map((x) => x.Title || x.title)).slice(0, 120);
  const dc = await api('GET', '/api/meeting-config/' + (demo.json.value[0].Id || demo.json.value[0].id));
  if (!dc.json) throw new Error('meeting-config ' + dc.status + ' bearer=' + !!bearer + ' ids=' + JSON.stringify(Object.fromEntries(Object.entries(ids).map(([k, v]) => [k, !!v]))) + ' tmpl=' + report.templateFrom + ' ' + (dc.text || ''));
  const demoCfg = dc.json.meetingInformation;
  const from = new Date(Date.now() + 5 * 60e3);
  const to = new Date(from.getTime() + 60 * 60e3);
  const attendees = [['chu_tri', 4], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]].map(([a, t]) => ({ ParticipantType: t, ParticipantId: ids[a] }));
  if (unitType && ou) attendees.push({ ParticipantType: unitType, ParticipantId: ou.id });
  const body = {
    MeetingInformation: { Title: TITLE, TypeId: demoCfg.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: demoCfg.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST ND1 W3KS', From: isoNoZ(from), To: isoNoZ(new Date(from.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
    NewMeetingAttendees: attendees,
    UpdateType: 0,
  };
  const c = await api('POST', '/api/meeting-config/create-and-approve-publish', body);
  const found = await api('GET', `/odata/Meetings?$filter=Title eq '${TITLE}'&$select=Id,Status`);
  const meetingId = found.json && found.json.value && found.json.value[0] && (found.json.value[0].Id || found.json.value[0].id);
  report.create = { status: c.status, err: c.status >= 300 ? JSON.stringify(c.json || c.text).slice(0, 300) : null, found: !!meetingId, statusAfter: found.json && found.json.value && found.json.value[0] && (found.json.value[0].Status ?? found.json.value[0].status), from: isoNoZ(from) + 'Z' };
  if (!meetingId) throw new Error('Không dựng được phiên khảo sát: ' + JSON.stringify(report.create));
  MEETING_ID = meetingId;
  const readAtt = async () => ((await api('GET', '/api/meeting-config/' + meetingId)).json.meetingAttendees || []).map((x) => ({ type: x.participantType, who: Object.keys(ids).find((k) => ids[k] === x.participantId) || (x.participantId === (ou && ou.id) ? 'OU' : 'khác'), status: x.status, delegatedPath: x.delegatedPath ? 'có' : null, comment: x.comment ? 'có' : null }));
  report.attendees0 = await readAtt();

  // nút trong hộp thoại / ngăn kéo đang mở (theo role, không theo class)
  const dlgBtn = async (page, re) => {
    for (const sc of ['[role=dialog]', '.ant-drawer-content', '.ant-modal', '.ant-popover', '.ant-popconfirm']) {
      const loc = page.locator(sc).filter({ has: page.getByRole('button', { name: re }) }).last();
      if (await loc.count() && await loc.isVisible().catch(() => false)) {
        const b = loc.getByRole('button', { name: re }).last();
        await b.click().catch(() => null);
        return sc;
      }
    }
    return null;
  };
  const btn = async (page, re) => {
    const loc = page.getByRole('button', { name: re });
    for (let i = (await loc.count()) - 1; i >= 0; i--) {
      if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click().catch(() => null); return true; }
    }
    return false;
  };
  const att = async (label) => { report[label] = await readAtt(); console.log('  attendees', label, JSON.stringify(report[label].map((x) => x.who + ':' + x.status))); };

  try {
    // ───── W1 thanh_vien: ủy quyền ─────
    {
      const { ctx, page } = await login(browser, 'thanh_vien');
      await openMeeting(page);
      await btn(page, /Ủy quyền thay mặt/);
      await page.waitForTimeout(2500);
      await page.getByText(/Danh sách cá nhân\/đơn vị có thể ủy quyền/).last().click().catch(() => null);
      await page.waitForTimeout(2500);
      await log('thanh_vien', 'uq-mo-danh-sach', page);
      const s = page.locator('.ant-drawer-content input[type=search], [role=dialog] input[type=search]').last();
      if (await s.count()) { await s.fill('QA-AUTOTEST'); await s.press('Enter'); await page.waitForTimeout(3000); }
      await log('thanh_vien', 'uq-tim-QA-AUTOTEST', page);
      const cand = page.locator('.ant-drawer-content, [role=dialog]').last().getByText(/QA-AUTOTEST Người được ủy quyền/).first();
      const hasCand = await cand.count();
      if (hasCand) { await cand.click().catch(() => null); await page.waitForTimeout(1500); }
      const chk = page.locator('.ant-drawer-content .ant-checkbox-input, .ant-drawer-content input[type=checkbox]').first();
      await log('thanh_vien', 'uq-chon', page, { hasCand, checkboxes: await page.locator('.ant-drawer-content input[type=checkbox]').count() });
      await dlgBtn(page, /^Lưu$/);
      await page.waitForTimeout(3500);
      await log('thanh_vien', 'uq-sau-luu', page);
      await ctx.close();
    }
    await att('attAfterDelegate');

    // ───── W2 nguoi_uy_quyen ─────
    {
      const { ctx, page } = await login(browser, 'nguoi_uy_quyen');
      await log('nguoi_uy_quyen', 'trang-chu', page);
      const where = await openMeeting(page, ['/admin', '/admin/scheduler', 'x']);
      await log('nguoi_uy_quyen', 'man-cho', page, { openedFrom: where });
      if (where) {
        await btn(page, /Từ chối/);
        await page.waitForTimeout(2000);
        await log('nguoi_uy_quyen', 'tu-choi-popup', page);
        await dlgBtn(page, /^(Gửi|Xác nhận|Lưu)$/);
        await page.waitForTimeout(1500);
        await log('nguoi_uy_quyen', 'tu-choi-de-trong', page);
        await dlgBtn(page, /^(Hủy|Huỷ|Đóng)$/);
        await page.keyboard.press('Escape').catch(() => null);
        await page.waitForTimeout(1000);
        await btn(page, /Đồng ý/);
        await page.waitForTimeout(2000);
        await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Lưu)$/);
        await page.waitForTimeout(3000);
        await log('nguoi_uy_quyen', 'sau-dong-y', page);
      }
      await ctx.close();
    }
    await att('attAfterAccept');

    // ───── W4 ho_tro: Báo vắng (để trống → nhập) rồi Xác nhận tham gia ─────
    {
      const { ctx, page } = await login(browser, 'ho_tro');
      await openMeeting(page);
      await btn(page, /^Báo vắng$/);
      await page.waitForTimeout(2000);
      await dlgBtn(page, /^Gửi$/);
      await page.waitForTimeout(1500);
      await log('ho_tro', 'bv-de-trong', page);
      const ta = page.locator('[role=dialog] textarea, .ant-modal textarea').last();
      await ta.fill('   ').catch(() => null);
      await dlgBtn(page, /^Gửi$/);
      await page.waitForTimeout(1500);
      await log('ho_tro', 'bv-toan-khoang-trang', page);
      await ta.fill('QA-AUTOTEST lý do vắng W3KS').catch(() => null);
      await dlgBtn(page, /^Gửi$/);
      await page.waitForTimeout(3500);
      await log('ho_tro', 'bv-sau-gui', page);
      await ctx.close();
    }
    await att('attAfterAbsence');
    {
      const { ctx, page } = await login(browser, 'ho_tro');
      await openMeeting(page);
      await log('ho_tro', 'man-cho-sau-bao-vang', page);
      await btn(page, /^Xác nhận tham gia$/);
      await page.waitForTimeout(1500);
      await log('ho_tro', 'xac-nhan-lai-popup', page);
      await dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/);
      await page.waitForTimeout(3000);
      await log('ho_tro', 'sau-xac-nhan-lai', page);
      await ctx.close();
    }
    await att('attAfterReconfirm');

    // ───── W5 quan_ly ─────
    {
      const { ctx, page } = await login(browser, 'quan_ly');
      for (const r of ['/admin/scheduler-organization', '/admin/scheduler']) {
        await page.goto(BASE + r, { waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(3500);
        await log('quan_ly', 'route' + r.replace(/\//g, '-'), page, { hasW3: (await page.getByText('W3KS').count()) > 0 });
      }
      await ctx.close();
    }

    // ───── R1 chu_tri ─────
    const ct = await login(browser, 'chu_tri');
    {
      const page = ct.page;
      await openMeeting(page);
      await btn(page, /^Xác nhận tham gia$/);
      await page.waitForTimeout(1500);
      await dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/);
      await page.waitForTimeout(2500);
      await btn(page, /Tham gia phiên họp/);
      await page.waitForTimeout(6000);
      const early = from.getTime() - Date.now();
      await btn(page, /Bắt đầu phiên họp/);
      await page.waitForTimeout(900);
      await log('chu_tri', 'bat-dau-truoc-gio-ngay-sau-bam', page, { msToStart: early });
      await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/);
      await page.waitForTimeout(2500);
      await log('chu_tri', 'bat-dau-truoc-gio-ket-qua', page);
      report.statusAfterEarly = (await api('GET', '/api/meeting-config/' + meetingId)).json.meetingInformation.status;
      const wait = from.getTime() - Date.now() + 40e3;
      if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's'); await sleep(wait); }
      await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(6000);
      if (report.statusAfterEarly !== 2) {
        await btn(page, /Bắt đầu phiên họp/);
        await page.waitForTimeout(900);
        await log('chu_tri', 'bat-dau-dung-gio-ngay-sau-bam', page);
        await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/);
        await page.waitForTimeout(4000);
        await log('chu_tri', 'bat-dau-dung-gio-ket-qua', page);
      }
      report.statusAfterStart = (await api('GET', '/api/meeting-config/' + meetingId)).json.meetingInformation.status;
      // bánh răng cạnh giờ trong panel Điều hành = chỉnh sửa thời gian?
      const cog = page.locator('.anticon-setting').first();
      if (await cog.count()) { await cog.click().catch(() => null); await page.waitForTimeout(2000); }
      await log('chu_tri', 'banh-rang-gio', page, { hasCog: await page.locator('.anticon-setting').count() });
      await page.keyboard.press('Escape').catch(() => null);
      await dlgBtn(page, /^(Hủy|Huỷ|Đóng)$/);
      await page.waitForTimeout(1500);
      const box = page.locator('textarea, [contenteditable=true]').first();
      const hasBox = await box.count();
      if (hasBox) { await box.click().catch(() => null); await page.keyboard.type('QA-AUTOTEST diễn biến W3KS'); await page.keyboard.press('Enter'); await page.waitForTimeout(3000); }
      await log('chu_tri', 'sau-them-dien-bien', page, { hasBox });
    }

    // ───── R2 ho_tro: vào phòng, đăng ký phát biểu ─────
    {
      const { ctx, page } = await login(browser, 'ho_tro');
      await openMeeting(page);
      await btn(page, /Tham gia phiên họp/);
      await page.waitForTimeout(6000);
      await log('ho_tro', 'phong-hop', page);
      const box = page.locator('textarea, input[placeholder*="phát biểu" i], [contenteditable=true]').first();
      const hasBox = await box.count();
      if (hasBox) { await box.click().catch(() => null); await page.keyboard.type('QA-AUTOTEST đăng ký phát biểu W3KS'); await page.keyboard.press('Enter'); await page.waitForTimeout(3000); }
      await log('ho_tro', 'sau-dang-ky-phat-bieu', page, { hasBox });
      await ctx.close();
    }

    // ───── R3 chu_tri: thanh công cụ đáy — mở từng icon, chụp ─────
    {
      const page = ct.page;
      await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(6000);
      await log('chu_tri', 'phong-sau-dang-ky', page);
      const icons = page.locator('footer button, [class*=footer] button, [class*=toolbar] button');
      const n = await icons.count();
      report.toolbarCount = n;
      for (let i = 0; i < Math.min(n, 9); i++) {
        const b = icons.nth(i);
        const label = ((await b.innerText().catch(() => '')) || (await b.getAttribute('aria-label')) || '').trim();
        if (/Rời|thoát/i.test(label) || i === n - 1) continue; // không bấm Rời phòng
        await b.click().catch(() => null);
        await page.waitForTimeout(2200);
        await log('chu_tri', 'icon-' + i + '-' + (label || 'khong-nhan'), page);
      }
      await ct.ctx.close();
    }
  } finally {
    // ───── Dọn (D-01/D-02) ─────
    const steps = [];
    let d = await api('POST', '/api/meeting-config/deletes', [meetingId]);
    steps.push('deletes:' + d.status);
    if (d.status >= 300) {
      const cc = await api('PUT', `/api/meeting-config/${meetingId}/cancel-request-publish`, {});
      steps.push('cancel:' + cc.status);
      d = await api('POST', '/api/meeting-config/deletes', [meetingId]);
      steps.push('deletes:' + d.status);
    }
    const left = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST W3KS ${RUN_ID}')&$select=Id`);
    report.cleanup = { steps, left: ((left.json && left.json.value) || []).length };
    report.cleanup.verdict = report.cleanup.left === 0 ? 'sạch' : 'CLEANUP_FAILED';
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
    console.log(OUT, JSON.stringify(report.cleanup));
    await browser.close();
  }
})().catch((e) => {
  console.error(String(e && e.stack || e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>'));
  process.exit(1);
});
