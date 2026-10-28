/**
 * Áp ảnh từ Danh_sách_chờ_duyệt vào Giai phap 08 — an toàn từng paragraph.
 * (Bản trước bị regex nuốt cả document — đã sửa.)
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const BASE = __dirname;
const GP_DOC = path.join(BASE, 'Giai phap ky thuat Goi thau 08.docx');
const GP_BAK = path.join(BASE, 'Giai phap ky thuat Goi thau 08.bak.docx');
const FINAL_DIR = path.join(BASE, '_extract_final');
const GP_DIR = path.join(BASE, '_extract_gp08_fix');
const MAP = JSON.parse(fs.readFileSync(path.join(BASE, '_final-img-map.json'), 'utf8'));
const ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];

function unpackFromBak() {
  if (!fs.existsSync(GP_BAK)) throw new Error('Missing bak: ' + GP_BAK);
  if (fs.existsSync(GP_DIR)) fs.rmSync(GP_DIR, { recursive: true, force: true });
  fs.mkdirSync(GP_DIR, { recursive: true });
  const zip = path.join(BASE, '_gp_restore.zip');
  fs.copyFileSync(GP_BAK, zip);
  const ps = path.join(BASE, '_restore-gp.ps1');
  fs.writeFileSync(
    ps,
    `
$ErrorActionPreference='Stop'
Expand-Archive -LiteralPath ${JSON.stringify(zip)} -DestinationPath ${JSON.stringify(GP_DIR)} -Force
`
  );
  execFileSync('powershell', ['-NoProfile', '-File', ps], { stdio: 'inherit' });
}

function nextRelId(relsXml) {
  return Math.max(0, ...[...relsXml.matchAll(/Id="rId(\d+)"/g)].map((m) => +m[1])) + 1;
}
function nextDocPrId(docXml) {
  return Math.max(0, ...[...docXml.matchAll(/wp:docPr[^>]*\sid="(\d+)"/g)].map((m) => +m[1])) + 1;
}
function pngSize(buf) {
  if (buf[0] !== 0x89) return { w: 1920, h: 1080 };
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

function drawingXml({ rId, docPrId, name, cx, cy }) {
  return (
    `<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">` +
    `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>` +
    `<wp:docPr id="${docPrId}" name="${name}"/>` +
    `<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
    `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
    `<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
    `<pic:nvPicPr><pic:cNvPr id="0" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr>` +
    `<pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
    `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>` +
    `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
    `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`
  );
}

function imageParagraph(drawing) {
  return `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r>${drawing}</w:r></w:p>`;
}

/** Chỉ lấy đúng 1 paragraph chứa text — không vượt </w:p> */
function findPlaceholderParagraphs(docXml) {
  const re =
    /<w:p\b[^>]*>(?:(?!<\/w:p>)[\s\S])*\(Chèn ảnh chụp màn hình:[^)]*\)(?:(?!<\/w:p>)[\s\S])*<\/w:p>/g;
  return [...docXml.matchAll(re)].map((m) => m[0]);
}

function zipDirectory(srcDir, outZip) {
  if (fs.existsSync(outZip)) fs.unlinkSync(outZip);
  const ps1 = path.join(BASE, '_zip-gp.ps1');
  // Dùng .NET ZipArchive + entry name forward-slash (Word yêu cầu)
  fs.writeFileSync(
    ps1,
    `
$ErrorActionPreference = 'Stop'
$src = ${JSON.stringify(srcDir)}
$dst = ${JSON.stringify(outZip)}
if (Test-Path $dst) { Remove-Item -Force $dst }
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [System.IO.Compression.ZipFile]::Open($dst, 'Create')
try {
  $files = Get-ChildItem -LiteralPath $src -Recurse -File
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($src.Length).TrimStart('\\','/').Replace('\\','/')
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal)
  }
} finally {
  $zip.Dispose()
}
Write-Host "ZIP OK" $dst (Get-Item $dst).Length
`
  );
  execFileSync('powershell', ['-NoProfile', '-File', ps1], { stdio: 'inherit' });
}

function main() {
  if (!fs.existsSync(path.join(FINAL_DIR, 'word', 'media'))) {
    throw new Error('Missing _extract_final media — unpack final review first');
  }

  console.log('Restore GP from bak…');
  unpackFromBak();

  let docXml = fs.readFileSync(path.join(GP_DIR, 'word', 'document.xml'), 'utf8');
  let relsXml = fs.readFileSync(path.join(GP_DIR, 'word', '_rels', 'document.xml.rels'), 'utf8');
  let ctXml = fs.readFileSync(path.join(GP_DIR, '[Content_Types].xml'), 'utf8');

  const beforeLen = docXml.length;
  console.log('document.xml bytes (restored):', beforeLen);

  const mediaDir = path.join(GP_DIR, 'word', 'media');
  fs.mkdirSync(mediaDir, { recursive: true });

  let relIdNum = nextRelId(relsXml);
  let docPrId = nextDocPrId(docXml);
  const addedRels = [];
  const fileToRid = {};
  const TARGET_CX = 5400000;

  const placeholders = findPlaceholderParagraphs(docXml);
  console.log('Safe placeholders:', placeholders.length);
  if (placeholders.length !== 26) {
    console.warn('Expected 26, got', placeholders.length);
  }

  // sanity: each placeholder must be small
  for (const p of placeholders) {
    if (p.length > 5000) throw new Error('Placeholder too large — regex still wrong: ' + p.length);
  }

  const replacements = [];
  for (let pi = 0; pi < ORDER.length; pi++) {
    const itemN = ORDER[pi];
    const item = MAP[String(itemN)];
    if (!item?.imgs?.length || pi >= placeholders.length) {
      console.warn('Skip item', itemN);
      continue;
    }
    const oldP = placeholders[pi];
    const paras = [];
    for (let ii = 0; ii < item.imgs.length; ii++) {
      const srcName = item.imgs[ii];
      const srcPath = path.join(FINAL_DIR, 'word', 'media', srcName);
      if (!fs.existsSync(srcPath)) {
        console.warn('Missing', srcName);
        continue;
      }
      let meta = fileToRid[srcName];
      if (!meta) {
        const destName = `qa_ui_${String(itemN).padStart(2, '0')}_${ii + 1}.png`;
        const destPath = path.join(mediaDir, destName);
        fs.copyFileSync(srcPath, destPath);
        const rId = `rId${relIdNum++}`;
        meta = { rId, abs: destPath };
        fileToRid[srcName] = meta;
        addedRels.push(
          `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${destName}"/>`
        );
        console.log(`item ${itemN}: ${srcName} → ${destName} (${rId})`);
      } else {
        console.log(`item ${itemN}: reuse ${srcName} (${meta.rId})`);
      }
      const { w, h } = pngSize(fs.readFileSync(meta.abs));
      const cx = TARGET_CX;
      const cy = Math.round((TARGET_CX * h) / w);
      paras.push(
        imageParagraph(
          drawingXml({ rId: meta.rId, docPrId: docPrId++, name: `QA-UI-${itemN}-${ii + 1}`, cx, cy })
        )
      );
    }
    if (paras.length) replacements.push({ oldP, newXml: paras.join(''), itemN });
  }

  for (let i = replacements.length - 1; i >= 0; i--) {
    const { oldP, newXml, itemN } = replacements[i];
    const idx = docXml.indexOf(oldP);
    if (idx < 0) {
      console.warn('Locate fail', itemN);
      continue;
    }
    docXml = docXml.slice(0, idx) + newXml + docXml.slice(idx + oldP.length);
  }

  console.log('document.xml bytes after:', docXml.length, '(before', beforeLen + ')');
  if (docXml.length < beforeLen * 0.5) {
    throw new Error('Document shrunk too much — aborting write');
  }

  if (addedRels.length) {
    relsXml = relsXml.replace('</Relationships>', addedRels.join('') + '</Relationships>');
  }
  if (!/Extension="png"/i.test(ctXml)) {
    ctXml = ctXml.replace('</Types>', '<Default Extension="png" ContentType="image/png"/></Types>');
  }

  fs.writeFileSync(path.join(GP_DIR, 'word', 'document.xml'), docXml);
  fs.writeFileSync(path.join(GP_DIR, 'word', '_rels', 'document.xml.rels'), relsXml);
  fs.writeFileSync(path.join(GP_DIR, '[Content_Types].xml'), ctXml);

  const outTmp = path.join(BASE, '_gp08_out.zip');
  zipDirectory(GP_DIR, outTmp);

  // ghi file mới trước, rồi mới đè file gốc
  const outSafe = path.join(BASE, 'Giai phap ky thuat Goi thau 08-with-screens.docx');
  fs.copyFileSync(outTmp, outSafe);
  console.log('Wrote safe copy', outSafe, fs.statSync(outSafe).size);

  try {
    fs.copyFileSync(outTmp, GP_DOC);
    console.log('Wrote', GP_DOC, fs.statSync(GP_DOC).size);
  } catch (e) {
    console.log('GP.docx locked — dùng file -with-screens.docx. Err:', String(e.message || e));
  }

  console.log('Remaining Chèn ảnh:', (docXml.match(/\(Chèn ảnh chụp màn hình:/g) || []).length);
  console.log('Inserted', replacements.length, 'slots,', addedRels.length, 'media files');
}

main();
