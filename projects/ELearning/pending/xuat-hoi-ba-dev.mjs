/**
 * File duy nhất hỏi BA/Dev — ELearning
 * Nguồn: pending/README.md + decisions D-09/D-10/D-11
 * 2026-12-22: điền tạm 10 câu (Q-EL-07/08/02/03/17/21/30/11/12/06) — chưa chuyển Da chot
 */
import ExcelJS from 'exceljs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'Cau-hoi-BA-Dev-confirm.xlsx');

const fillHeader = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
const fillAnswer = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF2CC' } };
const fillSuggest = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2EFDA' } };
const fillP0 = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFCE4D6' } };
const fillClosed = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9EAD3' } };
const fillTam = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8CBAD' } };
const fontHeader = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Calibri', size: 11 };
const fontBody = { name: 'Calibri', size: 11 };
const thin = { style: 'thin', color: { argb: 'FFBDD7EE' } };

function paintHeader(row) {
  row.eachCell((c) => {
    c.fill = fillHeader;
    c.font = fontHeader;
    c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
    c.border = { top: thin, left: thin, bottom: thin, right: thin };
  });
  row.height = 34;
}

function addTable(wb, name, headers, rows, widths, answerCols, suggestCol) {
  const ws = wb.addWorksheet(name, {
    views: [{ state: 'frozen', ySplit: 1 }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  ws.addRow(headers);
  paintHeader(ws.getRow(1));
  for (const r of rows) {
    const row = ws.addRow(r);
    row.eachCell((c, col) => {
      c.font = fontBody;
      c.alignment = { wrapText: true, vertical: 'top' };
      c.border = { top: thin, left: thin, bottom: thin, right: thin };
      if (answerCols.includes(col)) c.fill = fillAnswer;
      if (suggestCol && col === suggestCol) c.fill = fillSuggest;
    });
    if (String(r[3] || '').includes('P0')) row.getCell(1).fill = fillP0;
    if (String(r[9] || '').startsWith('Tạm')) {
      row.getCell(10).fill = fillTam;
      row.height = 108;
    } else {
      row.height = 78;
    }
  }
  headers.forEach((_, i) => {
    ws.getColumn(i + 1).width = widths[i] || 18;
  });
  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: rows.length + 1, column: headers.length },
  };
  return ws;
}

const C = {
  hd: [
    'STT',
    'Mã',
    'Nhóm',
    'Ưu tiên',
    'Ai trả lời',
    'Vấn đề cần chốt',
    'Đề xuất / hỏi ngược (chọn 1 hoặc ghi phương án khác)',
    'Trả lời (BA/Dev điền)',
    'Ngày chốt',
    'Trạng thái',
  ],
  w: [6, 12, 16, 10, 14, 52, 62, 48, 14, 28],
};

/** @type {Array<[number,string,string,string,string,string,string]>} */
const rows = [
  [1, 'Q-EL-28', 'Phạm vi', 'P0', 'PO / BA',
    'Đợt test hiện tại có gồm học trực tuyến LiveKit và lớp liên xã không? Tổng quan xếp online = GĐ3, liên xã = GĐ5A, đăng ký dân = GĐ2.',
    'A) Chỉ MVP Phần 11 — chưa gen TC LiveKit / liên xã / TK dân.\nB) MVP + LiveKit (vào lớp, token, hỏi chữ); liên xã để đợt sau.\nC) MVP + LiveKit + 3 UC liên xã (Sở / TT / thôn).\nD) Gồm luôn đăng ký TK dân + xác nhận hồ sơ.\nHỏi ngược: PO chốt danh sách module đợt này bằng 1 câu để QA khóa phạm vi gen TC.'],
  [2, 'Q-EL-14', 'Phạm vi', 'Cao', 'BA / PO',
    'Danh-muc-chuc-nang.xlsx có phải bản chuẩn duy nhất, hay đợt đầu chỉ bám file MVP?',
    'A) Danh mục là chuẩn đủ; MVP chỉ là ưu tiên P1–P3 trong danh mục.\nB) Đợt đầu chỉ các dòng MVP đã BA trả lời 07/12; STT ngoài MVP không gen TC.\nC) Danh mục chuẩn cho map chức năng; expected lấy từ hệ + decisions.\nHỏi ngược: nếu hai file lệch nhau thì file nào thắng khi viết expected?'],
  [3, 'Q-EL-15', 'Phạm vi', 'Cao', 'BA / PO',
    'App mobile người dân (OTP / lịch / đăng ký lớp) có thuộc đợt đầu không?',
    'A) Không — chỉ web; app dân để GĐ2+.\nB) Có web responsive trên điện thoại, chưa cần app Flutter.\nC) Có cả app Flutter đợt này — cần bản dựng + TK dân.\nHỏi ngược: prototype MB-* là expected đợt này hay chỉ tham khảo?'],
  [4, 'Q-EL-01', 'Môi trường', 'P0', 'Dev / PO',
    'Tài khoản test từng vai trò (alias + quyền): quản trị đơn vị, UBND xã, thôn, GV, dân, thẩm định. Hiện chỉ có 2 TK admin cổng nghiệp vụ.',
    'A) Dev gửi bảng: vai trò · alias · mật khẩu · tenant · cổng được vào.\nB) Tạm 1 TK / cổng Sở và TT; case đúng vai trò BLOCKED.\nC) Dùng chung 2 TK hiện tại nhưng Dev xác nhận quyền đủ để smoke MVP.\nHỏi ngược: admin_dongkinh là Giám đốc TT, quản trị viên, hay tài khoản kỹ thuật?'],
  [5, 'Q-EL-07', 'Môi trường', 'P0', 'Dev / PO',
    'Trên môi trường test hiện tại có được tạo / sửa / xóa dữ liệu không?',
    'A) Được mutate, prefix QA-AUTOTEST, dọn sau case.\nB) Chỉ đọc — không gen/chạy case ghi.\nC) Được mutate trên tenant Đông Kinh; Sở chỉ đọc.\nHỏi ngược: dữ liệu mẫu portal có được sửa không, hay chỉ dữ liệu QA tự tạo?'],
  [6, 'Q-EL-08', 'Môi trường', 'Cao', 'Dev / PO',
    'Môi trường test có dữ liệu thật của người dùng không?',
    'A) Toàn dữ liệu mẫu / giả — được test PII giả.\nB) Có dữ liệu thật đã ẩn danh.\nC) Có PII thật — cấm export, cấm case phá dữ liệu.\nHỏi ngược: số trên portal Sở (128 TT / 42 xã) là mẫu hay số hệ? (xem Q-EL-22)'],
  [7, 'Q-EL-02', 'Môi trường', 'Cao', 'Dev / PO',
    '4 URL ddns hiện tại là dev, stag hay uat?',
    'A) Dev.\nB) Stag / QC.\nC) UAT gần bản giao.\nD) Dev nhưng đang dùng như môi trường QC.\nHỏi ngược: có URL khác cho bản giao / production không?'],
  [8, 'Q-EL-03', 'Môi trường', 'Cao', 'Dev / PO',
    'Còn cổng AdminCenter / tenant nào ngoài Sở GDĐT và Phường Đông Kinh không?',
    'A) Chỉ 2 tenant này + SSO chung.\nB) Còn AdminCenter — gửi URL.\nC) Còn tenant xã / thôn riêng — gửi danh sách.\nHỏi ngược: tạo tenant mới trên môi trường này được không?'],
  [9, 'Q-EL-17', 'Môi trường', 'Cao', 'Dev / PO',
    'URL chính thức từng cổng: 4 host ddns; trang công khai; /admin nghiệp vụ; /organization quản trị. /gioi-thieu có phải URL dùng không?',
    'A) 4 URL QA đang dùng là chính thức. Root host tenant là trang công khai, không cần /gioi-thieu. Sau login, /organization vào được trang quản trị.\nB) Cổng dân chỉ nằm host elearning-portal-*; root tenant vẫn là landing chọn cổng.\nC) /gioi-thieu vẫn là cổng người dân chính thức trên host tenant.\nHỏi ngược: host elearning-portal-* còn dùng song song với root tenant không? TK nào được vào /organization?'],
  [10, 'Q-EL-37', 'Môi trường', 'P0', 'Dev / PO',
    'admin_dongkinh không tải chương trình, lớp, điểm học, hồ sơ tự đăng ký; không xem được lịch. Thiếu quyền TK hay lỗi môi trường?',
    'A) Lỗi môi trường — Dev sửa API, QA smoke lại cùng TK.\nB) Đúng phân quyền — gửi TK Giám đốc / cán bộ TT đủ quyền MVP.\nC) TK hiện tại xem được một phần; gửi danh sách menu được phép.\nHỏi ngược: gửi giúp 1 ảnh màn Lớp học khi đăng nhập đúng vai trò, để QA biết expected.'],
  [11, 'Q-EL-23', 'Quyền', 'Cao', 'Dev / PO',
    'admin_dongkinh không xem lượt người học / chỉ số TT 42; chỉ tiêu thôn báo lỗi tải. Phân quyền đúng hay thiếu quyền?',
    'A) Đúng — chỉ Giám đốc xem chỉ số; gửi TK Giám đốc.\nB) Admin TT phải xem được — đây là bug / thiếu quyền.\nC) Chỉ tiêu thôn lỗi tải là bug, tách khỏi phân quyền chỉ số.\nHỏi ngược: vai trò nào được khóa số liệu và xem chỉ số 03?'],
  [12, 'Q-EL-21', 'Portal', 'Cao', 'Dev / BA',
    'Portal Đông Kinh: title «Phường Đông Kinh» nhưng header «Xã Tân Lập». Đơn vị đúng là gì?',
    'A) Tenant đúng là Phường Đông Kinh — header Tân Lập là dữ liệu mẫu / bug copy.\nB) Đơn vị hiển thị là Xã Tân Lập — title cần sửa.\nC) Tân Lập là dữ liệu demo gắn tạm vào tenant Đông Kinh.\nHỏi ngược: case portal assert tên nào?'],
  [13, 'Q-EL-22', 'Portal', 'TB', 'Dev / PO',
    'Portal Sở hiện 128 trung tâm / 42 xã đạt; dashboard Sở 0/0 xã. Số liệu mẫu hay số liệu hệ?',
    'A) Portal đang hard-code mẫu; dashboard 0 là hệ thật.\nB) Cả hai đều mẫu.\nC) Dashboard đúng; portal cần nối API.\nHỏi ngược: QA có được assert KPI portal đợt này không?'],
  [14, 'Q-EL-04', 'Lớp', 'P0', 'BA',
    'Bảng trạng thái lớp chính thức trên UI: vòng đời / công khai / «Cần kiểm tra» tách thế nào?',
    'A) Tách 3 thông tin như PRD: vòng đời + công khai + dấu cần kiểm tra.\nB) Một danh sách trạng thái: nháp / công bố / đang học / kết thúc / đã khóa / cần kiểm tra.\nC) Lấy đúng nhãn đang hiện trên hệ (kèm ảnh).\nHỏi ngược: «Chờ khóa số liệu» trên list lớp là trạng thái chính thức hay bộ lọc?'],
  [15, 'Q-EL-18', 'Lớp', 'P0', 'BA',
    'Trạng thái trên prototype («Chờ khóa số liệu»…) có phải expected chính thức không?',
    'A) Prototype = expected UI đợt này.\nB) Prototype chỉ tham khảo; expected theo hệ + câu trả lời Q-EL-04.\nC) Chỉ một số nhãn prototype giữ lại — liệt kê nhãn nào.\nHỏi ngược: nếu hệ và prototype lệch nhãn thì bên nào thắng?'],
  [16, 'Q-EL-05', 'Lớp', 'P0', 'BA',
    'Dấu «Cần kiểm tra»: khi nào chặn khóa? Ai bỏ dấu? Sau khóa còn sửa được không?',
    'A) Còn dấu thì chặn khóa; chỉ Giám đốc bỏ dấu; sau khóa không sửa.\nB) Dấu chỉ cảnh báo, vẫn khóa được; ghi lý do.\nC) Chặn khóa khi còn buổi chưa điểm danh; dấu cần kiểm tra không chặn.\nHỏi ngược: buổi «không tổ chức» có bắt buộc trước khi khóa không?'],
  [17, 'Q-EL-33', 'Lượt', 'P0', 'BA / Dev',
    'Hệ: chỉ chương trình «Tính vào chỉ số» mới sinh lượt khi khóa. BA 07/12: không cần đánh dấu, cứ có lớp là tính 1 lượt. Bản nào đúng?',
    'A) Theo hệ: giữ cờ «Tính vào chỉ số»; lớp gắn chương trình không tick thì không sinh lượt.\nB) Theo BA 07/12: bỏ cờ; mọi lớp đủ điều kiện đều sinh lượt.\nC) Cờ chỉ dùng cho chỉ số 03 (GDTX); lớp khác vẫn ghi nhận tham dự nhưng không vào chỉ số.\nHỏi ngược: ai được tick cờ này — TT, Sở, hay danh mục tỉnh?'],
  [18, 'Q-EL-10', 'Lượt', 'P0', 'BA',
    'Ai phân loại chương trình đủ điều kiện tính lượt? Lớp nào không tính?',
    'A) Không phân loại — mọi lớp đã khóa có HV dự ≥1 buổi đều tính (khớp BA 07/12).\nB) Sở / tỉnh gắn loại chương trình trên danh mục; TT không tự tick.\nC) TT tick «Tính vào chỉ số» khi tạo chương trình.\nD) Lớp trải nghiệm / không thuộc GDTX không tính — liệt kê loại.\nHỏi ngược: một HV học 2 lớp cùng chương trình trong năm = 2 lượt hay 1?'],
  [19, 'Q-EL-26', 'Từ vựng', 'P0', 'BA / Dev',
    '«Trên hệ Chương trình => khóa học». Chương trình = danh mục; chương trình học = mỗi năm; khóa học = khoảng thời gian; lớp nằm trong khóa. Đổi nhãn hay thêm tầng mới? Hệ vẫn menu «Chương trình, chủ đề»; portal «Khóa học» = từng lớp.',
    'A) Chỉ đổi nhãn: menu Chương trình trên hệ sẽ thành Khóa học; mô hình vẫn Chương trình → Lớp.\nB) Thêm thực thể Khóa học chứa nhiều lớp; BA gửi sơ đồ 4 tầng + màn hình.\nC) Giữ hệ như hiện tại: Chương trình/chủ đề + Lớp; portal gọi lớp công khai là «Khóa học».\nD) «Chương trình học» = kế hoạch năm; khác chương trình danh mục — gửi ví dụ 1 chương trình qua 2 năm.\nHỏi ngược: khi gen TC, chữ trên UI expected là «Chương trình, chủ đề» hay «Khóa học»?'],
  [20, 'Q-EL-32', 'Cây / điểm học', 'P0', 'BA / Dev',
    'Đã chốt 1 thôn = 1 điểm học (D-09). Còn: portal lọc «Điểm học tập trung tâm»; STT 5 quản lý «Trung tâm chính và các điểm học»; menu hệ «Điểm học tập».',
    'A) «Điểm học tập trung tâm» = trụ sở TT, vẫn là địa điểm riêng, không phải thôn.\nB) Bỏ địa điểm TT; lớp tại TT ghi địa điểm = tên Trung tâm, không vào danh mục thôn.\nC) STT 5 đổi nghĩa: quản lý thôn (= điểm học) + thông tin trụ sở TT; không còn cấp điểm dưới thôn.\nD) Menu «Điểm học tập» giữ tên nhưng mỗi dòng = 1 thôn.\nHỏi ngược: lớp học trực tiếp tại TT gắn địa điểm nào trên form tạo lớp?'],
  [21, 'Q-EL-36', 'Cây', 'Cao', 'BA',
    'UBND xã đứng đâu trên cây? Ảnh: UBND xã ngang Sở, liên kết TT cùng xã. Confirm nhóm không nói lại.',
    'A) Giữ ảnh: UBND xã liên kết TT, không phải con Sở trên nhánh học tập.\nB) UBND xã là con tỉnh, ngang Sở; TT vẫn con Sở.\nC) UBND xã quản lý / xác nhận số liệu; TT tổ chức lớp — hai nhánh song song.\nHỏi ngược: gửi 1 sơ đồ đã chốt (ảnh hoặc text) để QA thay README §4.4.'],
  [22, 'Q-EL-38', 'Cây', 'Cao', 'BA',
    'Confirm: 1 xã = 1 TT, TT con Sở. MVP khởi tạo #1 khớp. MVP Q10: BA từng nói cho tự do, không để 1 TT chỉ thuộc 1 tỉnh.',
    'A) Đợt này / MVP: cứng 1 xã = 1 TT thuộc 1 Sở; Q10 để giai đoạn sau.\nB) 1 xã 1 TT chủ quản, nhưng TT được phục vụ xã khác / tỉnh khác.\nC) Cho nhiều TT một xã và TT liên tỉnh ngay — cần rule ghi lượt.\nHỏi ngược: HV tỉnh khác đăng ký lớp (MVP Q17) tính lượt về xã nào?'],
  [23, 'Q-EL-34', 'Tenant', 'Cao', 'Dev',
    'Cây tenant Sở 21/12 chỉ thấy «Phường Đông Kinh · Trung tâm». UBND xã và thôn nằm đâu trên hệ?',
    'A) Tenant chỉ cấp TT; UBND xã và thôn là dữ liệu bên trong tenant TT.\nB) Có tenant / cổng riêng cho xã và thôn — gửi URL + TK.\nC) Menu «UBND xã» / «Thôn» trên cổng TT là lối vào, không phải tenant con.\nHỏi ngược: Sở tạo xã mới thì hệ tự tạo TT mặc định như MVP #1 không?'],
  [24, 'Q-EL-31', 'Liên xã', 'P0', 'Dev',
    'UC liên xã của Trung tâm (STT 29) nằm màn nào? Cổng TT menu «Lớp liên xã» báo dành cho cán bộ Sở.',
    'A) Menu trên cổng TT đang trỏ nhầm màn Sở — Dev sửa quyền / route.\nB) UC 29 nằm menu khác — gửi đường dẫn + TK cán bộ TT được phân công giảng.\nC) Đợt này liên xã chỉ Sở tổ chức; TT chỉ tham gia — sửa lại UC 29.\nHỏi ngược: admin_dongkinh có phải vai trò được tổ chức liên xã không?'],
  [25, 'Q-EL-35', 'Liên xã', 'Cao', 'BA / Dev',
    'Ngưỡng «số điểm tham gia lớn» để bật phát một chiều? Điểm danh thôn tại chỗ và HV tự vào LiveKit có cộng trùng lượt không?',
    'A) BA ghi số ngưỡng cụ thể (vd từ N điểm trở lên thì một chiều).\nB) Cán bộ Sở chọn tay chế độ một chiều, không có ngưỡng cứng.\nC) Lượt: 1 HV / 1 lớp = 1 lượt dù điểm danh thôn hay tự vào LiveKit — không cộng trùng.\nD) Điểm danh thôn tại chỗ là nguồn chính; LiveKit chỉ để học, không tự sinh lượt.\nHỏi ngược: HV xã A học buổi liên xã do Sở tổ chức — lượt vào chỉ số xã A hay xã tổ chức? (catalog: về xã/thôn HV)'],
  [26, 'Q-EL-27', 'LiveKit', 'Cao', 'BA / Dev',
    'Expected phòng LiveKit đủ những gì? Confirm nhóm: xem video, nghe giảng, hỏi chữ, token ABP. STT 26 còn share màn hình, bảng trắng, tự ghi thời gian tham dự, chế độ đường truyền yếu.',
    'A) Đợt này chỉ đúng confirm nhóm: vào bằng lịch/link, token, video, tiếng, hỏi chữ.\nB) Đủ STT 26: thêm share màn hình, bảng trắng, điểm danh tự động, chế độ yếu.\nC) LiveKit chỉ phòng họp; điểm danh vẫn do cán bộ trên sổ — STT 26 «tự ghi thời gian» chưa làm.\nD) Fail token: chưa ghi danh / ngoài giờ / sai quyền — gửi đúng câu báo trên UI.\nHỏi ngược: nút «Vào lớp trực tuyến» nằm lịch HV, lịch TT, hay cả hai? Link gửi qua kênh nào?'],
  [27, 'Q-EL-19', 'Học viên', 'P0', 'BA',
    'Dân tự đăng ký lớp trên app/web được không, hay chỉ đăng ký hộ qua cán bộ thôn / TT? Confirm nhóm mới nói đăng ký tài khoản ở TT hoặc thôn.',
    'A) Dân tự tạo TK + tự đăng ký lớp; cán bộ duyệt ghi danh.\nB) Dân chỉ tạo TK; đăng ký lớp do cán bộ thôn / TT làm hộ.\nC) Cả hai kênh: tự đăng ký và đăng ký hộ; cùng vào «Đăng ký học».\nD) Portal chỉ hướng dẫn liên hệ; tự đăng ký lớp chưa mở đợt này.\nHỏi ngược: «Đăng ký ở thôn» là dân tự tạo trên cổng thôn hay cán bộ thôn tạo hộ TK?'],
  [28, 'Q-EL-29', 'TK dân', 'P0', 'BA / Dev',
    'Dân đăng ký TK tại TT vs tại thôn: ai xác nhận? Từ chối thì sao? Chưa xác nhận có đăng nhập được không?',
    'A) Đăng ký tại TT → cán bộ TT xác nhận; tại thôn → cán bộ thôn xác nhận.\nB) Mọi hồ sơ về hàng chờ TT; thôn chỉ hỗ trợ tạo hộ.\nC) Chưa xác nhận: đăng nhập được nhưng chưa ghi danh lớp.\nD) Chưa xác nhận: chặn đăng nhập đến khi duyệt.\nE) Từ chối: dân sửa và gửi lại; hoặc phải tạo hồ sơ mới.\nHỏi ngược: hệ «Hồ sơ tự đăng ký» có tab Từ chối — expected thông báo cho dân là gì?'],
  [29, 'Q-EL-30', 'OTP', 'Cao', 'Dev / BA',
    'Đã chốt bypass OTP chỉ trên môi trường test (D-11). Còn hỏi: khi OTP đã bật trên bản giao, expected mã sai / hết hạn / gửi lại / bỏ trống?',
    'A) Bản giao bắt buộc OTP; mã sai / hết hạn thì chặn, cho gửi lại sau N giây — Dev ghi N.\nB) Môi trường test: bỏ qua bước OTP, không hiện ô nhập.\nC) Môi trường test: hiện ô OTP nhưng chấp nhận mã cố định (Dev ghi mã, không đưa vào tài liệu công khai nếu là secret).\nHỏi ngược: QA test hiện tại bỏ qua OTP và đi thẳng xác nhận cán bộ — đúng không?'],
  [30, 'Q-EL-16', 'Auth dân', 'Cao', 'BA / Dev',
    'Đăng nhập dân: chỉ OTP SĐT hay còn VNeID?',
    'A) Chỉ SĐT + OTP (STT 87); VNeID chưa làm.\nB) OTP là chính; VNeID tùy chọn nếu đã tích hợp.\nC) Bắt buộc VNeID với một số thao tác (đăng ký lớp / xem hồ sơ).\nHỏi ngược: đợt test hiện tại có cần case VNeID không?'],
  [31, 'Q-EL-11', 'Học viên', 'Cao', 'BA / pháp chế',
    'CCCD có bắt buộc làm khóa trùng học viên không? Mục đích, quyền tra cứu, hồ sơ thiếu CCCD?',
    'A) CCCD bắt buộc khi tạo hồ sơ; trùng CCCD thì chặn.\nB) CCCD tùy chọn; khóa chính là mã HV nội bộ; CCCD dùng khi có để cảnh báo trùng.\nC) CCCD bắt buộc khi import Excel; tạo tay thì mã nội bộ.\nD) Thiếu CCCD vẫn học được; đánh dấu hồ sơ chưa đủ định danh.\nHỏi ngược: ai được xem CCCD đầy đủ — chỉ TT hay cả xã/Sở?'],
  [32, 'Q-EL-12', 'Phân công', 'TB', 'BA',
    'Phân công GV / dạy chéo Trung tâm: ai cấp, ai thu hồi, thời hạn?',
    'A) Người có quyền tạo lớp chọn GV; đổi sau công bố phải nhập lý do (BA Q1).\nB) Dạy chéo: TT nhận lớp cấp quyền có hạn theo lớp; hết hạn thì mất quyền điểm danh.\nC) Giám đốc TT cấp / thu hồi mọi phân công trong TT.\nHỏi ngược: Giám đốc TT X dạy lớp tại TT Y — quyền khóa số liệu thuộc Y đúng không?'],
  [33, 'Q-EL-06', 'CMS', 'TB', 'BA',
    'Luồng tin: ai duyệt? Một người vừa soạn vừa duyệt được không? Gỡ bài về đâu?',
    'A) Tách người soạn và người duyệt; không kiêm cùng một bài.\nB) Cho kiêm nếu có cả hai quyền.\nC) Gỡ bài → ẩn khỏi portal, giữ bản đã công bố trong quản trị.\nD) Gỡ bài → về nháp để sửa rồi gửi duyệt lại.\nHỏi ngược: tin đã công bố mà bản sửa đang chờ duyệt — portal hiện bản cũ đúng không?'],
  [34, 'Q-EL-13', 'Chỉ số', 'Cao', 'BA',
    'Ngưỡng nhóm xã 5% / 3% / 2% cố định trong code hay cấu hình bằng danh mục?',
    'A) Cứng 5/3/2; tỉnh chỉ được đặt cao hơn, không thấp hơn mức tối thiểu thông tư.\nB) Danh mục cấu hình theo kỳ; kỳ cũ giữ ngưỡng đã áp.\nC) MVP cứng; cấu hình để GĐ sau.\nHỏi ngược: case BVA dùng đúng 5/3/2 hay số tỉnh đã cấu hình trên môi trường?'],
  [35, 'Q-EL-20', 'Chỉ số', 'TB', 'BA',
    'KPI «LỚP ĐANG MỞ … Kết hợp/trực tuyến 25% · ngưỡng nhóm 2: 20%» trên list lớp thuộc chỉ số nào, có trong MVP không?',
    'A) Thuộc chỉ số 4 / tỷ lệ lớp trực tuyến-kết hợp — ngoài MVP, không assert đợt này.\nB) Có trên UI nhưng chỉ tham khảo; MVP chỉ assert chỉ số 03.\nC) Đưa vào đợt này — BA xác nhận công thức và ngưỡng 20%/25%.\nHỏi ngược: số 25% và 20% lấy từ cấu hình tỉnh hay hard-code prototype?'],
  [36, 'Q-EL-39', 'Điểm danh', 'P0', 'BA',
    'Mỗi HV/buổi có những trạng thái điểm danh nào? Trạng thái nào = «có mặt» để sinh lượt? Vắng / phép / muộn / về sớm?',
    'A) Chỉ hai trạng thái: Có mặt / Vắng. Chỉ Có mặt mới xét lượt.\nB) Có mặt / Vắng / Có phép. Phép không tính có mặt.\nC) Thêm Muộn / Về sớm — BA ghi trạng thái nào vẫn tính có mặt.\nD) Chưa tick = chưa điểm danh (khác Vắng); khóa buổi bắt buộc đủ trạng thái từng HV.\nHỏi ngược: gửi giúp danh sách trạng thái đúng trên UI điểm danh.'],
  [37, 'Q-EL-40', 'Khóa lớp', 'P0', 'BA',
    'Còn buổi chưa điểm danh thì có được khóa lớp không? Buổi quá ngày chưa điểm danh / chưa ghi «không tổ chức»?',
    'A) Chặn khóa đến khi mọi buổi có kết quả điểm danh hoặc đã ghi không tổ chức (như prototype).\nB) Cho khóa; buổi thiếu không tính vào chuyên cần; HV vẫn có lượt nếu đã có mặt ≥1 buổi khác.\nC) Quá ngày mà chưa điểm danh: hệ tự đánh thiếu / cần kiểm tra; Giám đốc vẫn khóa được sau khi xác nhận.\nHỏi ngược: BA Q2 chưa trả lời vế «buổi cuối chưa điểm danh» — chốt giúp một câu.'],
  [38, 'Q-EL-41', 'Số liệu gốc', 'P0', 'BA',
    'Ai nhập dân số 15–60, ai nhập lượt lịch sử? STT 38 giao cả hai cho BGĐ TT; STT 51 giao cả hai cho xã; MVP: TT nhập lượt, xã nhập dân số.',
    'A) Theo MVP đã BA xác nhận 07/12: TT nhập lượt lịch sử; xã nhập dân số; lãnh đạo xã xác nhận.\nB) Theo danh mục STT 38: BGĐ TT nhập cả hai; xã chỉ xác nhận.\nC) Cả TT và xã đều nhập được; bản nào xác nhận sau thì dùng bản đó — cần rule xung đột.\nHỏi ngược: nếu A, STT 38/51 sẽ được sửa danh mục không?'],
  [39, 'Q-EL-42', 'Khóa lớp', 'P0', 'BA / PO',
    'Sau khóa: MVP nói chỉ đọc; STT 23 nói điều chỉnh sau khóa phải ghi lý do và lưu vết. Đợt này theo bản nào?',
    'A) MVP: sau khóa chỉ đọc; sửa sau khóa để GĐ1B.\nB) Đợt này đã cho sửa sau khóa nếu có lý do + quyền Giám đốc; lưu lịch sử.\nC) Chỉ Sở / hậu kiểm được yêu cầu mở khóa; TT không tự sửa.\nHỏi ngược: nếu A, nút Sửa trên lớp đã khóa phải ẩn/disable — Dev xác nhận hệ hiện tại.'],
  [40, 'Q-EL-43', 'Lượt', 'P0', 'BA',
    'HV học 2 lớp cùng năm = mấy lượt? HV ngoài 15–60 có vào tử số Chỉ số 03 không? HV xã khác học tại TT ghi lượt về xã nào?',
    'A) Mỗi lớp đã khóa có HV dự ≥1 buổi = 1 lượt; 2 lớp = 2 lượt. Không lọc tuổi ở tử số. Lượt về xã/thôn trên hồ sơ HV.\nB) Mỗi người / năm học tối đa 1 lượt dù học nhiều lớp.\nC) Tử số chỉ đếm HV 15–60 tuổi; HV ngoài độ tuổi vẫn học nhưng không vào Chỉ số 03.\nD) Lượt lớp thường về xã của TT tổ chức; chỉ liên xã mới về xã HV.\nHỏi ngược: TT 42 nói «số lượt người học» — BA chốt đơn vị đếm giúp QA.'],
  [41, 'Q-EL-44', 'Năm học', 'Cao', 'BA',
    'Lớp vắt hai năm học: lượt ghi năm nào? Mốc năm học có phải 01/09–31/08?',
    'A) Năm học 01/09–31/08; lượt theo ngày kết thúc lớp (cùng hướng D-03).\nB) Lượt theo ngày khóa số liệu.\nC) Lượt theo từng buổi: buổi thuộc năm học nào thì vào năm đó — một lớp có thể tách 2 năm.\nHỏi ngược: lớp kết thúc 31/08 và lớp kết thúc 01/09 thuộc năm học nào?'],
  [42, 'Q-EL-45', 'Vai trò TT', 'P0', 'BA',
    'Trong TT: ai tạo/sửa/công bố/kết thúc lớp, điểm danh, khóa số liệu? Phó Giám đốc có khóa được không?',
    'A) Cán bộ được phân công: tạo/sửa lớp, điểm danh. Chỉ Giám đốc khóa. Công bố: BA ghi vai trò.\nB) Mọi thành viên BGĐ (Giám đốc + Phó) đều khóa được.\nC) GV chỉ điểm danh lớp mình; không tạo lớp.\nD) Gửi ma trận vai trò × thao tác (tạo, sửa, công bố, điểm danh, kết thúc, khóa, xem chỉ số).\nHỏi ngược: admin_dongkinh đang là vai trò nào trong ma trận đó?'],
  [43, 'Q-EL-46', 'Vai trò thôn', 'Cao', 'BA',
    'Cán bộ thôn: tạo lớp? Sửa lịch lớp TT tại thôn? Điểm danh lớp đó? Thấy HV thôn khác cùng lớp?',
    'A) Thôn không tạo lớp; được điểm danh + sửa lịch lớp mở tại thôn mình; chỉ thấy HV thôn mình.\nB) Thôn điểm danh được cả lớp; thấy mọi HV của lớp tại điểm thôn.\nC) Thôn chỉ điểm danh; lịch do TT giữ.\nD) MVP thôn chưa vào — case thôn BLOCKED / ngoài đợt (kèm Q-EL-28).\nHỏi ngược: STT 75 «thôn lập lịch» thuộc MVP hay GĐ1A?'],
  [44, 'Q-EL-47', 'Công khai', 'Cao', 'BA',
    'Ai công bố lớp lên portal? Điều kiện công bố? Lớp kết thúc / đã khóa còn hiện không?',
    'A) Người có quyền công bố (tách khỏi người tạo lớp); chỉ hiện lớp đã công bố; lớp đã khóa vẫn hiện ở mục đã kết thúc.\nB) Công bố tự động khi chuyển «Đang học» / «Mở đăng ký».\nC) Lớp đã khóa ẩn khỏi portal; chỉ còn danh sách khóa đã triển khai trong năm (chỉ số 4).\nHỏi ngược: portal đang hiện lớp «Đang mở đăng ký» — trạng thái này map với trạng thái nào trên cổng TT?'],
  [45, 'Q-EL-48', 'Ghi danh', 'Cao', 'BA',
    'Hết chỗ / danh sách chờ / hủy đăng ký / hạ sĩ số dưới số đã ghi danh — rule MVP?',
    'A) MVP: hết chỗ thì chặn ghi danh; chưa có danh sách chờ (chờ để GĐ2 / STT 16).\nB) MVP đã có danh sách chờ; đủ chỗ thì lần lượt duyệt.\nC) Hủy đăng ký được đến trước ngày khai giảng; chỗ trả lại.\nD) Hạ sĩ số dưới số đã ghi danh: chặn lưu.\nHỏi ngược: «số lượng học viên dự kiến» là sĩ số tối đa bắt buộc hay chỉ để tham khảo?'],
  [46, 'Q-EL-49', 'Lịch học', 'Cao', 'BA',
    'Trùng lịch: cùng lớp, cùng điểm, cùng GV, cùng HV — chặn hay cảnh báo? Buổi đã điểm danh có đổi giờ được không?',
    'A) Chặn trùng hai buổi cùng lớp và trùng điểm; cảnh báo trùng GV và trùng lịch HV (đề xuất rà soát Q13).\nB) Mọi trùng chỉ cảnh báo, vẫn lưu.\nC) MVP chưa check trùng — không viết case trùng đợt này.\nD) Buổi đã điểm danh: cấm đổi giờ; phải hủy buổi rồi tạo buổi mới.\nHỏi ngược: BA Q13 vẫn «Cần BA chốt» — chọn A/B/C giúp QA.'],
  [47, 'Q-EL-50', 'Chỉ số 03', 'P0', 'BA',
    'Thiếu dân số, dân số = 0, chưa có lượt năm trước, tăng trưởng âm: UI hiện gì? Đạt/chưa đạt?',
    'A) Thiếu một đầu vào → «Chưa đủ dữ liệu», không kết luận đạt.\nB) Năm trước chưa nhập → coi = 0 và vẫn tính %.\nC) Dân số = 0 → báo lỗi, không chia.\nD) % âm hoặc dưới ngưỡng → «Chưa đạt»; đúng bằng ngưỡng → «Đạt» (TT 42: ít nhất).\nHỏi ngược: xã chưa xác nhận dân số thì TT xem Chỉ số 03 ở trạng thái Tạm tính đúng không?'],
  [48, 'Q-EL-51', 'Hồ sơ HV', 'Cao', 'BA',
    'Tiêu chí hồ sơ trùng? Cảnh báo hay chặn? Ai duyệt gộp? Sau gộp điểm danh và lượt về hồ sơ nào?',
    'A) Trùng khi cùng họ tên + năm sinh + thôn; cảnh báo, vẫn cho tạo; TT duyệt gộp.\nB) Trùng CCCD (nếu có) thì chặn; không có CCCD thì cảnh báo theo họ tên+năm sinh.\nC) Thôn phát hiện trùng chỉ gửi TT; TT bắt buộc xử lý trước khi ghi danh.\nD) Gộp: giữ mã hồ sơ cũ hơn; chuyển hết lớp/điểm danh/lượt; không cộng đôi lượt cùng lớp.\nHỏi ngược: hai hồ sơ cùng người đã cùng sinh lượt một lớp — sau gộp còn 1 lượt đúng không?'],
  [49, 'Q-EL-52', 'Vòng đời lớp', 'P0', 'BA',
    '«Kết thúc lớp» và «Khóa số liệu» có phải hai bước? Ai kết thúc? Sau ngày kết thúc còn điểm danh / thêm buổi?',
    'A) Hai bước: hết ngày hoặc cán bộ bấm Kết thúc → Chờ khóa; Giám đốc khóa. Sau kết thúc vẫn điểm danh bù đến khi khóa.\nB) Hết ngày tự Kết thúc; không điểm danh thêm; chỉ khóa.\nC) Không có bước Kết thúc riêng; lớp Đang học đến khi Giám đốc khóa.\nHỏi ngược: prototype có «Chờ khóa số liệu» sau khi lớp kết thúc — đó là expected đợt này không? (Q-EL-18)'],
  [50, 'Q-EL-53', 'Online / liên xã', 'Cao', 'BA / Dev',
    'Lớp trực tuyến / kết hợp / liên xã: «có mặt» lấy từ điểm danh cán bộ, LiveKit tự ghi giờ, hay cả hai? Ai khóa lớp liên xã?',
    'A) Mọi hình thức: cán bộ (TT hoặc thôn) điểm danh là nguồn sinh lượt; LiveKit không tự sinh lượt.\nB) LiveKit tự ghi thời gian; đủ N phút = có mặt — BA ghi N.\nC) Kết hợp: HV tại thôn do cán bộ thôn điểm danh; HV học nhà do LiveKit hoặc tự điểm danh.\nD) Lớp liên xã: Giám đốc TT của từng HV không khóa; Sở hoặc TT tổ chức khóa một lần — BA chỉ đơn vị.\nHỏi ngược: nếu A, STT 26 «tự ghi thời gian tham dự» chỉ để đối soát, không thay điểm danh?'],
  [51, 'Q-EL-54', 'Vai trò xã', 'Cao', 'BA',
    'Cán bộ xã xác nhận thay lãnh đạo được không? Luồng TT 42: UBND xã tổng hợp minh chứng Chỉ số 03, Giám đốc TT xác nhận — trên hệ đi thế nào?',
    'A) Cán bộ xã nhập dân số; chỉ lãnh đạo xã xác nhận. MVP Chỉ số 03 dừng ở xác nhận dân số + xem kết quả.\nB) Cán bộ xã được xác nhận nếu được phân quyền.\nC) Hồ sơ minh chứng Chỉ số 03 (GĐ3): xã lập, Giám đốc TT xác nhận — chưa thuộc MVP.\nHỏi ngược: MVP đợt này có bắt buộc bước lãnh đạo xã xác nhận dân số trước khi hiện «Đạt» không?'],
  [52, 'Q-EL-55', 'Tài khoản', 'Cao', 'BA / Dev',
    'Xã tạo TK (STT 60) xong còn cần tỉnh duyệt không? Khóa TK xã khác khóa danh tính SSO thế nào? «Xóa» TK tại xã nghĩa là gì?',
    'A) Xã tạo/khóa phân công trong xã; không xóa danh tính SSO; tỉnh xem toàn tỉnh (STT 103).\nB) Mọi TK do quản trị tỉnh tạo; xã chỉ đề nghị.\nC) «Xóa» tại xã = thu hồi phân công xã đó, phiên đang mở hết hiệu lực; vẫn vào xã khác nếu còn phân công (hướng rà soát MVP STT 60).\nHỏi ngược: cán bộ thôi việc tại xã — BA chốt giúp thao tác trên UI là Khóa, Gỡ quyền, hay Xóa?'],
  [53, 'Q-EL-56', 'Lượt', 'P0', 'BA',
    'Lượt chính thức vào Chỉ số 03 lúc HV có mặt buổi đầu, hay chỉ sau khi Giám đốc khóa lớp? BA Q2 «Không cần khóa lớp cho học viên» nghĩa là gì?',
    'A) Lượt dự kiến hiện khi HV đã có mặt ≥1 buổi; lượt chính thức / Chỉ số 03 chỉ cộng sau khi khóa lớp (prototype + tổng quan).\nB) Lượt vào Chỉ số 03 ngay khi HV có mặt buổi đầu, không chờ khóa; khóa chỉ để chốt hồ sơ.\nC) «Không cần khóa lớp cho học viên» = không khóa từng HV; vẫn khóa cả lớp rồi mới ghi lượt chính thức.\nHỏi ngược: dashboard prototype tách «Đã khóa 1.012 / chờ xác nhận 233» — «chờ xác nhận» có vào Chỉ số 03 không?'],
  [54, 'Q-EL-57', 'Vai trò TT', 'Cao', 'BA',
    'Hồ sơ học viên (STT 14): cán bộ Trung tâm được tạo/sửa hồ sơ không, hay chỉ Ban giám đốc?',
    'A) Cán bộ TT được phân công được tạo/sửa hồ sơ và ghi danh; STT 14 cột đối tượng sẽ sửa.\nB) Chỉ BGĐ tạo/sửa hồ sơ; cán bộ chỉ thêm HV đã có sẵn vào lớp.\nC) Cán bộ tạo được; sửa họ tên/năm sinh/thôn chỉ BGĐ.\nHỏi ngược: GV lớp có được thêm HV vào lớp mình không?'],
  [55, 'Q-EL-58', 'Số liệu gốc', 'Cao', 'BA',
    'Dân số / lượt lịch sử đã xác nhận mà sửa: ai duyệt bản đính chính? Trong lúc chờ, Chỉ số 03 dùng số cũ hay Tạm tính?',
    'A) Sửa → Tạm tính; lãnh đạo xã xác nhận lại; trong lúc đó báo cáo dùng số đã xác nhận trước đó.\nB) Sửa → Tạm tính; trong lúc chờ không kết luận đạt/chưa đạt.\nC) Chỉ người đã xác nhận (hoặc lãnh đạo xã) được sửa; TT không tự sửa dân số đã xác nhận.\nHỏi ngược: BA Q4 còn hỏi «ai duyệt bản đính chính» — chốt giúp một vai trò.'],
  [56, 'Q-EL-59', 'Số liệu gốc', 'Cao', 'BA',
    'Nhập lượt lịch sử: bắt buộc đính minh chứng? Nhập tổng năm hay tách theo chương trình/chủ đề như STT 38?',
    'A) Bắt buộc file minh chứng; thiếu thì chặn lưu. Nhập tách theo chương trình/chủ đề, hệ cộng thành tổng năm.\nB) Minh chứng khuyến khích, không chặn. Nhập một tổng lượt năm là đủ cho MVP.\nC) MVP nhập tổng năm + đính minh chứng; tách chương trình để GĐ1B/hồ sơ TT 42.\nHỏi ngược: dân số 15–60 có bắt buộc nguồn/minh chứng không, hay chỉ lượt lịch sử?'],
];

const closed = [
  ['D-09', 'Cây tổ chức', '1 thôn = 1 điểm học. Ảnh cây trên đĩa sai (còn A1/A2). QA không hỏi lại nghiệp vụ này. Còn hỏi địa điểm Trung tâm — Q-EL-32. Cần team gửi ảnh cây đã sửa.', 'QA Phuong 21/12 18:07'],
  ['D-10', 'UC thôn / số 146', 'Số 146 trong confirm nhóm là nhầm — bỏ qua. UC thôn liên xã lấy nội dung điểm 3. Map danh mục: liên xã thôn 83/148; 82/146 là lớp kết hợp.', 'QA Phuong 21/12 18:07'],
  ['D-11', 'OTP', 'Bypass OTP chỉ trên môi trường test. Bản giao không bypass. Q-EL-30 đã có trả lời tạm A ngày 22/12 — còn thiếu N giây gửi lại.', 'QA Phuong 21/12 18:07'],
  ['Q-EL-09', 'ADO', 'Project E-Learning · team E-Learning Team · Sprint 1.', 'QA Trang 15/12'],
];

const wb = new ExcelJS.Workbook();
wb.creator = 'QA ELearning';
wb.created = new Date('2026-12-21');
wb.title = 'Câu hỏi BA/Dev — ELearning';

const hd = wb.addWorksheet('Huong dan');
const lines = [
  'File duy nhất hỏi BA / Dev — ELearning',
  '',
  'Cách điền (nhanh):',
  '1. Mở sheet «Cau hoi». Mỗi dòng là 1 việc cần chốt.',
  '2. Đọc cột xanh «Đề xuất / hỏi ngược» — chọn A/B/C… hoặc ghi phương án khác vào cột vàng «Trả lời».',
  '3. Ghi «Ngày chốt». Không đổi mã Q-EL.',
  '4. Lọc cột Ưu tiên = P0 trước. Ưu tiên P0 chặn gen test case.',
  '5. Lọc cột Trạng thái = Tạm: QA đã điền trước, BA/Dev xác nhận hoặc sửa. Chưa chuyển sang Da chot.',
  '',
  'Sheet «Da chot»: việc QA đã ghi nhận, không cần trả lời lại.',
  'Sheet «Cau hoi»: toàn bộ câu còn mở (gộp file 18/12 + confirm 21/12 + rule/luồng còn thiếu).',
  'Điền tạm 2026-12-22 (QA Phuong): Q-EL-07 A · 08 A · 02 UAT/product · 03 A · 17 URL + /organization + root công khai · 21 A sửa header · 30 A · 11 A · 12 A · 06 B + portal giữ bản cũ.',
  'Phân tích spec (rule nếu A / nếu B): docs/PHAN-TICH-SPEC-THIEU-RULE-LUONG-20261221.md',
  'Ưu tiên rule MVP trước khi gen TC: Q-EL-39 điểm danh · 40 khóa lớp · 41 số liệu gốc · 42 sửa sau khóa · 43 đơn vị lượt · 45 quyền TT · 56 thời điểm ghi lượt · 04 trạng thái lớp · 05 cần kiểm tra · 33 tính lượt.',
  '',
  'Ô vàng = BA/Dev điền. Ô xanh = gợi ý để trả lời nhanh, không phải expected đã chốt. Ô cam cột Trạng thái = trả lời tạm, chờ confirm.',
  'Sau khi điền / xác nhận: gửi lại QA. QA ghi decisions.md, lấp README, xóa câu đã chốt khỏi pending, rồi mới gen TC.',
  '',
  'Nguồn: pending/README.md · decisions.md D-08…D-11 · docs/NGHIEP-VU-CONFIRM-20261221.md',
];
lines.forEach((t, i) => {
  hd.getCell(i + 1, 1).value = t;
  hd.getCell(i + 1, 1).font = { name: 'Calibri', size: i === 0 ? 14 : 11, bold: i === 0 || t.startsWith('Cách') };
  hd.getCell(i + 1, 1).alignment = { wrapText: true };
});
hd.getColumn(1).width = 120;

const closedRows = closed.map((r, i) => [i + 1, ...r]);
const wsClosed = addTable(
  wb,
  'Da chot',
  ['STT', 'Mã', 'Nhóm', 'Kết luận đã ghi', 'Người / ngày'],
  closedRows,
  [6, 12, 18, 88, 24],
  [],
  0
);
closedRows.forEach((_, i) => {
  wsClosed.getRow(i + 2).eachCell((c) => {
    c.fill = fillClosed;
  });
});

const TAM = {
  'Q-EL-07': {
    status: 'Tạm',
    answer:
      'TẠM 22/12: A) Được mutate, prefix QA-AUTOTEST, dọn sau case.\nCòn hỏi ngược: dữ liệu mẫu portal có được sửa không, hay chỉ dữ liệu QA tự tạo?',
  },
  'Q-EL-08': {
    status: 'Tạm',
    answer:
      'TẠM 22/12: A) Toàn dữ liệu mẫu / giả — được test PII giả.\nCòn hỏi ngược: số trên portal Sở (128 TT / 42 xã) là mẫu hay số hệ? (Q-EL-22)',
  },
  'Q-EL-02': {
    status: 'Tạm',
    answer:
      'TẠM 22/12: C) UAT gần bản giao. 4 URL ddns hiện tại là UAT. Bản bàn giao là product (production).\nChưa gửi URL product.',
  },
  'Q-EL-03': {
    status: 'Tạm',
    answer: 'TẠM 22/12: A) Chỉ 2 tenant này + SSO chung.',
  },
  'Q-EL-17': {
    status: 'Tạm — còn host portal-*',
    answer:
      'TẠM 22/12: Hiện đang có 4 URL như QA đang dùng. Khi đã login rồi vào /organization thì vẫn vào được trang quản trị. https://elearning-so-gddt.ddns.net/ là trang công khai luôn, không cần /gioi-thieu. «Không xác định được Trung tâm» trên /gioi-thieu vì không có link/path như vậy.\nCòn làm rõ: host elearning-portal-so-gddt / elearning-portal-dongkinh dùng thế nào nếu root tenant đã là trang công khai; root Đông Kinh có cùng quy tắc không.',
  },
  'Q-EL-21': {
    status: 'Tạm',
    answer:
      'TẠM 22/12: A) Tenant đúng là Phường Đông Kinh — header Tân Lập là dữ liệu mẫu / bug copy. Cần sửa header.',
  },
  'Q-EL-30': {
    status: 'Tạm — còn N giây',
    answer:
      'TẠM 22/12: A) Bản giao bắt buộc OTP; mã sai / hết hạn thì chặn, cho gửi lại sau N giây.\nDev chưa ghi N. Môi trường test vẫn theo D-11 (bypass OTP).',
  },
  'Q-EL-11': {
    status: 'Tạm — còn quyền / thiếu CCCD',
    answer:
      'TẠM 22/12: A) CCCD bắt buộc khi tạo hồ sơ; trùng CCCD thì chặn.\nCòn hỏi: mục đích dùng CCCD; ai được xem CCCD đầy đủ; hồ sơ thiếu CCCD xử lý thế nào.',
  },
  'Q-EL-12': {
    status: 'Tạm — còn thu hồi / thời hạn',
    answer:
      'TẠM 22/12: A) Người có quyền tạo lớp chọn GV; đổi sau công bố phải nhập lý do (BA Q1).\nCòn hỏi: ai thu hồi phân công; dạy chéo Trung tâm cấp quyền trong bao lâu.',
  },
  'Q-EL-06': {
    status: 'Tạm — còn ai duyệt / gỡ bài',
    answer:
      'TẠM 22/12: B) Cho kiêm nếu có cả hai quyền.\nHỏi ngược: tin đã công bố mà bản sửa đang chờ duyệt — portal hiện bản cũ: Đúng.\nCòn hỏi: ai duyệt tin; gỡ bài về đâu (C hay D).',
  },
};

addTable(
  wb,
  'Cau hoi',
  C.hd,
  rows.map((r) => {
    const tam = TAM[r[1]];
    return [...r, tam ? tam.answer : '', tam ? '2026-12-22' : '', tam ? tam.status : 'Chưa trả lời'];
  }),
  C.w,
  [8, 9],
  7
);

await wb.xlsx.writeFile(OUT);
console.log('wrote', OUT, 'questions', rows.length);
