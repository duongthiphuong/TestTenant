# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 2382e76 | Tài khoản: admin_A
- Thời điểm: 2026-10-21T04:33:38.257Z → 2026-10-21T04:34:08.285Z
- Run ID: 202610211133 | Môi trường: stag
- Tiến độ: 4/99 · PASS 1 · FAIL 3 · BLOCKED 0 · RECORDED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 4 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610211133. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_02
- [HKG_TSP_02] gõ abc không click → focus id= placeholder=undefined value=""
- Bằng chứng: evidence\HKG_TSP_02\HKG_TSP_02__ket-qua.png

### HKG_TSP_03
- [HKG_TSP_03] nhãn có * = [] · thiếu=["Loại phiên họp","Tiêu đề","Địa điểm","Ngày bắt đầu","Giờ bắt đầu","Ngày kết thúc","Giờ kết thúc","Chủ trì"] · thừa=[] · tiếng Việt có dấu=false
- Bằng chứng: evidence\HKG_TSP_03\HKG_TSP_03__ket-qua.png

### HKG_TSP_04
- [HKG_TSP_04] Tab: ["typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]"] · Shift+Tab: ["typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]","typeId00000000-0000-0000-0000-[số điện thoại]"]
- Bằng chứng: evidence\HKG_TSP_04\HKG_TSP_04__ket-qua.png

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
HKG_TSP_07

## Dọn dẹp
- HKG_TSP_02: còn 0 · []
- HKG_TSP_03: còn 0 · []
- HKG_TSP_04: còn 0 · []
- HKG_TSP_07: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
