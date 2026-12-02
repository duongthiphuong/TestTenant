# Báo cáo tiếp nối rà soát MTTQ

PASS 12 · FAIL 4 · BLOCKED 4

| ID | Kết quả | Ghi chú |
|---|---|---|
| R01-DRIVE | PASS | KN-20261202-2C8ED67F status=PUBLIC_DONE holder=Sở Nông nghiệp và Môi trường canManageResultPublic=true resultPublic=false |
| R01-API-UBND_TINH | FAIL | upsert isPublic=true HTTP 200 · resultPublic=false · msg=<!DOCTYPE html> <html lang="vi" dir="" class="cv-login-html"> <head> <title>T&#x1EEB; ch&#x1ED1;i truy c&#x1EAD;p / L&#x1EAF;ng nghe d&#xE2;n n |
| R01-API-SO | BLOCKED | upsert isPublic=true HTTP 403 · resultPublic=false · msg=Hồ sơ không ở bước phù hợp để thực hiện thao tác. |
| R01-API-admin | FAIL | upsert isPublic=true HTTP 200 · resultPublic=false · msg={"petitionId":"KN-20261202-2C8ED67F","title":null,"content":"QA-AUTOTEST-RASOAT2-1796183499704 r01-congkhai 1796183499704","proposal":"QA-AUTOT |
| R01-UI-ubnd | PASS | hasKQ=true hasHS=true nToggle=0 flipped=false · Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ  |
| R01-UI-so | PASS | hasKQ=true hasHS=true nToggle=1 flipped=true · Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ  |
| R01-UI-admin | PASS | hasKQ=true hasHS=true nToggle=1 flipped=true · Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Thông báo Danh mục Cấu hình quy trình Hướng dẫn  |
| R01-SUMMARY | BLOCKED | cuối resultPublic=false visibilityPublic=false status=PUBLIC_DONE |
| R03-MW1-CLASSIFY | PASS | Unknown: API login OK (md_QaAt) nhưng UI vẫn form, không thấy SĐT fixture trong account.md để thử — chưa đủ để kết luận Application Bug (H-02) |
| E205-DRIVE | PASS | KN-20261202-AF8F7030 tại Sở Nông nghiệp và Môi trường |
| E205-CAN-ASSIGN | PASS | canAssignCoordinators=true |
| E205-ASSIGN | BLOCKED | Không tìm được OU Sở Công Thương để giao phối hợp |
| E207-SEED1 | FAIL | HS1  https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual |
| E207-NGHI-TRUNG | PASS | Hiện cảnh báo/popup nghi trùng (D-08) |
| E208-OPEN | PASS | Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Báo cáo Báo cáo Báo cáo đến 1 Tự lập báo cáo Báo cáo đi Tra cứu báo cá |
| E208-TAO-FORM | PASS | Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Báo cáo Báo cáo Báo cáo đến 1 Tự lập báo cáo Báo c |
| E208-GUI | BLOCKED | Chỉ smoke form — chưa gửi báo cáo (tránh phụ thuộc duyệt HĐND D-02 trong lượt này) |
| E208-VIEWER | PASS | viewer mở Reports HTTP 200 · có dấu hiệu tự lập=false (D-28: xem được, không tự lập) |
| E203B-DRIVE | FAIL | «HĐND Xã Đình Phong» hết nút · [] |
| CLEANUP | PASS | soft-delete 3/3 |
