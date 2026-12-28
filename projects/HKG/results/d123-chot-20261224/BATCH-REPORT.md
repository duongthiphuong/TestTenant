# D-123 · HKG chốt 4 phần · đo 24/12/2026

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Bundle: `app-fVbPLCj9.js`
- QA: Phuong
- Chưa log ADO. Chưa xuất lại Excel.

Kỳ vọng mới ghi ở `decisions.md` **D-123**. Đo trên hệ thật; không chấm Pass giả.

## 1. Tag tên trong diễn biến

**Kỳ vọng D-123:** Tác giả = người thực sự gửi. Tên được tag hiện trong nội dung, phân biệt với tên người gửi.

**Đo:** `results/d123-remeasure-2026-12-24T09-32-31/` · phiên `QA-AUTOTEST D123B_PH 202612241632` · ảnh `evidence/tag-sau-gui.png`.

Chủ trì gửi, gắn thẻ Thành viên, nội dung `noi di D123TAG2`. Dòng diễn biến hiện tác giả **QA-AUTOTEST Thành viên**. Trong nội dung có `@QA-AUTOTEST Thành viên`.

**Kết luận:** Lệch D-123. Tên người gửi đang là người được tag.

## 2. Nội dung hết giờ — Done (D-124)

**Kỳ vọng D-124:** Nội dung có thể kéo dài hơn ngoài dự tính. Không bắt nội dung tự kết thúc. Chỉ cần hiện cảnh báo.

**Đo:** cùng thư mục remeasure · phiên 16:37–16:42 · ảnh `evidence/dong-ho-con-lai.png`, `evidence/sau-het-gio.png`.

- Trong lúc chạy: header có đếm ngược «Phiên họp kết thúc sau m:ss».
- Phiên: status 3, badge «Đã diễn ra».
- API nội dung sau giờ vẫn `[2]` — đúng hướng «không tự kết thúc».

**Kết luận QA 24/12:** **Done**. Phần «nội dung không tự kết thúc» không còn là lỗi. L-101 #8495 kỳ vọng cũ không còn dùng; chưa đóng ADO trong lượt này.

## 3. HDSD Đăng nhập

**Kỳ vọng D-123:** Bỏ mục hướng dẫn Đăng nhập vì phải đăng nhập mới xem được HDSD.

**Đo:** `results/d123-chot-2026-12-24T09-17-10/` · ảnh `evidence/hdsd-chua-dang-nhap.png`, `evidence/hdsd-sau-dang-nhap.png`.

Chưa đăng nhập mở `/admin/user-guides` → chuyển trang Login. Sau đăng nhập, mục đầu danh sách vẫn là **Đăng nhập** / «Mở hệ thống trên trình duyệt và đăng nhập bằng tài khoản được cấp.»

**Kết luận:** Mục Đăng nhập vẫn còn trong HDSD.

## 4. Tài liệu riêng

**Kỳ vọng D-124:** Chỉ người được cho xem mới thấy. Chủ trì và Thư ký không được xem nếu không nằm trong danh sách đó.

**Đo hợp lệ:** `results/d123-docs-nhom3-2026-12-24T10-10-02/` · phiên `QA-AUTOTEST D123F_TL 202612241710`.

Tiền đề đã dựng đúng:
- Nhóm `D123F MAT 202612241710`, «Đồng bộ từ phiên họp» Tắt.
- «Đối tượng được truy cập» = QA-AUTOTEST Thành viên (đọc lại cấu hình).
- File riêng nằm trong nhóm Mat; file công khai nằm trong «Tài liệu chung».
- `admin_A` là người tải.

| Vai | File công khai | File riêng nhóm Mat |
|---|---|---|
| admin_A (người tải, không nằm trong danh sách được cho xem) | thấy | thấy |
| thanh_vien (được cho xem) | thấy | thấy |
| ho_tro (không được cho xem) | thấy | **không thấy** |
| chu_tri (không được cho xem) | thấy | **thấy** |
| thu_ky (không được cho xem) | thấy | **thấy** |

Ảnh: `evidence/cfg-readback.png`, `evidence/xem-*.png`.

**Kết luận:** Giới hạn nhóm đang chặn Hỗ trợ. Chủ trì và Thư ký vẫn thấy tài liệu riêng chỉ cấp Thành viên — lệch D-124. `admin_A` tải file nhưng không nằm trong danh sách được cho xem, vẫn thấy file riêng.

Các lượt đo trước (file-level, nhóm tạo sai, file rơi vào Tài liệu chung) không dùng để chấm.

## Dọn dữ liệu

Phiên `D123*` đã hủy/xóa. Lượt nhóm 3: `left: 0`, sweep `0`.

## Testcase đã chỉnh kỳ vọng

- `HKG_DBP_08`, `HKG_DBP_09`
- `HKG_DHP_20`, `HKG_DHP_28`
- `HKG_TLT_42`, `HKG_TLT_117`
- `HKG_TLP_05`, `HKG_TLP_31`
- `HKG_QTP_66`

Excel chưa xuất lại.

## Việc QA

Chưa tạo ticket. Mục 2 đã Done theo D-124. Nếu log bug, các lệch còn lại:
1. Tag diễn biến đổi tác giả thành người được tag
3. HDSD còn mục Đăng nhập
4. Chủ trì và Thư ký thấy tài liệu nhóm chỉ cho Thành viên xem
