import assert from 'node:assert/strict'
import * as G from '../src/game.js'
import * as A from '../src/abo.js'
import * as P from '../src/private.js'
import * as B from '../src/physique.js'
import * as D from '../src/community.js'
import * as M from '../src/month.js'
import * as T from '../src/story.js'
import * as old from '../src/v6/game.js'
const json=v=>JSON.parse(JSON.stringify(v))
const base={...G.template(),name:'测试甲',age:24,gender:'女',world:'ABO',secondary:'Omega',scent:{rank:'S'},talent:[],actions:8,rate:0,auto:[],encounters:false,cash:5000,family:[]}
const actor={...G.family(base,'恋人'),gender:'男',name:'测试乙',secondary:'Alpha',scent:{rank:'A'}}
const cfg={...base,family:[actor]}
const check=(g,c=cfg)=>{
 const f=json({initial:c,g})
 const copy=json(G.replay(f,g.ops.length))
 // Avoid dumping an entire save if one field changes.
 assert(JSON.stringify(copy)===JSON.stringify(f.g)||Object.keys(f.g).every(k=>{
  try{assert.deepEqual(copy[k],f.g[k]);return true}catch{throw Error('Replay mismatch: '+k)}
 }))
}
const next=(g,n=1)=>{
 const end=G.add(M.boundary(g.t),n-1)
 for(let j=0;g.t<end&&j<30;j++){
  if(g.alert)G.step(g,{type:'周期处理',val:g.alert.kind==='周期'?'居家休养':'继续安排'})
  else if(g.choice)G.step(g,{type:'回应',val:0})
  else G.step(g,{type:'快进',until:end})
 }
 assert.equal(g.t,end)
}
const night=(g,protection,invited=false)=>{
 const p=g.people[0],val='共度良宵',id=p.id
 if(invited)g.invitation={id,val,text:'本月的约定'}
 G.step(g,{type:invited?'接受邀约':'私人时光',val,id,protection})
}
{
 const g=G.init(cfg,91),p=g.people[0]
 assert.equal(A.publicType(g),'Omega · S 级')
 assert.equal(A.publicType(g,p),'Alpha · A 级')
 assert.equal(A.rankLabel(G.init({...base,age:10},91)),'分化后揭晓')
 assert.equal(A.rankLabel(G.init({...base,secondary:'Beta'},91)),'不分级')
 assert.equal(A.publicType(G.init({...base,world:'',setting:{abo:false}},91)),'')
 assert.equal(A.rankLabel(G.init({...base,scent:{},setting:{ranks:[0,0,0,0,100]}},91)),'D 级')
 assert.throws(()=>G.init({...base,scent:{rank:'X'}},91),/等级/)
 assert.throws(()=>G.init({...cfg,age:16},91),/双方成年/)
 assert.throws(()=>G.init({...cfg,family:[actor,actor]},91),/一位/)
 assert.equal(D.relationship(g,p).tone,'partner');assert(P.links(g,p)&&D.familyMember(g,p)&&!p.kin)
 assert(!A.hasTest(g.me,p));assert.equal(A.rank(g,p),'A')
 A.regrade(g,p,'S');assert.equal(A.rank(g,p),'S');assert(p.abo.profile.intensity>=85)
 A.retype(g,p,'Beta');assert.equal(A.rank(g,p),null)
 A.retype(g,p,'Alpha');assert.equal(A.rank(g,p),'A')
 const friend=g.people.find(x=>P.candidate(g,x)&&x!==p)
 g.me.connections=[friend.id];friend.connections=[g.me.id]
 assert.equal(D.relationship(g,friend).title,'秘密交往')
 assert.equal(D.familyFirst(g,[friend,p])[0].id,p.id)
 p.trust=p.toward=p.close=99;g.r=1
 G.step(g,{type:'亲密',val:'求婚',id:p.id})
 assert.equal(D.relationship(g,p).tone,'spouse');assert(P.links(g,p))
 G.step(g,{type:'亲密',val:'分开',id:p.id})
 assert(!D.familyMember(g,p)&&D.familyMember(g,friend))
 G.step(g,{type:'亲密',val:'分开',id:friend.id})
 assert(!D.familyMember(g,friend))
 console.log('Grades, household membership, marriage, separation and private bonds OK')
}
{
 const g=G.init(cfg,91)
 assert.throws(()=>night(G.clone(g)),/是否使用避孕套/)
 const poor=G.clone(g);poor.cash=0
 assert.throws(()=>night(poor,'保护'),/资金不够/)
 const no=G.clone(g);no.people[0].trust=5
 night(no,'保护')
 assert.equal(no.cash,g.cash);assert(!no.afterNight)
 assert.equal(P.profileOf(no.me).events.at(-1).accepted,false)
 for(const invited of [true,false]){
  let n=G.clone(g);n.r=1
  night(n,'保护',invited)
  assert.equal(n.cash,g.cash-G.price(n,28));assert(!n.afterNight&&!n.invitation)
  assert(n.log.at(-1).text.includes('使用了避孕套'))
  let u=G.clone(g);u.r=1
  night(u,'不使用',invited)
  assert.equal(u.cash,g.cash);assert(!u.invitation)
  assert.equal(u.alert.kind,'后续');assert.equal(u.afterNight.carrier,u.me.id)
  assert.equal(u.afterNight.t,u.t);assert.equal(u.afterNight.expires-u.t,3*1440)
  const before=u.afterNight.prob
  G.step(u,{type:'事后决定',val:'使用紧急避孕药'})
  assert(u.afterNight.prob<before&&!u.alert)
 }
 const a=G.init({...cfg,setting:{pairs:[]}},91);a.r=1;night(a,'不使用');assert(!a.afterNight&&!a.alert)
 const b=G.init(cfg,91);G.step(b,{type:'购买',product:'避孕套'});G.step(b,{type:'购买',product:'避孕套'})
 const cash=b.cash
 b.r=1;night(b,'保护');assert.equal(P.items(b,'避孕套').length,1);assert.equal(b.cash,cash)
 b.r=1;night(b,'不使用');assert.equal(P.items(b,'避孕套').length,1)
 let c=G.init(cfg,91);night(c,'不使用');check(c)
 console.log('Both invitation paths, stock, refusal, cost, deadline, restrictions and replay OK')
}
{
 const c={...base,secondary:'Alpha'},g=G.init(c,91),beta=G.init({...base,secondary:'Beta'},91),start=B.measure(g),normal=B.measure(beta)
 assert(start.h-normal.h>=4.9&&start.h-normal.h<=10.1)
 assert(start.strength>normal.strength&&start.weight>normal.weight)
 const fixed=G.init({...c,heightTarget:'170'},91)
 assert.equal(B.measure(fixed).h,170)
 assert.equal(T.physical(fixed).target,170)
 assert.equal(B.measure(G.init({...c,age:11},91)).h,B.measure(G.init({...base,age:11},91)).h)
 const goal=+(normal.weight+.2).toFixed(1)
 const a=G.init({...base,secondary:'Beta'},91)
 const left=M.left(a)
 G.step(a,{type:'体重计划',val:'增重',goal})
 assert.equal(M.left(a),left)
 next(a)
 assert.equal(B.measure(a).weight,goal);assert.equal(a.me.fitness.plan,'维持')
 G.step(a,{type:'体重计划',val:'减重'})
 next(a,2)
 assert(B.measure(a).weight<normal.weight)
 G.step(a,{type:'体重计划',val:'维持'})
 const w=B.measure(a).weight
 next(a);assert.equal(B.measure(a).weight,w)
 G.step(a,{type:'体重计划',val:'增肌'})
 next(a,2)
 const trained=B.measure(a)
 assert(trained.weight>w&&trained.strength>normal.strength)
 G.step(a,{type:'体格锻炼',val:'力量训练'})
 assert(B.measure(a).strength>trained.strength)
 G.step(a,{type:'体格锻炼',val:'耐力训练'})
 assert(B.measure(a).stamina>trained.stamina)
 const before=B.measure(a).weight,cash=a.cash
 G.step(a,{type:'体格锻炼',val:'额外加餐'})
 assert(B.measure(a).weight>before&&a.cash<cash)
 assert(a.me.fitness.history.length>=10)
 check(a,{...base,secondary:'Beta'})
 const guard=G.init({...base,age:8},91)
 assert.throws(()=>G.step(guard,{type:'体重计划',val:'减重'}),/自然成长/)
 g.me.recoverUntil=g.t+60*1440
 assert.throws(()=>G.step(g,{type:'体格锻炼',val:'额外加餐'}))
 assert.throws(()=>G.step(a,{type:'体重计划',val:'减重',goal:1}),/范围/)
 console.log('Height override, Alpha physique, optional plans, exercise, time skips, limits and replay OK')
}
{
 const c={...cfg,family:[{...actor,role:'朋友'}]},v=old.init(c,91),id=v.people[0].id
 const {ops,log,...d}=G.clone(v),p=d.people[0]
 d.r=1;d.me.mate=p.id;p.mate=d.me.id;p.state=d.me.state='配偶'
 p.trust=p.toward=p.close=99
 old.step(v,{type:'改写',val:d})
 old.step(v,{type:'购买',product:'避孕套'})
 old.step(v,{type:'私人时光',val:'共度良宵',id})
 assert(v.log.at(-1).text.includes('清晨'));assert(!v.ops.at(-1).protection)
 const g=G.upgrade(G.clone(v))
 assert.equal(g.v61At,3)
 assert.equal(D.relationship(g,g.people[0]).tone,'spouse')
 assert.equal(A.rank(g,g.me),A.rank(v,v.me))
 assert(g.me.fitness.history.length===1&&!v.me.fitness)
 for(const key of ['log','ops','cash','t','tree','ledger','r','plan'])assert.deepEqual(g[key],v[key])
 G.step(g,{type:'体重计划',val:'增肌'})
 check(g,c)
 const early=G.replay({initial:c,g},1)
 assert.equal(early.v61At,1);assert.deepEqual(json(early.log),json(v.log.slice(0,2)))
 const typed=old.init(cfg,91);assert(typed.people[0].kin)
 G.upgrade(typed);assert(P.links(typed,typed.people[0]))
 check(typed,cfg)
 console.log('6.0 upgrade, original actions with no protection flag, hand-typed relationships and branching OK')
}
