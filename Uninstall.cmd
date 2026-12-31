@echo off
start "" /wait "%~dp0FakeRoles.exe" --remove
exit /b %errorlevel%

