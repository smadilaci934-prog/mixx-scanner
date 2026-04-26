@echo off
setlocal

cd /d "%~dp0mixx-app"

if not exist "package.json" (
  echo [ERROR] Не найден package.json в папке mixx-app.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Установка зависимостей...
  npm.cmd install
)

echo Запуск сервера Kitchen Manager...
start "Kitchen Backend" cmd /k "npm.cmd run server"
start "Kitchen Frontend" cmd /k "npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort"

set "CHROME_EXE="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME_EXE if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME_EXE if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%LocalAppData%\Google\Chrome\Application\chrome.exe"

timeout /t 3 /nobreak >nul
if defined CHROME_EXE (
  start "" "%CHROME_EXE%" "http://127.0.0.1:5173"
) else (
  echo Chrome не найден. Открываю браузер по умолчанию.
  start "" "http://127.0.0.1:5173"
)

exit /b 0
