import * as A from './abo.js'
import {rich,modest,setting,careRole,parentRole,types,small,shortSetting} from './background.js'
import {setupBody,markHeight,growth,biological} from './growth.js'
import {age,add,yr,person,find,label,known,years,cap,int,date,pick,price,clock} from './game.js'

export function exactAge(g,p=g.me){
 let a=age(g,p),since=add(p.birth,12*a),next=add(p.birth,12*(a+1))
 return a+Math.max(0,Math.min(1,((p.dead||g.t)-since)/(next-since)))
}
export const physical=(g,p=g.me)=>growth(p,exactAge(g,p),g.env.abo)
export function initializePerson(g,p,parents=[],target,current,secondary){
 const a=exactAge(g,p)
 setupBody(g,p,parents,target,current,a)
 if(g.env.abo){
  A.begin(g,p,{plan:secondary,spec:p===g.me&&!g.cut?g.c.scent:p.scent})
  if(parents.length&&!p.adopt&&a<1&&!p.inheritedType){
   const branch=parents.filter(q=>q.abo?.kind)
   if(branch.length&&A.draw(g.seed,p.id,707)<.36)p.inheritedType=branch[Math.floor(A.draw(g.seed,p.id,708)*branch.length)].abo.kind
   if(branch[0]?.abo.profile?.intensity&&A.draw(g.seed,p.id,709)<.4)p.inheritedNote=branch[0].abo.profile.note
  }
  if(a>=p.abo.at&&!p.abo.kind&&p.abo.plan!=='自己决定')assign(g,p)
 }
}
function assign(g,p,value){
 if(value&&types.includes(value))p.abo.kind=value
 else if(types.includes(p.abo.plan))p.abo.kind=p.abo.plan
 else p.abo.kind=A.roll(g,p)
 A.profile(g,p)
}
export const identity=A.nameBadge
export const parentList=g=>(g.home?.ids||[]).map(n=>find(g,n)).filter(p=>p&&!p.dead)
export const carer=g=>{let p=find(g,g.home?.primary);return p&&!p.dead?p:undefined}
const secret=g=>g.hidden.includes('身世')
const generic=g=>g.hidden.includes('家境')
export const call=(g,p)=>!p?'身边的人':p.professional?p.role:p.kin&&!secret(g)?p.role:label(g,p)
function addHelper(g){
 const s=g.env
 let n=s.custodian,helper=person(g,n,28+g.seed%14,{job:n==='长辈'?'退休':n,loc:0,kin:n==='长辈',professional:n!=='长辈',generatedHelper:true,known:true})
 if(n==='长辈'){helper.birth=add(g.t,-12*Math.max(56,age(g)+48));g.tree.push([helper.id,g.me.id,n])}
 g.people.push(helper)
 initializePerson(g,helper)
 return helper
}
export function prepare(g,legacy=false){
 g.env=setting(g.c,yr(g.t));g.ruleVersion=7
 let s=g.env
 for(const p of g.people)initializePerson(g,p,[],p.height,null,p.secondary)
 let parents=g.me.parents?g.me.parents.map(i=>find(g,i)).filter(Boolean):g.people.filter(p=>parentRole(p.role))
 let genes=g.me.adopt?[]:parents.filter(p=>g.me.parents||biological(p.role))
 initializePerson(g,g.me,genes,g.cut?null:g.c.heightTarget,g.cut?null:g.c.heightStart,g.cut?null:g.c.secondary)
 markHeight(g.me,exactAge(g),g.t,g.env.abo)
 g.progress={};g.home={ids:parents.map(p=>p.id),tries:0,met:0,seen:false,care:0,reason:'',records:[]}
 if(g.cut){g.home.successor=true;g.home.primary=parents.find(p=>!p.dead)?.id??null;return}
 let [x,y]=parents
 if(x&&y){
  if(!legacy&&['共同生活','家族联姻','分居'].includes(s.marriage)){x.mate=y.id;y.mate=x.id}
  if(!legacy&&['离异','未设伴侣'].includes(s.marriage)&&x.mate===y.id){x.mate=y.mate=null}
  if(s.marriage==='家族联姻'){
   g.home.reason='家族联姻'
   for(let p of [x,y])if(!p.secret.some(t=>t.includes('两家')))p.secret.push('当年成婚是两家共同安排的。')
  }
 }
 let live=g.people.filter(p=>!p.dead&&p.known&&age(g,p)>=18)
 let helper=s.care==='祖辈照护'?live.find(p=>/祖|爷|外公|外婆|奶奶|姥|长辈/.test(p.role)):s.indirect?live.find(p=>p.mate!==g.me.id&&!parentRole(p.role)&&(careRole(p.role)||careRole(p.job))):undefined
 let primary=s.indirect?(helper||(age(g)<18?addHelper(g):null)):null
 if(!primary&&!s.indirect)primary=live.find(p=>p.kin&&(!s.busy||!parentRole(p.role)))||live.find(p=>p.kin)
 if(primary){
  primary.caregiver=true
  if(s.indirect&&s.care!=='祖辈照护'){primary.professional=true;primary.kin=false}
  if(!legacy||primary.generatedHelper){primary.loc=0;primary.close=age(g)<1?48:80;primary.trust=80;primary.toward=76;primary.mind='要把今天的作息记仔细，明天才好照看。'}
  if(age(g)>0&&primary.generatedHelper)primary.past.push('承担了日常照护，也保留着一叠交接记录。')
 }
 g.home.primary=primary?.id??null
 for(let p of parents){
  if((s.busy||s.marriage==='分居')&&p!==primary){
   if(!legacy){p.loc=7;p.close=s.busy?15:35;p.trust=s.busy?23:43;p.toward=38+g.seed%30}
   p.mind='手上的事情还没收尾。家里的事，等空下来再问。'
  }
 }
 if(!legacy&&age(g)>=3&&primary&&s.indirect)g.me.past.push('小时候，我最先认得的是'+call(g,primary)+'的声音。')
 if(!legacy&&age(g)>=s.schoolAge)g.me.past.push(s.split?'我在家里开始识字。':'我曾在'+s.places[2]+'里学习。')
}
export function refreshWorld(g,prev,changed=false){
 let s=g.env=setting(g.c,yr(g.t))
 if(s.abo&&(!prev?.abo||prev.marker!==s.marker)){
  for(let p of [...g.people,g.me]){
   if(p.abo&&!p.abo.kind)p.abo.at=s.marker
   initializePerson(g,p,[],null,null,p===g.me?g.c.secondary:p.secondary)
  }
 }
 if(g.home&&!g.home.successor&&changed){
  if(prev?.care!==s.care||prev?.custodian!==s.custodian||prev?.contact!==s.contact){
   let old=carer(g);if(old)old.caregiver=false
   let h=s.indirect?g.people.find(p=>p.mate!==g.me.id&&!p.dead&&p.known&&age(g,p)>=18&&(s.care==='祖辈照护'?/祖|爷|外公|外婆|奶奶|姥|长辈/.test(p.role):careRole(p.role)||p.professional)):parentList(g)[0]
   if(!h&&s.indirect&&age(g)<18)h=addHelper(g)
   g.home.primary=h?.id??null;if(h){h.caregiver=true;h.loc=0}
   if(s.busy)for(let p of parentList(g))if(p!==h)p.loc=7
  }
  if(prev?.marriage!==s.marriage){let [x,y]=parentList(g);g.home.reason=s.marriage==='家族联姻'?'家族联姻':'';g.home.seen=false
   if(x&&y){if(['未设伴侣','离异'].includes(s.marriage)){if(x.mate===y.id)x.mate=y.mate=null}
   else if((!x.mate||x.mate===y.id)&&(!y.mate||y.mate===x.id)){x.mate=y.id;y.mate=x.id}}}
 }
}
export function intake(g){
 let a=age(g),s=g.env,p=carer(g),n=call(g,p)
 if(a<2){
  const beat=p?.professional?'有人轻轻托起我，换了一边手臂。纸张翻过一页，笔尖在上面沙沙地响。':p?'一只手掌暖暖地托着我的后背。':'一团光慢慢靠近，落在我眼前。'
  return beat+'\n\n'+(s.indirect&&s.busy?'远处有两道声音，一前一后地淡了。留在耳边的那道声音很轻，和刚才一样。':(s.trade!=='日常'&&!secret(g)&&!generic(g)?s.activity[5]:s.sound)+'。我动了一下，手指蜷起来。')
 }
 let t=s.detail+'\n\n'
 if(p&&s.indirect&&a<18)t+=n+'在本子上记下我醒来的时间。'+(s.busy&&parentList(g).length?'餐桌对面的位子空着，今天也没等到人。':'')
 else t+='今天，我在'+g.c.town+'的'+s.places[0]+'醒来。'
 if(!secret(g)&&!generic(g)&&s.trade!=='日常')t+='屋里有'+s.activity[5]+'。'
 if(s.abo&&a>=6)t+='\n\n'+(g.me.abo.kind?'名册上印着我的第二性别「'+g.me.abo.kind+'」，信息素等级栏写着「'+A.rankLabel(g,g.me)+'」。详细报告单独封在信封里。':'手册上夹着一张关于分化筛查与个人隐私的说明。')
 if(!secret(g)&&!generic(g)&&g.c.bio)t+='\n\n'+g.c.bio
 return t
}
export function describe(g){
 let s=g.env,a=age(g)
 if(a<2)return pick(g,['光影落在眼皮上，一明，一暗。','一截布料擦过我的手背。','耳边有'+(s.indirect?'翻动记录纸的轻响':s.sound)+'。'])
 const here=s.places[g.loc]
 return pick(g,[s.detail,'我在'+here+'停了一会儿，听见远处的'+s.sound+'。',g.loc===0&&s.busy&&a<18?'门外响起脚步声，又从门口过去了。':'从'+here+'望过去，一小片光慢慢挪开了。'])
}
export const hiddenFamily=g=>secret(g)||generic(g)||g.home?.successor
export function choices(g){
 const a=age(g),s=g.env,h=carer(g),parent=parentList(g).filter(p=>p!==h),x=g.home,home=g.loc===0
 if(a<2){
  if(h&&s.indirect)return [[x.care%2?'听纸页翻动':'循着轻声哼唱转头','依偎',h.id],['攥住照护者的手指','依偎',h.id],[s.abo?'分辨不同的气味':'听门外的动静',s.abo?'辨认气味':'观察'],['靠着熟悉的手臂睡去','休息']]
  return [[h?'贴近熟悉的心跳':'听一听周围','依偎',h?.id],[s.abo?'闻一闻小毯子':'摸索身边的衣角',s.abo?'辨认气味':'玩耍'],['听'+(!hiddenFamily(g)&&s.trade!=='日常'?s.activity[5]:s.sound),'观察'],['迷迷糊糊睡去','休息']]
 }
 let arr=[]
 if(home&&h&&a<18&&s.indirect)arr.push([a<5?'拉住'+call(g,h)+'的衣角':x.care%2?'和'+call(g,h)+'翻照护本':'告诉'+call(g,h)+'今天的事','依偎',h.id])
 if(home&&parent.length&&s.busy&&!x.successor){
  let p=parent[x.tries%parent.length]
  arr.push([a<5?'守在门边等人':'给'+call(g,p)+'留个口信','约见',p.id])
 }
 if(a>=5&&s.abo)arr.push(g.me.abo.kind?['练习气息调节','气息训练',undefined,'调节']:['了解第二性别','制度课'])
 if(a>=s.schoolAge&&a<18&&s.split)arr.push(['在家自学','学习'])
 if(home&&!hiddenFamily(g)&&(!s.indirect||s.trade!=='日常'||s.homeWork)){
  if(s.trade!=='日常'||s.homeWork)arr.push([s.activity[a<5?0:1],'家学',h?.id])
  else if(modest(s.level)||rich(s.level))arr.push([modest(s.level)?'找找能再用的旧物':'选一门兴趣课','家学',h?.id])
  else if(s.strict&&a>=5)arr.push(['和家人核对今天的功课','家学',h?.id])
 }
 if(s.abo&&a>=18&&g.me.abo?.kind&&g.me.abo.knowledge<30)arr.push(['研读职业准入手册','制度课'])
 if(a>=5)arr.push([g.progress[s.skill]>=3?'试试'+s.skill+'进阶练习':s.action,'研习'])
 if(a>=8&&x.reason&&!x.seen&&!secret(g)&&parent.length&&!x.successor)arr.push(['问起父母的过去','询问',parent[0].id])
 if(a>=18&&g.work)arr.push(['去做'+g.work+'的工作','工作'])
 if(!home)arr.push(['回到'+s.places[0],'出行',undefined,0])
 else if(h&&!s.indirect&&a<18)arr.push(['和'+call(g,h)+'说说话','相处',h.id])
 if(a<5)arr.push(['在'+s.places[0]+'玩一会儿','玩耍'])
 if(a>=5&&a<18&&!s.split)arr.push([a<s.schoolAge?'练习认字':'温习'+s.places[2]+'的功课','学习'])
 if(!arr.length||!home)arr.push(['看看'+s.places[g.loc]+'四周','观察'])
 if(arr.length>4){const n=(g.ops.length%arr.length);arr.push(...arr.splice(0,n))}
 return [...arr.slice(0,4),['休息一会儿','休息']]
}
export function near(g,p){
 return !!(p&&parentList(g).includes(p)&&g.env.busy&&p!==carer(g)&&!g.home.successor&&age(g)<18)
}
export function invite(g,p,helpers){
 let {bond,mod,fx}=helpers
 if(!p||p.dead)throw Error('这个人现在不在。')
 const n=call(g,p),a=age(g),h=g.home
 const yes=!near(g,p)||int(g,1,100)<=15+Math.min(35,h.tries*4)+Math.max(0,p.close-30)/2
 h.tries++;let text=''
 if(yes){
  p.loc=g.loc;h.met++
  text=a<5?'我听见钥匙响。'+n+'蹲下来，陪我在地上拼了好一会儿积木。':n+'把原定的事往后挪了半小时，坐下来听我把话说完。'
  bond(4);mod('mood',4)
  if(g.env.abo){g.me.abo.support++;fx.push('家族支持 +1')}
 }else{
  text=a<5?'脚步声停了一下，又逐渐远了。门没有开。':n+'托人捎来回话，说今天还有工作，没能抽出时间。'
  mod('mood',g.me.nature==='敏感'?-4:-2)
  p.memory.push({t:g.t,who:g.me.id,act:'没能赴约'})
 }
 h.records.push({t:g.t,text});return [text,yes?45:15]
}
export function special(g,p,a,H){
 const {fx,bond,mod,money,develop}=H,s=g.env,home=g.home,h=carer(g),n=age(g)
 let text='',minutes=20
 if(a.type==='辨认气味'){
  text='脸颊贴着一小块柔软的布。像是晒过的味道。我在里面又蹭了一下。'
  mod('mood',3);develop(g,4,.2);minutes=8
 }else if(a.type==='依偎'){
  if(p&&h!==p)throw Error('照护安排已改变。')
  if(h){bond(3);home.care++;h.loc=g.loc}
  if(n<2)text=home.care%2?'我的手指才动了一下，立刻就有一根手指递了过来。那声音低低地又响了一遍。':'一个哈欠还没打完，熟悉的手已经托住我的脖子。脸贴到那片柔软的布上，我慢慢松开了拳头。'
  else text=home.care%2?call(g,h)+'听我说完，把这件小事也记进了本子里。':call(g,h)+'翻出旧记录，指给我看上一次留下的字迹。'
  if(h)home.records.push({t:g.t,text:n<2?'有人把我轻轻抱起来。':text})
  mod('mood',5)
 }else if(a.type==='约见')return invite(g,p,H)
 else if(a.type==='询问'){
  if(!home.reason||n<8||secret(g)||!p)throw Error('目前还没有能问起这件事的线索。')
  if(p.close<23&&home.met<1){text='我问他们当年是怎么认识的。'+call(g,p)+'停了一会儿，只说是长辈介绍的。';bond(1)}
  else{home.seen=true;text=call(g,p)+'从抽屉里取出当年的请帖。「那桩婚事，是两家人坐下来谈的。」';bond(2)}
  home.records.push({t:g.t,text})
 }else if(a.type==='家学'||a.type==='研习'){
  const family=a.type==='家学',key=family?s.activity[3]:s.skill
  if(n<(family?2:5)||family&&hiddenFamily(g))throw Error('目前还不能进行这项练习。')
  if(g.energy<7)throw Error('精力不足，请先休息。')
  let old=g.progress[key]||0
  if(family){
   if(s.trade==='日常'&&!s.homeWork){
    if(rich(s.level)){money(-price(g,50),'兴趣课');text='我跟着老师做了一遍，自己再试时才发现漏了一个步骤。'}
    else if(modest(s.level)){text='我从旧箱子里找到一本只写了几页的本子，撕掉用过的纸，剩下的还能接着用。';if(!old)g.items.push({id:g.next++,name:'旧练习本',type:'读物',place:'随身',from:'家里的旧箱子'})}
    else text='我把作业簿摊开，标出了还没弄懂的地方。'
   }else text=n<5?s.activity[4]:s.homeWork?s.activity[2]:'我试着'+s.activity[2]+'。'
   if(p&&p===h){bond(1);text+=' '+call(g,h)+'在旁边看了一会儿。'}
  }else{
   const j=s.places.indexOf(g.c.setting?.site)
   const to=j>=0?j:s.kind==='修仙'||s.kind==='星际'||s.kind==='魔法'||s.kind==='末世'?7:s.kind==='乡村'?4:3
   if(g.loc!==to){minutes+=10+6*Math.abs(to-g.loc);g.loc=to}
   text=old>=3?'这一次我没有照着样本做。'+s.result:s.result
  }
  minutes+=25;mod('energy',-7);mod('skill',old>=3?3:2)
  const increment=1+(g.me.talent.includes('好奇心旺盛')?1:0)
  g.progress[key]=old+increment;let ix=g.me.stats.findIndex(o=>o.n===key)
  if(ix>=0)develop(g,ix,increment)
  fx.push(key+'练习 '+g.progress[key]+' 次')
 }else throw Error('没有此项活动。')
 return [text,minutes]
}
export function updateNpc(g,p){
 if(!p.body)initializePerson(g,p)
 if(g.env.abo&&p.abo&&!p.abo.kind&&age(g,p)>=p.abo.at)assign(g,p)
}
export function milestone(g,fx){
 const a=age(g),s=g.env,h=carer(g),n=call(g,h),peer=known(g).find(p=>!p.dead&&!p.kin&&!p.professional&&Math.abs(age(g,p)-a)<4)
 let list=[]
 function add(kind,title,text,answers,ends,id=null){list.push({kind,age:a,t:g.t,id,title,text,answers,ends})}
 if(s.abo&&a>=g.me.abo.at&&!g.me.abo.kind){
  let choice=g.me.abo.plan==='自己决定'
  if(!choice)assign(g,g.me)
  add(choice?'select':'result','分化日','分化中心的信封上只有我的名字。'+(choice?'今天可以确定自己的第二性别。':'我沿着封口拆开信，第一行是「'+g.me.abo.kind+'」。信息素等级栏写着「'+A.rankLabel(g,g.me)+'」。'+(g.me.abo.profile.intensity?'气味档案记着「'+g.me.abo.profile.note+'」。':'档案显示无明显气味。'))+'\n\n'+A.publicRules(s),choice?types:['先自己收好','读一读制度手册','到安静处缓一缓'],choice?types.map(t=>'我确认了自己的第二性别，'+t+'。'):['我把信收进只有自己知道的夹层。','我把和自己有关的条款逐行看了一遍。','我找了一处安静的角落，等心跳慢下来。'])
  A.entry(g,'分化日',choice?'等你确认分化结果。':'收到个人档案 · '+A.rankLabel(g,g.me))
 }
 if(a===3&&s.indirect&&h&&!g.home.successor)add('care','门边的脚步声','我抱着小毯子坐在门口。'+n+'在身后问「要我陪你等一会儿吗？」',['往熟悉的怀里靠','再等一小会儿','自己玩一会儿'],['我把额头埋进了熟悉的衣领。','我听了好几次脚步声，还是分不清哪一次会在门前停下。','我把毯子摊开，给玩具留出一个位置。'],h.id)
 if(a===s.schoolAge)add('school',s.split?'家里的第一课':s.places[2]+'的第一天',(h?n+'帮我把衣领翻了出来。':'我把衣领翻了出来。')+(s.busy&&h&&s.indirect?'接送人一栏，填的还是那个熟悉的名字。':'')+(s.abo?'手册里有一页专门讲信息素报告的隐私。':'今天要接触的新课是'+s.skill+'。'),[s.abo?'看一看隐私手册':'试试'+s.skill,h?'再牵一会儿手':'整理好东西',peer?'和旁边的人打招呼':'安静地看看四周'],['我慢慢读完了第一页，记下一个问题。','过了一会儿，我才往前走。','我在靠窗的位置坐下来，和旁边的人点点头。'],peer?.id??null)
 if(a===15&&a!==s.schoolAge)add('teen',s.abo?'一场说明会':'课业以外',s.abo?'讲台上的人把几份职业表并排放好，说「先看看这里的申请条件。」'+A.publicRules(s):'有人把一张小纸条推过来，约我散学后一起去'+s.places[4]+'。',[s.abo?'听完分化与职业说明':'一起去走走','留下复习','独处片刻'],['有些事情比我原来想的多了一种选择。','我留下来，把还不明白的地方整理成几行字。','我给自己留了一个安静的下午。'],peer?.id??null)
 if(a===18&&!g.me.edu?.admission)add('adult','毕业后的第一张表','我拿着毕业材料回到'+s.places[0]+'。桌上摆着招生简章、海外院校的申请表，还有一份入门岗位的邀请。'+(s.abo?A.publicRules(s):''),['准备升学或留学','接受'+(['当代城市','乡村'].includes(s.kind)?'面包师':s.jobs[0])+'岗位','暂时自由安排'],['我把喜欢的专业圈了起来，打算再看看不同学校的课程和费用。','我回复了入职邀请。','我把表格收好，过几天再作打算。'])
 if(a===22)add('reunion','旧地重逢','我再一次经过'+s.places[2]+'。'+(peer?label(g,peer)+'在不远处向我挥手。':'眼前的一切有些陌生。'),[peer?'坐下来慢慢聊':'坐一会儿','看看附近','约好下次再来'],['我在熟悉的角落坐了很久。','我们曾经走过的路比记忆里短。','我把下次重访的日子记了下来。'],peer?.id??null)
 if(a===60)add('memory','留下的记录','一张旧纸从抽屉的夹层掉了出来。'+(g.home.records.length?'上面留着小时候照护者的字迹。':'纸背上写着几行已经模糊的小字。'),['续写回忆','收好旧物','出去走走'],['我写下还能记得的细节。','我找了一个干燥的盒子。','我打算走一条从未走过的路。'])
 if(!list.length)return false
 g.choice=list.shift();g.queue=list;fx.push('满'+a+'岁 · '+g.choice.title);return true
}
export function reply(g,c,i,fx){
 let k=c.kind,a=g.me.abo,h=carer(g)
 if(k==='select'){assign(g,g.me,types[i]);fx.push(a.kind,'信息素等级 · '+A.rankLabel(g,g.me),a.profile.note);A.entry(g,'确认分化',a.kind+' · '+A.rankLabel(g,g.me)+' · '+a.profile.note)}
 if(k==='result'&&i===1||g.env.abo&&i===0&&['school','teen'].includes(k)){a.knowledge=cap(a.knowledge+10);fx.push('制度知识 +10')}
 if(k==='care'&&i===0||k==='school'&&i===1){if(h){h.close=cap(h.close+4);h.memory.push({t:g.t,who:g.me.id,act:c.title});g.home.care++;g.home.records.push({t:g.t,text:c.ends[i]})}}
 if(k==='school'&&i===0){g.skill=cap(g.skill+2);fx.push('学识 +2')}
 if(k==='adult'&&i!==1){g.me.job=i===0?'准备升学':'自由安排';fx.push(g.me.job)}
}

