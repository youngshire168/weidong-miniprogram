# 微动文化小程序 - 一键停止脚本
# 使用方法：双击运行此脚本 或 右键 -> 用 PowerShell 运行

Write-Host ""
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🏮 微动文化小程序 - 服务停止器 🏮" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# 停止占用3000端口的进程 (Node.js后端)
Write-Host "🛑 停止后端服务 (端口3000)..." -ForegroundColor Yellow
$node3000 = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($node3000) {
    Stop-Process -Id $node3000 -Force
    Write-Host "   ✅ 后端服务已停止" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  未检测到运行中的后端服务" -ForegroundColor Yellow
}

# 停止占用8080端口的进程 (Vue后台)
Write-Host ""
Write-Host "🛑 停止管理后台 (端口8080)..." -ForegroundColor Yellow
$node8080 = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($node8080) {
    Stop-Process -Id $node8080 -Force
    Write-Host "   ✅ 管理后台已停止" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  未检测到运行中的管理后台" -ForegroundColor Yellow
}

# 停止 MongoDB (可选)
Write-Host ""
Write-Host "🛑 停止 MongoDB..." -ForegroundColor Yellow
$stopMongo = Read-Host "   是否停止MongoDB数据库? (y/N)"
if ($stopMongo -eq "y" -or $stopMongo -eq "Y") {
    Stop-Service MongoDB -Force 2>$null
    Write-Host "   ✅ MongoDB 已停止" -ForegroundColor Green
}

Write-Host ""
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   ✅ 所有服务已停止" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

pause
