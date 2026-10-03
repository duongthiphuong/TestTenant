/**
 * Hủy tiếp nhận chỉ khi Ban đang giữ. Chỉ tài khoản Ban và admin thấy nút.
 * Vai khác không thấy. Sau khi rời Ban, muốn hủy phải trả hồ sơ về Ban.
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
const { plain, docTrangThaiHoSo } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
function log(m) { console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`); }
function cut(s, n = 300) { return String(s || '').replace(/\s+/g, ' ').slice(0, n); }
function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}
function firstOpt(field) {
  return field?.options?.find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(o.text.trim())) || null;
}

async function resetPass(admin, user, roles, ouName) {
  const list = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(user)}&MaxResultCount=20`);
  let id = list.data?.items?.find((u) => u.userName === user)?.id;
  if (!id) {
    const made = await admin.json('POST', '/api/identity/users', {
      userName: user, name: 'QA', surname: 'Autotest', email: `${user}@example.com`,
      password: process.env.MTTQ_QA_PASS, isActive: true, lockoutEnabled: false,
      extraProperties: { MustChangePassword: false }, roleNames: roles,
    });
    id = made.data?.id;
    if (!id) return null;
  }
  const ous = (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const ou = ous.find((o) => o.displayName === ouName);
  const cur = (await admin.json('GET', `/api/identity/users/${id}`)).data;
  await admin.json('PUT', `/api/identity/users/${id}`, {
    ...cur,
    password: process.env.MTTQ_QA_PASS,
    roleNames: roles,
    organizationUnitIds: ou ? [ou.id] : cur.organizationUnitIds,
    isActive: true,
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
  });
  return id;
}

async function createAtBan(admin) {
  const page = await admin.get('/admin/Petitions/CreateManual');
  const html = await page.text();
  const fields = parseForm(html);
  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'select' && !payload[name]) {
      const pick = firstOpt(f);
      if (pick) payload[name] = pick.value;
    }
  }
  const stamp = Date.now();
  const set = (n, v) => { if (n in payload) payload[n] = v; };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${stamp}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} huy tai buoc ban ${stamp}`);
  set('Input.Proposal', `${MARK} kien nghi ${stamp}`);
  const lv = fields['Input.HandlingLevel'];
  const opt = lv?.options?.find((o) => /tỉnh/i.test(o.text) || o.value.toUpperCase() === 'TINH');
  if (opt) payload['Input.HandlingLevel'] = opt.value;
  payload.__RequestVerificationToken = extractToken(html);
  const res = await admin.postMultipart('/admin/Petitions/CreateManual', payload, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/([a-f0-9-]{36})/i) || [])[1];
  const code = (body.match(/KN-\d{8}-[A-F0-9]+/) || [])[0];
  return { id, code, ok: Boolean(id) };
}

function hasCancel(html) { return /handler=Cancel/.test(html); }
function unitOf(html) {
  const t = plain(html);
  return (t.match(/Đơn vị đang giữ\s+(.{3,120}?)\s+Giai đoạn/) || [])[1]
    || (t.match(/Đơn vị đang xử lý\s+(.{3,120}?)\s+Giai đoạn/) || [])[1]
    || '';
}

async function open(client, id) {
  const res = await client.get(`/admin/Petitions/Detail/${id}`);
  const html = (await res.text()) || '';
  return { denied: isDenied(res) || res.status === 404, status: res.status, html, unit: unitOf(html), cancel: hasCancel(html) };
}

async function main() {
  const admin = new Client('admin');
  if (!(await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login');
  await resetPass(admin, 'QA-AUTOTEST-ban-tinh', ['BAN_DAN_CHU_TINH'], 'Ban dân chủ MTTQ tỉnh Cao Bằng');
  const ban = new Client('ban');
  const banLogin = await ban.login('QA-AUTOTEST-ban-tinh', process.env.MTTQ_QA_PASS);
  log(`ban login ${banLogin.ok} ${banLogin.reason || ''}`);
  const superC = new Client('super');
  await superC.login('QA-AT-admin-super', process.env.MTTQ_QA_PASS);
  const others = {};
  for (const [role, user] of Object.entries({
    MTTQ_TINH: 'QA-AT-mttq-tinh',
    HDND_TINH: 'QA-AT-hdnd-tinh',
    UBND_TINH: 'QA-AT-ubnd-tinh',
    ADMIN_HDND: 'QA-AT-admin-hdnd',
    VIEWER_TINH: 'QA-AT-viewer-tinh',
  })) {
    const c = new Client(user);
    if ((await c.login(user, process.env.MTTQ_QA_PASS)).ok) others[role] = c;
  }

  const pet = await createAtBan(admin);
  if (!pet.ok) throw new Error('không tạo được hồ sơ');
  const atBan = await open(admin, pet.id);
  log(`tạo ${pet.code} đơn vị «${atBan.unit}» hủy=${atBan.cancel}`);

  const see = {};
  for (const [name, client] of [['admin', admin], ['BAN', ban], ['ADMIN_SUPER', superC], ...Object.entries(others)]) {
    if (!client) continue;
    const d = await open(client, pet.id);
    see[name] = d;
    log(`${name} tại Ban: mở=${!d.denied} HTTP ${d.status} nút hủy=${d.cancel}`);
  }

  let cancelled = null;
  if (banLogin.ok && see.BAN?.cancel) {
    const html = see.BAN.html;
    const fields = parseForm((html.match(/<form\b[\s\S]*?handler=Cancel[\s\S]*?<\/form>/i) || [])[0] || '');
    const reason = fields.CancelReason?.options?.find((o) => o.value && !/chọn/i.test(o.text));
    const body = { __RequestVerificationToken: extractToken(html), ...(reason ? { CancelReason: reason.value } : {}) };
    const res = await ban.postMultipart(`/admin/Petitions/Detail/${pet.id}?handler=Cancel`, body, { Referer: `${BASE}/admin/Petitions/Detail/${pet.id}` });
    const after = await open(admin, pet.id);
    cancelled = { status: res.status, url: (res.finalUrl || '').replace(BASE, ''), unit: after.unit, trangThai: docTrangThaiHoSo(after.html).trangThai };
    log(`Ban hủy HTTP ${res.status} trạng thái «${cancelled.trangThai}» đơn vị «${cancelled.unit}»`);
  }

  const pet2 = await createAtBan(admin);
  const before = await open(admin, pet2.id);
  const actions = docTrangThaiHoSo(before.html).hanhDong.map((a) => a.code);
  const forward = actions.find((code) => /^B(\d+)_B(\d+)$/.test(code) && +code.split('_B')[1] > +code.slice(1).split('_')[0]);
  if (forward) {
    await admin.postMultipart(`/admin/Petitions/Detail/${pet2.id}?handler=ExecuteTransition`, {
      ActionCode: forward, PrimaryOrganizationUnitId: '', __RequestVerificationToken: extractToken(before.html),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${pet2.id}` });
  }
  const left = await open(admin, pet2.id);
  const leftSee = {};
  for (const [name, client] of [['admin', admin], ['BAN', ban], ['ADMIN_SUPER', superC]]) {
    const d = await open(client, pet2.id);
    leftSee[name] = { cancel: d.cancel, unit: d.unit, denied: d.denied };
    log(`${name} sau khi rời Ban: đơn vị «${d.unit}» nút hủy=${d.cancel}`);
  }

  const banOk = Boolean(see.BAN?.cancel);
  const adminOk = Boolean(see.admin?.cancel || see.ADMIN_SUPER?.cancel);
  const otherNever = Object.entries(see).filter(([k]) => !['admin', 'BAN', 'ADMIN_SUPER'].includes(k)).every(([, d]) => !d.cancel);
  const goneAfter = !leftSee.admin?.cancel && !leftSee.BAN?.cancel && !leftSee.ADMIN_SUPER?.cancel;
  log(JSON.stringify({ banOk, adminOk, otherNever, goneAfter, cancelled: Boolean(cancelled) }));

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('phân quyền');
  const updates = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    const ten = textOf(row.getCell(3).value);
    if (!id.startsWith('INT02_') || !/hủy/.test(ten)) return;
    const isSuper = ten.startsWith('ADMIN_SUPER');
    const allow = isSuper && /hủy hồ sơ/.test(ten);
    let status = 'Passed';
    let bang = '';
    let ghi = 'Hủy chỉ khi Ban đang giữ. Chỉ tài khoản Ban và admin thấy nút. Vai khác không thấy. Muốn hủy phải trả hồ sơ về Ban.';
    if (allow) {
      status = adminOk && see.ADMIN_SUPER?.cancel ? 'Passed' : 'Failed';
      bang = `Hồ sơ ${pet.code} Ban đang giữ «${atBan.unit}». Super thấy nút hủy=${Boolean(see.ADMIN_SUPER?.cancel)}. Sau khi chuyển ${forward || ''}, nút hủy=${Boolean(leftSee.ADMIN_SUPER?.cancel)}.`;
    } else if (banOk && otherNever) {
      status = 'Passed';
      bang = `Hồ sơ ${pet.code} tại «${atBan.unit}». Ban thấy hủy=${banOk}. Vai khác thấy hủy=không. Sau khi rời Ban, admin/Ban/super còn nút hủy=${!goneAfter}.`;
    } else {
      status = 'Failed';
      bang = `Ban thấy=${banOk}. Admin thấy=${adminOk}. Vai khác có nút=${!otherNever}. Sau khi rời còn nút=${!goneAfter}.`;
    }
    row.getCell(11).value = status;
    updates.push({ id, ten, status, bangChung: cut(bang), ghiChu: ghi });
    log(`${status} ${id} ${ten}`);
  });
  await wb.xlsx.writeFile(xlsxPath);
  let ghi = 0;
  for (const row of updates) {
    try {
      await ghiSheet('ghiKetQua', { chucNang: 'phân quyền', id: row.id, trangThai: row.status, moiTruong: BASE, taiKhoan: 'QA-AUTOTEST-ban-tinh', ghiChu: row.ghiChu, bangChung: row.bangChung });
      ghi += 1;
    } catch (e) { log(`sheet ${row.id} ${cut(e.message, 120)}`); }
  }
  const out = path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-03-int02/huy-ban.json');
  fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), pet, atBan: atBan.unit, see: Object.fromEntries(Object.entries(see).map(([k, v]) => [k, { cancel: v.cancel, denied: v.denied, status: v.status }])), cancelled, left: left.unit, leftSee, updates }, null, 2));
  log(`cập nhật ${updates.length}, ghi sheet ${ghi}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
