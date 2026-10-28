
$ErrorActionPreference='Continue'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
function T($p,$l){ try { $d=$word.Documents.Open($p,$false,$true); Write-Host "$l OK $($d.Paragraphs.Count)"; $d.Close($false) } catch { Write-Host "$l FAIL $($_.Exception.Message)" } }
T "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\_test-repack-bak.docx" 'REPACK_BAK'
T "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\_test-repack-fixed.docx" 'REPACK_FIXED'
$word.Quit()
