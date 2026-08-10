# Hướng dẫn cho AI agent làm việc trong kho này

File này là bản tóm tắt dùng chung cho **mọi agent** (Cursor, Claude Code, hoặc công cụ khác).
Quy trình chi tiết nằm trong `.claude/skills/` — file này chỉ nói **có gì, gọi khi nào, luật nào
không được vi phạm**.

---

## Kho này là gì

Kho kiểm thử phần mềm. Chứa **quy trình dùng chung** (`.claude/skills/`) và **kết quả** các đợt
test, tách theo dự án: `Portal/`, `Lumina/`, `MTTQ/`.

Bối cảnh: dự án tiến độ nhanh (2–3 ngày test), nhiều dự án thuộc cơ quan nhà nước — **truy vết
và bằng chứng quan trọng ngang với việc tìm ra lỗi**.

Đọc `README.md` để nắm quy trình 6 bước và bộ tài liệu cần có trước khi bắt đầu.

---

## Bốn luật không được vi phạm

1. **PASS phải có bằng chứng.** Không artifact (HTTP status / DOM / ảnh chụp) thì ghi `BLOCKED`,
   không ghi PASS.
2. **Không suy diễn.** Spec mơ hồ, thiếu dữ liệu, thiếu tài khoản → `BLOCKED` + ghi sổ câu hỏi.
   Đặc biệt: **không tự chọn ngưỡng số** khi spec không ghi.
3. **Không lấy quy định pháp luật từ trí nhớ.** Mọi assert pháp lý phải trích được điều khoản từ
   file trong `legal_refs`.
4. **Không commit credential.** `account.md`, `.env`, `selectors.*.json` đã trong `.gitignore` —
   đừng gỡ ra.

Thêm hai luật về cách làm việc với người dùng:

5. **Cổng chờ người là cổng cứng.** Blueprint chưa được duyệt thì không gen. Danh sách review
   chưa được chọn thì không sửa. Không tự đi qua.
6. **Chỉ sửa đúng mục người dùng gọi tên.** Không "tiện tay sửa luôn" mục kế bên.

---

## Ngôn ngữ

Toàn bộ test case, báo cáo, câu hỏi: **tiếng Việt UTF-8 có dấu**. Không ngoại lệ.
Tiếng Việt không dấu ("nguoi choi", "van bai") là lỗi format bắt buộc phải sửa.

---

## Quy trình có sẵn — gọi cái nào khi nào

Mỗi quy trình là một file `SKILL.md`. **Đọc nguyên file rồi làm theo từng phase**, không làm tắt.

| Quy trình | Gọi khi | File |
|---|---|---|
| **gen-tc-manual** | có spec, chưa có test case | `.claude/skills/gen-tc-manual/SKILL.md` |
| **review-tc-manual** | cần soi lại bộ TC manual | `.claude/skills/review-tc-manual/SKILL.md` |
| **ui-checklist** | spec có UI control, muốn biết behavior nào chưa định nghĩa | `.claude/skills/ui-checklist/SKILL.md` |
| **gen-tc-auto** | có manual TC, muốn sinh automation | `.claude/skills/gen-tc-auto/SKILL.md` |
| **review-tc-auto** | cần soi lại bộ auto TC | `.claude/skills/review-tc-auto/SKILL.md` |
| **run-tc** | chạy test trên hệ thống thật | `.claude/skills/run-tc/SKILL.md` |

Hai file tham chiếu mà `gen-tc-manual` bắt buộc đọc trước:
- `.claude/skills/gen-tc-manual/references/techniques.md` — kỹ thuật thiết kế ISTQB
- `.claude/skills/gen-tc-manual/references/tc-format.md` — format test case

---

## Luồng đầy đủ

```
spec ──► gen-tc-manual ──► blueprint ASCII 🚪 người duyệt "đủ loại chưa"
              │
              ▼  Jordan review (CHỈ tìm lỗi) ──► 🚪 người chọn sửa mục nào
        .xlsx + charter ET + questions.md
              │
      ┌───────┴───────┐
      ▼               ▼
 gen-tc-auto       run-tc
      │       lane ui · api · security · perf · et
 Riley review
 (CHỈ tìm lỗi)
      │
      ▼ 🚪 người chọn sửa mục nào
 auto-testcase.json ──► run-tc
```

**Luật chung cho mọi bước review:** agent review chỉ tìm lỗi, **không sửa file**. Danh sách phát
hiện đánh số `#1..#N` liên tục, kèm nội dung thay thế cụ thể. Người dùng chọn (`tất cả` /
`#1,#3,#5` / `trừ #2` / `bỏ qua`), sau đó orchestrator mới sửa.

Vì sao phải là agent thứ hai chứ không tự soi: người vừa viết thì **nhớ lý do** mình viết như
vậy, đọc lại sẽ tự bào chữa và bỏ qua lỗi. Agent review mở ra chỉ thấy trang giấy trắng — nó chỉ
chấm được thứ **thực sự nằm trên giấy**, đúng bằng góc nhìn của tester sẽ cầm file đi chạy.

---

## Việc KHÔNG được làm

- Ghi `PASS` khi không có bằng chứng
- Ghi mật khẩu / email thật / dữ liệu cá nhân vào file kết quả — dùng alias (`user_A`)
- Commit `account.md` hoặc bất kỳ credential nào
- Chạy lane `security` trên `prod`, hoặc khi người dùng chưa gọi tên nó trong chính lượt yêu cầu
- Chạy case tải nặng lên server dùng chung khi chưa được đồng ý rõ ràng
- Sửa test case theo feedback của agent review **trước khi** người dùng duyệt
- Bịa quy định pháp luật, bịa **dữ liệu nghiệp vụ**, bịa **ngưỡng**, bịa kết luận khi spec chưa rõ

> Phân biệt hai loại dữ liệu: **dữ liệu nghiệp vụ** (tài khoản, hồ sơ, số liệu thật) — thiếu thì
> BLOCKED, tuyệt đối không bịa. **Dữ liệu thăm dò tổng hợp** (chuỗi 65 ký tự, emoji, `<script>`,
> file 11MB) — bắt buộc phải sinh, vì chính nó là nội dung của case biên.
