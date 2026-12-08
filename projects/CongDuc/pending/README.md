# Câu hỏi chưa ai chốt — CongDuc

Chốt được rồi thì chuyển sang `../decisions.md` (hoặc lấp `⚠` trong README) và **xoá khỏi đây** (`K-03`).

Mã `Q-CONGDUC-<nn>` đánh số liên tục, **không dùng lại**.

---

### Q-CONGDUC-03 · Tài liệu đặc tả đầy đủ / danh sách chức năng chuẩn bao giờ có?
- **Phát sinh:** chưa có file trong `docs/`; đợt này chỉ chốt scope QR (D-04), chưa có đặc tả đủ
- **Điền vào:** `README.md` §0 · `docs/` (thêm file)
- **Ảnh hưởng:** gen TC ngoài đợt QR; truy vết `X-01`
- **Cần ai trả lời:** PO / BA / khách

---

### Q-CONGDUC-04 · Danh sách vai trò và ma trận quyền trên app (bán vé / công đức) + tài khoản test
- **Phát sinh:** chỉ có `host_admin` CongDuc và `vtb_sim_admin` mock
- **Điền vào:** `README.md` §2 — bảng vai trò; `account.md` thêm alias
- **Ảnh hưởng:** case phân quyền thanh toán / vận hành quầy vé
- **Cần ai trả lời:** PO / Dev

---

### Q-CONGDUC-05 · Tên trạng thái CMS biên tập + vòng đời tenant/gói
- **Phát sinh:** ngoài scope đợt QR nhưng vẫn treo từ init
- **Điền vào:** `README.md` §4.3
- **Ảnh hưởng:** đợt CMS sau này
- **Cần ai trả lời:** BA / Dev

---

### Q-CONGDUC-06 · Quan hệ với dự án Portal / `*.langson.edu.vn` và các cổng công khai khác
- **Phát sinh:** landing liệt kê Sở GD&ĐT, UBND xã Quảng Lâm
- **Điền vào:** `README.md` §1 · §6 · §11
- **Ảnh hưởng:** tránh chạy nhầm hệ (`E-02`)
- **Cần ai trả lời:** PO / QA lead

---

### Q-CONGDUC-07 · Ngoài UAT còn môi trường nào (dev / stag / prod)? URL từng hệ?
- **Phát sinh:** trước chỉ có UAT Lạng Sơn + mock
- **Đã biết (2026-12-01):** Product QC `https://congduc-qc.qchub.vn/` (single-tenant «Công Đức QC») + UAT `congduclangson.ddns.net` + mock VTB
- **Còn thiếu:** còn stag/prod khác không?
- **Điền vào:** `README.md` §6
- **Ảnh hưởng:** chọn đúng target trước batch
- **Cần ai trả lời:** Dev / PO · liên quan Q-CONGDUC-24

---

### Q-CONGDUC-08 · Azure DevOps: project / team để log bug?
- **Phát sinh:** `bug-routing.yml` đang `FILL_ME`
- **Điền vào:** `bug-routing.yml` · `README.md` §9
- **Ảnh hưởng:** `log-bug` dừng hỏi nếu chưa điền
- **Cần ai trả lời:** QA lead / PO

---

### Q-CONGDUC-09 · Có fixture / dữ liệu phải giữ lại giữa các lượt chạy không?
- **Phát sinh:** checklist init `D-01`
- **Điền vào:** `README.md` §7
- **Ảnh hưởng:** cleanup; cấu hình mock dùng chung
- **Cần ai trả lời:** QA / Dev

---

### Q-CONGDUC-10 · Tên sản phẩm chính thức khi báo cáo cho khách: «Di tích» hay tên khác?
- **Phát sinh:** UI «Di tích», folder «CongDuc», hostname «congduc…»
- **Điền vào:** `README.md` §0 · tiêu đề báo cáo / bug
- **Ảnh hưởng:** truy vết với khách
- **Cần ai trả lời:** PO / khách

---

### Q-CONGDUC-12 · URL gốc Penny (ngoài feature `Portal.Payment`) — admin Penny riêng hay chỉ qua mock Settings?
- **Phát sinh:** mock gọi hệ «Penny»; feature tenant `Portal.Payment` = «Cổng thanh toán Penny»; chưa có BASE_URL Penny độc lập
- **Điền vào:** `README.md` §0 · §6
- **Ảnh hưởng:** dấu vân tay môi trường khi debug notify
- **Cần ai trả lời:** Dev (Minh)

---

### Q-CONGDUC-13 · Sau thanh toán thành công / thất bại, UI bán vé & công đức hiện **tên trạng thái** gì?
- **Phát sinh:** đã có entry (D-07); chưa đo hết màn sau QR + auto-pay
- **Điền vào:** `README.md` §4.1 — bảng trạng thái
- **Ảnh hưởng:** kỳ vọng PASS/FAIL
- **Cần ai trả lời:** QA probe tiếp / Dev

---

### Q-CONGDUC-14 · STK / VAC chuẩn cho case **CK trực tiếp không hóa đơn** trên mock Balance?
- **Phát sinh:** public công đức Đền Kỳ Cùng hiện `VietinBank` · `116002680669` · nhãn `PennySandbox` / `ttb_denkycung` — chưa xác nhận có đúng field «Tài khoản nhận» trên mock không
- **Điền vào:** `README.md` §4.2 · `account.md` (alias)
- **Ảnh hưởng:** case DirectTransfer / Unmatched
- **Cần ai trả lời:** Dev (Minh) hoặc QA thử trên mock

---

## Brainstorm 2026-11-18 — chưa trả lời (trả lời nốt khi khác)

### Q-CONGDUC-15 · Parent `congduclangson` chỉ xem báo cáo hay được tạo giao dịch thay con?
- **Điền vào:** `README.md` §4 · `decisions.md`
- **Cần ai trả lời:** PO / Dev

### Q-CONGDUC-16 · Công đức online ghi sổ ở đâu: tenant con / parent / Penny / cả ba?
- **Điền vào:** `README.md` §4.1
- **Cần ai trả lời:** Dev (Minh) / PO

### Q-CONGDUC-17 · Server kiosk có chung hệ / DB với portal di tích không?
- **Điền vào:** `README.md` §1 · §6
- **Cần ai trả lời:** Dev / PO

### Q-CONGDUC-18 · «Hòm công đức» = máy kiosk Inox hay module nhập tay khác? + URL tra cứu phiếu online
- **Phát sinh:** D-10 xác nhận tra cứu đã có; chưa ghi entry URL. Hòm vs kiosk chưa chốt.
- **Điền vào:** `README.md` §3 · §4 · D-07
- **Cần ai trả lời:** PO / Dev

### Q-CONGDUC-19 · QR tĩnh dán tại đền map `custCode`/VAC thế nào so với QR động hóa đơn?
- **Điền vào:** `README.md` §4.1–4.2
- **Cần ai trả lời:** Dev (Minh)

### Q-CONGDUC-20 · Công đức **hiện vật** ghi nhận ra sao (không qua NH)?
- **Điền vào:** `README.md` §4
- **Cần ai trả lời:** PO / BA

### Q-CONGDUC-21 · `admin` đền = thủ quỹ + bán vé + biên tập hay tách role? Account cấp cha: cùng admin hay chỉ xem?
- **Liên quan:** Q-CONGDUC-04
- **Điền vào:** `README.md` §2 · `account.md`
- **Cần ai trả lời:** PO / Dev

### Q-CONGDUC-22 · Đối soát T+1 (`_TC.dat`) còn trong scope thí điểm sau khi đơn giản hóa tiền mặt/CK (D-08)?
- **Điền vào:** `README.md` §4 · §11
- **Cần ai trả lời:** QA / Dev

### Q-CONGDUC-23 · Đợt tới ưu tiên: hiểu lớp B sau họp / vá mock / hay test API kiosk? Kiosk staging URL?
- **Điền vào:** `README.md` §0 · §6 · §11
- **Cần ai trả lời:** QA lead / PO

### Q-CONGDUC-24 · Wave 1 QR (bán vé + công đức) chạy trên env nào?
- **Đóng:** 2026-12-01 · QA (Phuong) → `decisions.md` **D-14**
- **Kết luận:** gen + run-tc = UAT Lạng Sơn + mock; CCU = Product QC `congduc-qc.qchub.vn`

---

### Q-CONGDUC-25 · Penny API CCU split — secret OAuth + định danh kênh VietinBank
- **Phát sinh:** 2026-12-08 · Dev gửi `FLOW-CCU-SPLIT.md` + keys + `clientId=congduc` + `client_secret` (Telegram) để test API thay simulator
- **Đã thử:** secret cũ lệch 1 ký tự (`…Li9bb…` vs `…Li9bB…`) → 401; secret đúng → OAuth 200
- **Đã có (2026-12-08):** channel IDs + tenant + scope; smoke `04-api-ccu-split` **OK=1/1** (Paid)
- **Còn thiếu:** không — có thể đóng khi QA chốt vào `decisions.md`
- **Điền vào:** `.local/penny-api/secrets.json` · scenario `04-api-ccu-split`
- **Ảnh hưởng:** đã chạy được CCU API-only
- **Cần ai trả lời:** QA chốt đóng câu hỏi
