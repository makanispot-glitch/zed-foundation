@echo off
chcp 65001 >nul
title Zed dashboard
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b 1)
if not exist node_modules\.package-lock.json (echo First run: installing, this takes a minute... & call npm install || (pause & exit /b 1))
node admin\server.mjs --open
if errorlevel 1 pause
