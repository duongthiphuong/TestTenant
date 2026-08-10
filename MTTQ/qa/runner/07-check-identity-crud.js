'use strict';
// Kiểm một tài khoản có thêm/sửa/xoá được NGƯỜI DÙNG và VAI TRÒ hay không.
//
// Khác 02-run-perm-matrix.js ở chỗ: 02 chỉ đo "vào được trang hay không" (GET).
// Vào được màn Người dùng KHÔNG có nghĩa là tạo được user — quyền đọc và quyền ghi
// là hai quyền riêng trong nhóm "Quản lý danh tính".
//
// Phép thử ghi chỉ tạo 1 tài khoản dò tên QA-AT-probe-<timestamp> rồi XOÁ NGAY.
//
//   MTTQ_QA_PASS=... node 07-check-identity-crud.js --as=QA-AT-admin-super
//   MTTQ_ADMIN_PASS=... node 07-check-identity-crud.js            # tài khoản admin gốc
//   ... thêm --dry để chỉ đọc cấu hình quyền, không tạo gì

const { Client, decodeEntities } = require('./lib/client');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const DRY = args.includes('--dry');
const AS = val('as', null);

const user = AS || process.env.MTTQ_ADMIN_USER || 'admin';
const pass = AS ? process.env.MTTQ_QA_PASS : process.env.MTTQ_ADMIN_PASS;
if (!pass) { console.error(`Thiếu ${AS ? 'MTTQ_QA_PASS' : 'MTTQ_ADMIN_PASS'}.`); process.exit(1); }

(async () => {
  const c = new Client();
  const login = await c.login(user, pass);
  if (!login.ok) { console.error(`Đăng nhập ${user} thất bại:`, login.reason); process.exit(1); }
  console.log(`Tài khoản: ${user}\n`);

  // ---- 1. Vai trò của tài khoản ----
  const me = await c.json('GET', `/api/identity/users?Filter=${encodeURIComponent(user)}&MaxResultCount=5`);
  const rec = me.data?.items?.find((u) => u.userName === user);
  let roles = [];
  if (rec) {
    const r = await c.json('GET', `/api/identity/users/${rec.id}/roles`);
    roles = (r.data?.items || []).map((x) => x.name);
  }
  console.log(`Vai trò: ${roles.join(', ') || '(không đọc được)'}`);

  // ---- 2. Quyền nhóm "Quản lý danh tính" trên giấy tờ ----
  for (const role of roles) {
    const res = await c.get(`/AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=${encodeURIComponent(role)}`,
      { 'X-Requested-With': 'XMLHttpRequest' });
    if (res.status !== 200) { console.log(`  ${role}: không đọc được ma trận (status ${res.status})`); continue; }
    const html = await res.text();
    // Quyền identity nhận diện qua nhãn tiếng Việt của nhóm "Quản lý danh tính"
    const granted = [...html.matchAll(/<input[^>]*type="checkbox"[^>]*name="(Groups\[\d+\]\.Permissions\[\d+\]\.IsGranted)"([^>]*)>[\s\S]{0,220}?<span[^>]*>([^<]{2,60})<\/span>/g)]
      .map((m) => ({ on: /\bchecked\b/.test(m[2]), label: decodeEntities(m[3]).trim() }));
    const idKeys = /người dùng|vai trò|đơn vị tổ chức|loại claim|nhật ký bảo mật|tạo|cập nhật|xóa|quản lý quyền/i;
    const hits = granted.filter((g) => idKeys.test(g.label));
    console.log(`  ${role}: ${granted.filter((g) => g.on).length}/${granted.length} quyền được cấp (toàn bộ nhóm)`);
  }

  // ---- 3. Truy cập màn quản lý ----
  for (const [label, url] of [['Người dùng', '/admin/Identity/Users'], ['Vai trò', '/admin/Identity/Roles']]) {
    const r = await c.get(url);
    const denied = r.status === 403 || /AccessDenied|\/Account\/Login/.test(r.finalUrl || '');
    console.log(`Mở màn ${label}: ${denied ? 'BỊ CHẶN' : 'vào được'}`);
  }

  // ---- 4. Phép thử ghi thật ----
  if (DRY) { console.log('\n(dry) không thử tạo user.'); return; }

  const probe = `QA-AT-probe-${Date.now()}`;
  console.log(`\nThử tạo người dùng "${probe}"…`);
  const create = await c.json('POST', '/api/identity/users', {
    userName: probe, name: 'QA', surname: 'Probe', email: `${probe}@example.com`,
    password: 'QaAtTest@2026', isActive: true, lockoutEnabled: false,
    extraProperties: { MustChangePassword: false }, roleNames: [],
  });
  // Status < 300 KHÔNG đủ để kết luận tạo được: khi thiếu quyền, request bị đá sang
  // trang AccessDenied và trang đó trả 200 kèm HTML. Bằng chứng tạo thành công là
  // response JSON có trường `id`. Không kiểm điều này thì mọi tài khoản đều "tạo được".
  const id = create.data?.id;
  const madeIt = create.status < 300 && !!id;
  const viSao = madeIt ? ''
    : create.data?.error?.message ? ` (${create.data.error.message.slice(0, 70)})`
    : ` (status ${create.status} nhưng không có id — nhiều khả năng bị đá sang ${(create.finalUrl || '').replace(/^https?:\/\/[^/]+/, '') || 'trang chặn'})`;
  console.log(`  TẠO   : ${madeIt ? '→ ĐƯỢC' : '→ KHÔNG ĐƯỢC'}${viSao}`);
  if (id) {
    const cur = await c.json('GET', `/api/identity/users/${id}`);
    const upd = await c.json('PUT', `/api/identity/users/${id}`, {
      ...cur.data, password: undefined, surname: 'ProbeSua',
      extraProperties: { ...(cur.data?.extraProperties || {}), MustChangePassword: false },
    });
    console.log(`  SỬA   : ${upd.status} ${upd.status < 300 ? '→ ĐƯỢC' : '→ KHÔNG ĐƯỢC'}`);
    const del = await c.json('DELETE', `/api/identity/users/${id}`);
    console.log(`  XOÁ   : ${del.status} ${del.status === 204 || del.status === 200 ? '→ ĐƯỢC' : '→ KHÔNG ĐƯỢC'}`);
    const left = await c.json('GET', `/api/identity/users?Filter=${probe}`);
    console.log(`  còn lại sau khi xoá: ${left.data?.totalCount ?? '?'}`);
  } else {
    console.log('  → không tạo được nên bỏ qua phép thử sửa/xoá.');
  }
})();
