# TQ — Màn Tổng quan `/admin/Home` (menu gọi là "Quản trị")

Nguồn chuẩn của nhóm `TQ`. Chuyển ra từ `../../testcase/CASE-LIST-pub-int-rpt.md §TQ` ngày
2026-08-13 — bên đó nay chỉ còn con trỏ.

Viết 2026-08-13 sau lượt kiểm số liệu dashboard trên **toàn bộ tài khoản**.
Code: `../../qa/engine/cases-tq.js` · tầng đo: `../../qa/engine/lib/tong-quan.js` ·
kết quả: `../ket-qua/RESULT-20260813.md`.
Cấu trúc màn và các bẫy đo: `../tai-lieu/man-hinh-tong-quan.md`.

Cấu trúc màn (xác nhận 2026-08-13): 4 thẻ KPI (`Chờ xử lý` · `Đang xử lý` · `Quá hạn` ·
`Hoàn thành tháng này`) · widget `Hồ sơ quá hạn / sắp đến hạn` (4 dòng) · 2 biểu đồ
(`Số hồ sơ tiếp nhận theo tháng` · `Theo lĩnh vực`, chỉ top 8) · bảng 10 dòng/trang kèm bộ lọc
`Filter` `CategoryId` `AreaWardId` `Status` `AssignedOrganizationUnitId` `HandlingLevel` `FromDate` `ToDate`.

> ⚠ **Màn này render ở SERVER** — khác `/admin/Petitions` (đã chuyển sang JS + `/api/app/petition`).
> Mọi con số nằm sẵn trong HTML, đọc thẳng HTML là hợp lệ. Xem chú thích đầu `lib/tong-quan.js`.

> ⚠ **Đặc tả KHÔNG định nghĩa 4 thẻ KPI** (`docs/` chỉ mô tả dashboard **công khai**) → `Q-MTTQ-55`.
> Vì vậy nhóm TQ chỉ chấm bằng **nhất quán nội bộ** (số này khớp số kia trên chính màn đó) và
> **bất biến logic**, không suy diễn ý đồ thiết kế.

> ⚠ **Chạy trên `admin` là KHÔNG đủ.** `admin` có `Following=0` nên hai phạm vi trùng nhau và lỗi
> `TQ-01.1` **biến mất**. Phải quét tài khoản vai trò thật. Đây là bài học của lượt 2026-08-13.

**TQ-01.1** [P0 · Negative · Data] Thẻ KPI và bảng trên cùng màn phải cùng một phạm vi
- TĐK: Mọi tài khoản mở được `/admin/Home`. Cùng bản chất với `INT-03.1` nhưng ở màn Tổng quan.
- Bước: 1) Đọc 4 thẻ KPI / 2) Đếm tổng bảng: `(số trang − 1) × 10 + số dòng trang cuối` / 3) Lọc `Status=NEW`, đếm lại / 4) Lặp cho 4 trạng thái giữa luồng (`CLASSIFIED_MTTQ` `CLASSIFIED_HDND` `ASSIGNED_UBND` `IN_PROGRESS`) / 5) Đọc lại 4 thẻ — đổi thì `BLOCKED` (dữ liệu trôi) / 6) VERIFY: `Chờ xử lý` = đếm `NEW` / 7) VERIFY: `Đang xử lý` = tổng 4 trạng thái giữa luồng / 8) VERIFY: `Chờ + Đang ≤` tổng bảng
- Dữ liệu: toàn bộ tài khoản fixture + `admin`
- Kỳ vọng (bất biến): Khớp tuyệt đối. Thẻ đếm nhiều hơn danh sách ngay dưới nó = lỗi, kể cả lệch 1 — người dùng không tra ra được hồ sơ mà thẻ đang đếm.
- FLAG: `VERIFIED-20260813` — **FAIL** 7/18 tài khoản.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.2** [P0 · Negative · Data] Thẻ "Hoàn thành tháng này" đếm được hồ sơ hoàn thành trong tháng
- TĐK: Có ≥1 hồ sơ **tiếp nhận trong tháng hiện tại** và nay ở trạng thái `PUBLIC_DONE`.
- Bước: 1) Đọc thẻ `Hoàn thành tháng này` / 2) Lọc `Status=PUBLIC_DONE&FromDate=<ngày 1 tháng này>`, đếm / 3) VERIFY: thẻ ≥ số đếm được
- Dữ liệu: `FromDate` = ngày 1 tháng hiện tại
- Kỳ vọng (bất biến — **không cần đặc tả**): hồ sơ tiếp nhận trong tháng này mà nay đã "Đã xử lý" thì thời điểm hoàn thành nằm giữa ngày tiếp nhận và hôm nay, tức **trong tháng này**. Vậy số đó là **cận dưới** của thẻ. Thẻ nhỏ hơn cận dưới = sai.
- FLAG: `VERIFIED-20260813` — **FAIL**, thẻ = 0 ở mọi tài khoản.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.3** [P1 · Negative · Data] Bộ lọc "Trạng thái" chỉ liệt kê trạng thái hợp lệ
- TĐK: Mở `/admin/Home`.
- Bước: 1) Đọc mọi `<option>` của `<select name="Status">` / 2) VERIFY: mọi giá trị thuộc 8 mã quy trình (`NEW` `CLASSIFIED_MTTQ` `CLASSIFIED_HDND` `ASSIGNED_UBND` `IN_PROGRESS` `PUBLIC_DONE` `CANCELLED` `CENTRAL_FOLLOWING`) / 3) Đối chiếu nguồn: `/admin/Catalog/StatusConfigs`
- Dữ liệu: —
- Kỳ vọng: Dropdown chỉ có 8 trạng thái quy trình. Option lạ = danh mục trạng thái đã nhiễm dữ liệu rác.
- FLAG: `VERIFIED-20260813` — **FAIL** 18/18 tài khoản, 107 option rác. Cùng dropdown ở `/admin/Petitions`.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.4** [P0 · Negative · Security] Số liệu không vượt phạm vi hồ sơ tài khoản được thấy
- TĐK: Mọi tài khoản fixture.
- Bước: 1) Đếm tổng bảng màn Tổng quan / 2) Gọi `/api/app/petition` với `accessMode=Processing` và `Following`, lấy `totalCount` / 3) VERIFY: tổng bảng = `Processing` / 4) VERIFY: không thẻ nào > `Processing + Following`
- Dữ liệu: toàn bộ tài khoản fixture + `admin`
- Kỳ vọng: Màn Tổng quan không để lộ số hồ sơ ngoài phạm vi tài khoản.
- FLAG: `VERIFIED-20260813` — **PASS** 18/18. Không rò rỉ phạm vi; lỗi `TQ-01.1` là **lệch phạm vi nội bộ**, không phải lộ dữ liệu.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.5** [P1 · Negative · Data] Biểu đồ "Theo lĩnh vực" khớp bảng khi lọc theo chính lĩnh vực đó
- TĐK: Tài khoản có ≥1 lĩnh vực trên biểu đồ.
- Bước: 1) Đọc từng cột (tên + số) / 2) Ánh xạ tên → `CategoryId` từ dropdown cùng màn / 3) Lọc `CategoryId`, đếm tổng bảng / 4) VERIFY: hai số bằng nhau
- Dữ liệu: top 8 lĩnh vực hiển thị
- Kỳ vọng: Biểu đồ và bảng cùng màn phải cùng nguồn số liệu.
- FLAG: `VERIFIED-20260813` — **FAIL** 33/66 phép so. Cùng nguyên nhân gốc với `TQ-01.1`.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.6** [P1 · Negative · Data] Biểu đồ theo tháng cộng lại bằng tổng bảng
- TĐK: Tài khoản có biểu đồ theo tháng.
- Bước: 1) Cộng tổng các cột / 2) Đếm tổng bảng / 3) Đọc lại KPI — đổi thì `BLOCKED` / 4) VERIFY: hai số bằng nhau
- Dữ liệu: 6 tháng gần nhất
- Kỳ vọng: Biểu đồ và bảng cùng màn phải cùng phạm vi.
- FLAG: `VERIFIED-20260813` — **FAIL** 7/18 tài khoản. Cùng nguyên nhân gốc với `TQ-01.1`.
- Vai trò: mọi vai trò nghiệp vụ

**TQ đề xuất — chưa viết code** (bài học lượt 2026-08-13, xem `../ket-qua/LESSONS.md`):
`TQ-01.7` widget "Hồ sơ quá hạn / sắp đến hạn" — thứ tự ưu tiên và tiêu chí chọn 4 dòng ·
`TQ-01.8` biểu đồ "Theo lĩnh vực" chỉ hiện top 8/17 mà không ghi nhãn "top 8" ·
`TQ-01.9` nhãn "Số hồ sơ **tiếp nhận** theo tháng" nhưng `FromDate/ToDate` lọc theo ngày **tạo bản ghi**
(hồ sơ nhập ngày 10/8 với `slaDueAt` 21/5 rơi vào cột T8) — nhãn hay phép lọc sai? ·
`TQ-01.10` ô `Màu` của danh mục trạng thái đổ thẳng vào `style="background:..."` — cần case kiểm giá trị hợp lệ.

---

## Đối chiếu case ↔ code ↔ lỗi

| Case | Có code | Kết quả 13/8 | Lỗi |
|---|---|---|---|
| `TQ-01.1` | ✓ `cases-tq.js` | FAIL 7/18 tài khoản | `L-15` |
| `TQ-01.2` | ✓ | FAIL, thẻ = 0 mọi tài khoản | `L-16` |
| `TQ-01.3` | ✓ | FAIL 18/18, 107 option rác | `L-17` |
| `TQ-01.4` | ✓ | PASS 18/18 | — |
| `TQ-01.5` | ✓ | FAIL 33/66 phép so | `L-15` |
| `TQ-01.6` | ✓ | FAIL 7/18 tài khoản | `L-15` |
| `TQ-01.7`…`TQ-01.10` | ✗ | chưa chạy | — |

**6 case có code · 4 case chỉ có kịch bản.** Viết kịch bản xong không có nghĩa đã tự động hoá —
4 case cuối phải test tay theo đúng mô tả ở trên.
