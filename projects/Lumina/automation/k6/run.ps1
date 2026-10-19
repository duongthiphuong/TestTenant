param(
  [string]$Target,
  [string]$BaseUrl,
  [ValidateRange(1,2147483647)][int]$Vus,
  [string]$Duration,
  [string]$Hold,
  [string]$RampUp,
  [string]$RampDown,
  [ValidateSet('full', 'upload-processing', 'crud')][string]$Mode = 'full',
  [switch]$UseAccountFile,
  [switch]$SharedToken,
  [switch]$Inspect,
  [switch]$Run
)
$ErrorActionPreference = 'Stop'
$taskArguments = @((Join-Path $PSScriptRoot 'run.cjs'), '--mode', $Mode)
if ($PSBoundParameters.ContainsKey('Target')) { $taskArguments += @('--target', $Target) }
elseif ($PSBoundParameters.ContainsKey('BaseUrl')) { $taskArguments += @('--base-url', $BaseUrl) }
if ($PSBoundParameters.ContainsKey('Vus')) { $taskArguments += @('--vus', [string]$Vus) }
if ($PSBoundParameters.ContainsKey('Duration')) { $taskArguments += @('--duration', [string]$Duration) }
if ($PSBoundParameters.ContainsKey('Hold')) { $taskArguments += @('--hold', [string]$Hold) }
if ($PSBoundParameters.ContainsKey('RampUp')) { $taskArguments += @('--ramp-up', $RampUp) }
if ($PSBoundParameters.ContainsKey('RampDown')) { $taskArguments += @('--ramp-down', $RampDown) }
if ($UseAccountFile) { $taskArguments += @('--accounts', '../../account.md') }
if ($SharedToken) { $taskArguments += '--shared-token' }
if ($Inspect) { $taskArguments += '--inspect' }
if ($Run) { $taskArguments += '--run' }
& node @taskArguments
if ($LASTEXITCODE -ne 0) { throw 'Bước chuẩn bị/chạy k6 không thành công; xem thông báo phía trên.' }
