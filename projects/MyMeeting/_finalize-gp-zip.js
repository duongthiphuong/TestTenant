const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { execFileSync } = require('child_process');

const BASE = __dirname;
const SRC = path.join(BASE, '_extract_gp08_fix');
const OUT1 = path.join(BASE, 'Giai phap ky thuat Goi thau 08-with-screens.docx');
const OUT2 = path.join(BASE, 'Giai phap ky thuat Goi thau 08.docx');

async function zipFromDir(dir, outPath) {
  const zip = new JSZip();
  function addDir(d, prefix) {
    for (const name of fs.readdirSync(d)) {
      const full = path.join(d, name);
      const rel = prefix ? `${prefix}/${name}` : name;
      if (fs.statSync(full).isDirectory()) addDir(full, rel);
      else zip.file(rel.replace(/\\/g, '/'), fs.readFileSync(full));
    }
  }
  addDir(dir, '');
  const buf = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

async function main() {
  const n1 = await zipFromDir(SRC, OUT1);
  console.log('Wrote', OUT1, n1);
  try {
    const n2 = await zipFromDir(SRC, OUT2);
    console.log('Wrote', OUT2, n2);
  } catch (e) {
    console.log('Could not overwrite GP.docx (locked?):', String(e.message || e));
  }

  const ps = path.join(BASE, '_final-open-check.ps1');
  fs.writeFileSync(
    ps,
    `
$ErrorActionPreference='Continue'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
function T($p,$l){ try { $d=$word.Documents.Open($p,$false,$true); Write-Host "$l OK paragraphs=$($d.Paragraphs.Count)"; $d.Close($false) } catch { Write-Host "$l FAIL $($_.Exception.Message)" } }
T ${JSON.stringify(OUT1)} 'WITH_SCREENS'
T ${JSON.stringify(OUT2)} 'GP_MAIN'
$word.Quit()
`
  );
  execFileSync('powershell', ['-NoProfile', '-File', ps], { stdio: 'inherit' });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
