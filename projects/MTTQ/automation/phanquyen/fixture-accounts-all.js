'use strict';
// Dựng lại TOÀN BỘ bộ tài khoản fixture theo ../tai-khoan/tai-khoan.json.
//
// Khác với fixture-accounts.js: file kia chỉ dựng 3 tài khoản (MTTQ/HĐND/UBND) cho MỘT xã-phường
// truyền qua --ward. File này đọc thẳng danh sách 19 tài khoản đã chốt trong tai-khoan.json —
// dùng khi dev xoá sạch dữ liệu và cần dựng lại cả bộ.
//
// Ba cái bẫy của API identity (đã trả giá ở fixture-accounts.js, giữ nguyên cách xử lý):
//   1. `MustChangePassword` là trường BẮT BUỘC nhưng nằm trong extraProperties.
//   2. POST bỏ qua `organizationUnitIds` mà vẫn trả 200 → phải PUT lần hai mới gán được đơn vị.
//   3. API từ chối bằng 200 + thân HTML → phải kiểm có `id` trong phản hồi mới coi là thành công.
//
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... node --use-system-ca fixture-accounts-all.js --dry
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... MTTQ_ALLOW_CREATE=1 node --use-system-ca fixture-accounts-all.js
//   --chi=QA-AT-a,QA-AT-b   chỉ dựng các tài khoản này (bỏ qua tài khoản có đơn vị đã mất trên hệ thống)
//   --dat-mk                đặt lại mật khẩu về MTTQ_QA_PASS rồi thử đăng nhập

const fs = require('fs');
const path = require('path');
const { Client } = require('../lib/client');
const { co, dung, bienBatBuoc, congChanGhi } = require('../lib/cli');

const DS = path.join(__dirname, '..', 'tai-khoan', 'tai-khoan.json');
const KHONG_VAI_TRO = /^\(không vai trò\)$/i;
const KHONG_DON_VI = /^\(không đơn vị\)$/i;

const PW = bienBatBuoc('MTTQ_QA_PASS', 'Xem ../tai-khoan/mat-khau.md.');
const PASS = bienBatBuoc('MTTQ_ADMIN_PASS', 'Xem ../tai-khoan/mat-khau.md.');
const GHI = congChanGhi('MTTQ_ALLOW_CREATE', 'tạo tài khoản thật trên hệ thống', 'dry');

const CHI = (process.argv.find((a) => a.startsWith('--chi=')) || '').slice(6).split(',').filter(Boolean);
const DAT_MK = co('dat-mk');
const accounts = JSON.parse(fs.readFileSync(DS, 'utf8')).accounts.filter((a) => !CHI.length || CHI.includes(a.user));
if (!accounts?.length) dung(`Không đọc được tài khoản nào từ ${DS}`);

/** Tách "A+B" thành ['A','B']; "(không vai trò)" thành []. */
const tachVaiTro = (s) => (KHONG_VAI_TRO.test(s || '') ? [] : String(s).split('+').map((x) => x.trim()).filter(Boolean));

(async () => {
  const c = new Client();
  if (!(await c.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS)).ok) dung('Đăng nhập admin thất bại.');

  const ous = (await c.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const roles = (await c.json('GET', '/api/identity/roles?MaxResultCount=1000')).data?.items || [];
  const tenVaiTro = new Set(roles.map((r) => r.name));

  // Khớp đơn vị theo tên đầy đủ trước; chỉ khi không có mới nới sang khớp chứa,
  // và phải duy nhất — "Xã Đình Phong" khớp nhiều đơn vị thì coi như không xác định được.
  function timDonVi(ten) {
    if (!ten || KHONG_DON_VI.test(ten)) return null;
    const dung = ous.filter((o) => o.displayName === ten);
    if (dung.length === 1) return dung[0];
    const gan = ous.filter((o) => o.displayName.includes(ten));
    return gan.length === 1 ? gan[0] : undefined;   // undefined = không xác định được
  }

  // ---- Đối soát trước khi ghi: thiếu vai trò / đơn vị thì dừng, không tạo nửa vời ----
  const ke = accounts.map((a) => {
    const vt = tachVaiTro(a.role);
    return { ...a, vaiTro: vt, thieuVaiTro: vt.filter((r) => !tenVaiTro.has(r)), donVi: timDonVi(a.unit) };
  });

  const loi = ke.filter((k) => k.thieuVaiTro.length || k.donVi === undefined);
  if (loi.length) {
    console.error('Không dựng được — thiếu tiền đề trên hệ thống:');
    for (const k of loi) {
      if (k.thieuVaiTro.length) console.error(`  ✗ ${k.user}: không có vai trò ${k.thieuVaiTro.join(', ')}`);
      if (k.donVi === undefined) console.error(`  ✗ ${k.user}: không xác định được đơn vị "${k.unit}"`);
    }
    process.exit(1);
  }

  console.log(`Nguồn: tai-khoan.json · ${ke.length} tài khoản · ${GHI ? 'TẠO THẬT' : 'XEM TRƯỚC (--dry)'}\n`);

  const kq = [];
  for (const k of ke) {
    const nhanVaiTro = k.vaiTro.length ? k.vaiTro.join('+') : '(không vai trò)';
    const nhanDonVi = k.donVi ? k.donVi.displayName : '(không đơn vị)';

    if (!GHI) {
      console.log(`  (dry) ${k.user.padEnd(30)} ${nhanVaiTro.padEnd(32)} ${nhanDonVi}`);
      continue;
    }

    const timThay = (await c.json('GET', `/api/identity/users?Filter=${encodeURIComponent(k.user)}`)).data;
    let id = timThay?.items?.find((u) => u.userName === k.user)?.id;
    const daCo = !!id;

    if (!id) {
      const r = await c.json('POST', '/api/identity/users', {
        userName: k.user, name: 'QA', surname: 'Autotest', email: `${k.user}@example.com`,
        password: PW, isActive: true, lockoutEnabled: false,
        extraProperties: { MustChangePassword: false }, roleNames: k.vaiTro,
      });
      if (!r.data?.id) {
        const vi = r.data?.error?.message || r.data?.error?.details || `status ${r.status}`;
        console.log(`  ✗ ${k.user.padEnd(30)} tạo thất bại — ${vi}`);
        kq.push({ user: k.user, ok: false, lyDo: String(vi) });
        continue;
      }
      id = r.data.id;
    }

    // PUT lần hai: gán đơn vị (POST nuốt organizationUnitIds) và chốt lại vai trò
    const cur = (await c.json('GET', `/api/identity/users/${id}`)).data;
    await c.json('PUT', `/api/identity/users/${id}`, {
      ...cur, password: undefined, roleNames: k.vaiTro,
      organizationUnitIds: k.donVi ? [k.donVi.id] : [],
      extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
    });

    // ---- Xác minh bằng phép đọc lại, không tin status của PUT ----
    const ganOu = (await c.json('GET', `/api/identity/users/${id}/organization-units`)).data;
    const okOu = k.donVi ? (Array.isArray(ganOu) && ganOu.some((o) => o.id === k.donVi.id))
                         : (!Array.isArray(ganOu) || ganOu.length === 0);
    const ganRole = (await c.json('GET', `/api/identity/users/${id}/roles`)).data?.items || [];
    const tenRole = ganRole.map((r) => r.name).sort();
    const okRole = tenRole.join('+') === [...k.vaiTro].sort().join('+');

    // PUT /users/{id} bỏ qua password mà vẫn trả 200 — phải đi đường change-password
    let okLogin = true;
    if (DAT_MK) {
      await c.json('PUT', `/api/identity/users/${id}/change-password`, { newPassword: PW });
      okLogin = (await new Client('thu').login(k.user, PW)).ok;
    }

    const ok = okOu && okRole && okLogin;
    const chuThich = [okRole ? null : `vai trò thực tế: ${tenRole.join(', ') || '(trống)'}`,
                      okOu ? null : 'GÁN ĐƠN VỊ THẤT BẠI',
                      okLogin ? null : 'ĐĂNG NHẬP THẤT BẠI'].filter(Boolean).join(' · ');
    console.log(`  ${ok ? '✓' : '⚠'} ${k.user.padEnd(30)} ${nhanVaiTro.padEnd(32)} ${nhanDonVi}${daCo ? ' [đã có sẵn, cập nhật]' : ''}${chuThich ? ' — ' + chuThich : ''}`);
    kq.push({ user: k.user, ok, daCo, vaiTro: tenRole, donVi: k.donVi?.displayName ?? null });
  }

  if (!GHI) { console.log('\nXem trước xong. Bỏ --dry và đặt MTTQ_ALLOW_CREATE=1 để tạo thật.'); return; }

  // Kết quả KHÔNG chứa mật khẩu — ket-qua-blogposts.json từng ghi cả `pass` vào file, đừng lặp lại.
  const f = path.join(__dirname, 'results', `fixture-accounts-${new Date().toISOString().slice(0, 10)}.json`);
  fs.writeFileSync(f, JSON.stringify({ chayLuc: new Date().toISOString(), ketQua: kq }, null, 2));

  const hong = kq.filter((x) => !x.ok);
  console.log(`\nXong: ${kq.length - hong.length}/${kq.length} tài khoản đạt. Kết quả: ${path.relative(process.cwd(), f)}`);
  if (hong.length) { console.log('Chưa đạt:'); hong.forEach((x) => console.log(`  - ${x.user}${x.lyDo ? ' — ' + x.lyDo : ''}`)); }
  console.log('Mật khẩu chung: giá trị MTTQ_QA_PASS đang đặt trong môi trường.');
})().catch((e) => { console.error('LỖI:', e.message); process.exit(1); });
