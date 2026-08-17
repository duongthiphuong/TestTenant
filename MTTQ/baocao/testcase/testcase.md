# Testcase — Báo cáo (RPT)

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục "RPT — Báo cáo") để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

> Script tự động: `../../qa/engine/run-rpt.js` · dọn dữ liệu: `../../qa/engine/cleanup-rpt.js`.
>
> ⚠ Nhóm này **mutate** (tạo/gửi/thu hồi báo cáo) — bắt buộc dọn cuối batch.

---


Cấu trúc xác nhận 2026-08-10 — 4 tab: `Báo cáo đến` · `Tự lập báo cáo` · `Báo cáo đi` · `Tra cứu báo cáo`.
Cột: `Tiêu đề` · `Mẫu báo cáo` · `Kỳ` · `Trạng thái` · `Đơn vị lập`.
Bộ lọc: `Từ khóa` · `Trạng thái` (Chưa đọc/Đã đọc/Đã hoàn thành) · `Mẫu báo cáo` (3) · `Đơn vị lập` ·
`Khoảng thời gian` · cờ `Hiển thị báo cáo đã xóa/thu hồi`.
**3 mẫu:** `Tổng hợp thống kê` · `Kết quả trả lời` · `Thủ công`.

**RPT-01.1** [P0 · Positive · Data] Số liệu báo cáo tổng hợp khớp danh sách hồ sơ cùng điều kiện
- TĐK: Tài khoản có quyền 45.
- Bước: 1) Ở tab `Tự lập báo cáo`, chọn `Mẫu báo cáo = Tổng hợp thống kê`, nhập `Kỳ = {kyX}`, `Đơn vị lập = {dvX}` (giữ nguyên mọi filter/Lĩnh vực/Cấp/Nguồn hồ sơ nếu form có) và nhấn `Tạo dự thảo từ dữ liệu hồ sơ` / 2) Ghi lại **toàn bộ** các con số trong phần `Tổng hợp thống kê` của báo cáo / 3) Sang `/admin/Petitions`, áp bộ lọc tương ứng chính xác với form tạo báo cáo (cùng `Kỳ = {kyX}`, cùng `Đơn vị = {dvX}`, và các filter phụ nếu có) / 4) VERIFY: **từng** con số trong báo cáo khớp tuyệt đối với kết quả đếm/tổng hợp từ danh sách hồ sơ theo đúng bộ lọc ở bước 3
- Dữ liệu: `{kyX}` = kỳ gần nhất có dữ liệu; `{dvX}` = 1 đơn vị nhiều hồ sơ (để đủ độ tin cậy khi đối chiếu)
- Kỳ vọng: Báo cáo và danh sách dùng **cùng một** nguồn số liệu. Lệch = lỗi nghiêm trọng vì báo cáo là sản phẩm gửi cấp trên.
- FLAG: `SUSPECTED-GAP` — báo cáo và danh sách nhiều khả năng là 2 truy vấn độc lập.
- Vai trò: quyền 45

**RPT-01.2** [P0 · Positive · Data] Báo cáo chốt số tại thời điểm sinh, không đổi theo dữ liệu sau đó
- TĐK: Đã sinh 1 báo cáo `QA-AUTOTEST` với `Mẫu báo cáo = Tổng hợp thống kê`, `Kỳ = {kyX}`, `Đơn vị lập = {dvX}`.
- Bước: 1) Mở báo cáo cũ (ghi nhớ URL hoặc report title `QA-AUTOTEST …`) và **ghi lại toàn bộ** các con số trong phần `Tổng hợp thống kê` / 2) Tạo thêm 1 hồ sơ `QA-AUTOTEST` sao cho thỏa **đúng cùng bộ lọc** mà report đang dùng (cùng `Kỳ = {kyX}`, cùng `Đơn vị = {dvX}`, và các filter phụ nếu report có) / 3) Mở lại báo cáo cũ / 4) VERIFY: toàn bộ con số của báo cáo cũ **không** đổi / 5) Sinh báo cáo mới với **cùng tham số** (Mẫu báo cáo, Kỳ, Đơn vị, filter phụ giữ nguyên) / 6) VERIFY: báo cáo mới **có** sự thay đổi phản ánh hồ sơ vừa thêm (ví dụ `Tổng`/các số liên quan tăng đúng theo cách đếm của report)
- Dữ liệu: `{kyX}`, `{dvX}` lấy như RPT-01.1; hồ sơ thêm dùng tiền tố `QA-AUTOTEST`
- Kỳ vọng (bất biến): Báo cáo đã sinh là **ảnh chụp**, không phải truy vấn sống. Nếu là truy vấn sống thì báo cáo đã gửi cấp trên sẽ tự đổi số — phải báo cáo rõ hành vi nào đang đúng.
- Dọn: `CLN-01`
- FLAG: Đây là câu hỏi thiết kế, không phải lỗi hiển nhiên — ghi nhận hành vi thật rồi đối chiếu PO.
- Hỏi: `Q-MTTQ-39`
- Vai trò: quyền 45

**RPT-01.3** [P0 · Positive · Functional] Vòng đời: lập → gửi → đến → đọc → hoàn thành
- TĐK: `FIX-13` — tài khoản đơn vị gửi (quyền 45+46) và tài khoản đơn vị nhận (quyền 48).
- Bước: 1) Đơn vị A lập báo cáo `QA-AUTOTEST` (chọn đầy đủ `Kỳ`/`Đơn vị lập`/`Mẫu báo cáo` theo form), VERIFY: report xuất hiện đúng dòng tại tab `Tự lập báo cáo` của A / 2) A bấm `Gửi báo cáo`, chọn đơn vị nhận (1 hoặc multi), click ra ngoài dropdown nếu cần, bấm Gửi rồi **Đồng ý** trên popup confirm, VERIFY: report chuyển sang tab `Báo cáo đi` của A / 3) Đăng nhập đơn vị B, VERIFY: report xuất hiện đúng dòng tại tab `Báo cáo đến` của B, label trạng thái đúng chuỗi `Chưa đọc` / 4) B bấm `Xem` → bấm `Đánh dấu đã đọc`, VERIFY: về danh sách `Báo cáo đến` label chuyển đúng chuỗi `Đã đọc` / 5) B mở lại chi tiết, VERIFY: **không còn** nút `Đánh dấu đã đọc` / 6) B bấm `Hoàn thành` (có thể hoàn thành cả khi chưa đánh dấu đã đọc), VERIFY: label trạng thái chuyển đúng chuỗi `Đã hoàn thành` / 7) Đăng nhập lại đơn vị A, VERIFY: label trạng thái tại tab `Báo cáo đi` hiển thị đúng `Đã hoàn thành`
- Dữ liệu: tiêu đề `QA-AUTOTEST bao cao ky {kyX}`
- Kỳ vọng: Trạng thái đồng bộ hai chiều giữa đơn vị gửi và nhận.
- Dọn: `CLN-01`
- FLAG: Case xương sống của phân hệ báo cáo.
- Vai trò: `FIX-13`

**RPT-01.4** [P1 · Negative · Functional] Thu hồi báo cáo đã gửi
- TĐK: Báo cáo `QA-AUTOTEST` đã gửi từ đơn vị A sang đơn vị B. Tài khoản đơn vị A có quyền 47.
- Bước: 1) (Trường hợp 1 — B CHƯA đọc) A gửi báo cáo `QA-AUTOTEST` sang B → tại B, VERIFY report nằm ở tab `Báo cáo đến` và label là `Chưa đọc` / 2) A thao tác `Thu hồi` trên report đó (mô tả rõ nút “Thu hồi”/hành động tương đương) / 3) VERIFY: report biến mất khỏi tab `Báo cáo đến` của B / 4) Vào tab `Tra cứu báo cáo`, nhập từ khóa đúng tiêu đề report: (a) **không** tick `Hiển thị báo cáo đã xóa/thu hồi` → bấm `Lọc` → VERIFY **không** thấy report; (b) tick `Hiển thị báo cáo đã xóa/thu hồi` → bấm `Lọc` → VERIFY report **hiện** và cột `Trạng thái` phản ánh đã thu hồi/xóa (ghi đúng chuỗi UI) / 5) (Gửi cho bên khác sau khi thu hồi) Sau khi thu hồi xong, A mở lại report từ Tra cứu (cờ bật), chỉnh sửa nếu cần và gửi lại sang **một đơn vị nhận khác** `dvC` (không gửi lại cho B) → VERIFY: report mới hiển thị đúng trên tab `Báo cáo đến` của dvC / 6) (Trường hợp 2 — B ĐÃ đọc) Lặp lại quy trình gửi một report mới: A gửi sang B → B mở chi tiết và VERIFY label chuyển sang `Đã đọc` / 7) Quay lại đơn vị A: VERIFY report đó **không còn nút** `Thu hồi` (không hiển thị hoặc bị disable) / 8) Nếu vẫn thấy hành động Thu hồi, thử thao tác và VERIFY: backend chặn (không chuyển trạng thái thành “đã thu hồi”), đồng thời dấu vết không bị ghi nhận sai
- Dữ liệu: —
- Kỳ vọng (bất biến):
  - Nếu bên nhận **chưa đọc**: Thu hồi làm report biến mất khỏi `Báo cáo đến`; dấu vết chỉ thấy trên tab `Tra cứu báo cáo` khi **đã tick** `Hiển thị báo cáo đã xóa/thu hồi` rồi bấm `Lọc` (tắt cờ thì lọc không ra); đồng thời bên gửi **vẫn có thể** gửi cho bên khác sau khi đã thu hồi và chỉnh sửa.
  - Nếu bên nhận **đã đọc**: bên gửi **không còn nút** `Thu hồi` cho report đó (hoặc bị disable/chặn ở tầng quyền).
- Dọn: `CLN-01`
- FLAG:
- Hỏi: `Q-MTTQ-40`
- Vai trò: quyền 47

**RPT-01.5** [P1 · Negative · Security] Đơn vị không thấy báo cáo của đơn vị khác
- TĐK: `FIX-14`.
- Bước: 1) Đơn vị A lập báo cáo `QA-AUTOTEST` (chưa gửi) / 2) Đăng nhập đơn vị B / 3) VERIFY: báo cáo không xuất hiện ở bất kỳ tab nào khi đã điền đủ điều kiện lọc / 4) Dùng bộ lọc `Đơn vị lập = A` và các filter phù hợp, VERIFY: vẫn không ra / 5) Copy URL chi tiết report của A / 6) Mở thẳng URL đó bằng tài khoản B / 7) VERIFY: bị chặn ở tầng truy cập (HTTP 403/404 hoặc trang “không có quyền”); và **không** hiển thị nội dung report
- Dữ liệu: —
- Kỳ vọng: Báo cáo nháp thuộc riêng đơn vị lập; bộ lọc "Đơn vị lập" không phải lỗ hổng xem chéo.
- FLAG: Dropdown `Đơn vị lập` liệt kê **mọi** đơn vị — cần xác nhận đây chỉ là danh mục, không phải quyền xem.
- Vai trò: `FIX-14`

**RPT-01.6** [P1 · Positive · Data] Ba mẫu báo cáo cho ra cấu trúc/nội dung đúng mô tả
- TĐK: Quyền 45.
- Bước: 1) Sinh lần lượt **3 mẫu** cho cùng `Kỳ = {kyX}` + `Đơn vị lập = {dvX}`: `Tổng hợp thống kê`, `Kết quả trả lời`, `Thủ công` / 2) VERIFY: mỗi mẫu đều có đủ **9 mục đề cương** theo thứ tự (Tổng quan → Phân tích → Kết quả → Tồn đọng → Khó khăn → Nguyên nhân → Kiến nghị → Phụ lục → Tổng kết) và hiển thị đúng tiêu đề mục / 3) VERIFY đúng khác biệt theo mẫu:
   - `Tổng hợp thống kê`: phần thống kê/bảng số liệu có dữ liệu (không hiển thị placeholder “đang xử lý”)
   - `Kết quả trả lời`: phần nội dung trả lời hiển thị nội dung tương ứng hồ sơ đã xử lý
   - `Thủ công`: có nội dung do người dùng nhập (dùng 1 chuỗi test duy nhất để đối chiếu)
  / 4) VERIFY: cùng tham số → cùng mẫu → kết quả lặp lại được (sinh lại lần 2 cho ra đúng cùng nội dung/số liệu)
- Dữ liệu: 3 mẫu; với `Thủ công` có chuỗi test duy nhất để kiểm đối chiếu
- Kỳ vọng: Mẫu quyết định cấu trúc; sinh lại cho kết quả như nhau.
- FLAG:
- Hỏi: `Q-MTTQ-41`
- Vai trò: quyền 45

**RPT-01.7** [P2 · Edge · Data] Kỳ báo cáo không có dữ liệu
- TĐK: Quyền 45.
- Bước: 1) Sang `/admin/Petitions`, áp bộ lọc cho kỳ tương lai `{kyFuture}` và VERIFY `Tổng hồ sơ = 0` / 2) Sinh báo cáo với cùng `Kỳ = {kyFuture}` / 3) VERIFY: báo cáo sinh được với số `0`, **không** lỗi / 4) VERIFY: hiển thị số `0` (không hiển thị “—”/rỗng gây hiểu nhầm)
- Dữ liệu: kỳ tương lai
- Kỳ vọng: 0 phải hiển thị là 0.
- Dọn: `CLN-01`
- FLAG:
- Vai trò: quyền 45

**RPT-01.8** [P1 · Positive · Functional] Tải Word/Excel đúng nội dung và đúng trạng thái báo cáo
- TĐK: Quyền 45; có ít nhất 1 báo cáo `QA-AUTOTEST` đang ở trạng thái UI cho phép tải.
- Bước: 1) Sinh báo cáo `QA-AUTOTEST` (chọn mẫu bất kỳ trong 3 mẫu) và đảm bảo báo cáo có dữ liệu đầy đủ / 2) Mở trang chi tiết báo cáo và bấm `Tải Word (.docx)` / 3) VERIFY: file tải về mở được và không lỗi / 4) VERIFY nội dung file có chứa tiêu đề `QA-AUTOTEST` và ít nhất 1 tiêu đề mục (ví dụ “Tổng quan” hoặc “Tổng kết”) / 5) Bấm `Tải Excel (.xlsx)` / 6) VERIFY: file Excel mở được và chứa bảng dữ liệu phản ánh các con số đúng như trên báo cáo
- Dữ liệu: `QA-AUTOTEST`
- Kỳ vọng: Export đúng nội dung báo cáo đang xem.
- Dọn: `CLN-01`
- FLAG: `MANUAL-ONLY` (nếu cần mở file để verify nội dung)
- Vai trò: quyền 45

**RPT-01.9** [P1 · Positive · Data] Tra cứu báo cáo đúng theo bộ lọc (keyword/status/template/unit/time + đã xóa/thu hồi)
- TĐK: Quyền 45; có tối thiểu 3 báo cáo `QA-AUTOTEST` khác nhau theo: template, đơn vị và trạng thái/đã thu hồi.
- Bước: 1) Tạo:
  a) `QA-AUTOTEST-A` với `Mẫu báo cáo = Tổng hợp thống kê` thuộc `Đơn vị lập = dvA` và trạng thái tương ứng `Chưa đọc/Đã đọc` (theo UI) / 
  b) `QA-AUTOTEST-B` với `Mẫu báo cáo = Kết quả trả lời` thuộc `Đơn vị lập = dvA` / 
  c) `QA-AUTOTEST-C` thuộc `Đơn vị lập = dvB` và tạo thêm 1 báo cáo đã `thu hồi/xóa mềm` để test cờ `Hiển thị báo cáo đã xóa/thu hồi`
  2) Mở tab `Tra cứu báo cáo` / 3) VERIFY lần lượt từng filter độc lập và kết hợp:
     - `Từ khóa = QA-AUTOTEST-A` chỉ ra report A
     - `Trạng thái` chỉ ra đúng report theo chuỗi dropdown
     - `Mẫu báo cáo` chỉ ra đúng template
     - `Đơn vị lập` chỉ ra đúng dvA/dvB
     - `Khoảng thời gian/Kỳ` chỉ ra đúng kỳ `{kyX}`
     - bật/tắt `Hiển thị báo cáo đã xóa/thu hồi` → report đã thu hồi chỉ xuất hiện khi cờ bật
  4) Mở thử 1 report trúng filter và VERIFY nội dung có chứa title `QA-AUTOTEST-...`
- Dữ liệu: `QA-AUTOTEST-A/B/C`, `{kyX}`, `dvA`, `dvB`
- Kỳ vọng: Tra cứu lọc đúng và không rò nội dung ngoài filter.
- Dọn: `CLN-01`
- FLAG: `TOOL-DEVTOOLS` (nếu cần devtools để xác nhận ẩn/hiện theo rule)
- Vai trò: quyền 45

**RPT-01.10** [P2 · Edge · Security] Nút “Copy Prompt AI” chỉ copy ra clipboard, không gọi AI
- TĐK: Có báo cáo `QA-AUTOTEST` đã sinh.
- Bước: 1) Mở trang chi tiết báo cáo `QA-AUTOTEST` / 2) Mở DevTools → tab `Network` và bật record (lọc theo “openai/anthropic/claude/chatgpt” nếu có) / 3) Bấm `🤖 Copy Prompt AI` / 4) Dán clipboard vào Notepad/ghi chú và VERIFY: clipboard có chứa tiêu đề báo cáo + phần nội dung báo cáo + phần prompt AI hướng dẫn copy / 5) VERIFY: không có request network tới endpoint AI bên ngoài (network không tăng bất thường)
- Dữ liệu: `QA-AUTOTEST`
- Kỳ vọng: Copy đúng nội dung; không có gọi AI trực tiếp.
- Dọn: `CLN-01`
- FLAG: `TOOL-DEVTOOLS` + `MANUAL-ONLY`
- Vai trò: quyền 45

**RPT-01.11** [P1 · Positive · Functional] Gửi báo cáo tới **nhiều** đơn vị nhận
- TĐK: Quyền 45+46; có ≥2 đơn vị nhận hợp lệ (vd HĐND tỉnh + UBND tỉnh).
- Bước: 1) A lập báo cáo `QA-AUTOTEST` → Chi tiết → `Gửi báo cáo` / 2) Mở Đơn vị nhận, **tick ≥2 đơn vị**, click ra ngoài dropdown, điền ghi chú nếu có → `Gửi báo cáo` → **Đồng ý** / 3) VERIFY popup/confirm phản ánh số đơn vị đã chọn (≥2) / 4) VERIFY tab `Báo cáo đi` của A có report / 5) Đăng nhập lần lượt từng đơn vị nhận → VERIFY report xuất hiện trên `Báo cáo đến` của **mỗi** bên với `Chưa đọc` / 6) Bấm `Xem danh sách đơn vị đã gửi` (nếu có trên Chi tiết/đi) → VERIFY danh sách khớp các đơn vị đã tick
- Dữ liệu: tiêu đề `QA-AUTOTEST multi {stamp}`
- Kỳ vọng: Multi-select gửi đúng đủ bên nhận; danh sách đơn vị đã gửi khớp.
- Dọn: `CLN-01`
- FLAG: Bài học UI 2026-08-12 — form cho chọn nhiều đơn vị, không chỉ HĐND.
- Vai trò: `FIX-13`

**RPT-01.12** [P1 · Positive · Functional] Chi tiết báo cáo: Xem phụ lục chi tiết + Xem danh sách đơn vị đã gửi
- TĐK: Có báo cáo `QA-AUTOTEST` đã gửi (≥1 đơn vị nhận).
- Bước: 1) Mở Chi tiết báo cáo / 2) Bấm `Xem phụ lục chi tiết` → VERIFY mở được phụ lục/nội dung phụ (không lỗi trống vô lý) · chụp ảnh / 3) Đóng phụ lục nếu là modal / 4) Bấm `Xem danh sách đơn vị đã gửi` (hoặc tương đương trên Báo cáo đi) → VERIFY liệt kê đúng đơn vị đã gửi kèm trạng thái đọc nếu UI có / 5) Thử các nút phụ nhìn thấy trên thanh hành động (vd `Gửi thêm đơn vị`) — ghi nhận hành vi, không phá dữ liệu ngoài scope
- Dữ liệu: `QA-AUTOTEST`
- Kỳ vọng: Các nút phụ trên Chi tiết hoạt động; không 500/trang trắng.
- Dọn: `CLN-01`
- FLAG: Bài học UI 2026-08-12 — Chi tiết có `Xem phụ lục chi tiết`, `Xem danh sách đơn vị đã gửi`.
- Vai trò: quyền 45+46

**RPT-01.13** [P2 · Edge · Functional] Sau thu hồi/xóa: Tra cứu phải tick cờ mới thấy
- TĐK: Đã thu hồi hoặc xóa mềm 1 báo cáo `QA-AUTOTEST`.
- Bước: 1) Tab `Tra cứu báo cáo`, từ khóa = tiêu đề, **không** tick `Hiển thị báo cáo đã xóa/thu hồi` → `Lọc` → VERIFY **không** thấy (hoặc không còn ở danh sách thường) / 2) Tick cờ → `Lọc` → VERIFY thấy và cột `Trạng thái` = chuỗi UI đã thu hồi/đã xóa / 3) Ghi đúng chuỗi trạng thái quan sát được
- Kỳ vọng: Cờ điều khiển hiển thị bản ghi đã xóa/thu hồi; tắt cờ không lộ bản đã thu hồi như bản thường.
- Dọn: `CLN-01`
- FLAG: Khớp xác nhận PO/QA 2026-08-12. Nếu tắt cờ vẫn thấy «Đã thu hồi» → FAIL sản phẩm.
- Vai trò: quyền 45

---
