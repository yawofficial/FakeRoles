const assert=require("node:assert/strict")
const src=require('fs').readFileSync('FakeRoles.js','utf8')
const moduleUnderTest={}
const user={id:"me"}, settings={servers:{}}
const role=(id,i)=>({id,name:id,hoist:true,position:100-i,colorString:'#191919',colorStrings:{primaryColor:'#191919',secondaryColor:'#ffffff',tertiaryColor:null}})
const roles=['owner','contributor','admin','head','staff','donor','booster','support'].map(role)
const list={getProps:(guild,props)=>props,emitChange(){}}
const hook=list.getProps
const force={isGuildOwner:()=>false}
const original=force.isGuildOwner
global.Endcord={Plugins:{plugins:{ForceOwnerCrown:force}}}
global.document={createElement:()=>({remove(){}}),head:{append(){}}}
let status='dnd'
const events=new Set()
const listen={addChangeListener:fn=>events.add(fn),removeChangeListener:fn=>events.delete(fn)}
const common={UserStore:{getCurrentUser:()=>user},GuildRoleStore:{...listen,getSortedRoles:()=>roles},GuildMemberStore:{getMember:()=>({roles:[]})},GuildStore:{getGuild:()=>({ownerId:'other'})},PresenceStore:{...listen,getStatus:()=>status,getActivities:()=>[]}}
Function(src.replace('module.exports = { default: definePlugin','module.test={messages,localize,save,setRole,appearance,nameText};module.exports = { default: definePlugin')+';return FakeRoles')()(k=>({k29:{definePluginSettings:()=>({store:settings})},k98:{default:x=>x,OptionType:{CUSTOM:1}},k101:common,k103:{findStoreLazy:()=>list}}[k]),moduleUnderTest)
const plugin=moduleUnderTest.exports.default
const {save,setRole,appearance,nameText}=moduleUnderTest.test
const labels = new Set([...src.matchAll(/localize\("([^"]+)"/g)].map(match=>match[1]))
for (const [language,word,crown] of [
    ["en","Only you","Owner crown"],["tr","yalnızca","Sunucu sahibi tacı"],
    ["ru","только вам","Корона владельца"],["es","Solo tú","Corona del propietario"],
    ["fr","vous seul","Couronne du propriétaire"]
]) {
    global.Endcord.Settings={language}
    assert.ok(plugin.description.includes(word),language)
    assert.equal(moduleUnderTest.test.localize("Owner crown"),crown)
    for (const key of labels) {
        const expected = language==="en" ? key : moduleUnderTest.test.messages[key][language]
        assert.ok(expected?.trim(),language+" "+key)
        assert.equal(moduleUnderTest.test.localize(key),expected)
    }
}
global.Endcord.Settings={language:"en"}
plugin.start()
const view=p=>list.getProps('g',p)
function fixture(counts) {
 const rows=[],groups=[]
 counts.forEach((count,i)=>{
 const id=roles[i]?.id??"online"
 groups.push({id,index:rows.length,count,type:"GROUP"})
 rows.push({id,type:"GROUP"})
 for(let j=0;j<count;j++)rows.push({userId:id+j,type:"MEMBER",hoistRoleId:id})
 })
 return {groups,rows,version:1}
}
function verify(p) {
 const before=JSON.stringify(p)
 const result=view(p)
 let start=0
 for(const g of result.groups) {
 assert.equal(g.index,start)
 assert.equal(result.rows[start].id,g.id)
 for(let j=1;j<=g.count;j++)assert.equal(result.rows[start+j].type,"MEMBER")
 start+=1+g.count
 }
 assert.equal(start,result.rows.length)
 assert.equal(JSON.stringify(p),before)
 assert.equal(result.rows.filter(x=>x.userId==='me').length,1)
 assert.equal(view(p),result)
 return result
}
let cases=0
for(const st of ['online','idle','dnd','invisible','offline']){
 status=st
 for(let i=0;i<80;i++){
 const counts=roles.map((_,j)=>1+(i*j)%4)
 const p=fixture(counts)
 save('g',{people:{me:{roles:[roles[i%8].id]},staff0:{roles:['owner']}}})
 const out=verify(p)
 const me=out.rows.find(r=>r.userId==='me')
 assert.equal(me.status,st==='invisible'?'offline':st)
 assert.equal(me.colorStrings.secondaryColor,'#ffffff')
 cases++
 }
}
status='online'
const p=fixture([2,1,1,1,1,1,2,29])
save('g',{people:{me:{roles:['owner'],crown:true}}})
assert.deepEqual(verify(p).groups.map(g=>g.index),[0,4,6,8,10,12,14,17])
assert(force.isGuildOwner({guildId:'g',user}))
assert.equal(appearance('other','me'),null)
const leaf={textContent:'name',className:'name_123',children:[],closest:()=>null}
const tag={textContent:'CASH',className:'name_456',children:[],closest:()=>true}
assert.equal(nameText({querySelectorAll:()=>[leaf,tag]}),leaf)
save('g',{people:{me:{roles:['owner'],color:'#11aa33'}}})
assert.equal(appearance('g','me').palette,null)
setRole('g','me','owner',false)
assert.equal(appearance('g','me').color,'#11aa33')
const partial=fixture([2,1,1,1,1,1,2,29])
partial.rows.length=18
partial.groups.at(-1).count=100000
save('g',{people:{me:{roles:['owner']}}})
const loaded=view(partial)
assert.deepEqual(loaded.groups.map(g=>g.index),[0,4,6,8,10,12,14,17])
assert.equal(loaded.groups.at(-1).count,100000)
assert.equal(loaded.rows.filter(r=>r?.userId==='me').length,1)
const full=fixture([2,1,1,1,1,1,2,29,8])
full.rows.at(-1).userId='me'
full.rows.at(-1).hoistRoleId=null
assert.equal(verify(full).rows[1].userId,'me')
assert.equal(view({rows:[],groups:[]}).rows.length,0)
const sparse=fixture([2,1,1,1,1,1,2,29])
sparse.rows[20]=null
sparse.rows[21]=undefined
assert.equal(view(sparse).rows[21],null)
assert.equal(view(sparse).rows[22],undefined)
save('g',{people:{me:{roles:['owner']},admin0:{roles:['owner']},contributor0:{roles:['owner']}}})
assert.equal(verify(fixture([2,1,1,1,1,1,2,29])).groups.length,6)
console.log('Partial, sparse, self arriving later, empty and multiple moves passed')

plugin.stop()
assert.equal(list.getProps,hook)
assert.equal(force.isGuildOwner,original)
assert.equal(events.size,0)
console.log(cases,'layouts passed; screenshot offsets, crown, custom color, server isolation, tag exclusion, lifecycle passed')
