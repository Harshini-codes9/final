@echo off
echo ===================================================
echo Starting SAAMI (Frontend, Backend, and AI Service)
echo ===================================================

echo [1/3] Starting Express Backend (Port 5000)...
start "SAAMI Backend (Port 5000)" cmd /k "cd /d %~dp0backend && node server.js"

echo [2/3] Starting AI Service (Port 8000)...
start "SAAMI AI Service (Port 8000)" cmd /k "cd /d %~dp0backend\ai_service && python -m uvicorn app:app --reload --port 8000"

echo [3/3] Starting Vite Frontend (Port 5173)...
start "SAAMI Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo All services have been launched!
echo - Frontend:   http://localhost:5173
echo - Backend:    http://localhost:5000
echo - AI Service: http://localhost:8000
echo ===================================================
