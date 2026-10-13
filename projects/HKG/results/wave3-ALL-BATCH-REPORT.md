# Báo cáo kiểm thử — HKG wave 3 · toàn bộ 402 case (Màn chờ · Ủy quyền · Điều hành · Diễn biến)

## Dấu vân tay môi trường
- URL đã bắn vào: `https://hopkhonggiay.ddns.net` (đúng với `testproject.yml`) · tài khoản (alias): `admin_A`, `chu_tri`, `thu_ky`, `thanh_vien`, `ho_tro`, `nguoi_duyet_tl`, `nguoi_uy_quyen`, `quan_ly`
- Thời điểm: 2026-10-12 ~15:40 → 22:10 (giờ VN) · kho test `c933c09` + thay đổi chưa commit · phiên bản sản phẩm trên stag: không đọc được
- Cổng dụng cụ đo (self-test 29/29) và cổng môi trường: đạt đầu ngày. Server stag sập một lần giữa lượt (đã chạy lại phần bị ảnh hưởng).
- Bảng gộp theo từng case (kết quả mới nhất + lý do chấm lại): `results/wave3-ALL-merged.csv` / `.json` (sinh bằng `merge-wave3-results.js`). Bằng chứng (ảnh, JSON): `results/wave3-*/`.

## Số liệu (sau khi chấm lại theo bằng chứng)
| Sheet | Tổng | PASS | FAIL | RECORDED | BLOCKED | Chưa chạy (security) |
|---|---|---|---|---|---|---|
| Màn chờ | 104 | 64 | 2 | 20 | 15 | 3 |
| Ủy quyền | 86 | 32 | 5 | 15 | 31 | 3 |
| Điều hành | 112 | 47 | 3 | 16 | 43 | 3 |
| Diễn biến | 100 | 32 | 1 | 13 | 50 | 4 |
| **Cộng** | **402** | **175** | **11** | **64** | **139** | **13** |

BLOCKED theo nguyên nhân: TOOL 67+ (dụng cụ đo của tôi chưa đo được — **không phải lỗi sản phẩm**), ENV ~38 (D-26 và nhóm quyền), ACCOUNT 13, SPEC 10, DATA 4, FEATURE 3.
RECORDED = case «ghi nhận» (spec chưa chốt) — chép hành vi thật, không chấm.

> **Đọc con số cho đúng:** 139 BLOCKED nghĩa là «chưa đo được», không phải «lỗi». Khoảng 70 case trong đó là lỗi dụng cụ đo cần chạy lại (liệt kê ở §5), phần còn lại cần dev/BA/tài khoản.

## 1. FAIL còn lại — ứng viên lỗi (chưa log bug; chờ QA xác nhận, H-02)
| Case | Mô tả | Bằng chứng |
|---|---|---|
| **HKG_MC_14, HKG_DHP_08** | `GET /api/meeting-config/{id}` trả **HTTP 200 kèm đủ dữ liệu phiên** (tiêu đề, danh sách tham dự, nội dung) cho `nguoi_uy_quyen`, `nguoi_duyet_tl` là người **không được mời**. UI chặn đúng. | `wave3-p0-*`, `probe-w3-idor.js` |
| **HKG_DHP_01** | Header phòng họp của người dự (và cả chủ trì sau khi tải lại trang) hiện giờ bắt đầu lệch 7 giờ («09:51» thay vì «16:51») và đồng hồ chạy từ 07:00:00. Cùng họ với TSP_77 — theo quy ước case thì không log bug riêng. | `wave3-dh-*/evidence/HKG_DHP_01` |
| **HKG_UQ_06** | Danh sách «cá nhân/đơn vị có thể ủy quyền» có **chính người đang ủy quyền** (thanh_vien thấy «QA-AUTOTEST Thành viên»). | `wave3-uq-*/evidence/HKG_UQ_02` |
| **HKG_UQ_26** | Người cũng được mời (chưa xác nhận) có nhãn «Đã được mời tham dự» và **không có nút chọn** → không ủy quyền được; spec ghi «được». (UQ_27 chặn người đã xác nhận — đạt.) `[PENDING Q-HKG-108]` | `wave3-uq-*` |
| **HKG_UQ_30** | Sau «Đồng ý ủy quyền» nút «Từ chối ủy quyền» **vẫn hiện**; kỳ vọng ẩn. Có thể là thiết kế — hỏi BA. | `wave3-p0-rerun-*` |
| **HKG_UQ_32** | Người nhận «Từ chối + lý do»: màn hiện «Lý do từ chối» nhưng không có nhãn «Vắng mặt» (trạng thái người ủy quyền vẫn «Chưa phản hồi»); mất lịch người nhận đạt. Nhãn lệch spec (MTT_50 — UI cũ). | `wave3-uq-*` |
| **HKG_UQ_41** | Nhận 2 ủy quyền, Đồng ý 1 → người nhận mất sự kiện còn lại trên lịch, **nhưng người ủy quyền kia vẫn hiện «Người thay mặt» ở màn chờ** (không tự hủy). | `wave3-uq-*` |
| **HKG_DBP_53** | Sau khi chủ trì «Duyệt» đăng ký phát biểu: hiện «Bắt đầu phát biểu» + nút «Kết thúc phát biểu» (hành vi đúng) nhưng nhãn khác spec «Đang phát biểu»; danh sách đăng ký hiện 2 dòng giống hệt cho 1 đăng ký. | `wave3-p0-rerun-*` |
| **HKG_DHP_74** | Popup «Lọc danh sách» theo nội dung không có «Chọn tất cả» (spec UI cũ). Spec mismatch nhẹ. | `wave3-dh-team-*` |
| **HKG_MC_94** | Đăng xuất ở tab khác rồi bấm «Xác nhận tham gia»: trang **không chuyển về đăng nhập**, trạng thái không đổi, không có thông báo. | `wave3-mc-low-*` |

## 2. Nghi vấn quyền tài khoản (cần dev xác nhận) — BLOCKED ACCOUNT, không tính là lỗi
`chu_tri` và `thu_ky` nhận **HTTP 302** (hoặc «Rejected») khi gọi các API quản trị trong phòng họp, trong khi `admin_A` thành công:
- `PUT /api/meeting/{id}/update-status-meeting-contents` — «Bắt đầu nội dung thất bại» (DHP_23 và các case phụ thuộc: DHP_18, 25, 26, 27; DBP_82, 83).
- `POST /api/meeting-attendees/roll-call` — điểm danh hộ / báo vắng hộ (DHP_51, 59, 109, 110, 111; DBP_67).
- Lưu giờ kết thúc mới trả «Rejected» (DHP_30, 32, 33–35, 42, 48).
Phiên dựng bằng API admin (D-25). Chưa đối chứng được với phiên dựng qua UI → **chưa kết luận lỗi sản phẩm**. Câu hỏi cho dev: tài khoản test `chu_tri`/`thu_ky` cần quyền gì để các API trên chạy?

## 3. Chặn do môi trường (BLOCKED ENV/DATA/ACCOUNT/SPEC) — cần người xử lý
- **D-26** (gán `quan_ly` làm QL lịch «Phòng Công nghệ thông tin»): `GET …/calendarManagers/availableUsers` trả HTTP 500 với hầu hết bộ lọc → chặn ~30 case đơn vị (UQ_49–71, 79–86; DBP_51, 64, 66; MC_100). **Cần dev.**
- **Phiên Chờ duyệt / Đã hủy / Hoàn thành:** chưa có API dựng (chỉ có `create-and-approve-publish`) → MC_16, 17, 103. **Cần dev** cung cấp endpoint hoặc BA/QA dựng tay.
- **Khách mời, đơn vị thứ hai** (Q-HKG-01): MC_13, UQ_76, UQ_82, DBP_100.
- **Spec chưa chốt** (SPEC): Q-HKG-70 (responsive/trình duyệt/accessibility), Q-HKG-109 (thông báo chuông/email), Q-HKG-116 (duyệt thêm giờ)…

## 4. Chưa chạy — lane security (13 case)
`MC_91`, `MC_92`, `MC_102`, `UQ_72`, `UQ_73`, `UQ_74`, `DHP_95`, `DHP_96`, `DHP_97`, `DBP_76`, `DBP_77`, `DBP_78`, `DBP_79`. Bạn cần gõ rõ «chạy lane security». Phát hiện ở MC_14/DHP_08 cho thấy nhóm này nhiều khả năng ra thêm lỗi.

## 5. Cần chạy lại (dụng cụ đo chưa đo được — BLOCKED TOOL)
- Diễn biến: sửa/xóa diễn biến, tìm diễn biến (ô tìm không mở được), hủy đăng ký, chỉ định phát biểu, thu_ky (DBP_02, 03, 10, 22–24, 26–41, 56, 59, 60, 81, 84–90 …). Chế độ «sửa diễn biến» làm kẹt ô nhập ở các case sau nó.
- Điều hành: thêm/xóa thành phần (nhóm T2: DHP_79–94, 112, UQ_78 — panel kẹt ở form «Thêm thành phần»), bộ lọc bộ đếm (DHP_63–65), kết thúc điểm danh (DHP_60), lịch/giờ chọn (DHP_45, 105), cảnh báo sắp hết giờ (DHP_20), Back trong phòng (DHP_104), DHP_10.
- Màn chờ: MC_21, 36, 63, 65, 20 (tiêu đề dài — API không dựng được phiên 490 ký tự: cần xác định giới hạn).
Các script đã có sẵn (`run-wave3-*.js`, `ONLY=<ID,…>` để chạy lại vài case).

## 6. Dụng cụ đo — bài học tích luỹ (E-01)
- Tên nút có tiền tố biểu tượng → regex `^…$` không khớp; `Esc` trong phòng mở hộp «Rời phiên họp»; panel `.ant-drawer-right` (không phải `-content`); lịch cá nhân ở `/admin/meetings/scheduler`; hàng thành phần là `.participant-custom-card` (có nút ẩn Lưu/Hủy); báo vắng trong phòng là ô nhập inline ✓/✗ (không phải popup); server so khung giờ theo **giờ VN** (dựng bằng UTC bị báo «ngoài khung thời gian»); `pgrep` không có trên môi trường này.
- Hai lần lỡ tay của tôi: (1) xóa 3 phiên đang chạy của runner khác khi dọn theo Run ID — bài học: chỉ dọn theo Run ID **sau khi** mọi runner dừng; (2) regex mất dấu `\` khi vá file bằng heredoc — đã chuyển sang sửa trực tiếp.

## 7. Dọn dẹp (D-01/D-02)
Mỗi phiên xóa bằng API theo id rồi đọc lại xác nhận mất (tự thử lại tối đa 3 lần với 409 thoáng qua). Quét cuối bằng truy vấn theo tiền tố `QA-AUTOTEST` + mẫu tên của tôi: **0 phiên sót**. Không có fixture giữ lâu; D-26 chưa gán được nên không có gì để đăng ký.

## 8. Câu hỏi mới cho QA / BA / Dev
| # | Câu hỏi | Ai |
|---|---|---|
| N1 | `GET /api/meeting-config/{id}` trả 200 cho người không được mời — có chủ ý không? | Dev |
| N2 | Header phòng họp lệch 7 giờ ở mọi người dùng sau tải lại — gộp vào TSP_77? | Dev |
| N3 | Quyền tối thiểu của `chu_tri`/`thu_ky` cho `update-status-meeting-contents`, `roll-call`, lưu giờ kết thúc (hiện 302/«Rejected») | Dev |
| N4 | Danh sách ủy quyền có chính mình; người đã được mời không chọn được — đúng thiết kế? (Q-HKG-108) | BA |
| N5 | Sau «Đồng ý ủy quyền» còn «Từ chối ủy quyền» — thiết kế? Nhận 2 ủy quyền, Đồng ý 1: ủy quyền còn lại có phải tự hủy ở màn chờ người ủy quyền? | BA |
| N6 | `availableUsers` (QL lịch đơn vị) trả 500 | Dev |
| N7 | API dựng/gửi duyệt/hủy/hoàn thành phiên để seed trạng thái | Dev |
| N8 | Đăng xuất ở tab khác rồi thao tác: nên chuyển về đăng nhập? | Dev/BA |
