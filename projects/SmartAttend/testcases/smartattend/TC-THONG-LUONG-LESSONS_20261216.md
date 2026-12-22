# Test case thông luồng — bài học đợt 2026-12-16 (SmartAttend)

> Sinh từ learnings Auth / Phạm vi / Crawl. **Chờ QA duyệt** trước khi đẩy vào Excel Tat-ca / runner.
> Prefix đề xuất: `SATF_*` (SmartAttend Flow). Môi trường: `https://i-attendance.ddns.net/sgddtlangson` · alias `admin_A`.

---

## Nhóm A · Auth E2E (landing → SSO → app → đăng xuất)

### SATF_01 · Landing → Đăng nhập local → SSO authserver-qctech
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Tiên quyết** | Đã đăng xuất / xóa cookie + localStorage phiên |
| **Test data** | Không |
| **Bước** | 1. Mở `…/sgddtlangson`<br>2. Chờ SPA hydrate (nút `gate-btn primary` «Đăng nhập» hiện — ~1–2s)<br>3. Bấm **Đăng nhập** (không bấm «Đăng nhập VNeID»)<br>4. Quan sát URL + form |
| **Kỳ vọng** | URL chứa `authserver-qctech.ddns.net/Account/Login` và `tenant=sgddtlangson`. Form có UserNameOrEmail + Password + nút Đăng nhập local. |
| **Kỹ thuật / Coverage** | ST · Happy path Auth |

### SATF_02 · Login hợp lệ → Dashboard TỔNG QUAN
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Tiên quyết** | Đã ở form SSO (SATF_01) |
| **Test data** | `admin_A` (account.md) |
| **Bước** | 1. Điền user/pass đúng<br>2. Bấm Đăng nhập trên `form.auth-form-stack`<br>3. Chờ redirect về i-attendance<br>4. Vào `/dashboard` nếu dừng ở callback |
| **Kỳ vọng** | URL app `…/sgddtlangson/…`. Thấy «TỔNG QUAN» / xin chào. Topbar có email quản trị. |
| **Kỹ thuật / Coverage** | ST · Happy path Auth |

### SATF_03 · Login sai mật khẩu — ở lại SSO, có thông báo
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Tiên quyết** | SATF_01 |
| **Test data** | user đúng + mật khẩu sai thăm dò |
| **Bước** | Điền → Lưu/Đăng nhập → quan sát URL + thông báo |
| **Kỳ vọng** | Không vào dashboard. Vẫn `Account/Login` hoặc thông báo lỗi tiếng Việt. |
| **Kỹ thuật / Coverage** | Neg · Auth |

### SATF_04 · Đăng xuất từ email góc phải
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Tiên quyết** | Đã login (SATF_02) |
| **Test data** | — |
| **Bước** | 1. Ở `/dashboard`<br>2. Bấm nút `button.ant-dropdown-trigger` hiện **email** (góc phải)<br>3. Trong menu `account-menu` bấm **Đăng xuất**<br>4. Quan sát |
| **Kỳ vọng** | Về landing (có «Đăng nhập») hoặc SSO. Mất «TỔNG QUAN». Menu có thêm Đổi mật khẩu / Liên kết VNeID (quan sát). |
| **Kỹ thuật / Coverage** | ST · Session |

---

## Nhóm B · Phạm vi trường (topbar) × Ngày nghỉ Toàn Sở

### SATF_10 · Path đúng Lịch học, ngày nghỉ
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Tiên quyết** | Đã login |
| **Bước** | Menu **DANH MỤC NHÀ TRƯỜNG** → **Lịch học, ngày nghỉ** (hoặc URL `/thiet-lap/lich-hoc`) |
| **Kỳ vọng** | H1 «Lịch học, ngày nghỉ». Tab «Ngày nghỉ» + «Lịch học trong tuần». Có nút «Thêm ngày nghỉ». **Không** dùng `/khai-bao/lich-hoc` (trang trắng). |
| **Kỹ thuật / Coverage** | Smoke · Nav |

### SATF_11 · Thêm ngày nghỉ — Phạm vi Một trường (happy)
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Tiên quyết** | Topbar chọn **một** trường (vd `QA-AUTOTEST-TRUONG-*`), không để «Tất cả» nếu case yêu cầu trường cụ thể |
| **Test data** | Tạo mới `QA-AUTOTEST-NH-YYYY…` · khoảng ngày hợp lệ · Buổi Cả ngày |
| **Bước** | 1. Tab Ngày nghỉ → Thêm ngày nghỉ<br>2. Phạm vi = **Một trường** · chọn Trường<br>3. Điền Tên + khoảng ngày + Buổi<br>4. Lưu<br>5. Tìm lại trên lưới (F12: POST `/api/app/school-calendar/holiday`) |
| **Kỳ vọng** | Toast thành công hoặc dòng mới trên lưới. POST **không** 403/5xx. schoolId ≠ null. |
| **Kỹ thuật / Coverage** | ST · CRUD |

### SATF_12 · Thêm ngày nghỉ — Phạm vi **Toàn Sở** (thông luồng bug #9286)
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Tiên quyết** | Login admin có quyền Sở; topbar có thể «Tất cả các trường» hoặc trường bất kỳ |
| **Test data** | `QA-AUTOTEST-TOANSO-{ts}` · khoảng ngày mới · Phạm vi form = **Toàn Sở** |
| **Bước** | 1. Thêm ngày nghỉ<br>2. Dropdown **Phạm vi** chọn **Toàn Sở** (field Trường ẩn/không bắt buộc)<br>3. Điền Tên + ngày + Buổi → Lưu<br>4. Bắt network POST holiday<br>5. Kiểm lưới cột PHẠM VI |
| **Kỳ vọng** | **Mong muốn:** lưu thành công; lưới PHẠM VI = «Toàn Sở»; `schoolId: null` chấp nhận được theo thiết kế.<br>**Nếu FAIL theo #9286:** UI im lặng + F12 **HTTP 403** → ghi FAIL + gắn SA-001. |
| **Kỹ thuật / Coverage** | ST · Regression bug · DT (Một trường / Toàn Sở) |

### SATF_13 · Topbar «Tất cả các trường» — mở màn CRUD phụ thuộc trường
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Tiên quyết** | Login |
| **Bước** | 1. Topbar chọn **Tất cả các trường (N)**<br>2. Lần lượt mở: Nghỉ phép · Nhân viên · Học sinh · Ca · Khu vực<br>3. Quan sát nút Thêm + F12 khi mở form Thêm |
| **Kỳ vọng** | Hành vi **có tài liệu / thống nhất**: hoặc chặn rõ («chọn trường»), hoặc cho thao tác. Không silent 403.<br>**Quan sát đã ghi 16/12:** Nghỉ phép — «Thêm đơn» **disabled**; Nhân viên — từng thấy GET `student/next-code` **403** (candidate bug). |
| **Kỹ thuật / Coverage** | CROSS · Scope |

### SATF_14 · Sửa / Xóa ngày nghỉ Phạm vi Toàn Sở
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Tiên quyết** | Có dòng QA-AUTOTEST-TOANSO trên lưới (tạo trong SATF_12) |
| **Bước** | Sửa tên → Lưu; rồi Xóa (+ confirm) |
| **Kỳ vọng** | PUT/DELETE không 403; dòng cập nhật / biến mất sau verify. |
| **Kỹ thuật / Coverage** | ST · CRUD |

---

## Nhóm C · Crawl / smoke từng màn (checklist tối thiểu)

### SATF_20 · Mở đủ menu sidebar — không trang trắng / không 5xx
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Tiên quyết** | Login; topbar chọn **một** trường seed |
| **Bước** | Mở lần lượt (đủ H1, chụp ảnh): Dashboard · Trường · Năm/khối/lớp · Ca · Khu vực · Lịch học `/thiet-lap/lich-hoc` · Lập lịch BC · HS · Nghỉ phép · Thẻ RFID · Chưa ánh xạ · Giám sát nhập liệu · Sao lưu · Nhân viên · Phòng ban · Thiết bị · Giám sát · Lịch sử ĐD · Theo buổi · HĐ thiết bị · BC đã lưu |
| **Kỳ vọng** | Mỗi màn: body không trống; H1 đúng; không HTTP 5xx trên API nghiệp vụ chính. Ghi riêng mọi 403. |
| **Kỹ thuật / Coverage** | Smoke · Sitemap |

---

## Ma trận phủ nhanh

| Bài học | Case |
|---------|------|
| Landing → SSO authserver-qctech | SATF_01–03 |
| Đăng xuất email góc phải | SATF_04 |
| Path `/thiet-lap/lich-hoc` | SATF_10 |
| Phạm vi Một trường / Toàn Sở | SATF_11–12, 14 |
| Topbar Tất cả × nút Thêm / API | SATF_13 |
| Crawl full menu | SATF_20 |

---

## Chưa đưa vào (chờ chốt)

- VNeID login (Not test batch thường).
- Ngưỡng độ dài tên ngày nghỉ (spec chưa ghi → không bịa BVA).
- 403 #9286 còn tái hiện trên **vai trò nào** — Q-SA-xx nếu cần.
