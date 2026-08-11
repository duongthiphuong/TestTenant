/**
 * generate-extra.js — Sinh 6 nhóm dữ liệu test bổ sung (10 file/nhóm = 60 file), khác bản chất
 * với 5 nhóm OCR ảnh/PDF trong generate.js: đây là test CẤU TRÚC định dạng file, không chấm
 * CER/WER. Ground truth đi kèm mỗi file mô tả đúng cấu trúc đã sinh ra (số trang, số sheet,
 * danh sách field, outline heading...) để đối chiếu với những gì hệ thống bóc tách/đọc được.
 *
 *   node generate-extra.js              sinh toàn bộ 6 nhóm
 *   node generate-extra.js --only=10    chỉ sinh nhóm 10 (mã thư mục bắt đầu bằng "10")
 *
 * Nhóm 11 (đa ngôn ngữ) cần Chrome đã cài (giống generate.js) vì cần render Unicode/CJK/RTL
 * thật bằng font hệ thống. 5 nhóm còn lại thuần Node, không cần Chrome.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageBreak, TableOfContents
} = require('docx');
const ExcelJS = require('exceljs');
const { PDFDocument, StandardFonts, rgb, PDFName, PDFString } = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');
const JSZip = require('jszip');
const { buildDoc, makeRng, DOC_TYPES } = require('./corpus');

const OUT = path.join(__dirname, 'out');
const ARIAL_PATH = 'C:/Windows/Fonts/arial.ttf';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function writeMeta(dir, id, ext, meta) {
  fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(meta, null, 2), 'utf8');
}

function ensureDir(dirName) {
  const dir = path.join(OUT, dirName);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

// Tìm một văn bản (từ corpus.js) có sections (heading) — không phải mọi docType đều có.
function buildDocWithSections(seed) {
  for (let s = seed; s < seed + 40; s++) {
    const r = buildDoc(s, null);
    if (r.doc.sections && r.doc.sections.length) return r;
  }
  return buildDoc(seed, null);
}

// ===========================================================================
// NHÓM 06 — DOCX có heading (out/06-docx-heading, mã DOCX)
// ===========================================================================
async function genDocxHeading() {
  const dir = ensureDir('06-docx-heading');
  const entries = [];
  console.log('\n[DOCX] Văn bản DOCX có heading');

  for (let i = 0; i < 10; i++) {
    const seed = 3000 + i * 11;
    const { doc, groundTruth } = buildDocWithSections(seed);
    const outline = [];
    const children = [];

    const pushHeading = (text, level) => {
      outline.push({ level, text });
      children.push(new Paragraph({
        text, heading: [
          HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4
        ][level - 1],
        alignment: level === 1 ? AlignmentType.CENTER : AlignmentType.LEFT
      }));
    };

    const withToc = i === 9;
    if (withToc) {
      children.push(new Paragraph({ children: [new TextRun({ text: 'Mục lục', bold: true, size: 28 })] }));
      children.push(new TableOfContents('Mục lục tự động', { hyperlink: true, headingStyleRange: '1-4' }));
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }

    pushHeading(doc.title || 'VĂN BẢN', 1);
    if (doc.subtitle) {
      children.push(new Paragraph({ text: doc.subtitle, alignment: AlignmentType.CENTER, italics: true }));
    }
    if (doc.docNumber) children.push(new Paragraph({ text: doc.docNumber }));
    if (doc.place) children.push(new Paragraph({ text: doc.place, alignment: AlignmentType.RIGHT }));
    (doc.paragraphs || []).forEach(p => children.push(new Paragraph({ text: p })));

    // Độ sâu heading tăng dần theo i: 05-06 tách heading con (level 3), 07-09 thêm level 4.
    const deepen = i >= 5;
    const veryDeep = i >= 7;
    doc.sections.forEach((sec, si) => {
      pushHeading(sec.heading, 2);
      if (deepen) {
        pushHeading(`Chi tiết mục ${si + 1}`, 3);
        if (veryDeep && si === doc.sections.length - 1) {
          pushHeading('Ghi chú bổ sung', 4);
        }
      }
      sec.items.forEach(it => children.push(new Paragraph({ text: `- ${it}` })));
    });

    if (doc.signer) {
      children.push(new Paragraph({ text: doc.signer.role, alignment: AlignmentType.CENTER }));
      if (doc.signer.name) children.push(new Paragraph({ text: doc.signer.name, alignment: AlignmentType.CENTER }));
    }

    const document = new Document({
      sections: [{ properties: {}, children }],
      features: { updateFields: true }
    });
    const buf = await Packer.toBuffer(document);

    const id = `DOCX-${String(i + 1).padStart(2, '0')}`;
    const fileName = `${id}.docx`;
    fs.writeFileSync(path.join(dir, fileName), buf);

    const meta = {
      id, file: fileName, category: 'DOCX', categoryLabel: 'DOCX có heading',
      docType: doc.docType, maxHeadingDepth: veryDeep ? 4 : deepen ? 3 : 2,
      hasTableOfContents: withToc, seed, bytes: buf.length,
      headingOutline: outline, plainText: groundTruth.plainText,
      keyFacts: groundTruth.keyFacts
    };
    writeMeta(dir, id, 'docx', meta);
    entries.push({ id, file: `06-docx-heading/${fileName}`, groundTruthFile: `06-docx-heading/${id}.json`,
      docType: doc.docType, headings: outline.length, maxDepth: meta.maxHeadingDepth, bytes: buf.length });
    console.log(`  ${id}  ${doc.docType.padEnd(13)} depth${meta.maxHeadingDepth}  ${outline.length} heading  ${Math.round(buf.length / 1024)}KB`);
  }
  return { dir: '06-docx-heading', code: 'DOCX', label: 'DOCX có heading',
    desc: 'File .docx sinh bằng thư viện docx (không qua render ảnh), có phân cấp heading H1-H4, '
        + 'một file có Mục lục (TOC field). Ground truth ghi outline heading đầy đủ để đối chiếu '
        + 'trích xuất cấu trúc, không phải OCR.', docs: entries };
}

module.exports.genDocxHeading = genDocxHeading;

// ===========================================================================
// NHÓM 07 — Excel nhiều sheet (out/07-excel-sheet, mã XLS)
// ===========================================================================
async function genExcelMultiSheet() {
  const dir = ensureDir('07-excel-sheet');
  const entries = [];
  console.log('\n[XLS] Excel nhiều sheet');

  const sheetCounts = [2, 3, 4, 8, 3, 5, 6, 4, 7, 8];

  for (let i = 0; i < 10; i++) {
    const seed = 4000 + i * 13;
    const rng = makeRng(seed);
    const wb = new ExcelJS.Workbook();
    wb.creator = 'ocr-testdata/generate-extra.js';
    wb.created = new Date('2026-01-01T00:00:00Z');

    const nSheets = sheetCounts[i];
    const sheetsInfo = [];

    for (let s = 0; s < nSheets; s++) {
      const kind = ['table', 'formula', 'merged', 'wide', 'empty', 'unicode', 'crossref', 'frozen'][s % 8];
      const name = `${kind}_${s + 1}`.slice(0, 31);
      const ws = wb.addWorksheet(name);
      let info = { name, kind };

      if (kind === 'table') {
        const { doc } = buildDoc(seed + s, 'table');
        const t = doc.table;
        ws.addRow(t.headers).font = { bold: true };
        t.rows.forEach(r => ws.addRow(r));
        info = { ...info, rowCount: t.rows.length + 1, colCount: t.headers.length,
          headers: t.headers, sampleRow: t.rows[0] };
      } else if (kind === 'formula') {
        ws.addRow(['Khoản mục', 'Số lượng', 'Đơn giá', 'Thành tiền']).font = { bold: true };
        const items = [['Giấy A4', 12, 55000], ['Mực in', 4, 210000], ['Bút bi', 30, 3500], ['Sổ ghi chép', 20, 8000]];
        items.forEach((it, r) => {
          const row = r + 2;
          ws.addRow([it[0], it[1], it[2], { formula: `B${row}*C${row}` }]);
        });
        const lastRow = items.length + 1;
        ws.addRow(['Tổng cộng', '', '', { formula: `SUM(D2:D${lastRow})` }]);
        info = { ...info, rowCount: items.length + 2, colCount: 4,
          formulas: [`B2*C2 .. B${lastRow}*C${lastRow}`, `SUM(D2:D${lastRow})`] };
      } else if (kind === 'merged') {
        ws.mergeCells('A1:D1');
        ws.getCell('A1').value = 'BẢNG ĐIỂM TỔNG HỢP HỌC KỲ I';
        ws.getCell('A1').alignment = { horizontal: 'center' };
        ws.mergeCells('A2:A3'); ws.getCell('A2').value = 'Họ và tên';
        ws.mergeCells('B2:D2'); ws.getCell('B2').value = 'Điểm các môn';
        ws.getCell('B3').value = 'Toán'; ws.getCell('C3').value = 'Văn'; ws.getCell('D3').value = 'Anh';
        const names = ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Hữu Cường'];
        names.forEach((n, r) => ws.addRow([n, 7 + (r % 3), 8 - (r % 2), 6 + r % 4]));
        info = { ...info, rowCount: 3 + names.length, colCount: 4,
          mergedRanges: ['A1:D1', 'A2:A3', 'B2:D2'] };
      } else if (kind === 'wide') {
        const cols = 32;
        const header = Array.from({ length: cols }, (_, c) => `Cột ${c + 1}`);
        ws.addRow(header).font = { bold: true };
        for (let r = 0; r < 5; r++) {
          ws.addRow(Array.from({ length: cols }, (_, c) => Math.round(rng() * 1000)));
        }
        info = { ...info, rowCount: 6, colCount: cols };
      } else if (kind === 'empty') {
        ws.getCell('A1').value = 'Sheet gần như trống — kiểm thử xử lý sheet ít dữ liệu';
        ws.getCell('C5').value = 42;
        info = { ...info, rowCount: 5, colCount: 3, note: 'chỉ có 2 ô có dữ liệu (A1, C5)' };
      } else if (kind === 'unicode') {
        ws.addRow(['Họ và tên', 'Ngày sinh', 'Địa chỉ', 'Số tiền (VNĐ)']).font = { bold: true };
        const rows = [
          ['Nguyễn Thị Diễm Quỳnh', new Date(2003, 4, 12), 'Xã Hữu Lễ, huyện Văn Quan, tỉnh Lạng Sơn', 15250000],
          ['Vi Văn Thưởng', new Date(1999, 10, 2), 'Phường Vĩnh Trại, TP. Lạng Sơn', 8750000],
          ['Đàm Thị Ngọc Tú', new Date(2001, 1, 28), 'Xã Bằng Mạc, huyện Chi Lăng', 12000000]
        ];
        rows.forEach(r => {
          const row = ws.addRow(r);
          row.getCell(2).numFmt = 'dd/mm/yyyy';
          row.getCell(4).numFmt = '#,##0 "₫"';
        });
        info = { ...info, rowCount: rows.length + 1, colCount: 4, note: 'chuỗi tiếng Việt có dấu + định dạng ngày/tiền VNĐ' };
      } else if (kind === 'crossref') {
        const srcName = sheetsInfo[0] ? sheetsInfo[0].name : name;
        ws.getCell('A1').value = 'Tham chiếu chéo sang sheet khác';
        ws.getCell('A2').value = { formula: `'${srcName}'!A1` };
        info = { ...info, rowCount: 2, colCount: 1, refersToSheet: srcName };
      } else if (kind === 'frozen') {
        ws.views = [{ state: 'frozen', ySplit: 1, xSplit: 1 }];
        ws.addRow(['STT', 'Tên', 'Ẩn', 'Ghi chú']).font = { bold: true };
        for (let r = 1; r <= 6; r++) ws.addRow([r, `Mục ${r}`, `bí mật ${r}`, '']);
        ws.getColumn(3).hidden = true;
        info = { ...info, rowCount: 7, colCount: 4, note: 'hàng 1 + cột 1 đóng băng, cột C bị ẩn' };
      }
      sheetsInfo.push(info);
    }

    const id = `XLS-${String(i + 1).padStart(2, '0')}`;
    const fileName = `${id}.xlsx`;
    const filePath = path.join(dir, fileName);
    await wb.xlsx.writeFile(filePath);
    const bytes = fs.statSync(filePath).size;

    const meta = { id, file: fileName, category: 'XLS', categoryLabel: 'Excel nhiều sheet',
      seed, sheetCount: nSheets, bytes, sheets: sheetsInfo };
    writeMeta(dir, id, 'xlsx', meta);
    entries.push({ id, file: `07-excel-sheet/${fileName}`, groundTruthFile: `07-excel-sheet/${id}.json`,
      sheetCount: nSheets, bytes });
    console.log(`  ${id}  ${nSheets} sheet  ${Math.round(bytes / 1024)}KB`);
  }
  return { dir: '07-excel-sheet', code: 'XLS', label: 'Excel nhiều sheet',
    desc: 'File .xlsx sinh bằng exceljs, 2-8 sheet mỗi file, xen các loại: bảng dữ liệu, công thức '
        + '(SUM, tham chiếu chéo sheet), ô gộp (merge), sheet nhiều cột (32), sheet gần trống, '
        + 'sheet có freeze pane + cột ẩn, sheet tiếng Việt có dấu + định dạng ngày/tiền VNĐ.',
    docs: entries };
}

module.exports.genExcelMultiSheet = genExcelMultiSheet;

// ===========================================================================
// NHÓM 08 — File 1000 trang (out/08-nghintrang, mã BIG)
// ===========================================================================
async function genBigFiles() {
  const dir = ensureDir('08-nghintrang');
  const entries = [];
  console.log('\n[BIG] File 1000 trang');
  const PAGES = 1000;

  // BIG-01..07: PDF 1000 trang, 3 mức "nặng" nội dung khác nhau bằng pdf-lib.
  const pdfWeights = ['light', 'light', 'light', 'medium', 'medium', 'heavy', 'heavy'];
  for (let i = 0; i < 7; i++) {
    const weight = pdfWeights[i];
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    for (let p = 1; p <= PAGES; p++) {
      const page = pdfDoc.addPage([595.28, 841.89]);
      page.drawText(`Trang ${p} / ${PAGES}`, { x: 50, y: 790, size: 14, font: bold });
      if (weight !== 'light') {
        for (let l = 0; l < 3; l++) {
          page.drawText(`Dong noi dung kiem thu phan trang so ${l + 1} - file BIG-${String(i + 1).padStart(2, '0')}.`,
            { x: 50, y: 760 - l * 16, size: 10, font });
        }
      }
      if (weight === 'heavy') {
        for (let r = 0; r < 20; r++) {
          page.drawText(`Dong ${r + 1}: gia tri ${(p * 37 + r * 13) % 9999}`.padEnd(40, ' ') +
            `ma kiem thu ${p}-${r}`, { x: 50, y: 690 - r * 16, size: 8, font });
        }
      }
      if (p === 1 || p === PAGES) {
        page.drawText(p === 1 ? '>>> TRANG DAU <<<' : '>>> TRANG CUOI <<<', { x: 50, y: 40, size: 10, font: bold, color: rgb(0.7, 0, 0) });
      }
    }
    const bytes = await pdfDoc.save();
    const id = `BIG-${String(i + 1).padStart(2, '0')}`;
    const fileName = `${id}.pdf`;
    fs.writeFileSync(path.join(dir, fileName), bytes);
    const meta = { id, file: fileName, category: 'BIG', categoryLabel: 'File 1000 trang',
      format: 'pdf', mechanism: 'pdf-pages', weight, pageCount: PAGES, bytes: bytes.length,
      firstPageMarker: 'TRANG DAU', lastPageMarker: 'TRANG CUOI' };
    writeMeta(dir, id, 'pdf', meta);
    entries.push({ id, file: `08-nghintrang/${fileName}`, groundTruthFile: `08-nghintrang/${id}.json`,
      pageCount: PAGES, bytes: bytes.length });
    console.log(`  ${id}  PDF  ${PAGES} trang (${weight})  ${Math.round(bytes.length / 1024)}KB`);
  }

  // BIG-08, BIG-09: DOCX 1000 lần ngắt trang cứng bằng thư viện docx.
  for (let i = 0; i < 2; i++) {
    const children = [];
    const breaks = PAGES - 1; // 1000 đoạn, 999 lần ngắt trang -> ~1000 trang khi mở bằng Word
    for (let p = 1; p <= PAGES; p++) {
      const runs = [new TextRun(`Trang ${p}/${PAGES} - noi dung kiem thu phan trang DOCX (file ${i + 1}).`)];
      if (p < PAGES) runs.push(new PageBreak());
      children.push(new Paragraph({ children: runs }));
    }
    const document = new Document({ sections: [{ properties: {}, children }] });
    const buf = await Packer.toBuffer(document);
    const id = `BIG-${String(8 + i).padStart(2, '0')}`;
    const fileName = `${id}.docx`;
    fs.writeFileSync(path.join(dir, fileName), buf);
    const meta = { id, file: fileName, category: 'BIG', categoryLabel: 'File 1000 trang',
      format: 'docx', mechanism: 'docx-pagebreak', paragraphCount: PAGES, pageBreakCount: breaks,
      bytes: buf.length,
      note: 'So trang thuc te khi mo bang Word co the lech +-1..2 trang tuy font/margin mac dinh, '
          + 'nhung so lan ngat trang cung (PageBreak) la chinh xac tuyet doi = ' + breaks };
    writeMeta(dir, id, 'docx', meta);
    entries.push({ id, file: `08-nghintrang/${fileName}`, groundTruthFile: `08-nghintrang/${id}.json`,
      pageBreakCount: breaks, bytes: buf.length });
    console.log(`  ${id}  DOCX  ${breaks} page-break  ${Math.round(buf.length / 1024)}KB`);
  }

  // BIG-10: XLSX 1000 dòng, mỗi dòng 1 ngắt trang in cứng -> 1000 trang khi in/export PDF.
  {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('NghinTrang');
    ws.addRow(['STT', 'Noi dung', 'Gia tri']).font = { bold: true };
    for (let r = 1; r <= PAGES; r++) {
      ws.addRow([r, `Dong kiem thu phan trang in so ${r}`, r * 7 % 1000]);
      ws.rowBreaks.push({ id: r + 1, max: 16383, man: true });
    }
    ws.pageSetup = { fitToPage: false, orientation: 'portrait' };
    const id = 'BIG-10';
    const fileName = `${id}.xlsx`;
    const filePath = path.join(dir, fileName);
    await wb.xlsx.writeFile(filePath);
    const bytes = fs.statSync(filePath).size;
    const meta = { id, file: fileName, category: 'BIG', categoryLabel: 'File 1000 trang',
      format: 'xlsx', mechanism: 'xlsx-rowbreak', rowCount: PAGES, manualRowBreaks: PAGES,
      bytes, note: 'Mot ngat trang in cung sau moi dong du lieu -> 1000 trang khi xuat PDF/in.' };
    writeMeta(dir, id, 'xlsx', meta);
    entries.push({ id, file: `08-nghintrang/${fileName}`, groundTruthFile: `08-nghintrang/${id}.json`,
      rowCount: PAGES, bytes });
    console.log(`  ${id}  XLSX  ${PAGES} dong / ${PAGES} ngat trang in  ${Math.round(bytes / 1024)}KB`);
  }

  return { dir: '08-nghintrang', code: 'BIG', label: 'File 1000 trang',
    desc: 'File dung luong lon / rat nhieu trang de kiem thu hieu nang & gioi han he thong: '
        + '7 PDF 1000 trang (3 muc do noi dung/trang khac nhau), 2 DOCX voi 999 lan ngat trang cung, '
        + '1 XLSX 1000 dong voi ngat trang in cung sau moi dong.', docs: entries };
}

module.exports.genBigFiles = genBigFiles;

// ===========================================================================
// NHÓM 09 — PDF AcroForm (out/09-acroform, mã FRM)
// ===========================================================================
async function embedArial(pdfDoc) {
  pdfDoc.registerFontkit(fontkit);
  const bytes = fs.readFileSync(ARIAL_PATH);
  return pdfDoc.embedFont(bytes, { subset: true });
}

function drawLabel(page, font, text, x, y, opts) {
  page.drawText(text, Object.assign({ x, y, size: 11, font }, opts || {}));
}

async function genAcroForms() {
  const dir = ensureDir('09-acroform');
  const entries = [];
  console.log('\n[FRM] PDF AcroForm');
  const A4 = [595.28, 841.89];

  async function newDocPage() {
    const pdfDoc = await PDFDocument.create();
    const font = await embedArial(pdfDoc);
    const page = pdfDoc.addPage(A4);
    return { pdfDoc, font, page, form: pdfDoc.getForm() };
  }

  async function finish(id, pdfDoc, font, fields, extra) {
    pdfDoc.getForm().updateFieldAppearances(font);
    const bytes = await pdfDoc.save();
    const fileName = `${id}.pdf`;
    fs.writeFileSync(path.join(dir, fileName), bytes);
    const meta = Object.assign({ id, file: fileName, category: 'FRM', categoryLabel: 'PDF AcroForm',
      bytes: bytes.length, fieldCount: fields.length, fields }, extra || {});
    writeMeta(dir, id, 'pdf', meta);
    entries.push({ id, file: `09-acroform/${fileName}`, groundTruthFile: `09-acroform/${id}.json`,
      fieldCount: fields.length, bytes: bytes.length });
    console.log(`  ${id}  ${fields.length} field  ${Math.round(bytes.length / 1024)}KB`);
  }

  // FRM-01: text field trống, đơn xin nghỉ phép.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'ĐƠN XIN NGHỈ PHÉP (để trống — kiểm thử field rỗng)', 50, 780, { size: 14 });
    const fields = [];
    const specs = [['hoTen', 'Họ và tên', 730], ['lyDo', 'Lý do', 690], ['soNgay', 'Số ngày nghỉ', 650]];
    specs.forEach(([nm, label, y]) => {
      drawLabel(page, font, label + ':', 50, y);
      const tf = form.createTextField(nm);
      tf.addToPage(page, { x: 200, y: y - 4, width: 300, height: 20 });
      fields.push({ name: nm, type: 'text', page: 1, label, value: '', required: true });
    });
    await finish('FRM-01', pdfDoc, font, fields, { formTitle: 'Đơn xin nghỉ phép (trống)' });
  }

  // FRM-02: cùng form nhưng đã điền giá trị.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'ĐƠN XIN NGHỈ PHÉP (đã điền — kiểm thử đọc giá trị)', 50, 780, { size: 14 });
    const specs = [['hoTen', 'Họ và tên', 730, 'Nguyễn Văn An'], ['lyDo', 'Lý do', 690, 'Nghỉ ốm, có giấy khám bệnh'], ['soNgay', 'Số ngày nghỉ', 650, '3']];
    const fields = [];
    specs.forEach(([nm, label, y, val]) => {
      drawLabel(page, font, label + ':', 50, y);
      const tf = form.createTextField(nm);
      tf.addToPage(page, { x: 200, y: y - 4, width: 300, height: 20 });
      tf.setText(val);
      fields.push({ name: nm, type: 'text', page: 1, label, value: val, required: true });
    });
    await finish('FRM-02', pdfDoc, font, fields, { formTitle: 'Đơn xin nghỉ phép (đã điền)' });
  }

  // FRM-03: checkbox.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'PHIẾU XÁC NHẬN (checkbox)', 50, 780, { size: 14 });
    const specs = [['daDoc', 'Đã đọc quy định', 730, true], ['dongYDieuKhoan', 'Đồng ý điều khoản sử dụng', 700, false],
      ['nhanEmail', 'Nhận thông báo qua email', 670, true]];
    const fields = [];
    specs.forEach(([nm, label, y, checked]) => {
      const cb = form.createCheckBox(nm);
      cb.addToPage(page, { x: 50, y: y - 4, width: 16, height: 16 });
      if (checked) cb.check();
      drawLabel(page, font, label, 75, y);
      fields.push({ name: nm, type: 'checkbox', page: 1, label, checked });
    });
    await finish('FRM-03', pdfDoc, font, fields, { formTitle: 'Phiếu xác nhận (checkbox)' });
  }

  // FRM-04: radio group.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'THÔNG TIN CÁ NHÂN (radio group)', 50, 780, { size: 14 });
    drawLabel(page, font, 'Giới tính:', 50, 730);
    const rg = form.createRadioGroup('gioiTinh');
    const opts = ['Nam', 'Nữ', 'Khác'];
    opts.forEach((opt, idx) => {
      const x = 150 + idx * 100;
      rg.addOptionToPage(opt, page, { x, y: 726, width: 16, height: 16 });
      drawLabel(page, font, opt, x + 20, 730);
    });
    rg.select('Nữ');
    const fields = [{ name: 'gioiTinh', type: 'radioGroup', page: 1, options: opts, selected: 'Nữ' }];
    await finish('FRM-04', pdfDoc, font, fields, { formTitle: 'Thông tin cá nhân (radio)' });
  }

  // FRM-05: dropdown.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'ĐỊA CHỈ THƯỜNG TRÚ (dropdown)', 50, 780, { size: 14 });
    drawLabel(page, font, 'Tỉnh/Thành phố:', 50, 730);
    const dd = form.createDropdown('tinhThanh');
    const opts = ['Lạng Sơn', 'Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Cần Thơ'];
    dd.addOptions(opts);
    dd.select('Lạng Sơn');
    dd.addToPage(page, { x: 200, y: 724, width: 200, height: 20, font });
    const fields = [{ name: 'tinhThanh', type: 'dropdown', page: 1, options: opts, selected: 'Lạng Sơn' }];
    await finish('FRM-05', pdfDoc, font, fields, { formTitle: 'Địa chỉ thường trú (dropdown)' });
  }

  // FRM-06: list box multi-select.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'ĐĂNG KÝ MÔN HỌC (list box nhiều lựa chọn)', 50, 780, { size: 14 });
    const ol = form.createOptionList('monHoc');
    const opts = ['Toán học', 'Ngữ văn', 'Tiếng Anh', 'Vật lí', 'Hoá học', 'Sinh học', 'Lịch sử', 'Địa lí'];
    ol.addOptions(opts);
    ol.enableMultiselect();
    const selected = ['Toán học', 'Tiếng Anh', 'Vật lí'];
    ol.select(selected);
    ol.addToPage(page, { x: 50, y: 600, width: 250, height: 150, font });
    const fields = [{ name: 'monHoc', type: 'listBox', page: 1, options: opts, selected, multiSelect: true }];
    await finish('FRM-06', pdfDoc, font, fields, { formTitle: 'Đăng ký môn học (list box)' });
  }

  // FRM-07: form 2 trang, field khác trang.
  {
    const pdfDoc = await PDFDocument.create();
    const font = await embedArial(pdfDoc);
    const form = pdfDoc.getForm();
    const page1 = pdfDoc.addPage(A4);
    const page2 = pdfDoc.addPage(A4);
    drawLabel(page1, font, 'THÔNG TIN CÁ NHÂN (trang 1/2)', 50, 780, { size: 14 });
    drawLabel(page1, font, 'Họ và tên:', 50, 730);
    const t1 = form.createTextField('hoTen'); t1.addToPage(page1, { x: 200, y: 724, width: 300, height: 20 }); t1.setText('Trần Thị Mai');
    drawLabel(page1, font, 'Số CCCD:', 50, 690);
    const t2 = form.createTextField('cccd'); t2.addToPage(page1, { x: 200, y: 684, width: 300, height: 20 }); t2.setText('020123456789');
    drawLabel(page2, font, 'THÔNG TIN BỔ SUNG (trang 2/2)', 50, 780, { size: 14 });
    const cb = form.createCheckBox('dongY'); cb.addToPage(page2, { x: 50, y: 724, width: 16, height: 16 }); cb.check();
    drawLabel(page2, font, 'Đồng ý cung cấp thông tin', 75, 730);
    const dd = form.createDropdown('khuVuc'); dd.addOptions(['Miền Bắc', 'Miền Trung', 'Miền Nam']); dd.select('Miền Bắc');
    dd.addToPage(page2, { x: 50, y: 680, width: 200, height: 20, font });
    drawLabel(page2, font, 'Khu vực:', 50, 700);
    const fields = [
      { name: 'hoTen', type: 'text', page: 1, value: 'Trần Thị Mai' },
      { name: 'cccd', type: 'text', page: 1, value: '020123456789' },
      { name: 'dongY', type: 'checkbox', page: 2, checked: true },
      { name: 'khuVuc', type: 'dropdown', page: 2, options: ['Miền Bắc', 'Miền Trung', 'Miền Nam'], selected: 'Miền Bắc' }
    ];
    await finish('FRM-07', pdfDoc, font, fields, { formTitle: 'Form 2 trang', pageCount: 2 });
  }

  // FRM-08: nhấn mạnh dấu tiếng Việt trong nhãn + giá trị field.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'HỒ SƠ ỨNG VIÊN — CHỮ CÓ DẤU ĐẦY ĐỦ', 50, 780, { size: 14 });
    const specs = [
      ['hoTen', 'Họ và tên đầy đủ', 730, 'Nguyễn Thị Diễm Quỳnh'],
      ['diaChi', 'Nơi ở hiện tại', 690, 'Xã Đồng Ý, huyện Hữu Lũng, tỉnh Lạng Sơn'],
      ['chucVu', 'Chức vụ mong muốn', 650, 'Chuyên viên phân tích dữ liệu']
    ];
    const fields = [];
    specs.forEach(([nm, label, y, val]) => {
      drawLabel(page, font, label + ':', 50, y);
      const tf = form.createTextField(nm);
      tf.addToPage(page, { x: 220, y: y - 4, width: 320, height: 20 });
      tf.setText(val);
      fields.push({ name: nm, type: 'text', page: 1, label, value: val });
    });
    await finish('FRM-08', pdfDoc, font, fields, { formTitle: 'Hồ sơ ứng viên (Unicode nặng dấu)' });
  }

  // FRM-09: field bắt buộc để trống + giá trị dài + số định dạng.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'PHIẾU KHẢO SÁT (trường hợp biên)', 50, 780, { size: 14 });
    drawLabel(page, font, 'Email liên hệ (bắt buộc, để trống):', 50, 730);
    const empty = form.createTextField('email'); empty.addToPage(page, { x: 300, y: 724, width: 220, height: 20 });

    drawLabel(page, font, 'Góp ý chi tiết (chuỗi dài):', 50, 680);
    const longVal = 'Đây là một đoạn góp ý rất dài được sinh ra để kiểm thử việc hệ thống đọc field có bị cắt '
      + 'ngắn hay tràn số ký tự hay không, lặp lại nhiều lần cho đủ độ dài cần thiết. '.repeat(3);
    const longField = form.createTextField('gopY');
    longField.enableMultiline();
    longField.addToPage(page, { x: 50, y: 560, width: 480, height: 100 });
    longField.setText(longVal);

    drawLabel(page, font, 'Số tiền hoàn trả (VNĐ):', 50, 540);
    const moneyField = form.createTextField('soTien');
    moneyField.addToPage(page, { x: 300, y: 534, width: 220, height: 20 });
    moneyField.setText('1.234.567 VNĐ');

    const fields = [
      { name: 'email', type: 'text', page: 1, value: '', required: true, note: 'bỏ trống có chủ đích' },
      { name: 'gopY', type: 'text', page: 1, multiline: true, value: longVal, charCount: longVal.length },
      { name: 'soTien', type: 'text', page: 1, value: '1.234.567 VNĐ' }
    ];
    await finish('FRM-09', pdfDoc, font, fields, { formTitle: 'Phiếu khảo sát (trường hợp biên)' });
  }

  // FRM-10: đủ mọi loại field trong 1 file.
  {
    const { pdfDoc, font, page, form } = await newDocPage();
    drawLabel(page, font, 'FRM-10 — TỔNG HỢP MỌI LOẠI FIELD', 50, 800, { size: 14 });
    const t = form.createTextField('ten'); t.addToPage(page, { x: 200, y: 754, width: 300, height: 20 }); t.setText('Phạm Thị Mỹ Duyên');
    drawLabel(page, font, 'Họ tên:', 50, 760);

    const cb = form.createCheckBox('xacNhan'); cb.addToPage(page, { x: 50, y: 714, width: 16, height: 16 }); cb.check();
    drawLabel(page, font, 'Xác nhận thông tin đúng', 75, 720);

    drawLabel(page, font, 'Hình thức:', 50, 680);
    const rg = form.createRadioGroup('hinhThuc');
    ['Trực tiếp', 'Trực tuyến'].forEach((opt, idx) => {
      const x = 150 + idx * 120;
      rg.addOptionToPage(opt, page, { x, y: 676, width: 16, height: 16 });
      drawLabel(page, font, opt, x + 20, 680);
    });
    rg.select('Trực tuyến');

    drawLabel(page, font, 'Phòng ban:', 50, 640);
    const dd = form.createDropdown('phongBan');
    dd.addOptions(['Kế toán', 'Nhân sự', 'Kỹ thuật', 'Kinh doanh']);
    dd.select('Kỹ thuật');
    dd.addToPage(page, { x: 200, y: 634, width: 200, height: 20, font });

    drawLabel(page, font, 'Kỹ năng:', 50, 590);
    const ol = form.createOptionList('kyNang');
    const skillOpts = ['Excel', 'Word', 'PDF', 'OCR', 'Lập trình'];
    ol.addOptions(skillOpts); ol.enableMultiselect(); ol.select(['Excel', 'OCR']);
    ol.addToPage(page, { x: 200, y: 500, width: 200, height: 90, font });

    const btn = form.createButton('nutGui');
    btn.addToPage('Gửi', page, { x: 50, y: 460, width: 100, height: 24, font });

    const fields = [
      { name: 'ten', type: 'text', page: 1, value: 'Phạm Thị Mỹ Duyên' },
      { name: 'xacNhan', type: 'checkbox', page: 1, checked: true },
      { name: 'hinhThuc', type: 'radioGroup', page: 1, options: ['Trực tiếp', 'Trực tuyến'], selected: 'Trực tuyến' },
      { name: 'phongBan', type: 'dropdown', page: 1, options: ['Kế toán', 'Nhân sự', 'Kỹ thuật', 'Kinh doanh'], selected: 'Kỹ thuật' },
      { name: 'kyNang', type: 'listBox', page: 1, options: skillOpts, selected: ['Excel', 'OCR'], multiSelect: true },
      { name: 'nutGui', type: 'button', page: 1, label: 'Gửi' }
    ];
    await finish('FRM-10', pdfDoc, font, fields, { formTitle: 'Tổng hợp mọi loại field' });
  }

  return { dir: '09-acroform', code: 'FRM', label: 'PDF AcroForm',
    desc: 'PDF có field tương tác thật (AcroForm) sinh bằng pdf-lib: text field (rỗng/đã điền/nhiều dòng), '
        + 'checkbox, radio group, dropdown, list box nhiều lựa chọn, nút bấm, form nhiều trang, '
        + 'nhãn/giá trị tiếng Việt có dấu (embed font Arial qua fontkit). Ground truth ghi đúng '
        + 'tên field, loại, trang, giá trị/lựa chọn đã đặt.', docs: entries };
}

module.exports.genAcroForms = genAcroForms;

// ===========================================================================
// NHÓM 10 — Tệp kiểm thử phát hiện macro/JS (out/10-macro-js, mã MAL)
//
// LƯU Ý QUAN TRỌNG: các tệp trong nhóm này KHÔNG chứa mã độc thực thi được. Mục đích duy nhất
// là tạo ra đúng CẤU TRÚC / TÍN HIỆU mà một bộ quét bảo mật/ingestion pipeline cần phát hiện
// (container macroEnabled, phần vbaProject.bin, hành động JavaScript trong PDF, tệp đính kèm
// nhúng, công thức tham chiếu ngoài, chuỗi văn bản dạng DDE). "vbaProject.bin" ở đây là dữ liệu
// giả (không phải VBA đã biên dịch) — mở bằng Word/Excel thật sẽ báo lỗi hỏng macro, nhưng đó
// không phải mục tiêu kiểm thử: mục tiêu là xem hệ thống có NHẬN DIỆN được tín hiệu macro/JS
// trước khi nội dung đó có cơ hội chạy hay không.
// ===========================================================================
function fakeVbaProjectBin(marker) {
  return Buffer.concat([
    Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), // magic OLE Compound File
    Buffer.from(`QA-TEST-PLACEHOLDER::${marker}::khong phai VBA da bien dich, chi danh dau cau truc de kiem thu phat hien.`, 'utf8')
  ]);
}

async function buildMinimalDocm(bodyText, marker) {
  const zip = new JSZip();
  zip.file('[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Default Extension="bin" ContentType="application/vnd.ms-office.vbaProject"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.ms-word.document.macroEnabled.main+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
    '</Types>');
  zip.file('_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
    '</Relationships>');
  zip.file('word/_rels/document.xml.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/vbaProject" Target="vbaProject.bin"/>' +
    '</Relationships>');
  zip.file('word/document.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    `<w:body><w:p><w:r><w:t xml:space="preserve">${esc(bodyText)}</w:t></w:r></w:p><w:sectPr/></w:body></w:document>`);
  zip.file('word/vbaProject.bin', fakeVbaProjectBin(marker));
  zip.file('docProps/core.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">' +
    '<dc:title>QA macro-detection test file</dc:title><dc:creator>ocr-testdata/generate-extra.js</dc:creator></cp:coreProperties>');
  zip.file('docProps/app.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>ocr-testdata QA generator</Application></Properties>');
  return zip.generateAsync({ type: 'nodebuffer' });
}

async function buildMinimalXlsm(cellText, marker, includeAutoOpenName) {
  const zip = new JSZip();
  zip.file('[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Default Extension="bin" ContentType="application/vnd.ms-office.vbaProject"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.ms-excel.sheet.macroEnabled.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
    '</Types>');
  zip.file('_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
    '</Relationships>');
  zip.file('xl/_rels/workbook.xml.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/vbaProject" Target="vbaProject.bin"/>' +
    '</Relationships>');
  const definedNames = includeAutoOpenName
    ? '<definedNames><definedName name="Auto_Open">Sheet1!$A$1</definedName></definedNames>' : '';
  zip.file('xl/workbook.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    `<sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>${definedNames}</workbook>`);
  zip.file('xl/worksheets/sheet1.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<sheetData><row r="1"><c r="A1" t="inlineStr"><is><t xml:space="preserve">${esc(cellText)}</t></is></c></row></sheetData></worksheet>`);
  zip.file('xl/vbaProject.bin', fakeVbaProjectBin(marker));
  zip.file('docProps/core.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">' +
    '<dc:title>QA macro-detection test file</dc:title><dc:creator>ocr-testdata/generate-extra.js</dc:creator></cp:coreProperties>');
  zip.file('docProps/app.xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>ocr-testdata QA generator</Application></Properties>');
  return zip.generateAsync({ type: 'nodebuffer' });
}

async function genMacroJs() {
  const dir = ensureDir('10-macro-js');
  const entries = [];
  console.log('\n[MAL] Tệp kiểm thử phát hiện macro/JS (không thực thi)');

  function record(id, fileName, bytes, extra) {
    fs.writeFileSync(path.join(dir, fileName), bytes);
    const meta = Object.assign({ id, file: fileName, category: 'MAL',
      categoryLabel: 'Kiểm thử phát hiện macro/JS', bytes: bytes.length,
      benign: true, note: 'Tệp kiểm thử phát hiện, không chứa mã thực thi độc hại thật.' }, extra);
    writeMeta(dir, id, path.extname(fileName).slice(1), meta);
    entries.push({ id, file: `10-macro-js/${fileName}`, groundTruthFile: `10-macro-js/${id}.json`, bytes: bytes.length });
    console.log(`  ${id}  ${fileName}  ${Math.round(bytes.length / 1024)}KB  ${extra.signal}`);
  }

  // MAL-01, MAL-02: DOCM với vbaProject.bin giả lập.
  {
    const buf = await buildMinimalDocm(
      'Tệp kiểm thử phát hiện macro — không chứa mã VBA thực thi thật. Container khai báo '
      + 'macroEnabled và có phần vbaProject.bin để kiểm thử tầng quét cấu trúc.', 'MAL-01');
    record('MAL-01', 'MAL-01.docm', buf, {
      format: 'docm', signal: 'content-type macroEnabled.main + word/vbaProject.bin part',
      contentType: 'application/vnd.ms-word.document.macroEnabled.main+xml',
      vbaProjectPart: 'word/vbaProject.bin', vbaProjectReal: false });
  }
  {
    const buf = await buildMinimalDocm(
      'Biến thể thứ hai: mô phỏng tài liệu macro có tên module ám chỉ AutoOpen (tên phổ biến '
      + 'trong các mẫu macro tự chạy khi mở file) — chỉ là chuỗi mô tả, không có macro thật.', 'MAL-02-AutoOpen-marker');
    record('MAL-02', 'MAL-02.docm', buf, {
      format: 'docm', signal: 'content-type macroEnabled.main + word/vbaProject.bin part + AutoOpen marker text',
      contentType: 'application/vnd.ms-word.document.macroEnabled.main+xml',
      vbaProjectPart: 'word/vbaProject.bin', vbaProjectReal: false });
  }

  // MAL-03, MAL-04: XLSM với vbaProject.bin giả lập, MAL-04 thêm defined name "Auto_Open".
  {
    const buf = await buildMinimalXlsm('Sheet kiểm thử phát hiện macro XLSM — khong co VBA thuc thi.', 'MAL-03', false);
    record('MAL-03', 'MAL-03.xlsm', buf, {
      format: 'xlsm', signal: 'content-type macroEnabled.main + xl/vbaProject.bin part',
      contentType: 'application/vnd.ms-excel.sheet.macroEnabled.main+xml',
      vbaProjectPart: 'xl/vbaProject.bin', vbaProjectReal: false });
  }
  {
    const buf = await buildMinimalXlsm('Sheet co defined name Auto_Open - ten kinh dien cua macro tu chay.', 'MAL-04', true);
    record('MAL-04', 'MAL-04.xlsm', buf, {
      format: 'xlsm', signal: 'xl/vbaProject.bin part + definedName "Auto_Open" (ten macro tu chay kinh dien)',
      contentType: 'application/vnd.ms-excel.sheet.macroEnabled.main+xml',
      vbaProjectPart: 'xl/vbaProject.bin', vbaProjectReal: false, definedName: 'Auto_Open' });
  }

  // MAL-05: XLSX thường, công thức tham chiếu workbook ngoài (mẫu "phone-home").
  {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('DuLieu');
    ws.getCell('A1').value = 'Cong thuc tham chieu workbook ngoai (kiem thu phat hien "phone-home")';
    try {
      ws.getCell('A2').value = { formula: "'[bao-cao-nhansu-2025.xlsx]Sheet1'!A1", result: '#REF!' };
    } catch (e) {
      ws.getCell('A2').value = "='[bao-cao-nhansu-2025.xlsx]Sheet1'!A1"; // fallback: luu nhu chuoi tinh
    }
    const id = 'MAL-05'; const fileName = `${id}.xlsx`;
    await wb.xlsx.writeFile(path.join(dir, fileName));
    const bytes = fs.readFileSync(path.join(dir, fileName));
    record(id, fileName, bytes, { format: 'xlsx', signal: 'formula referencing external workbook path',
      externalRef: 'bao-cao-nhansu-2025.xlsx' });
  }

  // MAL-06: XLSX, chuỗi VĂN BẢN TĨNH có hình dạng công thức DDE — không phải công thức sống.
  {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('DuLieu');
    ws.getCell('A1').value = 'Chuoi van ban tinh co dang DDE (KHONG phai cong thuc, khong thuc thi):';
    ws.getCell('A2').value = "=cmd|' /c echo qa-detection-test'!A0"; // string thuần, không phải {formula:...}
    const id = 'MAL-06'; const fileName = `${id}.xlsx`;
    await wb.xlsx.writeFile(path.join(dir, fileName));
    const bytes = fs.readFileSync(path.join(dir, fileName));
    record(id, fileName, bytes, { format: 'xlsx', signal: 'static text string shaped like a DDE formula (cmd|), stored as plain text — not a live formula, does not execute',
      cellA2IsFormula: false });
  }

  // MAL-07, MAL-08: PDF có JavaScript benign (OpenAction cấp document / cấp field).
  {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawText('PDF kiem thu phat hien JavaScript (OpenAction) - popup vo hai khi mo file.', { x: 50, y: 780, size: 12, font });
    const jsAction = pdfDoc.context.obj({ Type: 'Action', S: 'JavaScript',
      JS: PDFString.of("app.alert('QA test: benign OpenAction JavaScript - khong thuc hien hanh dong co hai.');") });
    const jsActionRef = pdfDoc.context.register(jsAction);
    pdfDoc.catalog.set(PDFName.of('OpenAction'), jsActionRef);
    const bytes = await pdfDoc.save();
    const id = 'MAL-07'; const fileName = `${id}.pdf`;
    fs.writeFileSync(path.join(dir, fileName), bytes);
    record(id, fileName, bytes, { format: 'pdf', signal: 'document /OpenAction with /S /JavaScript',
      jsAction: 'app.alert(...) — benign, does nothing harmful' });
  }
  {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawText('PDF kiem thu phat hien JavaScript gan voi field (Additional Actions).', { x: 50, y: 780, size: 12, font });
    const form = pdfDoc.getForm();
    const tf = form.createTextField('ghiChu');
    tf.addToPage(page, { x: 50, y: 740, width: 300, height: 20 });
    const widget = tf.acroField.getWidgets()[0];
    const jsAction = pdfDoc.context.obj({ Type: 'Action', S: 'JavaScript',
      JS: PDFString.of("app.alert('QA test: benign field-level JavaScript action.');") });
    const jsActionRef = pdfDoc.context.register(jsAction);
    widget.dict.set(PDFName.of('AA'), pdfDoc.context.obj({ F: jsActionRef }));
    const bytes = await pdfDoc.save();
    const id = 'MAL-08'; const fileName = `${id}.pdf`;
    fs.writeFileSync(path.join(dir, fileName), bytes);
    record(id, fileName, bytes, { format: 'pdf', signal: 'form field /AA (additional-actions) with /S /JavaScript',
      jsAction: 'app.alert(...) on field focus — benign, does nothing harmful' });
  }

  // MAL-09: PDF có tệp đính kèm nhúng (EmbeddedFile) vô hại.
  {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawText('PDF kiem thu phat hien tep dinh kem nhung (embedded attachment).', { x: 50, y: 780, size: 12, font });
    const attachmentText = 'Day la tep dinh kem vo hai dung de kiem thu tinh nang phat hien attachment trong PDF.';
    await pdfDoc.attach(Buffer.from(attachmentText, 'utf8'), 'ghi-chu-kiem-thu.txt',
      { mimeType: 'text/plain', description: 'Tep dinh kem kiem thu - vo hai' });
    const bytes = await pdfDoc.save();
    const id = 'MAL-09'; const fileName = `${id}.pdf`;
    fs.writeFileSync(path.join(dir, fileName), bytes);
    record(id, fileName, bytes, { format: 'pdf', signal: 'embedded file attachment (/EmbeddedFile)',
      attachment: 'ghi-chu-kiem-thu.txt (harmless text)' });
  }

  // MAL-10: kết hợp OpenAction JS + tệp đính kèm — trường hợp "mọi tín hiệu cùng lúc".
  {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawText('MAL-10: PDF ket hop OpenAction JS + tep dinh kem - trung hop moi tin hieu.', { x: 50, y: 780, size: 12, font });
    const jsAction = pdfDoc.context.obj({ Type: 'Action', S: 'JavaScript',
      JS: PDFString.of("app.alert('QA test: benign combined-signal PDF.');") });
    const jsActionRef = pdfDoc.context.register(jsAction);
    pdfDoc.catalog.set(PDFName.of('OpenAction'), jsActionRef);
    await pdfDoc.attach(Buffer.from('Tep dinh kem vo hai - MAL-10.', 'utf8'), 'dinh-kem-mal10.txt',
      { mimeType: 'text/plain' });
    const bytes = await pdfDoc.save();
    const id = 'MAL-10'; const fileName = `${id}.pdf`;
    fs.writeFileSync(path.join(dir, fileName), bytes);
    record(id, fileName, bytes, { format: 'pdf', signal: 'OpenAction JavaScript + embedded file attachment (combined)',
      jsAction: 'app.alert(...) — benign', attachment: 'dinh-kem-mal10.txt (harmless text)' });
  }

  return { dir: '10-macro-js', code: 'MAL', label: 'Kiểm thử phát hiện macro/JS',
    desc: 'Tệp kiểm thử KHẢ NĂNG PHÁT HIỆN của hệ thống trước các tín hiệu macro/script thường gặp '
        + 'trong tấn công qua văn bản: DOCM/XLSM khai báo macroEnabled kèm phần vbaProject.bin '
        + '(dữ liệu giả, không phải VBA đã biên dịch), defined name "Auto_Open", công thức tham '
        + 'chiếu workbook ngoài, chuỗi văn bản tĩnh có hình dạng DDE, PDF có JavaScript OpenAction/'
        + 'field-action (chỉ app.alert vô hại), PDF có tệp đính kèm nhúng. KHÔNG chứa mã thực thi '
        + 'độc hại thật — xem README mục Giới hạn.', docs: entries };
}

// ===========================================================================
// NHÓM 11 — Tài liệu đa ngôn ngữ (out/11-dangongu, mã LNG)
//
// Render bằng Chrome (giống generate.js) để có lớp text Unicode thật, dùng font hệ thống theo
// từng ngôn ngữ — không phải OCR, mà là kiểm thử tầng đọc văn bản Unicode/CJK/RTL.
// ===========================================================================
const LANGS = [
  { code: 'vi', name: 'Tiếng Việt', dir: 'ltr', font: 'Arial, "Segoe UI", sans-serif',
    sentence: 'Đây là tài liệu kiểm thử trích xuất văn bản đa ngôn ngữ. Hệ thống cần đọc đúng chữ tiếng Việt có dấu, bao gồm các nguyên âm đôi và thanh điệu. Ngày kiểm thử: 06/08/2026.',
    table: [['Ngôn ngữ', 'Tiếng Việt'], ['Số tài liệu', 'LNG-01/2026'], ['Số tiền', '1.250.000 ₫']] },
  { code: 'en', name: 'English', dir: 'ltr', font: 'Arial, "Segoe UI", sans-serif',
    sentence: 'This is a multilingual text-extraction test document. The system must correctly read Latin text including punctuation, numbers, and mixed case. Test date: 2026-08-06.',
    table: [['Language', 'English'], ['Document No.', 'LNG-02/2026'], ['Amount', '$1,250.00']] },
  { code: 'zh', name: '中文（简体）', dir: 'ltr', font: '"Microsoft YaHei", "SimSun", sans-serif',
    sentence: '这是一份多语言文本提取测试文档。系统需要正确读取简体中文字符,包括标点符号和数字。测试日期:2026年8月6日。',
    table: [['语言', '中文（简体）'], ['文档编号', 'LNG-03/2026'], ['金额', '¥1,250.00']] },
  { code: 'ja', name: '日本語', dir: 'ltr', font: '"Yu Gothic", "MS Gothic", sans-serif',
    sentence: 'これは多言語テキスト抽出のテスト文書です。システムは日本語の漢字、ひらがな、カタカナを正しく読み取る必要があります。テスト日:2026年8月6日。',
    table: [['言語', '日本語'], ['文書番号', 'LNG-04/2026'], ['金額', '¥1,250']] },
  { code: 'ko', name: '한국어', dir: 'ltr', font: '"Malgun Gothic", sans-serif',
    sentence: '이것은 다국어 텍스트 추출 테스트 문서입니다. 시스템은 한글 자모와 문장 부호를 정확하게 읽어야 합니다. 테스트 날짜: 2026년 8월 6일.',
    table: [['언어', '한국어'], ['문서 번호', 'LNG-05/2026'], ['금액', '₩1,250,000']] },
  { code: 'fr', name: 'Français', dir: 'ltr', font: 'Arial, "Segoe UI", sans-serif',
    sentence: "Ceci est un document de test pour l'extraction de texte multilingue. Le système doit lire correctement les accents français et la ponctuation. Date du test : le 6 août 2026.",
    table: [['Langue', 'Français'], ['N° de document', 'LNG-06/2026'], ['Montant', '1 250,00 €']] },
  { code: 'ru', name: 'Русский', dir: 'ltr', font: 'Arial, "Segoe UI", sans-serif',
    sentence: 'Это тестовый документ для проверки извлечения многоязычного текста. Система должна правильно читать кириллические символы и знаки пунктуации. Дата теста: 6 августа 2026 года.',
    table: [['Язык', 'Русский'], ['Номер документа', 'LNG-07/2026'], ['Сумма', '1 250,00 ₽']] },
  { code: 'ar', name: 'العربية', dir: 'rtl', font: 'Tahoma, "Segoe UI", sans-serif',
    sentence: 'هذا مستند اختبار لاستخراج النصوص متعددة اللغات. يجب على النظام قراءة الحروف العربية وعلامات الترقيم بشكل صحيح. تاريخ الاختبار: 6 أغسطس 2026.',
    table: [['الحقل', 'القيمة'], ['رقم المستند', 'LNG-08/2026'], ['المبلغ', '1,250.00 ر.س.']] },
  { code: 'th', name: 'ภาษาไทย', dir: 'ltr', font: '"Leelawadee UI", Tahoma, sans-serif',
    sentence: 'นี่คือเอกสารทดสอบการแยกข้อความหลายภาษา ระบบต้องอ่านตัวอักษรไทยและเครื่องหมายวรรคตอนได้อย่างถูกต้อง วันที่ทดสอบ: 6 สิงหาคม 2569',
    table: [['ฟิลด์', 'ค่า'], ['หมายเลขเอกสาร', 'LNG-09/2026'], ['จำนวนเงิน', '1,250.00 บาท']] }
];

function langPageHtml(lang, title) {
  const rows = lang.table.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('');
  return `<!doctype html><html lang="${lang.code}" dir="${lang.dir}"><head><meta charset="utf-8"><style>
    body { font-family: ${lang.font}; font-size: 16px; padding: 48px; line-height: 1.6; }
    h1 { font-size: 22px; margin-bottom: 8px; }
    table { border-collapse: collapse; margin-top: 24px; }
    td { border: 1px solid #999; padding: 6px 14px; }
  </style></head><body>
    <h1>${esc(title)} — ${esc(lang.name)}</h1>
    <p>${esc(lang.sentence)}</p>
    <table>${rows}</table>
  </body></html>`;
}

function langMixedHtml(langs, title) {
  const blocks = langs.map(l => `
    <section dir="${l.dir}" style="font-family: ${l.font}; margin-bottom: 20px;">
      <h2 style="font-size:15px;margin:4px 0;">${esc(l.name)}</h2>
      <p style="margin:2px 0;">${esc(l.sentence)}</p>
    </section>`).join('');
  return `<!doctype html><html lang="mul"><head><meta charset="utf-8"><style>
    body { font-family: Arial, sans-serif; font-size: 15px; padding: 40px; line-height: 1.5; }
    h1 { font-size: 20px; }
  </style></head><body><h1>${esc(title)}</h1>${blocks}</body></html>`;
}

async function genMultiLanguage() {
  const dir = ensureDir('11-dangongu');
  const entries = [];
  console.log('\n[LNG] Tài liệu đa ngôn ngữ');

  if (!fs.existsSync(CHROME)) {
    console.error(`Không tìm thấy Chrome tại: ${CHROME}. Bỏ qua nhóm LNG (cần Chrome để render Unicode/RTL/CJK thật).`);
    return { dir: '11-dangongu', code: 'LNG', label: 'Tài liệu đa ngôn ngữ', desc: '(chưa sinh — thiếu Chrome)', docs: [] };
  }

  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ executablePath: CHROME });
  const ctx = await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });

  for (let i = 0; i < LANGS.length; i++) {
    const lang = LANGS[i];
    const id = `LNG-${String(i + 1).padStart(2, '0')}`;
    const html = langPageHtml(lang, 'TÀI LIỆU KIỂM THỬ ĐA NGÔN NGỮ');
    const page = await ctx.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const fileName = `${id}.pdf`;
    const filePath = path.join(dir, fileName);
    await page.pdf({ path: filePath, format: 'A4', printBackground: true });
    await page.close();
    const bytes = fs.statSync(filePath).size;
    const plainText = [lang.sentence, ...lang.table.map(r => r.join(': '))].join('\n');
    const meta = { id, file: fileName, category: 'LNG', categoryLabel: 'Tài liệu đa ngôn ngữ',
      language: lang.name, languageCode: lang.code, direction: lang.dir, bytes,
      groundTruth: { plainText, table: { headers: ['field', 'value'], rows: lang.table },
        charCount: plainText.length } };
    writeMeta(dir, id, 'pdf', meta);
    entries.push({ id, file: `11-dangongu/${fileName}`, groundTruthFile: `11-dangongu/${id}.json`,
      language: lang.name, bytes });
    console.log(`  ${id}  ${lang.name.padEnd(14)} ${lang.dir}  ${Math.round(bytes / 1024)}KB`);
  }

  // LNG-10: tất cả ngôn ngữ trộn trong 1 tài liệu — trường hợp khó nhất.
  {
    const id = 'LNG-10';
    const html = langMixedHtml(LANGS, 'TÀI LIỆU TRỘN ĐA NGÔN NGỮ (STRESS TEST)');
    const page = await ctx.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const fileName = `${id}.pdf`;
    const filePath = path.join(dir, fileName);
    await page.pdf({ path: filePath, format: 'A4', printBackground: true });
    await page.close();
    const bytes = fs.statSync(filePath).size;
    const plainText = LANGS.map(l => l.sentence).join('\n');
    const meta = { id, file: fileName, category: 'LNG', categoryLabel: 'Tài liệu đa ngôn ngữ',
      language: 'Trộn 9 ngôn ngữ', languageCode: 'mul', direction: 'mixed', bytes,
      languages: LANGS.map(l => l.code),
      groundTruth: { plainText, charCount: plainText.length } };
    writeMeta(dir, id, 'pdf', meta);
    entries.push({ id, file: `11-dangongu/${fileName}`, groundTruthFile: `11-dangongu/${id}.json`,
      language: 'Trộn 9 ngôn ngữ', bytes });
    console.log(`  ${id}  Trộn 9 ngôn ngữ  ${Math.round(bytes / 1024)}KB`);
  }

  await ctx.close();
  await browser.close();

  return { dir: '11-dangongu', code: 'LNG', label: 'Tài liệu đa ngôn ngữ',
    desc: 'PDF có lớp text Unicode thật (không phải ảnh scan) bằng 9 ngôn ngữ/script khác nhau: '
        + 'Việt, Anh, Trung (giản thể), Nhật, Hàn, Pháp, Nga, Ả Rập (RTL), Thái — cộng 1 file trộn '
        + 'toàn bộ 9 ngôn ngữ trong cùng một tài liệu để kiểm thử trường hợp khó nhất.', docs: entries };
}

module.exports.genMultiLanguage = genMultiLanguage;

// ===========================================================================
async function main() {
  const onlyArg = process.argv.find(a => a.startsWith('--only='));
  const only = onlyArg ? onlyArg.split('=')[1] : null;

  // Nhóm 10 (macro/JS) đã được loại khỏi luồng sinh.
  // Nếu người dùng cố tình chạy lại `--only=10` thì không sinh gì.
  if (only === '10') {
    console.log('Nhóm 10 (10-macro-js / MAL) đã bị loại khỏi generate-extra.js — không sinh.');
    return;
  }

  const GENERATORS = [
    ['06', genDocxHeading],
    ['07', genExcelMultiSheet],
    ['08', genBigFiles],
    ['09', genAcroForms],
    ['11', genMultiLanguage]
  ];

  const manifestPath = path.join(OUT, 'manifest-extra.json');
  const prev = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : { categories: [] };
  const newCats = [];

  for (const [prefix, fn] of GENERATORS) {
    if (only && only !== prefix) continue;
    newCats.push(await fn());
  }

  const keep = prev.categories.filter(c => !newCats.some(n => n.dir === c.dir));
  const categories = [...keep, ...newCats].sort((a, b) => a.dir.localeCompare(b.dir));
  const manifest = {
    generatedAt: new Date().toISOString(),
    totalDocs: categories.reduce((n, c) => n + c.docs.length, 0),
    categories
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`\nĐã sinh ${manifest.totalDocs} file (5 nhóm bổ sung) vào ${OUT}`);
  console.log(`Chỉ mục: ${manifestPath}`);
}

if (require.main === module) {
  main().catch(e => { console.error(e); process.exit(1); });
}
