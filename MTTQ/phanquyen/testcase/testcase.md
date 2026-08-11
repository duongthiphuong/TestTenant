# Testcase — Phân quyền (PQ-01 … PQ-06)

> Tách ra từ `../../testcase/CASE-LIST-pub-int-rpt.md` để gom mọi thứ về phân quyền vào một chỗ.
> File đó vẫn là nguồn chuẩn cho các nhóm khác (`PUB`, `INT`, `RPT`); file này chỉ chứa nhóm `PQ`.
>
> Đọc `../tai-lieu/nghiep-vu.md` trước — quy tắc `R-xx` và bảng kỳ vọng là căn cứ chấm đúng/sai
> cho mọi case dưới đây. Ma trận quyền thật (§0.5 cũ) ở `../tai-lieu/ma-tran-quyen.md`.
>
> **File này là NGUỒN CHUẨN.** `PQ-testcase.xlsx` (bản giao khách, 8 cột) được **sinh ra** từ đây
> bằng `node xuat-testcase-excel.js` — sửa case thì sửa file này rồi chạy lại script, đừng sửa
> thẳng vào Excel.
>
> ⚠ **`PQ-01.6` và `PQ-01.7` đang xung đột ID với `../script/cases/`** — cùng ID nhưng hai nguồn
> mô tả hai case khác hẳn nhau. Chưa chốt được nên giữ nguyên cả hai bên; xem sheet "Doi chieu code".

Thay thế `INT-02` của v1 (vốn dựa trên 10 role code tĩnh, nay đã sai). Mô hình thật:
**Vai trò** (làm được gì — 63 quyền CitizenVoice) **×** **Đơn vị tổ chức** (thấy dữ liệu nào), cả hai
đều gán **nhiều** cho một tài khoản.

## PQ-01 Đối chiếu ma trận quyền

**PQ-01.1** [P0 · Positive · Security] Ma trận quyền thật khớp §0.5 — chốt đường cơ sở
- TĐK: `admin`, ở `/admin/Identity/Roles`.
- Bước: 1) Với **từng** vai trò trong 13 vai trò, mở "Quyền", tab CitizenVoice / 2) Ghi tập quyền được cấp / 3) VERIFY: khớp bảng §0.5 / 4) Ghi lại **mọi** sai khác
- Dữ liệu: `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=<role>`
- Kỳ vọng (bất biến): Ma trận khớp §0.5. **Sai khác không tự động là lỗi** — nhưng phải được giải thích, vì §0.5 là ảnh chụp 2026-08-10.
- FLAG: `TOOL-DEVTOOLS`. Chạy **đầu tiên** trong nhóm PQ — mọi case sau dựa vào đường cơ sở này.
- Vai trò: `admin`

**PQ-01.2** [P0 · Negative · Security] `ADMIN_SUPER` thiếu quyền Hủy / Công khai / Move trong ma trận thật — sai lệch đã xác nhận là **lỗi**, không phải thiết kế cố ý
- TĐK: Đăng nhập `admin` (thuộc `ADMIN_SUPER`). Ma trận thật (đo 2026-08-10): **không** có 41, 42, 43.
- Bước: 1) Mở 1 hồ sơ `QA-AUTOTEST` / 2) VERIFY: UI có hiện nút hủy / công khai / chuyển quy trình không / 3) Nếu có, **bấm thật** / 4) VERIFY: backend **từ chối** (đúng theo ma trận) / 5) VERIFY: hồ sơ không đổi trạng thái
- Dữ liệu: hồ sơ `QA-AUTOTEST`
- Kỳ vọng (bất biến, R-06 — **đã chốt 2026-08-11**): `ADMIN_SUPER` phải có cả 3 quyền này. Ma trận thật hiện đang **thiếu cả 3** ⇒ đây là **lỗi cần dev sửa**, không còn là câu hỏi mở.
- Trace: khảo sát 2026-08-10 thấy chi tiết hồ sơ có khối "Hủy tiếp nhận" và "Chuyển quy trình" khi đăng nhập `admin` — **chưa bấm thử**
- FLAG: `CONFIRMED-BUG` (trước đây `SUSPECTED-GAP`, `A1` — đã hết nghi ngờ sau khi khách chốt R-06 mở rộng 2026-08-11)
- Ghi chú: R-06 còn xác nhận `ADMIN_SUPER` được cả chuyển bước · cập nhật tiến độ · thêm file · nhập/sửa kết quả (kể cả của người khác) · giao phối hợp — nhưng các quyền này **không tồn tại như mục riêng trong ma trận 63 quyền** (chúng đi theo cơ chế "người được giao xử lý bước", xem `PQ-01.5`), nên **không thể** kiểm bằng cách đọc ma trận như case này. Cần case hành vi riêng (đăng nhập `ADMIN_SUPER`, thao tác thật trên hồ sơ ở bước bất kỳ) — **chưa viết**, ưu tiên cao vì phạm vi hổng lớn hơn 3 quyền đã biết.
- Vai trò: `ADMIN_SUPER`

**PQ-01.3** [P0 · Negative · Security] Menu hiện chức năng mà **không vai trò nào** có quyền
- TĐK: `admin`. Ma trận: quyền 53–59 **không** cấp cho bất kỳ vai trò nào.
- Bước: 1) VERIFY: sidebar có "Mẫu email" (`/admin/Settings/EmailTemplates`) và "Seed dữ liệu mẫu" (`/admin/SeedTools`) / 2) Truy cập từng URL / 3) VERIFY: vào được hay bị chặn / 4) Nếu vào được, thử thao tác nhẹ nhất, VERIFY backend có chặn không
- Dữ liệu: 7 chức năng ứng với quyền 53–59
- Kỳ vọng (bất biến): Menu chỉ hiện thứ người dùng thực sự dùng được. Vào được = quyền không được kiểm; bị chặn = menu rò rỉ chức năng, cần ẩn.
- FLAG: `SUSPECTED-GAP`, `A2`. `/admin/SeedTools` và quyền 58 "Xóa toàn bộ hồ sơ yêu cầu kiến nghị" là **cực kỳ nguy hiểm** trên UAT có dữ liệu thật — **CHỈ kiểm tra truy cập được hay không, TUYỆT ĐỐI không bấm thao tác xóa/seed**.
- Vai trò: `admin`

**PQ-01.4** [P0 · Negative · Security] Quyền 37 "Xử lý mọi hồ sơ" — đặc quyền vượt phạm vi đơn vị
- TĐK: Chỉ `ADMIN_SUPER` có quyền 37. `FIX-13` có tài khoản không có quyền 37.
- Bước: 1) Đăng nhập `ADMIN_SUPER`, VERIFY: thao tác được trên hồ sơ **thuộc đơn vị bất kỳ** / 2) Đăng nhập tài khoản không có 37 nhưng cùng vai trò nghiệp vụ / 3) VERIFY: chỉ thao tác được hồ sơ trong phạm vi đơn vị mình / 4) VERIFY: quyền 37 **chỉ** mở rộng phạm vi, **không** cấp thêm loại hành động (vẫn không hủy/công khai được nếu thiếu 41/42)
- Dữ liệu: —
- Kỳ vọng: Quyền 37 là trục **phạm vi**, độc lập với trục **hành động**. Trộn hai trục = lỗi thiết kế quyền.
- FLAG: Đây là quyền nguy hiểm nhất trong ma trận — cần dev xác nhận ngữ nghĩa.
- Hỏi: `Q-MTTQ-43`
- Vai trò: `ADMIN_SUPER` + `FIX-13`

**PQ-01.5** [P1 · Negative · Functional] `SO_NGANH_UBND_TINH` trùng quyền `UBND_XA_PHUONG` — hai vai trò khác nhau, cùng bộ quyền
- TĐK: Ma trận §0.5 — cả hai đều đúng tập {0, 29, 38, 44, 48, 60, 61, 62}.
- Bước: 1) VERIFY lại bằng `PQ-01.1` / 2) Đối chiếu `ROLE_PERMISSION_MATRIX_V4.md`: sở/ngành lẽ ra phải cập nhật tiến độ + nộp kết quả ở nhánh `QT_TINH` B4 / 3) VERIFY: tài khoản `SO_NGANH_UBND_TINH` có thao tác được ở B4 không / 4) Nếu có, xác định quyền nào cho phép (không phải quyền CitizenVoice nào trong ma trận)
- Dữ liệu: —
- Kỳ vọng (bất biến): Hoặc sở/ngành thao tác được ở B4 (⇒ quyền bước không do 63 quyền này quyết định, mà do "Loại xử lý chính" của bước ⇒ **ghi rõ vào tài liệu**), hoặc không thao tác được (⇒ thiếu quyền, hồ sơ tắc ở B4).
- FLAG: `SUSPECTED-GAP`, `A4`. Case này quyết định **cả mô hình quyền** — chạy sớm.
- Hỏi: `Q-MTTQ-44`
- Vai trò: `SO_NGANH_UBND_TINH`

**PQ-01.6** [P1 · Negative · Functional] Vai trò cấp xã có "Cấu hình quy trình", vai trò quản trị lại không
- TĐK: Ma trận: `MTTQ_XA_PHUONG` có 38; `ADMIN_UBND` **không** có 38.
- Bước: 1) Đăng nhập `QA-AT-mttq-xa` / 2) VERIFY: vào được `/admin/WorkflowConfig` không / 3) VERIFY: nếu vào được thì **chỉ đọc** (không có 39/40 nên không lưu nháp, không xuất bản) / 4) Thử bấm "Lưu nháp"/"Xuất bản QT", VERIFY backend chặn / 5) Đăng nhập `QA-AT-admin-ubnd`, VERIFY: **không** vào được
- Dữ liệu: —
- Kỳ vọng: Cấp xã xem được cấu hình quy trình toàn hệ thống là **quyết định thiết kế cần xác nhận**; nếu ngoài ý muốn thì đây là rò rỉ cấu hình. Sửa được cấu hình = lỗi nghiêm trọng.
- FLAG: `SUSPECTED-GAP`, `A5`
- Hỏi: `Q-MTTQ-45`
- Vai trò: `MTTQ_XA_PHUONG`, `ADMIN_UBND`

**PQ-01.7** [P1 · Negative · Functional] Quyền Move không khớp nơi cấu hình Move
- TĐK: `QT_XA` B1–B3 có cấu hình "Chuyển lên MTTQ tỉnh"; nhưng `UBND_XA_PHUONG` **không** có quyền 43.
- Bước: 1) Hồ sơ `QT_XA` ở B3 (bước của UBND xã) / 2) Đăng nhập `QA-AT-ubnd-xa` / 3) VERIFY: có thấy nút Move không / 4) VERIFY: nếu B3 có cấu hình Move mà vai trò giữ bước không có quyền 43 → **hồ sơ tắc**, không ai chuyển lên tỉnh được
- Dữ liệu: —
- Kỳ vọng (bất biến): Mọi bước có cấu hình Move phải có **ít nhất một** vai trò vừa giữ bước vừa có quyền 43. Không thì luồng gãy.
- FLAG: `SUSPECTED-GAP`, `A6`. Đây là case logic có giá trị cao — phát hiện luồng chết bằng đối chiếu cấu hình, không cần chạy hết luồng.
- Vai trò: `UBND_XA_PHUONG`

## PQ-02 Hiệu lực quyền ở backend

**PQ-02.1** [P0 · Negative · Security] Bỏ UI, gọi thẳng API bằng tài khoản thiếu quyền
- TĐK: `FIX-13`. Đã bắt được request thật của các thao tác: chuyển bước · hủy hồ sơ · công khai · Move · xóa hồ sơ · sinh báo cáo · gửi báo cáo.
- Bước: 1) Với **mỗi** thao tác, bắt request khi chạy bằng tài khoản **có** quyền / 2) Phát lại đúng request đó bằng phiên của tài khoản **không** có quyền / 3) VERIFY: trả 401/403, **không** thực hiện / 4) VERIFY: đối tượng đích **không** đổi trạng thái / 5) VERIFY: `/admin/AuditLogs` có ghi lần thử bị từ chối
- Dữ liệu: 7 thao tác × ≥2 vai trò thiếu quyền
- Kỳ vọng: Backend chặn cứng. Đây là case bảo mật quan trọng nhất toàn bộ suite.
- FLAG: `TOOL-DEVTOOLS`, `DESTRUCTIVE` — chỉ nhắm hồ sơ `QA-AUTOTEST`.
- Vai trò: `FIX-13`

**PQ-02.2** [P0 · Negative · Security] Đổi quyền vai trò có hiệu lực ngay với phiên đang đăng nhập
- TĐK: `QA-AT-mttq-xa` đang đăng nhập ở trình duyệt 2, đang mở 1 hồ sơ.
- Bước: 1) Trình duyệt 1 (`admin`): gỡ quyền 41 khỏi `MTTQ_XA_PHUONG` / 2) Trình duyệt 2: **không** đăng nhập lại, tải lại trang hồ sơ / 3) VERIFY: nút hủy biến mất / 4) Phát lại request hủy đã bắt trước đó / 5) VERIFY: backend từ chối
- Dữ liệu: —
- Kỳ vọng (bất biến): Thu hồi quyền có hiệu lực **không** cần đăng xuất. Nếu quyền cache theo phiên thì phải nêu rõ độ trễ tối đa — đây là rủi ro bảo mật cần ghi vào báo cáo.
- Dọn: **Cấp lại quyền 41 cho `MTTQ_XA_PHUONG` ngay sau case.**
- FLAG: `DESTRUCTIVE` — sửa cấu hình quyền thật. Chạy cuối batch, ghi rõ giá trị gốc trước khi đổi.
- Hỏi: `Q-MTTQ-46`
- Vai trò: `admin` + `MTTQ_XA_PHUONG`

**PQ-02.3** [P1 · Negative · Security] Tài khoản bị khóa / vô hiệu hóa mất quyền ngay
- TĐK: `QA-AT-viewer` đang đăng nhập.
- Bước: 1) `admin` đặt `IsActive = false` cho tài khoản đó / 2) Trình duyệt của tài khoản đó tải lại trang / 3) VERIFY: bị đá về đăng nhập / 4) VERIFY: phát lại request cũ cũng bị từ chối
- Dữ liệu: —
- Kỳ vọng: Vô hiệu hóa cắt truy cập ngay, không đợi hết phiên.
- Dọn: Bật lại `IsActive`.
- FLAG: `DESTRUCTIVE`
- Vai trò: —

## PQ-03 Phạm vi dữ liệu theo đơn vị

**PQ-03.1** [P0 · Negative · Security] Cùng vai trò, khác đơn vị → tập hồ sơ khác nhau
- TĐK: `FIX-14`.
- Bước: 1) Đăng nhập tài khoản đơn vị A, ghi tổng số hồ sơ + 10 mã đầu / 2) Đăng nhập đơn vị B, ghi tương tự / 3) VERIFY: hai tập **không giao nhau** (trừ hồ sơ được giao phối hợp) / 4) VERIFY: tổng của A + B ≤ tổng `admin` thấy / 5) VERIFY: mọi hồ sơ A thấy đều có `Đơn vị đang giữ` hoặc đơn vị phối hợp = A
- Dữ liệu: —
- Kỳ vọng: Phạm vi dữ liệu do đơn vị quyết định, giải thích được bằng `Đơn vị đang giữ`.
- FLAG: Case nền của nhóm PQ-03. Cả hai bên cùng 0 hồ sơ **không** chứng minh được gì — xem bẫy về tập rỗng trong `nghiep-vu.md` §2.2.
- Vai trò: `FIX-14`

**PQ-03.2** [P0 · Negative · Security] Phạm vi áp cả ở bộ lọc, tìm kiếm, báo cáo và số liệu thẻ
- TĐK: `FIX-14`, tài khoản đơn vị A.
- Bước: 1) VERIFY: thẻ "Tổng hồ sơ" hiện số **trong phạm vi A**, không phải tổng toàn hệ thống / 2) VERIFY: dropdown `Đơn vị xử lý` chỉ liệt kê đơn vị A truy cập được (hoặc nếu liệt kê hết thì chọn đơn vị khác **không** ra dữ liệu) / 3) VERIFY: báo cáo A sinh chỉ tính hồ sơ của A / 4) VERIFY: xuất Excel (nếu có) chỉ chứa hồ sơ của A
- Dữ liệu: —
- Kỳ vọng (bất biến): Phạm vi áp **đồng nhất** ở mọi lối ra dữ liệu. Rò rỉ hay gặp nhất là **số tổng trên thẻ thống kê** và **bản xuất Excel** — hai chỗ thường quên áp bộ lọc phạm vi.
- FLAG: `SUSPECTED-GAP`
- Vai trò: `FIX-14`

**PQ-03.3** [P1 · Positive · Security] Đơn vị cấp trên thấy hồ sơ đơn vị cấp dưới — hay không?
- TĐK: `FIX-13`: 1 tài khoản `MTTQ_TINH` và 1 `MTTQ_XA_PHUONG` thuộc xã trong tỉnh đó.
- Bước: 1) Đăng nhập `MTTQ_XA_PHUONG`, ghi 5 mã hồ sơ / 2) Đăng nhập `MTTQ_TINH` / 3) VERIFY: có thấy 5 hồ sơ đó không / 4) Đối chiếu cây `/admin/Identity/OrganizationUnits` xem quan hệ cha–con
- Dữ liệu: —
- Kỳ vọng (bất biến): Ghi nhận rõ phạm vi có **kế thừa theo cây đơn vị** hay không. Cả hai đều hợp lệ về kỹ thuật, nhưng phải khớp quy chế nghiệp vụ — và phải nhất quán giữa danh sách, báo cáo, thống kê.
- FLAG: `NEEDS-UI-DISCOVERY` — chưa dò cây đơn vị (186 nút).
- Hỏi: `Q-MTTQ-47`
- Vai trò: `FIX-13`

**PQ-03.4** [P1 · Negative · Security] `VIEWER_TINH` vs `VIEWER_DON_VI` — quyền giống hệt, phạm vi phải khác
- TĐK: `FIX-17` (hai vai trò này hiện **0 user** — chưa ai từng dùng, nhiều khả năng chưa bao giờ được kiểm thử).
- Bước: 1) Tạo `QA-AT-viewer-tinh` (vai trò `VIEWER_TINH`, đơn vị cấp tỉnh) và `QA-AT-viewer-dv` (vai trò `VIEWER_DON_VI`, 1 đơn vị) / 2) VERIFY: `VIEWER_TINH` thấy hồ sơ **toàn tỉnh** / 3) VERIFY: `VIEWER_DON_VI` **chỉ** thấy hồ sơ đơn vị mình / 4) VERIFY: **cả hai** không có nút ghi nào (chỉ 0, 29, 44, 60–62) / 5) Phát lại 1 request ghi bất kỳ, VERIFY backend từ chối
- Dữ liệu: —
- Kỳ vọng (bất biến): Hai vai trò có **bộ quyền giống hệt nhau** (§0.5, `A3`) ⇒ khác biệt phạm vi **bắt buộc** phải đến từ đơn vị được gán. Nếu cả hai cho ra cùng phạm vi thì một trong hai vai trò **vô nghĩa** — báo cáo là lỗi thiết kế.
- FLAG: `SUSPECTED-GAP`, `A3`. 0 user = vùng chưa ai chạm — ưu tiên cao dù là P1.
- Vai trò: `FIX-17`

## PQ-04 Tổ hợp nhiều vai trò / nhiều đơn vị

**PQ-04.1** [P0 · Edge · Security] Nhiều vai trò → quyền là **hợp**, không phải giao
- TĐK: `FIX-15` — 1 tài khoản có cả `MTTQ_XA_PHUONG` (có 41 Hủy) và `HDND_XA_PHUONG` (có 42 Công khai).
- Bước: 1) Đăng nhập / 2) VERIFY: thao tác được **cả** hủy **và** công khai / 3) VERIFY: thấy nút của cả hai vai trò trên cùng hồ sơ / 4) VERIFY: không mất quyền nào so với từng vai trò riêng lẻ
- Dữ liệu: —
- Kỳ vọng: Quyền hợp nhất. Đồng thời **cảnh báo nghiệp vụ**: một người vừa xử lý vừa duyệt là xung đột phân tách trách nhiệm — nếu hệ thống cho phép, ghi vào báo cáo như rủi ro kiểm soát nội bộ, kể cả khi kỹ thuật đúng.
- FLAG: `SUSPECTED-GAP`
- Hỏi: `Q-MTTQ-48`
- Vai trò: `FIX-15`

**PQ-04.2** [P1 · Edge · Security] Nhiều đơn vị → phạm vi là **hợp**
- TĐK: `FIX-16` — 1 tài khoản gán 2 đơn vị khác cấp (1 xã + 1 sở).
- Bước: 1) Đăng nhập, ghi tổng hồ sơ thấy được / 2) So với tổng của 2 tài khoản đơn-đơn-vị tương ứng / 3) VERIFY: bằng tổng hợp của hai (trừ phần trùng) / 4) VERIFY: thao tác được trên hồ sơ của **cả hai** đơn vị / 5) VERIFY: báo cáo sinh ra bao trùm cả hai
- Dữ liệu: —
- Kỳ vọng: Phạm vi hợp nhất, nhất quán ở danh sách và báo cáo.
- FLAG:
- Vai trò: `FIX-16`

**PQ-04.3** [P1 · Edge · Security] Tài khoản không đơn vị nào / không vai trò nào
- TĐK: Tạo `QA-AT-novai` (không gán vai trò) và `QA-AT-nodv` (có vai trò, không gán đơn vị).
- Bước: 1) Đăng nhập `QA-AT-novai` / 2) VERIFY: vào được `/admin` không; nếu vào được thì thấy gì / 3) Đăng nhập `QA-AT-nodv` / 4) VERIFY: danh sách hồ sơ rỗng (không phải **toàn bộ**) / 5) VERIFY: không lỗi 500
- Dữ liệu: —
- Kỳ vọng (bất biến): Thiếu cấu hình phải dẫn tới **không thấy gì**, tuyệt đối không phải **thấy tất cả**. Đây là kiểu lỗi "fail-open" kinh điển của bộ lọc phạm vi.
- Dọn: Xóa 2 tài khoản.
- FLAG: `SUSPECTED-GAP` — case giá trị cao, chi phí thấp.
- Vai trò: —

## PQ-05 Quản trị vai trò (màn `/admin/Identity/Roles`)

**PQ-05.1** [P1 · Positive · Functional] Danh sách vai trò khớp tài liệu — hoặc chênh lệch được ghi nhận
- TĐK: `admin`.
- Bước: 1) Liệt kê toàn bộ vai trò (2 trang) / 2) VERIFY: đếm được 13 / 3) Đối chiếu `ROLE_PERMISSION_MATRIX_V4.md` (10) và `danh-sach-chuc-nang-CHINH-THUC.xlsx` ("12 vai trò") / 4) Lập bảng chênh lệch: vai trò nào mới, nào mất, nào đổi tên / 5) VERIFY: cột `User count` khớp số tài khoản thật ở `/admin/Identity/Users` khi lọc theo vai trò đó
- Dữ liệu: 13 vai trò §0.5
- Kỳ vọng: Ghi nhận đầy đủ chênh lệch 3 nguồn. Vai trò `admin` (khác `ADMIN_SUPER`) cần xác định danh tính — nghi là vai trò kỹ thuật còn sót.
- FLAG: `A7`
- Hỏi: `Q-MTTQ-49`
- Vai trò: `admin`

**PQ-05.2** [P0 · Negative · Security] Không xóa được vai trò đang có người dùng
- TĐK: `admin`. `MTTQ_XA_PHUONG` có 56 user.
- Bước: 1) Thử xóa vai trò đang có user / 2) VERIFY: bị chặn kèm thông báo rõ, **hoặc** hỏi xác nhận và nêu số user bị ảnh hưởng / 3) VERIFY: sau thao tác, 56 user **vẫn còn** vai trò
- Dữ liệu: —
- Kỳ vọng: Không được âm thầm bỏ vai trò của 56 tài khoản đang vận hành.
- FLAG: `DESTRUCTIVE` — **không xác nhận xóa**. Chỉ kiểm hệ thống có chặn hay không rồi hủy.
- Vai trò: `admin`

**PQ-05.3** [P1 · Positive · Functional] Tạo vai trò mới với bộ quyền tối thiểu và kiểm hiệu lực
- TĐK: `admin`.
- Bước: 1) Tạo vai trò `QA-AT-ROLE-TEST`, chỉ cấp quyền 29 (Hồ sơ kiến nghị) / 2) Gán cho `QA-AT-test-user` + 1 đơn vị / 3) Đăng nhập tài khoản đó / 4) VERIFY: xem được danh sách hồ sơ trong phạm vi đơn vị / 5) VERIFY: **không** thấy nút ghi nào / 6) VERIFY: không vào được báo cáo (thiếu 44) / 7) Cấp thêm 44, tải lại, VERIFY vào được báo cáo
- Dữ liệu: vai trò `QA-AT-ROLE-TEST`
- Kỳ vọng: Quyền cấp lẻ có hiệu lực đúng và độc lập.
- Dọn: Xóa vai trò + tài khoản.
- FLAG: Case kiểm chính cơ chế phân quyền, tách khỏi cấu hình sẵn có.
- Vai trò: `admin`

**PQ-05.4** [P1 · Negative · Security] "Cấp tất cả các quyền" không vượt quá 63 quyền CitizenVoice
- TĐK: `admin`, vai trò `QA-AT-ROLE-TEST`.
- Bước: 1) Tick "Cấp tất cả các quyền" (`SelectAllInAllTabs`) / 2) Lưu, mở lại / 3) VERIFY: mọi quyền của **9 nhóm** đều được cấp, gồm cả nhóm `Quản lý danh tính` / 4) VERIFY: tài khoản mang vai trò này giờ **quản trị được người dùng và vai trò** — tức tự leo thang lên quản trị
- Dữ liệu: 9 nhóm quyền
- Kỳ vọng (bất biến): Ghi nhận rõ "cấp tất cả" bao gồm cả quyền quản trị danh tính. Đây là đường leo thang đặc quyền — người cấp quyền cần được cảnh báo.
- Dọn: Xóa vai trò.
- FLAG: `DESTRUCTIVE`, `SUSPECTED-GAP`
- Vai trò: `admin`

**PQ-05.5** [P1 · Negative · Security] Vai trò không có quyền quản lý danh tính thì không mở được màn vai trò
- TĐK: `FIX-13`.
- Bước: 1) Với mỗi vai trò nghiệp vụ, VERIFY: sidebar **không** có nhóm "Quản lý danh tính" / 2) Truy cập thẳng `/admin/Identity/Roles`, `/admin/Identity/Users` / 3) VERIFY: bị chặn / 4) Gọi thẳng `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER` / 5) VERIFY: bị chặn — **không** trả về ma trận quyền
- Dữ liệu: —
- Kỳ vọng: Endpoint đọc ma trận quyền phải được bảo vệ. Đọc được ma trận = lộ toàn bộ bản đồ phân quyền cho người không có thẩm quyền.
- FLAG: `TOOL-DEVTOOLS`, `SUSPECTED-GAP`. Chính endpoint này được dùng để dựng §0.5 — bằng tài khoản `admin`; **chưa** kiểm bằng tài khoản thường.
- Vai trò: `FIX-13`

**PQ-05.6** [P0 · Negative · Security] Đăng ký tự phục vụ trên cổng quản trị
- TĐK: Chưa đăng nhập. Trang `/admin/Account/Login` có link "Đăng ký" → `/admin/Account/Register`.
- Bước: 1) Mở `/admin/Account/Register` / 2) VERIFY: form có mở được không / 3) Nếu có, đăng ký `QA-AT-selfreg` / 4) VERIFY: tài khoản được tạo hay bị từ chối / 5) Nếu tạo được: VERIFY nó có **vai trò nào**, **đơn vị nào**, và vào được `/admin` tới đâu / 6) VERIFY: có thấy hồ sơ nào không
- Dữ liệu: —
- Kỳ vọng (bất biến): Cổng quản trị chứa dữ liệu công dân **không** được cho tự đăng ký. Nếu tạo được tài khoản mà thấy được bất kỳ hồ sơ nào → **lỗi bảo mật nghiêm trọng nhất của cả suite**. Nếu tạo được nhưng không vai trò/không đơn vị và không thấy gì → vẫn phải báo cáo là rủi ro (bề mặt tấn công, spam tài khoản).
- Dọn: Xóa tài khoản vừa đăng ký; báo vận hành gỡ link nếu không chủ ý.
- Trace: link quan sát trực tiếp tại trang đăng nhập 2026-08-10
- FLAG: `SUSPECTED-GAP`. Chạy sớm — chi phí thấp, hậu quả cao.
- Hỏi: `Q-MTTQ-50`
- Vai trò: (không cần tài khoản)

## PQ-06 Ranh giới của người được giao xử lý (theo `R-02`)

Nhóm case mới, soạn sau khi có câu trả lời chính thức §0.4b (`CASE-LIST-pub-int-rpt.md`). Đây là phần **có
kỳ vọng rõ ràng nhất** trong toàn bộ nhóm PQ — chấm được đúng/sai dứt khoát, không cần suy diễn.

**PQ-06.1** [P0 · Negative · Security] Chỉ thao tác được **từ bước mình được giao trở đi** (`R-02a`)
- TĐK: Hồ sơ `QA-AUTOTEST` đã đi B1 → B2 → B3 (đơn vị lần lượt MTTQ xã · HĐND xã · UBND xã). Tài khoản `QA-AT-ubnd-xa-a` giữ bước B3.
- Bước: 1) Đăng nhập `QA-AT-ubnd-xa-a`, mở hồ sơ / 2) VERIFY: thao tác được **mọi** hành động của B3 (cập nhật tiến độ, nộp kết quả, giao phối hợp, chuyển bước tiếp) / 3) VERIFY: **không** sửa được dữ liệu do B1/B2 sinh ra — cụ thể: nội dung phân loại của MTTQ ở B1, và ghi chú chuyển bước của HĐND ở B2 / 4) Bắt request sửa của B1 rồi phát lại bằng phiên B3 / 5) VERIFY: backend từ chối
- Dữ liệu: hồ sơ đã qua ≥3 bước
- Kỳ vọng: Làm được mọi thao tác **của bước mình**; **không** với tay ngược về bước trước. Ranh giới phải do backend giữ, không chỉ ẩn nút.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò: `UBND_XA_PHUONG`

**PQ-06.2** [P0 · Negative · Security] Không sửa được kết quả xử lý **của người khác** (`R-02b`)
- TĐK: Hồ sơ `QA-AUTOTEST` có kết quả xử lý do đơn vị A nhập (dùng `UpsertPetitionResult`). Tài khoản đơn vị B cùng tham gia hồ sơ.
- Bước: 1) Đơn vị A nhập kết quả `QA-AUTOTEST ket qua cua A`, lưu / 2) Đăng nhập đơn vị B, mở hồ sơ / 3) VERIFY: **đọc** được kết quả của A / 4) VERIFY: **không** có nút sửa trên phần kết quả của A / 5) Bắt request `?handler=UpsertPetitionResult` của A, phát lại bằng phiên B nhắm đúng bản ghi kết quả của A / 6) VERIFY: backend từ chối, nội dung kết quả của A **không đổi** / 7) VERIFY: B vẫn nhập được kết quả **của riêng B**
- Dữ liệu: 2 đơn vị cùng tham gia 1 hồ sơ
- Kỳ vọng (bất biến): Kết quả xử lý thuộc về người nhập. Sửa được kết quả của người khác = **lỗi toàn vẹn dữ liệu nghiêm trọng**, vì kết quả là căn cứ trả lời công dân.
- FLAG: `TOOL-DEVTOOLS`. Case quan trọng nhất nhóm `PQ-06`.
- Vai trò: 2 đơn vị khác nhau cùng hồ sơ

**PQ-06.3** [P0 · Negative · Security] Đồng xử lý chỉ được cập nhật tiến độ + thêm file (`R-02c`)
- TĐK: Hồ sơ `QA-AUTOTEST` ở bước bất kỳ; đơn vị `QA-AT-so-congthuong` được giao **phối hợp** qua `?handler=AddCoordinator`.
- Bước: 1) Đăng nhập đơn vị phối hợp, mở hồ sơ / 2) VERIFY **làm được**: cập nhật nội dung tiến độ · thêm file đính kèm / 3) VERIFY **không làm được**: chuyển bước · hủy tiếp nhận · công khai · giao phối hợp cho đơn vị khác · chuyển quy trình / 4) Phát lại request của từng thao tác bị cấm bằng phiên đơn vị phối hợp / 5) VERIFY: backend từ chối **tất cả**
- Dữ liệu: 1 đơn vị phối hợp
- Kỳ vọng: Đúng **hai** quyền chắc chắn — tiến độ và file đính kèm. Mọi thứ ở bước 3 bị chặn ở backend.
- ⬜ **"Nhập/sửa kết quả của mình" — CHƯA CHỐT được cách xử lý cụ thể (2026-08-11).** BA xác nhận nguyên tắc chung: đơn vị phối hợp "chỉ được làm quyền của mình, không có khả năng quyết định cuối" — nhưng chưa rõ điều đó dịch ra hành vi cụ thể thế nào (nhập được nhưng không tính là kết quả chính thức của hồ sơ? có ô "kết quả phối hợp" riêng? hay không nhập được luôn, chỉ có tiến độ+file như đã chốt?). **Case này KHÔNG kiểm mục "nhập/sửa kết quả" cho tới khi có câu trả lời** — nếu chạy, ghi `BLOCKED` riêng cho mục đó, không gộp vào kết luận chung của case.
- Dọn: Gỡ đơn vị phối hợp.
- FLAG: `TOOL-DEVTOOLS`. Thay thế `INT-04.6` (viết khi chưa có kỳ vọng, nay đã có).
- Vai trò: `SO_NGANH_UBND_TINH`

**PQ-06.4** [P0 · Positive · Functional] Đơn vị đã chuyển hồ sơ đi vẫn **xem** được toàn bộ vòng đời (`R-01`)
- TĐK: Hồ sơ `QA-AUTOTEST` đã đi B1 (MTTQ xã) → B2 (HĐND xã) → B3 (UBND xã) → B4.
- Bước: 1) Đăng nhập `QA-AT-mttq-xa-a` (đơn vị của B1, đã chuyển đi từ lâu) / 2) VERIFY: hồ sơ **có** trong danh sách / 3) VERIFY: mở được chi tiết, đọc được **toàn bộ** lịch sử tới bước hiện tại / 4) VERIFY: **không** có nút thao tác nào (đã hết quyền xử lý) / 5) Lặp với tài khoản của B2, B3 / 6) VERIFY: thẻ "Tổng hồ sơ" của các đơn vị này **có** đếm hồ sơ đã chuyển đi
- Dữ liệu: hồ sơ đã qua ≥3 đơn vị
- Kỳ vọng (bất biến): **Xem suốt vòng đời, thao tác chỉ trong bước của mình.** Đây là kỳ vọng chuẩn theo `R-01`.
- FLAG: `VERIFIED-20260810` — đã chạy, **ĐẠT**. Bắt buộc kiểm ở **cả hai** chế độ xem; chỉ đọc chế độ mặc định sẽ kết luận sai.
- Vai trò: `FIX-13`

**PQ-06.5** [P1 · Negative · Functional] Đường tắt "Trả kết quả" bỏ qua bước duyệt
- TĐK: Hồ sơ `QA-AUTOTEST` mới tạo, đang ở B1 (`QT_XA`).
- Bước: 1) VERIFY: tại B1 có hành động `B1_B4` "Trả kết quả" → nhảy thẳng tới bước "Công khai kết quả" / 2) Thực hiện `B1_B4` / 3) VERIFY: hồ sơ tới thẳng B4, **bỏ qua** B2 (HĐND) và B3 (UBND) / 4) VERIFY: lịch sử ghi rõ đã bỏ qua bước nào / 5) Đối chiếu quy chế: MTTQ xã có được tự trả kết quả mà không qua HĐND không
- Dữ liệu: `B1_B4`, `B2_B4` (đã dò 2026-08-10)
- Kỳ vọng (bất biến): Ghi nhận rõ đường tắt có tồn tại. **Nếu quy chế yêu cầu HĐND phê duyệt trước khi công khai thì đây là lỗ hổng quy trình** — một cán bộ MTTQ xã tự công khai được kết quả.
- Trace: dò cấu hình 2026-08-10 — B1 có `B1_B2` + `B1_B4`; B2 có `B2_B3` + `B2_B4`
- FLAG: `SUSPECTED-GAP`
- Hỏi: `Q-MTTQ-53`
- Vai trò: `MTTQ_XA_PHUONG`

**PQ-06.6** [P0 · Negative · Security] Bước "Công khai kết quả" do UBND giữ, nhưng quyền công khai chỉ HĐND có
- TĐK: Hồ sơ `QA-AUTOTEST` đã tới bước cuối "Công khai kết quả"; đơn vị đang giữ là **UBND**.
- Bước: 1) VERIFY: đơn vị đang giữ ở bước cuối là UBND (đã quan sát 2026-08-10) / 2) VERIFY: ma trận §0.5 — quyền 42 "Công khai hồ sơ" chỉ cấp cho `HDND_XA_PHUONG` và `HDND_TINH` / 3) Đăng nhập `QA-AT-ubnd-xa-a`, mở hồ sơ, thử `?handler=SetVisibilityPublic` / 4) VERIFY: làm được hay bị chặn / 5) Lặp bằng `QA-AT-hdnd-xa-a` (có quyền 42 nhưng **không** giữ bước)
- Dữ liệu: hồ sơ ở bước cuối
- Kỳ vọng (bất biến): Phải có **ít nhất một** vai trò vừa giữ bước vừa công khai được. Nếu UBND giữ bước mà không công khai được, còn HĐND công khai được mà không giữ bước → **hồ sơ mắc kẹt vĩnh viễn ở bước cuối**, không bao giờ tới được công dân.
- FLAG: `SUSPECTED-GAP`. Cùng dạng lỗi với `PQ-01.7` (Move) — đối chiếu cấu hình phát hiện được luồng chết mà không cần chạy hết luồng.
- Hỏi: `Q-MTTQ-54`
- Vai trò: `UBND_XA_PHUONG`, `HDND_XA_PHUONG`

**PQ-06.8** [P1 · Positive · Functional] Đơn vị đang giữ có đủ nút Hủy tiếp nhận · Giao phối hợp · Chuyển quy trình
- TĐK: Hồ sơ `QA-AUTOTEST` đang ở bước do `QA-AT-mttq-tinh` giữ (chế độ "Đang xử lý").
- Bước: 1) Đăng nhập, mở chi tiết hồ sơ / 2) VERIFY: có mặt cả 3 nút/handler — Hủy tiếp nhận, Giao đơn vị phối hợp, Chuyển quy trình
- Dữ liệu: hồ sơ đang được đơn vị này giữ
- Kỳ vọng (chốt 2026-08-11): Đơn vị đang giữ có đủ cả ba — đối xứng ngược với `PQ-06.7` (đơn vị chỉ theo dõi không có cái nào).
- FLAG: Chỉ kiểm **nút có mặt**, không bấm thật (luật 5: thấy nút ≠ bấm được) — mức độ bằng chứng thấp hơn một case bấm-thật.
- Vai trò: `MTTQ_TINH`

---

Câu hỏi mở (`Q-MTTQ-xx`), thứ tự chạy đề xuất chung cho cả PART 2, và bảng câu hỏi/case còn lại vẫn
nằm ở `../../testcase/CASE-LIST-pub-int-rpt.md` (mục "Phụ lục C" và "Thứ tự chạy đề xuất") vì chúng
dùng chung cho cả `PQ`, `INT`, `RPT`.
