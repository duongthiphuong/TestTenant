# Chấm lại theo D-12 — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Không chạy lại hệ thống. Quan sát và bằng chứng lấy từ lượt `202610051757` + `202610051849` (dấu vân tay gốc ở báo cáo các lượt đó)
- Thời điểm chấm lại: 2026-10-06T03:29:01.169Z · Căn cứ: `decisions.md` D-12 (QA duyệt 06/10/2026)

## Kết quả
- 29 case: PASS 18 · FAIL 10 · BLOCKED 1
- FAIL là Potential Failure, **chưa phải bug**: chờ QA xác nhận (`H-02`) rồi mới ghi `BUG-LIST.md`
- Kỳ vọng do QA chốt theo chuẩn kiểm thử chung, khách chưa trả lời; khách trả lời khác thì chấm lại theo khách

| Case | Kết quả | Kỳ vọng D-12 | Bằng chứng |
|---|---|---|---|
| QT62 | Passed | Nhãn nút trống bị popup chặn, câu «Nhập tên hiển thị.» | `results/quy-trinh/202610051757/evidence/QT62/QT62__nhan-trong.png` |
| QT74 | Passed | Nhãn nút trống bị popup chặn, câu «Nhập tên hiển thị.» | `results/quy-trinh/202610051849/evidence/QT74/QT74__luu.png` |
| QT75 | Passed | Nhãn nút toàn khoảng trắng bị chặn như nhãn trống | `results/quy-trinh/202610051849/evidence/QT75/QT75__luu.png` |
| QT81 | Passed | Bước đích không có lựa chọn trống | `results/quy-trinh/202610051757/evidence/QT81/QT81__o-dich.png` |
| QT18 | Passed | Tên bước cắt khoảng trắng đầu/cuối | `results/quy-trinh/202610051757/evidence/QT18/QT18__luu.png` |
| QT110 | Passed | Số ngày SLA tối thiểu 1 (nhập 0 → 1) | `results/quy-trinh/202610051757/evidence/QT110/QT110__luu.png` |
| QT123 | Passed | Cảnh báo trước 0 = không cảnh báo, được lưu | `results/quy-trinh/202610051757/evidence/QT123/QT123__luu.png` |
| QT127 | Passed | Cảnh báo trước để trống → 0 (không cảnh báo) | `results/quy-trinh/202610051757/evidence/QT127/QT127__luu.png` |
| QT128 | Passed | Cảnh báo trước được bằng Số ngày SLA | `results/quy-trinh/202610051757/evidence/QT128/QT128__luu.png` |
| QT129 | Passed | Cảnh báo trước lớn hơn Số ngày SLA bị hạ về bằng Số ngày SLA | `results/quy-trinh/202610051757/evidence/QT129/QT129__luu.png` |
| QT102 | Passed | Đích chuyển quy trình không có chính quy trình đang sửa | `results/quy-trinh/202610051757/evidence/QT102/QT102__quy-trinh-dich.png` |
| QT35 | Passed | Thứ tự: Bước trước → Ban dân chủ → MTTQ → HĐND → UBND → Sở/ngành | `results/quy-trinh/202610051757/evidence/QT35/QT35__loai-xu-ly.png` |
| QT70 | Passed | Xoá nút chuyển bước không cần hỏi xác nhận (chưa Lưu nháp vẫn huỷ được) | `results/quy-trinh/202610051757/evidence/QT70/QT70__sau-bam-xoa.png` |
| QT84 | Passed | «Yêu cầu nhập lý do» mặc định chưa tích | `results/quy-trinh/202610051757/evidence/QT84/QT84__mac-dinh.png` |
| QT130 | Passed | Bỏ tích «Áp dụng SLA» xoá cả hai số | `results/quy-trinh/202610051757/evidence/QT130/QT130__tich-lai.png` |
| QT138 | Passed | Người lưu sau bị chặn, báo «Dữ liệu đã thay đổi. Tải lại trang rồi thử lại.» (ghi chú: HTTP 403 thay vì 409) | `results/quy-trinh/202610051757/evidence/QT138/QT138__tab-b.png` |
| QT13 | Passed | Màn sửa cho biết «Đã XB vN · Nháp vN.M» | `results/quy-trinh/202610051757/evidence/QT13/QT13__meta.png` |
| QT146 | Passed | Lịch sử thay đổi có phiên bản, thời điểm, người xuất bản | `results/quy-trinh/202610051757/evidence/QT146/QT146__lich-su.png` |
| QT114 | Failed | Số thập phân ở Số ngày SLA phải bị chặn hoặc báo, không lặng lẽ cắt | `results/quy-trinh/202610051757/evidence/QT114/QT114__luu.png` |
| QT126 | Failed | Số thập phân ở Cảnh báo trước phải bị chặn hoặc báo, không lặng lẽ cắt | `results/quy-trinh/202610051757/evidence/QT126/QT126__luu.png` |
| QT117 | Failed | «1e5» không được lưu thành 1 | `results/quy-trinh/202610051757/evidence/QT117/QT117__luu-1.png` |
| QT116 | Failed | Đang tích SLA mà để trống Số ngày phải báo bắt buộc, không tự lưu 1 | `results/quy-trinh/202610051757/evidence/QT116/QT116__luu.png` |
| QT101 | Failed | Bật «Cho phép chuyển quy trình» phải có ít nhất một đích | `results/quy-trinh/202610051757/evidence/QT101/QT101__luu.png` |
| QT43 | Failed | Bước đầu không được chọn «Xử lý chính của bước trước» | `results/quy-trinh/202610051757/evidence/QT43/QT43__luu.png` |
| QT71 | Failed | Không cho hai nút cùng nhãn và cùng đích trong một bước | `results/quy-trinh/202610051757/evidence/QT71/QT71__luu.png` |
| QT25 | Failed | Tên bước chỉ gồm ký tự vô hình (zero-width, NBSP) coi như rỗng | `results/quy-trinh/202610051757/evidence/QT25/QT25__luu.png` |
| QT137 | Failed | Rời màn khi có thay đổi chưa Lưu nháp phải cảnh báo | `results/quy-trinh/202610051757/evidence/QT137/QT137__roi-man.png` |
| QT131 | Failed | Đổi SLA phải ghi nhật ký có người, trước/sau, thời gian, lý do (khách trả lời STT 2) | `results/quy-trinh/202610051757/evidence/QT131/QT131__lich-su.png` |
| QT98 | Blocked | Testcase Issue: ràng buộc «mỗi quy trình một bước Kết quả/hoàn thành» đã bỏ (seed bật 3 bước, chú thích trên màn đã bỏ) — sửa case cùng đợt Q-MTTQ-120 | `results/quy-trinh/202610051757/evidence/QT98/QT98__luu.png` |
