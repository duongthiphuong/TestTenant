# Báo cáo kiểm thử — HKG · Wave 2 (Phiên họp) · tập P0

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · commit repo `c933c09` (+ thay đổi chưa commit) · bundle không đọc lại
- Tài khoản (alias): `admin_A` · `quan_ly` · `chu_tri` · `thu_ky` · `thanh_vien` · `ho_tro`
- Thời điểm: 2026-10-12 15:40 → 17:30 (giờ máy, GMT+7). Cổng môi trường đạt 15:40 (`results/env-gate-2026-10-12T08-40-10`).
- Run ID các lượt: `202610121558` (có lỗi dụng cụ, **không trích**) · `202610121626` · `202610121704` · `202610121713` (lượt chốt từng case)
- Nguồn kết quả hợp lệ: `w2-p0-2026-10-12T09-26-28` (VDP_01/02/08/14/29/54, DSP_07, TSP_08) · `…T10-04-05` (VDP_58, VDP_09) · `…T10-13-42` (TSP_135, VDP_37, VDP_43)
- Cổng dụng cụ đo: ĐẠT (self-test 2/2 · lọc mẫu 4/4) · Vệ sinh dữ liệu: SẠCH (không case nào trùng byte với case trước)
- Tiến độ: 15 case UI P0 → **PASS 13 · FAIL 0 · BLOCKED 2 · INVALIDATED 0**. 3 case `[security]` không chạy (xem dưới).

## Giới hạn của phép đo này
- Chỉ **18/337** TC (tập P0). 319 TC còn lại của wave 2 **chưa chạy**; không suy ra gì về chúng.
- **Loại phiên họp không phải «Phiên họp Thường kỳ UBND»** như mọi TC ghi: bản đó đang «Không hoạt động» nên dùng fixture `QA-AUTOTEST-FIX-LOAI-W2` (user duyệt seed). Case nào có kỳ vọng phụ thuộc Loại cụ thể thì chưa được kiểm.
- Có phiên làm việc khác (wave 1/wave 3, vd `UQ_24`) ghi vào cùng hệ thống trong lúc chạy; dọn của tôi chỉ theo tiền tố `QA-AUTOTEST <MÃ> <RUN_ID>`.
- Bước Gửi Duyệt/Công bố/Từ chối bằng UI chỉ kiểm cột Trạng thái + toast. Thông báo chuông kèm lý do của VDP_14, VDP_29 **chưa kiểm** (VDP_29 chỉ kiểm Trang chủ `thanh_vien`).
- VDP_37, VDP_43: bấm «Bắt đầu phiên họp» **sau khi chờ qua giờ bắt đầu**, giờ bắt đầu đặt +7 phút (TC ghi +10) để rút thời gian chờ.

## PASS (13)
`HKG_DSP_07` · `HKG_TSP_08` · `HKG_TSP_135` · `HKG_VDP_01` · `HKG_VDP_02` · `HKG_VDP_08` · `HKG_VDP_09` · `HKG_VDP_14` · `HKG_VDP_29` · `HKG_VDP_37` · `HKG_VDP_43` · `HKG_VDP_54` · `HKG_VDP_58`
Chữ thông báo thực tế (chép nguyên văn, chờ Q-HKG-87/98/99): «Thêm mới phiên họp thành công» · «Cập nhật phiên họp thành công» · «Gửi duyệt phiên họp thành công» · «Công bố phiên họp thành công» · «Từ chối phiên họp thành công» · «Hủy phiên họp thành công» · «Xóa thành công!» · popup xóa «Xóa phiên họp: <tiêu đề>? Hủy / Đồng ý» · «Đã bắt đầu phiên họp» · «Đã kết thúc phiên họp».
`VDP_58`: hệ báo «Không được phép xóa phiên họp đã công bố!» (spec CHNND_209: «Phiên họp đã được công bố, không thể xóa!») — chặn đúng, phiên còn «Công bố»; lệch chữ, chép theo TC.

## BLOCKED (2)
- `HKG_VDP_38` — `blockedCause=TOOL`: bước click timeout trên luồng chu_tri (Xác nhận tham gia → Tham gia → Bắt đầu); luồng trong phòng chưa dò. **Không chạy lại** vì mỗi lần Bắt đầu để lại phiên không xóa được (xem Dọn dẹp) — cần QA đồng ý.
- `HKG_TSP_09` — `TOOL`: cần tạo Khách mời + 2 nội dung phiên (tab Nội dung chưa dò selector).

## Không chạy
`HKG_TSP_150` · `HKG_TSP_153` · `HKG_VDP_76` — lane `security`, chưa được gọi tên trong lượt này.

## Phát hiện cần đưa vào TC / sổ câu hỏi (không phải bug đã chốt)
| # | Quan sát | Hệ quả với TC | Gợi ý |
|---|---|---|---|
| L1 | **Thư ký bắt buộc** khi Lưu («Vui lòng chọn thư ký cho phiên họp»), form hiện «Thư ký *» | TC `TSP_08`… không điền Thư ký; liên quan Q-HKG-88 (chốt Thư ký có bắt buộc) | cập nhật bước TC; ghi nhận vào Q-HKG-88 |
| L2 | **Giấy mời bắt buộc** khi Lưu / Gửi Duyệt («Vui lòng thêm giấy mời cho phiên họp») | mọi TC tạo phiên thiếu bước đính giấy mời | thêm bước chung vào `_w2.js` (BB) |
| L3 | Đổi **giờ bắt đầu** ở form Sửa tự dời **giờ kết thúc** theo cùng độ lệch | TSP_135 bước 3 cần đặt giờ bắt đầu trước, kết thúc sau | ghi bước; hỏi BA đây có phải thiết kế |
| L4 | «Bắt đầu phiên họp» ngoài khung thời gian bị chặn: «Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình…» | VDP_37 thiếu bước «chờ qua giờ bắt đầu» (VDP_43 có) | sửa TC VDP_37 |
| L5 | Phiên **Đã kết thúc/Hoàn thành không xóa được** (UI «Không được phép xóa phiên họp đã kết thúc!», API 403) | bước dọn «Đang diễn ra/Hoàn thành: theo SC_CHAY» không khả thi → mọi case chạy tới Kết thúc/Bắt đầu đều để lại rác | **cần quyết định** (Q-HKG-106): API dọn riêng cho QA, hay chấp nhận rác có đăng ký |
| L6 | Phiên **Công bố** không xóa bằng API (403); phải «Hủy phiên họp» qua UI (có lý do) rồi xóa | dọn của VDP_08/09/29/58 | đã làm trong runner |
| L7 | Loại «Phiên họp Thường kỳ UBND» đang Không hoạt động; Loại «Thường kỳ» (Hoạt động) và 4 loại `QA-AUTOTEST LPH_…` (RUN `202610121521`) là rác/không rõ nguồn từ lượt wave 1 | đã chuyển sang fixture riêng | báo phiên wave 1 dọn |
| L8 | Trang chủ thật nằm ở `/admin` (không phải `/`); `chu_tri` đăng nhập vào `/admin/meetings`; chuông `.ant-badge` mở panel đọc được | selector cho wave 3 | lưu vào cache selector |

## Dọn dẹp
- Đã xóa theo case: 11/13 case sạch (đọc lại = 0). Phiên Công bố dọn bằng «Hủy phiên họp» (UI) → xóa.
- **CLEANUP_FAILED: 2 phiên** (hệ thống chặn xóa phiên đã kết thúc, xem L5):
  - `QA-AUTOTEST VDP_37 202610121713` · id `c941243a-01f3-c8cf-5fbe-cd58e2f52f10` · Hoàn thành
  - `QA-AUTOTEST VDP_43 202610121713` · id `d041243a-edf0-4b35-4f60-228648b31966` · Hoàn thành
  → cảnh báo môi trường: 2 phiên rác trong lịch ngày 12/10 Phòng 202. Chưa tìm được đường xóa hợp lệ; không tự vượt cơ chế chặn.
- Fixture giữ lại: `QA-AUTOTEST-FIX-LOAI-W2` (Loại, Hoạt động) — đã ghi README §7, **chưa đủ 4 yêu cầu D-01** (thiếu cờ dọn trong script + lịch quét).
- Lượt `202610121558`: 4 phiên Công bố sót đã dọn tay bằng UI sau lượt (0 còn).

## Bài học dụng cụ đo (ghi để lần sau không lặp)
- Hộp thoại có «Gửi / Hủy»: bấm theo nút chính `ant-btn-primary`, đừng khớp theo chữ.
- `setPicker` bằng id `…0` chỉ đúng ở form Thêm mới; ở form Sửa id là UUID → no-op âm thầm. Đã đổi sang tiền tố tổng quát.
- Nên đọc lại giá trị ô sau khi set (assert dụng cụ) — thêm vào E-01b cho runner HKG.
