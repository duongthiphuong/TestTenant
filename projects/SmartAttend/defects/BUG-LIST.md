# Lỗi còn tồn tại — SmartAttend

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO: đang log board **Portal** (Q-SA-05 chưa chốt project riêng cho SmartAttend).

## SA-001 · Không lưu được ngày nghỉ — API 403 (Toàn Sở)

- **ADO:** [#9286](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Portal/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9286)
- **Tiêu đề ADO:** `[Điểm danh thông minh][Ngày nghỉ, nghỉ phép] Lỗi ko lưu được ngày nghỉ`
- **Trạng thái ADO:** To Do · **Ưu tiên:** 2 · **Giao:** Chu Quang Huy · **Tạo:** Trang Ly (2026-12-16)
- **Tóm tắt:** Thêm ngày nghỉ (QA: hay gặp khi Phạm vi **Toàn Sở**) → Lưu im · F12 **403**.
- **Recheck `admin_A` 16/12:** vài lần Lưu Toàn Sở **200** — QA xác nhận **vẫn còn lỗi** trên tay. Giữ ticket; cần thêm bước/tài khoản cụ thể nếu lệch.

## SA-002 · Nghỉ phép trùng khoảng ngày — API báo lỗi nhưng UI im

- **ADO:** [#9292](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9292)
- **Tiêu đề ADO:** `[Điểm danh thông minh][Nghỉ phép] Trùng khoảng nghỉ — API 403 có message nhưng UI không hiện`
- **Trạng thái ADO:** To Do (vừa tạo) · Iteration Sprint 34 · board Portal
- **Môi trường:** `https://i-attendance.ddns.net/sgddtlangson` · `admin_A`
- **Tái hiện 2026-12-16** (`results/repro-np-toanso-2026-12-16T09-24-55/`):
  1. Chọn 1 trường → Nghỉ phép → Thêm đơn → chọn HS + khoảng ngày → Lưu OK
  2. Thêm đơn nữa: **cùng HS**, khoảng ngày **chồng** → Lưu
- **Thực tế:** Modal vẫn mở, **không toast / không chữ đỏ**. F12: `POST /api/app/student-leave` → **403**  
  body: `Attendance:LeaveOverlap` — *«Học sinh đã có đơn nghỉ trùng khoảng thời gian này.»*
- **Mong muốn:** Hiện đúng câu API trên UI, không im lặng.
- **Evidence:** `A2-after-overlap.png` (đã đính kèm ADO)
