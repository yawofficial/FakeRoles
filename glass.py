import tkinter as tk
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageTk, ImageFilter

W,H = 1122,1402
WHITE = "#f6f6f8"
SILVER = "#b9bbc4"
MINT = "#84ebbf"


@lru_cache(maxsize=96)
def font(size,face):
    return ImageFont.truetype({"bold":"segoeuib.ttf","heavy":"seguibl.ttf","mono":"consola.ttf","regular":"segoeui.ttf"}[face], size)


def plate(image,box,radius,top,bottom,rim):
    x,y,r,b=box
    tile=Image.new("RGB",(1,2))
    tile.putdata([top,bottom])
    tile=tile.resize((r-x,b-y))
    mask=Image.new("L",tile.size)
    ImageDraw.Draw(mask).rounded_rectangle((0,0,r-x-1,b-y-1),radius,fill=255)
    image.paste(tile,(x,y),mask)
    ImageDraw.Draw(image).rounded_rectangle((x,y,r-1,b-1),radius,outline=rim,width=2)


def background():
    image=Image.new("RGB",(W,H),"#060608")
    for box,radius,top,bottom in [
        ((29,32,1093,105),22,(32,33,39),(16,17,21)),
        ((29,131,1093,571),33,(36,37,43),(19,20,25)),
        ((29,597,1093,1056),33,(35,36,43),(23,24,29))]:
        plate(image,box,radius,top,bottom,"#72747c")
    with Image.open(Path(__file__).with_name("design.png")) as sheet:
        for rect,blur in [((649,144,1077,415),13),((51,41,330,96),5),((78,719,143,792),4),
                          ((80,831,143,899),4),((76,943,147,1016),4),((918,1319,1079,1376),5)]:
            sprite=sheet.crop(rect).convert("RGB")
            if rect[0] != 649:
                alpha=sprite.convert("L").point(lambda v:max(0,min(255,(v-45)*1.25)))
                image.paste(WHITE,rect,alpha)
                continue
            mask=Image.new("L",sprite.size)
            ImageDraw.Draw(mask).rectangle((blur,blur,sprite.width-blur,sprite.height-blur),fill=255)
            image.paste(sprite,rect[:2],mask.filter(ImageFilter.GaussianBlur(blur*.5)))
    draw=ImageDraw.Draw(image)
    for line in [(71,420,1052,420),(284,456,284,526),(72,811,1050,811),(72,923,1050,923),(915,51,915,84)]:
        draw.line(line,fill="#84858c",width=2)
    draw.line((965,67,990,67),fill=WHITE,width=3)
    for a,b in [(57,77),(77,57)]:
        draw.line((1035,a,1056,b),fill=WHITE,width=3)
    draw.text((74,278),"FakeRoles",font=font(89,"heavy"),anchor="lm",fill=WHITE)
    draw.text((33,1346),"by yaw",font=font(27,"regular"),anchor="lm",fill=SILVER)
    return image


class Control:
    def __init__(self,menu,box,command=None,text=""):
        self.menu=menu
        self.box=box
        self.command=command
        self.text=text
        self.state="normal"
        self.fg=SILVER

    def config(self,**values):
        for key,value in values.items():
            setattr(self,key,value)
        self.menu.invalidate()


class Menu(tk.Canvas):
    def __init__(self,root,language,variables,tr,actions,version,animate):
        self.scale=min(.68, (root.winfo_screenheight()-68)/H,(root.winfo_screenwidth()-20)/W,
                       max(.5,root.winfo_fpixels("1i")/192))
        self.size=self.point(W,H)
        super().__init__(root,width=self.size[0],height=self.size[1],bg="#060608",highlightthickness=0,takefocus=True)
        self.pack()
        self.language,self.variables,self.tr,self.version=language,variables,tr,version
        self.animate=animate
        self.base=background()
        self.layer=self.create_image(0,0,anchor="nw")
        self.pending=False
        self.scheduled=None
        self.frame_timer=None
        self.hover=self.pressed=self.selected=self.drag=None
        self.phase=0
        self.positions={k:float(v.get()) for k,v in variables.items()}
        boxes=dict(language=(777,37,901,99),minimize=(931,37,1008,99),close=(1009,37,1086,99),
                   search=(852,460,1057,530),auto=(72,700,1051,809),backup=(72,813,1051,921),
                   check=(72,925,1051,1039),primary=(29,1090,1093,1182),repair=(29,1206,374,1297),
                   backups=(391,1206,732,1297),remove=(750,1206,1093,1297),github=(915,1312,1092,1387))
        self.controls={k:Control(self,b,actions[k]) for k,b in boxes.items()}
        for name in ("client","installed","latest","status"):
            self.controls[name]=Control(self,None)
        self.controls["latest"].text="—"
        self.controls["search"].text=tr("Check","Проверить")
        self.controls["primary"].text=tr("Install FakeRoles","Установить FakeRoles")
        self.controls["primary"].state=self.controls["remove"].state=self.controls["repair"].state="disabled"
        self.bind("<Motion>",self.motion)
        self.bind("<Leave>",lambda e:self.highlight(None))
        self.bind("<ButtonPress-1>",self.press)
        self.bind("<B1-Motion>",self.move)
        self.bind("<ButtonRelease-1>",self.release)
        for key,step in [("<Tab>",1),("<Shift-Tab>",-1)]:
            self.bind(key,lambda e,d=step:self.cycle(d))
        for key in ("<Return>","<space>"):
            self.bind(key,lambda e:self.activate(self.selected))
        self.focus_set()
        self.invalidate()

    def point(self,x,y):
        return round(x*self.scale),round(y*self.scale)

    def hit(self,event):
        x,y=event.x/self.scale,event.y/self.scale
        for key,c in self.controls.items():
            if c.box and c.state=="normal" and not self.pending:
                a,b,r,d=c.box
                if a<=x<=r and b<=y<=d:
                    return key

    def cycle(self,step):
        keys=[k for k,c in self.controls.items() if c.box and c.state=="normal"]
        i=keys.index(self.selected) if self.selected in keys else (-1 if step>0 else 0)
        self.selected=keys[(i+step)%len(keys)]
        self.invalidate()
        return "break"

    def highlight(self,key):
        if self.hover!=key:
            self.hover=key
            self.config(cursor="hand2" if key else "")
            self.invalidate()

    def motion(self,event):
        self.highlight(self.hit(event))

    def press(self,event):
        self.focus_set()
        self.selected=None
        self.pressed=self.hit(event)
        if not self.pressed and event.y<105*self.scale:
            self.drag=(event.x,event.y)
        self.invalidate()

    def move(self,event):
        if self.drag:
            self.master.geometry(f"+{max(0,event.x_root-self.drag[0])}+{max(0,event.y_root-self.drag[1])}")

    def release(self,event):
        key=self.pressed
        self.drag=self.pressed=None
        self.invalidate()
        if key and key==self.hit(event):
            self.activate(key)

    def activate(self,key):
        if key and not self.pending and self.controls[key].state=="normal":
            self.controls[key].command()
        return "break"

    def invalidate(self):
        if not self.scheduled:
            self.scheduled=self.after_idle(self.render)

    def destroy(self):
        for token in (self.scheduled,self.frame_timer):
            if token:
                self.after_cancel(token)
        super().destroy()

    def render(self):
        self.scheduled=None
        if self.frame_timer:
            self.after_cancel(self.frame_timer)
            self.frame_timer=None
        image=self.base.copy()
        draw=ImageDraw.Draw(image)
        t=self.tr
        controls=self.controls
        def text(x,y,value,size=30,face="regular",color=WHITE,align="lm",width=900):
            while size>16 and font(size,face).getlength(value)>width:
                size-=1
            draw.text((x,y),value,font=font(size,face),fill=color,anchor=align)
        text(825,65,t("EN","RU"),29,"bold",align="mm")
        draw.line((857,62,869,74,881,62),fill=WHITE,width=3)
        current=controls["installed"].text
        good=current and current != t("Not installed","Не установлен")
        draw.ellipse((79,187,96,204),fill=MINT if good else SILVER)
        state=t("Installed","Установлен") if good else current or t("Checking","Проверка")
        text(114,193,state,29,"bold")
        x=145+font(29,"bold").getlength(state)
        draw.line((x,180,x,211),fill=SILVER,width=2)
        text(x+28,195,("v"+current if current[0:1].isdigit() else current) if good else "v"+self.version,29,"mono")
        text(79,345,t("Endcord plugin manager","Менеджер плагина Endcord"),34,color=SILVER)
        text(72,463,"Endcord",28,color=SILVER)
        text(72,507,controls["client"].text.split(" ")[0] or "—",34,"mono")
        text(330,463,t("Latest release","Последний релиз"),28,color=SILVER)
        text(330,507,controls["latest"].text,34,"mono")
        text(74,657,t("Preferences","Настройки"),58,"heavy")
        changing=False
        rows=[("auto",t("Auto-repair after updates","Автовосстановление"),t("Check Endcord every 15 minutes","Проверять Endcord каждые 15 минут")),
              ("backup",t("Automatic backups","Резервные копии"),t("Save a copy before making changes","Сохранять копию перед изменениями")),
              ("check",t("Check for updates","Проверка обновлений"),t("Look for new releases on startup","Искать новые версии при запуске"))]
        for i,(key,title,detail) in enumerate(rows):
            y=753+i*112
            text(184,y-20,title,32,"bold",width=730)
            text(184,y+17,detail,27,color=SILVER,width=735)
            target=float(self.variables[key].get())
            value=self.positions[key]
            if target!=value:
                value=target if not self.animate or abs(target-value)<.34 else value+(.34 if target else -.34)
                self.positions[key]=value
                changing |= value!=target
            shade=int(71+184*value)
            draw.rounded_rectangle((951,y-22,1043,y+22),22,fill=(shade,shade,min(255,shade+7)))
            x=974+46*value
            shade=int(213-199*value)
            draw.ellipse((x-17,y-17,x+17,y+17),fill=(shade,shade,shade+3))
        buttons=[("search",controls["search"].text),("primary",controls["primary"].text),
                 ("repair",t("Repair","Починить")),("backups",t("Backups","Копии")),("remove",t("Uninstall","Удалить"))]
        for key,caption in buttons:
            c=controls[key]
            x,y,r,b=c.box
            main=key=="primary"
            active=c.state=="normal"
            if main:
                draw.rounded_rectangle(c.box,23,fill=WHITE if active else "#777982")
            else:
                plate(image,c.box,18,(36,37,43),(19,20,24),"#a3a5af" if active else "#434550")
            color=("#050507" if main else WHITE) if active else "#82848c"
            center=(x+r)//2
            mid=(y+b)//2
            if main:
                text(center,mid-3,caption,40,"heavy",color,"mm")
            else:
                size=29
                while font(size,"bold").getlength(caption)>r-x-80:
                    size-=1
                left=center-(font(size,"bold").getlength(caption)+59)/2
                self.symbol(draw,key,round(left+21),mid,color)
                text(left+59,mid-2,caption,size,"bold",color)
        for key in {self.hover,self.selected,self.pressed}-{None}:
            box=controls[key].box
            if key==self.selected:
                draw.rounded_rectangle(box,18,outline=MINT,width=4)
            else:
                tint=(0,0,0,45) if key==self.pressed or key=="primary" else (255,255,255,21)
                ImageDraw.Draw(image,"RGBA").rounded_rectangle(box,18,fill=tint)
        status=controls["status"]
        if self.pending:
            self.phase=(self.phase+34)%900
            draw.rounded_rectangle((40+self.phase,1070,178+self.phase,1075),3,fill=MINT)
        if status.text and status.text != t("Close Discord before making changes.","Перед изменениями закройте Discord."):
            text(534,1345,status.text[:65],23,color=status.fg,align="mm",width=690)
        self.photo=ImageTk.PhotoImage(image.resize(self.size,Image.Resampling.LANCZOS))
        self.itemconfigure(self.layer,image=self.photo)
        if changing or self.pending:
            self.frame_timer=self.after(20 if changing else 65,self.invalidate)

    @staticmethod
    def symbol(draw,key,x,y,color):
        def line(*points):
            draw.line([(x+a,y+b) for a,b in points],fill=color,width=3,joint="curve")
        if key=="remove":
            line((-19,-12),(19,-12))
            line((-15,-12),(-12,19),(12,19),(15,-12))
            line((-7,-12),(-6,-19),(6,-19),(7,-12))
            for a in [-4,4]:
                line((a,-5),(a,12))
        elif key=="repair":
            line((-3,2),(-5,-6),(-2,-14),(5,-19),(12,-19),(4,-10),(11,-3),(20,-11),(19,-4),(14,3),(7,5),(2,5),(-13,20),(-20,14),(-3,2))
        elif key=="backups":
            draw.arc((x-18,y-18,x+18,y+18),200,505,fill=color,width=3)
            line((-19,-16),(-19,-5),(-9,-5))
            line((0,-10),(0,1),(8,6))
        else:
            draw.arc((x-15,y-15,x+15,y+15),187,337,fill=color,width=3)
            draw.arc((x-15,y-15,x+15,y+15),7,157,fill=color,width=3)
            line((16,-15),(16,-5),(6,-5))
            line((-16,15),(-16,5),(-6,5))
