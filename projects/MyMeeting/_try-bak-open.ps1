$ErrorActionPreference = 'Stop'
$bak = Join-Path $PSScriptRoot 'Giai phap ky thuat Goi thau 08.bak.docx'
$new = Join-Path $PSScriptRoot 'Giai phap ky thuat Goi thau 08-with-screens.docx'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
function Test-Doc($p, $label) {
  try {
    $doc = $word.Documents.Open($p, $false, $true)
    Write-Host "$label OK paragraphs=$($doc.Paragraphs.Count)"
    $doc.Close($false)
  } catch {
    Write-Host "$label FAIL $($_.Exception.Message)"
  }
}
Test-Doc $bak 'BAK'
Test-Doc $new 'NEW'
$word.Quit()
[void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
