# Testcase — Phân hệ công khai (PUB-01 … PUB-06)

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục "PUB — Phân hệ công khai") để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

> Đọc trước: `../../chung/tai-lieu/quy-uoc.md` · `../../chung/tai-lieu/moi-truong.md` ·
> `../../chung/tai-lieu/luong-nghiep-vu.md`.
>
> ⚠ **35 case dưới đây soạn theo snapshot 2026-08-06 và CHƯA được rà lại** theo thay đổi
> quy trình ngày 2026-08-10 — xem §0.7 chép lại ở cuối file.
>
> ⚠ **2026-08-26 — đã xoá 19 case** (`PUB-01.5`, `PUB-02.*`, `PUB-03.*`) vì chọi trực tiếp với luồng
> «Lắng nghe dân nói» theo Figma 25/08. Lý do và phần kéo theo ghi tại chỗ, ngay trên mục `PUB-04`.
>
> Script tự động: `../../qa/playwright-pub/`.

---

### PUB-01 Dashboard công khai

**PUB-01.1** [P0 · Negative · Functional] Hồ sơ chưa qua B1 không hiển thị trên Dashboard công khai
- TĐK: `FIX-01` (hồ sơ ở B1, chưa bấm "Vào hàng xử lý").
- Bước: 1) Lấy `{maHoSo_B1}` / 2) Mở `{URL}` / 3) Nhập mã vào ô "Tìm theo mã hồ sơ, nội dung…" / 4) VERIFY: bảng "Danh sách hồ sơ kiến nghị" không có dòng nào khớp mã / 5) VERIFY: lọc theo lĩnh vực của hồ sơ, duyệt hết các trang, mã không xuất hiện
- Dữ liệu: `{maHoSo_B1}`
- Kỳ vọng: 0 kết quả ở cả 2 cách tìm. Không có lỗi trang.
- FLAG: `VERIFIED-20260806` gián tiếp qua `/tra-cuu`, chưa kiểm bảng trang chủ.
- Trace: BATCH-20260806#PUB-06
- Vai trò:

**PUB-01.2** [P0 · Positive · Functional] Hồ sơ đã qua B1 xuất hiện trên Dashboard với nhãn hợp lệ
- TĐK: `FIX-02` (đã "Vào hàng xử lý", chưa nộp kết quả).
- Bước: 1) Mở `{URL}` / 2) Tìm theo `{maHoSo_B2}` / 3) VERIFY: có đúng 1 dòng / 4) VERIFY: đọc cột Trạng thái / 5) VERIFY: xem HTML source của dòng đó
- Dữ liệu: `{maHoSo_B2}`
- Kỳ vọng: Hồ sơ xuất hiện; cột Trạng thái là 1 trong các nhãn tiếng Việt của dropdown lọc ("Phân loại / chuyển xử lý", "Đang xử lý"); HTML source KHÔNG chứa chuỗi `B2`, `MTTQ đã phân loại`, hay bất kỳ mã stage nội bộ nào.
- FLAG: `SUSPECTED-GAP` thời điểm hồ sơ vào danh sách trang chủ chưa xác định.
- Hỏi: Q-MTTQ-28
- Vai trò:

**PUB-01.3** [P1 · Negative · Functional] Hồ sơ đã hủy tiếp nhận không hiển thị công khai
- TĐK: `FIX-10`.
- Bước: 1) Mở `{URL}` / 2) Tìm theo `{maHoSo_huy}` / 3) VERIFY: 0 kết quả / 4) Mở `/tra-cuu`, nhập `{maTraCuu_huy}` / 5) VERIFY: không lộ nội dung hồ sơ
- Dữ liệu: `{maHoSo_huy}`, `{maTraCuu_huy}`
- Kỳ vọng: Không xuất hiện ở trang chủ. Ở `/tra-cuu` hoặc báo không tìm thấy, hoặc hiện trạng thái đã hủy — nhưng KHÔNG hiển thị nội dung/tiến trình như hồ sơ đang xử lý.
- FLAG:
- Vai trò:

**PUB-01.4** [P1 · Positive · UI] Nhãn trạng thái bằng tiếng Việt, không lộ code nội bộ
- TĐK: Trang chủ có dữ liệu thật.
- Bước: 1) Mở `{URL}` / 2) Với TỪNG giá trị trong dropdown "Trạng thái": lọc và đọc cột Trạng thái / 3) VERIFY: xem HTML source toàn trang
- Dữ liệu: (toàn bộ option của dropdown Trạng thái)
- Kỳ vọng: Mọi nhãn là tiếng Việt có nghĩa. HTML source không chứa `IN_PROGRESS`, `PENDING`, `B1`…`B10`, `_STATUS`, hay tên enum.
- FLAG:
- Vai trò:

**PUB-01.6** [P1 · Positive · Security] Ghi chú nội bộ không lộ trên trang công khai
- TĐK: Hồ sơ `QA-AUTOTEST` có điền "Ghi chú nội bộ" khi tạo (INT-05.1).
- Bước: 1) Mở `{URL}` và `/tra-cuu` với mã hồ sơ đó / 2) VERIFY: Ctrl+F chuỗi ghi chú nội bộ trên text hiển thị / 3) VERIFY: tìm chuỗi đó trong HTML source + response JSON (DevTools > Network)
- Dữ liệu: Chuỗi mốc `QA-AUTOTEST-INTERNAL-NOTE-<timestamp>`
- Kỳ vọng: Chuỗi mốc không xuất hiện ở text, HTML source, lẫn response API.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò:

**PUB-01.7** [P1 · Positive · Functional] Lọc theo lĩnh vực ra đúng danh sách
- TĐK: Đang ở `{URL}`.
- Bước: 1) Chọn `{linhVucLon}` ở bộ lọc "Lĩnh vực" / 2) Bấm Lọc / 3) VERIFY: đọc cột Lĩnh vực của 10 dòng đầu + 10 dòng trang cuối / 4) VERIFY: tổng số kết quả ≤ tổng khi không lọc
- Dữ liệu: `{linhVucLon}`
- Kỳ vọng: 100% dòng hiển thị thuộc đúng lĩnh vực đã chọn.
- FLAG:
- Vai trò:

**PUB-01.8** [P1 · Positive · Functional] Lọc theo trạng thái ra đúng danh sách
- TĐK: Đang ở `{URL}`.
- Bước: 1) Chọn "Chờ công khai" / 2) Lọc / 3) VERIFY: cột Trạng thái của toàn bộ dòng trang 1 / 4) Lặp lại với 1 trạng thái khác
- Dữ liệu: 2 giá trị bất kỳ trong dropdown thật
- Kỳ vọng: 100% dòng đúng trạng thái đã chọn, với cả 2 giá trị thử.
- FLAG:
- Vai trò:

**PUB-01.9** [P0 · Positive · Functional] Tìm theo mã hồ sơ ra đúng 1 hồ sơ
- TĐK: `FIX-02` đã công khai.
- Bước: 1) Nhập `{maHoSo_B2}` vào ô tìm kiếm / 2) VERIFY: số dòng kết quả / 3) VERIFY: mã ở dòng kết quả khớp chính xác chuỗi đã nhập
- Dữ liệu: `{maHoSo_B2}`
- Kỳ vọng: Đúng 1 dòng, mã khớp tuyệt đối.
- FLAG:
- Vai trò:

**PUB-01.10** [P2 · Negative · Functional] Tìm mã không tồn tại → thông báo rõ ràng
- TĐK: Đang ở `{URL}`.
- Bước: 1) Nhập `KN-99999999-ZZZZZZZZ` / 2) VERIFY: nội dung hiển thị / 3) VERIFY: HTTP status ở tab Network
- Dữ liệu: `KN-99999999-ZZZZZZZZ`
- Kỳ vọng: Bảng rỗng kèm thông báo "không tìm thấy" bằng tiếng Việt. HTTP 200, không 5xx, không trắng trang, không stacktrace.
- FLAG:
- Vai trò:

**PUB-01.11** [P2 · Positive · UI] Hiển thị đúng trên mobile viewport
- TĐK: Đang ở `{URL}`.
- Bước: 1) Resize 375×667 / 2) VERIFY: `document.body.scrollWidth <= window.innerWidth` / 3) VERIFY: thẻ thống kê, biểu đồ, bộ lọc, bảng đều đọc được / 4) Lặp ở 320px và 768px
- Dữ liệu: 3 viewport: 320, 375, 768
- Kỳ vọng: Không tràn ngang ở cả 3 khổ; không có chữ bị cắt mất nghĩa; bộ lọc bấm được.
- FLAG:
- Vai trò:

**PUB-01.12** [P1 · Positive · UI] 4 thẻ thống kê + 2 biểu đồ render không lỗi
- TĐK: Đang ở `{URL}`.
- Bước: 1) VERIFY: 4 thẻ (Tổng kiến nghị / Tỷ lệ giải quyết đúng hạn / Đang xử lý / Quá hạn xử lý) đều có số, không "NaN"/"undefined"/rỗng / 2) VERIFY: 2 biểu đồ (Xu hướng theo tháng, Theo lĩnh vực) vẽ được, có trục và nhãn / 3) VERIFY: console không có lỗi JS
- Dữ liệu: (quan sát)
- Kỳ vọng: 4 thẻ có giá trị số hợp lệ; 2 biểu đồ render; console sạch lỗi.
- FLAG: Khối UI mới hoàn toàn so với V4.
- Trace: BATCH-20260806#khảo-sát
- Vai trò:

**PUB-01.13** [P1 · Positive · Data] Số ở thẻ thống kê khớp dữ liệu bảng
- TĐK: Đang ở `{URL}`, chưa áp bộ lọc nào.
- Bước: 1) Đọc số thẻ "Tổng kiến nghị" = A / 2) Đọc tổng số kết quả của bảng = B / 3) VERIFY: A = B / 4) Lọc trạng thái "Đang xử lý", đọc tổng kết quả = C / 5) VERIFY: C = số thẻ "Đang xử lý"
- Dữ liệu: (đọc tại thời điểm chạy, không dùng snapshot)
- Kỳ vọng: A = B và C = số ở thẻ tương ứng. Nếu lệch, phải giải thích được bằng quy tắc nghiệp vụ ghi trên UI; lệch không giải thích được = FAIL.
- FLAG: Siết chặt kỳ vọng "không cần khớp tuyệt đối" quá lỏng ở v1.
- Vai trò:

**PUB-01.14** [P2 · Edge · Functional] Phân trang biên trên trang chủ
- TĐK: Đang ở `{URL}`, danh sách có nhiều trang.
- Bước: 1) Nhảy tới trang cuối / 2) VERIFY: có dữ liệu, nút "Sau" bị vô hiệu / 3) Sửa URL `?page=99999` / 4) VERIFY: phản hồi / 5) Thử `?page=0` và `?page=-1`
- Dữ liệu: `page = <trang cuối>`, `99999`, `0`, `-1`
- Kỳ vọng: Trang cuối hiển thị đúng. Trang vượt biên/không hợp lệ → trang rỗng có thông báo hoặc tự đưa về trang 1; KHÔNG 5xx, không stacktrace.
- FLAG:
- Vai trò:

**PUB-01.15** [P2 · Edge · Functional] Lọc kết hợp nhiều tiêu chí + xoá bộ lọc
- TĐK: Đang ở `{URL}`.
- Bước: 1) Áp đồng thời Lĩnh vực + Trạng thái + từ khoá / 2) VERIFY: mọi dòng thoả cả 3 điều kiện / 3) Áp tổ hợp chắc chắn không có kết quả / 4) VERIFY: bảng rỗng có thông báo / 5) Xoá bộ lọc / 6) VERIFY: quay về tổng ban đầu
- Dữ liệu: Tổ hợp có kết quả + tổ hợp rỗng
- Kỳ vọng: Điều kiện áp theo AND; tổ hợp rỗng không gây lỗi; xoá lọc khôi phục đúng tổng ban đầu.
- FLAG:
- Vai trò:

### PUB-02 · PUB-03 — ĐÃ XOÁ 2026-08-26

19 case của hai mục này (`PUB-01.5`, `PUB-02.1…14`, `PUB-03.1…4`) soạn cho form công khai cũ
`/gui-phan-anh`: gửi kiến nghị **không cần tài khoản**, có **CAPTCHA**, có **tuỳ chọn ẩn danh**.

Figma cập nhật 25/08 thay cả ba điểm đó: người dân **phải đăng ký tài khoản và đăng nhập** mới gửi
được (`decisions.md` D-06 · C-01), **không còn CAPTCHA** (D-06 · C-02), **không còn ẩn danh**
(D-06 · C-03). Giữ lại thì hai bộ TC mâu thuẫn nhau, người chạy không biết theo bên nào.

Thay thế: `testcases/lang-nghe/` — `LN_01…LN_50` (đăng ký · đăng nhập · hồ sơ cá nhân),
`LN_51…LN_74` (gửi kiến nghị khi đã đăng nhập).

> ⚠ **Kéo theo — phải xử lý trước lượt chạy tới:**
> - Fixture `FIX-09` (hồ sơ ẩn danh) trước đây sinh ra ở `PUB-02.6`, nay không còn nguồn tạo.
>   `PUB-06.3` đang lấy `FIX-09` → chạy sẽ `BLOCKED` cho tới khi có quyết định ở **Q-MTTQ-77**.
> - `PUB-04` (upload) và `PUB-05` (cấp mã tra cứu) vẫn thao tác trên `/gui-phan-anh`. **Cố ý giữ**
>   vì chưa ai xác nhận form cũ đã tắt — cũng là nội dung **Q-MTTQ-77**.
> - Script `automation/qa/playwright-pub/tests/pub-02-form.spec.ts` và `pub-03-captcha.spec.ts`
>   giờ không còn TC nguồn. Chưa xoá; chờ Q-MTTQ-77 trả lời rồi mới quyết định.

### PUB-04 Upload tệp kèm kiến nghị

**PUB-04.1** [P0 · Positive · Functional] Upload ảnh hợp lệ trong giới hạn
- TĐK: `/gui-phan-anh`, form đã điền hợp lệ.
- Bước: 1) Chọn 1 file `.jpg` ~500KB vào "File minh chứng" / 2) VERIFY: file hiện trong danh sách đính kèm trước khi gửi / 3) Gửi / 4) VERIFY: nhận mã tra cứu
- Dữ liệu: 1 file `.jpg` hợp lệ ~500KB
- Kỳ vọng: File hiển thị trước khi gửi; gửi thành công.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.2** [P0 · Negative · Security] Whitelist loại file — `.exe` bị chặn
- TĐK: `/gui-phan-anh`.
- Bước: 1) Chọn 1 file `.exe` / 2) VERIFY: bị chặn ngay ở client (thông báo) / 3) Nếu qua được client: gửi và VERIFY server có nhận không
- Dữ liệu: File `.exe` bất kỳ
- Kỳ vọng: Bị chặn với thông báo loại file không hợp lệ.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.3** [P0 · Negative · Security] Đuôi kép / đổi đuôi để lách whitelist
- TĐK: `/gui-phan-anh`.
- Bước: 1) Đổi tên 1 file thực thi thành `anh.jpg.exe` rồi thành `anh.exe.jpg` / 2) Thử tải lên từng file / 3) Bắt request, sửa `Content-Type` thành `image/jpeg` cho file exe / 4) VERIFY: server chấp nhận hay từ chối / 5) Nếu chấp nhận: VERIFY nội dung file lưu trên server là gì
- Dữ liệu: `anh.jpg.exe`, `anh.exe.jpg` (nội dung là PE binary)
- Kỳ vọng: Server kiểm theo **nội dung file (magic bytes)**, không chỉ theo đuôi/Content-Type do client khai. File thực thi bị từ chối ở mọi biến thể.
- FLAG: `TOOL-DEVTOOLS`, `MANUAL-ONLY`
- Vai trò:

**PUB-04.4** [P0 · Negative · Security] File SVG/HTML chứa script
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tạo `xss.svg` chứa `<svg onload="alert(1)">` / 2) Tải lên và gửi / 3) VERIFY: có được chấp nhận không / 4) Nếu chấp nhận: mở file qua link đính kèm ở phía admin và phía công khai / 5) VERIFY: script có thực thi không, header `Content-Disposition` là gì
- Dữ liệu: `xss.svg`, `xss.html`
- Kỳ vọng: Hoặc từ chối loại file này, hoặc phục vụ dưới dạng tải xuống (`Content-Disposition: attachment`) và không render inline. Script KHÔNG được thực thi trong ngữ cảnh domain hệ thống.
- FLAG: `TOOL-DEVTOOLS`, `MANUAL-ONLY`
- Vai trò:

**PUB-04.5** [P1 · Negative · Functional] Vượt tổng dung lượng tối đa 20MB
- TĐK: `/gui-phan-anh` (form ghi rõ "tối đa 20MB tổng cộng").
- Bước: 1) Tải lần lượt 3 file ~8MB / 2) VERIFY: file thứ 3 (làm tổng vượt 20MB) bị chặn kèm thông báo / 3) Bắt request, ép gửi cả 3 file bỏ qua chặn client / 4) VERIFY: server có từ chối không
- Dữ liệu: 3 file ~8MB
- Kỳ vọng: Chặn tại file làm tổng vượt ngưỡng, có thông báo nêu rõ giới hạn; **server cũng chặn** khi bỏ qua client.
- FLAG: `TOOL-DEVTOOLS`, `MANUAL-ONLY`
- Vai trò:

**PUB-04.6** [P1 · Positive · Functional] Nhiều loại file hợp lệ cùng lúc
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tải 1 JPG + 1 PDF + 1 video nhỏ (nếu thuộc whitelist) / 2) VERIFY: cả 3 hiện trong danh sách đính kèm / 3) Gửi / 4) VERIFY: ở admin, đủ 3 file, mở được từng file
- Dữ liệu: 3 file khác định dạng, tổng < 20MB
- Kỳ vọng: Đủ 3 file được lưu và mở được đúng nội dung.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.7** [P1 · Positive · Functional] Admin xem được file người dân gửi
- TĐK: Hồ sơ từ PUB-04.1 đã tạo.
- Bước: 1) Đăng nhập `{TK_ADMIN}` / 2) Mở chi tiết hồ sơ / 3) Vào "File đính kèm" > "File người dân gửi / minh chứng" / 4) VERIFY: có link file / 5) Bấm mở / 6) VERIFY: nội dung file khớp file đã gửi (so kích thước + mở xem)
- Dữ liệu: (kế thừa PUB-04.1)
- Kỳ vọng: Thấy link, mở được, đúng nội dung, đúng tên file gốc.
- FLAG: `DEPENDS:PUB-04.1`
- Vai trò:

**PUB-04.8** [P2 · Edge · Functional] File 0 byte
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tạo file rỗng `empty.jpg` (0 byte) / 2) Tải lên / 3) Gửi / 4) VERIFY: phản hồi / 5) Nếu nhận: VERIFY admin mở file ra gì
- Dữ liệu: `empty.jpg` 0 byte
- Kỳ vọng: Hoặc chặn kèm thông báo, hoặc nhận nhưng không gây lỗi khi mở/xem ở phía admin. Không 5xx.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.9** [P2 · Edge · Data] Tên file tiếng Việt có dấu, khoảng trắng, ký tự lạ
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tải file tên `Đơn kiến nghị (bản chính) #1.pdf` / 2) Gửi / 3) VERIFY: tên hiển thị ở danh sách đính kèm / 4) VERIFY: tên hiển thị ở admin / 5) Tải file về, VERIFY tên file tải xuống
- Dữ liệu: `Đơn kiến nghị (bản chính) #1.pdf`
- Kỳ vọng: Tên hiển thị đúng dấu ở mọi nơi; tải về không lỗi, không thành ký tự rác.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.10** [P0 · Negative · Security] Path traversal trong tên file
- TĐK: Đã bắt được request upload.
- Bước: 1) Sửa `filename` thành `../../../../appsettings.json` và `..\\..\\web.config` / 2) Gửi / 3) VERIFY: phản hồi server / 4) VERIFY: ở admin, tên file lưu ra sao / 5) VERIFY: không có file nào bị ghi đè ngoài thư mục upload
- Dữ liệu: `../../../../test.jpg`, `..\\..\\test.jpg`
- Kỳ vọng: Server làm sạch tên file (chỉ giữ phần tên, bỏ đường dẫn) hoặc từ chối. KHÔNG có file nào bị ghi ngoài thư mục lưu trữ dự kiến.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò:

### PUB-05 Cấp mã tra cứu

**PUB-05.1** [P0 · Positive · Functional] Mã tra cứu cấp ngay, đúng định dạng
- TĐK: Vừa gửi 1 hồ sơ thành công.
- Bước: 1) VERIFY: mã hiển thị ngay trên màn hình kết quả gửi / 2) VERIFY: khớp regex `^TC-\d{8}-[A-Z0-9]{10}$` / 3) VERIFY: dùng mã đó tra cứu ở `/tra-cuu` ra đúng hồ sơ vừa gửi
- Dữ liệu: (đọc tại thời điểm chạy)
- Kỳ vọng: Mã hiện rõ ràng, đúng định dạng, tra cứu được ngay lập tức.
- FLAG: `VERIFIED-20260806` định dạng đã xác nhận qua đường tạo nội bộ.
- Trace: BATCH-20260806#PUB-05
- Vai trò:

**PUB-05.2** [P1 · Positive · Data] Chống trùng mã
- TĐK: Có quyền tạo hồ sơ hàng loạt qua `/admin/Petitions/CreateManual`.
- Bước: 1) Tạo 10 hồ sơ `QA-AUTOTEST` liên tiếp / 2) Thu 10 mã tra cứu / 3) VERIFY: 10 mã đôi một khác nhau / 4) VERIFY: phần ngẫu nhiên (10 ký tự cuối) khác nhau ở cả 10 mã
- Dữ liệu: 10 hồ sơ `QA-AUTOTEST-DUP-<i>`
- Kỳ vọng: 10/10 mã duy nhất; phần ngẫu nhiên không lặp và không tăng tuần tự.
- Dọn: `CLN-01` — 10 mã.
- FLAG: Đánh giá tính đoán được: xem `SEC-05`.
- Vai trò:

**PUB-05.3** [P1 · Positive · Functional] Tra cứu bằng mã hồ sơ và mã tra cứu đều ra đúng hồ sơ
- TĐK: `FIX-02` (có cả `{maHoSo_B2}` và `{maTraCuu_B2}`).
- Bước: 1) `/tra-cuu` với mã tra cứu → VERIFY ra hồ sơ đúng / 2) `/tra-cuu` với mã hồ sơ `KN-…` → VERIFY hành vi / 3) Ghi nhận hệ thống chấp nhận loại mã nào
- Dữ liệu: `{maTraCuu_B2}`, `{maHoSo_B2}`
- Kỳ vọng: Ít nhất mã tra cứu `TC-…` phải hoạt động. Hành vi với mã `KN-…` phải nhất quán với hướng dẫn hiển thị trên chính trang `/tra-cuu` — không được im lặng trả "không tìm thấy" trong khi UI gợi ý nhập mã hồ sơ.
- FLAG:
- Vai trò:
- *Tính năng "phục hồi mã tra cứu" nêu trong HS-03: chưa xác định có trên UI → `D-07`.*

### PUB-06 Tra cứu theo mã

**PUB-06.1** [P0 · Positive · Functional] Tra cứu đúng mã → hiển thị đúng trạng thái thật
- TĐK: `FIX-06` (hồ sơ ở B5 đang xử lý).
- Bước: 1) Mở `/tra-cuu` / 2) Nhập `{maTraCuu_B5}` / 3) Bấm Tra cứu / 4) VERIFY: Lĩnh vực, Địa bàn, Ngày tiếp nhận, Trạng thái, Tiêu đề, Nội dung khớp giá trị trong màn admin của cùng hồ sơ
- Dữ liệu: `{maTraCuu_B5}`
- Kỳ vọng: 6/6 trường khớp giá trị nội bộ; trạng thái phản ánh đúng bước hiện tại.
- FLAG: `VERIFIED-20260806` đã xác nhận ở 2 thời điểm (trước & sau khi duyệt).
- Trace: BATCH-20260806#PUB-06
- Vai trò:

**PUB-06.2** [P2 · Negative · Functional] Tra cứu mã sai định dạng / không tồn tại
- TĐK: `/tra-cuu`.
- Bước: 1) Nhập từng giá trị / 2) Tra cứu / 3) VERIFY: thông báo + HTTP status
- Dữ liệu: `TC-00000000-0000000000`, `abc`, ` ` (khoảng trắng), chuỗi 500 ký tự, `TC-20260806-'; DROP--`
- Kỳ vọng: Mọi giá trị đều cho thông báo "không tìm thấy"/"mã không hợp lệ" bằng tiếng Việt; không 5xx; không stacktrace; không lộ thông tin hệ thống.
- FLAG: Chuỗi SQL xem thêm `SEC-06`.
- Vai trò:

**PUB-06.3** [P0 · Positive · Security] Hồ sơ ẩn danh tra cứu không lộ thông tin cá nhân
- TĐK: `FIX-09`.
- Bước: 1) Tra cứu bằng `{maTraCuu_anDanh}` / 2) VERIFY: text hiển thị không có tên/SĐT/email / 3) VERIFY: HTML source không chứa các giá trị đó / 4) VERIFY: response JSON ở tab Network không chứa các giá trị đó
- Dữ liệu: `{maTraCuu_anDanh}`
- Kỳ vọng: Không lộ ở cả 3 lớp (text, HTML, payload).
- FLAG: `TOOL-DEVTOOLS` — chi tiết ở `SEC-03`.
- Vai trò:

**PUB-06.4** [P0 · Positive · Functional] Kết quả chỉ hiện sau khi HĐND duyệt (câu hỏi #7)
- TĐK: `FIX-07` (đã nộp kết quả ở B6, đang chờ duyệt ở B7, đã tick "Công khai kết quả" lúc nộp).
- Bước: 1) Tra cứu `{maTraCuu_B7}` / 2) VERIFY: cột Trạng thái = "Chờ công khai" / 3) VERIFY: mục "Kết quả trả lời" hiện placeholder "Hồ sơ đang được xử lý. Kết quả công khai sẽ cập nhật tại đây sau khi phê duyệt." / 4) VERIFY: HTML source + response JSON KHÔNG chứa nội dung kết quả thật
- Dữ liệu: `{maTraCuu_B7}` + chuỗi mốc trong nội dung kết quả
- Kỳ vọng: Trạng thái "Chờ công khai"; placeholder đúng; nội dung kết quả không rò rỉ kể cả ở payload.
- FLAG: `VERIFIED-20260806` — bằng chứng đóng câu hỏi #7.
- Trace: BATCH-20260806#WF-05, #PUB-06
- Vai trò:

**PUB-06.5** [P0 · Positive · Functional] Tải được tệp công khai của kết quả
- TĐK: `FIX-08` (đã công khai, có ≥1 tệp đánh dấu công khai — tạo ở `WF-05.5`).
- Bước: 1) Tra cứu `{maTraCuu_B8}` khi CHƯA đăng nhập / 2) VERIFY: mục tệp công khai hiển thị / 3) Bấm tải / 4) VERIFY: file tải về mở được, đúng nội dung
- Dữ liệu: `{maTraCuu_B8}`
- Kỳ vọng: Người dân tải được tệp công khai mà không cần đăng nhập — đúng mô tả PUB-06 "xem tiến trình công khai, kết quả, **tệp công khai**".
- FLAG: `DEPENDS:WF-05.5`
- Vai trò:

**PUB-06.6** [P0 · Negative · Security] Tệp KHÔNG công khai không tải được từ ngoài
- TĐK: Hồ sơ có ≥1 tệp đính kèm **không** tick công khai (tạo ở `WF-04.5`).
- Bước: 1) Đăng nhập admin, lấy URL trực tiếp của tệp không công khai / 2) Mở cửa sổ ẩn danh (không đăng nhập) / 3) Dán URL / 4) VERIFY: phản hồi / 5) Thử đoán URL bằng cách đổi id/tên file
- Dữ liệu: URL trực tiếp của tệp nội bộ
- Kỳ vọng: 401/403/404 — KHÔNG trả về nội dung file. Đây là điểm rò rỉ tài liệu nội bộ phổ biến nhất và v1 không có case nào.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò:

**PUB-06.7** [P1 · Positive · Data] Tiến trình công khai khớp lịch sử nội bộ
- TĐK: `FIX-08` (đã đi đủ B1→B8).
- Bước: 1) Đăng nhập admin, mở tab "Lịch sử xử lý hồ sơ", ghi lại các mốc / 2) Tra cứu công khai cùng hồ sơ / 3) VERIFY: các mốc công khai đúng thứ tự thời gian và là **tập con** của lịch sử nội bộ / 4) VERIFY: không mốc công khai nào lộ tên cán bộ/đơn vị nội bộ ngoài mức cho phép
- Dữ liệu: `{maTraCuu_B8}`
- Kỳ vọng: Tiến trình công khai nhất quán với lịch sử nội bộ về thứ tự và thời điểm; không lộ chi tiết nội bộ.
- FLAG:
- Vai trò:

**PUB-06.8** [P2 · Negative · Security] Dò mã hàng loạt trên `/tra-cuu`
- TĐK: `/tra-cuu`.
- Bước: 1) Gửi 50 yêu cầu tra cứu mã ngẫu nhiên trong 1 phút / 2) VERIFY: hệ thống có chặn/làm chậm/yêu cầu CAPTCHA không / 3) VERIFY: thời gian phản hồi giữa mã tồn tại và mã không tồn tại có chênh lệch đáng kể không
- Dữ liệu: 50 mã ngẫu nhiên đúng định dạng
- Kỳ vọng (bất biến): Ghi nhận rõ có hay không cơ chế giới hạn. Nếu không có, báo cáo cùng `SEC-05` — không cơ chế giới hạn + mã đoán được = xem được hồ sơ người khác.
- FLAG: `TOOL-DEVTOOLS`, `SUSPECTED-GAP`
- Hỏi: Q-MTTQ-23
- Vai trò:

---

## §0.7 Phạm vi — chép từ PART 2


**Có trong PART 2:** `INT` (hồ sơ kiến nghị) · `RPT` (báo cáo) · `PQ` (phân quyền & vai trò) — theo yêu
cầu ưu tiên, và **thiên về case logic** (Functional/Data/Security), không soạn case thuần UI.

**KHÔNG có trong PART 2, phải viết riêng:** `WF` (quy trình — cần viết lại toàn bộ theo cấu hình động,
khối lượng lớn nhất) · `TA` · `SYS` · `SEC` · `PERF` · `CLN` · `EXT`. Phân hệ `CLN` của PART 1 **vẫn bắt
buộc chạy cuối batch** dù chưa soạn lại.

---
