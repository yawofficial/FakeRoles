$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
python -m PyInstaller --clean --noconfirm --onefile --windowed --noupx --name FakeRoles --icon crown.ico --add-data "design.png:." --add-data "crown.ico:." --add-data "FakeRoles.js:." install.py
exit $LASTEXITCODE
