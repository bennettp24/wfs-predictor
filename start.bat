@echo off
echo Starting WFS Node Predictor Harmony App
echo =====================================

echo.
echo Installing backend dependencies...
cd backend
pip install -r requirements.txt

echo.
echo Starting Flask API server...
start "WFS API Server" cmd /k "python real_app.py"

echo.
echo Installing frontend dependencies...
cd ..
call npm install

echo.
echo Starting React development server...
start "WFS React App" cmd /k "npm start"

echo.
echo =====================================
echo Both servers are starting...
echo Backend API: http://localhost:5002
echo Frontend App: http://localhost:3000
echo =====================================
echo.
echo Press any key to exit this window...
pause > nul
