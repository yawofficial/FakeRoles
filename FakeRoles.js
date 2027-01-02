function FakeRoles(require, module) {
    "use strict"
    const { definePluginSettings } = require("k29")
    const { default: definePlugin, OptionType } = require("k98")
    const common = require("k101")
    const { findStoreLazy } = require("k103")
    const members = findStoreLazy("ChannelMemberStore")
    function language() {
        const code = require("k29").Settings?.language || globalThis.Endcord?.Settings?.language || globalThis.navigator?.language || "en"
        return code.toLowerCase().split("-")[0]
    }
    const messages = {
        "Local server settings": {"ru":"Локальные настройки серверов","tr":"Yerel sunucu ayarları","es":"Ajustes locales del servidor","fr":"Paramètres locaux du serveur"},
        "Online": {"ru":"В сети","tr":"Çevrimiçi","es":"En línea","fr":"En ligne"},
        "Offline": {"ru":"Не в сети","tr":"Çevrimdışı","es":"Desconectado","fr":"Hors ligne"},
        "Color picker": {"ru":"Палитра","tr":"Renk seçici","es":"Selector de color","fr":"Sélecteur de couleur"},
        "Remove role": {"ru":"Снять роль","tr":"Rolü kaldır","es":"Quitar rol","fr":"Retirer le rôle"},
        "Hide role locally": {"ru":"Скрыть роль только у себя","tr":"Rolü yalnızca kendin için gizle","es":"Ocultar el rol solo para ti","fr":"Masquer le rôle pour vous uniquement"},
        "Remove role ": {"ru":"Снять роль ","tr":"Rolü kaldır: ","es":"Quitar rol: ","fr":"Retirer le rôle : "},
        "Hide locally ": {"ru":"Скрыть локально ","tr":"Yalnızca kendin için gizle: ","es":"Ocultar solo para ti: ","fr":"Masquer pour vous uniquement : "},
        "Remove local role ": {"ru":"Снять локальную роль ","tr":"Yerel rolü kaldır: ","es":"Quitar rol local: ","fr":"Retirer le rôle local : "},
        "Add Role": {"ru":"Добавить роль","tr":"Rol ekle","es":"Añadir rol","fr":"Ajouter un rôle"},
        "Add role locally · Right-click for colors and custom roles": {"ru":"Добавить роль только у себя · ПКМ — цвет и свои роли","tr":"Yerel rol ekle · Renkler ve özel roller için sağ tıkla","es":"Añadir rol local · Clic derecho para elegir colores y roles personalizados","fr":"Ajouter un rôle local · Clic droit pour les couleurs et les rôles personnalisés"},
        "Add role locally": {"ru":"Добавить роль только у себя","tr":"Yerel rol ekle","es":"Añadir rol local","fr":"Ajouter un rôle local"},
        "Roles": {"ru":"Роли","tr":"Roller","es":"Roles","fr":"Rôles"},
        "Local roles": {"ru":"Локальные роли","tr":"Yerel roller","es":"Roles locales","fr":"Rôles locaux"},
        "Role": {"ru":"Роль","tr":"Rol","es":"Rol","fr":"Rôle"},
        "No items to display": {"ru":"Нет элементов для показа","tr":"Gösterilecek öğe yok","es":"No hay elementos que mostrar","fr":"Aucun élément à afficher"},
        "Enter a color in #RRGGBB format.": {"ru":"Укажи цвет в формате #RRGGBB.","tr":"Rengi #RRGGBB biçiminde gir.","es":"Introduce un color en formato #RRGGBB.","fr":"Saisissez une couleur au format #RRGGBB."},
        "Enter a role name.": {"ru":"Введи название роли.","tr":"Bir rol adı gir.","es":"Escribe un nombre para el rol.","fr":"Donnez un nom au rôle."},
        "Enter a priority from 0 to 9999.": {"ru":"Приоритет от 0 до 9999.","tr":"0 ile 9999 arasında bir öncelik gir.","es":"Elige una prioridad entre 0 y 9999.","fr":"Choisissez une priorité entre 0 et 9999."},
        "Name": {"ru":"Название","tr":"Ad","es":"Nombre","fr":"Nom"},
        "Color": {"ru":"Цвет","tr":"Renk","es":"Color","fr":"Couleur"},
        "Icon": {"ru":"Иконка","tr":"Simge","es":"Icono","fr":"Icône"},
        "Priority": {"ru":"Приоритет","tr":"Öncelik","es":"Prioridad","fr":"Priorité"},
        "Confirm removal for everyone": {"ru":"Подтвердить удаление у всех","tr":"Herkesten kaldırmayı onayla","es":"Confirmar que se quite a todos","fr":"Confirmer le retrait pour tous"},
        "Delete role": {"ru":"Удалить роль","tr":"Rolü sil","es":"Eliminar rol","fr":"Supprimer le rôle"},
        "Nickname color": {"ru":"Цвет ника","tr":"Takma ad rengi","es":"Color del apodo","fr":"Couleur du pseudo"},
        "Use role color": {"ru":"По цвету роли","tr":"Rol rengini kullan","es":"Usar el color del rol","fr":"Utiliser la couleur du rôle"},
        "Edit · ": {"ru":"Изменить · ","tr":"Düzenle · ","es":"Editar · ","fr":"Modifier · "},
        "Create custom role": {"ru":"Создать свою роль","tr":"Özel rol oluştur","es":"Crear rol personalizado","fr":"Créer un rôle personnalisé"},
        "Back": {"ru":"Назад","tr":"Geri","es":"Volver","fr":"Retour"},
        "Cancel": {"ru":"Отмена","tr":"İptal","es":"Cancelar","fr":"Annuler"},
        "Save": {"ru":"Сохранить","tr":"Kaydet","es":"Guardar","fr":"Enregistrer"},
        "Owner crown": {"ru":"Корона владельца","tr":"Sunucu sahibi tacı","es":"Corona del propietario","fr":"Couronne du propriétaire"},
        "Reset member": {"ru":"Сбросить участника","tr":"Üye ayarlarını sıfırla","es":"Restablecer ajustes del miembro","fr":"Réinitialiser les paramètres du membre"},
        "Reset server": {"ru":"Сбросить весь сервер","tr":"Sunucu ayarlarını sıfırla","es":"Restablecer ajustes del servidor","fr":"Réinitialiser les paramètres du serveur"},
        "Delete all FakeRoles settings for this server": {"ru":"Удалить все настройки FakeRoles здесь","tr":"Bu sunucudaki tüm FakeRoles ayarlarını sil","es":"Eliminar todos los ajustes de FakeRoles de este servidor","fr":"Supprimer tous les réglages de FakeRoles pour ce serveur"}
    }
    const localize = key => messages[key]?.[language()] ?? key
    const settings = definePluginSettings({
        servers: { type: OptionType.CUSTOM, get description() { return localize("Local server settings") }, default: {} }
    })
    const h = (...args) => common.React.createElement(...args)
    const currentGuild = () => common.SelectedGuildStore.getGuildId()
    const server = id => settings.store.servers[id] ?? {}
    const validColor = value => /^#[0-9a-f]{6}$/i.test(value)
    const listeners = new Set()
    const subscribe = handler => {
        listeners.add(handler)
        return () => listeners.delete(handler)
    }
    let version = 0
    let active = false
    let style
    let unsubscribeVisibility
    let restoreOwner
    let restoreList
    let cache = new WeakMap()
    const snapshots = new Map()
    const catalogs = new Map()

    const trackedMembers = new Map()

    function memberRoles(guild, user) {
        const roles = common.GuildMemberStore.getMember(guild, user)?.roles
        trackedMembers.set(guild + "/" + user, { guild, user, signature: roles?.join(",") })
        return roles ?? []
    }

    function updateMembers() {
        for (const { guild, user, signature } of trackedMembers.values()) {
            const roles = common.GuildMemberStore.getMember(guild, user)?.roles
            if (roles?.join(",") !== signature) return refresh()
        }
    }

    function refresh() {
        trackedMembers.clear()
        version++
        cache = new WeakMap()
        snapshots.clear()
        crowns.clear()
        catalogs.clear()
        for (const handler of listeners) handler()
        members.emitChange?.()
    }

    function save(id, data) {
        const updated = { ...settings.store.servers }
        if (Object.keys(data.people ?? {}).length || data.roles?.length || data.hideOwner) updated[id] = data
        else delete updated[id]
        settings.store.servers = JSON.parse(JSON.stringify(updated))
        refresh()
    }

    function updatePerson(guild, user, person, changes = {}) {
        const data = server(guild)
        const people = { ...data.people }
        if (person?.crown || person?.color || person?.group || person?.roles?.length || person?.hiddenRoles?.length) people[user] = person
        else delete people[user]
        save(guild, { ...data, ...changes, people })
    }

    function hexColor(value) {
        return Number.isInteger(value) && value >= 0 && value <= 0xffffff ? "#" + value.toString(16).padStart(6, "0") : null
    }

    function catalog(guild) {
        if (catalogs.has(guild)) return catalogs.get(guild)
        const custom = server(guild).roles ?? []
        const roles = common.GuildRoleStore.getSortedRoles(guild) ?? []
        const native = roles.filter(role => role.id !== guild).map(role => ({
            id: role.id, name: role.name, position: role.position, hoist: role.hoist,
            managed: role.managed, permissions: role.permissions,
            color: role.colorString || (role.color ? "#" + role.color.toString(16).padStart(6, "0") : ""),
            colors: role.colorStrings ?? {
                primaryColor: role.colorString,
                secondaryColor: hexColor(role.colors?.secondary_color),
                tertiaryColor: hexColor(role.colors?.tertiary_color)
            },
            icon: role.unicodeEmoji || role.unicode_emoji || "", image: role.icon
        }))
        const result = [...custom, ...native].sort((a, b) => b.position - a.position)
        catalogs.set(guild, result)
        return result
    }

    function visibleRoles(real, person) {
        const ids = new Set([...real, ...person?.roles ?? []])
        for (const id of person?.hiddenRoles ?? []) ids.delete(id)
        return ids
    }

    const visibility = require("k12")
    const hiddenMode = () => Boolean(visibility?.getIsEndcordHidden())
    const crowns = new Map()

    function crownFor(guild) {
        const owner = common.GuildStore.getGuild(guild)?.ownerId
        if (!owner) return
        const cached = crowns.get(guild)
        if (cached?.owner === owner) return cached.selected
        const data = server(guild)
        const assigned = Object.keys(data.people ?? {}).find(id => id !== owner && data.people[id]?.crown)
        const selected = assigned ?? (data.hideOwner ? null : owner)
        crowns.set(guild, { owner, selected })
        return selected
    }

    function permissionColor(role) {
        if (!active || !role) return
        const primary = role.colorStrings?.primaryColor
        if (validColor(primary)) return primary
        const numeric = role.colors?.primary_color || role.color
        return numeric && hexColor(numeric) || role.colorString
    }

    function permissionRoles(guild, member, roles) {
        if (!active || !member?.userId) return
        const assigned = visibleRoles(member.roles ?? [], server(guild).people?.[member.userId])
        return roles.filter(role => role.id === guild || assigned.has(role.id)).map(role => {
            const colorString = permissionColor(role)
            return colorString === role.colorString ? role : { ...role, colorString }
        })
    }

    function toggleCrown(guild, id) {
        const data = server(guild)
        const owner = common.GuildStore.getGuild(guild)?.ownerId
        if (!owner) return
        const checked = crownFor(guild) === id
        const people = { ...data.people }
        for (const [key, value] of Object.entries(people)) {
            if (!value.crown) continue
            const person = { ...value }
            delete person.crown
            if (person.color || person.group || person.roles?.length || person.hiddenRoles?.length) people[key] = person
            else delete people[key]
        }
        if (!checked && id !== owner) people[id] = { ...people[id], crown: true }
        save(guild, { ...data, people, hideOwner: id === owner ? checked : data.hideOwner })
    }

    function appearance(guild, user) {
        if (!active || !guild || !user) return null
        const data = server(guild)
        const person = data.people?.[user]
        const owner = common.GuildStore.getGuild(guild)?.ownerId === user
        const hide = owner && crownFor(guild) !== user
        if (!person && !hide) return null
        const key = guild + "/" + user
        if (snapshots.has(key)) return snapshots.get(key)
        const real = memberRoles(guild, user)
        const roles = catalog(guild).filter(role => person?.roles?.includes(role.id) && !real.includes(role.id))
        const visible = visibleRoles(real, person)
        const top = catalog(guild).find(role => role.color && visible.has(role.id))
        const original = catalog(guild).find(role => role.color && real.includes(role.id))
        const icons = catalog(guild).filter(role => role.image || role.icon)
        const iconRole = icons.find(role => visible.has(role.id)) ?? null
        const originalIcon = icons.find(role => real.includes(role.id)) ?? null
        const iconChanged = iconRole !== originalIcon
        const changed = top !== original
        const color = person?.color || (changed ? top?.color ?? null : null)
        const palette = !person?.color && changed ? top?.colors : null
        const result = { roles, iconRole, iconChanged, color, palette, clearColor: changed && !color, colorRoleId: palette ? top.id : null, hide, crown: !owner && crownFor(guild) === user }
        snapshots.set(key, result)
        return result
    }

    let restoreColors

    function localColor(user, context) {
        if (!active || !user || !context) return
        const guild = common.ChannelStore.getChannel(context)?.guild_id ?? common.GuildStore.getGuild(context)?.id
        if (!guild) return
        const look = appearance(guild, user)
        if (look?.color || look?.clearColor) return look
    }

    function hookColors() {
        const plugin = Endcord.Plugins.plugins.RoleColorEverywhere
        if (typeof plugin?.getColorString !== "function") return
        const original = plugin.getColorString
        const style = plugin.getColorStyle
        const messageStyle = plugin.useMessageColorsStyle
        function colorString(user, context) {
            const look = localColor(user, context)
            return look ? look.color : original.call(this, user, context)
        }
        function colorStyle(user, context) {
            const look = localColor(user, context)
            if (!look) return style.call(this, user, context)
            if (!look.color) return null
            const colors = [look.color, look.palette?.secondaryColor, look.palette?.tertiaryColor].filter(validColor)
            if (colors.length < 2) return { color: look.color }
            return { color: look.color, backgroundImage: "linear-gradient(90deg," + colors.join(",") + ")",
                backgroundClip: "text", WebkitTextFillColor: "transparent" }
        }
        function messageColors(message) {
            const result = messageStyle.call(this, message)
            const look = localColor(message?.author?.id, message?.channel_id ?? message?.guild_id)
            if (!look || message?.state === "SEND_FAILED") return result
            const amount = plugin.settings?.store?.messageSaturation ?? 30
            if (!look.color || !amount) return null
            const mix = name => "color-mix(in oklab, " + look.color + " " + amount + "%, var(--text-" + name + "))"
            return { color: mix("default"), "--text-strong": mix("strong"), "--text-muted": mix("muted") }
        }
        plugin.getColorString = colorString
        if (style) plugin.getColorStyle = colorStyle
        if (messageStyle) plugin.useMessageColorsStyle = messageColors
        restoreColors = () => {
            if (plugin.getColorString === colorString) plugin.getColorString = original
            if (plugin.getColorStyle === colorStyle) plugin.getColorStyle = style
            if (plugin.useMessageColorsStyle === messageColors) plugin.useMessageColorsStyle = messageStyle
        }
    }

    function hookOwner() {
        const plugin = Endcord.Plugins.plugins.ForceOwnerCrown
        const original = plugin.isGuildOwner
        function displayOwner(props) {
            const guild = props?.guildId ?? props?.channel?.guild_id
            const selected = guild && crownFor(guild)
            if (guild && selected !== undefined && props?.user?.id) return selected === props.user.id
            return original.call(this, props)
        }
        plugin.isGuildOwner = displayOwner
        restoreOwner = () => {
            if (plugin.isGuildOwner === displayOwner) plugin.isGuildOwner = original
        }
    }

    function groupHeader(id, name, count, index) {
        return { type: "GROUP", id, key: id, name, title: name, count, index }
    }

    function regroup(props, people, guild) {
        if (!people || !Array.isArray(props?.rows) || !Array.isArray(props.groups)) return props
        const targets = new Map()
        const selected = crownFor(guild)
        const order = new Map(catalog(guild).map((role, i) => [role.id, i]))
        for (const [id, person] of Object.entries(people)) {
            if (person.hiddenRoles?.length) {
                const real = common.GuildMemberStore.getMember(guild, id)?.roles
                if (real) {
                    const visible = visibleRoles(real, person)
                    targets.set(id, catalog(guild).find(role => role.hoist && visible.has(role.id))?.id ?? "online")
                    continue
                }
            }
            const top = catalog(guild).find(role => role.hoist && person.roles?.includes(role.id))
            if (top) targets.set(id, top.id)
            else if (person.group && !person.roles?.length) targets.set(id, person.group)
        }
        order.set("online", order.size)
        order.set("offline", order.size)
        const missing = new Map()
        const blocks = new Map()
        const rows = props.rows
        const groups = new Map(props.groups.map(group => [group.id, group]))
        let preceding
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i]
            if (row?.type !== "GROUP") continue
            if (preceding) preceding.size = i - preceding.index - 1
            preceding = { id: row.id, index: i, size: rows.length - i - 1, incoming: [], delta: 0 }
            blocks.set(row.id, preceding)
        }
        const changed = new Map()
        const removed = new Set()
        let source
        for (let index = 0; index < rows.length; index++) {
            const row = rows[index]
            if (!row) continue
            if (row.type === "GROUP") {
                source = blocks.get(row.id)
                continue
            }
            const user = row.user?.id ?? row.member?.userId ?? row.userId ?? row.id
            if (selected !== undefined && (row.isOwner || selected === user)) {
                changed.set(index, { ...row, isOwner: selected === user })
            }
            if (!targets.has(user)) continue
            const id = targets.get(user)
            if (!source || source.id === "offline" || source.id === id || source.size + source.delta < 1) continue
            if (!order.has(id) || id === "offline") continue
            const target = blocks.get(id) ?? missing.get(id) ?? { id, incoming: [], delta: 0 }
            const demoted = people[user]?.hiddenRoles?.includes(source.id)
            if (!demoted && order.has(source.id) && order.has(target.id) && order.get(source.id) <= order.get(target.id)) continue
            const highest = order.get(row.hoistRoleId)
            if (!demoted && highest != null && order.has(target.id) && highest <= order.get(target.id)) continue
            if (!blocks.has(id)) missing.set(id, target)
            source.delta--
            target.delta++
            target.incoming.push(changed.get(index) ?? row)
            removed.add(index)
        }
        if (!removed.size && !changed.size) return props
        let shift = 0
        for (const block of blocks.values()) {
            block.shift = shift
            shift += block.delta
        }
        function adjust(group) {
            const block = blocks.get(group.id)
            if (!block) return { ...group }
            const result = { ...group }
            if (block.delta) {
                const count = group.count ?? groups.get(group.id)?.count ?? block.size
                if (Number.isInteger(count)) result.count = Math.max(0, count + block.delta)
            }
            if (block.shift && group.index === block.index) result.index += block.shift
            return result
        }
        const arranged = []
        for (let index = 0; index < rows.length; index++) {
            if (removed.has(index)) continue
            const row = rows[index]
            if (row?.type === "GROUP") arranged.push(adjust(row), ...blocks.get(row.id).incoming)
            else arranged.push(changed.get(index) ?? row)
        }
        const adjusted = props.groups.map(adjust)
        for (const { id, incoming } of missing.values()) {
            const existing = adjusted.find(group => group.id === id)
            const title = catalog(guild).find(role => role.id === id)?.name ?? localize("Online")
            const count = (existing?.count ?? 0) + incoming.length
            const insert = arranged.findIndex(row => row?.type === "GROUP" && order.get(row.id) > order.get(id))
            const index = insert < 0 ? arranged.length : insert
            const header = groupHeader(id, title, count, index)
            arranged.splice(index, 0, header, ...incoming)
            if (existing) adjusted[adjusted.indexOf(existing)] = { ...existing, ...header }
            else {
                const position = adjusted.findIndex(group => order.get(group.id) > order.get(id))
                adjusted.splice(position < 0 ? adjusted.length : position, 0, { ...header })
            }
        }
        const next = { ...props, rows: arranged, groups: adjusted }
        if (typeof props.version === "number") next.version = -props.version - 1 - version / 1000000
        return next
    }

    function ownStatus(id) {
        const setting = common.UserSettingsProtoStore?.settings?.status?.status
        const local = setting?.value ?? setting
        const actual = common.PresenceStore.getStatus(id)
        if (local === "invisible" || local === "offline" || actual === "invisible") return "offline"
        return actual || "offline"
    }

    function withCurrentMember(props, guild, people, user, status) {
        if (!user || !props.rows.length || !Array.isArray(props.groups)) return props
        const id = user.id
        const member = common.GuildMemberStore.getMember(guild, id)
        const real = memberRoles(guild, id)
        if (!member) return props
        const offline = status === "offline"
        const assigned = visibleRoles(real, people[id])
        const roles = catalog(guild)
        const top = offline ? null : roles.find(role => role.hoist && assigned.has(role.id))
        const target = offline ? "offline" : top?.id ?? "online"
        const original = offline ? "offline" : member.hoistRoleId ?? roles.find(role => role.hoist && member.roles?.includes(role.id))?.id ?? "online"
        const rows = props.rows
        let current = -1
        let source
        let last
        let header = -1
        let template
        let before = rows.length
        const rank = new Map(roles.map((role, i) => [role.id, i]))
        rank.set("online", roles.length)
        rank.set("offline", roles.length + 1)
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i]
            if (!row) continue
            if (row.type === "GROUP") {
                template ??= row
                last = row.id
                if (row.id === target) header = i
                if (rank.get(row.id) > rank.get(target)) before = Math.min(before, i)
            } else if ((row.userId ?? row.user?.id) === id) {
                current = i
                source = last
            }
        }
        if (!template) return props
        if (current >= 0 && source === target) {
            const previous = rows[current]
            if (!offline || (previous.status === "offline" && !previous.activities?.length &&
                !previous.isMobileOnline && !previous.applicationStream && !previous.isVROnline)) return props
        }
        if (current >= 0 && !offline && source !== "offline" && !people[id]?.hiddenRoles?.includes(source) && rank.get(source) <= rank.get(target)) return props
        const row = current < 0 ? {
            ...member, type: "MEMBER", guildId: guild, userId: id, user,
            isOwner: common.GuildStore.getGuild(guild)?.ownerId === id,
            isMobileOnline: Boolean(common.PresenceStore.isMobileOnline?.(id)),
            isVROnline: false, applicationStream: null
        } : { ...rows[current] }
        row.status = status
        row.activities = offline ? [] : common.PresenceStore.getActivities(id) ?? []
        if (offline) {
            row.isMobileOnline = false
            row.applicationStream = null
            row.isVROnline = false
        }
        const groups = props.groups.slice()
        const arranged = rows.slice()
        const from = current < 0 ? original : source
        function count(group, delta) {
            if (!group || !Number.isInteger(group.count)) return group
            return { ...group, count: Math.max(0, group.count + delta) }
        }
        if (from !== target) {
            for (let i = 0; i < groups.length; i++) {
                const group = groups[i]
                if (group.id === from || group.id === target) groups[i] = count(group, group.id === from ? -1 : 1)
            }
            for (let i = 0; i < arranged.length; i++) {
                const group = arranged[i]
                if (group?.type === "GROUP" && (group.id === from || group.id === target))
                    arranged[i] = count(group, group.id === from ? -1 : 1)
            }
        }
        if (current >= 0 && source === target) arranged[current] = row
        else if (current >= 0) arranged.splice(current, 1)
        const adjust = index => index - Number(current >= 0 && current < index)
        if (header < 0) {
            const index = adjust(before)
            const existing = groups.find(group => group.id === target)
            const title = top?.name ?? (offline ? localize("Offline") : localize("Online"))
            const group = groupHeader(target, title, existing?.count ?? 1, index)
            if (existing) groups[groups.indexOf(existing)] = { ...existing, ...group }
            else {
                const next = groups.findIndex(item => rank.get(item.id) > rank.get(target))
                groups.splice(next < 0 ? groups.length : next, 0, { ...group })
            }
            arranged.splice(index, 0, group, row)
        } else if (current < 0 || source !== target) {
            const index = adjust(header) + 1
            if (current < 0 && from === target && index < arranged.length && arranged[index] == null) arranged[index] = row
            else arranged.splice(index, 0, row)
        }
        return { ...props, rows: arranged, groups, version: typeof props.version === "number" ? props.version + 0.5 : props.version }
    }


    let previousStatus
    function updateStatus() {
        const user = common.UserStore.getCurrentUser()
        const status = user && ownStatus(user.id)
        if (previousStatus === status) return
        previousStatus = status
        refresh()
    }

    function alignGroups(props, guild, people) {
        if (!Array.isArray(props.groups) || !props.groups.length) return props
        const empty = new Set(props.groups.filter(group => group.count === 0).map(group => group.id))
        const rows = []
        const positions = new Map()
        for (const row of props.rows) {
            if (row?.type === "GROUP") {
                if (empty.has(row.id)) continue
                positions.set(row.id, rows.length)
            }
            const id = row?.userId ?? row?.user?.id
            const look = id && people[id] ? appearance(guild, id) : null
            const displayed = look?.iconChanged && row.type === "MEMBER"
                ? { ...row, iconRoleId: look.iconRole?.id ?? null } : row
            if ((look?.color || look?.clearColor) && row.type === "MEMBER") {
                rows.push({ ...displayed, colorString: look.color, colorRoleId: look.colorRoleId,
                    colorStrings: look.clearColor ? null : look.palette ?? { primaryColor: look.color, secondaryColor: null, tertiaryColor: null } })
            } else rows.push(displayed)
        }
        let offset = 0
        const groups = []
        for (const group of props.groups) {
            if (empty.has(group.id)) continue
            const index = positions.get(group.id) ?? offset
            groups.push(group.index === index ? group : { ...group, index })
            offset = index + (group.count ?? 0) + 1
        }
        return { ...props, rows, groups }
    }

    function hookList() {
        const original = members.getProps
        if (typeof original !== "function") return
        function displayProps(guild, ...args) {
            const props = original.call(this, guild, ...args)
            if (!active || !guild || !Array.isArray(props?.rows)) return props
            const user = common.UserStore.getCurrentUser()
            const status = user && ownStatus(user.id)
            const people = server(guild).people ?? {}
            const previous = cache.get(props)
            if (previous?.guild === guild && previous.status === status && previous.user === user && previous.rows === props.rows && previous.version === props.version) return previous.result
            const visible = withCurrentMember(props, guild, people, user, status)
            const others = { ...people }
            if (user) delete others[user.id]
            const moved = server(guild).hideOwner || Object.keys(people).length ? regroup(visible, others, guild) : visible
            const result = moved === props && !Object.keys(people).length ? props : alignGroups(moved, guild, people)
            cache.set(props, { guild, status, user, rows: props.rows, version: props.version, result })
            return result
        }
        members.getProps = displayProps
        restoreList = () => {
            if (members.getProps === displayProps) members.getProps = original
        }
    }

    function roleIcon(role) {
        if (role.image && /^\d+$/.test(role.id) && /^[a-f0-9_]+$/i.test(role.image))
            return h("img", { width: 14, height: 14, alt: "", src: "https://cdn.discordapp.com/role-icons/" + role.id + "/" + role.image + ".png?size=32" })
        const colors = [role.color, role.colors?.secondaryColor, role.colors?.tertiaryColor].filter(validColor)
        const background = colors.length > 1 ? "linear-gradient(90deg," + colors.join(",") + ")" : colors[0] || "var(--text-muted)"
        return role.icon || h("span", { className: "fr-dot", style: { background } })
    }

    const surfaces = {
        chat: ['[id^="message-username-"],h3,[class*="header_"]', '[class*="username_"],[class*="usernameGradient_"]'],
        member: ['[class*="member_"],[data-list-item-id^="members-"],[class*="content_"]', '[class*="name_"],[class*="username_"],[class*="nameAndDecorators_"] > :first-child'],
        voice: ['[class*="voiceUser_"],[class*="content_"]', '[class*="username_"],[class*="name_"]'],
        profile: ['[class*="userProfile"],[class*="outer_"],[class*="profile_"],[role="dialog"]', '[class*="nickname_"],[class*="displayName_"],[class*="globalName_"]']
    }

    function nameText(container) {
        if (!container) return null
        const nodes = [container, ...container.querySelectorAll("span,div,strong,bdi")]
        return nodes.reverse().find(node =>
            !node.children.length && node.textContent.trim() &&
            !node.closest('[class*="clanTag"],[class*="chiplet"],[class*="tagText"],[class*="botTag"],[class*="hiddenVisually"],[class*="decorator"],[aria-hidden="true"]') &&
            (node === container || /(?:^| )(?:name|username|nickname|displayName|globalName|usernameGradient)_/.test(node.className))
        )
    }

    let gradientStyles
    function applyNameColor(name, look, area) {
        if (name && look.clearColor) {
            name.classList.add("fr-neutral")
            return () => name.classList.remove("fr-neutral")
        }
        if (!name || !validColor(look.color)) return
        const secondary = look.palette?.secondaryColor
        if (!validColor(secondary)) {
            name.style.setProperty("--fr-color", look.color)
            name.classList.add("fr-colored")
            return () => {
                name.classList.remove("fr-colored")
                name.style.removeProperty("--fr-color")
            }
        }
        if (area === "member" && name.matches('[class*="usernameGradient_"]')) return
        if (!gradientStyles) {
            const sample = document.querySelector('[class*="usernameGradient_"],[class*="twoColorGradient_"],[class*="threeColorGradient_"]')
            const suffix = sample?.className?.match?.(/(?:username|twoColor|threeColor)Gradient_([\w-]+)/)?.[1]
            const keys = ["twoColorGradient", "threeColorGradient", "usernameGradient", "animateGradient", "convenienceGlowGradient", "convenienceGlowGradientActive"]
            gradientStyles = suffix ? Object.fromEntries(keys.map(key => [key, key + "_" + suffix])) :
                require("k103").findByProps("usernameGradient", "animateGradient")
        }
        if (!gradientStyles) return
        const styles = gradientStyles
        const tertiary = look.palette?.tertiaryColor
        const three = validColor(tertiary)
        const classes = [three ? styles.threeColorGradient : styles.twoColorGradient, styles.usernameGradient]
        const existing = name.classList.contains(styles.usernameGradient)
        if (!existing) classes.push(styles.animateGradient)
        if (area === "chat" && !existing) classes.push(styles.convenienceGlowGradient, styles.convenienceGlowGradientActive)
        const added = classes.filter(value => value && !name.classList.contains(value))
        const opposite = three ? styles.twoColorGradient : styles.threeColorGradient
        const removed = opposite && name.classList.contains(opposite)
        if (removed) name.classList.remove(opposite)
        name.classList.add(...added)
        const observer = new MutationObserver(() => {
            if (added.some(token => !name.classList.contains(token))) name.classList.add(...added)
        })
        observer.observe(name, { attributes: true, attributeFilter: ["class"] })
        const restore = [look.color, secondary, three ? tertiary : look.color].map((value, i) => {
            const property = "--custom-gradient-color-" + (i + 1)
            const before = name.style.getPropertyValue(property)
            name.style.setProperty(property, value)
            return () => {
                if (name.style.getPropertyValue(property) !== value) return
                if (before) name.style.setProperty(property, before)
                else name.style.removeProperty(property)
            }
        })
        return () => {
            observer.disconnect()
            name.classList.remove(...added)
            if (removed) name.classList.add(opposite)
            restore.forEach(reset => reset())
        }
    }

    function Decoration({ guild, user, area, serverProfile, messageId }) {
        const React = common.React
        React.useSyncExternalStore(subscribe, () => version)
        const ref = React.useRef(null)
        const look = appearance(guild, user)
        React.useLayoutEffect(() => {
            if (!ref.current || !look) return
            const [rootSelector, nameSelector] = surfaces[area]
            const root = area === "member"
                ? ref.current.closest('[class*="member_"],[data-list-item-id^="members-"]') ?? ref.current.closest(rootSelector)
                : area === "profile"
                    ? ref.current.closest('[class*="userProfile"],[role="dialog"]') ?? ref.current.closest(rootSelector)
                    : ref.current.closest(rootSelector)
            const container = area === "voice" ? ref.current.parentElement : root?.querySelector(nameSelector) ??
                (area === "chat" ? root?.closest('[id^="chat-messages-"],[class*="message_"]')?.querySelector('h3 [class*="username_"],h3 [class*="usernameGradient_"]') : null)
            if (area === "profile" && !root?.querySelector('[class*="roleListContainer_"]')) return
            const heading = area === "chat" && (document.getElementById("message-username-" + messageId) ??
                ref.current.closest("h3") ?? ref.current.closest('[id^="chat-messages-"]')?.querySelector("h3"))
            const author = heading && (heading.querySelector('[class*="username_"],[class*="usernameGradient_"]') ??
                heading.querySelector('[role="button"]'))
            const chatHeader = area === "chat" && (ref.current.closest("h3") ?? heading)
            if (chatHeader && look.iconChanged) chatHeader.classList.add("fr-replace-icon")
            const name = author || nameText(container)
            const override = author && look.color ? author : null
            if (override) {
                const stops = [look.color, look.palette?.secondaryColor, look.palette?.tertiaryColor].filter(validColor)
                override.style.setProperty("--fr-author", look.color)
                override.style.setProperty("--fr-paint", "linear-gradient(90deg," + (stops.length > 1 ? stops : [look.color, look.color]).join(",") + ")")
                override.classList.add("fr-author")
            }
            const reset = applyNameColor(name, look, area)
            if (look.hide && area === "member") root?.classList.add("fr-hide-owner")
            return () => {
                reset?.()
                if (chatHeader && look.iconChanged) chatHeader.classList.remove("fr-replace-icon")
                if (override) {
                    override.classList.remove("fr-author")
                    override.style.removeProperty("--fr-author")
                    override.style.removeProperty("--fr-paint")
                }
                if (look.hide && area === "member") root?.classList.remove("fr-hide-owner")
            }
        })
        if (active && area === "profile") return h(ProfileRoles, { guild, user, serverProfile, marker: ref, roles: look?.roles ?? [] })
        if (active && area === "chat" && look?.iconChanged) {
            const role = look.iconRole
            return h("span", { ref, className: "fr-icon-slot", hidden: !role },
                role && h("span", { className: "fr-name-icon", title: role.name, "aria-label": role.name }, roleIcon(role)))
        }
        if (!active || !look || (!look.color && !look.clearColor && !look.hide)) return null
        return h("span", { ref, hidden: true })
    }

    const button = (label, action, props = {}) => h("button", { type: "button", onClick: action, ...props }, label)
    const field = (label, input) => h("label", { className: "fr-field" }, label, input)
    const input = (value, change, props = {}) => h("input", { value, onChange: event => change(event.target.value), ...props })
    const colorPicker = (color, change) => h("div", { className: "fr-row" },
        input(validColor(color) ? color : "#8698ff", change, { type: "color", "aria-label": localize("Color picker") }),
        input(color, change, { maxLength: 7, placeholder: "#8698FF", "aria-label": "HEX" }))
    const administrator = 1n << 3n
    const manageRoles = 1n << 28n

    function grantsManagement(role) {
        const bits = role?.permissions
        if (!/^\d+$/.test(String(bits))) return false
        return (BigInt(bits) & (administrator | manageRoles)) !== 0n
    }

    function editableRoles(guild) {
        if (!hiddenMode()) return null
        const allowed = new Set()
        const me = common.UserStore.getCurrentUser()?.id
        if (!me) return allowed
        const owner = crownFor(guild) === me
        const assigned = visibleRoles(memberRoles(guild, me), server(guild).people?.[me])
        const roles = catalog(guild)
        const mine = roles.filter(role => assigned.has(role.id) && !role.id.startsWith("local-"))
        const everyone = common.GuildRoleStore.getSortedRoles(guild)?.find(role => role.id === guild)
        if (!owner && !mine.some(grantsManagement) && !grantsManagement(everyone)) return allowed
        const highest = mine[0]
        for (const role of roles) {
            if (role.managed) continue
            if (owner || (highest && role.position < highest.position)) allowed.add(role.id)
        }
        return allowed
    }

    function setRole(guild, user, id, enabled) {
        if (editableRoles(guild)?.has(id) === false) return
        const person = server(guild).people?.[user] ?? {}
        const roles = new Set(person.roles)
        const hidden = new Set(person.hiddenRoles)
        const real = common.GuildMemberStore.getMember(guild, user)?.roles?.includes(id)
        if (enabled && !real) roles.add(id)
        else roles.delete(id)
        if (!enabled && real) hidden.add(id)
        else hidden.delete(id)
        updatePerson(guild, user, { ...person, roles: [...roles], hiddenRoles: [...hidden], group: "" })
    }

    const removePath = "M4 4L12 12M4 12L12 4"

    function roleButtonHost(element, name) {
        let row
        for (let node = name.parentElement; node && element.contains(node); node = node.parentElement) {
            const style = getComputedStyle(node)
            if (!style.display.includes("flex") || !style.flexDirection.startsWith("row")) continue
            row ??= node
            if (parseFloat(style.borderTopWidth) || parseFloat(style.borderRadius)) return node
        }
        return row ?? name.parentElement
    }

    function icon(remove) {
        return h("svg", { width: remove ? 14 : 16, height: remove ? 14 : 16, viewBox: "0 0 16 16", "aria-hidden": true },
            h("path", { d: remove ? removePath : "M3 8H13M8 3V13",
                stroke: "currentColor", strokeWidth: remove ? 1.6 : 1.8, strokeLinecap: "round" }))
    }

    function orderProfileRoles(list, guild, user) {
        const allowed = editableRoles(guild)
        const hierarchy = catalog(guild)
        const rank = new Map(hierarchy.map((role, index) => [role.id, index - hierarchy.length - 1]))
        const original = new Map()
        const hidden = new Set(server(guild).people?.[user]?.hiddenRoles)
        function restore(element, state) {
            element.style.order = state.order
            element.classList.remove("fr-hidden-role")
            state.button?.remove()
            original.delete(element)
        }
        function arrange() {
            const assigned = new Set(memberRoles(guild, user))
            const byName = new Map()
            for (const role of hierarchy) {
                if (!assigned.has(role.id)) continue
                if (!byName.has(role.name)) byName.set(role.name, [])
                byName.get(role.name).push(role.id)
            }
            const elements = list.querySelectorAll(':scope > [class*="roleTag_"],:scope > [role="listitem"],:scope > .fr-inline > .fr-tag')
            const current = new Set(elements)
            for (const [element, state] of original) {
                if (!current.has(element)) restore(element, state)
            }
            for (const element of elements) {
                const name = element.querySelector('[class*="roleName_"]')
                const label = name?.textContent
                const id = element.dataset.frRole ?? byName.get(label)?.shift()
                const order = rank.get(id) ?? -1
                if (!id && !label) continue
                let state = original.get(element)
                if (state && state.id !== id) {
                    restore(element, state)
                    state = null
                }
                if (!state) {
                    state = { order: element.style.order, id }
                    original.set(element, state)
                }
                element.classList.toggle("fr-hidden-role", hidden.has(id))
                if (id && allowed?.has(id) !== false && !element.dataset.frRole && !hidden.has(id) && !element.contains(state.button ?? null)) {
                    const remove = document.createElement("button")
                    remove.type = "button"
                    remove.className = "fr-remove"
                    remove.innerHTML = `<svg width="14" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="${removePath}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
                    remove.title = allowed ? localize("Remove role") : localize("Hide role locally")
                    remove.setAttribute("aria-label", (allowed ? localize("Remove role ") : localize("Hide locally ")) + label)
                    remove.onmousedown = event => event.stopPropagation()
                    remove.onclick = event => {
                        event.preventDefault()
                        event.stopPropagation()
                        setRole(guild, user, id, false)
                    }
                    state.button = remove
                    roleButtonHost(element, name).append(remove)
                }
                element.style.order = String(order)
            }
        }
        arrange()
        const observer = new MutationObserver(arrange)
        observer.observe(list, { childList: true, subtree: true, characterData: true })
        return () => {
            observer.disconnect()
            for (const [element, state] of original) restore(element, state)
        }
    }

    function ProfileRoles({ guild, user, serverProfile, marker, roles }) {
        const { useLayoutEffect, useRef, useState } = common.React
        const hidden = hiddenMode()
        const allowed = editableRoles(guild)
        const showPlus = !hidden || allowed.size > 0
        const [target, setTarget] = useState(null)
        const [panel, setPanel] = useState("")
        const [nativePlus, setNativePlus] = useState(false)
        const anchor = useRef(null)
        useLayoutEffect(() => {
            const parent = marker.current?.closest('.user-profile-popout,.user-profile-modal-v2,[role="dialog"],[class*="userProfile"]')
            if (!parent) return
            const find = () => {
                const container = parent.querySelector('[class*="roleListContainer_"]')
                const list = container?.querySelector('[role="list"]')
                setTarget(list || container || null)
                setNativePlus(Boolean(container?.querySelector('[aria-label="Добавить роль"],[aria-label="Add Role" i],[class*="addButton_"]')))
            }
            find()
            const observer = new MutationObserver(find)
            observer.observe(parent, { childList: true, subtree: true })
            return () => observer.disconnect()
        }, [guild, user])
        useLayoutEffect(() => {
            if (hidden) setPanel("")
            if (target) return orderProfileRoles(target, guild, user)
        }, [target, guild, user, version])
        const custom = event => {
            event.preventDefault()
            event.stopPropagation()
            setPanel("custom")
        }
        const controls = h("div", { className: "fr-inline", onClick: event => event.stopPropagation() },
            ...roles.map(role => h("span", { className: "fr-tag", key: role.id, "data-fr-role": role.id, role: "listitem", title: role.name },
                roleIcon(role), h("span", { className: "fr-label" }, role.name),
                allowed?.has(role.id) !== false && button(icon(true), () => setRole(guild, user, role.id, false), {
                    className: "fr-remove", "aria-label": (hidden ? localize("Remove role ") : localize("Remove local role ")) + role.name
                }))),
            showPlus && button(icon(false), event => {
                if (!hidden && event.shiftKey) custom(event)
                else setPanel(panel ? "" : "roles")
            }, {
                className: nativePlus && !hidden ? "fr-plus fr-local" : "fr-plus", ref: anchor, title: hidden ? localize("Add Role") : localize("Add role locally · Right-click for colors and custom roles"),
                "aria-label": hidden ? localize("Add Role") : localize("Add role locally"), "aria-expanded": Boolean(panel),
                "aria-haspopup": "dialog", onContextMenu: hidden ? undefined : custom
            }),
            showPlus && panel && h(Popup, { guild, user, anchor, panel, close: () => setPanel("") }))
        return h(common.React.Fragment, null, h("span", { ref: marker, hidden: true }),
            target ? common.ReactDOM.createPortal(controls, target) : serverProfile ? h("div", { className: "fr-fallback" }, controls) : null)
    }

    function Popup({ guild, user, anchor, panel, close }) {
        const React = common.React
        const ref = React.useRef(null)
        React.useLayoutEffect(() => {
            const box = ref.current
            const trigger = anchor.current
            if (!box || !trigger) return
            box.showPopover()
            function align() {
                const rect = trigger.getBoundingClientRect()
                const pad = 8
                const below = innerHeight - rect.bottom - pad * 2
                const above = rect.top - pad * 2
                const up = below < 300 && above > below
                box.style.maxHeight = Math.max(90, up ? above : below) + "px"
                box.style.left = Math.max(pad, Math.min(rect.right - box.offsetWidth, innerWidth - box.offsetWidth - pad)) + "px"
                box.style.top = Math.max(pad, up ? rect.top - box.offsetHeight - 6 : rect.bottom + 6) + "px"
            }
            const outside = event => {
                if (!box.contains(event.target) && !trigger.contains(event.target)) close()
            }
            const dismiss = event => {
                if (event.key !== "Escape") return
                event.preventDefault()
                event.stopPropagation()
                close()
                trigger.focus({ preventScroll: true })
            }
            align()
            const observer = new ResizeObserver(align)
            observer.observe(box)
            window.addEventListener("resize", align)
            document.addEventListener("scroll", align, true)
            document.addEventListener("pointerdown", outside, true)
            window.addEventListener("keydown", dismiss, true)
            box.querySelector("input")?.focus({ preventScroll: true })
            return () => {
                observer.disconnect()
                window.removeEventListener("resize", align)
                document.removeEventListener("scroll", align, true)
                document.removeEventListener("pointerdown", outside, true)
                window.removeEventListener("keydown", dismiss, true)
                if (box.matches(":popover-open")) box.hidePopover()
            }
        }, [panel])
        return h("div", { ref, className: "fr-popup", role: "dialog", popover: "manual", "aria-label": hiddenMode() ? localize("Roles") : localize("Local roles"),
            onKeyDown: e => e.stopPropagation(), onMouseDown: e => e.stopPropagation(), onClick: e => e.stopPropagation() },
            h(panel === "custom" ? CustomRoles : Picker, { guild, user, close }))
    }

    function Picker({ guild, user, close }) {
        const React = common.React
        const [query, setQuery] = React.useState("")
        const [focus, setFocus] = React.useState(-1)
        const results = React.useRef(null)
        const assigned = visibleRoles(common.GuildMemberStore.getMember(guild, user)?.roles ?? [], server(guild).people?.[user])
        const term = query.trim().toLowerCase()
        const allowed = editableRoles(guild)
        const options = catalog(guild).filter(role => allowed?.has(role.id) !== false && !assigned.has(role.id) && role.name.toLowerCase().includes(term))
        function select(role) {
            if (!role) return
            setRole(guild, user, role.id, true)
            close()
        }
        function navigate(e) {
            if (e.isComposing || !options.length) return
            if (e.key === "Enter") {
                e.preventDefault()
                select(options[Math.max(0, focus)])
            }
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
            e.preventDefault()
            const down = e.key === "ArrowDown"
            const next = focus < 0 ? (down ? 0 : options.length - 1) : (focus + (down ? 1 : -1) + options.length) % options.length
            setFocus(next)
            results.current?.children[next]?.scrollIntoView({ block: "nearest" })
        }
        return h(React.Fragment, null,
            input(query, value => {
                setQuery(value)
                setFocus(-1)
                if (results.current) results.current.scrollTop = 0
            }, { placeholder: localize("Role"), "aria-label": localize("Role"), className: "fr-search", onKeyDown: navigate, autoComplete: "off" }),
            options.length ? h("div", { ref: results, className: "fr-results" },
                ...options.map((role, i) => button([h("span", { className: "fr-icon", key: "icon" }, roleIcon(role)),
                    h("span", { className: "fr-label", key: "name" }, role.name)], () => select(role), {
                    key: role.id, className: "fr-choice" + (focus === i ? " fr-current" : ""), title: role.name,
                    onMouseMove: () => focus !== i && setFocus(i)
                }))) : h("div", { className: "fr-empty", role: "status" }, localize("No items to display")))
    }

    function CustomRoles({ guild, user, close }) {
        const { useState } = common.React
        const data = server(guild)
        const person = data.people?.[user] ?? {}
        const roles = data.roles ?? []
        const [color, setColor] = useState(person.color || "")
        const [draft, setDraft] = useState(null)
        const [confirm, setConfirm] = useState(false)
        const [error, setError] = useState("")
        function edit(patch) {
            setDraft({ ...draft, ...patch })
            setError("")
            setConfirm(false)
        }
        function remove() {
            if (!confirm) return setConfirm(true)
            const people = {}
            for (const [id, value] of Object.entries(data.people ?? {})) {
                const remaining = (value.roles ?? []).filter(role => role !== draft.id)
                if (remaining.length || value.crown || value.color || value.group || value.hiddenRoles?.length) people[id] = { ...value, roles: remaining }
            }
            save(guild, { ...data, people, roles: roles.filter(role => role.id !== draft.id) })
            close()
        }
        function commit() {
            if (!draft) {
                if (color && !validColor(color)) return setError(localize("Enter a color in #RRGGBB format."))
                updatePerson(guild, user, { ...person, color })
            } else {
                if (!draft.name.trim()) return setError(localize("Enter a role name."))
                if (!validColor(draft.color)) return setError(localize("Enter a color in #RRGGBB format."))
                const position = Number(draft.position)
                if (draft.position === "" || !Number.isInteger(position) || position < 0 || position > 9999) return setError(localize("Enter a priority from 0 to 9999."))
                const role = { ...draft, id: draft.id || "local-" + crypto.randomUUID(), position, name: draft.name.trim(), icon: draft.icon.trim() }
                const assigned = draft.id ? person : { ...person, roles: [...person.roles ?? [], role.id] }
                updatePerson(guild, user, assigned, { roles: [...roles.filter(item => item.id !== role.id), role] })
            }
            close()
        }
        const controls = draft ? [
            field(localize("Name"), input(draft.name, name => edit({ name }), { maxLength: 100 })),
            field(localize("Color"), colorPicker(draft.color, color => edit({ color }))),
            field(localize("Icon"), input(draft.icon, icon => edit({ icon }), { maxLength: 16, placeholder: "✦" })),
            field(localize("Priority"), input(draft.position, position => edit({ position }), { type: "number", min: 0, max: 9999 })),
            draft.id && button(confirm ? localize("Confirm removal for everyone") : localize("Delete role"), remove)
        ] : [
            field(localize("Nickname color"), colorPicker(color, setColor)),
            button(localize("Use role color"), () => setColor("")),
            ...roles.map(role => button(localize("Edit · ") + role.name, () => edit(role), { key: role.id })),
            button(localize("Create custom role"), () => edit({ name: "", icon: "", color: "#8698ff", position: 1000 }))
        ]
        return h("div", { className: "fr-editor" }, ...controls,
            error && h("div", { role: "alert" }, error),
            h("div", { className: "fr-row" }, button(draft ? localize("Back") : localize("Cancel"), draft ? () => {
                setDraft(null)
                setError("")
                setConfirm(false)
            } : close), button(localize("Save"), commit, { className: "fr-save" })))
    }

    function menu(items, guild, user) {
        if (!guild || !user?.id || !common.GuildStore.getGuild(guild)) return
        const data = server(guild)
        const { MenuItem, MenuCheckboxItem } = common.Menu
        const checked = crownFor(guild) === user.id
        if (hiddenMode()) return
        items.push(h(MenuCheckboxItem, {
            id: "fr-crown", key: "fr-crown", checked, label: localize("Owner crown"),
            action: () => toggleCrown(guild, user.id)
        }))
        const resetActions = []
        if (data.people?.[user.id]) {
            resetActions.push(h(MenuItem, { id: "fr-reset", key: "fr-reset", color: "danger", label: localize("Reset member"),
                action: () => updatePerson(guild, user.id, null) }))
        }
        if (data.hideOwner || data.roles?.length || Object.keys(data.people ?? {}).length) {
            resetActions.push(h(MenuItem, { id: "fr-clear", key: "fr-clear", label: localize("Reset server"), color: "danger" },
                h(MenuItem, { id: "fr-confirm", label: localize("Delete all FakeRoles settings for this server"), color: "danger", action: () => save(guild, {}) })))
        }
        if (resetActions.length) {
            items.push(h(MenuItem, { key: "fake-roles", id: "fake-roles", label: "FakeRoles" }, ...resetActions))
        }
    }

    const css = `
.fr-inline{display:contents}
.fr-fallback{display:flex;align-items:center;flex-wrap:wrap;gap:4px}
.fr-hidden-role{display:none!important}
.fr-neutral{background-image:none!important;color:var(--text-default,#dbdee1)!important;-webkit-text-fill-color:currentColor!important}
.fr-tag,.fr-plus,.fr-remove,.fr-icon,.fr-choice,.fr-row{display:flex;align-items:center}
.fr-plus,.fr-remove,.fr-choice{background:none;border:none;cursor:pointer;padding:0;color:var(--interactive-normal,#b5bac1);justify-content:center}
.fr-plus{width:24px;height:24px;flex-shrink:0;border-radius:6px;align-self:center}
.fr-local{color:var(--text-link,#82a8ff);position:relative}
.fr-local:after{content:"";position:absolute;bottom:2px;right:2px;width:4px;height:4px;border-radius:50%;background:currentColor}
.fr-plus:hover,.fr-choice:hover,.fr-current{background:var(--background-mod-subtle,#8882);color:var(--interactive-hover,#fff)}
.fr-tag{box-sizing:border-box;gap:4px;padding:3px 6px;min-width:0;max-width:100%;height:24px;align-self:center;border:1px solid var(--border-subtle,#8884);border-radius:8px;color:var(--text-default,#eee);font:500 12px/16px var(--font-primary,sans-serif)}
.fr-remove{width:14px;height:16px;flex:none;color:var(--text-muted)}
.fr-remove:hover{color:var(--text-default,#fff)}
.fr-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.fr-dot{display:inline-block;width:12px;height:12px;border-radius:50%;flex:none}
.fr-icon{width:18px;justify-content:center;flex:none}
.fr-popup{position:fixed;inset:auto;margin:0;padding:8px;box-sizing:border-box;width:min(268px,calc(100vw - 16px));background:var(--background-base-lowest,var(--background-floating,#0b0b0d));border:1px solid var(--border-subtle,#333);border-radius:10px;box-shadow:var(--shadow-high,0 6px 24px #0005);color:var(--text-default,#eee);font:500 14px/20px var(--font-primary,sans-serif);overflow:auto;overscroll-behavior:contain}
.fr-popup:popover-open{display:flex;flex-direction:column;gap:6px}
.fr-popup input{box-sizing:border-box;padding:8px 11px;border:1px solid var(--border-strong,#8886);background:var(--background-base-lowest,#0b0b0d);color:inherit;border-radius:8px;min-width:0;font:inherit}
.fr-popup .fr-search{flex:none;width:100%;height:40px;font-size:15px}
.fr-popup input:focus{border-color:#5865f2;outline:1px solid #5865f2;outline-offset:0}
.fr-empty{text-align:center;color:var(--text-muted);font-size:16px;font-weight:600;font-style:italic;padding:18px 0 13px}
.fr-results{overflow:auto;max-height:264px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--border-strong,#8886) transparent}
.fr-choice{width:100%;padding:7px 8px;gap:8px;justify-content:flex-start;border-radius:5px;font:inherit}
.fr-choice:active,.fr-plus:active{background:var(--background-mod-strong,#8885)}
.fr-row{gap:6px}
.fr-editor,.fr-field{display:grid;gap:8px;min-width:0}
.fr-field{gap:4px}
.fr-editor input:not([type=color]){flex:1}
.fr-editor input[type=color]{height:38px;width:40px;padding:2px;cursor:pointer}
.fr-editor button{padding:7px 8px;border-radius:6px;background:var(--background-mod-subtle,#8883);font:inherit;color:inherit;cursor:pointer;overflow-wrap:anywhere;flex:1}
.fr-editor button:hover{background:var(--background-mod-strong,#8885)}
.fr-editor .fr-save{background:var(--brand-500,#5865f2);color:white}
.fr-editor [role=alert]{color:var(--text-danger,#ef7777)}

 .fr-replace-icon :is([class*="roleIcon"],[aria-label^="Значок роли,"],[aria-label^="Role icon,"],img[src*="/role-icons/"]):not(.fr-icon-slot *){display:none!important}
.fr-icon-slot:not([hidden]),.fr-name-icon{display:inline-flex;align-items:center;vertical-align:middle;line-height:1}
.fr-name-icon{margin-inline:4px 0;font-size:16px}
.fr-name-icon img{width:1em;height:1em;object-fit:contain}
.fr-author,.fr-author *{text-decoration-color:var(--fr-author)!important}
.fr-author:is(:hover,:focus-visible),.fr-author:is(:hover,:focus-visible) *{text-decoration-line:none!important}
.fr-author:is(:hover,:focus-visible){box-shadow:inset 0 -1px 0 var(--fr-author)!important}
.fr-author,.fr-author :is([class*="usernameGradient_"],[class*="twoColorGradient_"],[class*="threeColorGradient_"]){color:var(--fr-author)!important;background-image:var(--fr-paint)!important;background-clip:text!important;-webkit-text-fill-color:transparent!important}
.fr-colored{color:var(--fr-color)!important;-webkit-text-fill-color:var(--fr-color)!important;background-image:none!important}
.fr-hide-owner :is([class*="ownerIcon"],[class*="ownerCrown"],[class*="OwnerIcon"],svg[aria-label*="Server Owner" i],svg[aria-label*="владелец сервера" i]){display:none!important}
`
    function decorate(area, user, guild, serverProfile = false, messageId) {
        return user && guild && active ? h(Decoration, { area, user, guild, serverProfile, messageId }) : null
    }

    module.exports = { default: definePlugin({
        name: "FakeRoles",
        version: "1.2.3",
        get description() {
            return ({
                ru: "Позволяет менять роли, цвет ника и корону владельца сервера. Изменения видны только вам.",
                tr: "Rolleri, takma ad rengini ve sunucu sahibi tacını değiştirebilirsin. Değişiklikleri yalnızca sen görürsün.",
                es: "Permite cambiar los roles, el color del apodo y la corona del propietario del servidor. Solo tú ves los cambios.",
                fr: "Modifiez les rôles, la couleur du pseudo et la couronne du propriétaire du serveur. Ces changements sont visibles de vous seul."
            })[language()] || "Change roles, nickname colors and the server owner’s crown. Only you can see the changes."
        },
        authors: [{ name: "yaw", id: 1216707199741591642n }],
        tags: ["Appearance", "Roles", "Servers"],
        enabledByDefault: true,
        dependencies: ["ForceOwnerCrown"],
        permissionRoles,
        permissionColor,
        permissionOwner(guild, user) {
            if (active && common.GuildStore.getGuild(guild)?.ownerId) return crownFor(guild) === user
        },
        permissionSubscribe: subscribe,
        permissionVersion: () => version,
        settings,
        hiddenProfile(props) {
            return decorate("profile", props.userId, currentGuild())
        },
        contextMenus: {
            "user-context": (items, props) => menu(items, props.guildId ?? props.guild?.id ?? (props.channel ? props.channel.guild_id : currentGuild()), props.user),
            "guild-context": (items, { guild }) => menu(items, guild?.id, common.UserStore.getCurrentUser())
        },
        patches: [{
            find: "#{intl::GUEST_NAME_SUFFIX})]",
            replacement: {
                match: /(getName\((\i)\).{0,140}?#{intl::GUEST_NAME_SUFFIX}\)\]\}\):"")\]/,
                replace: "$1,$self.renderVoiceRow($2?.id,arguments[0])]"
            }
        }],
        renderVoiceRow(user, props) {
            return decorate("voice", user, props?.guildId ?? props?.channel?.guild_id ?? currentGuild())
        },
        renderMemberListDecorator: props => props.type !== "dm" && decorate("member", props.user?.id, props.guildId ?? props.channel?.guild_id ?? currentGuild()),
        renderMessageDecoration: ({ message, channel }) => decorate("chat", message?.author?.id, channel?.guild_id ?? message?.guild_id ?? common.ChannelStore.getChannel(message?.channel_id)?.guild_id, false, message?.id),
        renderProfileCollection: { priority: 10, render: props => !props.isSideBar && decorate("profile", props.user?.id ?? props.currentUser?.id, props.guildId ?? props.guild?.id ?? currentGuild(), Boolean(props.guildId ?? props.guild?.id)) },
        renderProfileSection: { priority: 10, render: props => decorate("profile", props.userId, currentGuild()) },
        start() {
            if (active) return
            active = true
            style = document.createElement("style")
            style.textContent = css
            document.head.append(style)
            unsubscribeVisibility = visibility?.onHiddenChange(refresh)
            hookOwner()
            hookColors()
            hookList()
            common.GuildRoleStore.addChangeListener(refresh)
            common.GuildMemberStore.addChangeListener?.(updateMembers)
            common.PresenceStore.addChangeListener(updateStatus)
            common.UserSettingsProtoStore?.addChangeListener?.(updateStatus)
            refresh()
        },
        stop() {
            active = false
            common.GuildRoleStore.removeChangeListener(refresh)
            common.GuildMemberStore.removeChangeListener?.(updateMembers)
            common.PresenceStore.removeChangeListener(updateStatus)
            common.UserSettingsProtoStore?.removeChangeListener?.(updateStatus)
            unsubscribeVisibility?.()
            restoreOwner?.()
            restoreColors?.()
            restoreList?.()
            style?.remove()
            refresh()
        }
    }) }
}
