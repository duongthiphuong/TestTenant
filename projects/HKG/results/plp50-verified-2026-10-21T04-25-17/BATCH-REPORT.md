# HKG — lượt chạy bù PLP sau phân loại

URL: https://hopkhonggiay.ddns.net · bundle: https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js · repo 2382e76 · alias admin_A · 2026-10-21T04:25:19.711Z

Self-test: ĐẠT — vệ sinh 29/29 · chấm 6/6 · môi trường: ĐẠT — đúng hệ https://hopkhonggiay.ddns.net, canary phiên Công bố tạo rồi xóa (còn 0) · vệ sinh: SẠCH

Kết quả chốt: {"BLOCKED":4,"FAIL":1}

Phân loại automation theo code/ảnh; bản trước phân loại giữ RAW-BEFORE-TRIAGE.json/md, không dùng verdict thô cho ba case ND1.

## HKG_PLP_07 — BLOCKED
Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên.
- Setup trạng thái DB/KT: true · run DB 200 · run KT 200 · close 200
- Trạng thái OData HD/NH/DB/KT: null · HD Active · NH Draft · DB Processing · KT Closed
- Setup: phiên Công bố: true · trạng thái ANNOUNCED
- Có phiếu Hoạt động HD: true · Đạt
- Không có phiếu Đang biểu quyết DB: true · Đạt
- Không có phiếu Kết thúc KT: true · Đạt
- Bản nháp NH có trong danh sách không: null · có NH
- G2 đã gắn phiên khác (setup): false · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_07/PLP_07__ngan-keo-loc.png; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_07/PLP_07__loi.png
- Cleanup: phiếu/mẫu xóa 5, còn 0; phiên dọn 2, còn 0

## HKG_PLP_05 — BLOCKED
Đã mở đúng tab Phiếu lấy ý kiến trong modal nội dung, nhưng handler mới Lưu nội dung; thiếu Lưu form phiên cha. Phiếu còn Độc lập không đủ kết luận sản phẩm sai.
- Setup: phiên Công bố: true · trạng thái ANNOUNCED
- Lưu phiên thành công: false · Tạo phiếu biểu quyết thành công
- Nơi sử dụng gắn phiên và nội dung: false · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_05/PLP_05__tab-noi-dung.png; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_05/PLP_05__sau-luu-nd1.png
- Cleanup: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## HKG_PLP_10 — FAIL
Tick 2 phiếu → Xác nhận → cả 2 vào lưới
- Setup: phiên Công bố: true · trạng thái ANNOUNCED
- Cả DL1 và DL2 ở lưới tab: true · QA-AUTOTEST PLP_10 202610211125 DL1 admin 11:27 21/10/2026 Hoạt động QA-AUTOTEST PLP_10 202610211125 DL2 admin 11:27 21/10/2026 Hoạt động
- Lưu phiên thành công: false · Cập nhật phiên họp thất bại
- Nơi sử dụng của phiếu đã chọn là phiên: false · Độc lập · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_10/PLP_10__hai-phieu.png
- Cleanup: phiếu/mẫu xóa 2, còn 0; phiên dọn 1, còn 0

## HKG_PLP_14 — BLOCKED
Đã mở đúng tab Phiếu lấy ý kiến trong modal nội dung, nhưng handler mới Lưu nội dung; thiếu Lưu form phiên cha. Phiếu còn Độc lập không đủ kết luận sản phẩm sai.
- Setup: phiên Công bố: true · trạng thái ANNOUNCED
- Lưu phiên thành công: false · Không đạt
- Nơi sử dụng ghi ND1: false · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_14/PLP_14__noi-su-dung-nd1.png
- Cleanup: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## HKG_PLP_32 — BLOCKED
Nhánh PLP_32 gọi lại PLP_05; chưa có thao tác xóa phiếu ND1. Không đủ phép đo cho testcase xóa.
- Setup: phiên Công bố: true · trạng thái ANNOUNCED
- Lưu phiên thành công: false · Tạo phiếu biểu quyết thành công
- Nơi sử dụng gắn phiên và nội dung: false · Độc lập
- Bằng chứng: results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_32/PLP_32__tab-noi-dung.png; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_32/PLP_32__khoi-phieu-nd1.png; results/plp50-verified-2026-10-21T04-25-17/evidence/PLP_32/PLP_32__sau-luu-nd1.png
- Cleanup: phiếu/mẫu xóa 1, còn 0; phiên dọn 1, còn 0

## Dọn dẹp cuối batch
{"Survey":0,"Meeting":0,"Voting":0}