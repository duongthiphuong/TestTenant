param(
  [ValidateSet(5,6)][int]$Vus = 6,
  [ValidateSet('full','upload-processing')][string]$Mode = 'full',
  [switch]$UseAccountFile,
  [switch]$SharedToken,
  [switch]$Inspect,
  [switch]$Run
)
$ErrorActionPreference = 'Stop'
$taskArguments = @((Join-Path $PSScriptRoot 'run.cjs'), '--vus', [string]$Vus, '--mode', $Mode)
if ($UseAccountFile) { $taskArguments += @('--accounts', '../../account.md') }
if ($SharedToken) { $taskArguments += '--shared-token' }
if ($Inspect) { $taskArguments += '--inspect' }
if ($Run) { $taskArguments += '--run' }
& node @taskArguments
if ($LASTEXITCODE -ne 0) { throw 'Bước chuẩn bị/chạy k6 không thành công; xem thông báo phía trên.' }
