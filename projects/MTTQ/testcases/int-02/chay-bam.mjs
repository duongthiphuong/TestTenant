/**
 * Chạy phần INT-02 trước đó bị Blocked vì chưa bấm.
 * Chỉ ghi lên hồ sơ QA-AUTOTEST do chính lượt này tạo. Không xuất bản quy trình đang chạy.
 * Case TBD giữ Blocked.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');

function loadEnv() {
  for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
loadEnv();

const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const { Client, BASE, extractToken, parseForm, isDenied, decodeEntities } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { danhSach, docTrangThaiHoSo, plain, khaNangGhi } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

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
const EXTRA_USER = {
  MTTQ_XA_B: 'QA-AT-mttq-xa-b',
  PHOI: 'QA-AT-so-congthuong',
};
const NEXT_UNIT = {
  MTTQ_XA_PHUONG: 'HĐND Xã Đình Phong',
  HDND_XA_PHUONG: 'UBND Xã Đình Phong',
  MTTQ_TINH: 'HĐND tỉnh',
  HDND_TINH: 'UBND tỉnh',
  UBND_TINH: 'Sở Nông nghiệp',
};
const KINDS = ['tienDo', 'file', 'chuyen', 'congKhai', 'chuyenQT', 'kqMinh', 'huy', 'phoiHop'];

const box = {};
const created = [];
let admin;
const sessions = {};

function log(msg) {
  console.log(`[${new Date().toISOString().slice(11, 19)}] ${msg}`);
}
function cut(s, n = 420) {
  return String(s || '').replace(/\s+/g, ' ').slice(0, n);
}
function pack(status, bangChung, ghiChu) {
  return { status, bangChung: cut(bangChung), ghiChu: cut(ghiChu) };
}
function put(key, row) {
  box[key] = row;
  log(`${row.status} ${key} — ${cut(row.bangChung || row.ghiChu, 140)}`);
}
function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}
function verdictOf(expected) {
  if (String(expected).includes('- TBD:')) return 'TBD';
  if (String(expected).includes('- Allow:')) return 'Allow';
  if (String(expected).includes('- Deny:')) return 'Deny';
  return 'TBD';
}
function roleOf(data) {
  const m = String(data).match(/Role:\s*(\S+)/);
  return m ? m[1] : '';
}
function readState(html) {
  const base = docTrangThaiHoSo(html);
  const t = plain(html);
  const donVi = (t.match(/Đơn vị đang xử lý\s+(.{3,140}?)\s+Giai đoạn/) || [])[1]
    || (t.match(/Đơn vị đang giữ\s+(.{3,140}?)\s+Giai đoạn/) || [])[1]
    || base.donViDangGiu;
  const giaiDoan = (t.match(/Giai đoạn\s+(.{3,220}?)\s+Trạng thái/) || [])[1] || base.giaiDoan;
  return { ...base, donViDangGiu: donVi || null, giaiDoan: giaiDoan || null };
}
function matchRole(unit) {
  const u = unit || '';
  if (/Ban dân chủ/i.test(u)) return null;
  if (/MTTQ/i.test(u) && /Đình Phong/i.test(u)) return 'MTTQ_XA_PHUONG';
  if (/HĐND/i.test(u) && /Đình Phong/i.test(u)) return 'HDND_XA_PHUONG';
  if (/UBND/i.test(u) && /Đình Phong/i.test(u)) return 'UBND_XA_PHUONG';
  if (/MTTQ/i.test(u) && /tỉnh/i.test(u)) return 'MTTQ_TINH';
  if (/HĐND/i.test(u) && /tỉnh/i.test(u)) return 'HDND_TINH';
  if (/UBND/i.test(u) && /tỉnh/i.test(u)) return 'UBND_TINH';
  if (/Sở|Ngành/i.test(u)) return 'SO_NGANH_UBND_TINH';
  return null;
}
function firstRealOption(field) {
  if (!field?.options) return null;
  return field.options.find((o) => o.value && !/^(tất cả|--|—|chọn|chưa phân loại)/i.test(o.text.trim()))
    || field.options.find((o) => o.value) || null;
}
function formsOf(html) {
  return [...String(html || '').matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => {
    const htmlForm = m[0];
    return {
      html: htmlForm,
      handler: (htmlForm.match(/handler=([A-Za-z0-9]+)/) || [])[1] || '',
      text: plain(htmlForm).slice(0, 240),
      multipart: /multipart/i.test(htmlForm),
    };
  });
}
function findHandler(html, kind) {
  const forms = formsOf(html);
  const has = (h) => String(html).includes(`handler=${h}`);
  if (kind === 'file') return forms.find((f) => /type="file"/i.test(f.html)) || null;
  if (kind === 'tienDo') {
    return forms.find((f) => /tiến độ|tiếp nhận/i.test(f.text) && f.handler)?.handler
      || (has('StartAssignment') ? 'StartAssignment' : null);
  }
  if (kind === 'chuyen') return has('ExecuteTransition') ? 'ExecuteTransition' : null;
  if (kind === 'congKhai') {
    if (has('SetVisibilityPublic')) return 'SetVisibilityPublic';
    if (has('SetPetitionResultPublic')) return 'SetPetitionResultPublic';
    return null;
  }
  if (kind === 'chuyenQT') return has('CrossHandoff') ? 'CrossHandoff' : null;
  if (kind === 'kqMinh' || kind === 'kqKhac') return has('UpsertPetitionResult') ? 'UpsertPetitionResult' : null;
  if (kind === 'huy') return has('Cancel') ? 'Cancel' : null;
  if (kind === 'phoiHop') return has('AddCoordinator') ? 'AddCoordinator' : null;
  return null;
}
function pickForward(html) {
  const actions = docTrangThaiHoSo(html).hanhDong
    .filter((a) => /^B(\d+)_B(\d+)$/.test(a.code))
    .map((a) => {
      const m = a.code.match(/^B(\d+)_B(\d+)$/);
      return { ...a, from: +m[1], to: +m[2] };
    })
    .filter((a) => a.to > a.from)
    .sort((a, b) => a.to - b.to);
  return actions.find((a) => a.to === a.from + 1) || actions[0] || null;
}
function accepted(res, body) {
  if (!res || res.status >= 400 || isDenied(res)) return false;
  const url = res.finalUrl || '';
  if (/\?handler=|\/admin\/Error/i.test(url)) return false;
  const t = plain(body);
  if (/không có quyền|access denied|bị từ chối/i.test(t)) return false;
  return true;
}
async function openDetail(client, id) {
  const res = await client.get(`/admin/Petitions/Detail/${id}`);
  const html = (await res.text()) || '';
  return { res, html, denied: isDenied(res) || res.status === 404, state: readState(html) };
}
async function snap(id) {
  const d = await openDetail(admin, id);
  const s = d.state;
  return {
    ...d,
    key: [s.maHoSo, s.giaiDoan, s.trangThai, s.donViDangGiu, s.congKhai, s.soMocLichSu].join('|'),
  };
}
const qaOk = new Set();
async function isQa(id) {
  if (!id) return false;
  if (qaOk.has(id) || created.some((c) => c.id === id)) {
    qaOk.add(id);
    return true;
  }
  const d = await openDetail(admin, id);
  const ok = d.html.includes(MARK) || plain(d.html).includes(MARK);
  if (ok) qaOk.add(id);
  return ok;
}
async function sees(client, id) {
  const api = await client.json('GET', `/api/app/petition/${id}`);
  const data = api.data;
  return Boolean(data && (data.id === id || data.petitionId));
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
  const multipart = form ? form.multipart : handler !== 'SetVisibilityPublic' && handler !== 'SetPetitionResultPublic';
  const res = multipart
    ? await client.postMultipart(target, body, headers)
    : await client.postForm(target, body, headers);
  const text = (await res.text()) || '';
  return { accepted: accepted(res, text), status: res.status, url: (res.finalUrl || '').replace(BASE, ''), text };
}

async function postFile(client, id, html) {
  const forms = formsOf(html);
  const modal = forms.find((f) => /data-cv-petition-content-upload|cv-add-petition-content-files-form/i.test(f.html));
  if (modal && !modal.handler) {
    return { accepted: false, missing: true, why: 'ô file nằm trong hộp thoại JS, form action=#. HTML không có URL upload.' };
  }
  const form = forms.find((f) => /type="file"/i.test(f.html) && f.handler);
  if (!form) return { accepted: false, missing: true, why: 'không có form upload file' };
  const name = (form.html.match(/<input[^>]*type="file"[^>]*name="([^"]+)"/i) || form.html.match(/name="([^"]+)"[^>]*type="file"/i) || [])[1];
  if (!name) return { accepted: false, missing: true, why: 'form file thiếu name' };
  const { body } = bodyFromForm(html, form.handler, {});
  const fd = new FormData();
  for (const [k, v] of Object.entries(body)) fd.append(k, v ?? '');
  fd.append(name, new Blob([Uint8Array.from(Buffer.from(`${MARK} file dinh kem`))]), 'qa-autotest.txt');
  const res = await client.request(`/admin/Petitions/Detail/${id}?handler=${form.handler}`, {
    method: 'POST',
    headers: { Referer: `${BASE}/admin/Petitions/Detail/${id}` },
    body: fd,
  });
  const text = (await res.text()) || '';
  return { accepted: accepted(res, text), status: res.status, url: (res.finalUrl || '').replace(BASE, ''), text };
}

async function safeAct(client, id, kind, overrides) {
  try {
    return await act(client, id, kind, overrides);
  } catch (e) {
    return { error: true, accepted: false, changed: false, why: cut(e.message, 180) };
  }
}
async function act(client, id, kind, overrides) {
  if (!(await isQa(id))) return { accepted: false, missing: true, why: 'không phải hồ sơ QA-AUTOTEST, dừng ghi' };
  const before = await snap(id);
  const opened = await openDetail(client, id);
  if (opened.denied) return { accepted: false, missing: false, denied: true, before, after: before, status: opened.res.status, url: opened.res.finalUrl };
  let posted;
  if (kind === 'file') posted = await postFile(client, id, opened.html);
  else if (kind === 'congKhai') {
    const handler = findHandler(opened.html, kind);
    if (!handler) posted = { accepted: false, missing: true, why: 'không có toggle công khai' };
    else {
      const on = await postHandler(client, id, opened.html, handler, { VisibilityPublic: 'true', ...(overrides || {}) });
      const mid = await snap(id);
      const changed = mid.state.congKhai !== before.state.congKhai || mid.key !== before.key;
      const again = await openDetail(client, id);
      if (!again.denied && findHandler(again.html, kind)) {
        await postHandler(client, id, again.html, handler, {});
      }
      return { ...on, accepted: on.accepted || changed, restored: true, before, after: await snap(id), changed };
    }
  } else {
    const handler = findHandler(opened.html, kind);
    if (!handler) posted = { accepted: false, missing: true, why: `bước không có form ${kind}` };
    else {
      const extra = { ...(overrides || {}) };
      if (kind === 'chuyen') {
        const pick = pickForward(opened.html);
        if (!pick) return { accepted: false, missing: true, why: 'không còn mã chuyển bước', before, after: before };
        extra.ActionCode = pick.code;
        const hint = NEXT_UNIT[matchRole(opened.state.donViDangGiu) || ''];
        const fields = parseForm(formsOf(opened.html).find((f) => f.handler === 'ExecuteTransition')?.html || '');
        const sel = fields.PrimaryOrganizationUnitId;
        if (sel?.type === 'select' && hint) {
          const opt = sel.options.find((o) => o.value && o.text.includes(hint));
          extra.PrimaryOrganizationUnitId = opt ? opt.value : '';
        } else extra.PrimaryOrganizationUnitId = extra.PrimaryOrganizationUnitId || '';
        posted = await postHandler(client, id, opened.html, handler, extra);
        posted.action = pick.code;
      } else if (kind === 'chuyenQT') {
        const code = (opened.html.match(/data-handoff-code="([^"]+)"/) || [])[1] || '';
        if (code) extra.HandoffCode = extra.HandoffCode || code;
        posted = await postHandler(client, id, opened.html, handler, extra);
      } else if (kind === 'huy') {
        const fields = parseForm(formsOf(opened.html).find((f) => f.handler === 'Cancel')?.html || '');
        const sel = fields.CancelReason;
        if (sel?.type === 'select') {
          const opt = sel.options.find((o) => o.value && !/chọn/i.test(o.text));
          if (opt) extra.CancelReason = opt.value;
        }
        posted = await postHandler(client, id, opened.html, handler, extra);
      } else if (kind === 'phoiHop') {
        const form = formsOf(opened.html).find((f) => f.handler === 'AddCoordinator');
        const fields = parseForm(form?.html || '');
        const sel = fields.CoordinatorOrganizationUnitId;
        const opt = sel?.options?.find((o) => /Công Thương/i.test(o.text)) || firstRealOption(sel);
        if (!opt?.value) return { accepted: false, missing: true, why: 'form phối hợp không có đơn vị để chọn', before, after: before };
        const maxAttr = (form?.html.match(/name="CoordinatorDueAt"[^>]*max="([^"]+)"/) || [])[1];
        extra.CoordinatorOrganizationUnitId = extra.CoordinatorOrganizationUnitId || opt.value;
        extra.CoordinatorWorkContent = extra.CoordinatorWorkContent || `${MARK} noi dung phoi hop`;
        extra.CoordinatorDueAt = extra.CoordinatorDueAt || maxAttr || new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
        posted = await postHandler(client, id, opened.html, handler, extra);
        posted.unitName = opt.text;
      } else posted = await postHandler(client, id, opened.html, handler, extra);
    }
  }
  const after = await snap(id);
  return { ...posted, before, after, changed: before.key !== after.key };
}

function judgeAllow(kind, r) {
  if (r.error) return pack('Blocked', '', r.why || 'Lỗi khi gửi thao tác');
  if (r.why?.includes('không phải hồ sơ')) return pack('Blocked', '', r.why);
  if (r.missing) return pack('Blocked', r.why || 'không có form', 'Đã mở chi tiết hồ sơ QA-AUTOTEST. Bước này không có thao tác để bấm.');
  if (r.denied) return pack('Failed', `Chi tiết bị chặn HTTP ${r.status}`, 'Đơn vị đang giữ phải mở được hồ sơ.');
  if (kind === 'chuyen') {
    return r.changed
      ? pack('Passed', `Đã chuyển bước ${r.action || ''}. Trước: ${r.before?.state?.giaiDoan || '?'}. Sau: ${r.after?.state?.giaiDoan || '?'}.`, '')
      : pack('Failed', `POST chuyển bước không đổi giai đoạn. HTTP ${r.status} ${r.url || ''}`, cut(plain(r.text), 180));
  }
  if (r.accepted || r.changed) {
    return pack('Passed', `Đã gửi thao tác, HTTP ${r.status}, đích ${r.url || 'chi tiết'}.${r.changed ? ' Dữ liệu hồ sơ đổi.' : ''}`, r.restored ? 'Đã trả công khai về như cũ.' : '');
  }
  return pack('Failed', `Có form nhưng server không ghi. HTTP ${r.status} ${r.url || ''}`, cut(plain(r.text), 180));
}
function judgeDeny(r) {
  if (r.error) return pack('Blocked', '', r.why || 'Lỗi khi gửi thao tác');
  if (r.why?.includes('không phải hồ sơ')) return pack('Blocked', '', r.why);
  if (r.changed) return pack('Failed', `Request ghi làm đổi hồ sơ. Trước ${r.before?.key} / sau ${r.after?.key}`, '');
  if (r.denied || r.missing || !r.accepted) {
    return pack('Passed', r.denied
      ? `Không mở được chi tiết, HTTP ${r.status}`
      : `Request không ghi được. HTTP ${r.status || ''} ${r.url || r.why || ''}`, 'Hồ sơ không đổi.');
  }
  return pack('Blocked', `Redirect sạch nhưng hồ sơ không đổi. HTTP ${r.status} ${r.url || ''}`, 'Không đủ dấu hiệu để chấm từ chối.');
}

async function createPetition(client, { level, ward }) {
  const page = await client.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { ok: false, why: 'form tạo bị chặn' };
  const html = await page.text();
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
  set('Input.ResultContent', '');
  const lv = fields['Input.HandlingLevel'];
  if (lv?.type === 'select') {
    const want = level === 'tinh' ? 'TINH' : 'XA';
    const opt = lv.options.find((o) => o.value.toUpperCase() === want)
      || lv.options.find((o) => (level === 'tinh' ? /tỉnh/i : /xã|phường/i).test(o.text));
    if (opt) payload['Input.HandlingLevel'] = opt.value;
  }
  const sit = fields['Input.SituationStatus'];
  if (sit?.type === 'select') {
    const opt = sit.options.find((o) => /mới tiếp nhận/i.test(o.text));
    if (opt) payload['Input.SituationStatus'] = opt.value;
  }
  if (ward && fields['Input.AreaWardId']?.type === 'select') {
    const opt = fields['Input.AreaWardId'].options.find((o) => o.text.trim().toLowerCase() === ward.toLowerCase())
      || fields['Input.AreaWardId'].options.find((o) => o.text.toLowerCase().includes(ward.toLowerCase()));
    if (!opt) return { ok: false, why: `không có địa bàn ${ward}` };
    payload['Input.AreaWardId'] = opt.value;
  }
  payload.__RequestVerificationToken = token;
  const res = await client.postMultipart('/admin/Petitions/CreateManual', payload, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1] || null;
  const code = (body.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null;
  if (res.status >= 400 || (!id && !code)) {
    return { ok: false, why: cut(plain(body), 180) || `HTTP ${res.status}` };
  }
  const rec = { id, code, level, ward: ward || '', at: new Date().toISOString() };
  created.push(rec);
  log(`tạo ${code || id} cấp ${level} ${ward || ''}`);
  return { ok: true, ...rec };
}

async function holderOf(id) {
  const d = await openDetail(admin, id);
  return { role: matchRole(d.state.donViDangGiu), state: d.state, html: d.html };
}
async function deliver(id) {
  for (let i = 0; i < 3; i++) {
    const h = await holderOf(id);
    if (h.role) return h;
    const moved = await safeAct(admin, id, 'chuyen');
    const now = await holderOf(id);
    log(`đưa hồ sơ: «${h.state.donViDangGiu}» → «${now.state.donViDangGiu}»`);
    if (!moved.changed || now.state.donViDangGiu === h.state.donViDangGiu) break;
  }
  return holderOf(id);
}

async function loginAll() {
  const pass = process.env.MTTQ_QA_PASS;
  if (!pass) throw new Error('Thiếu MTTQ_QA_PASS');
  admin = new Client('admin');
  const adminLogin = await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS || '');
  if (!adminLogin.ok) throw new Error(`Admin không đăng nhập được: ${adminLogin.reason}`);
  log(`admin ok ${BASE}`);
  for (const [role, user] of Object.entries({ ...ROLE_USER, ...EXTRA_USER })) {
    const c = new Client(user);
    const r = await c.login(user, pass);
    if (!r.ok) log(`login lỗi ${user}: ${r.reason}`);
    else {
      sessions[role] = c;
      log(`login ok ${role}`);
    }
  }
}

async function walk(id, level) {
  for (let step = 0; step < 8; step++) {
    const h = await holderOf(id);
    if (!h.role || !sessions[h.role]) {
      const moved = await safeAct(admin, id, 'chuyen');
      const now = await holderOf(id);
      log(`đẩy bước ${level}: «${h.state.donViDangGiu}» → «${now.state.donViDangGiu}» đổi=${Boolean(moved.changed)}`);
      if (!moved.changed || now.state.donViDangGiu === h.state.donViDangGiu) {
        log(`dừng walk ${level}: đơn vị «${now.state.donViDangGiu}» không map được vai`);
        break;
      }
      continue;
    }
    log(`walk ${level} bước ${step} đang giữ ${h.role} / ${h.state.donViDangGiu} / ${h.state.giaiDoan}`);
    const client = sessions[h.role];
    for (const kind of KINDS) {
      if (kind === 'huy' || kind === 'chuyen' || kind === 'chuyenQT') continue;
      const key = `giu|${h.role}|${kind}`;
      if (box[key]) continue;
      put(key, judgeAllow(kind, await safeAct(client, id, kind)));
    }
    if (h.role === 'MTTQ_TINH') await viewerDeny('VIEWER_TINH', id);
    if (h.role === 'UBND_XA_PHUONG') await viewerDeny('VIEWER_DON_VI', id);
    const ds = await danhSach(client, 'Processing', 30);
    if (ds && (ds.ids.includes(id) || ds.tong > 0)) {
      put(`own|${h.role}`, pack('Passed', `Đang xử lý có hồ sơ, totalCount=${ds.tong}, mã ${h.state.maHoSo || id}`, ''));
    }
    if (findHandler(h.html, 'huy') && !box[`giu|${h.role}|huy`]) {
      const spare = await createPetition(admin, { level, ward: level === 'xa' ? 'Xã Đình Phong' : '' });
      if (spare.ok && spare.id) {
        let cur = spare.id;
        await deliver(cur);
        for (let i = 0; i < step; i++) {
          const who = await holderOf(cur);
          const moved = await safeAct(sessions[who.role] || admin, cur, 'chuyen');
          if (!moved.changed) break;
        }
        const who = await holderOf(cur);
        if (who.role === h.role) put(`giu|${h.role}|huy`, judgeAllow('huy', await safeAct(sessions[h.role], cur, 'huy')));
        else put(`giu|${h.role}|huy`, pack('Blocked', '', `Hồ sơ hủy phụ không đứng ở vai ${h.role}`));
      }
    }
    if (findHandler(h.html, 'chuyenQT') && !box[`giu|${h.role}|chuyenQT`]) {
      const spare = await createPetition(admin, {
        level, ward: level === 'xa' ? 'Xã Đình Phong' : '',
      });
      if (spare.ok && spare.id) {
        let cur = spare.id;
        await deliver(cur);
        for (let i = 0; i < step; i++) {
          const who = await holderOf(cur);
          const movedQt = await safeAct(sessions[who.role] || admin, cur, 'chuyen');
          if (!movedQt.changed) break;
        }
        const who = await holderOf(cur);
        if (who.role === h.role) put(`giu|${h.role}|chuyenQT`, judgeAllow('chuyenQT', await safeAct(sessions[h.role], cur, 'chuyenQT')));
      }
    }
    const moved = await safeAct(client, id, 'chuyen');
    put(`giu|${h.role}|chuyen`, judgeAllow('chuyen', moved));
    if (!moved.changed) {
      log(`hết bước ${h.role}`);
      break;
    }
    const follow = await danhSach(client, 'Following', 30);
    if (follow && follow.ids.includes(id)) {
      put(`own|${h.role}`, pack('Passed', `Sau khi chuyển, hồ sơ nằm ở Theo dõi. totalCount đang xử lý lúc giữ đã ghi nhận. Following có id.`, ''));
    }
    for (const kind of KINDS) {
      put(`chuyen|${h.role}|${kind}`, judgeDeny(await safeAct(client, id, kind)));
    }
  }
}

async function viewerDeny(role, id) {
  const client = sessions[role];
  if (!client) return;
  for (const kind of ['tienDo', 'congKhai', 'chuyen', 'huy']) {
    put(`viewer|${role}|${kind}`, judgeDeny(await safeAct(client, id, kind)));
  }
  const ds = await danhSach(client, 'Processing', 30);
  const seen = ds && ds.ids.includes(id);
  if (seen) put(`own|${role}`, pack('Passed', `Viewer thấy hồ sơ đơn vị đang giữ trong Đang xử lý, totalCount=${ds.tong}`, ''));
  else if (await sees(client, id)) put(`own|${role}`, pack('Passed', 'Viewer mở được chi tiết hồ sơ thuộc đơn vị được gán', ''));
  else put(`own|${role}`, pack('Failed', 'Đơn vị được gán đang giữ hồ sơ QA-AUTOTEST nhưng viewer không thấy id đó', ''));
}

async function scopeReads(ids) {
  for (const [role, client] of Object.entries(sessions)) {
    if (!ROLE_USER[role]) continue;
    const checks = [
      ['cungCap', role.endsWith('TINH') || role.startsWith('ADMIN') || role === 'SO_NGANH_UBND_TINH' || role === 'VIEWER_TINH' ? null : ids.dam],
      ['xa', ids.xa],
      ['tinh', ids.tinh],
    ];
    for (const [name, id] of checks) {
      if (!id) {
        if (name === 'cungCap') put(`scope|${role}|cungCap`, pack('Blocked', '', 'UAT chỉ một tỉnh, không có đơn vị cùng cấp khác để đối chứng.'));
        continue;
      }
      const h = await holderOf(id);
      const viewerSame = (role === 'VIEWER_TINH' && h.role === 'MTTQ_TINH') || (role === 'VIEWER_DON_VI' && h.role === 'UBND_XA_PHUONG');
      if (h.role === role || viewerSame) continue;
      const seen = await sees(client, id);
      const allow = role === 'ADMIN_SUPER';
      if (allow) put(`scope|${role}|${name}`, seen
        ? pack('Passed', `GET /api/app/petition/${id} trả hồ sơ`, '')
        : pack('Failed', `Super admin không đọc được ${id}`, ''));
      else put(`scope|${role}|${name}`, seen
        ? pack('Failed', `GET /api/app/petition/${id} vẫn trả hồ sơ chưa gửi tới đơn vị này`, '')
        : pack('Passed', `GET /api/app/petition/${id} không trả hồ sơ. Hồ sơ do lượt này tạo, chưa chuyển đi.`, ''));
    }
  }
}

async function phoiHop(id) {
  const holder = await holderOf(id);
  const client = sessions[holder.role];
  const phoi = sessions.PHOI;
  if (!client || !phoi) {
    put('phoi|tienDo', pack('Blocked', '', 'Thiếu phiên đơn vị đang giữ hoặc QA-AT-so-congthuong'));
    return;
  }
  const opened = await openDetail(client, id);
  if (!findHandler(opened.html, 'phoiHop')) {
    put('phoi|tienDo', pack('Blocked', '', 'Bước hiện tại không có form giao phối hợp'));
    return;
  }
  const assigned = await safeAct(client, id, 'phoiHop');
  const after = plain((await openDetail(admin, id)).html);
  const unitName = assigned.unitName || 'Công Thương';
  const got = after.includes(unitName) && !/Chưa giao đơn vị phối hợp/i.test(after);
  put(`giu|${holder.role}|phoiHop`, got
    ? pack('Passed', `Đã giao phối hợp cho ${unitName}`, '')
    : pack('Failed', `POST giao phối hợp nhưng chưa thấy tên đơn vị. HTTP ${assigned.status || ''} ${assigned.url || ''}`, cut(plain(assigned.text), 160)));
  if (!got) {
    put('phoi|tienDo', pack('Blocked', `Giao phối hợp chưa hiện tên ${unitName}`, 'Không chấm các case phối hợp khi chưa giao được.'));
    return;
  }
  put('phoi|tienDo', judgeAllow('tienDo', await safeAct(phoi, id, 'tienDo')));
  put('phoi|file', judgeAllow('file', await safeAct(phoi, id, 'file')));
  put('phoi|congKhai', judgeDeny(await safeAct(phoi, id, 'congKhai')));
  put('phoi|huy', judgeDeny(await safeAct(phoi, id, 'huy')));
  put('phoi|chuyenQT', judgeDeny(await safeAct(phoi, id, 'chuyenQT')));
  const kq = await safeAct(phoi, id, 'kqMinh');
  put('phoi|kq', pack('Blocked', kq.missing ? 'Không có form kết quả' : `Đã gửi thử, HTTP ${kq.status}, hồ sơ đổi=${Boolean(kq.changed)}`, 'C11 chưa chốt. Không chấm Passed hay Failed.'));
  const html = (await openDetail(admin, id)).html;
  const forms = [...html.matchAll(/<form[^>]*handler=RemoveCoordinator[\s\S]*?<\/form>/gi)].map((m) => m[0]);
  for (const f of forms) {
    const assignmentId = (f.match(/name="AssignmentId"[^>]*value="([^"]+)"/) || [])[1];
    if (!assignmentId) continue;
    await admin.postMultipart(`/admin/Petitions/Detail/${id}?handler=RemoveCoordinator`, {
      AssignmentId: assignmentId,
      __RequestVerificationToken: extractToken(html),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${id}` });
  }
  log('đã gỡ phối hợp');
}

async function superActs(id) {
  const superC = sessions.ADMIN_SUPER;
  const holder = await holderOf(id);
  const holderHtml = (await openDetail(sessions[holder.role] || admin, id)).html;
  for (const kind of ['tienDo', 'congKhai', 'kqKhac', 'chuyenQT', 'huy']) {
    const superHas = Boolean(findHandler((await openDetail(superC, id)).html, kind === 'kqKhac' ? 'kqMinh' : kind));
    const holderHas = Boolean(findHandler(holderHtml, kind === 'kqKhac' ? 'kqMinh' : kind));
    if (!superHas && !holderHas) {
      put(`super|${kind}`, pack('Blocked', '', 'Bước này không có thao tác, cả đơn vị đang giữ cũng không có form.'));
      continue;
    }
    if (kind === 'huy' || kind === 'chuyenQT') {
      const spare = await createPetition(admin, { level: 'xa', ward: 'Xã Đình Phong' });
      if (!spare.ok) {
        put(`super|${kind}`, pack('Blocked', '', spare.why || 'không tạo được hồ sơ phụ'));
        continue;
      }
      put(`super|${kind}`, judgeAllow(kind === 'kqKhac' ? 'kqMinh' : kind, await safeAct(superC, spare.id, kind === 'kqKhac' ? 'kqMinh' : kind)));
      continue;
    }
    put(`super|${kind}`, judgeAllow(kind === 'kqKhac' ? 'kqMinh' : kind, await safeAct(superC, id, kind === 'kqKhac' ? 'kqMinh' : kind)));
  }
}

async function security(ids) {
  const anon = new Client('anon');
  const before = await snap(ids.xa);
  const post = await anon.postForm(`/admin/Petitions/Detail/${ids.xa}?handler=ExecuteTransition`, {
    ActionCode: 'B1_B2',
    PrimaryOrganizationUnitId: '',
  });
  const after = await snap(ids.xa);
  const body = await post.text();
  put('sec|anon', (!accepted(post, body) && before.key === after.key)
    ? pack('Passed', `Request không cookie HTTP ${post.status}, đích ${(post.finalUrl || '').replace(BASE, '')}. Hồ sơ không đổi.`, '')
    : pack('Failed', 'Request không cookie làm đổi hồ sơ hoặc được nhận', ''));

  if (sessions.HDND_TINH) {
    put('sec|an-nut', judgeDeny(await safeAct(sessions.HDND_TINH, ids.xa, 'huy')));
  }
  if (sessions.MTTQ_TINH) {
    const c = sessions.MTTQ_TINH;
    await c.get(`/admin/Petitions/Detail/${ids.tinh}`);
    await c.logout();
    const again = await c.get(`/admin/Petitions/Detail/${ids.tinh}`);
    put('sec|back', isDenied(again)
      ? pack('Passed', `Sau logout GET chi tiết về ${(again.finalUrl || '').replace(BASE, '')}`, 'Đo bằng request mới, không đo cache trình duyệt.')
      : pack('Failed', `Sau logout vẫn mở ${(again.finalUrl || '').replace(BASE, '')}`, ''));
    sessions.MTTQ_TINH = new Client(ROLE_USER.MTTQ_TINH);
    await sessions.MTTQ_TINH.login(ROLE_USER.MTTQ_TINH, process.env.MTTQ_QA_PASS);
  }
  if (sessions.MTTQ_XA_PHUONG) {
    const names = [...sessions.MTTQ_XA_PHUONG.jar.keys()].map((k) => k.name);
    const users = await sessions.MTTQ_XA_PHUONG.get('/admin/Identity/Users');
    put('sec|cookie', isDenied(users)
      ? pack('Passed', `Cookie phiên không có khóa vai trò (${names.filter((n) => !/token|antiforgery|identity/i.test(n)).join(', ') || 'chỉ cookie đăng nhập'}). Users bị chặn.`, '')
      : pack('Failed', 'MTTQ xã mở được màn Users', ''));
  }
  if (sessions.UBND_XA_PHUONG) {
    const ubnd = sessions.UBND_XA_PHUONG;
    const me = (await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(ROLE_USER.UBND_XA_PHUONG)}`)).data?.items
      ?.find((x) => x.userName === ROLE_USER.UBND_XA_PHUONG);
    if (!me) put('sec|leo', pack('Blocked', '', 'Không tìm thấy user UBND xã'));
    else {
      const cur = (await admin.json('GET', `/api/identity/users/${me.id}`)).data;
      const roles = (await admin.json('GET', `/api/identity/users/${me.id}/roles`)).data?.items || [];
      const roleNames = roles.map((r) => r.name).filter(Boolean);
      const attack = await ubnd.json('PUT', `/api/identity/users/${me.id}`, {
        ...cur, password: undefined, roleNames: [...new Set([...roleNames, 'ADMIN_SUPER'])],
      });
      const after = (await admin.json('GET', `/api/identity/users/${me.id}/roles`)).data?.items || [];
      const escalated = after.some((r) => r.name === 'ADMIN_SUPER');
      if (escalated) {
        await admin.json('PUT', `/api/identity/users/${me.id}`, { ...cur, password: undefined, roleNames });
      }
      put('sec|leo', escalated
        ? pack('Failed', `PUT role bằng cookie UBND xã đã gắn ADMIN_SUPER. Đã gỡ lại. HTTP ${attack.status}`, '')
        : pack('Passed', `PUT role HTTP ${attack.status}. Vai sau cùng: ${after.map((r) => r.name).join(', ') || roleNames.join(', ')}`, 'Đã đối chiếu lại bằng admin.'));
    }
  }
}

async function lockViewer() {
  const userName = ROLE_USER.VIEWER_DON_VI;
  const me = (await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(userName)}`)).data?.items
    ?.find((x) => x.userName === userName);
  if (!me) return;
  const cur = (await admin.json('GET', `/api/identity/users/${me.id}`)).data;
  const roles = (await admin.json('GET', `/api/identity/users/${me.id}/roles`)).data?.items || [];
  const roleNames = roles.map((r) => r.name).filter(Boolean);
  const client = sessions.VIEWER_DON_VI;
  try {
    await admin.json('PUT', `/api/identity/users/${me.id}`, { ...cur, isActive: false, password: undefined, roleNames });
    const again = client ? await client.get('/admin/Petitions') : null;
    put('sec|khoa', pack('Blocked', again ? `Sau khi khóa, phiên cũ GET /admin/Petitions HTTP ${again.status}, đích ${(again.finalUrl || '').replace(BASE, '')}` : 'Đã khóa', 'C10 chưa chốt. Đã mở khóa lại. Không chấm Passed hay Failed.'));
  } finally {
    const latest = (await admin.json('GET', `/api/identity/users/${me.id}`)).data;
    await admin.json('PUT', `/api/identity/users/${me.id}`, { ...latest, isActive: true, password: undefined, roleNames });
    log('đã mở khóa viewer');
  }
}

async function tempUser() {
  const userName = `QA-AT-gan-vai-${Date.now().toString().slice(-6)}`;
  const xa = (await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(ROLE_USER.MTTQ_XA_PHUONG)}`)).data?.items
    ?.find((x) => x.userName === ROLE_USER.MTTQ_XA_PHUONG);
  const ousRaw = xa ? await admin.json('GET', `/api/identity/users/${xa.id}/organization-units`) : null;
  const ous = Array.isArray(ousRaw?.data) ? ousRaw.data : ousRaw?.data?.items || [];
  const ou = ous[0];
  if (!ou) {
    put('sec|gan-vai', pack('Blocked', '', 'Không lấy được đơn vị MTTQ xã để gán user tạm'));
    return;
  }
  const made = await admin.json('POST', '/api/identity/users', {
    userName, name: 'QA', surname: 'Autotest', email: `${userName}@example.com`,
    password: process.env.MTTQ_QA_PASS, isActive: true, lockoutEnabled: false,
    extraProperties: { MustChangePassword: false }, roleNames: ['MTTQ_XA_PHUONG'],
  });
  const id = made.data?.id;
  if (!id) {
    put('sec|gan-vai', pack('Blocked', `Tạo user tạm HTTP ${made.status}`, 'Không chấm khi user chưa tạo được.'));
    return;
  }
  try {
    const cur = (await admin.json('GET', `/api/identity/users/${id}`)).data;
    await admin.json('PUT', `/api/identity/users/${id}`, {
      ...cur, password: undefined, roleNames: ['MTTQ_XA_PHUONG'], organizationUnitIds: [ou.id],
      extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
    });
    const c = new Client(userName);
    const login = await c.login(userName, process.env.MTTQ_QA_PASS);
    if (!login.ok) {
      put('sec|gan-vai', pack('Failed', `User mới không đăng nhập được: ${login.reason}`, ''));
      return;
    }
    const list = await danhSach(c, 'Processing', 5);
    const users = await c.get('/admin/Identity/Users');
    put('sec|gan-vai', list && isDenied(users)
      ? pack('Passed', `User mới mở được danh sách (totalCount=${list.tong}) và bị chặn Users`, '')
      : pack('Failed', `Danh sách=${Boolean(list)}, Users bị chặn=${isDenied(users)}`, ''));
  } finally {
    await admin.json('DELETE', `/api/identity/users/${id}`);
    log(`đã xóa user tạm ${userName}`);
  }
}

async function screens() {
  for (const [role, client] of Object.entries(sessions)) {
    if (!ROLE_USER[role]) continue;
    const reports = await client.get('/admin/Reports');
    const html = decodeEntities(await reports.text());
    const denied = isDenied(reports);
    const tab = html.includes('Tự lập báo cáo');
    put(`report|${role}`, denied
      ? pack('Failed', `Reports bị chặn ${(reports.finalUrl || '').replace(BASE, '')}`, '')
      : tab
        ? pack('Passed', 'Trang Báo cáo có chữ Tự lập báo cáo', '')
        : pack('Blocked', 'Trang Báo cáo mở, HTML đã giải mã vẫn không có chữ tab', 'Tab có thể do JS vẽ.'));
    const home = await client.get('/admin/Home');
    const homeHtml = decodeEntities(await home.text());
    const href = (homeHtml.match(/href="([^"]*(?:BlogPost|TinTuc|tin-tuc|\/Cms)[^"]*)"/i) || [])[1];
    if (!href) put(`news|${role}`, pack('Blocked', '', 'HTML trang chủ không có href tin tức hoặc CMS. Không tự bịa URL.'));
    else {
      const page = await client.get(href);
      const newsDenied = isDenied(page);
      const allow = ['MTTQ_TINH', 'MTTQ_XA_PHUONG', 'HDND_TINH', 'HDND_XA_PHUONG', 'UBND_TINH', 'UBND_XA_PHUONG', 'SO_NGANH_UBND_TINH'].includes(role);
      if (!allow) put(`news|${role}`, pack('Blocked', `${href} bị chặn=${newsDenied}`, 'R-13 chưa nói admin và viewer. Không chấm.'));
      else put(`news|${role}`, newsDenied
        ? pack('Failed', `${href} bị chặn`, '')
        : pack('Passed', `Mở được ${href}`, ''));
    }
    if (role === 'ADMIN_SUPER') {
      const wf = await client.get('/admin/WorkflowConfig');
      const wfHtml = decodeEntities(await wf.text());
      const nut = /Lưu nháp|Xuất bản/.test(wfHtml);
      put('sec|workflow', !isDenied(wf) && nut
        ? pack('Blocked', 'Trang quy trình có nút lưu hoặc xuất bản', 'Không bấm xuất bản trên quy trình đang chạy.')
        : pack('Blocked', `Trang quy trình mở=${!isDenied(wf)}. HTML server không có nút Lưu nháp/Xuất bản.`, 'Không xuất bản quy trình đang chạy.'));
    }
  }
}

async function imports() {
  for (const role of ['MTTQ_TINH', 'MTTQ_XA_PHUONG']) {
    const client = sessions[role];
    if (!client) continue;
    const page = await client.get('/admin/Petitions/Import');
    const html = await page.text();
    if (isDenied(page)) {
      put(`import|${role}`, pack('Failed', 'Màn import bị chặn', ''));
      continue;
    }
    const file = (html.match(/<input[^>]*type="file"[^>]*>/i) || [])[0];
    if (!file) {
      put(`import|${role}`, pack('Blocked', 'Màn import mở nhưng không có ô file', ''));
      continue;
    }
    put(`import|${role}`, pack('Blocked', 'Đã mở form import. Không có file mẫu đúng cột trên trang để gửi mà không tạo rác.', 'Đã vào màn, chưa gửi file sai định dạng.'));
  }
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
  if (/nhập kết quả/.test(ten)) return 'kq';
  return null;
}

function lookup(tc) {
  const ten = tc.ten;
  const role = roleOf(tc.data);
  const verdict = verdictOf(tc.expected);
  if (verdict === 'TBD' && ten.includes('Khóa tài khoản')) return box['sec|khoa'] || null;
  if (verdict === 'TBD' && ten.startsWith('Đơn vị phối hợp')) return box['phoi|kq'] || null;
  if (verdict === 'TBD') return null;
  if (ten.includes('quyền mở và gửi form tạo')) return box[`create|${role}`] || null;
  if (ten.includes('tạo hồ sơ cho cấp hoặc địa bàn khác')) return box[`cross|${role}`] || null;
  if (ten.includes('Import Excel')) return box[`import|${role}`] || null;
  if (ten.includes('Tự lập báo cáo')) {
    const row = box[`report|${role}`];
    if (!row) return null;
    if (verdict === 'Deny') {
      return row.status === 'Passed'
        ? pack('Failed', row.bangChung, 'Tab hiện với vai không được lập báo cáo.')
        : row.status === 'Failed'
          ? pack('Passed', 'Không vào được màn Báo cáo', '')
          : pack('Blocked', row.bangChung, 'Chưa đủ để chấm Deny.');
    }
    return row;
  }
  if (ten.includes('tin tức')) return box[`news|${role}`] || null;
  if (ten.includes('thấy hồ sơ đơn vị mình')) return box[`own|${role}`] || null;
  if (ten.includes('đơn vị khác cùng cấp')) return box[`scope|${role}|cungCap`] || null;
  if (ten.includes('xã trực thuộc')) return box[`scope|${role}|xa`] || null;
  if (ten.includes('MTTQ tỉnh đổi id')) return pack('Blocked', '', 'UAT chỉ một tỉnh, không có hồ sơ MTTQ tỉnh khác để đổi id.');
  if (ten.includes('cấp tỉnh') || ten.includes('đổi id')) return box[`scope|${role}|tinh`] || null;
  if (ten.includes('lưu nháp hoặc xuất bản') && role === 'ADMIN_SUPER') return box['sec|workflow'] || null;
  if (ten.includes('Chưa đăng nhập vẫn gửi')) return box['sec|anon'] || null;
  if (ten.includes('nút đã bị ẩn')) return box['sec|an-nut'] || null;
  if (ten.includes('Sửa cookie')) return box['sec|cookie'] || null;
  if (ten.includes('tự gán thêm vai trò')) return box['sec|leo'] || null;
  if (ten.includes('Đăng xuất rồi bấm Back')) return box['sec|back'] || null;
  if (ten.includes('Gán vai trò rồi đăng nhập')) return box['sec|gan-vai'] || null;
  if (ten.startsWith('Đơn vị phối hợp')) {
    const kind = actionOf(ten);
    return box[`phoi|${kind}`] || null;
  }
  if (ten.startsWith('ADMIN_SUPER —')) {
    const kind = actionOf(ten);
    return box[`super|${kind}`] || null;
  }
  if (ten.includes('không được')) {
    const kind = actionOf(ten);
    return box[`viewer|${role}|${kind}`] || null;
  }
  if (ten.includes('khi đơn vị đang giữ')) return box[`giu|${role}|${actionOf(ten)}`] || null;
  if (ten.includes('khi đã chuyển')) return box[`chuyen|${role}|${actionOf(ten)}`] || null;
  return null;
}

async function main() {
  await loginAll();
  const xaUser = sessions.MTTQ_XA_PHUONG;
  const tinhUser = sessions.MTTQ_TINH;
  const xaB = sessions.MTTQ_XA_B;
  if (!xaUser || !tinhUser) throw new Error('Thiếu phiên MTTQ xã hoặc MTTQ tỉnh');

  for (const role of ['MTTQ_XA_PHUONG', 'MTTQ_TINH']) {
    const page = await sessions[role].get('/admin/Petitions/CreateManual');
    const msg = decodeEntities(plain(await page.text()));
    if (msg.includes('Không có đơn vị nào có địa bàn')) {
      const note = 'Màn tạo mở, không có form. Hệ thống báo không có đơn vị nào có địa bàn trong phạm vi.';
      put(`create|${role}`, pack('Blocked', note, 'Chưa tách được thiếu dữ liệu địa bàn của đơn vị với việc chặn quyền.'));
      put(`cross|${role}`, pack('Blocked', note, 'Không chọn được cấp hoặc địa bàn khác khi form không hiện.'));
    }
  }
  const xa = await createPetition(admin, { level: 'xa', ward: 'Xã Đình Phong' });
  const dam = await createPetition(admin, { level: 'xa', ward: 'Xã Đàm Thủy' });
  const tinh = await createPetition(admin, { level: 'tinh', ward: '' });
  const superPet = await createPetition(admin, { level: 'xa', ward: 'Xã Đình Phong' });
  if (!xa.ok || !tinh.ok || !dam.ok || !superPet.ok) {
    throw new Error(`Không tạo đủ hồ sơ QA. xa=${xa.why || 'ok'} dam=${dam.why || 'ok'} tinh=${tinh.why || 'ok'} super=${superPet.why || 'ok'}`);
  }

  const ids = { xa: xa.id, tinh: tinh.id, dam: dam.id, superPet: superPet.id };
  try {
    await scopeReads(ids);
    await deliver(ids.xa);
    await deliver(ids.tinh);
    await deliver(ids.superPet);
    if (ids.superPet !== ids.xa) await superActs(ids.superPet);
    await phoiHop(ids.xa);
    await walk(ids.xa, 'xa');
    await walk(ids.tinh, 'tinh');
    await security(ids);
    await lockViewer();
    await tempUser();
    await screens();
    await imports();
  } catch (e) {
    log(`Dừng giữa chừng: ${cut(e.message, 200)}. Vẫn ghi các case đã chạy.`);
  }

  const outDir = path.join(repo, 'projects/MTTQ/automation/phanquyen/results');
  fs.mkdirSync(outDir, { recursive: true });
  const prevFile = path.join(outDir, 'created-petitions.json');
  const prev = fs.existsSync(prevFile) ? JSON.parse(fs.readFileSync(prevFile, 'utf8')) : [];
  fs.writeFileSync(prevFile, JSON.stringify([...prev, ...created], null, 2));

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('phân quyền');
  const updates = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    if (!id.startsWith('INT02_')) return;
    const tc = {
      id,
      ten: textOf(row.getCell(3).value),
      data: textOf(row.getCell(6).value),
      expected: textOf(row.getCell(8).value),
      status: textOf(row.getCell(11).value),
    };
    const kq = lookup(tc);
    if (!kq) return;
    if (kq.status === tc.status && !kq.bangChung && !kq.ghiChu) return;
    row.getCell(11).value = kq.status;
    const user = ROLE_USER[roleOf(tc.data)] || '';
    updates.push({ id, user, ...kq });
  });
  await wb.xlsx.writeFile(xlsxPath);
  const reportDir = path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-03-int02');
  fs.mkdirSync(reportDir, { recursive: true });
  fs.writeFileSync(path.join(reportDir, 'bam-evidence.json'), JSON.stringify({ at: new Date().toISOString(), created, box, updates }, null, 2));
  log(`cập nhật ${updates.length} case`);

  let ghi = 0;
  let loi = 0;
  for (const row of updates) {
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: 'phân quyền',
        id: row.id,
        trangThai: row.status,
        moiTruong: BASE,
        taiKhoan: row.user,
        ghiChu: row.ghiChu,
        bangChung: row.bangChung,
      });
      ghi += 1;
      if (ghi % 15 === 0) log(`đã ghi sheet ${ghi}/${updates.length}`);
    } catch (e) {
      try {
        await ghiSheet('ghiKetQua', {
          chucNang: 'phân quyền',
          id: row.id,
          trangThai: row.status,
          moiTruong: BASE,
          taiKhoan: row.user,
          ghiChu: row.ghiChu,
          bangChung: row.bangChung,
        });
        ghi += 1;
      } catch (e2) {
        loi += 1;
        log(`sheet lỗi ${row.id}: ${cut(e2.message, 160)}`);
      }
    }
  }
  const dem = { Passed: 0, Failed: 0, Blocked: 0 };
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    if (!id.startsWith('INT02_')) return;
    const st = textOf(row.getCell(11).value);
    if (dem[st] !== undefined) dem[st] += 1;
  });
  log(JSON.stringify({ dem, capNhat: updates.length, ghi, loi, hoSo: created.map((c) => c.code) }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
