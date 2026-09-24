# RFT 23/09 delta STT 18·19 — sau tự seed data

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Seed | Playwright EJ2 CreateManual · mark `QA-AUTOTEST-RFT23-1790163681393` |
| Import STT 19 | Tải mẫu UI «Tải mẫu Excel» · mark `QA-AUTOTEST-RFT23-IMP-1790218174277` · 2026-09-24 ~09:50 ICT |
| Chi tiết JSON | `results-seeded.json` · `import-probe-result.json` · `REPORT-SEEDED.md` |

**PASS 12 · FAIL 0 · BLOCKED 1** (cập nhật sau probe Import 24/09)

## Kết quả

| ID | Kết quả | Ghi chú ngắn |
|---|---|---|
| LN_249 | **PASS** | KN xã → OU Ban DC **tỉnh**; Ban tỉnh queue=true; Ban xã=false |
| LN_250 | **PASS** | KN tỉnh → Ban DC tỉnh |
| LN_251 | **PASS** | Ban tỉnh mở HS + control tiếp nhận/chuyển MTTQ |
| LN_252 | **PASS** | Ban xã không giữ bước 1 |
| LN_253 | **PASS** | CreateManual XA cũng vào Ban DC tỉnh (quan sát) |
| LN_254 | **PASS** | Presence control Ban tỉnh |
| LN_259 | **PASS** | Recheck STT 15 dưới luật 18 |
| LN_260 | **PASS** | Recheck chuỗi Ban |
| LN_258 | **PASS** | Import file lỗi không 500 |
| ET-RFT23-02 | **PASS** | Mobile Web không 500 |
| LN_255 | **PASS** | Tải mẫu V4 từ UI → preview hợp lệ 1/1 → Lưu+Đồng ý → `KN-20260924-A17004D7`; Ban tỉnh/xã queue=false; status `PUBLIC_DONE` (dòng mẫu «Đã giải quyết») |
| LN_256 | **PASS** | Đích ghi nhận: **Ủy ban MTTQ Việt Nam Phường Thục Phán** · quy trình cấp xã (Q-98 chưa chốt chữ BA — chỉ đo) |
| LN_257 | **BLOCKED** | Đối chứng dân/CAPTCHA cùng địa bàn — ngoài probe; STT 18 CreateManual→Ban tỉnh đã PASS |

## STT 19 — cách đo đúng

Không cần file mẫu trong repo. UI có **Tải mẫu Excel** (`HoSo_Import_V4…xlsx`) + sheet `TinhHuong_Mau`.  
Probe: `testcases/_probe-import-template-rft23.mjs` · evidence `LN_255-import-*.png`.

## Seed CreateManual đã tạo rồi dọn (D-01)

| Mã | Cấp | Holding đo được |
|---|---|---|
| KN-20260923-23C66FDF | Xã | Ban dân chủ MTTQ tỉnh |
| KN-20260923-C8DFC3A5 | Tỉnh | Ban dân chủ MTTQ tỉnh |
| KN-20260923-B4175E1F | Xã (CM) | Ban dân chủ MTTQ tỉnh |
| KN-20260924-A17004D7 | Import | MTTQ Phường Thục Phán (không Ban) · DELETE 204 |

## Cách chạy lại

```bash
node projects/MTTQ/testcases/_run-rft-20260923-seeded.mjs  # STT 18 + cleanup
node projects/MTTQ/testcases/_probe-import-template-rft23.mjs  # STT 19: tải mẫu → import → đo Ban
```
