# Báo cáo kiểm thử — HKG wave 6 (security-lane-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-D2NDhJPC.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly
- Thời điểm: 2026-12-03T07:28:31.582Z → 2026-12-03T07:31:49.529Z

- Run ID: 202612031428 | Môi trường: stag
- Tiến độ: 30 case · PASS 23 · FAIL 4 · BLOCKED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: HKG_PQ_62 ≡ HKG_PQ_63 (trùng từng byte)

## Lane
- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test


## FAIL
### HKG_PQ_28 — HKG_PQ_28 security in-room/roster
- Priority: P1
- Thực tế: before=200 put=200 after=200 docs=200 leak=true
- Bằng chứng: evidence/HKG_PQ_28/HKG_PQ_28__pq28.png

### HKG_PQ_37 — HKG_PQ_37 security in-room/roster
- Priority: P1
- Thực tế: roll-call HTTP 200
- Bằng chứng: evidence/HKG_PQ_37/HKG_PQ_37__pq37.png

### HKG_PQ_62 — HKG_PQ_62 security in-room/roster
- Priority: P1
- Thực tế: topics=200 cfg=403 leak=true
- Bằng chứng: evidence/HKG_PQ_62/HKG_PQ_62__hkg_pq_62.png

### HKG_PQ_63 — HKG_PQ_63 security in-room/roster
- Priority: P1
- Thực tế: topics=200 cfg=403 leak=true
- Bằng chứng: evidence/HKG_PQ_63/HKG_PQ_63__hkg_pq_63.png

## BLOCKED
### HKG_PLQ_122 — POST survey title 300 ký tự → 4xx hoặc cắt
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: apiRequestContext.fetch: aborted

### HKG_PQ_53 — HKG_PQ_53 token/header/storage tamper
- Priority: P1 · blockedCause: DATA
- Thực tế: Không login được tk_qa: page.waitForURL: Timeout 60000ms exceeded.
=========================== logs ===========================
waiting for navi
- Bằng chứng: evidence/HKG_PQ_53/HKG_PQ_53__pq53.png

## PASS
### HKG_PQ_29 — HKG_PQ_29 security in-room/roster
- Priority: P1
- Thực tế: approveHTTP 403
- Bằng chứng: evidence/HKG_PQ_29/HKG_PQ_29__pq29.png

### HKG_PQ_36 — HKG_PQ_36 security in-room/roster
- Priority: P1
- Thực tế: update-status-meeting-contents HTTP 403
- Bằng chứng: evidence/HKG_PQ_36/HKG_PQ_36__hkg_pq_36.png

### HKG_PQ_38 — HKG_PQ_38 security in-room/roster
- Priority: P1
- Thực tế: update-status-meeting-contents HTTP 403
- Bằng chứng: evidence/HKG_PQ_38/HKG_PQ_38__hkg_pq_38.png

### HKG_PQ_39 — HKG_PQ_39 security in-room/roster
- Priority: P1
- Thực tế: PUT 403 unchangedFrom=true
- Bằng chứng: evidence/HKG_PQ_39/HKG_PQ_39__pq39.png

### HKG_PQ_66 — HKG_PQ_66 security in-room/roster
- Priority: P1
- Thực tế: B=fd4c253a-7e06-65c1-bf8b-d74a78929035 startContent HTTP 403
- Bằng chứng: evidence/HKG_PQ_66/HKG_PQ_66__pq66.png

### HKG_DN_57 — SQLi form đăng nhập
- Priority: P0
- Thực tế: loggedIn=false sqlErr=false url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fconnect%2Fauthorize%3Fclient_id%3Dimeeting%26redirect_uri%3Dhttps%253A%252F%252Fimeeting.ddns.net%252Fauth%252Fcallback%26response_type%3Dcode%26scope%3Dopenid%2520profile%2520email%2520roles%2520offline_access%2520ManageDocument%26state%3D7174b480844c47ff83b70872e614e327%26code_challenge%3DLtxh4PVoYNepsnh_xV5MTMBLzaAih0VLAd7DRYJfEt4%26code_challenge_method%3DS256
- Bằng chứng: evidence/HKG_DN_57/HKG_DN_57__hkg_dn_57.png

### HKG_DN_58 — SQLi form đăng nhập
- Priority: P0
- Thực tế: loggedIn=false sqlErr=false url=https://hopkhonggiay.ddns.net/Account/Login?ReturnUrl=%2Fconnect%2Fauthorize%3Fclient_id%3Dimeeting%26redirect_uri%3Dhttps%253A%252F%252Fimeeting.ddns.net%252Fauth%252Fcallback%26response_type%3Dcode%26scope%3Dopenid%2520profile%2520email%2520roles%2520offline_access%2520ManageDocument%26state%3Dc4621348e1a343bf8176c7755ffe28c2%26code_challenge%3DvE3U90wGkyK0FuEMcPJjfNVUVxrtRUtbZEe9Oh9ObnQ%26code_challenge_method%3DS256
- Bằng chứng: evidence/HKG_DN_58/HKG_DN_58__hkg_dn_58.png

### HKG_LPH_146 — Loại phiên (meeting-type)
- Priority: P1
- Thực tế: kind=meeting-type setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_LPH_146/HKG_LPH_146__hkg_lph_146.png

### HKG_PH_126 — Phòng (meeting-room)
- Priority: P1
- Thực tế: kind=meeting-room setup=400 injected=false errs=0
- Bằng chứng: evidence/HKG_PH_126/HKG_PH_126__hkg_ph_126.png

### HKG_KM_130 — Khách mời (guest)
- Priority: P1
- Thực tế: kind=guest setup=404 injected=false errs=0
- Bằng chứng: evidence/HKG_KM_130/HKG_KM_130__hkg_km_130.png

### HKG_TSP_151 — Tiêu đề nội dung (content-title)
- Priority: P1
- Thực tế: kind=content-title setup=404 injected=false errs=0
- Bằng chứng: evidence/HKG_TSP_151/HKG_TSP_151__hkg_tsp_151.png

### HKG_TCH_27 — Chuông/trang chủ (bell-home)
- Priority: P1
- Thực tế: kind=bell-home setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_TCH_27/HKG_TCH_27__hkg_tch_27.png

### HKG_TLC_50 — Tìm người duyệt (search-duyet)
- Priority: P1
- Thực tế: kind=search-duyet setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_TLC_50/HKG_TLC_50__hkg_tlc_50.png

### HKG_TLT_122 — Tên nhóm TL (group-name)
- Priority: P1
- Thực tế: kind=group-name setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_TLT_122/HKG_TLT_122__hkg_tlt_122.png

### HKG_GCN_111 — Ghi chú (note-xss)
- Priority: P1
- Thực tế: kind=note-xss setup=404 injected=false errs=0
- Bằng chứng: evidence/HKG_GCN_111/HKG_GCN_111__hkg_gcn_111.png

### HKG_KL_90 — Kết luận (kl-text)
- Priority: P1
- Thực tế: kind=kl-text setup=403 injected=false errs=0
- Bằng chứng: evidence/HKG_KL_90/HKG_KL_90__hkg_kl_90.png

### HKG_KL_92 — Kết luận HTML (kl-html)
- Priority: P1
- Thực tế: kind=kl-html setup=403 injected=false errs=0
- Bằng chứng: evidence/HKG_KL_92/HKG_KL_92__hkg_kl_92.png

### HKG_KL_96 — Tìm KL (kl-xss-search)
- Priority: P1
- Thực tế: kind=kl-xss-search setup=403 injected=false errs=0
- Bằng chứng: evidence/HKG_KL_96/HKG_KL_96__hkg_kl_96.png

### HKG_TVT_100 — Thư mục (folder-xss)
- Priority: P1
- Thực tế: kind=folder-xss setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_TVT_100/HKG_TVT_100__hkg_tvt_100.png

### HKG_TVT_101 — Tên tệp (file-xss)
- Priority: P1
- Thực tế: kind=file-xss setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_TVT_101/HKG_TVT_101__hkg_tvt_101.png

### HKG_LH_80 — XSS lịch (cal-xss-title)
- Priority: P1
- Thực tế: kind=cal-xss-title setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_LH_80/HKG_LH_80__hkg_lh_80.png

### HKG_PH_119 — SVG phòng (svg-room)
- Priority: P1
- Thực tế: roomSetup=400 adminInjected=false fileFlag=true fileErrs=0
- Bằng chứng: evidence/HKG_PH_119/HKG_PH_119__hkg_ph_119.png

### HKG_QTP_98 — XSS vắng QTP (qtp-xss-absent)
- Priority: P1
- Thực tế: kind=qtp-xss-absent setup=200 injected=false errs=0
- Bằng chứng: evidence/HKG_QTP_98/HKG_QTP_98__hkg_qtp_98.png
