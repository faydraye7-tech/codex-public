// ABO is an optional fictional society, independent of the era. No request leaves the browser.
export const systems=['平权社会','分型管理','家族主导']
export const scentRules=['微弱','无气味','与其他类型相同']
export const notes=['雪松','青柠','雨后青草','白茶','栀子','海盐','晚香玉','苦橙花','桂花','松针','乌龙茶','薄荷','木棉','雨后泥土','雪梨','沉香']
export const ranks=['S','A','B','C','D']
export const weights=[1,9,35,40,15]
export function rank(g,p){
 if(!g.env.abo||!p?.abo?.kind||p.abo.kind==='Beta')return null
 if(ranks.includes(p.abo.rank))return p.abo.rank
 if(ranks.includes(p.abo.spec?.rank))return p.abo.spec.rank
 const base=g.c.setting?.ranks||weights
 const w=p.rankContext?base.map((v,i)=>v*Math.exp((2-i)*p.rankContext)):base
 let n=draw(g.seed,p.id,895)*w.reduce((a,b)=>a+b,0)
 return ranks.find((_,i)=>(n-=w[i])<0)||'D'
}
export function rankLabel(g,p=g.me){
 if(!g.env.abo)return ''
 if(!p?.abo?.kind)return '分化后揭晓'
 const n=rank(g,p)
 return n?n+' 级':'不分级'
}
export const publicType=(g,p=g.me)=>!g.env.abo?'':nameBadge(g,p)+' · '+rankLabel(g,p)
export const ao=(p,q)=>['AlphaOmega','OmegaAlpha'].includes((p?.abo?.kind||'')+(q?.abo?.kind||''))
export const grades=['淡','适中','浓']
export const scents=['木质','花香','果香','茶香','草本','海洋','无气味']
const accord=['木质','果香','草本','茶香','花香','海洋','花香','果香','花香','木质','茶香','草本','花香','木质','果香','木质']
const limit=n=>Math.max(0,Math.min(100,Math.round(n)))
export function draw(seed,id,salt=0){
 let n=(seed+Math.imul(id,135197)+Math.imul(salt,2246822519))>>>0
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
export function society(c){
 let o=c.setting||{},s=(c.world||'')+' '+(c.rules||'')
 return {system:systems.includes(o.system)?o.system:/家族主导|家族至上|世家掌权|门阀/.test(s)?systems[2]:/分型管理|等级制|歧视|分级制|阶级|至上|强制登记/.test(s)?systems[1]:systems[0],
 beta:o.beta||(/(?:Beta|β|贝塔).{0,6}(?:没有信息素|无信息素|无气味)/i.test(s)?'无气味':'微弱'),
 odds:o.odds||[25,50,25]}
}
export function validateAbo(c){
 const o=society(c),w=c.setting?.ranks||weights
 for(const p of [c,...c.family||[]])if(p.scent?.rank&&!ranks.includes(p.scent.rank))throw Error('信息素等级需为 S、A、B、C 或 D。')
 if(!Array.isArray(w)||w.length!==5||w.some(v=>!Number.isFinite(v)||v<0)||Math.abs(w.reduce((a,b)=>a+b,0)-100)>.001)throw Error('S 至 D 等级的比例合计应为 100%。')
 if(!Array.isArray(o.odds)||o.odds.length!==3||o.odds.some(x=>x<0||x>100||!Number.isFinite(x))||o.odds.reduce((a,b)=>a+b,0)!==100)throw Error('Alpha、Beta、Omega 三项分化概率合计应为 100%。')
}
export function roll(g,p){
 const [a,b]=g.env.odds,n=draw(g.seed,p.id,11)*100
 return p.inheritedType|| (n<a?'Alpha':n<a+b?'Beta':'Omega')
}
const rankForce=(g,p,r)=>([85,67,44,24,6][ranks.indexOf(r)]??0)+Math.floor(draw(g.seed,p.id,14)*15)
export function profile(g,p){
 const a=p.abo
 if(!a?.kind||a.profile)return
 const spec=a.spec||{},i=Math.floor(draw(g.seed,p.id,12)*notes.length),mild=a.kind==='Beta'&&g.env.beta==='微弱'
 const raw=spec.note?.trim()||p.inheritedNote,j=raw?notes.indexOf(raw):i
 let family=spec.family||accord[j]||'自定义'
 if(spec.family==='无气味'||!raw&&!spec.family&&a.kind==='Beta'&&g.env.beta==='无气味')family='无气味'
 const neutral=family==='无气味'
 const note=neutral?'无气味':raw||notes[accord.indexOf(family)]||notes[i]
 const intensity=neutral?0:spec.intensity!==''&&spec.intensity!=null?limit(spec.intensity):mild?10+Math.floor(draw(g.seed,p.id,13)*19):30+Math.floor(draw(g.seed,p.id,13)*61)
 a.rank=rank(g,p)
 a.customIntensity=spec.intensity!==''&&spec.intensity!=null
 const force=rankForce(g,p,a.rank)
 a.profile={note,family,intensity:a.rank&&!neutral&&!(spec.intensity!==''&&spec.intensity!=null)?force:intensity,sensitivity:spec.sensitivity!==''&&spec.sensitivity!=null?limit(spec.sensitivity):20+Math.floor(draw(g.seed,p.id,14)*70),control:25+Math.floor(draw(g.seed,p.id,15)*31)}
 a.profile.range=neutral?0:Math.round(a.profile.intensity*.12*10)/10
 if(a.rank==='S')a.profile.control=Math.max(10,a.profile.control-12)
 a.notified=[];a.share='公开'
 delete a.spec
}
export function varyAge(c,s){return c.setting?.varyAge??(!c.setting?.diffAge&&s.marker===16)}
export function regrade(g,p,value){
 const a=p.abo
 if(!g.env.abo||!a?.profile||a.kind==='Beta'||!ranks.includes(value))throw Error('只有已分化的 Alpha 和 Omega 可以指定等级。')
 a.rank=value
 if(!a.customIntensity&&a.profile.family!=='无气味'){
  a.profile.intensity=rankForce(g,p,value)
  a.profile.range=Math.round(a.profile.intensity*1.2)/10
 }
}
export function retype(g,p,kind){
 const a=p.abo
 if(!g.env.abo||!a||!['Alpha','Beta','Omega'].includes(kind)||kind===a.kind)return
 const spec={...(p.id===g.me.id&&!g.cut?g.c.scent:p.scent)}
 if(a.profile&&a.kind!=='Beta'&&kind!=='Beta'){
  spec.note=a.profile.note;spec.family=a.profile.family;spec.rank=a.rank
 }
 a.plan=a.kind=kind;a.spec=spec
 delete a.rank;delete a.profile
 profile(g,p)
 if(kind==='Beta')a.load=0
}
export function begin(g,p,opts={}){
 if(!g.env.abo)return
 if(!p.abo)p.abo={kind:'',at:!varyAge(g.c,g.env)?g.env.marker:13+Math.floor(draw(g.seed,p.id,351)*6),plan:opts.plan||'随机',spec:opts.spec||{}}
 let a=p.abo
 a.knowledge??=0;a.proofs??=[];a.load??=0;a.support??=0;a.matches??=[];a.requests??=[]
 a.verified??=false;a.events??=[]
 profile(g,p)
}
export function entry(g,title,text){
 const a=g.me.abo
 if(!a||!g.env.abo)return
 a.events.push({t:g.t,title,text})
}
export function matchScore(g,p,q){
 if(!g.env.abo||!ao(p,q)||p.id===q.id)return null
 const record=hasTest(p,q)
 if(record&&Number.isFinite(record.score)&&record.v6)return record.score
 const [l,r]=p.id<q.id?[p,q]:[q,p]
 const lp=l.abo.profile,rp=r.abo.profile
 if(!lp||!rp)return null
 const base=draw(g.seed,l.id,r.id+991)
 const code=Array.from(lp.note+'·'+rp.note).reduce((v,c)=>Math.imul(v,33)+c.codePointAt(0)|0,7)
 const scent=draw(code,l.id,r.id),balance=1-(Math.abs(lp.intensity-rp.sensitivity)+Math.abs(rp.intensity-lp.sensitivity))/200
 return Math.max(0,Math.min(100,Math.round(65*base+20*scent+15*balance)))
}
export const matchText=x=>x==null?'尚无结果':x>=90?'命定契合':x>=71?'高契合':x>=51?'普通适配':'排斥'
export function hasTest(p,q){return p?.abo?.matches?.find(m=>m.id===q?.id)}
export function comfort(g,p,q){
 const result=matchScore(g,p,q)
 if(result===null)return null
 const x=p.abo.profile,y=q.abo.profile
 return limit(result*.7+30-(x.sensitivity/100*y.intensity*(1-y.control/110))*.42-(p.abo.load||0)*.16)
}
export function socialEffect(g,p){
 if(!g.env.abo||!ao(g.me,p)||!hasTest(g.me,p))return null
 let n=comfort(g,g.me,p)
 return n>75?{mood:2,text:'熟悉的气息让我松弛下来。'}:n<35?{mood:-1,text:'气味有些强烈。我们把座位挪到了通风处。'}:{mood:0,text:'我们调整了一下距离，找到都舒服的位置。'}
}
export function jobs(g){
 let a=g.me.abo,p=a?.profile||{},kind=a?.kind,rule=g.env.system,managed=rule===systems[1],clan=rule===systems[2]
 const modern=['当代城市','乡村','星际','末世'].includes(g.env.kind)
 const names=modern?['分化档案员','气味分析师','公共环境调节师','分化辅导员','家族事务顾问']:['档案录事','辨香师','调息师','启蒙先生','家族管事']
 return [
  ['档案',12,5,1800,'Beta','熟悉档案保密规则'],['辨香',23,15,2850,'Omega','比对样本，记录气味差异'],['调节',25,10,3100,'Alpha','维护公共空间的气味环境'],['辅导',32,30,3450,'Beta','为新分化者解释个人选择'],['协商',28,20,3800,'Alpha','协调各方诉求，处理家族事务']
 ].map(([code,skill,knowledge,salary,prefer,desc],i)=>{
   const reasons=[]
   if(!kind)reasons.push('完成分化')
   if(g.skill<skill)reasons.push('学识达到 '+skill)
   if((a?.knowledge||0)<knowledge)reasons.push('制度知识达到 '+knowledge)
   if(i===1&&p.sensitivity<50&&!a?.proofs.includes(code))reasons.push('感知达到 50 或通过辨香考试')
   if(i===2&&p.control<55&&!a?.proofs.includes(code))reasons.push('控制达到 55 或通过调节考试')
   if(managed&&!a?.verified)reasons.push('本人选择登记')
   if(managed&&kind!==prefer&&!a?.proofs.includes(code))reasons.push('通过'+code+'跨型考试')
   if(clan&&i===4&&a.support<2&&!a?.proofs.includes(code))reasons.push('获得两次家族支持或通过协商考试')
   const score=limit(g.skill*.45+(a?.knowledge||0)*.4+(i===1?p.sensitivity||0:i===2?p.control||0:50)*.15)
   return {code,skill,knowledge,salary,title:names[i],prefer,desc,reasons,score,threshold:35+i*4,passed:!!a?.proofs.includes(code)}
 })
}
export const publicRules=s=>s.system==='分型管理'?'分型岗位要本人选择登记。不同类型有优先岗位，跨型考试通过后也能应聘。':s.system==='家族主导'?'家族顾问看重引荐。可以争取家人支持，也能通过独立考核入行。':'职业向所有类型开放。第二性别公开，详细档案和匹配检测分别授权。'
export function nameBadge(g,p=g.me,god=false){
 if(!g.env.abo||!p.abo)return ''
 return p.abo.kind||'未分化'
}
export function changeLoad(g,n){
 let a=g.me.abo
 if(a?.profile)a.load=a.kind==='Beta'?0:limit(a.load+n)
}
export function rehearse(g,p,act,helpers){
 const {mod,bond,fx,id,label,age,check,years,price}=helpers
 const a=g.me.abo,P=a?.profile
 if(!g.env.abo||!a)throw Error('本世界没有启用 ABO 规则。')
 let val=act.val,body='',minutes=30
 if(act.type==='制度课'){
  const before=a.knowledge;a.knowledge=limit(a.knowledge+8);mod('skill',1);mod('energy',-3)
  body=['我翻开了一本薄薄的手册。第一页说，分化结果只代表个人的一项特征。','我用两张纸分别列出同意检测和同意公开的范围。','我在职业名录里找到了这一年的报考条件。'][Math.floor(before/8)%3]+'\n\n'+publicRules(g.env);fx.push('制度知识 +'+(a.knowledge-before))
 }else if(!P)throw Error('分化完成后才能进行这项操作。')
 else if(act.type==='气息训练'){
  if(g.energy<8)throw Error('先恢复精力，再继续训练。')
  let field=val==='辨香'?'sensitivity':'control',old=P[field]
  if(field==='sensitivity'&&a.load>75)throw Error('现在需要安静的环境，先休息或做舒缓练习。')
  P[field]=limit(P[field]+5);changeLoad(g,field==='sensitivity'?8:-15);mod('energy',-6)
  body=field==='sensitivity'?'桌上摆着几只编了号的气味瓶。我先记下第一印象，再揭开标签比对。':'我在安静的房间里调整呼吸，记下每一次停顿，直到周围的气味重新变得柔和。'
  fx.push((field==='sensitivity'?'感知':'控制')+' +'+(P[field]-old))
 }else if(act.type==='登记'){
  a.verified=!a.verified;body=a.verified?'我把分化证明交给职业登记处。登记只用于资格审核，不代表同意其他人查阅。':'我撤回了职业登记。已经完成的考试记录仍在。'
 }else if(act.type==='匹配检测'){
  check()
  if(age(g)<18||age(g,p)<18||!p.abo?.profile||p.kin||p.professional)throw Error('请选择已分化的成年非亲属。')
  if(!ao(g.me,p))throw Error('信息素仅适用于 Alpha 与 Omega，请查看感情契合度。')
  if(hasTest(g.me,p))throw Error('这两个人已有报告。')
  const last=a.requests.findLast?.(o=>o.id===p.id)||a.requests.slice().reverse().find(o=>o.id===p.id)
  if(last&&g.t-last.t<7*1440)throw Error('对方希望先等一周。')
  a.requests.push({id:p.id,t:g.t})
  if(p.block||p.trust<30||p.toward<28||p.trust<70&&draw(g.seed,p.id,Math.floor(g.t/10080))>.85){
    body=label(g,p)+'婉拒了检测，说「我还不太想让别人知道这些。」';fx.push('未检测')
  }else{
    const score=matchScore(g,g.me,p)
    if(!a.notified.includes(p.id))a.notified.push(p.id)
    p.abo.disclosed=true
    for(let [one,two] of [[g.me,p],[p,g.me]])one.abo.matches.push({id:two.id,t:g.t,score,v6:true})
    body='我们分别确认了授权。报告上写着「'+score+'% · '+matchText(score)+'」。我把报告收好，下一步由我们自己决定。';fx.push('双方确认 · 匹配度 '+score+'%')
    p.memory.push({t:g.t,who:g.me.id,act:'共同做了一次匹配检测'})
  }
 }else if(act.type==='岗位考核'||act.type==='岗位申请'){
  if(age(g)<18)throw Error('成年后可报考。')
  let j=jobs(g).find(j=>j.code===val)
  if(!j)throw Error('未找到该岗位。')
  if(act.type==='岗位考核'){
   if(j.passed)throw Error('已有该项资格。')
   if(g.energy<10)throw Error('精力不足，休息后再来。')
   minutes=90;mod('energy',-10)
   if(j.score>=j.threshold){a.proofs.push(j.code);body='我核对了成绩，领到了'+j.code+'证明。'}else{body='成绩单上写着还需补考。我把复习重点标在了手册上。';mod('skill',1)}
   fx.push('考核 '+j.score+' / 及格 '+j.threshold)
  }else{
   if(j.reasons.length)throw Error(j.reasons.join('、'))
   g.work=g.me.job=j.title;g.contract={title:j.title,salary:j.salary,code:j.code}
   body='我签下了'+j.title+'的聘书，第一项任务是'+j.desc+'。';minutes=120;fx.push('月薪 '+price(g,j.salary)+g.c.unit)
  }
 }else throw Error('没有此操作。')
 entry(g,act.type,body)
 return [body,minutes]
}

// Careers and disclosures in the surrounding population use the same institutional rules.
export function npcYear(g,p,age,y){
 if(!g.env.abo||age<18||age>64||!p.abo?.profile||p.caregiver||p.professional)return
 if(draw(g.seed,p.id,y+517)>.065)return
 const list=jobs(g)
 const candidates=g.env.system===systems[1]?list.filter(j=>j.prefer===p.abo.kind):list
 const job=candidates[Math.floor(draw(g.seed,p.id,y+627)*candidates.length)]
 p.job=job.title;p.past.push(y+'年，进入'+job.title+'岗位。')
}
