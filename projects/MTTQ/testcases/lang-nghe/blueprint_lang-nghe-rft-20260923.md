# Blueprint — RFT 23/09 delta (STT 18 · 19 + regression 15) — **ĐÃ DUYỆT** (Phuong: implement plan 2026-09-23)

**Spec:** `docs/Yêu cầu chỉnh sửa Lắng nghe dân nói.xlsx` + `docs/RFT-EXCEL-2026-09-23.md`  
**Phạm vi:** Web (D-RFT-84) · prefix `LN_249`…`LN_260` · + charter ET mobile viewport  
**Không gồm:** STT 1–3, 13, 20–21 · regenerate 4–12, 14, 16 · App native

Đã nạp: format · techniques · learnings MTTQ (cleanup D-01 · không BVA bịa · fixture QA-AUTOTEST · ★ cleanup · ST đủ ✗ · chỗ hở → pending).

---

```
FEATURE: Lắng nghe — RFT 23/09 delta     prefix LN_249…260     dự kiến 12 TC + 2 charter
│
├─ UC-01  Bước 1 = Ban DC TỈNH (STT 18) ........................ 7 TC
│  ├─ [ST]  Chuyển hợp lệ ....................................... 3
│  │   ├─ KN dân cấp xã → hàng đợi Ban DC TỈNH              LN_249  High
│  │   ├─ KN dân cấp tỉnh → Ban DC TỈNH                     LN_250  High
│  │   └─ Ban DC TỈNH biên soạn → gửi MTTQ tỉnh hoặc xã     LN_251  High
│  ├─ [ST]  Chuyển ✗ ............................................ 1
│  │   └─ ✗ Ban DC xã không còn là bước tiếp nhận đầu (đo)  LN_252  High
│  ├─ [EG]  CreateManual tách khỏi STT 19 ....................... 1
│  │   └─ CreateManual (không import): quan sát có/không Ban  LN_253  Medium
│  ├─ [CL]  Presence queue Ban DC TỈNH .......................... 1
│  │   └─ Alias ban_tinh thấy nút biên soạn/chuyển trên HS  LN_254  Medium
│  └─ [ET]  Charter ET-RFT23-01 · luồng bước 1 · 45p
│
├─ UC-02  Import bỏ qua Ban DC (STT 19) ........................ 4 TC
│  ├─ [ST]  Import → không vào queue Ban DC ..................... 1  LN_255  High
│  ├─ [ST]  Import → bước tiếp theo (đo; Q-98 nếu mơ hồ) ....... 1  LN_256  High
│  ├─ [DT]  Import vs gửi dân cùng địa bàn — 2 đường khác bước . 1  LN_257  High
│  └─ [EG]  Import file lỗi (probe) — không 5xx; không suy ngưỡng LN_258  Medium
│
├─ UC-03  Regression STT 15 bị đụng ............................ 2 TC
│  ├─ [ST]  Recheck LN_239 dưới STT 18 (Ban xã vs TỈNH) ........ 1  LN_259  High
│  └─ [ST]  Recheck LN_240 chuỗi Ban→MTTQ dưới STT 18 .......... 1  LN_260  High
│
└─ ⚠ CHỖ HỞ — pending Q-MTTQ-97…99
   ├─ Q1  STT 18 hủy hoàn toàn Ban DC xã như bước 1? → Q-97
   ├─ Q2  Import vào bước nào sau khi bỏ Ban DC? → Q-98
   └─ Q3  Sheet hồ sơ mẫu (Ban xã) cập nhật theo 18 chưa? → Q-99

MA TRẬN PHỦ                EP   BVA   DT   ST   EG   CL   ET
  UC-01 STT 18              –    –     –    4    1    1    1
  UC-02 STT 19              –    –     1    2    1    –    –
  UC-03 Regress 15          –    –     –    2    –    –    –
```

**Charter ET-RFT23-02:** viewport mobile Web (`iPhone 12` / `Pixel 5`) — `/`, `/gui-phan-anh`, `/tra-cuu`, `/tin-tuc` · 20p · không assert App native.
