# Kết quả chạy case — Màn Tổng quan `/admin/Home`

Ngày: 2026-08-17 08:01 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../testcase/testcase.md` · Chạy bởi: `MTTQ/qa/engine/run-cases.js` (chỉ đọc)


> File này **chỉ chứa nhóm này**, do runner sinh và **ghi đè mỗi lượt chạy**. Các nhóm khác
> của cùng runner nằm ở `MTTQ/tongquan/` · `MTTQ/hoso/` · `MTTQ/baocao/`; nhóm `PQ` có bộ riêng
> ở `MTTQ/phanquyen/`. Muốn giữ một lượt làm bằng chứng thì chép sang `RESULT-<ngày>.md`.

**PASS 2 · FAIL 4 · BLOCKED 0** trên tổng 6 case

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `TQ-01.1` | P0 | Data | Thẻ KPI và danh sách trên màn Tổng quan phải cùng một phạm vi (quét TOÀN BỘ tài khoản) | **✗ FAIL** |
| `TQ-01.2` | P0 | Data | Thẻ "Hoàn thành tháng này" đếm được hồ sơ đã hoàn thành trong tháng hiện tại | **✗ FAIL** |
| `TQ-01.3` | P1 | Data | Bộ lọc "Trạng thái" chỉ liệt kê trạng thái hợp lệ của quy trình | ✓ PASS |
| `TQ-01.4` | P0 | Security | Số liệu màn Tổng quan không vượt phạm vi hồ sơ tài khoản được thấy (quét TOÀN BỘ tài khoản) | ✓ PASS |
| `TQ-01.5` | P1 | Data | Biểu đồ "Theo lĩnh vực" khớp bảng khi lọc theo chính lĩnh vực đó | **✗ FAIL** |
| `TQ-01.6` | P1 | Data | Biểu đồ "Số hồ sơ tiếp nhận theo tháng" cộng lại bằng tổng bảng | **✗ FAIL** |

## Case FAIL — chi tiết để log lỗi

### `TQ-01.1` · Thẻ KPI và danh sách trên màn Tổng quan phải cùng một phạm vi (quét TOÀN BỘ tài khoản)

- **Ưu tiên:** P0 · **Loại:** Data
- **Kỳ vọng:** Trên cùng một màn: "Chờ xử lý" = số hồ sơ trạng thái NEW của bảng · "Đang xử lý" = số hồ sơ 4 trạng thái giữa luồng · tổng hai thẻ ≤ tổng bảng
- **Thực tế:** 6/20 tài khoản có số không khớp nhau trên cùng màn: QA-AT-mttq-xa-a → thẻ "Đang xử lý"=2 ≠ bảng lọc 4 trạng thái giữa luồng=0 ; "Chờ+Đang"=2 VƯỢT tổng bảng=0 (+2) | QA-AT-mttq-xa-b → thẻ "Đang xử lý"=35 ≠ bảng lọc 4 trạng thái giữa luồng=0 ; "Chờ+Đang"=35 VƯỢT tổng bảng=0 (+35) | QA-AT-hdnd-xa-a → thẻ "Đang xử lý"=2 ≠ bảng lọc 4 trạng thái giữa luồng=1 ; "Chờ+Đang"=2 VƯỢT tổng bảng=1 (+1) | QA-AT-multirole → thẻ "Đang xử lý"=2 ≠ bảng lọc 4 trạng thái giữa luồng=0 ; "Chờ+Đang"=2 VƯỢT tổng bảng=0 (+2) | QA-AT-mttq-phuong-thuc-phan → thẻ "Đang xử lý"=19 ≠ bảng lọc 4 trạng thái giữa luồng=1 ; "Chờ+Đang"=19 VƯỢT tổng bảng=2 (+17) | QA-AT-hdnd-phuong-thuc-phan → thẻ "Đang xử lý"=18 ≠ bảng lọc 4 trạng thái giữa luồng=2 ; "Chờ+Đang"=18 VƯỢT tổng bảng=4 (+14)
- **Bằng chứng:** `admin: bảng=646 · KPI=1/613 · lọc NEW=1 giữaLuồng=613 · QA-AT-mttq-xa-a: bảng=0 · KPI=0/2 · lọc NEW=0 giữaLuồng=0 · QA-AT-mttq-xa-b: bảng=0 · KPI=0/35 · lọc NEW=0 giữaLuồng=0 · QA-AT-mttq-tinh: bảng=3 · KPI=1/1 · lọc NEW=1 giữaLuồng=1 · QA-AT-hdnd-xa-a: bảng=1 · KPI=0/2 · lọc NEW=0 giữaLuồng=1 · QA-AT-hdnd-tinh: bảng=287 · KPI=0/287 · lọc NEW=0 giữaLuồng=287 · QA-AT-ubnd-xa-a: bảng=1 · KPI=0/1 · lọc NEW=0 giữaLuồng=1 · QA-AT-ubnd-tinh: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-songanh: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-so-congthuong: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-so-giaoduc: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-admin-super: bảng=646 · KPI=1/613 · lọc NEW=1 giữaLuồng=613 · QA-AT-admin-hdnd: bảng=646 · KPI=1/613 · lọc NEW=1 giữaLuồng=613 · QA-AT-admin-ubnd: bảng=646 · KPI=1/613 · lọc NEW=1 giữaLuồng=613 · QA-AT-viewer-tinh: bảng=646 · KPI=1/613 · lọc NEW=1 giữaLuồng=613 · QA-AT-viewer-dv: bảng=1 · KPI=0/1 · lọc NEW=0 giữaLuồng=1 · QA-AT-multirole: bảng=0 · KPI=0/2 · lọc NEW=0 giữaLuồng=0 · QA-AT-mttq-phuong-thuc-phan: bảng=2 · KPI=0/19 · lọc NEW=0 giữaLuồng=1 · QA-AT-hdnd-phuong-thuc-phan: bảng=4 · KPI=0/18 · lọc NEW=0 giữaLuồng=2 · QA-AT-ubnd-phuong-thuc-phan: bảng=11 · KPI=0/11 · lọc NEW=0 giữaLuồng=11`

### `TQ-01.2` · Thẻ "Hoàn thành tháng này" đếm được hồ sơ đã hoàn thành trong tháng hiện tại

- **Ưu tiên:** P0 · **Loại:** Data
- **Kỳ vọng:** Thẻ "Hoàn thành tháng này" ≥ số hồ sơ có ngày TIẾP NHẬN trong tháng 8/2026 và nay đã "Đã xử lý"
- **Thực tế:** 8 tài khoản: admin → thẻ=0 nhưng có 4 hồ sơ hoàn thành trong tháng | QA-AT-mttq-tinh → thẻ=0 nhưng có 1 hồ sơ hoàn thành trong tháng | QA-AT-admin-super → thẻ=0 nhưng có 4 hồ sơ hoàn thành trong tháng | QA-AT-admin-hdnd → thẻ=0 nhưng có 4 hồ sơ hoàn thành trong tháng | QA-AT-admin-ubnd → thẻ=0 nhưng có 4 hồ sơ hoàn thành trong tháng | QA-AT-viewer-tinh → thẻ=0 nhưng có 4 hồ sơ hoàn thành trong tháng | QA-AT-mttq-phuong-thuc-phan → thẻ=0 nhưng có 1 hồ sơ hoàn thành trong tháng | QA-AT-hdnd-phuong-thuc-phan → thẻ=0 nhưng có 2 hồ sơ hoàn thành trong tháng
- **Bằng chứng:** `admin: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 4 (KN-20260817-46BDD466@2026-08-17, KN-20260817-39430FE9@2026-08-17) · QA-AT-mttq-tinh: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 1 (KN-20260817-46BDD466@2026-08-17) · QA-AT-admin-super: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 4 (KN-20260817-46BDD466@2026-08-17, KN-20260817-39430FE9@2026-08-17) · QA-AT-admin-hdnd: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 4 (KN-20260817-46BDD466@2026-08-17, KN-20260817-39430FE9@2026-08-17) · QA-AT-admin-ubnd: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 4 (KN-20260817-46BDD466@2026-08-17, KN-20260817-39430FE9@2026-08-17) · QA-AT-viewer-tinh: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 4 (KN-20260817-46BDD466@2026-08-17, KN-20260817-39430FE9@2026-08-17) · QA-AT-mttq-phuong-thuc-phan: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 1 (KN-20260817-1787B51C@2026-08-17) · QA-AT-hdnd-phuong-thuc-phan: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 2 (KN-20260817-39430FE9@2026-08-17, KN-20260817-A0AA5B6E@2026-08-17)`

### `TQ-01.5` · Biểu đồ "Theo lĩnh vực" khớp bảng khi lọc theo chính lĩnh vực đó

- **Ưu tiên:** P1 · **Loại:** Data
- **Kỳ vọng:** Mỗi cột của biểu đồ "Theo lĩnh vực" = số hồ sơ bảng trả về khi lọc CategoryId tương ứng
- **Thực tế:** 26/84 phép so lệch: QA-AT-mttq-xa-a/"Chưa phân loại" biểu đồ=2 bảng=0 | QA-AT-mttq-xa-b/"Sản xuất nông, lâm nghiệp và x" biểu đồ=11 bảng=0 | QA-AT-mttq-xa-b/"Quy hoạch, đầu tư kết cấu hạ t" biểu đồ=11 bảng=0 | QA-AT-mttq-xa-b/"Quản lý tài nguyên, môi trường" biểu đồ=4 bảng=0
- **Bằng chứng:** `admin: đối chiếu 8 lĩnh vực · QA-AT-mttq-xa-a: đối chiếu 1 lĩnh vực · QA-AT-mttq-xa-b: đối chiếu 8 lĩnh vực · QA-AT-mttq-tinh: đối chiếu 1 lĩnh vực · QA-AT-hdnd-xa-a: đối chiếu 1 lĩnh vực · QA-AT-hdnd-tinh: đối chiếu 8 lĩnh vực · QA-AT-ubnd-xa-a: đối chiếu 1 lĩnh vực · QA-AT-admin-super: đối chiếu 8 lĩnh vực · QA-AT-admin-hdnd: đối chiếu 8 lĩnh vực · QA-AT-admin-ubnd: đối chiếu 8 lĩnh vực · QA-AT-viewer-tinh: đối chiếu 8 lĩnh vực · QA-AT-viewer-dv: đối chiếu 1 lĩnh vực · QA-AT-multirole: đối chiếu 1 lĩnh vực · QA-AT-mttq-phuong-thuc-phan: đối chiếu 8 lĩnh vực · QA-AT-hdnd-phuong-thuc-phan: đối chiếu 8 lĩnh vực · QA-AT-ubnd-phuong-thuc-phan: đối chiếu 6 lĩnh vực`

### `TQ-01.6` · Biểu đồ "Số hồ sơ tiếp nhận theo tháng" cộng lại bằng tổng bảng

- **Ưu tiên:** P1 · **Loại:** Data
- **Kỳ vọng:** Tổng các cột của biểu đồ theo tháng = tổng hồ sơ bảng liệt kê (cùng phạm vi, cùng màn)
- **Thực tế:** 6/20 tài khoản lệch: QA-AT-mttq-xa-a → SUM tháng=2 ≠ bảng=0 | QA-AT-mttq-xa-b → SUM tháng=35 ≠ bảng=0 | QA-AT-hdnd-xa-a → SUM tháng=2 ≠ bảng=1 | QA-AT-multirole → SUM tháng=2 ≠ bảng=0 | QA-AT-mttq-phuong-thuc-phan → SUM tháng=24 ≠ bảng=2 | QA-AT-hdnd-phuong-thuc-phan → SUM tháng=20 ≠ bảng=4
- **Bằng chứng:** `admin: SUM tháng=646 · bảng=646 · QA-AT-mttq-xa-a: SUM tháng=2 · bảng=0 · QA-AT-mttq-xa-b: SUM tháng=35 · bảng=0 · QA-AT-mttq-tinh: SUM tháng=3 · bảng=3 · QA-AT-hdnd-xa-a: SUM tháng=2 · bảng=1 · QA-AT-hdnd-tinh: SUM tháng=287 · bảng=287 · QA-AT-ubnd-xa-a: SUM tháng=1 · bảng=1 · QA-AT-ubnd-tinh: SUM tháng=0 · bảng=0 · QA-AT-songanh: SUM tháng=0 · bảng=0 · QA-AT-so-congthuong: SUM tháng=0 · bảng=0 · QA-AT-so-giaoduc: SUM tháng=0 · bảng=0 · QA-AT-admin-super: SUM tháng=646 · bảng=646 · QA-AT-admin-hdnd: SUM tháng=646 · bảng=646 · QA-AT-admin-ubnd: SUM tháng=646 · bảng=646 · QA-AT-viewer-tinh: SUM tháng=646 · bảng=646 · QA-AT-viewer-dv: SUM tháng=1 · bảng=1 · QA-AT-multirole: SUM tháng=2 · bảng=0 · QA-AT-mttq-phuong-thuc-phan: SUM tháng=24 · bảng=2 · QA-AT-hdnd-phuong-thuc-phan: SUM tháng=20 · bảng=4 · QA-AT-ubnd-phuong-thuc-phan: SUM tháng=11 · bảng=11`


## Case PASS — kèm bằng chứng

| Case | Thực tế | Bằng chứng |
|---|---|---|
| `TQ-01.3` | 20 tài khoản đều chỉ thấy trạng thái hợp lệ | `admin: 8 option (0 lạ) · QA-AT-mttq-xa-a: 8 option (0 lạ) · QA-AT-mttq-xa-b: 8 option (0 lạ) · QA-AT-mttq-tinh: 8 option (0 lạ) · QA-AT-hdnd-xa-a: 8 option (0 lạ) · QA-AT-hdnd-tinh: 8 option (0 lạ) · QA-AT-ubnd-xa-a: 8 option (0 lạ) · QA-AT-ubnd-tinh: 8 option (0 lạ) · QA-AT-songanh: 8 option (0 lạ) · QA-AT-so-congthuong: 8 option (0 lạ) · QA-AT-so-giaoduc: 8 option (0 lạ) · QA-AT-admin-super: 8 option (0 lạ) · QA-AT-admin-hdnd: 8 option (0 lạ) · QA-AT-admin-ubnd: 8 option (0 lạ) · QA-AT-viewer-tinh: 8 option (0 lạ) · QA-AT-viewer-dv: 8 option (0 lạ) · QA-AT-multirole: 8 option (0 lạ) · QA-AT-mttq-phuong-thuc-phan: 8 option (0 lạ) · QA-AT-hdnd-phuong-thuc-phan: 8 option (0 lạ) · QA-AT-ubnd-phuong-thuc-phan: 8 option (0 lạ)` |
| `TQ-01.4` | 20 tài khoản đều đúng phạm vi | `admin: bảng=646 · Processing=646 · Following=0 · QA-AT-mttq-xa-a: bảng=0 · Processing=0 · Following=2 · QA-AT-mttq-xa-b: bảng=0 · Processing=0 · Following=35 · QA-AT-mttq-tinh: bảng=3 · Processing=3 · Following=0 · QA-AT-hdnd-xa-a: bảng=1 · Processing=1 · Following=1 · QA-AT-hdnd-tinh: bảng=287 · Processing=287 · Following=0 · QA-AT-ubnd-xa-a: bảng=1 · Processing=1 · Following=0 · QA-AT-ubnd-tinh: bảng=0 · Processing=0 · Following=0 · QA-AT-songanh: bảng=0 · Processing=0 · Following=0 · QA-AT-so-congthuong: bảng=0 · Processing=0 · Following=0 · QA-AT-so-giaoduc: bảng=0 · Processing=0 · Following=0 · QA-AT-admin-super: bảng=646 · Processing=646 · Following=0 · QA-AT-admin-hdnd: bảng=646 · Processing=646 · Following=0 · QA-AT-admin-ubnd: bảng=646 · Processing=646 · Following=0 · QA-AT-viewer-tinh: bảng=646 · Processing=646 · Following=0 · QA-AT-viewer-dv: bảng=1 · Processing=1 · Following=0 · QA-AT-multirole: bảng=0 · Processing=0 · Following=2 · QA-AT-mttq-phuong-thuc-phan: bảng=2 · Processing=2 · Following=22 · QA-AT-hdnd-phuong-thuc-phan: bảng=4 · Processing=4 · Following=16 · QA-AT-ubnd-phuong-thuc-phan: bảng=11 · Processing=11 · Following=0` |