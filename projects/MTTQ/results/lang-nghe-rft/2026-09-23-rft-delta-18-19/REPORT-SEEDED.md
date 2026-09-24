# RFT 23/09 delta — sau tự seed data (QA-AUTOTEST-RFT23-1790163681393)

| URL | `https://ubmattran-caobang.ddns.net` |
| Seed | Playwright EJ2 CreateManual · 3 HS |

**PASS 10 · FAIL 0 · BLOCKED 3**

| ID | Kết quả | Ghi chú |
|---|---|---|
| LN_253 | **PASS** | CreateManual KN-20260923-B4175E1F: ou=Ban dân chủ MTTQ tỉnh Cao Bằng · stage=Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn · level=Xã / phường |
| LN_249 | **PASS** | KN-20260923-23C66FDF level=Xã / phường ou=Ban dân chủ MTTQ tỉnh Cao Bằng stage=Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn · banTinhQueue=true banXaQueue=false |
| LN_250 | **PASS** | KN-20260923-C8DFC3A5 ou=Ban dân chủ MTTQ tỉnh Cao Bằng stage=Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn · banTinhQueue=true |
| LN_252 | **PASS** | Ban xã queue hit=false ou=Ban dân chủ MTTQ tỉnh Cao Bằng |
| LN_254 | **PASS** | denied=false hasBtn=true |
| LN_251 | **PASS** | Ban tỉnh mở được HS + có control tiếp nhận/chuyển MTTQ (đã thử Tiếp nhận nếu có) |
| LN_259 | **PASS** | Recheck STT15 dưới STT18: KN-20260923-23C66FDF level=Xã / phường ou=Ban dân chủ MTTQ tỉnh Cao Bằng stage=Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn · banTinhQueue=t |
| LN_260 | **PASS** | Recheck chuỗi Ban→MTTQ: Ban tỉnh mở được HS + có control tiếp nhận/chuyển MTTQ (đã thử Tiếp nhận nếu có) |
| LN_258 | **PASS** | Import file lỗi không 500 |
| LN_255 | **BLOCKED** | Có UI Import; chưa có file Excel mẫu nghiệp vụ trong repo để tạo HS import thật (Q-98). Seed CreateManual ≠ Import. |
| LN_256 | **BLOCKED** | Phụ thuộc import thành công |
| LN_257 | **BLOCKED** | Phụ thuộc import thành công — đối chứng dân/CAPTCHA + import file mẫu |
| ET-RFT23-02 | **PASS** | Mobile Web recheck: [{"path":"/","crash":false},{"path":"/tra-cuu","crash":false},{"path":"/gui-phan-anh","crash":false}] |

- Cleanup OK — deleted 3

STT 18: CreateManual cấp **Xã** → OU `Ban dân chủ MTTQ tỉnh` (không Ban xã).
STT 19: vẫn BLOCKED — cần file Excel import mẫu.