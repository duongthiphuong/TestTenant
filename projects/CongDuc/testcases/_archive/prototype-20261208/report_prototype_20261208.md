# Report 12 mục — CongDuc Prototype gen 2026-12-08

## 1. Requirement Analysis
Prototype artifact Đền Kỳ Cùng: Cổng thông tin (11 artboards), Tiếp nhận công đức (11), Quản trị (0). Bổ sung mock VTB + admin smoke UAT.

## 2. Business Rules
D-05 auto-pay ~3s · D-06 mock · D-08 mặt+CK (UI thêm Hiện vật → ghi lệch) · D-09 phôi · D-12 Đồng Đăng · D-13 TT-04 · D-14 env.

## 3. Scope & Risk
Trong: portal, tra cứu, tin tức, CTV tablet, màn khách, mock. Ngoài: mua vé (archive), CMS Quản trị sâu, % Điều 13.

## 4. Techniques
EP, BVA (hạn chế — thiếu min/max), DT, ST, EG, CL, ET charters.

## 5. Scenarios
Happy / negative / state / security probe / responsive / calculation (tiền trả lại, tổng hiện vật).

## 6. Test Data
Prefix `QA-AUTOTEST`; preset tiền theo UI; voice câu mẫu prototype; không bịa min API.

## 7. Cross-module
CTV CK ↔ màn khách ↔ mock auto-pay/Pay tay/Balance.

## 8. Generated suite
**80 TC** · sheets: Cong-thong-tin 16 · Tra-cuu-CD 7 · Tin-tuc 11 · Tiep-nhan-CTV 27 · Man-hinh-khach 6 · Mock-VTB 10 · Admin-smoke 3.

## 9. Coverage Matrix
| UC | EP | DT | ST | CL | EG | Notes |
|---|---|---|---|---|---|---|
| UC-01 | ✓ | — | — | ✓ | ✓ | BVA amount PENDING Q-P01 |
| UC-02 | ✓ | — | — | — | ✓ | |
| UC-03 | ✓ | — | ✓ | ✓ | — | |
| UC-04 | ✓ | ✓ | ✓ | ✓ | ✓ | |
| UC-05 | ✓ | — | ✓ | — | — | |
| UC-06 | ✓ | — | ✓ | — | ✓ | |
| UC-07 | ✓ | — | — | — | — | smoke |

## 10. Gap Analysis
URL entry CTV/tra cứu/form portal chưa chốt · min/max tiền · điểm Tạm đóng · số ngày đối soát · countdown QR · in phôi · Hiện vật vs D-08 · Quản trị 0 artboard.

## 11. Pending Clarifications
`questions_prototype_20261208.md` Q-P01…Q-P10.

## 12. Final Test Suite Summary
Workbook `testcase_CongDuc.xlsx` cập nhật (**80 TC**); wave1 QR bán vé/công đức online cũ → `ARCHIVE_*`; Report trống lịch sử giữ nguyên. Jordan #2 đã vá TN_CTV_26/27.

---

## Jordan review (/10)

**Điểm: 8.2 / 10** — phủ đúng prototype; PENDING rõ; học wave1 (tách preset, Settings Not test).

| # | Mức | Phát hiện | Đề xuất |
|---|---|---|---|
| 1 | Major | CT_11 / TN_CTV_05 expected còn mở | Giữ PENDING tới PO trả lời — OK |
| 2 | Major | Chưa có case riêng «Tạo lại mã QR» / «Hủy phiếu» trên màn chờ CTV | **Đã sửa** — TN_CTV_26 / TN_CTV_27 |
| 3 | Minor | Tin tức category chỉ 2 đại diện | Đủ P1; ET-TN phủ thêm |
| 4 | Minor | Mobile form công đức field gộp «Họ tên / Tổ chức» khác desktop | Đã có CT_05; có thể thêm CL mobile khi đo UAT |
| 5 | Critical | Không | — |

**QA chọn sửa:** không có phản hồi chọn mục trong phiên gen — **xuất nguyên**; mục #2 để free-test.

## Learnings áp dụng proactive
- Tách preset tiền (không gộp 1 case invalid).
- Settings mock thiếu control → Not test.
- Không bịa BVA min/max.
- Archive sheet cũ, không xóa Report.
