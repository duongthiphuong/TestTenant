# Blueprint — Monkey wave 2 (STT 18 · thông luồng + đo sạch) — **ĐÃ DUYỆT** (Phuong: ok 2026-11-04 · bản 2)

**Nguồn:** bài học `2026-11-03-monkey-cases` · STT 18 · review QA 2026-11-04 (nhận **toàn bộ** #1…#8)  
**Không regenerate** LN_243…248 / LN_249…260 — bổ sung smoke mỏng + vá phép đo.  
**Phạm vi:** Web UAT (`D-RFT-84`) · prefix `LN_261`…`LN_275` · charter `ET-MONKEY-02`  
**Sau Jordan (QA tất cả 2026-11-04):** thêm ST ✗ `LN_272`; dồn chuyển hợp lệ → `LN_273`; cleanup → `LN_275`  
**Không gồm:** lane security độc hại · App · HS công dân thật · BVA bịa ngưỡng · copy full ST RFT

Đã nạp: format · techniques · learnings MTTQ · soft-delete D-02 · assert `finalUrl`/«Từ chối truy cập» (luật runner, **không** còn case LN_263 meta).

**Đổi so với bản 1:** thêm seed dân · presence nút · ST Ban→MTTQ · deep click sau chuyển · tra cứu dương; gộp tick đã xoá vào cleanup; bỏ case INVALIDATED riêng.

---

```
FEATURE: Monkey MTTQ wave 2          prefix LN_261…274     dự kiến 14 TC + 1 charter
│
├─ UC-01  Seed kép + đơn vị đang giữ .............................. 3 TC
│  ├─ [EP]  Happy — CreateManual cấp XA Đình Phong ................ 1
│  │   └─ Admin → mã KN-… · mark QA-AUTOTEST-MONKEY2-        LN_261  High
│  ├─ [EG]  Đọc holder/bước sau CreateManual ...................... 1
│  │   └─ Ghi: bước · đơn vị đang giữ · cấp; lệch STT 18
│  │      → ghi nhận (Q2), Fail chỉ khi không đọc được       LN_262  High
│  └─ [EP]  Seed dân Web `/gui-phan-anh` (song song) .............. 1
│      └─ dan_A gửi KN mark MONKEY2-DAN- (R-38)
│         CAPTCHA chặn → BLOCKED TOOL, không Fail sản phẩm
│         Ghi holder so với LN_262                           LN_263  High
│
├─ UC-02  Ban tỉnh mở + presence (trước chuyển) ................... 3 TC
│  ├─ [EP]  Detail + Workspace HS CreateManual .................... 1
│  │   └─ `QA-AUTOTEST-ban-tinh` · pageOk(finalUrl)          LN_264  High
│  ├─ [DT]  API GET /petition/{id} + list filter mã ............... 1
│  │   └─ GET 200 · total≥1                                  LN_265  High
│  └─ [CL]  Presence nút biên soạn / chuyển / tiếp nhận ........... 1
│      └─ Quan sát có/không trên Workspace (chưa bấm) —
│         thiếu nút khi holder=Ban tỉnh → Failed             LN_266  High
│
├─ UC-03  Quan sát âm tại B1 (trước chuyển) ....................... 2 TC
│  ├─ [EG]  MTTQ xã Detail — AccessDenied/404 ghi nhận ............ 1
│  │   └─ Không Fail chỉ vì chưa giữ; Fail nếu 500/stack     LN_267  Medium
│  └─ [EG]  Ban xã / Q-181 — login ban_xa mở Detail ............... 1
│      └─ Obsolete/AccessDenied → BLOCKED + trích Q-181      LN_268  Medium
│
├─ UC-04  Fuzz list + tra cứu dương ............................... 2 TC
│  ├─ [EG]  List Processing: filter rỗng · mã ảo · 120 ký tự A .... 1
│  │   └─ Không 500/stack (Ban tỉnh hoặc admin)              LN_269  Medium
│  └─ [EG]  `/tra-cuu` đúng mã KN seed CreateManual ............... 1
│      └─ Thấy HS / empty rõ ràng / chưa công khai → ghi nhận
│         (không bịa rule công khai; 500 = Failed)           LN_270  Medium
│
├─ UC-05  Thông luồng Ban → MTTQ (mutate, 1 bước) ................. 3 TC
│  ├─ [CL]  Deep click an toàn Ban tỉnh (trước chuyển) ............ 1
│  │   └─ Xem thêm / Lịch sử / tab; blocklist mutate         LN_271  Medium
│  ├─ [ST]  Ban tỉnh biên soạn/chuyển 1 bước → MTTQ ............... 1
│  │   └─ HS MONKEY2 CreateManual; đơn vị giữ đổi sang MTTQ
│  │      (tỉnh hoặc xã theo UI thật — ghi nhận, không bịa)  LN_272  High
│  └─ [EP]+[CL]  MTTQ mở Detail sau chuyển + deep click ........... 1
│      └─ pageOk · ≥2 click an toàn không crash
│         (thay deep click MTTQ ở B1 — #3)                   LN_273  High
│
├─ UC-06  Cleanup đóng chuỗi ...................................... 1 TC
│  └─ [EG]  Soft-delete + verify D-02 .............................. 1
│      └─ soft-delete 204 · list thường 0 · tick «đã xoá»+Lọc
│         (gộp LN_270 bản 1) · dọn cả MONKEY2 + MONKEY2-DAN  LN_274  High
│
└─ [ET]  Charter ET-MONKEY-02 · 45p / `_run-monkey-w2-cases.mjs`
│
└─ ⚠ CHỖ HỞ
   ├─ Q1  Q-MTTQ-181 Ban xã còn/bỏ/gộp → LN_268 chỉ quan sát
   ├─ Q2  Holder CreateManual trên UAT = Ban tỉnh? lệch → ghi nhận
   ├─ Q3  Alias ban_tinh + OU đủ B1? thiếu → BLOCKED ACCOUNT
   ├─ Q4  Sau Ban chuyển: đích MTTQ tỉnh hay xã? (đo LN_272/273;
   │      không Fail oan đích sai nếu spec chưa chốt — gần Q-MTTQ-97/98)
   └─ Q5  Tra cứu dân thấy HS CreateManual chưa công khai không?
          chưa rõ → LN_270 ghi nhận / BLOCKED SPEC, không Fail empty

MA TRẬN PHỦ                 EP   BVA   DT   ST   EG   CL   ET
  UC-01 Seed                 2    –     –    –    1    –    –
  UC-02 Ban tỉnh             1    –     1    –    –    1    –
  UC-03 Âm B1                –    –     –    –    2    –    –
  UC-04 Fuzz/tra cứu         –    –     –    –    2    –    –
  UC-05 Thông luồng          1    –     –    1    –    2    –
  UC-06 Cleanup              –    –     –    –    1    –    1
```

## BẢNG HAPPY PATH

| UC | Đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời | Case |
|---|---|---|---|---|---|
| UC-01 | CreateManual XA Đình Phong | `admin` | `MONKEY2` mới | vừa tạo · B1 | LN_261 |
| UC-01 | Đọc holder | `admin` | cùng HS | B1 | LN_262 |
| UC-01 | Gửi form dân (nếu qua CAPTCHA) | `dan_A` | `MONKEY2-DAN` mới | B1 (đo) | LN_263 |
| UC-02 | Mở Detail/Workspace | `ban_tinh` | HS CreateManual | B1 Ban giữ | LN_264 |
| UC-02 | API GET + filter | `ban_tinh` | cùng | B1 | LN_265 |
| UC-02 | Thấy nút biên soạn/chuyển | `ban_tinh` | cùng | B1 | LN_266 |
| UC-05 | Deep click an toàn | `ban_tinh` | cùng | B1 trước chuyển | LN_271 |
| UC-05 | Chuyển 1 bước → MTTQ | `ban_tinh` | cùng | B1 → bước MTTQ | LN_272 |
| UC-05 | Detail + deep click | `mttq_xa` (hoặc tỉnh đúng holder) | cùng | sau chuyển | LN_273 |
| UC-06 | Soft-delete + đã xoá | `admin` | mọi mark MONKEY2* | kết thúc | LN_274 |

## MA TRẬN CONTROL

| Control / bề mặt | Mặc định | Hợp lệ | Biến thể | Không hợp lệ / quan sát | Biên |
|---|---|---|---|---|---|
| CreateManual | – | LN_261 | – | – | – |
| Form gửi dân | – | LN_263 | – | CAPTCHA → BLOCKED TOOL | – |
| Detail / Workspace | – | LN_264 · LN_273 | – | LN_267 · LN_268 | – |
| Nút biên soạn / chuyển | – | LN_266 presence | LN_272 bấm 1 lần | – | – |
| API petition + list filter | – | LN_265 | – | mã ảo LN_269 | 120 ký tự LN_269 |
| Tra cứu `/tra-cuu` | – | LN_270 mã thật | – | (fuzz cũ LN_243 ngoài scope) | – |
| Click an toàn | – | LN_271 · LN_273 | – | blocklist mutate | – |
| Cờ đã xoá + Lọc | – | LN_274 | – | – | – |

**Tổng (ước):** mặc định 0 · hợp lệ 9 · quan sát/âm 3 · biên 1

## Luật chạy

1. **R-38:** HS mới mỗi batch — `QA-AUTOTEST-MONKEY2-` + `…-MONKEY2-DAN-`; không dùng HS cũ.  
2. **E-01b (luật runner, mọi Detail):** PASS chỉ khi `pageOk(finalUrl, body)`; 200+redirect AccessDenied/Login → không PASS (INVALIDATED dụng cụ nếu runner báo sai).  
3. **Thứ tự cứng:** UC-02 → UC-03 → UC-04 (tra cứu) → LN_271 → **LN_272 chuyển** → LN_273 → LN_274. Không chuyển trước khi xong quan sát B1.  
4. **Mutate chỉ LN_263 (gửi dân) + LN_272 (chuyển 1 bước) + LN_274 (xóa).** Deep click giữ blocklist.  
5. **D-01/D-02:** soft-delete; tick đã xoá + Lọc trong LN_274; dọn cả hai mark.  
6. **H-02:** FAIL nghi bug → sổ, không tự ADO.  
7. **Không đụng:** HS dân thật · security payload · full chuỗi quy trình sau MTTQ (smoke 1 bước đủ).

## Replay

`projects/MTTQ/testcases/_run-monkey-w2-cases.mjs`  
`results/lang-nghe-rft/<YYYY-MM-DD>-monkey-w2/`

---

**[Morgan] Bản 2 — 14 TC, 1 charter, 5 chỗ hở (Q1–Q5).** Đã nhận toàn bộ #1…#8.

Gõ `ok` để gen TC + charter + skeleton runner; hoặc chỉnh tiếp trước khi gen.
