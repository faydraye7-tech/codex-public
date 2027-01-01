import {age,add,find,cap,label,price,person,int,rng,known,date,years,pick} from './game.js'
import * as Body from './physique.js'
import * as P from './private.js'
import * as C from './community.js'
import * as A from './abo.js'
import * as L from './path.js'
import * as T from './story.js'
const day=P.day
export const pairs=['男A×男O','男A×女O','女A×男O','女A×女O','男A×女B','男B×女B','男A×男B','女A×男B','女A×女B','男B×男B','男B×女O','男B×男O']
export const basePairs=pairs.slice(0,6)
export const furnishing=[['针织毯',85],['绵软靠枕',46],['旧式玩偶',30],['遮光帘',60],['隔味收纳箱',75]]
const tag=p=>p.gender+p.abo?.kind?.[0]
export function carrier(g,p,q=g.me){
 if(!P.adult(g,p)||!P.adult(g,q))return null
 if(!g.env.abo)return q.gender==='女'?q:p
 const allowed=g.c.setting?.pairs??basePairs
 for(const [a,b] of [[q,p],[p,q]])if(allowed.includes(tag(a)+'×'+tag(b)))return b
 return null
}
export function validate(c){
 const {pairs:v,diversity:d}=c.setting||{}
 if(v&&(!Array.isArray(v)||v.some(x=>!pairs.includes(x))))throw Error('请检查生育组合。')
 if(d&&(!Array.isArray(d)||d.length!==4||d.some(x=>!Number.isFinite(x)||x<0)||Math.abs(d.reduce((n,x)=>n+x,0)-100)>.001))throw Error('留学人群比例合计应为 100%。')
}
export const who=(g,id)=>g.me.id===id?g.me:find(g,id)
export function init(g){
 let m=g.me
 m.clubs??=[];m.scents??=[];local(g);Body.init(g)
 if(g.env.abo){
  for(const p of [m,...g.people])if(p.abo?.kind&&p.abo.profile){
   p.abo.rank??=A.rank(g,p);p.abo.profile.range??=Math.round(p.abo.profile.intensity*1.2)/10
  }
  if(!m.scents.length&&T.carer(g))remember(g,T.carer(g))
 }
 if(g.preg){
  const q=g.preg
  q.carrier??=carrier(g,find(g,q.partner))?.id||m.id;q.since??=q.due-270*day;q.care??=0;q.disclosure??='两人知晓'
 }
}
function remember(g,p){
 const me=g.me
 if(!p||me.scents.some(x=>x.id===p.id))return
 const note=p.abo?.profile?.note
 me.scents.push({t:g.t,id:p.id,story:(p.professional?'换班本翻页的声音，和照护人洗净的袖口。':p.kin?'家里的门轻轻合上，有人把我的鞋摆回原处。':'走廊尽头，那个人转过头来。')+(note&&note!=='无气味'?'空气里还留着一点'+note+'。':'我还记得阳光晒过衣服的气味。')})
}
export function family(g,fx){
 const m=g.me,a=m.abo
 if(!g.env.abo||!a?.kind||m.familyResponse)return
 const preference=g.c.setting?.stance||(g.env.system==='家族主导'?'看重等级':g.env.busy?'少有过问':'尊重意愿')
 const high=['S','A'].includes(A.rank(g,m)),p=T.carer(g)
 let s=preference==='少有过问'||!g.c.setting?.stance&&p?.professional?'家里的回复只有几行字。照护人把中心的说明抄进交班本，问我想让谁陪着去复查。':preference==='看重等级'?(high?'家里为这个等级高兴，很快就有人提起将来的职业和婚事。我把自己的志愿表压在了名册上。':'家人把对等级的失望带到了饭桌上。我听了一会儿，决定先把自己的学业安排好。'):'家人问我想不想聊聊这封信。晚饭还是老样子，座位上多放了一本手册。'
 m.familyResponse=s;T.carer(g)&&remember(g,T.carer(g))
 g.home.records.push({t:g.t,text:s});A.entry(g,'家人的回应',s)
 a.support+=preference==='看重等级'&&high?3:preference==='尊重意愿'?2:0
 if(preference==='看重等级')g.mood=cap(g.mood-(high?2:5))
 fx.push(s)
}
export const curve=n=>n<30?2.5:n<50?1.5:n<70?.8:n<85?.3:n<95?.12:.04
export function stats(g){
 const m=g.me,e=m.edu,p=m.abo?.profile
 return [[g,'skill','学识'],[e,'score','成绩'],[e,'language','外语'],[e,'practice','实践'],[m.abo,'knowledge','制度知识'],[p,'control','控制'],[p,'sensitivity','感知'],...m.stats.filter(s=>!s.formula).map(s=>[s,'v',s.n])].filter(([o,k])=>Number.isFinite(o?.[k])).map(([o,k,n])=>[o,k,n,o[k]])
}
const round=x=>Math.round(x*1000)/1000
export function taper(g,list,fx,kind){
 if(['改写','接管','入学','求学中止','留学归来'].includes(kind))return
 const m=g.me,r=m.practiceLog??={}
 let hit=false
 for(const [o,k,n,old] of list){
  if(o[k]<=old)continue
  const key=k==='v'?'属性'+n:k,prev=r[key]||{},limit=k==='v'?o.hi:100,lo=k==='v'?o.lo:0
  const score=(old-lo)*100/(limit-lo)
  const repeat=prev.kind===kind&&prev.month===P.ordinal(g.t)?prev.repeat+1:0
  const varied=prev.kind!==kind&&prev.kind&&kind!=='月结'
  const plateau=score>=85&&!varied&&repeat>1
  const factor=(g.energy<20||g.hp<45?.55:1)*(m.unbindUntil>g.t?.75:1)*(varied?1.12:1)/(1+repeat*.42)
  const gain=Math.min(curve(score),Math.min(1,(o[k]-old)/(kind==='月结'?5:k==='v'?2.5:4))*curve(score)*factor)
  o[k]=Math.min(limit,round(old+(plateau?0:gain)))
  r[key]={month:P.ordinal(g.t),kind,repeat}
  if(plateau&&!hit){fx.push('遇到瓶颈 · 换一种练习或休整到下月');hit=true}
  for(let i=0;i<fx.length;i++)if(fx[i].startsWith(n+' +')||n==='成绩'&&fx[i].startsWith('入学成绩 '))fx[i]=fx[i].startsWith('入学成绩 ')?'入学成绩 '+o[k]:n+' +'+round(o[k]-old)
 }
}
export function month(g,fx){
 Body.month(g,fx)
 const m=g.me,t=g.t,c=P.careOf(m),mark=P.mark(g)
 if(c.tolerance>0&&t-c.lastMed>60*day)c.tolerance--
 if(m.unbindUntil>t)g.mood=cap(g.mood-1)
 if(mark&&mark.ends==null){
  const q=find(g,mark.with),near=q.loc===g.loc&&!L.abroad(g)||q.locale?.destination&&q.locale.destination===L.abroad(g)
  g.mood=cap(g.mood+(near?2:-2));A.changeLoad(g,near?-10:5)
  if(!near&&P.ordinal(t)%3===0&&!fx.includes('与标记对象分处两地，思念影响心情'))fx.push('与标记对象分处两地，思念影响心情')
 }
 if(m.room?.invited&&m.room.last+30*day<t)delete m.room.invited
 for(const [key,entry] of Object.entries(m.practiceLog||{}))if(['language','practice'].includes(key)&&P.ordinal(t)-entry.month>5&&m.edu[key]>15)m.edu[key]=round(m.edu[key]-.12)
 if(g.env.abo&&age(g)<13&&T.carer(g))remember(g,T.carer(g))
 const q=g.preg
 if(q&&q.due>t){
  if(who(g,q.carrier)?.dead||rng(g)<(q.care>=2?.002:.007)){
   if(q.carrier===m.id)g.hp=cap(g.hp-4)
   g.preg=null;fx.push('孕程意外中止，家人需要一段休养时间。')
  }else if(q.disclosure==='家人知晓')g.energy=cap(g.energy+3)
 }
 for(const p of g.people.slice()){
  if(p.dead)continue
  if(p.role==='子女'&&age(g,p)<18){
   if(p.upbringing!=='专业托管')p.upbringing=(p.auto??g.auto.includes('养育'))?'自动养育':'家庭照护'
   if(p.upbringing==='专业托管'){
    const cost=price(g,240)
    if(g.cash>=cost){g.cash=round(g.cash-cost);g.ledger.push({t,n:-cost,why:'子女照护',total:g.cash});p.growth=cap((p.growth||0)+.12)}
    else{p.upbringing='家庭照护';p.auto=false;fx.push('托管费不足，改回家庭照护')}
   }
   if(age(g,p)>=6&&age(g,p)<18)p.job='学生'
  }
  if(!p.known||!(p.kin||p.mate===m.id||p.close>=58||p.memory.length||p.circle||p.expecting))continue
  const lifeStage=age(g,p)<6?0:age(g,p)<18?1:2
  const npc=p.routine??={funds:500,pressure:25,months:0,goal:C.bio(g,p).goal,stage:lifeStage}
  if(npc.stage!==lifeStage){npc.stage=lifeStage;npc.goal=C.bio(g,p).goal}
  npc.months++;npc.pressure=cap(npc.pressure+int(g,-6,8))
  npc.funds=Math.max(0,npc.funds+int(g,-55,age(g,p)>=18?158:72))
  const cycle=P.state(g,p)
  if(cycle?.hard){npc.pressure=cap(npc.pressure+6);p.mind='这几天打算少安排些事。'}
  if(npc.months%4===0){
   const work=age(g,p)>=18&&age(g,p)<65&&!(p.circle?.stage&&g.t<p.circle.until)
   let event=npc.pressure>65?'推掉了几场聚会，留出时间休整。':age(g,p)<6?'学会了一件新的小事。':work?pick(g,['跟着同行做完一项新委托。','攒下了一笔钱，开始考虑'+npc.goal+'。','换了工作搭档，需要重新磨合。']):'和新朋友一起练习'+L.profile(g,p).interest+'。'
   if(work&&!p.caregiver&&!p.professional&&npc.months%12===0&&npc.pressure<55&&npc.funds>=850){
    const goal=npc.goal
    if(goal==='攒钱旅行'){npc.funds-=750;event='拿出积蓄去了一次短途旅行，带回来一叠明信片。'}
    else if(goal==='经营一家小店'&&npc.funds>=1700){npc.funds-=1600;p.job='店主';event='租下第一间店面，正忙着试营业。'}
    else if(goal==='晋升主管'&&npc.months>=24){p.job='部门主管';event='通过了内部面试，开始带自己的团队。'}
    else if(goal==='深造进修'){npc.funds-=500;npc.courses=(npc.courses||0)+1;event='利用周末报名进修，最近很少能腾出时间。'}
    if(event.includes('店面')||event.includes('团队'))npc.goal=p.ambition='照顾家人'
   }
   npc.news=event;npc.updated=t
   if(npc.pressure>65)npc.pressure-=20
   p.past.push(date(t)+'，'+event)
   if(!p.kin&&!p.mate&&p.close>22&&p.memory.at(-1)?.t<add(t,-6))p.close=cap(p.close-1)
   if(p.circle&&p.circle.academic<99)p.circle.academic=round(p.circle.academic+curve(p.circle.academic)*.18)
   if((p.mate===m.id||p.trust>74&&rng(g)<.12)&&fx.filter(x=>x.startsWith('近况 · ')).length<3)fx.push('近况 · '+label(g,p)+' · '+event)
  }
  const other=find(g,p.mate)
  if(p.expecting&&p.expecting.due<=t){
   const mate=find(g,p.expecting.other);delete p.expecting
   const b=person(g,'故人子女',0,{birth:t,parents:[p.id,mate?.id].filter(Boolean),kin:p.kin||!!mate?.kin},p.close>52)
   T.initializePerson(g,b,[p,mate].filter(Boolean));g.people.push(b);g.tree.push([b.id,p.id,'子女'])
   p.past.push(date(t)+'，孩子出生。');p.recoverUntil=add(t,3)
   if(b.known)fx.push(label(g,p)+'家添了新成员')
  }else if(other&&!other.dead&&!p.expecting&&!p.kin&&!other.kin&&age(g,p)<45&&!(p.recoverUntil>t)&&carrier(g,other,p)===p&&rng(g)<.002){
   p.expecting={due:add(t,9),other:other.id}
  }
 }
 if(m.center?.registered){const latest=[];C.recommend(g,latest);const prev=fx.findIndex(u=>u.startsWith('匹配中心 · '));if(prev>=0)fx.splice(prev,1);fx.push(...latest)}
}
export function born(g,b,fx){
 const q=g.preg,u=who(g,q.carrier)
 if(u){u.recoverUntil=add(g.t,3);u.past.push(date(g.t)+'，'+b.name+'出生。')}
 if(q.partner)g.tree.push([b.id,q.partner,'子女'])
 b.upbringing=q.plan||'家庭照护';if(q.plan)b.auto=q.plan!=='家庭照护';b.growth=Math.min(5,(q.care||0)*.5)
 b.past.push('在'+L.town(g)+'出生。'+(q.care?'出生前有 '+q.care+' 次家庭陪诊记录。':''))
 fx.push((u===g.me?'我':label(g,u))+'进入产后恢复期 · '+b.upbringing)
 g.preg=null
}
export function nextPoint(g){
 const n=g.afterNight,m=P.mark(g)
 return Math.min(P.nextPoint(g),...[n?.expires,n?.test,m?.until,g.me.assessed,g.me.unbindUntil,g.me.recoverUntil].filter(t=>t>g.t))
}
export function tick(g,fx){
 let n=g.afterNight,stop=false
 if(g.t===g.me.assessed){fx.push('解除评估等待期结束，可以自行决定是否解除标记');stop=true}
 if(g.t===g.me.unbindUntil)fx.push('标记解除恢复期结束')
 if(g.t===g.me.recoverUntil)fx.push('产后恢复期结束')
 if(g.t===P.profileOf(g.me).mark?.until){P.unlink(g);fx.push('临时标记已自然消退')}
 if(!n)return stop
 if(n.expires===g.t&&!n.decided){const choice=n.carrier!==g.me.id&&rng(g)<.5;n.decided=choice?'对方自行采取措施':'等待结果';if(choice)n.prob*=.12;fx.push('限时选择已结束 · '+n.decided)}
 if(n.test<=g.t){
  const u=who(g,n.carrier),ok=u&&!u.dead&&rng(g)<n.prob
  if(ok)g.preg={partner:n.partner,carrier:n.carrier,since:n.t,due:n.t+int(g,250,283)*day,care:0,disclosure:'两人知晓',planned:!!n.planned}
  fx.push(ok?'孕程确认 · '+(u===g.me?'我':label(g,u))+' · 预计 '+date(g.preg.due):'收到结果 · 本次没有开始孕程')
  g.afterNight=null;return true
 }
 return stop
}
function stock(g,H,name){
 if(P.items(g,name).length)return
 const row=P.supplies(g).find(r=>r[0]===name)
 if(!row)throw Error('暂时不能购买。')
 H.money(-price(g,row[1]),name)
 g.items.push({name,id:g.next++,type:row[2],place:'随身',special:true,from:date(g.t)+'购入'})
}
export function reason(g,p){
 if(!P.candidate(g,p))return '只能与双方自愿的成年非亲属讨论'
 const u=carrier(g,p)
 if(!u)return '当前设定未开放该组合'
 if(g.preg||g.afterNight||u.expecting)return '已有待确认的结果或孕程'
 if(u.recoverUntil>g.t)return '产后恢复中'
 if(age(g,u)>=50)return '已过生育阶段'
 return ''
}
function night(g,p,a,H){
 const m=g.me,plan=a.type==='生育',v=a.val,safe=v==='保护'||v==='暂不计划'
 if(!P.candidate(g,p)||plan&&!P.links(g,p))throw Error('双方须为成年的非亲属，家庭计划需要稳定关系。')
 if(!plan&&![ '保护','不使用'].includes(v))throw Error('请确认保护措施。')
 if(P.profileOf(m).boundary==='仅陪伴'||P.profileOf(p).boundary==='仅陪伴')throw Error('目前只愿接受陪伴。')
 if(plan&&!safe&&reason(g,p))throw Error(reason(g,p))
 if(!plan&&safe&&!P.items(g,'避孕套').length&&g.cash<price(g,28))throw Error('避孕套库存不足，资金不够购买。')
 if(p.trust<(plan?48:25)||p.toward<27||rng(g)>Math.min(.96,(p.trust+p.toward+(P.links(g,p)?38:12))/175))return p.name+'想了一会儿，摇摇头。「这回先到这里吧。」我点点头。我们各自回家，原来的约定没有改变。'
 H.bond(2)
 const text=plan?'我们把接下来一年的安排一件件摊开，谈过费用，也谈过谁愿意多腾出一点时间。':p.name+'和我谈过彼此的期待和界限，确认双方都愿意之后才把夜晚留给了彼此。清晨，我们一起走到分岔路口。'
 return resolveNight(g,p,safe?'保护':'不使用',H,text,plan)
}
// All three entry points share inventory, risk and the time-limited decision.
export function resolveNight(g,p,protection,H,text,plan=false){
 const safe=protection==='保护'
 if(!['保护','不使用'].includes(protection))throw Error('请明确选择是否使用避孕套。')
 const why=reason(g,p),u=carrier(g,p)
 if(safe){
  if(!plan){stock(g,H,'避孕套');P.take(g,'避孕套');H.fx.push('避孕套 −1')}
  return text+(plan?'本次按暂不计划的约定采取保护措施。':'这次使用了避孕套。')+'本次不会触发孕程。'
 }
 if(why)return text+'这次没有使用避孕套，本次没有新的孕程可能。'+why+'。'
 const n=g.afterNight={partner:p.id,carrier:u.id,planned:plan,t:g.t,test:g.t+14*day,expires:g.t+3*day,prob:(plan?.46:.26)*(age(g,u)>43?.24:age(g,u)>35?.68:1)}
 if(plan)n.decided='计划生育'
 else g.alert={kind:'后续',t:g.t}
 return text+'这次没有使用避孕套。'+(plan?'我们约好一起等结果。':'我在日历上圈出了接下来要留意的时间。')
}
export const types=['生育','夜晚邀约','事后决定','周期处理','孕期安排','育儿安排','评估标记','布置','筛查','世界规则']
export function act(g,a,H){
 const {type:k,val:v}=a,p=find(g,a.id),m=g.me,{mod,fx}=H
 if(k==='世界规则'){
  const rule={...g.c.setting,ranks:v.ranks,pairs:v.pairs,diversity:v.diversity,stance:v.stance}
  const c={...g.c,setting:rule};A.validateAbo(c);validate(c);g.c.setting=rule
  return '已更新未来分化、生育和留学规则。现有人物的档案与进行中的孕程保留。'
 }
 if(k==='筛查'){
  if(!g.env.abo||m.abo.kind||m.screened||age(g)<10)throw Error('不在筛查阶段。')
  m.screened=true;m.abo.knowledge+=1;g.calendar.push({t:add(g.t,3),text:'分化复查'})
  return '中心把表格交回给我。'+(age(g)>=16?'我拿到了延迟分化的跟踪安排。':'筛查只记录成长情况，结果还没有定下来。')+'下一次复查记在了日程上。'
 }
 if(k==='生育'||k==='夜晚邀约')return night(g,p,a,H)
 if(k==='事后决定'){
  const n=g.afterNight
  if(!P.adult(g)||!n||n.decided||n.expires<=g.t)throw Error('限时选择已经结束。')
  const u=who(g,n.carrier)
  if(!P.adult(g,u))throw Error('本次安排已失效。')
  g.alert=null
  if(v==='暂缓')return '我想再考虑一下，截止时间已经记在主页。'
  if(u!==m){
   const yes=rng(g)<(v==='建议使用'?.82:.48)
   n.decided=yes?'由对方使用':'对方决定等待'
   if(yes)n.prob*=.12
   return u.name+'听完我的想法，决定'+(yes?'自行采取紧急措施。':'暂不采取措施，等结果。')
  }
  if(v==='使用紧急避孕药'){stock(g,H,'紧急避孕药');P.take(g,'紧急避孕药');n.prob*=.12}
  else if(v!=='等待结果')throw Error('请重新确认。')
  n.decided=v
  return v==='等待结果'?'我决定先等结果。':'我用了紧急避孕药。游戏中的意外孕程概率下降，仍需等待结果。'
 }
 if(k==='周期处理'){
  const s=P.state(g)
  if(!s?.eligible||!g.alert||g.alert.peak!==s.peak)throw Error('这次预警已结束。')
  if(v==='继续安排'){g.alert=null;return '我记住了这段时间，决定先照常安排。'}
  if(!s.active)throw Error('尚未进入周期。')
  if(v==='寻求陪伴'){
   if(!P.links(g,p)||!A.ao(m,p))throw Error('需成年且互相同意的 AO 伴侣。')
   if(p.trust<40||rng(g)>.85)return p.name+'眼下没法赶来。我还可以换一个照护方案。'
   H.bond(2);m.careState.until=s.end;A.changeLoad(g,-24);g.alert=null
   return p.name+'答应过来陪我。我们先商量好距离，对方在窗边坐下。等屋里的气味慢慢安定下来，我才发现茶已经凉了。'
  }
  if(v==='分化中心'||v==='居家休养'){
   if(v==='分化中心')H.money(-price(g,90),'中心照护')
   g.alert=null
   if(v==='分化中心'){m.careState.until=s.end;A.changeLoad(g,-45);return '中心安排了一间安静的休息室。我把这几天的安排交给值班员逐条核对。'}
   return P.rest(g,fx,mod)
  }
  stock(g,H,v);const r=P.med(g,v,null,fx);g.alert=null;return r
 }
 if(k==='评估标记'){
  const z=P.mark(g)
  if(!z||z.ends!=null||m.assessedFor===z.with)throw Error('现在无需重新评估。')
  m.assessed=g.t+30*day;m.assessedFor=z.with
  return '中心记录了我的解除意愿。'+date(m.assessed)+' 起可以确认解除。此后半年双方都需要恢复，不能再次标记。'
 }
 if(k==='布置'){
  if(!P.careAge(g))throw Error('尚未开启。')
  const r=m.room??={objects:[],privacy:'仅自己'}
  if(v==='留香'){
   const o=g.items.find(x=>!x.out&&x.id===a.item&&x.scentUntil>g.t)
   if(!o)throw Error('信物的气味已淡去。')
   r.invited=o.from;r.last=g.t;return '我把那方手帕压在枕边，房间里有了熟悉的气味。'
  }
  if(['仅自己','允许伴侣'].includes(v)){r.privacy=v;return '我重新确认了房间的进入权限。'}
  const row=furnishing[v]
  if(!row||r.objects.includes(row[0]))throw Error('这件物品已经布置好了。')
  H.money(-price(g,row[1]),row[0]);r.objects.push(row[0]);r.location=L.town(g)
  g.items.push({id:g.next++,name:row[0],place:'小窝',type:'家具',special:true,from:date(g.t)+'购入'})
  return '我把'+row[0]+'安置在窗边。终于有个不用跟别人解释的小角落。'
 }
 if(k==='孕期安排'){
  const q=g.preg
  if(!q||!P.adult(g))throw Error('当前没有孕程。')
  if(v==='陪诊'){
   if(q.last===P.ordinal(g.t))throw Error('本月已完成。')
   H.money(-price(g,85),'产检');q.care++;q.last=P.ordinal(g.t)
   return '我们对着日历重新核对了进度。回去的路上，多买了一只很小的碗。第 '+q.care+' 次检查记进了手册。'
  }
  if(v==='告知家人'){q.disclosure='家人知晓';return '家人们听完静了一会儿。晚上，有人送来了一锅汤，也有人开始帮忙调整值班表。'}
  q.plan=v;return '出生后的初步安排是'+v+'，之后可以随时调整。'
 }
 if(k==='育儿安排'){
  H.check()
  if(p.role!=='子女'||age(g,p)>=18)throw Error('请为未成年的子女选择照护方式。')
  if(['家庭照护','自动养育','专业托管'].includes(v)){
   p.upbringing=v;p.auto=v!=='家庭照护'
   return '我把作息表重新排了一遍，'+p.name+'之后由'+v+'。'
  }
  H.bond(2);mod('energy',-5)
  p.growth=cap((p.growth||0)+.45);p.past.push(date(g.t)+'，和家人一起'+v+'。')
  return '我和'+p.name+'一起'+v+'。'+(age(g,p)<3?'孩子把手攥成了小拳头，困得睁不开眼。':'临睡前孩子还在说今天新发现的事，我决定明天再空出一点时间。')
 }
 throw Error('行动类型有误。')
}

export function local(g,fx=[]){
 const dest=L.abroad(g),m=g.me
 if(m.locationCountry&&m.locationCountry!==dest||dest&&!m.locationCountry){
  if(m.room?.objects.length){
   m.room.location=L.town(g)
   delete m.room.invited
   fx.push('搬家 · 带走了小窝的物件，重新收拾好房间')
  }
  delete m.spot
 }
 if(g.env.abo){
  const system=dest==='北岚'?'平权社会':dest==='澄海'?'分型管理':A.society(g.c).system
  if(m.locationCountry!==dest&&g.env.system!==system)fx.push('所在地制度 · '+system)
  g.env.system=system
 }
 m.locationCountry=dest
}
export function recall(g,p,fx){
 const m=g.me,n=m.scents.length,rec=m.scents.find(x=>x.id===p.id)
 if(!rec&&p.known&&!p.dead&&(p.caregiver||p.memory.filter(x=>x.who===m.id).length>=3)){
  remember(g,p)
  if(m.scents.length>n)fx.push('记住了与'+label(g,p)+'有关的气味')
 }else if(rec&&g.t>add(rec.last??rec.t,12)&&p.memory.at(-1)?.t===g.t){
  rec.last=g.t;g.mood=cap(g.mood+2)
  fx.push('熟悉的味道 · '+rec.story)
 }
}
