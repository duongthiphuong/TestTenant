@echo off
chcp 65001 >nul
echo ==============================================================
echo   GRAFANA K6 LOAD TEST - LUMINA AI ASSISTANT (5-6 VUs / 30 CCU)
echo   Luồng liên hoàn: Login -^> Upload -^> Polling Bóc tách -^> AI Chat
echo ==============================================================
echo.

set /p QA_INDEX="Nhập số thứ tự QA của bạn trong team (1-5) [Mặc định: 1]: "
if "%QA_INDEX%"=="" set QA_INDEX=1

set /p VUS="Nhập số VUs đồng thời (5 hoặc 6) [Mặc định: 6]: "
if "%VUS%"=="" set VUS=6

echo.
echo --------------------------------------------------------------
echo Đang chạy k6 cho QA Node #%QA_INDEX% với %VUS% VUs...
echo Script: load_test.js
echo --------------------------------------------------------------
echo.

k6 run -e QA_INDEX=%QA_INDEX% -e VUS=%VUS% load_test.js

echo.
echo ==============================================================
echo Đã chạy xong! Kết quả chi tiết đã được xuất ra summary.md và summary.json.
echo ==============================================================
pause
