@echo off
echo ==============================================
echo 🚀 Starting NanoURL Services...
echo ==============================================
docker compose up -d

echo.
echo ==============================================
echo 📱 MOBILE PHONE ACCESS LINK
echo ==============================================
echo Whenever you change Wi-Fi, simply run this file!
echo Here is your current mobile link for this network:
echo.

:: Get the current IPv4 Address (ignoring virtual WSL/172.x addresses)
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| find "IPv4" ^| findstr /v "172."') do (
    set _IPAddress=%%a
)
:: Remove the leading spaces
set _IPAddress=%_IPAddress: =%

echo http://%_IPAddress%:3000
echo ==============================================
echo.

echo 💻 Opening NanoURL on your laptop...
start http://%_IPAddress%:3000
pause
