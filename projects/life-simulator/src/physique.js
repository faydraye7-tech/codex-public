// Fictional character progression. All measurements and limits are game values.
import {age,cap} from './game.js'
import {draw} from './abo.js'
import {physical,exactAge} from './story.js'
import {alphaGrowth} from './growth.js'
import {monthKey} from './month.js'
export const plans=['维持','增重','减重','增肌']
export const workouts=['力量训练','耐力训练','额外加餐']
const round=n=>Math.round(n*10)/10
const limit=(v,l,h)=>Math.min(h,Math.max(l,v))
function build(a){
 const levels=[[0,11.2],[1,15],[5,14.5],[10,15.4],[14,17.1],[18,19],[20,19]]
 for(let i=1;i<levels.length;i++){
  const [x,y]=levels[i-1],[end,value]=levels[i]
  if(a<end)return y+(value-y)*(a-x)/(end-x)
 }
 return 19
}
export function measure(g,p=g.me){
 const a=exactAge(g,p),h=physical(g,p)?.now??160,alpha=alphaGrowth(p,a,g.env.abo)
 const shape=draw(g.seed,p.id,893),f=p.fitness||{},train=f.power||0
 const natural=Math.max(2.5,(h/100)**2*(build(a)+shape*Math.min(5,2+a*1.3)+2.8*alpha))
 const base=round(natural),width=Math.min(18,natural*.17),lower=round(natural-width),upper=round(natural+width)
 const weight=round(limit(natural+(p.weightShift||0),lower,upper))
 const strength=round(cap(18+Math.min(22,a*1.1)+draw(g.seed,p.id,847)*22+alpha*17+train+(p.talent?.includes('运动健将')?5:0)-Math.max(0,a-50)*.32))
 const stamina=round(cap(28+Math.min(16,a)+draw(g.seed,p.id,848)*18+alpha*6+(f.endurance||0)-Math.max(0,a-55)*.32))
 const frame=a<12?'成长中':strength>=67?(h>=180?'高大健壮':'健壮有力'):strength>=56?'结实匀称':weight<base*.94?'轻盈':'匀称'
 return {h,weight,strength,stamina,frame,base,lower,upper}
}
export function paused(g){
 return g.preg?.carrier===g.me.id||g.me.recoverUntil>g.t
}
function record(g,why){
 const f=g.me.fitness,v=measure(g)
 const entry={t:g.t,why,weight:v.weight,h:v.h,strength:v.strength,stamina:v.stamina}
 const prev=f.history.at(-1)
 if(prev?.t===g.t&&prev.why===why)f.history[f.history.length-1]=entry
 else f.history.push(entry)
}
export function init(g){
 const p=g.me
 p.fitness??={power:0,endurance:0}
 const f=p.fitness
 f.plan??='维持';f.history??=[];f.since??=g.t
 if(!f.history.length)record(g,'首次记录')
}
function shift(g,amount){
 const p=g.me,v=measure(g),want=limit(v.weight+amount,v.lower,v.upper),goal=p.fitness.goal
 let next=round(want)
 if(goal!=null&&((amount>0&&v.weight<=goal&&want>=goal)||(amount<0&&v.weight>=goal&&want<=goal)))next=goal
 p.weightShift=round((p.weightShift||0)+next-v.weight)
 return round(measure(g).weight-v.weight)
}
function done(g,fx){
 const f=g.me.fitness,v=measure(g)
 if(f.goal==null||!(f.plan==='减重'?v.weight<=f.goal:v.weight>=f.goal))return false
 fx.push('体重目标达成'+(g.hidden.includes('外貌')?'':' · '+v.weight+' kg')+'，已转为维持')
 f.plan='维持';delete f.goal;f.since=g.t
 return true
}
function count(g){
 const f=g.me.fitness
 if(f.month!==monthKey(g.t)){f.month=monthKey(g.t);f.training=0;f.extra=0}
 return f
}
function train(g,mode,fx){
 const f=count(g),before=measure(g)
 const rate=(g.energy<18?.5:1)/(1+.65*f.training++)
 const power=mode==='力量训练'?1.1:mode==='耐力训练'?.15:.35
 const endurance=mode==='耐力训练'?1.15:mode==='力量训练'?.25:.55
 f.power=Math.min(29,Math.round((f.power+power*rate)*100)/100)
 f.endurance=Math.min(32,Math.round((f.endurance+endurance*rate)*100)/100)
 const after=measure(g)
 if(g.hidden.includes('属性'))return
 if(after.strength>before.strength)fx.push('力量 +'+round(after.strength-before.strength))
 if(after.stamina>before.stamina)fx.push('耐力 +'+round(after.stamina-before.stamina))
}
export function exercise(g,fx){
 if(age(g)>=6&&!g.me.dead&&!paused(g))train(g,'运动',fx)
}
export function month(g,fx){
 const f=g.me.fitness
 if(!f||g.me.dead)return
 const a=age(g),v=measure(g),key=monthKey(g.t-1),n=f.month===key?f.training:0
 const first=new Date((g.t-1)*60000)
 first.setUTCDate(1);first.setUTCHours(0,0,0,0)
 const elapsed=limit((g.t-f.since)/(g.t-first.getTime()/60000),0,1)
 if(a>=18&&!paused(g)&&f.plan!=='维持'&&!done(g,fx)){
  const rate=(g.hp<45?.55:1)*(1+.16*Math.min(3,n))*elapsed
  const delta=f.plan==='减重'?-.55:f.plan==='增肌'?.35:.65
  const change=shift(g,delta*rate)
  if(f.plan==='增肌')f.power=round(Math.min(29,f.power+.5*rate))
  if(!g.hidden.includes('外貌')&&change&&fx.filter(x=>x.startsWith('体重 · ')).length<2)fx.push('体重 · '+(change>0?'+':'')+change+' kg')
  if(!done(g,fx)&&(v.weight===v.upper&&delta>0||v.weight===v.lower&&delta<0)){
   f.plan='维持';delete f.goal;fx.push('达到本阶段体格范围，已转为维持')
  }
 }
 if(n===0){f.endurance=round(Math.max(0,f.endurance-.1));if(f.plan!=='增肌')f.power=round(Math.max(0,f.power-.1))}
 record(g,paused(g)?'计划暂停':f.plan)
}
export function act(g,a,H){
 const p=g.me,v=measure(g),f=p.fitness,plan=a.val
 if(a.type==='体重计划'){
  if(!plans.includes(plan))throw Error('请选择体重计划。')
  if(plan!=='维持'&&(age(g)<18||paused(g)))throw Error('现在先按自然成长和恢复节奏生活。')
  const goal=plan==='维持'?null:round(a.goal!=null&&a.goal!==''?+a.goal:limit(v.weight+(plan==='减重'?-3:3),v.lower,v.upper))
  if(goal!=null&&(!Number.isFinite(goal)||goal<v.lower||goal>v.upper||(plan==='减重'?goal>=v.weight:goal<=v.weight)))throw Error('请在当前范围内选择符合计划方向的目标体重。')
  f.plan=plan;f.since=g.t
  if(goal==null)delete f.goal
  else f.goal=goal
  H.fx.push(goal==null?'已停止自动调整':g.hidden.includes('外貌')?'已开始计划':'目标 '+goal+' kg')
  return '我把体重计划改成了「'+plan+'」。'+(goal==null?'接下来按照自己的日常节奏生活。':'每月结算，达到目标后自动转为维持。')
 }
 if(!workouts.includes(plan)||age(g)<18||paused(g))throw Error('现在不能安排这项活动。')
 const extra=plan==='额外加餐',lift=plan==='力量训练'
 if(!extra&&g.energy<10)throw Error('精力不足，先休息一下。')
 const c=count(g)
 if(extra){H.money(-H.price(g,18),'加餐');H.mod('energy',9)}
 else{H.mod('energy',-Math.max(7,(lift?15:13)-Math.floor((lift?v.strength:v.stamina)/14)));train(g,plan,H.fx)}
 const delta=extra?.3:lift?.15:-.25
 const gain=shift(g,delta/(1+c.extra++*.7))
 if(!g.hidden.includes('外貌'))H.fx.push('体重 '+(gain>0?'+':'')+gain+' kg')
 done(g,H.fx);record(g,plan)
 return extra?'我把多一份的餐点摆好，留出时间慢慢吃完。':lift?'我把上次训练的记录摊在面前，试着把每个动作做得更稳。':'傍晚我沿河跑了一圈。回到熟悉的路牌前，我记下今天的状态。'
}
