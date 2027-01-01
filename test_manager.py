import hashlib
import unittest
from unittest.mock import patch
from pathlib import Path
import tempfile
import install
import updates

class ManagerTests(unittest.TestCase):
    def test_versions(self):
        self.assertGreater(updates.version("v1.10.0"),updates.version("v1.2.0"))
        with self.assertRaises(ValueError):
            updates.version("v1.2.0-rc.1")

    def test_download(self):
        data=b"MZtest"
        asset=dict(name="FakeRoles.exe",size=len(data),digest="sha256:"+hashlib.sha256(data).hexdigest(),
                   browser_download_url=updates.REPO+"/releases/download/v1.2.0/FakeRoles.exe")
        with tempfile.TemporaryDirectory() as folder, patch.object(updates,"fetch",return_value=data):
            target=Path(folder)/"FakeRoles.exe"
            updates.download("v1.2.0",asset,target)
            self.assertEqual(target.read_bytes(),data)
            for key in ["digest","browser_download_url","size"]:
                with self.assertRaises(ValueError):
                    updates.download("v1.2.0",{**asset,key:"invalid"},target)
            self.assertEqual(target.read_bytes(),data)

    def test_restore(self):
        clean=install.rebuild(install.TARGET.read_bytes(),True)
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder)
            target=root/"renderer.js"
            target.write_bytes(clean)
            with patch.object(install,"ROOT",root),patch.object(install,"TARGET",target):
                install.apply(False)
                self.assertEqual(install.installed(target.read_bytes()),"1.2.0")
                backup=next(install.backups().glob("*.js"))
                install.restore(backup)
                self.assertEqual(target.read_bytes(),clean)
                backup.write_bytes(b"bad")
                with self.assertRaises(ValueError):
                    install.restore(backup)
                self.assertEqual(target.read_bytes(),clean)
