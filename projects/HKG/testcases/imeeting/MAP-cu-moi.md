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
