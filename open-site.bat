@echo off
cd /d "%~dp0"
if exist "%windir%\System32\WindowsPowerShell\v1.0\powershell.exe" (
  start "" powershell.exe -NoExit -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
) else (
  start "" "index.html"
  echo PowerShell nao encontrado. Abrindo index.html diretamente.
)
