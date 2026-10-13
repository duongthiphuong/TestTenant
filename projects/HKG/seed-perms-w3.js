// Seed phân quyền môi trường wave 3 (idempotent): tạo vai trò «QA-AUTOTEST Điều hành phiên», cấp các nhóm quyền Meeting/MeetingManage/Survey/Voting/DocumentLibrary/ManageDocument/NotificationBE/DocumentViewerBE
// (đúng tập admin đang có), rồi gán vai trò cho chu_tri + thu_ky. Lý do: chu_tri/thu_ky nhận HTTP 302 ở roll-call, update-status-meeting-contents, lưu giờ kết thúc (xem BATCH-REPORT).
// Ghi kết quả vào results/seed-perms-w3-*/. Không in mật khẩu. Gỡ bỏ: xóa vai trò trong màn quản trị (ghi ở decisions.md khi áp dụng).
//   node --use-system-ca projects/HKG/seed-perms-w3.js
const fs = require('fs'), path = require('path');
const L = require('./w3-lib');
const ROLE = 'QA-AUTOTEST Điều hành phiên';
const GROUPS = ['Meeting', 'MeetingManage', 'Survey', 'Voting', 'DocumentLibrary', 'ManageDocument', 'NotificationBE', 'DocumentViewerBE'];
(async () => {
  const b = await L.chromium.launch({ headless: true }); const a = await L.login(b, 'admin_A'); const out = { role: ROLE };
  const roles = (await a.api('GET', '/api/identity/roles/all')).json.items;
  if (!roles.find((r) => r.name === ROLE)) { const c = await a.api('POST', '/api/identity/roles', { name: ROLE, isDefault: false, isPublic: false }); out.create = c.status; console.log('tạo vai trò', c.status); }
  const adm = await a.api('GET', '/api/permission-management/permissions?providerName=R&providerKey=admin');
  const names = []; for (const g of adm.json.groups) if (GROUPS.includes(g.name)) for (const p of g.permissions) names.push(p.name);
  const put = await a.api('PUT', '/api/permission-management/permissions?providerName=R&providerKey=' + encodeURIComponent(ROLE), { permissions: names.map((n) => ({ name: n, isGranted: true })) });
  out.permPut = put.status; out.permCount = names.length; console.log('gán quyền', put.status, names.length);
  out.users = [];
  for (const al of ['chu_tri', 'thu_ky']) {
    const u = (await a.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(al).user))).json;
    const cur = ((await a.api('GET', `/api/identity/users/${u.id}/roles`)).json.items || []).map((x) => x.name);
    const p = await a.api('PUT', `/api/identity/users/${u.id}/roles`, { roleNames: [...new Set([...cur, ROLE])] });
    const after = ((await a.api('GET', `/api/identity/users/${u.id}/roles`)).json.items || []).map((x) => x.name);
    out.users.push({ alias: al, put: p.status, after }); console.log(al, p.status, JSON.stringify(after));
  }
  const d = path.join(__dirname, 'results', 'seed-perms-w3-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'RESULT.json'), JSON.stringify(out, null, 2));
  await b.close();
})();
