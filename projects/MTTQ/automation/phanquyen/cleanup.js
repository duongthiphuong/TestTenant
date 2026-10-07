'use strict';
// Dọn dữ liệu QA-AUTOTEST / QA-AT-* sau đợt kiểm thử (CLN-01/CLN-02).
//
// Chạy RIÊNG, SAU KHI các script khác đã xong. Mặc định chỉ IN RA những gì sẽ xoá
// (dry-run) — phải thêm --confirm mới xoá thật.
//
//   node cleanup.js                      # liệt kê, không xoá gì
//   MTTQ_ADMIN_PASS=... node cleanup.js --confirm --what=petitions
//   MTTQ_ADMIN_PASS=... node cleanup.js --confirm --what=accounts
//   MTTQ_ADMIN_PASS=... node cleanup.js --confirm --what=all

const fs = require('fs');
const path = require('path');
const { Client, isDenied } = require('../lib/client');
const { plain } = require('./lib/dom');
const { val, co, bienBatBuoc } = require('../lib/cli');

const CONFIRM = co('confirm');
const INCLUDE_KEEP = co('include-keep'); // mặc định bỏ qua hồ sơ keep:true (fixture KEEP)
const WHAT = val('what', 'all');

const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = bienBatBuoc('MTTQ_ADMIN_PASS', 'Xem ../tai-khoan/mat-khau.example.md.');

const OUT_DIR = path.join(__dirname, 'results');
const CREATED = path.join(OUT_DIR, 'created-petitions.json');

/**
 * Tiền tố BẮT BUỘC của tài khoản test. Đây là ranh giới cuối cùng giữa script này và
 * ~640 hồ sơ thật của công dân trên UAT.
 *
 * Vì sao không tin mỗi `?Filter=QA-AT` của API: Filter của ABP là tìm CHUỖI CON, và quét cả
 * userName lẫn email lẫn tên hiển thị. Một tài khoản thật có email chứa "qa-at" ở bất kỳ đâu
 * cũng lọt vào danh sách, và `--confirm --what=all` sẽ xoá nó không hỏi lại. Lọc lại phía
 * client theo đúng tiền tố đầu chuỗi là rẻ, và xoá nhầm thì không hoàn tác được.
 */
const TIEN_TO_TK = 'QA-AT-';

/** Dấu hiệu nội dung của hồ sơ test — phải thấy trên chính trang chi tiết mới cho xoá. */
const MARK = 'QA-AUTOTEST';

/** Xoá mềm rồi đọc lại — chỉ coi là xong khi server báo isDeleted. */
async function xoaMem(c, id) {
  const truoc = await c.json('GET', `/api/app/petition/${id}`);
  if (truoc.data?.isDeleted === true) return { ok: true, status: 'đã xoá từ trước', isDeleted: true };
  const res = await c.json('POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn dữ liệu kiểm thử` });
  const lai = await c.json('GET', `/api/app/petition/${id}`);
  const isDeleted = lai.status === 404 || lai.data?.isDeleted === true;
  return { ok: (res.status === 204 || res.status === 200) && isDeleted, status: res.status, isDeleted };
}

/**
 * Hồ sơ còn sống mà tiêu đề hoặc người gửi BẮT ĐẦU bằng MARK. Filter của server khớp chuỗi con
 * trong cả nội dung, nên một hồ sơ thật có trích dẫn "QA-AUTOTEST" trong nội dung cũng lọt vào —
 * chỉ tin tiền tố đầu chuỗi. Server giới hạn 100 dòng mỗi trang.
 */
async function quetSot(c) {
  const all = new Map();
  for (let skip = 0; skip < 5000; skip += 100) {
    const r = await c.json('GET', '/api/app/petition?' + new URLSearchParams({
      AccessMode: 'Processing', Filter: MARK, IncludeDeleted: 'false',
      Sorting: 'CreationTime DESC', SkipCount: String(skip), MaxResultCount: '100',
    }));
    const items = r.data?.items || [];
    for (const p of items) all.set(p.id, p);
    if (!items.length || skip + 100 >= (r.data?.totalCount || 0)) break;
  }
  return [...all.values()].filter((p) => String(p.title || '').startsWith(MARK) || String(p.senderDisplayName || '').startsWith(MARK));
}

(async () => {
  const c = new Client('admin');
  const login = await c.login(USER, PASS);
  if (!login.ok) {
    console.error('Đăng nhập thất bại:', login.reason);
    process.exit(1);
  }
  if (!CONFIRM) console.log('— CHẾ ĐỘ LIỆT KÊ (chưa xoá gì). Thêm --confirm để xoá thật. —\n');

  // ---- Hồ sơ ----
  if (WHAT === 'all' || WHAT === 'petitions') {
    const list = fs.existsSync(CREATED) ? JSON.parse(fs.readFileSync(CREATED, 'utf8')) : [];
    console.log(`Hồ sơ QA-AUTOTEST đã ghi nhận: ${list.length}`);
    const remain = [];
    for (const p of list) {
      if (!p.id) { console.log(`  ? ${p.code || '(không mã)'} — thiếu id, phải xoá tay`); remain.push(p); continue; }
      // Fixture KEEP (QA-AUTOTEST-*-KEEP / keep:true) — chỉ xoá khi --include-keep
      if ((p.keep || /FLOW-KEEP|KEEP/i.test(p.prefix || p.code || '')) && !INCLUDE_KEEP) {
        console.log(`  ⏭ ${p.code || p.id} — KEEP (bỏ qua; thêm --include-keep để xoá)`);
        remain.push(p);
        continue;
      }
      if (!CONFIRM) { console.log(`  · ${p.code || p.id}`); remain.push(p); continue; }

      // Kiểm nội dung thật trước khi xoá, không chỉ tin file json cục bộ. File đó có thể đã cũ,
      // bị sửa tay, hoặc id đã được cấp lại cho hồ sơ khác. Cùng lớp bảo vệ như fixture-advance.js.
      const detail = await c.get(`/admin/Petitions/Detail/${p.id}`);
      if (isDenied(detail) || detail.status === 404) {
        console.log(`  · ${p.code || p.id} — không mở được (${detail.status}), có thể đã bị xoá; bỏ qua`);
        continue;
      }
      if (!plain(await detail.text()).includes(MARK)) {
        console.log(`  ⚠ ${p.code || p.id} — KHÔNG chứa "${MARK}", TỪ CHỐI xoá (có thể là hồ sơ thật)`);
        remain.push(p);
        continue;
      }

      // Xoá mềm — ĐÚNG request mà nút "Xóa hồ sơ" ở màn danh sách gửi đi.
      // Bản trước gọi `POST /admin/Petitions/Delete/{id}`: route đó KHÔNG tồn tại, trả 404 cho
      // mọi hồ sơ, nên cả lượt dọn báo "✗ … xoá tay" mà không ai đọc kỹ ⇒ dữ liệu test tồn đọng
      // qua nhiều đợt (13 hồ sơ QA-AUTOTEST còn sống tính tới 2026-08-13). Bắt bằng Playwright
      // network log 2026-08-13, xác nhận trả 204.
      // 2026-10-06: `DELETE /api/app/petition/{id}` đã bị gỡ (trả 404). Route mới lấy từ swagger.
      const res = await xoaMem(c, p.id);
      const ok = res.ok;
      console.log(`  ${ok ? '✓' : '✗'} ${p.code || p.id}${ok ? '' : ` — status ${res.status}, xoá tay tại /admin/Petitions`}`);
      if (!ok) remain.push(p);
    }

    // ---- Sweeper: hồ sơ QA-AUTOTEST có trên hệ thống mà KHÔNG có trong sổ cục bộ ----
    // `created-petitions.json` nằm trong .gitignore nên chỉ tồn tại trên máy đã chạy fixture;
    // chạy dọn từ máy khác, hoặc sau khi script gãy giữa chừng, thì sổ luôn thiếu. Quét thẳng
    // theo tiền tố mới biết thực sự còn sót gì.
    const sot = await quetSot(c);
    if (sot.length) {
      console.log(`\n  Sweeper: còn ${sot.length} hồ sơ mang "${MARK}" trên hệ thống ngoài sổ cục bộ`);
      // Dùng `p.id` (GUID) chứ KHÔNG phải `p.petitionId` — field đó chứa MÃ hồ sơ dạng
      // `KN-2026…`, gửi lên thì server trả 400 "The value 'KN-…' is not valid".
      let loi = 0;
      for (const p of sot) {
        if (!CONFIRM) { console.log(`    · ${p.petitionId || p.trackingCode} — ${(p.title || '').slice(0, 50)}`); continue; }
        const d = await xoaMem(c, p.id);
        if (!d.ok) loi += 1;
        console.log(`    ${d.ok ? '✓' : '✗'} ${p.petitionId || p.trackingCode} (status ${d.status}${d.ok ? '' : `, đọc lại isDeleted=${d.isDeleted}`})`);
      }
      if (CONFIRM) {
        const conLai = await quetSot(c);
        console.log(`  Đọc lại sau dọn: còn ${conLai.length} hồ sơ "${MARK}" chưa xoá${conLai.length || loi ? ' — CLEANUP_FAILED' : ''}`);
      }
    } else {
      console.log(`\n  Sweeper: không còn hồ sơ "${MARK}" nào ngoài sổ.`);
    }

    if (CONFIRM) {
      fs.writeFileSync(CREATED, JSON.stringify(remain, null, 2));
      console.log(`  → còn lại ${remain.length} hồ sơ trong sổ chưa dọn được.`);
    }
  }

  // ---- Tài khoản ----
  if (WHAT === 'all' || WHAT === 'accounts') {
    const r = await c.json('GET', `/api/identity/users?Filter=${TIEN_TO_TK}&MaxResultCount=100`);
    const traVe = r.data?.items || [];

    // Lọc lại phía client — KHÔNG tin kết quả Filter của server (xem chú thích ở TIEN_TO_TK)
    const users = traVe.filter((u) => String(u.userName || '').startsWith(TIEN_TO_TK));
    const biLoai = traVe.filter((u) => !String(u.userName || '').startsWith(TIEN_TO_TK));

    console.log(`\nTài khoản ${TIEN_TO_TK}*: ${users.length}`);
    if (biLoai.length) {
      // Không im lặng bỏ qua: server khớp mà tiền tố không khớp là dấu hiệu đáng xem,
      // có thể là tài khoản thật có email chứa chuỗi này.
      console.log(`  ⚠ BỎ QUA ${biLoai.length} tài khoản server trả về nhưng KHÔNG bắt đầu bằng ${TIEN_TO_TK}:`);
      for (const u of biLoai) console.log(`      ${u.userName}${u.email ? ` <${u.email}>` : ''}`);
    }
    for (const u of users) {
      if (!CONFIRM) { console.log(`  · ${u.userName}`); continue; }
      const d = await c.json('DELETE', `/api/identity/users/${u.id}`);
      console.log(`  ${d.status === 204 || d.status === 200 ? '✓' : '✗'} ${u.userName} (status ${d.status})`);
    }
  }

  console.log(
    CONFIRM
      ? '\nDọn xong. Kiểm lại bằng mắt tại /admin/Petitions và /admin/Identity/Users.'
      : '\nChưa xoá gì. Thêm --confirm khi chắc chắn.',
  );
})();
