# Báo cáo wave 7 · Nhắn tin & Hỗ trợ (lượt bổ sung)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net · Run ID 202610141505 · 2026-10-14T08:05:36.222Z → 2026-10-14T08:10:27.834Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · lane: ui · security: KHÔNG chạy (HKG_NTH_54–59)
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 (`shared/measurement-integrity/selftest.js`, trước batch)
- Vệ sinh dữ liệu: SẠCH — bốn vai trò cho quan sát khác nhau; các dòng BLOCKED trùng chữ vì cùng một tiên quyết, không phải đọc lại DOM case trước (RT-02)
- Tiến độ: 44 case · PASS 0 · FAIL 0 · BLOCKED 35 · NOT-RUN 6 · RECORDED 3 (có ảnh, không chấm PASS)
- Dọn: QA-AUTOTEST NTH2 202610141505 — deletes 403 → hủy công bố 200 → deletes 204 · đọc lại trong script left 0 · đọc lại độc lập HTTP 200, còn 0. Không xóa phiên agent khác.
- Không bấm «Bắt đầu phiên họp». Badge trên ảnh vẫn «Công bố», đồng hồ 00:00:00.

## Đối chiếu ảnh (sửa câu «vào phòng» của script)
Script lượt này coi URL `/admin/meetings/scheduler` là đã vào phòng. Ảnh cho thấy chỉ chủ trì và thư ký ở trong phòng. Thành viên và hỗ trợ đứng ở màn chờ: nút «Tham gia phiên họp» xám, trạng thái tham gia «Tham gia». Không chạy lại vì vào phòng hai vai đó phải bấm «Bắt đầu phiên», việc lượt này cấm. Điều kiện `inRoom` đã sửa trong `run-w7-nth2.js` cho lượt sau.

- Icon nhắn tin (`message` / trò chuyện): **không có** trên thanh công cụ trong phòng của chu_tri và thu_ky. Ảnh: `evidence/NTH2/NTH2__chu_tri-phong.png`, `evidence/NTH2/NTH2__thu_ky-phong.png`.
- Icon hỗ trợ: **có** với chu_tri và thu_ky. Panel chỉ có «Tất cả / Chưa xử lý / Đang xử lý / Đã hoàn thành» và chữ «Chưa có yêu cầu hỗ trợ». **Không có** nút hay ô tạo yêu cầu. Ảnh: `evidence/NTH2/NTH2__chu_tri-ho-tro.png`, `evidence/NTH2/NTH2__thu_ky-ho-tro.png`.
- thanh_vien, ho_tro: màn chờ, không có thanh icon trong phòng. Ảnh: `evidence/NTH2/NTH2__thanh_vien-phong.png`, `evidence/NTH2/NTH2__ho_tro-phong.png`.

Thiếu icon nhắn tin và thiếu nút tạo yêu cầu → BLOCKED (FEATURE), không FAIL. Không ghi PASS. Không tạo bug ticket. Q-HKG-267 vẫn mở (icon nhắn tin còn trong phạm vi nghiệm thu hay không).

## BLOCKED
### HKG_NTH_08 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_11 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_13 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_14 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_15 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_16 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_17 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_18 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_19 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_21 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_22 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_23 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_27 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_28 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_29 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_30 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_32 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_33 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_34 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_36 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_37 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_38 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_39 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_40 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_41 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_42 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_43 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_60 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_62 · FEATURE
- Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào ph

### HKG_NTH_47 · FEATURE
- Bước 1 kiểm lại: không vai trò nào có nút/ô tạo yêu cầu hỗ trợ trong panel Hỗ trợ (chỉ xem danh sách) → không tạo được yêu cầu — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào phòng; thanh công cụ [logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=KHÔN

### HKG_NTH_48 · FEATURE
- Bước 1 kiểm lại: không vai trò nào có nút/ô tạo yêu cầu hỗ trợ trong panel Hỗ trợ (chỉ xem danh sách) → không tạo được yêu cầu — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào phòng; thanh công cụ [logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=KHÔN

### HKG_NTH_50 · FEATURE
- Bước 1 kiểm lại: không vai trò nào có nút/ô tạo yêu cầu hỗ trợ trong panel Hỗ trợ (chỉ xem danh sách) → không tạo được yêu cầu — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào phòng; thanh công cụ [logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=KHÔN

### HKG_NTH_51 · FEATURE
- Bước 1 kiểm lại: không vai trò nào có nút/ô tạo yêu cầu hỗ trợ trong panel Hỗ trợ (chỉ xem danh sách) → không tạo được yêu cầu — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào phòng; thanh công cụ [logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=KHÔN

### HKG_NTH_52 · FEATURE
- Bước 1 kiểm lại: không vai trò nào có nút/ô tạo yêu cầu hỗ trợ trong panel Hỗ trợ (chỉ xem danh sách) → không tạo được yêu cầu — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào phòng; thanh công cụ [logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=KHÔN

### HKG_NTH_61 · FEATURE
- Bước 1 kiểm lại: không vai trò nào có nút/ô tạo yêu cầu hỗ trợ trong panel Hỗ trợ (chỉ xem danh sách) → không tạo được yêu cầu — chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thanh_vien: vào phòng; thanh công cụ [logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=KHÔN

## RECORDED
### HKG_NTH_03
- panel Nhắn tin: KHÔNG có / không mở; panel Hỗ trợ chu_tri: «Hỗ trợ Tất cả (0) Chưa xử lý (0) Đang xử lý (0) Đã hoàn thành (0) Chưa có yêu cầu hỗ trợ Diễn biến Kết luận Hỗ trợ» — chính tả/căn lề đọc bằng người; chu_tri: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG || tha

### HKG_NTH_04
- thu_ky: thu_ky: vào phòng; thanh công cụ [logout,play-circle,profile,file-text,solution,folder,form,inbox,team,customer-service,logout]; Nhắn tin icon=KHÔNG; Hỗ trợ icon=có, nút/ô tạo yêu cầu=KHÔNG; panel Hỗ trợ: «Hỗ trợ Tất cả (0) Chưa xử lý (0) Đang xử lý (0) Đã hoàn thành (0) Chưa có yêu cầu hỗ trợ Diễn biến Kết luận Hỗ trợ»

### HKG_NTH_63
- bấm icon «Trò chuyện» (message): chu_tri: icon KHÔNG có; thu_ky: icon KHÔNG có; thanh_vien: icon KHÔNG có; ho_tro: icon KHÔNG có; URL sau bấm giữ /admin/meetings/scheduler

## NOT_RUN
### HKG_NTH_54
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_NTH_55
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_NTH_56
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_NTH_57
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_NTH_58
- [security] lane security chưa được gọi tên trong lượt này — không chạy

### HKG_NTH_59
- [security] lane security chưa được gọi tên trong lượt này — không chạy

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | URL scheduler là cả màn chờ lẫn trong phòng. Phiên còn Công bố, chưa bấm Bắt đầu: chu_tri và thu_ky vào phòng được; thanh_vien và ho_tro thấy «Tham gia phiên họp» bị khóa | NTH — vào phòng khi chưa bắt đầu | chưa (không có CASE-LIST wave 7; đã ghi RT-29) |
| L2 | Trong phòng không có icon nhắn tin. Icon hỗ trợ mở panel trống, không có nút tạo yêu cầu | NTH_08…43, NTH_47…52 giữ BLOCKED đến khi có icon/nút | chưa |

## Ngắt mạch
BLOCKED cùng nguyên nhân FEATURE là 35/44 case (chat không có icon, hỗ trợ không có nút tạo). Các case còn lại cùng phụ thuộc hai control đó, nên không chạy thêm bước nhắn tin hay tạo yêu cầu. HKG_NTH_54–59 không chạy (security).
