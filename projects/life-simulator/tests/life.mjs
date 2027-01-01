import assert from 'node:assert/strict'
import * as S from '../src/game.js'
import fs from 'node:fs'
const c=S.template();c.rate=0;c.name='甲';c.date='2004-02-29';c.hidden=['身世','家境'];c.family[0].name='这是真名';c.locks=['姓名','家人0','属性0'];let alt=S.reroll(c);assert.equal(c.name,alt.name);assert.deepEqual(c.family[0],alt.family[0]);assert.deepEqual(c.stats[0],alt.stats[0])
let calc=S.clone(c.stats);calc[0].formula='(悟性+魅力)/2';assert.equal(S.rules(calc)[0].v,(calc[1].v+calc[2].v)/2);calc[1].secret=true;assert(S.rules(calc)[0].secret);calc[2].formula='体质';assert.throws(()=>S.rules(calc));calc[2].formula='悟性/0';assert.throws(()=>S.rules(calc))
let g=S.init(c,112),f={version:1,id:'test',initial:c,g,title:'测试'},act=(type,p={})=>S.step(g,{type,...p})
assert(!JSON.stringify(S.scene(g,'我会说话吗',{})).includes('这是真名'))
act('学习');assert.equal(g.skill,0)
let when=g.t+7000
act('日程',{val:'去公园',until:when});act('快进',{months:12});assert.equal(g.t,when);assert(g.calendar[0].done)
for(const years of [3,6]){
 act('快进',{months:144});assert.equal(S.age(g),years);assert(g.me.edu.admission?.open)
 act('升学决定',{val:0})
}
assert.equal(S.age(g),6);assert(g.choice);act('回应',{val:0});assert(!g.choice)
for(const years of [12,15,18]){
 act('快进',{months:144});assert.equal(S.age(g),years);assert(g.me.edu.admission?.open)
 act('升学决定',years===18?{val:'就业',job:0}:{val:0})
 while(g.choice)act('回应',{val:0})
}
assert(g.work)
act('收养');let baby=g.people.at(-1);assert.equal(baby.role,'子女')
let bal=g.cash;act('购买',{val:1});assert.equal(g.cash,bal-20)
let id=g.items.at(-1).id;act('物品',{item:id,val:'赠送',id:baby.id});assert(g.items.at(-1).out)
assert.throws(()=>S.step(S.clone(g),{type:'物品',item:id,val:'赠送',id:baby.id}))
assert.throws(()=>S.step(S.clone(g),{type:'通信',id:baby.id,val:'明天见'}));assert.equal(g.letters.length,0)
act('育儿安排',{id:baby.id,val:'读绘本'});assert(baby.past.some(v=>v.includes('读绘本')))
act('快进',{months:720});assert.equal(S.age(g),22);act('快进',{months:720});assert.equal(S.age(g),60)
act('快进',{months:480});assert.equal(S.age(g),100);assert(g.people.length>=300);assert(g.years.length===100)
assert.deepEqual(S.replay(f,g.ops.length),g)
const newworld=S.replay(f,2);S.step(newworld,{type:'分支',val:45});assert.notEqual(g.t,newworld.t);assert.notEqual(g.r,newworld.r)
act('接管',{id:baby.id});assert.equal(g.me.id,baby.id);assert(g.cut>0);assert.deepEqual(S.replay(f,g.ops.length),g)
globalThis.window={localEdition:true};globalThis.location={protocol:'file:'}
let db=await import('../src/db.js');let recovered=db.verify(JSON.parse(JSON.stringify(f)))
assert.deepEqual(recovered.g,g);assert.notEqual(f.id,recovered.id)
assert.throws(()=>db.verify({...f,g:{}}))
const past=S.init(c,112),legacy={type:'自由行动',act:'测试',minutes:63,prose:'文字',fee:-40}
assert.throws(()=>S.step(past,legacy),/选项/)
past.ops.push(legacy)
let x=S.replay({initial:c,g:past},1);assert.equal(x.cash,c.cash-40);assert.equal(x.log.at(-1).text,'文字')
let s=structuredClone(x);delete s.log;delete s.ops;s.me.name='小甲';S.step(x,{type:'改写',val:s});assert.equal(x.me.name,'小甲')
assert.deepEqual(S.replay({initial:c,g:x},x.ops.length),x)
console.log('Life tests OK · 100 years · population '+g.people.length+' · replay and backup identity verified')

