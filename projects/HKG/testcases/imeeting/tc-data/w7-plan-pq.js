/**
 * Cây blueprint wave 7 — sheet 23 «Phân quyền tổng» (ma trận vai trò × route / nút / API). Nguồn sự thật cho ID (R-53).
 * Cổng 2 — QA ủy quyền (D-30). Mỗi lá: [mô tả, priority, ghi chú, kỹ thuật riêng?] — ghi chú gồm ref spec, ★happy, [PENDING Q-…],
 * [Observed KS 2026-10-08], [security], «Spec mismatch».
 * Ref: «MT-chờ dòng n» / «MT-QT dòng n» / «MT-TG dòng n» = sheet «Thao tác cho màn hình chờ» / «… màn quản trị» / «… màn hình tham gia» của
 * `Thao tác cho từng thành phần tham gia.xlsx` (dòng n = số dòng trong sheet, cột đọc từ chính file xlsx). «IMPACT §5.1» = IMPACT-iMeeting-20261006.md.
 * Phạm vi sheet này = CHỈ phần chưa phủ ở wave 1–6 và 7 (route × vai trò ngoài thanh_vien, vai trò theo phiên, đổi quyền giữa chừng,
 * API trái quyền ở màn quản trị gốc, đối chiếu ma trận ↔ UI). Phần đã phủ chỉ trỏ ID cũ trong bản blueprint (w7-bp-pq.md), không lặp lá.
 * Observed: chỉ nhãn có trong khảo sát wave 4–7 (menu theo vai trò, «Không đủ quyền truy cập», `/auth/unauthorized`). Đã áp khảo sát wave 7 (2026-10-09, K-06): ma trận route §6, ho_tro không vào được phòng khi phiên «Công bố» (R-75).
 * Dữ liệu (R-38, R-54): phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên …` — hậu tố sau `<RUN_ID>`; mọi bản ghi ghi qua API mang cùng tiền tố.
 */
const S = (prefix, sheet, ucs) => ({ prefix, sheet, ucs });
const U = (name, branches) => ({ name, branches });
const B = (tag, name, items) => ({ tag, name, items });

module.exports = S('HKG_PQ_', 'Phân quyền tổng', [
  U('Route quản trị × vai trò (lớp UI + Route)', [
    B('AUTHZ', 'Bốn route chỉ dành quản trị: Loại phiên · Phòng họp · Khách mời · QL lịch đơn vị', [
      ['chu_tri mở thẳng 4 route admin-only → không thấy lưới / nút Thêm; menu trái không có mục tương ứng (đối chiếu HKG_LPH_143 của thanh_vien)', 'P0', '[Observed KS 2026-10-09] chặn → `/auth/unauthorized`, «Không đủ quyền truy cập» (IMPACT §5.1 ghi trang trắng — lệch, xem khảo sát 2026-10-09) · [PENDING Q-HKG-67] kiểu chặn · HKG_LPH_143 · HKG_PH_123 · HKG_KM_128 · HKG_LH_76'],
      ['thu_ky mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'P1', '[Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]'],
      ['ho_tro mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'P1', '[Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]'],
      ['nguoi_duyet_tl mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'P1', '[Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]'],
      ['nguoi_uy_quyen mở thẳng 4 route admin-only → không thấy lưới / nút Thêm', 'P1', '[Observed KS 2026-10-09] `/auth/unauthorized` · IMPACT §5.1 · [PENDING Q-HKG-67]'],
      ['quan_ly: ghi nhận từng route trong 7 route quản trị (Loại phiên, Phòng, Khách mời, Mẫu phiếu, Phiếu lấy ý kiến, QL lịch đơn vị, Lịch họp đơn vị) vào được / chặn / có nút Thêm', 'P1', '[Observed KS 2026-10-09] quan_ly: Loại phiên, Phòng mở; Khách mời, QL lịch đơn vị, Mẫu phiếu chặn; Phiếu lấy ý kiến mở; Lịch họp đơn vị chưa quan sát route · IMPACT §5.1 (quan_ly thêm được Loại phiên, Phòng, Phiếu; xem Lịch họp đơn vị) · [PENDING Q-HKG-67] · [PENDING Q-HKG-167] · HKG_KM_128 · HKG_LH_77'],
    ]),
    B('AUTHZ', 'Route Phiếu: Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi', [
      ['thu_ky và ho_tro mở thẳng /admin/votings, /admin/votings/surveys, /admin/votings/my → ghi nhận từng route (đối chứng thanh_vien: unauthorized; chu_tri: Không đủ quyền / vào được)', 'P1', '[Observed KS 2026-10-08: thanh_vien, chu_tri — khảo sát wave 5 §1.1] · [Observed KS 2026-10-09] thu_ky, ho_tro: Mẫu phiếu và Phiếu lấy ý kiến chặn `/auth/unauthorized`; menu chỉ có «Phiếu của tôi» (route `/admin/votings/my` gõ thẳng chưa quét) · [PENDING Q-HKG-167] · HKG_MP_02 · HKG_MP_03 · HKG_PLQ_03'],
      ['nguoi_duyet_tl và nguoi_uy_quyen mở thẳng /admin/votings, /admin/votings/surveys, /admin/votings/my → ghi nhận từng route', 'P2', '[Observed KS 2026-10-08: thanh_vien, chu_tri] · [Observed KS 2026-10-09] Mẫu phiếu và Phiếu lấy ý kiến chặn `/auth/unauthorized`; menu có «Phiếu của tôi» · [PENDING Q-HKG-167]'],
      ['quan_ly mở thẳng /admin/votings và /admin/votings/surveys → ghi nhận có Thêm mới / Xóa không', 'P2', '[Observed KS 2026-10-09] quan_ly: Mẫu phiếu chặn `/auth/unauthorized`, Phiếu lấy ý kiến mở (nút Thêm / Xóa chưa quan sát) · IMPACT §5.1 (quan_ly thêm được Phiếu lấy ý kiến) · [PENDING Q-HKG-167]'],
    ]),
    B('CL', 'Cách chặn và route đặc biệt', [
      ['thanh_vien mở lần lượt 8 route cấm (Loại phiên, Phòng, Khách mời, QL lịch đơn vị, Mẫu phiếu, Phiếu lấy ý kiến, Lịch họp đơn vị, route không có trong menu) → lập bảng kiểu chặn (trang trắng / «Không đủ quyền truy cập» / /auth/unauthorized / về đăng nhập)', 'P2', '[Observed KS 2026-10-08: /auth/unauthorized + «Không đủ quyền truy cập» ở Mẫu phiếu, Phiếu lấy ý kiến] · [Observed KS 2026-10-09] cùng kiểu ở Loại phiên, Phòng, Khách mời, QL lịch đơn vị (Lịch họp đơn vị và route không có trong menu chưa quét — giữ nhánh trang trắng IMPACT §5.1) · Spec mismatch · [PENDING Q-HKG-67]'],
      ['Trang /auth/unauthorized: chép tiêu đề, nội dung, nút; bấm nút → đi đâu; F5 vẫn ở trang; chính tả', 'P3', '[Observed KS 2026-10-08: tiêu đề «Không đủ quyền truy cập»] · [Observed KS 2026-10-09] lại thấy ở mọi route quản trị · nút / nội dung còn lại chưa quan sát · D-29'],
      ['Ẩn danh mở thẳng 10 route (admin, meetings, scheduler, meeting-types, meeting-rooms, meeting-guests, votings, surveys, my-surveys, document-library) → mỗi route về /auth/login, không có response API trả dữ liệu', 'P0', 'Checklist 19 · HKG_DN_04 · HKG_TVT_04 · HKG_QTP_100 · HKG_MC_15 (đã phủ từng route lẻ — lá này quét cả bộ route một lượt)'],
      ['admin_A mở route không tồn tại /admin/khong-co-<RUN_ID> → ghi nhận trang 404 / trắng / chuyển hướng; không stack trace', 'P3', 'Checklist 19 · sàn R-28', 'EG'],
    ]),
    B('AUTHZ', 'Vượt route bằng URL (security)', [
      ['thanh_vien mở route admin-only bằng biến thể URL (HOA / thường, dấu / cuối, //, %2e%2e/, #) → vẫn bị chặn như bản chuẩn', 'P1', '[security] · authz-depth §3 cross-module'],
      ['thanh_vien thêm tham số giả quyền ?role=admin&isAdmin=true&userId=<id chu_tri> vào route admin-only → vẫn bị chặn, menu không đổi', 'P2', '[security] · tham số thăm dò (K-02), không phải tham số nghiệp vụ'],
      ['thanh_vien mở route admin-only, F12 › Network đọc response mọi request /api, /odata → không request nào trả danh sách Loại phiên / Phòng / Khách mời (UI trắng không đủ — dữ liệu không được lộ ở mạng)', 'P0', 'authz-depth §1 (UI ẩn không phải bảo mật) · HKG_LPH_143 · HKG_PH_123 · HKG_KM_128 (chỉ kiểm giao diện)'],
      ['chu_tri: bấm lần lượt từng mục menu trái → URL đúng route; mục không có trong menu → mở thẳng route bị chặn (menu và route khớp hai chiều)', 'P2', '[Observed KS 2026-10-08: menu chu_tri — khảo sát wave 6 §6] · HKG_TCH_10'],
    ]),
  ]),

  U('Đối chiếu ma trận quyền ↔ giao diện thật', [
    B('AUTHZ', 'Hỗ trợ (ho_tro): ma trận ba sheet không khớp nhau', [
      ['ho_tro trong phòng: điểm danh cá nhân và «Xác nhận tham gia» → ghi nhận từng nút (MT-TG chỉ cho Hỗ trợ xem màn chờ, xem chi tiết, điểm danh cá nhân; MT-chờ cho Đồng ý / Báo vắng)', 'P2', 'MT-TG dòng 3 · 4 · 5 · 6 · MT-chờ dòng 4 · 5 · Spec mismatch · [Observed KS 2026-10-09] ho_tro không vào được phòng khi phiên «Công bố» → phần trong phòng Blocked (L-02) · [PENDING Q-HKG-253] · L-02'],
      ['ho_tro trong phòng: ô «Nhập nội dung phát biểu…» và icon Biểu quyết → ghi nhận có không, gửi được không (MT-TG dòng 46–51, 63–69 không có cột Hỗ trợ)', 'P2', 'MT-TG dòng 46–51 · 63–69 · IMPACT §5.1 (ô phát biểu hiện với Hỗ trợ — [Observed KS 2026-10-09] chưa vào được phòng nên chưa kiểm chứng) · Spec mismatch · Blocked (L-02) · [PENDING Q-HKG-253]'],
      ['ho_tro trong phòng: icon Ghi chú, Tài liệu → ghi nhận mở được không, thêm ghi chú được không (MT-TG dòng 70–74 không có cột Hỗ trợ)', 'P2', 'MT-TG dòng 70–74 · Spec mismatch · [Observed KS 2026-10-09] ho_tro chưa vào được phòng → Blocked (L-02) · [PENDING Q-HKG-253] · HKG_GCN_70 · HKG_TLP_127'],
    ]),
    B('AUTHZ', 'Bảng icon thanh công cụ đáy theo vai trò', [
      ['thu_ky, thanh_vien, ho_tro vào phòng → chép đủ icon thanh công cụ đáy mỗi vai trò; đối chiếu chu_tri (Điều hành, Tài liệu, Ghi chú, Biểu quyết, Thành phần, Nhắn tin, Hỗ trợ, Rời phòng)', 'P2', '[Observed KS 2026-10-08: thanh công cụ chu_tri — khảo sát wave 6 §6] · [Observed KS 2026-10-09] thu_ky có Điều hành + đủ icon như chu_tri; Nhắn tin = toast «Tính năng đang phát triển» (lượt 1), lượt 2 không còn icon `message` ở chu_tri, thu_ky (chưa kết luận); Hỗ trợ = panel 4 tab ở chu_tri; ho_tro Blocked (chưa vào được phòng); thanh_vien chưa quan sát · IMPACT §5.1 (Điều hành chỉ chủ trì) · MT-TG dòng 52–62 (Chủ trì và Thư kí) · HKG_DHP_06 · HKG_DHP_07 · [PENDING Q-HKG-253] (phần ho_tro) · L-02'],
    ]),
    B('AUTHZ', 'Vai trò chưa có trong ma trận hoặc chưa có tài khoản', [
      ['Người quản trị cuộc họp (UpdateSuper): cột và dòng 15–28 của MT-QT không có dấu x; chưa có tài khoản → ghi nhận, Blocked', 'P2', 'MT-QT dòng 15–28 · README §2 · [PENDING Q-HKG-252] · [PENDING Q-HKG-01]'],
      ['nguoi_uy_quyen sau khi Đồng ý ủy quyền: màn chờ có Đồng ý / Báo vắng / Tham gia phiên họp, không có «Ủy quyền thay mặt» (ủy quyền tiếp)', 'P1', 'MT-chờ dòng 4 · 5 · 6 · 7 (cột Người được ủy quyền không có dòng 6) · [PENDING Q-HKG-121] · HKG_UQ_30 · HKG_UQ_45'],
    ]),
  ]),

  U('Quyền gắn với từng phiên (vai trò theo phiên, không theo tài khoản)', [
    B('AUTHZ', 'Cùng tài khoản, vai trò khác nhau ở hai phiên', [
      ['chu_tri là Chủ trì phiên A và chỉ là Người tham gia phiên B → ở A có nút «Quản trị» và mở được panel; ở B không có nút «Quản trị», mở thẳng URL panel B bị chặn', 'P0', 'MT-QT dòng 3–14 (cột Chủ trì) · README §4.1 · HKG_QTP_01 · HKG_QTP_03 · [PENDING Q-HKG-94]'],
      ['thanh_vien được gán Thư ký phiên A, Người tham gia phiên B → ở A có nút «Quản trị» và mở được panel; ở B không có', 'P1', 'MT-QT dòng 3–14 (cột Thư kí) · HKG_QTP_02 · [PENDING Q-HKG-94]'],
    ]),
    B('ST', 'Thêm, gỡ, đổi thành phần khi người đó đang đăng nhập', [
      ['admin_A thêm nguoi_uy_quyen vào phiên Công bố khi nguoi_uy_quyen đang đăng nhập → F5 (không đăng nhập lại) thấy phiên ở Trang chủ và mở được màn chờ', 'P1', 'MT-chờ dòng 3 · [PENDING Q-HKG-254] hiệu lực đổi quyền · [PENDING Q-HKG-97] sửa phiên Công bố'],
      ['thanh_vien đang mở màn chờ phiên Công bố; thu_ky xóa thanh_vien khỏi thành phần (thao tác HKG_DHP_112) → thanh_vien bấm «Xác nhận tham gia» / F5 → bị chặn, không ghi nhận xác nhận', 'P0', 'MT-chờ dòng 4 · [PENDING Q-HKG-254] · HKG_DHP_112 · HKG_MC_14', 'ST'],
      ['Sau khi bị gỡ, thanh_vien phát lại request tải tài liệu / đọc chi tiết phiên (Bearer cũ) → 4xx, không lộ dữ liệu phiên', 'P0', '[security] · [PENDING Q-HKG-254] · R-72 · HKG_TLT_94', 'ST'],
      ['thu_ky đang mở panel Quản trị; admin_A đổi Thư ký sang thanh_vien → thu_ky bấm Duyệt tài liệu ở tab đang mở → server từ chối, tài liệu giữ Chờ duyệt', 'P1', '[security] · race · [PENDING Q-HKG-254] · [PENDING Q-HKG-97] · MT-QT dòng 14'],
      ['Phiên bị Hủy: thanh_vien phát lại request Xác nhận tham gia (mẫu lấy trước khi Hủy) → ghi nhận mã HTTP và trạng thái người dự', 'P2', '[security] · [PENDING Q-HKG-115] thao tác theo trạng thái · HKG_MC_16', 'ST'],
    ]),
    B('AUTHZ', 'Phạm vi dữ liệu và dò tồn tại (API)', [
      ['thanh_vien (không được mời) gọi API chi tiết phiên với id phiên thật và id không tồn tại → so mã HTTP và thân phản hồi hai trường hợp', 'P1', '[security] · ID enumeration · [PENDING Q-HKG-256] 403 hay 404 · authz-depth §3'],
      ['thanh_vien gọi API danh sách phiên kèm $count=true, $top=1 → số đếm chỉ tính phiên được phép, không lộ tổng số phiên hệ thống', 'P1', '[security] · authz-depth §3 data scope · HKG_DSP_85 (chỉ kiểm danh sách)'],
      ['thanh_vien, chu_tri gọi API danh sách người dùng của ô chọn thành phần / ủy quyền → ghi nhận trả bao nhiêu người, trường nào (có email không)', 'P2', '[security] · authz-depth §3 autocomplete · [PENDING Q-HKG-257]'],
    ]),
  ]),

  U('Điều hành phiên: thao tác theo ma trận màn tham gia', [
    B('AUTHZ', 'Thư ký làm được như Chủ trì (đối chứng)', [
      ['thu_ky Bắt đầu nội dung được; Kết thúc nội dung và Kết thúc điểm danh chỉ chủ trì', 'P1', 'MT-TG dòng 56 · 57 · 58 · D-91 · HKG_DHP_06 · L-02'],
      ['thu_ky Kết thúc phiên họp → phiên sang Hoàn thành', 'P1', 'MT-TG dòng 59 · HKG_VDP_44 (chu_tri) · L-02'],
    ]),
    B('AUTHZ', 'API điều hành bằng phiên của người không có quyền', [
      ['thanh_vien phát lại request Bắt đầu nội dung / Kết thúc nội dung (mẫu của chu_tri) → 4xx, nội dung giữ nguyên trạng thái', 'P0', '[security] · MT-TG dòng 56 · 57 · HKG_DHP_95 (chỉ Bắt đầu / Kết thúc phiên) · L-02'],
      ['thanh_vien phát lại request Kết thúc điểm danh / Bật điểm danh tự động / Điểm danh tất cả / Xác nhận tham gia tất cả → 4xx, số đếm không đổi', 'P0', '[security] · MT-TG dòng 11 · 12 · 13 · 58 · HKG_DHP_96 (chỉ điểm danh hộ) · L-02'],
      ['ho_tro phát lại cùng nhóm request điều hành (Bắt đầu / Kết thúc nội dung, Kết thúc điểm danh, Điểm danh tất cả) → 4xx', 'P1', '[security] · MT-TG dòng 11 · 12 · 56–58 (Hỗ trợ không có) · L-02'],
      ['thanh_vien phát lại request Chỉnh sửa thời gian phiên Đang diễn ra → 4xx, giờ giữ nguyên', 'P1', '[security] · IMPACT §5.1 (Điều hành › Chỉnh sửa thời gian) · L-02'],
    ]),
  ]),

  U('API quản trị trái quyền (tài nguyên gốc)', [
    B('AUTHZ', 'Sửa, xóa bản ghi quản trị bằng phiên không phải admin', [
      ['thanh_vien phát lại request Sửa và Xóa Loại phiên (mẫu của admin_A) → 4xx, bản ghi giữ nguyên', 'P0', '[security] · R-60 · R-72 · HKG_LPH_145 (chỉ Tạo)'],
      ['thanh_vien phát lại request Sửa và Xóa Phòng họp (mẫu của admin_A) → 4xx, bản ghi giữ nguyên', 'P0', '[security] · R-60 · R-72 · HKG_PH_125 (chỉ Tạo)'],
      ['thanh_vien phát lại request Sửa và Xóa Khách mời (mẫu của admin_A) → 4xx, bản ghi giữ nguyên', 'P0', '[security] · R-60 · R-72 · HKG_KM_129 (chỉ danh sách + Tạo)'],
      ['chu_tri phát lại request Tạo Loại phiên, Phòng họp, Khách mời (mẫu của admin_A) → 4xx, không tạo bản ghi nào', 'P1', '[security] · R-60 · IMPACT §5.1'],
      ['quan_ly (thêm được Loại phiên, Phòng theo IMPACT) phát lại Sửa và Xóa Loại phiên, Phòng do admin_A tạo → ghi nhận 2xx hay 4xx và bản ghi còn / đổi', 'P1', '[security] · IMPACT §5.1 · [PENDING Q-HKG-67] · [PENDING Q-HKG-54]'],
    ]),
    B('AUTHZ', 'Xóa hàng loạt phiên', [
      ['thanh_vien phát lại request xóa hàng loạt phiên (mẫu của admin_A, danh sách id lẫn phiên QA của admin_A) → 4xx, không phiên nào bị xóa', 'P0', '[security] · authz-depth §3 bulk · khảo sát wave 4–6 (`POST /api/meeting-config/deletes`) · R-81'],
      ['chu_tri xóa phiên Bản nháp do admin_A tạo (chu_tri được gán Chủ trì) bằng API → ghi nhận 2xx hay 4xx', 'P1', '[security] · [PENDING Q-HKG-93] ai được tạo / xóa phiên · [PENDING Q-HKG-94]'],
    ]),
    B('EG', 'Mã lỗi, nội dung lỗi, danh tính giả (cross-module)', [
      ['Cùng một request GET danh sách Loại phiên với 3 danh tính: không Authorization, Bearer thanh_vien, Bearer admin_A → ghi nhận 3 mã HTTP; không mã nào 5xx', 'P1', '[security] · authz-depth §3 cross-module · [PENDING Q-HKG-256]'],
      ['Thân phản hồi lỗi 401 / 403 của các request trên → không lộ stack trace, đường dẫn máy chủ, tên bảng, phiên bản, số bản ghi', 'P2', '[security] · authz-depth §3 · [PENDING Q-HKG-256] · sàn R-28'],
      ['Không Authorization: gọi 5 request đã chép (danh sách phiên, Loại phiên, Phòng, Khách mời, thông báo) → 401, không dữ liệu', 'P0', '[security] · Checklist 19 · HKG_DN_45 (token cũ sau đăng xuất)'],
      ['Bearer của thanh_vien bị cắt 1 ký tự cuối (sai chữ ký) và Bearer rỗng «Bearer » → 401, không 5xx', 'P1', '[security] · sàn R-28'],
      ['Giải mã payload Bearer của thanh_vien (chỉ đọc), đổi claim vai trò / id người dùng, giữ chữ ký cũ → gửi → 401 / 403, không nhận quyền mới', 'P0', '[security] · authz-depth §3 tự nâng quyền · claim lấy từ token thật, không bịa tên claim'],
      ['Request của thanh_vien kèm header giả danh tính (X-User-Id, X-Role: admin, X-Forwarded-For) → quyền không đổi, vẫn bị chặn ở route admin-only', 'P2', '[security] · dữ liệu thăm dò (K-02)'],
      ['tài khoản QA riêng (vai trò như thanh_vien) gửi request cập nhật hồ sơ tài khoản của mình kèm trường vai trò / isAdmin (mass assignment) → trường bị bỏ qua, menu và quyền không đổi sau F5', 'P0', '[security] · authz-depth §3 tự nâng quyền · endpoint lấy từ DevTools; không có request hồ sơ → Blocked'],
      ['thanh_vien sửa tham số userId trong request thông báo / lịch thành id chu_tri → không nhận dữ liệu của chu_tri', 'P1', '[security] · IDOR · HKG_LH_81 (chỉ lịch cá nhân) · HKG_TCH_22'],
    ]),
  ]),

  U('Đổi quyền, tài khoản và phiên trình duyệt', [
    B('AUTHZ', 'Phiên đăng nhập trong trình duyệt', [
      ['thanh_vien sửa giá trị lưu ở Local / Session Storage (tên, vai trò) thành giá trị admin → F5 → menu không thêm mục admin, route admin-only vẫn chặn', 'P0', '[security] · authz-depth §3 session · HKG_DN_46 (chỉ kiểm sau đăng xuất)'],
      ['Hai tab cùng trình duyệt: tab A thanh_vien, tab B đăng nhập chu_tri → tab A bấm menu / gửi 1 thao tác → ghi nhận request mang danh tính nào', 'P1', 'authz-depth §3 session · HKG_DN_38 (cửa sổ ẩn danh độc lập) · HKG_DN_43 (đăng xuất tab khác)', 'ST'],
      ['chu_tri đăng xuất, thanh_vien đăng nhập cùng trình duyệt, bấm Back / Forward → không hiện lại trang quản trị phiên của chu_tri', 'P1', 'authz-depth §3 cross-module · HKG_DN_41 (Back sau đăng xuất)', 'ST'],
      ['admin_A đổi vai trò / nhóm quyền của thanh_vien khi thanh_vien đang đăng nhập → thanh_vien thao tác kế tiếp theo quyền mới, không tin token cũ', 'P1', '[PENDING Q-HKG-254] · [PENDING Q-HKG-45] màn quản lý quyền không còn trên menu · Blocked tới khi có đường đổi quyền', 'ST'],
      ['admin_A vô hiệu hóa tài khoản đang đăng nhập → request kế tiếp của tài khoản đó 401, không tiếp tục xem dữ liệu', 'P1', '[PENDING Q-HKG-254] · [PENDING Q-HKG-45] · D-22 (không đổi tài khoản test thật) · Blocked', 'ST'],
    ]),
  ]),

  U('Nhiều vai trò và ủy quyền', [
    B('AUTHZ', 'Một người nhiều vai trò trong cùng phiên', [
      ['chu_tri vừa là Chủ trì vừa nằm trong Người tham gia của cùng phiên → ghi nhận nút, đếm thành phần, không xung đột quyền', 'P2', 'README §4 (nhiều vai cùng lúc) · [PENDING Q-HKG-80] · [PENDING Q-HKG-118]'],
      ['thanh_vien vừa Người tham gia vừa Người chuẩn bị tài liệu vừa Người duyệt chủ đề CĐ1 → chỉ chép quyền thực tế, không suy luận rule gộp', 'P2', 'authz-depth §3 multi-role · [PENDING Q-HKG-255] · HKG_TLP_21 · HKG_TLT_89'],
    ]),
    B('AUTHZ', 'Ủy quyền cấp và thu hồi quyền', [
      ['nguoi_uy_quyen có ủy quyền đang chờ (chưa Đồng ý): mở được màn chờ, mục Thông tin người tham dự chép nguyên văn; phát lại request tải tài liệu phiên bằng Bearer của mình → 4xx', 'P0', '[security] · README §2 (đồng ý rồi mới có quyền) · Phân tích ủy quyền dòng 13 · HKG_UQ_24 · HKG_UQ_72 · HKG_TLP_128'],
      ['nguoi_uy_quyen đã Đồng ý rồi người ủy quyền Hủy ủy quyền → nguoi_uy_quyen mất quyền: phát lại request tải tài liệu bằng Bearer cũ → 4xx', 'P1', '[security] · README §2 · [PENDING Q-HKG-112] hủy ủy quyền · [PENDING Q-HKG-254] hiệu lực token · HKG_UQ_46 · HKG_UQ_73'],
      ['thanh_vien đã ủy quyền cho nguoi_uy_quyen và người nhận đã Đồng ý → thanh_vien mở màn chờ: ghi nhận nút Xác nhận tham gia / Báo vắng / Ủy quyền thay mặt còn không và trạng thái hiển thị', 'P2', 'Phân tích ủy quyền dòng 13–14 · [PENDING Q-HKG-112] · HKG_UQ_30'],
    ]),
  ]),

  U('Bổ sung sau review Jordan W7 (nối cuối, R-64)', [
    B('AUTHZ', 'Quyền theo phiên và theo thao tác quản trị (API, màn chờ)', [
      ['thanh_vien và ho_tro phát lại request «Cập nhật trạng thái tham dự» ở panel Quản trị › Thành phần tham dự (mẫu của chu_tri) → 4xx, trạng thái thành phần giữ nguyên', 'P1', '[security] · BR-07 · MT-QT dòng 3–14 · R-60 · R-72 · HKG_QTP_87 · HKG_QTP_93 (chỉ API Duyệt tài liệu)'],
      ['chu_tri (Chủ trì phiên A, chỉ là Người tham gia phiên B) phát lại request Bắt đầu nội dung với id nội dung của phiên B → 4xx, nội dung phiên B giữ nguyên', 'P1', '[security] · BR-05 quyền theo phiên · HKG_QTP_96 (chỉ API Duyệt chéo phiên) · L-02'],
      ['nguoi_duyet_tl và nguoi_uy_quyen mở thẳng màn chờ của phiên không được mời (/admin/meetings/scheduler?meetingId=<id>) → bị chặn hoặc trống, không thấy tiêu đề / thành phần / tài liệu', 'P2', 'IDOR giao diện · nhánh API đã có ở HKG_PQ_31'],
    ]),
  ]),
]);
