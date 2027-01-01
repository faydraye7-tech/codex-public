import React,{useState as use,useEffect as effect,useRef as ref,createContext,useContext} from 'react'
import {createRoot} from 'react-dom/client'
import {Sprout,Flower2,BookOpen,BookMarked,Settings,Palette,Cloud,CloudUpload,CloudDownload,Download,Upload,Maximize,Plus,X,Dices,LockKeyhole,LockKeyholeOpen,Save,Check,Feather,Heart,MapPin,UserRound,UsersRound,SlidersHorizontal,Globe2,Compass,Sun,Moon,CalendarDays,Clock3,CloudSun,Home,ShoppingBag,Coins,Mail,Send,Search,ScrollText,Eye,EyeOff,TreeDeciduous,GraduationCap,BriefcaseBusiness,NotebookPen,CalendarClock,History,GitBranch,MessagesSquare,Trash2,RefreshCw,Copy,HelpCircle,ImagePlus,Leaf,FolderOpen,PenLine,Camera,Smile,FastForward,Star,Map,Baby,Sunrise,Sparkles,Layers3} from 'lucide-react'
import * as Together from './together.js'
import {familyBudget,category as schoolCategory} from './education.js'
import * as Origin from './heritage.js'
import * as Body from './physique.js'
import * as V from './life6.js'
import * as D from './community.js'
import * as S from './game.js'
import * as M from './month.js'
import * as P from './private.js'
import * as L from './path.js'
import * as Scenes from './scenes.js'
import * as Names from './names.js'
import * as R from './threads.js'
import * as W from './background.js'
import * as T from './story.js'
import * as A from './abo.js'
import {changeForecast} from './growth.js'
import {clone,uuid,seed,init,step,age,known,find,label,places,price,years,dt,iso,clock,date,flip,comm} from './game.js'
import {online,get,put,download,avatar,vault,rows,store,copy,verify} from './db.js'

const C=createContext({}),ctx=()=>useContext(C),steps=[['世界',Globe2],['主角',UserRound],['家庭',UsersRound],['属性',SlidersHorizontal],['确认',BookOpen]],navs=[['主页',Home,0],['养成',Sprout,5],['地图',Map,2],['关系',UsersRound,1],['我的',UserRound,4]]
function B({i:I,click,on,main,tip,children,cls='',...p}){return <button title={tip} aria-label={tip} className={'btn '+(main?'primary ':'')+(on?'on ':'')+(tip?'icon ':'')+cls} onClick={click} {...p}>{I&&<I size={19} strokeWidth={1.75}/>}{children}</button>}
function F({l,v,set,num,opts,lines,wide,...p}){let a={value:v??'',onChange:e=>set(num?+e.target.value:e.target.value),...p};return <label className={wide?'wide':''}>{l&&<span>{l}</span>}{opts?<select {...a}>{opts.map((t,i)=><option key={i} value={Array.isArray(t)?t[0]:t}>{Array.isArray(t)?t[1]:t}</option>)}</select>:lines?<textarea rows={lines} {...a}/>:<input type={num?'number':'text'} {...a}/>}</label>}
function Box({l,tools,sub,children}){return <article>{l&&<div className="line"><h3>{l}</h3>{tools}</div>}{sub&&<small>{sub}</small>}{children}</article>}
function Chips({list,v,set}){return <div className="row chips">{list.map(t=><B key={t} on={Array.isArray(v)?v.includes(t):v===t} click={()=>set(Array.isArray(v)?flip(v,t):t)}>{t}</B>)}</div>}
function Toggle({v,set,children}){return <button className={'toggle '+(v?'checked':'')} role="switch" aria-checked={!!v} onClick={()=>set(!v)}>{children}<span/></button>}
function Tabs({list,v,set}){return <div className="tabs">{list.map((n,i)=><B key={n} on={i===v} click={()=>set(i)}>{n}</B>)}</div>}
function File({image,fn,children}){const r=ref(),{run}=ctx();return <><input type="file" hidden ref={r} accept={image?'image/jpeg,image/png,image/webp':'.json'} onChange={e=>{let f=e.target.files?.[0];e.target.value='';if(f)run(()=>fn(f))}}/><B i={image?ImagePlus:Upload} click={()=>r.current.click()}>{children}</B></>}
function Modal({l,children,close,small,fixed}){let {open}=ctx(),end=close||(()=>open(''));return <div className="shade" onMouseDown={e=>e.target===e.currentTarget&&end()}><div role="dialog" aria-modal="true" aria-label={l} className={'sheet dialog '+(small?'small':'')}><div className="bar"><h2>{l}</h2>{!fixed&&<B i={X} tip="关闭" click={end}/>}</div><div className="body">{children}</div></div></div>}
const prefs={theme:0,person:'第一人称',display:'图文',size:18,motion:true}
function App(){
 let [topic,setTopic]=use(0),[page,go]=use('home'),[pref,set]=use({...prefs,...get('prefs',{})}),[cards,stack]=use([]),[result,show]=use(null),[prompt,ask]=use(null),[toast,msg]=use(''),[files,setFiles]=use([]),[cur,select]=use(null),[cfg,config]=use(()=>get('draft')),[i,tab]=use(0),[pid,focus]=use(0),[god,see]=use(false),[install,setInstall]=use(),lock=ref(false),timer=ref()
 const modal=cards.at(-1)?.name||''
 const open=(name,id)=>stack(s=>name?(name===s.at(-1)?.name&&id==null?s:[...s,{name,id:id??s.at(-1)?.id??0}]):s.slice(0,-1))
 const say=m=>{msg(m);clearTimeout(timer.current);timer.current=setTimeout(()=>msg(''),3600)}
 const run=async fn=>{try{return await fn()}catch(e){say(e.message||'请检查输入内容。');return false}}
 const refresh=async()=>setFiles((await rows()).sort((a,b)=>b.at-a.at))
 const confirm=(l,body,fn,ok='确认')=>ask({l,body,fn,ok})
 const change=d=>{let v={...pref,...d};set(v);put('prefs',v)}
 const jump=n=>{tab(n);document.querySelector('.pane')?.scrollTo(0,0)}
 const navigate=s=>{setTopic(0);see(false);focus(0);go(s);stack([]);show(null);jump(0)}
 const load=f=>{if(f.g.ruleVersion===7){select(f);navigate('play');return}return once(async()=>{let d=copy(f,f.title+' · 新规则');d.g=S.upgrade(clone(f.g),f.initial);await save(d,true);say('已用新规则另存，原档仍在。')})},g=cur?.g
 const draft=c=>{config(c||S.template());navigate('create')}
 const save=async(o,play=false)=>{let v=await store(o);await refresh();if(play){select(v);navigate('play')};if(v.temporary)say('浏览器储存受限，离开前请导出文件。');if(v.conflict)say('另一端有新进度，已另存分支。');return v}
 const once=async fn=>{if(lock.current)return;lock.current=true;try{return await run(fn)}finally{lock.current=false}}
 const start=()=>once(async()=>{let g=init(cfg);await save({version:1,id:uuid(),title:cfg.name+' · '+cfg.town,initial:clone(cfg),g},true);config(null);put('draft',null)})
 const commit=(a,stay=false)=>once(async()=>{let next=step(clone(g),a),f=await save({...cur,g:next});select(f)
 if(['接管','改写'].includes(a.type)||next.me.dead)navigate('play')
 else if(modal==='推进时间'&&a.type==='快进')open('')
 const l=next.log.at(-1)
 if(next.me.edu.admission?.open&&['快进','升学决定'].includes(a.type))show(null)
 else if(a.type==='升学决定'&&a.val==='稍后')say('已保存毕业记录')
 else if(hasOutcome(l,a,next))show(l)
 else if(!next.alert&&!next.choice&&!next.incident&&!f.temporary&&!f.conflict)say(l.act+' · '+(l.fx.slice(0,3).join('　')||'已记录'))
 return true})
 const branch=(f,n,r=false,edit)=>once(async()=>{let x=S.replay(f,n);step(x,edit||{type:'分支',val:r?seed():null});await save({...copy(f,x.me.name+' · '+date(x.t)+' · 分支'),g:x},true)})
 const saves=files.filter(f=>f.g),templates=files.filter(f=>f.cfg)
 effect(()=>{run(refresh);let p=e=>{e.preventDefault();setInstall(e)};window.addEventListener('beforeinstallprompt',p)
 if(online&&'serviceWorker' in navigator&&!['localhost','127.0.0.1','terminal.local'].includes(location.hostname))navigator.serviceWorker.register('/sw.js').catch(()=>{})
 return ()=>window.removeEventListener('beforeinstallprompt',p)},[])
 effect(()=>{let fn=e=>{if(e.key==='Escape'){if(prompt)ask(null);else if(result)show(null);else if(!g?.alert&&!g?.choice&&!g?.incident&&!g?.me.edu.admission?.open)open('')}};window.addEventListener('keydown',fn);return()=>window.removeEventListener('keydown',fn)},[prompt,result,g])
 effect(()=>{if(cfg&&!put('draft',cfg))say('本机草稿空间不足，请保存模板。')},[cfg])
 const admission=page==='play'&&!g.me.dead&&g.me.edu.admission?.open&&!g.alert&&g.choice?.kind!=='select'
 return <C.Provider value={{topic,setTopic,page,pref,change,modal,open,confirm,say,run,refresh,files,saves,templates,cur,g,select,cfg,config,i,jump,focus,pid,god,see,install,setInstall,navigate,load,draft,save,start,commit,branch}}>
 <main className={page+(pref.motion?'':' still')} data-theme={pref.theme} style={{'--read':pref.size+'px'}}><div className="land"/>
 {page==='home'?<Menu/>:page==='create'?<Creator/>:<Play key={cur.id}/>}
 {cards.map((o,j)=><Layer key={j} item={o} covered={j!==cards.length-1||!!(result||prompt||page==='play'&&(g.alert||g.choice||g.incident||admission))}/>)}
 {admission&&<Admissions key={g.me.edu.admission.t}/>}
 {page==='play'&&!admission&&!g.alert&&(g.choice||g.incident)&&<Incident key={g.ops.length}/>}
 {page==='play'&&g.alert&&<AlertCard/>}
 {result&&<Modal small l="此刻" close={()=>show(null)}><Entry l={result}/>{!g.alert&&g.calendar.filter(x=>x.done&&x.t===result.t&&x.club!=null&&g.me.clubs.some(o=>o.id===x.club)).map(x=><B key={x.club} click={()=>{show(null);open('社团 · '+D.clubs[x.club][0],x.club)}}>查看活动 · {x.text}</B>)}<B main click={()=>show(null)}>知道了</B></Modal>}
 {prompt&&<Modal small l={prompt.l} close={()=>ask(null)}><p>{prompt.body}</p><div className="end"><B click={()=>ask(null)}>取消</B><B main click={()=>{ask(null);run(prompt.fn)}}>{prompt.ok}</B></div></Modal>}
 {toast&&<div className="toast" role="status">{toast}</div>}
 </main></C.Provider>
}
function Tools({home}){
 let {open,run}=ctx()
 return <div className="tools">{home?<><B i={Palette} tip="选择主题" click={()=>open('主题')}/><B i={Maximize} tip="切换全屏" click={()=>run(()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()||open('安装'))}/></>:<B i={FolderOpen} tip="人生存档" click={()=>open('存档')}/>}<B i={Settings} tip="游戏设置" click={()=>open('设置')}/></div>
}
function Menu(){
 const {open,draft,cfg,saves}=ctx(),s=!!saves.length
 return <div className="cover"><div className="corner"><span><BookOpen size={27}/><Sprout size={17}/></span>人生模拟器</div><Tools home/>
 <div className="intro"><div className="title"><h1>此生由我</h1><span>浮<br/>生</span></div><div className="sub"><b/>一生一世，一字一行<b/></div>
 <div className="choices">{s&&<button onClick={()=>open('续玩')}><BookOpen/><span>继续人生</span><Leaf/></button>}
 <button onClick={()=>draft(cfg)}><Sprout/><span>{cfg?'继续创建':'新的人生'}</span><Leaf/></button>
 <button onClick={()=>open('存档')}><FolderOpen/><span>载入存档</span><Leaf/></button>
 <button onClick={()=>open('模板')}><BookOpen/><span>模板工坊</span><Leaf/></button></div></div>
 <div className="foot"><button onClick={()=>open('安装')}><Download size={17}/>安装游戏</button><button onClick={()=>open('指南')}><HelpCircle size={17}/>游玩指南 · 6.2</button></div>
 <div className="breeze">{Array.from({length:8},(_,i)=><i key={i} style={{left:56+i*6+'%',animationDelay:-i*5.77+'s',animationDuration:11+i*1.25+'s'}}/>)}</div></div>
}
function Frame({children}){
 const {page,navigate,g}=ctx()
 return <div className="frame"><header><button className="brand" onClick={()=>navigate('home')}><BookOpen/>此生由我</button><small>{page==='create'?'创建人生 · 草稿':date(g.t)+'　'+clock(g.t)}</small><Tools/></header>{children}</div>
}
function Lock({n}){let {cfg:c,config}=ctx(),on=c.locks.includes(n);return <B tip={(on?'解锁':'锁定')+n} i={on?LockKeyhole:LockKeyholeOpen} on={on} click={()=>config({...c,locks:flip(c.locks,n)})}/>}
function Creator(){
 const {cfg:c,config,i,jump,open,navigate,start,say}=ctx(),patch=d=>config({...c,...d})
 const env=W.setting(c)
 const field=(k,l,p={})=><F l={l} v={c[k]} set={v=>k==='name'?config(W.rename(c,v)):patch({[k]:v})} {...p}/>
 const random=n=>{config(S.reroll(c,n));say('已重抽，锁定项保持原样。')}
 let err='';try{S.validate(c);S.checkPartners(c);if(env.abo&&Origin.setup(c)?.warning)err=Origin.setup(c).warning}catch(e){err=e.message}
 const extra=<><B i={Dices} click={()=>random(-1)}>随机人生</B><B i={BookOpen} click={()=>open('模板')}>模板工坊</B></>
 return <Frame><div className="sheet wizard"><aside><h2>创建人生</h2><nav>{steps.map(([n,I],j)=><B key={n} i={I} on={j===i} click={()=>jump(j)}>{n}</B>)}</nav><div className="push"/>{extra}</aside>
 <div className="edit"><div className="pane" key={i}>
 <div className="line"><h2>{['你想生活在哪里？','这一次，你是谁？','与你一起生活的人','天赋与属性','翻开人生的第一页'][i]}</h2>{i<4&&<B i={Dices} click={()=>random(i)}>重抽</B>}</div>
 {i===0&&<><Universe c={c} update={config} head/><div className="line"><b>时代背景</b><Lock n="时代"/></div>
 <div className="grid eras">{S.eras.map((e,n)=>{let I=[Sunrise,BookMarked,Flower2,Layers3][n];return <button className={c.era===n?'on':''} key={n} onClick={()=>patch({era:n,date:String(S.start[n]).padStart(4,'0')+'-04-16',town:c.locks.includes('地点')?c.town:S.cities[n],unit:S.coins[n]})}><I/><span><b>{e}</b><small>{['街坊、校园与城市灯火','自选年代，沿史实设定生活','为一方天地自定规则','熟悉的背景，全新的变数'][n]}</small></span>{c.era===n&&<Check size={17}/>}</button>})}</div>
 <div className="grid"><div className="joint">{field('town','出生地或起始地点')}<Lock n="地点"/></div>{field('date','开局日期',{type:'date'})}{field('unit','通用货币')}{field('rate','生命风险',{num:true,opts:[[1,'常规模拟'],[.4,'较低风险'],[2,'较高风险'],[0,'暂停自然死亡']]})}</div>
 {field('world','世界设定',{lines:3,placeholder:'写下时代、风俗、科技或想象中的世界，也可以留空。'})}
 {field('rules','社会规则与例外',{lines:2,placeholder:'例如 7 岁入学，16 岁分化，分型管理。'})}
 <Universe c={c} update={config}/>
 <details><summary>时代事件</summary><small>手动添加历史或虚构事件，到达对应日期时计入纪事。</small>
 {c.events.map((o,j)=><div className="row" key={j}><F type="date" v={o.date} set={date=>patch({events:c.events.map(q=>q===o?{...q,date}:q)})}/><F placeholder="事件" v={o.text} set={text=>patch({events:c.events.map(q=>q===o?{...q,text}:q)})}/><B tip="删除事件" i={X} click={()=>patch({events:c.events.filter(q=>q!==o)})}/></div>)}
 <B i={Plus} click={()=>patch({events:c.events.concat({date:'',text:''})})}>添加事件</B></details></>}
 {i===1&&<>
 <div className="row">{c.image?<img className="avatar" alt="主角头像" src={c.image}/>:<div className="avatar"><UserRound size={35}/></div>}<File image fn={async f=>patch({image:await avatar(f)})}>上传形象</File>{c.image&&<B click={()=>patch({image:''})}>移除</B>}</div>
 <div className="grid">{[['name','姓名'],['gender','性别'],['nature','气质']].map(([k,t])=><div className="joint" key={k}>{field(k,t)}<Lock n={t}/></div>)}
 {field('age','起始年龄 · 0 从出生开始',{num:true,min:0,max:150,set:age=>patch({age,family:c.family.map((p,n)=>c.locks.includes('家人'+n)?p:{...p,age:Math.max(0,p.age+age-c.age)})})})}</div>
 {c.age>=18&&<div className="grid"><F l="开局学业经历" opts={[[0,'按年龄生成'],[4,'高中毕业'],...c.age>=22?[[4.5,'专科毕业'],[5,'本科毕业']]:[],...c.age>=25?[[6,'硕士毕业']]:[]]} v={c.priorDegree||0} num set={n=>patch({priorDegree:n||null})}/><F l="大学专业" opts={L.majors} v={c.major||L.majors[0]} set={major=>patch({major})}/></div>}
 <div className="line"><b>外貌来源</b><Lock n="外貌"/></div><Chips list={['遗传','混合','指定']} v={c.source} set={source=>patch({source})}/>
 {field('look','外貌描述',{set:look=>patch({look,source:c.source==='遗传'?'指定':c.source})})}
 <Box l="身高与遗传" sub="留空由游戏模拟。填入预期值便会锁定成年身高，生长曲线仅用于游戏。"><div className="grid"><HeightField l="起始身高" v={c.heightStart} set={heightStart=>patch({heightStart})}/><HeightField l="预期成年身高" v={c.heightTarget} set={heightTarget=>patch({heightTarget})}/></div></Box>
 {env.abo&&<IdentityEditor c={c} patch={patch}/>}
 {field('bio','个人设定与过去',{lines:4,placeholder:'写下成长经历、爱好和信念。留白处会根据年龄补充。'})}</>}
 {i===2&&<Family/>}{i===3&&<Stats/>}
 {i===4&&<>
 <Box l={c.name+' · '+c.age+' 岁'} sub={S.eras[c.era]+'　'+c.town+'　'+c.date}><p>{c.gender}　{c.nature}　{c.hidden.includes('身世')?'家庭未揭晓':c.family.length+' 位家人'}</p><p>{c.hidden.includes('天赋')?'天赋未揭晓':c.talent.join(' · ')||'暂无特质'}</p>{c.world&&<p>{c.world}</p>}</Box>
 <Preview c={c}/>
 <Box l="生活节奏" sub="一次主要行动走过一段日子，最后一次自动进入下月。可在快进里随时调整。">
 <div className="grid"><F l="每月行动次数 · 1 至 12" num min={1} max={12} v={c.actions??4} set={actions=>patch({actions})}/>
 </div>
 <F l="突发事件频率" num v={c.encounters===false?0:c.frequency??2} opts={Scenes.frequencies.map((n,i)=>[i,n])} set={frequency=>patch({frequency,encounters:frequency!==0})}/></Box>
 <Box l="未知人生" sub="选中要隐藏的信息。开局后可在上帝视角查看。"><Chips list={S.hide} v={c.hidden} set={hidden=>patch({hidden})}/><B i={Dices} click={()=>{let d=S.reroll(c),obj={};for(let [j,k] of ['cash','family','talent','look','stats'].entries())if(c.hidden.includes(S.hide[j]))obj[k]=d[k];patch(obj);say('已重抽未锁定的隐藏项。')}}>只重抽隐藏项</B></Box>
 <Box l="自动托管" sub="选中的项目由系统打理，可随时接手。"><Chips list={S.auto} v={c.auto} set={auto=>patch({auto})}/></Box>
 <Toggle v={c.special} set={special=>patch({special})}>允许家庭年龄关系例外</Toggle>
 <p className="hint">{err||'开始后才生成周围的人物和正式存档。每回合自动在本机保存，离开后暂停。'}</p></>}
 <div className="row mobile">{extra}</div>
 </div><div className="actions"><B click={()=>i?jump(i-1):navigate('home')}>{i?'上一步':'返回主页'}</B><div className="row"><B i={Save} click={()=>open('存模板')}>保存模板</B><B main click={()=>i===4?start():jump(i+1)}>{i===4?'开始人生':'下一步'}</B></div></div></div></div></Frame>
}


function removeAt(c,key,k,j){
 return {...c,[key]:c[key].filter((p,i)=>i!==j),locks:c.locks.filter(x=>x!==k+j).map(x=>x.startsWith(k)&&+x.slice(2)>j?k+(+x.slice(2)-1):x)}
}
function Family(){
 const {cfg:c,config}=ctx(),patch=d=>config({...c,...d}),[role,set]=use('姐姐')
 return <><F l="家庭背景" v={c.notes} lines={3} placeholder="谁照顾你？父母如何相处？家里从事什么行业？" set={notes=>patch({notes})}/>{W.setting(c).abo&&!c.notes?.trim()&&<B i={BookOpen} click={()=>patch({notes:'父母出于家族联姻而结合，生下孩子后各自忙于工作和生活，由专业照护师全权照看。'})}>填入联姻家庭示例</B>}<HouseRules c={c} update={config}/><WealthEditor c={c} patch={patch}/><BirthEditor c={c} patch={patch}/><div className="joint"><F l={'家庭资金 · '+c.unit} num min={0} v={c.cash} set={cash=>patch({cash})}/><Lock n="家境"/></div><small>展开资料可编辑每位家人。锁定后，随机生成也会保留这位家人。</small>
 {c.family.map((p,j)=>{let upd=d=>patch({family:c.family.map(x=>x===p?{...p,...d}:x)});return <div className="relative" key={j}><details><summary>{p.role}　{p.name}　<small>{p.age} 岁</small></summary>
 <div className="grid">{[['role','关系'],['name','姓名'],['age','年龄'],['gender','性别'],['job','职业'],['nature','性格'],['look','外貌']].map(([k,l])=><F key={k} l={l} num={k==='age'} v={p[k]} set={v=>upd({[k]:v,...k==='name'?{manualName:true}:k==='job'?{manualJob:true}:k==='gender'&&!p.manualName&&!c.locks.includes('家人'+j)?{name:Names.styled(p.name,v)}:{}})}/>)}<HeightField l="成年身高" v={p.height} set={height=>upd({height})}/>
 {W.setting(c).abo&&<><F l="第二性别" opts={['随机',...W.types]} v={p.secondary||'随机'} set={secondary=>upd({secondary})}/><GradeField kind={p.secondary} value={p.scent?.rank} set={rank=>upd({scent:{...p.scent,rank}})}/></>}</div>
 {W.fatherRole(p.role)&&<Toggle v={!p.manualName} set={v=>v?upd(W.alignName(p,c.name)):upd({manualName:true})}>跟随主角姓氏{c.locks.includes('家人'+j)?'（已锁定）':''}</Toggle>}
 <div className="row"><B i={Dices} disabled={c.locks.includes('家人'+j)} click={()=>upd({...S.family(c,p.role),height:'',secondary:'随机'})}>重抽此人</B><B i={Trash2} click={()=>config(removeAt(c,'family','家人',j))}>移除</B></div></details><Lock n={'家人'+j}/></div>})}
 <div className="row"><F aria-label="新增关系" opts={c.age>=18?[...S.roles,...S.partnerRoles]:S.roles} v={role} set={set}/><B i={Plus} click={()=>patch({family:c.family.concat(S.family(c,role))})}>添加家人</B></div>
 {c.age>=18&&<small>关系中选择恋人、伴侣或配偶，可以带一位已确认关系的对象开始人生。</small>}
 </>
}
function Stats(){
 let {cfg:c,config}=ctx(),patch=d=>config({...c,...d}),[t,set]=use(''),vs=[],err=''
 try{vs=S.rules(c.stats)}catch(e){err=e.message}
 return <><div className="line"><h3>天赋与特质</h3><Lock n="天赋"/></div>
 <Chips list={[...new Set(S.talents.concat(c.talent))]} v={c.talent} set={talent=>patch({talent})}/>
 <div className="row"><F placeholder="自创特质" v={t} set={set}/><B i={Plus} click={()=>{if(t.trim()){patch({talent:[...new Set(c.talent.concat(t.trim()))]});set('')}}}>添加</B></div><hr/>
 <div className="line"><h3>初始属性</h3><small>已分配 {c.stats.filter(s=>!s.formula).reduce((x,s)=>x+s.v,0)} 点</small></div>
 <Chips list={['自由分配','限点分配','随机分配','隐藏探索']} v={c.mode} set={mode=>config({...mode==='随机分配'?S.reroll(c,3):c,mode,hidden:mode==='隐藏探索'?[...new Set([...c.hidden,'属性'])]:c.hidden.filter(x=>x!=='属性')})}/>
 {c.mode==='限点分配'&&<F num l="点数上限" v={c.limit} set={limit=>patch({limit})}/>}
 {c.stats.map((s,j)=>{let upd=d=>patch({stats:c.stats.map(x=>x===s?{...s,...d}:x)});return <div className="relative stat" key={j}><details><summary>{s.n}{s.secret?' · 隐藏':''}</summary>
 <div className="grid">{[['n','属性名'],['v','初值'],['lo','下限'],['hi','上限'],['formula','联动公式']].map(([k,l],i)=><F key={k} l={l} num={i>0&&i<4} wide={i===4} placeholder={i===4?'例如 (体质+毅力)/2':''} v={s[k]} set={v=>upd({[k]:v})}/>)}</div>
 <Toggle v={s.gene} set={gene=>upd({gene})}>可遗传</Toggle><Toggle v={s.secret} set={secret=>upd({secret})}>隐藏属性</Toggle>
 <B i={Trash2} click={()=>config(removeAt(c,'stats','属性',j))}>移除属性</B></details>
 <div className="adjust"><input aria-label={s.n} type="range" min={s.lo} max={s.hi} disabled={!!s.formula} value={vs[j]?.v??s.v} onChange={e=>upd({v:+e.target.value})}/><b>{vs[j]?.v??s.v}</b><Lock n={'属性'+j}/></div></div>})}
 {err&&<p>{err}</p>}<B i={Plus} click={()=>patch({stats:[...c.stats,{n:'新属性'+(c.stats.length+1),v:50,lo:0,hi:100,formula:'',gene:true,secret:false}]})}>自定义属性</B></>
}
function SettingsPanel(){
 let {pref:p,change,modal,open,page,g}=ctx()
 return <>{page==='play'&&modal==='设置'&&<div className="row"><B i={History} main click={()=>open('回放')}>回放</B>{g.env.abo&&<B i={Flower2} click={()=>open('ABO 规则')}>ABO 规则</B>}<B i={BookOpen} click={()=>open('故事簿')}>故事簿</B></div>}<div className="grid">{S.themes.map((t,j)=><button className="theme" data-theme={j} key={j} onClick={()=>change({theme:j})}><i/>{t}{p.theme===j&&<Check size={17}/>}</button>)}</div>
 {modal==='设置'&&<>
 <Box l="叙事与显示"><div className="grid"><F l="叙事人称" opts={['第一人称','第二人称','第三人称']} v={p.person} set={person=>change({person})}/><F l="属性" opts={['图文','数值','描述']} v={p.display} set={display=>change({display})}/></div>
 <F l={'正文字号 · '+p.size} type="range" min={16} max={26} num v={p.size} set={size=>change({size})}/>
 <Toggle v={p.motion} set={motion=>change({motion})}>飘叶与过渡效果</Toggle></Box>
 <Box l="故事与选项" sub="在养成、地图、关系页自主行动。偶遇会弹出可略过的选项卡片，在快进里可设置频率。"/>
 <div className="row"><B i={Download} click={()=>open('安装')}>安装游戏</B><B i={HelpCircle} click={()=>open('指南')}>游玩指南</B></div></>}</>
}


function Storage(){
 let {page,modal:m,g,cur,cfg,open,save,saves,templates,run,confirm,say,load,draft,refresh,branch}=ctx(),tpl=m==='模板',active=page==='play',list=tpl?templates:m==='续玩'?saves.slice(0,1):saves
 let [title,set]=use(m==='存模板'?cfg.name+' · '+cfg.town:g?g.me.name+' · '+date(g.t):''),[cloud,cloudSet]=use(),[query,q]=use('')
 async function restore(v){let f=verify(v);if(f.cfg){await save(f);open('模板')}else{await save(f);open('存档')}say('已作为新副本导入。')}
 async function cloudList(){cloudSet(await vault())}
 const erase=f=>confirm('删除本机副本','删除「'+f.title+'」的本机记录，云端和导出文件不受影响。',async()=>{await store(f,true);await refresh()})
 if(m==='存模板')return <><F l="模板名称" v={title} set={set}/><B main i={Save} click={()=>run(async()=>{S.validate(cfg);await save({version:1,id:uuid(),cfg:clone(cfg),title:title.trim()||'我的模板'});open('');say('已保存到模板工坊。')})}>保存为新模板</B></>
 return <>
 {tpl&&<Box l="从设定开始" sub="使用模板会替换当前创建草稿。每次使用都可继续修改或另存。"><div className="row">{S.eras.map((t,j)=><B key={t} click={()=>{let o=S.template();Object.assign(o,{era:j,town:S.cities[j],date:String(S.start[j]).padStart(4,'0')+'-04-16',unit:S.coins[j]});draft(S.reroll(o,2))}}>{t}</B>)}</div></Box>}
 {active&&!tpl&&m!=='续玩'&&<Box l="保留此刻" sub="当前回合已自动记录。手动快照会另外保存一份。"><div className="row"><F v={title} set={set}/><B main i={Save} click={()=>run(async()=>{await save(copy(cur,title.trim()||cur.title));say('已另存快照。')})}>存快照</B></div></Box>}
 {m!=='续玩'&&<div className="row"><File fn={async f=>restore(JSON.parse(await f.text()))}>导入文件</File>{!tpl&&online&&<B i={Cloud} click={()=>run(cloudList)}>查看私人云档</B>}</div>}
 {cloud&&<Box l="私人云档" sub="恢复时始终保留本机原档。">{!cloud.length?'还没有上传云档。':cloud.map(o=><div className="line" key={o.key}><span>{o.title}<small>{new Date(o.at).toLocaleString('zh-CN')}</small></span><div className="row"><B i={CloudDownload} click={()=>run(async()=>restore(await vault(null,o.key)))}>恢复</B><B i={Trash2} tip="删除云档" click={()=>confirm('删除云档','此操作只移除这份云端副本。',async()=>{await vault({key:o.key},null,'DELETE');await cloudList()})}/></div></div>)}</Box>}
 {list.length>3&&<F placeholder="按标题查找" v={query} set={q}/>}
 {!list.length&&<p className="hint">{tpl?'你保存的模板会出现在这里。':'还没有人生存档。你可以创建新人生，也可以导入已有的备份。'}</p>}
 {list.filter(f=>f.title.includes(query)).map(f=><Box l={f.title} key={f.id} sub={tpl?S.eras[f.cfg.era]+' · '+f.cfg.age+'岁':date(f.g.t)+' '+clock(f.g.t)+'　'+years(f.g)+'　'+f.g.ops.length+' 回合'}>
 <div className="row">{tpl?<B main click={()=>draft(clone(f.cfg))}>使用与编辑</B>:<><B main click={()=>load(f)}>{f.g.ruleVersion===7?'沿用随机继续':'升级副本并继续'}</B><B i={GitBranch} click={()=>branch(f,f.g.ops.length,true)}>重抽未来</B></>}
 <B i={Copy} click={()=>run(async()=>{await save(copy(f,f.title+' · 副本'));say('已复制。')})}>复制</B>
 <B i={Download} click={()=>confirm('导出完整资料','文件会包含头像与隐藏事实，请单独保管。',()=>download(f.title,f),'导出')}>导出</B>
 {!tpl&&online&&<B i={CloudUpload} click={()=>confirm('新建私人云档','将这条人生的完整记录和隐藏事实上传到你的私人站点，保留已有版本。',async()=>{await vault(f);say('已上传新的云档。');await cloudList()},'上传')}>上传</B>}
 {(!active||f.id!==cur?.id)&&<B tip="删除本机副本" i={Trash2} click={()=>erase(f)}/>}</div></Box>)}
 </>
}
function Overlay(){
 const {modal:m,open,install,setInstall,run}=ctx()
 const Extra=m.startsWith('地点 · ')?VenueCard:m.startsWith('社团 · ')?ClubCard:{'体重管理':PhysiquePanel,'人物手记':ProfileCard,'兴趣社团':Clubs,'地点地图':World,'来往的人':People,'学业':School,'留学':AbroadCard,'职业':Career,'回放':Memo,'家庭计划':Parenthood,'我的小窝':Room,'ABO 规则':RuleCard,'后续选择':AfterCard,'商店':ShopCard}[m]
 if(Extra)return <Modal l={m}><Extra/></Modal>
 const title={安装:'安装游戏',设置:'游戏设置',主题:'选择主题',指南:'游玩指南',存档:'人生存档',续玩:'继续人生',存模板:'保存模板',模板:'模板工坊'}[m]||m
 return <Modal l={title}>
 {m==='故事簿'?<StoryBook/>:m==='周期管理'?<CyclePanel/>:m==='私人生活'?<PrivatePanel/>:m==='分化档案'?<AboPanel/>:m==='家庭日常'?<HomePanel/>:m==='职业与制度'?<CareerPanel/>:m==='双人匹配'?<MatchPanel/>:['续玩','存档','模板','存模板'].includes(m)?<Storage/>:m==='设置'||m==='主题'?<SettingsPanel/>:m==='安装'?<>
 <Box l="添加到手机桌面" sub={online?'用手机的系统浏览器打开私人网址，在浏览器菜单中选择「安装应用」或「添加到主屏幕」。安装选项取决于浏览器。':'这是下载的单文件版。请用浏览器打开。安装到桌面请使用私人网址。'}>
 {install&&<B main i={Download} click={()=>run(async()=>{await install.prompt();await install.userChoice;setInstall(null)})}>安装到此设备</B>}</Box>
 <p>更换设备、浏览器或清理网站数据前，请先在「人生存档」导出备份。安装到桌面不会自动迁移其他浏览器的记录。</p></>:m==='指南'?<>
 <Box l="从零岁开始，或从任何一年开始" sub="点「新的人生」可以逐项设置，也可以直接到确认页。锁定项目会在重抽时保留。游戏只在你提交行动时走动。"/>
 <Box l="6.2 · 自己安排人生" sub="在右上角设置中打开回放，查看每次选择及其后续。在养成页安排生活、选学校、留学和找工作。也可以点地图去不同地点，或到关系页找人相处。普通行动偶尔会遇到一张事件卡，回应或略过都不额外占用行动。"/>
 <Box l="读书与工作" sub="三岁起默认就读本地免费学校。升学时可在养成里换校，认识新的同学。满十八岁可主动升大学或求职。专业对口可降低入职要求，完成两项准备后再交付能获得奖金。"/>
 <Box l="我知道的，与角色知道的" sub="人物页可切换上帝视角。我的页面可以修改当前世界，在回忆录中选一回合重开分支。新分支不会覆盖原档。"/>
 <Box l="私人存档" sub="网页仅限本人访问。本机资料保存在当前浏览器，设备有其他使用者时请锁好设备。云端备份仅在主动上传后生成。独立文件含隐藏事实，务必妥善保管。"/>
 <Box l="未完的故事" sub="一段故事分三幕。前两幕过后，第三幕最早于下月出现。保留某些纪念品会解锁带星标的选项。故事簿里可以查看每一次选择。长时间快进、人物离开或年龄变化可能让故事留在过去。"/>
 <Box l="毕业与家庭" sub="从入园起，快进会在升学时暂停。选择下一所学校，或在主页重新打开择校卡。家庭日常可调整家境、核对亲生父母的分化组合。"/>
 <Box l="社交圈" sub="家境、就读学校、职业和活动地点都会影响遇见谁。相近家境和信息素等级的人更容易相识。奖学金、公益项目和不同场合也会让原本很少往来的人相遇。"/>
 <Box l="初识与相处" sub="关系按初识的学段和地点分类，伴侣也会出现在家人中。相处、邀约和陪伴会留下习惯，可以在人物手记里商量下一次怎么见面。"/>
 <Box l="每月节奏" sub="自主行动用完自动翻月，在快进里可调整行动次数和事件频率。"/>
 <Box l="体重与体格" sub="在养成或我的中打开体重管理。可以选择目标，或通过单次行动调整。每月记录体重和体格，Alpha 在分化后逐步体现体型差异。"/>
 <Box l="关系与私人生活" sub="ABO 人物卡公开两个性别和等级。家人中深粉代表配偶，浅粉代表恋人或其他已确认交往对象。共度良宵时每次都可选择保护措施。成年分化后可管理周期。成年后在「养成」进入私人生活。伴侣也可发来邀约。双方每次都可拒绝，普通快进不会代为接受。"/>
 <Box l="ABO 与成长" sub="世界观和时代分别选择。可调整分化年龄、信息素与职业规则。地图页查看制度，档案页查看家庭与成长，成人可在关系页申请匹配检测。旧档沿用原文，首次载入另存新规则副本。"/></>:m==='推进时间'?<Time/>:m==='人生回忆录'?<Memo/>:m==='上帝控制台'?<Console/>:m==='接续人生'?<Inherit/>:m==='随身物品'?<Bag/>:null}
 </Modal>
}
function Meter({n,v,lo=0,hi=100}){
 let {pref:p}=ctx(),r=Math.max(0,Math.min(100,(v-lo)*100/(hi-lo)))
 return <div className="meter"><div className="line"><span>{n}</span><small>{p.display!=='描述'&&+v.toFixed(1)} {p.display!=='数值'&&['很低','偏低','一般','良好','充沛'][Math.min(4,Math.floor(r/20))]}</small></div>{p.display==='图文'&&<div><i style={{width:r+'%'}}/></div>}</div>
}
function Play(){
 let {g,i,jump,open,see,focus,cur}=ctx(),Page=[Life,People,World,null,Self,GrowthHub][i]
 return <Frame><div className="game"><section className="sheet sidebar"><div className="row">{g.image&&!g.hidden.includes('外貌')?<img alt="主角" className="avatar" src={g.image}/>:<div className="avatar">{g.me.name[0]}</div>}<div><h2>{g.me.name}</h2><small>{years(g)} · {g.work||g.me.job}</small></div></div>
 <p className="loc"><MapPin size={17}/>{L.address(g)}</p>
 {[['健康','hp'],['精力','energy'],['心情','mood'],['学识','skill']].map(([n,k])=><Meter key={n} n={n} v={g[k]}/>)}
 <div className="push"/><B i={CalendarClock} click={()=>open('推进时间')}>推进时间</B><B i={ShoppingBag} click={()=>open('随身物品')}>随身物品</B><B i={Eye} click={()=>open('上帝控制台')}>上帝控制台</B>
 <small>{cur.temporary?'临时存档 · 请导出':'本机已保存'} · 第 {g.ops.length} 回合</small></section>
 <div className="sheet stage"><nav>{navs.map(([n,I,j])=><B key={n} i={I} on={i===j} click={()=>{see(false);focus(0);jump(j)}}>{n}</B>)}</nav><Page/></div>
 </div></Frame>
}
function narrate(l,p){return p==='第一人称'?l.text:l.text.split(/(「[^」]*」|“[^”]*”)/).map((s,i)=>i%2?s:s.replace(/我(?!们)/g,p==='第二人称'?'你':l.who)).join('')}
function Entry({l}){const {pref}=ctx();return <div className="entry"><div className="line"><b>{l.act}</b><small>{date(l.start??l.t)} · {clock(l.start??l.t)}</small></div><p className="prose">{narrate(l,pref.person)}</p><div className="tags">{l.fx.map((v,i)=><span key={i}>{v}</span>)}</div></div>}
function Life(){
 const {g,open,commit,pref}=ctx(),m=g.me,s=L.campus(g),cycle=P.state(g),n=g.afterNight
 const agenda=g.calendar.filter(o=>!o.done&&o.t>=g.t).sort((a,b)=>a.t-b.t)
 const month=+iso(g.t).slice(5,7),season=['冬','春','夏','秋','冬'][Math.floor(month/3)]
 return <div className="reading journal">
 <div className="line scene"><small><CloudSun size={17}/>{S.weather(g)} · {L.address(g)}</small>
 <div className="row"><B i={CalendarClock} click={()=>open('推进时间')}>快进</B></div></div>
 {!m.dead&&<MonthStrip/>}
 <div className="diary overview">
 <div className="today6"><small>{season} · {date(g.t)}　{clock(g.t)}</small><h2>{m.name}　{years(g)}</h2><Gender p={m}/><small>{s?L.grade(g):g.work||m.job}　{g.env.abo?g.env.system:''}</small></div>
 {m.dead?<B main i={UsersRound} click={()=>open('接续人生')}>接续人生</B>:<>
 <AdmitLater/>
 <BirthNotice/>
 {g.pending>g.t&&<B main i={FastForward} click={()=>commit({type:'快进',until:g.pending})}>继续至 {date(g.pending)}　{clock(g.pending)}</B>}
 {!M.left(g)&&!g.pending&&<NextMonth/>}
 {g.ops.length===0&&<Box l="序章"><p className="prose">{narrate(g.log[0],pref.person)}</p><small>点「养成」安排日常，也可以从地图或关系认识周围的人。右上角设置可回放全部经历。</small></Box>}
 <div className="line"><h3>近期事项</h3><B i={BookOpen} click={()=>open('故事簿')}>故事簿</B></div>
 {n&&<Box l={n.decided?'等待结果':'待决定 · '+date(n.expires)+' 前'} sub={'预计 '+date(n.test)+' 收到结果'}>{!n.decided&&<B main click={()=>open('后续选择')}>现在处理</B>}</Box>}
 {g.preg&&<B i={Baby} click={()=>open('家庭计划')}>孕程 · 预计 {date(g.preg.due)} 迎接新成员</B>}
 {m.unbindUntil>g.t&&<small>解除后的恢复期 · 至 {date(m.unbindUntil)}</small>}
 {m.assessed&&P.mark(g)&&<B click={()=>open('我的小窝')}>解除评估 · {date(m.assessed)} 起可确认</B>}
 {m.center?.registered&&<B i={Heart} click={()=>open('双人匹配')}>匹配中心 · {m.center.ids.length} 份资料</B>}
 {cycle?.eligible&&<B i={Flower2} click={()=>open('周期管理')}>{cycle.cycle} · {date(cycle.peak)} 至 {date(cycle.end)}</B>}
 {m.edu.offer&&<B click={()=>open('留学')}>留学录取 · {date(m.edu.offer.until)} 前报到</B>}
 {s&&<B i={GraduationCap} click={()=>open('学业')}>{s.title} · {date(s.end)} 学段结束</B>}
 {agenda.map((o,j)=><Box key={j} l={o.text} sub={date(o.t)+' · '+clock(o.t)}><B click={()=>commit({type:'快进',until:o.t})}>推进到这一天</B></Box>)}
 {!agenda.length&&<small>没有额外日程。可以在「地图 → 日程」安排提醒。</small>}
 </>}</div></div>
}
function Incident(){
 const {g,commit,pref}=ctx(),c=g.choice,v=c?null:Scenes.view(g)
 if(!v&&!c)return null
 const mandatory=c?.kind==='select',close=()=>commit({type:'收起事件',act:'略过 · '+(c||v).title})
 const buttons=c?c.answers.map((act,val)=>({act,val,type:'回应'})):v.actions
 return <Modal l={(c||v).title} small fixed={mandatory} close={mandatory?()=>{}:close}>
 <div className="sceneLabel"><Sparkles size={16}/>{c?'人生节点':v.step?'故事 · 第 '+v.step+' 幕':'突发事件'}{v&&'　·　'+v.why}</div>
 <p className="prose">{narrate({text:c?c.text:v.prompt,who:g.me.name},pref.person)}</p>
 <div className="decisions popDecisions">{buttons.map((a,j)=><button key={j} onClick={()=>commit(a)}><span>{'ABCDE'[j]}</span>{a.act}</button>)}</div>
 <div className="line"><small>回应不额外消耗行动</small>{!mandatory&&<B click={close}>让它过去</B>}</div>
 </Modal>
}
function DayList(){
 const {g,commit}=ctx()
 return <><small>{M.meter(g)} · 每项消耗一次行动，偶尔会遇到一段小插曲。</small>
 <div className="grid dayActions">{R.daily(g).map(([act,type,id,val],j)=><B key={j} click={()=>commit({act,type,...id!=null?{id}:{},...val!=null?{val}:{}})}>{act}</B>)}</div></>
}
function StoryBook(){
 const {g,open,pref}=ctx(),list=R.pages(g).slice().reverse()
 return <>
 <small>有些选择会留下纪念品，也可能在多年后重新出现在故事里。展开一条记录，就能读到当时发生的事。</small>
 {!list.length&&<p>第一段故事会从你的第一次选择开始记下。</p>}
 {list.map(b=><Box key={b.code} l={b.title} tools={<small>{R.status(g,b)==='待选择'?'等待重逢':R.status(g,b)}</small>}>
 {b.steps.map((s,j)=><details key={j}><summary>{date(s.t)}　{s.label}</summary>{g.log[s.log]&&<Entry l={g.log[s.log]}/>}</details>)}
 {b.item&&<small>纪念 · {b.item}</small>}
 {R.status(g,b)==='下月续篇'&&<small>下个月起，再去相应的地方或找当时的人聊聊，可能会遇到续篇。</small>}
 </Box>)}
 <B i={History} click={()=>open('回放')}>查看完整回忆与分支</B></>
}
function Time(){
 let {g,commit}=ctx(),study=age(g)<3?S.add(g.me.birth,36):L.campus(g)?.end,[v,set]=use(iso(g.t+1440)+'T'+clock(g.t))
 return <><p>{date(g.t)}　{clock(g.t)}　{years(g)}</p><NextMonth/>{study>g.t&&<B i={GraduationCap} click={()=>commit({type:'快进',until:study,act:age(g)<3?'快进至入园':'快进至本学段毕业'})}>{age(g)<3?'快进至入园':'快进至本学段毕业'} · {date(study)}</B>}<MonthSettings/><div className="grid">{[['一小时',60],['一天',1440],['一周',10080],['一个月',0,1],['一年',0,12],['五年',0,60]].map(([n,m,b])=><B key={n} click={()=>commit({type:'快进',minutes:m,months:b,act:'度过'+n})}>{n}</B>)}</div>
 <F l="指定时间" type="datetime-local" v={v} set={set}/><p className="hint">日程、重要年龄节点或家庭新成员到来时会停下。交给系统处理的事项会照常结算。</p>
 <B main click={()=>commit({type:'快进',until:dt(v),act:'推进时间'})}>推进到指定时间</B></>
}


function People(){
 let {g,commit,focus,god,see,open,confirm}=ctx(),[q,set]=use(''),[group,filter]=use('全部'),list=god?g.people:known(g)
 const groups=D.groups(g,list),[status,change]=use('不限')
 const src=p=>D.source(g,p)
 let ps=list.filter(p=>((god||!p.kin||!g.hidden.includes('身世')?p.name+p.role+(p.previousName||'')+(p.circle?.origin||'')+L.schoolLabel(g,p):'家人')+p.gender+A.publicType(g,p)+(p.household||'')+(D.relationship(g,p)?.title||'')+src(p).group+(src(p).place||'')).replaceAll(' ','').toLowerCase().includes(q.replaceAll(' ','').toLowerCase())&&(group==='全部'||group==='家人'&&D.familyMember(g,p)||group!=='家人'&&src(p).group===group)&&(status==='不限'||status==='在世'&&!p.dead||status==='已故'&&p.dead||status==='情缘'&&L.eligible(g,p)))
 if(group==='家人')ps=D.familyFirst(g,ps)
 const show=()=>{focus(0);filter('全部');see(!god)}
 return <div className="pane">
 <div className="line"><h2>来往的人</h2><B i={god?EyeOff:Eye} on={god} click={show}>{god?'退出全知':'上帝视角'}</B></div>
 {g.env.abo&&<div className="row"><B i={Heart} click={()=>open('双人匹配')}>{god?'全知 · 任意两人匹配':'匹配中心'}</B><B i={Flower2} click={()=>open('分化档案')}>分化档案</B></div>}
 {god&&<p className="hint">正在查看真实经历与内心。退出后不会改变角色记忆。</p>}
 <>
 {g.v5At!=null&&Names.renewable(g).length>0&&<B i={RefreshCw} click={()=>confirm('整理旧档姓名','按照第一性别为旧档中的随机人物重新取名，保留原姓氏、关系和旧记录。已编辑的人物和自定义家庭保留现名。',()=>commit({type:'整理姓名'}))}>整理旧档随机姓名</B>}
 <div className="rosterQuery"><F aria-label="搜索关系" placeholder="姓名、家境、学校、等级或地点" v={q} set={set}/><F aria-label="关系状态" v={status} set={change} opts={[[ '不限','全部状态'],...age(g)>=18?['情缘']:[],'在世','已故']}/></div>
 <div className="sourceTabs"><Chips list={['全部',...groups]} v={group} set={filter}/></div>
 <small>共 {ps.length} 人 · {god?'全世界':'按初识时的学段或地点归类'}{group==='俱乐部'?' · 含已退出的俱乐部':''}</small>
 {ps.some(p=>D.relationship(g,p))&&<div className="loveKey"><span>配偶</span><span>恋人或已确认的交往对象</span></div>}
 {status==='情缘'&&<small>这里显示已结识、可以发展感情的成年人。共同爱好和相处经历会影响邀约，彼此都能拒绝。</small>}
 {!ps.length&&<p className="hint">{D.stages.includes(group)?'在养成页参加社团或结交同学。':group==='职场'?'入职后，可以在这里看到新同事。':'还没有符合条件的人。'}</p>}
 <div className="grid people">{ps.map(p=><Contact key={p.id} p={p} romance={status==='情缘'}/>)}</div>
 {god&&<Box l="人物之间" sub="已形成的关系与隐秘往来">{g.ties.slice().reverse().map((o,j)=><p key={j}>{date(o.t)} · {find(g,o.a)?.name||g.me.name}与{find(g,o.b)?.name||g.me.name} · {o.kind}</p>)}</Box>}
 </>
 </div>
}
function Person({p}){
 let {g,commit,focus,god,open,jump,confirm}=ctx(),a=age(g,p),n=god?p.name:label(g,p),pair=p.mate===g.me.id
 function action(type,val,act=type){commit({type,val,id:p.id,act:act+' · '+label(g,p)})}
 return <>
 <div className="line"><B i={UsersRound} click={()=>open('')}>返回</B><small>{p.dead?'已故':p.known?'已相识':'尚未相识'}</small></div>
 <Box l={n+' · '+years(g,p)} sub={(p.kin&&!god&&g.hidden.includes('身世')?'家人':p.role)+'　'+p.gender+'　'+p.job+'　'+p.nature}>
 <BondLabel p={p}/><Gender p={p}/><SourceLine p={p} detail/><p>{p.look}</p><BodySummary p={p}/>{p.caregiver&&<small>日常照护者</small>}
 {g.env.abo&&<><small>{(god||A.ao(g.me,p)&&A.hasTest(g.me,p))&&p.abo?.profile?'　'+p.abo.profile.note:''}</small>{(god||A.ao(g.me,p)&&A.hasTest(g.me,p))&&p.abo?.profile&&<small>气息强度 {p.abo.profile.intensity}　感知 {p.abo.profile.sensitivity}　控制 {p.abo.profile.control}</small>}
 {P.candidate(g,p)&&!!p.abo?.kind&&!!g.me.abo.kind&&!p.kin&&!p.professional&&p.known&&!p.dead&&<B i={Heart} click={()=>open('双人匹配')}>{A.ao(g.me,p)?A.hasTest(g.me,p)?'查看匹配报告':'邀请匹配检测':'查看感情契合度'}</B>}</>}
 {(god||!p.kin||!g.hidden.includes('身世'))&&<PersonBio p={p}/>}
 <Meter n="我的亲近感" v={p.close}/>{god&&<><Meter n="对方的好感" v={p.toward}/><Meter n="信任" v={p.trust}/></>}
 {p.known&&!p.dead&&!g.me.dead&&<div className="row"><B main i={MessagesSquare} click={()=>action('相处')}>相处</B>{p.circle&&!p.block&&age(g)>=3&&<B i={BookOpen} click={()=>action('互助',null,L.teamwork(g,p))}>{L.teamwork(g,p)}</B>}<B i={Heart} click={()=>action('照护')}>陪伴照护</B></div>}</Box>
 {p.role==='子女'&&!p.dead&&a<18&&<ChildPanel p={p}/>}
 <Rhythm p={p}/>
 {P.candidate(g,p)&&<Evening p={p}/>}
 {age(g)>=12&&age(g)<18&&a>=12&&a<18&&Math.abs(a-age(g))<=2&&p.known&&!p.kin&&!p.dead&&<B click={()=>action('青春选择',2,'递一张心意纸条')}>递一张心意纸条</B>}
 {L.eligible(g,p)&&<Box l={'情缘 · '+L.heart(g,p).stage} sub="对方可能拒绝，也有自己的感情生活。"><Court p={p}/><div className="row">
 {(pair?['约会',...p.state==='配偶'?[]:['求婚'],'分开']:g.me.connections?.includes(p.id)?['约会','分开']:['表白','秘密交往']).map(v=><B key={v} click={()=>confirm(v,'向'+n+'表达这个选择？',()=>action('亲密',v,v))}>{v}</B>)}
 {pair&&!g.preg&&V.reason(g,p)&&<small>{V.reason(g,p)}</small>}
 {pair&&!V.reason(g,p)&&['计划生育','暂不计划'].map(v=><B key={v} click={()=>confirm('家庭计划','模拟这段共同生活中的一次生育可能，包含意外情况。',()=>action('生育',v,v))}>{v}</B>)}</div></Box>}
 {P.links(g,p)&&<B main i={Heart} click={()=>open('私人生活')}>私人生活 · {n}</B>}
 <Box l="共同记忆">{p.memory.filter(o=>god||o.who===g.me.id).slice().reverse().map((o,j)=><p key={j}>{date(o.t)}　{o.act}</p>)}{!p.memory.length&&<small>还没有一起经历的事情。</small>}</Box>
 {god&&<Box l="真实经历与内心"><p>{p.mind}</p><small>{p.mate?'伴侣 · '+(pair?g.me.name:find(g,p.mate)?.name):'没有登记的伴侣'}</small>{[...p.past,...p.secret].map((s,j)=><p key={j}>{s}</p>)}<B i={PenLine} click={()=>open('上帝控制台')}>修改人物</B></Box>}
 </>
}


function World(){
 const {g,commit,open,jump,setTopic}=ctx(),[i,tab]=use(0),[time,set]=use(iso(g.t+1440)+'T'+clock(g.t)),[text,edit]=use(''),[n,num]=use(100)
 let a=age(g),cash=!g.hidden.includes('家境')
 return <div className="pane"><div className="line"><h2>{L.town(g)}</h2><small>剩余 {M.left(g)} 次行动</small><B i={CalendarClock} click={()=>open('推进时间')}>推进时间</B></div>
 <Tabs list={['地点','日程','学业职业','经济',g.env.abo?'制度':'纪事']} v={i} set={tab}/>
 {i===0&&<>
 <div className="row">{g.env.abo&&<><B i={Flower2} main click={()=>open('分化档案')}>分化档案</B><B i={BriefcaseBusiness} click={()=>open('职业与制度')}>ABO 职业</B></>}<B i={Home} click={()=>open('家庭日常')}>家庭日常</B></div>
 {a<2&&<small>现在还需要大人陪伴。满两岁后可以自己探索地图。</small>}
 <div className="mapgrid">{places(g).map((_,j)=>{let v=L.location(g,j),I=[Home,MapPin,GraduationCap,BookOpen,TreeDeciduous,ShoppingBag,Heart,BriefcaseBusiness][j];return <button className={g.loc===j&&!g.me.spot?'on':''} key={j} disabled={a<2||g.loc===j&&!g.me.spot} onClick={()=>commit({type:'出行',val:j,act:'前往'+v})}><I/><b>{v}</b><small>{g.loc===j&&!g.me.spot?'在这里':a<2?'尚年幼':'前往 · 1 次'}</small></button>})}</div>
 <VenuePanel/><Box l={'此刻 · '+(g.me.spot||L.location(g))} sub={known(g).filter(p=>!p.dead&&L.present(g,p)).map(p=>label(g,p)).join('、')||'没看见熟悉的身影。'}>
 <LocalActivities shop={()=>open('商店')}/></Box></>}
 {i===1&&<>
 <Box l="我的日程"><F l="时间" type="datetime-local" v={time} set={set}/><div className="row"><F v={text} set={edit} placeholder="写一件要记得的事"/><B i={Plus} click={async()=>{if(await commit({type:'日程',until:dt(time),val:text,act:'安排 · '+text},true))edit('')}}>添加</B></div>
 {g.calendar.slice().sort((a,b)=>a.t-b.t).map((o,j)=><div className="line" key={j}><div><b>{o.text}</b><small>{date(o.t)} {clock(o.t)}</small></div>{o.done?'已到时':<div className="row"><B click={()=>commit({type:'快进',until:o.t})}>快进</B><B i={X} tip="取消安排" click={()=>commit({type:'取消安排',val:g.calendar.indexOf(o)},true)}/></div>}</div>)}</Box><Auto/></>}
 {i===2&&<><div className="row">{['学业','留学','职业'].map((x,j)=><B on={false} key={x} click={()=>open(x)}>{x}</B>)}</div><School/><Career/></>}
 {i===3&&<><Box l={cash?'可用资金 · '+g.cash.toLocaleString('zh-CN')+g.c.unit:'家境已隐藏'} tools={<B i={ShoppingBag} click={()=>open('随身物品')}>物品</B>}>
 {cash&&<><small>负债 {g.debt} {g.c.unit}　·　{g.auto.includes('收支')?'每月自动结算生活费用':'手动收支'}</small>{a>=18&&<div className="row"><F num v={n} set={num}/>{['借款','还款'].map(k=><B key={k} click={()=>commit({type:k,val:n},true)}>{k}</B>)}</div>}
 <details><summary>收支明细 · {g.ledger.length} 笔</summary>{g.ledger.slice().reverse().map((o,j)=><div className="line" key={j}><small>{iso(o.t)}　{o.why}</small><b>{o.n}</b></div>)}</details></>}
 </Box><Box l="商店">{S.stock(g).map(([name,n],j)=><div className="line" key={name}>{name}<B click={()=>commit({type:'购买',val:j,act:'买下'+name},true)}>{price(g,n)} {g.c.unit} · 买入</B></div>)}</Box></>}
 {i===4&&<>{g.env.abo&&<Box l={g.env.system} sub={A.publicRules(g.env)}><B click={()=>open('职业与制度')}>查看岗位与考核</B></Box>}<Box l={S.eras[g.c.era]}><p>{T.hiddenFamily(g)||g.home.reason&&!g.home.seen?g.env.kind:g.c.world||g.c.town+'，'+S.yr(g.t)+' 年。'}</p><small>{g.c.rules||'世界自然演化。'}</small>{g.news.map((o,j)=><p key={j}>{o.date} · {o.text}</p>)}</Box><Box l={'传闻与口碑 · '+g.rep}>{g.rumors.length?g.rumors.slice().reverse().map((o,j)=><p key={j}>{date(o.t)}　{o.text}</p>):<small>暂时没有听到什么风声。</small>}</Box></>}
 </div>
}
function Auto(){const {g,commit}=ctx();return <Box l="自动托管" sub="选中后交给程序处理，时间暂停时不结算。"><div className="row chips">{S.auto.map(t=><B key={t} on={g.auto.includes(t)} click={()=>commit({type:'托管',val:t,act:'调整托管 · '+t},true)}>{t}</B>)}</div></Box>}
function Self(){
 let {g,open,confirm,commit,cur,navigate}=ctx(),m=g.me
 return <div className="pane">
 <Box l={m.name+' · '+years(g)} sub={m.gender+'　'+m.nature+'　'+(g.work||m.job)} tools={g.image&&!g.hidden.includes('外貌')&&<img src={g.image} className="avatar" alt="当前形象"/>}>
 <Gender p={m}/><p>{g.hidden.includes('外貌')?'外貌未知':m.look+' · '+g.wear}</p>
 <HeightView/><BodyLink/><PrivateLinks/><small>天赋　{g.hidden.includes('天赋')?'未揭晓':m.talent.join('、')||'暂无'}</small>
 <div className="grid">{[['健康',g.hp],['精力',g.energy],['心情',g.mood],['学识',g.skill]].map(([n,v])=><Meter n={n} v={v} key={n}/>)}{!g.hidden.includes('属性')&&S.rules(m.stats).filter(s=>!s.secret).map(s=><Meter key={s.n} {...s}/>)}</div></Box>
 <div className="grid">{g.env.abo&&<><B i={Flower2} main click={()=>open('分化档案')}>分化档案</B><B i={Heart} click={()=>open('双人匹配')}>双人匹配</B><B i={BriefcaseBusiness} click={()=>open('职业与制度')}>职业与制度</B></>}<B i={Home} click={()=>open('家庭日常')}>家庭日常</B>{[['随身物品',ShoppingBag],['上帝控制台',Eye],['存档',Save],['设置',Settings],['接续人生',UsersRound]].map(([t,I])=><B key={t} i={I} click={()=>open(t)}>{t}</B>)}</div>
 <Box l="过去与家人">{(T.hiddenFamily(g)?[]:m.past).map((s,j)=><p key={j}>{s}</p>)}
 <FamilyCircle/>
 {g.hidden.includes('身世')?<small>身世未揭晓。</small>:<>{g.c.notes&&!T.hiddenFamily(g)&&!g.home.successor&&(!g.home.reason||g.home.seen)&&<p>{g.c.notes}</p>}{known(g).filter(p=>p.kin).map(p=><div className="line" key={p.id}><B click={()=>open('人物手记',p.id)}>{p.role} · {p.name}</B><small>{years(g,p)}{p.dead?' · 已故':''}</small></div>)}</>}
 {g.preg&&<p>孕程中 · 预计 {date(g.preg.due)} 迎接新成员</p>}
 {age(g)>=18&&!m.dead&&<B i={Baby} click={()=>confirm('收养','让新的家庭成员加入这段人生？',()=>commit({type:'收养'}))}>收养孩子</B>}</Box>
 <Auto/><B i={Home} click={()=>navigate('home')}>返回主页</B><small>{cur.temporary?'临时模式，请导出备份':'本机已保存'} · {g.ops.length} 回合</small>
 </div>
}
function Bag(){
 let {g,commit,confirm}=ctx(),[id,set]=use(0),[place,P]=use('全部')
 return <><PrivateLinks/><SpecialBag/><Chips list={['全部','随身','衣柜','房间','已转出']} v={place} set={P}/>
 <F l="赠送对象" num v={id} set={set} opts={[[0,'选择人物'],...known(g).filter(p=>!p.dead).map(p=>[p.id,label(g,p)])]}/>
 {g.items.filter(o=>!o.special).filter(o=>o.out?place==='已转出':place==='全部'||place===o.place||place==='房间'&&['窗台','床头','书架'].includes(o.place)).map(o=><Box key={o.id} l={o.name} sub={o.place+' · '+o.from}>
 {!o.out&&o.place!=='穿着'&&<div className="row chips">{[o.type==='衣着'?'穿着':'使用','随身','衣柜','窗台','床头','书架','赠送','丢弃'].filter(t=>t!==o.place).map(t=>{const fn=()=>commit({type:'物品',val:t,item:o.id,act:t+' · '+o.name,id},true);return <B key={t} disabled={t==='赠送'&&!id} click={()=>['赠送','丢弃'].includes(t)?confirm(t,'确认'+t+o.name+'？',fn):fn()}>{t}</B>})}</div>}</Box>)}
 <small>在世界页的经济栏购买物品。选择窗台、床头或书架可以布置房间。</small></>
}
function Memo(){
 let {g,cur,branch,pref}=ctx(),[q,search]=use(''),[i,tab]=use(0),[y,year]=use(''),[group,filter]=use('全部')
 let logs=g.log.map((l,j)=>({...l,j})).filter(l=>(group==='全部'||group===category(l))&&(!y||String(yrOf(l.start??l.t))===y)&&[l.act,l.who,l.text,...l.fx,date(l.start??l.t),iso(l.start??l.t),find(g,l.subject)?.name].join(' ').includes(q)),books=g.years.filter(o=>(o.y+o.who+o.text).includes(q))
 function yrOf(t){return S.yr(t)}
 const exportText=()=>download(g.me.name+(i?'的年度回忆':'的人生记录'),i?books.map(o=>o.y+'年 · '+o.who+'\n'+o.text+'\n'+o.fx.join(' ')).join('\n\n'):logs.map(l=>date(l.start??l.t)+' '+clock(l.start??l.t)+'　'+l.who+'\n'+l.act+'\n'+narrate(l,pref)+'\n'+l.fx.join(' ')).join('\n\n'))
 return <><Tabs list={['全部回合','年度回忆']} v={i} set={n=>{tab(n);year('');search('')}}/>
 <div className="row"><F v={q} set={search} placeholder="查找人物、日期、剧情…"/><B i={Download} click={exportText}>导出文本</B></div>
 {!i?<><Chips list={['全部','日常','人际','学业','事业','家庭','ABO','事件']} v={group} set={filter}/><small>共 {logs.length} 条。回到过去会创建平行分支，原档保留。</small>{y&&<B click={()=>year('')}>取消年份筛选 · {y}</B>}
 {logs.reverse().map(l=><Box key={l.j}><Entry l={l}/><div className="row"><B i={GitBranch} click={()=>branch(cur,l.j)}>从此处继续</B><B i={Dices} click={()=>branch(cur,l.j,true)}>从此处重抽未来</B></div></Box>)}</>:books.length?books.slice().reverse().map((o,j)=><Box key={j} l={o.y+'年 · '+o.who}><p>{o.text}</p><small>{o.fx.join(' · ')}</small><B click={()=>{tab(0);filter('全部');year(String(o.y));search('')}}>查阅当年原文</B></Box>):<p className="hint">每次跨过新年，都会自动整理上一年的回忆。尚无匹配记录。</p>}</>
}
function Inherit(){
 let {g,cur,commit,confirm,draft,open,save}=ctx(),[id,set]=use(0)
 return <><p>接管一位仍在世的人，继续同一个世界。系统会保留原人生快照。子女或伴侣承接家庭账目，其他人从独立财产开始。</p>
 <F l="接下来成为谁" num opts={[[0,'选择人物'],...g.people.filter(p=>!p.dead).map(p=>[p.id,label(g,p)+' · '+years(g,p)])]} v={id} set={set}/>
 <B main disabled={!id} click={()=>confirm('接续人生','将从新角色的视角继续，上一代的记忆不会自动转入。',async()=>{await save(copy(cur,g.me.name+' · 接管前'));await commit({type:'接管',id})})}>接管人物</B>
 <B click={()=>open('回放')}>回顾或重写过去</B><B click={()=>draft(null)}>新建另一段人生</B></>
}
function Console(){
 const {g,cur,pid,commit,branch,confirm,say,run}=ctx()
 const [id,set]=use(pid||g.me.id),[mode,M]=use('当前修改'),[at,A]=use(g.ops.length)
 let original=React.useMemo(()=>{let o=at===g.ops.length?g:S.replay(cur,at);let {ops,log,...d}=o;return d},[at,g])
 return <><p className="hint">这里会显示隐藏事实。查看不会改变角色认知。追溯改写将从指定回合另存，不覆盖原来的人生。</p>
 <Chips list={['当前修改','平行修改','追溯改写']} v={mode} set={m=>{M(m);A(g.ops.length);set(g.me.id)}}/>
 {mode==='追溯改写'&&<F l="选择历史节点" num opts={g.log.map((l,j)=>[j,date(l.t)+' · '+l.act.slice(0,18)])} v={at} set={A}/>}
 <Editor key={at} {...{original,mode,at,id,set}}/></>
}
function Editor({original,mode,at,id,set}){
 let {commit,branch,cur,confirm,run}=ctx(),[d,update]=use(()=>clone(original)),[raw,R]=use(''),[q,search]=use('')
 let p=find(d,id)||d.me,patch=v=>{R('');update({...d,...v})},edit=v=>p===d.me?patch({me:{...p,...v}}):patch({people:d.people.map(o=>o===p?{...o,...v}:o)})
 function apply(){
  let val=raw.trim()?JSON.parse(raw):d
  if(val.me.birth>val.t||val.preg?.due<=val.t||!Number.isInteger(val.t)||val.t<dt('0100-01-01')||val.t>dt('9998-01-01'))throw Error('请检查生日、世界时间与孕程。')
  if(val.me.job!==original.me.job)val.work=val.me.job
  if(!Object.keys(original).every(k=>k in val)||['ops','log'].some(k=>k in val))throw Error('高级数据缺少字段或使用了保留项。')
  if(val.plan&&(val.plan.month!==M.monthKey(val.t)||val.plan.start>val.t))M.reset(val)
  verify({...cur,g:{...val,ops:[],log:[cur.g.log[0]]}})
  let command={type:'改写',val,act:'改写设定'}
  confirm('确认改写',date(val.t)+' · '+val.me.name+' · '+val.people.length+' 人 · 余额 '+val.cash+'。'+(mode==='当前修改'?'改动将写入当前人生，之前回合仍可回溯。':'将产生一条新分支。'),()=>mode==='当前修改'?commit(command):branch(cur,at,false,command))
 }
 return <>
 <Box l="世界与资料"><div className="grid">
 <F l="世界时间" type="datetime-local" v={iso(d.t)+'T'+clock(d.t)} set={v=>{if(v)patch({t:dt(v)})}}/>
 <F l="地点" v={d.c.town} set={town=>patch({c:{...d.c,town}})}/>
 {['cash','debt','hp','energy','skill','mood'].map((k,i)=><F key={k} num l={['资金','负债','健康','精力','学识','心情'][i]} v={d[k]} set={v=>patch({[k]:v})}/>)}</div>
 <F l="世界观" lines={2} v={d.c.world} set={world=>patch({c:{...d.c,world}})}/>
 <F l="社会规则" v={d.c.rules} lines={2} set={rules=>patch({c:{...d.c,rules}})}/><F l="家庭背景" v={d.c.notes} lines={2} set={notes=>patch({c:{...d.c,notes}})}/>
 <Universe c={d.c} update={c=>patch({c})} head/><Universe c={d.c} update={c=>patch({c})}/><HouseRules c={d.c} update={c=>patch({c})}/>
 <small>普通视角隐藏项</small><Chips list={S.hide} v={d.hidden} set={hidden=>patch({hidden})}/></Box>
 <F placeholder="查找所有人物" v={q} set={search}/>
 <F l={'人物 · '+(d.people.length+1)+' 人'} num v={p.id} set={set} opts={[d.me,...d.people].filter(o=>o===p||(o.role+o.name).includes(q)).map(o=>[o.id,o.name+' · '+o.role+' · '+years(d,o)])}/>
 <Box l={p.name+' · '+(p.dead?'已故':'在世')}><div className="grid">
 {['name','role','gender','job','nature','look',...p===d.me?[]:['close','trust','toward']].map((k,i)=><F key={k} num={i>5} l={['姓名','关系','性别','职业','气质','外貌','亲近','信任','对方好感'][i]} v={p[k]} set={v=>edit({[k]:v,...k==='name'?{manualName:true}:{}})}/> ) }
 <F type="date" l="生日" v={iso(p.birth)} set={v=>{if(v)edit({birth:dt(v)})}}/>
 </div>
 <HeightOverride d={d} p={p} edit={edit}/>
 {p===d.me&&<SurnamePatch d={d} patch={patch}/>}
 {p!==d.me&&<><Toggle v={p.known} set={known=>edit({known})}>主角认识此人</Toggle><F l="真实内心" lines={2} v={p.mind} set={mind=>edit({mind})}/></>}
 {p===d.me&&<><File image fn={async f=>patch({image:await avatar(f)})}>更新头像</File><F l="天赋 · 顿号分隔" v={p.talent.join('、')} set={s=>edit({talent:s.split('、')})}/><div className="grid">{p.stats.map((s,j)=><F key={j} num l={s.n} v={s.v} set={v=>edit({stats:p.stats.map(o=>o===s?{...o,v}:o)})}/>)}</div></>}
 <details><summary>真实经历和秘密</summary>{[...p.past,...p.secret,...p.memory.map(o=>o.act)].map((s,j)=><p key={j}>{s}</p>)}</details></Box>
 <details><summary>全局隐情 · {d.secrets.length}</summary>{d.secrets.map((s,j)=><p key={j}>{s}</p>)}</details>
 <details onToggle={e=>{if(e.currentTarget.open&&!raw)R(JSON.stringify(d,null,2))}}><summary>高级编辑 · 全部世界数据</summary><small>这里可直接修改角色、关系、规则、物品等。请先备份。手改数据可能令设定冲突，修改上方字段会刷新此处。</small><textarea rows={10} value={raw} onChange={e=>R(e.target.value)}/></details>
 <B main i={Save} click={()=>run(apply)}>预览并保存</B></>
}
createRoot(document.getElementById('life')).render(<App/>)

function HeightField({l,v,set}){
 return <F l={l+' · cm'} type="number" step="0.1" min={20} max={500} placeholder="自动生成" v={v} set={n=>set(n===''?'':Number(n))}/>
}
function HeightOverride({d,p,edit}){
 const [v,set]=use(''),{run}=ctx(),a=T.exactAge(d,p)
 return <Box l={'身高 · '+T.physical(d,p)?.now+' cm'} sub={'成年预期 '+T.physical(d,p)?.target+' cm'}>
 <div className="row"><HeightField l="更改成年身高" v={v} set={set}/><B disabled={!v} click={()=>run(()=>{let q=clone(p);changeForecast(q,a,v,d.env.abo);edit({body:q.body});set('')})}>应用到草稿</B></div>
 {d.env.abo&&p.abo&&<><small>第二性别 · {A.publicType(d,p)}</small><F l="重新指定分化结果" opts={['保留当前',...W.types]} v="保留当前" set={kind=>{if(kind==='保留当前')return
 if(a<p.abo.at){edit({abo:{...p.abo,plan:kind}});return}
 let q=clone(p);A.retype(d,q,kind);edit({abo:q.abo})}}/>
 {A.rank(d,p)&&<F l="信息素等级" opts={A.ranks} v={A.rank(d,p)} set={rank=>{let q=clone(p);A.regrade(d,q,rank);edit({abo:q.abo})}}/>}
 {p.abo.profile&&<F l="信息素气味" v={p.abo.profile.note} set={note=>edit({abo:{...p.abo,profile:{...p.abo.profile,note}}})}/>}</>}
 </Box>
}
function SurnamePatch({d,patch}){
 let father=d.people.find(p=>W.fatherRole(p.role)&&W.surname(d.me.name)!==W.surname(p.name))
 if(!father)return null
 let f=W.alignName(father,d.me.name)
 return <Box l="父亲姓氏" sub={'原名 '+father.name+'，可改为 '+f.name+'。旧剧情仍会保留原名。'}><B click={()=>patch({people:d.people.map(p=>p.id===f.id?f:p)})}>父亲跟随主角改姓</B></Box>
}
function HeightView(){
 let {g}=ctx(),v=T.physical(g),a=age(g)
 if(!v||g.hidden.includes('外貌'))return null
 let hide=g.hidden.includes('潜力')||g.hidden.includes('身世')
 return <details className="heightPanel"><summary>身高 {v.now} cm　{hide?'':(a<20?'成年预期 ':'成年身高 ')+v.target+' cm'}</summary>
 {g.me.body.recalculated&&!hide&&<small>升级时已按 Alpha 的体格重新估计身高。以往测量记录保留原值。</small>}
 <small>{hide?'潜力已隐藏。':v.fixed?'已指定成年身高。':a<20?'游戏估算范围 '+v.low+' 至 '+v.high+' cm。模拟会参考遗传、休息、活动和长期健康。':'已完成生长。'}</small>
 {g.me.body.marks.slice().reverse().map((m,i)=><div key={i} className="line"><small>{date(m.t)} · {m.age} 岁</small><b>{m.height} cm</b></div>)}</details>
}
function Universe({c,update,head=false}){
 const s=W.setting(c),o=c.setting||{},patch=d=>update({...c,setting:{...o,...d}})
 const list=(k,l,opts,base)=><F l={l} opts={opts} v={o[k]||base||'自动'} set={x=>patch({[k]:x})}/>
 const plain=(k,l,placeholder,num=false)=><F l={l} v={o[k]} type={num?'number':'text'} placeholder={String(placeholder)} set={v=>patch({[k]:v})}/>
 if(head)return <><div className="line"><b>世界观</b><small>与时代独立选择</small></div>
 <div className="worldpick">{[['自动','从文字识别',Compass],['普通','常规人生',Sprout],['ABO','分化与制度',Flower2]].map(([v,t,I])=><button className={(o.social||'自动')===v?'selected':''} aria-pressed={(o.social||'自动')===v} key={v} onClick={()=>patch({social:v})}><I size={22}/><b>{v}</b><small>{t}</small></button>)}</div>{s.abo&&<p className="hint">已启用 ABO · {A.varyAge(c,s)?'13–18':s.marker} 岁分化 · {s.system}。下方可调整制度和概率，主角页可自定第二性别和信息素。</p>}</>
 return <>
 {s.abo&&<Box l="ABO 社会制度" sub={A.publicRules(s)}>
 <Chips list={A.systems} v={s.system} set={system=>patch({system})}/>
 <div className="grid"><Toggle v={A.varyAge(c,s)} set={varyAge=>patch({varyAge,diffAge:varyAge?null:s.marker})}>13–18 岁间自然分化</Toggle>{!A.varyAge(c,s)&&plain('diffAge','指定分化年龄',s.marker,true)}{list('beta','Beta 的信息素',A.scentRules,s.beta)}</div>
 <details><summary>随机分化概率 · {s.odds.join(' / ')}%</summary><small>合计应为 100%。主角和家人指定的结果优先。</small>
 <div className="row">{W.types.map((v,i)=><F key={v} num min={0} max={100} l={v+' %'} v={s.odds[i]} set={x=>patch({odds:s.odds.map((n,j)=>i===j?x:n)})}/>)}</div>
 <B click={()=>patch({odds:[25,50,25],system:'',beta:'',diffAge:''})}>还原自动识别</B></details></Box>}
 <RuleControls rule={o} patch={patch} abo={s.abo}/><details><summary>场景与行动 · {s.kind}</summary>
 <div className="grid">{list('kind','生活环境',W.examples)}
 {plain('home','家中地点',s.places[0])}{plain('site','练习地点',s.places[4])}{plain('school','学校名称',s.places[2])}{plain('schoolAge','入学年龄',s.schoolAge,true)}
 {plain('action','常用练习',s.action)}{plain('skill','练习技能',s.skill)}{plain('price','物价倍率',1,true)}{plain('jobs','常见职业',s.jobs.join('、'))}</div>
 <small>这些设置会应用到行动选项、地图、职业和时间节点。</small></details></>
}
function HouseRules({c,update}){
 let o=c.setting||{},s=W.setting(c),set=d=>update({...c,setting:{...o,...d}})
 return <details><summary>{s.marriage} · {s.care} · {s.contact}</summary><small>按家庭背景识别，展开后可以逐项指定。专业照护会优先从家人列表选择已有照护者，未成年时若缺少则自动生成。</small>
 <div className="grid">{[['marriage','父母关系',W.couples],['care','主要照护',W.careTypes],['contact','父母陪伴',W.contacts],['trade','家庭行业',W.trades]].map(([k,l,values])=><F key={k} l={l} opts={values.map(v=>v==='自动'?[v,'自动 · '+s[k]]:v)} v={o[k]||'自动'} set={x=>set({[k]:x})}/>)}
 <F l="家中常做的事" v={o.familyAction} placeholder={s.activity[1]} set={familyAction=>set({familyAction})}/></div>
 <small>手填的资金不会被改动。生活条件影响每月家庭收入，照护安排会影响开支。</small></details>
}
function IdentityEditor({c,patch}){
 let q=c.scent||{},set=d=>patch({scent:{...q,...d}})
 return <Box l="第二性别与信息素" sub="第二性别独立于性别。可以预先指定、随机生成，或等分化当天亲自选择。">
 <Chips list={['随机','自己决定',...W.types]} v={c.secondary||'随机'} set={secondary=>patch({secondary})}/>
 <GradeField kind={c.secondary} value={q.rank} set={rank=>set({rank})}/>
 <div className="grid"><F l="气味类型" opts={[['','自动生成'],...A.scents]} v={q.family} set={family=>set({family})}/>
 <F l="个人气味" disabled={q.family==='无气味'} placeholder="留空随机，如雨后白茶" v={q.note} set={note=>set({note})}/></div>
 <div className="grid">{[['intensity','气息强度'],['sensitivity','气味感知']].map(([k,t])=><F key={k} type="number" l={t+' · 0–100'} placeholder="随机" v={q[k]} min={0} max={100} set={v=>set({[k]:v})}/>)}</div>
 <small>分化后公开第二性别和等级，具体气味与感知资料仍需了解。Alpha 的身高和力量偏高，手填身高优先。</small></Box>
}
function Preview({c}){
 let s=W.setting(c),hide=c.hidden.includes('身世')
 return <Box l="本局生效的规则" sub={W.shortSetting(s,c.hidden)}>
 {s.abo&&<p>{A.varyAge(c,s)?'13–18':s.marker} 岁分化 · {s.system} · 信息素等级 {c.secondary==='Beta'?'不分级':c.scent?.rank?c.scent.rank+' 级（仅 A/O）':'按比例生成'}。{A.publicRules(s)}</p>}
 {!c.hidden.includes('家境')&&<p>家庭条件 · {s.level}　{W.wealth(s.level)[3]}</p>}
 {!hide&&<p>{s.marriage} · {s.care}。{s.busy?'日常联络可能得不到及时回应。':''}{s.care==='专业照护'?'未成年时会有专门的照护者。':''}</p>}
 <small>未识别的描述会保存在设定中。可在世界或家庭页调整实际采用的规则。</small></Box>
}

function HomePanel(){
 const {g,commit,open}=ctx(),h=T.carer(g),parents=T.parentList(g),a=age(g),x=g.home,s=g.env,act=(type,id,act)=>commit({type,id,act})
 return <><FamilyFile/><Box l={x.successor?'新的生活':a<18?'谁在身边':'成长往事'} sub={x.successor?'接管后按新人物的关系继续。':s.care+' · '+s.contact}>
 {h&&<div className="line"><b>{label(g,h)} · {T.call(g,h)}</b>{a<18&&<B click={()=>act('依偎',h.id,a<2?'贴近熟悉的声音':'和照护者相处')}>相处</B>}</div>}
 {a<18&&!g.hidden.includes('家境')&&h?.professional&&<small>每月照护费 {price(g,80)} {g.c.unit} · {g.auto.includes('收支')?'自动结算':'暂由本人管理'}</small>}
 {!T.hiddenFamily(g)&&!x.successor&&<><small>{s.trade} · {s.level}　{g.c.setting?.familyAction||s.trade!=='日常'?'可练习'+s.activity[3]:''}</small>
 {a>=2&&<B click={()=>act('家学',h?.id,s.activity[a<5?0:1])}>{s.trade!=='日常'||s.homeWork?s.activity[a<5?0:1]:W.rich(s.level)?'上一节兴趣课 · '+price(g,50)+g.c.unit:W.modest(s.level)?'找找能再用的旧物':'一起核对功课'}</B>}</>}
 {x.seen&&!g.hidden.includes('身世')&&<p>已获知的往事 · {x.reason}</p>}</Box>
 {a>=2&&parents.length>0&&!g.hidden.includes('身世')&&<Box l="与家人的约定" sub={'主动联系 '+x.tries+' 次 · 赴约 '+x.met+' 次'}>
 {parents.map(p=><div key={p.id} className="line"><b>{p.role} · {p.name}</b><B click={()=>act('约见',p.id,'约见'+p.role)}>约见</B></div>)}
 {a>=8&&x.reason&&!x.seen&&<B click={()=>act('询问',parents[0].id,'问起父母的过去')}>问起父母的过去</B>}</Box>}
 <FamilyCircle/>
 <Box l="家庭手记">{x.records.length?x.records.slice().reverse().map((o,i)=><p key={i}><small>{date(o.t)}</small>{o.text}</p>):<small>日常陪伴和每次约见都会在这里留下记录。</small>}</Box>
 {!g.hidden.includes('身世')&&T.parentList(g).some(p=>W.fatherRole(p.role)&&W.surname(p.name)!==W.surname(g.me.name))&&<Box l="父亲与主角姓氏不同" sub="如果是旧档的自动姓名，可以在上帝控制台里选择「父亲跟随主角改姓」。"><B click={()=>open('上帝控制台')}>检查姓名</B></Box>}</>
}
function AboPanel(){
 const {g,commit,open,confirm}=ctx(),m=g.me,a=m.abo,v=a?.profile,n=age(g)
 if(!g.env.abo||!a)return <small>普通世界没有分化档案。</small>
 const send=(type,val,id,act=type)=>commit({type,val,id,act},true)
 return <>
 <div className="aboID"><Flower2/><small>{g.env.system}　·　{m.name}　·　{years(g)}</small><h2>{T.identity(g)}</h2><RankBadge p={m}/>
 <p>{v?v.family+' · '+v.note:'预计 '+a.at+' 岁分化'}</p>
 <small>{v?(a.verified?'已做职业登记':'尚未登记')+' · 第二性别与等级公开，详细报告私密':'分化前保留未知。到达分化日会自动停下。'}</small></div>
 {g.choice?.kind==='select'&&<Box l="等待你选择"><div className="row">{W.types.map((t,j)=><B key={t} click={()=>commit({type:'回应',val:j,act:'确定分化 · '+t})}>{t}</B>)}</div></Box>}
 {!!m.scents.length&&<details><summary>气味与童年记忆 · {m.scents.length}</summary>{m.scents.map((r,val)=><B key={val} click={()=>commit({type:'留香回忆',val})}>{date(r.t)} · {r.story}</B>)}</details>}
 {!v&&n>=10&&!m.screened&&<B click={()=>send('筛查')}>成长筛查与跟踪</B>}
 {m.familyResponse&&<small>{m.familyResponse}</small>}
 {v&&<Box l={A.rank(g,m)?'信息素 · '+A.rank(g,m)+' 级 · 扩散 '+v.range+' 米':'信息素特征'} sub="强度是气息浓淡。感知影响辨香和外出时的感官负担，控制能减轻气息对周围人的影响。">
 <div className="grid">{[['气息强度',v.intensity],['气味感知',v.sensitivity],['气息控制',v.control],['感官疲劳',a.load]].map(([t,x])=><Meter n={t} v={x} key={t}/>)}</div>
 {n>=5&&<div className="row"><B click={()=>send('气息训练','辨香',0,'练习辨香')}>练习辨香</B><B click={()=>send('气息训练','调节',0,'练习气息调节')}>调节气息</B><B click={()=>send('休息')}>安静休息</B></div>}</Box>}
 <Box l={g.env.system} sub={A.publicRules(g.env)}><Meter n="制度知识" v={a.knowledge}/>
 <div className="row">{n>=5&&<B click={()=>send('制度课')}>学习制度</B>}<B click={()=>open('职业与制度')}>查看职业条件</B>
 {n>=18&&v&&<B click={()=>open('双人匹配')}>匹配中心</B>}</div>
 {n>=18&&v&&<B click={()=>confirm('职业登记',a.verified?'撤回后部分岗位需要重新登记才能应聘。':'允许职业审核使用个人资料，其他人无法查看检测报告。',()=>send('登记'))}>{a.verified?'撤回职业登记':'授权职业登记'}</B>}</Box>
 <PrivateLinks/>
 {!!a.events.length&&<details><summary>分化与社会记录 · {a.events.length}</summary>{a.events.slice().reverse().map((e,i)=><p key={i}><small>{date(e.t)} · {e.title}</small>{e.text}</p>)}</details>}</>
}
function CareerPanel(){
 const {g,commit,confirm,open}=ctx(),a=g.me.abo,n=age(g),s=g.env
 if(!a||!s.abo)return null
 return <><Box l={s.system} sub={A.publicRules(s)}>
 <div className="tags"><span>学识 {Math.round(g.skill)}</span><span>制度知识 {a.knowledge}</span><span>家族支持 {a.support}</span></div>
 <small>年满 18 岁可以应聘，手动工作按月薪折算，自动工作每月结算。以下为本世界的虚构职位。</small>
 <div className="row"><B click={()=>open('分化档案')}>训练与登记</B>{n>=5&&<B click={()=>commit({type:'制度课'},true)}>制度课</B>}</div></Box>
 {A.jobs(g).map(j=><Box key={j.code} l={j.title} tools={<small>月薪 {price(g,j.salary)} {g.c.unit}</small>} sub={j.desc}>
 {s.system==='分型管理'&&<small>{j.prefer} 优先 · 跨型可考核</small>}
 <p>{j.reasons.length?'还需要'+j.reasons.join('、')+'。':n<18?'满足能力要求，成年后可以申请。':'已满足任职要求。'}</p>
 {a.profile&&<small>综合考核 {j.score} / 100　及格 {j.threshold}　{j.passed?'已持证':'成绩由学识、制度知识与专项能力决定'}</small>}
 {n>=18&&a.profile&&<div className="row">{!j.passed&&<B click={()=>commit({type:'岗位考核',val:j.code,act:j.code+'考核'},true)}>参加考核</B>}<B main disabled={!!j.reasons.length||g.work===j.title} click={()=>confirm('签署聘书','确认将目前职业变更为'+j.title+'？',()=>commit({type:'岗位申请',val:j.code,act:'入职'+j.title}))}>{g.work===j.title?'在职':'确认入职'}</B></div>}</Box>)}</>
}
function MatchPanel(){
 const {g,god,pid,confirm,commit}=ctx(),m=g.me,ps=[m,...g.people].filter(q=>q.abo?.profile&&P.adult(g,q)&&(god||q===m||P.candidate(g,q)))
 const [one,set1]=use(ps.includes(m)?m.id:ps[0]?.id),[two,set2]=use(pid||0)
 if(!g.env.abo||!god&&!ps.includes(m))return <Box l="匹配中心" sub="成年并完成分化后可以自主登记。"/>
 const p=ps.find(q=>q.id===one)||ps[0],others=ps.filter(z=>z!==p),q=others.find(z=>z.id===two)||others[0]
 if(!q)return <>{!god&&<Center/>}<small>还没有能一起比对的熟人。</small></>
 const recent=!god?p.abo.requests.slice().reverse().find(e=>e.id===q.id):null,wait=recent&&recent.t+10080>g.t
 const ao=A.ao(p,q),rec=ao&&A.hasTest(p,q),score=ao?(god?A.matchScore(g,p,q):rec?.score):null,opts=people=>people.map(u=>[u.id,u.name+' · '+A.publicType(g,u)+' · '+years(g,u)]),h=D.harmony(g,p,q)
 return <>
 <Box l={god?'上帝视角 · 两人比对':'两人比对'} sub={god?'查看不会生成共同记忆或替他们授权。':'仅 AO 之间存在信息素匹配。感情契合度会随生活经历变化。'}>
 <div className="grid"><F l="第一人" num disabled={!god} v={p.id} set={set1} opts={opts(ps)}/><F l="第二人" num v={q.id} set={set2} opts={opts(others)}/></div>
 {!ao?<><div className="matchDisplay"><Heart/><strong>{h.total}%</strong><b>感情契合度</b></div>
 <Meter n="性格互补" v={h.personality}/><Meter n="价值观" v={h.values}/><Meter n="生活习惯" v={h.habit}/></>:score!=null?<><div className="matchDisplay"><Heart/><strong>{score}%</strong><b>{A.matchText(score)}</b><small>{p.abo.profile.note}　与　{q.abo.profile.note}</small></div>
 <Meter n={p.name+'的舒适度'} v={A.comfort(g,p,q)}/>{god&&<Meter n={q.name+'的舒适度'} v={A.comfort(g,q,p)}/>}
 <small>感知、控制和疲劳会影响舒适度。好感、信任与意愿各自计算。</small></>:<>
 {q.testBand?.[p.id]!=null?<small>自测 · {D.band(q.testBand[p.id])}</small>:<B click={()=>commit({type:'试测',id:q.id,act:'和'+q.name+'自测'})}>邀请自测 · 仅显示区间</B>}
 {wait?<small>{date(recent.t+10080)} 后可以再邀请。</small>:<B main i={Heart} click={()=>confirm('申请共同检测','双方同意后，由分化中心出具准确数值。',()=>commit({type:'匹配检测',id:q.id,act:'与'+q.name+'进行匹配检测'}))}>邀请{q.name}到院检测</B>}</>}
 </Box>
 {!god&&<><Center/><Box l="我的检测记录">{m.abo.matches.filter(r=>A.ao(m,find(g,r.id))).map(v=><div key={v.id} className="line"><span>{find(g,v.id)?.name||'旧识'}</span><b>{v.score}%</b><small>{date(v.t)}</small></div>)}</Box></>}</>
}
function Gender({p}){
 const {g}=ctx()
 return <div className="sexInfo"><span>{g.env.abo?'第一性别':'性别'} · {p.gender||'未填写'}</span>{g.env.abo&&<><span>第二性别 · {T.identity(g,p)||'未分化'}</span><RankBadge p={p}/></>}</div>
}
function MonthStrip(){
 const {g,open}=ctx(),left=M.left(g),cycle=P.state(g),i=g.invitation,offer=i&&P.links(g,find(g,i.id))
 return <div className="monthStrip">
 <button className="budget" onClick={()=>open('推进时间')}><b>本月行动 {left} / {g.plan.total}</b><span className="slots" aria-hidden>{Array.from({length:g.plan.total},(_,j)=><i key={j} className={j<left?'remain':''}/>)}</span></button>
 {cycle&&<button className={cycle.hard?'urgent':''} onClick={()=>open('周期管理')}>{cycle.status}</button>}
 {offer&&<button className="urgent" onClick={()=>open('私人生活')}>收到邀约</button>}
 </div>
}
function NextMonth(){
 const {g,commit}=ctx()
 return <B main i={CalendarDays} disabled={g.choice?.kind==='select'} click={()=>commit({type:'快进',until:M.boundary(g.t),act:'进入下月'})}>进入下月{M.left(g)?' · 跳过剩余 '+M.left(g)+' 次':''}</B>
}
function MonthSettings(){
 const {g,commit}=ctx(),[v,set]=use(g.c.actions??4)
 return <Box l="生活节奏" sub={M.meter(g)+'。行动用完自动翻月。查看、购买、设置日程和处理重要节点不扣次数。'}>
 <div className="line"><F num l="每月行动次数 · 1 至 12" min={1} max={12} v={v} set={set}/><B disabled={v===(g.c.actions??4)} click={()=>commit({type:'月度设置',val:v,act:'每月行动 · '+v+' 次'},true)}>保存次数</B></div>
 <small>{g.plan.used||g.plan.start!==g.t?'更改从下月生效':'现在调整可立即生效'} · 下月 {g.c.actions??4} 次</small>
 <b>突发事件频率</b><Chips list={Scenes.frequencies} v={Scenes.frequencies[Scenes.frequency(g)]} set={x=>commit({type:'事件频率',val:Scenes.frequencies.indexOf(x)},true)}/>
 <small>关闭后仍保留重要人生节点。普通操作之间至少间隔一次行动。快进不会代替你回应邀约。</small></Box>
}
function PrivateLinks(){
 const {g,open}=ctx()
 return <div className="row">{P.careAge(g)&&<B i={Flower2} click={()=>open('周期管理')}>周期管理 · {P.state(g).status}</B>}
 {P.careAge(g)&&<B i={Home} click={()=>open('我的小窝')}>我的小窝</B>}
 {P.adult(g)&&<B i={Baby} click={()=>open('家庭计划')}>家庭计划</B>}
 {P.adult(g)&&<B i={Heart} click={()=>open('私人生活')}>私人生活{g.invitation?' · 有邀约':''}</B>}</div>
}
function SpecialBag(){
 const {g}=ctx()
 const list=P.supplies(g).map(([name])=>[name,P.items(g,name).length]).filter(([,n])=>n)
 return list.length?<Box l="专用收纳袋" sub="在对应的生活页面使用。"><div className="tags">{list.map(([name,n])=><span key={name}>{name} × {n}</span>)}</div></Box>:null
}
function Shop({kind}){
 const {g,commit}=ctx(),s=P.state(g)
 const usable=name=>P.eligibleMed(g,name)
 return <><small>购买与使用护理品不扣行动次数。{!g.hidden.includes('家境')&&'可用 '+g.cash+' '+g.c.unit}</small>
 {P.supplies(g).filter(x=>x[2]===kind).map(([name,n,type,desc])=>{
 const qty=P.items(g,name).length,cost=price(g,n)
 return <Box key={name} l={name+' · '+qty+' 件'} sub={desc}>
 <div className="row">
 <B click={()=>commit({type:'购买',product:name,act:'购入'+name},true)}>购入 · {cost}{g.c.unit}</B>
 {type==='周期用品'&&<B main disabled={!qty||!usable(name)} click={()=>commit({type:'使用护理品',val:name,act:'使用'+name},true)}>使用</B>}
 </div></Box>
 })}</>
}
function CyclePanel(){
 const {g,commit,open}=ctx(),s=P.state(g)
 if(!s)return <p>在 ABO 世界中，成年且已分化后开放。</p>
 const c=P.careOf(g.me)
 return <><Box l={A.publicType(g)+' · '+s.status} sub={s.eligible?'每 '+s.gap+' 天一次'+s.cycle+' · 这次持续 '+s.days+' 天':'目前没有周期负担'}>
 {g.me.unbindUntil>g.t&&<small>标记解除恢复中 · 至 {date(g.me.unbindUntil)}，期间不能再次标记。</small>}
 {s.eligible&&<><div className="tags"><span>预警 {date(s.warn)}</span><span>开始 {date(s.peak)}</span><span>结束 {date(s.end)}</span></div><small>手动照护会在预警和周期开始时暂停快进。自动照护优先使用库存，缺货时安排休养。</small>
 <Toggle v={s.auto} set={()=>commit({type:'调整照护'})}>自动照护 · 不自动购买</Toggle></>}
 <Meter n="感官疲劳" v={g.me.abo.load}/><small>耐受 {c.tolerance||0} / 10　依赖 {c.dependency||0}　{c.until>g.t?'缓解至 '+date(c.until):''}</small>
 <div className="row"><B disabled={!M.left(g)} click={()=>commit({type:'周期休养',act:'安排居家休养'})}>居家休养 · 1 次</B><B click={()=>open('私人生活')}>私人生活</B><B click={()=>open('我的小窝')}>我的小窝</B></div></Box>
 <h3>周期用品</h3><Shop kind="周期用品"/>
 <details><summary>照护记录</summary>{(P.careOf(g.me).history||[]).slice().reverse().map((e,j)=><p key={j}>{date(e.t)} · {e.name}</p>)}</details></>
}
function PrivatePanel(){
 const {g,pid,commit,confirm}=ctx(),d=P.profileOf(g.me),i=g.invitation,partners=g.people.filter(p=>P.links(g,p)),offer=i&&partners.find(p=>p.id===i.id)
 const [tab,Tb]=use(partners.some(p=>p.id===pid)?1:0),[id,set]=use(pid)
 if(!P.adult(g))return <p>成年后开放。</p>
 const p=partners.find(p=>p.id===id)||partners[0],m=P.mark(g),q=find(g,m?.with),home=find(g,d.home)
 function go(k,partner,invited=false){
   if(k==='把今晚交给对方')return commit({type:'请对方提议',id:partner.id,act:'听听'+partner.name+'的提议'},true)
   const rule=P.activity.find(x=>x[0]===k),name=partner?.name,sup=rule[1]
   confirm(k,(partner?'和'+name+'确认「'+k+'」。双方都愿意才会继续，对方可以拒绝。':'为自己留出这段时间。')+(sup?'需要'+sup+'。':'')+(rule[4]||k==='商量共同生活'?rule[3]:'')+(k==='终身标记'?'本次确认不另占行动。':'占用 1 次行动。'),()=>commit({type:invited?'接受邀约':'私人时光',id:partner?.id??null,val:k,act:k+(partner?' · '+name:'')}),'我愿意')
 }
 const control=(type,val)=>commit({type,val,act:type+(val?' · '+val:'')},true)
 return <>
 {offer&&<Box l={'来自'+offer.name+'的邀约'} sub="本月有效 · 不回应会自然过去"><p>{i.text}</p>
 {i.val==='共度良宵'&&<NightOptions key={'invite'+offer.id} p={offer} invited/>}
 <div className="row">{i.val!=='共度良宵'&&<B main disabled={!!P.available(g,offer,P.activity.find(x=>x[0]===i.val))} click={()=>go(i.val,offer,true)}>答应 · {i.val}</B>}
 {i.val!=='拥抱入睡'&&<B disabled={!M.left(g)} click={()=>go('拥抱入睡',offer,true)}>只想拥抱</B>}
 {['改天','婉拒'].map(val=><B key={val} click={()=>commit({type:'约会答复',id:offer.id,val,act:val+' · '+offer.name},true)}>{val}</B>)}</div>
 {P.available(g,offer,P.activity.find(x=>x[0]===i.val))?.startsWith('需要')&&<B click={()=>Tb(2)}>{P.available(g,offer,P.activity.find(x=>x[0]===i.val))} · 前往用品</B>}</Box>}
 <small>{M.meter(g)} · 双人活动限双方成年的非亲属伴侣。每次单独确认。</small>
 <Tabs list={['独处','两人','用品','记录']} v={tab} set={Tb}/>
 {tab===1&&(!p?<Box l="还没有符合条件的伴侣" sub="在人物页慢慢熟悉对方。双方确立恋爱关系后，可在这里相约，也可能收到对方的邀请。"/>:<F opts={partners.map(o=>[o.id,o.name+' · '+years(g,o)+(g.env.abo?' · '+A.publicType(g,o):'')])} num v={p.id} set={set} l="一起度过这段时间"/>)}
 {tab===1&&<Box l="我的界限"><Chips list={['逐次确认','仅陪伴','不接受标记']} v={d.boundary||'逐次确认'} set={v=>control('个人边界',v)}/>
 <Toggle v={!d.pause} set={()=>control('邀请开关')}>接收伴侣主动邀约</Toggle>
 {q&&<MarkPanel/>}
 {home&&<B click={()=>confirm('结束同居','结束与'+home.name+'的共同居住安排？',()=>control('撤回同意'))}>同居 · {home.name} · 搬出</B>}</Box>}
 {tab===1&&p&&d.asked===g.plan.month&&!i&&g.ops.at(-1)?.type==='请对方提议'&&<p>{g.log.at(-1).text}</p>}
 {tab===1&&!p&&<details><summary>了解今后可以一起做的事</summary>{P.activity.filter(r=>r[2]&&(!r[4]||g.env.abo)).map(([k,item,,desc])=><p key={k}><b>{k}</b>　{desc}</p>)}</details>}
 {(tab===0||tab===1&&p)&&P.activity.filter(r=>r[2]===!!tab&&(!r[4]||g.env.abo)).map(r=>{
 const [k,item,pair,desc]=r,why=P.available(g,p,r)
 if(k==='共度良宵'&&offer===p&&i.val===k)return null
 if(k==='共度良宵')return <Box l={k} key={k} sub={desc}><NightOptions key={p.id} p={p}/></Box>
 return <Box l={k} key={k} sub={desc}>{item&&<small>{item} · 库存 {P.items(g,item).length}</small>}
 {why?.startsWith('需要')?<B click={()=>Tb(2)}>{why} · 去选购</B>:<B main={!why} disabled={!!why} click={()=>go(k,pair?p:null)}>{why||(k==='把今晚交给对方'?'问问对方 · 不扣次数':k==='终身标记'?'确认终身标记 · 不另扣次数':k+' · 1 次')}</B>}</Box>
 })}
 {tab===2&&<Shop kind="私人物品"/>}
 {tab===3&&<><small>{d.nest?'专属角落已布置 · 休息有额外恢复':'这份记录会随存档一起保存，导出备份时请妥善保管。'}</small>{!(d.events||[]).length&&<p>还没有留下记录。</p>}
 {(d.events||[]).slice().reverse().map((e,j)=><Box l={date(e.t)+' · '+e.title} key={j}><p className="prose">{e.text}</p></Box>)}</>}
 </>
}

function PersonBio({p}){
 const {g,god,commit,open}=ctx(),d=D.bio(g,p),known=p.known&&!p.dead,f=p.abo?.profile
 return <div className="bio">
 <small>{p.previousName&&'旧名 '+p.previousName+' · '}{L.schoolLabel(g,p)} {d.major}　{p.circle?.origin||p.venue||p.metAt}</small>
 <p>{d.origin.country} · {d.origin.city} · {d.origin.lang}　{d.origin.group}</p>
 <small>穿衣风格 · {d.style}</small>
 <b>家世 · {d.family}</b><small>{d.past}</small>
 {!!d.kin.length&&<small>{d.kin.map(x=>x.join(' · ')).join('　')}</small>}
 {d.hidden&&(god||d.reveal?<p>{d.hidden}</p>:<small>更熟悉后，或许能听到一些家里的往事。</small>)}
 {d.hidden&&d.reveal&&known&&!p.confided&&<B click={()=>commit({type:'了解身世',id:p.id,act:'倾听'+p.name+'的往事'})}>聊聊家里的往事</B>}
 <small>{d.homebody} · 爱好{d.interest} · 擅长{d.talent} · {d.spending}</small>
 {(god||d.reveal)&&<small>{d.depend} · 近期目标是{d.goal}</small>}
 {p.routine?.news&&(god||p.trust>=50)&&<small>近况 · {date(p.routine.updated)}　{p.routine.news}</small>}
 {god&&p.routine&&<small>生活压力 {p.routine.pressure} · 储蓄 {p.routine.funds}{g.c.unit} · 独立生活记录 {p.routine.months} 个月</small>}
 {g.env.abo&&f&&(god||A.ao(g.me,p)&&A.hasTest(g.me,p)||d.reveal)&&<small>{f.note} · 气息强度 {d.strength} · 范围 {f.range} 米</small>}
 {(god||!g.hidden.includes('属性'))&&<div className="tags"><span>学术 {d.academic}</span><span>沟通 {d.social}</span><span>实践 {d.hands}</span><span>外语 {d.language}</span></div>}
 {p.parents?.map(id=>find(g,id)).filter(u=>u&&(god||u.known)).map(u=><B key={u.id} click={()=>open('人物手记',u.id)}>家人 · {label(g,u)}</B>)}
 </div>
}
function Court({p}){
 const {g,commit}=ctx(),h=L.heart(g,p)
 return <><Meter n="相知程度" v={h.progress}/><small>共同出游 {h.dates} 次 · 对方喜欢{h.interest} · 选择一项发出邀请</small>
 <div className="row chips">{L.interests.map(v=><B key={v} on={h.interest===v} click={()=>commit({type:'邀约',val:v,id:p.id,act:'邀请'+p.name+'一起'+v})}>{v}</B>)}</div></>
}
function LocalActivities({shop}){
 const {g,open,commit,setTopic,jump,focus}=ctx(),a=age(g),i=g.loc
 const act=a<2?['观察','玩耍','吃饭','休息']:[['休息','吃饭','玩耍'],['观察','结识','吃饭'],['学习','结识','考试'],['学习','创作','观察'],['运动','玩耍','结识'],['观察','结识'],['休息','观察'],['工作','结识','观察']][i]
 const people=known(g).filter(p=>L.present(g,p)&&!p.dead)
 const link=n=>open(n===1?'学业':'职业')
 return <>
 <div className="row">
 {i===0&&<B i={Home} click={()=>open('家庭日常')}>家中日常</B>}
 {i===2&&<B i={GraduationCap} main click={()=>link(1)}>课程与择校</B>}
 {i===2&&L.campus(g)&&<B click={()=>commit({type:'课程',val:1,act:L.campus(g).course})}>{L.campus(g).course}</B>}
 {i===5&&<B i={ShoppingBag} main click={shop}>逛商店</B>}
 {i===6&&g.env.abo&&<B main click={()=>open('分化档案')}>分化档案</B>}
 {i===7&&<B main i={BriefcaseBusiness} click={()=>link(3)}>岗位与工作</B>}
 {act.filter(k=>(a>=5||!['考试','学习','创作'].includes(k))&&(a>=18||k!=='工作')).map(k=><B key={k} click={()=>commit({type:k})}>{k}</B>)}
 </div>
 {people.length>0&&<div className="row chips">{people.slice(0,5).map(p=><B key={p.id} i={MessagesSquare} click={()=>{open('人物手记',p.id)}}>{label(g,p)}</B>)}</div>}
 </>
}
function GrowthHub(){
 const {g,topic,setTopic,open,jump}=ctx(),s=L.campus(g),a=age(g),e=g.me.edu
 return <div className="pane hub">
 <div className="line"><h2>自主养成</h2><B i={FastForward} click={()=>open('推进时间')}>快进</B></div>
 <div className="hubHero"><div className="line"><b>{years(g)} · {s?s.title:g.work||g.me.job}</b><small>本月剩余 {M.left(g)} / {g.plan.total} 次</small></div>
 <small>{s?L.grade(g)+(s.major?' · '+s.major:''):(a<3?'在熟悉的声音里，慢慢认识世界':L.degree(e.degree)+' · '+(g.work||'自由安排'))}</small>
 <div className="hubStats">{[['精力',g.energy],['心情',g.mood],['学识',g.skill],['实践',e.practice]].map(([n,v])=><div key={n}><small>{n}</small><b>{Math.round(v)}</b></div>)}</div>
 </div>
 <BodyLink/>
 <Tabs list={['日常','学业','留学','职业']} v={topic} set={setTopic}/>
 <details><summary>成长速度与瓶颈</summary><small>同月重复练习的收获会减少。精力不足或身体不适也会影响效率。达到 85 后，连续重复训练可能停滞，可换种方法或下月再练。长时间不用的外语和实践技能会慢慢生疏。</small>
 <div className="tags">{[['学识',g.skill],['成绩',e.score],['外语',e.language],['实践',e.practice]].map(([n,v])=><span key={n}>{n} {+v.toFixed(2)} · 基础增幅 {V.curve(v)}</span>)}</div></details>
 {g.me.dead?<B click={()=>open('接续人生')}>接续人生</B>:!M.left(g)?<><NextMonth/><PrivateLinks/></>:topic===0?<><DayList/><YouthPanel/><PrivateLinks/><div className="row"><B i={MapPin} click={()=>open('地点地图')}>去地图</B><B i={UsersRound} click={()=>open('来往的人')}>找人相处</B><B i={ShoppingBag} click={()=>open('随身物品')}>随身物品</B></div><Auto/></>:topic===1?<School/>:topic===2?<School overseas/>:<Career/>}
 </div>
}
function Cohort({work=false}){
 const {g,commit,open}=ctx(),v=work?'职场':'校园',list=L.acquainted(g,v),act=work?'结识同事':'结交同学'
 return <><div className="line"><b>{work?'同事':'同窗'} · {list.length}</b><B i={UsersRound} click={()=>commit({type:'结交',val:v,act})}>{act}</B></div>
 {list.length>0&&<div className="row chips">{list.map(p=><B key={p.id} click={()=>{open('人物手记',p.id)}}>{p.name} · {p.locale?.country||p.circle.talent}{g.env.abo?' · '+A.publicType(g,p):''}</B>)}</div>}</>
}
function School({overseas=false}){
 const {g,commit,confirm}=ctx(),e=g.me.edu,s=e.school,n=L.level(g),a=age(g),[major,choose]=use(s?.major||e.major||g.c.major||L.majors[0])
 const hidden=g.hidden.includes('家境'),rows=L.schools(g).filter(o=>!!o.country===overseas)
 if(a<3)return <Box l={overseas?'海外求学':'还在启蒙期'} sub={'满三岁入园，'+g.env.schoolAge+' 岁入学。从入园起可选择公办、实验、双语、艺术、体育等不同学校。外语学习可以为成年后的留学做准备。'}/>
 const course=(act,val)=><B key={act} click={()=>commit({type:'课程',val,act})}>{act}</B>
 const leave=back=>confirm(back?'转回本地学校':'中止求学',back?'转回本地学校，已修时间和专业保留，学费不退。':'已付学费不退。本学段不会获得学历，已毕业的学历和人际关系保留。',()=>commit({type:back?'留学归来':'求学中止'}))
 return <>
 <Box l={overseas?'留学准备':s?L.grade(g):'学业档案'} sub={s?(s.country?s.country+'留学 · ':'')+s.title+' · 预计 '+date(s.end)+' 毕业':'已获学历 · '+L.degree(e.degree)+' '+e.major}>
 <div className="tags"><span>成绩 {Math.round(e.score*10)/10}</span><span>外语 {Math.round(e.language*10)/10}</span><span>实践 {Math.round(e.practice*10)/10}</span></div>
 {s&&!overseas&&<><small>{s.category||schoolCategory(s.group)} · {s.resources} · 课程效率 ×{s.bonus}</small>
 <div className="row">{course(s.stage===1?'积木与认知':s.major?s.major+'专业课':'基础课',0)}{course(s.course,1)}{course(s.stage===1?'集体游戏':'参加社团',2)}</div></>}
 <div className="row"><B click={()=>commit({type:'备考',act:a<6?'讲故事':'复习备考'})}>{a<6?'讲故事':'复习备考'}</B><B click={()=>commit({type:'语言学习'})}>练习外语</B>{a>=6&&<B click={()=>commit({type:'考试'})}>模拟考试</B>}</div>
 {g.me.score!=null&&<small>上次考试 {g.me.score} 分</small>}
 <Toggle v={g.auto.includes('学习')} set={()=>commit({type:'托管',val:'学习'},true)}>每月自动学习</Toggle>
 <AdmitLater/>
 {s&&(!overseas||s.country)&&<Cohort/>}
 {s?.country&&<><small>{s.country} · {s.country==='北岚'?'英语':'法语'}{g.env.abo?' · 当地实行'+g.env.system:''} · 同窗来自不同地区，回国后仍保留关系。</small><B click={()=>leave(true)}>回国转学</B></>}
 {s?.stage>=5&&!overseas&&<B click={()=>leave(false)}>中止求学</B>}
 </Box>
 {overseas&&a<18?<p className="hint">满十八岁可申请北岚、澄海的学校。可先参加双语课程、练习外语、提升成绩。录取后有六个月考虑时间。</p>:rows.length>0&&<>
 <div className="line"><h3>{overseas?'海外院校':L.stages[n]+' · 择校与转学'}</h3>{!hidden&&<small>可用 {g.cash.toLocaleString('zh-CN')}{g.c.unit}</small>}</div>
 {n>=5&&<div className="row"><F l="就读专业" opts={L.majors} v={major} set={choose}/>{s&&s.major!==major&&<B click={()=>commit({type:'选专业',val:major,act:'转专业 · '+major})}>改为此专业</B>}</div>}
 <SchoolList rows={rows} major={major} overseas={overseas} decision={!!e.admission}/>
 </>}
 {!overseas&&<details><summary>学历与就读记录 · {e.history.length+e.visits.length}</summary>
 {e.history.map((x,i)=><p key={i}>{date(x.end)} · {x.name} · {L.degree(x.degree)} {x.major} {x.score!=null?' · '+x.score+' 分':''}</p>)}
 {e.visits.map((x,i)=><small key={i}>{date(x.end)} · 离开{x.name}</small>)}</details>}
 </>
}
function Career(){
 const {g,commit,confirm,open}=ctx(),j=L.job(g),w=g.contract,e=g.me.edu
 if(age(g)<18)return <Box l="职业准备" sub="满十八岁可以应聘。培养学识、实践和外语，升学时选择相关专业可降低门槛、提高起薪。"><div className="tags">{L.jobs(g).map(r=><span key={r.id}>{r.title} · {r.min?L.degree(r.min):'无学历门槛'}</span>)}</div></Box>
 const auto=g.auto.includes('工作')
 return <>
 <Box l={g.work||'自由安排'} sub={j?w.unit+' · '+w.rank+' 级 · 月薪 '+price(g,w.salary)+g.c.unit:L.degree(e.degree)+' '+e.major}>
 {j?<><Meter n="晋升进度" v={w.progress}/><small>先做前两项准备，再交付可得额外奖金。{auto?'按月发薪。':'每次按当月行动数折算工资。'}</small>
 {j.tasks.map((task,i)=><B key={i} main={i===2&&w.prep===3} on={i<2&&!!(w.prep&(1<<i))} click={()=>commit({type:'履职',val:i,act:task})}>{i===2?'交付':w.prep&(1<<i)?'已准备':'准备'} · {task}</B>)}
 <Cohort work/></>:<B click={()=>commit({type:'工作'})}>{g.work?'完成当班工作':'做临时工'}</B>}
 <Toggle v={auto} set={()=>commit({type:'托管',val:'工作'},true)}>自动工作与月薪结算</Toggle>
 <div className="row">{g.work&&<B click={()=>confirm('离开岗位','离职后停止发薪，保留同事关系。',()=>commit({type:'辞职'}))}>辞职</B>}
 <B click={()=>commit({type:'开店',act:g.shop?'打理店铺':'开店'})}>{g.shop?'打理店铺':'开店 · '+price(g,1700)+g.c.unit}</B>
 {g.env.abo&&<B i={Flower2} click={()=>open('职业与制度')}>ABO 专属职业</B>}</div>
 </Box>
 <div className="line"><h3>岗位招聘</h3><small>{L.degree(e.degree)} · {e.major||'未选专业'}</small></div>
 {L.jobs(g).filter(r=>r.id!==j?.id).map(r=><article key={r.id} className="schoolRow"><div className="line"><b>{r.title} · {r.unit}</b><small>{price(g,r.salary)}{g.c.unit} / 月</small></div>
 <p>{r.tasks.join(' · ')}</p><small>{r.min?L.degree(r.min)+'起':'不限学历'} · {r.track} ≥ {r.cut} {r.major?' · '+r.major+(r.match?'对口加薪 10%':'优先'):''}</small>
 <B disabled={!!r.reasons.length} click={()=>confirm('应聘'+r.title,'入职'+r.unit+'，占用一次行动。'+(g.work?'原岗位会结束。':''),()=>commit({type:'应聘',val:r.id,act:'入职 · '+r.title}))}>{r.reasons.join('、')||'应聘'+r.title}</B></article>)}
 {!!e.career.length&&<details><summary>职业履历</summary>{e.career.map((x,i)=><p key={i}>{x.title} · {x.rank} 级　{date(x.start)} 至 {date(x.end)}</p>)}</details>}
 </>
}

function Layer({item,covered}){
 const c=ctx()
 return <div className="layer6" inert={covered||undefined} aria-hidden={covered||undefined}><C.Provider value={{...c,pid:item.id,modal:item.name}}><Overlay/></C.Provider></div>
}
function ProfileCard(){
 const {g,pid,god}=ctx(),p=find(g,pid)
 return p&&(god||p.known)?<Person p={p}/>:<p>还没有认识这位人物。</p>
}
function AbroadCard(){return <School overseas/>}
function ShopCard(){
 const {g,commit}=ctx()
 return <Box l="商店">{S.stock(g).map(([name,n],j)=><div className="line" key={name}>{name}<B click={()=>commit({type:'购买',val:j,act:'买下'+name})}>{price(g,n)} {g.c.unit} · 买入</B></div>)}</Box>
}
function category(l){
 const k=l.type||l.act
 return /标记|气息|筛查|匹配|周期|护理|试测|分化|制度|布置|留香|世界规则/.test(k)?'ABO':/学|课|考试|备考|专业/.test(k)?'学业':/岗位|聘|工作|开店|职/.test(k)?'事业':/孕|生育|养育|育儿|收养|照护|依偎|家|事后/.test(k)?'家庭':/亲密|私人|邀|组织|赴会|相处|结|陪|走访|身世|约见|夜晚|推荐|青春|询问/.test(k)?'人际':/事件|回应|故事|际遇/.test(k)?'事件':'日常'
}
function hasOutcome(l,a,g){
 if(a.type==='收起事件'||a.type==='事后决定'&&a.val==='暂缓')return false
 if(l.fx.some(t=>/体重目标达成|本阶段体格范围|近况 · |熟悉的味道|身世|亲人|结果|孕程|迎接|出生|啼哭|到时|日程到了|学段|毕业|晋升|离开了人世|纪事|回复|送来|结识|收到|新同窗|同事|下一次|感到|突然|约好|家人|提出|主动|伴侣|解除评估/.test(t)))return true
 if(['体重计划','体格锻炼','观察','运动','学习','吃饭','玩耍','休息','备考','创作','研习','气息训练','制度课','语言学习','出行','月度设置','事件频率','调整照护','略过际遇','引导设置','登记','托管','养育','日程','取消安排','购买','借款','还款','整理姓名','个人边界','邀请开关','报名活动','快进','筛查设置'].includes(a.type))return false
 if(a.type==='课程'&&a.val!==2||a.type==='物品'&&a.val!=='赠送'||a.type==='推荐回应'&&a.val==='略过'||a.type==='周期处理'&&a.val==='继续安排')return false
 return true
}
function RuleControls({rule:o,patch,abo}){
 const w=o.ranks||A.weights,d=o.diversity||D.overseasOdds
 function editor(keys,arr,field){
  const sum=arr.reduce((s,x)=>s+x,0)
  return <><div className="grid">{keys.map((k,j)=><F key={k} num min={0} max={100} l={k+' %'} v={arr[j]} set={x=>patch({[field]:arr.map((n,i)=>j===i?x:n)})}/>)}</div><small>合计 {Number(sum.toFixed(3))}% {Math.abs(sum-100)>.001?' · 请调整为 100%':''}</small></>
 }
 return <>{abo&&<>
 <details><summary>信息素等级 · {w.join(' / ')}%</summary><small>只有 Alpha 和 Omega 分级。比例是全世界的基础分布，个人圈子受家境、等级和场合影响。指定等级优先。</small>{editor(A.ranks,w,'ranks')}
 <F l="家人对分化的态度" opts={['自动','尊重意愿','看重等级','少有过问']} v={o.stance||'自动'} set={x=>patch({stance:x==='自动'?'':x})}/>
 <B click={()=>patch({ranks:A.weights})}>恢复等级默认值</B></details>
 <details><summary>生育组合 · 已启用 {(o.pairs??V.basePairs).length} / 12</summary>
 <small>表中右侧为孕育方。生成亲生父母时父亲在左、母亲在右，A / B / O 代表第二性别。关闭组合不会中止已有孕程。</small>
 <Chips list={V.pairs} v={o.pairs??V.basePairs} set={pairs=>patch({pairs})}/>
 <B click={()=>patch({pairs:V.basePairs})}>恢复设定集默认组合</B></details></>}
 <details><summary>留学人群 · 本地占 {d[0]}%</summary>{editor(['当地学生','其他国家','同乡','跨文化家庭'],d,'diversity')}<B click={()=>patch({diversity:D.overseasOdds})}>恢复留学比例</B></details></>
}
function RuleCard(){
 const {g,commit}=ctx(),[o,set]=use(g.c.setting||{})
 return <><small>只影响未来的分化、相遇和生育。已有档案和经历会保留。</small><RuleControls rule={o} abo patch={d=>set({...o,...d})}/><B main click={()=>commit({type:'世界规则',val:{ranks:o.ranks??A.weights,diversity:o.diversity??D.overseasOdds,stance:o.stance||'',pairs:o.pairs??V.basePairs}})}>保存规则</B></>
}
function Center(){
 const {g,commit,open}=ctx(),m=g.me,c=m.center,[prefs,set]=use(c?.prefs||D.filters)
 if(!P.adult(g)||!m.abo?.kind)return null
 return <Box l="匹配中心 · 自愿登记" sub={c?.registered?'已登记 · 每月更新，最多三份。双方同意后才会相识。':'登记后才会收到推荐，可随时退出。'}>
 <div className="grid">{[['age','年龄','相差五岁内'],['region','地区','同城'],['education','学历','本科及以上'],['career','状态','在读','非在读']].map(([k,n,...v])=><F key={k} l={n} v={prefs[k]} opts={['不限',...v]} set={x=>set({...prefs,[k]:x})}/>)}</div>
 <div className="row"><B main click={()=>commit({type:'匹配登记',val:true,prefs,act:'匹配中心登记'})}>{c?.registered?'更新偏好':'登记并查看推荐'}</B>
 {c?.registered&&<B click={()=>commit({type:'匹配登记',val:false,act:'撤回登记'})}>退出登记</B>}</div>
 {c?.registered&&!c.ids.length&&<small>暂时没有合适的人。可放宽筛选或等待下月。</small>}
 {c?.registered&&c.ids.map(id=>find(g,id)).filter(p=>p&&D.canList(g,p)).map(p=><div className="profile6" key={p.id}>
 <b>{p.name} · {years(g,p)} · {p.job}</b><Gender p={p}/>
 <small>{L.schoolLabel(g,p)} · {D.bio(g,p).family} · {A.ao(m,p)?'信息素 '+D.band(A.matchScore(g,m,p)):'感情契合 '+D.harmony(g,m,p).total+'%'}</small>
 <div className="row">{p.known&&<B click={()=>open('人物手记',p.id)}>人物手记</B>}{['见面','略过'].map(val=><B key={val} click={()=>commit({type:'推荐回应',id:p.id,val,act:val+' · '+p.name})}>{val}</B>)}</div></div>)}</Box>
}
function YouthPanel(){
 const {g,commit}=ctx()
 if(age(g)<12||age(g)>=18)return null
 return <Box l="青春期 · 自己决定" sub="行动会影响成绩、家人信任或心情。在同龄朋友的人物卡里也能试着表达心意。"><div className="row">{['翘掉一节课','晚一点回家'].map((act,val)=><B key={act} click={()=>commit({type:'青春选择',val,act})}>{act}</B>)}</div></Box>
}
function VenuePanel(){
 const {g,open,commit}=ctx(),m=g.me
 return <><div className="line"><h3>城里走走</h3><B i={UsersRound} click={()=>open('兴趣社团')}>兴趣社团 · {m.clubs.length}</B></div>
 <div className="mapgrid extras6">{D.venues.map(([name,jobs,min,cost,act],val)=><button className={m.spot===name?'on':''} key={name} disabled={age(g)<min} onClick={()=>open('地点 · '+name,val)}><b>{name}</b><small>{age(g)<min?min+' 岁开放':price(g,cost)+g.c.unit+' · '+(m.spot===name?'在这里':'查看')}</small></button>)}
 {m.clubs.map(o=><button className={m.spot===D.clubs[o.id][0]?'on':''} key={o.id} onClick={()=>open('社团 · '+D.clubs[o.id][0],o.id)}><b>{D.clubs[o.id][0]}</b><small>会员 · {o.peers.length} 位熟人</small></button>)}</div>
 {g.env.abo&&<div className="row"><B i={Heart} click={()=>open('双人匹配')}>匹配中心</B>{P.careAge(g)&&<B i={Flower2} click={()=>open('周期管理')}>分化中心</B>}</div>}</>
}
function VenueCard(){
 const {g,open,commit,pid}=ctx(),[name,jobs,min,cost,act]=D.venues[pid]
 return <Box l={act} sub={'常来的人 · '+jobs}><small>费用 {price(g,cost)} {g.c.unit} · 占用 1 次行动</small>
 {pid===4&&<BodyLink/>}<B main click={()=>commit({type:'走访',val:pid,act:name+' · '+act})}>参加并结识新朋友</B>
 <div className="row">{known(g).filter(p=>p.venue===name).map(p=><B key={p.id} click={()=>open('人物手记',p.id)}>{p.name} · {p.job}</B>)}</div></Box>
}
function Clubs(){
 const {g,open}=ctx()
 return <><small>加入后才会在地图上出现。退出后会保留已认识的朋友。</small>
 {D.clubs.map(([name,cost,min,cut,jobs,act],j)=><Box key={name} l={name} sub={act+' · '+jobs}><B click={()=>open('社团 · '+name,j)}>{g.me.clubs.some(q=>q.id===j)?'进入社团':'查看入会条件 · '+price(g,cost)+g.c.unit}</B></Box>)}</>
}
function ClubCard(){
 const {g,pid,open,commit}=ctx(),[name,cost,min,cut,jobs,act]=D.clubs[pid],o=g.me.clubs.find(q=>q.id===pid),why=D.entrance(g,pid)
 const run=type=>commit({type,val:pid,act:name+' · '+(type==='赴会'?act:type)})
 return <Box l={act} sub={jobs}>{o?<><small>入会于 {date(o.since)}　贡献 {o.standing}</small>
 <div className="row"><B main click={()=>run('赴会')}>参加 · 1 次</B><B click={()=>run('报名活动')}>预约 {date(D.eventDay(g,pid))}</B><B click={()=>run('退出组织')}>退会</B></div>
 <div className="row">{o.peers.map(id=>find(g,id)).filter(Boolean).map(p=><B key={p.id} click={()=>open('人物手记',p.id)}>{p.name} · {p.job}</B>)}</div></>:<B disabled={!!why} main click={()=>run('加入组织')}>{why||'入会 · '+price(g,cost)+g.c.unit}</B>}</Box>
}

function AlertCard(){
 const {g,commit}=ctx(),s=P.state(g),a=g.alert,run=(val,id)=>commit({type:'周期处理',val,id,act:val})
 if(a.kind==='后续')return <Modal l="今晚之后" small fixed close={()=>{}}><AfterCard/></Modal>
 if(!s?.eligible)return null
 const early=a.kind==='预警',mates=g.people.filter(p=>P.links(g,p)&&A.ao(g.me,p))
 return <Modal l={s.cycle+(early?'预警':'到了')} small fixed close={()=>{}}>
 <div className="today6"><small>{date(g.t)} · {A.publicType(g)}</small><h2>{early?'还有 '+s.remaining+' 天':s.status}</h2><small>{date(s.peak)} 至 {date(s.end)} · {s.days} 个游戏日</small></div>
 <p>{early?'我把接下来几天的安排重新看了一遍。现在可以备好用品，等周期开始时再决定怎么照顾自己。':'我需要决定怎样安排这几天。继续照常活动会额外消耗精力。'}</p>
 {!early&&<div className="row"><B main click={()=>run('居家休养')}>居家休养</B><B click={()=>run('分化中心')}>中心照护 · {price(g,90)}{g.c.unit}</B>
 {mates.map(p=><B key={p.id} click={()=>run('寻求陪伴',p.id)}>请{p.name}陪伴安抚</B>)}</div>}
 {g.me.abo.kind==='Omega'&&<div className="stack">{P.supplies(g).filter(([name])=>name.includes('抑制剂')&&(name!=='抑制剂'||P.items(g,name).length)).map(([name,n,,d])=>{
 const qty=P.items(g,name).length
 return <div key={name} className="line"><div><b>{name} · {qty}</b><small>{d}</small></div>
 <B disabled={!early&&!P.eligibleMed(g,name)} click={()=>early?commit({type:'购买',product:name,act:'备好'+name}):run(name)}>{!early&&qty?'使用':'购买'+(early?'':'并使用')+' · '+price(g,n)+g.c.unit}</B></div>})}</div>}
 <B click={()=>run('继续安排')}>{early?'记下预警':'照常安排'}</B></Modal>
}
function AfterCard(){
 const {g,commit,open,modal}=ctx(),n=g.afterNight,u=V.who(g,n?.carrier),me=u===g.me
 if(!n||n.decided||!u)return <p>已经作出决定。</p>
 const run=async val=>{if(await commit({type:'事后决定',val,act:val})&&modal==='后续选择')open('')}
 return <Box l="限时选择" sub={'游戏截止 '+date(n.expires)+' '+clock(n.expires)+' · '+date(n.test)+' 收到结果'}>
 <p>{me?'我可以使用紧急避孕药降低意外孕程的概率，也可以等待结果。':u.name+'有可能怀孕，我可以表达意见，最终由对方自己决定。'}</p>
 <small>这是架空世界的游戏时间与概率。暂缓后可以从主页再次打开。</small>
 <div className="row"><B main click={()=>run(me?'使用紧急避孕药':'建议使用')}>{me?'使用紧急避孕药'+(P.items(g,'紧急避孕药').length?' · 库存':' · '+price(g,72)+g.c.unit):'建议使用紧急避孕药'}</B>
 <B click={()=>run('等待结果')}>等待结果</B><B click={()=>run('暂缓')}>暂缓</B></div></Box>
}
function MarkPanel(){
 const {g,commit,confirm}=ctx(),m=g.me,z=P.mark(g)
 if(!z)return null
 const q=find(g,z.with),life=z.ends==null,ready=m.assessedFor===q.id&&m.assessed<=g.t
 return <Box l={(life?'终身标记':'临时标记')+' · '+q.name} sub={life?'强绑定会影响异地时的心情和感官负荷。分手后仍需单独解除。':z.until?'有效至 '+date(z.until)+' '+clock(z.until):'沿用旧档的有效期'}>
 {life&&!ready?(m.assessedFor===q.id?<small>{date(m.assessed)} 起可确认解除</small>:<B click={()=>commit({type:'评估标记'})}>前往分化中心评估</B>):<B click={()=>confirm('解除标记',life?'双方将进入半年恢复期，健康和心情会受影响。':'确认解除这次标记？',()=>commit({type:'结束标记'}))}>确认解除</B>}</Box>
}
function Evening({p}){
 const {g}=ctx(),partner=P.links(g,p)
 return <details><summary>{partner?'共度良宵':'一夜邀约'} · 双方确认</summary>
 <NightOptions key={p.id} p={p} casual={!partner} invited={partner&&g.invitation?.id===p.id&&g.invitation.val==='共度良宵'}/></details>
}
function NightOptions({p,invited=false,casual=false}){
 const {g,confirm,commit}=ctx(),[extra,set]=use(false),m=g.me
 const stock=P.items(g,'避孕套').length,cost=price(g,28),hasOil=P.items(g,'润滑剂').length>0,lube=!casual&&extra&&hasOil
 const k='共度良宵',type=casual?'夜晚邀约':invited?'接受邀约':'私人时光',title=casual?'一夜邀约':k
 const why=casual?(!M.left(g)?'本月行动已用完':[p,m].some(x=>P.profileOf(x).boundary==='仅陪伴')?'目前只接受陪伴':''):P.available(g,p,P.activity.find(r=>r[0]===k))
 const risk=V.reason(g,p),u=V.carrier(g,p),needCash=stock===0&&g.cash<cost
 function ask(safe){
  const protection=safe?'保护':'不使用',choice=safe?'使用避孕套':'不使用避孕套'
  const consequence=safe?(stock?'从库存中使用 1 件。':'确认后购入并使用 1 件，费用 '+cost+g.c.unit+'。'):(risk?risk+'。':'这次可能触发孕程，之后会有一次限时选择。')
  confirm(title+' · '+choice,'和'+p.name+'确认这次的选择。'+consequence+(lube?'另用 1 件润滑剂。':'')+'需双方同意。对方拒绝时不扣物品或费用。',()=>commit({type,id:p.id,val:casual?protection:k,protection,lube,act:title+' · '+p.name+' · '+choice}), '确认选择')
 }
 return <div className="nightChoices">
 <small>{invited?'回应邀约 · ':''}与{p.name}共处时，是否使用避孕套？占用 1 次行动。</small>
 <div className="grid"><B disabled={!!why||needCash} click={()=>ask(true)}>使用避孕套</B><B disabled={!!why} click={()=>ask(false)}>不使用避孕套</B></div>
 <small>{why||(stock?'库存 '+stock+' 件':needCash?'库存为零，资金不足。可以稍后再决定。':'库存为零，选择使用时购买 1 件 · '+cost+g.c.unit)}</small>
 <small>{risk||'当前设定允许生育，孕育方为'+(u===m?'我':u.name)+'。不使用时有孕程可能。'}</small>
 {!casual&&hasOil&&<Toggle v={extra} set={set}>加用润滑剂 · 1 件</Toggle>}
 </div>
}
function ChildPanel({p}){
 const {g,commit}=ctx(),a=age(g,p)
 const run=val=>commit({type:'育儿安排',id:p.id,val,act:p.name+' · '+val})
 return <Box l="孩子的成长" sub={(p.upbringing||((p.auto??g.auto.includes('养育'))?'自动养育':'家庭照护'))+' · 专业托管每月 '+price(g,240)+g.c.unit}>
 <Meter n="成长进度" v={p.growth||0}/><div className="row">{['家庭照护','自动养育','专业托管',...a<3?['读绘本','练习走路']:a<12?['放风筝','完成手工作业']:['聊升学','散步谈心']].map(v=><B key={v} on={v===p.upbringing} click={()=>run(v)}>{v}</B>)}</div></Box>
}
function Parenthood(){
 const {g,open,commit,confirm}=ctx(),q=g.preg,n=g.afterNight,kids=known(g).filter(p=>p.role==='子女'),partner=find(g,g.me.mate)
 const run=val=>commit({type:'孕期安排',val,act:'孕期 · '+val})
 return <>{q?<Box l={'孕程 · 第 '+(1+Math.floor((g.t-q.since)/10080))+' 周'} sub={'孕育方 '+(V.who(g,q.carrier)?.name||'家人')+' · 预计 '+date(q.due)+' · '+q.disclosure}>
 <small>检查 {q.care} 次 · 计划 {q.plan||'家庭照护'}</small><div className="row"><B disabled={q.last===P.ordinal(g.t)} click={()=>run('陪诊')}>陪诊 · {price(g,85)}{g.c.unit}</B>
 {q.disclosure!=='家人知晓'&&<B click={()=>run('告知家人')}>告知家人</B>}
 {['家庭照护','自动养育','专业托管'].map(v=><B key={v} on={v===q.plan} click={()=>run(v)}>{v}</B>)}</div></Box>:n?<Box l={'等待结果 · '+date(n.test)}>{!n.decided&&<AfterCard/>}</Box>:<Box l="一起计划未来" sub="在伴侣的人物卡里讨论生育，双方都会表达自己的意愿。">{partner&&<B click={()=>open('人物手记',partner.id)}>{partner.name} · 家庭计划</B>}</Box>}
 {g.me.recoverUntil>g.t&&<small>恢复期至 {date(g.me.recoverUntil)}</small>}
 <B i={Baby} click={()=>confirm('收养','让新的家庭成员加入这段人生？',()=>commit({type:'收养'}))}>收养孩子</B>
 {kids.map(p=><B key={p.id} click={()=>open('人物手记',p.id)}>{p.name} · {years(g,p)} · {p.dead?'已故':age(g,p)<18?'照护与成长':'查看近况'}</B>)}</>
}
function Room(){
 const {g,commit}=ctx(),m=g.me,r=m.room,run=(val,item)=>commit({type:'布置',val,item,act:'小窝 · '+(V.furnishing[val]?.[0]||val)})
 return <><Box l={'我的小窝 · '+(r?.location||L.town(g))} sub="布置后，在当地休息恢复更多精力。存放信物时会留下一段时间的气味。">
 <Chips list={['仅自己','允许伴侣']} v={r?.privacy||'仅自己'} set={v=>run(v)}/>
 <div className="grid">{V.furnishing.map(([name,n],j)=><B key={name} disabled={r?.objects.includes(name)} click={()=>run(j)}>{name} · {r?.objects.includes(name)?'已布置':price(g,n)+g.c.unit}</B>)}</div>
 {r?.invited&&<small>枕边的气息 · {r.invited}</small>}
 {g.items.filter(o=>!o.out&&o.scentUntil>g.t).map(o=><B key={o.id} click={()=>run('留香',o.id)}>留下手帕 · {o.from}</B>)}</Box>
 <Box l="气味记忆">{m.scents.map(({story,t},val)=><B key={val} click={()=>commit({type:'留香回忆',val})}>{date(t)} · {story}</B>)}</Box><MarkPanel/></>
}

function RankBadge({p}){
 const {g}=ctx()
 return g.env.abo?<span className="rankBadge" data-rank={A.rank(g,p)||'none'}>信息素等级 · {A.rankLabel(g,p)}</span>:null
}
function GradeField({kind,value,set}){
 return kind==='Beta'?<small>信息素等级 · Beta 不分级</small>:<F l="信息素等级 · 仅 Alpha / Omega" v={value||''} opts={[[ '', '按世界比例随机'],...A.ranks.map(r=>[r,r+' 级'])]} set={set}/>
}
function BondLabel({p}){
 const {g}=ctx(),bond=D.relationship(g,p)
 return bond?<span className={'bondLabel '+bond.tone}><Heart size={13} fill="currentColor"/>{bond.title}</span>:null
}
function Contact({p,romance}){
 const {g,god,open}=ctx(),bond=D.relationship(g,p),name=god?p.name:label(g,p),hide=!god&&p.kin&&g.hidden.includes('身世')
 return <button className={bond?'loveCard '+bond.tone:''} onClick={()=>open('人物手记',p.id)}>
 <span className="initial">{name[0]}</span><div>
 <div className="row"><b>{name}</b><BondLabel p={p}/></div><SourceLine p={p}/>
 <Gender p={p}/>
 <small>{bond&&p.role==='旧识'?'':(hide?'家人':p.role)+' · '}{p.dead?'已故':years(g,p)} · {p.job}</small>
 {!hide&&<small>{L.schoolLabel(g,p)}{p.circle?' · '+L.related(g,p):''}{romance&&!bond?' · '+L.heart(g,p).stage:''}</small>}
 </div></button>
}
function FamilyCircle(){
 const {g}=ctx(),ps=D.familyFirst(g,known(g).filter(p=>D.relationship(g,p)))
 return ps.length?<div className="grid people">{ps.map(p=><Contact key={p.id} p={p}/>)}</div>:null
}
function BodySummary({p,simple}){
 const {g,god}=ctx(),v=Body.measure(g,p)
 if(!god&&g.hidden.includes('外貌')&&p.id===g.me.id)return null
 return <div className="bodyStats"><b>{v.h} cm　{v.weight} kg</b><span>{v.frame}</span>{!simple&&(god||!g.hidden.includes('属性'))&&<small>力量 {v.strength} · 耐力 {v.stamina}</small>}</div>
}
function BodyLink(){
 const {g,open}=ctx(),v=Body.measure(g),f=g.me.fitness
 return <B cls="bodyLink" i={Sprout} click={()=>open('体重管理')}><b>体重管理</b>
 {!g.hidden.includes('外貌')&&<span>{v.weight} kg · {age(g)<18?'成长中':Body.paused(g)?'休养中':f.plan}</span>}<span aria-hidden="true">›</span></B>
}
function PhysiquePanel(){
 const {g,god,commit}=ctx(),p=g.me,f=p.fitness,v=Body.measure(g),a=age(g),rest=Body.paused(g)
 const [plan,setPlan]=use(f.plan),[goal,setGoal]=use(f.goal??'')
 effect(()=>{setPlan(f.plan);setGoal(f.goal??'')},[f.plan,f.goal])
 const hide=!god&&g.hidden.includes('外貌'),can=a>=18&&!rest&&!p.dead
 const select=s=>{setPlan(s);setGoal(s===f.plan?f.goal??'':'')}
 const apply=val=>commit({type:'体重计划',val,goal:val==='维持'||hide?'':goal,act:'体重计划 · '+val})
 const min=plan==='减重'?v.lower:+(v.weight+.1).toFixed(1),max=plan==='减重'?+(v.weight-.1).toFixed(1):v.upper
 const locked=plan!=='维持'&&(min>max||!hide&&goal!==''&&(!Number.isFinite(+goal)||+goal<min||+goal>max))
 const recent=f.history.slice(-12).reverse()
 return <>
 <Box l="身体近况" sub={a<18?'身体还在发育，身高和体重会随成长变化。':rest?'孕期及恢复期自动暂停训练和体重计划。':'体重、力量和耐力会随生活习惯逐渐变化。'}>
 <BodySummary p={p} simple/>
 {(god||!g.hidden.includes('属性'))&&<div className="grid"><Meter n="力量" v={v.strength}/><Meter n="耐力" v={v.stamina}/></div>}
 {g.env.abo&&p.abo?.kind==='Alpha'&&<small>{p.body?.fixed?'身高沿用自定值。':'分化后，Alpha 的身高优势会随发育逐渐显现。'}同等身高下，Alpha 通常骨架更大，力量也更强。</small>}
 </Box>
 {a>=18&&!p.dead&&<Box l={'当前计划 · '+f.plan+(rest?'（暂停）':'')} sub={f.goal!=null&&!hide?'目标 '+f.goal+' kg · 还差 '+Math.abs(f.goal-v.weight).toFixed(1)+' kg':'切换计划不消耗行动。'}>
 {can&&<>
 <Chips list={Body.plans} v={plan} set={select}/>
 <small>{{维持:'停止自动调整，保留训练和日常活动带来的变化。',增重:'逐月增加体重。加餐也能增加体重，恢复精力。',减重:'开始减肥计划，耐力训练也能帮助减重。',增肌:'在体重缓慢上升的同时提升力量。'}[plan]}</small>
 {plan!=='维持'&&<>
 {!hide&&min<=max&&<F l={'目标体重（kg） · '+min+' 至 '+max} v={goal} set={setGoal} type="number" min={min} max={max} step=".1" placeholder="留空自动设定"/>}
 <small>{min>max?'已达到当前体格的调整边界。':'默认调整 3 kg，接近体格边界时会缩小目标。按月结算，达成后自动维持。'}</small>
 </>}
 <B main disabled={locked||plan===f.plan&&(plan==='维持'||hide||+goal===f.goal)} click={()=>apply(plan)}>{plan===f.plan&&(plan==='维持'||hide||+goal===f.goal)?'当前计划生效中':plan==='维持'?'转为维持':'执行'+plan+'计划'}</B>
 </>}
 {rest&&f.plan!=='维持'&&<B click={()=>{select('维持');apply('维持')}}>停止计划</B>}
 </Box>}
 {!p.dead&&!rest&&a>=2&&<Box l="主动安排" sub={M.meter(g)+' · 每项占 1 次行动，同月反复训练的效果会递减。'}>
 {can?Body.workouts.map((val,i)=><div className="line" key={val}>
 <small>{['提升力量，略微增重','提升耐力，略微减重','恢复精力，增加体重 · '+price(g,18)+g.c.unit][i]}</small>
 <B disabled={!M.left(g)||(i===2?g.cash<price(g,18):g.energy<10)} click={()=>commit({type:'体格锻炼',val,act:val})}>{val}</B></div>):<B disabled={!M.left(g)} click={()=>commit({type:'运动'})}>{a<6?'活动身体':'日常运动'}</B>}
 </Box>}
 {!hide&&<Box l="体格记录" sub="最近 12 条 · 每月及主动训练后记录">
 {recent.map((r,j)=><div className="line" key={j}><small>{date(r.t)} · {r.why}</small><b>{r.h} cm　{r.weight} kg</b>{(god||!g.hidden.includes('属性'))&&<small>力量 {r.strength} · 耐力 {r.stamina}</small>}</div>)}
 </Box>}
 </>
}

function WealthEditor({c,patch}){
 const s=W.setting(c),[scale,savings,grant,brief]=W.wealth(s.level)
 return <Box l="家庭条件" sub={brief}>
 <F l="生活条件" v={c.setting?.level||'自动'} set={level=>patch({setting:{...c.setting,level}})} opts={W.levels.map(v=>v==='自动'?[v,'自动 · '+s.level]:v)}/>
 <small>未成年家庭收入 ×{scale} · 每学段家庭助学上限 {price({env:s,c},grant).toLocaleString('zh-CN')}{c.unit}</small>
 <B disabled={c.locks.includes('家境')||c.cash===savings} click={()=>patch({cash:savings})}>使用参考资金 · {savings.toLocaleString('zh-CN')}{c.unit}</B>
 <small>切换阶层保留手填资金。家境、学校和见面场合都会影响日常社交圈。</small>
 </Box>
}
function BirthEditor({c,patch}){
 const s=W.setting(c),data=s.abo&&Origin.setup(c)
 if(!data)return null
 const [dad,mom]=data.parents
 function choose(r){
  patch({family:c.family.map(p=>p===dad?{...p,secondary:r.dad}:p===mom?{...p,secondary:r.mom}:p)})
 }
 return <details open={!!data.warning||undefined} className="lineage">
 <summary>亲生父母组合 · {data.warning?'请调整':data.choices.length===1?data.choices[0].row:data.choices.length+' 种可用'}</summary>
 <small>父亲在左，母亲是孕育方。随机时只会从已开启、且符合手填设定的组合里抽取。养父母和监护人不受此限制。</small>
 {data.warning&&<p className="hint">{data.warning}</p>}
 <div className="row">{data.rows.map(r=><B key={r.row} on={r.dad===dad.secondary&&r.mom===mom.secondary} click={()=>choose(r)}>父亲 {r.dad} · 母亲 {r.mom}</B>)}</div>
 <B click={()=>choose({dad:'随机',mom:'随机'})}>按可用组合随机</B>
 {data.warning&&<B click={()=>patch({family:c.family.map(p=>p===dad?{...p,role:'养父'}:p===mom?{...p,role:'养母'}:p)})}>设为收养家庭，保留两人分化</B>}
 </details>
}
function BirthNotice(){
 const {g,open}=ctx(),d=Origin.inspect(g),r=g.home.repair
 if(!d||d.valid&&!r?.auto||g.hidden.includes('身世'))return null
 return <B i={Home} click={()=>open('家庭日常')}>{!d.valid?'父母组合待核对':r.auto?'已修正父母组合 · '+r.before+' 变为 '+r.after:'查看家庭档案'}</B>
}
function FamilyFile(){
 const {g,commit,confirm}=ctx(),d=Origin.inspect(g),r=g.home.repair
 const [level,select]=use(g.c.setting?.level||'自动')
 const [factor,,grant,brief]=W.wealth(g.env.level)
 return <>
 {!g.hidden.includes('家境')&&<Box l={'家庭条件 · '+g.env.level} sub={brief}>
 <small>未成年家庭收入 ×{factor} · 每学段最多资助 {price(g,grant).toLocaleString('zh-CN')}{g.c.unit}。助学金额从学费中直接抵扣。</small>
 <details><summary>调整家境</summary>
 <F l="之后的生活条件" v={level} set={select} opts={W.levels}/>
 <B click={()=>commit({type:'家庭条件',val:level,act:'调整家庭条件 · '+level})}>保存条件，保留现有资金</B></details>
 </Box>}
 {d&&!g.hidden.includes('身世')&&<Box l={'亲生父母 · '+(d.valid?'组合有效':'需要核对')} sub={'父亲 '+A.nameBadge(g,d.parents[0])+'　母亲 '+A.nameBadge(g,d.parents[1])}>
 {r&&<small>{r.auto?'升级时已修正':'已调整'} · {r.before} 变为 {r.after}。先前的剧情和亲属关系保留。</small>}
 <details open={!d.valid||undefined}><summary>核对出生时的组合</summary>
 <small>父亲在左，母亲在右。仅调整父母的分化资料，保留姓名、亲属关系和主角分化结果。</small>
 {d.rows.map(o=><B key={o.row} disabled={o.row===d.now} click={()=>confirm('调整父母组合','改为父亲 '+o.dad+'、母亲 '+o.mom+'。保留原有经历，只更新当前档案。',()=>commit({type:'父母核对',val:o.row,act:'核对父母 · '+o.row}))}>父亲 {o.dad} · 母亲 {o.mom}</B>)}
 {!d.rows.length&&<small>当时没有启用可用组合。可从上帝控制台调整人物资料或指定收养关系。</small>}</details>
 </Box>}
 </>
}
function SourceLine({p,detail=false}){
 const {g}=ctx(),s=D.source(g,p)
 if(!p.known||p.kin)return null
 return <small className="sourceLine">{p.household&&<b>{p.household} · </b>}{s.group==='其他'?'其他':'初识 · '+s.group}{s.place&&s.place!==s.group?' · '+s.place:''}{detail&&s.t?'　'+date(s.t):''}</small>
}
function Rhythm({p}){
 const {g,commit}=ctx(),d=Together.read(g,p)
 if(!d)return null
 const r=d.history
 return <article className="rhythm"><div className="line"><h3>我们的相处方式</h3><small>{d.known?(d.chemical?'信息素匹配 ':'感情契合 ')+d.score+'%':'尚未共同检测'}</small></div>
 <p>{r.last||'见面之前，先商量一下彼此喜欢怎样相处。'}</p>
 <div className="row chips">{d.modes.map(val=><B key={val} on={val===r.plan} disabled={val===r.plan} click={()=>commit({type:'相处约定',id:p.id,val,act:'和'+p.name+'约定 · '+val})}>{val}</B>)}</div>
 <small>{r.steps>=3?'已经记住彼此的习惯。':'约定会影响接下来的见面、照护和邀约。'}调整约定不消耗行动。</small>
 </article>
}
function AdmitLater(){
 const {g,commit}=ctx(),d=g.me.edu.admission
 if(!d||d.open||g.me.dead)return null
 return <B i={BookOpen} click={()=>commit({type:'升学决定',val:'继续',act:'重新查看招生简章'})}>继续择校 · {d.degree===4.5?'专升本':L.stages[d.stage]}</B>
}
function Admissions(){
 const {g,commit,confirm}=ctx(),e=g.me.edu,d=e.admission,n=d.stage,done=n>7
 const [tab,setTab]=use(done?'就业':e.offer?'留学':'本地'),[major,choose]=use(e.major||g.c.major||L.majors[0])
 const later=()=>commit({type:'升学决定',val:'稍后',act:done?'完成学业':'稍后择校'})
 const rows=L.schools(g).filter(o=>!!o.country===(tab==='留学'))
 const stage=d.degree===4.5?'专升本':L.stages[n]
 return <Modal l={done?'博士毕业':n===1?'第一次入园':'选择下一所学校'} close={later}>
 <div className="enrolHero"><small>{date(d.t)}　·　{years(g)}</small>
 <h2>{d.from?d.from+'毕业':n===1?'幼儿园的报名表':stage+'报名季'}</h2>
 <p>{done?'最后一篇答辩稿已经收好。接下来，我想在哪里开始工作？':n===1?'桌上摊着几张彩色的照片。我指了指其中一张，想知道院子里有没有秋千。':d.from?'我把毕业证小心收好，翻开新学段的招生简章。':'到了新学段，我想选一处适合自己的地方。'}</p>
 <div className="row"><b>{done?'学业完成':'下一站 · '+stage}</b><small>成绩 {+e.score.toFixed(1)}　外语 {+e.language.toFixed(1)}</small></div></div>
 <div className="line"><small>时间已暂停，选择不消耗行动。</small><B click={later}>{done?'自由安排':'稍后择校'}</B></div>
 {n>=5&&!done&&<Chips list={['本地','留学','就业']} v={tab} set={setTab}/>}
 {tab==='就业'?<>
 {L.jobs(g).map(j=><Box key={j.id} l={j.title} sub={j.unit+' · 月薪 '+price(g,j.salary)+g.c.unit}>
 <small>{j.tasks.join(' · ')}</small>
 <B disabled={!!j.reasons.length||L.job(g)?.id===j.id} click={()=>confirm('确认入职','入职'+j.unit+'，之后仍能在学业页申请学校。',()=>commit({type:'升学决定',val:'就业',job:j.id,act:'毕业入职 · '+j.title}))}>{j.reasons.join(' · ')||(L.job(g)?.id===j.id?'当前工作':'入职')}</B></Box>)}
 </>:<>
 {n>=5&&<F l="就读专业" opts={L.majors} v={major} set={choose}/>}
 <SchoolList rows={rows} major={major} decision overseas={tab==='留学'} key={tab}/>
 </>}
 </Modal>
}
function SchoolList({rows,major,overseas=false,decision=false}){
 const {g,commit,confirm}=ctx(),e=g.me.edu,s=e.school,n=L.level(g),[filter,set]=use('全部'),hide=g.hidden.includes('家境')
 const money=v=>v.toLocaleString('zh-CN')+g.c.unit
 const list=rows.map(o=>{
  const offer=e.offer?.id===o.id&&e.offer.stage===n&&e.offer.until>g.t?e.offer:null
  const here=s?.id===o.id&&s.stage===n,apply=overseas&&!offer,cost=offer?.cost??o.cost,aid=offer?.aid??o.aid,grant=offer?offer.grant||0:o.grant
  const why=here?'在读':o.reasons.join('、')||(!apply&&cost>g.cash?'资金不足':'')
  const group=[0,9,5].includes(o.group)?'公办公益':[1,6].includes(o.group)?'实验重点':[2,10,11].includes(o.group)?'私立国际':'特色职教'
  return {...o,here,offer,apply,cost,aid,grant,why,groupName:group}
 })
 const rest=list.filter(o=>filter==='全部'||filter==='可申请'&&!o.why||filter===o.groupName)
 const select=o=>{
  const act=(o.apply?'申请':s?'转入':'入读')+o.name
  const action={type:decision?'升学决定':o.apply?'申请留学':'入学',val:o.id,major,act}
  if(o.apply)return commit(action)
  confirm(act,'本学段实付 '+money(o.cost)+'。'+(decision?'本次不消耗行动。':'本次消耗一次行动。')+(s?'旧同学会保留，之前的学费不退。':'')+(o.country?'报到后在海外生活。':''),()=>commit(action),'确认报到')
 }
 return <>
 <small>{overseas?'先申请，录取后六个月内报到。':'学费按学段收取，成绩达 75 或 85 分分别减免 35% 或 65%。'}{!hide&&' 余额 '+money(g.cash)+' · 本学段剩余家庭助学 '+money(familyBudget(g,n))+'。'}</small>
 {!overseas&&<Chips list={['全部','可申请',...new Set(list.map(o=>o.groupName))]} v={filter} set={set}/>}
 {!rest.length&&<p className="hint">目前没有符合条件的学校。可以稍后再来，先提升成绩或外语。</p>}
 {rest.map(o=><article className={'schoolRow campus62'+(o.here?' current':'')} key={o.id}>
 <div className="line"><small className="campusTag">{o.category}</small><small>{o.title} · {o.years} 年</small></div>
 <h3>{o.name}</h3>
 <p>{o.course} · {o.resources}</p>
 <small>同学家庭　{o.network}</small>
 <small>课程效率 ×{o.bonus}　{[o.cut?'成绩 ≥ '+o.cut:'免试',o.lang?'外语 ≥ '+o.lang:''].filter(Boolean).join(' · ')}</small>
 {o.country&&g.env.abo&&<small>当地制度 · {o.country==='北岚'?'平权社会':'分型管理'}</small>}
 {!o.here&&<div className="line"><div><b>{o.cost?'实付 '+money(o.cost):o.grant?'家庭承担全部学费':'免学费'}</b>
 {!!(o.aid||o.grant)&&<small>原学费 {money(o.tuition)}{o.aid?' · 减免 '+Math.round(o.aid*100)+'%':''}{!hide&&o.grant?' · 家庭资助 '+money(o.grant):''}</small>}</div>
 <B main={!o.why} disabled={!!o.why} click={()=>select(o)}>{o.why||(o.apply?'申请留学':o.offer?'确认报到':s?'转入此校':'申请入学')}</B></div>}
 {o.here&&<small>目前在读</small>}{o.offer&&<small>已录取 · 请在 {date(o.offer.until)} 前报到</small>}
 </article>)}
 </>
}
