# Kết quả chạy case — MTTQ Cao Bằng

Ngày: 2026-08-13 04:39 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` (nhóm PUB/INT/RPT) · Chạy bởi: `qa/engine/run-cases.js` (chỉ đọc)


> Nhóm `PQ` (phân quyền) có bộ riêng: `MTTQ/phanquyen/` — kết quả ở `phanquyen/ket-qua/RESULT.md`.

**PASS 2 · FAIL 5 · BLOCKED 2** trên tổng 9 case

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `TQ-01.1` | P0 | Data | Thẻ KPI và danh sách trên màn Tổng quan phải cùng một phạm vi (quét TOÀN BỘ tài khoản) | **✗ FAIL** |
| `TQ-01.2` | P0 | Data | Thẻ "Hoàn thành tháng này" đếm được hồ sơ đã hoàn thành trong tháng hiện tại | **✗ FAIL** |
| `TQ-01.3` | P1 | Data | Bộ lọc "Trạng thái" chỉ liệt kê trạng thái hợp lệ của quy trình | **✗ FAIL** |
| `TQ-01.4` | P0 | Security | Số liệu màn Tổng quan không vượt phạm vi hồ sơ tài khoản được thấy (quét TOÀN BỘ tài khoản) | ✓ PASS |
| `TQ-01.5` | P1 | Data | Biểu đồ "Theo lĩnh vực" khớp bảng khi lọc theo chính lĩnh vực đó | **✗ FAIL** |
| `TQ-01.6` | P1 | Data | Biểu đồ "Số hồ sơ tiếp nhận theo tháng" cộng lại bằng tổng bảng | **✗ FAIL** |
| `INT-03.2` | P0 | Functional | "Chế độ xem" tách đúng hồ sơ đang giữ với hồ sơ đã chuyển đi | ✓ PASS |
| `INT-03.3` | P0 | Data | "Theo dõi" chỉ gom hồ sơ đơn vị ĐÃ TỪNG xử lý, không gom hồ sơ chưa tới lượt | · BLOCKED |
| `INT-05.2` | P0 | Data | Tra cứu bằng mã LUÔN ra; hồ sơ chưa công khai KHÔNG lên trang công khai | · BLOCKED |

## Case FAIL — chi tiết để log lỗi

### `TQ-01.1` · Thẻ KPI và danh sách trên màn Tổng quan phải cùng một phạm vi (quét TOÀN BỘ tài khoản)

- **Ưu tiên:** P0 · **Loại:** Data
- **Kỳ vọng:** Trên cùng một màn: "Chờ xử lý" = số hồ sơ trạng thái NEW của bảng · "Đang xử lý" = số hồ sơ 4 trạng thái giữa luồng · tổng hai thẻ ≤ tổng bảng
- **Thực tế:** 6/18 tài khoản có số không khớp nhau trên cùng màn: QA-AT-mttq-xa-b → thẻ "Đang xử lý"=35 ≠ bảng lọc 4 trạng thái giữa luồng=0 ; "Chờ+Đang"=35 VƯỢT tổng bảng=0 (+35) | QA-AT-mttq-tinh → thẻ "Đang xử lý"=12 ≠ bảng lọc 4 trạng thái giữa luồng=0 ; "Chờ+Đang"=629 VƯỢT tổng bảng=617 (+12) | QA-AT-hdnd-tinh → thẻ "Đang xử lý"=299 ≠ bảng lọc 4 trạng thái giữa luồng=292 ; "Chờ+Đang"=299 VƯỢT tổng bảng=293 (+6) | QA-AT-ubnd-tinh → thẻ "Đang xử lý"=8 ≠ bảng lọc 4 trạng thái giữa luồng=4 ; "Chờ+Đang"=8 VƯỢT tổng bảng=4 (+4) | QA-AT-viewer-tinh → thẻ "Đang xử lý"=12 ≠ bảng lọc 4 trạng thái giữa luồng=0 ; "Chờ+Đang"=629 VƯỢT tổng bảng=617 (+12) | QA-AT-hdnd-phuong-thuc-phan → thẻ "Đang xử lý"=18 ≠ bảng lọc 4 trạng thái giữa luồng=1 ; "Chờ+Đang"=18 VƯỢT tổng bảng=1 (+17)
- **Bằng chứng:** `QA-AT-mttq-xa-a: bảng=2 · KPI=2/0 · lọc NEW=2 giữaLuồng=0 · QA-AT-mttq-xa-b: bảng=0 · KPI=0/35 · lọc NEW=0 giữaLuồng=0 · QA-AT-mttq-tinh: bảng=617 · KPI=617/12 · lọc NEW=617 giữaLuồng=0 · QA-AT-hdnd-xa-a: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-hdnd-tinh: bảng=293 · KPI=0/299 · lọc NEW=0 giữaLuồng=292 · QA-AT-ubnd-xa-a: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-ubnd-tinh: bảng=4 · KPI=0/8 · lọc NEW=0 giữaLuồng=4 · QA-AT-songanh: bảng=1 · KPI=0/1 · lọc NEW=0 giữaLuồng=1 · QA-AT-so-congthuong: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-so-giaoduc: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-viewer-tinh: bảng=617 · KPI=617/12 · lọc NEW=617 giữaLuồng=0 · QA-AT-viewer-dv: bảng=0 · KPI=0/0 · lọc NEW=0 giữaLuồng=0 · QA-AT-multirole: bảng=2 · KPI=2/0 · lọc NEW=2 giữaLuồng=0 · QA-AT-hdnd-phuong-thuc-phan: bảng=1 · KPI=0/18 · lọc NEW=0 giữaLuồng=1 · QA-AT-ubnd-phuong-thuc-phan: bảng=12 · KPI=0/12 · lọc NEW=0 giữaLuồng=12 · (bỏ qua vì dữ liệu trôi: admin, QA-AT-admin-super, QA-AT-mttq-phuong-thuc-phan)`

### `TQ-01.2` · Thẻ "Hoàn thành tháng này" đếm được hồ sơ đã hoàn thành trong tháng hiện tại

- **Ưu tiên:** P0 · **Loại:** Data
- **Kỳ vọng:** Thẻ "Hoàn thành tháng này" ≥ số hồ sơ có ngày TIẾP NHẬN trong tháng 8/2026 và nay đã "Đã xử lý"
- **Thực tế:** 4 tài khoản: admin → thẻ=0 nhưng có 4 hồ sơ hoàn thành trong tháng | QA-AT-hdnd-tinh → thẻ=0 nhưng có 1 hồ sơ hoàn thành trong tháng | QA-AT-admin-super → thẻ=0 nhưng có 4 hồ sơ hoàn thành trong tháng | QA-AT-mttq-phuong-thuc-phan → thẻ=0 nhưng có 3 hồ sơ hoàn thành trong tháng
- **Bằng chứng:** `admin: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 4 (KN-20260812-E96541F5@2026-08-12, KN-20260812-D740EB2C@2026-08-12) · QA-AT-hdnd-tinh: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 1 (KN-20260810-5F4FB554@2026-08-10) · QA-AT-admin-super: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 4 (KN-20260812-E96541F5@2026-08-12, KN-20260812-D740EB2C@2026-08-12) · QA-AT-mttq-phuong-thuc-phan: thẻ=0 · "Đã xử lý" + tiếp nhận trong 8/2026 = 3 (KN-20260812-E96541F5@2026-08-12, KN-20260812-D740EB2C@2026-08-12)`

### `TQ-01.3` · Bộ lọc "Trạng thái" chỉ liệt kê trạng thái hợp lệ của quy trình

- **Ưu tiên:** P1 · **Loại:** Data
- **Kỳ vọng:** Dropdown "Trạng thái" chỉ gồm 8 trạng thái quy trình (NEW, CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS, PUBLIC_DONE, CANCELLED, CENTRAL_FOLLOWING)
- **Thực tế:** 18/18 tài khoản thấy option rác: admin → 107 option lạ, vd "!(()&&!|*|*|"→nhãn "1" ; ""+response.write(9004987*9620313)+"→nhãn "1" ; ""+response.write(9147380*9718691)+"→nhãn "1"
- **Bằng chứng:** `admin: 115 option (107 lạ) · QA-AT-mttq-xa-a: 115 option (107 lạ) · QA-AT-mttq-xa-b: 115 option (107 lạ) · QA-AT-mttq-tinh: 115 option (107 lạ) · QA-AT-hdnd-xa-a: 115 option (107 lạ) · QA-AT-hdnd-tinh: 115 option (107 lạ) · QA-AT-ubnd-xa-a: 115 option (107 lạ) · QA-AT-ubnd-tinh: 115 option (107 lạ) · QA-AT-songanh: 115 option (107 lạ) · QA-AT-so-congthuong: 115 option (107 lạ) · QA-AT-so-giaoduc: 115 option (107 lạ) · QA-AT-admin-super: 115 option (107 lạ) · QA-AT-viewer-tinh: 115 option (107 lạ) · QA-AT-viewer-dv: 115 option (107 lạ) · QA-AT-multirole: 115 option (107 lạ) · QA-AT-mttq-phuong-thuc-phan: 115 option (107 lạ) · QA-AT-hdnd-phuong-thuc-phan: 115 option (107 lạ) · QA-AT-ubnd-phuong-thuc-phan: 115 option (107 lạ)`

### `TQ-01.5` · Biểu đồ "Theo lĩnh vực" khớp bảng khi lọc theo chính lĩnh vực đó

- **Ưu tiên:** P1 · **Loại:** Data
- **Kỳ vọng:** Mỗi cột của biểu đồ "Theo lĩnh vực" = số hồ sơ bảng trả về khi lọc CategoryId tương ứng
- **Thực tế:** 33/66 phép so lệch: QA-AT-mttq-xa-b/"Sản xuất nông, lâm nghiệp và x" biểu đồ=11 bảng=0 | QA-AT-mttq-xa-b/"Quy hoạch, đầu tư kết cấu hạ t" biểu đồ=11 bảng=0 | QA-AT-mttq-xa-b/"Quản lý tài nguyên, môi trường" biểu đồ=4 bảng=0 | QA-AT-mttq-xa-b/"Quản lý, điều hành ngân sách, " biểu đồ=2 bảng=0
- **Bằng chứng:** `admin: đối chiếu 8 lĩnh vực · QA-AT-mttq-xa-a: đối chiếu 1 lĩnh vực · QA-AT-mttq-xa-b: đối chiếu 8 lĩnh vực · QA-AT-mttq-tinh: đối chiếu 3 lĩnh vực · QA-AT-hdnd-tinh: đối chiếu 8 lĩnh vực · QA-AT-ubnd-tinh: đối chiếu 2 lĩnh vực · QA-AT-songanh: đối chiếu 1 lĩnh vực · QA-AT-admin-super: đối chiếu 8 lĩnh vực · QA-AT-viewer-tinh: đối chiếu 3 lĩnh vực · QA-AT-multirole: đối chiếu 1 lĩnh vực · QA-AT-mttq-phuong-thuc-phan: đối chiếu 8 lĩnh vực · QA-AT-hdnd-phuong-thuc-phan: đối chiếu 8 lĩnh vực · QA-AT-ubnd-phuong-thuc-phan: đối chiếu 7 lĩnh vực`

### `TQ-01.6` · Biểu đồ "Số hồ sơ tiếp nhận theo tháng" cộng lại bằng tổng bảng

- **Ưu tiên:** P1 · **Loại:** Data
- **Kỳ vọng:** Tổng các cột của biểu đồ theo tháng = tổng hồ sơ bảng liệt kê (cùng phạm vi, cùng màn)
- **Thực tế:** 7/18 tài khoản lệch: QA-AT-mttq-xa-b → SUM tháng=35 ≠ bảng=0 | QA-AT-mttq-tinh → SUM tháng=631 ≠ bảng=617 | QA-AT-hdnd-tinh → SUM tháng=300 ≠ bảng=293 | QA-AT-ubnd-tinh → SUM tháng=9 ≠ bảng=4 | QA-AT-viewer-tinh → SUM tháng=631 ≠ bảng=617 | QA-AT-mttq-phuong-thuc-phan → SUM tháng=4907 ≠ bảng=4888 | QA-AT-hdnd-phuong-thuc-phan → SUM tháng=18 ≠ bảng=1
- **Bằng chứng:** `admin: SUM tháng=6156 · bảng=6156 · QA-AT-mttq-xa-a: SUM tháng=2 · bảng=2 · QA-AT-mttq-xa-b: SUM tháng=35 · bảng=0 · QA-AT-mttq-tinh: SUM tháng=631 · bảng=617 · QA-AT-hdnd-xa-a: SUM tháng=0 · bảng=0 · QA-AT-hdnd-tinh: SUM tháng=300 · bảng=293 · QA-AT-ubnd-xa-a: SUM tháng=0 · bảng=0 · QA-AT-ubnd-tinh: SUM tháng=9 · bảng=4 · QA-AT-songanh: SUM tháng=1 · bảng=1 · QA-AT-so-congthuong: SUM tháng=0 · bảng=0 · QA-AT-so-giaoduc: SUM tháng=0 · bảng=0 · QA-AT-admin-super: SUM tháng=6156 · bảng=6156 · QA-AT-viewer-tinh: SUM tháng=631 · bảng=617 · QA-AT-viewer-dv: SUM tháng=0 · bảng=0 · QA-AT-multirole: SUM tháng=2 · bảng=2 · QA-AT-mttq-phuong-thuc-phan: SUM tháng=4907 · bảng=4888 · QA-AT-hdnd-phuong-thuc-phan: SUM tháng=18 · bảng=1 · QA-AT-ubnd-phuong-thuc-phan: SUM tháng=12 · bảng=12`


## Case BLOCKED — thiếu tiền điều kiện, KHÔNG kết luận

| Case | Lý do |
|---|---|
| `INT-03.3` | không đơn vị nào có hồ sơ ở chế độ Theo dõi để kiểm |
| `INT-05.2` | chưa có hồ sơ test kèm mã tra cứu — chạy fixture-petitions.js |

> `BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

## Case PASS — kèm bằng chứng

| Case | Thực tế | Bằng chứng |
|---|---|---|
| `TQ-01.4` | 18 tài khoản đều đúng phạm vi | `QA-AT-mttq-xa-a: bảng=2 · Processing=2 · Following=0 · QA-AT-mttq-xa-b: bảng=0 · Processing=0 · Following=35 · QA-AT-mttq-tinh: bảng=617 · Processing=617 · Following=14 · QA-AT-hdnd-xa-a: bảng=0 · Processing=0 · Following=0 · QA-AT-hdnd-tinh: bảng=293 · Processing=293 · Following=7 · QA-AT-ubnd-xa-a: bảng=0 · Processing=0 · Following=0 · QA-AT-ubnd-tinh: bảng=4 · Processing=4 · Following=5 · QA-AT-songanh: bảng=1 · Processing=1 · Following=0 · QA-AT-so-congthuong: bảng=0 · Processing=0 · Following=0 · QA-AT-so-giaoduc: bảng=0 · Processing=0 · Following=0 · QA-AT-admin-super: bảng=6156 · Processing=6156 · Following=0 · QA-AT-viewer-tinh: bảng=617 · Processing=617 · Following=14 · QA-AT-viewer-dv: bảng=0 · Processing=0 · Following=0 · QA-AT-multirole: bảng=2 · Processing=2 · Following=0 · QA-AT-mttq-phuong-thuc-phan: bảng=4888 · Processing=4888 · Following=19 · QA-AT-hdnd-phuong-thuc-phan: bảng=1 · Processing=1 · Following=17 · QA-AT-ubnd-phuong-thuc-phan: bảng=12 · Processing=12 · Following=0` |
| `INT-03.2` | hai tập tách bạch | `Processing=NaN · Following=NaN · giao nhau=0` |