'use strict';
// Kiểm nhanh một tài khoản đăng nhập được hay không, thử nhiều biến thể tên đăng nhập.
// Dùng khi người dùng báo "Tên đăng nhập hoặc mật khẩu không đúng" để tách bạch:
// sai mật khẩu · sai định danh · tài khoản bị khoá · hay chỉ là gõ nhầm ô.
//
//   MTTQ_QA_PASS=... node 08-check-login.js --user=QA-AT-admin-super
//   MTTQ_QA_PASS=... node 08-check-login.js --all          # thử toàn bộ tài khoản trong accounts.json

const fs = require('fs');
const path = require('path');
const { Client } = require('./lib/client');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const ALL = args.includes('--all');
const USER = val('user', null);

const PASS = process.env.MTTQ_QA_PASS;
if (!PASS) { console.error('Thiếu MTTQ_QA_PASS.'); process.exit(1); }

async function thu(dinhDanh, matKhau) {
  const c = new Client();
  const r = await c.login(dinhDanh, matKhau);
  return r.ok;
}

(async () => {
  if (ALL) {
    const { accounts } = JSON.parse(fs.readFileSync(path.join(__dirname, 'accounts.json'), 'utf8'));
    console.log(`Thử đăng nhập ${accounts.length} tài khoản với mật khẩu đang dùng\n`);
    let ok = 0;
    for (const a of accounts) {
      const r = await thu(a.user, PASS);
      if (r) ok++;
      console.log(`  ${r ? '✓' : '✗'} ${a.user}`);
    }
    console.log(`\n${ok}/${accounts.length} đăng nhập được.`);
    return;
  }

  if (!USER) { console.error('Cần --user=<tên> hoặc --all.'); process.exit(1); }

  // Tài khoản tạo bằng script có email dạng <user>@example.com — ô đăng nhập nhận cả hai
  const bienThe = [
    ['đúng như đã tạo', USER],
    ['viết thường hết', USER.toLowerCase()],
    ['viết hoa hết', USER.toUpperCase()],
    ['dùng email', `${USER}@example.com`],
  ];

  console.log(`Kiểm "${USER}" · mật khẩu dài ${PASS.length} ký tự\n`);
  for (const [nhan, dinhDanh] of bienThe) {
    const ok = await thu(dinhDanh, PASS);
    console.log(`  ${ok ? '✓' : '✗'} ${nhan.padEnd(18)} → ${dinhDanh}`);
  }

  // Mật khẩu sai cố ý, để chắc chắn hệ thống thực sự từ chối chứ không phải nhận bừa
  const sai = await thu(USER, PASS + 'x');
  console.log(`  ${sai ? '⚠ CHẤP NHẬN' : '✓ từ chối'} ${'mật khẩu sai'.padEnd(18)} → (đối chứng)`);
  if (sai) console.log('\n⚠ Hệ thống nhận cả mật khẩu sai — báo dev ngay.');
})();
