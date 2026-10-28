
$ErrorActionPreference='Stop'
Copy-Item -LiteralPath "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\Giai phap ky thuat Goi thau 08.docx" -Destination "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\_diag.zip" -Force
Expand-Archive -LiteralPath "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\_diag.zip" -DestinationPath "C:\\Users\\PCTEST\\Downloads\\TestTenant\\projects\\MyMeeting\\_diagnose_gp" -Force
