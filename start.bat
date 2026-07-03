@echo off
echo.
echo =================================
echo   DeliverIQ Application Startup
echo =================================
echo.

REM Check if .env has been configured with MongoDB password
findstr /M "PASSWORD_HERE" .env >nul
if %errorlevel% equ 0 (
    echo [WARNING] MongoDB password not configured in .env!
    echo Please update .env file with your MongoDB password:
    echo   MONGODB_URL=mongodb+srv://loolaneshailesh:YOUR_PASSWORD@cluster0...
    echo.
    pause
)

echo Starting application...
echo.

REM Start backend
echo [1] Starting Backend on http://localhost:8000
start cmd /k "cd backend && python -m uvicorn main:app --reload --port 8000"

timeout /t 3

REM Start frontend
echo [2] Starting Frontend on http://localhost:3000
start cmd /k "cd frontend && npm run dev"

timeout /t 2

echo.
echo ===================================
echo API Docs: http://localhost:8000/docs
echo App:      http://localhost:3000
echo ===================================
echo.
echo Press any key to close this window...
pause
