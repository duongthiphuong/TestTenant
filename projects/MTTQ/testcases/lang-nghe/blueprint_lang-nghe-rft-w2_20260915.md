# Blueprint — RFT wave 2 (STT 4 · 8 · 12 · 14 · 15) — **ĐÃ DUYỆT** (Phuong: tự đo hết 2026-09-15)

**Spec:** `docs/Yêu cầu chỉnh sửa Lắng nghe dân nói.xlsx` + `docs/RFT-EXCEL-2026-09-15.md`  
**Phạm vi:** Web only (D-RFT-84) · prefix tiếp `LN_215`…  
**Không gồm:** STT 1–3, 13 (doing/new) · App · STT đã đo sáng (5–7,9–11,16)

Đã nạp: format · techniques · learnings MTTQ (không gen BVA bịa · fixture QA-AUTOTEST · ★ cleanup · ST đủ chuyển ✗ · chỗ chọi form cũ → đo + Q-77).

---

```
FEATURE: Lắng nghe — RFT wave 2     prefix LN_215…248     dự kiến 28+6 monkey TC + 4 charter
│
├─ UC-01  Chỉ gửi khi đã ĐK + autofill (STT 4) ..................... 6 TC
│  ├─ [DT]  Guest vs đã đăng nhập ................................. 2
│  │   ├─ Guest/chưa ĐN: không gửi được (chặn / đẩy login)   LN_215  High
│  │   └─ Đã ĐN (dan_A): gửi được                             LN_216  High
│  ├─ [EP]  Autofill form gửi từ profile .......................... 1
│  │   └─ Điền sẵn: họ tên · SĐT · đối tượng · địa chỉ         LN_217  High
│  ├─ [EG]  Đoán lỗi .............................................. 2
│  │   ├─ Sửa 1 field autofill rồi gửi — lưu đúng bản sửa     LN_218  Medium
│  │   └─ Quan sát còn «ẩn danh» / CAPTCHA? (đối chiếu STT4)  LN_219  High
│  ├─ [CL]  Checklist form gửi (presence rule STT4) ............... 1
│  │   └─ Không còn đường gửi không cần tài khoản (nếu build) LN_220  High
│  ├─ [BVA] — ...................................................... ⚠0  (Q1)
│  └─ [ET]  Charter ET-W2-01 · form gửi guest+login · 45p
│
├─ UC-02  «Bạn thuộc đối tượng» trên thông tin người dùng (STT 8) .. 5 TC
│  ├─ [EP]  Field trên hồ sơ / thông tin cá nhân dân .............. 2
│  │   ├─ Có field «Bạn thuộc đối tượng»                      LN_221  High
│  │   └─ Chọn 1 giá trị seed (vd Nông dân) → Lưu OK          LN_222  High
│  ├─ [DT]  Profile → form gửi ................................... 1
│  │   └─ Đổi đối tượng trên profile → form gửi autofill mới  LN_223  High
│  ├─ [EG]  Để trống / bỏ chọn (nếu UI cho) — đo hành vi      LN_224  Medium
│  ├─ [CL]  Control select/multi — quan sát, không bịa rule   LN_225  Low
│  ├─ [BVA] — ...................................................... ⚠0  (Q2)
│  └─ [ET]  (gộp ET-W2-01)
│
├─ UC-03  Đánh giá đạt/không đạt ngành dọc (STT 12) ............... 7 TC
│  ├─ [ST]  Chuyển hợp lệ ......................................... 4
│  │   ├─ Sau hoàn thành trả lời → có luồng gửi cấp thẩm quyền LN_226 High
│  │   ├─ MTTQ tỉnh đánh giá MTTQ xã = Đạt → đóng/OK         LN_227  High
│  │   ├─ Đánh giá = Không đạt → trả lại XL chính (M-20)     LN_228  High
│  │   └─ 1 nhánh HĐND tỉnh↔xã hoặc UBND tỉnh↔xã/sở (đại diện) LN_229 Medium
│  ├─ [ST]  Chuyển ✗ .............................................. 2
│  │   ├─ ✗ Đánh giá khi chưa hoàn thành trả lời             LN_230  Medium
│  │   └─ ✗ Đơn vị sai ngành dọc (vd MTTQ đánh giá HĐND) — đo LN_231  Medium
│  ├─ [EG]  Thiếu nút/luồng trên build → BLOCKED không Failed LN_232  Low
│  ├─ [BVA] — ...................................................... – 
│  └─ [ET]  Charter ET-W2-02 · đánh giá ngành dọc · 60p
│
├─ UC-04  Quy trình xã ↔ xã cùng loại (STT 14) .................... 6 TC
│  ├─ [ST]  Chuyển hợp lệ ......................................... 3
│  │   ├─ MTTQ xã A → MTTQ xã B (đơn vị đang XL = B)         LN_233  High
│  │   ├─ HĐND xã A → HĐND xã B                               LN_234  Medium
│  │   └─ UBND xã A → UBND xã B                               LN_235  Medium
│  ├─ [ST]  Chuyển ✗ .............................................. 1
│  │   └─ ✗ MTTQ xã → HĐND xã (khác loại) bị chặn/không chọn LN_236  High
│  ├─ [EG]  Log + tên xã nhận (A-07); hạn XL không rỗng       LN_237  High
│  ├─ [EG]  Lý do khi chuyển sai địa bàn (M-21) — đo          LN_238  Medium
│  └─ [ET]  Charter ET-W2-03 · chuyển xã–xã · 45p
│
├─ UC-05  Bước đầu Ban Dân chủ GS&PBXH (STT 15) ................... 4 TC
│  ├─ [ST]  Chuyển hợp lệ ......................................... 2
│  │   ├─ Dân gửi → HS vào hàng đợi Ban DC (không nhảy MTTQ) LN_239  High
│  │   └─ Ban duyệt/biên soạn → MTTQ phân loại               LN_240  High
│  ├─ [ST]  Chuyển ✗ .............................................. 1
│  │   └─ ✗ MTTQ phân loại khi chưa qua Ban (nếu UI lộ)      LN_241  Medium
│  ├─ [DT]  Ban DC và MTTQ = 2 vai trò/2 queue (C-08)         LN_242  High
│  ├─ [EG]  Từ chối đầu luồng / dân sửa gửi lại → Q-62 BLOCKED  (không sinh TC cứng)
│  └─ [BVA] — ...................................................... –
│
├─ UC-06  Monkey exploratory (bổ sung 16/09 · QA gom) ............. 6 TC
│  ├─ [EG]  Tra cứu fuzz không 500/stack                      LN_243  Medium
│  ├─ [EG]  Tin tức ?Search= rỗng không crash                 LN_244  Low
│  ├─ [EG]  Ban mở Detail HS CreateManual cùng xã (STT 15)    LN_245  High
│  ├─ [DT]  Ban vs MTTQ API/detail cùng HS (STT 15)           LN_246  High
│  ├─ [EG]  Form dân login: quan sát ward+CAPTCHA (không gửi) LN_247  Medium
│  ├─ [CL]  MTTQ deep read-only (Xem thêm/Lịch sử)            LN_248  Medium
│  └─ [ET]  Charter ET-MONKEY-01 · 30p / `_run-monkey-cases.mjs`
│
└─ ⚠ CHỖ HỞ — cần quyết trước / trong lúc gen
   ├─ Q1  STT4 vs form `/gui-phan-anh` còn ẩn danh+CAPTCHA (Q-77): chấm Failed theo STT4
   │      hay đo + ghi nhận lệch build? → ảnh hưởng LN_215/219/220
   ├─ Q2  Profile «đối tượng»: bắt buộc? 1 hay multi? → LN_224/225; BVA ⚠0
   ├─ Q3  STT12: UI đánh giá nằm ở đâu (chi tiết HS / bước mới / báo cáo)?
   │      → nếu không rõ: gen presence + BLOCKED khi thiếu màn
   ├─ Q4  STT14: có đủ 2 xã test QA-AUTOTEST cùng loại không? thiếu → BLOCKED chuỗi
   ├─ Q5  STT15: tài khoản Ban DC GS&PBXH trên UAT? thiếu → BLOCKED LN_239…242
   └─ ○   STT4 cần tài khoản dân tự ĐK — Register web từng «không cho phép tự ĐK»
          (probe 09/09): có TK test `dan_A` thì đo login+gửi; ĐK mới = ngoài scope nếu STT2 còn new

MA TRẬN PHỦ                 EP   BVA   DT   ST   EG   CL   ET
  UC-01 STT4                 1    ⚠0    2    –    2    1    1
  UC-02 STT8                 2    ⚠0    1    –    1    1    (gộp)
  UC-03 STT12                –    –     –    6    1    –    1
  UC-04 STT14                –    –     –    4    2    –    1
  UC-05 STT15                –    –     1    3    ○    –    –
```

**Tổng:** 6+5+7+6+4 = **28 TC** · **3 charter** · **5 chỗ hở** (Q1–Q5).

### Giả định tạm (ghi vào TC, không nâng thành luật cứng)

- Web only; không App.
- Dùng alias `dan_A` / cán bộ `admin` / đơn vị QA-AUTOTEST; ★ cleanup prefix `QA-AUTOTEST-W2`.
- D-06 C-08 · M-20 · M-21 · A-07 dùng làm **bất biến đo được**; chỗ Excel mơ hồ → BLOCKED/ghi nhận, không Failed oan.
- Không BVA ngưỡng (spec không số).

### Cố ý chưa gen

- STT 2–3 (new), STT 13 (doing), lane security, App.
- Luồng dân sửa+gửi lại sau từ chối Ban (Q-62) — chỉ nhắc trong chỗ hở.
