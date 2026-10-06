'use strict';
// Đặt lại mật khẩu chung cho bộ fixture QA-AT-* về đúng giá trị ghi trong ../qa/account.md.
// Dùng PUT /api/identity/users/{id}/change-password — PUT /api/identity/users/{id} bỏ qua trường
// password mà vẫn trả 200. Đọc lại vai trò/đơn vị sau khi đổi. Không đụng tài khoản ngoài tiền tố QA-AT-.
//
//   node --use-system-ca dat-lai-mk-qaat.js          # chỉ đọc, in kế hoạch
//   node --use-system-ca dat-lai-mk-qaat.js --ghi    # đặt lại + đọc lại xác minh + thử đăng nhập
//   --chi=QA-AT-a,QA-AT-b                            # giới hạn tài khoản

const fs = require('fs');
const path = require('path');
const { Client } = require('../lib/client');

const md = fs.readFileSync(path.join(__dirname, '..', 'qa', 'account.md'), 'utf8');
const ADMIN = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const PW = (md.match(/Mật khẩu chung cho toàn bộ \d+ tài khoản `QA-AT-\*`:\s*`([^`]+)`/) || [])[1];
if (!ADMIN || !PW) throw new Error('Không đọc được mật khẩu admin hoặc mật khẩu chung QA-AT từ account.md');
const GHI = process.argv.includes('--ghi');
const OUT = path.join(__dirname, 'results', `dat-lai-mk-qaat-${new Date().toISOString().slice(0, 10)}.json`);

const sx = (a) => [...a].sort().join(',');

(async () => {
  const c = new Client('admin');
  if (!(await c.login('admin', ADMIN)).ok) throw new Error('Đăng nhập admin thất bại');
  const ds = (await c.json('GET', '/api/identity/users?Filter=QA-AT-&MaxResultCount=200')).data?.items || [];
  const chi = (process.argv.find((a) => a.startsWith('--chi=')) || '').slice(6).split(',').filter(Boolean);
  const qa = ds.filter((u) => /^QA-AT-/.test(u.userName) && (!chi.length || chi.includes(u.userName)));
  const ketQua = [];
  for (const u of qa) {
    const cur = (await c.json('GET', `/api/identity/users/${u.id}`)).data;
    const roles = ((await c.json('GET', `/api/identity/users/${u.id}/roles`)).data?.items || []).map((r) => r.name);
    const ous = ((await c.json('GET', `/api/identity/users/${u.id}/organization-units`)).data || []).map((o) => o.id);
    const r = { user: u.userName, vaiTro: roles, soDonVi: ous.length, ghi: false };
    if (GHI) {
      const put = await c.json('PUT', `/api/identity/users/${u.id}/change-password`, { newPassword: PW });
      const sau = (await c.json('GET', `/api/identity/users/${u.id}`)).data;
      r.putOk = put.status < 300 && sau.lastPasswordChangeTime !== cur.lastPasswordChangeTime;
      r.http = put.status;
      const roles2 = ((await c.json('GET', `/api/identity/users/${u.id}/roles`)).data?.items || []).map((x) => x.name);
      const ous2 = ((await c.json('GET', `/api/identity/users/${u.id}/organization-units`)).data || []).map((o) => o.id);
      r.giuVaiTro = sx(roles2) === sx(roles);
      r.giuDonVi = sx(ous2) === sx(ous);
      const t = new Client('thu');
      r.dangNhap = (await t.login(u.userName, PW)).ok;
      r.ghi = true;
    }
    ketQua.push(r);
    console.log(JSON.stringify(r));
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString(), ghi: GHI, ketQua }, null, 2));
  const hong = ketQua.filter((r) => r.ghi && !(r.putOk && r.giuVaiTro && r.giuDonVi && r.dangNhap));
  console.log(`${qa.length} tài khoản QA-AT · ${GHI ? `lỗi ${hong.length}: ${hong.map((r) => r.user).join(', ') || 'không'}` : 'chỉ đọc'}`);
  if (hong.length) process.exitCode = 2;
})().catch((e) => { console.error(e.message); process.exit(1); });
