# Map test case cũ → mới — phạm vi wave 1

> Bộ cũ `_luu-tru-UI-cu/testcase_HKG_shared_20260828.xlsx` (UI cũ, sheet «Test Cases») → bộ mới `testcase_HKG.xlsx` (iMeeting). Chỉ gồm case cũ thuộc Loại phiên họp · Phòng họp · Khách mời (nhóm MOD-F08 + smoke 95–97). Case cũ của các màn khác **chưa có case thay thế** cho tới wave 2–7. Bộ cũ vẫn lấy lại được từ lịch sử git.

| ID cũ | Tên cũ | ID mới | Ghi chú |
|---|---|---|---|
| HKG_SM_95 | [Web] Quản lý loại phiên họp — danh sách load | HKG_LPH_01 | Smoke mở màn |
| HKG_SM_96 | [Web] Quản lý phòng họp — danh sách load | HKG_PH_01 | Smoke mở màn |
| HKG_SM_97 | [Web] Quản lý khách mời — danh sách load | HKG_KM_01 | Smoke mở màn |
| HKG_REG_192 | [Web] Tạo loại phiên mới | HKG_LPH_55, HKG_LPH_56 |  |
| HKG_REG_193 | [Web] Sửa tên/mô tả loại phiên | HKG_LPH_119 |  |
| HKG_REG_194 | [Web] Vô hiệu hóa loại phiên | HKG_LPH_124 |  |
| HKG_REG_195 | [Web] ✗ Xóa loại đang gắn phiên active | HKG_LPH_135 |  |
| HKG_REG_196 | [Web] Tìm/lọc danh sách loại phiên | HKG_LPH_29…HKG_LPH_48 | Tách thành từng case tìm/lọc |
| HKG_REG_197 | [Web] ✗ Tên loại phiên trùng | HKG_LPH_73, HKG_LPH_122 |  |
| HKG_REG_198 | [Web] ✗ Bỏ trống tên loại phiên bắt buộc | HKG_LPH_59, HKG_LPH_123 |  |
| HKG_REG_199 | [Web] Gán loại phiên khi tạo phiên mới | HKG_LPH_139, HKG_LPH_141 |  |
| HKG_REG_200 | [Web] Đổi loại phiên trên phiên Nháp | HKG_LPH_140 |  |
| HKG_REG_201 | [Web] ✗ Đổi loại trên phiên đã Công bố | HKG_LPH_125 | Phần «đổi loại trên phiên Công bố» thuộc màn Phiên họp — wave sau |
| HKG_REG_202 | [Web] Tạo phòng họp mới | HKG_PH_45, HKG_PH_46 |  |
| HKG_REG_203 | [Web] Sửa sức chứa/địa điểm phòng | HKG_PH_108 | Form mới không còn «Sức chứa» (Q-HKG-44) |
| HKG_REG_204 | [Web] Upload sơ đồ phòng từ thư viện | HKG_PH_100, HKG_PH_101, HKG_PH_102 |  |
| HKG_REG_205 | [Web] Gán phòng cho phiên | HKG_PH_113, HKG_PH_114 | Gán phòng cho phiên nằm trong điều kiện trước của case |
| HKG_REG_206 | [Web] ✗ Xóa phòng đang gắn phiên tương lai | HKG_PH_118 |  |
| HKG_REG_207 | [Web] Vô hiệu phòng họp | HKG_PH_47, HKG_PH_40 |  |
| HKG_REG_208 | [Web] Tìm/lọc phòng họp | HKG_PH_23…HKG_PH_41 | Tách thành từng case tìm/lọc |
| HKG_REG_209 | [Web] ✗ Trùng mã/tên phòng | HKG_PH_64, HKG_PH_49, HKG_PH_51 | Mã phòng nay tự sinh, chỉ đọc |
| HKG_REG_210 | [Web] Cấu hình thiết bị phòng (nếu có UI) |  | BỎ — màn mới không có UI thiết bị phòng |
| HKG_REG_211 | [Web] ✗ Sức chứa = 0 hoặc âm |  | BỎ — không còn trường Sức chứa (Q-HKG-44) |
| HKG_REG_211_1 | [Web] ✗ Sức chứa = -1 |  | BỎ — không còn trường Sức chứa (Q-HKG-44) |
| HKG_REG_211_2 | [Web] ✗ Sức chứa = 1.5 (thập phân) |  | BỎ — không còn trường Sức chứa (Q-HKG-44) |
| HKG_REG_211_3 | [Web] ✗ Sức chứa = 1e10 (ký hiệu KH) |  | BỎ — không còn trường Sức chứa (Q-HKG-44) |
| HKG_REG_211_4 | [Web] Sức chứa = 1 (biên dưới hợp lệ) |  | BỎ — không còn trường Sức chứa (Q-HKG-44) |
| HKG_REG_211_5 | [Web] ✗ Sức chứa = 0 |  | BỎ — không còn trường Sức chứa (Q-HKG-44) |
| HKG_REG_212 | [Web] Phòng ảo / không địa điểm | HKG_PH_69, HKG_PH_78 | Phòng không tọa độ |
| HKG_REG_213 | [Web] Liên kết nhiều phiên cùng phòng — quan sát | HKG_PH_114 |  |
| HKG_REG_214 | [Web] Export danh sách phòng (nếu có) |  | BỎ — màn mới không có nút xuất file |
| HKG_REG_215 | [Web] ✗ User thường không CRUD phòng | HKG_PH_123, HKG_PH_125 |  |
| HKG_REG_216 | [Web] Tạo khách mời | HKG_KM_46, HKG_KM_47 |  |
| HKG_REG_217 | [Web] Gán khách vào phiên | HKG_KM_126 | Gán khách vào Phiên họp — wave sau |
| HKG_REG_218 | [Web] ✗ Email khách sai định dạng | HKG_KM_80…HKG_KM_88, HKG_KM_149 |  |
| HKG_REG_219 | [Web] Vô hiệu khách mời | HKG_KM_48, HKG_KM_38, HKG_KM_39 |  |

---

# Map test case cũ → mới — phạm vi wave 2 (Phiên họp)

> Case cũ thuộc vòng đời, tạo/sửa, danh sách phiên họp → sheet «Phiên họp - Danh sách / Tạo sửa / Vòng đời» (2026-10-07). Case cũ về tài liệu, phiếu, điểm danh, phát biểu, ủy quyền, sơ đồ chỗ ngồi, màn chờ **chưa có case thay thế** cho tới wave 3–7.

| ID cũ | Tên cũ | ID mới | Ghi chú |
|---|---|---|---|
| HKG_SM_04 | [Both] Xem lịch/danh sách có phiên họp mà tài khoản được mời | HKG_VDP_09, HKG_VDP_83 | Phần lịch cá nhân; màn Lịch chi tiết ở wave sau |
| HKG_SM_07 | [Both] Phiên không được mời không xuất hiện trên lịch của user | HKG_VDP_13, HKG_VDP_19, HKG_DSP_84 |  |
| HKG_SM_08 | [Both] Chủ trì bắt đầu phiên họp — trạng thái chuyển sang đang họp | HKG_VDP_38 | Thay case recheck L-02 / ADO #7982 trên iMeeting |
| HKG_SM_12 | [Web] Không cho kết thúc phiên khi phiên chưa bắt đầu | HKG_VDP_69, HKG_VDP_42 | Panel phiên chưa bắt đầu không có Kết thúc |
| HKG_SM_53 | [Web] Tạo phiên nháp — set Ngày bắt đầu và Thời gian bắt đầu (và kết thúc) hợp lệ rồi lưu | HKG_TSP_08, HKG_TSP_58 |  |
| HKG_SM_55 | [Web] Không lưu được khi Thời gian kết thúc trước Thời gian bắt đầu (cùng ngày) | HKG_TSP_71, HKG_TSP_72 | Tách biên = và trước 1 phút |
| HKG_SM_56 | [Web] Không lưu được khi Ngày kết thúc trước Ngày bắt đầu | HKG_TSP_74 |  |
| HKG_SM_57 | [Web] Không lưu được khi bỏ trống Ngày bắt đầu hoặc Thời gian bắt đầu (field bắt buộc) | HKG_TSP_63, HKG_TSP_64 | Mỗi ô trống một case (R-51) |
| HKG_SM_58 | [Web] Thời gian bắt đầu trong quá khứ — ghi nhận chặn hoặc cho phép (không Fail oan) | HKG_TSP_69, HKG_TSP_70 | PENDING Q-HKG-90 |
| HKG_SM_62 | [Web] Thư ký (vai gán trên phiên) được bắt đầu phiên — phân quyền khác SM_08 | HKG_VDP_39 |  |
| HKG_SM_66 | [Web] Gửi duyệt phiên nháp QA-AUTOTEST — trạng thái chuyển «Chờ duyệt» | HKG_VDP_01 |  |
| HKG_SM_67 | [Web] Quản lý lịch đơn vị duyệt phiên — trạng thái «Công bố» | HKG_VDP_08 |  |
| HKG_SM_68 | [Web] QL lịch đơn vị từ chối phiên — quay về sửa và gửi duyệt lại | HKG_VDP_14, HKG_VDP_18 |  |
| HKG_SM_69 | [Web] Hủy phiên họp từ modal cấu hình — trạng thái «Đã hủy» (D-09) | HKG_VDP_29 |  |
| HKG_SM_72 | [Web] Thông báo mời phiên họp trên chuông — mở được chi tiết phiên | HKG_VDP_05, HKG_VDP_09 |  |
| HKG_SM_85 | [Web] Sao chép phiên từ grid — tiêu đề trống (UC) · nhập tiêu đề → Bản nháp trên list | HKG_TSP_144, HKG_TSP_145 |  |
| HKG_SM_87 | [Web] Sửa phiên đã Công bố — trạng thái quay Chờ duyệt (README §4.1) | HKG_VDP_22, HKG_VDP_23 |  |
| HKG_SM_88 | [Web] Không bắt đầu phiên khi chưa Công bố — Bản nháp / Chờ duyệt | HKG_VDP_42, HKG_VDP_78 |  |
| HKG_SM_91 | [Web] Thành viên thường không mở được Quản trị phiên trên grid | HKG_VDP_40, HKG_DSP_80 | Một phần — quyền mở panel Quản trị của thành viên |
| HKG_SM_92 | [Web] Hủy phiên Công bố — thành phần nhận thông báo (README §4.1) | HKG_VDP_29 |  |
| HKG_REG_001 | [Web] Nháp ──gửi duyệt──► Chờ duyệt ──duyệt──► Công bố | HKG_VDP_01, HKG_VDP_08 |  |
| HKG_REG_002 | [Web] Chờ duyệt ──từ chối(+lý do)──► Nháp ──sửa──► gửi lại | HKG_VDP_14, HKG_VDP_18 |  |
| HKG_REG_003 | [Both] Công bố ──bắt đầu──► Đang diễn ra ──kết thúc──► Đã kết thúc | HKG_VDP_37, HKG_VDP_43 |  |
| HKG_REG_004 | [Web] ✗ Bắt đầu phiên từ Nháp / Chờ duyệt | HKG_VDP_42, HKG_VDP_78 |  |
| HKG_REG_005 | [Web] ✗ Sửa phiên khi trạng thái Đã kết thúc (D-09) | HKG_VDP_47 |  |
| HKG_REG_007 | [Web] Hủy phiên (người tạo) + quan sát thông báo | HKG_VDP_29 |  |
| HKG_REG_008 | [Web] Hủy phiên (QL lịch đơn vị) | HKG_VDP_32 | PENDING Q-HKG-99 |
| HKG_REG_009 | [Web] Sửa sau Công bố → phải duyệt lại | HKG_VDP_22, HKG_VDP_82 |  |
| HKG_REG_010 | [Web] Sao chép phiên → tiêu đề trống (UC) · nhập tiêu đề → Bản nháp | HKG_TSP_144, HKG_TSP_145 |  |
| HKG_REG_011 | [Web] ✗ Gửi duyệt khi thiếu field bắt buộc | HKG_VDP_04 |  |
| HKG_REG_012 | [Web] ✗ Duyệt phiên khi user không có quyền QL lịch đơn vị | HKG_VDP_12, HKG_VDP_77 |  |
| HKG_REG_013 | [Web] Quan sát thông báo khi duyệt / từ chối / hủy phiên | HKG_VDP_05, HKG_VDP_09, HKG_VDP_14, HKG_VDP_29 |  |
| HKG_REG_014 | [Both] Badge trạng thái phiên khớp D-08 trên list và chi tiết | HKG_DSP_11, HKG_DSP_59 |  |
| HKG_REG_015 | [Web] off → chuẩn bị TL trước và sau công bố | HKG_TSP_106, HKG_TSP_107 | Chỉ phần công tắc; hiệu lực lên tài liệu ở wave 4 |
| HKG_REG_016 | [Web] on → chuẩn bị TL chỉ sau công bố | HKG_TSP_106 | Chỉ phần công tắc; hiệu lực lên tài liệu ở wave 4 |
| HKG_REG_019 | [Web] Thêm cá nhân + đơn vị + nhóm người dùng vào phiên | HKG_TSP_89, HKG_TSP_93, HKG_TSP_162 |  |
| HKG_REG_021 | [Web] Gán chủ trì · thư ký · hỗ trợ · quản trị phiên | HKG_TSP_09 | Vai «quản trị phiên» chưa thấy trên form iMeeting |
| HKG_REG_023 | [Web] Xóa thành phần trước khi Công bố | HKG_TSP_140 |  |
| HKG_REG_025 | [Web] Phiên nhiều nội dung — thêm 2 nội dung + thứ tự | HKG_TSP_115 |  |
| HKG_REG_029 | [Web] Phiên qua ngày (bắt đầu hôm nay, kết thúc ngày mai) | HKG_TSP_75 |  |
| HKG_REG_030 | [Web] Đổi giờ sau Công bố — quan sát có cần duyệt lại | HKG_VDP_22 |  |
| HKG_REG_033 | [Web] Filter/tìm phiên trên grid cấu hình | HKG_DSP_38…HKG_DSP_70 | Tách thành từng case tìm/lọc |
| HKG_REG_069 | [Web] Xem chi tiết phiên (thời gian, địa điểm, TP) | HKG_TSP_134 | Chi tiết phiên ở màn chờ người dự — wave sau |
| HKG_REG_081 | [Web] Phiên đã hủy — màn chờ không thao tác | HKG_VDP_33, HKG_VDP_34 | Một phần — màn chờ ở wave sau |
| HKG_REG_082 | [Web] Phiên đã kết thúc — chỉ xem | HKG_VDP_47, HKG_VDP_48 | Một phần — màn chờ ở wave sau |
| HKG_REG_213 | [Web] Liên kết nhiều phiên cùng phòng — quan sát | HKG_TSP_51, HKG_VDP_80 | PENDING Q-HKG-101 |

---

# Map test case cũ → mới — phạm vi wave 3 (Người tham dự)

> Case cũ về màn chờ, ủy quyền, điều hành trong phiên (bắt đầu/kết thúc, nội dung, điểm danh, thành phần) và diễn biến/phát biểu → sheet «Màn chờ · Ủy quyền · Trong phiên - Điều hành · Trong phiên - Diễn biến» (2026-10-07, 402 TC sau review Jordan W3). Case cũ chỉ về tài liệu, phiếu/biểu quyết, sơ đồ chỗ ngồi, ghi chú cá nhân và case `[Mobile]` **không nằm trong bảng này** — chưa có case thay thế cho tới wave của màn đó. Dòng ghi «Chưa có case thay thế» là khoảng trống thật của wave 3, không phải bỏ có chủ đích.

| ID cũ | Tên cũ | ID mới | Ghi chú |
|---|---|---|---|
| HKG_SM_05 | [Both] Mở chi tiết phiên họp từ lịch | HKG_MC_02 | Phần web |
| HKG_SM_09 | [Both] Điểm danh thủ công — xác nhận có mặt | HKG_DHP_50, HKG_DHP_51 | Tự điểm danh và chủ trì điểm danh hộ |
| HKG_SM_10 | [Both] Điểm danh — báo vắng trong phiên đang họp | HKG_DHP_52, HKG_DHP_59 |  |
| HKG_SM_52 | [Both] Thống kê thành phần — số đã tham gia / chưa tham gia (hoặc vắng) khớp dữ liệu điểm danh | HKG_DHP_49, HKG_DHP_62…HKG_DHP_65, HKG_DHP_109, HKG_DHP_110 |  |
| HKG_SM_13 | [Both] Người tham gia đăng ký phát biểu | HKG_DBP_42 |  |
| HKG_SM_14 | [Both] Huỷ đăng ký phát biểu trước khi được duyệt | HKG_DBP_50 |  |
| HKG_SM_15 | [Both] Chủ trì duyệt đăng ký phát biểu | HKG_DBP_53 |  |
| HKG_SM_16 | [Both] Chủ trì từ chối đăng ký phát biểu kèm lý do | HKG_DBP_56 |  |
| HKG_SM_17 | [Mobile] Từ chối phát biểu khi để trống lý do (nếu UI bắt buộc) | HKG_DBP_58 | Chỉ phần web; PENDING Q-HKG-114 |
| HKG_SM_40 | [Web] Xác nhận tham gia trên màn hình chờ | HKG_MC_26 |  |
| HKG_SM_41 | [Web] Báo vắng trên màn hình chờ | HKG_MC_51 |  |
| HKG_SM_42 | [Web] Ủy quyền chưa được người nhận đồng ý — không biểu quyết được | HKG_UQ_75 | Một phần — biểu quyết đầy đủ ở wave Biểu quyết |
| HKG_SM_59 | [Web] Người tham dự tạo ủy quyền cho phiên họp từ màn chờ (Ủy quyền thay mặt) | HKG_UQ_24 |  |
| HKG_SM_60 | [Web] Người nhận ủy quyền đồng ý — được xác nhận tham dự thay người ủy quyền | HKG_UQ_30, HKG_UQ_31 |  |
| HKG_SM_61 | [Web] Người nhận ủy quyền từ chối — người ủy quyền giữ quyền tham dự | HKG_UQ_32, HKG_UQ_39 |  |
| HKG_SM_63 | [Web] Thư ký điểm danh hộ thành phần — trạng thái có mặt cập nhật trên danh sách | HKG_DHP_111 |  |
| HKG_SM_64 | [Web] Hỗ trợ xem được điểm danh và tài liệu phiên đã duyệt | HKG_DHP_07 | Chỉ phần điểm danh; tài liệu ở wave 4 |
| HKG_SM_71 | [Web] Xác nhận tham gia trên lịch cá nhân — legend đổi sang «Tham gia» | HKG_MC_34 |  |
| HKG_SM_75 | [Web] Chủ trì chỉ định phát biểu trực tiếp cho thành phần (không qua đăng ký) | HKG_DBP_65, HKG_DBP_67 | Tiền đề Q-HKG-16 |
| HKG_SM_89 | [Web] Nhận ủy quyền từ hai nguồn — đồng ý một nguồn hủy nguồn còn lại (README §4.3) | HKG_UQ_41, HKG_UQ_81 |  |
| HKG_SM_90 | [Web] Người ủy quyền huỷ ủy quyền đã gửi — người nhận mất phiên trên lịch | HKG_UQ_47 |  |
| HKG_SM_93 | [Web] Thành phần xem giấy mời trên màn chờ phiên đã công bố | HKG_MC_19 | Một phần — chỉ nhánh phiên không có giấy mời |
| HKG_SM_94 | [Web] Chủ trì/Thư ký chỉ định vắng mặt cho thành phần — điểm danh hiện ✗ | HKG_DHP_59 |  |
| HKG_REG_026 | [Both] Bắt đầu và kết thúc từng nội dung trong phiên | HKG_DHP_23, HKG_DHP_25 |  |
| HKG_REG_070 | [Web] Xác nhận tham gia trên màn chờ | HKG_MC_26, HKG_MC_27 |  |
| HKG_REG_071 | [Web] Báo vắng trên màn chờ | HKG_MC_51, HKG_MC_54 |  |
| HKG_REG_072 | [Web] Xem giấy mời trên màn chờ | HKG_MC_19 | Một phần — như HKG_SM_93 |
| HKG_REG_075 | [Web] Deep link thông báo [Mời] → màn chờ | HKG_MC_03 | Một phần — mở bằng URL; mở từ chuông ở HKG_VDP_09 (wave 2) |
| HKG_REG_078 | [Web] Chưa xác nhận → Báo vắng | HKG_MC_51 |  |
| HKG_REG_079 | [Web] ✗ Báo vắng sau khi đã xác nhận (quan sát) | HKG_MC_52 | Spec mới cho phép: Tham gia → Báo vắng |
| HKG_REG_080 | [Web] ✗ Xác nhận sau khi đã báo vắng | HKG_MC_28 | Spec mới cho phép: Vắng → Xác nhận |
| HKG_REG_082_1 | [Web] ✗ Xác nhận tham gia trên phiên đã hủy | HKG_MC_16 | PENDING Q-HKG-115 |
| HKG_REG_082_2 | [Web] ✗ Đổi trạng thái tham dự sau khi phiên đã kết thúc | HKG_MC_17 | PENDING Q-HKG-115 |
| HKG_REG_083 | [Web] Người tham dự tạo ủy quyền từ màn chờ | HKG_UQ_17, HKG_UQ_24 |  |
| HKG_REG_086 | [Web] Huỷ ủy quyền đã gửi | HKG_UQ_47 |  |
| HKG_REG_086_1 | [Web] Ủy quyền gửi → hủy → gửi lại cho người khác | HKG_UQ_46, HKG_UQ_47 | Đổi người nhận A → B và xóa ủy quyền |
| HKG_REG_087 | [Web] ✗ Biểu quyết khi ủy quyền chưa đồng ý | HKG_UQ_75 | Một phần — như HKG_SM_42 |
| HKG_REG_090 | [Web] Menu ủy quyền global vs trong phiên (quan sát) |  | Chưa có case thay thế — chưa quan sát menu ủy quyền chung trên iMeeting |
| HKG_REG_091 | [Web] ✗ Ủy quyền cho chính mình | HKG_UQ_06 |  |
| HKG_REG_092 | [Web] ✗ Ủy quyền cho người ngoài phạm vi (nếu chặn) |  | Chưa có case thay thế — phạm vi danh sách chờ Q-HKG-108 |
| HKG_REG_093 | [Web] Phiên không được mời — không vào màn chờ | HKG_MC_14 |  |
| HKG_REG_095 | [Web] Combo 1: cá nhân → cá nhân đã mời | HKG_UQ_26 |  |
| HKG_REG_096 | [Web] Combo 2: cá nhân → cá nhân chưa mời | HKG_UQ_24 |  |
| HKG_REG_097 | [Web] Combo 3: cá nhân → đơn vị đã mời | HKG_UQ_79 | PENDING Q-HKG-123 |
| HKG_REG_098 | [Web] Combo 4: cá nhân → đơn vị chưa mời | HKG_UQ_49 |  |
| HKG_REG_099 | [Web] Combo 5: đơn vị → thành viên (QL lịch) | HKG_UQ_55, HKG_UQ_80 |  |
| HKG_REG_100 | [Web] Combo 6: hai đơn vị cùng mời — QL đơn vị A ủy quyền | HKG_UQ_69, HKG_UQ_82 | HKG_UQ_82 chờ đơn vị thứ hai (Q-HKG-01) |
| HKG_REG_101 | [Web] Combo 7: nhận nhiều ủy quyền — đồng ý một → hủy còn lại | HKG_UQ_41 |  |
| HKG_REG_102 | [Web] Combo 8: đa nguồn + từ chối một nhánh | HKG_UQ_81 | Một phần — HKG_UQ_81 kiểm nhánh Đồng ý; nhánh từ chối một nguồn chưa có case riêng |
| HKG_REG_103 | [Web] QL lịch đơn vị ủy quyền thành viên trong đơn vị | HKG_UQ_55 |  |
| HKG_REG_106 | [Web] Huỷ ủy quyền kiểu 2 + thông báo | HKG_UQ_64, HKG_UQ_65 | Hủy qua Báo vắng đơn vị |
| HKG_REG_106_1 | [Web] ✗ QL đơn vị ủy quyền cho chính mình |  | Chưa có case thay thế |
| HKG_REG_106_2 | [Web] ✗ Ủy quyền kiểu 2 trên phiên đã bắt đầu |  | Chưa có case thay thế |
| HKG_REG_106_3 | [Web] ✗ Hủy ủy quyền kiểu 2 sau khi người nhận đã điểm danh |  | Chưa có case thay thế |
| HKG_REG_107 | [Web] ✗ Ủy quyền khi đã báo vắng |  | Chưa có case thay thế |
| HKG_REG_108 | [Web] ✗ Ủy quyền vòng A→B→C (quan sát) | HKG_UQ_45 | PENDING Q-HKG-121; thăm dò thêm ở charter ET-W3-UQ |
| HKG_REG_109 | [Web] ✗ Đồng ý ủy quyền sau khi phiên đã bắt đầu | HKG_UQ_44 | PENDING Q-HKG-115 |
| HKG_REG_111 | [Both] Bắt đầu phiên → bắt đầu nội dung 1 → kết thúc nội dung | HKG_DHP_15, HKG_DHP_23, HKG_DHP_25 |  |
| HKG_REG_112 | [Both] Chuyển sang nội dung 2 trong cùng phiên | HKG_DHP_27 | PENDING Q-HKG-102 |
| HKG_REG_113 | [Web] Kết thúc điểm danh (nếu tách bước trên UI) | HKG_DHP_60 | Vị trí nút chờ Q-HKG-113 |
| HKG_REG_114 | [Web] ✗ Bắt đầu nội dung khi phiên chưa bắt đầu | HKG_DHP_24 |  |
| HKG_REG_115 | [Web] ✗ Kết thúc phiên khi còn nội dung đang mở | HKG_DHP_18 | Spec mới cho phép kết thúc, nội dung lấy giờ kết thúc phiên |
| HKG_REG_116 | [Web] Thư ký điểm danh hộ | HKG_DHP_111 |  |
| HKG_REG_117 | [Web] Quản trị phiên điểm danh hộ |  | Chưa có case thay thế — vai «quản trị phiên» chưa thấy trên iMeeting (xem HKG_REG_021) |
| HKG_REG_118 | [Web] Điểm danh tự động (toggle) — quan sát |  | Chưa có case thay thế |
| HKG_REG_118_2 | [Web] ✗ Điểm danh sau khi phiên đã kết thúc |  | Chưa có case thay thế — HKG_DHP_61 chỉ phủ «sau kết thúc điểm danh» |
| HKG_REG_119 | [Both] Đăng ký → duyệt → thực hiện → kết thúc phát biểu | HKG_DBP_42, HKG_DBP_53, HKG_DBP_62 |  |
| HKG_REG_120 | [Web] Chỉ định phát biểu từ danh sách TP | HKG_DBP_67 | Tiền đề Q-HKG-16 |
| HKG_REG_122 | [Web] Chỉ định vắng mặt (điều hành) | HKG_DHP_59 |  |
| HKG_REG_123 | [Both] Huỷ đăng ký phát biểu trước khi duyệt | HKG_DBP_50 |  |
| HKG_REG_124 | [Both] ✗ Phát biểu khi chưa được duyệt |  | Chưa có case thay thế |
| HKG_REG_125 | [Both] Thứ tự phát biểu / hàng đợi | HKG_DBP_49, HKG_DBP_55 | Một phần — thứ tự hàng đợi không có case riêng |
| HKG_REG_129 | [Web] Thống kê theo đơn vị (nếu UI có) | HKG_MC_59 | Đơn vị tính 1 trong bộ đếm |
| HKG_REG_130 | [Web] Khách mời điểm danh cá nhân |  | Chưa có case thay thế — chờ tài khoản khách mời (Q-HKG-01) |
| HKG_REG_132 | [Web] ✗ Điểm danh hộ khi không có quyền | HKG_DHP_96 |  |
| HKG_REG_133 | [Web] Export danh sách TP (nếu có) |  | Chưa có case thay thế — chưa quan sát nút xuất ở panel Thành phần |
| HKG_REG_135 | [Both] Vào phiên qua nút Tham gia từ màn chờ | HKG_DHP_01 |  |
| HKG_REG_141 | [Web] Chỉ định vắng mặt hàng loạt |  | Chưa có case thay thế |
| HKG_REG_249 | [Web] Phiên nhận ủy quyền hiển thị đúng trên lịch | HKG_UQ_24, HKG_UQ_30 |  |
| HKG_REG_290 | [Web] Chat / biểu tượng cảm xúc trong phiên |  | Chưa có case thay thế |
