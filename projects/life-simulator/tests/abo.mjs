// V5 save regression. Fixed-age differentiation and monthly cycles are preserved in the legacy replay engine. See v6.mjs for current rules.
import * as S from '../src/v5/game.js'
import * as A from '../src/v5/abo.js'
import * as T from '../src/v5/story.js'
import * as W from '../src/v5/background.js'
import * as V from '../src/legacy-v1.js'
import assert from 'node:assert/strict'
const notes='父母因家族联姻结合，生下孩子后就只顾着自己的工作和生活，孩子全权交由专业的人看管'
let c={...S.template(),world:'abo世界观',notes,rate:0,secondary:'自己决定',scent:{note:'白茶',sensitivity:'49'}}
let dad=c.family[1].name,orig=W.surname(dad)
c=W.rename(c,'欧阳乐');assert.equal(c.family[1].name,'欧阳'+dad.slice(orig.length))
assert.equal(W.rename({...c,locks:['家人1']},'唐羽').family[1].name,c.family[1].name)
c.family[1].manualName=true;assert.equal(W.rename(c,'孙雨').family[1].name,c.family[1].name);c.family[1].manualName=false
let g=S.init(c,187),init=S.clone(g),act=(type,val,rest)=>S.step(g,{type,val,...rest}),go=()=>act('快进',null,{months:300})
const pre=T.physical(g);assert(g.env.abo);assert.equal(g.env.care,'专业照护');assert(g.env.busy)
assert.equal(g.home.reason,'家族联姻');assert(T.carer(g).professional);assert(g.people[1].mate===g.people[0].id)
assert(!g.me.abo.kind);assert(!JSON.stringify(S.scene(g,'观察',{})).includes('联姻'));assert(!JSON.stringify(S.scene(g,'观察',{})).includes('白茶'))
const start=[g.people[0].close,T.carer(g).close];act('依偎',null,{id:T.carer(g).id});assert.equal(g.people[0].close,start[0]);assert(T.carer(g).close>start[1])
go();assert.equal(S.age(g),3);act('回应',0);go();assert.equal(S.age(g),6);act('回应',1);assert(g.ledger.some(o=>o.why==='专业照护费'));go();assert.equal(S.age(g),15);act('回应',0);go();assert.equal(S.age(g),16);assert.equal(g.choice.kind,'select');act('回应',2);assert.equal(g.me.abo.kind,'Omega');assert.equal(g.me.abo.profile.note,'白茶');assert(T.physical(g).now>pre.now)
go();assert.equal(S.age(g),18);act('回应',2);act('气息训练','辨香');assert.equal(g.me.abo.profile.sensitivity,54)
const j=()=>A.jobs(g)[0]
assert(!j().reasons.length);act('岗位申请','档案');assert.equal(g.contract.title,j().title)
const p=g.people.find(o=>S.age(g,o)>=18&&!o.kin&&!o.professional&&o.abo?.kind)
p.toward=88;p.trust=88;p.known=true
const score=A.matchScore(g,g.me,p);assert.equal(score,A.matchScore(g,p,g.me));assert.equal(A.matchScore(g,p,p),null)
const {ops,log,...changed}=S.clone(g);act('改写',changed)
act('匹配检测',null,{id:p.id});assert.equal(g.me.abo.matches[0].score,score)
assert.throws(()=>act('匹配检测',null,{id:p.id}))
assert.equal(g.me.mate,undefined)
const file={initial:c,g}
assert.deepEqual(S.replay(file,g.ops.length),g)
assert.equal(A.matchScore(g,g.me,S.find(g,p.id)),score)
let snapshot=JSON.parse(JSON.stringify(file));assert.deepEqual(JSON.parse(JSON.stringify(S.replay(snapshot,snapshot.g.ops.length))),snapshot.g)
for(const scheme of ['平权社会','分型管理','家族主导']){
 let conf={...c,age:21,secondary:'Alpha',family:c.family.map(p=>({...p,age:p.age+21})),setting:{system:scheme}}
 let h=S.init(conf,987)
 assert(h.me.abo.profile);assert.equal(A.jobs(h)[0].reasons.includes('本人选择登记'),scheme==='分型管理')
 if(scheme==='分型管理'){
 assert.throws(()=>S.step(h,{type:'岗位申请',val:'档案'}));S.step(h,{type:'登记'});for(let i=0;i<8;i++)S.step(h,{type:'制度课'});S.step(h,{type:'岗位考核',val:'档案'});S.step(h,{type:'岗位申请',val:'档案'});assert(h.contract)}
}
let old={...V.template(),world:'ABO',notes,rate:0};let og=V.init(old,123)
V.step(og,{type:'观察'});V.step(og,{type:'快进',months:7})
let keep=S.clone(og),f={initial:old,g:og};let migrated=S.upgrade(S.clone(og))
assert.deepEqual(keep,og)
for(let k of ['r','t','cash','ops','log','ledger'])assert.deepEqual(keep[k],migrated[k])
assert.deepEqual(S.replay(f,2),migrated)
S.step(migrated,{type:'观察'})
assert.deepEqual(S.replay({initial:old,g:migrated},3),migrated)
assert.equal(S.replay({initial:old,g:migrated},1).log[1].text,keep.log[1].text)
let alt=S.init({...c,setting:{social:'普通'},world:'星际',notes:'家里经营商行'},187)
assert(!alt.env.abo);assert.notDeepEqual(S.places(init),S.places(alt));assert.notDeepEqual(S.suggestions(init),S.suggestions(alt));assert.equal(S.comm(alt),'终端')
const hi=S.init({...c,heightTarget:182,heightStart:52},187)
assert.equal(T.physical(hi).now,52);assert.equal(T.physical(hi).target,182)
console.log('OK · caregiver + surname + ABO + jobs + match + growth + migration + alternative world')

