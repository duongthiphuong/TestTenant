# Báo cáo kiểm thử — MTTQ Validate (form)

## Dấu vân tay môi trường
- URL: `https://ubmattran-caobang.ddns.net/`
- Run ID: `20261105111402-validate` · Thời điểm: 2026-11-05 ~11:14–11:18 (+07)
- Tài khoản: `QA-AT-mttq-tinh`, `admin`, citizen `trang`
- Suite: `npm run test:validate` · Evidence: `evidence/` + `validate-latest/`

## Kết quả chạy
| Case | Kết quả | Ghi chú |
|---|---|---|
| V_HS_EMPTY | PASS (recheck) | HTML5 rồi server — ảnh có 3 câu TV |
| V_HS_EMAIL | PASS | HTML5: thiếu `@` trong email |
| V_HS_PHONE | PASS | SĐT chữ — **không** có message riêng; không tạo HS |
| V_HS_ONLY_NAME | PASS (recheck) | Có họ tên → HTML5 chặn `Content`; server không báo thiếu họ tên |
| V_DN_EMPTY | PASS | «Trường Tên đăng nhập… bắt buộc.» + «Trường Mật khẩu là bắt buộc.» |
| V_DN_BAD | PASS | «Tên đăng nhập hoặc mật khẩu không đúng!» |
| V_GUI_EMPTY | PASS | HTML5: `cvContent`, `cvAccountProfileAudiences`; có CAPTCHA `*` |

Lần đầu: 5 PASS / 2 FAIL (assert cứng message TV khi HTML5 English chặn trước) → đã sửa collector 2 lớp → recheck empty **2/2 PASS**.

## Ma trận validate đo được

### CreateManual (`/admin/Petitions/CreateManual`)
**Nhãn `*` trên form (đọc DOM):** Tình trạng · Lĩnh vực · Nguồn · Ngày tiếp nhận · Cấp xử lý · Địa bàn · Đơn vị xử lý chính · Người kiến nghị · Đối tượng · Nội dung phản ánh · Nội dung kết quả/trả lời.

| Field | Empty / sai | Message quan sát |
|---|---|---|
| Họ tên | trống | HTML5 `Please fill out…` (SenderFullName); server: **«Vui lòng nhập họ tên người nêu ý kiến.»** |
| Đối tượng | chưa chọn | **«Vui lòng chọn đối tượng.»** |
| Nội dung KN | trống | HTML5 trên `Content`; server: **«Vui lòng nhập nội dung phản ánh/kiến nghị.»** |
| Email | `khong-phai-email` | HTML5: **Please include an '@'…** — chặn submit |
| SĐT | `abcdefghij` | Không message riêng trong lần đo; vẫn không tạo HS (thiếu field khác) |
| Phone/Email/Địa chỉ | trống | Không bắt buộc (không đỏ khi empty-all) |

Hai lớp: **HTML5 (EN)** chặn trước → **server (VI)** hiện đủ 3 câu khi bỏ `required` native.

### Đăng nhập
| Case | Message |
|---|---|
| Trống | «Trường Tên đăng nhập, email hoặc số điện thoại là bắt buộc.» · «Trường Mật khẩu là bắt buộc.» |
| Sai TK/MK | «Tên đăng nhập hoặc mật khẩu không đúng!» (D-20) |

### Gửi KN công dân (`/gui-phan-anh`)
| Case | Quan sát |
|---|---|
| Gửi trống | HTML5: `cvContent` + `cvAccountProfileAudiences`; `*` gồm nội dung, đối tượng, mã xác minh, SĐT…; **không** sinh mã TC; CAPTCHA có |

## Dọn dẹp
- `cleanup-queue.json` = `[]`

## Câu hỏi / bài học
| # | Nội dung |
|---|---|
| Q1 | «Nội dung kết quả / trả lời *» hiện `*` trên CreateManual — có bắt buộc khi tạo mới không? (ảnh empty không đỏ field này) |
| L1 | Browser EN → HTML5 English; message TV là lớp server |
| L2 | Email có validate HTML5; SĐT chữ chưa thấy message riêng ở lớp HTML5 |
