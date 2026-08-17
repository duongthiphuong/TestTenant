'use strict';
// Đẩy MỘT hồ sơ QA-AUTOTEST đi qua các bước, kiểm bất biến sau mỗi bước.
//
// !!! MUTATE DỮ LIỆU — đòi MTTQ_ALLOW_ADVANCE=1 !!!
// Chỉ chạy trên hồ sơ có trong results/created-petitions.json (do fixture-petitions.js tạo).
// Từ chối chạy nếu nội dung hồ sơ không mang tiền tố QA-AUTOTEST.
//
// Cơ chế chuyển bước:
//   POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition
//        ActionCode=<mã>  PrimaryOrganizationUnitId=<guid hoặc rỗng>
//   Mã hành động nằm ở thuộc tính data-action-code của nút trên trang chi tiết,
//   KHÔNG cố định — do cấu hình quy trình sinh ra, phải đọc lại sau mỗi bước.
//
//   MTTQ_ADMIN_PASS=... node fixture-advance.js --dry            # chỉ in đường đi, không chuyển
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --path=full
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --path=shortcut
//
// ── Chế độ --verify-quyen (gộp từ verify-flow.js, 2026-08-11) ──────────────────────────────
// Sau MỖI bước, đăng nhập từng tài khoản trong luồng và chụp khả năng ghi của nó. Dùng để
// chứng minh "đơn vị SAU KHI chuyển đi thì mất quyền ghi" — kiểm trên hồ sơ có sẵn giữa luồng
// không chứng minh được điều đó, phải chứng kiến đúng lúc quyền chuyển giao. Vì vậy chế độ này
// mặc định TẠO HỒ SƠ MỚI (hồ sơ cũ trên UAT có thể đã bị người khác thao tác).
//
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... MTTQ_ALLOW_CREATE=1 MTTQ_ALLOW_ADVANCE=1 \
//     node fixture-advance.js --verify-quyen --ward="Phường Thục Phán"
//
// Trước đây đây là script riêng `verify-flow.js`. Hai bản cùng đọc data-action-code, cùng POST
// ExecuteTransition, cùng lặp qua bước — và đã trôi khỏi nhau (bản verify thiếu chế độ shortcut,
// bản đo quyền của nó thiếu handler SetPetitionResultPublic). Một logic đi bước ⇒ một bản.

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { Client, extractToken, isDenied, BASE } = require('../../lib/client');
const { plain, docTrangThaiHoSo, khaNangGhi, coChucNangGhi, tomTatQuyen, slugDiaBan } = require('./lib/dom');
const { val, co, dung, bienBatBuoc, congChanGhi } = require('../../lib/cli');

const DRY = co('dry');
const VERIFY = co('verify-quyen');
const PATH_MODE = val('path', 'full');      // full | shortcut
const PET_ARG = val('petition');
const WARD = val('ward', 'Phường Thục Phán');
const MAX_STEPS = Number(val('max', 8));

const PASS = bienBatBuoc('MTTQ_ADMIN_PASS', 'Xem ../tai-khoan/mat-khau.example.md.');
congChanGhi('MTTQ_ALLOW_ADVANCE', 'CHUYỂN BƯỚC hồ sơ thật');

// Chế độ verify tạo hồ sơ mới ⇒ cần thêm cổng tạo và mật khẩu của các tài khoản QA-AT-*
const QA_PASS = VERIFY && !PET_ARG ? bienBatBuoc('MTTQ_QA_PASS', 'Xem ../tai-khoan/mat-khau.example.md.') : null;
if (VERIFY && !PET_ARG && !DRY && process.env.MTTQ_ALLOW_CREATE !== '1') {
  dung('--verify-quyen tạo hồ sơ mới. Cần MTTQ_ALLOW_CREATE=1, hoặc chỉ định --petition=<id> để dùng hồ sơ có sẵn.');
}

const FILE_HOSO = path.join(__dirname, 'results', 'created-petitions.json');

/**
 * Cổng công khai — HAI khái niệm KHÁC NHAU, trước đây bị gộp làm một nên đo sai:
 *
 *   traCuuDuoc  : tra cứu bằng mã → theo khách chốt 2026-08-10, LUÔN ra hồ sơ,
 *                 bất kể cờ công khai. KHÔNG phải thước đo "đã công khai".
 *   hienTrenTrangCongKhai : hồ sơ nằm trong danh sách trên trang công khai —
 *                 ĐÂY mới là thứ cờ "Công khai hồ sơ" điều khiển.
 *
 * Trang /tra-cuu render kết quả bằng JS nên HTML từ server luôn rỗng; phải gọi
 * API mà JS dùng: GET /api/public/petitions/{maTraCuu}. Cách đo cũ (đọc HTML)
 * luôn cho "không thấy" và đã dẫn tới kết luận sai.
 */
async function checkPublic(maTraCuu, maHoSo) {
  if (!maTraCuu) return { ket: 'không có mã tra cứu' };
  const anon = new Client('anon');
  const api = await anon.get(`/api/public/petitions/${encodeURIComponent(maTraCuu)}`, { Accept: 'application/json' });
  const body = await api.text();
  const traCuuDuoc = api.status === 200 && body.includes(maTraCuu);

  let hienTrenTrangCongKhai = null;
  if (maHoSo) {
    const home = await anon.get('/');
    hienTrenTrangCongKhai = (await home.text()).includes(maHoSo);
  }
  return { status: api.status, traCuuDuoc, hienTrenTrangCongKhai };
}

/** Tài khoản trong luồng của một địa bàn — dùng cho chế độ verify. */
const taiKhoanTrongLuong = (ward) => {
  const ke = slugDiaBan(ward);
  return { ke, users: [`QA-AT-mttq-${ke}`, `QA-AT-hdnd-${ke}`, `QA-AT-ubnd-${ke}`] };
};

/** Tài khoản `u` có phải đơn vị đang giữ hồ sơ không? So theo loại cơ quan trong tên đơn vị. */
function laDonViDangGiu(u, ke, donViDangGiu) {
  if (!donViDangGiu || !u.includes(ke)) return false;
  return (u.includes('mttq') && /MTTQ/i.test(donViDangGiu))
    || (u.includes('hdnd') && /HĐND/i.test(donViDangGiu))
    || (u.includes('ubnd') && /UBND/i.test(donViDangGiu));
}

(async () => {
  const c = new Client();
  const login = await c.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS);
  if (!login.ok) dung(`Đăng nhập thất bại: ${login.reason}`);

  // ---- Chọn hồ sơ ----
  let pid = PET_ARG;
  if (VERIFY && !pid && !DRY) {
    console.log('① Tạo hồ sơ mới cấp xã (verify phải chứng kiến quyền chuyển giao trên hồ sơ sạch)…');
    execFileSync(process.execPath, [path.join(__dirname, 'fixture-petitions.js'), '--count=1', '--level=xa'],
      { stdio: 'inherit', env: process.env });
  }
  const created = fs.existsSync(FILE_HOSO) ? JSON.parse(fs.readFileSync(FILE_HOSO, 'utf8')) : [];
  if (!pid) pid = (VERIFY ? created[created.length - 1] : created.find((p) => p.id) || {}).id;
  if (!pid) dung('Không có hồ sơ test. Chạy fixture-petitions.js trước.');
  if (!PET_ARG && !created.some((p) => p.id === pid)) {
    dung('Hồ sơ không nằm trong danh sách QA-AUTOTEST — từ chối chuyển bước.');
  }

  // ---- Phiên của các tài khoản trong luồng (chỉ chế độ verify) ----
  const { ke, users } = taiKhoanTrongLuong(WARD);
  const phien = new Map();
  if (VERIFY) {
    for (const u of users) {
      const cl = new Client(u);
      phien.set(u, (await cl.login(u, QA_PASS)).ok ? cl : null);
    }
  }

  const trace = [];
  const viPham = [];
  let prev = null;

  for (let i = 0; i < MAX_STEPS; i++) {
    const res = await c.get(`/admin/Petitions/Detail/${pid}`);
    if (isDenied(res) || res.status === 404) { console.error(`Không mở được hồ sơ (status ${res.status}).`); break; }
    const html = await res.text();
    const s = docTrangThaiHoSo(html);

    // Bằng chứng nội dung không mang tiền tố QA-AUTOTEST thì dừng — bảo vệ hồ sơ thật
    if (i === 0 && !plain(html).includes('QA-AUTOTEST')) {
      dung('Hồ sơ không chứa "QA-AUTOTEST" — từ chối thao tác.');
    }

    const pub = await checkPublic(s.maTraCuu, s.maHoSo);
    console.log(
      `\n[${i}] ${s.giaiDoan}\n`
      + `    trạng thái   : ${s.trangThai}\n`
      + `    đơn vị giữ   : ${s.donViDangGiu}\n`
      + `    công khai    : ${s.congKhai}  · tra cứu: ${pub.traCuuDuoc ? 'RA' : 'KHÔNG RA'} · trên trang công khai: ${pub.hienTrenTrangCongKhai ? 'CÓ' : 'không'}\n`
      + `    hành động    : ${s.hanhDong.map((a) => `${a.code} (${a.label})`).join(' · ') || '(không có)'}`
      + (s.chuyenQuyTrinh.length ? `\n    chuyển QT    : ${s.chuyenQuyTrinh.join(' · ')}` : ''),
    );

    const dong = {
      buoc: i, giaiDoan: s.giaiDoan, trangThai: s.trangThai, donViDangGiu: s.donViDangGiu,
      congKhai: s.congKhai, traCuuDuoc: pub.traCuuDuoc, hienTrenTrangCongKhai: pub.hienTrenTrangCongKhai,
      soMocLichSu: s.soMocLichSu, hanhDongKhaDung: s.hanhDong, chuyenQuyTrinh: s.chuyenQuyTrinh,
    };

    // ---- Chụp quyền của từng tài khoản trong luồng ----
    if (VERIFY) {
      dong.quyen = {};
      for (const u of users) {
        const cl = phien.get(u);
        if (!cl) { console.log(`    ${u.padEnd(30)} (đăng nhập lỗi)`); continue; }
        const d = await cl.get(`/admin/Petitions/Detail/${pid}`);
        if (isDenied(d) || d.status === 404) {
          console.log(`    ${u.padEnd(30)} ${d.status} — ngoài phạm vi`);
          dong.quyen[u] = 'ngoài phạm vi';
          continue;
        }
        const kn = khaNangGhi(await d.text());
        const giu = laDonViDangGiu(u, ke, s.donViDangGiu);
        const tom = tomTatQuyen(kn);
        console.log(`    ${u.padEnd(30)} [${(giu ? 'ĐANG GIỮ' : 'đã/chưa tới lượt').padEnd(16)}] ${tom}`);
        dong.quyen[u] = tom;
        if (!giu && coChucNangGhi(kn)) viPham.push(`bước ${i} (${s.giaiDoan}): ${u} không giữ hồ sơ mà còn ${tom}`);
      }
    }

    trace.push(dong);

    // Kiểm bất biến giữa 2 bước liên tiếp
    if (prev) {
      const v = [];
      if (prev.giaiDoan === s.giaiDoan) v.push('bước KHÔNG đổi sau khi chuyển');
      if (s.soMocLichSu < prev.soMocLichSu) v.push(`lịch sử BỊ MẤT mốc (${prev.soMocLichSu} → ${s.soMocLichSu})`);
      dong.viPham = v;
      if (v.length) console.log(`    ⚠ ${v.join(' | ')}`);
    }
    prev = s;

    if (!s.hanhDong.length) { console.log('    → hết hành động, dừng.'); break; }

    // Chọn hành động: full = mã tiến 1 bước (Bn_Bn+1); shortcut = mã nhảy xa nhất
    const forward = s.hanhDong.filter((a) => /^B(\d+)_B(\d+)$/.test(a.code))
      .map((a) => { const m = a.code.match(/^B(\d+)_B(\d+)$/); return { ...a, from: +m[1], to: +m[2] }; })
      .filter((a) => a.to > a.from)
      .sort((a, b) => (PATH_MODE === 'shortcut' ? b.to - a.to : a.to - b.to));
    const pick = forward[0];
    if (!pick) { console.log('    → không còn hành động tiến, dừng.'); break; }

    if (DRY) { console.log(`    (dry) sẽ chọn ${pick.code} — ${pick.label}`); break; }

    console.log(`    → thực hiện ${pick.code} (${pick.label})`);
    const post = await c.postMultipart(`/admin/Petitions/Detail/${pid}?handler=ExecuteTransition`, {
      ActionCode: pick.code,
      PrimaryOrganizationUnitId: '',
      __RequestVerificationToken: extractToken(html),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${pid}` });

    if (post.status >= 400) {
      console.log(`    ✗ chuyển bước thất bại — status ${post.status} → ${post.finalUrl}`);
      dong.loi = `POST ${post.status}`;
      break;
    }
  }

  if (VERIFY) {
    console.log(`\n${'─'.repeat(76)}`);
    console.log(viPham.length
      ? `✗ ${viPham.length} VI PHẠM:\n   ${viPham.join('\n   ')}`
      : '✓ ĐẠT — mọi bước: chỉ đơn vị đang giữ có chức năng ghi, các đơn vị khác chỉ đọc.');
    console.log(`\nHồ sơ vẫn còn trên hệ thống — dọn bằng: node cleanup.js --confirm --what=petitions`);
  }

  const ten = `workflow-trace-${VERIFY ? 'verify' : PATH_MODE}-${Date.now()}.json`;
  const dst = path.join(__dirname, 'results', ten);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, JSON.stringify({
    petition: pid, mode: VERIFY ? 'verify-quyen' : PATH_MODE, at: new Date().toISOString(), viPham, trace,
  }, null, 2));
  console.log(`\nĐã ghi ${path.relative(process.cwd(), dst)}`);
})();
