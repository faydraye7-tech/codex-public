import {age,known,find,label,cap,price} from './game.js'
import {carer,call,choices,near,hiddenFamily} from './story.js'
import {draw} from './abo.js'
import {ordinal,invite,links,state,candidate,profileOf} from './private.js'
import {left} from './month.js'

// An encounter is offered once per calendar month. A choice can leave a thread
// for the following month. No random draws from the simulation stream.
export function start(g,first=false){
 const y=ordinal(g.t),a=age(g),s=g.env,h=carer(g),n=call(g,h),d=g.direction??={recent:[],missed:0}
 const old=g.moment,next=d.next
 if(old&&old.month!==y&&!old.closed){d.missed++;d.last=old.title}
 g.moment=null;delete d.next
 if(g.me.dead)return
 if(!first)invite(g)
 if(g.c.encounters===false)return
 const peers=known(g).filter(p=>!p.dead&&!p.kin&&!p.block&&!p.professional&&!p.caregiver&&!near(g,p)&&Math.abs(age(g,p)-a)<(a<18?3:8)&&age(g,p)>=5)
 const peer=peers[Math.floor(draw(g.seed,g.me.id,y+19)*peers.length)],friend=peer?label(g,peer):''
 const interest=!first&&!next&&a>=18&&!g.me.mate&&!g.invitation&&!profileOf(g.me).pause&&known(g).find(p=>
   !p.mate&&p.toward>=55&&p.trust>=48&&p.close>=48&&p.memory.length>=2&&candidate(g,p)&&!links(g,p)&&p.memory.filter(m=>m.who===g.me.id).length>=2&&(p.lastAsk??-1)<y-6&&draw(g.seed,p.id,y+29)<(['慢热','谨慎','寡言'].includes(p.nature)?.26:.54))
 if(interest){
  const p=interest;p.lastAsk=y
  g.moment={month:y,id:p.id,romance:true,title:p.name+'想单独见一面',
   text:p.name+(['直率','爽朗','热心'].includes(p.nature)?'开门见山地说「这阵子我总盼着见到你。要不要试着和我交往？」':'犹豫了一阵才开口。「我想了很久。如果你也愿意，我们可以从朋友再往前走一步吗？」'),
   options:[['我也喜欢你','开始恋爱','我等对方说完，才把自己的心意也说了出来。我们重新确认了一次，从今天起，就以恋人的身份相处。'],['还是做朋友吧','保持友谊','我认真说了声谢谢，也说清楚自己的想法。我们各自安静了一会儿，说好了以后还是像原来那样打招呼。']]}
  d.recent=[...d.recent.slice(-3),g.moment.title]
  return
 }
 const list=[]
 const add=(title,text,one,two,p)=>list.push({title,text,options:[one,two],id:p?.id??null})
 const q=next?.id?find(g,next.id):null
 if(next&&next.month===y&&(!next.id||q?.known&&!q.dead&&!q.block)&&next.child===(a<2)){
  add(next.title,next.body,next.one,next.two,q)
 }else{
  if(a<2){
   if(h&&s.indirect)add('换班的傍晚','我听惯了的那串脚步声停在门边。另一双手伸过来，袖口有一点凉。两个人压低声音交代着什么，纸页翻了一张。',['抓住熟悉的衣袖','关系','那只手又伸回来。有人把我连同小毯子一起抱高了一点，让我看清那张熟悉的脸。','小毯子上的结','上回攥过的地方多了一个软软的布结。那双手把它放到我够得着的地方。','伸手摸一摸','探索'],['看看新来的脸','探索','我先缩了一下，等那张脸慢慢凑近了，又睁大了眼睛。那人也学着我的样子眨眼。'],h)
   add('睡醒时的空隙','往常睁眼就能看见的那张脸，今天没有马上出现。门外有声音，我张了张嘴。',['出声唤人','关系','门那头的声音一下子近了。有人接连应了好几声，气还没喘匀，就先低下了头。'],['自己玩手指','探索','我的手指头一根根挤在一起。我握紧，再放开，反复试了几回。'],h)
   add('衣袋里的一角','有人抱起我，衣袋里露出一角软软的布。它跟着脚步一晃一晃，偶尔扫过我的手腕。',['试着碰一碰','探索','它滑得很快。我把手掌贴上去，终于让它停了下来。'],['把脸贴近些','心情','额头挨上柔软的衣料，耳边的脚步声变得又远又轻。'],h)
   add('会响的东西','有人把一件小东西晃了晃。清脆的声音先在左边，过一会儿，又绕到另一边。',['循声转头','探索','第二次响起来时，我已经先把脸转了过去。一串更响的笑声从头顶落下来。','又响了两声','那声音刚停，我就听到有人在等我的动静。','拍一拍小手','心情'],['靠一会儿','休息','耳边安静下来。我找了个舒服的姿势，听着一下一下的轻拍。'],h)
   add('窗边的影子','墙面上浮起一只歪歪扭扭的小鸟。它往上跳一下，又往下跳一下，忽然停在我的手边。',['伸手去够','探索','我的手指张开，墙上就又多了几条小小的影子。它们跟着我，一起握紧又松开。'],['咿呀出声','心情','我听见一声短短的回应，试着又喊了一次。这次那边也多答了一声。'],h)
   if(s.abo)add('陌生的气味','一扇门开了，除了熟悉的布料气味，空气里又浮起一丝很淡的清香。',['轻轻嗅一嗅','探索','我把鼻尖转向门口。香味断了一下，靠近时又变得清晰。'],['往毯子里缩','休息','毯子轻轻拢在肩头，熟悉的气味又回来了。'],h)
  }else{
   if(h&&s.indirect&&a<18)add('交接本里的一页',n+'要换班了，特意把交接本摊在面前。今天那一页空着一小块，说是留给我的。',['留一个记号','关系','我在空白处画了个歪歪扭扭的圆。有人小心地等那一笔干透，再把本子合上。','一模一样的圆','翻到那一页，圆圈旁边又添了一个小一些的圆。有人记住了上次的约定。','把它画成一只猫','探索'],['陪着收拾','心情','我把用过的小东西一件件递过去，直到桌面上只剩下一条细细的光。'],h)
   if(a<18&&a>=5&&h&&s.busy&&s.indirect&&!hiddenFamily(g))add('捎回来的口信',n+'捎来一句话，说家里的人这周又抽不出空，问我有没有什么想捎回去。',['画一张近况','探索','我画了几件这周见过的东西。信被小心地夹进一摞要送走的纸里。','递回来的纸袋','纸袋转了一圈又回来了，背面多了一句匆匆写下的「收到了」。','收进书架','纪念'],['和照护者散步','关系','我想了一会儿，说今天先不捎了。走出门的时候，我主动拉住了身边的手。'],h)
   if(a<s.schoolAge){
    add('少了一块的拼图','地上的图案只差最后一小块。旁边有人指了指桌底，又故意把眼睛蒙起来。',['趴下去找','探索','我在桌脚边碰到一小块硬硬的东西。等我把它按回去，图案里那艘船终于有了帆。'],['请人一起找','心情','两个人各看一边。我找到的那块不合适，却让藏在下面的另一块露了出来。'],h)
    add('新搬来的小客人','门边蹲着一个和我差不多大的孩子，手里一只折纸船，怎么也放不稳。',['试着帮忙','探索','我用两只手在下面拢了一下，小船终于没有翻过来。','第二只小船','一只崭新的小船放在了门边，这回船头还画了一朵花。','把它收好','纪念'],['把玩具分一半','心情','我们把玩具摆成两排，沿着地板上的纹路排出一条弯弯曲曲的小路。'])
   }else{
    if(a<18)add('一个多出来的名额','有人送来一张空白的小卡片，问我愿不愿意当一天带路的人，领第一次来'+s.places[2]+'的孩子认路。',['接下这个任务','名声','我领着那个孩子慢慢走完一圈，还特意指给对方看哪儿最容易走错。分开时，小小的手挥了很久。','一张手绘的地图','上次带过路的孩子寄来一张图。我说过会走错的地方，被画了一颗很大的星。','把地图收好','纪念'],['画一张路线图','探索','我在纸上添了几个好认的标记。拿着地图从头走一遍，果然比一长串话说得清楚。'])
    if(a>=18)add('临时拼桌','一个人在'+s.places[4]+'支起一张桌子，说要凑齐几个人，聊聊第一次独自出远门的事。最后一把椅子还空着。',['坐下来听听','心情','讲得最热闹的人第一次出门只走了两条街。有人笑了，后来我才听明白，那时他去给家里送一封重要的信。'],['帮忙把故事记下','学识','我原以为一句一句照着记就好。写到一半，有人停下来提醒我，那一天最要紧的其实是一场大雨。'])
    if(a<18)add(s.split?'一次展读':'报名的最后一天',(s.split?'家里收到一张展读请帖。':s.places[2]+'贴出了本月的报名表。')+'这次要把自己学过的「'+s.skill+'」讲给别人听，下面还留着一个空位。',['报个名','学识','我在空白里写下名字。回去的路上，我小声试了三遍开头，还是觉得第二遍最好。','轮到我上场','报名时写下的名字被念到了。一排人抬起头。我攥着那张改了几遍的纸，走到前面。','试着脱稿讲','名声'],['先去旁听','学识','我挑了一个靠边的位置。听着听着，我突然知道自己卡住的那一步该怎么讲了。'])
    if(peer)add('有人给我留了位置',friend+'捎来一句「去'+s.places[4]+'走走吗？有件事我一直找不到人说。」',['赴约听听','关系',friend+'说，最近有个很想试的机会，可一想到会落选就不敢报名。我没催着给答案，只问要不要一起把第一步写下来。','等了很久的回音',friend+'来找我，带来了上次提到的那张回执。名字旁边多了一个小小的勾。','一起庆祝','关系'],['捎一句鼓励','关系','我把想说的话认真想了一遍，最后只让人带去一句「不管结果如何，回来跟我说说」。'],peer)
    if(a>=18&&a<65)add(g.work?'临时多出来的差事':'试做的机会',(g.work?'做'+g.work+'的同行':'附近一位熟人')+'问我能不能搭把手。有一批记录需要仔细核对，做完可以结一笔报酬。',['接下这份活','报酬','到最后一页，我发现有两行被重复抄过。把它们圈出来时，等在旁边的人终于舒了一口气。','又一封委托','上次的记录派上了用场。对方带来一摞更厚的纸，想请我再帮一次。','接第二笔委托','报酬'],['只去看看流程','学识','我记下了最费时间的两处。真要自己动手，下次应该能少走一点弯路。'])
    if(s.abo)add('无香空间开放日','有人在'+s.places[4]+'试办无香时段，正征集使用意见。告示的最后一行写着，任何第二性别的人都能参加。',['体验并反馈','制度','我在门内外各停了片刻，把最容易混入其他气味的地方标在纸上。','反馈有了回音','上回标出的门边多了一道隔帘。工作人员请我再走一遍，看看还有哪里需要改进。','试用新通道','制度'],['找个角落休息','休息','我挑了一个安静的位置坐下。往常混在一起的声音，今天一层一层分开了。'])
    const child=known(g).find(p=>p.role==='子女'&&!p.dead&&age(g,p)<18)
    if(child)add('孩子的小收藏',label(g,child)+'身边多了一堆形状各异的小石头。一碰到它们，孩子就朝我这边望。',['一起整理','关系','我们按颜色和大小把石头排成行，最后把最特别的一颗单独留了出来。','石头也有家','上次选中的石头旁边添了一只空盒子，刚好够放下这份收藏。','一起做个小展柜','纪念'],['陪着待一会儿','心情','我坐在旁边，看孩子把刚才排好的石头一颗颗拨乱，又一颗颗排回去。'],child)
    add('旧物征集',g.c.town+'有人在收集旧日的故事，想请我留下自己眼中的一处风景。',['写一小段回忆','名声','我写下最熟悉的那段路。交出去之前，特意把转角处容易被人忽略的那一级台阶也添了上去。','送上门的样本','我的那段话被印在了最后一页。纸张还有一点刚刚装订好的味道。','收下纪念册','纪念'],['去听别人的故事','心情','有个人说起从前的街道。我在心里跟着走了一趟，才知道熟悉的地方还有过另一个名字。'])
   }
  }
 }
 const fresh=list.filter(e=>!d.recent.includes(e.title)),pool=fresh.length?fresh:list.filter(e=>e.title!==d.recent.at(-1))
 const e=(first?list[0]:pool[Math.floor(draw(g.seed,g.me.id,y+76)*pool.length)])||list[0]
 if(e){g.moment={...e,month:y,follow:!!(next&&next.title===e.title)};d.recent=[...d.recent.slice(-3),e.title]}
}
export function current(g){
 const e=g.moment,p=find(g,e?.id)
 return e&&!e.closed&&(!e.romance||candidate(g,p)&&!g.me.mate&&!p.mate&&!links(g,p)&&!profileOf(g.me).pause)&&(!e.id||p?.known&&!p.dead&&!p.block)?e:null
}
export function answer(g,a,H){
 if(a.type==='引导设置'){
  g.c.encounters=g.c.encounters===false
  if(!g.c.encounters)g.moment=null
  else if(!g.moment)start(g,true)
  return g.c.encounters?'开启每月额外际遇。':'关闭每月额外际遇。主线故事、日常选项和重要节点仍会出现。'
 }
 const e=current(g)
 if(!e||e.month!==a.month)throw Error('这件事已经过去了。')
 if(a.type==='稍后处理'){e.later=!e.later;return e.later?'我先把这件事搁一搁，这个月还有时间。':'我又想起了「'+e.title+'」。'}
 if(a.type==='略过际遇'){e.closed=true;return e.text+'\n\n这件事就这么过去了。'}
 if(!e.options[a.val]||a.id!==e.id)throw Error('请重新选择。')
 const [act,bonus,result,title,body,yes,perk]=e.options[a.val],p=find(g,e.id)
 if(e.romance&&a.val===0){
  if(!candidate(g,p)||g.me.mate||p.mate)throw Error('彼此的情况已经发生变化。')
  g.me.mate=p.id;p.mate=g.me.id;p.state=g.me.state='恋人';H.fx.push('确立恋爱关系')
 }
 if(p&&!(e.romance&&a.val===1)){H.bond(bonus==='关系'?5:2);H.fx.push('共同记忆 +1')}
 switch(bonus){
  case '保持友谊':break
  case '开始恋爱':H.mod('mood',7);break
  case '关系':H.mod('mood',4);if(p===carer(g))g.home.care++;break
  case '休息':H.mod('energy',21);H.mod('mood',2);break
  case '学识':H.mod('skill',3);break
  case '探索':H.develop(g,4,.8);H.mod('mood',3);break
  case '名声':g.rep=cap(g.rep+3,-100,100);H.fx.push('名声 +3');break
  case '报酬':H.money(price(g,e.follow?165:95));H.mod('energy',-10);break
  case '制度':g.me.abo.knowledge=cap(g.me.abo.knowledge+6);H.fx.push('制度知识提升');break
  case '纪念':g.items.push({id:g.next++,name:e.title,type:'纪念',place:'书架',from:'本月际遇'});H.fx.push('书架上多了一件纪念品');break
  default:H.mod('mood',6)
 }
 if(title){
  g.direction.next={month:e.month+1,id:e.id,child:age(g)<2,title,body,one:[yes,perk,age(g)<2?'我动了一下，又试了一次。耳边熟悉的声音也跟着慢下来。':'我照着自己的想法试了一次。等到事情有了着落，再想起上个月那一点犹豫，心里反而有些高兴。'],two:age(g)<2?['闭眼歇一会儿','休息','声音渐渐远了，我慢慢松开了手。']:['把这件事记下来','心情','我把事情的前因后果写在一处。隔了这么久再回头看，才想起当时心里打的那些小算盘。']}
  H.fx.push('下月有后续')
 }
 e.closed=true
 return e.text+'\n\n'+result
}
export function suggestion(g){
 if(g.me.dead||g.choice||!left(g)||g.c.encounters===false)return null
 const e=current(g)
 if(e&&!e.later)return ['看看 · '+e.title,'际遇']
 if(g.energy<=26)return ['先恢复精力','休息']
 if(state(g)?.hard)return ['给自己放个假','周期休养']
 const list=choices(g).filter(x=>!['休息','家学'].includes(x[1])&&x[0]!==g.log.at(-1)?.act)
 return list[(g.plan.used+g.me.id)%list.length]||['休息一会儿','休息']
}
