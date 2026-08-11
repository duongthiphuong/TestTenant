'use strict';
// Chạy bộ case trong cases.js và ghi kết quả ra file.
//
// CHỈ ĐỌC — không case nào trong cases.js tạo/sửa/xoá dữ liệu. Chạy lại bao nhiêu lần cũng được.
//
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... node run-cases.js
//   ... --only=PQ-03.1,INT-05.2      chỉ chạy vài case
//   ... --id=PQ-05                   chạy mọi case có ID bắt đầu bằng PQ-05
//
// Đầu ra (ghi đè sau MỖI case — crash giữa chừng vẫn còn kết quả đã chạy):
//   MTTQ/phanquyen/ket-qua/RESULT.md   BÁO CÁO — được commit, ghi đè mỗi lượt
//   qa/engine/results/RESULT-<ts>.json         dữ liệu thô — .gitignore

const fs = require('fs');
const path = require('path');
const { Client, decodeEntities, isDenied, BASE } = require('./lib/client');
const CASES = require('./cases');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const ONLY = val('only', null)?.split(',').map((s) => s.trim());
const PREFIX = val('id', null);

const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;
const QA_PASS = process.env.MTTQ_QA_PASS;
if (!ADMIN_PASS || !QA_PASS) { console.error('Cần cả MTTQ_ADMIN_PASS và MTTQ_QA_PASS.'); process.exit(1); }

const plain = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

const stamp = new Date().toISOString().replace(/[-:T]/g, '').replace(/^(\d{8})(\d{6}).*$/, '$1-$2');

// Hai đích khác nhau, cố ý:
//   .json → qa/engine/results/   dữ liệu thô, .gitignore, chỉ để soi khi cần
//   .md   → MTTQ/phanquyen/ket-qua/  BÁO CÁO, ĐƯỢC COMMIT
// Báo cáo một lượt chạy là bằng chứng tại một thời điểm — hệ thống đổi thì chạy lại
// ra kết quả khác, không tái tạo được. Để nó trong .gitignore là mất dấu vết đợt test.
const OUT = path.join(__dirname, 'results');
const OUT_BAOCAO = path.join(__dirname, '..', '..', 'phanquyen', 'ket-qua');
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
    taiKhoan: JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'phanquyen', 'tai-khoan.json'), 'utf8')).accounts,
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

  // Nạp hồ sơ test + đọc trạng thái hiện thời (mã tra cứu, cờ công khai) — nhiều case cần
  const f = path.join(OUT, 'created-petitions.json');
  if (fs.existsSync(f)) {
    for (const p of JSON.parse(fs.readFileSync(f, 'utf8'))) {
      if (!p.id) continue;
      const r = await admin.get(`/admin/Petitions/Detail/${p.id}`);
      if (isDenied(r) || r.status === 404) continue;
      const t = plain(await r.text());
      const i = t.indexOf('Mã tra cứu');
      const b = i >= 0 ? t.slice(i, i + 1200) : t;
      ctx.hoSo.push({
        ...p,
        maHoSo: (t.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || p.code,
        maTraCuu: (t.match(/TC-\d{8}-[A-F0-9]+/) || [])[0] || null,
        giaiDoan: (b.match(/Giai đoạn\s+(.{3,70}?)\s+Trạng thái/) || [])[1] || null,
        congKhai: (b.match(/Công khai hồ sơ\s+(Không công khai|Công khai)/) || [])[1] || null,
      });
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
  L.push(`Nguồn case: \`../../testcase/CASE-LIST-pub-int-rpt.md (nhóm PUB/INT/RPT) và ../../phanquyen/testcase.md (nhóm PQ)\` · Chạy bởi: \`qa/engine/run-cases.js\` (chỉ đọc)`, '');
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
