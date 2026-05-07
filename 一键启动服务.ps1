# 微动文化小程序 - 一键启动脚本
# 使用方法：双击运行此脚本 或 右键 -> 用 PowerShell 运行

Write-Host ""
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🏮 微动文化小程序 - 服务启动器 🏮" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# 设置项目根目录
$PROJECT_ROOT = Split-Path -Parent $MyInvocation.MyCommand.Path

# 检查 Node.js
Write-Host "📦 检查环境..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "   ✅ Node.js: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "   ❌ 未安装 Node.js，请先安装" -ForegroundColor Red
    Write-Host "   下载地址: https://nodejs.org/" -ForegroundColor Gray
    pause
    exit 1
}

# 启动 MongoDB
Write-Host ""
Write-Host "🔧 启动 MongoDB..." -ForegroundColor Yellow
$mongoStatus = Get-Service -Name MongoDB 2>$null
if ($mongoStatus.Status -eq "Running") {
    Write-Host "   ✅ MongoDB 已在运行" -ForegroundColor Green
} else {
    Start-Service MongoDB 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ⚠️  MongoDB 启动失败（可能未安装或未配置服务）" -ForegroundColor Yellow
        Write-Host "   如需本地 MongoDB，请前往 https://www.mongodb.com/try/download/community" -ForegroundColor Gray
    } else {
        Write-Host "   ✅ MongoDB 启动成功" -ForegroundColor Green
    }
}

# 启动后端服务
Write-Host ""
Write-Host "🚀 启动后端服务 (端口3000)..." -ForegroundColor Yellow
$serverPath = Join-Path $PROJECT_ROOT "server"
if (Test-Path $serverPath) {
    # 检查端口是否被占用
    $portInUse = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
    if ($portInUse) {
        Write-Host "   ⚠️  端口3000已被占用，后端服务可能已在运行" -ForegroundColor Yellow
    } else {
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$serverPath'; npm run dev" -WindowStyle Minimized
        Write-Host "   ✅ 后端服务启动中..." -ForegroundColor Green
    }
} else {
    Write-Host "   ❌ server 目录不存在" -ForegroundColor Red
}

# 启动管理后台
Write-Host ""
Write-Host "🖥️  启动管理后台 (端口8080)..." -ForegroundColor Yellow
$adminPath = Join-Path $PROJECT_ROOT "admin"
if (Test-Path $adminPath) {
    # 检查端口是否被占用
    $portInUse = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue
    if ($portInUse) {
        Write-Host "   ⚠️  端口8080已被占用，管理后台可能已在运行" -ForegroundColor Yellow
    } else {
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$adminPath'; npm run serve" -WindowStyle Minimized
        Write-Host "   ✅ 管理后台启动中..." -ForegroundColor Green
    }
} else {
    Write-Host "   ❌ admin 目录不存在" -ForegroundColor Red
}

# 完成提示
Write-Host ""
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🎉 启动完成！" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📍 访问地址：" -ForegroundColor White
Write-Host "   • 管理后台: http://localhost:8080" -ForegroundColor Cyan
Write-Host "   • 后端 API:  http://localhost:3000/api" -ForegroundColor Cyan
Write-Host ""
Write-Host "🔐 后台账号：" -ForegroundColor White
Write-Host "   • 用户名: admin" -ForegroundColor Gray
Write-Host "   • 密码:   admin123" -ForegroundColor Gray
Write-Host ""
Write-Host "📱 小程序调试：" -ForegroundColor White
Write-Host "   请用微信开发者工具打开 miniprogram 目录" -ForegroundColor Gray
Write-Host ""
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# 打开管理后台
Start-Process "http://localhost:8080"

pause
