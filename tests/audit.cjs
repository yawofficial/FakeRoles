const fs = require("node:fs")
const {test} = require("node:test")
const base = fs.readFileSync("tests/regression.cjs","utf8").split("let cases=0")[0]
const setup = new Function("require",base.replace("k29:", "k12:global.visibility,k29:").replace("nameText};module.exports","nameText,editableRoles,Picker,CustomRoles,Decoration,applyNameColor,roleIcon,Popup,orderProfileRoles};module.exports")+
"return {...moduleUnderTest.test,common,settings,plugin,force,roles,user,view,fixture,verify,events}")
const assert = require("node:assert/strict")
function check(title, run) {
    test(title, () => {
        let notify
        global.visibility={hidden:false,getIsEndcordHidden:()=>visibility.hidden,onHiddenChange(fn){notify=fn;return ()=>notify=null},toggle(){this.hidden=!this.hidden;notify()}}
        const env = setup(require)
        const records = {}
        env.common.GuildMemberStore.getMember = (guild,id) => records[id] ?? {roles:[]}
        const slots = []
        let index = 0
        env.common.React = {
            createElement:(type, props, ...children)=>({type,props:props??{},children}),
            useState(value) {
                const i=index++
                if (!(i in slots)) slots[i]=value
                return [slots[i],v=>slots[i]=v]
            },
            useRef:()=>({current:null}),useSyncExternalStore(){},useLayoutEffect(){}
        }
        env.common.Menu={MenuItem:"item",MenuCheckboxItem:"checkbox"}
        env.common.SelectedGuildStore={getGuildId:()=>"g"}
        function render(component, user="me"){
            index=0
            return component({guild:"g",user,close:()=>{}})
        }
        try { run({...env,records,render}) } finally {env.plugin.stop()}
    })
}
check("self demotion after hiding highest role",({fixture,records,setRole,verify})=>{
    const p=fixture([1,1,1])
    p.rows[1].userId="me"
    records.me={roles:["owner","admin"]}
    setRole("g","me","owner",false)
    assert.equal(verify(p).groups.at(-1).count,2)
})
check("new group for another member when nobody has that role",({fixture,setRole,verify})=>{
    const p=fixture([1,1,1])
    p.rows.splice(0,2)
    p.groups.shift()
    setRole("g","admin0","owner",true)
    assert.equal(verify(p).rows[0].id,"owner")
})
check("last hidden role falls back to online",({fixture,setRole,verify,records})=>{
    records.owner0={roles:["owner"]}
    setRole("g","owner0","owner",false)
    assert.equal(verify(fixture([1,1])).groups.at(-1).count,2)
})
check("offline member stays offline",({fixture,setRole,verify})=>{
    const p=fixture([1,1])
    p.groups[1].id=p.rows[2].id="offline"
    p.rows[3].hoistRoleId=null
    setRole("g","contributor0","owner",true)
    assert.equal(verify(p).groups.find(g=>g.id==="offline")?.count,1)
    assert.equal(p.rows[3].userId,"contributor0")
    assert.equal(verify(p).rows.at(-1).userId,"contributor0")
})
check("neutral nickname marker after final color removed",({records,Decoration,setRole})=>{
    records.me={roles:["owner"]}
    setRole("g","me","owner",false)
    assert.ok(Decoration({area:"chat",guild:"g",user:"me"}))
})
check("real role update invalidates local palette",({records,setRole,appearance,common,plugin})=>{
    let listener
    common.GuildMemberStore.addChangeListener=fn=>listener=fn
    plugin.stop()
    plugin.start()
    records.me={roles:[]}
    setRole("g","me","staff",true)
    assert.equal(appearance("g","me").colorRoleId,"staff")
    records.me={roles:["owner"]}
    listener?.()
    assert.equal(appearance("g","me").colorRoleId,null)
})
check("FakeRoles submenu is shown only when there are reset actions",({plugin,save})=>{
    const menu=id=>{
        const items=[]
        plugin.contextMenus["user-context"](items,{guildId:"g",user:{id}})
        assert.equal(items[0].props.id,"fr-crown")
        return items[1]?.children.map(child=>child.props.id) ?? []
    }
    assert.deepEqual(menu("me"),[])
    save("g",{roles:[{id:"custom",name:"Custom"}]})
    assert.deepEqual(menu("me"),["fr-clear"])
    save("g",{people:{me:{color:"#ffffff"}}})
    assert.deepEqual(menu("me"),["fr-reset","fr-clear"])
    assert.deepEqual(menu("other"),["fr-clear"])
    save("g",{hideOwner:true})
    assert.deepEqual(menu("me"),["fr-clear"])
    save("g",{})
    assert.deepEqual(menu("me"),[])
})
check("crown, owner hiding, reset member and reset guild",({plugin,force,settings,user})=>{
    function menu(u=user){
        const items=[]
        plugin.contextMenus["user-context"](items,{guildId:"g",user:u})
        return items
    }
    const owner={id:"other"}
    const selected=u=>force.isGuildOwner({guildId:"g",user:u})
    assert.equal(menu(owner)[0].props.checked,true)
    menu(owner)[0].props.action()
    assert.equal(selected(owner),false)
    menu(owner)[0].props.action()
    menu()[0].props.action()
    assert.equal(selected(owner),false)
    assert.equal(selected(user),true)
    visibility.toggle()
    assert.equal(menu(owner).length,0)
    assert.equal(menu().length,0)
    assert.equal(plugin.hiddenProfile({userId:"me"}).props.user,"me")
    visibility.toggle()
    menu()[0].props.action()
    assert.equal(selected(owner),true)
    menu()[0].props.action()
    menu({id:"third"})[0].props.action()
    assert.equal(selected(user),false)
    assert.equal(selected({id:"third"}),true)
    menu({id:"third"})[1].children[0].props.action()
    assert.equal(selected(owner),true)
    menu(owner)[0].props.action()
    menu()[1].children.find(child=>child.props.id==="fr-clear").children[0].props.action()
    assert.deepEqual(settings.servers,{})
})
check("picker search, empty state, wrap up, Enter, IME",({render,Picker,settings})=>{
    const input=()=>render(Picker).children[0].props
    const key=(key,isComposing=false)=>input().onKeyDown({key,isComposing,preventDefault(){}})
    input().onChange({target:{value:"nothing"}})
    assert.equal(render(Picker).children[1].props.role,"status")
    key("Enter")
    input().onChange({target:{value:" A "}})
    key("ArrowUp")
    key("Enter",true)
    assert.deepEqual(settings.servers,{})
    key("Enter")
    assert.deepEqual(settings.servers.g.people.me.roles,["staff"])
})
check("custom role validation, create, edit, confirm delete",({render,CustomRoles,settings})=>{
    const tree=()=>render(CustomRoles)
    const click=label=>tree().children.flatMap(x=>[x,...x?.children??[]]).find(x=>x?.children?.[0]===label).props.onClick()
    const field=(i,value)=>tree().children[i].children[1].props.onChange({target:{value}})
    click("Create custom role")
    click("Save")
    assert.equal(tree().children.at(-2).props.role,"alert")
    field(0," Test ")
    field(3,"10000")
    click("Save")
    assert.deepEqual(settings.servers,{})
    field(3,"55")
    click("Save")
    assert.equal(settings.servers.g.roles[0].name,"Test")
    field(0,"New")
    click("Back")
    click("Edit · Test")
    field(0,"New")
    click("Save")
    assert.equal(settings.servers.g.roles[0].name,"New")
    click("Back")
    click("Edit · New")
    click("Delete role")
    assert.equal(settings.servers.g.roles.length,1)
    click("Confirm removal for everyone")
    assert.deepEqual(settings.servers,{})
})
check("icons, gradients, cleanup",({roleIcon,applyNameColor})=>{
    assert.equal(roleIcon({id:"42",image:"abc"}).type,"img")
    assert.equal(roleIcon({icon:"X"}),"X")
    assert.match(roleIcon({color:"#ffffff",colors:{secondaryColor:"#333333"}}).props.style.background,/linear-gradient/)
    document.querySelector=()=>({className:"usernameGradient_abc"})
    global.MutationObserver=class{observe(){} disconnect(){}}
    const props=new Map(), classes=new Set()
    const node={matches:()=>false,classList:{contains:x=>classes.has(x),add:(...args)=>args.forEach(x=>classes.add(x)),remove:(...args)=>args.forEach(x=>classes.delete(x))},style:{getPropertyValue:k=>props.get(k),setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)}}
    for(const palette of [null,{secondaryColor:"#333333"},{secondaryColor:"#333333",tertiaryColor:"#111111"}]){
        const reset=applyNameColor(node,{color:"#ffffff",palette},"chat")
        assert.ok(classes.has(palette?"animateGradient_abc":"fr-colored"))
        reset()
        assert.equal(classes.size+props.size,0)
    }
})

check("existing offline row clears activities and stream",({common,view})=>{
    common.PresenceStore.getStatus=()=>"invisible"
    const row={type:"MEMBER",userId:"me",status:"offline",activities:[1],applicationStream:{},isMobileOnline:true}
    const result=view({rows:[{type:"GROUP",id:"offline"},row],groups:[{id:"offline",count:1}]})
    assert.deepEqual(result.rows[1].activities,[])
    assert.equal(result.rows[1].applicationStream,null)
    assert.equal(result.rows[1].isMobileOnline,false)
})
check("hide real crown with no other changes",({fixture,save,view})=>{
    const p=fixture([1])
    p.rows[1].userId="other"
    p.rows[1].isOwner=true
    save("g",{hideOwner:true})
    assert.equal(view(p).rows[1].isOwner,false)
})
check("profile, member, message, voice hooks and DM isolation",({plugin,user,common})=>{
    common.ChannelStore={getChannel:()=>({})}
    assert.equal(plugin.renderMessageDecoration({message:{author:user}}),null)
    assert.equal(plugin.renderMemberListDecorator({type:"dm",user}),false)
    assert.equal(plugin.renderVoiceRow("me",{guildId:"g"}).props.area,"voice")
    assert.equal(plugin.renderMessageDecoration({message:{author:user,guild_id:"g"}}).props.area,"chat")
    assert.equal(plugin.renderMemberListDecorator({user}).props.area,"member")
    assert.equal(plugin.renderProfileSection.render({userId:"me"}).props.area,"profile")
    assert.equal(plugin.renderProfileCollection.render({user}).props.area,"profile")
    assert.equal(plugin.renderProfileCollection.render({user,isSideBar:true}),false)
})
check("HEX validation, override, reset",({render,CustomRoles,appearance})=>{
    const tree=()=>render(CustomRoles)
    const commit=()=>tree().children.at(-1).children[1].props.onClick()
    const change=value=>tree().children[0].children[1].children[1].props.onChange({target:{value}})
    change("red")
    commit()
    assert.equal(tree().children.at(-2).props.role,"alert")
    change("#123abc")
    commit()
    assert.equal(appearance("g","me").color,"#123abc")
    tree().children[1].props.onClick()
    commit()
    assert.equal(appearance("g","me"),null)
})
check("popup alignment, Escape, focus, outside click, cleanup",({Popup,common})=>{
    const handlers=new Map()
    let cleanup,closed=0,focused=0
    const box={style:{},showPopover(){},hidePopover(){},matches:()=>true,offsetWidth:260,offsetHeight:200,querySelector:()=>null,contains:()=>false}
    const trigger={focus(){focused++},contains:()=>false,getBoundingClientRect:()=>({top:500,bottom:520,right:790})}
    global.innerHeight=540
    global.innerWidth=800
    global.window={addEventListener:(k,v)=>handlers.set(k,v),removeEventListener:k=>handlers.delete(k)}
    Object.assign(document,window)
    global.ResizeObserver=class{observe(){} disconnect(){}}
    common.React.useRef=()=>({current:box})
    common.React.useLayoutEffect=fn=>cleanup=fn()
    Popup({guild:"g",user:"me",anchor:{current:trigger},panel:"roles",close:()=>closed++})
    assert.equal(box.style.top,"294px")
    handlers.get("keydown")({key:"Escape",preventDefault(){},stopPropagation(){}})
    handlers.get("pointerdown")({})
    assert.equal(focused,1)
    assert.equal(closed,2)
    cleanup()
    assert.equal(handlers.size,0)
})
check("role order, native button placement and cleanup",({records,orderProfileRoles})=>{
    records.me={roles:["staff"]}
    global.MutationObserver=class{observe(){} disconnect(){}}
    global.getComputedStyle=()=>({display:"flex",flexDirection:"row",borderTopWidth:"1px"})
    const host={append(button){this.button=button}}
    document.createElement=()=>({setAttribute(){},remove(){delete host.button}})
    const native={dataset:{},style:{order:""},classList:{toggle(){},remove(){}},querySelector:()=>({textContent:"staff",parentElement:host}),contains:v=>v===host}
    const local={...native,style:{order:""},dataset:{frRole:"owner"},querySelector:()=>null}
    const cleanup=orderProfileRoles({querySelectorAll:()=>[native,local]},"g","me")
    assert.ok(+local.style.order < +native.style.order)
    assert.equal(host.button.className,"fr-remove")
    cleanup()
    assert.equal(native.style.order,"")
    assert.equal(host.button,undefined)
})
check("100000 loaded members, cached repeat, immutable source",({fixture,setRole,view})=>{
    const p=fixture([1,99999])
    setRole("g","contributor99998","owner",true)
    const result=view(p)
    assert.equal(result.groups[0].count,2)
    assert.equal(result.rows[1].userId,"contributor99998")
    assert.equal(result.rows.length,100004)
    assert.equal(result,view(p))
    assert.equal(p.rows.length,100002)
})
check("50 stop/start cycles with repeated start",({plugin,events})=>{
    for(let i=0;i<50;i++){
        plugin.stop()
        assert.equal(events.size,0)
        plugin.start()
        plugin.start()
        assert.equal(events.size,2)
    }
})
check("simultaneous promotion, demotion, crown and multiple new groups",({records,fixture,save,verify})=>{
    const p=fixture([2,2])
    records.owner0={roles:["owner","staff"]}
    records.contributor0={roles:["contributor","admin"]}
    save("g",{people:{owner0:{hiddenRoles:["owner"]},contributor0:{hiddenRoles:["contributor"]},contributor1:{roles:["owner"],crown:true}}})
    const result=verify(p)
    assert.deepEqual(result.groups.map(g=>g.id),["owner","admin","staff","online"])
    assert.equal(result.rows.find(row=>row.userId==="contributor1").isOwner,true)
})

check("F8 checks permissions, hierarchy, managed roles and action guard",({roles,records,editableRoles,setRole,save,settings,Picker,render})=>{
    roles[2].permissions="268435456"
    roles[3].managed=true
    roles[5].permissions=8n
    records.me={roles:["staff"]}
    visibility.toggle()
    assert.equal(editableRoles("g").size,0)
    visibility.toggle()
    setRole("g","me","admin",true)
    visibility.toggle()
    assert.deepEqual([...editableRoles("g")],["staff","donor","booster","support"])
    const options=render(Picker,"test").children[1].children.map(x=>x.props.title)
    assert.deepEqual(options,["staff","donor","booster","support"])
    setRole("g","test","owner",true)
    assert.equal(settings.servers.g.people.test,undefined)
    setRole("g","test","staff",true)
    assert.deepEqual(settings.servers.g.people.test.roles,["staff"])
    save("g",{people:{me:{roles:["donor"]}}})
    assert.ok(editableRoles("g").has("donor"))
    save("g",{people:{me:{roles:["donor"],hiddenRoles:["staff"]}}})
    assert.deepEqual([...editableRoles("g")],["booster","support"])
    save("g",{people:{me:{crown:true}}})
    assert.equal(editableRoles("g").size,7)
    visibility.toggle()
    assert.equal(editableRoles("g"),null)
})
check("no global role fallback and permission controls on server",({render,Decoration,setRole,common,roles})=>{
    roles[2].permissions=8n
    setRole("g","me","admin",true)
    setRole("g","me","staff",true)
    const profile=()=>{const v=Decoration({area:"profile",guild:"g",user:"me"});return JSON.stringify(render(()=>v.type(v.props)))}
    assert.doesNotMatch(profile(),/fr-tag|fr-plus/)
    common.ReactDOM={createPortal:x=>x}
    const state=common.React.useState
    common.React.useState=v=>v===null?[{},()=>{}]:state(v)
    visibility.toggle()
    assert.match(profile(),/fr-plus/)
    assert.equal(profile().match(/fr-remove/g).length,1)
    visibility.toggle()
    assert.equal(profile().match(/fr-remove/g).length,2)
})
check("RoleColorEverywhere sync and teardown",({common,plugin,setRole,save,records})=>{
    plugin.stop()
    common.ChannelStore={getChannel:id=>id==="channel"?{guild_id:"g"}:null}
    common.GuildStore.getGuild=id=>id==="g"?{id,ownerId:"other"}:null
    const original=()=>"#123456"
    const colors=Endcord.Plugins.plugins.RoleColorEverywhere={getColorString:original,getColorStyle:()=>null,useMessageColorsStyle:()=>null,settings:{store:{messageSaturation:45}}}
    plugin.start()
    setRole("g","me","owner",true)
    assert.equal(colors.getColorString("me","channel"),"#191919")
    assert.equal(colors.getColorString("me","dm"),"#123456")
    assert.match(colors.getColorStyle("me","g").backgroundImage,/#ffffff/)
    visibility.toggle()
    assert.match(colors.useMessageColorsStyle({author:{id:"me"},channel_id:"channel"}).color,/#191919 45%/)
    save("g",{people:{me:{color:"#112233"}}})
    assert.equal(colors.getColorString("me","g"),"#112233")
    records.me={roles:["admin"]}
    save("g",{people:{me:{hiddenRoles:["admin"]}}})
    assert.equal(colors.getColorString("me","g"),null)
    plugin.stop()
    assert.equal(colors.getColorString,original)
})
check("independent icon hierarchy, hide, restore and F8",({roles,records,setRole,appearance,view,fixture,Decoration})=>{
    roles[2].icon="abc123"
    roles[4].unicodeEmoji="⭐"
    records.me={roles:["staff"]}
    setRole("g","me","owner",true)
    assert.equal(appearance("g","me").iconRole.id,"staff")
    assert.equal(appearance("g","me").iconChanged,false)
    setRole("g","me","admin",true)
    const look=appearance("g","me")
    assert.equal(look.colorRoleId,"owner")
    assert.equal(look.iconRole.id,"admin")
    assert.equal(view(fixture([1,1])).rows.find(r=>r.userId==="me").iconRoleId,"admin")
    visibility.toggle()
    assert.equal(Decoration({area:"chat",guild:"g",user:"me"}).children[0].props.title,"admin")
    visibility.toggle()
    setRole("g","me","admin",false)
    assert.equal(appearance("g","me").iconRole.id,"staff")
    setRole("g","me","staff",false)
    assert.equal(appearance("g","me").iconRole,null)
    assert.equal(view(fixture([1,1])).rows.find(r=>r.userId==="me").iconRoleId,null)
    setRole("g","me","staff",true)
    assert.equal(appearance("g","me").iconChanged,false)
})

test("nickname underline uses only the primary color on hover and keyboard focus", () => {
    const source = fs.readFileSync("FakeRoles.js", "utf8")
    const rule = source.match(/\.fr-author:is\(:hover,:focus-visible\)\{([^}]+)\}/)?.[1]
    assert.ok(source.includes('override.style.setProperty("--fr-author", look.color)'))
    assert.match(rule, /box-shadow:inset 0 -1px 0 var\(--fr-author\)/)
    const hoverRules = source.split("\n").filter(line => line.includes(".fr-author:is(:hover"))
    assert.ok(hoverRules.length)
    for (const line of hoverRules) assert.doesNotMatch(line, /background|animation|transition|--fr-paint|transform/)
})

check("PermissionsViewer role grants, primary dot, crown transfer, F8 and teardown", ({plugin,save,roles,common}) => {
    const source = require("node:child_process").execFileSync("python", ["-B","-c",
        "import sys;import install as i;_,_,d,c,_=i.parse(i.rebuild(i.TARGET.read_bytes()));a,b=d['c'][i.viewer_number(d,c)];sys.stdout.buffer.write(c[a:a+b])"
    ],{encoding:"utf8"})
    new Function("EndcordChunks",source)({})
    const helpers = source.slice(source.indexOf("function frViewer()"), source.indexOf("function ge("))
    const component = source.slice(source.indexOf("function Se("),source.indexOf('return(0,e.h)("div",null',source.indexOf("function Se(")))
    const render = new Function("D","f","b","W","z","he","ge",helpers+component+"return [v,h]}return Se")(
        common,{React:{useSyncExternalStore:(_,read)=>read()},useMemo:fn=>fn(),PermissionsBits:{ADMIN:8n,MANAGE:16n}},
        {use:()=>({permissionsSortOrder:0})},()=>({8:{title:"Admin"},16:{title:"Manage"}}),
        {PermissionOverwriteType:{OWNER:2,ROLE:0}},{getIntlMessage:()=>"Owner"},list=>list)
    Endcord.Plugins.plugins.FakeRoles=plugin
    roles.forEach(role=>role.permissions=0n)
    Object.assign(roles[2],{permissions:8n,colorString:"#555555",colorStrings:{primaryColor:"#123456",secondaryColor:"#abcdef"}})
    roles[4].permissions=16n
    roles.push({id:"g",permissions:0n})
    const view = userId=>render({guild:{id:"g",ownerId:"other"},guildMember:{userId,roles:["staff"]}})
    assert.equal(view("other")[1][0].permission,"Owner")
    save("g",{people:{me:{roles:["admin"],hiddenRoles:["staff"],crown:true}}})
    visibility.toggle()
    const [entries,grants]=view("me")
    assert.deepEqual(entries.map(row=>row.id??"Owner"),["admin","g","Owner"])
    assert.deepEqual(grants.map(row=>row.permission),["Owner","Admin"])
    assert.equal(grants[1].roleColor,"#123456")
    assert.equal(roles[2].colorString,"#555555")
    assert.deepEqual(view("other")[1].map(row=>row.permission),["Manage"])
    save("g",{hideOwner:true})
    assert.equal(view("other")[1][0].permission,"Manage")
    plugin.stop()
    assert.equal(view("other")[1][0].permission,"Owner")
})

for (const user of ["me","admin0"]) {
    check("single online role header for "+user,({fixture,roles,setRole,verify})=>{
        const p=fixture([1,1,1])
        p.rows.splice(0,2)
        p.groups.shift()
        roles[0].name="Главный"
        roles[0].icon="diamond"
        if(user==="me") p.rows.at(-1).userId=user
        setRole("g",user,"owner",true)
        const result=verify(p)
        assert.equal(result.rows[1].userId,user)
        for(const header of [result.rows[0],result.groups[0]]){
            assert.equal(header.name,"Главный")
            assert.equal(header.title,"Главный")
            assert.equal(header.count,1)
        }
    })
}
