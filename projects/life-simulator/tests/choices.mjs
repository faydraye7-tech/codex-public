import assert from 'node:assert/strict'
import * as S from '../src/game.js'
import * as R from '../src/threads.js'
import * as M from '../src/month.js'
import * as A from '../src/abo.js'
import fs from 'node:fs'

const template=S.template()
const base={...template,world:'ABO',date:'2003-12-28',notes:'父母因家族联姻结合，生下孩子后就只顾着自己的工作和生活，孩子全权交由专业的人看管',rate:0,secondary:'Omega'}
const init=(age,c={})=>({...base,age,family:base.family.map(p=>({...p,age:p.age+age})),...c})
const checkReplay=(g,c)=>assert.deepEqual(S.replay({initial:c,g},g.ops.length),g)
function auto(g){
 if(g.alert)S.step(g,{type:'周期处理',val:'继续安排'})
 if(S.age(g)>=18&&g.env.abo&&g.me.abo.profile&&!g.me.careState?.auto)S.step(g,{type:'调整照护'})
}
const next=g=>S.step(g,{type:'快进',until:M.boundary(g.t)})
function advanceAge(g,n){
 for(let i=0;i<40&&S.age(g)<n;i++){
  auto(g);S.step(g,{type:'快进',until:S.add(g.me.birth,12*n)})
  while(g.choice)S.step(g,R.guide(g).buttons[0])
  if(g.me.edu.admission?.open)S.step(g,{type:'升学决定',val:S.age(g)<18?0:'稍后'})
 }
 assert.equal(S.age(g),n)
}
function choose(g,j){
 const view=R.read(g)
 assert(view)
 const a=R.action(view,j)
 S.step(g,a)
 assert(!g.log.at(-1).text.includes('undefined'))
}
const c=init(0),g=S.init(c,47)
const initial=S.clone(g)
R.guide(g);R.read(g);R.daily(g)
assert.deepEqual(g,initial)
assert.equal(R.read(g).page.code,'knock')
choose(g,0);choose(g,1)
assert(!R.read(g));assert.equal(R.status(g,R.pages(g)[0]),'下月续篇')
next(g);choose(g,0)
assert.equal(R.pages(g)[0].item,'记着两下敲击的纸条')
advanceAge(g,3)
assert.equal(R.read(g).page.code,'chair')
choose(g,1);choose(g,2);next(g)
assert(R.read(g).options[3].echo)
choose(g,3)
advanceAge(g,8)
assert.equal(R.read(g).page.code,'door')
let other=S.clone(g)
choose(g,1);choose(other,0)
assert.notEqual(R.read(g).prompt,R.read(other).prompt)
assert(R.read(g).prompt.includes('交接本'))
choose(g,1);next(g)
assert(R.read(g).options[3].label.includes('座位牌'))
choose(g,3)
assert.equal(R.pages(g).at(-1).item,'两次用过的座位牌')
advanceAge(g,19)
assert.equal(R.read(g).page.code,'letter')
assert(R.read(g).prompt.includes('座位牌'))
choose(g,0);choose(g,0);next(g)
assert(g.home.seen)
const before=S.clone(g)
assert.equal(R.read(g).options.length,4)
S.step(before,{type:'物品',val:'丢弃',item:before.items.find(o=>o.originPage==='door').id})
assert.equal(R.read(before).options.length,3)
assert.throws(()=>S.step(S.clone(g),{...R.action(R.read(g),0),act:'手写剧情'}))
choose(g,3)
checkReplay(g,c)
const past=S.replay({initial:c,g},g.ops.length-1)
assert.equal(R.read(past).options.length,4)
choose(past,1)
assert.notEqual(g.log.at(-1).text,past.log.at(-1).text)
assert(!R.guide(g).buttons.some(a=>a.type==='自由行动'))
const hidden=S.init(init(10,{hidden:['身世']}),87)
assert(!JSON.stringify(R.guide(hidden)).includes('父亲'))
assert.throws(()=>S.step(g,{type:'自由行动',act:'随手写'}))
const abandoned=S.init(init(9),404)
choose(abandoned,1);advanceAge(abandoned,18)
assert.equal(R.status(abandoned,R.pages(abandoned)[0]),'留在那一年')
assert.notEqual(R.read(abandoned)?.page.code,'door')
for(const a of [0,3,8,16,23,66]){
 for(const social of ['普通','ABO']){
 const cf=init(a,{setting:{social},world:social,actions:a===3?1:4,encounters:a!==16})
 const z=S.init(cf,901)
 for(let i=0;i<34;i++){
  auto(z);const view=R.guide(z)
  for(const choice of view.buttons){
    assert.notEqual(choice.type,'自由行动')
    const copy=S.step(S.clone(z),choice)
    M.validate(copy)
    assert(!copy.log.at(-1).text.includes('undefined'),choice.act)
  }
  if(!view.buttons.length)next(z)
  else S.step(z,view.buttons[0])
 }
 checkReplay(z,cf)
 }
}
let raw=fs.readFileSync('src/main.jsx','utf8')
assert(!/剧情接力|此刻，我想|自由行动|手动接力|S\.interpret|<Relay/.test(raw))
console.log('Choice-only play, cause and effect across four ages, conditional actions, branch replay, hidden information, availability, saved keepsakes and aging OK')
