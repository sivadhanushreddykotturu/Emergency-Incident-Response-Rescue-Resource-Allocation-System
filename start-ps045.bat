@echo off
title Aegis Emergency Incident Response - System Launcher (PS045)
color 0C
echo ===================================================================
echo   AEGIS EMERGENCY INCIDENT RESPONSE & RESOURCE ALLOCATION SYSTEM
echo                  PROJECT CODE: PS045 (SOA REVIEW 1)
echo ===================================================================
echo.

set BASE_DIR=%~dp0

echo [1/8] Starting Eureka Discovery Server (Port 8761)...
start "EIR-EUREKA-SERVER (8761)" cmd /k "cd /d "%BASE_DIR%EIR-EUREKA-SERVER" && title Eureka Server - 8761 && color 0B && echo Starting EIR-EUREKA-SERVER on port 8761... && mvnw.cmd spring-boot:run"

echo Waiting 12 seconds for Eureka initialization...
timeout /t 12 /nobreak >nul

echo [2/8] Starting EIR-AUTH-SERVICE (Port 8001)...
start "EIR-AUTH-SERVICE (8001)" cmd /k "cd /d "%BASE_DIR%EIR-AUTH-SERVICE" && title Auth Service - 8001 && color 0E && echo Starting EIR-AUTH-SERVICE on port 8001... && mvnw.cmd spring-boot:run"

echo [3/8] Starting EIR-INCIDENT-SERVICE (Port 8002)...
start "EIR-INCIDENT-SERVICE (8002)" cmd /k "cd /d "%BASE_DIR%EIR-INCIDENT-SERVICE" && title Incident Service - 8002 && color 0C && echo Starting EIR-INCIDENT-SERVICE on port 8002... && mvnw.cmd spring-boot:run"

echo [4/8] Starting EIR-RESOURCE-SERVICE Instance 1 (Port 8003)...
start "EIR-RESOURCE-SERVICE-1 (8003)" cmd /k "cd /d "%BASE_DIR%EIR-RESOURCE-SERVICE-1" && title Resource Service 1 - 8003 && color 0A && echo Starting EIR-RESOURCE-SERVICE-1 on port 8003... && mvnw.cmd spring-boot:run"

echo [5/8] Starting EIR-RESOURCE-SERVICE Instance 2 (Port 8004 - Load Balanced)...
start "EIR-RESOURCE-SERVICE-2 (8004)" cmd /k "cd /d "%BASE_DIR%EIR-RESOURCE-SERVICE-2" && title Resource Service 2 - 8004 && color 0A && echo Starting EIR-RESOURCE-SERVICE-2 on port 8004... && mvnw.cmd spring-boot:run"

echo [6/8] Starting EIR-RESPONSE-SERVICE (Port 8005 - Feign Orchestrator)...
start "EIR-RESPONSE-SERVICE (8005)" cmd /k "cd /d "%BASE_DIR%EIR-RESPONSE-SERVICE" && title Response Dispatch Service - 8005 && color 0D && echo Starting EIR-RESPONSE-SERVICE on port 8005... && mvnw.cmd spring-boot:run"

echo Waiting 15 seconds for microservices to register with Eureka...
timeout /t 15 /nobreak >nul

echo [7/8] Starting EIR-API-GATEWAY (Port 8000)...
start "EIR-API-GATEWAY (8000)" cmd /k "cd /d "%BASE_DIR%EIR-API-GATEWAY" && title API Gateway - 8000 && color 0F && echo Starting EIR-API-GATEWAY on port 8000... && mvnw.cmd spring-boot:run"

echo [8/8] Starting React Emergency Command Frontend (Port 5173)...
start "React Emergency Dashboard (5173)" cmd /k "cd /d "%BASE_DIR%frontend" && title React Command Center - 5173 && color 09 && echo Starting React App on port 5173... && npm.cmd run dev"

echo.
echo ===================================================================
echo   ALL AEGIS MICROSERVICES & REACT FRONTEND LAUNCHED!
echo ===================================================================
echo   - React Command Center:   http://localhost:5173
echo   - Eureka Dashboard:       http://localhost:8761
echo   - API Gateway:            http://localhost:8000
echo   - Auth Swagger UI:        http://localhost:8001/swagger-ui.html
echo   - Incident Swagger UI:    http://localhost:8002/swagger-ui.html
echo   - Resource 1 Swagger UI:  http://localhost:8003/swagger-ui.html
echo   - Response Swagger UI:    http://localhost:8005/swagger-ui.html
echo ===================================================================
echo.

echo Opening Command Center and Eureka in browser...
timeout /t 5 /nobreak >nul
start http://localhost:5173
start http://localhost:8761

echo Done! Keep all service terminal windows open during your demonstration.
pause
