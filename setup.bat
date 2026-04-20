@echo off
REM DocuConvert - Quick Start Setup Script (Windows)

echo.
echo ================================
echo   DocuConvert Setup Script
echo ================================
echo.

REM Check Node.js installation
echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ERROR: Node.js not found. Please install Node.js v14.0.0 or higher
    echo Visit: https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo [OK] Node.js installed: %NODE_VERSION%

REM Check npm installation
echo [2/4] Checking npm installation...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not found. Please install npm
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo [OK] npm installed: %NPM_VERSION%

REM Check LibreOffice installation (optional)
echo [3/4] Checking LibreOffice installation...
where soffice >nul 2>&1
if errorlevel 1 (
    echo [WARNING] LibreOffice not found
    echo.
    echo For full functionality, install LibreOffice:
    echo   Download from: https://www.libreoffice.org/download/
    echo.
) else (
    echo [OK] LibreOffice is installed
)

REM Install dependencies
echo [4/4] Installing npm dependencies...
call npm install

if errorlevel 1 (
    echo.
    echo ERROR: Installation failed. Please check the error above.
    pause
    exit /b 1
)

echo.
echo ================================
echo   Installation Successful!
echo ================================
echo.
echo Next Steps:
echo.
echo 1. Start the backend server:
echo    npm run dev
echo.
echo 2. Open frontend (in another Command Prompt):
echo    npx http-server
echo.
echo 3. Visit in your browser:
echo    http://localhost:8080/index-with-backend.html
echo.
echo Note: Make sure LibreOffice is installed for real conversions!
echo.
pause
