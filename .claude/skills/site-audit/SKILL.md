---
name: site-audit
description: >-
  Điều phối kiểm thử toàn diện (Full-Site Audit) độc lập với bộ Excel TC theo mô hình 4 luồng song song A/B/C/D:
  A (vòng đời nghiệp vụ cốt lõi + heuristic/UX), B (phân quyền/OData/API/bảo mật qua security-audit),
  C (module phụ/CRUD/tìm kiếm/xuất file/tài khoản), D (responsive 7 viewport + hiệu năng frontend).
  Tự gộp trùng, chấm điểm chất lượng, ra kết luận Go/No-Go và xuất báo cáo HTML tương tác.
  Dùng khi user yêu cầu "audit site", "kiểm thử toàn diện", "audit trước release", "chạy 4 luồng A/B/C/D".
---

# Site Audit — Điều Phối Kiểm Thử Toàn Diện 4 Luồng (A / B / C / D)

## Mục đích
Bổ sung cho `run-tc` (chạy đúng theo TC từ spec). `site-audit` quét **toàn bộ bề mặt sản phẩm thực tế** — kể cả những thứ không có trong Excel TC: phân quyền phía API/OData, hiệu năng tải lạnh/mobile, responsive 7 viewport (trang + modal), trang công khai, lỗi UX/i18n/silent-error.

---

## Phase 0 — Cổng an toàn & Khảo sát môi trường (BẮT BUỘC)

Trước khi chạy bất kỳ luồng nào, kiểm tra 4 điều sau:

1. **Kiểm tra tách biệt môi trường (chống bẫy QC trỏ Prod):**
   - Mở trang chủ/login, xem Network xem Frontend QC (`*-qc.*`) có gọi API/OData/SSO sang domain Production không.
   - Nếu **có dùng chung backend/SSO production**:
     - Bật cảnh báo đỏ đầu báo cáo (`⚠ Cảnh báo dữ liệu production`).
     - Mọi dữ liệu tạo mới bắt buộc có tiền tố `[TEST QC]`, email `@example.com`, **tắt gửi email/SMS/thông báo**.
     - Không sửa/xóa dữ liệu thật; chỉ chạy bảo mật thụ động + test ghi có kiểm soát trên bản ghi `[TEST QC]` do chính mình tạo.
     - Ghi sổ mọi ID đã tạo để xuất mục **Dữ liệu test cần dọn**.
2. **Xác định danh sách tài khoản theo vai trò:**
   - Cần tối thiểu: `admin`, 2 tài khoản người dùng thường (để test IDOR ngang & luồng nhiều người), 1 tài khoản vai trò quản lý/thư ký, và **1 tài khoản không vai trò (`norole`)** để test lộ dữ liệu API/OData.
3. **Lập Sitemap nhanh:**
   - Liệt kê toàn bộ route: trang chủ, menu quản trị, trang cấu hình/chi tiết, tài khoản/nhật ký bảo mật, **và các trang công khai** (`/download-app`, `/agenda`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung`, `/delete-account`, trang 404/unauthorized).
4. **Quy ước mã lỗi theo luồng:**
   - Mỗi luồng xuất file JSON riêng: `findings-A.json`, `findings-B.json`, `findings-C.json`, `findings-D.json` với mã `<PREFIX>-A-001`, `<PREFIX>-B-001`...

---

## Phase 1 — Chạy 4 luồng song song (A / B / C / D)

### Luồng A — Vòng đời nghiệp vụ cốt lõi + Heuristic/UX
- Đi trọn vẹn luồng chính từ đầu đến cuối bằng **đúng vai trò thật** (không chỉ dùng `admin`), vd: tạo → lưu nháp → gửi duyệt → công bố → sửa sau công bố → người dùng thường xác nhận/tham gia → điều hành/tương tác realtime → kết thúc.
- **Bắt buộc soi Heuristic/UX** (không chờ spec):
  - Thao tác quan trọng/không hoàn tác (Gửi duyệt, Công bố, Chạy/Kết thúc, Hủy) có hộp xác nhận + toast kết quả không?
  - Form đóng bằng `Esc` / click ngoài khi chưa sửa có hỏi xác nhận thừa không; khi đã sửa có hỏi xác nhận không?
  - Ngày/giờ có gõ tay được không, định dạng `dd/mm/yyyy` có thống nhất không?
  - Lỗi từ API (400/403/500) có hiển thị ra UI không hay im lặng (silent error)?
  - Key chưa dịch (`AppDisplayName`, `EmailPrefix`...), tiếng Anh lẫn tiếng Việt, sai chính tả, nút icon thiếu `aria-label`/tooltip.
  - Trang công khai (`/download-app`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung`, `/agenda`) có 404 hay lộ text nội bộ không?

### Luồng B — Tài khoản, Vai trò, Phân quyền API/OData & Bảo mật
- **Gọi và làm đúng theo `.claude/skills/security-audit/SKILL.md`.**
- Trọng tâm không được bỏ:
  - Phân quyền UI (menu + URL trực tiếp) theo từng vai trò.
  - Dùng token của `norole` và user thường quét toàn bộ `/odata/*` và `/api/*` (IDOR đọc + IDOR ghi).
  - Vòng đời session: đăng xuất, khóa tài khoản, **admin đổi mật khẩu** có thu hồi access/refresh token cũ không.
  - Upload file sai định dạng (`.exe`, `.html`, `.svg`, file giả đuôi) ở **mọi** điểm upload (tài liệu, avatar, biểu mẫu).
  - Hạ tầng thụ động: `http://` → `https://`, TLS/hạn chứng chỉ, Security Headers, Cookie flags, CORS, lộ file/source map/secret trong JS, stack trace OData.

### Luồng C — Module phụ, CRUD, Tìm kiếm, Xuất file & Tài khoản
- Kiểm tra tất cả module còn lại (biểu quyết/phiếu, danh mục phòng/loại/khách mời, biểu mẫu động, lịch, thông báo, người dùng/đơn vị, tài khoản/nhật ký bảo mật/phiên đăng nhập).
- Với mỗi màn CRUD: tạo/sửa/xóa, **nhập trùng tên/mã/email** (kiểm tra server trả mã gì và UI có hiện lỗi không), nhập quá độ dài (`>128`/`>256` ký tự), SĐT/email sai định dạng.
- Tìm kiếm: có dấu vs **không dấu**, hoa/thường, khoảng trắng, không kết quả; phân trang & sắp xếp.
- Xuất file (Excel/PDF): mở kiểm tra thật (số dòng khớp danh sách, font tiếng Việt, không lộ cột nhạy cảm như mật khẩu).
- Tài khoản: kiểm tra Nhật ký bảo mật / Phiên đăng nhập có ghi đúng IP thật không (hay bị `127.0.0.1`).

### Luồng D — Responsive (7 viewport) & Hiệu năng Frontend (chỉ đọc)
- **Gọi `.claude/skills/responsive-audit/SKILL.md`** để quét ma trận Trang × 7 viewport và Hộp thoại/Drawer × 7 viewport.
- **Gọi `.claude/skills/fe-perf-audit/SKILL.md`** để đo Cold Load (3 mẫu/trang), Warm Load, Mobile 4G chậm + CPU 4x, boot waterfall, số file JS và `Cache-Control`/gzip/brotli.

---

## Phase 2 — Gộp trùng, Chấm điểm & Kết luận Go/No-Go

1. **Gộp trùng (Deduplication):**
   - Gộp các phát hiện cùng nguyên nhân gốc giữa 4 luồng thành 1 mã duy nhất (`<PREFIX>-001`...), giữ toàn bộ mã nguồn ở cột `sources` (vd `IM-A-007`, `IM-B-017`) và gom đủ bằng chứng của các luồng.
2. **Phân loại mức độ:**
   - **Nghiêm trọng:** mất/lộ dữ liệu diện rộng hoặc hệ thống không dùng được.
   - **Cao:** lỗ hổng phân quyền/bảo mật (IDOR, lộ PII, upload nguy hiểm), chặn nghiệp vụ chính, tải lạnh quá chậm (`> 5s`).
   - **Trung bình:** sai nghiệp vụ có workaround, silent error, lỗi bảo mật/hiệu năng vừa.
   - **Thấp:** UI/responsive nhỏ, nội dung/i18n/chính tả, thiếu confirm UX.
   - **Thông tin:** cảnh báo hạ tầng/thiết kế cần xác nhận (không trừ điểm).
3. **Tính điểm & Quy tắc chặn phát hành (Release Gate):**
   - Công thức gợi ý: `100 − 10×Nghiêm trọng − 4×Cao − 1×Trung bình − 0.25×Thấp` (chặn dưới 0).
   - **Quy tắc cứng:** Còn bất kỳ lỗi **Nghiêm trọng** hoặc lỗi **Cao về phân quyền/lộ dữ liệu/chặn luồng chính** → kết luận **Chưa đạt – chưa sẵn sàng phát hành**, bất kể điểm số.

---

## Phase 3 — Xuất báo cáo HTML & Che dữ liệu nhạy cảm

- **Gọi `.claude/skills/audit-report-html/SKILL.md`** để dựng `index.html` tương tác từ dữ liệu 4 luồng.
- Bắt buộc che PII (SĐT, email, ngày sinh thật), cookie, token, mật khẩu trước khi ghi vào báo cáo và file dẫn chứng `.txt`.
- Ghi đầy đủ mục **Chưa kiểm thử được** và **Dữ liệu test đã tạo – cần dọn**.
