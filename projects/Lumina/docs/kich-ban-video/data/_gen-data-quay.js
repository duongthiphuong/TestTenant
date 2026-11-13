'use strict';
/**
 * Sinh bộ dữ liệu quay video Công cụ — văn phong hành chính nhà nước.
 * Chạy: node projects/Lumina/docs/kich-ban-video/data/_gen-data-quay.js
 */
const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  Header,
  Footer,
  PageNumber,
} = require('docx');
const ExcelJS = require('exceljs');

const OUT = __dirname;

const thin = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: '000000',
};
const borders = { top: thin, bottom: thin, left: thin, right: thin };
const noBorder = {
  style: BorderStyle.NONE,
  size: 0,
  color: 'FFFFFF',
};
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };

function run(text, opts = {}) {
  return new TextRun({
    text,
    font: 'Times New Roman',
    size: opts.size || 26, // 13pt
    bold: !!opts.bold,
    italics: !!opts.italics,
    allCaps: !!opts.allCaps,
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { after: opts.after ?? 120, before: opts.before ?? 0, line: 360 },
    children: [run(text, opts)],
  });
}

function pMulti(parts, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.JUSTIFIED,
    spacing: { after: opts.after ?? 120, before: opts.before ?? 0, line: 360 },
    children: parts.map((x) => (typeof x === 'string' ? run(x, opts) : run(x.text, { ...opts, ...x }))),
  });
}

function emptyP() {
  return new Paragraph({ spacing: { after: 80 }, children: [] });
}

function cell(text, opts = {}) {
  const lines = String(text).split('\n');
  return new TableCell({
    borders: opts.noBorder ? noBorders : borders,
    width: { size: opts.w || 4500, type: WidthType.DXA },
    children: lines.map(
      (line) =>
        new Paragraph({
          alignment: opts.align || AlignmentType.CENTER,
          spacing: { after: 40 },
          children: [run(line, { bold: opts.bold, size: opts.size || 24, italics: opts.italics })],
        })
    ),
  });
}

async function writeDocx(filename, children) {
  const doc = new Document({
    styles: {
      default: {
        document: {
          styles: [
            {
              id: 'Normal',
              run: { font: 'Times New Roman', size: 26 },
            },
          ],
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, right: 1134, bottom: 1134, left: 1418 }, // ~2cm / 2.5cm
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [run('Tài liệu dùng nội bộ · UBND xã Minh Phú', { size: 18, italics: true })],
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
                  run('', { size: 18 }),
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
  fs.writeFileSync(path.join(OUT, filename), buf);
  console.log('wrote', filename);
}

async function genCongVanThamChieu() {
  // Tài liệu tham chiếu khi soạn thảo công văn — tờ trình / đề nghị gốc
  await writeDocx('01-To-trinh-de-nghi-trien-khai-ke-hoach-Q4-2026.docx', [
    new Table({
      width: { size: 9000, type: WidthType.DXA },
      columnWidths: [4500, 4500],
      rows: [
        new TableRow({
          children: [
            cell('ỦY BAN NHÂN DÂN\nXÃ MINH PHÚ', { bold: true, w: 4500, noBorder: false }),
            cell('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc', {
              bold: true,
              w: 4500,
            }),
          ],
        }),
      ],
    }),
    emptyP(),
    p('Số: 126/TTr-UBND', { align: AlignmentType.LEFT, bold: false }),
    p('Minh Phú, ngày 05 tháng 11 năm 2026', { align: AlignmentType.RIGHT, italics: true }),
    emptyP(),
    p('TỜ TRÌNH', { align: AlignmentType.CENTER, bold: true, size: 28, allCaps: true }),
    p('V/v đề nghị ban hành công văn đôn đốc triển khai kế hoạch công tác quý IV năm 2026', {
      align: AlignmentType.CENTER,
      italics: true,
    }),
    emptyP(),
    p('Kính gửi: Chủ tịch Ủy ban nhân dân xã Minh Phú.', { align: AlignmentType.LEFT }),
    emptyP(),
    p(
      'Căn cứ Luật Tổ chức chính quyền địa phương năm 2025; căn cứ Kế hoạch số 42/KH-UBND ngày 12/01/2026 của UBND xã Minh Phú về công tác năm 2026; căn cứ tình hình thực hiện nhiệm vụ 9 tháng đầu năm,'
    ),
    p(
      'Văn phòng UBND xã kính đề nghị Chủ tịch UBND xã xem xét, cho chủ trương ban hành công văn đôn đốc các thôn, các bộ phận chuyên môn khẩn trương hoàn thành các nhiệm vụ còn lại của quý IV năm 2026, trong đó tập trung các nội dung sau:'
    ),
    p('1. Rà soát, cập nhật tiến độ thực hiện chỉ tiêu kinh tế - xã hội quý IV; báo cáo trước ngày 20/11/2026.'),
    p('2. Đôn đốc giải ngân vốn đầu tư công các công trình chuyển tiếp; không để chậm tiến độ giải ngân.'),
    p('3. Chuẩn bị nội dung phục vụ hội nghị sơ kết công tác năm 2026, dự kiến tổ chức trong tháng 12/2026.'),
    p('4. Tăng cường công tác tuyên truyền, giữ vững an ninh trật tự trên địa bàn.'),
    emptyP(),
    p('Văn phòng UBND xã kính trình Chủ tịch xem xét, quyết định./.'),
    emptyP(),
    new Table({
      width: { size: 9000, type: WidthType.DXA },
      columnWidths: [4500, 4500],
      rows: [
        new TableRow({
          children: [
            cell('Nơi nhận:\n- Như trên;\n- Các Phó Chủ tịch UBND xã;\n- Các bộ phận chuyên môn;\n- Lưu: VT, VP.', {
              align: AlignmentType.LEFT,
              size: 22,
              w: 4500,
              noBorder: true,
            }),
            cell('KT. CHỦ TỊCH\nCHÁNH VĂN PHÒNG\n\n\n\nPhạm Thị Hằng', {
              bold: true,
              w: 4500,
              noBorder: true,
            }),
          ],
        }),
      ],
    }),
  ]);
}

async function genGhiChepHop() {
  await writeDocx('03-Phieu-ghi-chep-hop-giao-ban-tuan-12-11-2026.docx', [
    p('ỦY BAN NHÂN DÂN XÃ MINH PHÚ', { align: AlignmentType.CENTER, bold: true }),
    p('VĂN PHÒNG', { align: AlignmentType.CENTER, bold: true }),
    emptyP(),
    p('PHIẾU GHI CHÉP CUỘC HỌP', { align: AlignmentType.CENTER, bold: true, size: 28 }),
    p('Giao ban tuần — ngày 12 tháng 11 năm 2026', { align: AlignmentType.CENTER, italics: true }),
    emptyP(),
    pMulti([{ text: 'Thời gian: ', bold: true }, { text: '14 giờ 00, thứ Tư ngày 12/11/2026' }], {
      align: AlignmentType.LEFT,
    }),
    pMulti([{ text: 'Địa điểm: ', bold: true }, { text: 'Phòng họp UBND xã Minh Phú' }], {
      align: AlignmentType.LEFT,
    }),
    pMulti([{ text: 'Chủ trì: ', bold: true }, { text: 'Đồng chí Nguyễn Văn Thành — Chủ tịch UBND xã' }], {
      align: AlignmentType.LEFT,
    }),
    pMulti(
      [
        { text: 'Thành phần: ', bold: true },
        {
          text: 'Các Phó Chủ tịch UBND xã; Công chức Văn phòng, Địa chính, Tài chính — Kế hoạch, Văn hóa — Xã hội; Trưởng các thôn.',
        },
      ],
      { align: AlignmentType.LEFT }
    ),
    pMulti([{ text: 'Thư ký: ', bold: true }, { text: 'Đồng chí Lê Thị Mai — Công chức Văn phòng' }], {
      align: AlignmentType.LEFT,
    }),
    emptyP(),
    p('I. NỘI DUNG CUỘC HỌP', { bold: true, align: AlignmentType.LEFT }),
    p('1. Nghe báo cáo nhanh tình hình thực hiện nhiệm vụ tuần từ 05/11 đến 11/11/2026.'),
    p('2. Đánh giá tiến độ giải ngân vốn đầu tư công; tiến độ thu ngân sách xã.'),
    p('3. Chuẩn bị hội nghị sơ kết công tác năm 2026.'),
    p('4. Công tác đảm bảo an ninh trật tự, phòng chống cháy nổ cuối năm.'),
    emptyP(),
    p('II. Ý KIẾN PHÁT BIỂU (tóm tắt)', { bold: true, align: AlignmentType.LEFT }),
    p(
      '- Đồng chí Phó Chủ tịch phụ trách kinh tế: đề nghị các thôn đôn đốc hộ dân hoàn thiện hồ sơ hỗ trợ nhà ở; báo cáo danh sách trước 18/11/2026.'
    ),
    p(
      '- Đồng chí Công chức Tài chính — Kế hoạch: tỷ lệ giải ngân đạt khoảng 72% kế hoạch năm; còn 02 công trình chậm do vướng mặt bằng.'
    ),
    p(
      '- Đồng chí Công chức Văn hóa — Xã hội: đề xuất tổ chức hoạt động tuyên truyền an toàn giao thông tại 03 thôn trọng điểm trong tuần tới.'
    ),
    emptyP(),
    p('III. KẾT LUẬN CỦA CHỦ TRÌ', { bold: true, align: AlignmentType.LEFT }),
    p('1. Các bộ phận chuyên môn hoàn thiện báo cáo tuần, gửi Văn phòng trước 17 giờ ngày 13/11/2026.'),
    p('2. Giao Công chức Địa chính phối hợp thôn Minh Tân tháo gỡ mặt bằng công trình đường liên thôn trước 25/11/2026.'),
    p('3. Giao Văn phòng dự thảo chương trình hội nghị sơ kết năm, trình Chủ tịch chậm nhất ngày 28/11/2026.'),
    p('4. Cuộc họp giao ban tuần sau tổ chức vào 14 giờ ngày 19/11/2026 tại Phòng họp UBND xã.'),
    emptyP(),
    p('Cuộc họp kết thúc lúc 15 giờ 30 cùng ngày./.', { align: AlignmentType.LEFT }),
    emptyP(),
    new Table({
      width: { size: 9000, type: WidthType.DXA },
      columnWidths: [4500, 4500],
      rows: [
        new TableRow({
          children: [
            cell('THƯ KÝ\n\n\n\nLê Thị Mai', { bold: true, w: 4500, noBorder: true }),
            cell('CHỦ TRÌ CUỘC HỌP\n\n\n\nNguyễn Văn Thành', { bold: true, w: 4500, noBorder: true }),
          ],
        }),
      ],
    }),
  ]);
}

async function genPhuongAnGoiY() {
  // Văn bản gợi ý chỉ tiêu kèm theo khi lập phương án (bổ sung cho sheet số liệu)
  await writeDocx('02b-De-xuat-nhiem-vu-phat-trien-KTXH-2027.docx', [
    p('ỦY BAN NHÂN DÂN XÃ MINH PHÚ', { align: AlignmentType.CENTER, bold: true }),
    emptyP(),
    p('ĐỀ XUẤT NHIỆM VỤ TRỌNG TÂM', { align: AlignmentType.CENTER, bold: true, size: 28 }),
    p('Phát triển kinh tế - xã hội năm 2027', { align: AlignmentType.CENTER, italics: true }),
    emptyP(),
    p('I. Mục tiêu tổng quát', { bold: true, align: AlignmentType.LEFT }),
    p(
      'Tiếp tục duy trì tốc độ tăng trưởng kinh tế ổn định; nâng cao đời sống nhân dân; hoàn thành các chỉ tiêu về văn hóa, giáo dục, y tế và giảm nghèo bền vững trên địa bàn xã.'
    ),
    p('II. Nhiệm vụ trọng tâm đề xuất', { bold: true, align: AlignmentType.LEFT }),
    p('1. Kinh tế: đẩy mạnh sản xuất nông nghiệp theo hướng hàng hóa; hỗ trợ hợp tác xã; thu hút đầu tư nhỏ và vừa.'),
    p('2. Hạ tầng: hoàn thiện đường giao thông nông thôn; nâng cấp trạm y tế; chỉnh trang khu vực trung tâm xã.'),
    p('3. Văn hóa — xã hội: giữ vững phổ cập giáo dục; tăng tỷ lệ người dân tham gia bảo hiểm y tế; giảm hộ nghèo.'),
    p('4. Quốc phòng — an ninh: giữ vững ổn định chính trị, trật tự an toàn xã hội.'),
    p('III. Kiến nghị', { bold: true, align: AlignmentType.LEFT }),
    p(
      'Đề nghị UBND xã giao bộ phận chuyên môn xây dựng phương án chi tiết, kèm phân công đơn vị chủ trì và thời hạn hoàn thành từng nhiệm vụ./.'
    ),
  ]);
}

async function genSoLieuXlsx() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'UBND xã Minh Phú';
  wb.created = new Date(2026, 10, 1);

  // Sheet 1 — chỉ tiêu
  const ws = wb.addWorksheet('Chỉ tiêu KT-XH 2026', {
    properties: { defaultRowHeight: 20 },
    views: [{ state: 'frozen', ySplit: 5 }],
  });
  ws.columns = [
    { header: 'STT', key: 'stt', width: 6 },
    { header: 'Lĩnh vực', key: 'linhVuc', width: 22 },
    { header: 'Chỉ tiêu', key: 'chiTieu', width: 42 },
    { header: 'Đơn vị', key: 'donVi', width: 12 },
    { header: 'Kế hoạch 2026', key: 'kh', width: 14 },
    { header: 'Ước thực hiện 2026', key: 'th', width: 18 },
    { header: 'Đề xuất 2027', key: 'dx', width: 14 },
    { header: 'Ghi chú', key: 'gc', width: 28 },
  ];

  // Title block
  ws.mergeCells('A1:H1');
  ws.getCell('A1').value = 'ỦY BAN NHÂN DÂN XÃ MINH PHÚ';
  ws.getCell('A1').font = { name: 'Times New Roman', size: 14, bold: true, color: { argb: 'FF1F4E79' } };
  ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };

  ws.mergeCells('A2:H2');
  ws.getCell('A2').value = 'BẢNG CHỈ TIÊU KINH TẾ - XÃ HỘI NĂM 2026 VÀ ĐỀ XUẤT NĂM 2027';
  ws.getCell('A2').font = { name: 'Times New Roman', size: 13, bold: true };
  ws.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' };

  ws.mergeCells('A3:H3');
  ws.getCell('A3').value = 'Dùng làm số liệu đầu vào khi lập phương án phát triển KT-XH';
  ws.getCell('A3').font = { name: 'Times New Roman', size: 11, italic: true, color: { argb: 'FF595959' } };
  ws.getCell('A3').alignment = { horizontal: 'center' };

  ws.mergeCells('A4:H4');
  ws.getCell('A4').value = 'Ngày lập: 08/11/2026  ·  Đơn vị tổng hợp: Công chức Tài chính — Kế hoạch';
  ws.getCell('A4').font = { name: 'Times New Roman', size: 10 };
  ws.getCell('A4').alignment = { horizontal: 'center' };

  const headerRow = ws.getRow(5);
  headerRow.values = [
    'STT',
    'Lĩnh vực',
    'Chỉ tiêu',
    'Đơn vị tính',
    'Kế hoạch 2026',
    'Ước thực hiện 2026',
    'Đề xuất 2027',
    'Ghi chú',
  ];
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  });
  headerRow.height = 28;

  const rows = [
    [1, 'Kinh tế', 'Tốc độ tăng giá trị sản xuất', '%', 7.5, 7.2, 8.0, 'Duy trì đà tăng'],
    [2, 'Kinh tế', 'Thu ngân sách trên địa bàn', 'triệu đồng', 4200, 4050, 4500, ''],
    [3, 'Kinh tế', 'Tổng mức bán lẻ hàng hóa và doanh thu dịch vụ', 'triệu đồng', 18600, 17950, 20000, ''],
    [4, 'Nông nghiệp', 'Diện tích lúa cả năm', 'ha', 312, 310, 315, ''],
    [5, 'Nông nghiệp', 'Sản lượng lương thực có hạt', 'tấn', 1850, 1820, 1900, ''],
    [6, 'Nông nghiệp', 'Số hợp tác xã hoạt động hiệu quả', 'HTX', 4, 4, 5, 'Thành lập thêm 01 HTX'],
    [7, 'Hạ tầng', 'Tỷ lệ đường giao thông nông thôn cứng hóa', '%', 88, 86, 92, ''],
    [8, 'Hạ tầng', 'Tỷ lệ hộ dùng nước hợp vệ sinh', '%', 98, 97.5, 99, ''],
    [9, 'Văn hóa — XH', 'Tỷ lệ trường đạt chuẩn quốc gia', '%', 100, 100, 100, 'Giữ vững'],
    [10, 'Văn hóa — XH', 'Tỷ lệ người dân tham gia BHYT', '%', 95, 94.2, 96.5, ''],
    [11, 'Văn hóa — XH', 'Số hộ nghèo theo chuẩn mới', 'hộ', 42, 39, 32, 'Giảm nghèo bền vững'],
    [12, 'An ninh', 'Số vụ việc phức tạp về ANTT', 'vụ', 0, 1, 0, 'Giữ ổn định'],
  ];

  rows.forEach((r, i) => {
    const row = ws.getRow(6 + i);
    row.values = r;
    row.eachCell((cell, col) => {
      cell.font = { name: 'Times New Roman', size: 11 };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
      cell.alignment = {
        vertical: 'middle',
        horizontal: col === 1 || col >= 5 ? 'center' : 'left',
        wrapText: true,
      };
      if (i % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
      }
    });
    row.height = 22;
  });

  ws.getRow(18).getCell(1).value = 'Ghi chú chung: Số liệu ước thực hiện đến hết tháng 10/2026; đề xuất 2027 mang tính định hướng để xây dựng phương án.';
  ws.mergeCells('A18:H18');
  ws.getCell('A18').font = { name: 'Times New Roman', size: 10, italic: true };

  ws.getRow(20).getCell(6).value = 'NGƯỜI LẬP BIỂU';
  ws.getRow(20).getCell(6).font = { name: 'Times New Roman', bold: true, size: 11 };
  ws.getRow(20).getCell(6).alignment = { horizontal: 'center' };
  ws.getRow(21).getCell(6).value = '(Ký, ghi rõ họ tên)';
  ws.getRow(21).getCell(6).font = { name: 'Times New Roman', italic: true, size: 10 };
  ws.getRow(21).getCell(6).alignment = { horizontal: 'center' };
  ws.getRow(24).getCell(6).value = 'Trần Văn Hùng';
  ws.getRow(24).getCell(6).font = { name: 'Times New Roman', bold: true, size: 11 };
  ws.getRow(24).getCell(6).alignment = { horizontal: 'center' };

  // Sheet 2 — hướng dẫn quay / điền form
  const guide = wb.addWorksheet('Hướng dẫn quay & điền form');
  guide.columns = [
    { header: 'STT', key: 'stt', width: 6 },
    { header: 'Công cụ trên Lumina', key: 'tool', width: 34 },
    { header: 'File kéo thả', key: 'file', width: 52 },
    { header: 'Nội dung gõ / dán trên form', key: 'paste', width: 55 },
    { header: 'Cấu hình đề xuất khi quay', key: 'cfg', width: 42 },
    { header: 'Nút chạy (CTA)', key: 'cta', width: 16 },
  ];

  guide.mergeCells('A1:F1');
  guide.getCell('A1').value = 'BẢNG DỮ LIỆU QUAY VIDEO — CHỨC NĂNG CÔNG CỤ (LUMINA)';
  guide.getCell('A1').font = { name: 'Times New Roman', size: 14, bold: true, color: { argb: 'FF1F4E79' } };
  guide.getCell('A1').alignment = { horizontal: 'center' };

  guide.mergeCells('A2:F2');
  guide.getCell('A2').value =
    'Môi trường: https://lumina-qctechnology.ddns.me/cong-cu  ·  Ngữ cảnh: cán bộ UBND xã Minh Phú thao tác công việc hàng ngày';
  guide.getCell('A2').font = { name: 'Times New Roman', size: 10, italic: true };
  guide.getCell('A2').alignment = { horizontal: 'center' };

  const gh = guide.getRow(4);
  gh.values = [
    'STT',
    'Công cụ trên Lumina',
    'File kéo thả',
    'Nội dung gõ / dán trên form',
    'Cấu hình đề xuất khi quay',
    'Nút chạy (CTA)',
  ];
  gh.eachCell((c) => {
    c.font = { name: 'Times New Roman', bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
    c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' };
    c.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  });
  gh.height = 30;

  const guideRows = [
    [
      1,
      'Soạn thảo công văn',
      '01-To-trinh-de-nghi-trien-khai-ke-hoach-Q4-2026.docx',
      'Ô «Nội dung / yêu cầu»: Soạn công văn đôn đốc các thôn và bộ phận chuyên môn hoàn thành nhiệm vụ quý IV năm 2026 theo tờ trình số 126/TTr-UBND; yêu cầu báo cáo tiến độ trước 20/11/2026.',
      'Loại công văn: Đôn đốc · Phong cách: Trang trọng · Độ dài: Vừa',
      'Soạn thảo',
    ],
    [
      2,
      'Lập phương án phát triển KT-XH',
      '02-Bang-chi-tieu-KTXH-xa-Minh-Phu-2026-2027.xlsx\n(+ tùy chọn 02b-De-xuat-nhiem-vu-phat-trien-KTXH-2027.docx)',
      'Ô «Chỉ tiêu / nhiệm vụ»: Xây dựng phương án phát triển KT-XH xã Minh Phú năm 2027 trên cơ sở số liệu ước thực hiện 2026; ưu tiên giảm nghèo, giải ngân đầu tư công, nâng tỷ lệ BHYT và cứng hóa đường giao thông.',
      'Phạm vi: Xã',
      'Lập phương án',
    ],
    [
      3,
      'Viết biên bản họp',
      '03-Phieu-ghi-chep-hop-giao-ban-tuan-12-11-2026.docx',
      'Nội dung chính: Họp giao ban tuần về tiến độ nhiệm vụ, giải ngân vốn, chuẩn bị hội nghị sơ kết năm và ANTT.\nThời gian họp: 14 giờ 00 ngày 12/11/2026\nĐịa điểm: Phòng họp UBND xã Minh Phú\nChủ trì: Nguyễn Văn Thành — Chủ tịch UBND xã',
      'Định dạng: Văn bản thể thức NĐ30 · Phong cách: Trang trọng · Độ dài: Vừa',
      'Tạo biên bản',
    ],
  ];

  guideRows.forEach((r, i) => {
    const row = guide.getRow(5 + i);
    row.values = r;
    row.height = 70;
    row.eachCell((c) => {
      c.font = { name: 'Times New Roman', size: 10 };
      c.alignment = { wrapText: true, vertical: 'top' };
      c.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  });

  guide.getRow(9).getCell(1).value =
    'Lưu ý quay: Không dùng tiền tố QA/test trên file hoặc nội dung. Sau khi kéo file vào hệ thống, chờ quét xong rồi mới bấm CTA. Tên đơn vị trong data là giả định phục vụ quay demo.';
  guide.mergeCells('A9:F9');
  guide.getCell('A9').font = { name: 'Times New Roman', size: 10, italic: true, color: { argb: 'FFC00000' } };

  const outName = '00-Bang-du-lieu-quay-Cong-cu.xlsx';
  // Also export số liệu as separate file for drag-drop (cleaner for camera)
  const wb2 = new ExcelJS.Workbook();
  wb2.creator = 'UBND xã Minh Phú';
  const ws2 = wb2.addWorksheet('Chỉ tiêu KT-XH 2026');
  // copy by rewriting same content briefly via model values
  ws.eachRow({ includeEmpty: true }, (row, rowNumber) => {
    const target = ws2.getRow(rowNumber);
    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      const t = target.getCell(colNumber);
      t.value = cell.value;
      t.font = cell.font;
      t.fill = cell.fill;
      t.border = cell.border;
      t.alignment = cell.alignment;
    });
    target.height = row.height;
  });
  ws2.columns = ws.columns;
  // copy merges
  ws.model.merges.forEach((m) => ws2.mergeCells(m));

  await wb2.xlsx.writeFile(path.join(OUT, '02-Bang-chi-tieu-KTXH-xa-Minh-Phu-2026-2027.xlsx'));
  console.log('wrote 02-Bang-chi-tieu-KTXH-xa-Minh-Phu-2026-2027.xlsx');

  await wb.xlsx.writeFile(path.join(OUT, outName));
  console.log('wrote', outName);
}

async function genPasteTxt() {
  const items = [
    {
      file: '01-Noi-dung-yeu-cau-soan-cong-van.txt',
      text: `Soạn công văn đôn đốc các thôn và các bộ phận chuyên môn thuộc UBND xã Minh Phú khẩn trương hoàn thành các nhiệm vụ còn lại của quý IV năm 2026.

Yêu cầu nêu rõ:
- Căn cứ Kế hoạch số 42/KH-UBND ngày 12/01/2026 và tờ trình số 126/TTr-UBND ngày 05/11/2026.
- Các thôn, bộ phận chuyên môn rà soát tiến độ chỉ tiêu KT-XH; báo cáo Văn phòng UBND xã trước ngày 20/11/2026.
- Đôn đốc giải ngân vốn đầu tư công các công trình chuyển tiếp.
- Chuẩn bị nội dung phục vụ hội nghị sơ kết công tác năm 2026 trong tháng 12/2026.
- Văn phong trang trọng, thể thức công văn hành chính.`,
    },
    {
      file: '02-Chi-tieu-nhiem-vu-lap-phuong-an.txt',
      text: `Xây dựng phương án phát triển kinh tế - xã hội xã Minh Phú năm 2027 trên cơ sở số liệu ước thực hiện năm 2026.

Nhiệm vụ trọng tâm:
1. Duy trì tốc độ tăng giá trị sản xuất khoảng 8%.
2. Phấn đấu thu ngân sách trên địa bàn đạt 4.500 triệu đồng.
3. Nâng tỷ lệ đường giao thông nông thôn cứng hóa lên 92%.
4. Giảm số hộ nghèo còn khoảng 32 hộ; nâng tỷ lệ tham gia BHYT lên 96,5%.
5. Giữ vững ổn định an ninh trật tự trên địa bàn.

Đề nghị phương án có mục tiêu, nhiệm vụ theo lĩnh vực, phân công chủ trì và tiến độ thực hiện.`,
    },
    {
      file: '03-Noi-dung-chinh-cuoc-hop.txt',
      text: `Họp giao ban tuần ngày 12/11/2026 tại Phòng họp UBND xã Minh Phú.

Nội dung chính:
- Đánh giá tình hình thực hiện nhiệm vụ tuần từ 05/11 đến 11/11/2026.
- Tiến độ giải ngân vốn đầu tư công và thu ngân sách xã.
- Chuẩn bị hội nghị sơ kết công tác năm 2026.
- Công tác đảm bảo an ninh trật tự, phòng chống cháy nổ cuối năm.

Kết luận cần thể hiện rõ việc giao nhiệm vụ cho Văn phòng, Địa chính, Tài chính — Kế hoạch và lịch họp tuần sau (19/11/2026).`,
    },
  ];
  for (const it of items) {
    fs.writeFileSync(path.join(OUT, it.file), it.text.trim() + '\n', 'utf8');
    console.log('wrote', it.file);
  }
}

async function genReadme() {
  const md = `# Bộ dữ liệu quay video — Công cụ

Ngữ cảnh giả định: **cán bộ Văn phòng UBND xã Minh Phú** thao tác công việc hàng ngày trên Lumina.
Không dùng tiền tố QA/test trong tên file hay nội dung.

## File dùng khi quay

| STT | Công cụ | Kéo thả | Gõ/dán (dự phòng) |
|---|---|---|---|
| 1 | Soạn thảo công văn | \`01-To-trinh-de-nghi-trien-khai-ke-hoach-Q4-2026.docx\` | \`01-Noi-dung-yeu-cau-soan-cong-van.txt\` |
| 2 | Lập phương án phát triển KT-XH | \`02-Bang-chi-tieu-KTXH-xa-Minh-Phu-2026-2027.xlsx\` (+ tùy chọn \`02b-...\`) | \`02-Chi-tieu-nhiem-vu-lap-phuong-an.txt\` |
| 3 | Viết biên bản họp | \`03-Phieu-ghi-chep-hop-giao-ban-tuan-12-11-2026.docx\` | \`03-Noi-dung-chinh-cuoc-hop.txt\` |

## Sheet tổng hợp

Mở \`00-Bang-du-lieu-quay-Cong-cu.xlsx\`:
- Sheet **Chỉ tiêu KT-XH 2026**: bảng số liệu đẹp
- Sheet **Hướng dẫn quay & điền form**: map tool ↔ file ↔ cấu hình ↔ CTA

## Sinh lại

\`\`\`bash
node projects/Lumina/docs/kich-ban-video/data/_gen-data-quay.js
\`\`\`
`;
  fs.writeFileSync(path.join(OUT, 'README.md'), md, 'utf8');
  console.log('wrote README.md');
}

(async () => {
  await genCongVanThamChieu();
  await genPhuongAnGoiY();
  await genGhiChepHop();
  await genSoLieuXlsx();
  await genPasteTxt();
  await genReadme();
  console.log('DONE', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
