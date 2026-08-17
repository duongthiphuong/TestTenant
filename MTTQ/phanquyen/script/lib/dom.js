'use strict';
// Đọc HTML của hệ thống MTTQ — tầng dùng chung cho mọi script.
//
// VÌ SAO FILE NÀY TỒN TẠI. Trước 2026-08-11, mỗi script tự định nghĩa lại `plain()` (5 bản),
// regex đọc "Giai đoạn / Trạng thái" (5 bản) và `khaNangGhi()` (2 bản). Hai bản `khaNangGhi()`
// đã trôi khỏi nhau: bản trong verify-flow.js thiếu `SetPetitionResultPublic`, nên nó báo
// "chỉ đọc" cho đơn vị thật ra công khai được kết quả. Đúng loại lỗi mà README §luật 4 gọi là
// "phép đo hẹp hơn lỗi". Một phép đo ⇒ một bản.
//
// Nguyên tắc khi sửa file này: mọi thay đổi ở đây ảnh hưởng TOÀN BỘ case. Sửa xong phải chạy
// `node run-cases.js` đủ bộ, không chạy lẻ.

const { decodeEntities, isDenied, parseForm } = require('../../../lib/client');

/**
 * HTML → text thuần đọc được: bỏ script/style, bỏ thẻ, giải entity, gộp khoảng trắng.
 *
 * Bắt buộc giải entity: Razor mã hoá tiếng Việt thành `T&#x1ED5;ng h&#x1ED3; s&#x1A1;`,
 * không giải thì mọi so khớp nhãn tiếng Việt đều trượt.
 */
const plain = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

/**
 * Cắt khối thông tin hồ sơ trên trang chi tiết, neo từ "Mã tra cứu".
 *
 * KHÔNG khớp regex trên cả trang: sidebar cũng chứa các chữ "Trạng thái", "Cấu hình quy trình"…
 * nên khớp toàn trang sẽ bắt nhầm nhãn menu.
 */
function khoiThongTin(html, doDai = 1400) {
  const t = plain(html);
  const i = t.indexOf('Mã tra cứu');
  return i >= 0 ? t.slice(i, i + doDai) : t;
}

/** Trạng thái hồ sơ đọc từ trang chi tiết. Trường nào không đọc được thì `null` — KHÔNG đoán. */
function docTrangThaiHoSo(html) {
  const full = plain(html);
  const t = khoiThongTin(html);
  const hanhDong = [...html.matchAll(/data-action-code="([^"]+)"[^>]*data-action-label="([^"]+)"/g)]
    .map((m) => ({ code: m[1], label: decodeEntities(m[2]) }));
  return {
    maHoSo: (full.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null,
    maTraCuu: (full.match(/TC-\d{8}-[A-F0-9]+/) || [])[0] || null,
    giaiDoan: (t.match(/Giai đoạn\s+(.{3,70}?)\s+Trạng thái/) || [])[1] || null,
    trangThai: (t.match(/Trạng thái\s+(.{3,40}?)(?=\s+Hạn xử lý|\s+Lĩnh vực|\s+Nguồn hồ sơ)/) || [])[1] || null,
    donViDangGiu: (t.match(/Đơn vị đang giữ\s+(.{3,70}?)\s+Giai đoạn/) || [])[1] || null,
    congKhai: (t.match(/Công khai hồ sơ\s+(Không công khai|Công khai)/) || [])[1] || null,
    soMocLichSu: (html.match(/cv-history-item|timeline-item/g) || []).length,
    hanhDong: [...new Map(hanhDong.map((a) => [a.code, a])).values()],
    chuyenQuyTrinh: [...new Set([...html.matchAll(/data-handoff-code="([^"]+)"/g)].map((m) => m[1]))],
  };
}

/**
 * Khả năng GHI của phiên hiện tại trên trang chi tiết hồ sơ.
 *
 * Đo bằng sự có mặt của form/handler gửi được lên server, không phải bằng nút nhìn thấy.
 * Kiểm chứng bằng trình duyệt 2026-08-11 (tài khoản QA-AT-mttq-phuong-thuc-phan, hồ sơ đã
 * chuyển đi): khi không còn `handler=SetVisibilityPublic` thì trên UI thật cũng KHÔNG còn
 * toggle nào — chỗ đó chỉ còn dòng chỉ đọc `<div class="cv-detail-kv">` ghi
 * "Công khai hồ sơ | Không công khai". Vậy vắng handler ⇒ vắng control, không phải
 * "control có mà mình không thấy".
 *
 * ★ Thêm handler mới thì thêm ở ĐÂY, đừng thêm bản đo riêng trong script của bạn.
 */
function khaNangGhi(html) {
  const co = (h) => String(html).includes(`handler=${h}`);
  return {
    chuyenBuoc: [...new Set([...String(html).matchAll(/data-action-code="(B\d+_B\d+)"/g)].map((m) => m[1]))],
    tienDo: co('StartAssignment'),
    suaKetQua: co('UpsertPetitionResult'),
    congKhaiHoSo: co('SetVisibilityPublic'),
    congKhaiKQ: co('SetPetitionResultPublic'),
    giaoPhoiHop: co('AddCoordinator'),
    huy: co('Cancel'),
    chuyenQT: co('CrossHandoff'),
  };
}

/** Có bất kỳ chức năng ghi nào không? Dùng chung để hai script không đếm lệch nhau. */
const coChucNangGhi = (kn) => Boolean(
  kn.chuyenBuoc.length || kn.tienDo || kn.suaKetQua || kn.congKhaiHoSo
  || kn.congKhaiKQ || kn.giaoPhoiHop || kn.huy || kn.chuyenQT,
);

/** Tóm tắt khả năng ghi thành một dòng đọc được — chữ HOA là quyền nhạy cảm. */
const tomTatQuyen = (kn) => [
  kn.chuyenBuoc.length ? `chuyển:${kn.chuyenBuoc.join('/')}` : null,
  kn.tienDo ? 'tiến-độ' : null,
  kn.suaKetQua ? 'sửa-KQ' : null,
  kn.congKhaiHoSo ? 'CÔNG-KHAI' : null,
  kn.congKhaiKQ ? 'CÔNG-KHAI-KQ' : null,
  kn.huy ? 'HỦY' : null,
  kn.giaoPhoiHop ? 'giao-PH' : null,
  kn.chuyenQT ? 'CHUYỂN-QT' : null,
].filter(Boolean).join(' · ') || 'chỉ đọc';

/**
 * Đếm hồ sơ + đọc bộ lọc trên màn danh sách, theo chế độ xem.
 * `mode`: `Processing` (đang giữ) · `Following` (đã chuyển đi) · bỏ trống = mặc định của hệ thống.
 * Trả `null` khi bị chặn — caller phải phân biệt "bị chặn" với "thấy 0 hồ sơ".
 *
 * ★ 2026-08-13 — ĐỔI NGUỒN SỐ LIỆU TỪ HTML SANG API. Đọc kỹ trước khi sửa lại.
 *
 * `/admin/Petitions` KHÔNG còn render danh sách ở phía server. HTML trả về chứa
 * `<tbody id="cvPetitionListBody"></tbody>` rỗng và ô đếm là placeholder
 * `<p class="cv-al-stat__value" data-cv-kpi="total">—</p>`; JS trên trang mới gọi
 * `/api/app/petition` rồi đổ vào. Bản cũ của hàm này regex `Tổng hồ sơ\s+([\d.]+)` trên HTML
 * server nên **luôn** trả `tong=NaN` và `ids=[]` — với MỌI tài khoản, kể cả `admin` đang thấy
 * 3.841 hồ sơ trên trình duyệt. Đó là phép đo mù, và nó đã bị đọc nhầm thành "UAT sập"
 * trong BUG-LIST ngày 12/8.
 *
 * Đây đúng là cái bẫy README §"Bẫy đã sập hai lần" mô tả ở `INT-05.2`: trang render bằng JS
 * thì HTML server luôn rỗng. Lần này nó sập ở màn danh sách.
 *
 * Query string dưới đây chép đúng request trang thật gửi (bắt bằng Playwright network log
 * 2026-08-13), kể cả các tham số rỗng — đừng lược bớt.
 *
 * Chỉ `soDonViDropdown` còn đọc từ HTML: `<select>` bộ lọc vẫn do server render.
 */
async function danhSach(c, mode, gioiHan = 300) {
  const r = await c.get(`/admin/Petitions${mode ? `?AccessMode=${mode}` : ''}`);
  if (isDenied(r)) return null;
  const f = parseForm(await r.text());
  const donVi = Object.entries(f).find(([n]) => /AssignedOrganizationUnit/i.test(n));
  const soDonViDropdown = donVi ? donVi[1].options.filter((o) => o.value).length : null;

  const trang = async (skip, lay) => c.json('GET', '/api/app/petition?' + new URLSearchParams({
    accessMode: mode || 'Processing',
    filter: '', status: '', categoryId: '', handlingLevel: '', assignedOrganizationUnitId: '',
    fromDate: '', toDate: '', overdueOnly: 'false', includeDeleted: 'false',
    sorting: 'CreationTime DESC', skipCount: String(skip), maxResultCount: String(lay),
  }));

  const dau = await trang(0, 100);
  // Tài khoản không đủ quyền bị từ chối bằng `200` + HTML trang AccessDenied (lỗi L-05),
  // nên `status` không phân biệt được. Mốc tin cậy duy nhất: đọc được `totalCount` hay không.
  // Không đọc được ⇒ `null` (bị chặn), TUYỆT ĐỐI không quy về 0 — đó là hai kết luận khác nhau.
  if (!dau.data || dau.data.totalCount === undefined) return null;

  const tong = dau.data.totalCount;
  // ★ GUID nằm ở `id`, KHÔNG phải `petitionId` — `petitionId` chứa MÃ HỒ SƠ dạng
  // `KN-20260811-25CE1151`. Tên field đặt ngược trực giác và đã lừa được một lần: lấy nhầm
  // `petitionId` thì `ids` toàn mã, mọi phép `ids.includes(hoSo.id)` đều trượt (PQ-06.8 BLOCKED
  // oan) và DELETE theo id trả 400 "The value 'KN-…' is not valid".
  const ids = (dau.data.items || []).map((p) => p.id).filter(Boolean);
  // API chặn trần 100 bản ghi mỗi lượt, phải phân trang. Có trần `gioiHan` vì tài khoản tỉnh
  // thấy hàng nghìn hồ sơ — tải hết chỉ để so giao nhau là lãng phí.
  while (ids.length < Math.min(tong, gioiHan)) {
    const tiep = await trang(ids.length, 100);
    const items = (tiep.data && tiep.data.items) || [];
    if (!items.length) break;
    ids.push(...items.map((p) => p.id).filter(Boolean));
  }

  return {
    tong,
    ids: [...new Set(ids)],
    // `false` nghĩa là `ids` chỉ là MẪU chứ không phải toàn bộ phạm vi — case nào kết luận
    // "không giao nhau" phải nói rõ điều đó trong bằng chứng, đừng khẳng định quá phép đo.
    duIds: tong <= gioiHan,
    soDonViDropdown,
  };
}

/** Tên xã/phường → hậu tố tài khoản: "Phường Thục Phán" → "phuong-thuc-phan". */
const slugDiaBan = (ten) => String(ten).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/đ/gi, 'd').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();

module.exports = {
  plain, khoiThongTin, docTrangThaiHoSo,
  khaNangGhi, coChucNangGhi, tomTatQuyen,
  danhSach, slugDiaBan,
};
