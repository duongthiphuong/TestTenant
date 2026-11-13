# AI Studio — exploratory broad check (đã chấm lại bằng ảnh)

**URL:** `https://lumina-qctechnology.ddns.me`  
**Tài khoản:** Admin (alias)  
**Thời điểm:** 2026-11-13 ~10:39–10:51 (+07)  
**Thư mục:** `results/ai-studio-broad-2026-11-13T03-39-46/`

> Lượt exploratory sau L-09/L-10 (quay video 2026-11-12).  
> **Verdict trong `REPORT.json` ban đầu KHÔNG dùng** — dụng cụ đo auto chấm PASS khi còn «Đang tạo…» (E-01). Bảng dưới là chấm lại bằng screenshot + poll phiên.

## Tóm tắt

| Kết luận | Chi tiết |
|---|---|
| **Không thấy bug FAIL cứng mới** trên 4 cổng + biểu đồ/infographic | Hub OK; sau khi chờ đủ, mọi phiên probe đều ra asset |
| **L-09 / L-10 hôm nay không tái hiện kiểu fail nhanh** | Ảnh/slide vẫn `queued` lúc POST, nhưng ~1–2 phút sau có kết quả (khác hành vi 12/11 fail trong ~3–5s) |
| **M1 «Có lời» vs prompt «không lời»** | **Không phải bug** — probe lần 1 click nhầm (role=`radio`, không phải `button`); recheck M2 chip đúng «Không lời · Chuẩn» |

## Bảng chấm (quan sát UI)

| ID | Case | Verdict chấm lại | Bằng chứng | Ghi chú |
|---|---|---|---|---|
| H0 | Hub 4 thẻ + Đã tạo gần đây | **PASS** | `H0-hub.png` | Ảnh / Video / Nhạc / Slide hiện đủ |
| A1 | Tạo ảnh (recheck L-09) | **PASS** (chậm) | `A1-03-final.png` còn «Đang tạo» 01:15 → `A1-04-poll.png` có poster | POST `/images` `queued` rồi thành công; **không** hiện «Tạo ảnh không thành công» |
| A2 | Tạo biểu đồ | **PASS** | `A2-03-final.png` | Có chart + Tải xuống / Sao chép ảnh |
| A3 | Tạo infographic | **PASS** (chậm) | `A3-03` đang gen → `A3-04-poll` có infographic 5 bước | |
| S1 | Tạo slide (recheck L-10) | **PASS** (chậm) | `S1-03` «Đang đóng gói PPTX» → `S1-04-poll` **Xem trước** + **Tải PPTX** | **Không** hiện «Không tạo được bài thuyết trình» |
| V1 | Tạo video | **PASS** (chậm) | `V1-03` đang gen 02:00 → `V1-04-poll` player 0:10 | |
| M1 | Tạo nhạc (lần broad) | **PASS** (setup lệch) | `M1-04-poll.png` có player 2:55 | Chip «Có lời · Thiếu nhi» do probe chọn sai — xem M2 |
| M2 | Tạo nhạc — chọn `role=radio` Không lời | **PASS** | `M2-dom-final.png` · chip `Tạo nhạc · Không lời · Chuẩn` | Xác nhận settings hoạt động khi click đúng control |
| H1 | Mở phiên từ Đã tạo gần đây | **BLOCKED** | — | Không click được item recent ổn định trong script |

## Đối chiếu L-09 / L-10

| | 2026-11-12 (quay video) | 2026-11-13 (broad) |
|---|---|---|
| Tạo ảnh | UI fail nhanh + API `queued` không thành asset | Cùng pattern `queued` lúc POST, **sau đó có ảnh** (~1–2 phút) |
| Tạo slide | UI «Không tạo được bài thuyết trình» | Đóng gói PPTX rồi **Tải PPTX** được |

→ Nghi **lỗi môi trường/provider không ổn định**, hoặc đã phục hồi một phần. **Chưa đủ để tự đóng L-09/L-10** — cần QA quyết định: giữ mở (intermittent) hay chuyển Ready for Test / recheck chính thức (`verify-bug`).

## Potential Failure (không log bug)

Không có mục Application Bug mới đủ căn cứ sau lượt này.

## Ghi chú đo lường (E-01)

- Auto-verdict lần 1: false PASS vì bắt nút «Sao chép» / ảnh gallery khi job còn busy.
- Control «Không lời» / «Có lời» là `button[role=radio]`, không match `getByRole('button', { name })` thuần trong một số phiên Playwright.
- Nút tải slide là **Tải PPTX** (không phải chữ «Tải xuống» chung).
