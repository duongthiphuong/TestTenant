'use strict';
/**
 * Sinh bổ sung file 11–35 (hoặc 21–35) cho nhóm extra — không đè file đã có.
 *   node generate-extend.js
 */
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageBreak,
} = require('docx');
const ExcelJS = require('exceljs');
const { PDFDocument, rgb } = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');
const { buildDoc, makeRng } = require('./corpus');

const OUT = path.join(__dirname, 'out');
const TARGET = 35;
const ARIAL_PATH = 'C:/Windows/Fonts/arial.ttf';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

function writeMeta(dir, id, meta) {
  fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(meta, null, 2), 'utf8');
}

function buildDocWithSections(seed) {
  for (let s = seed; s < seed + 40; s++) {
    const r = buildDoc(s, null);
    if (r.doc.sections && r.doc.sections.length) return r;
  }
  return buildDoc(seed, null);
}

async function embedArial(pdfDoc) {
  pdfDoc.registerFontkit(fontkit);
  if (fs.existsSync(ARIAL_PATH)) {
    return pdfDoc.embedFont(fs.readFileSync(ARIAL_PATH), { subset: true });
  }
  const { StandardFonts } = require('pdf-lib');
  return pdfDoc.embedFont(StandardFonts.Helvetica);
}

async function extendDocx() {
  const dir = path.join(OUT, '06-docx-heading');
  fs.mkdirSync(dir, { recursive: true });
  let n = 0;
  for (let i = 10; i < TARGET; i++) {
    const id = `DOCX-${String(i + 1).padStart(2, '0')}`;
    if (fs.existsSync(path.join(dir, `${id}.docx`))) continue;
    const seed = 3100 + i * 11;
    const { doc, groundTruth } = buildDocWithSections(seed);
    const outline = [];
    const children = [];
    const pushHeading = (text, level) => {
      outline.push({ level, text });
      children.push(new Paragraph({
        text,
        heading: [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4][level - 1],
        alignment: level === 1 ? AlignmentType.CENTER : AlignmentType.LEFT,
      }));
    };
    pushHeading(doc.title || 'VĂN BẢN', 1);
    if (doc.docNumber) children.push(new Paragraph({ text: doc.docNumber }));
    (doc.paragraphs || []).forEach((p) => children.push(new Paragraph({ text: p })));
    (doc.sections || []).forEach((sec, si) => {
      pushHeading(sec.heading, 2);
      pushHeading(`Chi tiết mục ${si + 1}`, 3);
      (sec.items || []).forEach((it) => children.push(new Paragraph({ text: `- ${it}` })));
    });
    const document = new Document({ sections: [{ properties: {}, children }] });
    const buf = await Packer.toBuffer(document);
    fs.writeFileSync(path.join(dir, `${id}.docx`), buf);
    writeMeta(dir, id, {
      id, file: `${id}.docx`, category: 'DOCX', seed, bytes: buf.length,
      headingOutline: outline, groundTruth: { plainText: groundTruth.plainText },
    });
    n++;
    console.log('  +', id);
  }
  console.log(`[DOCX] thêm ${n} file`);
}

async function extendExcel() {
  const dir = path.join(OUT, '07-excel-sheet');
  fs.mkdirSync(dir, { recursive: true });
  const sheetCounts = [2, 3, 4, 8, 3, 5, 6, 4, 7, 8];
  const kinds = ['table', 'formula', 'merged', 'wide', 'empty', 'unicode', 'crossref', 'frozen'];
  let n = 0;
  for (let i = 10; i < TARGET; i++) {
    const id = `XLS-${String(i + 1).padStart(2, '0')}`;
    if (fs.existsSync(path.join(dir, `${id}.xlsx`))) continue;
    process.stdout.write(`  ${id} ...`);
    const seed = 4100 + i * 13;
    const rng = makeRng(seed);
    const wb = new ExcelJS.Workbook();
    wb.creator = 'ocr-testdata/generate-extend.js';
    const nSheets = sheetCounts[i % sheetCounts.length];
    const sheetsInfo = [];
    for (let s = 0; s < nSheets; s++) {
      const kind = kinds[s % kinds.length];
      const name = `${kind}_${s + 1}`.slice(0, 31);
      const ws = wb.addWorksheet(name);
      if (kind === 'table') {
        ws.addRow(['STT', 'Họ và tên', 'Giá trị']).font = { bold: true };
        for (let r = 1; r <= 8; r++) ws.addRow([r, `Mục ${r} — ${id}`, Math.round(rng() * 1000)]);
      } else if (kind === 'formula') {
        ws.addRow(['Khoản mục', 'Số lượng', 'Đơn giá', 'Thành tiền']).font = { bold: true };
        const items = [['Giấy A4', 12, 55000], ['Mực in', 4, 210000], ['Bút bi', 30, 3500]];
        items.forEach((it, r) => ws.addRow([it[0], it[1], it[2], { formula: `B${r + 2}*C${r + 2}` }]));
      } else if (kind === 'merged') {
        ws.mergeCells('A1:D1');
        ws.getCell('A1').value = `BẢNG TỔNG HỢP ${id}`;
        ws.addRow(['Họ và tên', 'Toán', 'Văn', 'Anh']);
        ws.addRow(['Nguyễn Văn An', 8, 7, 9]);
      } else if (kind === 'wide') {
        ws.addRow(Array.from({ length: 16 }, (_, c) => `Cột ${c + 1}`)).font = { bold: true };
        ws.addRow(Array.from({ length: 16 }, (_, c) => Math.round(rng() * 1000)));
      } else if (kind === 'empty') {
        ws.getCell('A1').value = `Sheet gần trống ${id}`;
        ws.getCell('C5').value = 42;
      } else if (kind === 'unicode') {
        ws.addRow(['Họ và tên', 'Ngày', 'Số tiền']).font = { bold: true };
        ws.addRow(['Nguyễn Thị Diễm Quỳnh', '12/05/2003', 15250000]);
      } else if (kind === 'crossref') {
        const src = sheetsInfo[0] ? sheetsInfo[0].name : name;
        ws.getCell('A1').value = 'Tham chiếu chéo';
        ws.getCell('A2').value = { formula: `'${src}'!A1` };
      } else {
        ws.views = [{ state: 'frozen', ySplit: 1, xSplit: 1 }];
        ws.addRow(['STT', 'Tên', 'Ghi chú']).font = { bold: true };
        for (let r = 1; r <= 6; r++) ws.addRow([r, `Mục ${r}`, id]);
      }
      sheetsInfo.push({ name, kind });
    }
    const filePath = path.join(dir, `${id}.xlsx`);
    await wb.xlsx.writeFile(filePath);
    writeMeta(dir, id, {
      id, file: `${id}.xlsx`, category: 'XLS', seed, sheetCount: nSheets,
      bytes: fs.statSync(filePath).size, sheets: sheetsInfo,
    });
    n++;
    console.log(' ok');
  }
  console.log(`[XLS] thêm ${n} file`);
}

async function extendAcroform() {
  const dir = path.join(OUT, '09-acroform');
  fs.mkdirSync(dir, { recursive: true });
  let n = 0;
  for (let i = 10; i < TARGET; i++) {
    const id = `FRM-${String(i + 1).padStart(2, '0')}`;
    if (fs.existsSync(path.join(dir, `${id}.pdf`))) continue;
    const { doc, groundTruth } = buildDoc(5200 + i, null);
    const pdfDoc = await PDFDocument.create();
    const font = await embedArial(pdfDoc);
    const page = pdfDoc.addPage([595.28, 841.89]);
    const form = pdfDoc.getForm();
    page.drawText(doc.title || 'PHIẾU THÔNG TIN', { x: 50, y: 780, size: 14, font, color: rgb(0, 0, 0) });
    const fields = [];
    const rows = [
      ['hoTen', 'Họ và tên', (groundTruth.keyFacts && groundTruth.keyFacts[0] && groundTruth.keyFacts[0].value) || 'Nguyễn Văn An'],
      ['noiDung', 'Nội dung', (doc.paragraphs && doc.paragraphs[0] || 'Kiểm thử AcroForm').slice(0, 80)],
      ['ngay', 'Ngày', '13/08/2026'],
    ];
    rows.forEach(([nm, label, val], idx) => {
      const y = 720 - idx * 50;
      page.drawText(label + ':', { x: 50, y, size: 11, font });
      const tf = form.createTextField(nm + '_' + id);
      tf.addToPage(page, { x: 180, y: y - 4, width: 320, height: 20 });
      try { tf.setText(String(val).slice(0, 80)); } catch (_) { /* font */ }
      fields.push({ name: nm, label, value: val });
    });
    try { form.updateFieldAppearances(font); } catch (_) { /* font subset / unicode */ }
    const bytes = await pdfDoc.save();
    fs.writeFileSync(path.join(dir, `${id}.pdf`), bytes);
    writeMeta(dir, id, {
      id, file: `${id}.pdf`, category: 'FRM', bytes: bytes.length, fields,
      groundTruth: { plainText: groundTruth.plainText },
    });
    n++;
    console.log('  +', id);
  }
  console.log(`[FRM] thêm ${n} file`);
}

const LANGS = [
  { code: 'vi', name: 'Tiếng Việt', sentence: 'Đây là tài liệu kiểm thử trích xuất tiếng Việt có dấu. Ngày kiểm: 13/08/2026.' },
  { code: 'en', name: 'English', sentence: 'This is a multilingual extraction test document. Test date: 2026-08-13.' },
  { code: 'zh', name: '中文', sentence: '这是一份多语言文本提取测试文档。测试日期:2026年8月13日。' },
  { code: 'ja', name: '日本語', sentence: 'これは多言語テキスト抽出のテスト文書です。テスト日:2026年8月13日。' },
  { code: 'ko', name: '한국어', sentence: '이것은 다국어 텍스트 추출 테스트 문서입니다. 테스트 날짜: 2026년 8월 13일.' },
  { code: 'fr', name: 'Français', sentence: "Ceci est un document de test d'extraction. Date : le 13 août 2026." },
  { code: 'ru', name: 'Русский', sentence: 'Это тестовый документ для извлечения текста. Дата: 13 августа 2026 года.' },
  { code: 'ar', name: 'العربية', sentence: 'هذا مستند اختبار لاستخراج النصوص. تاريخ الاختبار: 13 أغسطس 2026.' },
  { code: 'th', name: 'ไทย', sentence: 'นี่คือเอกสารทดสอบการแยกข้อความ วันที่ทดสอบ: 13 สิงหาคม 2569' },
];

async function extendLang() {
  const dir = path.join(OUT, '11-dangongu');
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(CHROME)) {
    console.log('[LNG] thiếu Chrome — bỏ');
    return;
  }
  const { chromium } = require('playwright-core');
  const browser = await chromium.launch({ executablePath: CHROME });
  const ctx = await browser.newContext({ viewport: { width: 794, height: 1123 } });
  let n = 0;
  for (let i = 10; i < TARGET; i++) {
    const id = `LNG-${String(i + 1).padStart(2, '0')}`;
    if (fs.existsSync(path.join(dir, `${id}.pdf`))) continue;
    const lang = LANGS[i % LANGS.length];
    const html = `<!doctype html><html lang="${lang.code}"><meta charset="utf-8">
      <body style="font-family:Arial,sans-serif;padding:48px;font-size:16px">
      <h1>TÀI LIỆU KIỂM THỬ ${id} — ${lang.name}</h1>
      <p>${lang.sentence}</p>
      <p>Mã: ${id} / Lần sinh mở rộng 35 file.</p>
      </body>`;
    const page = await ctx.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.pdf({ path: path.join(dir, `${id}.pdf`), format: 'A4', printBackground: true });
    await page.close();
    const bytes = fs.statSync(path.join(dir, `${id}.pdf`)).size;
    writeMeta(dir, id, {
      id, file: `${id}.pdf`, category: 'LNG', language: lang.name, bytes,
      groundTruth: { plainText: lang.sentence + '\n' + id, charCount: lang.sentence.length },
    });
    n++;
    console.log('  +', id, lang.name);
  }
  await ctx.close();
  await browser.close();
  console.log(`[LNG] thêm ${n} file`);
}

(async () => {
  console.log('Sinh bổ sung extra → 35 file/nhóm (bỏ 08, 10)');
  await extendDocx();
  await extendExcel();
  await extendAcroform();
  await extendLang();
  console.log('Xong generate-extend.js');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
