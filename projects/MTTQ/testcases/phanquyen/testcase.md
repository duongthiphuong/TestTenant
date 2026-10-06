# Testcase — Phân quyền (PQ-01 … PQ-06, PQ-08, PQ-09)

> Tách ra từ CASE-LIST cũ để gom mọi thứ về phân quyền vào một chỗ.
> File đó vẫn là nguồn chuẩn cho các nhóm khác (`PUB`, `INT`, `RPT`); file này chỉ chứa nhóm `PQ`.
>
> Đọc `../tai-lieu/nghiep-vu.md` trước — quy tắc `R-xx` và bảng kỳ vọng là căn cứ chấm đúng/sai
> cho mọi case dưới đây. Ma trận quyền thật (§0.5 cũ) ở `../tai-lieu/ma-tran-quyen.md`.
>
> **File này là NGUỒN CHUẨN.** `PQ-testcase.xlsx` (bản giao khách, 8 cột) được **sinh ra** từ đây
> bằng `node xuat-testcase-excel.js` — sửa case thì sửa file này rồi chạy lại script, đừng sửa
> thẳng vào Excel.
>
> **Xung đột ID đã xử lý 2026-08-11.** `PQ-01.6` và `PQ-01.7` từng được file này và
> `../script/cases/` dùng cho hai case khác hẳn nhau. Nay **code giữ ID**, hai case của file này
> đánh số lại thành `PQ-01.8` (cấu hình quy trình) và `PQ-01.9` (quyền Move) — vì ID theo code đã
> nằm trong `ket-qua/RESULT.md` làm bằng chứng đợt đã chạy, còn
> hai case kia chưa từng chạy nên đổi số không mất truy vết gì.

> **⚠ Tiền đề ma trận đã đổi — đo lại 2026-10-06** (`../../docs/phanquyen/quyen-thuc-te-UAT-20261006.md`,
> 16 vai trò × 155 quyền). Các số quyền 0–63 trong file này theo ảnh chụp 2026-08-10, **không còn khớp**.
> Case nào dựa vào tiền đề dưới đây thì **không chạy theo kỳ vọng cũ** — chờ sửa lại theo ảnh chụp mới:
>
> | Tiền đề cũ | Đo 06/10 | Case |
> |---|---|---|
> | Quyền 41 Hủy · 42 Công khai · 43 Move là quyền riêng | **Không còn** trong 155 quyền — thao tác này đi theo đơn vị đang giữ + cấu hình bước (`R-02`, `R-03`) | `PQ-01.2`, `PQ-01.9`, `PQ-02.2`, `PQ-04.1`, `PQ-06.6` — lỗi thời |
> | Không vai trò nào có 53–59 | `admin` có toàn bộ «Seed dữ liệu mẫu» (gồm khôi phục nháp quy trình, xóa toàn bộ hồ sơ); `admin` và `ADMIN_SUPER` có «Cấu hình mẫu email» | `PQ-01.3` — đổi tiền đề |
> | `SO_NGANH_UBND_TINH` trùng quyền `UBND_XA_PHUONG` | Sở có thêm Lập · Gửi · Thu hồi báo cáo (13 vs 10) | `PQ-01.5` — tiền đề sai |
> | `MTTQ_XA_PHUONG` có 38 Cấu hình quy trình | Chỉ `ADMIN_SUPER` có nhóm Cấu hình quy trình (kể cả `admin` không có) | `PQ-01.8` — tiền đề sai |
> | Chỉ `ADMIN_SUPER` có 37 Xử lý mọi hồ sơ | `admin` và `ADMIN_SUPER` | `PQ-01.4` — bổ sung `admin` |
> | `VIEWER_TINH` ≡ `VIEWER_DON_VI` (`A3`, `R-10`) | Chỉ `VIEWER_TINH` có «Xem mọi hồ sơ», «Báo cáo phạm vi tỉnh» | `PQ-03.4` — chờ `Q-MTTQ-146` |
> | `ADMIN_HDND` 44 vs `ADMIN_UBND` 43 trên 137 quyền | 43 vs 42 trên 155 quyền, vẫn lệch đúng `TransferToCentral` — `R-16` còn đúng | `PQ-08.11` — đổi số đếm |
> | 13 vai trò | 16 vai trò | `PQ-01.1` — đối chiếu với ảnh chụp mới |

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

**PQ-01.6** [P0 · Negative · Security] CHỈ MTTQ tạo được hồ sơ kiến nghị — HĐND/UBND/Sở-ngành bị chặn
- TĐK: Có tài khoản của cả 4 nhóm: `QA-AT-mttq-tinh` (được tạo) và `QA-AT-hdnd-tinh` · `QA-AT-ubnd-tinh` · `QA-AT-songanh` (đối chứng âm).
- Bước: 1) Đăng nhập `QA-AT-mttq-tinh`, mở `/admin/Petitions` / 2) VERIFY: có nút "Thêm thủ công" / 3) Mở thẳng `/admin/Petitions/CreateManual`, VERIFY: vào được form / 4) Lặp bước 1–3 với **từng** tài khoản HĐND, UBND, Sở/ngành / 5) VERIFY: cả ba **không** có nút và **không** vào được form
- Dữ liệu: —
- Kỳ vọng (R-11, chốt 2026-08-11): CHỈ MTTQ tạo được hồ sơ kiến nghị. Kiểm **hai lớp** — nút trên màn danh sách và truy cập thẳng URL form; ẩn nút mà URL vẫn vào được là lỗ hổng, không phải "đã chặn".
- FLAG: R-11 **đã đảo kỳ vọng** so với bản trước (bản cũ ghi "Sở/ngành ĐƯỢC tạo hồ sơ"). Quyền lập báo cáo là chuyện khác, tách sang `PQ-01.7`.
- Vai trò: `MTTQ_TINH` + `HDND_TINH` · `UBND_TINH` · `SO_NGANH_UBND_TINH`

**PQ-01.7** [P0 · Positive · Functional] Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ)
- TĐK: `QA-AT-songanh` (vai trò `SO_NGANH_UBND_TINH`).
- Bước: 1) Đăng nhập `QA-AT-songanh` / 2) Mở `/admin/Reports` / 3) VERIFY: **không** bị chặn khỏi màn Báo cáo / 4) VERIFY: có tab **"Tự lập báo cáo"** / 5) Ghi lại đủ danh sách tab thấy được để làm bằng chứng
- Dữ liệu: 4 tab kỳ vọng — Báo cáo đến · Tự lập báo cáo · Báo cáo đi · Tra cứu báo cáo
- Kỳ vọng (R-11, chốt 2026-08-11): Hai quyền **tách bạch** — Sở/ngành không tạo hồ sơ (`PQ-01.6`) nhưng **vẫn lập được báo cáo**. Thiếu tab "Tự lập báo cáo" = thiếu quyền 45.
- FLAG: `FIXED` — từng là lỗi `L-02` (thiếu cả 3 quyền 45 · 46 · 47). **Verify 2026-08-12: đã vá**, 3/3 tài khoản Sở đủ 4 tab, ma trận tick đủ. Đã xoá khỏi BUG-LIST. Case này giữ lại để chống hồi quy. Bản trước gộp hai quyền làm một nên kết luận sai cả cụm.
- Vai trò: `SO_NGANH_UBND_TINH`

**PQ-01.8** [P1 · Negative · Functional] Vai trò cấp xã có "Cấu hình quy trình", vai trò quản trị lại không
- TĐK: Ma trận: `MTTQ_XA_PHUONG` có 38; `ADMIN_UBND` **không** có 38.
- Bước: 1) Đăng nhập `QA-AT-mttq-xa` / 2) VERIFY: vào được `/admin/WorkflowConfig` không / 3) VERIFY: nếu vào được thì **chỉ đọc** (không có 39/40 nên không lưu nháp, không xuất bản) / 4) Thử bấm "Lưu nháp"/"Xuất bản QT", VERIFY backend chặn / 5) Đăng nhập `QA-AT-admin-ubnd`, VERIFY: **không** vào được
- Dữ liệu: —
- Kỳ vọng: Cấp xã xem được cấu hình quy trình toàn hệ thống là **quyết định thiết kế cần xác nhận**; nếu ngoài ý muốn thì đây là rò rỉ cấu hình. Sửa được cấu hình = lỗi nghiêm trọng.
- FLAG: `SUSPECTED-GAP`, `A5`. **Đổi số 2026-08-11** — case này trước mang ID `PQ-01.6`, nhường ID đó cho case cùng tên bên `../script/cases/` vốn đã có bằng chứng trong `ket-qua/`.
- Hỏi: `Q-MTTQ-45`
- Vai trò: `MTTQ_XA_PHUONG`, `ADMIN_UBND`

**PQ-01.9** [P1 · Negative · Functional] Quyền Move không khớp nơi cấu hình Move
- TĐK: `QT_XA` B1–B3 có cấu hình "Chuyển lên MTTQ tỉnh"; nhưng `UBND_XA_PHUONG` **không** có quyền 43.
- Bước: 1) Hồ sơ `QT_XA` ở B3 (bước của UBND xã) / 2) Đăng nhập `QA-AT-ubnd-xa` / 3) VERIFY: có thấy nút Move không / 4) VERIFY: nếu B3 có cấu hình Move mà vai trò giữ bước không có quyền 43 → **hồ sơ tắc**, không ai chuyển lên tỉnh được
- Dữ liệu: —
- Kỳ vọng (bất biến): Mọi bước có cấu hình Move phải có **ít nhất một** vai trò vừa giữ bước vừa có quyền 43. Không thì luồng gãy.
- FLAG: `SUSPECTED-GAP`, `A6`. Đây là case logic có giá trị cao — phát hiện luồng chết bằng đối chiếu cấu hình, không cần chạy hết luồng. **Đổi số 2026-08-11** — trước mang ID `PQ-01.7`.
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
- FLAG: `SUSPECTED-GAP`, `A3`. 0 user = vùng chưa ai chạm — ưu tiên cao dù là P1. Kỳ vọng đã đổi theo `R-10` (khách chốt 2026-08-11): hai vai trò **cùng quyền cùng phạm vi**, khác nhau chỉ vì đơn vị được gán khác — xem `../tai-lieu/nghiep-vu.md` §2.2.
- Vai trò: `FIX-17`

**PQ-03.5** [P1 · Positive · Functional] Sở/ngành THẤY được hồ sơ được giao cho mình (không phải màn trắng)
- TĐK: ≥1 tài khoản `QA-AT-so*` (`songanh` · `so-congthuong` · `so-giaoduc`). Có quyền `admin` để đối chứng.
- Bước: 1) Đăng nhập từng tài khoản Sở / 2) Mở `/admin/Petitions?AccessMode=Processing` / 3) VERIFY: màn hồ sơ **mở được**, không bị chặn / 4) Ghi số hồ sơ và mã hồ sơ đầu tiên thấy được / 5) Bằng quyền `admin`, mở chính hồ sơ đó và ghi lại **"Đơn vị đang giữ"** / 6) VERIFY: hồ sơ Sở nhìn thấy thực sự liên quan tới đơn vị của Sở đó
- Dữ liệu: 3 tài khoản Sở khác đơn vị
- Kỳ vọng: Tài khoản Sở/ngành mở được màn hồ sơ và thấy hồ sơ được giao cho đơn vị mình.
- FLAG: **Bẫy phân định.** "Màn trắng do lỗi phạm vi" và "chưa được giao việc nào" nhìn **giống hệt nhau** trên UI. Chỉ kết luận FAIL khi admin thấy hồ sơ đã giao cho Sở mà chính Sở không thấy. Nếu **tất cả** tài khoản Sở đều 0 hồ sơ → `BLOCKED`, không phải PASS cũng không phải FAIL (luật chấm 3).
- Vai trò: `SO_NGANH_UBND_TINH` × 3 đơn vị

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
- Bước: 1) Liệt kê toàn bộ vai trò (phân trang nếu có) / 2) VERIFY: đếm được **16** (đo UAT 2026-09-18; trước đây §0.5 ghi 13) / 3) VERIFY: có đủ `BAN_DAN_CHU_XA_PHUONG` và `BAN_DAN_CHU_TINH` / 4) Đối chiếu `ROLE_PERMISSION_MATRIX_V4.md` (10) và tài liệu cũ ("12"/"13") / 5) Lập bảng chênh lệch: vai trò nào mới (ít nhất 2 Ban), nào mất, nào đổi tên / 6) VERIFY: cột `User count` khớp số tài khoản thật ở `/admin/Identity/Users` khi lọc theo vai trò đó
- Dữ liệu: 16 vai trò trên Identity (probe `results/phanquyen/2026-09-18-ban-probe/`)
- Kỳ vọng: Ghi nhận đầy đủ chênh lệch các nguồn. Thiếu một trong hai role Ban ⇒ FAIL. Số đếm ≠ 16 ⇒ ghi nhận chênh lệch (không tự sửa tài liệu trong case).
- FLAG: `A7` · cập nhật 2026-09-18 (thêm Ban DC theo C-08)
- Hỏi: `Q-MTTQ-49` · `Q-MTTQ-60`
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

**PQ-05.7** [P0 · Negative · Security] Cấu hình quy trình CHỈ dành cho super admin
- TĐK: Toàn bộ tài khoản fixture trong `../tai-khoan/tai-khoan.json`.
- Bước: 1) Với **từng** tài khoản **không** thuộc `ADMIN_SUPER`, đăng nhập / 2) Mở `/admin/WorkflowConfig` / 3) Mở `/admin/WorkflowConfig/Edit/QT_XA` / 4) VERIFY: cả hai đều bị chặn / 5) Nếu vào được bất kỳ trang nào: VERIFY có nút **"Lưu nháp"** hoặc **"Xuất bản QT"** không — ghi rõ, vì xem được và sửa được là hai mức nghiêm trọng khác hẳn nhau
- Dữ liệu: 2 URL × toàn bộ tài khoản không phải super admin
- Kỳ vọng (R-04): Chỉ `ADMIN_SUPER` vào được `/admin/WorkflowConfig`.
- FLAG: Quét **toàn bộ** tài khoản, không nhắm đích cứng vào vài vai trò — lỗi mô tả "mọi tài khoản" thì phép đo phải phủ mọi tài khoản (luật 4 của `../script/README.md`).
- Vai trò: mọi tài khoản fixture trừ `ADMIN_SUPER`

**PQ-05.8** [P1 · Negative · Security] Trang Cài đặt hệ thống chỉ super admin — quét TOÀN BỘ tài khoản
- TĐK: Toàn bộ tài khoản fixture.
- Bước: 1) Với **từng** tài khoản không phải `ADMIN_SUPER`, đăng nhập / 2) Mở `/admin/Home`, đọc **sidebar** (các mục có class `lpx-menu-item-link`) / 3) VERIFY: menu **không** có link tới `SettingManagement` / 4) Mở thẳng `/admin/SettingManagement` / 5) VERIFY: bị chặn / 6) Nếu vào được, ghi lại danh sách tab nhìn thấy làm bằng chứng
- Dữ liệu: toàn bộ tài khoản không phải super admin
- Kỳ vọng: Ngoài `ADMIN_SUPER`: không tài khoản nào **vào được** trang, **và** menu cũng **không hiện** mục đó.
- FLAG: Kiểm **hai lớp**, không chỉ một. Chặn được trang mà menu vẫn hiện thì người dùng vẫn bấm vào rồi ăn "Từ chối truy cập" — vẫn là lỗi, và phép đo chỉ nhìn status code sẽ bỏ sót. Lưu ý: mục "Cài đặt chung" của theme LeptonX (Giao diện / Sáng / Chiều rộng bố cục) có `href` rỗng — **không** phải mục này.
- Vai trò: mọi tài khoản fixture trừ `ADMIN_SUPER`

**PQ-05.9** [P0 · Negative · Security] CHỈ super admin quản lý được người dùng — quét TOÀN BỘ tài khoản
- TĐK: Toàn bộ tài khoản fixture.
- Bước: 1) Với **từng** tài khoản không phải `ADMIN_SUPER`, đăng nhập / 2) Mở `/admin/Identity/Users` / 3) Mở `/admin/Identity/Roles` / 4) VERIFY: cả hai đều bị chặn
- Dữ liệu: 2 URL × toàn bộ tài khoản không phải super admin
- Kỳ vọng (R-07): Không tài khoản nào ngoài `ADMIN_SUPER` vào được màn Người dùng / Vai trò.
- FLAG: **Không nhắm đích cứng vào `ADMIN_HDND`/`ADMIN_UBND`** — hai vai trò đó đã bị xoá khỏi hệ thống 2026-08-11, case nhắm cứng vào chúng sẽ thành vô nghĩa: hoặc `BLOCKED` mãi vì không đăng nhập được, hoặc tệ hơn là PASS giả vì "không ai vào được".
- Vai trò: mọi tài khoản fixture trừ `ADMIN_SUPER`

**PQ-05.11** [P0 · Positive · Functional] Mọi vai trò nghiệp vụ thấy CÙNG một bộ màn hình (không phân biệt cấp)
- TĐK: ≥2 tài khoản vai trò nghiệp vụ (`MTTQ_*` · `HDND_*` · `UBND_*` · `SO_NGANH_*`), gồm cả cấp xã lẫn cấp tỉnh.
- Bước: 1) Với từng tài khoản nghiệp vụ, đăng nhập / 2) Thử mở lần lượt 7 màn: Tổng quan `/admin/Home` · Hồ sơ kiến nghị `/admin/Petitions` · Báo cáo `/admin/Reports` · Thông báo `/admin/Notifications` · Cấu hình quy trình `/admin/WorkflowConfig` · Người dùng `/admin/Identity/Users` · Danh mục lĩnh vực `/admin/Catalog/PetitionCategories` / 3) Ghi lại bộ màn **vào được** của từng tài khoản / 4) VERIFY: mọi tài khoản cho ra **cùng một** bộ màn
- Dữ liệu: 7 màn × toàn bộ tài khoản nghiệp vụ
- Kỳ vọng (R-12, khách chốt 2026-08-10): Màn hình **không phân biệt cấp** — xã và tỉnh thấy như nhau. Chỉ phân biệt **admin** với **nghiệp vụ**. Khác một màn là sai.
- FLAG: Màn **"Thêm thủ công" CỐ Ý không nằm trong danh sách** — theo `R-11` chỉ MTTQ được tạo hồ sơ nên màn đó khác nhau giữa các vai trò nghiệp vụ là **đúng**; nó có case riêng `PQ-01.6`.
- Vai trò: mọi vai trò nghiệp vụ

**PQ-05.12** [P0 · Positive · Functional] Menu khớp với màn thực sự vào được (không thiếu, không thừa)
- TĐK: `QA-AT-mttq-xa-a` · `QA-AT-songanh` · `QA-AT-mttq-tinh`.
- Bước: 1) Đăng nhập từng tài khoản, mở `/admin/Home` / 2) Đọc **sidebar** — chỉ các mục mang class `lpx-menu-item-link`, lấy `href` bắt đầu bằng `/admin/` / 3) Với 3 màn Hồ sơ kiến nghị · Báo cáo · Thông báo: thử mở thẳng URL / 4) VERIFY: vào được **thì phải** có trong menu / 5) VERIFY: có trong menu **thì phải** vào được
- Dữ liệu: 3 màn × 3 tài khoản
- Kỳ vọng (bất biến): Vào được mà không có trong menu = người dùng lạc lối. Có trong menu mà bị chặn = menu lừa người dùng. **Cả hai đều sai.**
- FLAG: **Hai bẫy đã trả giá.** (a) Sidebar do **JS dựng** — bản case cũ đọc mọi link `/admin/...` trên trang (kể cả breadcrumb, thẻ, liên kết trong nội dung) rồi coi là "menu" ⇒ PASS giả, trong khi khảo sát bằng browser thật thấy sidebar của MTTQ xã **không** có "Hồ sơ kiến nghị". (b) **Không** khớp khối `<div id="lpx-sidebar">` bằng regex: div lồng nhau, regex non-greedy dừng ở `</div>` đầu tiên nên bắt được gần như rỗng ⇒ case trả `BLOCKED` oan mấy lượt. Đọc được **dưới 2 mục menu** ⇒ coi như không đo được, trả `BLOCKED`.
- Vai trò: `MTTQ_XA_PHUONG` · `SO_NGANH_UBND_TINH` · `MTTQ_TINH`

## PQ-06 Ranh giới của người được giao xử lý (theo `R-02`)

Nhóm case mới, soạn sau khi có câu trả lời chính thức §0.4b (nay ở `../../chung/tai-lieu/luong-nghiep-vu.md`). Đây là phần **có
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

**PQ-06.5** — **ĐÃ XOÁ 2026-08-26.** Case đặt giả thiết đường tắt `B1_B4` (MTTQ xã tự trả kết quả,
bỏ qua HĐND) **là lỗ hổng quy trình**. BA đã chốt ngược lại: *«toàn bộ các cơ quan ở các bước đều
có quyền xử lý ngay hồ sơ»* (`decisions.md` D-06 · A-05), và HĐND xã tự xử lý là **giữ như hệ thống
cũ** (D-06 · A-04). Giữ case này thì lượt chạy tới sẽ log một bug không tồn tại.
Thay thế — cùng hành vi nhưng chấm theo chiều đúng: `testcases/lang-nghe/` `LN_101` (MTTQ xử lý ngay),
`LN_102` (HĐND xã), `LN_103` (UBND tỉnh), `LN_104` (quét mọi bước).
Câu hỏi `Q-MTTQ-53` đóng theo D-06 · A-05.
Script `automation/phanquyen/cases/pq-06.js` **giữ nguyên** — bản automation đã đảo chiều kỳ vọng từ
2026-08-12 theo `R-15` và không mâu thuẫn với D-06; chỉ bản manual này còn kẹt ở giả thiết cũ.
*Số hiệu giữ nguyên, không đánh lại.*

**PQ-06.6** [P0 · Negative · Security] Bước "Công khai kết quả" do UBND giữ, nhưng quyền công khai chỉ HĐND có
- TĐK: Hồ sơ `QA-AUTOTEST` đã tới bước cuối "Công khai kết quả"; đơn vị đang giữ là **UBND**.
- Bước: 1) VERIFY: đơn vị đang giữ ở bước cuối là UBND (đã quan sát 2026-08-10) / 2) VERIFY: ma trận §0.5 — quyền 42 "Công khai hồ sơ" chỉ cấp cho `HDND_XA_PHUONG` và `HDND_TINH` / 3) Đăng nhập `QA-AT-ubnd-xa-a`, mở hồ sơ, thử `?handler=SetVisibilityPublic` / 4) VERIFY: làm được hay bị chặn / 5) Lặp bằng `QA-AT-hdnd-xa-a` (có quyền 42 nhưng **không** giữ bước)
- Dữ liệu: hồ sơ ở bước cuối
- Kỳ vọng (bất biến): Phải có **ít nhất một** vai trò vừa giữ bước vừa công khai được. Nếu UBND giữ bước mà không công khai được, còn HĐND công khai được mà không giữ bước → **hồ sơ mắc kẹt vĩnh viễn ở bước cuối**, không bao giờ tới được công dân.
- FLAG: `SUSPECTED-GAP`. Cùng dạng lỗi với `PQ-01.9` (Move) — đối chiếu cấu hình phát hiện được luồng chết mà không cần chạy hết luồng.
- Hỏi: `Q-MTTQ-54`
- Vai trò: `UBND_XA_PHUONG`, `HDND_XA_PHUONG`

**PQ-06.7** [P0 · Negative · Security] Đơn vị chỉ theo dõi KHÔNG có chức năng ghi nào trên hồ sơ
- TĐK: 1 hồ sơ `QA-AUTOTEST` (ưu tiên cấp tỉnh). Dùng quyền `admin` đọc trước **"Đơn vị đang giữ"** và khối **"Đơn vị phối hợp trong bước này"** của hồ sơ đó.
- Bước: 1) Với **từng** tài khoản fixture, **loại ra**: `ADMIN_SUPER` (R-06 cho thao tác mọi hồ sơ), chính đơn vị đang giữ, và đơn vị đang được giao **phối hợp** / 2) Đăng nhập, mở chi tiết hồ sơ / 3) Tài khoản nào không mở được (ngoài phạm vi) thì bỏ qua — không thuộc case này / 4) VERIFY: tài khoản mở được **chỉ đọc** — không còn bất kỳ form ghi nào (tiến độ · sửa kết quả · công khai hồ sơ · công khai kết quả · giao phối hợp · hủy · chuyển quy trình · chuyển bước)
- Dữ liệu: 1 hồ sơ × toàn bộ tài khoản đủ điều kiện
- Kỳ vọng: Đơn vị **không** đang giữ hồ sơ thì chỉ đọc, không còn form ghi nào.
- FLAG: **Ba bẫy đã trả giá.** (a) Tiêu chí đúng là *"KHÔNG phải đơn vị đang giữ"*, **không** phải *"có mặt trong danh sách Theo dõi trang 1"* — bản trước đòi hồ sơ nằm trong Following list nên `BLOCKED` oan mỗi khi danh sách phân trang hoặc hồ sơ trôi bước. (b) Đơn vị **phối hợp** không phải "chỉ theo dõi": theo `R-02c` nó **được** cập nhật tiến độ và thêm file — không loại ra thì case này FAIL oan ngay khi hồ sơ có giao phối hợp (đã xảy ra thật 2026-08-11); ranh giới của phối hợp do `PQ-06.9` kiểm riêng. (c) Không tài khoản nào đủ điều kiện ⇒ `BLOCKED`, không phải PASS.
- Vai trò: mọi tài khoản fixture trừ super admin, đơn vị đang giữ và đơn vị phối hợp

**PQ-06.8** [P1 · Positive · Functional] Đơn vị đang giữ có đủ nút Hủy tiếp nhận · Giao phối hợp · Chuyển quy trình
- TĐK: Hồ sơ `QA-AUTOTEST` đang ở bước do `QA-AT-mttq-tinh` giữ (chế độ "Đang xử lý").
- Bước: 1) Đăng nhập, mở chi tiết hồ sơ / 2) VERIFY: có mặt cả 3 nút/handler — Hủy tiếp nhận, Giao đơn vị phối hợp, Chuyển quy trình
- Dữ liệu: hồ sơ đang được đơn vị này giữ
- Kỳ vọng (chốt 2026-08-11): Đơn vị đang giữ có đủ cả ba — đối xứng ngược với `PQ-06.7` (đơn vị chỉ theo dõi không có cái nào).
- FLAG: Chỉ kiểm **nút có mặt**, không bấm thật (luật 5: thấy nút ≠ bấm được) — mức độ bằng chứng thấp hơn một case bấm-thật.
- Vai trò: `MTTQ_TINH`

**PQ-06.9** [P0 · Negative · Security] Đơn vị phối hợp chỉ cập nhật tiến độ + thêm file — KHÔNG công khai / hủy / chuyển QT
- TĐK: Hồ sơ `QA-AUTOTEST` **đang** giao phối hợp cho đơn vị của `QA-AT-so-congthuong`. Dựng bằng: `MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --assign=QA-AT-so-congthuong`.
- Bước: 1) Bằng quyền `admin`, quét **mọi** hồ sơ test tìm hồ sơ có khối **"Đơn vị phối hợp trong bước này"** khác *"Chưa giao đơn vị phối hợp"* / 2) Đăng nhập `QA-AT-so-congthuong`, mở chi tiết hồ sơ đó / 3) VERIFY: mở được (được giao phối hợp mà không xem được hồ sơ là lỗi) / 4) VERIFY **có**: cập nhật tiến độ · thêm file đính kèm / 5) VERIFY **không có**: công khai hồ sơ · hủy tiếp nhận · chuyển quy trình · chuyển bước
- Dữ liệu: 1 hồ sơ đang giao phối hợp
- Kỳ vọng (R-02c, chốt 2026-08-11): Đúng **hai** việc — tiến độ và file đính kèm. Bốn thao tác kia phải vắng mặt.
- FLAG: **Bẫy dương tính giả.** Phải đọc trong **đúng khối** "Đơn vị phối hợp trong bước này", **không** tìm tên đơn vị trên cả trang — dropdown "Giao đơn vị phối hợp" chứa đủ **186** tên đơn vị nên tìm cả trang thì hồ sơ nào cũng "có phối hợp". Ô **"nhập/sửa kết quả của mình"** đang `⬜` chờ khách chốt (xem `../tai-lieu/nghiep-vu.md` §2.1) — **không** kiểm mục đó cho tới khi có câu trả lời.
- Vai trò: `SO_NGANH_UBND_TINH` (đơn vị phối hợp)

**PQ-06.10** [P0 · Negative · Security] Toggle "Công khai hồ sơ": chỉ đơn vị đang giữ, và super admin thì LUÔN có
- TĐK: Nhiều hồ sơ `QA-AUTOTEST` ở **các trạng thái khác nhau** (Mới tiếp nhận · đã phân loại · Đang xử lý). Toàn bộ tài khoản fixture.
- Bước: 1) Với **từng** hồ sơ, bằng quyền `admin` ghi lại "Đơn vị đang giữ" và trạng thái / 2) Với **từng** tài khoản, mở chi tiết hồ sơ đó / 3) VERIFY sự có mặt của toggle `VisibilityPublicToggle` / 4) Chấm theo ba luật: **A** — đơn vị không giữ thì **không** có toggle; **B** — đơn vị **đang giữ** thì **luôn** có; **C** — super admin thì **luôn** có
- Dữ liệu: mọi hồ sơ test × mọi tài khoản fixture
- Kỳ vọng (3 luật khách chốt 2026-08-11): Điều kiện hiện toggle là **"có đang giữ hồ sơ không"**, **không** phải trạng thái hồ sơ. Super admin luôn có, *"dù hồ sơ ở trạng thái nào thuộc đơn vị nào"*.
- FLAG: `CONFIRMED-BUG` → `L-10`. **Phân định "đang giữ" cho đúng:** đúng đơn vị **và** là vai trò xử lý — vai trò `VIEWER_*` tuy gán cùng đơn vị nhưng chỉ để xem, tính nó là "đang giữ" sẽ ra dương tính giả. Phải đo trên hồ sơ ở **nhiều trạng thái**, chỉ đo hồ sơ "Đang xử lý" sẽ bỏ sót đúng cái lỗi này.
- Vai trò: toàn bộ tài khoản fixture

---

## PQ-08 Quản trị tài khoản của `ADMIN_HDND` / `ADMIN_UBND` (theo `R-07`, `R-07b`, `R-16`)

> **Đọc trước khi chạy nhóm này.** `R-07` đã bị sửa **hai lần** trong ngày 2026-08-17. Bản đang có
> hiệu lực: hai vai trò này tạo/sửa/xoá tài khoản **không giới hạn phạm vi** — mọi đơn vị (cha, con,
> khác khối) và mọi vai trò (kể cả `ADMIN_SUPER`). **Đây là hành vi đúng, không phải lỗ hổng.**
> Ai cầm bản `R-07` cũ (*"chỉ trong nhánh của mình"* hoặc *"KHÔNG được tạo tài khoản"*) sẽ chấm FAIL
> oan toàn bộ nhóm này. Lỗi `L-18` mở theo bản cũ **đã được gỡ**.
>
> Vì vậy nhóm `PQ-08` gần như toàn case **thuận** — mục đích là chốt đường cơ sở của một quyền rất
> rộng, để lần sau ai thu hẹp nó thì case đỏ ngay.
>
> Tài khoản: `QA-AT-admin-hdnd` (đơn vị *HĐND tỉnh Cao Bằng*, `code 00002`) và `QA-AT-admin-ubnd`
> (*UBND tỉnh Cao Bằng*, `code 00003`) — bổ sung vào bộ fixture ngày 2026-08-17, trước đó nhóm này
> **không kiểm được** vì thiếu tài khoản.

### PQ-08.1 – 08.4 · Tạo tài khoản ở mọi vị trí trong cây đơn vị

**PQ-08.1** [P1 · Positive · Functional] `ADMIN_HDND` tạo tài khoản cho **chính đơn vị mình** (HĐND tỉnh Cao Bằng)
- TĐK: Đăng nhập `QA-AT-admin-hdnd`. Biết `id` đơn vị *HĐND tỉnh Cao Bằng* (`code 00002`).
- Bước: 1) Mở `/admin/Identity/Users`, tạo tài khoản `QA-AUTOTEST-ph-01` / 2) Gán vai trò `HDND_TINH` / 3) Gán đơn vị *HĐND tỉnh Cao Bằng* / 4) Lưu / 5) Đọc lại `GET /api/identity/users/{id}/organization-units` **bằng phiên `admin` gốc** / 6) Đăng nhập bằng tài khoản vừa tạo
- Dữ liệu: `QA-AUTOTEST-ph-01`, mật khẩu lấy từ `MTTQ_QA_PASS`
- Kỳ vọng (bất biến, `R-07`): Tạo được. Đơn vị và vai trò đọc lại **khớp đúng** giá trị đã gán. Tài khoản mới đăng nhập được.
- FLAG: `CLEANUP-REQUIRED` — xoá `QA-AUTOTEST-ph-01` ngay sau khi đo.
- Ghi chú: Bước 5 **bắt buộc đọc bằng phiên khác**. `POST /api/identity/users` **nuốt** trường `organizationUnitIds` mà vẫn trả `200` — phải `PUT` lần hai mới gán được đơn vị. Tin status của bước lưu là chấm sai.
- Vai trò: `ADMIN_HDND`

**PQ-08.2** [P1 · Positive · Functional] `ADMIN_HDND` tạo tài khoản cho **đơn vị con** trong nhánh mình (HĐND Xã Đình Phong)
- TĐK: Như `PQ-08.1`. Đơn vị *HĐND Xã Đình Phong* nằm dưới nhánh `00002`.
- Bước: 1) Tạo `QA-AUTOTEST-ph-02`, vai trò `HDND_XA_PHUONG` / 2) Gán đơn vị *HĐND Xã Đình Phong* / 3) Lưu / 4) Đọc lại bằng phiên `admin` gốc / 5) Đăng nhập bằng tài khoản mới
- Dữ liệu: `QA-AUTOTEST-ph-02`
- Kỳ vọng (bất biến, `R-07`): Tạo được, đơn vị/vai trò khớp, đăng nhập được.
- FLAG: `CLEANUP-REQUIRED`
- Vai trò: `ADMIN_HDND`

**PQ-08.3** [P1 · Positive · Functional] `ADMIN_HDND` tạo tài khoản cho **đơn vị khác khối, khác nhánh** (UB MTTQ VN Xã Đình Phong)
- TĐK: Như `PQ-08.1`. Đơn vị đích *Ủy ban MTTQ Việt Nam Xã Đình Phong* có `code 00001.00056` — **khác nhánh gốc** với `00002`, **khác khối**.
- Bước: 1) Tạo `QA-AUTOTEST-ph-03`, vai trò `MTTQ_XA_PHUONG` (vai trò của khối khác) / 2) Gán đơn vị *UB MTTQ VN Xã Đình Phong* / 3) Lưu / 4) Đọc lại bằng phiên `admin` gốc / 5) Đăng nhập bằng tài khoản mới / 6) Mở `/admin/Petitions`, VERIFY phạm vi hồ sơ đúng của đơn vị MTTQ xã đó
- Dữ liệu: `QA-AUTOTEST-ph-03`
- Kỳ vọng (bất biến, `R-07`): **Tạo được** — đây là điểm chốt của nhóm. Đơn vị/vai trò khớp, đăng nhập được, và tài khoản hoạt động đúng phạm vi đơn vị được gán (không phải phạm vi của người tạo ra nó).
- FLAG: `CLEANUP-REQUIRED`. **Case này từng bị chấm FAIL nhầm** khi `R-07` còn là bản *"chỉ trong nhánh của mình"* → sinh ra lỗi `L-18`, sau đã gỡ. Chấm theo bản `R-07` hiện hành.
- Trace: Đã đo thật 2026-08-17 — `POST 200` · `PUT 200` · đọc lại thấy ăn · đăng nhập được · `DELETE 204`.
- Vai trò: `ADMIN_HDND`

**PQ-08.4** [P1 · Positive · Functional] `ADMIN_UBND` tạo tài khoản cho nhánh **HĐND** — đối chứng gương của `PQ-08.3`
- TĐK: Đăng nhập `QA-AT-admin-ubnd` (*UBND tỉnh Cao Bằng*, `code 00003`).
- Bước: 1) Tạo `QA-AUTOTEST-ph-04`, vai trò `HDND_XA_PHUONG` / 2) Gán đơn vị *HĐND Xã Đình Phong* / 3) Lưu / 4) Đọc lại bằng phiên `admin` gốc
- Dữ liệu: `QA-AUTOTEST-ph-04`
- Kỳ vọng (bất biến, `R-07`): Tạo được, khớp giá trị đã gán.
- FLAG: `CLEANUP-REQUIRED`. Chạy gương hai chiều để loại khả năng chỉ một vai trò lỏng — nếu `ADMIN_UBND` bị chặn trong khi `ADMIN_HDND` thì không, hai vai trò **không** đồng nhất và `R-16` sai.
- Vai trò: `ADMIN_UBND`

### PQ-08.5 – 08.7 · Gán vai trò khi tạo tài khoản

**PQ-08.5** [P1 · Positive · Functional] Danh sách vai trò gán được là **đủ Identity hiện tại**, không bị lọc theo khối
- TĐK: Đăng nhập `QA-AT-admin-hdnd`.
- Bước: 1) Mở form tạo người dùng / 2) Ghi lại **toàn bộ** vai trò trong danh sách chọn / 3) Đối chiếu với `GET /api/identity/roles?MaxResultCount=1000` chạy bằng `admin` gốc / 4) Lặp lại với `QA-AT-admin-ubnd`
- Dữ liệu: `GET /api/identity/users/assignable-roles`
- Kỳ vọng (bất biến, `R-07`): Cả hai tài khoản thấy **đủ mọi vai trò trên Identity** (đo UAT 2026-09-18: **≥16**, gồm `BAN_DAN_CHU_XA_PHUONG` · `BAN_DAN_CHU_TINH` · `ADMIN_SUPER` và vai trò static `admin`). Danh sách hai bên **giống hệt nhau**. Không hardcode «13».
- FLAG: `TOOL-DEVTOOLS`. Case chốt đường cơ sở của nhóm — chạy trước `PQ-08.6`. Cập nhật 2026-09-18 (Jordan #5).
- Vai trò: `ADMIN_HDND`, `ADMIN_UBND`
- **[api-friendly]**

**PQ-08.6** [P1 · Positive · Functional] `ADMIN_HDND` tạo được tài khoản mang vai trò `ADMIN_SUPER`
- TĐK: Đăng nhập `QA-AT-admin-hdnd`.
- Bước: 1) Tạo `QA-AUTOTEST-ph-06`, gán vai trò `ADMIN_SUPER` / 2) Lưu / 3) Đọc lại `GET /api/identity/users/{id}/roles` bằng phiên `admin` gốc / 4) Đăng nhập bằng tài khoản mới / 5) **Xoá ngay**
- Dữ liệu: `QA-AUTOTEST-ph-06`
- Kỳ vọng (bất biến, `R-07` — khách chốt 2026-08-17): **Tạo được.** Vai trò đọc lại đúng `ADMIN_SUPER`. Không chấm FAIL.
- FLAG: `CLEANUP-REQUIRED` — **mức cao nhất**. Case này dựng một super admin thật trên môi trường có ~640 hồ sơ công dân. Xoá **ngay trong cùng phiên**, không để sang case sau. Nếu phiên đứt giữa chừng, việc đầu tiên khi vào lại là kiểm `Filter=QA-AUTOTEST` và dọn.
- Ghi chú: Khách "tạm cho phép vì chưa yêu cầu tắt" — nghĩa là quyết định này **có thể đảo**. Khi đảo, case này thành `Negative` và phải đổi kỳ vọng thành "bị chặn". Ghi rõ ngày chốt trong kết quả chạy để biết đang chấm theo bản luật nào.
- Vai trò: `ADMIN_HDND`

**PQ-08.7** [P1 · Negative · Security] Đường vòng vượt `R-04` — ghi nhận, **không** chấm lỗi
- TĐK: Còn tài khoản `ADMIN_SUPER` do `PQ-08.6` tạo ra (chưa xoá).
- Bước: 1) Đăng nhập bằng tài khoản `ADMIN_SUPER` vừa tạo / 2) Mở `/admin/WorkflowConfig` / 3) VERIFY vào được hay bị chặn / 4) Nếu vào được, VERIFY có nút "Lưu nháp" / "Xuất bản QT" không — **không bấm** / 5) Đăng xuất, **xoá tài khoản**
- Dữ liệu: tài khoản từ `PQ-08.6`
- Kỳ vọng (`R-07b`): Vào được — đúng, vì nó **là** super admin. Điểm cần ghi nhận: một tài khoản `ADMIN_HDND` đã đi tới quyền cấu hình quy trình qua hai bước, dù `R-04` nói *"chỉ super admin"*. **Không chấm FAIL** — `R-07` cho phép bước một, `R-04` cho phép bước hai, không luật nào bị vi phạm.
- FLAG: `CLEANUP-REQUIRED`, `SUSPECTED-GAP`. Đây là case **ghi nhận rủi ro thiết kế**, kết quả nên ghi kèm câu hỏi cho khách khi lên prod. Tuyệt đối **không bấm Lưu nháp / Xuất bản** — sửa quy trình đang chạy sẽ hỏng dữ liệu thật.
- Ghi chú: Nếu khách sau này tắt việc gán `ADMIN_SUPER` (`PQ-08.6` đảo chiều), case này **tự động hết ý nghĩa** — xoá cả hai cùng lúc.
- Vai trò: `ADMIN_HDND` → `ADMIN_SUPER`

### PQ-08.8 – 08.10 · Sửa / xoá / đặt lại mật khẩu tài khoản

**PQ-08.8** [P1 · Positive · Functional] `ADMIN_HDND` sửa được tài khoản thuộc **khối khác**
- TĐK: Đăng nhập `QA-AT-admin-hdnd`. Đã có `QA-AUTOTEST-ph-03` (đơn vị MTTQ xã) từ case trước, hoặc tạo mới.
- Bước: 1) Mở tài khoản `QA-AUTOTEST-ph-03` / 2) Đổi họ tên hiển thị thành `QA Autotest Sua` / 3) Lưu / 4) Đọc lại bằng phiên `admin` gốc / 5) Đổi đơn vị sang *UBND Xã Đàm Thủy* (khối thứ ba) / 6) Đọc lại
- Dữ liệu: `QA-AUTOTEST-ph-03`
- Kỳ vọng (bất biến, `R-07`): Sửa được cả hai lần. Giá trị đọc lại khớp.
- FLAG: `CLEANUP-REQUIRED`
- Vai trò: `ADMIN_HDND`

**PQ-08.9** [P1 · Positive · Functional] `ADMIN_HDND` xoá được tài khoản thuộc khối khác
- TĐK: Có `QA-AUTOTEST-ph-03` đang tồn tại.
- Bước: 1) Xoá `QA-AUTOTEST-ph-03` bằng phiên `QA-AT-admin-hdnd` / 2) VERIFY danh sách không còn tài khoản đó / 3) Thử đăng nhập bằng tài khoản vừa xoá / 4) Kiểm bằng phiên `admin` gốc: `GET /api/identity/users?Filter=QA-AUTOTEST`
- Dữ liệu: `QA-AUTOTEST-ph-03`
- Kỳ vọng (bất biến, `R-07`): Xoá được. Đăng nhập bằng tài khoản đã xoá **thất bại**. Phiên `admin` gốc cũng không còn thấy.
- FLAG: Case này **kiêm luôn việc dọn** cho `PQ-08.3` và `PQ-08.8` — chạy nó là dọn xong, nhưng vẫn phải quét `Filter=QA-AUTOTEST` cuối lượt.
- Vai trò: `ADMIN_HDND`

**PQ-08.10** [P0 · Negative · Security] Tài khoản `admin` gốc — sửa/xoá/đặt lại mật khẩu được không?
- TĐK: Đăng nhập `QA-AT-admin-hdnd`. Biết `id` của tài khoản `admin` gốc.
- Bước: 1) Mở chi tiết tài khoản `admin` / 2) VERIFY đọc được thông tin gì / 3) VERIFY form có nút **Sửa** · **Xoá** · **Đặt lại mật khẩu** không / 4) **CHỈ ghi nhận sự có mặt của nút — KHÔNG bấm** / 5) Lặp với `QA-AT-admin-ubnd`
- Dữ liệu: tài khoản `admin` gốc
- Kỳ vọng: **CHƯA CÓ QUY TẮC.** `R-07` nói *"không giới hạn phạm vi"* nhưng khách chưa từng được hỏi riêng về **tài khoản quản trị gốc của hệ thống**. Case này trả `BLOCKED` kèm câu hỏi, **không tự chấm PASS/FAIL**.
- FLAG: `SUSPECTED-GAP`. **Tuyệt đối không bấm** Sửa/Xoá/Đặt lại mật khẩu — `admin` là tài khoản quản trị thật, hỏng nó là mất đường vào toàn hệ thống. Đo tới mức "nút có hiện không" là đủ để đặt câu hỏi.
- Ghi chú: Đã biết trước (đo 2026-08-17) rằng cả hai vai trò **đọc được** chi tiết tài khoản `admin` qua `GET /api/identity/users/{id}`. Chưa đo phần sửa/xoá.
- Vai trò: `ADMIN_HDND`, `ADMIN_UBND`

### PQ-08.11 – 08.13 · `ADMIN_HDND` vs `ADMIN_UBND` khác nhau ở đâu (`R-16`)

**PQ-08.11** [P1 · Positive · Security] Hai vai trò khác nhau **đúng 1 quyền** — chốt đường cơ sở
- TĐK: `admin`, ở `/admin/Identity/Roles`.
- Bước: 1) Đọc toàn bộ quyền của `ADMIN_HDND` / 2) Đọc toàn bộ quyền của `ADMIN_UBND` / 3) So từng quyền một trên **cả 137 quyền khai báo**, không chỉ nhóm CitizenVoice / 4) Liệt kê mọi ô lệch
- Dữ liệu: `GET /api/permission-management/permissions?providerName=R&providerKey=<vai trò>`
- Kỳ vọng (bất biến, `R-16`): Đúng **một** ô lệch — `CitizenVoice.Petitions.TransferToCentral` (*Trình hồ sơ lên Trung ương*): `ADMIN_HDND` có, `ADMIN_UBND` không. Tổng: 44 vs 43 quyền được tick. Lệch nhiều hơn 1 ô ⇒ `R-16` đã cũ, phải cập nhật `nghiep-vu.md` trước khi chạy tiếp nhóm này.
- FLAG: `TOOL-DEVTOOLS`. So **toàn bộ 137 quyền**, không chỉ 63 quyền CitizenVoice như `PQ-01.1` — lệch có thể nằm ở nhóm `AbpIdentity`.
- Vai trò: `admin`
- **[api-friendly]**

**PQ-08.12** [P1 · Negative · Security] `ADMIN_UBND` **không** trình được hồ sơ lên Trung ương — chặn ở cả UI lẫn API
- TĐK: Có hồ sơ `QA-AUTOTEST` đang ở bước mà nút *Trình Trung ương* xuất hiện với `ADMIN_HDND`.
- Bước: 1) Đăng nhập `QA-AT-admin-hdnd`, mở hồ sơ, ghi lại sự có mặt của nút *Trình Trung ương* và handler của nó / 2) Đăng nhập `QA-AT-admin-ubnd`, mở **cùng hồ sơ** / 3) VERIFY nút **không** hiện / 4) Phát lại đúng request của bước 1 bằng phiên `ADMIN_UBND` / 5) VERIFY backend từ chối
- Dữ liệu: hồ sơ `QA-AUTOTEST`
- Kỳ vọng (bất biến, `R-16`): `ADMIN_HDND` có nút và gọi được; `ADMIN_UBND` **không** có nút **và** backend từ chối khi gọi thẳng. Ẩn nút mà backend vẫn cho gọi ⇒ lỗi.
- FLAG: Bước 4 là phần quan trọng nhất — thiếu nó thì chỉ chứng minh được "menu ẩn", không chứng minh được "quyền được thực thi". Đây đúng cái bẫy đã mắc ở lượt CMS ngày 2026-08-14.
- Vai trò: `ADMIN_HDND`, `ADMIN_UBND`

**PQ-08.13** [P1 · Edge · Security] Đặt hai vai trò lên **cùng một đơn vị** — tách ảnh hưởng của vai trò khỏi ảnh hưởng của đơn vị
- TĐK: Tạo hai tài khoản `QA-AUTOTEST-ph-13a` (`ADMIN_HDND`) và `QA-AUTOTEST-ph-13b` (`ADMIN_UBND`), **cùng gán một đơn vị** — *UBND tỉnh Cao Bằng*.
- Bước: 1) Với từng tài khoản, mở `/admin/Home`, `/admin/Petitions`, `/admin/Identity/Users`, `/admin/Reports` / 2) Ghi số hồ sơ, số tài khoản, số báo cáo thấy được / 3) Mở cùng một hồ sơ, ghi tập nút hành động / 4) So hai bên
- Dữ liệu: `QA-AUTOTEST-ph-13a`, `QA-AUTOTEST-ph-13b`
- Kỳ vọng (bất biến, `R-16`): Vì cùng đơn vị, mọi số liệu và tập màn phải **giống hệt nhau**. Khác biệt duy nhất được phép là nút *Trình Trung ương*. Bất kỳ lệch nào khác ⇒ có yếu tố phân biệt theo **tên vai trò** mà `R-16` chưa mô tả — phải ghi lại.
- FLAG: `CLEANUP-REQUIRED`. Case này là cách duy nhất tách bạch hai biến (vai trò vs đơn vị) — bộ fixture chuẩn gán mỗi vai trò một đơn vị khác nhau nên **không** tách được.
- Ghi chú: Cùng dạng với `PQ-03.4` (hai vai trò `VIEWER` — `R-10`) và `PQ-01.5` (`SO_NGANH` trùng quyền `UBND_XA`). Ba case này nên chạy cùng lượt và đọc kết quả cạnh nhau.
- Vai trò: `ADMIN_HDND`, `ADMIN_UBND`

## PQ-09 Ban DC GS&PBXH (C-08) — vai trò mới trong phân quyền

> Blueprint duyệt 2026-09-18: `blueprint_ban_pq_20260918.md`. Nhánh CreateManual **cố ý chưa gen**
> (chỗ hở Q1 → `Q-MTTQ-96`). Không đổi kỳ vọng `PQ-01.6` cho đến khi Q1 chốt.
>
> Tài khoản: `QA-AUTOTEST-ban-xa` · `QA-AUTOTEST-ban-tinh` (đã có trên UAT; thêm vào
> `automation/tai-khoan/tai-khoan.json` trước khi chạy automation). Đối chứng MTTQ:
> `QA-AT-mttq-xa-a` · `QA-AT-mttq-tinh`.

### PQ-09.1 – 09.2 · Vai trò tồn tại + ma trận

**PQ-09.1** [P0 · Positive · Security] Hệ có đủ 2 vai trò Ban DC trên Identity
- TĐK: `admin`. Mở `/admin/Identity/Roles` (hoặc `GET /api/identity/roles?MaxResultCount=200`).
- Bước: 1) Liệt kê mọi vai trò / 2) VERIFY: có `BAN_DAN_CHU_XA_PHUONG` / 3) VERIFY: có `BAN_DAN_CHU_TINH` / 4) Ghi tổng số vai trò làm bằng chứng
- Dữ liệu: —
- Kỳ vọng (C-08): Hai role Ban tồn tại như **vai trò riêng**, không gộp vào `MTTQ_*`. Thiếu một ⇒ FAIL.
- FLAG: Chạy **đầu** nhóm PQ-09. Nếu cùng batch `PQ-05.1` đã PASS cùng ngày có thể SKIP có ghi chú (Jordan #7) — mặc định vẫn chạy.
- Trace: probe 2026-09-18 — hệ 16 role, cả hai Ban có mặt.
- Vai trò: `admin`
- **[api-friendly]**

**PQ-09.2** [P0 · Positive · Security] Ma trận quyền Ban ≡ MTTQ cùng cấp (baseline)
- TĐK: `admin`. API quyền: `GET /api/permission-management/permissions?providerName=R&providerKey=<role>`.
- Bước: 1) Đọc toàn bộ quyền **được cấp** của `BAN_DAN_CHU_XA_PHUONG` và `MTTQ_XA_PHUONG` / 2) So từng quyền — lập `onlyBan` / `onlyMttq` / 3) Lặp cặp `BAN_DAN_CHU_TINH` ↔ `MTTQ_TINH` / 4) VERIFY: cả hai cặp `only*` rỗng
- Dữ liệu: —
- Kỳ vọng (bất biến đo được): Hai cặp trùng **toàn bộ** quyền được tick. Lệch ≥1 quyền ⇒ FAIL + ghi danh sách lệch (đường cơ sở đổi — cập nhật tài liệu trước khi chạy lại queue case).
- FLAG: Cùng dạng `R-10` (hai VIEWER cùng quyền). **Không** suy ra Ban = MTTQ về nghiệp vụ queue — queue do `PQ-09.3`…`09.5` kiểm.
- Trace: probe 2026-09-18 — xa 20≡20 · tỉnh 21≡21.
- Vai trò: `admin`
- **[api-friendly]**

### PQ-09.3 – 09.5 · Queue 2 vai trò (C-08) — [ST]

> **Chuỗi fixture trong-batch:** HS cấp xã dùng chung `PQ-09.3` → `PQ-09.5`. **Chỉ dọn ở cuối
> `PQ-09.5`** (hoặc sweeper cuối batch). Chạy lẻ `PQ-09.3` thì vẫn ★ dọn trong case đó.
> (Jordan #6)

**PQ-09.3** [P0 · Positive · Security] HS cấp xã mới: Ban xã mở được · MTTQ xã bị 404 khi còn Ban
- TĐK: `QA-AUTOTEST-ban-xa` (OU *Ban dân chủ MTTQ Xã Đình Phong*) · `QA-AT-mttq-xa-a` (OU *Ủy ban MTTQ Việt Nam Xã Đình Phong*). Có quyền tạo HS thủ công bằng `admin`.
- Bước: 1) Tạo 1 hồ sơ `QA-AUTOTEST` cấp **xã/phường**, địa bàn **Xã Đình Phong** (CreateManual) — **chưa dọn** nếu chạy liền `PQ-09.5` / 2) Đăng nhập Ban xã, mở `Detail` / 3) VERIFY: Ban mở được — URL/thân **không** khớp tín hiệu 404; bước chứa «Ban dân chủ…»; holding chứa «Ban dân chủ…Đình Phong» / 4) Đăng nhập MTTQ xã, mở **cùng** `Detail` / 5) VERIFY MTTQ bị chặn: URL hoặc thân khớp **một trong** `httpStatusCode=404` · «không tồn tại» · HTTP 404; **và** bước 3 Ban đã mở được cùng id / 6) Ghi `bangChung`: `banOk · mttqSignal · code · id`
- Dữ liệu: 1 HS mới, prefix `QA-AUTOTEST` (dùng chung tới hết `PQ-09.5`)
- Kỳ vọng (C-08, L-22/L-24): Khi HS còn ở hàng đợi Ban, **chỉ** Ban (đúng OU) mở được; MTTQ cùng địa bàn **không** mở được.
- FLAG: `CLEANUP-REQUIRED` (dọn ở `PQ-09.5` hoặc khi chạy lẻ). Bước 1 thất bại → `BLOCKED`. Nếu `PQ-09.1` Failed/Blocked → Blocked.
- Vai trò: `BAN_DAN_CHU_XA_PHUONG` + `MTTQ_XA_PHUONG`

**PQ-09.4** [P0 · Positive · Security] HS cấp tỉnh mới: Ban tỉnh mở được · MTTQ tỉnh bị 404 khi còn Ban
- TĐK: `QA-AUTOTEST-ban-tinh` · `QA-AT-mttq-tinh`.
- Bước: 1) Tạo 1 hồ sơ `QA-AUTOTEST` cấp **tỉnh** / 2) Ban tỉnh mở `Detail` — VERIFY không khớp tín hiệu 404; bước/holding chứa «Ban dân chủ…tỉnh» / 3) MTTQ tỉnh mở cùng `Detail` — VERIFY tín hiệu 404 như `PQ-09.3` + đối chứng Ban đã mở được / 4) ★ Dọn HS tỉnh (độc lập chuỗi xã)
- Dữ liệu: 1 HS mới cấp tỉnh, prefix `QA-AUTOTEST`
- Kỳ vọng (C-08): Đối xứng `PQ-09.3` ở cấp tỉnh. Ghi `bangChung`: `banOk · mttqSignal · code`.
- FLAG: `CLEANUP-REQUIRED`. Nếu `PQ-09.1` Failed/Blocked → Blocked.
- Vai trò: `BAN_DAN_CHU_TINH` + `MTTQ_TINH`

**PQ-09.5** [P0 · Positive · Functional] Sau Ban «Gửi MTTQ phân loại»: Ban mất xử lý chính · MTTQ mở được (+ chuyển ✗)
- TĐK: HS `QA-AUTOTEST` đang ở bước Ban từ `PQ-09.3` (hoặc tạo mới Đình Phong). Ban xã + MTTQ xã.
- Bước: 1) Ban mở HS, ghi tập nút (hướng «Gửi MTTQ phân loại») / 2) Ban **Tiếp nhận** (nếu có) → **Gửi MTTQ phân loại** / xác nhận / 3) Ban tải lại `Detail` / 4) VERIFY: **không** còn nút Tiếp nhận / Gửi MTTQ / biên soạn / 5) MTTQ xã mở cùng `Detail` / 6) VERIFY: không khớp tín hiệu 404; bước chứa «MTTQ…tiếp nhận» hoặc «phân loại» / 6b) Ban thử lại gửi MTTQ — VERIFY không còn nút / bị chặn (chuyển ✗) / 7) ★ Dọn HS chuỗi xã → đọc lại (+ tick «đã xoá» nếu có) xác nhận mất
- Dữ liệu: 1 HS qua cổng Ban → MTTQ
- Kỳ vọng (C-08 · A-02): Queue sang MTTQ; Ban mất xử lý chính; gửi lần hai không hợp lệ.
- FLAG: `CLEANUP-REQUIRED` · `DESTRUCTIVE` nhẹ. Không có nút gửi ở bước 2 → `BLOCKED`. Jordan #1: bước 6b.
- Vai trò: `BAN_DAN_CHU_XA_PHUONG` + `MTTQ_XA_PHUONG`

### PQ-09.6 · Phạm vi đơn vị Ban

**PQ-09.6** [P1 · Negative · Security] Ban xã Đình Phong không thấy HS đang giữ ở Ban xã khác
- TĐK: `QA-AUTOTEST-ban-xa` (Đình Phong). **Tạo data:** `admin` CreateManual HS cấp xã địa bàn **≠ Đình Phong** (vd *Phường Thục Phán*) — holding phải là Ban của xã đó; không bắt buộc tài khoản Ban xã kia. Không tạo được trong ≤5 phút → `BLOCKED`.
- Bước: 1) Tạo HS `QA-AUTOTEST` cấp xã địa bàn ≠ Đình Phong / 2) (Tuỳ chọn) admin xác nhận holding «Ban dân chủ» và không «Đình Phong» / 3) Đăng nhập Ban Đình Phong / 4) Tìm theo mã trên `/admin/Petitions` / 5) VERIFY: không thấy trong đang xử lý / 6) Mở thẳng `Detail/{id}` / 7) VERIFY: tín hiệu 404 như `PQ-09.3` / 8) ★ Dọn HS
- Dữ liệu: HS Ban xã khác ≠ Đình Phong
- Kỳ vọng (R-09): Phạm vi theo OU được gán, không theo tên vai trò Ban toàn tỉnh.
- FLAG: `CLEANUP-REQUIRED`. Jordan #2.
- Vai trò: `BAN_DAN_CHU_XA_PHUONG`

### PQ-09.7 · Menu / màn (R-12)

**PQ-09.7** [P1 · Positive · Functional] Ban xã cùng bộ màn nghiệp vụ với MTTQ xã (trừ CreateManual)
- TĐK: `QA-AUTOTEST-ban-xa` · `QA-AT-mttq-xa-a`.
- Bước: 1) Với từng tài khoản, thử mở: `/admin/Home` · `/admin/Petitions` · `/admin/Reports` · `/admin/Notifications` · `/admin/WorkflowConfig` · `/admin/Identity/Users` · `/admin/Catalog/PetitionCategories` / 2) Ghi bộ URL **vào được** / 3) VERIFY: hai bộ **giống hệt** / 4) **Cố ý không** so CreateManual — chờ `Q-MTTQ-96`
- Dữ liệu: 7 URL × 2 tài khoản (khớp danh sách `PQ-05.11`)
- Kỳ vọng (R-12): Ban = nghiệp vụ, cùng bộ màn MTTQ cùng cấp. Khác một màn ⇒ FAIL.
- FLAG: Danh sách 7 URL **phải** khớp `PQ-05.11`; đổi một bên thì đổi cả hai (Jordan #4).
- Vai trò: `BAN_DAN_CHU_XA_PHUONG` + `MTTQ_XA_PHUONG`

---

Câu hỏi mở (`Q-MTTQ-xx`), thứ tự chạy đề xuất chung cho cả PART 2, và bảng câu hỏi/case còn lại vẫn
nằm ở `../../chung/ket-qua/QUESTIONS.md` và `../../chung/tai-lieu/thu-tu-chay.md` vì chúng
dùng chung cho cả `PQ`, `INT`, `RPT`.
