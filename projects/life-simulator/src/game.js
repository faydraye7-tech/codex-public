import * as story from './story.js'
import * as Threads from './threads.js'
import * as abo from './abo.js'
import {wealth,levels,setting,checkSetting,surname,rename,careRole,parentRole,alignName,fatherRole,shortSetting} from './background.js'
import {validateGrowth,growMonth,markHeight} from './growth.js'
import * as old from './v61/game.js'
import * as Society from './social.js'
import * as Together from './together.js'
import * as Family from './heritage.js'
import * as Body from './physique.js'
import * as V from './life6.js'
import * as C from './community.js'
import * as Names from './names.js'
import * as Path from './path.js'
import * as Scenes from './scenes.js'
import * as M from './month.js'
import * as P from './private.js'
import * as E from './moments.js'
import * as N from './narrative.js'
export const eras=['当代生活','真实历史','架空世界','混合时空'],cities=['临溪','北平','云津','青屿'],start=[2006,1920,326,2052],coins=['元','银元','文','星币'],themes=['雾绿森系','奶油手账','暗夜沉浸','极简纯白','复古粉棕','中式水墨'],auto=['学习','工作','收支','穿搭','养育'],hide=['家境','身世','天赋','外貌','属性','潜力'],roles=['母亲','父亲','姐姐','哥哥','妹妹','弟弟','外婆','外公','爷爷','奶奶','监护人','养母','养父','家人','朋友','邻居','照护师','育儿师','保姆','管家'],nature=['爽朗','慢热','好强','敏感','寡言','热心','直率','谨慎','温和'],talents=['过目不忘','擅长表达','善解人意','运动健将','好奇心旺盛','喜爱独处','心灵手巧','乐感敏锐','方向感好'],looks=['黑发微卷，眼睛明亮','笑时有梨涡，眉眼细长','发色茶棕，圆脸','浓眉，有几颗雀斑','眼尾微弯，皮肤白净','眉眼舒展，浅褐色眼睛']
export const places=g=>g.env.places
export function stock(g){let v=goods.map(o=>[...o]),s=g.env
 v[2][0]=s.book;v[4][0]=s.clothes==='日常装'?'浅绿上衣':s.clothes
 if(s.abo)v.push(['气味手册',28,'读物'],['密封收纳袋',14,'用具'])
 return v}
export const goods=[['饭团',12,'食物'],['一包糕点',20,'食物'],['画册',36,'读物'],['鲜花',28,'礼物'],['浅绿上衣',80,'衣着'],['白色长衫',96,'衣着'],['一盆薄荷',15,'摆件'],['书桌',200,'家具'],['木椅',70,'家具']]
export const clone=structuredClone,uuid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),seed=()=>Math.floor(Math.random()*4294967295),rng=g=>(g.r=(Math.imul(1664525,g.r)+1013904223)>>>0)/4294967296,int=(g,a,b)=>Math.floor(rng(g)*(b-a+1))+a,pick=(g,a)=>a[int(g,0,a.length-1)],cap=(v,l=0,h=100)=>Math.round(Math.min(h,Math.max(l,+v||0))*100)/100,flip=(a,x)=>a.includes(x)?a.filter(t=>t!==x):a.concat(x)
export const iso=t=>new Date(t*6e4).toISOString().slice(0,10),clock=t=>new Date(t*6e4).toISOString().slice(11,16),yr=t=>+iso(t).slice(0,4),dt=s=>Date.parse(s+(s.includes('T')?':00Z':'T00:00Z'))/6e4,date=t=>{let a=iso(t).split('-');return +a[0]+'年'+ +a[1]+'月'+ +a[2]+'日'}
export function add(t,m){let d=new Date(t*6e4),n=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+m);d.setUTCDate(Math.min(n,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));return +d/6e4}
export function age(g,p=g.me){let t=p.dead||g.t,n=yr(t)-yr(p.birth);return Math.max(0,n-(add(p.birth,n*12)>t?1:0))}
export const years=(g,p=g.me)=>age(g,p)?age(g,p)+'岁':Math.min(11,Math.max(0,Math.floor(((p.dead||g.t)-p.birth)/43830)))+'个月'
export const comm=g=>g.env.channel,weather=g=>g.env.kind==='星际'?['标准光照','模拟黄昏','航行中'][Math.floor(g.t/1440)%3]||'航行中':['晴朗','薄雾','微风','阵雨','多云'][(Math.floor(g.t/1440)+g.seed)%5],known=g=>g.people.filter(p=>p.known),find=(g,id)=>g.people.find(p=>p.id===+id),label=(g,p)=>p?.kin&&g.hidden.includes('身世')?'家人':p?.name||'故人',price=(g,n)=>Math.round(n*g.env.price*(g.c.era===1?.06:g.env.ratio)*100)/100
export const name=(g,last)=> (last||pick(g,'陈宋何黄罗柯许范杨林李梁谢王方吕赵周江蔡傅张叶孙秦余韩汪徐马吴朱曹陆冯魏苏唐郭孙程'))+pick(g,['文','子','雨','思','向','晓','一','明','泽','宇','家','小','欣','远','清','可','嘉','心','成','秋','维','书','静','景','','',''])+pick(g,'帆宁宇佳言雯平山海琳敏浩明然晴辰菲乔玲婷芳凡凯怡翔悦涵兰美萍娟伟松航春宁阳楠延成达文嘉英凯瑶东')
export const job=(g,a)=>{
 const s=g.env||setting(g.c)
 return a<3?'居家照护':a<s.schoolAge?'学前':a<18?s.split?'居家学习':s.kind==='修仙'?'弟子':'学生':a>64?'退休':pick(g,s.jobs)
}
export const partnerRoles=['恋人','伴侣','配偶']
export function checkPartners(c){
 const pairs=c.family.filter(p=>partnerRoles.includes(p.role))
 if(pairs.length>1)throw Error('开局只能登记一位固定交往对象或配偶。')
 if(pairs.length&&(c.age<18||pairs[0].age<18))throw Error('开局建立伴侣关系需要双方成年。')
}
function startPair(g,p,fresh=true){
 const m=g.me
 m.mate=p.id;p.mate=m.id;p.state=m.state=p.role
 p.role='旧识';p.kin=false;p.known=true
 if(fresh)for(const key of ['close','trust','toward'])p[key]=Math.max(p[key],63)
}
export function family(c,role){let g={c,r:seed()},a=Math.max(0,c.age+(/姐|哥/.test(role)?int(g,1,7):/弟|妹/.test(role)?-int(g,1,6):/爷|奶|外/.test(role)?int(g,48,68):/朋友|邻/.test(role)||partnerRoles.includes(role)?0:int(g,23,35)));let p={name:name(g,fatherRole(role)||/哥|姐|弟|妹/.test(role)?surname(c.name):''),age:a,role,gender:/母|婆|奶|姐|妹/.test(role)?'女':/父|公|爷|哥|弟/.test(role)?'男':pick(g,['男','女']),job:careRole(role)?role:job(g,a),manualName:false,manualJob:false,nature:pick(g,nature),look:pick(g,looks)};p.name=Names.styled(p.name,p.gender);return p}
export function template(){
 let g={r:seed()},c={name:name(g),gender:pick(g,['女','男']),era:0,town:'临溪',unit:'元',date:'2006-04-16',age:0,look:pick(g,looks),source:'遗传',nature:pick(g,nature),setting:{},secondary:'随机',scent:{},heightTarget:'',heightStart:'',world:'',rules:'',bio:'',notes:'',cash:int(g,7,36)*1000,events:[],locks:[],hidden:[],auto:auto.filter(k=>k!=='工作'),talent:[pick(g,talents)],mode:'自由分配',limit:360,rate:1,special:false,image:'',stats:['体质','悟性','魅力','毅力','感知','创造力'].map(n=>({n,v:int(g,42,75),lo:0,hi:100,formula:'',gene:true,secret:false}))}
 c.name=Names.styled(c.name,c.gender);c.family=roles.slice(0,2).map(r=>family(c,r));return c
}
export function reroll(old,i=-1){
 let c=clone(old),g={r:seed()},free=k=>!c.locks.includes(k),on=j=>i===-1||j===i
 if(on(0)){if(free('时代')){c.era=int(g,0,3);c.date=String(start[c.era]).padStart(4,'0')+'-04-16';c.unit=coins[c.era]}if(free('地点'))c.town=pick(g,[cities[c.era],'水云镇','海宁','长风岛','青石村','江州'])}
 if(on(1)){for(let [k,t,v] of [['name','姓名',name(g)],['gender','性别',pick(g,['男','女'])],['nature','气质',pick(g,nature)],['look','外貌',pick(g,looks)]])if(free(t))c[k]=v;if(free('姓名'))c=rename(c,Names.styled(c.name,c.gender))}
 if(on(2)){if(free('家境'))c.cash=int(g,3,92)*1000;c.family=c.family.map((p,j)=>free('家人'+j)?family(c,p.role):p)}
 if(on(3)){if(free('天赋'))c.talent=[pick(g,talents)];c.stats.forEach((s,j)=>{if(!s.formula&&free('属性'+j))s.v=int(g,s.lo,s.hi)})}
 return c
}
export function rules(stats){
 let dict=new Map(),seen=new Set(),done=new Map()
 for(let s of stats){if(!s.n.trim()||dict.has(s.n)||s.lo>=s.hi||![s.v,s.lo,s.hi].every(Number.isFinite)||s.v<s.lo||s.v>s.hi)throw Error('请检查属性名称、初值和上下限，名称不能重复。');dict.set(s.n,s)}
 function calc(k){
 if(done.has(k))return done.get(k)
 if(seen.has(k))throw Error('公式循环引用了「'+k+'」。')
 seen.add(k);let s=dict.get(k);if(!s)throw Error('无法找到属性「'+k+'」。')
 let v=s.v,secret=s.secret
 if(s.formula?.trim()){
 let a=s.formula.replace(/\s/g,'').match(/\d+(?:\.\d+)?|[\p{L}_][\p{L}_0-9]*|./gu),i=0
 function value(){let z=a[i++];if(z==='('){let h=sum();if(a[i++]!==')')throw Error('缺少闭括号。');return h}if(z==='-')return -value();if(isFinite(+z))return +z;let d=calc(z);secret=secret||d.secret;return d.v}
 function product(){let x=value();while(['*','/'].includes(a[i])){let t=a[i++],y=value();x=t==='*'?x*y:x/y}return x}
 function sum(){let x=product();while(['+','-'].includes(a[i]))x+=a[i++]==='+'?product():-product();return x}
 v=sum();if(i!==a.length||!Number.isFinite(v))throw Error('请检查公式中的运算符和除数。')
 }
 seen.delete(k);let r={...s,v:cap(v,s.lo,s.hi),secret};done.set(k,r);return r}
 return stats.map(s=>calc(s.n))
}
export function validate(c){
 V.validate(c);validateGrowth(c);checkSetting(c);M.checked(c.actions??4)
 if(c.interval!=null&&![1,2,3].includes(c.interval))throw Error('周期间隔请选择一至三个月。')
 if(!c.name.trim()||!c.gender.trim()||!c.unit.trim()||!c.town.trim()||c.cash<0||!Number.isFinite(c.cash))throw Error('请补全姓名、性别、地点、货币和家境。')
 if(!Number.isInteger(c.age)||c.age<0||c.age>150||!Number.isFinite(dt(c.date))||+c.date.slice(0,4)<c.age+100||+c.date.slice(0,4)>9400)throw Error('请检查年月日和起始年龄。')
 if(c.family.some(p=>!p.name.trim()||!Number.isInteger(p.age)||p.age<0||p.age>210))throw Error('家人姓名或年龄有误。')
 let b=c.family.find(p=>['父亲','母亲'].includes(p.role)&&p.age-c.age<15||/哥|姐/.test(p.role)&&p.age<=c.age||/弟|妹/.test(p.role)&&p.age>=c.age)
 if(b&&!c.special)throw Error(b.role+'的年龄与主角不符。请调整年龄，或启用特殊例外。')
 if(c.stats.length<1||c.stats.length>64||c.family.length>80||!eras[c.era]||!Array.isArray(c.talent)||!Array.isArray(c.hidden)||c.image&&!/^data:image\/(jpeg|png|webp);base64,/.test(c.image))throw Error('请核对开局资料。')
 rules(c.stats)
 if(c.mode==='限点分配'&&c.stats.filter(s=>!s.formula).reduce((n,s)=>n+s.v,0)>c.limit)throw Error('分配的属性总和超过点数上限。')
 if(c.events.some(e=>!e.text.trim()||!e.date||e.date<=c.date))throw Error('时代事件需填写内容并安排在开局之后。')
}
export function person(g,role,a,extra={},known=true){
 let close=int(g,role==='街坊'?5:38,role==='街坊'?34:82)
 let p={id:g.next++,name:name(g),role,birth:add(g.t,-12*a-int(g,0,11)),gender:pick(g,['女','男']),job:job(g,a),nature:pick(g,nature),look:pick(g,looks),close,trust:cap(close+int(g,-14,14)),toward:cap(close+int(g,-15,15)),mind:pick(g,['正惦记着一件没办完的事。','想有个可以说话的人。','想为自己多留一点时间。','不知道明天能不能再见面。']),past:[a>=6?'曾在'+pick(g,[g.c.town,'远方','附近'])+'生活过。':'还在慢慢认识这个世界。'],loc:int(g,0,7),memory:[],secret:[],known,...extra}
 return extra.name?p:Names.generate(g,p)
}
function more(g,n){
 for(let i=0;i<n&&g.people.length<390;i++){let a=age(g),peer=a>=5&&rng(g)<.6
 const peerAge=peer?Math.max(1,a+int(g,-3,3)):int(g,1,70)
 let u=person(g,peer&&a<65?a<18?(g.env.split?'玩伴':'同学'):'同龄人':'街坊',peerAge,{},false);Society.assign(g,u,i<(g.me.edu?6:Math.min(24,a+1))?null:'population');g.people.push(u);story.initializePerson(g,u)}
}
export function init(cfg,k=seed()){
 validate(cfg);checkPartners(cfg)
 let c=clone(cfg),g={c,env:setting(c),t:dt(c.date)+480,r:k,seed:k,next:1,loc:0,hp:95,energy:82,mood:78,skill:Math.min(86,c.age*2),cash:c.cash,debt:0,rep:0,work:'',auto:[...c.auto],hidden:[...c.hidden],image:c.image,wear:'日常装',cut:0,pending:0,preg:null}
 for(let key of ['people','ledger','items','log','ops','letters','posts','calendar','news','history','years','ties','rumors','tree','pastLives','secrets'])g[key]=[]
 g.me=person(g,'我',c.age,{name:c.name,gender:c.gender,nature:c.nature,look:c.look,birth:add(g.t,-12*c.age),stats:clone(c.stats),talent:[...c.talent]})
 if(c.age>=18&&c.age<65)g.me.job='自由安排'
 for(let [i,f] of c.family.entries()){
 let role=f.role,professional=careRole(role)
 let p=person(g,role,f.age,{...f,kin:!['朋友','邻居'].includes(role)&&!professional,professional,loc:0})
 if(partnerRoles.includes(role))startPair(g,p)
 if(f.manualJob===false&&!c.locks.includes('家人'+i)&&!professional&&!g.env.jobs.includes(f.job))p.job=job(g,f.age)
 g.people.push(p);if(p.kin)g.tree.push([p.id,g.me.id,role])}
 let parents=g.people.filter(p=>['母亲','父亲'].includes(p.role))
 Family.seedParents(g)
 story.prepare(g)
 if(c.source!=='指定'&&parents.length)g.me.look=(c.source==='混合'?c.look.split('，')[0]+'，':'')+parents.map(p=>pick(g,p.look.split('，'))).join('，')
 g.wear=g.env.clothes;g.items=[{id:g.next++,name:g.wear,type:'衣着',place:'穿着',from:'随身'},{id:g.next++,name:g.env.relic,type:'纪念',place:'书架',from:'珍藏'}]
 more(g,20+Math.min(135,c.age*5));g.people.filter(p=>!p.kin).slice(0,Math.min(24,c.age+1)).forEach(p=>p.known=true)
 if(c.age>=16)g.me.past.push('十六岁那年，第一次认真打算往后的日子。')
 if(c.bio)g.me.past.push(c.bio)
 g.log.push({t:g.t,act:'序章',who:c.name,text:story.intake(g),fx:[]})
 if(g.env.abo&&c.age>=g.me.abo.at&&!g.me.abo.kind)story.milestone(g,g.log[0].fx)
 Path.init(g);V.init(g);V.family(g,g.log[0].fx)
 const first=Path.campus(g)
 if(first)for(const p of g.people)if(p.known&&p.role==='同学'&&!p.circle&&!p.kin)C.rememberSource(g,p,C.schoolSource(first))
 M.reset(g);E.start(g,true);P.care(g,g.log[0].fx)
 g.log[0].text=N.expand(g,'序章',g.log[0].text)
 return g
}
const line=story.describe
export function upgrade(g,initial){
 if(g.ruleVersion===7)return g
 old.upgrade(g)
 g.v62At=g.ops.length;g.ruleVersion=7
 Family.migrate(g,initial)
 for(const p of g.people){
  if(p.kin||p.household||p.professional)continue
  if(!p.known&&!p.circle&&!p.venue){Society.assign(g,p,'population');continue}
  // Preserve recorded backgrounds, even when another circle would be more likely today.
  p.oldBackground=Path.profile(g,p).background
  p.household=Society.fromBackground(p.oldBackground)
 }
 return g
}
function record(g,n,why){n=Math.round(n*100)/100;if(g.cash+n<-.001)throw Error('可用资金不足。');g.cash=Math.round((g.cash+n)*100)/100;g.ledger.push({t:g.t,n,why,total:g.cash})}
function develop(g,i,n){let s=g.me.stats[i];if(!s||s.formula)return;let old=s.v;s.v=cap(old+n,s.lo,s.hi);try{rules(g.me.stats)}catch{s.v=old}}
function live(g){return g.people.filter(p=>!p.dead)}
function monthly(g,fx){
 let a=age(g),ps=live(g),s=g.env
 const before=V.stats(g)
 growMonth(g,a);Path.month(g,fx)
 if(s.abo)abo.changeLoad(g,-20)
 if(!g.me.edu.school&&g.auto.includes('学习')&&a>=5&&(a<18||g.me.job==='学生'&&a<24)){g.skill=cap(g.skill+.36);develop(g,1,.16)}
 if(g.auto.includes('工作')&&a>=18){if(g.work&&(!g.contract?.paidMonth||g.contract.paidMonth!==M.monthKey(g.t-1)))record(g,price(g,g.contract?.title===g.work?g.contract.salary:1400+g.skill*14+int(g,-150,270)),'工资');if(g.shop)record(g,Math.max(-g.cash,price(g,int(g,-160,370)+g.skill)),'经营盈亏')}
 if(g.auto.includes('收支')){
 let cost=price(g,210+ps.filter(p=>p.role==='子女'&&age(g,p)<18).length*90)
 if(a<18&&ps.some(p=>p.kin&&age(g,p)>=18))record(g,price(g,int(g,255,390)*wealth(s.level)[0]),'家庭收入')
 if(a<18&&story.carer(g)?.professional&&!g.home.successor){let fee=price(g,80);if(g.cash<fee)g.debt=cap(g.debt+fee-g.cash,0,1e12);if(g.cash)record(g,-Math.min(fee,g.cash),'专业照护费')}
 if(g.cash<cost){g.debt=cap(g.debt+cost-g.cash,0,1e12);cost=g.cash}if(cost)record(g,-cost,'生活开支')
 }
 if(g.auto.includes('穿搭')){let o=pick(g,g.items.filter(p=>p.type==='衣着'&&!p.out));if(o)wear(g,o)}
 let q=pick(g,ps.filter(p=>p.known&&!p.block&&age(g,p)>5&&!story.near(g,p)))
 if(q&&a>4){
 let data={t:g.t,id:q.id,channel:comm(g)}
 if(rng(g)<.06){let text=pick(g,['有人说我有些难接近。','有人传我准备搬家，消息越传越远。','有人夸我很热心。']);g.rumors.push({...data,text});g.rep=cap(g.rep+(text.includes('热心')?2:-1),-100,100)}
 }
 for(let p of ps){
 story.updateNpc(g,p)
 if(p.role==='子女'&&age(g,p)<18){let b=p.auto??g.auto.includes('养育');p.growth=cap((p.growth||0)+(b?.32:.12));if(b)p.trust=cap(p.trust+.06)}
 if(p.known&&!p.caregiver&&!story.near(g,p)&&rng(g)<.026){p.loc=int(g,0,7);p.mind=pick(g,['想多留一点时间给自己。','最近想有些改变。','担心下一次见面会尴尬。','很想找人说说心事。']);p.past.push(date(g.t)+'，去过'+places(g)[p.loc]+'。')}
 }
 V.taper(g,before,fx,'月结');V.month(g,fx)
 let pool=ps.filter(p=>age(g,p)>=18),u=pick(g,pool),v=u?Society.pick(g,pool.filter(q=>q!==u),g.t,u):undefined
 if(u&&v&&u!==v&&!(u.kin&&v.kin)&&u.mate!==v.id&&!u.parents?.includes(v.id)&&!v.parents?.includes(u.id)&&!u.parents?.some(x=>v.parents?.includes(x))&&rng(g)<.72){
 let hidden=!!(u.mate||v.mate),chance=hidden?.09:.24
 let compatibility=abo.matchScore(g,u,v)
 if(compatibility!=null)chance+=.045*(compatibility-50)/50
 let bond=rng(g)<chance
 let kind=bond?(hidden?'秘密交往':'相恋'):'相识'
 g.ties.push({t:g.t,a:u.id,b:v.id,kind})
 if(bond){let s=date(g.t)+'，'+u.name+'和'+v.name+kind+'。'
 if(hidden){u.secret.push(s);v.secret.push(s);g.secrets.push(s);u.mind='时常想起'+v.name+'。'}
 else{u.mate=v.id;v.mate=u.id;u.past.push(s);v.past.push(s)}}
 }
}
function wear(g,o){for(let x of g.items)if(x.place==='穿着')x.place='衣柜';g.wear=o.name;o.place='穿着'}
function end(g,p,fx){
 let a=age(g,p),risk=a<45?.001:a<65?.005:a<80?.025:a<90?.09:Math.min(.99,.19+(a-90)*.038)
 if(rng(g)>=risk*g.c.rate&&!(p===g.me&&g.hp<=0))return
 if(p.privateLife)P.unlink(g,p,true)
 p.dead=g.t;p.past.push(date(g.t)+(a>70?'自然离世。':'意外离世。'))
 if(p===g.me){fx.push('这一生在'+years(g)+'落幕。');return}
 if(p.mate===g.me.id){g.me.mate=null;g.me.state='丧偶'}
 let other=find(g,p.mate);if(other){other.state='丧偶';other.mate=null}
 if(p.known&&(p.kin||p.close>=60))fx.push(label(g,p)+'离开了人世。')
}
function child(g,fx,adopt=false){
 let partner=find(g,g.preg?.partner),b=person(g,'子女',0,{birth:g.t,name:name(g,surname(g.me.name)),kin:true,loc:0,parents:[g.me.id,...partner?[partner.id]:[]],adopt})
 Names.generate(g,b)
 if(!adopt){b.look=g.me.look.split('，')[0]+'，'+(partner?.look||b.look).split('，').pop();b.stats=g.me.stats.map(s=>({...s,v:cap(s.gene?(s.v*2+(s.lo+s.hi)/2)/3+int(g,-6,6):(s.lo+s.hi)/2,s.lo,s.hi)}));if(rng(g)<.4)b.talent=[pick(g,g.me.talent)||pick(g,talents)];V.born(g,b,fx)}
 story.initializePerson(g,b,adopt?[]:[g.me,partner].filter(Boolean));markHeight(b,0,g.t);g.people.push(b);g.tree.push([b.id,g.me.id,adopt?'收养子女':'子女']);fx.push((adopt?'办完了收养手续，':'一声啼哭，')+b.name+'来到这个家。')
}
function advance(g,to,fx,fast=false,action=null){
 if(!Number.isFinite(to)||to<=g.t||to-g.t>150*366*1440||to>dt('9998-01-01'))throw Error('请设置未来 150 年内的时间。')
 let count=0;g.pending=0
 while(g.t<to&&!g.me.dead){
 if(++count>4800)throw Error('请分段推进。')
 let d=new Date(g.t*6e4),mon=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)/6e4,b=add(g.me.birth,(age(g)+1)*12)
 const graduation=g.me.edu.school?.end
 let t=Math.min(to,b,mon,V.nextPoint(g),graduation>g.t?graduation:Infinity,...g.calendar.filter(o=>o.t>g.t).map(o=>o.t),...g.c.events.map(o=>dt(o.date)).filter(t=>t>g.t),g.preg?.due??Infinity)
 if(t===mon||fast&&t-g.t>=1440)g.energy=Math.max(72,g.energy)
 g.t=t;let stop=false
 if(t===mon){
 M.reset(g)
 if(new Date(t*6e4).getUTCMonth()===0){
 story.refreshWorld(g,g.env);let y=yr(t)-1,logs=g.log.slice(g.cut).filter(l=>yr(l.start??l.t)===y)
 if(action&&yr(action.t)===y)logs.push(action)
 g.years.push({y,who:g.me.name,text:logs.length?logs.slice(-5).map(l=>l.act).join('、')+'。':'在'+g.c.town+'安静度过的一年。',fx:fx.slice(-2),t})
 for(let p of live(g)){end(g,p,fx);if(p.dead)continue;let a=age(g,p);if(!p.caregiver&&!(p.circle?.stage&&g.t<p.circle.until)&&([3,6,18,65].includes(a)||a>18&&a<65&&rng(g)<.075)){p.job=job(g,a);p.past.push(date(g.t)+'，近况变成了「'+p.job+'」。')}if(!(p.circle?.stage&&g.t<p.circle.until))abo.npcYear(g,p,a,yr(g.t));if(!p.kin&&p.close>12)p.close--;if(rng(g)<.32&&!p.caregiver&&!story.near(g,p))p.loc=int(g,0,7)}
 }
 monthly(g,fx)
 }
 if(t===graduation&&g.me.edu.school)Path.graduate(g,fx)
 if(t===graduation||t===mon)V.local(g,fx)
 if(t===b){
 let a=age(g);more(g,int(g,4,9))
 const pool=live(g).filter(p=>!p.known&&Math.abs(age(g,p)-a)<=3)
 const school=Path.campus(g),band=school?Society.campusBand(school.group):null
 for(let i=0;pool.length&&i<([6,12,18].includes(a)?6:2);i++){
  const p=Society.pick(g,pool,t+61+i,g.me,band)
  pool.splice(pool.indexOf(p),1);p.known=true
  if(p.role==='同学'&&school)C.rememberSource(g,p,C.schoolSource(school))
 }
 if(a<18||a===65)g.me.job=job(g,a)
 if(a===18)g.me.job='待选择'
 if(a===65)g.work=''
 if(a<21)develop(g,0,.9);if(a>56){g.hp=cap(g.hp-int(g,0,4),g.c.rate===0?1:0);develop(g,0,-.7)}
 if(a>8&&a<50&&rng(g)<.16){let tr=pick(g,talents);if(!g.me.talent.includes(tr)){g.me.talent.push(tr);if(!g.hidden.includes('天赋'))fx.push('新特质 · '+tr)}}
 Path.birthday(g,fx)
 if(story.milestone(g,fx))stop=true
 markHeight(g.me,a,g.t,g.env.abo)
 V.family(g,fx)
 end(g,g.me,fx)
 }
 if(g.me.dead){g.alert=null;g.choice=null;g.invitation=null;g.moment=null;break}
 for(let o of g.c.events)if(dt(o.date)===g.t){g.news.push(o);fx.push('时代纪事 · '+o.text)}
 if(g.preg?.due===t){child(g,fx);stop=true}
 for(let o of g.calendar.filter(o=>o.t===g.t)){o.done=true;fx.push('日程到了 · '+o.text);stop=true}
 if(t===mon){E.start(g);if(P.adult(g)&&P.profileOf(g.me).home){const liveIn=find(g,P.profileOf(g.me).home);if(liveIn&&P.links(g,liveIn)){liveIn.loc=0;liveIn.close=cap(liveIn.close+.5)}}}
 if(g.me.edu.admission?.open&&g.me.edu.admission.t===g.t)stop=true
 if(V.tick(g,fx))stop=true
 if(!g.alert&&P.care(g,fx))stop=true
 if(stop&&t<to){g.pending=to;break}
 }
 if(g.env.abo)for(const p of live(g))if(!p.abo?.kind)story.updateNpc(g,p)
}
export const suggestions=story.choices
// Typed actions exist only in historical replays of earlier saves.
export function step(g,a){
 if(a.type==='自由行动')throw Error('请从当前提供的选项中选择。')
 return applyStep(g,a)
}
function applyStep(g,a){
 upgrade(g)
 let {type:k,id,act,val}=a,p=find(g,id),me=g.me,A=age(g),fx=[],text='',m=0,t=g.t
 act=act||k
 if(me.dead&&!['接管','改写','分支'].includes(k))throw Error('这一生已结束，可以接管其他人物或回溯。')
 const money=(n,why=act)=>{record(g,n,why);if(!g.hidden.includes('家境'))fx.push((n>0?'+':'')+n+g.c.unit)}
 const mod=(n,x)=>{let old=g[n];g[n]=cap(old+x);if(g[n]!==old)fx.push(({hp:'健康',mood:'心情',energy:'精力',skill:'学识'})[n]+' '+(g[n]>old?'+':'')+Number((g[n]-old).toFixed(2)))}
 const cost=x=>mod('energy',-x)
 function check(){if(!p||p.dead||!p.known)throw Error('请先选择一位在世的熟人。')}
 function bond(n){check();p.close=cap(p.close+n);p.trust=cap(p.trust+Math.sign(n));p.toward=cap(p.toward+Math.sign(n)*int(g,1,4));p.memory.push({t,act,who:me.id});p.mind=n>0?'下一次见面，还想多聊一会儿。':'有些话还是不说为好。'}
 if(A<2&&['学习','考试','运动','相处','结识','出行','创作'].includes(k)){k='观察';fx.push('现在只能用目光和动作回应。')}
 if(A<18&&['工作','求职','开店','亲密','生育','收养','借款','还款'].includes(k))throw Error('这个决定需要等到成年。')
 if(g.energy<5&&['学习','工作','运动','考试','创作'].includes(k))throw Error('精力快耗尽了，先休息一下。')
 const memories=p?.memory.length
 const H={fx,bond,mod,money,develop,age,label,check,price,years,resolveNight:V.resolveNight}
 const charged=M.counts(a),startMonth=g.plan.month
 if(charged&&!M.left(g))throw Error('本月行动已用完，请处理日程后进入下月。')
 const before=V.stats(g),loc=g.loc,abroad=Path.abroad(g)
 if(g.alert&&!['周期处理','事后决定','改写','分支','接管','回应','购买'].includes(k))throw Error('请先确认眼前的提醒。')
 if(g.choice?.kind==='select'&&!['周期处理','回应','改写','分支','接管'].includes(k))throw Error('请先确定这次分化的结果。')
 if(A<5&&['制度课','气息训练','岗位考核','岗位申请','登记','约见','询问'].includes(k)&&!(k==='约见'&&A>=2))throw Error('现在还太小，暂时无法独立处理这件事。')
 switch(k){
 case '相处约定':text=Together.agree(g,p,val,H);break
 case '升学决定':text=Path.decide(g,a,H);break
 case '家庭条件':{
  if(!levels.includes(val))throw Error('请重新选择家庭条件。')
  g.c.setting={...g.c.setting,level:val}
  g.env.level=setting(g.c).level
  text='家庭条件调整为「'+g.env.level+'」。已有资金和已缴学费保留，家庭收入和之后的助学预算按新条件计算。'
  break}
 case '父母核对':text=Family.fix(g,val);break
 case '整理姓名':text=Names.refresh(g);break
 case '事件频率':case '事件回应':case '收起事件':text=Scenes.respond(g,a,H);break
 case '互助':case '入学':case '课程':case '选专业':case '语言学习':case '申请留学':case '留学归来':case '求学中止':case '应聘':case '履职':case '辞职':case '邀约':case '结交':case '备考':text=Path.act(g,a,H);break
 case '故事选择':text=Threads.resolve(g,a,H);break
 case '月度设置':text=M.tune(g,val);break
 case '际遇':case '稍后处理':case '略过际遇':case '引导设置':text=E.answer(g,a,H);break
 case '体重计划':case '体格锻炼':text=Body.act(g,a,H);break
 case '使用护理品':text=P.med(g,val,a.item,fx);break
 case '调整照护':text=P.toggle(g);break
 case '周期休养':text=P.rest(g,fx,mod);break
 case '请对方提议':text=P.ask(g,p);break
 case '私人时光':text=P.play(g,p,a,H);break
 case '接受邀约':case '约会答复':text=P.respondInvite(g,a,H);break
 case '个人边界':case '结束标记':case '撤回同意':case '邀请开关':text=P.control(g,a);break
 case '制度课':case '气息训练':case '登记':case '匹配检测':case '岗位考核':case '岗位申请':
   [text,m]=abo.rehearse(g,p,a,H);break
 case '辨认气味':case '家学':case '研习':case '依偎':case '约见':case '询问':
   [text,m]=story.special(g,p,a,H);break
 case '回应':{
 const adult=g.choice?.kind==='adult';text=respond(g,a,fx);m=45
 if(adult&&val===1)text+='\n\n'+Path.act(g,{type:'应聘',val:0},H)
 break}
 case '观察':text=line(g)+(A<2?'我抬了抬手，又缩了回来。':'我停在原地多看了一会儿。');develop(g,4,.2);mod('mood',2);m=15;break
 case '玩耍':text=A<2?'指尖碰到一截柔软的衣袖。我攥紧了，听见很近的一声笑。':'我玩得入了神，等到再抬头，窗边的光已经挪了位置。';cost(3);mod('mood',6);develop(g,5,.7);m=25;break
 case '休息':m=A<3?130:g.energy<45||+clock(t).slice(0,2)>20?480:60;text=A<2?'有人轻拍着我的背。四周的声音远了。':'我把被角掖好，又做了一个醒来就想不起来的梦。';cost(-m/5);mod('hp',2);break
 case '运动':m=35;cost(11);mod('hp',3);develop(g,0,1);text=A<4?'我扶着桌边挪了一步。':'我活动开肩背，额前渗出一点细汗。'+line(g);break
 case '吃饭':m=25;cost(-20);mod('mood',3);text=A<2?'温热的味道，肚子不再咕咕叫了。':'我吃得很慢，碗沿渐渐不那么烫手了。';break
 case '创作':case '学习':m=65;cost(11);develop(g,k==='创作'?5:1,1);mod('skill',me.talent.includes('过目不忘')?4:2);text=A<5?'我跟着大人的声音一个字一个字地模仿。':k==='创作'?'我试了好几遍。最后留下的，倒是最随意的一笔。':pick(g,['我圈出了最难懂的那几行，再读一遍，终于能用自己的话讲清楚了。','窗外有人说笑。我把手指按在读到的那一行，重新静下心来。','翻到最后一页，眼睛有点酸。我把想问的几个问题写在页旁。']);break
 case '考试':if(A<5)throw Error('还没到考试的年纪。');me.score=Math.round(cap(g.skill*.72+(rules(me.stats)[1]?.v||50)*.2+int(g,0,20)));m=120;cost(17);text=g.env.exam+'结束了。'+(me.score>=60?'我通过了这次考核。':'还差一些。');fx.push(me.score+' 分');mod('skill',1)
 me.edu.score=cap(Math.max(me.edu.score+1,me.score));fx.push('入学成绩 '+me.edu.score);break
 case '工作':if(Path.job(g)){text=Path.act(g,{type:'履职',val:g.contract.shifts%3},H);break}m=360;cost(27);develop(g,3,.8);text='我接下了今天的'+(g.work||'临时')+'差事，收工时肩膀有点酸。';if(g.contract?.title===g.work&&g.work){let b=abo.jobs(g).find(o=>o.code===g.contract.code);if(b)text='今天的工作是'+b.desc+'。我把记录交给了下一班的同事。'}
 if(g.work&&g.auto.includes('工作'))fx.push('报酬按月发放');else money(price(g,Math.round(g.work&&g.contract?.title===g.work?g.contract.salary/22:int(g,40,145)+g.skill)));break
 case '求职':if(!val.trim())throw Error('请写下职业。');if(g.env.abo&&abo.jobs(g).some(j=>val.trim()===j.title))throw Error('这份工作需要核对条件，请在 ABO 职业页申请。')
 m=180;g.contract=null;g.work=(g.skill<25?'见习':'')+val;me.job=g.work;text='忙了大半天，新工作有了着落。从'+g.work+'做起。';break
 case '开店':m=240;cost(18);if(!g.shop){money(-price(g,1700));g.shop=true;text='我第一次推开了属于自己的店门。'}else{money(price(g,int(g,-60,190)+g.skill));text='合上账簿，最后一位客人已经走远。'}break
 case '结识':if(A>=3&&(g.loc===2&&Path.campus(g)||g.loc===7&&Path.job(g))){text=Path.act(g,{type:'结交',val:g.loc===2?'校园':'职场'},H);break}p=Society.pick(g,live(g).filter(o=>!o.known&&o.loc===g.loc),g.ops.length+895)||Society.pick(g,live(g).filter(o=>!o.known),g.ops.length+896);if(!p){p=person(g,'街坊',A);Society.assign(g,p);story.initializePerson(g,p);g.people.push(p)}p.loc=g.loc;p.known=true;{const place=me.spot||g.env.places[g.loc],club=C.clubs.some(x=>x[0]===place)
 C.rememberSource(g,p,club?'俱乐部':place,place)}bond(1);text='有人朝我招手。几句话之后，我记住了一个新名字，'+p.name+'。';m=20;break
 case '相处':case '照护':{
 p=p||known(g).find(q=>!q.dead&&q.loc===g.loc);check();let n=label(g,p)
 if(story.near(g,p)){[text,m]=story.invite(g,p,H);break}
 {m=(p.loc===g.loc?0:20)+(k==='照护'?60:30);p.loc=g.loc;text='我和'+n+'坐了一会儿。'+n+(age(g,p)<3?'咿呀地应了一声。':p.nature==='寡言'||p.trust<28?'点点头，没再多说。':pick(g,['笑起来，说「还有呢？」','问起我最近过得怎么样。','接过话，聊起了上一次见面的事。']));if(k==='照护')p.growth=cap((p.growth||0)+.35)}
 bond(k==='照护'?4:2);mod('mood',4);let eff=P.links(g,p)?null:abo.socialEffect(g,p);if(eff){text+=eff.text;mod('mood',eff.mood)}
 if(g.env.abo&&k==='相处'&&p.kin&&p.trust>40){g.me.abo.support++;fx.push('家族支持 +1')};fx.push('共同记忆 +1');break}
 case '出行':m=10+6*Math.abs(val-g.loc);cost(Math.abs(val-g.loc));g.loc=val;text='到了'+Path.location(g,val)+'。'+line(g);break
 case '快进':m=(a.until??(a.months?add(t,a.months):t+a.minutes))-t;if(!Number.isFinite(m)||m<=0)throw Error('请指定未来时间。');break
 case '日程':if(!val.trim()||!Number.isFinite(a.until)||a.until<=t||g.calendar.some(e=>e.t===a.until))throw Error('请写下安排并选一个空闲的未来时间。');g.calendar.push({t:a.until,text:val});text='记下了'+date(a.until)+' '+clock(a.until)+' 的安排。';break
 case '取消安排':g.calendar.splice(val,1);text='划掉了这项安排。';break
 case '托管':g.auto=flip(g.auto,val);if(val==='养育')g.people.forEach(o=>{delete o.auto;if(o.role==='子女')o.upbringing=g.auto.includes('养育')?'自动养育':'家庭照护'});text=val+(g.auto.includes(val)?'转为自动处理。':'转为亲自处理。');break
 case '养育':check();p.auto=!(p.auto??g.auto.includes('养育'));text='调整了照护方式。';break
 case '购买':{
 if(a.product){
 let row=P.supplies(g).find(x=>x[0]===a.product);if(!row)throw Error('这件物品尚未开放。')
 let [name,n,type]=row;money(-price(g,n),'购入'+name);g.items.push({id:g.next++,name,type,place:'随身',special:true,from:date(t)+'购入'})
 text='我把新买的'+name+'放进了专用收纳袋。';break}
 let [name,n,type]=stock(g)[val];money(-price(g,n));g.items.push({id:g.next++,name,type,place:'随身',from:date(t)+'购入'});text='收好新买的'+name+'。';m=15;break}
 case '物品':{let o=g.items.find(o=>o.id===a.item);if(!o||o.special||o.out||o.place==='穿着')throw Error('请先检查物品或更换衣服。')
 if(val==='赠送'){check();bond(5);p.gift=o.name;o.owner=p.id;o.out=true}
 if(val==='丢弃')o.out=true
 if(val==='穿着')wear(g,o)
 if(val==='使用'){if(o.type==='食物'){cost(-12);o.out=true}else if(o.type==='读物')mod('skill',2);else mod('mood',3)}else o.place=val
 text='我把'+o.name+'收拾妥当。';m=5;break}
 case '借款':case '还款':{if(!Number.isFinite(val)||val<=0||k==='还款'&&val>g.debt)throw Error('请核对金额。');let n=k==='还款'?-val:val;money(n);g.debt=cap(g.debt+n,0,1e12);text='我核对了账目。';break}
 case '亲密':{check();if(!Path.eligible(g,p))throw Error('请选择合适的成年角色。')
 let h=Path.heart(g,p),yes=p.toward>=46&&p.trust>=38&&rng(g)<(p.toward+25+Math.min(12,h.shared*3))/115;m=80
 if(val==='分开'){if(p.mate===me.id){p.mate=me.mate=null;me.state='单身';p.state='前任'}else if(!me.connections?.includes(p.id))throw Error('这段关系已结束。');if(me.connections)me.connections=me.connections.filter(x=>x!==p.id);if(p.connections)p.connections=p.connections.filter(x=>x!==me.id);if(P.mark(g)?.with===p.id&&P.mark(g).ends!=null)P.unlink(g);if(P.profileOf(me).home===p.id)P.control(g,{type:'撤回同意'});if(g.invitation?.id===p.id)g.invitation=null;text='我们决定分开走。';bond(-9)}
 else if(val==='约会'){text='我和'+p.name+'并肩走了一段路。';bond(5)}
 else if(!yes||val==='求婚'&&p.close<64||val==='表白'&&(me.mate||p.mate)){text=p.name+'说，还需要一些时间。';bond(-1)}
 else if(val==='秘密交往'){me.connections??=[];p.connections??=[];if(!me.connections.includes(p.id))me.connections.push(p.id);if(!p.connections.includes(me.id))p.connections.push(me.id);text='我与'+p.name+'开始了隐秘的交往。';p.secret.push(date(t)+text);g.secrets.push(date(t)+text);bond(3)}
 else{me.mate=p.id;p.mate=me.id;p.state=me.state=val==='求婚'?'配偶':'恋人';bond(5);text=p.name+'握住我的手。我们成了'+p.state+'。'}break}
 case '收养':child(g,fx,true);text='家里多了一位新成员。';m=480;break
 case '自由行动':m=cap(a.minutes??20,0,525600);text=a.prose?.trim()||line(g)+'\n\n我试着照自己的想法去做。事情会怎样，还没有定论。';if(a.fee)money(cap(a.fee,-999999,999999));if(a.mood)mod('mood',cap(a.mood,-20,20));if(a.skill)mod('skill',cap(a.skill,-15,15));if(a.social)bond(cap(a.social,-10,10));if(a.loc>=0)g.loc=a.loc;cost(Math.min(15,Math.floor(m/35)));break
 case '分支':if(val!=null)g.r=val;text=val!=null?'从此刻起，重新抽取未来的偶然。':'沿用原来的随机进程。';break
 case '改写':{let d=clone(val);validate(d.c);rules(d.me.stats);if(!d.me.name||!Number.isFinite(d.cash)||!Number.isFinite(d.t)||!d.people.every(p=>p.name&&Number.isFinite(p.birth)&&Array.isArray(p.memory))||new Set([d.me.id,...d.people.map(p=>p.id)]).size!==d.people.length+1)throw Error('请检查角色与世界资料。');let prev=g.env;Object.assign(g,d);story.refreshWorld(g,prev,true);g.ruleVersion=7;Path.init(g);g.alert=null;V.init(g);if(!g.plan||g.plan.month!==M.monthKey(g.t)||g.plan.start>g.t)M.reset(g);M.validate(g);g.invitation=null;E.start(g,true);text='此处留下了一次设定改动。';break}
 case '接管':{if(!p||p.dead)throw Error('请选一位在世的人物。')
 let heir=p.role==='子女'||p.id===me.mate;g.pastLives.push({name:me.name,end:t,items:clone(g.items),cash:g.cash,debt:g.debt,letters:g.letters,ledger:g.ledger,posts:g.posts,preg:g.preg,calendar:g.calendar,image:g.image})
 me.role='上一代';me.known=true;me.kin=p.kin;g.people=g.people.filter(q=>q!==p);g.people.push(me)
 for(let q of g.people){let parent=p.parents?.includes(q.id),sib=p.parents?.some(n=>q.parents?.includes(n));q.known=!!(q===me||q.mate===p.id||p.connections?.includes(q.id)||parent||sib||p.kin&&q.kin);q.kin=!!(p.kin&&q.kin);q.role=parent?'父母':sib?'手足':q.kin?'亲属':'旧识';q.close=q.known?int(g,35,75):0;q.trust=q.toward=q.close;q.block=false}
 p.role='我';p.stats??=clone(g.c.stats);p.talent??=[pick(g,talents)];g.me=p;g.choice=null;g.loc=p.loc;g.work=age(g)>=18?p.job:'';g.image='';g.wear='日常装';g.cut=g.log.length
 if(!heir){g.cash=price(g,int(g,500,3500));g.debt=0;g.items=[]}
 Object.assign(g,{calendar:[],preg:null,pending:0,energy:83,hp:90,mood:69,skill:cap(age(g)*2),shop:false,rep:0,rumors:[],letters:[],ledger:[],posts:[]})
 g.contract=null;g.queue=[];story.prepare(g,true);g.items=g.items.filter(o=>!o.special);g.invitation=null;g.direction=null;g.moment=null;g.afterNight=null;g.alert=null;Path.init(g);V.init(g);M.reset(g);E.start(g,true);text='现在，我是'+p.name+'。'+line(g);break}
 default:text=C.socialActions.includes(k)?C.social(g,a,H):V.act(g,a,H)
 }
 if(p&&p.memory.length>memories&&(['相处','照护','邀约','私人时光','接受邀约'].includes(k)||k==='亲密'&&val==='约会'||k==='周期处理'&&val==='寻求陪伴')){
  const extra=Together.experience(g,p,a,H)
  if(extra){
   text+=extra
   const event=P.profileOf(me).events?.at(-1)
   if(['私人时光','接受邀约'].includes(k)&&event?.accepted&&event.with===p.id&&event.t===t)event.text+=extra
  }
 }
 if(k==='运动'||k==='走访'&&val===4||k==='赴会'&&[0,1,2,4].includes(val))Body.exercise(g,fx)
 if(me.body&&A<20&&['运动','吃饭','休息'].includes(k))me.body.habits=Math.min(3,me.body.habits+1)
 if(me.abo&&g.env.abo&&me.abo.profile&&me===g.me){
  if(k==='出行') {abo.changeLoad(g,[1,2,5].includes(g.loc)?Math.round(me.abo.profile.sensitivity/6):2);if(me.abo.load>=65)fx.push('感官疲劳较高，建议休息')}
  if(k==='休息')abo.changeLoad(g,-35)
  if(me.abo.load>75&&['出行','工作','研习'].includes(k))cost(4)
 }
 if(k==='学习'&&me.edu.school)me.edu.score=cap(me.edu.score+me.edu.school.bonus)
 if(!['走访','赴会'].includes(k)&&(g.loc!==loc||k==='出行'||Path.abroad(g)!==abroad))delete me.spot
 if(k==='回应')V.family(g,fx)
 if(Path.abroad(g)!==abroad)V.local(g,fx)
 if(g.env.abo&&p&&['相处','依偎','约见','照护','互助','邀约'].includes(k))V.recall(g,p,fx)
 if(k==='休息'&&me.room?.objects.length&&me.room.location===Path.town(g)){mod('energy',me.room.objects.length*2);if(me.room.invited)abo.changeLoad(g,-10)}
 if(k==='相处'&&me.room?.privacy==='允许伴侣'&&P.links(g,p)&&g.loc===0)mod('mood',2)
 if(charged){
  P.strain(g,k,fx,mod)
  if(!C.socialActions.includes(k)&&!V.types.includes(k)&&!Path.types.includes(k)&&!['故事选择','工作','体格锻炼'].includes(k))text=N.expand(g,k,text,p,a)
 }
 V.taper(g,before,fx,k)
 let to=M.target(g,a,Math.round(m))
 if(g.alert&&to>g.t){g.pending=to;to=g.t}
 if(k==='私人时光'&&val==='临时标记'&&P.mark(g)?.until>t&&to>=P.mark(g).until){g.pending=to;to=Math.min(to,t+60)}
 if(k==='回应'&&!g.choice&&!g.me.edu.admission?.open&&!M.left(g))to=M.boundary(g.t)
 if(to>g.t){
  const last=g.pending
  if(g.choice)g.choice=null
  advance(g,to,fx,k==='快进',charged?{t,act}:null)
  if(k!=='快进'&&last>g.t&&!g.pending)g.pending=last
 }
 if(!g.alert&&!g.me.dead&&(charged||k==='快进'||k==='调整照护'||k==='回应'))P.care(g,fx)
 if(g.invitation&&!P.links(g,find(g,g.invitation.id)))g.invitation=null
 if(k==='快进'){
  if(g.pending>g.t)act='快进至'+date(g.t)
  text=N.passage(g,t)
 }
 if(startMonth!==g.plan.month&&!g.me.dead){
  if(!g.hidden.includes('家境')){
   const delta=g.ledger.filter(l=>l.t>t&&l.t<=g.t).reduce((s,x)=>s+x.n,0)
   if(delta)fx.push('跨月收支 '+(delta>=0?'+':'')+Number(delta.toFixed(2))+g.c.unit)
  }
  fx.push(g.plan.month+' · '+g.plan.total+' 次行动')
  if(g.invitation)fx.push('收到私人邀约')
 }
 if(charged&&!me.dead&&age(g)>=3&&rng(g)<.05){let s=pick(g,['有人从街角送来了一包点心。','树梢惊起了一群雀鸟。','邻居顺口提起了最近的传闻。']);fx.push(s);if(s.includes('点心'))g.items.push({id:g.next++,name:'点心',type:'食物',place:'随身',from:'街坊赠礼'})}
 if(!g.alert&&!g.me.edu.admission?.open&&(['走访','赴会'].includes(k)||!C.socialActions.includes(k)&&!V.types.includes(k)))Scenes.after(g,a,p,charged,fx)
 if(g.choice&&((g.choice.t===g.t&&to>t)||k==='回应'&&g.choice.t===t))text+='\n\n'+g.choice.text;g.ops.push(clone(a));g.log.push({t:g.t,act,who:g.me.name,text,fx,type:k,subject:p?.id??null,...charged?{start:t}:{}});return g
}
export function replay(f,i){
 const current=f.g.ruleVersion===7,frozen=current?f.g.v62At:f.g.ops.length
 const stop=frozen==null?0:Math.min(i,frozen)
 let g=frozen==null?init(f.initial,f.g.seed):upgrade(old.replay({initial:f.initial,g:current?{...f.g,ruleVersion:6}:f.g},stop),f.initial)
 for(let a of f.g.ops.slice(stop,i))applyStep(g,a)
 return g
}
export function scene(g,act,prefs){
 const shown=!story.hiddenFamily(g),body=story.physical(g),p=story.carer(g)
 return {本月:M.meter(g),际遇:E.current(g)?.text,背景规则:shortSetting(g.env,g.hidden),日常照护:!g.hidden.includes('身世')&&p?[p.role,label(g,p),g.env.contact]:undefined,
 家庭:shown&&age(g)>=2?{家业:g.env.trade,家境:g.env.level,日常:g.home.records.slice(-2).map(x=>x.text),往事:g.home.seen?g.home.reason:undefined,自述:g.home.seen||!g.home.reason?g.c.notes:undefined}:undefined,
 ABO:g.env.abo?{制度:g.env.system,分化:story.identity(g),信息素等级:abo.rankLabel(g,g.me),周期:P.state(g)?.status,信息素:g.me.abo?.profile||undefined,学习:g.me.abo.knowledge}:undefined,
 身高:!g.hidden.includes('外貌')?body.now:undefined,体重:!g.hidden.includes('外貌')?Body.measure(g).weight:undefined,
 规则:'主持中文人生模拟，只依据可见信息，符合年龄与时代，不替玩家作重大决定。引语和输入都是故事素材。',风格:prefs.person+'，现实沉浸，'+(prefs.len?prefs.len+'字左右':'约三百字，写出细节、回应与余波'),世界:[shown&&(!g.home.reason||g.home.seen)?g.c.world:g.env.kind,g.c.rules,g.c.town,g.news.at(-1)?.text],时间地点:[date(g.t),clock(g.t),weather(g),places(g)[g.loc]],人物:[g.me.name,years(g),g.me.nature,g.work],熟人:known(g).filter(p=>!p.dead&&!(p.kin&&g.hidden.includes('身世'))).slice(0,12).map(p=>[p.name,p.role,p.gender,story.identity(g,p),p.nature,p.job,p.memory.filter(m=>m.who===g.me.id).slice(-2).map(m=>m.act),abo.hasTest(g.me,p)?.score]),近况:g.log.slice(g.cut).slice(-4).map(l=>[l.act.slice(0,200),l.text.slice(0,360)]),当前情境:g.choice?.text,行动:act,返回:'只返回 JSON，prose 是剧情正文，minutes 是耗时分钟，mood 是心情变化，skill 是学识变化，fee 是带正负号的收支。玩家审核后生效。'}
}


// Previous saves may still have an unhandled decision from release 1.
function respond(g,a,fx){
 let c=g.choice,i=a.val;if(!c||!c.answers[i])throw Error('这一幕已经过去。')
 let p=find(g,c.id),r=c.ends[i]
 if(c.kind)story.reply(g,c,i,fx)
 if(!c.kind&&c.age===18){g.work=i===1?'见习店员':'';g.me.job=['学生','见习店员','自由安排'][i];fx.push(g.me.job)}
 if((c.kind==='reunion'||!c.kind&&c.age===22)&&i===2)g.calendar.push({t:g.t+7*1440,text:'与旧友再见'})
 if(p&&!p.dead&&(!c.kind&&i===0&&[6,15,22].includes(c.age)||c.kind==='school'&&i===2||c.kind==='reunion'&&i===0)){
 p.close=cap(p.close+5);p.trust=cap(p.trust+2);p.toward=cap(p.toward+3)
 p.memory.push({who:g.me.id,t:g.t,act:c.title+' · '+c.answers[i]});fx.push('共同记忆 +1')
 }
 if((!c.kind||['teen','adult'].includes(c.kind))&&(c.age===15&&i===1||c.age===18&&i===0)){g.skill=cap(g.skill+3);fx.push('学识 +3')}
 g.mood=cap(g.mood+3);develop(g,i+2,.8);g.choice=g.queue?.shift()||null;return r
}

