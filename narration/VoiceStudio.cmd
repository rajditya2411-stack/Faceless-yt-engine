@echo off
cd /d "%~dp0.."
start "" "%USERPROFILE%\.faceless-shorts\venv\Scripts\pythonw.exe" -B -m narration.app
