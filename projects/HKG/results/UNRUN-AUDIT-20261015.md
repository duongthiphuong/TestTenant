> Mốc lịch sử — xem sổ trạng thái hiện tại: [RUN-STATUS](RUN-STATUS.md). Không dùng tổng tại mốc này làm số case chưa chạy hiện tại.

﻿# HKG — Đối chiếu case chưa chạy ngày 15/10/2026

Nguồn: 2.940 ID trong 28 sheet chức năng của testcase_HKG.xlsx; trạng thái cột K; JSON kết quả và các mục trạng thái trong báo cáo BATCH-REPORT. Loại nguồn INVALIDATED. Đây là đối chiếu hồ sơ cục bộ, không phải lượt chạy test mới. Không dùng ô K trống để khẳng định chưa chạy.

## Kết quả đối chiếu

- 778 ID có trạng thái tại cột K.
- 1.218 ID chưa ghi cột K nhưng có trạng thái cá nhân PASS/FAIL/BLOCKED/OBSERVED/RECORDED trong nguồn lịch sử. Đây không phải xác nhận toàn bộ bằng chứng cũ còn đủ, cũng không phải tất cả đã chạy hết steps.
- 451 ID chỉ thấy NOT_RUN/NOT-RUN/Chưa chạy, chưa thấy trạng thái cá nhân nói trên và cột K trống.
- 493 ID chưa tìm được trạng thái cá nhân theo bộ đọc này; cần đối chiếu báo cáo tổng và artifact. Không gọi chúng là chắc chắn chưa chạy.
- Trong 451 ID, 117 có nhãn security ở các cột đã kiểm; 1 có PENDING/⚠ trong expected. Nhãn tự động không thay thế đọc từng testcase; không suy rằng phần còn lại đều sẵn sàng chạy.

## Danh sách 451 ID chỉ có ghi nhận chưa chạy

Trong bảng dưới, tiền tố HKG_ được lược bỏ; dấu “–” chỉ một dải liên tục, hai đầu đều được tính.

| Nhóm | Số ID | ID |
|---|---:|---|
| TSP | 82 | TSP_14,17,24,25,31,32,35,38,39,41,42,43,45,50,54–57,61,62,64–68,76,79,80,83,85,89,91–96,98,100,102–104,107–109,113,118,119,121–133,136–143,146–148,150–154,157,158,161–163 |
| VDP | 3 | VDP_76–78 |
| MC | 3 | MC_91,92,102 |
| UQ | 3 | UQ_72–74 |
| DHP | 3 | DHP_95–97 |
| DBP | 4 | DBP_76–79 |
| TLC | 3 | TLC_29,36,50 |
| TLT | 11 | TLT_10,14,52,63,72,73,75,83,97–99 |
| QTP | 3 | QTP_96,98,99 |
| TLP | 19 | TLP_12,14,15,37,39–46,48,49,58,61,63,65,66 |
| GCN | 4 | GCN_110–113 |
| MP | 13 | MP_04–06,62,76–82,87,88 |
| PLQ | 85 | PLQ_28–41,43–61,63–65,67–84,86,87,90–109,113–116,119–123 |
| PLB | 59 | PLB_14–23,25–33,35–39,41–49,51–57,59–71,74–79 |
| PLP | 54 | PLP_01–07,09–15,17–34,37–45,49–58,61,64,65 |
| GME | 15 | GME_24,25,27,62,63,73,96,102,109,124,142–146 |
| SDC | 3 | SDC_11,12,117 |
| KL | 10 | KL_04,09,13,90,92–96,102 |
| TVT | 17 | TVT_03,33,54,65,66,68,69,73,83,88,91–93,100,101,105,106 |
| DN | 6 | DN_06,45,57–60 |
| TCH | 1 | TCH_27 |
| LH | 9 | LH_39–41,56,61,78–81 |
| NTH | 6 | NTH_54–59 |
| PQ | 35 | PQ_14,15,28–33,36–55,58,59,62–66 |

LPH, PH, KM, DSP không có ID thuộc nhóm chỉ thấy NOT_RUN theo phép đối chiếu này; vẫn có ID chưa xác minh bên dưới.

## 493 ID chưa tìm được trạng thái cá nhân — cần kiểm hồ sơ

| Chức năng | Số ID |
|---|---:|
| Loại phiên họp | 1 |
| Phòng họp | 13 |
| Khách mời | 8 |
| Phiên họp - Danh sách | 51 |
| Phiên họp - Vòng đời | 13 |
| Tài liệu phiên - Chủ đề, duyệt | 20 |
| Tài liệu phiên - Tệp, nhóm | 7 |
| Quản trị phiên | 79 |
| Trong phiên - Tài liệu | 51 |
| Ghi chú & Tài liệu cá nhân | 13 |
| Mẫu phiếu | 2 |
| Phiếu - Danh sách & form | 2 |
| Phiếu - Biểu quyết & kết quả | 3 |
| Phiếu trong phiên | 5 |
| Giấy mời & Email | 90 |
| Sơ đồ chỗ ngồi | 53 |
| Kết luận | 30 |
| Thư viện tài liệu | 51 |
| Đăng nhập | 1 |

## Vì sao lượt trước chỉ chạy 5 case

Agent đã tự giới hạn phạm vi thành TSP_11/13/40 và SDC_98/104 rồi kết thúc, dù yêu cầu là tiếp tục các case còn chạy được. Không có quy định giới hạn batch ở 5 case và không có bằng chứng toàn bộ backlog bị chặn. Đây là quyết định dừng quá sớm của agent, không phải hết case hoặc cổng QA yêu cầu dừng.

Lượt đó có 5 ID khác nhau, 6 lượt thực thi vì SDC_104 chạy lại sau bổ sung bước giấy mời. Không dùng số lượt thực thi để tăng số case đã phủ.

## Những chỗ bị chặn cần phân biệt với chưa chạy

- SDC_29/90/91/93/98/104 có ghi nhận BLOCKED; không nằm trong danh sách 451 ID chỉ có NOT_RUN.
- LH_39/40/41/56: chưa có handler luồng ủy quyền/xác nhận đơn vị hoàn chỉnh trong run-w7-lh2.js.
- KL_04/09/13 cần vào phòng và phiên Đang diễn ra; không thể chạy bằng cách bỏ qua trạng thái tiền đề.
- Một phần nhóm phiếu có lượt INVALIDATED; không được dùng kết quả đã hủy để coi là đã đo xong.
- Có runner không đồng nghĩa đủ phép đo: phải đọc steps/expected và kiểm cleanup trước khi đưa vào lô.
