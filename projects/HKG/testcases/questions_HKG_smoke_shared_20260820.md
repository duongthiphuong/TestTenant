# Câu hỏi / chỗ hở — HKG Smoke Shared

Ảnh hưởng tới bộ `HKG_SM_01`…`58` · 2026-08-20 · cập nhật QA review 2026-08-21

| Q | Nguồn | Ảnh hưởng TC | Cần ai | Ghi chú |
|---|---|---|---|---|
| Q1 | Q-HKG-01 tài khoản | **Chặn chạy** toàn bộ | QA (`account.md`) | Chưa có file → mọi run = Blocked |
| Q2 | D-13 OTP | HKG_SM_03 | đã chốt | Có ô/mã là đủ; không bắt 4\|6 |
| Q3 | D-12 Công bố = Công khai | HKG_SM_35, SM_36, ET-04 | đã chốt | Ghi text UI thật; không Fail oan |
| Q4 | D-04 tích hợp Meeting | HKG_SM_27, SM_18 (một phần) | Dev | Blocked nếu chưa có chức năng |
| Q5 | D-08 badge phiên | HKG_SM_08 | đã chốt | Assert `Đang diễn ra` |
| Q6 | D-07 scope mobile | HKG_SM_42 chỉ Web; UC-14 Web | đã chốt | CRUD phiên / lên lịch không bắt trên APK |
| Q7 | D-10 trạng thái phiếu | HKG_SM_24 | đã chốt | Bộ 5 Desktop cho cả mobile |
| Q8 | D-17 «chưa ưu tiên» | — | đã chốt | **Không** trong bộ smoke |
| Q9 | Thời gian bắt đầu quá khứ | HKG_SM_58 | PO (tuỳ) | Chưa chốt cấm/cho phép — case chỉ quan sát, không Fail oan |

**Bổ sung 2026-08-21:** SM_46–49 · SM_50–52 · siết SM_38 · **SM_53–58** (lên lịch ngày/giờ Web).

Số TC: **58**. Blocked đến khi có account: **toàn bộ**.
