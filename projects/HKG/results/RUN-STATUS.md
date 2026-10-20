# HKG — Sổ trạng thái chạy hiện tại

Đối chiếu: 2026-10-20T10:13:25.200Z. Không chạy test mới. URL của kết quả nguồn: https://hopkhonggiay.ddns.net; phiên bản, thời điểm thực thi và alias theo fingerprint từng nguồn.
Phạm vi: 2940 ID iMeeting trong testcase_HKG.xlsx; bộ UI cũ lưu trữ không cộng vào đây.

## Tra cứu thống nhất

Khi hỏi “còn case nào chưa run”, đọc file này và RUN-STATUS.csv/JSON hoặc sheet “Sổ trạng thái run”. Không đếm ô K trống, không cộng lô trùng ID, không dùng số trong note cũ làm hiện trạng.

| Phân loại | Số ID |
|---|---:|
| Đã có kết quả trong workbook/nguồn chốt | 2186 |
| Kết quả bị hủy, cần đo lại | 50 |
| Chưa có kết quả thực thi | 198 |
| Chưa xác minh được kết quả cá nhân | 421 |
| Đã có ghi nhận lịch sử, chưa xác minh đủ artifact | 85 |

HAS_RESULT gồm cả FAIL/BLOCKED/OBSERVED/RECORDED, không đồng nghĩa hoàn tất mọi bước. HISTORICAL chứng minh có ghi nhận, chưa chứng minh artifact còn đủ; không tự chuyển thành PASS. INVALIDATED không dùng verdict cũ. UNCONFIRMED không khẳng định chưa từng chạy.

## Kết quả đã ghi trong workbook/nguồn chốt

- PASS: 1129
- OBSERVED: 55
- FAIL: 232
- BLOCKED: 623
- RECORDED: 147

## Hàng đợi dừng 16/10

Không coi trạng thái FINISHED của tiến trình là mọi case đã PASS. Đối chiếu từng ID trong STATE.json với kết quả chốt; có 61 ID chưa có kết quả hợp lệ trong hàng đợi ngày 16/10 (PLP 9, QTP 30, SDC 22) và PLP_09/11/13 BLOCKED sau lần sửa selector cuối. Các ID này trùng phạm vi sổ, không cộng riêng.
SDC_28–42 cần kiểm đúng form Thêm mới. TSP_135 cần phân tích ảnh hưởng D-43. Security/tải lớn vẫn theo cổng cho phép, GME_109 thiếu hộp thư; TLT_52 chưa seed hạn thành công.

## Cập nhật sau lượt chạy

Chạy `node projects/HKG/sync-run-status.js` sau khi kết quả mới đã được ghi vào K/L và Report hoặc nguồn chốt. Script đối chiếu đủ 2.940 ID, giữ nguyên testcase, giữ kết quả bị hủy và ghi nhận lịch sử riêng. Nguồn chuẩn hóa của lô 15–16/10: RUN-SYNC.json và FINAL-SUMMARY.json; khi có lượt mới ngoài lô này cần cập nhật nguồn chốt tương ứng trước khi đồng bộ, không dùng snapshot cũ ghi đè kết quả mới.

## Thu hoạch tri thức

- Nghiệp vụ mới: không có.
- Kết luận không phải bug mới: không có.
- Câu hỏi nghiệp vụ mới: không có.
- Trạng thái defect mới: không có; không tạo ticket.
- Bài học: dùng một ID một trạng thái hồ sơ, tách đã ghi nhận khỏi đủ bằng chứng và cần chạy lại.
- Hiện trạng: đã lưu sổ tra cứu chung và sheet Excel; không đổi môi trường/fixture.

[Từng ID CSV](RUN-STATUS.csv) · [Dữ liệu JSON](RUN-STATUS.json) · [Báo cáo dừng](resume-20261016/BATCH-REPORT.md)


## Đối soát QA mới nhất

[Quyết định D-72 và kết quả hiện tại](closeout-current-20261020/REPORT.md) · [Việc còn lại](../pending/qa50-tiep-tuc-20261020.md). Snapshot 15–16/10 chỉ là nguồn lịch sử; workbook có liên kết sổ hiện tại được ưu tiên dù nhãn verdict trùng snapshot.