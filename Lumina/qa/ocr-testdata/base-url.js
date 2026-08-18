'use strict';
/**
 * Địa chỉ hệ thống Lumina cần test — LẤY TỪ MÔI TRƯỜNG, KHÔNG hardcode.
 *
 * Vì sao không để giá trị mặc định: có NHIỀU hệ Lumina chạy song song, cùng mã nguồn nhưng khác
 * dữ liệu và khác cả sơ đồ route (`ai.quanglam.gov.vn` còn dùng `/portal/thu-muc`, trong khi
 * `lumina.qctechnology.vn` đã bỏ tiền tố `/portal`). Một giá trị mặc định ghi cứng trong file
 * nghĩa là ai quên set biến sẽ lặng lẽ chạy test — kể cả test có ghi/xóa dữ liệu — lên NHẦM hệ,
 * rồi đem kết quả của hệ này gán cho hệ kia. Đó là kiểu sai không lộ ra ở log, chỉ lộ ra khi báo
 * cáo đã gửi đi.
 *
 * Merge 2026-08-18 là bằng chứng: hai nhánh cùng sửa đúng dòng này, mỗi bên trỏ một hệ khác nhau.
 * Xung đột đó không có đáp án đúng — nên bỏ hẳn chỗ để ghi đáp án.
 *
 * Đặt trong `.env` ở gốc repo (đã nằm trong `.gitignore`) để khỏi gõ lại mỗi phiên:
 *
 *   LUMINA_BASE_URL=https://lumina.qctechnology.vn
 *
 * hoặc truyền kèm lệnh khi cần chạy lên hệ khác:
 *
 *   LUMINA_BASE_URL=https://ai.quanglam.gov.vn node run-ocr-batch-compare.js
 */
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

/** Nạp `.env` ở gốc repo. Biến đã có sẵn trong môi trường luôn thắng — đó là cách ghi đè có chủ đích. */
function napDotEnv() {
  let noiDung;
  try {
    noiDung = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
  } catch {
    return;
  }
  for (const dong of noiDung.split(/\r?\n/)) {
    const s = dong.trim();
    if (!s || s.startsWith('#')) continue;
    const m = s.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    if (process.env[m[1]] !== undefined) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}

/**
 * Trả về base URL đã chuẩn hoá, hoặc NÉM LỖI nếu chưa cấu hình.
 * Ném lỗi chứ không cảnh báo rồi chạy tiếp: chạy tiếp mà không biết đang bắn vào hệ nào là đúng
 * cái rủi ro đoạn chú thích trên nói tới.
 */
function layBaseUrl() {
  napDotEnv();
  const raw = String(process.env.LUMINA_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!raw) {
    throw new Error(
      'Thiếu LUMINA_BASE_URL. Có nhiều hệ Lumina khác nhau nên script KHÔNG tự chọn hệ nào.\n' +
        '  Cách 1 — ghi vào .env ở gốc repo (đã .gitignore):  LUMINA_BASE_URL=https://...\n' +
        '  Cách 2 — truyền kèm lệnh:  LUMINA_BASE_URL=https://... node <script>.js'
    );
  }
  if (!/^https?:\/\//i.test(raw)) {
    throw new Error(`LUMINA_BASE_URL phải bắt đầu bằng http:// hoặc https:// — đang nhận: ${raw}`);
  }
  return raw;
}

module.exports = { layBaseUrl, napDotEnv, REPO_ROOT };
