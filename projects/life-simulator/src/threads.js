// Choices are derived from the save, never from a player-supplied outcome.
// A page stays on the protagonist, including when the player follows a new generation.
import {rich} from './background.js'
import {age,find,known,label,cap,price,date} from './game.js'
import {carer,call,parentList,choices,identity} from './story.js'
import {ordinal,state} from './private.js'
import {left} from './month.js'
import {current} from './moments.js'

export const pages=g=>g.me.pages||[]
const done=(g,code)=>pages(g).find(b=>b.code===code&&b.end)
const alive=p=>p?.known&&!p.dead&&!p.block
const option=(label,result,effect='心情',p=null,item='')=>({label,result,effect,id:p?.id??null,item})
const scene=(prompt,...options)=>({prompt,options})
const first=(g,code)=>done(g,code)?.steps[0].pick
const keepsake=(g,code)=>done(g,code)?.item
const carried=(g,code)=>!!keepsake(g,code)&&g.items.some(o=>!o.out&&o.originPage===code&&o.author===g.me.id)
function setting(g,page){
 const a=age(g),s=g.env,h=carer(g),show=!g.hidden.includes('身世')&&!g.home.successor
 const parents=parentList(g).filter(alive)
 const parent=page?.parent?find(g,page.parent):(parents.find(o=>o!==h&&o.role==='父亲')||parents.find(o=>o!==h)||parents[0])
 const peer=page?.peer?find(g,page.peer):known(g).filter(p=>alive(p)&&!p.kin&&!p.caregiver&&!p.professional&&age(g,p)>=5&&Math.abs(age(g,p)-a)<(a>=18?8:3)).sort((x,y)=>y.memory.length-x.memory.length||y.close-x.close)[0]
 const carerNow=page?.helper?find(g,page.helper):h
 const kept=carried(g,'knock'),origin=first(g,'knock')
 const familiar=kept&&origin===0?'那两声一轻一重的敲击':kept&&origin===1?'那张边角卷起的纸':kept?'那段总在最后停住的曲子':'门框上的两声轻响'
 return {a,s,show,helper:carerNow,hn:call(g,carerNow),parent,pn:call(g,parent),peer,fn:peer?label(g,peer):'',familiar,kept}
}
const chapters=[
 {code:'knock',title:'一轻，一重',when:({a})=>a<2,cast:['helper'],write(g,c,i,x,y){
  let {s,helper:h}=c
  if(i===0)return scene((h&&s.indirect?'两种脚步声在门外换了位置。有人在翻纸，笔尖落下去，笃，笃。':'身边有两下轻响。笃，笃。')+'一次轻，一次重。等我睁开眼，声音又停了。',
    option('也拍两下','手背碰到了床沿。第一下很轻，第二下几乎听不见。有人俯下身，试探着用指节把刚才的声音重复了一遍。这回，那只手悬在半空，像在等我。','感知',h),
    option('去够翻动的纸角','那片白一下子挪近了。我的手指还不会好好张开，只在纸上攥出一小道折痕。有人笑了一声，把折起的那一角又沿着指印压了压。','好奇',h),
    option('贴近有声音的那一边','脸颊底下传来一阵震动。刚才的两下轻响变成了有人哼出来的调子，最后一个音拖得很长，很轻。我把脸朝那一侧又偏了一点。','安心',h))
  if(i===1)return scene(['有人学会了等。每次在我身边敲完那两下，就把手伸过来，等我的手落下去。','纸角上那一道褶子还在。捏一捏，会发出一小声脆响。','一到那首小调快要结束的时候，声音就突然停下。这次也一样。'][x]+'今天，门口多了一个不熟悉的声音。',
    option('朝新声音转头','我转得很慢，门边那个人却比我还慢。过了好一会儿，一根手指才小心地探过来，停在我掌心里。','好奇',c.parent||h),
    option('抓住熟悉的衣袖','抓在手里的布动了一下，随即停住。有人放下了手边的东西，换了一边手抱我。另一道声音在不远处低低地响。','依恋',h),
    option('等一等，再出声','四周都安静下来了。我试着发出一声很短的「啊」。门口那个人也跟着「啊」了一声，尾音有点颤。','感知',h))
  const relic=['记着两下敲击的纸条','折了一角的旧纸','写着半首摇篮曲的纸片'][x]
  return scene(['上次那根手指又来了。这回它先轻轻碰了碰我的手背。','这次我一醒，鼻尖就蹭到了熟悉的袖口。','我才刚出声，门边就有人应了。'][y]+['笃，笃。','手边传来纸角被捏响的声音。','耳边那支曲子又停在了最后一个音。'][x],
   option('把手搭上去','我一动，那边就跟着动。第二次，我故意慢了一点。那边居然也慢了一点。我又动了一次，听见有人很轻地笑起来。','依恋',h,relic),
   option('试一个新动静','我把脚往上一蹬，又踢了一次。身边的人一下子没跟上。过了一阵，熟悉的节奏里多了两下乱七八糟的声音。','好奇',h,relic),
   option('在熟悉的声音里睡去','眼皮慢慢合起来。头顶传来笔尖划过纸面的沙沙声，停了一下，纸页被轻轻折好，塞进一个很近的地方。','休息',h,relic))
 }},
 {code:'chair',title:'多摆的一张椅子',when:({a})=>a>=2&&a<6,cast:['helper'],write(g,c,i,x,y){
  const h=c.helper,n=c.hn
  if(!i)return scene((c.kept?'我又听见了'+c.familiar+'。':'有人在门边停下。')+'桌上摆着两只小碗，椅子却有三张。'+(c.s.busy&&c.parent?'大人说今天可能有人回来，没说几点。':'我得给这张空椅子找个主人。'),
   option('把小椅子推到门口','椅子腿绊住了门槛。我使劲推了两回，还是从另一边绕过去，拉着它往前走。现在我只要一抬头就能看见门开。','好奇',h),
   option(h?'拉住'+n+'一起坐':'把喜欢的玩具放上去','我把自己的小碗往中间推了一点，留出一块刚刚好的地方。有人问我还要不要等，我摇摇头，先吃了一口。','依恋',h),
   option('给椅子画一张脸','圆圆的眼睛，一边高一边低。我把纸贴到椅背上，自己先笑起来。现在它看上去也饿得不得了。','创造'))
  if(i===1)return scene(['门口的椅子不见了。地上只留了两条短短的印子。','第二天，椅子边多了一双小筷子，摆得歪歪扭扭。','椅背上的脸旁边多了一只圆耳朵。有人趁我睡着偷偷画了一笔。'][x],
   option('循着痕迹找过去','我蹲下去找，连桌底都钻了一遍。最后在桌脚边摸到一支短短的笔，笔杆上还绕着一小条红线。','感知'),
   option('拉人一起看','我把这件事从头讲起，讲到最要紧的地方说不清，只好拉着旁边的手，把人领到椅子跟前。','依恋',h),
   option('趴在旁边等','趴了一会儿，我把脸换了个方向。地面上的亮斑往前挪了一小截，一双脚尖终于出现在眼前。','休息'))
  return scene(['那支笔被认出来了。','刚刚听我说话的人悄悄笑了。','那双鞋在我面前停下。'][y]+'有人递给我一张小纸片，说可以写一个名字，贴在椅背上。',
   option(h?'写'+n+'的名字':'画上玩具的样子','我把纸片按在椅背上，高高兴兴地拍了两下。吃饭的时候，我总忍不住往那边瞟。','依恋',h,'手绘座位牌'),
   option('写我自己的名字','我先描了最熟悉的那一笔，后面几笔就歪出了格子。我把纸贴得很低，正好和自己的眼睛一样高。','创造',null,'歪歪扭扭的姓名牌'),
   option('先空着，谁来谁坐','我把纸片翻到背面，留下一块白。等有客人进门，我就跑过去，认真地把椅子往外拉一点。','心情',null,'空白座位牌'))
 }},
 {code:'door',title:'六点以前',cast:['helper','parent'],when:({a,s,show,parent,helper})=>a>=6&&a<18&&show&&s.busy&&alive(parent)&&alive(helper)&&helper!==parent,write(g,c,i,x,y){
  let {parent:p,helper:h,pn,hn}=c,seat=keepsake(g,'chair')
  if(!i)return scene((seat&&carried(g,'chair')?'我从旧盒子里翻出「'+seat+'」，压在通知单的一角。':'')+'下个月有一场小小的展演。每个人只有一张入场券。'+hn+'已经把那天下午空了出来，'+pn+'却突然托人来问，还有没有座位。', 
   option('把票留给'+pn,'我把入场券夹进要送走的信封。'+hn+'看着我把封口压平，问要不要在上面写清楚散场时间。我说，写开场时间就够了。','期待',p),
   option('把票递给'+hn,'「你真的要给我？」听见这句话，我反倒愣了一下。上次发烧半夜去找水喝，也是这双手替我扶住了杯底。我把票往前又推了一点。','依恋',h),
   option('去问能不能帮忙布场','我把通知翻到背面，发现还有一行很小的字，布场的人提前半小时进场。我把自己的名字写进了帮忙的名单。','学识'))
  if(i===1)return scene(['信封送了回来。票收下了，封口处添了四个字，「尽量赶到」。','那张票被仔细收进了交接本。第二天，'+pn+'又托人来问，能不能换个办法。','负责布场的人同意我领一位帮手。两个人都在等我的答复。'][x]+'六点一到，门就要关了。',
   option('约好在门口等到六点','我把「六点」写得比别的字都大，托人送出去。回到房里才想起，我还没问过，要是六点以后才到呢。','期待',p),
   option('让'+hn+'陪我先进去','我请'+hn+'那天陪我早一点出门。说完就把排练用的纸交过去，试着背了一遍。中间有一处磕巴了三次，那双手始终没把纸翻回去。','依恋',h),
   option('把想说的话写进开场白','我把第一句改成了「谢谢今天到这里的人」。试着念出来的时候，我忍住了往最后一排看的冲动。','创造'))
  const came=x===0&&y===0&&((g.home.met||0)>0||p.close>=24)
  const door=came?pn+'站在门边，手里是那张被折过两次的票。':x===1?hn+'坐在我一眼就能看见的地方。散场时，'+pn+'才从门口探进头来。':x===2?'我在门外认出了两道熟悉的身影。一个来帮忙，一个刚刚赶到。':hn+'已经在等我。'+pn+'迟到了，手里还捏着没来得及交出去的票。'
  return scene(['六点整，我听见门闩落下的声音。散场后，我又在门边停了一会儿。','我和'+hn+'提前到了。上次排练总卡住的那句，这回一口气就讲完了。','我把那句开场白一字不差地念完了。'][y]+door,
   option('请'+pn+'再听我讲一遍','我把人领到安静的角落。没有旁人，也没有掌声，这一遍我讲得格外慢。'+pn+'听完以后问起其中一句。我没料到，原来真的有人在听。','见面',p,'写着六点的入场券'),
   option('和'+hn+'一起走回去','我没有马上追上去，只问身边的人，刚才哪一句讲得最好。'+hn+'学着我的样子说了开头两个字，我就忍不住笑了。','依恋',h,'展演那天的节目单'),
   option('告诉'+pn+'，我不想再猜了','「下次来不了，提前告诉我，好吗？」话说得比想象中轻。'+pn+'把那张纸收好，低声重复了一遍「提前告诉你」。','约定',p,'写下约定的纸'))
 }},
 {code:'letter',title:'没有寄出的回信',cast:['parent'],when:({a,show,parent,s})=>a>=18&&show&&alive(parent)&&(s.busy||s.marriage==='家族联姻'),write(g,c,i,x,y){
  const p=c.parent,n=c.pn,back=done(g,'door'),end=back?.steps[2].pick
  const old=back?['那年散场，我把整段开场白单独给'+n+'讲了一遍。','那次展演散场，我跟照顾我的人先走了。','我那时说过，来不了就早点告诉我。','当年我们三个人挤在台阶上，把一张小小的座位牌传了好几遍。'][end]:c.s.indirect?'小时候的交接本上，连我几点睡着都记得清楚。':'整理旧物时，翻到一叠没有落款的信。'
  if(!i)return scene(old+'今天，'+n+'递来一个信封。'+(back?'封面只写着「六点以前」。':'纸张的边缘已经发脆。')+'「有些话当时没机会说。」',
   option('坐下来一起拆','胶水已经干透，我用指甲轻轻一挑就开了。'+n+'把椅子往我这边挪了一点，指着被划掉的第一行，说那是改过最多次的一句。','见面',p),
   option('先问为什么是今天','「因为今天你有权决定要不要听。」对方说得很慢。我低头看了眼信封，忽然发现上面还压着旧日历撕下的一页。','约定',p),
   option('带回去，自己看','我把信放进包的内层，在街角走过两个来回才回去。入夜以后，我关上门，把里面几页薄薄的纸按日期排开。','感知'))
  if(i===1)return scene(['有一句话被划掉三遍，我终于认出了最后两个字。','日历背面写着那年两个人各自的行程，几乎没有一天重合。','最底下那页的字迹和上面的完全不同。'][x]+(g.home.reason?'两家的名字并排写在纸上，后面跟着一串早已商定的日期。':'我出生那天旁边，有人画了一颗很小的星。'),
   option('追问当年的安排',g.home.reason?'「那桩婚事是两家人谈好的。」'+n+'没有再绕开这个话题。那张纸的下半截，连婚礼安排都已经写好。':'信上写着第一次抱我时发生的小意外。我问起那一天，才发现同一件事还能有这么多种讲法。','身世',p),
   option('只谈我记得的事','我把小时候一件总也想不明白的小事说了出来。这回，对方没急着解释，在纸的另一面把我说的那几句记了下来。','见面',p),
   option('把这页纸重新折好','信封变得很鼓。我把几张纸拿出来，顺着原来的折痕重新叠过。里面还有些没有回答的问题，我决定先让它们留在那里。','休息'))
  return scene(['我终于知道了上一辈人的一部分故事。','对方把我的那几句话重新抄了一份，放在信旁边。','那只信封一直留在最容易拿到的抽屉里。'][y]+n+'约我吃一顿饭，问我想把时间定在几点。',
   option('六点，过时不等','我把时间写得很清楚。那天五点五十七分，门口传来两下敲击。我看了眼钟，把给第二个人准备的碗筷摆了出来。','见面',p,'六点的饭局'),
   option('写封回信就好','第一稿写得很长。真正寄出去的那一封只有几句话，末尾留了个地址。下一次，由我来决定什么时候拆信。','约定',p,'一封回信的底稿'),
   option('这回我想自己过','我说了声谢谢，把那晚空了出来。六点时我给自己盛了一碗热汤，坐在最喜欢的位置，慢慢吃完。','安心',null,'一页留白的日历'))
 }},
 {code:'paper',title:'一条只属于我的路',cast:[],when:({a})=>a>=6,write(g,c,i,x,y){
  const s=c.s,here=s.places[0],far=s.places[4],site=s.places[2],card=carried(g,'knock')?keepsake(g,'knock'):null
  if(!i)return scene((card?'找纸的时候，手先碰到了那张「'+card+'」。':'')+g.c.town+'要收一批手画的地图。所有人拿到的纸都一样大，题目却很奇怪，「假如有一天离开这里，你最怕忘记哪段路？」',
   option('从'+here+'的门口开始','我先画下每天进出都要经过的那道门，画到第三次才觉得像。门前那块颜色深一点的地面，也被我小心地描了上去。','感知'),
   option('从'+far+'往回画','平常走得最熟的那段路，倒着画居然要想很久。我找出自己拐错的那一步，在旁边添了一个小小的岔口。','学识'),
   option('用声音代替路名','我在第一处路口写下「'+s.sound+'」。没写几笔，纸上就挤满了字，真正的路倒只剩细细的一条。','创造'))
  if(i===1)return scene(['门画得太大，留给远处街巷的地方只剩一小半。','图上凭空多了一道小岔口，沿着它走就会回到原地。','有人问我，闭上眼睛，真能照着这张地图走回去吗？'][x]+'在'+far+'，我遇到一个也拿着同样纸张的人。', 
   option('把两张地图拼起来','两张纸的边缘正好搭在一起。明明画的是同一块地方，对方记得一扇小窗，我只记得窗下遮雨的檐。我们各自在纸上补了两笔。','名声'),
   option('亲自走一遍','我把纸折成掌心大小，每走几步就拿出来看一眼。有处地方，记忆里明明有个转弯，走过去才发现那只是地上颜色深浅不同。','远足'),
   option('给以后留一个空白','我擦掉最不确定的部分，没擦干净的线条淡淡地留在纸上。把它举到亮处，那一块像是藏着另一座小小的城。','创造'))
  return scene(['两张纸搭在一起的地方有一条细缝。','沿途留下的折痕，把纸分成了好几个小方格。','空白里隐约看得见我擦过的痕迹。'][y]+'征集的人要来收件了，还缺一个名字。',
   option('署自己的名字','我把名字写在右下角。过了几天，有人照着图找到了我说的地方。收到那张回条时，我才敢相信，原来真的有人顺着我画的路走过一遍。','名声',null,'署了名的地图副本'),
   option('留给下一位过路人','我在背面写上「走到这里的人，请再添上一笔」。把纸交出去以前，我特意看了一眼最初的起点。','心情',null,'手绘路线的草稿'),
   option('收在自己身边','我在背面写下今天的日期，沿着折痕把纸收好。或许等我再把它摊开，路有了新名字，'+site+'也早变了模样。','感知',null,'折好的旧地图'))
 }},
 {code:'scent',title:'公开栏的第三行',cast:[],when:({a,s},g)=>s.abo&&a>=s.marker&&!!g.me.abo?.kind,write(g,c,i,x,y){
  const s=c.s,kind=identity(g),label=s.system==='分型管理'?'分型登记处':s.system==='家族主导'?'家族事务处':'办事处'
  if(!i)return scene(label+'寄来一份表样。姓名、第一性别和第二性别「'+kind+'」都已印好。纸的第三行却多出了一栏「气味特征」，旁边写着「供公开展示」。签名处还空着。', 
   option('要求看清展示范围','柜台后面的人翻了半天，才找出一张去年的样表。普通名册上没有这一栏。问题出在一张额外的展板上。','制度'),
   option('把第三行折到背面','我沿着表格边缘慢慢折好。原本挤在一起的两栏信息被分开，留下能看清的那一面。递过去时，对方停了一会儿。','创造'),
   option('听听排在后面的人怎么说','有人觉得填起来方便，也有人说自己只想办完手上的事就走。我把大家问得最多的那句话抄在手心里。','名声'))
  if(i===1)return scene(['去年的表样上，右下角有一行我刚才没看见的小字。','那张折起来的纸被当成例子，带到了讨论会上。','有人也记住了那个问题，特意等在门口。'][x]+'工作人员说，这周正好要重新设计表格，问我有什么主意。',
   option('把公开资料和检测报告分开','我找来两张不同颜色的纸，把所有人能看到的内容写在第一张上。第二张只留了两个空格，写明谁能查阅、什么时候失效。','制度'),
   option('替第一次来的人写一份说明','我删掉了那几句绕口的话，把自己第一次来这里时最想问的三个问题写在了最前面。','学识'),
   option('先处理自己的资料','我收回那份不清楚用途的表格，只核对了公开名册上的内容。对方在回执上盖了章，当着我的面划去了空白栏。','安心'))
  return scene(['下次经过，柜台上多了两叠不同颜色的纸。','门边贴着一份只有三个问题的说明。','几天后，回执连着一页新的表样送到手里。'][y]+'我翻到第三行。那里现在写着「详细报告，另行授权」。',
   option('把这件事讲给后来的人','我把当时差点漏掉的那行小字指给一个新人看。对方先看看我，又看看表，向旁边的人挪了一点，给下一个人也留出了看清楚的位置。','名声',null,'一份新版表样'),
   option('带回去仔细读完','我把新旧两份放在一起，逐条比过，用自己的话写了一份简短的对照。以后再遇到类似的事，我知道先问哪一句了。','制度',null,'制度对照笔记'),
   option('去安静的地方透气','我收好回执，从人少的那一侧离开。门口有风，吹得我手上那张薄纸簌簌作响。今天还剩下的时间，我想自己留着。','休息',null,'一张折起的回执'))
 }},
 {code:'friend',title:'借我一个下午',cast:['peer'],when:({a,peer})=>a>=6&&alive(peer),write(g,c,i,x,y){
  let p=c.peer,n=c.fn,site=c.s.places[4]
  if(i===0)return scene(n+'问我能不能借一个下午。「有件事我自己大概不会去做。你能陪我去一趟'+site+'吗？」'+(p.memory.some(o=>o.who===g.me.id)?'这还是我们认识以来，对方头一次这样开口。':'平时我们只点头打招呼。'),
   option('先听听是什么事','我把到嘴边的「好」先咽了回去。'+n+'松了口气，从口袋里掏出一张被折了很多次的纸，说要是我不想去也不要紧。','信任',p),
   option('和对方一起去','我走到旁边，故意把步子放慢了一些。走到半路，'+n+'几次想开口，最后只是把一张薄纸塞进我手里。','同行',p),
   option('今天没空，约个别的时间','我把自己空着的时间圈出来交过去。原以为这件事就这么算了，没想到第二天同一个地方，我收到了一张小纸条。','约定',p))
  if(i===1)return scene(['摊开那张旧纸，上面只写了短短几行字。','走到约好的地方，我才看清那页纸上写了什么。','纸条上是对方自己写的一小段话。'][x]+n+'想第一次在人前念自己的作品。'+(p.nature==='慢热'||p.nature==='寡言'?'还没念，耳朵就红透了。':'开头那句，念了三次都不满意。'),
   option('做第一个听众','我坐在正对面，等到最后一个字落下来才鼓掌。'+n+'说刚才念错了一处，我说没听出来。于是又有了第二遍。','信任',p),
   option('一人念一段','我们在纸的正中间划了一道线。换到我时，上一句的尾音还没完全落下，听起来像是同一个人说着两种不同的心事。','创造',p),
   option('一起改掉最生硬的那句','我没直接动笔，只问：「这句要是平常跟我说，会怎么说？」答案很短，写在原先那句话下面，连半行都没占满。','学识',p))
  return scene(['那天下午我坐过的位置，今天特地给我留着。','那条把文字分开的线还在。','那句改过的话，成了新的开头。'][y]+'散场以后，'+n+'问我下次还愿不愿意来。',
   option('约好下次再见','这回轮到我从口袋里找纸。两个人把时间写在同一张纸上，撕成两半，一人一张。走出好远，我才发现我们各拿了对方的字。','赴约',p,'半张约定'),
   option('下次想让对方听听我的','我把一直没给别人看过的那一页取出来，递过去以前犹豫了很久。'+n+'也没催，学我那天的样子，慢慢挪了张椅子等着。','创造',p,'两个人的手稿'),
   option('告诉对方已经能独自上场','「我会来看，但你自己也能做到了。」'+n+'听完，把那张纸沿着旧折痕叠好。这回，没有再把它捏得那么紧。','信任',p,'那天下午的朗读稿'))
 }},
 {code:'work',title:'少算的那一天',cast:[],when:({a})=>a>=18&&a<65,write(g,c,i,x,y){
  if(!i)return scene((g.work?'做'+g.work+'的同行':'一位曾经一起做事的人')+'拿来一份结算单。最后一栏比约好的多了一天的报酬，底下还有个名字被划了去。落款就在手边。',
   option('顺着日期查一遍','我把每个日期都圈出来，沿着格子往回数。多出来的那一天，刚好有人替了临时缺席的同事，只是没有留下签名。','学识'),
   option('请经手的人一起看','对方听完先去翻旧本子。我们一人报日期，一人对名字，没过多久就发现有一页的笔迹和前后都不太一样。','名声'),
   option('先把自己那份单独结清','我把能对上的那一部分先结清，多出来的一天请对方另外记在纸上。收好自己的钱，才听见门口有人在问同一份账。','工钱'))
  if(i===1)return scene(['日子对上了，还缺一个能证明当时情况的人。','换了笔迹的那一页，背后还有一张小小的签收条。','原来还有人一直在等那笔钱。'][x]+'一位临时来帮忙的人站在门口，问我能不能帮忙核实。',
   option('陪着把经过说清楚','等事情从头到尾说完，才知道对方已经为这件事跑了三趟。我把自己知道的那一段写清楚，签在下面。','名声'),
   option('把两份记录摊开对照','我用一张纸遮住无关的列，两份记录上的缺口就清楚地露了出来。对方第一次看懂了自己手里的那张单子。','学识'),
   option('指给对方经手人的位置','我画了条最容易找的路，又把要问的那一句写在旁边。对方道谢的时候，我才发现已经错过了原本打算离开的时间。','心情'))
  return scene(['几天后，我签过的那张纸送了回来。','两份记录的副本被钉在了一起。','沿着那条路找过去的人带回了消息。'][y]+'漏掉的一天终于补上了。经手人想再请我接一份有报酬的活。',
   option('接下这次委托','新单子摊在面前时，我第一件事就是把临时帮忙的人也列进去。忙到最后，所有名字后面都打上了勾，我才把该得的那一份收起来。','委托',null,'第一张独立核对的清单'),
   option('教会他们自己复核','我把那张纸折成能够遮住一列的宽度，演示了一次。再核下一张时，我只坐在旁边，看他们自己找出了问题。','学识',null,'一份复核笔记'),
   option('把时间留给自己','我婉拒了这次邀约。下楼的时候天还亮着，我头一次发现，原来在这个时候经过这条路，能看到远处屋顶的一小块反光。','休息',null,'一张结清的回执'))
 }},
 {code:'box',title:'有一格空着',cast:[],when:({a})=>a>=65,write(g,c,i,x,y){
  const old=pages(g).filter(o=>o.item&&carried(g,o.code)).at(-1)
  if(!i)return scene('整理旧物时，我找到一只分成九格的盒子。八格都有东西，偏偏正中间空着。'+(old?'手边那件「'+old.item+'」正好放得下。':'盒盖内侧有一块很浅的印子。'),
   option('把一件旧物放进去','我取来一块软布，把盒底擦干净。放下去的那一刻，那些原本想不起来的细节，连着屋里的光线一起回来了。','感知'),
   option('在盒底写上今天的日期','我先试着写了一个字。木头有纹理，笔尖走到一半，忽然拐进一道浅浅的沟里。于是我顺着它，把最后一笔拖得很长。','创造'),
   option('先去附近走一趟','我把盒子留在了桌上。这些年常走的路换了几处模样，有些东西得走到很近，才看得见原先的痕迹。','远足'))
  if(i===1)return scene(['旧物下面垫着一张纸。','墨迹干了以后，旁边还浮出了两个极小的字。','回到家，才想起当初买这只盒子的地方。'][x]+'我想把它的来历留给以后打开盒子的人。',
   option('从我第一次见到它讲起','我把开头改了又改，终于从一件很平常的小事写起。那天我刚好绕了远路，路过一家快要打烊的小铺。','创造'),
   option('把每一格画出来','一格一格往下画，纸渐渐不够用了。我把另一张纸接在下面，给每件东西都留下了比它本身更大的位置。','学识'),
   option('只留一句话','我把大段说明都搁在旁边，重新拿了一张纸。「你也可以在这里放一件自己的东西。」','心情'))
  return scene(['那篇旧事刚好写满一页。','九个小方格在纸上排得整整齐齐。','那句话在盒盖里安静地躺着。'][y]+'最后，还要决定把它放在哪里。',
   option('放到常坐的窗边','每到下午，我就能在盒盖上看见窗的影子。有时我会把它打开，重新挑一件喜欢的小东西看一会儿。','安心',null,'窗边的九格盒'),
   option('连同手记一起收好','我把盒子捆好，绳头打了一个很松的结。将来有人想打开它，用不着费多大的劲。','创造',null,'一盒旧日手记'),
   option('取出一件，继续用它','我从角落里取出一枚旧夹子，用它夹住了今天刚读到的那一页。盒子里又多了一格空位。','心情',null,'旧盒里的书夹'))
 }}
]

// Keep unfinished decisions across saves and months, but never ask a grown-up
// to perform a childhood scene or bring back a lost participant.
function present(g,b){
 const chapter=chapters.find(t=>t.code===b.code)
 if(!chapter||b.end||ordinal(g.t)-b.month>12)return false
 const c=setting(g,b)
 return chapter.when(c,g)&&chapter.cast.every(k=>!b[k]||alive(c[k]))&&(!b.parent||alive(c.parent))&&(!b.helper||alive(c.helper))
}
export function status(g,b){
 if(b.end)return '已收录'
 if(!present(g,b))return '留在那一年'
 return b.due>ordinal(g.t)?'下月续篇':'待选择'
}
export function read(g,only=null,peerId=null){
 if(g.me.dead||g.choice||!left(g))return null
 const recent=only?pages(g).find(p=>p.code===only):pages(g).at(-1),month=ordinal(g.t)
 let page=recent&&present(g,recent)?recent:null
 if(!page&&recent?.month===month||page?.due>month)return null
 const c=setting(g,page)
 if(only==='friend'&&!page&&peerId){const p=find(g,peerId)
  if(!alive(p)||p.kin||p.caregiver||p.professional||age(g,p)<5||Math.abs(age(g,p)-age(g))>=(age(g)>=18?8:3))return null
  c.peer=p;c.fn=label(g,p)
 }
 if(only==='friend'&&page&&peerId&&page.peer!==peerId)return null
 let chapter=chapters.find(v=>page?v.code===page.code:(!only||v.code===only)&&v.when(c,g)&&!pages(g).some(o=>o.code===v.code))
 if(!chapter)return null
 // The family receives priority in a busy household. In other worlds the
 // differentiation chapter is shown after the first school or home chapter.
 if(!only&&!page&&chapter.code==='paper'&&c.s.abo&&g.me.abo?.kind&&!pages(g).some(o=>o.code==='scent'))chapter=chapters.find(v=>v.code==='scent')
 if(!page){
  page={code:chapter.code,title:chapter.title,month,steps:[]}
  for(const name of chapter.cast)if(c[name])page[name]=c[name].id
  if(chapter.code==='knock'&&alive(c.parent))page.parent=c.parent.id
 }
 const n=page.steps.length,[x,y]=page.steps.map(z=>z.pick)
 const content=chapter.write(g,c,n,x,y)
 // Keepsakes belong to this person. A gifted or discarded object cannot be
 // produced during a later conversation, even when its memory survives.
 if(n===2){
  let linked
  if(page.code==='chair'&&carried(g,'knock')){
   const sign=['照着旧纸条敲两下','把纸角折成一样的形状','哼出那半首曲子'][first(g,'knock')]
   linked=option(sign,'我的名字还写不全，倒是这件事做得很熟。身边的人愣了一下，随即帮我把纸片贴好。「你这么小的时候就会了。」我伸手比了比，比出来的大小只够装下一颗糖。','依恋',c.helper,'画着暗号的座位牌')
  }
  if(page.code==='door'&&carried(g,'chair')){
   linked=option('拿出小时候的座位牌','我翻出那张「'+keepsake(g,'chair')+'」，把它搁在门口的台阶上。「这里有位置。」三个人紧挨着坐下来。有人认出了当年歪歪扭扭的笔画，伸手想替我把纸角压平。我把手放了上去。','见面',c.parent,'两次用过的座位牌')
  }
  if(page.code==='letter'&&carried(g,'door')&&done(g,'door').parent===c.parent.id){
   const token=keepsake(g,'door')
   linked=option('把「'+token+'」放到桌上','我特意没有解释。'+c.pn+'用指腹碰了碰那张纸，过了好一会儿，才说「六点」。我笑了一下，原来记得那天的不止我。我们把两张纸放在一起，这回谁也没有先起身。','见面',c.parent,'一起收好的两张纸')
  }
  if(page.code==='friend'&&carried(g,'paper')){
   linked=option('邀对方走一遍我画的路','那张地图展开的时候，纸的折痕已经很深。'+c.fn+'指着一个不起眼的地方，问我为什么画了好几遍。我们约好，下一次就从那里开始走。','赴约',c.peer,'两个人的路线图')
  }
  if(linked)content.options.push({...linked,echo:true})
 }
 return {...content,page,stage:n,key:chapter.code+'/'+n+'/'+g.me.id+'/'+g.t}
}
export function action(v,j){
 const o=v.options[j]
 return {type:'故事选择',val:j,act:o.label,id:o.id,key:v.key}
}
export function resolve(g,a,H){
 const v=read(g,a.chapter,a.peerId),o=v?.options[a.val]
 if(!v||!Number.isInteger(a.val)||!o||a.key!==v.key||o.label!==a.act||o.id!==a.id)throw Error('故事已经有了变化，请重新选择。')
 const b=v.page,p=find(g,o.id),m=ordinal(g.t)
 if(p){H.bond(['信任','依恋','见面','同行','赴约'].includes(o.effect)?5:2);H.fx.push(label(g,p)+' · 共同记忆');p.past.push(date(g.t)+'，'+b.title+' · '+o.label+'。')}
 const {mod,develop,fx}=H
 if(o.echo)fx.push('往事有了回音')
 if(o.echo&&b.code==='door'&&b.helper){const q=find(g,b.helper);q.memory.push({t:g.t,act:o.label,who:g.me.id});q.close=cap(q.close+4)}
 switch(o.effect){
  case '制度':g.me.abo.knowledge=cap(g.me.abo.knowledge+6);mod('skill',2);fx.push('制度知识提升');break
  case '好奇':case '感知':case '创造':develop(g,o.effect==='创造'?5:4,.8);mod('mood',3);break
  case '远足':case '同行':g.loc=4;mod('hp',2);mod('energy',-4);fx.push('抵达'+g.env.places[4]);break
  case '学识':mod('skill',4);mod('energy',-4);break
  case '工钱':case '委托':H.money(price(g,o.effect==='工钱'?72:175));mod('energy',-12);break
  case '名声':g.rep=cap(g.rep+3,-100,100);fx.push('名声 +3');break
  case '赴约':{let t=g.t+32*1440;while(g.calendar.some(e=>e.t===t))t+=60;g.calendar.push({text:'和'+label(g,p)+'约好的下一次见面',t});fx.push('已约在'+date(t));break}
  case '见面':g.home.met++;g.home.records.push({t:g.t,text:o.result});mod('mood',4);break
  case '身世':if(g.home.reason){g.home.seen=true;fx.push('了解父母的往事')}g.home.records.push({t:g.t,text:o.result});mod('skill',2);break
  case '约定':if(p){p.trust=cap(p.trust+3);p.mind='我答应过的事，得记得给个准信。'}mod('mood',2);break
  case '依恋':if(p===carer(g))g.home.care++;mod('mood',6);break
  case '休息':case '安心':mod('energy',22);mod('mood',5);break
  default:mod('mood',5)
 }
 if(!v.stage)(g.me.pages??=[]).push(b)
 b.month=m;b.steps.push({pick:a.val,t:g.t,label:o.label,log:g.log.length})
 if(v.stage===1){b.due=m+1;fx.push('下月续篇 · '+b.title)}
 if(v.stage===2){
  b.end=g.t;b.item=o.item
  if(o.item)g.items.push({id:g.next++,name:o.item,type:'纪念',place:'书架',originPage:b.code,author:g.me.id,from:b.title+' · '+date(g.t)})
  fx.push('故事簿 · '+b.title)
  if(o.item)fx.push('收下「'+o.item+'」')
 }
 return v.prompt+'\n\n'+o.result
}

// These are real simulator actions. Only selection is delegated to the UI.
export function daily(g){
 const a=age(g),list=choices(g).slice()
 const add=(name,type,id,val)=>{if(!list.some(o=>o[1]===type))list.push([name,type,id,val])}
 add(a<2?'听听身边的声音':'留意周围的动静','观察')
 add(a<2?'安静地吃饱':'好好吃一顿','吃饭')
 add(a<2?'抓住身边的衣角':a<12?'玩一会儿':'给自己一点闲暇','玩耍')
 add('歇一会儿','休息')
 if(a>=2){
  add(a<5?'活动手脚':'出门走一走','运动')
  add('认识一个新朋友','结识')
  if(g.loc!==0)add('回到'+g.env.places[0],'出行',null,0)
  else add('到'+g.env.places[4]+'转转','出行',null,4)
 }
 if(a>=5){
  add('读一会儿书','学习');add('试着创作','创作');add('参加'+g.env.exam,'考试')
  add(g.env.action,'研习')
  if(g.env.abo){add('看看制度手册','制度课');if(g.me.abo?.profile)add('调节气息','气息训练',null,'调节')}
 }
 if(a>=18)add(g.work?'去做'+g.work+'的工作':'找份临时差事','工作')
 if(state(g)?.hard)list.unshift(['居家休养','周期休养'])
 return list.filter(([name,type,id])=>name&&(!id||alive(find(g,id)))&&!(g.energy<8&&['运动','学习','考试','工作','气息训练','研习','家学','创作'].includes(type))&&!(type==='家学'&&rich(g.env.level)&&g.cash<price(g,50)))
}
export function guide(g){
 const v=read(g),e=current(g),b=pages(g).at(-1)
 if(g.me.dead)return null
 if(g.choice)return {type:'节点',title:g.choice.title,prompt:g.choice.text,buttons:g.choice.answers.map((act,j)=>({type:'回应',val:j,act}))}
 if(!left(g))return {type:'月末',title:'本月的安排已完成',prompt:'处理完眼前的事，就可以翻到下个月。',buttons:[]}
 const waiting=b&&status(g,b)==='下月续篇'
 if(e&&!e.later&&(e.romance||!v||e.follow&&v.stage===0)){
  const picks=e.options.map(([act],val)=>({type:'际遇',month:e.month,id:e.id,val,act}))
  return {type:e.romance?'心意':e.follow?'上月后续':'本月际遇',title:e.title,prompt:e.text,buttons:[...picks,{type:'稍后处理',act:'本月稍后再看',month:e.month,id:e.id}]}
 }
 if(v)return {type:'主线',title:v.page.title,stage:v.stage,echo:v.options.findIndex(o=>o.echo),prompt:v.prompt,buttons:v.options.map((o,j)=>action(v,j))}
 const list=daily(g),last=g.log.at(-1)?.act,care=state(g)?.hard
 const focus=care?'周期休养':g.energy<28?'休息':null
 const score=o=>(o[1]===focus?9:o[0]===last?-1:0)
 const offset=(g.plan.used+ordinal(g.t)+g.seed+g.log.length)%list.length
 const picks=[...list.slice(offset),...list.slice(0,offset)].sort((a,b)=>score(b)-score(a)).slice(0,3)
 let prompt=age(g)<2?'身边的声音渐渐轻了。我的手在毯子里动了一下。':care?'今天对周遭的气味格外敏感。要把时间留给自己，还是照常出门？':g.energy<28?'身体有些疲惫，剩下的时间可以安排得松一点。':g.env.detail
 // Ordinary turns also offer a concrete continuation of the last activity.
 const prev=g.ops.at(-1),a=age(g),h=carer(g),s=g.env
 if(!focus&&!waiting){
  const slot=(ordinal(g.t)+g.plan.used+g.seed)%4
  if(a<2){
   prompt=[h?'我认得抱着我的那双手。它停了一下，像在等我先动。':'有人轻轻弯下腰，挡住了头顶的光。','一小块亮斑从墙上落到手边。我伸出手，光就跑到指尖上。',s.indirect?'门边又传来一阵翻纸声。笔尖响一下，熟悉的脚步就近一点。':'手边有一块柔软的布，一角轻轻蹭着我的脸。','我刚睡醒，眼睛还睁不太开。远处有两个人在小声说着话。'][slot]
  }else{
   const near=prev?.type==='结识'?known(g).find(o=>alive(o)&&o.memory.at(-1)?.t===g.log.at(-1).start&&o.memory.at(-1)?.who===g.me.id):null
   const lead=(type,text)=>{const item=list.find(o=>o[1]===type);if(item){prompt=text;picks.splice(0,picks.length,item,...picks.filter(o=>o!==item).slice(0,2))}}
   if(near){
    prompt=label(g,near)+'往前走了几步，回过头又朝我看了一眼。还有时间多聊几句。'
    picks.unshift(['和'+label(g,near)+'再聊一会儿','相处',near.id]);picks.pop()
   }else if(prev?.type==='出行')lead('观察','到了'+s.places[g.loc]+'，四周的动静和我出门前想的有点不一样。')
   else if(prev?.type==='学习')lead('考试','刚才记下的东西，合上书还能记得多少？我把手边的纸翻到了空白的一面。')
   else if(prev?.type==='考试')lead('学习','上一次的成绩是 '+g.me.score+' 分。我还记得当时犹豫最久的是哪一题。')
   else if(prev?.type==='工作'||prev?.type==='运动')lead('吃饭','忙完手边的事，我才想起自己还没好好坐下来吃顿饭。')
   else if(prev?.type==='约见'&&a<18&&h)lead('依偎',call(g,h)+'一直在我身边等着，没有催我说刚才发生了什么。')
   else if(prev?.type==='休息')lead('出行','精神好了些。'+s.places[g.loc]+'外面传来一阵动静，我忽然想换个地方待一会儿。')
   else prompt=[s.detail,'我在'+s.places[g.loc]+'停了一会儿。离这个月结束还有一点时间。',a<6?'我蹲下来拨弄鞋尖，手指沾了一点灰。再抬头的时候，四周已经热闹起来。':'从'+s.places[g.loc]+'往外望，隐约听见'+s.sound+'。',g.plan.used?'今天还剩一点空闲，下一件事由我来选。':'我给这个月的第一段日子留了点空闲。'][slot]
  }
 }
 if(waiting)prompt='「'+b.title+'」下月会有回音。这段时间，还可以做点别的。'
 return {type:'日常',title:g.env.places[g.loc],prompt,buttons:picks.map(([act,type,id,val])=>({act,type,...id!=null?{id}:{},...val!=null?{val}:{}}))}
}
