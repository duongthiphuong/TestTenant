# Charter Exploratory — MyMeeting API `/api/v2`

Ngày sinh: 2026-08-20 · từ blueprint `blueprint_mymeeting-api_20260820.md`

Charter **không thay thế** 159 test case có cấu trúc. Nó bù đúng chỗ EP/BVA/DT/ST không với tới:
tương tác ngoài kịch bản, và những thứ không ai nghĩ ra lúc viết spec — mà bản spec này thì thiếu
rất nhiều (không mã lỗi, không ràng buộc, không trường bắt buộc).

Sản phẩm mỗi phiên là **session sheet**, không phải PASS/FAIL.

---

## CHARTER ET-01 · Ánh xạ và idempotency giữa hai hệ

```
Khám phá:      POST /api/v2/sessions và trường external_meeting_id — điểm nối duy nhất
               giữa hệ Họp không giấy của khách và MyMeeting
Bằng:          Postman (thư mục 04) · tài khoản user_QC · Postman Runner để gọi song song ·
               GET /sessions?external_meeting_id= để đối chiếu sau mỗi lần gọi
Để phát hiện:  các đường sinh ra phiên trùng — thứ khiến một cuộc họp bên khách hoá thành
               hai phiên bên mình, và transcript gắn nhầm chỗ
               · gọi song song · gọi lại sau khi phiên đã bắt đầu ghi âm
               · id chỉ khác nhau hoa/thường · id có khoảng trắng thừa ở đầu/cuối
               · id rất dài · id trùng nhưng khác tenant
Timebox:       45 phút
Không đụng:    phiên của tenant khác · không xoá phiên không do QA tạo
               ⛔ CHƯA CHẠY tới khi chốt Q-MYM-02 (được mutate không)
```

## CHARTER ET-02 · Phiên trực tuyến qua SignalR — dò đường vào

```
Khám phá:      phần "trực tuyến" thật sự: kết nối SignalR ở https://mymeeting.vn:8443,
               cơ chế audio-active-client, và trường host_client_id trong SessionDto
Bằng:          trình duyệt + DevTools (tab WS) · mở 2 tab cùng một phiên ·
               config.json khai signalrNotificationBaseUrl
Để phát hiện:  ĐƯỜNG VÀO trước đã — hiện chưa biết test phần này bằng cách nào.
               Cụ thể cần trả lời: gọi hàm nào để giành quyền stream · nhường quyền ra sao ·
               client thứ hai vào thì thấy gì · rớt mạng giữa chừng thì phiên đi về đâu
Timebox:       60 phút
Không đụng:    không phát audio thật của người khác vào phiên
Ghi chú:       ĐÂY LÀ KHOẢNG TRẮNG LỚN NHẤT của đợt test. Bề mặt đối tác chỉ có 3 endpoint REST
               cho phiên; toàn bộ phần điều khiển thời gian thực nằm ngoài Postman (Q-MYM-14).
               Phiên này nhằm biến khoảng trắng đó thành một danh sách việc làm được.
```

## CHARTER ET-03 · templateSystemPrompt và ranh giới của prompt

```
Khám phá:      trường templateSystemPrompt trong POST /processing/file — chỗ người gọi API
               truyền thẳng prompt hệ thống vào AI
Bằng:          bộ audio ngắn trong Audio_data_test · nhiều biến thể prompt ·
               GET /summary/tasks/{taskId}/structured-brief để đọc kết quả
Để phát hiện:  prompt của người gọi ghi đè được tới đâu
               · in ra được hướng dẫn hệ thống nội bộ không
               · lộ tên mô hình, cấu hình, hay nội dung cuộc họp KHÁC không
               · ép AI bỏ qua nội dung thật và bịa biên bản được không
               · chuỗi rất dài làm hỏng bước tóm tắt không
Timebox:       45 phút
Không đụng:    không dùng nội dung cuộc họp thật của khách làm ví dụ trong báo cáo
Ghi chú:       nếu lộ được prompt hệ thống thì dừng phiên, chuyển ngay sang cổng QA (H-02) —
               đây là đường API dành cho ĐỐI TÁC, không phải nội bộ
```

## CHARTER ET-04 · Cách ly dữ liệu giữa hai tenant

```
Khám phá:      mọi đường mà một tenant có thể chạm vào dữ liệu tenant khác
Bằng:          hai tài khoản ở hai tenant khác nhau ·
               các trường nhận id: taskId · sessionId · templateId · speakerId · sampleId ·
               file id trong api/files/{id}/public-download
Để phát hiện:  chỗ hệ chỉ kiểm "id có tồn tại" mà quên kiểm "id có thuộc tenant này"
               · đọc chéo · GÁN chéo (gán người nói của tenant khác vào task của mình)
               · tải audio mẫu giọng của tenant khác
               · task-board có scope="tenant" và tenant_options — xem đổi scope được tới đâu
Timebox:       45 phút
Không đụng:    ⛔ CHẶN — chưa có tài khoản tenant thứ hai (Q-MYM-06). Phiên này CHƯA CHẠY ĐƯỢC.
               Khi có: chỉ ĐỌC, tuyệt đối không sửa/xoá dữ liệu tenant khác.
Ghi chú:       dữ liệu ở đây là tên cuộc họp, giọng nói và tên người thật của khách hàng khác.
               Rò rỉ chéo ở đây không phải lỗi kỹ thuật thông thường — báo ngay, không chờ hết batch.
```

---

## Session sheet — mẫu để tester điền

```
### Session ET-0_ — <ngày>, <thời lượng thực tế>

Dấu vân tay:  URL đã bắn vào · phiên bản/commit · thời điểm · tài khoản (alias) · phiên bản model ASR

Đã đi qua:    <mô tả ngắn những gì đã thử>

BUG:          <mỗi lỗi 1 dòng, có bước tái hiện>

ISSUE:        <vấn đề cản trở phiên: môi trường, dữ liệu, quyền>

QUESTION:     <câu hỏi cho PO/BA/Dev — chuyển sang projects/MyMeeting/pending/README.md>

TC ĐỀ XUẤT:   <phát hiện đáng giá nên chuyển thành TC chính thức trong bộ MM_API>

Charter tiếp: <hướng đáng đào sâu tiếp>
```
