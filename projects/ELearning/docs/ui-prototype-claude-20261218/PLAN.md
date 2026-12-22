# Kế hoạch QA từ UI prototype — ELearning

> Dựa trên artifact đã lưu `README.md` trong thư mục này · 2026-12-18  
> Giai đoạn hiện tại vẫn là **tìm hiểu** (D-05): chưa gen TC hàng loạt, chưa chạy test.

---

## Mục tiêu

1. Coi prototype UI là **nguồn bổ sung** (layout, nhãn, luồng màn) — không thay `docs/` pháp lý / MVP khi lệch.  
2. Gom lệch UI ↔ tài liệu thành câu hỏi `Q-EL-*` gửi BA/PO/Dev.  
3. Khi có bản dựng: dùng inventory màn hình làm checklist smoke theo cổng.

---

## Việc đã làm

- [x] Bắt & lưu 20 màn `.dc.html` + text + canvas + tokens DS  
- [x] Lập inventory 3 tab: Quản trị / Công khai / Mobile người dân  
- [x] Đối chiếu sơ bộ với README + pending hiện có  
- [x] Bổ sung Q-EL-15… vào `pending/`

---

## Việc tiếp theo (theo thứ tự)

### P0 — Confirm phạm vi (chặn hiểu sai MVP)

1. Chốt Q-EL-15…20 (mobile dân, VNeID, 3 cổng URL, trạng thái lớp trên UI, tự đăng ký lớp, ngưỡng % trên dashboard).  
2. BA/PO trả lời → chuyển sang `decisions.md`, xóa khỏi pending (`K-03`).

### P1 — Bản đồ màn hình ↔ chức năng MVP

1. Map từng board UI → dòng Phần 11 MVP / STT danh mục (chỉ ghi «có trên prototype» / «chưa có board»).  
2. Đánh dấu màn **ngoài MVP** (đặc biệt cụm MB-*) để không đưa vào đợt TC đầu.  
3. Bổ sung gap: điểm danh (chỉ badge «4» trên menu, chưa có board điểm danh), khóa số liệu list, nhập lượt lịch sử, xác nhận UBND xã.

### P2 — Khi có môi trường (D-05 mở)

1. Điền Q-EL-01…03, 07–08 (account, BASE_URL, mutate). **Một phần 2026-12-21:** URL + 2 TK admin; còn thiếu vai trò, cấp môi trường, mutate, dữ liệu thật.  
2. Smoke theo cổng: AdminCenter → Quản trị đơn vị → Nghiệp vụ → Web công khai (± mobile nếu đã vào scope). **Đã smoke chỉ đọc** cổng nghiệp vụ Sở + Đông Kinh và 2 portal; `/organization` và AdminCenter chưa vào được.  
3. So UI thật vs prototype: nhãn trạng thái lớp, alert khóa số liệu, mask PII — lệch → pending hoặc defect theo `H-04`. **Chưa làm** (mới inventory menu).

### P3 — Gen TC (sau khi scope + môi trường chốt)

1. Ưu tiên luồng MVP: mở lớp → điểm danh → khóa → chỉ số 03.  
2. Case UI-only (a11y chữ lớn / tương phản trên CK-*) chỉ khi PO đưa vào đợt.

---

## Rủi ro nếu không confirm

| Rủi ro | Hệ quả QA |
|---|---|
| Coi app mobile dân là MVP | Gen TC / đòi account Flutter sớm → lãng phí |
| Coi prototype = expected tuyệt đối | FAIL oan khi Dev chưa làm GĐ2 |
| Bỏ qua alert «thiếu điểm danh» trên UI | Miss rule khóa số liệu (Q-EL-05) |
| Không map 3 cổng ↔ URL | Chạy nhầm hệ (Q-EL-03) |

---

## Deliverable đề xuất sau khi BA trả lời

| File | Nội dung |
|---|---|
| `decisions.md` | D- mới từ Q-EL-15… |
| `README.md` §3 / §6 | Cập nhật phạm vi cổng + mobile |
| (sau) `testcases/` | Chỉ khi hết P0 + có môi trường |
