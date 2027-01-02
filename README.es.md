# FakeRoles 1.2.3 · Windows x64

[English](README.md) · [Türkçe](README.tr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

**[Descargar FakeRoles.exe](https://github.com/yawofficial/FakeRoles/releases/download/v1.2.3/FakeRoles.exe)**

**Novedad de la v1.2.3.** El submenú FakeRoles del menú contextual de un miembro aparece solo si hay cambios locales que se pueden restablecer. **Corona del propietario** sigue siendo una opción independiente.

SHA-256 · `4ba50b77b6138c172c335f0d96dcb8df8404a3409b111eed0f0608abf249c0af`

Plugin no oficial de **yaw** para Endcord. Los roles, los colores y la corona solo cambian en tu equipo. Los permisos reales se mantienen.

## Instalación e idioma

Cierra Discord también en la bandeja del sistema. Ejecuta el EXE sin firma y elige **Instalar FakeRoles** o actualiza la versión anterior. Reinicia Discord y activa FakeRoles y ForceOwnerCrown en Endcord. El EXE funciona sin Python ni Node.js.

Pulsa el código de idioma de la barra superior. El gestor recuerda si eliges inglés, turco, ruso, español o francés. En Discord, la descripción del plugin, el selector y el editor de roles, los menús, las ayudas y los mensajes de error usan el idioma de Endcord. Los nombres de los roles no cambian. La ventana aparece en la barra de tareas y en Alt+Tab. Tras instalar, busca FakeRoles en Inicio.

## Uso

- En el perfil del servidor, pulsa **+** para añadir un rol o **×** para quitarlo. Haz clic derecho en **+** para editar colores y roles personalizados o sobre un miembro para poner o quitar la corona. Solo hay una corona por servidor.
- La jerarquía determina grupos y colores. Se usa el icono del rol más alto que tenga uno. Los usuarios invisibles siguen desconectados.
- RoleColorEverywhere aplica colores a los nombres. PermissionsViewer muestra permisos. Con HideEndcord, los controles respetan los permisos locales y la jerarquía. Restablece los cambios en el menú del miembro o del servidor.
- **Buscar** consulta la última versión estable en GitHub. Se verifica el SHA-256 de la descarga. Ejecuta el nuevo EXE para actualizar.
- **Reparar** vuelve a aplicar el plugin. Restaurar una copia compatible desde **Copias** desactiva la recuperación automática. La tarea opcional de Windows comprueba Endcord cada 15 minutos sin descargar actualizaciones. Aplica los ajustes y reinicia Discord.
- Con Discord cerrado, **Desinstalar** elimina el plugin, la tarea y el acceso directo. Se conservan los ajustes y las copias. Si lo abriste desde Inicio, el EXE en uso permanece en la carpeta.

- Endcord · `%APPDATA%\Endcord\dist\renderer.js`
- FakeRoles · `%LOCALAPPDATA%\FakeRoles\FakeRoles.exe`
- Backup · `%APPDATA%\Endcord\backups\FakeRoles`

## Compilación y pruebas

Python 3.14 · Node.js 22+ · Windows x64

```powershell
python -m pip install -r requirements-build.txt
.\build.ps1
python -B verify.py
python -B verify.py --exe
python -B -m unittest test_manager test_menu
```

Las pruebas usan copias temporales de un archivo local compatible y simulan el registro de la tarea.

[GPL-3.0-or-later](LICENSE)
