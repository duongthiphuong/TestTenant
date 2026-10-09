## Sheet 23 · Phân quyền tổng (`HKG_PQ_`)

Nguồn: `Thao tác cho từng thành phần tham gia.xlsx` (4 sheet; cột đánh x đọc trực tiếp từ file xlsx — file text trích bị mất vị trí cột nên không dùng), `IMPACT-iMeeting-20261006.md` §5.1 (menu theo vai trò, màn quản trị trang trắng với người không có quyền), khảo sát wave 5 §1.1 và §1.6 (`/auth/unauthorized`, «Không đủ quyền truy cập»), khảo sát wave 6 §6 (menu và thanh công cụ phòng của chu_tri), `README.md` §2 (10 vai trò), `authz-depth.md` (3 lớp UI · Route · API), `decisions.md` D-22, D-30. Khảo sát wave 7 chưa chạy (server timeout 2026-10-08) → nhãn chỉ có trong IMPACT / spec ghi «chưa quan sát» (R-75).

Cổng 2 — QA ủy quyền (D-30): blueprint áp thẳng, đề xuất GỘP / BỎ đã áp. Sheet này **không lặp** case đã có — chỉ phủ phần chưa ai giữ; phần đã phủ được trỏ ID ở «Ranh giới».

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Route quản trị Loại phiên · Phòng họp · Khách mời · QL lịch đơn vị chỉ dành quản trị; người không có quyền thấy **trang trắng**, không thông báo từ chối | IMPACT §5.1, §5.3 P2 |
| BR-02 | Mẫu phiếu / Phiếu lấy ý kiến: `thanh_vien` → `/auth/unauthorized`; `chu_tri` → Mẫu phiếu «Không đủ quyền truy cập», Phiếu lấy ý kiến chỉ đọc; «Phiếu của tôi» mọi vai trò | Khảo sát wave 5 §1.1, §1.6 (Observed) |
| BR-03 | `quan_ly` thêm được Loại phiên, Phòng, Phiếu lấy ý kiến; xem Lịch họp đơn vị; Khách mời bị chặn | IMPACT §5.1 (quyền chưa chốt: Q-HKG-67, Q-HKG-167) |
| BR-04 | Chặn route không được thay cho chặn API: UI ẩn / trắng không phải bảo mật, API phải 401/403 | `authz-depth.md` §1 |
| BR-05 | Quyền theo **phiên**, không theo tài khoản: cùng người là Chủ trì phiên A, Người tham gia phiên B | Ma trận màn quản trị / tham gia; README §4.1 |
| BR-06 | Màn chờ: Hỗ trợ có Đồng ý · Báo vắng · Ủy quyền cá nhân · Tham gia phiên họp; Người duyệt / Chuẩn bị tài liệu chỉ xem; Người được ủy quyền không có Ủy quyền cá nhân | MT-chờ dòng 3–9 |
| BR-07 | Màn quản trị: Hỗ trợ không có dòng nào; Cập nhật trạng thái tham dự chỉ Chủ trì + Thư kí; Duyệt / Từ chối chỉ Chủ trì, Thư kí, Người duyệt | MT-QT dòng 3–14 |
| BR-08 | Màn tham gia: Điều hành (bắt đầu / kết thúc nội dung, điểm danh, kết thúc cuộc họp, điểm danh tất cả, xác nhận tất cả, bật điểm danh tự động, phiếu, kết luận) chỉ Chủ trì + Thư kí; Hỗ trợ chỉ xem màn chờ, chi tiết, điểm danh cá nhân, ủy quyền cuộc họp | MT-TG dòng 3–14, 52–66, 77–79 |
| BR-09 | Người được ủy quyền chỉ có quyền như người tham dự **sau khi** Đồng ý | README §2; Phân tích ủy quyền dòng 13 |
| BR-10 | Cột «Người quản trị cuộc họp» của sheet màn quản trị rỗng ở dòng 15–28 | MT-QT dòng 15–28 (Q-HKG-252) |
| BR-11 | Hiệu lực khi đổi quyền / gỡ thành phần giữa chừng, rule gộp nhiều vai trò, 403 hay 404 — **spec không ghi** | Q-HKG-254, 4, 5 (PENDING) |

Bảng quyết định — vai trò × nhóm hành động (cột đọc từ xlsx; ô trống = không có x):

| Nhóm hành động | Chủ trì | Thư kí | Hỗ trợ | Cá nhân tham gia | Khách mời | Người duyệt TL | Người chuẩn bị TL | Lá |
|---|---|---|---|---|---|---|---|---|
| Màn chờ: xem · đồng ý · báo vắng · tham gia (MT-chờ 3–7) | ✓ | ✓ | ✓ | ✓ | ✓ | xem | xem | HKG_PQ_18, 23 (cột còn lại: HKG_MC_09–13) |
| Quản trị: xem DS thành phần / tài liệu (MT-QT 3–6) | ✓ | ✓ | ✗ | ✗ | ✗ | ✓ | ✓ | HKG_PQ_24, 25 (HKG_QTP_01–08) |
| Quản trị: duyệt / từ chối tài liệu (MT-QT 14) | ✓ | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ | HKG_PQ_29 |
| Tham gia: điểm danh cá nhân (MT-TG 6, 10) | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | HKG_PQ_18 |
| Tham gia: đăng ký phát biểu · ghi chú · biểu quyết · xem kết luận (MT-TG 46–51, 63–76) | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | ✗ | HKG_PQ_19, 20 (so với UI: Q-HKG-253) |
| Tham gia: bật điểm danh tự động · điểm danh tất cả · xác nhận tất cả (MT-TG 11–13) | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | HKG_PQ_37, 38 |
| Tham gia: bắt đầu / kết thúc nội dung · kết thúc điểm danh · kết thúc cuộc họp (MT-TG 56–59) | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | HKG_PQ_34–36, 38, 39 |
| Tham gia: tạo / sửa / xóa kết luận (MT-TG 77–79) | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | đã phủ HKG_KL_01–05, 93–96 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Luồng | Lá |
|---|---|
| Người quản trị / vai trò thường đi đúng route theo menu (menu ↔ route khớp) | HKG_PQ_17 |
| Thư ký làm được các thao tác điều hành ngang Chủ trì | HKG_PQ_34, 35 |
| Chủ trì phiên A vào được panel Quản trị; Thư ký phiên A (thanh_vien) vào được | HKG_PQ_24, 25 |
| Người được ủy quyền sau khi Đồng ý có quyền người tham dự | HKG_PQ_23 |
| Thêm người vào phiên → người đó thấy phiên không cần đăng nhập lại | HKG_PQ_26 |

### Ma trận control

| Đối tượng | Lá |
|---|---|
| Route admin-only × 5 vai trò + quan_ly | HKG_PQ_01–06 |
| Route Phiếu × vai trò | HKG_PQ_07–09 |
| Kiểu chặn thống nhất · trang `/auth/unauthorized` · route không tồn tại | HKG_PQ_10, 11, 13 |
| Ẩn danh × bộ 10 route | HKG_PQ_12 |
| URL biến thể · tham số giả quyền · lộ dữ liệu ở mạng khi UI trắng | HKG_PQ_14–16 |
| Hỗ trợ: ma trận ↔ giao diện · bảng icon thanh công cụ · vai trò chưa có tài khoản | HKG_PQ_18–23 |
| Vai trò theo phiên · thêm / gỡ / đổi thành phần giữa chừng | HKG_PQ_24–30 |
| IDOR / phạm vi dữ liệu / danh bạ | HKG_PQ_31–33, 54 |
| API điều hành · API quản trị gốc · xóa hàng loạt | HKG_PQ_36–46 |
| Mã lỗi · thân lỗi · không token · token sai · sửa claim · header giả · tự nâng quyền | HKG_PQ_47–53 |
| Storage · hai tab · Back / Forward · đổi quyền · vô hiệu hóa | HKG_PQ_55–59 |
| Nhiều vai trò · ủy quyền cấp / thu hồi quyền | HKG_PQ_60–64 |

### Ranh giới với sheet khác

- **Đã phủ, chỉ trỏ ID (không lặp):** quyền vào form phiên `HKG_TSP_153/154`; duyệt / hủy phiên `HKG_VDP_76/77`; danh sách phiên theo vai trò `HKG_DSP_77–85`; Loại phiên / Phòng / Khách mời của `thanh_vien` `HKG_LPH_143, 145` · `HKG_PH_123, 125` · `HKG_KM_128, 129`; Mẫu phiếu / Phiếu `HKG_MP_02/03/83–88`, `HKG_PLQ_03/117–119`, `HKG_PLB_72–74`, `HKG_PLP_59–63`; màn chờ theo vai trò `HKG_MC_09–17, 92, 102`; ủy quyền `HKG_UQ_72/73/86`; điều hành `HKG_DHP_06/07/95/96/111/112`; diễn biến / phát biểu `HKG_DBP_02/03/78/79/93`; panel Quản trị `HKG_QTP_01–08, 43, 70, 71, 93–100`; tài liệu `HKG_TLT_85–97`, `HKG_TLP_21–31, 128–132`; ghi chú `HKG_GCN_107–117`; giấy mời `HKG_GME_03–06, 145/146`; sơ đồ `HKG_SDC_01–12`; kết luận `HKG_KL_01–05, 93–96, 102`; thư viện `HKG_TVT_01–07, 88–91, 103–109`; lịch `HKG_LH_59–61, 76–79, 81`; menu theo vai trò `HKG_TCH_09–13`, `HKG_DN_31–35`; đăng xuất, token cũ `HKG_DN_41–46`; nhắn tin / hỗ trợ `HKG_NTH_04–06, 24, 25, 35, 53, 56–58`.
- Sheet này giữ: quét route theo **vai trò còn thiếu** (chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly), kiểu chặn và lộ dữ liệu ở mạng, **vai trò theo phiên**, **đổi quyền giữa chừng**, API **Sửa / Xóa** tài nguyên quản trị gốc và xóa hàng loạt, API điều hành còn lại, mã lỗi / token / claim / header, đối chiếu ma trận ↔ giao diện (Hỗ trợ), nhiều vai trò.

### Đề xuất GỘP / BỎ

- GỘP: bốn route admin-only (Loại phiên, Phòng, Khách mời, QL lịch đơn vị) vào một lá mỗi vai trò (HKG_PQ_01–05) thay vì 4 lá × 6 vai trò.
- GỘP: Sửa + Xóa của mỗi tài nguyên vào một lá (HKG_PQ_40–42); Tạo của ba tài nguyên vào một lá cho `chu_tri` (HKG_PQ_43).
- GỘP: `thu_ky` + `ho_tro` và `nguoi_duyet_tl` + `nguoi_uy_quyen` ở route Phiếu (HKG_PQ_07, 08) — cùng kỳ vọng ghi nhận.
- BỎ: Khách mời × ma trận tham gia — chưa có tài khoản (Q-HKG-01), đã có điểm rơi ở HKG_MC_13, HKG_TLT_92, HKG_KL_05, HKG_SDC_06.
- BỎ: Người chuẩn bị tài liệu như vai trò riêng — thể hiện bằng `thanh_vien` được gán (HKG_TLT_89, HKG_QTP_07, HKG_PQ_61).
- BỎ: Import / Export / Print theo quyền (authz-depth §3) — chưa thấy control xuất / nhập / in ở các màn đã khảo sát; thêm khi khảo sát wave 7 có.
- BỎ: lỗi tự nâng quyền qua màn quản lý người dùng — web không có màn này (Q-HKG-45); chỉ giữ HKG_PQ_53 (hồ sơ) và HKG_PQ_58 (Blocked).

### Ngoài phạm vi

- Phân quyền trên APK mobile — checklist riêng (D-07).
- Vai trò chưa có tài khoản: Khách mời, Người quản trị cuộc họp, Người chuẩn bị tài liệu (gán riêng) — Q-HKG-01, Q-HKG-252.
- Tạo / sửa / xóa người dùng, nhóm quyền, gán quyền màn hình — Q-HKG-45; D-22 cấm đổi 7 tài khoản test thật. HKG_PQ_58, 59 chỉ chạy khi QA cấp tài khoản riêng và đường đổi quyền.
- Dò mật khẩu, tải nặng, fuzz API hàng loạt — cần đồng ý rõ ràng, không thuộc batch chức năng.
- Mọi lá `[security]` chỉ chạy khi gọi tên lane `security` trong chính lượt chạy và không chạy trên `prod` (R-43).
