# Blueprint — Thanh toán QR Wave 1 (CongDuc UAT)

Ngày: 2026-12-01 · mode **manual** · prefix **`CD` / `MV` / `MK` / `AD`**  
Spec: `Docs/inventory-qr-wave1.md` · Env: UAT + mock (D-14) · Tenant: `denkycung`  
**Đã duyệt:** QA gõ `ok` 2026-12-01 · kèm đề xuất A–E.  
**Jordan:** QA chọn `tất cả` 2026-12-01 → đã sửa #1–#6 · workbook **70 TC**.

```
FEATURE: Thanh toán QR (bán vé + công đức + mock)     dự kiến ~78 TC + 3 charter
│
├─ UC-01  Công đức online — form + tạo QR ......................... ~28 TC
│  ├─ [EP]  Mở form / hasUnit ..................................... 3
│  │   ├─ Mở #dt-cong-duc thấy form hoặc unavailableMessage     CD_01  P0
│  │   ├─ hasUnit=false → không tạo được QR + đúng message      CD_02  P0  [BLOCKED tới seed]
│  │   └─ hasUnit=true (sau seed) → hiện form tạo QR            CD_03  P0
│  ├─ [EP]  Số tiền + preset ...................................... 5
│  │   ├─ Preset 50k / 100k / 200k / 500k / 1tr chọn được       CD_04  P1
│  │   ├─ Nhập tay = 10000 (min) → hợp lệ                       CD_05  P0
│  │   ├─ Nhập tay = 25000 (không preset) → hợp lệ              CD_06  P1
│  │   ├─ Để trống amount → không tạo QR + báo lỗi              CD_07  P0
│  │   └─ Số âm / chữ / ký tự lạ → từ chối                      CD_08  P1
│  ├─ [BVA] amount min=10000 ...................................... 4
│  │   ├─ 9999 → lỗi                                            CD_09  P0
│  │   ├─ 10000 → OK                                            CD_10  P0
│  │   ├─ 10001 → OK                                            CD_11  P1
│  │   └─ max amount ⚠0 — thiếu MAX_VALUE (Q1)                  —
│  ├─ [EP]  Họ tên / địa chỉ / mục đích / lời nguyện ............. 6
│  │   ├─ Happy: đủ field hợp lệ + mục đích TamBao              CD_12  P0
│  │   ├─ Mỗi purpose còn lại (TuBo…LeHoi) 1 case đại diện      CD_13  P2  (5 mục → 1 DT gộp hoặc 5 case — xem đề xuất)
│  │   ├─ name trống (nếu bắt buộc) → lỗi ⚠ Q2                  CD_14  P0  [PENDING Q2]
│  │   ├─ note tùy chọn: để trống vẫn tạo được (khi hasUnit)    CD_15  P1
│  │   ├─ place hợp lệ                                          CD_16  P2
│  │   └─ XSS thăm dò name/note `<script>` → không thực thi     CD_17  P1
│  ├─ [DT]  Ẩn danh × bảng vàng ................................... 3
│  │   ├─ anonymous off · board on                              CD_18  P1
│  │   ├─ anonymous on · board off                              CD_19  P1
│  │   └─ cả hai on (⚠ hành vi board khi ẩn danh — Q3)          CD_20  P2  [PENDING Q3]
│  ├─ [ST]  Luồng QR công đức (khi hasUnit=true) .................. 4
│  │   ├─ Tạo QR → hiện mã + chờ                                CD_21  P0
│  │   ├─ Auto-pay mock ~3s → status đổi / có phiếu             CD_22  P0  [PENDING Q-13 nhãn]
│  │   ├─ Timeout UI 300s chưa thanh toán → hành vi ⚠ Q4        CD_23  P2  [PENDING Q4]
│  │   └─ Pay tay trên mock (tắt auto-pay) → app cập nhật       CD_24  P1
│  ├─ [EG]  Đoán lỗi .............................................. 2
│  │   ├─ Double-submit nút tạo QR → không 2 HĐ                 CD_25  P1
│  │   └─ Create API lỗi / mạng → báo tiếng Việt, không treo    CD_26  P1
│  ├─ [CL]  Checklist control (xem ma trận + đề xuất gộp) ........ ✓/⚠
│  └─ [ET]  Charter ET-CD · form công đức · 25'
│
├─ UC-02  Mua vé online QR ........................................ ~24 TC
│  ├─ [EP]  Hiển thị loại vé ...................................... 3
│  │   ├─ Thấy 2 loại: Người lớn 30k · Trẻ em 15k               MV_01  P0
│  │   ├─ Validity «Trong ngày» · uses «1 lượt»                 MV_02  P2
│  │   └─ Nút Thanh toán disabled khi tổng = 0                  MV_03  P0
│  ├─ [EP][BVA] Số lượng / maxTickets=10 .......................... 8
│  │   ├─ + Người lớn 1 → total 30.000 · enable nút             MV_04  P0
│  │   ├─ + Trẻ em 1 → total 15.000                             MV_05  P0
│  │   ├─ 1 NL + 1 TE → total 45.000 · count 2                  MV_06  P0
│  │   ├─ Tổng = 10 → vẫn enable                                MV_07  P0
│  │   ├─ Cố + vượt 10 → qty không vượt (cap)                   MV_08  P0
│  │   ├─ − về 0 → disable nút                                  MV_09  P1
│  │   ├─ Ô qty readonly (không gõ tay)                         MV_10  P2
│  │   └─ Max riêng từng loại? không — chỉ tổng 10 (đo JS)      MV_11  P2
│  ├─ [ST]  Tạo QR → poll → kết quả ............................... 5
│  │   ├─ Happy: chọn vé → tạo QR → hiện ảnh QR + amount        MV_12  P0
│  │   ├─ Auto-pay 3s → paid → redirect ket-qua/{id}            MV_13  P0
│  │   ├─ Trang kết quả hiện vé điện tử / QR vé                 MV_14  P0  [PENDING Q-13 chi tiết]
│  │   ├─ Tắt auto-pay + Pay tay mock → vẫn paid                MV_15  P1
│  │   └─ Không thanh toán: status vẫn chờ, không redirect      MV_16  P1
│  ├─ [EG]  Lỗi create ............................................ 3
│  │   ├─ Create trả lỗi → bv-status--err + message             MV_17  P1
│  │   ├─ Double-click Thanh toán → 1 intent                    MV_18  P1
│  │   └─ Lỗi mạng → «Lỗi kết nối…»                             MV_19  P2
│  ├─ [CL]  Numeric + button .................................... ✓
│  └─ [ET]  Charter ET-MV · mua vé QR · 20'
│
├─ UC-03  Mock VietinBank (dụng cụ thanh toán) .................... ~18 TC
│  ├─ [EP]  Login / Home .......................................... 3
│  │   ├─ Login vtb_sim_admin OK                                MK_01  P0
│  │   ├─ Sai MK → không vào                                    MK_02  P1
│  │   └─ Home thấy log «Yêu cầu tạo QR» sau create app         MK_03  P0
│  ├─ [ST]  Auto-pay / Pay tay .................................... 4
│  │   ├─ Settings: auto-pay ON (~3s) — mặc định đợt            MK_04  P0
│  │   ├─ Tắt auto-pay → QR không tự paid                       MK_05  P0
│  │   ├─ Pay thủ công theo HĐ → notify OK                      MK_06  P0
│  │   └─ Trả lại auto-pay ON sau case (cleanup)                MK_07  P0
│  ├─ [EG]  Kịch bản lỗi (Settings) — chỉ case Dev đã mô tả ...... 5
│  │   ├─ Không gửi notify                                      MK_08  P2
│  │   ├─ Notify chữ ký sai                                     MK_09  P2
│  │   ├─ Chênh lệch số tiền                                    MK_10  P2
│  │   ├─ Trùng transId khác nội dung                           MK_11  P2
│  │   └─ HTTP 500 / timeout (nếu có trên UI Settings)          MK_12  P2  [PENDING nếu không thấy control]
│  ├─ [EP]  Balance — CK trực tiếp không HĐ ....................... 3
│  │   ├─ Gửi biến động đúng STK map → DirectTransfer           MK_13  P1  [PENDING Q-14 STK]
│  │   ├─ STK / số tiền không khớp → Unmatched                  MK_14  P1  [PENDING Q-14]
│  │   └─ Không bịa STK — BLOCKED tới Q-14                      MK_15  P1
│  ├─ [CL]  — (admin tool, không full checklist form app)         –
│  └─ [ET]  Charter ET-MK · mock Settings/Pay/Balance · 25'
│
├─ UC-04  Admin smoke ............................................. ~5 TC
│  ├─ [EP]  Login host_admin → Admin đền                        AD_01  P0
│  ├─ [EP]  Menu CÔNG ĐỨC mở được                               AD_02  P1
│  ├─ [EP]  Menu BÁN VÉ mở được                                 AD_03  P1
│  ├─ [EG]  Sai mật khẩu                                        AD_04  P2
│  └─ [AUTHZ] Ma trận role sâu → ⚠0 (Q-04) — ngoài wave         –
│
└─ ⚠ CHỖ HỞ — cần quyết trước / trong lúc gen
   ├─ Q1  MAX_VALUE số tiền công đức? → ảnh hưởng BVA max (~2 TC)
   ├─ Q2  name / place / purpose bắt buộc? thông báo lỗi? → CD_14 + CL textbox
   ├─ Q3  anonymous + board cùng bật → hành vi bảng vàng?
   ├─ Q4  Hết uiTimeoutSeconds=300 chưa thanh toán → UI làm gì?
   ├─ Q5  (Q-CONGDUC-13) Nhãn trạng thái success/fail trên app?
   ├─ Q6  (Q-CONGDUC-14) STK / VAC cho Balance CK trực tiếp?
   ├─ Q7  Seed lại hasUnit=true cho denkycung khi nào? → CD_02 hàng loạt BLOCKED
   └─ ○  /ban-ve quầy (login) · in phôi · Đồng Đăng · CMS — ngoài wave 1
```

## BẢNG HAPPY PATH

| UC | Đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời | Case |
|---|---|---|---|---|---|
| UC-01 Công đức | amount≥10k + field hợp lệ + purpose | public + mock | bản ghi mới `QA-AUTOTEST` | tạo QR → (auto)pay → phiếu/status | CD_12 + CD_21 + CD_22 |
| UC-02 Mua vé | ≥1 vé, tổng ≤10 | public + mock | intent mới | tạo QR → paid → ket-qua | MV_04/06 + MV_12 + MV_13 |
| UC-03 Mock | login đúng; auto-pay ON | vtb_sim_admin | — | nhận QR → auto notify | MK_01 + MK_03 + MK_04 |
| UC-04 Admin | host_admin đúng | host_admin | — | vào menu | AD_01–03 |

> Happy path công đức **phụ thuộc Q7 (seed STK)**. Chưa seed → CD_22 BLOCKED; vẫn gen case + ghi tiền đề.

## MA TRẬN PHỦ

| UC | EP | BVA | DT | ST | EG | CL | ET |
|---|---|---|---|---|---|---|---|
| UC-01 Công đức | 14 | 4 (+⚠0 max) | 3 | 4 | 2 | ✓* | 1 |
| UC-02 Mua vé | 6 | 8 | – | 5 | 3 | ✓ | 1 |
| UC-03 Mock | 6 | – | – | 4 | 5 | – | 1 |
| UC-04 Admin | 3 | – | – | – | 1 | – | – |

\*CL công đức: xem đề xuất gộp dưới — **chưa full 2.1×3 textbox** nếu QA không duyệt.

## MA TRẬN CONTROL (tóm tắt)

| Control | Mặc định | Hợp lệ | Biến thể | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| amount (CD) | trống | 10k, preset | 25k tay | trống, chữ, âm | 9999 / 10000 / 10001 · max ⚠ |
| name | trống | họ tên VT | — | trống? XSS | min/max ⚠ Q2 |
| place | trống | địa chỉ | — | — | max ⚠ |
| purpose | ⚠ mặc định? | mỗi mã | — | không chọn? | — |
| note | trống | text | emoji | XSS | max ⚠ |
| anonymous | off? | on/off | — | — | — |
| board | off? | on/off | +anonymous | — | — |
| submit CD | enable | 1 lần | double | khi hasUnit false | — |
| qty vé ± | 0 | 1..10 tổng | mix NL+TE | >10 blocked by UI | 0 / 10 |
| nút mua vé | disabled@0 | enable 1–10 | — | — | — |
| mock auto-pay | ON ~3s | ON/OFF | Pay tay | kịch bản lỗi | — |
| Balance STK | — | ⚠ Q6 | — | unmatched | — |

**Tổng ước:** mặc định / hợp lệ / không hợp lệ ≈ **12 / 35 / 20** (+ charter 3). Số lệch nếu QA duyệt gộp purpose / hoãn CL đầy đủ.

---

## ĐỀ XUẤT GỘP / HOÃN (cần QA chọn khi `ok`)

| # | Đề xuất | Lý do |
|---|---|---|
| A | **Hoãn full checklist 2.1** cho name/place/note (giữ EP + XSS + 1 happy) | Thiếu MIN/MAX → hàng loạt ⚠ HỎI QA; wave tập trung QR |
| B | **Gộp 5 purpose** còn lại thành 1 case «mỗi purpose tạo được QR» (loop) hoặc 5 case P2 | Giảm phình số |
| C | **Không gen** case pháp lý % TT 04 / nhiều quỹ | Docs/NOTES-GEN-RUN + D-08 |
| D | **Mock lỗi** chỉ 4 nhánh README đã liệt kê; không bịa thêm Settings | K-01 |
| E | Sheet workbook: `Cong-duc-QR` · `Mua-ve-QR` · `Mock-VTB` · `Admin-smoke` | 1 file `testcase_CongDuc.xlsx` |

---

## Tiền đề chạy (sau khi gen)

1. Dev seed STK/Penny `denkycung` → `hasUnit:true` (Q7).
2. Mock auto-pay ~3s; credential `account.md`.
3. Cleanup `QA-AUTOTEST*` + trả Settings mock về mặc định.
4. Dấu vân tay URL: CongDuc UAT + mock (không product trừ CCU).
