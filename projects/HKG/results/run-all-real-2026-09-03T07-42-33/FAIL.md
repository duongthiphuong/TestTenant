# FAIL chi tiết — cập nhật sau recheck 2026-09-04

> Bản gốc: `run-all-real-2026-09-03T07-42-33` · Potential Failure — **chưa log ADO** trừ khi QA confirm.
>
> **2026-09-04:** gỡ case đã PASS lại theo đúng luồng QA (Sao chép = nhập tiêu đề → Lưu → Bản nháp; Hủy = Xóa → confirm).  
> Evidence: `results/recheck-copy-huy-2026-09-04T04-37-25/` · (trước đó) `results/recheck-copy-d20-2026-09-03T08-59-31/`

Fingerprint gốc: `https://hopkhonggiay.ddns.net` · suite `run-all-real`

---

## Đã gỡ khỏi FAIL (recheck PASS 2026-09-04)

| ID | Lý do còn trong FAIL cũ | Recheck |
|---|---|---|
| `HKG_REG_010` · `HKG_SM_85` | Timeout / list trống trong batch | **PASS** — Sao chép → nhập tiêu đề → Lưu → badge **Bản nháp** |
| `HKG_REG_007` | «Grid trống — không sao chép được» | **PASS** — Xóa bản nháp → confirm → `gone=true` |
| `HKG_REG_013` | cùng bucket hủy | **PASS** UI hủy (assert mail = Q-HKG-22 — không Fail oan) |
| Nhóm ~28 «Không tạo được draft shared» / REG_001–002 cascade | `createDraftByCopy` fail vì **grid trống** lúc batch | **Automation / Environment Issue** — đường Sao chép đã chứng minh PASS khi có fixture nguồn; **không** giữ làm FAIL sản phẩm |

Chi tiết IDs đã gỡ (cascade draft shared):  
`HKG_REG_001` (2 dòng) · `002` · `009` · `011` · `014`–`018` · `023` · `030` · `039` · `043` · `055` · `064` · `136` · `137` · `157` · `170` · `172` · `173` · `185` · `200` · `201` · `247` · `255`

> Muốn assert sâu từng REG lifecycle → chạy lại với fixture seed; không lấy số FAIL batch trống lưới.

---

## Còn trong FAIL (chưa gỡ)

### Hủy REG_008 — recheck lần 2 (2026-09-04)

- Evidence: `results/recheck-reg008-2026-09-04T04-50-10/`
- **FAIL:** `quan_ly` tick + Xóa + Đồng ý → popup **«Bạn không có quyền xóa»** → search vẫn còn nháp; admin cleanup xóa được.
- Lần 1 FAIL = Automation Issue (Xóa chưa tick). Lần 2 = **quyền thật** — chờ QA chốt expected vs bug.

### Sơ đồ chỗ ngồi — timeout click (7)

- **HKG_REG_074** · **220** · **223** · **224** · **226** · **228** · **231** — timeout click (batch cũ); L-03 đã log #7985 cho chọn sơ đồ+Xác nhận

### Mail/SMS (7) — **sai nhãn FAIL** (nên BLOCKED Q-HKG-25)

- **HKG_REG_035**–**038** · **075** · **144** · **218** — script tự gắn «thiếu catcher»; blueprint = `Q-HKG-25` → Not test/BLOCKED. **Không log bug.** (Chưa đổi status trong RESULT.json gốc — chỉ ghi chú triage.)

### APK / Mobile (4) — **Environment Issue cũ**

- **HKG_REG_048** · **076** · **128** · **180** — batch ghi «chưa có APK»; 2026-09-04 MuMu đã có `com.qc.vpso.ecabinet` (`results/apk-mumu-2026-09-04/`). Gỡ khỏi FAIL sản phẩm; cần re-run mobile riêng.

### ~~Sao chép mẫu phiếu REG_163~~ — gỡ 2026-09-04

- **PASS** — Sao chép → tiêu đề trống → nhập → Lưu → có trên list · cleanup OK  
- Evidence: `results/recheck-reg163-2026-09-04T06-33-19/`

### Shell i18n / theme (2) — đã dig PASS

- ~~`HKG_SM_78`~~ · ~~`HKG_SM_79`~~ — dig 2026-09-03 PASS (Automation Issue). Gỡ khỏi FAIL sản phẩm. (L-04 key thô EN — NOTE riêng, chưa BUG-LIST.)

---

## Nguồn

| File | Nội dung |
|---|---|
| `FAIL.md` (file này) | FAIL còn lại + danh sách đã gỡ |
| `RESULT.md` / `RESULT.json` (run-all-real) | Snapshot batch gốc — **không sửa số cũ**; lấy triage từ đây |
| `results/recheck-copy-huy-2026-09-04T04-37-25/` | Bằng chứng Sao chép + Hủy 2026-09-04 |
