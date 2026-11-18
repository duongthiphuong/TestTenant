# Blueprint — AI Studio · Tạo video

> Mode: **manual** · Prefix đề xuất: **`AISV`** · Sheet workbook: `AI Studio Tao video`  
> Nguồn: danh sách case QA (Nhóm 2–8) + quan sát UI trong `docs/kich-ban-video/02-kich-ban-ai-studio.md`  
> Môi trường tham chiếu: UAT `https://lumina-qctechnology.ddns.me` · `/ai-studio/tao-video`  
> Bug liên quan đã ghi: **L-04** (tạo video thất bại), **L-11** (thumbnail video «Đã tạo gần đây»)  
> Smoke cũ (AIST_04/04b) giữ nguyên; bộ này là **phủ chức năng Tạo video**, không thay bộ AIST.

**Trạng thái:** ✅ Đã xuất (2026-11-16) — xem bản trong `ai-studio-tao-video/`  
**Excel:** `ai-studio-tao-video/testcase_ai-studio-tao-video_20261116.xlsx` · **82 TC**

---

```
FEATURE: AI Studio — Tạo video     prefix AISV     dự kiến ~95 TC + 2 charter
│
├─ UC-01  Chọn chế độ tạo video ..................................... 10 TC
│  ├─ [CL]  Trạng thái mặc định khi mở màn .......................... 1
│  │   └─ Chế độ mặc định theo thiết kế / quan sát           AISV_01  P1  ⚠ Q1
│  ├─ [EP]  Chọn từng chế độ ........................................ 2
│  │   ├─ Dùng ảnh tham chiếu → active + hướng dẫn           AISV_02  P1  (=MODE_01+04a)
│  │   └─ Dùng ảnh đầu – cuối → active + hướng dẫn           AISV_03  P1  (=MODE_02+04b)
│  ├─ [CL]  Chuyển đổi liên tục giữa hai chế độ ..................... 1
│  │   └─ Active + hướng dẫn cập nhật đúng                   AISV_04  P1  (=MODE_03)
│  ├─ [DT]  Ảnh đã tải + đổi chế độ ................................. 2
│  │   ├─ Tham chiếu → Đầu–cuối: ảnh xử lý theo quy tắc mới  AISV_05  P0  (=MODE_07) ⚠ Q2
│  │   └─ Đầu–cuối → Tham chiếu: không mất dữ liệu ngoài dự kiến AISV_06 P0 ⚠ Q2
│  ├─ [EG]  Điều kiện đầu vào theo chế độ ........................... 3
│  │   ├─ Đầu–cuối nhưng chỉ tải ảnh đầu                     AISV_07  P0  ★ thiếu so list gốc
│  │   ├─ Đầu–cuối nhưng chỉ tải ảnh cuối                    AISV_08  P0  ★ thiếu
│  │   └─ Tham chiếu không tải ảnh rồi Gửi (nếu ảnh bắt buộc) AISV_09 P1  ⚠ Q3
│  └─ [EG]  Happy path tạo theo chế độ .............................. 2
│      ├─ Tạo video chế độ ảnh tham chiếu                    AISV_10  P0  (=MODE_05) ⚠ L-04
│      └─ Tạo video chế độ ảnh đầu – cuối                    AISV_11  P0  (=MODE_06) ⚠ L-04
│
├─ UC-02  Tỉ lệ khung hình .......................................... 7 TC
│  ├─ [CL]  Mặc định khi mở màn ..................................... 1
│  │   └─ Tỉ lệ mặc định (quan sát: Tự động)                 AISV_12  P1  (=RATIO_06)
│  ├─ [EP]  Chọn từng tỉ lệ ......................................... 3
│  │   ├─ Tự động                                            AISV_13  P1  (=RATIO_01)
│  │   ├─ 16:9                                               AISV_14  P1  (=RATIO_02)
│  │   └─ 9:16                                               AISV_15  P1  (=RATIO_03)
│  ├─ [CL]  Mutual exclusive — chỉ một active ....................... 1
│  │   └─ Chuyển đổi liên tục giữa 3 tỉ lệ                   AISV_16  P1  (=RATIO_04)
│  └─ [EG]  Output đúng tỉ lệ đã chọn ............................... 2
│      ├─ Tạo video 16:9 — đo khung đầu ra                   AISV_17  P0  (=RATIO_05a)
│      └─ Tạo video 9:16 — đo khung đầu ra                   AISV_18  P0  (=RATIO_05b)
│
├─ UC-03  Thời lượng video (slider 3s–10s) .......................... 9 TC
│  ├─ [CL]  Giá trị mặc định khi mở màn ............................. 1
│  │   └─ Hiển thị đúng mặc định                             AISV_19  P1  (=DURATION_01) ⚠ Q4
│  ├─ [BVA] Biên thanh trượt ........................................ 2
│  │   ├─ Kéo về min = 3 giây                                AISV_20  P1  (=DURATION_02)
│  │   └─ Kéo về max = 10 giây                               AISV_21  P1  (=DURATION_03)
│  ├─ [EP]  Mức trung gian .......................................... 2
│  │   ├─ Đặt 5 giây (điển hình)                             AISV_22  P2  (=DURATION_04)
│  │   └─ Đặt 7 giây                                         AISV_23  P2
│  ├─ [CL]  Kéo liên tục — UI không giật / sai giá trị .............. 1
│  │   └─ Kéo qua lại nhiều lần trong 3–10                   AISV_24  P2  (=DURATION_05)
│  ├─ [EG]  Output đúng thời lượng .................................. 2
│  │   ├─ Tạo video 3 giây — đo duration file/player         AISV_25  P0  (=DURATION_06)
│  │   └─ Tạo video 10 giây — đo duration                    AISV_26  P0  (=DURATION_07)
│  └─ [CL]  Đổi thời lượng sau khi đã nhập prompt ................... 1
│      └─ Prompt không bị mất                                AISV_27  P1  (=DURATION_08)
│
├─ UC-04  Nhập Prompt ............................................... 12 TC
│  ├─ [EP]  Hợp lệ .................................................. 3
│  │   ├─ Prompt tiếng Việt có dấu hợp lệ                    AISV_28  P0  (=PROMPT_01+04)
│  │   ├─ Prompt tiếng Anh                                   AISV_29  P1  (=PROMPT_05)
│  │   └─ Prompt có emoji + ký tự đặc biệt (thăm dò)         AISV_30  P1  (=PROMPT_06) R-36 tách emoji nếu lỗi
│  ├─ [EP]  Không hợp lệ / validation ............................... 2
│  │   ├─ Để trống rồi Gửi                                   AISV_31  P0  (=PROMPT_02) ⚠ Q5
│  │   └─ Chỉ khoảng trắng rồi Gửi                           AISV_32  P0  (=PROMPT_03) ⚠ Q5
│  ├─ [BVA] Độ dài .................................................. ⚠0  → Q6 (MAX ký tự chưa chốt)
│  │   └─ (sau Q6) max−1 / max / max+1                       —        —
│  ├─ [CL]  Thao tác ô nhập ......................................... 3
│  │   ├─ Xóa toàn bộ nội dung                               AISV_33  P2  (=PROMPT_08)
│  │   ├─ Copy/paste vào ô                                   AISV_34  P2  (=PROMPT_09)
│  │   └─ Nhập prompt rồi đổi chế độ tạo video               AISV_35  P1  (=PROMPT_10) ⚠ Q2
│  ├─ [EG]  Payload thăm dò (không lane security) ................... 1
│  │   └─ Chuỗi chứa thẻ <script>… — không crash UI          AISV_36  P2  (R-19 ghi nhận)
│  └─ [EG]  Prompt rất dài khi chưa có MAX .......................... 1
│      └─ Dán ~2000 ký tự — ghi nhận cắt/chặn/cho phép       AISV_37  P2  (=PROMPT_07) [PENDING Q6]
│
├─ UC-05  Tải ảnh & công cụ hỗ trợ .................................. 18 TC
│  ├─ [CL]  Mở chọn file ............................................ 1
│  │   └─ Nhấn icon đính kèm → mở chọn ảnh/tệp               AISV_38  P1  (=UPLOAD_01)
│  ├─ [EP]  Định dạng hợp lệ / không hợp lệ ......................... ⚠0 một phần → Q7
│  │   ├─ JPG hợp lệ                                         AISV_39  P0  (=UPLOAD_02a)
│  │   ├─ PNG hợp lệ                                         AISV_40  P0  (=UPLOAD_02b)
│  │   └─ File không phải ảnh (.exe / .txt / .pdf)           AISV_41  P0  (=UPLOAD_03)
│  ├─ [BVA] Dung lượng / kích thước ................................. ⚠0 → Q8, Q9
│  │   ├─ Vượt dung lượng [MAX_SIZE]                         AISV_42  P0  (=UPLOAD_04) [PENDING Q8]
│  │   └─ Ảnh quá nhỏ / quá lớn pixel                        AISV_43  P1  (=UPLOAD_05) [PENDING Q9]
│  ├─ [EG]  File hỏng / 0 byte ...................................... 1
│  │   └─ File ảnh không đọc được                            AISV_44  P1  (=UPLOAD_06)
│  ├─ [CL]  Gắn đúng vị trí theo chế độ ............................. 3
│  │   ├─ Chế độ tham chiếu — ảnh gắn đúng slot              AISV_45  P0  (=UPLOAD_07)
│  │   ├─ Chế độ đầu–cuối — phân biệt 2 slot                 AISV_46  P0  (=UPLOAD_08)
│  │   └─ Thay thế ảnh đã tải                                AISV_47  P1  (=UPLOAD_09)
│  ├─ [CL]  Xóa ảnh ................................................. 1
│  │   └─ Xóa khỏi dữ liệu tạo video                         AISV_48  P1  (=UPLOAD_10)
│  ├─ [CL]  Công cụ hỗ trợ .......................................... 4
│  │   ├─ Icon AI (đũa thần) — mở đúng chức năng             AISV_49  P1  (=TOOL_01) ⚠ Q10
│  │   ├─ Icon microphone — kích hoạt nhập giọng nói         AISV_50  P2  (=TOOL_02)
│  │   ├─ Từ chối quyền microphone                           AISV_51  P2  (=TOOL_03)
│  │   └─ Nhập giọng nói thành công → text                   AISV_52  P2  (=TOOL_04)
│  └─ [EG]  Kéo-thả ảnh (nếu UI hỗ trợ) ............................. 1
│      └─ Drop ảnh vào vùng upload                           AISV_53  P3  ⚠ Q11 · ★ thiếu
│
├─ UC-06  Tạo video & xử lý kết quả (P0/P1) ......................... 16 TC
│  ├─ [EG]  Happy path tiếp nhận yêu cầu ............................ 1
│  │   └─ Prompt hợp lệ + Gửi → tiếp nhận / loading          AISV_54  P0  (=GENERATE_01+04)
│  ├─ [EP]  Validation trước Gửi .................................... 1
│  │   └─ Gửi khi chưa nhập prompt                           AISV_55  P0  (=GENERATE_02) =AISV_31
│  ├─ [EG]  Chống trùng request ..................................... 2
│  │   ├─ Bấm Gửi liên tục nhiều lần                         AISV_56  P0  (=GENERATE_03)
│  │   └─ Nút Gửi disable / không gửi trùng lúc loading      AISV_57  P0  (=GENERATE_05)
│  ├─ [EG]  Thành công / thất bại ................................... 3
│  │   ├─ Tạo thành công — hiển thị video kết quả            AISV_58  P0  (=GENERATE_06) ⚠ L-04
│  │   ├─ Thất bại hệ thống — thông báo + Thử lại            AISV_59  P0  (=GENERATE_07) · L-04
│  │   └─ Nút Thử lại sau thất bại                           AISV_60  P1  ★ thiếu
│  ├─ [EG]  Mất mạng (giả lập) — chỉ ghi nhận ....................... 1
│  │   └─ Offline khi Gửi — thông báo / thử lại              AISV_61  P2  (=GENERATE_08) ASSUMPTION R-03/R-21
│  ├─ [ST]  Refresh / rời trang khi đang tạo ........................ 2
│  │   ├─ F5 khi đang tạo — trạng thái tác vụ                AISV_62  P1  (=GENERATE_09) ⚠ Q12
│  │   └─ Điều hướng menu khác khi đang tạo                  AISV_63  P2  ★ thiếu ⚠ Q12
│  ├─ [EG]  Output conformance ...................................... 4
│  │   ├─ Nội dung video phù hợp prompt (quan sát)           AISV_64  P1  (=GENERATE_10) không ngưỡng AI
│  │   ├─ Duration khớp cấu hình                             AISV_65  P0  (=GENERATE_11) ≈AISV_25/26
│  │   ├─ Aspect ratio khớp cấu hình                         AISV_66  P0  (=GENERATE_12) ≈AISV_17/18
│  │   └─ (gộp MODE) ảnh tham chiếu / đầu–cuối trong output  — trỏ AISV_10/11
│  └─ [CL]  Sau khi có kết quả ...................................... 2
│      ├─ Phát / tạm dừng video trên UI                      AISV_67  P1  ★ thiếu
│      └─ Tải video về máy (nếu có nút)                      AISV_68  P1  ★ thiếu ⚠ Q13
│
├─ UC-07  Lịch sử & «Đã tạo gần đây» ................................ 8 TC
│  ├─ [CL]  Mở lịch sử .............................................. 1
│  │   └─ Icon lịch sử góc trên → danh sách                  AISV_69  P1  (=HISTORY_01)
│  ├─ [EG]  Video vừa tạo xuất hiện ................................. 2
│  │   ├─ Trong panel lịch sử                                AISV_70  P0  (=HISTORY_02)
│  │   └─ Trên hub «Đã tạo gần đây» (thumbnail)               AISV_71  P0  ★ thiếu · L-11
│  ├─ [CL]  Thông tin / mở lại ...................................... 2
│  │   ├─ Tên, thời gian, trạng thái trong lịch sử           AISV_72  P1  (=HISTORY_03) ⚠ Q14
│  │   └─ Mở lại video đã tạo                                AISV_73  P1  (=HISTORY_04)
│  ├─ [CL]  Persist sau refresh ..................................... 1
│  │   └─ F5 sau khi tạo — lịch sử còn                       AISV_74  P1  (=HISTORY_05)
│  └─ [EG]  Thumbnail lỗi không lộ Alt dài .......................... 1
│      └─ Thẻ Video không hiện icon lỗi + Alt = prompt       AISV_75  P1  · L-11 regression
│
├─ UC-08  Hạn mức sử dụng (quota) ................................... 6 TC
│  ├─ [CL]  Hiển thị số lượt ........................................ 1
│  │   └─ Còn lại hôm nay / tháng này khớp cấp phát          AISV_76  P1  (=QUOTA_01) ⚠ Q15
│  ├─ [EG]  Trừ / hoàn lượt ......................................... 3
│  │   ├─ Tạo thành công → số lượt giảm đúng                 AISV_77  P0  (=QUOTA_02) ⚠ Q16
│  │   ├─ Tạo thất bại → hoàn hoặc không trừ (theo rule)     AISV_78  P0  (=QUOTA_03) ⚠ Q16
│  │   └─ Hết lượt → không cho tạo / thông báo               AISV_79  P0  (=QUOTA_04)
│  └─ [CL]  Bổ sung hạn mức ......................................... 1
│      └─ Sau khi được cộng lượt — số cập nhật               AISV_80  P2  (=QUOTA_05) ⚠ Q17
│
├─ UC-09  Tạo cảnh tiếp theo (có trên UI, list gốc chưa có) ......... 4 TC
│  ├─ [CL]  Control hiển thị / enable ............................... 1
│  │   └─ Sau video thành công — «Tạo cảnh tiếp theo» hiện   AISV_81  P1  ★ thiếu ⚠ Q18
│  ├─ [EG]  Happy path kéo dài cảnh ................................. 1
│  │   └─ Tạo cảnh tiếp theo thành công                      AISV_82  P1  ★ thiếu ⚠ Q18
│  ├─ [BVA] Giới hạn tổng thời lượng ~5 phút ........................ ⚠0 → Q18
│  └─ [EG]  Quota khi tạo cảnh tiếp theo ............................ 1
│      └─ Có trừ lượt riêng hay gộp job gốc                  AISV_83  P1  ★ thiếu ⚠ Q16/Q18
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen / khi chạy
   ├─ Q1   Chế độ mặc định khi mở /ai-studio/tao-video? → AISV_01
   ├─ Q2   Đổi chế độ sau upload: giữ ảnh / map slot / xóa hết? → AISV_05/06/35
   ├─ Q3   Chế độ tham chiếu: ảnh bắt buộc hay tùy chọn? → AISV_09
   ├─ Q4   Thời lượng mặc định trên UI là bao nhiêu giây? → AISV_19
   ├─ Q5   Prompt bắt buộc? Thông báo validation nguyên văn? → AISV_31/32/55
   ├─ Q6   Giới hạn ký tự prompt [MAX]? Cách đếm? → BVA prompt ⚠0
   ├─ Q7   Định dạng ảnh cho phép (JPG/PNG/WEBP/GIF/HEIC…)? → UPLOAD
   ├─ Q8   [MAX_SIZE] upload ảnh? → AISV_42
   ├─ Q9   [MIN/MAX] px ảnh? → AISV_43
   ├─ Q10  Icon đũa thần mở gì (gợi ý prompt / enhance / khác)? → AISV_49
   ├─ Q11  Có hỗ trợ kéo-thả ảnh không? → AISV_53
   ├─ Q12  F5 / rời trang khi đang tạo: job tiếp tục nền hay hủy? → AISV_62/63
   ├─ Q13  Có nút tải video về không? Format file? → AISV_68
   ├─ Q14  Trường hiển thị trong lịch sử (tên lấy từ đâu)? → AISV_72
   ├─ Q15  Cách đối chiếu «đúng số lượt được cấp» (API admin / chỉ UI)? → AISV_76
   ├─ Q16  Rule trừ/hoàn lượt khi fail / tạo cảnh tiếp theo? → AISV_77–79,83
   ├─ Q17  Ai / cách bổ sung hạn mức trên UAT để test? → AISV_80
   ├─ Q18  «Tạo cảnh tiếp theo»: điều kiện bật, giới hạn ~5 phút, trừ quota? → UC-09
   └─ ○    Nhóm 1 (điều hướng hub) và Tạo nhạc/ảnh — ngoài phạm vi blueprint này

BẢNG HAPPY PATH (UC × đầu vào hợp lệ × vai trò × dữ liệu)
  UC-01 MODE tham chiếu + ảnh + prompt VI     admin   ảnh JPG mới     AISV_10
  UC-01 MODE đầu–cuối + 2 ảnh + prompt        admin   2 ảnh JPG mới   AISV_11
  UC-02 RATIO 16:9 + prompt                   admin   —               AISV_17
  UC-02 RATIO 9:16 + prompt                   admin   —               AISV_18
  UC-03 DURATION 3s / 10s                     admin   —               AISV_25/26
  UC-04 PROMPT hợp lệ → Gửi tiếp nhận         admin   prompt VI       AISV_54/58
  UC-05 UPLOAD JPG/PNG slot đúng              admin   file thăm dò    AISV_39/40/45/46
  UC-06 GENERATE thành công + play            admin   —               AISV_58/67
  UC-07 HISTORY + hub recent                  admin   video vừa tạo   AISV_70/71
  UC-08 QUOTA còn lượt → tạo được             admin   quota > 0       AISV_76/77
  UC-09 Tạo cảnh tiếp theo                    admin   sau AISV_58     AISV_82  [PENDING Q18]

MA TRẬN PHỦ                 EP   BVA   DT   ST   EG   CL   ET
  UC-01 Chế độ               2    –     2    –    5    2    –
  UC-02 Tỉ lệ                3    –     –    –    2    2    –
  UC-03 Thời lượng           2    2     –    –    2    3    –
  UC-04 Prompt               5   ⚠0     –    –    2    3    –
  UC-05 Upload/Tool          3   ⚠0     –    –    2    9    –
  UC-06 Generate             1    –     –    2   10    2    –
  UC-07 Lịch sử              –    –     –    –    3    5    –
  UC-08 Quota                –    –     –    –    3    2    –
  UC-09 Cảnh tiếp theo       –   ⚠0     –    –    2    1    –

MA TRẬN CONTROL            Mặc định  Hợp lệ  Biến thể  Không hợp lệ  Biên
  Radio chế độ tạo video      AISV_01  _02/_03   _04       _07/_08/_09   –
  Radio tỉ lệ khung hình      AISV_12  _13–15    _16       –             –
  Slider thời lượng           AISV_19  _22/_23   _24/_27   –             _20/_21
  Textarea Prompt             –        _28/_29   _30/_34   _31/_32/_36   _37⚠Q6
  Upload ảnh (slot)           –        _39/_40   _45–48    _41/_44       _42/_43⚠
  Nút Gửi / loading           –        _54/_58   _60/_67   _55/_56/_57   –
  Icon đũa thần / mic         –        _49/_50   _52       _51           –
  Lịch sử / Đã tạo gần đây    –        _69/_70   _73/_74   _75 (L-11)    –
  Quota                       AISV_76  _77       _80       _78/_79       –
  Tạo cảnh tiếp theo          –        _82⚠      –         –             ⚠Q18

  Tổng (ước lượng): mặc định ~6 · hợp lệ ~25 · không hợp lệ ~12 · biên phụ thuộc Q6–Q9

CHARTER ET
  ET-AISV-01  Free test form tạo video (mode/ratio/duration/upload)     25 phút
  ET-AISV-02  Free test sau generate (history, hub thumb, quota, retry) 25 phút
```

---

## Map list gốc → blueprint

| List gốc | Trong blueprint | Ghi chú |
|---|---|---|
| MODE_01…07 | AISV_02–06, 10–11 | MODE_04 gộp vào _02/_03; MODE_07 = _05/_06 |
| RATIO_01…06 | AISV_12–18 | RATIO_05 tách 16:9 và 9:16 |
| DURATION_01…08 | AISV_19–27 | thêm mức 7s |
| PROMPT_01…10 | AISV_28–37 | gộp 01+04; BVA MAX chờ Q6 |
| UPLOAD_01…10 + TOOL_01…04 | AISV_38–52 | tách JPG/PNG; thêm drop ⚠ |
| GENERATE_01…14 | AISV_54–66 (+10/11) | 13/14 = MODE happy; thêm play/tải/Thử lại |
| HISTORY_01…05 + QUOTA_01…05 | AISV_69–80 | thêm hub + L-11 |
| P1 «chỉ tải một ảnh» | AISV_07/08 | **có trong ưu tiên, chưa có ID trong list gốc** |

## Case thiếu so với list gốc (đề xuất thêm — ★)

1. **Đầu–cuối chỉ 1 ảnh** (đầu hoặc cuối) — P0 validation  
2. **Tham chiếu không ảnh** khi ảnh bắt buộc — P1  
3. **Tạo cảnh tiếp theo** (control có trên UI HDSD) — cả nhóm UC-09  
4. **Nút Thử lại** sau fail (L-04)  
5. **Phát / tải** video kết quả  
6. **Hub «Đã tạo gần đây» + thumbnail** (L-11)  
7. **Rời trang** khi đang tạo (ngoài F5)  
8. **Kéo-thả ảnh** (nếu có)  
9. **Payload `<script>`** trong prompt (ghi nhận UI, không lane security)  
10. Mặc định **chế độ** khi mở màn (list có RATIO/DURATION mặc định, thiếu MODE)

## Case giữ nhưng hạ cách chấm

| Case | Lý do |
|---|---|
| GENERATE_08 mất Internet | R-03/R-21: giả lập mạng → **ASSUMPTION / ghi nhận**, không Failed cứng |
| GENERATE_10 «nội dung phù hợp prompt» | Không có ngưỡng AI → quan sát + evidence, không PASS/FAIL thẩm mỹ |
| PROMPT_07 / UPLOAD_04/05 | Thiếu MAX → `[PENDING Qn]` hoặc Blocked đến khi chốt |

## Ngoài phạm vi đề xuất (trừ khi QA bảo thêm)

- Nhóm 1 điều hướng hub AI Studio (đã có AIST_01)  
- Tạo ảnh / nhạc / slide  
- Lane security/perf trên prod hoặc khi chưa gọi tên trong lượt  
- Phân quyền multi-user quota (thiếu tài khoản — Q-LUM-15)

## Ghi chú workbook

- File `testcase_Lumina.xlsx` hiện **không đọc được bằng ExcelJS** (header không phải ZIP/`PK`) — trước Phase 7 cần QA xác nhận dùng lại file Google Sheet / xuất lại `.xlsx` hợp lệ, rồi mới `themCase` vào sheet `AI Studio Tao video`.
