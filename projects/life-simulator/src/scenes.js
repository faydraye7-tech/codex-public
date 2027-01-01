import {age,find,label,cap} from './game.js'
import * as R from './threads.js'
import * as E from './moments.js'
import * as L from './path.js'
import * as Together from './together.js'
import {draw} from './abo.js'
import {left} from './month.js'

export const frequencies=['关闭','较少','适中','较多']
export const frequency=g=>g.c.encounters===false?0:g.c.frequency??2
const social=['约见','通信','相处','照护','邀约','依偎','询问','匹配检测','互助']
const excludes=['故事选择','际遇','接受邀约','私人时光','亲密','收养','生育','周期休养','求学中止','辞职','自由行动']
const maps=[
 ['抽屉里的旧物','我拉开抽屉，发现夹层里还有一张泛黄的纸。','试着拼出上面的字','学识','按原样收好','心情'],
 ['拐角的声音','几个陌生人围在街角，给临时搭起的小戏台让出一块地方。','留步看一会儿','心情','帮忙搬凳子','名声'],
 ['临时搭档','有人在门口举着两份材料，问我愿不愿意和大家一起试试新课。','接下材料','学识','先在旁边看','心情'],
 ['书页间的地图','摊开的书里掉出一幅手绘地图。沿着折痕看，路线正好从窗外开始。','照着描一遍','实践','交还给管理员','名声'],
 ['风筝落下来','线轴顺着斜坡一路滚到脚边，有个孩子着急地跟在后头。','帮忙收好风筝线','实践','招呼失主过来','心情'],
 ['柜台上的样品','摊主拿出两件还没上架的样品，想听听来往客人的意见。','说说使用感受','名声','看看制作过程','实践'],
 ['一排空座位','走廊尽头的小讲座快开始了，里面还留着几个空位。','坐下来听听','学识','找个安静角落','休息'],
 ['临时缺人','一位熟手正在收拾器材，问有没有人愿意一起把它们分好。','搭把手','实践','问问器材的用途','学识']
]
function extra(g,a,p){
 const k=a.type,s=L.campus(g),j=L.job(g),kid=age(g)<6
 if(age(g)<2)return null
 if(k==='走访'||k==='赴会'){
  const guest=g.people.filter(q=>q.venue&&q.venue===g.me.spot&&q.known&&!q.dead).at(-1)
  if(guest)return [k==='走访'?'临走时的邀请':'活动结束之后',guest.name+'叫住了我，问下次是否愿意再来'+guest.venue+'。这回还有几个同样喜欢'+L.profile(g,guest).interest+'的朋友也想参加。','约个时间','相约','先交换各自的心得','关系',guest.id]
 }
 if(g.env.abo&&['课程','出行','履职','气息训练'].includes(k)&&age(g)>=13&&g.me.abo?.kind&&draw(g.seed,g.t,614)<.32){
  if(g.env.system==='分型管理')return ['一张补充表','登记员把分化档案的授权页递给我，角落里还有一行可以拒绝的说明。','只填写必需项目','学识','申请单独说明','实践']
  if(g.env.system==='家族主导')return ['名单上的名字','饭桌上又有人拿着分化名册讨论我的前途。我听见了一个自己从未考虑过的职业。','问清入行条件','学识','谈谈自己的打算','心情']
  return ['走廊里的气味','有人说这段走廊里几种气味叠在一起，闻久了不舒服。公共空间的意见簿就挂在门口。','提议增加通风','名声','帮忙寻找安静区域','实践']
 }
 if(k==='申请留学'&&g.me.edu.offer){
  const dest=L.schools(g).find(s=>s.id===a.val)
  return ['录取函的背面','从'+dest.name+'寄来的信封里还有一张迎新单。两场活动恰好排在同一时间，一场是语言交换，另一场教新生自己安排第一周的生活。','练习当地口语','外语','参加生活工坊','实践']
 }
 if(k==='留学归来')return ['带回来的笔记','班里有人也在考虑出国读书，问我愿不愿意讲一讲在外面的日子。','分享申请经验','名声','整理外语笔记','外语']
 if(k==='语言学习'&&!s)return ['合上词典之后','语言角里只剩两把空椅子。有人冲我招手，问我愿不愿意用刚学的语言打个招呼。','试试聊上两句','外语','先坐下旁听','学识']
 if(social.includes(k)&&p?.known&&!p.dead&&!p.block){
  const n=label(g,p)
  if(p.routine?.news&&!kid&&p.trust>=50&&p.routine.updated+60*1440>g.t)return [n+'的近况',n+'提起最近的变化。'+p.routine.news+'说到一半，又问我最近是不是也有了一些新打算。','坐下来慢慢听','关系','约个时间再细聊','相约',p.id]
  if(k==='互助'&&p.circle)return [n+'的提议',n+'把手里的东西收好，又问我下回要不要带上其他人。「只咱们两个也行，想得慢一点也没事。」','约好下次一起','相约','邀请更多人','名声',p.id]
  if(L.eligible(g,p)&&L.heart(g,p).dates>0&&k==='邀约'&&p.memory.at(-1)?.t===g.log.at(-1)?.t)return [n+'的回信','分别前，'+n+'给我看了一张空白的日历。「下次换我安排，怎么样？」','留出一个下午','相约','等有空再联系','心情',p.id]
  return ['多留一会儿',n+(kid?'把小凳子拉到我身边，歪着头等我。':'看了看时间，走了两步又停下来。「还有件小事，能再听我说几句吗？」'),kid?'坐近一点':'留下来听','关系',kid?'自己玩一会儿':'笑着道别','心情',p.id]
 }
 if(s&&['入学','课程','备考','结交','语言学习'].includes(k)&&a.val!=='职场'){
  if(kid)return ['轮到我了','大家围坐起来传一只布偶。轮到我时，布偶的一只耳朵翻了过来。','把耳朵理好','实践','学小兔子跳','心情']
  if(s.country)return ['两种说法','抵达'+s.country+'后，我第一次在小组里遇到一句怎么也翻不好的话。组员把笔递给我。','用外语试着解释','外语','换成一张图','实践']
  return [s.name+'的展台','老师想把「'+s.course+'」的成果摆进展厅。现在还差一位讲解员和一位布展的人。','试做讲解员','名声','留下来布展','实践']
 }
 if(j&&['应聘','工作','履职'].includes(k))return ['下班前的十分钟','同事想知道我做「'+j.tasks[0]+'」有什么诀窍。窗外天色渐暗，明天的准备也还没做完。','一起写份交接笔记','业绩','准时休息','休息']
 if(kid)return ['树叶的小船','有人把一片叶子放在水面上。它晃晃悠悠，快要漂出我的视线了。','用手拨出一阵浪','实践','蹲下来慢慢看','心情']
 if(k==='出行'||k==='观察'||k==='结识')return maps[g.loc]
 if(k==='运动'||k==='玩耍')return ['意外的加时','我原本打算到这里就停下。旁边的人还在兴头上，腾出地方朝我招手。','再试一次','实践','坐下歇一歇','休息']
 if(['学习','研习','创作','考试'].includes(k))return maps[3]
 return null
}
function chapters(g,a,p){
 const k=a.type
 if(age(g)<2)return ['knock']
 if(social.includes(k))return p?.kin||p?.caregiver||p?.professional?['chair','door','letter','box']:['friend']
 if(['履职','应聘','工作','开店'].includes(k))return ['work']
 if(['制度课','气息训练','登记'].includes(k))return ['scent']
 if(k==='出行')return [['chair','door','letter','box'],['paper'],['scent','paper'],['paper'],['paper'],['paper'],['scent'],['work']][g.loc]||[]
 if(['入学','课程','结交'].includes(k))return a.val==='职场'?['work']:['scent','friend']
 if(['玩耍','观察','休息','吃饭','家学','辨认气味'].includes(k)&&g.loc===0)return ['chair','door','letter','box']
 return []
}
export function after(g,a,p,charged,fx){
 if(a.type==='事件频率')return
 if(g.me.dead||charged||g.choice||a.type==='快进')g.incident=null
 if(!charged||!frequency(g)||excludes.includes(a.type)||g.me.dead||g.choice||!left(g))return
 const count=(g.sceneCount??0)+1;g.sceneCount=count
 if(g.lastScene?.count===count-1)return
 const k=a.type,e=E.current(g),socialAction=social.includes(k),id=socialAction?p?.id:null
 if(socialAction&&(p?.memory?.at(-1)?.act==='没能赴约'||k==='邀约'&&p?.memory?.at(-1)?.t!==g.log.at(-1)?.t))return
 const roll=draw(g.r,g.me.id,311+count),why=a.act||k
 const chance=[0,.14,.31,.52][frequency(g)]
 const letter=e?.romance&&(socialAction?e.id===id:k==='结交'||k==='出行'||k==='玩耍')
 const q=!letter&&['相处','照护','邀约'].includes(k)&&p&&Together.question(g,p)
 if(q&&g.me.rhythms[p.id].lastAt===g.log.at(-1).t&&g.lastScene?.title!==q.title){
  g.incident={...q,why,key:g.me.id+'/'+g.t+'/'+count}
  g.lastScene={count,title:q.title};fx.push('彼此的提议 · '+q.title);return
 }
 if(!letter&&roll>=chance)return
 let story
 for(const code of chapters(g,a,p)){
  const v=R.read(g,code,code==='friend'?id:null)
  if(v&&(!socialAction||!p||!['door','letter'].includes(code)||v.page.parent===p.id||v.page.helper===p.id)){story=v;break}
 }
 let scene
 if(letter||e?.follow&&(socialAction?e.id===id:['观察','玩耍','休息','吃饭'].includes(k)))scene={kind:'moment',title:e.title}
 if(!scene&&story&&(story.stage>0||draw(g.r,count,78)<.78))scene={kind:'chapter',code:story.page.code,peer:story.page.peer||null,title:story.page.title}
 const x=extra(g,a,p)
 if(!scene&&x&&x[0]!==g.lastScene?.title)scene={kind:'single',title:x[0],data:x}
 if(!scene&&e&&!e.romance&&(socialAction?e.id===id:['观察','吃饭','休息','玩耍','依偎'].includes(k)))scene={kind:'moment',title:e.title}
 if(!scene)return
 g.incident={...scene,why,key:g.me.id+'/'+g.t+'/'+count}
 g.lastScene={count,title:scene.title}
 fx.push('偶遇 · '+scene.title)
}
export function view(g){
 const s=g.incident
 if(!s)return null
 const button=(act,val,id=null)=>({type:'事件回应',act,val,id,key:s.key})
 if(s.kind==='rhythm'){
  const d=Together.read(g,find(g,s.id))
  return d&&{...s,actions:d.modes.slice(1).map((v,i)=>button(v,i,s.id))}
 }
 if(s.kind==='chapter'){
  const v=R.read(g,s.code,s.peer)
  return v&&{...s,step:v.stage+1,prompt:v.prompt,actions:v.options.map((o,i)=>button(o.label,i,o.id))}
 }
 if(s.kind==='moment'){
  const m=E.current(g)
  return m&&{...s,prompt:m.text,actions:m.options.map(([act],i)=>button(act,i,m.id))}
 }
 const [,prompt,x,,y,,id]=s.data
 return {...s,prompt,actions:[button(x,0,id),button(y,1,id)]}
}
export function respond(g,a,H){
 if(a.type==='事件频率'){
  if(!frequencies[a.val])throw Error('请选择事件频率。')
  g.c.frequency=a.val;g.c.encounters=a.val!==0
  if(a.val===0){g.incident=null;g.moment=null}
  else if(!g.moment)E.start(g,true)
  return '突发事件频率 · '+frequencies[a.val]
 }
 if(a.type==='收起事件'){
  if(g.choice){if(g.choice.kind==='select')throw Error('请确认分化。');g.choice=g.queue?.shift()||null;return '这一刻过去了。'}
  if(!g.incident)throw Error('这件事已经过去了。')
  if(g.incident.kind==='moment'&&g.moment)g.moment.closed=true
  g.incident=null;return '我按原来的安排继续生活。'
 }
 const s=view(g),option=s?.actions[a.val]
 if(!option||option.id!==a.id||option.act!==a.act||a.key!==s.key)throw Error('请重新查看事件。')
 g.incident=null
 if(s.kind==='rhythm')return Together.agree(g,find(g,s.id),a.act,H)
 if(s.kind==='chapter')return R.resolve(g,{...a,...R.action(R.read(g,s.code,s.peer),a.val),chapter:s.code,peerId:s.peer},H)
 if(s.kind==='moment')return E.answer(g,{...a,type:'际遇',month:g.moment.month},H)
 const bonus=s.data[a.val===0?3:5]
 if(bonus==='关系'||bonus==='相约'){
  H.bond(4);H.fx.push('共同记忆 +1')
  if(bonus==='相约'){
   let t=g.t+35*1440;while(g.calendar.some(o=>o.t===t))t+=60
   g.calendar.push({t,text:'与'+label(g,find(g,a.id))+'约好的下午'});H.fx.push('已记入日程')
  }
 }else if(bonus==='名声'){g.rep=cap(g.rep+2,-100,100);H.fx.push('名声 +2')}
 else if(bonus==='实践'||bonus==='外语'){const key=bonus==='实践'?'practice':'language';g.me.edu[key]=cap(g.me.edu[key]+3);H.fx.push(bonus+' +3')}
 else if(bonus==='业绩'){g.contract.progress=Math.min(100,g.contract.progress+5);H.fx.push('业绩 +5')}
 else H.mod(bonus==='休息'?'energy':bonus==='学识'?'skill':'mood',bonus==='休息'?10:3)
 const result={相约:'我们把日子圈了出来，分别时又回头确认了一次。',关系:'我们又多待了一会儿，刚才没说完的话终于有了下文。',名声:'临走时，有人特地跑来跟我道谢。',学识:'我本来只打算听几句，回过神来，已经记住了好几个新鲜的细节。',外语:'说到第三句的时候，我已经不需要在心里先翻译一遍了。',实践:'摸索了一阵，第二次动手时我就知道该怎么做了。',业绩:'同事把笔记传给了下一班，有人在页尾补了一条自己的经验。',休息:'我把剩下的事留给明天，身体也跟着松了下来。'}
 return s.prompt+'\n\n'+a.act+'。'+(result[bonus]||(age(g)<6?'我笑了起来。':'这段插曲给这一天添了一点好心情。'))
}
