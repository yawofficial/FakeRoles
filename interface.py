import os
import tkinter as tk
from tkinter import messagebox
from concurrent.futures import ThreadPoolExecutor
import recovery

BG = "#11131b"
PANEL = "#1c202c"
TEXT = "#f4f4fc"
MUTED = "#aeb5cd"
ACCENT = "#b4a1ff"
MINT = "#70e2bb"


def show(engine, preview=False):
    root = tk.Tk()
    root.title("FakeRoles   /   Endcord")
    root.configure(bg=BG)
    root.resizable(False, False)
    pool = ThreadPoolExecutor(max_workers=1)
    main = tk.Frame(root,bg=BG,padx=30,pady=24)
    main.pack(fill="both",expand=True)

    def label(parent,text,size=10,color=TEXT,bold=False):
        return tk.Label(parent,text=text,font=("Segoe UI",size,"bold" if bold else "normal"),
                        bg=parent["bg"],fg=color,anchor="w",justify="left")

    def button(parent,text,action,primary=False):
        bg = ACCENT if primary else PANEL
        fg = BG if primary else TEXT
        item = tk.Button(parent,text=text,command=action,bg=bg,fg=fg,relief="flat",bd=0,
                         cursor="hand2",font=("Segoe UI",11,"bold"),padx=16,pady=10,
                         activebackground="#d0c4ff",activeforeground=BG)
        item.bind("<Enter>",lambda _:item.config(bg="#c7baff" if primary else "#30374a"))
        item.bind("<Leave>",lambda _:item.config(bg=bg))
        return item

    title=tk.Frame(main,bg=BG)
    title.pack(fill="x")
    icon=tk.Canvas(title,width=50,height=50,bg=BG,highlightthickness=0)
    icon.pack(side="left",padx=(0,12))
    icon.create_oval(1,1,49,49,fill=ACCENT,outline="")
    icon.create_polygon(9,17,18,23,25,11,32,23,41,17,37,33,13,33,fill=BG)
    icon.create_line(14,37,36,37,width=2,fill=BG)
    label(title,"FakeRoles",23,TEXT,True).pack(side="left")
    label(title,"1.0.0-rc.2    /    yaw",10,MUTED).pack(side="right")
    label(main,"Локальные роли для Endcord",12,MUTED).pack(anchor="w",pady=(6,20))
    card=tk.Frame(main,bg=PANEL,padx=18,pady=15)
    card.pack(fill="x")
    status=label(card,"Проверяем Endcord…",12,MINT,True)
    status.pack(fill="x")
    info=label(card,"",10,MUTED)
    info.config(width=54,wraplength=430)
    info.pack(fill="x",pady=(4,0))
    auto=tk.BooleanVar(value=recovery.STATE.exists())
    toggle=tk.Checkbutton(main,text=" Восстанавливать после обновлений",variable=auto,
        font=("Segoe UI",11,"bold"),cursor="hand2",bg=BG,fg=TEXT,selectcolor=PANEL,
        activebackground=BG,activeforeground=ACCENT,highlightthickness=0)
    toggle.pack(anchor="w",pady=(20,4))
    label(main,"Планировщик Windows проверяет Endcord каждые 15 минут,\nпока вы в системе. Подключение к сети не требуется.",10,MUTED).pack(anchor="w")
    label(main,"Перед установкой или удалением закройте Discord.",10,ACCENT).pack(anchor="w",pady=(20,12))
    actions=tk.Frame(main,bg=BG)
    actions.pack(fill="x")
    primary=button(actions,"Установить",lambda:run(False),True)
    primary.pack(side="left",expand=True,fill="x")
    remove=button(actions,"Удалить",lambda:run(True))
    remove.pack(side="right",padx=(10,0))
    footer=tk.Frame(main,bg=BG)
    footer.pack(fill="x",pady=(15,0))
    backups=engine.ROOT/"backups"/"FakeRoles"
    def open_backups():
        if backups.is_dir():
            os.startfile(backups)
        else:
            messagebox.showinfo("FakeRoles","Резервных копий пока нет.")
    link=label(footer,"Резервные копии  ↗",10,ACCENT)
    link.config(cursor="hand2")
    link.bind("<Button-1>",lambda _:open_backups())
    link.pack(side="left")
    retry=label(footer,"Проверить снова",10,MUTED)
    retry.config(cursor="hand2")
    retry.pack(side="right")

    def inspect():
        if not engine.TARGET.is_file():
            raise ValueError("Файл %APPDATA%\\Endcord\\dist\\renderer.js не найден.")
        data=engine.TARGET.read_bytes()
        engine.rebuild(data)
        installed=engine.NAME in engine.parse(data)[2]["p"]
        return data.splitlines()[0].decode()[3:],installed

    def update(remove_plugin,enabled):
        if remove_plugin:
            recovery.configure(False)
            return engine.apply(True)
        message=engine.apply(False)
        try:
            recovery.configure(enabled)
        except Exception as error:
            raise RuntimeError(f"Плагин установлен. Не удалось изменить автовосстановление. {error}") from error
        return message

    def run(operation=None):
        for item in (primary,remove,toggle):
            item.config(state="disabled")
        retry.unbind("<Button-1>")
        root.protocol("WM_DELETE_WINDOW",lambda:None)
        status.config(text="Проверяем Endcord…" if operation is None else "Применяем изменения…",fg=ACCENT)
        future=pool.submit(inspect) if operation is None else pool.submit(update,operation,auto.get())
        def poll():
            if not future.done():
                root.after(60,poll)
                return
            root.protocol("WM_DELETE_WINDOW",root.destroy)
            retry.bind("<Button-1>",lambda _:run())
            try:
                result=future.result()
                if operation is not None:
                    messagebox.showinfo("FakeRoles",result)
                    run()
                    return
                version,installed=result
                status.config(text="●  "+version+"  ·  Совместим",fg=MINT)
                info.config(text="FakeRoles установлен" if installed else "Готов к установке  ·  Резервная копия автоматически")
                auto.set(recovery.STATE.exists())
                toggle.config(state="normal")
                primary.config(text="Применить и восстановить" if installed else "Установить FakeRoles",state="normal")
                if installed or auto.get():
                    remove.config(state="normal")
            except Exception as error:
                status.config(text="Не удалось завершить проверку" if operation is None else "Операция прервана",fg="#ff9d9d")
                info.config(text=str(error))
                if recovery.STATE.exists():
                    remove.config(state="normal")
            if preview:
                root.after(350,root.destroy)
        poll()
    run()
    root.mainloop()
    pool.shutdown()
