/**
 * Chạy INT-02 ở mức đọc được trên UAT, ghi kết quả lên sheet «phân quyền».
 * Không bấm hủy, xóa, khóa user, xuất bản quy trình, tạo hồ sơ.
 * Case TBD hoặc thiếu bước ghi thì Blocked, không chấm Passed.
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
  const file = path.join(repo, '.env');
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
loadEnv();

const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const { Client, BASE, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { danhSach } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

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

const PAGES = {
  home: '/admin/Home',
  petitions: '/admin/Petitions',
  create: '/admin/Petitions/CreateManual',
  reports: '/admin/Reports',
  users: '/admin/Identity/Users',
  roles: '/admin/Identity/Roles',
  workflow: '/admin/WorkflowConfig',
  catalog: '/admin/Catalog/PetitionCategories',
  import: '/admin/Petitions/Import',
};

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}

function verdictOf(expected) {
  if (expected.includes('- TBD:')) return 'TBD';
  if (expected.includes('- Allow:')) return 'Allow';
  if (expected.includes('- Deny:')) return 'Deny';
  return 'TBD';
}

function roleOf(data) {
  const m = String(data).match(/Role:\s*(\S+)/);
  return m ? m[1] : '';
}

async function openPage(client, url) {
  const res = await client.get(url);
  const html = (await res.text()) || '';
  return {
    denied: isDenied(res),
    status: res.status,
    url: (res.finalUrl || '').replace(BASE, ''),
    html,
  };
}

async function readPetition(client, id) {
  const api = await client.json('GET', `/api/app/petition/${id}`);
  const seen = Boolean(api.data && (api.data.id === id || api.data.petitionId));
  return { status: api.status, seen, final: (api.finalUrl || '').replace(BASE, '') };
}

function result(status, bangChung, ghiChu) {
  return { status, bangChung: String(bangChung || '').slice(0, 500), ghiChu: String(ghiChu || '').slice(0, 500) };
}

function gate(page, allow) {
  if (allow) {
    return page.denied
      ? result('Failed', `${page.url} bị chặn, HTTP ${page.status}`, 'Kỳ vọng vào được màn.')
      : result('Passed', `${page.url} mở được, HTTP ${page.status}`, '');
  }
  return page.denied
    ? result('Passed', `${page.url} bị chặn, HTTP ${page.status}, đích ${page.url}`, 'Không vào được màn.')
    : result('Failed', `${page.url} mở được, HTTP ${page.status}`, 'Kỳ vọng bị chặn.');
}

async function main() {
  const pass = process.env.MTTQ_QA_PASS;
  if (!pass) throw new Error('Thiếu MTTQ_QA_PASS');
  console.log('Môi trường', BASE);

  const probes = {};
  for (const [role, user] of Object.entries(ROLE_USER)) {
    const client = new Client(user);
    const login = await client.login(user, pass);
    if (!login.ok) {
      probes[role] = { user, login: false, reason: login.reason };
      console.log('login fail', role, login.reason);
      continue;
    }
    const pages = {};
    for (const [key, url] of Object.entries(PAGES)) {
      pages[key] = await openPage(client, url);
    }
    const processing = await danhSach(client, 'Processing', 15);
    const following = await danhSach(client, 'Following', 15);
    probes[role] = { user, login: true, client, pages, processing, following };
    console.log(
      'login ok',
      role,
      'processing',
      processing ? processing.tong : 'chan',
      'create',
      pages.create.denied ? 'chan' : 'mo',
      'users',
      pages.users.denied ? 'chan' : 'mo',
    );
  }

  const logged = Object.values(probes).filter((p) => p.login).length;
  if (logged === 0) {
    console.error('Không đăng nhập được alias nào. Dừng, không ghi sheet.');
    process.exit(1);
  }

  const anon = new Client('anon');
  const anonApi = await anon.json(
    'GET',
    '/api/app/petition?accessMode=Processing&skipCount=0&maxResultCount=1',
  );

  const xa = probes.MTTQ_XA_PHUONG;
  const tinh = probes.MTTQ_TINH;
  const xaId = xa?.processing?.ids?.[0] || null;
  const tinhId = tinh?.processing?.ids?.[0] || null;

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('phân quyền');
  const cases = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    if (!id.startsWith('INT02_')) return;
    cases.push({
      row: i,
      id,
      ten: textOf(row.getCell(3).value),
      data: textOf(row.getCell(6).value),
      expected: textOf(row.getCell(8).value),
    });
  });

  const out = [];
  for (const tc of cases) {
    const role = roleOf(tc.data);
    const verdict = verdictOf(tc.expected);
    const probe = probes[role];
    let kq;

    if (verdict === 'TBD') {
      kq = result('Blocked', '', 'TBD: tài liệu chưa chốt Allow/Deny. Không chấm.');
    } else if (tc.ten.includes('Chưa đăng nhập')) {
      const denied = anonApi.status === 401 || anonApi.status === 403 || !anonApi.data || anonApi.data.totalCount === undefined;
      kq = denied
        ? result('Passed', `Request không cookie: HTTP ${anonApi.status}, không có totalCount`, '')
        : result('Failed', `Request không cookie vẫn đọc được totalCount=${anonApi.data && anonApi.data.totalCount}`, '');
    } else if (!probe) {
      kq = result('Blocked', '', `Không có alias đăng nhập cho «${role || tc.ten}».`);
    } else if (!probe.login) {
      kq = result('Blocked', '', `Không đăng nhập được ${probe.user}. ${probe.reason || ''}`);
    } else if (tc.ten.includes('mở được danh sách hồ sơ')) {
      kq = probe.processing
        ? result('Passed', `${probe.user} mở /admin/Petitions, API totalCount=${probe.processing.tong}`, '')
        : result('Failed', `${probe.user} không đọc được API danh sách`, '');
    } else if (tc.ten.includes('form tạo hồ sơ') || tc.ten.includes('Import Excel')) {
      const page = tc.ten.includes('Import') ? probe.pages.import : probe.pages.create;
      if (verdict === 'Allow') {
        kq = page.denied
          ? result('Failed', `${page.url} bị chặn`, 'MTTQ phải vào được màn.')
          : result('Blocked', `${page.url} mở được, HTTP ${page.status}`, 'Chưa bấm lưu hoặc gửi file, để không tạo hồ sơ mới trên UAT.');
      } else {
        kq = gate(page, false);
      }
    } else if (tc.ten.includes('mở màn Báo cáo')) {
      kq = gate(probe.pages.reports, true);
    } else if (tc.ten.includes('Tự lập báo cáo')) {
      const page = probe.pages.reports;
      const co = page.html.includes('Tự lập báo cáo');
      if (page.denied) kq = verdict === 'Deny' ? gate(page, false) : result('Failed', page.url + ' bị chặn', '');
      else if (verdict === 'Deny') {
        kq = co
          ? result('Failed', 'HTML /admin/Reports có chữ «Tự lập báo cáo»', '')
          : result('Blocked', 'Trang Báo cáo mở, HTML không có chữ tab', 'Tab có thể do JS vẽ. Chưa đủ để chấm Deny.');
      } else {
        kq = co
          ? result('Passed', 'HTML có «Tự lập báo cáo»', '')
          : result('Blocked', 'Trang Báo cáo mở, HTML không có chữ tab', 'Tab có thể do JS vẽ.');
      }
    } else if (tc.ten.includes('Người dùng và Vai trò')) {
      const uu = probe.pages.users;
      const rr = probe.pages.roles;
      if (verdict === 'Allow') {
        kq = !uu.denied && !rr.denied
          ? result('Passed', `Users ${uu.status} mở, Roles ${rr.status} mở`, '')
          : result('Failed', `Users denied=${uu.denied}, Roles denied=${rr.denied}`, '');
      } else {
        kq = uu.denied && rr.denied
          ? result('Passed', `Users → ${uu.url}, Roles → ${rr.url}`, '')
          : result('Failed', `Users denied=${uu.denied} (${uu.url}), Roles denied=${rr.denied} (${rr.url})`, '');
      }
    } else if (tc.ten.includes('lưu nháp hoặc xuất bản')) {
      const page = probe.pages.workflow;
      if (verdict === 'Deny' && page.denied) kq = gate(page, false);
      else if (verdict === 'Allow' && !page.denied && /Lưu nháp|Xuất bản/.test(page.html)) {
        kq = result('Blocked', 'Trang quy trình mở và HTML có nút lưu hoặc xuất bản', 'Không bấm xuất bản trên UAT.');
      } else if (verdict === 'Deny' && !page.denied) {
        kq = result('Blocked', `Trang quy trình mở được: ${page.url}`, 'Luật chỉ cấm lưu. Chưa gửi request lưu.');
      } else kq = result('Failed', `${page.url} denied=${page.denied}`, '');
    } else if (tc.ten.includes('danh mục lĩnh vực')) {
      kq = gate(probe.pages.catalog, verdict === 'Allow');
    } else if (tc.ten.includes('tin tức')) {
      const page = probe.pages.home;
      const co = /Tin tức|\/admin\/.*[Nn]ews|Cms/i.test(page.html);
      if (verdict === 'Allow') {
        kq = co
          ? result('Passed', 'Trang chủ có liên kết tin tức hoặc CMS', '')
          : result('Blocked', 'HTML trang chủ không thấy mục tin tức', 'Menu có thể do JS vẽ.');
      } else kq = result('Blocked', '', 'Ngoài nhánh đã chấm.');
    } else if (tc.ten.includes('thấy hồ sơ đơn vị mình')) {
      const ds = probe.processing;
      kq = ds && ds.tong > 0
        ? result('Passed', `Đang xử lý totalCount=${ds.tong}`, 'Đã đọc API, không chỉ HTML.')
        : result('Blocked', ds ? `totalCount=${ds.tong}` : 'API danh sách bị chặn', 'Tập rỗng hoặc không đọc được thì không chấm đạt.');
    } else if (tc.ten.includes('đơn vị khác') || tc.ten.includes('xã trực thuộc') || tc.ten.includes('cấp tỉnh') || tc.ten.includes('đổi id')) {
      const foreign = tc.ten.includes('cấp tỉnh') || tc.ten.includes('hồ sơ tỉnh') ? tinhId : xaId;
      const samePerson = (role === 'MTTQ_XA_PHUONG' && foreign === xaId) || (role === 'MTTQ_TINH' && foreign === tinhId && tc.ten.includes('cấp tỉnh'));
      if (!foreign || samePerson) {
        kq = result('Blocked', '', 'Không có mã hồ sơ đối chứng khác đơn vị trong mẫu vừa đọc.');
      } else {
        const seen = await readPetition(probe.client, foreign);
        if (verdict === 'Allow') {
          kq = seen.seen
            ? result('Passed', `GET /api/app/petition/${foreign} trả hồ sơ, HTTP ${seen.status}`, '')
            : result('Failed', `Không đọc được hồ sơ ${foreign}, HTTP ${seen.status}`, '');
        } else if (!seen.seen) {
          kq = result('Passed', `GET /api/app/petition/${foreign} không trả hồ sơ, HTTP ${seen.status}, đích ${seen.final}`, '');
        } else {
          kq = result('Blocked', `API trả hồ sơ ${foreign}`, 'Chưa chứng minh hồ sơ này chưa từng được gửi tới đơn vị đang kiểm, nên không chấm lộ dữ liệu.');
        }
      }
    } else {
      kq = result('Blocked', '', 'Lượt này không gửi request ghi, không khóa user, không xuất bản quy trình, không tạo hồ sơ.');
    }

    out.push({ ...tc, role, user: probe?.user || '', ...kq });
    ws.getRow(tc.row).getCell(11).value = kq.status === 'Passed' ? 'Passed' : kq.status === 'Failed' ? 'Failed' : 'Blocked';
  }

  await wb.xlsx.writeFile(xlsxPath);
  const dem = { Passed: 0, Failed: 0, Blocked: 0 };
  for (const row of out) dem[row.status] += 1;
  const reportDir = path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-03-int02');
  fs.mkdirSync(reportDir, { recursive: true });
  fs.writeFileSync(path.join(reportDir, 'results.json'), JSON.stringify({ base: BASE, at: new Date().toISOString(), dem, out: out.map(({ expected, data, ...rest }) => rest) }, null, 2));
  console.log('Đã chấm', JSON.stringify(dem));

  let ghi = 0;
  let loi = 0;
  for (const row of out) {
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: 'phân quyền',
        id: row.id,
        trangThai: row.status,
        moiTruong: BASE,
        taiKhoan: row.user,
        ghiChu: row.ghiChu,
        bangChung: row.status === 'Passed' ? row.bangChung : row.bangChung,
      });
      ghi += 1;
    } catch (e) {
      loi += 1;
      console.log('sheet', row.id, e.message.slice(0, 180));
    }
  }
  console.log(JSON.stringify({ dem, ghi, loi }));
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
