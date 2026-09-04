# Câu hỏi — Blueprint HKG Full (`HKG_REG`)

> Trích từ `blueprint_HKG_full_20260828.md` · 2026-08-28  
> Phân loại theo learnings MTTQ: **(A)** chấm được nhưng cần chốt expected · **(B)** không sinh được TC · **(C)** phạm vi phủ

---

## (B) Chặn sinh / chạy — đã có trong `pending/`

| Mã | Câu hỏi | TC ảnh hưởng | Cần ai |
|---|---|---:|---|
| Q-HKG-01 | Bộ 10 vai trò + 2 đơn vị + người được ủy quyền | ~45 | QA |
| Q-HKG-16 | UI «Chỉ định phát biểu» trên build | REG_120 | BA/Dev |
| Q-HKG-17 | `quan_ly` có đúng là QL lịch đơn vị duyệt phiên? | REG_253, REG_262 | QA/Admin |
| Q-HKG-18 | AccessDenied `/scheduler` — lối vào phiên | REG_135, REG_250 + smoke | Dev/Admin |
| Q-HKG-19 | Ủy quyền: menu global vs màn chờ | REG_090 | BA |
| Q-HKG-20 | Deep link thông báo [Mời] | REG_075 | Dev |
| Q-HKG-21 | Phạm vi i18n khi toggle EN | REG_268, REG_257 | BA/PO |

---

## (A) Chốt expected — vẫn sinh TC, có thể BLOCKED lúc chạy

| Mã | Câu hỏi | TC ảnh hưởng | Cần ai |
|---|---|---:|---|
| Q-HKG-22 | Duyệt/từ chối/hủy phiên — bắt buộc assert gửi mail/push/in-app? | REG_013 | BA |
| Q-HKG-23 | Sửa ngày/giờ sau **Công bố** — có bắt duyệt lại? | REG_030 | BA |
| Q-HKG-24 | Hệ có **chặn trùng phòng** cùng khung giờ? | REG_032 | Dev/BA |
| Q-HKG-25 | Mail/SMS cấu hình phiên — bật được trên dev? | REG_035–036 | Dev |
| Q-HKG-27 | UI có **version/history** tài liệu? | REG_061 | BA |
| Q-HKG-29 | Đổi **Xác nhận ↔ Báo vắng** hai chiều được không? | REG_079–080 | BA |
| Q-HKG-30 | Có **deadline** xác nhận trước giờ họp? | REG_094 | BA |
| Q-HKG-31 | **Ủy quyền vòng** A→B→C có cho phép? | REG_108 | BA |
| Q-HKG-32 | «**Kết thúc điểm danh**» là bước tách trên build? | REG_113 | Dev |
| Q-HKG-33 | **Chặn kết thúc phiên** khi còn nội dung đang mở? | REG_115 | BA |
| Q-HKG-34 | Loại phiếu **một / nhiều lựa chọn** trên build? | REG_181 | BA |
| Q-HKG-35 | Phiếu **tự kết thúc** theo timer? | REG_190 | Dev |
| Q-HKG-36 | Cấu hình **thiết bị phòng** có trên UI? | REG_210 | BA |
| Q-HKG-37 | **Sửa sơ đồ** khi phiên đang diễn ra? | REG_227 | BA |
| Q-HKG-38 | CRUD **biểu mẫu** đủ UI? | REG_243 | BA |

---

## (A) + ⚠0 BVA — thiếu ngưỡng số (`K-01`)

| Mã | Câu hỏi | TC ảnh hưởng | Cần ai |
|---|---|---:|---|
| Q-HKG-26 | Ngưỡng **MB upload** (tài liệu / thư viện / phiếu) | REG_050, REG_068, REG_237 | PO/Dev |
| Q-HKG-39 | **Session timeout** (phút idle) | REG_272 | Dev |
| Q-HKG-40 | **Lock account** sau N lần đăng nhập sai | REG_279 | Dev |

---

## (C) Phạm vi / build

| Mã | Câu hỏi | Quyết định đề xuất |
|---|---|---|
| Q-HKG-28 | Sơ đồ chỗ ngồi — editor web đủ? | Wave 3; BLOCKED nếu thiếu UI |
| D-04 | Tích hợp phiếu trong phiên Meeting | REG_156, REG_188–189 BLOCKED đến khi build có |
| D-17 | UC «chưa ưu tiên» | Không sinh |
| — | Import 2.000 case report khách | Không — chỉ delta + ma trận |

---

## Tổng hợp tác động gen

| Trạng thái | Số TC (~) |
|---|---:|
| Sinh bình thường | ~230 |
| Sinh + ghi BLOCKED tiên quyết (Q-HKG-01, D-04…) | ~40 |
| Not test / quan sát (mail SMS, mobile màn chờ D-07) | ~16 |
| Chờ ⚠0 BVA (không bịa số) | 3 nhánh → ~6 TC placeholder BLOCKED |

**Tổng blueprint:** 286 TC + 8 charter.

---

## Việc QA cần làm trước gen

1. Duyệt blueprint (`ok` / cắt wave / bổ sung nhánh).  
2. Trả lời ưu tiên **Q-HKG-01**, **Q-HKG-18** (chặn wave 1).  
3. ~~Chọn: một Excel smoke+full hay hai file~~ → **một file** (`D-18`).
4. Sau duyệt blueprint còn lại → Morgan gen **Wave 1** trước, append vào cùng Excel.
