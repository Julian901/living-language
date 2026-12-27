@echo off
cd /d "%~dp0"
echo Requires Python 3.12 and an NVIDIA GPU with 12 GB VRAM.
echo Downloads about 13 GB of models plus the free runtime dependencies.
py -3.12 scripts\install_generator.py
if errorlevel 1 echo Install Python 3.12 from https://www.python.org/downloads/ and try again.
pause
