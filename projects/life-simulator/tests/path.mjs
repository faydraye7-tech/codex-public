import assert from 'node:assert/strict'
import * as G from '../src/game.js'
import * as V from '../src/v4/game.js'
import * as L from '../src/path.js'
import * as D from '../src/scenes.js'
import * as Names from '../src/names.js'
import * as M from '../src/month.js'
const config=(a,props={})=>{let c={...G.template(),age:a,cash:150000,rate:0,auto:['学习'],actions:4,...props}
 c.family.forEach(p=>p.age+=a);return c}
function check(g,c){
 assert.deepEqual(G.replay({initial:c,g},g.ops.length),g)
 const f=JSON.parse(JSON.stringify({initial:c,g}))
 assert.deepEqual(JSON.parse(JSON.stringify(G.replay(f,g.ops.length))),f.g)
}
const resolve=g=>{
 if(g.alert)G.step(g,{type:'周期处理',val:'继续安排'})
 if(g.me.abo?.kind==='Alpha'&&G.age(g)>=18&&!g.me.careState?.auto)G.step(g,{type:'调整照护'})
 if(g.incident){
  const view=D.view(g)
  assert(view?.actions.length>=2)
  const before=M.left(g),t=g.t
  G.step(g,view.actions[0]);assert.equal(M.left(g),before);assert.equal(g.t,t)
  assert(!g.incident)
 }
 while(g.choice)G.step(g,{type:'回应',val:0})
}
const skip=(g,to)=>{
 for(let i=0;g.t<to&&i<24;i++){resolve(g);G.step(g,{type:'快进',until:to});resolve(g)}
 assert.equal(g.t,to)
}
let c=config(0,{world:'ABO 世界',notes:'父母因家族联姻结合，生下孩子后整日忙于工作，由专业照护师看管',frequency:3})
let g=G.init(c,485),act=(type,val,extra={})=>{G.step(g,{type,val,...extra});resolve(g)}
assert.equal(g.incident,null)
for(const a of [3,6,12,15]){
 skip(g,G.add(g.me.birth,a*12))
 assert(g.me.edu.admission?.open)
 assert.equal(L.campus(g),null)
 act('升学决定',0)
 assert.equal(L.campus(g).stage,[0,3,6,12,15].indexOf(a))
 assert(L.schools(g).length>=3)
 const s=L.campus(g),p=G.find(g,s.peers[0])
 assert.equal(L.related(g,p),'同窗')
 act('入学',2);assert.equal(L.related(g,p),'校友');assert.equal(L.acquainted(g,'校园').length,3)
 assert.equal(L.profile(g,L.acquainted(g,'校园')[0]).group,2)
 const e=g.me.edu,old=e.language
 act('课程',1);assert(e.language>=old)
}
skip(g,G.add(g.me.birth,18*12))
assert.equal(g.me.edu.degree,4);assert.equal(L.campus(g),null)
assert(g.me.edu.admission.open);act('升学决定','稍后')
assert.throws(()=>G.step(G.clone(g),{type:'应聘',val:3}))
// 6.0 keeps the university requirements, but automatic school attendance alone no longer suffices.
for(let i=0;i<120&&(g.me.edu.score<64||g.me.edu.language<60);i++)act(g.energy<12?'休息':g.me.edu.language<60?'语言学习':'备考')
act('申请留学',4);assert(g.me.edu.offer)
const money=g.cash,cost=g.me.edu.offer.cost
act('入学',4,{major:'数据科学'})
assert.equal(g.cash,money-cost);assert.equal(L.town(g),'北岚')
let friend=L.acquainted(g,'校园').find(p=>G.age(g,p)>=18)
assert.equal(L.profile(g,friend).group,4)
const rel=friend.close
act('互助',null,{id:friend.id,act:'一起学习'})
assert(friend.close>rel)
assert(friend.memory.length)

assert(L.eligible(g,friend));assert(!L.eligible(g,g.people[0]))
act('邀约',L.heart(g,friend).interest,{id:friend.id})
const ret=G.clone(g);G.step(ret,{type:'留学归来'})
assert(!L.abroad(ret));assert.equal(ret.me.edu.school.end,L.campus(g).end)
skip(g,L.campus(g).end)
assert(g.me.edu.admission.open);act('升学决定','稍后')
assert.equal(g.me.edu.degree,5);assert.equal(g.me.edu.major,'数据科学');assert.equal(L.town(g),g.c.town)
assert.equal(L.related(g,friend),'校友')
assert.equal(L.profile(g,friend).degree,5)
assert(L.jobs(g)[3].match)
for(let i=0;g.skill<43&&i<90;i++)act(g.energy<12?'休息':'学习')
act('应聘',3);assert.equal(g.work,'数据分析师');assert.equal(L.acquainted(g,'职场').length,2)
for(let i=0;i<3;i++){act('履职',0);act('履职',1);act('履职',2)}
assert(g.contract.rank>1);assert(g.ledger.some(o=>o.why==='项目奖金'))
act('应聘',0);assert.equal(g.me.edu.career[0].title,'数据分析师')
assert.equal(L.job(g).tasks[0],'揉面与发酵')
act('辞职');assert(!g.work)
check(g,c)
console.log('Childhood to overseas graduation, school transfers, degree, classmates, adult invitations, career and replay OK')
for(let a of [0,3,7,14,18,23,66]){
 c=config(a,{frequency:3});g=G.init(c,72)
 let seen=0,prior=false
 for(let i=0;i<32;i++){
  const p=G.known(g).find(p=>!p.kin&&!p.dead&&Math.abs(G.age(g,p)-a)<3)
  if(!M.left(g)){G.step(g,{type:'快进',until:M.boundary(g.t)});resolve(g)}
  const action=a<2?{type:'观察'}:i%3===0&&p?{type:'相处',id:p.id}:{type:'出行',val:i%8}
  G.step(g,action);const incident=!!g.incident
  if(incident){
   seen++;assert(!prior)
   const copy=G.clone(g)
   G.step(copy,{type:'收起事件'});assert.equal(copy.t,g.t);assert(!copy.incident)
   for(const action of D.view(g).actions)G.step(G.clone(g),action)
  }
  prior=incident;resolve(g)
 }
 assert(seen>0&&seen<31)
 act('事件频率',0);for(let i=0;i<8;i++){if(!M.left(g))G.step(g,{type:'快进',until:M.boundary(g.t)});G.step(g,{type:'观察'});assert(!g.incident);resolve(g)}
 check(g,c)
}
console.log('Contextual cards across ages, optional responses, cooldown, frequency, seeded replay OK')
c=config(17);let old=V.init(c,11);V.step(old,{type:'休息'})
g=G.upgrade(G.clone(old))
for(const k of ['cash','r','log','ops','ledger','t'])assert.deepEqual(g[k],old[k])
const prev=g.people.slice(0,2).map(p=>p.name)
assert(Names.renewable(g).length)
act('整理姓名')
assert.deepEqual(g.people.slice(0,2).map(p=>p.name),prev)
assert(!Names.renewable(g).length);act('休息');check(g,c)
for(let z=0;z<60;z++){
 const x=G.template()
 assert(!/[芳娜妍萱莉婷媛雯琳丽]$/.test(x.family[1].name))
 assert(!/[强勇浩俊豪凯栋峰伟斌]$/.test(x.family[0].name))
}
c=config(23,{major:'教育学',frequency:3});g=G.init(c,51)
act('应聘',0)
act('履职',0)
act('托管','工作')
act('快进',null,{until:M.boundary(g.t)})
assert(!g.ledger.find(x=>x.why==='工资'))
act('快进',null,{until:M.boundary(g.t)})
assert.equal(g.ledger.filter(x=>x.why==='工资').length,1)
check(g,c)
console.log('v4 upgrade, protected custom names and family names OK')
