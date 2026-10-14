# Báo cáo kiểm thử — HKG Khách mời (wave 1 · P3)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle: app-DGInWKRp.js
- Tài khoản: admin_A
- Thời điểm: 2026-10-14T10:05:27.785Z → 2026-10-14T10:13:57.976Z
- Run ID: 202610141705 | Môi trường: stag
- Tiến độ: 29 case trong runner (HKG_KM_129 và HKG_KM_130 không đưa vào hàng chạy)
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · toast 4/4
- Vệ sinh dữ liệu: SẠCH
- Phân tầng đã dùng: T2 (Playwright)
- Lane đã chạy: ui · security không chạy (không được gọi trong lượt này)

## Giới hạn của phép đo này
- Chỉ các case HKG_KM còn thiếu kết quả. HKG_KM_129 và HKG_KM_130 không chạy.
- Không bấm «Bắt đầu phiên». Không đổi vai trò — chỉ admin_A.
- Case ghi «không chấm Pass/Fail» cho tới khi câu hỏi được trả lời → BLOCKED, có chép hành vi. Sàn không 5xx / không trắng trang vẫn chấm FAIL nếu vỡ.

- PASS 12 · FAIL 6 · BLOCKED 11 · NOT-RUN 2

## FAIL
### HKG_KM_02
- cột=["Họ và tên","Số điện thoại","Email","Đơn vị","Chức vụ","Trạng thái","Hành động"] · thiếu/sai chính tả=[] · số ô tiêu đề=8 · chồng cột=true · nút=["Thêm mới","Tìm kiếm nâng cao"]
- Bằng chứng: evidence\HKG_KM_02\HKG_KM_02__ket-qua.png

### HKG_KM_04
- Shift+Tab=Thêm ← Làm mới ← Thông báo · ngược Tab trước ô tìm=ô tìm không nằm trong 25 bước Tab
- Bằng chứng: evidence\HKG_KM_04\HKG_KM_04__ket-qua.png

### HKG_KM_05
- 80%: thấy 0/7 cột chữ, 8 ô tiêu đề · 120%: thấy 0/7 cột chữ, 8 ô tiêu đề · 200%: cột Hành động còn=true · thanh cuộn=true · ô tiêu đề=8
- Bằng chứng: evidence\HKG_KM_05\HKG_KM_05__zoom-200.png

### HKG_KM_31
- toàn bộ M=7 · «%» tổng=null dòng=0 · «_» tổng=2 dòng=2 (kỳ vọng mỗi lần nhỏ hơn M)
- Bằng chứng: evidence\HKG_KM_31\HKG_KM_31__ket-qua.png

### HKG_KM_44
- gõ ngay sau khi mở form → Họ và tên=""
- Bằng chứng: evidence\HKG_KM_44\HKG_KM_44__ket-qua.png

### HKG_KM_72
- không lưu được để kiểm trim · toast=""
- Bằng chứng: evidence\HKG_KM_72\HKG_KM_72__ket-qua.png

## BLOCKED
### HKG_KM_117
- blockedCause=TOOL · không mở được hộp chọn tệp để bấm Cancel
- Bằng chứng: evidence\HKG_KM_117\HKG_KM_117__ket-qua.png

### HKG_KM_15
- blockedCause=SPEC · không chấm phạm vi «Tất cả» · Q-HKG-75 · tổng=11 · trang 1 chọn 10/10 · sang trang «2» còn chọn 0/1
- Bằng chứng: evidence\HKG_KM_15\HKG_KM_15__ket-qua.png

### HKG_KM_16
- blockedCause=SPEC · Q-HKG-75 · tổng=11 · đang chọn trước=1 · sau khi quay lại=1
- Bằng chứng: evidence\HKG_KM_16\HKG_KM_16__ket-qua.png

### HKG_KM_33
- blockedCause=SPEC · Q-HKG-77 · dán 500 ký tự, ô còn 500 ký tự · không 5xx
- Bằng chứng: evidence\HKG_KM_33\HKG_KM_33__ket-qua.png

### HKG_KM_34
- blockedCause=SPEC · Q-HKG-76 · HOA 1 dòng (khớp tên case=1) · thường 1 dòng (khớp=1)
- Bằng chứng: evidence\HKG_KM_34\HKG_KM_34__ket-qua.png

### HKG_KM_42
- blockedCause=SPEC · Q-HKG-68 · sau đóng/mở lại Đơn vị="Sở"
- Bằng chứng: evidence\HKG_KM_42\HKG_KM_42__ket-qua.png

### HKG_KM_55
- blockedCause=SPEC · Q-HKG-60 · họ tên toàn số toast="Thêm mới khách mời thành công" · lỗi=[] · tạo được=1
- Bằng chứng: evidence\HKG_KM_55\HKG_KM_55__ket-qua.png

### HKG_KM_89
- blockedCause=SPEC · Q-HKG-60 · A: ô=35/35 toast="Thêm mới khách mời thành công" lỗi=[] lưu=1 || B: ô=76/76 toast="Thêm mới khách mời thành công" lỗi=[] lưu=1 || C: ô=77/77 toast="Thêm mới khách mời thành công" lỗi=[] lưu=1 || D: ô=35/35 toast="Email đã tồn tại" lỗi=[] lưu=0
- Bằng chứng: evidence\HKG_KM_89\HKG_KM_89__ket-qua.png

### HKG_KM_106
- blockedCause=SPEC · Q-HKG-60 · mở lại Đơn vị=128 · Chức vụ=128
- Bằng chứng: evidence\HKG_KM_106\HKG_KM_106__ket-qua.png

### HKG_KM_118
- blockedCause=SPEC · Q-HKG-61 · toast tải="" · lưu="Thêm mới khách mời thành công" · lỗi=[] · ảnh={"nw":8,"nh":8,"w":198,"h":198} (Orientation=6 gắn trước SOI)
- Bằng chứng: evidence\HKG_KM_118\HKG_KM_118__ket-qua.png

### HKG_KM_120
- blockedCause=SPEC · Q-HKG-68 · không tạo bản ghi · Esc đóng hẳn=true hộp hỏi=0 · bấm nền đóng hẳn=false hộp hỏi=0
- Bằng chứng: evidence\HKG_KM_120\HKG_KM_120__ket-qua.png

## PASS
### HKG_KM_03
- thứ tự=Làm mới → Thêm → Tìm theo tên, số điện thoại, email → BUTTON → Lọc → Select all · bước ngược=[] · focus thấy=6/6 · tới lưới=true
- Bằng chứng: evidence\HKG_KM_03\HKG_KM_03__ket-qua.png

### HKG_KM_12
- chọn 7 dòng · ô «Tất cả» chọn hết=true · một phần=false
- Bằng chứng: evidence\HKG_KM_12\HKG_KM_12__ket-qua.png

### HKG_KM_13
- bỏ dòng 2 · một phần=true · chọn hết=false
- Bằng chứng: evidence\HKG_KM_13\HKG_KM_13__ket-qua.png

### HKG_KM_26
- tổng trước=7 · sau 5 khoảng trắng=7 · ô=""
- Bằng chứng: evidence\HKG_KM_26\HKG_KM_26__ket-qua.png

### HKG_KM_28
- Enter từ khóa → 1 dòng khớp / 1 dòng lưới
- Bằng chứng: evidence\HKG_KM_28\HKG_KM_28__ket-qua.png

### HKG_KM_30
- từ khóa đặc biệt → 0 dòng · khung còn=true
- Bằng chứng: evidence\HKG_KM_30\HKG_KM_30__ket-qua.png

### HKG_KM_32
- dán rồi Enter → 1 dòng
- Bằng chứng: evidence\HKG_KM_32\HKG_KM_32__ket-qua.png

### HKG_KM_45
- ô có dấu bắt buộc=["Họ và tên","Trạng thái hoạt động"] · toàn bộ nhãn=["Ảnh đại diện","Họ và tên","Ngày sinh","Giới tính","Trạng thái hoạt động","Đơn vị","Chức vụ","Số điện thoại","Email","Nhận lịch họp qua Email"]
- Bằng chứng: evidence\HKG_KM_45\HKG_KM_45__ket-qua.png

### HKG_KM_53
- dòng=" QA-AUTOTEST KM_53 202610141705 O'Brien Anh-Tuấn Hoạt động "
- Bằng chứng: evidence\HKG_KM_53\HKG_KM_53__ket-qua.png

### HKG_KM_56
- toast="Thêm mới khách mời thành công" · lỗi=[] · dòng=1 · " 🙂 QA-AUTOTEST KM_56 202610141705 Hoạt động "
- Bằng chứng: evidence\HKG_KM_56\HKG_KM_56__ket-qua.png

### HKG_KM_101
- chọn Nữ=["Nữ","Hoạt động"] · bấm lại=["Nữ","Hoạt động"] · sau mũi tên=["Nam","Hoạt động"] · focus="radio"
- Bằng chứng: evidence\HKG_KM_101\HKG_KM_101__ket-qua.png

### HKG_KM_107
- gõ 129 → Đơn vị nhận 128 · Chức vụ nhận 128
- Bằng chứng: evidence\HKG_KM_107\HKG_KM_107__ket-qua.png

## NOT-RUN
- HKG_KM_129: NOT-RUN · bỏ theo phạm vi: phát lại request / [security]
- HKG_KM_130: NOT-RUN · bỏ theo phạm vi: XSS / [security]

## Dọn dẹp
- Dọn theo case (còn sót sau sweep từng case): 0
- Quét cuối trên màn Khách mời, chỉ bản ghi tên chứa QA-AUTOTEST và RUN_ID 202610141705 (kèm họ tên toàn số 202610141705055): còn 0
- Fixture giữ lại: 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| — | Không thấy control mới ngoài bộ case đang chạy | — | chưa (lượt này chỉ được sửa runner) |


## Câu hỏi đang chặn việc chấm
- Q-HKG-60 · Q-HKG-61 · Q-HKG-68 · Q-HKG-75 · Q-HKG-76 · Q-HKG-77 — đã có trong case, không mở số mới.