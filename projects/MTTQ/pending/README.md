# Câu hỏi chưa ai chốt — MTTQ Cao Bằng

Chốt được rồi thì chuyển sang `../decisions.md` và **xoá khỏi đây** (`K-03`).

---

### Q-MTTQ-55…57 · Ba câu hỏi màn Tổng quan
- **Điền vào:** `README.md` — phần mô tả màn Tổng quan; và `testcases/tongquan/` cho các case đang BLOCKED
- **Phát sinh:** nhóm `TQ` — chi tiết ở `tongquan/tai-lieu/man-hinh-tong-quan.md` §5
- **Cần ai trả lời:** khách hàng
- **Ảnh hưởng:** hiện không còn case TQ nào `BLOCKED` (sheet 07/10). `Q-MTTQ-58` đã chốt → `decisions.md` `D-22`

---

### Q-MTTQ-61 · Có hệ dev/staging riêng ngoài UAT không?
- **Điền vào:** `README.md` §6 — dòng "Hệ khác cùng tồn tại"
- **Phát sinh:** rà README theo mẫu chuẩn 2026-08-19
- **Vấn đề:** chỉ biết một URL là UAT `ubmattran-caobang.ddns.net`. Nếu có hệ thứ hai (dev/staging)
  thì phải ghi cả danh sách kèm cảnh báo `E-02` — chạy nhầm hệ **không** làm script chết, nó cho ra
  báo cáo hợp lý và sai.
- **Ảnh hưởng:** không chặn gì hiện tại, nhưng là rủi ro âm thầm nếu về sau có người chạy nhầm
- **Cần ai trả lời:** Dev / QA
- **Cập nhật 2026-09-03 (probe app di động):** app `caobang.langnghedannoi` bundle `.env` **và**
  `.env.development` — **cả hai** trỏ `https://ubmattran-caobang.ddns.net`. Chưa thấy host thứ hai
  từ phía app. Vẫn cần Dev xác nhận có hệ dev/staging tách biệt không. Xem
  `testcases/lang-nghe/UI-PROBE_20260903.md`.

---

### Q-MTTQ-62 · Hồ sơ bị trả lại — dân sửa và gửi lại (chờ Dev)
- **Điền vào:** `docs/update/lang-nghe-dan-noi/LUONG-HE-THONG.md` §3–§4; chi tiết gửi Dev:
  `docs/update/lang-nghe-dan-noi/DEV-HANDOFF.md`
- **Phát sinh:** BA câu **14** (2026-08-26). QA làm rõ: “a Hoàng” = **Dev**. **Không** từ câu 5 hay câu 6.
- **Vấn đề:** Cần thêm luồng: HS **bị trả lại** → dân **sửa + gửi lại**. Khác với “không đồng ý KQ” (= mở HS mới, câu 6) và khác “đã gửi” (= không sửa, câu 5).
- **Ảnh hưởng:** case trả lại / từ chối phía cổng dân; sau khi Dev xong mới gen TC đầy đủ nhánh này
- **Cần ai trả lời / làm:** **Dev a Hoàng** (rồi QA cập nhật LUONG + đóng pending)

---

### Q-MTTQ-32 · Độ dài tối đa nội dung kiến nghị
- **Điền vào:** `docs/update/lang-nghe-dan-noi/LUONG-HE-THONG.md` §3 — bảng trường của form gửi kiến nghị
- **Phát sinh:** nhóm `PUB` từ trước; nay chặn tiếp `LN_69` của bộ «Lắng nghe dân nói»
- **Vấn đề:** không có giới hạn chính thức thì không viết được case biên độ dài, chỉ đo được
- **Ảnh hưởng:** `LN_69` (đang ở dạng đo, không chấm)
- **Cần ai trả lời:** BA / Dev

---

## Phát sinh từ đợt gen TC «Lắng nghe dân nói» — 2026-08-26

Mười ba câu dưới đây làm cho **26 test case** trong `testcases/lang-nghe/` phải viết ở dạng
«đo rồi ghi nhận, không chấm đạt/không đạt» (`K-01`). Trả lời được câu nào thì sửa case tương ứng
thành có kỳ vọng cứng.

### Q-MTTQ-65 · Mở khoá tài khoản người dân — ai mở, bằng cách nào, bộ đếm về 0 khi nào
- **Điền vào:** `decisions.md` D-06 · M-01 (bổ sung vế mở khoá)
- **Phát sinh:** BA chốt «khoá sau 5 lần sai MK» nhưng không nói đường ra
- **Vấn đề:** không có cơ chế mở khoá thì chuỗi ngưỡng khoá chỉ chạy được **một lượt** cho mỗi lần
  cấp tài khoản mới — lượt sau phải xin tài khoản mới, không recheck được
- **Ảnh hưởng:** `LN_21` (case dựng tiền đề), `LN_25…LN_28`, `LN_41`
- **Cần ai trả lời:** Dev

### Q-MTTQ-66 · Quy tắc mật khẩu người dân: độ dài tối thiểu, loại ký tự bắt buộc
- **Điền vào:** `LUONG-HE-THONG.md` §3.3
- **Vấn đề:** không có ngưỡng thì không sinh được case biên độ dài mật khẩu
- **Ảnh hưởng:** nhánh `[BVA]` mật khẩu của UC-01 — **chưa sinh case nào**
- **Cần ai trả lời:** BA / Dev

### Q-MTTQ-67 · OTP: hiệu lực bao lâu, nhập sai mấy lần thì chặn, gửi lại tối đa mấy lần
- **Điền vào:** `LUONG-HE-THONG.md` §3.2
- **Ảnh hưởng:** `LN_12`, `LN_13`, `LN_38`, `LN_39`, `LN_40` (đều đang ở dạng đo)
- **Rủi ro kèm theo:** không giới hạn gửi lại thì cổng OTP thành kênh lạm dụng SMS
- **Cần ai trả lời:** Dev

### Q-MTTQ-68 · Định dạng và độ dài số điện thoại đăng ký
- **Điền vào:** `LUONG-HE-THONG.md` §3.3
- **Vấn đề:** §3.3 chỉ ghi «bắt buộc», không nói 10 số hay đầu số nào hợp lệ
- **Ảnh hưởng:** `LN_03`
- **Cần ai trả lời:** BA

### Q-MTTQ-69 · Giới hạn dung lượng tệp trên form gửi kiến nghị MỚI
- **Điền vào:** `LUONG-HE-THONG.md` §3 — bảng trường của form
- **Vấn đề:** ngưỡng 20MB là số đọc trên form công khai **cũ** `/gui-phan-anh`. Form mới của
  «Lắng nghe dân nói» là form khác — không được mặc định giống nhau
- **Ảnh hưởng:** `LN_64`, `LN_65`, `LN_66` — cả ba đang bắt tester đọc ngưỡng trên form trước khi chạy;
  form không in ngưỡng nào thì cả ba `BLOCKED`
- **Cần ai trả lời:** BA / Dev

### Q-MTTQ-70 · Đổi email sau đăng ký có bắt xác minh không
- **Điền vào:** `decisions.md` D-06 · C-10
- **Vấn đề:** C-10 chỉ chốt OTP cho việc đổi **số điện thoại**, im lặng về email
- **Ảnh hưởng:** `LN_44`, `LN_48`
- **Cần ai trả lời:** BA

### Q-MTTQ-71 · Đơn vị hỗ trợ được làm gì, và quyền còn lại khi hồ sơ sang bước khác
- **Điền vào:** `decisions.md` D-06 · M-19
- **Phát sinh:** M-19 chỉ chốt «xử lý chính đóng hồ sơ cuối». Trùng phạm vi với **M-18** đang treo
  trên `REVIEW-BA-CONFIRM.md` §B
- **Ảnh hưởng:** `LN_107`, `LN_110`
- **Cần ai trả lời:** BA

### Q-MTTQ-72 · SLA: mốc bắt đầu của vòng xử lý lại, và «đúng hạn» tính là còn hạn hay quá hạn
- **Điền vào:** `docs/update/lang-nghe-dan-noi/SLA-TEST.md`
- **Vấn đề:** D-06 M-16 chỉ chốt «SLA bắt đầu từ khi đơn vị nhận». Hồ sơ bị trả lại rồi nhận lại thì
  tính từ đâu, và tại đúng thời điểm chạm hạn thì hồ sơ đã quá hạn chưa — đều chưa ai nói
- **Ảnh hưởng:** `LN_136`, `LN_138`
- **Cần ai trả lời:** BA

### Q-MTTQ-73 · Vòng đời hồ sơ: đảo ngược kết quả đã Đạt, và hai cán bộ thao tác đồng thời
- **Điền vào:** `LUONG-HE-THONG.md` §4.1
- **Vấn đề:** (a) hồ sơ đã đánh giá Đạt có được trả lại nữa không; (b) hai cán bộ cùng đơn vị sửa
  cùng một hồ sơ từ hai phiên thì hệ nên chặn hay ghi đè
- **Ảnh hưởng:** `LN_116`, `LN_119`
- **Cần ai trả lời:** BA / Dev

### Q-MTTQ-74 · Cổng người dân trên thiết bị di động là ứng dụng riêng hay web co giãn
- **Điền vào:** `README.md` §6 — danh sách hệ và kênh truy cập
- **Phát sinh:** design 316-1011 vẽ 4 màn mobile (Tin tức · Dashboard · Thông tin cá nhân ·
  Kiến nghị đã gửi); `UPDATE.md` §3 M-02 xếp cả khối là MỚI
- **Ảnh hưởng:** `LN_83` — không có bản mobile nào thì `BLOCKED`
- **Cần ai trả lời:** BA / Dev
- **Trả lời một phần 2026-09-03 (probe):** **CÓ ứng dụng riêng** — `caobang.langnghedannoi` v1.0.2
  (Flutter), trỏ cùng UAT. → `LN_83` **hết BLOCKED** về mặt "có bản mobile hay không". **NHƯNG**
  4 màn app (Trang chủ · Gửi KN · Tra cứu · Tin tức + Đăng nhập nội bộ) **không khớp** 4 màn Figma
  316-1011 (Dashboard/Thông tin cá nhân/Kiến nghị đã gửi cần tài khoản dân — app không có). Chưa
  đóng hẳn: cần BA xác nhận app này có phải "cổng người dân" theo design không, hay là kênh khác.
  Xem `testcases/lang-nghe/UI-PROBE_20260903.md` + **Q-MTTQ-82**.

### Q-MTTQ-75 · Tiêu chí nhãn báo cáo tiến độ: đạt tiến độ với chậm tiến độ tính theo gì
- **Điền vào:** `LUONG-HE-THONG.md` §3.5 · `decisions.md` D-RFT-91
- **Vấn đề:** ghi chú 316-992 có 4 nhãn nhưng không nói nhãn dựa vào SLA hay dựa vào bước
- **BA trả lời một phần (2026-09-15):** báo cáo **tự lập**; hoàn thành = kiến nghị đã xử lý; chưa hoàn thành; **chậm tiến độ = vượt SLA đã cài**. Chưa nói rõ «đạt tiến độ» tính thế nào (còn trong hạn? đang xử lý?)
- **BA bổ sung (2026-09-17 · Phuong chuyển):** chưa hoàn thành + **còn trong hạn** → chỉ **«Chưa hoàn thành»**; quá tiến độ + chưa hoàn thành → **«Chưa hoàn thành, Chậm tiến độ»**. (Không gắn «đạt tiến độ» cho case chưa xong trong hạn.)
- **Đo UAT 15/09 + 17/09:** hệ vẫn ghi «Chưa hoàn thành, đạt tiến độ» cho case trong hạn → **lệch** rule mới
- **QA 17/09:** đã log **L-25** · ADO Portal **#8081**
- **Ảnh hưởng:** `LN_82` · `LN_187`…`LN_191`
- **Còn treo:** nhãn khi **đã hoàn thành** có giữ «đạt tiến độ» không (BA chưa nói)
- **Trạng thái:** rule chưa-xong **đã chốt + đã vào sổ + đã có Issue ADO**; phần «Hoàn thành, …» còn mở

### Q-MTTQ-76 · Nhánh Trung ương (`QT_TINH` B5 · `CENTRAL_FOLLOWING`) còn dùng không
- **Điền vào:** `docs/update/lang-nghe-dan-noi/UPDATE.md` Đ-04
- **Vấn đề:** hệ cũ có nhánh này, Figma mới không vẽ. `UPDATE.md` đã ghi «không xoá case, probe UAT
  hoặc hỏi BA» — tới nay chưa probe, chưa hỏi
- **Ảnh hưởng:** chưa gen TC nào cho nhánh Trung ương
- **Cần ai trả lời:** BA

### Q-MTTQ-77 · Form công khai cũ `/gui-phan-anh` còn chạy song song với cổng mới không
- **Điền vào:** `README.md` §6 và `UPDATE.md` Đ-05
- **Phát sinh:** ngày 2026-08-26 QA đã **xoá 22 test case cũ** chọi luồng mới (`PUB-02` gửi không cần
  tài khoản, `PUB-03` CAPTCHA, hai case ẩn danh, `INT-04.11`, `PQ-06.5`) theo quyết định của QA lead
- **Vấn đề:** nếu form cũ vẫn sống trên UAT thì đang **mất phủ** đúng thứ đang chạy thật. Câu này phải
  trả lời trước lượt chạy đầu tiên
- **Ảnh hưởng:** phạm vi phủ của cả hai bộ `PUB` và `lang-nghe`
- **Cần ai trả lời:** Dev (probe UAT là đủ)
- **Cập nhật 2026-09-03 (probe app di động):** app `caobang.langnghedannoi` v1.0.2 có **nguyên
  luồng gửi ẩn danh + CAPTCHA + mã tra cứu** (không cần đăng nhập) — bằng chứng mạnh rằng luồng cũ
  **còn sống**, ít nhất trên kênh app. Bài "Hướng dẫn" trong tab Tin tức của app cũng ghi rõ
  "không cần đăng nhập". Xem `testcases/lang-nghe/UI-PROBE_20260903.md` §2.2 + §3.
- **Cập nhật 2026-09-16 (Web — Phuong chốt D-RFT-92):** Web bắt ĐK/ĐN để gửi; ẩn danh chỉ che công khai,
  admin vẫn thấy. `/gui-phan-anh` là form đang dùng trên Web UAT. **Chưa đóng hết** — còn App (Q-82)
  và câu «có cổng mới tách khỏi `/gui-phan-anh` không».

---

## Phát sinh từ review QA «Lắng nghe dân nói» đợt 2 — 2026-08-27

Bốn câu dưới đây từ feedback QA 2026-08-27 (edge chưa phủ về SLA vòng lặp, dữ liệu mồ côi, xung đột
với job tự động, nguồn chân lý). Đã sinh **case ở dạng «đo, không chấm»** trong
`testcases/lang-nghe/tc-data/bo-sung.js` (`LN_155`…`LN_164`), chờ câu trả lời để chuyển thành kỳ
vọng cứng.

### Q-MTTQ-78 · SLA khi chuyển ngược và lòng vòng
- **Điền vào:** `docs/update/lang-nghe-dan-noi/SLA-TEST.md` (bổ sung mục vòng lặp); mở rộng `Q-MTTQ-72`
- **Vấn đề:** ba chỗ chưa ai chốt: (a) hồ sơ bị trả lại rồi nhận lại (A→B→A) thì SLA vòng hai tính
  từ mốc nào; (b) chuyển lòng vòng nhiều chặng (A→B→C→A) thì SLA reset mỗi chặng hay cộng dồn cả
  vòng đời; (c) hồ sơ đang quá hạn được chuyển sang đơn vị mới thì nhãn quá hạn theo hồ sơ hay theo
  chặng, và có bị đếm trùng ở hai đơn vị trên thẻ thống kê không
- **Ảnh hưởng:** `LN_155`, `LN_156`, `LN_157`
- **Cần ai trả lời:** BA (chính sách) + Dev (cách hiện thực)

### Q-MTTQ-79 · Dữ liệu mồ côi khi vô hiệu hoá tài khoản/đơn vị đang giữ hồ sơ
- **Điền vào:** `LUONG-HE-THONG.md` §4.1 (bổ sung mục quản trị tài khoản)
- **Vấn đề:** cán bộ (hoặc cả đơn vị) đang giữ hồ sơ bị Admin vô hiệu hoá thì hồ sơ **kẹt** ở người
  đã bị vô hiệu hay **trả về** hàng đợi chung của đơn vị / lên cấp trên? Enable lại thì hồ sơ có về
  chỗ cũ không?
- **Ảnh hưởng:** `LN_158`, `LN_159`, `LN_160`
- **Bất biến đã chốt được (không chờ trả lời):** hồ sơ KHÔNG được mồ côi hoàn toàn (biến mất khỏi
  mọi hàng đợi và mọi quyền), và vô hiệu hoá tài khoản phải chấm dứt phiên đang mở (`LN_160`)
- **Cần ai trả lời:** Dev + BA

### Q-MTTQ-80 · Xung đột thao tác tay với job tự động (cronjob quá hạn)
- **Điền vào:** `LUONG-HE-THONG.md` §3.5 (báo cáo tiến độ / SLA)
- **Vấn đề:** cán bộ bấm «Đánh giá» đúng lúc job đánh dấu «Quá hạn» chạy — ai thắng, hệ có khoá
  (optimistic/pessimistic lock) không? Hồ sơ có thể rơi vào trạng thái mâu thuẫn (vừa Đạt-đóng vừa
  Quá hạn) không?
- **Ảnh hưởng:** `LN_161`, `LN_162`
- **Lưu ý thực thi:** khó tái hiện thủ công (phải căn thời điểm job) → có thể cần chạy trên môi
  trường Dev hoặc bằng automation. Hỏi Dev lịch chạy job trước
- **Bất biến đã chốt được:** trạng thái cuối phải nhất quán, không lỗi 5xx, không mất kết quả vừa nộp
- **Cần ai trả lời:** Dev

### Q-MTTQ-81 · Nguồn chân lý — cổng công khai hiển thị bản gốc hay bản Ban biên soạn
- **Điền vào:** `decisions.md` D-06 (mở rộng `M-22`, hiện mới chốt phía kênh cá nhân và còn là «QA
  suy luận, chưa BA ký»)
- **Vấn đề:** khi Ban biên soạn lại nội dung kiến nghị, **cổng công khai** (người ngoài xem) hiển
  thị bản gốc người dân gửi hay bản đã biên soạn? Khác với `LN_94` (đã đo phía kênh cá nhân của
  người dân)
- **Ảnh hưởng:** `LN_163`
- **Bất biến đã chốt được (không chờ trả lời):** bản gốc người dân gửi phải được **lưu bất biến**,
  truy được để đối chứng dù công khai hiển thị bản nào (`LN_164`) — mất bản gốc là lỗi truy vết
- **Cần ai trả lời:** BA

---

## Phát sinh từ probe app di động «Lắng nghe dân nói» — 2026-09-03

### Q-MTTQ-82 · App di động v1.0.2 đi ngược D-06 (login / CAPTCHA / ẩn danh) — theo spec nào?
- **Điền vào:** `decisions.md` D-06 (làm rõ phạm vi áp dụng: web / mobile / cả hai) và `README.md` §6
- **Phát sinh:** probe `testcases/lang-nghe/UI-PROBE_20260903.md` §3. App `caobang.langnghedannoi`
  v1.0.2 (cùng UAT) hiển thị **ngược cả ba** điểm D-06 đã chốt cho «Lắng nghe dân nói»:
  | D-06 / blueprint | App di động | Bằng chứng |
  |---|---|---|
  | bắt buộc đăng nhập mới gửi KN | "Không cần đăng nhập… nhận mã để theo dõi" | `evidence/02_guiKN` |
  | không còn CAPTCHA | có mục "Xác minh" + CAPTCHA ảnh | `evidence/04_guiKN_captcha_submit` |
  | không còn gửi ẩn danh | checkbox "Tôi muốn gửi ẩn danh" | `evidence/02_guiKN` |
  Ngoài ra app **không có đăng ký tài khoản người dân** (login ghi "Dành cho nhân sự được cấp tài
  khoản", app tự mô tả là "Ứng dụng hỗ trợ xử lý hồ sơ nội bộ").
- **Vấn đề:** app build theo spec cũ chưa cập nhật? D-06 chỉ áp cho web, mobile giữ ẩn danh có chủ
  đích? Hay `caobang.langnghedannoi` ≠ "cổng người dân" trong design 316-1011? **Không tự suy** (`K-01`).
- **Ảnh hưởng:** **chặn** đụng bộ 170 TC `LN_*` cho kênh app — giả định cốt lõi (dân có tài khoản)
  của UC-01…UC-06 chưa đứng trên app. Chưa sửa/xoá TC nào chờ câu trả lời (`K-06` · `H-01`).
- **Cần ai trả lời:** BA (chính sách) + Dev (app đang build theo nhánh spec nào)

### Q-MTTQ-83 · Che PII cho ảnh chụp màn hình app di động (mirror `Q-DIGO-18`)
- **Điền vào:** `results/mobile/README.md` (chưa có — tạo khi chốt) + `decisions.md`
- **Phát sinh:** probe 2026-09-03 mới dừng ở màn công khai. Bước tiếp theo (đăng nhập nội bộ bằng
  `QA-AT-*`, hoặc submit thử 1 KN) sẽ hiện hồ sơ / thông tin công dân thật lên ảnh — kho **có**
  commit thư mục `results/` (chỉ `.md`, ảnh bị gitignore) nhưng ảnh vẫn nằm trên đĩa máy QA.
- **Ba lựa chọn (như `Q-DIGO-18`):** (a) chỉ giữ `.xml` bỏ `.png` cho màn có PII · (b) che vùng
  nhạy cảm trước khi ghi đĩa · (c) gitignore toàn bộ `results/mobile/**/evidence/*.png`
- **Ảnh hưởng:** **chặn** lượt đăng nhập / submit đầu tiên trên app — probe công khai không chặn
- **Cần ai trả lời:** QA (quyết định vận hành nội bộ, không cần PO/Dev)

---

### Wave Figma còn treo (không đánh số Q riêng — theo dõi trên REVIEW)
- **Điền vào:** `docs/update/lang-nghe-dan-noi/REVIEW-BA-CONFIRM.md` §B CÒN TREO
- **Mã:** A-01, A-03, A-08, C-04, M-03, M-04, M-09…M-11, M-18, M-23, N-01…N-03
- **Cần ai trả lời:** BA (theo wave gen TC)
- **Chặn TC đã sinh:** C-04 → `LN_149` · M-04 → `LN_57` · M-09 → `LN_61` ·
  M-18 → `LN_88`, `LN_107`, `LN_110`, `LN_113`, `LN_142`
- **Chưa sinh được TC nào** (không phải «đã phủ», là **lỗ trống**): M-03 tra cứu không đăng nhập ·
  M-10 thông báo mỗi lần chuyển đơn vị · M-11 dòng thời gian lịch sử cho người dân ·
  M-23 che thông tin cá nhân trên trang công khai · A-01/M-08 · A-03 · A-08 · N-01…N-03.
  BA trả lời xong thì đây là **wave gen tiếp theo**, không phải bổ sung lặt vặt

> **Đã đóng 2026-08-26:** Q-MTTQ-63 (dân xem bản biên soạn — QA suy luận) · Q-MTTQ-64 (audit vĩnh viễn — QA suy luận) → `decisions.md` D-06.

---

## Tạm dừng — Dev chưa làm wave chỉnh sửa (2026-09-09)

- **Cập nhật 2026-09-15 (chiều):** Excel mới — RFT = **STT 4,5,6,7,8,9,10,11,12,14,15,16**. Thêm so với sáng: **4,5,8,12,14,15**. Chi tiết `docs/RFT-EXCEL-2026-09-15.md`. QA đã chạy Web STT 5–7,9–11,16; **chưa phủ 4·8·12·14·15**.
- **Probe 2026-09-09:** tham chiếu build cũ — chạy RFT có thể vẫn BLOCKED từng phần tới khi xác nhận build mới.
- **Q-MTTQ-82** vẫn mở (app vs D-06); đợt RFT **không** phủ App (D-RFT-84).

### Q-MTTQ-91 · Bản Excel/Sheet RFT chuẩn + ánh xạ STT
- **Điền vào:** `docs/RFT-EXCEL-2026-09-15.md`
- **Vấn đề:** Sheet Google Dev có thể lệch số STT so với file repo; mọi «Failed theo Excel STT N» cần một bản chuẩn
- **Ảnh hưởng:** toàn bộ `LN_171`…`LN_204`
- **Cần ai trả lời:** Dev/QA đối chiếu trước lượt chạy 1

### Q-MTTQ-92 · Chín nhãn đối tượng có chuẩn hoá viết hoa/dấu không
- **Điền vào:** `decisions.md` D-RFT-87 hoặc danh mục
- **Ảnh hưởng:** `LN_174` · `LN_180`
- **Cần ai trả lời:** BA

### Q-MTTQ-93 · Tra cứu công khai không cần đăng nhập còn bật không (M-03)
- **Điền vào:** `REVIEW-BA-CONFIRM.md` M-03
- **Ảnh hưởng:** `LN_195` · `LN_198` (bước tra cứu)
- **Cần ai trả lời:** BA

### Q-MTTQ-94 · Màn nội bộ/cán bộ CÓ được hiện đối tượng không
- **Điền vào:** Excel STT 6 (chỉ nói dashboard dân)
- **Ảnh hưởng:** TC phát sinh LN_214 (chưa sinh)
- **Cần ai trả lời:** BA

### Q-MTTQ-95 · Số đối tượng tối đa chọn được trên form
- **Điền vào:** Excel STT 5
- **Ảnh hưởng:** TC phát sinh LN_205 (chưa sinh)
- **Cần ai trả lời:** BA/Dev

### Q-MTTQ-96 · Ban DC có được «Thêm thủ công» / CreateManual không? (R-11)
- **Điền vào:** `docs/phanquyen/nghiep-vu.md` R-11; `testcases/phanquyen/testcase.md` (nhánh Create Ban + có thể sửa `PQ-01.6`)
- **Phát sinh:** blueprint Ban PQ 2026-09-18 — chỗ hở Q1. Probe UAT: `BAN_DAN_CHU_*` được tick `CitizenVoice.Petitions.Create` + `CreateManual` **giống hệt** `MTTQ_*` cùng cấp.
- **Vấn đề:** R-11 đang ghi «CHỈ MTTQ» tạo hồ sơ. Ban là vai trò riêng (C-08) nhưng cùng quyền Create → chưa chốt Ban **được** hay **không được** tạo thủ công.
- **Ảnh hưởng:** 1 TC Create Ban **cố ý chưa gen**; không đổi `PQ-01.6` cho đến khi chốt
- **Cần ai trả lời:** BA / khách
- **Liên kết README:** chưa — điền R-11 khi chốt

---

### Q-MTTQ-97 · STT 18: Ban DC xã còn là bước tiếp nhận đầu không?
- **Điền vào:** `docs/RFT-EXCEL-2026-09-23.md` · `decisions.md` (khi chốt)
- **Vấn đề:** STT 18 yêu cầu mọi KN (kể cả cấp xã) bước 1 = Ban DC **TỈNH**. STT 15 + sheet hồ sơ mẫu vẫn mô tả Ban DC **xã**. Chưa chốt: xã bị hủy hoàn toàn hay chỉ KN dân Web?
- **Ảnh hưởng:** `LN_249`…`LN_252` · `LN_259`/`LN_260` · TC cũ `LN_239`…`LN_242`
- **Cần ai trả lời:** BA / Hoàng

### Q-MTTQ-98 · STT 19: Import bỏ Ban DC → vào bước nào?
- **Điền vào:** `docs/RFT-EXCEL-2026-09-23.md`
- **Vấn đề:** Excel chỉ ghi «không đi qua Ban DC», không nói bước đích (MTTQ tỉnh? MTTQ xã? theo cột địa bàn file?)
- **Ảnh hưởng:** `LN_255`…`LN_257` — thiếu đích → chỉ chấm «không ở Ban» + ghi nhận bước thực tế; không Failed oan đích sai
- **Cần ai trả lời:** BA / Hoàng

### Q-MTTQ-99 · Sheet «Các case hồ sơ mẫu» cập nhật theo STT 18 chưa?
- **Điền vào:** Excel sheet hồ sơ mẫu / STT 13
- **Vấn đề:** 22 case mẫu vẫn mở đầu Ban DC xã trong khi STT 18 = Ban DC tỉnh
- **Ảnh hưởng:** STT 13 (doing) + fixture mẫu khi gen sau
- **Cần ai trả lời:** BA / Hoài

### Q-MTTQ-100 · Fixture MustChangePassword / INT-01 buộc đổi MK lần đầu
- **Điền vào:** `README.md` §3 (INT) · `testcases/doi-mat-khau/` · INT-01 trong danh sách chức năng chính thức
- **Phát sinh:** gen TC Đổi mật khẩu 2026-09-25 (Jordan #15 · blueprint Q2)
- **Vấn đề:** INT-01 «Đăng nhập, đổi mật khẩu lần đầu» đang To do. Chưa chốt: trên UAT tạo được user với `extraProperties.MustChangePassword=true` (hoặc ShouldChangePasswordOnNextLogin) bằng API/UI Identity không; sau đổi cờ có về false không; màn buộc đổi nằm ở đâu.
- **Ảnh hưởng:** `DMK_20` `DMK_21` — không tạo được cờ → BLOCKED, không bịa
- **Cần ai trả lời:** Dev
- **Liên kết README:** ⚠ CHƯA CÓ — Q-MTTQ-100

### Q-MTTQ-101 · Hồ sơ trống «Địa bàn» có nên lọt vào bộ lọc «Phường Thục Phán» không?
- **Điền vào:** `README.md` §3 (Công khai) · `testcases/congkhai/`
- **Phát sinh:** kiểm bộ lọc «Địa bàn» trang công khai 2026-10-02 (`results/cong-khai-dia-ban/2026-10-02/REPORT.md`)
- **Vấn đề:** Lọc «Phường Thục Phán» trả 65 hồ sơ, trong đó 5 hồ sơ có cột «Địa bàn» trống («—»). Chưa rõ đây là thiết kế (mặc định về Thục Phán) hay lỗi lọc.
- **Ảnh hưởng:** TC đề xuất «hồ sơ trống địa bàn khi lọc» không chấm được; không log bug khi chưa chốt
- **Cần ai trả lời:** BA / Dev
- **Liên kết README:** ⚠ CHƯA CÓ — Q-MTTQ-101

### Q-MTTQ-102 · INT-06: bấm «Vẫn tạo hồ sơ này» thì hồ sơ có được lưu không?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/canh-bao-nghi-trung/`
- **Phát sinh:** gen TC Cảnh báo nghi trùng 2026-10-02. Phần chữ popup đã chốt ở `decisions.md` D-08 (2026-10-02 · Phuong)
- **Vấn đề:** Đã chốt popup và danh sách hồ sơ trùng. Chưa chốt bấm «Vẫn tạo hồ sơ này» thì hồ sơ mới có được lưu không
- **Ảnh hưởng:** bước sau popup của `INT06_01`, `INT06_04`, `INT06_05` — không chấm Đạt/Không đạt cho việc lưu sau nút này
- **Cần ai trả lời:** BA / PO
- **Liên kết README:** ⚠ còn Q-MTTQ-102 phần «Vẫn tạo hồ sơ này»

### Q-MTTQ-103 · INT-06: không có hồ sơ để so thì im lặng hay có thông báo?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/canh-bao-nghi-trung/`
- **Phát sinh:** gen TC Cảnh báo nghi trùng 2026-10-02 (blueprint Q2)
- **Vấn đề:** Spec không nói kết quả khi không có bản ghi mang nội dung, người gửi hoặc thời gian đang nhập
- **Ảnh hưởng:** `INT06_02`
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-103…107 và Q-MTTQ-38 (INT-06)

### Q-MTTQ-104 · INT-06: cảnh báo khi đủ cả ba yếu tố, hay chỉ cần một hoặc hai?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/canh-bao-nghi-trung/`
- **Phát sinh:** gen TC Cảnh báo nghi trùng 2026-10-02 (blueprint Q3). Liên quan `Q-MTTQ-38`
- **Vấn đề:** Chưa có rule tổ hợp. Nhánh decision table để `⚠0`, chưa sinh case
- **Ảnh hưởng:** nhánh DT, ước lượng tới 8 rule
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-103…107 và Q-MTTQ-38 (INT-06)

### Q-MTTQ-105 · INT-06: so sánh lúc đang gõ hay lúc bấm Lưu?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/canh-bao-nghi-trung/`
- **Phát sinh:** gen TC Cảnh báo nghi trùng 2026-10-02 (blueprint Q5). Route màn nhập đã lấy `/admin/Petitions/CreateManual` từ kho, không hỏi lại đường dẫn
- **Vấn đề:** Thời điểm chạy phép so chưa có trong catalog
- **Ảnh hưởng:** `INT06_05` (phiên 2 có thấy hồ sơ phiên 1 vừa lưu hay không)
- **Cần ai trả lời:** BA / Dev
- **Liên kết README:** ⚠ còn Q-MTTQ-103…107 và Q-MTTQ-38 (INT-06)

### Q-MTTQ-106 · INT-06: test theo một actor trong catalog, hay theo quyền 35?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `docs/phanquyen/ma-tran-quyen.md` quyền 35
- **Phát sinh:** gen TC Cảnh báo nghi trùng 2026-10-02 (blueprint Q6)
- **Vấn đề:** Catalog ghi «Cán bộ nhập hồ sơ». Ma trận quyền 35 (ảnh 2026-08-10) có ✓ ở ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND, MTTQ_TINH, MTTQ_XA
- **Ảnh hưởng:** chưa sinh case theo vai trò. Nếu chốt theo ma trận thì thêm case
- **Cần ai trả lời:** PO
- **Liên kết README:** ⚠ còn Q-MTTQ-103…107 và Q-MTTQ-38 (INT-06)

### Q-MTTQ-107 · INT-06 có chạy khi import Excel và khi dân gửi form công khai không?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/canh-bao-nghi-trung/`
- **Phát sinh:** gen TC Cảnh báo nghi trùng 2026-10-02 (blueprint Q7). Liên quan `Q-MTTQ-31`
- **Vấn đề:** Dòng INT-06 không nói hai lối vào này. Ngoài phạm vi bộ case hiện tại
- **Ảnh hưởng:** chưa sinh case import / form công khai
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-103…107 và Q-MTTQ-38 (INT-06)

### Q-MTTQ-108 · «Hủy mềm» là đổi trạng thái hay chuyển vào «Xem hồ sơ đã xóa»? Hủy xong hồ sơ đi đâu?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Hồ sơ `CANCELLED` còn ở danh sách thường hay chỉ ở «Xem hồ sơ đã xóa»; «Đơn vị đang giữ», «Giai đoạn» sau hủy; chế độ xem nào; Tổng quan có đếm không. Gộp câu mở ở `docs/phanquyen/nghiep-vu.md` §2.1
- **Ảnh hưởng:** 26 TC — `INT07_01–03, 06, 07, 09–17, 24–29, 32, 33, 56, 60, 62, 63`
- **Cần ai trả lời:** BA / khách hàng
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** Hồ sơ đã hủy vẫn ở chế độ xem «Đang xử lý» và «Tất cả» của admin; không vào «Xem hồ sơ đã xóa». Popup hủy ghi «Hủy mềm — giữ dữ liệu & nhật ký, không công khai». Tổng quan Ban DC: «Chờ xử lý» giảm 1, không có thẻ «Đã hủy» (INT07_01, 62, 63)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-109 · INT-07 «Chỉ ở B1» là luật cứng hay chỉ là cấu hình mặc định?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Hệ thống cho bật cờ «Hủy tiếp nhận» ở bất kỳ bước. Bật ở B2 thì có được hủy không
- **Ảnh hưởng:** `INT07_39`
- **Cần ai trả lời:** BA / Dev
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-110 · INT-07: hồ sơ B1 chưa bấm «Tiếp nhận» có được hủy không?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** PQ-06.8 từng quan sát không có nút Hủy khi hồ sơ «Mới tiếp nhận» chưa tiếp nhận
- **Ảnh hưởng:** `INT07_38`; mọi case khác dựng hồ sơ đã bấm «Tiếp nhận»
- **Cần ai trả lời:** BA
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** Ban DC tỉnh có nút Hủy và hủy được khi CHƯA bấm «Tiếp nhận» (INT07_38)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-111 · INT-07: ô «Lý do hủy» — kiểu ô, MIN/MAX, trim, NFC, câu thông báo lỗi?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Một dòng hay nhiều dòng; độ dài tính ký tự hay byte; có cắt khoảng trắng / chuẩn hoá NFC; NBSP, zero-width xử lý ra sao. Nhánh BVA để `⚠0`
- **Ảnh hưởng:** `INT07_08, 11, 13, 16, 20, 23` + nhánh BVA chưa sinh
- **Cần ai trả lời:** BA / Dev
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** Ô «Chi tiết lý do» là textarea `required`, không maxlength; giữ nguyên khoảng trắng đầu/cuối; NBSP + zero-width được chấp nhận và hủy được; ~10.000 ký tự không lỗi 5xx (INT07_16, 20, 23)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-112 · INT-07: log hủy ghi ở đâu, gồm trường gì?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Lịch sử chuyển hồ sơ / Lịch sử xử lý chi tiết / Lịch sử của bước / Nhật ký SYS-02; người, đơn vị, thời điểm, lý do
- **Ảnh hưởng:** 21 TC — `INT07_01–03, 09–17, 24–31, 59`
- **Cần ai trả lời:** BA / Dev
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** Lý do hiện ở khối «Lịch sử chuyển hồ sơ» (dòng «Hủy tiếp nhận» + lý do + giờ + tài khoản) và «Ghi chú bước trước gửi đến»; lịch sử cũ giữ nguyên (INT07_01, 59)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-113 · INT-07: hồ sơ đã hủy có khôi phục được không, còn nút nào?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Ai khôi phục; đơn vị phối hợp còn quyền gì sau hủy
- **Ảnh hưởng:** `INT07_06, 37`
- **Cần ai trả lời:** BA
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** Sau hủy chỉ còn nút «Danh sách» và «Lịch sử xử lý chi tiết»; gửi lại request hủy bị từ chối (INT07_37)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-114 · INT-07: hủy áp cho mọi nguồn hay chỉ hồ sơ cán bộ nhập?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Thủ công / import / người dân gửi. Liên quan `Q-MTTQ-97`, `Q-MTTQ-98`
- **Ảnh hưởng:** `INT07_04, 05`
- **Cần ai trả lời:** BA / khách hàng
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-115 · INT-07: tra cứu bằng mã sau khi hủy hiện gì?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** `/api/public/petitions/{mã}` và `/tra-cuu` còn ra hồ sơ không, trạng thái gì, có hiện lý do hủy không
- **Ảnh hưởng:** `INT07_29, 61`
- **Cần ai trả lời:** BA
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** Tra cứu công khai hồ sơ đã hủy vẫn trả HTTP 200 nhưng không còn tên người gửi, lĩnh vực, đơn vị (INT07_61)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-116 · INT-07: hồ sơ đã hủy có tham gia so nghi trùng (INT-06) không?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Luồng «nhập sai → hủy → nhập lại đúng». Liên quan `Q-MTTQ-102`
- **Ảnh hưởng:** `INT07_64`
- **Cần ai trả lời:** BA / Dev
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** Nhập lại cùng nội dung sau khi hủy: không bật cảnh báo nghi trùng, tạo được hồ sơ mới (INT07_64)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-117 · INT-07: popup hủy — [X] / Esc / click ngoài, focus mặc định, Esc khi nhập dở?
- **Điền vào:** `README.md` §3 dòng Hồ sơ nội bộ · `testcases/huy-ho-so/`
- **Phát sinh:** gen TC Hủy hồ sơ nhập sai 2026-10-02 (`testcases/huy-ho-so/questions_huy-ho-so_20261002.md`)
- **Vấn đề:** Checklist mục 14 để `⚠ HỎI QA`
- **Ảnh hưởng:** `INT07_08, 54, 55`
- **Cần ai trả lời:** BA
- **Quan sát UAT 2026-10-02 (run-tc `results/huy-ho-so/202610020943/`, chưa BA xác nhận):** [X], Esc, click ra ngoài đều đóng popup; Esc khi đang gõ đóng luôn, không hỏi, mở lại ô trống; focus mặc định ở thân popup (INT07_08, 54, 55)
- **Liên kết README:** ⚠ còn Q-MTTQ-108…117 (INT-07)

### Q-MTTQ-118 · Form gửi kiến nghị `/gui-phan-anh` còn CAPTCHA — D-06 nói đã bỏ
- **Điền vào:** `decisions.md` D-06 · README §6 dòng «Form gửi kiến nghị nào đang sống»
- **Phát sinh:** run-tc INT-07 2026-10-02 (INT07_05, tài khoản citizen_A)
- **Vấn đề:** D-06 (Figma 25/08) ghi cổng «Lắng nghe dân nói» không còn CAPTCHA. Form `/gui-phan-anh` sau khi đăng nhập vẫn có ô «Mã xác minh *» bắt buộc
- **Ảnh hưởng:** INT07_05 phải chạy tay; mọi case tự động gửi kiến nghị phía dân
- **Cần ai trả lời:** BA / Dev
- **Liên kết README:** ⚠ còn Q-MTTQ-118 (README §6)

### Q-MTTQ-119 · Đơn vị nhập hồ sơ có được xem hồ sơ mình vừa nhập khi hồ sơ đang ở B1 Ban dân chủ không?
- **Điền vào:** `README.md` §4.3 (phạm vi xem) · `docs/phanquyen/nghiep-vu.md` R-01
- **Phát sinh:** run-tc INT-07 2026-10-02 (lượt dò `202610020823-discover2`)
- **Vấn đề:** QA-AT-mttq-tinh tạo hồ sơ cấp tỉnh qua CreateManual → hồ sơ vào B1 do Ban dân chủ MTTQ tỉnh giữ → chính QA-AT-mttq-tinh không thấy hồ sơ ở cả 3 chế độ xem, mở chi tiết 404. R-01 nói đơn vị đã tham gia xem được suốt vòng đời — người nhập có tính là «đã tham gia»?
- **Ảnh hưởng:** chưa có case; nếu là lỗi thì ảnh hưởng mọi luồng nhập thủ công
- **Cần ai trả lời:** BA / khách hàng
- **Liên kết README:** ⚠ còn Q-MTTQ-119 (README §4.3)

### Q-MTTQ-120 · Cấu hình quy trình: Danh sách control hiện tại của màn Cấu hình quy trình
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Bộ cột lưới, bộ cờ (không có «Giao đơn vị phối hợp») và popup nút chuyển bước đã chốt ở `D-15`. Còn mở: có nút thêm/xoá BƯỚC không? Ô «Màu» của nút chuyển bước là loại control gì? Dòng `QT_HUY` trong lưới là quy trình hợp lệ hay dữ liệu thừa? UC-04 (thêm/xoá/sắp xếp bước, ≈18 case) chưa phủ vì chưa biết
- **Ảnh hưởng:** 2 case sheet «Quy trình» (QT01 phần QT_HUY chỉ ghi nhận, QT12)
- **Cần ai trả lời:** QA cho phép dò chỉ đọc bằng admin, hoặc Dev
- **Liên kết README:** ⚠ còn Q-MTTQ-120 (README §3)

### Q-MTTQ-122 · Cấu hình quy trình: Được xuất bản quy trình trên UAT không
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Xuất bản đổi luồng của mọi hồ sơ mới trên UAT dùng chung có dữ liệu công dân thật. Ai chịu trách nhiệm hoàn nguyên, khung giờ nào được chạy, hay có hệ riêng để thử
- **Ảnh hưởng:** 14 case sheet «Quy trình» (xem questions_WFCFG_20261005.md)
- **Cần ai trả lời:** QA Lead / PO
- **Liên kết README:** ⚠ còn Q-MTTQ-122 (README §3)

### Q-MTTQ-123 · Cấu hình quy trình: Phiên bản quy trình áp cho hồ sơ thế nào
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Hồ sơ đang chạy bám bản cũ hay sang bản mới sau xuất bản? Hiệu lực đặt thế nào? Sau xuất bản nháp còn không? (Phần «màn Edit sửa bản nào» và «xem lịch sử ở đâu» đã chốt ở `decisions.md` D-12)
- **Ảnh hưởng:** QT158 và các case cần xuất bản (QT140, QT141, QT144, QT157)
- **Cần ai trả lời:** BA / Dev
- **Liên kết README:** ⚠ còn Q-MTTQ-123 (README §3)

### Q-MTTQ-126 · Cấu hình quy trình: Độ dài tối đa của tên bước và nhãn nút
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Tài liệu không ghi max; tính theo ký tự hay byte. Thiếu số nên các nhánh BVA để ⚠0
- **Ảnh hưởng:** 1 case sheet «Quy trình» (QT27)
- **Cần ai trả lời:** BA / Dev
- **Liên kết README:** ⚠ còn Q-MTTQ-126 (README §3)

### Q-MTTQ-129 · Cấu hình quy trình: Trạng thái đang được bước dùng bị ngưng/xoá ở Danh mục Trạng thái
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Danh mục chặn hay cho ngưng/xoá; nếu cho thì màn cấu hình bước hiện gì
- **Ảnh hưởng:** 1 case sheet «Quy trình» (QT49)
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-129 (README §3)

### Q-MTTQ-131 · Cấu hình quy trình: Nút và đích trùng lặp
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Danh sách «Bước đích» có được gồm chính bước đang sửa (quay vòng tại chỗ) không? (Trùng nhãn/đích và đích chuyển quy trình về chính nó đã chốt ở `decisions.md` D-12)
- **Ảnh hưởng:** 1 case sheet «Quy trình» (QT80)
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-131 (README §3)

### Q-MTTQ-138 · Cấu hình quy trình: SLA tính ngày lịch hay ngày làm việc
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** D-06 chốt mốc là lúc đơn vị nhận; chưa biết đếm ngày lịch hay ngày làm việc, có trừ ngày nghỉ lễ không
- **Ảnh hưởng:** 1 case sheet «Quy trình» (QT155)
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-138 (README §3)

### Q-MTTQ-139 · Cấu hình quy trình: Cờ «Công khai hồ sơ» tắt có ẩn nút công khai của đơn vị đang giữ không
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Luật đã chốt (luong-tiep-nhan-ho-so §7): đơn vị đang giữ luôn có nút bật/tắt công khai. Cấu hình bước có cờ «Công khai hồ sơ». Khi hai bên mâu thuẫn thì bên nào thắng
- **Ảnh hưởng:** 1 case sheet «Quy trình» (QT154)
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-139 (README §3)

### Q-MTTQ-141 · Cấu hình quy trình: Ai là «quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền» cấu hình SLA
- **Điền vào:** `README.md` §3 dòng «Quy trình (WF)» · `testcases/quy-trinh/blueprint_WFCFG_20261005.md` §3
- **Phát sinh:** gen-testcase Cấu hình quy trình 2026-10-05
- **Vấn đề:** Khách trả lời STT 2 cho nhóm này cấu hình SLA; ma trận quyền hiện chỉ cho ADMIN_SUPER quyền 39/40. Đó là vai trò nào, giao thẩm quyền bằng cách nào
- **Ảnh hưởng:** 1 case sheet «Quy trình» (QT164)
- **Cần ai trả lời:** PO / BA
- **Liên kết README:** ⚠ còn Q-MTTQ-141 (README §3)

### Q-MTTQ-142 · Dashboard công khai: hồ sơ «chưa gán đơn vị» có tồn tại không
- **Điền vào:** `README.md` §3 dòng «Dashboard công khai»
- **Phát sinh:** run-tc PUB-01 chạy lại đủ 315 case, 2026-10-06
- **Vấn đề:** `PUB01_263` kỳ vọng cột Đơn vị xử lý hiện ký hiệu trống khi hồ sơ chưa gán đơn vị. Đo 06/10: hệ thống tự gán đơn vị ngay khi tiếp nhận (bước B1 — Ban dân chủ), quét API công khai 702/702 hồ sơ đều có đơn vị. Nhánh «chưa gán» có xảy ra trong nghiệp vụ không (vd hồ sơ nhập từ nguồn ngoài, đơn vị bị xóa)? Nếu không thì case bỏ, nếu có thì cách tạo dữ liệu là gì
- **Ảnh hưởng:** 1 case sheet «Dashboard công khai» (PUB01_263)
- **Cần ai trả lời:** BA / Dev
- **Liên kết README:** ⚠ còn Q-MTTQ-142 (README §3)

### Q-MTTQ-143…163 · Phân quyền: kỳ vọng INT-02 lệch cấu hình quyền thực tế hoặc còn TBD
- **Điền vào:** `README.md` §3 dòng «phân quyền (INT-02)» · Q-MTTQ-146 thêm `README.md` §2 dòng Viewer · `docs/phanquyen/nghiep-vu.md` (R-10, R-13, R-02a/c nếu đổi)
- **Phát sinh:** đối chiếu 114 case Failed sheet «phân quyền» với `docs/phanquyen/quyen-thuc-te-UAT-20261006.md`, 2026-10-06
- **File gửi BA:** `testcases/int-02/cau-hoi-BA-phan-quyen-20261006.xlsx` (sheet «Cau hoi»: luật hiện có, quyền thực tế, phương án; sheet «Case anh huong»: kỳ vọng từng case)
- **Vấn đề:**
  - `Q-MTTQ-143` ADMIN_HDND/ADMIN_UBND có vào màn Vai trò không (có quyền người dùng, không có quyền vai trò) — INT02_050, 051
  - `Q-MTTQ-144` «Nhóm quản trị» của Danh mục (R-13) gồm vai nào (quyền Danh mục chỉ admin, ADMIN_SUPER) — INT02_074, 075
  - `Q-MTTQ-145` Vai trò nào vào Tin tức/CMS (R-13 nói vai nghiệp vụ, Viewer có; CmsKit chỉ admin, ADMIN_SUPER; 3 vai quản trị cũng chưa chốt) — INT02_085…096
  - `Q-MTTQ-146` VIEWER_TINH xem toàn tỉnh hay theo đơn vị (R-10 lệch: chỉ VIEWER_TINH có ViewAll) — INT02_118, 125, 131
  - `Q-MTTQ-147` ADMIN_HDND/ADMIN_UBND xem mọi hồ sơ và xử lý hồ sơ không (có ViewAll) — INT02_100, 102, 261, 262
  - `Q-MTTQ-148` HĐND/UBND/Sở thêm file đính kèm được không (không có ManageAttachments; R-02a/R-02c nói được) — INT02_170, 186, 202, 218, 234, 264
  - `Q-MTTQ-149` Ai tự lập báo cáo, gồm cả cấp xã (RPT-02 chỉ MTTQ+HĐND; R-11 cho Sở; cấu hình cho cả quản trị, UBND tỉnh, Sở) — INT02_037, 038, 039, 041, 043, 044, 045, 046
  - `Q-MTTQ-150` Ai công khai hồ sơ (WF-06 chỉ HĐND; R-03 đơn vị đang giữ) — INT02_142, 158
  - `Q-MTTQ-151` 3 vai quản trị tạo hồ sơ thủ công và import Excel được không (INT-05 actor MTTQ; cấu hình cho 3 vai quản trị) — INT02_013, 014, 015, 283, 285, 287
  - `Q-MTTQ-152` Ai được xóa hồ sơ (chưa có luật; DELETE trả 200 mà hồ sơ còn — ⚠ 06/10 phát hiện route `DELETE /api/app/petition/{id}` trả 404, xoá thật là `POST …/soft-delete` rồi hồ sơ vẫn đọc được với `isDeleted=true`; phần «hồ sơ còn» cần đo lại theo route mới trước khi BA trả lời) — INT02_284, 286, 288, 290, 292, 294, 296, 298, 300, 302, 304, 306
  - `Q-MTTQ-153` Viewer có mở module Báo cáo không — INT02_035, 036
  - `Q-MTTQ-154` Chấp nhận đường vòng ADMIN_HDND/ADMIN_UBND tự tạo tài khoản ADMIN_SUPER không (R-07b) — INT02_275
  - `Q-MTTQ-155` Tài khoản nhiều vai trò: quyền là hợp, giao hay theo vai ưu tiên — INT02_278
  - `Q-MTTQ-156` Gỡ vai trò / khóa tài khoản khi đang đăng nhập có hiệu lực ngay không — INT02_279, 280
  - `Q-MTTQ-157` Trả lại / từ chối / mở lại hồ sơ: ai làm, ở bước nào (WF-07) — INT02_307, 308
  - `Q-MTTQ-158` Danh sách vai trò chính thức (UAT có 16 vai, bộ test giả định 12) — INT02_309
  - `Q-MTTQ-159` Đơn vị phối hợp có nhập kết quả của mình không, có là kết quả chính thức không — INT02_268
  - `Q-MTTQ-160` Sau khi hủy tiếp nhận hồ sơ đứng ở trạng thái / bước nào — tham khảo cho INT02_148, 164, 180, 196, 212, 228, 244, 259 (các case này không chấm phần trạng thái, không đổi status vì câu này)
  - `Q-MTTQ-161` Sở/ngành đang giữ hồ sơ có được chuyển quy trình không (B5 không có mã chuyển quy trình, «chưa bật Move») — INT02_240
  - `Q-MTTQ-162` Ai nhập kết quả giải quyết, ở bước nào (chỉ UBND xã B4 và Sở B5 nhập được; các vai khác đang giữ bị 403 «không ở bước phù hợp») — INT02_146, 162, 178, 194, 210
  - `Q-MTTQ-163` «Sửa kết quả của đơn vị khác» nghĩa là gì khi hồ sơ chỉ có một ô kết quả — tham khảo cho INT02_211, 227, 243 (227 và 243 đang Failed, chờ phân loại; không đổi status vì câu này)
  - Kèm câu cũ `Q-MTTQ-96` (Ban tạo hồ sơ thủ công) — INT02_310, đã đưa vào cùng file BA
- **Ảnh hưởng:** 72 case sheet «phân quyền» Blocked chờ BA (33 lệch cấu hình + 33 kỳ vọng TBD trước đây chấm Passed, đổi ngày 06/10; thêm 6 case từ lượt chạy `results/phanquyen/2026-10-06-chay-chua-do/` cho Q-161, Q-162)
- **Cần ai trả lời:** BA
- **Liên kết README:** ⚠ còn Q-MTTQ-143…163 (README §3), Q-MTTQ-146 (README §2)
