# Kho kiểm thử — quy trình nhận và chạy một dự án mới

Kho này chứa **quy trình dùng chung** (`.claude/skills/`) và **kết quả** của các đợt kiểm thử, tách theo
từng dự án: `projects/Portal/`, `projects/Lumina/`, `projects/MTTQ/`.

Bối cảnh áp dụng: dự án tiến độ nhanh (2–3 ngày test), bàn giao khách chạy thử một lượt rồi phản hồi để
dev sửa. Nhiều dự án có tính pháp lý / cơ quan nhà nước — nên **truy vết và bằng chứng quan trọng ngang
với việc tìm ra lỗi**.

---

## Nguyên tắc xuyên suốt — bốn lớp kiểm soát

Kho vận hành theo **QA Workflow v1.1**. Bốn lớp này không phải bốn chặng nối tiếp — chúng là bốn thứ
**vi phạm được độc lập với nhau**, nên hỏi được với bất kỳ kết quả nào, ở bất kỳ thời điểm nào:

| Lớp | Câu hỏi | Hỏng thì hậu quả |
|---|---|---|
| **K** Knowledge | Ta có hiểu đúng thứ cần test không? | PASS mà sản phẩm vẫn sai |
| **E** Execution Integrity | Lượt chạy có đo đúng thứ nó nói nó đo không? | Log bug oan, hoặc bỏ sót lỗi thật |
| **D** Data Integrity | Hệ thống có được trả về như lúc nhận không? | Lượt sau nhiễu, không ai biết từ đâu |
| **H** Human Decision | Quyết định khó đảo có người đứng tên không? | Không ai chịu trách nhiệm khi sai |

Bốn luật hay bị vi phạm nhất, vi phạm là hỏng toàn bộ giá trị của đợt test:

1. **PASS phải có bằng chứng** (`E-03`). Không artifact (HTTP status / DOM / ảnh chụp) thì ghi `BLOCKED`, không ghi PASS.
2. **Không suy diễn** (`K-01`). Spec mơ hồ, thiếu dữ liệu, thiếu tài khoản → `BLOCKED` + ghi `pending/`. Không tự chọn ngưỡng số.
3. **Dụng cụ đo phải tự chứng minh** (`E-01`). Self-test fail thì không chạy batch. Bằng chứng chứng minh *đã quan sát thấy*, không chứng minh *đã quan sát đúng chỗ*.
4. **Không lấy quy định pháp luật từ trí nhớ** (`K-01`). Mọi assert pháp lý phải trích được điều khoản từ `legal_refs`.

Bộ luật đầy đủ: `AGENTS.md` (bản làm việc) · `huong-dan-kho/quy-trinh-qa-workflow-v1.1.md` (kèm lý do).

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

**Lane** (`--lane ui,api,security,perf,et`) — cùng bộ target, khác góc kiểm:

| Lane | Kiểm | Gate |
|---|---|---|
| `ui` | luồng chức năng qua giao diện | mặc định |
| `api` | contract · **ma trận endpoint × vai trò** · negative payload · IDOR | – |
| `security` | authz · XSS/SQLi · session · headers · lộ dữ liệu | `allowed:true` **và** không phải prod **và** user gọi tên trong lượt hiện tại |
| `perf` | baseline p50/p95 một người dùng | load thật cần `load_allowed` + cửa sổ thời gian được duyệt |
| `et` | phiên exploratory theo charter | cần người |

Đẩy case biên xuống lane `api` bất cứ khi nào được — 40 case boundary qua UI mất ~20 phút, qua API ~5 giây.

**Bằng chứng**: PASS cần ≥1 ảnh tại bước assert; FAIL thêm full-page + video + trace + console/network.
Video/trace chỉ bật khi FAIL — bật cả batch thì sinh hàng GB không ai xem. Che dữ liệu cá nhân **trước khi**
ghi ra đĩa.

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
| Danh sách lỗi | ID · mức độ · module · mô tả · bằng chứng · trạng thái · link ADO (nếu đã `/log-bug`) |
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
| `gen-testcase` | có spec hoặc TC manual, muốn sinh test case. Mode: `manual` · `auto` · `otd` · `tcgen` | blueprint + Excel (manual), JSON automation (auto), sheet OTD, hoặc atom+gate (tcgen) |
| `ui-checklist` | spec có UI control (input/dropdown/checkbox…) | danh sách behavior spec chưa định nghĩa |
| `run-tc` | **chạy test trên hệ thống thật** | result JSON + `BATCH-REPORT.md` + `QUESTIONS.md` + bằng chứng |
| `log-bug` | sau batch test, log Bug lên Azure DevOps (cổng QA) | work item ADO + cập nhật `BUG-LIST.md` |

`gen-testcase` có thêm phần Responsive Testing cho spec có UI: `.claude/skills/gen-testcase/references/responsive-testing.md`.

`run-tc` là đường chính. Sau batch FAIL đã xác minh → `/log-bug` (không auto tạo ticket). Các file `prompts/PROMPT-*.md` là thế hệ trước, viết tay cho từng dự án — giữ để
tham khảo, dự án mới nên dùng `run-tc` + `testproject.yml`.

**Load test là đường riêng, không đi qua `run-tc`.** Bốn skill trên đo tính đúng-sai của chức năng;
đo hiệu năng cần k6 và một quy trình khác hẳn (chia lô, dọn dữ liệu rác, phân biệt lỗi hệ thống với
lỗi script). Dùng `projects/Portal/perf/PROMPT-load-test.md` — chưng cất từ đợt load test 633 tenant production
của Portal, áp được cho mọi dự án.

### Luồng đầy đủ

```
spec ──► /gen-testcase manual ──► blueprint ASCII ──🚪 bạn duyệt "đủ loại chưa"
                                │
                                ▼ gen TC theo kỹ thuật EP · BVA · DT · ST · EG · CL
                          agent Jordan review ──► CHỈ tìm lỗi, không sửa
                                │
                                ▼ 🚪 bạn xem toàn bộ phát hiện, chọn sửa mục nào
                          áp dụng đúng mục bạn chọn ──► .xlsx + charter ET + questions.md
                                │
                ┌───────────────┴───────────────┐
                ▼                               ▼
        /gen-testcase auto                  /run-tc
      lọc smoke → auto TC              lane ui · api · security · perf · et
                │                               │
        agent Riley review                      ▼
        ──► CHỈ tìm lỗi, không sửa      BATCH-REPORT + bằng chứng + sổ câu hỏi
                │
                ▼ 🚪 bạn chọn sửa mục nào
        auto-testcase.json ──────────────► /run-tc
```

Ba cổng 🚪 là chỗ dừng bắt buộc chờ người — skill không tự đi qua.

**Luật chung cho mọi bước review:** agent review (Jordan / Riley) **chỉ tìm lỗi, không sửa file**.
Danh sách phát hiện đánh số `#1..#N` liên tục, kèm nội dung thay thế cụ thể. Bạn chọn
(`tất cả` / `#1,#3,#5` / `trừ #2` / `bỏ qua`), sau đó orchestrator (Morgan / Alex) mới sửa —
và chỉ sửa đúng mục bạn gọi tên.

Vì sao phải là agent thứ hai chứ không để tự soi: người vừa viết thì **nhớ lý do** mình viết
như vậy, đọc lại sẽ tự bào chữa. Agent review mở ra chỉ thấy trang giấy trắng — nó chỉ chấm
được thứ **thực sự nằm trên giấy**, đúng bằng góc nhìn của tester sẽ cầm file đi chạy.

---

## Dùng trong Cursor

Cursor không đọc `.claude/skills/`, nên kho có thêm một lớp mỏng trỏ ngược về đó. **Nội dung quy
trình chỉ nằm ở một chỗ duy nhất** — `.claude/skills/`. Bên `.cursor/` chỉ là con trỏ.

### Gọi bằng slash command

Gõ trong khung chat của Cursor (Agent mode), kèm tham số sau tên lệnh:

```
/gen-testcase      manual OTD/04-disclosure-v2.md
/ui-checklist      docs/payment-flow.md
/gen-testcase      auto one-time-tournament
/run-tc            Portal --lane api,security
/log-bug           MTTQ --source=engine --path=projects/MTTQ/automation/qa/engine/results/RESULT-latest.json --testId=PQ-01.2
                   ↑ gợi ý: <Portal|Lumina|MTTQ> [--source=...] [--path=...] [--testId=...]
```

Cursor đọc file lệnh tương ứng trong `.cursor/commands/`, file đó bảo nó mở
`.claude/skills/<tên>/SKILL.md` rồi chạy theo từng phase — giống hệt khi gõ trong Claude Code.

### Cursor CLI trong terminal

Cursor không có extension cắm vào IDE khác (nó **là** một IDE). Muốn dùng trong terminal như
`claude` thì cài Cursor CLI:

```powershell
irm 'https://cursor.com/install?win32=true' | iex     # Windows native
curl https://cursor.com/install -fsS | bash           # macOS / Linux / WSL
agent login
```

Cài vào `%LOCALAPPDATA%\cursor-agent\`, thêm vào PATH người dùng (terminal đang mở phải khởi
động lại mới nhận lệnh `agent`).

**Phải chạy từ trong thư mục repo** — command và rule cấp dự án chỉ được tìm thấy khi cwd nằm
trong repo (hoặc dùng `--workspace <path>`).

```bash
cd C:/Users/PCTEST/Downloads/TestTenant
agent                                    # chế độ tương tác
agent -p --mode ask "câu hỏi"            # không tương tác, chỉ đọc — hợp để script hoá
agent --plan                             # phân tích và đề xuất, không sửa file
agent models                             # xem model khả dụng
```

### Những gì đã xác nhận chạy được (test ngày 2026-08-10, CLI `2026.08.04`)

| File | Cursor CLI nạp tự động | Ghi chú |
|---|---|---|
| `.cursor/rules/qa-core.mdc` | ✅ | luôn áp (`alwaysApply: true`) |
| `.cursor/rules/playwright-code.mdc` | theo glob | chỉ áp khi đụng `*.spec.ts`, `POM/`, `fixtures/`, `replay/` |
| `AGENTS.md` | ✅ | |
| `CLAUDE.md` | ✅ | Cursor CLI đọc luôn cả file của Claude — một file ăn cả hai bên |
| `.cursor/commands/*.md` | ✅ | đã test bằng chuỗi đánh dấu; hoạt động **cả trong chế độ `-p`** |

Sửa luật chung thì sửa ở `AGENTS.md`, cả Cursor lẫn Claude Code cùng ăn theo.

### Sửa quy trình

```
Sửa nội dung  →  .claude/skills/<tên>/SKILL.md        ← nguồn sự thật duy nhất
Sửa luật chung →  AGENTS.md
KHÔNG sửa      →  .cursor/commands/*.md                ← chỉ là con trỏ, sửa ở đây sẽ lệch
```

Chỉ đụng vào `.cursor/commands/` khi **thêm skill mới** (tạo file mỏng trỏ tới skill đó) hoặc
**đổi tên skill**.

---

## Dùng trong Codex (OpenAI Codex CLI)

Codex đọc `AGENTS.md` trực tiếp (luật chung), nạp skill từ `.agents/skills/` và MCP từ
`.codex/config.toml`. Cả hai thư mục đều **sinh ra**, không sửa tay:

```
.claude/skills/*/SKILL.md ──► node cong-cu-kho/sync-codex-skills.mjs ──► .agents/skills/*/SKILL.md (con trỏ)
.mcp.json                 ──► node cong-cu-kho/sync-mcp.mjs          ──► .codex/config.toml
```

Cài một lần: `npm i -g @openai/codex` → `codex login` → mở `codex` trong thư mục kho, chọn **Trust**
(hoặc thêm `[projects.'<đường dẫn kho>'] trust_level = "trusted"` vào `~/.codex/config.toml`;
chưa trust thì Codex bỏ qua `.codex/config.toml` của kho). Gọi skill bằng `$run-tc`, `$gen-testcase`…
Thêm skill mới ở `.claude/skills/` thì chạy lại `node cong-cu-kho/sync-codex-skills.mjs`.

---

## MCP server — cấu hình dùng chung

Bốn server dùng chung cho cả kho. **Nguồn gốc là `.mcp.json`** — file duy nhất được sửa tay.

| Server | Loại | Dùng để | Đăng nhập |
|---|---|---|---|
| `playwright` | cục bộ (npx) | lái browser thật khi chạy `/run-tc` tầng 2–3 | không cần |
| `azure-devops-log-bug` | cục bộ (node) | tạo Bug trên ADO ở skill `/log-bug` | `AZURE_DEVOPS_PAT` trong `.env` |
| `figma` | từ xa (HTTP) | đọc design để đối chiếu UI với spec | OAuth — mỗi người tự cấp một lần |
| `postman` | từ xa (HTTP) | đọc collection/environment để dựng case API | OAuth — mỗi người tự cấp một lần |

### Vì sao có ba file cấu hình

Mỗi công cụ AI đọc **một đường dẫn và một schema riêng** — không có file dùng chung cho tất cả.
Kho này giải quyết bằng một nguồn gốc rồi sinh ra phần còn lại:

```
.mcp.json  ← SỬA Ở ĐÂY (Claude Code đọc trực tiếp)
   │
   │  node cong-cu-kho/sync-mcp.mjs
   │
   ├─► .cursor/mcp.json    Cursor           (khoá `mcpServers`)
   ├─► .vscode/mcp.json    VS Code/Copilot  (khoá `servers`, bắt buộc có `type`)
   └─► .codex/config.toml  OpenAI Codex CLI (TOML, bảng `[mcp_servers.<tên>]`)
```

Thêm hoặc sửa server: sửa `.mcp.json` → chạy `node cong-cu-kho/sync-mcp.mjs` → commit cả ba file.
`node cong-cu-kho/sync-mcp.mjs --check` kiểm tra lệch mà không ghi (exit 1 nếu lệch) — hợp để cắm
vào pre-commit sau này.

> Vì sao phải sinh tự động: `figma` từng được thêm vào `.mcp.json` (commit `42e8507`) nhưng không
> ai mirror sang `.cursor/mcp.json` — bên Cursor thiếu server suốt từ đó mà không ai biết.

### Người mới clone kho về cần làm gì

1. **Không phải khai báo lại server nào** — ba file cấu hình đã nằm trong repo, và
   `.claude/settings.json` bật sẵn `enableAllProjectMcpServers` nên Claude Code không hỏi duyệt.
2. **Cấp quyền OAuth cho `figma` và `postman`** — mỗi người một lần, bằng tài khoản của mình:
   gõ `/mcp` trong Claude Code → chọn server → `Authenticate`. Cursor có nút tương đương ở
   Settings → MCP.
3. Kiểm tra: `claude mcp list` — phải đủ 4 server `✔ Connected`.

**Token OAuth không nằm trong repo và sẽ không bao giờ nằm trong repo** (`D-04`). Cấu hình dùng
chung được, quyền truy cập thì mỗi người tự đứng tên — đó cũng là điều mình muốn: log bên Figma và
Postman truy ra đúng người, không phải một tài khoản dùng chung vô danh.

### Hai chỗ dễ sai

- **Đừng khai `playwright` ở user scope** (`claude mcp add playwright -s user …`) với endpoint khác
  bản trong `.mcp.json`. Hai scope khác endpoint thì Claude Code cảnh báo xung đột và token OAuth
  không dùng chung được. Đã gỡ bản user scope ngày 2026-08-19 vì lý do này; bản trong repo là bản đúng.
- **`postman` đang trỏ `/minimal`** — bộ tool gọn, đỡ ngốn context. Cần toàn bộ API của Postman thì
  đổi sang `https://mcp.postman.com/mcp` trong `.mcp.json` rồi chạy lại script.

---

## Cấu trúc thư mục

Gốc kho chỉ chứa thứ **dùng chung**. Mọi thứ còn lại nằm trong thư mục của dự án sở hữu nó.

```
.claude/skills/        quy trình (NGUỒN SỰ THẬT)
.cursor/commands/      con trỏ mỏng → .claude/skills/
cau-hinh-ado/          bug-routing.yml · ado-sprints.yml
cong-cu-kho/           sync-mcp · sync-codex-skills · luu-tru/
huong-dan-kho/         quy-trinh-qa-workflow-v1.1.md
shared/                fixture dùng chung · figma · workbook mẫu
AGENTS.md · CLAUDE.md · README.md
package.json           dependency Node gốc kho
```

Thư mục tên **tiếng Việt không dấu** = dễ hiểu mục đích. `node_modules/` — local `npm install`, không commit.

Mỗi dự án theo cùng một bố cục, nên `testproject.yml` copy sang dự án nào cũng chạy được mà không sửa
đường dẫn:

```
<Dự án>/
  docs/                đặc tả, tài liệu nghiệp vụ, danh sách tenant (.xlsx)
  prompts/             prompt viết tay — thế hệ trước run-tc
  results/             kết quả theo đợt chạy
  verify/              kết quả chạy lại sau khi dev sửa
  testproject.yml      cấu hình run-tc của dự án
  account.md           credential cục bộ — KHÔNG commit
```

Các dự án hiện có trong kho:

| Thư mục | Hệ thống | Ghi chú riêng |
|---|---|---|
| `projects/Portal/` | `*.langson.edu.vn`, `auth.qchub.vn` | Đa tenant (628 trường học GDĐT Lạng Sơn); bộ kiểm thử tải k6 6 luồng tại `perf/` (`run-full-suite.cjs`) |
| `projects/Lumina/` | `lumina-qctech.ddns.net` | Kho tri thức AI (RAG tài liệu nội bộ, OCR CER/WER, mở rộng Mẫu văn bản & Cá nhân hóa CNH) |
| `projects/MTTQ/` | `ubmattran-caobang.ddns.net` | Xử lý kiến nghị cử tri Cao Bằng (2 cấp tỉnh - xã, 16 vai trò ma trận phân quyền, dữ liệu UAT công dân) |
| `projects/HKG/` | `imeeting.ddns.net` | Hệ thống Họp không giấy eCabinet / iMeeting (Web + Mobile APK, điều hành phiên họp, sổ trạng thái `RUN-STATUS.json`) |
| `projects/MyMeeting/` | `mymeeting.vn:8443` | Bóc băng cuộc họp ASR (thời gian thực WebSocket + hậu kỳ), hồ sơ giải pháp kỹ thuật Gói thầu 08 |
| `projects/DiGo/` | Nền tảng số Xã – Thôn | Web + App; Appium/WDIO tại `projects/DiGo/mobile-automation/` |

**Đường dẫn trong file của một dự án tính từ gốc dự án đó**, không phải gốc repo. Trong
`projects/MTTQ/prompts/…`, `results/caobang/` nghĩa là `projects/MTTQ/results/caobang/`. Khi cần trỏ sang dự án
khác thì ghi đủ từ gốc repo (`projects/Lumina/prompts/full-suite/…`).

### Quy ước đặt tên

- **Không lặp tên thư mục cha.** Trong `projects/Lumina/` thì thư mục là `qa/playwright-tests`, không phải
  `qa/lumina-playwright-tests`.
- **Tên thư mục nói đúng phạm vi bộ script, không nói công cụ.** `projects/MTTQ/automation/qa/playwright-pub` (bộ PUB) và
  `projects/MTTQ/automation/qa/runner` (bộ chạy case nội bộ) tách nhau vì phục vụ hai phân hệ khác nhau — đặt tên theo
  công cụ (`playwright-tests`) thì hai bộ trông như một, và bộ thứ hai không biết đặt tên gì.
- **Gạch ngang, không gạch dưới**, cho tên thư mục và file mới.
- **Tên phải nói đúng phạm vi.** `projects/Lumina/prompts/full-suite/` chứa cả 210 case / 8 module — trước đây
  nó tên `auth-ocr-test` nên bị hiểu nhầm là chỉ có AUTH với OCR.
- **Hai tài liệu gần giống nhau thì tên phải tách được chúng ra.** `projects/MTTQ/docs/` có hai danh sách chức
  năng: `danh-sach-chuc-nang-CHINH-THUC.xlsx` (30 chức năng, hard rule, kèm trạng thái/coder/tester) và
  `KHONG-DUNG-danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` (44 chức năng kế thừa cổng V4 cũ, phạm vi **chưa chốt** —
  không dùng làm căn cứ test).

---

## Việc KHÔNG được làm

- Ghi `PASS` khi không có bằng chứng
- Ghi mật khẩu / email thật / dữ liệu cá nhân vào file kết quả — dùng alias (`user_A`)
- Commit `account.md` hoặc bất kỳ credential nào
- Chạy case tải nặng lên server dùng chung khi chưa được đồng ý rõ ràng
- Chạy lane `security` trên `prod`, hoặc khi user chưa gọi tên nó trong chính lượt yêu cầu
- Sửa test case theo feedback của agent review **trước khi** bạn duyệt — kể cả lỗi rõ ràng.
  Vẫn báo cáo, vẫn chờ. Và chỉ sửa đúng mục bạn gọi tên, không sửa kèm mục khác
- Bịa quy định pháp luật, bịa **dữ liệu nghiệp vụ**, bịa **ngưỡng**, bịa kết luận khi đặc tả chưa rõ

> Phân biệt: **dữ liệu nghiệp vụ** (tài khoản, hồ sơ, số liệu thật) — thiếu thì BLOCKED, tuyệt đối không bịa.
> **Dữ liệu thăm dò tổng hợp** (chuỗi 65 ký tự, emoji, `<script>`, file 11MB) — bắt buộc phải sinh, vì chính
> nó là nội dung của case biên. Nhầm hai loại này là nguồn gốc của cả báo cáo sai lẫn BLOCKED vô ích.
