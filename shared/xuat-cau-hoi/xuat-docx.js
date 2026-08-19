'use strict';
/**
 * Xuất `pending/README.md` của một dự án thành file `.docx` để mang đi hỏi.
 *
 *   node shared/xuat-cau-hoi/xuat-docx.js <TenDuAn>
 *   node shared/xuat-cau-hoi/xuat-docx.js HKG
 *
 * VÌ SAO CẦN BẢN RIÊNG, KHÔNG GỬI THẲNG FILE .MD
 *
 * `pending/README.md` viết cho **agent đọc**: có mã câu hỏi, dòng `Điền vào:` trỏ tới chỗ sẽ lấp
 * trong README, tham chiếu luật `K-01`/`E-05`… Người trả lời (PO / BA / khách) không cần và không
 * hiểu những thứ đó — đưa nguyên si sang chỉ làm họ phải lọc.
 *
 * Bản này đảo lại theo nhu cầu của **người trả lời**:
 *   · gom theo AI TRẢ LỜI — vì mỗi người chỉ đọc phần của mình
 *   · mỗi câu có Ô TRỐNG để viết/gõ câu trả lời ngay vào file
 *   · giữ "vì sao cần biết" và "ảnh hưởng" — đó là thứ khiến người ta thấy đáng trả lời sớm
 *   · bỏ dòng `Điền vào:` và mã luật — chi tiết nội bộ
 *   · câu KHÔNG CẦN HỎI AI tách xuống cuối, đánh dấu là việc nội bộ
 *
 * PHỤ THUỘC: gói `docx`. Hiện chỉ có trong `projects/Lumina/automation/ocr-testdata/node_modules`.
 * Script tự dò vài chỗ; không thấy thì báo rõ cách cài, không chết lặng.
 *
 * File `.docx` sinh ra KHÔNG commit (xem `.gitignore`) — nó là bản dẫn xuất, nguồn gốc luôn là
 * `pending/README.md`. Cùng lý do với `BUG-LIST.xlsx`.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.resolve(__dirname, '..', '..');

/**
 * Bỏ cú pháp Markdown khỏi text trước khi đưa vào Word.
 * Người nhận đọc bằng Word, không đọc Markdown — để nguyên `backtick` và **sao** thì họ thấy đúng
 * mấy ký tự đó nằm chình ình giữa câu, và bản gửi khách trông như bị lỗi.
 * Gạch đầu dòng con `- ` đổi thành `·` cho đọc được khi các dòng bị gộp thành một đoạn.
 */
function sach(s) {
  return String(s || '')
    .replace(/`([^`]*)`/g, '$1')       // `mã`  -> mã
    .replace(/\*\*([^*]*)\*\*/g, '$1') // **đậm** -> đậm
    .replace(/«|»/g, '"')
    .replace(/(^|\s)- /g, '$1· ')      // gạch đầu dòng con -> chấm giữa
    .replace(/\s+/g, ' ')
    .trim();
}

function napDocx() {
  const choDo = [
    path.join(GOC, 'projects/Lumina/automation/ocr-testdata/node_modules/docx'),
    path.join(GOC, 'node_modules/docx'),
    'docx',
  ];
  for (const p of choDo) {
    try { return require(p); } catch { /* thử chỗ tiếp */ }
  }
  console.error(
    'Không tìm thấy gói `docx`. Cài bằng một trong hai cách:\n' +
      '  cd projects/Lumina/automation/ocr-testdata && npm i docx\n' +
      '  npm i docx            (ở gốc kho)'
  );
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Đọc pending/README.md và tách thành từng câu hỏi
// ---------------------------------------------------------------------------
function docCauHoi(duAn) {
  const f = path.join(GOC, 'projects', duAn, 'pending', 'README.md');
  if (!fs.existsSync(f)) {
    console.error('Không thấy ' + f);
    process.exit(1);
  }
  const raw = fs.readFileSync(f, 'utf8');

  return raw
    .split(/\n(?=### Q-)/)
    .filter((b) => b.startsWith('### Q-'))
    .map((b) => {
      /**
       * Lấy nội dung một nhãn `- **Tên:** …`, GỒM CẢ các dòng con thụt vào bên dưới nó.
       *
       * Không dùng regex đa dòng: với cờ `m` thì `$` là **cuối DÒNG**, không phải cuối chuỗi, nên
       * mọi mẫu kết thúc bằng `$` sẽ cắt ngay dòng đầu và **âm thầm nuốt** các gạch đầu dòng con.
       * Đã dính đúng lỗi này — Q-HKG-04 xuất ra chỉ còn "chưa biết:" và mất 3 ý bên dưới, trong khi
       * file vẫn mở được bình thường nên nhìn qua tưởng đạt.
       */
      const lay = (nhan) => {
        const dong = b.split(/\r?\n/);
        const dau = dong.findIndex((l) => l.startsWith('- **' + nhan + ':**'));
        if (dau < 0) return '';
        const ra = [dong[dau].slice(('- **' + nhan + ':**').length).trim()];
        for (let i = dau + 1; i < dong.length; i++) {
          const l = dong[i];
          if (/^- \*\*/.test(l) || /^---/.test(l) || /^### /.test(l)) break;
          if (l.trim()) ra.push(l.trim());
        }
        return sach(ra.join(' '));
      };
      return {
        ma: (b.match(/^### (Q-[A-Z]+-\d+)/) || [])[1] || '',
        tieuDe: (b.match(/^### Q-[A-Z]+-\d+ · (.+)$/m) || [])[1] || '',
        phatSinh: lay('Phát sinh'),
        vanDe: lay('Vấn đề'),
        anhHuong: lay('Ảnh hưởng'),
        ai: lay('Cần ai trả lời'),
        guiKem: lay('Gửi kèm khi hỏi'),
      };
    });
}

/** Gom theo người trả lời. Câu "không cần ai" tách riêng — đó là việc nội bộ, không phải câu hỏi. */
function gomTheoNguoi(ds) {
  const nhom = new Map();
  const noiBo = [];
  for (const c of ds) {
    if (/^không cần ai/i.test(c.ai)) { noiBo.push(c); continue; }
    // "Dev / PO" -> vào cả hai nhóm; người nào đọc cũng thấy câu của mình
    const nguoi = c.ai.split(/—|–/)[0].split('/').map((x) => x.trim()).filter(Boolean);
    for (const n of nguoi.length ? nguoi : ['Chưa rõ']) {
      if (!nhom.has(n)) nhom.set(n, []);
      nhom.get(n).push(c);
    }
  }
  return { nhom, noiBo };
}

// ---------------------------------------------------------------------------
// Dựng file
// ---------------------------------------------------------------------------
function dung(duAn, ds, D) {
  const { Document, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, AlignmentType, BorderStyle, WidthType } = D;

  const hnay = new Date().toISOString().slice(0, 10);
  const { nhom, noiBo } = gomTheoNguoi(ds);
  const con = [];

  const p = (text, o = {}) => new Paragraph({ children: [new TextRun({ text, ...o })], spacing: { after: o.after ?? 120 }, ...(o.align ? { alignment: o.align } : {}) });

  con.push(
    new Paragraph({ text: 'Câu hỏi làm rõ — dự án ' + duAn, heading: HeadingLevel.TITLE, spacing: { after: 200 } }),
    p('Ngày lập: ' + hnay + '  ·  Tổng ' + ds.length + ' câu (' + (ds.length - noiBo.length) + ' câu cần trả lời, ' + noiBo.length + ' việc nội bộ)', { italics: true, size: 22 }),
    p('Các câu dưới đây phát sinh khi đọc tài liệu dự án. Mỗi câu ghi rõ vì sao cần biết và ảnh hưởng tới bao nhiêu phần việc kiểm thử, để anh/chị ưu tiên trả lời câu nào trước. Xin điền câu trả lời vào ô trống bên dưới mỗi câu.', { size: 22, after: 300 })
  );

  const oTrong = () =>
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({ children: [new TextRun({ text: 'Trả lời:', bold: true, size: 20 })], spacing: { after: 60 } }),
                new Paragraph({ text: '' }),
                new Paragraph({ text: '' }),
                new Paragraph({ text: '' }),
              ],
              margins: { top: 120, bottom: 120, left: 160, right: 160 },
            }),
          ],
        }),
      ],
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: '888888' },
        bottom: { style: BorderStyle.SINGLE, size: 6, color: '888888' },
        left: { style: BorderStyle.SINGLE, size: 6, color: '888888' },
        right: { style: BorderStyle.SINGLE, size: 6, color: '888888' },
      },
    });

  const veCauHoi = (c, stt) => {
    con.push(new Paragraph({ children: [new TextRun({ text: stt + '. ' + c.tieuDe, bold: true, size: 26 })], spacing: { before: 320, after: 140 } }));
    if (c.vanDe) con.push(p(c.vanDe, { size: 22 }));
    if (c.anhHuong) con.push(p('Ảnh hưởng: ' + c.anhHuong, { size: 21, italics: true }));
    if (c.guiKem) con.push(p('Lưu ý: ' + c.guiKem, { size: 21, italics: true }));
    con.push(oTrong());
    con.push(p('(mã tham chiếu nội bộ: ' + c.ma + ')', { size: 16, color: '999999', after: 60 }));
  };

  for (const [nguoi, ds2] of [...nhom].sort((a, b) => b[1].length - a[1].length)) {
    con.push(new Paragraph({ text: 'Gửi ' + nguoi + ' — ' + ds2.length + ' câu', heading: HeadingLevel.HEADING_1, spacing: { before: 480, after: 160 } }));
    ds2.forEach((c, i) => veCauHoi(c, i + 1));
  }

  if (noiBo.length) {
    con.push(
      new Paragraph({ text: 'Phụ lục — việc nội bộ, không cần hỏi ai', heading: HeadingLevel.HEADING_1, spacing: { before: 520, after: 160 } }),
      p('Ghi ở đây cho đủ bức tranh. Đội kiểm thử tự làm, không cần anh/chị trả lời.', { italics: true, size: 21 })
    );
    noiBo.forEach((c, i) => {
      con.push(new Paragraph({ children: [new TextRun({ text: i + 1 + '. ' + c.tieuDe + '  (' + c.ma + ')', bold: true, size: 22 })], spacing: { before: 200, after: 80 } }));
      if (c.vanDe) con.push(p(c.vanDe, { size: 21 }));
    });
  }

  return new Document({
    styles: { default: { document: { run: { font: 'Times New Roman', size: 24 } } } },
    sections: [{ children: con }],
  });
}

// ---------------------------------------------------------------------------
(async () => {
  const duAn = process.argv[2];
  if (!duAn) {
    console.error('Thiếu tên dự án.  node shared/xuat-cau-hoi/xuat-docx.js <TenDuAn>');
    process.exit(1);
  }
  const D = napDocx();
  const ds = docCauHoi(duAn);
  if (!ds.length) {
    console.error('Không có câu hỏi nào trong projects/' + duAn + '/pending/README.md');
    process.exit(1);
  }
  const doc = dung(duAn, ds, D);
  const out = path.join(GOC, 'projects', duAn, 'pending', 'CAU-HOI-' + duAn + '-' + new Date().toISOString().slice(0, 10) + '.docx');
  /**
   * Ghi de file dang mo trong Word se nem EBUSY tren Windows. Bao ro va ghi ra ten khac,
   * dung de nguoi dung tuong da cap nhat trong khi file cu van nam do.
   */
  const buf = await D.Packer.toBuffer(doc);
  let dich = out;
  try {
    fs.writeFileSync(dich, buf);
  } catch (e) {
    if (e.code !== 'EBUSY' && e.code !== 'EPERM') throw e;
    dich = out.replace(/.docx$/, '-moi.docx');
    fs.writeFileSync(dich, buf);
    console.log("! File cu dang mo trong Word (EBUSY) — da ghi ra ban moi:");
  }

  const { nhom, noiBo } = gomTheoNguoi(ds);
  console.log('Đã ghi: ' + path.relative(GOC, dich));
  console.log('  ' + ds.length + ' câu · ' + (ds.length - noiBo.length) + ' cần trả lời · ' + noiBo.length + ' việc nội bộ');
  for (const [n, d] of [...nhom].sort((a, b) => b[1].length - a[1].length)) console.log('  gửi ' + n + ': ' + d.length + ' câu');
})();
