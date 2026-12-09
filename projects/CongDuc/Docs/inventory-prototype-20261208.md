# Inventory / Spec — Prototype UI Đền Kỳ Cùng (2026-12-08)

> Nguồn: Claude artifact `7qfcsCMfcbNVawzsAq1nWU` (export `Docs/ui-prototype/`) + `decisions.md` D-04…D-14 + TT-04 + Docs kiosk/biên bản.
> **Env gen/run:** UAT `https://congduclangson.ddns.net/` + mock `https://vietinbank-simulator.ddns.me/` (D-14).
> Tenant mặc định: **`denkycung`**. Đồng Đăng ngoài scope QR (D-12).
> Inventory QR wave1 chỉ đối chiếu — **prototype thắng** khi lệch (đợt gen lại toàn bộ).

---

## 0. Phạm vi artifact

| Phần artifact | Artboards | Trong scope gen |
|---|---|---|
| **Cổng thông tin** | 11 (home desktop/mobile wire+hifi, tra cứu, tin tức list/detail desktop+mobile) | ✓ |
| **Tiếp nhận công đức** | 11 (CTV tablet + màn khách) | ✓ |
| **Quản trị** | 0 | Smoke / PENDING — không có màn trong prototype |

**Ngoài prototype (không giữ sheet cũ như còn trong scope đợt này):** `/mua-ve` bán vé online wave1 — **archive**, không gen lại trừ khi QA mở lại. Mock VTB vẫn cần cho luồng CK/QR.

**Actors:** khách public (cổng thông tin) · Cộng tác viên (CTV tablet) · khách tại quầy (màn hình phụ) · `host_admin` · `vtb_sim_admin`.

---

## 1. Cổng thông tin — Trang chủ

### 1.1 Shell / nav

| Control | Loại | Ghi chú |
|---|---|---|
| Hotline / Email BQL | text / link | placeholder trên wire |
| Đăng nhập quản trị | link | |
| Logo + tên đền | brand | Đền Kỳ Cùng · Di tích Lạng Sơn |
| CTA «Công đức ngay» | button | hero + header |
| Nav | link | Trang chủ, Giới thiệu, Tin tức, Lễ hội, Thư viện, Bản đồ di tích, Bảng vàng công đức, Công khai thu chi, Liên hệ |
| Hero slider | media | 3–5 ảnh, tự chuyển **6 giây** (desktop wire) |
| Giờ mở cửa | text | **6:00 – 18:00** · Tất cả các ngày |
| Vé tham quan | text | **Miễn phí** |
| Lễ hội chính | text | Rằm tháng Giêng |
| Lối tắt | link/card | Công đức trực tuyến · Bảng vàng · Tra cứu · Công khai thu chi · Bản đồ |
| Khám phá di tích | accordion / carousel 4 điểm | tương tác chọn điểm 01–04 |
| Tin tức & Lễ hội (teaser) | list + filter | Tất cả / Tin tức / Lễ hội / Thông báo |
| Bảng vàng (teaser) | list | có mục Ẩn danh |
| Công khai thu–chi (teaser) | summary | Kỳ · Số dư · Tổng thu/chi |

### 1.2 Form «Phát tâm công đức» (trên trang chủ)

| Control | Loại | Bắt buộc? | Ghi chú |
|---|---|---|---|
| Danh nghĩa | radio/segment | Có (UI) | Cá nhân / Gia đình · Tổ chức / Doanh nghiệp · Ẩn danh |
| Họ và tên (hoặc Tên tổ chức) | textbox | Có (*) khi không ẩn danh | Mobile wire: «Họ và tên / Tên tổ chức» |
| Địa chỉ / quê quán | textbox | ⚠ không ghi * | |
| Số điện thoại | textbox | Không (mobile: không bắt buộc) | |
| Email | textbox | ⚠ | |
| Số tiền (VND) | số + preset | Có (*) | Preset: **100.000 · 200.000 · 500.000 · 1.000.000 · 2.000.000** (+ «Số khác» mobile) |
| Nội dung / lời nguyện | textarea | Không | |
| Hiển thị trên Bảng vàng | checkbox/toggle | Không | Mobile: «Ẩn danh trên bảng vàng» |
| «Tạo mã QR công đức» | button | | |
| Khối thông tin CK | chỉ đọc | | NH · STK · Chủ TK · Nội dung `CD [Mã] [Họ tên]` · QR VietQR |
| Sao chép STK / Lưu ảnh QR | button | | mobile wire |

**Lệch wave1:** preset min UI = 100k (không còn chip 50k); minAmount API cũ 10k — ⚠ PENDING Q-P01. Purpose droplist TamBao… **không** hiện trên form portal prototype.

---

## 2. Tra cứu công đức

| Trạng thái UI | Nội dung |
|---|---|
| Có kết quả | «Tìm thấy N khoản…» · list: tên · địa chỉ · ngày · mã `CD-…` · SĐT mask · số tiền |
| Không kết quả | Message đối soát «thường trong [số] ngày» — ⚠ số ngày placeholder · gợi ý: tên/mã/SĐT · liên hệ BQL |
| Đóng | button đóng popup/kết quả |

Ô tra cứu: theo **tên, SĐT, mã** (shortcut trang chủ). Entry URL cụ thể: vẫn Q-CONGDUC-18 / Q-P02.

---

## 3. Tin tức

| Màn | Control |
|---|---|
| Danh sách | Category chips (Tất cả + số, Di tích lịch sử, Đền chùa…, Lễ hội, Du lịch tâm linh, Bảo tồn) · Sắp xếp Mới nhất / Xem nhiều / Cũ nhất · phân trang · sidebar Đọc nhiều · Sự kiện sắp tới |
| Chi tiết | Sapo · ảnh · chương trình (nếu lễ hội) · từ khóa · bài trước/sau · Sao chép liên kết · Chia sẻ · Bình luận |
| Form bình luận | Nội dung * · Email * · Mã xác nhận * · Gửi bình luận |

---

## 4. Tiếp nhận công đức — CTV (tablet)

### 4.1 Chọn điểm tiếp nhận

| Control | Ghi chú |
|---|---|
| Filter | Tất cả · Đang có người trực · Chưa có người trực · Tạm đóng (+ đếm) |
| Card điểm | Tên · mô tả · trạng thái trực |
| Điểm đã chọn | sticky «ĐIỂM ĐÃ CHỌN» |
| «Bắt đầu tiếp nhận» | CTA sau khi chọn |
| Điểm «Tạm đóng» | ví dụ Bàn tiếp đón lễ hội — không chọn được? ⚠ Q-P03 |

### 4.2 Form tạo phiếu

| Control | Loại | Ghi chú |
|---|---|---|
| Mã phiếu | chỉ đọc | mẫu `CD-0112-0128` |
| «Nói để tự điền phiếu» | voice | ví dụ câu mẫu; sau STT: «Đã tự điền N thông tin» · Nói lại |
| Danh nghĩa | segment | Cá nhân/Gia đình · Tổ chức/DN · Ẩn danh |
| Họ và tên * / Tên tổ chức * | text | ẩn danh → ẩn field tên? (ẩn danh screen chỉ còn lời nguyện) |
| Địa chỉ · SĐT · Email · Lời nguyện | text | lời nguyện không bắt buộc |
| Hình thức | segment | **Tiền mặt · Chuyển khoản · Hiện vật** |
| Tiền mặt | | «Hình thức tiền mặt *» VND · Số tiền * · preset 100k…2tr · Tiền khách đưa · **Tiền trả lại** (tính) |
| Chuyển khoản | | Số tiền * · preset · sau tạo: QR trên màn khách |
| Hiện vật | multi | Phân loại * (Gạo tẻ·kg … Khác) · Tình trạng · Số lượng * · Giá trị ước tính * · Thêm hiện vật · Tổng giá trị |
| Bảng vàng | checkbox | |
| Hủy · Xem trước · Tạo phiếu & in / Tạo phiếu & mã QR | button | nhãn đổi theo hình thức |

### 4.3 Chờ CK (CTV)

- «Đang hiển thị trên màn hình khách» · Đang chờ thanh toán
- Số tiền · countdown QR · Hủy phiếu · Tạo lại mã QR · Kiểm tra lại · **Xác nhận đã nhận tiền**

### 4.4 Thành công (CTV)

- Phiếu đã ghi nhận + thời điểm · Xem phiếu · In phiếu · Tạo phiếu mới

---

## 5. Màn hình khách (quầy)

| Trạng thái | Nội dung |
|---|---|
| Chờ | Mời phát tâm · chờ phiếu CK · minh bạch / biên nhận |
| QR | Phiếu mã · Quét mã · người công đức · nội dung CK · TK nhận · hiệu lực countdown · số tiền · 3 bước hướng dẫn |
| Thành công | Cảm ơn · số phiếu · số tiền · thông tin người · lời nguyện · điểm tiếp nhận · auto về chờ **15 giây** |

---

## 6. Ràng buộc đã chốt (áp khi assert)

| ID | Nội dung |
|---|---|
| D-05 | Mock auto-pay ~3s |
| D-06 | Không NH thật — mock |
| D-08 | Sản phẩm đã chốt tiền mặt + CK; **prototype có Hiện vật** → case Hiện vật theo UI prototype, ghi lệch D-08 ↔ UI |
| D-09 | In phôi — thiếu file phôi → BLOCKED layout |
| D-11 | Vé xe ẩn |
| D-12 | Đồng Đăng seed sau |
| D-13 | Pháp lý TT-04 file `legal_refs` — không % Điều 13 khi chưa loại chủ thể |
| D-14 | Gen/run UAT+mock |

---

## 7. URL / entry (đo / giả định)

| Việc | URL / ghi chú |
|---|---|
| Tenant public | `https://congduclangson.ddns.net/denkycung/` |
| Công đức online (UAT cũ) | `#dt-cong-duc` — form cũ; prototype = khối trên trang chủ / CTA Công đức ngay → ⚠ map URL Q-P04 |
| Tiếp nhận quầy (product-QC từng đo) | `/tiep-nhan-cong-duc` — prototype CTV tablet → ⚠ xác nhận path UAT Q-P05 |
| Mock | `https://vietinbank-simulator.ddns.me/` |

---

## 8. Export evidence

Thư mục: `Docs/ui-prototype/` — `screens-current.json`, `frame-3.txt`…`frame-13.txt`, `artifact-chrome.png`, section dumps.
