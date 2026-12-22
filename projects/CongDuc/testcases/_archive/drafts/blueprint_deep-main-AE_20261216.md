# Blueprint — Đi sâu màn chức năng chính CongDuc (Batch A–E)

> **Duyệt scope:** QA Phuong «tất cả» 2026-12-16  
> **Mode:** gen-testcase manual · Excel `testcase_CongDuc.xlsx`  
> **Env gen/run:** UAT `denkycung` + mock VTB (D-14) · Prefix data `QA-AUTOTEST-D-`  
> **Không gen:** CTT Navigation/Workflows/Deployment (URL 404 đã log L-116…L-120)

## Mục tiêu độ sâu

Mỗi case mới phải có: bước đánh số rõ · expected quan sát được · data mới `QA-AUTOTEST-D-` · P0–P3 · technique · coverage.  
Ưu tiên: happy tách bước, validate từng field (1 invalid/TC), ST trạng thái, filter/export, confirm hủy, responsive 1366/390 (OBS), AUDIT-BU-PHU khi có quyền.

## Batch A — Lõi công đức

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Quan-ly-cong-duc` | QT_54… | Lọc/ngày, ẩn danh+sao, khóa/duyệt, export, CRUD sửa, double-submit, confirm xóa |
| `Tiep-nhan-CTV` | TN_CTV_45… | TM/CK/HV tách, min tiền, trim, hủy form, in phiếu, điểm đóng |
| `Man-hinh-khach` | KH_14… | Đồng bộ CTV, hết hạn QR, sai số, quay lại chờ, refresh |
| `Tra-cuu-CD` | TCU_16… | Theo mã/SĐT/họ tên, XSS/SQL thăm dò, empty, phân trang |

## Batch B — Thu–chi & quỹ

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Quan-ly-thu` | TCQ_75… | Tạo thu TM/CK, duyệt/khóa, lọc khoảng ngày đảo, export sau lọc |
| `DT-Quan-ly-chi` | TCQ_82… | Phiếu chi + lý do, chứng từ (nếu có), từ chối/hủy, không sửa sau chốt |
| `DT-Quy` | TCQ_89… | Nộp một phần/toàn bộ (bổ sung nếu thiếu), lãi, điều chỉnh, sổ |
| `DT-Doi-soat-ket` | DSK_15… | Khớp / thừa / thiếu, không sửa biên bản cũ |
| `DT-Hom-cong-duc` | HOM_01… | Mở/đóng hòm, kiểm đếm, lệch |

## Batch C — QR & thanh toán

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Cau-hinh-QR-Thanh-toan` | CHVH_25… | Bật/tắt Penny, STK, validate trống, rollback cấu hình |
| `Mock-VTB` | MK_23… | Auto-pay on/off, notify sai chữ ký, trùng transId, Balance CK, cleanup Settings |
| `ARCHIVE_Cong-duc-QR` | CD_33… | Public form → QR → mock pay → trạng thái app (deep ST) |

## Batch D — Hiện vật & điểm TN

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Diem-tiep-nhan` | DTN_19… | CRUD, trạng thái Đang dùng/Tạm ẩn, trùng mã |
| `DT-Cho-nhap-tu-cong-duc` | CNCD_14… | Nhập kho từ CD, từ chối, thiếu loại HV |
| `DT-Kho-hien-vat` | HVK_36… | Xuất/nhập, tồn, lọc |
| `DT-Loai-hien-vat` | LHV_01… | CRUD loại, trùng tên, xóa đang dùng |

## Batch E — Báo cáo / kỳ / STK / bảng vàng

| Sheet | ID mới | Nhóm gap |
|---|---|---|
| `DT-Bang-vang-cong-duc` | QT_68… | Filter tháng, ẩn danh, toggle sao, xuất |
| `DT-Bao-cao-tai-chinh` | BCR_01… | Kỳ, xuất, empty state |
| `DT-Ky-tai-chinh` | KTC_01… | Mở/đóng kỳ, không sửa sau khóa |
| `DT-Tai-khoan-nhan` | TKN_01… | CRUD STK, mặc định nhận, validate số TK |

## Câu hỏi / PENDING (không bịa)

- Ngưỡng min/max tiền, % TT-04 → chỉ khi UI/legal_refs có số; không thì Not test / PENDING.
- Role thủ quỹ vs admin → PENDING Q-04 nếu case AUTHZ.

## Cổng

Scope A–E đã chọn «tất cả». Script: `gen-deep-main-AE-20261216.mjs` → ghi Excel.

## Kết quả gen 2026-12-16

**+102 case** (0 skip). Prefix data `QA-AUTOTEST-D-`.  
Chi tiết số case/sheet: xem output script / tóm tắt chat.
