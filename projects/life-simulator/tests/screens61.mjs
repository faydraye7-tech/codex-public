// Render the actual game panels in a local test process, without a live save.
import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {readFileSync,unlinkSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import * as G from '../src/game.js'
const src=readFileSync('src/main.jsx','utf8')
const testEntry=src.replace("createRoot(document.getElementById('life')).render(<App/>)",
 "export {C,Life,Self,People,PrivatePanel,Person,PhysiquePanel,Evening,IdentityEditor,MatchPanel,HomePanel,Gender,BodyLink,AboPanel,FamilyCircle,Admissions,FamilyFile,BirthEditor,WealthEditor,SchoolList,SourceLine,Rhythm}")
assert.notEqual(testEntry,src)
const outfile=resolve('.screens61-'+process.pid+'.mjs')
globalThis.window={localEdition:true}
try{
 await build({stdin:{contents:testEntry,resolveDir:resolve('src'),loader:'jsx'},jsx:'automatic',bundle:true,platform:'node',format:'esm',packages:'external',outfile})
 const ui=await import(pathToFileURL(outfile))
 const c={...G.template(),age:24,gender:'女',secondary:'Omega',scent:{rank:'S'},world:'ABO',family:[],encounters:false,actions:8,rate:0}
 c.family=[{...G.family(c,'恋人'),name:'人物乙',secondary:'Alpha',scent:{rank:'A',note:'不应公开的味道'}}]
 const g=G.init(c,91),p=g.people[0]
 const context={g,pid:p.id,god:false,cur:{g,initial:c},pref:{display:'图文',person:'第一人称'}}
 const render=(name,props={})=>renderToStaticMarkup(React.createElement(ui.C.Provider,{value:context},React.createElement(ui[name],props)))
 for(const page of ['Life','Self','AboPanel'])assert(render(page).includes('信息素等级 · S 级'),page)
 for(const page of ['People','FamilyCircle','HomePanel','Self']){
  const content=render(page)
  assert(content.includes('loveCard partner')&&content.includes('信息素等级 · A 级'),page)
  assert(!content.includes('不应公开的味道'),page)
 }
 assert(render('Rhythm',{p}).includes('通风与留白'))
 assert(render('WealthEditor',{c}).includes('顶级财阀'))
 const demo={...G.template(),age:5,world:'ABO',setting:{level:'豪门世家'},encounters:false}
 const newLife=G.init(demo,33)
 G.step(newLife,{type:'快进',until:G.add(newLife.t,24)})
 context.g=newLife
 assert(render('FamilyFile').includes('核对出生时的组合'))
 assert(render('BirthEditor',{c:demo}).includes('亲生父母组合'))
 const schools=render('Admissions')
 assert(schools.includes('兰庭私立小学')&&schools.includes('公益')&&schools.includes('可申请'))
 assert(render('People').includes('幼儿园'))
 context.g=g
 assert(render('MatchPanel').includes('Alpha · A 级'))
 assert(render('IdentityEditor',{c}).includes('信息素等级'))
 assert(render('PhysiquePanel').includes('耐力训练')&&render('BodyLink').includes('kg'))
 g.me.state=p.state='配偶'
 assert(render('People').includes('loveCard spouse'))
 for(const page of ['Person','PrivatePanel']){
  const content=render(page,{p})
  assert(content.includes('>使用避孕套<')&&content.includes('>不使用避孕套<'),page)
  assert(!content.includes('不应公开的味道'),page)
 }
 g.invitation={id:p.id,val:'共度良宵',text:'测试邀约'}
 const offer=render('PrivatePanel')
 assert(offer.includes('回应邀约')&&offer.match(/>不使用避孕套</g)?.length===1)
 assert(render('Evening',{p}).includes('回应邀约'))
 g.invitation=null
 g.me.mate=p.mate=null
 assert(!render('People').includes('loveCard'))
 assert(render('Evening',{p}).includes('一夜邀约'))
 const child=G.init({...c,age:6,family:[]},91)
 context.g=child
 assert(render('Gender',{p:child.me}).includes('分化后揭晓'))
 assert(!render('PhysiquePanel').includes('减重')&&!render('PrivatePanel').includes('良宵'))
 const normal=G.init({...c,world:'',setting:{abo:false}},91)
 context.g=normal
 assert(!render('People').includes('信息素等级'))
 console.log('Home, profiles, matching, family colors, event-specific choices, privacy and age gates OK')
}finally{unlinkSync(outfile)}
