const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DOC = path.join(__dirname, 'Giai phap ky thuat Goi thau 08-with-screens.docx');
const DIR = path.join(__dirname, '_verify_open');
if (fs.existsSync(DIR)) fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(DIR);
const zip = path.join(__dirname, '_verify_open.zip');
fs.copyFileSync(DOC, zip);
execFileSync(
  'powershell',
  [
    '-NoProfile',
    '-Command',
    `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${DIR.replace(/'/g, "''")}' -Force`,
  ],
  { stdio: 'inherit' }
);

const xml = fs.readFileSync(path.join(DIR, 'word', 'document.xml'), 'utf8');
console.log('bytes', xml.length);
console.log('w:p', (xml.match(/<w:p[\s>]/g) || []).length, '/', (xml.match(/<\/w:p>/g) || []).length);
console.log('drawing', (xml.match(/<w:drawing>/g) || []).length, '/', (xml.match(/<\/w:drawing>/g) || []).length);
console.log('chen', (xml.match(/Chèn ảnh chụp màn hình/g) || []).length);
console.log('QA-UI drawings names', (xml.match(/QA-UI-/g) || []).length / 2);

// try Word COM open
const ps = path.join(__dirname, '_try-word-open.ps1');
fs.writeFileSync(
  ps,
  `
$ErrorActionPreference = 'Stop'
$path = ${JSON.stringify(DOC)}
$word = $null
try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $doc = $word.Documents.Open($path, $false, $true) # ReadOnly
  Write-Host "WORD_OK paragraphs=$($doc.Paragraphs.Count) words=$($doc.Words.Count)"
  $doc.Close($false)
} catch {
  Write-Host "WORD_FAIL $($_.Exception.Message)"
  exit 2
} finally {
  if ($word) { $word.Quit(); [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) }
}
`
);
try {
  execFileSync('powershell', ['-NoProfile', '-File', ps], { stdio: 'inherit', timeout: 120000 });
} catch (e) {
  console.log('Word COM check failed/unavailable:', String(e.message || e).slice(0, 200));
}
