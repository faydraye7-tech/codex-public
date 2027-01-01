// V5 save regression. Fixed-age differentiation and monthly cycles are preserved in the legacy replay engine. See v6.mjs for current rules.
import * as S from '../src/v5/game.js'
import * as E from '../src/v5/moments.js'
import * as P from '../src/v5/private.js'
import * as M from '../src/v5/month.js'
import * as T from '../src/v5/story.js'
import * as V from '../src/v2/game.js'
import assert from 'node:assert/strict'
const notes='父母因家族联姻结合，生下孩子后就只顾着自己的工作和生活，孩子全权交由专业的人看管'
const cfg={...S.template(),world:'ABO',age:0,notes,rate:0,secondary:'Omega',date:'2004-02-13',cash:40000}
const advance=(g)=>S.step(g,{type:'快进',until:M.boundary(g.t)})
const step=(g,type,vals={})=>S.step(g,{type,...vals})
const replay=(g,c)=>assert.deepEqual(S.replay({initial:c,g},g.ops.length),g)
const config=(age,opt={})=>({...cfg,age,family:cfg.family.map(p=>({...p,age:p.age+age})),...opt})
const adult=config(23)
for(let gender of ['Omega','Alpha','Beta']){
 const c=config(23,{secondary:gender}),g=S.init(c,1299),s=P.state(g)
 assert.equal(s.cycle,{Omega:'发情期',Alpha:'易感期',Beta:''}[gender])
 assert.equal(P.links(g,undefined),false)
 for(let r of P.activity)assert.doesNotThrow(()=>P.available(g,undefined,r))
 if(!s.cycle)continue
 const t=g.t
 step(g,'购买',{product:'抑制剂'});assert.equal(t,g.t);assert.equal(M.left(g),4)
 for(let n=0;n<s.peak;n++)step(g,'玩耍')
 assert(P.state(g).hard);step(g,'使用护理品',{val:'抑制剂'})
 assert(P.state(g).secured);assert(!P.items(g,'抑制剂').length)
 assert.throws(()=>step(S.clone(g),'使用护理品',{val:'抑制剂'}))
 step(g,'调整照护');step(g,'购买',{product:'抑制剂'})
 step(g,'快进',{months:3})
 assert.equal(P.items(g,'抑制剂').length,0);assert.equal(P.careOf(g.me).history.length,2)
 replay(g,c)
}
let g=S.init(cfg,7764)
assert.equal(E.current(g).title,'换班的傍晚');assert.equal(T.identity(g),'未分化')
assert(!P.careAge(g)&&!P.adult(g)&&!P.supplies(g).length)
assert(g.people.filter(p=>S.age(g,p)>=g.env.marker).every(p=>['Alpha','Beta','Omega'].includes(T.identity(g,p))))
let choice=g.moment
step(g,'稍后处理',{month:choice.month})
assert.equal(M.left(g),4);assert.notEqual(E.suggestion(g)[1],'际遇')
step(g,'际遇',{id:choice.id,val:0,month:choice.month,act:choice.options[0][0]})
assert(g.log.at(-1).text.length>130);assert.equal(M.left(g),3)
assert.equal(E.current(g),null)
step(g,'月度设置',{val:6})
assert.equal(g.plan.total,4)
for(let i=2;i>=0;i--)step(g,'休息')
assert.equal(S.iso(g.t),'2004-03-01');assert.equal(M.left(g),6);assert(E.current(g).follow)
assert.equal(E.current(g).title,'小毯子上的结')
step(g,'月度设置',{val:1});assert.equal(g.plan.total,1)
step(g,'日程',{val:'预约',until:g.t+80})
step(g,'观察');assert.equal(M.left(g),0);assert.equal(g.pending,M.boundary(g.t))
assert.throws(()=>step(S.clone(g),'观察'))
advance(g);assert.equal(M.left(g),1)
assert.equal(S.iso(g.t),'2004-04-01')
replay(g,cfg)
for(let n of [1,2,5,8,16,17,18,20]){
 let x=S.init(config(n),877)
 assert.throws(()=>step(S.clone(x),'购买',{product:'私密玩具'}))
 assert.throws(()=>step(S.clone(x),'私人时光',{val:'留给自己的夜晚'}))
 assert.equal(!!P.state(x),n>=18)
 assert(!P.links(x,x.people[0]))
}
let v=V.init(cfg,492)
V.step(v,{type:'观察'});V.step(v,{type:'快进',months:6})
const v3=S.upgrade(S.clone(v))
assert.deepEqual(v3.log,v.log)
step(v3,'休息');replay(v3,cfg)
assert.deepEqual(S.replay({initial:cfg,g:v3},1).log,v.log.slice(0,2))
const partner=(h)=>{
 const p=h.people.find(p=>!p.kin&&!p.professional&&!p.caregiver&&S.age(h,p)>=21&&p.known&&!p.mate)
 p.trust=p.toward=p.close=95;p.mate=h.me.id;h.me.mate=p.id;p.nature='热心'
 return p
}
g=S.init(adult,1234)
const p=partner(g),id=p.id
assert(P.links(g,p))
for(const k of ['kin','block','professional','caregiver','dead']){
 p[k]=true;assert(!P.links(g,p));p[k]=false
}
let bd=p.birth;p.birth=S.add(g.t,-12*20);assert(!P.links(g,p));p.birth=bd
for(let i=0;i<8&&!g.invitation;i++)advance(g)
assert(g.invitation);assert.equal(g.invitation.id,id)
let snap=S.clone(g)
step(g,'约会答复',{id,val:'改天'});assert(!g.invitation)
advance(g);assert(g.invitation)
step(g,'约会答复',{id,val:'婉拒'});assert.equal(M.left(g),4)
advance(g);assert(!g.invitation)
g=snap;const inv=g.invitation,rule=P.activity.find(x=>x[0]===inv.val)
if(rule[1])step(g,'购买',{product:rule[1]})
step(g,'接受邀约',{val:inv.val,id})
assert(!g.invitation);assert.equal(M.left(g),3);assert(P.profileOf(g.me).events.at(-1).accepted)
step(g,'个人边界',{val:'仅陪伴'})
step(g,'购买',{product:'避孕套'})
assert.throws(()=>step(S.clone(g),'私人时光',{id,val:'共度良宵'}))
step(g,'个人边界',{val:'逐次确认'})
const q=S.find(g,id)
q.trust=8
step(g,'私人时光',{id,val:'共度良宵'})
assert.equal(P.items(g,'避孕套').length,1)
q.trust=97
g.r=4;step(g,'私人时光',{id,val:'共度良宵'})
assert.equal(P.items(g,'避孕套').length,0);assert(!g.preg)
g.r=4;step(g,'私人时光',{id,val:'临时标记'})
assert(P.mark(g));assert(P.mark(g,q))
step(g,'购买',{product:'双人约定戒指'})
g.r=4;step(g,'私人时光',{id,val:'长期标记'})
assert.equal(P.mark(g).ends,null)
step(g,'亲密',{id,val:'分开'});assert(!P.mark(g));assert(!P.links(g,q))
g=S.init(adult,77)
for(const [k] of P.catalog)step(g,'购买',{product:k})
step(g,'私人时光',{val:'整理私密角落'});assert(P.profileOf(g.me).nest)
assert.equal(P.items(g,'筑巢套装').length,1)
step(g,'私人时光',{val:'独处探索'})
replay(g,adult)
step(g,'收养');let baby=g.people.at(-1);step(g,'接管',{id:baby.id})
assert(!P.adult(g));assert(!g.items.some(i=>i.special));assert(!g.invitation)
const normal=S.init(config(24,{world:'普通现代',notes:'',setting:{social:'普通'}}))
assert(!normal.env.abo);assert(!P.state(normal));assert(!P.supplies(normal).some(x=>x[4]))
assert.throws(()=>step(normal,'购买',{product:'抑制剂'}))
console.log('Monthly action budget, event follow-ups, interruptions, ABO care, public identities, all adult gates, invitations, consent, items and v2 migration OK')

// Interest can come from a familiar NPC. Passing time never accepts it.
let confessions=0
for(let seed=0;seed<12&&!confessions;seed++){
 const h=S.init(adult,seed),match=partner(h)
 match.mate=h.me.mate=null
 match.memory.push({who:h.me.id,act:'闲谈'},{who:h.me.id,act:'相处'})
 advance(h)
 if(!h.moment.romance)continue
 confessions++
 let other=S.clone(h)
 advance(other);assert(!other.me.mate)
 step(h,'际遇',{month:h.moment.month,id:match.id,val:0,act:'我也喜欢你'})
 assert(P.links(h,match))
 let before=M.left(h)
 step(h,'请对方提议',{id:match.id})
 assert.equal(M.left(h),before)
 assert.equal(P.profileOf(h.me).asked,h.plan.month)
}
assert.equal(confessions,1)
for(const [val,item,pair] of P.activity){
 if(val==='把今晚交给对方')continue
 const h=S.init(adult,443),date=partner(h)
 if(item)step(h,'购买',{product:item})
 const play=v=>{h.r=4;step(h,'私人时光',{val:v,id:pair?date.id:null,act:v})}
 if(val==='长期标记')play('临时标记')
 if(val==='事后谈心')play('临时标记')
 play(val)
 assert(P.profileOf(h.me).events.at(-1).accepted,val)
 assert(!h.log.at(-1).text.includes('undefined'),val)
}
for(const age of [0,2,6,15,21,40,66]){
 const c=config(age,{date:'2008-12-31'}),h=S.init(c,989)
 for(let i=0;i<16;i++){
  if(h.choice){step(h,'回应',{val:0});continue}
  let next=E.suggestion(h)
  if(next[1]==='际遇'){
   const {id,month,options}=E.current(h)
   step(h,'际遇',{id,month,val:0,act:options[0][0]})
  }else step(h,next[1],{id:next[2],val:next[3],act:next[0]})
  M.validate(h);assert(!h.log.at(-1).text.includes('undefined'))
 }
 replay(h,c)
}
console.log('Active courtship, 21+ activity catalog and guided play from infancy to retirement OK')
