# OBSERVED + RECORDED — dọn backlog

Nguồn: RUN-STATUS.json · cập nhật 2026-12-03T14:01:56.170Z

## D-116→120 đã đo?

Có — **45/45** đã có kết quả trong sổ (note: measure 45/45). Phân bố: PASS 10 · FAIL 1 (`GME_147`) · OBSERVED 5 · BLOCKED 29 · RECORDED 0.

Theo decision:
- D-116: BLOCKED 6 · FAIL 1 · OBSERVED 3
- D-117: OBSERVED 1 · BLOCKED 9
- D-118: OBSERVED 1 · BLOCKED 8 · PASS 1
- D-119: PASS 7 · BLOCKED 3
- D-120: BLOCKED 3 · PASS 2

### OBSERVED trong D-116→120 (ưu tiên dọn trước)

| Decision | ID | Actual | Follow-up |
|---|---|---|---|
| D-116 | HKG_GME_149 | F5 khi soạn dở: không dialog; URL config; 0 dòng GM nửa vời (Q-HKG-55). | Đối chiếu kỳ vọng / đóng OBSERVED khi đủ |
| D-116 | HKG_GME_150 | Esc/bấm ngoài không đóng soạn; còn mở (Q-HKG-68). | Đối chiếu kỳ vọng / đóng OBSERVED khi đủ |
| D-116 | HKG_GME_151 | Công tắc Gửi Email=true; không có SMS trên form (Q-HKG-198). | Đối chiếu kỳ vọng / đóng OBSERVED khi đủ |
| D-117 | HKG_GME_155 | «Cập nhật thông tin» bấm được; BM chọn được; field time/chu_tri đọc được. |  |
| D-118 | HKG_SDC_105 | Sao chép chạy; chưa xếp sơ đồ nguồn/đích → không chấm PASS «nguồn không đổi». | Đối chiếu kỳ vọng / đóng OBSERVED khi đủ |

### RECORDED trong D-116→120

(không có)

## Toàn bộ OBSERVED (66)

| ID | Module | Actual | Source |
|---|---|---|---|
| HKG_LPH_24 | Loại phiên họp |  | w1-p3-lph-2026-10-14T10-31-00/RESULT.json |
| HKG_LPH_33 | Loại phiên họp |  | w1-p3-lph-2026-10-14T10-31-00/RESULT.json |
| HKG_LPH_41 | Loại phiên họp |  | w1-p3-lph-2026-10-14T10-31-00/RESULT.json |
| HKG_LPH_77 | Loại phiên họp |  | w1-p3-lph-2026-10-14T10-31-00/RESULT.json |
| HKG_LPH_80 | Loại phiên họp |  | w1-p3-lph-2026-10-14T10-31-00/RESULT.json |
| HKG_LPH_151 | Loại phiên họp |  | w1-p3-lph-2026-10-14T10-31-00/RESULT.json |
| HKG_LPH_153 | Loại phiên họp |  | w1-p3-lph-2026-10-14T10-31-00/RESULT.json |
| HKG_PH_21 | Phòng họp |  | w1-p3-ph-2026-10-14T08-13-21/RESULT.json |
| HKG_PH_36 | Phòng họp |  | w1-p3-ph-2026-10-14T08-13-21/RESULT.json |
| HKG_PH_38 | Phòng họp |  | w1-p3-ph-2026-10-14T08-13-21/RESULT.json |
| HKG_PH_50 | Phòng họp |  | w1-p3-ph-2026-10-14T08-13-21/RESULT.json |
| HKG_DSP_12 | Phiên họp - Danh sách | màu nhãn đo được=CD:rgb(168,100,0)/rgb(255,244,219) · CB:rgb(14,138,95)/rgb(221,243,234) · TC:rgb(168,100,0)/rgb(255,244,219) · DH:rgb(14,138,95)/rgb(221,243,23… | readiness-20261015/investigation.json |
| HKG_TSP_150 | Phiên họp - Tạo sửa | seed title không inject XSS qua API title field — UI F5 ổn định injected=false | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_TSP_158 | Phiên họp - Tạo sửa |  | special-2026-10-21T04-02-26-234Z/RESULT.json |
| HKG_UQ_74 | Ủy quyền | Cần UI từ chối ủy quyền với lý do XSS — chưa dựng harness từ chối đủ | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_DHP_97 | Trong phiên - Điều hành | Cùng payload XSS lý do vắng với MC_91 — đo UI phòng cần phiên đang diễn ra | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_DBP_76 | Trong phiên - Diễn biến | API nhận XSS HTTP 200 — cần mở phòng xác minh render | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_DBP_77 | Trong phiên - Diễn biến | API nhận XSS HTTP 200 — cần mở phòng xác minh render | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_TLC_51 | Tài liệu phiên - Chủ đề, duyệt |  | w4-s1-2026-10-12T14-09-59/RESULT.json |
| HKG_PLQ_40 | Phiếu - Danh sách & form |  | ready-wave5-2026-10-15T12-09-46/results.json |
| HKG_PLQ_78 | Phiếu - Danh sách & form |  | file-boundary-2026-10-22T08-05-34/results.json |
| HKG_PLQ_79 | Phiếu - Danh sách & form |  | file-boundary-2026-10-22T08-17-24/results.json |
| HKG_PLQ_92 | Phiếu - Danh sách & form |  | ready-wave5-2026-10-15T12-09-46/results.json |
| HKG_PLQ_103 | Phiếu - Danh sách & form |  | ready-wave5-2026-10-16T06-32-55/results.json |
| HKG_PLB_49 | Phiếu - Biểu quyết & kết quả |  | ready-wave5-2026-10-15T11-27-53/results.json |
| HKG_PLB_63 | Phiếu - Biểu quyết & kết quả |  | ready-wave5-2026-10-15T11-27-53/results.json |
| HKG_PLB_66 | Phiếu - Biểu quyết & kết quả |  | ready-wave5-2026-10-15T11-27-53/results.json |
| HKG_PLP_04 | Phiếu trong phiên |  | w5-plp-2026-10-22T08-44-44/results.json |
| HKG_PLP_18 | Phiếu trong phiên |  | w5-plp-2026-10-22T08-44-44/results.json |
| HKG_GME_07 | Giấy mời & Email | Đã chụp zoom 100/80/200; sàn không 5xx. | probe-d108-2026-12-03T08-04-07/results.json |
| HKG_GME_15 | Giấy mời & Email | UI Việt hóa: VI 4/4 [Quay lại · arrow-left · breadcrumb · right · admin · info-circle · unordered-list · folder · inbox · eye · ellipsis · file-text · QA-AUTOTE… | probe-d108-retry-2026-12-03T10-44-40/results.json |
| HKG_GME_31 | Giấy mời & Email | Popup «Thông tin giấy mời» có. Hủy → bảng 0 dòng; Esc → popup còn=false (Q-HKG-68). | probe-d110-111-2026-12-03T12-50-03/results.json |
| HKG_GME_38 | Giấy mời & Email | Q-HKG-191 trùng tên: lần2 ok=true; bảng 2; khớp TRUNG=2; toast«»; xóa 1 → còn 1 dòng. | probe-d110-111-2026-12-03T12-50-03/results.json |
| HKG_GME_39 | Giấy mời & Email | 256 nhập 256 → hiện len≈270 «QA-AUTOTEST GME_39 202612031950 aaaaaaaaaaaaaaaaaa…»; 1000→len=215 ok=true toast«»; floor=true. | probe-d110-111-2026-12-03T12-50-03/results.json |
| HKG_GME_45 | Giấy mời & Email | Q-HKG-192: sau Lưu TS + Đóng phiên không Lưu → mở lại có «CHUALUU QA»=false; xmlLen=235; xemOpen=true. | probe-d110-111-2026-12-03T12-50-03/results.json |
| HKG_GME_62 | Giấy mời & Email |  | file-boundary-2026-10-22T08-05-34/results.json |
| HKG_GME_63 | Giấy mời & Email |  | file-boundary-2026-10-22T08-05-34/results.json |
| HKG_GME_82 | Giấy mời & Email | Không thấy icon toàn màn hình ở xem trước — không đo được comment/sửa fullscreen. Q-HKG-193 ghi nhận. | probe-d112-115-2026-12-03T13-16-40/results.json |
| HKG_GME_83 | Giấy mời & Email | D-01 OK tải nặng. Tệp 49494551 B (~47.2 MiB). Thời gian hiện trang đầu (giây): 0.9, 0.1, 0.7. Không chấm SLA tới Q-HKG-194. | probe-d112-115-2026-12-03T13-16-40/results.json |
| HKG_GME_99 | Giấy mời & Email | Đã chụp zoom 100/80/200 (cách: cdp/cdp). Font khối «"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation S… | probe-d112-115-2026-12-03T13-16-40/results.json |
| HKG_GME_100 | Giấy mời & Email | Tab →: INPUT#emailSubject[Thư mời tham dự phiên họp] → textbox#email-Content-id_rte-edit-view. Shift+Tab ←: textbox#email-Content-id_rte-edit-view → INPUT#email… | probe-d112-115-2026-12-03T13-16-40/results.json |
| HKG_GME_142 | Giấy mời & Email | Cần UI soạn giấy mời/email với payload XSS — chưa harness đủ | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_GME_143 | Giấy mời & Email | Cần UI soạn giấy mời/email với payload XSS — chưa harness đủ | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_GME_144 | Giấy mời & Email | Cần UI soạn giấy mời/email với payload XSS — chưa harness đủ | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_GME_149 * | Giấy mời & Email | F5 khi soạn dở: không dialog; URL config; 0 dòng GM nửa vời (Q-HKG-55). | catalog-disposition-20261023/DISPOSITION.json |
| HKG_GME_150 * | Giấy mời & Email | Esc/bấm ngoài không đóng soạn; còn mở (Q-HKG-68). | catalog-disposition-20261023/DISPOSITION.json |
| HKG_GME_151 * | Giấy mời & Email | Công tắc Gửi Email=true; không có SMS trên form (Q-HKG-198). | catalog-disposition-20261023/DISPOSITION.json |
| HKG_GME_155 * | Giấy mời & Email | «Cập nhật thông tin» bấm được; BM chọn được; field time/chu_tri đọc được. | probe-d116-gme-2026-12-03T12-25-56/results.json |
| HKG_SDC_96 | Sơ đồ chỗ ngồi |  | ready-sdc-2026-10-15T12-38-10/results.json |
| HKG_SDC_105 * | Sơ đồ chỗ ngồi | Sao chép chạy; chưa xếp sơ đồ nguồn/đích → không chấm PASS «nguồn không đổi». | catalog-disposition-20261023/DISPOSITION.json |
| HKG_SDC_117 | Sơ đồ chỗ ngồi | Phụ thuộc upload SVG phòng (PH_119) — đo chung khi có harness upload sơ đồ | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_TVT_54 | Thư viện tài liệu |  | ready-tvt-functional-2026-10-21T09-17-42/results.json |
| HKG_TVT_68 | Thư viện tài liệu |  | ready-tvt-functional-2026-10-23T10-36-25/results.json |
| HKG_TVT_73 | Thư viện tài liệu |  | ready-tvt-functional-2026-10-23T10-41-30/results.json |
| HKG_TVT_107 | Thư viện tài liệu | put1«Thêm tài liệu vào thư viện chung thành công» put2«Thêm tài liệu vào thư viện chung thành công» · sharedMau«QA-AUTOTEST TVT_SEC 202612031053 Mat.pdf 03/12/2… | security-lane-2026-12-03T03-53-22/RESULT.json |
| HKG_LH_61 | Lịch họp | HTTP 200 | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_LH_78 | Lịch họp | HTTP 200 | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_LH_79 | Lịch họp | HTTP 200 | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_LH_81 | Lịch họp | HTTP 200 | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_PQ_31 | Phân quyền tổng | real 200 leak=true · fake 403 · [ghi nhận enumeration] | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_PQ_32 | Phân quyền tổng | HTTP 200 count=111 topN=1 · cần đối chiếu số thẻ trang chủ TV | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_PQ_33 | Phân quyền tổng | HTTP 403 emailHits≈0 | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_PQ_44 | Phân quyền tổng | HTTP 404 · ghi nhận quyền quan_ly trên LPH/PH | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_PQ_51 | Phân quyền tổng | Tamper JWT/header cần tool ký token — ghi nhận chưa đo sâu | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_PQ_52 | Phân quyền tổng | Tamper JWT/header cần tool ký token — ghi nhận chưa đo sâu | security-lane-rest-2026-12-03T04-32-45/RESULT.json |
| HKG_PQ_58 | Phân quyền tổng |  | isolated-2026-10-21T04-18-09-851Z/RESULT.json |

\* = thuộc D-116→120

## Toàn bộ RECORDED (37)

| ID | Module | Actual | Source |
|---|---|---|---|
| HKG_PH_139 | Phòng họp |  | u247-catalog-2026-10-22T06-07-50/RESULT.json |
| HKG_PH_140 | Phòng họp |  | u247-catalog-2026-10-22T06-07-50/RESULT.json |
| HKG_KM_145 | Khách mời |  | u247-catalog-2026-10-22T06-08-41/RESULT.json |
| HKG_KM_146 | Khách mời |  | u247-catalog-2026-10-22T06-08-41/RESULT.json |
| HKG_TSP_159 | Phiên họp - Tạo sửa |  | w2-tsp-rest-2026-10-21T04-47-30/RESULT.json |
| HKG_MC_93 | Màn chờ |  | wave3-mc-low-rerun-2026-12-03T13-08-35/RESULT.json |
| HKG_UQ_77 | Ủy quyền |  | wave3-uq-rerun-2026-12-03T13-09-17/RESULT.json |
| HKG_DHP_12 | Trong phiên - Điều hành |  | wave3-dh-2026-10-12T12-18-36/RESULT.json |
| HKG_DHP_57 | Trong phiên - Điều hành |  | wave3-dh-team-rerun-2026-10-12T15-30-08/RESULT.json |
| HKG_DHP_61 | Trong phiên - Điều hành | Sau khi kết thúc điểm danh, chu_tri điểm danh hộ: bấm được; hàng: QH QA-AUTOTEST Hỗ trợ Email: <email> Hỗ trợ/ Vắng mặt Lý do: QA-AUTOTEST DHP_52 202610122230 l… | wave3-dh-team-rerun-2026-10-28T12-07-48/RESULT.json |
| HKG_DHP_84 | Trong phiên - Điều hành | Ô Nội dung mặc định chọn Phiên họp (tiêu đề phiên QA), không trống. Mở danh sách thấy Phiên họp, ND1 và ND2; tên option=["QA-AUTOTEST D94_DHP_84_1793101106024 2… | d94-remeasure-2026-10-27T11-38-09-119Z/RESULT.json |
| HKG_DHP_88 | Trong phiên - Điều hành |  | wave3-dh-team-2026-10-12T15-29-26/RESULT.json |
| HKG_DBP_04 | Trong phiên - Diễn biến |  | wave3-db-2026-10-12T14-31-18/RESULT.json |
| HKG_DBP_15 | Trong phiên - Diễn biến |  | wave3-db-rerun-2026-10-28T08-54-10/RESULT.json |
| HKG_DBP_58 | Trong phiên - Diễn biến |  | wave3-db-2026-10-12T14-31-18/RESULT.json |
| HKG_DBP_61 | Trong phiên - Diễn biến |  | wave3-db-2026-10-12T14-31-18/RESULT.json |
| HKG_DBP_71 | Trong phiên - Diễn biến |  | wave3-db-2026-10-12T14-31-18/RESULT.json |
| HKG_DBP_85 | Trong phiên - Diễn biến |  | wave3-db-rerun-2026-10-12T15-25-01/RESULT.json |
| HKG_QTP_06 | Quản trị phiên |  | w4-qtp-a-2026-10-21T05-31-52/RESULT.json |
| HKG_QTP_08 | Quản trị phiên |  | w4-qtp-a-2026-10-21T05-31-52/RESULT.json |
| HKG_QTP_09 | Quản trị phiên |  | w4-qtp-a-2026-10-21T05-31-52/RESULT.json |
| HKG_QTP_17 | Quản trị phiên |  | w4-qtp-a-2026-10-21T05-38-28/RESULT.json |
| HKG_QTP_19 | Quản trị phiên |  | w4-qtp-a-2026-10-21T05-38-28/RESULT.json |
| HKG_QTP_26 | Quản trị phiên |  | w4-qtp-a-2026-10-21T05-41-35/RESULT.json |
| HKG_DN_02 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_DN_09 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_DN_11 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_DN_12 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_DN_17 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_DN_18 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_DN_26 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_DN_39 | Đăng nhập |  | w7-dn2-2026-10-13T15-43-37/RESULT.json |
| HKG_TCH_29 | Trang chủ |  | w7-tch-rest-2026-10-14T11-27-37/RESULT.json |
| HKG_LH_17 | Lịch họp | Year: {"appts":75,"cells":504,"withEvent":7}; bấm ô ngày mai → chế độ «(không đổi / không bấm được)» (Q-HKG-242 chưa chấm) · QA D-94: Đã chốt Year bấm ngày chuy… | w7-lh2-2026-10-28T12-02-27/RESULT.json |
| HKG_LH_29 | Lịch họp | giờ phiên 09:00–11:00 (giờ VN) hiển thị theo múi giờ máy: Asia/Ho_Chi_Minh: 09:00-11:00; UTC: 02:00-04:00 · QA D-94: Đã chốt theo múi giờ máy; lượt cũ chỉ có số… | w7-lh2-2026-10-28T12-02-27/RESULT.json |
| HKG_LH_30 | Lịch họp | phiên 22:00→01:00 hôm sau: Week: 2 khối «22:00-01:00»; Month: 0 khối; Agenda: 2 khối «22:00-01:00» · QA D-94: Đã chốt qua đêm hiện cả hai ngày; bộ đếm DOM cũ 0 … | w7-lh2-2026-10-28T12-02-27/RESULT.json |
| HKG_LH_31 | Lịch họp | phiên 09:00 ngày mai → 11:00 ngày mai+2: Week: 1 khối; Month: 0 khối · QA D-94: Đã chốt phiên nhiều ngày thành dải; số khối DOM cũ chưa chứng minh dải theo ngày… | w7-lh2-2026-10-28T12-02-27/RESULT.json |
