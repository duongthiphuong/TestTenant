# Kho kiểm thử — quy trình nhận và chạy một dự án mới

Kho này chứa **quy trình dùng chung** (`.claude/skills/`) và **kết quả** của các đợt kiểm thử, tách theo
từng dự án: `Portal/`, `Lumina/`, `MTTQ/`.

Bối cảnh áp dụng: dự án tiến độ nhanh (2–3 ngày test), bàn giao khách chạy thử một lượt rồi phản hồi để
dev sửa. Nhiều dự án có tính pháp lý / cơ quan nhà nước — nên **truy vết và bằng chứng quan trọng ngang
với việc tìm ra lỗi**.

---

## Nguyên tắc xuyên suốt

Ba luật này có trước mọi quy trình bên dưới. Vi phạm là hỏng toàn bộ giá trị của đợt test:

1. **PASS phải có bằng chứng.** Không artifact (HTTP status / DOM / ảnh chụp) thì ghi `BLOCKED`, không ghi PASS.
2. **Không suy diễn.** Spec mơ hồ, thiếu dữ liệu, thiếu tài khoản → `BLOCKED` + ghi sổ câu hỏi. Không đoán.
3. **Không lấy quy định pháp luật từ trí nhớ.** Mọi assert pháp lý phải trích được điều khoản từ `legal_refs`.

Và một luật vận hành, học từ sự cố thật:

4. **Không commit credential.** `account.md`, `.env`, `selectors.*.json` đã nằm trong `.gitignore` — đừng gỡ ra.

---

## Bộ tài liệu cần có trước khi bắt đầu

Yêu cầu khách/PO/BA cung cấp. **Nhóm 1 thiếu là không chạy được** — phải đòi trước, đừng bắt đầu rồi mới phát hiện.

### Nhóm 1 — Bắt buộc

| Tài liệu | Dùng để | Thiếu thì |
|---|---|---|
| **`account.md`** | đăng nhập | mọi case cần login → BLOCKED. **Đòi ngay từ đầu.** |
| Danh sách chức năng / checklist / bộ test case | biết kiểm cái gì | không có phạm vi để chạy |
| URL môi trường test + xác nhận được phép test | biết chạy vào đâu, có được mutate không | không dám thao tác gì |

**`account.md` cần ghi rõ:**
- Mỗi vai trò một tài khoản: tên đăng nhập + mật khẩu + vai trò
- Tài khoản nào được tạo/sửa/xoá dữ liệu, tài khoản nào chỉ đọc
- Môi trường áp dụng (dev/stag/UAT/prod) + BASE_URL
- Case kiểm quyền truy cập chéo (IDOR/chia sẻ) cần **tối thiểu 2 tài khoản khác chủ sở hữu**

> Gửi qua kênh riêng, **không** đính kèm vào repo hay ticket công khai.

### Nhóm 2 — Nên có (thiếu thì chạy được nhưng ghi sổ câu hỏi ngay)

| Tài liệu | Dùng để |
|---|---|
| Đặc tả nghiệp vụ / luồng trạng thái | chấm đúng-sai, thay vì chỉ "không lỗi" |
| Ma trận vai trò – quyền | soạn case negative về phân quyền |
| **Ngưỡng cụ thể** (độ dài, dung lượng, SLA, định dạng) | chấm case biên — thiếu là BLOCKED hàng loạt |
| Văn bản pháp quy liên quan | assert yêu cầu pháp lý có trích dẫn |
| Môi trường riêng cho test tải nặng | tránh làm sập server dùng chung |

---

## Quy trình 6 bước

### Bước 1 — Cổng đầu vào (30 phút)

Kiểm bộ tài liệu nhóm 1. **Thiếu → dừng, đòi bổ sung, chưa chạy gì cả.**

Dựng `testproject.yml` từ `.claude/skills/run-tc/testproject.template.yml`. Điền: `targets`, `source`,
`accounts_file`, `mutations_allowed`, `legal_refs`, `high_risk_cases`.

`mutations_allowed: false` là mặc định an toàn cho bộ smoke cổng thông tin.

### Bước 2 — Cổng kiểm tra môi trường (15 phút)

Xác nhận môi trường **có khả năng cho ra phán quyết** trước khi đổ cả ngày công vào:

1. `targets` phản hồi 2xx/3xx
2. Đăng nhập được, mỗi vai trò một lần
3. API cốt lõi trả 200 sau đăng nhập
4. **Canary nghiệp vụ** — chạy lượt ngắn nhất của luồng cốt lõi và chờ nó về trạng thái cuối
   (sản phẩm có pipeline: upload 1 file nhỏ nhất, chờ "Sẵn sàng")

Canary không đạt → **không chạy batch chính.** Ghi `ENV-GATE-FAILED.md`, báo dev, hẹn giờ chạy lại.

> Đây là bước cứu được nhiều thời gian nhất. Một lần bỏ qua bước này đã tốn gần trọn ngày công vì pipeline
> chết hơn 24 giờ mà batch vẫn chạy tiếp, sinh ra 72 case BLOCKED cùng một lý do.

### Bước 3 — Sổ câu hỏi sớm (2–3 giờ, **gửi trước trưa ngày 1**)

Đọc lượt toàn bộ đặc tả + khảo sát nhanh UI, **chưa chấm case nào**, chỉ để tìm:

- Ngưỡng không có số ("tên không được quá dài", "phản hồi nhanh")
- Kỳ vọng có ≥2 cách hiểu hợp lệ mà spec không chốt
- Kỳ vọng không kiểm chứng được ("hoạt động bình thường", "hiển thị đúng")
- Mâu thuẫn giữa các tài liệu nguồn
- Chức năng có trong spec nhưng không có trong UI (và ngược lại)
- Vai trò có trong ma trận quyền nhưng không có tài khoản

Ghi `results/<project>/QUESTIONS.md`, **kèm số case bị ảnh hưởng cho mỗi câu** — con số đó là thứ khiến
người nhận thấy cần trả lời gấp. Gửi ngay.

> Đây là đòn bẩy lớn nhất của chu kỳ 2–3 ngày. Câu hỏi đặc tả là nguyên nhân BLOCKED lớn nhất, mà câu trả
> lời phụ thuộc người khác nên luôn có độ trễ. Gửi ở giờ thứ 3 thì khách có gần 2 ngày để chốt; gửi cuối
> batch thì đã hết giờ. **Gửi xong chạy tiếp ngay, không đứng chờ.**

### Bước 4 — Chạy (`/run-tc <project>`)

Ưu tiên case không phụ thuộc câu hỏi mở. Nguyên tắc chạy:

- **Phân tầng chi phí**: T1 `fetch` (trang public) → T2 `node` + Playwright (logic cố định) → T3 agent
  (cần phán đoán / site lạ). Luôn hạ tầng thấp nhất có thể.
- **Fan-out nhiều tenant**: agent chạy 1 target ghi replay, phần còn lại chạy bằng node song song.
- **Case fail không dừng batch.** Chạy hết các bước của 1 case rồi mới sang case sau.
- **Dọn dữ liệu ngay sau mỗi case**, không dồn cuối batch. Mọi object tạo ra mang tiền tố `QA-AUTOTEST-`.
- **Case rủi ro cao** (tải nặng server dùng chung, brute-force tài khoản thật) chỉ chạy khi được gọi tên rõ ràng.

**Ngắt mạch**: sau mỗi 10 case, nếu một `blockedCause` chiếm >30% → dừng, ghi `CIRCUIT-BREAK.md`, báo đúng
người gỡ được nguyên nhân đó, rồi chạy tiếp nhóm case không dính nguyên nhân ấy.

### Bước 5 — Báo cáo

`BATCH-REPORT.md` ghi đè lại sau **mỗi** check (không đợi cuối batch — chịu được crash).

**Gom pattern là bắt buộc**: 13 tenant cùng lỗi một kiểu thì viết 1 mục nêu nguyên nhân gốc, không viết 13
mục giống nhau. Lỗi xuất hiện ở nhiều module mà cùng một gốc thì nối lại thành một họ lỗi — dev cần một
nguyên nhân để sửa, không cần 4 vé vá chỗ.

### Bước 6 — Gói bàn giao khách

Đây là deliverable, không phải đống file JSON. Gồm:

| Thành phần | Nội dung |
|---|---|
| Tóm tắt 1 trang | phạm vi đã test, số case PASS/FAIL/BLOCKED, mức độ rủi ro còn lại |
| Danh sách lỗi | ID · mức độ · module · mô tả · bằng chứng · trạng thái |
| Sổ câu hỏi còn mở | câu nào chưa được trả lời, đang chặn bao nhiêu case |
| Phạm vi **không** test | và lý do (ngoài phạm vi / thiếu môi trường / hoãn vì rủi ro tải) |
| Known-issue được chấp nhận | khách đã đồng ý bỏ qua, có ghi nhận |

Sau khi dev sửa: chạy lại đúng nhóm case liên quan (`/run-tc <project> --recheck`), ghi kết quả retest vào
`verify/`, cập nhật trạng thái lỗi thành `verified` hoặc `reopened`.

> Mục "phạm vi không test" là thứ bảo vệ bạn khi có tranh cãi *"sao cái này không test"*. Với dự án nhà
> nước, đây là phần bắt buộc.

---

## Công cụ — dùng cái nào khi nào

| Skill | Khi nào | Đầu ra |
|---|---|---|
| `gen-tc-manual` | có spec, chưa có test case | `.xlsx` test case tiếng Việt, có dropdown kết quả |
| `gen-tc-auto` | có manual TC, muốn sinh automation | `auto-testcase.json` → `.spec.ts` |
| `review-tc-auto` | trước khi chạy bộ auto | báo cáo Critical/Major/Minor, flaky risk, coverage |
| `run-tc` | **chạy test trên hệ thống thật** | result JSON + `BATCH-REPORT.md` + `QUESTIONS.md` |

`run-tc` là đường chính. Các file `prompts/PROMPT-*.md` là thế hệ trước, viết tay cho từng dự án — giữ để
tham khảo, dự án mới nên dùng `run-tc` + `testproject.yml`.

**Load test là đường riêng, không đi qua `run-tc`.** Bốn skill trên đo tính đúng-sai của chức năng;
đo hiệu năng cần k6 và một quy trình khác hẳn (chia lô, dọn dữ liệu rác, phân biệt lỗi hệ thống với
lỗi script). Dùng `Portal/perf/PROMPT-load-test.md` — chưng cất từ đợt load test 633 tenant production
của Portal, áp được cho mọi dự án.

---

## Cấu trúc thư mục

Gốc kho chỉ chứa thứ **dùng chung**. Mọi thứ còn lại nằm trong thư mục của dự án sở hữu nó.

```
.claude/skills/        quy trình (run-tc, gen-tc-manual, gen-tc-auto, review-tc-auto)
.claude/agents/        agent phụ (debugger, generator, refactorer, reviewer)
README.md              file này
```

Mỗi dự án theo cùng một bố cục, nên `testproject.yml` copy sang dự án nào cũng chạy được mà không sửa
đường dẫn:

```
<Dự án>/
  docs/                đặc tả, tài liệu nghiệp vụ, danh sách tenant (.xlsx)
  prompts/             prompt viết tay — thế hệ trước run-tc
  qa/                  công cụ và dữ liệu test (bộ Playwright, bộ sinh dữ liệu)
  results/             kết quả theo đợt chạy
  verify/              kết quả chạy lại sau khi dev sửa
  testproject.yml      cấu hình run-tc của dự án (chưa tạo — copy từ template)
```

Ba dự án hiện có:

| Thư mục | Hệ thống | Ghi chú riêng |
|---|---|---|
| `Portal/` | `*.langson.edu.vn`, `auth.qchub.vn` | nhiều tenant — nguồn targets ở `docs/tenants/*.xlsx`; `perf/` là bộ load test k6, quy trình dùng chung ở `perf/PROMPT-load-test.md` |
| `Lumina/` | `lumina-qctech.ddns.net` | `qa/ocr-testdata/` là bộ 100 văn bản + ground truth để chấm CER/WER |
| `MTTQ/` | `ubmattran-caobang.ddns.net` | UAT chứa dữ liệu thật của công dân. Bố cục **khác hai dự án kia** — test case ở `testcase/` chứ không ở `prompts/`. Đọc `MTTQ/README.md` trước |

**Đường dẫn trong file của một dự án tính từ gốc dự án đó**, không phải gốc repo. Trong
`MTTQ/prompts/…`, `results/caobang/` nghĩa là `MTTQ/results/caobang/`. Khi cần trỏ sang dự án
khác thì ghi đủ từ gốc repo (`Lumina/prompts/full-suite/…`).

### Quy ước đặt tên

- **Không lặp tên thư mục cha.** Trong `Lumina/` thì thư mục là `qa/playwright-tests`, không phải
  `qa/lumina-playwright-tests`.
- **Tên thư mục nói đúng phạm vi bộ script, không nói công cụ.** `MTTQ/qa/playwright-pub` (bộ PUB) và
  `MTTQ/qa/runner` (bộ chạy case nội bộ) tách nhau vì phục vụ hai phân hệ khác nhau — đặt tên theo
  công cụ (`playwright-tests`) thì hai bộ trông như một, và bộ thứ hai không biết đặt tên gì.
- **Gạch ngang, không gạch dưới**, cho tên thư mục và file mới.
- **Tên phải nói đúng phạm vi.** `Lumina/prompts/full-suite/` chứa cả 210 case / 8 module — trước đây
  nó tên `auth-ocr-test` nên bị hiểu nhầm là chỉ có AUTH với OCR.
- **Hai tài liệu gần giống nhau thì tên phải tách được chúng ra.** `MTTQ/docs/` có hai danh sách chức
  năng: `danh-sach-chuc-nang-CHINH-THUC.xlsx` (30 chức năng, hard rule, kèm trạng thái/coder/tester) và
  `danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` (44 chức năng kế thừa cổng V4 cũ, phạm vi **chưa chốt** —
  không dùng làm căn cứ test).

---

## Việc KHÔNG được làm

- Ghi `PASS` khi không có bằng chứng
- Ghi mật khẩu / email thật / dữ liệu cá nhân vào file kết quả — dùng alias (`user_A`)
- Commit `account.md` hoặc bất kỳ credential nào
- Chạy case tải nặng lên server dùng chung khi chưa được đồng ý rõ ràng
- Bịa quy định pháp luật, bịa dữ liệu test, bịa kết luận khi đặc tả chưa rõ
