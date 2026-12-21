'use strict';
/**
 * Tổng hợp Document1.docx: tên chức năng từ file tiến độ + chốt nghiệp vụ nhóm.
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell,
  WidthType, BorderStyle, Header, Footer, PageNumber, VerticalAlign, ShadingType,
} = require('docx');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const XLSX = path.join(REPO, 'projects/ELearning/docs/Theo dõi tiến độ công việc.xlsx');
const OUT = path.join(REPO, 'Document1.docx');

const thin = { style: BorderStyle.SINGLE, size: 4, color: '8AA0B8' };
const borders = { top: thin, bottom: thin, left: thin, right: thin };
const PAGE_W = 10080; // A4 usable ~ 11906 - 900*2

function run(text, opts = {}) {
  return new TextRun({
    text: String(text ?? ''),
    font: 'Times New Roman',
    size: opts.size || 24,
    bold: !!opts.bold,
    italics: !!opts.italics,
    color: opts.color,
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { after: opts.after ?? 120, before: opts.before ?? 0, line: 276 },
    children: [run(text, opts)],
  });
}

function pMix(parts, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { after: opts.after ?? 120, before: opts.before ?? 0, line: 276 },
    children: parts.map((x) => (typeof x === 'string' ? run(x) : run(x.text, x))),
  });
}

function h1(text) {
  return new Paragraph({
    spacing: { before: 280, after: 140 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: '1F4E79' } },
    children: [run(text, { bold: true, size: 28, color: '1F4E79' })],
  });
}

function h2(text) {
  return new Paragraph({
    spacing: { before: 220, after: 100 },
    children: [run(text, { bold: true, size: 26, color: '2E75B6' })],
  });
}

function h3(text) {
  return new Paragraph({
    spacing: { before: 160, after: 80 },
    children: [run(text, { bold: true, size: 24, color: '1F4E79' })],
  });
}

function bullet(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 60, line: 276 },
    indent: { left: 280 },
    children: [run('•  ' + text, opts)],
  });
}

function cell(text, opts = {}) {
  const fill = opts.fill;
  const lines = String(text ?? '').split('\n');
  return new TableCell({
    borders,
    width: { size: opts.w || 2000, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: fill ? { type: ShadingType.CLEAR, fill } : undefined,
    margins: { top: 40, bottom: 40, left: 60, right: 60 },
    children: lines.map(
      (line) =>
        new Paragraph({
          alignment: opts.align || AlignmentType.LEFT,
          spacing: { after: 20 },
          children: [run(line, { bold: !!opts.bold, size: opts.size || 20, color: opts.color })],
        })
    ),
  });
}

function headerRow(cols, widths) {
  return new TableRow({
    tableHeader: true,
    children: cols.map((c, i) =>
      cell(c, { bold: true, fill: '1F4E79', color: 'FFFFFF', w: widths[i], size: 20, align: AlignmentType.CENTER })
    ),
  });
}

function dataRow(vals, widths, fill) {
  return new TableRow({
    children: vals.map((v, i) => cell(v, { w: widths[i], fill, size: 20 })),
  });
}

function table(headers, rows, widths) {
  return new Table({
    width: { size: PAGE_W, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      headerRow(headers, widths),
      ...rows.map((r, idx) => dataRow(r, widths, idx % 2 === 1 ? 'F2F2F2' : 'FFFFFF')),
    ],
  });
}

function cellVal(v) {
  if (v == null) return '';
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((t) => t.text).join('');
    if (v.text) return String(v.text);
    if (v.result !== undefined) return String(v.result);
  }
  return String(v);
}

async function loadFunctions() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('Danh mục chức năng');
  const list = [];
  let group = '';
  let subgroup = '';
  ws.eachRow({ includeEmpty: false }, (row, n) => {
    if (n < 6) return;
    const a = cellVal(row.getCell(1).value).trim();
    const b = cellVal(row.getCell(2).value).trim();
    const d = cellVal(row.getCell(4).value).trim();
    const e = cellVal(row.getCell(5).value).trim();
    if (/^[A-Z]\.\s/.test(a) || /^[A-Z]\.\s/.test(b)) {
      group = a || b;
      subgroup = '';
      return;
    }
    if (/^[IVX]+\.\s/.test(a) || /^[IVX]+\.\s/.test(b)) {
      subgroup = a || b;
      return;
    }
    if (/^\d+$/.test(a) && b) {
      list.push({
        stt: a,
        ten: b,
        doiTuong: d,
        code: e || '—',
        group,
        subgroup,
      });
    }
  });
  return list;
}

function findFn(list, stt) {
  const f = list.find((x) => x.stt === String(stt));
  if (!f) throw new Error('Không thấy STT ' + stt);
  return f;
}

function labelFn(list, stts) {
  return stts
    .map((s) => {
      const f = findFn(list, s);
      return `STT ${f.stt} · ${f.ten}`;
    })
    .join('\n');
}

async function main() {
  const fns = await loadFunctions();
  if (fns.length !== 170) {
    console.warn('Số chức năng đọc được:', fns.length, '(kỳ vọng 170)');
  }

  const children = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [run('TỔNG HỢP TÊN CHỨC NĂNG VÀ CHỐT NGHIỆP VỤ NHÓM', { bold: true, size: 32, color: '1F4E79' })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [run('Hệ thống Trung tâm học tập số — Lạng Sơn', { italics: true, size: 24 })],
    }),
    pMix([
      { text: 'Ngày tổng hợp: ', bold: true },
      '21/12/2026',
    ]),
    pMix([
      { text: 'Nguồn 1 — tên chức năng: ', bold: true },
      'projects/ELearning/docs/Theo dõi tiến độ công việc.xlsx (sheet «Danh mục chức năng», STT 1–170).',
    ]),
    pMix([
      { text: 'Nguồn 2 — chốt nghiệp vụ nhóm: ', bold: true },
      'ảnh chụp hội thoại nhóm trong bản gốc Document1.docx (ngày 21/12/2026, người soạn trangg_ly). Bản ảnh gốc được giữ tại projects/ELearning/docs/_extract/Document1-goc-anh-nhom-2026-12-21.docx. Chỉ ghi những gì đọc được trên ảnh; không suy diễn thành expected khi nhóm chưa chốt.',
    ]),
    p('Cách đọc trạng thái trong file này:'),
    bullet('CHỐT — nhóm đã thống nhất trên chat (có người nói, có người xác nhận hoặc không còn phản đối).'),
    bullet('HIỆN TRẠNG — mô tả hệ thống / code đang chạy, chưa phải quy tắc mới.'),
    bullet('CÒN MỞ — đã nêu trên nhóm, chưa thấy câu trả lời dứt điểm. Không dùng làm expected khi test.'),
    bullet('THAM CHIẾU — tin chuyển tiếp hoặc trích danh mục; không tự coi là chốt mới của nhóm.'),
    p('File này không ghi mật khẩu, tài khoản thật hay số định danh lấy từ ảnh nhóm.', { italics: true, after: 200 }),
  );

  // ---- 1. Chốt ----
  children.push(h1('1. Chốt nghiệp vụ theo tên chức năng'));

  children.push(h2('1.1. Cổng truy cập theo đơn vị'));
  children.push(
    pMix([{ text: 'Tên chức năng liên quan (file tiến độ): ', bold: true }, 'không gắn một STT; liên quan toàn bộ phân hệ A–F.']),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'CHỐT']),
    p('Hoài hỏi hiện tại có phải chọn hệ thống theo nhóm người dùng rồi mới đăng nhập. Nhóm gửi bảng địa chỉ UAT (Sở / UBND xã / thôn / Trung tâm / người dân / học viên). Hoài hỏi vì sao tách địa chỉ, không dùng chung một link Sở rồi phân quyền theo tài khoản. Ngụy Minh trả lời: «Mỗi đơn vị sẽ có 1 giao diện riêng». Hoài hiểu «như con portal giáo dục». Minh đồng ý hướng đó.'),
    p('Bảng địa chỉ nhóm gửi (tên xã-a / thôn-b / tt-x trên ảnh là tên minh họa):'),
  );
  children.push(
    table(
      ['Đơn vị', 'Địa chỉ truy cập', 'Phạm vi nghiệp vụ'],
      [
        ['Sở GD&ĐT', 'sogddt.langson.edu.vn/can-bo', 'Tổng hợp, giám sát toàn tỉnh'],
        ['UBND xã A', 'xa-a.langson.edu.vn/can-bo', 'Quản lý và đối soát số liệu xã'],
        ['Thôn B', 'thon-b.langson.edu.vn/can-bo', 'Theo dõi học viên, lớp và minh chứng được giao'],
        ['Trung tâm X', 'tt-x.langson.edu.vn/can-bo', 'Quản lý lớp, giáo viên, học viên, điểm danh'],
        ['Người dân', 'tt-x.langson.edu.vn', 'Xem thông tin công khai'],
        ['Học viên', 'tt-x.langson.edu.vn/nguoi-dan', 'Đăng ký và tham gia học tập'],
      ],
      [2200, 4200, 3680]
    )
  );
  children.push(
    p('Bảng trên là nội dung nhóm đã gửi trên chat. Tên xã-a / thôn-b / tt-x là tên minh họa trên ảnh.', { italics: true, before: 120 }),
  );

  children.push(h2('1.2. Đăng ký, đăng nhập bằng số điện thoại'));
  children.push(
    pMix([{ text: 'Tên chức năng: ', bold: true }]),
    p(labelFn(fns, [87, 152])),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'CHỐT một phần · còn điểm mở ở mục 2']),
    bullet('Ngụy Minh: đăng ký có xác thực OTP.'),
    bullet('Ngụy Minh: chưa có OTP thì bypass đi.'),
    bullet('File tiến độ, STT 152 đã ghi chú «Bypass OTP» — khớp với câu trên.'),
    p('Hương hỏi: người dân tạo tài khoản (đăng ký) cần cán bộ xác nhận xong mới dùng được đúng không. Minh trả lời về OTP, chưa trả lời thẳng «cần / không cần Trung tâm xác nhận». Hương sau đó nói logic đang là «người dân tự đăng ký xong Trung tâm phải xác nhận»; Bình trả lời đợt đó đang sửa. Điểm «Trung tâm xác nhận sau đăng ký» để CÒN MỞ.'),
  );

  children.push(h2('1.3. Nhiều người dùng chung một điện thoại'));
  children.push(
    pMix([{ text: 'Tên chức năng: ', bold: true }]),
    p(labelFn(fns, [155])),
    p('Mô tả gốc trên file tiến độ / danh mục: cho phép tạo nhiều hồ sơ học viên trên cùng một điện thoại cho các thành viên hộ; chuyển giữa các hồ sơ bằng một thao tác, không cần đăng xuất, đăng nhập lại.'),
    pMix([{ text: 'Hiện trạng Bình nêu: ', bold: true }, 'hiện tại chỉ có chuyển hồ sơ.']),
    pMix([{ text: 'Trạng thái chốt: ', bold: true }, 'CHỐT']),
    p('Sau khi thảo luận (đổi tài khoản kiểu Google / Facebook trên cùng thiết bị, không làm hồ sơ kiểu Netflix trong một tài khoản), Ngụy Minh chốt:'),
    bullet('Làm đơn giản thôi.'),
    bullet('Mỗi người một tài khoản.'),
    bullet('Tài khoản nào dữ liệu tài khoản đó.'),
    bullet('Cho phép đăng nhập cùng lúc nhiều tài khoản trên một thiết bị.'),
    bullet('Đổi tài khoản không phải nhập lại mật khẩu.'),
    p('Hoài Ngô: «E cũng nghĩ như a Minh». Đan Vĩ: lưu lịch sử đăng nhập trên thiết bị, giống đăng nhập nhiều tài khoản trên cùng một thiết bị. Hoài cũng nêu: câu danh mục nói không cần đăng xuất–đăng nhập lại thì vẫn có thể đăng xuất rồi đăng nhập lại, chỉ là không bắt buộc làm thế.'),
    p('Không chốt mô hình «1 số điện thoại tạo nhiều hồ sơ» hay «1 tài khoản chứa nhiều hồ sơ rồi chọn hồ sơ». Huy Tuấn nêu mô hình đó; nhóm không lấy làm kết luận cuối.'),
  );

  children.push(h2('1.4. Quản lý hồ sơ học viên'));
  children.push(
    pMix([{ text: 'Tên chức năng: ', bold: true }]),
    p(labelFn(fns, [14, 76, 114, 139])),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'CHỐT']),
    p('Hương nhờ thêm ngày sinh và địa chỉ chi tiết vào hồ sơ học viên. Bình Vũ: «okela để a thêm».'),
    p('Danh mục hiện ghi họ tên, năm sinh, giới tính, thôn/bản/tổ dân phố, số điện thoại. Nhóm chốt bổ sung đúng hai trường: ngày sinh và địa chỉ chi tiết. Chưa bàn bắt buộc hay không, định dạng địa chỉ, hay thay «năm sinh» bằng «ngày sinh».'),
  );

  children.push(h2('1.5. Tham gia lớp học trực tuyến / Tổ chức lớp học trực tuyến'));
  children.push(
    pMix([{ text: 'Tên chức năng: ', bold: true }]),
    p(labelFn(fns, [26, 96, 122, 163])),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'CHỐT']),
    p('Hương hỏi lớp học trực tuyến có phải link Google Meet. Bình Vũ trả lời đang dùng LiveKit, không phải Meet. Luồng Bình mô tả:'),
    bullet('Trung tâm tạo lịch học trực tuyến và phòng học.'),
    bullet('Học viên vào lớp bằng nút «Vào lớp trực tuyến» trên lịch học hoặc đường dẫn được gửi.'),
    bullet('ABP kiểm tra quyền học viên, tình trạng ghi danh và thời gian buổi học, sau đó cấp token vào phòng LiveKit.'),
    bullet('Học viên xem video, nghe giảng và gửi câu hỏi bằng văn bản ngay trong phòng học.'),
    p('Hương: «Dạ vâng ạ».'),
    p('Nhóm còn gửi bảng so sánh LiveKit với Google Meet (vào lớp trong ứng dụng, phân quyền theo danh sách học viên ELC, ghi nhận tham gia, tính thời lượng, hỏi đáp, hạ tầng). Bảng này là tài liệu so sánh đi kèm chốt LiveKit, không thêm quy tắc mới ngoài luồng Bình nêu.'),
  );

  children.push(h2('1.6. Tổ chức lớp trực tuyến liên xã'));
  children.push(
    pMix([{ text: 'Tên chức năng: ', bold: true }]),
    p(labelFn(fns, [29, 73, 83, 125, 136, 148])),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'THAM CHIẾU — nhóm dán lại mô tả danh mục, không thấy chốt thêm']),
    p('Cùng một tên chức năng «Tổ chức lớp trực tuyến liên xã» xuất hiện ở nhiều phân hệ, khác đối tượng và mô tả:'),
    bullet('STT 29 · cán bộ Trung tâm: Trung tâm và điểm học tập của xã tham gia lớp liên xã; ghi nhận lượt về đúng xã, thôn/bản/tổ dân phố của học viên.'),
    bullet('STT 73 · cán bộ Sở: giảng viên cấp tỉnh giảng nhiều xã trong một buổi; có chế độ phát một chiều khi số điểm tham gia lớn; ghi nhận lượt về đúng xã, thôn của học viên.'),
    bullet('STT 83 · cán bộ thôn: kết nối điểm học tập thôn vào lớp liên xã; điểm danh tại chỗ; ghi nhận lượt về đúng xã, thôn của học viên.'),
    bullet('STT 125 / 136 / 148: bản mobile tương ứng Trung tâm / Sở / thôn.'),
    p('Nhóm dán các dòng UC này. Không thấy câu chốt mới ngoài nội dung danh mục.'),
  );

  children.push(h2('1.7. Kết nối điểm học tập vào lớp học kết hợp'));
  children.push(
    pMix([{ text: 'Tên chức năng: ', bold: true }]),
    p(labelFn(fns, [82, 146])),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'THAM CHIẾU']),
    p('Nhóm dán dòng STT 146 (mobile thôn): kết nối điểm học tập nhà văn hóa thôn vào lớp do giáo viên giảng từ Trung tâm bằng mã lớp; điểm danh tại chỗ. Không thấy thảo luận thêm trên các ảnh đã gửi.'),
  );

  children.push(h2('1.8. Mô hình tổ chức: Sở – xã – Trung tâm – thôn – điểm học tập'));
  children.push(
    pMix([{ text: 'Tên chức năng liên quan: ', bold: true }]),
    p(
      [
        labelFn(fns, [5, 74, 102, 61]),
        'STT 87 / 93 / 152 / 160 · đăng ký tài khoản và đăng ký lớp của người dân',
      ].join('\n')
    ),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'CHỐT (có một lần sửa cây tổ chức trong cùng buổi)']),
    p('Hương nêu lần đầu: Trung tâm là con của Sở; 1 xã có 1 Trung tâm; thôn/bản/tổ dân phố là con của Trung tâm, có các điểm học tập, kết nối điểm học tập vào lớp do giáo viên giảng từ Trung tâm.'),
    p('Hương hỏi Minh: dân có thể đăng ký tài khoản ở Trung tâm hoặc ở thôn đúng không. Minh: «Uk».'),
    p('Hương nhờ Bình sửa BE nghiệp vụ thôn vì code đang ghi nhận Trung tâm là con của thôn. Bình: «oke oke để a sửa». Hương nhờ thêm: cho dân đăng ký được vào thôn.'),
    p('Hương gửi lại cây: «Trung tâm là con của Sở. 1 Xã có 1 Trung tâm. Thôn/bản/tổ dân phố là con của trung tâm». Cây minh họa trên ảnh (chép nguyên văn tên trên ảnh):'),
    p('Tỉnh Lạng Sơn\n└─ Sở Giáo dục và Đào tạo\n    ├─ Trung tâm thị Lạng\n    │   ├─ Thôn A → Điểm học tập A1, Điểm học tập A2\n    │   └─ Thôn B → Điểm học tập B1\n    └─ Trung tâm Hữu Lũng\n        ├─ Thôn C\n        └─ Thôn D\nUBND xã Chi Lăng —— liên kết Trung tâm thị Lạng\nUBND xã Hữu Lũng —— liên kết Trung tâm Hữu Lũng', { align: AlignmentType.LEFT }),
    p('Ngay sau đó Hương sửa: «1 thôn có 1 điểm học tập thôi ạ, nó là 1 ấy»; «K có đến cấp điểm học tập đâu». Bình: «b oke oke». Ngụy Minh: «Coi thôn là điểm học tập luôn cho gọn».'),
    pMix([{ text: 'Kết luận lấy theo tin sau: ', bold: true }, '1 thôn = 1 điểm học tập; không tách thêm cấp điểm học tập dưới thôn; coi thôn là điểm học tập. Phần cây còn vẽ «Điểm học tập A1/A2» là bản trước khi Hương sửa.']),
    p('Tên «Trung tâm thị Lạng» và «UBND xã Chi Lăng» trên cây minh họa không trùng nhau. File này chép đúng chữ trên ảnh, không tự sửa tên đơn vị.'),
  );

  children.push(h2('1.9. Thuật ngữ khóa học và lớp học'));
  children.push(
    pMix([{ text: 'Tên chức năng liên quan: ', bold: true }, 'file tiến độ dùng «lớp học» (ví dụ STT 12 Quản lý lớp học; STT 7 Quản lý chương trình, chủ đề học tập). Không có chức năng tên «khóa học».']),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'CHỐT về nghĩa · CÒN MỞ về tên gọi thay thế']),
    bullet('Đan Vĩ hỏi hệ thống đang thống nhất gọi khóa học hay lớp học.'),
    bullet('Ngụy Minh: hai thuật ngữ khác nhau.'),
    bullet('Đan Vĩ: danh sách chức năng chỉ thấy lớp, không có khóa.'),
    bullet('Ngụy Minh: 1 khóa học sẽ có nhiều lớp học; có thể dùng từ khác.'),
    bullet('Đan Vĩ gợi ý «Chương trình học chẳng hạn» — đây là gợi ý, chưa thấy Minh hoặc BA chốt đổi tên.'),
  );

  children.push(h2('1.10. Xem lịch học, nhận thông báo nhắc lịch'));
  children.push(
    pMix([{ text: 'Tên chức năng: ', bold: true }]),
    p(labelFn(fns, [94, 161])),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'CÒN MỞ']),
    p('Hương trích mô tả: nhận thông báo nhắc trước buổi học và khi lịch đổi qua ứng dụng, tin nhắn SMS, Zalo OA hoặc Tammi OA. Hương hỏi: «ứng dụng, tin nhắn SMS và Zalo OA hoặc Tammi» hay «ứng dụng hoặc tin nhắn hoặc Zalo OA hoặc Tammi». Trên các ảnh đã gửi không thấy câu trả lời.'),
  );

  children.push(h2('1.11. Sáu chỉ số Thông tư 42 (tin chuyển tiếp)'));
  children.push(
    pMix([{ text: 'Tên chức năng liên quan: ', bold: true }]),
    p(labelFn(fns, [39, 52, 2, 36])),
    pMix([{ text: 'Trạng thái: ', bold: true }, 'THAM CHIẾU — Đan Vĩ chuyển tiếp bản tóm tắt, nhóm chưa bàn thêm trên ảnh']),
    p('Nội dung tin chuyển tiếp (giữ nguyên ý, không dùng làm căn cứ chấm pháp lý):'),
    bullet('Chỉ số 1 — Quản lý Trung tâm bằng phần mềm: theo dõi, lưu trữ và cập nhật hồ sơ Trung tâm, thông tin Ban giám đốc, danh sách cán bộ, giáo viên và phần mềm quản lý trên hệ thống.'),
    bullet('Chỉ số 2 — Hỗ trợ học trực tiếp và trực tuyến: giới thiệu lớp học, hỗ trợ người dân tham gia và theo dõi toàn bộ quá trình học tập trên nền tảng số.'),
    bullet('Chỉ số 3 — Mức tăng lượt người học (chỉ số bắt buộc): đo tỷ lệ gia tăng số lượt người học các chương trình GDTX trong năm học đang xét so với năm học trước, tính trên mỗi 100 người từ 15 đến 60 tuổi của xã.'),
    bullet('Chỉ số 4 — Công khai thông tin khóa học số: quản trị/xây dựng trang/hệ thống tin điện tử công khai danh mục các khóa học trên nền tảng số và lưu trữ danh sách các khóa đã triển khai trong năm.'),
    bullet('Chỉ số 5 — Tỷ lệ tài liệu học tập được số hóa: đo tỷ lệ tài liệu học tập của Trung tâm đã được chuyển sang dạng số và lưu trữ công khai/nội bộ trên kho học liệu nền tảng.'),
    bullet('Chỉ số 6 — Tỷ lệ lớp học trực tuyến hoặc kết hợp: đo lường tỷ lệ các lớp học trong năm được tổ chức theo hình thức trực tuyến hoặc kết hợp (trực tiếp tại nhà văn hóa thôn/bản kết nối trực tuyến).'),
    bullet('Điều kiện tổng thể theo tin: xã cần đạt ít nhất 4 trong 6 chỉ số; chỉ số 3 bắt buộc đạt.'),
    bullet('Ngưỡng tối thiểu theo tin: chỉ số 3 — nhóm 1 ≥ 5%, nhóm 2 ≥ 3%, nhóm 3 ≥ 2%; chỉ số 5 — nhóm 1 ≥ 70%, nhóm 2 ≥ 50%, nhóm 3 ≥ 30%; chỉ số 6 — nhóm 1 ≥ 30%, nhóm 2 ≥ 20%, nhóm 3 ≥ 10%.'),
    p('Khi viết expected pháp lý / ngưỡng chỉ số phải đối chiếu file docs/legal_refs/TT-42-2026-TT-BGDDT.pdf, không lấy tin nhóm làm căn cứ chấm.', { italics: true }),
  );

  children.push(h2('1.12. Việc vận hành nhóm giao (không phải quy tắc nghiệp vụ sản phẩm)'));
  children.push(
    bullet('Ngụy Minh giao Hoài làm một file Excel từ file của khách, thêm cột trạng thái, Coder,… để quản lý tiến độ; file đó cũng dùng nghiệm thu. Hoài nhận. Đây chính là hướng dùng file «Theo dõi tiến độ công việc.xlsx».'),
    bullet('Nhóm gửi link thiết kế giao diện. Không có chốt nghiệp vụ kèm theo trên ảnh.'),
    bullet('Nhóm gửi địa chỉ web Sở và thông tin đăng nhập để kiểm tra logic đăng ký. File tổng hợp này không chép thông tin đăng nhập.'),
  );

  // ---- 2. Còn mở ----
  children.push(h1('2. Việc nhóm đã nêu nhưng chưa chốt'));
  children.push(
    table(
      ['#', 'Việc còn mở', 'Ai nêu', 'Gắn chức năng (file tiến độ)'],
      [
        ['1', 'Sau khi người dân đăng ký, Trung tâm có bắt buộc xác nhận rồi mới dùng được tài khoản không?', 'Hương hỏi; Bình nói đang sửa; Minh chỉ trả lời về OTP', 'STT 87, 152 · Đăng ký, đăng nhập bằng số điện thoại'],
        ['2', 'Kênh nhắc lịch: các kênh dùng đồng thời hay chọn một trong các kênh?', 'Hương', 'STT 94, 161 · Xem lịch học, nhận thông báo nhắc lịch'],
        ['3', 'Nếu không gọi «khóa học» thì dùng tên nào (Đan Vĩ gợi ý «chương trình học»)?', 'Ngụy Minh / Đan Vĩ', 'STT 7 · Quản lý chương trình, chủ đề học tập; STT 12 · Quản lý lớp học'],
        ['4', 'Ngày sinh và địa chỉ chi tiết trên hồ sơ học viên: bắt buộc hay không, định dạng thế nào?', 'Hương nhờ thêm; Bình nhận làm', 'STT 14, 76, 114, 139 · Quản lý hồ sơ học viên'],
        ['5', 'Cây minh họa dùng tên «Trung tâm thị Lạng» gắn với «UBND xã Chi Lăng» — tên đơn vị thật là gì?', 'Hương gửi cây', 'STT 102 · Quản lý danh sách xã, Trung tâm và cấp tài khoản'],
      ],
      [600, 4200, 2480, 2800]
    )
  );

  // ---- 3. Tóm tắt chốt ----
  children.push(h1('3. Bảng tóm tắt chốt đã lấy được từ nhóm'));
  children.push(
    table(
      ['Mã', 'Chốt', 'Người chốt / xác nhận', 'Tên chức năng (file tiến độ)'],
      [
        ['C-01', 'Mỗi đơn vị có một giao diện riêng; UAT tách địa chỉ theo Sở / xã / thôn / Trung tâm / người dân / học viên.', 'Ngụy Minh', 'Cổng theo đơn vị (không một STT)'],
        ['C-02', 'Đăng ký có OTP; chưa có OTP thì bypass.', 'Ngụy Minh', 'STT 87, 152 · Đăng ký, đăng nhập bằng số điện thoại'],
        ['C-03', 'Mỗi người một tài khoản; dữ liệu theo tài khoản; một thiết bị đăng nhập cùng lúc nhiều tài khoản; đổi tài khoản không nhập lại mật khẩu.', 'Ngụy Minh; Hoài đồng ý', 'STT 155 · Nhiều người dùng chung một điện thoại'],
        ['C-04', 'Hồ sơ học viên bổ sung ngày sinh và địa chỉ chi tiết.', 'Hương đề nghị; Bình nhận làm', 'STT 14, 76, 114, 139 · Quản lý hồ sơ học viên'],
        ['C-05', 'Lớp trực tuyến dùng LiveKit trong ứng dụng, không dùng link Google Meet. Luồng: tạo lịch + phòng → Vào lớp / link → ABP kiểm quyền, ghi danh, giờ học → token LiveKit → xem, nghe, hỏi bằng văn bản.', 'Bình Vũ; Hương xác nhận', 'STT 26, 96, 122, 163'],
        ['C-06', 'Trung tâm là con của Sở; 1 xã có 1 Trung tâm; thôn là con của Trung tâm.', 'Hương nêu; Bình nhận sửa BE', 'STT 102; STT 61'],
        ['C-07', 'Dân đăng ký tài khoản ở Trung tâm hoặc ở thôn; dân đăng ký được vào thôn.', 'Hương hỏi; Minh «Uk»; Hương nhờ Bình mở đăng ký thôn', 'STT 87, 152; STT 93, 160'],
        ['C-08', '1 thôn có 1 điểm học tập; không tách cấp điểm học tập; coi thôn là điểm học tập.', 'Hương; Bình đồng ý; Ngụy Minh chốt «cho gọn»', 'STT 5, 74 · Quản lý điểm học tập'],
        ['C-09', 'Khóa học và lớp học là hai thuật ngữ khác nhau; 1 khóa học có nhiều lớp học.', 'Ngụy Minh', 'STT 12 · Quản lý lớp học (danh mục chưa có chức năng tên khóa học)'],
      ],
      [800, 4280, 2200, 2800]
    )
  );

  // ---- 4. Phụ lục tên chức năng ----
  children.push(h1('4. Phụ lục — tên chức năng theo file tiến độ'));
  children.push(
    p('Danh sách dưới đây lấy nguyên cột «Tên chức năng» trên sheet «Danh mục chức năng». Cột «Trạng thái code» lấy từ cùng file tại thời điểm đọc 21/12/2026; ô trống ghi «—». Cột này chỉ để đối chiếu tiến độ, không phải chốt nghiệp vụ.'),
  );

  const wApp = [700, 4200, 2580, 1400, 1200];
  let currentGroup = '';
  const appendixRows = [];
  for (const f of fns) {
    if (f.group !== currentGroup) {
      currentGroup = f.group;
      appendixRows.push(
        new TableRow({
          children: [
            new TableCell({
              borders,
              columnSpan: 5,
              width: { size: PAGE_W, type: WidthType.DXA },
              shading: { type: ShadingType.CLEAR, fill: 'D6E3F0' },
              margins: { top: 40, bottom: 40, left: 60, right: 60 },
              children: [new Paragraph({ children: [run(f.group, { bold: true, size: 20, color: '1F4E79' })] })],
            }),
          ],
        })
      );
    }
    appendixRows.push(
      dataRow([f.stt, f.ten, f.doiTuong, f.subgroup.replace(/^[IVX]+\.\s*/, ''), f.code], wApp, Number(f.stt) % 2 === 0 ? 'F7F9FC' : 'FFFFFF')
    );
  }
  children.push(
    new Table({
      width: { size: PAGE_W, type: WidthType.DXA },
      columnWidths: wApp,
      rows: [headerRow(['STT', 'Tên chức năng', 'Đối tượng sử dụng', 'Nhóm', 'Code'], wApp), ...appendixRows],
    })
  );

  children.push(
    p('Hết bản tổng hợp. Bản ảnh nhóm gốc được giữ riêng, không nằm trong file Word này.', { italics: true, before: 240 }),
  );

  const doc = new Document({
    styles: {
      default: {
        document: { styles: [{ id: 'Normal', run: { font: 'Times New Roman', size: 24 } }] },
      },
    },
    sections: [
      {
        properties: {
          page: { margin: { top: 900, right: 900, bottom: 900, left: 1000 } },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [run('ELearning · tổng hợp chốt nhóm · 21/12/2026', { size: 18, italics: true, color: '666666' })],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  run('Trang ', { size: 18 }),
                  new TextRun({ children: [PageNumber.CURRENT], font: 'Times New Roman', size: 18 }),
                  run(' / ', { size: 18 }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: 'Times New Roman', size: 18 }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT, buf);
  console.log('Wrote', OUT, 'functions=', fns.length, 'bytes=', buf.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
