'use strict';
// ĐÂY LÀ CODE (tầng 2) — không phải kịch bản. Mỗi ID (vd `PQ-03.1`) là bản DỊCH SANG CODE của
// đúng case cùng ID trong tầng 1 (văn bản, người đọc): ../../testcase/testcase.md
// KHÔNG PHẢI mọi case ở file đó đều có mặt ở đây — thiếu thì phải test tay theo file gốc.
// Xem bảng coverage: ../../tai-lieu/nghiep-vu.md §5. Nhóm INT/RPT nằm ở ../../../qa/engine/.
//
// Case chia theo nhóm để dễ tìm và dễ review; file này chỉ gom lại và ÁP THỨ TỰ CHẠY.

const CASES = [
  ...require('./pq-01'),
  ...require('./pq-03'),
  ...require('./pq-04'),
  ...require('./pq-05'),
  ...require('./pq-06'),
];

/**
 * Thứ tự chạy — cố ý KHÁC thứ tự nhóm.
 *
 * Giữ đúng thứ tự của bản trước khi tách file (2026-08-11) để báo cáo `ket-qua/RESULT.md`
 * không đảo dòng giữa hai lượt chạy: đảo dòng làm `git diff` của báo cáo đầy nhiễu, và người
 * đọc tưởng có thay đổi thật trong khi chỉ là đổi thứ tự.
 *
 * Thêm case mới thì thêm ID vào cuối danh sách này. Case không có tên trong đây vẫn chạy,
 * nhưng bị đẩy xuống cuối — và cảnh báo bên dưới sẽ nhắc.
 */
const THU_TU = [
  'PQ-05.6', 'PQ-04.3', 'PQ-05.5', 'PQ-05.7', 'PQ-05.8', 'PQ-01.2', 'PQ-05.9',
  'PQ-05.11', 'PQ-05.12', 'PQ-03.1', 'PQ-03.2', 'PQ-03.4', 'PQ-03.5', 'PQ-01.6',
  'PQ-01.7', 'PQ-06.9', 'PQ-06.4', 'PQ-06.7', 'PQ-06.8', 'PQ-06.10', 'PQ-06.5',
];

// ID trùng nhau giữa hai file nhóm là lỗi im lặng: case sau ghi đè case trước trong báo cáo
// mà không ai biết. Phát hiện ngay lúc nạp, đừng để tới lúc đọc kết quả.
const trung = CASES.map((c) => c.id).filter((id, i, ds) => ds.indexOf(id) !== i);
if (trung.length) throw new Error(`cases/: ID bị trùng giữa các file nhóm: ${[...new Set(trung)].join(', ')}`);

const chuaXepThuTu = CASES.filter((c) => !THU_TU.includes(c.id)).map((c) => c.id);
if (chuaXepThuTu.length) {
  console.warn(`⚠  ${chuaXepThuTu.length} case chưa có trong THU_TU của cases/index.js, sẽ chạy cuối: ${chuaXepThuTu.join(', ')}`);
}

const hang = (id) => { const i = THU_TU.indexOf(id); return i < 0 ? THU_TU.length : i; };

module.exports = [...CASES].sort((a, b) => hang(a.id) - hang(b.id));
