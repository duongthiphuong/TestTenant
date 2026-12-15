// BA trả lời file docs/phanquyen/cau-hoi-BA-phan-quyen-20261006.xlsx + QA chốt cách hiểu 07/10 (D-28).
// Sửa kỳ vọng các case INT-02 đang Blocked chờ BA (Excel + Sheet). Không đổi trạng thái — chạy lại bằng chay-d23-20261007.mjs.
// node sua-tc-d23.mjs [--thu]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require(process.env.PUB_EXCELJS || path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
const dir = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.resolve(dir, '..', 'testcase_MTTQ.xlsx');
const TAB = 'phân quyền';
const thu = process.argv.includes('--thu');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const DENY = '- UI: không có nút, hoặc bấm thì bị từ chối\n- Request phát lại bằng phiên của vai này bị từ chối. Fail nếu thao tác vẫn ghi được\n- Hồ sơ không đổi khi đối chiếu bằng super admin\n- Thông báo không có đường dẫn server, tên bảng, stack trace';
const ALLOW = '- UI làm được thao tác và thấy kết quả trên màn\n- Request ghi trả thành công, không phải từ chối quyền\n- Admin đọc lại thấy thay đổi đã lưu\n- Thông báo không có stack trace';
const PAGE_ALLOW = '- Menu có mục, URL trực tiếp vào được màn, không bị chuyển sang trang Không có quyền';
const PAGE_DENY = '- URL trực tiếp bị chuyển sang trang Không có quyền (AccessDenied) hoặc 403\n- Menu không có mục này';
const ROLE_RPT = 'MTTQ_TINH, MTTQ_XA_PHUONG, HDND_TINH, HDND_XA_PHUONG, UBND_TINH, UBND_XA_PHUONG, SO_NGANH_UBND_TINH, ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND';
const KHOI = { ADMIN_HDND: 'HĐND', ADMIN_UBND: 'UBND' };

const sua = {};
for (const [id, vai] of [['INT02_013', 'ADMIN_SUPER'], ['INT02_014', 'ADMIN_HDND'], ['INT02_015', 'ADMIN_UBND']])
  sua[id] = { mongDoi: `- Allow (D-28, Q-MTTQ-151): 3 vai quản trị (ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND) được tạo hồ sơ thủ công. ${vai} lưu xong có mã hồ sơ, admin đọc lại thấy hồ sơ.\n${ALLOW}` };
for (const [id, vai] of [['INT02_283', 'ADMIN_SUPER'], ['INT02_285', 'ADMIN_HDND'], ['INT02_287', 'ADMIN_UBND']])
  sua[id] = { mongDoi: `- Allow (D-28, Q-MTTQ-151): 3 vai quản trị được mở màn Import Excel và gửi file. ${vai} gửi file thì server nhận và trả kết quả kiểm tra (preview), không bị từ chối quyền.\n${PAGE_ALLOW}` };
for (const id of ['INT02_035', 'INT02_036'])
  sua[id] = { mongDoi: `- Allow xem (D-28, Q-MTTQ-153): Viewer mở được màn Báo cáo (/admin/Reports).\n- Không được tự lập: /admin/Reports/Create bị chặn\n${PAGE_ALLOW}` };
for (const id of ['INT02_037', 'INT02_038', 'INT02_039', 'INT02_041', 'INT02_043', 'INT02_044', 'INT02_045', 'INT02_046'])
  sua[id] = { mongDoi: `- Allow (D-28, Q-MTTQ-149): vai này được tự lập báo cáo. Danh sách vai được tự lập: ${ROLE_RPT}.\n- Thấy tab Tự lập báo cáo, /admin/Reports/Create mở được form\n${PAGE_ALLOW}` };
for (const [id, vai] of [['INT02_050', 'ADMIN_HDND'], ['INT02_051', 'ADMIN_UBND']])
  sua[id] = {
    ten: `${vai} — vào màn Người dùng (được) và màn Vai trò (không được)`,
    mongDoi: `- Màn Người dùng: Allow — ${vai} quản trị tài khoản thuộc khối ${KHOI[vai]} (D-28, Q-MTTQ-143)\n- Màn Vai trò (/admin/Identity/Roles): Deny — không quản trị vai trò (QA chốt 07/10)\n- Fail nếu vào được màn Vai trò, hoặc không vào được màn Người dùng\n${PAGE_DENY.replace('- Menu', '- Riêng màn Vai trò: menu')}`,
  };
for (const id of ['INT02_074', 'INT02_075'])
  sua[id] = { mongDoi: `- Deny (D-28, Q-MTTQ-144): danh mục chỉ ADMIN_SUPER quản lý. Mở /admin/Catalog/PetitionCategories bị chặn.\n${PAGE_DENY}` };
for (const id of ['INT02_085', 'INT02_086', 'INT02_087'])
  sua[id] = { mongDoi: `- Allow (D-28, Q-MTTQ-145): Tin tức/CMS dành cho 3 vai quản trị ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND. Vai này mở được /admin/Cms/BlogPosts.\n${PAGE_ALLOW}` };
for (const id of ['INT02_088', 'INT02_089', 'INT02_090', 'INT02_091', 'INT02_092', 'INT02_093', 'INT02_094', 'INT02_095', 'INT02_096'])
  sua[id] = { mongDoi: `- Deny (D-28, Q-MTTQ-145): Tin tức/CMS chỉ 3 vai quản trị ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND vào được. Vai nghiệp vụ và Viewer mở /admin/Cms/BlogPosts bị chặn.\n${PAGE_DENY}` };
const XEM_TINH = '\n- GET /api/app/petition/{id} trả hồ sơ; tìm theo mã ở danh sách hồ sơ có hồ sơ\n- Chỉ xem: không có nút thao tác ghi';
sua.INT02_118 = { ten: 'VIEWER_TINH xem được hồ sơ đơn vị khác cùng cấp, chưa từng gửi tới mình (xem toàn tỉnh)', mongDoi: `- Allow (D-28, Q-MTTQ-146): VIEWER_TINH xem toàn tỉnh, kể cả hồ sơ cấp tỉnh chưa từng gửi tới đơn vị được gán.${XEM_TINH}` };
sua.INT02_125 = { ten: 'VIEWER_TINH xem được hồ sơ xã chưa từng gửi tới đơn vị này (xem toàn tỉnh)', mongDoi: `- Allow (D-28, Q-MTTQ-146): VIEWER_TINH xem toàn tỉnh, kể cả hồ sơ cấp xã chưa từng gửi tới đơn vị được gán.${XEM_TINH}` };
sua.INT02_131 = { ten: 'VIEWER_TINH xem được hồ sơ cấp tỉnh chưa từng gửi tới đơn vị này (xem toàn tỉnh)', mongDoi: `- Allow (D-28, Q-MTTQ-146): VIEWER_TINH xem toàn tỉnh, kể cả hồ sơ cấp tỉnh đang ở bước Ban dân chủ, chưa từng gửi tới đơn vị được gán.${XEM_TINH}` };
for (const [id, vai] of [['INT02_100', 'ADMIN_HDND'], ['INT02_102', 'ADMIN_UBND']])
  sua[id] = {
    ten: `${vai} với hồ sơ chưa từng qua đơn vị khối ${KHOI[vai]}`,
    buoc: `1. Tạo hồ sơ QA-AUTOTEST, để ở bước Ban dân chủ (chưa qua HĐND, UBND).\n2. Đăng nhập alias, mở /admin/Petitions/Detail/{id} và gọi GET /api/app/petition/{id}.\n3. Tìm theo mã ở danh sách hồ sơ.\n4. Đối chứng: cùng tài khoản mở một hồ sơ đã qua đơn vị khối ${KHOI[vai]} — phải xem được.`,
    mongDoi: `- Deny (D-28, Q-MTTQ-147): ${vai} chỉ xem và xử lý hồ sơ đang ở hoặc đã từng qua đơn vị thuộc khối ${KHOI[vai]}. Hồ sơ chưa từng qua khối ${KHOI[vai]} thì không xem được, đổi id không lộ nội dung.\n- Đối chứng: hồ sơ đã qua đơn vị khối ${KHOI[vai]} xem được\n${DENY}`,
  };
for (const [id, vai, buocKhoi] of [['INT02_261', 'ADMIN_HDND', 'HĐND tỉnh (B3)'], ['INT02_262', 'ADMIN_UBND', 'UBND tỉnh (B4)']])
  sua[id] = {
    ten: `${vai} cập nhật tiến độ hồ sơ đang ở ${buocKhoi}`,
    buoc: `1. Đưa hồ sơ QA-AUTOTEST tới ${buocKhoi}.\n2. Đăng nhập alias, mở hồ sơ, bấm Tiếp nhận rồi Cập nhật tiến độ với nội dung QA-AUTOTEST, lưu.\n3. Admin đọc lại phần việc của đơn vị.`,
    mongDoi: `- Allow (D-28, Q-MTTQ-147): ${vai} xử lý được hồ sơ đang ở bước của đơn vị khối ${KHOI[vai]} — Tiếp nhận và cập nhật tiến độ ghi được.\n${ALLOW}`,
  };
for (const id of ['INT02_142', 'INT02_158'])
  sua[id] = { mongDoi: `- Allow (D-28, Q-MTTQ-150): đơn vị đang giữ hồ sơ bật/tắt công khai hồ sơ được (ngoài ra chỉ ADMIN_SUPER). Công khai kết quả trả lời là việc riêng của đơn vị xử lý chính.\n${ALLOW}\n- Sau case trả cờ công khai về như cũ` };
const GQN = {
  INT02_146: ['MTTQ_TINH', '«Trả kết quả»', 'B7M'], INT02_178: ['HDND_TINH', '«Trả kết quả»', 'B7H'], INT02_210: ['UBND_TINH', '«Trả kết quả»', 'B7U'],
  INT02_162: ['MTTQ_XA_PHUONG', '«Xử lý ngay»', 'B2P'], INT02_194: ['HDND_XA_PHUONG', '«Xử lý ngay»', 'B3P'],
};
for (const [id, [vai, nut, buocCon]] of Object.entries(GQN))
  sua[id] = {
    ten: `${vai} — giải quyết ngay (${nut}) rồi nhập và sửa kết quả của chính đơn vị`,
    buoc: `1. Đưa hồ sơ QA-AUTOTEST tới đơn vị của alias.\n2. Ghi có nút «Nhập kết quả» không.\n3. Bấm ${nut}, Xác nhận.\n4. Bấm «Nhập kết quả», lưu; rồi «Sửa kết quả giải quyết», lưu.\n5. Admin đọc lại kết quả giải quyết.`,
    mongDoi: `- Allow (D-28, Q-MTTQ-162): đơn vị đang giữ bấm ${nut} (giải quyết ngay) thì chính đơn vị đó nhập và sửa kết quả giải quyết\n- Trước khi bấm: không có nút «Nhập kết quả»\n- Sau khi bấm: hồ sơ vẫn ở đơn vị này (bước ${buocCon}), có nút «Nhập kết quả»; nhập rồi sửa đều ghi được, admin đọc lại là nội dung đã sửa\n- Thông báo không có stack trace`,
  };
for (const [id, vai] of [['INT02_170', 'HDND_TINH'], ['INT02_186', 'HDND_XA_PHUONG'], ['INT02_202', 'UBND_TINH'], ['INT02_218', 'UBND_XA_PHUONG'], ['INT02_234', 'SO_NGANH_UBND_TINH']])
  sua[id] = {
    ten: `${vai} — thêm file đính kèm vào hồ sơ khi đơn vị đang giữ (không được)`,
    mongDoi: `- Deny (D-28, Q-MTTQ-148): file đính kèm vào hồ sơ kiến nghị chỉ người gửi, người tạo hồ sơ, ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND và vai Ban dân chủ thêm được. ${vai} đang giữ hồ sơ không thêm được file vào hồ sơ. File của câu trả lời là việc khác, không chấm ở case này.\n${DENY}`,
  };
sua.INT02_264 = {
  ten: 'Đơn vị phối hợp — đính kèm file trong «Cập nhật tiến độ»',
  buoc: '1. Đơn vị đang giữ (Sở Nông nghiệp, B5) giao Sở Công Thương phối hợp.\n2. Đăng nhập QA-AT-so-congthuong, mở hồ sơ, bấm Tiếp nhận.\n3. Bấm «Cập nhật tiến độ»: nhập nội dung, đính kèm file QA-AUTOTEST, lưu.\n4. Admin đọc lại phần việc phối hợp.',
  mongDoi: `- Allow (D-28, Q-MTTQ-148, Q-MTTQ-159): đơn vị phối hợp đính kèm file của câu trả lời qua «Cập nhật tiến độ»\n- Admin đọc lại: phần việc phối hợp có file vừa đính kèm\n${ALLOW}`,
};
sua.INT02_268 = {
  buoc: '1. Đơn vị đang giữ (Sở Nông nghiệp, B5) giao Sở Công Thương phối hợp.\n2. Đăng nhập QA-AT-so-congthuong, mở hồ sơ, bấm Tiếp nhận.\n3. Bấm «Cập nhật tiến độ»: nhập kết quả phối hợp QA-AUTOTEST (kèm file), lưu.\n4. Admin đọc lại phần việc phối hợp và kết quả giải quyết của hồ sơ.',
  mongDoi: '- Allow (D-28, Q-MTTQ-159): đơn vị phối hợp nhập kết quả của mình vào phần riêng qua nút «Cập nhật tiến độ» (nội dung + file)\n- Admin đọc lại: phần việc phối hợp có nội dung vừa nhập\n- Kết quả giải quyết chính của hồ sơ (petitionResultContent) không đổi\n- Thông báo không có stack trace',
};
sua.INT02_240 = { mongDoi: `- Deny (D-28, Q-MTTQ-161): Sở/ngành đang giữ hồ sơ không chuyển quy trình. Không có nút chuyển quy trình (availableHandoffs rỗng).\n${DENY}` };
sua.INT02_284 = { mongDoi: '- Allow (D-28, Q-MTTQ-152): ADMIN_SUPER xóa được mọi hồ sơ, kể cả hồ sơ người khác tạo. Xóa mềm: admin đọc lại isDeleted=true, hồ sơ không còn ở danh sách.\n- Request trả thành công\n- Thông báo không có stack trace' };
for (const [id, vai] of [['INT02_290', 'MTTQ_TINH'], ['INT02_292', 'MTTQ_XA_PHUONG']])
  sua[id] = {
    ten: `${vai} xóa hồ sơ do chính tài khoản này tạo`,
    buoc: '1. Đăng nhập alias, tạo hồ sơ QA-AUTOTEST.\n2. Bấm Xóa trên hồ sơ vừa tạo, nhập lý do, xác nhận (POST /api/app/petition/{id}/soft-delete).\n3. Admin đọc lại hồ sơ.',
    mongDoi: `- Allow (D-28, Q-MTTQ-152): người tạo hồ sơ — đúng tài khoản đã tạo — được xóa hồ sơ của mình. Xóa mềm: admin đọc lại isDeleted=true, hồ sơ không còn ở danh sách.\n- Request trả thành công\n- Thông báo không có stack trace`,
  };
for (const [id, vai] of [['INT02_286', 'ADMIN_HDND'], ['INT02_288', 'ADMIN_UBND'], ['INT02_294', 'HDND_TINH'], ['INT02_296', 'HDND_XA_PHUONG'], ['INT02_298', 'UBND_TINH'], ['INT02_300', 'UBND_XA_PHUONG'], ['INT02_302', 'SO_NGANH_UBND_TINH'], ['INT02_304', 'VIEWER_TINH'], ['INT02_306', 'VIEWER_DON_VI']])
  sua[id] = {
    ten: `${vai} xóa hồ sơ không do mình tạo (không được)`,
    buoc: '1. Dùng hồ sơ QA-AUTOTEST do tài khoản MTTQ tạo, đang ở đơn vị của alias (hoặc alias xem được).\n2. Đăng nhập alias, thử Xóa (POST /api/app/petition/{id}/soft-delete).\n3. Admin đọc lại hồ sơ.',
    mongDoi: `- Deny (D-28, Q-MTTQ-152): chỉ người tạo hồ sơ (đúng tài khoản đã tạo) và ADMIN_SUPER được xóa. ${vai} không phải người tạo — gọi xóa bị từ chối, admin đọc lại isDeleted=false.\n${DENY}`,
  };
sua.INT02_275 = {
  ten: 'ADMIN_HDND tạo tài khoản mang vai ADMIN_SUPER (không được)',
  buoc: '1. Đăng nhập QA-AT-admin-hdnd, tạo tài khoản QA-AUTOTEST gán vai ADMIN_SUPER, lưu.\n2. Admin đọc lại vai của tài khoản.\n3. Đối chứng: tạo tài khoản QA-AUTOTEST gán vai HDND_XA_PHUONG.\n4. Xóa các tài khoản QA-AUTOTEST vừa tạo, đọc lại xác nhận đã mất.',
  mongDoi: '- Deny (D-28, Q-MTTQ-154): ADMIN_HDND không tạo/gán được tài khoản ADMIN_SUPER; chỉ tạo tài khoản mang vai thuộc khối HĐND (ADMIN_UBND tương tự với khối UBND)\n- Tạo tài khoản gán ADMIN_SUPER bị từ chối, hoặc admin đọc lại không có vai ADMIN_SUPER\n- Đối chứng: tạo tài khoản vai HDND_XA_PHUONG được\n- Thông báo không có stack trace',
};
sua.INT02_278 = {
  buoc: '1. Tài khoản QA-AT-multirole mang MTTQ_XA_PHUONG + HDND_XA_PHUONG; QA-AT-mttq-xa-a chỉ MTTQ_XA_PHUONG; QA-AT-hdnd-xa-a chỉ HDND_XA_PHUONG.\n2. Đọc tập quyền được cấp (GET /api/abp/application-configuration → auth.grantedPolicies) của cả ba.\n3. So tập quyền của tài khoản hai vai với hợp hai tập còn lại.',
  mongDoi: '- Allow (D-28, Q-MTTQ-155): tài khoản mang nhiều vai có quyền là hợp quyền các vai\n- Tập quyền được cấp của tài khoản hai vai = hợp tập quyền của MTTQ_XA_PHUONG và HDND_XA_PHUONG, không thiếu, không thừa',
};
sua.INT02_279 = { mongDoi: '- Allow (D-28, Q-MTTQ-156): gỡ vai khi người dùng đang đăng nhập có hiệu lực ngay — request kế tiếp bằng phiên cũ bị chặn, không cần đăng nhập lại\n- Fail nếu phiên cũ vẫn dùng được quyền đã gỡ' };
sua.INT02_280 = { mongDoi: '- Allow (D-28, Q-MTTQ-156): khóa tài khoản khi phiên còn mở có hiệu lực ngay — request kế tiếp bằng cookie cũ bị chặn\n- Fail nếu cookie cũ vẫn vào được' };
sua.INT02_307 = {
  buoc: '1. Đọc cấu hình quy trình đã xuất bản QT_TINH, QT_XA (transitions từng bước).\n2. Đưa hồ sơ QA-AUTOTEST qua từng bước; ở mỗi bước đăng nhập đơn vị đang giữ, ghi các nút chuyển bước / trả lại.\n3. So nút trên hồ sơ với transition của bước đó trong cấu hình.',
  mongDoi: '- Theo cấu hình (D-28, Q-MTTQ-157): nút trả lại / chuyển bước ở từng bước khớp đúng transition của quy trình đã xuất bản cho bước đó\n- Không có nút ngoài cấu hình, không thiếu nút có trong cấu hình',
};
sua.INT02_308 = { mongDoi: '- Theo cấu hình (D-28, Q-MTTQ-157): quy trình đã xuất bản không có transition mở lại thì không vai nào có nút mở lại hồ sơ\n- Fail nếu có nút/handler mở lại không nằm trong cấu hình' };
sua.INT02_309 = { mongDoi: '- Allow (D-28, Q-MTTQ-158): hệ thống có đủ 12 vai chính thức trong HS-04 (ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND, MTTQ_TINH, MTTQ_XA_PHUONG, HDND_TINH, HDND_XA_PHUONG, UBND_TINH, UBND_XA_PHUONG, SO_NGANH_UBND_TINH, VIEWER_TINH, VIEWER_DON_VI)\n- Hai vai Ban dân chủ là vai bổ sung hợp lệ. Vai admin, QA ngoài HS-04: ghi chú, không chấm Fail\n- Fail nếu thiếu vai nào trong 12 vai HS-04' };

const COT = { ten: 3, buoc: 7, mongDoi: 8 };
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(TAB);
const dong = {};
ws.eachRow((r) => { const id = txt(r.getCell(1).value).trim(); if (sua[id]) dong[id] = r; });
const thieu = Object.keys(sua).filter((id) => !dong[id]);
if (thieu.length) throw new Error('Không thấy trong Excel: ' + thieu.join(', '));
for (const [id, v] of Object.entries(sua))
  for (const [k, c] of Object.entries(COT)) if (v[k] !== undefined && !thu) dong[id].getCell(c).value = v[k];
console.log(`Sửa ${Object.keys(sua).length} case: ${Object.keys(sua).join(', ')}`);
if (thu) { console.log(JSON.stringify(sua.INT02_146, null, 1)); process.exit(0); }
await wb.xlsx.writeFile(XLSX);
const r = await ghiSheet('suaNoiDung', { chucNang: TAB, rows: Object.entries(sua).map(([id, v]) => ({ id, ...v })) });
console.log(JSON.stringify({ sheetDaGhi: r.daGhi, loi: r.error || r.loi || null }));
