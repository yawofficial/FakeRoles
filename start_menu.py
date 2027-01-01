import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

import recovery


def register(remove=False):
    if not getattr(sys,"frozen",False):
        return
    recovery.validate()
    manager = recovery.HOME / "FakeRoles.exe"
    link = Path(os.environ["APPDATA"]) / "Microsoft/Windows/Start Menu/Programs/FakeRoles.lnk"
    if link.is_symlink() or manager.is_symlink():
        raise ValueError("Unexpected Start menu link")
    if remove and not link.exists():
        return
    if not remove:
        recovery.HOME.mkdir(parents=True,exist_ok=True)
        link.parent.mkdir(parents=True,exist_ok=True)
        if Path(sys.executable).resolve() != manager.resolve():
            with tempfile.TemporaryDirectory(dir=recovery.HOME) as folder:
                staged = Path(folder) / manager.name
                shutil.copyfile(sys.executable,staged)
                staged.replace(manager)
    script = """
$ErrorActionPreference = 'Stop'
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($env:FR_LINK)
if ((Test-Path -LiteralPath $env:FR_LINK) -and $link.TargetPath -ne $env:FR_MANAGER) { throw 'Shortcut conflict' }
if ($env:FR_REMOVE -eq '1') {
    Remove-Item -LiteralPath $env:FR_LINK
} else {
    $link.TargetPath = $env:FR_MANAGER
    $link.WorkingDirectory = Split-Path -Parent $env:FR_MANAGER
    $link.Description = 'FakeRoles'
    $link.Save()
}
"""
    shell = Path(os.environ["SystemRoot"]) / "System32/WindowsPowerShell/v1.0/powershell.exe"
    subprocess.run([str(shell),"-NoProfile","-NonInteractive","-Command",script],
                   env=dict(os.environ,FR_LINK=str(link),FR_MANAGER=str(manager),FR_REMOVE=str(int(remove))),
                   creationflags=subprocess.CREATE_NO_WINDOW,check=True,timeout=30,capture_output=True)
    if remove and Path(sys.executable).resolve() != manager.resolve():
        manager.unlink(missing_ok=True)
