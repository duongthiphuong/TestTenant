> ĐÍNH CHÍNH 20/10/2026: #1 DHP_20 INVALIDATED do bộ đọc bỏ sót thời gian còn lại; không log. #3 đã log #8409, #4 đã log #8410. #2 còn điều tra. Hồ sơ mới: ../qa-confirm-20261020/.

# Phân loại Potential Failure — QA50

Dấu vân tay: https://hopkhonggiay.ddns.net · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · 2026-10-20T02:43:02.883Z · alias theo từng kết quả nguồn.

## #1 · HKG_DHP_20
- Expected nguyên văn: 6. Có thông báo «Phiên họp sẽ kết thúc sau 10 phút» (DHPH_27 — chữ chưa quan sát, lệch thì chép nguyên văn, chấm việc có cảnh báo); cạnh trạng thái hiện thời gian còn lại 10 phút
7. Cạnh trạng thái hiện còn 5 phút
8. Cạnh trạng thái hiện còn 1 phút; không có cảnh báo / đếm ngược nào ở cả 3 mốc → Failed; Đóng mọi cửa sổ ẩn danh đã mở trong case. Phiên còn Đang diễn ra → đăng nhập `chu_tri` → vào phòng → «Kết thúc phiên họp». Đăng xuất, đăng nhập lại `admin_A`. Sau case (phiên đã chạy): bằng phiên đăng nhập admin gọi POST `/api/meeting-config/deletes` [id]; 4xx → PUT `/api/meeting-config/<id>/cancel-request-publish` → `deletes` lại; GET `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST <MÃ> <RUN_ID>')` → 0 dòng. Còn → CLEANUP_FAILED, ghi id, báo QA (Q-HKG-106 (đã chốt D-32)) (phiên có thể đã tự kết thúc — xem Q-HKG-95 (đã chốt D-36 R-28))
- Nhãn: Application Bug
- Actual nguyên văn: Cảnh báo 10 phút=true; mốc 10 phút: header=00:00:52, còn (tính theo giờ kết thúc fixture)=587 giây, đồng hồ/nhãn phù hợp=false | mốc 5 phút: header=00:05:52, còn (tính theo giờ kết thúc fixture)=286 giây, đồng hồ/nhãn phù hợp=false | mốc 1 phút: header=00:09:53, còn (tính theo giờ kết thúc fixture)=46 giây, đồng hồ/nhãn phù hợp=false
- Căn cứ: Nguồn kỳ vọng: testcase HKG_DHP_20, DHPH_27 (testcases/imeeting/tc-data/dhp.js). Bộ đọc sửa đã tự test 6/6; đủ ba ảnh 10/5/1. Có cảnh báo 10 phút, nhưng clock tăng 00:00:52 → 00:05:52 → 00:09:53 khi thời gian đến hết giảm 587 → 286 → 46 giây; không thấy nhãn còn lại. Không kết luận thiếu cảnh báo. Đây là Potential Failure chờ QA xác nhận, không tự log.
- Nguồn: results\qa50-timer-corrected-2026-10-20T03-27-03\RESULT.json
- Bằng chứng: results\qa50-timer-corrected-2026-10-20T03-27-03\evidence\HKG_DHP_20\HKG_DHP_20__bat-dau-do.png, results\qa50-timer-corrected-2026-10-20T03-27-03\evidence\HKG_DHP_20\HKG_DHP_20__canh-bao-10-phut.png, results\qa50-timer-corrected-2026-10-20T03-27-03\evidence\HKG_DHP_20\HKG_DHP_20__moc-10-phut.png, results\qa50-timer-corrected-2026-10-20T03-27-03\evidence\HKG_DHP_20\HKG_DHP_20__moc-5-phut.png, results\qa50-timer-corrected-2026-10-20T03-27-03\evidence\HKG_DHP_20\HKG_DHP_20__moc-1-phut.png
- Đề xuất: QA xem xét; chưa tạo bug ticket.

## #2 · HKG_TLC_68
- Expected nguyên văn: 2. Ô truy cập có 2 thẻ (TLPH_70–72)
3. Không chọn được lần hai; vẫn 2 thẻ (TLPH_73)
4. Toast «Cập nhật phiên họp thành công»
5. Đồng bộ Tắt; ô truy cập đúng 2 thẻ
- Nhãn: Unknown
- Actual nguyên văn: Mở ô Truy cập chủ đề ở trạng thái Đồng bộ Tắt, click option QA-AUTOTEST Thành viên; DOM sau thao tác vẫn hiện placeholder và 0 thẻ. Lượt gốc sau chọn hai người và mở lại cũng trống. Có CONTROL-READBACK.json cùng ảnh; chưa thực hiện được các vế sau vì bước chọn chưa đạt.
- Căn cứ: Đã đối chiếu đúng placeholder và nhãn Truy cập chủ đề trong DOM; click option được thực hiện nhưng sau thao tác ô vẫn trống. Cùng bộ chọn chọn được Thành viên ở popup TLT_42 (đối chứng dương). Chưa đủ căn cứ tách lỗi binding sản phẩm với automation riêng field này; chỉ ghi Potential Failure tại bước chọn, chưa kết luận lỗi lưu/phân quyền.
- Nguồn: results\w4-corrected-s1-2026-10-20T03-42-21\RESULT.json
- Bằng chứng: results\w4-corrected-s1-2026-10-20T03-42-21\evidence\HKG_TLC_68\HKG_TLC_68__loi.png
- Đề xuất: QA xem xét; chưa tạo bug ticket.

## #3 · HKG_TLT_42
- Expected nguyên văn: 10. Toast «Cập nhật phiên họp thành công»
11. Lưới có TL1, TL2; popup Sửa của TL1 còn công tắc Bật, Truy cập = Thành viên (tiền đề — mất file → Blocked theo HKG_TLT_103)
12. Thấy cả `QA-AUTOTEST TLT_42 <RUN_ID> TL1 QA.pdf` và `QA-AUTOTEST TLT_42 <RUN_ID> TL2 QA.docx` (TLPH_91)
13. Thấy `QA-AUTOTEST TLT_42 <RUN_ID> TL2 QA.docx`; KHÔNG thấy `QA-AUTOTEST TLT_42 <RUN_ID> TL1 QA.pdf`; thấy TL1 → Failed. Không thấy cả TL2 → đối chứng hỏng, case Blocked (R-59)
14. Danh sách phiên tìm «QA-AUTOTEST <MÃ> <RUN_ID>» → 0 dòng (D-02); còn → CLEANUP_FAILED
- Nhãn: Application Bug
- Actual nguyên văn: Sau lưu và mở lại: TL1 bật Tài liệu không công khai, tắt Đồng bộ từ chủ đề, chỉ có QA-AUTOTEST Thành viên; TL2 công khai. Thành viên thấy TL1; Hỗ trợ vẫn thấy cả TL1 và TL2. Đã chụp cờ và danh sách dưới cả hai alias, dọn phiên đọc lại 0.
- Căn cứ: Nguồn: HKG_TLT_42, TLPH phần không công khai (testcases/imeeting/tc-data/tlt-a.js). Đọc lại UI xác nhận TL1 không công khai Bật, Đồng bộ từ chủ đề Tắt, chỉ thẻ Thành viên; role ho_tro chỉ Cán bộ theo ROLE-AUDIT. Ảnh ho_tro vẫn hiển thị TL1 cùng TL2. Không suy nghĩa từ tên isPublic trong API; phân loại từ cờ UI và người được phép. Chưa có video/trace đầy đủ; Potential Failure chờ QA.
- Nguồn: results\w4-corrected-s2-2026-10-20T03-44-49\RESULT.json
- Bằng chứng: results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__popup-TL1-da-dat-khong-cong-khai.png, results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__doc-lai-TL1.png, results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__assert-cuoi.png, results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__ho_tro-man-cho.png, results\w4-corrected-s2-2026-10-20T03-44-49\evidence\HKG_TLT_42\HKG_TLT_42__thanh_vien-man-cho.png
- Đề xuất: QA xem xét; chưa tạo bug ticket.

## #4 · HKG_KL_26
- Expected nguyên văn: 1. Phiên `QA-AUTOTEST KL_26 <RUN_ID> Phiên` ở «Công bố»
2. Panel Điều hành có tab «Diễn biến», «Kết luận» (Observed KS 2026-10-08 — quan sát sau khi đã qua Giờ bắt đầu). Chưa qua Giờ bắt đầu mà không có nút «Tham gia phiên họp» / panel / tab → chờ tới khi qua Giờ bắt đầu đã đặt, F5, mở lại tab rồi mới kết luận; vẫn không có → Blocked (L-02), dừng case, vẫn dọn
3. Danh sách đúng 1 dòng `QA-AUTOTEST KL_26 <RUN_ID> Nhanh`; Network chỉ 1 request ghi kết luận 2xx (checklist 13.1)
4. Vẫn 1 dòng
- Nhãn: Application Bug
- Actual nguyên văn: Request ghi: POST 200,POST 200; số dòng ngay sau = 2; sau F5 = 2.
- Căn cứ: Nguồn kỳ vọng: HKG_KL_26, testcases/imeeting/tc-data/kl-a.js: bấm Lưu hai lần nhanh chỉ tạo một kết luận. Request POST 200 hai lần, hai dòng ngay sau và vẫn hai dòng sau F5; fixture riêng đã dọn. Không gán Flaky, chưa có video/trace đầy đủ; QA xác nhận trước log.
- Nguồn: results\w6-kl-p2-2026-10-20T03-20-16\results.json
- Bằng chứng: results\w6-kl-p2-2026-10-20T03-20-16\evidence\HKG_KL_26\HKG_KL_26__sau-bam.png
- Đề xuất: QA xem xét; chưa tạo bug ticket.

Tiêu chí tám nhãn và thứ tự loại trừ: .claude/skills/analyze-failure/SKILL.md; retries=0, không gán Flaky.
