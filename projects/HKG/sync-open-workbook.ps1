param(
  [Parameter(Mandatory = $true)][string]$StagedPath,
  [Parameter(Mandatory = $true)][string]$WorkbookPath
)
$ErrorActionPreference = 'Stop'
$dest = [System.IO.Path]::GetFullPath($WorkbookPath)
$staged = [System.IO.Path]::GetFullPath($StagedPath)
if (-not (Test-Path -LiteralPath $staged)) { throw "Missing staged workbook: $staged" }

$excel = $null
try { $excel = [Runtime.InteropServices.Marshal]::GetActiveObject('Excel.Application') } catch { }
if (-not $excel) { throw 'Workbook is locked and no running Excel instance could be attached.' }

$open = $null
foreach ($wb in @($excel.Workbooks)) {
  $full = ''
  try { $full = [System.IO.Path]::GetFullPath($wb.FullName) } catch { continue }
  if ($full -eq $dest) { $open = $wb; break }
}
if (-not $open) { throw "Open workbook not found: $dest" }

$excel.DisplayAlerts = $false
$open.Close($false)
$copied = $false
for ($i = 0; $i -lt 8; $i++) {
  try {
    Copy-Item -LiteralPath $staged -Destination $dest -Force
    $copied = $true
    break
  } catch {
    Start-Sleep -Milliseconds 400
  }
}
if (-not $copied) { throw "Could not replace $dest after closing the workbook." }
$excel.Workbooks.Open($dest) | Out-Null
$excel.DisplayAlerts = $true
