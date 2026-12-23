# Brief chung sinh testcase ELearning đợt 2–6 (23/12/2026)

QA Phuong: «tiếp tục đi, có phần cần review thì tự approve luôn» → blueprint và kết quả review được tự duyệt (sửa tất cả). KHÔNG tự chốt câu nghiệp vụ (K-01).

## Đọc trước
- `.claude/skills/gen-testcase/references/`: `tc-format.md`, `techniques.md`, `learnings.md` (Quy tắc team đã chốt + mục ELearning), `test-design-engine.md`
- `projects/ELearning/decisions.md` (D-11…D-28 ưu tiên cao hơn tài liệu cũ), `projects/ELearning/README.md`, `projects/ELearning/pending/README.md`
- Spec: `projects/ELearning/docs/_extract/danh-muc-chuc-nang.md` (các STT được giao; đọc cả file extract khác trong `_extract` nếu liên quan)
- Mẫu văn phong đã qua review: `testcases/loi-lop-hoc/tc-data/w1.mjs`, `testcases/loi-lop-hoc/review_w1_20261223.md`

## Sản phẩm (chỉ ghi trong thư mục đợt của mình)
1. `testcases/<thư mục>/blueprint_w<N>_20261223.md` — cây STT × nhánh kỹ thuật, bảng happy path, chỗ hở, mục Not covered.
2. `testcases/<thư mục>/tc-data/w<N>.mjs` — phải `export const CASES` và `export const SHEETS`.
   - `SHEETS = { PREFIX: 'Tên sheet' }`: tên sheet ≤31 ký tự, không chứa `: \ / ? * [ ]`, duy nhất; PREFIX bắt đầu bằng chữ được giao.
   - Mỗi case: `{ group, id: 'PREFIX_01', ref, caseName, priority: 'P0'..'P3', technique, coverage, prerequisites, testData, steps, expectedResult }`, chuỗi nhiều dòng; steps đánh số `1.`; expected đánh số theo đúng số bước.
   - Coverage chỉ dùng: Happy path, Positive, Negative, Validation, Boundary, Business rule, Combination, Permission, State transition, Error handling, Cross-module, Output conformance.
3. `testcases/<thư mục>/questions_w<N>_20261223.md` — câu mới dùng mã tạm `Q-NEW-W<N>-1…`, mỗi câu theo đúng khuôn của `pending/README.md` (Phát sinh, Điền vào, Ảnh hưởng, Cần ai trả lời). Không hỏi lại câu đã có; dùng mã Q-EL sẵn có.

KHÔNG sửa `pending/`, `decisions.md`, `learnings.md`, workbook, file của đợt khác. KHÔNG truy cập hệ thống thật.

## Quy tắc nội dung
- Tiếng Việt có dấu. Mỗi STT được giao phải có happy path (đứng đầu nhóm) cho từng vai trò dùng chức năng đó.
- Số case theo rủi ro, không độn (thường 3–10 case/STT). STT trùng hành vi với STT đã phủ (ở đợt này hoặc đợt 1) thì chỉ viết phần khác (vai trò, phạm vi dữ liệu) và ghi rõ trong blueprint.
- Không bịa ngưỡng, nhãn, thông báo lỗi, trường bắt buộc. Chưa chốt → `[PENDING Q-…]` (ghi nhận, không chấm); quy tắc web chung → `[ASSUMPTION]`.
- Dữ liệu tạo mới trong case, tên `QA-AUTOTEST <ID> <RUN_ID> [hậu tố]`; bước cuối là «Sau case» dọn dữ liệu (chỉ khi case tạo dữ liệu); không dọn được → CLEANUP_FAILED. Không xóa dữ liệu không do case tạo. Không mật khẩu, email thật, dữ liệu cá nhân thật.
- Alias tài khoản: BGD_A, PGD_A, CB_A, GV_A, THON_A, XA_A (cán bộ UBND xã), LDXA_A (lãnh đạo xã), SO_A (cán bộ Sở), QTHT_A, DAN_A/B/C (tự đăng ký, bypass OTP — D-11). Người dân không dùng «hồ sơ» thay cho tài khoản.
- Case phải chạy được: dựng đủ tiên quyết theo đúng thứ tự và vai; ngày giờ cụ thể tương đối (hiện tại + 10 phút, D+1…), không điểm danh buổi chưa diễn ra; case âm có đối chứng dương; «không X» phải có nguồn chứa X.
- Không case giả lập mạng, performance, gọi hàm nội bộ. Case bảo mật tấn công (đổi API, IDOR) ghi tiên quyết «chỉ chạy khi gọi tên lane security».
- Số liệu/công thức: chỉ tính con số khi spec/decisions cho đủ công thức.
- Windows PowerShell, không có Python; dùng Node; không dùng `node -e` có backtick hoặc `$` — ghi file tạm rồi xóa.
