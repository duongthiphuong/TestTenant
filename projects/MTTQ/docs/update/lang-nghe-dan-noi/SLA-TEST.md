# SLA trên môi trường test — sẵn sàng gen TC (M-16 / D-06)

> **Chốt BA 2026-08-26:** SLA **tính từ khi đơn vị nhận được hồ sơ**. Không có số ngày pháp lý cố định trong confirm → QA **tự cấu hình** trên UAT/test để có ngưỡng đo được.  
> **Không gen TC** cho đến khi QA ra lệnh. File này chỉ chuẩn bị dữ liệu assert.

---

## Quy tắc assert (đã chốt)

| Mục | Giá trị |
|---|---|
| Mốc bắt đầu | Thời điểm **đơn vị nhận** hồ sơ (không phải lúc dân gửi, trừ khi đơn vị nhận = bước đầu và timestamp trùng) |
| Số ngày pháp lý | **Không có** trong BA confirm — không bịa ngưỡng “đúng luật” |
| Cách test | Đặt SLA cấu hình (VD 1–3 ngày / ngắn cố ý) → case trong hạn · sát hạn · quá hạn |

---

## Việc QA làm trước khi gen (checklist)

- [ ] Xác định màn/cấu hình SLA trên UAT (WorkflowConfig / Status / Catalog — probe, ghi path thật vào đây khi biết)
- [ ] Ghi **giá trị SLA đã set** cho mỗi loại bước dùng trong batch (bảng dưới)
- [ ] Fixture `QA-AUTOTEST`: 1 HS trong hạn · 1 sát hạn · 1 quá hạn (theo đồng hồ hệ thống)
- [ ] Cleanup sau batch (`D-01`) — trừ khi `SKIP_CLEANUP`

### Bảng điền khi cấu hình xong

| Bước / loại đơn vị nhận | SLA đã set (giờ/ngày) | Ai set | Ngày set | Ghi chú |
|---|---|---|---|---|
| *(điền)* | | | | |

---

## Gợi ý case (chỉ khi được lệnh gen)

| ID gợi ý | Ý | Kỳ vọng (không bịa số nếu chưa điền bảng trên) |
|---|---|---|
| SLA-01 | HS vừa nhận, còn hạn | Không gắn “Quá hạn” / đúng nhãn đang cấu hình |
| SLA-02 | Đã qua hạn theo cấu hình test | Hiển thị quá hạn / đếm đúng theo mốc **nhận** |
| SLA-03 | Chuyển đơn vị | SLA bước mới tính từ lúc **đơn vị mới nhận** (theo D-06) |
| SLA-04 | Trả lại / xử lý lại (M-20) | Mốc SLA sau trả lại — **probe** rồi ghi; chưa chốt thì BLOCKED |

Ngưỡng cụ thể trong TC = **số đã ghi ở bảng cấu hình**, không lấy từ trí nhớ (`K-01`).
