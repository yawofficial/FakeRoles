import ctypes
import tempfile
import time
import unittest
from unittest.mock import patch
from pathlib import Path
import tkinter as tk
import install
import interface
import recovery
import glass


class Menu(unittest.TestCase):
    def test_controls(self):
        clean = install.rebuild(install.TARGET.read_bytes(), True)
        with tempfile.TemporaryDirectory() as folder:
            home = Path(folder)
            target = home / "renderer.js"
            target.write_bytes(clean)
            errors = []

            def exercise(root):
                panel = next(w for w in root.winfo_children() if isinstance(w, glass.Menu))
                def wait():
                    limit = time.monotonic() + 60
                    while panel.pending:
                        root.update()
                        time.sleep(.02)
                        self.assertLess(time.monotonic(),limit)
                    root.update()
                def click(key):
                    box = panel.controls[key].box
                    x,y = panel.point((box[0]+box[2])/2,(box[1]+box[3])/2)
                    for event in ("<ButtonPress-1>","<ButtonRelease-1>"):
                        panel.event_generate(event,x=x,y=y)
                    root.update()
                    wait()
                try:
                    wait()
                    root.focus_force()
                    root.update()
                    click("repair")
                    self.assertEqual(target.read_bytes(),clean)
                    win=ctypes.windll.user32
                    hwnd=ctypes.c_void_p(win.GetParent(ctypes.c_void_p(root.winfo_id())))
                    self.assertEqual(win.GetWindowLongW(hwnd,-20)&0x40080,0x40000)
                    self.assertFalse(win.GetWindow(hwnd,4))
                    click("language")
                    self.assertIs(root.focus_get(),panel.language_menu)
                    panel.language_menu.event_generate("<Escape>")
                    root.update()
                    self.assertFalse(panel.language_menu.winfo_ismapped())
                    for index,code in enumerate(("en","tr","ru","es","fr","en")):
                        click("language")
                        menu=panel.language_menu
                        self.assertTrue(menu.winfo_ismapped())
                        x,y,w,h=menu.bbox(index%5)
                        for event in ("<ButtonPress-1>","<ButtonRelease-1>"):
                            menu.event_generate(event,x=x+5,y=y+h//2)
                        root.update()
                        wait()
                        self.assertEqual(panel.language.get(),code)
                        self.assertIn(code,prefs.read_text())
                        self.assertEqual(panel.controls["search"].text,["Check","Kontrol","Проверить","Buscar","Vérifier","Check"][index])
                    for key in ["auto","backup","check"]:
                        initial=panel.variables[key].get()
                        click(key)
                        self.assertNotEqual(initial,panel.variables[key].get())
                        click(key)
                    click("github")
                    browser.assert_called_once()
                    click("search")
                    self.assertEqual(panel.controls["latest"].text,"v1.2.2")
                    click("primary")
                    self.assertEqual(install.installed(target.read_bytes()),"1.2.2")
                    click("primary")
                    click("repair")
                    click("backups")
                    dialog=next(w for w in root.winfo_children() if isinstance(w,tk.Toplevel))
                    restore=next(w for w in dialog.winfo_children() if isinstance(w,tk.Button) and w["text"]=="Restore selected")
                    restore.invoke()
                    wait()
                    self.assertEqual(clean,target.read_bytes())
                    click("primary")
                    confirm.return_value=False
                    click("remove")
                    self.assertEqual(install.installed(target.read_bytes()),"1.2.2")
                    confirm.return_value=True
                    click("remove")
                    self.assertEqual(clean,target.read_bytes())
                    click("minimize")
                    self.assertTrue(win.IsIconic(hwnd))
                    win.ShowWindow(hwnd,9)
                    self.assertFalse(win.IsIconic(hwnd))
                    self.assertEqual(win.GetWindowLongW(hwnd,-20)&0x40080,0x40000)
                    root.update()
                    click("close")
                except Exception as exc:
                    errors.append(exc)
                    root.destroy()

            prefs=home/"prefs.json"
            prefs.write_text('{"ru":false}')
            with patch.multiple(install,ROOT=home,TARGET=target),patch.object(interface,"CONFIG",prefs),patch.object(recovery,"configure") as scheduler,patch.object(interface.webbrowser,"open") as browser,patch.object(interface.updates,"latest",return_value=("v1.2.2",None)),patch.object(interface.messagebox,"askyesno",return_value=True) as confirm,patch.object(tk.Tk,"mainloop",exercise):
                interface.show(install)
                if errors:
                    raise errors[0]
                self.assertFalse(any(c.args[0] for c in scheduler.call_args_list))
