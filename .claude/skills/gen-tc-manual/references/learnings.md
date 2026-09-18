# Bài học tích lũy — Manual TC

> Cập nhật sau mỗi lần QA chốt ở **gen-tc-manual Phase 6/7**.
> **Morgan** (gen) và **Jordan** (review) bắt buộc đọc file này trước Phase 2 / Bước 0.

Mục tiêu: lần gen/review sau **ít lặp lại** cùng một phản hồi — agent áp dụng quy tắc đã chốt,
không flag lại mục QA đã từ chối sửa.

---

## Quy tắc team đã chốt (áp dụng khi gen mới)

| Ngày | Feature / nguồn | Quy tắc |
|------|-----------------|---------|
| 2026-09-18 | MTTQ PQ-09 Ban DC · QA `sửa đi` (= tất cả #1–#7) | **Role Ban = 2 queue (C-08):** case queue phải khóa tín hiệu 404 (`httpStatusCode=404` / «không tồn tại»), có đối chứng Ban mở được cùng id; chuỗi 09.3→09.5 chỉ dọn cuối 09.5. **CreateManual Ban** cố ý chưa gen (`Q-MTTQ-96`) — R-11 vs perm Create trùng MTTQ. **Gửi MTTQ:** bắt buộc bấm `Xác nhận` / `Xác nhận chuyển` trên modal (thiếu = HS đứng yên, FAIL oan). **PQ-09.6:** CreateManual địa bàn khác, đọc holding bằng UI admin — không phụ thuộc TK Ban xã thứ hai. **Đếm role:** Identity ≥16, không hardcode 13 (`PQ-05.1`/`PQ-08.5`). |
| 2026-09-15 | MTTQ RFT wave 2 · QA «tự đo hết» | Blueprint STT 4/8/12/14/15 duyệt đo thực tế. Jordan Critical: cleanup guest D-01 · không PASS khi chưa chứng minh control · không Failed oan ngành dọc/khác loại (đối chứng LN_198). Xuất file `testcase_lang-nghe_20260915_w2.xlsx` riêng, không ghi đè sha lượt sáng. |
| 2026-08-20 | HKG Smoke Shared | Bộ smoke dùng chung Web+Mobile: ghi nền tảng `[Both]`/`[Web]`/`[Mobile]` đầu tên case; không gen lại module admin đã PASS trên test report khách; chỗ lệch chữ Công bố/Công khai ghi biến thể, không Fail oan (`D-12`). |
| 2026-08-20 | HKG Smoke Shared | Case khởi chạy phiếu từ phiên khi chưa tích hợp Meeting = `Blocked` theo D-04, không ghi Failed. |
| 2026-08-20 | HKG Smoke Shared · Jordan | QA chọn sửa tất cả #1–#8: bỏ deep link SM_07; ghim bước Biểu quyết/Khởi chạy SM_11; Blocked từng phần SM_24; bắt buộc verify A sau ủy quyền SM_42. Thêm UC ghi chú SM_43–45. |
| 2026-08-21 | HKG Smoke Shared · QA review | **Đăng nhập âm tính phải đủ 3 lớp:** sai mật khẩu · email sai định dạng · tài khoản/email không tồn tại — không chỉ có case mật khẩu sai |
| 2026-08-21 | HKG Smoke Shared · QA review | **Quên mật khẩu phải có nhánh email sai định dạng và email không tồn tại**, ngoài happy-path OTP (`D-13`). Web chưa có màn → Not test, không bỏ case |
| 2026-08-21 | HKG Smoke Shared · QA review | **Kết quả phiếu / điểm danh phải assert số liệu đối chiếu nhật ký chạy:** tỉ lệ % · số vote Đồng ý (và phương án khác) · số đã/chưa vote · số đã/chưa tham gia (hoặc vắng). Không chỉ «thấy có %». Không tự đặt ngưỡng đạt (`K-01`) |
| 2026-08-21 | HKG Smoke Shared · QA review | **Lên lịch phiên (Web): phải có happy path set Ngày/Thời gian bắt đầu (+ kết thúc) và các case ngày giờ không hợp lý** (kết thúc trước bắt đầu · ngày kết thúc trước ngày bắt đầu · bỏ trống field bắt buộc). Quá khứ: quan sát chặn/cho phép — **không Fail oan** khi spec chưa cấm (`K-01`). CRUD phiên = Web; APK không bắt (`D-07`) |
| 2026-08-22 | DiGo Wave 1 · Jordan · QA `tất cả` | **Giao nhiệm vụ / cộng dồn báo cáo: bắt buộc 2 thôn (thôn_A + thôn_B)** — một thôn không đo được đã nhận/chưa nhận hay cộng dồn. Thiếu account → Blocked, không hạ scope |
| 2026-08-22 | DiGo Wave 1 · Jordan · QA `tất cả` | **Cảnh báo khẩn trên hệ có dữ liệu thật:** cổng đồng ý QA/PO trong lượt chạy + chỉ thôn test + chỉ in-app; ràng buộc ở `Điều kiện tiên quyết`, không ở expected |
| 2026-08-22 | DiGo Wave 1 · Jordan · QA `tất cả` | **Offline D-12:** thêm case mất sóng **giữa lúc soạn** (khác với tắt mạng trước khi thao tác). Validation: **một field/TC**; giữ tiêu đề QA-AUTOTEST khi thiếu field khác |
| 2026-08-22 | DiGo Wave 1 · Jordan · QA `tất cả` | **Nhóm 7 Quản trị/ATTT** (`D-10`): smoke đăng xuất · nhật ký thao tác · presence phân quyền — không nhầm với lane `security` bị cấm |
| 2026-08-22 | DiGo Wave 1 · Jordan · QA `tất cả` | **TC phụ thuộc:** ghi `- Nếu <TC tiền đề> Failed/Blocked → Blocked` (E-05). Case tạo dữ liệu: ★ ghi ID cleanup ở W1_40/41. Cổng PII evidence → `[GATE-PII]`, không trong bộ TC sản phẩm |
| 2026-08-22 | DiGo Wave 1 · UI probe · QA `tất cả` | **Sau probe live Web:** menu thấy trên build nhưng chưa có TC → bổ sung **UC-15** (W1_50–59): presence/list, drill-down dashboard (chỉ đối chiếu số đo D-13), dò menu thiếu trên sidebar. Không upload/lưu key/ sửa user thật |
| 2026-08-22 | DiGo Wave 1 · QA Phuong bổ sung | **Push App (D-16):** background/tắt → notification → **deep link đúng chi tiết**. **Upload (D-14):** chặn sai định dạng + >15MB. **Idle (D-15):** 15–30p → Login. **Offline (D-12/D-18):** tự gửi không bấm lại (W1_65); timestamp nhận = T1 gửi, timestamp gửi = T1 sync không phải T0 soạn. **Multi-device (D-17):** ghi quan sát máy cũ, chưa chốt policy → Q-DIGO-17 |
| 2026-08-20 | MyMeeting API `/api/v2` · review #3 | **Đo bao phủ endpoint phải khớp `METHOD + path`, không khớp path không.** Spec REST thường có nhiều operation trên cùng path (ở đây: 29 path / 40 operation). Khớp path cho ra con số cao giả. Trước khi đưa số bao phủ vào báo cáo, đối chứng bằng tay ít nhất một endpoint dùng chung path |
| 2026-08-20 | MyMeeting · review #3 | **Endpoint chỉ xuất hiện ở cột `Điều kiện tiên quyết` KHÔNG được tính là đã phủ.** Chỉ lấy từ `Các bước thực hiện` và `Test Data` |
| 2026-08-20 | MyMeeting · review #3, #16, #17 | **Mọi con số trong file giao nộp phải sinh bằng script và đối chứng lại**, không gõ tay. Ba con số sai cùng lúc (bao phủ · số TC chạy được · danh sách ID bị chặn) đều do gõ tay rồi không rà lại sau khi bộ TC đổi |
| 2026-08-20 | MyMeeting · review #9 | **Mọi TC dạng "ghi nhận hành vi" phải có một khối sàn chấm được**: không 5xx · `Content-Type` là JSON · thân không lộ stack trace. TC mà mọi kết cục đều "chấp nhận được" thì không bao giờ bắt được bug |
| 2026-08-20 | MyMeeting · review #10, #11, #12 | **Không ghi cứng mã lỗi khi spec không khai.** Mẫu chuẩn: *"Mã 4xx (kỳ vọng NNN), ghi lại mã thực tế"* + mệnh đề **"KHÔNG được 200"** — vế sau mới là phần chấm được. Nếu mã suy từ một phép đo trên endpoint khác thì phải **ghi rõ nguồn** ngay trong kỳ vọng |
| 2026-08-20 | MyMeeting · review #10 | **Ràng buộc trong spec (`minimum`, `maximum`) cho phép chấm hành vi chặn, KHÔNG cho phép chấm mã trả về.** Hai chuyện khác nhau |
| 2026-08-20 | MyMeeting · review #13 | **Cấm assert mã trạng thái trần** khi hệ có proxy trả `200 + HTML` cho đường dẫn ngoài danh sách. Luôn kèm `Content-Type` hoặc một trường trong body, nếu không case sẽ PASS trên endpoint không tồn tại (`E-01`) |
| 2026-08-20 | MyMeeting · review #8 | **Phép kiểm vệ sinh dữ liệu (`E-01b`) so với phân bố của chính batch, không so ngưỡng tuyệt đối.** Ngưỡng tuyệt đối tự nghĩ ra là bịa (`K-01`), và mâu thuẫn với chính câu "không dùng để chấm đạt/không đạt" thường đi kèm |
| 2026-08-20 | MyMeeting · review #1, #31 | **Blueprint phải tự nhất quán trước khi đóng cổng duyệt: tổng dòng UC = tổng các nhánh con.** Ở đây UC-07 ghi tổng 14 trong khi nhánh con cộng lại 16 → người sinh lấy 14 và **lặng lẽ bỏ mất cả nhánh `[EG]`** |
| 2026-08-20 | MyMeeting · review #4, #5, #26 | **Nhánh đã duyệt trong blueprint mà không sinh TC là Critical**, kể cả khi thay bằng nhánh khác tốt hơn. Muốn đổi thì báo ở Phase 6, không tự thay |
| 2026-08-20 | MyMeeting · review #5 | **Lỗi đã xảy ra thật trên môi trường thật là case bắt buộc, không phải case giả định.** Đối chiếu danh sách lỗi prod với bộ TC trước khi đóng; lỗi xảy ra nhiều nhất mà không có TC là dấu hiệu đọc tài liệu chưa kỹ |
| 2026-08-20 | MyMeeting · review #6 | **Khi spec khai nhiều kiểu dữ liệu khác nhau cho cùng một tên trường, phải có TC kiểm kiểu.** Lỗi kiểu mốc thời gian hỏng **lặng lẽ** (ra 1970 hoặc `Invalid Date`), không phải lỗi HTTP nên không TC nào khác bắt được |
| 2026-08-20 | MyMeeting · review #7 | **Bảng quyết định phải đủ mọi rule khả thi**, nhất là ô đang là bằng chứng cho một ứng viên bug đã ghi nhận. Bỏ ô đó là bỏ bằng chứng |
| 2026-08-20 | MyMeeting · review #14 | **EP và DT sinh cùng một phép đo thì giữ bản DT**, thu hẹp phạm vi bản EP thay vì xoá nếu nó còn được TC khác tham chiếu tới dữ liệu |
| 2026-08-20 | MyMeeting · review #15, #29 | **Không mở lại một nhóm đã đóng** — Excel sẽ có hai dòng nhóm trùng tên. Script xuất phải có guard bắt "nhóm bị mở lại" và "tên case trùng", ngoài guard ID liên tục |
| 2026-08-20 | MyMeeting · review #18 | **Câu hỏi phát sinh trong blueprint phải vào sổ gốc `pending/` ngay, có mã `Q-<XX>-<nn>`.** File `questions_*.md` chỉ là bản trích mang đi hỏi (`K-03`). Câu hỏi chặn TC mà không có trong sổ gốc thì người sau đọc sổ sẽ không thấy |
| 2026-08-20 | MyMeeting · review #19, #33 | **Không gắn tag kỹ thuật cho thứ không phải kỹ thuật.** Cổng quy trình (`E-01`) dùng nhãn riêng, không mượn `[DT]`. TC quy trình để lẫn trong TC sản phẩm làm sai con số bao phủ theo góc rủi ro |
| 2026-08-20 | MyMeeting · review #20, #21 | **Trước khi đánh dấu một nhánh BVA là `⚠0`, quét lại spec cho hết**: `maximum` của một tham số, và **giá trị mặc định** — mặc định tự nó là con số spec khai, kiểm được mà không bịa gì |
| 2026-08-20 | MyMeeting · review #22 | **Hai trường trỏ về nhau giữa hai tài nguyên (A→B và B→A) phải có TC kiểm cả hai chiều.** Đây là chỗ tích hợp hay lệch nhất và không endpoint đơn lẻ nào phát hiện được |
| 2026-08-20 | MyMeeting · review #23 | **Case tải nặng phải có cổng đồng ý riêng trong `Điều kiện tiên quyết`**, ghi rõ: cần đồng ý trong chính lượt chạy · chạy ngoài giờ · chạy từng case · ghi lại hàng đợi trước khi bắn. "Được mutate" **không** bao gồm "được bắn tải nặng" |
| 2026-08-20 | MyMeeting · review #24 | **Không tuyên bố `BLOCKED` khi chưa làm phép kiểm rẻ nhất để gỡ chặn.** Thêm bước 0 đo thực tế; kết quả nào cũng tốt hơn phỏng đoán |
| 2026-08-20 | MyMeeting · review #25 | **Endpoint có cặp "bản công khai / bản có xác thực" phải có TC đối chiếu tập trường.** Khẳng định "bản public không lộ gì" mà không có bản đầy đủ để so thì không kiểm được |
| 2026-08-20 | MyMeeting · review #26 | **TC phụ thuộc TC khác phải ghi rõ: tiền đề FAIL/BLOCKED thì TC này ghi `BLOCKED`, không ghi `Failed`** — tránh một nguyên nhân bị đếm thành nhiều lỗi (`E-05`) |
| 2026-08-20 | MyMeeting · review #30 | **Comment trong mã nguồn của bộ TC cũng viết tiếng Việt có dấu**, nhất quán với nội dung TC |
| 2026-08-20 | MyMeeting · quyết định ở cổng duyệt | **Bộ TC API dùng 9 cột**: 8 cột của `tc-format.md` + `Test Data` chèn giữa `Các bước thực hiện` và `Kết quả mong đợi` |
| 2026-08-20 | MyMeeting · quyết định ở cổng duyệt | **Số do dev trả lời miệng dùng được làm BVA**, nhưng phải ghi rõ nguồn và ngày trong `Điều kiện tiên quyết`, và mở câu hỏi cho phần còn mơ hồ (ở đây: "500 MB" chưa rõ 1024 hay 1000) |
| 2026-08-21 | MyMeeting API · lượt chạy | **Phép kiểm sàn không đủ để kết luận PASS.** Request trả mã hợp lệ + JSON đẹp vẫn có thể **chưa chạm tới thứ TC định đo** — phải soi qua danh sách mẫu `MAU_KHONG_DO_DUOC` trước, khớp thì là `BLOCKED`, xếp trước cả `FAIL`. Dính thật: 9 case tải tệp nhận `429 ProcessingQuotaExceeded` bị báo `PASS` (`E-01b`, `E-04`) |
| 2026-08-24 | MyMeeting sandbox-ui · review Jordan | **Không ghi mật khẩu thật (kể cả của tài khoản mock nội bộ) vào TC/blueprint/report — dùng alias trỏ `account.md`, kể cả khi file chưa gitignore.** Dính thật: mật khẩu `admin`/`staff` của mock nằm trần ở 3 file cùng lúc (`D-04`) |
| 2026-08-24 | MyMeeting sandbox-ui · review Jordan | **Case "tạo trùng khoá" (username/mã định danh) phải dùng dữ liệu test RIÊNG, không tái sử dụng data đang làm tiền đề cho TC khác** — nếu case đó ghi đè thật, mọi TC sau dùng chung data sẽ Pass/Fail oan vì lý do khác hẳn kỳ vọng. Dính thật: `MM_INTEG_19`(cũ) đổi mật khẩu của `qa-test-nv-01` mà `MM_INTEG_21`/`22` vẫn dùng account đó làm tiền đề |
| 2026-08-24 | MyMeeting sandbox-ui · review Jordan | **Mọi TC tạo dữ liệu phải có dòng `★ Sau case: ...` dọn dữ liệu (`D-01`/`D-02`), kể cả khi app tích hợp còn sinh dữ liệu ở HỆ THỨ HAI** (ở đây: cuộc họp tạo qua mock sinh cả phiên bên MyMeeting, mô tả "Created from partner sandbox") — dọn một hệ mà quên hệ kia vẫn là chưa dọn |
| 2026-08-24 | MyMeeting sandbox-ui · review Jordan | **Chuỗi TC phụ thuộc (A tạo data cho B, B cho C...) phải tự khai báo "nếu A Failed/Blocked → Blocked" ở từng TC phụ thuộc** — không đủ để nói chung chung, phải liệt kê đích danh TC tiền đề (`E-05`) |
| 2026-08-24 | MyMeeting sandbox-ui · review Jordan | **Vòng đời (`[ST]`) chỉ có chuyển hợp lệ là vòng đời chưa xong** — bắt buộc ≥3 chuyển ✗ (lặp lại hành động trên đối tượng đã đổi trạng thái, thao tác trên đối tượng đã xoá, thao tác đồng thời từ phiên khác) |
| 2026-08-24 | MyMeeting sandbox-ui · review Jordan | **Blueprint tự hứa một mitigation trong mục ⚠ CHỖ HỞ thì ma trận phủ phải cấp ô cho đúng mitigation đó** — không được để 7 nhánh có tên chiếm hết ô `[EG]` rồi mitigation đã hứa biến mất không dấu vết (lặp lại bài học 2026-08-20 #1/#31 dưới dạng khác) |
| 2026-08-24 | MyMeeting sandbox-ui · QA `tất cả` (43/43, trừ #33) | Khi QA chọn "tất cả" cho một review, **mục nào chính Jordan tự đánh dấu "ngoài phạm vi blueprint đã duyệt, cần QA quyết riêng" thì KHÔNG tự áp** — báo lại riêng, không gộp vào "tất cả". Dính ở đây: Missing-07 (bảng quyết định `[DT]` mới cho UC-04) |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` (36/36) | **Spec thay luồng thì phải rà bộ TC CŨ tìm case chọi, không chỉ gen bộ mới.** Hai bộ mâu thuẫn nằm cạnh nhau còn tệ hơn thiếu phủ: người chạy không biết theo bên nào, và case cũ sẽ log bug không tồn tại. Dính thật: 22 case cũ đo CAPTCHA / gửi ẩn danh / gửi không cần tài khoản trong khi luồng mới bỏ cả ba |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Xoá case cũ thì phải để lại vết tại chỗ, giữ nguyên số hiệu, và truy ngược dây phụ thuộc.** Không đánh số lại (hỏng truy vết git). Bắt buộc kiểm ba thứ trước khi xoá: fixture nào **mất nguồn tạo** · TC nào còn khai fixture đó · script automation nào mất TC nguồn. Dính thật: xoá `PUB-02.6` làm `FIX-09` mất nguồn, kéo theo `PUB-06.3`/`SEC-03`/`SEC-04` sẽ `BLOCKED` mà không ai biết vì sao |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Case cũ chỉ *nghi* lệch thì giữ + treo câu hỏi, không xoá.** Xoá theo suy đoán = mất phủ đúng thứ đang chạy thật trên môi trường. Ở đây giữ `PUB-04`/`PUB-05` và mở `Q-MTTQ-77` (form cũ còn sống không), hạn trả lời **trước lượt chạy đầu tiên** |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Case cũ chấm một hành vi là "lỗ hổng" mà BA vừa chốt hành vi đó là ĐÚNG thì phải xoá, không sửa kỳ vọng cho qua.** Giả thiết của case đã sai từ gốc. Dính thật: `PQ-06.5` coi đường tắt «Trả kết quả» là lỗ hổng quy trình, D-06 A-05 chốt mọi cơ quan **được phép** xử lý ngay. Lưu ý bản automation cùng ID có thể đã đúng — kiểm riêng, đừng xoá kèm |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Spec gần như không có ngưỡng số thì `[BVA]` phải ít, và mỗi ngưỡng dùng được phải trích được nguồn.** 150 TC chỉ ra 10 `[BVA]`, cả ba ngưỡng đều có nguồn (D-06 M-01 · số in trên form đọc lúc chạy · `SLA-TEST.md` do QA tự cấu hình). Blueprint đầy `⚠0` là **kết quả đúng**, không phải blueprint kém — ép cho đủ `[BVA]` mới là bịa (`K-01`) |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Kết luận «QA suy luận, BA chưa ký» phải đi vào TC dưới dạng đo, và phải nói rõ trong chính TC.** Không được nâng lên thành kỳ vọng cứng chỉ vì nó nằm trong `decisions.md`. Ở đây: D-06 `M-22` và *(audit)* — TC ghi «hành vi khác thì ghi nhận kèm trích D-06, không chấm Failed» |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Nhánh Dev chưa làm thì CỐ Ý CHƯA GEN, và phải ghi ra là cố ý.** Gen trước thì cả nhánh `BLOCKED` lúc chạy rồi phải viết lại khi Dev xong — mất công hai lần và làm loãng tỉ lệ `BLOCKED` của batch. Ở đây: dân sửa+gửi lại (`Q-MTTQ-62`), nhánh Trung ương (`Q-MTTQ-76`) |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **File `questions_*.md` phải tách rõ ba loại**: (A) câu hỏi làm TC *không chấm được* · (B) câu hỏi làm *không sinh được TC nào* · (C) câu hỏi về *phạm vi phủ*. Gộp chung thì loại (B) vô hình — người đọc bộ TC tưởng đã phủ đủ trong khi đó là lỗ trống |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Chuỗi TC dùng chung một hồ sơ: khai fixture trong-batch, chỉ dọn ở case đóng chuỗi, và ghi rõ dải TC dùng chung** (`fixture(tên, từ, đến)` + `donChuoi()`). Dọn giữa chuỗi thì mọi case sau `BLOCKED`; không dọn cuối chuỗi thì vi phạm `D-01` |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Hệ có xoá mềm thì «đã xoá» chưa chắc đã sạch.** Câu dọn chuẩn phải gồm: mở lại danh sách → **tick cờ «hiển thị đã xoá/thu hồi» + bấm Lọc** → xác nhận mất ở **cả hai** chế độ xem. Thiếu vế tick cờ là `D-02` chỉ làm một nửa |
| 2026-08-26 | MTTQ Lắng nghe · QA `tất cả` | **Bộ TC lớn thì tách `tc-data/_chung.js` cho hằng số và câu lặp** (cảnh báo chưa build · câu dọn · alias tài khoản · trích quy tắc). Viết tay mỗi chỗ một kiểu thì sửa một luật phải sửa 150 chỗ, và chắc chắn sót |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 QA Phuong | **Trường nhập kiểu số cho dữ liệu KHÔNG phải số học (số điện thoại, mã) phải có case: số 0 ở đầu bị cắt · dấu trừ/số âm · thập phân · ký hiệu khoa học «1e10».** Đây là bất biến chấm được ngay, KHÔNG chờ câu hỏi định dạng — ép kiểu số làm hỏng số điện thoại (0912… → 912…) là lỗi thật. Bộ EP «abc/độ dài» ban đầu bỏ sót cả cụm này |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 | **Vòng đời `[ST]` có SLA/hạn phải phủ chuyển NGƯỢC và LÒNG VÒNG, không chỉ đi tới.** A→B→A (trả lại rồi nhận lại) · A→B→C→A · hồ sơ đã quá hạn rồi chuyển đơn vị. Bất biến chấm ngay: hạn không rỗng/không Invalid Date, một hồ sơ không bị đếm quá hạn ở hai đơn vị. Chính sách tính (reset/cộng dồn) thì đo, mở câu hỏi |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 | **Dữ liệu mồ côi là cụm case riêng: tài nguyên (tài khoản/đơn vị) đang GIỮ dữ liệu bị vô hiệu hoá thì dữ liệu đi đâu.** Bất biến: không mồ côi hoàn toàn (mất khỏi mọi hàng đợi + mọi quyền), và vô hiệu hoá tài khoản phải chấm dứt phiên đang mở (nếu không là lỗ hổng). Dùng tài khoản/đơn vị QA-AUTOTEST, KHÔNG disable tài khoản thật, và ★ kích hoạt lại + verify sau case |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 | **Xung đột thao tác tay với job tự động (cronjob) là bề mặt race riêng, khác «hai người dùng đồng thời».** Căn thời điểm job chạy trùng lúc user thao tác. Bất biến: trạng thái cuối nhất quán (không vừa Đạt-đóng vừa Quá hạn), không mất kết quả vừa nộp. Khó tái hiện thủ công → ghi rõ có thể cần Dev env/automation, hỏi Dev lịch job trước |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 | **«Nguồn chân lý» khi dữ liệu bị biên soạn phải tách hai câu hỏi: (a) hiển thị bản nào ở TỪNG đối tượng xem** (kênh cá nhân vs cổng công khai là hai case khác nhau — đừng gộp) **và (b) bản gốc có lưu bất biến không.** (b) là bất biến chấm ngay độc lập với (a): mất bản gốc = lỗi truy vết dù công khai hiển thị bản nào |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 | **Case lane security (idempotency API, IDOR/BOLA, stored XSS, zip bomb, polyglot) được VIẾT nhưng phải gắn cổng môi trường cứng trong `Điều kiện tiên quyết`:** KHÔNG chạy trên UAT có dữ liệu công dân thật; cần môi trường riêng/ẩn danh + người dùng gọi tên lane security trong chính lượt chạy; trên UAT → BLOCKED. Viết TC ≠ chạy TC — viết luôn, chạy thì chờ cổng |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 | **Bổ sung sau khi bộ TC đã đánh số thì để FILE RIÊNG nối cuối danh sách xuất (`bo-sung.js`), giữ nguyên ID cũ.** Chèn vào giữa buộc đánh số lại, hỏng mọi dẫn chiếu ở blueprint/questions/pending (`K-06`). Guard «nhóm bị mở lại» không vướng vì mỗi nhóm bổ sung là chuỗi tên mới |
| 2026-08-28 | HKG Smoke · UI gap probe | **Sau probe live web, bổ sung UC riêng cho menu/UI thấy được nhưng smoke chưa phủ** (ủy quyền menu · thư ký/hỗ trợ · duyệt phiên · quản trị tab · lịch web Tuần/Ngày/Tháng · thông báo mời). File `tc-data/bo-sung-ui-gap.js` SM_59…77. Case phụ thuộc `/scheduler` ghi BLOCKED khi AccessDenied — không Failed oan. |
| 2026-08-28 | HKG Smoke supplement · Jordan · QA `tất cả` | **Không tái dùng mã Q-HKG-11…15 đã đóng** — bộ bổ sung dùng Q-HKG-16…20. Case đổi trạng thai phiên **chỉ** QA-AUTOTEST-* (không `QA_Qc`). Fixture DUYET1: SM_66→67. `ho_tro`: bước 0 xác minh nhóm Hỗ trợ. SM_73: assert **tên hiển thị**, thiếu fixture → BLOCKED. PRE_ACC 77 TC: `hopkhonggiay` qua `_chung.js`. Missing #29–36 ngoài blueprint: không gộp «tất cả». |
| 2026-08-28 | HKG · Missing + admin smoke | QA yêu cầu bổ sung Jordan Missing #29–#36 (`SM_87…94`) + admin smoke mở list (`SM_95…105`, `admin_A` only). **Không** CRUD hàng loạt — reuse INVENTORY-reuse-pass. SM_89 cần 3 alias. Tổng **105 TC**. |
| 2026-08-28 | HKG Full REG · Jordan · QA `tất cả` (35/35) | **Catalog + builder không được sinh 290 dòng «ruột trống».** Mỗi nhánh phải có `groupTag` ghép (`[EP/EG]`) ở meta branch; kỳ vọng blocked/D-04/D-17/spec **trước** nhánh invalid; **cấm** default «Kết quả khớp mô tả nghiệp vụ»; EG dùng `negativeExpected()` (a/b/c + bất biến); case quan sát dùng `observeExpected()`; override tay trong `reg-overrides.js` cho case mẫu Jordan + delta smoke (#14). |
| 2026-08-28 | HKG Full REG · Jordan · QA `tất cả` | **Bổ sung sau khi đã đánh số 001…290 → file `reg-supplement.js` + ID hậu tố** (`211_1…211_5`, `005_1`, `082_1`…) — không đánh số lại 212–290 (`K-06`). Script gen bắt buộc `validateTestCases`: ID liên tục, không trùng tên, không mở lại nhóm Excel. |
| 2026-08-28 | HKG Full REG · Jordan · QA `tất cả` | **8 charter ET blueprint phải có file charter riêng** (`charters_HKG_full_*.md`) — không thay bằng TC scripted. Fixture `QA-AUTOTEST-REG-*` chỉ tham chiếu khi case tạo; `objectLabel` đúng module (phiên/tài liệu/phiếu/ủy quyền). Case trùng smoke → delta + `extraPre` trỏ `HKG_SM_xx`, không copy nguyên bước. |
| 2026-08-28 | HKG Full REG · Jordan · QA `tất cả` | **Nhãn nhóm smoke gộp tag:** `[EP/ST]` · `[ST/EG/DT]` · `[EP/DT]` — không `[EP]/ST]`. F07 Vote blueprint = 7 TC (REG_179–185); REG_186–188 = phiếu trống / vote trống / D-04 in-phiên. |
| 2026-08-28 | HKG · re-check sau UI probe | **Sau mỗi UI probe phải chạy bước đối chiếu shell → TC, không chỉ map luồng nghiệp vụ:** (1) lấy `nav[]` từ `scan.json`; (2) grep bộ TC hiện có theo từng nhãn control; (3) control probe thấy mà TC = 0 → sinh UC shell (EN/VI · theme · đăng xuất · tài khoản · tải app · chuông · 404…) hoặc ghi `pending/`. Lượt bổ sung UC-15…22 sót toàn bộ case shell vì chỉ map luồng phiên họp. |
| 2026-08-27 | MTTQ Lắng nghe · review đợt 2 | **Trước khi thêm case theo feedback, RÀ case cũ để mở rộng thay vì trùng.** Ghi rõ quan hệ «mở rộng LN_xx» (double-click UI→API, chặn UI→chặn API, hiển thị an toàn→stored XSS thực thi). Feedback «thiếu X» đôi khi X đã có một phần — nêu phần đã có để người đọc không tưởng trùng |
| 2026-09-15 | MTTQ LN Excel RFT · Jordan · QA `tất cả` | **Đợt RFT Excel: nối `bo-sung-rft.js` vào xuất, file Excel mới theo ngày (`testcase_…_20260915.xlsx`), giữ LN_01…170.** Fixture chuỗi (`DASH`/`XL`/`MED`/`DT1`) — không `don()` giữa chuỗi. **Failed vs BLOCKED chưa build** thành hằng `PHAN_BIET_BLOCKED` trong `_chung.js`. Trích STT vào `docs/RFT-EXCEL-2026-09-15.md`; cổng Q-84…90 → `decisions.md` D-RFT-84…90 (không để chỉ trong chat). |
| 2026-09-15 | MTTQ LN Excel RFT · QA `tất cả` | **TC phát sinh Jordan đánh «ngoài blueprint» (LN_205+) và sửa TC bộ cũ ngoài RFT (vd LN_82) KHÔNG gộp vào `tất cả`** — báo lại riêng. GATE-CLEANUP (LN_183) được đổi nhãn nhóm nhưng vẫn giữ trong file xuất. |
| 2026-09-15 | MTTQ LN Excel RFT · QA duyệt phát sinh | QA trả lời «có» → sinh `LN_205`…`LN_214` (LN_211 = mốc Not test dẫn chiếu LN_68/165). Xuất lại Excel 214 TC tổng. |

---

## Mẫu đã chấp nhận — Jordan không flag lại

| Mẫu | Ghi chú |
|-----|---------|
| Kỳ vọng dạng *"Mã 4xx (kỳ vọng NNN), ghi lại mã thực tế"* + *"KHÔNG được 200"* | Chuẩn cho mọi case âm tính khi spec không khai mã lỗi (QA chốt 2026-08-20) |
| TC "ghi nhận hành vi" liệt kê các nhánh có thể thay vì chấm đúng/sai | Được phép **khi và chỉ khi** spec thật sự im lặng, và **phải kèm khối sàn** (không 5xx · JSON · không lộ stack trace) |
| Ghi chú `★ Sau case: xoá/khôi phục …` ở cuối `Kết quả mong đợi` | Cách ghi cleanup `D-01` trong bộ TC API |
| Mượn endpoint nội bộ để dọn dữ liệu, kèm câu ghi rõ "ngoài bề mặt đối tác" | Chấp nhận được khi bề mặt đối tác không có đường dọn — nhưng phải ghi rõ trong báo cáo |

---

## Phát hiện đã báo nhưng QA giữ nguyên

| Ngày | # issue | TC-ID | Lý do QA giữ nguyên |
|------|---------|-------|---------------------|
| _(chưa có — lượt 2026-08-20 QA chọn `sửa tất cả`, không bỏ mục nào)_ | | | |

---

- 2026-08-21 · MyMeeting API: **bỏ mẫu vệ sinh `401 + thân rỗng = phiên bị vô hiệu`** — nó chụp nhầm ba case *cố ý* đo phản hồi `401` (`MM_API_08/09/42`). Muốn bắt sự cố phiên phải nhìn ở mức cả lượt chạy, không nhìn từng request.

## Cách ghi thêm (agent tự làm, không hỏi)

Sau Phase 6 khi user chốt xuất:

1. Mỗi mục user chọn **sửa** → rút thành 1 dòng trong **Quy tắc team đã chốt**.
2. Mỗi mục user **từ chối / bỏ qua** kèm lý do → 1 dòng trong **Phát hiện đã báo nhưng QA giữ nguyên**.
3. Mẫu format/expected team chấp nhận lặp lại → **Mẫu đã chấp nhận**.

Không xóa dòng cũ — chỉ append. Giữ tối đa ~30 dòng mỗi bảng; khi quá dài, gộp các quy tắc trùng ý.
