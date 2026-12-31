import ctypes
import json
import os
import sys
import tkinter as tk
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

import recovery
import updates

BG, PANEL, TEXT, MUTED, PURPLE, GREEN = "#11131d", "#1d2130", "#f7f7ff", "#bbc1d6", "#bdaaff", "#88e4cd"
CONFIG = recovery.HOME / "manager.json"


def show(engine, preview=False):
    root = tk.Tk()
    root.title("FakeRoles  /  yaw")
    root.iconbitmap(str(Path(__file__).with_name("crown.ico")))
    root.configure(bg=BG)
    root.resizable(False, False)
    pool = ThreadPoolExecutor(max_workers=1)
    animation = ctypes.c_int()
    ctypes.windll.user32.SystemParametersInfoW(0x1042, 0, ctypes.byref(animation), 0)
    try:
        config = json.loads(CONFIG.read_text()) if CONFIG.exists() else {}
        if not isinstance(config, dict):
            raise ValueError("Invalid preferences")
    except (OSError, ValueError) as error:
        messagebox.showwarning("FakeRoles", str(error))
        config = {}
    ru = tk.BooleanVar(value=config.get("ru", ctypes.windll.kernel32.GetUserDefaultUILanguage() & 1023 == 25))
    auto = tk.BooleanVar(value=recovery.STATE.exists())
    backup = tk.BooleanVar(value=config.get("backup", True))
    check = tk.BooleanVar(value=config.get("check", False))
    release = None
    busy = False
    style = ttk.Style()
    style.theme_use("clam")
    style.configure("Horizontal.TProgressbar", background=PURPLE, troughcolor=PANEL, bordercolor=PANEL, lightcolor=PURPLE, darkcolor=PURPLE, borderwidth=0, thickness=3)
    main = tk.Frame(root, bg=BG, padx=26, pady=20)
    main.pack()

    def tr(en, russian):
        return russian if ru.get() else en

    def save():
        recovery.validate()
        recovery.HOME.mkdir(exist_ok=True, parents=True)
        if CONFIG.is_symlink():
            raise ValueError("Invalid settings path")
        CONFIG.write_text(json.dumps(dict(ru=ru.get(), backup=backup.get(), check=check.get())))

    def label(parent, text, size=10, color=TEXT, bold=False):
        return tk.Label(parent, text=text, bg=parent["bg"], fg=color, justify="left", anchor="w",
                        font=("Segoe UI",size,"bold" if bold else "normal"))

    def button(parent, text, action, primary=False):
        base, hover = (PURPLE,"#d4caff") if primary else (PANEL,"#33394e")
        item = tk.Button(parent,text=text,command=action,bg=base,fg=BG if primary else TEXT,
                         activebackground=GREEN,activeforeground=BG,disabledforeground="#747f99",
                         font=("Segoe UI",10,"bold"),padx=12,pady=7,relief="flat",bd=0,
                         cursor="hand2",highlightthickness=1,highlightbackground=BG,highlightcolor=GREEN)
        timer = None
        def fade(target):
            nonlocal timer
            if timer:
                item.after_cancel(timer)
            start = item["bg"]
            def frame(step):
                nonlocal timer
                item.config(bg="#"+"".join(f"{round(int(start[i:i+2],16)*(1-step/6)+int(target[i:i+2],16)*step/6):02x}" for i in (1,3,5)))
                timer = item.after(16,frame,step+1) if step < 6 else None
            frame(1 if animation.value else 6)
        item.bind("<Enter>",lambda _:fade(hover))
        item.bind("<Leave>",lambda _:fade(base))
        return item

    def run(job, done, title):
        nonlocal busy
        if busy:
            return
        busy = True
        root.attributes("-disabled", True)
        status.config(text=title,fg=PURPLE)
        progress.config(mode="indeterminate")
        progress.start(12)
        future = pool.submit(job)
        def poll():
            nonlocal busy
            if not future.done():
                root.after(70,poll)
                return
            progress.stop()
            progress.config(mode="determinate", value=0)
            busy = False
            root.attributes("-disabled", False)
            root.focus_force()
            try:
                done(future.result())
            except Exception as error:
                status.config(text=str(error)[:200],fg="#ffacac")
            if preview and not busy:
                root.after(400,root.destroy)
        poll()

    def inspect():
        if not engine.TARGET.is_file():
            raise ValueError(tr("Endcord not found in %APPDATA%","Endcord не найден в %APPDATA%"))
        data = engine.TARGET.read_bytes()
        engine.rebuild(data)
        return data.splitlines()[1].decode().split()[-1],data.splitlines()[0].decode()[11:],engine.installed(data)

    def refresh(message=""):
        def ready(result):
            number, build, current = result
            client.config(text=f"{number}   /   {build}",fg=GREEN)
            installed.config(text=tr("Legacy","Старая сборка") if current == "Legacy" else current or tr("Not installed","Не установлен"))
            if current and current != "Legacy" and updates.version(current) > updates.version(engine.VERSION):
                status.config(text=tr("A newer plugin is installed. Use its manager.","Установлена более новая версия. Откройте её менеджер."))
                remove.config(state="normal")
                return
            primary.config(state="normal", text=tr("Install FakeRoles","Установить FakeRoles") if not current else
                           tr("Apply settings","Применить настройки") if current == engine.VERSION else tr("Update to ","Обновить до ")+engine.VERSION)
            repair.config(state="normal" if current else "disabled")
            remove.config(state="normal" if current or recovery.STATE.exists() else "disabled")
            status.config(text=message or tr("Close Discord before making changes.","Перед изменениями закройте Discord."),fg=MUTED)
            if check.get() and release is None and not message:
                lookup()
        run(inspect,ready,tr("Checking compatibility…","Проверка совместимости…"))

    def apply(delete=False, restore=None):
        if delete or restore:
            prompt = tr("Uninstall FakeRoles and disable recovery?","Удалить FakeRoles и отключить восстановление?") if delete else tr("Restore this backup and disable automatic recovery?","Вернуть эту копию и отключить автовосстановление?")
            if not messagebox.askyesno("FakeRoles",prompt):
                return
        enabled, keep = auto.get(), backup.get()
        def execute():
            if delete or restore:
                recovery.configure(False)
            if restore:
                engine.restore(restore)
            else:
                engine.apply(delete,keep_backup=keep)
            try:
                if not delete and not restore:
                    recovery.configure(enabled)
            except Exception as error:
                raise RuntimeError(tr("Files updated. Recovery settings failed. ","Файлы обновлены. Ошибка настройки восстановления. ")+str(error)) from error
        def finished(_):
            auto.set(recovery.STATE.exists())
            save()
            refresh(tr("Done. Restart Discord to apply changes.","Готово. Перезапустите Discord."))
        run(execute,finished,tr("Updating files…","Обновление файлов…"))

    def backups():
        files = sorted(engine.backups().glob("*.js"),key=lambda path:path.stat().st_mtime,reverse=True)
        if not files:
            messagebox.showinfo("FakeRoles",tr("No backups yet.","Резервных копий пока нет."))
            return
        dialog = tk.Toplevel(root,bg=BG)
        dialog.title(tr("Backups","Резервные копии"))
        dialog.transient(root)
        dialog.grab_set()
        listing = tk.Listbox(dialog,bg=PANEL,fg=TEXT,selectbackground=PURPLE,selectforeground=BG,
                             width=56,height=10,font=("Consolas",11),bd=0)
        listing.pack(padx=16,pady=16)
        for path in files:
            stamp = datetime.fromtimestamp(path.stat().st_mtime)
            with path.open("rb") as stream:
                build = stream.read(40).split(b"\n")[0].decode(errors="replace")
            listing.insert("end",f" {stamp:%Y-%m-%d  %H:%M}   {build}   {path.stem[:9]}")
        listing.selection_set(0)
        listing.focus_set()
        def select():
            if listing.curselection():
                path=files[listing.curselection()[0]]
                dialog.destroy()
                apply(restore=path)
        button(dialog,tr("Open folder","Открыть папку"),lambda:os.startfile(engine.backups())).pack(side="left",padx=16,pady=12)
        button(dialog,tr("Restore selected","Восстановить"),select,True).pack(side="right",padx=16,pady=12)

    def lookup():
        def found(result):
            nonlocal release
            release = result
            display_release()
            status.config(text=tr("GitHub checked.","Проверка GitHub завершена."),fg=GREEN)
        run(updates.latest,found,tr("Checking GitHub…","Проверка GitHub…"))

    def display_release():
        if not release:
            return
        tag, asset = release
        latest.config(text=tag)
        newer = updates.version(tag)>updates.version(engine.VERSION)
        def download():
            if not asset:
                webbrowser.open(updates.REPO+"/releases/latest")
                return
            name = filedialog.asksaveasfilename(initialfile="FakeRoles.exe",defaultextension=".exe",filetypes=[("Windows","*.exe")])
            if not name or Path(name).resolve()==Path(sys.executable).resolve():
                return
            run(lambda:updates.download(tag,asset,Path(name)),lambda _:status.config(text=tr("Verified. Run the new EXE to update.","Проверено. Запустите новый EXE для обновления."),fg=GREEN),tr("Downloading…","Загрузка…"))
        if newer:
            search.config(text=tr("Download","Скачать"),command=download)

    def switch():
        ru.set(not ru.get())
        save()
        draw()

    def draw():
        nonlocal status,progress,client,installed,primary,repair,remove,search,latest
        for child in main.winfo_children():
            child.destroy()
        header=tk.Frame(main,bg=BG)
        header.pack(fill="x")
        icon=tk.Canvas(header,width=46,height=46,bg=BG,highlightthickness=0)
        icon.pack(side="left",padx=(0,8))
        icon.create_polygon(3,12,15,20,23,6,31,20,43,12,38,33,8,33,fill=PURPLE)
        icon.create_line(9,37,37,37,fill=GREEN,width=3)
        label(header,"FakeRoles",21,TEXT,True).pack(side="left")
        label(header,"  v"+engine.VERSION+"   /   yaw",10,MUTED).pack(side="left",pady=(9,0))
        button(header,"EN" if ru.get() else "RU",switch).pack(side="right")
        card=tk.Frame(main,bg=PANEL,padx=15,pady=10)
        card.pack(fill="x",pady=(15,10))
        rows=[]
        for i,name in enumerate(["Endcord",tr("Installed","Установлено"),tr("Latest on GitHub","Релиз GitHub")]):
            label(card,name,10,MUTED).grid(row=i,column=0,sticky="w",pady=4)
            value=label(card,"—",10,TEXT,True)
            value.grid(row=i,column=1,sticky="e",padx=10)
            rows.append(value)
        client,installed,latest=rows
        card.columnconfigure(1,weight=1)
        search=button(card,tr("Check","Проверить"),lookup)
        search.grid(row=2,column=2)
        display_release()
        for var,name in [(auto,tr("Restore after Endcord updates","Восстанавливать после обновлений Endcord")),
                         (backup,tr("Back up before installation and repair","Копия перед установкой и восстановлением")),
                         (check,tr("Check GitHub when the manager opens","Проверять GitHub при запуске менеджера"))]:
            tk.Checkbutton(main,text=" "+name,variable=var,bg=BG,fg=TEXT,selectcolor=PANEL,
                           activebackground=BG,activeforeground=PURPLE,font=("Segoe UI",10),
                           cursor="hand2",command=save if var!=auto else None).pack(anchor="w",pady=2)
        label(main,tr("Recovery runs every 15 minutes while signed in.","Восстановление каждые 15 минут во время сеанса."),9,MUTED).pack(anchor="w")
        status=label(main,"",10,MUTED)
        status.config(width=54,wraplength=415)
        status.pack(fill="x",pady=(12,6))
        progress=ttk.Progressbar(main,mode="determinate")
        progress.pack(fill="x",pady=(0,9))
        primary=button(main,tr("Install","Установить"),apply,True)
        primary.config(state="disabled")
        primary.pack(fill="x",ipady=3)
        bar=tk.Frame(main,bg=BG)
        bar.pack(fill="x",pady=(8,0))
        repair=button(bar,tr("Repair","Починить"),apply)
        remove=button(bar,tr("Uninstall","Удалить"),lambda:apply(True))
        repair.config(state="disabled")
        remove.config(state="normal" if recovery.STATE.exists() else "disabled")
        for item in [repair,button(bar,tr("Backups","Копии"),backups),remove,button(bar,"GitHub",lambda:webbrowser.open(updates.REPO))]:
            item.pack(side="left",expand=True,fill="x",padx=2)
        refresh()

    status=progress=client=installed=primary=repair=remove=search=latest=None
    draw()
    root.mainloop()
    pool.shutdown()
