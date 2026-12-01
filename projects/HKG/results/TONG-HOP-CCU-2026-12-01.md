# Báo cáo CCU HKG — 2026-12-01

**Nhãn:** OBSERVATION — không chấm SLA (spec không ghi ngưỡng CCU).  
**Phạm vi:** 7 kịch bản, ramp VU **1 → 10 → 25 → 50 → 80**, chạy tuần tự (1 scenario/lần).  
**Kết luận ngắn:** Ở **80 người đồng thời / 80 danh tính thật**, cả 7 kịch bản **0% lỗi** (toàn HTTP 200). Điểm chậm nhất: vào phòng (~1,3s p95) và nhiều phiên (~1,1s p95).

---

## 1. Dấu vân tay môi trường

| Trường | Giá trị |
|---|---|
| UI | `https://imeeting-qc.qchub.vn` |
| API origin | `https://imeeting.qchub.vn` |
| env | `product-qc` (**không** prod) |
| Admin alias | `quantri` |
| Unique identities | **80** (`qa-ccu-01`…`qa-ccu-80`) — CCU thật |
| Prefix dữ liệu | `QA-AUTOTEST-CCU` |
| Cửa sổ load đã duyệt | `2026-12-01T00:00:00+07:00` → `2026-12-01T23:59:59+07:00` |
| Công cụ | `projects/HKG/automation/ccu` (`run.cjs --all --run --ramp`) |
| Thời gian đợt (UTC) | seed `07:23` → scenario cuối `08:04` (~14:23–15:10 giờ VN) |

---

## 2. Seed

| Mục | Kết quả |
|---|---|
| Thư mục | `ccu-seed-users-2026-12-01T07-23-55` |
| loginOk | **80/80** |
| Secrets | `ccu-secrets.local.json` (local, không commit) |

---

## 3. Kết quả mức VU=80 (bảng chính)

| # | Scenario | p50 (ms) | p95 (ms) | ok/n | % lỗi | byStatus | Thư mục kết quả |
|---|---|---:|---:|---:|---:|---|---|
| 01 | Đăng nhập + mở lịch/phiên | 405 | 465 | 80/80 | 0% | 200×80 | `ccu-01-login-lich-2026-12-01T07-29-09` |
| 02 | Vào phòng đang diễn ra | 1232 | **1329** | 80/80 | 0% | 200×80 | `ccu-02-vao-phong-2026-12-01T07-34-26` |
| 03 | Biểu quyết đồng thời | 176 | 258 | 80/80 | 0% | 200×80 | `ccu-03-bieu-quyet-2026-12-01T07-39-56` |
| 04 | Mở/tải cùng tài liệu | 456 | 498 | 80/80 | 0% | 200×80 | `ccu-04-mo-tai-lieu-2026-12-01T07-45-38` |
| 05 | Nhiều phiên, khác phòng | 983 | **1083** | 80/80 | 0% | 200×80 | `ccu-05-nhieu-phien-2026-12-01T07-51-16` |
| 06 | Phát biểu đồng thời | 217 | 230 | 80/80 | 0% | 200×80 | `ccu-06-phat-bieu-2026-12-01T07-58-06` |
| 07 | Ghi chú đồng thời | 435 | 449 | 80/80 | 0% | 200×80 | `ccu-07-ghi-chu-2026-12-01T08-04-28` |

Chi tiết đủ 5 bậc ramp nằm trong từng `RESULT.md` / `summary.json` của thư mục trên.

---

## 4. Ghi chú kỹ thuật theo scenario

| # | Ghi chú |
|---|---|
| 01 | Đo `GET Meetings` (+ fallback meeting-config); loginOk=80/80. |
| 02 | `ok` chỉ khi cả meeting-config và OData Meetings đều 2xx. |
| 03 | Dùng survey có sẵn trên hệ (`surveyId` ghi trong RESULT). |
| 04 | File đo: `QA-AUTOTEST-CCU-doc.txt` qua get-document-topics. |
| 05 | Xoay nhiều meeting `[TEST QC] Phòng …`. |
| 06 | Ghi phát biểu trên meeting test tạo trong scenario. |
| 07 | **API `POST MeetingPersonalNotes` không mở trên product-qc (405/404).** Đo CCU ghi qua `MeetingEvent` type=1; `GET MeetingPersonalNotes` chỉ đối chiếu. |

---

## 5. Cleanup / dữ liệu còn lại

- Cleanup bản ghi tạo trong scenario: nhiều lần **`deleteStatus: 403`**, `verifiedGone: false` (quyền xóa hạn chế trên product-qc).
- Pool fixture `qa-ccu-01`…`qa-ccu-80` **cố ý giữ** theo README CCU (dọn bằng `node seed-ccu-users.js --purge` khi không còn dùng).
- Prefix `QA-AUTOTEST-CCU` / meeting `[TEST QC]` có thể còn sót trên hệ nếu admin chưa thu hồi tay.

---

## 6. Phân loại kết quả (E-05 / OBSERVATION)

| Câu hỏi | Trả lời |
|---|---|
| Có đo được không? | Có — đủ artifact `RESULT.md` + `summary.json` cho 7/7. |
| Có lỗi HTTP ở VU=80 không? | Không (0%). |
| Có chấm đạt/không đạt SLA không? | **Không** — spec không ghi ngưỡng CCU (`K-01`). |
| Có tạo bug ticket không? | **Không** trong báo cáo này — cổng QA (`H-02`). Mục 07 (PersonalNotes 405/404) và cleanup 403 là **quan sát API/quyền**, cần QA xác nhận nếu muốn coi là defect. |

---

## 7. Khuyến nghị

1. Coi **đợt CCU 80 VU ngày 2026-12-01 đã đóng** về mặt quan sát tải.
2. Nếu nghiệp vụ yêu cầu đúng API ghi chú cá nhân: xác minh riêng endpoint `MeetingPersonalNotes` trên product-qc (hiện fallback `MeetingEvent`).
3. Khi hết đợt đo: `node seed-ccu-users.js --purge` + rà meeting/file `QA-AUTOTEST-CCU` còn sót.
