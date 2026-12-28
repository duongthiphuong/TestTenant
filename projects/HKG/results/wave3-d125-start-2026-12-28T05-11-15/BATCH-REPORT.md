# Báo cáo kiểm thử — HKG · D-125 bắt đầu phiên và D-124 tài liệu riêng

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net
- Bundle: `app-Dm49Ax1-.js` · Commit: `c8b0b8ad`
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_tri, quan_ly
- Thời điểm: 28/12/2026 12:11 → 12:42 (giờ VN)
- Run ID: 202612281211 (bắt đầu phiên) · 202612280539 (tài liệu riêng)
- Tiến độ: 11/11 · PASS 10 · FAIL 1 · BLOCKED 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 · Lane: ui

## Giới hạn của phép đo
- Phiên được tạo và công bố bằng API; màn chờ mở bằng URL `?meetingId=`.
- HKG_VDP_41 dùng chung phiên với HKG_VDP_69; HKG_VDP_40 và các case DHP dùng chung phiên với HKG_VDP_38.
- Chỉ kiểm trên giao diện. Không chạy lane security (HKG_VDP_78, HKG_DHP_95).
- HKG_VDP_34, HKG_VDP_42, HKG_QTP_66, HKG_TLT_117, HKG_TLT_133 chưa chạy lại.
- Lượt chạy đầu bị INVALIDATED do lỗi dụng cụ (tính sai giờ bắt đầu và nhận diện phòng); thư mục lượt đó đã được dọn.

## FAIL
### HKG_TLT_132 — Nhóm tài liệu riêng tắt đồng bộ: chủ trì và thư ký không được cấp quyền thì không thấy file đã duyệt
- Expected: chỉ thanh_vien thấy nhóm riêng; chu_tri và thu_ky chỉ thấy file chung.
- Actual: chu_tri và thu_ky đều thấy nhóm riêng và file riêng. L-244 #9456 vẫn To Do.
- Bằng chứng: `../full-tl-d102-2026-12-28T05-39-48/evidence/HKG_TLT_132/`

## PASS
| ID | Kết quả |
|---|---|
| HKG_VDP_37 | admin_A mở panel Quản trị sau giờ bắt đầu: không có nút Bắt đầu, phiên vẫn Công bố |
| HKG_VDP_69 | Form có Lưu, Hủy phiên họp, Đóng; panel admin_A không có nút Bắt đầu |
| HKG_VDP_41 | chu_tri bấm Bắt đầu sớm trên panel: báo ngoài khung thời gian, phiên vẫn Công bố |
| HKG_VDP_38 | chu_tri bắt đầu phiên → Đang diễn ra |
| HKG_VDP_39 | thu_ky bắt đầu phiên → Đang diễn ra |
| HKG_VDP_40 | thanh_vien bị chặn vào phòng trước khi bắt đầu, không có nút Bắt đầu |
| HKG_DHP_05 | chu_tri có Điều hành và nút Bắt đầu |
| HKG_DHP_06 | thu_ky có Điều hành và nút Bắt đầu |
| HKG_DHP_07 | thanh_vien, ho_tro không có Điều hành |
| HKG_DHP_102 | chu_tri bắt đầu sớm trong phòng bị chặn |

## Ghi nhận
- L-240 #9452 chưa tái hiện được với admin_A. quan_tri và quan_ly không mở được panel Quản trị của phiên này (`evidence/D125-OBS/`).

## Dọn dẹp
- Đã xóa 5 phiên QA-AUTOTEST của hai lượt chính; còn sót 0.
- Hai lượt hỏng dụng cụ trước đó cũng đã dọn sạch, còn sót 0.

## Bài học UI
| # | Quan sát | Xử lý |
|---|---|---|
| L1 | Vào phòng không còn luôn có `&join=1` trên URL | Runner nhận diện phòng theo giao diện |
| L2 | thanh_vien bấm Tham gia trước khi bắt đầu → hộp «Chưa thể tham gia phiên họp» | Đã ghi vào HKG_VDP_40 |
| L3 | `openGroupCfg` trong runner tài liệu chọn nhóm gốc | Thêm hàm mở đúng nhóm cho TLT_117, 132, 133 |
