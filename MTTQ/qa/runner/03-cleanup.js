'use strict';
// Dọn dữ liệu QA-AUTOTEST / QA-AT-* sau đợt kiểm thử (CLN-01/CLN-02).
//
// Chạy RIÊNG, SAU KHI các script khác đã xong. Mặc định chỉ IN RA những gì sẽ xoá
// (dry-run) — phải thêm --confirm mới xoá thật.
//
//   node 03-cleanup.js                      # liệt kê, không xoá gì
//   MTTQ_ADMIN_PASS=... node 03-cleanup.js --confirm --what=petitions
//   MTTQ_ADMIN_PASS=... node 03-cleanup.js --confirm --what=accounts
//   MTTQ_ADMIN_PASS=... node 03-cleanup.js --confirm --what=all

const fs = require('fs');
const path = require('path');
const { Client, isDenied } = require('./lib/client');

const args = process.argv.slice(2);
const CONFIRM = args.includes('--confirm');
const WHAT = (args.find((a) => a.startsWith('--what=')) || '--what=all').split('=')[1];

const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
if (!PASS) {
  console.error('Thiếu MTTQ_ADMIN_PASS.');
  process.exit(1);
}

const OUT_DIR = path.join(__dirname, 'results');
const CREATED = path.join(OUT_DIR, 'created-petitions.json');

(async () => {
  const c = new Client('admin');
  const login = await c.login(USER, PASS);
  if (!login.ok) {
    console.error('Đăng nhập thất bại:', login.reason);
    process.exit(1);
  }
  if (!CONFIRM) console.log('— CHẾ ĐỘ LIỆT KÊ (chưa xoá gì). Thêm --confirm để xoá thật. —\n');

  // ---- Hồ sơ ----
  if (WHAT === 'all' || WHAT === 'petitions') {
    const list = fs.existsSync(CREATED) ? JSON.parse(fs.readFileSync(CREATED, 'utf8')) : [];
    console.log(`Hồ sơ QA-AUTOTEST đã ghi nhận: ${list.length}`);
    const remain = [];
    for (const p of list) {
      if (!p.id) { console.log(`  ? ${p.code || '(không mã)'} — thiếu id, phải xoá tay`); remain.push(p); continue; }
      if (!CONFIRM) { console.log(`  · ${p.code || p.id}`); remain.push(p); continue; }
      // Xoá mềm qua route thật của module (nút "Xóa hồ sơ" ở màn danh sách)
      const res = await c.postForm(`/admin/Petitions/Delete/${p.id}`, {});
      const ok = res.status < 400 && !isDenied(res);
      console.log(`  ${ok ? '✓' : '✗'} ${p.code || p.id}${ok ? '' : ` — status ${res.status}, xoá tay tại /admin/Petitions`}`);
      if (!ok) remain.push(p);
    }
    if (CONFIRM) {
      fs.writeFileSync(CREATED, JSON.stringify(remain, null, 2));
      console.log(`  → còn lại ${remain.length} hồ sơ chưa dọn được.`);
    }
  }

  // ---- Tài khoản ----
  if (WHAT === 'all' || WHAT === 'accounts') {
    const r = await c.json('GET', '/api/identity/users?Filter=QA-AT&MaxResultCount=100');
    const users = r.data?.items || [];
    console.log(`\nTài khoản QA-AT-*: ${users.length}`);
    for (const u of users) {
      if (!CONFIRM) { console.log(`  · ${u.userName}`); continue; }
      const d = await c.json('DELETE', `/api/identity/users/${u.id}`);
      console.log(`  ${d.status === 204 || d.status === 200 ? '✓' : '✗'} ${u.userName} (status ${d.status})`);
    }
  }

  console.log(
    CONFIRM
      ? '\nDọn xong. Kiểm lại bằng mắt tại /admin/Petitions và /admin/Identity/Users.'
      : '\nChưa xoá gì. Thêm --confirm khi chắc chắn.',
  );
})();
