> Mốc lịch sử: hiện trạng sau các xác nhận QA và lượt chạy mới nằm tại ../closeout-current-20261020/REPORT.md. Không dùng tổng/nhãn tại đây thay trạng thái hiện tại.

# Đối chiếu xác nhận QA ngày 20/10/2026

Dấu vân tay hồ sơ: https://hopkhonggiay.ddns.net · kết quả nguồn 13–14/10/2026 · alias admin_A/chu_tri · commit kho test bddf120/c933c09, không phải commit sản phẩm. Đây là review hồ sơ, chưa phải lượt thực thi mới.

- Nghiệp vụ: đã lưu D-69; đã gỡ câu hỏi đã chốt khỏi pending QA50.
- Không phải bug theo kỳ vọng cũ: PH_98, GME_66; LH_46 QA không tái hiện, không log.
- Còn treo: Q-HKG-272; đối chứng LPH_91, TCH_13, KL_50/KL_53, LH_34/LH_45 và icon bút GME_66.
- Hồ sơ PH_101 có ảnh PDF/DOCX trong popup; LPH_72 có toast tạo thành công và Tab trong dữ liệu; cần kiểm trùng ADO.
- Ảnh KL_50 cho thấy chọn dropdown cạnh ô nhập, chưa chứng minh thao tác bộ lọc. Không log từ ảnh đó.
- Không thay verdict lịch sử, không regenerate testcase; chưa thay đổi môi trường hay tạo fixture.

## Kết quả hoàn tất đối chiếu
- PH_101: Application Bug, L-69, ADO #8419. LPH_72: Application Bug, L-70, ADO #8420. Đã kiểm trùng ID và đọc các ứng viên tiêu đề, không cùng triệu chứng.
- LPH_91: Automation Issue, code thao tác cuối chọn Không hoạt động nhưng đòi Hoạt động. Không log.
- TCH_13: chỉ đọc cấu hình trực tiếp ngày 20/10/2026 (PERMISSIONS.json), alias thu_ky, HTTP 200, có quyền Khách mời/Lịch đơn vị và các quyền phiếu. Không sửa quyền/dữ liệu. Không dùng snapshot này để suy ngược quyền ngày 14/10.
- LH_45: sửa giải thích sai của câu hỏi trước; đây là popup chi tiết phiên ở lịch Week, không phải popup +n more.
- Cần thực thi đúng control: KL_50/KL_53, LH_34/LH_45 và icon bút GME_66. Chưa có kết luận lỗi cho các mục này.
- Q-HKG-272/TSP_70 (#11) đã đóng D-70 trong xác nhận bổ sung; xem kết quả dưới.

## Xác nhận bổ sung D-70/D-71
- TSP_70: QA chặn giờ bắt đầu đã qua trong hôm nay; đã log #8421. Phân loại Application Bug từ nguồn 19/10; giữ nguyên BLOCKED lịch sử, không có lượt chạy mới.
- LH_45: QA xác nhận bấm X ở chi tiết phiên mở xác nhận rời phiên. Không log việc popup còn hiện trước khi xử lý xác nhận; runner cũ thiếu bước đó. Không kết luận mọi nhánh Esc/click ngoài.
- Không còn câu hỏi nghiệp vụ Q-HKG-272. Các đầu việc khác vẫn theo pending.
