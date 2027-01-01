import * as G from '../src/game.js'
import * as old from '../src/v5/game.js'
import * as L from '../src/path.js'
import * as P from '../src/private.js'
import * as A from '../src/abo.js'
import * as V from '../src/life6.js'
import * as D from '../src/community.js'
import * as M from '../src/month.js'
import assert from 'node:assert/strict'
const base=G.template(),notes='父母因家族联姻结合，生下孩子后就只顾着自己的工作和生活，孩子全权交由专业的人看管'
const config=(age=24,secondary='Omega',setting={})=>({...base,notes,world:'ABO',age,gender:'女',name:'测试',cash:800000,rate:0,encounters:false,actions:8,auto:[],secondary,setting,family:base.family.map(p=>({...p,age:p.age+age}))})
const json=o=>JSON.parse(JSON.stringify(o))
const act=(g,type,val,rest={})=>G.step(g,{type,val,...rest})
function replay(g,c){
 const f=json({initial:c,g})
 const a=json(G.replay(f,g.ops.length))
 assert.deepEqual(a,f.g)
}
const settle=g=>{
 for(let i=0;i<6&&(g.alert||g.choice);i++){
  if(g.alert)act(g,g.alert.kind==='后续'?'事后决定':'周期处理',g.alert.kind==='后续'?'等待结果':g.alert.kind==='周期'?'居家休养':'继续安排')
  else act(g,'回应',0)
 }
 if(g.me.edu.admission?.open)act(g,'升学决定',G.age(g)<18?0:'稍后')
 if(g.incident)act(g,'收起事件')
}
const go=(g,until)=>{
 let i=0
 while(g.t<until&&i++<100){settle(g);act(g,'快进',null,{until})}
 assert.equal(g.t,until);settle(g)
}
const setup=(g)=>{
 settle(g)
 if(P.state(g)&&!P.state(g).auto)act(g,'调整照护')
 const p=g.people.find(p=>!p.kin&&!p.professional&&P.adult(g,p)&&A.ao(g.me,p))
 assert(p)
 p.known=true;p.trust=p.toward=p.close=98;p.mate=g.me.id;g.me.mate=p.id
 return p
}
{
 let c=config(17),v=old.init(c,810)
 for(const type of ['观察','玩耍','学习'])old.step(v,{type})
 old.step(v,{type:'通信',id:v.people[0].id,val:'明天见'});assert(v.letters.length)
 const snapshot=json(v)
 let g=G.upgrade(G.clone(v))
 for(const k of ['log','ops','r','cash','t','plan','tree','ledger','letters'])assert.deepEqual(g[k],v[k])
 act(g,'运动');replay(g,c)
 const back=G.replay({initial:c,g},1)
 assert.equal(back.v6At,1);assert.deepEqual(back.log,v.log.slice(0,2))
 assert.deepEqual(json(v),snapshot)
 globalThis.window={localEdition:true}
 const {verify}=await import('../src/db.js')
 for(const data of [g,v])assert(verify(json({version:1,title:'导入测试',initial:c,g:data})))
 console.log('v5 save, true historical replay, v6 branch, import and untouched original OK')
}
{
 let c=config(0,'自己决定'),g=G.init(c,52)
 assert(g.me.abo.at>=13&&g.me.abo.at<=18)
 assert(g.me.scents.length&&g.env.care==='专业照护')
 go(g,G.add(g.me.birth,144))
 assert.throws(()=>act(G.clone(g),'匹配登记',true))
 const score=g.me.edu.score
 act(g,'青春选择',0);assert(g.me.edu.score<score)
 assert(!P.adult(g)&&!P.state(g));assert.throws(()=>act(G.clone(g),'走访',0))
 go(g,G.add(g.me.birth,18*12));assert(g.me.abo.kind&&g.me.familyResponse)
 assert(g.people.filter(p=>p.kin).some(p=>p.routine.months>12));replay(g,c)
}
{
 let c=config(24,'Omega',{ranks:[100,0,0,0,0]}),g=G.init(c,91)
 assert.equal(A.rank(g,g.me),'S')
 assert.throws(()=>G.init(config(24,'Beta',{ranks:[1,0,0,0,0]}),1))
 const s=P.state(g)
 assert(s.gap>=40&&s.gap<=60&&s.days>=3&&s.days<=7)
 const target=G.add(g.t,9)
 act(g,'快进',null,{until:target});assert.equal(g.alert.kind,'预警');assert.equal(g.t,s.warn);assert.equal(g.pending,target)
 act(g,'周期处理','继续安排');act(g,'快进',null,{until:g.pending});assert.equal(g.alert.kind,'周期')
 const before=g.cash;act(g,'周期处理','短效抑制剂');assert(P.state(g).secured&&g.cash<before)
 act(g,'快进',null,{until:g.pending});assert(g.alert&&g.t===s.peak+2*P.day)
 act(g,'周期处理','居家休养');act(g,'调整照护');go(g,target);replay(g,c)
 const b=G.init(config(24,'Beta'),90)
 assert.equal(A.rank(b,b.me),null);assert.equal(P.state(b).eligible,false)
 assert(!A.matchScore(b,b.me,b.people[1]));assert(!P.eligibleMed(b,'抑制剂'))
 console.log('Professional carer, childhood, maturity, natural differentiation, grades, cycles, medication expiry, auto-care OK')
}
{
 let c=config(),g=G.init(c,91);settle(g);act(g,'调整照护')
 assert(!g.me.center?.registered)
 act(g,'匹配登记',true)
 const center=g.me.center
 assert(center.ids.length);assert(center.ids.every(id=>D.canList(g,G.find(g,id))))
 const first=center.ids[0]
 act(g,'推荐回应','略过',{id:first})
 go(g,G.add(g.t,2))
 assert(!center.ids.includes(first));assert.equal(center.month,P.ordinal(g.t))
 act(g,'匹配登记',false);assert(!g.me.center.registered)
 const q=g.people.find(p=>p.known&&P.candidate(g,p)&&!A.ao(g.me,p))
 assert.equal(A.matchScore(g,g.me,q),null)
 assert.deepEqual(D.harmony(g,g.me,q),D.harmony(g,q,g.me))
 assert.throws(()=>act(G.clone(g),'匹配检测',null,{id:q.id}))
 const p=g.people.find(z=>P.candidate(g,z)&&A.ao(g.me,z))
 assert.equal(A.matchScore(g,g.me,p),A.matchScore(g,p,g.me))
 assert(!D.bio(g,p).reveal)
 act(g,'走访',0);const h=g.people.at(-1);assert.equal(h.venue,'酒吧')
 act(g,'加入组织',6);act(g,'赴会',6);act(g,'报名活动',6)
 assert(g.me.clubs[0].peers.length===1&&g.calendar.some(x=>x.club===6))
 act(g,'退出组织',6);assert(!g.me.clubs.length&&!g.calendar.some(x=>x.club===6))
 act(g,'布置',0);assert(g.me.room.objects.length)
 replay(g,c)
}
{
 let g=G.init(config(24,'Beta'),35)
 g.me.edu.language=86;g.me.edu.score=85
 act(g,'申请留学',4);act(g,'入学',4)
 assert(L.abroad(g));for(let i=0;i<20;i++)act(g,'结交','校园')
 const peers=L.acquainted(g,'校园')
 assert(peers.every(p=>p.locale?.lang));assert(peers.filter(p=>p.locale.country!=='中国').length>=12)
 assert(peers.every(p=>D.bio(g,p).weight>0))
 g.skill=91
 for(let i=0;i<4;i++)act(g,'学习')
 assert(g.skill>91&&g.skill<91.5)
 console.log('Mutual eligibility, AO-only detection, registration/recommendations, clubs, venues, study abroad and plateau OK')
}
{
 const z=G.init(config(),91),p=setup(z);const id=p.id
 const score=A.matchScore(z,z.me,p);act(z,'试测',null,{id});assert.equal(p.testBand[z.me.id],score)
 act(z,'匹配检测',null,{id});assert.equal(A.hasTest(z.me,p).score,score)
 assert(V.carrier(z,p)===z.me);assert(V.carrier(z,z.me,p)===z.me)
 for(const pair of V.pairs)assert(pair.includes('×'))
 let x=G.clone(z);act(x,'世界规则',{pairs:[]})
 assert.equal(V.carrier(x,G.find(x,id)),null)
 assert.throws(()=>act(x,'生育','计划生育',{id}))
 const attempt=(type,val)=>{
  for(let r=1;r<100;r++){let g=G.clone(z);g.r=r;act(g,type,val,{id});if(g.afterNight)return g}
  throw Error('no accepted invitation')
 }
 const night=attempt('夜晚邀约','不使用')
 assert.equal(night.alert.kind,'后续');assert.equal(night.afterNight.t,night.t)
 const prob=night.afterNight.prob,late=G.clone(night)
 act(night,'事后决定','使用紧急避孕药');assert(night.afterNight.prob<prob&&!night.alert)
 act(late,'事后决定','暂缓');go(late,late.afterNight.expires);assert.throws(()=>act(late,'事后决定','使用紧急避孕药'))
 const protectedNight=G.clone(z);protectedNight.r=1;act(protectedNight,'夜晚邀约','保护',{id})
 assert(!protectedNight.afterNight&&!protectedNight.preg&&protectedNight.cash<z.cash)
 const g=attempt('生育','计划生育')
 g.afterNight.prob=1
 go(g,g.afterNight.test);assert(g.preg?.carrier===g.me.id)
 act(g,'孕期安排','陪诊');act(g,'孕期安排','告知家人')
 assert.equal(P.state(g).status,'孕期暂停')
 const due=g.preg.due;go(g,due)
 const child=g.people.find(p=>p.role==='子女')
 assert(child&&child.parents.includes(id)&&g.me.recoverUntil>g.t&&!g.preg)
 act(g,'育儿安排','专业托管',{id:child.id})
 assert(child.auto&&child.upbringing==='专业托管')
 act(g,'接管',null,{id:child.id});assert.equal(G.age(g),0);assert(!g.afterNight&&!P.state(g))
 console.log('Pair switches, two-way eligibility, protected/unprotected decisions, timed window, check-ups, birth and next generation OK')
}
{
 let g=G.init(config(),91),p=setup(g),id=p.id
 act(g,'购买',null,{product:'双人约定戒指'})
 g.r=1;act(g,'私人时光','临时标记',{id})
 assert(P.mark(g)?.until>g.t)
 g.r=1;act(g,'私人时光','终身标记',{id});assert(P.mark(g)&&P.mark(g).ends===null)
 act(g,'亲密','分开',{id});assert(P.mark(g))
 assert.throws(()=>act(g,'结束标记'));act(g,'评估标记')
 assert.throws(()=>act(g,'结束标记'))
 go(g,g.me.assessed);act(g,'结束标记')
 assert(!P.mark(g)&&g.me.unbindUntil>g.t&&p.unbindUntil>g.t)
 console.log('Strong lifelong bond independent of breakup, review, cooling-off and recovery OK')
}

{
 const g=G.init(config(24,'Beta',{system:'家族主导'}),21)
 for(const pair of V.pairs){
  const [one,two]=pair.split('×')
  const fake=(id,t)=>({id,birth:g.me.birth,gender:t[0],abo:{kind:{A:'Alpha',B:'Beta',O:'Omega'}[t[1]]}})
  const p=fake(20,one),q=fake(21,two)
  g.c.setting.pairs=[pair]
  assert.equal(V.carrier(g,q,p),q)
  if(one!==two)assert.equal(V.carrier(g,p,q),q)
  g.c.setting.pairs=[]
  assert.equal(V.carrier(g,q,p),null)
 }
 const p=g.people.find(u=>P.candidate(g,u)&&!u.kin)
 assert(!D.bio(g,p).reveal);p.trust=69
 for(let i=0;i<3;i++)act(g,'相处',null,{id:p.id})
 assert(D.bio(g,p).reveal)
 g.me.edu.language=86;g.me.edu.score=85
 act(g,'申请留学',5);act(g,'入学',5)
 assert.equal(g.env.system,'分型管理')
 act(g,'留学归来');assert.equal(g.env.system,'家族主导')
 const carrier=G.init(config(24,'Alpha'),91);carrier.me.gender='男'
 const o=setup(carrier);carrier.r=1;act(carrier,'夜晚邀约','不使用',{id:o.id})
 assert.equal(carrier.afterNight.carrier,o.id)
 act(carrier,'事后决定','建议使用')
 assert(carrier.afterNight.decided)
 console.log('All 12 switches, family history disclosure, local rules on return and independent NPC decision OK')
}
