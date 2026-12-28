/**
 * Thư viện dùng chung cho run-wave3-*.js (HKG · iMeeting). Dựng phiên bằng API (D-25), đăng nhập theo alias,
 * gọi API bằng phiên của từng alias, dọn + verify (D-01/D-02). Log chỉ alias (D-04).
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

// 2026-11-18: FE UI = imeeting; API/OIDC issuer = hopkhonggiay (SPA gọi chéo origin).
const BASE = 'https://imeeting.ddns.net';
const API = 'https://hopkhonggiay.ddns.net';
const OU_CODE = '00003.00001.00003'; // Phòng Công nghệ thông tin
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const ACC_DOCS = fs.existsSync(path.join(__dirname, 'docs', 'account.md'))
  ? fs.readFileSync(path.join(__dirname, 'docs', 'account.md'), 'utf8').split('\n') : [];
const loadAlias = (a) => {
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  // 2026-11-18: admin_A trên SSO khớp docs/account.md; account.md gốc lệch mật khẩu
  const files = a === 'admin_A' ? [ACC_DOCS, ACC] : [ACC, ACC_DOCS];
  for (const lines of files) {
    const line = lines.find((l) => cellsOf(l)[0] === a);
    if (line) {
      const c = cellsOf(line);
      return { user: c[1], pass: c[2] };
    }
  }
  throw new Error('Thiếu alias ' + a + ' trong account.md');
};
const isoNoZ = (d) => d.toISOString().slice(0, 19);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VN = (d = new Date()) => new Date(d.getTime() + 7 * 3600e3);
const RUN_ID = VN().toISOString().replace(/[-:T]/g, '').slice(0, 12);

/** Form OIDC mới (2026-12): auth-btn-primary «Đăng nhập»/«Login»; ô readonly tới khi focus. */
const LOGIN_USER = 'input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress';
const LOGIN_PASS = 'input[name="LoginInput.Password"], #password-input, input[type=password]';
async function fillReadonly(page, sel, value) {
  const el = page.locator(sel).first();
  await el.waitFor({ state: 'visible', timeout: 45000 });
  await el.click({ force: true }).catch(() => null);
  await el.evaluate((n) => { n.removeAttribute('readonly'); n.removeAttribute('disabled'); }).catch(() => null);
  await el.fill('');
  await el.fill(value, { force: true });
}
async function clickLoginSubmit(page) {
  // UI mới: button.auth-btn-primary type=submit («Đăng nhập» / «Login») — không dựa vào vị trí cũ.
  const primary = page.locator('button.auth-btn-primary[type=submit], form#loginForm button.auth-btn-primary, form#loginForm button[type=submit], button[type=submit]')
    .filter({ hasText: /^(Đăng nhập|Login)$/i }).first();
  if (await primary.count() && await primary.isVisible().catch(() => false)) {
    await primary.click({ force: true, timeout: 15000 });
    return 'auth-btn-primary';
  }
  const byRole = page.getByRole('button', { name: /^(Đăng nhập|Login)$/i }).last();
  if (await byRole.count() && await byRole.isVisible().catch(() => false)) {
    await byRole.click({ force: true, timeout: 15000 });
    return 'role';
  }
  await page.locator('button[type=submit]').last().click({ force: true, timeout: 15000 });
  return 'submit-fallback';
}

/** Đăng nhập một alias; trả {ctx,page,bearer(),api(method,url,body)} — api chạy fetch trong trang với Bearer của alias đó. */
async function login(browser, alias, { incognito = true } = {}) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  await ctx.addCookies([
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', url: BASE },
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', url: API },
  ]);
  const page = await ctx.newPage();
  let bearer = null;
  page.on('request', (r) => {
    const h = r.headers().authorization;
    if (h && /^Bearer\s+\S+$/i.test(h) && r.url().startsWith(API) && /\/(?:api|odata)\//.test(r.url())) bearer = h;
  });
  const a = loadAlias(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  // SPA redirect → hopkhonggiay /Account/Login (OIDC); đợi ô user, không treo networkidle.
  await page.locator(LOGIN_USER).first().waitFor({ state: 'visible', timeout: 60000 });
  await page.waitForLoadState('domcontentloaded').catch(() => null);
  const switchTenant=page.locator('#AbpTenantSwitchLink');
  if(await switchTenant.count()) {
    await switchTenant.click();
    await page.locator('#Input_Name').fill('imeeting');
    await page.locator('.modal').filter({has:page.locator('#Input_Name')}).getByRole('button',{name:'Lưu'}).click();
    await page.locator('#Input_Name').waitFor({state:'hidden'});
    await page.waitForTimeout(600);
    await page.locator(LOGIN_USER).first().waitFor({state:'visible'});
    const tenantText=await page.locator('body').innerText();
    if(!tenantText.includes('imeeting'))throw Error('E-02: chưa xác nhận người thuê imeeting');
  }
  const tenantSelect = page.locator('select#SelectedTenant');
  if (await tenantSelect.count()) await tenantSelect.selectOption({ label: 'Họp thông minh' });
  await fillReadonly(page, LOGIN_USER, a.user);
  await fillReadonly(page, LOGIN_PASS, a.pass);
  await clickLoginSubmit(page);
  // OIDC callback → /admin; một số lượt treo «load» — bắt pathname rồi fallback goto.
  await page.waitForURL(u => u.origin === BASE && /^\/admin(?:\/|$)/.test(u.pathname), { timeout: 90000 }).catch(async () => {
    await page.waitForTimeout(3000);
    if (!/^\/admin(?:\/|$)/.test(new URL(page.url()).pathname)) {
      await page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    }
  });
  await page.waitForTimeout(1200);
  // kích hoạt SPA gọi API (hopkhonggiay) để bắt Bearer
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2500);
  const api = (method, url, body, withAuth = true) => page.evaluate(async ({ method, url, body, bearer, withAuth, ui, apiHost }) => {
    if (location.origin !== ui) throw new Error('E-02: trang thực tế khác UI dự kiến');
    const endpoint = new URL(url, apiHost);
    if (endpoint.origin !== apiHost) throw new Error('E-02: API ngoài host dự kiến');
    const claims = token => { try { const part=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'); return JSON.parse(atob(part)); } catch { return null; } };
    let authorization = bearer;
    for (const storage of [localStorage, sessionStorage]) for (const key of Object.keys(storage)) {
      try {
        const raw = storage.getItem(key);
        if (!raw || raw.length < 20) continue;
        let value = null;
        try { value = JSON.parse(raw); } catch { continue; }
        const token = value && (value.access_token || value.accessToken || value.token);
        if (!token || typeof token !== 'string' || token.length < 20) continue;
        const c = claims(token);
        if (c && c.exp * 1000 > Date.now()) {
          const issOk = !c.iss || String(c.iss).includes(new URL(apiHost).hostname) || String(c.iss).includes(new URL(ui).hostname);
          if (issOk || key.startsWith('oidc.user:')) authorization = 'Bearer ' + token;
        }
      } catch {}
    }
    if (withAuth && !authorization) throw new Error('Chưa có token phiên đăng nhập');
    let r; try { r = await fetch(endpoint.href, { method, redirect: 'error', headers: { ...(withAuth ? { Authorization: authorization } : {}), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); } catch (e) { return { status: 0, json: null, text: 'FETCH_ERR '+e.message }; }
    const text=await r.text(); let json=null;try { json=JSON.parse(text); } catch {}
    return { status:r.status,json,text:json?null:text.slice(0,300) };
  }, {method,url,body,bearer,withAuth,ui:BASE,apiHost:API});
  let authenticated=false;
  for(let n=0;n<15;n++){
    const conf=await api('GET','/api/abp/application-configuration');
    const user=conf.json?.currentUser;
    if(conf.status===200 && user?.isAuthenticated===true && user.userName?.toLowerCase()===a.user.toLowerCase()) {
      if(conf.json?.currentTenant?.name!=='imeeting')throw Error('E-02: backend chưa xác nhận tenant imeeting');
      if(alias==='admin_A'&&!user.roles?.includes('admin'))throw Error('Sai quyền admin_A');
      authenticated=true;break;
    }
    await page.waitForTimeout(1000);
  }
  if(!authenticated){await ctx.close();throw Error('Backend chưa xác nhận phiên '+alias);}
  return { alias, ctx, page, api, bearer: () => bearer };
}

/** Dựng + Công bố một phiên bằng API admin. opts: {tag, startInMin, durMin, attendees:[alias], unit:boolean} */
async function seedMeeting(adm, ids, tpl, { tag, startInMin = 3, durMin = 90, attendees = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], unit = null, tomorrow = null, locationId = null, contents = 1, dayOffset = 1, withAdmin = true }) {
  // Server lưu/so khung giờ theo GIỜ ĐỊA PHƯƠNG VN (không đổi múi) → truyền wall-clock VN (quan sát 2026-10-12: UTC → «Không thể bắt đầu phiên họp ngoài khung thời gian»).
  const title = `QA-AUTOTEST ${tag} ${RUN_ID}`;
  const vn = new Date(Date.now() + 7 * 3600e3);
  const days = tomorrow && tomorrow.dayOffset != null ? tomorrow.dayOffset : dayOffset;
  const f = tomorrow ? new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + days, tomorrow.hh, tomorrow.mm || 0)) : new Date(vn.getTime() + startInMin * 60e3);
  const to = new Date(f.getTime() + durMin * 60e3);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  // QA 22/10/2026: mọi phiên thăm dò phải có admin_A trong thành phần tham dự.
  if (!ids.admin_A) {
    const account = loadAlias('admin_A');
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(account.user));
    if (who.status !== 200 || !who.json?.id) throw new Error('Không xác minh được alias admin_A để thêm vào phiên');
    ids.admin_A = who.json.id;
  }
  const att = [...new Set([...attendees, ...(withAdmin ? ['admin_A'] : [])])].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: ids[a] }));
  if (unit) att.push({ ParticipantType: unit.type, ParticipantId: unit.id });
  const body = {
    MeetingInformation: { Title: title, TypeId: tpl.typeId, From: isoNoZ(f), To: isoNoZ(to), LocationId: locationId || tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1,
      NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: Array.from({ length: contents }, (_, i) => { const cf = new Date(f.getTime() + i * 30 * 60e3); return { MeetingContentInformation: { Title: `QA-AUTOTEST ND${i + 1} ${tag}`, From: isoNoZ(cf), To: isoNoZ(new Date(cf.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: i, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: i }; }),
    NewMeetingAttendees: att,
    UpdateType: 0,
  };
  // 409 concurrency thoáng qua khi chạy song song nhiều runner — thử lại tối đa 4 lần, lệch phòng/slot.
  let c, v, id;
  const roomsRes = await adm.api('GET', '/odata/MeetingRooms?$top=30&$orderby=creationTime desc');
  const roomIds = [locationId || tpl.locationId, ...(((roomsRes.json && roomsRes.json.value) || []).map((r) => r.id || r.Id).filter(Boolean))]
    .filter((x, i, a) => x && a.indexOf(x) === i);
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt > 0) {
      body.MeetingInformation.LocationId = roomIds[attempt % roomIds.length] || body.MeetingInformation.LocationId;
      const shift = (attempt * 17) % 50;
      const f2 = new Date(f.getTime() + shift * 60e3);
      const to2 = new Date(f2.getTime() + durMin * 60e3);
      body.MeetingInformation.From = isoNoZ(f2);
      body.MeetingInformation.To = isoNoZ(to2);
      body.NewMeetingContents = Array.from({ length: contents }, (_, i) => {
        const cf = new Date(f2.getTime() + i * 30 * 60e3);
        return { MeetingContentInformation: { Title: `QA-AUTOTEST ND${i + 1} ${tag}`, From: isoNoZ(cf), To: isoNoZ(new Date(cf.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: i, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: i };
      });
      await sleep(800 * attempt);
    }
    c = await adm.api('POST', '/api/meeting-config/create-and-approve-publish', body);
    const found = await adm.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`);
    v = found.json && found.json.value && found.json.value[0];
    id = v && (v.Id || v.id);
    if (id) break;
    if (c.status !== 409 && !/already been changed|trùng/i.test(JSON.stringify(c.json || c.text || ''))) break;
  }
  if (!id) throw new Error('Không dựng được phiên ' + title + ': ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 200));
  const ledgerFile=path.join(__dirname,'results/u247-20261022/MEETING-LEDGER-OLD.json');
  fs.mkdirSync(path.dirname(ledgerFile),{recursive:true});
  const ledger=fs.existsSync(ledgerFile)?JSON.parse(fs.readFileSync(ledgerFile,'utf8')):[];ledger.push({url:BASE,tenant:'imeeting',id,title,created:new Date().toISOString()});fs.writeFileSync(ledgerFile,JSON.stringify(ledger,null,2));
  return { id, title, from: f, to, realStart: tomorrow ? null : new Date(Date.now() + startInMin * 60e3), createStatus: c.status, statusAfter: v.Status ?? v.status };
}

/** Lấy typeId/locationId từ một phiên có sẵn, hoặc từ danh mục loại/phòng khi tenant không còn phiên mẫu. */
async function findTemplate(adm) {
  const list = await adm.api('GET', `/odata/Meetings?$select=Id,LocationId&$top=80&$orderby=CreationTime desc`);
  for (const m of (list.json && list.json.value) || []) {
    const c = (await adm.api('GET', '/api/meeting-config/' + (m.Id || m.id))).json;
    const mi = c && c.meetingInformation;
    if (mi && mi.typeId && mi.locationId) return { typeId: mi.typeId, locationId: mi.locationId, from: m.Id || m.id };
  }
  const types = (((await adm.api('GET', '/odata/MeetingTypes?$top=50&$orderby=creationTime desc')).json || {}).value) || [];
  let rooms = (((await adm.api('GET', '/odata/MeetingRooms?$top=50&$orderby=creationTime desc')).json || {}).value) || [];
  // OData MeetingRooms đôi khi rỗng — lấy LocationId từ phiên gần đây.
  if (!rooms.length) {
    const locs = [...new Set(((list.json && list.json.value) || []).map((m) => m.LocationId || m.locationId).filter(Boolean))];
    rooms = locs.map((id) => ({ id, meetingRoomName: '' }));
  }
  const prefer = (rows, field) => rows.find((x) => /QA-AUTOTEST GATE-TPL/.test(String(x[field] || ''))) || rows.find((x) => /QA-AUTOTEST/.test(String(x[field] || ''))) || rows.find((x) => x.id || x.Id);
  const type = prefer(types, 'name');
  const room = prefer(rooms, 'meetingRoomName') || rooms[0];
  if ((type && (type.id || type.Id)) && (room && (room.id || room.Id))) return { typeId: type.id || type.Id, locationId: room.id || room.Id, from: 'catalog' };
  throw new Error('Không tìm được phiên mẫu để lấy typeId/locationId');
}

/** Id phòng họp theo phần tên (ví dụ «Phòng 101»). */
async function findRoom(adm, part) { const r = await adm.api('GET', '/odata/MeetingRooms?$top=100'); const x = ((r.json && r.json.value) || []).find((m) => (m.meetingRoomName || '').includes(part)); return x && x.id; }

/**
 * Liệt kê khung giờ đã chiếm trong ngày VN (offset từ hôm nay).
 * OData trả From/To theo UTC thật; seedMeeting gửi wall-clock VN qua isoNoZ — so khớp phải cùng hệ.
 */
async function occupiedTomorrowSlots(adm, dayOffset = 1) {
  const vn = new Date(Date.now() + 7 * 3600e3);
  const y = vn.getUTCFullYear(), mo = vn.getUTCMonth(), d = vn.getUTCDate() + dayOffset;
  // Cửa sổ ngày VN → UTC thật (VN = UTC+7).
  const day0 = new Date(Date.UTC(y, mo, d, 0, 0) - 7 * 3600e3);
  const day1 = new Date(Date.UTC(y, mo, d + 1, 0, 0) - 7 * 3600e3);
  const list = await adm.api('GET', `/odata/Meetings?$select=Id,Title,From,To,LocationId,Status&$top=500&$orderby=From desc`);
  const rows = (list.json && list.json.value) || [];
  const dead = new Set([3, 5, 'CANCELLED', 'REJECTED', 'Cancelled', 'Rejected', 'canceled', 'rejected']);
  return rows.map((m) => {
    const from = new Date(m.From || m.from);
    const to = new Date(m.To || m.to);
    if (!(from < day1 && to > day0)) return null;
    const st = m.Status ?? m.status;
    if (dead.has(st) || /cancel|reject|hủy|từ chối/i.test(String(st))) return null;
    return { id: m.Id || m.id, title: m.Title || m.title, from, to, locationId: m.LocationId || m.locationId, status: st };
  }).filter(Boolean);
}

function slotOverlaps(from, to, busy) {
  return busy.some((b) => from < b.to && to > b.from);
}

/** Wall-clock VN (Date.UTC y/m/d/h dùng như seedMeeting) → Instant UTC để so với OData. */
function vnWallToUtc(wall) {
  return new Date(wall.getTime() - 7 * 3600e3);
}

/**
 * Seed phiên Công bố vào khung giờ + phòng trống (tránh Chủ trì/phòng bận).
 * Thử D+1…D+3, giờ 6–22; overlap so theo UTC thật (khớp validate lúc Lưu form).
 */
async function seedMeetingFree(adm, ids, tpl, opts = {}) {
  const tag = opts.tag || 'FREE';
  const durMin = opts.durMin || 45;
  const hours = opts.hours || [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
  const dayOffsets = opts.dayOffsets || [1, 2, 3, 4, 5];
  let roomsRes = await adm.api('GET', '/odata/MeetingRooms?$top=80&$orderby=creationTime desc');
  let rooms = ((roomsRes.json && roomsRes.json.value) || []).map((r) => ({ id: r.id || r.Id, name: r.meetingRoomName || r.name || '' })).filter((r) => r.id);
  // Một số tenant OData MeetingRooms rỗng — lấy thêm locationId từ phiên gần đây.
  if (!rooms.length) {
    const recent = ((await adm.api('GET', `/odata/Meetings?$select=Id,LocationId&$top=80&$orderby=CreationTime desc`)).json || {}).value || [];
    const locIds = [...new Set(recent.map((m) => m.LocationId || m.locationId).filter(Boolean))];
    rooms = locIds.map((id) => ({ id, name: '' }));
  }
  const prefer = [opts.locationId, tpl.locationId].filter(Boolean);
  const roomIds = [...new Set([...prefer, ...rooms.map((r) => r.id)])];
  if (!roomIds.length) throw new Error('DATA: không có phòng họp để seedMeetingFree');
  const tried = [];
  for (const dayOffset of dayOffsets) {
    let busy = await occupiedTomorrowSlots(adm, dayOffset);
    for (const hh of hours) {
      const vn = new Date(Date.now() + 7 * 3600e3);
      const fromWall = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + dayOffset, hh, opts.mm || 0));
      const toWall = new Date(fromWall.getTime() + durMin * 60e3);
      const fromUtc = vnWallToUtc(fromWall);
      const toUtc = vnWallToUtc(toWall);
      const hourBusy = busy.filter((b) => fromUtc < b.to && toUtc > b.from);
      // Chỉ bỏ giờ khi MỌI phòng ứng viên đều chồng — không để 1 phiên ở phòng A chặn phòng B.
      const freeRooms = roomIds.filter((locationId) => {
        const roomBusy = hourBusy.filter((b) => !b.locationId || String(b.locationId) === String(locationId));
        return !slotOverlaps(fromUtc, toUtc, roomBusy);
      });
      if (!freeRooms.length) {
        tried.push(`D+${dayOffset} ${hh}:00=chồng ${hourBusy.length}`);
        continue;
      }
      for (const locationId of freeRooms) {
        try {
          const m = await seedMeeting(adm, ids, tpl, { ...opts, tag, dayOffset, tomorrow: { hh, mm: opts.mm || 0, dayOffset }, durMin, locationId });
          return { ...m, slot: { hh, dayOffset, locationId, roomName: (rooms.find((r) => r.id === locationId) || {}).name || '' }, tried };
        } catch (e) {
          tried.push(`D+${dayOffset} ${hh}:00@${String(locationId).slice(0, 8)}=err:${String(e.message || e).slice(0, 50)}`);
          busy = await occupiedTomorrowSlots(adm, dayOffset);
        }
      }
    }
  }
  throw new Error('DATA: không tìm được khung giờ/phòng trống (D+1…5) cho «' + tag + '». Đã thử: ' + tried.slice(0, 16).join(' · '));
}
const readAtt = async (adm, id, ids) => ((await adm.api('GET', '/api/meeting-config/' + id)).json.meetingAttendees || [])
  .map((x) => ({ type: x.participantType, who: Object.keys(ids).find((k) => ids[k] === x.participantId) || 'khác', status: x.status, delegated: x.delegatedPath ? 'có' : null, comment: x.comment ? 'có' : null, raw: x }));

/** Dọn + verify (D-01/D-02). Trả {steps,left}. Phiên Công bố: hủy bằng `comment` rồi deletes (D-106). */
async function cleanupMeeting(adm, id, title) {
  const steps = [];
  for (let attempt = 1; attempt <= 3; attempt++) {
    let d = await adm.api('POST', '/api/meeting-config/deletes', [id]);
    steps.push('deletes:' + d.status);
    if (d.status >= 300) {
      const cc = await adm.api('PUT', `/api/meeting-config/${id}/cancel-request-publish`, { comment: 'QA-AUTOTEST cleanup' });
      steps.push('cancel:' + cc.status);
      d = await adm.api('POST', '/api/meeting-config/deletes', [id]);
      steps.push('deletes:' + d.status);
    }
    const safeTitle = String(title || '').replace(/'/g, "''");
    const left = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${safeTitle}')&$select=Id`);
    if (left.status !== 200 || !Array.isArray(left.json?.value)) throw Error('CLEANUP_FAILED: không đọc được dữ liệu sau xóa HTTP ' + left.status);
    const n = left.json.value.length;
    if (n === 0 || attempt === 3) return { steps, left: n };
    await sleep(4000); // 409 thoáng qua (xung đột đồng thời) → thử lại
  }
}

/** Bấm nút hiển thị cuối cùng khớp tên (ưu tiên phần tử sau cùng — thường là của hộp thoại đang mở). */
async function btn(page, re) {
  const loc = page.getByRole('button', { name: re });
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click().catch(() => null); return true; }
  }
  const t = page.locator('button, a, [role=button], li, div').filter({ hasText: re });
  for (let i = (await t.count()) - 1; i >= 0; i--) {
    const e = t.nth(i);
    if (await e.isVisible().catch(() => false)) {
      const txt = ((await e.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
      if (txt.length < 40) { await e.click().catch(() => null); return true; }
    }
  }
  return false;
}
async function dlgBtn(page, re) {
  for (const sc of ['[role=dialog]', '.ant-drawer-content', '.ant-modal', '.ant-popover', '.ant-popconfirm']) {
    const loc = page.locator(sc).filter({ has: page.getByRole('button', { name: re }) }).last();
    if (await loc.count() && await loc.isVisible().catch(() => false)) { await loc.getByRole('button', { name: re }).last().click().catch(() => null); return sc; }
  }
  return null;
}
/** Đợi nút hiển thị rồi bấm (poll) — tránh bấm trước khi UI dựng xong. */
async function waitClick(page, re, timeout = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const loc = page.getByRole('button', { name: re });
    for (let i = (await loc.count()) - 1; i >= 0; i--) {
      const b = loc.nth(i);
      if (await b.isVisible().catch(() => false) && await b.isEnabled().catch(() => false)) { await b.click().catch(() => null); return true; }
    }
    await page.waitForTimeout(500);
  }
  return false;
}
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
const buttonsOf = (page) => page.evaluate(() => {
  const vis = (e) => e.offsetParent !== null || e.getClientRects().length > 0;
  return [...new Set([...document.querySelectorAll('button,[role=button],[role=menuitem],[role=tab],a.btn')].filter(vis).map((e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 60))];
});

module.exports = { findRoom, BASE, API, OU_CODE, RUN_ID, chromium, loadAlias, isoNoZ, sleep, login, seedMeeting, seedMeetingFree, occupiedTomorrowSlots, slotOverlaps, vnWallToUtc, findTemplate, readAtt, cleanupMeeting, btn, waitClick, dlgBtn, bodyText, buttonsOf };
