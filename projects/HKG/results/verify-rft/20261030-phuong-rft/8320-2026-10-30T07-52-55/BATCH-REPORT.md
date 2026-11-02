# Recheck #8320 — đếm dòng (regrade ảnh)

- https://hopkhonggiay.ddns.net · baade66
- PASS nếu không lặp ≥2 dòng cùng một đăng ký trên Diễn biến trước/sau Duyệt.

## Lần 1 — PASS

Regrade ảnh: trước=1 dòng đăng ký, sau Duyệt=1 dòng phát biểu. run1_truoc: 1 Đăng ký phát biểu; run1_sau: 1 Bắt đầu phát biểu. (Script cũ BLOCKED vì tìm «Danh sách đăng ký phát biểu» — panel không còn trên UI iMeeting.)

Evidence: evidence/run1_truoc.png, evidence/run1_sau.png
## Lần 2 — PASS

Regrade ảnh: trước=1 dòng đăng ký, sau Duyệt=1 dòng phát biểu. run2_truoc: 1 Đăng ký; run2_sau: 1 Bắt đầu phát biểu. (Script cũ BLOCKED vì tìm «Danh sách đăng ký phát biểu» — panel không còn trên UI iMeeting.)

Evidence: evidence/run2_truoc.png, evidence/run2_sau.png
## Lần 3 — PASS

Regrade ảnh: trước=1 dòng đăng ký, sau Duyệt=1 dòng phát biểu. cùng pattern 3 lần (automation đếm sai vì tìm chuỗi panel cũ). (Script cũ BLOCKED vì tìm «Danh sách đăng ký phát biểu» — panel không còn trên UI iMeeting.)

Evidence: evidence/run3_truoc.png, evidence/run3_sau.png