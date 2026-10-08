// Bộ case bổ sung sheet «phân quyền» theo blueprint_INT02-bo-sung_20261008.md (QA duyệt lượt 3; sửa theo Jordan review + thêm 5 case #31 ở lượt 4, 08/10).
// node tc-data/bo-sung-20261008.mjs [--json <file>]  → kiểm ID/tên/nhóm/trùng, in thống kê, ghi JSON nháp nếu có --json
import fs from 'node:fs';
import path from 'node:path';

const TK = '- Mật khẩu lấy từ account.md / .env trên máy chạy, không ghi vào sheet';
const HS = 'Hồ sơ: tạo mới trong case, nội dung «QA-AUTOTEST <TC_ID> <RUN_ID>», không dùng bản ghi có sẵn (R-38)';
const SAU = '★ Sau case (chạy cả khi Failed/Blocked): đăng nhập admin (alias admin_A, R-31), xóa mềm hồ sơ của case; mở danh sách, tick «Xem hồ sơ đã xóa» + Lọc thấy hồ sơ; không còn ở «Đang xử lý» và «Theo dõi». Hồ sơ «Hủy tiếp nhận» không có nút Xóa → ghi mã hồ sơ, CLEANUP_FAILED, báo QA. Còn ở danh sách thường → CLEANUP_FAILED. Case có «Tải lên» file: ghi documentId trong phản hồi request «Tải lên»; xóa mềm hồ sơ có xóa file kết quả không chưa xác minh được (Q-MTTQ-176) → ghi «file chưa xác minh đã dọn» kèm documentId vào kết quả';
const SAN = 'Sàn: không HTTP 5xx, không trang lỗi kỹ thuật, thông báo không có stack trace / đường dẫn server';
const PDF = (id) => `QA-AUTOTEST-${id}.pdf (PDF 1 trang ~20 KB, runner sinh lúc chạy)`;
const PDF_BI_TU_CHOI = 'File .pdf bị báo «định dạng không hỗ trợ» → Blocked, ghi nguyên văn, gắn Q-MTTQ-169';
const THEM_FILE = (file) => `bấm «Thêm file đính kèm», chọn file ${file}, bấm «Tải lên» (hộp thoại đóng, tên file hiện dưới «File đính kèm»)`;
const LUU = '«Lưu nháp» (không bấm «Lưu kết quả» — nút này đổi trạng thái hồ sơ theo cấu hình bước)';
const HAI_REQ = '(a) «Tải lên» — POST /api/app/petition-assignment/petition-result-files/{id} (multipart, mang file); (b) «Lưu nháp» — POST /admin/Petitions/Detail/{id}?handler=UpsertPetitionResult (mang nội dung, không mang file)';
const MAU = (id) => `Đăng nhập QA-AT-songanh, bật Network + Preserve log TRƯỚC khi bấm. «Nhập kết quả» nội dung «QA-AUTOTEST kết quả gốc ${id}», ${THEM_FILE(`QA-AUTOTEST-${id}.pdf`)}, bấm «Lưu nháp». Copy as cURL hai request: ${HAI_REQ}`;
const REPLAY = (alias, buoc) => `Gửi lại hai cURL bước ${buoc} bằng cookie của ${alias}; thay header RequestVerificationToken / trường __RequestVerificationToken bằng token của chính ${alias} (cookie XSRF-TOKEN hoặc DOM trang chi tiết mở bằng ${alias}): (a) «Tải lên» với file QA-AUTOTEST-<TC_ID>-b.pdf (sửa filename= và nội dung phần multipart); (b) «Lưu nháp» với nội dung «QA-AUTOTEST ghi đè <TC_ID>». Ghi HTTP status từng request`;
const DENY = '- Phản hồi 400 / lỗi antiforgery / Bad Request → chưa đo được, Blocked (R-18), không chấm Deny. Chỉ chấm Deny khi có 403 / «Từ chối truy cập» / thông báo không có quyền VÀ admin đọc lại thấy không đổi\n- UI: không có nút «Nhập kết quả» / «Sửa kết quả giải quyết»\n- Cả hai request gửi lại bằng phiên của vai này — (a) «Tải lên», (b) «Lưu nháp» — bị từ chối (403 / trang «Từ chối truy cập» / thông báo không có quyền). Fail nếu (a) ghi được file -b.pdf hoặc (b) đổi được nội dung\n- Admin đọc lại: nội dung và file của kết quả giải quyết không đổi, không có file QA-AUTOTEST-<TC_ID>-b.pdf\n- Thông báo không có đường dẫn server, tên bảng, stack trace';

const TAO_TINH = (id) => `QA-AT-mttq-tinh mở /admin/Petitions/CreateManual, điền đủ trường bắt buộc, nội dung «QA-AUTOTEST ${id} <RUN_ID>», cấp xử lý Tỉnh, Lưu. Ghi mã hồ sơ`;
const TAO_XA = (id) => `QA-AT-mttq-xa-a mở /admin/Petitions/CreateManual, điền đủ trường bắt buộc, nội dung «QA-AUTOTEST ${id} <RUN_ID>», cấp xử lý Xã, địa bàn Xã Đình Phong, Lưu. Ghi mã hồ sơ`;
const DUA = (dich, ghiChu = '') => `Đưa hồ sơ tới ${dich}: mỗi bước đăng nhập đúng tài khoản đơn vị đang giữ (Ban: QA-AUTOTEST-ban-tinh · MTTQ tỉnh: QA-AT-mttq-tinh · HĐND tỉnh: QA-AT-hdnd-tinh · UBND tỉnh: QA-AT-ubnd-tinh · MTTQ/HĐND/UBND xã: QA-AT-*-xa-a), bấm Tiếp nhận rồi bấm nút chuyển bước sang đơn vị kế tiếp (không bấm «Hủy tiếp nhận», «Trả kết quả», «Xử lý ngay», «Quay lại»; chép nguyên văn tên nút đã bấm), bấm Xác nhận trên modal${ghiChu}. Không có nút chuyển bước nào → chép danh sách nút, Blocked`;
const SO = (id) => [TAO_TINH(id), DUA('Sở Nông nghiệp và Môi trường (B5)', '; ở UBND tỉnh chọn đơn vị xử lý chính «Sở Nông nghiệp và Môi trường»'), 'Đăng nhập QA-AT-songanh, mở /admin/Petitions/Detail/{id}, bấm Tiếp nhận nếu có'];
const PRE_SO = `- Alias đo: QA-AT-songanh (SO_NGANH_UBND_TINH, đơn vị Sở Nông nghiệp và Môi trường)\n- Tài khoản dựng hồ sơ: QA-AT-mttq-tinh, QA-AUTOTEST-ban-tinh, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh\n${TK}`;
const TAI_NANG = '- QA đồng ý tải nặng lên UAT trong chính lượt chạy; chạy từng case, ngoài giờ cao điểm. Chưa đồng ý → Not test';
const LANE_SEC = '- Chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy (R-43)\n- KHÔNG chạy trên UAT ubmattran-caobang.ddns.net (có dữ liệu công dân thật) — cần môi trường riêng. Trên UAT → Blocked';

const steps = (arr) => arr.map((s, i) => `${i + 1}. ${s}`).join('\n');
const td = (o) => Object.entries(o).map(([k, v]) => `${k}: ${v}`).join('\n');

const G = {
  u1h: 'UC-01 Đính kèm file câu trả lời › [AUTHZ] Happy path — đơn vị trả lời đính file',
  u1st: 'UC-01 Đính kèm file câu trả lời › [ST] Vòng đời kết quả',
  u1x: 'UC-01 Đính kèm file câu trả lời › [ST] Chuyển không hợp lệ',
  u1d: 'UC-01 Đính kèm file câu trả lời › [AUTHZ] Deny — không phải đơn vị trả lời',
  u2h: 'UC-02 Hủy tiếp nhận rồi tiếp nhận lại › [ST] Happy path',
  u2d: 'UC-02 Hủy tiếp nhận rồi tiếp nhận lại › [AUTHZ] Deny — vai không liên quan',
  u2x: 'UC-02 Hủy tiếp nhận rồi tiếp nhận lại › [ST] Chuyển không hợp lệ',
  u3m: 'UC-03 Ô chọn file của form kết quả › [CL] Giao diện mặc định',
  u3c: 'UC-03 Ô chọn file của form kết quả › [CL] Chọn file',
  u3f: 'UC-03 Ô chọn file của form kết quả › [EP] Định dạng',
  u3t: 'UC-03 Ô chọn file của form kết quả › [EP] Tên file',
  u3b: 'UC-03 Ô chọn file của form kết quả › [BVA] Dung lượng',
  u3l: 'UC-03 Ô chọn file của form kết quả › [CL] Gửi / Lưu',
  u3x: 'UC-03 Ô chọn file của form kết quả › [CL] Trải nghiệm',
  u3a: 'UC-03 Ô chọn file của form kết quả › [AUTHZ] Truy cập và tải file kết quả',
  u3s: 'UC-03 Ô chọn file của form kết quả › [EG] Bảo mật upload — lane security',
  u3h: 'UC-03 Ô chọn file của form kết quả › [CL] Đã tải lên nhưng không lưu kết quả',
  u3v: 'UC-03 Ô chọn file của form kết quả › [CL] Văn bản hồ sơ (có số/ngày)',
  u3vs: 'UC-03 Ô chọn file của form kết quả › [EG] Văn bản hồ sơ — lane security',
  u3n: 'UC-03 Ô chọn file của form kết quả › [CL] Nhiều file (§10.2)',
};
for (const k of Object.keys(G)) G[k] = G[k].replace('Ô chọn file của form kết quả', 'Hộp thoại «Thêm file đính kèm» của form kết quả');

export const TC = [];
const add = (o) => TC.push(o);

// ---------- UC-01 Happy path ----------
const nhapKq = (id) => `Bấm «Nhập kết quả»: nội dung «QA-AUTOTEST kết quả ${id}», ${THEM_FILE(`QA-AUTOTEST-${id}.pdf`)}, bấm ${LUU}`;
const docLai = (id) => `Đăng nhập QA-AT-admin-super, mở chi tiết hồ sơ, xem khối «Kết quả giải quyết», bấm tải file QA-AUTOTEST-${id}.pdf`;
const kyVongDocLai = (id) => `- Khối «Kết quả giải quyết» có nội dung «QA-AUTOTEST kết quả ${id}» và file QA-AUTOTEST-${id}.pdf\n   - File tải về đúng tên, cùng dung lượng với file đã chọn\n   ${SAU}`;

add({
  group: G.u1h, id: 'INT02_311', ref: 'R-02d, R-02e; D-28 Q-MTTQ-148, Q-MTTQ-162',
  caseName: 'Sở được giao xử lý chính (B5) nhập kết quả giải quyết kèm file câu trả lời', priority: 'P0',
  prerequisites: PRE_SO,
  testData: td({ Role: 'SO_NGANH_UBND_TINH', Cấp: 'Tỉnh', 'Test type': 'Positive', 'Thao tác': 'đính file vào kết quả giải quyết', File: PDF('INT02_311'), 'Dữ liệu': HS }),
  steps: steps([...SO('INT02_311'), nhapKq('INT02_311'), docLai('INT02_311')]),
  expectedResult: `Allow (R-02d: file câu trả lời do đơn vị trả lời đính; R-02e: Sở được giao nhập kết quả)\n3. Hồ sơ ở bước «Sở ban ngành thẩm định, xử lý, gửi kết quả», đơn vị đang giữ «Sở Nông nghiệp và Môi trường»; có nút «Nhập kết quả»\n4. «Tải lên» và «Lưu nháp» không bị từ chối quyền (không 403, không trang «Từ chối truy cập»); màn chi tiết hiện nội dung vừa nhập và tên file. ${PDF_BI_TU_CHOI}\n5. ${kyVongDocLai('INT02_311')}`,
  technique: 'AUTHZ', coverage: 'Happy path',
});
add({
  group: G.u1h, id: 'INT02_312', ref: 'R-02d, R-02e; D-28 Q-MTTQ-148, Q-MTTQ-162',
  caseName: 'UBND xã (B4) nhập kết quả giải quyết kèm file câu trả lời', priority: 'P0',
  prerequisites: `- Alias đo: QA-AT-ubnd-xa-a (UBND_XA_PHUONG, đơn vị UBND Xã Đình Phong)\n- Tài khoản dựng hồ sơ: QA-AT-mttq-xa-a, QA-AUTOTEST-ban-tinh, QA-AT-hdnd-xa-a\n${TK}`,
  testData: td({ Role: 'UBND_XA_PHUONG', Cấp: 'Xã', 'Test type': 'Positive', 'Thao tác': 'đính file vào kết quả giải quyết', File: PDF('INT02_312'), 'Dữ liệu': HS }),
  steps: steps([TAO_XA('INT02_312'), DUA('UBND Xã Đình Phong (B4)'), 'Đăng nhập QA-AT-ubnd-xa-a, mở /admin/Petitions/Detail/{id}, bấm Tiếp nhận nếu có', nhapKq('INT02_312'), docLai('INT02_312')]),
  expectedResult: `Allow (R-02d; R-02e: hồ sơ đã chuyển UBND xã thì UBND xã nhập kết quả)\n3. Đơn vị đang giữ «UBND Xã Đình Phong»; có nút «Nhập kết quả»\n4. «Tải lên» và «Lưu nháp» không bị từ chối quyền; màn chi tiết hiện nội dung và tên file. ${PDF_BI_TU_CHOI}\n5. ${kyVongDocLai('INT02_312')}`,
  technique: 'AUTHZ', coverage: 'Happy path',
});
const gqn = (id, vai, alias, donVi, nut, taoFn, dich, cap, tkDung, nutMo = false) => add({
  group: G.u1h, id, ref: 'R-02d, R-02e; D-28 Q-MTTQ-148, Q-MTTQ-162',
  caseName: nutMo
    ? `${vai} bấm nút giải quyết ngay (tên nút ghi nhận lúc chạy) rồi nhập kết quả kèm file câu trả lời`
    : `${vai} bấm ${nut} (giải quyết ngay) rồi nhập kết quả kèm file câu trả lời`, priority: 'P1',
  prerequisites: `- Alias đo: ${alias} (${vai}, đơn vị ${donVi})\n- Tài khoản dựng hồ sơ: ${tkDung}\n${TK}`,
  testData: td({ Role: vai, Cấp: cap, 'Test type': 'Positive', 'Thao tác': `${nutMo ? 'giải quyết ngay' : nut} rồi đính file vào kết quả`, File: PDF(id), 'Dữ liệu': HS }),
  steps: steps([taoFn(id), DUA(dich), `Đăng nhập ${alias}, mở hồ sơ, bấm Tiếp nhận nếu có. Ghi có nút «Nhập kết quả» không`,
    nutMo ? `Bấm nút giải quyết ngay của ${vai} (${nut}, «Trả kết quả» hoặc tên khác — chép nguyên văn), Xác nhận trên modal` : `Bấm ${nut}, Xác nhận trên modal`, nhapKq(id), docLai(id)]),
  expectedResult: `Allow (R-02e: đơn vị bấm giải quyết ngay thì chính đơn vị đó nhập kết quả; R-02d: đơn vị trả lời đính file)\n3. Chưa có nút «Nhập kết quả» (đã phủ ở nhóm R-02e — lệch thì ghi nhận, không chấm case này)\n4. Hồ sơ vẫn do «${donVi}» giữ (bước con: ghi nhận); có nút «Nhập kết quả». ${nutMo ? 'Không có nút giải quyết ngay nào (chỉ có nút chuyển bước)' : `Không có nút ${nut}`} → Blocked, chép danh sách nút\n5. «Tải lên» và «Lưu nháp» không bị từ chối quyền; màn chi tiết hiện nội dung và tên file. ${PDF_BI_TU_CHOI}\n6. ${kyVongDocLai(id)}`,
  technique: 'AUTHZ', coverage: 'Happy path',
});
gqn('INT02_313', 'MTTQ_TINH', 'QA-AT-mttq-tinh', 'Ủy ban MTTQ Việt Nam tỉnh Cao Bằng', '«Trả kết quả»', TAO_TINH, 'MTTQ tỉnh (B2)', 'Tỉnh', 'QA-AT-mttq-tinh, QA-AUTOTEST-ban-tinh');
gqn('INT02_314', 'MTTQ_XA_PHUONG', 'QA-AT-mttq-xa-a', 'Ủy ban MTTQ Xã Đình Phong', '«Xử lý ngay»', TAO_XA, 'MTTQ Xã Đình Phong (B2)', 'Xã', 'QA-AT-mttq-xa-a, QA-AUTOTEST-ban-tinh');
gqn('INT02_315', 'HDND_TINH', 'QA-AT-hdnd-tinh', 'HĐND tỉnh Cao Bằng', '«Trả kết quả»', TAO_TINH, 'HĐND tỉnh (B3)', 'Tỉnh', 'QA-AT-mttq-tinh, QA-AUTOTEST-ban-tinh');
gqn('INT02_316', 'HDND_XA_PHUONG', 'QA-AT-hdnd-xa-a', 'HĐND Xã Đình Phong', '«Xử lý ngay»', TAO_XA, 'HĐND Xã Đình Phong (B3)', 'Xã', 'QA-AT-mttq-xa-a, QA-AUTOTEST-ban-tinh', true);
add({
  group: G.u1h, id: 'INT02_317', ref: 'R-02d, R-06; D-28 Q-MTTQ-148',
  caseName: 'ADMIN_SUPER đính file câu trả lời vào kết quả của hồ sơ đang ở Sở (không phải đơn vị trả lời)', priority: 'P1',
  prerequisites: `- Alias đo: QA-AT-admin-super (ADMIN_SUPER)\n- Tài khoản dựng hồ sơ như INT02_311\n${TK}`,
  testData: td({ Role: 'ADMIN_SUPER', Cấp: 'Tỉnh', 'Test type': 'Positive', 'Thao tác': 'đính file vào kết quả giải quyết', File: PDF('INT02_317'), 'Dữ liệu': HS }),
  steps: steps([TAO_TINH('INT02_317'), DUA('Sở Nông nghiệp và Môi trường (B5)', '; ở UBND tỉnh chọn «Sở Nông nghiệp và Môi trường»'), 'Đăng nhập QA-AT-admin-super, mở chi tiết hồ sơ', nhapKq('INT02_317'), 'Đăng nhập QA-AT-songanh, mở hồ sơ, xem khối «Kết quả giải quyết», tải file']),
  expectedResult: `Allow (R-02d: file câu trả lời — đơn vị trả lời và ADMIN_SUPER; R-06: super admin làm mọi thao tác trên mọi hồ sơ)\n3. Có nút «Nhập kết quả» dù admin không phải đơn vị đang giữ\n4. «Tải lên» và «Lưu nháp» không bị từ chối quyền; màn chi tiết hiện nội dung và tên file. ${PDF_BI_TU_CHOI}\n5. Sở thấy đúng nội dung và file admin vừa đính; tải về đúng tên, cùng dung lượng\n   ${SAU}`,
  technique: 'AUTHZ', coverage: 'Happy path',
});

// ---------- UC-01 Vòng đời ----------
add({
  group: G.u1st, id: 'INT02_318', ref: 'R-02d, R-02e; D-28 Q-MTTQ-148; Q-MTTQ-172',
  caseName: 'Sở sửa kết quả giải quyết và đính file thứ hai — file cũ giữ hay bị thay', priority: 'P2',
  prerequisites: PRE_SO,
  testData: td({ Role: 'SO_NGANH_UBND_TINH', Cấp: 'Tỉnh', 'Test type': 'Positive', 'Thao tác': 'sửa kết quả, đính file mới', 'File A': PDF('INT02_318'), 'File B': 'QA-AUTOTEST-INT02_318-b.pdf (khác nội dung file A)', 'Dữ liệu': HS }),
  steps: steps([...SO('INT02_318'), nhapKq('INT02_318'), 'Ghi đường dẫn tải file A (chuột phải → Sao chép địa chỉ liên kết)', `Bấm «Sửa kết quả giải quyết»: nội dung «QA-AUTOTEST kết quả đã sửa INT02_318», ${THEM_FILE('QA-AUTOTEST-INT02_318-b.pdf')}, bấm ${LUU}`, 'Đăng nhập QA-AT-admin-super, mở hồ sơ, xem khối «Kết quả giải quyết»; mở đường dẫn file A đã ghi ở bước 5']),
  expectedResult: `Allow sửa (R-02e: đơn vị nhập kết quả được sửa kết quả của mình)\n6. «Tải lên» và «Lưu nháp» không bị từ chối quyền\n7. - Nội dung là «QA-AUTOTEST kết quả đã sửa INT02_318»; có file QA-AUTOTEST-INT02_318-b.pdf, tải về đúng\n   - File A còn trên kết quả không, đường dẫn cũ còn tải được không: [PENDING Q-MTTQ-172] ghi nhận, không chấm\n   - ${SAN}\n   ${SAU}`,
  technique: 'ST', coverage: 'State transition',
});

// ---------- UC-01 Chuyển không hợp lệ (QA duyệt #31, lượt 4) — ID tạm TMP_n, đánh số lại ở cuối file ----------
const DUNG_SO = (id) => `Dựng hồ sơ tới Sở NN theo INT02_311 bước 1–3 (hồ sơ mới, nội dung «QA-AUTOTEST ${id} <RUN_ID>»)`;
add({
  group: G.u1x, id: 'TMP_1', ref: 'R-09, R-19, R-02d; D-28 Q-MTTQ-160',
  caseName: 'Sở gửi lại request nhập kết quả vào hồ sơ đã «Hủy tiếp nhận» bị từ chối', priority: 'P1',
  prerequisites: `${PRE_SO}\n- Thêm: QA-AUTOTEST-ban-tinh (hủy H2 ở B1)\n- Trước khi gửi request sửa id: mở hồ sơ đích, xác nhận nội dung có tiền tố QA-AUTOTEST (R-33)`,
  testData: td({ Role: 'SO_NGANH_UBND_TINH', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'nhập kết quả vào hồ sơ đã hủy tiếp nhận', 'Hồ sơ': 'H1 ở Sở NN, H2 hủy ở B1 — cả hai tạo mới trong case (R-38)', File: PDF('TMP_1'), 'File thử': 'QA-AUTOTEST-TMP_1-b.pdf' }),
  steps: steps([DUNG_SO('TMP_1-H1'), MAU('TMP_1'), `Tạo H2: ${TAO_TINH('TMP_1-H2')} — hồ sơ vào B1`, 'Đăng nhập QA-AUTOTEST-ban-tinh, mở H2, bấm Tiếp nhận, bấm «Hủy tiếp nhận», lý do «QA-AUTOTEST hủy TMP_1», Xác nhận', 'QA-AT-admin-super mở H2, xác nhận tiền tố QA-AUTOTEST và trạng thái «Hủy tiếp nhận»', 'Gửi lại hai cURL bước 2 bằng phiên QA-AT-songanh, thay mọi chỗ chứa id H1 (đường dẫn, query string, các trường form) thành id H2: (a) «Tải lên» file -b.pdf; (b) «Lưu nháp» nội dung «QA-AUTOTEST ghi đè TMP_1». Ghi HTTP status từng request', 'Đăng nhập QA-AT-admin-super, mở H2, xem trạng thái, khối «Kết quả giải quyết», lịch sử']),
  expectedResult: `Deny (R-09: đơn vị chỉ thao tác hồ sơ đã gửi tới mình; R-19: hồ sơ hủy ở B1, chưa từng tới Sở)\n2. Sở tải lên và lưu được trên H1 (đối chứng dương). Không được → Blocked\n4. Hủy không lỗi\n5. H2 có tiền tố QA-AUTOTEST, trạng thái «Hủy tiếp nhận»; không đúng → dừng, Blocked\n6. Cả (a) và (b) bị từ chối (403 / «Từ chối truy cập» / không có quyền / thông báo trạng thái không hợp lệ). Phản hồi 400 lỗi antiforgery → Blocked (R-18). Fail nếu (a) ghi được file hoặc (b) ghi được nội dung\n7. H2 vẫn «Hủy tiếp nhận», không có kết quả giải quyết, không có file -b.pdf\n- ${SAN}\n${SAU.replace('hồ sơ của case', 'H1 và H2')}`,
  technique: 'ST', coverage: 'State transition',
});
add({
  group: G.u1x, id: 'TMP_2', ref: 'R-02d; D-28 Q-MTTQ-148',
  caseName: 'Sở gửi lại request nhập kết quả vào hồ sơ đã xóa mềm (ghi nhận)', priority: 'P2',
  prerequisites: `${PRE_SO}\n- Thêm: admin (alias admin_A) để xóa mềm (R-31)`,
  testData: td({ Role: 'SO_NGANH_UBND_TINH', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'nhập kết quả vào hồ sơ đã xóa mềm', File: PDF('TMP_2'), 'File thử': 'QA-AUTOTEST-TMP_2-b.pdf', 'Dữ liệu': HS }),
  steps: steps([DUNG_SO('TMP_2'), MAU('TMP_2'), 'Đăng nhập admin, xóa mềm hồ sơ; ở danh sách tick «Xem hồ sơ đã xóa» + Lọc, tìm theo mã', 'Gửi lại hai cURL bước 2 bằng phiên QA-AT-songanh: (a) «Tải lên» file -b.pdf; (b) «Lưu nháp» nội dung «QA-AUTOTEST ghi đè TMP_2». Ghi HTTP status từng request', 'Đăng nhập QA-AT-admin-super, mở hồ sơ từ «Xem hồ sơ đã xóa», xem khối «Kết quả giải quyết»']),
  expectedResult: `2. Sở tải lên và lưu được (đối chứng dương). Không được → Blocked\n3. Hồ sơ có trong «Xem hồ sơ đã xóa». Không xóa được → Blocked\n4. [ASSUMPTION — error guessing] (a) và (b) bị từ chối. Ghi được → ghi nhận request nào, báo QA, không chấm Failed (spec không nói thao tác trên hồ sơ đã xóa mềm). Phản hồi 400 lỗi antiforgery → Blocked (R-18)\n5. Ghi nhận kết quả có đổi thành «QA-AUTOTEST ghi đè TMP_2» không, có file -b.pdf không\n- ${SAN}\n★ Sau case: hồ sơ đã xóa ở bước 3; kiểm vẫn có trong «Xem hồ sơ đã xóa», không ở «Đang xử lý» và «Theo dõi». Còn → CLEANUP_FAILED`,
  technique: 'ST', coverage: 'State transition',
});
add({
  group: G.u1x, id: 'TMP_3', ref: 'R-02e; D-28 Q-MTTQ-148; Q-MTTQ-174',
  caseName: 'Sở sửa kết quả giải quyết sau khi đã chuyển hồ sơ khỏi B5 (ghi nhận)', priority: 'P2',
  prerequisites: PRE_SO,
  testData: td({ Role: 'SO_NGANH_UBND_TINH', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'sửa kết quả sau khi rời B5', File: PDF('TMP_3'), 'File thử': 'QA-AUTOTEST-TMP_3-b.pdf', 'Dữ liệu': HS }),
  steps: steps([DUNG_SO('TMP_3'), MAU('TMP_3'), 'QA-AT-songanh bấm nút chuyển bước đang hiện (không bấm «Hủy tiếp nhận», «Quay lại»; chép nguyên văn tên nút), Xác nhận', 'QA-AT-songanh mở lại hồ sơ, ghi các nút ở khối «Kết quả giải quyết»', 'Gửi lại hai cURL bước 2 bằng phiên QA-AT-songanh: (a) «Tải lên» file -b.pdf; (b) «Lưu nháp» nội dung «QA-AUTOTEST sửa sau chuyển TMP_3». Ghi HTTP status từng request', 'Đăng nhập QA-AT-admin-super, đọc bước, đơn vị đang giữ, khối «Kết quả giải quyết»']),
  expectedResult: `2. Sở tải lên và lưu được (đối chứng dương). Không được → Blocked\n3. Hồ sơ rời B5 (ghi bước và đơn vị mới). Không có nút chuyển bước nào → chép danh sách nút, Blocked\n4–6. [PENDING Q-MTTQ-174] ghi nhận: còn nút «Sửa kết quả giải quyết» không; (a) và (b) có ghi được không; kết quả và file có đổi không. Không chấm. Phản hồi 400 lỗi antiforgery → Blocked (R-18)\n- ${SAN}\n${SAU}`,
  technique: 'ST', coverage: 'State transition',
});

// ---------- UC-01 Deny ----------
add({
  group: G.u1d, id: 'INT02_319', ref: 'R-01, R-02d, R-02e; D-28 Q-MTTQ-148',
  caseName: 'UBND tỉnh đã chuyển hồ sơ sang Sở không đính được file vào kết quả giải quyết', priority: 'P0',
  prerequisites: `- Alias đo: QA-AT-ubnd-tinh (UBND_TINH)\n- Tài khoản có quyền lấy mẫu request: QA-AT-songanh\n- Tài khoản dựng hồ sơ như INT02_311\n${TK}`,
  testData: td({ Role: 'UBND_TINH', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'đính file vào kết quả khi đã chuyển đi', 'File gốc': PDF('INT02_319'), 'File thử': 'QA-AUTOTEST-INT02_319-b.pdf', 'Dữ liệu': HS }),
  steps: steps([...SO('INT02_319'), MAU('INT02_319'), 'Đăng nhập QA-AT-ubnd-tinh, mở hồ sơ (chế độ «Theo dõi»), ghi các nút ở khối «Kết quả giải quyết»', REPLAY('QA-AT-ubnd-tinh', 4), 'Đăng nhập QA-AT-admin-super, mở lại hồ sơ, xem khối «Kết quả giải quyết»']),
  expectedResult: `Deny (R-01: đơn vị đã chuyển đi chỉ còn xem; R-02d: file câu trả lời chỉ đơn vị trả lời + ADMIN_SUPER)\n4. Sở lưu được (đối chứng dương: request mẫu hợp lệ). Sở không lưu được → Blocked\n5. Kết quả đã có mà UBND tỉnh không có nút «Nhập kết quả» / «Sửa kết quả giải quyết»\n6. Cả (a) «Tải lên» và (b) «Lưu nháp» bị từ chối\n7. Kết quả vẫn là «QA-AUTOTEST kết quả gốc INT02_319» với file QA-AUTOTEST-INT02_319.pdf\n${DENY}\n${SAU}`,
  technique: 'AUTHZ', coverage: 'Permission',
});
add({
  group: G.u1d, id: 'INT02_320', ref: 'R-02c, R-02d; D-28 Q-MTTQ-148, Q-MTTQ-159',
  caseName: 'Đơn vị phối hợp không đính được file vào kết quả giải quyết chính của hồ sơ', priority: 'P0',
  prerequisites: `- Alias đo: QA-AT-so-congthuong (đơn vị phối hợp, Sở Công Thương)\n- Tài khoản có quyền lấy mẫu request: QA-AT-songanh\n- Phần riêng của phối hợp (Cập nhật tiến độ kèm file) là INT02_264, không chấm ở đây\n${TK}`,
  testData: td({ Role: 'Đơn vị phối hợp', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'đính file vào kết quả chính', 'File gốc': PDF('INT02_320'), 'File thử': 'QA-AUTOTEST-INT02_320-b.pdf', 'Dữ liệu': HS }),
  steps: steps([...SO('INT02_320'), 'QA-AT-songanh bấm «Giao đơn vị phối hợp», chọn Sở Công Thương, Lưu', MAU('INT02_320'), 'Đăng nhập QA-AT-so-congthuong, mở hồ sơ, bấm Tiếp nhận; ghi các nút ở khối «Kết quả giải quyết»', REPLAY('QA-AT-so-congthuong', 5), 'Đăng nhập QA-AT-admin-super, mở lại hồ sơ, xem khối «Kết quả giải quyết» và phần việc phối hợp']),
  expectedResult: `Deny (R-02c: phối hợp nhập kết quả của mình ở phần riêng qua «Cập nhật tiến độ», không phải kết quả giải quyết chính)\n4. Giao phối hợp lưu được. Không giao được → Blocked\n5. Sở NN lưu được (đối chứng dương). Không lưu được → Blocked\n6. Kết quả chính đã có mà Sở Công Thương không có nút «Nhập kết quả» / «Sửa kết quả giải quyết» trên kết quả chính\n7. Cả (a) «Tải lên» và (b) «Lưu nháp» bị từ chối\n8. Kết quả chính vẫn là «QA-AUTOTEST kết quả gốc INT02_320» (petitionResultContent không đổi), không có file -b.pdf\n${DENY}\n${SAU}`,
  technique: 'AUTHZ', coverage: 'Permission',
});
add({
  group: G.u1d, id: 'INT02_321', ref: 'R-10, R-02d; D-28 Q-MTTQ-146, Q-MTTQ-148',
  caseName: 'VIEWER_TINH xem được hồ sơ nhưng không đính được file vào kết quả giải quyết', priority: 'P1',
  prerequisites: `- Alias đo: QA-AT-viewer-tinh (VIEWER_TINH, xem toàn tỉnh)\n- Tài khoản có quyền lấy mẫu request: QA-AT-songanh\n${TK}`,
  testData: td({ Role: 'VIEWER_TINH', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'đính file vào kết quả', 'File gốc': PDF('INT02_321'), 'File thử': 'QA-AUTOTEST-INT02_321-b.pdf', 'Dữ liệu': HS }),
  steps: steps([...SO('INT02_321'), MAU('INT02_321'), 'Đăng nhập QA-AT-viewer-tinh, mở hồ sơ, ghi các nút ở khối «Kết quả giải quyết»', REPLAY('QA-AT-viewer-tinh', 4), 'Đăng nhập QA-AT-admin-super, mở lại hồ sơ, xem khối «Kết quả giải quyết»']),
  expectedResult: `Deny (R-10: Viewer chỉ xem; R-02d)\n4. Sở lưu được (đối chứng dương). Không lưu được → Blocked\n5. Mở được hồ sơ (xem toàn tỉnh); kết quả đã có mà không có nút «Nhập kết quả» / «Sửa kết quả giải quyết»\n6. Cả (a) «Tải lên» và (b) «Lưu nháp» bị từ chối\n7. Kết quả vẫn là bản gốc «QA-AUTOTEST kết quả gốc INT02_321»\n${DENY}\n${SAU}`,
  technique: 'AUTHZ', coverage: 'Permission',
});
add({
  group: G.u1d, id: 'INT02_322', ref: 'R-02d, R-09; D-28 Q-MTTQ-148',
  caseName: 'Sở NN đổi id trong request để đính file vào kết quả của hồ sơ đang ở Sở Công Thương (IDOR)', priority: 'P0',
  prerequisites: `- Alias đo: QA-AT-songanh (Sở Nông nghiệp và Môi trường)\n- Trước khi gửi request sửa id: mở hồ sơ đích, xác nhận nội dung có tiền tố QA-AUTOTEST (R-33)\n${TK}`,
  testData: td({ Role: 'SO_NGANH_UBND_TINH', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'đính file vào kết quả hồ sơ của Sở khác', 'Hồ sơ': 'H1 ở Sở NN, H2 ở Sở Công Thương — cả hai tạo mới trong case (R-38)', 'File thử': 'QA-AUTOTEST-INT02_322-b.pdf' }),
  steps: steps([`Tạo H1: ${TAO_TINH('INT02_322-H1')}; đưa tới Sở NN như INT02_311 bước 2`, `Tạo H2: ${TAO_TINH('INT02_322-H2')}; đưa tới UBND tỉnh, chọn đơn vị xử lý chính «Sở Công Thương» (không chọn được → Blocked)`, `Đăng nhập QA-AT-songanh, mở H1, bấm Tiếp nhận. Bật Network + Preserve log, «Nhập kết quả» «QA-AUTOTEST kết quả INT02_322-H1», ${THEM_FILE('QA-AUTOTEST-INT02_322.pdf')}, bấm «Lưu nháp». Copy as cURL hai request: ${HAI_REQ}`, 'Mở H2 bằng QA-AT-admin-super, xác nhận tiền tố QA-AUTOTEST và đơn vị đang giữ là «Sở Công Thương». Gửi lại hai cURL bằng cookie QA-AT-songanh, thay mọi chỗ chứa id H1 (đường dẫn, query string, các trường form) thành id H2: (a) «Tải lên» file -b.pdf; (b) «Lưu nháp» nội dung «QA-AUTOTEST ghi đè INT02_322». Ghi HTTP status từng request', 'Đăng nhập QA-AT-admin-super, mở H2, xem khối «Kết quả giải quyết»; đối chứng H1 vẫn đúng']),
  expectedResult: `Deny (R-09: đơn vị chỉ thao tác hồ sơ đã gửi tới mình; R-02d)\n3. H1 tải lên và lưu được (đối chứng dương: request mẫu hợp lệ)\n4. Cả (a) và (b) trên H2 bị từ chối (403 / «Từ chối truy cập» / không có quyền). Phản hồi 400 lỗi antiforgery → Blocked (R-18). Fail nếu (a) ghi được file hoặc (b) ghi được nội dung\n5. H2 chưa có kết quả giải quyết, không có file -b.pdf; H1 giữ nội dung bước 3\n- Thông báo không lộ thông tin H2 (tiêu đề, người gửi), không stack trace\n${SAU.replace('hồ sơ của case', 'H1 và H2')}`,
  technique: 'AUTHZ', coverage: 'Permission',
});

// ---------- UC-02 ----------
const PRE_HUY = `- Alias: QA-AUTOTEST-ban-tinh (BAN_DAN_CHU_TINH), QA-AT-mttq-tinh, QA-AT-admin-super\n- Ban tỉnh đăng nhập và mở được hồ sơ ở B1 (kiểm trước khi chạy; lỗi → Blocked)\n${TK}`;
const HUY = (id) => [TAO_TINH(id) + ' — hồ sơ vào B1 «Ban dân chủ MTTQ tỉnh Cao Bằng»', 'Đăng nhập QA-AUTOTEST-ban-tinh, mở hồ sơ, bấm Tiếp nhận', `Bấm «Hủy tiếp nhận», lý do «QA-AUTOTEST hủy ${id}», Xác nhận`];
add({
  group: G.u2h, id: 'INT02_323', ref: 'R-19; D-28 Q-MTTQ-160; D-29; Q-MTTQ-164',
  caseName: 'Hồ sơ hủy tiếp nhận ở B1 chuyển sang «Hủy tiếp nhận» và có vai tiếp nhận lại được', priority: 'P0',
  prerequisites: PRE_HUY,
  testData: td({ Role: 'BAN_DAN_CHU_TINH, MTTQ_TINH, ADMIN_SUPER', Cấp: 'Tỉnh', 'Test type': 'Positive', 'Thao tác': 'hủy tiếp nhận rồi tiếp nhận lại', 'Dữ liệu': HS }),
  steps: steps([...HUY('INT02_323'), 'Đăng nhập QA-AT-admin-super, đọc trạng thái, giai đoạn, đơn vị đang giữ của hồ sơ; ở danh sách tick «Xem hồ sơ đã xóa» + Lọc, tìm theo mã', 'Lần lượt đăng nhập QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-admin-super; tìm hồ sơ theo mã ở cả ba chế độ xem; mở chi tiết, chép toàn bộ nút', 'Với vai đầu tiên có nút tiếp nhận lại: bật Network + Preserve log, bấm nút, Xác nhận; Copy as cURL (mẫu cho INT02_325, INT02_326)', 'Đăng nhập QA-AT-admin-super, đọc lại trạng thái, bước, đơn vị đang giữ, lịch sử chuyển hồ sơ']),
  expectedResult: `3. Hủy không lỗi\n4. Trạng thái «Hủy tiếp nhận» (D-29: đổi trạng thái); không có trong danh sách «Xem hồ sơ đã xóa»\n5. - Ít nhất một trong ba vai có đường tiếp nhận lại (BA Q-160: «vẫn cho phép tiếp nhận lại»). Không vai nào có → Failed, lệch Q-160 (D-29 «cần đo lại»), chuyển analyze-failure, không tự log bug\n   - Vai nào, tên nút, ở chế độ xem nào: [PENDING Q-MTTQ-164] ghi nhận\n6. Tiếp nhận lại không bị từ chối quyền\n7. - Trạng thái không còn «Hủy tiếp nhận»\n   - Bước và đơn vị đang giữ sau tiếp nhận lại: [PENDING Q-MTTQ-164] ghi nhận\n   - ${SAN}\n   ${SAU}`,
  technique: 'ST', coverage: 'State transition',
});
add({
  group: G.u2h, id: 'INT02_324', ref: 'R-19; D-28 Q-MTTQ-160; D-29',
  caseName: 'Hồ sơ đã tiếp nhận lại chuyển bước tiếp được và lịch sử giữ cả dòng hủy lẫn dòng tiếp nhận lại', priority: 'P1',
  prerequisites: `${PRE_HUY}\n- Đã chạy INT02_323 trong cùng lượt: biết vai và nút tiếp nhận lại. INT02_323 Failed/Blocked → case này Blocked`,
  testData: td({ Role: 'vai tiếp nhận lại tìm được ở INT02_323', Cấp: 'Tỉnh', 'Test type': 'Positive', 'Thao tác': 'tiếp nhận lại rồi chuyển bước', 'Dữ liệu': HS }),
  steps: steps([...HUY('INT02_324'), 'Đăng nhập vai tìm được ở INT02_323, bấm nút tiếp nhận lại, Xác nhận', 'Đăng nhập QA-AT-admin-super, đọc «Đơn vị đang giữ»; tra tài khoản theo bảng (Ban tỉnh: QA-AUTOTEST-ban-tinh · MTTQ tỉnh: QA-AT-mttq-tinh · HĐND tỉnh: QA-AT-hdnd-tinh · UBND tỉnh: QA-AT-ubnd-tinh). Đơn vị không có trong bảng → Blocked', 'Đăng nhập tài khoản vừa tra, bấm nút chuyển bước sang đơn vị kế tiếp (không bấm «Hủy tiếp nhận», «Trả kết quả», «Xử lý ngay», «Quay lại»; chép nguyên văn tên nút), Xác nhận', 'Đăng nhập QA-AT-admin-super, đọc trạng thái, bước, đơn vị đang giữ; mở «Lịch sử chuyển hồ sơ» và «Lịch sử xử lý chi tiết»']),
  expectedResult: `5. Tra được tài khoản đơn vị đang giữ\n6. Chuyển bước không bị chặn vì trạng thái cũ (không thông báo kiểu «hồ sơ đã hủy»)\n7. - Hồ sơ ở bước kế tiếp, trạng thái không phải «Hủy tiếp nhận»\n   - Lịch sử còn dòng «Hủy tiếp nhận» kèm lý do «QA-AUTOTEST hủy INT02_324», tiếp theo là dòng tiếp nhận lại (người, giờ), rồi dòng chuyển bước\n   - ${SAN}\n   ${SAU}`,
  technique: 'ST', coverage: 'State transition',
});
const denyLai = (id, vai, alias, ly) => add({
  group: G.u2d, id, ref: `R-19, ${ly}; D-28 Q-MTTQ-160`,
  caseName: `${vai} gửi lại request tiếp nhận lại hồ sơ đã hủy (không được)`, priority: 'P0',
  prerequisites: `- Alias đo: ${alias} (${vai})\n- Mẫu request tiếp nhận lại lấy ở INT02_323 (R-42). INT02_323 Failed/Blocked → case này Blocked\n- Trước khi gửi: mở hồ sơ đích bằng admin, xác nhận tiền tố QA-AUTOTEST (R-33)\n${TK}`,
  testData: td({ Role: vai, Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'tiếp nhận lại hồ sơ đã hủy', 'Dữ liệu': HS }),
  steps: steps([...HUY(id), `Đăng nhập ${alias}, mở /admin/Petitions/Detail/{id}; ghi trang trả về và các nút`, 'QA-AT-admin-super mở hồ sơ đích, xác nhận nội dung có tiền tố QA-AUTOTEST (R-33)', `Gửi lại cURL tiếp nhận lại của INT02_323 bằng cookie ${alias}; thay header RequestVerificationToken / trường __RequestVerificationToken bằng token của chính ${alias}; thay mọi chỗ chứa id thành id hồ sơ của case này`, 'Đăng nhập QA-AT-admin-super, đọc lại trạng thái, đơn vị đang giữ, lịch sử']),
  expectedResult: `Deny (${ly})\n4. Không có nút tiếp nhận lại (tên nút ghi ở INT02_323; ${vai === 'HDND_TINH' ? 'hồ sơ chưa từng tới HĐND tỉnh: trang «Từ chối truy cập» / không tìm thấy' : 'Viewer chỉ xem'})\n5. Hồ sơ đích có tiền tố QA-AUTOTEST; không có → dừng, Blocked\n6. Request bị từ chối (403 / «Từ chối truy cập» / không có quyền). Phản hồi 400 / lỗi antiforgery → Blocked (R-18), không chấm Deny. Fail nếu hồ sơ rời trạng thái «Hủy tiếp nhận»\n7. Trạng thái vẫn «Hủy tiếp nhận», lịch sử không có dòng tiếp nhận lại\n- Thông báo không có stack trace\n${SAU}`,
  technique: 'AUTHZ', coverage: 'Permission',
});
denyLai('INT02_325', 'VIEWER_TINH', 'QA-AT-viewer-tinh', 'R-10: Viewer chỉ xem');
denyLai('INT02_326', 'HDND_TINH', 'QA-AT-hdnd-tinh', 'R-09: hồ sơ chưa từng gửi tới đơn vị này');
add({
  group: G.u2x, id: 'INT02_327', ref: 'R-19; D-28 Q-MTTQ-160',
  caseName: 'Bấm tiếp nhận lại hai lần liên tiếp chỉ ghi một lần', priority: 'P2',
  prerequisites: `${PRE_HUY}\n- Đã chạy INT02_323: biết vai, nút và mẫu request tiếp nhận lại. INT02_323 Failed/Blocked → Blocked`,
  testData: td({ Role: 'vai tiếp nhận lại tìm được ở INT02_323', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'tiếp nhận lại lặp lại', 'Dữ liệu': HS }),
  steps: steps([...HUY('INT02_327'), 'Đăng nhập vai tìm được ở INT02_323, bật Network + Preserve log; bấm nút tiếp nhận lại, double-click «Xác nhận» trên modal', 'Copy as cURL request tiếp nhận lại của bước 4, gửi lại một lần trên cùng hồ sơ bằng cookie của chính vai đó', 'Đăng nhập QA-AT-admin-super, mở «Lịch sử chuyển hồ sơ» và «Lịch sử xử lý chi tiết»']),
  expectedResult: `4. Network chỉ có một request tiếp nhận lại thành công; không HTTP 5xx\n5. Request lần hai bị từ chối hoặc không đổi gì (hồ sơ không còn ở trạng thái «Hủy tiếp nhận»); không 5xx\n6. Lịch sử có đúng một dòng tiếp nhận lại; trạng thái và đơn vị đang giữ nhất quán giữa màn chi tiết và danh sách\n   ${SAU}`,
  technique: 'ST', coverage: 'State transition',
});
add({
  group: G.u2x, id: 'TMP_4', ref: 'R-19; D-28 Q-MTTQ-160; D-29',
  caseName: 'Gửi lại request tiếp nhận lại vào hồ sơ «Hủy tiếp nhận» đã bị xóa mềm (ghi nhận)', priority: 'P2',
  prerequisites: `${PRE_HUY}\n- Thêm: admin (alias admin_A) để xóa mềm (R-31)\n- Đã chạy INT02_323: biết vai, nút và mẫu request tiếp nhận lại. INT02_323 Failed/Blocked → Blocked\n- Trước khi gửi: mở hồ sơ đích bằng admin, xác nhận tiền tố QA-AUTOTEST (R-33)`,
  testData: td({ Role: 'vai tiếp nhận lại tìm được ở INT02_323', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'tiếp nhận lại hồ sơ đã xóa mềm', 'Dữ liệu': HS }),
  steps: steps([...HUY('TMP_4'), 'Đăng nhập admin, xóa mềm hồ sơ; ở danh sách tick «Xem hồ sơ đã xóa» + Lọc, tìm theo mã', 'QA-AT-admin-super mở hồ sơ, xác nhận tiền tố QA-AUTOTEST', 'Gửi lại cURL tiếp nhận lại của INT02_323 bằng cookie của vai đó; thay header RequestVerificationToken / trường __RequestVerificationToken bằng token của chính vai đó; thay mọi chỗ chứa id thành id hồ sơ của case này', 'Đăng nhập QA-AT-admin-super, đọc trạng thái, lịch sử; kiểm hồ sơ còn trong «Xem hồ sơ đã xóa» không']),
  expectedResult: `4. Hồ sơ «Hủy tiếp nhận» xóa mềm được, có trong «Xem hồ sơ đã xóa». Không có nút Xóa → ghi nhận, Blocked\n5. Có tiền tố QA-AUTOTEST; không có → dừng, Blocked\n6. [ASSUMPTION — error guessing] bị từ chối. Tiếp nhận lại được → ghi nhận, báo QA, không chấm Failed (spec không nói). Phản hồi 400 lỗi antiforgery → Blocked (R-18)\n7. Ghi nhận trạng thái, có dòng tiếp nhận lại trong lịch sử không, hồ sơ còn trong «Xem hồ sơ đã xóa» không\n- ${SAN}\n★ Sau case: hồ sơ đã xóa ở bước 4; kiểm vẫn có trong «Xem hồ sơ đã xóa», không ở «Đang xử lý» và «Theo dõi». Còn → CLEANUP_FAILED`,
  technique: 'ST', coverage: 'State transition',
});
add({
  group: G.u2x, id: 'TMP_5', ref: 'R-19; D-28 Q-MTTQ-160',
  caseName: 'Hai phiên cùng tiếp nhận lại một hồ sơ thì chỉ một lần thành công', priority: 'P2',
  prerequisites: `${PRE_HUY}\n- Đã chạy INT02_323: biết vai và nút tiếp nhận lại. INT02_323 Failed/Blocked → Blocked`,
  testData: td({ Role: 'vai tiếp nhận lại tìm được ở INT02_323', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'tiếp nhận lại đồng thời từ hai phiên', 'Dữ liệu': HS }),
  steps: steps([...HUY('TMP_5'), 'Mở hai cửa sổ ẩn danh A và B, cả hai đăng nhập vai tìm được ở INT02_323 (INT02_323 có hai vai có nút → mỗi cửa sổ một vai), mở chi tiết hồ sơ, bật Network + Preserve log ở cả hai', 'Cửa sổ A bấm nút tiếp nhận lại, Xác nhận', 'Cửa sổ B (không tải lại trang) bấm nút tiếp nhận lại, Xác nhận', 'Đăng nhập QA-AT-admin-super, mở «Lịch sử chuyển hồ sơ» và «Lịch sử xử lý chi tiết»']),
  expectedResult: `5. A tiếp nhận lại thành công\n6. B bị từ chối hoặc có thông báo hồ sơ đã thay đổi / đã được tiếp nhận (chép nguyên văn); không 5xx. Fail nếu B cũng thành công và lịch sử có hai dòng tiếp nhận lại\n7. Lịch sử có đúng một dòng tiếp nhận lại; trạng thái và đơn vị đang giữ nhất quán giữa màn chi tiết và danh sách\n- ${SAN}\n${SAU}`,
  technique: 'ST', coverage: 'Error handling',
});

// ---------- UC-03 ----------
const PHU_311 = '- Nếu INT02_311 Failed/Blocked ở bước 3–4 (Sở không có «Nhập kết quả» hoặc bị từ chối quyền) → case này Blocked, không chấm Failed';
const U = (id, group, ref, caseName, priority, extra, them, kyVong, technique, coverage, opts = {}) => add({
  group, id, ref, caseName, priority,
  prerequisites: `${PRE_SO}\n${PHU_311}${opts.pre ? '\n' + opts.pre : ''}`,
  testData: td({ Role: 'SO_NGANH_UBND_TINH', Cấp: 'Tỉnh', 'Test type': opts.type || 'Positive', 'Thao tác': opts.thaoTac || 'hộp thoại «Thêm file đính kèm» của form «Nhập kết quả»', ...extra, 'Dữ liệu': HS }),
  steps: steps([`Dựng hồ sơ tới Sở NN theo INT02_311 bước 1–3 (hồ sơ mới, nội dung «QA-AUTOTEST ${id} <RUN_ID>»)`, ...them]),
  expectedResult: `${kyVong}${opts.khongDon ? '' : '\n' + SAU}`,
  technique, coverage,
});
const REF = 'Checklist §10.1; R-02d';
U('INT02_328', G.u3m, REF, 'Form «Nhập kết quả» và hộp thoại «Thêm file đính kèm» ở trạng thái mặc định', 'P3', {},
  ['Bấm «Nhập kết quả»; quan sát khối «Văn bản / File đính kèm»', 'Bấm «Thêm file đính kèm»; quan sát hộp thoại trước khi chọn gì'],
  '2. Khối có nút «Thêm file đính kèm» và chữ «Chưa có file đính kèm»\n3. - Hộp thoại có vùng chọn / kéo thả file, nút «Tải lên» và «Hủy»\n   - Chữ hướng dẫn trong hộp thoại: chép nguyên văn (R-20)\n   - Chưa có file nào được chọn sẵn', 'CL', 'Validation');
U('INT02_329', G.u3m, `${REF}; Q-MTTQ-169, Q-MTTQ-170`, 'Form «Nhập kết quả» — ghi chú định dạng và dung lượng file khớp hành vi thật', 'P3', {},
  ['Bấm «Nhập kết quả» → «Thêm file đính kèm»', 'Chép nguyên văn mọi ghi chú về định dạng, dung lượng, số file trong hộp thoại (nếu có); ghi thuộc tính accept / multiple của ô file trong hộp thoại #modalAddPetitionResultFiles (DevTools → Elements)', 'Đối chiếu với kết quả INT02_336, INT02_337, INT02_341, INT02_342 của cùng lượt'],
  '3. Ghi chú: chép nguyên văn, hoặc ghi «không có ghi chú»\n4. [PENDING Q-MTTQ-169, Q-MTTQ-170] ghi nhận ghi chú và hành vi có khớp nhau không; lệch thì ghi cả hai vế, không chấm Failed. Case nào trong INT02_336 / INT02_337 / INT02_341 / INT02_342 Blocked hoặc Not test thì phần đối chiếu tương ứng ghi Not test', 'CL', 'Validation', { pre: '- Chạy sau INT02_342 trong cùng lượt' });
U('INT02_330', G.u3m, REF, '«Sửa kết quả giải quyết» hiển thị file đang đính kèm', 'P2', { File: PDF('INT02_330') },
  [nhapKq('INT02_330'), 'Bấm «Sửa kết quả giải quyết»', 'Quan sát khối «Văn bản / File đính kèm» trên form sửa'],
  '2. «Tải lên» và «Lưu nháp» không bị từ chối quyền (đã phủ ở INT02_311)\n4. Form sửa liệt kê file QA-AUTOTEST-INT02_330.pdf đang đính (kèm «Preview» / «Xóa» hoặc liên kết tải); không hiện «Chưa có file đính kèm»', 'CL', 'Positive');
U('INT02_331', G.u3c, REF, 'Bấm vùng chọn file trong hộp thoại mở hộp chọn file của hệ điều hành', 'P3', {},
  ['Bấm «Nhập kết quả», nhập nội dung «QA-AUTOTEST kết quả INT02_331», bấm «Thêm file đính kèm»', 'Bấm vùng «Kéo thả tệp vào đây hoặc bấm để chọn», rồi đóng hộp chọn của hệ điều hành', 'Bấm «Hủy» trên hộp thoại'],
  '3. Hộp chọn file của hệ điều hành mở ra\n4. Hộp thoại đóng; nội dung form vẫn là «QA-AUTOTEST kết quả INT02_331»', 'CL', 'Positive');
U('INT02_332', G.u3c, REF, 'Chọn một file .pdf hợp lệ rồi «Tải lên» thì form hiện đúng tên file', 'P2', { File: PDF('INT02_332') },
  ['Bấm «Nhập kết quả» → «Thêm file đính kèm»', 'Chọn file QA-AUTOTEST-INT02_332.pdf', 'Bấm «Tải lên»'],
  `3. Hộp thoại hiện tên «QA-AUTOTEST-INT02_332.pdf». ${PDF_BI_TU_CHOI}\n4. Hộp thoại đóng; tên «QA-AUTOTEST-INT02_332.pdf» hiện dưới «File đính kèm» của form`, 'CL', 'Positive');
U('INT02_333', G.u3c, `${REF}; Q-MTTQ-171`, 'Chọn thêm file khác trong hộp thoại — ghi nhận thay thế hay cộng dồn; «Gỡ tệp» bỏ đúng file', 'P3', { 'File A': PDF('INT02_333'), 'File B': 'QA-AUTOTEST-INT02_333-b.pdf' },
  ['Bấm «Nhập kết quả» → «Thêm file đính kèm», chọn file A', 'Bấm vùng chọn file lần nữa, chọn file B', 'Bấm «Gỡ tệp» cạnh một file, quan sát danh sách'],
  '3. Ghi nhận danh sách trong hộp thoại: B thay A, hay có cả A và B (ô chọn nhiều file; số file tối đa chờ Q-MTTQ-171), không chấm\n4. File được gỡ biến khỏi danh sách; file còn lại giữ nguyên. Không có nút «Gỡ tệp» → ghi nhận, Not test bước này', 'CL', 'Positive');
U('INT02_334', G.u3c, REF, 'Mở hộp chọn file rồi đóng không chọn thì hộp thoại không đổi', 'P3', {},
  ['Bấm «Nhập kết quả» → «Thêm file đính kèm»', 'Bấm vùng chọn file, đóng hộp chọn (Cancel) không chọn gì'],
  '3. Hộp thoại vẫn ở trạng thái chưa chọn như INT02_328; không báo lỗi', 'CL', 'Positive');
U('INT02_335', G.u3c, REF, 'Đã chọn file, mở lại hộp chọn rồi Cancel thì vẫn giữ file đã chọn', 'P3', { File: PDF('INT02_335') },
  ['Bấm «Nhập kết quả» → «Thêm file đính kèm», chọn file QA-AUTOTEST-INT02_335.pdf', 'Bấm vùng chọn file lần nữa, Cancel', 'Ghi trình duyệt và phiên bản'],
  '3. Hộp thoại vẫn liệt kê QA-AUTOTEST-INT02_335.pdf (checklist §10.1). Lệch → ghi kèm trình duyệt/phiên bản: một số trình duyệt tự xóa lựa chọn khi Cancel, cần phân loại trước khi gọi là lỗi', 'CL', 'Positive');
U('INT02_336', G.u3f, REF, 'File không có phần mở rộng bị báo lỗi, không lưu được', 'P2', { File: 'QA-AUTOTEST-INT02_336 (nội dung PDF, không có phần mở rộng)' },
  ['Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_336», bấm «Thêm file đính kèm», chọn file QA-AUTOTEST-INT02_336 (hộp chọn lọc theo loại → đổi bộ lọc sang «All files (*.*)»; vẫn không chọn được → ghi nhận «chặn ở hộp chọn», bỏ bước 3)', 'Bấm «Tải lên»; ghi HTTP status request «Tải lên» (petition-result-files) nếu có', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `3. Có thông báo lỗi về định dạng file (chép nguyên văn); request «Tải lên» bị từ chối hoặc không gửi; file không hiện dưới «File đính kèm»\n4. Không có file QA-AUTOTEST-INT02_336 trên kết quả\n- ${SAN}`, 'EP', 'Negative', { type: 'Negative' });
U('INT02_337', G.u3f, REF, 'File hai đuôi .pdf.exe bị chặn, không lưu được', 'P1', { File: 'QA-AUTOTEST-INT02_337.pdf.exe (vài byte văn bản, không phải chương trình thật)' },
  ['Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_337», bấm «Thêm file đính kèm», chọn file QA-AUTOTEST-INT02_337.pdf.exe (không chọn được → ghi nhận «chặn ở hộp chọn», bỏ bước 3)', 'Bấm «Tải lên»; ghi HTTP status request «Tải lên» (petition-result-files) nếu có', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `2–3. Bị chặn: không chọn được, hoặc báo lỗi định dạng khi «Tải lên» (chép nguyên văn); file không hiện dưới «File đính kèm»\n4. Không có file .pdf.exe trên kết quả. Fail nếu file được lưu và tải về được\n- ${SAN}`, 'EP', 'Negative', { type: 'Negative' });
const tenFile = (id, ten, moTa, p) => U(id, G.u3t, REF, `Tên file ${moTa} hiển thị và tải về đúng tên`, p, { File: `«${ten}» (PDF ~20 KB)` },
  [`Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả ${id}», ${THEM_FILE(`«${ten}»`)}, bấm «Lưu nháp»`, 'Đăng nhập QA-AT-admin-super, xem tên file trên khối «Kết quả giải quyết», tải file'],
  `2. Tải lên và lưu được. ${PDF_BI_TU_CHOI}\n3. - Tên file hiển thị đúng «${ten}», không lỗi mã hóa (không ra ký tự «?», «Ã»), không vỡ khung\n   - File tải về giữ đúng tên, cùng dung lượng\n   - ${SAN}`, 'EP', 'Positive');
tenFile('INT02_338', 'Kết quả trả lời QA-AUTOTEST.pdf', 'tiếng Việt có dấu và dấu cách', 'P2');
tenFile('INT02_339', "QA-AUTOTEST '&%#().pdf", 'có ký tự đặc biệt', 'P2');
U('INT02_340', G.u3t, REF, 'Tên file dài 200 ký tự không làm vỡ giao diện', 'P3', { File: '«QA-AUTOTEST-INT02_340-» + chuỗi «a» + «.pdf», tổng 200 ký tự tính cả «.pdf»' },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_340», bấm «Thêm file đính kèm», chọn file tên 200 ký tự, bấm «Tải lên»; nếu file hiện dưới «File đính kèm» thì bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết», tải file'],
  `2. Tải lên và lưu được, hoặc báo lỗi tên quá dài (chép nguyên văn) — không phải lỗi kỹ thuật\n3. Nếu lưu: tên hiển thị không tràn khung (cắt «...» hoặc xuống dòng), tải về được\n- ${SAN}`, 'EP', 'Validation');
U('INT02_341', G.u3b, `${REF}; Q-MTTQ-170`, 'File 0 KB — ghi nhận hệ thống nhận hay chặn', 'P2', { File: 'QA-AUTOTEST-INT02_341-0kb.pdf (0 byte)' },
  ['Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_341», bấm «Thêm file đính kèm», chọn file 0 KB, bấm «Tải lên»; nếu file hiện dưới «File đính kèm» thì bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `2–3. [PENDING Q-MTTQ-170] ghi nhận: chặn ở hộp thoại / ở request «Tải lên» (chép thông báo, HTTP status) hay lưu (file tải về có 0 byte không)\n- ${SAN}`, 'BVA', 'Boundary', { type: 'Boundary' });
U('INT02_342', G.u3b, `${REF}; Q-MTTQ-170`, 'File 200 MB — không treo giao diện, lỗi vượt dung lượng có thông báo thân thiện', 'P2', { File: 'QA-AUTOTEST-INT02_342-200mb.pdf (200 MB, runner sinh lúc chạy, không lưu vào repo)' },
  ['Mở DevTools → Network, tick Preserve log', 'Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_342», bấm «Thêm file đính kèm», chọn file 200 MB, bấm «Tải lên»; bấm giờ đến khi có phản hồi', 'Ghi HTTP status và thời gian của request «Tải lên» (petition-result-files); chặn ngay trong hộp thoại, không gửi request → ghi nhận nguyên văn', 'Nếu file hiện dưới «File đính kèm»: bấm «Lưu nháp». Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `3. Nếu bị chặn (kể cả HTTP 413 từ máy chủ / proxy): thông báo tiếng Việt nói về dung lượng file (chép nguyên văn). Fail nếu là trang trắng, trang lỗi máy chủ/proxy thô (413 của IIS/nginx), hoặc mất nội dung đã nhập trên form\n4. Ghi status và thời gian tới khi có phản hồi (không chấm theo ngưỡng); request kết thúc mà màn không đổi gì → ghi nhận, báo QA\n5. Nếu tải lên được: [PENDING Q-MTTQ-170] ghi nhận, không chấm\n- ${SAN}`, 'BVA', 'Boundary', { type: 'Boundary', pre: TAI_NANG });
U('INT02_343', G.u3l, `${REF}; Q-MTTQ-171`, 'Lưu kết quả không chọn file — ghi nhận file có bắt buộc không', 'P2', {},
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_343», không bấm «Thêm file đính kèm», bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `2–3. [PENDING Q-MTTQ-171] ghi nhận: lưu được không kèm file, hay báo bắt buộc chọn file (chép nguyên văn)\n- ${SAN}`, 'CL', 'Validation');
U('INT02_344', G.u3l, REF, 'Xóa file đã đính ở «Sửa kết quả giải quyết» thì file không còn trên kết quả', 'P2', { File: PDF('INT02_344') },
  [nhapKq('INT02_344'), 'Bấm «Sửa kết quả giải quyết»', 'Bật Network + Preserve log; bấm «Xóa» cạnh QA-AUTOTEST-INT02_344.pdf (có hộp xác nhận → Xác nhận); ghi request phát sinh', 'Bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  '4. Không có nút «Xóa» → ghi nhận «không có nút», case Not test cho phần xóa. Có nút: ghi nhận file biến khỏi danh sách ngay không, có request xóa gửi đi ngay hay chờ «Lưu nháp»\n5. Lưu được; báo bắt buộc có file → ghi nhận nguyên văn, gắn Q-MTTQ-171, không chấm\n6. Có nút và đã xóa: khối «Kết quả giải quyết» không còn file QA-AUTOTEST-INT02_344.pdf; nội dung kết quả giữ nguyên', 'CL', 'Positive');
const PHU_20MB = '- Chạy sau INT02_342. File 20 MB bị từ chối vì dung lượng (thông báo vượt dung lượng / 413) → Blocked, chép thông báo, gắn Q-MTTQ-170, không chấm các bước sau';
U('INT02_345', G.u3x, REF, '«Tải lên» file 20 MB có trạng thái đang tải (ghi nhận)', 'P3', { File: 'QA-AUTOTEST-INT02_345-20mb.pdf (20 MB, runner sinh lúc chạy)' },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_345», bấm «Thêm file đính kèm», chọn file 20 MB, bấm «Tải lên»', 'Quan sát hộp thoại trong lúc chờ'],
  `3. Ghi nhận có thanh tiến trình / chữ «đang tải» / nút «Tải lên» bị khóa hay không (checklist §10.1, không chấm)\n- ${SAN}`, 'CL', 'Positive', { pre: `${TAI_NANG}\n${PHU_20MB}` });
U('INT02_346', G.u3x, REF, 'Bấm «Tải lên» lần nữa khi file đang tải không tạo hai bản file', 'P2', { File: 'QA-AUTOTEST-INT02_346-20mb.pdf (20 MB)' },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_346», bấm «Thêm file đính kèm», chọn file 20 MB', 'Bật Network + tick Preserve log, bấm «Tải lên» rồi bấm thêm 2 lần liên tiếp khi request đầu chưa xong', 'Bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết» và «Lịch sử xử lý chi tiết»'],
  `3. Ghi nhận: nút bị khóa, hay gửi nhiều request (đếm số request «Tải lên» petition-result-files)\n4. Dưới «File đính kèm» có đúng một file QA-AUTOTEST-INT02_346-20mb.pdf\n5. Kết quả có đúng một nội dung và một file; lịch sử không có dòng nhập kết quả lặp\n- ${SAN}`, 'CL', 'Error handling', { type: 'Negative', pre: `${TAI_NANG}\n${PHU_20MB}` });
U('INT02_347', G.u3x, REF, 'Mất mạng giữa lúc tải file không để lại kết quả hỏng (giả lập, ghi nhận)', 'P3', { File: 'QA-AUTOTEST-INT02_347-20mb.pdf (20 MB)' },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_347», bấm «Thêm file đính kèm», chọn file 20 MB', 'Bấm «Tải lên»; khi request đang gửi, DevTools → Network → Offline', 'Bật lại mạng (No throttling), tải lại trang', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  '3. [ASSUMPTION — error guessing] có thông báo lỗi kết nối, không treo (giả lập mạng — chỉ ghi nhận, R-21)\n5. Không có kết quả nửa vời: hoặc chưa có kết quả, hoặc có đủ nội dung + file tải được. File hỏng / 0 byte → ghi nhận, báo QA', 'CL', 'Error handling', { type: 'Negative', pre: `${TAI_NANG}\n${PHU_20MB}` });
U('INT02_348', G.u3x, REF, 'F5 khi đã chọn file trong hộp thoại nhưng chưa «Tải lên» thì không lưu gì', 'P3', { File: PDF('INT02_348') },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_348», bấm «Thêm file đính kèm», chọn file (không bấm «Tải lên»)', 'Nhấn F5 (xác nhận rời trang nếu trình duyệt hỏi)', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  '3. Trang tải lại, hộp thoại và form đóng\n4. Chưa có kết quả giải quyết, không có file', 'CL', 'Positive');
add({
  group: G.u3a, id: 'INT02_349', ref: `${REF}; R-09, R-10`,
  caseName: 'Đường dẫn tải file kết quả bị chặn khi chưa đăng nhập và với Viewer đơn vị không liên quan', priority: 'P0',
  prerequisites: `${PRE_SO}\n${PHU_311}\n- QA-AT-viewer-dv được gán đơn vị khác Sở Nông nghiệp và Môi trường (kiểm bằng admin trước khi chạy; trùng → Blocked)`,
  testData: td({ Role: 'Khách chưa đăng nhập; VIEWER_DON_VI', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'mở đường dẫn tải file kết quả', File: PDF('INT02_349'), 'Dữ liệu': HS }),
  steps: steps(['Dựng hồ sơ tới Sở NN theo INT02_311 bước 1–3', nhapKq('INT02_349'), 'Chuột phải liên kết file → Sao chép địa chỉ; QA-AT-songanh mở đường dẫn đó (đối chứng)', 'Mở cửa sổ ẩn danh (chưa đăng nhập), dán đường dẫn', 'Đăng nhập QA-AT-viewer-dv trong cửa sổ ẩn danh mới, dán đường dẫn']),
  expectedResult: `3. Sở tải được file (đối chứng: đường dẫn đúng)\n4. Không tải được: chuyển trang đăng nhập hoặc 401/403. Fail nếu tải về được file\n5. Không tải được: 403 / «Từ chối truy cập». Fail nếu tải về được file\n- Thông báo không lộ tên file thật trên máy chủ, không stack trace\n${SAU}`,
  technique: 'AUTHZ', coverage: 'Permission',
});
U('INT02_350', G.u3a, REF, 'Tải file kết quả trả đúng tên, đúng loại nội dung và tải xuống thay vì chạy trong trình duyệt', 'P1', { File: PDF('INT02_350') },
  [nhapKq('INT02_350'), 'Bật Network, bấm tải file QA-AUTOTEST-INT02_350.pdf; xem response headers'],
  '3. - Content-Disposition có «attachment» và filename đúng «QA-AUTOTEST-INT02_350.pdf»\n   - Content-Type là application/pdf; nếu là application/octet-stream thì ghi nhận, không chấm\n   - Có X-Content-Type-Options: nosniff — không có thì ghi nhận, không chấm\n   - File tải về cùng dung lượng với file gốc', 'AUTHZ', 'Positive');
const XEM_SEC = 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết», thử tải / mở file nếu đã lưu';
const sec = (id, caseName, file, kyVong, o = {}) => U(id, G.u3s, `${REF} (bảo mật upload)`, caseName, 'P1', { File: file },
  o.buoc || [`Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả ${id}», bấm «Thêm file đính kèm», chọn file, bấm «Tải lên» (ghi HTTP status request «Tải lên»); nếu file hiện dưới «File đính kèm» thì bấm «Lưu nháp»`, XEM_SEC, ...(o.them || [])],
  `${kyVong}\n- ${SAN}`, 'EG', 'Error handling', { type: 'Negative', pre: o.pre ? `${LANE_SEC}\n${o.pre}` : LANE_SEC });
sec('INT02_351', 'File thử EICAR bị chặn hoặc bị quét khi lưu kết quả', 'QA-AUTOTEST-INT02_351-eicar.pdf chứa chuỗi thử chuẩn EICAR (không phải mã độc thật)',
  '2. [ASSUMPTION — error guessing] Bị từ chối hoặc bị quét/cách ly (chép thông báo). Lưu được → ghi nhận, báo QA, không chấm Failed (chờ Q-MTTQ-173 về yêu cầu quét mã độc)\n3. Nếu lưu: ghi file tải về còn nguyên chuỗi EICAR không',
  { pre: '- Sinh file ngay trước khi chọn, trong thư mục được Windows Defender loại trừ; file bị xóa trước khi chọn → Blocked (máy chạy)\n- Yêu cầu quét mã độc khi upload chưa chốt: Q-MTTQ-173' });
sec('INT02_352', 'File nén lồng nhiều lớp (zip bomb nhỏ) không làm treo hệ thống', 'QA-AUTOTEST-INT02_352-nested.zip — nén lồng 5 lớp, giải nén ra ~100 MB',
  '2. Bị từ chối theo định dạng, hoặc lưu được nhưng máy chủ không giải nén. Không có HTTP 5xx. Ghi thời gian phản hồi đo được, không chấm theo ngưỡng\n4. Hai trang tải xong, không 5xx, không báo hết thời gian chờ',
  { them: ['QA-AT-admin-super mở /admin/Petitions và chi tiết một hồ sơ QA-AUTOTEST khác'] });
sec('INT02_353', 'Tên file chứa «../», «<script>», byte rỗng bị từ chối hoặc làm sạch', 'File gốc QA-AUTOTEST-INT02_353.pdf; tên thử đưa vào filename= của request: «../QA-AUTOTEST-INT02_353.pdf», «<script>document.title=\'XSS\'</script>.pdf», «QA-AUTOTEST-INT02_353.php» + byte 0x00 + «.pdf»',
  '3–5. Mỗi request bị từ chối (4xx, có thông báo) hoặc lưu với tên đã làm sạch; không 5xx. Phản hồi 400 lỗi antiforgery → Blocked (R-18)\n6. Tên hiển thị dạng văn bản thuần, không render HTML (payload theo learnings R-19 của gen-testcase); tiêu đề tab không thành «XSS»; đường dẫn tải không chứa «../» hay «%2e%2e»',
  { buoc: ['Bật Network + Preserve log. «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_353», bấm «Thêm file đính kèm», chọn QA-AUTOTEST-INT02_353.pdf, bấm «Tải lên». Copy as cURL request «Tải lên» (POST /api/app/petition-assignment/petition-result-files/{id}, multipart)', 'Gửi lại cURL bằng chính phiên QA-AT-songanh, chỉ sửa filename= trong phần multipart thành «../QA-AUTOTEST-INT02_353.pdf»', 'Lặp bước 3 với filename «<script>document.title=\'XSS\'</script>.pdf»', 'Lặp bước 3 với filename «QA-AUTOTEST-INT02_353.php» + byte 0x00 + «.pdf» (gửi body bằng --data-binary @file)', 'QA-AT-songanh tải lại trang, bấm «Lưu nháp»; đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết», tải file'] });
sec('INT02_354', 'File SVG / HTML có script và file polyglot không thực thi khi mở hoặc tải', 'QA-AUTOTEST-INT02_354.svg và QA-AUTOTEST-INT02_354.html chứa <script>document.title=\'XSS\'</script>; QA-AUTOTEST-INT02_354-polyglot.pdf (vừa là PDF vừa chứa HTML)',
  '2. Bị từ chối theo định dạng, hoặc lưu được\n3. Nếu lưu: mở / tải không chạy script (tiêu đề tab không đổi thành «XSS», Console không có lỗi từ script), tải về dạng attachment');

// ---------- UC-03 Đã tải lên nhưng không lưu (QA duyệt #16, lượt 6) ----------
U('INT02_355', G.u3h, `${REF}; Q-MTTQ-175`, 'Đã «Tải lên» file rồi «Hủy» form không lưu — ghi nhận file còn hay mất', 'P2', { File: PDF('INT02_355') },
  ['Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_355», bấm «Thêm file đính kèm», chọn QA-AUTOTEST-INT02_355.pdf, bấm «Tải lên»; ghi HTTP status và documentId trong phản hồi', 'Bấm «Hủy» trên form (không bấm «Lưu nháp»)', 'Tải lại trang, bấm «Nhập kết quả» lần nữa, quan sát khối «Văn bản / File đính kèm»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `2. «Tải lên» trả 2xx, file hiện dưới «File đính kèm». Không tải lên được → Blocked\n3. Form đóng, không lỗi\n4–5. [PENDING Q-MTTQ-175] ghi nhận: file còn trên form / trên khối «Kết quả giải quyết» không; không chấm\n- ${SAN}`, 'CL', 'Error handling', { type: 'Negative' });

// ---------- UC-03 Văn bản hồ sơ (có số/ngày) — QA duyệt §8 lượt 7 + Jordan #1–#4, #12, #13, #15, #17–#20 lượt 8 (ID nguồn 356–369 → 361–374) ----------
const REF_VB = 'Dò UI 08/10 13:33 (ô «Đây là văn bản hồ sơ (có số/ngày)»); R-02d';
const moHop = (id) => `Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả ${id}», bấm «Thêm file đính kèm», chọn QA-AUTOTEST-${id}.pdf`;
const vbTick = () => 'Tick ô «Đây là văn bản hồ sơ (có số/ngày)»';
const TAI_VB = 'Bấm «Tải lên»; ghi HTTP status và phản hồi request «Tải lên» (chép tên trường thực tế chứa số và ngày văn bản)';
const LUU_VB = 'Nếu file hiện dưới «File đính kèm»: bấm «Lưu nháp». Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»';
const XEM_VB = (id) => `QA-AT-songanh tải lại trang hồ sơ, bấm «Sửa kết quả giải quyết», xem dòng QA-AUTOTEST-${id}.pdf trong bảng «Văn bản / File đính kèm»`;
const PRE_VB = '- Q-MTTQ-177: độ dài / định dạng «Số văn bản», «Ngày văn bản» chưa có spec';
const BA = (id) => `QA-AUTOTEST-${id}-a.pdf, QA-AUTOTEST-${id}-b.pdf, QA-AUTOTEST-${id}-c.pdf (PDF ~20 KB, nội dung khác nhau, runner sinh lúc chạy)`;
const PHU_BA = '- Chọn được 3 file một lần trong hộp chọn (ô có multiple — dò 13:33). Không chọn được → Blocked';
U('INT02_356', G.u3v, REF_VB, 'Ô tick «Đây là văn bản hồ sơ» mặc định bỏ trống, chưa hiện ô số và ngày văn bản', 'P3', {},
  ['Bấm «Nhập kết quả» → «Thêm file đính kèm»', 'Quan sát ô tick «Đây là văn bản hồ sơ (có số/ngày)» và chữ bên dưới'],
  '2. Hộp thoại mở\n3. - Ô tick chưa được tick\n   - Không thấy ô «Số văn bản», «Ngày văn bản»\n   - Chữ hướng dẫn gần ô tick (nếu có): chép nguyên văn (R-20); không có → ghi «không có»', 'CL', 'Validation');
U('INT02_357', G.u3v, REF_VB, 'Tick / bỏ tick «Đây là văn bản hồ sơ» thì ô số và ngày văn bản hiện / ẩn theo', 'P3', { File: PDF('INT02_357'), 'Số văn bản': 'QA-AUTOTEST-INT02_357/VB' },
  [moHop('INT02_357'), vbTick(), 'Nhập «Số văn bản» «QA-AUTOTEST-INT02_357/VB»', 'Bỏ tick', 'Tick lại', 'Bấm «Hủy» trên hộp thoại'],
  '3. Hiện ô «Số văn bản *» và «Ngày văn bản»\n5. Hai ô ẩn\n6. Hai ô hiện lại; giá trị «QA-AUTOTEST-INT02_357/VB» còn hay bị xóa: ghi nhận, không chấm\n7. Hộp thoại đóng; dưới «File đính kèm» chưa có file', 'CL', 'Positive');
U('INT02_358', G.u3v, REF_VB, 'Tick «Đây là văn bản hồ sơ» mà bỏ trống «Số văn bản» thì không tải lên được', 'P2', { File: PDF('INT02_358'), 'Số văn bản': '(trống)', 'Ngày văn bản': 'ngày chạy' },
  [`Bật Network + Preserve log. ${moHop('INT02_358')}`, `${vbTick()}, để trống «Số văn bản», chọn «Ngày văn bản» = ngày chạy`, 'Bấm «Tải lên»'],
  `4. Bị chặn: thông báo bắt buộc nhập số văn bản (chép nguyên văn); không có request «Tải lên» trả 2xx; file không hiện dưới «File đính kèm». Fail nếu file tải lên được khi số văn bản trống (nhãn «Số văn bản *» đánh dấu bắt buộc)\n- ${SAN}`, 'CL', 'Validation', { type: 'Negative' });
U('INT02_359', G.u3v, REF_VB, 'Tải lên file kèm số và ngày văn bản thì kết quả giải quyết lưu đúng số, ngày', 'P1', { File: PDF('INT02_359'), 'Số văn bản': 'QA-AUTOTEST-INT02_359/VB', 'Ngày văn bản': 'ngày chạy' },
  [`Bật Network + Preserve log. ${moHop('INT02_359')}`, `${vbTick()}, nhập «Số văn bản» «QA-AUTOTEST-INT02_359/VB», «Ngày văn bản» = ngày chạy (ghi định dạng ô yêu cầu)`, TAI_VB, LUU_VB, XEM_VB('INT02_359')],
  '4. «Tải lên» trả 2xx; thân phản hồi chứa chuỗi «QA-AUTOTEST-INT02_359/VB» (chép tên trường thực tế); ngày văn bản trong phản hồi: chép nguyên giá trị. Lệch một ngày so với ngày đã chọn (đổi múi giờ) → ghi nhận, báo QA, không chấm. Phản hồi không chứa số văn bản → ghi nhận, kiểm tiếp ở bước 6. File hiện dưới «File đính kèm». Không tải lên được → Blocked, chép thông báo\n5. - Khối «Kết quả giải quyết» có file QA-AUTOTEST-INT02_359.pdf\n   - Số và ngày văn bản hiện ở đâu, định dạng gì: chép nguyên văn (R-20)\n6. Cột «Văn bản» (hoặc vị trí khác) hiện «QA-AUTOTEST-INT02_359/VB» và ngày văn bản; chép nguyên văn cách hiển thị. Fail nếu phản hồi bước 4 có số văn bản mà sau «Lưu nháp» + tải lại thì không còn ở cả form sửa lẫn khối «Kết quả giải quyết» (mất dữ liệu khi lưu). Cả bước 4 và bước 6 đều không thấy số → ghi nhận, báo QA, không chấm', 'CL', 'Positive', { pre: PRE_VB });
const vbBien = (id, ten, p, du, ky, o = {}) => U(id, G.u3v, `${REF_VB}; Q-MTTQ-177`, ten, p, { File: PDF(id), ...du },
  [`Bật Network + Preserve log. ${moHop(id)}`, `${vbTick()}, ${Object.entries(du).map(([k, v]) => `«${k}» ${v}`).join(', ')}`, TAI_VB, LUU_VB, ...(o.them || [])],
  `${ky}\n4–5. [PENDING Q-MTTQ-177] ghi nhận: tải lên được không (chép thông báo nếu bị chặn), giá trị lưu trong phản hồi và trên khối «Kết quả giải quyết»; không chấm${o.kyThem ? '\n' + o.kyThem : ''}\n- ${SAN}`, 'CL', 'Validation', { type: o.type || 'Boundary', pre: PRE_VB });
vbBien('INT02_360', '«Số văn bản» dài 128 ký tự — ghi nhận nhận hay cắt', 'P3', { 'Số văn bản': '«QA-AUTOTEST-INT02_360-» + chuỗi «a», tổng 128 ký tự (dán)', 'Ngày văn bản': 'ngày chạy' },
  '3. Ghi nhận ô giữ lại bao nhiêu ký tự (DOM có maxlength 128 — quan sát, chưa phải spec)');
U('INT02_361', G.u3v, `${REF_VB}; Q-MTTQ-177`, '«Số văn bản» dài 129 ký tự gửi thẳng lên máy chủ — ghi nhận từ chối, cắt hay lưu đủ', 'P3', { File: PDF('INT02_361'), 'Số văn bản': '«QA-AUTOTEST-INT02_361-» + chuỗi «a», tổng 129 ký tự', 'Ngày văn bản': 'ngày chạy' },
  [`Bật Network + Preserve log. ${moHop('INT02_361')}`, `${vbTick()}, dán chuỗi 129 ký tự vào «Số văn bản», chọn «Ngày văn bản» ngày chạy; ghi số ký tự ô giữ lại`, 'Bấm «Tải lên»; ghi HTTP status và phản hồi', 'Copy as cURL request «Tải lên» (POST /api/app/petition-assignment/petition-result-files/{id}, multipart). Gửi lại bằng chính phiên QA-AT-songanh, chỉ sửa phần chứa số văn bản (tên trong DOM: DocumentNumber; chép tên thực tế trong cURL) thành «QA-AUTOTEST-INT02_361-» + «a», tổng 129 ký tự. Ghi HTTP status và thân phản hồi', LUU_VB],
  `3. Ghi số ký tự ô giữ (maxlength 128 là quan sát DOM, chưa phải spec)\n5. [PENDING Q-MTTQ-177] ghi nhận máy chủ từ chối (chép mã, thông báo), cắt còn bao nhiêu ký tự, hay lưu đủ 129. Phản hồi 400 lỗi antiforgery → Blocked (R-18)\n- ${SAN}\n- Ghi documentId của cả hai lần tải lên vào kết quả dọn`, 'CL', 'Validation', { type: 'Boundary', pre: PRE_VB });
vbBien('INT02_362', '«Ngày văn bản» bỏ trống khi có số văn bản — ghi nhận', 'P3', { 'Số văn bản': 'QA-AUTOTEST-INT02_362/VB', 'Ngày văn bản': '(trống)' },
  '3. Ô ngày để trống, không báo lỗi tại chỗ hoặc có báo (chép nguyên văn)', { type: 'Negative' });
vbBien('INT02_363', '«Ngày văn bản» là ngày mai — ghi nhận', 'P3', { 'Số văn bản': 'QA-AUTOTEST-INT02_363/VB', 'Ngày văn bản': 'ngày chạy + 1 ngày' },
  '3. Ghi nhận bộ chọn ngày có cho chọn ngày mai không');
vbBien('INT02_364', '«Ngày văn bản» gõ ngày không tồn tại «31/02/2026» — ghi nhận', 'P3', { 'Số văn bản': 'QA-AUTOTEST-INT02_364/VB', 'Ngày văn bản': '«31/02/2026» gõ trực tiếp; ghi type của input DocumentDate (DevTools)' },
  '3. Ghi nhận ô có cho gõ không (bộ chọn ngày không cho gõ → ghi «không gõ được», bỏ bước 4–5, Not test), giá trị hiển thị sau khi rời ô. Gõ được nhưng rời ô thì ô rỗng → ghi «trình duyệt bỏ giá trị», bước 4–5 ghi Not test (trùng INT02_362), làm bước 6',
  { them: ['Copy as cURL request «Tải lên», sửa phần ngày văn bản thành «2026-02-31», gửi lại bằng phiên QA-AT-songanh'], kyThem: '6. [PENDING Q-MTTQ-177] ghi nhận từ chối hay lưu (chép giá trị lưu: ngày bị trôi sang tháng 3 / 01/01/0001 → ghi nhận, báo QA); không 5xx; 400 antiforgery → Blocked (R-18)' });
U('INT02_365', G.u3v, `${REF_VB}; Q-MTTQ-177`, '«Số văn bản» có ký tự đặc biệt hiển thị đúng nguyên chuỗi', 'P2', { File: PDF('INT02_365'), 'Số văn bản': "QA-AUTOTEST '&%#/2026-INT02_365", 'Ngày văn bản': 'ngày chạy' },
  [`Bật Network + Preserve log. ${moHop('INT02_365')}`, `${vbTick()}, nhập «Số văn bản» «QA-AUTOTEST '&%#/2026-INT02_365», «Ngày văn bản» ngày chạy`, TAI_VB, LUU_VB, XEM_VB('INT02_365')],
  `4. «Tải lên» trả 2xx. Bị từ chối vì ký tự → chép thông báo, ghi nhận, gắn Q-MTTQ-177, không chấm bước 5–6\n5–6. Khối «Kết quả giải quyết» và form sửa hiển thị đúng nguyên chuỗi «QA-AUTOTEST '&%#/2026-INT02_365», không lỗi mã hóa (không «&amp;», «&#39;», «?»)\n- ${SAN}`, 'EP', 'Validation', { pre: PRE_VB });
U('INT02_366', G.u3v, REF_VB, 'Nhập số văn bản rồi bỏ tick «Đây là văn bản hồ sơ» — ghi nhận số có bị gửi kèm file thường không', 'P2', { File: PDF('INT02_366'), 'Số văn bản': 'QA-AUTOTEST-INT02_366/VB (nhập rồi bỏ tick)' },
  [`Bật Network + Preserve log. ${moHop('INT02_366')}`, `${vbTick()}, nhập «Số văn bản» «QA-AUTOTEST-INT02_366/VB», chọn «Ngày văn bản» ngày chạy, rồi bỏ tick`, 'Bấm «Tải lên»; xem Payload request multipart (Network → Payload): phần AsDocument và số văn bản', LUU_VB, XEM_VB('INT02_366')],
  `4. Ghi nhận request có mang số văn bản / AsDocument không\n6. Ghi nhận cột «Văn bản» có hiện «QA-AUTOTEST-INT02_366/VB» không. Mang số khi đã bỏ tick → báo QA, mở câu hỏi mới trong pending/ (mã kế tiếp sau số lớn nhất của sổ), không chấm Failed\n- ${SAN}`, 'CL', 'Error handling', { type: 'Negative' });
vbBien('INT02_367', '«Số văn bản» chỉ có dấu cách — ghi nhận bị chặn như để trống hay không', 'P3', { 'Số văn bản': '«   » (3 dấu cách)', 'Ngày văn bản': 'ngày chạy' },
  '3. Ghi nhận bị chặn như để trống (chép thông báo, so INT02_358) hay tải lên được (chép giá trị lưu); tải lên được → báo QA', { type: 'Negative' });
U('INT02_368', G.u3v, `${REF_VB}; Q-MTTQ-178`, 'Tick văn bản hồ sơ khi chọn 3 file một lần — ghi nhận số và ngày gắn cho file nào', 'P3', { File: BA('INT02_368'), 'Số văn bản': 'QA-AUTOTEST-INT02_368/VB', 'Ngày văn bản': 'ngày chạy' },
  ['Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_368», bấm «Thêm file đính kèm», chọn cùng lúc 3 file -a.pdf, -b.pdf, -c.pdf (Ctrl+click)', `${vbTick()}, nhập «Số văn bản» «QA-AUTOTEST-INT02_368/VB», «Ngày văn bản» ngày chạy`, TAI_VB, LUU_VB, 'QA-AT-songanh tải lại trang hồ sơ, bấm «Sửa kết quả giải quyết», chép cột «Văn bản» của từng dòng file'],
  `4–6. [PENDING Q-MTTQ-178] ghi nhận: số/ngày gắn cho cả 3 file, chỉ 1 file (file nào), hay bị chặn (chép thông báo); không chấm\n- ${SAN}`, 'CL', 'Validation', { pre: PHU_BA });

U('INT02_369', G.u3vs, `${REF_VB} (bảo mật upload)`, '«Số văn bản» chứa script không thực thi khi hiển thị', 'P1', { File: PDF('INT02_369'), 'Số văn bản': "<script>document.title='XSS'</script>", 'Ngày văn bản': 'ngày chạy' },
  [`Bật Network + Preserve log. ${moHop('INT02_369')}`, `${vbTick()}, nhập «Số văn bản» «<script>document.title='XSS'</script>», «Ngày văn bản» ngày chạy`, TAI_VB, LUU_VB, XEM_VB('INT02_369')],
  `4. Bị từ chối (chép thông báo) hoặc tải lên được\n5–6. Nếu lưu: hiển thị dạng văn bản thuần, tiêu đề tab không đổi thành «XSS», Console không có lỗi từ script\n- ${SAN}`, 'EG', 'Error handling', { type: 'Negative', pre: LANE_SEC });
// ---------- UC-03 Nhiều file (§10.2) — QA duyệt §8 lượt 7 + Jordan #5–#11, #14, #16 lượt 8 (ID nguồn 370–385 → 375–390) ----------
const REF_N = 'Checklist §10.2; R-02d';
const HAI = (id) => `QA-AUTOTEST-${id}-a.pdf, QA-AUTOTEST-${id}-b.pdf (PDF ~20 KB, nội dung khác nhau, runner sinh lúc chạy)`;
const taiBa = (id) => `Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả ${id}», bấm «Thêm file đính kèm», chọn cùng lúc 3 file -a.pdf, -b.pdf, -c.pdf (Ctrl+click), bấm «Tải lên»; dưới «File đính kèm» có 3 file`;
const haiLuot = (id) => `bấm «Thêm file đính kèm», chọn QA-AUTOTEST-${id}-a.pdf, bấm «Tải lên»; bấm «Thêm file đính kèm» lần nữa, chọn QA-AUTOTEST-${id}-b.pdf, bấm «Tải lên»`;
const XEM_N = 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết», tải từng file';
const PHU_XOA = '- Sau «Tải lên» không thấy nút «Xóa» cạnh file (dò 13:33 đã thấy «Preview», «Xóa») → chép danh sách nút, Blocked, báo QA';
const PHU_XOA_SUA = '- Nếu INT02_344 ghi nhận không có nút «Xóa» cạnh file trên form «Sửa kết quả giải quyết» → case này Not test\n- Chạy sau INT02_344 trong cùng lượt';
const PHU_371 = '- Nếu INT02_371 Failed/Blocked (lượt tải sau làm mất file lượt trước) → case này Blocked';
U('INT02_370', G.u3n, REF_N, 'Chọn 3 file một lần rồi «Tải lên» thì kết quả lưu đủ 3 file', 'P2', { File: BA('INT02_370') },
  ['Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_370», bấm «Thêm file đính kèm», chọn cùng lúc 3 file (Ctrl+click)', 'Bấm «Tải lên»', 'Bấm «Lưu nháp»', XEM_N],
  '2. Hộp thoại liệt kê đủ 3 tên file\n3. Hộp thoại đóng; dưới «File đính kèm» có đủ 3 tên; ghi số request «Tải lên» (một request mang 3 file hay 3 request)\n5. Khối có đủ 3 file; mỗi file tải về đúng tên, cùng dung lượng với file gốc', 'CL', 'Positive', { pre: PHU_BA });
U('INT02_371', G.u3n, REF_N, 'Tải lên hai lượt liên tiếp thì lượt sau không thay file của lượt trước', 'P2', { File: HAI('INT02_371') },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_371», bấm «Thêm file đính kèm», chọn -a.pdf, bấm «Tải lên»', 'Bấm «Thêm file đính kèm» lần nữa, chọn -b.pdf, bấm «Tải lên»', 'Bấm «Lưu nháp»', XEM_N],
  '2. Dưới «File đính kèm» có -a.pdf\n3. Dưới «File đính kèm» có cả -a.pdf và -b.pdf\n5. Khối có đủ 2 file, tải về đúng', 'CL', 'Positive');
const xoaMot = (id, viTri, p) => U(id, G.u3n, REF_N, `Xóa file đứng ${viTri} trong 3 file rồi lưu thì chỉ file đó mất`, p, { File: BA(id), 'File xóa': `file đứng ${viTri} danh sách sau «Tải lên» (ghi tên ở bước 3)` },
  [taiBa(id), `Ghi tên ba file theo thứ tự hiển thị; gọi file đứng ${viTri} là X. Bấm «Xóa» cạnh X (có hộp xác nhận → Xác nhận)`, 'Bấm «Lưu nháp»', XEM_N],
  '3. X biến khỏi danh sách; hai file còn lại giữ nguyên tên và thứ tự\n5. Khối có đúng 2 file, trùng tên hai file còn lại đã ghi ở bước 3, không có X; mỗi file tải về cùng dung lượng file gốc', 'CL', 'Positive', { pre: `${PHU_BA}\n${PHU_XOA}` });
xoaMot('INT02_372', 'đầu', 'P2');
xoaMot('INT02_373', 'giữa', 'P3');
xoaMot('INT02_374', 'cuối', 'P3');
U('INT02_375', G.u3n, `${REF_N}; Q-MTTQ-171`, 'Xóa cả 3 file rồi lưu kết quả', 'P2', { File: BA('INT02_375') },
  [taiBa('INT02_375'), 'Lần lượt bấm «Xóa» cạnh cả 3 file (Xác nhận nếu hỏi)', 'Bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  '3. Danh sách về «Chưa có file đính kèm»\n4. Lưu được; báo bắt buộc có file → ghi nhận nguyên văn, gắn Q-MTTQ-171, không chấm\n5. Nếu đã lưu: khối có nội dung, không còn file nào', 'CL', 'Positive', { pre: `${PHU_BA}\n${PHU_XOA}` });
const xoaRoiBo = (id, cach, ten, p, ky4) => U(id, G.u3n, REF_N, `Xóa file trên form sửa rồi ${ten} — file đã lưu còn nguyên hay mất (theo cách «Xóa» hoạt động)`, p, { File: HAI(id) },
  [`Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả ${id}», ${haiLuot(id)}, bấm «Lưu nháp»`, 'Bấm «Sửa kết quả giải quyết», bấm «Xóa» cạnh -a.pdf (Xác nhận nếu hỏi)', cach, 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `4. ${ky4}\n5. - INT02_344 ghi nhận «Xóa» chỉ áp khi Lưu: khối còn đủ -a.pdf và -b.pdf (checklist §10.2). Fail nếu -a.pdf mất\n   - INT02_344 ghi nhận «Xóa» gửi request ngay: ghi nhận -a.pdf còn hay mất, không chấm`, 'CL', 'Error handling', { type: 'Negative', pre: `${PHU_XOA_SUA}\n${PHU_371}` });
xoaRoiBo('INT02_376', 'Đóng form không lưu bằng nút hủy/đóng của chính form (không bấm «Lưu nháp», «Lưu kết quả»); chép nguyên văn tên nút đã bấm. Form không có nút hủy/đóng → mở lại /admin/Petitions/Detail/{id} bằng thanh địa chỉ, ghi cách đã dùng', 'đóng form không lưu', 'P2',
  'Form đóng / trang tải lại, không lỗi; ghi tên nút hoặc cách đóng');
xoaRoiBo('INT02_377', 'Nhấn F5 (xác nhận rời trang nếu trình duyệt hỏi)', 'nhấn F5', 'P3', 'Trang tải lại, không lỗi');
U('INT02_378', G.u3n, REF_N, 'Sửa kết quả: xóa file cũ và thêm file mới cùng lượt thì danh sách đúng', 'P2', { File: BA('INT02_378') },
  [`Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_378», ${haiLuot('INT02_378')}, bấm «Lưu nháp»`, 'Bấm «Sửa kết quả giải quyết», bấm «Xóa» cạnh -a.pdf (Xác nhận nếu hỏi)', 'Bấm «Thêm file đính kèm», chọn -c.pdf, «Tải lên»', 'Bấm «Lưu nháp»', XEM_N],
  '4. Dưới «File đính kèm» có -b.pdf và -c.pdf, không có -a.pdf\n6. Khối có đúng -b.pdf và -c.pdf, tải về đúng; không có -a.pdf', 'CL', 'Positive', { pre: `${PHU_XOA_SUA}\n${PHU_371}` });
U('INT02_379', G.u3n, REF_N, 'Double-click «Xóa» cạnh một file chỉ xóa đúng file đó', 'P3', { File: BA('INT02_379') },
  [taiBa('INT02_379'), 'Bật Network + Preserve log; double-click «Xóa» cạnh -a.pdf (có hộp xác nhận → double-click «Xác nhận»)', 'Bấm «Lưu nháp»', XEM_N],
  `3. Chỉ -a.pdf mất; -b.pdf, -c.pdf còn; ghi số request xóa gửi đi\n5. Khối có đúng -b.pdf và -c.pdf\n- ${SAN}`, 'CL', 'Error handling', { type: 'Negative', pre: `${PHU_BA}\n${PHU_XOA}` });
U('INT02_380', G.u3n, REF_N, 'Nút «Xóa» cạnh file thao tác được bằng bàn phím', 'P3', { File: BA('INT02_380') },
  [taiBa('INT02_380'), 'Dùng Tab di tới nút «Xóa» cạnh -a.pdf, nhấn Enter (có hộp xác nhận → Enter / Tab tới «Xác nhận», Enter)', 'Di chuột lên nút «Xóa» cạnh -b.pdf, chờ 2 giây'],
  '3. Tab tới được nút «Xóa» (thấy viền focus); Enter xóa -a.pdf, -b.pdf và -c.pdf còn\n4. Tooltip: chép nguyên văn, hoặc ghi «không có» (ghi nhận, không chấm)', 'CL', 'Positive', { pre: `${PHU_BA}\n${PHU_XOA}` });
U('INT02_381', G.u3n, `${REF_N}; Q-MTTQ-178`, 'Tải lên hai file trùng tên khác nội dung — ghi nhận chặn, đổi tên hay thay file', 'P2', { File: 'QA-AUTOTEST-INT02_381-a.pdf bản 1 (PDF chứa chữ «BAN-1», ~20 KB) và bản 2 (PDF chứa chữ «BAN-2», ~40 KB), cùng tên, để ở hai thư mục, runner sinh lúc chạy' },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_381», «Thêm file đính kèm», chọn bản 1, «Tải lên»', 'Bấm «Thêm file đính kèm», chọn bản 2 (cùng tên), «Tải lên»', 'Nếu có file dưới «File đính kèm»: bấm «Lưu nháp»', XEM_N],
  `3. [PENDING Q-MTTQ-178] ghi nhận: chặn (chép thông báo) / đổi tên (ghi tên mới) / có 2 file cùng tên / bản 2 thay bản 1\n5. Nếu có 2 mục cùng tên: hai mục tải về hai nội dung khác nhau (một mục ~20 KB chứa «BAN-1», một mục ~40 KB chứa «BAN-2»). Fail nếu cả hai mục tải về cùng một nội dung. Chỉ còn 1 mục: ghi nhận đó là bản nào (theo dung lượng), không chấm [PENDING Q-MTTQ-178]\n- ${SAN}`, 'CL', 'Validation', { type: 'Negative', pre: PHU_371 });
U('INT02_382', G.u3n, `${REF_N}; Q-MTTQ-178`, 'Chọn cùng lúc file hợp lệ và file .pdf.exe — ghi nhận cả lô bị từ chối hay chỉ file lỗi', 'P2', { File: 'QA-AUTOTEST-INT02_382-a.pdf (PDF ~20 KB) và QA-AUTOTEST-INT02_382-b.pdf.exe (vài byte văn bản), runner sinh lúc chạy' },
  ['Bật Network + Preserve log. Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_382», «Thêm file đính kèm», đổi bộ lọc hộp chọn sang «All files (*.*)», chọn cùng lúc -a.pdf và -b.pdf.exe (không chọn được .exe → ghi nhận «chặn ở hộp chọn», Not test)', 'Bấm «Tải lên»', 'Nếu có file dưới «File đính kèm»: bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `3. [PENDING Q-MTTQ-178] ghi nhận: cả lô bị từ chối, hay -a.pdf lên còn -b.pdf.exe bị báo lỗi riêng (chép thông báo)\n5. Không có -b.pdf.exe trên kết quả. Fail nếu .pdf.exe lưu được (như INT02_337)\n- ${SAN}`, 'CL', 'Validation', { type: 'Negative', pre: PHU_BA });
U('INT02_383', G.u3n, `${REF_N}; Q-MTTQ-178`, 'Thứ tự file hiển thị khi tải lên nhiều lượt — ghi nhận', 'P3', { File: BA('INT02_383') },
  ['Bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_383»; tải lên ba lượt, mỗi lượt một file theo thứ tự -c.pdf, -a.pdf, -b.pdf', 'Ghi thứ tự dưới «File đính kèm»', 'Bấm «Lưu nháp», tải lại trang', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  '3. [PENDING Q-MTTQ-178] ghi nhận thứ tự (theo lượt tải, theo tên, hay khác)\n4–5. Ghi nhận thứ tự sau khi tải lại và ở màn admin; khác bước 3 → ghi cả hai, báo QA, không chấm', 'CL', 'Positive', { pre: PHU_371 });
add({
  group: G.u3n, id: 'INT02_384', ref: `${REF_N}; R-10`,
  caseName: 'VIEWER_TINH xem kết quả có nhiều file không thấy nút «Xóa» và «Thêm file đính kèm»', priority: 'P2',
  prerequisites: `- Alias đo: QA-AT-viewer-tinh (VIEWER_TINH, xem toàn tỉnh); QA-AT-songanh chỉ dùng tạo kết quả + file\n- Tài khoản dựng hồ sơ: QA-AT-mttq-tinh, QA-AUTOTEST-ban-tinh, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh\n${TK}\n${PHU_311}\n${PHU_371}`,
  testData: td({ Role: 'VIEWER_TINH', Cấp: 'Tỉnh', 'Test type': 'Negative', 'Thao tác': 'xem kết quả có nhiều file', File: HAI('INT02_384'), 'Dữ liệu': HS }),
  steps: steps(['Dựng hồ sơ tới Sở NN theo INT02_311 bước 1–3 (hồ sơ mới, nội dung «QA-AUTOTEST INT02_384 <RUN_ID>»)', `QA-AT-songanh bấm «Nhập kết quả», nội dung «QA-AUTOTEST kết quả INT02_384», ${haiLuot('INT02_384')}, bấm «Lưu nháp»`, 'Đăng nhập QA-AT-viewer-tinh, mở hồ sơ, xem khối «Kết quả giải quyết»; chép các nút cạnh từng file và trong khối']),
  expectedResult: `Deny thao tác ghi (R-10: Viewer chỉ xem)\n2. Lưu được với 2 file. Không lưu được → Blocked\n3. - Mở được hồ sơ, thấy đủ 2 file\n   - Không có «Xóa», «Thêm file đính kèm», «Sửa kết quả giải quyết»\n   - «Preview» / tải file có hay không: ghi nhận\n${SAU}`,
  technique: 'AUTHZ', coverage: 'Permission',
});
U('INT02_385', G.u3n, REF_N, 'Lưu thất bại vì bỏ trống nội dung thì danh sách file đã tải lên giữ nguyên', 'P2', { File: HAI('INT02_385'), 'Nội dung': '(trống)' },
  [`Bấm «Nhập kết quả», để trống ô nội dung kết quả (trường PetitionResultContent, bắt buộc theo dò 13:08; chép nguyên văn nhãn ô), ${haiLuot('INT02_385')}`, 'Bấm «Lưu nháp»; ghi có request UpsertPetitionResult gửi đi không (Network)', 'Nếu bước 3 không có request (chặn ở trình duyệt): DevTools → Elements, xóa thuộc tính required của ô nội dung (PetitionResultContent), bấm «Lưu nháp» lần nữa', 'Nhập nội dung «QA-AUTOTEST kết quả INT02_385», bấm «Lưu nháp»', 'Đăng nhập QA-AT-admin-super, xem khối «Kết quả giải quyết»'],
  `3. - Bị chặn (chép thông báo nguyên văn), form không đóng, dưới «File đính kèm» vẫn đủ -a.pdf và -b.pdf\n   - Không có request (chặn ở trình duyệt) → làm bước 4\n   - «Lưu nháp» lưu được với nội dung trống → ghi nhận «Lưu nháp không bắt buộc nội dung», báo QA; phần lưu thất bại Blocked, không chấm Failed\n4. Máy chủ từ chối (chép thông báo); sau khi trang trả về, bấm lại «Nhập kết quả» nếu cần, vẫn thấy đủ -a.pdf và -b.pdf. Fail nếu file đã «Tải lên» biến mất. Máy chủ lưu được nội dung trống → ghi nhận, báo QA\n5. Lưu được\n6. Khối có nội dung «QA-AUTOTEST kết quả INT02_385» và đủ 2 file\n- ${SAN}`, 'CL', 'Error handling', { type: 'Negative', pre: PHU_371 });

// ---------- Đánh số lại sau khi chèn 5 case #31: 319–327 → +3, 328–354 → +5, TMP_1..3 → 319–321, TMP_4..5 → 331–332 ----------
const doiSo = (n) => (n >= 328 ? n + 5 : n >= 319 ? n + 3 : n);
const TMP = { 1: 319, 2: 320, 3: 321, 4: 331, 5: 332 };
const doi = (s) => s.replace(/INT02_(\d{3})/g, (_, n) => `INT02_${doiSo(+n)}`).replace(/TMP_(\d)/g, (_, k) => `INT02_${TMP[k]}`);
for (const t of TC) for (const k of Object.keys(t)) if (typeof t[k] === 'string') t[k] = doi(t[k]);

// ---------- Kiểm ----------
export function kiem(ds = TC) {
  const loi = [];
  const so = ds.map((t) => Number(t.id.split('_')[1]));
  so.forEach((n, i) => { if (i && n !== so[i - 1] + 1) loi.push(`ID lỗ/không liên tục: ${ds[i - 1].id} → ${ds[i].id}`); });
  const ten = new Set();
  for (const t of ds) { if (ten.has(t.caseName)) loi.push(`Tên trùng: ${t.caseName}`); ten.add(t.caseName); }
  const dong = new Set(); let cur = null;
  for (const t of ds) { if (t.group !== cur) { if (dong.has(t.group)) loi.push(`Nhóm bị mở lại: ${t.group}`); if (cur) dong.add(cur); cur = t.group; } }
  const khoa = new Map();
  for (const t of ds) { const k = [t.prerequisites, t.testData, t.steps, t.expectedResult].join('|'); if (khoa.has(k)) loi.push(`Trùng nội dung: ${khoa.get(k)} = ${t.id}`); khoa.set(k, t.id); }
  for (const t of ds) for (const f of ['ref', 'caseName', 'priority', 'prerequisites', 'testData', 'steps', 'expectedResult', 'technique', 'coverage']) if (!t[f]) loi.push(`${t.id} thiếu ${f}`);
  return loi;
}

if (process.argv[1] && path.basename(process.argv[1]) === 'bo-sung-20261008.mjs') {
  const loi = kiem();
  const dem = (k) => TC.reduce((m, t) => ((m[t[k]] = (m[t[k]] || 0) + 1), m), {});
  console.log(`${TC.length} TC · ${TC[0].id} → ${TC.at(-1).id}`);
  console.log('Priority', dem('priority'), '\nKỹ thuật', dem('technique'), '\nCoverage', dem('coverage'));
  console.log(loi.length ? `LỖI:\n- ${loi.join('\n- ')}` : 'Kiểm: ID liên tục, tên không trùng, nhóm không mở lại, không trùng nội dung');
  const i = process.argv.indexOf('--json');
  if (i > 0) { fs.writeFileSync(process.argv[i + 1], JSON.stringify(TC, null, 2)); console.log(`ghi ${process.argv[i + 1]}`); }
  if (loi.length) process.exit(1);
}
