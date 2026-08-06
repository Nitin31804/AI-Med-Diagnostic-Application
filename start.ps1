# AetherMed Pro — Start All Servers
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   AetherMed Pro - Starting Up..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Start Backend
Write-Host "`n[1/2] Starting Express Backend on port 3001..." -ForegroundColor Yellow
Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory ".\backend"

Start-Sleep -Seconds 2

# Start Frontend
Write-Host "[2/2] Starting Next.js Frontend on port 3000..." -ForegroundColor Yellow
Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory "."

Start-Sleep -Seconds 3

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "   All Servers Running!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "-> App:     http://localhost:3000" -ForegroundColor White
Write-Host "-> API:     http://localhost:3001" -ForegroundColor White
Write-Host "`n-> Doctor Login:  dr.sarah@aethermed.com" -ForegroundColor Magenta
Write-Host "-> Patient Login: emily@example.com" -ForegroundColor Magenta
Write-Host "-> Password:      password123" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Green
