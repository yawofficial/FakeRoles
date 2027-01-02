# FakeRoles 1.2.3 · Windows x64

[English](README.md) · [Türkçe](README.tr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Français](README.fr.md)

**[Télécharger FakeRoles.exe](https://github.com/yawofficial/FakeRoles/releases/download/v1.2.3/FakeRoles.exe)**

**Nouveauté de la v1.2.3.** Le sous-menu FakeRoles du menu contextuel d’un membre s’affiche uniquement si des changements locaux peuvent être réinitialisés. **Couronne du propriétaire** reste une option séparée.

SHA-256 · `4ba50b77b6138c172c335f0d96dcb8df8404a3409b111eed0f0608abf249c0af`

Plugin non officiel de **yaw** pour Endcord. Les rôles, les couleurs et la couronne ne changent que sur votre ordinateur. Les permissions réelles restent intactes.

## Installation et langue

Quittez Discord, y compris dans la zone de notification. Lancez le fichier EXE non signé, puis choisissez **Installer FakeRoles** ou mettez à jour la version existante. Redémarrez Discord et activez FakeRoles et ForceOwnerCrown dans Endcord. Le fichier fonctionne sans Python ni Node.js.

Cliquez sur le code de langue en haut de la fenêtre. Le gestionnaire mémorise votre choix parmi l’anglais, le turc, le russe, l’espagnol et le français. Dans Discord, la description du plugin, le sélecteur et l’éditeur de rôles, les menus, les infobulles et les messages d’erreur suivent la langue d’Endcord. Les noms des rôles restent inchangés. La fenêtre apparaît dans la barre des tâches et dans Alt+Tab. Après installation, recherchez FakeRoles dans le menu Démarrer.

## Utilisation

- Dans un profil de serveur, cliquez sur **+** pour ajouter un rôle ou sur **×** pour le retirer. Faites un clic droit sur **+** pour les couleurs et les rôles personnalisés ou sur un membre pour attribuer ou retirer la couronne. Une seule couronne est visible par serveur.
- La hiérarchie détermine les groupes et les couleurs. L’icône provient du rôle le plus élevé qui en possède une. Les membres invisibles restent hors ligne.
- RoleColorEverywhere colore les noms. PermissionsViewer affiche les permissions. Avec HideEndcord, les commandes suivent les permissions locales et la hiérarchie. Réinitialisez les changements dans le menu du membre ou du serveur.
- **Vérifier** recherche la dernière version stable sur GitHub. Le gestionnaire vérifie le SHA-256 du téléchargement. Lancez le nouvel EXE pour effectuer la mise à jour.
- **Réparer** réapplique le plugin. Restaurer une copie compatible depuis **Sauvegardes** désactive la récupération automatique. La tâche Windows facultative vérifie Endcord toutes les 15 minutes sans télécharger de mise à jour. Appliquez les réglages et redémarrez Discord.
- Fermez Discord puis cliquez sur **Désinstaller** pour supprimer le plugin, la tâche et le raccourci. Les réglages et les sauvegardes sont conservés. Si vous avez utilisé le menu Démarrer, le fichier EXE en cours d’utilisation reste dans le dossier.

- Endcord · `%APPDATA%\Endcord\dist\renderer.js`
- FakeRoles · `%LOCALAPPDATA%\FakeRoles\FakeRoles.exe`
- Backup · `%APPDATA%\Endcord\backups\FakeRoles`

## Compilation et tests

Python 3.14 · Node.js 22+ · Windows x64

```powershell
python -m pip install -r requirements-build.txt
.\build.ps1
python -B verify.py
python -B verify.py --exe
python -B -m unittest test_manager test_menu
```

Les tests utilisent des copies temporaires d’un fichier local compatible et simulent l’enregistrement de la tâche.

[GPL-3.0-or-later](LICENSE)
