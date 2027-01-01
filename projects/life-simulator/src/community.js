import {age,date,find,known,person,add,cap,int,price,label,yr} from './game.js'
import {draw,matchScore,ao,rank} from './abo.js'
import {initializePerson,physical,carer} from './story.js'
import * as Society from './social.js'
import {measure} from './physique.js'
import * as L from './path.js'
import * as P from './private.js'

const sample=(g,p,n,arr)=>arr[Math.floor(draw(g.seed,p.id,n)*arr.length)]
export const countries=[
 ['北岚','松湾','英语','Clara Elise Julia Ada Lucy Ella Sarah Ivy Annie Olivia','Edward James Oliver Arthur Liam Ryan Ian Dylan Alex William','Miller Morgan Evans Reed Green Hughes Harper Brown King Hill'],
 ['澄海','南港','法语','Camille Lucie Adèle Louise Léa Maëlle Alice Rose Manon Nina','Louis Théo Victor Maxime Hugo Arthur Jules Lucas Noah Gabriel','Martin Dubois Laurent Simon Petit Roche Bernard Lambert Caron Moreau'],
 ['日本','大阪','日语','葵 结衣 玲奈 菜月 美咲 千夏 芽衣 阳菜 澪 莉子','翔太 晴人 莲 陆 奏太 悠真 拓也 健二 悠斗 大辉','佐藤 铃木 田中 林 山本 渡边 中村 高桥 小林 伊藤'],
 ['意大利','米兰','意大利语','Sofia Giulia Aurora Gaia Elisa Elena Bianca Viola Rosa Matilde','Luca Matteo Alessandro Carlo Andrea Paolo Marco Dante Nico Enzo','Romano Ricci Rossi Bruno Costa Greco Bianchi Conti Fontana Marino'],
 ['英国','曼彻斯特','英语','Grace Emma Hannah Freya Daisy Lily Amelia Violet Hazel Chloe','Evan Ben Noah Ethan Jack Liam Theo Oliver Henry Tom','Wright Taylor Johnson Thomas Harris Miller Clark Collins Baker Davies'],
 ['巴西','圣保罗','葡萄牙语','Beatriz Maria Luna Helena Alice Ana Flora Júlia Clara Helena','Gabriel Davi João Lucas Miguel Pedro Caio Enzo Carlos Diego','Silva Souza Santos Oliveira Costa Lima Rocha Pereira Alves Gomes']
]
export const overseasOdds=[55,25,15,5]
export function nationality(g,p,destination,index=0){
 if(!destination)return
 const n=draw(g.seed,p.id,662)*100,local=destination==='北岚'?0:1
 const weights=g.c.setting?.diversity||overseasOdds
 let bucket=0,q=0
 while(bucket<3&&n>=(q+=weights[bucket]))bucket++
 if(bucket===2){p.locale={country:'中国',city:g.c.town,lang:'中文',group:'同乡留学生',destination};return}
 const dest=bucket===0?local:bucket===3?1-local:2+Math.floor(draw(g.seed,p.id,663)*4)
 const [country,city,lang,f,m,s]=countries[dest],sex=p.gender==='女'?f:m
 let name
 for(let i=0;i<24;i++){
  const first=sample(g,p,705+i,sex.split(' ')),last=sample(g,p,697-i,s.split(' '))
  name=dest===2?last+first:first+' '+last
  if(!g.people.some(x=>x!==p&&x.name===name))break
 }
 p.name=name;p.locale={country,city,lang,group:['本地学生','国际学生','同乡留学生','跨国家庭'][bucket],destination}
}
const familyStories=[
 ['老街上的小店','父母一起打理一家小店，忙季要全家轮班。','店租涨了两次，家里为了学费悄悄借过钱。','经营小店','负责采购'],
 ['频繁搬家的童年','家里常随工作迁居，换过几次学校，熟悉不同城市的生活。','每次快要交到朋友就得搬家，所以很少主动道别。','驻外工程师','语言教师'],
 ['两代人的书房','家中长辈从事教育，小时候常在堆满书的客厅写作业。','家人替孩子安排好了专业，自己却偷偷准备过别的考试。','教师','图书编辑'],
 ['家族企业','家族经营着几家企业，从小就跟着长辈参加商务聚会。','亲戚们对继承安排各有主意，家里的关系没有表面那么融洽。','企业管理者','投资顾问'],
 ['普通工薪家庭','家中长辈在当地工作，收入稳定，重要开销都要提前计划。','家里长期照护一位老人，因此格外看重可靠的陪伴。','职员','技术员'],
 ['手艺人家','小时候常待在家人的工坊里，耳边总有工具的轻响。','家中希望有人接手工坊，却一直没问过孩子的想法。','工艺师','店员']
]
export function bio(g,p){
 const d=L.profile(g,p),a=age(g,p),h=physical(g,p)?.now||160,own=p===g.me||p.kin&&p.role!=='子女'
 const k=/企业|经营者|管理层|财阀|世家子弟|豪门|演艺世家/.test(d.background)?3:/教师|研究|科研|教授|学术世家/.test(d.background)?2:/商户|小店/.test(d.background)?0:/跨境|国际|外派/.test(d.background)?1:/技术|手艺/.test(d.background)?5:4
 const f=familyStories[k],level=p.household||Society.fromBackground(d.background)
 const style=sample(g,p,736,['简洁日常','偏爱亮色','运动休闲','复古风格','随性舒适'])
 const {weight,strength:powerScore,frame,stamina}=measure(g,p)
 const homebody=sample(g,p,842,['偏爱独处','朋友很多','喜欢提前计划','常有即兴安排'])
 const family=own?(g.hidden.includes('家境')?'':g.env.level+'家庭 · ')+g.env.trade:p.role==='子女'?'在我的家庭中成长':p.household||d.group>=5?[...new Set([level,d.background])].join(' · '):(k===4&&level==='普通'?'':level+' · ')+f[0]
 const past=own?(g.home.reason&&!g.home.seen?'':g.env.marriage+' · ')+g.env.care:p.role==='子女'?p.upbringing||'家人照顾':f[1]
 const reveal=p===g.me||!!p.confided||p.memory.filter(e=>e.who===g.me.id).length>=3&&p.trust>=55
 const hidden=own?(g.home.seen?g.home.reason:''):p.role==='子女'?'':f[2]
 const kin=own||p.role==='子女'?[]:[['父亲',f[3]],['母亲',f[4]],...draw(g.seed,p.id,748)>.45?[[sample(g,p,749,['姐姐','哥哥']),a<16?'在读':'异地生活']]:[]]
 const power=a>45&&p.abo?.kind==='Alpha'?Math.max(.25,1-(a-45)*.026):1
 return {...d,weight,style,h,powerScore,frame,stamina,homebody,family,past,hidden,reveal,kin,strength:Math.round((p.abo?.profile?.intensity||0)*power),
  origin:p.locale||{country:'中国',city:p===g.me||p.kin?g.c.town:sample(g,p,784,[g.c.town,'江州','青屿','临溪']),lang:'中文'},
  goal:p.ambition||sample(g,p,790,a<6?['学会自己穿衣','有一个玩伴']:a<18?['加入校队','考进理想学校','做出自己的作品']:['攒钱旅行','经营一家小店','深造进修','照顾家人','晋升主管']),
  spending:sample(g,p,772,['量入为出','重视储蓄','偏爱体验','随性消费']),
  depend:sample(g,p,773,['需要反复确认','亲密但独立','慢慢建立信任','善于主动表达'])}
}
export function harmony(g,p,q){
 if(!p||!q||p===q)return null
 const [l,r]=p.id<q.id?[p,q]:[q,p],a=bio(g,l),b=bio(g,r)
 const score=(n,x)=>Math.min(99,Math.floor(draw(g.seed+l.id*179,r.id,n)*60)+20+(x?19:0))
 const shared=Math.max(l.memory.filter(o=>o.who===r.id).length,r.memory.filter(o=>o.who===l.id).length)
 const personality=score(501,l.nature===r.nature),values=score(502,a.goal===b.goal||a.spending===b.spending),habit=Math.min(100,score(503,a.interest===b.interest||a.homebody===b.homebody)+Math.min(9,Math.floor(shared/3)))
 return {personality,values,habit,total:Math.round((personality+values+habit)/3)}
}
export const venues=[
 ['酒吧','调酒师 歌手 公司职员',18,56,'在吧台听驻唱'],['夜店','舞者 乐手 活动策划',18,90,'参加主题舞会'],['高级会所','投资人 企业家 家族继承人',18,280,'参加小型沙龙'],['咖啡馆','作家 学生 插画师',6,16,'参加读书下午茶'],['健身房','私人教练 运动员 营养师',12,28,'参加团体训练'],['艺术展馆','策展人 艺术家 画廊主',6,12,'加入展览导览'],['商业中心','设计师 创业者 咨询师',12,0,'逛创意集市'],['高档餐厅','主厨 企业高管 美食评论人',12,205,'参加餐桌交流会']
]
export const clubs=[
 ['马术俱乐部',800,16,20,'马术教练 牧场主 赛手','障碍训练'],['高尔夫俱乐部',960,16,20,'企业家 运动员 投资人','球场练习'],['网球俱乐部',160,10,0,'体育生 教练 球友','双打练习'],['赛车俱乐部',1150,18,35,'车手 工程师 赞助商','赛道模拟'],['滑雪俱乐部',480,12,0,'教练 旅行者 运动员','雪场训练'],['游艇俱乐部',1800,18,42,'船主 商人 船长','水上交流会'],['摄影社',55,8,0,'摄影师 学生 编辑','城市采风'],['戏剧社',40,8,0,'演员 编剧 学生','排练新剧'],['辩论社',0,10,0,'辩手 记者 学生','即兴辩论'],['投资协会',260,18,25,'研究员 投资顾问 分析师','行业讨论'],['校友会',0,18,0,'校友 教师 企业家','返校交流'],['慈善基金会',120,16,0,'志愿者 医生 社工','公益活动']
]
export function entrance(g,i){
 const c=clubs[i]
 if(age(g)<c[2])return '满 '+c[2]+' 岁'
 if(i===10&&g.me.edu.degree<4)return '需要高中或更高学历'
 if(c[3]&&g.me.edu.practice<c[3]&&!known(g).some(p=>!p.dead&&p.trust>=65&&p.memory.filter(m=>m.who===g.me.id).length>=2&&age(g,p)>=18))return '实践 '+c[3]+' 或熟人引荐'
 if(g.cash<price(g,c[1]))return '资金不足'
 return ''
}
export function eventDay(g,i){
 const d=add(g.t,0),start=new Date(d*60000)
 start.setUTCDate(1);start.setUTCHours(10,0,0,0)
 let t=+start/60000+(4+i%8*3)*1440
 return t>g.t?t:add(t,1)
}
function giveCircle(g,p,place,role){
 p.role=role;p.known=true;p.venue=place;p.loc=g.loc
 rememberSource(g,p,role==='社团朋友'?'俱乐部':place,place)
 if(L.abroad(g)&&!p.locale)nationality(g,p,L.abroad(g))
 p.past.push(date(g.t)+'，在'+place+'认识了我。')
}
function encounter(g,place,jobs,i=0){
 const young=age(g)<18,ageTarget=young?Math.max(6,age(g)+int(g,-1,1)):int(g,18,Math.max(32,Math.min(70,age(g)+12)))
 let p
 const band=Society.venueBand(place,i)
 if(g.people.length>=390)p=Society.pick(g,g.people.filter(x=>!x.known&&!x.dead&&!x.kin&&!x.mate&&!x.circle&&!x.professional&&(young?Math.abs(age(g,x)-age(g))<3:age(g,x)>=18)),g.ops.length+833,g.me,band)
 else{p=person(g,'新朋友',ageTarget);Society.assign(g,p,band);initializePerson(g,p);g.people.push(p)}
 if(!p)throw Error('这一场暂时没有新面孔。')
 p.job=young?'学生':sample(g,p,932,jobs.split(' '))
 giveCircle(g,p,place,i?'社团朋友':'新朋友')
 p.memory.push({t:g.t,who:g.me.id,act:'初识于'+place})
 p.close=cap(12+draw(g.seed,p.id,332)*21);p.trust=cap(16+draw(g.seed,p.id,941)*26);p.toward=p.trust
 return p
}
export const filters={age:'不限',region:'不限',education:'不限',career:'不限'}
export function canList(g,p){
 if(!P.adult(g)||!P.adult(g,p)||p.kin||p.professional||p.caregiver||p.block||p.mate||p===g.me||p.parents?.includes(g.me.id)||g.me.parents?.includes(p.id)||p.parents?.some(id=>g.me.parents?.includes(id)))return false
 if(g.tree.some(([a,b])=>a===p.id&&b===g.me.id||b===p.id&&a===g.me.id))return false
 const t=g.me.center?.prefs||filters
 if(t.age==='相差五岁内'&&Math.abs(age(g,p)-age(g))>5)return false
 if(t.region==='同城'&&(p.locale?.destination||(p.kin||p.circle?g.c.town:bio(g,p).origin.city))!==L.town(g))return false
 if(t.education==='本科及以上'&&L.profile(g,p).degree<5)return false
 if(t.career!=='不限'&&t.career!==(p.job==='学生'?'在读':'非在读'))return false
 return true
}
export function recommend(g,fx=[]){
 const center=g.me.center
 if(!center?.registered||!g.env.abo||!P.adult(g)||!g.me.abo.kind)return
 const m=P.ordinal(g.t),id=g.me.id
 const pool=g.people.filter(p=>canList(g,p)&&p.abo?.kind&&!center.skip.includes(p.id)&&draw(g.seed,p.id,447)>.15)
 const sorted=pool.map(p=>({id:p.id,social:Society.affinity(g,g.me,p),n:ao(p,g.me)?matchScore(g,p,g.me):harmony(g,p,g.me).total})).filter(x=>x.n>=71)
 sorted.sort((x,y)=>Number(center.ids.includes(x.id))-Number(center.ids.includes(y.id))||(y.n+y.social*8)-(x.n+x.social*8)||draw(g.seed,x.id,m)-draw(g.seed,y.id,m))
 center.ids=sorted.slice(0,3).map(x=>x.id)
 center.month=m
 if(center.ids.length)fx.push('匹配中心 · '+center.ids.length+' 份高契合资料')
}
export const socialActions=['走访','加入组织','退出组织','赴会','报名活动','匹配登记','推荐回应','试测','青春选择','了解身世','留香回忆']
export function social(g,a,H){
 const {type:k,val:v}=a,me=g.me,p=find(g,a.id),{fx,mod}=H
 if(k==='匹配登记'){
  if(!g.env.abo||!P.adult(g)||!me.abo.kind)throw Error('请在成年、分化后自主登记。')
  if(v&&me.center?.registered&&me.center.month===P.ordinal(g.t)&&Object.keys(filters).every(k=>me.center.prefs[k]===(a.prefs?.[k]||filters[k])))return '本月已经匹配过了。下月将更新推荐。'
  me.center={registered:!!v,prefs:{...filters,...a.prefs},skip:me.center?.skip||[],ids:[],month:0}
  if(v)recommend(g,fx)
  return v?'已登记。中心每月从真实人物中筛选高契合的成年人，双方可以独立决定是否见面。':'已撤回匹配登记。'
 }
 if(k==='推荐回应'){
  const c=me.center
  if(!c?.registered||!c.ids.includes(a.id)||!p||!canList(g,p))throw Error('资料已失效。')
  c.ids=c.ids.filter(i=>i!==p.id);c.skip.push(p.id)
  if(v==='略过')return '我把这份资料退回了。'
  if(draw(g.seed,p.id,c.month+795)<.19)return p.name+'感谢我的邀请，但最近没有认识新朋友的打算。'
  if(!p.known)rememberSource(g,p,'匹配中心');p.known=true;p.metAt??='匹配中心';delete me.spot;H.bond(2);g.loc=6;p.loc=6
  return p.name+'同意了。见面时我们约好先放下那份报告，从一件喜欢的小事聊起。'+p.name+'提起了'+L.profile(g,p).interest+'。'
 }
 if(k==='试测'){
  if(!P.candidate(g,p)||!ao(me,p))throw Error('仅限已分化的成年 AO。')
  if(p.testBand?.[me.id]!=null)throw Error('自测记录已存在。')
  if(p.trust<30)return p.name+'婉拒了这次自测。'
  p.testBand??={};p.testBand[me.id]=matchScore(g,me,p)
  return '我们同意一起自测。结果只显示区间 · '+band(p.testBand[me.id])+'，具体数值需要双方到场确认。'
 }
 if(k==='了解身世'){
  H.check();const b=bio(g,p)
  if(p.confided)throw Error('已经谈过这段往事。')
  if(!b.reveal)return '对方还不太想谈这些。'
  H.bond(1);p.confided=true;return p.name+'犹豫了一会儿。「'+(b.hidden||'有些事我想慢慢说。')+'」'
 }
 if(k==='留香回忆'){
  const m=me.scents?.[v];if(!m)throw Error('这份记忆已淡去。')
  mod('mood',4);return '气味突然有了来处。'+m.story+'那一刻，眼前的日子和过去叠在了一起。'
 }
 if(k==='青春选择'){
  if(age(g)<12||age(g)>=18||![0,1,2].includes(v))throw Error('这是青春期的独立选择。')
  const h=carer(g);if(v===0){me.edu.score=cap(me.edu.score-3);mod('mood',5)}
  if(v===1)mod('energy',-13)
  if(v!==2&&h)h.trust=cap(h.trust-2)
  if(v===2){
   if(!p||p.kin||!p.known||p.dead||age(g,p)>=18||age(g,p)<12||Math.abs(age(g,p)-age(g))>2)throw Error('请选择相近年龄的同龄人。')
   H.bond(2);return '我把写了好几遍的纸条递给'+p.name+'。'+(p.toward>=45?'放学后，我们一起走了一段路。':'对方说，还是做朋友更自在。')
  }
  return v===0?'我逃了一节课。等我回去，同桌已经帮我记下了作业，老师也留下了一张谈话通知。':'演出结束时早过了门禁。回家后，等我的人一直没睡，我得重新争取那份信任。'
 }
 if(k==='走访'){
  const row=venues[v];if(!row||age(g)<row[2])throw Error('还不能进入这个地点。')
  if(row[3])H.money(-price(g,row[3]),row[0]+'消费')
  g.loc=1;me.spot=row[0];let guest=encounter(g,row[0],row[1])
  mod('mood',4);mod('energy',-5);fx.push('结识 · '+guest.name)
  return '我在'+row[0]+row[4]+'。'+guest.name+'是个'+guest.job+'，正好也对'+L.profile(g,guest).interest+'感兴趣。我们约好下次见面再聊。'
 }
 const c=clubs[v],list=me.clubs??=[]
 if(!c)throw Error('没有找到组织。')
 if(k==='加入组织'){
  if(list.some(x=>x.id===v))throw Error('已经是成员。')
  if(entrance(g,v))throw Error(entrance(g,v))
  if(c[1])H.money(-price(g,c[1]),c[0]+'入会费')
  list.push({id:v,peers:[],since:g.t,standing:0})
  return '我拿到了'+c[0]+'的会员证。地图里多了一处可以常去的地方。'
 }
 const org=list.find(x=>x.id===v)
 if(!org)throw Error('请先入会。')
 if(k==='退出组织'){
  me.clubs=list.filter(x=>x!==org);if(me.spot===c[0])delete me.spot
  g.calendar=g.calendar.filter(x=>x.club!==v||x.done)
  return '我退出了'+c[0]+'，相识的人仍保留在关系里。'
 }
 if(k==='报名活动'){
  const t=eventDay(g,v)
  if(g.calendar.some(x=>x.t===t))throw Error('这个时间已有安排。')
  g.calendar.push({t,club:v,text:c[0]+' · '+c[5]});return '活动已经记入日程。'
 }
 if(k!=='赴会')throw Error('请重新选择活动。')
 g.loc=4;me.spot=c[0]
 const member=encounter(g,c[0],c[4],true);org.peers.push(member.id);org.standing+=2
 const effect=g.me.edu;effect.practice=cap(effect.practice+2);mod('energy',-6)
 if(org.standing%6===0){g.rep=cap(g.rep+1,-100,100);fx.push('社团引荐 · 名声 +1')}
 return '这次'+c[5]+'，我和'+member.name+'分在一组。散场后，对方把下次活动的安排也讲给了我。'
}
export function band(x){return x>=90?'命定契合 · 90–100%':x>=71?'高契合 · 71–89%':x>=51?'普通适配 · 51–70%':'排斥 · 0–50%'}

// A family tab is a view of current ties. Never convert a partner to a blood relative.
export function relationship(g,p){
 if(!p||p.kin||p.dead||p===g.me)return null
 const m=g.me
 if(p.mate===m.id&&m.mate===p.id){
  if(p.state==='配偶'||m.state==='配偶')return {title:'配偶',tone:'spouse',order:0}
  return {title:p.state==='恋人'||m.state==='恋人'?'恋人':'伴侣',tone:'partner',order:1}
 }
 if(m.connections?.includes(p.id)&&p.connections?.includes(m.id))return {title:'秘密交往',tone:'partner',order:2}
 return null
}
export const familyMember=(g,p)=>!!p.kin||!!relationship(g,p)
export function familyFirst(g,ps){
 return ps.slice().sort((a,b)=>(relationship(g,a)?.order??3)-(relationship(g,b)?.order??3))
}

export const stages=['幼儿园','小学','初中','高中','中职','专科','本科','硕士','博士']
export function schoolSource(c){
 return c.title==='中职'?'中职':c.goal===4.5||c.title==='专科'?'专科':['','幼儿园','小学','初中','高中','本科','硕士','博士'][c.stage]||'其他'
}
export function rememberSource(g,p,group,place=group,t=g.t){
 const list=g.me.contacts??={}
 list[p.id]??={group,place,t}
}
export function source(g,p){
 if(p.kin)return {group:'家人'}
 const found=g.me.contacts?.[p.id]
 if(found)return found
 if(!p.known||g.cut)return {group:'其他'}
 const place=p.venue||p.memory.find(x=>x.who===g.me.id&&x.act?.startsWith?.('初识于'))?.act.slice(3)
 if(place)return {group:clubs.some(x=>x[0]===place)||p.role==='社团朋友'?'俱乐部':place,place}
 if(p.circle)return {group:p.circle.stage?schoolSource(p.circle):'职场',place:p.circle.origin}
 if(p.metAt==='匹配中心')return {group:p.metAt,place:p.metAt}
 if(p.role==='同事')return {group:'职场'}
 return {group:'其他'}
}
export function groups(g,list){
 const count=new Map()
 for(const p of list){
  const key=source(g,p).group
  count.set(key,(count.get(key)||0)+1)
  if(key!=='家人'&&familyMember(g,p))count.set('家人',(count.get('家人')||0)+1)
 }
 const places=['职场','俱乐部',...venues.map(v=>v[0]),'匹配中心']
 const order=[...new Set(['家人',...stages,...places,...[...count.keys()].filter(k=>k!=='其他'),'其他'])]
 return order.filter(k=>count.has(k)||k==='家人')
}
