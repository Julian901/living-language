@echo off
cd /d "%~dp0"
echo Remote-only client setup. Python 3.12 required.
py -3.12 scripts\install_generator.py --client-only
pause
