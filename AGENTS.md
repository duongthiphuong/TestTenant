# Hướng dẫn cho AI agent làm việc trong kho này

File này là bản tóm tắt dùng chung cho **mọi agent** (Cursor, Claude Code, hoặc công cụ khác).
Quy trình chi tiết nằm trong `.claude/skills/` — file này chỉ nói **có gì, gọi khi nào, luật nào
không được vi phạm**.

Bộ luật đầy đủ kèm lý do từng luật: `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md`.
File này là bản rút gọn để làm việc; khi hai bên lệch nhau thì v1.1 đúng.

---

## Kho này là gì

Kho kiểm thử phần mềm. Chứa **quy trình dùng chung** (`.claude/skills/`) và **kết quả** các đợt
test, tách theo dự án trong `projects/`: `projects/Portal/`, `projects/Lumina/`, `projects/MTTQ/`.

Bối cảnh: dự án tiến độ nhanh (2–3 ngày test), nhiều dự án thuộc cơ quan nhà nước — **truy vết
và bằng chứng quan trọng ngang với việc tìm ra lỗi**.

Đọc `README.md` để nắm quy trình và bộ tài liệu cần có trước khi bắt đầu.

---

## BỐN LỚP KIỂM SOÁT

Không phải bốn chặng nối tiếp — là **bốn thứ vi phạm được độc lập với nhau**. Dùng như bốn câu hỏi
hỏi được với bất kỳ kết quả nào, ở bất kỳ thời điểm nào:

| Lớp | Câu hỏi | Hỏng thì hậu quả |
|---|---|---|
| **K** Knowledge | Ta có hiểu đúng thứ cần test không? | PASS mà sản phẩm vẫn sai |
| **E** Execution Integrity | Lượt chạy có đo đúng thứ nó nói nó đo không? | Log bug oan, hoặc bỏ sót lỗi thật |
| **D** Data Integrity | Hệ thống có được trả về như lúc nhận không? | Lượt sau nhiễu, không ai biết từ đâu |
| **H** Human Decision | Quyết định khó đảo có người đứng tên không? | Không ai chịu trách nhiệm khi sai |

Mã luật mang tên lớp — trích luật là biết ngay lớp nào đang bị vi phạm.

---

## LỚP K — KNOWLEDGE

### `K-01` Không đoán
Thiếu thông tin, spec mơ hồ, thiếu tài khoản, thiếu dữ liệu → ghi `pending/`, `BLOCKED` nếu chặn
việc test. **Không tự chọn ngưỡng số** khi spec không ghi — báo cáo con số đo được, không chấm
đạt/không đạt. **Không lấy quy định pháp luật từ trí nhớ** — mọi assert pháp lý phải trích được
điều khoản từ file trong `legal_refs`.

### `K-02` Hai loại dữ liệu, đối xử ngược nhau
| Loại | Ví dụ | Thiếu thì |
|---|---|---|
| **Dữ liệu nghiệp vụ** | tài khoản thật, hồ sơ, số liệu, tên đơn vị | **BLOCKED**, tuyệt đối không bịa |
| **Dữ liệu thăm dò tổng hợp** | chuỗi 65 ký tự, emoji, `<script>`, file 11MB, PDF hỏng | **Bắt buộc sinh ra** — chính nó là nội dung case biên |

Lẫn hai loại này thì hoặc bịa số liệu nghiệp vụ, hoặc bỏ trắng toàn bộ case biên.

### `K-03` Kết luận đã chốt phải có chỗ ở
| Loại | Nơi lưu |
|---|---|
| Nghiệp vụ đã xác nhận nhưng docs chưa ghi | `decisions.md` của dự án |
| QA kết luận **không phải bug** + lý do | `not-a-bug.md` của dự án |
| Bài học sau mỗi lượt sinh/chạy | `references/learnings.md` của skill |
| Chưa ai chốt | `pending/` của dự án |

Không để một vấn đề nằm ở cả `pending/` lẫn `decisions.md`.

**Liên kết hai chiều README ↔ `pending/`** — thứ khiến README dự án tự lấp dần thay vì chết cứng ở
bản đầu tiên:

```
README.md                        pending/README.md
⚠ CHƯA CÓ — Q-MTTQ-07  ◄──────►  ### Q-MTTQ-07 · <câu hỏi>
                                  - Điền vào: README §4.1 cột "Sửa được không"
```

Khi câu hỏi được chốt, làm đủ **ba việc cùng một lượt**: lấp `⚠` trong README tại đúng mục ghi ở
`Điền vào:` → ghi `decisions.md` → **xoá khỏi `pending/`**. Thiếu việc đầu thì người sau đọc README
lại đi hỏi lần nữa; thiếu việc cuối thì vi phạm luật ngay trên.

Mã câu hỏi đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng — dùng lại số làm hỏng truy
vết trong lịch sử git.

### `K-04` Đọc context trước khi làm
`README → decisions.md → pending/ → docs/ → TC cũ → automation cũ`.
Không tự dựng lại hiểu biết về dự án nếu context đã tồn tại.

### `K-05` Blueprint trước, testcase sau
Chưa duyệt phạm vi thì không sinh hàng loạt TC.

### `K-06` Thay đổi thì cập nhật gia tăng
`Thay đổi → phân tích ảnh hưởng → QA duyệt → chỉ sửa phần bị ảnh hưởng`.
**Không regenerate toàn bộ** — regenerate làm mất mọi chỉnh tay và bài học đã tích vào file.

---

## LỚP E — EXECUTION INTEGRITY

> Lớp này tồn tại vì một dạng hỏng các lớp khác **không bắt được**: script chạy trơn tru, không ném
> lỗi, xuất báo cáo đầy đủ kèm ảnh chụp — và toàn bộ số liệu là rác.

### `E-01` Dụng cụ đo phải tự chứng minh
**a) Self-test trước batch.** Bộ chấm điểm / bộ đọc kết quả / bộ so khớp phải có test riêng, chạy
trước mỗi batch. Fail → **không chạy batch**, ngang cổng môi trường hỏng.

**b) Assertion vệ sinh trên dữ liệu THU ĐƯỢC** (không phải kiểm sản phẩm):
- Hai case liên tiếp **không** được có kết quả giống hệt nhau từng byte → dấu hiệu đọc lại kết quả cũ
- Kết quả **không** được trùng chuỗi mẫu đã biết → lời chào mặc định, "Đang tải…", "Đang tìm kiếm", thông báo lỗi hệ thống, chuỗi rỗng
- Kết quả **không** được ngắn bất thường so với phân bố của batch → dấu hiệu bắt nhầm phần tử

Danh sách chuỗi mẫu là **tài sản tích luỹ** — phát hiện chuỗi mới lọt lưới thì thêm vào kèm lý do.

### `E-02` Đúng hệ, và chứng minh được là đúng hệ
Cổng môi trường (`Site/API → Login → Role → Data permission → CANARY`) **không đủ**: khi có nhiều hệ
cùng sống, cùng mã nguồn, khác dữ liệu — chạy nhầm hệ thì cả 5 mục đều PASS.

Bắt buộc: đối chiếu **target thực tế** với **target dự kiến** trước khi chạy, và **mọi báo cáo phải
có dấu vân tay môi trường ở đầu file**: `URL đã bắn vào · commit/phiên bản · thời điểm · tài khoản (alias)`.

### `E-03` PASS phải có bằng chứng
Không artifact phù hợp (HTTP status / DOM / ảnh chụp / trace / network / console) → ghi `BLOCKED`,
**không ghi PASS**.

> Đọc kèm `E-01`: bằng chứng chứng minh **đã quan sát thấy**, không chứng minh **đã quan sát đúng chỗ**.

### `E-04` Kết quả không đáng tin thì không được báo
| Trạng thái | Nghĩa |
|---|---|
| `PASS` / `FAIL` | Đã đo được, tin được |
| `BLOCKED` | Chưa đo được, biết rõ vì sao |
| `INVALIDATED` | **Tưởng đã đo được, hoá ra không** — số liệu bị huỷ |

Lượt `INVALIDATED`: **giữ file** kèm cảnh báo ở đầu (là bằng chứng cho lỗi dụng cụ), nhưng **cấm
trích số** sang bất kỳ báo cáo nào.

**Luật đối chứng:** kết quả lệch mạnh so với lượt trước trên **cùng phạm vi** phải giải thích được
nguyên nhân **trước khi báo**. Nhảy vọt bất thường là tín hiệu dừng, không phải một phát hiện.
Trước khi đổ cho sản phẩm, hỏi đã đổi gì ở phía mình chưa.

### `E-05` FAIL ≠ BUG
Automation FAIL chỉ là **Potential Failure**. Phân loại vào một trong tám nhãn:
`Application Bug · Testcase Issue · Automation Issue · Data Issue · Environment Issue · Flaky ·
Requirement Unclear · Unknown`.

**Mỗi nhãn phải có tiêu chí viết ra**, kể cả `Flaky` — không có tiêu chí thì `Flaky` thành thùng rác
để phủi mọi FAIL khó chịu. Mặc định kho này: **`retries = 0`**, một lần fail là fail thật; gọi là
`Flaky` chỉ khi chạy lại **3 lần** mà kết quả đổi ít nhất 1 lần, và phải ghi rõ số lần vào báo cáo.

---

## LỚP D — DATA INTEGRITY

### `D-01` Cleanup sau từng case, trừ fixture đã đăng ký
**Mặc định:** dữ liệu case tạo/sửa phải dọn **ngay sau case đó**, không để cuối batch. Áp dụng cho
**cả `PASS`, `FAIL`, `BLOCKED`**. Tiền tố `QA-AUTOTEST` (và prefix cleanup của dự án) phải được
sweeper dọn trước khi báo "xong". Chỉ bỏ qua khi user nói rõ `SKIP_CLEANUP` trong chính lượt đó.

**Ngoại lệ có cơ chế** — fixture giữ lâu phải có đủ 4 thứ, thiếu một là rác chứ không phải fixture:
1. Tên có tiền tố nhận diện được
2. Ghi vào `README.md` dự án: giữ để làm gì, ai chịu trách nhiệm
3. Có cờ dọn riêng trong script cleanup
4. Có lịch quét định kỳ

### `D-02` Cleanup phải verify
`delete() → đọc lại → xác nhận đã mất`. Có cờ «hiển thị đã xoá/thu hồi» thì phải tick + Lọc rồi mới
kết luận sạch. Thất bại → `CLEANUP_FAILED` + cảnh báo môi trường, không nuốt lỗi.

### `D-03` Shared static ≠ generated, và shared thì không nhân bản
| | Nơi để | Cleanup |
|---|---|---|
| Static dùng chung (file mẫu/hỏng/biên) | `shared/` | **Không** dọn |
| Sinh lúc test (user, bản ghi, giao dịch) | tạo lúc chạy | **Bắt buộc** dọn |

Dữ liệu dùng cho nhiều dự án để ở `shared/`, **không copy vào từng dự án** — bản sao sẽ trôi khỏi nhau.

### `D-04` Không commit secret. Private repo không phải secret vault.
Tuyệt đối không đưa vào repo, **bất kể private hay public**: mật khẩu · tài khoản cá nhân ·
credential khách hàng · API key · database password · token/PAT · email thật · dữ liệu cá nhân.

`account.md`, `.env`, `selectors.*.json`, `PROBE-*.html` đã trong `.gitignore` — **đừng gỡ ra**.
Dùng chung cấu hình thì commit `.env.example` với placeholder. File kết quả dùng alias (`user_A`).

---

## LỚP H — HUMAN DECISION

### Ba cổng người — **cổng cứng, không tự đi qua**
| Cổng | Kích hoạt khi | Không qua thì |
|---|---|---|
| **1 · Nghiệp vụ** | AI không chắc về nghiệp vụ | `BLOCKED` + ghi `pending/` |
| **2 · Testcase** | Blueprint xong, hoặc review xong | Không sinh, không sửa |
| **3 · Bug** | Có FAIL nghi là bug sản phẩm | Không tạo ticket |

### `H-01` AI review chỉ tìm lỗi, không tự sửa
Đánh số phát hiện `#1..#N` liên tục, kèm nội dung thay thế cụ thể. Người chọn (`tất cả` / `#1,#3` /
`trừ #2` / `bỏ qua`), **rồi** mới sửa và ghi `learnings.md`.

> Vì sao phải là agent thứ hai chứ không tự soi: người vừa viết thì **nhớ lý do** mình viết như vậy,
> đọc lại sẽ tự bào chữa và bỏ qua lỗi. Agent review mở ra chỉ thấy trang giấy trắng — nó chỉ chấm
> được thứ **thực sự nằm trên giấy**, đúng bằng góc nhìn của người sẽ cầm file đi chạy.

### `H-02` QA là cổng bug
`FAIL → AI phân loại → QA xác nhận → mới log bug`. AI **không tự tạo bug ticket**, kể cả khi đã phân
loại ra `Application Bug` với bằng chứng đầy đủ.

### `H-03` Recheck đúng case cũ trước, regression sau, scope do QA duyệt
`Dev fix → recheck ĐÚNG case đã fail → QA verify → (PASS) → phân tích ảnh hưởng → AI đề xuất scope →
QA duyệt → regression`. Recheck và regression là hai việc khác nhau.

### `H-04` Một nguồn sự thật cho defect
**Kho này chọn: `BUG-LIST.md` trong repo là sổ gốc.** Azure DevOps chỉ nhận bug đã chốt để dev nhận
việc. Nghĩa là:
- Bug mới **ghi vào `BUG-LIST.md` trước**, rồi mới log ADO
- Lỗi đã vá thì **xoá khỏi `BUG-LIST.md`** — file chỉ chứa lỗi hiện còn
- Trạng thái trên ADO lệch với `BUG-LIST.md` thì **`BUG-LIST.md` đúng**
- Mỗi mục có link ngược về work item, dạng `/_sprints/taskboard/…?workitem=<id>`

---

## XUYÊN SUỐT

### `X-01` Truy vết
`Requirement → Decision → Testcase → Automation → Execution → Bug`.
Không bắt buộc link thủ công 100%, nhưng **ID và quan hệ phải đủ để điều tra ngược**.

---

## Ngôn ngữ

Toàn bộ test case, báo cáo, câu hỏi: **tiếng Việt UTF-8 có dấu**. Không ngoại lệ.
Tiếng Việt không dấu ("nguoi choi", "van bai") là lỗi format bắt buộc phải sửa.

---

## Quy trình có sẵn — gọi cái nào khi nào

Mỗi quy trình là một file `SKILL.md`. **Đọc nguyên file rồi làm theo từng phase**, không làm tắt.

| Quy trình | Gọi khi | Lớp chính | File |
|---|---|---|---|
| **init-project** | nhận dự án mới, chưa có thư mục nào | K | `.claude/skills/init-project/SKILL.md` |
| **gen-testcase** | có spec hoặc TC manual, muốn sinh test case (mode manual / auto / otd / tcgen) | K | `.claude/skills/gen-testcase/SKILL.md` |
| **gen-test-script** | đã có `auto-testcase.json` (hoặc TC JSON/CSV), muốn sinh Playwright POM — mặc định luồng dài chính | K · E | `.claude/skills/gen-test-script/SKILL.md` |
| **ui-checklist** | spec có UI control, muốn biết behavior nào chưa định nghĩa | K | `.claude/skills/ui-checklist/SKILL.md` |
| **run-tc** | chạy test trên hệ thống thật | E · D | `.claude/skills/run-tc/SKILL.md` |
| **analyze-failure** | có FAIL, cần phân loại trước khi bàn tới bug | E | `.claude/skills/analyze-failure/SKILL.md` |
| **log-bug** | log Bug sau khi QA xác nhận (cổng QA) | H | `.claude/skills/log-bug/SKILL.md` |
| **verify-bug** | dev báo đã fix, cần recheck + regression | H | `.claude/skills/verify-bug/SKILL.md` |
| **update-knowledge** | kết thúc chu kỳ, chốt lại tri thức | K | `.claude/skills/update-knowledge/SKILL.md` |
| **hdsd-kich-ban** | viết kịch bản + segments HDSD cho một chức năng (chờ QA duyệt trước khi quay) | K | `.claude/skills/hdsd-kich-ban/SKILL.md` |
| **hdsd-video** | quay / tái sản xuất video HDSD cho mọi dự án (TTS mặc định Thùy Trang; nhận kịch bản đã duyệt) | K · E | `.claude/skills/hdsd-video/SKILL.md` |

Bốn file tham chiếu mà `gen-testcase` bắt buộc đọc trước:
- `.claude/skills/gen-testcase/references/test-design-engine.md` — pipeline 11 bước
- `.claude/skills/gen-testcase/references/techniques.md` — kỹ thuật thiết kế ISTQB
- `.claude/skills/gen-testcase/references/tc-format.md` — format test case
- `.claude/skills/gen-testcase/references/checklist_case_theo_loai_control.md` — case cần kiểm cho từng loại control, giữ nguyên toàn bộ

Khi spec có UI, đọc thêm `.claude/skills/gen-testcase/references/responsive-testing.md` — thiết kế case responsive (viewport, mobile, zoom, OS scaling, hướng màn hình, breakpoint).

Tham chiếu theo yêu cầu, **không tự nạp**: `.claude/skills/gen-testcase/references/quy-chuan-truong-thong-tin.md` (độ dài và định dạng mặc định của từng loại trường). Chỉ đọc khi user yêu cầu rõ trong lượt đó.

---

## Luồng đầy đủ

```
dự án mới ──► init-project (dựng 5 tầng + 4 file tri thức + README)   K-03 · K-04
                  │
                  ▼
spec ──► gen-testcase mode manual (gen + Jordan review trong 1 lượt)
              │
              ├─ blueprint ASCII 🚪 CỔNG 2 — QA duyệt phạm vi        K-05
              ├─ gen TC → Jordan review tự động → 🚪 QA chọn sửa      H-01
              └─ learnings.md (tích lũy — lần sau ít review lặp)      K-03
        .xlsx + charter ET + pending/
              │
      ┌───────┴────────────────────────┐
      ▼                                ▼
 gen-testcase                       run-tc (explorative / replay)
 mode auto                             │
 (Riley review)                        └─ … E-01…E-03, D-01…
      │
      ▼
 auto-testcase.json
      │
      ▼
 gen-test-script ── Playwright POM (mặc định main-path)
      │
      ▼
 analyze-failure ── E-05 phân loại 8 nhãn
      │
      ├─ không phải bug → not-a-bug.md               K-03
      └─ nghi là bug → 🚪 CỔNG 3 — QA xác nhận        H-02
                           │
                      log-bug
                           │
                      verify-bug ── H-03 recheck → regression
                           │
                    update-knowledge
```

**gen-testcase** gộp sinh + agent review — không cần gọi review skill riêng. Mode manual đọc thêm `.claude/skills/gen-tc-manual/SKILL.md`. Mode auto đọc thêm `.claude/skills/gen-tc-auto/SKILL.md`. Script POM: `.claude/skills/gen-test-script/SKILL.md`.

---

## Việc KHÔNG được làm

- Ghi `PASS` khi không có bằng chứng — `E-03`
- Báo số liệu từ lượt chạy `INVALIDATED` — `E-04`
- Chạy batch khi self-test dụng cụ đo fail — `E-01`
- Xuất báo cáo không có dấu vân tay môi trường — `E-02`
- Ghi mật khẩu / email thật / dữ liệu cá nhân vào file kết quả — `D-04`
- Commit `account.md`, `.env`, hoặc bất kỳ credential nào — `D-04`
- Chạy lane `security` trên `prod`, hoặc khi người dùng chưa gọi tên nó trong chính lượt yêu cầu
- Chạy case tải nặng lên server dùng chung khi chưa được đồng ý rõ ràng
- Kết thúc batch đã tạo `QA-AUTOTEST` mà chưa dọn — `D-01`
- Giữ lại bộ dữ liệu test mà không đăng ký đủ 4 thứ trong `D-01`
- Sửa test case theo feedback của agent review **trước khi** người dùng duyệt — `H-01`
- Tự tạo bug ticket khi QA chưa xác nhận — `H-02`
- Bịa quy định pháp luật, bịa **dữ liệu nghiệp vụ**, bịa **ngưỡng**, bịa kết luận khi spec chưa rõ — `K-01`
- Sửa tay `.cursor/mcp.json` hoặc `.vscode/mcp.json` — hai file này **sinh ra** từ `.mcp.json`.
  Sửa `.mcp.json` rồi chạy `node cong-cu-kho/sync-mcp.mjs` (xem README §MCP server)

---

## Bốn câu hỏi trước khi báo bất kỳ kết quả nào

> **Ta có hiểu đúng không · phép đo có toàn vẹn không · môi trường có sạch không · ai đứng tên
> quyết định này.**
