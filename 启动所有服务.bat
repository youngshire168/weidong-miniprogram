@echo off
chcp 65001 >nul
title 微动文化 - 服务启动器

echo.
echo ═══════════════════════════════════════════
echo    🏮 微动文化小程序 - 服务启动器 🏮
echo ═══════════════════════════════════════════
echo.

cd /d "%~dp0"

REM 检查 Node.js
echo 📦 检查环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo    ❌ 未安装 Node.js，请先安装
    echo    下载地址: https://nodejs.org/
    pause
    exit /b 1
)
echo    ✅ Node.js 已安装

REM 启动后端服务
echo.
echo 🚀 启动后端服务 (端口3000)...
netstat -ano | findstr ":3000" >nul 2>&1
if not errorlevel 1 (
    echo    ⚠️  端口3000已被占用，后端服务可能已在运行
) else (
    echo    正在启动后端服务...
    start /B cmd /c "cd /d %~dp0weidong-tech\server && npm run dev"
    echo    ✅ 后端服务启动中（等待3秒）...
    timeout /t 3 /nobreak >nul
)

REM 启动管理后台
echo.
echo 🖥️  启动管理后台 (端口8080)...
netstat -ano | findstr ":8080" >nul 2>&1
if not errorlevel 1 (
    echo    ⚠️  端口8080已被占用，管理后台可能已在运行
) else (
    echo    正在启动管理后台...
    start /B cmd /c "cd /d %~dp0weidong-tech\admin && npm run serve"
    echo    ✅ 管理后台启动中（等待5秒）...
    timeout /t 5 /nobreak >nul
)

REM 完成提示
echo.
echo ═══════════════════════════════════════════
echo    🎉 启动完成！
echo ═══════════════════════════════════════════
echo.
echo 📍 访问地址：
echo    • 管理后台: http://localhost:8080
echo    • 后端 API:  http://localhost:3000/api
echo.
echo 🔐 后台账号：
echo    • 用户名: admin
echo    • 密码:   admin123
echo.
echo 📱 小程序调试：
echo    请用微信开发者工具打开 weidong-tech\miniprogram 目录
echo.
echo ═══════════════════════════════════════════
echo.

REM 自动打开浏览器
start http://localhost:8080

pause
