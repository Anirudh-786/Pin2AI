@echo off
title Pin2AI Backend Server (Spring Boot + Ollama)
echo ========================================================
echo Checking Local Ollama AI Engine...
echo ========================================================

tasklist /FI "IMAGENAME eq ollama.exe" 2>NUL | find /I /N "ollama.exe">NUL
if "%ERRORLEVEL%"=="1" (
    echo Starting Ollama background server...
    start /B "" "C:\Users\PINTU\AppData\Local\Programs\Ollama\ollama.exe" serve
    timeout /t 3 /nobreak >NUL
) else (
    echo Ollama is already running.
)

echo ========================================================
echo Starting Pin2AI Backend on http://localhost:8080 ...
echo WebSocket Endpoint: ws://localhost:8080/chat
echo ========================================================
cd /d "%~dp0Pin2AIBE"
call .\mvnw.cmd spring-boot:run
pause
