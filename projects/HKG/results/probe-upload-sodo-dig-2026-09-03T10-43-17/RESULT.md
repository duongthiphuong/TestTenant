# Probe upload sơ đồ dig — 2026-09-03T10-43-17

Room: PH-BTV-101 · file: QA-AUTOTEST-sodo-2026-09-03T10-43-17.jpg · clientBytes: 17927

## Verdict
Có finding — xem findings[]

## Findings
- **UPLOAD_NOT_PERSISTED** (HIGH): UploadTemp OK nhưng sau Lưu + mở lại không thấy tên file QA-AUTOTEST


## Upload API
```json
{
  "uploadRes": [
    {
      "status": 200,
      "method": "POST",
      "url": "https://hopkhonggiay.ddns.net/api/MeetingRooms/UploadFileTemp",
      "body": "{\"imageId\":\"117d27c7-01de-40ff-a008-0da791433acb\",\"meetingRoomId\":null,\"displayName\":\"QA-AUTOTEST-sodo-2026-09-03T10-43-17.jpg\",\"url\":\"MeetingRoomTemp/117d27c7-01de-40ff-a008-0da791433acb\",\"blobContext\":\"MeetingRoom\",\"blob\":\"MeetingRoom\",\"size\":17,\"fileExtension\":\".jpg\",\"topicId\":\"117d27c7-01de-40ff-a008-0da791433acb\",\"clientId\":\"117d27c7-01de-40ff-a008-0da791433acb\",\"lastModificationTime\":null,\"lastModifierId\":null,\"creationTime\":\"0001-01-01T00:00:00\",\"creatorId\":null,\"id\":\"3a23790a-d3f8-56d2-d89a-e17bb7a60b9a\"}"
    }
  ],
  "saveFileRes": [
    {
      "status": 200,
      "body": "[{\"imageId\":\"117d27c7-01de-40ff-a008-0da791433acb\",\"meetingRoomId\":null,\"displayName\":\"QA-AUTOTEST-sodo-2026-09-03T10-43-17.jpg\",\"url\":\"MeetingRoomTemp/117d27c7-01de-40ff-a008-0da791433acb\",\"blobContext\":\"MeetingRoom\",\"blob\":\"MeetingRoom\",\"size\":17,\"fileExtension\":\".jpg\",\"topicId\":\"117d27c7-01de-40ff-a008-0da791433acb\",\"clientId\":\"3a23790a-d3f8-56d2-d89a-e17bb7a60b9a\",\"lastModificationTime\":null,\"lastModifierId\":null,\"creationTime\":\"0001-01-01T00:00:00\",\"creatorId\":null,\"id\":\"3a23790a-d3f8-56d2-"
    }
  ],
  "docBytes": [
    {
      "status": 200,
      "body": "[image image/jpeg len≈17927]"
    }
  ],
  "parsed": {
    "imageId": "117d27c7-01de-40ff-a008-0da791433acb",
    "meetingRoomId": null,
    "displayName": "QA-AUTOTEST-sodo-2026-09-03T10-43-17.jpg",
    "url": "MeetingRoomTemp/117d27c7-01de-40ff-a008-0da791433acb",
    "blobContext": "MeetingRoom",
    "blob": "MeetingRoom",
    "size": 17,
    "fileExtension": ".jpg",
    "topicId": "117d27c7-01de-40ff-a008-0da791433acb",
    "clientId": "117d27c7-01de-40ff-a008-0da791433acb",
    "lastModificationTime": null,
    "lastModifierId": null,
    "creationTime": "0001-01-01T00:00:00",
    "creatorId": null,
    "id": "3a23790a-d3f8-56d2-d89a-e17bb7a60b9a"
  },
  "sizeField": 17,
  "sizeIsZero": false,
  "clientBytes": 17927
}
```

## Preview after upload
```json
{
  "imgs": [
    {
      "src": "/DocumentBytes?DocumentId=40f60a05-baf0-434b-a782-750b636d58ff&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 64,
      "nh": 64,
      "cw": 253,
      "ch": 253,
      "complete": true
    },
    {
      "src": "/DocumentBytes?DocumentId=444f85e4-64be-4d61-92c1-a7062a24eae1&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 100,
      "nh": 100,
      "cw": 253,
      "ch": 253,
      "complete": true
    },
    {
      "src": "/DocumentBytes?DocumentId=0ade74ff-4798-4a2e-b658-99f3accd0454&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 1200,
      "nh": 800,
      "cw": 253,
      "ch": 253,
      "complete": true
    },
    {
      "src": "/DocumentBytes?DocumentId=117d27c7-01de-40ff-a008-0da791433acb&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 800,
      "nh": 500,
      "cw": 253,
      "ch": 253,
      "complete": true
    }
  ],
  "whiteOrEmpty": [],
  "bodyLoi": [],
  "textSlice": "Chỉnh sửa phòng họp Mã phòng họp Tên phòng * Trạng thái * Kinh độ Vĩ độ Sơ đồ phòng họp Chọn từ thư viện tài liệu Hoặc Chọn Kéo thả hoặc chọn tệp để tải lên Lưu Hủy"
}
```

## After Save + reload
```json
{
  "hasFileName": false,
  "textSlice": "Chỉnh sửa phòng họp Mã phòng họp Tên phòng * Trạng thái * Kinh độ Vĩ độ Sơ đồ phòng họp Chọn từ thư viện tài liệu Hoặc Chọn Kéo thả hoặc chọn tệp để tải lên Lưu Hủy",
  "imgs": [
    {
      "src": "/DocumentBytes?DocumentId=40f60a05-baf0-434b-a782-750b636d58ff&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 64,
      "nh": 64
    },
    {
      "src": "/DocumentBytes?DocumentId=444f85e4-64be-4d61-92c1-a7062a24eae1&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 100,
      "nh": 100
    },
    {
      "src": "/DocumentBytes?DocumentId=0ade74ff-4798-4a2e-b658-99f3accd0454&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 1200,
      "nh": 800
    },
    {
      "src": "/DocumentBytes?DocumentId=117d27c7-01de-40ff-a008-0da791433acb&blobContext=MeetingRoom&feature=MeetingRoom",
      "nw": 800,
      "nh": 500
    }
  ],
  "imgBroken": [],
  "shot": "shots\\03-reload-edit.png"
}
```

Shots: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\probe-upload-sodo-dig-2026-09-03T10-43-17/shots