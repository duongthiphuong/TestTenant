# Regression L-31 (#8116) · L-38 (#8189) — vòng 1+2 (202610061828)

> ⚠ **INVALIDATED (E-04) — cấm trích số.** Dữ liệu gốc lấy bằng một lượt phân trang `ReceivedAt DESC`: 655 dòng nhưng chỉ 602 mã khác nhau (57 mã lặp, ~53 mã sót — hồ sơ trùng ngày tiếp nhận 19–21/05 bị xếp lộn ở ranh giới trang). Kỳ vọng tính trên gốc sai → 39 phép «lệch» là lỗi dụng cụ đo. Mọi phép đều có trang 1 đúng bộ lọc. Giữ file làm bằng chứng lỗi dụng cụ; lượt thay thế xem thư mục regression kế tiếp.


## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/ (HTTP 200, tiêu đề «L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i»)
- Commit kho kiểm thử: 1e263cb · Thời điểm: 2026-10-06T11:28:45.215Z → 2026-10-06T11:32:41.552Z
- Tài khoản: không đăng nhập · Chromium headless · chỉ đọc
- Self-test: 7/7 · Vệ sinh: SẠCH · Dữ liệu gốc 655 hồ sơ (đầu lượt) / 655 (cuối lượt)

## Cách đo
- Đặt giá trị bằng API Tom Select của ô chọn (Xoá bộ lọc trước mỗi phép), bấm nút «Lọc» thật, lấy `totalCount` + trang 1 từ response của chính lần bấm. Kỳ vọng đếm độc lập trên dữ liệu gốc (toàn bộ hồ sơ công khai, không lọc). Ngày so theo phần ngày của `receivedAt`, hai đầu tính cả. Giao rỗng: kỳ vọng 0 và bảng có câu «Chưa có hồ sơ…».
- Không đo Cấp giải quyết (API không trả trường cấp) và ô tìm từ khóa.

## Kết quả
- Vòng 1 (từng giá trị Địa bàn 56 + Trạng thái 6): khớp 44/62
- Vòng 2 (tổ hợp, ngày, giao rỗng): khớp 47/68

## Phép lệch
- Địa bàn = Xã Bảo Lâm: kỳ vọng 20, giao diện 19, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74b1-4984-6918-fda2384ad3ad
- Địa bàn = Xã Lý Bôn: kỳ vọng 9, giao diện 5, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74b4-4072-21d4-5760e8b0151b
- Địa bàn = Xã Quảng Lâm: kỳ vọng 17, giao diện 19, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74ba-a19e-41a9-e785c2b229c5
- Địa bàn = Xã Bảo Lạc: kỳ vọng 9, giao diện 8, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74c0-3195-1ae1-e58a3f2e7723
- Địa bàn = Xã Khánh Xuân: kỳ vọng 10, giao diện 8, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74c9-cc55-dba8-209d74e6ee95
- Địa bàn = Xã Hưng Đạo: kỳ vọng 10, giao diện 9, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74d0-b099-95c6-95c8f7f82d7f
- Địa bàn = Xã Trường Hà: kỳ vọng 30, giao diện 34, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74e6-9774-0436-4f18fdae0174
- Địa bàn = Xã Lũng Nặm: kỳ vọng 8, giao diện 9, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74e9-9682-b9ad-0ce4fce61bf1
- Địa bàn = Xã Hà Quảng: kỳ vọng 25, giao diện 29, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74f1-fd63-9399-291ebaf63f59
- Địa bàn = Xã Trà Lĩnh: kỳ vọng 5, giao diện 3, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74f5-ce8c-9a73-20a30bbcb96a
- Địa bàn = Xã Đàm Thủy: kỳ vọng 31, giao diện 35, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-750a-f2b6-69a9-050f4dc3e4b8
- Địa bàn = Xã Đoài Dương: kỳ vọng 50, giao diện 57, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a
- Địa bàn = Xã Vinh Quý: kỳ vọng 7, giao diện 5, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-7521-d42d-447b-8ecf10431e9a
- Địa bàn = Xã Nguyễn Huệ: kỳ vọng 26, giao diện 22, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-7549-2b95-a850-5de050641dc1
- Địa bàn = Xã Nguyên Bình: kỳ vọng 5, giao diện 4, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-7552-d6d3-ecf4-8fdd5eca1893
- Địa bàn = Xã Phan Thanh: kỳ vọng 10, giao diện 6, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-756c-b857-572e-0d7627a2c9ed
- Trạng thái = Phân loại / chuyển xử lý: kỳ vọng 312, giao diện 286, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND
- Trạng thái = Đang xử lý: kỳ vọng 299, giao diện 324, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- Lĩnh vực Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp + Địa bàn Xã Trường Hà: kỳ vọng 11, giao diện 15, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e767-d13f-389b-d373782fe66a&AreaWardId=3a2311f2-74e6-9774-0436-4f18fdae0174
- Lĩnh vực Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới + Địa bàn Xã Đoài Dương: kỳ vọng 22, giao diện 21, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e742-4c75-2d90-89b266a18345&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a
- Lĩnh vực Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới + Địa bàn Xã Đàm Thủy: kỳ vọng 10, giao diện 11, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e742-4c75-2d90-89b266a18345&AreaWardId=3a2311f2-750a-f2b6-69a9-050f4dc3e4b8
- Lĩnh vực Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới + Địa bàn Xã Trường Hà: kỳ vọng 11, giao diện 10, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e742-4c75-2d90-89b266a18345&AreaWardId=3a2311f2-74e6-9774-0436-4f18fdae0174
- Lĩnh vực Quản lý tài nguyên, môi trường; phòng chống thiên tai, ứng phó với biến đổi khí hậu + Địa bàn Xã Đoài Dương: kỳ vọng 3, giao diện 4, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e7a3-27db-0e1b-f34d998c3431&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a
- Lĩnh vực Quản lý tài nguyên, môi trường; phòng chống thiên tai, ứng phó với biến đổi khí hậu + Địa bàn Xã Trường Hà: kỳ vọng 2, giao diện 3, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e7a3-27db-0e1b-f34d998c3431&AreaWardId=3a2311f2-74e6-9774-0436-4f18fdae0174
- Trạng thái Phân loại / chuyển xử lý + Địa bàn Xã Đoài Dương: kỳ vọng 3, giao diện 6, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND
- Trạng thái Phân loại / chuyển xử lý + Địa bàn Xã Trường Hà: kỳ vọng 9, giao diện 6, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74e6-9774-0436-4f18fdae0174&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND
- Trạng thái Đang xử lý + Địa bàn Xã Đoài Dương: kỳ vọng 46, giao diện 50, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- Trạng thái Đang xử lý + Địa bàn Xã Đàm Thủy: kỳ vọng 28, giao diện 32, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-750a-f2b6-69a9-050f4dc3e4b8&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- Trạng thái Đang xử lý + Địa bàn Xã Trường Hà: kỳ vọng 21, giao diện 28, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&AreaWardId=3a2311f2-74e6-9774-0436-4f18fdae0174&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- Lĩnh vực Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp + Trạng thái Phân loại / chuyển xử lý: kỳ vọng 78, giao diện 69, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e767-d13f-389b-d373782fe66a&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND
- Lĩnh vực Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp + Trạng thái Đang xử lý: kỳ vọng 121, giao diện 129, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e767-d13f-389b-d373782fe66a&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- Lĩnh vực Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới + Trạng thái Phân loại / chuyển xử lý: kỳ vọng 12, giao diện 11, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e742-4c75-2d90-89b266a18345&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND
- Lĩnh vực Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới + Trạng thái Đang xử lý: kỳ vọng 74, giao diện 75, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e742-4c75-2d90-89b266a18345&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- Lĩnh vực Nội vụ, thanh tra, tư pháp + Trạng thái Phân loại / chuyển xử lý: kỳ vọng 74, giao diện 70, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e79c-dbf1-48cc-aec1b4b70ec7&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND
- Lĩnh vực Nội vụ, thanh tra, tư pháp + Trạng thái Đang xử lý: kỳ vọng 9, giao diện 11, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e79c-dbf1-48cc-aec1b4b70ec7&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- 3 bộ lọc: Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp + Xã Đoài Dương + Phân loại / chuyển xử lý: kỳ vọng 0, giao diện 1, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e767-d13f-389b-d373782fe66a&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND
- 3 bộ lọc: Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp + Xã Đoài Dương + Đang xử lý: kỳ vọng 14, giao diện 13, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e767-d13f-389b-d373782fe66a&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- 3 bộ lọc: Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới + Xã Đoài Dương + Đang xử lý: kỳ vọng 22, giao diện 21, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e742-4c75-2d90-89b266a18345&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a&Status=ASSIGNED_UBND%2CIN_PROGRESS%2CCENTRAL_FOLLOWING
- 4 bộ lọc: Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp + Xã Đoài Dương + Phân loại / chuyển xử lý + HĐND tỉnh Cao Bằng: kỳ vọng 0, giao diện 1, trang 1 sai 0 · SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC&CategoryId=3a2311f2-e767-d13f-389b-d373782fe66a&AreaWardId=3a2311f2-750f-654e-3be9-46ddd400334a&Status=CLASSIFIED_MTTQ%2CCLASSIFIED_HDND&AssignedOrganizationUnitId=3a2311f2-76b0-0577-bd0b-295fd543c840
