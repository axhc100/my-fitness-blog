@echo off
chcp 65001 >nul
cd /d D:\my-fitness-blog
python scripts\publish_and_indexnow.py
echo.
pause
