# Tạo dữ liệu FN2 + đo bù sao lưu / lọc lớp

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `d5d0c2f` (nhánh `main`, cây làm việc bẩn)
- **Thời điểm:** 2026-12-21T05:46:29Z
- **Tài khoản:** `admin_A`
- **Run ID:** `fn-final-2026-12-21T05-46-28`
- **Đối chứng lọc lớp:** `fn-b21-2026-12-21T05-49-08`
- Cổng dụng cụ đo: self-test 29/29 · cổng môi trường ĐẠT (`smoke-asa-2026-12-21T05-36-50`)

## Việc đã làm

Tạo HS `FN2HS31988495` trên trường `00000000`, enroll khuôn mặt, tải zip sao lưu, khôi phục zip, dọn HS FN2.

## Kết quả đo

| Hạng mục | Kết quả đo được | Bằng chứng |
|---|---|---|
| Thêm HS | Tìm thấy `FN2HS31988495`, lớp «Lớp học của Trang», khuôn mặt «Chưa có» | `evidence/HS.png` |
| Enroll mặt | Toast «Đã lưu…»; KPI Có khuôn mặt 1; dòng PIN 2004, khuôn mặt «Có». API enroll HTTP 200. Cảnh báo trùng mặt trường khác, bản ghi vẫn lưu | `evidence/FACE-luu.png` · `FACE.png` |
| Sao lưu | Zip 34439 byte: `faces/FN2HS31988495.jpg` + manifest 1 HS | `evidence/backup.zip` · `BK.png` |
| Khôi phục | Banner «Đã khôi phục 1/1 học sinh»; API import HTTP 200 `restored:1`. Sau restore dòng vẫn «Có» | `evidence/RESTORE-1.png` · `HS-sau-restore.png` |
| Lọc lớp | Điền «Lớp học của Trang» rồi Tìm kiếm. Đối chứng lớp không tồn tại → «Không tìm thấy» | `evidence/B21-sau.png` · `fn-b21-.../sau-lop-gia.png` |
| Dọn | Tìm `QA-AUTOTEST-FN2` → «Không tìm thấy»; Có khuôn mặt 0 | `evidence/SWEEP-hs.png` |

Không chuyển dữ liệu máy. Không gửi reboot/firmware. Không đụng `QA-AUTOTEST-CK*`.
