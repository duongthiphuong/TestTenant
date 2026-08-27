# Blueprint — «Lắng nghe dân nói» (bản cuối, sau sửa của QA)

- **Nguồn spec:** Figma cập nhật 25/08 → `docs/update/lang-nghe-dan-noi/LUONG-HE-THONG.md` ·
  `UPDATE.md` · `REVIEW-BA-CONFIRM.md`; BA chốt → `decisions.md` **D-06** (2026-08-26)
- **Duyệt phạm vi:** QA, 2026-08-26 — *«theo cái mới nhất; cái cũ không giống thì xoá, tránh conflict»*
- **Kết quả:** 170 TC · 47 nhóm · 15 use case + 6 cụm bổ sung · 6 charter ET
- **Prefix:** `LN`
- **Bổ sung 27/08:** 20 TC (`LN_151`…`LN_170`) từ review đợt 2 của QA — xem mục cuối file

---

## Cây phạm vi đã duyệt

```
FEATURE: Lắng nghe dân nói        prefix LN        150 TC + 6 charter
│
├─ UC-01  Đăng ký tài khoản người dân ............................ 20 TC   LN_01…LN_20
│  ├─ [EP]  Lớp tương đương — trường trên form đăng ký ........... 10
│  ├─ [ST]  Xác minh OTP SMS lúc đăng ký .......................... 5
│  ├─ [EG]  Đoán lỗi — đăng ký .................................... 3
│  ├─ [CL]  UI control — dropdown và ảnh đại diện ................. 2
│  ├─ [ET]  Charter ET-01 · form đăng ký · 60 phút
│  └─ ⚠0    [BVA] độ dài mật khẩu ................................. 0   → Q-MTTQ-66
│
├─ UC-02  Đăng nhập và khoá tài khoản ............................ 11 TC   LN_21…LN_31
│  ├─ [CL]  Dựng lại được trạng thái khoá ......................... 1
│  ├─ [DT]  (số điện thoại tồn tại) × (mật khẩu đúng) ............. 3
│  ├─ [BVA] Ngưỡng 5 lần sai mật khẩu — 4 · 5 · 6 ................. 3
│  └─ [EG]  Cảnh báo và bộ đếm .................................... 4
│      ⚠    ngưỡng 5 lấy từ D-06 M-01, KHÔNG tự chọn
│      ⚠0   đường mở khoá ......................................... 0   → Q-MTTQ-65
│
├─ UC-03  Quên mật khẩu (đặt lại bằng OTP) ....................... 10 TC   LN_32…LN_41
│  ├─ [EP]  Số điện thoại nhập vào ................................ 3
│  ├─ [ST]  Vòng đời mã đặt lại mật khẩu .......................... 5
│  └─ [EG]  Lạm dụng và tương tác với khoá ........................ 2
│      ⚠0   hiệu lực OTP · số lần sai · giới hạn gửi lại .......... 0   → Q-MTTQ-67
│
├─ UC-04  Đổi số điện thoại và email sau đăng ký .................. 9 TC   LN_42…LN_50
│  ├─ [DT]  (trường đổi) × (yêu cầu xác minh) ..................... 3
│  ├─ [ST]  Hiệu lực của thông tin mới ............................ 4
│  └─ [EG]  Trùng và bỏ trống ..................................... 2
│      ✓    D-06 C-10: đổi SĐT bắt buộc OTP; thiết bị lạ KHÔNG OTP
│      ✓    D-06 M-02: đổi thông tin thì hồ sơ cũ giữ nguyên
│      ⚠0   đổi email có bắt xác minh không ....................... 0   → Q-MTTQ-70
│
├─ UC-05  Gửi kiến nghị (bắt buộc tài khoản) ..................... 20 TC   LN_51…LN_70
│  ├─ [ST]  Cổng đăng nhập trước khi gửi .......................... 3
│  ├─ [CL]  UI control — tự điền, khoá sửa, cảnh báo .............. 3
│  ├─ [EP]  Nội dung, lĩnh vực, tệp ............................... 7
│  ├─ [BVA] Tổng dung lượng tệp đính kèm .......................... 4
│  ├─ [EG]  Nội dung và thao tác .................................. 3
│  ├─ [ET]  Charter ET-02 · form gửi kiến nghị · 90 phút
│  ├─ ✓     D-06 C-01/C-02/C-03: bắt buộc đăng nhập · không CAPTCHA · không ẩn danh
│  ├─ ⚠0    ngưỡng dung lượng tệp của form MỚI .................... 0   → Q-MTTQ-69
│  └─ ⚠0    độ dài tối đa nội dung ................................ 0   → Q-MTTQ-32
│
├─ UC-06  Theo dõi kiến nghị cá nhân .............................. 6 TC   LN_71…LN_76
│  ├─ [ST]  Kiến nghị đã gửi ...................................... 4
│  ├─ [EG]  Phạm vi dữ liệu cá nhân ............................... 2
│  ├─ ✓     D-06 M-05: đã gửi thì KHÔNG sửa / rút / gửi bổ sung
│  ├─ ✓     D-06 M-06: không đồng ý kết quả → mở hồ sơ mới
│  └─ ✗     dân sửa + gửi lại hồ sơ bị trả lại — CỐ Ý CHƯA GEN, chờ Dev (Q-MTTQ-62)
│
├─ UC-07  Nhận kết quả và thông báo ............................... 7 TC   LN_77…LN_83
│  ├─ [EP]  Kênh nhận kết quả ..................................... 3
│  ├─ [ST]  Thời điểm lộ kết quả .................................. 3
│  ├─ [CL]  Cổng người dân trên thiết bị di động .................. 1
│  ├─ ✓     D-06 (TB): thông báo TRONG TÀI KHOẢN là kênh bắt buộc, email là kênh phụ
│  ├─ ⚠0    mobile là app riêng hay web co giãn ................... 0   → Q-MTTQ-74
│  └─ ⚠0    tiêu chí nhãn báo cáo tiến độ ......................... 0   → Q-MTTQ-75
│
├─ UC-08  Cổng tiếp nhận hai lớp Ban → MTTQ ...................... 12 TC   LN_84…LN_95
│  ├─ [ST]  Hồ sơ qua hai hàng đợi ................................ 7
│  ├─ [EP]  Nội dung và tệp Ban biên soạn ......................... 3
│  ├─ [EG]  Biên soạn ............................................. 2
│  ├─ [ET]  Charter ET-03 · hàng đợi hai lớp · 90 phút
│  └─ ✓     D-06 C-08: Ban và MTTQ là HAI vai trò, HAI hàng đợi
│
├─ UC-09  Phân loại chọn tay và Xử lý ngay ....................... 10 TC   LN_96…LN_105
│  ├─ [EP]  Nhánh cán bộ chọn (MTTQ · HĐND · UBND) ................ 5
│  ├─ [ST]  Xử lý ngay tại bước đang giữ .......................... 5
│  ├─ ✓     D-06 A-02: cán bộ chọn tay, KHÔNG auto theo lĩnh vực
│  └─ ✓     D-06 A-04/A-05: HĐND xã tự xử lý; MỌI cơ quan có quyền xử lý ngay
│
├─ UC-10  Đơn vị hỗ trợ và đơn vị xử lý chính ..................... 5 TC   LN_106…LN_110
│  ├─ [DT]  (vai trò trên hồ sơ) × (hành động) .................... 5
│  ├─ ✓     D-06 M-19: xử lý chính đóng hồ sơ; công khai ghi tên xử lý chính
│  └─ ⚠0    đơn vị hỗ trợ làm được gì, quyền còn lại khi đổi bước . 0   → Q-MTTQ-71 (≡ M-18)
│
├─ UC-11  Đánh giá Đạt / Không đạt và vòng trả lại ............... 10 TC   LN_111…LN_120
│  ├─ [ST]  Vòng đánh giá ......................................... 7
│  ├─ [EG]  Thuật ngữ, tranh chấp và dấu vết ...................... 3
│  ├─ [ET]  Charter ET-04 · vòng trả lại · 60 phút
│  ├─ ✓     D-06 M-20: KHÔNG gọi «thu hồi» — hồ sơ **bị trả lại**, KHÔNG giới hạn số lần
│  └─ ⚠0    đảo ngược kết quả đã Đạt · hai cán bộ thao tác đồng thời  0  → Q-MTTQ-73
│
├─ UC-12  Chuyển hồ sơ ngang cấp và giữa hai cấp ................. 13 TC   LN_121…LN_133
│  ├─ [ST]  Nhãn trạng thái khi chuyển ............................ 7
│  ├─ [EP]  Lý do chuyển .......................................... 3
│  ├─ [ST]  Quyền của đơn vị nhận ................................. 3
│  ├─ [ET]  Charter ET-05 · nhãn trạng thái · 60 phút
│  ├─ ✓     D-06 A-06: chuyển tỉnh → xã giữ NGUYÊN mã hồ sơ
│  ├─ ✓     D-06 A-07: nhãn «Đã chuyển cho …»; ngang cấp hiển thị tên xã tiếp nhận
│  ├─ ✓     D-06 M-21: bắt buộc lý do; đơn vị nhận KHÔNG từ chối, chỉ chuyển lại
│  └─ ✗     nhánh Trung ương (CENTRAL_FOLLOWING) — CỐ Ý CHƯA GEN → Q-MTTQ-76
│
├─ UC-13  SLA tính từ lúc đơn vị nhận hồ sơ ....................... 6 TC   LN_134…LN_139
│  ├─ [ST]  Mốc bắt đầu và tính lại ............................... 3
│  ├─ [BVA] Ba mốc quanh hạn xử lý ................................ 3
│  ├─ ✓     D-06 M-16: SLA bắt đầu khi đơn vị NHẬN; không có số ngày pháp lý
│  ├─ ⚠     số ngày lấy từ `SLA-TEST.md` do QA tự cấu hình — bảng rỗng thì BLOCKED
│  └─ ⚠0    mốc SLA của vòng xử lý lại · biên «đúng hạn» .......... 0   → Q-MTTQ-72
│
├─ UC-14  Nhật ký hồ sơ và quyền xem .............................. 6 TC   LN_140…LN_145
│  ├─ [DT]  (quan hệ đơn vị với hồ sơ) × (xem nhật ký) ............ 4
│  ├─ [CL]  Trường bắt buộc của một mốc nhật ký ................... 1
│  ├─ [EG]  Sửa hoặc xoá mốc nhật ký .............................. 1
│  └─ ⚠     D-06 (audit) là **QA suy luận, chưa BA ký** → hành vi khác thì ghi nhận, không chấm Failed
│
└─ UC-15  Công khai kết quả ....................................... 5 TC   LN_146…LN_150
   ├─ [ST]  Hồ sơ lên hay không lên trang công khai ............... 5
   ├─ [ET]  Charter ET-06 · rò rỉ ở trang công khai · 90 phút
   └─ ✓     D-06 M-19: công khai ghi tên đơn vị xử lý chính
```

### Ký hiệu

| Ký hiệu | Nghĩa |
|---|---|
| `✓` | quy tắc đã được BA chốt, TC bám thẳng vào |
| `⚠` | có ràng buộc phải đọc trước khi chạy |
| `⚠0` | nhánh **không sinh được TC** vì thiếu đặc tả — mỗi dòng có một câu hỏi tương ứng |
| `✗` | cố ý chưa gen, chờ quyết định bên ngoài |

---

## Phân bố kỹ thuật

| Kỹ thuật | Số TC | Ghi chú |
|---|---|---|
| `ST` Chuyển trạng thái | 61 | phần lớn vì tính năng là **luồng hồ sơ nhiều bước, nhiều vai trò** |
| `EP` Lớp tương đương | 34 | trường nhập và các nhánh cán bộ chọn |
| `EG` Đoán lỗi | 22 | trùng, bỏ trống, double submit, dò tài khoản, lạm dụng OTP |
| `DT` Bảng quyết định | 15 | tổ hợp vai trò × hành động, trường đổi × xác minh |
| `BVA` Giá trị biên | 10 | ngưỡng khoá 5 lần · dung lượng tệp · ba mốc quanh hạn SLA |
| `CL` Checklist UI | 8 | dropdown, khoá sửa, cảnh báo, mobile, trường của mốc nhật ký |

`BVA` ít vì **spec gần như không có ngưỡng số**. Ba ngưỡng dùng được đều có nguồn trích:
5 lần sai mật khẩu (D-06 M-01), dung lượng tệp (đọc trên form lúc chạy), hạn SLA (`SLA-TEST.md`
do QA tự cấu hình). Mọi ngưỡng khác nằm ở `⚠0` — `K-01` cấm tự chọn.

---

## Đã cân nhắc và bỏ qua

| Nhánh | Vì sao bỏ |
|---|---|
| Dân sửa + gửi lại hồ sơ bị trả lại | Dev chưa làm. Gen bây giờ thì cả nhánh `BLOCKED` lúc chạy và phải viết lại khi Dev xong. Ghi `DEV-HANDOFF.md` + `Q-MTTQ-62` |
| Nhánh Trung ương `CENTRAL_FOLLOWING` | Figma mới không vẽ, chưa ai xác nhận đã bỏ. Probe UAT hoặc hỏi BA trước → `Q-MTTQ-76` |
| `[BVA]` độ dài mật khẩu | Không có quy tắc → sinh case biên là bịa ngưỡng, `K-01` |
| Case CAPTCHA, ẩn danh, gửi không cần tài khoản | Luồng mới bỏ cả ba (D-06 C-01…C-03). Đây chính là 19 case cũ đã xoá ở `testcases/congkhai/` |

---

## Xoá case cũ — 2026-08-26

QA duyệt tier A: xoá **22 case** chọi trực tiếp với luồng mới, giữ những case chỉ *nghi* lệch và
treo câu hỏi thay vì xoá.

| Case cũ | Ở đâu | Vì sao chọi |
|---|---|---|
| `PUB-01.5`, `PUB-02.1…14`, `PUB-03.1…4` (19) | `testcases/congkhai/testcase.md` | gửi không cần tài khoản · CAPTCHA · ẩn danh — D-06 C-01/C-02/C-03 bỏ cả ba |
| `INT-04.9` | `testcases/hoso/testcase.md` | kiểm hồ sơ ẩn danh, mà luồng mới không còn ẩn danh (C-03) |
| `INT-04.11` | `testcases/hoso/testcase.md` | coi email là kênh trả kết quả duy nhất; D-06 (TB) đảo lại: kênh bắt buộc là thông báo trong tài khoản |
| `PQ-06.5` | `testcases/phanquyen/testcase.md` | coi đường tắt «Trả kết quả» là lỗ hổng; D-06 A-05 chốt mọi cơ quan **được phép** xử lý ngay |

**Giữ lại dù nghi lệch** (`PUB-04` upload · `PUB-05` cấp mã tra cứu · `PUB-06.3` tra cứu hồ sơ ẩn
danh · `SEC-03`/`SEC-04`): chưa ai xác nhận form cũ `/gui-phan-anh` đã tắt. Xoá sớm thì mất phủ
đúng thứ đang chạy thật → `Q-MTTQ-77`, phải trả lời **trước lượt chạy đầu tiên**.

---

## Bổ sung sau review QA đợt 2 — 2026-08-27

Feedback QA chỉ ra các edge chưa phủ. Thêm 20 TC (`LN_151`…`LN_170`) vào file riêng
`tc-data/bo-sung.js`, nối vào cuối danh sách xuất. **Giữ nguyên `LN_01`…`LN_150`** — không đánh số
lại để khỏi hỏng dẫn chiếu trong blueprint/questions/pending (`K-06`).

```
Bổ sung 27/08                                                      20 TC   LN_151…LN_170
│
├─ A · Số điện thoại (mở rộng UC-01) ............................... 4   LN_151…LN_154
│  └─ [EG]  số 0 đầu bị cắt · dấu trừ/âm · thập phân/1e10 · chuẩn hoá+tiền tố
│           ✓ phần lớn có bất biến chấm được ngay; chỉ chuẩn hoá bám Q-MTTQ-68
│
├─ B · SLA vòng lặp (mở rộng UC-13) ................................ 3   LN_155…LN_157
│  └─ [ST]  A→B→A · lòng vòng nhiều chặng · đã quá hạn rồi chuyển    → Q-MTTQ-78
│
├─ C · Dữ liệu mồ côi .............................................. 3   LN_158…LN_160
│  └─ [EG]  disable cán bộ đang giữ HS · disable đơn vị · phiên cũ sau disable  → Q-MTTQ-79
│           ✓ bất biến: HS không mồ côi hoàn toàn; disable phải cắt phiên
│
├─ D · Xung đột trạng thái ......................................... 2   LN_161…LN_162
│  └─ [EG]  thao tác tay trùng job quá hạn · nộp KQ sát mốc job     → Q-MTTQ-80
│           ⚠ khó tái hiện thủ công — có thể cần Dev env / automation
│
├─ E · Nguồn chân lý .............................................. 2   LN_163…LN_164
│  └─ [EG]  cổng công khai hiển thị bản gốc/biên soạn · bản gốc lưu bất biến  → Q-MTTQ-81
│           ✓ bất biến: bản gốc phải truy được để đối chứng (LN_164)
│
└─ F · Lane security (CỔNG MÔI TRƯỜNG — không chạy UAT) ............ 6   LN_165…LN_170
   └─ [EG]  idempotency API · IDOR/BOLA · stored XSS «Lý do trả lại» ·
            stored XSS nội dung qua API · zip bomb · polyglot
            ⛔ có kỳ vọng bất biến rõ, nhưng KHÔNG chạy trên UAT có dữ liệu công dân thật;
               cần môi trường riêng/ẩn danh + gọi tên lane security trong lượt chạy
```

**Vì sao chọn đo, không chấm** ở B/C/D/E: chính sách nghiệp vụ chưa ai chốt (`K-01`). Mỗi case vẫn
kèm **khối sàn bất biến** chấm được ngay (không 5xx · trạng thái nhất quán · không mất dữ liệu ·
không mồ côi hoàn toàn) — không phải case «mọi kết cục đều chấp nhận được».

**Quan hệ với case cũ** (mở rộng, không trùng): `LN_151`…`LN_154` nối `LN_02`/`LN_03` ·
`LN_155`…`LN_157` nối `LN_136`/`LN_138` · `LN_165` nối `LN_68` (double-click UI → API) ·
`LN_166` nối `LN_75`/`LN_86` (chặn UI → chặn API) · `LN_167`/`LN_168` nối `LN_70` (hiển thị an toàn
→ stored XSS thực thi) · `LN_170` nối `LN_63` (đuôi kép/.svg → polyglot qua magic bytes).
