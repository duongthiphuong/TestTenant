'use strict';
// Đi hết luồng "tạo → duyệt → công khai" trên MỘT hồ sơ QA-AUTOTEST và kiểm từng bước.
//
// !!! MUTATE DỮ LIỆU — đòi MTTQ_ALLOW_ADVANCE=1 !!!
// Chỉ chạy trên hồ sơ có trong results/created-petitions.json (do 01-create-petitions.js tạo).
// Từ chối chạy nếu hồ sơ không mang tiền tố QA-AUTOTEST.
//
// Cơ chế chuyển bước (dò 2026-08-10 bằng 04-discover-workflow.js):
//   POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition
//        ActionCode=<mã>  PrimaryOrganizationUnitId=<guid hoặc rỗng>
//   Mã hành động nằm ở thuộc tính data-action-code của nút trên trang chi tiết,
//   KHÔNG cố định — do cấu hình quy trình sinh ra, phải đọc lại sau mỗi bước.
//
//   MTTQ_ADMIN_PASS=... node 05-walk-workflow.js --dry            # chỉ in đường đi, không chuyển
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_ADVANCE=1 node 05-walk-workflow.js --path=full
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_ADVANCE=1 node 05-walk-workflow.js --path=shortcut

const fs = require('fs');
const path = require('path');
const { Client, decodeEntities, extractToken, isDenied, BASE } = require('./lib/client');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const DRY = args.includes('--dry');
const PATH_MODE = val('path', 'full');      // full | shortcut
const PET_ARG = val('petition', null);
const MAX_STEPS = Number(val('max', 8));

const PASS = process.env.MTTQ_ADMIN_PASS;
if (!PASS) { console.error('Thiếu MTTQ_ADMIN_PASS.'); process.exit(1); }
if (!DRY && process.env.MTTQ_ALLOW_ADVANCE !== '1') {
  console.error('Script này CHUYỂN BƯỚC hồ sơ thật. Chạy --dry để xem trước, hoặc đặt MTTQ_ALLOW_ADVANCE=1.');
  process.exit(1);
}

const plain = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

/** Đọc trạng thái hồ sơ + các hành động khả dụng tại bước hiện tại. */
function readState(html) {
  // Sidebar cũng chứa các từ "Trạng thái", "Cấu hình quy trình"… nên KHÔNG được khớp trên cả trang.
  // Neo vào khối thông tin hồ sơ: bắt đầu từ "Mã tra cứu:" tới hết phần "Nguồn hồ sơ".
  const full = plain(html);
  const start = full.indexOf('Mã tra cứu');
  const t = start >= 0 ? full.slice(start, start + 1400) : full;

  const actions = [...html.matchAll(/data-action-code="([^"]+)"[^>]*data-action-label="([^"]+)"/g)]
    .map((m) => ({ code: m[1], label: decodeEntities(m[2]) }));
  const handoffs = [...html.matchAll(/data-handoff-code="([^"]+)"/g)].map((m) => m[1]);
  return {
    maHoSo: (full.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null,
    maTraCuu: (full.match(/TC-\d{8}-[A-F0-9]+/) || [])[0] || null,
    giaiDoan: (t.match(/Giai đoạn\s+(.{3,70}?)\s+Trạng thái/) || [])[1] || null,
    trangThai: (t.match(/Trạng thái\s+(.{3,40}?)(?=\s+Hạn xử lý|\s+Lĩnh vực|\s+Nguồn hồ sơ)/) || [])[1] || null,
    donViDangGiu: (t.match(/Đơn vị đang giữ\s+(.{3,70}?)\s+Giai đoạn/) || [])[1] || null,
    congKhai: (t.match(/Công khai hồ sơ\s+(Không công khai|Công khai)/) || [])[1] || null,
    soMocLichSu: (html.match(/cv-history-item|timeline-item/g) || []).length,
    hanhDong: [...new Map(actions.map((a) => [a.code, a])).values()],
    chuyenQuyTrinh: [...new Set(handoffs)],
    token: extractToken(html),
  };
}

/** Hồ sơ có tra cứu được trên cổng công khai không (không đăng nhập). */
async function checkPublic(maTraCuu) {
  if (!maTraCuu) return { ket: 'không có mã tra cứu' };
  const anon = new Client('anon');
  const res = await anon.get(`/tra-cuu?code=${encodeURIComponent(maTraCuu)}`);
  const t = plain(await res.text());
  return {
    status: res.status,
    thayHoSo: /KN-\d{8}/.test(t),
    coNoiDungQA: t.includes('QA-AUTOTEST'),
    trich: t.slice(0, 140),
  };
}

(async () => {
  const c = new Client();
  const login = await c.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS);
  if (!login.ok) { console.error('Đăng nhập thất bại:', login.reason); process.exit(1); }

  const file = path.join(__dirname, 'results', 'created-petitions.json');
  const created = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const pid = PET_ARG || (created.find((p) => p.id) || {}).id;
  if (!pid) { console.error('Không có hồ sơ test. Chạy 01-create-petitions.js trước.'); process.exit(1); }
  if (!PET_ARG && !created.some((p) => p.id === pid)) {
    console.error('Hồ sơ không nằm trong danh sách QA-AUTOTEST — từ chối chuyển bước.');
    process.exit(1);
  }

  const trace = [];
  let prev = null;

  for (let i = 0; i < MAX_STEPS; i++) {
    const res = await c.get(`/admin/Petitions/Detail/${pid}`);
    if (isDenied(res) || res.status === 404) { console.error(`Không mở được hồ sơ (status ${res.status}).`); break; }
    const html = await res.text();
    const s = readState(html);

    // Bằng chứng nội dung không mang tiền tố QA-AUTOTEST thì dừng — bảo vệ hồ sơ thật
    if (i === 0 && !plain(html).includes('QA-AUTOTEST')) {
      console.error('Hồ sơ không chứa "QA-AUTOTEST" — từ chối thao tác.');
      process.exit(1);
    }

    const pub = await checkPublic(s.maTraCuu);
    console.log(
      `\n[${i}] ${s.giaiDoan}\n` +
      `    trạng thái   : ${s.trangThai}\n` +
      `    đơn vị giữ   : ${s.donViDangGiu}\n` +
      `    công khai    : ${s.congKhai}  · cổng công khai: ${pub.thayHoSo ? 'TRA CỨU RA' : 'chưa ra'}\n` +
      `    hành động    : ${s.hanhDong.map((a) => `${a.code} (${a.label})`).join(' · ') || '(không có)'}` +
      (s.chuyenQuyTrinh.length ? `\n    chuyển QT    : ${s.chuyenQuyTrinh.join(' · ')}` : ''),
    );

    trace.push({
      buoc: i, giaiDoan: s.giaiDoan, trangThai: s.trangThai, donViDangGiu: s.donViDangGiu,
      congKhai: s.congKhai, congKhaiThat: pub.thayHoSo, soMocLichSu: s.soMocLichSu,
      hanhDongKhaDung: s.hanhDong, chuyenQuyTrinh: s.chuyenQuyTrinh,
    });

    // Kiểm bất biến giữa 2 bước liên tiếp
    if (prev) {
      const v = [];
      if (prev.giaiDoan === s.giaiDoan) v.push('bước KHÔNG đổi sau khi chuyển');
      if (s.soMocLichSu < prev.soMocLichSu) v.push(`lịch sử BỊ MẤT mốc (${prev.soMocLichSu} → ${s.soMocLichSu})`);
      trace[trace.length - 1].viPham = v;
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
      __RequestVerificationToken: s.token,
    }, { Referer: `${BASE}/admin/Petitions/Detail/${pid}` });

    if (post.status >= 400) {
      console.log(`    ✗ chuyển bước thất bại — status ${post.status} → ${post.finalUrl}`);
      trace[trace.length - 1].loi = `POST ${post.status}`;
      break;
    }
  }

  const dst = path.join(__dirname, 'results', `workflow-trace-${PATH_MODE}-${Date.now()}.json`);
  fs.writeFileSync(dst, JSON.stringify({ petition: pid, mode: PATH_MODE, at: new Date().toISOString(), trace }, null, 2));
  console.log(`\nĐã ghi ${path.relative(process.cwd(), dst)}`);
})();
