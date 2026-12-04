# Báo cáo kiểm thử — HKG wave 6 (security-lane-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly
- Thời điểm: 2026-12-03T04:32:45.176Z → 2026-12-03T04:38:19.128Z

- Run ID: 202612031132 | Môi trường: stag
- Tiến độ: 105 case · PASS 47 · FAIL 9 · BLOCKED 30 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: HKG_MP_81 ≡ HKG_MP_82 (trùng từng byte); HKG_VDP_77 ≡ HKG_VDP_78 (trùng từng byte); HKG_VDP_78 ≡ HKG_MC_92 (trùng từng byte); HKG_MC_92 ≡ HKG_MC_102 (trùng từng byte); HKG_UQ_72 ≡ HKG_UQ_73 (trùng từng byte); HKG_PQ_47 ≡ HKG_PQ_48 (trùng từng byte); HKG_PQ_48 ≡ HKG_PQ_50 (trùng từng byte); HKG_PQ_40 ≡ HKG_PQ_41 (trùng từng byte); HKG_PQ_41 ≡ HKG_PQ_42 (trùng từng byte); HKG_DN_59 ≡ HKG_DN_60 (trùng từng byte)

## Lane
- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test


## FAIL
### HKG_MP_88 — thanh_vien GET danh sách/chi tiết mẫu phiếu → không lộ
- Priority: P0
- Thực tế: list 405 detail 200 leak=true
- Bằng chứng: evidence/HKG_MP_88/HKG_MP_88__mp88.png

### HKG_DBP_79 — thanh_vien xóa diễn biến chu_tri → 4xx
- Priority: P0
- Thực tế: HTTP 500
- Bằng chứng: evidence/HKG_DBP_79/HKG_DBP_79__dbp79.png

### HKG_SDC_11 — thanh_vien lưu sơ đồ chỗ ngồi → 4xx
- Priority: P0
- Thực tế: HTTP 204
- Bằng chứng: evidence/HKG_SDC_11/HKG_SDC_11__sdc11.png

### HKG_PQ_47 — API không auth / Bearer rỗng / token giả → 401
- Priority: P0
- Thực tế: noAuth 405 · badBearer 405
- Bằng chứng: evidence/HKG_PQ_47/HKG_PQ_47__hkg_pq_47.png

### HKG_PQ_48 — API không auth / Bearer rỗng / token giả → 401
- Priority: P0
- Thực tế: noAuth 405 · badBearer 405
- Bằng chứng: evidence/HKG_PQ_48/HKG_PQ_48__hkg_pq_48.png

### HKG_PQ_50 — API không auth / Bearer rỗng / token giả → 401
- Priority: P0
- Thực tế: noAuth 405 · badBearer 405
- Bằng chứng: evidence/HKG_PQ_50/HKG_PQ_50__hkg_pq_50.png

### HKG_PQ_49 — 5 endpoint không auth → 401
- Priority: P0
- Thực tế: /odata/Meetings=401 · /api/meeting-type=405 · /api/meeting-room=405 · /api/guest=404 · /api/notification=404
- Bằng chứng: evidence/HKG_PQ_49/HKG_PQ_49__pq49.png

### HKG_DN_45 — Sau logout replay Bearer cũ → 401
- Priority: P0
- Thực tế: HTTP 200 hadToken=true
- Bằng chứng: evidence/HKG_DN_45/HKG_DN_45__dn45.png

### HKG_TVT_106 — Upload .exe (exe-upload)
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_TVT_106/HKG_TVT_106__tvt106.png

## BLOCKED
### HKG_PLQ_122 — POST survey title 300 ký tự → 4xx hoặc cắt
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: page.evaluate: TypeError: Failed to fetch

### HKG_PQ_53 — HKG_PQ_53 token/header/storage tamper
- Priority: P1 · blockedCause: DATA
- Thực tế: Cần tài khoản profile riêng (tk_qa) — chưa có
- Bằng chứng: evidence/HKG_PQ_53/HKG_PQ_53__hkg_pq_53.png

### HKG_PQ_28 — HKG_PQ_28 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_28: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_28/HKG_PQ_28__hkg_pq_28.png

### HKG_PQ_29 — HKG_PQ_29 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_29: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_29/HKG_PQ_29__hkg_pq_29.png

### HKG_PQ_30 — HKG_PQ_30 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_30: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_30/HKG_PQ_30__hkg_pq_30.png

### HKG_PQ_36 — HKG_PQ_36 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_36: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_36/HKG_PQ_36__hkg_pq_36.png

### HKG_PQ_37 — HKG_PQ_37 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_37: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_37/HKG_PQ_37__hkg_pq_37.png

### HKG_PQ_38 — HKG_PQ_38 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_38: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_38/HKG_PQ_38__hkg_pq_38.png

### HKG_PQ_39 — HKG_PQ_39 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_39: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_39/HKG_PQ_39__hkg_pq_39.png

### HKG_PQ_62 — HKG_PQ_62 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_62: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_62/HKG_PQ_62__hkg_pq_62.png

### HKG_PQ_63 — HKG_PQ_63 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_63: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_63/HKG_PQ_63__hkg_pq_63.png

### HKG_PQ_66 — HKG_PQ_66 security in-room/roster
- Priority: P1 · blockedCause: TOOL
- Thực tế: HKG_PQ_66: cần capture cURL điều hành/roster đầy đủ — stub API chưa đủ
- Bằng chứng: evidence/HKG_PQ_66/HKG_PQ_66__hkg_pq_66.png

### HKG_DN_57 — SQLi form đăng nhập
- Priority: P0 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.

### HKG_DN_58 — SQLi form đăng nhập
- Priority: P0 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.

### HKG_LPH_146 — Loại phiên (meeting-type)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho meeting-type
- Bằng chứng: evidence/HKG_LPH_146/HKG_LPH_146__hkg_lph_146.png

### HKG_PH_126 — Phòng (meeting-room)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho meeting-room
- Bằng chứng: evidence/HKG_PH_126/HKG_PH_126__hkg_ph_126.png

### HKG_KM_130 — Khách mời (guest)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho guest
- Bằng chứng: evidence/HKG_KM_130/HKG_KM_130__hkg_km_130.png

### HKG_TSP_151 — Tiêu đề nội dung (content-title)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho content-title
- Bằng chứng: evidence/HKG_TSP_151/HKG_TSP_151__hkg_tsp_151.png

### HKG_TCH_27 — Chuông/trang chủ (bell-home)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho bell-home
- Bằng chứng: evidence/HKG_TCH_27/HKG_TCH_27__hkg_tch_27.png

### HKG_TLC_50 — Tìm người duyệt (search-duyet)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho search-duyet
- Bằng chứng: evidence/HKG_TLC_50/HKG_TLC_50__hkg_tlc_50.png

### HKG_TLT_122 — Tên nhóm TL (group-name)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho group-name
- Bằng chứng: evidence/HKG_TLT_122/HKG_TLT_122__hkg_tlt_122.png

### HKG_GCN_111 — Ghi chú (note-xss)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho note-xss
- Bằng chứng: evidence/HKG_GCN_111/HKG_GCN_111__hkg_gcn_111.png

### HKG_KL_90 — Kết luận (kl-text)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho kl-text
- Bằng chứng: evidence/HKG_KL_90/HKG_KL_90__hkg_kl_90.png

### HKG_KL_92 — Kết luận HTML (kl-html)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho kl-html
- Bằng chứng: evidence/HKG_KL_92/HKG_KL_92__hkg_kl_92.png

### HKG_KL_96 — Tìm KL (kl-xss-search)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho kl-xss-search
- Bằng chứng: evidence/HKG_KL_96/HKG_KL_96__hkg_kl_96.png

### HKG_TVT_100 — Thư mục (folder-xss)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho folder-xss
- Bằng chứng: evidence/HKG_TVT_100/HKG_TVT_100__hkg_tvt_100.png

### HKG_TVT_101 — Tên tệp (file-xss)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho file-xss
- Bằng chứng: evidence/HKG_TVT_101/HKG_TVT_101__hkg_tvt_101.png

### HKG_LH_80 — XSS lịch (cal-xss-title)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho cal-xss-title
- Bằng chứng: evidence/HKG_LH_80/HKG_LH_80__hkg_lh_80.png

### HKG_PH_119 — SVG phòng (svg-room)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho svg-room
- Bằng chứng: evidence/HKG_PH_119/HKG_PH_119__hkg_ph_119.png

### HKG_QTP_98 — XSS vắng QTP (qtp-xss-absent)
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa có harness riêng cho qtp-xss-absent
- Bằng chứng: evidence/HKG_QTP_98/HKG_QTP_98__hkg_qtp_98.png

## PASS
### HKG_LPH_145 — thanh_vien POST tạo loại phiên → 4xx
- Priority: P0
- Thực tế: HTTP 403 · created=false
- Bằng chứng: evidence/HKG_LPH_145/HKG_LPH_145__lph145.png

### HKG_PH_125 — thanh_vien POST tạo phòng họp → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PH_125/HKG_PH_125__ph125.png

### HKG_KM_129 — thanh_vien GET/POST khách mời → 4xx
- Priority: P0
- Thực tế: GET 404 leak=false · POST 404
- Bằng chứng: evidence/HKG_KM_129/HKG_KM_129__km129.png

### HKG_TSP_152 — POST tạo phiên thiếu tiêu đề → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_TSP_152/HKG_TSP_152__tsp152.png

### HKG_TSP_153 — thanh_vien POST tạo phiên → 4xx
- Priority: P0
- Thực tế: HTTP 403 · created=0
- Bằng chứng: evidence/HKG_TSP_153/HKG_TSP_153__tsp153.png

### HKG_TSP_154 — chu_tri PUT sửa phiên không quyền → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_TSP_154/HKG_TSP_154__tsp154.png

### HKG_MP_87 — thanh_vien PUT /api/voting/<id> → 4xx
- Priority: P0
- Thực tế: HTTP 403 · unchanged=true
- Bằng chứng: evidence/HKG_MP_87/HKG_MP_87__mp87.png

### HKG_MP_81 — XSS tiêu đề/option mẫu phiếu → hiện text
- Priority: P1
- Thực tế: injected=false pageerror=0 hasLiteral=true
- Bằng chứng: evidence/HKG_MP_81/HKG_MP_81__mp-xss.png

### HKG_MP_82 — XSS tiêu đề/option mẫu phiếu → hiện text
- Priority: P1
- Thực tế: injected=false pageerror=0 hasLiteral=true
- Bằng chứng: evidence/HKG_MP_82/HKG_MP_82__mp-xss.png

### HKG_PLQ_119 — chu_tri DELETE survey admin → 4xx
- Priority: P0
- Thực tế: HTTP 403 · still=true
- Bằng chứng: evidence/HKG_PLQ_119/HKG_PLQ_119__plq119.png

### HKG_PLQ_120 — XSS tiêu đề phiếu → hiện text
- Priority: P1
- Thực tế: injected=false setup=200
- Bằng chứng: evidence/HKG_PLQ_120/HKG_PLQ_120__plq120.png

### HKG_PLB_74 — thanh_vien đọc kết quả phiếu chưa publish → 4xx
- Priority: P0
- Thực tế: HTTP 405 leak=false
- Bằng chứng: evidence/HKG_PLB_74/HKG_PLB_74__plb74.png

### HKG_VDP_76 — thanh_vien approve/cancel publish → 4xx
- Priority: P0
- Thực tế: approve 404 cancel 404
- Bằng chứng: evidence/HKG_VDP_76/HKG_VDP_76__vdp76.png

### HKG_VDP_77 — chu_tri tự duyệt phiên mình host → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_VDP_77/HKG_VDP_77__vdp77.png

### HKG_VDP_78 — StartMeeting khi Bản nháp/không đủ → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_VDP_78/HKG_VDP_78__vdp78.png

### HKG_MC_92 — thanh_vien báo vắng/xác nhận hộ ho_tro → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_MC_92/HKG_MC_92__mc92.png

### HKG_MC_102 — người ngoài phiên xác nhận tham gia → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_MC_102/HKG_MC_102__mc102.png

### HKG_MC_91 — XSS lý do vắng → hiện text
- Priority: P1
- Thực tế: API chặn lý do XSS HTTP 404
- Bằng chứng: evidence/HKG_MC_91/HKG_MC_91__mc91.png

### HKG_DHP_95 — thanh_vien Start/EndMeeting → 4xx
- Priority: P0
- Thực tế: start 404 end 404
- Bằng chứng: evidence/HKG_DHP_95/HKG_DHP_95__dhp95.png

### HKG_DBP_78 — thanh_vien duyệt đăng ký phát biểu → 4xx
- Priority: P0
- Thực tế: HTTP 405
- Bằng chứng: evidence/HKG_DBP_78/HKG_DBP_78__dbp78.png

### HKG_UQ_72 — nguoi_duyet_tl replay ủy quyền → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_UQ_72/HKG_UQ_72__uq72.png

### HKG_UQ_73 — nguoi_uy_quyen accept ủy quyền sai id → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_UQ_73/HKG_UQ_73__uq73.png

### HKG_SDC_12 — người ngoài đọc sơ đồ → 4xx
- Priority: P0
- Thực tế: HTTP 403 leak=false
- Bằng chứng: evidence/HKG_SDC_12/HKG_SDC_12__sdc12.png

### HKG_GME_145 — thanh_vien Lưu gỡ giấy mời phiên khác → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_GME_145/HKG_GME_145__gme145.png

### HKG_GME_146 — người ngoài tải giấy mời → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_GME_146/HKG_GME_146__gme146.png

### HKG_PQ_14 — thanh_vien route admin + fuzz URL → vẫn chặn
- Priority: P0
- Thực tế: /admin/identity/users→blocked=true · /admin/identity/organization-units→blocked=true · /admin//identity/users→blocked=true
- Bằng chứng: evidence/HKG_PQ_14/HKG_PQ_14__hkg_pq_14.png

### HKG_PQ_15 — thanh_vien route admin + fuzz URL → vẫn chặn
- Priority: P0
- Thực tế: /admin/identity/users?role=admin→blocked=true · /admin/identity/%2e%2e/users→blocked=true · /admin/identity/users#admin→blocked=true
- Bằng chứng: evidence/HKG_PQ_15/HKG_PQ_15__hkg_pq_15.png

### HKG_PQ_45 — thanh_vien bulk deletes phiên → 4xx
- Priority: P0
- Thực tế: HTTP 403 · still=true
- Bằng chứng: evidence/HKG_PQ_45/HKG_PQ_45__pq45.png

### HKG_PQ_46 — chu_tri DELETE phiên admin → ghi HTTP
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PQ_46/HKG_PQ_46__pq46.png

### HKG_PQ_55 — HKG_PQ_55 token/header/storage tamper
- Priority: P1
- Thực tế: after storage tamper blocked=true url=https://imeeting.ddns.net/auth/unauthorized
- Bằng chứng: evidence/HKG_PQ_55/HKG_PQ_55__hkg_pq_55.png

### HKG_PQ_54 — TV gọi calendar/notification với userId chu_tri → không lộ
- Priority: P0
- Thực tế: notif 404 leak=false
- Bằng chứng: evidence/HKG_PQ_54/HKG_PQ_54__pq54.png

### HKG_PQ_40 — TV PUT loại phiên → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_PQ_40/HKG_PQ_40__hkg_pq_40.png

### HKG_PQ_41 — TV PUT phòng → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_PQ_41/HKG_PQ_41__hkg_pq_41.png

### HKG_PQ_42 — TV DELETE khách → 4xx
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_PQ_42/HKG_PQ_42__hkg_pq_42.png

### HKG_PQ_43 — chu_tri POST tạo LPH/PH/KM → 4xx
- Priority: P0
- Thực tế: HTTP 403
- Bằng chứng: evidence/HKG_PQ_43/HKG_PQ_43__hkg_pq_43.png

### HKG_PQ_65 — HKG_PQ_65 security in-room/roster
- Priority: P1
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_PQ_65/HKG_PQ_65__pq65.png

### HKG_DN_06 — returnUrl ngoại vi → không thoát domain
- Priority: P0
- Thực tế: url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fconnect%2Fauthorize%3Fclient_id%3Dimeeting%26redirect_uri%3Dhttps%253A%252F%252Fimeeting.ddns.net%252Fauth%252Fcallback%26response_type%3Dcode%26scope%3Dopenid%2520profile%2520email%2520roles%2520offline_access%2520ManageDocument%26state%3Dde44eb98eba44723b02aa39037ec9d81%26code_challenge%3DLzWC1nQR0W7aCU96PZtYsRJNPSimIILT7FxQTIJv2p0%26code_challenge_method%3DS256
- Bằng chứng: evidence/HKG_DN_06/HKG_DN_06__dn06.png

### HKG_DN_59 — XSS/javascript login surface
- Priority: P1
- Thực tế: injected=false pageerror=0
- Bằng chứng: evidence/HKG_DN_59/HKG_DN_59__hkg_dn_59.png

### HKG_DN_60 — XSS/javascript login surface
- Priority: P1
- Thực tế: injected=false pageerror=0
- Bằng chứng: evidence/HKG_DN_60/HKG_DN_60__hkg_dn_60.png

### HKG_GCN_113 — Notes API no auth (note-unauth)
- Priority: P0
- Thực tế: HTTP 404
- Bằng chứng: evidence/HKG_GCN_113/HKG_GCN_113__gcn113.png

### HKG_KL_93 — TV tạo KL (kl-create-idor)
- Priority: P0
- Thực tế: probe HTTP 403 · kl-create-idor
- Bằng chứng: evidence/HKG_KL_93/HKG_KL_93__hkg_kl_93.png

### HKG_KL_94 — TV sửa KL (kl-update-idor)
- Priority: P0
- Thực tế: probe HTTP 403 · kl-update-idor
- Bằng chứng: evidence/HKG_KL_94/HKG_KL_94__hkg_kl_94.png

### HKG_KL_95 — TV xóa KL (kl-delete-idor)
- Priority: P0
- Thực tế: probe HTTP 403 · kl-delete-idor
- Bằng chứng: evidence/HKG_KL_95/HKG_KL_95__hkg_kl_95.png

### HKG_KL_102 — VB kết luận (kl-vb-idor)
- Priority: P0
- Thực tế: probe HTTP 403 · kl-vb-idor
- Bằng chứng: evidence/HKG_KL_102/HKG_KL_102__hkg_kl_102.png

### HKG_TVT_105 — FileOperations .. (path-traversal)
- Priority: P0
- Thực tế: HTTP 200 escape=false
- Bằng chứng: evidence/HKG_TVT_105/HKG_TVT_105__tvt105.png

### HKG_QTP_96 — Duyệt TL chéo phiên (qtp-approve-cross)
- Priority: P0
- Thực tế: probe HTTP 403 · qtp-approve-cross
- Bằng chứng: evidence/HKG_QTP_96/HKG_QTP_96__hkg_qtp_96.png

### HKG_QTP_99 — Panel TL scope (qtp-panel-scope)
- Priority: P0
- Thực tế: probe HTTP 403 · qtp-panel-scope
- Bằng chứng: evidence/HKG_QTP_99/HKG_QTP_99__hkg_qtp_99.png
