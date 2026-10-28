
$ErrorActionPreference = 'Stop'
$src = "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\_extract_gp08_fix"
$dst = "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\_gp08_out.zip"
if (Test-Path $dst) { Remove-Item -Force $dst }
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [System.IO.Compression.ZipFile]::Open($dst, 'Create')
try {
  $files = Get-ChildItem -LiteralPath $src -Recurse -File
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($src.Length).TrimStart('\','/').Replace('\','/')
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal)
  }
} finally {
  $zip.Dispose()
}
Write-Host "ZIP OK" $dst (Get-Item $dst).Length
