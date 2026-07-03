@echo off
echo ============================================================
echo             STARTING DELIVERIQ SYSTEM
echo ============================================================
echo.
echo Starting Backend on http://localhost:8000
echo Starting Frontend on http://localhost:3000
echo.
echo WAIT 15-20 SECONDS for both to start...
echo.

start cmd /k "cd backend && python -m uvicorn main:app --port 8000"
timeout /t 3
start cmd /k "cd frontend && npm run dev"

timeout /t 5
echo.
echo ============================================================
echo               SYSTEM STARTING...
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Keep both windows open while using the system.
echo ============================================================
