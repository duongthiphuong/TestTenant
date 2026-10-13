// Seed quyền môi trường wave 3: thêm vai trò «Quản trị phiên họp» cho chu_tri + thu_ky (idempotent). Ghi kết quả vào results/seed-roles-w3-*/. Không in mật khẩu.
const fs = require('fs'), path = require('path');
const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true }); const a = await L.login(b, 'admin_A'); const out = [];
  for (const al of (process.argv[2] ? process.argv[2].split(',') : ['chu_tri', 'thu_ky'])) {
    const u = (await a.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(al).user))).json;
    const cur = ((await a.api('GET', `/api/identity/users/${u.id}/roles`)).json.items || []).map((r) => r.name);
    const want = [...new Set([...cur, ...(process.argv[3] ? process.argv[3].split(',') : ['Quản trị phiên họp'])])];
    const r = await a.api('PUT', `/api/identity/users/${u.id}/roles`, { roleNames: want });
    const after = ((await a.api('GET', `/api/identity/users/${u.id}/roles`)).json.items || []).map((x) => x.name);
    out.push({ alias: al, before: cur, put: r.status, after }); console.log(al, JSON.stringify({ before: cur, put: r.status, after }));
  }
  const d = path.join(__dirname, 'results', 'seed-roles-w3-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'RESULT.json'), JSON.stringify(out, null, 2));
  await b.close();
})();
