@echo off
cd /d "%~dp0"
set "GAME_NODE=node"
if exist "runtime\node.exe" set "GAME_NODE=%~dp0runtime\node.exe"
echo Living Language - GPU server
echo Control panel: http://127.0.0.1:4180
echo Keep this program running to offer generation to your players.
"%GAME_NODE%" generator-service.mjs
pause
