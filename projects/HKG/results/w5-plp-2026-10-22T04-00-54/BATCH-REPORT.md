# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP) (đang chạy)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: https://imeeting.ddns.net/assets/app-CYedtNye.js · repo c1db645
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610221100
- Thời điểm: 2026-10-22T04:00:55.578Z → 2026-10-22T04:06:53.716Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: ĐẠT — đúng hệ https://imeeting.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0)
- Vệ sinh dữ liệu: chưa chấm
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 17/37 · PASS 0 · FAIL 5 · BLOCKED 12 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_06.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (5)
### HKG_PLP_03 (P2) — Tìm trong tab: tiêu đề đầy đủ / chuỗi con / không tồn tại
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✗ Lưu phiên thành công — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thất bại | PUT /api/meeting-config/f373243a-fc86-d836-5538-db454ff5a2cb HTTP 200
- ✗ Tìm đúng P1: chỉ P1 — Không có dữ liệu nào để hiển thị
- ✗ Chuỗi con: cả P1 và P2 — Không đạt
- ✓ Không tồn tại: lưới không có hai phiếu — Đạt
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_03/PLP_03__tim-p1.png ; results/w5-plp-2026-10-22T04-00-54/evidence/PLP_03/PLP_03__tim-trong.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_26 (P1) — Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thất bại | PUT /api/meeting-config/f473243a-2e37-e07d-1862-6de6ac87698c HTTP 200
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_26/PLP_26__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_29 (P2) — Sao chép phiếu trong tab → phiếu mới thuộc cùng phiên
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thất bại | PUT /api/meeting-config/f473243a-2fa9-1c7a-67df-1e11dd2119ba HTTP 200
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_29/PLP_29__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_30 (P1) — Xóa phiếu khỏi phiên → mất khỏi tab; ở `/admin/votings/surveys` phiếu còn, Nơi sử dụng «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thất bại | PUT /api/meeting-config/f573243a-cf12-7a7b-a6e3-09164aa182f4 HTTP 200
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_30/PLP_30__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

### HKG_PLP_55 (P1) — Xóa phiên có phiếu Hoạt động → phiếu còn ở `/admin/votings/surveys`, Nơi sử dụng «Độc lập»
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Toast «Tạo phiếu biểu quyết thành công» — Tạo phiếu biểu quyết thành công
- ✗ Toast «Cập nhật phiên họp thành công» — footer=Lưu Hủy phiên họp · count=1 · enabled=true | Cập nhật phiên họp thất bại | PUT /api/meeting-config/f573243a-797f-ea8b-0225-4d74f6993f48 HTTP 200
- ✗ Nơi sử dụng «Phiên họp: <tên phiên>» — Active · Độc lập
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_55/PLP_55__sau-luu.png
- Dọn dẹp: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## BLOCKED (12)
### HKG_PLP_33 (P2) — Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab
- blockedCause: ACCOUNT
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- Chưa có tài khoản không quyền Sửa phiếu và không phải người tạo (Q-HKG-01 còn treo phần quyền lẻ). Không đổi vai trò trong lượt này. Không chấm vế «không có Chỉnh sửa».
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_33/PLP_33__admin-co-tab.png ; results/w5-plp-2026-10-22T04-00-54/evidence/PLP_33/PLP_33__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_51 (P1) — Trong phòng họp (phiên Đang diễn ra): icon Biểu quyết → danh sách phiếu → biểu quyết được
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- ✓ Không bấm «Bắt đầu phiên» — Công bố
- HKG_PLP_51 cần phiên Đang diễn ra trong phòng họp. Lượt này không bấm «Bắt đầu phiên». Không chấm vế biểu quyết trong phòng.
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_51/PLP_51__khong-bat-dau-phien.png ; results/w5-plp-2026-10-22T04-00-54/evidence/PLP_51/PLP_51__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_58 (P2) — Kết thúc phiên khi phiếu Đang biểu quyết → phiên Hoàn thành, phiếu vẫn tiếp tục chạy độc lập
- blockedCause: TOOL
- ✓ Setup: phiên Công bố — trạng thái ANNOUNCED
- HKG_PLP_58 cần Kết thúc phiên đang diễn ra khi phiếu Đang biểu quyết. Lượt này không bấm «Bắt đầu phiên», nên chưa đo Q-HKG-182 ở case này.
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_58/PLP_58__khong-bat-dau-phien.png ; results/w5-plp-2026-10-22T04-00-54/evidence/PLP_58/PLP_58__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 1, còn 0

### HKG_PLP_01 (P2) — Tab «Phiếu lấy ý kiến» ở form «Cập nhật phiên họp»: ô Tìm kiếm, Tạo phiếu mới, Chọn từ danh sách phiếu, lưới đ
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_01 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_01/PLP_01__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_02 (P3) — Tổng thể tab Phiếu lấy ý kiến: bố cục, chính tả
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_02 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_02/PLP_02__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_19 (P1) — Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_19 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_19/PLP_19__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_20 (P2) — Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_20 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_20/PLP_20__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_22 (P2) — Lưu nháp phiếu trong phiên: thành phần trống, Tắt đồng bộ → «Bản nháp»
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_22 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_22/PLP_22__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_23 (P2) — Phiếu của ND1 bật đồng bộ → người biểu quyết = thành phần của ND1, không phải cả phiên
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_23 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_23/PLP_23__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_27 (P2) — Phiếu Đang biểu quyết → Chỉnh sửa → modal giới hạn như phiếu độc lập
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_27 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_27/PLP_27__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_28 (P2) — Phiếu Kết thúc / Đã công bố → không có Chỉnh sửa
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_28 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_28/PLP_28__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

### HKG_PLP_31 (P2) — Xóa phiếu Đang biểu quyết khỏi phiên → ghi nhận chặn hay cho gỡ
- blockedCause: TOOL
- Lỗi dụng cụ đo: Không dựng được phiên QA-AUTOTEST PLP_31 202610221100: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev
- Bằng chứng: results/w5-plp-2026-10-22T04-00-54/evidence/PLP_31/PLP_31__loi.png
- Dọn dẹp: phiếu/mẫu xóa 0, còn 0; phiên dọn 0, còn 0

## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)