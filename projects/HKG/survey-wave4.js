/**
 * Khảo sát UI wave 4 (Tài liệu: form phiên · panel Quản trị · màn chờ / phòng họp) trên hệ iMeeting — trước khi sinh TC
 * wave 4 (QA chọn «khảo sát trước» ở §13 blueprint_wave4). Chế độ dò (--discover): KHÔNG chấm PASS/FAIL.
 * Dựng 1 phiên `QA-AUTOTEST W4KS <RUN_ID>` (Công bố thẳng qua API — D-25).
 *  F — admin_A: form Thêm mới → tab Tài liệu (chỉ đọc) · form Sửa phiên W4KS → tab Tài liệu: nhãn, công tắc, `accept` của
 *      ô chọn file, Thêm chủ đề, tải 1 PDF nhỏ + 1 file 0 byte, popup nhóm / popup sửa tài liệu (mở rồi đóng), Lưu.
 *      Ghi method + đường dẫn + status của request ghi (không ghi body) để biết API tài liệu.
 *  W1 — thanh_vien: màn chờ → mục Tài liệu phiên họp · Tài liệu cá nhân (đọc `accept`, nút) → Xác nhận khi phiên còn Công bố.
 *  P — chu_tri: panel Quản trị (?administrationMeetingId=) tab Tài liệu / Thành phần tham dự.
 *  R — chu_tri Xác nhận → Tham gia → chờ qua Giờ bắt đầu (phiên đặt +5 phút) → Bắt đầu phiên họp (CHAY_XN wave 3);
 *      thanh_vien rồi chu_tri vào phòng, mở từng icon thanh công cụ đáy (trừ Rời phòng). Không thêm ghi chú / tài liệu cá nhân.
 *  Cuối: hủy + xóa phiên qua API, đọc lại; dò «W4KS» ở Thư viện tài liệu của admin_A và thanh_vien (D-01/D-02).
 * Dữ liệu tải lên là dữ liệu thăm dò tự sinh (K-02). Log chỉ alias (D-04).
 *
 *   node projects/HKG/survey-wave4.js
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
const RUN_ID = new Date(Date.now() + 7 * 3600e3).toISOString().replace(/[-:T]/g, '').slice(0, 12);
const TITLE = `QA-AUTOTEST W4KS ${RUN_ID}`;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `survey-wave4-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

const ACC_FILE = path.join(__dirname, 'account.md');
if (!fs.existsSync(ACC_FILE)) { console.error('Thiếu projects/HKG/account.md — dừng (run-tc Phase 0).'); process.exit(2); }
const ACC = fs.readFileSync(ACC_FILE, 'utf8').split('\n');
const loadAlias = (a) => {
  const line = ACC.find((l) => l.includes('`' + a + '`'));
  if (!line) throw new Error('account.md thiếu alias ' + a);
  const c = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') };
};
const isoNoZ = (d) => d.toISOString().slice(0, 19);

const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
const FILES = {
  pdf: { name: `QA-AUTOTEST W4KS TL1.pdf`, mimeType: 'application/pdf', buffer: PDF },
  empty: { name: `QA-AUTOTEST W4KS rong.pdf`, mimeType: 'application/pdf', buffer: Buffer.alloc(0) },
};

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
    const modal = [...document.querySelectorAll('.ant-modal-container,.ant-modal-content,.ant-drawer-content,.ant-popover-inner,.ant-popconfirm')].filter(vis).pop();
    return {
      url: location.pathname + location.search,
      headings: u([...document.querySelectorAll('h1,h2,h3,h4,h5,.ant-drawer-title,.ant-modal-title,.ant-card-head-title')].filter(vis).map(txt)).slice(0, 15),
      tabs: u([...document.querySelectorAll('.ant-tabs-tab')].filter(vis).map((t) => txt(t) + (t.classList.contains('ant-tabs-tab-active') ? ' *' : ''))),
      buttons: u([...document.querySelectorAll('button,a.btn,[role=button],[role=menuitem],[role=tab]')].filter(vis).map(txt))
        .filter((b) => b.length < 70 && !/^(Đăng xuất|Đóng menu|Previous|Next|Today|Day|Week|Month|Year|Agenda)$/.test(b)).slice(0, 90),
      iconButtons: u([...document.querySelectorAll('button')].filter(vis).filter((b) => !b.innerText.trim()).map((b) => b.getAttribute('aria-label') || b.title || (b.querySelector('[class*=anticon]') || {}).className || '')).slice(0, 40),
      inputs: [...document.querySelectorAll('input,textarea,[contenteditable=true]')].filter((e) => vis(e) || e.type === 'file').map((e) => ({ tag: e.tagName.toLowerCase(), type: e.type || '', ph: e.placeholder || e.getAttribute('aria-placeholder') || '', accept: e.getAttribute('accept'), multiple: e.multiple || null, maxlength: e.getAttribute('maxlength'), dis: !!e.disabled })).slice(0, 30),
      switches: [...document.querySelectorAll('.ant-switch')].filter(vis).map((s) => {
        const fi = s.closest('.ant-form-item, .ant-row, div');
        return { on: s.classList.contains('ant-switch-checked'), dis: s.classList.contains('ant-switch-disabled'), near: fi ? fi.innerText.replace(/\s+/g, ' ').trim().slice(0, 80) : null };
      }),
      formItems: [...document.querySelectorAll('.ant-form-item')].filter(vis).map((fi) => {
        const lab = fi.querySelector('.ant-form-item-label label');
        return lab ? (lab.classList.contains('ant-form-item-required') ? '* ' : '') + lab.innerText.trim() : null;
      }).filter(Boolean).slice(0, 40),
      tableHead: u([...document.querySelectorAll('.ant-table-thead th')].filter(vis).map(txt)),
      toasts: u([...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert],.ant-form-item-explain-error')].filter(vis).map(txt)),
      modal: modal ? modal.innerText.replace(/\s+/g, ' ').slice(0, 900) : null,
      text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 2000),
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

// So theo chữ hiển thị: tên truy cập của nút có icon kèm aria-label icon («user Xác nhận tham gia») nên `^…$` theo role bị trượt.
const btn = async (page, re, scope = page) => {
  const loc = scope.locator('button').filter({ hasText: re });
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click().catch(() => null); return true; }
  }
  return false;
};
const clickText = async (page, re, sel = 'button, a, [role=button], [role=menuitem], [role=tab], li, .ant-menu-item, span') => {
  const loc = page.locator(sel).filter({ hasText: re });
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click().catch(() => null); return true; }
  }
  return false;
};
const closeOverlay = async (page) => {
  await btn(page, /^(Hủy|Huỷ|Đóng)$/).catch(() => null);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(1200);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Modal lồng nhau (form phiên chứa popup) — chọn đúng modal theo chữ bên trong, không lấy «modal cuối».
// Ant Design bản trên site dùng `.ant-modal-container`, không có `.ant-modal-content`.
const modalBtn = async (page, hasText, re, hasNotText) => {
  const m = page.locator('[role=dialog].ant-modal').filter(hasNotText ? { hasText, hasNotText } : { hasText }).last();
  if (!(await m.count()) || !(await m.isVisible().catch(() => false))) return false;
  const b = m.locator('.ant-modal-footer button, button').filter({ hasText: re }).last();
  if (!(await b.count())) return false;
  await b.click().catch(() => null);
  return true;
};
const dlgBtn = async (page, re) => {
  for (const sc of ['.ant-modal-confirm', '[role=dialog]', '.ant-drawer-content', '.ant-popover', '.ant-popconfirm']) {
    const loc = page.locator(sc).filter({ has: page.locator('button').filter({ hasText: re }) }).last();
    if (await loc.count() && await loc.isVisible().catch(() => false)) {
      await loc.locator('button').filter({ hasText: re }).last().click().catch(() => null);
      return sc;
    }
  }
  return null;
};
// Thanh công cụ đáy phòng họp: nút chỉ có icon, nằm sát mép dưới viewport (survey-room-toolbar.js).
const tagToolbar = (page) => page.evaluate(() => {
  const bs = [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return r.top > 820 && r.width > 0 && !(b.innerText || '').trim(); });
  bs.forEach((b, i) => b.setAttribute('data-qa-tool', String(i)));
  return bs.length;
});

let MEETING_ID = null;
async function openMeeting(page) {
  await page.goto(BASE + '/admin/scheduler?meetingId=' + MEETING_ID, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
  await page.waitForTimeout(5000);
  if (await page.getByText('W4KS').count()) return 'url-truc-tiep';
  for (const r of ['/admin', '/admin/scheduler']) {
    await page.goto(BASE + r, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
    await page.waitForTimeout(3000);
    const el = page.getByText(TITLE, { exact: false }).first();
    if (await el.count()) { await el.click().catch(() => null); await page.waitForTimeout(4000); return r; }
  }
  return null;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), title: TITLE, runId: RUN_ID, bundle: null }, steps: [], writes: [] };
  const log = async (who, step, page, extra = {}) => {
    const s = await snap(page).catch((e) => ({ err: String(e).slice(0, 200) }));
    report.steps.push({ who, step, ...extra, ...s, text: (s.text || '').slice(0, 900), shot: await shot(page, `${report.steps.length + 1}-${who}-${step}`) });
    console.log('·', who, step, JSON.stringify(extra).slice(0, 120));
    return s;
  };
  const watchWrites = (page, who) => page.on('response', (r) => {
    const m = r.request().method();
    if (m !== 'GET' && /\/api\/|\/odata\//.test(r.url())) report.writes.push({ who, method: m, path: new URL(r.url()).pathname, status: r.status() });
  });

  // ───── Dựng phiên (admin, API) ─────
  const adm = await login(browser, 'admin_A');
  report.fingerprint.bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  let bearer = null;
  adm.page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  watchWrites(adm.page, 'admin_A');
  await adm.page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await adm.page.waitForTimeout(3000);
  const api = (method, url, body) => adm.page.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer });

  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    ids[a] = ((await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(loadAlias(a).user))).json || {}).id;
  }
  const demo = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST-FIX-QC')&$select=Id,Title`);
  const dc = await api('GET', '/api/meeting-config/' + (demo.json.value[0].Id || demo.json.value[0].id));
  if (!dc.json) throw new Error('meeting-config mẫu ' + dc.status);
  const demoCfg = dc.json.meetingInformation;
  const from = new Date(Date.now() + 5 * 60e3);
  const to = new Date(from.getTime() + 60 * 60e3);
  const attendees = [['chu_tri', 4], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]].map(([a, t]) => ({ ParticipantType: t, ParticipantId: ids[a] }));
  const body = {
    MeetingInformation: { Title: TITLE, TypeId: demoCfg.typeId, From: isoNoZ(from), To: isoNoZ(to), LocationId: demoCfg.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST ND1 W4KS', From: isoNoZ(from), To: isoNoZ(new Date(from.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
    NewMeetingAttendees: attendees,
    UpdateType: 0,
  };
  const c = await api('POST', '/api/meeting-config/create-and-approve-publish', body);
  const found = await api('GET', `/odata/Meetings?$filter=Title eq '${TITLE}'&$select=Id,Status`);
  MEETING_ID = found.json && found.json.value && found.json.value[0] && (found.json.value[0].Id || found.json.value[0].id);
  report.create = { status: c.status, found: !!MEETING_ID, err: c.status >= 300 ? JSON.stringify(c.json || c.text).slice(0, 300) : null };
  if (!MEETING_ID) throw new Error('Không dựng được phiên khảo sát: ' + JSON.stringify(report.create));
  const cfgKeys = (o, depth = 0) => (o && typeof o === 'object' && depth < 3 ? Object.fromEntries(Object.entries(o).filter(([k]) => /doc|topic|group|file|approv|prepar|access/i.test(k) || depth === 0).map(([k, v]) => [k, Array.isArray(v) ? (v[0] ? ['[' + v.length + ']', cfgKeys(v[0], depth + 1)] : '[]') : typeof v === 'object' && v ? cfgKeys(v, depth + 1) : typeof v])) : typeof o);
  report.cfgShape0 = cfgKeys((await api('GET', '/api/meeting-config/' + MEETING_ID)).json);

  try {
    // ───── F1 form Thêm mới — tab Tài liệu (chỉ đọc, không lưu) ─────
    {
      const page = adm.page;
      await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click().catch(() => null);
      await page.waitForTimeout(3500);
      await clickText(page, /^\s*Tài liệu\s*$/, '.ant-tabs-tab');
      await page.waitForTimeout(2500);
      await log('admin_A', 'them-moi-tab-tai-lieu', page);
      if (await clickText(page, /Thêm chủ đề/)) { await page.waitForTimeout(1500); await log('admin_A', 'them-moi-sau-them-chu-de', page); }
    }

    // ───── F2 form Sửa phiên W4KS — tab Tài liệu ─────
    {
      const page = adm.page;
      await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(3000);
      const search = page.locator('input[placeholder*="Tìm" i]').first();
      if (await search.count()) { await search.fill(`W4KS ${RUN_ID}`); await search.press('Enter'); await page.waitForTimeout(3000); }
      const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: 'W4KS' }).first();
      const ed = row.locator('button[aria-label="Sửa"]');
      const canEdit = (await ed.count()) && !(await ed.first().isDisabled());
      if (canEdit) { await ed.first().click().catch(() => null); await page.waitForTimeout(4000); }
      report.editUrl = page.url().replace(BASE, '');
      await clickText(page, /^\s*Tài liệu\s*$/, '.ant-tabs-tab');
      await page.waitForTimeout(2500);
      await log('admin_A', 'sua-tab-tai-lieu', page, { canEdit: !!canEdit });

      if (await clickText(page, /Thêm chủ đề/)) {
        await page.waitForTimeout(1500);
        const name = page.locator('input[placeholder*="chủ đề" i], input[id*="topic" i], input[id*="Topic" i]').last();
        if (await name.count()) await name.fill(`QA-AUTOTEST W4KS ${RUN_ID} CĐ1`).catch(() => null);
        await log('admin_A', 'sua-sau-them-chu-de', page, { hasNameInput: await name.count() });
      }
      let fileInputs = await page.locator('input[type=file]').count();
      if (!fileInputs && (await clickText(page, /Thêm tài liệu|Tải lên|Tải tài liệu/))) { await page.waitForTimeout(2000); fileInputs = await page.locator('input[type=file]').count(); await log('admin_A', 'sua-mo-them-tai-lieu', page); }
      report.fileInputsForm = await page.locator('input[type=file]').evaluateAll((els) => els.map((e) => ({ accept: e.getAttribute('accept'), multiple: e.multiple })));
      if (fileInputs) {
        await page.locator('input[type=file]').last().setInputFiles(FILES.empty).catch((e) => (report.uploadEmptyErr = String(e).slice(0, 200)));
        await page.waitForTimeout(3000);
        await log('admin_A', 'sua-tai-file-0-byte', page);
        await page.locator('input[type=file]').last().setInputFiles(FILES.pdf).catch((e) => (report.uploadPdfErr = String(e).slice(0, 200)));
        await page.waitForTimeout(4000);
        await log('admin_A', 'sua-tai-pdf', page);
        report.confirmUpload = await modalBtn(page, 'File chờ xác nhận', /^Xác nhận$/);
        await page.waitForTimeout(3000);
        await log('admin_A', 'sua-sau-xac-nhan-tai', page, { clicked: report.confirmUpload });
      }
      const addGroup = page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last();
      if (await addGroup.count()) {
        await addGroup.click().catch(() => null);
        await page.waitForTimeout(2000);
        await log('admin_A', 'popup-them-nhom', page);
        report.closeGroup = (await modalBtn(page, /nhóm/i, /^(Hủy|Huỷ|Đóng)$/, 'Cập nhật phiên họp')) || (await page.keyboard.press('Escape').then(() => 'esc').catch(() => null));
        await page.waitForTimeout(1500);
        if (await page.locator('.ant-modal-confirm, [role=dialog]').filter({ hasText: /hủy thay đổi/i }).count()) {
          await log('admin_A', 'popup-them-nhom-xac-nhan-huy', page);
          await dlgBtn(page, /^Xác nhận$/);
          await page.waitForTimeout(1500);
        }
      }
      const docRow = page.locator('.ant-table-tbody tr').filter({ hasText: 'TL1' }).first();
      report.docRowButtons = (await docRow.count()) ? await docRow.locator('button').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim() || (b.querySelector('[class*=anticon]') || {}).className || '')) : null;
      report.docRowText = (await docRow.count()) ? (await docRow.innerText()).replace(/\s+/g, ' ').trim() : null;
      report.saveClicked = await modalBtn(page, 'Cập nhật phiên họp', /^Lưu$/);
      await page.waitForTimeout(1200);
      await log('admin_A', 'sua-ngay-sau-luu', page, { clicked: report.saveClicked });
      await page.waitForTimeout(3000);
      await log('admin_A', 'sua-sau-luu-phien', page);
      report.cfgShape1 = cfgKeys((await api('GET', '/api/meeting-config/' + MEETING_ID)).json);
    }

    const fileInputs = (page) => page.locator('input[type=file]').evaluateAll((els) => els.map((e) => ({ accept: e.getAttribute('accept'), multiple: e.multiple })));
    const status = async () => ((await api('GET', '/api/meeting-config/' + MEETING_ID)).json || {}).meetingInformation?.status;

    // ───── W1 thanh_vien: màn chờ khi phiên còn Công bố → Xác nhận tham gia (CHAY_XN, tránh Q-HKG-115) ─────
    const tv = await login(browser, 'thanh_vien');
    watchWrites(tv.page, 'thanh_vien');
    {
      const page = tv.page;
      const where = await openMeeting(page);
      await log('thanh_vien', 'man-cho', page, { openedFrom: where });
      for (const [k, re] of [['tai-lieu-phien', /Tài liệu phiên họp/], ['tai-lieu-ca-nhan', /Tài liệu cá nhân/]]) {
        if (await clickText(page, re, '.ant-menu-item, li, a, [role=menuitem], span')) {
          await page.waitForTimeout(3000);
          await log('thanh_vien', 'man-cho-' + k, page, { fileInputs: await fileInputs(page) });
        }
      }
      await clickText(page, /^\s*Thông tin\s*$/, '.ant-menu-item, li, a, [role=menuitem], span');
      await page.waitForTimeout(1500);
      await btn(page, /^Xác nhận tham gia$/);
      await page.waitForTimeout(1500);
      await dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/);
      await page.waitForTimeout(2500);
      await log('thanh_vien', 'sau-xac-nhan', page);
    }

    // ───── P chu_tri: panel Quản trị (phiên đã có tài liệu nếu bước F lưu được) ─────
    const ct = await login(browser, 'chu_tri');
    watchWrites(ct.page, 'chu_tri');
    {
      const page = ct.page;
      await page.goto(BASE + '/admin/meetings?administrationMeetingId=' + MEETING_ID, { waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(5000);
      await log('chu_tri', 'panel-quan-tri-tai-lieu', page);
      const row = page.locator('.ant-table-tbody tr').filter({ hasText: 'TL1' });
      report.panelRowButtons = await row.locator('button').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim() || (b.querySelector('[class*=anticon]') || {}).className || ''));
      report.panelRowText = (await row.count()) ? (await row.first().innerText()).replace(/\s+/g, ' ').trim() : null;
      if (await clickText(page, /Thành phần tham dự/, '.ant-tabs-tab, [role=tab]')) { await page.waitForTimeout(2500); await log('chu_tri', 'panel-quan-tri-thanh-phan', page); }
    }

    // ───── R chu_tri: Xác nhận → Tham gia → chờ qua giờ bắt đầu → Bắt đầu phiên họp ─────
    {
      const page = ct.page;
      await openMeeting(page);
      await btn(page, /^Xác nhận tham gia$/);
      await page.waitForTimeout(1500);
      await dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/);
      await page.waitForTimeout(2500);
      await btn(page, /Tham gia phiên họp/);
      await page.waitForTimeout(6000);
      const wait = from.getTime() - Date.now() + 40e3;
      if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's tới giờ bắt đầu'); await sleep(wait); }
      await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
      await page.waitForTimeout(8000);
      const startBtn = page.locator('button').filter({ hasText: /Bắt đầu phiên họp/ });
      report.startBtn = await startBtn.evaluateAll((els) => els.map((b) => ({ text: b.innerText.trim(), disabled: b.disabled, cls: b.className, visible: b.getClientRects().length > 0 })));
      await startBtn.last().scrollIntoViewIfNeeded().catch(() => null);
      await startBtn.last().click({ timeout: 5000 }).catch((e) => (report.startClickErr = String(e).slice(0, 200)));
      await page.waitForTimeout(1200);
      await log('chu_tri', 'ngay-sau-bam-bat-dau', page);
      report.startDialog = await dlgBtn(page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/);
      await page.waitForTimeout(4000);
      report.statusAfterStart = await status();
      await log('chu_tri', 'phong-sau-bat-dau', page, { status: report.statusAfterStart });
    }

    // ───── R thanh_vien + chu_tri: vào phòng, mở từng icon thanh công cụ (không bấm Rời phòng, không gửi gì) ─────
    report.toolbar = {};
    for (const [alias, s] of [['thanh_vien', tv], ['chu_tri', ct]]) {
      const page = s.page;
      if (alias === 'thanh_vien') {
        await openMeeting(page);
        await btn(page, /Tham gia phiên họp/);
        await page.waitForTimeout(6000);
        report.tvJoinedByClick = page.url().includes('join=1');
        if (!report.tvJoinedByClick) {
          await page.goto(BASE + '/admin/scheduler?meetingId=' + MEETING_ID + '&join=1', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => null);
          await page.waitForTimeout(6000);
        }
        await log(alias, 'phong-hop', page);
      } else {
        await page.reload({ waitUntil: 'networkidle' }).catch(() => null);
        await page.waitForTimeout(6000);
      }
      const n = await tagToolbar(page);
      report.toolbar[alias] = [];
      for (let i = 0; i < n; i++) {
        const b = page.locator(`[data-qa-tool="${i}"]`);
        const meta = await b.evaluate((x) => ({ aria: x.getAttribute('aria-label'), title: x.title, icon: (x.querySelector('[aria-label]') || { getAttribute: () => null }).getAttribute('aria-label') })).catch(() => ({}));
        await b.hover().catch(() => null);
        await page.waitForTimeout(700);
        const tip = await page.evaluate(() => [...document.querySelectorAll('.ant-tooltip:not(.ant-tooltip-hidden) .ant-tooltip-inner')].map((t) => t.innerText.trim()).join(' | '));
        if (/logout|export|poweroff/i.test(meta.icon || '') || /Rời|Thoát/i.test(tip)) { report.toolbar[alias].push({ i, ...meta, tooltip: tip, skipped: 'rời phòng' }); continue; }
        await b.click().catch(() => null);
        await page.waitForTimeout(2500);
        const s2 = await log(alias, `icon-${i}-${meta.icon || 'x'}`, page, { tooltip: tip, fileInputs: await fileInputs(page) });
        report.toolbar[alias].push({ i, ...meta, tooltip: tip, headings: s2.headings });
        await page.keyboard.press('Escape').catch(() => null);
        await page.waitForTimeout(600);
      }
    }
    await tv.ctx.close();
    await ct.ctx.close();
  } finally {
    // ───── Dọn (D-01/D-02) ─────
    const steps = [];
    let d = await api('POST', '/api/meeting-config/deletes', [MEETING_ID]);
    steps.push('deletes:' + d.status);
    if (d.status >= 300) {
      const cc = await api('PUT', `/api/meeting-config/${MEETING_ID}/cancel-request-publish`, {});
      steps.push('cancel:' + cc.status);
      d = await api('POST', '/api/meeting-config/deletes', [MEETING_ID]);
      steps.push('deletes:' + d.status);
    }
    const left = await api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST W4KS ${RUN_ID}')&$select=Id`);
    report.cleanup = { steps, left: ((left.json && left.json.value) || []).length, library: {} };
    for (const who of ['admin_A', 'thanh_vien']) {
      const s = who === 'admin_A' ? { page: adm.page, ctx: null } : await login(browser, who);
      await s.page.goto(BASE + '/admin/document-library', { waitUntil: 'networkidle' }).catch(() => null);
      await s.page.waitForTimeout(4000);
      report.cleanup.library[who] = (await s.page.getByText('W4KS').count().catch(() => -1));
      if (s.ctx) await s.ctx.close();
    }
    const libLeft = Object.values(report.cleanup.library).reduce((a, b) => a + Math.max(b, 0), 0);
    report.cleanup.verdict = report.cleanup.left === 0 && libLeft === 0 ? 'sạch' : 'CLEANUP_FAILED';
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
    console.log(OUT, JSON.stringify(report.cleanup));
    await browser.close();
  }
})().catch((e) => {
  console.error(String(e && e.stack || e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>'));
  process.exit(1);
});
