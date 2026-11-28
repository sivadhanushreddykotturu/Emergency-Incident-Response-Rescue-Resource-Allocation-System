@echo off
setlocal
set "JAVA_TOOL_OPTIONS=-Duser.timezone=UTC"
set "ROOT=%~dp0"

echo Starting Eureka (8761)...
start "Eureka 8761" /D "%ROOT%EIR-EUREKA-SERVER" cmd /k .\mvnw.cmd spring-boot:run
timeout /t 20 /nobreak >nul

echo Starting backend services...
start "Auth 8001" /D "%ROOT%EIR-AUTH-SERVICE" cmd /k .\mvnw.cmd spring-boot:run
start "Incident 8002" /D "%ROOT%EIR-INCIDENT-SERVICE" cmd /k .\mvnw.cmd spring-boot:run
start "Resource-1 8003" /D "%ROOT%EIR-RESOURCE-SERVICE-1" cmd /k .\mvnw.cmd spring-boot:run
start "Response 8005" /D "%ROOT%EIR-RESPONSE-SERVICE" cmd /k .\mvnw.cmd spring-boot:run
timeout /t 35 /nobreak >nul
start "Resource-2 8004" /D "%ROOT%EIR-RESOURCE-SERVICE-2" cmd /k .\mvnw.cmd spring-boot:run
timeout /t 40 /nobreak >nul

echo Starting API Gateway (8000)...
start "Gateway 8000" /D "%ROOT%EIR-API-GATEWAY" cmd /k .\mvnw.cmd spring-boot:run

echo Starting frontend (5173)...
start "Frontend 5173" /D "%ROOT%frontend" cmd /k npm.cmd run dev

echo.
echo Wait ~1 minute, then open http://localhost:5173
echo Demo logins: commander / dispatcher1 / responder1 / admin  (password: aegis123)
