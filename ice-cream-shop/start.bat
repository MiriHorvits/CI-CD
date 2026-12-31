@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo Starting ice-cream-shop on http://localhost:3000 ...
start "" http://localhost:3000
node src/server.js

pause
