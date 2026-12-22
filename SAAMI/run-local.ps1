Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "Starting SAAMI (Frontend, Backend, and AI Service)" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

$root = $PSScriptRoot

Write-Host "[1/3] Starting Express Backend (Port 5000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; node server.js"

Write-Host "[2/3] Starting AI Service (Port 8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend\ai_service'; python -m uvicorn app:app --reload --port 8000"

Write-Host "[3/3] Starting Vite Frontend (Port 5173)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm run dev"

Write-Host "`nAll services have been launched!" -ForegroundColor Yellow
Write-Host "- Frontend:   http://localhost:5173" -ForegroundColor White
Write-Host "- Backend:    http://localhost:5000" -ForegroundColor White
Write-Host "- AI Service: http://localhost:8000" -ForegroundColor White
Write-Host "===================================================" -ForegroundColor Cyan
