import ctypes
import json
import os
import sys
import tkinter as tk
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path
from tkinter import filedialog, messagebox

import languages
import glass
import recovery
import start_menu
import updates

BG, PANEL, TEXT, MUTED, PURPLE, GREEN = "#060608", "#1e1f25", "#f6f6f8", "#adafb9", "#eeeeef", "#84ebbf"
CONFIG = recovery.HOME / "manager.json"


def show(engine, preview=False):
    root = tk.Tk()
    root.withdraw()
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
    default = {25:"ru",31:"tr",10:"es",12:"fr"}.get(ctypes.windll.kernel32.GetUserDefaultUILanguage() & 1023,"en")
    if "ru" in config:
        default = "ru" if config["ru"] else "en"
    code = config.get("language",default)
    language = tk.StringVar(value=code if isinstance(code,str) and code in languages.NAMES else "en")
    auto = tk.BooleanVar(value=recovery.STATE.exists())
    backup = tk.BooleanVar(value=config.get("backup", True))
    check = tk.BooleanVar(value=config.get("check", False))
    release = None
    busy = False
    def tr(en, russian):
        code = language.get()
        return russian if code == "ru" else languages.MESSAGES.get(en,{}).get(code,en)

    def save():
        recovery.validate()
        recovery.HOME.mkdir(exist_ok=True, parents=True)
        if CONFIG.is_symlink():
            raise ValueError("Invalid settings path")
        CONFIG.write_text(json.dumps(dict(language=language.get(), backup=backup.get(), check=check.get())))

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
        panel.pending=True
        status.config(text=title,fg=PURPLE)
        future = pool.submit(job)
        def poll():
            nonlocal busy
            if not future.done():
                root.after(70,poll)
                return
            busy = False
            panel.pending=False
            panel.invalidate()
            panel.focus_set()
            try:
                done(future.result())
            except Exception as error:
                status.config(text=tr("Operation failed","Ошибка"),fg="#ffacac")
                if not preview:
                    messagebox.showerror("FakeRoles",tr("Operation failed","Ошибка")+"\n\n"+str(error))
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
            try:
                start_menu.register(delete or (restore is not None and not engine.installed(engine.TARGET.read_bytes())))
            except Exception as error:
                raise RuntimeError(tr("Files updated. Check the Start menu shortcut.","Файлы обновлены. Проверьте ярлык в меню «Пуск».")+f"\n{error}") from error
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
        if panel.language_menu.winfo_ismapped():
            dismiss()
            return
        menu = panel.language_menu
        menu.delete(0,"end")
        for code,name in languages.NAMES.items():
            menu.insert("end","  "+name+("  ✓" if code == language.get() else ""))
        current = list(languages.NAMES).index(language.get())
        menu.selection_set(current)
        menu.activate(current)
        x,y = panel.point(901,100)
        menu.place(x=x,y=y,anchor="ne")
        menu.focus_set()

    def dismiss(event=None):
        panel.language_menu.place_forget()
        panel.focus_set()

    def select_language(event):
        menu = panel.language_menu
        selected = menu.curselection()
        dismiss()
        if not selected:
            return
        code = list(languages.NAMES)[selected[0]]
        language.set(code)
        primary.config(text=tr("Install FakeRoles","Установить FakeRoles"))
        save()
        panel.controls["search"].config(text=tr("Check","Проверить"),command=lookup)
        display_release()
        refresh()

    def toggle(key):
        variable=variables[key]
        variable.set(not variable.get())
        if key!="auto":
            save()
        panel.invalidate()

    def close():
        if not busy:
            root.destroy()

    win = ctypes.windll.user32
    win.GetParent.restype = ctypes.c_void_p

    def minimize():
        win.ShowWindow(hwnd,6)

    root.overrideredirect(True)
    root.bind("<Alt-F4>",lambda _:close())
    root.protocol("WM_DELETE_WINDOW",close)
    variables=dict(auto=auto,backup=backup,check=check)
    actions=dict(language=switch,minimize=minimize,close=close,search=lookup,primary=apply,repair=apply,
                 backups=backups,remove=lambda:apply(True),github=lambda:webbrowser.open(updates.REPO))
    for key in variables:
        actions[key]=lambda key=key:toggle(key)
    panel=glass.Menu(root,language,variables,tr,actions,engine.VERSION,animation.value)
    menu = panel.language_menu = tk.Listbox(panel,height=5,width=24,bg=PANEL,fg=TEXT,exportselection=False,
        selectbackground="#393b44",selectforeground=TEXT,font=("Segoe UI",-max(15,int(panel.scale*36))),
        relief="flat",activestyle="none",highlightbackground=MUTED,highlightcolor=MUTED,cursor="hand2")
    menu.bind("<ButtonRelease-1>",select_language)
    menu.bind("<Return>",select_language)
    menu.bind("<Escape>",dismiss)
    menu.bind("<FocusOut>",lambda _:menu.place_forget())
    status,client,installed,primary,repair,remove,search,latest=(panel.controls[key] for key in
        ("status","client","installed","primary","repair","remove","search","latest"))
    remove.state="normal" if recovery.STATE.exists() else "disabled"
    width,height=panel.size
    root.geometry(f"{width}x{height}+{(root.winfo_screenwidth()-width)//2}+{(root.winfo_screenheight()-height)//2}")
    root.update_idletasks()
    hwnd = ctypes.c_void_p(win.GetParent(ctypes.c_void_p(root.winfo_id())))
    style = win.GetWindowLongW(hwnd,-20)
    win.SetWindowLongW(hwnd,-20,(style | 0x40000) & ~0x80)
    root.deiconify()
    refresh()
    root.mainloop()
    pool.shutdown()
