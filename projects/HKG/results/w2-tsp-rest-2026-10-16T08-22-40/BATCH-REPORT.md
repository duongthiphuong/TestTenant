# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: de8b84b | Tài khoản: admin_A
- Thời điểm: 2026-10-16T08:22:40.232Z → 2026-10-16T08:23:15.201Z
- Run ID: 202610161522 | Môi trường: stag
- Tiến độ: 2/99 · PASS 0 · FAIL 2 · BLOCKED 0 · RECORDED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 2 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610161522. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_79
- [HKG_TSP_79] Chủ trì 73 mục, mục không giống cá nhân=["QĐ QA-AUTOTEST Đại diện Đơn vị 2 Email: qa_dv2@qa-autotest.local","QĐ QA-AUTOTEST-READY-KEEP Đơn vị 2 Email: qaready_unit2@qa-autotest.local","Ql Quản lý lịch đơn vị Nguyễn Thị Hạnh SĐT: 0901234511 - Email: quanlylich@local.dev"]
- Bằng chứng: evidence\HKG_TSP_79\HKG_TSP_79__ket-qua.png

### HKG_TSP_80
- [HKG_TSP_80] thứ tự Chủ trì chữ cái=false · 73 mục · mẫu ["a admin","Cb Cán bộ Công an xã Hạng A Dính SĐT: 0983100122 -","Cb Cán bộ demo xác thực hai lớp Lò Văn Kiểm SĐT: 0983100130 -","CV Chánh Văn phòng HĐND và UBND xã Giàng A Súa SĐT: 0983100106 -","CV Chánh Văn phòng Lê Thị Mai SĐT: 0901234502 -","Ch Chỉ huy phó Ban CHQS xã Mùa Văn Panh SĐT: 0983100124 -"]
- Bằng chứng: evidence\HKG_TSP_80\HKG_TSP_80__ket-qua.png

## BLOCKED
—

## RECORDED
—

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
—

## Dọn dẹp
- HKG_TSP_79: còn 0 · []
- HKG_TSP_80: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
