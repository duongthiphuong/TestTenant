> **INVALIDATED** — không trích số lượt này sang báo cáo khác.

# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle: app-DGInWKRp.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-15T12:14:14.993Z → 2026-10-15T12:29:40.911Z
- Run ID: 202610151914 | Môi trường: stag
- Tiến độ: 23 · PASS 0 · FAIL 0 · BLOCKED 14 · OBSERVED 1 · NOT-RUN 7 · INVALIDATED 1
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: INVALIDATED — vệ sinh dữ liệu: INVALIDATED — 3/20 mẫu (TRUNG_LIEN_KE=3)
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- GET /api/account/my-profile: HTTP 500 (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).
- Không bấm «Bắt đầu phiên». Không đổi vai trò.
- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).
- Case đã có kết quả đo trước đó không chạy lại.
- Không tạo bug ticket.

## FAIL
- (không có)

## BLOCKED
- **HKG_TLC_66**: HKG_TLC_66 a951243a-8a4f-d7a7-3e57-0259dbcde8ed: không có tài liệu Đã duyệt do chu_tri tải trong phòng · bằng chứng: evidence/HKG_TLC_66/HKG_TLC_66__upload-415.png
- **HKG_TLC_67**: HKG_TLC_67 aa51243a-4e41-f0ec-769d-824002e37226: không có tài liệu Đã duyệt trong phòng · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__upload-415.png
- **HKG_TLC_79**: HKG_TLC_79 ad51243a-1f86-aa39-93e4-ac1a32b2c625: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_79/HKG_TLC_79__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_79/HKG_TLC_79__tv-khong-them.png
- **HKG_TLC_81**: HKG_TLC_81 ae51243a-01b8-9fdc-2d4a-46cf536349c5: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_81/HKG_TLC_81__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_81/HKG_TLC_81__tv-khong-them.png
- **HKG_TLC_83**: HKG_TLC_83 af51243a-86ed-8156-48ae-351132c2a9cf: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_83/HKG_TLC_83__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_83/HKG_TLC_83__tv-khong-them.png
- **HKG_TLC_85**: HKG_TLC_85 b151243a-000f-080e-e6e1-122e6d1e7ef6: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_85/HKG_TLC_85__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_85/HKG_TLC_85__tv-khong-them.png
- **HKG_TLC_86**: HKG_TLC_86 b251243a-e245-f1a9-0ff6-1c83c0be96bc: HKG_TLC_85 cùng lượt không PASS — Blocked, không Failed
- **HKG_TLC_87**: HKG_TLC_87 b251243a-fd69-86c0-12dd-f4257a063fec: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_87/HKG_TLC_87__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_87/HKG_TLC_87__tv-khong-them.png
- **HKG_TLC_88**: HKG_TLC_88 b351243a-3a88-5184-1167-7f7c91677a87: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_88/HKG_TLC_88__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_88/HKG_TLC_88__tv-khong-them.png
- **HKG_TLC_94**: HKG_TLC_94 b451243a-fdb8-2f2d-7173-6329b1966f18: không thấy công tắc «Chuẩn bị tài liệu sau khi công bố» · bằng chứng: evidence/HKG_TLC_94/HKG_TLC_94__khong-cong-tac.png
- **HKG_TLC_95**: HKG_TLC_95 b551243a-4f11-c6eb-8f5d-54131f74a62c: không thêm được chủ đề · bằng chứng: evidence/HKG_TLC_95/HKG_TLC_95__loi.png
- **HKG_TLC_96**: HKG_TLC_96 b551243a-393e-341d-df18-a24d3ab39279: HKG_TLC_94 cùng lượt không PASS — Blocked, không Failed
- **HKG_TLC_97**: HKG_TLC_97 b551243a-d288-d691-40dc-ea1f99fbe327: không thêm được chủ đề · bằng chứng: evidence/HKG_TLC_97/HKG_TLC_97__loi.png
- **HKG_TLC_102**: HKG_TLC_102 b551243a-3eb9-8c3a-0342-01276ea50554: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_102/HKG_TLC_102__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_102/HKG_TLC_102__tv-khong-them.png

## NOT-RUN
- **HKG_TLC_84**: Ngắt mạch: upload trong phòng lỗi 415 đã xác nhận ({"e":{"isTrusted":true},"response":{"readyState":4,"statusCode":415,"statusText":"","headers":"content-type: application/problem+json; charset=utf-8\r\ndate: Thu, 15 Oct 2026 12:16:37 GMT\r\nstrict-transport-security: max-age=31536000; includeSubDomains\r\nx-correlation-id: 1695c24880354ccf8fb100f7cf875494\r\n","withCredentials":false},"operation":"upload","file":{"name":"QA-AUTOTEST TLC_67 202610151914 TL1.pdf","rawFile":{},"size":1024,"status":"Không thể tải lên tệp","type":"pdf","validationMessages":{"minSize":"","maxSize":""},"statusCode":"0","id":"QA-AUTOTEST TLC_67 202610151914 TL1_18.pdf"},"statusText":"Không thể tải lên tệp","name":"failure"}). Không bấm Bắt đầu phiên. · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__upload-415.png
- **HKG_TLC_89**: Ngắt mạch: upload trong phòng lỗi 415 đã xác nhận ({"e":{"isTrusted":true},"response":{"readyState":4,"statusCode":415,"statusText":"","headers":"content-type: application/problem+json; charset=utf-8\r\ndate: Thu, 15 Oct 2026 12:16:37 GMT\r\nstrict-transport-security: max-age=31536000; includeSubDomains\r\nx-correlation-id: 1695c24880354ccf8fb100f7cf875494\r\n","withCredentials":false},"operation":"upload","file":{"name":"QA-AUTOTEST TLC_67 202610151914 TL1.pdf","rawFile":{},"size":1024,"status":"Không thể tải lên tệp","type":"pdf","validationMessages":{"minSize":"","maxSize":""},"statusCode":"0","id":"QA-AUTOTEST TLC_67 202610151914 TL1_18.pdf"},"statusText":"Không thể tải lên tệp","name":"failure"}). Không bấm Bắt đầu phiên. · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__upload-415.png
- **HKG_TLC_90**: Ngắt mạch: upload trong phòng lỗi 415 đã xác nhận ({"e":{"isTrusted":true},"response":{"readyState":4,"statusCode":415,"statusText":"","headers":"content-type: application/problem+json; charset=utf-8\r\ndate: Thu, 15 Oct 2026 12:16:37 GMT\r\nstrict-transport-security: max-age=31536000; includeSubDomains\r\nx-correlation-id: 1695c24880354ccf8fb100f7cf875494\r\n","withCredentials":false},"operation":"upload","file":{"name":"QA-AUTOTEST TLC_67 202610151914 TL1.pdf","rawFile":{},"size":1024,"status":"Không thể tải lên tệp","type":"pdf","validationMessages":{"minSize":"","maxSize":""},"statusCode":"0","id":"QA-AUTOTEST TLC_67 202610151914 TL1_18.pdf"},"statusText":"Không thể tải lên tệp","name":"failure"}). Không bấm Bắt đầu phiên. · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__upload-415.png
- **HKG_TLC_91**: Ngắt mạch: upload trong phòng lỗi 415 đã xác nhận ({"e":{"isTrusted":true},"response":{"readyState":4,"statusCode":415,"statusText":"","headers":"content-type: application/problem+json; charset=utf-8\r\ndate: Thu, 15 Oct 2026 12:16:37 GMT\r\nstrict-transport-security: max-age=31536000; includeSubDomains\r\nx-correlation-id: 1695c24880354ccf8fb100f7cf875494\r\n","withCredentials":false},"operation":"upload","file":{"name":"QA-AUTOTEST TLC_67 202610151914 TL1.pdf","rawFile":{},"size":1024,"status":"Không thể tải lên tệp","type":"pdf","validationMessages":{"minSize":"","maxSize":""},"statusCode":"0","id":"QA-AUTOTEST TLC_67 202610151914 TL1_18.pdf"},"statusText":"Không thể tải lên tệp","name":"failure"}). Không bấm Bắt đầu phiên. · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__upload-415.png
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- **HKG_TLC_65**: lưu gán chuẩn bị: Cập nhật phiên họp thành công

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610151914: 19 phiên · sạch 19 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
### Q-HKG-134 — Thông báo gán người chuẩn bị
- Phát sinh ở: HKG_TLC_65
- Vấn đề: Chữ và kênh chưa chốt
- Ảnh hưởng: TLC_65 TLC_88

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |
