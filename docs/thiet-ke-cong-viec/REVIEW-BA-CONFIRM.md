# Checklist confirm BA — Portal Lắng nghe dân nói / Khánh Hòa

> **Mục đích:** QA review luồng Figma `hBXv5uM5GD39VrBqqsOVWo` (trọng tâm `312-17`) — liệt kê **mâu thuẫn** và **thiếu sót** để BA chốt trước khi gen TC / dev.  
> **Cách dùng:** BA trả lời cột **Chốt** (Đúng A / Đúng B / Khác: …). Không tự chọn khi chưa chốt (`K-01`).  
> **Nguồn đối chiếu:** `docs/thiet-ke-cong-viec/LUONG-HE-THONG.md` · snapshot `thiet-ke-cong-viec.md`

---

## A. Mâu thuẫn trong design (ưu tiên chốt trước)

| # | Vấn đề | Bên A (Figma) | Bên B (Figma) | Cần BA chốt |
|---|---|---|---|---|
| **C-01** | Gửi kiến nghị có bắt buộc login không? | Luồng `312-17` / `316-1031`: **bắt buộc tài khoản**; chưa login → ép đăng nhập/đăng ký | Form Portal `270-272`: form độc lập, họ tên/SĐT nhập tay, **không** thấy gate login | Phiên bản đúng là bắt buộc login, hay cho gửi ẩn danh / guest? |
| **C-02** | Họ tên / SĐT trên form gửi: khóa hay sửa được? | Luồng: **autofill + không được chỉnh sửa** | Form Portal: input “Nhập họ và tên / Nhập số điện thoại” (sửa được) | Sau login: field nào **readonly**? Guest (nếu có) thì sao? |
| **C-03** | Kênh nhận kết quả | Luồng người dân: **thông báo hệ thống + email** (nếu có) | Màn admin: có nút **“Gửi kết quả qua Zalo”** | Zalo có nằm trong cam kết với người dân không? Bắt buộc / tùy chọn / chỉ nội bộ? |
| **C-04** | “Công khai kết quả” tự động vs toggle | Sơ đồ TH1/TH2: đạt → **“trả kết quả, công khai kết quả”** (như bước mặc định) | Admin kiến nghị: có **“Công khai hồ sơ / Công khai”** (giống toggle chọn) | Công khai là **bắt buộc khi đóng hồ sơ**, hay cán bộ **chọn** từng hồ sơ? Ai được bật/tắt? |
| **C-05** | Hai lớp trạng thái chồng nhau | List Portal: `Mới tiếp nhận / Đang xử lý / Từ chối / Đã trả lời / Đã giải quyết` | Sơ đồ xử lý: `Xử lý ngay / Đạt / Không đạt / Gửi lại / Thu hồi` + note báo cáo: `hoàn thành / chưa hoàn thành / đạt tiến độ / chậm tiến độ` | Map 1–1 thế nào? “Đã trả lời” khác “Đã giải quyết” chỗ nào? Tiến độ báo cáo có phải field riêng không? |
| **C-06** | “Đơn vị đang xử lý” vs UI danh sách | Note `316-992`: đang xử lý **phải thấy đơn vị đang xử lý** | Danh sách `270-2`: cột **Cán bộ xử lý**, filter **Cấp giải quyết** — **không** có cột đơn vị | Cột/filter chuẩn: đơn vị · cán bộ · cả hai? Người dân thấy gì? |
| **C-07** | Cảnh báo quy định trên form | Note `316-992`: **phải có** cảnh báo phía trên form gửi phản ánh | Form `270-272`: **chưa có** khối cảnh báo | Nội dung cảnh báo do ai duyệt? Checkbox “đã đọc” có bắt buộc không? |
| **C-08** | Tiếp nhận 2 lớp ở đầu luồng | TH1/TH2: **Ban DC GS&PBXH MTTQ** tiếp nhận–duyệt–biên soạn **rồi** MTTQ tiếp nhận–phân loại | Trông giống **2 lần tiếp nhận** liên tiếp cùng hệ MTTQ | Ban và MTTQ là **2 vai trò/2 queue** khác nhau, hay 1 bước gọi tên dài? Ai bấm “duyệt” trên hệ thống? |
| **C-09** | Phạm vi sản phẩm trong 1 file | Trang “Lắng nghe dân nói” + Portal cử tri/HĐND | GGOV có **Danh sách đóng góp (tiền)** + tin khẩn / phản ánh hiện trường | GGOV có **cùng hệ kiến nghị** không, hay file Figma gộp nhiều sản phẩm? Scope test wave 1 là gì? |
| **C-10** | Đăng ký OTP rồi gửi không OTP | Đăng ký: OTP SMS 1 lần | Gửi kiến nghị: **không OTP** | Đổi SĐT / quên MK / gửi từ thiết bị lạ có OTP lại không? |

---

## B. Thiếu luồng / thiếu rule (thường có ở web HCC — design chưa nói)

### B1. Phía người dân

| # | Miss | Vì sao cần chốt | Gợi ý câu hỏi cho BA |
|---|---|---|---|
| **M-01** | Quên mật khẩu / đặt lại MK | Chỉ có đăng ký + đăng nhập | Có OTP reset? Khóa tài khoản bao lâu khi sai MK nhiều lần? |
| **M-02** | Đổi SĐT / email / địa chỉ sau đăng ký | Autofill khóa theo profile — đổi profile ảnh hưởng hồ sơ cũ? | Hồ sơ đã gửi giữ snapshot thông tin cũ hay luôn lấy profile mới? |
| **M-03** | Tra cứu **không login** (mã hồ sơ + SĐT) | HCC thường có; design chỉ “quản lý kiến nghị cá nhân” | Có mã tiếp nhận công khai không? Tra cứu guest xem được những field nào (che PII)? |
| **M-04** | Biên nhận / mã hồ sơ ngay sau gửi | Design không có màn “gửi thành công” | Có mã hồ sơ? In/PDF/SMS xác nhận? |
| **M-05** | Sửa / rút / gửi lại kiến nghị | Chỉ có chiều gửi → theo dõi | Trong trạng thái nào được rút? Sửa nội dung? Gửi bổ sung tài liệu? |
| **M-06** | Khiếu nại / không đồng ý kết quả | Có “Không đạt” phía nội bộ, không có phía dân | Người dân phản hồi kết quả được không? Tạo hồ sơ con hay mở lại? |
| **M-07** | Người gửi hộ / ủy quyền | Form cá nhân; tiếp công dân có “Đông người” | Kiến nghị có gửi hộ không? Giấy ủy quyền? |
| **M-08** | Chọn **cấp gửi** (xã vs tỉnh) trên UI | Có TH1/TH2 nhưng form Portal **không** thấy chọn cấp / đơn vị nhận | Người dân chọn cấp, chọn xã, hay hệ thống tự định tuyến theo địa chỉ? |
| **M-09** | Phân loại **lĩnh vực** kiến nghị | Form chỉ có nội dung tự do | Có danh mục lĩnh vực (đất đai, môi trường…)? Bắt buộc? |
| **M-10** | Thông báo khi **chuyển đơn vị** | Sơ đồ có chuyển xã/tỉnh rất nhiều | Dân có nhận TB mỗi lần chuyển? Nội dung TB gồm đơn vị mới? |
| **M-11** | Timeline lịch sử xử lý cho dân | Chi tiết kết quả gần như chỉ “kết quả cuối” | Dân thấy được các mốc chuyển/đánh giá không, hay chỉ kết quả cuối + trạng thái? |
| **M-12** | Email trống | Email optional nhưng là kênh nhận KQ | Không có email → chỉ TB in-app? App/web nào? |
| **M-13** | Đính kèm: loại file / virus / tên file | Chỉ “tối đa 20MB tổng” | Whitelist đuôi file? Số file tối đa? Video bao lâu? Quá 20MB báo lỗi thế nào? |
| **M-14** | Bản nháp form | Không có | Có lưu nháp khi login không? |
| **M-15** | Đăng ký: tuổi / CCCD / eKYC | Chỉ OTP SMS + họ tên + SĐT | Có ràng buộc CCCD/VNeID không? Dưới 18 gửi được không? |

### B2. Phía cơ quan / xử lý

| # | Miss | Vì sao cần chốt | Gợi ý câu hỏi cho BA |
|---|---|---|---|
| **M-16** | **SLA / thời hạn** xử lý | Note có “đạt tiến độ / chậm tiến độ” nhưng **không** có số ngày | Ai cấu hình hạn? Tính từ tiếp nhận hay từ phân loại? Gia hạn? |
| **M-17** | **Từ chối** hồ sơ | Có trong list trạng thái, **không** có trên sơ đồ TH1/TH2 | Từ chối ở bước nào? Lý do bắt buộc? Dân nhận gì? Có gửi lại được không? |
| **M-18** | Vai trò / queue theo đơn vị | Nhiều cơ quan trên sơ đồ; admin UI chỉ “cán bộ xử lý” | Mỗi đơn vị một queue? Ai được phân loại / chuyển / đánh giá / đóng? |
| **M-19** | Đơn vị hỗ trợ vs đơn vị chủ trì | “Có thể thêm đơn vị hỗ trợ” | Ai đóng hồ sơ? Kết quả lấy của chủ trì? Công khai ghi tên đơn vị nào? |
| **M-20** | Đánh giá “Không đạt” — vòng lặp tối đa | Có thu hồi / gửi lại | Giới hạn số lần? Sau N lần escalate lên đâu? |
| **M-21** | Chuyển sai địa bàn / ngoài thẩm quyền | Có nút chuyển nhưng không có rule | Bắt buộc chọn lý do chuyển? Đơn vị nhận được từ chối tiếp nhận ngược? |
| **M-22** | “Biên soạn” của Ban MTTQ | Bước duyệt–biên soạn trước phân loại | Biên soạn = sửa nội dung dân gửi? Dân có thấy bản biên soạn không? |
| **M-23** | Công khai — mức ẩn danh | Có công khai kết quả | Che tên/SĐT/địa chỉ chi tiết? Ai quyết mức công khai? |
| **M-24** | Đồng bộ 3 loại hồ sơ | Kiến nghị · tiếp công dân · hỏi đại biểu cùng pattern admin | Có chuyển loại hồ sơ chéo không (vd kiến nghị → hẹn tiếp)? |
| **M-25** | Phân quyền CMS vs xử lý hồ sơ | Frame quản trị tách tin bài / hỏi đáp | Role admin nội dung có đụng hồ sơ kiến nghị không? |
| **M-26** | Audit log | HCC / cơ quan nhà nước thường cần | Log chuyển trạng thái, ai xem, lưu bao lâu? (design im lặng) |

### B3. Kênh & nền tảng

| # | Miss | Vì sao cần chốt | Gợi ý câu hỏi cho BA |
|---|---|---|---|
| **M-27** | Web vs Mobile parity | Yêu cầu mobile liệt kê subset; Portal có tiếp công dân / hỏi ĐB | Mobile wave 1 chỉ kiến nghị, hay đủ 3 form? |
| **M-28** | Tin khẩn / phản ánh hiện trường (GGOV) | Xuất hiện khi có tin khẩn | Có phải cùng module kiến nghị? Luồng xử lý riêng? |
| **M-29** | “Gửi kết quả qua Zalo” thất bại | Có nút, không có luồng lỗi | Fail Zalo → vẫn Lưu được? Retry? Log? |
| **M-30** | Thông báo hệ thống ở đâu | Luồng nhắc TB hệ thống | Chuông trên Portal? App? SMS fallback? |

---

## C. Điểm mơ hồ trên sơ đồ TH1/TH2 (dễ gen TC sai)

| # | Điểm mơ hồ | Cần BA làm rõ |
|---|---|---|
| **A-01** | Người dân “gửi cho cấp xã/tỉnh” — **entry UI** chưa vẽ | Field chọn cấp/đơn vị nhận trên form cuối cùng là gì |
| **A-02** | Sau Ban MTTQ: sang MTTQ / HĐND / UBND — **ai quyết định nhánh** | Rule phân loại tự động theo lĩnh vực, hay cán bộ chọn tay |
| **A-03** | “Xử lý ngay” song song với “gửi đánh giá cấp trên” | Trường hợp nào **không** cần đánh giá tỉnh |
| **A-04** | HĐND xã vừa “phân loại” vừa “xử lý” | HĐND có queue xử lý riêng hay chỉ điều phối |
| **A-05** | UBND tỉnh: tự xử lý **hoặc** giao Sở | Tiêu chí giao Sở vs giữ lại |
| **A-06** | Chuyển xuống xã từ tỉnh rồi “tiếp tục theo luồng TH1” | Hồ sơ giữ mã cũ hay sinh mã mới? Lịch sử tỉnh còn không |
| **A-07** | Chuyển xã khác / lên tỉnh — **trạng thái Portal** lúc chuyển | Vẫn “Đang xử lý” hay trạng thái trung gian “Đã chuyển” |
| **A-08** | Text sơ đồ lỗi chính tả lặp (“HĐND tỉnh tỉnh”, “UBND tỉnh tỉnh”) | Chỉ lỗi nhãn hay có entity thứ 2 |

---

## D. Thứ tự đề xuất họp BA (45–60 phút)

1. **Scope sản phẩm:** C-09, M-27, M-28  
2. **Cổng người dân (login/form):** C-01, C-02, C-07, C-10, M-03, M-04, M-08  
3. **Trạng thái & công khai:** C-04, C-05, C-06, M-17, M-23  
4. **Luồng nội bộ cơ quan:** C-08, A-01→A-07, M-16, M-18, M-19, M-20  
5. **Kênh thông báo:** C-03, M-10, M-12, M-29, M-30  
6. **Phần còn lại** theo độ ưu tiên wave test  

---

## E. Template trả lời nhanh (copy cho BA)

```
C-01: 
C-02: 
C-03: 
C-04: 
C-05: 
C-06: 
C-07: 
C-08: 
C-09: 
C-10: 

M-01 → M-15 (dân): chỉ trả những mục trong scope wave 1
M-16 → M-26 (cơ quan):
M-27 → M-30 (kênh):
A-01 → A-08:
```

---

*Review QA · căn cứ Figma snapshot 2026-08-26 · không suy diễn quy định pháp lý ngoài design.*
