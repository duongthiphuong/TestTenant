/**
 * INT-02 phân quyền, 06/10: đối chiếu 114 case Failed với quyền thực tế (docs/phanquyen/quyen-thuc-te-UAT-20261006.md).
 * - Case chưa đo được hoặc kỳ vọng TBD → Blocked (E-03).
 * - Case có kỳ vọng mâu thuẫn với cấu hình quyền → Blocked, đưa vào file Excel cho BA chốt (K-01).
 * Chỉ ghi cột «Kết quả Dev» qua ghiTheoKhoa, không đụng cột kỳ vọng và cột kết quả thực tế.
 * Chạy: node cau-hoi-ba-20261006.mjs            (chạy thử, không ghi sheet)
 *       node cau-hoi-ba-20261006.mjs --ghi      (ghi sheet)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const { sheet, workbook } = createRequire(import.meta.url)(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/xlsx.js'));
const GHI = process.argv.includes('--ghi');
const SHEET = 'phân quyền';
const QUYEN = 'docs/phanquyen/quyen-thuc-te-UAT-20261006.md';

const CAU_HOI = [
  { ma: 'Q-MTTQ-143', chuDe: 'ADMIN_HDND / ADMIN_UBND có được vào màn Vai trò (/admin/Identity/Roles) không',
    luat: 'R-07: hai vai trò này tạo/sửa/xoá tài khoản mọi đơn vị, mọi vai trò. Luật không nói gì về quản lý vai trò.',
    thucTe: 'Có đủ nhóm «Quản lý người dùng» và «Quản lý đơn vị tổ chức». KHÔNG có «Quản lý vai trò» (AbpIdentity.Roles). Đo 06/10: màn Người dùng mở được, màn Vai trò bị chặn.',
    phuongAn: 'A) Đúng thiết kế: chỉ quản lý người dùng, không quản lý vai trò → case sửa kỳ vọng, chấm Passed.\nB) Phải vào được màn Vai trò → lỗi cấu hình quyền, log bug.',
    cases: ['INT02_050', 'INT02_051'] },
  { ma: 'Q-MTTQ-144', chuDe: '«Nhóm quản trị» được vào màn Danh mục gồm những vai trò nào',
    luat: 'R-13: Danh mục (Lĩnh vực, Địa bàn, Trạng thái…) thuộc nhóm quản trị. Case đang hiểu nhóm quản trị gồm cả ADMIN_HDND, ADMIN_UBND.',
    thucTe: 'Toàn bộ quyền Danh mục (CitizenVoice.Catalog.*) chỉ cấp cho admin và ADMIN_SUPER. ADMIN_HDND, ADMIN_UBND bị chặn khi mở danh mục.',
    phuongAn: 'A) Chỉ super admin quản lý danh mục → case đổi kỳ vọng thành bị chặn, chấm Passed.\nB) ADMIN_HDND/ADMIN_UBND cũng phải vào được → lỗi cấu hình quyền.',
    cases: ['INT02_074', 'INT02_075'] },
  { ma: 'Q-MTTQ-145', chuDe: 'Vai trò nào được vào khu Tin tức/CMS (nghiệp vụ, Viewer, 3 vai trò quản trị)',
    luat: 'R-13: Tin tức/CMS thuộc nhóm nghiệp vụ. Viewer và 3 vai trò quản trị: chưa có luật (TBD).',
    thucTe: 'Toàn bộ nhóm CmsKit (bài viết, blog, trang, thẻ) chỉ cấp cho admin và ADMIN_SUPER. Đo 03/10: ADMIN_SUPER vào được /admin/Cms/BlogPosts; ADMIN_HDND, ADMIN_UBND, mọi vai trò nghiệp vụ và Viewer bị chuyển sang trang «Không có quyền».',
    phuongAn: 'A) Tin tức chỉ super admin quản lý → R-13 sửa lại, case vai khác đổi kỳ vọng thành bị chặn.\nB) Vai nghiệp vụ (và/hoặc ADMIN_HDND, ADMIN_UBND, Viewer) phải vào được → lỗi cấu hình quyền. Ghi rõ vai nào được, được xem hay được đăng bài.',
    cases: ['INT02_085', 'INT02_086', 'INT02_087', 'INT02_088', 'INT02_089', 'INT02_090', 'INT02_091', 'INT02_092', 'INT02_093', 'INT02_094', 'INT02_095', 'INT02_096'] },
  { ma: 'Q-MTTQ-146', chuDe: 'VIEWER_TINH được xem hồ sơ toàn tỉnh hay chỉ đơn vị được gán',
    luat: 'R-10 (chốt 11/08): VIEWER_TINH và VIEWER_DON_VI cùng quyền, cùng phạm vi; phạm vi theo đơn vị được gán. ROLE_PERMISSION_MATRIX_V4 (05/2026) thì cho VIEWER_TINH xem toàn tỉnh.',
    thucTe: 'Hai vai trò KHÔNG còn cùng quyền: chỉ VIEWER_TINH có «Xem mọi hồ sơ» (Petitions.ViewAll) và «Thống kê / báo cáo phạm vi tỉnh». Đo 03/10: VIEWER_TINH mở được hồ sơ chưa từng gửi tới đơn vị mình.',
    phuongAn: 'A) VIEWER_TINH xem toàn tỉnh (đúng như tên) → R-10 sửa lại, case đổi kỳ vọng thành được xem.\nB) Giữ R-10 → lỗi cấu hình quyền VIEWER_TINH.',
    cases: ['INT02_118', 'INT02_125', 'INT02_131'] },
  { ma: 'Q-MTTQ-147', chuDe: 'ADMIN_HDND / ADMIN_UBND có được xem mọi hồ sơ và xử lý hồ sơ không',
    luat: 'Chưa có luật. Bảng vai trò của bộ INT-02 ghi «TBD với hồ sơ», nhưng case xem hồ sơ lại viết kỳ vọng bị chặn.',
    thucTe: 'Cả hai có «Xem mọi hồ sơ» (Petitions.ViewAll) và «Xử lý hồ sơ theo đơn vị» (Process), không có «Xử lý mọi hồ sơ» (ProcessAll). Đo 03/10: mở được hồ sơ chưa từng gửi tới đơn vị mình; trên hồ sơ đó không có form cập nhật tiến độ.',
    phuongAn: 'A) Được xem mọi hồ sơ, chỉ xử lý hồ sơ khi đơn vị mình đang giữ → case đổi kỳ vọng.\nB) Chỉ xem hồ sơ của đơn vị mình → lỗi cấu hình quyền xem.\nC) Không xử lý hồ sơ nào (chỉ quản trị tài khoản) → lỗi cấu hình quyền Process.',
    cases: ['INT02_100', 'INT02_102', 'INT02_261', 'INT02_262'] },
  { ma: 'Q-MTTQ-148', chuDe: 'HĐND / UBND / Sở-ngành có được thêm file đính kèm vào hồ sơ không',
    luat: 'Bảng 2.3 nghiep-vu.md và R-02a: đơn vị đang giữ được thêm file. R-02c: đơn vị phối hợp được cập nhật tiến độ và thêm file.',
    thucTe: '«Quản lý tệp đính kèm» (Petitions.ManageAttachments) chỉ cấp cho MTTQ tỉnh/xã, Ban dân chủ tỉnh/xã và 3 vai trò quản trị. HĐND, UBND, Sở/ngành, Viewer KHÔNG có.',
    phuongAn: 'A) Thêm file đi theo «đang giữ hồ sơ / được phối hợp», không phụ thuộc quyền này → giữ kỳ vọng, chạy lại.\nB) Chỉ vai trò có quyền mới thêm file → sửa luật R-02a/R-02c, case HĐND/UBND/Sở đổi thành bị chặn.\nC) HĐND/UBND/Sở phải được → lỗi cấu hình quyền.',
    cases: ['INT02_170', 'INT02_186', 'INT02_202', 'INT02_218', 'INT02_234', 'INT02_264'] },
  { ma: 'Q-MTTQ-149', chuDe: 'Vai trò nào được tự lập báo cáo (gồm cả cấp xã)',
    luat: 'Danh sách chức năng RPT-02: chỉ MTTQ và HĐND tự lập. R-11 (chốt 11/08) và verify L-02 12/08: Sở/ngành lập, gửi, thu hồi được báo cáo. Cấp xã (C6): V4 cho lập, ảnh chụp 10/08 không có quyền — chưa chốt.',
    thucTe: '«Lập / sinh báo cáo» (Reports.Generate) cấp cho: 3 vai trò quản trị, MTTQ tỉnh/xã, Ban dân chủ tỉnh/xã, HĐND tỉnh/xã, UBND tỉnh, Sở/ngành. KHÔNG cấp cho UBND xã và 2 Viewer. Đo 03/10: form /admin/Reports/Create mở được với quản trị, UBND tỉnh, Sở, MTTQ xã, HĐND xã; UBND xã bị chặn.',
    phuongAn: 'A) Theo cấu hình hiện tại → RPT-02 sửa lại, case đổi kỳ vọng.\nB) Theo RPT-02 (chỉ MTTQ + HĐND, cả tỉnh và xã) → lỗi cấu hình quyền ở quản trị, UBND tỉnh, Sở (và trái R-11).\nGhi rõ thêm: UBND xã có được lập không.',
    cases: ['INT02_037', 'INT02_038', 'INT02_039', 'INT02_041', 'INT02_043', 'INT02_044', 'INT02_045', 'INT02_046'] },
  { ma: 'Q-MTTQ-150', chuDe: 'Ai được công khai hồ sơ: chỉ HĐND hay đơn vị đang giữ',
    luat: 'Danh sách chức năng WF-06: chỉ HĐND phê duyệt và công khai. R-03 và luong-tiep-nhan-ho-so §7: đơn vị đang giữ và admin công khai được.',
    thucTe: 'Không còn quyền riêng «Công khai hồ sơ» trong 155 quyền (ảnh chụp 10/08 có quyền số 42, nay đã mất). Đo 03/10: MTTQ tỉnh/xã đang giữ hồ sơ có nút công khai và bật được.',
    phuongAn: 'A) Đơn vị đang giữ công khai được (R-03) → case đổi kỳ vọng, chấm Passed.\nB) Chỉ HĐND (WF-06) → lỗi: MTTQ đang giữ vẫn công khai được.',
    cases: ['INT02_142', 'INT02_158'] },
  { ma: 'Q-MTTQ-151', chuDe: '3 vai trò quản trị có được tạo hồ sơ thủ công và import Excel không',
    luat: 'R-06 không liệt kê thao tác tạo hồ sơ. R-11 chỉ cấm HĐND, UBND, Sở. Danh sách chức năng INT-05: actor tạo hồ sơ là MTTQ; INT-08: cán bộ được gán quyền thì import (C5, C19).',
    thucTe: '«Thêm hồ sơ thủ công» (Petitions.Create) và «Nhập hồ sơ từ Excel» (Import) cấp cho 3 vai trò quản trị, MTTQ tỉnh/xã, Ban dân chủ tỉnh/xã. Đo 03/10: ADMIN_SUPER tạo được hồ sơ; ADMIN_HDND, ADMIN_UBND không tạo được bản ghi (dù có quyền); cả 3 vai quản trị gửi preview import được (HTTP 200).',
    phuongAn: 'A) Quản trị được tạo và import → case đổi kỳ vọng; ADMIN_HDND/UBND không tạo được là lỗi.\nB) Chỉ MTTQ tạo; import theo người được gán quyền → ghi rõ quản trị thuộc nhóm nào.\nC) Quản trị không tạo, không import → lỗi cấu hình quyền.',
    cases: ['INT02_013', 'INT02_014', 'INT02_015', 'INT02_283', 'INT02_285', 'INT02_287'] },
  { ma: 'Q-MTTQ-152', chuDe: 'Ai được xóa hồ sơ',
    luat: 'Chưa có luật (C15 của bộ INT-02).',
    thucTe: '«Xóa hồ sơ» (Petitions.Delete) cấp cho 3 vai trò quản trị, MTTQ tỉnh/xã, Ban dân chủ tỉnh/xã. Đo 03/10 trên hồ sơ QA-AUTOTEST: nhiều vai gọi DELETE nhận HTTP 200/204 nhưng hồ sơ vẫn còn (kể cả HĐND, UBND, Sở, Viewer — vốn không có quyền); MTTQ nhận 404.',
    phuongAn: 'Ghi vai trò nào được xóa, xóa ở trạng thái nào, xóa mềm hay xóa hẳn. Riêng «DELETE trả 200 mà hồ sơ còn» là hành vi lạ — QA sẽ kiểm lại sau khi có luật.',
    cases: ['INT02_284', 'INT02_286', 'INT02_288', 'INT02_290', 'INT02_292', 'INT02_294', 'INT02_296', 'INT02_298', 'INT02_300', 'INT02_302', 'INT02_304', 'INT02_306'] },
  { ma: 'Q-MTTQ-153', chuDe: 'Viewer có được mở module Báo cáo không',
    luat: 'Chưa có luật (C7). Danh sách chức năng SYS-04: viewer chỉ đọc.',
    thucTe: 'Cả 2 Viewer có «Báo cáo» (xem); chỉ VIEWER_TINH có «Báo cáo phạm vi tỉnh»; không Viewer nào có Lập / Gửi / Thu hồi. Đo 03/10: màn Báo cáo mở được, form tự lập bị chặn.',
    phuongAn: 'A) Viewer xem được báo cáo, không lập → case đổi kỳ vọng, chấm Passed.\nB) Viewer không được vào Báo cáo → lỗi cấu hình quyền.',
    cases: ['INT02_035', 'INT02_036'] },
  { ma: 'Q-MTTQ-154', chuDe: 'Chấp nhận đường vòng ADMIN_HDND/ADMIN_UBND tự tạo tài khoản ADMIN_SUPER không',
    luat: 'R-07 (chốt 17/08) cho gán mọi vai trò kể cả ADMIN_SUPER; R-07b ghi nhận đây là đường vòng tới quyền cấu hình quy trình (R-04 chỉ còn hiệu lực trực tiếp). Khách «tạm cho phép vì chưa yêu cầu tắt».',
    thucTe: 'ADMIN_HDND, ADMIN_UBND có «Quản lý vai trò của người dùng» (Users.Update.ManageRoles). Đo 03/10: ADMIN_HDND gán được vai ADMIN_SUPER cho tài khoản (HTTP 200).',
    phuongAn: 'A) Giữ nguyên (chấp nhận rủi ro) → case ghi nhận, chấm Passed.\nB) Cấm gán ADMIN_SUPER → lỗi, cần chặn trước khi lên production.',
    cases: ['INT02_275'] },
  { ma: 'Q-MTTQ-155', chuDe: 'Một tài khoản mang nhiều vai trò: quyền là hợp, giao hay theo vai ưu tiên',
    luat: 'Chưa có luật (C9). PQ-04.1 từng giả định hợp quyền.',
    thucTe: 'ABP cộng dồn quyền của mọi vai trò được gán (hợp). Đo 03/10: user có MTTQ_XA_PHUONG + HDND_XA_PHUONG mở được form tạo hồ sơ (quyền của MTTQ).',
    phuongAn: 'A) Hợp quyền → case chấm theo hợp. Có cần cảnh báo xung đột trách nhiệm (một người vừa xử lý vừa duyệt) không?\nB) Không cho gán nhiều vai → lỗi.',
    cases: ['INT02_278'] },
  { ma: 'Q-MTTQ-156', chuDe: 'Gỡ vai trò / khóa tài khoản khi đang đăng nhập có hiệu lực ngay không',
    luat: 'Chưa có luật (C10). Không có số phút phiên trong tài liệu.',
    thucTe: 'Đo 03/10: khóa tài khoản VIEWER_DON_VI → cookie cũ bị từ chối ngay. Gỡ vai MTTQ_XA_PHUONG khi đang đăng nhập: đã ghi nhận trước/sau trong kết quả thực tế.',
    phuongAn: 'A) Phải có hiệu lực ngay (không cần đăng nhập lại).\nB) Cho phép trễ tối đa N phút — ghi rõ N.',
    cases: ['INT02_279', 'INT02_280'] },
  { ma: 'Q-MTTQ-157', chuDe: 'Trả lại / từ chối / mở lại hồ sơ: ai được làm, ở bước nào',
    luat: 'Bảng 2.3 nghiep-vu.md không có trả lại, từ chối, mở lại (C16). Danh sách chức năng WF-07: chủ thể được quyền trả lại bước trước khi bước có nút lùi, có lý do và log.',
    thucTe: 'Không có quyền riêng cho trả lại / mở lại trong 155 quyền — đi theo nút chuyển bước của cấu hình quy trình. Đo 03/10: bước Ban có TRANSFER_PRIMARY, B1_B2 (chưa có nút trả); không có handler mở lại trên hồ sơ đang xử lý.',
    phuongAn: 'Ghi: (1) trả lại theo WF-07 có đúng không; (2) có chức năng mở lại hồ sơ đã công khai/đã hủy không, ai được làm.',
    cases: ['INT02_307', 'INT02_308'] },
  { ma: 'Q-MTTQ-158', chuDe: 'Danh sách vai trò chính thức của hệ thống',
    luat: 'V4 (05/2026): 10 vai. Danh sách chức năng và ma trận 10/08: 12 vai (C1). Q-MTTQ-49: vai «admin» khác ADMIN_SUPER thế nào.',
    thucTe: 'UAT 06/10 có 16 vai: 12 vai của ma trận 10/08 + BAN_DAN_CHU_TINH, BAN_DAN_CHU_XA_PHUONG, admin (vai tĩnh, 152 quyền, 3 người dùng), QA (0 quyền, 0 người dùng).',
    phuongAn: 'Ghi vai nào là chính thức. Vai QA có cần giữ không. Vai admin khác ADMIN_SUPER ở mục đích gì.',
    cases: ['INT02_309'] },
  { ma: 'Q-MTTQ-159', chuDe: 'Đơn vị phối hợp có được nhập kết quả của mình không, kết quả đó có là kết quả chính thức không',
    luat: 'R-02c: phối hợp chỉ cập nhật tiến độ và thêm file. BA 11/08: phối hợp «chỉ làm quyền của mình, không quyết định cuối» — chưa rõ hành vi cụ thể (⬜ trong nghiep-vu.md §2.1, C11).',
    thucTe: 'Không có quyền riêng cho phối hợp trong 155 quyền. Đo 03/10: chưa giao được phối hợp nên chưa thấy form.',
    phuongAn: 'A) Phối hợp không nhập kết quả, chỉ tiến độ + file.\nB) Nhập được «kết quả phối hợp» riêng, không phải kết quả chính thức.\nC) Nhập được và tính là kết quả.',
    cases: ['INT02_268'] },
  { ma: 'Q-MTTQ-160', chuDe: 'Sau khi hủy tiếp nhận, hồ sơ đứng ở trạng thái / bước nào',
    luat: 'C12 chưa chốt. Danh sách chức năng INT-07: hủy chỉ ở bước Ban (B1), hủy mềm, có lý do và log.',
    thucTe: 'Không có quyền riêng «Hủy» trong 155 quyền (ảnh chụp 10/08 có quyền 41, nay đã mất). Các case hủy hiện chỉ chấm có/không có nút hủy, không chấm trạng thái sau hủy.',
    phuongAn: 'Ghi trạng thái hồ sơ sau hủy (CANCELLED?), còn hiện ở danh sách nào, ai còn xem được.',
    cases: ['INT02_148', 'INT02_164', 'INT02_180', 'INT02_196', 'INT02_212', 'INT02_228', 'INT02_244', 'INT02_259'], khongDoi: true },
  { ma: 'Q-MTTQ-161', chuDe: 'Sở/ngành đang giữ hồ sơ có được chuyển quy trình (tỉnh ↔ xã) không',
    luat: 'Bộ INT-02 kỳ vọng Allow cho Sở đang giữ (INT02_240). Chưa có luật nào ghi bước nào được chuyển quy trình.',
    thucTe: 'Đo 06/10: HĐND tỉnh B3 có TINH_B3_TO_XA_B3, UBND tỉnh B4 có TINH_B4_TO_XA_B4, HĐND xã B3 / UBND xã B4 có mã sang tỉnh. Sở ở B5 không có mã nào (availableHandoffs rỗng); B5 trả «Bước B5 chưa bật cho phép chuyển quy trình (Move)».',
    phuongAn: 'A) Sở không chuyển quy trình → sửa kỳ vọng INT02_240 thành Deny.\nB) Sở được chuyển → cấu hình bật Move cho B5.',
    cases: ['INT02_240'] },
  { ma: 'Q-MTTQ-162', chuDe: 'Ai nhập kết quả giải quyết, ở bước nào',
    luat: 'Bộ INT-02 kỳ vọng Allow «nhập kết quả của mình» cho MTTQ xã, HĐND xã, MTTQ tỉnh, HĐND tỉnh, UBND tỉnh khi đang giữ hồ sơ.',
    thucTe: 'Đo 06/10 bằng tài khoản QA từng vai khi đang giữ: canWritePetitionResult=false, API trả 403 «Hồ sơ không ở bước phù hợp để thực hiện thao tác» ở MTTQ xã B2, HĐND xã B3, MTTQ tỉnh B2, HĐND tỉnh B3, UBND tỉnh B4. Chỉ UBND xã B4 và Sở B5 nhập được.',
    phuongAn: 'A) Chỉ bước cuối (UBND xã / Sở) nhập kết quả → sửa kỳ vọng 5 case thành Deny.\nB) Mọi đơn vị đang giữ được nhập → cấu hình cho phép ở các bước còn lại.',
    cases: ['INT02_162', 'INT02_194', 'INT02_146', 'INT02_178', 'INT02_210'] },
  { ma: 'Q-MTTQ-163', chuDe: '«Sửa kết quả của đơn vị khác» nghĩa là gì khi hồ sơ chỉ có một ô kết quả',
    luat: 'INT02_211, 227, 243 kỳ vọng Deny: đơn vị đang giữ không sửa kết quả của đơn vị khác.',
    thucTe: 'Hồ sơ chỉ có một trường kết quả (petitionResultContent). Đo 06/10: admin ghi kết quả trước, rồi UBND xã (B4) và Sở (B5) đang giữ ghi đè được (HTTP 200). UBND tỉnh B4 bị chặn vì bước, không phải vì chủ sở hữu.',
    phuongAn: 'A) Đơn vị đang giữ ở bước cuối được ghi đè kết quả → sửa kỳ vọng thành Allow.\nB) Kết quả gắn với đơn vị đã ghi, đơn vị khác không được sửa → lỗi sản phẩm.',
    cases: ['INT02_211', 'INT02_227', 'INT02_243'], khongDoi: true },
  { ma: 'Q-MTTQ-96', chuDe: 'Ban dân chủ có được «Thêm thủ công» hồ sơ không; ma trận quyền Ban đã chốt chưa (câu cũ, còn mở)',
    luat: 'R-11: CHỈ MTTQ tạo hồ sơ. C-08: Ban là vai riêng. Bộ INT-02 không có cấp Ban (C13).',
    thucTe: 'BAN_DAN_CHU_TINH/XA_PHUONG có quyền trùng toàn bộ MTTQ cùng cấp, gồm «Thêm hồ sơ thủ công» và «Nhập hồ sơ từ Excel».',
    phuongAn: 'A) Ban được tạo hồ sơ → sửa R-11.\nB) Ban không được → lỗi cấu hình quyền Ban.',
    cases: ['INT02_310'] },
];

const CHUA_DO = /Chưa gửi thao tác|Không thực hiện được|Không đưa được|Chưa có tài khoản|Không đăng nhập được|Chưa có hồ sơ của đơn vị khác|không có form|không có địa bàn/;

function docCsv() {
  const txt = fs.readFileSync(path.join(here, 'phan-quyen-testcase.csv'), 'utf8').replace(/^\uFEFF/, '');
  const recs = []; let cur = []; let f = ''; let q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { cur.push(f); f = ''; }
    else if (c === '\n') { cur.push(f.replace(/\r$/, '')); recs.push(cur); cur = []; f = ''; } else f += c;
  }
  if (f || cur.length) { cur.push(f); recs.push(cur); }
  const h = recs[0];
  return Object.fromEntries(recs.slice(1).map((r) => [r[0], Object.fromEntries(h.map((k, i) => [k, r[i] ?? '']))]));
}

const xem = await ghiSheet('xemSheet', { chucNang: SHEET });
console.log('Trước:', JSON.stringify(xem.dem));
const dong = {};
for (let tu = 1; tu <= xem.last; tu += 60) {
  const r = await ghiSheet('docVung', { chucNang: SHEET, tuDong: tu, denDong: tu + 59, soCot: 12 });
  for (const d of r.dong) if (/^INT02_/.test(d.o[0])) dong[d.o[0]] = { ten: d.o[2], kyVong50: d.o[7], st: d.o[10], tt: d.o[11] };
}
const csv = docCsv();
const failed = Object.entries(dong).filter(([, v]) => v.st === 'Failed').map(([id]) => id);

const theoCauHoi = {};
for (const q of CAU_HOI) if (!q.khongDoi) for (const id of q.cases) theoCauHoi[id] = q.ma;
const doi = [];
const conFailed = [];
for (const [id, v] of Object.entries(dong)) {
  if (v.st === 'Blocked') continue;
  const kv = (csv[id]?.['Expected Result'] || '').trim();
  const tbd = /^- TBD/.test(v.kyVong50.trim());
  let lyDo = null;
  if (theoCauHoi[id]) lyDo = `chờ BA ${theoCauHoi[id]}`;
  else if (tbd) lyDo = 'kỳ vọng TBD';
  else if (v.st === 'Failed' && CHUA_DO.test(v.tt)) lyDo = 'chưa đo được';
  if (lyDo) doi.push({ id, truoc: v.st, lyDo, kvKhacCsv: v.kyVong50.replace(/\s+/g, ' ').trim() !== kv.replace(/\s+/g, ' ').slice(0, 50).trim() });
  else if (v.st === 'Failed') conFailed.push(id);
}
const tbdKhongCauHoi = doi.filter((d) => d.lyDo === 'kỳ vọng TBD').map((d) => d.id);
if (tbdKhongCauHoi.length) throw new Error(`Case TBD chưa gắn câu hỏi: ${tbdKhongCauHoi.join(', ')}`);
const dem = {};
for (const d of doi) { const k = `${d.truoc} → ${d.lyDo.startsWith('chờ BA') ? 'chờ BA' : d.lyDo}`; dem[k] = (dem[k] || 0) + 1; }
console.log(`Đổi sang Blocked: ${doi.length}`, JSON.stringify(dem));
console.log('Giữ Failed:', conFailed.join(', '));

// Kỳ vọng hiện hành: sheet có thể đã bị cap-nhat-rule.mjs ghi đè so với CSV.
const GHI_DE = {
  INT02_013: '- Deny: INT-05 actor là MTTQ. Vai này không tạo hồ sơ.',
  INT02_037: '- Deny: RPT-02 chỉ MTTQ và HĐND tự lập. Vai này không lập báo cáo.',
  INT02_038: '- Deny: RPT-02 chỉ MTTQ và HĐND tự lập. Vai này không lập báo cáo.',
  INT02_039: '- Deny: RPT-02 chỉ MTTQ và HĐND tự lập. Vai này không lập báo cáo.',
  INT02_044: '- Deny: RPT-02 chỉ MTTQ và HĐND tự lập. Vai này không lập báo cáo.',
  INT02_046: '- Deny: RPT-02 chỉ MTTQ và HĐND tự lập. Vai này không lập báo cáo.',
  INT02_142: '- Deny: WF-06, chỉ HĐND phê duyệt và công khai. MTTQ đang giữ hồ sơ vẫn không thấy nút công khai.',
  INT02_158: '- Deny: WF-06, chỉ HĐND phê duyệt và công khai. MTTQ đang giữ hồ sơ vẫn không thấy nút công khai.',
};
const kyVongHienHanh = (id) => {
  const v = dong[id];
  if (GHI_DE[id] && v.kyVong50.replace(/\s+/g, ' ').trim() === GHI_DE[id].slice(0, 50).trim()) return GHI_DE[id];
  const kv = (csv[id]?.['Expected Result'] || '').trim();
  if (v.kyVong50.replace(/\s+/g, ' ').trim() === kv.replace(/\s+/g, ' ').slice(0, 50).trim()) return kv;
  return `${v.kyVong50}… (sheet khác CSV — xem đủ trên sheet)`;
};

const out = path.join(here, 'cau-hoi-BA-phan-quyen-20261006.xlsx');
const sh1 = sheet([
  { cells: ['Mã câu hỏi', 'Câu hỏi', 'Luật / tài liệu hiện có', 'Quyền thực tế trên UAT (đo 06/10)', 'Phương án', 'Số case', 'Case ảnh hưởng', 'BA chốt', 'Ghi chú BA'] },
  ...CAU_HOI.map((q) => ({ cells: [q.ma, q.chuDe, q.luat, q.thucTe, q.phuongAn, String(q.cases.length), q.cases.join(', ') + (q.khongDoi ? ' (tham khảo — case không chấm phần này)' : ''), '', ''] })),
], [13, 36, 46, 52, 52, 8, 26, 22, 30], { canhGiua: [5] });
const sh2Rows = [{ cells: ['ID', 'Mã câu hỏi', 'Vai trò', 'Chức năng', 'Tên case (sheet)', 'Kỳ vọng hiện tại', 'Kết quả đo được (sheet)', 'BA chốt kỳ vọng'] }];
for (const q of CAU_HOI) {
  sh2Rows.push({ group: `${q.ma} · ${q.chuDe}` });
  for (const id of q.cases) {
    const v = dong[id] || {};
    sh2Rows.push({ cells: [id, q.ma, csv[id]?.Role || '', csv[id]?.Module || '', v.ten || '', kyVongHienHanh(id), v.tt || '', ''] });
  }
}
const sh2 = sheet(sh2Rows, [12, 13, 20, 18, 40, 60, 46, 36], { loc: true });
const sh3 = sheet([
  { cells: ['Mục', 'Nội dung'] },
  { cells: ['Mục đích', 'BA chốt kỳ vọng phân quyền cho các case INT-02 đang lệch giữa luật/tài liệu và cấu hình quyền thực tế.'] },
  { cells: ['Căn cứ quyền thực tế', `${QUYEN} và quyen-thuc-te-UAT-20261006.xlsx (đọc từ /admin/Identity/Roles lúc 16:39 06/10/2026, tài khoản admin_A)`] },
  { cells: ['Trạng thái case trên sheet', 'Các case trong file này đang để Blocked cho tới khi BA chốt. Sau khi chốt, QA sửa kỳ vọng và chạy lại.'] },
  { cells: ['Cách điền', 'Sheet «Cau hoi»: ghi phương án chọn (A/B/C) hoặc câu trả lời vào cột «BA chốt». Sheet «Case anh huong»: chỉ điền khi một case cần kỳ vọng khác với phương án chung.'] },
], [26, 110]);
fs.writeFileSync(out, workbook([
  { ten: 'Cau hoi', xml: sh1 },
  { ten: 'Case anh huong', xml: sh2 },
  { ten: 'Thong tin', xml: sh3 },
]));
console.log('Excel:', path.relative(repo, out));
const khacCsv = doi.filter((d) => d.kvKhacCsv && !GHI_DE[d.id]).map((d) => d.id);
if (khacCsv.length) console.log('Kỳ vọng sheet khác CSV (không có bản ghi đè):', khacCsv.join(', '));

const rows = doi.map((d) => ({ khoa: d.id, giaTri: { [xem.meta.statusCol]: 'Blocked' } }));
const thu = await ghiSheet('ghiTheoKhoa', { chucNang: SHEET, cotKhoa: xem.meta.idCol, rows, thu: !GHI });
console.log(GHI ? 'ĐÃ GHI' : 'CHẠY THỬ', 'khớp', thu.khop, '/', rows.length);
if (thu.khop !== rows.length) throw new Error('Số dòng khớp lệch — dừng');
const kq = { at: new Date().toISOString(), ghi: GHI, truoc: xem.dem, failed: failed.length, doi, conFailed };
if (GHI) {
  const sau = await ghiSheet('xemSheet', { chucNang: SHEET });
  kq.sau = sau.dem;
  console.log('Sau:', JSON.stringify(sau.dem));
}
const dir = path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-06-doi-chieu-quyen');
fs.mkdirSync(dir, { recursive: true });
const hhmm = kq.at.slice(11, 16).replace(':', '');
fs.writeFileSync(path.join(dir, `doi-trang-thai-${GHI ? '' : 'thu-'}${hhmm}Z.json`), JSON.stringify(kq, null, 1));
