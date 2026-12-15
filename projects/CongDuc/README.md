# CongDuc — Cổng thông tin / Hạ tầng nội dung đa đơn vị (UAT)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **quan sát hệ thống UAT / mock** + **thông tin Dev (Minh)**, **chưa có
> tài liệu đặc tả khách gửi**. Hai thứ (tài liệu vs hệ) **đã từng lệch nhau** ở dự án khác — khi có
> docs thì đối chiếu lại; thấy lệch thì **hệ thống là căn cứ để viết test**, lệch đó thành câu hỏi.

---

## 0. Hiện trạng khởi tạo

| | |
|---|---|
| Tài liệu trong `Docs/` | Có biên bản 18/11 + 3 doc kiosk/API server — đặc tả app đầy đủ vẫn ⚠ Q-CONGDUC-03 |
| `legal_refs/` | ✓ `TT-04-2023-TT-BTC.md` (`decisions.md` D-13) |
| Phạm vi đợt này | **Thanh toán QR** gắn **bán vé** và **công đức** (`decisions.md` D-04); tenant QR mặc định `denkycung` (D-12) |
| Entry UI đã đo | `decisions.md` **D-07** (tenant `denkycung` / `denmaudongdang`) |
| Nguồn kiến thức hiện tại | Landing/admin · tenant di tích · mock VietinBank · Dev 2026-11-18 |
| Tên trên UI (host) | **Di tích** |
| Tên thư mục repo | **CongDuc** |
| Thanh toán | Feature `Portal.Payment` («Cổng thanh toán Penny») · mock VietinBank — URL Penny độc lập: ⚠ Q-CONGDUC-12 |

---

## 1. Hệ thống này làm gì

Nền tảng **quản trị và xuất bản nội dung** đa đơn vị (tenant). Trên UAT còn có nghiệp vụ **thu hộ /
thanh toán** (quan sát + Dev): người dùng thanh toán qua **QR sinh từ hóa đơn** hoặc **chuyển khoản
trực tiếp vào STK**; hiện gắn vào hai chức năng **bán vé** và **công đức**.

UAT **không** nối flow ngân hàng thật — dùng **simulator VietinBank** (Minh) để giả lập CK / notify.

Landing còn liệt kê cổng công khai: Sở GD&ĐT Lạng Sơn (`langson.edu.vn`), UBND xã Quảng Lâm
(`quanglam.gov.vn`) — quan hệ với `Portal`: ⚠ CHƯA CÓ — Q-CONGDUC-06.

**Nguồn:** quan sát CongDuc UAT 2026-11-17 · mock `vietinbank-simulator.ddns.me` 2026-11-18 · Dev (Minh).

---

## 2. Vai trò

| Vai trò | Là ai ngoài đời | Làm được gì | Có tài khoản test chưa |
|---|---|---|---|
| `admin` host CongDuc | quản trị host / SaaS trung tâm? | `/admin` CMS + multi-tenant… | ✓ `host_admin` |
| `admin` mock VietinBank | tester / QA điều khiển giả lập NH | Kịch bản QR/notify, Pay hóa đơn, Balance CK trực tiếp, đối soát | ✓ `vtb_sim_admin` |
| Vai trò app (bán vé / công đức / biên tập…) | ⚠ CHƯA CÓ — Q-CONGDUC-04 | ⚠ | ⚠ chưa có |

**Nguồn:** login CongDuc + login mock 2026-11-18. Ma trận quyền app: chưa có.

---

## 3. Module trong phạm vi

### 3.1 Phạm vi đợt này (đã chốt D-04 · entry D-07)

| Module | Chức năng chính | Trong phạm vi | Ưu tiên |
|---|---|---|---|
| **Bán vé** (`Merit.BanVe`) | Quầy `/ban-ve` · online `/mua-ve` · soát `/soat-ve` · admin `…/Admin/Merit/BanVe/…` | ✓ | cao |
| **Công đức** (`Merit.CongDuc`) | Public `#dt-cong-duc` (form + QR) · admin `…/Admin/Merit/CongDuc/…` | ✓ | cao |
| **Mock VietinBank** | Kịch bản QR/notify, Pay, Balance, đối soát | ✓ dụng cụ | cao |
| **Portal.Payment** | Cổng Penny (bật thì QR động / đối soát mới chạy) | ✓ gián tiếp | cao |

**URL vào nhanh (UAT):**

| Việc | URL |
|---|---|
| Đền Kỳ Cùng (public) | `https://congduclangson.ddns.net/denkycung/` |
| Công đức + QR | `https://congduclangson.ddns.net/denkycung/#dt-cong-duc` |
| Quầy bán vé | `https://congduclangson.ddns.net/denkycung/ban-ve` |
| Mua vé online | `https://congduclangson.ddns.net/denkycung/mua-ve` |
| Soát vé | `https://congduclangson.ddns.net/denkycung/soat-ve` |
| Admin đền | `https://congduclangson.ddns.net/denkycung/Admin` (login `host_admin` OK 2026-11-18) |
| Đền mẫu Đồng Đăng | đổi prefix → `/denmaudongdang/…` (cùng pattern) |
| Mock NH | `https://vietinbank-simulator.ddns.me/` |

### 3.2 Inventory admin host (chưa thuộc phạm vi đợt này)

Content · Design · Cấu hình · Security · Audit · Multi-Tenancy · Gói dịch vụ · Hướng dẫn · Configuration
— vẫn quan sát được trên `/admin`, **không** đưa vào đợt QR trừ khi QA mở rộng scope.

**Nguồn:** Dev (Minh) 2026-11-18 · menu admin 2026-11-17 · mock UI 2026-11-18.

---

## 4. Luồng nghiệp vụ chính

### 4.1 Thanh toán QR theo hóa đơn (đợt này)

```
  [Tạo giao dịch bán vé / công đức trên app]
           │
           ▼
  [Hóa đơn + QR] ──Penny gọi API tạo QR──► [Simulator nhận / lưu yêu cầu]
           │                                      │
           │              ┌───────────────────────┘
           │              │ mặc định UAT (D-05):
           │              ▼
           │     [Auto-pay sau ~3s] ──notify 1200──► [Penny chấp nhận?]
           │              │
           │              ├── hoặc tester Pay thủ công (menu Pay / vấn tin 1100 rồi thanh toán)
           │              └── hoặc tắt auto-pay + kịch bản lỗi (Home / Settings)
           ▼
  [App cập nhật trạng thái thanh toán?]  ⚠ tên trạng thái UI — Q-CONGDUC-13
```

| Trạng thái (phía mock / Penny — quan sát) | Ai đưa vào | Ai thấy | Ghi chú |
|---|---|---|---|
| Yêu cầu tạo QR (status 0, auto-pay sau 3s) | Penny → simulator | Home mock | Log «Yêu cầu tạo QR gần đây» |
| Notify đã gửi / Penny chấp nhận (`00 Thanh cong`) | simulator | Transactions | Có nút «Gửi lại» |
| Trả thiếu / thừa / sai chữ ký / HTTP 500 / timeout… | cấu hình kịch bản | Home | Để test nhánh lỗi |

**Nhánh rẽ (mock hỗ trợ — không bịa thêm):** không gửi notify (chỉ file đối soát T+1) · notify chữ ký sai ·
trùng `transId` khác nội dung · chênh lệch số tiền · CK trực tiếp không hóa đơn (§4.2).
**Điểm không quay lui:** ⚠ trên app CongDuc chưa quan sát — Q-CONGDUC-13.
**Nguồn:** Dev (Minh) · mock Home/Pay/Transactions/Settings 2026-11-18.

### 4.2 Chuyển khoản trực tiếp (không cần hóa đơn / QR)

```
  [Tester mở mock → Balance]
           │
           ▼
  [Gửi biến động số dư: STK nhận + số tiền (+ custCode tùy chọn)]
           │
           ├── có khớp ──► Penny DirectTransfer → báo app + tenant
           └── không khớp ──► Unmatched (chờ khớp thủ công)
```

**Nguồn:** mock `/Balance` 2026-11-18 · Dev: «hỗ trợ case CK trực tiếp không cần hóa đơn».
STK hiện trên UI công đức Đền Kỳ Cùng (quan sát): VietinBank · `116002680669` · nhãn `PennySandbox` / `ttb_denkycung` — map sang mock Balance: ⚠ Q-CONGDUC-14.

### 4.3 Quy trình biên tập CMS / vòng đời tenant

Giữ chỗ — **ngoài phạm vi đợt QR**. Chi tiết trạng thái: Q-CONGDUC-05.

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa (theo ngữ cảnh quan sát / Dev) | Hay bị nhầm với |
|---|---|---|
| Di tích | Brand UI host CongDuc | Folder `CongDuc` |
| Bán vé | Chức năng thu tiền vé — gắn thanh toán QR | Module CMS Content |
| Công đức | Chức năng thu công đức — gắn thanh toán QR | «Công Đức» tên dự án folder |
| Hóa đơn / QR | Mã thanh toán sinh khi tạo giao dịch; QR từ hóa đơn | QR đăng nhập |
| Tài khoản định danh (`custCode`) | Mã định danh hóa đơn phía NH (vd `9PNA001CGK…`) | STK ngân hàng thật |
| Penny | Hệ xử lý phía nhận notify (tên trên mock) | Chính app CongDuc — Q-CONGDUC-12 |
| Notify 1200 / vấn tin 1100 | Bản tin giả lập VietinBank trên mock | API CMS |
| Auto-pay | Simulator tự thanh toán sau khi tạo QR | Thanh toán tay trên Pay |
| DirectTransfer / Unmatched | CK thẳng có/không khớp hóa đơn (Balance) | Thanh toán QR |
| Đối soát T+1 | File `_TC.dat` bù giao dịch thiếu notify | Báo cáo CMS |

---

## 6. Môi trường

| | |
|---|---|
| **Product QC (qchub)** | `https://congduc-qc.qchub.vn/` — brand «Công Đức QC» · single-tenant · alias `product_qc_admin` (2026-12-01) |
| **Tenant cha (quần thể) — UAT Lạng Sơn** | `https://congduclangson.ddns.net/` (`uat`) |
| **Tenant con — Đền Kỳ Cùng** | `https://congduclangson.ddns.net/denkycung/` (QR mặc định UAT — D-12) |
| **Tenant con — Đền mẫu Đồng Đăng** | `https://congduclangson.ddns.net/denmaudongdang` (Penny seed sau — D-12) |
| **Mock ngân hàng** | `https://vietinbank-simulator.qchub.vn/` (`uat` giả lập — **không** phải NH thật; URL cũ `vietinbank-simulator.ddns.me` không dùng) |
| **Sandbox client (product-QC)** | Chọn Client **Công Đức QC** trước Pay/Balance/Settings (đa client — D-14) |
| **Hệ khác cùng tồn tại** | ⚠ còn env khác? Q-CONGDUC-07 · quan hệ Portal: ⚠ Q-CONGDUC-06 · Penny: ⚠ Q-CONGDUC-12 |
| **Env theo loại việc (D-14)** | **Gen + run-tc** → UAT Lạng Sơn + mock · **CCU** → Product QC |
| Tài khoản | `projects/CongDuc/account.md` (đã `.gitignore`) |
| **Được mutate dữ liệu** | **CÓ** trên UAT (`decisions.md` D-02) — product QC (CCU): ⚠ xác nhận cùng policy nếu mutate |
| **Có dữ liệu thật của người dùng** | **KHÔNG** trên UAT (`decisions.md` D-03) — product QC: ⚠ xác nhận trước CCU nặng |

> ⚠ Có **ít nhất 2 URL** phải ghi dấu vân tay báo cáo (`E-02`): CongDuc + mock VietinBank.
> Chạy nhầm / quên trạng thái kịch bản mock → kết quả thanh toán «hợp lý nhưng sai ngữ cảnh».
>
> **Trước gen-testcase / run-tc:** đọc `Docs/NOTES-GEN-RUN.md` (domain giữ nguyên + lưu ý TT 04 thu–chi).
> CCU chuyển tiền product-QC: `projects/CongDuc/automation/ccu-payment/`.

---

## 7. Fixture giữ lâu (`D-01`)

Hiện **không có**. Mutate được phép (D-02) → dọn dữ liệu test sau case.
Có fixture giữ lâu → đăng ký đủ 4 thứ (Q-CONGDUC-09).

Cấu hình auto-pay / kịch bản lỗi trên mock là **cấu hình dùng chung** — đổi xong phải trả về mặc định
đợt test (D-05: auto-pay ~3s) trước khi báo xong, trừ khi QA giữ fixture có đăng ký.

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm |
| `pending/` | câu hỏi chưa ai chốt |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) |
| `Docs/` | biên bản họp · đặc tả API kiosk · giao việc server |
| `legal_refs/` | TT 04/2023/TT-BTC — assert pháp lý công đức |
| `Docs/NOTES-GEN-RUN.md` | domain giữ nguyên + lưu ý gen TC / run thu–chi (TT 04) |

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO: **Portal** · Area `Portal\Portal Merit` · Team `Portal Team` (D-15 / Q-CONGDUC-08).
Ghi file trước, log tracker sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch
# chưa có automation riêng dự án CongDuc
```

---

## 11. Ràng buộc riêng

- **Đợt này chỉ tập trung thanh toán QR** (bán vé + công đức + mock) — D-04. Không gen TC CMS hàng loạt.
- Tiền chỉ **tiền mặt / chuyển khoản** (D-08); bán vé xe **ẩn** (D-11); Đồng Đăng seed Penny sau (D-12).
- Assert pháp lý công đức chỉ từ `legal_refs/TT-04-2023-TT-BTC.md` (D-13) — không dùng «NĐ 04» / «TT 25» trong biên bản nháp.
- UAT **không** dùng NH thật — mọi assert «đã thanh toán» phải hiểu qua mock / Penny (D-06).
- Mặc định mock **auto-pay ~3 giây** sau tạo QR (D-05). Case cần thanh toán tay hoặc lỗi: **đổi kịch bản
  trên mock trước**, rồi trả lại mặc định sau case.
- **Không commit credential** — `account.md` only.
- Mutate **CÓ** (D-02); không dữ liệu thật (D-03); vẫn dọn `QA-AUTOTEST`.
- Quan hệ Portal / tên báo cáo khách: Q-CONGDUC-06 · Q-CONGDUC-10.

### Fixture thiết bị CCU (D-01) — giữ lâu, không dọn mặc định

| | |
|---|---|
| Prefix nhận diện | `QA-AUTOTEST-KBA-01` … `QA-AUTOTEST-KBA-10` |
| Mục đích | Đo **CCU N device/cert thật** (khác CCU-proxy 1-cert) |
| Ai chịu trách nhiệm | Phuong |
| Nơi lưu cert/ZIP/PFX | `projects/CongDuc/.local/ccu-devices/` (**gitignore**, không commit) |
| Admin tạo | `https://congduclangson.ddns.net/Admin/Devices` |
| Cờ dọn | Chỉ xoá khi QA gọi rõ; script cleanup chưa có — xoá tay trên Admin + xoá `.local` |

