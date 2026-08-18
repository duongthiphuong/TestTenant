'use strict';
/**
 * Địa chỉ hệ thống Lumina cần test. Một chỗ duy nhất — mọi script Lumina đều gọi vào đây.
 *
 * Mặc định là `lumina.qctechnology.vn` (QA chốt 2026-08-18).
 *
 * ⚠ CÓ NHIỀU HỆ LUMINA chạy song song, cùng mã nguồn nhưng KHÁC dữ liệu và khác cả sơ đồ route:
 * `ai.quanglam.gov.vn` vẫn dùng `/portal/thu-muc`, còn `lumina.qctechnology.vn` đã bỏ tiền tố
 * `/portal`. Nên trước khi tin một con số nào, kiểm lại dòng `[A/B] run ... · <URL>` ở đầu log
 * xem nó bắn vào hệ nào — chạy nhầm hệ không làm script chết, nó chỉ làm báo cáo sai.
 *
 * Đổi hệ mà không sửa file: đặt `LUMINA_BASE_URL` trong `.env` ở gốc repo (đã `.gitignore`),
 * hoặc truyền kèm lệnh:
 *
 *   LUMINA_BASE_URL=https://ai.quanglam.gov.vn node run-ocr-batch-compare.js
 */
const MAC_DINH = 'https://lumina.qctechnology.vn';
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');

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

/** Trả về base URL đã chuẩn hoá. `LUMINA_BASE_URL` (env hoặc `.env`) ghi đè mặc định. */
function layBaseUrl() {
  napDotEnv();
  const raw = String(process.env.LUMINA_BASE_URL || MAC_DINH).trim().replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(raw)) {
    throw new Error(`LUMINA_BASE_URL phải bắt đầu bằng http:// hoặc https:// — đang nhận: ${raw}`);
  }
  return raw;
}

module.exports = { layBaseUrl, napDotEnv, REPO_ROOT };
