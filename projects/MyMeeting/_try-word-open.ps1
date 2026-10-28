$ErrorActionPreference = 'Stop'
$path = Join-Path $PSScriptRoot 'Giai phap ky thuat Goi thau 08-with-screens.docx'
$word = $null
try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $doc = $word.Documents.Open($path, $false, $true)
  Write-Host "WORD_OK paragraphs=$($doc.Paragraphs.Count) words=$($doc.Words.Count)"
  $doc.Close($false)
  exit 0
} catch {
  Write-Host "WORD_FAIL $($_.Exception.Message)"
  exit 2
} finally {
  if ($word) {
    $word.Quit()
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
  }
}
