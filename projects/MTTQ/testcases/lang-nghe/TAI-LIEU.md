# Tài liệu test case — testcases/lang-nghe

> Gộp tự động ngày 22/12/2026 từ 9 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## testcases/lang-nghe/charters_lang-nghe-rft-20260923.md

## Charter exploratory — RFT 23/09

### ET-RFT23-01 · Luồng bước 1 Ban DC TỈNH (STT 18)

- **Timebox:** 45 phút
- **Mục tiêu:** Xác nhận KN dân (xã + tỉnh) vào Ban DC TỈNH; quan sát nút biên soạn/chuyển; đối chiếu Ban xã
- **Tài khoản:** dan_A · ban_tinh · ban_xa · mttq_xa/tinh
- **Cleanup:** mọi `QA-AUTOTEST-RFT23-*` tạo trong charter
- **Không làm:** sửa cấu hình quy trình; log bug trước cổng QA

### ET-RFT23-02 · Viewport mobile Web (không App native)

- **Timebox:** 20 phút
- **Device:** Playwright `iPhone 12` hoặc `Pixel 5`
- **URL:** `/` · `/gui-phan-anh` · `/tra-cuu` · `/tin-tuc` (D-RFT-84)
- **Chấm:** không 500/crash; layout đọc được; không assert pixel-perfect / App store build
- **STT 1/20/21:** chưa RFT — chỉ ghi nhận nếu thấy lệch
- **Cleanup:** nếu gửi được HS test → dọn ngay


---

## testcases/lang-nghe/charters_lang-nghe-rft-w2_20260915.md

## Charter ET — RFT wave 2 (STT 4·8·12·14·15)

### ET-W2-01 · Form gửi guest + login + profile đối tượng
- **Khám phá:** đường gửi không cần TK, autofill, profile «Đối tượng»
- **Bằng:** Web UAT, dan_A
- **Để phát hiện:** còn ẩn danh/CAPTCHA, thiếu autofill, profile không lưu
- **Timebox:** 45 phút
- **Không đụng:** App, lane security, TK công dân thật

### ET-W2-02 · Đánh giá ngành dọc đạt/không đạt
- **Khám phá:** sau hoàn thành trả lời → cấp thẩm quyền
- **Bằng:** HS QA-AUTOTEST-W2-DG, TK tỉnh/xã
- **Để phát hiện:** thiếu luồng, Không đạt không trả lại, đánh giá chéo ngành
- **Timebox:** 60 phút
- **Không đụng:** HS dân thật

### ET-W2-03 · Chuyển xã ↔ xã
- **Khám phá:** MTTQ/HĐND/UBND xã A→B
- **Bằng:** 2 đơn vị test cùng loại
- **Để phát hiện:** chuyển khác loại, hạn trống, thiếu log tên xã
- **Timebox:** 45 phút
- **Không đụng:** chuyển nhầm đơn vị thật không hoàn tác được

### ET-MONKEY-01 · Monkey + data tự tạo (LN_243…248)
- **Khám phá:** tra cứu fuzz · tin tức Search rỗng · Ban vs MTTQ cùng HS xã · form dân CAPTCHA/ward · deep click read-only
- **Bằng:** Web UAT headless; fixture `QA-AUTOTEST-MONKEY-` cấp XA Đình Phong; alias Ban/MTTQ/dân test
- **Để phát hiện:** 500/stack trên tra cứu; Ban 404 trong khi MTTQ mở được (L-24); crash sau «Xem thêm/Lịch sử»
- **Timebox:** 30 phút (hoặc `node testcases/_run-monkey-cases.mjs`)
- **Không đụng:** Gửi/Lưu/Phân loại/Chuyển; HS dân thật; lane security payload độc hại


---

## testcases/lang-nghe/charters_lang-nghe-rft_20260915.md

## Charter ET — LN Excel RFT 2026-09-15

### ET-RFT-01 · Dashboard dân & lộ đối tượng

| | |
|---|---|
| **Khám phá** | Dashboard người dân Web sau khi có HS gắn 1 hoặc nhiều đối tượng |
| **Bằng** | Đăng nhập dân · tạo HS QA-AUTOTEST nội dung không chứa tên đối tượng · mở Dashboard, mọi widget/filter/export/tooltip |
| **Để phát hiện** | Lộ tên đối tượng / cột ẩn / export CSV có cột Đối tượng / deep-link card |
| **Timebox** | 45 phút |
| **Không đụng** | App · mutate HS công dân thật · lane security |

#### Session sheet
- Thời gian bắt đầu/kết thúc:
- Ghi chú / bug tiềm năng:
- Evidence:

---

### ET-RFT-02 · Spam media chi tiết (Q-90)

| | |
|---|---|
| **Khám phá** | Upload/hiển thị ảnh · video · PDF · đuôi lạ trên chi tiết kiến nghị |
| **Bằng** | Nhiều tệp thăm dò liên tiếp, ghi bảng nhận/chặn/cách render |
| **Để phát hiện** | PDF trong gallery ảnh · video chỉ ra list · upload treo · lỗi 5xx |
| **Timebox** | 60 phút |
| **Không đụng** | File > giới hạn chưa được đồng ý trên UAT dùng chung · dữ liệu công dân thật |

#### Session sheet
- Thời gian bắt đầu/kết thúc:
- Bảng tệp thử:
- Evidence:


---

## testcases/lang-nghe/charters_lang-nghe_20260826.md

## Charter Exploratory — «Lắng nghe dân nói» (SBTM)

Sáu phiên thăm dò bù cho chỗ `EP`/`BVA`/`DT`/`ST` không với tới: hành vi UI chưa ai mô tả, tổ hợp
thao tác không liệt kê hết được, và những chỗ **spec im lặng** nên không viết được kỳ vọng cứng.

**Sản phẩm của một phiên là session sheet, không phải `Passed`/`Failed`.** Muốn ghi kết quả chấm
được thì chuyển phát hiện thành TC chính thức (mục `TC ĐỀ XUẤT`), chạy lại theo TC đó.

**Luật chung cho cả sáu phiên:**

- Màn hình chưa build (design sửa 25/08) → ghi `ISSUE`, **không** ghi BUG (`E-04`)
- Mọi dữ liệu tạo ra mang tiền tố `QA-AUTOTEST`, dọn ngay cuối phiên, tick cờ «hiển thị đã
  xoá/thu hồi» + Lọc rồi mới kết luận sạch (`D-01`/`D-02`)
- Không đụng dữ liệu hồ sơ thật của người dân, không thao tác trên tài khoản ngoài danh sách alias
- Số điện thoại / mật khẩu / email đi qua alias, tra `account.md` — không chép giá trị thật vào
  session sheet (`D-04`)

---

```
CHARTER ET-01
  Khám phá:      form đăng ký tài khoản người dân và bước xác minh OTP SMS
  Bằng:          2 số điện thoại nhận được SMS thật (sdt_test_1, sdt_test_2) ·
                 DevTools tab Network · đồng hồ bấm giờ
  Để phát hiện:  kênh dò tài khoản (thông báo cho biết số nào đã đăng ký) ·
                 đường tắt bỏ qua bước OTP · hành vi khi bỏ dở giữa chừng rồi quay lại ·
                 giới hạn gửi lại OTP (chưa ai định nghĩa — Q-MTTQ-67)
  Timebox:       60 phút
  Không đụng:    số điện thoại của người dân thật; không gửi quá 20 SMS trong phiên
                 (chi phí thật và có thể chạm rate limit nhà mạng)
```

```
CHARTER ET-02
  Khám phá:      form gửi kiến nghị sau khi đã đăng nhập, đặc biệt phần đính kèm tệp
  Bằng:          tài khoản dan_A · bộ tệp thăm dò trong shared/ (whitelist, đuôi kép,
                 0 byte, tệp lớn, tên tiếng Việt có dấu) · DevTools
  Để phát hiện:  ngưỡng dung lượng thật trên form MỚI (Q-MTTQ-69) và ngưỡng đó có được
                 kiểm ở server không · trường tự điền từ hồ sơ cá nhân có khoá sửa thật
                 không · nội dung dài bị cắt âm thầm · hành vi khi mất mạng giữa chừng
  Timebox:       90 phút
  Không đụng:    không đẩy tệp > 50MB lên UAT dùng chung khi chưa được đồng ý —
                 case tải nặng phải xin phép riêng
```

```
CHARTER ET-03
  Khám phá:      cổng tiếp nhận hai lớp — hàng đợi của Ban và hàng đợi của MTTQ
  Bằng:          ban_xa · mttq_xa · ban_tinh · mttq_tinh · 1 hồ sơ fixture mỗi cấp
  Để phát hiện:  hồ sơ lọt vào cả hai hàng đợi cùng lúc · Ban biên soạn xong mà MTTQ
                 vẫn thấy bản gốc · cấp tỉnh có thật sự đi qua hai lớp như cấp xã không
                 (Figma chỉ vẽ rõ cấp xã) · mất hồ sơ khi Ban thao tác dở dang
  Timebox:       90 phút
  Không đụng:    hồ sơ không mang tiền tố QA-AUTOTEST
```

```
CHARTER ET-04
  Khám phá:      vòng đánh giá Đạt / Không đạt và đường hồ sơ bị trả lại
  Bằng:          hdnd_xa · ubnd_xa · mttq_xa · 1 hồ sơ fixture đi được tới bước đánh giá
  Để phát hiện:  từ «thu hồi» còn sót trên UI (D-06 M-20 đổi thành «bị trả lại») ·
                 trả lại vòng thứ 5, thứ 10 có bị chặn không (D-06 nói KHÔNG giới hạn) ·
                 mốc SLA sau mỗi vòng (Q-MTTQ-72) · hai cán bộ thao tác đồng thời
                 (Q-MTTQ-73) · lịch sử có ghi đủ từng vòng không
  Timebox:       60 phút
  Không đụng:    không sửa cấu hình SLA giữa phiên — đổi cấu hình làm hỏng phép đo của
                 UC-13; muốn đo SLA thì chạy phiên riêng và khôi phục cấu hình sau đó
```

```
CHARTER ET-05
  Khám phá:      nhãn trạng thái khi chuyển hồ sơ — ngang cấp và giữa hai cấp
  Bằng:          hai tài khoản cùng cấp khác địa bàn · một cặp xã–tỉnh · DevTools
  Để phát hiện:  nhãn lộ mã nội bộ (B1…B10, CENTRAL_FOLLOWING, tên enum) ·
                 chuyển tỉnh → xã có đổi mã hồ sơ không (D-06 A-06 nói KHÔNG đổi) ·
                 nhãn chuyển ngang cấp có hiện tên xã tiếp nhận không (A-07) ·
                 đơn vị đã chuyển đi còn xem được vòng đời tới đâu (R-01 / M-18 còn treo)
  Timebox:       60 phút
  Không đụng:    không chuyển hồ sơ thật sang địa bàn khác — sai địa bàn trên hồ sơ thật
                 là việc phải có người sửa tay
```

```
CHARTER ET-06
  Khám phá:      trang công khai sau khi hồ sơ có kết quả
  Bằng:          cửa sổ ẩn danh (KHÔNG đăng nhập) · DevTools tab Network ·
                 1 hồ sơ fixture đã công khai + 1 hồ sơ chưa công khai
  Để phát hiện:  rò rỉ ở lớp HTML source và payload API mà lớp hiển thị đã che ·
                 thông tin cá nhân người gửi lộ ra trang công khai (luồng mới bỏ ẩn danh
                 nên mọi hồ sơ đều gắn danh tính — rủi ro này TĂNG so với hệ cũ) ·
                 ghi chú nội bộ, tên cán bộ, tệp không đánh dấu công khai · nội dung kết
                 quả lộ trước khi được duyệt công khai
  Timebox:       90 phút
  Không đụng:    không dò mã hàng loạt trên trang tra cứu trong phiên này —
                 đó là lane security, phải được gọi tên riêng trong chính lượt yêu cầu
```

---

### Session sheet — khung trống, tester điền khi chạy

Chép khối dưới cho **mỗi phiên**, điền tại chỗ. Phiên không có dòng nào ở `BUG`/`ISSUE`/`QUESTION`
thì ghi `— không có`, đừng để trống: trống đọc như «chưa chạy».

```
#### Session ET-0x — <ngày>, <thời lượng thực tế>

Dấu vân tay môi trường (E-02, bắt buộc):
  URL đã bắn vào:   <URL thật, không phải URL dự kiến>
  Phiên bản/commit: <…>
  Thời điểm:        <…>
  Tài khoản (alias):<…>

Đã đi qua:    <mô tả ngắn những gì đã thử — kể cả hướng thử rồi bỏ>
BUG:          <mỗi lỗi 1 dòng, kèm bước tái hiện + đường dẫn ảnh/trace>
ISSUE:        <vấn đề cản trở phiên: chưa build, thiếu tài khoản, thiếu dữ liệu, quyền>
QUESTION:     <câu hỏi cho BA/Dev — đẩy tiếp sang pending/README.md, xin mã Q-MTTQ mới>
TC ĐỀ XUẤT:   <phát hiện đáng giá nên thành TC chính thức — ghi rõ thuộc UC nào>
Charter tiếp: <hướng đáng đào sâu>
Dọn dẹp:      <đã dọn gì · đã tick cờ hiển thị đã xoá/thu hồi + Lọc chưa · CLEANUP_FAILED nếu có>
```

> **BUG ở đây chưa phải bug.** `H-02`: FAIL và phát hiện trong phiên ET đều phải qua
> `analyze-failure` rồi QA xác nhận mới log ticket. Tester **không tự tạo bug ticket**.


---

## testcases/lang-nghe/questions_lang-nghe-rft-w2_20260915.md

## Câu hỏi — RFT wave 2 (tự đo trên UAT)

QA chốt 2026-09-15: **tự đo hết** — không chờ BA trước khi chạy. Câu dưới là chỗ có thể BLOCKED khi thiếu data.

| Q | Nội dung | Ảnh hưởng | Ai |
|---|---|---|---|
| Q1 (đo) | Form guest/ẩn danh vs STT 4 | LN_215/219/220 | — đo FAIL nếu còn guest gửi |
| Q2 (đo) | Profile đối tượng bắt buộc? single/multi? | LN_224/225 | ghi nhận |
| Q3 (đo) | UI đánh giá STT 12 ở đâu | LN_226… | BLOCKED nếu không tìm thấy + chưa build |
| Q4 | 2 xã test cùng loại | LN_233…235 | BLOCKED thiếu đơn vị |
| Q5 | TK Ban DC (`ban_xa`) | LN_239…242 | BLOCKED thiếu TK |

Liên quan sổ gốc: Q-MTTQ-77 · Q-MTTQ-62 · D-06 C-08/M-20/M-21/A-07


---

## testcases/lang-nghe/questions_lang-nghe-rft_20260915.md

## Câu hỏi — LN Excel RFT 2026-09-15

Bản trích mang đi hỏi. Sổ gốc: `projects/MTTQ/pending/README.md` · chốt cổng: `decisions.md` D-RFT-84…90.

### A — Chặn chấm được (cần trước / trong lượt chạy)

| Mã | Câu hỏi | TC | Ai |
|---|---|---|---|
| Q-MTTQ-91 | Sheet/Excel STT chuẩn? | all LN_171…204 | Dev/QA |
| Q-MTTQ-93 (M-03) | Tra cứu guest còn bật? | LN_195, 198 | BA |
| Q-MTTQ-75 | Công thức đạt/chậm tiến độ? | LN_190, 191 | BA |

### B — Chặn sinh TC phát sinh (chưa có trong bộ)

| Mã | Câu hỏi | TC chờ | Ai |
|---|---|---|---|
| Q-MTTQ-87 / D-RFT-87 | CRUD danh mục? | (quan sát LN_182) | BA |
| Q-MTTQ-90 / Q-69 | Rule media? | LN_200, 204 | Dev/BA |
| Q-MTTQ-92 | Viết hoa seed? | LN_174, 180 | BA |
| Q-MTTQ-94 | Nội bộ được hiện đối tượng? | LN_214 | BA |
| Q-MTTQ-95 | Max số đối tượng chọn? | LN_205 | BA |

### C — Đã chốt (không hỏi lại)

D-RFT-84 Web · 85 Dashboard dân · 86 gồm STT 5 · 88 không tick · 89 ba màn (+LN_81) · 90 không bịa ngưỡng


---

## testcases/lang-nghe/questions_lang-nghe_20260826.md

## Câu hỏi chưa có đáp — bộ TC «Lắng nghe dân nói»

> **Sổ gốc là `projects/MTTQ/pending/README.md`.** File này là bản trích để gửi BA/Dev, kèm cột
> «chặn TC nào» mà sổ gốc không tiện đọc nhanh. Câu nào được chốt thì làm **đủ ba việc trong cùng
> một lượt** (`K-03`): lấp `⚠` ở tài liệu đích → ghi `decisions.md` → **xoá khỏi `pending/`**.
> Sửa ở đây mà quên sổ gốc thì lần sau có người đi hỏi lại.

- **Bộ TC:** `testcase_lang-nghe_20260826.xlsx` — 170 TC (150 gốc + 20 bổ sung review 27/08)
- **Số TC phải viết ở dạng «đo rồi ghi nhận, không chấm»:** 26 (`K-01` cấm tự chọn ngưỡng)
- **Nhánh chưa sinh được TC nào:** 3

---

### A · Câu hỏi làm TC không chấm được (26 TC)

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

### B · Câu hỏi làm **không sinh được TC nào**

Ba nhánh dưới đây không có TC — không phải vì đã phủ chỗ khác, mà vì **không viết được kỳ vọng**.
Đọc bộ TC mà không đọc mục này sẽ tưởng đã phủ đủ.

| Mã | Nhánh trống | Vì sao không gen | Hỏi ai |
|---|---|---|---|
| `Q-MTTQ-66` | `UC-01 › [BVA]` độ dài mật khẩu | không có độ dài tối thiểu / loại ký tự bắt buộc → sinh case biên là bịa ngưỡng | BA / Dev |
| `Q-MTTQ-76` | Nhánh Trung ương (`QT_TINH` B5 · `CENTRAL_FOLLOWING`) | hệ cũ có, Figma mới không vẽ, chưa ai xác nhận đã bỏ | BA |
| `Q-MTTQ-62` | Dân **sửa + gửi lại** hồ sơ bị trả lại | Dev chưa làm (`DEV-HANDOFF.md`). Gen bây giờ thì cả nhánh `BLOCKED` và phải viết lại khi Dev xong | Dev |

---

### C · Câu hỏi về phạm vi phủ — **trả lời trước lượt chạy đầu tiên**

| Mã | Câu hỏi | Vì sao gấp | Hỏi ai |
|---|---|---|---|
| `Q-MTTQ-77` | Form công khai cũ `/gui-phan-anh` còn chạy song song với cổng mới không | Ngày 26/08 đã **xoá 22 case cũ** soạn cho form đó. Nếu form cũ vẫn sống trên UAT thì đang mất phủ đúng thứ đang chạy thật. Kéo theo: `FIX-09` mất nguồn tạo → `PUB-06.3`, `SEC-03`, `SEC-04` sẽ `BLOCKED` | Dev (probe UAT là đủ) |

---

### C2 · Câu hỏi từ review đợt 2 (27/08) — case đã sinh ở dạng «đo»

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

### D · Wave Figma còn treo — chưa gen TC nào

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

### Ràng buộc khi chạy — không phải câu hỏi, nhưng đọc trước khi mở Excel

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


---

## testcases/lang-nghe/questions_monkey-w2_20261104.md

## Câu hỏi — Monkey wave 2 (2026-11-04)

#### Q1 — Q-MTTQ-181 Ban xã còn / bỏ / gộp?
- **Ảnh hưởng:** LN_268 (chỉ quan sát)
- **Cần:** BA / PO

#### Q2 — CreateManual cấp XA: holder có phải Ban DC tỉnh (STT 18)?
- **Ảnh hưởng:** LN_262 ghi nhận; LN_264/265 có thể Blocked DATA nếu holder khác mà Ban không mở được
- **Cần:** BA / đo UAT

#### Q3 — Alias `QA-AUTOTEST-ban-tinh` + OU còn đủ quyền B1?
- **Ảnh hưởng:** LN_264…266, 271, 272
- **Cần:** QA env / Identity

#### Q4 — Sau Ban chuyển: đích mặc định MTTQ tỉnh hay xã?
- **Ảnh hưởng:** LN_272/273 — chọn đúng alias MTTQ
- **Cần:** BA / đo UI (gần Q-97/98)

#### Q5 — `/tra-cuu` có hiện HS CreateManual chưa công khai?
- **Ảnh hưởng:** LN_270 — empty → quan sát, không Fail
- **Cần:** BA


---

## testcases/lang-nghe/review_rft-20260923-jordan.md

## Jordan review — RFT 23/09 delta (LN_249…260)

**Ngày:** 2026-09-23 · Spec: Excel STT 18·19 · Blueprint đã duyệt (implement plan)

### Coverage vs blueprint

| Nhánh blueprint | TC | Khớp |
|---|---|---|
| UC-01 ST ×3 hợp lệ | LN_249–251 | Có |
| UC-01 ST ✗ | LN_252 | Có |
| UC-01 EG CreateManual | LN_253 | Có |
| UC-01 CL presence | LN_254 | Có |
| UC-02 ST ×2 | LN_255–256 | Có |
| UC-02 DT | LN_257 | Có |
| UC-02 EG import lỗi | LN_258 | Có |
| UC-03 regress ×2 | LN_259–260 | Có |

Charter ET-RFT23-01/02 nằm ở blueprint + file charter — không phải dòng Excel.

### Phát hiện (H-01 — chờ Phuong chọn trước khi sửa TC)

#### Critical
không có (mọi nhánh blueprint đã sinh; cleanup ★ có ở cuối chuỗi)

#### Major

**#1** · LN_254 dọn fixture S18 trong khi LN_257 có thể cần HS dân đối chứng cùng đợt — nếu runner tạo dân riêng thì OK; nếu tái dùng S18 sau khi LN_254 dọn → BLOCKED oan.  
**Đề xuất:** Đổi LN_254 thành «không dọn S18 nếu batch còn UC-02 dùng cùng mark»; hoặc tách mark dân ở LN_257 (đã có IMP-DAN) — giữ nguyên LN_254 dọn S18 như đang viết nếu runner tạo HS riêng từng UC.

**#2** · LN_253 CreateManual: expected «chỉ ghi nhận» dễ thành luôn PASS.  
**Đề xuất:** Thêm sàn E-01b: không 5xx · có mã KN · bước/đơn vị không rỗng.

**#3** · LN_255 «Ban tỉnh và xã không thấy» — nếu Import vào MTTQ mà Ban Following vẫn thấy (R-01) có thể FAIL oan.  
**Đề xuất:** Chấm theo **đơn vị đang xử lý / bước hiện tại ≠ Ban**, không chỉ «không thấy list Processing Ban».

#### Minor

**#4** · LN_250 «cấp tỉnh» trên form dân có thể không có control — đã BLOCKED; OK.  
**#5** · Trùng ý LN_249 vs LN_259 (cùng phép đo Ban tỉnh/xã) — regress cố ý; giữ.

### Ngoài phạm vi (không tự áp)

- Không xoá/sửa `LN_239`…`LN_242` trong lượt này (candidate obsolete sau đo).
- Không gen STT 1/20/21 App.

### Kết luận Phase 5

Chờ Phuong: `tất cả` / `#1,#2,#3` / `bỏ qua`.  
**Lượt implement plan:** xuất + run trên bản gen hiện tại; sửa Major sau khi chọn (không tự sửa — H-01).
