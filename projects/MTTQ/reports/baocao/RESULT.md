# Kết quả RPT — Báo cáo (tổng hợp)

- Môi trường: `https://ubmattran-caobang.ddns.net`
- Runner: `MTTQ/qa/engine/run-rpt.js`
- Cập nhật: 2026-08-12

## Case FAIL (còn mở)

| Case | Tóm tắt thực tế |
|---|---|
| **RPT-01.4** | Thu hồi/unread/resend OK; **FAIL** Tra cứu **tắt** cờ «đã xóa/thu hồi» vẫn thấy báo cáo `Đã thu hồi` (kỳ vọng ẩn) |
| **RPT-01.6** | Chỉ khớp ~2–3/9 mục đề cương; upload `.txt` bị từ chối |
| **RPT-01.8** | Word tải được; **không** có Excel; nội dung đề cương trong docx yếu |
| **RPT-01.9** | Keyword có lúc OK; lọc mẫu / cờ thu hồi / bộ lọc khác yếu hoặc không ổn định |
| **PQ-01.7** *(phanquyen)* | Sở/ngành **không** có tab «Tự lập báo cáo» (kỳ vọng R-11: vẫn được lập báo cáo) — xem `RESULT.md` / BUG L-02 |

## Case PASS (đã xác minh)

| Case | Ghi chú |
|---|---|
| RPT-01.3 | Vòng đời lập → gửi → đọc → hoàn thành |
| RPT-01.5 | Không xem chéo nháp đơn vị khác |
| RPT-01.11 | Gửi **2 đơn vị** một lần (HĐND+UBND); confirm «2 đơn vị» |
| RPT-01.12 | Phụ lục + danh sách ĐV + nút phụ trên Chi tiết |

## Case BLOCKED (chưa đủ điều kiện chạy đủ)

| Case | Lý do |
|---|---|
| RPT-01.1 | Không đọc được chuỗi số hồ sơ trên Chi tiết để đối chiếu Petitions |
| RPT-01.2 | Cần `MTTQ_ALLOW_CREATE` + tạo hồ sơ mới |
| RPT-01.7 | Kỳ 0 dữ liệu / điều kiện kỳ |
| RPT-01.10 | Copy Prompt AI (UI/clipboard) |

## Evidence

Đã xóa toàn bộ PNG cũ (~191 ảnh). Từ nay `run-rpt.js` chỉ chụp khi **assert** (`shotExpect`) hoặc `MTTQ_SHOT_ALL=1`.
