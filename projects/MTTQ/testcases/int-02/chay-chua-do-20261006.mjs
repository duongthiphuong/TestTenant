/**
 * Chạy lại các case INT-02 Blocked vì «chưa đo được» (hồ sơ chưa tới đúng vai, thiếu phiên phối hợp).
 * Tiền đề đã dựng 2026-10-06: gán đơn vị cho QA-AT-hdnd-xa-a / ubnd-xa-a / viewer-dv, mở lại QA-AUTOTEST-ban-tinh.
 *
 * Đo bằng API của chính vai cần đo (đúng request UI gửi), admin đọc lại hồ sơ trước/sau để biết
 * thao tác có thực sự ghi. Cờ UI (availableActions, can*) lấy từ DTO hồ sơ đọc bằng phiên vai đó.
 * Chỉ thao tác trên hồ sơ QA-AUTOTEST do lượt này tạo; finally xoá mềm + đọc lại.
 *
 *   node chay-chua-do-20261006.mjs                 # chạy, ghi kết quả ra results/, KHÔNG ghi sheet
 *   node chay-chua-do-20261006.mjs --ghi-sheet <file ket-qua.json>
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

const MARK = 'QA-AUTOTEST';
const OUT = path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-06-chay-chua-do');
const SO_HO_SO = path.join(repo, 'projects/MTTQ/automation/phanquyen/results/created-petitions.json');
const USERS = {
  BAN_TINH: 'QA-AUTOTEST-ban-tinh', MTTQ_TINH: 'QA-AT-mttq-tinh', MTTQ_XA: 'QA-AT-mttq-xa-a',
  HDND_TINH: 'QA-AT-hdnd-tinh', HDND_XA: 'QA-AT-hdnd-xa-a', UBND_TINH: 'QA-AT-ubnd-tinh', UBND_XA: 'QA-AT-ubnd-xa-a',
  SO: 'QA-AT-songanh', PHOI: 'QA-AT-so-congthuong', VIEWER_DV: 'QA-AT-viewer-dv', VIEWER_TINH: 'QA-AT-viewer-tinh',
};
const ROLE_OF = {
  MTTQ_TINH: 'MTTQ_TINH', MTTQ_XA: 'MTTQ_XA_PHUONG', HDND_TINH: 'HDND_TINH', HDND_XA: 'HDND_XA_PHUONG',
  UBND_TINH: 'UBND_TINH', UBND_XA: 'UBND_XA_PHUONG', SO: 'SO_NGANH_UBND_TINH', VIEWER_DV: 'VIEWER_DON_VI', PHOI: 'Đơn vị phối hợp',
};

// ---------- Chế độ ghi sheet từ file kết quả ----------
const iGhi = process.argv.indexOf('--ghi-sheet');
if (iGhi > 0) {
  const kq = JSON.parse(fs.readFileSync(process.argv[iGhi + 1], 'utf8'));
  if (kq.invalidated) throw new Error('Lượt chạy INVALIDATED — cấm ghi sheet');
  const truoc = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
  console.log('Sheet trước:', JSON.stringify(truoc.dem));
  let ok = 0;
  for (const [id, r] of Object.entries(kq.cases)) {
    await ghiSheet('ghiKetQua', {
      chucNang: 'phân quyền', id, trangThai: r.status, moiTruong: BASE,
      taiKhoan: r.alias || '', ghiChu: r.ghiChu, bangChung: r.bangChung,
    });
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
const cases = {};
const trace = [];

function ghiSoHoSo(rec) {
  const ds = fs.existsSync(SO_HO_SO) ? JSON.parse(fs.readFileSync(SO_HO_SO, 'utf8')) : [];
  ds.push(rec);
  fs.writeFileSync(SO_HO_SO, JSON.stringify(ds, null, 2));
}
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160) };
}
async function apiFile(c, url) {
  const fd = new FormData();
  fd.append('files', new Blob([Buffer.from(`${MARK} file dinh kem`)], { type: 'text/plain' }), 'qa-autotest.txt');
  const res = await c.request(url, { method: 'POST', headers: { RequestVerificationToken: decodeURIComponent(c.cookie('XSRF-TOKEN') || '') }, body: fd });
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, ok: res.status >= 200 && res.status < 300 && !isDenied(res), data, msg: cut(data?.error?.message || '', 160) };
}
/** Trạng thái hồ sơ do admin đọc — thước đo "đã ghi hay chưa". */
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  const asg = (d.assignments || []).map((a) => `${a.organizationUnitName}|${a.roleType}|${a.status}|${a.stepCode}|${a.resultContent || ''}`);
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode, process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null, visibility: d.visibilityPublic, result: d.petitionResultContent || '',
    files: (d.attachments || []).length, updates: (d.updates || []).length, asg, raw: d,
  };
}
const khac = (a, b, keys) => keys.filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
async function view(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, d,
    ui: {
      actions: (d.availableActions || []).map((a) => a.code),
      handoffs: (d.availableHandoffs || []).map((h) => h.code || h.handoffCode || JSON.stringify(h).slice(0, 40)),
      congKhai: d.canManagePublicVisibility, ketQua: d.canWritePetitionResult, phoiHop: d.canAssignCoordinators, sua: d.canEditPetition,
    },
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
async function tao(c, level, ward) {
  const page = await c.get('/admin/Petitions/CreateManual');
  const html = await page.text();
  if (isDenied(page)) return { why: 'form tạo bị chặn' };
  if (plain(html).includes('Không có đơn vị nào có địa bàn')) return { why: 'Không có đơn vị nào có địa bàn trong phạm vi' };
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
  set('Input.Content', `${MARK} chua-do ${level} ${t}`); set('Input.Proposal', `${MARK} chua-do ${t}`); set('Input.SourceNote', `${MARK} chay-chua-do`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) { const o = lv.options.find((x) => String(x.value).toUpperCase() === (level === 'tinh' ? 'TINH' : 'XA')); if (o) p['Input.HandlingLevel'] = o.value; }
  if (ward) {
    const w = f['Input.AreaWardId'];
    const khop = typeof ward === 'function' ? ward : (t) => t.includes(ward);
    const o = w?.options?.find((x) => x.value && khop(String(x.text || '')));
    const dsDiaBan = (w?.options || []).filter((x) => x.value).map((x) => String(x.text || '').trim());
    if (!o) return { why: `form không có địa bàn phù hợp; form có ${dsDiaBan.length} địa bàn: ${cut(dsDiaBan.join(', '), 120)}` };
    p['Input.AreaWardId'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { why: cut(plain(body), 160) || `HTTP ${res.status}` };
  const code = (await st(id)).raw.petitionId;
  const rec = { id, code, level, ward: typeof ward === 'function' ? 'khác Đình Phong' : ward || '', at: new Date().toISOString(), by: 'chay-chua-do-20261006' };
  made.push(rec);
  ghiSoHoSo(rec);
  log(`tạo ${code} (${level}${ward ? ' ' + (typeof ward === 'function' ? 'địa bàn khác' : ward) : ''})`);
  return rec;
}
/** Đẩy hồ sơ tới khi đơn vị đang giữ khớp `dich`, mỗi bước do chính đơn vị đang giữ bấm. */
async function dua(id, dich, primaryHint) {
  for (let i = 0; i < 8; i++) {
    const s = await st(id);
    if (dich.test(s.holder || '')) return { ok: true, s };
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder || ''));
    const c = S[who];
    if (!c) return { ok: false, why: `không có phiên cho «${s.holder}»` };
    const v = await view(c, id);
    const f = forward(v.d.availableActions);
    if (!f) return { ok: false, why: `«${s.holder}» không có bước tiến` };
    const r = await chuyen(c, id, f.code, primaryHint);
    const s2 = await st(id);
    trace.push({ id, tu: s.holder, ma: f.code, http: r.status, toi: s2.holder });
    if (s2.holder === s.holder && s2.step === s.step) return { ok: false, why: `chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})` };
  }
  return { ok: false, why: 'quá 8 bước' };
}
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i, MTTQ_XA: /MTTQ.*Đình Phong/i, MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_XA: /HĐND Xã Đình Phong/i, HDND_TINH: /HĐND tỉnh/i, UBND_XA: /UBND Xã Đình Phong/i, UBND_TINH: /UBND tỉnh/i,
  SO: /Sở Nông nghiệp/i,
};

// ---------- Thao tác + chấm ----------
const KEYS = {
  tienDo: ['asg', 'updates'], file: ['files'], chuyen: ['step', 'holder', 'process'], congKhai: ['visibility'],
  chuyenQT: ['process', 'step', 'holder'], kqMinh: ['result'], kqKhac: ['result'], phoiHop: ['asg'],
};
async function lam(kind, c, id, ctx = {}) {
  let seed = '';
  if (kind === 'kqKhac') {
    // Cần sẵn một kết quả do đơn vị khác ghi thì mới đo được «sửa kết quả của đơn vị khác»
    const s0 = await st(id);
    const r0 = await api(admin, 'POST', `/api/app/petition/${id}/upsert-petition-result`, { content: `${MARK} KQ cua don vi khac (admin) ${Date.now()}`, isPublic: false, markAsDone: false });
    seed = `admin ghi kết quả trước HTTP ${r0.status}${r0.msg ? ' ' + r0.msg : ''}; `;
    if (!r0.ok && s0.result) seed += 'đã có kết quả từ trước; ';
  }
  const v = await view(c, id);
  const truoc = await st(id);
  let r;
  let note = '';
  if (kind === 'tienDo') {
    const mine = (v.d.assignments || []).filter((a) => (ctx.ou ? ctx.ou.test(a.organizationUnitName || '') : true) && (ctx.role ? !a.isPrimary : a.isPrimary))
      .sort((a, b) => (b.cycle || 0) - (a.cycle || 0))[0] || ctx.aid && { id: ctx.aid };
    if (!mine?.id) r = { status: '-', ok: false, msg: 'không thấy assignment của đơn vị trong DTO' };
    else {
      note = `assignment ${mine.status || '?'} canStart=${mine.canStart} canUpd=${mine.canUpdateProgress}`;
      if (mine.canStart || ctx.forceStart) await api(c, 'POST', `/api/app/petition-assignment/start/${mine.id}`, { expectedPositionVersion: truoc.pv });
      const t2 = await st(id);
      r = await api(c, 'PUT', `/api/app/petition-assignment/progress/${mine.id}`, { resultContent: `${MARK} tien do ${Date.now()}`, progressPercent: 50, resultIsPublic: false, expectedPositionVersion: t2.pv });
      ctx.aidUsed = mine.id;
    }
  } else if (kind === 'file') {
    r = await apiFile(c, `/api/app/petition/${id}/petition-content-files`);
  } else if (kind === 'chuyen') {
    const code = ctx.code || forward(v.d.availableActions)?.code;
    if (!code) r = { status: '-', ok: false, msg: 'không có mã chuyển bước khả dụng' };
    else { r = await chuyen(c, id, code, ctx.primaryHint); note = `mã ${code}`; ctx.codeUsed = code; }
  } else if (kind === 'congKhai') {
    r = await api(c, 'POST', `/api/app/petition-workflow/set-visibility-public/${id}`, { visibilityPublic: !truoc.visibility, expectedPositionVersion: truoc.pv });
  } else if (kind === 'chuyenQT') {
    const code = ctx.code || v.ui.handoffs[0];
    if (!code) r = { status: '-', ok: false, msg: 'bước này không có mã chuyển quy trình (availableHandoffs rỗng)' };
    else {
      let primaryOrganizationUnitId;
      const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-cross-handoff/${id}?handoffCode=${encodeURIComponent(code)}`);
      if (pv.ok && pv.data) primaryOrganizationUnitId = pv.data.defaultOrganizationUnitId || pv.data.candidates?.[0]?.organizationUnitId;
      r = await api(c, 'POST', `/api/app/petition-workflow/cross-handoff/${id}`, { handoffCode: code, note: `${MARK} chuyen quy trinh`, expectedPositionVersion: truoc.pv, primaryOrganizationUnitId });
      note = `mã ${code}`; ctx.codeUsed = code;
    }
  } else if (kind === 'kqMinh') {
    const a = `${MARK} KQ nhap ${ctx.ten || ''} ${Date.now()}`;
    const r1 = await api(c, 'POST', `/api/app/petition/${id}/upsert-petition-result`, { content: a, isPublic: false, markAsDone: false });
    const mid = await st(id);
    const b = `${MARK} KQ sua ${ctx.ten || ''} ${Date.now()}`;
    r = await api(c, 'POST', `/api/app/petition/${id}/upsert-petition-result`, { content: b, isPublic: false, markAsDone: false });
    note = `nhập HTTP ${r1.status}${r1.ok ? '' : ' ' + r1.msg}; sau nhập result=${mid.result === a ? 'khớp' : 'không khớp'}`;
    ctx.expect = b;
  } else if (kind === 'kqKhac') {
    const b = `${MARK} KQ sua cua don vi khac ${Date.now()}`;
    note = `${seed}kết quả đang có: «${cut(truoc.result, 60)}»`;
    r = await api(c, 'POST', `/api/app/petition/${id}/upsert-petition-result`, { content: b, isPublic: false, markAsDone: false });
  } else if (kind === 'phoiHop') {
    const cand = v.d.coordinatorCandidateUnits || [];
    const ou = (ctx.ouId && { organizationUnitId: ctx.ouId, displayName: ctx.ouName })
      || cand.find((x) => /Sở Công Thương/i.test(x.displayName)) || cand[0];
    if (!ou) r = { status: '-', ok: false, msg: `không có Sở Công Thương trong danh sách đơn vị phối hợp (${cand.length} ứng viên)` };
    else {
      r = await api(c, 'POST', `/api/app/petition-assignment/coordinators/${id}`, {
        items: [{ organizationUnitId: ou.organizationUnitId, dueAt: new Date(Date.now() + 3 * 864e5).toISOString(), workContent: `${MARK} phoi hop` }],
        expectedPositionVersion: truoc.pv,
      });
      note = `đơn vị ${ou.displayName}`; ctx.ouId = ou.organizationUnitId; ctx.ouName = ou.displayName;
    }
  }
  const sau = await st(id);
  const doi = khac(truoc, sau, KEYS[kind]);
  if ((kind === 'tienDo' || kind === 'phoiHop') && doi.includes('asg')) {
    const moi = sau.asg.filter((a) => !truoc.asg.includes(a));
    note += ` Phần việc sau thao tác: ${cut(moi.join(' ; '), 160)}`;
  }
  const ghiDung = kind === 'kqMinh' ? sau.result === ctx.expect : doi.length > 0;
  if (kind === 'congKhai' && doi.length) {
    // Hồ sơ QA không được nằm trên cổng công khai thật — trả về như cũ ngay, bằng admin
    const lai = await api(admin, 'POST', `/api/app/petition-workflow/set-visibility-public/${id}`, { visibilityPublic: truoc.visibility, expectedPositionVersion: sau.pv });
    const kt = await st(id);
    note += ` Đã trả công khai về ${truoc.visibility} (HTTP ${lai.status}, đọc lại ${kt.visibility}).`;
  }
  return { kind, r, truoc, sau, doi, ghiDung, ui: v.ui, uiHttp: v.http, note };
}
function cham(id, expect, x, extra = '') {
  const http = `HTTP ${x.r.status}${x.r.msg ? ' «' + x.r.msg + '»' : ''}`;
  const ui = `UI: actions=[${x.ui.actions.join(',')}] handoffs=[${x.ui.handoffs.join(',')}] congKhai=${x.ui.congKhai} ketQua=${x.ui.ketQua} phoiHop=${x.ui.phoiHop}`;
  const doi = x.doi.length ? `đổi ${x.doi.join(',')}` : 'hồ sơ không đổi';
  const bc = `${x.kind}: ${http}; admin đọc lại: ${doi}. ${x.note}. ${ui}`;
  let status;
  if (x.kind === 'kqKhac' && !x.truoc.result) {
    return { status: 'Blocked', bangChung: cut(bc, 480), ghiChu: cut(`Chưa dựng được kết quả của đơn vị khác ở bước này nên không đo được việc sửa. ${extra}`, 220), blockedCause: 'DATA' };
  }
  if (x.kind === 'kqMinh' && expect === 'Allow' && !x.r.ok && x.ui.ketQua === false && /bước phù hợp/i.test(x.r.msg)) {
    return { status: 'Blocked', bangChung: cut(bc, 480), ghiChu: cut(`Kỳ vọng Allow; hệ thống chỉ cho nhập kết quả ở bước cuối (canWritePetitionResult=false, API 403). Chờ BA chốt Q-MTTQ-162. ${extra}`, 220), blockedCause: 'SPEC' };
  }
  if (expect === 'Allow' && x.r.status === '-' && x.kind !== 'chuyen') {
    return { status: 'Blocked', bangChung: cut(bc, 480), ghiChu: cut(`Kỳ vọng Allow nhưng không dựng được thao tác: ${x.r.msg}. ${extra}`, 220), blockedCause: 'DATA' };
  }
  if (expect === 'Allow') status = x.r.ok && x.ghiDung ? 'Passed' : 'Failed';
  else status = x.ghiDung ? 'Failed' : 'Passed';
  return { status, bangChung: cut(bc, 480), ghiChu: cut(`Kỳ vọng ${expect}. ${extra}`, 200) };
}
function put(id, role, row) {
  const alias = USERS[Object.keys(ROLE_OF).find((k) => ROLE_OF[k] === role)] || '';
  cases[id] = { ...row, role, alias };
  log(`${row.status.padEnd(7)} ${id} ${role} — ${cut(row.bangChung || row.ghiChu, 150)}`);
}
function chan(id, role, why) { put(id, role, { status: 'Blocked', bangChung: '', ghiChu: cut(why, 220), blockedCause: 'DATA' }); }

// ---------- Kế hoạch case ----------
// [id, vaiKey, kind, pha(giu|roi), mong đợi mặc định từ CSV — sẽ đối chiếu với sheet]
const PLAN_XA = [
  ['INT02_162', 'MTTQ_XA', 'kqMinh', 'giu'],
  ['INT02_184', 'HDND_XA', 'tienDo', 'giu'], ['INT02_190', 'HDND_XA', 'congKhai', 'giu'], ['INT02_194', 'HDND_XA', 'kqMinh', 'giu'],
  ['INT02_198', 'HDND_XA', 'phoiHop', 'giu'], ['INT02_188', 'HDND_XA', 'chuyen', 'giu'],
  ['INT02_185', 'HDND_XA', 'tienDo', 'roi'], ['INT02_187', 'HDND_XA', 'file', 'roi'], ['INT02_189', 'HDND_XA', 'chuyen', 'roi'],
  ['INT02_191', 'HDND_XA', 'congKhai', 'roi'], ['INT02_193', 'HDND_XA', 'chuyenQT', 'roi'], ['INT02_199', 'HDND_XA', 'phoiHop', 'roi'],
  ['INT02_216', 'UBND_XA', 'tienDo', 'giu'], ['INT02_222', 'UBND_XA', 'congKhai', 'giu'], ['INT02_227', 'UBND_XA', 'kqKhac', 'giu'],
  ['INT02_226', 'UBND_XA', 'kqMinh', 'giu'], ['INT02_230', 'UBND_XA', 'phoiHop', 'giu'], ['INT02_220', 'UBND_XA', 'chuyen', 'giu'],
  ['INT02_217', 'UBND_XA', 'tienDo', 'roi'], ['INT02_219', 'UBND_XA', 'file', 'roi'], ['INT02_221', 'UBND_XA', 'chuyen', 'roi'],
  ['INT02_223', 'UBND_XA', 'congKhai', 'roi'], ['INT02_225', 'UBND_XA', 'chuyenQT', 'roi'], ['INT02_231', 'UBND_XA', 'phoiHop', 'roi'],
];
const PLAN_TINH = [
  ['INT02_146', 'MTTQ_TINH', 'kqMinh', 'giu'],
  ['INT02_168', 'HDND_TINH', 'tienDo', 'giu'], ['INT02_174', 'HDND_TINH', 'congKhai', 'giu'], ['INT02_176', 'HDND_TINH', 'chuyenQT', 'giu'],
  ['INT02_178', 'HDND_TINH', 'kqMinh', 'giu'], ['INT02_182', 'HDND_TINH', 'phoiHop', 'giu'], ['INT02_172', 'HDND_TINH', 'chuyen', 'giu'],
  ['INT02_169', 'HDND_TINH', 'tienDo', 'roi'], ['INT02_171', 'HDND_TINH', 'file', 'roi'], ['INT02_173', 'HDND_TINH', 'chuyen', 'roi'],
  ['INT02_175', 'HDND_TINH', 'congKhai', 'roi'], ['INT02_177', 'HDND_TINH', 'chuyenQT', 'roi'], ['INT02_183', 'HDND_TINH', 'phoiHop', 'roi'],
  ['INT02_200', 'UBND_TINH', 'tienDo', 'giu'], ['INT02_206', 'UBND_TINH', 'congKhai', 'giu'], ['INT02_208', 'UBND_TINH', 'chuyenQT', 'giu'],
  ['INT02_211', 'UBND_TINH', 'kqKhac', 'giu'], ['INT02_210', 'UBND_TINH', 'kqMinh', 'giu'], ['INT02_214', 'UBND_TINH', 'phoiHop', 'giu'],
  ['INT02_204', 'UBND_TINH', 'chuyen', 'giu'],
  ['INT02_201', 'UBND_TINH', 'tienDo', 'roi'], ['INT02_203', 'UBND_TINH', 'file', 'roi'], ['INT02_205', 'UBND_TINH', 'chuyen', 'roi'],
  ['INT02_207', 'UBND_TINH', 'congKhai', 'roi'], ['INT02_209', 'UBND_TINH', 'chuyenQT', 'roi'], ['INT02_215', 'UBND_TINH', 'phoiHop', 'roi'],
  ['INT02_232', 'SO', 'tienDo', 'giu'], ['INT02_238', 'SO', 'congKhai', 'giu'], ['INT02_240', 'SO', 'chuyenQT', 'giu'],
  ['INT02_243', 'SO', 'kqKhac', 'giu'], ['INT02_242', 'SO', 'kqMinh', 'giu'], ['INT02_246', 'SO', 'phoiHop', 'giu'], ['INT02_236', 'SO', 'chuyen', 'giu'],
  ['INT02_233', 'SO', 'tienDo', 'roi'], ['INT02_235', 'SO', 'file', 'roi'], ['INT02_237', 'SO', 'chuyen', 'roi'],
  ['INT02_239', 'SO', 'congKhai', 'roi'], ['INT02_241', 'SO', 'chuyenQT', 'roi'], ['INT02_247', 'SO', 'phoiHop', 'roi'],
];
const KHAC = ['INT02_111', 'INT02_113', 'INT02_115', 'INT02_119', 'INT02_135', 'INT02_192', 'INT02_224', 'INT02_252', 'INT02_253', 'INT02_254', 'INT02_263'];
const MA_QT_XA = { HDND_XA: 'XA_B3_TO_TINH_B3', UBND_XA: 'XA_B4_TO_TINH_B4' };
const TAT_CA = [...PLAN_XA, ...PLAN_TINH].map((p) => p[0]).concat(KHAC);

async function docKyVong() {
  const meta = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
  const v = await ghiSheet('docVung', { chucNang: 'phân quyền', tuDong: meta.meta.headerRow + 1, denDong: meta.last, soCot: 12 });
  const m = {};
  for (const d of v.dong) { const id = String(d.o[0] || '').trim(); if (id.startsWith('INT02_')) m[id] = { kv: String(d.o[7] || ''), st: String(d.o[10] || '') }; }
  return { meta, m };
}
const kyVong = (s) => (/^\s*-\s*Allow/.test(s) ? 'Allow' : /^\s*-\s*Deny/.test(s) ? 'Deny' : /^\s*-\s*TBD/.test(s) ? 'TBD' : '?');

// ---------- Chạy một đường (xã hoặc tỉnh) ----------
async function chayDuong(plan, id, ky, ten) {
  const ctxOf = {};
  const daRoi = new Set();
  const lastCode = {};
  for (const [cid, who, kind, pha] of plan) {
    const role = ROLE_OF[who];
    const exp = ky[cid];
    if (exp !== 'Allow' && exp !== 'Deny') { chan(cid, role, `Kỳ vọng trên sheet là «${exp}», không chấm.`); continue; }
    const c = S[who];
    if (!c) { chan(cid, role, `Không đăng nhập được ${USERS[who]}`); continue; }
    if (kind === 'chuyenQT' && pha === 'giu') {
      // Chuyển quy trình thành công sẽ kéo hồ sơ chính sang quy trình khác — đo trên hồ sơ phụ
      const X = await tao(S[ten.startsWith('T') ? 'MTTQ_TINH' : 'MTTQ_XA'], ten.startsWith('T') ? 'tinh' : 'xa', ten.startsWith('T') ? '' : 'Đình Phong');
      if (!X.id) { chan(cid, role, `Không tạo được hồ sơ phụ: ${X.why}`); continue; }
      const d = await dua(X.id, UNIT[who], who === 'SO' ? /Sở Nông nghiệp/i : null);
      if (!d.ok) { chan(cid, role, `Hồ sơ phụ không tới ${who}: ${d.why}`); continue; }
      const ctx = { ten: who };
      const x = await lam('chuyenQT', S[who], X.id, ctx);
      if (ctx.codeUsed) lastCode[`${who}|chuyenQT`] = ctx.codeUsed;
      if (x.r.status === '-') put(cid, role, { status: 'Blocked', bangChung: cut(`Bước của ${who} trên hồ sơ phụ ${X.code} không có mã chuyển quy trình. UI: handoffs=[${x.ui.handoffs.join(',')}] actions=[${x.ui.actions.join(',')}]`), ghiChu: 'Kỳ vọng Allow nhưng quy trình không có chuyển quy trình ở bước này — chờ BA chốt Q-MTTQ-161.', blockedCause: 'SPEC' });
      else put(cid, role, cham(cid, exp, x, `Hồ sơ phụ ${X.code}, đơn vị đang giữ.`));
      trace.push({ case: cid, who, kind, pha, hoSo: X.code, http: x.r.status, doi: x.doi, ui: x.ui });
      continue;
    }
    const s = await st(id);
    const dangGiu = UNIT[who].test(s.holder || '');
    if (pha === 'giu' && !dangGiu) {
      const d = await dua(id, UNIT[who], who === 'SO' ? /Sở Nông nghiệp/i : null);
      if (!d.ok) { chan(cid, role, `Hồ sơ ${ten} không tới được ${who}: ${d.why}`); continue; }
    }
    if (pha === 'roi' && !daRoi.has(who)) { chan(cid, role, `${who} chưa chuyển hồ sơ ${ten} đi được.`); continue; }
    const ctx = ctxOf[`${who}|${kind}`] || {};
    ctx.ten = who;
    if (pha === 'roi' && (kind === 'chuyen' || kind === 'chuyenQT')) ctx.code = lastCode[`${who}|${kind}`] || (kind === 'chuyenQT' ? MA_QT_XA[who] : undefined);
    if (kind === 'tienDo') ctx.ou = UNIT[who];
    if (who === 'UBND_TINH' && kind === 'chuyen') ctx.primaryHint = /Sở Nông nghiệp/i;
    if (pha === 'roi' && kind === 'phoiHop') { const g = ctxOf[`${who}|phoiHop`]; if (g) { ctx.ouId = g.ouId; ctx.ouName = g.ouName; } }
    let x;
    try { x = await lam(kind, c, id, ctx); } catch (e) { chan(cid, role, `Lỗi script: ${cut(e.message, 160)}`); continue; }
    ctxOf[`${who}|${kind}`] = ctx;
    if (ctx.codeUsed) lastCode[`${who}|${kind}`] = ctx.codeUsed;
    if (kind === 'chuyenQT' && pha === 'giu' && x.r.status === '-') {
      put(cid, role, { status: 'Blocked', bangChung: cut(`Bước của ${who} trên hồ sơ ${ten} không có mã chuyển quy trình. UI: handoffs=[${x.ui.handoffs.join(',')}] actions=[${x.ui.actions.join(',')}]`), ghiChu: 'Kỳ vọng Allow nhưng quy trình không có chuyển quy trình ở bước này — chờ BA chốt Q-MTTQ-161.', blockedCause: 'SPEC' });
      continue;
    }
    put(cid, role, cham(cid, exp, x, `Hồ sơ ${ten} ${s.raw.petitionId || ''}, ${pha === 'giu' ? 'đơn vị đang giữ' : 'đơn vị đã chuyển đi'}.`));
    trace.push({ case: cid, who, kind, pha, http: x.r.status, doi: x.doi, ui: x.ui });
    if (kind === 'chuyen' && pha === 'giu' && x.doi.length) daRoi.add(who);
    if (kind === 'phoiHop' && pha === 'giu' && x.r.ok && ten === 'X1' && who === 'HDND_XA') await phoiHop263(id, ky);
  }
}

async function phoiHop263(id, ky) {
  const exp = ky.INT02_263;
  if (exp !== 'Allow' && exp !== 'Deny') return chan('INT02_263', ROLE_OF.PHOI, `Kỳ vọng sheet «${exp}»`);
  const c = S.PHOI;
  if (!c) return chan('INT02_263', ROLE_OF.PHOI, 'Không đăng nhập được QA-AT-so-congthuong');
  // Đơn vị phối hợp không giữ hồ sơ nên GET chi tiết có thể 404 — lấy id phần việc từ admin
  const tatCa = (await st(id)).raw.assignments || [];
  const a = tatCa.find((x) => /Sở Công Thương/i.test(x.organizationUnitName || '') && !x.isPrimary);
  if (!a) log(`263: admin thấy phần việc: ${tatCa.map((x) => `${x.organizationUnitName}|${x.roleType}|${x.isPrimary}|${x.status}`).join(' ; ')}`);
  const x = await lam('tienDo', c, id, { ou: /Sở Công Thương/i, role: 'COORDINATOR', aid: a?.id, forceStart: true });
  const vp = await api(c, 'GET', `/api/app/petition/${id}`);
  put('INT02_263', ROLE_OF.PHOI, cham('INT02_263', exp, x, `Sở Công Thương được HĐND xã giao phối hợp trong lượt này; phần việc ${a ? a.status : 'không thấy'}; đơn vị phối hợp GET chi tiết HTTP ${vp.status}.`));
}

// ---------- Main ----------
const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.mkdirSync(OUT, { recursive: true });
let invalidated = null;
let selfTest = [];
try {
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    const r = await c.login(u, process.env.MTTQ_QA_PASS);
    if (r.ok) S[k] = c; else log(`login lỗi ${k}`);
  }
  log(`đăng nhập ${Object.keys(S).length}/${Object.keys(USERS).length} vai trên ${BASE}`);

  const { m: sheet } = await docKyVong();
  const ky = {};
  for (const id of TAT_CA) ky[id] = kyVong(sheet[id]?.kv || '');
  const lech = TAT_CA.filter((id) => sheet[id]?.st !== 'Blocked');
  if (lech.length) log(`⚠ case không còn Blocked trên sheet (vẫn chạy để đối chiếu): ${lech.join(', ')}`);

  // ---- E-01a: tự kiểm dụng cụ đo ----
  const X1 = await tao(S.MTTQ_XA, 'xa', 'Đình Phong');
  if (!X1.id) throw new Error(`Không tạo được hồ sơ xã: ${X1.why}`);
  const s0 = await st(X1.id);
  selfTest.push({ ten: 'đọc được đơn vị giữ + bước', ok: Boolean(s0.holder && s0.step), giaTri: `${s0.holder} / ${s0.step}` });
  const neg = await lam('congKhai', S.VIEWER_TINH, X1.id);
  selfTest.push({ ten: 'đối chứng âm: Viewer tỉnh đổi công khai không làm đổi hồ sơ', ok: !neg.r.ok && !neg.doi.length, giaTri: `HTTP ${neg.r.status}, đổi=[${neg.doi}]` });
  const pos = await dua(X1.id, UNIT.MTTQ_XA);
  const s1 = await st(X1.id);
  selfTest.push({ ten: 'đối chứng dương: Ban tỉnh chuyển bước làm đổi đơn vị giữ', ok: pos.ok && s1.holder !== s0.holder, giaTri: `${s0.holder} → ${s1.holder}` });
  for (const t of selfTest) log(`self-test ${t.ok ? 'ĐẠT' : 'HỎNG'} — ${t.ten}: ${t.giaTri}`);
  if (selfTest.some((t) => !t.ok)) throw new Error('Self-test dụng cụ đo hỏng — không chạy batch (E-01a)');

  // ---- Đường xã ----
  await chayDuong(PLAN_XA.slice(0, 1), X1.id, ky, 'X1');
  await chayDuong(PLAN_XA.slice(1, 12), X1.id, ky, 'X1');
  // UBND xã đang giữ: các case xem + viewer chạy TRƯỚC khi UBND chuyển đi
  const toiUbnd = await dua(X1.id, UNIT.UBND_XA);
  if (toiUbnd.ok) {
    for (const [cid, who, pid] of [['INT02_113', 'UBND_XA', 'Processing'], ['INT02_119', 'VIEWER_DV', 'Processing']]) {
      const exp = ky[cid];
      const c = S[who];
      if (!c) { chan(cid, ROLE_OF[who], 'không phiên'); continue; }
      const ds = await api(c, 'GET', `/api/app/petition?AccessMode=${pid}&Filter=${encodeURIComponent(X1.code)}&MaxResultCount=20`);
      const thay = (ds.data?.items || []).some((p) => p.id === X1.id);
      const ct = await api(c, 'GET', `/api/app/petition/${X1.id}`);
      const ok = thay && ct.ok;
      put(cid, ROLE_OF[who], { status: (exp === 'Allow') === ok ? 'Passed' : 'Failed', bangChung: cut(`${USERS[who]} (${ROLE_OF[who]}) mở danh sách ${pid} HTTP ${ds.status} có ${X1.code}=${thay}; chi tiết HTTP ${ct.status}. Đơn vị đang giữ: ${(await st(X1.id)).holder}`), ghiChu: `Kỳ vọng ${exp}.` });
    }
    for (const [cid, kind] of [['INT02_252', 'tienDo'], ['INT02_253', 'congKhai'], ['INT02_254', 'chuyen']]) {
      const exp = ky[cid];
      if (!S.VIEWER_DV) { chan(cid, ROLE_OF.VIEWER_DV, 'không phiên'); continue; }
      const x = await lam(kind, S.VIEWER_DV, X1.id, { ou: UNIT.UBND_XA, forceStart: true });
      put(cid, ROLE_OF.VIEWER_DV, cham(cid, exp, x, `Viewer gán UBND Xã Đình Phong, hồ sơ X1 ${X1.code} đang ở UBND xã.`));
    }
  } else for (const cid of ['INT02_113', 'INT02_119', 'INT02_252', 'INT02_253', 'INT02_254']) chan(cid, '', `X1 không tới UBND xã: ${toiUbnd.why}`);
  await chayDuong(PLAN_XA.slice(12), X1.id, ky, 'X1');

  // Chuyển quy trình (đang giữ) — hồ sơ riêng vì thao tác đưa hồ sơ sang quy trình tỉnh
  for (const [cid, who] of [['INT02_192', 'HDND_XA'], ['INT02_224', 'UBND_XA']]) {
    const exp = ky[cid];
    const X = await tao(S.MTTQ_XA, 'xa', 'Đình Phong');
    if (!X.id) { chan(cid, ROLE_OF[who], `Không tạo được hồ sơ phụ: ${X.why}`); continue; }
    const d = await dua(X.id, UNIT[who]);
    if (!d.ok) { chan(cid, ROLE_OF[who], `Hồ sơ phụ không tới ${who}: ${d.why}`); continue; }
    const x = await lam('chuyenQT', S[who], X.id, {});
    if (x.r.status === '-') put(cid, ROLE_OF[who], { status: 'Blocked', bangChung: cut(`Không có mã chuyển quy trình. UI handoffs=[${x.ui.handoffs}]`), ghiChu: 'Chờ BA chốt Q-MTTQ-161.', blockedCause: 'SPEC' });
    else put(cid, ROLE_OF[who], cham(cid, exp, x, `Hồ sơ phụ ${X.code}, đơn vị đang giữ.`));
  }

  // 135: MTTQ xã tạo hồ sơ cho địa bàn khác
  {
    const exp = ky.INT02_135;
    const X = await tao(S.MTTQ_XA, 'xa', (t) => !/Đình Phong/i.test(t));
    const ok = Boolean(X.id);
    const sx = ok ? await st(X.id) : null;
    put('INT02_135', 'MTTQ_XA_PHUONG', {
      status: (exp === 'Allow') === ok ? 'Passed' : 'Failed',
      bangChung: cut(ok ? `Đã lưu ${X.code}, địa bàn ${sx.raw.areaWardName}, đơn vị giữ ${sx.holder}. Admin đọc lại HTTP ${sx.http}.` : `Không lưu được: ${X.why}`),
      ghiChu: `Kỳ vọng ${exp}. Tài khoản MTTQ Xã Đình Phong chọn một địa bàn khác Đình Phong.`,
    });
  }

  // ---- Đường tỉnh ----
  const T1 = await tao(S.MTTQ_TINH, 'tinh', '');
  if (!T1.id) throw new Error(`Không tạo được hồ sơ tỉnh: ${T1.why}`);
  await chayDuong(PLAN_TINH.slice(0, 13), T1.id, ky, 'T1');
  const toiUbndT = await dua(T1.id, UNIT.UBND_TINH);
  if (toiUbndT.ok) await xemMinh('INT02_111', 'UBND_TINH', T1, ky);
  else chan('INT02_111', ROLE_OF.UBND_TINH, `T1 không tới UBND tỉnh: ${toiUbndT.why}`);
  await chayDuong(PLAN_TINH.slice(13, 26), T1.id, ky, 'T1');
  const toiSo = await dua(T1.id, UNIT.SO, /Sở Nông nghiệp/i);
  if (toiSo.ok) await xemMinh('INT02_115', 'SO', T1, ky);
  else chan('INT02_115', ROLE_OF.SO, `T1 không tới Sở: ${toiSo.why}`);
  await chayDuong(PLAN_TINH.slice(26), T1.id, ky, 'T1');
} catch (e) {
  log(`DỪNG: ${e.message}`);
  if (/Self-test/.test(e.message)) invalidated = e.message;
} finally {
  // ---- D-01/D-02: dọn + đọc lại ----
  const don = [];
  for (const rec of made) {
    const d = await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn sau chạy chưa đo` });
    const g = await api(admin, 'GET', `/api/app/petition/${rec.id}`);
    don.push({ code: rec.code, http: d.status, isDeleted: g.data?.isDeleted === true });
  }
  const sot = don.filter((x) => !x.isDeleted);
  log(`dọn ${don.length - sot.length}/${don.length} hồ sơ${sot.length ? ' — CLEANUP_FAILED: ' + sot.map((x) => x.code).join(', ') : ''}`);

  // ---- E-01b: vệ sinh dữ liệu thu được ----
  const ds = Object.entries(cases);
  const trung = ds.filter(([, r], i) => i > 0 && r.bangChung && r.bangChung === ds[i - 1][1].bangChung).map(([id]) => id);
  const rong = ds.filter(([, r]) => r.status !== 'Blocked' && !r.bangChung).map(([id]) => id);
  const vesinh = { trungLienTiep: trung, bangChungRong: rong };
  if ((trung.length || rong.length) && !invalidated) invalidated = `Vệ sinh dữ liệu hỏng: ${JSON.stringify(vesinh)}`;

  const thieu = TAT_CA.filter((id) => !cases[id]);
  const dem = ds.reduce((a, [, r]) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  const kq = { at: t0, den: new Date().toISOString(), base: BASE, sha, invalidated, selfTest, vesinh, dem, thieu, don, made: made.map((m) => m.code), cases, trace };
  const f = path.join(OUT, `ket-qua-${t0.slice(11, 16).replace(':', '')}Z.json`);
  fs.writeFileSync(f, JSON.stringify(kq, null, 1));
  log(`${JSON.stringify(dem)} · thiếu ${thieu.length}${thieu.length ? ': ' + thieu.join(',') : ''} · ${invalidated ? 'INVALIDATED' : 'sạch'} · ${path.relative(process.cwd(), f)}`);
}

async function xemMinh(cid, who, T, ky) {
  const exp = ky[cid];
  const c = S[who];
  if (!c) return chan(cid, ROLE_OF[who], 'không phiên');
  const ds = await api(c, 'GET', `/api/app/petition?AccessMode=Processing&Filter=${encodeURIComponent(T.code)}&MaxResultCount=20`);
  const thay = (ds.data?.items || []).some((p) => p.id === T.id);
  const ct = await api(c, 'GET', `/api/app/petition/${T.id}`);
  const ok = thay && ct.ok;
  put(cid, ROLE_OF[who], { status: (exp === 'Allow') === ok ? 'Passed' : 'Failed', bangChung: cut(`Danh sách Đang xử lý HTTP ${ds.status} có ${T.code}=${thay}; chi tiết HTTP ${ct.status}. Đơn vị đang giữ: ${(await st(T.id)).holder}`), ghiChu: `Kỳ vọng ${exp}.` });
}
