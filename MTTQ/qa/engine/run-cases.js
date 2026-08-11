'use strict';
// Chạy bộ case trong cases.js và ghi kết quả ra file.
//
// CHỈ ĐỌC — không case nào trong cases.js tạo/sửa/xoá dữ liệu. Chạy lại bao nhiêu lần cũng được.
//
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... node run-cases.js
//   ... --only=PQ-03.1,INT-05.2      chỉ chạy vài case
//   ... --id=PQ-05                   chạy mọi case có ID bắt đầu bằng PQ-05
//
// Bộ này chạy nhóm INT/RPT. Nhóm PQ (phân quyền) đã tách sang MTTQ/phanquyen/script/.
//
// Đầu ra (ghi đè sau MỖI case — crash giữa chừng vẫn còn kết quả đã chạy):
//   MTTQ/results/caobang/RESULT.md      BÁO CÁO — được commit, ghi đè mỗi lượt
//   qa/engine/results/RESULT-<ts>.json  dữ liệu thô — .gitignore

const fs = require('fs');
const path = require('path');
const { Client, isDenied, BASE } = require('./lib/client');
const { docTrangThaiHoSo } = require('./lib/dom');
const { val, bienBatBuoc } = require('./lib/cli');
const CASES = require('./cases');

const ONLY = val('only')?.split(',').map((s) => s.trim());
const PREFIX = val('id');

const ADMIN_PASS = bienBatBuoc('MTTQ_ADMIN_PASS', 'Xem ../../phanquyen/tai-khoan/mat-khau.example.md.');
const QA_PASS = bienBatBuoc('MTTQ_QA_PASS', 'Xem ../../phanquyen/tai-khoan/mat-khau.example.md.');

const stamp = new Date().toISOString().replace(/[-:T]/g, '').replace(/^(\d{8})(\d{6}).*$/, '$1-$2');

// Hai đích khác nhau, cố ý:
//   .json → qa/engine/results/       dữ liệu thô, .gitignore, chỉ để soi khi cần
//   .md   → MTTQ/results/caobang/    BÁO CÁO, ĐƯỢC COMMIT
// Báo cáo một lượt chạy là bằng chứng tại một thời điểm — hệ thống đổi thì chạy lại
// ra kết quả khác, không tái tạo được. Để nó trong .gitignore là mất dấu vết đợt test.
const OUT = path.join(__dirname, 'results');
const OUT_BAOCAO = path.join(__dirname, '..', '..', 'results', 'caobang');
const OUT_JSON = path.join(OUT, `RESULT-${stamp}.json`);
// MỘT file duy nhất, ghi đè mỗi lượt chạy — đính ngày vào tên thì mỗi ngày đẻ một file,
// vài tuần sau không ai biết file nào là hiện trạng. Muốn tra lịch sử thì xem git log.
const OUT_MD = path.join(OUT_BAOCAO, 'RESULT.md');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(OUT_BAOCAO, { recursive: true });

  // ---- Bối cảnh dùng chung cho mọi case ----
  const admin = new Client();
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', ADMIN_PASS)).ok) {
    console.error('Đăng nhập admin thất bại.'); process.exit(1);
  }

  const cacheDangNhap = new Map();
  const ctx = {
    admin,
    // Danh sách tài khoản fixture dùng chung với bộ phân quyền — nguồn duy nhất ở phanquyen/.
    taiKhoan: JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'phanquyen', 'tai-khoan', 'tai-khoan.json'), 'utf8')).accounts,
    hoSo: [],
    async dangNhap(user) {
      if (cacheDangNhap.has(user)) return cacheDangNhap.get(user);
      const c = new Client(user);
      const ok = (await c.login(user, QA_PASS)).ok;
      const v = ok ? c : null;
      cacheDangNhap.set(user, v);
      return v;
    },
  };

  // Nạp hồ sơ test + đọc trạng thái hiện thời (mã tra cứu, cờ công khai) — nhiều case cần.
  //
  // Đọc từ phanquyen/script/results/ vì các script fixture-*/cleanup chỉ có MỘT bản duy nhất,
  // đặt ở phanquyen/script/. Nhân đôi chúng sẽ đẻ ra hai sổ hồ sơ đã tạo rời nhau, và hồ sơ
  // do bản này tạo thì bản kia không dọn được — trên UAT có dữ liệu công dân thật, đó là
  // rủi ro không chấp nhận được.
  const f = path.join(__dirname, '..', '..', 'phanquyen', 'script', 'results', 'created-petitions.json');
  if (fs.existsSync(f)) {
    for (const p of JSON.parse(fs.readFileSync(f, 'utf8'))) {
      if (!p.id) continue;
      const r = await admin.get(`/admin/Petitions/Detail/${p.id}`);
      if (isDenied(r) || r.status === 404) continue;
      const s = docTrangThaiHoSo(await r.text());
      ctx.hoSo.push({ ...p, ...s, maHoSo: s.maHoSo || p.code });
    }
  }

  const chay = CASES.filter((c) => (!ONLY || ONLY.includes(c.id)) && (!PREFIX || c.id.startsWith(PREFIX)));
  console.log(`Môi trường: ${BASE}`);
  if (ONLY || PREFIX) {
    // Chạy lẻ chỉ để soi nhanh lúc đang sửa. Nó KHÔNG phải một lượt verify:
    // fix một chỗ có thể làm hỏng chỗ khác, chạy lẻ thì không bao giờ thấy.
    console.log(`\n⚠  CHẠY LẺ ${chay.length}/${CASES.length} case — KHÔNG dùng kết quả này để kết luận "đã fix".`);
    console.log('   Verify phải chạy ĐỦ bộ: node run-cases.js (không kèm --only/--id).');
    console.log('   Báo cáo RESULT.md sinh ra từ lượt lẻ chỉ phản ánh các case đã chạy.\n');
  }
  console.log(`Hồ sơ test: ${ctx.hoSo.length ? ctx.hoSo.map((h) => `${h.maHoSo}(${h.giaiDoan})`).join(' · ') : '(không có)'}`);
  console.log(`Chạy ${chay.length}/${CASES.length} case\n`);

  const kq = [];
  for (const c of chay) {
    let r;
    const t0 = Date.now();
    try {
      r = await c.run(ctx);
    } catch (e) {
      // Case lỗi kỹ thuật KHÔNG được ghi FAIL — FAIL nghĩa là sản phẩm sai.
      r = { status: 'BLOCKED', kyVong: '—', thucTe: `lỗi khi chạy case: ${String(e).slice(0, 140)}`, bangChung: null };
    }
    const dong = { ...c, ...r, giay: ((Date.now() - t0) / 1000).toFixed(1) };
    delete dong.run;
    kq.push(dong);

    const icon = r.status === 'PASS' ? '✓' : r.status === 'FAIL' ? '✗' : '·';
    console.log(`${icon} ${c.id.padEnd(10)} ${c.ten.slice(0, 62).padEnd(64)} ${r.status}`);
    if (r.status !== 'PASS') console.log(`             ${r.thucTe}`);

    fs.writeFileSync(OUT_JSON, JSON.stringify({ base: BASE, at: new Date().toISOString(), hoSo: ctx.hoSo, ketQua: kq }, null, 2));
    fs.writeFileSync(OUT_MD, render(kq, ctx));
  }

  const dem = (s) => kq.filter((x) => x.status === s).length;
  console.log(`\nPASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}`);
  console.log(`Báo cáo (commit): ${path.relative(path.join(__dirname, '..', '..', '..'), OUT_MD)}`);
  console.log(`Dữ liệu thô     : ${path.relative(process.cwd(), OUT_JSON)}`);
})();

function render(kq, ctx) {
  const dem = (s) => kq.filter((x) => x.status === s).length;
  const L = [];
  L.push('# Kết quả chạy case — MTTQ Cao Bằng', '');
  L.push(`Ngày: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · Môi trường: \`${BASE}\``);
  L.push(`Nguồn case: \`MTTQ/testcase/CASE-LIST-pub-int-rpt.md\` (nhóm PUB/INT/RPT) · Chạy bởi: \`qa/engine/run-cases.js\` (chỉ đọc)`, '');
  L.push('', '> Nhóm `PQ` (phân quyền) có bộ riêng: `MTTQ/phanquyen/` — kết quả ở `phanquyen/ket-qua/RESULT.md`.', '');
  L.push(`**PASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}** trên tổng ${kq.length} case`, '');
  if (ctx.hoSo.length) {
    L.push('Hồ sơ test dùng trong đợt chạy:', '');
    L.push('| Mã hồ sơ | Cấp | Bước hiện tại | Công khai |');
    L.push('|---|---|---|---|');
    for (const h of ctx.hoSo) L.push(`| \`${h.maHoSo}\` | ${h.level} | ${h.giaiDoan ?? '?'} | ${h.congKhai ?? '?'} |`);
    L.push('');
  }

  L.push('## Tổng hợp', '');
  L.push('| Case | Ưu tiên | Loại | Tên | Kết quả |');
  L.push('|---|---|---|---|---|');
  for (const c of kq) {
    const icon = c.status === 'PASS' ? '✓ PASS' : c.status === 'FAIL' ? '**✗ FAIL**' : '· BLOCKED';
    L.push(`| \`${c.id}\` | ${c.uuTien} | ${c.loai} | ${c.ten} | ${icon} |`);
  }

  const fails = kq.filter((c) => c.status === 'FAIL');
  if (fails.length) {
    L.push('', '## Case FAIL — chi tiết để log lỗi', '');
    for (const c of fails) {
      L.push(`### \`${c.id}\` · ${c.ten}`, '');
      L.push(`- **Ưu tiên:** ${c.uuTien} · **Loại:** ${c.loai}`);
      L.push(`- **Kỳ vọng:** ${c.kyVong}`);
      L.push(`- **Thực tế:** ${c.thucTe}`);
      L.push(`- **Bằng chứng:** \`${c.bangChung ?? '—'}\``, '');
    }
  }

  const blocked = kq.filter((c) => c.status === 'BLOCKED');
  if (blocked.length) {
    L.push('', '## Case BLOCKED — thiếu tiền điều kiện, KHÔNG kết luận', '');
    L.push('| Case | Lý do |');
    L.push('|---|---|');
    for (const c of blocked) L.push(`| \`${c.id}\` | ${c.thucTe} |`);
    L.push('');
    L.push('> `BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.');
  }

  const passes = kq.filter((c) => c.status === 'PASS');
  if (passes.length) {
    L.push('', '## Case PASS — kèm bằng chứng', '');
    L.push('| Case | Thực tế | Bằng chứng |');
    L.push('|---|---|---|');
    for (const c of passes) L.push(`| \`${c.id}\` | ${c.thucTe} | \`${c.bangChung ?? '—'}\` |`);
  }
  return L.join('\n');
}
