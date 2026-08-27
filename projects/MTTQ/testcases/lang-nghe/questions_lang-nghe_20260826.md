# Câu hỏi chưa có đáp — bộ TC «Lắng nghe dân nói»

> **Sổ gốc là `projects/MTTQ/pending/README.md`.** File này là bản trích để gửi BA/Dev, kèm cột
> «chặn TC nào» mà sổ gốc không tiện đọc nhanh. Câu nào được chốt thì làm **đủ ba việc trong cùng
> một lượt** (`K-03`): lấp `⚠` ở tài liệu đích → ghi `decisions.md` → **xoá khỏi `pending/`**.
> Sửa ở đây mà quên sổ gốc thì lần sau có người đi hỏi lại.

- **Bộ TC:** `testcase_lang-nghe_20260826.xlsx` — 170 TC (150 gốc + 20 bổ sung review 27/08)
- **Số TC phải viết ở dạng «đo rồi ghi nhận, không chấm»:** 26 (`K-01` cấm tự chọn ngưỡng)
- **Nhánh chưa sinh được TC nào:** 3

---

## A · Câu hỏi làm TC không chấm được (26 TC)

| Mã | Câu hỏi | Chặn TC | Hỏi ai |
|---|---|---|---|
| `Q-MTTQ-65` | Mở khoá tài khoản người dân: ai mở, bằng cách nào, bộ đếm sai mật khẩu về 0 khi nào | `LN_21` `LN_25`…`LN_28` `LN_41` (6) | Dev |
| `Q-MTTQ-67` | OTP: hiệu lực bao lâu · nhập sai mấy lần thì chặn · gửi lại tối đa mấy lần | `LN_12` `LN_13` `LN_38` `LN_39` `LN_40` (5) | Dev |
| `Q-MTTQ-69` | Giới hạn dung lượng tệp trên form gửi kiến nghị **mới** (20MB là số của form cũ, không được mặc định giống) | `LN_64` `LN_65` `LN_66` (3) | BA / Dev |
| `Q-MTTQ-70` | Đổi email sau đăng ký có bắt xác minh không (C-10 chỉ chốt cho số điện thoại) | `LN_44` `LN_48` (2) | BA |
| `Q-MTTQ-71` | Đơn vị hỗ trợ làm được gì, và còn quyền gì khi hồ sơ sang bước khác (trùng phạm vi **M-18**) | `LN_107` `LN_110` (2) | BA |
| `Q-MTTQ-72` | SLA: mốc bắt đầu của vòng xử lý lại · tại đúng thời điểm chạm hạn thì đã quá hạn chưa | `LN_136` `LN_138` (2) | BA |
| `Q-MTTQ-73` | Đảo ngược kết quả đã Đạt có được phép không · hai cán bộ thao tác đồng thời thì chặn hay ghi đè | `LN_116` `LN_119` (2) | BA / Dev |
| `Q-MTTQ-68` | Định dạng và độ dài số điện thoại đăng ký (§3.3 chỉ ghi «bắt buộc») | `LN_03` · `LN_154` (chuẩn hoá + tiền tố quốc tế) | BA |
| `Q-MTTQ-32` | Độ dài tối đa nội dung kiến nghị (câu cũ, nay chặn tiếp bộ này) | `LN_69` (1) | BA / Dev |
| `Q-MTTQ-74` | Cổng người dân trên di động là ứng dụng riêng hay web co giãn | `LN_83` (1) | BA / Dev |
| `Q-MTTQ-75` | Nhãn báo cáo tiến độ «đạt / chậm» tính theo SLA hay theo bước | `LN_82` (1) | BA |

> **Số điện thoại — bổ sung 27/08 (`LN_151`…`LN_154`):** phần lớn có **bất biến chấm được ngay**,
> không chờ `Q-MTTQ-68`: số 0 ở đầu KHÔNG được bị cắt (`LN_151`), dấu trừ/số âm/thập phân/ký hiệu
> khoa học phải bị chặn (`LN_152`, `LN_153`). Chỉ phần chuẩn hoá khoảng trắng và tiền tố `+84`/`0084`
> (`LN_154`) mới đo theo `Q-MTTQ-68`.

---

## B · Câu hỏi làm **không sinh được TC nào**

Ba nhánh dưới đây không có TC — không phải vì đã phủ chỗ khác, mà vì **không viết được kỳ vọng**.
Đọc bộ TC mà không đọc mục này sẽ tưởng đã phủ đủ.

| Mã | Nhánh trống | Vì sao không gen | Hỏi ai |
|---|---|---|---|
| `Q-MTTQ-66` | `UC-01 › [BVA]` độ dài mật khẩu | không có độ dài tối thiểu / loại ký tự bắt buộc → sinh case biên là bịa ngưỡng | BA / Dev |
| `Q-MTTQ-76` | Nhánh Trung ương (`QT_TINH` B5 · `CENTRAL_FOLLOWING`) | hệ cũ có, Figma mới không vẽ, chưa ai xác nhận đã bỏ | BA |
| `Q-MTTQ-62` | Dân **sửa + gửi lại** hồ sơ bị trả lại | Dev chưa làm (`DEV-HANDOFF.md`). Gen bây giờ thì cả nhánh `BLOCKED` và phải viết lại khi Dev xong | Dev |

---

## C · Câu hỏi về phạm vi phủ — **trả lời trước lượt chạy đầu tiên**

| Mã | Câu hỏi | Vì sao gấp | Hỏi ai |
|---|---|---|---|
| `Q-MTTQ-77` | Form công khai cũ `/gui-phan-anh` còn chạy song song với cổng mới không | Ngày 26/08 đã **xoá 22 case cũ** soạn cho form đó. Nếu form cũ vẫn sống trên UAT thì đang mất phủ đúng thứ đang chạy thật. Kéo theo: `FIX-09` mất nguồn tạo → `PUB-06.3`, `SEC-03`, `SEC-04` sẽ `BLOCKED` | Dev (probe UAT là đủ) |

---

## C2 · Câu hỏi từ review đợt 2 (27/08) — case đã sinh ở dạng «đo»

Bốn câu này chặn **10 case bổ sung** (`LN_155`…`LN_164`). Case đã viết nhưng chấm ở dạng «đo rồi
ghi nhận», kèm một **khối sàn bất biến** chấm được ngay không cần chờ trả lời. Trả lời xong thì
nâng phần đo thành kỳ vọng cứng.

| Mã | Câu hỏi | Chặn TC | Bất biến chấm được ngay | Hỏi ai |
|---|---|---|---|---|
| `Q-MTTQ-78` | SLA khi chuyển ngược A→B→A · lòng vòng nhiều chặng · đã quá hạn rồi chuyển đơn vị (mở rộng Q-72) | `LN_155` `LN_156` `LN_157` | Hạn xử lý không rỗng / không Invalid Date; một hồ sơ không bị đếm quá hạn ở hai đơn vị | BA + Dev |
| `Q-MTTQ-79` | Dữ liệu mồ côi: cán bộ/đơn vị đang giữ hồ sơ bị vô hiệu hoá thì hồ sơ kẹt hay trả về | `LN_158` `LN_159` `LN_160` | Hồ sơ không mồ côi hoàn toàn; vô hiệu hoá tài khoản phải chấm dứt phiên đang mở | Dev + BA |
| `Q-MTTQ-80` | Xung đột thao tác tay với job quá hạn — ai thắng, có khoá không | `LN_161` `LN_162` | Trạng thái cuối nhất quán, không 5xx, không mất kết quả vừa nộp | Dev |
| `Q-MTTQ-81` | Nguồn chân lý: cổng công khai hiển thị bản gốc hay bản Ban biên soạn (mở rộng M-22) | `LN_163` | Bản gốc phải lưu bất biến, truy được để đối chứng (`LN_164`) | BA |

> **Lane security (`LN_165`…`LN_170`) không nằm trong bảng câu hỏi** — chúng có kỳ vọng bất biến rõ
> (không nhân bản dữ liệu · không BOLA · không stored XSS · không DoS qua tệp · không thực thi
> polyglot). Cái chúng cần là **cổng môi trường**: KHÔNG chạy trên UAT có dữ liệu công dân thật,
> cần môi trường riêng hoặc dữ liệu đã ẩn danh + người dùng gọi tên lane security trong chính lượt
> chạy. Trên UAT → `BLOCKED (cổng môi trường)`.

---

## D · Wave Figma còn treo — chưa gen TC nào

Theo dõi trên `docs/update/lang-nghe-dan-noi/REVIEW-BA-CONFIRM.md` §B, không đánh mã `Q` riêng.
BA trả lời xong thì đây là **wave gen tiếp theo**, không phải bổ sung lặt vặt.

| Mã | Nội dung | Đã có TC? |
|---|---|---|
| `C-04` | Công khai sau khi Đạt: bắt buộc hay cán bộ chọn tay | có — `LN_149` viết ở dạng đo |
| `M-04` | Biên nhận / mã hồ sơ sau khi gửi: có mã không, báo qua SMS hay email | có — `LN_57` |
| `M-09` | Lĩnh vực kiến nghị: bắt buộc đủ 16 lĩnh vực không | có — `LN_61` |
| `M-18` | Hàng đợi và quyền theo đơn vị: khớp `R-01`/`R-02` không | có — `LN_88` `LN_107` `LN_110` `LN_113` `LN_142` |
| `M-03` | Tra cứu khi **không đăng nhập** còn cho phép không | **chưa có TC** |
| `M-10` | Người dân có nhận thông báo **mỗi lần** hồ sơ chuyển đơn vị không | **chưa có TC** |
| `M-11` | Dòng thời gian lịch sử cho người dân: chỉ kết quả cuối hay đủ mốc | **chưa có TC** |
| `M-23` | Trang công khai che thông tin cá nhân thế nào | **chưa có TC** — rủi ro tăng vì luồng mới bỏ ẩn danh, mọi hồ sơ đều gắn danh tính |
| `A-01`/`M-08` | Điểm vào chọn cấp xã hay tỉnh: dân chọn hay hệ định tuyến | **chưa có TC** |
| `A-03` | Khi nào bắt buộc cấp trên đánh giá, sau khi đã cho phép xử lý ngay ở mọi bước | **chưa có TC** |
| `A-08` | Nhãn Figma «HĐND tỉnh tỉnh»: lỗi nhãn hay là entity riêng | **chưa có TC** |
| `N-01`…`N-03` | Ghi chú `316-992`: cảnh báo · đơn vị đang xử lý · tiến độ so với `RPT` | **chưa có TC** |

---

## Ràng buộc khi chạy — không phải câu hỏi, nhưng đọc trước khi mở Excel

1. **Design sửa 25/08 — UAT có thể chưa build.** Màn không tồn tại → `BLOCKED (chưa build)`,
   **tuyệt đối không** ghi `Failed` (`E-04`). Mọi TC trong bộ đều có dòng cảnh báo này ở phần
   điều kiện tiên quyết.
2. **Hai kết luận trong D-06 là QA suy luận, BA chưa ký cứng** — `M-22` (người dân xem được bản Ban
   biên soạn) và *(audit)* (đơn vị đã tiếp nhận xem được nhật ký, lưu vĩnh viễn). Hành vi thực tế
   khác hai điều này → **ghi nhận kèm trích D-06**, không tự chấm `Failed`.
3. **`R-01` chưa chắc áp cho luồng mới.** Quy tắc «đơn vị đã chuyển hồ sơ đi vẫn xem được vòng đời»
   nằm ở `docs/phanquyen/nghiep-vu.md` §1, nhưng có áp cho «Lắng nghe dân nói» hay không thuộc
   **M-18** còn treo.
4. **SLA lấy số từ `docs/update/lang-nghe-dan-noi/SLA-TEST.md`.** Bảng còn rỗng → `UC-13` ghi
   `BLOCKED`, không tự chọn số ngày (`K-01`). Cấu hình SLA đã đổi để test thì **phải khôi phục**
   sau khi chạy xong.
5. **Tài khoản đều là alias**, giá trị tra `account.md` (`D-04`). Thiếu tài khoản của bước nào thì
   ghi `BLOCKED` cho riêng dòng đó, không suy đoán thay.
