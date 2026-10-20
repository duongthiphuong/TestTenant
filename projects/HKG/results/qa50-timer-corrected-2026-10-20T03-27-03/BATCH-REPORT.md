> INVALIDATED — Bộ đọc chỉ bắt đồng hồ HH:mm:ss và mẫu còn N phút, bỏ sót dòng Phiên họp kết thúc sau m:ss đang hiển thị trên cả ba ảnh. Không dùng FAIL này để log bug.

# DHP_20 — đo lại cảnh báo và thời gian còn lại

Dấu vân tay: https://hopkhonggiay.ddns.net · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 96341f8 · 2026-10-20T03:27:03.235Z → 2026-10-20T03:38:31.179Z · alias admin_A, chu_tri, thanh_vien.

- Self-test chung: ✓ measurement-integrity selftest: 29 đạt, 0 hỏng; bộ đọc: 6/6; retries=0.
- Kết quả: FAIL
- Actual: Cảnh báo 10 phút=true; mốc 10 phút: header=00:00:52, còn (tính theo giờ kết thúc fixture)=587 giây, đồng hồ/nhãn phù hợp=false | mốc 5 phút: header=00:05:52, còn (tính theo giờ kết thúc fixture)=286 giây, đồng hồ/nhãn phù hợp=false | mốc 1 phút: header=00:09:53, còn (tính theo giờ kết thúc fixture)=46 giây, đồng hồ/nhãn phù hợp=false
- Bằng chứng: evidence/HKG_DHP_20/HKG_DHP_20__bat-dau-do.png, evidence/HKG_DHP_20/HKG_DHP_20__canh-bao-10-phut.png, evidence/HKG_DHP_20/HKG_DHP_20__moc-10-phut.png, evidence/HKG_DHP_20/HKG_DHP_20__moc-5-phut.png, evidence/HKG_DHP_20/HKG_DHP_20__moc-1-phut.png
- Cleanup: {"steps":["deletes:403","cancel:200","deletes:204"],"left":0}
- Giới hạn: dùng fixture 11 phút để đi qua đúng ba mốc 10/5/1; không chấm ngưỡng độ trễ. Không có video/Playwright trace của lượt này; giữ ảnh, mẫu DOM đồng hồ và log HTTP lỗi đã lọc. Không log bug tự động.
