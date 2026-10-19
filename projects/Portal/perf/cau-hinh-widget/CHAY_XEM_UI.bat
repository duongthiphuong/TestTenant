@echo off
chcp 65001 > nul

:: Chuyển về thư mục gốc của repository để nhận diện đúng node_modules (Playwright)
cd /d "%~dp0..\..\..\.."

echo ===================================================
echo   CHAY DEMO UI TRUC QUAN - CAU HINH GIAO DIEN
echo ===================================================
echo Thu muc goc: %CD%
echo Dang khoi dong trinh duyet Chromium tren man hinh cua ban...
echo.

node "%~dp0script\ui-smoke-demo.js"

echo.
echo ===================================================
echo   HOAN TAT! Nhan phim bat ky de thoat.
echo ===================================================
pause > nul
