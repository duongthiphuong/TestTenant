# Phần 5 · Ma trận phủ — Nhập từ Excel · ELearning

- Ngày ghi: 30/12/2026
- 292 kịch bản Phần 2 = 292 case mới. Case cũ giữ ID, đã sửa tại nguồn.
- Không xuất `testcase_ELearning.xlsx`. Chờ Jordan.

## Case mới theo sheet

| Sheet | Prefix | Số case | ID |
|---|---|---|---|
| HVW Nhập Excel web TT | HVW | 119 | HVW_01–HVW_119 |
| HVT Nhập Excel web thôn | HVT | 6 | HVT_01–HVT_06 |
| HVA Nhập Excel app TT | HVA | 115 | HVA_01–HVA_115 |
| HVAT Nhập Excel app thôn | HVAT | 2 | HVAT_01–HVAT_02 |
| TKN Nhập Excel tài khoản | TKN | 50 | TKN_01–TKN_50 |

Prefix HVW / HVT / HVA / HVAT / TKN chưa có trong `tc-data` và workbook. Không dùng `TK` (tránh đụng nghĩa tài khoản chung).

## Phủ nhóm A–N

| Nhóm | HVW | HVT | HVA | HVAT | TKN | Case cũ giữ |
|---|---|---|---|---|---|---|
| A mẫu W0 | HVW_01–03 | HVT_01 | HVA_01–03 | — | TKN_01–02 | HVHS_09 tiên quyết mẫu |
| B cấu trúc tệp | HVW_04–34 | — | HVA_04–34 | — | TKN_03–14 | HVHS_12; UIWBP_05 |
| C bắt buộc | HVW_35–43 | HVT_02 | HVA_35–43 | — | TKN_15–19 | HVHS_11, HVHS_13 |
| D validate ô | HVW_44–60 | — | HVA_44–60 | — | TKN_20–23 | — |
| E ngày / năm | HVW_61–70 | — | HVA_61–68 | — | N/A (W0 thấy cột ngày thì bổ sung) | HVHS_16 |
| F danh mục | HVW_71–80 | — | HVA_69–78 | — | TKN_24–27 | — |
| G đa giá trị | N/A học viên | — | N/A | — | TKN_28 | — |
| H happy / điều kiện | HVW_81–86 | — | HVA_79–86 | HVAT_01 | TKN_29–32 | HVHS_09, HVHS_14–17, HVHS_19, HVHST_02 |
| I kết quả / trùng | HVW_87–104 | HVT_03–05 | HVA_87–100 | — | TKN_33–41 | HVHS_10, UITHV_32–44, HVHST_06 |
| L quy mô | HVW_105–107 | — | HVA_101–103 | — | TKN_42–43 | UITHV_42 giữ; ⚠0 dòng: Blocked đến khi có ngưỡng |
| M quyền / security | HVW_108–116 | HVT_06 | HVA_104–112 | HVAT_02 | TKN_44–49 | HVHST_05, UIWBP_05 |
| N UI | HVW_117–119 | — | HVA_113–115 | — | TKN_50 | — |

## Spec / câu Phần 1 → phủ

| Câu | Cách chấm | Phủ | Mức |
|---|---|---|---|
| 1 nút web | D-12 Blocked Spec mismatch | Mọi case web; HVHS_09–11, HVHST_02 | Covered |
| 2 mẫu / cột | D-31; cột: quan sát | A01 từng luồng | Covered |
| 3 định dạng | xlsx đề xuất; xls/CSV [CHỐT]; thực thi D-29 | B01–B07, D15–D17, TK B, M09 | Covered |
| 4 dung lượng | quan sát, đo 1024² và 10^6 | L03, TKN_42 | Covered |
| 5 max dòng | chờ BA; bỏ dòng im lặng D-31 | L01–L02, TKN_43 | Partial (⚠0) |
| 6 tệp rỗng | đề xuất | B08–B10, TK B04–B05 | Covered |
| 7 header | thiếu cột: đề xuất; lệch khác [CHỐT] | B14–B22, TK B08–B11 | Covered |
| 8 dòng trống | [CHỐT] | B23–B24, TK B12 | Covered |
| 9 lẫn lỗi | D-31 | I01–I02, HVT_05, HVHS_11, TK I01 | Covered |
| 10 báo dòng/cột | đề xuất; đánh số [CHỐT] | I02–I03, TK I02, UITHV_33 | Covered |
| 11 công thức/gộp/sheet | [CHỐT] | B25–B30, M08 | Covered |
| 12 hỏng/mật khẩu | đề xuất | B11–B13 | Covered |
| 13 nhật ký | quan sát | I12 / HVA I07 / TK I09 | Covered |
| 14 xem trước web | quan sát | HVW_91–95 | Partial (Not test nếu không có) |
| 15 bắt buộc | D-31; khoảng trắng đề xuất | C01–C09 | Covered |
| 16 CCCD theo tuổi | D-33; biên 14 ghi nhận; ngược đề xuất | H02–H05, HVHS_14–17 | Covered |
| 17 mẫu không CCCD | chờ BA | W0 + Blocked case CCCD | Covered |
| 18 năm / ngày | năm tương lai đề xuất; định dạng [CHỐT] | E, HVHS_16 | Covered |
| 19 danh mục | ngoài DM đề xuất; biến thể [CHỐT] | F | Covered |
| 20 SĐT | #2 chốt; độ dài [CHỐT] | D05–D10 | Covered |
| 21 CCCD định dạng | [CHỐT] | D11–D14 | Covered |
| 22 tên / emoji | Việt đề xuất; emoji quan sát | D01–D04 | Covered |
| 23–24 trùng | D-27; SĐT [CHỐT]; trong tệp đề xuất | I13–I18, HVHS_04–06/10 | Covered |
| 25 thôn | D-30 / D-33 | HVT, HVAT, HVHST_05 | Covered |
| 26 phiếu / sau nhập | D-33; trạng thái quan sát | H06, I11, HVHS_09 | Covered |
| 27 dữ liệu lớn | ngoài phạm vi | Giữ UITHV_42 | Covered (không sinh mới) |
| 28 quyền nhập HV | CB D-24; GV đề xuất | M01–M06 | Covered |
| 29–33 tài khoản | đề xuất / STT / D-27 / chờ BA kích hoạt | TKN | Covered |
| G1 gộp app | QA không chọn | App đủ A–N | Covered |

## Case cũ sửa tại nguồn

| ID | Sửa |
|---|---|
| HVHS_09 | Đọc lại từng cột, mã hồ sơ, đơn vị giữ |
| HVHS_10 | Tệp trùng 1 dòng; đối chứng tệp riêng |
| HVHS_11 | Tổng thành công + lỗi = tổng dòng |
| HVHST_02 | Thông báo kết quả + đối chiếu từng trường |
| UITHV_32–44 | Ghi dữ liệu hai dòng trùng; [PENDING D-27] |
| UITHV_35, 37, 38, 39 | Tệp một dòng |
| UITHV_42 | Xử lý hết dòng trước khi lưu |
| UITHV_36, 40 | [PENDING D-27] «Thêm hồ sơ mới» lệch HVHS_05 |

Không sinh lại: HVHS_09–12, HVHST_02, HVHST_05, UITHV_32–44, UIWBP_05, ELX_120–123, ELX_133.

## Gap còn lại

- Ngưỡng số dòng (câu 5): case vẫn sinh, chạy Blocked đến khi có số.
- App chưa bản dựng: Blocked D-30.
- Live web chưa nút: Blocked Spec mismatch câu 1.
- Thiếu TK thôn / quản trị đơn vị: Blocked Q-EL-01.
- Cột mẫu thật chỉ biết sau W0.
