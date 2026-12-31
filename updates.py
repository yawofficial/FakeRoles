import hashlib
import json
import re
import tempfile
from pathlib import Path
from urllib.request import Request, urlopen

REPO = "https://github.com/yawofficial/FakeRoles"
API = "https://api.github.com/repos/yawofficial/FakeRoles/releases/latest"
LIMIT = 100 * 1024 * 1024


def version(tag):
    if not re.fullmatch(r"v?\d+\.\d+\.\d+", tag):
        raise ValueError("Invalid stable version")
    return tuple(map(int, tag.removeprefix("v").split(".")))


def fetch(url, maximum):
    with urlopen(Request(url, headers={"User-Agent": "FakeRoles-Manager"}), timeout=12) as response:
        if not response.url.startswith("https://"):
            raise ValueError("HTTPS required")
        data = response.read(maximum + 1)
        if len(data) > maximum:
            raise ValueError("Download too large")
        return data


def latest():
    release = json.loads(fetch(API, 1024 * 1024))
    tag = release["tag_name"]
    version(tag)
    if release["draft"] or release["prerelease"]:
        raise ValueError("Not a stable release")
    asset = next((item for item in release["assets"] if item["name"] == "FakeRoles.exe"), None)
    return tag, asset


def download(tag, asset, target):
    version(tag)
    url = f"{REPO}/releases/download/{tag}/FakeRoles.exe"
    size = asset.get("size")
    if asset.get("browser_download_url") != url or not isinstance(size, int) or not 0 < size <= LIMIT:
        raise ValueError("Invalid release asset")
    data = fetch(url, size)
    if len(data) != size or not data.startswith(b"MZ") or asset.get("digest") != "sha256:" + hashlib.sha256(data).hexdigest():
        raise ValueError("SHA-256 verification failed")
    with tempfile.TemporaryDirectory(dir=target.parent) as folder:
        temp = Path(folder) / "FakeRoles.exe"
        temp.write_bytes(data)
        temp.replace(target)
