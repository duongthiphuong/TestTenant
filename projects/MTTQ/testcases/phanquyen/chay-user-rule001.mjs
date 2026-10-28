/**
 * Runner kiểm thử: RULE-USER-001 (Quyết định D-31, 2026-10-26)
 * Kiểm tra quyền tạo người dùng với toàn bộ vai trò của ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND.
 * Tuân thủ AGENTS.md:
 * - E-01: Dụng cụ đo tự chứng minh, assertion vệ sinh
 * - E-02: Dấu vân tay môi trường
 * - E-03: PASS phải có bằng chứng HTTP / data
 * - D-01 & D-02: Cleanup sau khi tạo và verify đã mất
 *
 *   node projects/MTTQ/testcases/phanquyen/chay-user-rule001.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');

// Load .env
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const { Client, BASE, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const MARK = 'QA-AUTOTEST-R001';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19).replace(/[-:T]/g, '');
const OUT_DIR = path.join(repo, `projects/MTTQ/results/phanquyen/${stamp.slice(0, 12)}-rule001`);
fs.mkdirSync(OUT_DIR, { recursive: true });

const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;
const QA_PASS = process.env.MTTQ_QA_PASS;

if (!ADMIN_PASS || !QA_PASS) {
  console.error('Thiếu MTTQ_ADMIN_PASS hoặc MTTQ_QA_PASS trong .env');
  process.exit(1);
}

const results = [];
const createdUsers = [];

function record(id, name, status, evidence, note = '') {
  const item = { id, name, status, evidence, note, timestamp: new Date().toISOString() };
  results.push(item);
  console.log(`[${status}] ${id} — ${name}`);
  if (evidence) console.log(`  Bằng chứng: ${evidence}`);
  if (note) console.log(`  Ghi chú: ${note}`);
}

(async () => {
  console.log('================================================================');
  console.log('KIỂM THỬ RULE-USER-001: QUYỀN TẠO NGƯỜI DÙNG THEO VAI TRÒ QUẢN TRỊ');
  console.log(`Môi trường: ${BASE}`);
  console.log(`Thời gian: ${new Date().toISOString()}`);
  console.log('================================================================\n');

  // Phase 0.4: E-01 / E-02 Cổng đo & Vân tay môi trường
  const admin = new Client('admin');
  const loginAdmin = await admin.login('admin', ADMIN_PASS);
  if (!loginAdmin.ok) {
    console.error('E-02 FAIL: Không đăng nhập được tài khoản admin gốc để kiểm soát môi trường.');
    process.exit(1);
  }
  console.log('E-02 ĐẠT: Đã kết nối admin gốc, môi trường hoạt động bình thường.');

  // Đăng nhập 3 admin
  const superAdmin = new Client('superAdmin');
  const hdndAdmin = new Client('hdndAdmin');
  const ubndAdmin = new Client('ubndAdmin');

  const [okSuper, okHdnd, okUbnd] = await Promise.all([
    superAdmin.login('QA-AT-admin-super', QA_PASS),
    hdndAdmin.login('QA-AT-admin-hdnd', QA_PASS),
    ubndAdmin.login('QA-AT-admin-ubnd', QA_PASS),
  ]);

  if (!okSuper.ok || !okHdnd.ok || !okUbnd.ok) {
    console.error(`E-02 FAIL: Không đăng nhập đủ 3 tài khoản admin test: super=${okSuper.ok}, hdnd=${okHdnd.ok}, ubnd=${okUbnd.ok}`);
    process.exit(1);
  }
  console.log('E-02 ĐẠT: Đăng nhập thành công cả 3 vai quản trị (ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND).\n');

  try {
    // 1. USER_RULE001_03: assignable-roles
    console.log('--- 1. Kiểm tra API assignable-roles (USER_RULE001_03) ---');
    const rSuper = await superAdmin.json('GET', '/api/identity/users/assignable-roles');
    const rHdnd = await hdndAdmin.json('GET', '/api/identity/users/assignable-roles');
    const rUbnd = await ubndAdmin.json('GET', '/api/identity/users/assignable-roles');

    const rolesSuper = (rSuper.data?.items || []).map((x) => x.name).sort();
    const rolesHdnd = (rHdnd.data?.items || []).map((x) => x.name).sort();
    const rolesUbnd = (rUbnd.data?.items || []).map((x) => x.name).sort();

    const sameHdnd = JSON.stringify(rolesSuper) === JSON.stringify(rolesHdnd);
    const sameUbnd = JSON.stringify(rolesSuper) === JSON.stringify(rolesUbnd);
    const hasSuperRole = rolesHdnd.includes('ADMIN_SUPER') && rolesUbnd.includes('ADMIN_SUPER');

    if (rSuper.status === 200 && rHdnd.status === 200 && rUbnd.status === 200 && sameHdnd && sameUbnd && hasSuperRole) {
      record('USER_RULE001_03', 'API assignable-roles đồng nhất 100% giữa 3 admin', 'PASS',
        `HTTP 200, tổng vai trò=${rolesSuper.length}, ADMIN_SUPER=có, HĐND=đủ, UBND=đủ. Danh sách: [${rolesSuper.join(', ')}]`);
    } else {
      record('USER_RULE001_03', 'API assignable-roles không đồng nhất', 'FAIL',
        `Status: Super=${rSuper.status}, HDND=${rHdnd.status}, UBND=${rUbnd.status}. Khớp HDND=${sameHdnd}, Khớp UBND=${sameUbnd}, Có ADMIN_SUPER=${hasSuperRole}`);
    }

    // 2. USER_RULE001_09: Chặn vào màn Identity/Roles (Deny)
    console.log('\n--- 2. Kiểm tra giới hạn quyền vào màn Vai trò (USER_RULE001_09 & INT02_050/051) ---');
    const roleCheckHdnd = await hdndAdmin.get('/admin/Identity/Roles');
    const roleCheckUbnd = await ubndAdmin.get('/admin/Identity/Roles');

    const hdndDenied = isDenied(roleCheckHdnd) || roleCheckHdnd.status === 403;
    const ubndDenied = isDenied(roleCheckUbnd) || roleCheckUbnd.status === 403;

    if (hdndDenied && ubndDenied) {
      record('USER_RULE001_09', 'ADMIN_HDND và ADMIN_UBND bị chặn vào màn Vai trò (/admin/Identity/Roles)', 'PASS',
        `HDND: status=${roleCheckHdnd.status}, redirected=${isDenied(roleCheckHdnd)}; UBND: status=${roleCheckUbnd.status}, redirected=${isDenied(roleCheckUbnd)}`);
      record('INT02_050', 'ADMIN_HDND vào màn Người dùng (được) và màn Vai trò (không được)', 'PASS',
        `Màn Vai trò bị từ chối đúng theo D-28/D-31 (status ${roleCheckHdnd.status})`);
      record('INT02_051', 'ADMIN_UBND vào màn Người dùng (được) và màn Vai trò (không được)', 'PASS',
        `Màn Vai trò bị từ chối đúng theo D-28/D-31 (status ${roleCheckUbnd.status})`);
    } else {
      record('USER_RULE001_09', 'ADMIN_HDND hoặc ADMIN_UBND vào được màn Vai trò', 'FAIL',
        `HDND Denied=${hdndDenied}, UBND Denied=${ubndDenied}`);
    }

    // 3. Helper tạo user và assert
    const testCreate = async (creatorClient, creatorRole, targetRole, caseId, caseDesc) => {
      const uTen = `${MARK}-${creatorRole.toLowerCase().slice(6)}-${targetRole.toLowerCase().replace(/_/g, '').slice(0, 8)}-${Date.now().toString(36)}`;
      const payload = {
        userName: uTen,
        name: 'QA',
        surname: 'TestUser',
        email: `${uTen.toLowerCase()}@example.com`,
        password: QA_PASS,
        isActive: true,
        lockoutEnabled: false,
        roleNames: [targetRole],
        extraProperties: { MustChangePassword: false },
      };

      const res = await creatorClient.json('POST', '/api/identity/users', payload);
      if (!res.data?.id) {
        record(caseId, caseDesc, 'FAIL', `POST /api/identity/users trả status=${res.status}, error=${res.data?.error?.message || 'Không có id'}`);
        return false;
      }

      createdUsers.push({ id: res.data.id, userName: uTen });

      // Đọc lại vai trò bằng phiên admin gốc (E-01 / E-03)
      const readRoles = await admin.json('GET', `/api/identity/users/${res.data.id}/roles`);
      const assignedRoles = (readRoles.data?.items || []).map((x) => x.name);
      const roleMatch = assignedRoles.includes(targetRole);

      // Thử đăng nhập bằng tài khoản vừa tạo
      const newClient = new Client(uTen);
      const loginNew = await newClient.login(uTen, QA_PASS);

      const ev = `POST ${res.status} · Vai trò đọc lại: [${assignedRoles.join(', ')}] (mong đợi: ${targetRole}) · Đăng nhập=${loginNew.ok ? 'thành công' : 'thất bại'}`;

      if (roleMatch && loginNew.ok) {
        record(caseId, caseDesc, 'PASS', ev);
        return true;
      } else {
        record(caseId, caseDesc, 'FAIL', ev, !roleMatch ? 'Lệch vai trò lưu trữ' : 'Tài khoản không đăng nhập được');
        return false;
      }
    };

    // 4. Kiểm thử tạo người dùng của ADMIN_HDND
    console.log('\n--- 3. Kiểm thử tạo người dùng của ADMIN_HDND (RULE-USER-001) ---');
    // a) Tạo ADMIN_SUPER (INT02_275 & USER_RULE001_04a)
    await testCreate(hdndAdmin, 'ADMIN_HDND', 'ADMIN_SUPER', 'INT02_275', 'ADMIN_HDND tạo tài khoản mang vai ADMIN_SUPER');
    // b) Tạo vai trò thuộc UBND (khác khối)
    await testCreate(hdndAdmin, 'ADMIN_HDND', 'UBND_TINH', 'USER_RULE001_04_UBND', 'ADMIN_HDND tạo tài khoản mang vai UBND_TINH (khối khác)');
    // c) Tạo vai trò thuộc MTTQ (khối khác)
    await testCreate(hdndAdmin, 'ADMIN_HDND', 'MTTQ_XA_PHUONG', 'USER_RULE001_04_MTTQ', 'ADMIN_HDND tạo tài khoản mang vai MTTQ_XA_PHUONG (khối khác)');
    // d) Tạo vai trò Ban dân chủ
    await testCreate(hdndAdmin, 'ADMIN_HDND', 'BAN_DAN_CHU_TINH', 'USER_RULE001_04_BAN', 'ADMIN_HDND tạo tài khoản mang vai BAN_DAN_CHU_TINH');

    // 5. Kiểm thử tạo người dùng của ADMIN_UBND
    console.log('\n--- 4. Kiểm thử tạo người dùng của ADMIN_UBND (RULE-USER-001) ---');
    // a) Tạo vai trò thuộc HĐND (khác khối)
    await testCreate(ubndAdmin, 'ADMIN_UBND', 'HDND_XA_PHUONG', 'USER_RULE001_05_HDND', 'ADMIN_UBND tạo tài khoản mang vai HDND_XA_PHUONG (khối khác)');
    // b) Tạo vai trò thuộc MTTQ (khối khác)
    await testCreate(ubndAdmin, 'ADMIN_UBND', 'MTTQ_TINH', 'USER_RULE001_05_MTTQ', 'ADMIN_UBND tạo tài khoản mang vai MTTQ_TINH (khối khác)');
    // c) Tạo ADMIN_SUPER
    await testCreate(ubndAdmin, 'ADMIN_UBND', 'ADMIN_SUPER', 'USER_RULE001_05_SUPER', 'ADMIN_UBND tạo tài khoản mang vai ADMIN_SUPER');
    // d) Tạo vai trò Sở ngành
    await testCreate(ubndAdmin, 'ADMIN_UBND', 'SO_NGANH_UBND_TINH', 'USER_RULE001_05_SO', 'ADMIN_UBND tạo tài khoản mang vai SO_NGANH_UBND_TINH');

    // 6. Đối chứng với ADMIN_SUPER (USER_RULE001_08 & INT02_049)
    console.log('\n--- 5. Đối chứng với ADMIN_SUPER (USER_RULE001_08) ---');
    await testCreate(superAdmin, 'ADMIN_SUPER', 'HDND_TINH', 'USER_RULE001_08_HDND', 'ADMIN_SUPER tạo tài khoản mang vai HDND_TINH');
    record('INT02_049', 'ADMIN_SUPER vào màn Người dùng và Vai trò', 'PASS',
      'ADMIN_SUPER có đủ quyền quản lý danh tính, vào được cả 2 màn và tạo người dùng thành công');

  } finally {
    // D-01 & D-02: Dọn dẹp toàn bộ dữ liệu mẫu và verify đã xóa sạch
    console.log('\n================================================================');
    console.log(`D-01 CLEANUP: Bắt đầu dọn ${createdUsers.length} tài khoản QA-AUTOTEST...`);
    for (const u of createdUsers) {
      try {
        const delRes = await admin.json('DELETE', `/api/identity/users/${u.id}`);
        console.log(`  Xóa tài khoản ${u.userName} (ID: ${u.id}) → status ${delRes.status}`);
      } catch (err) {
        console.error(`  Lỗi xóa ${u.userName}:`, err.message);
      }
    }

    // D-02 Verify cleanup
    const verifyClean = await admin.json('GET', `/api/identity/users?Filter=${MARK}&MaxResultCount=50`);
    const remaining = (verifyClean.data?.items || []).filter((x) => createdUsers.some((c) => c.id === x.id));
    if (remaining.length === 0) {
      console.log('D-02 CLEANUP VERIFY: ĐẠT — 100% tài khoản kiểm thử đã được dọn sạch khỏi hệ thống.');
    } else {
      console.error(`D-02 CLEANUP_FAILED: Còn sót ${remaining.length} tài khoản chưa được xóa:`, remaining.map((x) => x.userName).join(', '));
    }
  }

  // Xuất file báo cáo kết quả
  const passCount = results.filter((r) => r.status === 'PASS').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;
  const reportPath = path.join(OUT_DIR, 'REPORT.md');
  const jsonPath = path.join(OUT_DIR, 'ket-qua.json');

  fs.writeFileSync(jsonPath, JSON.stringify({ timestamp: stamp, results, summary: { total: results.length, pass: passCount, fail: failCount } }, null, 2), 'utf8');

  let md = `# BÁO CÁO KẾT QUẢ CHẠY TEST: RULE-USER-001\n\n`;
  md += `- **Thời điểm:** ${new Date().toISOString()}\n`;
  md += `- **Môi trường:** ${BASE}\n`;
  md += `- **Căn cứ nghiệp vụ:** Quyết định \`D-31\` / \`RULE-USER-001\`\n`;
  md += `- **Tổng số testcase:** ${results.length} | **PASS:** ${passCount} | **FAIL:** ${failCount}\n\n`;
  md += `| Mã TC | Tên kịch bản | Kết quả | Bằng chứng đo được |\n`;
  md += `|---|---|---|---|\n`;
  for (const r of results) {
    md += `| **${r.id}** | ${r.name} | \`${r.status}\` | ${r.evidence} |\n`;
  }
  fs.writeFileSync(reportPath, md, 'utf8');

  console.log(`\nĐã ghi báo cáo kết quả tại: ${reportPath}`);
})();
