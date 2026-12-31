$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
python -m PyInstaller --clean --noconfirm --onefile --windowed --noupx --name FakeRoles-Setup --add-data "FakeRoles.js:." install.py
exit $LASTEXITCODE
