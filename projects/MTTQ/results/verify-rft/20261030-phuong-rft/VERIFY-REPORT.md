# Verify Ready For Test — Lắng nghe dân nói · assign Phuong · 2026-10-30

## Dấu vân tay môi trường

| Mục | Giá trị |
|---|---|
| Query ADO | `ListBug_[Lắng nghe dân nói]` · `1a7f1167-e315-491d-ad01-f40904839f03` |
| Lọc | State = Ready For Test · AssignedTo = Phuong (`phuongduongthi220602@gmail.com`) |
| URL | `https://ubmattran-caobang.ddns.net` (UAT) |
| Commit kho | `baade66` + chỉnh runner soft-delete INT06/INT07 |
| Tài khoản (alias) | `QA-AT-mttq-xa-a` · `QA-AUTOTEST-ban-tinh` · `QA-AT-mttq-tinh` · `admin_A` |
| Chuẩn bị | Đặt lại MK fixture về `account.md` (D-14 / D-28#7) vì MK cũ lệch; dọn HS bằng `POST /api/app/petition/{id}/soft-delete` |

## Phạm vi (cập nhật sau phản hồi QA Phuong)

| ADO | BUG-LIST | Case | Kết luận |
|---|---|---|---|
| [#8195](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8195) | *(không vào BUG-LIST)* | dựng theo step ticket: `verify-8195-list-after-create.mjs` | **Done (QA)** — expect = thấy ở «Theo dõi»; PASS 3/3 |
| [#8198](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8198) | L-35 | `INT06_01` | **VERIFIED** PASS 3/3 — chờ regression |
| [#8199](https://dev.azure.com/bpn25106/Portal/_workitems/edit/8199) | ~~L-36~~ đã gỡ | `INT07_18` | **Done (QA tay)** — Phuong thấy popup nhập lý do |

---

## #8199 / L-36 — Done (QA tay)

Phuong 2026-10-30: manual thấy popup thông báo nhập lý do → Done trên ADO.  
Đã **xoá L-36** khỏi `BUG-LIST.md`. Automation INT07_18 vẫn FAIL vì assertion chỉ nhận `.invalid-feedback` — lệch với popup QA thấy; không reopen khi QA đã đóng tay.

---

## #8195 — Done (QA kéo task 2026-10-30)

QA cho phép dựng case từ step ticket (log tay). Expect chốt: thấy HS vừa tạo ở **«Theo dõi»** (không bắt buộc «Đang xử lý»).

| Lần | Processing (Đang xử lý) | Following (Theo dõi) |
|---|---|---|
| 1–3 | UI/API không thấy (HS đã về Ban DC) | UI+API thấy mã vừa tạo — PASS |

Lượt: `results/verify-rft/20261030040237-verify-8195/` · PASS 3/3 · cleanup 0.  
Giải thích: CreateManual MTTQ xã → Ban DC tỉnh (B1) ngay → người tạo không giữ → «Đang xử lý» trống đúng INT03; HS ở «Theo dõi».

---

## #8198 / L-35 — VERIFIED (chờ regression)

| Lần | Cổng ENV | `INT06_01` | Cleanup |
|---|---|---|---|
| 1 | ĐẠT | Passed · `KN-20261030-7C7F67A9` · `20261030034252` | 0 sót |
| 2 | ĐẠT | Passed · `KN-20261030-B74C9607` · `20261030034312` | 0 sót |
| 3 | ĐẠT | Passed · `KN-20261030-CFF6E971` · `20261030034333` | 0 sót |

Bổ sung cùng bug (1 lần): `INT06_03` Passed · `INT06_04` Passed · `INT06_05` Blocked·ENV.

Ghi chú: lượt sớm hơn trong ngày bị nhiễu vì `DELETE` API 404 để sót HS — không dùng để chấm; đã chuyển runner sang soft-delete.

### ĐỀ XUẤT SCOPE REGRESSION — Bug #8198

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — Bug #8198
========================================
Dev sửa:     Ready For Test trên ADO (không có mô tả commit trong ticket)
Đã VERIFIED: INT06_01 — PASS 3/3

VÒNG 1 (~15–25 phút)
  INT06_03  vòng đời tạo cặp trùng sau khi rời màn   ← cùng form CreateManual
  INT06_04  bấm Lưu / double                   ← cùng API duplicate/check
  INT06_05  hai phiên cùng lúc                 ← cùng endpoint (lần này BLOCKED ENV — chạy lại)

VÒNG 2 (~10 phút)
  INT06_02  không trùng (nếu Q-MTTQ-103 đã chốt) ← cùng màn, nhánh đối chứng
  1 case happy CreateManual (không trùng) đã PASS gần đây ← chứng môi trường form

VÒNG 3 (~15 phút)
  Happy path tạo thủ công → thấy HS trong danh sách đơn vị tạo  ← gần triệu chứng #8195
========================================
```

QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `chỉ #x` / `bỏ qua regression`.

**Không tự chạy regression** cho đến khi QA chọn (`H-03`).

---

## Việc đã làm thêm (dụng cụ)

- `run-int06.mjs`: soft-delete; RUN_ID có giây; bỏ crash khi thiếu sheet Excel.
- `run-int07.mjs`: soft-delete (cùng nguyên nhân 404).
- Temp scripts dưới `projects/MTTQ/tmp-*` — có thể xoá sau khi QA chốt.
