# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c76397d · bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID 202612041305
- Thời điểm: 2026-12-04T06:05:13.952Z → 2026-12-04T06:07:11.705Z
- Run ID: 202612041305 | Môi trường: stag
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (✓ measurement-integrity selftest: 29 đạt, 0 hỏng) · chấm cục bộ 5/5 · Cổng môi trường: ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (0 mẫu)
- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js

- Tiến độ: 5/5 · PASS 0 · FAIL 0 · BLOCKED 5 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0

## Giới hạn của phép đo này
- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.
- Case đã có kết quả đo trước, không chạy lại: PLB_34=PASS · PLB_72=PASS · PLB_73=PASS · PLB_74=PASS · PLB_16=BLOCKED · PLB_31=PASS · PLB_32=BLOCKED · PLB_35=BLOCKED · PLB_36=BLOCKED · PLB_38=BLOCKED
- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.
- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.

## FAIL (0)

## BLOCKED (5)
### HKG_PLB_16 (P3) — «Phiếu của tôi»: Người tạo + Nơi sử dụng + Ngày tạo kết hợp → giao điều kiện; Xóa bộ lọc → về đủ
- blockedCause: TOOL
- Thiếu bộ lọc kết hợp. Người tạo=false (lbl:Trạng thái Tìm kiếm nâng cao Người t|lbl:Người tạo Người tạo|lbl:Người tạo Người tạo|lbl:Người tạo|Trạng thái|Người tạo|Vai trò|Nơi sử dụng|10 / trang) · Nơi=true (lbl:Trạng thái Tìm kiếm nâng cao Người t|lbl:Nơi sử dụng Nơi sử dụng) · ô ngày=2 · creator«admin»
- Bằng chứng: results/w5-plb-2026-12-04T06-05-13/evidence/PLB_16/PLB_16__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_PLB_32 (P1) — Phiếu hết giờ khi modal đang mở → Gửi phiếu → báo hết hạn, không ghi nhận
- blockedCause: DATA
- Không mở modal trước giờ
- Bằng chứng: results/w5-plb-2026-12-04T06-05-13/evidence/PLB_32/PLB_32__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_PLB_35 (P1) — Đã gửi «Đồng ý» → sửa sang «Không đồng ý» → kết quả chỉ tính lần cuối, Đã biểu quyết vẫn 1
- blockedCause: DATA
- Không mở được modal biểu quyết của thanh_vien (case gốc PLB_24)
- Bằng chứng: results/w5-plb-2026-12-04T06-05-13/evidence/PLB_35/PLB_35__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_PLB_36 (P2) — Gửi lại không đổi gì → kết quả không nhân đôi
- blockedCause: DATA
- Không mở được modal biểu quyết của thanh_vien (case gốc PLB_24)
- Bằng chứng: results/w5-plb-2026-12-04T06-05-13/evidence/PLB_36/PLB_36__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

### HKG_PLB_38 (P2) — Phiếu Đã công bố → «Xem phiếu đã gửi» hiện đúng lựa chọn cuối
- blockedCause: DATA
- Không mở được modal biểu quyết của thanh_vien (case gốc PLB_24)
- Bằng chứng: results/w5-plb-2026-12-04T06-05-13/evidence/PLB_38/PLB_38__loi.png
- Dọn dẹp: phiếu/mẫu xóa 2, còn 0; phiên còn 0

## OBSERVED (0)

## INVALIDATED (0)

## PASS (0)
—

## NOT-RUN (0)

## Dọn dẹp
- Theo từng case: xem mục trên. Cuối batch: phiếu 0 · mẫu 0 · phiên 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |