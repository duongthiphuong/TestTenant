# Báo cáo kiểm thử — HKG Phòng họp (w1-p3-ph)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings/rooms
- Commit / phiên bản: bddf120 | Tài khoản: admin_A
- Thời điểm: 2026-10-14T08:13:21.862Z → 2026-10-14T08:32:55.122Z
- Run ID: 202610141513 | Môi trường: stag
- Tiến độ: 31/31 · PASS 16 · FAIL 6 · BLOCKED 1 · OBSERVED 8 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 4/4; fixture JPG + .JPG; alias admin_A · Vệ sinh dữ liệu: SẠCH
- Cổng môi trường: ĐẠT — canary «Danh sách phòng họp» 3133ms · https://hopkhonggiay.ddns.net/admin/meetings/rooms · Phân tầng: T2 31 · Lane: ui

## Giới hạn của phép đo này
- Chỉ case HKG_PH chưa có PASS/FAIL/BLOCKED/RECORDED/OBSERVED trong `projects/HKG/results` trước lượt này.
- Không chạy: HKG_PH_119, HKG_PH_125, HKG_PH_126 và mọi case [security] / XSS / SQLi / phát lại request.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Chỉ đăng nhập `admin_A`.
- Case ghi «ghi nhận» / câu hỏi chưa chốt: OBSERVED, không chấm đạt theo ngưỡng tự đặt.

## FAIL
### HKG_PH_02
- tiêu đề="Danh sách phòng họp" · cột=["","Mã phòng họp","Tên phòng họp","Kinh độ","Vĩ độ","Trạng thái","Hành động"] · font cùng nhau=true · căn phải kinh/vĩ=start/start · toolbar=[{"h":22,"y":162,"t":"Tìm theo tên, mã phòng"},{"h":32,"y":157,"t":"Trạng thái"},{"h":32,"y":107,"t":"Thêm mới"}]
- Bằng chứng: evidence\HKG_PH_02\HKG_PH_02__ket-qua.png


### HKG_PH_04
- tới được ô tìm=true · 3 bước trước=[{"tag":"BUTTON","label":"Thêm","idx":15,"fv":true},{"tag":"BUTTON","label":"Làm mới","idx":14,"fv":true}] · Shift+Tab=[{"tag":"BUTTON","label":"Thêm","idx":15,"fv":true},{"tag":"BUTTON","label":"Làm mới","idx":14,"fv":true},{"tag":"BUTTON","label":"Thông báo","idx":13,"fv":true}]
- Bằng chứng: evidence\HKG_PH_04\HKG_PH_04__ket-qua.png


### HKG_PH_05
- zoom CSS (headless không giữ Ctrl +/- của trình duyệt): 80%={"headers":["Mã phòng họp","Tên phòng họp","Kinh độ","Vĩ độ","Trạng thái","Hành động"],"overlap":1,"scroll":false,"action":true} · 120%={"headers":["Mã phòng họp","Tên phòng họp","Kinh độ","Vĩ độ","Hành động","Trạng thái"],"overlap":2,"scroll":true,"action":true} · 200%={"headers":["Mã phòng họp","Tên phòng họp","Hành động","Kinh độ","Vĩ độ","Trạng thái"],"overlap":1,"scroll":true,"action":true}
- Bằng chứng: evidence\HKG_PH_05\HKG_PH_05__ket-qua.png


### HKG_PH_43
- gõ ngay «abc» → ô Tên="" · các ô=["PH1791965724387","","","","",""]
- Bằng chứng: evidence\HKG_PH_43\HKG_PH_43__ket-qua.png


### HKG_PH_98
- thả JPG lên vùng sơ đồ (sự kiện drop, không mở hộp chọn file) → xem trước=0 · vùng="css-oc1rc0 ant-upload ant-upload-drag"
- Bằng chứng: evidence\HKG_PH_98\HKG_PH_98__ket-qua.png


### HKG_PH_13
- trước xóa="11-11 / 11 1 2 10 / trang ĐếnTrang" · popup="Xóa phòng họp: QA-AUTOTEST PH_13 202610141513 01? Hủy Đồng ý" · sau: trang active=2 · 1 dòng · rỗng=0 · nhãn="11-11 / 11 1 2 10 / trang ĐếnTrang"
- Bằng chứng: evidence\HKG_PH_13\HKG_PH_13__ket-qua.png


## BLOCKED
### HKG_PH_10
- blockedCause=DATA · tổng 10 không lớn hơn cỡ trang 10 — không có trang cuối khác trang đầu
- Bằng chứng: evidence\HKG_PH_10\HKG_PH_10__ket-qua.png
- Nguyên nhân chặn: DATA

## OBSERVED
### HKG_PH_20
- Q-HKG-75: trang 1 chọn 10 dòng; sang trang 2 còn chọn 0/1. Quan sát: «Tất cả» chỉ trang hiện tại
- Bằng chứng: evidence\HKG_PH_20\HKG_PH_20__ket-qua.png


### HKG_PH_21
- Q-HKG-75: chọn dòng 1, sang trang 2 còn chọn 0, quay lại trang 1 còn chọn 1. Giữ check
- Bằng chứng: evidence\HKG_PH_21\HKG_PH_21__ket-qua.png


### HKG_PH_36
- Q-HKG-77: dán 500 ký tự → ô còn 500 · 5xx=[]. Không chấm ngưỡng vì spec không ghi độ dài tối đa từ khóa
- Bằng chứng: evidence\HKG_PH_36\HKG_PH_36__ket-qua.png


### HKG_PH_50
- Q-HKG-82: mã lần mở 1="PH1791965737947" · lần mở 2 (không lưu)="PH1791965740114" · khác mã
- Bằng chứng: evidence\HKG_PH_50\HKG_PH_50__ket-qua.png


### HKG_PH_09
- Q-HKG-72: trước khi tạo trang 1 có 10 dòng; phòng mới ở vị trí 1/10 trên trang 1. Không chấm thứ tự vì câu hỏi chưa chốt
- Bằng chứng: evidence\HKG_PH_09\HKG_PH_09__ket-qua.png


### HKG_PH_38
- Q-HKG-76: tìm «PHÒNG LỚN» → 1 dòng · tìm «phòng lớn» → 1 dòng. Hai cách ra cùng số dòng
- Bằng chứng: evidence\HKG_PH_38\HKG_PH_38__ket-qua.png


### HKG_PH_77
- Q-HKG-58: Kinh độ nhập «105.123456789» → ô trước lưu="105.123456789" · toast="" · mở Sửa="không mở được". Không chấm số chữ số vì câu hỏi chưa chốt
- Bằng chứng: evidence\HKG_PH_77\HKG_PH_77__ket-qua.png


### HKG_PH_85
- Q-HKG-58: Vĩ độ nhập «21.123456789» → ô trước lưu="21.123456789" · toast="" · mở Sửa="không mở được". Không chấm số chữ số vì câu hỏi chưa chốt
- Bằng chứng: evidence\HKG_PH_85\HKG_PH_85__ket-qua.png


## INVALIDATED
- (không có)

## NOT-RUN
- (không có)

## PASS
HKG_PH_03, HKG_PH_11, HKG_PH_17, HKG_PH_18, HKG_PH_29, HKG_PH_33, HKG_PH_34, HKG_PH_37, HKG_PH_44, HKG_PH_31, HKG_PH_35, HKG_PH_56, HKG_PH_58, HKG_PH_91, HKG_PH_105, HKG_PH_12

## Dọn dẹp
- Đã chạy cleanup trên màn Phòng họp theo Run ID `202610141513`: chưa
- Sót theo case: {"13_sweep":"locator.click: Timeout 20000ms exceeded."}

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Cỡ trang Phòng họp: 10 / trang · 30 / trang · 50 / trang · 100 / trang · 200 / trang · 500 / trang (mặc định đang thấy «10 / trang») | — | chưa |

## Sổ câu hỏi
- Không phát sinh câu mới. Các case OBSERVED trỏ câu đã có (Q-HKG-58, 72, 75, 76, 77, 82).
