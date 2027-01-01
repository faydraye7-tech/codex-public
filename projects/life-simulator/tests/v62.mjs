import * as G from '../src/game.js'
import * as L from '../src/path.js'
import * as C from '../src/community.js'
import * as O from '../src/heritage.js'
import * as P from '../src/private.js'
import * as A from '../src/abo.js'
import * as T from '../src/together.js'
import * as Old from '../src/v61/game.js'
import * as Soc from '../src/social.js'
const cfg=(params={})=>({...G.template(),age:25,world:'ABO',gender:'女',secondary:'Omega',scent:{rank:'B'},family:[],rate:0,cash:100000,frequency:0,actions:12,encounters:false,...params})
import assert from 'node:assert/strict'
import * as M from '../src/month.js'
import * as S from '../src/scenes.js'
import * as V from '../src/life6.js'
const replay=(initial,g)=>{
 const saved=JSON.parse(JSON.stringify({g,initial}))
 const again=JSON.parse(JSON.stringify(G.replay(saved,g.ops.length)))
 assert.deepEqual(again,saved.g)
}
const birth=cfg({age:0,family:G.template().family})
for(let n=1;n<=80;n++){
 const g=G.init(birth,n),s=O.inspect(g)
 assert(s.valid)
 assert.equal(V.carrier(g,...s.parents),s.parents[1])
}
const special=cfg({age:0,family:birth.family,setting:{pairs:['男B×女O']}})
assert.equal(O.inspect(G.init(special,1)).now,'男B×女O')
const invalid=G.clone(birth)
invalid.family.forEach(p=>p.secondary=p.role==='母亲'?'Alpha':'Beta')
assert.throws(()=>G.init(invalid,12),/生育组合/)
const original=Old.init(birth,11)
assert.equal(O.inspect(original).now,'男B×女A')
Old.step(original,{type:'观察'})
const migrated=G.upgrade(G.clone(original),birth)
assert.equal(migrated.home.repair.after,'男B×女B')
assert(O.inspect(migrated).valid)
assert.equal(O.inspect(original).now,'男B×女A')
assert.deepEqual(original.log,migrated.log)
assert.deepEqual(original.tree,migrated.tree)
assert.deepEqual(original.me.abo,migrated.me.abo)
G.step(migrated,{type:'父母核对',val:'男A×女O'})
assert.equal(O.inspect(migrated).now,'男A×女O')
replay(birth,migrated)
const hand=G.upgrade(Old.init(invalid,1),invalid)
assert(!O.inspect(hand).valid)
G.step(hand,{type:'父母核对',val:'男A×女O'})
assert(O.inspect(hand).valid)
replay(invalid,hand)
const adopted=G.clone(invalid)
adopted.family.forEach(p=>p.role=p.gender==='女'?'养母':'养父')
assert.equal(O.inspect(G.init(adopted,1)),null)
console.log('Birth rule, selective old save repair and replay OK')

const choose=(g,val,extra={})=>G.step(g,{type:'升学决定',val,...extra})
const advance=g=>{
 const until=G.add(g.me.birth,40*12)
 for(let i=0;i<16;i++){
  if(g.me.edu.admission?.open)return
  if(g.choice)G.step(g,{type:'回应',val:0})
  else if(g.t<until)G.step(g,{type:'快进',until})
  else break
 }
 throw Error('No offer at age '+G.age(g))
}
const life={...birth,world:'现代都市',auto:['学习'],setting:{level:'豪门世家'}}
const grad=G.init(life,11)
for(const [index,a] of [3,6,12,15,18,22,25,29].entries()){
 advance(grad)
 const e=grad.me.edu
 assert.equal(G.age(grad),a)
 assert.equal(e.admission.stage,index+1)
 assert.equal(e.school,null)
 assert.equal(L.schools(grad).length,[10,10,10,11,14,13,13,0][index])
 assert(grad.pending>grad.t)
 const now=grad.t,left=M.left(grad)
 if(a===3){
  choose(grad,'稍后')
  assert(!e.admission.open)
  choose(grad,'继续')
  assert(e.admission.open)
 }
 if(a===18)replay(life,grad)
 if(a===22){
  assert(L.schools(grad)[0].reasons.length)
  assert.throws(()=>choose(G.clone(grad),0),/成绩/)
  e.score=92
 }
 if(a===29){choose(grad,'稍后');assert(!e.admission);break}
 if(a===6){
  const row=L.schools(grad).find(r=>r.id===12)
  assert(row.grant>0&&row.cost===0)
  choose(grad,'稍后')
  assert(!grad.choice)
  choose(grad,'继续')
  choose(grad,12)
  assert.equal(grad.choice.title,'兰庭私立小学的第一天')
  assert(e.school.peers.includes(grad.choice.id))
  assert.equal(grad.me.edu.funding[2],row.grant)
 }else choose(grad,0)
 assert.equal(M.left(grad),left);assert.equal(grad.t,now)
 assert(!grad.me.edu.admission)
 assert.equal(e.school.stage,index+1)
 assert.equal(C.source(grad,G.find(grad,e.school.peers[0])).group,['幼儿园','小学','初中','高中','本科','硕士','博士'][index])
}
assert.deepEqual(grad.me.edu.history.map(r=>r.degree),[1,2,3,4,5,6,7])
assert(C.groups(grad,G.known(grad)).includes('硕士'))
const alt=G.init(cfg({world:'现代都市',age:14}),8)
for(const [a,id,group] of [[15,3,'中职'],[18,3,'专科'],[21,0,'本科']]){
 advance(alt);assert.equal(G.age(alt),a)
 choose(alt,id)
 const school=L.campus(alt)
 assert.equal(C.source(alt,G.find(alt,school.peers[0])).group,group)
 if(a===21)assert.equal(school.years,2)
}
advance(alt)
assert.equal(G.age(alt),23)
assert.equal(alt.me.edu.degree,5)
const job=L.jobs(alt).find(job=>!job.reasons.length)
choose(alt,'就业',{job:job.id})
assert.equal(L.job(alt).title,job.title)
assert(!alt.me.edu.admission)
console.log('All graduation pauses, financial aid, academic gates, vocational, college, bridge and job choices OK')

const socialConfig=cfg({secondary:'Beta',setting:{level:'豪门世家'}})
const contacts=G.init(socialConfig,1234)
const use=(type,val)=>G.step(contacts,{type,val})
const oldCash=contacts.cash
use('家庭条件','顶级财阀')
assert.equal(contacts.cash,oldCash)
assert.equal(contacts.env.level,'顶级财阀')
use('走访',0)
const first=contacts.people.at(-1)
use('走访',1);use('走访',3)
for(const k of [2,6]){
 use('加入组织',k);use('赴会',k);use('退出组织',k)
 assert.equal(C.source(contacts,contacts.people.at(-1)).group,'俱乐部')
}
const tabs=C.groups(contacts,G.known(contacts))
assert.deepEqual(tabs,['家人','俱乐部','酒吧','夜店','咖啡馆','其他'])
replay(socialConfig,contacts)
const before=C.source(contacts,first)
C.rememberSource(contacts,first,'本科')
assert.deepEqual(C.source(contacts,first),before)
first.mate=contacts.me.id;contacts.me.mate=first.id
assert(C.familyMember(contacts,first))
assert.equal(C.source(contacts,first).group,'酒吧')
assert.deepEqual(C.groups(contacts,[first]),['家人','酒吧'])
delete contacts.me.contacts
assert.equal(C.source(contacts,first).group,'酒吧')
assert.equal(C.source(contacts,contacts.people.at(-1)).group,'俱乐部')
console.log('First meeting tabs and dual family membership OK')

const pair=cfg({encounters:true,frequency:2})
pair.family=[{...G.family(pair,'恋人'),name:'人物乙',secondary:'Alpha',gender:'男',age:25}]
const trial=score=>{
 const g=G.init(pair,91),p=g.people[0]
 g.me.abo.matches=[{id:p.id,score,v6:true}]
 G.step(g,{type:'相处',id:p.id})
 assert.equal(g.incident?.kind,'rhythm')
 return {g,p,d:T.read(g,p).history}
}
const hi=trial(96),lo=trial(22)
assert.equal(hi.d.lastType,'心有默契')
assert.equal(lo.d.lastType,'一次不太合拍的见面')
assert(hi.g.mood>lo.g.mood&&hi.p.abo.load<lo.p.abo.load)
assert(hi.g.log.at(-1).text.includes(hi.d.last))
assert(lo.p.memory.at(-1).act.includes(lo.d.lastType))
const left=M.left(lo.g)
G.step(lo.g,S.view(lo.g).actions[1])
assert.equal(M.left(lo.g),left)
assert.equal(lo.d.plan,'通风与留白')
assert(T.suggestion(lo.g,lo.p).includes('靠窗'))
for(let i=0;i<3;i++)G.step(lo.g,{type:'相处',id:lo.p.id})
assert.equal(lo.d.lastType,'记住彼此的习惯')
assert(lo.d.steps>=3)
assert.equal(T.read(lo.g,lo.p).score,22)
assert.equal(hi.d.plan,'顺其自然')
console.log('Same action, different compatibility, proposal and lasting habits OK')

function population(level,rank='B',place=0){
 const tiers=Array(9).fill(0),grades=Array(5).fill(0)
 for(let seed=1;seed<=10;seed++){
 const g=G.init(cfg({setting:{level},scent:{rank}}),seed)
 for(let i=0;i<100;i++){
 C.social(g,{type:'走访',val:place},{money(){},mod(){},fx:[]})
 const p=g.people.at(-1),r=A.rank(g,p)
 tiers[Soc.index(g,p)]++
 if(r)grades[A.ranks.indexOf(r)]++
 }}
 return {tiers,grades,top:tiers.slice(5).reduce((x,y)=>x+y),highest:tiers.slice(6).reduce((x,y)=>x+y),highABO:Math.round(1000*(grades[0]+grades[1])/grades.reduce((x,y)=>x+y))/10}
}
const ordinary=population('普通'),wealthy=population('豪门世家'),top=population('顶级财阀')
assert(wealthy.top>500&&wealthy.top>ordinary.top*3&&top.top>wealthy.top)
assert(top.tiers[1]>0&&ordinary.tiers[7]>0)
assert(wealthy.highABO>ordinary.highABO)
assert(population('富裕','S').highABO>population('富裕','D').highABO*2)
assert(population('顶级财阀','B',2).highest>top.highest)
console.log('1,000 new acquaintances per group at the same bar, affluent or higher:',ordinary.top,wealthy.top,top.top)
