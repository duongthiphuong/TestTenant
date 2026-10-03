/**
 * Sinh case màn /admin/Home theo blueprint đã duyệt 2026-10-03.
 * Giữ TQ01_001 … TQ01_006. Case mới từ TQ01_007.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(DIR, '..', 'testcase_MTTQ.xlsx');
const SHEET = 'Dashboard tổng quan';
const HOME = 'https://ubmattran-caobang.ddns.net/admin/Home';
const PRE = `Đăng nhập tài khoản mở được màn Tổng quan, ví dụ QA-AT-mttq-tinh.\nMở ${HOME}`;
const BATCH = 15;

const rows = [];
let seq = 6;

function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}
function exp(map) {
  return Object.keys(map)
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => `${k}. ${map[k]}`)
    .join('\n');
}
function pend(code, why) {
  return `[PENDING ${code}] ${why} Không chấm Đạt hay Không đạt.`;
}
function add(p) {
  seq += 1;
  rows.push({
    group: p.group,
    id: 'TQ01_' + String(seq).padStart(3, '0'),
    ref: p.ref,
    ten: p.ten,
    uuTien: p.uuTien,
    tienQuyet: p.tienQuyet || PRE,
    testData: p.testData,
    buoc: p.buoc,
    mongDoi: p.mongDoi,
    kyThuat: p.kyThuat || 'CL',
    coverage: p.coverage,
  });
}

const G = {
  ui: 'UC-01 Giao diện màn Tổng quan › [CL] Giao diện chung',
  filter: 'UC-02 Ô tìm › [CL] Filter',
  drop: (name) => `UC-03 Droplist › [CL] ${name}`,
  date: 'UC-04 Khoảng ngày › [CL] Từ ngày đến ngày',
  btn: 'UC-05 Nút › [CL] Lọc, Xóa bộ lọc, Tạo hồ sơ, Xem tất cả, Xử lý',
  grid: 'UC-06 Lưới › [CL] Phân trang và cột',
  kpi: 'UC-07 Số liệu › [CL] Thẻ, widget, biểu đồ',
  role: 'UC-08 Phạm vi › [AUTHZ] Theo vai trò',
  sec: 'UC-09 An toàn thông tin › [EG] Phiên và ô tìm',
};

function ui() {
  const g = G.ui;
  const open = `Mở ${HOME}`;
  add({
    group: g, ref: 'UC-01', uuTien: 'P1', coverage: 'Happy path',
    ten: 'Mở màn đúng tiêu đề và đúng bộ control',
    testData: HOME,
    buoc: lines([open, 'Đọc tiêu đề tab, tiêu đề màn và các ô, nút']),
    mongDoi: exp({ 2: 'Tiêu đề tab chứa «Quản trị». Tiêu đề màn là «Tổng quan». Có ô tìm Filter, droplist Lĩnh vực, Địa bàn, Trạng thái, Đơn vị xử lý, Cấp giải quyết, khoảng ngày, nút Lọc, nút Xóa bộ lọc, nút + Tạo hồ sơ, liên kết Xem tất cả.' }),
  });
  add({
    group: g, ref: 'UC-01; QC-CHUNG-13', uuTien: 'P1', coverage: 'Happy path',
    ten: 'Enter khi chưa focus nút',
    testData: 'Phím Enter. Ô Filter để trống.',
    buoc: lines([open, 'Bấm vùng trống, không đứng ở ô nhập và không đứng ở nút', 'Nhấn Enter']),
    mongDoi: exp({ 3: 'QC-CHUNG-13: Enter kích hoạt tìm. Danh sách tải lại. Không mở nhầm nút Tạo hồ sơ.' }),
  });
  add({
    group: g, ref: 'UC-01; QC-CHUNG-13', uuTien: 'P1', coverage: 'Happy path',
    ten: 'Enter khi đang focus nút Lọc',
    testData: 'Focus nút Lọc.',
    buoc: lines([open, 'Tab đến nút Lọc', 'Nhấn Enter']),
    mongDoi: exp({ 3: 'Nút Lọc chạy. Danh sách tải lại.' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P1', coverage: 'Error handling', kyThuat: 'EG',
    ten: 'URL không có trang',
    testData: HOME.replace('/admin/Home', '/admin/khong-co-trang-qa'),
    buoc: lines(['Mở /admin/khong-co-trang-qa khi đang đăng nhập']),
    mongDoi: exp({ 1: 'Trang báo không tìm thấy bằng tiếng Việt. Không hiện stack, đường dẫn máy chủ, tên bảng.' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P1', coverage: 'Happy path',
    ten: 'Menu Quản trị được làm nổi',
    testData: 'Mục menu Quản trị',
    buoc: lines([open, 'Nhìn mục menu đang chọn và tiêu đề tab']),
    mongDoi: exp({ 2: 'Mục Quản trị đang nổi hơn mục khác. Tiêu đề tab chứa «Quản trị».' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P2', coverage: 'Positive variation',
    ten: 'Focus ô tìm và sửa được',
    testData: 'Chuỗi QA-AUTOTEST',
    buoc: lines([open, 'Đưa focus vào ô Filter', 'Gõ QA-AUTOTEST', 'Nhấn Backspace']),
    mongDoi: exp({ 4: 'Ô nhận QA-AUTOTEST và xóa được ký tự vừa gõ.' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P2', coverage: 'Positive variation',
    ten: 'Chính tả nhãn trên màn',
    testData: 'Nhãn đang thấy trên màn',
    buoc: lines([open, 'Đọc nhãn thẻ, nút và ô lọc']),
    mongDoi: exp({ 2: 'Có các nhãn: Chờ xử lý, Đang xử lý, Quá hạn, Hoàn thành tháng này, Lọc, Xóa bộ lọc, Xem tất cả. Không có câu tiếng Việt không dấu.' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P2', coverage: 'Positive variation',
    ten: 'Phím Tab đi trái sang phải, trên xuống dưới',
    testData: 'Phím Tab',
    buoc: lines([open, 'Nhấn Tab liên tiếp từ đầu vùng lọc']),
    mongDoi: exp({ 2: 'Focus đi qua ô Filter, các droplist, khoảng ngày, rồi tới nút Lọc.' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P2', coverage: 'Positive variation',
    ten: 'Phím Shift+Tab đi ngược',
    testData: 'Phím Shift+Tab',
    buoc: lines([open, 'Tab tới nút Lọc', 'Nhấn Shift+Tab']),
    mongDoi: exp({ 3: 'Focus lùi về control đứng ngay trước nút Lọc.' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P2', coverage: 'Positive variation',
    ten: 'Thu phóng 200% không vỡ',
    testData: 'Zoom trình duyệt 200%',
    buoc: lines([open, 'Đặt zoom 200%']),
    mongDoi: exp({ 2: 'Ô, nút và bảng không chồng lên nhau. Vẫn gõ được ô Filter và bấm được Lọc.' }),
  });
  add({
    group: g, ref: 'UC-01', uuTien: 'P3', coverage: 'Positive variation',
    ten: 'Nhãn và ô không xô lệch',
    testData: 'Cửa sổ rộng 1280px',
    buoc: lines([open, 'Đặt chiều ngang cửa sổ 1280px']),
    mongDoi: exp({ 2: 'Nhãn đứng đúng ô của nó. Nút Lọc và Xóa bộ lọc không đè lên khoảng ngày.' }),
  });
}

function filterBox() {
  const g = G.filter;
  const box = 'ô Filter';
  add({
    group: g, ref: 'UC-02; QC-CHUNG-13', uuTien: 'P0', coverage: 'Happy path',
    ten: 'Filter để trống rồi Lọc',
    testData: 'Ô Filter trống. Các droplist để mặc định.',
    buoc: lines([`Mở ${HOME}`, 'Xóa trắng ô Filter', 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Danh sách tải. Không có thông báo lỗi. Ô Filter vẫn trống.' }),
  });
  add({
    group: g, ref: 'UC-02', uuTien: 'P0', coverage: 'Negative', kyThuat: 'EG',
    ten: 'Filter chứa thẻ script',
    testData: "<script>alert('qa')</script>",
    buoc: lines([`Mở ${HOME}`, `Dán <script>alert('qa')</script> vào ${box}`, 'Bấm Lọc']),
    mongDoi: exp({ 3: "Không hiện hộp alert. Chuỗi hiện dạng text đã mã hóa hoặc không nằm trong HTML thực thi. Trang không lỗi." }),
  });
  add({
    group: g, ref: 'UC-02; QC-CHUNG-13', uuTien: 'P0', coverage: 'Happy path',
    ten: 'Filter tiếng Việt có dấu và không dấu',
    testData: 'Một từ có dấu đang thấy trên dòng đầu của bảng. Gõ lại không dấu.',
    buoc: lines([`Mở ${HOME}`, 'Chép một từ có dấu trên dòng đầu', 'Dán vào Filter và bấm Lọc', 'Xóa, gõ cùng từ không dấu, bấm Lọc']),
    mongDoi: exp({ 3: 'Dòng mang từ vừa chép còn trong kết quả.', 4: 'QC-CHUNG-13 tạm: gõ không dấu vẫn ra dòng có dấu. Màn không ghi ngược lại quy chuẩn này.' }),
  });
  add({
    group: g, ref: 'UC-02', uuTien: 'P1', coverage: 'Positive variation',
    ten: 'Filter có khoảng trắng đầu và cuối',
    testData: '  kèm hai khoảng trắng quanh một từ đang có trên bảng  ',
    buoc: lines([`Mở ${HOME}`, 'Dán từ có khoảng trắng đầu và cuối vào Filter', 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Quy tắc chung: tự cắt khoảng trắng đầu và cuối. Kết quả giống khi gõ từ đó không có khoảng trắng thừa.' }),
  });
  add({
    group: g, ref: 'UC-02', uuTien: 'P1', coverage: 'Positive variation',
    ten: 'Filter toàn khoảng trắng',
    testData: 'Năm dấu cách',
    buoc: lines([`Mở ${HOME}`, 'Nhập năm dấu cách vào Filter', 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Coi như không nhập từ khóa. Danh sách tải, không báo lỗi.' }),
  });
  add({
    group: g, ref: 'UC-02', uuTien: 'P1', coverage: 'Negative',
    ten: 'Filter có ký tự đặc biệt',
    testData: "kiến nghị @ # $ % _ ' \"",
    buoc: lines([`Mở ${HOME}`, "Nhập kiến nghị @ # $ % _ ' \" vào Filter", 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Không lỗi SQL, không stack. Trang vẫn là Tổng quan.' }),
  });
  add({
    group: g, ref: 'UC-02', uuTien: 'P1', coverage: 'Happy path',
    ten: 'Dán nội dung vào Filter',
    testData: 'Chuỗi dán từ clipboard: kiến nghị',
    buoc: lines([`Mở ${HOME}`, 'Dán chữ kiến nghị vào Filter', 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Ô nhận đúng chữ đã dán. Danh sách tải lại.' }),
  });
  add({
    group: g, ref: 'UC-02; QC-CHUNG-13', uuTien: 'P1', coverage: 'Happy path',
    ten: 'Enter trong ô Filter',
    testData: 'Từ khóa kiến nghị',
    buoc: lines([`Mở ${HOME}`, 'Gõ kiến nghị trong Filter', 'Nhấn Enter, không bấm nút']),
    mongDoi: exp({ 3: 'QC-CHUNG-13: Enter kích hoạt tìm. Danh sách tải lại theo từ kiến nghị.' }),
  });
  for (const [name, n] of [
    ['Chuỗi 301 ký tự vẫn tìm được', 301],
    ['Chuỗi 300 ký tự vẫn tìm được', 300],
    ['Chuỗi 299 ký tự vẫn tìm được', 299],
  ]) {
    add({
      group: g, ref: 'UC-02; QC-CHUNG-13', uuTien: 'P2', coverage: 'Boundary', kyThuat: 'BVA',
      ten: `Filter — ${name}`,
      testData: `Chuỗi ${n} chữ a. QC-CHUNG-13 không đặt trần độ dài.`,
      buoc: lines([`Mở ${HOME}`, `Nhập ${n} chữ a vào Filter`, 'Bấm Lọc']),
      mongDoi: exp({ 3: 'QC-CHUNG-13 không đặt độ dài tối đa cho ô tìm. Danh sách vẫn tải. Không báo «không được vượt quá n ký tự».' }),
    });
  }
  add({
    group: g, ref: 'UC-02', uuTien: 'P2', coverage: 'Boundary', kyThuat: 'BVA',
    ten: 'Filter nhập 1 ký tự',
    testData: 'Chữ a',
    buoc: lines([`Mở ${HOME}`, 'Nhập a vào Filter', 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Quy chuẩn không đặt tối thiểu cho ô tìm. Danh sách tải, không báo lỗi độ dài.' }),
  });
}

function droplist(label) {
  const g = G.drop(label);
  const ref = 'UC-03; QC-CHUNG-06';
  add({
    group: g, ref, uuTien: 'P0', coverage: 'Validation', ten: `${label} — giá trị mặc định`,
    testData: label,
    buoc: lines([`Mở ${HOME}`, `Đọc giá trị đang hiện của ${label}`]),
    mongDoi: exp({ 2: 'Chưa chọn thì ô hiện tên droplist, ví dụ «Lĩnh vực», hoặc hiện «-- Chọn --». Không để ô trống không chữ.' }),
  });
  add({
    group: g, ref, uuTien: 'P0', coverage: 'Happy path', ten: `${label} — chọn 1 giá trị`,
    testData: 'Mục có giá trị, không phải dòng trống.',
    buoc: lines([`Mở ${HOME}`, `Mở ${label}`, 'Chọn một mục có tên', 'Bấm ra ngoài']),
    mongDoi: exp({ 3: 'Danh sách đóng. Ô hiện đúng tên mục vừa chọn.' }),
  });
  add({
    group: g, ref, uuTien: 'P0', coverage: 'Happy path', ten: `${label} — chọn rồi bấm Lọc`,
    testData: 'Một mục có tên trong droplist.',
    buoc: lines([`Mở ${HOME}`, `Chọn một mục của ${label}`, 'Bấm Lọc', 'Đọc các dòng bảng']),
    mongDoi: exp({ 4: `${label} vẫn hiện mục đã chọn. Mỗi dòng thuộc đúng mục đó, hoặc bảng trống. Không có dòng thuộc mục khác.` }),
  });
  add({
    group: g, ref, uuTien: 'P1', coverage: 'Positive variation', ten: `${label} — mở rồi bấm ra ngoài`,
    testData: label,
    buoc: lines([`Mở ${HOME}`, `Mở ${label}`, 'Bấm vùng trống']),
    mongDoi: exp({ 3: 'Danh sách đóng. Giá trị ô không đổi so với trước khi mở.' }),
  });
  add({
    group: g, ref: ref + (label === 'Trạng thái' ? '; Q-MTTQ-57' : ''), uuTien: 'P1', coverage: 'Validation',
    ten: `${label} — danh sách đủ, không trùng`,
    testData: label === 'Trạng thái'
      ? '8 mã quy trình: NEW, CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS, PUBLIC_DONE, CANCELLED, CENTRAL_FOLLOWING.'
      : `Danh mục của ${label}.`,
    buoc: lines([`Mở ${HOME}`, `Đọc hết option của ${label}`, 'Tìm option trùng tên']),
    mongDoi: exp({
      3: label === 'Trạng thái'
        ? 'QC-CHUNG-10: trạng thái là danh mục cố định. Chỉ 8 nhãn: Mới tiếp nhận, MTTQ đã phân loại, HĐND đã phân loại, UBND tiếp nhận/giao xử lý, Đang xử lý, Đã xử lý, Đã hủy tiếp nhận, Theo dõi Trung ương. Không có option trùng. Option ngoài 8 nhãn là sai.'
        : `QC-CHUNG-06: option lấy từ danh mục dùng chung của ${label}, mỗi tên một lần. Trên 10 mục thì có ô tìm trong danh sách.`,
    }),
  });
  add({
    group: g, ref, uuTien: 'P1', coverage: 'Positive variation', ten: `${label} — chọn lại giá trị khác`,
    testData: 'Hai mục khác nhau.',
    buoc: lines([`Mở ${HOME}`, `Chọn mục A của ${label}`, `Chọn mục B của ${label}`]),
    mongDoi: exp({ 3: 'Ô hiện mục B. Không còn hiện mục A.' }),
  });
  add({
    group: g, ref, uuTien: 'P1', coverage: 'Happy path', ten: `${label} — không chọn rồi bấm Lọc`,
    testData: 'Để droplist ở dòng mặc định.',
    buoc: lines([`Mở ${HOME}`, `Không đổi ${label}`, 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Ô không có dấu bắt buộc. Danh sách vẫn tải. Không báo chưa chọn.' }),
  });
  add({
    group: g, ref, uuTien: 'P2', coverage: 'Validation', ten: `${label} — thứ tự giá trị`,
    testData: label,
    buoc: lines([`Mở ${HOME}`, `Đọc thứ tự option của ${label}`]),
    mongDoi: exp({ 2: 'QC-CHUNG-06 không bắt thứ tự. Không chấm sai vì thứ tự option. Mỗi tên chỉ một lần.' }),
  });
  add({
    group: g, ref, uuTien: 'P2', coverage: 'Negative', ten: `${label} — Ctrl hoặc Shift vẫn một giá trị`,
    testData: 'Giữ Ctrl hoặc Shift khi chọn.',
    buoc: lines([`Mở ${HOME}`, `Mở ${label}`, 'Giữ Ctrl và bấm thêm một mục']),
    mongDoi: exp({ 3: 'Ô chỉ giữ một giá trị.' }),
  });
  add({
    group: g, ref, uuTien: 'P2', coverage: 'Positive variation', ten: `${label} — danh sách dài`,
    testData: label,
    buoc: lines([`Mở ${HOME}`, `Mở ${label}`, 'Đếm số mục']),
    mongDoi: exp({ 3: 'QC-CHUNG-06: trên 10 mục thì danh sách có ô tìm. Từ 10 mục trở xuống thì không bắt buộc ô tìm. Danh sách không tràn ra ngoài màn.' }),
  });
  add({
    group: g, ref, uuTien: 'P2', coverage: 'Positive variation', ten: `${label} — bàn phím`,
    testData: 'Enter, mũi tên, Esc',
    buoc: lines([`Mở ${HOME}`, `Focus ${label}`, 'Nhấn Enter hoặc Space, rồi Esc']),
    mongDoi: exp({ 3: 'QC-CHUNG-06 không bắt thao tác bàn phím. Chọn bằng chuột được là đủ. Không chấm Không đạt chỉ vì thiếu Enter hoặc Esc.' }),
  });
  add({
    group: g, ref, uuTien: 'P2', coverage: 'Positive variation', ten: `${label} — F5 sau khi Lọc`,
    testData: 'Một mục đã chọn và đã bấm Lọc.',
    buoc: lines([`Mở ${HOME}`, `Chọn một mục của ${label}`, 'Bấm Lọc', 'Nhấn F5']),
    mongDoi: exp({ 4: 'Ô vẫn hiện mục đã chọn. URL còn tham số lọc.' }),
  });
  add({
    group: g, ref, uuTien: 'P2', coverage: 'Validation', ten: `${label} — mục danh mục đã ngừng`,
    testData: 'Mục ngừng dùng, nếu danh mục có.',
    buoc: lines([`Mở ${HOME}`, `Tìm trong ${label} một mục đã ngừng`]),
    mongDoi: exp({ 2: 'QC-CHUNG-06: droplist lấy từ danh mục dùng chung. Mục không còn trong danh mục thì không hiện.' }),
  });
  add({
    group: g, ref, uuTien: 'P2', coverage: 'Permission/Role', ten: `${label} — ô không bị khóa khi đã vào màn`,
    testData: 'Tài khoản mở được Tổng quan.',
    buoc: lines([`Mở ${HOME}`, `Bấm ${label}`]),
    mongDoi: exp({ 2: 'Droplist mở được. Tài khoản không có quyền thì không vào màn, không có trạng thái khóa riêng trên ô này.' }),
  });
  add({
    group: g, ref, uuTien: 'P3', coverage: 'Positive variation', ten: `${label} — giá trị dài`,
    testData: 'Option có tên dài, nếu có.',
    buoc: lines([`Mở ${HOME}`, `Chọn option tên dài của ${label}`]),
    mongDoi: exp({ 2: 'QC-CHUNG-06 không bắt tooltip. Tên dài không làm vỡ ô và không đè nút Lọc.' }),
  });
  add({
    group: g, ref, uuTien: 'P3', coverage: 'Positive variation', ten: `${label} — căn lề`,
    testData: label,
    buoc: lines([`Mở ${HOME}`, `Nhìn chữ trong ${label} và trong danh sách`]),
    mongDoi: exp({ 2: 'Quy chuẩn không bắt căn lề. Chữ trong ô đọc được, không đè control bên cạnh.' }),
  });
}

function dates() {
  const g = G.date;
  const ref = 'UC-04; QC-CHUNG-01';
  const items = [
    ['P1', 'Happy path', 'Mặc định khoảng ngày', 'Mở màn, chưa chọn ngày.', 'Đọc ô khoảng ngày.', 'Màn không ghi giá trị sẵn cho khoảng ngày. Mới mở thì ô trống. Không có dấu *.'],
    ['P2', 'Positive variation', 'Placeholder dạng ngày', 'Ô khoảng ngày.', 'Đọc chữ gợi ý trong ô.', 'QC-CHUNG-01: dạng dd/MM/yyyy.'],
    ['P1', 'Happy path', 'Để trống rồi Lọc', 'Không chọn ngày.', 'Bấm Lọc khi ô ngày trống.', 'Ô không có dấu bắt buộc. Danh sách tải, không báo thiếu ngày.'],
    ['P2', 'Validation', 'Mở lịch khi ô trống', 'Lịch.', 'Bấm ô ngày lúc đang trống.', 'QC-CHUNG-01: lịch mở được. Ngày chọn hoặc gõ theo dd/MM/yyyy. Quy chuẩn không bắt lịch phải đứng ở hôm nay.'],
    ['P0', 'Happy path', 'Chọn một ngày trên lịch', 'Một ngày hợp lệ trong tháng này.', 'Mở lịch, chọn một ngày.', 'Lịch đóng. Ô hiện ngày dạng dd/MM/yyyy.'],
    ['P0', 'Happy path', 'Chọn từ ngày rồi đến ngày', '01/10/2026 và 03/10/2026.', 'Chọn ngày bắt đầu trước ngày kết thúc, bấm Lọc.', 'Bộ lọc giữ hai mốc. Danh sách tải, không báo lỗi.'],
    ['P1', 'Negative', 'Gõ sai định dạng', '32/13/2026 và chữ abcdefgh.', 'Gõ 32/13/2026 vào ô ngày.', 'Báo dưới ô, chữ đỏ, có cụm «không đúng định dạng». Không xóa im lặng chữ vừa gõ.'],
    ['P1', 'Negative', 'Ngày không tồn tại', '31/04/2026, 29/02/2023.', 'Gõ 31/04/2026.', 'Báo ngày không hợp lệ.'],
    ['P1', 'Happy path', 'Ngày 29/02 năm nhuận', '29/02/2024.', 'Gõ 29/02/2024.', 'Ô nhận 29/02/2024. Không báo lỗi.'],
    ['P1', 'Negative', 'Ngày 29/02 năm không nhuận', '29/02/2023.', 'Gõ 29/02/2023.', 'Báo ngày không hợp lệ.'],
    ['P0', 'Business rule', 'Từ ngày sau đến ngày', 'Đến ngày 01/10/2026, từ ngày 05/10/2026.', 'Chọn mốc kết thúc đứng trước mốc bắt đầu, bấm Lọc.', 'Câu báo đúng: «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu». Không tải danh sách sai.'],
    ['P1', 'Positive variation', 'Chỉ chọn một mốc', 'Chỉ từ ngày 01/10/2026.', 'Chọn một mốc, để mốc kia trống, bấm Lọc.', 'Danh sách tải theo mốc đã chọn. Không báo thiếu mốc còn lại.'],
    ['P1', 'Happy path', 'Hai mốc cùng một ngày', '01/10/2026 và 01/10/2026.', 'Chọn cùng một ngày cho cả hai mốc, bấm Lọc.', 'Không báo lỗi. Danh sách chỉ gồm hồ sơ của ngày đó theo quy tắc lọc của màn.'],
    ['P2', 'Validation', 'Mốc cuối có gồm hết ngày', 'Hồ sơ có ngày trên bảng bằng mốc đến ngày.', 'Lọc đến ngày 01/10/2026.', 'Dòng có ngày trên bảng bằng mốc đến ngày vẫn còn. Dòng có ngày sau mốc thì không còn.'],
    ['P2', 'Positive variation', 'Bấm ra ngoài thì đóng lịch', 'Lịch đang mở.', 'Mở lịch rồi bấm vùng trống.', 'Lịch đóng.'],
    ['P2', 'Positive variation', 'Esc đóng lịch', 'Lịch đang mở.', 'Mở lịch rồi nhấn Esc.', 'Lịch đóng. Ô giữ giá trị trước khi mở.'],
    ['P2', 'Positive variation', 'F5 sau khi đã Lọc theo ngày', 'Khoảng 01/10/2026 đến 03/10/2026 đã bấm Lọc.', 'Bấm Lọc rồi nhấn F5.', 'Ô vẫn hiện khoảng ngày đã chọn.'],
    ['P2', 'Positive variation', 'Ngày trên bảng', 'Một dòng có ngày.', 'Đọc cột ngày trên bảng.', 'Ngày trên bảng dạng dd/MM/yyyy.'],
  ];
  for (const [uuTien, coverage, ten, testData, buoc, mongDoi] of items) {
    add({
      group: g, ref, uuTien, coverage, ten, testData,
      buoc: lines([`Mở ${HOME}`, buoc]),
      mongDoi: exp({ 2: mongDoi }),
      kyThuat: coverage === 'Boundary' ? 'BVA' : 'CL',
    });
  }
}

function buttons() {
  const g = G.btn;
  add({
    group: g, ref: 'UC-05', uuTien: 'P0', coverage: 'Happy path', ten: 'Lọc khi mọi ô đang mặc định',
    testData: 'Không đổi ô nào.',
    buoc: lines([`Mở ${HOME}`, 'Bấm Lọc']),
    mongDoi: exp({ 2: 'Danh sách tải lại. Không có stack. Nút Lọc đứng cạnh Xóa bộ lọc.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P0', coverage: 'Business rule', ten: 'Lọc nhiều tiêu chí cùng lúc',
    testData: 'Một từ trên bảng, một lĩnh vực, một trạng thái.',
    buoc: lines([`Mở ${HOME}`, 'Nhập từ khóa, chọn Lĩnh vực và Trạng thái', 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Mỗi dòng thỏa cả ba điều kiện, hoặc bảng trống. Số dòng không nhiều hơn khi lọc riêng từng điều kiện.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P1', coverage: 'Negative', ten: 'Lọc từ khóa không có trong dữ liệu',
    testData: 'xyz123khongtontai',
    buoc: lines([`Mở ${HOME}`, 'Nhập xyz123khongtontai vào Filter', 'Bấm Lọc']),
    mongDoi: exp({ 3: 'Bảng không có dòng chứa xyz123khongtontai. Không có stack. Quy chuẩn không có câu báo riêng khi bảng trống.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P1', coverage: 'Happy path', ten: 'Sang trang sau khi Lọc',
    testData: 'Một bộ lọc còn ít nhất 2 trang.',
    buoc: lines([`Mở ${HOME}`, 'Chọn một droplist còn nhiều dòng', 'Bấm Lọc', 'Bấm Sau']),
    mongDoi: exp({ 4: 'Sang trang tiếp. Ô lọc vẫn giữ giá trị đã chọn.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P1', coverage: 'Happy path', ten: 'URL sau khi Lọc',
    testData: 'Filter=kiennghi',
    buoc: lines([`Mở ${HOME}`, 'Gõ kiennghi', 'Bấm Lọc', 'Chép URL']),
    mongDoi: exp({ 4: 'URL chứa tham số tìm. Mở URL đó ở cùng phiên thì ô Filter hiện kiennghi.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P1', coverage: 'Positive variation', ten: 'Back sau khi bấm Xử lý',
    testData: 'Một dòng có nút Xử lý.',
    buoc: lines([`Mở ${HOME}`, 'Chọn một droplist, bấm Lọc', 'Bấm Xử lý trên một dòng', 'Bấm Back của trình duyệt']),
    mongDoi: exp({ 4: 'Về lại Tổng quan. Bộ lọc vừa chọn vẫn còn.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P0', coverage: 'Happy path', ten: 'Xóa bộ lọc',
    testData: 'Đã nhập Filter và đã chọn một droplist.',
    buoc: lines([`Mở ${HOME}`, 'Nhập từ khóa và chọn một droplist', 'Bấm Lọc', 'Bấm Xóa bộ lọc']),
    mongDoi: exp({ 4: 'Các ô lọc về giá trị lúc mới mở màn. Danh sách tải lại không còn điều kiện vừa chọn.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P1', coverage: 'Happy path', ten: 'Nút + Tạo hồ sơ',
    testData: 'Nút + Tạo hồ sơ.',
    buoc: lines([`Mở ${HOME}`, 'Bấm + Tạo hồ sơ']),
    mongDoi: exp({ 2: 'Mở màn tạo hồ sơ thủ công. Không gửi hồ sơ trong case này.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P1', coverage: 'Happy path', ten: 'Liên kết Xem tất cả',
    testData: 'Liên kết Xem tất cả.',
    buoc: lines([`Mở ${HOME}`, 'Bấm Xem tất cả']),
    mongDoi: exp({ 2: 'Mở màn danh sách hồ sơ kiến nghị. Không còn đứng ở tiêu đề Tổng quan.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P0', coverage: 'Happy path', ten: 'Xử lý ngay trên widget',
    testData: 'Dòng đầu widget Hồ sơ quá hạn / sắp đến hạn.',
    buoc: lines([`Mở ${HOME}`, 'Đọc mã hồ sơ ở widget', 'Bấm Xử lý ngay']),
    mongDoi: exp({ 3: 'Mở đúng hồ sơ có mã vừa đọc.' }),
  });
  add({
    group: g, ref: 'UC-05', uuTien: 'P0', coverage: 'Happy path', ten: 'Xử lý trên dòng bảng',
    testData: 'Mã hồ sơ ở dòng đầu bảng.',
    buoc: lines([`Mở ${HOME}`, 'Đọc mã dòng đầu bảng', 'Bấm Xử lý trên dòng đó']),
    mongDoi: exp({ 3: 'Mở đúng hồ sơ có mã vừa đọc.' }),
  });
  add({
    group: g, ref: 'UC-05; QC-CHUNG-13', uuTien: 'P1', coverage: 'Negative', kyThuat: 'EG',
    ten: 'Lọc không phân biệt hoa thường',
    testData: 'Một từ trên bảng, gõ HOA và gõ thường.',
    buoc: lines([`Mở ${HOME}`, 'Lọc bằng từ viết hoa', 'Lọc lại bằng từ viết thường']),
    mongDoi: exp({ 3: 'QC-CHUNG-13: hai lần cho cùng tập dòng.' }),
  });
}

function grid() {
  const g = G.grid;
  const ref = 'UC-06';
  const items = [
    ['P0', 'Happy path', 'Mỗi trang tối đa 10 dòng', 'Trang 1.', 'Đếm dòng trong bảng, không đếm dòng widget.', 'Tài liệu màn: 10 dòng mỗi trang. Trang 1 có tối đa 10 dòng dữ liệu.'],
    ['P1', 'Happy path', 'Chữ Trang hiện dạng Trang x / y', 'Pager.', 'Đọc dòng phân trang.', 'Có chữ dạng Trang 1 / số trang. Không có ô nhập tổng số hồ sơ.'],
    ['P0', 'Happy path', 'Bấm Sau sang trang kế', 'Nút Sau.', 'Bấm Sau.', 'Số trang tăng một. Bảng có dòng hoặc là trang cuối.'],
    ['P1', 'Negative', 'Trang 1 không lùi về trang 0', 'Đang ở trang 1.', 'Tìm nút về trang trước.', 'Không mở được trang 0. URL CurrentPage=0 không ra trang lỗi có stack.'],
    ['P1', 'Negative', 'Trang cuối không sang trang trống', 'Trang cuối đọc từ chữ Trang x / y.', 'Mở đúng trang cuối, bấm Sau nếu còn nút.', 'Không xuất hiện trang có số lớn hơn tổng số trang. Không có stack.'],
    ['P0', 'Happy path', 'Đổi trang giữ bộ lọc', 'Đã chọn một droplist và đã Lọc.', 'Bấm Sau.', 'Droplist vẫn giữ mục đã chọn.'],
    ['P1', 'Happy path', 'Trang cuối không quá 10 dòng', 'Trang cuối.', 'Mở trang cuối và đếm dòng bảng.', 'Số dòng từ 1 đến 10.'],
    ['P1', 'Happy path', 'Mã trên dòng bảng bấm được', 'Dòng đầu.', 'Bấm mã hoặc nút Xử lý của dòng đầu.', 'Mở hồ sơ đúng mã đó.'],
    ['P2', 'Positive variation', 'Nội dung dài không vỡ hàng', 'Dòng có nội dung dài.', 'Nhìn một dòng có câu dài.', 'Chữ không đè lên cột bên cạnh. Hàng không tràn ra ngoài bảng.'],
    ['P1', 'Negative', 'Lọc không ra dòng', 'xyz123khongtontai', 'Lọc từ khóa này.', 'Bảng không có dòng dữ liệu. Không có stack. Bộ lọc vẫn sửa được.'],
    ['P2', 'Negative', 'Ký tự đặc biệt không vỡ lưới', "Từ khóa < > &", 'Lọc với < > &.', 'Bảng không vỡ cột. Không thực thi HTML.'],
    ['P2', 'Error handling', 'CurrentPage không phải số', 'CurrentPage=abc trên URL.', 'Mở /admin/Home?CurrentPage=abc', 'Không có stack, không lộ tên bảng. Vẫn là màn Tổng quan hoặc báo lỗi tiếng Việt.'],
    ['P2', 'Error handling', 'CurrentPage lớn hơn số trang', 'CurrentPage=99999', 'Mở /admin/Home?CurrentPage=99999', 'Không có stack. Không hiện trang trắng không có khung màn.'],
    ['P1', 'Happy path', 'Sau khi Lọc thì về trang 1', 'Đang đứng trang 2.', 'Sang trang 2, đổi Filter, bấm Lọc.', 'Pager về Trang 1.'],
    ['P1', 'Business rule', 'Widget vẫn ở đầu khi sang trang 2', 'Widget Hồ sơ quá hạn / sắp đến hạn.', 'Bấm Sau.', 'Khối widget vẫn nằm phía trên bảng.'],
  ];
  for (const [uuTien, coverage, ten, testData, buoc, mongDoi] of items) {
    add({
      group: g, ref, uuTien, coverage, ten, testData,
      buoc: lines([`Mở ${HOME}`, buoc]),
      mongDoi: exp({ 2: mongDoi }),
    });
  }
}

function kpi() {
  const g = G.kpi;
  add({
    group: g, ref: 'UC-07; TQ-01.7', uuTien: 'P1', coverage: 'Business rule', ten: 'Widget quá hạn có 4 dòng và còn khi đã lọc',
    testData: 'Khối Hồ sơ quá hạn / sắp đến hạn.',
    buoc: lines([`Mở ${HOME}`, 'Đếm dòng trong widget', 'Chọn một droplist, bấm Lọc', 'Đếm lại dòng widget và vị trí khối']),
    mongDoi: exp({ 2: 'Widget có tối đa 4 dòng.', 4: 'Widget vẫn nằm phía trên bảng. Quy chuẩn trường không nói tiêu chí chọn dòng, nên không chấm thứ tự 4 dòng.' }),
  });
  add({
    group: g, ref: 'UC-07; TQ-01.8', uuTien: 'P2', coverage: 'Validation', ten: 'Biểu đồ Theo lĩnh vực tối đa 8 cột',
    testData: 'Biểu đồ Theo lĩnh vực.',
    buoc: lines([`Mở ${HOME}`, 'Đếm cột hoặc thanh của biểu đồ Theo lĩnh vực', 'Tìm chữ top 8 trên biểu đồ']),
    mongDoi: exp({ 3: 'Tài liệu màn: tối đa 8 thanh, không có nhãn «top 8». Thiếu nhãn không phải lỗi. Số thanh quá 8 là sai.' }),
  });
  add({
    group: g, ref: 'UC-07; TQ-01.9; Q-MTTQ-58', uuTien: 'P1', coverage: 'Business rule', ten: 'Nhãn tiếp nhận theo tháng so với ngày tạo',
    testData: 'Biểu đồ Số hồ sơ tiếp nhận theo tháng. Một hồ sơ có ngày tiếp nhận và ngày tạo khác tháng.',
    buoc: lines([`Mở ${HOME}`, 'Đọc nhãn biểu đồ', 'Tạo mới trong case một hồ sơ QA-AUTOTEST có ngày tiếp nhận khác tháng tạo, nếu màn tạo cho phép', 'Xem hồ sơ rơi vào cột tháng nào']),
    mongDoi: exp({ 4: pend('Q-MTTQ-58', 'Nhãn ghi tiếp nhận theo tháng. Bộ lọc ngày của màn đi theo ngày tạo bản ghi. Chưa chốt cột nào là đúng.') }),
  });
  add({
    group: g, ref: 'UC-07', uuTien: 'P1', coverage: 'Happy path', ten: 'Biểu đồ theo tháng có 6 tháng gần nhất',
    testData: 'Biểu đồ cột theo tháng.',
    buoc: lines([`Mở ${HOME}`, 'Đếm số cột tháng và đọc nhãn tháng']),
    mongDoi: exp({ 2: 'Có 6 cột. Các nhãn là 6 tháng lịch liên tiếp, tháng cuối là tháng hiện tại.' }),
  });
}

function roles() {
  const g = G.role;
  add({
    group: g, ref: 'UC-08', uuTien: 'P0', coverage: 'Permission/Role', kyThuat: 'AUTHZ',
    ten: 'Chưa đăng nhập không vào Tổng quan',
    tienQuyet: 'Trình duyệt chưa có phiên quản trị.',
    testData: HOME,
    buoc: lines([`Mở ${HOME} khi chưa đăng nhập`]),
    mongDoi: exp({ 1: 'Về trang đăng nhập. Không thấy 4 thẻ KPI và không thấy bảng hồ sơ.' }),
  });
  add({
    group: g, ref: 'UC-08', uuTien: 'P0', coverage: 'Permission/Role', kyThuat: 'AUTHZ',
    ten: 'Phiên hết hạn thì không còn thấy số liệu',
    tienQuyet: 'Đang mở Tổng quan.',
    testData: 'Đăng xuất ở tab khác, rồi tải lại tab Tổng quan.',
    buoc: lines([`Mở ${HOME}`, 'Đăng xuất', 'Tải lại trang Tổng quan']),
    mongDoi: exp({ 3: 'Về trang đăng nhập. Không còn số trên thẻ KPI.' }),
  });
  add({
    group: g, ref: 'UC-08; TQ-01.4', uuTien: 'P0', coverage: 'Permission/Role', kyThuat: 'AUTHZ',
    ten: 'MTTQ xã không thấy số của toàn tỉnh',
    tienQuyet: 'Đăng nhập QA-AT-mttq-xa-a và admin ở hai phiên.',
    testData: 'Cùng lúc mở Tổng quan bằng xã và bằng admin.',
    buoc: lines(['Mở Tổng quan bằng QA-AT-mttq-xa-a, đếm tổng bảng', 'Mở Tổng quan bằng admin, đếm tổng bảng']),
    mongDoi: exp({ 2: 'Tổng bảng của xã bằng đúng phạm vi Processing của xã đó. Không bằng tổng bảng của admin khi admin đang thấy nhiều hồ sơ hơn.' }),
  });
  add({
    group: g, ref: 'UC-08; SYS-04', uuTien: 'P1', coverage: 'Permission/Role', kyThuat: 'AUTHZ',
    ten: 'Viewer không tạo hồ sơ từ màn Tổng quan',
    tienQuyet: 'Đăng nhập QA-AT-viewer-tinh.',
    testData: 'Nút + Tạo hồ sơ.',
    buoc: lines([`Mở ${HOME} bằng viewer tỉnh`, 'Bấm + Tạo hồ sơ nếu nút còn', 'Không lưu nếu form mở']),
    mongDoi: exp({ 3: 'Viewer không tạo được hồ sơ. Nút không hiện, hoặc form tạo bị chặn, hoặc gửi lưu bị từ chối.' }),
  });
}

function security() {
  const g = G.sec;
  add({
    group: g, ref: 'UC-09', uuTien: 'P0', coverage: 'Negative', kyThuat: 'EG',
    ten: 'Script trên Filter không chạy',
    testData: '<script>alert(1)</script>',
    buoc: lines([`Mở ${HOME}`, 'Dán script vào Filter', 'Bấm Lọc', 'Xem HTML dòng kết quả']),
    mongDoi: exp({ 4: 'Không có hộp thoại alert. Ký tự < > hiện dạng text đã mã hóa.' }),
  });
  add({
    group: g, ref: 'UC-09', uuTien: 'P0', coverage: 'Negative', kyThuat: 'EG',
    ten: 'Chuỗi SQL trên Filter không nới phạm vi',
    testData: "' OR '1'='1",
    buoc: lines([`Mở ${HOME} bằng QA-AT-mttq-xa-a`, 'Đếm tổng bảng lúc chưa lọc', "Nhập ' OR '1'='1 vào Filter", 'Bấm Lọc', 'Đếm lại']),
    mongDoi: exp({ 5: 'Không lỗi SQL. Tổng sau lọc không lớn hơn tổng trước lọc. Không thấy hồ sơ ngoài phạm vi xã.' }),
  });
  add({
    group: g, ref: 'UC-09', uuTien: 'P1', coverage: 'Negative', kyThuat: 'EG',
    ten: 'Script trên query Status',
    testData: 'Status=<script>alert(1)</script>',
    buoc: lines(['Mở /admin/Home?Status=%3Cscript%3Ealert(1)%3C/script%3E']),
    mongDoi: exp({ 1: 'Không chạy alert. Không có stack.' }),
  });
  add({
    group: g, ref: 'UC-09', uuTien: 'P1', coverage: 'Error handling', kyThuat: 'EG',
    ten: 'Tham số lọc sai kiểu',
    testData: 'CategoryId=khong-phai-id',
    buoc: lines(['Mở /admin/Home?CategoryId=khong-phai-id']),
    mongDoi: exp({ 1: 'Không có stack, không lộ chuỗi kết nối. Màn báo lỗi tiếng Việt hoặc vẫn mở Tổng quan với danh sách trống.' }),
  });
}

ui();
filterBox();
for (const name of ['Lĩnh vực', 'Địa bàn', 'Trạng thái', 'Đơn vị xử lý', 'Cấp giải quyết']) droplist(name);
dates();
buttons();
grid();
kpi();
roles();
security();

const expectCount = { ui: 11, filter: 12, drop: 80, date: 18, btn: 12, grid: 15, kpi: 4, role: 4, sec: 4 };
const got = {
  ui: rows.filter((r) => r.group === G.ui).length,
  filter: rows.filter((r) => r.group === G.filter).length,
  drop: rows.filter((r) => r.group.startsWith('UC-03')).length,
  date: rows.filter((r) => r.group === G.date).length,
  btn: rows.filter((r) => r.group === G.btn).length,
  grid: rows.filter((r) => r.group === G.grid).length,
  kpi: rows.filter((r) => r.group === G.kpi).length,
  role: rows.filter((r) => r.group === G.role).length,
  sec: rows.filter((r) => r.group === G.sec).length,
};
for (const [k, n] of Object.entries(expectCount)) {
  if (got[k] !== n) throw new Error(`${k} = ${got[k]}, cần ${n}`);
}
if (rows.length !== 160) throw new Error('Tổng ' + rows.length);
if (rows[0].id !== 'TQ01_007' || rows.at(-1).id !== 'TQ01_166') throw new Error(rows[0].id + ' ' + rows.at(-1).id);
const ids = new Set(rows.map((r) => r.id));
if (ids.size !== 160) throw new Error('Trùng ID');

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet(SHEET);
if (!ws) throw new Error('Chưa có sheet ' + SHEET);
let exists = false;
ws.eachRow((row) => {
  if (textOf(row.getCell(1).value).trim() === 'TQ01_007') exists = true;
});
if (!exists) {
  let current = '';
  for (const tc of rows) {
    if (tc.group !== current) {
      current = tc.group;
      const g = ws.addRow([tc.group]);
      ws.mergeCells(g.number, 1, g.number, 11);
      g.getCell(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      g.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E75B6' } };
    }
    const r = ws.addRow([tc.id, tc.ref, tc.ten, tc.uuTien, tc.tienQuyet, tc.testData, tc.buoc, tc.mongDoi, tc.kyThuat, tc.coverage, '', '']);
    r.alignment = { wrapText: true, vertical: 'top' };
    r.getCell(11).dataValidation = {
      type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'],
    };
  }
} else {
  const byId = new Map(rows.map((tc) => [tc.id, tc]));
  ws.eachRow((row) => {
    const tc = byId.get(textOf(row.getCell(1).value).trim());
    if (!tc) return;
    row.getCell(2).value = tc.ref;
    row.getCell(3).value = tc.ten;
    row.getCell(6).value = tc.testData;
    row.getCell(8).value = tc.mongDoi;
  });
}
await wb.xlsx.writeFile(XLSX);
console.log(exists ? 'Đã sửa kỳ vọng trong workbook' : 'Đã ghi 160 case vào workbook');

const pending = rows.filter((r) => r.mongDoi.includes('[PENDING'));
const byQ = {};
for (const r of pending) {
  for (const q of r.mongDoi.match(/Q-[A-Z0-9-]+/g) || []) {
    byQ[q] = byQ[q] || [];
    byQ[q].push(r.id);
  }
}
fs.writeFileSync(path.join(DIR, 'blueprint_TQ_20261003.md'), `# Blueprint TQ — Dashboard tổng quan

Đã duyệt 2026-10-03. Sheet «${SHEET}». Case cũ TQ01_001–TQ01_006 giữ nguyên. Case mới TQ01_007–TQ01_166.

## Cây

- UC-01 Giao diện chung: 11
- UC-02 Ô Filter: 12
- UC-03 Droplist × 5: 80
- UC-04 Khoảng ngày: 18
- UC-05 Nút: 12
- UC-06 Lưới: 15
- UC-07 Số liệu mới: 4 (sáu case số liệu cũ nằm trước nhóm này)
- UC-08 Phạm vi: 4
- UC-09 An toàn: 4

Không đưa combobox, upload, checkbox, workflow xử lý hồ sơ.
Bỏ case mất mạng và đo thời gian phản hồi.
`);
fs.writeFileSync(path.join(DIR, 'questions_TQ_20261003.md'), `# Chỗ chưa chốt — Tổng quan\n\n${Object.keys(byQ).sort().map((q) => `- ${q}: ${byQ[q].length} case (${byQ[q].slice(0, 6).join(', ')})`).join('\n')}\n`);
fs.writeFileSync(path.join(DIR, 'charters_TQ_20261003.md'), `# Charter — Tổng quan /admin/Home

Khám phá: đổi lần lượt năm droplist, khoảng ngày, ô tìm, bấm Lọc, Xóa bộ lọc, sang trang, mở Xử lý, quay lại.
Bằng: ${HOME}, tài khoản QA-AT-mttq-tinh và QA-AT-mttq-xa-a.
Timebox: 25 phút.
Không đụng: gửi hồ sơ thật ngoài tiền tố QA-AUTOTEST, không publish quy trình.
`);
fs.writeFileSync(path.join(DIR, 'report_TQ_20261003.md'), `# Báo cáo sinh case Tổng quan

1. Màn /admin/Home, tiêu đề Tổng quan, menu Quản trị.
2. QC-CHUNG-01, QC-CHUNG-06, QC-CHUNG-13. Sáu case số liệu cũ giữ nguyên.
3. Chỉ màn Tổng quan quản trị. Không lặp bộ case tạo hồ sơ.
4. Checklist control. Bỏ mất mạng và đo tốc độ.
5. Dữ liệu thăm dò. Case nhãn biểu đồ có bước tạo hồ sơ QA-AUTOTEST.
6. Chín nhóm trong blueprint.
7. 160 case mới, TQ01_007 đến TQ01_166. PENDING ${pending.length}.
8. Phủ ô tìm, 5 droplist, khoảng ngày, nút, lưới, widget, biểu đồ, vai trò, an toàn.
9. Chỗ chưa chốt nằm ở questions_TQ_20261003.md.
10. Chờ QA đọc. Chưa sửa sau review.
11. PENDING ${pending.length}.
12. Cộng 6 case cũ: 166 case trên sheet.
`);

const payload = rows.map((tc) => ({
  id: tc.id, ref: tc.ref, ten: tc.ten, testData: tc.testData, mongDoi: tc.mongDoi,
}));
let daGhi = 0;
for (let i = 0; i < payload.length; i += BATCH) {
  const res = await ghiSheet('suaNoiDung', { chucNang: SHEET, rows: payload.slice(i, i + BATCH) });
  daGhi += res.daGhi || 0;
  console.log(`lô ${i / BATCH + 1}: sửa ${res.daGhi || 0}`);
}
console.log(JSON.stringify({ case: rows.length, pending: pending.length, daGhi }));
