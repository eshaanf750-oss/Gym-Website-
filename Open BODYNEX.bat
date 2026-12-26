@echo off
title BODYNEX - keep this window open
cd /d "%~dp0"
curl -s -o nul -m 3 http://127.0.0.1:4180/ && (start "" http://127.0.0.1:4180/ & exit /b)
echo BODYNEX is starting. Keep this window open while you use the website.
call npx vite preview --host 127.0.0.1 --port 4180 --strictPort --open
pause
