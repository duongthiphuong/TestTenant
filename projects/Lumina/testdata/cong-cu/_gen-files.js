/**
 * Sinh file data kéo thả / paste cho kiểm thử /cong-cu.
 * Chạy: node projects/Lumina/testdata/cong-cu/_gen-files.js
 */
'use strict';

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
  BorderStyle,
} = require('docx');

const OUT = __dirname;

const CONG_VAN = [
  'UBND TỈNH ABC',
  'SỞ NỘI VỤ',
  'Số: 88/SNV-VP',
  'V/v: Triển khai kế hoạch kiểm thử nội bộ quý IV năm 2026',
  '',
  'Kính gửi: Các phòng ban chuyên môn thuộc Sở.',
  '',
  'Căn cứ Nghị định số 30/2020/NĐ-CP về công tác văn thư;',
  'Căn cứ kế hoạch công tác năm 2026 của Sở Nội vụ;',
  '',
  'Sở Nội vụ yêu cầu các đơn vị:',
  '1. Rà soát quy trình xử lý công văn đến, công văn đi trong tháng 11/2026.',
  '2. Báo cáo tiến độ trước ngày 20/11/2026 về Văn phòng Sở.',
  '3. Phân công đầu mối theo dõi, không để chậm hạn.',
  '',
  'Nơi nhận: Như trên; Lưu VT, VP.',
  'Giám đốc',
  'Nguyễn Văn A',
].join('\n');

const BAO_CAO = [
  'BÁO CÁO TÌNH HÌNH THỰC HIỆN NHIỆM VỤ THÁNG 10/2026',
  'Đơn vị: Phòng Kế hoạch — Tài chính',
  '',
  'I. Kết quả đạt được',
  '- Hoàn thành 12/15 chỉ tiêu đề ra (đạt 80%).',
  '- Giải ngân vốn đầu tư công: 45 tỷ / kế hoạch 60 tỷ.',
  '- Tổ chức 03 hội nghị chuyên đề với 120 đại biểu.',
  '',
  'II. Tồn tại, hạn chế',
  '- Hai chỉ tiêu chậm do thiếu số liệu đầu vào từ cấp huyện.',
  '- Một dự án hạ tầng chưa hoàn tất thủ tục đấu thầu.',
  '',
  'III. Kiến nghị',
  '- Đề nghị UBND tỉnh gia hạn báo cáo quý thêm 07 ngày.',
  '- Bổ sung nhân sự theo dõi giải ngân tại Phòng.',
].join('\n');

const border = {
  top: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
  left: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
  right: { style: BorderStyle.SINGLE, size: 1, color: '999999' },
};

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [
      new TextRun({
        text,
        font: 'Times New Roman',
        size: opts.size || 24,
        bold: !!opts.bold,
      }),
    ],
  });
}

function cell(text) {
  return new TableCell({
    borders: border,
    width: { size: 2500, type: WidthType.DXA },
    children: [new Paragraph({ children: [new TextRun({ text, font: 'Times New Roman', size: 20 })] })],
  });
}

async function writeDocx(name, children) {
  const doc = new Document({ sections: [{ properties: {}, children }] });
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(OUT, name), buf);
  return { file: name, bytes: buf.length };
}

function writeText(name, content) {
  fs.writeFileSync(path.join(OUT, name), content, 'utf8');
  return { file: name, bytes: Buffer.byteLength(content, 'utf8') };
}

(async () => {
  const manifest = { generated_at: new Date().toISOString(), files: [] };

  manifest.files.push(
    writeText('PASTE-CV-01.txt', CONG_VAN),
    writeText('PASTE-BC-01.txt', BAO_CAO),
    writeText(
      'PASTE-LONG-01.txt',
      Array.from({ length: 40 }, (_, i) => `Đoạn ${i + 1}. ${CONG_VAN.split('\n')[i % 8] || 'Nội dung thăm dò QA-AUTOTEST-CC.'}`).join(
        '\n\n'
      )
    ),
    writeText('PASTE-EMPTY.txt', ''),
    writeText('PASTE-SCRIPT.txt', '<script>alert(1)</script>\nCông văn thử XSS thăm dò — không phải dữ liệu nghiệp vụ.')
  );

  manifest.files.push(
    await writeDocx('CC-CV-01.docx', [
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: 'CÔNG VĂN — QA-AUTOTEST-CC', bold: true, font: 'Times New Roman', size: 32 })],
      }),
      ...CONG_VAN.split('\n').map((line) => p(line)),
    ]),
    await writeDocx('CC-BC-01.docx', [
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: 'BÁO CÁO — QA-AUTOTEST-CC', bold: true, font: 'Times New Roman', size: 32 })],
      }),
      ...BAO_CAO.split('\n').map((line) => p(line)),
    ]),
    await writeDocx('CC-BANG-01.docx', [
      p('BẢNG SỐ LIỆU THĂM DÒ — QA-AUTOTEST-CC', { bold: true, size: 28 }),
      new Table({
        width: { size: 9000, type: WidthType.DXA },
        rows: [
          new TableRow({ children: [cell('Chỉ tiêu'), cell('Kế hoạch'), cell('Thực hiện'), cell('%')] }),
          new TableRow({ children: [cell('Giải ngân'), cell('60'), cell('45'), cell('75')] }),
          new TableRow({ children: [cell('Hội nghị'), cell('4'), cell('3'), cell('75')] }),
          new TableRow({ children: [cell('Báo cáo đúng hạn'), cell('15'), cell('12'), cell('80')] }),
        ],
      }),
    ])
  );

  // PDF-like: plain text with .pdf extension is NOT a real PDF — skip fake PDF.
  // Excel-like CSV for tools accepting bảng số (upload may need xlsx — cung cấp CSV + ghi chú).
  manifest.files.push(
    writeText(
      'CC-SO-LIEU-01.csv',
      ['chi_tieu,ke_hoach,thuc_hien,phan_tram', 'Giai ngan,60,45,75', 'Hoi nghi,4,3,75', 'Bao cao dung han,15,12,80'].join('\n')
    )
  );

  fs.writeFileSync(path.join(OUT, 'CC-BAD-0byte.docx'), Buffer.alloc(0));
  manifest.files.push({ file: 'CC-BAD-0byte.docx', bytes: 0 });

  fs.writeFileSync(path.join(OUT, 'CC-BAD-fake.exe'), Buffer.from('MZ-not-a-real-exe-QA-AUTOTEST-CC'));
  manifest.files.push({ file: 'CC-BAD-fake.exe', bytes: 28 });

  fs.writeFileSync(
    path.join(OUT, 'CC-BAD.txt-as-docx.docx'),
    Buffer.from('This is plain text pretending to be docx — QA-AUTOTEST-CC', 'utf8')
  );
  manifest.files.push({ file: 'CC-BAD.txt-as-docx.docx', bytes: 52 });

  // Gold stub — chưa chốt rubric (Q-LUM-33)
  const gold = {
    note: 'Chưa dùng để chấm PASS/FAIL đến khi Q-LUM-33 chốt. Chỉ là gợi ý ý chính để mắt người đối chiếu.',
    'CC-CV-01.docx': {
      y_chinh: [
        'Sở Nội vụ yêu cầu rà soát quy trình công văn đến/đi tháng 11/2026',
        'Báo cáo tiến độ trước 20/11/2026',
        'Phân công đầu mối, không chậm hạn',
        'Căn cứ NĐ 30/2020/NĐ-CP',
      ],
    },
    'PASTE-CV-01.txt': { same_as: 'CC-CV-01.docx' },
  };
  fs.writeFileSync(path.join(OUT, 'GOLD-STUB.json'), JSON.stringify(gold, null, 2), 'utf8');
  manifest.files.push({ file: 'GOLD-STUB.json', bytes: Buffer.byteLength(JSON.stringify(gold)) });

  fs.writeFileSync(path.join(OUT, 'MANIFEST.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(JSON.stringify(manifest, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
