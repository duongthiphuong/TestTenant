# Blueprint — Chấm công vào/ra (web ca + giả lập Terminals)

> **Cổng cứng K-05** — trả lời `ok` rồi mới sinh TC.  
> Prefix: **`SATCK`** · QA (Phuong) chốt 2026-12-18 (làm rõ Q1–Q5).  
> Quyết định nghiệp vụ: `decisions.md` **D-08**.

```
┌─ Luồng E2E ──────────────────────────────────────────────────────────┐
│ 1. Web https://i-attendance.ddns.net/sgddtlangson                     │
│    · Trường: «Trường học của Trang» (tên đầu / không dùng Tranggg…) │
│    · Mã trường = 00000000 → tạo **thiết bị** gắn trường này          │
│      (1 TB / trường; mã TB = QA-AUTOTEST-TB-{ts}, không nhầm 00000000)│
│    · Tạo ca Sáng seed (giờ có thể đổi):                               │
│      Bắt đầu 08:00 · Muộn từ 08:15 · Về sớm 10:30 · Kết thúc 11:00  │
│    · Tạo HS mới QA-AUTOTEST-CK-HS-{ts}                                │
│ 2. Giả lập https://qc-gialap.ddns.net/Terminals (alias terminal_sim_A) │
│    · Ô đặt giờ · chọn vân tay · Điểm danh · mã tùy nhập               │
│ 3. /khai-bao/chua-anh-xa → gán định danh → HS vừa tạo                 │
│ 4. Verify: /bao-cao/diem-danh + /giam-sat/truc-tiep                   │
└───────────────────────────────────────────────────────────────────────┘
```

## Nhãn kết quả trên web (QA chốt)

Bốn nhãn dùng trong expected: **đúng giờ** · **muộn** · **ngoài ca** · **về sớm**.

| Tình huống (seed ca 08:00 / 08:15 / 10:30 / 11:00) | Nhãn kỳ vọng |
|-----------------------------------------------------|--------------|
| Vào `t < 08:00` (đi sớm — chưa có nhãn riêng) | **ngoài ca** (D-08) |
| Vào `08:00 ≤ t < 08:15` | **đúng giờ** |
| Vào `08:15 ≤ t ≤ 11:00` | **muộn** |
| Vào hoặc ra `t` ngoài mọi ca đang hiệu lực (khác đi sớm trước Bắt đầu) | **ngoài ca** |
| Ra `t <` mốc về sớm (seed 10:30) | **về sớm** |
| Ra `10:30 ≤ t ≤ 11:00` | **đúng giờ** *(ra trong khung)* |
| Ra `t > 11:00` | **ngoài ca** |

Mốc về sớm **set giờ nào cũng được** — seed TC dùng 10:30 cho dễ BVA; case khác được đổi mốc.

**Cho phép nhiều lần chấm** cùng HS trong ngày (QA chốt).

## BẢNG HAPPY PATH

| UC | Đầu vào hợp lệ | Vai trò | Case |
|----|----------------|---------|------|
| UC-01 Seed TB+Ca+HS | mới QA-AUTOTEST | admin_A | SATCK_01–03 |
| UC-02 Map định danh | mã FP → HS | admin_A | SATCK_10–11 |
| UC-03 Vào ngoài ca (sớm) / đúng giờ / muộn | giờ giả lập | terminal_sim_A | SATCK_20–22 |
| UC-04 Về sớm / ra đúng / ngoài ca | vào+ra | terminal_sim_A | SATCK_30–32 |
| UC-05 Ca chồng chéo | 2 ca giao nhau | admin_A + sim | SATCK_60–62 |
| UC-06 Chấm lần 2 | cùng HS | terminal_sim_A | SATCK_50 |

## FEATURE: Chấm công E2E · prefix `SATCK` · dự kiến ~36–42 TC + 1 charter ET

```
FEATURE: Chấm công vào/ra (ca web + Terminals)   prefix SATCK
│
├─ UC-01  Seed: TB gắn trường mã 00000000 + ca + HS ......... ~4 TC
│  ├─ [EG]  Tạo TB gắn «Trường học của Trang» (mã trường 00000000)  SATCK_01  P0
│  ├─ [EG]  Tạo ca Sáng seed 08:00/08:15/10:30/11:00 ............... SATCK_02  P0
│  ├─ [EG]  Tạo HS QA-AUTOTEST-CK-HS-{ts} ........................... SATCK_03  P0
│  └─ [EG]  Cleanup chuỗi (cuối batch) .............................. SATCK_99  P1
│
├─ UC-02  Giả lập + ánh xạ .......................................... ~4 TC
│  ├─ [EG]  Login Terminals + vân tay + ĐD + mã tùy nhập ............ SATCK_10  P0
│  ├─ [EG]  Chưa ánh xạ → gán đúng HS vừa tạo ...................... SATCK_11  P0
│  ├─ [EG]  Bản ghi trước khi gán — hiện ở chưa ánh xạ ............. SATCK_12  P1
│  └─ [EG]  Gán HS khác trường — không map / báo lỗi ............... SATCK_13  P2
│
├─ UC-03  VÀO — EP + BVA (08:00 / 08:15) ............................ ~8 TC
│  ├─ [EP]  Đi sớm 07:30 → ngoài ca ................................ SATCK_20  P0
│  ├─ [EP]  Đúng giờ 08:05 → đúng giờ .............................. SATCK_21  P0
│  ├─ [EP]  Muộn 08:20 → muộn ...................................... SATCK_22  P0
│  ├─ [BVA] 07:59 → ngoài ca ....................................... SATCK_23  P0
│  ├─ [BVA] 08:00 → đúng giờ ....................................... SATCK_24  P0
│  ├─ [BVA] 08:14 → đúng giờ ....................................... SATCK_25  P0
│  ├─ [BVA] 08:15 → muộn ........................................... SATCK_26  P0
│  └─ [BVA] 08:16 → muộn ........................................... SATCK_27  P1
│
├─ UC-04  RA — EP + BVA (10:30 / 11:00) + ngoài ca .................. ~8 TC
│  ├─ [EP]  Ra 10:00 → về sớm ...................................... SATCK_30  P0
│  ├─ [EP]  Ra 10:45 → đúng giờ .................................... SATCK_31  P0
│  ├─ [EP]  Ra 11:15 → ngoài ca .................................... SATCK_32  P0
│  ├─ [BVA] 10:29 → về sớm ......................................... SATCK_33  P0
│  ├─ [BVA] 10:30 → đúng giờ ....................................... SATCK_34  P0
│  ├─ [BVA] 11:00 → đúng giờ ....................................... SATCK_35  P0
│  └─ [BVA] 11:01 → ngoài ca ....................................... SATCK_36  P0
│
├─ UC-05  DT tổ hợp vào×ra ......................................... ~3 TC
│  ├─ [DT]  Vào đúng + về sớm ...................................... SATCK_40  P1
│  ├─ [DT]  Vào muộn + ra đúng giờ ................................. SATCK_41  P1
│  └─ [DT]  Vào ngoài ca (trước 08:00) + ra ngoài ca ............... SATCK_42  P2
│
├─ UC-06  Lặp chấm + EG ............................................. ~5 TC
│  ├─ [EP]  Chấm lần 2 cùng HS/ngày — vẫn ghi nhận ................. SATCK_50  P0
│  ├─ [EG]  Vào ngoài ca (vd 06:00 hoặc 14:00, 1 ca Sáng) .......... SATCK_51  P1
│  ├─ [EG]  TB không thuộc trường / thiếu TB ....................... SATCK_52  P1
│  ├─ [EG]  Không chọn vân tay / mã rỗng ........................... SATCK_53  P2
│  └─ [EG]  Lịch sử ↔ giám sát trực tiếp khớp 1 bản ghi ........... SATCK_54  P0
│
├─ UC-07  Ca chồng chéo (mới theo QA) ............................... ~5 TC
│  ├─ [EG]  Tạo Ca-A 08:00–11:00 + Ca-B 10:00–12:00 cùng trường .... SATCK_60  P0
│  ├─ [DT]  Chấm lúc 10:30 (giao nhau) — nhãn theo rule hệ ......... SATCK_61  P0
│  ├─ [DT]  Chấm lúc 09:00 (chỉ Ca-A) — đúng giờ / muộn theo A ..... SATCK_62  P1
│  ├─ [DT]  Chấm lúc 11:30 (chỉ Ca-B) — đúng/muộn theo B ........... SATCK_63  P1
│  └─ [EG]  Hai ca trùng nguyên khung — cho phép / chặn tạo ca ..... SATCK_64  P2
│
└─ [ET]  Charter ET-CK-01 · nhãn UI thực + ca chồng · 45'
```

## MA TRẬN PHỦ

| UC | EP | BVA | DT | ST | EG | ET |
|----|----|-----|----|----|----|-----|
| UC-01 Seed | – | – | – | – | 4 | – |
| UC-02 Map | – | – | – | – | 4 | – |
| UC-03 Vào | 3 | 5 | – | – | – | – |
| UC-04 Ra | 3 | 4 | – | – | – | – |
| UC-05 DT vào×ra | – | – | 3 | – | – | – |
| UC-06 Lặp/EG | 1 | – | – | – | 4 | 1 |
| UC-07 Chồng ca | – | – | 3 | – | 2 | – |

## MA TRẬN CONTROL

| Control | Mặc định | Hợp lệ | Biến thể | Không hợp lệ | Biên |
|---------|----------|--------|----------|--------------|------|
| Ô đặt giờ | giờ hệ | 08:05 | mọi mốc seed | – | 07:59…08:16 · 10:29…11:01 |
| Vân tay | chọn | 1 mẫu | – | không chọn | – |
| Mã tùy nhập | bất kỳ | `QA-AUTOTEST-FP-{ts}` | ngắn | rỗng | – |
| Mã trường | – | **00000000** | – | – | – |
| Thiết bị | gắn trường 00000000 | `QA-AUTOTEST-TB-*` | – | TB trường khác | – |
| Ca chồng | 1 ca | 2 ca giao nhau | trùng khung | – | điểm giờ giao |

## Ngoài phạm vi / Not test

- Máy vật lý thật · Face / thẻ trên giả lập  
- Chiều / Tối (trừ khi case chồng ca cần Ca-B loại khác — mặc định cả Sáng hoặc 1 Sáng+1 tùy UI)  
- Đa thiết bị đồng bộ · Responsive 7 viewport  

## ⚠ CHỖ HỞ còn lại (không chặn gen — ghi ASSUMPTION trong TC)

| # | Nội dung | Xử lý khi gen |
|---|----------|----------------|
| A1 | ~(đã chốt)_ Đi sớm → **ngoài ca** | D-08 |
| A2 | Lúc **giao hai ca** (10:30) hệ chọn ca nào / nhãn nào | SATCK_61: đo thực tế; expected «khớp 1 trong 2 ca đang hiệu lực, không 5xx»; nhãn cụ thể ghi nhận |
| A3 | Field tạo TB gắn trường mã 00000000 (dropdown trường / nhập mã) | Bước TC: chọn đúng trường có mã 00000000 |

## Fixture & cleanup (D-01)

| Fixture | Tiền tố / giá trị | Dọn |
|---------|-------------------|-----|
| Trường | có sẵn mã **00000000** «Trường học của Trang» | không xoá trường |
| Thiết bị | `QA-AUTOTEST-TB-{ts}` gắn trường trên | SATCK_99 |
| Ca | `QA-AUTOTEST-CK-CA-{ts}` (+ Ca-B chồng) | SATCK_99 |
| HS | `QA-AUTOTEST-CK-HS-{ts}` | SATCK_99 |
| FP giả lập | `QA-AUTOTEST-FP-{ts}` | gỡ map nếu có |

## Liên hệ bộ cũ

SATCA_* = form ca — không regenerate. Seed giờ CK bám D-05/D-08.

---

## Lịch sử duyệt

- QA `ok` blueprint 2026-12-18 → gen 36 TC + charter  
- Jordan → QA `tất cả` #1–#9 → 37 TC (thêm `SATCK_53b`) · `SATCK_99` cuối sheet  
- **Không áp** phát sinh #10 Face / #11 Chiều-Tối (ngoài blueprint)