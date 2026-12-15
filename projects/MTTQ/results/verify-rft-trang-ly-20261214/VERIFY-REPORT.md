# Verify RFT — bugs assign Trang Ly

- Query: 1a7f1167-e315-491d-ad01-f40904839f03
- UAT: https://ubmattran-caobang.ddns.net
- Thời điểm: 2026-12-14T04:10:59.016Z → 2026-12-14T04:26:23.078Z

| ADO | Case | Verdict | Ghi chú |
|---|---|---|---|
| #9167 | UI-COORD-SEARCH | **STILL_FAIL** | Keyword không tồn tại vẫn hiện 189 đơn vị |
| #9191 | UI-NEWS-SEARCH | **FIXED** | Tìm gần đúng «tin» có kết quả |
| #9199 | TC_IMP_094 | **FIXED** | Thông báo rõ vượt dung lượng, không sang trang 400 |
| #9200 | TC_IMP_702 | **STILL_FAIL** | Không còn câu Thiếu ĐVXL chính, nhưng vẫn lỗi 1/không lưu: «Tình trạng không khớp cấp đơn vị thụ lý». Mong muốn tạo HS chưa đạt. |
| #9201 | TC_IMP_557 | **FIXED** | Không còn lỗi chung; có phản hồi rõ trên màn xem trước |
| #9202 | TC_IMP_090 | **FIXED** | Không còn câu File contains corrupted data. |
| #9203 | INT04_0000035 | **BLOCKED** | Chưa đo xong hoàn thành phối hợp 25% trong lượt này. Cần runner int-02 INT04_0000035 (Ban dân chủ MTTQ tỉnh, mức 25%). |
| #9204 | TC_IMP_794 | **FIXED** | Lưu được: Đã lưu 1000 hồ sơ. Bỏ qua 0 dòng lỗi. |
| #9206 | TC_IMP_677 | **STILL_FAIL** | Vẫn từ chối nhưng chưa nêu tên «Sở Tài chính Cao Bằng». Alert: Tổng 1 dòng — hợp lệ 0 — lỗi 1 Dòng lỗi Tải Excel lỗi Tải file Excel các dòng lỗi, có thêm cột Ghi chú lỗi ở cuối. Sửa theo ghi chú rồi tải lại file này để nhập tiếp. 1	Lỗi Xã/Phường thụ lý phải là Ủy ban MTTQ (không dùn |
| #9208 | TRANSFER-DELETED | **FIXED** | Thông báo nghiệp vụ hồ sơ đã xóa |
| #9210 | TC_IMP_793 | **FIXED** | Lưu được: Đã lưu 999 hồ sơ. Bỏ qua 0 dòng lỗi. |
| #9212 | TC_IMP_669 | **FIXED** | NEW được nhận và lưu được, không lỗi tiếng Anh |
| #9213 | TC_IMP_799 | **FIXED** | Từ chối 10000 dòng bằng tiếng Việt theo giới hạn 1000 |
| #9215 | TC_IMP_345 | **FIXED** | Từ chối vì ngày nộp kết quả < ngày tiếp nhận |

## Tổng

```json
{
  "STILL_FAIL": 3,
  "FIXED": 10,
  "BLOCKED": 1
}
```