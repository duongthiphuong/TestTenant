# Lịch gen ELearning — chia nửa tổng 1077

QA 24/12: «tổng vào chia nửa cho hôm nay trước 1 nửa».  
Tổng case mới dự kiến **1077** (L1 309 + L2 768). Nửa = 538,5. Cắt theo **hết màn**, không cắt giữa form.

Case cũ **1957** giữ nguyên.

## Hôm nay — nửa đầu · 535 case

Hết L1 (309) rồi các màn L2: Tổng quan, Hồ sơ TT, Kế hoạch, Chỉ tiêu, Khảo sát, Dữ liệu cá nhân, Kinh phí.

| Khối | Case |
|---|---|
| L1 Tổ chức lớp (12 màn) | 309 |
| LMTQ Tổng quan | 12 |
| LMHS Hồ sơ TT | 52 |
| LMKH Kế hoạch | 50 |
| LMCTI Chỉ tiêu | 16 |
| LMKS Khảo sát | 40 |
| LMPR Dữ liệu cá nhân | 14 |
| LMKP Kinh phí | 42 |
| **Cộng hôm nay** | **535** |

535 sát nửa 538,5; thêm Hỗ trợ (24) sẽ thành 559.

## Mai — nửa sau · 542 case

Hỗ trợ, CS3, CS6, minh chứng, báo cáo, chỉ số, giải trình, thẩm định, thông báo, liên xã, tự học, kho, học liệu TT, 11 màn Sở, 2 portal, route công khai.

## Trạng thái

Đã gen **535** case nửa đầu vào `live-bo-sung/.draft_live_nua1.json`. Jordan chấm **6/10** — 4 Critical · 22 Major · 8 Minor. QA chọn sửa **tất cả** `#1..#34`. Đã áp dụng vào nguồn `tc-data/` và regen nháp. QA 30/12/2026 yêu cầu xuất sheet: **535** case đã vào `testcase_ELearning.xlsx` trên 19 sheet `LM - … live`. MISSING-01…07 chưa thêm ID.

Nửa sau: QA duyệt `ok cả 3` ngày 30/12/2026. Đã gen **542** case vào `live-bo-sung/.draft_live_nua2.json`. Jordan chấm **6/10** — 6 Critical · 26 Major · 6 Minor. QA chọn sửa **tất cả** `#1..#38`; `#39..#42` giữ chờ QA cấp ID. QA 30/12/2026 chốt xuất: **542** case đã vào `testcase_ELearning.xlsx` trên 28 sheet `LM - … live`.

