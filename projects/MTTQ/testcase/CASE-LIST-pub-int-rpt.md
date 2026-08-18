# CASE LIST v2 — MTTQ Cao Bằng "Lắng nghe dân nói" — ĐÃ TÁCH RA

> **File này không còn nội dung case.** Ngày 2026-08-17 nó được tách theo phân hệ cho đúng khuôn
> `tongquan/` và `phanquyen/`. Giữ lại đúng bản đồ con trỏ dưới đây vì có ~18 chỗ trong kho
> đang trỏ tới tên file này — xoá hẳn thì gãy hết.

Ngày: 2026-08-06. Bản v2 chỉnh sửa & bổ sung từ `CASE-LIST-generated.md` (v1, 148 case) theo kết quả
review Senior QA. Nguồn: `MTTQ/docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` (hard rule, 30 chức năng chính thức) +
`HS-03_Danh_muc_chuc_nang.docx` + `WORKFLOW_V4.md` + `ROLE_PERMISSION_MATRIX_V4.md` +
`TEST_CHECKLIST_V4.md` + `SECURITY_NOTICE.md` + `00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md` + thực nghiệm UAT
2026-08-06 (báo cáo đợt đó đã xoá 2026-08-10 vì mô tả luồng cũ — các mốc `Trace: BATCH-20260806#…` bên dưới nay chỉ là dấu vết ngày khảo sát, không tra ngược được nữa).

**Chưa chạy case nào trong file này.** Không có field `status`/PASS/FAIL/BLOCKED. Bằng chứng thực nghiệm
đã có được ghi ở field `Trace:` riêng (KHÔNG phải trạng thái case, chỉ là tham chiếu tài liệu).

## Nội dung cũ nay nằm ở đâu

| Mục cũ | Nay ở |
|---|---|
| §0 Thay đổi so với v1 · §0.1 Quy ước · Giới hạn cần biết | `../chung/tai-lieu/quy-uoc.md` |
| §0.2 Dữ liệu môi trường | `../chung/tai-lieu/moi-truong.md` |
| §0.3 + §0.6 Fixture | `../chung/tai-lieu/fixture.md` |
| §0.4 Luồng nghiệp vụ · §0.4b Quy tắc R-01/R-02 | `../chung/tai-lieu/luong-nghiep-vu.md` |
| §0.5 Ma trận quyền thật | `../phanquyen/tai-lieu/ma-tran-quyen.md` *(chuyển 2026-08-11)* |
| Phụ lục C — câu hỏi mở `Q-MTTQ-xx` | `../chung/ket-qua/QUESTIONS.md` |
| Thứ tự chạy đề xuất | `../chung/tai-lieu/thu-tu-chay.md` |
| **PUB** — Phân hệ công khai (54 case) | `../congkhai/testcase/testcase.md` |
| **INT** — Hồ sơ kiến nghị | `../hoso/testcase/testcase.md` |
| **RPT** — Báo cáo | `../baocao/testcase/testcase.md` |
| **PQ** — Phân quyền | `../phanquyen/testcase/testcase.md` *(chuyển 2026-08-11)* |
| **TQ** — Màn Tổng quan | `../tongquan/testcase/testcase.md` *(chuyển 2026-08-13)* |

## Mục lục & số lượng case (giữ nguyên để tra)

| Phân hệ | v1 | v2 | Ghi chú |
|---|---|---|---|
| PUB — Công khai | 35 | **54** | +19 (upload độc hại, tệp công khai, rate limit, biên phân trang) |
| INT — Nội bộ | 43 | **60** | +17 (phiên/đăng xuất/mật khẩu, tách case gộp, soft-delete, import) |
| WF — Quy trình | 27 | **41** | +14, −1 trùng (thêm % tiến độ, nội dung/tệp kết quả, từ chối duyệt, **WF-09 Lưu trữ**) |
| TA — Giao việc | 7 | **7** | 2 case chuyển sang DISCOVERY, +2 case SLA |
| RPT — Báo cáo | 19 | **23** | +4 (đối chiếu số liệu, 3 mẫu, 9 mục, phạm vi tra cứu) |
| SYS — Hệ thống | 12 | **15** | +3 (**SYS-05 WorkflowConfig**) |
| **SEC — Bảo mật (mới)** | 0 | **12** | XSS, PII, mã tra cứu, CSRF, đồng thời, headers |
| **PERF — Hiệu năng (mới)** | 0 | **4** | tải danh sách, trang chủ, export, sinh báo cáo |
| **CLN — Dọn dẹp (mới)** | 0 | **2** | bắt buộc cuối batch |
| EXT — Ngoài phạm vi | 5 | **2** | 3 case chuyển sang DISCOVERY |
| **Tổng case thực thi** | **148** | **220** | |
| Phụ lục A — DISCOVERY | 0 | **18** | không tính là case |

---

Cảnh báo gốc của file — vẫn còn hiệu lực, nay đọc ở `../chung/tai-lieu/quy-uoc.md`:

> ## ⚠ ĐỌC §0.4 TRƯỚC (PART 2, cuối file)
>
> Khảo sát UAT **2026-08-10** cho thấy quy trình và mô hình phân quyền **đã thay đổi căn bản** so với
> snapshot 2026-08-06 mà PART 1 dựa vào. Những phần sau của PART 1 **không còn đúng**:
>
> - **§0.3 FIXTURE** — `FIX-11`/`FIX-12` giả định phải tự tạo tài khoản từ số không → thay bằng `FIX-13`…`FIX-19` (§0.6)
> - **GIỚI HẠN #1** — "chỉ có 1 tài khoản `admin`" → sai, tài khoản theo vai trò đã tồn tại
> - **GIỚI HẠN #3** — dãy bước `QT_XA` B1→B10 và mọi tên nút → **không nút nào còn tồn tại**
> - **GIỚI HẠN #6/#7** (`PHÁT HIỆN-B`, `Q-MTTQ-29`) — **đã đóng** bằng thực nghiệm, xem §0.4
> - **§0.2** `{linhVucLon}`, `{tongHoSo}`, `{hoSoQuaHan}` — số liệu và danh mục lĩnh vực đã đổi
> - **Mục lục** — phân hệ `WF` (41 case) phải viết lại toàn bộ theo cấu hình quy trình động
>
> Phân hệ `PUB` bên dưới (54 case) **chưa được rà lại** theo thay đổi này — xem §0.7.
