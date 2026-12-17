@echo off
setlocal enabledelayedexpansion
title DriverSafe OS - Smart Driver Safety System (Team Exhaust)
color 0B

:: Ensure current working directory is the script folder
cd /d "%~dp0"

echo ======================================================================
echo    DRIVERSSAFE OS -- SMART DRIVER SAFETY SYSTEM
echo    Team Exhaust: Ritik Gupta (Captain) ^& Pratham Jothe (Member)
echo ======================================================================
echo.

:: 1. Detect Python executable
set "PYTHON_EXE="

:: Check if 'python' command works (verify it is not the Windows Store dummy stub)
python --version >nul 2>nul
if !ERRORLEVEL! EQU 0 (
    set "PYTHON_EXE=python"
) else (
    :: Try 'py' launcher
    py -3 --version >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PYTHON_EXE=py -3"
    ) else (
        py --version >nul 2>nul
        if !ERRORLEVEL! EQU 0 (
            set "PYTHON_EXE=py"
        )
    )
)

:: If still not found, search standard Windows Python directories
if "!PYTHON_EXE!"=="" (
    if exist "%LOCALAPPDATA%\Programs\Python\Python314\python.exe" set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python314\python.exe"
    if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
    if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
    if exist "%ProgramFiles%\Python314\python.exe" set "PYTHON_EXE=%ProgramFiles%\Python314\python.exe"
    if exist "%ProgramFiles%\Python313\python.exe" set "PYTHON_EXE=%ProgramFiles%\Python313\python.exe"
)

:: If Python is completely missing, alert user and open index.html directly
if "!PYTHON_EXE!"=="" (
    echo [!] ERROR: Python 3 was not detected in PATH or standard installation folders.
    echo [*] Falling back to opening index.html directly in your default browser...
    echo [*] Note: Web Serial API requires a secure localhost origin for full functionality.
    echo.
    start "" "%~dp0index.html"
    pause
    exit /b 1
)

echo [*] Detected Python environment: !PYTHON_EXE!
echo [*] Working Directory: %CD%
echo.

:: Execute server.py. server.py handles port check, duplicate prevention, and browser launch.
!PYTHON_EXE! "%~dp0server.py" %*

if !ERRORLEVEL! NEQ 0 (
    echo.
    echo [!] Server exited with code: !ERRORLEVEL!
    echo [!] Review the terminal messages above for troubleshooting.
    pause
)
