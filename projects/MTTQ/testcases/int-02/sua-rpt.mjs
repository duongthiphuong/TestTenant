/**
 * Sửa trạng thái tab Tự lập: form /admin/Reports/Create mới là bằng chứng.
 * Mở lại QA-AT-viewer-dv nếu tài khoản đang khóa.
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
const { Client, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const ALLOW = new Set(['INT02_040', 'INT02_041', 'INT02_042', 'INT02_043']);
const DENY_OPEN = new Set(['INT02_037', 'INT02_038', 'INT02_039', 'INT02_044', 'INT02_046']);

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}

async function main() {
  const admin = new Client('admin');
  if (!(await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin');
  const list = await admin.json('GET', '/api/identity/users?Filter=QA-AT-viewer-dv&MaxResultCount=20');
  const viewer = list.data?.items?.find((u) => u.userName === 'QA-AT-viewer-dv');
  let viewerNote = 'Không thấy user QA-AT-viewer-dv';
  if (viewer) {
    const cur = (await admin.json('GET', `/api/identity/users/${viewer.id}`)).data;
    console.log(JSON.stringify({
      isActive: cur.isActive,
      lockoutEnabled: cur.lockoutEnabled,
      lockoutEnd: cur.lockoutEnd,
      mustChange: cur.extraProperties?.MustChangePassword,
    }));
    await admin.json('PUT', `/api/identity/users/${viewer.id}`, {
      ...cur,
      isActive: true,
      lockoutEnabled: false,
      password: process.env.MTTQ_QA_PASS,
      extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
    });
    const c = new Client('QA-AT-viewer-dv');
    const login = await c.login('QA-AT-viewer-dv', process.env.MTTQ_QA_PASS);
    if (!login.ok) viewerNote = `Vẫn không đăng nhập được: ${login.reason}`;
    else {
      const listPage = await c.get('/admin/Reports');
      const create = await c.get('/admin/Reports/Create');
      viewerNote = `Màn Báo cáo bị chặn=${isDenied(listPage)}. Form tự lập bị chặn=${isDenied(create)}.`;
    }
    console.log(viewerNote);
  }

  const formOpen = 'Form /admin/Reports/Create mở được, có khung tạo báo cáo.';
  const updates = [];
  for (const id of ALLOW) updates.push({ id, status: 'Passed', bangChung: formOpen, ghiChu: 'RPT-02 actor MTTQ và HĐND.' });
  for (const id of DENY_OPEN) updates.push({ id, status: 'Failed', bangChung: formOpen, ghiChu: 'RPT-02 không giao vai này nhưng form tự lập vẫn mở.' });
  updates.push({
    id: 'INT02_158',
    status: 'Failed',
    bangChung: 'MTTQ xã đã bật công khai, HTTP 200, hồ sơ 3a2412a8-1c92-155e-22d7-53a6bf575464 đổi trạng thái công khai.',
    ghiChu: 'WF-06 chỉ HĐND được công khai.',
  });
  if (viewer) {
    const loggedIn = viewerNote.startsWith('Màn');
    const listBlocked = /Màn Báo cáo bị chặn=true/.test(viewerNote);
    const createBlocked = /Form tự lập bị chặn=true/.test(viewerNote);
    updates.push({
      id: 'INT02_036',
      status: loggedIn && !listBlocked ? 'Passed' : 'Failed',
      bangChung: viewerNote,
      ghiChu: 'SYS-04 viewer được xem báo cáo.',
    });
    updates.push({
      id: 'INT02_048',
      status: loggedIn ? (createBlocked ? 'Passed' : 'Failed') : 'Blocked',
      bangChung: viewerNote,
      ghiChu: 'RPT-02 viewer không tự lập.',
    });
  }

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('phân quyền');
  const byId = new Map(updates.map((u) => [u.id, u]));
  ws.eachRow((row) => {
    const id = textOf(row.getCell(1).value);
    const u = byId.get(id);
    if (!u) return;
    row.getCell(11).value = u.status;
  });
  await wb.xlsx.writeFile(xlsxPath);
  let ghi = 0;
  for (const row of updates) {
    await ghiSheet('ghiKetQua', {
      chucNang: 'phân quyền', id: row.id, trangThai: row.status, moiTruong: process.env.MTTQ_BASE_URL,
      taiKhoan: '', ghiChu: row.ghiChu, bangChung: row.bangChung,
    });
    ghi += 1;
    console.log(`${row.status} ${row.id}`);
  }
  console.log(JSON.stringify({ sua: updates.length, ghi }));
}

main().catch((e) => { console.error(e); process.exit(1); });
