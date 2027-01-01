// The second role in a row carries the pregnancy. Parent titles are assigned roles.
import * as A from './abo.js'
import {types,fatherRole} from './background.js'
export const pairs=['男A×男O','男A×女O','女A×男O','女A×女O','男A×女B','男B×女B','男A×男B','女A×男B','女A×女B','男B×男B','男B×女O','男B×男O']
export const basePairs=pairs.slice(0,6)
export const tag=p=>p.gender+p.abo?.kind?.[0]
const motherRole=r=>/^(妈妈|母亲|生母|亲生母亲)$/.test(r)
function family(people){
 const dads=people.filter(p=>fatherRole(p.role)),moms=people.filter(p=>motherRole(p.role))
 if(dads.length!==1||moms.length!==1)return null
 return [dads[0],moms[0]]
}
function options([father,mother],enabled){
 return enabled.filter(row=>pairs.includes(row)).map(row=>{
  const [a,b]=row.split('×')
  return {row,first:a[0],second:b[0],dad:types.find(t=>t.startsWith(a[1])),mom:types.find(t=>t.startsWith(b[1]))}
 }).filter(r=>r.first===father.gender&&r.second===mother.gender)
}
const fits=(p,kind)=>!types.includes(p.secondary)||p.secondary===kind
export function setup(c){
 const parents=family(c.family)
 if(!parents)return null
 const [father,mother]=parents,rows=options(parents,c.setting?.pairs??basePairs)
 const choices=rows.filter(r=>fits(father,r.dad)&&fits(mother,r.mom))
 return {parents,rows,choices,warning:choices.length?'':rows.length?'亲生父母的第二性别与生育组合冲突。请在家庭页重新选择其中一项。':'没有适用于这对亲生父母的生育组合。请调整第一性别、开启对应组合，或改为收养家庭。'}
}
export function seedParents(g){
 if(!g.env.abo)return
 const model=setup(g.c)
 if(!model)return
 if(model.warning)throw Error(model.warning)
 const [father,mother]=family(g.people)
 const odds=(p,k)=>types.includes(p.secondary)?1:g.env.odds[types.indexOf(k)]
 const weights=model.choices.map(r=>odds(father,r.dad)*odds(mother,r.mom))
 let roll=A.draw(g.seed,father.id,mother.id+830)*weights.reduce((s,x)=>s+x,0)
 const picked=model.choices.find((r,i)=>(roll-=weights[i])<0)||model.choices[0]
 father.secondary=picked.dad;mother.secondary=picked.mom
 g.birthRule=[...g.c.setting?.pairs??basePairs]
}
export function inspect(g){
 if(g.cut||!g.env.abo||g.me.adopt)return null
 const parents=family(g.people.filter(p=>g.home.ids.includes(p.id)))
 if(!parents)return null
 const [father,mother]=parents
 const actual=p=>p.abo?.kind||p.abo?.plan
 const rows=options(parents,g.birthRule??g.c.setting?.pairs??basePairs)
 const cost=(p,k)=>actual(p)===k?0:types.includes(p.secondary)?5:1
 const diff=r=>cost(father,r.dad)+cost(mother,r.mom)
 rows.sort((a,b)=>diff(a)-diff(b))
 const valid=rows.some(r=>!diff(r))
 return {parents,rows,valid,now:father.gender+(actual(father)?.[0]||'?')+'×'+mother.gender+(actual(mother)?.[0]||'?')}
}
function adjust(g,p,type){
 if(p.abo.kind&&p.abo.kind!==type)A.retype(g,p,type)
 p.abo.plan=type;p.secondary=type
}
export function fix(g,row,auto=false){
 const status=inspect(g)
 const option=status?.rows.find(r=>r.row===row)
 if(!option)throw Error('请选择符合出生时规则的组合。')
 const [father,mother]=status.parents
 adjust(g,father,option.dad);adjust(g,mother,option.mom)
 g.home.repair={before:status.now,after:row,auto,t:g.t}
 return '父亲和母亲的分化档案已核对。父亲为 '+option.dad+'，母亲为 '+option.mom+'。原有经历与亲属关系保留。'
}
export function migrate(g,c){
 if(!g.env.abo||g.cut)return
 g.birthRule=[...(c||g.c).setting?.pairs??basePairs]
 const state=inspect(g)
 if(!state||state.valid)return
 const protectedRole=p=>{
  const i=g.c.family.findIndex(o=>o.role===p.role)
  return g.c.locks?.includes('家人'+i)||types.includes(g.c.family[i]?.secondary)||g.ops.some(o=>o.type==='改写'&&o.val?.people?.find(x=>x.id===p.id)?.abo?.kind===p.abo?.kind)
 }
 const best=state.rows.find(r=>state.parents.every((p,i)=>!protectedRole(p)||(i?r.mom:r.dad)===p.abo?.kind))
 if(best)fix(g,best.row,true)
}
