# Charter Exploratory — «Lắng nghe dân nói» (SBTM)

Sáu phiên thăm dò bù cho chỗ `EP`/`BVA`/`DT`/`ST` không với tới: hành vi UI chưa ai mô tả, tổ hợp
thao tác không liệt kê hết được, và những chỗ **spec im lặng** nên không viết được kỳ vọng cứng.

**Sản phẩm của một phiên là session sheet, không phải `Passed`/`Failed`.** Muốn ghi kết quả chấm
được thì chuyển phát hiện thành TC chính thức (mục `TC ĐỀ XUẤT`), chạy lại theo TC đó.

**Luật chung cho cả sáu phiên:**

- Màn hình chưa build (design sửa 25/08) → ghi `ISSUE`, **không** ghi BUG (`E-04`)
- Mọi dữ liệu tạo ra mang tiền tố `QA-AUTOTEST`, dọn ngay cuối phiên, tick cờ «hiển thị đã
  xoá/thu hồi» + Lọc rồi mới kết luận sạch (`D-01`/`D-02`)
- Không đụng dữ liệu hồ sơ thật của người dân, không thao tác trên tài khoản ngoài danh sách alias
- Số điện thoại / mật khẩu / email đi qua alias, tra `account.md` — không chép giá trị thật vào
  session sheet (`D-04`)

---

```
CHARTER ET-01
  Khám phá:      form đăng ký tài khoản người dân và bước xác minh OTP SMS
  Bằng:          2 số điện thoại nhận được SMS thật (sdt_test_1, sdt_test_2) ·
                 DevTools tab Network · đồng hồ bấm giờ
  Để phát hiện:  kênh dò tài khoản (thông báo cho biết số nào đã đăng ký) ·
                 đường tắt bỏ qua bước OTP · hành vi khi bỏ dở giữa chừng rồi quay lại ·
                 giới hạn gửi lại OTP (chưa ai định nghĩa — Q-MTTQ-67)
  Timebox:       60 phút
  Không đụng:    số điện thoại của người dân thật; không gửi quá 20 SMS trong phiên
                 (chi phí thật và có thể chạm rate limit nhà mạng)
```

```
CHARTER ET-02
  Khám phá:      form gửi kiến nghị sau khi đã đăng nhập, đặc biệt phần đính kèm tệp
  Bằng:          tài khoản dan_A · bộ tệp thăm dò trong shared/ (whitelist, đuôi kép,
                 0 byte, tệp lớn, tên tiếng Việt có dấu) · DevTools
  Để phát hiện:  ngưỡng dung lượng thật trên form MỚI (Q-MTTQ-69) và ngưỡng đó có được
                 kiểm ở server không · trường tự điền từ hồ sơ cá nhân có khoá sửa thật
                 không · nội dung dài bị cắt âm thầm · hành vi khi mất mạng giữa chừng
  Timebox:       90 phút
  Không đụng:    không đẩy tệp > 50MB lên UAT dùng chung khi chưa được đồng ý —
                 case tải nặng phải xin phép riêng
```

```
CHARTER ET-03
  Khám phá:      cổng tiếp nhận hai lớp — hàng đợi của Ban và hàng đợi của MTTQ
  Bằng:          ban_xa · mttq_xa · ban_tinh · mttq_tinh · 1 hồ sơ fixture mỗi cấp
  Để phát hiện:  hồ sơ lọt vào cả hai hàng đợi cùng lúc · Ban biên soạn xong mà MTTQ
                 vẫn thấy bản gốc · cấp tỉnh có thật sự đi qua hai lớp như cấp xã không
                 (Figma chỉ vẽ rõ cấp xã) · mất hồ sơ khi Ban thao tác dở dang
  Timebox:       90 phút
  Không đụng:    hồ sơ không mang tiền tố QA-AUTOTEST
```

```
CHARTER ET-04
  Khám phá:      vòng đánh giá Đạt / Không đạt và đường hồ sơ bị trả lại
  Bằng:          hdnd_xa · ubnd_xa · mttq_xa · 1 hồ sơ fixture đi được tới bước đánh giá
  Để phát hiện:  từ «thu hồi» còn sót trên UI (D-06 M-20 đổi thành «bị trả lại») ·
                 trả lại vòng thứ 5, thứ 10 có bị chặn không (D-06 nói KHÔNG giới hạn) ·
                 mốc SLA sau mỗi vòng (Q-MTTQ-72) · hai cán bộ thao tác đồng thời
                 (Q-MTTQ-73) · lịch sử có ghi đủ từng vòng không
  Timebox:       60 phút
  Không đụng:    không sửa cấu hình SLA giữa phiên — đổi cấu hình làm hỏng phép đo của
                 UC-13; muốn đo SLA thì chạy phiên riêng và khôi phục cấu hình sau đó
```

```
CHARTER ET-05
  Khám phá:      nhãn trạng thái khi chuyển hồ sơ — ngang cấp và giữa hai cấp
  Bằng:          hai tài khoản cùng cấp khác địa bàn · một cặp xã–tỉnh · DevTools
  Để phát hiện:  nhãn lộ mã nội bộ (B1…B10, CENTRAL_FOLLOWING, tên enum) ·
                 chuyển tỉnh → xã có đổi mã hồ sơ không (D-06 A-06 nói KHÔNG đổi) ·
                 nhãn chuyển ngang cấp có hiện tên xã tiếp nhận không (A-07) ·
                 đơn vị đã chuyển đi còn xem được vòng đời tới đâu (R-01 / M-18 còn treo)
  Timebox:       60 phút
  Không đụng:    không chuyển hồ sơ thật sang địa bàn khác — sai địa bàn trên hồ sơ thật
                 là việc phải có người sửa tay
```

```
CHARTER ET-06
  Khám phá:      trang công khai sau khi hồ sơ có kết quả
  Bằng:          cửa sổ ẩn danh (KHÔNG đăng nhập) · DevTools tab Network ·
                 1 hồ sơ fixture đã công khai + 1 hồ sơ chưa công khai
  Để phát hiện:  rò rỉ ở lớp HTML source và payload API mà lớp hiển thị đã che ·
                 thông tin cá nhân người gửi lộ ra trang công khai (luồng mới bỏ ẩn danh
                 nên mọi hồ sơ đều gắn danh tính — rủi ro này TĂNG so với hệ cũ) ·
                 ghi chú nội bộ, tên cán bộ, tệp không đánh dấu công khai · nội dung kết
                 quả lộ trước khi được duyệt công khai
  Timebox:       90 phút
  Không đụng:    không dò mã hàng loạt trên trang tra cứu trong phiên này —
                 đó là lane security, phải được gọi tên riêng trong chính lượt yêu cầu
```

---

## Session sheet — khung trống, tester điền khi chạy

Chép khối dưới cho **mỗi phiên**, điền tại chỗ. Phiên không có dòng nào ở `BUG`/`ISSUE`/`QUESTION`
thì ghi `— không có`, đừng để trống: trống đọc như «chưa chạy».

```
### Session ET-0x — <ngày>, <thời lượng thực tế>

Dấu vân tay môi trường (E-02, bắt buộc):
  URL đã bắn vào:   <URL thật, không phải URL dự kiến>
  Phiên bản/commit: <…>
  Thời điểm:        <…>
  Tài khoản (alias):<…>

Đã đi qua:    <mô tả ngắn những gì đã thử — kể cả hướng thử rồi bỏ>
BUG:          <mỗi lỗi 1 dòng, kèm bước tái hiện + đường dẫn ảnh/trace>
ISSUE:        <vấn đề cản trở phiên: chưa build, thiếu tài khoản, thiếu dữ liệu, quyền>
QUESTION:     <câu hỏi cho BA/Dev — đẩy tiếp sang pending/README.md, xin mã Q-MTTQ mới>
TC ĐỀ XUẤT:   <phát hiện đáng giá nên thành TC chính thức — ghi rõ thuộc UC nào>
Charter tiếp: <hướng đáng đào sâu>
Dọn dẹp:      <đã dọn gì · đã tick cờ hiển thị đã xoá/thu hồi + Lọc chưa · CLEANUP_FAILED nếu có>
```

> **BUG ở đây chưa phải bug.** `H-02`: FAIL và phát hiện trong phiên ET đều phải qua
> `analyze-failure` rồi QA xác nhận mới log ticket. Tester **không tự tạo bug ticket**.
