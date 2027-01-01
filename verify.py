import os
import subprocess
import sys
import tempfile
from pathlib import Path
import install
import uuid
import recovery
from unittest.mock import patch

def check(condition, message):
    if not condition:
        raise AssertionError(message)

def test_scheduler(folder):
    home = Path(folder) / "FakeRoles"
    with patch.multiple(recovery, HOME=home, STATE=home/"recovery.id", STAMP=home/"renderer.stamp",
                        LOG=home/"recovery.log", WORKER=home/"FakeRoles-Recovery.exe"), patch.object(sys, "frozen", True, create=True), patch.object(recovery,"task") as task:
        recovery.configure(True)
        check(task.call_args.args[0]=="/Create" and "/IT" in task.call_args.args,"Task creation")
        recovery.configure(True)
        check(task.call_count==1,"Duplicate task")
        recovery.configure(False)
        check(task.call_args.args[0]=="/Delete" and not recovery.STATE.exists(),"Task deletion")
        task.side_effect=OSError("Scheduler unavailable")
        try:
            recovery.configure(True)
        except OSError:
            check(not recovery.STATE.exists() and not recovery.WORKER.exists(),"Scheduler failure cleanup")
        else:
            raise AssertionError("Scheduler failure ignored")


def run():
    original = install.TARGET.read_bytes()
    clean = install.rebuild(original, True)
    expected = install.rebuild(clean)
    with tempfile.TemporaryDirectory() as folder:
        env = dict(os.environ, APPDATA=folder, LOCALAPPDATA=folder, PYTHONDONTWRITEBYTECODE="1")
        target = Path(folder) / "Endcord/dist/renderer.js"
        target.parent.mkdir(parents=True)
        target.write_bytes(clean)
        test_scheduler(folder)
        subprocess.run(["node","--check","FakeRoles.js"],check=True)
        for suite in ("regression","self","hidden","audit"):
            subprocess.run(["node",f"tests/{suite}.cjs"],env=env,check=True)
        command = [str(Path("dist/FakeRoles.exe").resolve())] if "--exe" in sys.argv else [sys.executable,"install.py"]
        def invoke(*args, fail=False):
            result = subprocess.run([*command,*args,"--quiet"],env=env,timeout=60)
            check(result.returncode == int(fail), f"Unexpected exit {result.returncode}")
        invoke()
        check(target.read_bytes()==expected,"Install mismatch")
        check(any(p.read_bytes()==clean for p in (target.parents[1]/"backups/FakeRoles").glob("*.js")),"Backup mismatch")
        shortcut = Path(folder)/"Microsoft/Windows/Start Menu/Programs/FakeRoles.lnk"
        if "--exe" in sys.argv:
            check(shortcut.is_file() and (Path(folder)/"FakeRoles/FakeRoles.exe").read_bytes()==Path(command[0]).read_bytes(),"Start menu")
        invoke()
        check(target.read_bytes()==expected,"Repeat mismatch")
        invoke("--remove")
        invoke("--remove")
        check(not shortcut.exists(),"Shortcut removal")
        check(target.read_bytes()==clean,"Uninstall mismatch")
        target.write_bytes(original)
        invoke()
        check(target.read_bytes()==expected,"Upgrade mismatch")
        pending=target.with_name("update-state.json")
        pending.write_text("{}")
        invoke("--remove",fail=True)
        check(target.read_bytes()==expected,"Pending update modified")
        pending.unlink()
        for invalid in [clean[:256],clean.replace(b"// Endcord ",b"// Invalid ",1)]:
            target.write_bytes(invalid)
            invoke(fail=True)
            check(target.read_bytes()==invalid,"Invalid file modified")
        home = Path(folder)/"FakeRoles"
        state = home/"recovery.id"
        def recover(fail=False):
            result = subprocess.run([*command,"--recover"],env=env,timeout=60)
            check(result.returncode == int(fail),"Recovery result")
        target.write_bytes(clean)
        recover()
        check(target.read_bytes()==clean,"Recovery without consent")
        state.write_text(uuid.uuid4().hex)
        pending.write_text("{}")
        recover()
        check(target.read_bytes()==clean,"Recovery during update")
        pending.unlink()
        for source in [clean,*[Path(a).read_bytes() for a in sys.argv[1:] if a!="--exe"]]:
            base=install.rebuild(source,True)
            check(base==source,"Input is not a clean build")
            target.write_bytes(base)
            recover()
            data=target.read_bytes()
            check(data==install.rebuild(base),"Recovery failed")
            check(install.rebuild(data,True)==base,"Round trip")
            before=target.stat().st_mtime_ns
            recover()
            check(target.stat().st_mtime_ns==before,"Unnecessary write")
            head,_,index,chunks,_=install.parse(data)
            for part in [head,chunks]:
                subprocess.run(["node","--check"],input=part,check=True)
            print("Recovery passed",source.splitlines()[0])
        broken=clean.replace(b"vc-message-decorations-wrapper",b"vc-message-decorations-unknown")
        target.write_bytes(broken)
        recover(True)
        check(target.read_bytes()==broken,"Incompatible build overwritten")
        state.unlink()
        target.unlink()
        invoke(fail=True)
        check(not target.exists(),"Missing file created")
    check(install.TARGET.read_bytes()==original,"Live file changed")
    print("Installer checks passed. Original unchanged.")

if __name__ == "__main__":
    run()
