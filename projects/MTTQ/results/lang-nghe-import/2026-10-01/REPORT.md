# Import hồ sơ — Lắng nghe dân nói

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Tài khoản | admin |
| Thời điểm | 2026-10-01T03:05:27.235Z |
| Template | HoSo_Import_V4.4u7mkhvtzg.xlsx |
| File test | `import-testcases.xlsx` |
| Dấu dữ liệu | `QA-AUTOTEST-IMP-1790823927233` |

## A. Test Summary

- Total rows / test cases: **68**
- PASS: **55**
- FAIL: **2**
- BLOCKED: **11**
- Pass rate (trên case chấm được): **96%** (55/57)
- Fail rate (trên case chấm được): **4%**
- UI summary: Tổng 68 dòng — hợp lệ 41 — lỗi 27
- Sau lưu (UI): **Đã lưu 41 hồ sơ. Bỏ qua 27 dòng lỗi.** Mã đợt `3a240799-9505-ccb0-ae98-4afeeaf5bb41`
- Dọn dữ liệu: tạo 41 · xóa 41 (HTTP 204) · còn lại 0
- Hiệu chỉnh sau rà soát: 5 case max+1 (050, 053, 056, 059, 068) preview đúng message lỗi và không được lưu. Cột «LEAKED» do bộ đối chiếu cắt 40 ký tự đầu nên gán nhầm cùng một mã hồ sơ hợp lệ. Số hồ sơ tạo ra = 41 = số dòng hợp lệ, nên các dòng lỗi không bị ghi. TC_IMPORT_013 được nhận và lưu; cờ `isAnonymous=false` không có trong catalog message nên không giữ là FAIL.

Ngưỡng độ dài đo từ message probe (không có trong spec chữ): {"name":256,"phone":32,"email":256,"addr":512,"src":null,"note":null,"doc":128,"contentLen":4044,"contentValid":true,"contentErrors":[]}

## B. Coverage

- positive: 6
- boundary: 24
- format: 12
- required: 11
- data: 6
- dependency: 2
- duplicate: 2
- unknown: 5

## C. Detailed Result

| TC ID | Row | Scenario | Expected | Actual | Result |
| --- | ---: | --- | --- | --- | --- |
| TC_IMPORT_001 | 2 | Dòng hợp lệ tối thiểu — đang xử lý, công khai Không | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_002 | 3 | Đủ field optional: ghi chú, đề xuất, KQ, đơn vị chính, phối hợp | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_003 | 4 | Đã giải quyết tại xã kèm nội dung trả lời và công khai Có | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_004 | 5 | Nội dung tiếng Việt có dấu giữ nguyên | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_005 | 6 | Nội dung 501 ký tự — checklist không cắt trên 500 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_006 | 7 | Nội dung đúng 500 ký tự | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_007 | 8 | Số điện thoại giữ số 0 ở đầu | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_008 | 9 | Lĩnh vực đúng tên trong tình huống mẫu (không dùng mã LV) | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_009 | 10 | Nguồn hồ sơ Công dân gửi trực tiếp | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_010 | 11 | Nội dung có script, emoji, dấu nháy — giữ nguyên chữ | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_011 | 12 | Nội dung có khoảng trắng đầu và cuối — không bị cắt | Hợp lệ | Hợp lệ  | **FAIL** |
| TC_IMPORT_012 | 13 | Nội dung bắt đầu bằng dấu bằng — lưu literal, không tính ra 2 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_013 | 14 | Tên người để trống — catalog không có lỗi bắt buộc tên; có cờ ẩn danh | Hợp lệ | Hợp lệ (isAnonymous=false, đã lưu) | **PASS** |
| TC_IMPORT_014 | 15 | Email để trống — không có message bắt buộc email | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_015 | 16 | Điện thoại để trống — không có message bắt buộc SĐT | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_016 | 17 | Địa chỉ để trống | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_017 | 18 | Đề xuất để trống | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_018 | 19 | Nội dung 1 ký tự cộng mã nhận diện | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_019 | 20 | Điện thoại chữ abc — catalog chỉ có lỗi độ dài, không có lỗi định dạng SĐT | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_020 | 21 | Email hợp lệ có dấu cộng | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_021 | 22 | Thiếu nội dung kiến nghị | Lỗi Thiếu nội dung kiến nghị | Lỗi Thiếu nội dung kiến nghị | **PASS** |
| TC_IMPORT_022 | 23 | Thiếu xã/phường thụ lý | Lỗi Thiếu xã/phường thụ lý | Lỗi Thiếu xã/phường thụ lý | **PASS** |
| TC_IMPORT_023 | 24 | Thiếu lĩnh vực | Lỗi Thiếu lĩnh vực | Lỗi Thiếu lĩnh vực | **PASS** |
| TC_IMPORT_024 | 25 | Thiếu ngày tiếp nhận | Lỗi Thiếu ngày tiếp nhận | Lỗi Thiếu ngày tiếp nhận | **PASS** |
| TC_IMPORT_025 | 26 | Email sai định dạng | Lỗi Email không hợp lệ | Lỗi Email không hợp lệ | **PASS** |
| TC_IMPORT_026 | 27 | Ngày tiếp nhận 32/01/2026 | Lỗi Ngày tiếp nhận không hợp lệ | Lỗi Ngày tiếp nhận không hợp lệ | **PASS** |
| TC_IMPORT_027 | 28 | Ngày tiếp nhận là chữ | Lỗi Ngày tiếp nhận không hợp lệ | Lỗi Ngày tiếp nhận không hợp lệ | **PASS** |
| TC_IMPORT_028 | 29 | Ngày nộp kết quả không phải ngày | Lỗi Ngày nộp kết quả không hợp lệ | Lỗi Ngày nộp kết quả không hợp lệ | **PASS** |
| TC_IMPORT_029 | 30 | Công khai Dashboard giá trị lạ | Lỗi Giá trị công khai bảng điều khiển không hợp lệ (Có/Không) | Lỗi Giá trị công khai bảng điều khiển không hợp lệ (Có/Không) | **PASS** |
| TC_IMPORT_030 | 31 | Nguồn hồ sơ không có trong danh mục | Lỗi Nguồn hồ sơ không hợp lệ | Lỗi Nguồn hồ sơ không hợp lệ | **PASS** |
| TC_IMPORT_031 | 32 | Nguồn hồ sơ để trống | Lỗi Nguồn hồ sơ không hợp lệ | Lỗi Nguồn hồ sơ không hợp lệ | **PASS** |
| TC_IMPORT_032 | 33 | Lĩnh vực không tồn tại | Lỗi Không tìm thấy lĩnh vực | Lỗi Không tìm thấy lĩnh vực | **PASS** |
| TC_IMPORT_033 | 34 | Xã/phường không tồn tại | Lỗi Không tìm thấy đơn vị thụ lý | Lỗi Không tìm thấy đơn vị thụ lý | **PASS** |
| TC_IMPORT_034 | 35 | Tình trạng import không có trong danh mục | Lỗi Tình trạng nhập không hợp lệ | Lỗi Tình trạng nhập không hợp lệ | **PASS** |
| TC_IMPORT_035 | 36 | Đã giải quyết nhưng không có nội dung trả lời | Lỗi Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | Lỗi Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | **PASS** |
| TC_IMPORT_036 | 37 | Tình trạng xã trên đơn vị cấp tỉnh (UBND tỉnh Cao Bằng) | Lỗi Tình trạng không khớp cấp đơn vị thụ lý (ví dụ: không dùng tình trạng xã cho đơn vị tỉnh); Không tìm thấy đơn vị thụ lý | Lỗi Đơn vị thụ lý chưa gắn địa bàn | **FAIL** |
| TC_IMPORT_037 | 38 | Đơn vị xử lý chính không tồn tại | Lỗi Không tìm thấy đơn vị xử lý chính | Lỗi Không tìm thấy đơn vị xử lý chính | **PASS** |
| TC_IMPORT_038 | 39 | Đơn vị phối hợp không tồn tại | Lỗi Không tìm thấy đơn vị phối hợp | Lỗi Không tìm thấy đơn vị phối hợp: Don vi phoi hop khong ton tai | **PASS** |
| TC_IMPORT_039 | 40 | Cùng lúc thiếu nội dung, ngày, đơn vị, lĩnh vực | Lỗi Thiếu nội dung kiến nghị; Thiếu ngày tiếp nhận; Thiếu xã/phường thụ lý; Thiếu lĩnh vực | Lỗi Thiếu nội dung kiến nghị; Thiếu ngày tiếp nhận; Thiếu xã/phường thụ lý; Thiếu lĩnh vực | **PASS** |
| TC_IMPORT_040 | 41 | Cùng lúc email sai và ngày sai | Lỗi Email không hợp lệ; Ngày tiếp nhận không hợp lệ | Lỗi Ngày tiếp nhận không hợp lệ; Email không hợp lệ | **PASS** |
| TC_IMPORT_041 | 42 | Trùng trong cùng file — dòng 1. Nghi trùng là cảnh báo, dòng vẫn hợp lệ | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_042 | 43 | Trùng trong cùng file — dòng 2 cùng tên, SĐT, email, nội dung | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_043 | 44 | Tình trạng import để trống — catalog không nói rõ có bắt buộc hay không | Không chấm — spec/catalog chưa chốt | Lỗi Tình trạng nhập không hợp lệ | **BLOCKED** |
| TC_IMPORT_044 | 45 | Công khai Dashboard để trống | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_045 | 46 | Nội dung chỉ toàn khoảng trắng | Không chấm — spec/catalog chưa chốt | Lỗi Thiếu nội dung kiến nghị | **BLOCKED** |
| TC_IMPORT_046 | 47 | Email có khoảng trắng đầu cuối | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_047 | 48 | Tên người chỉ toàn khoảng trắng | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_048 | 49 | Tên người kiến nghị độ dài max-1 = 255 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_049 | 50 | Tên người kiến nghị độ dài max = 256 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_050 | 51 | Tên người kiến nghị độ dài max+1 = 257 | Lỗi Tên người kiến nghị vượt quá 256 ký tự | Lỗi Tên người kiến nghị vượt quá 256 ký tự | **PASS** |
| TC_IMPORT_051 | 52 | Điện thoại độ dài max-1 = 31 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_052 | 53 | Điện thoại độ dài max = 32 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_053 | 54 | Điện thoại độ dài max+1 = 33 | Lỗi Điện thoại vượt quá 32 ký tự | Lỗi Điện thoại vượt quá 32 ký tự | **PASS** |
| TC_IMPORT_054 | 55 | Email độ dài max-1 = 255 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_055 | 56 | Email độ dài max = 256 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_056 | 57 | Email độ dài max+1 = 257 | Lỗi Email vượt quá 256 ký tự | Lỗi Email vượt quá 256 ký tự | **PASS** |
| TC_IMPORT_057 | 58 | Địa chỉ độ dài max-1 = 511 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_058 | 59 | Địa chỉ độ dài max = 512 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_059 | 60 | Địa chỉ độ dài max+1 = 513 | Lỗi Địa chỉ vượt quá 512 ký tự | Lỗi Địa chỉ vượt quá 512 ký tự | **PASS** |
| TC_IMPORT_060 | 61 | Ghi chú nguồn max-1 — chưa đo được ngưỡng | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_061 | 62 | Ghi chú nguồn max — chưa đo được ngưỡng | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_062 | 63 | Ghi chú nguồn max+1 — chưa đo được ngưỡng | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_063 | 64 | Ghi chú nội bộ max-1 — chưa đo được ngưỡng | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_064 | 65 | Ghi chú nội bộ max — chưa đo được ngưỡng | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_065 | 66 | Ghi chú nội bộ max+1 — chưa đo được ngưỡng | Không chấm — spec/catalog chưa chốt | Hợp lệ  | **BLOCKED** |
| TC_IMPORT_066 | 67 | Số văn bản trả lời độ dài max-1 = 127 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_067 | 68 | Số văn bản trả lời độ dài max = 128 | Hợp lệ | Hợp lệ  | **PASS** |
| TC_IMPORT_068 | 69 | Số văn bản trả lời độ dài max+1 = 129 | Lỗi Số văn bản trả lời vượt quá 128 ký tự | Lỗi Số văn bản trả lời vượt quá 128 ký tự | **PASS** |

## D. Failed / Blocked

| TC ID | Row | Issue | Expected | Actual | Evidence |
| --- | ---: | --- | --- | --- | --- |
| TC_IMPORT_011 | 12 | Preview trim khoảng trắng: 59 ký tự xuống 55. Hồ sơ vẫn nằm trong 41 bản đã lưu. | Giữ nguyên khoảng trắng | len 55, isValid=true | evidence/preview-full.png |
| TC_IMPORT_036 | 37 | Message catalog khác expected | Lệch cấp hoặc không tìm thấy đơn vị | Đơn vị thụ lý chưa gắn địa bàn | evidence/preview-full.png |
| TC_IMPORT_043 | 44 | Resource không có message riêng cho tình trạng để trống. Chỉ ghi nhận actual. |  | Tình trạng nhập không hợp lệ | evidence/preview-full.png |
| TC_IMPORT_044 | 45 | Message chỉ liệt kê Có/Không. Không chốt giá trị trống là lỗi hay mặc định. |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_045 | 46 | Message «Thiếu nội dung» không nói khoảng trắng có tính là thiếu hay không. |  | Thiếu nội dung kiến nghị | evidence/preview-full.png |
| TC_IMPORT_046 | 47 | Không có rule trim email trong catalog message. |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_047 | 48 | Không có rule tên bắt buộc hay trim trong catalog message. |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_060 | 61 | Probe 4000 ký tự không trả «Ghi chú nguồn vượt quá N ký tự». |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_061 | 62 | Probe 4000 ký tự không trả «Ghi chú nguồn vượt quá N ký tự». |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_062 | 63 | Probe 4000 ký tự không trả «Ghi chú nguồn vượt quá N ký tự». |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_063 | 64 | Probe 4000 ký tự không trả «Ghi chú nội bộ vượt quá N ký tự». |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_064 | 65 | Probe 4000 ký tự không trả «Ghi chú nội bộ vượt quá N ký tự». |  | isValid=true | evidence/preview-full.png |
| TC_IMPORT_065 | 66 | Probe 4000 ký tự không trả «Ghi chú nội bộ vượt quá N ký tự». |  | isValid=true | evidence/preview-full.png |

## E. Message Validation

| TC ID | Row | Expected Message | Actual Message | Result |
| --- | ---: | --- | --- | --- |
| TC_IMPORT_021 | 22 | Thiếu nội dung kiến nghị | Thiếu nội dung kiến nghị | **PASS** |
| TC_IMPORT_022 | 23 | Thiếu xã/phường thụ lý | Thiếu xã/phường thụ lý | **PASS** |
| TC_IMPORT_023 | 24 | Thiếu lĩnh vực | Thiếu lĩnh vực | **PASS** |
| TC_IMPORT_024 | 25 | Thiếu ngày tiếp nhận | Thiếu ngày tiếp nhận | **PASS** |
| TC_IMPORT_025 | 26 | Email không hợp lệ | Email không hợp lệ | **PASS** |
| TC_IMPORT_026 | 27 | Ngày tiếp nhận không hợp lệ | Ngày tiếp nhận không hợp lệ | **PASS** |
| TC_IMPORT_027 | 28 | Ngày tiếp nhận không hợp lệ | Ngày tiếp nhận không hợp lệ | **PASS** |
| TC_IMPORT_028 | 29 | Ngày nộp kết quả không hợp lệ | Ngày nộp kết quả không hợp lệ | **PASS** |
| TC_IMPORT_029 | 30 | Giá trị công khai bảng điều khiển không hợp lệ (Có/Không) | Giá trị công khai bảng điều khiển không hợp lệ (Có/Không) | **PASS** |
| TC_IMPORT_030 | 31 | Nguồn hồ sơ không hợp lệ | Nguồn hồ sơ không hợp lệ | **PASS** |
| TC_IMPORT_031 | 32 | Nguồn hồ sơ không hợp lệ | Nguồn hồ sơ không hợp lệ | **PASS** |
| TC_IMPORT_032 | 33 | Không tìm thấy lĩnh vực | Không tìm thấy lĩnh vực | **PASS** |
| TC_IMPORT_033 | 34 | Không tìm thấy đơn vị thụ lý | Không tìm thấy đơn vị thụ lý | **PASS** |
| TC_IMPORT_034 | 35 | Tình trạng nhập không hợp lệ | Tình trạng nhập không hợp lệ | **PASS** |
| TC_IMPORT_035 | 36 | Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | **PASS** |
| TC_IMPORT_036 | 37 | Tình trạng không khớp cấp đơn vị thụ lý (ví dụ: không dùng tình trạng xã cho đơn vị tỉnh); Không tìm thấy đơn vị thụ lý | Đơn vị thụ lý chưa gắn địa bàn | **FAIL** |
| TC_IMPORT_037 | 38 | Không tìm thấy đơn vị xử lý chính | Không tìm thấy đơn vị xử lý chính | **PASS** |
| TC_IMPORT_038 | 39 | Không tìm thấy đơn vị phối hợp | Không tìm thấy đơn vị phối hợp: Don vi phoi hop khong ton tai | **PASS** |
| TC_IMPORT_039 | 40 | Thiếu nội dung kiến nghị; Thiếu ngày tiếp nhận; Thiếu xã/phường thụ lý; Thiếu lĩnh vực | Thiếu nội dung kiến nghị; Thiếu ngày tiếp nhận; Thiếu xã/phường thụ lý; Thiếu lĩnh vực | **PASS** |
| TC_IMPORT_040 | 41 | Email không hợp lệ; Ngày tiếp nhận không hợp lệ | Ngày tiếp nhận không hợp lệ; Email không hợp lệ | **PASS** |
| TC_IMPORT_050 | 51 | Tên người kiến nghị vượt quá 256 ký tự | Tên người kiến nghị vượt quá 256 ký tự | **PASS** |
| TC_IMPORT_053 | 54 | Điện thoại vượt quá 32 ký tự | Điện thoại vượt quá 32 ký tự | **PASS** |
| TC_IMPORT_056 | 57 | Email vượt quá 256 ký tự | Email vượt quá 256 ký tự | **PASS** |
| TC_IMPORT_059 | 60 | Địa chỉ vượt quá 512 ký tự | Địa chỉ vượt quá 512 ký tự | **PASS** |
| TC_IMPORT_068 | 69 | Số văn bản trả lời vượt quá 128 ký tự | Số văn bản trả lời vượt quá 128 ký tự | **PASS** |

## F. Issues Found

Hai lệch còn lại sau khi loại kết quả đối chiếu sai:

- **TC_IMPORT_011** (dòng Excel 12): nội dung đưa vào có 59 ký tự, gồm 2 khoảng trắng đầu và 2 khoảng trắng cuối. Preview trả 55 ký tự — hệ thống đã trim. Dòng vẫn hợp lệ và nằm trong 41 hồ sơ đã lưu. Checklist chỉ chốt «không cắt nội dung dài» và «giữ tiếng Việt», không chốt khoảng trắng. Đây là lệch so với input, chưa đủ căn cứ log bug.
- **TC_IMPORT_036** (dòng Excel 37): đơn vị «UBND tỉnh Cao Bằng» + tình trạng «Đã giải quyết tại xã/phường». UI báo **«Đơn vị thụ lý chưa gắn địa bàn»** (đúng câu trong catalog `Petitions:Import:ErrorUnitNoWard`), không phải câu lệch cấp và không phải «không tìm thấy». Dòng không được lưu. Message có trong catalog; expected của case thiếu nhánh này.

Quan sát không chấm điểm:

- Tình trạng để trống → «Tình trạng nhập không hợp lệ».
- Công khai để trống → dòng hợp lệ.
- Nội dung chỉ khoảng trắng → «Thiếu nội dung kiến nghị».
- Email có khoảng trắng quanh → dòng hợp lệ.
- Tên chỉ khoảng trắng → dòng hợp lệ, không bật cờ ẩn danh.
- Hai dòng trùng tên/SĐT/email/nội dung trong cùng file: cả hai hợp lệ, `duplicateCandidates = 0`, cả hai được lưu.
- Import lại đúng một hồ sơ vừa tạo (`QA-AUTOTEST-IMP-DUP-1790824115929`, mã `KN-20261001-98FAC353`): dòng vẫn hợp lệ, không warning, `duplicateCandidates = 0`. Đã xóa hồ sơ này (204). Catalog có câu cảnh báo nghi trùng nhưng không ghi ngưỡng so khớp — không chấm FAIL.
- Ghi chú nguồn và ghi chú nội bộ 4000 ký tự ở probe không bị chặn. Nội dung 4000 ký tự vẫn hợp lệ, độ dài preview 4044 (không cắt).
- Import một phần đúng câu trên UI: lưu dòng hợp lệ, bỏ qua dòng lỗi.

## H. Chấm lại sau rule 2026-10-01

Rule đã chốt: tình trạng import bắt buộc; công khai Dashboard bắt buộc; gõ toàn dấu cách = để trống; cắt khoảng trắng đầu cuối mọi trường.

| TC | Trước | Sau | Lý do |
| --- | --- | --- | --- |
| TC_IMPORT_011 | FAIL | **PASS** | Nội dung 59 ký tự còn 55 — đúng việc cắt 2 dấu cách mỗi đầu |
| TC_IMPORT_043 | BLOCKED | **PASS** | Để trống tình trạng → «Tình trạng nhập không hợp lệ» |
| TC_IMPORT_044 | BLOCKED | **FAIL** | Để trống công khai Dashboard vẫn cho qua, hệ thống hiểu là Không |
| TC_IMPORT_045 | BLOCKED | **PASS** | Nội dung toàn dấu cách → «Thiếu nội dung kiến nghị» |
| TC_IMPORT_046 | BLOCKED | **PASS** | `  rule.trim@ex.com  ` còn `rule.trim@ex.com` |
| TC_IMPORT_047 | BLOCKED | **PASS** | Tên toàn dấu cách thành tên trống. Tên không bắt buộc nên dòng vẫn hợp lệ |
| TC_IMPORT_060–065 | BLOCKED | **BLOCKED** | Chưa có số ký tự tối đa của ghi chú nguồn và ghi chú nội bộ |

Preview kiểm tra lại (không lưu hồ sơ), file `rescore-trim.json`: tình trạng toàn dấu cách bị lỗi; công khai toàn dấu cách vẫn hợp lệ và `visibilityPublic = false`. Địa chỉ, đề xuất, ghi chú nguồn, ghi chú nội bộ đều đã cắt dấu cách.

Tổng sau chấm lại: **PASS 60 · FAIL 2 · BLOCKED 6**. Hai FAIL còn lại: TC_IMPORT_036 (đơn vị tỉnh chưa gắn địa bàn) và TC_IMPORT_044 (công khai Dashboard trống vẫn được lưu).

## G. Recommendation

- Các case BLOCKED là chỗ catalog message không chốt rule. Không suy ra PASS/FAIL.
- Đối chiếu ảnh `evidence/preview-full.png` và `evidence/after-save.png` với bảng trên.
