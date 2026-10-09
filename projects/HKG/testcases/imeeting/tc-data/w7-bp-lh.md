## Sheet 21 · Lịch họp (`HKG_LH_`)

Nguồn: UC «Lịch họp.docx» (3 UC lịch cá nhân: Thành phần tham dự · Người chuẩn bị / duyệt tài liệu · Người nhận ủy quyền từ đơn vị; 1 UC lịch đơn vị: Người quản lý lịch của đơn vị) · sheet «Quản lý lịch cá nhân» (3 UC «Xem») · sheet «Quản lý lịch đơn vị» (1 UC «Xem danh sách lịch họp của đơn vị») · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §6 (nhãn `[Observed KS 2026-10-08]`: tiêu đề «Quản lý lịch cá nhân», mô tả, CHÚ THÍCH 4 mục, Today · Day · Week · Month · Year · Agenda, menu «QL lịch đơn vị» của admin_A) · `IMPACT-iMeeting-20261006.md` §1, §3, §5.1, §5.3 · D-08, D-22, D-26, D-29, D-30.
Màn: `/admin/scheduler` (lịch cá nhân), `/admin/scheduler-organization` (lịch đơn vị), `/admin/organization-unit-calendar-managers` (QL lịch đơn vị — gán người quản lý lịch cho từng đơn vị). Spec chỉ có UC «Xem»: **không có quy tắc trường, ngưỡng, định dạng ngày, múi giờ** → lá ghi nhận + câu hỏi, không tự đặt chuẩn (K-01). Nhãn bên trong màn lịch đơn vị và QL lịch đơn vị **chưa quan sát** (khảo sát wave 7 chưa chạy lúc viết) → viết theo spec, nối câu dự phòng «nhãn khác → làm theo nhãn thật» (R-75).
Cổng 2 — QA ủy quyền theo D-30; cổng nghiệp vụ vẫn giữ (PENDING / Blocked), không log bug (H-02).
Dữ liệu: mỗi case dựng phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên[ k]` (hậu tố SAU RUN_ID, R-54) Công bố ngày mai 09:00–11:00 Phòng 202 trừ khi bước ghi khác; sau case xóa phiên rồi **đọc lại lịch** của người đã xem (không còn sự kiện mồ côi — D-01, D-02). Màn QL lịch đơn vị là cấu hình dùng chung → chỉ thêm / gỡ người `QA-AUTOTEST …`, dòng D-26 («QA-AUTOTEST Quản lý lịch» của `quan_ly`) không bao giờ bị sửa; không chạy song song với HKG_UQ_49…71 và HKG_LH_52…61 (R-82).
Helper riêng: `tc-data/lh-chung.js`. Nguồn TC: `lh-a.js` (01–41) · `lh-b.js` (42–81) · `lh.js` gộp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Lịch cá nhân hiển thị cuộc họp người dùng được mời tham dự hoặc nhận ủy quyền; có CHÚ THÍCH 4 mục Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền | Observed KS §6 · UC Lịch họp cá nhân |
| BR-02 | Thanh công cụ: Today · Day · Week · Month · Year · Agenda, nút trước / sau (nhãn tiếng Anh trên UI mới) | Observed KS §6 · IMPACT §1, §3 |
| BR-03 | Chủ trì · Thư ký · Người tham gia · Người hỗ trợ · người nhận ủy quyền thấy phiên mình có tên; người không được mời thì không thấy | UC Lịch họp cá nhân · R-59 |
| BR-04 | Người chuẩn bị / duyệt tài liệu của chủ đề thấy phiên trên lịch cá nhân — chưa chốt | UC Lịch họp cá nhân (người duyệt TL) · Q-HKG-49 |
| BR-05 | Phiên hiện trên lịch từ lúc Công bố; trạng thái khác (Bản nháp, Chờ duyệt, Từ chối, Đã hủy) — chưa chốt | CHNND_148 · Q-HKG-241 |
| BR-06 | Giờ, ngày, tiêu đề trên sự kiện khớp phiên; múi giờ / định dạng giờ chưa chốt | UC Lịch họp cá nhân · HKG_TSP_77 · Q-HKG-242 |
| BR-07 | Màu nền sự kiện theo trạng thái tham dự của người xem (khớp ô CHÚ THÍCH); màu cho ủy quyền chưa chốt | Observed KS §6 · MTT_59 · Q-HKG-111 · Q-HKG-243 |
| BR-08 | Bấm sự kiện mở popup / màn chờ của đúng phiên (`meetingId`) | IMPACT §5.1 · HKG_MC_02 |
| BR-09 | Lịch cá nhân chỉ để xem: không tạo / sửa / xóa phiên từ lịch (kéo thả, kéo giãn, Delete) | UC chỉ có «Xem» · CHNND_165 · Q-HKG-246 |
| BR-10 | Lịch đơn vị chỉ dành cho Người quản lý lịch của đơn vị; hiện phiên mời đơn vị đó | UC Lịch họp đơn vị · IMPACT §5.1 · D-26 |
| BR-11 | Màn «QL lịch đơn vị» chỉ admin: gán / gỡ người quản lý lịch theo đơn vị; người được gán thấy menu «Lịch họp đơn vị» | Observed KS §6 (menu) · UC Lịch họp đơn vị · Q-HKG-245 |
| BR-12 | Người không có quyền vào màn quản trị: ẩn menu, mở thẳng URL không lộ dữ liệu (hiện trạng: trang trắng) | IMPACT §5.1, §5.3 · R-14 · R-60 |

Bảng quyết định — phiên nào hiện trên lịch cá nhân của người X (R-59; ô «?» = PENDING):

| Điều kiện của X với phiên | Trạng thái phiên | Hiện trên lịch X? | Lá |
|---|---|---|---|
| Có tên cá nhân (Chủ trì / Thư ký / Tham gia / Hỗ trợ) | Công bố | Có | HKG_LH_07, 27 |
| Không có tên | Công bố | Không | HKG_LH_07 |
| Có tên | Bản nháp / Chờ duyệt / Từ chối | ? (Q-HKG-241) | HKG_LH_08 |
| Có tên | Công bố rồi Hủy | ? (Q-HKG-241) | HKG_LH_09 |
| Không có tên, là người tạo (admin) | Công bố | ? (Q-HKG-241) | HKG_LH_10 |
| Có tên cá nhân + đơn vị chứa X được mời | Công bố | Có, 1 hay 2 sự kiện ? | HKG_LH_11 |
| Người duyệt tài liệu của chủ đề, không có tên | Công bố | ? (Q-HKG-49) | HKG_LH_13 |
| Người nhận ủy quyền (cá nhân) chưa Đồng ý | Công bố | ? (Q-HKG-243) | HKG_LH_39 |
| Người ủy quyền sau khi người nhận Đồng ý | Công bố | ? (Q-HKG-243) | HKG_LH_40 |
| Người nhận ủy quyền từ đơn vị | Công bố | Có, màu ? | HKG_LH_41 |

Bảng quyết định — vai trò × màn:

| Vai trò | Lịch cá nhân | Lịch đơn vị | QL lịch đơn vị | Lá |
|---|---|---|---|---|
| thanh_vien / chu_tri / thu_ky / ho_tro / nguoi_duyet_tl / nguoi_uy_quyen | Có | Không | Không | HKG_LH_02, 59–60, 76 |
| quan_ly (QL lịch Phòng CNTT, D-26) | Có | Có | Không | HKG_LH_52, 77 |
| admin_A | Có | ? (Q-HKG-244) | Có | HKG_LH_58, 62–75 |
| nguoi_uy_quyen sau khi được gán QL | Có | Có | Không | HKG_LH_65–66 |
| Ẩn danh | Không (về đăng nhập) | Không | Không | HKG_LH_06 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Bước | Lá |
|---|---|
| thanh_vien mở Lịch họp cá nhân, đủ tiêu đề, chú thích, thanh công cụ | HKG_LH_01 |
| Phiên Công bố mời thanh_vien hiện trên lịch, người không được mời không thấy | HKG_LH_07 |
| Sự kiện đúng ngày, giờ, tiêu đề | HKG_LH_27 |
| Màu «Chưa phản hồi» khớp chú thích | HKG_LH_37 |
| Bốn trạng thái, bốn màu | HKG_LH_38 |
| Bấm sự kiện tới đúng phiên | HKG_LH_44 |
| quan_ly mở Lịch họp đơn vị, thấy phiên mời đơn vị | HKG_LH_52 |
| admin_A mở «QL lịch đơn vị», thấy dòng D-26 | HKG_LH_62 |
| Thêm người QL lịch, F5 còn | HKG_LH_64 |
| Người được gán thấy lịch đơn vị | HKG_LH_65 |
| Gỡ người QL lịch | HKG_LH_66 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Thanh công cụ Today · Day · Week · Month · Year · Agenda, nút trước / sau | Button / điều hướng | hiển thị, chính tả, bàn phím, điều hướng đúng bước, mặc định, F5 | HKG_LH_01, 03–05, 21–25 |
| Lưới lịch (Week · Day · Month · Year · Agenda) | Lịch / lưới | vị trí theo ngày giờ, thứ tự, rỗng, nhiều sự kiện chồng, «+n», tiêu đề dài, ký tự đặc biệt, XSS | HKG_LH_14–20, 26–36, 80 |
| Sự kiện trên lịch | Thẻ / liên kết | màu theo trạng thái, bấm, popup, kéo thả, kéo giãn, Delete, thay đổi khi đang mở | HKG_LH_37–51 |
| Khối CHÚ THÍCH | Legend | đủ 4 mục, màu khớp, không đè lịch | HKG_LH_01, 03, 37–38 |
| Lịch họp đơn vị | Màn xem | bố cục, chế độ xem, phạm vi phiên, màu, bấm sự kiện, quyền | HKG_LH_52–61 |
| Cây đơn vị + danh sách người QL (admin) | Cây / danh sách | mở rộng, thu gọn, rỗng, chọn đơn vị, chính tả, zoom | HKG_LH_62–63 |
| Nút thêm người QL + ô chọn người + «Lưu» | Button / select / form | thêm đúng, bắt buộc, trùng, lọc, ký tự đặc biệt, double-submit, F5, ô chữ (nếu có) | HKG_LH_64–65, 69–75 |
| Nút gỡ + hộp xác nhận | Button / confirm | xác nhận, Hủy, F5, người bị gỡ mất quyền | HKG_LH_66–67 |
| Nút sửa dòng người QL (nếu có) | Button | có / không, đổi người | HKG_LH_68 |
| Quyền truy cập 3 màn | Truy cập | menu ẩn, URL trực tiếp, ẩn danh, API trái quyền | HKG_LH_06, 59–61, 76–79, 81 |

### Ranh giới với sheet khác

- Lịch ↔ màn chờ: mở màn chờ từ sự kiện HKG_MC_02 / HKG_MC_08, URL màn chờ phiên không mời HKG_MC_14; sheet này chỉ kiểm đường từ sự kiện tới đúng `meetingId` (HKG_LH_44–46, 57).
- Trang chủ + lịch sau Công bố HKG_VDP_09; hủy + xóa → biến khỏi lịch HKG_VDP_65; sửa giờ → giờ mới HKG_VDP_82 — không lặp (HKG_LH_47 chỉ chấm vế bấm sự kiện cũ khi chưa F5).
- Màu Tham gia / Vắng mặt đơn lẻ HKG_MC_34 / HKG_MC_57; người nhận ủy quyền có / mất phiên HKG_UQ_24 / HKG_UQ_32; phiên đơn vị trên lịch đơn vị HKG_UQ_52; QL đơn vị cha không thấy con HKG_UQ_85 — sheet này chấm màu 4 trạng thái cùng lúc và các vế ghi nhận.
- Lệch múi giờ 7 tiếng: case gốc HKG_TSP_77; mọi lá giờ gắn «xem TSP_77», không log bug riêng.
- Ma trận quyền đủ vai trò × mọi menu: sheet Phân quyền tổng (HKG_PQ_); sheet này chỉ lấy ba màn lịch.
- Đăng nhập, quay lại đâu sau đăng nhập: sheet Đăng nhập (HKG_DN_).

### Đề xuất GỘP / BỎ

Đã áp theo D-30:
- Day / Month / Year / Agenda mỗi chế độ một lá (HKG_LH_15–18); Next – Previous của Day / Month / Year gộp vào một lá HKG_LH_22; lịch đơn vị gộp chế độ xem vào một lá HKG_LH_53.
- Ba UC lịch cá nhân (thành phần · người duyệt TL · người nhận ủy quyền đơn vị) dùng chung bố cục nên chỉ khác phần dữ liệu: HKG_LH_13 (người duyệt TL) và HKG_LH_41 (ủy quyền đơn vị); phần giao diện dùng chung các lá HKG_LH_01–05.
- Ô chữ tự do trên form QL lịch đơn vị chỉ còn hai lá ghi nhận HKG_LH_73–74 (viết theo kiểu «nếu có control», Not applicable khi form không có).
- Không đề xuất BỎ thêm.

### Ngoài phạm vi

- Tạo / sửa / xóa phiên từ lịch: UC chỉ có «Xem» — chỉ kiểm không sửa được (HKG_LH_48–51), chờ Q-HKG-246.
- Lịch trên ứng dụng di động (Figma mobile): chỉ tham khảo nhãn, phạm vi đợt này là web.
- Đồng bộ lịch ra ngoài, nhắc lịch, thông báo sắp họp: spec không có.
- Hiệu năng tải lịch khi có rất nhiều phiên: spec không có ngưỡng, không chạy tải lên server dùng chung.
- Lịch họp đơn vị cho tài khoản khách mời: chưa có tài khoản khách mời (Q-HKG-01).
- Nhãn bên trong màn lịch đơn vị và QL lịch đơn vị: chờ khảo sát wave 7 (K-06 cập nhật gia tăng, không sinh lại).
