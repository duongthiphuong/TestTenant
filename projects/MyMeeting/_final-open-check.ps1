
$ErrorActionPreference='Continue'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
function T($p,$l){ try { $d=$word.Documents.Open($p,$false,$true); Write-Host "$l OK paragraphs=$($d.Paragraphs.Count)"; $d.Close($false) } catch { Write-Host "$l FAIL $($_.Exception.Message)" } }
T "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\Giai phap ky thuat Goi thau 08-with-screens.docx" 'WITH_SCREENS'
T "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\Giai phap ky thuat Goi thau 08.docx" 'GP_MAIN'
$word.Quit()
