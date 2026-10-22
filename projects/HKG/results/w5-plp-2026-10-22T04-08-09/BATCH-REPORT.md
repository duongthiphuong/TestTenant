# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net · bundle: ? · repo ?
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID 202610221108
- Thời điểm: 2026-10-22T04:08:09.824Z → 2026-10-22T04:12:05.192Z
- Cổng dụng cụ đo: ĐẠT — vệ sinh 29/29 · chấm 6/6 · Cổng môi trường: KHÔNG ĐẠT — đang ở https://hopkhonggiay.ddns.net, dự kiến https://imeeting.ddns.net
- Vệ sinh dữ liệu: chưa chấm
- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js

- Tiến độ: 0/29 · PASS 0 · FAIL 0 · BLOCKED 0 · OBSERVED 0 · NOT-RUN 0

## Giới hạn của phép đo này
- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].
- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): HKG_PLP_06, HKG_PLP_33, HKG_PLP_03, HKG_PLP_26, HKG_PLP_29, HKG_PLP_30, HKG_PLP_55, HKG_PLP_51, HKG_PLP_58, HKG_PLP_01, HKG_PLP_02, HKG_PLP_19, HKG_PLP_20, HKG_PLP_22, HKG_PLP_23, HKG_PLP_27, HKG_PLP_28, HKG_PLP_31.
- Không bấm «Bắt đầu phiên».
- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.
- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).

## Case kẹt Q-HKG-182
- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.

## FAIL (0)


## BLOCKED (0)


## OBSERVED (0)


## PASS (0)
—

## NOT-RUN (0)