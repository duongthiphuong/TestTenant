/**
 * Thư viện chạy Wave 1 (LPH · PH · KM) theo mức ưu tiên. Phẳng, dùng cho run-w1-*.js.
 * An toàn dữ liệu (D-01): MỌI thao tác xóa chỉ đụng bản ghi có tên chứa `QA-AUTOTEST <MÃ> <RUN_ID>` của chính case;
 * không bao giờ «chọn tất cả» khi trang còn dòng khác (sự cố 2026-10-12). Có phiên khác chạy song song trên stag → không quét theo tiền tố chung.
 */
const fs = require('fs'), path = require('path');
const L = require('./run-p0-lib.js');
const PNG = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_png_500KB.png');
const FORM = '.ant-modal, .ant-drawer';
const SAVE = '.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")';
const URLS = { types: ['/admin/meetings/types', 'Tìm theo tên, mô tả'], rooms: ['/admin/meetings/rooms', 'Tìm theo tên, mã phòng'], guests: ['/admin/meetings/guests', 'Tìm theo tên, số điện thoại, email'] };
const NAMEID = { types: '#name', rooms: '#meetingRoomName', guests: '#fullName' };
const SELIDX = { 'Địa điểm mặc định': 0, 'Trạng thái': 1, 'Chủ trì': 2, 'Thư ký': 3, 'Người tham gia': 4, 'Khách mời': 5, 'Người hỗ trợ': 6 };

function makeRun(tag) {
  const OUT = L.startRun(tag); const R = []; const PEND = [];
  const only = (process.env.ONLY || '').split(',').filter(Boolean); const excl = (process.env.EXCLUDE || '').split(',').filter(Boolean);
  const T = (id, suf = '') => `QA-AUTOTEST ${id} ${L.RUN_ID}${suf}`;
  const rec = (id, status, actual, ev, extra = {}) => {
    const prev = R.find((x) => x.id === id);
    if (prev) { prev.cleanupError = (prev.cleanupError ? prev.cleanupError + ' | ' : '') + actual; console.log(id, 'CLEANUP-ERR', actual); return; }
    R.push({ id, status, actual, evidence: ev, ...extra }); console.log(id, status, '|', String(actual).slice(0, 260));
  };
  const ctx = { OUT, R, T, rec, only, bearer: null, P: null };
  ctx.guard = async (id, fn) => {
    if (only.length && !only.includes(id)) return; if (excl.includes(id)) return;
    try { await fn(); } catch (e) {
      const m = e.message.split('\n')[0]; if (ctx.P) await L.shot(ctx.P, OUT, id, 'loi').catch(() => {});
      rec(id, 'BLOCKED', (/^DATA/.test(m) ? 'blockedCause=DATA · ' : 'lỗi dụng cụ: ') + m, null);
    }
  };
  ctx.open = async (p, k) => { await p.goto(L.BASE + URLS[k][0], { waitUntil: 'networkidle' }); await p.waitForTimeout(1800); };
  ctx.search = async (p, k, s) => { const i = p.locator(`input[placeholder="${URLS[k][1]}"]`); await i.fill(s); await i.press('Enter'); await ctx.idle(p); };
  ctx.idle = async (p) => { await p.waitForTimeout(800); await p.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {}); await p.waitForTimeout(500); };
  ctx.rows = (p, s) => p.locator('.ant-table-tbody tr.ant-table-row', { hasText: s });
  ctx.confirm = (p) => p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click();
  ctx.addNew = async (p) => { await p.locator('button:has-text("Thêm mới")').last().click(); await p.waitForTimeout(900); };
  ctx.save = async (p) => { const w = L.toastWatch(p); await p.locator(SAVE).last().click(); const t = await w; await p.waitForTimeout(1200); return t; };
  ctx.formText = async (p) => { await p.waitForTimeout(2500); return (await p.locator(FORM).last().innerText()).replace(/\s+/g, ' '); };
  ctx.formVals = async (p) => { await p.waitForTimeout(1500); return p.locator(FORM).locator('input, textarea').evaluateAll((els) => els.map((e) => e.value)); };
  ctx.pick = async (p, label, text) => {
    const sel = p.locator('.ant-modal .ant-select:visible').nth(SELIDX[label]); await sel.scrollIntoViewIfNeeded({ timeout: 8000 }); await sel.click({ timeout: 8000 }); await p.waitForTimeout(400);
    await sel.locator('input').first().fill(text);
    await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first().waitFor({ timeout: 10000 }).catch(() => {});
    const opt = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first();
    if (!(await opt.count())) throw new Error(`DATA: không có lựa chọn «${text}» trong ô «${label}»`);
    await opt.click(); await p.waitForTimeout(500); await p.locator('.ant-modal-title').first().click({ force: true }).catch(() => {}); await p.waitForTimeout(300);
  };
  // chọn giá trị trong droplist trạng thái của modal (Hoạt động / Không hoạt động)
  ctx.setStatus = async (p, text) => ctx.pick(p, 'Trạng thái', text);
  ctx.create = async (p, k, name, extra) => { await ctx.open(p, k); await ctx.addNew(p); await p.locator(NAMEID[k]).fill(name); if (extra) await extra(); return ctx.save(p); };
  // dọn từng dòng chứa `needle` (tên đầy đủ của case) + đọc lại (D-01/D-02)
  ctx.sweep = async (p, k, needle) => {
    await ctx.open(p, k); await ctx.search(p, k, needle);
    for (let i = 0; i < 30 && (await ctx.rows(p, needle).count()); i++) {
      await ctx.rows(p, needle).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(700); await ctx.confirm(p); await p.waitForTimeout(1500);
      await ctx.open(p, k); await ctx.search(p, k, needle);
    }
    return ctx.rows(p, needle).count();
  };
  ctx.api = (p, method, url, body) => p.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer: ctx.bearer });
  ctx.odataFind = async (p, set, text) => {
    const r = await ctx.api(p, 'GET', `/odata/${set}?$top=100&$filter=isDeleted eq false&$orderby=creationTime desc`);
    return ((r.json && r.json.value) || []).find((x) => Object.values(x).some((v) => typeof v === 'string' && v.includes(text)));
  };
  ctx.createDraftMeeting = async (p, title, typeId, locationId) => {
    const iso = (d) => d.toISOString().slice(0, 19); const from = new Date(Date.now() + 24 * 3600 * 1000); from.setUTCHours(2, 0, 0, 0); const to = new Date(from.getTime() + 2 * 3600 * 1000);
    const body = { MeetingInformation: { Title: title, TypeId: typeId, From: iso(from), To: iso(to), LocationId: locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
        NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
      NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST Nội dung 1', From: iso(from), To: iso(to), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: [], Order: 0 }],
      NewMeetingAttendees: [], UpdateType: 0 };
    const r = await ctx.api(p, 'POST', '/api/meeting-config', body);
    const id = r.json && (r.json.meetingId || r.json.id || (r.json.meeting && r.json.meeting.id));
    if (!id) throw new Error(`DATA: không tạo được phiên Bản nháp qua API (HTTP ${r.status}) ${JSON.stringify(r.json || r.text).slice(0, 200)} — cần dev hỗ trợ seed`);
    return id;
  };
  ctx.delMeeting = async (p, id) => (await ctx.api(p, 'POST', '/api/meeting-config/deletes', [id])).status;
  ctx.login = async (b, alias) => {
    const c = await b.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
    // UI kỳ vọng tiếng Việt (canary + assertion nhãn). Cookie Culture en làm tiêu đề «Meeting types».
    await c.addCookies([{ name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', url: L.BASE }]);
    const p = await c.newPage();
    p.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) ctx.bearer = h; });
    const a = (() => {
      const A = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
      const cells = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
      const line = A.find((x) => cells(x)[0] === alias);
      if (!line) throw new Error('Thiếu alias ' + alias + ' trong account.md');
      const c = cells(line);
      return { u: c[1], pw: c[2] };
    })();
    await p.goto(L.BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await p.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({ state: 'visible', timeout: 30000 });
    await p.waitForLoadState('networkidle');
    const switchTenant = p.locator('#AbpTenantSwitchLink');
    if (await switchTenant.count()) {
      await switchTenant.click();
      await p.locator('#Input_Name').fill('imeeting');
      await p.locator('.modal').filter({ has: p.locator('#Input_Name') }).getByRole('button', { name: 'Lưu' }).click();
      await p.locator('#Input_Name').waitFor({ state: 'hidden' });
      await p.waitForLoadState('networkidle');
      await p.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({ state: 'visible' });
    }
    const tenantSelect = p.locator('select#SelectedTenant');
    if (await tenantSelect.count()) await tenantSelect.selectOption({ label: 'Họp thông minh' });
    // ABP: input readonly tới khi focus (cùng w3-lib 2026-11)
    const userInp = p.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
    await userInp.click({ force: true });
    await userInp.evaluate((el) => el.removeAttribute('readonly'));
    await userInp.fill(a.u);
    const passInp = p.locator('input[type=password]');
    await passInp.click({ force: true });
    await passInp.evaluate((el) => el.removeAttribute('readonly'));
    await passInp.fill(a.pw);
    await p.locator('button[type=submit]').click();
    await p.waitForURL((u) => u.origin === L.BASE && /^\/admin(?:\/|$)/.test(u.pathname), { timeout: 60000 });
    await p.waitForTimeout(1500);
    ctx.P = p; return p;
  };
  ctx.finish = (extra = {}) => {
    const fingerprint = {
      url: L.BASE,
      runId: L.RUN_ID,
      time: new Date().toISOString(),
      selfTest: L.selfTest(),
      ...(extra.commit ? { commit: extra.commit } : {}),
      ...(extra.bundle ? { bundle: extra.bundle } : {}),
    };
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint, ...extra, results: R }, null, 2));
    const c = {}; R.forEach((r) => (c[r.status] = (c[r.status] || 0) + 1)); console.log('TỔNG', JSON.stringify(c)); console.log(OUT);
  };
  return ctx;
}
module.exports = { makeRun, L, PNG, FORM, SAVE, URLS };
