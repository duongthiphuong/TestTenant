# Blueprint — Luồng mới + phân quyền theo bước (UAT 2026-12-16)

> **Cổng cứng K-05 / H.** Chưa duyệt → không gen TC vào `testcase_MTTQ.xlsx`.
> Căn cứ: `decisions.md` **D-39** · ảnh tay `Downloads\6127489258793670138.jpg` · Phuong xác nhận chuỗi đơn vị.
> Chỗ hở: `pending/` **Q-MTTQ-185…189**.
> Baseline cũ (không dùng làm kỳ vọng đợt này): README §4.1 đo 2026-10-03 · INT02/INT04 theo Ban→MTTQ.

**Prefix đề xuất:** `FLOW26` (một sheet «Luồng mới 12-2026», tối đa 31 ký tự).
**Môi trường:** UAT `https://ubmattran-caobang.ddns.net` · tài khoản alias `QA-AT-*` · dữ liệu tạo mới tiền tố `QA-AUTOTEST` (R-38) · cleanup sau case.
**Trước gen Phase 4:** bắt buộc discover tên bước / action thật (Q-188) — expected ghi tên đo được, không bịa.

---

```
FEATURE: Luồng mới + phân quyền theo bước     prefix FLOW26     dự kiến 72 TC + 2 charter
│
├─ UC-01  Happy path cấp xã (chuỗi D-39) ................................. 8 TC
│  ├─ [ST]  Chuyển bước hợp lệ ........................................... 5
│  │   ├─ Tạo HS cấp xã → đơn vị giữ = MTTQ xã                   FLOW26_01  P0
│  │   ├─ MTTQ xã → chuyển HĐND xã                               FLOW26_02  P0
│  │   ├─ HĐND xã → chuyển UBND xã                               FLOW26_03  P0
│  │   ├─ UBND xã → giải quyết / công khai (theo nút đo được)    FLOW26_04  P0
│  │   └─ E2E một HS mới đi đủ MTTQ xã→HĐND→UBND→KQ              FLOW26_05  P0
│  ├─ [EG]  Đoán lỗi ...................................................... 2
│  │   ├─ Vai HĐND xã không chuyển được khi HS còn ở MTTQ xã     FLOW26_06  P1
│  │   └─ Vai UBND xã không chuyển được khi HS còn ở MTTQ xã     FLOW26_07  P1
│  └─ [ET]  Charter ET-FLOW-XA · soi nút ẩn/overlay · 25 phút
│
├─ UC-02  Happy path cấp tỉnh (chuỗi D-39) ............................... 12 TC
│  ├─ [ST]  Chuyển bước hợp lệ ........................................... 7
│  │   ├─ Tạo HS cấp tỉnh → đơn vị giữ = MTTQ xã                 FLOW26_08  P0
│  │   ├─ MTTQ xã → chuyển Ban dân chủ                           FLOW26_09  P0
│  │   ├─ Ban dân chủ → chuyển HĐND tỉnh                         FLOW26_10  P0
│  │   ├─ HĐND tỉnh → chuyển UBND tỉnh                           FLOW26_11  P0
│  │   ├─ UBND tỉnh → giao sở/ban ngành                          FLOW26_12  P0
│  │   ├─ Sở xử lý → gửi đánh giá / về UBND (theo nút đo được)   FLOW26_13  P0
│  │   └─ E2E một HS mới đi đủ chuỗi tỉnh D-39                   FLOW26_14  P0
│  ├─ [EG]  Đoán lỗi ...................................................... 4
│  │   ├─ Ban DC không xử lý khi HS còn ở MTTQ xã                FLOW26_15  P1
│  │   ├─ HĐND tỉnh không xử lý khi HS còn ở MTTQ xã             FLOW26_16  P1
│  │   ├─ Sở không nhận khi UBND chưa giao                       FLOW26_17  P1
│  │   └─ MTTQ tỉnh (nếu còn role) không giữ bước đầu tỉnh       FLOW26_18  P1  [PENDING Q-186]
│  └─ [ET]  Charter ET-FLOW-TINH · soi nút / đơn vị giữ · 30 phút
│
├─ UC-03  Phân quyền đúng vai tại từng bước (xã) ......................... 18 TC
│  └─ [DT/AUTHZ]  Role × bước × «được chuyển / không» .................... 18
│      Bước giữ = MTTQ xã | HĐND xã | UBND xã
│      Vai đo: MTTQ-X · HĐND-X · UBND-X · Ban-T · MTTQ-T · Viewer-ĐV
│      Mỗi ô: đúng chủ được nút chuyển/xử lý · sai chủ không có nút / API từ chối
│      ID FLOW26_19…FLOW26_36  · P0 đúng chủ · P1 sai chủ
│
├─ UC-04  Phân quyền đúng vai tại từng bước (tỉnh) ....................... 24 TC
│  └─ [DT/AUTHZ]  Role × bước × «được chuyển / không» .................... 24
│      Bước giữ = MTTQ xã | Ban DC | HĐND-T | UBND-T | Sở
│      Vai đo: MTTQ-X · Ban-T · HĐND-T · UBND-T · Sở · Viewer-T
│      (+ MTTQ-T chỉ khi Q-186 chốt còn/không — tạm [PENDING])
│      ID FLOW26_37…FLOW26_60  · P0 đúng chủ · P1 sai chủ
│
├─ UC-05  Chuyển không hợp lệ / nhảy bước ................................ 6 TC
│  └─ [ST]  ✗ chuyển sai hướng ........................................... 6
│      ├─ UBND xã ✗ → MTTQ xã (lùi)                            FLOW26_61  P2  [PENDING Q-185]
│      ├─ MTTQ xã (tỉnh) ✗ → HĐND tỉnh (bỏ Ban)                FLOW26_62  P1  [PENDING Q-185]
│      ├─ Ban DC ✗ → Sở (bỏ HĐND+UBND)                         FLOW26_63  P1  [PENDING Q-185]
│      ├─ HĐND tỉnh ✗ → Sở trực tiếp                           FLOW26_64  P1  [PENDING Q-185]
│      ├─ Trả kết quả / giải quyết ngay từ MTTQ xã (còn R-15?) FLOW26_65  P0  [PENDING Q-185]
│      └─ Trả lại / quay bước trước (nếu còn nút)              FLOW26_66  P2  [PENDING Q-188]
│
├─ UC-06  Hủy tiếp nhận sau đổi cổng ..................................... 4 TC
│  └─ [ST/AUTHZ] ......................................................... 4
│      ├─ Có nút Hủy ở bước MTTQ xã đầu (xã)                   FLOW26_67  P1  [PENDING Q-187]
│      ├─ Có nút Hủy ở bước Ban DC (tỉnh)                      FLOW26_68  P1  [PENDING Q-187]
│      ├─ Sau Hủy = CANCELLED · không tiếp nhận lại (D-32)     FLOW26_69  P0  [PENDING Q-187]
│      └─ Vai không đúng bước ✗ Hủy                            FLOW26_70  P1  [PENDING Q-187]
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen (hoặc gen với [PENDING] → BLOCKED lúc chạy)
   ├─ Q-185  Chuỗi tuần tự bắt buộc vs phân loại / giải quyết ngay?  →  ảnh hưởng UC-01/02/05 (~20 TC)
   ├─ Q-186  MTTQ_TINH còn bước nào trên QT_TINH?                 →  FLOW26_18 + ô MTTQ-T trong UC-04
   ├─ Q-187  Hủy tiếp nhận gắn bước nào? D-32 còn giữ?            →  UC-06 (4 TC)
   ├─ Q-188  Bảng tên bước + mã action thật trên UAT              →  mọi expected tên bước
   ├─ Q-189  Ban dân chủ tỉnh = BAN_DAN_CHU_TINH + OU nào?        →  FLOW26_09/10 + AUTHZ Ban
   └─ ○    Discover QT_XA / QT_TINH trước Phase 4 (chỉ đọc)

MA TRẬN PHỦ                EP   BVA   DT   ST   EG   CL   ET   AUTHZ
  UC-01 Happy xã            –    –     –    5    2    –    1     –
  UC-02 Happy tỉnh          –    –     –    7    4    –    1     –
  UC-03 PQ theo bước xã     –    –    18    –    –    –    –    18
  UC-04 PQ theo bước tỉnh   –    –    24    –    –    –    –    24
  UC-05 Chuyển ✗            –    –     –    6    –    –    –     –
  UC-06 Hủy                 –    –     –    2    –    –    –     2
```

---

## BẢNG HAPPY PATH (bắt buộc)

| UC | Đầu vào hợp lệ | Vai thực thi chính | Lớp dữ liệu | Vòng đời | Case |
|---|---|---|---|---|---|
| UC-01 | CreateManual / dân gửi **cấp xã** | MTTQ-X → HĐND-X → UBND-X | Tạo mới `QA-AUTOTEST` | NEW → … → công khai/KQ | FLOW26_05 |
| UC-02 | CreateManual / dân gửi **cấp tỉnh** | MTTQ-X → Ban-T → HĐND-T → UBND-T → Sở | Tạo mới `QA-AUTOTEST` | NEW → … → đánh giá/KQ | FLOW26_14 |
| UC-03 | HS dừng đúng 1 bước xã | Đúng chủ bước | Tạo mới rồi đẩy tới bước | Đứng tại bước | FLOW26_19… (ô đúng chủ) |
| UC-04 | HS dừng đúng 1 bước tỉnh | Đúng chủ bước | Tạo mới rồi đẩy tới bước | Đứng tại bước | FLOW26_37… (ô đúng chủ) |

UC nào thiếu happy path → không in blueprint. Đủ.

---

## MA TRẬN ROLE × BƯỚC (kỳ vọng thao tác «chuyển / xử lý»)

Ký hiệu: **C** = được xử lý/chuyển khi đang giữ · **X** = không · **?** = chờ Q-185/186/189 · **–** = ngoài phạm vi đo đợt này

### Cấp xã (D-39)

| Vai \\ Bước đang giữ | MTTQ xã | HĐND xã | UBND xã |
|---|---|---|---|
| `MTTQ_XA_PHUONG` | C | X | X |
| `HDND_XA_PHUONG` | X | C | X |
| `UBND_XA_PHUONG` | X | X | C |
| `BAN_DAN_CHU_TINH` | X | X | X |
| `MTTQ_TINH` | X | X | X |
| `VIEWER_DON_VI` | X (chỉ xem nếu trong phạm vi) | X | X |
| `ADMIN_SUPER` | C* | C* | C* |

\*Super: theo R-06 / ProcessAll — xác nhận lại trên UI đợt chạy (không suy từ grant list).

### Cấp tỉnh (D-39)

| Vai \\ Bước đang giữ | MTTQ xã | Ban dân chủ | HĐND tỉnh | UBND tỉnh | Sở |
|---|---|---|---|---|---|
| `MTTQ_XA_PHUONG` | C | X | X | X | X |
| `BAN_DAN_CHU_TINH` | X | C (?) Q-189 | X | X | X |
| `HDND_TINH` | X | X | C | X | X |
| `UBND_TINH` | X | X | X | C | X |
| `SO_NGANH_UBND_TINH` | X | X | X | X | C (sau giao) |
| `MTTQ_TINH` | ? Q-186 | ? | ? | ? | ? |
| `VIEWER_TINH` | X | X | X | X | X |
| `ADMIN_SUPER` | C* | C* | C* | C* | C* |

---

## MA TRẬN CONTROL

Đợt này **không** gen checklist field form (CreateManual / gửi KN). Scope = workflow + AUTHZ theo bước.
Control liên quan luồng (nút chuyển, dropdown đơn vị nhận, confirm):

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Nút chuyển bước (đúng chủ) | hiển thị khi đang giữ | chọn đơn vị nhận hợp lệ → OK | multi-unit nếu UI có | vai sai / hết giữ | – |
| Dropdown đơn vị nhận | trống / gợi ý | đơn vị đúng cấp tiếp theo | – | đơn vị sai cấp [? Q-185] | – |
| Popup xác nhận chuyển | mở khi bấm | Xác nhận | Đóng/Hủy giữ nguyên bước | – | – |
| Nút Hủy tiếp nhận | [? Q-187] | [? Q-187] | – | sai bước | – |
| Nút Giao sở | chỉ UBND tỉnh | chọn ≥1 sở | nhiều sở nếu UI cho | chưa tới UBND | – |

Tổng control (ước lượng sau discover): mặc định / hợp lệ / không hợp lệ = **sẽ đếm lại khi Q-188 có bảng bước**.

---

## Ngoài phạm vi đợt này (không gen trừ khi QA thêm)

- Regenerate toàn bộ INT02 (310 case) — chỉ **đợt FLOW26**; INT02 cũ đánh dấu lệch D-39 khi chạy lại
- Form đăng ký dân / OTP / import Excel / báo cáo / trình Trung ương (trừ 1 dòng smoke nếu QA yêu cầu)
- Ban xã (`BAN_DAN_CHU_XA_PHUONG`) — vẫn treo Q-182; chuỗi xã mới **không** có Ban

---

## Việc ngay sau khi duyệt blueprint

1. Discover chỉ đọc QT_XA / QT_TINH + 1 HS tạo mới mỗi cấp → điền Q-188 (hoặc đóng bằng bảng đo).
2. QA trả lời Q-185…189 (hoặc chấp nhận case `[PENDING]` → `BLOCKED` lúc chạy).
3. Gõ `ok` (hoặc chỉ định nhánh bỏ/thêm) → Phase 4 gen vào sheet `testcase_MTTQ.xlsx`.

---

## Đã duyệt & xuất (2026-12-16)

- QA: `ok` blueprint → gen 72 TC → Jordan → QA `tất cả` #1–#11 → **73 TC** (`FLOW26_73` đo holder tỉnh).
- Sheet: `Luong moi 12-2026` trong `testcase_MTTQ.xlsx` · draft/scripts: `testcases/luong-moi/`.
- Discover: QT_XA khớp D-39; QT_TINH draft lệch — Q-188 còn mở.
