import re


def unique(pattern, data, label):
    matches = list(re.finditer(pattern, data))
    if len(matches) != 1:
        raise ValueError(f"Не удалось однозначно определить {label}")
    return matches[0]


def validate_core(head):
    table = unique(rb"window\.EndcordChunks.{1,120}?;[\w$]+=\[([^\]]+)\]", head, "таблицу API")[1]
    entries = re.split(rb",(?=\(\)=>|[\w$]+,)", table)
    for index, key in [(12,b"getIsEndcordHidden"), (29,b"definePluginSettings"), (98,b"OptionType"),
                       (101,b"GuildRoleStore"), (103,b"findStoreLazy")]:
        entry = entries[index]
        if entry.startswith(b"()=>("):
            module = entry.split(b"(")[-1].rstrip(b")")
        else:
            loader = re.escape(entry[4:-2])
            module = unique(rb"(?<![\w$])"+loader+rb"=.{1,80}?\.exports=\(.{1,32}?,\w+\(([\w$]+)\)", head, "модуль API")[1]
        unique(rb"\b\w+\("+re.escape(module)+rb",\{[^{}]*?\b"+key+rb":", head, key.decode())


def visibility(head, remove):
    gate = unique(rb"EndcordOnly:\(\)=>([\w$]+),getIsEndcordHidden:",head,"EndcordOnly")[1]
    normal = b"return r("+gate+b",null,"
    
    head = re.sub(rb"function frChatSwitch\(\{data:e,children:t\}\)\{return [\w$]+\(\)\?globalThis\.Endcord\?\.Plugins\?\.plugins\?\.FakeRoles\?\.renderMessageDecoration\?\.\(e\)\?\?null:t\}", b"", head)
    head = re.sub(rb"function frProfileSwitch\(e\)\{return [\w$]+\(\)\?globalThis\.Endcord\?\.Plugins\?\.plugins\?\.FakeRoles\?\.hiddenProfile\?\.\(e\)\?\?null:r\(([\w$]+),\{\.\.\.e\}\)\}function ([\w$]+)\(e\)\{return r\(frProfileSwitch,e\)\}", rb"function \2(e){"+normal+rb"r(\1,{...e}))}", head)
    wrapper = b'r("div",{className:"vc-message-decorations-wrapper"},t))'
    head = head.replace(b"return r(frChatSwitch,{data:e},"+wrapper, normal+wrapper)
    if b"frProfileSwitch" in head or b"frChatSwitch" in head:
        raise ValueError("Неизвестная модификация интерфейса")
    hook = unique(rb"useEndcordHidden:\(\)=>([\w$]+)\}",head,"HideEndcord")[1]
    chat = unique(rb"function [\w$]+\(e\)\{if\([\w$]+\.size===0\)return null;[^;]{1,400}Message Decoration[^;]{1,180};"+re.escape(normal)+rb""+re.escape(wrapper),head,"сообщения")
    profile = unique(rb"function ([\w$]+)\(e\)\{"+re.escape(normal)+rb"r\(([\w$]+),\{\.\.\.e\}\)\)\}",head,"профиль")
    if remove:
        return head
    prefix = b"function frChatSwitch({data:e,children:t}){return "+hook+b"()?globalThis.Endcord?.Plugins?.plugins?.FakeRoles?.renderMessageDecoration?.(e)??null:t}"
    head = head.replace(chat[0],prefix+chat[0].replace(normal,b"return r(frChatSwitch,{data:e},"))
    return head.replace(profile[0], b"function frProfileSwitch(e){return "+hook+b"()?globalThis.Endcord?.Plugins?.plugins?.FakeRoles?.hiddenProfile?.(e)??null:r("+profile[2]+b",{...e})}function "+profile[1]+b"(e){return r(frProfileSwitch,e)}")


def viewer_number(index, chunks):
    dependencies = index["d"][index["p"]["PermissionsViewer"][0]]
    matches = []
    for number in dependencies:
        start, size = index["c"][number]
        if b"permissionsSortOrder" in chunks[start:start+size]:
            matches.append(number)
    if len(matches) != 1:
        raise ValueError("Несовместимая версия PermissionsViewer")
    return matches[0]
