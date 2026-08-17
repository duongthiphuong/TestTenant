'use strict';
// Dựng tài khoản fixture theo vai trò × đơn vị. Chạy TRƯỚC mọi script khác.
//
// Vì sao cần: bộ 18 tài khoản ban đầu được tạo tay nên không tái lập được, và chúng gắn với
// Xã Đình Phong trong khi hồ sơ test mặc định rơi vào Phường Thục Phán → mọi tài khoản đều
// nằm ngoài phạm vi, không kiểm được chuỗi luân chuyển.
//
// Hai lưu ý về API (đã trả giá):
//   1. `MustChangePassword` là trường BẮT BUỘC nhưng nằm trong extraProperties.
//   2. POST bỏ qua `organizationUnitIds` mà vẫn trả 200 → phải PUT lần hai mới gán được đơn vị.
//
//   MTTQ_ADMIN_PASS=... node fixture-accounts.js --ward="Phường Thục Phán" --dry
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_CREATE=1 node fixture-accounts.js --ward="Phường Thục Phán"

const { Client } = require('../../lib/client');
const { val, co, dung, bienBatBuoc } = require('../../lib/cli');

const DRY = co('dry');
const WARD = val('ward');
// KHÔNG đặt giá trị mặc định cho mật khẩu ở đây — bản trước hardcode sẵn mật khẩu chung của các
// tài khoản QA-AT-*, đã gỡ 2026-08-11. Mật khẩu đó là của bộ fixture do chính đội QA tạo nên
// không phải sự cố bảo mật, nhưng script được commit thì giá trị mặc định trong code sẽ theo
// mọi bản clone và tồn tại mãi trong lịch sử git — cứ đi qua biến môi trường là sạch.
const PW = bienBatBuoc('MTTQ_QA_PASS', 'Xem ../tai-khoan/mat-khau.example.md.');
const PASS = bienBatBuoc('MTTQ_ADMIN_PASS', 'Xem ../tai-khoan/mat-khau.example.md.');

if (!WARD) dung('Cần --ward="<tên xã/phường>", vd --ward="Phường Thục Phán".');
if (!DRY && process.env.MTTQ_ALLOW_CREATE !== '1') {
  console.error('Script tạo tài khoản thật. Dùng --dry để xem trước, hoặc đặt MTTQ_ALLOW_CREATE=1.');
  process.exit(1);
}

const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/đ/gi, 'd').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();

(async () => {
  const c = new Client();
  if (!(await c.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS)).ok) {
    console.error('Đăng nhập admin thất bại.'); process.exit(1);
  }

  const ous = (await c.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data.items;
  const tim = (kw) => ous.find((o) => o.displayName.includes(kw) && o.displayName.includes(WARD));

  const ke = slug(WARD);
  const plan = [
    [`QA-AT-mttq-${ke}`, 'MTTQ_XA_PHUONG', tim('Ủy ban MTTQ')],
    [`QA-AT-hdnd-${ke}`, 'HDND_XA_PHUONG', tim('HĐND')],
    [`QA-AT-ubnd-${ke}`, 'UBND_XA_PHUONG', tim('UBND')],
  ];

  const thieu = plan.filter(([, , ou]) => !ou);
  if (thieu.length) {
    console.error(`Không tìm được đơn vị cho: ${thieu.map(([u]) => u).join(', ')}`);
    console.error(`Các đơn vị chứa "${WARD}":`);
    ous.filter((o) => o.displayName.includes(WARD)).forEach((o) => console.error(`  · ${o.displayName}`));
    process.exit(1);
  }

  console.log(`Địa bàn: ${WARD}\n`);
  for (const [user, role, ou] of plan) {
    if (DRY) { console.log(`  (dry) ${user.padEnd(30)} ${role.padEnd(16)} ${ou.displayName}`); continue; }

    const co = (await c.json('GET', `/api/identity/users?Filter=${encodeURIComponent(user)}`)).data;
    let id = co?.items?.find((u) => u.userName === user)?.id;

    if (!id) {
      const r = await c.json('POST', '/api/identity/users', {
        userName: user, name: 'QA', surname: 'Autotest', email: `${user}@example.com`,
        password: PW, isActive: true, lockoutEnabled: false,
        extraProperties: { MustChangePassword: false }, roleNames: [role],
      });
      // Status < 300 chưa đủ — API từ chối bằng 200 + HTML, phải kiểm có `id` mới chắc
      if (!r.data?.id) { console.log(`  ✗ ${user} — tạo thất bại (status ${r.status})`); continue; }
      id = r.data.id;
    }

    const cur = (await c.json('GET', `/api/identity/users/${id}`)).data;
    await c.json('PUT', `/api/identity/users/${id}`, {
      ...cur, password: undefined, roleNames: [role], organizationUnitIds: [ou.id],
      extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
    });
    const gan = (await c.json('GET', `/api/identity/users/${id}/organization-units`)).data;
    const ok = Array.isArray(gan) && gan.some((o) => o.id === ou.id);
    console.log(`  ${ok ? '✓' : '⚠'} ${user.padEnd(30)} ${role.padEnd(16)} ${ok ? ou.displayName : 'GÁN ĐƠN VỊ THẤT BẠI'}`);
  }

  console.log('\nMật khẩu: giá trị của MTTQ_QA_PASS đang đặt trong môi trường.');
  console.log('Nhớ thêm các tài khoản này vào ../tai-khoan/tai-khoan.json để run-cases.js quét luôn.');
})();
