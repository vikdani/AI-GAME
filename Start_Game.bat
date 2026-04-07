@echo off
echo =========================================
echo NEON BREAKOUT - Initializing Servers
echo =========================================

echo 1. Starting Backend...
start cmd /k "cd backend && npm install && npm start"

echo 2. Starting Frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo =========================================
echo Both servers are starting up!
echo Your browser should open to the game shortly...
echo =========================================
timeout /t 5
start http://localhost:5173
