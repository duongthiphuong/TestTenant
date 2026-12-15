# Câu hỏi — SmartAttend SAT · 2026-12-15

Bản trích mang đi hỏi. **Sổ gốc:** `projects/SmartAttend/pending/README.md` (`K-03`).

---

## A — Chặn chấm Pass/Fail (PENDING trong TC)

| Q | Câu hỏi | TC bị ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q-SA-06 | Vòng đời điểm danh / enroll / «bất thường» / confirm xóa·restore | SAT_07, 39–41, 51, 56–57, 62, 65… | BA / PO |
| Q-SA-04 | Role ngoài admin + ma trận quyền | SAT_21, 24, 32 | PO / Dev |
| Q-SA-11 (blueprint Q5) | Rule đi muộn / về sớm / ngoài khung giờ | SAT_55–57 | BA |
| Q-SA-07…10, 12 | Ngưỡng BVA (độ dài, timeout TB, ảnh face, MAX_SIZE backup, phân trang) | Nhánh BVA chưa sinh | BA / Dev |

## B — Không sinh được / cố ý chưa bung

| Q | Nội dung | Ảnh hưởng |
|---|---|---|
| Q8 (blueprint) | Wave này **chưa** bung full checklist control (textbox/grid…) — chờ probe UI | ~CL case chưa có |
| Q-SA-01 | Có test eAuth trong đợt không? | Ngoài phạm vi hiện tại |
| Endpoint API | Dev chưa giao path → SAT_79/80 Blocked đến khi có | UC-12 |

## C — Phạm vi lab / môi trường

| Q | Nội dung | Ảnh hưởng |
|---|---|---|
| D-03 ✅ | Lab = face + vân tay; thẻ Not test | SAT_35, 59 |
| Số máy lab | Chưa chốt số cụ thể; sync cần 2 máy | SAT_42–46 Blocked nếu 1 máy |
| Q-SA-02 / 03 | Thành phần (a)/(b); danh sách tenant | E-02 |
| Q-SA-05 | ADO project | log-bug FILL_ME |
