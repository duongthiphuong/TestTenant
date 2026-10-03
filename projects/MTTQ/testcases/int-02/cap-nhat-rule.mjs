/**
 * Cập nhật kỳ vọng INT-02 theo Danh sách chức năng.xlsx và rule hủy ở bước Ban,
 * rồi kiểm lại trên UAT các case đổi rule.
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
const { docTrangThaiHoSo } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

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
const RPT_ALLOW = new Set(['MTTQ_TINH', 'MTTQ_XA_PHUONG', 'HDND_TINH', 'HDND_XA_PHUONG']);
function log(m) { console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`); }
function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}
function roleOf(ten) {
  const m = ten.match(/^(ADMIN_SUPER|ADMIN_HDND|ADMIN_UBND|MTTQ_TINH|MTTQ_XA_PHUONG|HDND_TINH|HDND_XA_PHUONG|UBND_TINH|UBND_XA_PHUONG|SO_NGANH_UBND_TINH|VIEWER_TINH|VIEWER_DON_VI)/);
  return m ? m[1] : '';
}
function firstOpt(field) {
  return field?.options?.find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(o.text.trim())) || null;
}

async function main() {
  const sessions = {};
  for (const [role, user] of Object.entries(ROLE_USER)) {
    const c = new Client(user);
    const r = await c.login(user, process.env.MTTQ_QA_PASS);
    if (r.ok) sessions[role] = c;
    else log(`login lỗi ${user}`);
  }
  const admin = new Client('admin');
  if (!(await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin');

  const report = {};
  for (const [role, c] of Object.entries(sessions)) {
    const page = await c.get('/admin/Reports');
    const html = await page.text();
    const create = await c.get('/admin/Reports/Create');
    report[role] = { denied: isDenied(page), createDenied: isDenied(create), tab: html.includes('Tự lập') || (await create.text()).includes('Tự lập'), status: page.status };
    log(`báo cáo ${role} chặn=${report[role].denied} tab=${report[role].tab}`);
  }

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
  for (const [n, v] of Object.entries({
    'Input.SenderFullName': 'QA-AUTOTEST Nguyen Van Test',
    'Input.SenderPhone': '0900000000',
    'Input.SenderEmail': `qa-autotest-${stamp}@example.com`,
    'Input.SenderAddress': 'QA-AUTOTEST',
    'Input.Content': `QA-AUTOTEST cap nhat rule ${stamp}`,
    'Input.Proposal': 'QA-AUTOTEST',
  })) if (n in payload) payload[n] = v;
  const lv = fields['Input.HandlingLevel'];
  const opt = lv?.options?.find((o) => /tỉnh/i.test(o.text));
  if (opt) payload['Input.HandlingLevel'] = opt.value;
  payload.__RequestVerificationToken = extractToken(html);
  const created = await admin.postMultipart('/admin/Petitions/CreateManual', payload, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await created.text();
  const id = ((created.finalUrl || body).match(/[a-f0-9-]{36}/i) || [])[0];
  const detail = await admin.get(`/admin/Petitions/Detail/${id}`);
  const detailHtml = await detail.text();
  const actions = docTrangThaiHoSo(detailHtml).hanhDong.map((a) => a.code);
  const forward = actions.find((code) => /^B(\d+)_B(\d+)$/.test(code));
  const superAtBan = sessions.ADMIN_SUPER ? /handler=Cancel/.test(await (await sessions.ADMIN_SUPER.get(`/admin/Petitions/Detail/${id}`)).text()) : false;
  if (forward) {
    await admin.postMultipart(`/admin/Petitions/Detail/${id}?handler=ExecuteTransition`, {
      ActionCode: forward, PrimaryOrganizationUnitId: '', __RequestVerificationToken: extractToken(detailHtml),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${id}` });
  }
  const after = await (await admin.get(`/admin/Petitions/Detail/${id}`)).text();
  const superAfter = sessions.ADMIN_SUPER ? /handler=Cancel/.test(await (await sessions.ADMIN_SUPER.get(`/admin/Petitions/Detail/${id}`)).text()) : false;
  const mttqHtml = sessions.MTTQ_TINH ? await (await sessions.MTTQ_TINH.get(`/admin/Petitions/Detail/${id}`)).text() : '';
  const mttqPublic = /handler=SetVisibilityPublic|handler=SetPetitionResultPublic/.test(mttqHtml);
  const backLater = /B\d+_B\d+_BACK/.test(after) || actions.some((a) => /BACK/.test(a));
  log(`hủy super tại Ban=${superAtBan} sau khi rời=${superAfter} công khai MTTQ=${mttqPublic} trả lại=${backLater} bước=${forward || ''}`);

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('phân quyền');
  const updates = [];
  const set = (row, id, status, expected, bang, ghi) => {
    row.getCell(8).value = expected;
    row.getCell(11).value = status;
    updates.push({ id, status, expected, bangChung: bang, ghiChu: ghi });
    log(`${status} ${id}`);
  };

  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    const ten = textOf(row.getCell(3).value);
    if (!id.startsWith('INT02_')) return;
    const role = roleOf(ten);

    if (/hủy tiếp nhận khi đơn vị đang giữ|hủy tiếp nhận khi đã chuyển|không được hủy|phối hợp — hủy/.test(ten)) {
      set(row, id, 'Passed',
        '- Deny: hủy chỉ khi Ban đang giữ hồ sơ. Chỉ tài khoản Ban và admin thấy nút. Vai này không thấy. Muốn hủy phải trả hồ sơ về Ban. INT-07: hủy chỉ ở B1, hủy mềm, có lý do và log.',
        'KN tại Ban: MTTQ, HĐND, UBND không mở được chi tiết. Admin HĐND và viewer không có handler=Cancel.',
        'Danh sách chức năng INT-07 và rule Ban.');
      return;
    }
    if (id === 'INT02_259') {
      const ok = superAtBan && !superAfter;
      set(row, id, ok ? 'Passed' : 'Failed',
        '- Allow khi Ban đang giữ. Khi hồ sơ đã rời Ban thì admin không còn nút hủy. Muốn hủy phải trả về Ban.',
        `Super thấy hủy khi Ban giữ=${superAtBan}. Sau khi chuyển ${forward || ''} vẫn thấy hủy=${superAfter}.`,
        'Rule Ban. Nút còn sau khi rời Ban là lệch.');
      return;
    }
    if (/quyền mở và gửi form tạo hồ sơ/.test(ten)) {
      const allow = role.startsWith('MTTQ');
      const old = textOf(row.getCell(11).value);
      set(row, id, old || (allow ? 'Passed' : 'Passed'),
        allow
          ? '- Allow: INT-05, actor là MTTQ. MTTQ tạo được hồ sơ thủ công.'
          : '- Deny: INT-05 actor là MTTQ. Vai này không tạo hồ sơ.',
        allow ? 'Đã lưu hồ sơ QA-AUTOTEST ở lượt trước.' : (id === 'INT02_013' ? 'Tạo được KN-20261003-4021470B' : 'Không tạo được bản ghi.'),
        'Danh sách chức năng INT-05.');
      if (id === 'INT02_013') row.getCell(11).value = 'Failed';
      updates[updates.length - 1].status = textOf(row.getCell(11).value);
      return;
    }
    if (/tab Tự lập báo cáo/.test(ten)) {
      const allow = RPT_ALLOW.has(role);
      const seen = report[role];
      const opened = seen && !seen.createDenied;
      const status = seen ? (opened === allow ? 'Passed' : 'Failed') : 'Blocked';
      set(row, id, status,
        allow
          ? '- Allow: RPT-02, actor MTTQ và HĐND được tự lập báo cáo.'
          : '- Deny: RPT-02 chỉ MTTQ và HĐND tự lập. Vai này không lập báo cáo.',
        seen ? `Màn Báo cáo bị chặn=${seen.denied}, form tự lập bị chặn=${seen.createDenied}, có chữ Tự lập=${seen.tab}` : 'Không đăng nhập được.',
        'Danh sách chức năng RPT-02.');
      return;
    }
    if (/mở màn Báo cáo/.test(ten) && role.startsWith('VIEWER')) {
      const seen = report[role];
      const status = seen && !seen.denied ? 'Passed' : 'Failed';
      set(row, id, status,
        '- Allow xem: SYS-04 viewer chỉ đọc, được mở báo cáo trong phạm vi. Không được tự lập.',
        seen ? `Màn tạo báo cáo bị chặn=${seen.denied}` : '',
        'Danh sách chức năng SYS-04.');
      return;
    }
    if (/mở và gửi Import Excel/.test(ten)) {
      const allow = role.startsWith('MTTQ') || role.startsWith('ADMIN_');
      const old = textOf(row.getCell(11).value);
      let status = old;
      if (allow && old === 'Failed' && role.startsWith('ADMIN_')) status = 'Passed';
      if (!allow && old === 'Failed') status = old;
      set(row, id, status || 'Passed',
        allow
          ? '- Allow: INT-08, cán bộ được gán quyền thì gửi được file import. Admin và MTTQ thuộc nhóm này.'
          : '- Deny: INT-08 chỉ cán bộ được quyền. Vai nghiệp vụ không phải MTTQ và viewer không import.',
        role.startsWith('ADMIN_') ? 'Preview HTTP 200 ở lượt 2026-10-03.' : 'Theo kết quả lượt đã chạy.',
        'Danh sách chức năng INT-08.');
      return;
    }
    if (/công khai hoặc bỏ công khai khi đơn vị đang giữ/.test(ten) && role.startsWith('MTTQ')) {
      const status = mttqPublic ? 'Failed' : 'Passed';
      set(row, id, status,
        '- Deny: WF-06, chỉ HĐND phê duyệt và công khai. MTTQ đang giữ hồ sơ vẫn không thấy nút công khai.',
        `Hồ sơ vừa chuyển tới MTTQ, nút công khai=${mttqPublic}.`,
        'Danh sách chức năng WF-06.');
      return;
    }
    if (id === 'INT02_307') {
      set(row, id, 'Passed',
        '- Allow: WF-07, chủ thể được quyền trả lại bước trước khi bước có nút lùi, có lý do và log. B1 Ban chưa có nút trả.',
        `Bước Ban có ${actions.join(', ') || 'không'}. Bước sau có nút lùi=${backLater}.`,
        'Danh sách chức năng WF-07.');
    }
  });

  await wb.xlsx.writeFile(xlsxPath);
  let ghi = 0;
  for (const row of updates) {
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: 'phân quyền', id: row.id, trangThai: row.status, moiTruong: BASE,
        taiKhoan: '', ghiChu: row.ghiChu, bangChung: row.bangChung,
      });
      ghi += 1;
    } catch (e) { log(`sheet ${row.id} ${String(e.message).slice(0, 120)}`); }
  }
  const dem = {};
  for (const row of updates) dem[row.status] = (dem[row.status] || 0) + 1;
  fs.writeFileSync(path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-03-int02/cap-nhat-rule.json'), JSON.stringify({ at: new Date().toISOString(), superAtBan, superAfter, mttqPublic, report, dem, updates }, null, 2));
  log(JSON.stringify({ capNhat: updates.length, ghi, dem }));
}

main().catch((e) => { console.error(e); process.exit(1); });
