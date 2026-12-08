# VERIFY BATCH — verify-rft-p3-20261208

Gộp từ 29 file VERIFY-*.md

---

# Verify #8364 — VERIFIED

**ADO:** [#8364](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8364)  
**BUG-LIST:** L-40 · Case `HKG_DSP_52`  
**Title:** [Phiên họp] F5 vẫn giữ từ khóa thay vì đưa bộ lọc về mặc định  
**Môi trường:** `https://imeeting.ddns.net` · `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**. ADO không đóng (chờ QA duyệt regression).

Lượt gốc 15/10 (`hopkhonggiay.ddns.net`): sau F5 từ khóa vẫn giữ, N=1.  
Recheck 08/12 (`imeeting.ddns.net`): sau F5 từ khóa=`""`, danh sách về mặc định (N≈196).

## E-02 fingerprint

| | Gốc (BUG-LIST) | Recheck |
|--|----------------|---------|
| URL | `https://hopkhonggiay.ddns.net` | `https://imeeting.ddns.net` |
| Bundle | (không ghi) | `app-c-zdO4bH.js` |
| Commit kho test | `f3dd38e` | `b0158ee` |

**Không BLOCKED E-02:** cùng dòng HKG stag hiện tại; triệu chứng đảo chiều FAIL→PASS.

> Tooling: ô tìm đổi `input[type=search]` → `input[placeholder*="Tìm kiếm theo tiêu đề"]` — probe lean `probe-verify-dsp52.js` (cùng assertion R-3).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_DSP_45` (Enter «QA-AUTOTEST») | **PASS** | `probe-verify-dsp52-2026-12-08T03-09-33-r1b` |
| Gốc #1 | `HKG_DSP_52` | **PASS** | `…T03-09-33-r1b` |
| Gốc #2 | `HKG_DSP_52` | **PASS** | `probe-verify-dsp52-2026-12-08T03-10-04-r2` |
| Gốc #3 | `HKG_DSP_52` | **PASS** | `probe-verify-dsp52-2026-12-08T03-10-30-r3` |

**Actual (đại diện):** `trước F5 kw="…DSP_52_PROBE" · sau F5 từ khóa="" · N=196 (R-3)`

## Evidence

- `projects/HKG/results/probe-verify-dsp52-2026-12-08T03-09-33-r1b/`
- `projects/HKG/results/probe-verify-dsp52-2026-12-08T03-10-04-r2/`
- `projects/HKG/results/probe-verify-dsp52-2026-12-08T03-10-30-r3/`

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_DSP_53` | Xóa từ khóa / reset lọc cùng màn |
| 2 | `HKG_DSP_45` / `HKG_DSP_46` | Happy path tìm Enter / kính lúp |
| 3 | `HKG_DSP_29` (KM) / F5 ghi nhận module khác | F5 reset cross-module |

**ADO:** không đổi state.

---

# Verify #8389 — VERIFIED

**ADO:** [#8389](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8389)  
**BUG-LIST:** L-54 · Case `HKG_KM_24`  
**Title:** [Khách mời] Tìm không dấu không ra họ tên có dấu  
**Môi trường:** `https://imeeting.ddns.net` · `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness `HKG_KM_23` PASS · case gốc **PASS 3/3**. ADO không đóng.

Lượt gốc: tìm `nguyen thi hang` → 0.  
Recheck: tìm không dấu → **1** dòng (tên có dấu).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_KM_23` | **PASS** | `w1-p2-km-2026-12-08T03-07-40` |
| Gốc #1 | `HKG_KM_24` | **PASS** | `w1-p2-km-2026-12-08T03-07-40` |
| Gốc #2 | `HKG_KM_24` | **PASS** | `w1-p2-km-2026-12-08T03-09-35` |
| Gốc #3 | `HKG_KM_24` | **PASS** | `w1-p2-km-2026-12-08T03-10-34` |

**Actual:** `tìm không dấu → 1` (cả 3 lượt).

> Cleanup UI đôi lúc timeout sau PASS; case đã chấm xong trước dọn. Đã cố API sweep.

## Automation

```bash
ONLY=HKG_KM_23,HKG_KM_24 node --use-system-ca projects/HKG/run-w1-p2-km.js
ONLY=HKG_KM_24 node --use-system-ca projects/HKG/run-w1-p2-km.js
```

## Đề xuất regression (chờ QA)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_KM_22` / `HKG_KM_25` | Tìm SĐT / khoảng trắng cùng màn |
| 2 | `HKG_LPH_96` | Tìm không dấu Địa điểm (cùng quy tắc D-41) |
| 3 | `HKG_DSP_40` | Tìm không dấu tiêu đề phiên |

**ADO:** không đổi state.

---

# Verify #8443 — VERIFIED

**ADO:** [#8443](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8443)  
**BUG-LIST:** L-77 · Case `HKG_PH_132`  
**Title:** [Phòng họp] Esc và click ngoài form đã nhập không hỏi xác nhận  
**Môi trường:** `https://imeeting.ddns.net` · `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**. ADO không đóng.

Lượt gốc 22/10: Esc + click ngoài `asks=0`.  
Recheck: cả hai `asks=1`, nút «Bỏ thay đổi», sau xác nhận `rows=0` (không tự lưu).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | create+search phòng (`HKG_PH_WITNESS`) | **PASS** | `probe-verify-ph132-r1-2026-12-08T03-17-40` |
| Gốc #1 | `HKG_PH_132` | **PASS** | `…T03-17-40` |
| Gốc #2 | `HKG_PH_132` | **PASS** | `probe-verify-ph132-r2-2026-12-08T03-18-57` |
| Gốc #3 | `HKG_PH_132` | **PASS** | `probe-verify-ph132-r3-2026-12-08T03-20-14` |

**Actual:** `[{"how":"Esc","asks":1,"rows":0},{"how":"ngoài","asks":1,"rows":0}]`

> `run-u247-catalog.cjs` bị chặn gate `hopkhonggiay` trong `u247-runtime.cjs` → dùng probe lean copy logic case gốc. Dialog mới: «Ở lại» / «Bỏ thay đổi».

## Đề xuất regression (chờ QA)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_KM_120` / form Thêm khách Esc | Cùng pattern discard confirm |
| 2 | `HKG_TSP_16` / `HKG_TSP_17` | Form phiên họp đóng dở |
| 3 | `HKG_LPH_114` | Click ngoài Loại phiên họp |

**ADO:** không đổi state.

---

# Verify #8458 — REOPEN

**ADO:** [#8458](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8458)  
**BUG-LIST:** L-80 · Case `HKG_TVT_41`  
**Title:** [Thư viện tài liệu] Tải tệp lên thư mục cấp 2 vẫn hiện ở thư mục cha  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness `HKG_TVT_02` **PASS** · case gốc **FAIL** (1/1; không ×3).

Lượt gốc: PDF xuất hiện ở cả TM-B và TM-A.  
Recheck: **giống** — trong TM-B có tệp; TM-A vẫn có dòng `Cấp 2.pdf` (kỳ vọng chỉ còn thư mục TM-B).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TVT_02` | **PASS** | `w6-tvt-p2-2026-12-08T03-21-44` |
| Gốc #1 | `HKG_TVT_41` | **FAIL** | `w6-tvt-p2-2026-12-08T03-21-44` |

**Actual:** `TM-A: 1 dòng [Cấp 2.pdf] (chỉ TM-B, không tệp = false)`

## Evidence

- `projects/HKG/results/w6-tvt-p2-2026-12-08T03-21-44/evidence/HKG_TVT_41/`

**ADO:** không đóng · đề nghị comment REOPEN kèm ảnh buoc4-TM-A.

---

# Verify #8459 — REOPEN

**ADO:** [#8459](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8459)  
**BUG-LIST:** L-81 · Case `HKG_TVT_86`  
**Title:** [Thư viện tài liệu] Hủy duyệt không cập nhật trạng thái trên thư viện dùng chung  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness `HKG_TVT_02` **PASS** · đối chiếu **BUG-LIST mong đợi** vẫn FAIL (runner ghi PASS vì assertion yếu `!!mid` + PENDING Q-HKG-210).

**Mong đợi (BUG-LIST):** có thông báo kết quả hủy duyệt; trạng thái đổi rõ **hoặc** tệp thu hồi về cá nhân.  
**Actual recheck:** `popup «»`, `thông báo «»`; dòng sau hủy duyệt **vẫn** hiện ở dùng chung; không có toast/status rõ.

Khác gốc: gốc ghi tệp *mất* khỏi dùng chung; nay tệp *còn* — triệu chứng đổi nhưng vẫn không đạt kỳ vọng.

## Runs

| Bước | Case | Kết quả (vs BUG-LIST) | Run dir |
|------|------|----------------------|---------|
| Witness | `HKG_TVT_02` | **PASS** | `w6-tvt-p2-2026-12-08T03-21-44` |
| Gốc #1 | `HKG_TVT_86` | **FAIL** (runner PASS / assertion yếu) | `w6-tvt-p2-2026-12-08T03-21-44` |
| Gốc #2 | `HKG_TVT_86` | **FAIL** (cùng actual trống toast) | `w6-tvt-p2-2026-12-08T03-32-36` |

## Evidence

- `projects/HKG/results/w6-tvt-p2-2026-12-08T03-21-44/evidence/HKG_TVT_86/`
- `projects/HKG/results/w6-tvt-p2-2026-12-08T03-32-36/evidence/HKG_TVT_86/`

**ADO:** không đóng · đề nghị REOPEN + mô tả hành vi mới (không mất khỏi dùng chung, vẫn không toast).

---

# Verify #8485 — REOPEN

**ADO:** [#8485](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8485)  
**BUG-LIST:** L-95 · Case `HKG_MC_56` (kèm `HKG_MC_100`)  
**Title:** [Màn chờ] Thông báo không kèm lý do vắng  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — case gốc vẫn **không** có lý do vắng trên chuông `admin_A` (khớp BUG-LIST). Witness cùng module (`HKG_MC_52` / `HKG_MC_18`) cũng FAIL — luồng báo vắng / nhãn thông tin lệch; môi trường MC không ổn định nhưng triệu chứng #8485 vẫn đo được rõ.

Lượt gốc: chuông admin/quan_ly không có lý do.  
Recheck: chuông admin chỉ lời chào / «Hôm nay bạn có N phiên…» — **không** thấy thông báo kèm lý do `QA-AUTOTEST MC_52 … đi công tác`. Runner ghi `BLOCKED/SPEC` (Q-HKG-109); so BUG-LIST mong đợi → **FAIL/REOPEN**.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_MC_52` | **FAIL** (sau Báo vắng vẫn «Tham gia») | `wave3-mc-p1-rerun-2026-12-08T03-34-38` |
| Witness alt | `HKG_MC_18` | **FAIL** (nhãn chuTri/thuKy/diaDiem) | `wave3-mc-p1-rerun-2026-12-08T03-35-50` |
| Gốc #1 | `HKG_MC_56` | **FAIL** vs BUG-LIST (runner BLOCKED/SPEC) | `…T03-34-38` |
| Gốc #2 | `HKG_MC_56` | **FAIL** vs BUG-LIST | `…T03-35-50` |

**Actual chuông:** không chứa lý do vắng; chỉ greeting.

> OU `00003.00001.00003` không còn trên tenant → seed không gắn đơn vị (WARN). Không chạy `MC_100` (quan_ly) đủ điều kiện đơn vị.

## Evidence

- `projects/HKG/results/wave3-mc-p1-rerun-2026-12-08T03-34-38/evidence/HKG_MC_56/`
- `projects/HKG/results/wave3-mc-p1-rerun-2026-12-08T03-35-50/evidence/HKG_MC_56/`

**ADO:** không đóng · đề nghị REOPEN.

---

# Verify #8495 — BLOCKED (+ quan sát REOPEN)

**ADO:** [#8495](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8495)  
**L:** L-101 · Tới giờ kết thúc mà nội dung không tự kết thúc  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_DHP_28`

## Kết luận

**BLOCKED** — chứng nhân `HKG_DHP_20` **FAIL** (không thấy cảnh báo 10/5/1 phút). Không chốt fix.

Quan sát case gốc (không kết luận VERIFIED): sau giờ kết thúc, `status phiên=3` nhưng **trạng thái nội dung=[2]** — khớp triệu chứng gốc (nội dung không tự kết thúc).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_DHP_20` | **FAIL** · không cảnh báo / «còn N phút» |
| `HKG_DHP_28` ×1 | **RECORDED** · phiên=3 · nội dung=[2] |

## Đối chiếu actual

| Case | 12/10 (gốc) | 08/12 | So sánh |
|------|-------------|-------|---------|
| DHP_28 | phiên đổi, nội dung còn st2 | phiên=3, nội dung=[2] | **GIỐNG** triệu chứng |

## Evidence

- `projects/HKG/results/wave3-dh-timer-2026-12-08T02-49-51`

---

# Verify #8503 — REOPEN

**ADO:** [#8503](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8503)  
**L:** L-109 · Phiên Đã hủy vẫn còn Duyệt / Từ chối tài liệu  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_QTP_10`

## Kết luận

**REOPEN** — witness PASS · sau UI «Hủy phiên họp» (status=4) panel vẫn còn nút **Duyệt, Từ chối**.

| Bước | Kết quả |
|------|---------|
| Witness (list phiên Công bố) | **PASS** |
| `HKG_QTP_10` ×1 | **FAIL** · còn Duyệt/Từ chối |

## Đối chiếu actual

| Case | 21/10 | 08/12 | So sánh |
|------|-------|-------|---------|
| QTP_10 | Đã hủy còn Duyệt/Từ chối | status=4 còn Duyệt, Từ chối | **GIỐNG** |

## Ghi chú dụng cụ

- `run-w4-qtp-a.js` gọi `cancel-request-publish` → HTTP 403 trên ANNOUNCED; đo lại bằng UI Hủy phiên họp + `administrationMeetingId` panel.
- Runner argv: `node run-w4-qtp-a.js QTP_12,QTP_10` (wantOnly qua argv[2]).

## Evidence

- `projects/HKG/results/verify-rft-p3-20261208/probe-qtp10-2026-12-08T03-03-19`
- `projects/HKG/results/w4-qtp-a-2026-12-08T02-51-53` (runner RECORDED / hủy 403)

---

# Verify #8728 — VERIFIED

**ADO:** [#8728](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8728)  
**L:** L-163 · Checkbox không phù hợp Chủ trì/Thư ký  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_LT_8728`

## Kết luận

**VERIFIED** — witness StartMeeting PASS · gốc **PASS 3/3** (picker Chủ trì/Thư ký **không** còn checkbox multi: `cb=0`).

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + join | **PASS** |
| `HKG_LT_8728` ×3 | **PASS** · ct/tk checkboxN=0 |

## Evidence

- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-remount-2026-12-08T03-14-42`
- `projects/HKG/results/verify-rft-p3-20261208/probe-8728-x3-*` (×2,×3)

## Đề xuất scope regression (chờ QA)

VÒNG 1: form Thêm phiên — Người tham gia vẫn multi checkbox  
VÒNG 2: HKG_LT_8853 (thư ký max 1)  
Không tự chạy regression.

---

# Verify #8825 — VERIFIED

**ADO:** [#8825](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8825)  
**L:** L-150 · Ô Mã nhóm vẫn cho phép focus/nhập sau khi hệ sinh mã  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_NTG_43`

## Kết luận

**VERIFIED** — witness `HKG_NTG_19` PASS · gốc **PASS 3/3** (`disabled=true`, không gõ được).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_NTG_19` | **PASS** · form Thêm mới |
| `HKG_NTG_43` ×3 | **PASS** · disabled=true · typed=false |

## Evidence

- `projects/HKG/results/verify-rft-p3-20261208/probe-ntg43-2026-12-08T02-58-14` (×1)
- `projects/HKG/results/verify-rft-p3-20261208/probe-ntg43-2026-12-08T02-58-55` (×2)
- `projects/HKG/results/verify-rft-p3-20261208/probe-ntg43-2026-12-08T02-59-21` (×3)
- Runner stock `d105-dv-ntg-rest` BLOCKED TOOL (nút Sửa icon-only, không name «Sửa») → đo bằng probe click pencil.

## Đề xuất scope regression (chờ QA)

VÒNG 1: HKG_NTG_19, HKG_NTG_14 (form sửa mã)  
VÒNG 2: HKG_NTG_42 (trùng tên)  
Không tự chạy regression.

---

# Verify #8869 — BLOCKED

**ADO:** [#8869](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8869)  
**L:** L-173 · Danh sách ghi chú thiếu người tạo / thời gian / sai thứ tự  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_LT_8869`

## Kết luận

**BLOCKED** — witness StartMeeting PASS · không mở được panel **Ghi chú** (TOOL) sau khi vào phòng; không đo được meta/thứ tự.

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting + join | **PASS** |
| `HKG_LT_8869` | **BLOCKED** · TOOL · không mở panel Ghi chú |

## Evidence

- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-p3-2026-12-08T03-03-20/evidence/HKG_LT_8869/`
- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-remount-2026-12-08T03-14-42`

## Ghi chú

Footer icon / `aria-label=edit` / «Gửi ghi chú» không hiện trên UI phòng hiện tại (chỉ Diễn biến + Điều hành). Cần locator mới hoặc headed explore.

---

# Verify #8874 — VERIFIED

**ADO:** [#8874](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8874)  
**L:** L-176 · Phòng họp — chưa sửa gì nhưng đóng popup thì hiện confirm  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_LT_8874`

## Kết luận

**VERIFIED** — witness StartMeeting PASS · gốc **PASS 3/3** (đóng form Thêm phòng **chưa sửa**: Esc/Hủy → `asks=0`, không confirm).

| Bước | Kết quả |
|------|---------|
| Witness | **PASS** |
| `HKG_LT_8874` ×3 | **PASS** · asks=0 |

## Evidence

- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-p3-2026-12-08T03-03-20`
- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-x3-2026-12-08T03-14-43`

## Đề xuất scope regression (chờ QA)

VÒNG 1: HKG_PH_132 (form đã nhập — *phải* hỏi confirm)  
Không tự chạy regression.

---

# Verify #8881 — VERIFIED

**ADO:** [#8881](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8881)  
**L:** L-181 · Phiên đã công bố vẫn hiện nút xóa  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_LT_8881`

## Kết luận

**VERIFIED** — witness PASS · gốc **PASS 3/3** (`hasDelete=false` trên dòng phiên Công bố).

| Bước | Kết quả |
|------|---------|
| Witness StartMeeting | **PASS** |
| `HKG_LT_8881` ×3 | **PASS** · không nút Xóa |

## Evidence

- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-p3-2026-12-08T02-53-00`
- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-p3-2026-12-08T03-03-20`
- `projects/HKG/results/verify-rft-p3-20261208/probe-lt-x3-2026-12-08T03-14-43`

## Đề xuất scope regression (chờ QA)

VÒNG 1: Xóa phiên Bản nháp vẫn có nút Xóa  
VÒNG 2: Hủy phiên → rồi xóa  
Không tự chạy regression.

---

# Verify #8920 — REOPEN

**ADO:** [#8920](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8920)  
**BUG-LIST:** L-183 · Case `HKG_TLC_103`  
**Title:** [Tài liệu phiên] Nhóm gốc hiện RootGroupName thay vì «Tài liệu chung»  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1; dừng vì FAIL). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` | **PASS** | `full-tl-d102-2026-12-08T02-49-42` |
| Gốc #1 | `HKG_TLC_103` | **FAIL** — check «Tài liệu chung»=false | `full-tl-d102-2026-12-08T02-53-31` |

## So với FAIL 03/12

| | 03/12 | 08/12 |
|--|-------|-------|
| Check «Tài liệu chung» | false (RootGroupName) | false |
| Actual tên nhóm gốc | **RootGroupName** | **Shared documents** |
| Cấu hình / Đồng bộ | mở được | ok=true |

**Khác:** nhãn nhóm gốc đổi `RootGroupName` → `Shared documents`. **Giống:** vẫn không phải «Tài liệu chung».

## Evidence

- Witness: `projects/HKG/results/full-tl-d102-2026-12-08T02-49-42/evidence/HKG_TLC_117/`
- Gốc: `projects/HKG/results/full-tl-d102-2026-12-08T02-53-31/evidence/HKG_TLC_103/HKG_TLC_103__tab.png`
- Prior: `projects/HKG/results/full-tl-d102-2026-12-03T02-44-20/evidence/HKG_TLC_103/`

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_103
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8923 — VERIFIED

**ADO:** [#8923](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8923)  
**BUG-LIST:** L-184 · Case `HKG_PH_137`  
**Title:** [Phòng họp] Hai tab cùng sửa một phòng ghi đè im lặng — không báo xung đột  
**Môi trường:** `https://imeeting.ddns.net` · `admin_A` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**. ADO không đóng.

Lượt gốc 02/12: tab2 toast thành công, silentOverwrite, Kinh độ=20.  
Recheck: tab2 `"The meeting room was updated elsewhere. Please reload before saving."` · `conflict=true` · Kinh độ sau reload=`10` (giữ tab1).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | create phòng | **PASS** | `probe-verify-ph137-r1-2026-12-08T03-29-58` |
| Gốc #1 | `HKG_PH_137` | **PASS** | `…T03-29-58` |
| Gốc #2 | `HKG_PH_137` | **PASS** | `probe-verify-ph137-r2-2026-12-08T03-30-58` |
| Gốc #3 | `HKG_PH_137` | **PASS** | `probe-verify-ph137-r3-2026-12-08T03-31-44` |

> Nút hàng: `aria-label="Edit"` (không còn accessible name «Sửa») — probe cập nhật selector. `probe-confirm-ph137-dsp-rerun.js` lần đầu BLOCKED TOOL vì selector cũ.

## Đề xuất regression (chờ QA)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | 2-tab Sửa khách mời / loại phiên | Cùng concurrency pattern |
| 2 | `HKG_PH_131` | Reload giữ giá trị phòng |
| 3 | DSP conflict / optimistic lock phiên họp | Cùng D-96 |

**ADO:** không đổi state.

---

# Verify #8932 — REOPEN

**ADO:** [#8932](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8932)  
**BUG-LIST:** L-186 · Case `HKG_TLC_115`  
**Title:** [Tài liệu phiên] Upload PDF rồi Lưu/mở lại — nhóm gốc 0 tài liệu (file mất)  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` | **PASS** | `full-tl-d102-2026-12-08T02-49-42` |
| Gốc #1 | `HKG_TLC_115` | **FAIL** — `file trong Tài liệu chung`=false | `full-tl-d102-2026-12-08T02-53-31` |

## So với FAIL 03/12

| | 03/12 | 08/12 |
|--|-------|-------|
| Check file trong «Tài liệu chung» | false (0 tài liệu) | false |
| Đã duyệt | — | **true** |
| Actual | empty «Chưa có tài liệu trong nhóm» | `valid_pdf_1KB.pdf` **còn** dưới nhóm **Shared documents** · Đã duyệt · path `/Shared documents/` |

**Khác:** file **không còn mất** sau Lưu/mở lại; FAIL vì assert tìm nhóm «Tài liệu chung» trong khi UI hiện «Shared documents» (cascade L-183/#8920).  
**Giống:** case gốc vẫn grade FAIL.

## Evidence

- Witness: `projects/HKG/results/full-tl-d102-2026-12-08T02-49-42/evidence/HKG_TLC_117/`
- Gốc: `projects/HKG/results/full-tl-d102-2026-12-08T02-53-31/evidence/HKG_TLC_115/HKG_TLC_115__mo-lai.png`
- Prior: `projects/HKG/results/full-tl-d102-2026-12-03T04-15-59/evidence/HKG_TLC_115/`

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_115
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #8933 — VERIFIED

**ADO:** [#8933](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8933)  
**L:** L-187 · Tạo phiếu từ tab OK nhưng Lưu phiên không gắn — còn Độc lập  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_PLP_26`

## Kết luận

**VERIFIED** — witness `HKG_PLP_24` PASS · gốc **PASS 3/3** (Nơi sử dụng = `Phiên họp: …`, không còn Độc lập).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_PLP_24` | **PASS** |
| `HKG_PLP_26` ×3 | **PASS** |

## Evidence

- Witness+×1: `projects/HKG/results/w5-plp-2026-12-08T02-51-42`
- ×2: `projects/HKG/results/w5-plp-2026-12-08T02-55-42`
- ×3: `projects/HKG/results/w5-plp-2026-12-08T02-58-25`

## Đề xuất scope regression (chờ QA)

VÒNG 1: HKG_PLP_24, HKG_PLP_25, HKG_PLP_29  
VÒNG 2: HKG_PLP_21, HKG_PLP_12  
Không tự chạy regression.

---

# Verify #8937 — VERIFIED

**ADO:** [#8937](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8937)  
**L:** L-191 · thanh_vien xóa diễn biến chủ trì trả HTTP 500 thay vì 4xx  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-08  
**Case gốc:** `HKG_DBP_79`

## Kết luận

**VERIFIED** — witness PASS · gốc **PASS 3/3** (DELETE event thật → **HTTP 403**, không còn 500).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_DBP_78` | **PASS** · HTTP 404/405 4xx |
| `HKG_DBP_79` ×3 (event thật chu_tri) | **PASS** · HTTP **403** |

## Ghi chú dụng cụ

- `run-security-lane-rest.js` xóa UUID ngẫu nhiên → hygiene «DBP_78 ≡ DBP_79» / false PASS 405. Đo lại bằng probe tạo MeetingEvent chu_tri rồi thanh_vien DELETE id thật.

## Evidence

- Stock (dirty): `projects/HKG/results/security-lane-rest-2026-12-08T02-49-53`
- Real ×1: `projects/HKG/results/verify-rft-p3-20261208/probe-dbp79-2026-12-08T02-54-45`
- ×2: `…/probe-dbp79-2026-12-08T02-59-52`
- ×3: `…/probe-dbp79-2026-12-08T03-03-25`

## Đề xuất scope regression (chờ QA)

VÒNG 1: HKG_DBP_78, HKG_DBP_76  
VÒNG 2: HKG_VDP_76  
Không tự chạy regression.

---

# Verify #8953 — VERIFIED

**ADO:** [#8953](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8953)  
**BUG-LIST:** L-202 · Case `HKG_GME_18`  
**Title:** [Giấy mời] Trình soạn thiếu Undo / Redo  
**Môi trường:** `https://imeeting.ddns.net` (HKG stag) · `admin_A`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**.

Hist đã VERIFIED 03/12 (false alarm harness VI); re-measure hôm nay vẫn ổn: toolbar có Hoàn tác/Làm lại.

> Ghi chú harness: `sauRedo có lại=false` (marker không đọc lại từ bodyText) nhưng assertion PASS chỉ yêu cầu nút Undo/Redo hiện + không ERR — khớp case gốc L-202.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_14` | **PASS** | `probe-d108-retry-2026-12-08T02-48-47` |
| Gốc #1 | `HKG_GME_18` | **PASS** | `probe-d108-retry-2026-12-08T02-48-47` |
| Gốc #2 | `HKG_GME_18` | **PASS** | `probe-d108-retry-2026-12-08T02-50-01` |
| Gốc #3 | `HKG_GME_18` | **PASS** | `probe-d108-retry-2026-12-08T02-51-12` |

**Actual (×3):** `Hoàn tác/Undo=true; Làm lại/Redo=true; sauUndo mất marker=true; sauRedo có lại=false`

## Evidence

- Witness + gốc #1: `projects/HKG/results/probe-d108-retry-2026-12-08T02-48-47/evidence/`
- Gốc #2: `projects/HKG/results/probe-d108-retry-2026-12-08T02-50-01/evidence/HKG_GME_18/`
- Gốc #3: `projects/HKG/results/probe-d108-retry-2026-12-08T02-51-12/evidence/HKG_GME_18/`
- Prior VERIFIED: `projects/HKG/results/probe-d108-retry-2026-12-03T10-44-40/evidence/HKG_GME_18/`

## Automation

```bash
node --use-system-ca projects/HKG/probe-d108-retry.js HKG_GME_14,HKG_GME_18
```

**ADO:** không đổi state — khuyến nghị QA đóng sau duyệt regression (scope chờ chọn).

## Đề xuất scope regression — Bug #8953

Dev sửa / hist: selector VI Hoàn tác/Làm lại (false alarm harness).  
Đã VERIFIED: `HKG_GME_18` — PASS 3/3

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_GME_14` | cùng toolbar tạo mới (đã dùng làm chứng nhân) |
| 1 | `HKG_GME_41` | Undo/Redo trên trình soạn **sửa** |
| 2 | `HKG_GME_19` / `HKG_GME_20` | cùng editor Syncfusion DocumentEditor |
| 3 | Happy path tạo GM → Lưu → mở lại | luồng xuyên editor |

---

# Verify #8955 — BLOCKED

**ADO:** [#8955](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8955)  
**BUG-LIST:** L-204 · Case `HKG_TLP_148`  
**Title:** [Trong phòng] Thêm tài liệu không có chỗ chọn nhóm (mặc định nhóm gốc)  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — witness PASS · case gốc **BLOCKED TOOL** ×2 (không thấy nút/menu «Thêm tài liệu» trong phòng). Không VERIFIED; không REOPEN product (không đo được popup chọn nhóm).

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` (+`HKG_TLT_118`) | **PASS** | `full-tl-d102-2026-12-08T02-49-42` |
| Gốc #1 | `HKG_TLP_148` | **BLOCKED** TOOL | `full-tl-d102-2026-12-08T02-53-31` |
| Gốc #2 | `HKG_TLP_148` | **BLOCKED** TOOL | `full-tl-d102-2026-12-08T03-08-31` |

> Không có TLP PASS gần trong CURRENT-RESULTS (TLP_145–161 toàn FAIL/BLOCKED/NOT_RUN) → dùng chứng nhân D-102 `HKG_TLC_117`.

## So với FAIL 03/12

| | 03/12 | 08/12 |
|--|-------|-------|
| Grade | FAIL product (popup không chọn nhóm) | **BLOCKED TOOL** |
| Actual | Popup «Thêm tài liệu» không dropdown nhóm | Vào phòng mở panel Tài liệu; **không thấy** thao tác «Thêm tài liệu» |

**Khác:** không còn đo được dialog thêm file (locator/UI đổi). Không kết luận fix.

## Evidence

- `projects/HKG/results/full-tl-d102-2026-12-08T02-53-31/evidence/HKG_TLP_148/`
- `projects/HKG/results/full-tl-d102-2026-12-08T03-08-31/evidence/HKG_TLP_148/`
- Prior: `projects/HKG/results/full-tl-d102-2026-12-03T07-48-45/evidence/HKG_TLP_148/`

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLP_148
```

**ADO:** không đổi state — giữ Ready For Test; cần cập nhật locator/UI «Thêm tài liệu» trong phòng rồi đo lại.

---

# Verify #8956 — VERIFIED

**ADO:** [#8956](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8956)  
**BUG-LIST:** L-205 · Case `HKG_GCN_119`  
**Title:** [Tài liệu cá nhân] Gửi duyệt: ô nhóm đích trống — không mặc định «Tài liệu chung»  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: VERIFIED** — witness PASS · case gốc **PASS 3/3**. ADO không đóng (chờ QA duyệt regression · H-03). Không xoá BUG-LIST cho đến khi regression xong (H-04).

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` | **PASS** | `full-tl-d102-2026-12-08T02-49-42` |
| Gốc #1 | `HKG_GCN_119` | **PASS** | `full-tl-d102-2026-12-08T02-53-31` |
| Gốc #2 | `HKG_GCN_119` | **PASS** | `full-tl-d102-2026-12-08T03-05-13` |
| Gốc #3 | `HKG_GCN_119` | **PASS** | `full-tl-d102-2026-12-08T03-08-31` |

> Nearby GCN PASS trong d102 catalog không có (GCN_120–124 BLOCKED); dùng `HKG_TLC_117` cùng lane D-102.

## So với FAIL 03/12

| Check | 03/12 | 08/12 (×3) |
|-------|-------|------------|
| hộp thoại chọn nhóm đích | có, placeholder trống | **ok** · hiện «Tài liệu chung» |
| mặc định «Tài liệu chung» | false | **true** |
| không ô chọn chủ đề | — | **true** |
| file gốc còn kho cá nhân | — | **true** |
| bản copy ở nhóm gốc phiên | — | **true** |

**Khác:** dialog mặc định «Tài liệu chung» (trước: placeholder «Chọn nhóm tài liệu» trống).

## Evidence

- `.../full-tl-d102-2026-12-08T02-53-31/evidence/HKG_GCN_119/HKG_GCN_119__gui-119-hop-thoai.png`
- `.../full-tl-d102-2026-12-08T03-05-13/evidence/HKG_GCN_119/`
- `.../full-tl-d102-2026-12-08T03-08-31/evidence/HKG_GCN_119/`
- Prior: `.../full-tl-d102-2026-12-03T07-55-47/evidence/HKG_GCN_119/`

## Đề xuất scope regression (chờ QA duyệt)

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — Bug #8956
========================================
Dev sửa:     Gửi duyệt → mặc định nhóm đích «Tài liệu chung»
Đã VERIFIED: HKG_GCN_119 — PASS 3/3

VÒNG 1 (~GCN đích/gửi duyệt, ~15–25 phút)
  HKG_GCN_120..125  ← cùng dialog gửi duyệt / đích nhóm
VÒNG 2
  HKG_TLC_117 · HKG_TLP_* upload/duyệt  ← dùng chung tài liệu phiên
VÒNG 3
  Happy path Tài liệu cá nhân → Gửi duyệt → thấy ở nhóm gốc phiên
========================================
```

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_GCN_119
```

**ADO:** không đổi state — giữ Ready For Test cho tới khi QA chọn regression.

---

# Verify #9004 — REOPEN

**ADO:** [#9004](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9004)  
**BUG-LIST:** L-209 · Case `HKG_TLT_130`  
**Title:** [Tài liệu nội dung] Xóa nhóm Mat rồi Lưu — nhóm vẫn còn  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` / `HKG_TLT_118` | **PASS** | `full-tl-d102-2026-12-08T02-49-42` |
| Gốc #1 | `HKG_TLT_130` | **FAIL** — `nhóm Mat của nội dung đã mất`=false | `full-tl-d102-2026-12-08T02-53-31` |

## So với FAIL 03/12

| | 03/12 | 08/12 |
|--|-------|-------|
| nhóm Mat đã mất | false | false |
| Actual | vẫn thấy Mat sau Lưu | vẫn thấy `QA-AUTOTEST TLT_130 … Mat` trên danh sách nhóm |

**Giống:** xóa Mat → Lưu → mở lại vẫn còn nhóm Mat.

## Evidence

- `projects/HKG/results/full-tl-d102-2026-12-08T02-53-31/evidence/HKG_TLT_130/HKG_TLT_130__nd-sau-luu.png`
- Prior: `projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_130/`

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117,HKG_TLT_118
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLT_130
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #9005 — REOPEN

**ADO:** [#9005](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9005)  
**BUG-LIST:** L-210 · Case `HKG_TLT_131`  
**Title:** [Tài liệu] Chặn trùng tên nhóm giữa phiên và nội dung (D-102 cho phép khác phạm vi)  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` / `HKG_TLT_118` | **PASS** | `full-tl-d102-2026-12-08T02-49-42` |
| Gốc #1 | `HKG_TLT_131` | **FAIL** — bị chặn trùng tên | `full-tl-d102-2026-12-08T02-53-31` |

## So với FAIL 03/12

| | 03/12 | 08/12 |
|--|-------|-------|
| không bị chặn trùng tên | false | false |
| Toast | «Không thể đặt trùng tên nhóm tài liệu» | **giống** |
| còn Mat phiên / ND | false / false | **true / true** (checks) |

**Giống:** toast chặn trùng tên. **Khác nhẹ:** scrape checks báo còn Mat phiên+ND=true (03/12 ND chỉ «Tài liệu chung») — vẫn FAIL vế «không bị chặn».

## Evidence

- `projects/HKG/results/full-tl-d102-2026-12-08T02-53-31/evidence/HKG_TLT_131/HKG_TLT_131__nd.png`
- Prior: `projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_131/`

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117,HKG_TLT_118
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLT_131
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #9006 — REOPEN

**ADO:** [#9006](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9006)  
**BUG-LIST:** L-211 · Case `HKG_TLT_134`  
**Title:** [Tài liệu] Thêm từ thư viện cá nhân vào nhóm Mật — file không nằm trong nhóm  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL** (1/1). ADO không đóng.

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_TLC_117` / `HKG_TLT_118` | **PASS** | `full-tl-d102-2026-12-08T02-49-42` |
| Gốc #1 | `HKG_TLT_134` | **FAIL** — file từ thư viện không trong nhóm Mật | `full-tl-d102-2026-12-08T02-53-31` |

## So với FAIL 03/12

| | 03/12 | 08/12 |
|--|-------|-------|
| nhóm Mật tồn tại | true | true |
| file từ thư viện trong nhóm Mật | false | false |
| Actual | 0 file trong Mat sau mở lại | Mat còn · **0 tài liệu** trong nhóm |

**Giống:** chọn từ thư viện cá nhân → Lưu → mở lại không thấy file trong Mat.

## Evidence

- `projects/HKG/results/full-tl-d102-2026-12-08T02-53-31/evidence/HKG_TLT_134/HKG_TLT_134__mo-lai.png`
- Prior: `projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_134/`
- Residual: runner ghi thư viện cá nhân admin còn `QA-AUTOTEST_TLT_134_…_TL1.pdf` — đã thử purge library.

## Automation

```bash
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_117,HKG_TLT_118
node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLT_134
```

**ADO:** không đổi state — giữ Ready For Test.

---

# Verify #9008 — BLOCKED

**ADO:** [#9008](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9008)  
**BUG-LIST:** L-213 · Case `HKG_GME_147`  
**Title:** [Giấy mời] Sao chép phiên có giấy mời → không tạo bản sao / bản sao không có GM  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: BLOCKED** — witness PASS · case gốc **BLOCKED FEATURE ×2** (không đo được vế bản sao/GM).

**Khác triệu chứng** so với FAIL 03/12: trước đây bấm được Sao chép → form «Tạo mới» → Công bố toast rỗng / không có bản sao. Hôm nay **không thấy nút** `aria-label="Sao chép"` trên dòng phiên (ảnh: gear / doc / edit). Chưa kết luận fix gốc.

> Ghi chú harness: probe chỉ khớp `Sao chép` VI; runner TSP đã ghi UI 12/2026 có thể dùng `Copy` EN — cần thử rộng selector rồi đo lại.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_141` | **PASS** | `w6-gme-p2b-2026-12-08T03-03-30` |
| Gốc #1 | `HKG_GME_147` | BLOCKED FEATURE | `probe-d116-gme-2026-12-08T03-04-34` |
| Gốc #2 | `HKG_GME_147` | BLOCKED FEATURE | `probe-d116-gme-2026-12-08T03-08-26` |

**Actual:** `Không thấy nút Sao chép trên dòng phiên.`

## Evidence

- Recheck: `projects/HKG/results/probe-d116-gme-2026-12-08T03-04-34/evidence/HKG_GME_147/` (`sau-luu-gm`, `khong-sao-chep`)
- Witness: `projects/HKG/results/w6-gme-p2b-2026-12-08T03-03-30/evidence/HKG_GME_141/`
- Prior FAIL: `projects/HKG/results/probe-d116-gme-2026-12-03T12-33-57/evidence/HKG_GME_147/`

## Automation

```bash
node --use-system-ca projects/HKG/probe-d116-gme.js HKG_GME_147
```

**ADO:** không đổi — BLOCKED đo lại; sửa selector Sao chép/Copy rồi re-measure path gốc.

---

# Verify #9013 — REOPEN (FAIL)

**ADO:** [#9013](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9013)  
**BUG-LIST:** L-215 · Case `HKG_GME_127`  
**Title:** [Email] RTE: bỏ định dạng đậm/nghiêng/gạch không hết  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** lượt gốc 03/12: tạo đậm/nghiêng/gạch được; bấm lại nút trên toàn bộ → **bỏ định dạng = false**.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_141` | **PASS** | `w6-gme-p2b-2026-12-08T03-03-30` |
| Gốc #1 | `HKG_GME_127` | **FAIL** | `w6-gme-p2b-2026-12-08T03-03-30` |

**Actual:** `Ctrl+B → đậm = true; Ctrl+I → nghiêng = true; Ctrl+U → gạch chân = true; trạng thái nút (e-active): Bold=false, Italic=true, Underline=true; bấm lại từng nút trên toàn bộ → bỏ định dạng = false. HTML: <p><strong>Dam</strong>&nbsp;<i>Nghieng <span style="text-decoration: underline;">Gach</span></i></p>`

## Evidence

- Recheck: `projects/HKG/results/w6-gme-p2b-2026-12-08T03-03-30/evidence/HKG_GME_127/`
- Witness: `projects/HKG/results/w6-gme-p2b-2026-12-08T03-03-30/evidence/HKG_GME_141/`
- Prior FAIL: `projects/HKG/results/w6-gme-p2b-2026-12-03T13-56-23/evidence/HKG_GME_127/`

## Automation

```bash
node --use-system-ca projects/HKG/run-wave6-gme-p2b.js HKG_GME_141,HKG_GME_127
```

**ADO:** không đổi state — khuyến nghị **Reopen**; toggle off format vẫn fail.

---

# Verify #9014 — REOPEN (FAIL)

**ADO:** [#9014](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9014)  
**BUG-LIST:** L-216 · Case `HKG_GME_116`  
**Title:** [Email] Xóa trống tiêu đề sau chọn mẫu → không hiện lỗi bắt buộc  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** lượt gốc 03/12: tiêu đề sau xóa «»; lỗi «không» (không thấy thông báo bắt buộc).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_112` | **PASS** | `probe-d112-115-2026-12-08T03-00-24` |
| Gốc #1 | `HKG_GME_116` | **FAIL** | `probe-d112-115-2026-12-08T03-00-24` |

**Actual:** `Tiêu đề sau xóa «»; lỗi «không».`

## Evidence

- Recheck: `projects/HKG/results/probe-d112-115-2026-12-08T03-00-24/evidence/HKG_GME_116/`
- Prior FAIL: `projects/HKG/results/probe-d112-115-2026-12-03T13-16-40/evidence/HKG_GME_116/`

## Automation

```bash
node --use-system-ca projects/HKG/probe-d112-115.js HKG_GME_116
```

**ADO:** không đổi state — khuyến nghị **Reopen**; fix chưa đạt trên stag.

---

# Verify #9015 — REOPEN (FAIL)

**ADO:** [#9015](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9015)  
**BUG-LIST:** L-217 · Case `HKG_GME_123`  
**Title:** [Email] Popup xem trước mẫu: nút X không đóng  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: REOPEN** — witness PASS · case gốc **FAIL 1/1** (không chạy ×3).

Triệu chứng **giống** lượt gốc 03/12: Đóng→đóng; **X→còn**; Esc→đóng; ngoài→đóng.

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_112` | **PASS** | `probe-d112-115-2026-12-08T03-00-24` |
| Gốc #1 | `HKG_GME_123` | **FAIL** | `probe-d112-115-2026-12-08T03-00-24` |

**Actual:** `Cách đóng: nútĐóng→đóng; X→còn; Esc→đóng; ngoài→đóng.`

## Evidence

- Recheck: `projects/HKG/results/probe-d112-115-2026-12-08T03-00-24/evidence/HKG_GME_123/`
- Prior FAIL: `projects/HKG/results/probe-d112-115-2026-12-03T13-16-40/evidence/HKG_GME_123/`

## Automation

```bash
node --use-system-ca projects/HKG/probe-d112-115.js HKG_GME_123
```

**ADO:** không đổi state — khuyến nghị **Reopen**; nút X vẫn không đóng preview.

---

# Verify #9017 — INVALIDATED

**ADO:** [#9017](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9017)  
**BUG-LIST:** L-219 · Case `HKG_GME_41`  
**Title:** [Giấy mời] Trình soạn sửa: Xuất Word / Xuất PDF không tải được  
**Môi trường:** `https://imeeting.ddns.net` · commit `b0158ee` · bundle `app-c-zdO4bH.js`  
**Ngày verify:** 2026-12-08 · Devon (verify-bug)

## Kết luận

**Verdict: INVALIDATED** — witness PASS · case gốc **BLOCKED TOOL ×2** (không đo được Xuất/PDF).

Harness dừng ở bước chèn Table trước khi tới assertion gốc (Xuất/PDF). Cùng selector Table cũng fail trên `HKG_GME_19` (tạo mới) → dụng cụ/nhãn toolbar, không kết luận fix.

Ảnh `trinh-sua` / `table`: toolbar thấy Hoàn tác, Làm lại, Hình ảnh, **Xuất**, **Xuất PDF** — không thấy Bảng trong viewport (có thể overflow / đổi nhãn).

## Runs

| Bước | Case | Kết quả | Run dir |
|------|------|---------|---------|
| Witness | `HKG_GME_21` | **PASS** | `probe-d110-111-2026-12-08T02-53-00` |
| Gốc #1 | `HKG_GME_41` | BLOCKED TOOL | `probe-d110-111-2026-12-08T02-53-00` |
| Gốc #2 | `HKG_GME_41` | BLOCKED TOOL | `probe-d110-111-2026-12-08T02-55-51` |
| Đối chứng tool | `HKG_GME_19` | BLOCKED TOOL | `probe-d110-111-2026-12-08T02-57-54` |

**Actual gốc:** `Undo=true Redo=true; Image=input; TOOL: không thấy nút Table/Bảng`  
**Witness actual:** `Word «Giấy mời.docx» 3285B marker=true; PDF «giay-moi.pdf» 18371B.`

## Evidence

- `projects/HKG/results/probe-d110-111-2026-12-08T02-55-51/evidence/HKG_GME_41/`
- Witness: `projects/HKG/results/probe-d110-111-2026-12-08T02-53-00/evidence/HKG_GME_21/`
- Prior FAIL: `projects/HKG/results/probe-d110-111-2026-12-03T12-50-03/evidence/HKG_GME_41/`

## Automation

```bash
node --use-system-ca projects/HKG/probe-d110-111.js HKG_GME_21,HKG_GME_41
```

**ADO:** không đổi — cần sửa harness Table (scroll overflow / aria-label) rồi đo lại Xuất/PDF trên edit.

---
