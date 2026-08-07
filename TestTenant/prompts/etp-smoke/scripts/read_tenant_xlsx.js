// Đọc sheet1 của 1 file .xlsx bằng Node thuần (không cần cài thư viện, không cần PowerShell).
// Dùng cho các file Tenant_*.xlsx / Verify_bug_mn.xlsx - trích STT/URL/Cấp học... để đưa vào các prompt smoke test.
//
// Usage:
//   node read_tenant_xlsx.js <path-to-tenant.xlsx> [output.json]
//   -> in ra (hoặc ghi vào output.json) mảng object, mỗi object 1 dòng, key = tên cột ở header row.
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
        const vMatch = /<v>([\s\S]*?)<\/v>/.exec(inner);
        const raw = vMatch ? vMatch[1] : '';
        if (type === 's') {
          const idx = parseInt(raw, 10);
          value = sharedStrings[idx] !== undefined ? sharedStrings[idx] : '';
        } else {
          value = raw;
        }
      }
      cells[col] = value;
    }
    rows.push({ rowNum, cells });
  }
  rows.sort((a, b) => a.rowNum - b.rowNum);
  return rows;
}

function readXlsxSheet1(xlsxPath) {
  const buf = fs.readFileSync(xlsxPath);
  const entries = readZipEntries(buf);
  const sharedStringsEntry = entries['xl/sharedStrings.xml'];
  const sheetEntry = entries['xl/worksheets/sheet1.xml'];
  if (!sheetEntry) throw new Error('xl/worksheets/sheet1.xml not found in ' + xlsxPath);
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
  const outPath = process.argv[3];
  if (!xlsxPath) {
    console.error('Usage: node read_tenant_xlsx.js <tenant.xlsx> [output.json]');
    console.error('(Neu file dang mo trong Excel, copy sang ban tam roi tro vao ban copy do.)');
    process.exit(1);
  }
  const rows = readXlsxSheet1(xlsxPath);
  const objects = rowsToObjects(rows);
  if (outPath) {
    fs.writeFileSync(outPath, JSON.stringify(objects, null, 2), 'utf8');
    console.log(`Wrote ${objects.length} rows to ${outPath}`);
  } else {
    console.log(JSON.stringify(objects, null, 2));
  }
}

module.exports = { readXlsxSheet1, rowsToObjects };
