const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { execFileSync } = require('child_process');

const BASE = __dirname;

async function zipFromDir(dir, outPath) {
  const zip = new JSZip();
  function addDir(d, prefix) {
    for (const name of fs.readdirSync(d)) {
      const full = path.join(d, name);
      const rel = prefix ? prefix + '/' + name : name;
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
  console.log('wrote', outPath, buf.length);
}

async function main() {
  // 1) repack unmodified bak extract
  const bakDir = path.join(BASE, '_extract_gp08_fix');
  // restore bak clean again into _pack_bak
  const packBak = path.join(BASE, '_pack_bak');
  if (fs.existsSync(packBak)) fs.rmSync(packBak, { recursive: true, force: true });
  fs.mkdirSync(packBak);
  const z = path.join(BASE, '_gp_restore.zip');
  fs.copyFileSync(path.join(BASE, 'Giai phap ky thuat Goi thau 08.bak.docx'), z);
  execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      `Expand-Archive -LiteralPath '${z}' -DestinationPath '${packBak}' -Force`,
    ],
    { stdio: 'inherit' }
  );

  const out1 = path.join(BASE, '_test-repack-bak.docx');
  await zipFromDir(packBak, out1);

  // 2) use already-modified extract_gp08_fix with jszip
  const out2 = path.join(BASE, '_test-repack-fixed.docx');
  await zipFromDir(bakDir, out2);

  // Word open both
  const ps = path.join(BASE, '_test-open2.ps1');
  fs.writeFileSync(
    ps,
    `
$ErrorActionPreference='Continue'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
function T($p,$l){ try { $d=$word.Documents.Open($p,$false,$true); Write-Host "$l OK $($d.Paragraphs.Count)"; $d.Close($false) } catch { Write-Host "$l FAIL $($_.Exception.Message)" } }
T ${JSON.stringify(out1)} 'REPACK_BAK'
T ${JSON.stringify(out2)} 'REPACK_FIXED'
$word.Quit()
`
  );
  execFileSync('powershell', ['-NoProfile', '-File', ps], { stdio: 'inherit' });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
