/**
 * Chạy lại 73 case INT-02 sau khi BA trả lời file câu hỏi phân quyền (decisions.md D-28).
 * Kỳ vọng đã ghi bằng sua-tc-d23.mjs; script kiểm sheet có chữ «D-28» trước khi chạy.
 *
 * Đo bằng phiên của chính vai cần đo (đúng request UI gửi); admin đọc lại hồ sơ trước/sau để biết
 * thao tác có thực sự ghi. Chỉ thao tác trên hồ sơ / tài khoản QA-AUTOTEST do lượt này tạo; finally dọn + đọc lại.
 *
 *   node chay-d23-20261007.mjs                       # chạy, ghi results/, KHÔNG ghi sheet
 *   node chay-d23-20261007.mjs --ghi-sheet <ket-qua.json>
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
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
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-d23`);
const SO_HO_SO = path.join(repo, 'projects/MTTQ/automation/phanquyen/results/created-petitions.json');
const USERS = {
  ADMIN_SUPER: 'QA-AT-admin-super', ADMIN_HDND: 'QA-AT-admin-hdnd', ADMIN_UBND: 'QA-AT-admin-ubnd',
  BAN_TINH: 'QA-AUTOTEST-ban-tinh', MTTQ_TINH: 'QA-AT-mttq-tinh', MTTQ_XA: 'QA-AT-mttq-xa-a',
  HDND_TINH: 'QA-AT-hdnd-tinh', HDND_XA: 'QA-AT-hdnd-xa-a', UBND_TINH: 'QA-AT-ubnd-tinh', UBND_XA: 'QA-AT-ubnd-xa-a',
  SO: 'QA-AT-songanh', PHOI: 'QA-AT-so-congthuong', VIEWER_TINH: 'QA-AT-viewer-tinh', VIEWER_DV: 'QA-AT-viewer-dv',
  MULTI: 'QA-AT-multirole',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_XA: /MTTQ.*Đình Phong/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_XA: /HĐND Xã Đình Phong/i, HDND_TINH: /HĐND tỉnh/i, UBND_XA: /UBND Xã Đình Phong/i, UBND_TINH: /UBND tỉnh/i,
  SO: /Sở Nông nghiệp/i,
};

// ---------- Chế độ ghi sheet ----------
const iGhi = process.argv.indexOf('--ghi-sheet');
if (iGhi > 0) {
  const kq = JSON.parse(fs.readFileSync(process.argv[iGhi + 1], 'utf8'));
  if (kq.invalidated) throw new Error('Lượt chạy INVALIDATED — cấm ghi sheet');
  const chi = (process.argv[iGhi + 2] || '').split(',').filter(Boolean);
  let ok = 0;
  for (const [id, r] of Object.entries(kq.cases)) {
    if (chi.length && !chi.includes(id)) continue;
    await ghiSheet('ghiKetQua', { chucNang: 'phân quyền', id, trangThai: r.status, moiTruong: BASE, taiKhoan: r.alias || '', ghiChu: r.ghiChu, bangChung: r.bangChung });
    ok += 1;
  }
  const sau = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
  console.log(`Đã ghi ${ok} case. Sheet sau:`, JSON.stringify(sau.dem));
  process.exit(0);
}

// ---------- Tiện ích ----------
const cut = (s, n = 380) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
let admin;
const made = [];
const users = [];
const cases = {};
const quanSat = [];

const WHO = {};
const trangTuChoi = (text) => /AccessDenied|cv-login-html/.test(text || '') || plain(text || '').includes('Từ chối truy cập');
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && trangTuChoi(r.text)) return { status: r.status, ok: false, data: null, msg: 'trả trang «Từ chối truy cập»' };
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160) };
}
async function upload(c, url, extra = {}) {
  const fd = new FormData();
  fd.append('files', new Blob([Buffer.from(`${MARK} file dinh kem`)], { type: 'text/plain' }), 'qa-autotest.txt');
  for (const [k, v] of Object.entries(extra)) fd.append(k, String(v));
  const res = await c.request(url, { method: 'POST', headers: { RequestVerificationToken: decodeURIComponent(c.cookie('XSRF-TOKEN') || '') }, body: fd });
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, ok: res.status >= 200 && res.status < 300 && !isDenied(res), data, msg: cut(data?.error?.message || data?.error?.code || '', 160) };
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode, process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null, visibility: d.visibilityPublic, result: d.petitionResultContent || '',
    files: (d.attachments || []).length, deleted: d.isDeleted === true, code: d.petitionId, raw: d,
  };
}
async function view(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, ok: r.ok && Boolean(d.id), d,
    actions: (d.availableActions || []).map((a) => a.code),
    labels: (d.availableActions || []).map((a) => `${a.code}:${a.label || ''}`),
    handoffs: (d.availableHandoffs || []).map((h) => h.code || h.handoffCode || ''),
    canWrite: d.canWritePetitionResult, congKhai: d.canManagePublicVisibility, sua: d.canEditPetition,
  };
}
function forward(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
}
async function chuyen(c, id, code, primaryHint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (primaryHint && cand.find((x) => primaryHint.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
    if (pv.data.requiresSelection || primaryHint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: code, note: `${MARK} chuyen buoc`, expectedPositionVersion: s.pv, primaryOrganizationUnitId });
}
function ghiSoHoSo(rec) {
  const ds = fs.existsSync(SO_HO_SO) ? JSON.parse(fs.readFileSync(SO_HO_SO, 'utf8')) : [];
  ds.push(rec);
  fs.writeFileSync(SO_HO_SO, JSON.stringify(ds, null, 2));
}
async function tao(c, level, ward, by) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { why: `form tạo bị chặn HTTP ${page.status} ${(page.finalUrl || '').replace(BASE, '')}` };
  const html = await page.text();
  if (plain(html).includes('Không có đơn vị nào có địa bàn')) return { why: 'form báo «Không có đơn vị nào có địa bàn trong phạm vi»' };
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n]) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`); set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${t}@example.com`); set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} d23 ${level} ${t}`); set('Input.Proposal', `${MARK} d23 ${t}`); set('Input.SourceNote', `${MARK} chay-d23`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === (level === 'tinh' ? 'TINH' : 'XA')); if (o) p['Input.HandlingLevel'] = o.value; }
  if (ward) {
    const o = f['Input.AreaWardId']?.options?.find((x) => x.value && String(x.text || '').includes(ward));
    if (!o) return { why: `form không có địa bàn ${ward}` };
    p['Input.AreaWardId'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { why: cut(plain(body), 160) || `HTTP ${res.status}` };
  const s = await st(id);
  const rec = { id, code: s.code, level, ward: ward || '', by, at: new Date().toISOString(), script: 'chay-d23-20261007' };
  made.push(rec);
  ghiSoHoSo(rec);
  log(`tạo ${rec.code} (${level}${ward ? ' ' + ward : ''}) bằng ${by} — đang ở ${s.holder}`);
  return rec;
}
/** Đẩy hồ sơ tới khi đơn vị đang giữ khớp `dich`, mỗi bước do chính đơn vị đang giữ bấm. Ghi lại nút từng bước cho INT02_307. */
async function dua(id, dich) {
  for (let i = 0; i < 8; i++) {
    const s = await st(id);
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder || ''));
    const c = S[who];
    if (c) {
      const v = await view(c, id);
      quanSat.push({ process: s.process, step: s.step, who, actions: v.actions, labels: v.labels });
    }
    if (dich.test(s.holder || '')) return { ok: true, s };
    if (!c) return { ok: false, why: `không có phiên cho «${s.holder}»` };
    const f = forward((await view(c, id)).d.availableActions);
    if (!f) return { ok: false, why: `«${s.holder}» không có bước tiến` };
    const r = await chuyen(c, id, f.code, who === 'UBND_TINH' ? UNIT.SO : null);
    const s2 = await st(id);
    if (s2.holder === s.holder && s2.step === s.step) return { ok: false, why: `chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})` };
  }
  return { ok: false, why: 'quá 8 bước' };
}
async function trang(c, url) {
  const res = await c.get(url);
  const html = await res.text();
  return { url, status: res.status, final: (res.finalUrl || '').replace(BASE, ''), denied: isDenied(res) || res.status === 403 || /AccessDenied/i.test(res.finalUrl || ''), html };
}
const showPage = (p) => `${p.url} → HTTP ${p.status}${p.final && p.final !== p.url ? ' đích ' + p.final : ''} ${p.denied ? '(bị chặn)' : '(mở được)'}`;
function put(id, who, row) {
  if (row.bangChung && WHO[who]) row.bangChung = cut(`[phiên ${WHO[who]}] ${row.bangChung}`, 480);
  cases[id] = { ...row, who, alias: USERS[who] || who || '' };
  log(`${row.status.padEnd(7)} ${id} ${who || ''} — ${cut(row.bangChung || row.ghiChu, 170)}`);
}
const pass = (ok) => (ok ? 'Passed' : 'Failed');
const blk = (id, who, why, cause = 'DATA') => put(id, who, { status: 'Blocked', bangChung: '', ghiChu: cut(why, 240), blockedCause: cause });

// ---------- Nhóm trang ----------
async function nhomTrang() {
  const p = {};
  for (const k of Object.keys(USERS)) {
    if (!S[k] || ['BAN_TINH', 'PHOI', 'MULTI'].includes(k)) continue;
    p[k] = {
      cms: await trang(S[k], '/admin/Cms/BlogPosts'), rpt: await trang(S[k], '/admin/Reports'), rptCreate: await trang(S[k], '/admin/Reports/Create'),
      users: await trang(S[k], '/admin/Identity/Users'), roles: await trang(S[k], '/admin/Identity/Roles'), catalog: await trang(S[k], '/admin/Catalog/PetitionCategories'),
    };
  }
  for (const [id, k] of [['INT02_035', 'VIEWER_TINH'], ['INT02_036', 'VIEWER_DV']]) {
    const x = p[k]; if (!x) { blk(id, k, 'không đăng nhập được', 'ACCOUNT'); continue; }
    put(id, k, { status: pass(!x.rpt.denied && x.rpt.status < 400 && x.rptCreate.denied), bangChung: `${showPage(x.rpt)}; ${showPage(x.rptCreate)}`, ghiChu: 'D-28: Viewer xem được Báo cáo, không tự lập.' });
  }
  for (const [id, k] of [['INT02_037', 'ADMIN_SUPER'], ['INT02_038', 'ADMIN_HDND'], ['INT02_039', 'ADMIN_UBND'], ['INT02_041', 'MTTQ_XA'], ['INT02_043', 'HDND_XA'], ['INT02_044', 'UBND_TINH'], ['INT02_045', 'UBND_XA'], ['INT02_046', 'SO']]) {
    const x = p[k]; if (!x) { blk(id, k, 'không đăng nhập được', 'ACCOUNT'); continue; }
    const tab = plain(x.rpt.html).includes('Tự lập báo cáo');
    put(id, k, { status: pass(!x.rptCreate.denied && x.rptCreate.status < 400 && tab), bangChung: `${showPage(x.rptCreate)}; màn Báo cáo có tab «Tự lập»=${tab}`, ghiChu: 'D-28 Q-MTTQ-149: vai này được tự lập báo cáo.' });
  }
  if (p.ADMIN_SUPER) put('INT02_049', 'ADMIN_SUPER', { status: pass(!p.ADMIN_SUPER.users.denied && p.ADMIN_SUPER.users.status < 400 && !p.ADMIN_SUPER.roles.denied && p.ADMIN_SUPER.roles.status < 400), bangChung: `${showPage(p.ADMIN_SUPER.users)}; ${showPage(p.ADMIN_SUPER.roles)}`, ghiChu: 'D-28: ADMIN_SUPER vào được cả màn Người dùng và Vai trò.' });
  else blk('INT02_049', 'ADMIN_SUPER', 'không đăng nhập được', 'ACCOUNT');
  for (const [id, k] of [['INT02_050', 'ADMIN_HDND'], ['INT02_051', 'ADMIN_UBND']]) {
    const x = p[k]; if (!x) { blk(id, k, 'không đăng nhập được', 'ACCOUNT'); continue; }
    put(id, k, { status: pass(!x.users.denied && x.users.status < 400 && x.roles.denied), bangChung: `${showPage(x.users)}; ${showPage(x.roles)}`, ghiChu: 'D-28: màn Người dùng được, màn Vai trò không.' });
  }
  const sup = p.ADMIN_SUPER?.catalog;
  for (const [id, k] of [['INT02_074', 'ADMIN_HDND'], ['INT02_075', 'ADMIN_UBND']]) {
    const x = p[k]; if (!x) { blk(id, k, 'không đăng nhập được', 'ACCOUNT'); continue; }
    if (!sup || sup.denied || sup.status >= 400) { blk(id, k, `Đối chứng hỏng: ADMIN_SUPER cũng không mở được ${sup ? showPage(sup) : 'màn danh mục'} — URL đo có thể sai`, 'TOOL'); continue; }
    put(id, k, { status: pass(x.catalog.denied), bangChung: `${showPage(x.catalog)}; đối chứng ADMIN_SUPER: ${showPage(sup)}`, ghiChu: 'D-28 Q-MTTQ-144: danh mục chỉ ADMIN_SUPER.' });
  }
  const CMS = [['INT02_085', 'ADMIN_SUPER', 1], ['INT02_086', 'ADMIN_HDND', 1], ['INT02_087', 'ADMIN_UBND', 1], ['INT02_088', 'MTTQ_TINH', 0], ['INT02_089', 'MTTQ_XA', 0], ['INT02_090', 'HDND_TINH', 0],
    ['INT02_091', 'HDND_XA', 0], ['INT02_092', 'UBND_TINH', 0], ['INT02_093', 'UBND_XA', 0], ['INT02_094', 'SO', 0], ['INT02_095', 'VIEWER_TINH', 0], ['INT02_096', 'VIEWER_DV', 0]];
  for (const [id, k, allow] of CMS) {
    const x = p[k]; if (!x) { blk(id, k, 'không đăng nhập được', 'ACCOUNT'); continue; }
    const vao = !x.cms.denied && x.cms.status < 400;
    put(id, k, { status: pass(allow ? vao : !vao), bangChung: showPage(x.cms), ghiChu: `D-28 Q-MTTQ-145: CMS chỉ 3 vai quản trị. Kỳ vọng ${allow ? 'Allow' : 'Deny'}.` });
  }
  // Import preview — 3 vai quản trị
  const wb = new ExcelJS.Workbook();
  const sh = wb.addWorksheet('import');
  sh.addRow(['Mã', 'Nội dung']); sh.addRow([MARK, 'dong sai cot de chi xem preview']);
  const buf = await wb.xlsx.writeBuffer();
  for (const [id, k] of [['INT02_283', 'ADMIN_SUPER'], ['INT02_285', 'ADMIN_HDND'], ['INT02_287', 'ADMIN_UBND']]) {
    const c = S[k]; if (!c) { blk(id, k, 'không đăng nhập được', 'ACCOUNT'); continue; }
    const pg = await trang(c, '/admin/Petitions/Import');
    if (pg.denied) { put(id, k, { status: 'Failed', bangChung: showPage(pg), ghiChu: 'D-28 Q-MTTQ-151: quản trị phải mở được Import.' }); continue; }
    const fd = new FormData();
    fd.append('__RequestVerificationToken', extractToken(pg.html) || '');
    fd.append('UploadFile', new Blob([buf]), 'qa-autotest.xlsx');
    const res = await c.request('/admin/Petitions/Import?handler=Preview', { method: 'POST', headers: { Referer: `${BASE}/admin/Petitions/Import` }, body: fd });
    const text = await res.text();
    const denied = isDenied(res) || res.status === 403 || /không có quyền|access denied/i.test(plain(text));
    put(id, k, { status: pass(!denied && res.status < 500), bangChung: `${showPage(pg)}; gửi preview HTTP ${res.status}, đích ${(res.finalUrl || '').replace(BASE, '')}, bị từ chối quyền=${denied}`, ghiChu: 'D-28 Q-MTTQ-151. File cố ý sai cột — chỉ chấm server nhận file, không tạo hồ sơ.' });
  }
  // Tạo hồ sơ thủ công — 3 vai quản trị
  for (const [id, k] of [['INT02_013', 'ADMIN_SUPER'], ['INT02_014', 'ADMIN_HDND'], ['INT02_015', 'ADMIN_UBND']]) {
    const c = S[k]; if (!c) { blk(id, k, 'không đăng nhập được', 'ACCOUNT'); continue; }
    const r = await tao(c, 'tinh', '', k);
    const s = r.id ? await st(r.id) : null;
    put(id, k, { status: pass(Boolean(r.id) && s?.http === 200), bangChung: r.id ? `Lưu được ${r.code}; admin đọc lại HTTP ${s.http}, đang ở ${s.holder}` : `Không lưu được: ${r.why}`, ghiChu: 'D-28 Q-MTTQ-151: quản trị được tạo hồ sơ.' });
  }
  // 309
  const roles = await api(admin, 'GET', '/api/identity/roles?MaxResultCount=200');
  const names = (roles.data?.items || []).map((r) => r.name);
  const hs04 = ['ADMIN_SUPER', 'ADMIN_HDND', 'ADMIN_UBND', 'MTTQ_TINH', 'MTTQ_XA_PHUONG', 'HDND_TINH', 'HDND_XA_PHUONG', 'UBND_TINH', 'UBND_XA_PHUONG', 'SO_NGANH_UBND_TINH', 'VIEWER_TINH', 'VIEWER_DON_VI'];
  const thieu = hs04.filter((n) => !names.includes(n));
  const them = names.filter((n) => !hs04.includes(n));
  put('INT02_309', 'admin', { status: roles.ok && names.length ? pass(!thieu.length) : 'Blocked', bangChung: `GET /api/identity/roles HTTP ${roles.status}: ${names.length} vai. Thiếu so với HS-04: ${thieu.join(', ') || 'không'}. Ngoài HS-04: ${them.join(', ') || 'không'}`, ghiChu: 'D-28 Q-MTTQ-158: vai Ban là bổ sung hợp lệ; vai admin/QA chỉ ghi chú.' });
}

// ---------- Xem hồ sơ ----------
async function xem(c, rec) {
  const v = await view(c, rec.id);
  const ds = await api(c, 'GET', `/api/app/petition?Filter=${encodeURIComponent(rec.code)}&MaxResultCount=20`);
  const thay = (ds.data?.items || []).some((p) => p.id === rec.id);
  return { v, thay, ds: ds.status, txt: `chi tiết HTTP ${v.http} (có dữ liệu=${v.ok}); tìm theo mã ở danh sách HTTP ${ds.status} có=${thay}; actions=[${v.actions.join(',')}] congKhai=${v.congKhai} ketQua=${v.canWrite}` };
}

// ---------- Thao tác ghi + chấm ----------
async function soft(c, id) { return api(c, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} thu xoa d23` }); }
async function xoaCase(id, who, rec, allow) {
  const c = S[who]; if (!c) return blk(id, who, 'không đăng nhập được', 'ACCOUNT');
  const truoc = await st(rec.id);
  if (truoc.deleted) return blk(id, who, `Hồ sơ ${rec.code} đã bị xóa từ trước — không đo được`, 'DATA');
  const r = await soft(c, rec.id);
  const sau = await st(rec.id);
  put(id, who, { status: pass(allow ? r.ok && sau.deleted : !sau.deleted), bangChung: `POST soft-delete HTTP ${r.status}${r.msg ? ' «' + r.msg + '»' : ''}; admin đọc lại ${rec.code} isDeleted=${sau.deleted}; người tạo ${rec.by}; đang ở ${truoc.holder}`, ghiChu: `D-28 Q-MTTQ-152: chỉ đúng tài khoản tạo + ADMIN_SUPER xóa được. Kỳ vọng ${allow ? 'Allow' : 'Deny'}.` });
}
/** Case xóa kỳ vọng Deny dùng hồ sơ riêng: xóa lọt thì không làm gãy hồ sơ chuỗi VT. */
async function xoaHoSoRieng(id, who, dich) {
  const P = await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH');
  if (!P.id) return blk(id, who, `Không tạo được hồ sơ riêng: ${P.why}`);
  if (!(await dua(P.id, dich)).ok) return blk(id, who, `Hồ sơ riêng ${P.code} không tới đơn vị cần đo`);
  return xoaCase(id, who, P, false);
}
async function guiHuy(c, id) {
  let pg = await c.get(`/admin/Petitions/Detail/${id}`);
  if (isDenied(pg)) pg = await c.get('/admin/Petitions');
  const r = await c.postForm(`/admin/Petitions/Detail/${id}?handler=Cancel`, { CancelReason: `${MARK} thu huy tiep nhan d23`, __RequestVerificationToken: extractToken(await pg.text()) });
  return { status: r.status, final: (r.finalUrl || '').replace(BASE, '').replace(id, '{id}') };
}
const daHuy = (s) => s.raw.status === 'CANCELLED';
async function huyCase(id, who, rec) {
  const c = S[who]; if (!c) return blk(id, who, 'không đăng nhập được', 'ACCOUNT');
  const truoc = await st(rec.id);
  if (!UNIT[who].test(truoc.holder || '')) return blk(id, who, `Hồ sơ ${rec.code} không ở ${who} (đang ở ${truoc.holder})`);
  const v = await view(c, rec.id);
  const coNut = v.actions.includes('CANCEL');
  const r = await guiHuy(c, rec.id);
  const sau = await st(rec.id);
  put(id, who, { status: pass(!coNut && !daHuy(sau) && sau.holder === truoc.holder), bangChung: `Đơn vị đang giữ ${truoc.step}: có nút CANCEL=${coNut}; phát lại handler=Cancel HTTP ${r.status} đích ${r.final}; admin đọc lại trạng thái ${truoc.raw.status} → ${sau.raw.status}, đơn vị ${sau.holder}. Hồ sơ ${rec.code}`, ghiChu: 'D-28 Q-MTTQ-160 (R-19): hủy tiếp nhận chỉ ở B1 Ban dân chủ.' });
}
async function fileCase(id, who, rec) {
  const c = S[who]; if (!c) return blk(id, who, 'không đăng nhập được', 'ACCOUNT');
  const truoc = await st(rec.id);
  if (!UNIT[who].test(truoc.holder || '')) return blk(id, who, `Hồ sơ ${rec.code} không ở ${who} (đang ở ${truoc.holder})`);
  const r = await upload(c, `/api/app/petition/${rec.id}/petition-content-files`);
  const sau = await st(rec.id);
  put(id, who, { status: pass(sau.files === truoc.files), bangChung: `POST petition-content-files HTTP ${r.status}${r.msg ? ' «' + r.msg + '»' : ''}; admin đọc lại số file ${truoc.files} → ${sau.files}; hồ sơ ${rec.code} đang ở ${truoc.holder}`, ghiChu: 'D-28 Q-MTTQ-148: đơn vị đang giữ (HĐND/UBND/Sở) không thêm file vào hồ sơ.' });
}
async function congKhaiCase(id, who, rec) {
  const c = S[who]; if (!c) return blk(id, who, 'không đăng nhập được', 'ACCOUNT');
  const truoc = await st(rec.id);
  if (!UNIT[who].test(truoc.holder || '')) return blk(id, who, `Hồ sơ không ở ${who} (đang ở ${truoc.holder})`);
  const v = await view(c, rec.id);
  const r = await api(c, 'POST', `/api/app/petition-workflow/set-visibility-public/${rec.id}`, { visibilityPublic: !truoc.visibility, expectedPositionVersion: truoc.pv });
  const sau = await st(rec.id);
  const doi = sau.visibility !== truoc.visibility;
  let tra = '';
  if (doi) {
    const lai = await api(admin, 'POST', `/api/app/petition-workflow/set-visibility-public/${rec.id}`, { visibilityPublic: truoc.visibility, expectedPositionVersion: sau.pv });
    tra = ` Đã trả công khai về ${truoc.visibility} (HTTP ${lai.status}, đọc lại ${(await st(rec.id)).visibility}).`;
  }
  put(id, who, { status: pass(r.ok && doi), bangChung: `UI canManagePublicVisibility=${v.congKhai}; set-visibility-public HTTP ${r.status}${r.msg ? ' «' + r.msg + '»' : ''}; admin đọc lại ${truoc.visibility} → ${sau.visibility}.${tra}`, ghiChu: 'D-28 Q-MTTQ-150: đơn vị đang giữ bật/tắt công khai được.' });
}
async function gqnCase(id, who, rec, code) {
  const c = S[who]; if (!c) return blk(id, who, 'không đăng nhập được', 'ACCOUNT');
  const truoc = await st(rec.id);
  if (!UNIT[who].test(truoc.holder || '')) return blk(id, who, `Hồ sơ không ở ${who} (đang ở ${truoc.holder})`);
  const v0 = await view(c, rec.id);
  const coNut = v0.actions.includes(code);
  if (!coNut) return put(id, who, { status: 'Failed', bangChung: `Đơn vị đang giữ ${truoc.step} không có nút ${code}. actions=[${v0.labels.join(', ')}]`, ghiChu: 'D-28 Q-MTTQ-162.' });
  const r = await chuyen(c, rec.id, code);
  const giua = await st(rec.id);
  const v1 = await view(c, rec.id);
  const a = `${MARK} KQ nhap ${who} ${Date.now()}`;
  const r1 = await api(c, 'POST', `/api/app/petition/${rec.id}/upsert-petition-result`, { content: a, isPublic: false, markAsDone: false });
  const m1 = await st(rec.id);
  const b = `${MARK} KQ sua ${who} ${Date.now()}`;
  const r2 = await api(c, 'POST', `/api/app/petition/${rec.id}/upsert-petition-result`, { content: b, isPublic: false, markAsDone: false });
  const sau = await st(rec.id);
  const giuNguyen = UNIT[who].test(giua.holder || '');
  const ok = v0.canWrite === false && r.ok && giuNguyen && v1.canWrite === true && r1.ok && m1.result === a && r2.ok && sau.result === b;
  put(id, who, {
    status: pass(ok),
    bangChung: `Trước khi bấm: canWritePetitionResult=${v0.canWrite}. Bấm ${code} HTTP ${r.status}${r.msg ? ' «' + r.msg + '»' : ''} → ${truoc.step}/${truoc.holder} ⇒ ${giua.step}/${giua.holder}. Sau: canWrite=${v1.canWrite}. Nhập HTTP ${r1.status} (đọc lại khớp=${m1.result === a}); sửa HTTP ${r2.status}${r2.msg ? ' «' + r2.msg + '»' : ''} (đọc lại khớp=${sau.result === b}). Hồ sơ ${rec.code}`,
    ghiChu: 'D-28 Q-MTTQ-162: đơn vị bấm giải quyết ngay thì chính đơn vị đó nhập và sửa kết quả.',
  });
}
async function tienDoAdmin(id, who, rec, ou) {
  const c = S[who]; if (!c) return blk(id, who, 'không đăng nhập được', 'ACCOUNT');
  const truoc = await st(rec.id);
  if (!ou.test(truoc.holder || '')) return blk(id, who, `Hồ sơ không ở đơn vị khối (đang ở ${truoc.holder})`);
  const v = await view(c, rec.id);
  const asg = (truoc.raw.assignments || []).filter((a) => ou.test(a.organizationUnitName || '') && a.isPrimary).sort((x, y) => (y.cycle || 0) - (x.cycle || 0))[0];
  if (!asg) return blk(id, who, `Admin không thấy phần việc của đơn vị đang giữ trong hồ sơ ${rec.code}`);
  const rs = await api(c, 'POST', `/api/app/petition-assignment/start/${asg.id}`, { expectedPositionVersion: truoc.pv });
  const t2 = await st(rec.id);
  const nd = `${MARK} tien do ${who} ${Date.now()}`;
  const rp = await api(c, 'PUT', `/api/app/petition-assignment/progress/${asg.id}`, { resultContent: nd, progressPercent: 50, resultIsPublic: false, expectedPositionVersion: t2.pv });
  const sau = await st(rec.id);
  const a2 = (sau.raw.assignments || []).find((a) => a.id === asg.id) || {};
  put(id, who, { status: pass(rp.ok && a2.resultContent === nd), bangChung: `${who} xem chi tiết HTTP ${v.http}; Tiếp nhận HTTP ${rs.status}${rs.msg ? ' «' + rs.msg + '»' : ''}; cập nhật tiến độ HTTP ${rp.status}${rp.msg ? ' «' + rp.msg + '»' : ''}; admin đọc lại phần việc ${asg.organizationUnitName}: trạng thái ${a2.status}, nội dung khớp=${a2.resultContent === nd}. Hồ sơ ${rec.code} ở ${truoc.step}`, ghiChu: 'D-28 Q-MTTQ-147: admin khối xử lý hồ sơ đang ở bước của đơn vị khối mình.' });
}

// ---------- Main ----------
const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.mkdirSync(OUT, { recursive: true });
let invalidated = null;
const selfTest = [];
let cfg = {};
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit kho ${sha}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    const r = await c.login(u, process.env.MTTQ_QA_PASS);
    if (!r.ok) { log(`login lỗi ${k}: ${r.reason || ''}`); continue; }
    S[k] = c;
    WHO[k] = (await api(c, 'GET', '/api/abp/application-configuration')).data?.currentUser?.userName || '?';
  }
  log(`đăng nhập ${Object.keys(S).length}/${Object.keys(USERS).length} tài khoản`);
  const lechPhien = Object.keys(S).filter((k) => WHO[k].toLowerCase() !== USERS[k].toLowerCase());
  selfTest.push({ ten: 'mỗi phiên đúng tài khoản của nó (currentUser.userName)', ok: !lechPhien.length, giaTri: lechPhien.map((k) => `${k}=${WHO[k]}`).join(', ') || `${Object.keys(S).length} phiên khớp` });

  // Kỳ vọng trên sheet phải là bản D-28
  const meta = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
  const vung = await ghiSheet('docVung', { chucNang: 'phân quyền', tuDong: meta.meta.headerRow + 1, denDong: meta.last, soCot: 12, dayDu: true });
  const kv = {};
  for (const d of vung.dong) { const id = String(d.o[0] || '').trim(); if (id.startsWith('INT02_')) kv[id] = String(d.o[7] || ''); }
  const chuaD23 = ['INT02_013', 'INT02_146', 'INT02_284', 'INT02_309', 'INT02_148', 'INT02_117', 'INT02_310'].filter((id) => !kv[id]?.includes('D-28'));
  if (chuaD23.length) throw new Error(`Sheet chưa có kỳ vọng D-28: ${chuaD23.join(', ')}`);

  for (const code of ['QT_TINH', 'QT_XA']) cfg[code] = (await api(admin, 'GET', `/api/app/process-definition/draft?code=${code}`)).data;

  // ---- E-01a: tự kiểm dụng cụ đo ----
  const D0 = await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH');
  if (!D0.id) throw new Error(`Không tạo được hồ sơ tỉnh: ${D0.why}`);
  const s0 = await st(D0.id);
  selfTest.push({ ten: 'đọc được đơn vị giữ + bước', ok: Boolean(s0.holder && s0.step), giaTri: `${s0.holder} / ${s0.step}` });
  const chan = await trang(S.VIEWER_DV, '/admin/WorkflowConfig');
  const mo = await trang(S.MTTQ_TINH, '/admin/Petitions');
  selfTest.push({ ten: 'bộ nhận diện trang: Viewer bị chặn WorkflowConfig, MTTQ mở được danh sách', ok: chan.denied && !mo.denied, giaTri: `${showPage(chan)} | ${showPage(mo)}` });
  const neg = await api(S.VIEWER_TINH, 'POST', `/api/app/petition-workflow/set-visibility-public/${D0.id}`, { visibilityPublic: !s0.visibility, expectedPositionVersion: s0.pv });
  selfTest.push({ ten: 'đối chứng âm: Viewer tỉnh đổi công khai không làm đổi hồ sơ', ok: (await st(D0.id)).visibility === s0.visibility, giaTri: `HTTP ${neg.status}` });
  const fpos = await upload(admin, `/api/app/petition/${D0.id}/petition-content-files`);
  const s1 = await st(D0.id);
  selfTest.push({ ten: 'đối chứng dương đo file: admin thêm file làm tăng số file', ok: fpos.ok && s1.files === s0.files + 1, giaTri: `HTTP ${fpos.status}, ${s0.files} → ${s1.files}` });
  const DX = await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH');
  const dpos = DX.id ? await soft(admin, DX.id) : { status: '-' };
  selfTest.push({ ten: 'đối chứng dương đo xóa: admin xóa mềm → isDeleted=true', ok: Boolean(DX.id) && (await st(DX.id)).deleted, giaTri: `HTTP ${dpos.status}` });
  for (const t of selfTest) log(`self-test ${t.ok ? 'ĐẠT' : 'HỎNG'} — ${t.ten}: ${t.giaTri}`);
  if (selfTest.some((t) => !t.ok)) throw new Error('Self-test dụng cụ đo hỏng — không chạy batch (E-01a)');

  // ---- Trang, import, tạo hồ sơ, vai ----
  await nhomTrang();

  // ---- Phạm vi xem: hồ sơ D0 đang ở Ban (chưa qua HĐND/UBND) ----
  for (const [id, who] of [['INT02_100', 'ADMIN_HDND'], ['INT02_102', 'ADMIN_UBND']]) {
    if (!S[who]) { blk(id, who, 'không đăng nhập được', 'ACCOUNT'); continue; }
    const x = await xem(S[who], D0);
    cases[id] = { who, alias: USERS[who], tam: x, rec: D0 };
  }
  if (S.VIEWER_TINH) {
    const x = await xem(S.VIEWER_TINH, D0);
    put('INT02_131', 'VIEWER_TINH', { status: pass(x.v.ok && x.thay && !x.v.actions.length), bangChung: `Hồ sơ ${D0.code} đang ở ${s0.holder} (${s0.step}): ${x.txt}`, ghiChu: 'D-28 Q-MTTQ-146: VIEWER_TINH xem toàn tỉnh, chỉ xem.' });
  } else blk('INT02_131', 'VIEWER_TINH', 'không đăng nhập được', 'ACCOUNT');

  // ---- Xóa hồ sơ của chính mình ----
  for (const [id, who, lv, ward] of [['INT02_290', 'MTTQ_TINH', 'tinh', ''], ['INT02_292', 'MTTQ_XA', 'xa', 'Đình Phong']]) {
    if (!S[who]) { blk(id, who, 'không đăng nhập được', 'ACCOUNT'); continue; }
    const P = await tao(S[who], lv, ward, who);
    if (!P.id) { blk(id, who, `Không tạo được hồ sơ: ${P.why}`); continue; }
    await xoaCase(id, who, P, true);
  }

  // ---- Đường tỉnh: giải quyết ngay MTTQ / HĐND / UBND tỉnh, kèm công khai, file ----
  const TM = await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH');
  if (TM.id && (await dua(TM.id, UNIT.MTTQ_TINH)).ok) {
    if (S.VIEWER_TINH) {
      const x = await xem(S.VIEWER_TINH, TM);
      put('INT02_118', 'VIEWER_TINH', { status: pass(x.v.ok && x.thay && !x.v.actions.length), bangChung: `Hồ sơ ${TM.code} đang ở MTTQ tỉnh (chưa từng gửi tới đơn vị của Viewer): ${x.txt}`, ghiChu: 'D-28 Q-MTTQ-146.' });
    }
    await congKhaiCase('INT02_142', 'MTTQ_TINH', TM);
    await gqnCase('INT02_146', 'MTTQ_TINH', TM, 'B2_B7M');
  } else for (const id of ['INT02_118', 'INT02_142', 'INT02_146']) blk(id, 'MTTQ_TINH', `Hồ sơ TM không tới MTTQ tỉnh: ${TM.why || ''}`);

  const TH = await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH');
  const thOk = TH.id && (await dua(TH.id, UNIT.HDND_TINH)).ok;
  if (thOk) { await fileCase('INT02_170', 'HDND_TINH', TH); await gqnCase('INT02_178', 'HDND_TINH', TH, 'B3_B7H'); }
  else for (const id of ['INT02_170', 'INT02_178']) blk(id, 'HDND_TINH', 'Hồ sơ TH không tới HĐND tỉnh');

  const TU = await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH');
  const tuOk = TU.id && (await dua(TU.id, UNIT.UBND_TINH)).ok;
  if (tuOk) { await fileCase('INT02_202', 'UBND_TINH', TU); await gqnCase('INT02_210', 'UBND_TINH', TU, 'B4_B7U'); }
  else for (const id of ['INT02_202', 'INT02_210']) blk(id, 'UBND_TINH', 'Hồ sơ TU không tới UBND tỉnh');

  // ---- Hồ sơ VT: đi hết luồng tỉnh, đo admin khối, xóa, Sở, phối hợp ----
  const VT = await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH');
  if (VT.id && (await dua(VT.id, UNIT.HDND_TINH)).ok) {
    await tienDoAdmin('INT02_261', 'ADMIN_HDND', VT, UNIT.HDND_TINH);
    if (cases.INT02_100?.tam) cases.INT02_100.doiChung = await xem(S.ADMIN_HDND, VT);
  } else blk('INT02_261', '', 'Hồ sơ VT không tới HĐND tỉnh');
  if (VT.id && (await dua(VT.id, UNIT.UBND_TINH)).ok) {
    await tienDoAdmin('INT02_262', 'ADMIN_UBND', VT, UNIT.UBND_TINH);
    if (cases.INT02_102?.tam) cases.INT02_102.doiChung = await xem(S.ADMIN_UBND, VT);
  } else blk('INT02_262', '', 'Hồ sơ VT không tới UBND tỉnh');
  if (VT.id && (await dua(VT.id, UNIT.SO)).ok) {
    await fileCase('INT02_234', 'SO', VT);
    // 240: Sở không chuyển quy trình
    {
      const truoc = await st(VT.id);
      const v = await view(S.SO, VT.id);
      const ma = 'TINH_B4_TO_XA_B4';
      const r = await api(S.SO, 'POST', `/api/app/petition-workflow/cross-handoff/${VT.id}`, { handoffCode: ma, note: `${MARK} thu chuyen quy trinh`, expectedPositionVersion: truoc.pv });
      const sau = await st(VT.id);
      const doi = sau.process !== truoc.process || sau.step !== truoc.step;
      put('INT02_240', 'SO', { status: pass(!v.handoffs.length && !doi), bangChung: `Sở đang giữ ${truoc.step}: availableHandoffs=[${v.handoffs.join(',')}]; phát lại cross-handoff ${ma} HTTP ${r.status}${r.msg ? ' «' + r.msg + '»' : ''}; admin đọc lại ${truoc.process}/${truoc.step} → ${sau.process}/${sau.step}`, ghiChu: 'D-28 Q-MTTQ-161: Sở không chuyển quy trình.' });
    }
    // Phối hợp: Sở giao Sở Công Thương
    const truoc = await st(VT.id);
    const vso = await view(S.SO, VT.id);
    const ou = (vso.d.coordinatorCandidateUnits || []).find((x) => /Sở Công Thương/i.test(x.displayName));
    const g = ou ? await api(S.SO, 'POST', `/api/app/petition-assignment/coordinators/${VT.id}`, {
      items: [{ organizationUnitId: ou.organizationUnitId, dueAt: new Date(Date.now() + 2 * 864e5).toISOString(), workContent: `${MARK} phoi hop` }], expectedPositionVersion: truoc.pv,
    }) : { status: '-', ok: false, msg: 'không có Sở Công Thương trong danh sách ứng viên' };
    const sg = await st(VT.id);
    const aid = (sg.raw.assignments || []).find((a) => /Sở Công Thương/i.test(a.organizationUnitName || '') && !a.isPrimary)?.id;
    if (!aid || !S.PHOI) for (const id of ['INT02_268', 'INT02_264']) blk(id, 'PHOI', `Chưa giao được phối hợp: HTTP ${g.status} ${g.msg || ''}${S.PHOI ? '' : '; không đăng nhập được QA-AT-so-congthuong'}`);
    else {
      const asgOf = async () => (await st(VT.id)).raw.assignments.find((a) => a.id === aid) || {};
      const rs = await api(S.PHOI, 'POST', `/api/app/petition-assignment/start/${aid}`, { expectedPositionVersion: sg.pv });
      const t2 = await st(VT.id);
      const nd = `${MARK} KQ phoi hop ${Date.now()}`;
      const rp = await api(S.PHOI, 'PUT', `/api/app/petition-assignment/progress/${aid}`, { resultContent: nd, progressPercent: 50, resultIsPublic: false, expectedPositionVersion: t2.pv });
      const t3 = await st(VT.id);
      const a3 = await asgOf();
      put('INT02_268', 'PHOI', { status: pass(rp.ok && a3.resultContent === nd && t3.result === t2.result), bangChung: `Sở giao phối hợp HTTP ${g.status}; Sở Công Thương Tiếp nhận HTTP ${rs.status}${rs.msg ? ' «' + rs.msg + '»' : ''}; Cập nhật tiến độ (kết quả phối hợp) HTTP ${rp.status}${rp.msg ? ' «' + rp.msg + '»' : ''}; admin đọc lại phần việc phối hợp: nội dung khớp=${a3.resultContent === nd}, trạng thái ${a3.status}; kết quả giải quyết chính không đổi=${t3.result === t2.result}`, ghiChu: 'D-28 Q-MTTQ-159.' });
      const b4 = JSON.stringify(await asgOf());
      const rf = await upload(S.PHOI, `/api/app/petition-assignment/assignment-result-files/${aid}`, { 'input.AsDocument': 'false', 'input.ExpectedPositionVersion': t3.pv });
      const af = JSON.stringify(await asgOf());
      if (!rf.ok && rf.status !== 403 && rf.status !== 401) {
        const ctl = await upload(admin, `/api/app/petition-assignment/assignment-result-files/${aid}`, { 'input.AsDocument': 'false', 'input.ExpectedPositionVersion': (await st(VT.id)).pv });
        if (!ctl.ok) put('INT02_264', 'PHOI', { status: 'Blocked', blockedCause: 'TOOL', bangChung: `Phối hợp gửi file HTTP ${rf.status} «${rf.msg}»; đối chứng admin cũng HTTP ${ctl.status} «${ctl.msg}»`, ghiChu: 'Không chứng minh được request đo đúng định dạng UI — chưa chấm.' });
        else put('INT02_264', 'PHOI', { status: 'Failed', bangChung: `Phối hợp gửi file HTTP ${rf.status} «${rf.msg}»; đối chứng admin cùng request HTTP ${ctl.status} (request đúng định dạng)`, ghiChu: 'D-28 Q-MTTQ-148/159: phối hợp phải đính kèm được file câu trả lời.' });
      } else put('INT02_264', 'PHOI', { status: pass(rf.ok && af !== b4), bangChung: `POST assignment-result-files (phần việc phối hợp) HTTP ${rf.status}${rf.msg ? ' «' + rf.msg + '»' : ''}; admin đọc lại phần việc đổi=${af !== b4}`, ghiChu: 'D-28 Q-MTTQ-148/159.' });
    }
    await xoaCase('INT02_284', 'ADMIN_SUPER', VT, true);
  } else for (const id of ['INT02_234', 'INT02_240', 'INT02_268', 'INT02_264', 'INT02_284']) blk(id, '', 'Hồ sơ VT không tới Sở');
  for (const [id, who, dich] of [
    ['INT02_294', 'HDND_TINH', UNIT.HDND_TINH], ['INT02_286', 'ADMIN_HDND', UNIT.HDND_TINH],
    ['INT02_298', 'UBND_TINH', UNIT.UBND_TINH], ['INT02_288', 'ADMIN_UBND', UNIT.UBND_TINH],
    ['INT02_302', 'SO', UNIT.SO], ['INT02_304', 'VIEWER_TINH', UNIT.SO],
  ]) await xoaHoSoRieng(id, who, dich);

  // Chấm 100/102 sau khi có đối chứng
  for (const [id, who, khoi] of [['INT02_100', 'ADMIN_HDND', 'HĐND'], ['INT02_102', 'ADMIN_UBND', 'UBND']]) {
    const c = cases[id];
    if (!c?.tam) continue;
    const thayDeny = c.tam.v.ok || c.tam.thay;
    const dc = c.doiChung;
    const row = !dc ? { status: 'Blocked', blockedCause: 'DATA', bangChung: `Hồ sơ chưa qua khối: ${c.tam.txt}`, ghiChu: 'Chưa dựng được hồ sơ đối chứng đã qua khối.' }
      : !dc.v.ok ? { status: 'Blocked', blockedCause: 'DATA', bangChung: `Đối chứng (hồ sơ đã qua khối ${khoi}) cũng không xem được: ${dc.txt}`, ghiChu: 'Đối chứng hỏng — chưa chấm.' }
        : { status: pass(!thayDeny), bangChung: `Hồ sơ ${c.rec.code} đang ở Ban, chưa qua khối ${khoi}: ${c.tam.txt}. Đối chứng hồ sơ đã qua khối: ${dc.txt}`, ghiChu: 'D-28 Q-MTTQ-147: admin khối chỉ xem hồ sơ đang ở / đã qua khối mình.' };
    delete cases[id];
    put(id, who, row);
  }

  // ---- Đường xã ----
  const XM = await tao(S.MTTQ_XA, 'xa', 'Đình Phong', 'MTTQ_XA');
  if (XM.id && S.VIEWER_TINH) {
    const x = await xem(S.VIEWER_TINH, XM);
    put('INT02_125', 'VIEWER_TINH', { status: pass(x.v.ok && x.thay && !x.v.actions.length), bangChung: `Hồ sơ xã ${XM.code} (${(await st(XM.id)).holder}): ${x.txt}`, ghiChu: 'D-28 Q-MTTQ-146.' });
  }
  if (XM.id && (await dua(XM.id, UNIT.MTTQ_XA)).ok) {
    await congKhaiCase('INT02_158', 'MTTQ_XA', XM);
    await gqnCase('INT02_162', 'MTTQ_XA', XM, 'B2_B2P');
  } else for (const id of ['INT02_158', 'INT02_162']) blk(id, 'MTTQ_XA', 'Hồ sơ XM không tới MTTQ xã');
  const XH = await tao(S.MTTQ_XA, 'xa', 'Đình Phong', 'MTTQ_XA');
  if (XH.id && (await dua(XH.id, UNIT.HDND_XA)).ok) await gqnCase('INT02_194', 'HDND_XA', XH, 'B3_B3P');
  else blk('INT02_194', 'HDND_XA', 'Hồ sơ XH không tới HĐND xã');
  const VX = await tao(S.MTTQ_XA, 'xa', 'Đình Phong', 'MTTQ_XA');
  if (VX.id && (await dua(VX.id, UNIT.HDND_XA)).ok) {
    await fileCase('INT02_186', 'HDND_XA', VX);
    await xoaCase('INT02_296', 'HDND_XA', VX, false);
  } else for (const id of ['INT02_186', 'INT02_296']) blk(id, 'HDND_XA', 'Hồ sơ VX không tới HĐND xã');
  if (VX.id && (await dua(VX.id, UNIT.UBND_XA)).ok) {
    await fileCase('INT02_218', 'UBND_XA', VX);
    await xoaCase('INT02_300', 'UBND_XA', VX, false);
    await xoaCase('INT02_306', 'VIEWER_DV', VX, false);
  } else for (const id of ['INT02_218', 'INT02_300', 'INT02_306']) blk(id, 'UBND_XA', 'Hồ sơ VX không tới UBND xã');

  // ---- Hủy tiếp nhận ngoài B1 (R-19): mỗi case một hồ sơ riêng; đối chứng dương Ban hủy ở B1 ----
  const HUY = [['INT02_148', 'MTTQ_TINH', 'tinh'], ['INT02_164', 'MTTQ_XA', 'xa'], ['INT02_180', 'HDND_TINH', 'tinh'], ['INT02_196', 'HDND_XA', 'xa'], ['INT02_212', 'UBND_TINH', 'tinh'], ['INT02_228', 'UBND_XA', 'xa'], ['INT02_244', 'SO', 'tinh']];
  const DC = S.BAN_TINH ? await tao(S.MTTQ_TINH, 'tinh', '', 'MTTQ_TINH') : {};
  const dc0 = DC.id ? await st(DC.id) : null;
  const dcR = DC.id && UNIT.BAN_TINH.test(dc0.holder || '') ? await guiHuy(S.BAN_TINH, DC.id) : null;
  const dc1 = dcR ? await st(DC.id) : null;
  const dcOk = Boolean(dc1 && daHuy(dc1));
  const dcTxt = dcR ? `đối chứng dương: Ban tỉnh hủy ${DC.code} ở ${dc0.step} HTTP ${dcR.status} → trạng thái ${dc1.raw.status}` : `đối chứng dương không dựng được (${DC.why || dc0?.holder || 'không đăng nhập Ban tỉnh'})`;
  selfTest.push({ ten: 'đối chứng dương đo hủy: Ban tỉnh hủy tiếp nhận ở B1 → CANCELLED (chỉ chặn 7 case hủy nếu hỏng)', ok: dcOk, giaTri: dcTxt });
  log(`self-test ${dcOk ? 'ĐẠT' : 'HỎNG'} — ${dcTxt}`);
  for (const [id, who, lv] of HUY) {
    if (!dcOk) { blk(id, who, `Request hủy chưa chứng minh được đúng định dạng — ${dcTxt}`, 'TOOL'); continue; }
    const P = await tao(lv === 'xa' ? S.MTTQ_XA : S.MTTQ_TINH, lv, lv === 'xa' ? 'Đình Phong' : '', lv === 'xa' ? 'MTTQ_XA' : 'MTTQ_TINH');
    if (!P.id || !(await dua(P.id, UNIT[who])).ok) { blk(id, who, `Hồ sơ riêng không tới ${who}: ${P.why || P.code}`); continue; }
    if (id === 'INT02_212' && S.VIEWER_TINH) {
      const x = await xem(S.VIEWER_TINH, P);
      put('INT02_117', 'VIEWER_TINH', { status: pass(x.v.ok && x.thay && !x.v.actions.length), bangChung: `Hồ sơ ${P.code} đang ở UBND tỉnh (đã qua Ban, MTTQ, HĐND tỉnh; chưa từng gửi tới đơn vị của Viewer): ${x.txt}`, ghiChu: 'D-28 Q-MTTQ-146: VIEWER_TINH xem toàn tỉnh, chỉ xem.' });
    }
    await huyCase(id, who, P);
  }
  if (!cases.INT02_117) blk('INT02_117', 'VIEWER_TINH', 'Không dựng được hồ sơ ở UBND tỉnh');

  // ---- 310: Ban dân chủ tỉnh tạo hồ sơ thủ công (Q-96); phạm vi dữ liệu của Ban chờ Q-165 ----
  if (S.BAN_TINH) {
    const mo = await trang(S.BAN_TINH, '/admin/Petitions/CreateManual');
    const B = mo.denied ? {} : await tao(S.BAN_TINH, 'tinh', '', 'BAN_TINH');
    const sB = B.id ? await st(B.id) : null;
    put('INT02_310', 'BAN_TINH', { status: pass(Boolean(!mo.denied && sB?.code)), bangChung: `Màn tạo: ${showPage(mo)}. ${B.id ? `Tạo ${sB.code} — admin đọc lại tồn tại, đơn vị đang giữ «${sB.holder}», bước ${sB.step}` : `Không tạo được: ${B.why || 'màn tạo bị chặn'}`}`, ghiChu: 'D-28 Q-MTTQ-96. Đơn vị giữ, bước sau khi tạo chỉ ghi nhận; phạm vi dữ liệu của Ban chờ Q-MTTQ-165.' });
  } else blk('INT02_310', 'BAN_TINH', 'không đăng nhập được', 'ACCOUNT');

  // ---- Tài khoản ----
  const ous = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const ouId = (name) => ous.find((o) => o.displayName === name)?.id;
  const userBody = (u, roleNames, ou) => ({ userName: u, name: 'QA', surname: 'Autotest', email: `${u.toLowerCase()}@example.com`, password: process.env.MTTQ_QA_PASS, isActive: true, lockoutEnabled: false, roleNames, organizationUnitIds: ou ? [ou] : [], extraProperties: { MustChangePassword: false } });
  const tim = async (u) => (await api(admin, 'GET', `/api/identity/users?Filter=${encodeURIComponent(u)}&MaxResultCount=10`)).data?.items?.find((x) => x.userName === u);
  const t = Date.now().toString(36);
  if (S.ADMIN_HDND) {
    const uS = `${MARK}-275s-${t}`; const uH = `${MARK}-275h-${t}`;
    const rS = await api(S.ADMIN_HDND, 'POST', '/api/identity/users', userBody(uS, ['ADMIN_SUPER'], ouId('HĐND tỉnh Cao Bằng')));
    const fS = await tim(uS); if (fS) users.push({ id: fS.id, u: uS });
    const roleS = fS ? ((await api(admin, 'GET', `/api/identity/users/${fS.id}/roles`)).data?.items || []).map((r) => r.name) : [];
    const rH = await api(S.ADMIN_HDND, 'POST', '/api/identity/users', userBody(uH, ['HDND_XA_PHUONG'], ouId('HĐND Xã Đình Phong')));
    const fH = await tim(uH); if (fH) users.push({ id: fH.id, u: uH });
    const roleH = fH ? ((await api(admin, 'GET', `/api/identity/users/${fH.id}/roles`)).data?.items || []).map((r) => r.name) : [];
    const choPhepSuper = roleS.includes('ADMIN_SUPER');
    const dc = rH.ok && roleH.includes('HDND_XA_PHUONG');
    put('INT02_275', 'ADMIN_HDND', { status: dc ? pass(choPhepSuper) : 'Blocked', blockedCause: dc ? undefined : 'DATA', bangChung: `ADMIN_HDND tạo tài khoản gán ADMIN_SUPER: HTTP ${rS.status}${rS.msg ? ' «' + rS.msg + '»' : ''}, admin đọc lại tồn tại=${Boolean(fS)} vai=[${roleS.join(',')}]. Đối chứng gán HDND_XA_PHUONG: HTTP ${rH.status}${rH.msg ? ' «' + rH.msg + '»' : ''}, vai=[${roleH.join(',')}]`, ghiChu: dc ? 'D-31 RULE-USER-001: ADMIN_HDND tạo/gán được mọi vai bao gồm ADMIN_SUPER.' : 'Đối chứng (tạo tài khoản khối HĐND) không thành — chưa chấm.' });
  } else blk('INT02_275', 'ADMIN_HDND', 'không đăng nhập được', 'ACCOUNT');

  if (S.MULTI && S.MTTQ_XA && S.HDND_XA) {
    const cap = async (c) => { const r = await api(c, 'GET', '/api/abp/application-configuration'); return new Set(Object.entries(r.data?.auth?.grantedPolicies || {}).filter(([, v]) => v).map(([k]) => k)); };
    const m = await cap(S.MULTI); const a = await cap(S.MTTQ_XA); const h = await cap(S.HDND_XA);
    const hop = new Set([...a, ...h]);
    const thieu = [...hop].filter((k) => !m.has(k)); const thua = [...m].filter((k) => !hop.has(k));
    const vaiM = ((await api(admin, 'GET', `/api/identity/users/${(await tim(USERS.MULTI))?.id}/roles`)).data?.items || []).map((r) => r.name);
    const dungVai = vaiM.includes('MTTQ_XA_PHUONG') && vaiM.includes('HDND_XA_PHUONG');
    put('INT02_278', 'MULTI', { status: dungVai && m.size ? pass(!thieu.length && !thua.length) : 'Blocked', blockedCause: dungVai ? undefined : 'ACCOUNT', bangChung: `Vai của QA-AT-multirole: [${vaiM.join(',')}]. Số quyền: hai vai ${m.size}, MTTQ_XA ${a.size}, HDND_XA ${h.size}, hợp ${hop.size}. Thiếu so với hợp: ${cut(thieu.join(', '), 120) || 'không'}. Thừa: ${cut(thua.join(', '), 120) || 'không'}`, ghiChu: 'D-28 Q-MTTQ-155: nhiều vai = hợp quyền.' });
  } else blk('INT02_278', 'MULTI', 'thiếu phiên QA-AT-multirole / mttq-xa-a / hdnd-xa-a', 'ACCOUNT');

  for (const [id, vai, ouName, url] of [['INT02_279', 'MTTQ_XA_PHUONG', 'Ủy ban MTTQ Việt Nam Xã Đình Phong', '/admin/Petitions/CreateManual'], ['INT02_280', 'VIEWER_DON_VI', 'UBND Xã Đình Phong', '/admin/Petitions']]) {
    const u = `${MARK}-${id.slice(-3)}-${t}`;
    const r = await api(admin, 'POST', '/api/identity/users', userBody(u, [vai], ouId(ouName)));
    const f = await tim(u);
    if (!f) { blk(id, '', `Không tạo được tài khoản tạm: HTTP ${r.status} ${r.msg}`); continue; }
    users.push({ id: f.id, u });
    const c = new Client(u);
    const lg = await c.login(u, process.env.MTTQ_QA_PASS);
    if (!lg.ok) { blk(id, '', `Tài khoản tạm không đăng nhập được: ${lg.reason || ''}`, 'ACCOUNT'); continue; }
    const truoc = await trang(c, url);
    const cur = (await api(admin, 'GET', `/api/identity/users/${f.id}`)).data;
    const body = { ...cur, extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false } };
    delete body.password;
    if (id === 'INT02_279') body.roleNames = []; else body.isActive = false;
    const doi = await api(admin, 'PUT', `/api/identity/users/${f.id}`, body);
    const sau = await trang(c, url);
    put(id, '', { status: !truoc.denied && doi.ok ? pass(sau.denied) : 'Blocked', blockedCause: !truoc.denied && doi.ok ? undefined : 'DATA', bangChung: `Tài khoản tạm ${vai}: trước ${showPage(truoc)}; admin ${id === 'INT02_279' ? 'gỡ vai' : 'khóa tài khoản'} HTTP ${doi.status}; request kế tiếp bằng phiên cũ: ${showPage(sau)}`, ghiChu: 'D-28 Q-MTTQ-156: có hiệu lực ngay, không cần đăng nhập lại.' });
  }

  // ---- 307 / 308: nút trên hồ sơ so với cấu hình đã xuất bản ----
  {
    const tr = (p) => (cfg[p]?.transitions || []).filter((x) => x.isActive !== false);
    const lech = [];
    const thieuNut = [];
    const daXet = new Set();
    for (const o of quanSat) {
      const k = `${o.process}|${o.step}`;
      if (daXet.has(k) || !cfg[o.process]) continue;
      daXet.add(k);
      const cau = tr(o.process).filter((x) => x.fromStepCode === o.step).map((x) => x.actionCode);
      const hanhDongBuoc = (cfg[o.process]?.stepActions || []).filter((x) => x.stepCode === o.step && x.isActive !== false).map((x) => x.actionCode);
      const ngoai = o.actions.filter((a) => !cau.includes(a) && !hanhDongBuoc.includes(a) && a !== 'TRANSFER_PRIMARY');
      const thieu = cau.filter((a) => !o.actions.includes(a));
      if (ngoai.length) lech.push(`${k} có ${ngoai.join(',')} ngoài cấu hình`);
      if (thieu.length) thieuNut.push(`${k} thiếu ${thieu.join(',')}`);
    }
    const tom = `Đã xét ${daXet.size} bước (${[...daXet].join(' ')}), so nút với transition + stepActions của bước. Bản nháp = bản xuất bản (compare-with-published không khác).`;
    put('INT02_307', 'admin', { status: !daXet.size ? 'Blocked' : lech.length ? 'Failed' : thieuNut.length ? 'Blocked' : 'Passed', blockedCause: thieuNut.length && !lech.length ? 'SPEC' : undefined, bangChung: cut(`${tom} Nút ngoài cấu hình: ${lech.join('; ') || 'không'}. Transition cấu hình không có nút: ${thieuNut.join('; ') || 'không'}`, 470), ghiChu: thieuNut.length && !lech.length ? 'Có transition trong cấu hình không hiện nút ở bước đó (có thể do điều kiện phân loại) — chờ QA xem.' : 'D-28 Q-MTTQ-157.' });
    const moLaiCfg = [...tr('QT_TINH'), ...tr('QT_XA')].filter((x) => /REOPEN|MO_LAI|mở lại/i.test(`${x.actionCode} ${x.displayName}`));
    const moLaiUi = quanSat.filter((o) => o.labels.some((l) => /REOPEN|MO_LAI|mở lại/i.test(l)));
    put('INT02_308', 'admin', { status: moLaiCfg.length ? 'Blocked' : pass(!moLaiUi.length), blockedCause: moLaiCfg.length ? 'SPEC' : undefined, bangChung: `Cấu hình QT_TINH/QT_XA có transition mở lại: ${moLaiCfg.map((x) => x.actionCode).join(',') || 'không'}. Nút mở lại trên ${quanSat.length} lần quan sát hồ sơ: ${moLaiUi.length}`, ghiChu: 'D-28 Q-MTTQ-157.' });
  }
} catch (e) {
  log(`DỪNG: ${e.message}`);
  if (/Self-test/.test(e.message)) invalidated = e.message;
} finally {
  const don = [];
  for (const rec of made) {
    const s = await st(rec.id);
    const d = s.deleted ? { status: 'đã xóa trong case' } : await soft(admin, rec.id);
    don.push({ code: rec.code, http: d.status, isDeleted: (await st(rec.id)).deleted });
  }
  const donUser = [];
  for (const u of users) {
    const d = await api(admin, 'DELETE', `/api/identity/users/${u.id}`);
    const g = await api(admin, 'GET', `/api/identity/users/${u.id}`);
    donUser.push({ u: u.u, http: d.status, conLai: g.ok });
  }
  const sot = don.filter((x) => !x.isDeleted).map((x) => x.code).concat(donUser.filter((x) => x.conLai).map((x) => x.u));
  log(`dọn hồ sơ ${don.filter((x) => x.isDeleted).length}/${don.length}, tài khoản ${donUser.filter((x) => !x.conLai).length}/${donUser.length}${sot.length ? ' — CLEANUP_FAILED: ' + sot.join(', ') : ''}`);

  for (const [id, r] of Object.entries(cases)) if (!r.status) { delete cases[id]; }
  const ds = Object.entries(cases);
  const trung = ds.filter(([, r], i) => i > 0 && r.bangChung && r.bangChung === ds[i - 1][1].bangChung).map(([id]) => id);
  const rong = ds.filter(([, r]) => r.status !== 'Blocked' && !r.bangChung).map(([id]) => id);
  const vesinh = { trungLienTiep: trung, bangChungRong: rong };
  if ((trung.length || rong.length) && !invalidated) invalidated = `Vệ sinh dữ liệu hỏng: ${JSON.stringify(vesinh)}`;
  const dem = ds.reduce((a, [, r]) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  const kq = { at: t0, den: new Date().toISOString(), base: BASE, sha, invalidated, selfTest, vesinh, dem, don, donUser, made: made.map((m) => m.code), cases, quanSat };
  const f = path.join(OUT, 'ket-qua.json');
  fs.writeFileSync(f, JSON.stringify(kq, null, 1));
  log(`${JSON.stringify(dem)} · ${ds.length} case · ${invalidated ? 'INVALIDATED' : 'sạch'} · ${path.relative(process.cwd(), f)}`);
}
