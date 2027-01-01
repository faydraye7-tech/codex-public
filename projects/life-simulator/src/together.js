import {cap,find} from './game.js'
import {ao,matchScore,hasTest,comfort,draw} from './abo.js'
import {harmony} from './community.js'
import {links} from './private.js'
export function read(g,p){
 if(!g.env.abo||!links(g,p))return null
 const m=g.me,chemical=ao(m,p),score=chemical?matchScore(g,m,p):harmony(g,m,p).total
 if(score==null)return null
 const history=m.rhythms?.[p.id]||{times:0,steps:0,plan:'顺其自然'}
 const tier=score>=90?3:score>=71?2:score>=51?1:0
 const worn=chemical&&(m.abo.load>65||p.abo.load>65||Math.min(comfort(g,m,p),comfort(g,p,m))<23&&tier>0)
 const modes=chemical?['顺其自然','先问感受','通风与留白']:['顺其自然','先问感受','轮流做主']
 return {chemical,score,tier,worn,history,modes,known:!chemical||!!hasTest(m,p)}
}
function state(g,p){
 const records=g.me.rhythms??={}
 return records[p.id]??={times:0,steps:0,plan:'顺其自然'}
}
export function agree(g,p,val,H){
 const data=read(g,p)
 if(!data?.modes.includes(val))throw Error('请重新确认彼此的相处约定。')
 const r=state(g,p)
 if(val===r.plan)throw Error('你们已经这样约好了。')
 r.plan=val
 const reply=val==='先问感受'?'「那就说好，谁先觉得累了就说一声。别让我猜。」':val==='通风与留白'?'「下次我来找有露台的地方。要是还觉得闷，我们就出去走走。」':val==='轮流做主'?'「这周去你喜欢的地方。下一次，换我带路。」':'「好，等见了面再一起决定。」'
 r.last=p.name+'听完我的提议，想了想才开口。'+reply
 p.memory.push({t:g.t,who:g.me.id,act:'相处约定 · '+val})
 H.fx.push('共同约定 · '+val)
 return r.last
}
const moments={
 高:['我还没开口，身旁的人已经把靠窗的位置让给了我。熟悉的气息轻轻落下来，原本绷紧的肩膀松了。','走到街角，我们同时放慢了脚步。对方笑着问，要不要再绕一圈。两种气息交叠在一起，连沉默也很自在。','我心里还压着白天的事。那股熟悉的气息靠近时，我终于想起该从哪一句说起。'],
 低:['两股气味挤在一起，我下意识地屏住了呼吸。对方也停了一下。「我们换个地方坐吧。」','我原想再多待一会儿，可空气里那股味道越发分明。我把话说清楚，我们决定各自回去歇一歇。','对方悄悄退开半步。我这才意识到，今天我们都在努力适应彼此的气息。'],
 磨合:['我只朝窗边望了一眼，对方就懂了。窗扇打开一条缝，我们隔着桌角，把上次没聊完的事接了下去。','对方记得我上次说过的话，提前留出了靠门的位置。气味还是不太合拍，这次却都没有勉强自己。','我们把停下来休息当成了约会的一部分。对方在风里等我，直到我点头，才继续往前走。'],
 中:['我往旁边挪了挪，终于找到一个可以好好聊天的位置。','刚见面时还有点拘谨。等我们各自习惯了屋里的气息，话就多了起来。','对方笑着问今天这样坐行不行。我点点头，接过递来的那杯水。']
}
export function experience(g,p,a,H){
 const x=read(g,p)
 if(!x)return ''
 const {chemical,tier,worn,modes}=x,r=state(g,p),m=g.me
 if(!modes.includes(r.plan))r.plan=modes[0]
 const first=r.times===0,talking=a.val==='聊聊界限'||a.val==='事后谈心',care=['照护','周期处理'].includes(a.type)||a.val==='气味安抚'
 const considered=r.plan!==modes[0]||talking||care,settled=r.steps>=3
 const adjusted=considered||settled
 const tense=(tier===0||worn)&&!adjusted
 const high=tier>=2&&!worn
 let text
 const pick=arr=>arr[(r.times+Math.floor(draw(g.seed,p.id,425)*arr.length))%arr.length]
 if(chemical){
  if(worn)text=adjusted?'今天我的感官格外容易累。我们把窗推开，先各自安静一会儿，等舒服了才接着说话。':'今天连熟悉的气味都让人有些头晕。我们说好先休息，等状态好了再见。'
  else if(care)text=high?'对方没急着说话，熟悉的气息一点点安定下来。我终于能闭起眼睛歇一会儿了。':tier===0?'我们把椅子分开摆，隔着通风的窗口说话。对方没靠近，一直陪到我放松下来。':'对方坐在我伸手能够到的地方，我们慢慢找到了舒服的距离。'
  else if(tier===3)text=pick(['人群还没散，我就认出了那股气息。几乎是同一刻，对方回过头来，隔着人群向我抬起了手。','我们各自说起今天最想去的地方，竟连那扇窗的位置都说得一样。我忍不住笑了。'])
  else if(tier===0&&adjusted)text=settled?pick(moments.磨合):r.plan==='通风与留白'?'我们照约定挑了通风的位置，各自留了点空间。没有混在一起的气味打岔，这次谈得很尽兴。':'我们停下来互相问了问感受，约好谁都不用忍耐。窗边的风刚好，我这才把藏了几天的话说完。'
  else text=pick(moments[high?'高':tense?'低':'中'])
  const shift=tense?7:high?tier===3?-16:-10:adjusted?-6:-2
  for(const q of [m,p])q.abo.load=cap((q.abo.load||0)+shift)
 }else{
  text=high?pick(['我说了半句话，对方已经接上了后半句。我们笑起来，一直聊到店家开始收椅子。','原以为还要商量很久，两个人却同时指向了同一条小路。']):tense?pick(['我想找个安静地方，对方却约了好几个人。没提前商量的安排让我们都有点失落。','我们在路口停住，一人想继续逛，一人只想回家。最后各走了一段自己的路。']):adjusted?'我们照着上次的约定，一人做了一半安排。喜好没变，今天却没有谁一直迁就谁。':'我们把各自的想法摊开，临时换了个两个人都喜欢的安排。'
 }
 const memory=high?'心有默契':tense?'一次不太合拍的见面':adjusted?'记住彼此的习惯':'慢慢熟悉'
 if(r.plan==='先问感受'&&high)text+='就算一切顺利，对方仍照约定问了句「还舒服吗？」'
 if(!first&&considered&&r.steps===2)text+='现在，有些事不用我再提醒了。'
 r.times++;r.steps=Math.min(12,r.steps+(considered?1:.25));r.last=text;r.lastAt=g.t
 r.lastType=memory
 H.mod('mood',high?4:tense?-4:adjusted?3:1)
 if(tense)H.mod('energy',-3)
 else if(high||adjusted){p.trust=cap(p.trust+1);p.close=cap(p.close+(high?2:1))}
 const mem=p.memory.at(-1)
 if(mem?.who===m.id&&mem.t===g.t)mem.act+=' · '+memory
 H.fx.push('相处 · '+memory)
 return '\n\n'+text
}
export function suggestion(g,p){
 const d=read(g,p)
 if(!d)return ''
 const h=d.history
 if(h.plan==='先问感受')return '「这次想怎么过？我想先听听你的想法。」'
 if(h.plan==='通风与留白')return '「留了靠窗的位置，还记得我们的约定吗？」'
 if(h.plan==='轮流做主')return '「这一次，轮到你来挑地方了。」'
 if(d.worn||d.tier===0)return d.chemical?'「想见你，咱们去有风的地方坐一会儿吧。」':'「这回我们先一起商量好去哪儿，好吗？」'
 return d.tier>=2?(h.times?'「上回聊到一半的那件事，我还想继续听。」':'「今天有件特别开心的事，见面说给你听。」'):''
}
export function question(g,p){
 const d=read(g,p)
 if(!d||![1,4,9].includes(d.history.times)||d.history.plan!==d.modes[0])return null
 const title=d.tier>=2?'默契之外':d.tier===0?'更舒服的距离':'下次怎么见面'
 const prompt=p.name+(d.tier>=2?'收起笑意。「我们总是猜中对方想什么。可偶尔猜错了，也要告诉我，好吗？」':d.chemical?'推开了半扇窗。「我不想让你每次见面都得适应我。下次，我们先约好怎么相处吧。」':'停下来问我。「我们喜欢的东西有些不一样，要不要试着换种约会方式？」')
 return {kind:'rhythm',id:p.id,title,prompt}
}
