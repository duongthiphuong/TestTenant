# Báo cáo kiểm thử — SmartAttend danh sách chức năng

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit lúc chạy chính:** `2a21980` (nhánh `main`, cây làm việc bẩn)
- **Commit lúc đo bù / tạo dữ liệu FN2:** `d5d0c2f` (HEAD đã đổi giữa phiên)
- **Thời điểm chạy chính:** 2026-12-21T03:54Z → 2026-12-21T04:45Z
- **Thời điểm tạo dữ liệu + đo bù:** 2026-12-21T05:10Z → 2026-12-21T05:49Z
- **Tài khoản:** `admin_A`
- **Run chính:** `fn-list-2026-12-21T04-19-11`
- **Đo lại:** `fn-recheck-2026-12-21T04-25-38` · `fn-gaps-2026-12-21T04-37-43` · `fn-admin-2026-12-21T04-44-03` · `fn-taikhoan-2026-12-21T04-44-58` · `fn-verify-2026-12-21T04-42-05`
- **Tạo dữ liệu FN2:** `fn-finish-2026-12-21T05-24-35` · `fn-restore-2026-12-21T05-37-06` · `fn-final-2026-12-21T05-46-28` · `fn-b21-2026-12-21T05-49-08`
- Nguồn: `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx` · `sha256:4e04bb52cd5467ab4e61c30a21e597aecfd146d9b52ba193ec888617356c5956`
- Phạm vi: SmartAttend (a) STT 1–13 và (b) STT 1–23. QC eAuth **không** chạy (Q-SA-01 còn mở).
- Cổng dụng cụ đo: ĐẠT — self-test 29/29
- Cổng môi trường lượt tạo dữ liệu: lần 1 KHÔNG ĐẠT vì callback OIDC còn «Đang hoàn tất đăng nhập…» (`smoke-asa-2026-12-21T05-35-52`); lần 2 ĐẠT (`smoke-asa-2026-12-21T05-36-50`). Các lượt FN2 sau đó vào được TỔNG QUAN.
- Canary chấm: `canary-satck-2026-12-21T03-54-31` — PIN lạ lên «Định danh chưa ánh xạ»

## Kết luận để đánh test done

**Chưa đủ căn cứ đánh test done.**

Đếm lại theo bảng STT sau khi tạo dữ liệu FN2: **24 Đạt luồng chính · 11 Một phần · 1 BLOCKED**.

Đã tạo học sinh + khuôn mặt trên trường lab, sao lưu/khôi phục được 1/1, lọc lịch sử theo lớp và mã HS. Vẫn còn lệnh máy chưa gửi, chuyển dữ liệu giữa hai máy chưa bấm, cảnh báo webhook chưa kích hoạt, API IOC/PM trường chưa có tài liệu, eAuth ngoài phạm vi, hai bug SA-001 / SA-002 vẫn trên sổ.

Đây là kiểm danh sách chức năng, không phải chạy hết 617 TC.

## Giới hạn phép đo

- Không gửi lệnh khởi động lại / cập nhật firmware / đồng bộ giờ lên máy.
- Không bấm «Chuyển dữ liệu» giữa hai máy (b.5). Máy nguồn serial 123 lúc đo: Học sinh trên máy 0.
- HW thẻ = Not test (D-03).
- API IOC / PM trường thiếu endpoint + tài khoản hệ nhận → BLOCKED SPEC.
- Q-SA-06 / Q-SA-08 / Q-SA-09 còn mở — không tự chấm ngưỡng giây mất kết nối, điều kiện «bất thường», hay điểm liveness.
- Trong phiên, số HS / thiết bị trường lab đổi vì lượt SATCK song song. Không lấy KPI giữa các ảnh làm đối chứng.
- Sidebar «Học sinh 0%» không dùng để chấm khuôn mặt: sau enroll, KPI «Có khuôn mặt» = 1 trong khi sidebar vẫn 0%.
- Restore đo khi học sinh vẫn còn khuôn mặt trên lưới (ghi đè cùng bản ghi), chưa đo xóa mặt rồi khôi phục lại từ file.

## Phân loại FAIL lượt 04-19-11 (E-05)

Bốn FAIL ban đầu **không** dùng làm lỗi sản phẩm. Đo lại trên UI:

| ID | Lượt 04-19-11 | Đo lại | Nhãn |
|---|---|---|---|
| B03C | Không thấy HS sau Lưu | Tìm `QAHS26751371` thấy dòng; xóa xong «Không tìm thấy», Tổng 20→19 | Automation Issue |
| A03 | Đứng ở lưới thiết bị | Icon «Điều khiển» mở hộp lệnh từ xa | Automation Issue |
| B06D | Không nhận file trong 8s | Tải được zip; API `face-archive/export` HTTP 200 | Automation Issue |
| SA001 | Form trống, không lưu | Điền đủ field → toast «Đã lưu ngày nghỉ» | Automation Issue |
| B15 | BLOCKED vì tìm «Lịch sử đồng bộ» | Menu «Nhật ký đồng bộ» `/ket-noi/nhat-ky` | Automation Issue |

Lượt FN2 giữa phiên: path `/bao-cao/lich-su-diem-danh` ra trang trắng — path đúng là `/bao-cao/diem-danh`. Ô lọc lớp là `input[placeholder="Lớp"]`, không phải dropdown. Restore: phải gắn zip vào `input[accept=".zip"]` của khối Khôi phục, không dùng ô nhập ảnh hàng loạt.

## Bảng chức năng theo Excel

Ký hiệu: **Đạt luồng chính** = đã thao tác và có ảnh. **Một phần** = màn có, nghiệp vụ chưa chạy hết. **BLOCKED** = thiếu căn cứ.

Tổng sau đo bù FN2: **24 Đạt luồng chính · 11 Một phần · 1 BLOCKED**.

### (a) Giám sát thiết bị điểm danh

| STT | Chức năng | Kết quả | Thực tế đo được | Bằng chứng |
|---|---|---|---|---|
| a.1 | Đăng ký, cấu hình thiết bị; quản lý thông tin kết nối | Đạt luồng chính | Lưới Thiết bị: serial 123 và 6283620684; chi tiết có IP, model SenseFace 4A, trạng thái kết nối | `fn-list-.../B09__thiet-bi.png` · `fn-verify-.../TB-list.png` · `fn-recheck-.../A03-detail.png` |
| a.2 | Theo dõi trực tuyến, ngoại tuyến, mất kết nối | Đạt luồng chính | Giám sát thiết bị: 3/3 Đang kết nối lúc 11:21; copy UI nêu mốc 45 giây / mất kết nối / 30 phút. Không chấm ngưỡng vì Q-SA-08 | `A02__giam-sat.png` |
| a.3 | Cấu hình từ xa: khởi động lại, đồng bộ thời gian, cập nhật firmware | Một phần | Hộp «Điều khiển» có Gửi xuống máy, Đọc từ máy, Kiểm tra kết nối, Đồng bộ điểm danh, Đồng bộ giờ, Đọc vân tay, Khởi động lại, Cập nhật firmware. **Chưa gửi lệnh.** Drawer có lịch sử `SyncTime` Thành công 21/12 11:00:35 | `fn-gaps-.../A03-icon3.png` · `A03-drawer-cuoi.png` |
| a.4 | Nhận dữ liệu điểm danh (mặt, vân tay, thẻ) push/pull/realtime | Một phần | Canary giả lập: punch PIN lạ → chưa ánh xạ. Lịch sử có lượt Vân tay. Chưa tách riêng pull và thẻ (D-03) | canary 03-54-31 · `A06__lich-su.png` · `B20-ma-hs.png` |
| a.5 | Chuẩn hóa theo mã học sinh, mã thẻ | Đạt luồng chính | Lịch sử hiện mã HS + phương thức. PIN lạ không vào lịch sử HS | `B20-ma-hs.png` · canary |
| a.6 | Giờ vào, giờ ra, đi muộn, về sớm theo buổi | Đạt luồng chính | Lịch sử: Đúng giờ / Muộn / Về sớm. Điểm danh theo buổi có cột GIỜ VÀO, GIỜ RA, ĐI MUỘN, VỀ SỚM | `A06__lich-su.png` · `fn-gaps-.../A13B-cot.png` |
| a.7 | Liên kết học sinh, thiết bị, vị trí điểm danh | Một phần | Đã tạo khu vực FN2 và gán cho HS FN2: toast «Đã lưu», cột Khu vực = «1 khu vực». Chưa kiểm liên kết thiết bị–vị trí trên máy. Sau dọn: «Chưa có khu vực» | `fn-finish-.../RFID-sau-luu.png` · `fn-close-.../SWEEP-kv.png` |
| a.8 | Mã HS, thẻ, trạng thái đăng ký khuôn mặt, vân tay | Một phần | Sau enroll: dòng FN2 khuôn mặt «Có», PIN 2004; KPI Có khuôn mặt 1. RFID UI có cột Mặt/Vân tay/Khu vực. HW thẻ Not test. Họ tên trên máy vẫn «—» | `fn-final-.../FACE.png` · `fn-finish-.../RFID1.png` |
| a.9 | Đồng bộ với phần mềm quản lý trường học | Một phần | Kết nối SMAS «Đang bật», 0 trường đang bật. Tab Học sinh nhật ký đồng bộ có 4 lô ngày 18/12, cả 4 Thành công 0 / Lỗi 1, ghi chú không có máy SenseFace | `A09__ket-noi.png` · `fn-gaps-.../B15-hoc-sinh.png` |
| a.10 | Phân quyền điểm danh theo thiết bị, khu vực | Một phần | Đã có khu vực và gán HS. Chưa điểm danh thử để xem máy/khu vực có chặn hay không | `fn-finish-.../RFID-sau-luu.png` |
| a.11 | Bảng điều khiển thời gian thực | Đạt luồng chính | Dashboard: HS, thiết bị đang kết nối, khuôn mặt, điểm danh hôm nay, mật độ, sự kiện thiết bị | `A11__dashboard.png` |
| a.12 | Cảnh báo mất kết nối, điểm danh bất thường qua thông báo | Một phần | Lưu webhook `https://example.com/qa-autotest-fn2`, toast «Đã lưu địa chỉ nhận cảnh báo», rồi xóa URL về trống. Chưa kích hoạt cảnh báo thật. Điều kiện «bất thường» còn Q-SA-06 | `fn-finish-.../WH1.png` · `WH-restored.png` |
| a.13 | Báo cáo, thống kê điểm danh, hoạt động thiết bị | Đạt luồng chính | Lịch sử điểm danh, Điểm danh theo buổi, Hoạt động thiết bị mở và có số liệu | `B18__man.png` · `A13B__man.png` · `A13T__man.png` |

### (b) Nhận diện tự động tích hợp PM quản lý trường

| STT | Chức năng | Kết quả | Thực tế đo được | Bằng chứng |
|---|---|---|---|---|
| b.1 | Quản lý danh sách trường | Đạt luồng chính | Thêm mã 8 số `26751371` rồi xóa; sweep không còn `QA-AUTOTEST-FN-TRUONG` | `B01C__sau-luu.png` · `SWEEP-truong.png` |
| b.2 | Quản lý danh sách lớp | Đạt luồng chính | Thêm/xóa lớp FN; lưới Lớp còn «Lớp học của Trang» | `B14__lop.png` · `SWEEP-lop.png` |
| b.3 | Quản lý danh sách học sinh | Đạt luồng chính | Tạo `QAHS26751371`; tìm thấy; xóa; sweep không còn HS FN. Lượt FN2 tạo `FN2HS31988495` rồi xóa | `B03C__form.png` · `fn-final-.../HS.png` · `SWEEP-hs.png` |
| b.4 | Quản lý người dùng | Đạt luồng chính | `/quan-tri/tai-khoan`: danh sách tài khoản, vai trò, nút Tạo người dùng. Màn Nhân viên mở được, 0 nhân viên trên trường lab. Q-probe-02 (15/12: không thấy leaf QUẢN TRỊ) **không còn khớp** quan sát 21/12 — chờ QA chốt, chưa xóa pending | `fn-taikhoan-.../tai-khoan.png` · `B04__man.png` · `fn-admin-.../MENU.png` |
| b.5 | Đồng bộ cấu hình nhận dạng giữa thiết bị | Một phần | Đúng trường `00000000`. Nguồn liệt kê 3 máy ZKTeco. Chọn serial 123: Học sinh trên máy 0, Có khuôn mặt 0. Đích hiện 2 máy Đang kết nối. Nút Chuyển dữ liệu vẫn tắt. **Chưa chuyển dữ liệu** | `fn-restore-.../SYNC0-opts.png` · `SYNC1.png` |
| b.6 | Sao lưu / khôi phục khuôn mặt; tải file | Đạt luồng chính | Zip 34439 byte gồm `faces/FN2HS31988495.jpg` + manifest 1 HS trường `00000000`. Gắn zip vào ô khôi phục: banner «Đã khôi phục 1/1 học sinh»; API `face-archive/import` HTTP 200, `restored:1`. Sau restore dòng vẫn khuôn mặt «Có», PIN 2004 | `fn-final-.../BK.png` · `RESTORE-1.png` · `HS-sau-restore.png` · `backup.zip` |
| b.7 | Giám sát nhập dữ liệu | Đạt luồng chính | Path `/quan-ly/giam-sat-nhap-lieu`. KPI học sinh / khuôn mặt / chờ đưa xuống máy / đưa xuống lỗi. Lúc 12:37: Học sinh 17, Có khuôn mặt 0 | `fn-list-.../B07__man.png` · `fn-restore-.../B07-truoc.png` |
| b.8 | Quản lý, khai báo thiết bị | Đạt luồng chính | Cùng lưới a.1 | `A01L` · `B09` |
| b.9 | Cài đặt, cấu hình thiết bị | Đạt luồng chính | Icon Sửa + hộp Điều khiển; chi tiết máy | `A03-icon3.png` · `A03-detail.png` |
| b.10 | Giám sát trạng thái hoạt động thiết bị | Đạt luồng chính | Cùng a.2 | `A02__giam-sat.png` |
| b.11 | Khai báo khuôn mặt | Đạt luồng chính | Icon aria «Khai báo khuôn mặt» → chọn ảnh → «Dùng ảnh này» → Lưu. Toast «Đã lưu. Ảnh sẽ đồng bộ xuống thiết bị của trường.» API `student-face/enroll` HTTP 200. Có cảnh báo trùng mặt trường khác, bản ghi vẫn lưu. Q-SA-09 chưa chấm điểm chất lượng. Máy chưa hiện tên HS | `fn-final-.../FACE-crop.png` · `FACE-luu.png` · `FACE.png` |
| b.12 | Năm học | Đạt luồng chính | Tab Năm học: `2026-2027(trang)` 05/09/2026–01/06/2027 | `B12__nam-hoc.png` |
| b.13 | Khối lớp | Đạt luồng chính | Tab Khối: «Khối học của Trang» | `B13__khoi.png` |
| b.14 | Lớp | Đạt luồng chính | Cùng b.2 | `B14__lop.png` |
| b.15 | Lịch sử đồng bộ học sinh | Đạt luồng chính | Tab Học sinh trên Nhật ký đồng bộ, 4 lô, có nút Nhập file học sinh. Các lô quan sát được đang Lỗi | `B15-hoc-sinh.png` |
| b.16 | Thời gian điểm danh sáng/chiều theo trường | Đạt luồng chính | Buổi sáng 07:00 / muộn 07:15; buổi chiều 13:30. Thêm/xóa ca FN thành công | `B16C__sau-luu.png` · `SWEEP-ca.png` |
| b.17 | Lập lịch báo cáo | Một phần | Lượt 12:24: lịch trường lab «Đang bật», chu kỳ Hàng ngày, lần sinh gần nhất «-». Không tạo lịch mới trong lượt FN2. Chưa thấy file sinh theo lịch | `fn-finish-.../LICH.png` |
| b.18 | Báo cáo lịch sử điểm danh | Đạt luồng chính | Có lưới, realtime «Đang nhận điểm danh» | `B18__man.png` |
| b.19 | Báo cáo lịch sử đồng bộ điểm danh | Một phần | Tab Điểm danh: «Chưa có lô đồng bộ trong khoảng đã chọn» | `fn-recheck-.../B15-nhat-ky.png` |
| b.20 | Tìm kiếm theo trường, theo học sinh | Đạt luồng chính | Tìm mã HS trên lịch sử chỉ còn lượt của mã đó. Phạm vi trường topbar `00000000` | `fn-gaps-.../B20-ma-hs.png` · `fn-b21-.../sau-ma-hs.png` |
| b.21 | Lọc theo trường, lớp, học sinh, mã HS | Đạt luồng chính | Ô Lớp là input. Điền «Lớp học của Trang» rồi Tìm kiếm: lưới vẫn có lượt. Điền lớp không tồn tại: «Không tìm thấy». KPI «Đã điểm danh 44» không đổi theo bộ lọc — chỉ lưới đổi | `fn-final-.../B21-sau.png` · `fn-b21-.../sau-lop-gia.png` |
| b.22 | Tích hợp PM quản lý trường qua API | Một phần | UI Các kết nối / SMAS. Chưa gọi API với tài liệu hợp đồng | `A09__ket-noi.png` |
| b.23 | Cung cấp dữ liệu điểm danh theo mã HS cho PM trường / IOC EDU | BLOCKED SPEC | Kho không có endpoint + tài khoản hệ nhận | `A09__ket-noi.png` |

## Quan sát thêm (không nằm STT Excel, đã mở vì RUN bị cắt)

| Mục | Kết quả | Thực tế |
|---|---|---|
| Nghỉ phép, bỏ tiết | Màn mở | 2 đơn trên trường lab |
| Giám sát sĩ số | Màn mở | Ngoài ca: KPI 0, «Hiện không trong ca điểm danh» |
| Đăng xuất | Đạt | Về landing, còn nút Đăng nhập |
| Ngày nghỉ 1 trường | Lưu được | Recheck toast «Đã lưu ngày nghỉ» |
| Ngày nghỉ Toàn Sở | Lưu được lượt này | HTTP 200 `POST /api/app/school-calendar/holiday`, bản ghi hiện rồi đã xóa. **Không đóng SA-001**: sổ lỗi ghi QA từng xác nhận còn lỗi trên tay dù có lần 200 |
| SA-002 nghỉ phép trùng | Chưa đo lại lượt này | Vẫn trên BUG-LIST |
| Cảnh báo trùng khuôn mặt | Quan sát | Enroll FN2: UI + API báo trùng mặt học sinh trường khác, bản ghi vẫn lưu. Chưa kết luận bug — chờ QA (H-02) |

## FAIL còn nghi sản phẩm (chưa log bug — cổng QA)

Không có FAIL sản phẩm mới đủ để đề xuất ticket từ 4 FAIL automation ở trên.

Cần QA xem, chưa tạo bug:

1. Nhật ký đồng bộ học sinh 18/12: 4 lô lỗi, ghi chú không có máy SenseFace — trong khi lưới thiết bị đang có máy ZKTeco.
2. Sau enroll, dòng HS có PIN và khuôn mặt «Có» nhưng «Họ tên trên máy» vẫn «—»; máy nguồn serial 123 lúc đo đồng bộ ghi Học sinh trên máy 0.
3. RFID UI từng ghi «Chưa có học sinh» khi chưa chờ lưới; đo lại sau chờ thì có dòng HS.
4. SignalR `hubs/attendance/negotiate` 401 quan sát trên console (đã ghi từ lượt 04-19-11). Dashboard vẫn hiện «Đang nhận».
5. Enroll mặt FN2 nhận cảnh báo trùng mặt trường khác nhưng vẫn lưu.

## BLOCKED

- **b.23** — thiếu đặc tả API IOC/PM trường
- **b.22 / a.9** phần gọi API thật — cùng thiếu tài liệu
- **QC eAuth STT 1–17** — Q-SA-01
- **a.3 lệnh máy** — cố ý không gửi reboot/firmware
- **a.4 thẻ** — D-03 Not test
- **b.5 chuyển dữ liệu** — chưa bấm; chờ QA cho phép

## Dọn dẹp

- Prefix lượt danh sách chức năng: `QA-AUTOTEST-FN`
- Prefix lượt tạo dữ liệu: `QA-AUTOTEST-FN2`
- Đã xóa HS FN2 `FN2HS31988495` (và các mã FN2 lượt giữa). Sweep: tìm `QA-AUTOTEST-FN2` → «Không tìm thấy»; KPI Có khuôn mặt 0 · `fn-final-.../SWEEP-hs.png`
- Khu vực FN2 đã dọn: «Chưa có khu vực» · `fn-close-.../SWEEP-kv.png`
- Webhook trả về trống sau đo · `fn-finish-.../WH-restored.png`
- **Không đụng** fixture lịch sử: `QA-AUTOTEST-TRUONG-1797394501960`, `QA-AUTOTEST-TOANSO-1797407762615`, `QA-AUTOTEST-CRAWL-1797407216109`
- Dữ liệu `QA-AUTOTEST-CK*` do lượt SATCK song song — không thuộc sweeper FN2

## Bài học UI / TC đề xuất

| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | HS mới có thể không nằm trang 1 — phải Tìm theo mã | TC thêm HS: assert sau Tìm kiếm, không chỉ nhìn trang hiện tại |
| L2 | Path Người dùng thật = `/quan-tri/tai-khoan`; `/quan-tri/nguoi-dung` ra trang trắng | Cập nhật probe/menu map; hỏi QA có đóng Q-probe-02 không |
| L3 | Cấu hình từ xa nằm ở icon aria «Điều khiển», không ở drawer chi tiết | TC a.3 mở đúng icon; lệnh máy chỉ chạy khi QA cho phép |
| L4 | Tải sao lưu > 8 giây | Chờ download ≥ 30s |
| L5 | Form ngày nghỉ bắt buộc Trường / Tên / khoảng ngày | Không chấm Lưu khi form còn đỏ |
| L6 | Nhật ký đồng bộ có 4 tab: Điểm danh, Học sinh, SMAS, VNedu | Phủ đủ 4 tab khi test b.15/b.19/a.9 |
| L7 | Lịch sử điểm danh path thật `/bao-cao/diem-danh`. Path `/bao-cao/lich-su-diem-danh` ra trang trắng | Sửa mọi runner FN dùng path đúng |
| L8 | Lọc lớp trên lịch sử là `input[placeholder="Lớp"]`, không phải dropdown. Bấm «+13» là bộ chọn cột | TC b.21 điền ô Lớp; đối chứng lớp không tồn tại → «Không tìm thấy» |
| L9 | Enroll mặt: cắt ảnh rồi mới Lưu. Phải chờ modal đóng và API `student-face/enroll` | Không chấm FAIL nếu chỉ thấy preview mà chưa Lưu |
| L10 | Khôi phục: gắn zip vào input accept `.zip` của khối Khôi phục; UI báo «Đã khôi phục n/n học sinh» | Không dùng ô «Chọn file nén (.zip)» của nhập hàng loạt |
| L11 | Đồng bộ giữa thiết bị: đích là danh sách thẻ máy, không phải dropdown thứ hai | Chọn nguồn xong mới thấy máy nhận |

## Việc QA cần làm trước khi nói test done

1. Chốt phạm vi eAuth (Q-SA-01) và API IOC (b.23).
2. Cho phép hoặc từ chối gửi lệnh máy (a.3) và chuyển dữ liệu giữa 2 máy (b.5).
3. Xem cảnh báo trùng khuôn mặt khi enroll và «Họ tên trên máy» còn trống sau lưu mặt.
4. Lập lịch báo cáo (b.17): lịch đang bật nhưng lần sinh gần nhất «-» — xác nhận có cần chờ chu kỳ không.
5. Xem 4 lô đồng bộ HS lỗi và quyết định có log bug không (H-02).
6. Giữ hoặc đóng SA-001 / SA-002 sau khi QA xác nhận trên tay.
7. Chạy bộ 617 TC nếu test done nghĩa là hết TC, không chỉ danh sách chức năng.
