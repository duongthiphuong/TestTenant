# RUN PROGRESS — Lao STT + Live

| | |
|---|---|
| RUN_ID | `20261217-1431` |
| Target | `https://imeeting.ddns.net` |
| Alias | `admin_A` |
| CER ngưỡng | **≤ 3%** (D-LAO-03) |
| Bắt đầu | 2026-12-17 ~14:31 |
| Cập nhật | 2026-12-18 ~12:05 |

## Đã chạy

| Wave | Kết quả |
|---|---|
| **0 Env gate** | **ĐẠT** — login OK; chọn ລາວ OK; STT + meetings OK |
| **1 Smoke** | LG_00 **PASS** · LG_06 **PASS** · task `lo` **FAIL** (L-LAO-01 / #9329) · LG_01 upload **FAIL** cùng bug |
| **1b Upload** | Xác nhận lại speakersSnapshot 400 trên task `lo` mới |
| **2 / 2b–2e** | List SPA không có href UUID · OData qua SPA trả HTML · Click action → `/copy` |
| **2f Routes** | **PASS** map: `/information`, **`/join`**, `/copy` · meetingId `e48c253a-7170-08bb-7911-15b1ffb02591` (Boc bang 3) |
| **2g Join UI** | **PASS** tab ຖອດຂໍ້ຄວາມສົດ / ເສັ້ນເວລາ / ສະຫຼຸບ · CTA ເຂົ້າຮ່ວມ → `/join` · SignalR Meeting+Voting hub |
| **2h Fake mic** | Nút ເລີ່ມການປະຊຸມ chưa làm timer chạy (cần click chính xác / quyền) · WS hub OK |
| **2i 3 chiều** | **LAO_DB_01/02/03 PASS** trên panel live STT (segment Lào sẵn) · **LAO_LOC_MIX FAIL** · **LAO_DB_TS_GLITCH FAIL** · **LAO_LV_01 BLOCKED** (CER) |
| **3 Multi-client** | LV_02_JOIN **PASS** · LV_02 **OBSERVED** (cùng admin, mic thật BLOCKED) · LV_03 **OBSERVED** · LV_06 **OBSERVED** · LV_07 **PASS** · DB_07/08/04 **BLOCKED** |
| **3b Agenda+roles** | Seed **2 mục** agenda **PASS** · mời `chu_tri`/`thanh_vien`/`thu_ky` **PASS** (đều vào được `/join`) · LV_03/06 vẫn **chờ chốt expected** → `docs/test-plan/08-cho-chot-LV03-LV06.md` |
| **3c Roles+DB** | LV_03 role: cả `chu_tri`/`thanh_vien` **không** thấy nút start · DB_07/08: cả hai role đều vào `/join` (edit control chưa tách rõ) → `WAVE3C-REPORT.md` |
| **3d STT→Timeline** | STT có segment / Timeline trống — sau D-LAO-07 hiểu = mode **Duyệt chưa duyệt** (không còn “thiếu auto” thuần) |
| **3e Live modes** | **DB_09 baseline PASS** · **DB_10 Tự động FAIL** · **DB_11 PASS** · `WAVE3E-REPORT.md` |
| **3e5 Duyệt→diễn biến** | Menu OK → vào **Hệ thống** thay vì **Thủ công** → **FAIL / bug** · **L-LAO-04** ADO **#9357** · `WAVE3E5-REPORT.md` |

## Phát hiện quan trọng

1. UI locale Lào OK; route diễn biến/live = `/admin/meetings/{id}/join`.
2. Batch STT `language=lo` fail 400 `speakersSnapshot is not valid JSON` → **ADO #9329** (L-LAO-01).
3. Trên `/join` panel ຖອດຂໍ້ຄວາມສົດ: có segment **nội dung Lào + speaker + timestamp** (3 chiều UI OK; CER chưa đo).
4. Lẫn locale VI trên UI Lào: `Người nói`, `Tất cả`, `Thủ công`, `Hệ thống`.
5. Timestamp phụ dạng `29956829:xx` — nghi bug format.
6. API meetings cần host `hopkhonggiay.ddns.net` + OIDC token (SPA path trả HTML).
7. **P0 tích hợp HKG (2026-12-18):** live STT có chữ nhưng **Timeline/diễn biến trống** — chưa đưa kết quả sang ເສັ້ນເວລາ (`WAVE3D-REPORT.md`).

## Evidence chính

- `evidence/W2g-join-landing.png`, `W2i-stt-panel.png`, `W3d-stt-vs-timeline.png`
- `WAVE2F-REPORT.md` … `WAVE2I-REPORT.md`, `WAVE3C-REPORT.md`, `WAVE3D-REPORT.md`
- `w2i-segments.json`

## Còn lại

| Wave | Trạng thái |
|---|---|
| **Chốt expected** | `08-cho-chot-LV03-LV06.md` + **`09-cho-chot-phan-HKG-con-do.md`** (STT→diễn biến) |
| **4 Non-func** | **Chưa chạy** — soak 4h/8h + 3 phiên song song; plan cấm khi còn P0 batch `lo` (#9329). Cần lịch overnight / tay. |
| **5 Quality CER** | **BLOCKED-DATA** — chưa có corpus audio Lào + bản chữ chuẩn. |
| **5 SEC** | Alias `thanh_vien`/`thu_ky` đã có — có thể chạy sau khi chốt ma trận quyền. |

## Tiếp theo (blocker)

1. Phuong chốt `09` (INTEG A/B/C/D) + `08` (LV_03/06) → chấm PASS/FAIL / log bug.
2. Fix **#9329** → retest LG_01 batch `lo`.
3. Wave **4** khi QA duyệt lịch soak (và/hoặc sau khi #9329 xanh).
4. Wave **5** khi có corpus Lào.
5. QA gán sprint/severity: #9329 · #9331 · #9332.
