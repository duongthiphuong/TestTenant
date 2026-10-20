# Phân loại và log lỗi tên chủ đề — 19/10/2026

Môi trường: https://hopkhonggiay.ddns.net · stag · bundle app-DGInWKRp.js · alias admin_A · bắt đầu 2026-10-19T04:50:43.646Z · commit kho test 96341f8 (không phải commit sản phẩm).

Self-test: 29/29. retries=0. Dữ liệu ba case độc lập; không trùng byte, không đọc chuỗi chờ. So với 12/10 cùng ba triệu chứng; TLC_22 hôm nay bắt được toast thành công, lỗi còn lại là dữ liệu không trim. TLC_23 là lỗi lưu chủ đề 256, không dùng thông báo lỗi nội bộ làm kết quả nội dung nghiệp vụ.

Cổng thực thi: login admin_A và API seed/công bố phiên thành công trước thao tác case; target thực tế trùng testproject.yml.

Cleanup mỗi case đọc lại 0; quét tiền tố QA-AUTOTEST với runId 202610191150: HTTP 200, còn 0.

Giới hạn: ảnh bổ sung TLC_23 chụp sau toast đã tắt; lỗi và độ dài input/API đọc lại nằm trong RESULT.json. Không có video/network trace.

Nguồn yêu cầu: decisions.md D-52 (QA xác nhận 19/10/2026); blueprint_wave4_TaiLieu_20261007.md dòng 121–123; ngưỡng TLPH_54 trong tài liệu cũ.

## HKG_TLC_21
Nhãn: Application Bug; đề xuất đã được QA duyệt log.
Mong đợi: Chặn lưu tên chủ đề chỉ có khoảng trắng, báo lỗi bắt buộc.
Thực tế: ✗ Không có toast thành công (Cập nhật phiên họp thành công) · ✗ Không lưu chủ đề tên khoảng trắng (API 1)
Bằng chứng: evidence/HKG_TLC_21/HKG_TLC_21__sau-luu.png, evidence/HKG_TLC_21/HKG_TLC_21__bo-sung-bang-chung.png
Đã loại trừ: cùng tài khoản/tiền đề tạo phiên thành công; runner thao tác form thật, đọc giá trị API từng phiên riêng. Không gán Flaky.

## HKG_TLC_22
Nhãn: Application Bug; đề xuất đã được QA duyệt log.
Mong đợi: Cắt khoảng trắng đầu/cuối tên chủ đề trước khi lưu.
Thực tế: ✓ Toast thành công (Cập nhật phiên họp thành công) · ✗ Đã cắt khoảng trắng đầu/cuối (API: «  QA-AUTOTEST TLC_22 202610191150 CĐ1  »)
Bằng chứng: evidence/HKG_TLC_22/HKG_TLC_22__bo-sung-bang-chung.png
Đã loại trừ: cùng tài khoản/tiền đề tạo phiên thành công; runner thao tác form thật, đọc giá trị API từng phiên riêng. Không gán Flaky.

## HKG_TLC_23
Nhãn: Application Bug; đề xuất đã được QA duyệt log.
Mong đợi: Lưu thành công tên chủ đề đúng 256 ký tự, dữ liệu đọc lại khớp chuỗi nhập.
Thực tế: ✓ Ô nhận đủ 256 (độ dài 256) · ✗ Toast thành công (Cập nhật phiên họp thất bại: Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!) · ✗ Lưu đủ 256, khớp từng ký tự (không có)
Bằng chứng: evidence/HKG_TLC_23/HKG_TLC_23__bo-sung-bang-chung.png
Đã loại trừ: cùng tài khoản/tiền đề tạo phiên thành công; runner thao tác form thật, đọc giá trị API từng phiên riêng. Không gán Flaky.
