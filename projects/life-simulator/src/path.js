
import {age,person,find,cap,price,date,add,label,int} from './game.js'
import {draw} from './abo.js'
import {initializePerson} from './story.js'
import {ordinal} from './private.js'
import {nationality,rememberSource,schoolSource} from './community.js'
export const types=['入学','课程','选专业','语言学习','申请留学','留学归来','求学中止','应聘','履职','辞职','邀约','结交','备考','互助']
export const stages=['启蒙','幼儿园','小学','初中','高中','大学','硕士','博士']
export const majors=['数据科学','工程技术','经济管理','教育学','新闻传播','艺术设计','外语','基础科学']
export const interests=['散步','摄影','读书','手作','音乐','运动']
import * as Society from './social.js'
import {catalog,circles,focus,lesson} from './education.js'
import * as Body from './physique.js'
const modern=g=>['当代城市','乡村'].includes(g.env.kind)
const from=(g,i,salt,list)=>list[Math.floor(draw(g.seed,i,salt)*list.length)]
export const degree=n=>n===4.5?'专科':['未入学','学前','小学','初中','高中 / 中职','本科','硕士','博士'][n]||'未入学'
export const campus=g=>g.me.edu.school
export const abroad=g=>campus(g)?.country||''
export const location=(g,i=g.loc)=>i===2&&campus(g)?campus(g).name:i===7&&job(g)?g.contract.unit:abroad(g)&&i===0?'留学生宿舍':g.env.places[i]
export const town=g=>abroad(g)||g.c.town
export const address=g=>g.me.spot?town(g)+' · '+g.me.spot:location(g).startsWith(town(g))?location(g):town(g)+' · '+location(g)
export const present=(g,p)=>p.loc===g.loc&&(!g.me.spot||p.venue===g.me.spot)&&(!abroad(g)||p.locale?.destination===abroad(g)||p.circle?.key===campus(g)?.key||p.circle?.key===g.contract?.key&&p.circle)
export const teamwork=(g,p)=>age(g)<6?'一起玩拼图':related(g,p)==='同事'?'一起处理项目':related(g,p)==='同窗'?'一起学习':'交流经验'
function bounds(g){
 const s=g.env.schoolAge
 return [0,3,s,Math.min(s+6,Math.max(16,s)),Math.min(s+9,17),18,22,25,29]
}
function schoolLevel(g,a){
 const b=bounds(g)
 return a<3?0:a<b[2]?1:a<b[3]?2:a<b[4]?3:a<18?4:5
}
export function level(g){
 const e=g.me.edu
 return age(g)<18?schoolLevel(g,age(g)):e.degree>=7?8:e.degree>=6?7:e.degree>=5?6:5
}
export function grade(g){
 const s=campus(g)
 if(!s)return ''
 const years=Math.max(1,Math.floor((ordinal(g.t)-ordinal(s.start))/12)+1)
 return s.name+' · 第 '+Math.min(s.years,years)+' 年'
}
export function init(g){
 const a=age(g)
 g.incident=null;g.lastScene=null;g.sceneCount=0
 if(g.me.edu)return
 const adult=a>=18,n=schoolLevel(g,a)
 let degree=adult?g.me.circle?.degree??(a>=22?5:4):Math.max(0,n-1)
 if(adult&&g.c.priorDegree!=null&&!g.cut)degree=Math.max(4,Math.min(a>=25?6:a>=22?5:4,+g.c.priorDegree||4))
 const student=adult&&a>18&&a<22&&(!g.work||g.work==='学生')&&g.c.priorDegree==null
 g.me.edu={degree,history:[],school:null,score:Math.min(75,39+a),language:Math.min(48,6+2*a),practice:Math.min(48,a*2),major:degree>=4.5?(g.me.circle?.major||g.c.major||majors[0]):'',offer:null,career:[],visits:[]}
 if(degree>0)g.me.edu.history.push({name:'开局前经历',degree,major:g.me.edu.major,end:g.t})
 if(student||!adult&&n>0)baseline(g,n,student)
}
function baseline(g,n,adult=false){
 const e=g.me.edu,b=bounds(g),row=schools(g)[0]
 if(!row)return
 const start=add(g.me.birth,12*b[n]),end=add(g.me.birth,12*b[n+1])
 e.school={...row,stage:n,start,end,years:Math.max(1,b[n+1]-b[n]),major:adult?g.c.major||majors[0]:'',peers:[],key:'base/'+n+'/'+start,paid:0}
 if(!g.work)g.me.job=n===1?'幼儿园小朋友':g.env.split&&!adult?'居家学习':'学生'
 if(g.v5At==null||g.ops.length>g.v5At){
  const r=g.r
  g.r=(g.seed+Math.imul(15731,g.me.id)+ordinal(g.t))>>>0
  meet(g,false,2)
  g.r=r
 }
}
export function schools(g){
 const n=level(g),b=bounds(g)
 return n>0&&n<=7?catalog(g,n,Math.max(1,b[n+1]-b[n])):[]
}
function askSchool(g,previous=null){
 const e=g.me.edu,n=level(g)
 e.admission={t:g.t,open:true,stage:n,from:previous?.name||'',degree:e.degree}
 if(!g.work)g.me.job=n>7?'自由安排':'待择校'
}
export function decide(g,a,H){
 const e=g.me.edu,d=e.admission
 if(!d||d.stage!==level(g)||e.school)throw Error('这次升学安排已结束。')
 if(a.val==='稍后'){
  if(d.stage>7)delete e.admission
  else{
   d.open=false
   // The first day belongs to the school the player eventually chooses.
   const pending=[g.choice,...g.queue||[]].filter(Boolean)
   const i=pending.findIndex(x=>['school','teen'].includes(x.kind))
   if(i>=0){
    d.firstDay=pending.splice(i,1)[0]
    g.choice=pending.shift()||null;g.queue=pending
   }
  }
  if(!g.work)g.me.job=d.stage>=5?'自由安排':'待择校'
  return d.stage>7?'我把学位证收进抽屉，接下来的路由我自己安排。':'我留下了几份简章，想再考虑一下。可以从主页或学业页继续择校。'
 }
 if(a.val==='继续'){d.open=true;return '我翻开了上次留下的招生简章。'}
 if(a.val==='就业'){
  const text=act(g,{type:'应聘',val:a.job},H)
  delete e.admission;return text
 }
 const row=schools(g).find(x=>x.id===a.val)
 if(!row)throw Error('请选择正在招生的学校。')
 const type=row.country&&!(e.offer?.id===row.id&&e.offer.stage===row.stage&&e.offer.until>g.t)?'申请留学':'入学'
 return act(g,{...a,type},H)
}
export function month(g,fx){
 const e=g.me.edu,s=e.school
 if(s&&g.auto.includes('学习')){
  g.skill=cap(g.skill+.22*s.bonus)
  e.score=cap(e.score+(e.score<75?.32:.08)*s.bonus)
  e.language=cap(e.language+(s.country?.6:focus(s.group)==='外语'?.4:.08))
  e.practice=cap(e.practice+(s.id===3||s.id===5?.7:[7,8,11].includes(s.group)?.4:.14))
 }
 if(job(g)&&g.auto.includes('工作'))progress(g,2,fx)
 if(e.offer&&g.t>=e.offer.until){e.offer=null;fx.push('留学录取期限已过')}
 if(s&&s.end<=g.t)graduate(g,fx)
}
export function graduate(g,fx){
 const e=g.me.edu,s=e.school
 if(!s)return
 e.degree=Math.max(e.degree,s.degree)
 e.history.push({name:s.name,degree:s.degree,major:s.major,end:g.t,score:Math.round(e.score),country:s.country})
 e.school=null;e.offer=null
 if(s.major)e.major=s.major
 for(const p of g.people)if(!p.dead&&p.circle?.key===s.key&&s.stage>=4){p.job=s.stage===4?'毕业生':'求职中';p.past.push(date(g.t)+'，从'+s.name+'毕业。')}
 if(!g.work)g.me.job='自由安排'
 const info=s.name+'毕业'+(s.major?' · '+s.major:'')+(s.country?' · 结束留学，回到'+g.c.town:'')
 fx.push(info);g.me.past.push(date(g.t)+'，'+info+'。')
 askSchool(g,s)
 fx.push(e.degree>=7?'完成博士学业 · 可选择工作或自由安排':'下一学段 · '+(e.degree===4.5?'专升本':stages[level(g)])+'择校')
}
export function birthday(g,fx){
 const e=g.me.edu,a=age(g),n=level(g)
 if(e.school&&g.t>=e.school.end)graduate(g,fx)
 if(a>=3&&a<=18&&!e.school&&e.admission?.stage!==n){
  askSchool(g)
  fx.push('新学段 · '+stages[n]+'择校')
 }
 if(a===65){if(g.contract?.career!=null)e.career.push({...g.contract,end:g.t});g.contract=null}
}
function member(g,p,group,deg,major='',origin='',key='',n=0){
 const skill=Math.floor(draw(g.seed,p.id,654)*42)
 const talent=from(g,p.id,655,['学术','沟通','动手','外语'])
 const attr=(salt,boost)=>Math.min(100,Math.floor(15+draw(g.seed,p.id,salt)*51+boost))
 return {origin,key,group,stage:n,degree:deg,major,background:p.oldBackground||(p.household&&!p.kin?Society.biography(g,p,group):from(g,p.id,673,circles[group])),interest:from(g,p.id,656,interests),talent,
  academic:Math.min(100,Math.round(12+skill+deg*5+n*1.5+([1,6].includes(group)?group===6?16:10:0)+(talent==='学术'?8:0))),
  social:attr(676,(talent==='沟通'?20:0)+([7,10,11].includes(group)?15:0)),hands:attr(677,(group===3?18:[7,8].includes(group)?14:0)+(talent==='动手'?15:0)),language:attr(678,([2,4,10].includes(group)?21:0)+(talent==='外语'?14:0))}
}
export function profile(g,p){
 const a=age(g,p),n=schoolLevel(g,a)
 if(p.edu)return member(g,p,0,p.edu.degree,p.edu.major)
 const c=p.circle
 if(c&&(!c.stage||g.t<c.until))return c
 const deg=a<18?Math.max(0,n-1):a<21?4:from(g,p.id,631,a>=25?[3,4,4.5,5,5,6,7]:[3,4,4.5,5])
 if(c){
  const reached=c.stage<5?Math.max(c.stage,deg):c.goal
  return {...c,degree:reached,academic:cap(c.academic+Math.max(0,reached-c.degree)*4),stage:a<18?n:0}
 }
 return member(g,p,from(g,p.id,632,[0,0,0,1,2,3]),deg,deg>=4.5?from(g,p.id,633,majors):'','','',a<18?n:0)
}
export function schoolLabel(g,p){
 const c=profile(g,p)
 return c.stage?((c.stage===p.circle?.stage?p.circle.title:null)||stages[c.stage])+'在读':degree(c.degree)
}
function meet(g,work=false,count=1){
 const s=work?g.contract:campus(g),j=job(g),names=[]
 if(!s)throw Error('先选择学校或工作。')
 for(let i=0;i<count;i++){
  const a=work?int(g,22,48):age(g),role=work?'同事':s.country?'留学同学':'同学'
  let p
  if(g.people.length>=390){
   p=Society.pick(g,g.people.filter(x=>!x.known&&!x.kin&&!x.dead&&!x.mate&&!x.circle&&!x.professional&&Math.abs(age(g,x)-a)<=1&&(!work||age(g,x)>=18)),g.ops.length*11+i+981,g.me,Society.campusBand(work?j.group:s.group))
   if(!p)break
   p.known=true;p.role=role;p.loc=work?7:2
  }else{
   p=person(g,role,a,{loc:work?7:2});Society.assign(g,p,Society.campusBand(work?j.group:s.group));initializePerson(g,p);g.people.push(p)
  }
  const d=work?Math.min(7,Math.max(j.min||3,Math.floor(j.min)+int(g,0,j.min>=4?1:3))):Math.max(0,s.stage-1)
  p.job=work?j.title:s.stage===1?'幼儿园小朋友':'学生'
  p.circle=member(g,p,work?j.group:s.group,d,work?j.major:s.major,work?s.unit:s.name,s.key,work?0:s.stage)
  if(!work){p.circle.until=s.end;p.circle.goal=s.degree;p.circle.title=s.title}
  if(!work&&s.country)nationality(g,p,s.country,s.peers.length)
  rememberSource(g,p,work?'职场':schoolSource(p.circle),p.circle.origin)
  s.peers.push(p.id);p.past.push(date(g.t)+'，与我相识于'+p.circle.origin+'。');names.push(p.name)
 }
 return names
}
export function acquainted(g,where){
 const s=where==='职场'?g.contract:campus(g)
 if(!s?.peers)return []
 return s.peers.map(id=>find(g,id)).filter(p=>p?.known&&!p.dead)
}
export function related(g,p){
 const c=p.circle
 if(!c)return ''
 if(c.key===campus(g)?.key)return '同窗'
 if(c.key===g.contract?.key)return '同事'
 return c.stage?'校友':'旧同事'
}
export function eligible(g,p){
 if(!p||p.kin||p.professional||p.caregiver||p.dead||!p.known||p.block||age(g)<18||age(g,p)<18||g.me.dead||p===g.me)return false
 return !p.parents?.includes(g.me.id)&&!g.me.parents?.includes(p.id)&&!p.parents?.some(i=>g.me.parents?.includes(i))&&!g.tree.some(([a,b])=>a===p.id&&b===g.me.id||b===p.id&&a===g.me.id)
}
export function heart(g,p){
 const c=profile(g,p),bond=p.court?.[g.me.id]||{dates:0,shared:0}
 const together=p.mate===g.me.id||g.me.connections?.includes(p.id)
 const progress=Math.min(100,Math.round(p.close*.34+Math.min(5,p.memory.filter(m=>m.who===g.me.id).length)*4+bond.shared*9+bond.dates*6))
 return {...bond,progress,interest:c.interest,stage:together?(p.mate===g.me.id?p.state||'交往中':'秘密交往'):bond.dates>=2&&progress>=52?'渐生情愫':bond.dates?'相互了解':'初识',together}
}

// Each shift has its own preparation, result and reward. Pay is settled here
// only in manual mode. Automatic salaries still use the monthly ledger.
const professions=[
 ['面包师','街角烘焙坊',0,'',0,3400,3,['揉面与发酵','试做季节新品','安排出炉顺序'],['面团发起细密的小孔，第一炉面包赶在开门前出炉。','我把当季的水果揉进面团，给熟客留了两块试吃。','我按订单排好时间，最后一盘刚好赶上晚班车。']],
 ['设备技师','兴和工场',4,'工程技术',30,4800,3,['排查故障','校准设备','改良工序'],['拆开护板才看到，一根传动带已经磨偏。','我反复调试，直到三次读数完全一致。','我拆掉了两次多余的搬运，下一班提前交了货。']],
 ['记者','河岸报社',4.5,'新闻传播',38,5300,0,['走访当事人','交叉核实线索','写头版特稿'],['我收起提纲，让对方从那天早晨慢慢讲起。','两份记录只差了一行字，事情的先后顺序却变了。','我把核实过的细节写进开头，编辑把版样递还给我。']],
 ['数据分析师','远桥研究所',5,'数据科学',55,7400,1,['清洗样本','设计对照实验','讲解分析报告'],['我沿着时间戳追查，终于找到了重复记账的那一批订单。','我拆开新老用户分别比较，原本的趋势居然反过来了。','我撤下最复杂的图，用一笔真实订单解释了差异。']],
 ['教师','初晴学校',5,'教育学',48,5600,1,['设计教案','辅导学生','组织公开课'],['我把抽象的定义改成了分水果的小游戏。','我请学生讲一遍自己的解法，发现他只卡在第一步。','最后一排也有人举手，课后还有人追着问下一节讲什么。']],
 ['插画师','青砚工作室',4,'艺术设计',35,5100,3,['画分镜草稿','调配色彩','交付委托'],['我把视线压低，让读者看见小猫眼里的街道。','我撤掉刺眼的亮红，整页顿时安静下来。','委托人选了最初那张小稿，我把它修成了封面。']],
 ['外贸专员','南港商行',4.5,'外语',52,6700,4,['翻译询盘','洽谈交期','跟进跨境订单'],['我核对两地用词，补上了容易误解的一行规格。','我翻出两份日历，和对方敲定了发货时间。','最后一张回执传到手里，这批样品准时送到了。']],
 ['经营策划','新禾集团',5,'经济管理',50,7000,2,['访谈顾客','编制预算','试点新门店'],['我跟着顾客逛了一遍，原来最常用的货架藏在角落。','我给淡季留出周转金，重新估算了可以承担的租金。','试营业结束后，我把店员的观察记在报表旁边。']],
 ['研究员','新叶实验室',6,'基础科学',68,9200,1,['查阅文献','验证假设','汇报研究成果'],['我把几份互相矛盾的结论按研究条件重新排列。','第三次验证仍和预期不同，我记下异常，重新检查假设。','讨论会结束，有人留下了一份我一直在找的资料。']]
]
export function jobs(g){
 const e=g.me.edu
 return professions.map(([title,unit,min,major,need,salary,group,tasks,results],id)=>{
  const alt=!modern(g)&&g.env.jobs[id]
  if(alt){title=alt;unit=g.env.places[7]+' · '+title;tasks=['研习'+title+'技艺','完成'+title+'委托','带领同伴实践'];results=['我仔细记下师傅演示的每一个细节。','我运用'+g.env.skill+'完成了今天的委托。','我带同伴走完一轮流程，耐心回答他们的问题。']}
  const track=id===6?'外语':group===3?'实践':'学识',value=id===6?e.language:group===3?e.practice:g.skill
  const match=!!major&&e.major===major,cut=Math.max(0,need-(match?12:0)),reasons=[]
  if(age(g)<18)reasons.push('需成年')
  if(e.degree<min)reasons.push('需'+degree(min))
  if(value<cut)reasons.push(track+'需 '+cut)
  return {id,title,unit,min,major,match,group,tasks,results,track,cut,salary:Math.round(salary*(match?1.1:1)),reasons}
 })
}
export function job(g){return g.contract?.career!=null&&g.contract.title===g.work?jobs(g)[g.contract.career]:null}
function progress(g,n,fx){
 const w=g.contract
 w.progress+=n
 if(w.progress>=100&&w.rank<4){
  w.progress-=100;w.rank++;w.salary=Math.round(w.salary*1.22)
  fx.push('晋升至 '+w.rank+' 级 · 月薪 '+price(g,w.salary)+g.c.unit)
 }
 if(w.rank===4)w.progress=Math.min(w.progress,100)
}
export function leave(g){
 if(job(g)){const w=g.contract;g.me.edu.career.push({title:w.title,unit:w.unit,rank:w.rank,start:w.start,end:g.t})}
 g.work='';g.contract=null;g.me.job=campus(g)?'学生':'自由安排'
}
function welcome(g,H,s,firstDay){
 const first=firstDay||[g.choice,...g.queue||[]].find(x=>['school','teen'].includes(x?.kind))
 if(firstDay){
  firstDay.t=g.t
  if(!g.choice)g.choice=firstDay
  else (g.queue??=[]).push(firstDay)
 }
 const names=meet(g,false,3)
 if(names.length)H.fx.push('新同窗 · '+names.join('、'))
 if(first){
  const peer=find(g,s.peers[0])
  first.id=peer?.id??null
  if(first.kind==='school'){
   first.title=s.name+'的第一天'
   first.answers[2]=peer?'和'+peer.name+'打招呼':'安静地看看四周'
   first.ends[2]=peer?'我刚坐下，'+peer.name+'就把课表挪到我们中间，指着「'+s.course+'」问我想不想一起去。':'我靠着窗坐下，仔细看了一遍新课表。'
  }else first.text='刚到'+s.name+'，我还没认全班上的人。'+first.text
 }
 g.loc=2
 return '我在'+s.name+'报了到。'+(s.country?'抵达'+s.country+'的第一晚，我把家里带来的东西一件件放上书桌。':'')+(s.stage===1?'我挑了一只贴着小船图案的杯子，试了几次，才把它挂回自己的位置。':'课表翻到背面，是这学期开放的项目。'+s.resources+'，我先圈下了「'+s.course+'」。')
}
export function act(g,a,H){
 const {type:k,val:v}=a,e=g.me.edu,s=e.school,w=g.contract,j=job(g),p=find(g,a.id),A=age(g),{fx,mod,develop}=H
 const boost=(key,n)=>{let old=e[key];e[key]=cap(old+n);if(e[key]!==old)fx.push(({language:'外语',practice:'实践',score:'成绩'})[key]+' +'+Number((e[key]-old).toFixed(2)))}
 if(A<3&&k!=='邀约')throw Error('满三岁后开放。')
 if(['履职','课程','备考','语言学习'].includes(k)&&g.energy<6)throw Error('精力不足，先休息一下。')
 switch(k){
 case '入学':case '申请留学':{
  const row=schools(g).find(z=>z.id===v)
  if(!row||row.reasons.length)throw Error(row?.reasons.join('，')||'目前不在招生阶段。')
  if(s?.id===v&&s.stage===row.stage)throw Error('已经在这里读书。')
  if(k==='申请留学'){
   if(!row.country||A<18)throw Error('请选择海外院校。')
   e.offer={id:v,stage:row.stage,until:add(g.t,6),cost:row.cost,aid:row.aid,grant:row.grant}
   return '我整理好成绩单和语言证明，提交了申请。几天后，'+row.name+'寄来录取函。'+(row.aid?'奖学金减免 '+Math.round(100*row.aid)+'%。':'')+'席位保留到'+date(e.offer.until)+'，确认报到时缴费。'
  }
  if(row.country){
   if(e.offer?.id!==v||e.offer.stage!==row.stage||e.offer.until<=g.t)throw Error('请先申请这所学校。')
   row.cost=e.offer.cost;row.aid=e.offer.aid;row.grant=e.offer.grant||0
  }
  const n=row.stage,transfer=s&&s.stage===n,years=row.years
  let start=transfer?s.start:g.t,end=n<5?add(g.me.birth,12*bounds(g)[n+1]):add(start,years*12)
  if(end<=g.t)end=add(g.t,12)
  if(s)e.visits.push({name:s.name,end:g.t,start:s.start,country:s.country})
  const major=n===5?a.major||s?.major||majors[0]:n>5?a.major||e.major||majors[0]:''
  if(major&&!majors.includes(major))throw Error('请选择开设的专业。')
  if(row.cost)H.money(-row.cost,'学段学费 · '+row.name)
  if(row.grant){
   e.funding??={};e.funding[n]=(e.funding[n]||0)+row.grant
   if(!g.hidden.includes('家境'))fx.push('家庭助学 · '+row.grant+g.c.unit)
  }
  const firstDay=e.admission?.firstDay
  delete e.admission
  e.school={...row,major,peers:[],start,end,paid:row.cost,key:'class/'+g.me.id+'/'+g.ops.length}
  e.offer=null;if(!g.work)g.me.job=n===1?'幼儿园小朋友':'学生'
  return welcome(g,H,e.school,firstDay)
 }
 case '选专业':
  if(!s||s.stage<5||!majors.includes(v))throw Error('请先进入高等院校。')
  s.major=v;return '我调整了课表，接下来主修'+v+'。'
 case '留学归来':case '求学中止':{
  if(!s||s.stage<5||k==='留学归来'&&!s.country)throw Error('请检查当前的学籍。')
  e.visits.push({name:s.name,end:g.t,start:s.start,country:s.country})
  e.school=null;e.offer=null;g.loc=0
  if(k==='留学归来'){const row=schools(g)[0];e.school={...row,start:s.start,end:s.end,major:s.major,peers:[],key:'back/'+g.ops.length};return '我带着在'+s.country+'修过的学分回到'+g.c.town+'，转入'+row.name+'，原有毕业日期保留。'}
  if(!g.work)g.me.job='自由安排'
  return '我离开了'+s.name+'。这段经历和认识的人都留了下来，最高学历仍是'+degree(e.degree)+'。'
 }
 case '结交':{
  const work=v==='职场'
  if(work&&!j||!work&&!s)throw Error('这里暂时没有熟悉的圈子。')
  const people=meet(g,work)
  if(!people.length)throw Error('这个圈子暂时没有新面孔。')
  g.loc=work?7:2;return '我在'+(work?w.unit:s.name)+'遇见了'+people[0]+'。聊着聊着，我们约好了下一次见面的地方。'
 }
 case '课程':{
  if(!s||![0,1,2].includes(v))throw Error('请先入学。')
  g.loc=2;mod('energy',-8);const b=s.bonus
  const kid=s.stage===1
  if(v===0){boost('score',3*b);mod('skill',2*b);develop(g,1,.6);return kid?'我蹲在地上，一块一块地把积木按颜色分开。老师指着那块花的，问我它该住哪儿。':'我在'+s.name+'上了一堂'+(s.major||'基础')+'课。下课铃响了，我把没弄懂的地方带去问老师，回来时笔记的空白处多了一张小图。'}
  if(v===1){
   const domain=focus(s.group)
   boost('practice',s.id===3?8:['艺术','体育'].includes(domain)?6:4);boost('score',b*2)
   if(domain==='外语')boost('language',s.country?5:7)
   if(domain==='学术'||s.id===4)mod('skill',4)
   if(domain==='体育'){Body.exercise(g,fx);mod('hp',2)}
   if(['艺术','社区'].includes(domain))mod('mood',5)
   if(domain==='社交'){
    const peers=acquainted(g,'校园')
    for(const friend of peers.slice(0,3))friend.trust=cap(friend.trust+1)
    if(peers.length)fx.push('议事会同窗 · 信任提升')
   }
   develop(g,5,1)
   return '今天是'+s.course+'。'+lesson(s,kid)
  }
  const friend=acquainted(g,'校园')[0]
  if(!friend){const names=meet(g);if(names.length)fx.push('新同窗 · '+names[0])}
  else {friend.close=cap(friend.close+4);friend.memory.push({t:g.t,act:'一起参加社团',who:g.me.id});fx.push(friend.name+' · 亲近 +4')}
  boost('practice',4);mod('mood',6)
  return kid?'我们在院子里轮流浇花。小水壶到了我手里，鞋尖也被浇湿了。':'我留在活动室，和'+(friend?.name||'新同学')+'把没做完的作品拼在了一起。大家约定下次再来。'
 }
 case '备考':boost('score',5);mod('skill',2);mod('energy',-8);return A<6?'我把故事里发生的事情一件一件讲给身边的人听。':'我整理了一遍错题，给每个容易出错的地方留了一行提醒。'
 case '语言学习':boost('language',s?.country?9:6);mod('energy',-5);return A<6?'我听着儿歌，一句一句学里面陌生的发音。':'我把听不清的句子拆成短语，跟读几遍，再试着用自己的话讲给别人听。'
 case '应聘':{
  const r=jobs(g).find(x=>x.id===v)
  if(!r||r.reasons.length||j?.id===v)throw Error(r?.reasons.join('，')||'请重新选择岗位。')
  leave(g);delete e.admission;g.work=g.me.job=r.title
  g.contract={title:r.title,unit:r.unit,salary:r.salary,career:r.id,rank:1,shifts:0,progress:0,prep:0,peers:[],key:'job/'+g.me.id+'/'+g.ops.length,start:g.t}
  const names=meet(g,true,2)
  if(names.length)fx.push('同事 · '+names.join('、'))
  g.loc=7
  return '我在'+r.unit+'办完入职手续。第一天，带我的前辈把「'+r.tasks[0]+'」交给了我。'+(r.match?'学过的专业派上了用场，起薪也高了一点。':'')
 }
 case '辞职':if(!g.work)throw Error('当前没有工作。');leave(g);g.loc=0;return '交接完最后一件事，我空出了一段可以重新安排的时间。'
 case '履职':{
  if(A<18||!j||![0,1,2].includes(v))throw Error('请先选择岗位。')
  g.loc=7;mod('energy',-[8,11,16][v]);w.shifts++
  const finish=v===2,ready=w.prep===3
  if(v===0){w.prep|=1;mod('skill',2);develop(g,1,.4)}
  if(v===1){w.prep|=2;boost(j.id===6?'language':'practice',4);develop(g,3,.6)}
  if(finish){w.prep=0;g.rep=cap(g.rep+(ready?4:1),-100,100);fx.push(ready?'完整交付 · 名声 +4':'名声 +1')}
  if(!g.auto.includes('工作')){H.money(price(g,Math.round(w.salary/g.plan.total)),'当班报酬 · '+j.title);w.paidMonth=g.plan.month}
  else fx.push('按月领薪')
  if(finish&&ready)H.money(price(g,Math.round(w.salary*.12)),'项目奖金')
  progress(g,finish?ready?27:9:8,fx)
  return j.unit+' · '+j.tasks[v]+'。'+j.results[v]+(finish&&ready?'准备得充分，交接很顺利，我还拿到了一笔项目奖金。':'')
 }
 case '互助':{
  H.check()
  if(!p.circle||p.block||A<3)throw Error('请选择熟悉的同学或同事。')
  const d=profile(g,p),r=related(g,p),atWork=r==='同事'&&!!j,amt=n=>Math.max(1,Math.round(n/18))
  H.bond(3);mod('energy',-5)
  if(A<6){boost('practice',amt(d.hands));mod('mood',4);return '我和'+p.name+'趴在地板上拼小船。最后一块拼图，原来一直压在我的袖子底下。'}
  const points={学术:d.academic,沟通:d.social,动手:d.hands,外语:d.language}
  const gain=amt(points[d.talent])
  if(d.talent==='学术'){boost('score',gain);mod('skill',gain)}
  if(d.talent==='外语')boost('language',gain+1)
  if(d.talent==='动手')boost('practice',gain+1)
  if(d.talent==='沟通'){mod('mood',gain+2);p.trust=cap(p.trust+2);fx.push('信任 +2');boost('practice',2)}
  if(atWork){progress(g,3+gain,fx);fx.push('业绩 +'+(3+gain))}
  const story={学术:'我们交换了各自的笔记。对方圈出了我一直跳过的那一步，问我为什么这么想。',沟通:'我一时找不到合适的说法，对方换了一种问法，帮我把思路理顺了。',动手:'对方让我自己动手试一次，只在我拿不准时才把工具递过来。',外语:'我们约好这一段只用外语交流。讲到最难的部分，两个人都开始比手画脚。'}
  return '我和'+p.name+(atWork?'一起处理'+j.tasks[0]+'。':r==='同窗'?'在课后多留了一会儿。':'又聊起从前一起做过的事。')+story[d.talent]
 }
 case '邀约':{
  if(!eligible(g,p)||!interests.includes(v))throw Error('请先结识合适的成年角色。')
  const h=heart(g,p),match=h.interest===v
  if(!h.together&&(p.trust<28||p.toward<35||p.mate||int(g,0,99)>Math.min(95,p.toward+15+(match?20:0)))){
   mod('mood',-1);return label(g,p)+'没有答应这次邀请。我们各自安排了自己的时间。'
  }
  H.bond(match?6:3);mod('mood',match?8:4)
  const d=(p.court??={})[g.me.id]??={dates:0,shared:0}
  d.dates++;if(match)d.shared++
  fx.push('共同出游 '+d.dates+' 次')
  return '我约'+label(g,p)+'一起'+v+'。'+['我们沿着河岸一直走到路灯亮起。','我们换着角度拍下同一扇窗。','我们互相挑了一本书，各自在书里夹了一张纸条。','两件小作品一左一右摆在桌上，谁也舍不得先收。','散场后，我们还在小声哼着刚听过的旋律。','我气喘吁吁地坐下，对方递来一瓶水。'][interests.indexOf(v)]+(match?'「下次还来吗？」这一次，是对方先问的。':'')
 }
 }
}
