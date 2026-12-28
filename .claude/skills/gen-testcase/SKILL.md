---
name: gen-testcase
description: >-
  Unified orchestrator sinh test case — 4 mode: manual (tiếng Việt, blueprint gate, Jordan review),
  auto (Playwright smoke JSON, Riley review; script POM qua gen-test-script), otd (JSON sheet-sync, full positive coverage),
  tcgen (atom+gate, critic context sạch). Chắt lọc điểm mạnh từ claude_QC/gen-tc-manual, claude_QC/gen-tc-auto,
  ai-sdlc/otd-test-case-design, tcgen/gen. Dùng khi user nói "gen test case", "gen tc", "sinh test case",
  hoặc cung cấp spec/file kèm yêu cầu.
---

# /gen-testcase — Unified Test Case Generation

**Một skill, bốn mode.**

---

## Dispatch: Chọn mode

| Mode | Input | Output | Dùng khi | Luồng | 
|---|---|---|---|---|
| **manual** | Spec file (`.md`, `.xlsx`) | Excel 12 cột + Blueprint + Charters + Report 12 mục | User muốn gen manual TC tiếng Việt, chạy tay | Phase 1-7.5 (`.claude/skills/gen-tc-manual/SKILL.md`) |
| **auto** | Manual Excel file | `auto-testcase.json` + learnings; bàn giao `gen-test-script` | User muốn expand manual → automation TC | Phase 1-8 (`.claude/skills/gen-tc-auto/SKILL.md`) |
| **otd** | OTD module (01-13) + UC scope | JSON sheet-sync | User test OTD Legal, UC/BR driven | Full flow (ai-sdlc/otd-test-case-design) |
| **tcgen** | BA spec file + SRS | Markdown atoms + matrix + gate | User muốn atom extraction, 13 gate, critic | Phase 0-8 (tcgen/gen) |

### Cách gọi

```bash
/gen-testcase manual <path/to/spec.md>
/gen-testcase auto <feature-name>
/gen-testcase otd <module-number>
/gen-testcase tcgen <path/to/spec.md>
```

Nếu user không nói mode → hỏi lại, không đoán.

---

## Shared: 4 Luật tối cao (áp cho mọi mode)

Từ `K-01`, `K-02`, `K-05`, `H-01`:

1. **Không bịa.** Không suy diễn điều không có trong spec. Đặc biệt: không tự chọn ngưỡng số khi spec không ghi.
2. **Hai loại dữ liệu.** Dữ liệu nghiệp vụ thiếu → ghi pending, không bịa. Dữ liệu thăm dò (chuỗi 65 ký tự, emoji, `<script>`, file 11MB) → bắt buộc sinh.
3. **Cổng trước sinh.** Mode manual: blueprint gate. Mode tcgen: ma trận gate. Chưa duyệt → không sinh hàng loạt.
4. **Review tìm lỗi, không sửa.** Đánh số, QA chọn, Morgan/Riley/Critic chỉ sửa những mục được chọn.
5. **Case luồng và logic tạo dữ liệu mới (R-38).** Không lấy hồ sơ hoặc bản ghi có sẵn để kết luận. Dữ liệu có sẵn có thể là rác từ logic cũ, hoặc tester khác đang kiểm. Mỗi case tạo một bản ghi mới, tiền tố `QA-AUTOTEST`. Case chỉ soi giao diện, bộ lọc, định dạng ô không thuộc luật này.

---

## Shared: Sản phẩm AI generative (ảnh / video / nhạc / slide)

📄 `references/ai-generative-product.md` — **đọc khi** user gen TC cho module tạo nội dung AI (Lumina AI Studio hoặc tương đương).

- **Bước 0 bắt buộc:** discover live (DOM/API/locale/bundle) → bảng spec gắn `[XÁC NHẬN]` / `[SUY LUẬN]` / `[KHÔNG TÌM THẤY]` / `[MÂU THUẪN]` + nguồn → **DỪNG** hỏi xác nhận trước khi sinh TC.
- **Ba lớp:** AUTO (metadata/API/UI) · AI-ASSISTED (rubric) · HUMAN (chữ/thẩm mỹ/an toàn). Cấm PASS nội dung gen chỉ vì có file.
- **12 nhóm tối thiểu** (pairwise, validation, VI, quota, state, lịch sử, an toàn, đặc thù, UI, perf/sec, liên module, PENDING) — xuất từng nhóm trừ khi QA xin full.
- Expected phải copy nguyên văn / số từ spec discover; thiếu → câu hỏi Dev/PO, không bịa ngưỡng (`K-01`).

---

## Shared: QA Test Design Engine (bắt buộc mọi mode, từ 2026-10-01)

📄 `references/test-design-engine.md` — **đọc trước khi vào mode**.

- Pipeline 11 bước, không nhảy thẳng Requirement → Test Case: phân tích requirement → business rule →
  scope & rủi ro → chọn kỹ thuật → scenario (12 nhóm) → test data → điều kiện/module chéo → sinh case →
  ma trận phủ → gap → review vòng 2 + tối ưu.
- Rule chưa rõ → `UNKNOWN` / `PENDING Q&A #n` / `ASSUMPTION`, không đổi thành expected.
- Mỗi case có: Ref · Test Data · Priority **P0–P3** · Kỹ thuật · Coverage Category.
- Output đi kèm bộ case: báo cáo 12 mục (Requirement Analysis … Final Test Suite Summary), gồm
  Coverage Matrix + Gap Analysis + Pending Clarifications.
- Tối ưu chất lượng phủ, không phải số lượng case.

---

## Shared: Checklist case theo loại control (bắt buộc, giữ nguyên toàn bộ)

📄 `references/checklist_case_theo_loai_control.md` — **đọc trước khi vào mode**, áp cho mọi mode sinh case từ spec có UI.

Checklist liệt kê đủ case cần kiểm cho từng loại control: textbox (mã/unique, email, SĐT, URL, tìm kiếm, số/tiền, chỉ đọc, slug, textarea, mật khẩu), droplist, combobox (4 kiểu), date picker, checkbox, radio, toggle, numeric, upload (1 file, nhiều file, ảnh), rich text, link, button (gồm Làm mới, Xóa hàng loạt, Xuất file, Nhập file), popup, lưới, workflow, màn xem, CRUD, an toàn thông tin, **Đăng nhập/Đăng xuất (mục 21), Giao diện/Dark mode/In ấn (mục 22), và Ngôn ngữ/Copy/Đơn vị/Đối chiếu spec (mục 23)**.

Cách áp dụng:

1. Spec có control nào → lấy **đúng mục** của loại control đó trong checklist. Control không có trong spec (hoặc chức năng không có workflow) thì bỏ cả mục, ghi rõ lý do vào blueprint.
2. **Giữ nguyên toàn bộ case trong mục đã chọn.** Không tự lược, không gộp, không bỏ case vì "ít giá trị" (kể cả khi gen từ prototype). Muốn bỏ hay gộp case nào thì đưa vào blueprint để QA duyệt (cổng cứng).
3. Chỗ có `[MIN]`, `[MAX]`, `[MAX_SIZE]`… → lấy số từ spec. Spec không ghi → `⚠ HỎI QA` + ghi `pending/`, `BLOCKED`, không tự điền số (`K-01`).
4. Nhãn `⚠ HỎI QA` và `⚠ THEO DỰ ÁN` trong checklist là câu hỏi cho QA/BA, không phải kỳ vọng. Chưa có đáp án thì case chưa chạy được, đưa vào Chỗ hở của blueprint.
5. Nhãn `✅ ĐÃ CHỐT` (mục 20 của checklist) là kết luận QA đã xác nhận, dùng làm kỳ vọng. Spec của màn hình ghi khác thì theo spec và ghi rõ chỗ lệch.
6. Ở phần control, checklist thắng quy tắc "tối ưu, ít trùng lặp" của `test-design-engine.md`: số lượng case theo checklist là bắt buộc.
7. Mode auto lấy từ bộ manual đã sinh theo checklist, chỉ lọc smoke như `modes/auto.md`, không tự thêm hay bớt theo checklist.

Skill `ui-checklist` vẫn dùng để soi spec thiếu behavior (Phần A/B), checklist này dùng để **sinh case**.

---

## Shared: Responsive Testing (mọi mode có UI, từ 2026-12-28)

📄 `references/responsive-testing.md` — **đọc trước khi vào mode** khi spec có UI. Spec chỉ có API → ghi `N/A — không có UI`.

- **8 chiều:** Viewport (laptop 12–16 inch, mobile, tablet, desktop) · Mobile Platform (Mobile Web, Native, PWA) · Zoom & Scaling · Orientation · Layout & Content · Interaction · Visual Regression · Breakpoint.
- **3 tầng:** Mandatory luôn có trong blueprint · Recommended do QA chốt ở cổng duyệt · Advanced chỉ khi QA chọn hoặc spec yêu cầu.
- **Chọn case theo rủi ro:** `EP` + `BVA` breakpoint + `PW`. Không sinh tích Đề-các, không lặp case chỉ khác nhãn viewport.
- **Gộp với checklist control:** các dòng responsive/zoom của mục 1, 21, 22 được thực hiện trong nhóm responsive và có ánh xạ trong blueprint để QA duyệt cùng cổng. Không bỏ nội dung nào của checklist.
- **Format giữ nguyên:** metadata ghi trong Điều kiện tiên quyết. Responsive Coverage Matrix nằm trong mục 8 và 9 của báo cáo 12 mục.
- **Oracle:** spec không có quy định → `PENDING Q&A #n` / `UNKNOWN` kèm số đo cần ghi nhận.
- **Automation:** Playwright qua `run-tc` lane `responsive`; native cần Appium hoặc công cụ tương đương. Chỉ `Passed` khi đã chạy thật.

---

## Hai format workbook — đừng lẫn

| Format | Khi nào | File / chỗ |
|---|---|---|
| **Nội bộ kho (mặc định)** | Mọi đợt gen / chạy trong kho | `tc-format.md` · `shared/workbook-mau/testcase_MAU.xlsx` · `projects/<DuAn>/testcases/testcase_<DuAn>.xlsx` |
| **Viettel** | **Chỉ khi** bên Viettel / khách yêu cầu đúng format của họ | `shared/workbook-mau/viettel/` · action `taoSheetViettel` chỉ khi QA gọi tên trong lượt đó |

Checklist control (`references/checklist_case_theo_loai_control.md`) là **nội dung case theo loại control** dùng chung — không phải lệnh xuất file format Viettel.

## Workbook theo màn hình (bắt buộc từ 2026-10-01) — format nội bộ

Sinh case **theo từng màn hình / module chức năng**. Cả dự án dùng **một file**:

`projects/<DuAn>/testcases/testcase_<DuAn>.xlsx`

Không tạo file Excel mới cho mỗi lần gen. Chức năng mới thì **thêm sheet** vào file này. Chức năng đã có thì chỉ thêm hoặc sửa đúng case được duyệt, giữ kết quả đã chạy.

| Sheet | Việc |
|---|---|
| `Tổng quan` | Một dòng một chức năng: tên sheet, số case, Passed, Failed, Blocked, Not test, lần chạy cuối, môi trường. Số liệu là công thức đếm từ sheet chức năng. |
| `Report` | Nhật ký mỗi lần chạy: thời điểm, môi trường (URL), tài khoản (alias), chức năng, ID case, trạng thái, ghi chú. Mỗi lần chạy **thêm dòng**, không xoá lịch sử. |
| Một sheet / chức năng | Tên sheet = tên chức năng, tối đa 31 ký tự. 12 cột theo `tc-format.md`. Cột Kết quả Dev và Kết quả thực tế để trống lúc sinh. |

Mỗi lần chạy test trên chức năng đó: ghi trạng thái vào cột Kết quả của đúng ID, rồi thêm dòng vào `Report`. `Tổng quan` tự đổi theo công thức.

Ngoài ba loại sheet trên, workbook có thêm `Case bổ sung` (case nảy ra lúc free test), `Bug tự phát hiện` (bug từ monkey / free test, có cột `QA xác nhận`, `Mã ADO`, `Link Azure`) và `Hướng dẫn`. Bug chỉ log lên Azure sau khi QA xác nhận (`H-02`).

File mẫu: `shared/workbook-mau/testcase_MAU.xlsx`, sinh lại bằng `node shared/workbook-mau/tao-workbook-mau.mjs`. Copy ra thành `testcase_<DuAn>.xlsx` cho từng dự án.

Google Sheet dùng chung realtime: người trong nhóm tải file lên Google Drive (Mở bằng Google Trang tính), chia sẻ, rồi gửi link. Chưa có link thì file Excel trong repo là bản đang dùng. Không tự tạo sheet Google khi chưa có quyền tài khoản. Không ghi link Google Sheet có quyền sửa công khai vào file nào trong repo.

**Giữ nguyên định dạng Google Sheet (QA chốt 06/10/2026).** Giao diện trên Google Sheet do QA chỉnh tay là bản chuẩn. Agent chỉ được **ghi giá trị vào ô** (`ghiKetQua`, `dienThucTe`, `suaNoiDung`, `ghiTheoKhoa`, `themCase`, `themBug`, `capNhatBug`). Không đổi màu, font, độ rộng cột, wrap, merge, dòng cố định, validation, không thêm/xoá/đổi tên cột hay sheet. Các action dựng lại khung — `taoSheetChucNang`, `datDanhSachModule`, `thayKhungBang11Cot`, `sapXepSheet`, `taoTongQuan`, `taoSheetViettel`, script `day-sheet.mjs` — chỉ chạy khi QA yêu cầu đích danh trong lượt đó. Trước khi ghi, đọc cấu trúc bằng `xemSheet`; không thấy đúng cột ID / Kết quả Dev / Kết quả thực tế thì dừng và hỏi QA, không tự thêm cột.

## Shared: Bảng học tích lũy (learnings.md)

Mỗi mode sau gen → ghi vào `references/learnings.md` (chung cho 4 mode):
- Quy tắc team đã chốt
- Mẫu đã chấp nhận
- Mục QA giữ nguyên (kèm lý do)

Khi gen lần sau: nạp learnings, áp dụng proactive → không lặp lại lỗi.

---

## Shared: Lớp bù phủ ngoài spec (bắt buộc mọi mode, từ 2026-12-09)

Spec và TC chỉ phủ những gì tài liệu nêu. Các lỗi hay lọt nhất nằm **ngoài** spec. Mọi mode phải sinh thêm bộ case bù phủ sau, đánh nhãn `Coverage Category = AUDIT-BU-PHU` để QA lọc được:

1. **Phân quyền ngoài UI** (`security-audit` Phần 3): với mỗi chức năng có vai trò, sinh case gọi API/OData bằng token vai trò **không** được phép (`norole`, vai trò khác đơn vị). Expected: 403 JSON, không 200, không 302 về `/Error`.
2. **Upload** (`security-audit` Phần 4): mọi điểm upload có spec → case sai đuôi, `.exe`/`.html`/`.svg`, đuôi đúng nội dung sai. Spec không nêu whitelist → `PENDING Q&A`, không tự chọn.
3. **Vòng đời session** (`security-audit` Phần 2): đổi mật khẩu / khóa / đăng xuất → token cũ bị thu hồi.
4. **Heuristic UX** (`site-audit` Luồng A): thao tác không hoàn tác có confirm; lỗi server 4xx/5xx có hiện ra UI; key chưa dịch; tiếng Anh lẫn tiếng Việt; form đóng khi đã nhập có hỏi.
5. **Responsive** (`responsive-audit`): mọi màn/modal có control → ít nhất 1 case ở viewport 1366 và 390. Spec không có ngưỡng → chỉ ghi nhận, không chấm. Mở rộng theo `references/responsive-testing.md`; case 1366/390 là mức nền của tầng Mandatory.
6. **Hiệu năng tải lạnh** (`fe-perf-audit`): mọi trang chính có case thời gian tới nội dung, ngưỡng lấy từ spec; spec không có → `PENDING Q&A`.
7. **Trang công khai & route** (`/download-app`, `/agenda`, chính sách, điều khoản, 404): có case mở không đăng nhập, expected không 404 và không lộ key chưa dịch.

Ghi các case này vào blueprint **kèm nguồn** (`nguồn: site-audit A/B/C/D`) để cổng duyệt QA thấy đây là lớp bổ sung, không phải từ spec. Không bỏ lớp này vì "spec không ghi".

---

## Mode: manual

📄 Tham khảo: `modes/manual.md`

**Luồng:**
- Phase 1-3: Nạp quy tắc + phân tích spec → Blueprint ASCII (cổng cứng, QA duyệt)
- Phase 4: Sinh TC theo blueprint
- Phase 5: Jordan review tự động (chấm /10)
- Phase 6: QA duyệt, chọn sửa mục #1..#N
- Phase 7: Xuất Excel + Charters + Blueprint + Questions
- Phase 7.5: Ghi learnings

**Output:** một workbook chung của dự án, xem mục «Workbook theo màn hình» bên dưới.
- `projects/<DuAn>/testcases/testcase_<DuAn>.xlsx` — mỗi chức năng một sheet, cộng sheet Tổng quan và Report
- `projects/<DuAn>/testcases/<phan-he>/blueprint_*.md` · `charters_*.md` · `questions_*.md` · `report_*.md`

**Tiếng Việt, format 12 cột (`tc-format.md`), technique tag (`[EP]`, `[BVA]`, ...), priority P0–P3. Cột L «Kết quả thực tế» có sẵn lúc sinh và để trống cho đến khi chạy.**

---

## Mode: auto

📄 Tham khảo: `modes/auto.md`

**Luồng:**
- Phase 1: Nạp quy tắc (tc-format.md, techniques.md, learnings.md)
- Phase 2: Load manual Excel → filter smoke test (chỉ happy path)
- Phase 3: Riley review tự động (coverage + Playwright best practices)
- Phase 4: Expand steps/expected dài, tách format
- Phase 5: QA duyệt, chọn sửa
- Phase 6–7: Learnings + export Excel
- Phase 8: Bàn giao `run-tc` và/hoặc `/gen-test-script` (POM, main-path)

**Output:**
- `auto-testcase.json` (source of truth)
- Learnings update
- Script `.spec.ts` **không** sinh ở mode này — dùng skill `gen-test-script`

---

## Mode: otd

📄 Tham khảo: `modes/otd.md`

**Luồng:**
- Phase 1: Nạp quy tắc OTD (MSG_, OtherPass, 5 tài khoản, specs/srs final/)
- Phase 2: Đọc SRS module (UC/BR/CBR/EC/field/permission)
- Phase 3: Sinh TC: bắt buộc liệt kê mọi positive path (mỗi Ax, mỗi option dropdown, mỗi role có quyền)
- Phase 4: Permission test bắt buộc (positive + negative 403)
- Phase 5: Tiếng Anh, steps/expected dài bằng nhau, bước nào cũng có assert
- Phase 6: Dry-run sync-to-sheet để catch lỗi map, cập nhật Google Sheet

**Output:**
- `testcases/NN-<module>.json` — 14 field schema
- Sync vào Google Sheet `testcases` tab

**Đặc điểm:** Bắt buộc full positive coverage, precondition mô tả dạng dữ liệu (không trỏ record cố định), URL + credential = biến.

---

## Mode: tcgen

📄 Tham khảo: `modes/tcgen.md`

**Luồng:**
- Phase 0: Preflight (module + path)
- Phase 1: Atom extraction (3 dạng spec)
- Phase 2: Risk chấm (probability × impact, 1-9)
- Phase 3: Ma trận độ phủ (trước viết case nào)
- Phase 4: Writer cách ly (≤8 atom/lô, không thấy cả spec)
- Phase 5: **13 gate tất định** (exit 0 mới qua)
- Phase 6: Critic context sạch (ngữ nghĩa + coverage)
- Phase 7: Cửa duyệt (QA duyệt, DỪNG THẬT)
- Phase 8: Render (cây + xlsx)

**Output:**
- Markdown atoms.md + risk.md + coverage-matrix.md
- Markdown TC files (1 case/file)
- Cây ASCII phủ atom → case → bước
- Excel render (một chiều, xoá sau xong)

**Đặc điểm:** Writer cách ly + 13 gate + critic context sạch = chống bịa mạnh nhất. Atom gắn bước = độ phủ sau chạy tính được thật.

---

## Shared References

Tất cả 4 mode dùng chung:

- **test-design-engine.md** — quy trình 11 bước, test data, scenario 12 nhóm, priority P0–P3, output 12 mục
- **tc-format.md** — format case manual (12 cột, gồm Kết quả thực tế, ID, dòng nhóm, ký hiệu)
- **techniques.md** — kỹ thuật thiết kế ISTQB (EP, BVA, DT, ST, PW, EG, CL, ET, GRID, CROSS)
- **learnings.md** — sổ bài học từ cả 4 mode (không lặp lại, áp dụng proactive)
- **ai-generative-product.md** — Bước 0 discover + 12 nhóm + AUTO/AI-ASSISTED/HUMAN cho module gen AI (chỉ khi đúng ngữ cảnh)
- **authz-depth.md** — phân quyền test 3 lớp (UI/Route/API, IDOR, scope, session, race, bulk, import/export)
- **checklist_case_theo_loai_control.md** — case cần kiểm cho từng loại control, bắt buộc giữ nguyên toàn bộ (xem mục «Checklist case theo loại control» ở trên)
- **responsive-testing.md** — thiết kế case responsive 8 chiều, 3 tầng phủ, metadata, Responsive Coverage Matrix, báo lỗi và automation. Công cụ: `scripts/responsive-tools.mjs`
- **import-excel.md** — khi chức năng có Nhập file/Import: pipeline 5 phần, nhãn oracle đề xuất/`[CHỐT]`/quan sát, wave chạy, một-dòng-một-file, dòng nền (đọc cùng checklist mục 13.7)

**Tham chiếu theo yêu cầu (không tự nạp):**

- **quy-chuan-truong-thong-tin.md** — mặc định độ dài, định dạng, câu lỗi của từng loại trường (mã `QC-NGAN`, `QC-DAI`, `QC-CHUNG`). **Tạm thời chưa dùng.** Chỉ đọc và áp dụng khi user yêu cầu rõ trong lượt đó. Khi chưa được yêu cầu: không lấy số từ file này, ngưỡng thiếu thì vẫn `⚠ HỎI QA` như checklist. File BA gốc nằm cạnh skill: `Bộ quy chuẩn riêng cho các trường thông tin QC.docx`.

---

## Shared Agents

- **jordan-review.md** — manual TC reviewer (chấm /10, Critical/Major/Minor)
- **riley-review.md** — auto TC reviewer (coverage + Playwright best practices)
- **critic.md** — tcgen critic (ngữ nghĩa + coverage, bị cấm nói "đủ")

---

## Constraint chung

- Mọi mode: **4 luật tối cao** + **16 luật tuyệt đối** của Test Design Engine phải giữ
- Mọi mode: **learnings.md** tự ghi khi QA chốt
- Mode manual + tcgen: **cổng duyệt cứng** (DỪNG THẬT chờ user)
- Mode auto: sau JSON → bàn giao `/gen-test-script` (POM) và/hoặc `run-tc`
- Mode otd: **dry-run sync-to-sheet** trước update Sheet

---

## Workflow bắt đầu

1. **User nói:** "gen test case", "gen tc", "sinh test case" + cung cấp input (spec file / feature / module)
2. **Tôi hỏi:** Mode nào? (nếu chưa rõ)
3. **Dispatch** sang mode tương ứng + bắt đầu workflow

---

## Deprecated (gạt đi)

Điểm vào là `/gen-testcase`. Không gọi thẳng `gen-tc-manual` hay `gen-tc-auto`.
Hai file đó chỉ còn chi tiết phase cho mode manual và auto.
