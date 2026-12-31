const assert=require("node:assert/strict")
const src=require("fs").readFileSync("FakeRoles.js","utf8")
const mod={}, user={id:"me"}, settings={status:{status:{value:"invisible"}}}
const common={GuildMemberStore:{getMember:()=>({roles:[]})},GuildStore:{getGuild:()=>({})},GuildRoleStore:{getSortedRoles:()=>[{name:"Owner",id:"a",hoist:true}]},PresenceStore:{getStatus:()=>"online",getActivities:()=>[]},UserSettingsProtoStore:{settings}}
Function(src.replace("module.exports = { default: definePlugin","module.test={withCurrentMember,ownStatus}; module.exports = { default: definePlugin")+";return FakeRoles")()(k=>({k29:{definePluginSettings:()=>({store:{servers:{}}})},k98:{default:x=>x,OptionType:{CUSTOM:1}},k101:common,k103:{findStoreLazy:()=>({})}}[k]),mod)
const props={rows:[{type:"GROUP",id:"online",count:100000},{type:"MEMBER",userId:"other"}],groups:[{id:"online",count:100000}]}
const apply=p=>mod.test.withCurrentMember(p,"g",{me:{roles:["a"]},other:{roles:["a"]}},user,mod.test.ownStatus("me"))
let a=apply(props)
assert.equal(a.rows.at(-2).id,"offline")
assert.equal(a.rows.at(-1).status,"offline")
assert.equal(apply(a).rows.length,a.rows.length)
settings.status.status.value="online"
a=apply(props)
assert.equal(a.rows[0].id,"a")
assert.equal(a.rows[1].userId,"me")
assert.equal(a.rows[3].userId,"other")
assert.equal(props.rows.length,2)
assert.equal(apply(a).rows.filter(r=>r.userId==="me").length,1)
settings.status.status.value="invisible"
assert.equal(apply(a).rows.at(-1).status,"offline")
console.log("Passed")
