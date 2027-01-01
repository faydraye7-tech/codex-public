import {age,find,cap,label,date,rng,add} from './game.js'
import {draw,changeLoad,rank,ao,matchScore} from './abo.js'
import * as Together from './together.js'
import {left} from './month.js'

export const catalog=[
 ['短效抑制剂',68,'周期用品','Omega 周期中可用，作用 2–4 个游戏日。',true],
 ['长效抑制剂',210,'周期用品','Omega 周期中可用，持续 45 个游戏日。',true],
 ['强效抑制剂',430,'周期用品','持续 90 个游戏日，耐受上升更快。',true],
 ['气味阻隔喷雾',16,'周期用品','阻隔一天，周期照常进行。',true],
 ['抑制环',180,'周期用品','可重复佩戴，每次阻隔 12 天。',true],
 ['紧急避孕药',72,'私人物品','用于游戏内限时后续，降低意外孕程概率。'],
 ['抑制剂',68,'周期用品','旧版短效用品，可以继续使用。',true],
 ['气味阻隔贴',22,'周期用品','降低三天的出行负担。',true],
 ['安抚喷雾',32,'周期用品','立即减少 25 点感官疲劳。',true],
 ['双人情境卡',86,'私人物品','可重复使用，抽取仅限两位成年伴侣的约会情境。'],
 ['酒店房券',360,'私人物品','安排一次双人度假，改变夜晚的环境。'],
 ['温泉双人券',260,'私人物品','两个人预约一间独立汤屋。'],
 ['留宿旅行包',128,'私人物品','可重复使用。一起过夜时带上各自的日用品。'],
 ['心愿信封',24,'私人物品','把愿意尝试的事写给彼此。'],
 ['筑巢套装',175,'私人物品','可重复使用。布置专属角落，之后休息恢复更多精力。',true],
 ['留香手帕',45,'私人物品','交换气味信物，得到一件有来历的纪念品。',true],
 ['双人约定戒指',380,'私人物品','用于双方确认终身标记。',true],
 ['柔光香薰蜡烛',42,'私人物品','开启一次烛光约会。'],
 ['按摩油',65,'私人物品','用于双人按摩，恢复双方相处的舒适感。'],
 ['亲密问答卡',55,'私人物品','可重复使用。了解伴侣的喜好与边界。'],
 ['私密玩具',220,'私人物品','可重复使用。独处放松，或与同意的伴侣一起使用。'],
 ['避孕套',28,'私人物品','用于有保护的共度良宵。游戏中本次不会触发生育事件。'],
 ['润滑剂',48,'私人物品','共度良宵时可选用，增加舒适感。'],
 ['丝绸眼罩',75,'私人物品','可重复使用。开启双方都愿意的感官游戏。']
]
export const activity=[
 ['留给自己的夜晚','',false,'关上门，独自休整。'],
 ['整理私密角落','筑巢套装',false,'筑巢后，本月及往后休息能恢复更多精力。'],
 ['独处探索','私密玩具',false,'自己安排一段私密时间。'],
 ['聊聊界限','',true,'了解彼此当前的想法，并记录这次谈话。'],
 ['烛光约会','柔光香薰蜡烛',true,'给两个人留一个悠闲的晚上。'],
 ['亲密问答','亲密问答卡',true,'轮流抽卡，任何问题都可以跳过。'],
 ['相互按摩','按摩油',true,'缓解疲惫，增加亲近感。'],
 ['蒙眼猜物','丝绸眼罩',true,'用触觉辨认对方选的小物件。'],
 ['双人探索','私密玩具',true,'按彼此认可的节奏尝试新体验。'],
 ['共度良宵','',true,'每次由双方确认是否使用避孕套。不使用时按世界设定结算后续。'],
 ['气味安抚','',true,'降低感官疲劳，减轻本月的周期负担。',true],
 ['交换留香信物','留香手帕',true,'双方同意后保留对方的气味手帕。',true],
 ['临时标记','',true,'维持 3 个游戏日，反复建立会增加依赖。',true],
 ['终身标记','双人约定戒指',true,'先有临时标记并有足够信任。与恋爱状态独立，解除需评估及恢复期。',true],
 ['把今晚交给对方','',true,'请对方挑选想做的事。先看提议，再决定要不要接受。'],
 ['情境扮演','双人情境卡',true,'扮演初次见面的旅客，或一对久别重逢的恋人。'],
 ['双人度假','酒店房券',true,'暂时放下日常事务，安排只有彼此的一晚。'],
 ['交换心愿','心愿信封',true,'各写一个愿望，解锁一次由伴侣提出的后续邀约。'],
 ['温泉之夜','温泉双人券',true,'预订私人汤屋，恢复精力。'],
 ['一起留宿','留宿旅行包',true,'留一晚相伴，醒来后聊聊以后的打算。'],
 ['拥抱入睡','',true,'只拥抱与陪伴，给彼此一点安全感。'],
 ['事后谈心','',true,'回顾上一次的亲密时光，听听彼此的感受。'],
 ['商量共同生活','',true,'谈清相处安排，双方同意后开启同居。']
]
export const ordinal=t=>{const d=new Date(t*60000);return d.getUTCFullYear()*12+d.getUTCMonth()}
export const adult=(g,p=g.me)=>!!p&&!p.dead&&age(g,p)>=18
export const careAge=(g,p=g.me)=>!!p&&!p.dead&&g.env.abo&&age(g,p)>=18&&!!p.abo?.profile
export const supplies=g=>catalog.filter(([, ,type,,abo])=>(!abo||g.env.abo)&&(type==='周期用品'?careAge(g):adult(g)))
export const items=(g,name)=>g.items.filter(o=>o.name===name&&!o.out&&!o.owner&&o.special)
export const take=(g,name,id)=>{
 let r=items(g,name).find(x=>id==null||x.id===id)
 if(!r)throw Error('请先备好「'+name+'」。')
 if(!['双人情境卡','留宿旅行包','筑巢套装','亲密问答卡','私密玩具','丝绸眼罩'].includes(name)){r.out=true;r.place='已使用';r.usedAt=g.t}
 return r
}
export function careOf(p){return p.careState||{}}
export function profileOf(p){return p.privateLife||{}}
const ensure=p=>p.privateLife??={events:[],boundary:'逐次确认'}
const personal=p=>p.careState??={auto:false,history:[]}
export const day=1440
export function state(g,p=g.me){
 if(!careAge(g,p))return null
 const kind=p.abo.kind,c=careOf(p),a=age(g,p),now=g.t
 const omega=kind==='Omega',stop=omega?49+Math.floor(draw(g.seed,p.id,443)*4):61
 const cycle=kind==='Beta'||a>=stop?'':omega?'发情期':'易感期'
 const base={cycle,auto:!!c.auto,filter:c.patch===g.plan.month||(c.shieldUntil||0)>now,hard:false,active:false,eligible:false,secured:false}
 const carrier=g.preg?.carrier===p.id||p.expecting?.due>now
 if(!cycle||carrier||p.recoverUntil>now)return {...base,status:carrier?'孕期暂停':p.recoverUntil>now?'产后恢复':kind==='Beta'?'平稳期':'周期已退去'}
 const lag=(omega?6:12)+Math.floor(draw(g.seed,p.id,761)*13)
 const anchor=add(p.birth,Math.max(216,p.abo.at*12+lag))+(5+Math.floor(draw(g.seed,p.id,762)*22))*day
 const gap=(omega?40:30)+Math.floor(draw(g.seed,p.id,763)*(omega?21:31))
 const seq=Math.max(0,Math.floor((now-anchor)/(gap*day)))
 let peak=anchor+seq*gap*day
 const duration=n=>3+Math.floor(draw(g.seed,p.id,551+n)*(omega?5:3))
 let days=duration(seq)
 const recovered=now>=peak+days*day&&now<peak+(days+2)*day
 if(now>=peak+days*day){peak+=gap*day;days=duration(seq+1)}
 const end=peak+days*day,warn=peak-3*day,active=now>=peak,secured=(c.until||0)>now||c.relief===g.plan.month
 const status=secured?'已缓解':active?cycle:now>=warn?'临近期':recovered?'恢复期':a>=45?'衰退期':'平稳期'
 return {...base,eligible:true,peak,end,warn,days,gap,active,secured,hard:active&&!secured,name:status,status,remaining:Math.ceil(Math.max(0,peak-now)/day)}
}
export function nextPoint(g){
 const s=state(g),c=careOf(g.me)
 if(!s?.eligible)return Infinity
 return Math.min(...[s.warn,s.peak,s.end,c.until].filter(t=>t>g.t))
}
export function eligibleMed(g,name){
 const s=state(g)
 if(!s)return false
 if(name.includes('抑制剂'))return !!s.active&&!s.secured&&g.me.abo.kind==='Omega'
 if(name==='安抚喷雾')return g.me.abo.load>0
 return !s.filter
}
export function med(g,name,id,fx){
 const s=state(g),c=personal(g.me)
 if(!s||!eligibleMed(g,name)||!catalog.some(x=>x[0]===name&&x[2]==='周期用品'))throw Error('当前状态不适用这件用品。')
 if(name.includes('抑制剂')){
  if(c.tolerance>=5&&!['强效抑制剂','长效抑制剂'].includes(name))throw Error('短效用品耐受度过高，可改用休养或前往分化中心。')
  take(g,name,id)
  const strong=name==='强效抑制剂',long=name==='长效抑制剂'
  c.tolerance=Math.min(10,(c.tolerance||0)+(strong?2:1));c.lastMed=g.t
  const duration=strong?90:long?45:['A','S'].includes(rank(g,g.me))?2:4
  c.until=g.t+duration*day;changeLoad(g,-18)
  if(c.tolerance>=5){g.hp=cap(g.hp-1);fx.push('耐受上升 · 健康 −1')}
  fx.push('缓解至 '+date(c.until))
 }else if(name==='安抚喷雾'){take(g,name,id);changeLoad(g,-25);fx.push('感官疲劳下降')}
 else{
  if(name!=='抑制环')take(g,name,id)
  else if(!items(g,name).length)throw Error('请先准备抑制环。')
  c.shieldUntil=g.t+day*(name==='抑制环'?12:name==='气味阻隔贴'?3:1)
  fx.push('阻隔至 '+date(c.shieldUntil))
 }
 c.history.push({t:g.t,name})
 return '我使用了'+name+'，在日历上记下这次照护。'+(name.includes('阻隔')?'气味不容易向外扩散了，身体的周期仍照常进行。':'')
}
export function toggle(g){
 if(!careAge(g))throw Error('尚未开放。')
 const c=personal(g.me);c.auto=!c.auto
 return c.auto?'自动照护已开启。优先用库存中的短效用品，其他情况安排休养。':'我决定亲自安排每次照护。'
}
export function care(g,fx){
 const s=state(g)
 if(!s?.eligible||g.me.dead)return false
 const c=personal(g.me)
 if(s.secured||g.t<s.warn)return false
 if(!s.active){
  if(c.warned===s.peak||c.auto)return false
  c.warned=s.peak;g.alert={kind:'预警',t:g.t,peak:s.peak}
  fx.push(s.cycle+'预警 · '+date(s.peak));return true
 }
 if(c.handled===s.peak&&c.expiry===(c.until||0))return false
 c.handled=s.peak;c.expiry=c.until||0
 if(c.auto){
  const name=['短效抑制剂','抑制剂'].find(n=>items(g,n).length&&eligibleMed(g,n)&&(c.tolerance||0)<5)
  if(name){med(g,name,null,fx);c.expiry=c.until;fx.push('自动照护 · '+name)}
  else{c.until=s.end;c.history.push({t:g.t,name:'自动休养'});g.energy=cap(g.energy+5);if(!fx.includes('已安排自动休养'))fx.push('已安排自动休养')}
  return false
 }
 g.alert={kind:'周期',t:g.t,peak:s.peak};fx.push(s.cycle+' · '+date(s.end)+' 结束');return true
}
export function strain(g,k,fx,mod){
 const s=state(g),m=mark(g)
 if(k==='休息'&&profileOf(g.me).nest&&adult(g)){mod('energy',7);mod('mood',3);if(s)changeLoad(g,-10)}
 if(!s?.hard||['休息','周期休养','吃饭','周期处理'].includes(k))return
 if(['运动','工作','考试','研习','出行','气息训练','学习','开店','履职','课程','赴会','走访','结交','备考','语言学习','互助','邀约','入学'].includes(k)){
  const safe=s.filter||m&&find(g,m.with)?.loc===g.loc
  changeLoad(g,safe?3:12);mod('energy',safe?-2:-8);fx.push(s.cycle+' · 额外消耗')
 }
}
export function rest(g,fx,mod){
 let s=state(g)
 if(!s)throw Error('当前没有周期管理。')
 const c=personal(g.me)
 if(s.active)c.until=s.end
 changeLoad(g,-28);mod('energy',24);mod('mood',5);fx.push('感官负担降低')
 c.history.push({t:g.t,name:'居家休养'})
 return '我把今天的安排重新理了一遍，留出一段不用见人的时间。换过枕套，又把杯子和正在读的书放在伸手就够得着的地方。\n\n'+(profileOf(g.me).nest?'筑好的小窝里还留着我熟悉的味道。我调整了一下靠枕，整个人陷进柔软的毯子。':'我合上门，让外面的动静隔得远一些。')+'书只读了两页就滑到了膝头。等我再睁开眼，杯子里的水已经凉了。'
}
export function candidate(g,p){
 const m=g.me
 if(!p||!p.known||p.kin||p.professional||p.caregiver||p.block||p===m||!adult(g)||!adult(g,p)||p.parents?.includes(m.id)||m.parents?.includes(p.id)||p.parents?.some(id=>m.parents?.includes(id)))return false
 const family=g.tree.some(([a,b])=>a===p.id&&b===m.id||b===p.id&&a===m.id)
 return !family
}
export function links(g,p){
 const m=g.me
 return !!p&&((m.mate===p.id&&p.mate===m.id)||!!m.connections?.includes(p.id)&&!!p.connections?.includes(m.id))&&candidate(g,p)
}
export function mark(g,p=g.me){
 const m=profileOf(p).mark
 if(!m||m.until!=null&&g.t>=m.until||m.ends!=null&&ordinal(g.t)>=m.ends||!adult(g,p))return null
 const mate=g.me.id===m.with?g.me:find(g,m.with)
 if(!mate||!adult(g,mate)||profileOf(mate).mark?.with!==p.id)return null
 return m
}
export function unlink(g,p=g.me,all=false){
 const m=profileOf(p),q=g.me.id===m.mark?.with?g.me:find(g,m.mark?.with)
 if(q?.privateLife?.mark?.with===p.id)delete q.privateLife.mark
 delete m.mark
 if(all){let other=g.me.id===m.home?g.me:find(g,m.home);if(other?.privateLife?.home===p.id)delete other.privateLife.home;delete m.home}
}
export function available(g,p,rule){
 const [k,item,pair,,abo]=rule
 if(!adult(g))return '满 18 岁后开放'
 if(abo&&!careAge(g))return '需完成分化'
 if(pair&&!links(g,p))return '需符合条件的伴侣'
 if(k==='共度良宵'&&profileOf(p).boundary==='仅陪伴')return '对方只愿意陪伴'
 if(pair&&abo&&!careAge(g,p))return '双方需完成分化'
 if(item&&!items(g,item).length)return '需要'+item
 if(k==='整理私密角落'&&profileOf(g.me).nest)return '小窝已布置'
 if(k==='商量共同生活'&&profileOf(g.me).home===p.id)return '已同居'
 if(k==='商量共同生活'&&(profileOf(g.me).home||profileOf(p).home))return '先调整现有同居安排'
 if(['临时标记','终身标记','气味安抚'].includes(k)&&!ao(g.me,p))return '仅限 AO'
 if(k.includes('标记')&&(g.me.unbindUntil>g.t||p?.unbindUntil>g.t))return '尚在恢复期'
 if(k==='临时标记'&&(mark(g)||mark(g,p)))return '已有标记'
 if(k==='终身标记'&&(mark(g)?.with!==p.id||mark(g)?.ends==null))return '先建立临时标记'
 if(k==='把今晚交给对方'&&g.invitation)return '已有待答复的邀请'
 if(k==='把今晚交给对方'&&profileOf(g.me).asked===g.plan.month)return '这个月已经问过了'
 if(k==='把今晚交给对方'&&profileOf(g.me).pause)return '请先开启主动邀约'
 if(k==='事后谈心'&&!profileOf(g.me).events?.some(e=>e.with===p.id&&e.accepted&&!light.includes(e.title)))return '先有共同的亲密经历'
 if(pair&&profileOf(g.me).boundary==='仅陪伴'&&!light.includes(k))return '已选仅陪伴'
 if(pair&&profileOf(g.me).boundary==='不接受标记'&&k.includes('标记'))return '已选不接受标记'
 if(k==='终身标记'&&mark(g)?.asked)return '这次已经商量过了'
 if(!left(g)&&k!=='终身标记')return '本月行动已用完'
 return ''
}
export function control(g,a){
 if(!adult(g))throw Error('年满 18 岁后开放。')
 const d=ensure(g.me)
 if(a.type==='个人边界'){
  if(!['逐次确认','仅陪伴','不接受标记'].includes(a.val))throw Error('请选择个人边界。')
  d.boundary=a.val;if(g.invitation&&a.val==='仅陪伴'&&!light.includes(g.invitation.val))g.invitation=null;return '我重新确认了今天愿意接受的相处方式，选择「'+a.val+'」。'
 }
 if(a.type==='邀请开关'){d.pause=!d.pause;if(d.pause)g.invitation=null;return d.pause?'暂停接收私人邀约。':'从下月起重新接收私人邀约。'}
 if(a.type==='结束标记'&&mark(g)){
  const m=mark(g)
  if(m.ends==null){
   if(!g.me.assessed||g.t<g.me.assessed||g.me.assessedFor!==m.with)throw Error('需先在分化中心评估，等待 30 天后才能解除。')
   for(const p of [g.me,find(g,m.with)]){p.unbindUntil=add(g.t,6);p.past.push(date(g.t)+'，结束终身标记，进入半年恢复期。');delete p.assessed;delete p.assessedFor}
   g.mood=cap(g.mood-15);g.hp=cap(g.hp-6)
  }
  unlink(g);return '我解除了这段标记。我们的关系和已经发生的事都保留下来。'}
 if(a.type==='撤回同意'&&d.home){const q=find(g,d.home);if(q?.privateLife?.home===g.me.id)delete q.privateLife.home;delete d.home;return '我决定结束同居，重新有一间属于自己的房间。'}
 throw Error('目前没有这项安排。')
}

export const light=['聊聊界限','烛光约会','亲密问答','气味安抚','拥抱入睡','事后谈心','把今晚交给对方']
const stories={
 '情境扮演':'我们各抽了一张卡，把今晚的名字和相遇的缘由写在上面。对方很快就入了戏，问完第一句，却因为顺口叫了我的小名笑到趴在桌上。等到第二遍，终于有人能把台词说完了。余下的夜晚没有脚本，我们也没有再翻开那副牌。',
 '双人度假':'我们把行李扔在床尾，争着去拉开那扇落地窗的帘子。楼下的街道很陌生，今晚也没有人认识我们。对方拿起「请勿打扰」的牌子，在门口回头看了我一眼。我笑着点点头。后来留在相册里的，只有第二天早晨两份放凉的早餐。',
 '交换心愿':'我们背过身写下各自的愿望，封口前都犹豫了一下。我先拆开收到的那一封，纸上只有一句话，「想把一整晚都空出来，第二天也不用赶早。」我笑着把自己的那张递了过去。两张纸留在同一个信封里，等下个月挑个晚上再打开。',
 '温泉之夜':'走到汤屋尽头，木牌上的字已经被水汽洇湿了。我们把两双鞋整整齐齐地摆在一起，说好谁想先走就先走。隔着一层暖雾，白天没能讲完的事忽然都容易开口了。等我们出来，檐下的灯已经亮了一排。',
 '一起留宿':'我把小包搁在门边，问今晚睡哪一侧。对方想了半天，说靠窗的那一边清晨会有光，问我怕不怕。我们就这样从窗帘的厚薄聊到明年的住处。等到第二天早上，先醒来的人已经把那道缝掩好了。',
 '拥抱入睡':'我问能不能靠一会儿。对方把被子掀开一角，给我空出一个位置。「就这样，好吗？」我点点头。两个人的呼吸起先总错开，过了一阵，我已经分不清究竟是谁先睡着了。那晚的约定，我们都记得。',
 '事后谈心':'我们重新说起上一次共度的时光。对方说最喜欢的是我中途停下来，问那一句「还好吗」。我也说出了一件当时有些紧张的事。我们约定以后哪怕一时想不到怎么说，也可以轻轻拍两下对方的手，请彼此停一停。',
 '留给自己的夜晚':'我从门里拧上锁，把没做完的事都留在桌角。平时总想着等谁来敲门，今天却特意在门外留了句「明早再说」。我换上最喜欢的那身软衣服，给自己倒了半杯水，把枕头垫得高高的，直到眼皮打架才熄了灯。',
 '整理私密角落':'我选了一个从门口望不见的角落。先把最软的那条毯子铺在下面，再试着把靠垫一只只塞进缝隙。装好以后我钻进去坐了一会儿，才发觉还差一点东西。我把常用的枕套也带了进来。这回一闭眼，就闻见了安心的味道。',
 '独处探索':'我把门关好，把私人物品从收纳盒里取出来。第一次认真留意自己喜欢怎样的光线，才发现过去总嫌刺眼的那盏灯，转到朝墙那面就很好。余下的时间只留给自己。夜深时我收拾妥当，把那盏灯留在了新的位置。',
 '聊聊界限':'我们把各自想试的、暂时不想试的事情分别说了一遍。说到一半，对方问我，要是答应以后又改了主意呢？我想了一会儿，把原本准备好的许多解释都咽了回去。「那就停下来，哪天想谈了再谈。」这话说出口，我们两个人都轻松了许多。',
 '烛光约会':'我挪开桌上的杂物，蜡烛放在中间时，才发现两个人隔着烛台恰好看不清对方。我们笑着把它移到一旁，挨着坐在桌子的同一边。那顿饭吃得很慢，聊得最久的居然是小时候各自最讨厌的一道菜。',
 '亲密问答':'第一张卡问「如果有整整一天没有人来打扰，你想怎么过？」我们各自写下答案，交换时才发现，对方连早饭吃什么都列好了。我那张纸上只写了五个字，睡到自然醒。我们把两张纸摞在一起，打算下回挑个空闲日子试试。',
 '相互按摩':'我把手心搓暖，先问清哪里最累，听到「轻一些」就放慢动作。轮到我时，才发现自己一整天都绷着肩。窗外有人经过，脚步声由近到远。我们没再说话，只在结束时各自伸了一个很长的懒腰。',
 '蒙眼猜物':'我们说定随时能摘下眼罩。第一件东西又凉又硬，我摸到一道浅浅的刻痕，立刻猜到了是那枚钥匙。轮到我出题，我找来一片干净的叶子，才刚放到对方手心，答案就被猜中了。原来那点草木的味道早就露了馅。',
 '双人探索':'我们先一起看了看新买的小玩具，约好只试彼此都感兴趣的部分。中间因为一件小事笑了场，索性停下来聊了一会儿。后来的那段时间，我们决定只留给两个人。收好东西前，对方认真问起我下次还想保留什么。',
 '共度良宵':'我们认真谈了彼此的顾虑，确认了这次共同作出的选择。夜色渐深时，房里只剩床头那盏低低的灯。再往后的事，日记里留了一小段空白。清晨我醒得早，听到身边的人含糊地问，今天能不能再晚一点起床。',
 '气味安抚':'我们找了间安静的屋子。对方先坐在稍远的地方，等我点了头，才慢慢挪近一点。熟悉的味道渐渐把走廊里杂乱的气息隔在外面。我终于有余力分辨出窗外一阵一阵的声响，那是风吹过叶子的声音。',
 '交换留香信物':'我把手帕折得方方正正，递过去时，却发现收到的那一条折得很随意。对方把一个角翻起来给我看，那里绣着小小的记号。以后分开的时候，哪怕不打开它，我也能隔着口袋摸到那一点凸起。',
 '临时标记':'我们先谈好这段标记会保留多久，也商量了提前解除时该怎么开口。等到两个人都说愿意，才让彼此的气息靠近。离开时我在门口停了一下，衣领上留着一缕不同于以往的味道。我把这一天记在了日历背面。',
 '终身标记':'谈到以后，我们各自说了一件一直放心不下的事。等到那些问题都得到了回答，才重新问了对方一次。两个肯定的回答落下来，我们为彼此戴上戒指，让原本短暂的标记延续下去。回去的路上，我忍不住低头看了几次自己的手。',
 '商量共同生活':'我们把作息、开销和独处的时间一项一项写下来。没想到最难决定的是两张桌子应该怎么摆。比画了半天，最后给每个人都留了一块靠窗的位置。傍晚，门边多了一双鞋，钥匙也有了新的去处。'
}
export function play(g,p,a,H){
 const k=a.val,rule=activity.find(x=>x[0]===k)
 if(a.invited&&a.type!=='接受邀约')throw Error('请从邀约处答复。')
 if(!rule||k==='把今晚交给对方')throw Error('请选择一项私人活动，或向伴侣征询提议。')
 const reason=available(g,p,rule)
 if(reason)throw Error(reason)
 const [,item,pair]=rule,d=ensure(g.me),n=pair?label(g,p):'',log=(text,accepted)=>{
   d.events.push({t:g.t,title:k,text,accepted,with:pair?p.id:null})
   return text
 }
 if(k==='共度良宵'){
  if(!['保护','不使用'].includes(a.protection))throw Error('请明确选择是否使用避孕套。')
  if(a.protection==='保护'&&!items(g,'避孕套').length&&g.cash<H.price(g,28))throw Error('避孕套库存不足，资金不够购买。')
 }
 if(a.lube&&(k!=='共度良宵'||!items(g,'润滑剂').length))throw Error('请重新核对本次用品。')
 if(pair){
  H.check()
  if(k==='终身标记')mark(g).asked=true
  const deep=['终身标记','商量共同生活'].includes(k),talk=['聊聊界限','亲密问答','烛光约会'].includes(k)
  const chance=Math.min(.97,.36+(p.trust+p.toward)/270-(deep?.09:0)+(talk?.14:0))
  if(p.trust<(deep?65:talk?18:40)||p.toward<(deep?55:talk?15:38)||(!a.invited||k==='共度良宵'&&a.protection==='不使用'||g.invitation?.id!==p.id||g.invitation?.val!==k)&&rng(g)>=chance){
   H.fx.push('未消耗物品')
   return log('我和'+n+'提起「'+k+'」。'+(deep?'对方想了好一会儿，轻声说「这件事我还想多考虑一阵子」。':'对方听完摇了摇头，说今天更想留一点时间给自己。')+'我点头，把这件事先放下。临走前我们又在门边聊了几句，各自安排了剩下的时间。',false)
  }
  H.bond(talk?4:3);H.fx.push('共同记忆 +1')
 }
 if(item){take(g,item);H.fx.push(item+(['亲密问答卡','丝绸眼罩','双人情境卡','留宿旅行包','筑巢套装','私密玩具'].includes(item)?' · 已收好':' −1'))}
 if(a.lube){take(g,'润滑剂');H.fx.push('润滑剂 −1')}
 H.mod('mood',a.lube?12:pair?8:6)
 H.mod('energy',k==='温泉之夜'||k==='双人度假'||k==='拥抱入睡'||k==='相互按摩'||!pair?17:4)
 if(k==='整理私密角落')d.nest=true
 if(k==='交换心愿')d.wish=p.id
 if(k==='气味安抚'||k.includes('标记')){
   changeLoad(g,-30);if(state(g)?.active)personal(g.me).until=state(g).end
   H.fx.push('周期负担降低')
   if(k.includes('标记')){
    const ends=k==='临时标记'?ordinal(g.t)+2:null,until=ends?g.t+3*day:null
    d.mark={with:p.id,ends,until};ensure(p).mark={with:g.me.id,ends,until}
    if(ends){personal(g.me).dependency=cap((personal(g.me).dependency||0)+5);H.fx.push('临时标记 · 3 天')}else H.fx.push('终身标记 · 强绑定')
   }
 }
 if(k==='交换留香信物')g.items.push({id:g.next++,name:'绣有记号的手帕',type:'纪念',scentUntil:g.t+30*day,place:'随身',from:n+' · '+date(g.t)})
 if(k==='商量共同生活'){d.home=p.id;ensure(p).home=g.me.id;p.loc=0;H.fx.push('开始同居')}
 const scene=k==='情境扮演'?(ordinal(g.t)%2?'这回抽到的是「在末班车上相遇的两位旅客」。':'这回抽到的是「在老地方重逢的恋人」。'):''
 const after=pair&&!light.includes(k)?(p.nature==='慢热'||p.nature==='寡言'?'临走时，'+n+'没说什么，把我忘了带的东西一件一件收进了包里。':'后来，'+n+'又问我「今晚有没有什么地方让你不自在？下次还想这样过吗？」'):''
 const story=(pair&&a.invited?'我把答复带给了'+n+'。我们重新确认了今晚的安排，一起把不想做的部分划掉。\n\n':pair?'我问'+n+'愿不愿意一起试试「'+k+'」。听到明确的答复后，我们给彼此留出了这段时间。\n\n':'')+scene+stories[k]+(after?'\n\n'+after:'')
 return log(k==='共度良宵'?H.resolveNight(g,p,a.protection,H,story):story,true)
}

// The initiator can offer an evening, never spend supplies or decide for the player.
export function ask(g,p){
 const why=available(g,p,activity.find(x=>x[0]==='把今晚交给对方'))
 if(why)throw Error(why)
 const d=ensure(g.me)
 if(d.asked===g.plan.month)throw Error('这个月问过了，给彼此留些时间吧。')
 d.asked=g.plan.month
 invite(g,p)
 if(!g.invitation)return '我问'+p.name+'这晚想做什么。对方想了想，说这几天只想独处。我们决定各自安排，等哪天都有兴致了再约。'
 return g.invitation.text+' 接受、改天或拒绝都由我决定。'
}
export function invite(g,asked=null){
 g.invitation=null
 if(!adult(g))return
 const d=profileOf(g.me)
 if(d.pause)return
 const month=ordinal(g.t),candidates=g.people.filter(p=>links(g,p)&&p.toward>=38&&p.trust>=40&&d.skip!==p.id)
 delete d.skip
 const p=asked?candidates.find(x=>x===asked):candidates.find(x=>x.id===d.wish)||candidates[Math.floor(draw(g.seed,g.me.id,month+32)*candidates.length)]
 if(!p)return
 const wish=p.id===d.wish,shy=['敏感','谨慎','慢热','寡言'].includes(p.nature)
 if(!asked&&!wish&&draw(g.seed,p.id,month+99)>(shy?.32:.58)+p.toward/360)return
 if(asked&&draw(g.seed,p.id,month+4)>.90)return
 const opts=d.boundary==='仅陪伴'?['拥抱入睡','聊聊界限','亲密问答','烛光约会']:
 wish?['一起留宿','共度良宵']:['一起留宿','共度良宵','温泉之夜','拥抱入睡','相互按摩','双人探索','蒙眼猜物','交换心愿','双人度假','情境扮演',...(careAge(g,p)&&careAge(g)?['气味安抚','交换留香信物']:[])]
 const ready=opts.filter(k=>!available(g,p,activity.find(r=>r[0]===k)))
 const pool=asked&&ready.length?ready:opts
 const feel=Together.read(g,p)
 if(feel){
  const alternative=feel.tier===0||feel.worn?'聊聊界限':feel.chemical&&feel.tier>=2&&d.boundary!=='仅陪伴'?'气味安抚':'烛光约会'
  if(!wish&&!available(g,p,activity.find(r=>r[0]===alternative)))pool.push(alternative,alternative,alternative)
 }
 const val=pool[Math.floor(draw(g.seed,p.id,month+23)*pool.length)]
 g.invitation={id:p.id,val,text:(wish?'「上次那封信，你还记得吗？」':shy?'「我想了好几天，还是想先问问你。」':'「我把这晚空出来了，要一起吗？」')+' '+p.name+'提议「'+val+'」。'+Together.suggestion(g,p)}
 if(wish)delete d.wish
}
export function respondInvite(g,a,H){
 const d=ensure(g.me),i=g.invitation,p=find(g,i?.id)
 if(!i||!p||i.id!==a.id||!links(g,p)||d.pause)throw Error('这份邀请已经失效。')
 let text
 if(a.type==='约会答复'){
  if(!['婉拒','改天'].includes(a.val))throw Error('请选择答复。')
  if(a.val==='改天')d.wish=p.id
  else d.skip=p.id
  text=i.text+'\n\n'+(a.val==='改天'?'我把这次见面往后推了推。对方问，等下个月有空了，再来问问我好不好？':'我说今晚想自己过。对方说好，轻轻带上门，给我留出了想要的空间。')
  d.events.push({t:g.t,title:a.val,text,with:p.id,accepted:false})
 }else{
  if(![i.val,'聊聊界限','拥抱入睡'].includes(a.val))throw Error('请重新确认邀请。')
  text=i.text+'\n\n'+play(g,p,{...a,invited:i.val===a.val},H)
 }
 g.invitation=null
 return text
}
