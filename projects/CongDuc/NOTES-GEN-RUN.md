# Lưu ý gen testcase & run-tc — CongDuc

> Đọc cùng `README.md` · `decisions.md` · `legal_refs/` trước khi **gen-testcase** hoặc **run-tc** (`K-04`).
> Cập nhật: 2026-12-01 · QA (Phuong) — mock VTB + scope QR; **D-14:** gen/run = UAT, CCU = product QC.

---

## 1. Domain / URL giữ nguyên (do QA cung cấp)

| Vai trò | URL đầy đủ |
|---|---|
| **Product QC** — Công Đức QC (qchub) | `https://congduc-qc.qchub.vn/` |
| **Tenant cha** — quần thể Công Đức Lạng Sơn (UAT) | `https://congduclangson.ddns.net/` |
| **Tenant con** — Đền Kỳ Cùng | `https://congduclangson.ddns.net/denkycung/` |
| **Tenant con** — Đền mẫu Đồng Đăng | `https://congduclangson.ddns.net/denmaudongdang` |
| Mock VietinBank (dụng cụ UAT, không phải NH thật) | `https://vietinbank-simulator.ddns.me/` |

**Entry nghiệp vụ đã đo (D-07) — giữ path, luôn gắn đúng tenant:**

| Việc | URL |
|---|---|
| Công đức + QR (Kỳ Cùng) | `https://congduclangson.ddns.net/denkycung/#dt-cong-duc` |
| Quầy bán vé | `https://congduclangson.ddns.net/denkycung/ban-ve` |
| Mua vé online | `https://congduclangson.ddns.net/denkycung/mua-ve` |
| Soát vé | `https://congduclangson.ddns.net/denkycung/soat-ve` |
| Admin đền | `https://congduclangson.ddns.net/denkycung/Admin` |
| Cùng pattern Đồng Đăng | đổi prefix → `/denmaudongdang/…` |

**Ràng buộc URL khi gen / chạy**

- Báo cáo bắt buộc dấu vân tay **đủ URL thật đã bắn** (`E-02`) — ít nhất CongDuc + mock khi case thanh toán.
- Tenant QR mặc định = **`denkycung`**. Đồng Đăng: Penny/STK **seed sau** (D-12) → case QR trên Đồng Đăng = `BLOCKED` / ngoài scope cho tới khi seed.
- Host root `https://congduclangson.ddns.net/` alone **không đủ** cho case bán vé / công đức (D-07).
- Credential: chỉ `account.md` (gitignore) — **không** nhét mật khẩu vào file này / README / TC.

---

## 2. Thu–chi / «quỹ» — lưu ý từ TT 04/2023/TT-BTC

Nguồn: `legal_refs/TT-04-2023-TT-BTC.md` (D-13). Sản phẩm: chỉ **tiền mặt + chuyển khoản** (D-08) — không gen nhiều quỹ / phân bổ quỹ UI.

### Khi gen testcase

1. **Phạm vi pháp lý (Điều 1.3):** TT 04 chỉ áp di tích xếp hạng / kiểm kê; không áp công đức «hoạt động tôn giáo» thuần. Chưa chốt loại hình đền → **không** viết expected «đúng tỷ lệ % Điều 13»; ghi `[PENDING]` / trỏ `pending/`.
2. **Hình thức thu (Điều 3.1 · 9):** tách case tiền mặt · CK/điện tử · (nếu có) hòm kiểm đếm ngày/tuần · giấy tờ có giá / kim khí đá quý.
3. **Tiền mặt tạm chưa dùng → gửi TK (Điều 9.2):** bắt buộc có case **mặt → CK** (giảm mặt / tăng gửi) khớp D-08.
4. **Không gen** case «chờ phân bổ → quỹ A/B» trừ khi Dev còn UI cũ — khi đó ghi lệch docs↔hệ, không lấy D-08 làm PASS sai.
5. **Chi (Điều 15):** lý do chi map nhóm thường xuyên / đặc thù chỉ khi PO yêu cầu assert pháp lý; mặc định theo spec/UI. Chi lễ hội / lớn: case đính kèm chứng từ (hướng Điều 5.2.d + họp 18/11).
6. **Công đức có mục đích/địa chỉ cụ thể (Điều 13):** nếu UI hỗ trợ — case không gộp lung tung vào thu chung.
7. **Bán vé xe:** ẩn (D-11) — không FAIL thiếu chức năng.
8. **Phiếu in phôi:** có mẫu, xin khách (D-09) — thiếu file phôi → BLOCKED, không bịa layout.
9. **Tra cứu phiếu online:** đã có (D-10); entry URL cụ thể còn Q-CONGDUC-18.
10. Ngưỡng số / % trích: **cấm bịa** (`K-01` · R-01 gen-testcase).

### Khi run-tc

1. Self-test đo (`E-01a`) trước batch; dấu vân tay URL cha/con/mock đúng bảng §1.
2. Đổi kịch bản mock → trả auto-pay ~3s (D-05) trước khi báo xong.
3. Assert «đã thanh toán» chỉ qua mock/Penny — không NH thật (D-06).
4. Không chấm FAIL pháp lý % phân bổ khi chưa có loại chủ thể + QĐ UBND (→ BLOCKED).
5. PASS thu–chi phải có artifact (sổ / số dư / ảnh / HTTP) — `E-03`.
6. Cleanup `QA-AUTOTEST` sau case; cấu hình mock dùng chung phải trả mặc định.
7. Quan sát UI thật (popup, toast, overlay) — không chỉ đọc step TC.

### Gói case thu–chi ưu tiên (khi mở scope ngoài QR thuần)

1. Thu CK → tăng sổ / dư CK  
2. Thu tiền mặt → tăng mặt + sổ người nhận  
3. Hòm (nếu có) → kiểm đếm → tổng → mặt  
4. Nộp mặt vào TK → mặt↓ CK↑  
5. Phiếu chi + lý do + chứng từ (nếu có)  
6. Mục đích/địa chỉ cụ thể (nếu UI có)  
7. Không lấy Đồng Đăng làm tenant chính thu CK trước seed (D-12)

---

## 3. Con trỏ liên quan

| File | Việc |
|---|---|
| `decisions.md` D-07…D-13 | URL entry, mô hình tiền, phôi, vé xe, Đồng Đăng, TT 04 |
| `legal_refs/TT-04-2023-TT-BTC.md` | Điều khoản để trích khi assert |
| `pending/` Q-15…Q-23 | Câu brainstorm chưa trả lời |
| `Docs/` | Biên bản 18/11 · API kiosk · giao việc server |
