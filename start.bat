@echo off
rem Starts Little Noor so a phone on the same Wi-Fi can open it.
cd /d "%~dp0"
echo.
echo  Little Noor is running.
echo.
echo  On this computer:  http://localhost:8123
echo  On your phone (same Wi-Fi), open one of these:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do echo      http:%%a:8123
echo.
echo  Keep this window open while playing. Close it to stop.
echo.
python -m http.server 8123
