import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import uuid
from datetime import datetime

HOME = Path(os.environ["LOCALAPPDATA"]) / "FakeRoles"
STATE = HOME / "recovery.id"
WORKER = HOME / "FakeRoles-Recovery.exe"
LOG = HOME / "recovery.log"
STAMP = HOME / "renderer.stamp"


def task(*args):
    subprocess.run([str(Path(os.environ["SystemRoot"]) / "System32/schtasks.exe"), *args],
                   check=True, creationflags=subprocess.CREATE_NO_WINDOW, capture_output=True, timeout=30)


def validate():
    for path in (HOME, STATE, WORKER, LOG, STAMP):
        if path.is_symlink() or path.is_junction():
            raise ValueError("Unexpected link in recovery folder")


def identifier():
    return "FakeRoles-Recovery-" + uuid.UUID(STATE.read_text().strip()).hex


def configure(enabled):
    validate()
    if not enabled:
        if STATE.exists():
            name = identifier()
            STATE.unlink()
            try:
                task("/Delete", "/TN", name, "/F")
            except Exception:
                STATE.write_text(name.split("-")[-1])
                raise
            STAMP.unlink(missing_ok=True)
            WORKER.unlink(missing_ok=True)
        return
    if not getattr(sys, "frozen", False):
        raise ValueError("Automatic recovery requires the bundled EXE")
    HOME.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=HOME) as folder:
        copy = Path(folder) / WORKER.name
        shutil.copyfile(sys.executable, copy)
        if copy.read_bytes() != Path(sys.executable).read_bytes():
            raise OSError("Failed to copy installer")
        copy.replace(WORKER)
    STAMP.unlink(missing_ok=True)
    if not STATE.exists():
        STATE.write_text(uuid.uuid4().hex)
        try:
            task("/Create", "/TN", identifier(), "/SC", "MINUTE", "/MO", "15",
                 "/TR", f'"{WORKER}" --recover', "/RL", "LIMITED", "/IT")
        except Exception:
            STATE.unlink(missing_ok=True)
            WORKER.unlink(missing_ok=True)
            raise


def recover(engine):
    validate()
    if not STATE.exists() or not engine.TARGET.is_file():
        return
    identifier()
    if engine.TARGET.with_name("update-state.json").exists():
        return
    data = engine.TARGET.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    if STAMP.exists() and STAMP.read_text() == digest:
        return
    if engine.NAME in engine.parse(data)[2]["p"]:
        STAMP.write_text(digest)
        return
    if not STATE.exists():
        return
    engine.apply(False, expected=data)
    STAMP.write_text(hashlib.sha256(engine.TARGET.read_bytes()).hexdigest())
    record("FakeRoles restored. Restart Discord.")


def record(message):
    validate()
    HOME.mkdir(parents=True, exist_ok=True)
    LOG.write_text(f"{datetime.now():%Y-%m-%d %H:%M}  {message}", encoding="utf8")
