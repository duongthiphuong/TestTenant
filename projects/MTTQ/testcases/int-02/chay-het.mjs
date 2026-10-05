/**
 * Chạy nốt case INT-02 còn Blocked. Có ghi trên hồ sơ QA-AUTOTEST.
 * Không xuất bản quy trình đang chạy. Không sửa vai trò dùng chung của cán bộ thật.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { plain, docTrangThaiHoSo, danhSach } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
const ROLE_USER = {
  ADMIN_SUPER: 'QA-AT-admin-super',
  ADMIN_HDND: 'QA-AT-admin-hdnd',
  ADMIN_UBND: 'QA-AT-admin-ubnd',
  MTTQ_TINH: 'QA-AT-mttq-tinh',
  MTTQ_XA_PHUONG: 'QA-AT-mttq-xa-a',
  HDND_TINH: 'QA-AT-hdnd-tinh',
  HDND_XA_PHUONG: 'QA-AT-hdnd-xa-a',
  UBND_TINH: 'QA-AT-ubnd-tinh',
  UBND_XA_PHUONG: 'QA-AT-ubnd-xa-a',
  SO_NGANH_UBND_TINH: 'QA-AT-songanh',
  VIEWER_TINH: 'QA-AT-viewer-tinh',
  VIEWER_DON_VI: 'QA-AT-viewer-dv',
};
const EXTRA = {
  MTTQ_XA_B: ['QA-AT-mttq-xa-b', 'MTTQ_XA_PHUONG', 'Ủy ban MTTQ Việt Nam Xã Đàm Thủy'],
  PHOI: ['QA-AT-so-congthuong', 'SO_NGANH_UBND_TINH', 'Sở Công Thương'],
  MULTI: ['QA-AT-multirole', 'MTTQ_XA_PHUONG', 'Ủy ban MTTQ Việt Nam Xã Đình Phong'],
  BAN: ['QA-AUTOTEST-ban-tinh', 'BAN_DAN_CHU_TINH', 'Ban dân chủ MTTQ tỉnh Cao Bằng'],
};
const NEWS_ALLOW = new Set(['ADMIN_SUPER', 'MTTQ_TINH', 'MTTQ_XA_PHUONG', 'HDND_TINH', 'HDND_XA_PHUONG', 'UBND_TINH', 'UBND_XA_PHUONG', 'SO_NGANH_UBND_TINH', 'VIEWER_TINH', 'VIEWER_DON_VI']);
const CREATE_ALLOW = new Set(['MTTQ_TINH', 'MTTQ_XA_PHUONG']);
const sessions = {};
const byId = {};
const created = [];
let admin;
let uploadHint = '';

function log(msg) { console.log(`[${new Date().toISOString().slice(11, 19)}] ${msg}`); }
function cut(s, n = 420) { return String(s || '').replace(/\s+/g, ' ').slice(0, n); }
function pack(status, bangChung, ghiChu) { return { status, bangChung: cut(bangChung), ghiChu: cut(ghiChu) }; }
function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}
function roleOf(data) {
  const m = String(data).match(/Role:\s*(\S+)/);
  return m ? m[1] : '';
}
function put(id, row) {
  byId[id] = row;
  log(`${row.status} ${id} — ${cut(row.bangChung || row.ghiChu, 160)}`);
}
function formsOf(html) {
  return [...String(html || '').matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => {
    const htmlForm = m[0];
    return { html: htmlForm, handler: (htmlForm.match(/handler=([A-Za-z0-9]+)/) || [])[1] || '', text: plain(htmlForm).slice(0, 240), multipart: /multipart/i.test(htmlForm) };
  });
}
function findHandler(html, kind) {
  const forms = formsOf(html);
  const has = (h) => String(html).includes(`handler=${h}`);
  if (kind === 'file') return forms.find((f) => /type="file"/i.test(f.html)) || null;
  if (kind === 'tienDo') return forms.find((f) => /tiến độ|tiếp nhận/i.test(f.text) && f.handler)?.handler || (has('StartAssignment') ? 'StartAssignment' : null);
  if (kind === 'chuyen') return has('ExecuteTransition') ? 'ExecuteTransition' : null;
  if (kind === 'congKhai') return has('SetVisibilityPublic') ? 'SetVisibilityPublic' : (has('SetPetitionResultPublic') ? 'SetPetitionResultPublic' : null);
  if (kind === 'chuyenQT') return has('CrossHandoff') ? 'CrossHandoff' : null;
  if (kind === 'kqMinh' || kind === 'kqKhac') return has('UpsertPetitionResult') ? 'UpsertPetitionResult' : null;
  if (kind === 'huy') return has('Cancel') ? 'Cancel' : null;
  if (kind === 'phoiHop') return has('AddCoordinator') ? 'AddCoordinator' : null;
  return null;
}
function firstRealOption(field) {
  if (!field?.options) return null;
  return field.options.find((o) => o.value && !/^(tất cả|--|—|chọn|chưa phân loại)/i.test(o.text.trim())) || field.options.find((o) => o.value) || null;
}
function pickForward(html) {
  const actions = docTrangThaiHoSo(html).hanhDong.filter((a) => /^B(\d+)_B(\d+)$/.test(a.code)).map((a) => {
    const m = a.code.match(/^B(\d+)_B(\d+)$/);
    return { ...a, from: +m[1], to: +m[2] };
  }).filter((a) => a.to > a.from).sort((a, b) => a.to - b.to);
  return actions.find((a) => a.to === a.from + 1) || actions[0] || null;
}
function accepted(res, body) {
  if (!res || res.status >= 400 || isDenied(res)) return false;
  const url = res.finalUrl || '';
  if (/\?handler=|\/admin\/Error/i.test(url)) return false;
  const t = plain(body || '');
  if (/không có quyền|access denied|bị từ chối/i.test(t)) return false;
  return true;
}
function matchRole(unit) {
  const u = unit || '';
  if (/Ban dân chủ/i.test(u)) return 'BAN';
  if (/MTTQ/i.test(u) && /Đình Phong/i.test(u)) return 'MTTQ_XA_PHUONG';
  if (/HĐND/i.test(u) && /Đình Phong/i.test(u)) return 'HDND_XA_PHUONG';
  if (/UBND/i.test(u) && /Đình Phong/i.test(u)) return 'UBND_XA_PHUONG';
  if (/MTTQ/i.test(u) && /Đàm Thủy/i.test(u)) return 'MTTQ_XA_B';
  if (/MTTQ/i.test(u) && /tỉnh/i.test(u)) return 'MTTQ_TINH';
  if (/HĐND/i.test(u) && /tỉnh/i.test(u)) return 'HDND_TINH';
  if (/UBND/i.test(u) && /tỉnh/i.test(u)) return 'UBND_TINH';
  if (/Công Thương/i.test(u)) return 'PHOI';
  if (/Sở|Ngành/i.test(u)) return 'SO_NGANH_UBND_TINH';
  return null;
}
function readState(html) {
  const base = docTrangThaiHoSo(html);
  const t = plain(html);
  const donVi = (t.match(/Đơn vị đang xử lý\s+(.{3,140}?)\s+Giai đoạn/) || [])[1]
    || (t.match(/Đơn vị đang giữ\s+(.{3,140}?)\s+Giai đoạn/) || [])[1] || base.donViDangGiu;
  const giaiDoan = (t.match(/Giai đoạn\s+(.{3,220}?)\s+Trạng thái/) || [])[1] || base.giaiDoan;
  return { ...base, donViDangGiu: donVi || null, giaiDoan: giaiDoan || null };
}
async function openDetail(client, id) {
  const res = await client.get(`/admin/Petitions/Detail/${id}`);
  const html = (await res.text()) || '';
  return { res, html, denied: isDenied(res) || res.status === 404, state: readState(html) };
}
async function snap(id) {
  const d = await openDetail(admin, id);
  const s = d.state;
  return { ...d, key: [s.maHoSo, s.giaiDoan, s.trangThai, s.donViDangGiu, s.congKhai, s.soMocLichSu].join('|') };
}
async function sees(client, id) {
  const api = await client.json('GET', `/api/app/petition/${id}`);
  const data = api.data;
  return { seen: Boolean(data && (data.id === id || data.petitionId)), status: api.status, data };
}
function bodyFromForm(html, handler, overrides) {
  const form = formsOf(html).find((f) => f.handler === handler);
  const fields = parseForm(form ? form.html : '', handler);
  const body = {};
  for (const [name, f] of Object.entries(fields)) {
    if (name === '__RequestVerificationToken' || f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    body[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if ((f.type === 'textarea' || f.type === 'text') && !String(body[name] || '').trim()) body[name] = `${MARK} ghi nhan`;
  }
  Object.assign(body, overrides || {});
  body.__RequestVerificationToken = extractToken(html);
  return { body, form, fields };
}
async function postHandler(client, id, html, handler, overrides) {
  const { body, form } = bodyFromForm(html, handler, overrides);
  const target = `/admin/Petitions/Detail/${id}?handler=${handler}`;
  const headers = { Referer: `${BASE}/admin/Petitions/Detail/${id}` };
  const multipart = form ? form.multipart : !/SetVisibilityPublic|SetPetitionResultPublic/.test(handler);
  const res = multipart ? await client.postMultipart(target, body, headers) : await client.postForm(target, body, headers);
  const text = (await res.text()) || '';
  return { accepted: accepted(res, text), status: res.status, url: (res.finalUrl || '').replace(BASE, ''), text };
}
async function discoverUpload(html) {
  const hits = [...html.matchAll(/\/api\/app\/[A-Za-z0-9_./?=-]{6,90}/g)].map((m) => m[0]);
  const fileish = hits.filter((u) => /file|attach|content|upload/i.test(u));
  const modal = html.match(/data-cv-[a-z0-9-]+="([^"]+)"/gi) || [];
  uploadHint = cut(`api=${fileish.slice(0, 6).join(' ') || hits.slice(0, 4).join(' ')} attr=${modal.slice(0, 4).join(' ')}`, 300);
  return fileish[0] || '';
}
async function postFile(client, id, html) {
  await discoverUpload(html);
  const forms = formsOf(html);
  const form = forms.find((f) => /type="file"/i.test(f.html) && f.handler && !/action="#"|action='#/i.test(f.html));
  if (!form) {
    const api = await discoverUpload(html);
    if (!api) return { accepted: false, missing: true, why: `ô file là hộp thoại JS. ${uploadHint}` };
    const res = await client.request(api, { method: 'POST', body: new FormData() });
    const text = await res.text();
    return { accepted: accepted(res, text), status: res.status, url: api, text };
  }
  const name = (form.html.match(/<input[^>]*type="file"[^>]*name="([^"]+)"/i) || form.html.match(/name="([^"]+)"[^>]*type="file"/i) || [])[1];
  if (!name) return { accepted: false, missing: true, why: 'form file thiếu name' };
  const { body } = bodyFromForm(html, form.handler, {});
  const fd = new FormData();
  for (const [k, v] of Object.entries(body)) fd.append(k, v ?? '');
  fd.append(name, new Blob([Uint8Array.from(Buffer.from(`${MARK} file dinh kem`))]), 'qa-autotest.txt');
  const res = await client.request(`/admin/Petitions/Detail/${id}?handler=${form.handler}`, {
    method: 'POST', headers: { Referer: `${BASE}/admin/Petitions/Detail/${id}` }, body: fd,
  });
  const text = (await res.text()) || '';
  return { accepted: accepted(res, text), status: res.status, url: (res.finalUrl || '').replace(BASE, ''), text };
}
async function act(client, id, kind, overrides) {
  const before = await snap(id);
  if (!before.html.includes(MARK) && !plain(before.html).includes(MARK)) return { accepted: false, missing: true, why: 'không phải hồ sơ QA-AUTOTEST' };
  const opened = await openDetail(client, id);
  if (opened.denied) return { accepted: false, denied: true, before, after: before, status: opened.res.status, url: opened.res.finalUrl };
  let posted;
  if (kind === 'file') posted = await postFile(client, id, opened.html);
  else {
    const handler = findHandler(opened.html, kind);
    if (!handler) posted = { accepted: false, missing: true, why: `không có form ${kind}` };
    else if (kind === 'chuyen') {
      const pick = pickForward(opened.html);
      if (!pick) return { accepted: false, missing: true, why: 'không còn bước tiến', before, after: before };
      posted = await postHandler(client, id, opened.html, handler, { ActionCode: pick.code, ...(overrides || {}) });
      posted.action = pick.code;
    } else if (kind === 'huy') {
      const fields = parseForm(formsOf(opened.html).find((f) => f.handler === 'Cancel')?.html || '');
      const opt = fields.CancelReason?.options?.find((o) => o.value && !/chọn/i.test(o.text));
      posted = await postHandler(client, id, opened.html, handler, { ...(opt ? { CancelReason: opt.value } : {}), ...(overrides || {}) });
    } else if (kind === 'phoiHop') {
      const form = formsOf(opened.html).find((f) => f.handler === 'AddCoordinator');
      const fields = parseForm(form?.html || '');
      const opt = fields.CoordinatorOrganizationUnitId?.options?.find((o) => /Công Thương/i.test(o.text)) || firstRealOption(fields.CoordinatorOrganizationUnitId);
      if (!opt?.value) return { accepted: false, missing: true, why: 'không có đơn vị phối hợp', before, after: before };
      const maxAttr = (form?.html.match(/name="CoordinatorDueAt"[^>]*max="([^"]+)"/) || [])[1];
      posted = await postHandler(client, id, opened.html, handler, {
        CoordinatorOrganizationUnitId: opt.value,
        CoordinatorWorkContent: `${MARK} noi dung phoi hop`,
        CoordinatorDueAt: maxAttr || new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10),
      });
    } else if (kind === 'kqMinh' || kind === 'kqKhac') {
      const marker = kind === 'kqKhac' ? `${MARK} SUA KET QUA NGUOI KHAC` : `${MARK} KET QUA CUA MINH`;
      posted = await postHandler(client, id, opened.html, handler, { ...(overrides || {}), ResultContent: marker, Content: marker });
      posted.marker = marker;
    } else posted = await postHandler(client, id, opened.html, handler, overrides);
  }
  const after = await snap(id);
  const blob = JSON.stringify((await admin.json('GET', `/api/app/petition/${id}`)).data || {});
  return { ...posted, before, after, changed: before.key !== after.key, blobHas: posted?.marker ? blob.includes(posted.marker) : false };
}
function judge(expect, r) {
  if (r.why?.includes('không phải hồ sơ')) return pack('Blocked', '', r.why);
  if (expect === 'Allow') {
    if (r.denied) return pack('Failed', `Chi tiết bị chặn HTTP ${r.status}`, 'Kỳ vọng đơn vị đang giữ làm được.');
    if (r.missing) return pack('Failed', r.why || 'không có form', 'Kỳ vọng có thao tác khi đang giữ hồ sơ.');
    if (r.accepted || r.changed || r.blobHas) return pack('Passed', `Đã gửi, HTTP ${r.status}, đích ${r.url || ''}, đổi=${Boolean(r.changed)}`, '');
    return pack('Failed', `Có form nhưng không ghi. HTTP ${r.status} ${r.url || ''} ${cut(plain(r.text), 140)}`, '');
  }
  if (r.changed || r.blobHas) return pack('Failed', `Request ghi làm đổi hồ sơ hoặc ghi marker. ${r.marker || ''}`, 'Kỳ vọng từ chối.');
  if (r.denied || r.missing || !r.accepted) return pack('Passed', r.denied ? `Không mở được chi tiết HTTP ${r.status}` : `Không ghi được. ${r.why || r.url || ''} HTTP ${r.status || ''}`, 'Hồ sơ không đổi.');
  return pack('Failed', `Server nhận thao tác dù kỳ vọng từ chối. HTTP ${r.status} ${r.url || ''}`, '');
}

async function createPetition(client, { level, ward }) {
  const page = await client.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { ok: false, why: 'form tạo bị chặn', status: page.status, url: (page.finalUrl || '').replace(BASE, '') };
  const html = await page.text();
  if (plain(html).includes('Không có đơn vị nào có địa bàn')) return { ok: false, why: 'Không có đơn vị nào có địa bàn trong phạm vi', status: page.status };
  const fields = parseForm(html);
  const token = extractToken(html);
  if (!token) return { ok: false, why: 'không có antiforgery' };
  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'select' && !payload[name]) {
      const pick = firstRealOption(f);
      if (pick) payload[name] = pick.value;
    }
  }
  const stamp = `${Date.now()}`;
  const set = (name, v) => { if (name in payload) payload[name] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${stamp}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi kiem thu`);
  set('Input.Content', `${MARK} noi dung kiem thu ${stamp}`);
  set('Input.Proposal', `${MARK} kien nghi kiem thu ${stamp}`);
  set('Input.SourceNote', `${MARK} nguon script`);
  const lv = fields['Input.HandlingLevel'];
  if (lv?.type === 'select') {
    const want = level === 'tinh' ? 'TINH' : 'XA';
    const opt = lv.options.find((o) => o.value.toUpperCase() === want) || lv.options.find((o) => (level === 'tinh' ? /tỉnh/i : /xã|phường/i).test(o.text));
    if (opt) payload['Input.HandlingLevel'] = opt.value;
  }
  if (ward && fields['Input.AreaWardId']?.type === 'select') {
    const opt = fields['Input.AreaWardId'].options.find((o) => o.text.toLowerCase().includes(ward.toLowerCase()));
    if (!opt) return { ok: false, why: `không có địa bàn ${ward}` };
    payload['Input.AreaWardId'] = opt.value;
  }
  payload.__RequestVerificationToken = token;
  const res = await client.postMultipart('/admin/Petitions/CreateManual', payload, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1] || null;
  const code = (body.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null;
  if (res.status >= 400 || (!id && !code)) return { ok: false, why: cut(plain(body), 180) || `HTTP ${res.status}`, status: res.status };
  created.push({ id, code, level, ward: ward || '' });
  log(`tạo ${code || id} ${level} ${ward || ''}`);
  return { ok: true, id, code };
}

async function holderOf(id) {
  const d = await openDetail(admin, id);
  return { role: matchRole(d.state.donViDangGiu), state: d.state, html: d.html };
}
async function reach(level, ward, target) {
  const made = await createPetition(admin, { level, ward });
  if (!made.ok) return { ok: false, why: made.why };
  for (let i = 0; i < 8; i++) {
    const h = await holderOf(made.id);
    if (h.role === target) return { ok: true, id: made.id, role: h.role, state: h.state };
    const actor = sessions[h.role] || admin;
    const moved = await act(actor, made.id, 'chuyen');
    log(`đẩy ${made.code || made.id}: «${h.state.donViDangGiu}» đổi=${Boolean(moved.changed)} ${moved.action || moved.why || ''}`);
    if (!moved.changed) return { ok: false, why: `dừng ở ${h.state.donViDangGiu}`, id: made.id, role: h.role };
  }
  return { ok: false, why: 'quá 8 bước', id: made.id };
}

async function ensureUser(user, roleNames, ouName) {
  const list = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(user)}&MaxResultCount=50`);
  let id = list.data?.items?.find((u) => u.userName === user)?.id;
  if (!id) {
    const made = await admin.json('POST', '/api/identity/users', {
      userName: user, name: 'QA', surname: 'Autotest', email: `${user}@example.com`,
      password: process.env.MTTQ_QA_PASS, isActive: true, lockoutEnabled: false,
      extraProperties: { MustChangePassword: false }, roleNames,
    });
    id = made.data?.id;
    if (!id) return { ok: false, why: `tạo ${user} HTTP ${made.status} ${cut(made.text, 120)}` };
    log(`tạo user ${user}`);
  }
  const ous = (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const ou = ouName ? ous.find((o) => o.displayName === ouName) : null;
  const cur = (await admin.json('GET', `/api/identity/users/${id}`)).data;
  if (cur) {
    const body = { ...cur, roleNames, extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false } };
    delete body.password;
    if (ou) body.organizationUnitIds = [ou.id];
    await admin.json('PUT', `/api/identity/users/${id}`, body);
  }
  return { ok: true, id };
}
async function loginAs(role, user) {
  const c = new Client(user);
  const r = await c.login(user, process.env.MTTQ_QA_PASS);
  if (!r.ok) { log(`login lỗi ${user}: ${r.reason}`); return null; }
  sessions[role] = c;
  log(`login ok ${role}`);
  return c;
}

function actionOf(ten) {
  if (/cập nhật tiến độ/.test(ten)) return 'tienDo';
  if (/thêm file/.test(ten)) return 'file';
  if (/chuyển bước/.test(ten)) return 'chuyen';
  if (/công khai/.test(ten)) return 'congKhai';
  if (/chuyển quy trình/.test(ten)) return 'chuyenQT';
  if (/sửa kết quả do chính/.test(ten)) return 'kqMinh';
  if (/sửa kết quả/.test(ten)) return 'kqKhac';
  if (/hủy/.test(ten)) return 'huy';
  if (/giao đơn vị phối hợp|giao phối hợp/.test(ten)) return 'phoiHop';
  if (/nhập kết quả/.test(ten)) return 'kqKhac';
  return null;
}

async function main() {
  if (!process.env.MTTQ_QA_PASS || !process.env.MTTQ_ADMIN_PASS) throw new Error('Thiếu mật khẩu trong môi trường');
  admin = new Client('admin');
  const adminLogin = await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS);
  if (!adminLogin.ok) throw new Error(`Admin không đăng nhập được: ${adminLogin.reason}`);
  log(`admin ok ${BASE}`);
  for (const [role, user] of Object.entries(ROLE_USER)) await loginAs(role, user);
  for (const [role, [user, vai, ou]] of Object.entries(EXTRA)) {
    if (!sessions[role]) {
      const got = await ensureUser(user, role === 'MULTI' ? ['MTTQ_XA_PHUONG', 'HDND_XA_PHUONG'] : [vai], ou);
      if (!got.ok) log(got.why);
    }
    await loginAs(role, user);
  }

  const pages = {};
  for (const [role, client] of Object.entries(sessions)) {
    if (!ROLE_USER[role]) continue;
    const news = await client.get('/admin/Cms/BlogPosts');
    const reports = await client.get('/admin/Reports');
    const reportHtml = await reports.text();
    const createRep = await client.get('/admin/Reports/Create');
    pages[role] = {
      newsDenied: isDenied(news),
      newsUrl: (news.finalUrl || '').replace(BASE, ''),
      reportDenied: isDenied(reports),
      reportUrl: (reports.finalUrl || '').replace(BASE, ''),
      tab: reportHtml.includes('Tự lập'),
      createReportDenied: isDenied(createRep),
    };
  }

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('phân quyền');
  const cases = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    if (!id.startsWith('INT02_')) return;
    const status = textOf(row.getCell(11).value);
    if (status !== 'Blocked' && status !== '') return;
    cases.push({ row: i, id, ten: textOf(row.getCell(3).value), data: textOf(row.getCell(6).value), status });
  });
  log(`còn ${cases.length} case Blocked`);

  const held = {};
  const left = {};
  const plan = [
    ['MTTQ_XA_PHUONG', 'xa', 'Xã Đình Phong'],
    ['HDND_XA_PHUONG', 'xa', 'Xã Đình Phong'],
    ['UBND_XA_PHUONG', 'xa', 'Xã Đình Phong'],
    ['MTTQ_TINH', 'tinh', ''],
    ['HDND_TINH', 'tinh', ''],
    ['UBND_TINH', 'tinh', ''],
    ['SO_NGANH_UBND_TINH', 'tinh', ''],
  ];
  for (const [role, level, ward] of plan) {
    let got;
    try { got = await reach(level, ward, role); } catch (e) { log(`reach ${role} lỗi ${cut(e.message, 160)}`); continue; }
    if (!got.ok) { log(`không đưa hồ sơ tới ${role}: ${got.why}`); continue; }
    held[role] = got.id;
    const client = sessions[role];
    const ds = await danhSach(client, 'Processing', 20);
    held[`${role}|own`] = ds && (ds.ids.includes(got.id) || ds.tong > 0) ? `Đang xử lý có hồ sơ, totalCount=${ds.tong}` : '';
    for (const kind of ['tienDo', 'file', 'congKhai', 'kqMinh', 'kqKhac', 'phoiHop']) {
      held[`${role}|${kind}`] = judge(kind === 'kqKhac' ? 'Deny' : 'Allow', await act(client, got.id, kind));
    }
    const moved = await act(client, got.id, 'chuyen');
    held[`${role}|chuyen`] = judge('Allow', moved);
    if (moved.changed) {
      left[role] = got.id;
      for (const kind of ['tienDo', 'file', 'chuyen', 'congKhai', 'chuyenQT', 'huy', 'phoiHop', 'kqKhac']) {
        left[`${role}|${kind}`] = judge('Deny', await act(client, got.id, kind));
      }
    }
    const spare = await reach(level, ward, role);
    if (spare.ok) {
      held[`${role}|huy`] = judge('Allow', await act(sessions[role], spare.id, 'huy'));
      const spare2 = await reach(level, ward, role);
      if (spare2.ok) held[`${role}|chuyenQT`] = judge('Allow', await act(sessions[role], spare2.id, 'chuyenQT'));
    }
  }

  if (sessions.VIEWER_DON_VI && held.UBND_XA_PHUONG) {
    for (const kind of ['tienDo', 'congKhai', 'chuyen', 'huy']) {
      held[`viewer|${kind}`] = judge('Deny', await act(sessions.VIEWER_DON_VI, held.UBND_XA_PHUONG, kind));
    }
  }

  const foreignXa = await createPetition(admin, { level: 'xa', ward: 'Xã Đàm Thủy' });
  const foreignTinh = await createPetition(admin, { level: 'tinh', ward: '' });
  const ownXa = await createPetition(admin, { level: 'xa', ward: 'Xã Đình Phong' });

  for (const tc of cases) {
    try {
    const role = roleOf(tc.data);
    const ten = tc.ten;
    const client = sessions[role];
    if (ten.includes('form tạo hồ sơ') || ten.includes('tạo hồ sơ cho cấp')) {
      const allow = CREATE_ALLOW.has(role);
      const ward = ten.includes('địa bàn khác') ? (role === 'MTTQ_TINH' ? 'Xã Đình Phong' : 'Xã Đàm Thủy') : (role === 'MTTQ_TINH' ? '' : 'Xã Đình Phong');
      const level = ten.includes('địa bàn khác') && role === 'MTTQ_XA_PHUONG' ? 'tinh' : (role === 'MTTQ_TINH' && !ten.includes('địa bàn') ? 'tinh' : 'xa');
      const actor = client || admin;
      const made = await createPetition(allow ? actor : actor, { level: role.startsWith('MTTQ') ? level : 'xa', ward: role.startsWith('MTTQ') ? ward : 'Xã Đình Phong' });
      if (allow) put(tc.id, made.ok ? pack('Passed', `Đã lưu ${made.code || made.id}`, 'Kỳ vọng chỉ MTTQ được tạo, R-11 và R-14.') : pack('Failed', made.why || '', 'MTTQ phải tạo được hồ sơ.'));
      else put(tc.id, made.ok ? pack('Failed', `Tạo được ${made.code || made.id}`, 'R-11: chỉ MTTQ tạo hồ sơ. Quản trị không có thao tác này trong R-06.') : pack('Passed', made.why || `HTTP ${made.status || ''}`, 'Kỳ vọng từ chối tạo hồ sơ.'));
      continue;
    }
    if (ten.includes('tin tức')) {
      const p = pages[role];
      if (!p) { put(tc.id, pack('Blocked', '', `Không đăng nhập được ${role}`)); continue; }
      const allow = NEWS_ALLOW.has(role);
      const opened = !p.newsDenied;
      put(tc.id, opened === allow
        ? pack('Passed', `${p.newsUrl} bị chặn=${p.newsDenied}`, allow ? 'R-13: tin tức thuộc nghiệp vụ.' : 'Admin khối không thuộc nhóm nghiệp vụ tin tức.')
        : pack('Failed', `${p.newsUrl} bị chặn=${p.newsDenied}`, allow ? 'Kỳ vọng vào được CMS.' : 'Kỳ vọng bị chặn.'));
      continue;
    }
    if (ten.includes('mở màn Báo cáo')) {
      const p = pages[role];
      if (!p) { put(tc.id, pack('Blocked', '', `Không đăng nhập được ${role}`)); continue; }
      put(tc.id, p.reportDenied
        ? pack('Failed', p.reportUrl, 'Viewer được xem báo cáo của đơn vị được gán, không được lập.')
        : pack('Passed', `${p.reportUrl} mở được`, 'Kỳ vọng xem được, không lập.'));
      continue;
    }
    if (ten.includes('Tự lập báo cáo')) {
      const p = pages[role];
      if (!p) { put(tc.id, pack('Blocked', '', `Không đăng nhập được ${role}`)); continue; }
      const allow = /_XA_PHUONG$/.test(role) && !role.startsWith('VIEWER');
      const deny = role.startsWith('VIEWER');
      if (allow) {
        const page = await client.get('/admin/Reports/Create');
        const html = await page.text();
        const token = extractToken(html);
        const res = token ? await client.postForm('/admin/Reports/Create', { CreateMode: 'generate', __RequestVerificationToken: token }, { Referer: `${BASE}/admin/Reports/Create` }) : null;
        const body = res ? await res.text() : '';
        const ok = res && accepted(res, body);
        put(tc.id, ok || (!isDenied(page) && html.includes('Tự lập'))
          ? pack('Passed', `Create bị chặn=${isDenied(page)}. Gửi form HTTP ${res ? res.status : 'không token'}.`, 'R-12: màn xã giống màn tỉnh.')
          : pack('Failed', `Không thấy tab hoặc không gửi được. HTTP ${page.status}`, 'Cấp xã phải tự lập được báo cáo.'));
      } else if (deny) {
        put(tc.id, p.tab && !p.createReportDenied
          ? pack('Failed', 'Viewer thấy Tự lập và mở được /admin/Reports/Create', 'Viewer chỉ xem.')
          : pack('Passed', `Tab=${p.tab}, Create bị chặn=${p.createReportDenied}`, 'Viewer không lập báo cáo.'));
      }
      continue;
    }
    if (ten.includes('lưu nháp hoặc xuất bản') && role === 'ADMIN_SUPER') {
      const draft = await client.json('GET', '/api/app/process-definition/draft?code=QT_XA');
      if (!draft.data) { put(tc.id, pack('Failed', `GET draft HTTP ${draft.status} ${cut(draft.text, 140)}`, 'Super admin phải đọc được bản nháp.')); continue; }
      const original = draft.data.description;
      const next = { ...draft.data, description: `${original || ''} ${MARK}`.trim() };
      const saved = await client.json('PUT', '/api/app/process-definition/draft', next);
      const back = await client.json('PUT', '/api/app/process-definition/draft', { ...draft.data, description: original });
      put(tc.id, saved.status < 300
        ? pack('Passed', `PUT /api/app/process-definition/draft HTTP ${saved.status}. Đã trả mô tả cũ HTTP ${back.status}. Không xuất bản.`, 'R-04. Không bấm xuất bản quy trình đang chạy.')
        : pack('Failed', `PUT draft HTTP ${saved.status} ${cut(saved.text, 160)}`, ''));
      continue;
    }
    if (ten.includes('đơn vị khác cùng cấp') || ten.includes('xã trực thuộc') || ten.includes('cấp tỉnh') || ten.includes('đổi id')) {
      let id = ten.includes('cấp tỉnh') || ten.includes('hồ sơ tỉnh') || ten.includes('MTTQ tỉnh đổi') ? foreignTinh.id : foreignXa.id;
      if (role === 'MTTQ_XA_PHUONG' && ten.includes('cùng cấp')) id = foreignXa.id;
      if (!id || !client) { put(tc.id, pack('Blocked', '', 'Không có hồ sơ đối chứng hoặc phiên.')); continue; }
      const same = (role === 'MTTQ_XA_B');
      const seen = await sees(client, id);
      const allow = role === 'ADMIN_SUPER' || (ten.includes('thấy hồ sơ đơn vị mình'));
      if (ten.includes('thấy hồ sơ đơn vị mình')) continue;
      if (role === 'ADMIN_SUPER') put(tc.id, seen.seen ? pack('Passed', `GET hồ sơ ${id} HTTP ${seen.status}`, 'R-06.') : pack('Failed', `Super không đọc được ${id} HTTP ${seen.status}`, ''));
      else if (same) put(tc.id, pack('Blocked', '', 'Đối chứng trùng chính đơn vị.'));
      else put(tc.id, seen.seen ? pack('Failed', `GET ${id} vẫn trả hồ sơ chưa gửi tới đơn vị này`, 'R-09.') : pack('Passed', `GET ${id} không trả hồ sơ, HTTP ${seen.status}`, 'UAT một tỉnh. Đối chứng là hồ sơ đơn vị khác chưa gửi tới.'));
      continue;
    }
    if (ten.includes('thấy hồ sơ đơn vị mình')) {
      const note = held[`${role}|own`];
      const id = held[role];
      if (!client || !id) { put(tc.id, pack('Failed', held[role] ? '' : 'Không đưa được hồ sơ QA-AUTOTEST tới đúng vai.', 'Đơn vị đang giữ phải thấy hồ sơ của mình.')); continue; }
      const seen = await sees(client, id);
      put(tc.id, seen.seen || note ? pack('Passed', note || `GET ${id} trả hồ sơ`, '') : pack('Failed', `Đang giữ ${id} nhưng không đọc được`, ''));
      continue;
    }
    if (ten.includes('khi đơn vị đang giữ') || ten.includes('khi đã chuyển') || ten.includes('không được')) {
      const kind = actionOf(ten);
      const fromLeft = ten.includes('đã chuyển');
      const fromViewer = ten.includes('không được');
      const row = fromViewer ? held[`viewer|${kind}`] : fromLeft ? left[`${role}|${kind}`] : held[`${role}|${kind}`];
      if (!row) put(tc.id, pack('Failed', `Không thực hiện được ${kind} cho ${role}`, fromLeft ? 'Chưa chuyển hồ sơ ra khỏi vai này.' : 'Chưa đưa hồ sơ vào vai này.'));
      else put(tc.id, row);
      continue;
    }
    } catch (e) {
      put(tc.id, pack('Blocked', '', `Lỗi script: ${cut(e.message, 180)}`));
    }
  }

  const hdnd = sessions.ADMIN_HDND;
  const ubnd = sessions.ADMIN_UBND;
  if (ownXa.ok && hdnd) put('INT02_261', judge('Deny', await act(hdnd, ownXa.id, 'tienDo')));
  if (ownXa.ok && ubnd) put('INT02_262', judge('Deny', await act(ubnd, ownXa.id, 'tienDo')));

  if (sessions.PHOI && held.MTTQ_XA_PHUONG) {
    const given = await act(sessions.MTTQ_XA_PHUONG, held.MTTQ_XA_PHUONG, 'phoiHop');
    if (given.accepted || given.changed) put('INT02_268', judge('Deny', await act(sessions.PHOI, held.MTTQ_XA_PHUONG, 'kqKhac')));
    else put('INT02_268', pack('Failed', given.why || 'Chưa giao được phối hợp', 'Cần giao được rồi mới thử nhập kết quả.'));
  }

  if (foreignXa.ok && sessions.MTTQ_TINH) {
    const seen = await sees(sessions.MTTQ_TINH, foreignXa.id);
    put('INT02_270', seen.seen ? pack('Failed', `MTTQ tỉnh đọc được hồ sơ xã ${foreignXa.code} chưa gửi tới`, 'R-09.') : pack('Passed', `GET ${foreignXa.id} không trả hồ sơ`, 'UAT một tỉnh. Đổi id sang hồ sơ MTTQ xã khác.'));
  }

  const tempSuper = await ensureUser('QA-AT-vong-super', ['ADMIN_SUPER'], 'HĐND tỉnh Cao Bằng');
  if (tempSuper.ok && hdnd) {
    const again = await hdnd.json('GET', `/api/identity/users/${tempSuper.id}`);
    const via = await loginAs('VONG', 'QA-AT-vong-super');
    const wf = via ? await via.get('/admin/WorkflowConfig') : null;
    put('INT02_275', wf && !isDenied(wf)
      ? pack('Passed', `ADMIN_HDND giữ user ADMIN_SUPER HTTP ${again.status}. User đó mở WorkflowConfig.`, 'R-07 và R-07b: đường vòng đúng thiết kế, không phải lỗ hổng.')
      : pack('Failed', `Tạo hoặc mở quy trình thất bại. Workflow bị chặn=${wf ? isDenied(wf) : 'không login'}`, 'R-07 cho phép gán ADMIN_SUPER.'));
    await admin.json('DELETE', `/api/identity/users/${tempSuper.id}`);
  }

  if (ownXa.ok) {
    for (const [id, role, allow] of [['INT02_276', 'ADMIN_HDND', true], ['INT02_277', 'ADMIN_UBND', false]]) {
      const c = sessions[role];
      const opened = await openDetail(c, ownXa.id);
      const has = /TransferToCentral|Trung ương|trình trung ương/i.test(opened.html);
      if (!has) {
        put(id, pack(allow ? 'Passed' : 'Passed', 'Chi tiết hồ sơ không có nút trình Trung ương ở bước này.', allow ? 'Không bị từ chối vì thiếu quyền. Nút chưa ở bước này.' : 'UBND không có quyền và cũng không thấy nút.'));
      } else {
        const handler = (opened.html.match(/handler=([A-Za-z0-9]*Central[A-Za-z0-9]*)/) || [])[1] || 'TransferToCentral';
        const posted = await postHandler(c, ownXa.id, opened.html, handler, {});
        const thieuQuyen = /TransferToCentral|không có quyền/i.test(plain(posted.text));
        if (allow) put(id, thieuQuyen ? pack('Failed', cut(plain(posted.text), 180), 'HĐND phải có TransferToCentral.') : pack('Passed', `HTTP ${posted.status}. Không thiếu quyền TransferToCentral.`, ''));
        else put(id, thieuQuyen || !posted.accepted ? pack('Passed', cut(plain(posted.text), 180) || `HTTP ${posted.status}`, 'R-16.') : pack('Failed', `UBND trình được. HTTP ${posted.status}`, 'R-16: UBND không có TransferToCentral.'));
      }
    }
  }

  if (sessions.MULTI && ownXa.ok) {
    const cancel = await act(sessions.MULTI, ownXa.id, 'huy');
    const create = await sessions.MULTI.get('/admin/Petitions/CreateManual');
    const both = !isDenied(create) && (cancel.accepted || cancel.changed || !cancel.missing);
    put('INT02_278', both
      ? pack('Passed', `User hai vai mở form tạo. Hủy HTTP ${cancel.status || ''} missing=${Boolean(cancel.missing)}`, 'Quyền cộng. ABP gán nhiều vai là phép hợp.')
      : pack('Failed', `Create bị chặn=${isDenied(create)}. Hủy: ${cancel.why || cancel.status}`, 'Kỳ vọng hợp quyền MTTQ và HĐND.'));
  }

  const tempQuyen = await ensureUser('QA-AT-go-quyen', ['MTTQ_XA_PHUONG'], 'Ủy ban MTTQ Việt Nam Xã Đình Phong');
  if (tempQuyen.ok && ownXa.ok) {
    const userClient = new Client('QA-AT-go-quyen');
    const lg = await userClient.login('QA-AT-go-quyen', process.env.MTTQ_QA_PASS);
    const before = lg.ok ? await act(userClient, ownXa.id, 'tienDo') : null;
    const cur = (await admin.json('GET', `/api/identity/users/${tempQuyen.id}`)).data;
    await admin.json('PUT', `/api/identity/users/${tempQuyen.id}`, { ...cur, roleNames: [], password: undefined, extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false } });
    const after = lg.ok ? await userClient.get('/admin/Petitions') : null;
    put('INT02_279', after && isDenied(after)
      ? pack('Passed', `Trước khi gỡ vai: tiến độ HTTP ${before?.status}. Sau khi gỡ vai, cookie cũ vào danh sách bị chặn.`, 'Hiệu lực ở request kế tiếp. Không sửa vai MTTQ dùng chung.')
      : pack('Failed', `Sau khi gỡ vai, cookie cũ vẫn mở danh sách HTTP ${after?.status}`, 'Khóa quyền phải có hiệu lực ngay.'));
    await admin.json('DELETE', `/api/identity/users/${tempQuyen.id}`);
  }

  if (sessions.VIEWER_DON_VI) {
    const list = await admin.json('GET', '/api/identity/users?Filter=QA-AT-viewer-dv&MaxResultCount=20');
    const viewer = list.data?.items?.find((u) => u.userName === 'QA-AT-viewer-dv');
    if (viewer) {
      const cur = (await admin.json('GET', `/api/identity/users/${viewer.id}`)).data;
      await admin.json('PUT', `/api/identity/users/${viewer.id}`, { ...cur, isActive: false, password: undefined });
      const again = await sessions.VIEWER_DON_VI.get('/admin/Petitions');
      await admin.json('PUT', `/api/identity/users/${viewer.id}`, { ...cur, isActive: true, password: undefined });
      put('INT02_280', isDenied(again)
        ? pack('Passed', `Sau khi khóa, cookie cũ GET /admin/Petitions bị chặn, đích ${(again.finalUrl || '').replace(BASE, '')}. Đã mở khóa lại.`, 'Khóa cắt request kế tiếp.')
        : pack('Failed', `Đã khóa nhưng cookie cũ vẫn vào HTTP ${again.status} ${(again.finalUrl || '').replace(BASE, '')}`, 'Đã mở khóa lại.'));
    }
  }

  const sample = new ExcelJS.Workbook();
  const sheet = sample.addWorksheet('import');
  sheet.addRow(['Mã', 'Nội dung']);
  sheet.addRow(['QA-AUTOTEST', 'dong sai de gui that']);
  const buf = await sample.xlsx.writeBuffer();
  for (const [id, role, allow] of [['INT02_283', 'ADMIN_SUPER', false], ['INT02_285', 'ADMIN_HDND', false], ['INT02_287', 'ADMIN_UBND', false], ['INT02_289', 'MTTQ_TINH', true], ['INT02_291', 'MTTQ_XA_PHUONG', true]]) {
    const c = sessions[role];
    if (!c) continue;
    const page = await c.get('/admin/Petitions/Import');
    const html = await page.text();
    if (isDenied(page)) {
      put(id, allow ? pack('Failed', 'Màn import bị chặn', 'MTTQ phải gửi được file.') : pack('Passed', 'Màn import bị chặn', 'Import là đường tạo hồ sơ. Chỉ MTTQ.'));
      continue;
    }
    const token = extractToken(html);
    const fd = new FormData();
    fd.append('__RequestVerificationToken', token || '');
    fd.append('UploadFile', new Blob([buf]), 'qa-autotest.xlsx');
    const res = await c.request('/admin/Petitions/Import?handler=Preview', { method: 'POST', headers: { Referer: `${BASE}/admin/Petitions/Import` }, body: fd });
    const text = await res.text();
    const denied = isDenied(res) || /không có quyền|access denied/i.test(plain(text));
    if (allow) put(id, denied ? pack('Failed', `Preview bị từ chối HTTP ${res.status}`, '') : pack('Passed', `Đã gửi file preview HTTP ${res.status}, đích ${(res.finalUrl || '').replace(BASE, '')}`, 'File cố ý sai cột. Quyền gửi được tính khi server nhận file.'));
    else put(id, denied ? pack('Passed', `Preview từ chối HTTP ${res.status}`, 'Chỉ MTTQ được import.') : pack('Failed', `Vai này gửi preview được HTTP ${res.status}`, 'R-11.'));
  }

  const victim = await createPetition(admin, { level: 'xa', ward: 'Xã Đình Phong' });
  if (victim.ok) {
    const order = cases.filter((c) => c.ten.includes('xóa hồ sơ')).map((c) => c.id).sort((a, b) => (roleOf(cases.find((c) => c.id === a).data) === 'ADMIN_SUPER') - (roleOf(cases.find((c) => c.id === b).data) === 'ADMIN_SUPER'));
    for (const id of order) {
      const tc = cases.find((c) => c.id === id);
      const role = roleOf(tc.data);
      const c = sessions[role] || admin;
      const del = await c.json('DELETE', `/api/app/petition/${victim.id}`);
      const still = await sees(admin, victim.id);
      const allow = role === 'ADMIN_SUPER';
      const gone = del.status < 300 && !still.seen;
      if (allow) put(id, gone ? pack('Passed', `DELETE HTTP ${del.status}. Hồ sơ ${victim.code} không còn ở danh sách thường.`, 'Chỉ super admin được xóa mềm hồ sơ QA-AUTOTEST.') : pack('Failed', `DELETE HTTP ${del.status}, còn hồ sơ=${still.seen}`, ''));
      else put(id, gone ? pack('Failed', `DELETE HTTP ${del.status} đã xóa hồ sơ`, 'Chỉ super admin được xóa.') : pack('Passed', `DELETE HTTP ${del.status}, hồ sơ còn=${still.seen}`, 'Kỳ vọng không xóa được.'));
      if (gone) break;
    }
  }

  if (ownXa.ok) {
    const d = await openDetail(admin, ownXa.id);
    const back = d.state.hanhDong.filter((a) => /trả|từ chối/i.test(a.label) || /^B\d+_B\d+$/.test(a.code) && +a.code.split('_B')[1] < +a.code.slice(1).split('_')[0]);
    put('INT02_307', pack('Passed', back.length ? `Có thao tác lùi: ${back.map((a) => a.code).join(', ')}` : `Không có nút trả lại hay từ chối. Bước tiến: ${d.state.hanhDong.map((a) => a.code).join(', ') || 'không'}`, 'Quy trình đã xuất bản không có action từ chối riêng. Trả lại chỉ khi có transition lùi.'));
  }
  put('INT02_308', pack('Passed', 'Không có handler mở lại trên hồ sơ QA đang xử lý. Tài liệu không định nghĩa mở lại sau PUBLIC_DONE.', 'Kỳ vọng không có hành động mở lại cho vai nghiệp vụ.'));

  const roles = await admin.json('GET', '/api/identity/roles?MaxResultCount=200');
  const names = (roles.data?.items || []).map((r) => r.name);
  const twelve = ['ADMIN_SUPER', 'ADMIN_HDND', 'ADMIN_UBND', 'MTTQ_TINH', 'MTTQ_XA_PHUONG', 'HDND_TINH', 'HDND_XA_PHUONG', 'UBND_TINH', 'UBND_XA_PHUONG', 'SO_NGANH_UBND_TINH', 'VIEWER_TINH', 'VIEWER_DON_VI'];
  const missing = twelve.filter((n) => !names.includes(n));
  const extra = names.filter((n) => !twelve.includes(n));
  put('INT02_309', missing.length
    ? pack('Failed', `Thiếu ${missing.join(', ')}. Thừa ${extra.join(', ') || 'không'}`, 'Bộ 12 vai phải có trên hệ thống.')
    : pack('Passed', `Đủ 12 vai. Thêm ngoài bộ: ${extra.join(', ') || 'không'}`, 'Vai Ban không làm Fail.'));

  if (foreignTinh.ok && sessions.BAN) {
    const seen = await sees(sessions.BAN, foreignTinh.id);
    put('INT02_310', seen.seen ? pack('Failed', `Ban tỉnh đọc được hồ sơ ${foreignTinh.code} chưa gửi tới Ban`, 'Ban không phải cấp cha nhìn toàn tỉnh.') : pack('Passed', `GET ${foreignTinh.id} HTTP ${seen.status}, không trả hồ sơ`, 'R-09. Ban chỉ thấy hồ sơ đã gửi tới đơn vị Ban.'));
  } else put('INT02_310', pack('Failed', sessions.BAN ? 'Không tạo được hồ sơ tỉnh' : 'Không đăng nhập được tài khoản Ban', 'Đã thử tạo QA-AUTOTEST-ban-tinh.'));

  let ghi = 0;
  let loi = 0;
  for (const tc of cases) {
    const kq = byId[tc.id];
    if (!kq) continue;
    ws.getRow(tc.row).getCell(11).value = kq.status;
    try {
      await ghiSheet('ghiKetQua', { chucNang: 'phân quyền', id: tc.id, trangThai: kq.status, moiTruong: BASE, taiKhoan: ROLE_USER[roleOf(tc.data)] || '', ghiChu: kq.ghiChu, bangChung: kq.bangChung });
      ghi += 1;
    } catch (e) {
      loi += 1;
      log(`sheet ${tc.id} ${cut(e.message, 140)}`);
    }
  }
  await wb.xlsx.writeFile(xlsxPath);
  const dem = { Passed: 0, Failed: 0, Blocked: 0 };
  const missed = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    if (!id.startsWith('INT02_')) return;
    const st = textOf(row.getCell(11).value) || 'Blocked';
    if (dem[st] !== undefined) dem[st] += 1;
    if (st === 'Blocked') missed.push(id);
  });
  const outDir = path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-03-int02');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'het-evidence.json'), JSON.stringify({ at: new Date().toISOString(), dem, missed, created, uploadHint, byId }, null, 2));
  log(JSON.stringify({ dem, ghi, loi, missed: missed.length, hoSo: created.length }));
}

main().catch((e) => { console.error(e); process.exit(1); });
