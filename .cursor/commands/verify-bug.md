Recheck sau khi dev báo đã fix.

**Đọc `.claude/skills/verify-bug/SKILL.md` và làm theo đúng từng phase.**

Ba chỗ không được bỏ qua:

- **Chạy chứng nhân TRƯỚC.** 1–2 case cùng module mà lần trước đã PASS. Nay FAIL → môi trường đã
  đổi → DỪNG, không kết luận gì về fix. Thiếu bước này thì không phân biệt được "dev đã sửa" với
  "hôm nay khác hôm qua".
- **Recheck ĐÚNG case đã fail**, đúng dữ liệu, đúng vai trò. Không dựng lại case từ mô tả bug —
  case dựng lại có thể pass vì nó khác case gốc chứ không phải vì lỗi đã hết. Và PASS **một lần**
  chưa phải fix: chạy đủ 3 lần, ghi kết quả từng lần.
- **Scope regression do QA duyệt.** Agent xếp ứng viên theo 3 vòng (cùng màn/endpoint → dùng chung
  dữ liệu-quyền-component → luồng nghiệp vụ xuyên qua) và đề xuất; QA chọn rồi mới chạy.

Sổ lỗi: `BUG-LIST.md` là nguồn sự thật (`H-04`). `VERIFIED` + regression sạch → **xoá mục** khỏi
BUG-LIST. Chỉ `VERIFIED` mới được đi tiếp; `REOPEN` phải mô tả **khác gì lần trước**, không chỉ
"vẫn lỗi".
