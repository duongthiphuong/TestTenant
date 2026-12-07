# Blueprint — INT-02 bổ sung: chuỗi đa role · hiển thị hồ sơ · quyền sau chuyển (2026-12-07)

> **Trạng thái: QA bảo bổ sung + đo + review + chạy (2026-12-07).** G1+G2+G3 áp dụng theo lệnh «bổ sung đi».
> Mode: manual · Sheet đích: «phân quyền» · ID `INT02_391…412` · TC: `tc-data/chuoi-role-20261207.mjs` · runner: `chay-chuoi-role-20261207.mjs`
> Đo trước gen: `results/phanquyen/202612071207-do-chuoi-role/` (quan sát, không chấm bug).
> Nguồn: R-01, R-08, R-09, R-02a · Q-MTTQ-119, 165, 182 · README lượt 03/10 4/7 fail (lịch sử).
>
> **Quan sát UAT 07/12 (tóm):** CreateManual tỉnh → holder **Ủy ban MTTQ tỉnh** (không còn chữ Ban) · người tạo **thấy** Processing+detail · Ban tỉnh login OK, thấy cùng HS · Ban xã **login FAIL** · chuỗi đúng vai MTTQ→HĐND→UBND→Sở **4/4 OK** · đơn vị chưa tới **404**.

## 0. Phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (đã có / không gen lại) |
|---|---|
| Login đúng alias từng chặng Ban → MTTQ → HĐND → UBND → Sở (tỉnh) và MTTQ → HĐND → UBND (xã) | Ma trận nút đầy đủ mọi thao tác × mọi role (`INT02_001…`) |
| Sau mỗi lần chuyển: đơn vị mới thấy ở «Đang xử lý»; đơn vị cũ thấy ở «Theo dõi»; đơn vị chưa tới không thấy | Đúng/sai nhãn bước quy trình (WF / QT) |
| Mở chi tiết bằng list + URL thẳng; IDOR đơn vị ngoài luồng | XSS / SQLi / CSRF (lane security; R-43) |
| Gap Q-119 · Q-165 · Q-182 (case ghi `[PENDING]` khi BA chưa chốt) | File kết quả / upload (`INT02_311…390`) |
| R-38: mỗi case tạo HS `QA-AUTOTEST` mới; «Sau case» soft-delete + verify | Dùng HS có sẵn trên UAT |

## 1. Đề xuất gộp (QA chọn tên G1/G2/G3 — R-52: không nêu tên = không duyệt gộp)

| Mã | Đề xuất | Nếu không duyệt |
|---|---|---|
| **G1** | Droplist «Chế độ xem»: **không** sinh lại đủ mục 3 checklist (mặc định/ Esc/… đã có INT-02). Chỉ case sau chuyển trong chuỗi + Ban | Sinh đủ droplist mục 3 cho control này (~12 TC) |
| **G2** | Mỗi hop chỉ assert: list Processing/Following + mở chi tiết + **có/không nút chuyển bước** (không liệt kê mọi nút tiến độ/file/hủy) | Nhân thêm case từng nút theo checklist mục 16 |
| **G3** | Chuỗi tỉnh 5 hop gộp thành **1 case ST dài** `INT02_401` (bước theo từng role) + 1 case dọn; mỗi hop Fail ghi chặng nào. Riêng âm/IDOR tách case | Tách mỗi hop thành case riêng (~10 TC thay vì 1+âm) |

## 2. Phân tích requirement

| Mục | Nội dung |
|---|---|
| Actors | `QA-AT-ban-tinh` · `QA-AT-mttq-tinh` · `QA-AT-hdnd-tinh` · `QA-AT-ubnd-tinh` · `QA-AT-songanh` · `QA-AT-mttq-xa-a` · `QA-AT-hdnd-xa-a` · `QA-AT-ubnd-xa-a` · `QA-AUTOTEST-ban-xa` · `QA-AT-mttq-xa-b` (âm địa bàn) · `QA-AT-admin-super` (dọn) |
| Rule cứng | R-01 xem suốt vòng đời sau khi đã tham gia · R-08 Theo dõi ≠ chưa tới lượt · R-09 chỉ hồ sơ đã gửi tới · R-02a thao tác khi đang giữ |
| Chưa chốt | Q-119 người tạo có «đã tham gia» khi HS vừa vào Ban? · Q-165 phạm vi Ban tỉnh/xã · Q-182 Ban xã còn/bỏ/gộp |
| Control | Droplist «Chế độ xem» (`Đang xử lý` / `Theo dõi`) · nút chuyển bước · màn chi tiết · URL `/admin/Petitions/...` |
| Prefix | `INT02` · bắt đầu **391** |

## 3. Cây blueprint

```
FEATURE: INT-02 chuỗi đa role · hiển thị · quyền sau chuyển
         prefix INT02    dự kiến 22 TC + 1 charter   (nếu duyệt G1+G2+G3)
         không duyệt G3 → ~31 TC; không G1 → +~12; không G2 → +~15

│
├─ UC-01  Người tạo vs B1 Ban (Q-MTTQ-119) .............................. 3 TC
│  ├─ [AUTHZ] MTTQ tỉnh tạo HS cấp tỉnh → holder Ban
│  │   ├─ List: Đang xử lý / Theo dõi / (nếu có) chế độ khác — ghi có/không mã HS
│  │   │  Kỳ vọng cứng khi BA chốt; chưa chốt → [PENDING Q-119] + sàn:
│  │   │  không 5xx/stack                            INT02_391  P0
│  │   └─ Mở chi tiết bằng URL id vừa tạo — 200 có nội dung hay 404/Từ chối
│  │      [PENDING Q-119] + sàn không lộ stack       INT02_392  P0
│  └─ [AUTHZ] Sau Ban chuyển sang MTTQ: người tạo (MTTQ) thấy ở
│      Đang xử lý (đang giữ) — khớp R-01 nếu Q-119 = «đã tham gia»;
│      nếu Q-119 = chưa tham gia lúc tạo thì case này vẫn chấm theo R-01
│      sau khi đơn vị MTTQ nhận                                INT02_393  P1
│
├─ UC-02  Phạm vi Ban tỉnh (Q-MTTQ-165) ................................. 4 TC
│  ├─ [AUTHZ] Ban tỉnh thấy HS đã gửi tới Ban (Đang xử lý) + mở chi tiết
│  │   + có nút chuyển (G2)                              INT02_394  P0
│  ├─ [AUTHZ] Ban tỉnh KHÔNG thấy HS chưa gửi tới Ban
│  │   (HS mới tạo đang chờ / ở đơn vị khác — dựng bằng CreateManual
│  │   rồi chưa chuyển vào Ban nếu hệ cho phép; không dựng được → Blocked)
│  │   [PENDING Q-165 phần «chỉ đã gửi tới» vs «như MTTQ tỉnh»] INT02_395  P0
│  ├─ [ST] Ban tỉnh tạo HS thủ công (R-11): ghi bước + đơn vị giữ sau tạo
│  │   [PENDING Q-165 (3)] — sàn: tạo được, có mã, không 5xx   INT02_396  P1
│  └─ [AUTHZ] Ban chuyển đi → Ban thấy ở Theo dõi; không còn nút chuyển
│      (R-01 + R-02a)                                    INT02_397  P0
│
├─ UC-03  Ban xã (Q-MTTQ-182 + Q-165) ................................... 3 TC
│  ├─ [EG] Login `QA-AUTOTEST-ban-xa` — vào được / Obsolete / AccessDenied
│  │   → ghi nhận; chưa chốt Q-182 thì không Fail chỉ vì không thấy role
│  │   (BLOCKED FEATURE/ACCOUNT nếu không login được)    INT02_398  P1
│  ├─ [AUTHZ] Ban xã × HS QT_XA ở B1 cùng địa bàn — list + detail
│  │   [PENDING Q-182, Q-165]                            INT02_399  P1
│  └─ [AUTHZ] Ban xã × HS cấp tỉnh B1 Ban tỉnh — không thấy (R-09)
│      nếu Ban xã còn hiệu lực; role obsolete → Blocked  INT02_400  P2
│
├─ UC-04  Chuỗi tỉnh Ban→MTTQ→HĐND→UBND→Sở (đúng vai) ................. 5 TC
│  ├─ [ST] (G3) Một HS mới đi đủ 5 chặng; mỗi chặng:
│  │   login đúng role · Đang xử lý có mã · Theo dõi đơn vị trước có mã ·
│  │   đơn vị chặng+2 chưa tới: không có mã · mở detail · có nút chuyển
│  │   (Sở: nút theo bước B5, không bắt buộc «chuyển bước» nếu hết đường)
│  │   Fail ghi rõ chặng (Ban/MTTQ/HĐND/UBND/Sở)         INT02_401  P0
│  ├─ [AUTHZ] Sau chặng MTTQ: HĐND chưa nhận — HĐND không thấy (R-08/R-09)
│  │   (nếu G3 gộp đủ thì case này là nhánh âm tách lúc HS đang ở MTTQ)
│  │                                              INT02_402  P0
│  ├─ [AUTHZ] URL chi tiết HS đang ở UBND — tài khoản Sở chưa được giao
│  │   → chặn (IDOR/route)                               INT02_403  P0
│  ├─ [AUTHZ] URL chi tiết HS đang ở Sở — `QA-AT-mttq-xa-b` (ngoài luồng)
│  │   → chặn                                            INT02_404  P0
│  └─ [EG] «Sau case» soft-delete + tick đã xóa + Lọc; không còn
│      Đang xử lý / Theo dõi mọi alias đã đụng (R-25/R-31) INT02_405  P0
│      (tiên quyết: INT02_401 Pass hoặc vẫn dọn được id đã tạo)
│
├─ UC-05  Chuỗi xã MTTQ→HĐND→UBND ...................................... 3 TC
│  ├─ [ST] (cùng kiểu G3 thu gọn 3 chặng, cùng địa bàn Đình Phong /
│  │   phường fixture)                                   INT02_406  P0
│  ├─ [AUTHZ] Sau MTTQ xã chuyển: HĐND xã thấy Processing; MTTQ xã
│  │   Following; UBND xã chưa tới không thấy            INT02_407  P0
│  └─ [AUTHZ] `QA-AT-mttq-xa-b` không thấy HS xã A sau mọi chặng
│                                                    INT02_408  P0
│
├─ UC-06  Droplist «Chế độ xem» trong ngữ cảnh chuỗi (G1) .............. 2 TC
│  ├─ [CL] Sau chuyển: chọn «Đang xử lý» chỉ còn HS đang giữ;
│  │   chọn «Theo dõi» chỉ HS đã chuyển đi (đơn vị vừa chuyển)
│  │   — 1 case tỉnh (sau Ban→MTTQ)                       INT02_409  P1
│  └─ [CL] F5 giữ / không giữ bộ lọc chế độ xem — ghi nhận;
│      mặc định là «Đang xử lý» (README)                 INT02_410  P2
│      [nếu không duyệt G1: thay bằng đủ mục 3 checklist]
│
├─ UC-07  Quyền thao tác sau chuyển (bổ sung G2) ....................... 2 TC
│  ├─ [AUTHZ] Đơn vị đã chuyển đi: UI không nút chuyển bước;
│  │   phát lại request chuyển (cURL phiên cũ) → 4xx, HS không đổi bước
│  │   (lane: ghi «chỉ chạy khi gọi security»; chưa gọi → Not test R-43)
│  │                                              INT02_411  P0
│  └─ [AUTHZ] Đơn vị đang giữ: chuyển 1 bước thành công; đơn vị nhận
│      thấy Processing trong ≤ N làm mới (không bịa N — chờ tải xong) INT02_412  P0
│
└─ [ET] Charter ET-01 · Đi tay chuỗi tỉnh đủ role · 45 phút
│      Ghi lệch holder / nút / AccessDenied so với R-01/R-09
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen / khi chạy
   ├─ Q1  Q-MTTQ-119 — người tạo có «đã tham gia» khi HS vừa vào Ban?
   │      → khóa kỳ vọng cứng INT02_391, 392 (vẫn sinh case PENDING)
   ├─ Q2  Q-MTTQ-165 — phạm vi Ban tỉnh/xã; HS Ban tự tạo vào bước nào?
   │      → INT02_395, 396, 399
   ├─ Q3  Q-MTTQ-182 — Ban xã còn / bỏ / gộp?
   │      → INT02_398–400 (login fail = Blocked ACCOUNT/FEATURE, không Fail nghiệp vụ)
   ├─ Q4  Alias `QA-AT-ban-tinh` + OU Ban tỉnh còn gắn đúng? (L-68 từng lệch holder)
   │      thiếu → Blocked ACCOUNT hàng loạt UC-02/04
   ├─ Q5  Duyệt G1 / G2 / G3? (xem §1)
   └─ ○  Checklist mục 3 droplist đủ nhánh · mục 16 đủ nút × role · mục 19 XSS/SQLi
         → đề xuất ngoài phạm vi (G1/G2 + lane security); QA muốn đủ thì nói rõ

MA TRẬN PHỦ                 EP   BVA   DT   ST   EG   CL   AUTHZ  ET
  UC-01 Người tạo            –    –     –    –    –    –     3     –
  UC-02 Ban tỉnh             –    –     –    1    –    –     3     –
  UC-03 Ban xã               –    –     –    –    1    –     2     –
  UC-04 Chuỗi tỉnh           –    –     –    1    1    –     3     –
  UC-05 Chuỗi xã             –    –     –    1    –    –     2     –
  UC-06 Chế độ xem           –    –     –    –    –    2     –     –
  UC-07 Quyền sau chuyển     –    –     –    –    –    –     2     1
```

## 4. BẢNG HAPPY PATH

| UC | Đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời | Case |
|---|---|---|---|---|---|
| UC-01 | CreateManual tỉnh | `mttq_tinh` → đọc lại | HS mới | B1 Ban giữ | 391–392 |
| UC-01 | Sau Ban→MTTQ | `mttq_tinh` | cùng HS | MTTQ giữ | 393 |
| UC-02 | HS đã tới Ban | `ban_tinh` | HS mới | B1 | 394 |
| UC-02 | Ban chuyển đi | `ban_tinh` | cùng | Theo dõi | 397 |
| UC-02 | Ban tạo tay | `ban_tinh` | HS mới | sau tạo | 396 |
| UC-04 | Chuỗi 5 chặng | đúng role từng chặng | HS mới | Ban…Sở | 401 |
| UC-05 | Chuỗi 3 chặng xã | mttq/hdnd/ubnd xã A | HS mới | | 406 |
| UC-06 | Đổi chế độ xem | đơn vị vừa chuyển | sau 1 hop | | 409 |
| UC-07 | Đang giữ chuyển | đơn vị giữ | HS mới | | 412 |
| UC-07 | Đã chuyển — UI | đơn vị trước | sau hop | | 411 (UI phần) |

## 5. MA TRẬN CONTROL

| Control / bề mặt | Mặc định | Hợp lệ | Biến thể | Không hợp lệ / âm | Biên |
|---|---|---|---|---|---|
| Droplist Chế độ xem | 410 (mặc định Đang xử lý) | 409 | G1 off → đủ mục 3 | — | — |
| List Processing / Following | — | 394, 397, 401, 406, 407 | — | 395, 402, 408 | — |
| Chi tiết / URL thẳng | — | 394, 401 | 392 PENDING | 403, 404 | — |
| Nút chuyển bước (G2) | — | 394, 412 | — | 397, 411 UI | — |
| Request chuyển trái phiên (R-43) | — | — | — | 411 API | — |
| Login Ban xã | — | 398 nếu còn role | — | Obsolete → Blocked | — |

**Tổng (với G1+G2+G3):** mặc định 1 · hợp lệ ~12 · âm/PENDING ~8 · charter 1 · **≈22 TC**

## 6. Không chép / không Fail oan

- Không lấy kỳ vọng từ quan sát UAT khi còn Q mở (K-01) — dùng `[PENDING Q-…]` + sàn R-28/R-58.
- Không Fail Ban xã chỉ vì ObsoleteRoleNames trước khi Q-182 chốt.
- Không dùng HS `flow-keep-*` có sẵn — R-38.
- Holder B1 thực tế từng là «Ủy ban MTTQ tỉnh» thay Ban (README 2026-10-22) — case ghi đơn vị giữ **đọc được**, đối chiếu cấu hình QT_TINH; lệch cấu hình vs runtime → ghi nhận + Q, không tự chọn kỳ vọng.

## 7. Cổng duyệt

> **[Morgan] Blueprint sẵn sàng — 22 TC dự kiến (G1+G2+G3), 1 charter, 5 chỗ hở (Q1–Q5).**
>
> Trước khi gen, xem giúp:
> 1. Nhánh nào **thừa**?
> 2. Nhánh nào **thiếu**?
> 3. Duyệt **G1 / G2 / G3** không? (gõ rõ tên, vd `ok G1 G2 G3`)
> 4. Priority ổn chưa?
>
> Gõ `ok` (+ tên G nếu duyệt gộp) thì mới sang Phase 4 sinh case vào sheet «phân quyền».
