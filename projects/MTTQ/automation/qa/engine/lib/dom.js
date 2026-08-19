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
 */
async function danhSach(c, mode) {
  const r = await c.get(`/admin/Petitions${mode ? `?AccessMode=${mode}` : ''}`);
  if (isDenied(r)) return null;
  const html = await r.text();
  const t = plain(html);
  const f = parseForm(html);
  const donVi = Object.entries(f).find(([n]) => /AssignedOrganizationUnit/i.test(n));
  return {
    tong: Number((t.match(/Tổng hồ sơ\s+([\d.]+)/) || [])[1]?.replace(/\./g, '') ?? NaN),
    ids: [...new Set([...html.matchAll(/\/admin\/Petitions\/Detail\/([a-f0-9-]{36})/gi)].map((m) => m[1]))],
    soDonViDropdown: donVi ? donVi[1].options.filter((o) => o.value).length : null,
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
