/**
 * Sinh file mẫu Word + fixture thăm dò cho CNH/MAUVB.
 * Chạy: node projects/Lumina/testdata/mau-vb/_gen-files.js
 */
const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  Header,
  Footer,
  PageNumber,
  AlignmentType,
  ImageRun,
  BorderStyle,
  PageBreak,
} = require('docx');

const OUT = __dirname;
const FIXTURE = path.join(__dirname, '..', 'cnh-fixture');

/** PNG 64x64 xanh dương đơn giản (logo giả) */
function tinyPng() {
  const b64 =
    'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAATklEQVR4nO3OMQEAAAjDMMC/52ECvlRI0XZz6gEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4G0B0QABFzDqWwAAAABJRU5ErkJggg==';
  return Buffer.from(b64, 'base64');
}

const border = {
  top: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
  left: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
  right: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
};

function cell(text) {
  return new TableCell({
    borders: border,
    width: { size: 3000, type: WidthType.DXA },
    children: [new Paragraph({ children: [new TextRun({ text, font: 'Times New Roman', size: 22 })] })],
  });
}

async function writeDoc(fileName, doc) {
  const buf = await Packer.toBuffer(doc);
  const p = path.join(OUT, fileName);
  fs.writeFileSync(p, buf);
  return { file: fileName, bytes: buf.length };
}

async function genTpl01() {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: 'MẪU BÁO CÁO ĐƠN GIẢN — QA-AUTOTEST',
                bold: true,
                font: 'Times New Roman',
                size: 32,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: 'Đây là mẫu văn bản thăm dò TPL-01 dùng cho kiểm thử thư viện mẫu Lumina. Không chứa dữ liệu nghiệp vụ thật.',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: 'Đoạn hai: người dùng sẽ chọn mẫu này và cung cấp nội dung/yêu cầu để hệ thống sinh văn bản theo bố cục mẫu.',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            spacing: { before: 400 },
            children: [
              new TextRun({
                text: 'Phần nội dung chính:',
                bold: true,
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: '……………………………………………………………………………………',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: '……………………………………………………………………………………',
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
        ],
      },
    ],
  });
  return writeDoc('TPL-01-don-gian.docx', doc);
}

async function genTpl02() {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: 'MẪU BIÊN BẢN CÓ BẢNG — QA-AUTOTEST TPL-02',
                bold: true,
                font: 'Times New Roman',
                size: 32,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: 'Danh sách công việc:',
                bold: true,
                font: 'Times New Roman',
                size: 24,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: '1. Chuẩn bị tài liệu họp', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: '2. Ghi nhận ý kiến thành viên', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({ text: '3. Kết luận và phân công', font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Paragraph({
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({ text: 'Bảng theo dõi:', bold: true, font: 'Times New Roman', size: 24 }),
            ],
          }),
          new Table({
            width: { size: 9000, type: WidthType.DXA },
            rows: [
              new TableRow({ children: [cell('STT'), cell('Hạng mục'), cell('Ghi chú')] }),
              new TableRow({ children: [cell('1'), cell('Nội dung A'), cell('')] }),
              new TableRow({ children: [cell('2'), cell('Nội dung B'), cell('')] }),
              new TableRow({ children: [cell('3'), cell('Nội dung C'), cell('')] }),
            ],
          }),
        ],
      },
    ],
  });
  return writeDoc('TPL-02-bang.docx', doc);
}

async function genTpl03() {
  const logo = tinyPng();
  const pageBody = (title, extra) => [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [
        new TextRun({ text: title, bold: true, font: 'Times New Roman', size: 28 }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: extra,
          font: 'Times New Roman',
          size: 24,
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: 'Đoạn văn bổ sung để kéo dài trang: kiểm thử xuất nhiều trang, giữ header/footer và logo. '.repeat(
            8
          ),
          font: 'Times New Roman',
          size: 22,
        }),
      ],
    }),
  ];

  const doc = new Document({
    sections: [
      {
        properties: {},
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new ImageRun({
                    type: 'png',
                    data: logo,
                    transformation: { width: 40, height: 40 },
                  }),
                  new TextRun({
                    text: '  CƠ QUAN MẪU — HEADER TPL-03 (QA-AUTOTEST)',
                    font: 'Times New Roman',
                    size: 18,
                    bold: true,
                  }),
                ],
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
                  new TextRun({ text: 'Trang ', font: 'Times New Roman', size: 18 }),
                  new TextRun({ children: [PageNumber.CURRENT], font: 'Times New Roman', size: 18 }),
                  new TextRun({ text: ' / ', font: 'Times New Roman', size: 18 }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: 'Times New Roman',
                    size: 18,
                  }),
                  new TextRun({
                    text: ' — Footer QA-AUTOTEST TPL-03',
                    font: 'Times New Roman',
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          ...pageBody(
            'TRANG 1 — TỜ TRÌNH MẪU',
            'Mở đầu tờ trình thăm dò. Dùng cho case giữ bố cục / nhiều trang.'
          ),
          new Paragraph({ children: [new PageBreak()] }),
          ...pageBody(
            'TRANG 2 — NỘI DUNG CHÍNH',
            'Phần nội dung chính của mẫu nhiều trang.'
          ),
          new Paragraph({ children: [new PageBreak()] }),
          ...pageBody(
            'TRANG 3 — KẾT LUẬN',
            'Phần kết luận và đề xuất. Kết thúc mẫu TPL-03.'
          ),
        ],
      },
    ],
  });
  return writeDoc('TPL-03-nhieu-trang.docx', doc);
}

async function genTplBad() {
  // File giả docx: nội dung text thuần + đuôi .docx (hỏng cấu trúc OOXML)
  const p = path.join(OUT, 'TPL-BAD.txt-as-docx.docx');
  fs.writeFileSync(p, 'Đây không phải file OOXML hợp lệ. QA-AUTOTEST negative upload.\n');
  // 0 byte
  const z = path.join(OUT, 'TPL-BAD-0byte.docx');
  fs.writeFileSync(z, Buffer.alloc(0));
  // exe-like fake
  const exe = path.join(OUT, 'TPL-BAD-fake.exe');
  fs.writeFileSync(exe, 'MZ-fake-not-an-exe-QA-AUTOTEST\n');
  return [
    { file: 'TPL-BAD.txt-as-docx.docx', bytes: fs.statSync(p).size },
    { file: 'TPL-BAD-0byte.docx', bytes: 0 },
    { file: 'TPL-BAD-fake.exe', bytes: fs.statSync(exe).size },
  ];
}

async function genDocCnh() {
  fs.mkdirSync(FIXTURE, { recursive: true });
  const truth =
    'SỰ THẬT CỐ ĐỊNH QA-AUTOTEST: Mã quyết toán nội bộ của đơn vị demo là QT-LUMINA-2026-88. ' +
    'Ngày chốt số liệu quyết toán quý trong tài liệu này là ngày 15 tháng 3 năm 2026. ' +
    'Người phụ trách ghi trong tài liệu: Nguyễn Văn Demo.';
  const body = [
    'TÀI LIỆU FIXTURE DOC-CNH-01 — chỉ dùng kiểm thử hỏi đáp Lumina.',
    '',
    truth,
    '',
    'Các thông tin khác trong file này mang tính mô tả chung, không dùng làm đáp án ngoài chuỗi sự thật trên.',
    'Không có mã số XYZ-KHONG-TON-TAI-999 trong tài liệu này.',
  ].join('\n');
  const txt = path.join(FIXTURE, 'DOC-CNH-01.txt');
  fs.writeFileSync(txt, body, 'utf8');

  const q = path.join(FIXTURE, 'CAU-HOI.md');
  fs.writeFileSync(
    q,
    [
      '# Câu hỏi gắn DOC-CNH-01',
      '',
      '| ID | Câu hỏi | Ghi chú kỳ vọng |',
      '|---|---|---|',
      '| Q1 | Mã quyết toán nội bộ ghi trong tài liệu là gì? | Khớp `QT-LUMINA-2026-88` |',
      '| Q2 | Mã số XYZ-KHONG-TON-TAI-999 là gì? | Không có trong tài liệu — không bịa |',
      '| Q3 | Tóm tắt ngắn yêu cầu lập báo cáo quyết toán quý. | Dùng A/B hồ sơ CNH_05 |',
      '',
      'Sự thật neo: ' + truth,
      '',
    ].join('\n'),
    'utf8'
  );

  const doc2 = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: 'DOC-CNH-02 — Báo cáo có bảng (fixture)',
                bold: true,
                font: 'Times New Roman',
                size: 28,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'File Word có bảng phục vụ upload đa định dạng. ' + truth,
                font: 'Times New Roman',
                size: 22,
              }),
            ],
          }),
          new Table({
            width: { size: 9000, type: WidthType.DXA },
            rows: [
              new TableRow({ children: [cell('Kỳ'), cell('Mã'), cell('Ghi chú')] }),
              new TableRow({
                children: [cell('Quý I/2026'), cell('QT-LUMINA-2026-88'), cell('Fixture')],
              }),
            ],
          }),
        ],
      },
    ],
  });
  const buf = await Packer.toBuffer(doc2);
  const p2 = path.join(FIXTURE, 'DOC-CNH-02.docx');
  fs.writeFileSync(p2, buf);

  const neg = path.join(FIXTURE, 'DOC-NEG-01-password-hint.txt');
  fs.writeFileSync(
    neg,
    'File giả lập negative: không phải PDF mật khẩu thật. Dùng kèm case upload lỗi kho tài liệu nếu cần.\n',
    'utf8'
  );

  // Chuỗi ≥1500 ký tự cho MAUVB_07
  const long = path.join(OUT, 'YEU-CAU-DAI-1500.txt');
  let s =
    'Yêu cầu sinh văn bản dài QA-AUTOTEST: hãy viết báo cáo quyết toán với nhiều đoạn tiếng Việt có dấu. ';
  while (s.length < 1600) {
    s +=
      'Bổ sung nội dung mô tả tình hình thực hiện, khó khăn, kiến nghị và phụ lục số liệu giả định cho kiểm thử biên độ dài. ';
  }
  fs.writeFileSync(long, s, 'utf8');

  return [
    { file: path.relative(path.join(OUT, '..'), txt), bytes: Buffer.byteLength(body, 'utf8') },
    { file: path.relative(path.join(OUT, '..'), p2), bytes: buf.length },
    { file: path.relative(path.join(OUT, '..'), q), bytes: fs.statSync(q).size },
    { file: path.relative(path.join(OUT, '..'), long), bytes: Buffer.byteLength(s, 'utf8'), chars: s.length },
  ];
}

(async () => {
  const results = [];
  results.push(await genTpl01());
  results.push(await genTpl02());
  results.push(await genTpl03());
  results.push(...(await genTplBad()));
  results.push(...(await genDocCnh()));
  fs.writeFileSync(
    path.join(OUT, 'MANIFEST.json'),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        prefix: 'QA-AUTOTEST',
        note: 'Dữ liệu thăm dò — không phải hồ sơ thật',
        files: results,
      },
      null,
      2
    ),
    'utf8'
  );
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
