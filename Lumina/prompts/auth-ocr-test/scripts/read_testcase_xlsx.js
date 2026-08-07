// Đọc 1 sheet theo TÊN (không phải theo vị trí sheet1/sheet2...) từ file .xlsx bằng Node thuần
// (không cần cài thư viện, không cần PowerShell). Dựa trên read_tenant_xlsx.js (Portal/prompts/chuyen-muc-thcs/scripts),
// mở rộng thêm bước đọc xl/workbook.xml + xl/_rels/workbook.xml.rels để tra đúng sheetN.xml theo tên sheet,
// vì Lumina_TestCase_v2.xlsx có nhiều sheet (Tổng quan, Bộ Test Case, Sổ câu hỏi, ...), không phải lúc nào
// sheet cần đọc cũng nằm ở vị trí đầu tiên.
//
// Usage:
//   node read_testcase_xlsx.js <path-to.xlsx> "<Tên sheet>" [output.json]
//   node read_testcase_xlsx.js ../../../docs/Lumina_TestCase_v2.xlsx "Bộ Test Case" testcases-all.json
//
// Nếu file .xlsx đang mở trong Excel, copy sang 1 bản tạm trước rồi trỏ script vào bản copy đó.

const fs = require('fs');
const zlib = require('zlib');

function readZipEntries(buf) {
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocdOffset = i; break; }
  }
  if (eocdOffset === -1) throw new Error('Not a valid zip/xlsx file (EOCD not found)');
  const cdEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  const entries = {};
  let offset = cdOffset;
  for (let i = 0; i < cdEntries; i++) {
    const sig = buf.readUInt32LE(offset);
    if (sig !== 0x02014b50) break;
    const compMethod = buf.readUInt16LE(offset + 10);
    const compSize = buf.readUInt32LE(offset + 20);
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    const localHeaderOffset = buf.readUInt32LE(offset + 42);
    const name = buf.toString('utf8', offset + 46, offset + 46 + nameLen);
    entries[name] = { compMethod, compSize, localHeaderOffset };
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

function extractEntry(buf, entry) {
  const lh = entry.localHeaderOffset;
  const nameLen = buf.readUInt16LE(lh + 26);
  const extraLen = buf.readUInt16LE(lh + 28);
  const dataStart = lh + 30 + nameLen + extraLen;
  const compData = buf.subarray(dataStart, dataStart + entry.compSize);
  if (entry.compMethod === 0) return compData;
  if (entry.compMethod === 8) return zlib.inflateRawSync(compData);
  throw new Error('Unsupported zip compression method: ' + entry.compMethod);
}

function decodeXml(s) {
  return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}

function parseSharedStrings(xml) {
  const strings = [];
  const siRegex = /<si>([\s\S]*?)<\/si>/g;
  let m;
  while ((m = siRegex.exec(xml)) !== null) {
    const tRegex = /<t[^>]*>([\s\S]*?)<\/t>/g;
    let text = '';
    let tm;
    while ((tm = tRegex.exec(m[1])) !== null) text += decodeXml(tm[1]);
    strings.push(text);
  }
  return strings;
}

function parseSheet(xml, sharedStrings) {
  const rows = [];
  const rowRegex = /<row[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g;
  let rm;
  while ((rm = rowRegex.exec(xml)) !== null) {
    const rowNum = parseInt(rm[1], 10);
    const cRegex = /<c\s+([^>]*?)\/>|<c\s+([^>]*?)>([\s\S]*?)<\/c>/g;
    let cm;
    const cells = {};
    while ((cm = cRegex.exec(rm[2])) !== null) {
      const attrs = cm[1] !== undefined ? cm[1] : cm[2];
      const inner = cm[3] || '';
      const rAttrMatch = /r="([A-Z]+)\d+"/.exec(attrs);
      if (!rAttrMatch) continue;
      const col = rAttrMatch[1];
      const tAttrMatch = /\st="([^"]*)"/.exec(attrs);
      const type = tAttrMatch ? tAttrMatch[1] : null;
      let value = '';
      if (type === 'inlineStr') {
        const isMatch = /<is>([\s\S]*?)<\/is>/.exec(inner);
        if (isMatch) {
          const tMatch = /<t[^>]*>([\s\S]*?)<\/t>/.exec(isMatch[1]);
          value = tMatch ? decodeXml(tMatch[1]) : '';
        }
      } else {
        const vMatch = /<v[^>]*>([\s\S]*?)<\/v>/.exec(inner);
        const raw = vMatch ? vMatch[1] : '';
        if (type === 's') {
          const idx = parseInt(raw, 10);
          value = sharedStrings[idx] !== undefined ? sharedStrings[idx] : '';
        } else {
          value = decodeXml(raw);
        }
      }
      cells[col] = value;
    }
    rows.push({ rowNum, cells });
  }
  rows.sort((a, b) => a.rowNum - b.rowNum);
  return rows;
}

function resolveSheetTarget(buf, sheetName) {
  const entries = readZipEntries(buf);
  const workbookXml = extractEntry(buf, entries['xl/workbook.xml']).toString('utf8');
  const relsXml = extractEntry(buf, entries['xl/_rels/workbook.xml.rels']).toString('utf8');

  const sheetRegex = /<sheet[^>]*name="([^"]*)"[^>]*r:id="(rId\d+)"[^>]*\/>/g;
  let sm;
  let sheetRId = null;
  const availableNames = [];
  while ((sm = sheetRegex.exec(workbookXml)) !== null) {
    availableNames.push(decodeXml(sm[1]));
    if (decodeXml(sm[1]) === sheetName) sheetRId = sm[2];
  }
  if (!sheetRId) {
    throw new Error(`Sheet "${sheetName}" not found. Sheets available: ${availableNames.join(', ')}`);
  }

  const relRegex = /<Relationship[^>]*Id="([^"]*)"[^>]*Target="([^"]*)"[^>]*\/>/g;
  let rm;
  let target = null;
  while ((rm = relRegex.exec(relsXml)) !== null) {
    if (rm[1] === sheetRId) { target = rm[2]; break; }
  }
  if (!target) throw new Error(`Relationship ${sheetRId} not found in workbook.xml.rels`);

  const targetPath = 'xl/' + target.replace(/^\.?\//, '');
  return { entries, targetPath };
}

function readXlsxSheetByName(xlsxPath, sheetName) {
  const buf = fs.readFileSync(xlsxPath);
  const { entries, targetPath } = resolveSheetTarget(buf, sheetName);
  const sheetEntry = entries[targetPath];
  if (!sheetEntry) throw new Error(`Sheet xml "${targetPath}" not found in archive`);
  const sharedStringsEntry = entries['xl/sharedStrings.xml'];
  const sharedStrings = sharedStringsEntry ? parseSharedStrings(extractEntry(buf, sharedStringsEntry).toString('utf8')) : [];
  const sheetXml = extractEntry(buf, sheetEntry).toString('utf8');
  return parseSheet(sheetXml, sharedStrings);
}

function rowsToObjects(rows) {
  if (!rows.length) return [];
  const headerRow = rows[0];
  const headers = {};
  Object.keys(headerRow.cells).forEach(col => { headers[col] = (headerRow.cells[col] || '').trim(); });
  const objects = [];
  for (const row of rows) {
    if (row.rowNum === headerRow.rowNum) continue;
    const obj = {};
    for (const col in row.cells) obj[headers[col] || col] = row.cells[col];
    objects.push(obj);
  }
  return objects;
}

if (require.main === module) {
  const xlsxPath = process.argv[2];
  const sheetName = process.argv[3];
  const outPath = process.argv[4];
  if (!xlsxPath || !sheetName) {
    console.error('Usage: node read_testcase_xlsx.js <file.xlsx> "<Ten sheet>" [output.json]');
    console.error('(Neu file dang mo trong Excel, copy sang ban tam roi tro vao ban copy do.)');
    process.exit(1);
  }
  const rows = readXlsxSheetByName(xlsxPath, sheetName);
  const objects = rowsToObjects(rows);
  if (outPath) {
    fs.writeFileSync(outPath, JSON.stringify(objects, null, 2), 'utf8');
    console.log(`Wrote ${objects.length} rows to ${outPath}`);
  } else {
    console.log(JSON.stringify(objects, null, 2));
  }
}

module.exports = { readXlsxSheetByName, rowsToObjects };
