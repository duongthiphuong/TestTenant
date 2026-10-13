# Báo cáo kiểm thử — HKG wave 3 · lượt P0

## Dấu vân tay môi trường
- URL đã bắn vào: `https://hopkhonggiay.ddns.net` (đối chiếu đúng với `testproject.yml`)
- Commit / phiên bản: kho test `c933c09` (+ thay đổi chưa commit) · phiên bản sản phẩm trên stag: không đọc được
- Tài khoản (alias): `admin_A`, `chu_tri`, `thu_ky`, `thanh_vien`, `ho_tro`, `nguoi_uy_quyen`, `nguoi_duyet_tl`, `quan_ly`
- Thời điểm: 2026-10-12 ~15:40 → 17:10 (giờ VN)
- Run ID các lượt: `202610121616` (lượt đầy đủ) · `…1633` · `…1644` · `…1653` · `…1659` · `…1708` (chạy lại phần lỗi dụng cụ đo)
- Cổng dụng cụ đo: ĐẠT (self-test 29/29) · Cổng môi trường: ĐẠT (6 vai trò đăng nhập; `nguoi_duyet_tl` / `nguoi_uy_quyen` dùng được ở các case)
- Vệ sinh dữ liệu (E-01b): không có hai case trả kết quả giống hệt nhau, không trùng chuỗi mẫu. Có **5 lượt dụng cụ đo sai đã bị phát hiện và sửa** (xem «Giới hạn»), kết quả bị huỷ không được trích.

Tiến độ: 20 case P0 · **PASS 9 · FAIL 5 · BLOCKED 1 · NOT_RUN 5 (lane security)**

## Giới hạn của phép đo này
1. **Phiên dựng bằng API admin** (D-25), không đi đường step 1–3 (Thêm mới → Gửi duyệt → Công bố). Vì vậy vế «giờ lệch 7 tiếng ở form Thêm mới» (TSP_77) **không đo được** ở các case màn chờ.
2. **Phiên phòng dùng chung 7 case** (DBP_07 · DHP_01 · DHP_08 · DHP_50 · DBP_42 · DBP_53 · DHP_101), chạy theo thứ tự — không phải 7 phiên riêng như step giấy. `DBP_53` dùng lại đăng ký phát biểu của `DBP_42` (không gửi đăng ký riêng).
3. Phiên dựng bằng **giờ địa phương VN**: server so khung giờ theo giờ VN (dựng bằng UTC → «Không thể bắt đầu phiên họp ngoài khung thời gian»).
4. Một số vế chỉ đọc được qua ảnh, không tự chấm: giờ gửi diễn biến so với đồng hồ (DBP_07), icon điểm danh mờ (DHP_50), tích xanh/X đỏ (UI cũ, Spec mismatch).
5. Lỗi dụng cụ đo đã gặp (ghi để cộng vào tài sản tích luỹ): (a) tên nút có tiền tố biểu tượng nên `^…$` không khớp; (b) `.ant-drawer-content` không tồn tại, drawer là `.ant-drawer-right`; (c) `/admin/scheduler` trả «Not found» — lịch cá nhân ở `/admin/meetings/scheduler`; (d) check «popup đóng» của MC_51 và check giờ header của DHP_01 khớp nhầm khối khác. Các kết quả sai do đó **đã bị bỏ**, số liệu dưới đây là của lượt chạy lại.

## FAIL
### HKG_MC_14 · HKG_DHP_08 — người không được mời đọc được chi tiết phiên qua API *(ứng viên Application Bug — chờ QA, H-02)*
- UI chặn đúng (không hiện dữ liệu phiên). Nhưng `GET /api/meeting-config/{id}` bằng phiên `nguoi_uy_quyen` / `nguoi_duyet_tl` (không có trong danh sách tham dự) trả **HTTP 200** với đủ `meetingInformation`, `meetingAttendees` (4 người), `meetingContents`, `meetingInvitations`… — giống hệt phản hồi cho người được mời. Đối chứng: `thanh_vien` (được mời) và `admin_A` cũng 200 → endpoint không kiểm tra tư cách tham dự.
- Bằng chứng: `wave3-p0-2026-10-12T09-16-24/` (MC_14, DHP_08), thăm dò `probe-w3-idor.js` (đọc 1 phiên, đã dọn). Không đọc quá một bản ghi.
- Hành vi URL: mở URL màn chờ / phòng bằng người không được mời **không** về `/auth/unauthorized` như Observed 2026-10-07 mà về lịch cá nhân, không có thông báo nào.

### HKG_DHP_01 — header phòng của người không phải chủ trì lệch 7 giờ *(cùng họ nguyên nhân HKG_TSP_77 — KHÔNG log bug riêng theo case)*
- `thanh_vien` (và `nguoi_duyet_tl`) thấy header «12/10/2026 **09:51** – 18:48» và đồng hồ **07:00:25** (đang chạy từ 07:00:00); chủ trì thấy đúng «16:51» và đồng hồ bắt đầu từ 00:00:00. Phiên thật 16:48–18:48.
- Các vế khác đạt: URL `&join=1`, đồng hồ tăng 10 giây/10 giây, badge «Đang diễn ra», panel Diễn biến · Điểm danh, thanh công cụ đáy.
- Bằng chứng: `wave3-p0-rerun-2026-10-12T09-44-14/evidence/HKG_DHP_01/`.

### HKG_UQ_30 — sau «Đồng ý ủy quyền», nút «Từ chối ủy quyền» vẫn còn
- Người nhận Đồng ý → trạng thái «Tham gia», thanh_vien chuyển «Tham gia» (API `status=1`), `chu_tri` thấy «Tham gia 1/4». Đạt.
- Lệch: kỳ vọng «Đồng ý ủy quyền» / «Từ chối ủy quyền» **ẩn**; thực tế còn «Từ chối ủy quyền» (kèm «Tham gia phiên họp»). Có thể là thiết kế (thu hồi sau khi đồng ý) → cần QA/BA xác nhận (nhãn `Requirement Unclear` / `Application Bug`).

### HKG_DBP_53 — nhãn sau khi Duyệt khác spec *(hành vi đúng, nhãn lệch)*
- `chu_tri` bấm «Duyệt» → diễn biến của `thanh_vien` hiện «**Bắt đầu phát biểu**» + nút «Kết thúc phát biểu»; `ho_tro` thấy cùng diễn biến. Spec kỳ vọng «[Đang phát biểu]».
- Quan sát thêm (cần xác nhận bằng một lượt riêng): sau Duyệt, «Danh sách đăng ký phát biểu» hiện **2 dòng giống hệt** cho một đăng ký duy nhất.

## BLOCKED
### HKG_UQ_52 — `blockedCause: ENV`
- Tiên quyết D-26 (gán `quan_ly` làm QL lịch «Phòng Công nghệ thông tin») **không dựng được**: ở `/admin/organization-unit-calendar-managers` → «Thêm người quản lý», `GET …/calendarManagers/availableUsers` trả **HTTP 500** với bộ lọc rỗng / «a» / «admin» / «Quản», và 200 danh sách rỗng với «QA_Qli» / «Qli» → không chọn được `quan_ly`.
- **Cần dev:** sửa lỗi 500 của `availableUsers`, hoặc gán thủ công `quan_ly` ở môi trường. Sau đó chạy lại `ONLY=HKG_UQ_52 node projects/HKG/run-wave3-p0.js`.

## NOT_RUN (lane security chưa được gọi tên trong lượt yêu cầu)
`HKG_MC_92` · `HKG_MC_102` · `HKG_UQ_72` · `HKG_DHP_95` · `HKG_DBP_76`.
Lưu ý: `MC_14` / `DHP_08` ở trên cho thấy API thiếu kiểm tra quyền, nên nhóm security có nhiều khả năng ra phát hiện — nên chạy khi bạn đồng ý.

## PASS
`HKG_MC_01` · `HKG_MC_15` · `HKG_MC_26` · `HKG_MC_51` · `HKG_UQ_24` · `HKG_DHP_101` · `HKG_DBP_07` · `HKG_DHP_50` · `HKG_DBP_42`

Ghi chú các case PASS:
- **MC_51:** lượt đầu bị chấm FAIL do check «popup đóng» của dụng cụ đo; ảnh bằng chứng cho thấy popup đã đóng, trạng thái «Vắng mặt», có «Lý do vắng mặt», có lại nút «Xác nhận tham gia». Nhãn trạng thái chép nguyên văn («Vắng mặt»), chưa chấm vì `Q-HKG-111`.
- **UQ_24:** nhãn ở màn chờ là «**Người thay mặt**» (spec: «Người được ủy quyền») và nút đổi thành «**Chỉnh sửa người thay mặt tôi**» sau khi ủy quyền — Spec mismatch, chép nguyên văn. Người nhận mở màn chờ qua sự kiện «Được ủy quyền» trên lịch (URL có `&delegatedPath=`); mở thẳng URL không có `delegatedPath` thì không thấy màn chờ. Chuông có thông báo nhắc tên phiên (`Q-HKG-109` chỉ ghi nhận).
- **DBP_42:** `nguoi_duyet_tl` không thấy diễn biến đăng ký ở khung Diễn biến (đúng), **nhưng vẫn thấy dòng đăng ký ở panel «Danh sách đăng ký phát biểu»** — spec không nói panel này có ẩn với người khác không → câu hỏi cho BA.
- **DHP_50:** tooltip 2 nút: «Điểm danh» / «Báo vắng» (ghi nhận, không chấm — D-33).

## Dọn dẹp
- Mỗi phiên xóa bằng API theo id đã tạo, đọc lại xác nhận mất: **mọi phiên `sạch`**, quét theo Run ID cuối mỗi lượt: **0 còn sót**. Không xóa hàng loạt.
- Không tạo fixture giữ lâu. Việc gán D-26 chưa thực hiện được nên chưa có gì để đăng ký.

## Câu hỏi mới cho QA / BA / Dev
| # | Câu hỏi | Ai | Ảnh hưởng |
|---|---|---|---|
| N1 | `GET /api/meeting-config/{id}` trả 200 cho người không được mời: có chủ ý không? | Dev | MC_14 · DHP_08 (+ lane security) |
| N2 | Header phòng của người không phải chủ trì lệch 7 giờ — gộp vào TSP_77? | Dev | DHP_01 |
| N3 | Sau «Đồng ý ủy quyền», «Từ chối ủy quyền» còn hiện có phải thiết kế? | BA | UQ_30 |
| N4 | Nhãn sau khi Duyệt đăng ký phát biểu: «Bắt đầu phát biểu» hay «Đang phát biểu»? Và 2 dòng trùng ở danh sách đăng ký | BA/Dev | DBP_53 |
| N5 | Panel «Danh sách đăng ký phát biểu» có hiển thị cho người tham dự thường không? | BA | DBP_42 |
| N6 | `availableUsers` trả 500 ở màn QL lịch đơn vị | Dev | UQ_52 + toàn bộ case đơn vị wave 3 |

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Nút «Chỉnh sửa người thay mặt tôi» thay cho «Ủy quyền thay mặt» sau khi đã ủy quyền; dòng «Người thay mặt» ở khối người tham dự | thu hồi / đổi người ủy quyền | chưa |
| L2 | Sự kiện «Được ủy quyền» (màu cam) trên lịch; URL có `delegatedPath`; mở thẳng URL không có tham số thì không vào được | quyền mở màn chờ của người nhận ủy quyền | chưa |
| L3 | Nút «Từ chối ủy quyền» còn sau khi đã Đồng ý | từ chối sau khi đã đồng ý | chưa |
| L4 | «Danh sách đăng ký phát biểu»: nút Duyệt / Từ chối; sau Duyệt có nút «Kết thúc phát biểu» | từ chối đăng ký · kết thúc phát biểu | chưa |
| L5 | Panel «Thành phần tham dự» trong phòng: bộ đếm Tổng / Đã điểm danh / Vắng mặt / Chưa điểm danh, «Trong thời gian điểm danh» | điểm danh ngoài thời gian | chưa |
| L6 | Chủ trì vào phòng được trước giờ nhưng «Bắt đầu» báo «Không thể bắt đầu phiên họp ngoài khung thời gian đã cấu hình» khi ngoài khung | bắt đầu ngoài khung giờ | chưa |

## Tệp sinh ra
`projects/HKG/run-wave3-p0.js` · `w3-lib.js` · `seed-d26.js` · `probe-d26.js` · `probe-w3-*.js` · bằng chứng trong `results/wave3-p0-*` (JSON + ảnh).
