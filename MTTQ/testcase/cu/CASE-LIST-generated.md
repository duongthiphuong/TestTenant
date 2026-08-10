# CASE LIST — MTTQ Cao Bằng "Lắng nghe dân nói" (sinh theo `PROMPT-generate-testcase.md`)

Ngày sinh: 2026-08-06. Nguồn: `MTTQ/docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` (hard rule, 30 chức năng chính thức) +
`HS-03_Danh_muc_chuc_nang.docx` + `WORKFLOW_V4.md` + `ROLE_PERMISSION_MATRIX_V4.md` +
`TEST_CHECKLIST_V4.md` (153 dòng `□`, chuyển đổi toàn bộ, không bỏ sót — con số "73" trong bảng tổng hợp
cuối `TEST_CHECKLIST_V4.md` là gộp thô theo nhóm lớn, KHÔNG khớp số dòng `□` thật; case list này dùng số
dòng `□` thật, đầy đủ hơn) + `00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md` (21 câu hỏi mở) + kết quả chạy thử thật
trên UAT ngày 2026-08-06 (báo cáo đợt đó đã xoá 2026-08-10 vì mô tả luồng cũ, nay không còn đúng).

**Chưa chạy case nào trong file này** (đây là bước SINH, không phải RUN — xem hard rule 6 của
`PROMPT-generate-testcase.md`). Không có field `status`/PASS/FAIL/BLOCKED.

## GIỚI HẠN CẦN BIẾT (rút gọn — xem đầy đủ trong `PROMPT-generate-testcase.md`)

1. Chỉ có 1 tài khoản (`admin`, có vẻ bỏ qua mọi kiểm tra quyền) — case nào cần role khác để CHẠY thật đều
   có `Ghi chú vai trò`.
2. Dữ liệu UAT là dữ liệu thật/giống thật (638+ hồ sơ) — mọi case tạo dữ liệu PHẢI dùng tiền tố
   `QA-AUTOTEST`, không mutate hồ sơ có sẵn.
3. **Tên bước/nút quy trình đã được cập nhật theo thực nghiệm 2026-08-06, KHÁC với `WORKFLOW_V4.md`.**
   Quy trình thật cấu hình động tại `/admin/WorkflowConfig`, gồm `QT_XA` (đã dò đủ B1→B10) và `QT_TINH`
   (CHƯA dò — nghi có thêm bước giao sở/ngành riêng, xem FLAG ở nhóm WF). Tên bước/nút dùng trong case bên
   dưới là tên THẬT của `QT_XA`: B1 Tiếp nhận (nút "Vào hàng xử lý") → B2 Phân loại lĩnh vực·địa bàn·cấp
   (nút "Phân loại MTTQ → HĐND" / "Giải quyết ngay" / "Vượt thẩm quyền → MTTQ tỉnh tiếp nhận lại") → B3
   Phân loại/chuyển UBND (nút "HĐND chuyển UBND" / "HĐND xã trình lên MTTQ tỉnh") → B4 Tiếp nhận theo
   thẩm quyền (nút "UBND giao / tiếp nhận") → B5 Đang xử lý (nút "Bắt đầu", "Cập nhật tiến độ", "Sẵn sàng
   nộp KQ") → B6 Nộp kết quả (nút "Nộp kết quả") → B7 Phê duyệt (nút "Duyệt & công khai") → B8 Công khai
   → B10 Lưu trữ (nút "Lưu trữ"). Mọi case B1-B8 KHÔNG dùng "Phân loại B1"/"Phân loại B2" như tài liệu cũ.
4. **Câu hỏi #7 đã được trả lời thực nghiệm (xem BATCH-REPORT ngày 2026-08-06): HĐND PHẢI phê duyệt trước
   khi công khai kết quả — tick "Công khai kết quả" lúc nộp KHÔNG công khai ngay.** Case liên quan WF-05/
   WF-06 dưới đây dùng kỳ vọng này làm chuẩn, KHÔNG còn `Chờ đặc tả: #7` nữa (đã đóng).
5. **Phát hiện mới (chưa có trong 21 câu hỏi chính thức, cần hỏi thêm khách hàng/dev):** sau khi HĐND
   duyệt, tra cứu trực tiếp bằng mã lên "Đã có kết quả" ngay, nhưng hồ sơ KHÔNG tự xuất hiện trong danh
   sách/trang chủ công khai (badge "Ẩn trang chủ" không tự đổi) — nghi có lớp công khai thứ 2 riêng
   ("Công khai trang chủ"). Case PUB-01 liên quan có FLAG riêng, gọi là **PHÁT HIỆN-A**.
6. **Phát hiện mới #2:** chưa xác nhận model 10 role tĩnh trong `ROLE_PERMISSION_MATRIX_V4.md` (MTTQ_TINH,
   HDND_TINH...) có còn đúng 100% với hệ thống thật hay đã đổi sang mô hình gắn quyền theo "loại đơn vị kỹ
   thuật" cấu hình theo TỪNG BƯỚC quy trình (đã thấy ở `/admin/WorkflowConfig` bước B1: checkbox MTTQ/HĐND/
   UBND/Sở-ngành/Khác/Hệ thống) — 2 mô hình có thể tương đương nhưng chưa kiểm chứng. Gọi là **PHÁT HIỆN-B**,
   case INT-02/phân quyền liên quan có FLAG này.

## MỤC LỤC & SỐ LƯỢNG CASE

| Phân hệ | Số case |
|---|---|
| PUB | 35 |
| INT | 43 |
| WF | 27 |
| TA | 7 |
| RPT | 19 |
| SYS | 12 |
| EXT | 5 |
| **Tổng** | **148** |

---

## PUB — Phân hệ công khai

### PUB-01 Dashboard công khai

**PUB-01.1** [P0/Positive] Hồ sơ chưa qua B1 không hiển thị trên Dashboard công khai
- Tiền điều kiện: Có 1 hồ sơ `QA-AUTOTEST` vừa tạo, còn ở B1 "Tiếp nhận" (chưa bấm "Vào hàng xử lý").
- Bước: 1) Lấy mã tra cứu hồ sơ / 2) Mở trang chủ `/`, tìm trong bảng "Danh sách hồ sơ kiến nghị" và bộ lọc theo mã
- Dữ liệu: Mã hồ sơ vừa tạo
- Kỳ vọng: Hồ sơ KHÔNG xuất hiện trong bảng/bộ lọc trang chủ.
- FLAG: Theo TEST_CHECKLIST_V4 mục 2.1. CHƯA được xác nhận thực nghiệm trực tiếp ở lượt chạy 2026-08-06 (lượt đó chỉ kiểm tra qua `/tra-cuu`, không qua bảng trang chủ) — cần chạy case này để xác nhận.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.2** [P0/Positive] Hồ sơ đã qua B1 xuất hiện trên Dashboard công khai với nhãn "Đang xử lý"
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` vừa bấm "Vào hàng xử lý" (sang B2), chưa nộp kết quả.
- Bước: 1) Mở trang chủ `/` / 2) Tìm hồ sơ trong bảng, đọc cột Trạng thái
- Dữ liệu: Mã hồ sơ
- Kỳ vọng: Hồ sơ xuất hiện, cột Trạng thái hiển thị 1 trong các nhãn "Phân loại / chuyển xử lý"/"Đang xử lý" (đã thấy các nhãn này thật trong dropdown lọc Trạng thái lúc khảo sát UAT), KHÔNG lộ chi tiết stage nội bộ (không hiện "B2"/"MTTQ đã phân loại").
- FLAG: Xem PHÁT HIỆN-A ở mục GIỚI HẠN — cần xác nhận đúng lúc nào hồ sơ "vào danh sách trang chủ" (ngay sau B1, hay cần thêm 1 hành động công khai riêng).
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.3** [P0/Positive] Hồ sơ đã hủy tiếp nhận không hiển thị
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` bị Hủy tiếp nhận (xem WF case Hủy tiếp nhận).
- Bước: 1) Mở trang chủ `/`, tìm hồ sơ theo mã
- Dữ liệu: Mã hồ sơ đã hủy
- Kỳ vọng: Hồ sơ KHÔNG xuất hiện trên Dashboard công khai.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.4** [P1/Positive] Trạng thái hiển thị bằng tiếng Việt, không lộ code nội bộ
- Tiền điều kiện: Có ≥1 hồ sơ công khai ở mỗi trạng thái khác nhau (dùng dữ liệu thật sẵn có trên UAT, không cần tạo mới).
- Bước: 1) Mở trang chủ, đọc cột Trạng thái của nhiều hồ sơ khác nhau
- Dữ liệu: (quan sát)
- Kỳ vọng: Toàn bộ nhãn là tiếng Việt có nghĩa (vd "Đang xử lý", "Đã giải quyết"), không có chuỗi kiểu `IN_PROGRESS`/`B3` lộ ra.
- FLAG: TEST_CHECKLIST_V4 mục 2.2.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.5** [P0/Positive] Hồ sơ ẩn danh: tên hiển thị "Ẩn danh", không lộ SĐT/email
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` tạo với tick "Ẩn danh"/"Là ẩn danh", đã qua B1.
- Bước: 1) Mở trang chủ, mở chi tiết hồ sơ (nếu có) hoặc xem trong bảng
- Dữ liệu: (không cần thêm)
- Kỳ vọng: Cột "Người gửi" hiện "Ẩn danh" (đã thấy đúng hành vi này trên 1 hồ sơ thật lúc khảo sát — `KN-20260806-28235FF0`). SĐT/email không hiển thị ở đâu trên trang công khai.
- FLAG: TEST_CHECKLIST_V4 mục 2.2. Đã QUAN SÁT ĐÚNG hành vi này ngoài ý muốn khi khảo sát UAT ngày 2026-08-06 (hồ sơ thật của dân, không phải case chủ động chạy) — độ tin cậy cao hơn case khác trong nhóm này.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.6** [P1/Positive] Không hiển thị internal_note/thông tin nội bộ trên trang công khai
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` có điền "Ghi chú nội bộ" khi tạo (INT-05).
- Bước: 1) Mở trang chủ + `/tra-cuu`, tìm hồ sơ / 2) Đọc toàn bộ nội dung hiển thị
- Dữ liệu: Nội dung ghi chú nội bộ đã điền lúc tạo (vd "QA-AUTOTEST - phuc vu chay thu...")
- Kỳ vọng: Chuỗi ghi chú nội bộ KHÔNG xuất hiện ở bất kỳ đâu trên trang công khai.
- FLAG: TEST_CHECKLIST_V4 mục 2.2.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.7** [P1/Positive] Lọc theo lĩnh vực ra đúng danh sách
- Tiền điều kiện: Đang ở trang chủ `/`.
- Bước: 1) Chọn 1 lĩnh vực cụ thể trong bộ lọc "Lĩnh vực" / 2) Bấm Lọc
- Dữ liệu: 1 lĩnh vực bất kỳ có hồ sơ (vd "QUY HOẠCH, ĐẦU TƯ KẾT CẤU HẠ TẦNG..." — có 215 hồ sơ theo khảo sát)
- Kỳ vọng: Bảng chỉ còn hồ sơ đúng lĩnh vực đã chọn.
- FLAG: TEST_CHECKLIST_V4 mục 2.3.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.8** [P1/Positive] Lọc theo trạng thái ra đúng danh sách
- Tiền điều kiện: Đang ở trang chủ `/`.
- Bước: 1) Chọn 1 trạng thái trong bộ lọc "Trạng thái" / 2) Bấm Lọc
- Dữ liệu: 1 trạng thái bất kỳ trong dropdown thật (vd "Chờ công khai")
- Kỳ vọng: Bảng chỉ còn hồ sơ đúng trạng thái đã chọn.
- FLAG: TEST_CHECKLIST_V4 mục 2.3.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.9** [P0/Positive] Tra cứu theo mã hồ sơ trong ô "Tìm kiếm" ra đúng hồ sơ
- Tiền điều kiện: Có mã hồ sơ thật (vd `KN-20260806-DDFC00FA`).
- Bước: 1) Nhập mã vào ô "Tìm theo mã hồ sơ, nội dung..." / 2) Xem kết quả
- Dữ liệu: `KN-20260806-DDFC00FA` (hồ sơ QA-AUTOTEST đã tạo)
- Kỳ vọng: Đúng 1 hồ sơ khớp hiển thị.
- FLAG: TEST_CHECKLIST_V4 mục 2.3.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.10** [P2/Negative] Tra cứu mã không tồn tại → thông báo rõ ràng
- Tiền điều kiện: Đang ở trang chủ.
- Bước: 1) Nhập 1 mã ngẫu nhiên không tồn tại vào ô tìm kiếm
- Dữ liệu: `KN-99999999-ZZZZZZZZ`
- Kỳ vọng: Hiển thị "không tìm thấy"/bảng rỗng có thông báo, không lỗi 500/trắng trang.
- FLAG: TEST_CHECKLIST_V4 mục 2.3.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.11** [P2/Positive] Hiển thị đúng trên mobile viewport
- Tiền điều kiện: Đang ở trang chủ.
- Bước: 1) Resize viewport về khổ điện thoại (~375px) / 2) Quan sát card hồ sơ + biểu đồ + bộ lọc
- Dữ liệu: (không cần)
- Kỳ vọng: Không tràn ngang, nội dung đọc được, không bị cắt xấu.
- FLAG: TEST_CHECKLIST_V4 mục 2.4.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-01.12** [P1/Positive] 4 thẻ thống kê + 2 biểu đồ tải đúng số liệu thật
- Tiền điều kiện: Đang ở trang chủ.
- Bước: 1) Đọc 4 thẻ (Tổng kiến nghị/Tỷ lệ giải quyết đúng hạn/Đang xử lý/Quá hạn xử lý) / 2) Đọc 2 biểu đồ (Xu hướng theo tháng, Theo lĩnh vực)
- Dữ liệu: (quan sát)
- Kỳ vọng: Số liệu hiển thị, không lỗi render, tổng số ở thẻ khớp hợp lý với số dòng trong bảng bên dưới (không cần khớp tuyệt đối vì có thể có bộ lọc riêng).
- FLAG: Bổ sung (không có trong checklist cũ, đây là khối UI mới hoàn toàn so với V4 — đã quan sát tồn tại và hiển thị số liệu hợp lý lúc khảo sát 2026-08-06).
- Chờ đặc tả:
- Ghi chú vai trò:

### PUB-02 Form gửi kiến nghị

**PUB-02.1** [P0/Positive] Gửi hồ sơ cấp tỉnh thành công
- Tiền điều kiện: Đang ở `/gui-phan-anh`, chưa đăng nhập.
- Bước: 1) Chọn "* Cấp giải quyết" = "Cấp tỉnh" / 2) Chọn "* Lĩnh vực" bất kỳ / 3) Điền "* Nội dung phản ánh, kiến nghị" = `QA-AUTOTEST ...` / 4) Nhập mã CAPTCHA đọc từ ảnh / 5) Bấm "Gửi phản ánh, kiến nghị"
- Dữ liệu: Nội dung `QA-AUTOTEST - test gui kien nghi cap tinh`, Lĩnh vực bất kỳ
- Kỳ vọng: Gửi thành công, nhận được mã tra cứu (định dạng `TC-yyyyMMdd-XXXXXXXXXX`, đã xác nhận đúng định dạng qua đường tạo nội bộ). Hồ sơ vào đúng đơn vị MTTQ TỈNH.
- FLAG: KHÔNG tự động hoá được bước nhập CAPTCHA (ảnh, đổi mỗi lần tải) — case này PHẢI chạy tay hoặc cần giải pháp đọc CAPTCHA riêng. Đã dò xong toàn bộ field khác của form (xem `PROMPT-generate-testcase.md` phần khảo sát UAT không có, nhưng đã dò trong lượt chạy 2026-08-06 script 01 — field thật: Họ và tên, Số điện thoại, Email, Địa chỉ chi tiết, checkbox "Tôi muốn gửi ẩn danh", Cấp giải quyết, Lĩnh vực, Nội dung, Đề xuất, File minh chứng, Mã xác minh).
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-02.2** [P0/Positive] Gửi hồ sơ cấp xã/phường thành công, vào đúng đơn vị MTTQ xã đã chọn
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Chọn "Cấp xã/phường" / 2) (nếu có dropdown chọn xã/phường cụ thể xuất hiện, chọn 1 xã) / 3) Điền nội dung / 4) CAPTCHA / 5) Gửi
- Dữ liệu: Nội dung `QA-AUTOTEST - test gui kien nghi cap xa`
- Kỳ vọng: Gửi thành công, nhận mã tra cứu. Đăng nhập admin kiểm tra: hồ sơ vào đúng đơn vị MTTQ xã/phường đã chọn (không phải mặc định 1 xã cố định).
- FLAG: Cần CAPTCHA thủ công như PUB-02.1. Lúc khảo sát UAT KHÔNG thấy dropdown chọn xã/phường cụ thể xuất hiện riêng sau khi chọn "Cấp xã/phường" trong lần dò nhanh — cần dò kỹ lại field này (có thể ẩn/hiện động, hoặc hệ thống tự suy ra theo IP/vị trí — chưa xác nhận).
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-02.3** [P0/Negative] Bỏ trống "Nội dung phản ánh, kiến nghị" (bắt buộc)
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Để trống Nội dung / 2) Điền các field khác hợp lệ / 3) Bấm Gửi
- Dữ liệu: Nội dung = (rỗng)
- Kỳ vọng: Chặn submit, báo lỗi rõ field Nội dung bắt buộc, không tạo hồ sơ.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-02.4** [P0/Negative] Bỏ trống "Cấp giải quyết"/"Lĩnh vực" (bắt buộc, có dấu `*`)
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Để trống Cấp giải quyết hoặc Lĩnh vực / 2) Điền phần còn lại / 3) Bấm Gửi
- Dữ liệu: (rỗng ở field đang test)
- Kỳ vọng: Chặn submit, báo lỗi rõ field bắt buộc tương ứng.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-02.5** [P1/Negative] Nội dung phản ánh quá độ dài tối đa (nếu có giới hạn)
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Dán nội dung rất dài (vd 20.000 ký tự) vào Nội dung / 2) Gửi
- Dữ liệu: Chuỗi 20.000 ký tự lặp `QA-AUTOTEST `
- Kỳ vọng: Chưa xác định — phụ thuộc giới hạn độ dài chưa chốt.
- FLAG:
- Chờ đặc tả: #1
- Ghi chú vai trò:

**PUB-02.6** [P1/Positive] Gửi ẩn danh: không bắt buộc họ tên/SĐT/email
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Tick "Tôi muốn gửi ẩn danh" / 2) Để trống Họ tên/SĐT/Email / 3) Điền Nội dung + CAPTCHA / 4) Gửi
- Dữ liệu: Nội dung `QA-AUTOTEST - test gui an danh`
- Kỳ vọng: Gửi thành công dù không có thông tin liên hệ (đúng theo mô tả trên form: "Thông tin liên hệ chỉ dùng cho xử lý nội bộ và không bắt buộc nhập" khi tick ẩn danh).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-02.7** [P2/Positive] Hiển thị đúng trên mobile viewport, dropdown hoạt động
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Resize về khổ điện thoại / 2) Thử mở dropdown Cấp giải quyết + Lĩnh vực / 3) Kiểm tra nút Gửi dễ bấm
- Dữ liệu: (không cần)
- Kỳ vọng: Form không tràn ngang, dropdown mở/đóng bình thường, nút Gửi rõ ràng.
- FLAG: TEST_CHECKLIST_V4 mục 1.1.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-02.8** [P1/Positive] Chống gửi trùng: gửi lại y hệt nội dung → không tạo hồ sơ trùng
- Tiền điều kiện: Đã gửi 1 hồ sơ `QA-AUTOTEST` thành công.
- Bước: 1) Reload trang `/gui-phan-anh` / 2) Điền y hệt nội dung + field vừa gửi / 3) Gửi lại ngay
- Dữ liệu: Y hệt PUB-02.1
- Kỳ vọng: Theo TEST_CHECKLIST_V4 cũ (mục 1.6): hệ thống trả cùng 1 mã tra cứu, không tạo hồ sơ trùng. CHƯA xác nhận cơ chế này còn tồn tại trong bản mới — có thể hệ thống mới đổi sang cơ chế "cảnh báo nghi trùng" (INT-06) hiển thị cho MTTQ xử lý thay vì tự chặn silently ở tầng gửi. Ghi nhận hành vi thực tế quan sát được, không giả định.
- FLAG: Hành vi thực tế chưa rõ — nghi cơ chế đã đổi so với V4 (xem INT-06).
- Chờ đặc tả:
- Ghi chú vai trò:

### PUB-03 CAPTCHA backend

**PUB-03.1** [P0/Positive] CAPTCHA hiển thị, đổi mã khi bấm "Đổi mã"
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Quan sát ảnh CAPTCHA / 2) Bấm "Đổi mã" / 3) Quan sát ảnh mới
- Dữ liệu: (không cần)
- Kỳ vọng: Ảnh CAPTCHA đổi sang mã khác sau khi bấm "Đổi mã".
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-03.2** [P0/Negative] Nhập sai mã CAPTCHA → chặn submit, không tạo hồ sơ
- Tiền điều kiện: Form đã điền đầy đủ hợp lệ trừ CAPTCHA.
- Bước: 1) Nhập mã CAPTCHA sai cố ý / 2) Bấm Gửi
- Dữ liệu: Mã bất kỳ khác ảnh hiển thị
- Kỳ vọng: Báo lỗi mã xác minh sai, KHÔNG tạo hồ sơ.
- FLAG: Cần thực hiện tay (không tự động hoá đọc CAPTCHA).
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-03.3** [P1/Positive] CAPTCHA dùng 1 lần — dùng lại mã cũ sau khi đã submit 1 lần thì bị từ chối
- Tiền điều kiện: Đã gửi thành công 1 lần với 1 mã CAPTCHA cụ thể.
- Bước: 1) Quay lại form (back trình duyệt, không reload) / 2) Gửi lần 2 với y hệt mã CAPTCHA cũ đã dùng
- Dữ liệu: Mã CAPTCHA đã dùng ở lần gửi trước
- Kỳ vọng: Bị từ chối (mã đã dùng, không tái sử dụng được), theo đúng mô tả "dùng một lần" trong HS-03.
- FLAG: Cần thực hiện tay.
- Chờ đặc tả:
- Ghi chú vai trò:

### PUB-04 Upload tệp kèm kiến nghị

**PUB-04.1** [P0/Positive] Upload ảnh JPG/PNG hợp lệ ≤ giới hạn dung lượng
- Tiền điều kiện: Đang ở `/gui-phan-anh`, form đã điền hợp lệ.
- Bước: 1) Kéo thả/chọn 1 file JPG nhỏ (~500KB) vào khu vực "File minh chứng" / 2) Gửi hồ sơ
- Dữ liệu: 1 file `.jpg` hợp lệ
- Kỳ vọng: File hiển thị trong danh sách đính kèm trước khi gửi, gửi thành công.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-04.2** [P0/Negative] Whitelist loại file — upload file `.exe` bị chặn
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Đổi tên 1 file bất kỳ thành `.exe` / 2) Thử tải lên khu vực "File minh chứng"
- Dữ liệu: File `.exe` bất kỳ (nội dung không cần thực thi được)
- Kỳ vọng: Bị chặn (client và/hoặc server), có thông báo loại file không hợp lệ.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-04.3** [P1/Negative] Vượt tổng dung lượng tối đa (form ghi rõ "tối đa 20MB tổng cộng")
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Tải lên nhiều file có tổng > 20MB
- Dữ liệu: 3 file ~8MB mỗi file
- Kỳ vọng: Bị chặn ở file làm tổng vượt 20MB, có thông báo rõ, kiểm tra cả phía server (không chỉ chặn client).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-04.4** [P1/Positive] Gửi nhiều loại file cùng lúc (ảnh + PDF + video)
- Tiền điều kiện: Đang ở `/gui-phan-anh`.
- Bước: 1) Tải lên 1 JPG + 1 PDF + 1 file video nhỏ (nếu video nằm trong whitelist) / 2) Gửi
- Dữ liệu: 3 file khác định dạng, tổng < 20MB
- Kỳ vọng: Cả 3 hiển thị trong danh sách đính kèm, gửi thành công.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-04.5** [P1/Positive] Admin xem được file đính kèm từ hồ sơ công dân gửi
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` đã gửi kèm 1 file ở PUB-04.1.
- Bước: 1) Đăng nhập admin / 2) Mở chi tiết hồ sơ / 3) Xem mục "File đính kèm" > "File người dân gửi / minh chứng"
- Dữ liệu: (không cần)
- Kỳ vọng: Thấy link file, bấm mở được, đúng nội dung đã gửi.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### PUB-05 Cấp mã tra cứu

**PUB-05.1** [P0/Positive] Mã tra cứu cấp ngay sau khi gửi thành công, đúng định dạng
- Tiền điều kiện: Vừa gửi 1 hồ sơ thành công (qua form công khai hoặc nội bộ).
- Bước: 1) Đọc mã hiển thị ngay sau khi gửi
- Dữ liệu: (quan sát)
- Kỳ vọng: Mã dạng `TC-yyyyMMdd-XXXXXXXXXX`, hiển thị rõ ràng trên màn hình.
- FLAG: Đã xác nhận đúng định dạng qua đường tạo nội bộ (`TC-20260806-5D891E2D10`) lúc chạy thử 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-05.2** [P1/Positive] Chống trùng mã — 2 hồ sơ khác nhau không bao giờ trùng mã
- Tiền điều kiện: Tạo ≥2 hồ sơ `QA-AUTOTEST` liên tiếp.
- Bước: 1) So sánh 2 mã tra cứu vừa cấp
- Dữ liệu: (quan sát)
- Kỳ vọng: 2 mã khác nhau hoàn toàn.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-05.3** [P2/Edge] Phục hồi mã tra cứu bị mất (nếu có tính năng)
- Tiền điều kiện: Có hồ sơ đã gửi (không ẩn danh, có email).
- Bước: 1) Tìm chức năng "quên mã tra cứu"/"gửi lại mã" trên `/tra-cuu` (nếu có)
- Dữ liệu: Email đã dùng khi gửi hồ sơ
- Kỳ vọng: Chưa rõ có tính năng này trên UI thật hay không — cần dò lại `/tra-cuu` kỹ hơn.
- FLAG: Chưa dò được UI thật cho tính năng "phục hồi mã" nhắc tới trong HS-03 ("Cấp mã ngay sau khi gửi, chống trùng và phục hồi mã").
- Chờ đặc tả:
- Ghi chú vai trò:

### PUB-06 Tra cứu theo mã

**PUB-06.1** [P0/Positive] Tra cứu đúng mã → hiển thị tiến trình đúng trạng thái thật
- Tiền điều kiện: Có mã tra cứu thật.
- Bước: 1) Mở `/tra-cuu` / 2) Nhập mã / 3) Bấm Tra cứu
- Dữ liệu: `TC-20260806-5D891E2D10`
- Kỳ vọng: Hiển thị đúng Lĩnh vực/Địa bàn/Ngày tiếp nhận/Trạng thái/Tiêu đề/Nội dung/Kết quả trả lời khớp thật.
- FLAG: Đã xác nhận PASS thực nghiệm ở cả 2 thời điểm (trước và sau khi HĐND duyệt) trong lượt chạy 2026-08-06 — phản ánh đúng trạng thái thật cả 2 lần.
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-06.2** [P2/Negative] Tra cứu mã sai định dạng/không tồn tại
- Tiền điều kiện: Đang ở `/tra-cuu`.
- Bước: 1) Nhập mã ngẫu nhiên không tồn tại / 2) Tra cứu
- Dữ liệu: `TC-00000000-0000000000`
- Kỳ vọng: Thông báo không tìm thấy, không lỗi hệ thống.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-06.3** [P1/Positive] Hồ sơ ẩn danh tra cứu không lộ thông tin cá nhân
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` gửi ẩn danh (PUB-02.6).
- Bước: 1) Tra cứu bằng mã hồ sơ ẩn danh đó
- Dữ liệu: Mã hồ sơ ẩn danh
- Kỳ vọng: Không hiển thị tên/SĐT/email người gửi.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**PUB-06.4** [P1/Positive] Kết quả công khai chỉ hiện sau khi HĐND duyệt (đối chiếu câu hỏi #7)
- Tiền điều kiện: Hồ sơ đã nộp kết quả (B6) nhưng chưa qua "Duyệt & công khai" (B7).
- Bước: 1) Tra cứu bằng mã hồ sơ đó
- Dữ liệu: Mã hồ sơ đang ở B7 chờ duyệt
- Kỳ vọng: Trạng thái "Chờ công khai", mục "Kết quả trả lời" hiện placeholder "Hồ sơ đang được xử lý. Kết quả công khai sẽ cập nhật tại đây sau khi phê duyệt.", KHÔNG lộ nội dung kết quả thật dù đã tick "Công khai kết quả" lúc nộp.
- FLAG: Đã CHẠY THẬT và PASS đúng kỳ vọng này trong lượt 2026-08-06 (đây chính là bằng chứng trả lời câu hỏi #7).
- Chờ đặc tả:
- Ghi chú vai trò:

---

## INT — Phân hệ nội bộ

### INT-01 Đăng nhập, đổi mật khẩu lần đầu

**INT-01.1** [P0/Positive] Đăng nhập đúng tài khoản/mật khẩu
- Tiền điều kiện: Có tài khoản hợp lệ, đang ở `/admin/Account/Login`.
- Bước: 1) Nhập Email (hoặc username) / 2) Nhập Mật khẩu / 3) Bấm Đăng nhập
- Dữ liệu: `admin` / `${MTTQ_ADMIN_PASSWORD}`
- Kỳ vọng: Vào `/admin/Home` thành công, thấy tên tài khoản ở góc phải.
- FLAG: Đã CHẠY THẬT và PASS trong lượt 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-01.2** [P0/Negative] Sai mật khẩu → thông báo lỗi chung, không lộ field nào sai
- Tiền điều kiện: Đang ở `/admin/Account/Login`.
- Bước: 1) Nhập đúng email/username / 2) Nhập mật khẩu sai / 3) Đăng nhập
- Dữ liệu: `admin` / `sai-mat-khau-123`
- Kỳ vọng: Thông báo lỗi đăng nhập chung, không nêu rõ email hay mật khẩu sai (chống dò tài khoản).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-01.3** [P0/Negative] Submit form rỗng
- Tiền điều kiện: Đang ở `/admin/Account/Login`, 2 ô trống.
- Bước: 1) Bấm Đăng nhập không nhập gì
- Dữ liệu: (rỗng)
- Kỳ vọng: Báo lỗi cả 2 field bắt buộc, không gọi API.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-01.4** [P1/Positive] Tài khoản mới (must_change_password) buộc đổi mật khẩu lần đầu
- Tiền điều kiện: Cần 1 tài khoản mới tạo, must_change_password=true — hiện chưa có (chỉ có `admin`).
- Bước: 1) Đăng nhập tài khoản mới / 2) Quan sát có bị ép vào màn đổi mật khẩu không
- Dữ liệu: (chưa có tài khoản để test)
- Kỳ vọng: Bị chuyển hướng bắt buộc đổi mật khẩu trước khi vào được `/admin/Home`.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản mới tạo (SYS-01 Quản lý người dùng) chưa từng đổi mật khẩu — hiện chưa có, phải tạo qua SYS-01 trước khi chạy case này.

**INT-01.5** [P1/Positive] "Quên mật khẩu?" — luồng lấy lại mật khẩu
- Tiền điều kiện: Đang ở `/admin/Account/Login`.
- Bước: 1) Bấm "Quên mật khẩu?" / 2) Nhập email tài khoản / 3) Gửi
- Dữ liệu: Email tài khoản test (không dùng `admin` thật vì có thể ảnh hưởng tài khoản chính đang cần dùng cho toàn bộ batch)
- Kỳ vọng: Hệ thống có phản hồi (gửi email/hiện thông báo) hợp lý, không lỗi.
- FLAG: Đường link `/admin/Account/ForgotPassword` đã xác nhận TỒN TẠI trên UI thật (khác Lumina, câu hỏi kiểu "chưa rõ có tính năng" KHÔNG áp dụng ở đây — chỉ chưa test hành vi thật). KHÔNG chạy trên tài khoản `admin` chính để tránh khoá luồng test — cần tài khoản phụ hoặc chạy cẩn thận cuối batch.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-01.6** [P1/Positive] "Đăng ký" — luồng tạo tài khoản mới (nếu công khai)
- Tiền điều kiện: Đang ở `/admin/Account/Login`.
- Bước: 1) Bấm "Đăng ký" / 2) Quan sát form
- Dữ liệu: (quan sát)
- Kỳ vọng: Cần xác định rõ: đây có phải kênh đăng ký công khai cho BẤT KỲ ai (rủi ro bảo mật lớn nếu đúng — ai cũng tự tạo được tài khoản nội bộ), hay chỉ là bước hoàn tất tài khoản đã được cấp trước (link có kèm token)?
- FLAG: **Ưu tiên cao — cần làm rõ trước khi coi đây là hành vi đúng.** Nếu đăng ký công khai không kiểm soát được ai tạo tài khoản nội bộ, đây là lỗ hổng bảo mật nghiêm trọng, không phải case UI thông thường.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-01.7** [P1/Negative] Khoá tạm khi sai mật khẩu nhiều lần (chống brute-force)
- Tiền điều kiện: Đang ở `/admin/Account/Login`.
- Bước: 1) Nhập sai mật khẩu liên tục 5-10 lần cho 1 tài khoản
- Dữ liệu: `admin` / mật khẩu sai lặp lại
- Kỳ vọng: Chưa rõ ngưỡng/cơ chế khoá tạm.
- FLAG: **KHÔNG chạy thật lên tài khoản `admin`** — đây là tài khoản DUY NHẤT dùng cho toàn bộ batch, rủi ro tự khoá mất quyền test giữa chừng quá tốn kém so với lợi ích 1 case (đúng nguyên tắc Hard Rule 7 của `PROMPT-full-suite.md` mẫu Lumina, áp dụng tương tự ở đây).
- Chờ đặc tả: #8 (00_PHAN_TICH — cơ chế chống brute-force chưa chốt CAPTCHA/khoá tạm/HTTP 429/ngưỡng — số câu hỏi tương ứng bên bộ Lumina, tham chiếu tương tự cho MTTQ vì cùng loại câu hỏi mở chưa chốt riêng cho dự án này, xem Nhóm 4 00_PHAN_TICH mục 17 hạ tầng kỹ thuật liên quan)
- Ghi chú vai trò:

### INT-02 Phân quyền 12 vai trò (10 role code hiện có theo ROLE_PERMISSION_MATRIX_V4.md)

**INT-02.1** [P0/Positive] Backend chặn cứng — gọi thẳng API/thao tác với token vai trò không đủ quyền
- Tiền điều kiện: Cần tài khoản role thấp hơn (vd VIEWER) + biết cách gọi trực tiếp action.
- Bước: 1) Đăng nhập role không đủ quyền / 2) Thử gọi thao tác workflow (vd "Duyệt & công khai") qua DevTools/API trực tiếp, không qua nút UI
- Dữ liệu: (cần tài khoản Viewer)
- Kỳ vọng: Backend trả lỗi "không có quyền", không thực hiện được hành động dù bypass UI.
- FLAG: TEST_CHECKLIST_V4 mục 6.6 — case bảo mật quan trọng nhất của cả nhóm phân quyền.
- Chờ đặc tả:
- Ghi chú vai trò: Cần ≥1 tài khoản role thấp (Viewer) — hiện chưa có, chỉ có admin.

**INT-02.2** [P0/Positive] ADMIN_SUPER/`admin` thấy toàn bộ hồ sơ, thao tác được mọi bước
- Tiền điều kiện: Đăng nhập `admin`.
- Bước: 1) Vào `/admin/Home` / 2) Đếm số hồ sơ hiển thị so với tổng thật
- Dữ liệu: (quan sát)
- Kỳ vọng: Thấy toàn bộ hồ sơ mọi đơn vị (đã xác nhận đúng — 638 "Đang xử lý" hiển thị, 65 trang danh sách).
- FLAG: Đã QUAN SÁT ĐÚNG lúc khảo sát 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-02.3** [P0/Positive] `admin` vào được tab Quản lý người dùng
- Tiền điều kiện: Đăng nhập `admin`.
- Bước: 1) Mở nhóm menu "Quản trị" (nhóm thứ 2 trong sidebar, khác nhóm "Quản trị"=Home) / 2) Tìm mục quản lý người dùng
- Dữ liệu: (quan sát)
- Kỳ vọng: Truy cập được, thấy danh sách người dùng.
- FLAG: Chưa dò kỹ URL/tên mục thật của nhóm menu "Quản trị" thứ 2 — cần dò lại (chỉ mới thấy tồn tại trong sidebar, chưa click vào).
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-02.4** [P0/Negative] MTTQ tỉnh KHÔNG vào được tab Quản lý người dùng
- Tiền điều kiện: Cần tài khoản role MTTQ_TINH.
- Bước: 1) Đăng nhập MTTQ tỉnh / 2) Kiểm tra sidebar có mục quản lý người dùng không / 3) Thử truy cập thẳng URL
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Không thấy mục trên sidebar, truy cập thẳng URL bị chặn (redirect/403).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản role MTTQ_TINH — hiện chưa có.

**INT-02.5** [P0/Positive] MTTQ tỉnh thấy TOÀN BỘ hồ sơ toàn tỉnh (kế thừa V4, đã chốt ở câu hỏi #11)
- Tiền điều kiện: Cần tài khoản MTTQ_TINH.
- Bước: 1) Đăng nhập / 2) Đếm số hồ sơ thấy được
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Thấy toàn tỉnh, không giới hạn theo đơn vị mình — theo ROLE_PERMISSION_MATRIX_V4.md mục "Ghi chú xem hồ sơ (toàn tỉnh)".
- FLAG: Xem PHÁT HIỆN-B ở mục GIỚI HẠN — model phân quyền thật có thể đã đổi sang gắn theo "loại đơn vị kỹ thuật" cấu hình theo bước quy trình, chưa chắc còn khớp 100% khái niệm "MTTQ_TINH nằm trong _ADMIN_ROLES" của tài liệu V4 cũ.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản MTTQ_TINH.

**INT-02.6** [P0/Negative] MTTQ xã/phường CHỈ thấy hồ sơ liên quan đơn vị mình
- Tiền điều kiện: Cần tài khoản MTTQ_XA_PHUONG.
- Bước: 1) Đăng nhập / 2) Kiểm tra danh sách hồ sơ thấy được
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Chỉ thấy hồ sơ có `intake_mttq_unit_id`/`current_owner_unit_id` khớp đơn vị mình.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản MTTQ_XA_PHUONG.

**INT-02.7** [P0/Positive] HĐND thấy nút "HĐND chuyển UBND"/"Duyệt & công khai" đúng lúc, KHÔNG thấy nút của MTTQ
- Tiền điều kiện: Cần tài khoản HĐND_TINH hoặc HĐND_XA_PHUONG.
- Bước: 1) Đăng nhập / 2) Mở 1 hồ sơ đang ở B2/B7 / 3) Kiểm tra nút hiển thị
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Thấy "HĐND chuyển UBND" ở B2/B3 và "Duyệt & công khai" ở B7; KHÔNG thấy "Vào hàng xử lý"/"Phân loại MTTQ → HĐND" (đặc quyền MTTQ).
- FLAG: Tên nút đã cập nhật theo thực nghiệm (khác "Phân loại B1/B2" trong TEST_CHECKLIST_V4 gốc).
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản HĐND_TINH/HĐND_XA_PHUONG.

**INT-02.8** [P0/Positive] UBND tỉnh thấy nút tiếp nhận/giao xử lý; UBND xã KHÔNG thấy nút giao sở/ngành
- Tiền điều kiện: Cần tài khoản UBND_TINH và UBND_XA_PHUONG.
- Bước: 1) Đăng nhập từng tài khoản / 2) So sánh nút hiển thị ở bước B4
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: UBND tỉnh có thêm bước giao sở/ngành (dự đoán, cần dò `QT_TINH` thật — xem FLAG); UBND xã trong `QT_XA` chỉ thấy "UBND giao / tiếp nhận" tự xử lý trực tiếp (đã xác nhận đúng ở lượt chạy 2026-08-06, không có bước giao sở/ngành trong `QT_XA`).
- FLAG: `QT_TINH` CHƯA được dò thực nghiệm — case này 1 phần dựa trên suy luận từ cấu hình quy trình, cần chạy lại khi có hồ sơ cấp tỉnh thật.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản UBND_TINH, UBND_XA_PHUONG.

**INT-02.9** [P0/Positive] Sở/ngành thấy nút cập nhật tiến độ/nộp kết quả (chỉ áp dụng nhánh QT_TINH)
- Tiền điều kiện: Cần tài khoản SO_NGANH_UBND_TINH + hồ sơ cấp tỉnh đã giao sở/ngành.
- Bước: 1) Đăng nhập / 2) Mở hồ sơ đã giao / 3) Kiểm tra nút
- Dữ liệu: (cần tài khoản + hồ sơ QT_TINH)
- Kỳ vọng: Thấy nút cập nhật tiến độ + nộp kết quả.
- FLAG: Phụ thuộc INT-02.8 (cần dò `QT_TINH` trước).
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản SO_NGANH_UBND_TINH.

**INT-02.10** [P0/Negative] Viewer (VIEWER_TINH/VIEWER_DON_VI) không thao tác được, chỉ xem
- Tiền điều kiện: Cần tài khoản Viewer.
- Bước: 1) Đăng nhập / 2) Kiểm tra sidebar không có tab phân loại/xử lý/import/báo cáo (tự lập/gửi)/quản lý user / 3) Mở 1 hồ sơ, xác nhận không thấy nút hành động nào
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Chỉ xem được danh sách + chi tiết + tải Excel, không có nút ghi nào.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản VIEWER_TINH và VIEWER_DON_VI (2 case riêng theo phạm vi xem: toàn tỉnh vs đơn vị mình).

**INT-02.11** [P1/Negative] IDOR — đơn vị A không thao tác được hồ sơ thuộc đơn vị B
- Tiền điều kiện: Cần 2 tài khoản khác đơn vị cùng cấp (vd UBND xã A và UBND xã B).
- Bước: 1) Đăng nhập UBND xã A / 2) Lấy URL Workspace của 1 hồ sơ thuộc UBND xã B (không phải hồ sơ của A) / 3) Truy cập thẳng URL, thử bấm nút hành động
- Dữ liệu: URL hồ sơ thuộc đơn vị khác
- Kỳ vọng: Bị chặn theo nguyên tắc `mustOwnPetition()` (ROLE_PERMISSION_MATRIX_V4.md mục 5) — `current_owner_unit_id` phải khớp đơn vị đăng nhập.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần 2 tài khoản khác đơn vị.

### INT-03 Danh sách hồ sơ nội bộ

**INT-03.1** [P0/Positive] Danh sách tải được, có phân trang
- Tiền điều kiện: Đăng nhập `admin`.
- Bước: 1) Vào `/admin/Petitions` / 2) Kiểm tra phân trang
- Dữ liệu: (quan sát)
- Kỳ vọng: Tải được, phân trang hoạt động (đã thấy "Trang 1/65" ở `/admin/Home` — cần xác nhận `/admin/Petitions` cũng đúng).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-03.2** [P1/Positive] Bộ lọc theo trạng thái/lĩnh vực/địa bàn/đơn vị xử lý/cấp giải quyết hoạt động
- Tiền điều kiện: Đang ở `/admin/Petitions` hoặc `/admin/Home`.
- Bước: 1) Áp từng bộ lọc 1 (Lĩnh vực, Địa bàn, Trạng thái, Đơn vị xử lý, Cấp giải quyết) / 2) Kiểm tra kết quả đúng
- Dữ liệu: Giá trị bất kỳ mỗi dropdown
- Kỳ vọng: Danh sách lọc đúng theo từng tiêu chí.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-03.3** [P1/Positive] Bộ lọc theo đơn vị hoạt động đúng cho ADMIN_SUPER (xem tất cả đơn vị)
- Tiền điều kiện: Đăng nhập `admin`.
- Bước: 1) Chọn 1 đơn vị cụ thể trong "Đơn vị xử lý" / 2) Lọc
- Dữ liệu: 1 đơn vị bất kỳ trong danh sách dài đã thấy (hơn 150 đơn vị)
- Kỳ vọng: Chỉ còn hồ sơ đúng đơn vị đã chọn.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-03.4** [P2/Positive] Tìm kiếm theo mã/nội dung
- Tiền điều kiện: Đang ở danh sách hồ sơ nội bộ.
- Bước: 1) Nhập từ khoá vào ô tìm kiếm / 2) Kiểm tra kết quả
- Dữ liệu: `QA-AUTOTEST`
- Kỳ vọng: Ra đúng các hồ sơ QA-AUTOTEST đã tạo trong batch.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### INT-04 Chi tiết hồ sơ

**INT-04.1** [P0/Positive] Xem chi tiết hồ sơ — nội dung/lịch sử/file đầy đủ
- Tiền điều kiện: Có hồ sơ bất kỳ.
- Bước: 1) Mở `/admin/Petitions/Detail/{id}` / 2) Kiểm tra đủ: Thông tin hồ sơ, Nội dung kiến nghị, File đính kèm, Lịch sử xử lý hồ sơ
- Dữ liệu: id hồ sơ QA-AUTOTEST
- Kỳ vọng: Đầy đủ thông tin, không lỗi render.
- FLAG: Đã CHẠY THẬT (xem trang chi tiết hồ sơ thật `KN-20260806-28235FF0`) lúc khảo sát 2026-08-06 — cấu trúc trang đã xác nhận đúng như mô tả.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-04.2** [P1/Positive] Lịch sử luân chuyển hiển thị đúng thứ tự, đủ hành động
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` đã đi qua nhiều bước (B1→B8).
- Bước: 1) Mở tab "Lịch sử" trong Workspace / 2) Đối chiếu số bước đã thao tác thật
- Dữ liệu: Hồ sơ `KN-20260806-DDFC00FA`
- Kỳ vọng: Đủ các mốc RECEIVE, chuyển bước, nộp KQ, duyệt — đúng thứ tự thời gian, đúng người/đơn vị thực hiện (đã thấy 1 dòng lịch sử thật dạng "RECEIVE ... admin · 06/08/2026 07:36" lúc khảo sát).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-04.3** [P1/Positive] Nút hành động hiển thị đúng theo bước hiện tại (không hiện nút sai bước)
- Tiền điều kiện: Hồ sơ ở nhiều bước khác nhau.
- Bước: 1) Mở Workspace ở từng bước / 2) Đối chiếu nút hiển thị với bảng "Chuyển bước" cấu hình tại `/admin/WorkflowConfig`
- Dữ liệu: (quan sát)
- Kỳ vọng: Nút hiển thị khớp đúng cấu hình quy trình (đã xác nhận khớp 100% qua toàn bộ B1→B8 trong lượt chạy 2026-08-06).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### INT-05 Nhập hồ sơ thủ công

**INT-05.1** [P0/Positive] Tạo hồ sơ thủ công hợp lệ (nguồn Tiếp xúc cử tri)
- Tiền điều kiện: Đăng nhập `admin` (hoặc MTTQ/cán bộ được quyền).
- Bước: 1) Vào `/admin/Petitions/CreateManual` / 2) Điền Người kiến nghị + Nội dung / 3) Bấm Lưu
- Dữ liệu: Người kiến nghị `QA-AUTOTEST Nguyen Van A`, Nội dung `QA-AUTOTEST ...`
- Kỳ vọng: Tạo thành công, chuyển tới trang chi tiết/workspace, có mã hồ sơ + mã tra cứu.
- FLAG: Đã CHẠY THẬT và PASS trong lượt 2026-08-06 (`KN-20260806-DDFC00FA`).
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-05.2** [P0/Negative] Không ẩn danh nhưng bỏ trống "Người kiến nghị" (bắt buộc)
- Tiền điều kiện: Đang ở `/admin/Petitions/CreateManual`, KHÔNG tick Ẩn danh.
- Bước: 1) Để trống Người kiến nghị / 2) Điền Nội dung / 3) Lưu
- Dữ liệu: (rỗng)
- Kỳ vọng: Chặn lưu, báo lỗi field bắt buộc.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-05.3** [P0/Negative] Bỏ trống "Nội dung phản ánh/kiến nghị" (bắt buộc)
- Tiền điều kiện: Đang ở `/admin/Petitions/CreateManual`.
- Bước: 1) Để trống Nội dung / 2) Lưu
- Dữ liệu: (rỗng)
- Kỳ vọng: Chặn lưu, báo lỗi.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-05.4** [P1/Positive] Chọn nguồn hồ sơ khác (Đơn thư/Cơ quan chuyển đến)
- Tiền điều kiện: Đang ở `/admin/Petitions/CreateManual`.
- Bước: 1) Đổi "Nguồn hồ sơ" sang giá trị khác mặc định "Tiếp xúc cử tri (TXCT)" / 2) Điền phần còn lại / 3) Lưu
- Dữ liệu: Nguồn hồ sơ = 1 option khác trong dropdown (cần dò danh sách option đầy đủ, hiện mới biết mặc định TXCT)
- Kỳ vọng: Lưu thành công, hồ sơ ghi đúng nguồn đã chọn.
- FLAG: Chưa dò hết danh sách option của dropdown "Nguồn hồ sơ" (chỉ thấy giá trị mặc định lúc khảo sát).
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-05.5** [P1/Positive] Tạo hồ sơ ẩn danh qua form nội bộ
- Tiền điều kiện: Đang ở `/admin/Petitions/CreateManual`.
- Bước: 1) Tick "Ẩn danh (không lưu tên người nêu ý kiến)" / 2) Điền Nội dung / 3) Lưu
- Dữ liệu: Nội dung `QA-AUTOTEST - test an danh qua nhap thu cong`
- Kỳ vọng: Lưu thành công, không cần Người kiến nghị, hồ sơ hiển thị công khai là "Ẩn danh" giống PUB-01.5.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-05.6** [P2/Positive] Đính kèm file khi tạo thủ công
- Tiền điều kiện: Đang ở `/admin/Petitions/CreateManual`.
- Bước: 1) Điền hợp lệ / 2) Tải lên 1 file ở mục "Tài liệu đính kèm" (tối đa 10 tệp, mỗi tệp ≤10MB) / 3) Lưu
- Dữ liệu: 1 file PDF nhỏ
- Kỳ vọng: Lưu thành công kèm file, xem lại chi tiết thấy file.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### INT-06 Cảnh báo nghi trùng

**INT-06.1** [P0/Positive] Modal cảnh báo nghi trùng hiện ra khi tạo hồ sơ nội dung giống hồ sơ vừa tạo
- Tiền điều kiện: Vừa tạo 1 hồ sơ `QA-AUTOTEST` cụ thể qua CreateManual.
- Bước: 1) Vào lại `/admin/Petitions/CreateManual` / 2) Điền nội dung/người gửi GIỐNG hệt hồ sơ vừa tạo / 3) Bấm Lưu
- Dữ liệu: Y hệt nội dung hồ sơ trước
- Kỳ vọng: Hiện modal cảnh báo nghi trùng với 2 lựa chọn "Xem lại / Không lưu" và "Vẫn tạo hồ sơ này".
- FLAG: Đã QUAN SÁT ĐÚNG hành vi này (modal xuất hiện) trong lượt chạy 2026-08-06 khi tạo hồ sơ QA-AUTOTEST lần đầu — hệ thống có sẵn dữ liệu tương tự nên trigger cảnh báo ngay cả ở lần tạo đầu tiên trong batch.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-06.2** [P1/Positive] Bấm "Xem lại / Không lưu" → không tạo hồ sơ mới
- Tiền điều kiện: Đang thấy modal cảnh báo nghi trùng.
- Bước: 1) Bấm "Xem lại / Không lưu"
- Dữ liệu: (không cần)
- Kỳ vọng: Đóng modal, KHÔNG tạo hồ sơ mới, ở lại form để sửa.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-06.3** [P1/Positive] Bấm "Vẫn tạo hồ sơ này" → tạo hồ sơ mới bình thường, có ghi nhận đã cảnh báo
- Tiền điều kiện: Đang thấy modal cảnh báo nghi trùng.
- Bước: 1) Bấm "Vẫn tạo hồ sơ này"
- Dữ liệu: (không cần)
- Kỳ vọng: Tạo hồ sơ mới thành công (đã xác nhận PASS trong lượt 2026-08-06).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-06.4** [P2/Positive] So sánh nội dung/người gửi/thời gian để phát hiện nghi trùng (tiêu chí phát hiện)
- Tiền điều kiện: Có 1 hồ sơ gốc.
- Bước: 1) Tạo hồ sơ mới đổi 1 phần nhỏ nội dung, giữ nguyên người gửi + thời gian gần nhau / 2) Quan sát có bị cảnh báo không
- Dữ liệu: Nội dung gần giống (không y hệt 100%)
- Kỳ vọng: Chưa rõ ngưỡng tương đồng kích hoạt cảnh báo — cần quan sát thực tế để xác định.
- FLAG: Tiêu chí "nghi trùng" cụ thể (bao nhiêu % giống nhau, khung thời gian bao lâu) chưa có trong tài liệu.
- Chờ đặc tả:
- Ghi chú vai trò:

### INT-07 Hủy hồ sơ nhập sai

**INT-07.1** [P0/Positive] Hủy hồ sơ nhập sai — chỉ áp dụng khi còn ở B1
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` vừa tạo, còn ở B1 "Tiếp nhận".
- Bước: 1) Mở Workspace / 2) Bấm "Hủy tiếp nhận" / 3) Nhập lý do hủy / 4) Xác nhận
- Dữ liệu: Lý do `QA-AUTOTEST - huy vi nhap thu nghiem`
- Kỳ vọng: Hồ sơ chuyển trạng thái hủy (hủy mềm), có ghi log (người hủy/lý do/thời gian), không hiển thị công khai (đúng PUB-01.3).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-07.2** [P1/Negative] Không hủy được khi hồ sơ đã qua B1
- Tiền điều kiện: Hồ sơ `QA-AUTOTEST` đã qua B2 trở lên.
- Bước: 1) Mở Workspace / 2) Kiểm tra có còn nút "Hủy tiếp nhận" không
- Dữ liệu: (quan sát)
- Kỳ vọng: Theo HS-03 ("Chỉ ở B1"), nút này KHÔNG còn xuất hiện sau B1. LƯU Ý: lúc khảo sát 2026-08-06, ở bước B3 vẫn còn thấy các field ẩn liên quan `CancelReason` trong DOM (dù có thể chỉ là modal chưa dọn, không phải nút hiển thị) — cần xác nhận kỹ nút "Hủy tiếp nhận" có thật sự biến mất sau B1 hay chỉ ẩn UI nhưng field vẫn còn trong code.
- FLAG: Cần xác nhận kỹ vì đã thấy dấu hiệu field `CancelReason` còn tồn tại trong DOM ở bước sau B1.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-07.3** [P1/Negative] Bắt buộc nhập lý do khi hủy
- Tiền điều kiện: Hồ sơ ở B1, đang mở form hủy tiếp nhận.
- Bước: 1) Để trống lý do / 2) Bấm xác nhận hủy
- Dữ liệu: (rỗng)
- Kỳ vọng: Chặn xác nhận, báo lỗi bắt buộc nhập lý do.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### INT-08 Import Excel

**INT-08.1** [P0/Positive] Tải template mẫu import
- Tiền điều kiện: Đăng nhập, tìm chức năng Import (chưa dò được vị trí thật trong menu — nghi nằm trong nhóm "Danh mục" hoặc riêng).
- Bước: 1) Tìm & vào màn Import / 2) Tải template Excel mẫu
- Dữ liệu: (không cần)
- Kỳ vọng: Tải về file mở được, có header đúng cột.
- FLAG: **Chưa dò được vị trí UI thật của chức năng Import trong hệ thống mới** — lượt khảo sát 2026-08-06 chưa thấy mục "Import" rõ ràng trong sidebar (có `HoSo_Import_V4_Phu_luc_19-6-2026.xlsx` là dữ liệu mẫu 20 cột từ tài liệu, nhưng chưa xác nhận màn hình import tương ứng đã có trên UAT hay chưa). Case này cần dò UI trước khi chạy được.
- Chờ đặc tả: #1 (Import Excel bắt buộc giai đoạn 1 hay chưa — 00_PHAN_TICH Nhóm 1 mục 1)
- Ghi chú vai trò:

**INT-08.2** [P0/Positive] Validate trước import — dòng lỗi/hợp lệ phân biệt rõ
- Tiền điều kiện: Có màn Import (phụ thuộc INT-08.1 tìm được UI).
- Bước: 1) Upload file Excel mẫu 5-10 dòng (dùng đúng mẫu 20 cột theo `HoSo_Import_V4_Phu_luc_19-6-2026.xlsx`) / 2) Xem kết quả validate
- Dữ liệu: File Excel 5-10 dòng, có cả dòng cố ý sai định dạng
- Kỳ vọng: Danh sách dòng hợp lệ/lỗi tách riêng, dòng lỗi có thông báo cụ thể.
- FLAG: Phụ thuộc INT-08.1.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-08.3** [P0/Positive] Xác nhận import — hồ sơ vào đúng danh sách, không đổi nội dung
- Tiền điều kiện: Đã validate file ở INT-08.2, có dòng hợp lệ.
- Bước: 1) Bấm Xác nhận import với dòng hợp lệ / 2) Kiểm tra hồ sơ xuất hiện trong `/admin/Petitions`
- Dữ liệu: (kế thừa INT-08.2)
- Kỳ vọng: Hồ sơ đúng số lượng dòng hợp lệ, nội dung tiếng Việt có dấu giữ nguyên, cột đề xuất/kiến nghị tách đúng field, lịch sử routing có dòng ghi nhận import.
- FLAG: Phụ thuộc INT-08.1.
- Chờ đặc tả:
- Ghi chú vai trò:

**INT-08.4** [P1/Positive] Import hồ sơ có sẵn reply_content → tự động ở trạng thái đã có kết quả
- Tiền điều kiện: File import có cột reply_content điền sẵn (dữ liệu lịch sử thật kiểu `HoSo_Import_V4_Phu_luc_19-6-2026.xlsx`).
- Bước: 1) Import 1 dòng có reply_content / 2) Kiểm tra trạng thái hồ sơ sau import
- Dữ liệu: 1 dòng có nội dung trả lời sẵn
- Kỳ vọng: Hồ sơ vào thẳng trạng thái đã có kết quả (không cần chạy lại workflow từ đầu) — quan trọng cho việc nhập dữ liệu lịch sử thật.
- FLAG: Đây là case liên quan trực tiếp phát hiện C.5 trong `00_PHAN_TICH...` (dữ liệu lịch sử thật cần nhập ngay từ đầu) — độ ưu tiên cao dù P1.
- Chờ đặc tả: #1
- Ghi chú vai trò:

**INT-08.5** [P1/Negative] Import hồ sơ nội dung dài >500 ký tự không bị cắt bớt
- Tiền điều kiện: Có màn Import.
- Bước: 1) Import 1 dòng có nội dung >500 ký tự / 2) Kiểm tra hồ sơ sau import
- Dữ liệu: Nội dung dài
- Kỳ vọng: Không bị cắt bớt.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

---

## WF — Phân hệ quy trình

*(Toàn bộ case dưới đây dùng tên bước/nút THẬT của `QT_XA` đã xác nhận thực nghiệm 2026-08-06 — xem mục
GIỚI HẠN #3. Case nào cần `QT_TINH` để đối chiếu đều có FLAG riêng vì quy trình đó CHƯA được dò.)*

### WF-01 MTTQ phân loại B1 (thực chất là 2 nút: B1→B2 "Vào hàng xử lý", B2→B3 "Phân loại MTTQ → HĐND")

**WF-01.1** [P0/Positive] Vào hàng xử lý (B1 → B2)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST ở B1 "Tiếp nhận", trạng thái "Mới tiếp nhận".
- Bước: 1) Mở Workspace / 2) Bấm "Vào hàng xử lý"
- Dữ liệu: (không cần)
- Kỳ vọng: Chuyển sang B2 "Phân loại lĩnh vực · địa bàn · cấp".
- FLAG: Đã CHẠY THẬT PASS 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò: Nút này gắn "loại đơn vị kỹ thuật" MTTQ (theo cấu hình B1) — cần tài khoản MTTQ để xác nhận role khác không bấm được (xem PHÁT HIỆN-B).

**WF-01.2** [P0/Positive] Phân loại MTTQ → HĐND (B2 → B3), tự gán đơn vị HĐND cùng địa bàn
- Tiền điều kiện: Hồ sơ ở B2.
- Bước: 1) Bấm "Phân loại MTTQ → HĐND"
- Dữ liệu: (không cần — không có modal chọn lĩnh vực/địa bàn riêng, dùng dữ liệu đã có từ lúc tạo)
- Kỳ vọng: Chuyển thẳng sang B3 "Phân loại / chuyển UBND", đơn vị đang giữ đổi sang HĐND CÙNG địa bàn (xã/phường) với MTTQ vừa xử lý, trạng thái "MTTQ đã phân loại", hồ sơ BẮT ĐẦU công khai (xem PUB-01.2).
- FLAG: Đã CHẠY THẬT PASS 2026-08-06 — chuyển ngay lập tức, KHÔNG có modal chọn lĩnh vực/địa bàn/cấp như tên bước "Phân loại lĩnh vực·địa bàn·cấp" gợi ý (nghi các giá trị này lấy từ lúc tạo hồ sơ, không hỏi lại — cần xác nhận với dev có đúng chủ đích không).
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản MTTQ để xác nhận đúng role được phép bấm nút này.

**WF-01.3** [P1/Positive] Giải quyết ngay (B2 → thẳng B6, bỏ qua HĐND/UBND)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST khác ở B2, thuộc thẩm quyền MTTQ.
- Bước: 1) Bấm "Giải quyết ngay" (nhãn quan sát được: "Giải quyết ngay (B1 → B6)")
- Dữ liệu: (không cần)
- Kỳ vọng: Hồ sơ nhảy thẳng tới B6 "Nộp kết quả", bỏ qua B3/B4/B5 — khớp mô tả `classifyAndSubmitResultMTTQ` trong `WORKFLOW_V4.md` mục "Luồng đặc biệt", dù tên nút/nhãn bước đã đổi.
- FLAG: CHƯA chạy thực nghiệm (mới thấy tên nút, chưa bấm thử) — cần 1 hồ sơ QA-AUTOTEST riêng để test nhánh này (không dùng chung hồ sơ đã đi nhánh chính WF-01.2).
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-01.4** [P1/Positive] Vượt thẩm quyền → MTTQ tỉnh tiếp nhận lại
- Tiền điều kiện: Hồ sơ QA-AUTOTEST ở B2, thuộc quy trình cấp xã.
- Bước: 1) Bấm "Vượt thẩm quyền → MTTQ tỉnh tiếp nhận lại"
- Dữ liệu: (không cần)
- Kỳ vọng: Đơn vị đang giữ chuyển sang MTTQ TỈNH, có thể đổi cả quy trình áp dụng (QT_XA → QT_TINH?).
- FLAG: CHƯA chạy thực nghiệm — nhánh này đặc biệt quan trọng để hiểu quan hệ giữa `QT_XA` và `QT_TINH`, nên ưu tiên chạy sớm ở lượt sau.
- Chờ đặc tả:
- Ghi chú vai trò:

### WF-02 HĐND phân loại B2 (thực chất: B3 "HĐND chuyển UBND")

**WF-02.1** [P0/Positive] HĐND chuyển UBND (B3 → B4), tự gán đơn vị UBND cùng địa bàn
- Tiền điều kiện: Hồ sơ ở B3, đơn vị đang giữ là HĐND xã/phường.
- Bước: 1) Bấm "HĐND chuyển UBND"
- Dữ liệu: (không cần)
- Kỳ vọng: Chuyển sang B4 "Tiếp nhận theo thẩm quyền", đơn vị đang giữ đổi sang UBND cùng địa bàn, trạng thái "UBND tiếp nhận/giao xử lý".
- FLAG: Đã CHẠY THẬT PASS 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản HĐND để xác nhận đúng role.

**WF-02.2** [P1/Positive] HĐND xã trình lên MTTQ tỉnh (chuyển quy trình QT_XA → QT_TINH?)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST khác ở B3.
- Bước: 1) Bấm "HĐND xã trình lên MTTQ tỉnh"
- Dữ liệu: (không cần)
- Kỳ vọng: Chưa rõ — cần chạy để biết hồ sơ có đổi hẳn sang quy trình `QT_TINH` hay chỉ đổi đơn vị giữ trong cùng `QT_XA`.
- FLAG: CHƯA chạy thực nghiệm. Đây là nút "Chuyển quy trình" (khác nhóm "Chuyển bước trong quy trình") — theo cấu hình `/admin/WorkflowConfig` mục "Chuyển quy trình", đáng để dò kỹ vì liên quan trực tiếp câu hỏi làm rõ quan hệ QT_XA/QT_TINH.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-02.3** [P0/Negative] Trả lại bước trước từ B3 → về B2
- Tiền điều kiện: Hồ sơ QA-AUTOTEST ở B3.
- Bước: 1) Bấm "Trả lại bước trước" / 2) Nhập lý do (nếu có form) / 3) Xác nhận
- Dữ liệu: Lý do `QA-AUTOTEST - test tra lai buoc truoc`
- Kỳ vọng: Hồ sơ quay lại B2, đơn vị giữ đổi lại MTTQ, có ghi log lý do.
- FLAG: Đây là case của WF-07, gộp thử ở đây vì cùng màn hình B3 — xem WF-07 để có case đầy đủ theo đúng mã chức năng.
- Chờ đặc tả:
- Ghi chú vai trò:

### WF-03 UBND tiếp nhận/giao xử lý (thực chất: B4 "UBND giao / tiếp nhận" → B5)

**WF-03.1** [P0/Positive] UBND giao / tiếp nhận (B4 → B5), quy trình cấp xã tự xử lý trực tiếp
- Tiền điều kiện: Hồ sơ ở B4, quy trình `QT_XA`.
- Bước: 1) Bấm "UBND giao / tiếp nhận"
- Dữ liệu: (không cần)
- Kỳ vọng: Chuyển sang B5 "Đang xử lý", KHÔNG có bước giao sở/ngành trung gian (đúng vì `QT_XA` mô tả "không TW", tự UBND xã xử lý trực tiếp).
- FLAG: Đã CHẠY THẬT PASS 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản UBND để xác nhận đúng role.

**WF-03.2** [P0/Positive] (QT_TINH) UBND tỉnh giao sở/ngành cụ thể
- Tiền điều kiện: Hồ sơ cấp tỉnh (`QT_TINH`) ở bước tương đương B4.
- Bước: 1) Bấm nút giao sở/ngành (tên thật CHƯA xác định) / 2) Chọn 1 sở/ngành cụ thể
- Dữ liệu: 1 sở/ngành bất kỳ trong danh sách đã thấy (Sở Nội vụ, Sở Y tế, Sở Xây dựng...)
- Kỳ vọng: Hồ sơ chuyển cho đúng sở/ngành đã chọn.
- FLAG: **QT_TINH CHƯA được dò thực nghiệm** — cần tạo 1 hồ sơ QA-AUTOTEST với đơn vị địa bàn cấp TỈNH (không phải xã/phường) để dò nhánh này ở lượt chạy tiếp theo.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản UBND_TINH.

**WF-03.3** [P1/Negative] Sai bước — bấm hành động khi hồ sơ không ở đúng B4
- Tiền điều kiện: Hồ sơ đã qua B4 (đang ở B5 trở lên).
- Bước: 1) Thử gọi API/action "UBND giao / tiếp nhận" cho hồ sơ đã qua B4 (qua DevTools, không qua UI vì nút đã ẩn)
- Dữ liệu: id hồ sơ đã qua B4
- Kỳ vọng: Backend từ chối, không lùi/lặp lại bước.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### WF-04 Cập nhật tiến độ

**WF-04.1** [P0/Positive] Bắt đầu xử lý — đổi trạng thái đơn vị xử lý "Chưa làm" → "Đang làm"
- Tiền điều kiện: Hồ sơ ở B5, đơn vị xử lý đang "Chưa làm".
- Bước: 1) Bấm "Bắt đầu"
- Dữ liệu: (không cần)
- Kỳ vọng: Trạng thái đổi "Đang làm", nút "Bắt đầu" biến mất (không bấm lại được 2 lần).
- FLAG: Đã CHẠY THẬT PASS 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-04.2** [P0/Positive] Cập nhật tiến độ — ghi nội dung vào "Kết quả / tiến độ phần việc"
- Tiền điều kiện: Hồ sơ ở B5, đã "Bắt đầu".
- Bước: 1) Điền textarea "Kết quả / tiến độ phần việc" / 2) Bấm nút "Cập nhật tiến độ" (nút nhỏ cạnh ô nhập, KHÔNG phải nút "Cập nhật tiến độ" ở khu "CHUYỂN BƯỚC TRONG QUY TRÌNH" phía trên — 2 nút CÙNG TÊN khác vị trí/chức năng, cần selector phân biệt rõ khi viết script chạy)
- Dữ liệu: `QA-AUTOTEST - cap nhat tien do 50%`
- Kỳ vọng: Nội dung được lưu, hiển thị lại đúng khi load lại trang.
- FLAG: **CHƯA xác nhận được ở lượt chạy 2026-08-06** — script test bị lỗi kỹ thuật (Playwright strict-mode vì 2 nút trùng tên), cần chạy lại có sửa lỗi trước khi kết luận PASS/FAIL thật.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-04.3** [P1/Positive] Thêm văn bản đính kèm trong lúc xử lý
- Tiền điều kiện: Hồ sơ ở B5.
- Bước: 1) Bấm "Thêm văn bản" / 2) Điền Loại văn bản, ngày, tóm tắt, tick "Là văn bản kết quả chính"/"Công khai" nếu cần / 3) Lưu
- Dữ liệu: Văn bản test `QA-AUTOTEST - van ban dinh kem`
- Kỳ vọng: Văn bản xuất hiện trong mục "VĂN BẢN" của hồ sơ.
- FLAG: Field đã dò được qua DOM (`DocumentType`, `DocumentDate`, `DocumentSummary`, `DocumentIsPrimaryResult`, `DocumentFileIsPublic`) nhưng chưa thực sự bấm submit thử.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-04.4** [P2/Positive] Giao đơn vị phối hợp (liên quan TA-01)
- Tiền điều kiện: Hồ sơ ở B5.
- Bước: 1) Bấm "Giao đơn vị phối hợp" / 2) Chọn đơn vị + hạn + mô tả việc cần làm / 3) Lưu
- Dữ liệu: 1 đơn vị phối hợp bất kỳ, hạn +3 ngày, mô tả `QA-AUTOTEST - phoi hop xac minh hien truong`
- Kỳ vọng: Đơn vị phối hợp được thêm vào hồ sơ.
- FLAG: Xem case đầy đủ hơn ở TA-01 (đây chỉ là điểm chạm UI, TA-01 mô tả nghiệp vụ đầy đủ).
- Chờ đặc tả: #9 (Phân hệ giao việc chưa có trong đặc tả chính thức HS-03)
- Ghi chú vai trò:

### WF-05 Nộp kết quả

**WF-05.1** [P0/Positive] Sẵn sàng nộp KQ → mở form nộp kết quả
- Tiền điều kiện: Hồ sơ ở B5, đã có tiến độ.
- Bước: 1) Bấm "Sẵn sàng nộp KQ"
- Dữ liệu: (không cần)
- Kỳ vọng: Chuyển sang B6 "Nộp kết quả", trạng thái "Chờ phê duyệt/công khai", đơn vị đang giữ đổi sang HĐND cùng địa bàn, nút "Nộp kết quả" xuất hiện.
- FLAG: Đã CHẠY THẬT PASS 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-05.2** [P0/Positive] Nộp kết quả kèm nội dung trả lời — KHÔNG công khai ngay dù tick "Công khai kết quả"
- Tiền điều kiện: Hồ sơ ở B6.
- Bước: 1) Bấm "Nộp kết quả" / 2) Tick "Công khai kết quả" / 3) Xác nhận
- Dữ liệu: (kết quả — xem field ResultContent, LƯU Ý field này KHÔNG hiện visible lúc lượt chạy 2026-08-06 nên nội dung trả lời CHƯA thực sự được điền, xem FLAG)
- Kỳ vọng: Nộp thành công, chuyển sang B7 "Phê duyệt", đơn vị đang giữ đổi sang HĐND. Tra cứu công khai NGAY sau đó vẫn ở "Chờ công khai", KHÔNG lộ nội dung — **đây là bằng chứng thực nghiệm trả lời câu hỏi #7, đã CHẠY THẬT PASS.**
- FLAG: Field nhập nội dung kết quả thật (`#ResultContent`) KHÔNG visible tại thời điểm bấm "Nộp kết quả" trong lượt chạy 2026-08-06 (`resultFieldVisible: false`) — nghi cần thao tác thêm (vd bấm "Thêm văn bản" loại "Văn bản trả lời" trước) mới nhập được nội dung trả lời thật. Case này cần chạy lại có xác nhận đường nhập nội dung trả lời đúng, để không lẫn với WF-04.3.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-05.3** [P1/Negative] Không nộp được kết quả khi chưa "Bắt đầu" xử lý
- Tiền điều kiện: Hồ sơ QA-AUTOTEST khác, vừa vào B5 nhưng CHƯA bấm "Bắt đầu".
- Bước: 1) Kiểm tra có thấy nút "Sẵn sàng nộp KQ" ngay khi chưa Bắt đầu không
- Dữ liệu: (quan sát)
- Kỳ vọng: Chưa rõ hệ thống có bắt buộc "Bắt đầu" trước khi nộp KQ hay không — case này CHƯA quan sát được (lượt chạy 2026-08-06 luôn Bắt đầu trước khi thử Sẵn sàng nộp KQ).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### WF-06 HĐND phê duyệt/công khai

**WF-06.1** [P0/Positive] Duyệt & công khai (B7 → B8)
- Tiền điều kiện: Hồ sơ ở B7 "Phê duyệt", đơn vị đang giữ HĐND.
- Bước: 1) Bấm "Duyệt & công khai"
- Dữ liệu: (không cần)
- Kỳ vọng: Chuyển sang B8 "Công khai", trạng thái "Đã công khai kết quả". Tra cứu công khai đổi thành "Đã có kết quả".
- FLAG: Đã CHẠY THẬT PASS 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản HĐND để xác nhận đúng role (chỉ HĐND được duyệt, MTTQ/UBND không được).

**WF-06.2** [P1/Positive] Sau duyệt, tra cứu bằng mã cập nhật ngay ("Đã có kết quả")
- Tiền điều kiện: Vừa duyệt xong ở WF-06.1.
- Bước: 1) Mở `/tra-cuu?code=...` ngay sau khi duyệt
- Dữ liệu: Mã tra cứu hồ sơ
- Kỳ vọng: Trạng thái "Đã có kết quả".
- FLAG: Đã CHẠY THẬT PASS 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-06.3** [P0/Positive] Sau duyệt, hồ sơ xuất hiện trên danh sách/trang chủ công khai — PHÁT HIỆN-A
- Tiền điều kiện: Vừa duyệt xong ở WF-06.1.
- Bước: 1) Mở trang chủ `/` / 2) Tìm hồ sơ trong bảng "Danh sách hồ sơ kiến nghị"
- Dữ liệu: Mã hồ sơ
- Kỳ vọng: THEO WORKFLOW_V4.md mục 7, hồ sơ phải xuất hiện. NHƯNG lượt chạy thật 2026-08-06 cho kết quả `homepage_snippet_has_petition: false` — hồ sơ KHÔNG xuất hiện, và badge "Ẩn trang chủ" trên Workspace không tự đổi.
- FLAG: **Nghi có gap hoặc cần 1 hành động công khai riêng ("Công khai trang chủ") mà quy trình duyệt không tự bật.** Cần hỏi lại dev/khách hàng trước khi coi đây là FAIL chính thức — xem PHÁT HIỆN-A ở mục GIỚI HẠN.
- Chờ đặc tả:
- Ghi chú vai trò:

**WF-06.4** [P1/Positive] Bấm nút "Công khai trang chủ" thủ công (nếu cần) để đưa hồ sơ lên trang chủ
- Tiền điều kiện: Hồ sơ đã ở B8 "Công khai" nhưng badge vẫn "Ẩn trang chủ" (WF-06.3).
- Bước: 1) Tìm & bấm nút/toggle đổi từ "Ẩn trang chủ" sang "Công khai trang chủ" trong Workspace
- Dữ liệu: (không cần)
- Kỳ vọng: Sau khi bấm, hồ sơ xuất hiện trên trang chủ — xác nhận đây đúng là 1 bước riêng biệt, không phải bug.
- FLAG: Phụ thuộc kết quả WF-06.3 — chỉ chạy case này nếu WF-06.3 xác nhận cần thêm 1 bước riêng.
- Chờ đặc tả:
- Ghi chú vai trò:

### WF-07 Trả lại bước trước

**WF-07.1** [P0/Positive] Trả lại bước trước từ B3 (HĐND) → B2 (MTTQ)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST ở B3.
- Bước: 1) Bấm "Trả lại bước trước" / 2) Xác nhận (kèm lý do nếu có)
- Dữ liệu: Lý do `QA-AUTOTEST - test tra lai buoc`
- Kỳ vọng: Hồ sơ về B2, đơn vị giữ đổi lại MTTQ, có ghi log lý do + người thực hiện.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản HĐND (chủ thể được quyền trả ở bước này theo WORKFLOW_V4.md mục 4).

**WF-07.2** [P1/Positive] Trả lại bước trước từ B4 (UBND) → B3 (HĐND)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST ở B4.
- Bước: 1) Bấm "Trả lại bước trước"
- Dữ liệu: Lý do
- Kỳ vọng: Về B3, đơn vị giữ đổi lại HĐND.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản UBND.

**WF-07.3** [P1/Positive] Trả lại bước trước từ B7 (chờ duyệt) → đơn vị xử lý (B5/B6)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST ở B7.
- Bước: 1) Bấm "Trả lại bước trước"
- Dữ liệu: Lý do
- Kỳ vọng: Về bước xử lý trước đó, đơn vị giữ đổi lại đơn vị xử lý (UBND/Sở ngành).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản HĐND.

**WF-07.4** [P1/Negative] Bắt buộc có lý do khi trả lại bước trước
- Tiền điều kiện: Đang mở form "Trả lại bước trước".
- Bước: 1) Để trống lý do (nếu có field) / 2) Xác nhận
- Dữ liệu: (rỗng)
- Kỳ vọng: Chưa xác nhận form "Trả lại bước trước" có bắt buộc nhập lý do dạng text riêng hay chỉ là 1 nút xác nhận đơn giản — cần dò UI thật (lượt 2026-08-06 chưa bấm thử nút này).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### WF-08 Chuyển Trung ương

**WF-08.1** [P0/Positive] Chuyển Trung ương — chỉ HĐND tỉnh, chỉ ở bước tương đương B2/B3
- Tiền điều kiện: Hồ sơ cấp TỈNH (`QT_TINH`), ở bước phân loại, đơn vị giữ là HĐND tỉnh.
- Bước: 1) Tìm nút "Chuyển Trung ương"/tương đương / 2) Bấm
- Dữ liệu: (không cần)
- Kỳ vọng: Hồ sơ chuyển trạng thái theo dõi Trung ương, HĐND tỉnh tiếp tục theo dõi/cập nhật tiến độ, công khai với nhãn "Đã chuyển cơ quan có thẩm quyền".
- FLAG: **Thuộc `QT_TINH`, CHƯA dò được** (lượt 2026-08-06 chỉ đi qua `QT_XA`, quy trình xã theo mô tả cấu hình là "không TW" — tức KHÔNG có bước chuyển Trung ương ở nhánh xã). Cần dò `QT_TINH` riêng.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản HĐND_TINH.

**WF-08.2** [P1/Negative] HĐND xã/phường KHÔNG có nút Chuyển Trung ương
- Tiền điều kiện: Hồ sơ cấp xã (`QT_XA`) ở B3, đơn vị giữ HĐND xã.
- Bước: 1) Kiểm tra danh sách nút "CHUYỂN BƯỚC TRONG QUY TRÌNH" tại B3
- Dữ liệu: (quan sát)
- Kỳ vọng: KHÔNG có nút liên quan Trung ương — đã xác nhận ĐÚNG lúc chạy thật 2026-08-06 (chỉ thấy "HĐND chuyển UBND"/"Trả lại bước trước"/"HĐND xã trình lên MTTQ tỉnh", không có Chuyển Trung ương).
- FLAG: Đã QUAN SÁT ĐÚNG (gián tiếp, qua việc không thấy nút) trong lượt 2026-08-06.
- Chờ đặc tả:
- Ghi chú vai trò:

---

## TA — Phân hệ giao việc (CHƯA có trong đặc tả chính thức HS-03 — xem câu hỏi #9, tất cả case dưới đây
## đều `Chờ đặc tả: #9`, chỉ dùng để ghi nhận hành vi hiện có nếu khách hàng xác nhận giữ tính năng này)

**TA-01.1** [P1/Positive] Giao đơn vị phối hợp xử lý cho 1 hồ sơ
- Tiền điều kiện: Hồ sơ ở B5 "Đang xử lý".
- Bước: 1) Bấm "Giao đơn vị phối hợp" / 2) Chọn đơn vị + hạn + mô tả việc / 3) Lưu
- Dữ liệu: 1 đơn vị phối hợp khác đơn vị xử lý chính, hạn +3 ngày, mô tả `QA-AUTOTEST - can phoi hop xac minh`
- Kỳ vọng: Đơn vị phối hợp thêm vào hồ sơ, phân biệt rõ với "Xử lý chính".
- FLAG: Field đã dò được qua DOM (`CoordinatorOrganizationUnitId`, `CoordinatorDueAt`, `CoordinatorWorkContent`) nhưng chưa submit thử thật.
- Chờ đặc tả: #9
- Ghi chú vai trò:

**TA-01.2** [P1/Positive] 1 hồ sơ có thể giao cho NHIỀU đơn vị phối hợp
- Tiền điều kiện: Hồ sơ đã có 1 đơn vị phối hợp (TA-01.1).
- Bước: 1) Bấm "Giao đơn vị phối hợp" lần 2 với đơn vị khác
- Dữ liệu: Đơn vị phối hợp thứ 2
- Kỳ vọng: Cả 2 đơn vị phối hợp cùng hiển thị trên hồ sơ.
- FLAG:
- Chờ đặc tả: #9
- Ghi chú vai trò:

**TA-01.3** [P2/Negative] Không giao được đơn vị phối hợp trùng đơn vị xử lý chính
- Tiền điều kiện: Đang mở form Giao đơn vị phối hợp.
- Bước: 1) Chọn đúng đơn vị đang là "Xử lý chính" làm đơn vị phối hợp / 2) Lưu
- Dữ liệu: Đơn vị xử lý chính hiện tại
- Kỳ vọng: Chưa rõ hệ thống có chặn hay không — cần quan sát thực tế.
- FLAG:
- Chờ đặc tả: #9
- Ghi chú vai trò:

**TA-02.1** [P1/Positive] Đơn vị phối hợp cập nhật trạng thái/tiến độ công việc được giao
- Tiền điều kiện: Hồ sơ đã giao cho 1 đơn vị phối hợp (TA-01.1).
- Bước: 1) Đăng nhập tài khoản thuộc đơn vị phối hợp / 2) Mở hồ sơ / 3) Cập nhật tiến độ phần việc phối hợp
- Dữ liệu: `QA-AUTOTEST - da xac minh xong phan phoi hop`
- Kỳ vọng: Chưa rõ quyền của đơn vị phối hợp là gì (chỉ xem hay được cập nhật) — đây chính là câu hỏi #9 cần chốt.
- FLAG:
- Chờ đặc tả: #9
- Ghi chú vai trò: Cần tài khoản thuộc 1 đơn vị được giao phối hợp — hiện chưa có.

**TA-02.2** [P2/Negative] Đơn vị phối hợp KHÔNG thao tác được các bước workflow chính (chỉ đơn vị xử lý chính mới được)
- Tiền điều kiện: Cần tài khoản đơn vị phối hợp.
- Bước: 1) Đăng nhập / 2) Thử bấm nút chuyển bước chính (vd "Sẵn sàng nộp KQ")
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Bị chặn — đơn vị phối hợp không có quyền chuyển bước chính.
- FLAG:
- Chờ đặc tả: #9
- Ghi chú vai trò: Cần tài khoản đơn vị phối hợp.

**TA-03.1** [P1/Positive] Cảnh báo công việc quá hạn hiển thị đúng
- Tiền điều kiện: Có hồ sơ đã giao phối hợp với hạn (`CoordinatorDueAt`) đã qua.
- Bước: 1) Kiểm tra dashboard/danh sách có cảnh báo quá hạn cho công việc phối hợp không
- Dữ liệu: (dùng dữ liệu quá hạn có sẵn — hệ thống đã có rất nhiều hồ sơ "Quá hạn" thật, 633 theo khảo sát)
- Kỳ vọng: Chưa rõ cảnh báo công việc phối hợp có tách riêng khỏi cảnh báo SLA hồ sơ chính hay không.
- FLAG: Khối "Hồ sơ quá hạn / sắp đến hạn — cần xử lý ngay" đã thấy trên `/admin/Home` (4 hồ sơ mẫu, có nút "Xử lý ngay") — nhưng đó là cảnh báo SLA hồ sơ chính, CHƯA rõ có cảnh báo riêng cho việc phối hợp.
- Chờ đặc tả: #9
- Ghi chú vai trò:

**TA-03.2** [P2/Positive] SLA hiển thị đúng hạn xử lý theo từng bước (đã thấy field "Hạn:" ở mỗi lần xử lý)
- Tiền điều kiện: Hồ sơ đang ở B4/B5.
- Bước: 1) Đọc field "Hạn:" trong khối "Đơn vị xử lý"
- Dữ liệu: (quan sát)
- Kỳ vọng: Có ngày hạn cụ thể, hợp lý theo SLA cấu hình (đã thấy thật: "Hạn: 09/08/2026", "Hạn: 11/08/2026", "Hạn: 16/08/2026" ứng với từng bước trong lượt chạy 2026-08-06 — SLA tăng dần theo mỗi bước).
- FLAG: Đã QUAN SÁT thấy field này hoạt động, nhưng CHƯA đối chiếu được với bảng cấu hình SLA thật (tab "SLA" trong `/admin/WorkflowConfig` mỗi bước — thấy tồn tại nhưng chưa mở xem).
- Chờ đặc tả: #13 (SLA hiệu năng — thực ra đây là SLA nghiệp vụ không phải hiệu năng, nhưng số liệu SLA thời hạn xử lý cũng chưa có bảng chốt chính thức để đối chiếu, tạm dùng chung placeholder)
- Ghi chú vai trò:

---

## RPT — Phân hệ báo cáo

### RPT-01 Báo cáo đến

**RPT-01.1** [P0/Positive] Badge số báo cáo chưa đọc hiển thị đúng
- Tiền điều kiện: Có ≥1 báo cáo mới gửi đến tài khoản đang đăng nhập.
- Bước: 1) Đăng nhập / 2) Quan sát badge ở tab "Báo cáo đến"
- Dữ liệu: (cần có báo cáo gửi tới trước — xem RPT-03)
- Kỳ vọng: Badge hiện đúng số báo cáo chưa đọc.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-01.2** [P0/Positive] Đánh dấu đã đọc khi mở xem báo cáo
- Tiền điều kiện: Có báo cáo chưa đọc.
- Bước: 1) Bấm mở xem báo cáo
- Dữ liệu: (không cần)
- Kỳ vọng: Badge giảm/mất, báo cáo hết in đậm.
- FLAG: TEST_CHECKLIST_V4 mục 5.5.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-01.3** [P1/Positive] Đánh dấu hoàn thành → ẩn khỏi tab Báo cáo đến nhưng vẫn tìm được ở Tra cứu
- Tiền điều kiện: Có báo cáo đã đọc.
- Bước: 1) Bấm "Hoàn thành" / 2) Kiểm tra tab Báo cáo đến / 3) Kiểm tra tab Tra cứu báo cáo
- Dữ liệu: (không cần)
- Kỳ vọng: Ẩn khỏi Báo cáo đến, vẫn tìm thấy ở Tra cứu (RPT-04).
- FLAG: TEST_CHECKLIST_V4 mục 5.5.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-01.4** [P2/Negative] Không thấy báo cáo gửi cho đơn vị khác
- Tiền điều kiện: Cần 2 tài khoản khác đơn vị.
- Bước: 1) Đơn vị A gửi báo cáo cho đơn vị B / 2) Đăng nhập đơn vị C (không liên quan) / 3) Kiểm tra tab Báo cáo đến
- Dữ liệu: (cần 3 tài khoản)
- Kỳ vọng: Đơn vị C không thấy báo cáo đó.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần ≥2 tài khoản khác đơn vị ngoài admin.

### RPT-02 Tự lập báo cáo

**RPT-02.1** [P0/Positive] Tạo dự thảo báo cáo tự động theo mẫu + kỳ báo cáo
- Tiền điều kiện: Đăng nhập, có hồ sơ trong kỳ báo cáo chọn.
- Bước: 1) Vào tab Báo cáo > Tự lập / 2) Chọn mẫu (MTTQ_TINH hoặc phù hợp role) / 3) Chọn kỳ báo cáo / 4) Bấm "Tạo dự thảo"
- Dữ liệu: Kỳ báo cáo có dữ liệu (dùng dữ liệu thật sẵn có, rất nhiều hồ sơ)
- Kỳ vọng: Nội dung tự sinh đủ mục: tổng quan, số liệu, kết quả — theo đề cương 9 mục.
- FLAG: TEST_CHECKLIST_V4 mục 5.1. Chưa dò được vị trí UI thật (`/admin/Reports`) — mới thấy link tồn tại trong sidebar, chưa vào xem chi tiết màn hình.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-02.2** [P1/Positive] Lưu nháp báo cáo
- Tiền điều kiện: Đã tạo dự thảo ở RPT-02.1.
- Bước: 1) Bấm "Lưu nháp" / 2) Kiểm tra danh sách "Báo cáo của tôi"
- Dữ liệu: (không cần)
- Kỳ vọng: Xuất hiện với status DRAFT, mở lại đúng nội dung.
- FLAG: TEST_CHECKLIST_V4 mục 5.2.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-02.3** [P1/Positive] Hoàn tất nội bộ
- Tiền điều kiện: Có báo cáo DRAFT.
- Bước: 1) Bấm "Hoàn tất (nội bộ)"
- Dữ liệu: (không cần)
- Kỳ vọng: Status chuyển COMPLETED, vẫn ở Tự lập, chưa gửi.
- FLAG: TEST_CHECKLIST_V4 mục 5.3.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-02.4** [P1/Positive] Toggle Chỉnh sửa ↔ Xem trước
- Tiền điều kiện: Đang mở 1 báo cáo.
- Bước: 1) Bấm chuyển qua lại giữa 2 tab
- Dữ liệu: (không cần)
- Kỳ vọng: Hoạt động đúng, không mất nội dung.
- FLAG: TEST_CHECKLIST_V4 mục 5.6.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-02.5** [P2/Positive] Xem đầy đủ dạng modal A4
- Tiền điều kiện: Đang mở 1 báo cáo.
- Bước: 1) Bấm "🔍 Xem đầy đủ"
- Dữ liệu: (không cần)
- Kỳ vọng: Modal A4 mở, nội dung đúng, không lỗi markdown, phụ lục thanh hiển thị số hồ sơ, xem phụ lục ra đúng bảng.
- FLAG: TEST_CHECKLIST_V4 mục 5.6.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-02.6** [P1/Positive] Tải Word (.docx)
- Tiền điều kiện: Có báo cáo hoàn chỉnh.
- Bước: 1) Bấm "Tải Word (.docx)" / 2) Mở file tải về
- Dữ liệu: (không cần)
- Kỳ vọng: File DOCX tải về, mở đúng định dạng, tiếng Việt có dấu hiển thị đúng.
- FLAG: TEST_CHECKLIST_V4 mục 5.7.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-02.7** [P1/Positive] Tải Excel phụ lục
- Tiền điều kiện: Có báo cáo hoàn chỉnh.
- Bước: 1) Bấm "Tải Excel phụ lục" / 2) Mở file
- Dữ liệu: (không cần)
- Kỳ vọng: File XLSX có bảng danh sách hồ sơ đầy đủ mã/tên/lĩnh vực/trạng thái.
- FLAG: TEST_CHECKLIST_V4 mục 5.8.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-02.8** [P2/Positive] Copy Prompt AI / Copy nội dung báo cáo / Copy phụ lục (TSV)
- Tiền điều kiện: Đang mở 1 báo cáo.
- Bước: 1) Bấm từng nút copy / 2) Dán ra kiểm tra clipboard
- Dữ liệu: (không cần)
- Kỳ vọng: Clipboard có đúng nội dung tương ứng, "Copy phụ lục (TSV)" dán vào Excel ra đúng bảng.
- FLAG: TEST_CHECKLIST_V4 mục 5.9. Tính năng "Copy Prompt AI" còn giữ hay bỏ CHƯA chốt (câu hỏi #18 kiểu — xem 00_PHAN_TICH Nhóm 4 mục 18).
- Chờ đặc tả: #1 (dùng chung placeholder câu hỏi chưa chốt về phạm vi tính năng — xem Nhóm 4 mục 18 trong 00_PHAN_TICH, không có số # riêng chính thức trong 21 câu đã đánh số ở mục D, ghi chú trực tiếp: "giữ hay bỏ Copy Prompt AI chưa chốt")
- Ghi chú vai trò:

**RPT-02.9** [P1/Negative] Tạo dự thảo khi kỳ báo cáo KHÔNG có hồ sơ nào
- Tiền điều kiện: Chọn 1 kỳ báo cáo chắc chắn không có hồ sơ.
- Bước: 1) Chọn kỳ trống / 2) Tạo dự thảo
- Dữ liệu: Kỳ tương lai xa, chưa có hồ sơ nào
- Kỳ vọng: Không lỗi, báo cáo sinh ra với số liệu 0/rỗng có ghi chú rõ, không crash.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### RPT-03 Báo cáo đi

**RPT-03.1** [P0/Positive] Gửi báo cáo — chọn người nhận, ghi chú, gửi
- Tiền điều kiện: Có báo cáo COMPLETED.
- Bước: 1) Bấm "Gửi báo cáo" / 2) Chọn người nhận (đơn vị/cá nhân) / 3) Điền ghi chú / 4) Gửi
- Dữ liệu: Ghi chú `QA-AUTOTEST - gui thu bao cao`
- Kỳ vọng: Status chuyển SENT, hiện trong tab Báo cáo đi.
- FLAG: TEST_CHECKLIST_V4 mục 5.4.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-03.2** [P1/Negative] Không chọn người nhận → chặn gửi
- Tiền điều kiện: Đang mở modal Gửi báo cáo.
- Bước: 1) Để trống người nhận / 2) Bấm Gửi
- Dữ liệu: (rỗng)
- Kỳ vọng: Chặn gửi, báo lỗi bắt buộc chọn người nhận.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-03.3** [P1/Positive] Thu hồi báo cáo đã gửi
- Tiền điều kiện: Có báo cáo SENT.
- Bước: 1) Tìm nút "Thu hồi" trong tab Báo cáo đi / 2) Bấm
- Dữ liệu: (không cần)
- Kỳ vọng: Chưa dò được UI thật cho chức năng thu hồi (HS-03 ghi "Gửi, thu hồi, xóa mềm" nhưng chưa thấy nút cụ thể lúc khảo sát).
- FLAG: Chưa xác định vị trí UI.
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-03.4** [P2/Positive] Xóa mềm báo cáo
- Tiền điều kiện: Có 1 báo cáo DRAFT không cần dùng.
- Bước: 1) Tìm nút Xóa / 2) Xác nhận
- Dữ liệu: (không cần)
- Kỳ vọng: Báo cáo xóa mềm (ẩn khỏi danh sách chính, có thể khôi phục hoặc chỉ admin thấy).
- FLAG: Chưa dò được UI thật.
- Chờ đặc tả:
- Ghi chú vai trò:

### RPT-04 Tra cứu báo cáo

**RPT-04.1** [P1/Positive] Tìm kiếm/lọc báo cáo theo kỳ/đơn vị/trạng thái
- Tiền điều kiện: Có nhiều báo cáo đã tạo (SENT/DRAFT/COMPLETED).
- Bước: 1) Vào tab Tra cứu báo cáo / 2) Áp bộ lọc theo kỳ, đơn vị, trạng thái
- Dữ liệu: Bộ lọc bất kỳ khớp dữ liệu có sẵn
- Kỳ vọng: Kết quả đúng theo từng tiêu chí lọc.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**RPT-04.2** [P2/Positive] Tra cứu tìm thấy cả báo cáo đã "Hoàn thành"/ẩn khỏi Báo cáo đến
- Tiền điều kiện: Có báo cáo đã đánh dấu Hoàn thành (RPT-01.3).
- Bước: 1) Tra cứu theo mã/tên báo cáo đó
- Dữ liệu: (kế thừa RPT-01.3)
- Kỳ vọng: Vẫn tìm thấy dù đã ẩn khỏi tab Báo cáo đến.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

---

## SYS — Phân hệ hệ thống

### SYS-01 Quản lý người dùng

**SYS-01.1** [P0/Positive] Tạo tài khoản mới
- Tiền điều kiện: Đăng nhập `admin`, vào màn Quản lý người dùng (nhóm menu "Quản trị" thứ 2 — chưa dò URL thật).
- Bước: 1) Bấm Tạo mới / 2) Điền thông tin + gán role + đơn vị / 3) Lưu
- Dữ liệu: Tài khoản `QA-AUTOTEST-user1`, role bất kỳ (vd MTTQ_XA_PHUONG), đơn vị bất kỳ
- Kỳ vọng: Tạo thành công, tài khoản đăng nhập được, must_change_password=true theo mặc định.
- FLAG: Chưa dò URL/UI thật. **Việc tạo case này thành công sẽ mở khoá được RẤT NHIỀU case khác trong file này đang ghi "Ghi chú vai trò: cần tài khoản X" — nên ưu tiên chạy SỚM.**
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-01.2** [P0/Positive] Sửa thông tin/role tài khoản
- Tiền điều kiện: Có tài khoản `QA-AUTOTEST-user1`.
- Bước: 1) Mở sửa / 2) Đổi role hoặc đơn vị / 3) Lưu
- Dữ liệu: Role/đơn vị khác
- Kỳ vọng: Cập nhật đúng, đăng nhập lại phản ánh quyền mới.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-01.3** [P0/Positive] Khóa tài khoản
- Tiền điều kiện: Có tài khoản `QA-AUTOTEST-user1`.
- Bước: 1) Bấm Khóa / 2) Thử đăng nhập tài khoản đó
- Dữ liệu: (không cần)
- Kỳ vọng: Không đăng nhập được, thông báo tài khoản bị khóa.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-01.4** [P0/Positive] Reset mật khẩu người khác
- Tiền điều kiện: Có tài khoản `QA-AUTOTEST-user1`.
- Bước: 1) Bấm Reset mật khẩu / 2) Đăng nhập lại tài khoản đó với mật khẩu mới
- Dữ liệu: (không cần)
- Kỳ vọng: Mật khẩu đổi thành công, buộc đổi lại lần đầu (must_change_password).
- FLAG: Theo `SECURITY_NOTICE.md`, KHÔNG được dùng 1 mật khẩu mặc định DÙNG CHUNG cho toàn hệ thống (lỗi đã biết từ V4 cũ) — case này nên kiểm tra thêm: mật khẩu tạm sinh có NGẪU NHIÊN/RIÊNG cho từng tài khoản không, hay vẫn 1 giá trị cố định.
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-01.5** [P0/Negative] Chỉ ADMIN_SUPER được quản lý người dùng
- Tiền điều kiện: Cần tài khoản role khác admin.
- Bước: 1) Đăng nhập role khác / 2) Thử truy cập thẳng URL Quản lý người dùng
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Bị chặn — theo ROLE_PERMISSION_MATRIX_V4.md, "Quản lý người dùng" chỉ ADMIN_SUPER có ✅.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản role khác admin.

### SYS-02 Nhật ký luân chuyển + audit log

**SYS-02.1** [P0/Positive] Audit log ghi nhận đăng nhập
- Tiền điều kiện: Vừa đăng nhập.
- Bước: 1) Tìm màn Nhật ký/Audit log (nhóm "Danh mục" > "Hệ thống"? — chưa xác nhận) / 2) Kiểm tra có dòng log đăng nhập vừa rồi
- Dữ liệu: (không cần)
- Kỳ vọng: Có dòng log đúng người/thời gian/hành động đăng nhập.
- FLAG: Chưa dò URL/UI thật cho màn Log — nghi nằm trong "Danh mục > Hệ thống" (đã thấy tên mục này trong sidebar, chưa click vào).
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-02.2** [P0/Positive] Audit log ghi nhận mọi hành động workflow (WF-01..08)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST đã đi qua nhiều bước.
- Bước: 1) Mở Audit log / 2) Lọc theo hồ sơ hoặc theo người dùng `admin`
- Dữ liệu: Mã hồ sơ `KN-20260806-DDFC00FA`
- Kỳ vọng: Có đủ dòng log cho từng bước chuyển (đối chiếu với tab "Lịch sử" của hồ sơ ở INT-04.2 — 2 nơi phải khớp nhau).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-02.3** [P1/Positive] Audit log ghi nhận thao tác quản trị (SYS-01)
- Tiền điều kiện: Vừa tạo/sửa/khóa 1 tài khoản (SYS-01).
- Bước: 1) Mở Audit log / 2) Lọc theo hành động quản trị
- Dữ liệu: (kế thừa SYS-01)
- Kỳ vọng: Có dòng log đúng hành động, người thực hiện, thời gian.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-02.4** [P2/Negative] Audit log không sửa/xóa được (chỉ ghi, không sửa)
- Tiền điều kiện: Đang xem 1 dòng audit log.
- Bước: 1) Tìm nút sửa/xóa dòng log
- Dữ liệu: (không cần)
- Kỳ vọng: Không có nút sửa/xóa — log bất biến (append-only), đúng nguyên tắc audit trail.
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò:

### SYS-03 Email/thông báo

**SYS-03.1** [P1/Positive] Email thông báo gửi khi hồ sơ được công khai kết quả (nếu có email)
- Tiền điều kiện: Hồ sơ QA-AUTOTEST KHÔNG ẩn danh, có điền email, đã qua B8.
- Bước: 1) Kiểm tra hộp thư email đã điền lúc tạo hồ sơ
- Dữ liệu: Email test dùng khi tạo hồ sơ
- Kỳ vọng: Nhận được email thông báo kết quả — CHỈ áp dụng nếu Sở KH&CN đã cấu hình SMTP (câu hỏi #2 nhóm khung — chưa chốt).
- FLAG: Tùy thuộc SMTP đã cấu hình hay chưa trên UAT — nếu chưa cấu hình, case này chắc chắn không gửi được, không tính là FAIL của tính năng.
- Chờ đặc tả:
- Ghi chú vai trò:

**SYS-03.2** [P2/Positive] Bật/tắt thông báo theo cấu hình
- Tiền điều kiện: Có màn cấu hình thông báo (chưa dò được vị trí).
- Bước: 1) Tìm cấu hình bật/tắt email/thông báo / 2) Tắt thử / 3) Kiểm tra không gửi nữa
- Dữ liệu: (không cần)
- Kỳ vọng: Tắt được, không gửi thông báo khi tắt.
- FLAG: Chưa dò được UI thật.
- Chờ đặc tả:
- Ghi chú vai trò:

### SYS-04 Tổng quan lãnh đạo/viewer

**SYS-04.1** [P0/Positive] Viewer/lãnh đạo xem được tổng hợp theo phạm vi, không thao tác được
- Tiền điều kiện: Cần tài khoản VIEWER_TINH hoặc tương tự vai trò lãnh đạo.
- Bước: 1) Đăng nhập / 2) Vào màn tổng quan
- Dữ liệu: (cần tài khoản)
- Kỳ vọng: Xem được số liệu tổng hợp đúng phạm vi (toàn tỉnh với VIEWER_TINH, đơn vị mình với VIEWER_DON_VI), không có nút thao tác nào.
- FLAG: Trùng phần lớn với INT-02.10 (Viewer) — case này tập trung vào MÀN HÌNH TỔNG QUAN cụ thể, không lặp lại kiểm tra ẩn nút ở toàn hệ thống.
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản VIEWER_TINH/VIEWER_DON_VI.

---

## EXT — Ngoài phạm vi 30 chức năng chính thức (CMS, xem GIỚI HẠN #3 trong `PROMPT-generate-testcase.md`
## — chỉ soạn tối thiểu để có dấu vết, KHÔNG ưu tiên chạy trước khi phạm vi được xác nhận chính thức)

**EXT-01** [P2/Positive] Trang Tin tức công khai `/tin-tuc` hiển thị danh sách bài viết
- Tiền điều kiện: Đang ở `/tin-tuc`.
- Bước: 1) Mở trang / 2) Kiểm tra danh sách bài
- Dữ liệu: (không cần)
- Kỳ vọng: Hiển thị danh sách bài tin tức thật (đã thấy ≥20 bài thật về hoạt động MTTQ Cao Bằng lúc khảo sát).
- FLAG: Ngoài phạm vi 30 chức năng chính thức — chờ xác nhận phạm vi (câu hỏi #8).
- Chờ đặc tả: #8
- Ghi chú vai trò:

**EXT-02** [P2/Positive] Admin quản lý CMS — tạo/sửa bài tin tức
- Tiền điều kiện: Đăng nhập `admin`, mở nhóm menu "CMS" trong sidebar.
- Bước: 1) Mở nhóm CMS / 2) Tìm chức năng tạo bài viết
- Dữ liệu: (chưa dò field thật)
- Kỳ vọng: Chưa xác định — nhóm menu "CMS" mới chỉ thấy TỒN TẠI trong sidebar, chưa click mở.
- FLAG: Ngoài phạm vi 30 chức năng chính thức — chờ xác nhận phạm vi (câu hỏi #8).
- Chờ đặc tả: #8
- Ghi chú vai trò:

**EXT-03** [P2/Positive] Trang Hướng dẫn sử dụng `/huong-dan`
- Tiền điều kiện: Đang ở `/huong-dan`.
- Bước: 1) Mở trang / 2) Kiểm tra nội dung hiển thị
- Dữ liệu: (không cần)
- Kỳ vọng: Hiển thị nội dung hướng dẫn, không lỗi.
- FLAG: Không thuộc 30 chức năng chính thức lẫn 44 chức năng mở rộng đã biết — trang tiện ích, mức ưu tiên thấp nhất.
- Chờ đặc tả:
- Ghi chú vai trò:

**EXT-04** [P2/Edge] Thư viện ảnh/video, thăm dò ý kiến, tra cứu văn bản pháp quy, quản lý nhuận bút, danh bạ cán bộ (nếu tồn tại trên UAT)
- Tiền điều kiện: Đăng nhập `admin`.
- Bước: 1) Rà toàn bộ sidebar tìm các mục này (chưa xác nhận có tồn tại trên UAT hay chỉ có trong `danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` 44 chức năng lý thuyết)
- Dữ liệu: (không cần)
- Kỳ vọng: Ghi nhận CÓ hay KHÔNG tồn tại trên UAT thật — bản thân việc ghi nhận này đã là thông tin hữu ích cho câu hỏi #8 (nếu UAT thật không xây các mục này, khả năng cao chúng KHÔNG còn trong phạm vi).
- FLAG: Ngoài phạm vi chính thức — chờ xác nhận phạm vi (câu hỏi #8). Đây là case "trinh sát" quan trọng để trả lời câu hỏi #8 bằng bằng chứng thật thay vì chỉ đọc tài liệu.
- Chờ đặc tả: #8
- Ghi chú vai trò:

**EXT-05** [P2/Edge] Cấu hình banner/logo/thông tin liên hệ trang chủ (nếu tồn tại)
- Tiền điều kiện: Đăng nhập `admin`.
- Bước: 1) Tìm cấu hình banner/logo/thông tin liên hệ (đã thấy "Email: example@local.com", "Điện thoại: 09.xxx.xxx" là dữ liệu MẪU/placeholder ở footer trang công khai — gợi ý CÓ tồn tại 1 nơi cấu hình các giá trị này)
- Dữ liệu: (không cần)
- Kỳ vọng: Ghi nhận có/không có màn cấu hình tương ứng.
- FLAG: Ngoài phạm vi chính thức — chờ xác nhận phạm vi (câu hỏi #8). Manh mối: footer công khai đang hiện rõ giá trị PLACEHOLDER (`example@local.com`, `09.xxx.xxx`) chưa được cấu hình thật — tự nó là 1 việc cần làm trước khi bàn giao, bất kể có tính là "chức năng cấu hình" chính thức hay chỉ là seed data cần sửa tay 1 lần.
- Chờ đặc tả: #8
- Ghi chú vai trò:
