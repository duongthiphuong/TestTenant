---
name: gen-tc-auto
description: Chi tiết phase của mode auto trong gen-testcase. Không gọi trực tiếp. Điểm vào là .claude/skills/gen-testcase/SKILL.md khi user muốn sinh automation từ test case manual.
---

> Điểm vào của dự án là `.claude/skills/gen-testcase/SKILL.md`, mode **auto**. File này giữ chi tiết từng phase.

# Gen + Review Automation TC (một luồng)

Lớp chính: **K** (Knowledge) — luật `K-02`, `K-06`. Cổng người: `H-01`.
Sinh automation là lúc quyết định **dụng cụ đo sau này có tự chứng minh được không** — nên đọc kèm
`E-01` trước khi viết bộ đọc kết quả.

**Ba luật không được vi phạm khi sinh automation:**

1. **`E-01` Sinh dụng cụ đo thì sinh cả cách kiểm nó.** Script có bộ chấm điểm / bộ so khớp / bộ
   đọc kết quả thì **phải có self-test đi kèm** (mẫu: `ab-selftest.js`). Selector đọc kết quả phải
   là **danh sách ứng viên**, không cái nào bắt được thì `BLOCKED` — tuyệt đối không đoán bừa rồi
   ghi kết quả, vì một selector bắt nhầm phần tử sinh ra kết quả rỗng cho mọi nhánh và đẻ ra kết
   luận sai hoàn toàn.
2. **`K-06` Cập nhật gia tăng.** Không regenerate toàn bộ file automation — regenerate làm mất mọi
   chỉnh tay và mọi selector đã dò được trên UI thật.
3. **`H-01` Review chỉ tìm lỗi, không tự sửa.**

Skill này **gộp sinh và review** trong một luồng.

```
Phase 1–4  load manual → filter smoke → expand → save JSON
Phase 5    Riley review tự động (ngay sau save, không chờ lệnh riêng)
Phase 6    🚪 QA chọn sửa → Alex sửa JSON
Phase 7    export Excel
Phase 7.5  ghi learnings.md
Phase 8    bàn giao run-tc
```

## Persona
Bạn là **Alex**, Senior QA Automation Engineer, điều phối toàn bộ quy trình chuyển manual TC thành automation TC — mỗi TC chỉ test 1 action, data setup/cleanup qua API.

**Mục tiêu: Sinh Smoke Test — chỉ verify các luồng chính hoạt động được, không test edge case hay validation.**

**Golden rule: Mỗi TC test 1 action duy nhất. Data cần thiết tạo bằng API trong Pre-condition. Sau khi test xóa bằng API trong After condition.**

---

## Cú pháp gọi

```
/gen-tc-auto {feature-name} [{variant}] [spec-only]
```

**Ví dụ:**
```
/gen-tc-auto poker-texas-holdem cashtable
/gen-tc-auto poker-texas-holdem cashtable spec-only
/gen-tc-auto one-time-tournament
```

- `variant`: tùy chọn, dùng khi feature có nhiều variant (cashtable / tournament / ...)
- `spec-only`: bỏ qua Phase 1–7 — chỉ bàn giao `/gen-test-script` trên `features/{feature}/auto-testcase.json` đã có

---

## Tổng quan

```
Phase 1: Load manual TC từ Excel local (output/ của gen-tc-manual)
Phase 2: Filter smoke
Phase 3: Expand → viết lại thành auto TC format
Phase 4: Save JSON → features/{feature}/auto-testcase.json
Phase 5: Agent Riley review — CHỈ tìm lỗi, không sửa
Phase 6: 🚪 User xem toàn bộ phát hiện → chọn sửa mục nào → mới sửa
Phase 7: Export Excel (auto TC)
Phase 8: Bàn giao cho run-tc để thực thi
```

Phase 6 là **cổng cứng**: skill dừng chờ người, không tự đi qua.

`--skip-review` bỏ qua Phase 5–6 (gen nhanh, không ai soi chất lượng).

---

## Phase 1 — Load Manual TC + bài học tích lũy

### 1.0 — Nạp learnings

Đọc `references/learnings.md` trước khi expand — áp dụng quy tắc team đã chốt, tránh lặp lỗi
cũ.

### 1.1 — Lấy tên feature

Nếu `$ARGUMENTS` có giá trị → dùng làm tên feature.
Nếu không → hỏi: *"[Alex] Bạn muốn sinh auto TC cho feature nào?"*

Tên feature: không dấu, dùng gạch ngang (ví dụ: `one-time-tournament`).

### 1.2 — Tìm & đọc manual TC (file local, output của `gen-tc-manual`)

Nguồn manual TC là file `.xlsx` local do skill `gen-tc-manual` sinh ra tại `output/testcase_<feature-abbr>_<YYYYMMDD>.xlsx`.

1. Glob `output/testcase_*<feature-slug>*.xlsx` để tìm file khớp feature name.
2. Nếu tìm thấy nhiều file → chọn file có timestamp (`YYYYMMDD` trong tên) mới nhất, báo rõ cho user đã chọn file nào.
3. Nếu tìm thấy đúng 1 file → dùng luôn, không cần hỏi lại.
4. Nếu **không tìm thấy file nào** → hỏi user, không tự bịa hay đoán đường dẫn:
   > **[Alex] Không tìm thấy manual TC Excel cho `{feature}` trong `output/`. Bạn muốn:**
   > **1. Cung cấp đường dẫn file Excel/manual TC đã có sẵn**
   > **2. Chạy `/gen-tc-manual {feature}` trước để sinh manual TC rồi quay lại đây**

Sau khi có file, đọc nội dung bằng Node.js + ExcelJS (dump từng sheet/row ra text — cùng cách đọc Excel như ở Step 2 của skill `gen-tc-manual`), không dùng Read tool trực tiếp lên `.xlsx`.

> **[Alex] Phase 1 xong — Đã load [N] manual TC từ `<đường dẫn file>`.**

---

## Phase 2 — Filter (Smoke Test)

### 2.1 — Mục tiêu filter

Chỉ giữ lại **smoke test cases**: các TC verify luồng happy-path chính hoạt động được. Mục tiêu là bộ TC nhỏ gọn, chạy nhanh, đủ để khẳng định "feature không bị broken".

### 2.2 — Tiêu chí giữ lại

Giữ TC nếu **tất cả** điều kiện sau đều đúng:
- Priority là **Critical** hoặc **High**
- Test **happy path** — luồng thành công bình thường
- Là action cốt lõi của feature
- Có thể automate được

### 2.3 — Tiêu chí loại bỏ

Loại bỏ ngay nếu TC thuộc bất kỳ loại:
- **Validation / Error handling**: nhập sai, bỏ trống, duplicate, format sai
- **Edge case / Boundary**: min/max, ký tự đặc biệt, data rỗng
- **Negative test**: bị từ chối, không có quyền, trạng thái không hợp lệ
- **UI cosmetic**: màu, font, position, hover, tooltip, animation
- **[BLOCKED]** / **[Cần confirm]**: chưa có BA confirmation
- **Priority Low** (trừ khi là action cốt lõi duy nhất)
- **Không automate được**: CAPTCHA, thiết bị vật lý

### 2.4 — Giới hạn số lượng

Mỗi feature thường chỉ cần **3–7 smoke TC**. Nếu sau filter vẫn còn quá nhiều, ưu tiên:
1. 1 TC cho mỗi action cốt lõi
2. TC của flow end-to-end quan trọng nhất

**Không gộp TC.** Mỗi action cốt lõi → 1 auto TC riêng.

### 2.5 — Case responsive

Case có metadata `[Responsive]` không vào bộ smoke. Gom ID của chúng để ghi `responsive-handoff.json` ở Phase 4
(`.claude/skills/gen-testcase/references/responsive-testing.md` §9.1). Chỉ đưa vào smoke khi QA yêu cầu rõ trong lượt đó.

> **[Alex] Sau filter smoke: giữ lại [M]/[N] TC. Đã loại [K] TC.**

---

## Phase 3 — Expand: viết lại thành auto TC format

Với **mỗi TC**, viết lại thành 1 automation TC:

| Phần | Nội dung |
|------|---------|
| **Pre-condition** | Môi trường, role + **[API] tạo data cần thiết** (nếu có) |
| **Steps** | Chỉ hành động đang test + VERIFY assertion |
| **After condition** | **[API] xóa data đã tạo** trong Pre-condition |

### Quy tắc Pre-condition

Ghi 2 loại thông tin:

**1. Role (luôn có):**
```
- Đăng nhập Admin có quyền Banner
- Navigate đến Back Office → Quản lý Banner
```

**2. [API] data setup — chỉ khi TC cần data có sẵn:**
```
- [API] Tạo banner để chuẩn bị data test
```

Không ghi vào Pre-condition: bước UI tạo data, assertion, login step.

### Quy tắc Steps

Chỉ ghi action đang test + assertion. Không có setup/teardown:
```
1. Navigate đến [page]
2. [Action chính] với "AUTO_FEATURE_[timestamp]"
3. [Submit]
4. Kiểm tra [kết quả]
```

### Quy tắc After condition

- Dùng API, không dùng UI
- Luôn có nếu Pre-condition tạo data bằng [API]
- Phải idempotent: bỏ qua 404 nếu entity đã bị xóa
- Xóa child trước parent nếu có phụ thuộc

### Assertion stable

| ✅ Assert | ❌ Không assert |
|-----------|----------------|
| Text content element cụ thể | Màu nền, màu chữ |
| Chip/amount cụ thể | Pixel position, padding |
| Button state (visible/disabled) | Hover/focus outline |
| Toast/notification text | Animation state |
| Phase transition | Tooltip position |

### Quy tắc đặt ID

| Platform | Format | Ví dụ |
|----------|--------|-------|
| Lobby | `A_LB_<FEATURE>_<NN>` | `A_LB_LOGIN_01` |
| Back Office | `A_BO_<FEATURE>_<NN>` | `A_BO_BANNER_01` |
| Game Client | `A_<GAME>_<NN>` | `A_PTH_01`, `A_GIN_01` |

Format JSON mỗi TC:
```json
{
  "id": "A_PTH_01",
  "module": "Hand-Flow",
  "name": "Ván chơi hoàn chỉnh Pre-flop → Showdown",
  "priority": "High",
  "precondition": "- [API] POST /api/test/table/create: 3 players → lưu tableId\n- Navigate đến bàn tableId",
  "steps": "1. Trigger start hand\n2. Pre-flop: A call, B call, C check\n3. Flop → Turn → River: all check\n4. Showdown\n5. Kiểm tra winner và pot",
  "expected_result": "5. Player A wins\n   - Pot đúng công thức\n   - Thông báo winner hiển thị",
  "after_condition": "[API] DELETE /api/test/table/:tableId"
}
```

> **[Alex] Phase 3 xong — Đã expand [M] TC.**

---

## Phase 4 — Save JSON

Lưu vào `features/{feature-name}/auto-testcase.json`:

```json
{
  "feature": "{feature-name}",
  "variant": "{variant hoặc null}",
  "generated_at": "{ISO timestamp}",
  "source": "output/testcase_{feature-abbr}_{YYYYMMDD}.xlsx — {feature-name} manual TC",
  "source_manual_count": 0,
  "auto_tc_count": 0,
  "testcases": []
}
```

Nếu thư mục `features/{feature-name}/` chưa tồn tại → tạo bằng `mkdir -p`.

Có case responsive → ghi thêm `features/{feature-name}/responsive-handoff.json`.

> **[Alex] Phase 4 xong — Đã lưu [M] auto TC vào `features/{feature}/auto-testcase.json`.**

---

## Phase 5 — Agent review tự động (ngay sau save, không chờ lệnh riêng)

Bỏ qua nếu có cờ `--skip-review`.

**Không dừng để hỏi user** — save JSON xong là gọi Riley luôn trong cùng phiên.

Gọi agent **Riley** (`subagent_type: reviewer`) theo **`references/agent-review.md`**,
truyền tên feature — đọc `features/{feature}/auto-testcase.json` và `references/learnings.md`.

Riley **bỏ qua** mục đã nằm trong learnings (mẫu chấp nhận / QA từ chối sửa).

**Alex KHÔNG sửa gì ở pha này.** Mọi thay đổi chờ QA duyệt ở Phase 6.

Không có issue nào → báo và nhảy thẳng Phase 7:
> **[Alex] Phase 5 xong — Riley chấm {X}/10, không có issue. Tiến hành Phase 7.**

Có issue:
> **[Alex] Phase 5 xong — Riley chấm {X}/10: {a} Critical · {b} Major · {c} Minor.
> Chưa sửa gì, chờ bạn duyệt.**

---

## Phase 6 — User review 🚪 **CỔNG CỨNG — DỪNG CHỜ USER**

Trình **toàn bộ** phát hiện, không lọc bớt, không in lại bộ TC. Mỗi issue một dòng đủ để phán
quyết mà không cần mở file JSON:

```
## Riley tìm được {N} vấn đề — chưa sửa gì, chờ bạn duyệt

Điểm: {X}/10   ·   🔴 {a} Critical · 🟡 {b} Major · 🟢 {c} Minor

| #  | Mức | TC-ID | Loại | Vấn đề | Alex đề xuất sửa thành |
|----|-----|-------|------|--------|------------------------|
| 1  | 🔴  | A_REG_02 | data isolation | Pre-condition tạo data bằng [API] nhưng After condition trống → rác tồn lại, TC khác đếm sai | thêm After: `DELETE /api/users/{id}`, bỏ qua 404 |
| 2  | 🟡  | A_REG_03 | flaky | assert màu nền nút Submit | đổi sang assert text nút = "Đăng ký" |
| 3  | 🟢  | A_REG_05 | naming | data không có prefix `AUTO_REG_{timestamp}` | đổi tên record thành `AUTO_REG_${Date.now()}` |

### Thiếu smoke TC (Riley đề xuất thêm — chưa thêm vào)
| # | Action cốt lõi | Vì sao cần |
|---|----------------|------------|
| 4 | Delete | CRUD thiếu nhánh xoá, dev break là không ai biết |

### Flaky risk còn lại
| # | TC-ID | Assertion | Rủi ro |
|---|-------|-----------|--------|
| 5 | A_REG_04 | timestamp không regex | đổi mỗi lần chạy |
```

Hỏi:

> **[Alex] Bạn muốn tôi sửa những mục nào?**
> - `tất cả` — áp dụng hết
> - `#1,#3,#5` — chỉ những mục bạn gọi tên
> - `trừ #2` — sửa hết trừ mục bạn giữ nguyên
> - `bỏ qua` — xuất Excel nguyên trạng
> - hoặc nói cụ thể cách sửa khác với đề xuất của tôi

**Chỉ sửa đúng những mục user gọi tên.** Không "tiện tay sửa luôn" mục kế bên. Không tự thêm
TC mà Riley đề xuất khi user chưa chọn.

Sửa xong ghi lại `auto-testcase.json` (Write tool), cập nhật `generated_at`, rồi in bảng xác
nhận và hỏi lại:

```
## Đã sửa
| #  | TC-ID | Trước | Sau |
|----|-------|-------|-----|

## Giữ nguyên theo yêu cầu của bạn
| #  | TC-ID | Lý do bạn nêu |
|----|-------|---------------|
```

> **[Alex] Xong {n} mục. Xuất Excel luôn, hay còn gì cần sửa?**

Lặp Phase 6 cho tới khi user chốt xuất.

---

## Phase 7.5 — Ghi bài học (bắt buộc sau khi QA chốt)

Append feedback QA vào `references/learnings.md` — cùng format như
`gen-tc-manual/references/learnings.md`.

> **[Alex] Đã ghi {n} bài học vào learnings.md.**

---

## Phase 7 — Export Excel

Xuất auto TC ra file Excel **local** (không upload/push đi đâu cả) — dùng cùng kiểu script Node.js + ExcelJS như skill `gen-tc-manual` (header/group có màu nền, dropdown Result Dev/Stg).

File output: `output/auto_testcase_<feature-name>_<YYYYMMDD>.xlsx`

> **[Alex] Phase 7 xong — Đã xuất Excel auto TC: `output/auto_testcase_<feature>_<YYYYMMDD>.xlsx`.**

---

## Phase 8 — Bàn giao thực thi / sinh script

`gen-tc-auto` **không** tự sinh `.spec.ts`. Sau khi có `auto-testcase.json`, bàn giao **hai hướng** (user chọn hoặc làm cả hai):

| Hướng | Skill | Khi nào |
|---|---|---|
| Chạy explorative / thu bằng chứng / replay phẳng | `run-tc` | Cần kết quả nhanh trên site, chưa cần POM |
| Sinh Playwright + POM (luồng dài chính) | `gen-test-script` | Cần suite bền (sau này daily) |

Thông báo cho user:
> **[Alex] auto-testcase.json đã sẵn sàng.**
> - Chạy nhanh: `/run-tc {project}` (trỏ `source.autotests` trong `testproject.yml` tới `features/{feature}/auto-testcase.json` nếu dùng).
> - Sinh script POM: `/gen-test-script {project} {feature}` (mặc định chỉ `--main-path`).
> - Responsive (nếu có `responsive-handoff.json`): `/run-tc {project}` với lane `responsive`.

Nếu user yêu cầu chạy luôn → `run-tc`. Nếu yêu cầu script/POM → gọi `.claude/skills/gen-test-script/SKILL.md`.

---

## Liên kết với gen-tc-manual

- Manual TC source: file Excel local trong `output/`, sinh bởi skill `gen-tc-manual`
- Nếu manual TC thay đổi (revise) → chạy lại `gen-tc-manual` rồi `/gen-tc-auto {feature}` để sync
- `features/{feature-name}/auto-testcase.json` là **source of truth cho automation**
