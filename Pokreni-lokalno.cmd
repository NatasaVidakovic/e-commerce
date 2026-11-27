@echo off
rem Pokrece Noli web shop lokalno (API + Angular + Redis) preko postojece skripte.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\Start-NoliLocal.ps1"
if errorlevel 1 (
  echo.
  echo Pokretanje nije uspjelo - pogledaj poruku iznad.
  pause
  exit /b 1
)
echo.
echo Cekam da se API i frontend podignu (oko 30 s)...
timeout /t 30 /nobreak >nul
start "" http://localhost:4200
echo Logovi: %~dp0.local\noli\
pause
