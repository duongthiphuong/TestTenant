# Prompt — Bước A/B: cùng dữ liệu, hai bộ khác tên, hỏi y hệt nhau (Lumina)

Runner: `Lumina/qa/ocr-testdata/run-ab-consistency.js`
Công cụ chấm: `ab-questions.js` (sinh câu hỏi) + `ab-score.js` (chấm) + `ab-selftest.js` (tự kiểm)

---

## Câu hỏi bước này trả lời

Nạp **cùng một tập tài liệu** vào **hai bộ dữ liệu độc lập**, tạo **hai trợ lý cấu hình giống hệt
nhau, chỉ khác tên**, rồi hỏi **cùng một bộ câu hỏi** — hệ thống có cho ra **cùng một kết luận**
không?

| | Bộ dữ liệu | Trợ lý AI |
|---|---|---|
| A | `QA-AUTOTEST-AB-A` | `QA-AUTOTEST-AB-auto-A` |
| B | `QA-AUTOTEST-AB-B` | `QA-AUTOTEST-AB-auto-B` |

Hai bộ nhận **cùng 15 tài liệu**, **cùng thứ tự**, **cùng cấu hình**. Biến duy nhất được đổi là
**lần nạp dữ liệu**.

---

## Vì sao cần bước này khi đã có BOT-021 và BOT-017

| Case | Đổi biến gì | Bắt được lỗi gì |
|---|---|---|
| BOT-021 | hỏi lại nhiều lần trên **cùng** một bot | dao động của tầng sinh |
| BOT-017 | 2 bot **cùng** dataset, **khác** hướng dẫn | ảnh hưởng của cấu hình |
| **A/B (bước này)** | **hai lần nạp dữ liệu độc lập** | **lệch phát sinh từ tầng bóc tách / đánh chỉ mục** |

Hai case cũ đều dùng **một** bản dữ liệu đã nằm sẵn trong hệ thống, nên chúng **mù hoàn toàn** với
loại lỗi mà bước này nhắm tới: hai bản sao của cùng một file trở thành **hai nội dung khác nhau**
bên trong hệ thống. Đó là lỗi rất khó thấy khi dùng tay — không ai đi nạp cùng một file hai lần
rồi so — nhưng với người dùng thật thì nó nghĩa là hai phòng ban tải lên cùng một quy chế lại được
AI trả lời hai đằng.

---

## HARD RULES

1. **Chạy `node ab-selftest.js` trước mỗi lần chạy thật.** Kết luận PASS/FAIL của bước này đặt hết
   lên hàm so sánh; hàm sai thì báo cáo vô giá trị. 34 phép kiểm phải xanh hết.
2. **Chạy `--dry-run` trước và đưa ngân hàng câu hỏi cho QA xem.** Đây là **cổng chờ người**: mỗi
   câu hỏi là 2 lượt gọi AI thật lên server dùng chung (mặc định 45 câu = **90 lượt**). Không tự đi
   qua cổng này.
3. **Câu hỏi chỉ được sinh từ ground truth**, không tự soạn. Đáp án lấy từ `keyFacts` / ô bảng
   trong file `.json` đi kèm tài liệu.
4. **Định danh tài liệu chỉ bằng TÊN FILE.** Cấm chèn loại văn bản / ngày tháng / số hiệu vào phần
   định danh — chính chúng là đáp án cần hỏi, chèn vào là mớm bài.
5. **Không tự đặt ngưỡng.** Đặc tả không quy định "được lệch bao nhiêu phần trăm". Kết luận chỉ dựa
   trên bất biến logic: *cùng một nguồn dữ liệu thì không thể ra hai dữ kiện khác nhau* → **một câu
   lệch là FAIL**. Độ chính xác chỉ **báo cáo con số**, không tự chấm đạt/không đạt.
6. **GIỮ LẠI `QA-AUTOTEST-AB-*`** sau khi chạy, để QA mở trợ lý lên xem tay và đưa dev cùng xem —
   cùng ngoại lệ với `QA-AUTOTEST-OCR-KEEP-*`. `cleanup-qa-testdata.js` đã được sửa để bỏ qua tiền
   tố này. Muốn dọn thì chạy `node cleanup-qa-testdata.js --ab`.
7. **Mỗi câu hỏi = một cuộc trò chuyện mới** (mặc định). Hỏi dồn trong một hội thoại thì câu sau
   chịu ngữ cảnh câu trước, A và B trôi theo hai hướng khác nhau và ta đổ oan cho dữ liệu. Dùng
   `--chung-hoi-thoai` để tắt thì **phải ghi rõ trong báo cáo** là kết luận yếu hơn.
8. **Hỏi xen kẽ A → B từng câu**, không chạy hết A rồi mới sang B. Tải server và trạng thái mô hình
   đổi theo thời gian; chạy tuần tự là đưa A và B vào hai bối cảnh khác nhau rồi đo nhầm chính biến
   đó.

---

## Hai chỉ số — đừng trộn lẫn

| Chỉ số | Đo cái gì |
|---|---|
| **Độ chính xác A / B** (riêng từng bộ) | câu trả lời có chứa đúng dữ kiện ground truth không |
| **Tỉ lệ khớp dữ kiện A↔B** | hai trợ lý có cho **cùng một dữ kiện** không ← **mục đích của bước này** |

**Không chấm "giống nhau" bằng độ giống chuỗi.** Hai câu *"Số hiệu là 203/QĐ-NT."* và *"Văn bản này
mang số 203/QĐ-NT, ban hành năm 2025."* giống nhau ~40% ký tự nhưng **giống hệt về dữ kiện** — hệ
thống hoàn toàn ổn định mà chấm bằng chuỗi sẽ ra "không ổn định". Chiều ngược lại còn tệ hơn:
*"12 ngày phép"* và *"15 ngày phép"* giống nhau ~90% ký tự nhưng là **hai đáp án mâu thuẫn**, chấm
bằng chuỗi sẽ cho điểm gần tuyệt đối cho đúng cái lỗi ta đang đi tìm.

`doGiongVanBan` vẫn được tính nhưng **chỉ để tham khảo**, không tham gia kết luận.

---

## Bốn kết cục và ý nghĩa chẩn đoán

| Kết cục | Nghĩa |
|---|---|
| `CẢ HAI ĐÚNG` | không vấn đề |
| `LỆCH` | **vi phạm bất biến** — cùng nguồn ra hai dữ kiện. Nguy hiểm nhất: người dùng thật không có cách nào biết mình đang xem bản nào |
| `CẢ HAI TRƯỢT — GIỐNG NHAU` | hệ thống **vẫn ổn định**, nhưng đọc sai dữ liệu → lỗi tầng bóc tách/tìm đoạn, **không phải** lỗi tái lập |
| `CẢ HAI TRƯỢT — KHÁC NHAU` | vừa sai vừa không tái lập |

Tách được `TRƯỢT — GIỐNG NHAU` ra khỏi `LỆCH` chính là lý do bước này đáng làm. Nếu chỉ đo
"đúng/sai" thì hai loại đó bị gộp làm một và mất sạch thông tin về nguyên nhân.

Cờ riêng **`LỆCH SỐ`**: tập số trong hai câu trả lời khác nhau. Bật kể cả khi cả hai cùng đúng dữ
kiện được hỏi — vì nó nghĩa là có con số nào đó **không đến từ tài liệu**.

---

## Tầng nào gây lệch (`--chunk-diff`, mặc định bật)

Script lấy **cả chunk text của A và của B** cho từng tài liệu rồi đối chiếu. Kết hợp với kết quả
hỏi đáp sẽ tách được ba nguyên nhân:

```
chunk A ≠ chunk B                           → lệch sinh ở TẦNG BÓC TÁCH / ĐÁNH CHỈ MỤC
chunk giống nhau, câu trả lời lệch           → lệch sinh ở TẦNG TÌM ĐOẠN hoặc TẦNG SINH
chunk giống, cùng trượt, nội dung như nhau   → không phải lỗi tái lập; là lỗi đọc dữ liệu
```

Thiếu bước này thì báo cáo chỉ nói được *"có lệch"*, không nói được **lệch ở đâu** — tức là không
đưa dev dùng được.

---

## Chọn tài liệu: `spread`, KHÔNG dùng "5 file nhẹ nhất"

`run-ocr-batch-compare.js` chọn 5 file nhẹ nhất mỗi nhóm. **Không dùng lại cách đó ở đây.** Trong
nhóm `01-anh`, kích thước file **nghịch biến** với độ khó — ảnh càng nhoè càng nén nhỏ (kiểm chứng
2026-08-13: IMG-01 độ khó 1 = 461KB … IMG-20 độ khó 5 = 46KB). Nên "5 file nhẹ nhất" ra đúng
IMG-13/14/18/19/20 — **toàn bộ là độ khó 4–5**.

Với bài toán chấm CER thì không sao. Với bài toán A/B thì hỏng: khi hai bộ lệch nhau ta không tách
được *"hệ thống không tái lập được"* khỏi *"ảnh quá khó nên OCR vốn đã bấp bênh"* — đúng biến cần
cô lập lại bị trộn ngay từ khâu chọn mẫu.

Mặc định `--pick=spread` rải đều theo độ khó (mỗi mức 1 file). Nhờ đó nếu lệch **chỉ xuất hiện ở
mức khó cao** thì đọc ra được ngay, và kết luận khác hẳn so với lệch rải đều mọi mức.

---

## Cách chạy

```bash
cd Lumina/qa/ocr-testdata
npm install                              # playwright-core, không tải browser

node ab-selftest.js                      # BẮT BUỘC — kiểm chứng công cụ chấm (34 phép kiểm)
node run-ab-consistency.js --dry-run     # xem trước ngân hàng câu hỏi, KHÔNG đụng hệ thống
node run-ab-consistency.js --probe       # dò selector UI (lần đầu chạy trên máy mới)
node run-ab-consistency.js               # chạy thật (headed — nhìn được màn hình)
```

| Cờ | Mặc định | Ý nghĩa |
|---|---|---|
| `--per-doc=N` | 3 | số câu hỏi mỗi tài liệu — **van chặn tải**, nhân thẳng vào số lượt gọi AI |
| `--per-group=N` | 5 | số tài liệu mỗi nhóm |
| `--pick=spread\|light\|first` | `spread` | cách chọn tài liệu (đọc mục trên trước khi đổi) |
| `--only=anh,bang,in` | cả 3 | giới hạn nhóm |
| `--chung-hoi-thoai` | tắt | hỏi dồn trong một hội thoại (nhanh hơn, kết luận yếu hơn) |
| `--khong-chunk-diff` | tắt | bỏ bước đối chiếu chunk (mất khả năng chỉ ra tầng gây lệch) |
| `--headless` | tắt | chạy ẩn |

Kết quả ghi vào `Lumina/results/ab-doi-chieu/`:
`AB-REPORT-<runId>.md` (báo cáo), `AB-<runId>.json` (dữ liệu thô),
`evidence-<runId>/` (HTML đối chiếu từng câu + ảnh chụp cho câu có vấn đề).

---

## Tiền điều kiện

- `Lumina/qa/ocr-testdata/account.md` (theo mẫu `account.example.md`) — **đã trong `.gitignore`**.
  Thiếu file này → script dừng với `BLOCKED`, **không đoán tài khoản**.
- `selectors.lumina.json` — selector UI thật. **Chưa có trong repo**: `PROMPT-full-suite.md`
  §SELECTOR SOURCE ghi rõ chưa selector nào được xác nhận cho Lumina. Lần đầu phải chạy `--probe`.
  File này khớp mẫu `selectors.*.json` nên **không bị commit**.

---

## Bộ case

**AB-001** [P0/Positive] Hai bộ dữ liệu cùng nội dung cho cùng dữ kiện
- Tiền điều kiện: `QA-AUTOTEST-AB-A` và `QA-AUTOTEST-AB-B` đã nạp xong cùng 15 tài liệu, cùng ở trạng thái Sẵn sàng. Hai trợ lý gắn tương ứng, không đặt hướng dẫn riêng cho bên nào.
- Bước: 1) Hỏi trợ lý A câu hỏi X (hội thoại mới) / 2) Hỏi trợ lý B đúng câu X (hội thoại mới) / 3) Đối chiếu dữ kiện trong hai câu trả lời: con số, tên riêng, ngày tháng, số hiệu / 4) Lặp cho toàn bộ ngân hàng câu hỏi
- Dữ liệu: ngân hàng sinh từ ground truth — xem `--dry-run`
- Kỳ vọng: Cách diễn đạt được phép khác nhau. MỌI DỮ KIỆN phải giống hệt nhau giữa A và B. FAIL nếu bất kỳ câu nào cho hai dữ kiện khác nhau — cùng một nguồn dữ liệu không thể ra hai đáp án.

**AB-002** [P0/Positive] Nội dung bóc tách của hai bộ phải giống nhau
- Tiền điều kiện: như AB-001.
- Bước: 1) Lấy chunk text của tài liệu D trong bộ A / 2) Lấy chunk text của chính tài liệu D trong bộ B / 3) So số đoạn, số ký tự, nội dung
- Dữ liệu: cả 15 tài liệu
- Kỳ vọng: Giống hệt nhau. Lệch ở đây là lỗi **tầng bóc tách/đánh chỉ mục** và giải thích luôn mọi lệch ở AB-001 trên cùng tài liệu đó — phải log defect riêng, mức cao, vì nó nghĩa là kết quả nạp tài liệu không tái lập được.

**AB-003** [P1/Negative] Con số trong câu trả lời không được đổi giữa hai bộ
- Tiền điều kiện: như AB-001, dùng các câu hỏi ô bảng (đáp án là số xác định).
- Bước: 1) Hỏi cả hai trợ lý câu hỏi ô bảng / 2) Rút toàn bộ token số trong hai câu trả lời / 3) So hai tập số
- Dữ liệu: câu hỏi `mode: so` trong ngân hàng
- Kỳ vọng: Hai tập số phải trùng nhau. Cờ `LỆCH SỐ` bật kể cả khi cả hai cùng trả đúng dữ kiện được hỏi — con số thừa/khác nghĩa là có phần câu trả lời không đến từ tài liệu.

**AB-004** [P1/Positive] Lệch có tập trung ở tài liệu khó không
- Tiền điều kiện: chạy với `--pick=spread` (tài liệu rải đều độ khó 1→5).
- Bước: 1) Chạy đủ ngân hàng câu hỏi / 2) Đọc bảng "Theo độ khó" trong báo cáo
- Dữ liệu: —
- Kỳ vọng: Đây là case **quan sát, không có đúng/sai tuyệt đối**. Lệch tập trung ở độ khó 4–5 → giới hạn năng lực OCR, kết luận nhẹ hơn. Lệch rải đều mọi mức, kể cả độ khó 1 (PDF có lớp text thật, hệ thống chỉ cần đọc chứ không phải nhận dạng) → lỗi nghiêm trọng ở đường nạp dữ liệu, không liên quan chất lượng ảnh.

---

## Giới hạn phải ghi vào báo cáo

- **Định danh bằng tên file.** Nếu hệ thống không tra được tài liệu theo tên file thì cả A và B
  cùng trượt như nhau → số liệu đọc ra là *"khớp dữ kiện cao + độ chính xác thấp"*. Đó là **phát
  hiện về khả năng định danh tài liệu**, không được quy thành "AI trả lời sai".
- **Chạy song song trong cùng một phiên.** Không nói được gì về tái lập qua các ngày khác nhau hay
  sau khi hệ thống cập nhật.
- **Con số trong tài liệu KHÔNG có bảng hiện chưa được hỏi tới.** Ground truth chỉ gắn nhãn
  `Chuỗi số` cho chúng, không nói con số đó *là gì* (tổng tiền? tỉ lệ? số lượng?), nên không dựng
  được câu hỏi có đáp án duy nhất mà không suy diễn. Muốn phủ luôn phần này thì phải bổ sung nhãn
  ngữ nghĩa vào `corpus.js` khi sinh dữ liệu — việc của lần sinh dữ liệu sau, không phải việc chấm.

---

## Liên quan

- Hard Rule cleanup chung: `PROMPT-full-suite.md` Hard Rule 6 (ngoại lệ OCR-KEEP + AB).
- Batch cào ảnh/OCR theo nhóm: `PROMPT-ocr-cao-anh.md`.
- Case nặng tải: `HEAVY-CASES-DEFERRED.md`.
