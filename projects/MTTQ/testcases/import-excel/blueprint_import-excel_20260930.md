# Blueprint — Import Excel

Phạm vi đợt này: bổ sung case cho chức năng Nhập hồ sơ từ Excel.
Không viết lại LN_255–258 (bỏ qua Ban DC) và không sửa INT-05.4.

Nguồn: checklist `docs/TEST_CHECKLIST_V4.md` nhóm 4, chữ trên màn `/admin/Petitions/Import`
(«Chỉ nhận .xlsx, tối đa 200 MB»), header file mẫu tải từ nút «Tải mẫu Excel».

```
FEATURE: Import Excel          prefix IMP          17 TC
│
├─ UC-01  Tải mẫu ............................................... 2
│  ├─ [CL]  File .xlsx, 3 sheet, 20 cột                  IMP_01  High
│  └─ [CL]  Nhãn «tối đa 200 MB» (không upload 200 MB)   IMP_02  Medium
├─ UC-02  Xem trước dòng hợp lệ ................................. 1
│  └─ [EP]  Xã Thục Phán + nguồn TXCT                    IMP_03  High
├─ UC-03  Lưu hồ sơ ............................................. 6
│  ├─ [ST]  Lưu + Đồng ý                                 IMP_04  High
│  ├─ [EP]  Tiếng Việt có dấu                            IMP_05  High
│  ├─ [BVA] Nội dung 501 ký tự (>500 trong checklist)    IMP_06  Medium
│  ├─ [EP]  Đề xuất tách khỏi nội dung                   IMP_07  High
│  ├─ [EP]  SĐT giữ số 0 đầu                             IMP_08  Medium
│  ├─ [ST]  Đã giải quyết tại xã/phường                 IMP_09  High
│  └─ [CL]  Dấu vết import trên lịch sử                 IMP_16  Medium
├─ UC-04  Dòng không hợp lệ ..................................... 4
│  ├─ [EP]  Xã ngoài DanhMuc                             IMP_10  High
│  ├─ [DT]  1 đúng + 1 xã sai                            IMP_11  High
│  ├─ [EG]  File .txt                                    IMP_12  Medium
│  └─ [EG]  Chỉ header                                   IMP_13  Medium
├─ UC-05  Không lưu ............................................. 2
│  ├─ [ST]  Xem trước rồi không Lưu                      IMP_14  Medium
│  └─ [CL]  Xóa dòng trên lưới rồi lưu                   IMP_15  Medium
└─ UC-06  Import bỏ qua Ban dân chủ (STT 19) .................... 1
   └─ [ST]  Không qua «Ban dân chủ giám sát và phản biện xã hội»  IMP_17  High

⚠ CHỖ HỞ
   Q1  Cột nào là bắt buộc — UI không liệt kê. Chưa sinh case «bỏ trống từng cột».
   Q2  Mã trạng thái nội bộ khi «Đã giải quyết» — chấm theo nghĩa đã giải quyết, ghi mã thực tế.
   ○   Không upload file 200 MB / 201 MB.
```
