# Blueprint bổ sung sau khi chốt rule — HKG iMeeting

Ngày 2026-10-14 · mode manual · phạm vi **sửa gia tăng case hiện có**, giữ nguyên ID và cột kết quả chạy.

## Nguồn và giới hạn

- Bộ đang dùng: `../testcase_HKG.xlsx` (2.939 case, 28 sheet chức năng).
- Quyết định đã chốt: `../../decisions.md` D-31, D-33, D-36, D-38, D-39; câu còn mở trong `../../pending/README.md` chỉ có Q-HKG-10.
- Các case `Blocked` cũ **không tự đổi thành Passed/Failed** khi rule được chốt. Chỉ cập nhật điều kiện và kỳ vọng; trạng thái cũ là lịch sử đo cũ, phải chạy lại mới có kết quả mới.
- Không sinh ID trùng cho hành vi đã có testcase. Chưa xét các `Blocked` do tài khoản, dữ liệu, dụng cụ, môi trường hoặc tính năng chưa hoạt động.

## Cây phạm vi

```text
HKG — bổ sung rule đã chốt                           ID mới dự kiến: 0
│
├─ UC-01  Rule đã chốt cho case trước đây Blocked(SPEC)  20 ID hiện có
│  ├─ Loại phiên họp: LPH_101/103/109/143/144           5
│  ├─ Phòng họp: PH_123/124                              2
│  └─ Khách mời: KM_15/16/33/34/42/55/64/89/106/115/118/120/128  13
│      Kỳ vọng trong Excel đã được cập nhật bởi quy-chuan.js.
│      Việc còn lại: rà soát câu chữ «ghi nhận» và chạy lại từng ID khi site mở.
│
├─ UC-02  D-38 · Q-HKG-108 — danh sách có thể ủy quyền  70 ID có tham chiếu
│  ├─ [DT] Cùng đơn vị × chưa được mời → hiện            UQ_03 và các case phụ thuộc
│  ├─ [DT] Đã được mời → không hiện                       UQ_04 đổi kỳ vọng
│  ├─ [CL] Mở danh sách / đếm / tìm / chọn                UQ_02, các case dùng PRE_UQ
│  └─ ⚠ Danh sách ĐƠN VỊ ở UQ_05: D-38 nói «tài khoản cùng đơn vị
│     chưa được mời», chưa đủ căn cứ để kết luận đơn vị nào hiện.
│
└─ UC-03  D-39 · Q-HKG-182 — phiếu và trạng thái phiên  28 ID có tham chiếu
   ├─ [ST] Công bố → được chạy phiếu                    PLP_37 và case dùng PRE_37
   ├─ [ST] Kết thúc phiên → phiếu tiếp tục chạy          PLP_56/58
   ├─ [DT] Hủy phiên có phiếu đang chạy → cảnh báo 2 hướng PLP_57
   └─ ⚠ Chạy phiếu của ND1 khi ND1 chưa bắt đầu: D-39 chỉ chốt
      trạng thái PHIÊN, chưa chốt trạng thái NỘI DUNG; giữ ghi nhận.
```

## Ma trận phủ phần thay đổi

| Rule | Positive | Negative/đối chứng | Ghi nhận, không chấm | ID mới |
|---|---|---|---|---:|
| D-31/D-36 đã áp lên Blocked(SPEC) | LPH_101; KM_15/16/34/42/64/120 | LPH_109/143; PH_123; KM_128 | LPH_103/144; PH_124; KM_33/55/89/106/115/118 | 0 |
| D-38 danh sách ủy quyền | UQ_03: người cùng đơn vị chưa được mời có mặt | UQ_04: người đã được mời vắng mặt | UQ_05: dòng đơn vị cần làm rõ | 0 |
| D-39 phiếu trong phiên | PLP_37: phiên Công bố chạy được; PLP_56/58: phiếu tiếp tục | PLP_57: cảnh báo khi hủy, 2 hướng xử lý | PLP_43: ND1 chưa bắt đầu | 0 |

## Phân tích ảnh hưởng và cách sửa sau cổng QA

1. **UC-01:** giữ 20 ID và `Blocked` lịch sử. Chuẩn hóa tên/expected chỉ khi còn câu «chờ Q đã đóng» làm người chạy hiểu sai. Trường không có ngưỡng (KM_33/89/106/115) chỉ ghi số đo; không tạo ngưỡng mới. `KM_55` họ tên toàn số cũng chỉ ghi nhận theo D-31 R-6.
2. **UC-02:** đưa D-38 vào `tc-data/quy-chuan.js`; sửa nguồn `uq.js`, `_w3.js` và case phụ thuộc. `UQ_04` đổi từ mong đợi «người cũng được mời xuất hiện» sang «không xuất hiện»; `UQ_03` giữ đối chứng dương. Không tự chấm `UQ_05` về đơn vị cho tới khi có câu trả lời.
3. **UC-03:** D-39 đã có trong `quy-chuan.js` nhưng `plp-chung.js` còn nói «chờ Q-HKG-182». Thay tiên quyết này; rà `plp-b.js` cho PLP_37/56/57/58. Không biến Q về trạng thái ND1 thành kết luận của D-39.
4. Chỉ sửa ô A–J của ID bị ảnh hưởng trong workbook, giữ nguyên cột K/L và sheet Report. Không chạy lại script xuất toàn bộ workbook (`K-06`). Sau sửa, chạy review Jordan; nếu Jordan có phát hiện thì đánh số và chờ QA chọn trước khi sửa thêm (`H-01`).

## Chỗ cần QA chốt ở blueprint này

1. `UQ_05`: danh sách «có thể ủy quyền» có cho chọn **đơn vị** không, và nếu có thì điều kiện đơn vị hợp lệ là gì? D-38 hiện chỉ chốt **tài khoản**.
2. Chấp nhận giữ `UQ_05` ở dạng ghi nhận/Blocked theo rule đơn vị, để các case cá nhân và phiếu được cập nhật trước?

**Cổng K-05:** chưa chỉnh testcase/workbook trong blueprint này. QA duyệt phạm vi rồi mới sửa các ID nêu trên.

## Phụ lục QA sau review (2026-10-14)

- QA duyệt blueprint ban đầu bằng «ok». Review độc lập H-01 có 4 phát hiện; QA chọn «tất cả trừ UQ_76».
- D-39 ghi rõ phiên Công bố được chạy phiếu kể cả nội dung chưa diễn ra: `PLP_43` và `PLP_64` phải chấm theo rule.
- Tách hướng 2 của popup Hủy phiên thành **ID mới `HKG_PLP_57b`** với phiên/phiếu riêng; `PLP_57` chỉ đo hướng 1. Tổng ID mới trong delta: **1**.
- `PLP_56` kiểm phiếu tiếp tục sau Hủy; sau Xóa chỉ ghi nhận vì D-39 không chốt tác động của Xóa.
- QA tiếp tục duyệt sửa `UQ_76` thành đối chứng âm: người khác đơn vị không được chọn; đồng thời xác nhận không tự ủy quyền, người đã được mời dù chưa xác nhận cũng không nhận ủy quyền. Do đó sửa gia tăng cả `UQ_26`, `UQ_27`, `UQ_29` đang giữ kỳ vọng cũ trái D-38.
- QA duyệt phát hiện review #5: ở `PLP_56`, bước chỉ đọc trạng thái sau Hủy chấm «Đang biểu quyết»; không khẳng định đã đo khả năng gửi biểu quyết.
- QA duyệt phát hiện review #7: `UQ_76` Failed nếu tài khoản khác đơn vị xuất hiện, kể cả dòng bị vô hiệu hóa.
- QA duyệt phát hiện review #6: `UQ_26` (phiên HT), `UQ_27` (trước và sau xác nhận), `UQ_29` thêm đối chứng dương `nguoi_uy_quyen` có mặt; nếu đối chứng không hiện thì Blocked, không chấm vế âm.
