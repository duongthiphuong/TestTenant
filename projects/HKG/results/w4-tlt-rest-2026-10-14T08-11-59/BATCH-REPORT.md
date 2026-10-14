# Báo cáo kiểm thử — HKG · Tài liệu phiên - Tệp, nhóm (nhóm còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen
- Thời điểm: 2026-10-14T08:11:59.249Z → 2026-10-14T08:11:59.251Z
- Run ID: 202610141511 | Môi trường: stag
- Tiến độ: 0 case · PASS 0 · FAIL 0 · BLOCKED 0 · NOT-RUN 0 · OBSERVED 0 · INVALIDATED 0
- Cổng dụng cụ đo: KHÔNG ĐẠT — guard xóa thư viện từ chối thiếu RUN_ID  ·  Vệ sinh dữ liệu: —
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api replay / perf.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Vào phòng (nếu có) chỉ qua «Xác nhận tham gia» + «Tham gia phiên họp» trên phiên Công bố.
- Không đổi vai trò tài khoản. Không chạy XSS / IDOR / phát lại API / EICAR.
- Không tải file ~50MB (TLT_72) — tải nặng lên server dùng chung chưa được đồng ý trong lượt này.
- TLT_52 chạy ngoài batch trên 2 ngày — không dựng dữ liệu giữ lại.
- FAIL là Potential Failure. Không tạo bug ticket (H-02).

**Dụng cụ đo không đạt (E-01a) — không chạy batch.**

## Dọn dẹp
- (chưa chạy)

## Bài học UI / TC đề xuất
- Không thấy control mới ngoài các nút đã có trong case.