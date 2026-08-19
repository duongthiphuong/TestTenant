# DiGo

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).

---

## ⚠ Trạng thái: mới chỉ có URL và một tài khoản

Ghi ngày **2026-08-19**. Đây **không phải** README mô tả nghiệp vụ — chưa có gì để mô tả:

| | |
|---|---|
| Tài liệu dự án | **không có file nào** trong `docs/` |
| Truy cập hệ thống | **không vào được** — server đã tắt |
| Hiểu biết nghiệp vụ | **bằng không** |

Kiểm lúc 2026-08-19: `https://digital-gov.ddns.net/` và `http://digital-gov.ddns.net/` đều
**không kết nối được sau 15 giây**, và **DNS không phân giải được** tên `digital-gov.ddns.net`.
Khớp với thông báo của QA là server đang tắt.

**Mọi mục nghiệp vụ dưới đây để trống có chủ ý** (`K-01`). Đoán ra một luồng nghiệp vụ nghe hợp lý
rồi viết vào đây sẽ đẻ ra cả bộ test case sai, và không ai phát hiện cho tới lúc khách đọc báo cáo.
Có tài liệu hoặc vào được hệ thống thì chạy `/init-project` để viết lại file này cho tử tế.

---

## 1. Hệ thống này làm gì

⚠ CHƯA CÓ — Q-DIGO-01 · cần hỏi PO/BA

Suy được từ đúng một dữ kiện là tên miền `digital-gov` — **nghi** là nền tảng chuyển đổi số cho cơ
quan nhà nước. **Đây là phỏng đoán từ tên miền, không phải kiến thức**; không được dùng làm căn cứ
viết test.

## 2. Vai trò

⚠ CHƯA CÓ — Q-DIGO-01

Mới có **một** tài khoản `admin` (xem `account.md`, đã `.gitignore`). Một tài khoản admin thì
**không kiểm được phân quyền** — mọi thứ đều chạy được, nên không có gì để so.

## 3. Module trong phạm vi

⚠ CHƯA CÓ — Q-DIGO-01, Q-DIGO-07

## 4. Luồng nghiệp vụ chính

⚠ CHƯA CÓ — Q-DIGO-01

## 5. Từ vựng nghiệp vụ

⚠ CHƯA CÓ — Q-DIGO-01

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL** | `https://digital-gov.ddns.net/` — **hiện không truy cập được** (Q-DIGO-02) |
| **Cấp môi trường** | ⚠ CHƯA CÓ — Q-DIGO-03 (dev / staging / uat / prod?) |
| **Hệ khác cùng tồn tại** | ⚠ CHƯA CÓ — Q-DIGO-03 |
| Tài khoản | `account.md` (đã `.gitignore`, **không commit**) — alias `admin_A` trong mọi file kết quả |
| **Được mutate dữ liệu** | ⚠ CHƯA CÓ — Q-DIGO-03 |
| **Có dữ liệu thật của người dùng** | ⚠ CHƯA CÓ — Q-DIGO-03 |

> ⛔ Chưa trả lời được Q-DIGO-03 thì **mặc định coi là hệ có dữ liệu thật**: không chạy lane
> `security`, không chạy case tải nặng, không xoá gì (`D-04`).

**Một điểm trùng hợp đáng hỏi, không phải kết luận:** tài khoản và tên miền của DiGo có cùng khuôn
với dự án MTTQ trong kho (`*.ddns.net`, cùng một mật khẩu admin). Có thể là **cùng đơn vị triển
khai hoặc cùng nền tảng** — nếu đúng thì tái dùng được kha khá hiểu biết từ `projects/MTTQ`.
Nhưng **chưa ai xác nhận**, nên chưa được dựa vào. Q-DIGO-05.

## 7. Fixture giữ lâu (`D-01`)

Hiện **không có**. Mọi dữ liệu tạo trong lúc test phải dọn ngay sau case.

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/README.md` | câu hỏi chưa ai chốt — **7 câu đang treo**, 3 câu chặn |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/` | **chưa tạo** — chưa nhận được tài liệu nào. Có tài liệu thì đẩy vào `docs/` rồi chạy `/init-project` |

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO project: ⚠ CHƯA CÓ — Q-DIGO-06 (`bug-routing.yml` đang để
`FILL_ME`, cố ý — để `log-bug` dừng lại hỏi thay vì log nhầm sang board khác).

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch

# kiểm server đã bật lại chưa:
curl -sk -o /dev/null -m 15 -w "%{http_code}\n" https://digital-gov.ddns.net/
# 000 = vẫn chưa vào được
```

Chưa có automation — chưa có gì để tự động hoá.

## 11. Ràng buộc riêng

- **Chưa có tài liệu và chưa vào được hệ thống thì chưa sinh test case** (`K-01`, `K-05`). Sinh TC
  từ phỏng đoán là cách nhanh nhất để có một bộ case trông đầy đủ mà sai từ gốc.
- **Một tài khoản admin không kiểm được phân quyền.** Cần thêm tài khoản vai trò thấp hơn trước khi
  nói bất cứ điều gì về quyền (Q-DIGO-04).
- **Không suy nghiệp vụ từ tên miền.** `digital-gov` chỉ là tên miền.
