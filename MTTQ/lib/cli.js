'use strict';
// Đọc tham số dòng lệnh + kiểm cổng chặn mutate — dùng chung cho mọi script.
//
// Trước 2026-08-11 mỗi script tự viết lại `val()` (6 bản) và tự kiểm biến môi trường theo kiểu
// riêng. Cổng chặn mutate là thứ bảo vệ dữ liệu công dân thật trên UAT — nó phải có MỘT cách
// hành xử duy nhất, không phải sáu.

const args = process.argv.slice(2);

/** `--ward="Xã A"` → val('ward'). Trả `macDinh` nếu không có cờ. */
const val = (ten, macDinh = null) => {
  const a = args.find((x) => x.startsWith(`--${ten}=`));
  return a ? a.slice(ten.length + 3) : macDinh;   // slice thay split: giá trị có thể chứa dấu '='
};

/** `--dry` → co('dry') */
const co = (ten) => args.includes(`--${ten}`);

/** Thoát kèm thông báo — dùng cho mọi lỗi tiền điều kiện, để thông điệp đồng nhất. */
function dung(thongDiep) {
  console.error(thongDiep);
  process.exit(1);
}

/**
 * Lấy biến môi trường bắt buộc. KHÔNG có giá trị mặc định cho mật khẩu:
 * script được commit, nên mặc định nào viết trong code cũng là credential bị lộ
 * (đã xảy ra — fixture-accounts.js từng hardcode mật khẩu chung của các tài khoản QA-AT-*).
 */
const bienBatBuoc = (ten, goiY = '') => process.env[ten]
  || dung(`Thiếu ${ten}.${goiY ? ` ${goiY}` : ''}`);

/**
 * Cổng chặn thao tác ghi. Script nào sửa dữ liệu thật PHẢI gọi hàm này.
 *
 * UAT chứa ~640 hồ sơ thật của công dân và đẩy lên cổng công khai thật. Cổng chặn là lý do
 * một lệnh gõ nhầm không biến thành sự cố dữ liệu — đừng bỏ qua nó cho tiện.
 *
 * @param bien   biến môi trường phải bằng '1' (MTTQ_ALLOW_CREATE hoặc MTTQ_ALLOW_ADVANCE)
 * @param viec   mô tả việc script sắp làm, hiện trong thông báo từ chối
 * @param loiRa  cờ xem-trước cho phép chạy mà không cần mở cổng (vd 'dry', 'list')
 */
function congChanGhi(bien, viec, loiRa = 'dry') {
  if (loiRa && co(loiRa)) return false;          // chế độ xem trước — không ghi gì
  if (process.env[bien] !== '1') {
    dung(`Script này ${viec}. Dùng --${loiRa} để xem trước, hoặc đặt ${bien}=1.`);
  }
  return true;
}

module.exports = { args, val, co, dung, bienBatBuoc, congChanGhi };
