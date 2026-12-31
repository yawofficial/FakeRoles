@echo off
start "" /wait "%~dp0FakeRoles-Setup.exe" --remove
exit /b %errorlevel%
