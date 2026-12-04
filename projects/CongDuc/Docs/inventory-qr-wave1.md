# Inventory / Spec — Wave 1 Thanh toán QR (UAT)

> Nguồn: HTML/JSON UI UAT 2026-12-01 + `README.md` · `decisions.md` (D-04…D-14) · Dev (Minh).
> **Env gen/run:** UAT `https://congduclangson.ddns.net/` + mock `https://vietinbank-simulator.ddns.me/` (D-14).
> Product QC chỉ dùng cho CCU — **không** nằm trong wave gen này.
> Tenant mặc định: **`denkycung`**. Đồng Đăng ngoài scope (D-12).

---

## 0. Phạm vi

| Trong scope | Ngoài scope |
|---|---|
| Công đức online public + tạo QR + poll status + phiếu | CMS host / multi-tenant biên tập |
| Mua vé online `/mua-ve` + QR + poll + kết quả | Bán vé xe (D-11 ẩn) |
| Mock VietinBank: auto-pay ~3s, Pay tay, Settings lỗi, Balance CK trực tiếp | In phôi phiếu (D-09 thiếu file → BLOCKED) |
| Smoke admin menu CÔNG ĐỨC / BÁN VÉ (không sâu CMS) | Phân quyền đủ role (Q-04) · Đồng Đăng · kiosk API |

**Actors:** khách public (công đức / mua vé) · `host_admin` · `vtb_sim_admin` (mock).

---

## 1. Màn Công đức online

| | |
|---|---|
| URL | `https://congduclangson.ddns.net/denkycung/#dt-cong-duc` |
| Widget | `data-ditich-selfservice` · JSON config nhúng trang |

### 1.1 Cấu hình đo được (JSON)

| Key | Giá trị |
|---|---|
| `hasUnit` | **`false`** (2026-12-01) → tạo QR **chưa chạy được** cho đến khi Dev seed STK/Penny |
| `unavailableMessage` | «Di tích chưa cấu hình tài khoản tiếp nhận công đức trực tuyến. Vui lòng liên hệ Ban quản lý.» |
| UI fallback | «Thông tin tài khoản công đức sẽ sớm được cập nhật.» |
| `minAmount` | **10000** (đ) |
| `amountPresetsRaw` | 50000, 100000, 200000, 500000, 1000000 |
| `uiTimeoutSeconds` | 300 |
| `fieldOrder` | amount, name, place, purpose, note |
| `hidden` | place/note/anonymous/board = false (hiện đủ) |
| `captcha` | null |

### 1.2 Control

| Control | Loại | Bắt buộc? | Ghi chú |
|---|---|---|---|
| Số tiền (đ) `amount` | textbox số/tiền + preset chip | Có (min 10000) | Preset 50k…1tr |
| Họ tên `name` | textbox | ⚠ chưa ghi trong JSON | label «Họ tên» |
| Địa chỉ `place` | textbox | ⚠ | có thể ẩn danh |
| Mục đích `purpose` | droplist (mã\|nhãn) | ⚠ | TamBao, TuBo, HuongDang, CauAn, TuThien, LeHoi |
| Lời nguyện `note` | textarea | Tùy chọn (label) | |
| Công đức ẩn danh `anonymous` | checkbox | Không | |
| Hiển thị tên trên bảng vàng `board` | checkbox | Không | |
| Nút «Xác nhận & tạo mã QR» / «Tiếp tục» | button | | submit |

### 1.3 API / URL nghiệp vụ

| Việc | Path |
|---|---|
| Tạo | `POST /denkycung/tiep-nhan-cong-duc/cong-duc/create` |
| Status | `/denkycung/tiep-nhan-cong-duc/cong-duc/status/{id}` |
| Reset | `/denkycung/tiep-nhan-cong-duc/cong-duc/reset` |
| Phiếu / receipt | `/denkycung/tiep-nhan-cong-duc/phieu/` |

### 1.4 Mục đích (`purposesRaw`)

| Mã | Nhãn |
|---|---|
| TamBao | Công đức chung (Tam bảo) |
| TuBo | Tu bổ – tôn tạo di tích |
| HuongDang | Hương đăng – lễ nghi |
| CauAn | Cầu an – cầu siêu |
| TuThien | Từ thiện – khuyến học |
| LeHoi | Tổ chức lễ hội |

---

## 2. Màn Mua vé online

| | |
|---|---|
| URL | `https://congduclangson.ddns.net/denkycung/mua-ve` |
| Config | `#bv-config` JSON |

### 2.1 Cấu hình đo được

| Key | Giá trị |
|---|---|
| `maxTickets` | **10** (tổng số vé mọi loại) |
| Loại 1 | Vé tham quan · Người lớn · **30.000 đ** · Trong ngày · 1 lượt |
| Loại 2 | Vé tham quan · Trẻ em · **15.000 đ** · Trong ngày · 1 lượt |
| `captcha` | null |
| Ghi chú UI | Sau CK thành công, vé điện tử (QR) hiện ngay — không cần PII |

### 2.2 Control

| Control | Loại | Ghi chú |
|---|---|---|
| Qty Người lớn / Trẻ em | numeric − / + (ô qty readonly) | min 0 · tổng ≤ 10 |
| Tổng cộng | chỉ đọc | `count` vé + `total` đ |
| «Thanh toán bằng QR» `#bv-buy` | button | disabled khi count=0 hoặc count>max |
| Khu vực `#bv-pay-area` | QR + amount + bank + transferContent + status | sau create OK |
| Status chờ | text | «Quét QR… Trang tự cập nhật khi nhận tiền…» |
| Poll | mỗi 3s `status/{intentId}` → nếu `paid` → redirect `ket-qua/{intentId}` |

### 2.3 API

| Việc | Path |
|---|---|
| Tạo | `POST /denkycung/mua-ve/create` body `{ lines:[{ticketTypeId,quantity}], captchaToken }` |
| Status | `GET /denkycung/mua-ve/status/{intentId}` |
| Kết quả | `/denkycung/mua-ve/ket-qua/{intentId}` |

---

## 3. Mock VietinBank

| | |
|---|---|
| URL | `https://vietinbank-simulator.ddns.me/` |
| Login | alias `vtb_sim_admin` (`account.md`) |
| Mặc định | auto-pay ~**3s** sau tạo QR (D-05) |
| Dụng cụ | Home (log QR) · Pay (thanh toán HĐ) · Balance (CK không HĐ) · Transactions · Settings (tắt auto-pay / kịch bản lỗi) |

**Nhánh mock đã biết (README §4.1):** không notify · chữ ký sai · trùng `transId` · chênh lệch tiền · CK trực tiếp không HĐ.

**STK map Balance:** ⚠ Q-CONGDUC-14 (UI cũ từng hiện `116002680669` — hiện `hasUnit:false` nên STK public chưa xác nhận).

---

## 4. Admin smoke (nhẹ)

| URL | Việc |
|---|---|
| `…/denkycung/Admin` | Login `host_admin` |
| Menu **CÔNG ĐỨC** / **BÁN VÉ** | Mở được Dashboard / danh sách (không sâu CMS) |

`/ban-ve` (quầy) yêu cầu login — wave 1 chỉ smoke nếu còn slot; ưu tiên `/mua-ve` + công đức public.

---

## 5. Trạng thái sau thanh toán

⚠ **Q-CONGDUC-13** — tên trạng thái UI app sau success/fail **chưa chốt**.
Đo được phía mua vé: chờ (`bv-status--wait`) → `paid` → trang kết quả. Công đức: status URL có, nhãn UI chưa inventory đủ.

→ Case assert trạng thái chi tiết: `[PENDING Q-13]` / ASSUMPTION theo quan sát lúc chạy.

---

## 6. Tài khoản (alias)

| Alias | Hệ |
|---|---|
| `host_admin` | CongDuc UAT |
| `vtb_sim_admin` | Mock VTB |
| `product_qc_admin` | Product QC — **chỉ CCU**, không dùng wave gen/run này |
