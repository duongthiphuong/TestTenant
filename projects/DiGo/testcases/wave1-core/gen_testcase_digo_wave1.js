'use strict';
/**
 * Gen Excel TC — DiGo Wave 1
 * node projects/DiGo/testcases/wave1-core/gen_testcase_digo_wave1.js
 */
const path = require('path');
const fs = require('fs');
const ExcelJS = require(path.join(process.env.TEMP || '/tmp', 'hkg-exceljs', 'node_modules', 'exceljs'));

const OUT_DIR = __dirname;
// DATE = ngày TẠO FILE lần đầu (2026-08-22), KHÔNG phải ngày sửa gần nhất — cố tình giữ nguyên
// để không phải đổi tên file + mọi chỗ trỏ tới nó (testproject.yml, README, blueprint, questions).
// Lịch sử cập nhật thật xem ở đầu blueprint_digo-wave1_20260822.md và UI-PROBE_20260827.md.
const DATE = '20260822';
const OUTPUT_PATH = path.join(OUT_DIR, `testcase_digo-wave1_${DATE}.xlsx`);

const COLS = [
  { header: 'ID', key: 'id', width: 14 },
  { header: 'Tên Test Case', key: 'caseName', width: 52 },
  { header: 'Độ ưu tiên', key: 'priority', width: 10 },
  { header: 'Điều kiện tiên quyết', key: 'prerequisites', width: 42 },
  { header: 'Các bước thực hiện', key: 'steps', width: 55 },
  { header: 'Kết quả mong đợi', key: 'expectedResult', width: 55 },
  { header: 'Kết quả Dev', key: 'resultDev', width: 12 },
  { header: 'Kết quả Stg', key: 'resultStg', width: 12 },
];

const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const MODULE_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
const WHITE_FONT = { color: { argb: 'FFFFFFFF' }, bold: true };
const WRAP_TOP = { wrapText: true, vertical: 'top' };

function tc(group, id, caseName, priority, prerequisites, steps, expectedResult) {
  return { group, id, caseName, priority, prerequisites, steps, expectedResult };
}

const PRE =
  '- Áp ràng buộc chung Wave 1 (README §6 + §11: D-03 · D-09 · Q-DIGO-02 · Q-DIGO-04)\n' +
  '- Doc base chưa đủ chi tiết (D-09): expected ghi đúng UI quan sát được; không bịa chuỗi/trạng thái';

const PRE_CREATE =
  PRE +
  '\n- Dữ liệu tạo: tiền tố QA-AUTOTEST; ★ ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41';

function depBlocked(...ids) {
  return ids.map((id) => `- Nếu ${id} Failed/Blocked → TC này ghi Blocked, KHÔNG ghi Failed (E-05)`).join('\n');
}

const TEST_CASES = [
  tc(
    'UC-01 Đăng nhập / vào hệ › [EP] Đăng nhập',
    'DIGO_W1_01',
    '[Both] Đăng nhập thành công với tài khoản hợp lệ (alias admin_A hoặc đúng vai)',
    'High',
    PRE + '\n- Tài khoản theo account.md (alias)\n- Nền tảng: Web và App',
    '1. Mở màn Đăng nhập (Web hoặc App)\n2. Nhập tài khoản hợp lệ\n3. Nhập mật khẩu đúng\n4. Nhấn Đăng nhập',
    '4. Vào được màn chính / bảng điều hành / trang chủ theo vai trò.\nEvidence: ảnh màn sau login (che PII nếu có).'
  ),
  tc(
    'UC-01 Đăng nhập / vào hệ › [EG] Âm tính',
    'DIGO_W1_02',
    '[Both] Đăng nhập thất bại khi mật khẩu sai',
    'Medium',
    PRE + '\n- Biết một tài khoản tồn tại',
    '1. Mở Đăng nhập\n2. Nhập tài khoản đúng\n3. Nhập mật khẩu sai\n4. Nhấn Đăng nhập\n5. Chép nguyên văn thông báo UI vào evidence',
    '4. Không vào hệ.\n5. Có thông báo/validation — ghi đúng chuỗi UI (không bịa trước khi chạy).'
  ),
  tc(
    'UC-01 Đăng nhập / vào hệ › [EG] Âm tính',
    'DIGO_W1_03',
    '[Both] Đăng nhập thất bại khi tài khoản không tồn tại',
    'Medium',
    PRE + '\n- Email/user đúng định dạng, chưa tạo trên hệ (vd qa-autotest-khong-ton-tai@example.com)',
    '1. Mở Đăng nhập\n2. Nhập tài khoản không tồn tại\n3. Nhập mật khẩu bất kỳ\n4. Nhấn Đăng nhập\n5. Chép thông báo UI',
    '4. Không vào hệ.\n5. Có thông báo lỗi — ghi đúng chuỗi UI.'
  ),
  tc(
    'UC-01 Đăng nhập / vào hệ › [EG] Âm tính',
    'DIGO_W1_04',
    '[Both] Đăng nhập thất bại khi email/tài khoản sai định dạng',
    'Low',
    PRE + '\n- Chuỗi không hợp lệ: thiếu ký tự @',
    '1. Mở Đăng nhập\n2. Nhập \"qa-autotest-sai-email\" (thiếu @)\n3. Nhập mật khẩu bất kỳ\n4. Nhấn Đăng nhập\n5. Chép validation UI',
    '4. Không vào hệ.\n5. Có validation/thông báo — ghi đúng chuỗi UI.'
  ),
  tc(
    'UC-02 Gửi thông báo xã → thôn › [EP] Gửi / nhận',
    'DIGO_W1_05',
    '[Web] Công chức xã soạn và gửi thông báo tới một thôn (QA-AUTOTEST)',
    'High',
    PRE_CREATE + '\n- Web · vai xã\n- Có ít nhất 1 thôn để chọn',
    '1. Mở Gửi thông báo\n2. Soạn tiêu đề/nội dung: QA-AUTOTEST thông báo …\n3. Chọn đúng 1 thôn nhận\n4. Gửi\n5. Chụp xác nhận gửi',
    '4. Thông báo QA-AUTOTEST xuất hiện trong danh sách đã gửi, chép nguyên văn trạng thái UI.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-02 Gửi thông báo xã → thôn › [EP] Gửi / nhận',
    'DIGO_W1_06',
    '[App] Cán bộ thôn nhận và mở thông báo QA-AUTOTEST từ xã',
    'High',
    PRE +
      '\n- App · vai thôn thuộc thôn đã được gửi ở W1_05\n' +
      depBlocked('W1_05'),
    '1. Đăng nhập App thôn\n2. Mở hộp thông báo / danh sách nhận\n3. Tìm QA-AUTOTEST thông báo…\n4. Mở chi tiết',
    '3–4. Thấy thông báo đúng thôn; mở được nội dung khớp phần đã gửi (đối chiếu nhật ký W1_05).'
  ),
  tc(
    'UC-02 Gửi thông báo xã → thôn › [EG] Validation',
    'DIGO_W1_07',
    '[Web] Không gửi được thông báo khi thiếu thôn nhận (giữ tiêu đề QA-AUTOTEST)',
    'Medium',
    PRE_CREATE + '\n- Web · form gửi thông báo',
    '1. Mở Gửi thông báo\n2. Nhập tiêu đề \"QA-AUTOTEST thiếu thôn nhận\", để trống ô chọn thôn nhận\n3. Nhấn Gửi\n4. Chép validation UI',
    '3. Không gửi thành công.\n4. Có chỉ báo field bắt buộc / thông báo — ghi đúng UI.\nNếu UI cho gửi: Passed + ghi chú hành vi, và ghi ID bản ghi vào nhật ký cleanup (★ dọn ở W1_40).'
  ),
  tc(
    'UC-02 Gửi thông báo xã → thôn › [EG] Validation',
    'DIGO_W1_07B',
    '[Web] Không gửi được thông báo khi thiếu nội dung (chỉ chạy sau khi có API cleanup — Q5)',
    'Medium',
    PRE +
      '\n- Web · form gửi thông báo\n- Chưa có API/doc cleanup → Blocked (không tạo bản ghi không có tiền tố QA-AUTOTEST trên hệ có dữ liệu thật)',
    '1. Mở Gửi thông báo\n2. Chọn thôn nhận, để trống nội dung\n3. Nhấn Gửi\n4. Chép validation UI',
    '3. Không gửi thành công + validation.\nNếu UI cho gửi trống: chỉ chạy khi đã có API cleanup; ghi ID vào nhật ký cleanup.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [EP] Giao việc',
    'DIGO_W1_08',
    '[Web] Xã giao nhiệm vụ tới đúng 2 thôn (thôn_A + thôn_B) — tiêu đề QA-AUTOTEST',
    'High',
    PRE_CREATE +
      '\n- Web · vai xã\n- Chọn ĐÚNG 2 thôn nhận: thôn_A và thôn_B — LẤY TÊN THẬT từ combobox "Đơn vị thực hiện" ngay tại màn đang chạy (Q-DIGO-19: 3 màn khác nhau trên build đang ra 3 danh sách thôn không trùng nhau — cấm dùng tên thôn lấy từ màn khác hoặc từ tài liệu cũ); ghi tên vào nhật ký\n- Hạn hoàn thành trong tương lai (không assert ngưỡng tờ trình)\n- Thiếu account thôn thứ hai → Blocked (Q-DIGO-04), không hạ xuống 1 thôn',
    '1. Mở Tạo Nhiệm vụ (bước 1/4 Thông tin cơ bản): chọn Độ ưu tiên (vd Cảnh báo), nhập Tiêu đề "QA-AUTOTEST nhiệm vụ …", nhập Nội dung, bấm Tiếp tục\n2. Bước 2/4 Thông tin & Đính kèm: giữ nguyên mặc định, ghi lại trạng thái toggle "Xã xác nhận" đang bật hay tắt, Tiếp tục\n3. Bước 3/4 Đơn vị thực hiện: chọn "Chọn thôn/tổ" (KHÔNG chọn Toàn xã), tick đúng thôn_A và thôn_B theo tên lấy từ chính combobox này, Tiếp tục\n4. Bước 4/4: bấm Phát hành\n5. Chép nguyên văn mã nhiệm vụ (dạng NV_…) + trạng thái hiển thị phía xã\n6. Mở tab "Quá trình thực hiện", chép nguyên văn trạng thái từng thôn\n7. Ghi mã/tiêu đề + đúng tên thôn_A/thôn_B (lấy ở bước 3) vào nhật ký cleanup',
    '4–6. Nhiệm vụ tạo/phát hành thành công, có mã dạng NV_ddMMyyyy_HHmmss. Trạng thái đã xác nhận trên chính build này (D-19 + UI-PROBE_20260827.md, xã Hữu Lễ): xã thấy đúng chữ "Đã phát hành"; MỖI thôn trong 2 thôn đã chọn thấy đúng chữ "Chưa nhận". Nhãn khác chữ nhưng rõ ràng cùng nghĩa → vẫn Passed, ghi biến thể vào nhật ký; thiếu 1 trong 2 thôn hoặc không sinh mã = Failed.\n7. Nhật ký có mã + tiêu đề + đúng tên thôn_A/thôn_B lấy từ combobox (không lấy từ màn khác — Q-DIGO-19) để case sau đối chiếu.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Đã nhận',
    'DIGO_W1_09',
    '[App] Chỉ thôn_A xác nhận đã nhận nhiệm vụ QA-AUTOTEST (thôn_B không thao tác)',
    'High',
    PRE +
      '\n- App · thôn_A được giao ở W1_08\n- thôn_B KHÔNG bấm Đã nhận\n' +
      depBlocked('W1_08'),
    '1. Đăng nhập App thôn_A\n2. Mở QA-AUTOTEST nhiệm vụ…\n3. Bấm Đã nhận (hoặc control tương đương)\n4. Quan sát trạng thái',
    '3–4. Trạng thái thôn_A chuyển sang đã nhận theo UI (ghi đúng chữ).'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [EP] Cập nhật kết quả',
    'DIGO_W1_10',
    '[App] Thôn cập nhật kết quả nhiệm vụ kèm ảnh — xã phải thấy ảnh',
    'High',
    PRE +
      '\n- App · thôn_A · nhiệm vụ đã nhận\n- Dùng ảnh test tĩnh từ shared/ (không mặt người, không giấy tờ, không biển số). Không dùng ảnh chụp người thật — không có ngoại lệ (D-03)\n' +
      depBlocked('W1_09'),
    '1. Mở nhiệm vụ QA-AUTOTEST trên App thôn_A\n2. Cập nhật kết quả / báo cáo thực hiện\n3. Đính ảnh minh chứng\n4. Gửi/lưu\n5. Đăng nhập Web vai xã, mở cùng nhiệm vụ',
    '4. Trên App thôn: nhiệm vụ hiển thị kết quả vừa nhập + ảnh mở xem được (không lỗi tải).\n5. Phía xã thấy ĐÚNG số ảnh đã đính và nội dung kết quả khớp nhật ký. Thiếu ảnh ở phía xã = Failed.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Hoàn thành',
    'DIGO_W1_11',
    '[Web] Xã xác nhận hoàn thành nhiệm vụ QA-AUTOTEST',
    'High',
    PRE + '\n- Web · nhiệm vụ thôn đã cập nhật kết quả (W1_10)\n' + depBlocked('W1_10'),
    '1. Mở nhiệm vụ QA-AUTOTEST phía xã\n2. Kiểm tra kết quả/ảnh thôn gửi\n3. Xác nhận hoàn thành\n4. Quan sát trạng thái cuối',
    '3–4. Nhiệm vụ ở trạng thái hoàn thành theo UI (ghi đúng chữ).'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [EG] Theo dõi nhận',
    'DIGO_W1_12',
    '[Web] Xã phân biệt thôn_A đã nhận / thôn_B chưa nhận trên nhiệm vụ W1_08',
    'High',
    PRE +
      '\n- Web\n- W1_08 gửi thôn_A + thôn_B; W1_09 chỉ thôn_A bấm Đã nhận\n' +
      depBlocked('W1_08', 'W1_09'),
    '1. Mở chi tiết nhiệm vụ QA-AUTOTEST / báo cáo nhận\n2. Đọc danh sách thôn đã nhận vs chưa nhận\n3. Đối chiếu với nhật ký (thôn_A / thôn_B)\n4. Chụp evidence (che vùng PII TRƯỚC khi lưu ảnh — D-03)',
    '2–3. Danh sách \"đã nhận\" chứa thôn_A và KHÔNG chứa thôn_B; danh sách \"chưa nhận\" chứa thôn_B và KHÔNG chứa thôn_A. Sai một trong hai chiều = Failed.\nThiếu control → Blocked + ảnh.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Chuyển ✗',
    'DIGO_W1_48',
    '[Web] Xã bấm xác nhận hoàn thành khi thôn chưa cập nhật kết quả',
    'Medium',
    PRE +
      '\n- Web · nhiệm vụ W1_08 đã giao; thôn_A đã nhận (W1_09) nhưng CHƯA cập nhật kết quả (bỏ qua W1_10)\n' +
      depBlocked('W1_08', 'W1_09'),
    '1. Mở nhiệm vụ QA-AUTOTEST phía xã\n2. Thử xác nhận hoàn thành\n3. Chép nguyên văn thông báo/trạng thái UI',
    '3. Ghi lại hệ CHẶN hay CHO PHÉP + chép nguyên văn chuỗi UI. Khối sàn: không màn trắng, không lỗi hệ thống, trạng thái sau thao tác đọc được và nhất quán giữa Web và App (lệch = Failed).'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Chuyển ✗',
    'DIGO_W1_49',
    '[App] Thôn cập nhật kết quả khi chưa bấm Đã nhận',
    'Medium',
    PRE +
      '\n- App · thôn_B · nhiệm vụ W1_08 đã giao nhưng thôn_B CHƯA bấm Đã nhận\n' +
      depBlocked('W1_08'),
    '1. Mở nhiệm vụ QA-AUTOTEST trên App thôn_B\n2. Thử cập nhật kết quả / đính ảnh\n3. Chép nguyên văn thông báo/trạng thái UI',
    '3. Ghi lại hệ CHẶN hay CHO PHÉP + chép nguyên văn chuỗi UI. Khối sàn: không màn trắng, không lỗi hệ thống, trạng thái sau thao tác đọc được.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Từ chối',
    'DIGO_W1_70',
    '[App] Thôn từ chối nhiệm vụ QA-AUTOTEST đã giao (D-19)',
    'High',
    PRE +
      '\n- App · vai thôn_B được giao ở W1_08 (KHÔNG dùng thôn_A — thôn_A đã "Đã nhận" từ W1_09, dùng thôn_B để không đụng trạng thái case khác)\n- Chạy SAU W1_12 và W1_49 (đảm bảo thôn_B trước case này vẫn ở "Chưa nhận")\n- Q-DIGO-04: hiện CHỈ có account admin xã (account.md) — CHƯA có account vai thôn\n' +
      depBlocked('W1_08', 'W1_12', 'W1_49') +
      '\n- Thiếu account vai thôn → Blocked ngay (cause: ACCOUNT), KHÔNG đoán hành vi/nhãn nút',
    '1. Đăng nhập App vai thôn_B được giao ở W1_08\n2. Mở nhiệm vụ QA-AUTOTEST…\n3. Tìm nút từ chối — kiểm cả màn danh sách nhiệm vụ lẫn màn chi tiết; không thấy ở đâu thì chụp cả hai màn\n4. Nếu có: chép nguyên văn nhãn nút, bấm, xác nhận nếu có hộp thoại\n5. Quan sát trạng thái nhiệm vụ sau từ chối — cả phía App thôn_B lẫn Web xã (mở tab "Quá trình thực hiện")',
    '3. Không tìm thấy nút từ chối ở cả hai màn → Blocked (mâu thuẫn D-19, cần hỏi BA — KHÔNG ghi Failed vì có thể chỉ chưa lên UI).\n4–5. Có nút và bấm được: ghi đúng nguyên văn nhãn nút + trạng thái sau đó. Khối sàn: không màn trắng, không lỗi hệ thống, trạng thái đọc được và nhất quán giữa App và Web.\nPhía Web xã: dòng thôn_B trong "Quá trình thực hiện" PHẢI đổi khác "Chưa nhận" (không được im lặng giữ nguyên như chưa có gì xảy ra) — KHÔNG được mượn nguyên nhãn "Đã thu hồi" (đó là hành động của xã, không phải của thôn; trùng nhãn ở đây là Failed trừ khi UI probe sau xác nhận sản phẩm cố ý dùng chung nhãn).\nBấm nút nhưng trạng thái không đổi ở cả hai phía = Failed.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Thu hồi/Sửa',
    'DIGO_W1_71',
    '[Web] Xã sửa nội dung, thu hồi rồi gửi lại nhiệm vụ QA-AUTOTEST đã phát hành (D-19)',
    'Medium',
    PRE_CREATE +
      '\n- Web · vai xã\n- Tiêu đề riêng "QA-AUTOTEST-W71 …" (KHÔNG trùng tiền tố W1_08) để không lẫn bản ghi với case khác khi đối chiếu nhật ký cleanup\n- Nhiệm vụ QA-AUTOTEST-W71 mới phát hành, chưa thôn nào bấm Đã nhận\n- Ghi chú môi trường đã biết (UI probe 2026-08-27): nút Xóa ở danh sách VẪN khoá kể cả sau khi thu hồi — không xoá được qua UI, "Đã thu hồi" coi như điểm dừng chấp nhận được cho dữ liệu QA-AUTOTEST-W71. Bước 8 dưới đây chỉ để XÁC NHẬN LẠI đúng giới hạn này trên bản ghi mới, không phải đi tìm cách xoá.',
    '1. Tạo nhiệm vụ tiêu đề "QA-AUTOTEST-W71 thu hồi sửa", nội dung "bản gốc", bấm Phát hành\n2. Chép nguyên văn trạng thái ban đầu (mã NV_…, trạng thái)\n3. Mở lại ở chế độ Sửa, đổi nội dung thành "bản gốc — đã sửa lần 1", bấm "Lưu"\n4. Chép nguyên văn trạng thái ngay sau "Lưu" (không suy luận, chỉ chép)\n5. Mở lại, bấm "Thu hồi", chép trạng thái sau đó + kiểm nút "Thu hồi" còn hiển thị ở màn Sửa không\n6. Kiểm phía App thôn được giao: còn bấm Đã nhận / cập nhật kết quả được không\n7. Tạo nhiệm vụ QA-AUTOTEST mới (không sửa lại bản đã thu hồi — kiểm xem UI có đường "gửi lại" bản đã thu hồi hay bắt buộc tạo mới), nội dung "bản gốc — đã sửa lần 2", Phát hành\n8. Ở danh sách, mở menu "..." của bản ghi đã thu hồi (bước 5) — kiểm mục "Xóa" khoá hay mở',
    '2. Trạng thái ban đầu tham chiếu (D-19 + UI-PROBE_20260827.md): "Đã phát hành".\n4. Ghi nguyên văn trạng thái sau "Lưu" — đây là số đo, KHÔNG tự chấm Failed nếu khác kỳ vọng (UI probe 2026-08-27 chưa từng bấm "Lưu", nên chưa có tham chiếu xác nhận; nếu trạng thái đổi thành thu hồi ngay sau Lưu thì đó LÀ phát hiện đáng ghi câu hỏi, không phải lỗi tự suy ra).\n5. Sau "Thu hồi": trạng thái đổi thành "Đã thu hồi" (đã xác nhận qua UI probe cùng ngày, build hiện tại — copy mù nếu build đổi là sai); nút "Thu hồi" biến mất khỏi màn Sửa (hành động một chiều).\n6. Phía thôn: KHÔNG còn thao tác được (Đã nhận/cập nhật) trên nhiệm vụ đã thu hồi — còn thao tác được = Failed (thu hồi phải chặn thao tác tiếp, không chỉ đổi nhãn).\n7. Có đường "gửi lại" ngay trên bản đã thu hồi: nội dung bản mới phải là "đã sửa lần 2", không lẫn nội dung cũ. Không có đường gửi lại (chỉ tạo được nhiệm vụ hoàn toàn mới) → ghi nhận quan sát, KHÔNG chấm Failed — D-19 chỉ chốt "được sửa và gửi lại", chưa chốt cơ chế UI cụ thể.\n8. Mục "Xóa" vẫn khoá = khớp giới hạn đã biết, ghi nhận Passed (đo lại đúng giới hạn). Mục "Xóa" ĐÃ mở khoá = phát hiện mới, đáng báo (hành vi hệ thống đổi so với UI probe) — không phải Failed của case này, ghi chú vào nhật ký để cập nhật UI-PROBE.\n★ Ghi ID/tiêu đề (cả bản lần 1 và lần 2 nếu tạo mới) vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Quá hạn',
    'DIGO_W1_72',
    '[Web] Nhiệm vụ quá hạn — trạng thái KHÔNG đổi thành "Quá hạn", chỉ có cảnh báo (D-19)',
    'Medium',
    PRE_CREATE +
      '\n- Web · vai xã\n- Tạo nhiệm vụ QA-AUTOTEST với Ngày hết hạn đặt trong quá khứ gần (nếu UI cho phép) hoặc chờ tới khi hạn đã đặt trôi qua\n- Thôn nhận KHÔNG thao tác gì (giữ "Chưa nhận")',
    '1. Tạo nhiệm vụ QA-AUTOTEST, đặt Ngày hết hạn đã/sắp qua\n2. Chờ tới sau thời điểm hết hạn (hoặc dùng hạn đã ở quá khứ nếu UI cho tạo)\n3. Mở lại nhiệm vụ, chép nguyên văn: (a) trường "Trạng thái" của nhiệm vụ, (b) trạng thái từng thôn trong "Quá trình thực hiện"\n4. Tìm dấu hiệu cảnh báo quá hạn riêng (icon, màu, nhãn "Quá hạn"/"Trễ hạn"…) — chép nguyên văn nếu có',
    '3. Theo D-19: trạng thái nhiệm vụ/thôn VẪN là trạng thái xử lý bình thường ("Đã phát hành"/"Chưa nhận" hoặc tương đương) — KHÔNG có giá trị trạng thái riêng tên "Quá hạn". Đổi hẳn thành một giá trị enum mới tên "Quá hạn" = Failed (mâu thuẫn D-19).\n4. Có thể có dấu hiệu cảnh báo (badge/màu/icon) tách biệt khỏi trường trạng thái chính — ghi nhận có/không, không chấm Pass/Fail riêng phần này (spec không cho biết dấu hiệu cụ thể — tránh bịa, K-01). Không thấy dấu hiệu nào = ghi nhận "không thấy", không phải Failed.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Thu hồi/Sửa',
    'DIGO_W1_73',
    '[Web] Xã thu hồi nhiệm vụ QA-AUTOTEST sau khi thôn đã cập nhật kết quả',
    'Medium',
    PRE +
      '\n- Web · vai xã\n- Nhiệm vụ QA-AUTOTEST riêng (không dùng lại nhiệm vụ của W1_10) đã lặp lại chuỗi giao → nhận → cập nhật kết quả + ảnh từ thôn_A, theo đúng W1_08→W1_10\n' +
      depBlocked('W1_10'),
    '1. Chuẩn bị nhiệm vụ QA-AUTOTEST riêng đã có kết quả + ảnh từ thôn (lặp lại W1_08→W1_10)\n2. Phía xã, mở nhiệm vụ ở chế độ Sửa, bấm "Thu hồi"\n3. Mở lại App phía thôn đã nộp kết quả — kiểm kết quả/ảnh đã nộp còn hiển thị được không\n4. Kiểm phía Web xã — kết quả/ảnh thôn đã gửi có còn đọc lại được không',
    '2. Trạng thái đổi thành "Đã thu hồi" (như W1_71).\n3–4. Kết quả/ảnh thôn đã gửi TRƯỚC KHI thu hồi phải còn nguyên, đọc lại được cả hai phía — thu hồi không được xoá minh chứng đã nộp (đây là hồ sơ, không phải nháp). Mất kết quả/ảnh sau thu hồi = Failed.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [ST] Chuyển ✗',
    'DIGO_W1_74',
    '[Web] Xã bấm "Xác nhận hoàn thành" khi thôn còn "Chưa nhận" (chưa thao tác gì)',
    'Medium',
    PRE_CREATE +
      '\n- Web · vai xã\n- Nhiệm vụ QA-AUTOTEST vừa phát hành, thôn nhận CHƯA thao tác gì (đang "Chưa nhận") — UI probe 2026-08-27 quan sát thấy nút "Xác nhận hoàn thành" hiển thị VÀ bấm được ngay ở trạng thái này, chưa rõ hệ chặn hay cho qua',
    '1. Mở nhiệm vụ QA-AUTOTEST phía xã, mở tab "Quá trình thực hiện", xác nhận thôn đang "Chưa nhận"\n2. Bấm "Xác nhận hoàn thành"\n3. Chép nguyên văn thông báo/trạng thái sau thao tác',
    '2–3. Ghi lại hệ CHẶN (có validation/thông báo không cho xác nhận khi chưa có gì) hay CHO PHÉP (chuyển thẳng sang hoàn thành dù thôn chưa làm gì) + chép nguyên văn chuỗi UI. Khối sàn: không màn trắng, không lỗi hệ thống. D-19 không nói rõ trường hợp này — không tự chấm Pass/Fail theo suy luận, chỉ ghi nhận hành vi quan sát được.'
  ),
  tc(
    'UC-03 Giao nhiệm vụ xã → thôn › [EG] Nhắc nhở',
    'DIGO_W1_75',
    '[Web] Xã bấm "Nhắc nhở thực hiện" nhiều lần liên tiếp — không gửi trùng/spam',
    'Low',
    PRE + '\n- Web · vai xã\n- Nhiệm vụ W1_08 đã giao, thôn còn "Chưa nhận"\n' + depBlocked('W1_08'),
    '1. Mở nhiệm vụ QA-AUTOTEST phía xã\n2. Bấm "Nhắc nhở thực hiện"\n3. Bấm lại lần 2 ngay sau đó (trong vài giây)\n4. Quan sát UI: có chặn bấm liên tiếp không (nút disable/cooldown/toast), chép nguyên văn nếu có',
    '2. Có xác nhận đã gửi nhắc nhở (toast/thông báo) — chép nguyên văn.\n3–4. Bấm liên tiếp: hệ có cơ chế chặn spam (disable nút, cooldown, hoặc thông báo "đã nhắc gần đây") — ghi nhận có/không. Không thấy cơ chế nào thì ghi nhận quan sát, không tự chấm Failed (spec không định nghĩa ngưỡng — tránh bịa, K-01). Ứng dụng crash/lỗi hệ thống khi bấm nhanh = Failed.'
  ),
  tc(
    'UC-04 Phản ánh hiện trường › [EP] Gửi từ thôn',
    'DIGO_W1_13',
    '[App] Thôn gửi phản ánh nhanh hiện trường kèm ảnh và định vị (D-11)',
    'High',
    PRE_CREATE +
      '\n- App · quyền vị trí bật (hoặc ghi nếu máy từ chối quyền)\n- Máy ĐANG có mạng (offline = UC-06)\n- Tiêu đề/mô tả: QA-AUTOTEST hiện trường …',
    '1. Mở Phản ánh nhanh hiện trường\n2. Chụp/chọn ảnh test tĩnh (shared/)\n3. Chọn loại vụ việc (ghi đúng tên UI)\n4. Gửi\n5. Ghi nhật ký: có/không thấy toạ độ; ghi ID/tiêu đề cleanup',
    '4. Phản ánh QA-AUTOTEST xuất hiện trong danh sách đã gửi của App kèm thời gian. Nếu App báo chờ đồng bộ trong khi máy ĐANG có mạng = Failed (ghi evidence trạng thái mạng).\n5. Hệ gắn vị trí/thời gian theo UI — ghi nhận có/không; thiếu quyền GPS → Blocked phần định vị.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-04 Phản ánh hiện trường › [EP] Tiếp nhận xã',
    'DIGO_W1_14',
    '[Web] Xã thấy phản ánh QA-AUTOTEST trên danh sách tiếp nhận',
    'High',
    PRE + '\n- Web · W1_13 đã gửi (hoặc đã đồng bộ)\n' + depBlocked('W1_13'),
    '1. Mở Tiếp nhận phản ánh hiện trường\n2. Tìm QA-AUTOTEST hiện trường…\n3. Mở chi tiết',
    '2–3. Có bản ghi; thấy ảnh; thấy thông tin định vị/thời gian nếu hệ đã gắn.'
  ),
  tc(
    'UC-04 Phản ánh hiện trường › [EP] Xử lý',
    'DIGO_W1_15',
    '[Web] Xã chia việc / cập nhật xử lý phản ánh QA-AUTOTEST',
    'High',
    PRE + '\n- Web · phản ánh đang mở ở W1_14\n' + depBlocked('W1_14'),
    '1. Mở phản ánh QA-AUTOTEST\n2. Chia việc cho công chức / cập nhật tiến độ theo UI\n3. Lưu\n4. Ghi trạng thái sau lưu',
    '3. Cập nhật thành công; trạng thái/người xử lý đổi theo UI (ghi đúng chữ).'
  ),
  tc(
    'UC-04 Phản ánh hiện trường › [EG] Validation',
    'DIGO_W1_16',
    '[App] Gửi phản ánh thiếu ảnh — quan sát chặn nếu UI bắt buộc',
    'Medium',
    PRE + '\n- App · form phản ánh · điền loại vụ việc, bỏ trống ảnh',
    '1. Mở form phản ánh\n2. Chọn loại vụ việc, không đính ảnh\n3. Gửi\n4. Chép UI',
    '3–4. Nếu UI bắt buộc: không gửi được + validation.\nNếu UI cho gửi: Passed + ghi chú (không Fail vì đoán rule). Khối sàn: không 5xx, không màn trắng.'
  ),
  tc(
    'UC-04 Phản ánh hiện trường › [EG] Validation',
    'DIGO_W1_16B',
    '[App] Gửi phản ánh thiếu loại vụ việc — quan sát chặn nếu UI bắt buộc',
    'Medium',
    PRE + '\n- App · form phản ánh · có ảnh test tĩnh, bỏ trống loại vụ',
    '1. Mở form phản ánh\n2. Đính ảnh, không chọn loại vụ việc\n3. Gửi\n4. Chép UI',
    '3–4. Nếu UI bắt buộc: không gửi được + validation.\nNếu UI cho gửi: Passed + ghi chú. Khối sàn: không 5xx, không màn trắng.'
  ),
  tc(
    'UC-04 Phản ánh hiện trường › [EP] Bản đồ định vị',
    'DIGO_W1_17',
    '[Both] Xem vị trí phản ánh QA-AUTOTEST trên bản đồ địa bàn (D-11)',
    'High',
    PRE +
      '\n- Có phản ánh QA-AUTOTEST đã gắn vị trí (W1_13)\n' +
      depBlocked('W1_13') +
      '\n- Web ưu tiên; App nếu có bản đồ',
    '1. Mở Bản đồ địa bàn / chi tiết phản ánh có bản đồ\n2. Tìm điểm/vụ QA-AUTOTEST\n3. Chụp evidence (che vùng PII TRƯỚC khi lưu — D-03)',
    '2. Có điểm/marker hoặc toạ độ hiển thị liên kết phản ánh.\nThiếu bản đồ trên build → Blocked.'
  ),
  tc(
    'UC-05 Báo cáo định kỳ › [EP] Phát hành',
    'DIGO_W1_18',
    '[Web] Xã tạo cấu trúc / phát hành báo cáo gửi thôn_A + thôn_B (QA-AUTOTEST)',
    'High',
    PRE_CREATE +
      '\n- Web · Báo cáo / Tạo cấu trúc báo cáo\n- Gắn thôn_A và thôn_B; ghi vào nhật ký',
    '1. Mở Báo cáo → Tạo cấu trúc / phát hành\n2. Đặt tên QA-AUTOTEST báo cáo …\n3. Chọn thôn_A + thôn_B + thời hạn nếu có\n4. Phát hành/gửi\n5. Ghi ID/tiêu đề cleanup',
    '4. Báo cáo QA-AUTOTEST xuất hiện trong danh sách đã phát hành phía xã, cột thôn nhận = thôn_A và thôn_B, thời hạn = giá trị đã đặt; chép nguyên văn trạng thái UI. Phần thôn nhìn thấy: đo ở W1_19/W1_19B.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-05 Báo cáo định kỳ › [EP] Thôn nộp',
    'DIGO_W1_19',
    '[App] thôn_A điền và gửi báo cáo QA-AUTOTEST — số thăm dò = 3',
    'High',
    PRE_CREATE +
      '\n- App · thôn_A · có mẫu từ W1_18\n- Ghi baseline: chép nguyên văn chuỗi/toast thành công khi online (cho W1_22)\n' +
      depBlocked('W1_18'),
    '1. Mở Báo cáo định kỳ trên App thôn_A\n2. Chọn QA-AUTOTEST báo cáo…\n3. Điền số liệu thăm dò QA = 3 (ghi tên ô vào nhật ký)\n4. Gửi\n5. Ghi ID/tiêu đề + chuỗi thành công online vào nhật ký',
    '4. Báo cáo chuyển sang trạng thái đã gửi trên App (chép nguyên văn chữ UI); số 3 đọc lại đúng khi mở lại bản ghi. Máy đang có mạng mà vẫn ở hàng đợi = Failed.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-05 Báo cáo định kỳ › [EP] Thôn nộp',
    'DIGO_W1_19B',
    '[App] thôn_B điền và gửi báo cáo QA-AUTOTEST cùng mẫu — số thăm dò = 5',
    'High',
    PRE_CREATE + '\n- App · thôn_B · cùng mẫu W1_18\n' + depBlocked('W1_18'),
    '1. Mở Báo cáo định kỳ trên App thôn_B\n2. Chọn QA-AUTOTEST báo cáo…\n3. Điền số liệu thăm dò QA = 5\n4. Gửi\n5. Ghi ID/tiêu đề cleanup',
    '4. Gửi thành công; số 5 đọc lại đúng. Máy có mạng mà chờ đồng bộ = Failed.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-05 Báo cáo định kỳ › [EP] Cộng dồn',
    'DIGO_W1_20',
    '[Web] Xã nhận báo cáo — cộng dồn thôn_A=3 + thôn_B=5 = tổng 8',
    'High',
    PRE +
      '\n- Web · Bắt buộc ĐÚNG 2 thôn cùng mẫu đã nộp: thôn_A=3, thôn_B=5 (số thăm dò QA)\n- D-13: chỉ đối chiếu số nhật ký, không Pass/Fail theo «trong ngày»/«90%»\n' +
      depBlocked('W1_19', 'W1_19B'),
    '1. Mở Nhận báo cáo / bảng tổng hợp\n2. Đọc số liệu từng thôn và tổng\n3. Đối chiếu với nhật ký\n4. Evidence (che PII)',
    '2–3. Dòng thôn_A = 3, dòng thôn_B = 5, ô tổng = 8. Lệch bất kỳ ô nào = Failed. Chỉ có 1 thôn nộp = Blocked (chưa đo được cộng dồn). Thiếu chức năng cộng → Blocked.'
  ),
  tc(
    'UC-05 Báo cáo định kỳ › [EG] Validation',
    'DIGO_W1_21',
    '[App] Nộp báo cáo thiếu một field bắt buộc (*) — một field mỗi lượt',
    'Medium',
    PRE + '\n- App · form báo cáo có field *',
    '1. Mở form báo cáo, liệt kê toàn bộ field có dấu * vào nhật ký\n2. Để trống đúng 1 field * (ghi tên field)\n3. Gửi\n4. Chép UI',
    '3–4. Không gửi được + validation; ghi rõ TÊN field đã để trống. Nếu nhiều field *: chạy lặp một field mỗi lượt. Hoặc Passed + ghi chú nếu UI không bắt.'
  ),
  tc(
    'UC-06 Offline đồng bộ › [EP] Offline thao tác',
    'DIGO_W1_22',
    '[App] Khi mất mạng vẫn thao tác được nhưng chưa báo thành công (D-12)',
    'High',
    PRE +
      '\n- App · bật chế độ máy bay / tắt dữ liệu\n- Đã ghi baseline chuỗi/toast thành công khi ONLINE ở W1_19 (hoặc W1_13)\n- Thao tác: soạn phản ánh hoặc báo cáo QA-AUTOTEST offline …',
    '1. Tắt mạng\n2. Thực hiện gửi/lưu nội dung QA-AUTOTEST offline\n3. Quan sát thông báo UI (so với baseline online ở W1_19)\n4. Chụp evidence',
    '2–3. Vẫn thao tác được; UI KHÔNG báo thành công cuối cùng giống baseline online (đúng D-12).\nKhông giả lập được mất sóng → Blocked.'
  ),
  tc(
    'UC-06 Offline đồng bộ › [EP] Tự đồng bộ',
    'DIGO_W1_23',
    '[App] Khi có mạng lại — hệ tự đồng bộ trong 10 phút quan sát (D-12)',
    'High',
    PRE +
      '\n- Tiếp nối W1_22 · bật lại mạng\n- Không thao tác gửi lại thủ công\n' +
      depBlocked('W1_22'),
    '1. Bật mạng\n2. Bấm đồng hồ, quan sát tối đa 10 phút mà KHÔNG thao tác gửi lại\n3. Kiểm list đã có bản ghi QA-AUTOTEST offline\n4. Đối chiếu phía xã nếu có thể',
    '2–3. Ghi số đo: thời gian từ lúc có mạng tới lúc bản ghi lên hệ (chỉ báo số đo, không chấm đạt — D-13). Trong 10 phút không lên hệ và không có chỉ báo đang đồng bộ → Failed kèm số đo. Mất dữ liệu = Failed.'
  ),
  tc(
    'UC-06 Offline đồng bộ › [EG] Không trùng',
    'DIGO_W1_24',
    '[App] Sau đồng bộ không tạo bản ghi trùng từ cùng thao tác offline (D-12)',
    'High',
    PRE + '\n- Sau W1_23\n' + depBlocked('W1_23'),
    '1. Lọc/tìm theo tiêu đề QA-AUTOTEST offline\n2. Đếm số bản ghi\n3. Refresh / mở lại app, đếm lại',
    '2–3. Đúng 1 bản ghi (hoặc đúng số lần thao tác offline đã ghi nhật ký — không nhân đôi sau mỗi sync).'
  ),
  tc(
    'UC-06 Offline đồng bộ › [EP] Mất sóng giữa lúc soạn',
    'DIGO_W1_47',
    '[App] Mất sóng giữa lúc đang soạn báo cáo — nội dung không mất (D-12)',
    'High',
    PRE +
      '\n- App · báo cáo định kỳ hoặc phản ánh\n- Máy online lúc bắt đầu',
    '1. Mở form, điền khoảng 2/3 nội dung QA-AUTOTEST\n2. Tắt mạng giữa lúc soạn\n3. Điền tiếp phần còn lại\n4. Thoát màn / mở lại form',
    '4. Toàn bộ nội dung đã nhập trước và sau khi mất sóng còn nguyên trong form (đối chiếu từng ô với nhật ký). Mất bất kỳ ô nào = Failed.'
  ),
  tc(
    'UC-07 Cảnh báo khẩn › [EP] Phát từ xã',
    'DIGO_W1_25',
    '[Web] Xã phát cảnh báo khẩn cấp (QA-AUTOTEST) — cổng đồng ý trên hệ có dữ liệu thật',
    'High',
    PRE_CREATE +
      '\n- Web · Cảnh báo khẩn cấp\n- ⛔ CỔNG ĐỒNG Ý: phải có đồng ý QA/PO trong CHÍNH lượt chạy này trước khi phát (D-03)\n- Chỉ chọn thôn test đã được PO chỉ định; KHÔNG chọn \"toàn bộ thôn\"\n- Chỉ kênh in-app; KHÔNG bật SMS/loa (D-11 chưa chốt)\n- Chạy ngoài giờ hành chính; ghi giờ phát vào nhật ký',
    '1. Mở Cảnh báo khẩn cấp\n2. Soạn QA-AUTOTEST cảnh báo …\n3. Chọn phạm vi thôn test\n4. Phát hành\n5. Ghi kênh UI + ID cleanup',
    '4. Cảnh báo QA-AUTOTEST xuất hiện trong danh sách đã phát, phạm vi = đúng thôn đã chọn (không có thôn khác).\n5. Nhật ký ghi các kênh UI; SMS/loa ở trạng thái KHÔNG được bật.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-07 Cảnh báo khẩn › [EP] Thôn nhận',
    'DIGO_W1_26',
    '[App] Thôn nhận cảnh báo khẩn QA-AUTOTEST',
    'High',
    PRE + '\n- App · thôn trong phạm vi W1_25\n' + depBlocked('W1_25'),
    '1. Mở App thôn\n2. Tìm cảnh báo QA-AUTOTEST\n3. Mở chi tiết',
    '2–3. Nhận và mở được nội dung khớp nhật ký W1_25.'
  ),
  tc(
    'UC-07 Cảnh báo khẩn › [EP] Xác nhận triển khai',
    'DIGO_W1_27',
    '[App] Thôn xác nhận đã triển khai cảnh báo — xã thấy trạng thái nếu có màn tổng hợp',
    'Medium',
    PRE + '\n- App · đã mở cảnh báo W1_26\n' + depBlocked('W1_26'),
    '1. Trên cảnh báo, chọn xác nhận đã triển khai / báo nhanh\n2. Đính ảnh test tĩnh nếu UI có\n3. Gửi\n4. Mở Web vai xã, tìm màn tổng hợp cảnh báo',
    '3. Trên App thôn: cảnh báo chuyển sang trạng thái đã xác nhận triển khai (chép chữ UI); ảnh mở được.\n4. Nếu có màn tổng hợp: trạng thái thôn khớp bước 3 — lệch = Failed. Build chưa có màn tổng hợp: Blocked phần này + ảnh menu (không ghi Passed).'
  ),
  tc(
    'UC-08 Ý kiến / Zalo OA › [EP] Thôn gửi kiến nghị',
    'DIGO_W1_28',
    '[App] Thôn gửi kiến nghị / đề xuất (QA-AUTOTEST)',
    'High',
    PRE_CREATE + '\n- App · Sổ tay / Tiếp nhận kiến nghị / kênh kiến nghị',
    '1. Mở kênh kiến nghị nhu cầu thôn\n2. Soạn QA-AUTOTEST kiến nghị … (ghi nguyên văn nội dung)\n3. Gửi\n4. Ghi ID/tiêu đề cleanup',
    '3. Gửi thành công trên App.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-08 Ý kiến / Zalo OA › [EP] Xã tiếp nhận',
    'DIGO_W1_29',
    '[Web] Xã thấy kiến nghị QA-AUTOTEST và hai nguồn ý kiến dân/thôn',
    'High',
    PRE + '\n- Web · sau W1_28 đã gửi\n' + depBlocked('W1_28'),
    '1. Mở Tiếp nhận ý kiến\n2. Quan sát tab/lọc: ý kiến dân · ý kiến/đề xuất thôn (ghi nguyên văn nhãn UI)\n3. Tìm QA-AUTOTEST kiến nghị…\n4. Mở chi tiết',
    '1–2. Màn có mặt cả hai nguồn theo Tóm_tắt_chức_năng.md. Thiếu một nguồn = Failed. Nguồn có tab nhưng empty = Passed phần presence + ghi chú.\n3–4. Kiến nghị QA-AUTOTEST có trong tab ý kiến/đề xuất thôn; nội dung khớp nguyên văn W1_28 + đúng thôn gửi. Không thấy sau khi thôn gửi thành công = Failed.'
  ),
  tc(
    'UC-08 Ý kiến / Zalo OA › [EP] Zalo OA presence',
    'DIGO_W1_30',
    '[Both] Presence tích hợp Zalo OA cho người dân theo dõi (D-11) — không spam tin thật',
    'Medium',
    PRE + '\n- Không gửi thông báo hàng loạt tới dân thật',
    '1. Tìm cấu hình hoặc lối Zalo OA trên Web/App\n2. Ghi nhận có/không control\n3. Không bấm gửi tới OA production nếu chưa được phép',
    '2. Evidence: có màn/cấu hình Zalo OA hoặc Blocked nếu chưa có trên build.\nKhông Failed vì chưa gửi tin thật.'
  ),
  tc(
    'UC-09 Sổ tay / dân cư › [EP] Mở danh mục',
    'DIGO_W1_31',
    '[Both] Mở sổ tay điện tử / quản lý dân cư — quan sát cấu trúc, không xuất PII (D-03)',
    'High',
    PRE + '\n- Vai xã (Web) và/hoặc thôn (App)\n- D-03: không chụp CMND, địa chỉ đầy đủ, tên hộ nghèo…',
    '1. Mở Quản lý dân cư / Sổ tay điện tử\n2. Quan sát các mục: dân cư · … theo UI (không gồm đóng góp — xem W1_32)\n3. Evidence chỉ khung màn / menu (che cột PII)',
    '2. Màn Quản lý dân cư / Sổ tay điện tử mở được; ghi nguyên văn danh sách mục con; đối chiếu Tóm_tắt_chức_năng.md (thiếu mục nào ghi rõ).\n3. Evidence không lộ PII.'
  ),
  tc(
    'UC-09 Sổ tay / dân cư › [EP] Sổ đóng góp',
    'DIGO_W1_32',
    '[Both] Mở sổ theo dõi các khoản đóng góp (list — dùng alias)',
    'Medium',
    PRE + '\n- Không ghi số tiền/tên người thật vào file kết quả',
    '1. Mở sổ theo dõi đóng góp\n2. Quan sát list/cột\n3. Evidence đã che',
    '2. Có màn sổ đóng góp. Khối sàn: màn không trắng, không thông báo lỗi hệ thống, có tiêu đề màn và tiêu đề cột đọc được. Empty state rõ cũng Passed.'
  ),
  tc(
    'UC-10 Giao ban › [EP] Giấy mời',
    'DIGO_W1_34',
    '[Web] Xã gửi giấy mời điện tử giao ban (QA-AUTOTEST)',
    'Medium',
    PRE_CREATE + '\n- Web · Họp giao ban',
    '1. Mở Gửi giấy mời điện tử\n2. Soạn QA-AUTOTEST giấy mời …\n3. Chọn thôn/thành phần\n4. Gửi\n5. Ghi ID cleanup',
    '4. Giấy mời QA-AUTOTEST xuất hiện trong danh sách đã gửi, cột thành phần nhận = đúng thôn đã chọn; chép nguyên văn trạng thái UI.\n★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.'
  ),
  tc(
    'UC-10 Giao ban › [EP] Thôn nhận lịch / tham gia',
    'DIGO_W1_35',
    '[App] Thôn nhận lịch họp và ghi nhận control tham gia họp',
    'Medium',
    PRE + '\n- App · sau W1_34\n' + depBlocked('W1_34'),
    '1. Mở Giao ban / lịch họp\n2. Tìm QA-AUTOTEST giấy mời…\n3. Mở chi tiết\n4. Tìm control tham gia họp (Vào họp / Tham gia / link) — ghi có/không, KHÔNG bấm phòng họp thật nếu chưa được phép',
    '2–3. Thấy lịch/mời khớp W1_34.\n4. Nhật ký ghi App có/không control tham gia; có → ghi nguyên văn nhãn; không có → Blocked phần tham gia + ảnh (không ghi Passed cho cả nhánh).'
  ),
  tc(
    'UC-10 Giao ban › [EP] Biên bản',
    'DIGO_W1_36',
    '[Web] Presence biên bản họp có kết luận trên build',
    'Low',
    PRE + '\n- Web · có cuộc họp thử hoặc màn biên bản',
    '1. Mở Biên bản họp\n2. Mở một biên bản họp',
    '2. Có màn biên bản/kết luận. Khối sàn: không trắng, không lỗi hệ thống, tiêu đề màn đọc được. Chưa có màn → Blocked + ảnh.'
  ),
  tc(
    'UC-11 Bảng điều hành + bản đồ › [EP] Điều hành',
    'DIGO_W1_37',
    '[Web] Bảng điều hành xã — thấy nhiệm vụ/phản ánh QA-AUTOTEST vừa tạo',
    'High',
    PRE + '\n- Web · Bảng điều hành\n- D-13: không chấm đạt theo «realtime 100%»',
    '1. Mở Bảng điều hành\n2. Quan sát widget tiến độ thôn và vụ việc/phản ánh\n3. Evidence (che PII)',
    '2. Widget tiến độ thôn hiển thị nhiệm vụ QA-AUTOTEST (W1_08) khớp trạng thái W1_11; phản ánh QA-AUTOTEST (W1_13) có trong widget vụ việc. Có widget nhưng thiếu bản ghi vừa tạo = Failed. Chưa có widget = Blocked + ảnh.'
  ),
  tc(
    'UC-11 Bảng điều hành + bản đồ › [EP] Bản đồ',
    'DIGO_W1_38',
    '[Web] Bản đồ địa bàn — lớp ranh giới (marker vụ việc: W1_17)',
    'High',
    PRE + '\n- Web · Bản đồ',
    '1. Mở Bản đồ địa bàn\n2. Quan sát lớp ranh giới địa bàn và danh sách lớp bật/tắt (ghi nguyên văn tên lớp)\n3. Evidence',
    '2. Bản đồ render được; có lớp ranh giới hoặc danh sách lớp đọc được. Marker vụ việc QA-AUTOTEST: đo ở W1_17. Crash/trắng lỗi = Failed.'
  ),
  tc(
    'UC-11 Bảng điều hành + bản đồ › [EP] App tiến độ',
    'DIGO_W1_39',
    '[App] Thôn xem danh sách nhiệm vụ — có nhiệm vụ QA-AUTOTEST đã giao',
    'Medium',
    PRE + '\n- App · có nhiệm vụ W1_08\n' + depBlocked('W1_08'),
    '1. Mở danh sách nhiệm vụ / tiến độ của thôn',
    '2. Danh sách chứa nhiệm vụ QA-AUTOTEST đã giao ở W1_08. Có màn nhưng KHÔNG thấy nhiệm vụ = Failed. Không có màn trên build = Blocked + ảnh menu.'
  ),
  tc(
    'UC-12 Cleanup API › [EP] Xoá',
    'DIGO_W1_40',
    '[Both] Xoá/thu hồi đối tượng QA-AUTOTEST bằng API sau test (D-03)',
    'High',
    PRE +
      '\n- Đã tạo dữ liệu QA-AUTOTEST trong Wave 1\n- Cần Dev cung cấp endpoint — chưa có → Blocked (không Failed)',
    '1. Mở nhật ký cleanup, đối chiếu đủ ID của 11 case tạo dữ liệu (W1_05, 08, 13, 18, 19, 19B, 25, 28, 34, 71, 73); thiếu ID ghi rõ case nào\n2. Gọi API xoá/thu hồi theo hướng dẫn Dev\n3. Ghi request/response (che token)',
    '2–3. Phản hồi có Content-Type JSON và thân chứa ID/kết quả xoá; mã 2xx kèm HTML = Failed. Chưa có API/doc → Blocked + liệt kê ID còn tồn.'
  ),
  tc(
    'UC-12 Cleanup API › [EP] Verify',
    'DIGO_W1_41',
    '[Both] Đọc lại sau xoá — xác nhận QA-AUTOTEST đã mất (verify cleanup)',
    'High',
    PRE + '\n- Sau W1_40\n' + depBlocked('W1_40'),
    '1. GET/list lại theo ID hoặc tìm tiêu đề QA-AUTOTEST\n2. Tick cờ «hiển thị bản ghi đã xoá/thu hồi» (nếu UI có) rồi bấm Lọc\n3. Evidence',
    '2–3. Không còn bản ghi QA-AUTOTEST ở trạng thái hoạt động; bản ghi hiện khi bật cờ đã xoá là chấp nhận được. Còn sót bản ghi hoạt động = CLEANUP_FAILED + cảnh báo môi trường.'
  ),
  tc(
    'UC-13 AI nâng cao › [EP] Presence',
    'DIGO_W1_42',
    '[Both] Ghi nhận có/không trợ lý AI + TTS trên build Wave 1 (D-10)',
    'Low',
    PRE + '\n- Không bắt buộc đủ AI để Pass Wave 1 — chỉ presence',
    '1. Rà menu Web và App tìm Trợ lý AI / chuyển văn bản thành giọng nói\n2. Ghi có/không từng nền tảng\n3. Evidence menu',
    '2. Bảng ghi nhận presence. Thiếu AI = Passed + ghi chú «chưa có trên build» (không Failed Wave 1).'
  ),
  tc(
    'UC-14 Quản trị & phiên làm việc › [ST] Đăng xuất',
    'DIGO_W1_43',
    '[Both] Đăng xuất kết thúc phiên — không vào lại màn trong bằng Back/URL',
    'High',
    PRE + '\n- Đã đăng nhập hợp lệ',
    '1. Đăng xuất\n2. Thử mở lại màn trong bằng nút Back hoặc dán URL\n3. Quan sát',
    '2–3. Bị đưa về màn đăng nhập; không vào được màn trong mà không đăng nhập lại.'
  ),
  tc(
    'UC-14 Quản trị & phiên làm việc › [EP] Nhật ký thao tác',
    'DIGO_W1_44',
    '[Web] Nhật ký thao tác ghi lại hành động giao nhiệm vụ QA-AUTOTEST (W1_08)',
    'High',
    PRE + '\n- Web · quyền xem nhật ký\n- W1_08 đã chạy\n' + depBlocked('W1_08'),
    '1. Mở Nhật ký thao tác / audit log\n2. Tìm bản ghi ứng với giao nhiệm vụ QA-AUTOTEST\n3. Đối chiếu thời điểm + tài khoản (alias)',
    '2–3. Có bản ghi khớp hành động W1_08 (thời gian + alias). Không có màn nhật ký = Blocked + ảnh menu.'
  ),
  tc(
    'UC-14 Quản trị & phiên làm việc › [EP] Phân quyền',
    'DIGO_W1_45',
    '[Web] Presence màn phân quyền / danh sách vai trò',
    'Medium',
    PRE + '\n- Web · vai quản trị nếu có trong account.md\n- Thiếu account theo vai trò → Blocked (Q-DIGO-04), không bỏ case',
    '1. Tìm màn Phân quyền / Quản trị người dùng / Vai trò\n2. Ghi nhận có/không\n3. Evidence menu (che PII)',
    '2. Có màn phân quyền hoặc Blocked nếu chưa có trên build / thiếu quyền.'
  ),
  tc(
    'UC-14 Quản trị & phiên làm việc › [EG] Phiên',
    'DIGO_W1_46',
    '[Both] Sau đăng xuất — thử thao tác bảo vệ (tạo nhiệm vụ) phải bị chặn',
    'Medium',
    PRE + '\n- Sau W1_43 đã đăng xuất',
    '1. Không đăng nhập lại\n2. Thử mở URL/màn tạo nhiệm vụ hoặc gửi thông báo (nếu URL biết)\n3. Quan sát',
    '2–3. Hệ chặn hoặc đưa về đăng nhập; không tạo được bản ghi mới.'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Phản ánh dân',
    'DIGO_W1_50',
    '[Web] Mở Phản ánh của dân — list có cột/trạng thái (che PII)',
    'High',
    PRE + '\n- Web · menu Phản ánh của dân (UI probe)\n- D-03: evidence che tên/địa chỉ dân thật',
    '1. Mở menu Phản ánh của dân\n2. Quan sát list/cột/trạng thái\n3. Mở 1 bản ghi nếu có (ưu tiên QA-AUTOTEST nếu tồn tại)\n4. Evidence đã che PII',
    '2. Màn mở được; ghi nguyên văn tên cột/trạng thái UI. Khối sàn: không trắng, không lỗi hệ thống.\n3–4. Empty state rõ = Passed phần list; có bản ghi = mở được chi tiết (che PII). Không có menu = Blocked + ảnh.'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Dashboard 24h',
    'DIGO_W1_51',
    '[Web] Dashboard — Sự cố hiện trường (24h): Xem chi tiết, đối chiếu số badge',
    'High',
    PRE +
      '\n- Web · Bảng điều hành\n- Trước khi assert: ghi số badge «Sự cố hiện trường» trên dashboard vào nhật ký\n- D-13: chỉ đối chiếu số đo, không chấm đạt',
    '1. Mở Bảng điều hành\n2. Đọc số badge/widget Sự cố hiện trường (24h) trên dashboard\n3. Bấm Xem chi tiết / Tất cả (control tương đương)\n4. Đếm số dòng/bản ghi trên list mở ra',
    '3–4. Số bản ghi trên list = số đã ghi ở bước 2 (lệch = Failed). Không có link chi tiết = Blocked phần drill-down + ảnh widget.'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Thống kê',
    'DIGO_W1_52',
    '[Web] Mở Thống kê, xếp hạng — ghi nhận cột/widget (không chấm hạng đạt)',
    'Medium',
    PRE + '\n- Web · menu BÁO CÁO & DỮ LIỆU → Thống kê, xếp hạng\n- D-13: không assert «top 1»/ngưỡng tờ trình',
    '1. Mở Thống kê, xếp hạng\n2. Quan sát bảng/biểu đồ/widget\n3. Ghi nguyên văn tên cột/hàng thôn (alias nếu cần che)\n4. Evidence',
    '2–3. Màn render được; có dữ liệu hoặc empty state rõ. Không có màn = Blocked + ảnh menu.'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Đóng góp',
    'DIGO_W1_53',
    '[Web] Mở Đóng góp minh bạch — list presence (tách khỏi W1_32)',
    'Medium',
    PRE + '\n- Web · menu Đóng góp minh bạch\n- Không ghi số tiền/tên người thật vào báo cáo',
    '1. Mở Đóng góp minh bạch\n2. Quan sát list/cột\n3. Evidence đã che',
    '2. Có màn sổ/list đóng góp minh bạch. Khối sàn: tiêu đề màn + cột đọc được; empty state rõ cũng Passed. Không có màn = Blocked.'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Tệp văn bản',
    'DIGO_W1_54',
    '[Web] Tệp & văn bản — list và presence upload (không upload PII thật)',
    'Medium',
    PRE +
      '\n- Web · menu HỆ THỐNG → Tệp & văn bản\n- Không upload file chứa dữ liệu cá nhân thật; không dùng file hộ dân thật',
    '1. Mở Tệp & văn bản\n2. Quan sát list/thư mục\n3. Tìm nút Tải lên / Upload — ghi có/không, KHÔNG upload nếu chưa được phép hoặc không có file test sạch\n4. Evidence',
    '2. List/màn mở được.\n3. Nhật ký ghi có/không control upload. Có control nhưng chưa upload = Passed phần presence.'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Cán bộ thôn',
    'DIGO_W1_55',
    '[Web] Cán bộ thôn — mở list và tìm kiếm (không sửa user thật)',
    'High',
    PRE +
      '\n- Web · menu Cán bộ thôn\n- D-03: không tạo/sửa/xoá cán bộ thật; chỉ quan sát list/tìm kiếm\n- Tạo QA-AUTOTEST user: chỉ khi có API cleanup — chưa có → không tạo',
    '1. Mở Cán bộ thôn\n2. Quan sát list/cột\n3. Thử ô tìm kiếm với chuỗi vô hại (vd «QA-AUTOTEST» hoặc alias thôn)\n4. Evidence che PII (CMND, SĐT…)',
    '2. Có list cán bộ thôn.\n3. Tìm kiếm trả kết quả hoặc empty — ghi nhận, không Fail vì «không có QA-AUTOTEST». Lộ PII trong evidence = Failed quy trình (GATE-PII).'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Cấu hình LLM',
    'DIGO_W1_56',
    '[Web] Cấu hình LLM — presence form (không lưu key production)',
    'Medium',
    PRE + '\n- Web · menu Cấu hình LLM\n- KHÔNG nhập/lưu API key production',
    '1. Mở Cấu hình LLM\n2. Quan sát field/control trên form\n3. Không bấm Lưu nếu form có key thật — chỉ ghi nhận presence\n4. Evidence',
    '2. Có màn/form cấu hình LLM hoặc Blocked nếu chưa có trên build.\n3. Nhật ký liệt kê field nhìn thấy (không chụp key).'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Dân cư',
    'DIGO_W1_57',
    '[Web] Quản lý Dân cư — menu riêng, quan sát cấu trúc (che PII)',
    'Medium',
    PRE + '\n- Web · menu Dân cư\n- D-03: evidence chỉ khung/cột che PII',
    '1. Mở Dân cư\n2. Quan sát cột/mục con\n3. Không export/chụp dữ liệu hộ thật\n4. Evidence',
    '2. Màn mở được; ghi nguyên văn tên cột/mục (không giá trị PII). Thiếu màn = Blocked + ảnh menu.'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Dò menu',
    'DIGO_W1_58',
    '[Web] Dò đường vào Gửi thông báo và Cảnh báo khẩn trên build hiện tại',
    'High',
    PRE +
      '\n- Web · UI probe: chưa thấy trên sidebar — có chuỗi trong bundle\n- Cập nhật W1_05/W1_25 nếu tìm thấy đường menu',
    '1. Rà toàn menu: Điều hành · Chỉ đạo/nhiệm vụ · nút Tạo mới\n2. Tìm «thông báo» / «cảnh báo» / «khẩn»\n3. Ghi đường menu + URL nếu mở được\n4. Không phát cảnh báo thật trừ khi đã qua cổng W1_25',
    '3. Nhật ký: có/không từng chức năng + đường vào (menu/breadcrumb/URL).\nKhông tìm thấy cả hai = Blocked + ảnh toàn menu (không Failed sản phẩm nếu chưa build).'
  ),
  tc(
    'UC-15 Bổ sung sau UI probe (2026-08-22) › [EP] Locale',
    'DIGO_W1_59',
    '[Both] Toggle ngôn ngữ VI — menu chính vẫn đọc được',
    'Low',
    PRE + '\n- Web (ưu tiên) và App nếu có toggle VI/EN',
    '1. Ghi trạng thái menu trước toggle\n2. Bấm VI / đổi locale nếu có\n3. Quan sát menu chính sau toggle\n4. Đổi lại locale ban đầu nếu cần',
    '3. Menu vẫn hiển thị, không trắng/lỗi; ghi nhận có đổi nhãn hay không. Không có toggle = Blocked phần locale + ghi chú (không Failed toàn bộ Wave 1).'
  ),
  tc(
    'UC-16 App push & phiên › [EP] Push deep link',
    'DIGO_W1_60',
    '[App] Tắt/background — nhận push → mở đúng màn chi tiết (D-16)',
    'High',
    PRE_CREATE +
      '\n- App · thôn_A (hoặc vai nhận thông báo)\n- Thiết bị thật hoặc emulator có push (FCM/APNs)\n- Web/xã gửi thông báo hoặc nhiệm vụ QA-AUTOTEST tới thôn test\n- Không dùng cảnh báo khẩn thật ngoài cổng W1_25',
    '1. Đăng nhập App, mở một màn bất kỳ\n2. Đưa App background hoặc tắt (không force-stop nếu OS cấm nhận push)\n3. Từ Web/xã tạo và gửi bản ghi QA-AUTOTEST tới thôn (ghi tiêu đề vào nhật ký)\n4. Chờ notification trên thiết bị\n5. Bấm notification',
    '4. Có notification liên quan bản ghi (ghi tiêu đề/routing).\n5. App mở **đúng màn chi tiết** bản ghi vừa gửi (khớp tiêu đề/nội dung nhật ký), không dừng ở home/splash.\nKhông có push = Blocked (thiết bị/cấu hình), không Failed sản phẩm nếu chưa bật push trên build.'
  ),
  tc(
    'UC-17 Upload file › [EG] Sai định dạng',
    'DIGO_W1_61',
    '[App] Upload file sai định dạng — hệ chặn, không lên server (D-14)',
    'High',
    PRE +
      '\n- App · luồng có upload (phản ánh hiện trường W1_13 hoặc báo cáo có đính kèm)\n- File thăm dò: `shared/upload-fixtures/data/invalid/` (vd .exe) — **không** upload dữ liệu thật\n- Whitelist đuôi chi tiết: Q-DIGO-16 nếu chưa có doc',
    '1. Mở form có upload\n2. Chọn file đuôi không hợp lệ (vd .exe từ bộ shared)\n3. Thử gửi/lưu\n4. Chép nguyên văn thông báo UI',
    '3–4. Không upload thành công; file không xuất hiện trên list/phía xã. UI chặn rõ (toast/validation).\nNếu hệ nhận file cấm = Failed. Không có control upload = Blocked.'
  ),
  tc(
    'UC-17 Upload file › [BVA] Vượt 15MB',
    'DIGO_W1_62',
    '[App] Upload file >15MB — hệ chặn (D-14)',
    'High',
    PRE +
      '\n- App · cùng luồng upload W1_61\n- File thăm dò **>15MB** (vd ~16MB sinh tại chỗ hoặc boundary shared phù hợp) — không file hộ dân thật',
    '1. Mở form upload\n2. Chọn file >15MB\n3. Thử gửi\n4. Ghi dung lượng file (byte) + thông báo UI',
    '3–4. Không gửi thành công; không tạo bản ghi mới trên hệ. UI/server báo vượt giới hạn (chép nguyên văn).\nNếu >15MB vẫn lên = Failed.'
  ),
  tc(
    'UC-16 App push & phiên › [ST] Idle timeout',
    'DIGO_W1_63',
    '[Both] Idle 15–30 phút không thao tác → thao tác tiếp đưa về Login (D-15)',
    'Medium',
    PRE +
      '\n- Web hoặc App đã đăng nhập\n- Ghi vào nhật ký: số phút idle đã chọn (trong khoảng 15–30p)\n- Không chạy song song tab/app khác cùng account trên cùng máy (tránh nhiễu W1_64)',
    '1. Đăng nhập, vào màn có thao tác được\n2. Không thao tác 15–30 phút (ghi số phút)\n3. Thực hiện một thao tác (mở menu, bấm nút, refresh)\n4. Quan sát màn hình',
    '3–4. Hệ đưa về **màn Login** hoặc bắt đăng nhập lại trước khi thao tác được.\nNếu vẫn dùng bình thường sau idle = Failed. Ghi số phút idle thực tế vào báo cáo (D-13).'
  ),
  tc(
    'UC-16 App push & phiên › [EP] Multi-device',
    'DIGO_W1_64',
    '[App] Login cùng account trên 2 máy — ghi nhận hành vi máy cũ (D-17)',
    'High',
    PRE +
      '\n- **2 thiết bị App** (hoặc App + Web nếu cùng account được)\n- Cùng alias thôn_A\n- Chính sách phiên đa thiết bị chưa chốt → Q-DIGO-17',
    '1. Máy A: đăng nhập, vào màn list bất kỳ\n2. Máy B: đăng nhập **cùng account**\n3. Quan sát máy A (refresh hoặc thao tác nhẹ)\n4. Ghi nhận: còn phiên / bị đăng xuất / toast cảnh báo / lỗi',
    '3–4. Nhật ký mô tả **đủ** hành vi máy A sau bước 2.\nThiếu máy thứ hai = Blocked.\nChưa có quy định PO → ghi quan sát, không tự kết luận Pass/Fail chính sách bảo mật.'
  ),
  tc(
    'UC-06 Offline đồng bộ › [EG] Mất mạng giữa lúc gửi',
    'DIGO_W1_65',
    '[App] Đang gửi → mất mạng → có mạng: tự gửi, không trùng/rác (D-12)',
    'High',
    PRE_CREATE +
      '\n- App · online lúc bắt đầu\n- Soạn QA-AUTOTEST (phản ánh/báo cáo/kiến nghị)',
    '1. Điền form QA-AUTOTEST đủ field\n2. Bấm Gửi\n3. **Ngay khi** đang xử lý (spinner/upload), tắt mạng\n4. Chờ 1–2 phút\n5. Bật mạng — **KHÔNG** bấm Gửi lại\n6. Đếm bản ghi QA-AUTOTEST trên list (và phía xã nếu có)',
    '5–6. Bản ghi lên hệ **tự động** sau có mạng, tester **không** bấm Gửi lại (D-12).\nĐúng **1** bản ghi cho một lần thao tác — không trùng, không bản rác/pending vô hạn.\nNếu phải bấm Gửi lại = Failed. Nếu >1 bản ghi cùng nội dung = Failed.'
  ),
  tc(
    'UC-18 Lọc danh sách › [EP] Trạng thái + thời gian',
    'DIGO_W1_66',
    '[Web] Lọc trạng thái + khoảng thời gian — kết quả khớp tiêu chí',
    'High',
    PRE +
      '\n- Web · màn list có filter (nhiệm vụ / phản ánh / sự cố — chọn màn có đủ 2 filter)\n- Có sẵn ≥2 bản ghi trạng thái/thời gian khác nhau (ưu tiên QA-AUTOTEST; không thì ghi số bản ghi thật đã đếm, che PII)',
    '1. Mở màn list, ghi tổng số dòng trước lọc\n2. Chọn **một** trạng thái cụ thể (chép nguyên văn nhãn UI)\n3. Chọn khoảng thời gian bao trùm ít nhất 1 bản ghi biết trước (ghi Từ–Đến vào nhật ký)\n4. Áp dụng Lọc\n5. Kiểm từng dòng kết quả',
    '5. Mọi dòng hiển thị **khớp** trạng thái đã chọn và nằm trong khoảng thời gian (đối chiếu cột ngày/giờ UI).\nDòng lệch = Failed. Không có filter = Blocked + ảnh màn.'
  ),
  tc(
    'UC-06 Offline đồng bộ › [EP] Timestamp nhận',
    'DIGO_W1_68',
    '[App] Offline khi có bản ghi mới — hiển thị thời gian gửi thật T1, không phải lúc online T2 (D-18)',
    'High',
    PRE +
      '\n- App thôn · **2 actor**: Web/xã gửi + App thôn nhận\n- Đồng bộ đồng hồ thiết bị (ghi lệch nếu >2 phút)\n- Cần phối hợp thời gian thực hoặc 2 tester',
    '1. Ghi T0: App thôn **online**, mở list thông báo/nhiệm vụ\n2. Tắt mạng App (T0)\n3. Từ Web/xã gửi bản ghi QA-AUTOTEST tới thôn, ghi **T1** = giờ server/gửi xong\n4. Chờ ≥2 phút, bật mạng App tại **T2** (ghi T2)\n5. Mở list/chờ sync, xem cột thời gian bản ghi mới',
    '5. Bản ghi xuất hiện với thời gian hiển thị **≈ T1** (thời điểm gửi/phát sinh), **không** hiển thị T2.\nLệch >2 phút so với T1 (trừ lệch đồng hồ đã ghi) = Failed. Không phối hợp được 2 actor = Blocked.'
  ),
  tc(
    'UC-06 Offline đồng bộ › [EP] Timestamp gửi',
    'DIGO_W1_69',
    '[App] Gửi offline lúc T0 — sau đồng bộ T1 timestamp = T1, không phải T0 (D-18)',
    'High',
    PRE_CREATE +
      '\n- App thôn · kiến nghị/báo cáo/phản ánh QA-AUTOTEST\n- Tắt mạng trước khi gửi',
    '1. Ghi **T0** = giờ thiết bị\n2. Tắt mạng\n3. Soạn và bấm Gửi QA-AUTOTEST (UI chưa báo thành công — D-12)\n4. Chờ ≥2 phút, bật mạng tại **T1**, ghi T1\n5. **Không** bấm Gửi lại — chờ tự đồng bộ\n6. Xem timestamp trên list App và phía xã (nếu có)',
    '6. Sau đồng bộ, timestamp hiển thị **≈ T1** (lúc đồng bộ/thành công), **không** ≈ T0 (lúc soạn offline).\nLệch >2 phút so với T1 = Failed. Hiển thị T0 = Failed.'
  ),
]

async function main() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Test Cases');
  ws.columns = COLS;

  const headerRow = ws.getRow(1);
  headerRow.height = 30;
  COLS.forEach((_, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.fill = HEADER_FILL;
    cell.font = { ...WHITE_FONT, size: 11 };
    cell.alignment = { ...WRAP_TOP, horizontal: 'center' };
  });

  let lastDataRow = 1;
  let currentGroup = null;

  for (const rowTc of TEST_CASES) {
    if (rowTc.group !== currentGroup) {
      currentGroup = rowTc.group;
      const groupRow = ws.addRow([rowTc.group]);
      ws.mergeCells(`A${groupRow.number}:H${groupRow.number}`);
      const cell = groupRow.getCell(1);
      cell.fill = MODULE_FILL;
      cell.font = { ...WHITE_FONT, size: 11 };
      cell.alignment = { wrapText: true, vertical: 'middle', horizontal: 'left' };
      groupRow.height = 22;
    }

    const row = ws.addRow({
      id: rowTc.id,
      caseName: rowTc.caseName,
      priority: rowTc.priority,
      prerequisites: rowTc.prerequisites,
      steps: rowTc.steps,
      expectedResult: rowTc.expectedResult,
      resultDev: '',
      resultStg: '',
    });

    const lineCount = Math.max(
      (rowTc.steps || '').split('\n').length,
      (rowTc.expectedResult || '').split('\n').length,
      (rowTc.prerequisites || '').split('\n').length
    );
    row.height = Math.max(24, lineCount * 14);
    COLS.forEach((_, i) => {
      row.getCell(i + 1).alignment = WRAP_TOP;
    });
    lastDataRow = row.number;
  }

  for (let r = 2; r <= lastDataRow; r++) {
    ['G', 'H'].forEach((col) => {
      ws.getCell(`${col}${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: ['"Passed,Failed,Blocked,Not test"'],
      };
    });
  }

  await wb.xlsx.writeFile(OUTPUT_PATH);
  fs.writeFileSync(
    path.join(OUT_DIR, '.draft_digo_wave1.json'),
    JSON.stringify({ feature: 'digo_wave1', prefix: 'DIGO_W1', count: TEST_CASES.length, cases: TEST_CASES }, null, 2),
    'utf8'
  );
  console.log(`OK ${OUTPUT_PATH} (${TEST_CASES.length} TC)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
