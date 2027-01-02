import sys
from compatibility import visibility, viewer_number, validate_core
import ctypes
import recovery
import start_menu
import hashlib
import json
import os
import re
import tempfile
from pathlib import Path

ROOT = Path(os.environ["APPDATA"]) / "Endcord"
TARGET = ROOT / "dist" / "renderer.js"
SOURCE = Path(__file__).with_name("FakeRoles.js")
FOOTER = re.compile(rb"/\*endcord-layout (\d+) (\d+) (\d+)\*/\n?$")
NAME = "FakeRoles"
VERSION = "1.2.3"


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def parse(data):
    footer = FOOTER.search(data)
    require(footer and re.match(rb"// Endcord [a-fA-F0-9]{7,40}\n",data), "Unsupported Endcord format.")
    header, start, locales = map(int, footer.groups())
    require(data.startswith(b"\n/*endcord-chunks ", header), "Invalid header")
    index_at = data.index(b"\n", header + 1) + 1
    index = json.loads(data[index_at:start])
    end = start
    for number, (offset, length) in enumerate(index["c"]):
        require(start + offset == end and length > 0, "Invalid offset")
        require(data.startswith(f"EndcordChunks.c{number}=".encode(), end), "Invalid chunk")
        end += length
    require(len(index["d"]) == len(index["c"]), "Invalid dependency table")
    require(end + 3 == locales and data.startswith(b"*/\n\n/*endcord-locales", end), "Invalid locale offset")
    return data[:header], data[header:index_at], index, data[start:end], data[end:footer.start()]


def sync_permissions(index, chunks, remove):
    number = viewer_number(index, chunks)
    require(number in index["d"][index["p"]["PermissionsViewer"][0]], "Unsupported PermissionsViewer")
    offset, length = index["c"][number]
    source = chunks[offset:offset + length]
    hooks = [
        (b'function Y({id:t},r){return D.GuildRoleStore.getSortedRoles(t).filter(l=>l.id===t||r.roles.includes(l.id))}',
         b'function frViewer(){return globalThis.Endcord?.Plugins?.plugins?.FakeRoles}function Y({id:t},r){let roles=D.GuildRoleStore.getSortedRoles(t);return frViewer()?.permissionRoles?.(t,r,roles)??roles.filter(l=>l.id===t||r.roles.includes(l.id))}'),
        (b'if(t.ownerId===r.userId)', b'if(frViewer()?.permissionOwner?.(t.id,r.userId)??(t.ownerId===r.userId))'),
        (b'return s.ownerId===r&&p.push', b'return (frViewer()?.permissionOwner?.(s.id,r)??(s.ownerId===r))&&p.push'),
        (b'let{permissionsSortOrder:s}=b.use', b'let fr=frViewer(),revision=f.React.useSyncExternalStore(fr?.permissionSubscribe??(()=>()=>{}),fr?.permissionVersion??(()=>0)),{permissionsSortOrder:s}=b.use'),
        (b'[i,p]},[s]);', b'[i,p]},[s,revision,t.id,t.ownerId,r.userId,r.roles]);'),
        (b'backgroundColor:w?.colorString??', b'backgroundColor:frViewer()?.permissionColor?.(w)??w?.colorString??')
    ]
    for plain, patched in hooks:
        source = source.replace(patched, plain)
        require(source.count(plain) == 1, "Unsupported PermissionsViewer source")
        if not remove:
            source = source.replace(plain, patched)
    index["c"][number][1] = len(source)
    for entry in index["c"][number + 1:]:
        entry[0] += len(source) - length
    return chunks[:offset] + source + chunks[offset + length:]


def rebuild(data, remove=False):
    head, marker, index, chunks, tail = parse(data)
    validate_core(head)
    anchor = f"FakeServer|{index['p']['FakeServer'][0]};".encode()
    require(head.count(anchor) == 1, "Unknown plugin registry")
    if NAME in index["p"]:
        number = index["p"][NAME][0]
        require(number == len(index["c"]) - 1, "Unexpected plugin order")
        offset, length = index["c"].pop()
        require(chunks[offset:].startswith(f"EndcordChunks.c{number}=function FakeRoles(".encode()), "Foreign plugin")
        entry = f"FakeRoles|{number}|fakeRoles|5;".encode()
        require(head.count(entry) == 1 and len(chunks) == offset + length, "Inconsistent plugin registry")
        head = head.replace(entry, b"")
        chunks = chunks[:offset]
        index["d"].pop()
        del index["p"][NAME]
    require(b"FakeRoles|" not in head, "Conflicting plugin")
    chunks = sync_permissions(index, chunks, remove)
    head = visibility(head, remove)
    if not remove:
        number = len(index["c"])
        source = SOURCE.read_text(encoding="utf-8-sig").strip().encode()
        require(source.startswith(b"function FakeRoles(") and b"*/" not in source, "Invalid source")
        chunk = f"EndcordChunks.c{number}=".encode() + source + b";\n"
        head = head.replace(anchor, anchor + f"FakeRoles|{number}|fakeRoles|5;".encode())
        index["p"][NAME] = [number, 5]
        index["c"].append([len(chunks), len(chunk)])
        index["d"].append([])
        chunks += chunk
    encoded = json.dumps(index, ensure_ascii=False, separators=(",", ":")).encode() + b"\n"
    start = len(head) + len(marker) + len(encoded)
    footer = f"/*endcord-layout {len(head)} {start} {start + len(chunks) + 3}*/\n".encode()
    result = head + marker + encoded + chunks + tail + footer
    parse(result)
    return result


def backups():
    return ROOT / "backups" / NAME


def installed(data):
    _, _, index, chunks, _ = parse(data)
    if NAME not in index["p"]:
        return None
    start, size = index["c"][index["p"][NAME][0]]
    source = chunks[start:start + size].split(b"=", 1)[1].strip()
    match = re.search(rb'name: "FakeRoles",\s*version: "(\d+\.\d+\.\d+)"', source)
    if match:
        return match[1].decode()
    if hashlib.sha256(source).hexdigest() == "0cb982209ecc3ed0d6794d9dfe7bd05e68c044fd5bcd77a5767a0a8dd21641b4":
        return "1.0.0"
    return "Legacy"


def restore(path):
    require(path.parent == backups() and not path.is_symlink(), "Invalid backup")
    data = path.read_bytes()
    require(path.name == hashlib.sha256(data).hexdigest() + ".js", "Backup checksum mismatch")
    return apply(False, replacement=data)


def apply(remove, expected=None, replacement=None, keep_backup=True):
    require(TARGET.is_file(), "Endcord not found in %APPDATA%\\Endcord.")
    for path in (ROOT, TARGET.parent, TARGET, ROOT / "backups", ROOT / "backups" / NAME):
        require(not path.is_symlink() and not path.is_junction(), "Unexpected link")
    require(not TARGET.with_name("update-state.json").exists(), "Endcord update pending")
    original = TARGET.read_bytes()
    require(expected is None or expected == original, 'Endcord changed')
    result = rebuild(original, remove) if replacement is None else replacement
    if result == original:
        return "Already up to date."
    if replacement is None:
        require(rebuild(result, remove) == result, "Repeat check failed")
    require(rebuild(result, True) == rebuild(original, True), "Other modules changed")
    if keep_backup or replacement is not None or remove:
        backup = ROOT / "backups" / "FakeRoles" / (hashlib.sha256(original).hexdigest() + ".js")
        backup.parent.mkdir(exist_ok=True, parents=True)
        require(not backup.is_symlink(), "Unexpected backup link")
        if not backup.exists():
            backup.write_bytes(original)
        require(backup.read_bytes() == original, "Backup failed")
    with tempfile.NamedTemporaryFile(dir=TARGET.parent, delete=False) as output:
        temporary = Path(output.name)
        output.write(result)
    try:
        require(temporary.read_bytes() == result and TARGET.read_bytes() == original, "Concurrent modification")
        require(not TARGET.with_name('update-state.json').exists(), 'Endcord update pending')
        require(expected is None or recovery.STATE.exists(), 'Recovery disabled')
        temporary.replace(TARGET)
        require(TARGET.read_bytes() == result, "Write failed")
    finally:
        temporary.unlink(missing_ok=True)
    if not keep_backup and not remove and replacement is None:
        return "Installed"
    return ("Plugin removed." if remove else "Plugin installed. Enable FakeRoles in Endcord settings.") + f"\n\nBackup\n{backup}"


def main():
    args = sys.argv[1:]
    if not args or args == ["--preview"]:
        from interface import show
        show(sys.modules[__name__], bool(args))
        return 0
    if args == ["--recover"]:
        try:
            recovery.recover(sys.modules[__name__])
            return 0
        except Exception as error:
            recovery.record(str(error))
            return 1
    quiet = "--quiet" in args
    if quiet:
        args.remove("--quiet")
    try:
        require(args in ([], ["--remove"]), "Use --remove or no arguments")
        if args:
            recovery.configure(False)
        message = apply(bool(args))
        start_menu.register(bool(args))
        status = 0
    except Exception as error:
        message = f"Operation failed.\n\n{error}"
        status = 1
    if not quiet:
        ctypes.windll.user32.MessageBoxW(None, message, "FakeRoles | yaw", 16 if status else 64)
    elif sys.stdout:
        print(message)
    return status


if __name__ == "__main__":
    sys.exit(main())
