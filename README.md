# FakeRoles

English · [Русский](README.ru.md)

Preview roles, nickname colors and the owner crown in Endcord. Changes are visible only on your computer. Other members keep their real roles and permissions.

An unofficial plugin by **yaw** for [Endcord](https://github.com/Endcord/Endcord). This project is independent of Discord and Endcord.

## Download v1.0.0

| Windows x64 | Requirements |
| --- | --- |
| [FakeRoles-Setup.exe](https://github.com/yawofficial/FakeRoles/releases/download/v1.0.0/FakeRoles-Setup.exe) | Standalone graphical installer with optional automatic recovery |
| [FakeRoles-Manual.zip](https://github.com/yawofficial/FakeRoles/releases/download/v1.0.0/FakeRoles-Manual.zip) | Python 3.14, no extra packages |

Both options modify `%APPDATA%\Endcord\dist\renderer.js` and save a backup first. The installer checks the structure of the client before writing. File installation and recovery were tested during development on Endcord 4.1.3 builds `3a44fe1` and `f25428e`. Future builds may need an updated installer.

## Install

Close Discord completely, including its system tray icon. Choose one method.

**Graphical installer** — Run FakeRoles-Setup.exe, wait for the compatibility check and click **Install FakeRoles**. If upgrading, click **Apply and repair**. The executable is unsigned. Check its SHA-256 against the [release notes](https://github.com/yawofficial/FakeRoles/releases/tag/v1.0.0).

**Manual installation** — Extract the entire ZIP, open PowerShell in the extracted folder and run the following command. The scripts register the plugin with Endcord, so keep the files together.

```powershell
python -B install.py --quiet
```

Restart Discord and enable FakeRoles in Endcord settings. ForceOwnerCrown is required. The installer is in English. Plugin controls use Russian when the client reports a Russian locale and English otherwise.

## Using FakeRoles

- Open a member’s server profile. Click **+** to find a role or **×** to remove one locally. Right-click **+** to set a nickname color or create a custom role.
- Right-click a member and select **Owner crown**. Select it again to remove the crown. Each server can have one local crown holder.
- Role order controls member groups, colors and icons. The highest role with an icon supplies the badge. Invisible users stay offline.
- Enable RoleColorEverywhere for additional name colors and PermissionsViewer to inspect permissions from visible server roles. Custom decorative roles grant no permissions.
- With HideEndcord active, the role controls follow the local permission preview and role hierarchy. Use the member or server context menu to reset changes.

## Recovery and removal

Optional **Restore after Endcord updates** creates a per-user Windows scheduled task. It checks every 15 minutes while you are signed in and restores the bundled plugin if it is missing from a compatible build. It does not download updates. Restart Discord after recovery. See `%LOCALAPPDATA%\FakeRoles\recovery.log` for the latest recovery result or error.

To disable recovery, clear the checkbox and click **Apply and repair**. Manual installation does not create a scheduled task. Repeat the manual command if an update removes the plugin.

Close Discord and select **Uninstall** in the installer, or run the command below from the extracted folder. Both methods disable scheduled recovery and preserve settings and backups.

```powershell
python -B install.py --remove --quiet
```

Backups are stored under `%APPDATA%\Endcord\backups\FakeRoles`. For manual rollback, save the current renderer separately and restore a backup from the same build as `renderer.js`.

## Build and test

From the repository root on Windows x64, use Python 3.14 and Node.js 22 or newer.

```powershell
python -m pip install -r requirements-build.txt
.\build.ps1
python -B verify.py
python -B verify.py --exe
```

The executable is written to `dist`. Tests read a compatible local renderer and write to temporary copies. To test a build transition, append the path to another clean renderer after `--exe`. Scheduler registration is mocked. The recovery handler runs directly.

## License

[GPL-3.0-or-later](LICENSE). Integrations target Endcord and [Vencord](https://github.com/Vendicated/Vencord). No client binaries or personal settings are bundled.
