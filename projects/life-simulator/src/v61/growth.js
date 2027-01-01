// Fictional growth curve for the simulator. No clinical or population data.
// A separate deterministic draw avoids shifting the world's event stream on migration.
const tenth=n=>Math.round(n*10)/10
const stratum=gender=>gender==='女'?164:gender==='男'?176:170
const onset=p=>p.gender==='女'?11:p.gender==='男'?13:12
function noise(key){
 let x=(Math.imul(key>>>0,2654435761)+1013904223)>>>0
 x=Math.imul(x^(x>>>16),2246822507)>>>0
 return ((x^(x>>>13))>>>0)/4294967296-.5
}
const bounded=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
function fraction(age,p){
 const y=onset(p)
 const knots=[[0,0],[.5,.135],[1,.21],[2,.3],[4,.44],[6,.535],[9,.67],[y,.765],[y+2,.895],[y+4,.968],[y+6,.995],[20,1]]
 if(age<=0)return 0
 for(let i=1;i<knots.length;i++){
  let [x1,z1]=knots[i-1],[x2,z2]=knots[i]
  if(age<=x2)return z1+(z2-z1)*(age-x1)/(x2-x1)
 }
 return 1
}
export const biological=role=>/^(母亲|父亲|生父|生母|亲生母亲|亲生父亲|爸爸|妈妈)$/.test(role)
export function heightCheck(n,field='预期成年身高'){
 if(n!==''&&n!=null&&(!Number.isFinite(+n)||+n<20||+n>500))throw Error(field+'请填写 20 到 500 厘米之间的数字，或留空。')
}
export function validateGrowth(c){
 heightCheck(c.heightTarget)
 heightCheck(c.heightStart,'起始身高')
 if(c.heightStart&&c.heightTarget&&(c.age>=20?+c.heightStart!==+c.heightTarget:+c.heightStart>+c.heightTarget))throw Error('起始身高与预期成年身高不符，请调整其中一项或留空。')
 c.family.forEach(p=>heightCheck(p.height,p.role+'的成年身高'))
}
export function bodyFor(seed,p,parents=[],target,now,age=0){
 const key=(seed+Math.imul(p.id,1103515245))>>>0
 const ps=parents.filter(q=>q.body).slice(0,2)
 const baseline=stratum(p.gender)
 const diff=ps.reduce((s,q)=>s+q.body.aim-stratum(q.gender),0)/Math.max(1,ps.length)
 const variance=(noise(key)+noise(key+9371)+noise(key+333))*(ps.length?5:10)
 let aim=target?+target:tenth(bounded(baseline+diff*(ps.length===1?.48:.84)+variance,25,500))
 if(now)aim=age>=20?+now:Math.max(+now,aim)
 return {aim:tenth(aim),fixed:!!target||!!now&&age>=20,from:ps.map(q=>q.id),offset:0,
  start:now?+now:tenth(aim*(.294+noise(key+574)*.022)),age:now?age:0,
  habits:0,marks:[]}
}
export function setupBody(g,p,parents=[],target,now,age){
 if(!p.body)p.body=bodyFor(g.seed,p,parents,target,now,age)
 return p.body
}
// The underlying family estimate stays independent from the secondary type.
export function alphaGrowth(p,a,abo=true){
 if(!abo||p.abo?.kind!=='Alpha')return 0
 const start=Math.min(19,p.abo.at??16)
 return bounded((a-start)/Math.max(1,20-start),0,1)
}
export function growth(p,a,abo=true){
 const b=p.body
 if(!b)return null
 const base=tenth(b.aim+(b.fixed?0:b.offset)),r=fraction(a,p),anchor=fraction(b.age,p)
 const bonus=abo&&p.abo?.kind==='Alpha'&&!b.fixed?Math.min(500-base,7.5+noise(p.id+Math.round(b.aim*10))*5):0
 const target=tenth(base+bonus),fractionAtStart=alphaGrowth(p,b.age,abo)
 const progress=bounded((alphaGrowth(p,a,abo)-fractionAtStart)/Math.max(1e-6,1-fractionAtStart),0,1)
 const value=a>=20?target:tenth(b.start+(base-b.start)*bounded((r-anchor)/Math.max(1e-6,1-anchor),0,1)+bonus*progress)
 const range=b.fixed||a>=20?0:tenth((1-r)*(b.from.length===2?6:9))
 return {now:value,target,low:Math.max(value,tenth(target-range)),high:tenth(target+range),range,fixed:b.fixed}
}
export function markHeight(p,age,t,abo=true){
 let v=growth(p,age,abo)
 if(!v)return
 if(p.body.marks.at(-1)?.t!==t)p.body.marks.push({t,age:tenth(age),height:v.now,estimate:v.target})
}
export function growMonth(g,age){
 let b=g.me.body
 if(!b||age>=20||b.fixed)return
 // Monthly effects are capped; the same repeated action cannot force unlimited growth.
 const delta=(g.hp<50?-.055:g.hp<70?-.012:0)+bounded(b.habits,-3,3)*.016
 b.offset=Math.round(bounded(b.offset+delta,-Math.min(4,b.aim*.04),3)*1000)/1000
 b.habits=0
}
export function changeForecast(p,a,n,abo=true){
 heightCheck(n)
 if(!n)throw Error('请填写预期成年身高。')
 const current=growth(p,a,abo).now
 if(a<20&&n<current)throw Error('预期成年身高不能低于当前身高。')
 Object.assign(p.body,{start:a>=20?+n:current,age:a,aim:tenth(+n),fixed:true,offset:0})
}
