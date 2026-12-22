# FN2 tạo mặt + restore + lọc lớp

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `d5d0c2f` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-21T05:46:29.516Z
- **Tài khoản:** adm***
- **Run ID:** `fn-final-2026-12-21T05-46-28`
- **Ghi chú:** tạo mặt FN2, restore, lọc lớp



```json
{
  "error": null,
  "steps": {
    "B21a": {
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\B21-truoc.png"
    },
    "B21": {
      "filled": "Lớp học của Trang",
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO Lịch sử điểm danh Điểm danh theo buổi Hoạt động thiết bị Báo cáo đã lưu Lập lịch báo cáo KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 2/2 đang kết nối Đang nhận 12 ***@*** BÁO CÁO Lịch sử điểm danh Nhật ký nhận diện tại thiết bị của trường. Đang nhận điểm danh Xuất báo cáo Tổng học sinh 2 Có khuôn mặt 0 Đã điểm danh 44 Bộ lọc Kết quả Ca Mã học sinh Họ tên Ca Buổi Kết quả Sự kiện Phương thức Hướng Thời gian Lớp Trường Thiết bị Năm sinh + 13 ... Tìm kiếm Xóa lọc MÃ HỌC SINH HỌ TÊN CA BUỔI KẾT QUẢ SỰ KIỆN PHƯƠNG THỨC HƯỚNG THỜI GIAN LỚP TRƯỜNG THIẾT BỊ NĂM SINH Mã học sinh Họ tên Ca Buổi Kết quả Sự kiện Phương thức Hướng Thời gian Lớp Trường Thiết bị Năm sinh CK31234692 QA-AUTOTEST-CK-HS-SATCK_",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\B21-sau.png"
    },
    "HS": {
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 2/2 đang kết nối Đang nhận 12 ***@*** HỌC SINH Học sinh Khai báo khuôn mặt. Ảnh chỉ hiện khi có quyền xem. Thêm mới Xuất Excel Nhập Excel Nhận diện thử Tổng 3 Có khuôn mặt 0 Chưa có 3 Bộ lọc Tất cả lớp Tất cả khuôn mặt Tất cả trạng thái Mã học sinh Họ tên PIN trên máy Họ tên trên máy Thẻ trên máy Năm sinh Lớp Khuôn mặt Trạng thái Máy đồng bộ Mã CSDLN Cập nhật + 12 ... Tìm kiếm Xóa lọc MÃ HỌC SINH HỌ TÊN PIN TRÊN MÁY HỌ TÊN TRÊN MÁY THẺ TRÊN MÁY NĂM SINH LỚP KHUÔN MẶT TRẠNG THÁI MÁY ĐỒNG BỘ MÃ CSDLN CẬP NHẬT Mã học sinh Họ tên PIN trên máy Họ tên ",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\HS.png"
    },
    "FACECROP": {
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\FACE-crop.png"
    },
    "FACELUU": {
      "modalOpen": false,
      "toast": "Đã lưu. Ảnh sẽ đồng bộ xuống thiết bị của trường.\nKhuôn mặt này trùng với học sinh đã đăng ký ở trường khác. Bản ghi vẫn được lưu.",
      "api": [
        {
          "method": "POST",
          "status": 200,
          "url": "https://attendance-api.ddns.net/api/app/student-face/enroll",
          "body": "{\"duplicateWarning\":\"Khuôn mặt này trùng với học sinh đã đăng ký ở trường khác. Bản ghi vẫn được lưu.\",\"liveness\":0}"
        },
        {
          "method": "GET",
          "status": 200,
          "url": "https://attendance-api.ddns.net/api/app/student/kpi",
          "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
        },
        {
          "method": "GET",
          "status": 200,
          "url": "https://attendance-api.ddns.net/api/app/student",
          "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
        }
      ],
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\FACE-luu.png"
    },
    "FACE": {
      "row": "\tFN2HS31988495\tQA-AUTOTEST-FN2-HS-1797831988495\t2004\t—\t—\t2015\tKhối học của Trang — Lớp học của Trang\tCó\tHoạt động\tTất cả máy\t—\t21/12/2026 12:46:52\t",
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 2/2 đang kết nối Đang nhận 12 ***@*** HỌC SINH Học sinh Khai báo khuôn mặt. Ảnh chỉ hiện khi có quyền xem. Thêm mới Xuất Excel Nhập Excel Nhận diện thử Tổng 3 Có khuôn mặt 1 Chưa có 2 Bộ lọc Tất cả lớp Tất cả khuôn mặt Tất cả trạng thái Mã học sinh Họ tên PIN trên máy Họ tên trên máy Thẻ trên máy Năm sinh Lớp Khuôn mặt Trạng thái Máy đồng bộ Mã CSDLN Cập nhật + 12 ... Tìm kiếm Xóa lọc MÃ HỌC SINH HỌ TÊN PIN TRÊN MÁY HỌ TÊN TRÊN MÁY THẺ TRÊN MÁY NĂM SINH LỚP KHUÔN MẶT TRẠNG THÁI MÁY ĐỒNG BỘ MÃ CSDLN CẬP NHẬT Mã học sinh Họ tên PIN trên máy Họ tên ",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\FACE.png"
    },
    "BK": {
      "bytes": 34439,
      "files": [
        "faces\\FN2HS31988495.jpg",
        "manifest.json"
      ],
      "hasHs": true,
      "manifest": "{\"students\":[{\"schoolCode\":\"00000000\",\"studentCode\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"className\":\"L\\u1EDBp h\\u1ECDc c\\u1EE7a Trang\",\"file\":\"faces/FN2HS31988495.jpg\"}]}",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\BK.png"
    },
    "RESTORE1": {
      "files": [],
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 2/2 đang kết nối Đang nhận 12 ***@*** HỌC SINH Sao lưu, khôi phục Tải ảnh khuôn mặt về máy, khôi phục từ file, hoặc nhập hàng loạt theo mã. Sao lưu File nén gồm ảnh khuôn mặt hiện dùng của học sinh thuộc Trường học của Trang, kèm danh sách mã trường, mã học sinh và lớp. Tải bản sao lưu Khôi phục Chọn file sao lưu đã tải trước đó. Học sinh được ghép theo mã trường và mã học sinh; ảnh khôi phục sẽ được đồng bộ lại xuống thiết bị. Chọn file khôi phục Đã khôi phục 1/1 học sinh Nhập ảnh hàng loạt Chọn thư mục, nhiều ảnh, hoặc một file nén (.zip). Tên ",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\RESTORE-1.png"
    },
    "RESTORE2": {
      "toast": "",
      "text": "Điểm danh thông minh Điểm danh nhà trường TỔNG QUAN DANH MỤC NHÀ TRƯỜNG HỌC SINH Học sinh 0% Nghỉ phép, bỏ tiết Thẻ RFID Định danh chưa ánh xạ Giám sát nhập dữ liệu Sao lưu, khôi phục GIÁO VIÊN/ NHÂN VIÊN THIẾT BỊ GIÁM SÁT BÁO CÁO KẾT NỐI VÀ ĐỒNG BỘ QUẢN TRỊ TRỢ GIÚP Phiên bản v1.1.2.2 UTC+07:00 Phạm vi trường học 00000000 - Trường học của Trang 2/2 đang kết nối Đang nhận 12 ***@*** HỌC SINH Sao lưu, khôi phục Tải ảnh khuôn mặt về máy, khôi phục từ file, hoặc nhập hàng loạt theo mã. Sao lưu File nén gồm ảnh khuôn mặt hiện dùng của học sinh thuộc Trường học của Trang, kèm danh sách mã trường, mã học sinh và lớp. Tải bản sao lưu Khôi phục Chọn file sao lưu đã tải trước đó. Học sinh được ghép theo mã trường và mã học sinh; ảnh khôi phục sẽ được đồng bộ lại xuống thiết bị. Chọn file khôi phục Đã khôi phục 1/1 học sinh Nhập ảnh hàng loạt Chọn thư mục, nhiều ảnh, hoặc một file nén (.zip). Tên ",
      "api": [
        {
          "method": "POST",
          "status": 200,
          "url": "https://attendance-api.ddns.net/api/app/face-archive/import",
          "body": "{\"total\":1,\"restored\":1,\"failed\":0,\"errors\":[]}"
        }
      ],
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\RESTORE-2.png"
    },
    "AFTER": {
      "row": "\tFN2HS31988495\tQA-AUTOTEST-FN2-HS-1797831988495\t2004\t—\t—\t2015\tKhối học của Trang — Lớp học của Trang\tCó\tHoạt động\tTất cả máy\t—\t21/12/2026 12:46:52\t",
      "shot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\HS-sau-restore.png"
    }
  },
  "cleanup": {
    "hsRemain": 0,
    "hsShot": "C:\\Users\\qctec\\Downloads\\QC\\projects\\SmartAttend\\results\\fn-final-2026-12-21T05-46-28\\evidence\\SWEEP-hs.png"
  },
  "api": [
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":2,\"withFace\":0,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":2,\"items\":[{\"code\":\"HS31195213\",\"fullName\":\"[HS]\",\"birthYear\":null,\"className\":\"Lớp học của Trang\",\"externalCode\":\"111\",\"vnEduCode\":null,\"hasFace\":false,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d616dd3\",\"classRoomId\""
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/next-code",
      "body": "{\"code\":\"HS90693083\"}"
    },
    {
      "method": "POST",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":false,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d616dd3\",\"classRoomId\":\"3a2"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":0,\"withoutFace\":3}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":3,\"items\":[{\"code\":\"HS31195213\",\"fullName\":\"[HS]\",\"birthYear\":null,\"className\":\"Lớp học của Trang\",\"externalCode\":\"111\",\"vnEduCode\":null,\"hasFace\":false,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d616dd3\",\"classRoomId\""
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":3,\"items\":[{\"code\":\"HS31195213\",\"fullName\":\"[HS]\",\"birthYear\":null,\"className\":\"Lớp học của Trang\",\"externalCode\":\"111\",\"vnEduCode\":null,\"hasFace\":false,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d616dd3\",\"classRoomId\""
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":0,\"withoutFace\":3}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":0,\"withoutFace\":3}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":false,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d6"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":false,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d6"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":0,\"withoutFace\":3}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":0,\"withoutFace\":3}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":false,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d6"
    },
    {
      "method": "POST",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll",
      "body": "{\"duplicateWarning\":\"Khuôn mặt này trùng với học sinh đã đăng ký ở trường khác. Bản ghi vẫn được lưu.\",\"liveness\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/face-archive/export",
      "body": "\"UEsDBBQAAAAIAO1llV0ha+z0/4QAAOCFAAAXAAAAZmFjZXMvRk4ySFMzMTk4ODQ5NS5qcGeUu1Nwpl/UPfjEtm3b5hujY9vp2HY6tm3btp2OO0nHTjp2uoOp3/+bqW9u5mJW7Tq1am2eXef2fK1/7QGoclKyUgAYGACAAWAA8HUAti4LAhkpqypJySpI/o9jEgAAAJIVAOwd3FxUpcVJtXV0SWH2/ifjP5iYuToB/98AA4D"
    },
    {
      "method": "POST",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/face-archive/import",
      "body": "{\"total\":1,\"restored\":1,\"failed\":0,\"errors\":[]}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":3,\"withFace\":1,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":1,\"items\":[{\"code\":\"FN2HS31988495\",\"fullName\":\"QA-AUTOTEST-FN2-HS-1797831988495\",\"birthYear\":2015,\"className\":\"Lớp học của Trang\",\"externalCode\":null,\"vnEduCode\":null,\"hasFace\":true,\"schoolId\":\"3a25953f-5b42-ccd9-4f9a-674b3d61"
    },
    {
      "method": "POST",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/clear-students",
      "body": "{\"updated\":1,\"skipped\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":0,\"items\":[]}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":2,\"withFace\":0,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":0,\"items\":[]}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":2,\"withFace\":0,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":2,\"withFace\":0,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":0,\"items\":[]}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":0,\"items\":[]}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":2,\"withFace\":0,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student-face/enroll-policy",
      "body": "{\"livenessThreshold\":0}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student/kpi",
      "body": "{\"total\":2,\"withFace\":0,\"withoutFace\":2}"
    },
    {
      "method": "GET",
      "status": 200,
      "url": "https://attendance-api.ddns.net/api/app/student",
      "body": "{\"totalCount\":0,\"items\":[]}"
    }
  ]
}
```
