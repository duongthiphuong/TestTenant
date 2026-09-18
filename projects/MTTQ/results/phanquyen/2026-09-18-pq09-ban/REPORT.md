# PQ-09 Ban DC — kết quả chạy

- **URL:** https://ubmattran-caobang.ddns.net
- **Thời điểm:** 2026-09-18T10:14:54.787Z
- **Tài khoản:** ban-xa / ban-tinh / mttq-xa-a / mttq-tinh (alias)
- **Tạo data:** MTTQ_ALLOW_CREATE=1 · prefix QA-AUTOTEST

**PASS 7 · FAIL 0 · BLOCKED 0**

| ID | Status | Thực tế | Bằng chứng |
|---|---|---|---|
| PQ-09.1 | **PASS** | đủ 2 role Ban · tổng 16 | `n=16 banXa=true banTinh=true` |
| PQ-09.2 | **PASS** | Ban ≡ MTTQ cùng cấp | `xa 20≡20 onlyBan=0 onlyMttq=0 · tinh 21≡21 onlyBan=0 onlyMttq=0` |
| PQ-09.3 | **PASS** | Ban mở · MTTQ query404 | `banOk=true step=Ban dân chủ giám sát và phản biện xã hội MTTQ xã tiếp nhận holding=Ban dân chủ MTTQ Xã Đình Phong · mttqSignal=query404 · KN-20260918-0FF2064B` |
| PQ-09.5 | **PASS** | Ban mất xử lý · MTTQ mở · gửi ✗ | `banLostMain=true stillSend=false · mttqOk=true step=MTTQ xã tiếp nhận và phân loại holding=Ủy ban MTTQ Việt Nam Xã Đình Phong · KN-20260918-0FF2064B` |
| PQ-09.4 | **PASS** | Ban tỉnh mở · MTTQ query404 | `banOk=true step=Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn holding=Ban dân chủ MTTQ tỉnh Cao Bằng · mttqSignal=query404 · KN-20260918-79D2AD0E` |
| PQ-09.6 | **PASS** | không thấy · Detail query404 | `holding=Ban dân chủ MTTQ Phường Thục Phán inList=false signal=query404 · KN-20260918-96806F72` |
| PQ-09.7 | **PASS** | cùng 3 màn | `ban=[/admin/Home,/admin/Petitions,/admin/Reports] mttq=[/admin/Home,/admin/Petitions,/admin/Reports]` |

Ảnh: `pq09-*.png` cùng thư mục.
