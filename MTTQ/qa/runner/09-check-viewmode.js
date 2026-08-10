'use strict';
// Kiểm bộ lọc "Chế độ xem" (AccessMode) trên màn Hồ sơ kiến nghị.
//
// Lý do viết: BUG-01 kết luận "đơn vị chuyển hồ sơ đi thì mất quyền xem" dựa trên số hồ sơ
// đọc được ở CHẾ ĐỘ MẶC ĐỊNH. Nếu chế độ "Theo dõi" hiện đúng những hồ sơ đã chuyển đi thì
// kết luận đó SAI — chức năng có, chỉ nằm ở tab khác.
//
// CHỈ ĐỌC.
//
//   MTTQ_QA_PASS=... node 09-check-viewmode.js --as=QA-AT-ubnd-tinh
//   MTTQ_QA_PASS=... node 09-check-viewmode.js --all

const fs = require('fs');
const path = require('path');
const { Client, decodeEntities, parseForm, isDenied } = require('./lib/client');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const ALL = args.includes('--all');
const AS = val('as', null);

const PASS = process.env.MTTQ_QA_PASS;
if (!PASS) { console.error('Thiếu MTTQ_QA_PASS.'); process.exit(1); }

const plainText = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

function doc(html) {
  const t = plainText(html);
  const ids = [...new Set([...html.matchAll(/\/admin\/Petitions\/Detail\/([a-f0-9-]{36})/gi)].map((m) => m[1]))];
  return { tong: (t.match(/Tổng hồ sơ\s+([\d.]+)/) || [])[1] ?? '?', soDong: ids.length, ids };
}

/** Đọc các giá trị hợp lệ của dropdown "Chế độ xem" ngay từ HTML, không đoán. */
function accessModes(html) {
  const f = parseForm(html);
  const key = Object.keys(f).find((n) => /AccessMode/i.test(n));
  if (!key) return [];
  const opts = f[key].options.filter((o) => o.value !== '');
  // Widget tuỳ biến giữ option thật ở select ẩn; nếu select chính chỉ có 1 option thì lấy cả bản ẩn
  const all = [...new Map(opts.map((o) => [o.value, o])).values()];
  return all.length ? all : [{ value: '', text: '(mặc định)' }];
}

async function kiem(user) {
  const c = new Client();
  const login = await c.login(user, PASS);
  if (!login.ok) return { user, loi: `đăng nhập lỗi — ${login.reason}` };

  const first = await c.get('/admin/Petitions');
  if (isDenied(first)) return { user, loi: 'không vào được màn Hồ sơ' };
  const html = await first.text();
  const modes = accessModes(html);

  const ket = { user, cheDo: {} };
  const macDinh = doc(html);
  ket.cheDo['(mặc định)'] = { tong: macDinh.tong, soDong: macDinh.soDong };

  for (const m of modes) {
    const r = await c.get(`/admin/Petitions?AccessMode=${encodeURIComponent(m.value)}`);
    if (isDenied(r)) { ket.cheDo[m.text] = { loi: 'bị chặn' }; continue; }
    const d = doc(await r.text());
    ket.cheDo[`${m.text} (${m.value})`] = { tong: d.tong, soDong: d.soDong };
  }
  return ket;
}

(async () => {
  const targets = ALL
    ? JSON.parse(fs.readFileSync(path.join(__dirname, 'accounts.json'), 'utf8')).accounts.map((a) => a.user)
    : [AS];
  if (!targets[0]) { console.error('Cần --as=<tài khoản> hoặc --all.'); process.exit(1); }

  for (const u of targets) {
    const r = await kiem(u);
    if (r.loi) { console.log(`✗ ${u}: ${r.loi}`); continue; }
    const dong = Object.entries(r.cheDo)
      .map(([k, v]) => `${k}=${v.loi ? v.loi : `${v.tong} hồ sơ`}`)
      .join('  ·  ');
    console.log(`${u.padEnd(22)} ${dong}`);
  }
})();
