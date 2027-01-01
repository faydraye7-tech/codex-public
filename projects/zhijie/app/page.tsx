'use client'
import {fields,requestCases,parseCases} from './cases'
import React,{useState,useEffect,useRef} from 'react'
import { LayoutDashboard,LibraryBig,ChartNoAxesCombined,NotebookPen,Search,CalendarDays,Plus,Sparkles,Clock3,ChartNoAxesColumn,BookOpen,Check,Flame,Target,BookOpenCheck,ChevronRight,ChevronLeft,X,SlidersHorizontal,Bookmark,Lightbulb,PenLine,CloudCheck,Download,RefreshCw,Info,GraduationCap,Trash2,RotateCcw,CircleAlert,Menu,ChevronDown,Clipboard,Atom,Sun,BrainCircuit} from 'lucide-react'
import {type Day,type Quiz,history,empty,graded,correct,weak,solid,state,today,grade,verdict} from './study'
import {suggest,latest,pool} from './lessons'
const nav=['学习总览','学习档案','知识进度','错题与薄弱点']
const icons=[LayoutDashboard,LibraryBig,ChartNoAxesCombined,NotebookPen]
const fmt=(date:string)=>date.slice(5).replace('-','月')+'日'
const md=(date:string)=>date.slice(5).replace('-','/')
const num=(i:number)=>String(i).padStart(3,'0')
const types=['','正确','部分正确','错误']
const reasons=['','充分','部分','待补充']
const levels=Array.from({length:41},(_,i)=>((i+10)/10).toFixed(1))
const shift=(date:string,k:number)=>new Date(+new Date(date)+k*86400000).toISOString().slice(0,10)
function Pick({value,items,on,tip='请选择'}:{value:string,items:string[],on:(v:string)=>void,tip?:string}){return <span className="pick"><select aria-label={tip} value={value} onChange={e=>on(e.target.value)}>{items.map(i=><option key={i} value={i}>{i||tip}</option>)}</select><ChevronDown size={15}/></span>}
function Thumb({d}:{d:Day}){
return <div className={'thumb '+d.id}><svg width="38" height="38" viewBox="0 0 40 40" fill="none">{d.id==='day3'?<g stroke="#4275e9" strokeWidth="1.7" strokeLinecap="round">{Array.from({length:6},(_,i)=><path key={i} d={'M3 '+(15+i*2)+'C12 '+(-8+i*5)+' 22 '+(43+i*1.5)+' 37 '+(12+i*2)}/>)}</g>:d.id==='day2'?<g><path fill="#ffce26" d="M5 27C2 17 14 5 25 10Q35 10 31 19C30 31 19 36 10 32Q3 35 5 27"/><path fill="#70ae46" d="M24 10Q24 0 38 4Q35 14 24 10"/><path stroke="white" strokeLinecap="round" strokeWidth="2.3" d="M10 23Q12 15 19 14"/><path d="M17 30q10-3 12-11" stroke="#ffad17" strokeWidth="2.5" strokeLinecap="round"/></g>:d.id==='day1'?<g><rect x="4" y="18" width="8" height="16" fill="#b7a2fa" rx="2"/><rect x="16" y="11" width="8" height="23" fill="#9271ec" rx="2"/><rect x="28" y="6" width="8" height="28" fill="#775add" rx="2"/><path d="M3 8L18 19L26 16L37 27" stroke="white" strokeWidth="2.6"/></g>:<BookOpen x="4" y="4" width="32" height="32" stroke="#356fe5"/>}</svg></div>}
function Overview({ds,date}:{ds:Day[],date:string}){
 const unique=new Set(ds.map(d=>d.date)),n=ds.reduce((s,d)=>s+graded(d),0),c=ds.reduce((s,d)=>s+correct(d),0)
 let streak=0,k=unique.has(date)?0:-1
 while(unique.has(shift(date,k--)))streak++
 const monday=shift(date,-((new Date(date).getUTCDay()+6)%7))
 return <section className="card overview"><h2>学习概况</h2><div className="stats">
 <div><span><BookOpenCheck color="#4278f5"/>累计学习</span><strong>{unique.size}</strong> 天</div>
 <div><span><Flame color="#fb8842"/>连续学习</span><strong>{streak}</strong> 天</div>
 <div><span><Target color="#0bab86"/>正确率</span><strong>{n?Math.round(c/n*100):'—'}</strong> {n?'%':''}</div>
 </div><div className="flex weektitle"><b>本周学习</b><small>{Array.from({length:7},(_,i)=>unique.has(shift(monday,i))).filter(Boolean).length} / 7 天</small></div><div className="week">{[...'一二三四五六日'].map((w,i)=>{const dt=shift(monday,i);return <div key={w} title={dt}><small>周{w}</small><span className={(unique.has(dt)?'done ':'')+(dt===date?'now':'')}>{unique.has(dt)?<Check size={17} strokeWidth={2.7}/>:Number(dt.slice(8))}</span></div>})}</div></section>
}
function Chart({ds}:{ds:Day[]}){
 const [focus,F]=useState(-1)
 const data=ds.slice(-6),d=latest(ds),v=verdict(d),xs=[...data.map(t=>t.level),v.level],pos=xs.map((v,i)=>[32+264*i/(xs.length-1),174-v*31]),line=pos.slice(0,-1).join(' '),last=pos[pos.length-1]
 return <section className="card chart"><div className="flex"><h2>难度变化</h2><small>满分 5 级</small></div>
 <svg viewBox="0 0 320 203" width="100%" aria-label="最近学习难度与下一篇建议"><defs><linearGradient id="fill" x2="0" y2="1"><stop stopColor="#4486ff" stopOpacity=".22"/><stop offset="1" stopColor="#4486ff" stopOpacity=".01"/></linearGradient></defs>
 {[1,2,3,4,5].map(i=><g key={i}><text x={0} y={179-i*31}>{i}</text><path stroke="#e2e8f1" strokeDasharray="4 4" d={'M26 '+(174-i*31)+'h283'}/></g>)}
 <polygon points={'32,160 '+line+' '+pos[pos.length-2][0]+',160'} fill="url(#fill)"/>
 <polyline points={line} fill="none" stroke="#3374ef" strokeWidth="3" strokeLinejoin="round"/>
 <line x1={pos[pos.length-2][0]} y1={pos[pos.length-2][1]} x2={last[0]} y2={last[1]} stroke="#548bfb" strokeWidth="2.6" strokeDasharray="5 4"/>
 {pos.map(([x,y],i)=><g key={i} onMouseEnter={()=>F(i)} onMouseLeave={()=>F(-1)}><circle cx={x} cy={y} r="5" fill={i===data.length?'white':'#3a79f7'} stroke={i===data.length?'#3a79f7':'white'} strokeWidth="2"/><text textAnchor="middle" x={x} y={y-13} className="pt">{xs[i].toFixed(1)}</text><text textAnchor="middle" x={x} y="181">{data[i]?md(data[i].date):'下篇'}</text></g>)}
 </svg><div className="chartfoot">{data[focus]?data[focus].title+' · '+data[focus].level.toFixed(1):<><i/>学习难度 <i/>下篇建议</>}</div></section>
}
function Dialog({title,close,children}:{title:string,close:()=>void,children:React.ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const a=ref.current!;a.showModal();return ()=>a.close()},[])
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();close()}}><div className="flex dhead"><h2>{title}</h2><button aria-label="关闭" onClick={close}><X/></button></div><div className="dbody">{children}</div></dialog>
}
export default function Page(){
 const [all,A]=useState<Day[]>(history),[ready,R]=useState(false),[date,D]=useState('2026-12-27'),[error,E]=useState(''),[busy,B]=useState(false),[page,P]=useState(0),[search,S]=useState(''),[filter,L]=useState(''),[modal,M]=useState(''),[draft,W]=useState<Day|null>(null),[dirty,G]=useState(false),[msg,T]=useState(''),[tagstr,H]=useState(''),[part,U]=useState(0),[menu,N]=useState(false),[sel,J]=useState(''),[confirm,C]=useState(false)
 const [library,setLibrary]=useState(pool),[raw,setRaw]=useState(''),[mode,setMode]=useState(false)
 const ref=useRef<HTMLInputElement>(null)
 const ds=all.filter(x=>!x.hidden).sort((a,b)=>a.date.localeCompare(b.date)||(a.updated||0)-(b.updated||0)),past=latest(ds),plan=verdict(past)
 const next=suggest(ds,date,sel,library)
 const active=past?.kind==='站内生成'&&graded(past)<3?past:null
 const intro=active||next,rev=ds.slice().reverse()
 const issues=rev.flatMap(d=>d.qs.map((q,i)=>({q,i,d}))).filter(x=>weak(x.q))
 const matches=(d:Day)=>[d.title,d.area,...d.tags,d.feedback,d.date,d.body,...d.qs.flatMap(q=>[q.prompt,q.reason,q.answer,q.note,q.review])].join(' ').toLowerCase().includes(search.toLowerCase().trim())
 const results=rev.filter(d=>matches(d)&&(!filter||state(d)===filter))
 function navigate(p:number){P(p);L('');S('');N(false);window.scrollTo(0,0)}
 function toast(s:string){T(s);setTimeout(()=>T(x=>x===s?'':x),3500)}
 async function load(){
  E('')
  try{
   const response=await fetch('/api/days',{cache:'no-store',credentials:'same-origin'})
   if(response.status===401||response.status===403||response.redirected){
    E('无法确认登录状态。请用创建知界的账号重新打开站点。')
    return
   }
   if(!response.ok)throw Error()
   const rows:Day[]=await response.json()
   A([...history.filter(x=>!rows.some(d=>d.id===x.id)),...rows])
   R(true)
  }catch{
   E('暂时无法读取云端学习档案，请稍后重试。')
   return
  }
  try{
   const extra=await fetch('/api/cases',{cache:'no-store',credentials:'same-origin'})
   if(!extra.ok)throw Error()
   const imported=await extra.json() as string[][]
   setLibrary([...pool,...imported])
  }catch{toast('档案已加载。补充案例暂时不可用，当前使用内置案例。')}
 }
 useEffect(()=>{D(today());load();const timer=setInterval(()=>D(today()),60000)
 const listener=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();if(!document.querySelector('dialog')){navigate(1);ref.current?.focus()}}}
 window.addEventListener('keydown',listener);return ()=>{clearInterval(timer);window.removeEventListener('keydown',listener)}},[])
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',warn);return ()=>window.removeEventListener('beforeunload',warn)},[dirty])
 async function save(d:Day,open=false){
 if(!ready||busy)return
 if(!d.date||!d.title.trim()||!d.tags.length)return toast('请填写日期、文章主题和至少一个核心概念。')
 if(ds.some(t=>t.id!==d.id&&t.title.trim().replace(/\s/g,'')===d.title.trim().replace(/\s/g,'')))return toast('档案中已有同名主题，请打开原记录补充反馈。')
 const obj={...d,title:d.title.trim(),updated:Date.now(),id:d.id||crypto.randomUUID()}
 B(true)
 try{
 const r=await fetch('/api/days',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)})
 if(!r.ok){toast(r.status===401||r.status===403?'登录状态已失效，内容尚未保存。请先保留输入。':r.status===409?'另一页面已更新此记录，请保留输入并刷新。':r.status===413?'内容过长，请缩短后再试。':'保存失败，请检查内容或网络后重试。');return}
 const out={...obj,...await r.json() as {version:number}};A(a=>[...a.filter(x=>x.id!==out.id),out]);G(false);C(false);J('')
 if(open){edit(out,0);toast('已生成并存入学习档案')}else{M('');toast(d.hidden?'记录已移入回收站':'学习档案已更新')}
 }catch{toast('网络中断，内容尚未保存，请重试。')}finally{B(false)}
 }
 function edit(d:Day,p=0){W(d);U(p);H(d.tags.join('、'));G(false);C(false);M('edit')}
 function patch(x:Partial<Day>){W(d=>d?{...d,...x}:null);G(true)}
 function qpatch(i:number,x:Partial<Quiz>,reset=true){if(draft)patch({qs:draft.qs.map((q,k)=>k===i?{...q,...x}:q),...(reset?{manual:undefined}:{})})}
 function close(){if(busy)return;if(dirty&&!confirm){C(true);return}M('');G(false);C(false)}
 function generate(force=false){if(active&&!force){edit(active);return}if(next)save(next,true);else M('more')}
 async function addCases(){
  let rows:string[][]
  try{rows=parseCases(raw)}catch{return toast('格式有误，请粘贴完整的案例数组，并核对所有中文字段。')}
  rows=rows.filter(row=>![...library.map(x=>x[0]),...ds.flatMap(x=>[x.title,...x.tags])].some(t=>t.replace(/\s+/g,'')===row[0].replace(/\s+/g,'')))
  if(!rows.length)return toast('这些主题已经存在，无需重复导入。')
  B(true)
  try{
   const r=await fetch('/api/cases',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows.map(a=>Object.fromEntries(fields.map((k,i)=>[k,a[i]]))))})
   if(!r.ok)throw Error()
   const x=await r.json() as string[][]
   setLibrary(prev=>[...prev,...x]);setRaw('');J(x[0]?.[0]||'');M('');toast('已补充 '+x.length+' 个案例')
  }catch{toast('导入失败，请检查网络或分批尝试。')}finally{B(false)}
 }
 function exportData(){
 const lines=[['日期','文章主题','领域','核心概念','文章','难度','题号','题目','我的答案','我的理由','批改结果','理由质量','批注','订正','理解程度','反馈','建议难度'],...ds.flatMap(d=>d.qs.map((q,i)=>[d.date,d.title,d.area,d.tags.join('、'),d.body,d.level,i+1,q.prompt,q.answer,q.reason,q.mark,q.depth,q.note,q.review||'',state(d),d.feedback,verdict(d).level]))]
 const csv=lines.map(a=>a.map(x=>'"'+String(x).replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='知界学习档案-'+date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 function rows(list:Day[]){return list.length?list.map(d=><button className="record" key={d.id} onClick={()=>edit(d)}>
 <Thumb d={d}/><div className="grow"><b>{d.title}</b><small>{fmt(d.date)}<em/>{d.area||d.tags.join(' · ')}</small></div>
 <div className="score">{graded(d)?<><strong>{correct(d)}</strong> / {graded(d)}</>:'—'}<small>答题正确</small></div>
 <span className={'status '+(graded(d)===3&&correct(d)===3?'ok':'')}>{state(d)}</span><ChevronRight size={17}/></button>):<p className="empty">没有匹配的记录</p>}
 const dayNo=(d:Day)=>num(ds.findIndex(x=>x.id===d.id)+1||ds.length+1)
 const progress=Array.from(new Set(rev.flatMap(d=>d.tags))).map(t=>{const pairs=rev.filter(d=>d.tags.includes(t)).flatMap(d=>d.qs.map((q,i)=>({d,q,i})).filter(x=>d.tags.length===1||x.i===d.tags.indexOf(t)));return {t,pairs,d:rev.find(x=>x.tags.includes(t))!}})
 const prompt='请为我写一篇新的中文跨学科学习文章，阅读约 10–15 分钟，结合数字经济专业、物化地背景与朋友圈问卷研究。避免下列主题及其近义重复：'+ds.map(d=>d.title+'（'+d.tags.join('、')+'）').join('、')+'。当前建议难度 '+plan.level+'/5。'+plan.why+' 最近一次记录：'+(past?.title||'无')+'。'+(past?.qs.map(q=>[q.prompt,q.answer,q.reason,q.mark,q.note].join(' / ')).join('；')||'')+' 请核实来源并给出链接，最后给恰好三道迁移题，先不要给答案。根据答题正确性和理由动态调整难度，没有反馈不要假定已掌握。'
 const copyText=mode?prompt.split(' 请核实来源')[0]+' 以上是我的学习背景。'+requestCases+' 还要避开以下备用主题：'+library.map(x=>x[0]).join('、'):prompt
 const notice=msg?<div className="toast" role="status">{msg}</div>:null
 return <><header><div className="wrap top"><button className="logo" onClick={()=>navigate(0)}><img src="/favicon.svg" alt="" width="36"/>知界</button>
 <nav className={menu?'show':''}>{nav.map((t,i)=>{const Icon=icons[i];return <button key={i} className={page===i?'selected':''} onClick={()=>navigate(i)}><Icon size={18}/>{t}</button>})}</nav>
 <label className="search"><Search size={18}/><input ref={ref} value={search} placeholder="搜索学习档案" aria-label="搜索学习档案" onChange={e=>{S(e.target.value);if(!page)P(1)}} onKeyDown={e=>{if(e.key==='Enter'){P(1);L('')}}}/>{search?<button onClick={()=>S('')} aria-label="清空搜索"><X size={16}/></button>:<kbd>⌘ K</kbd>}</label>
 <button className="avatar" aria-label="个人学习设置" onClick={()=>M('profile')}><img src="/cat.svg" width="39" alt="小猫头像"/></button><button className="hamb" aria-label="导航" onClick={()=>N(!menu)}><Menu/></button>
 </div></header>
 <main className="wrap">
 <div className="heading flex"><div><h1>{page?nav[page]:<>你好，Faydra <Sun className="sun" size={28} fill="#ffcb46" stroke="#ffb423" strokeWidth={2.2}/></>}</h1>
 <div className="date">{page===0?<><CalendarDays size={16}/>{date.slice(0,4)}年{fmt(date)}　星期{[...'日一二三四五六'][new Date(date).getUTCDay()]}</>:page===1?'共 '+ds.length+' 篇学习记录':page===2?'已记录 '+progress.length+' 个知识点':'待订正 '+issues.filter(x=>x.q.mark!=='正确').length+' 题 · 理由待完善 '+issues.filter(x=>x.q.mark==='正确').length+' 题'}</div></div>
 <button className="primary" disabled={!ready} onClick={()=>edit(empty(date,plan.level),3)}><Plus size={20}/>记录学习</button></div>
 {error?<section className="card" role="alert"><p>{error}</p><div className="actions"><button className="primary" onClick={load}><RefreshCw size={16}/>重新加载</button></div></section>:!ready?<div className="loading">正在读取学习档案…</div>:page===0?<div className="grid">
 <section className="hero">{intro?<><div className="eyebrow"><span><Sparkles size={16}/>{active?'继续学习':'下一篇推荐'}</span><em/>第 {dayNo(intro)} 天</div><h2>{intro.title}</h2><p>{intro.body.split('\n')[0]}</p>
 <div className="meta"><span><Clock3/> {intro.body.length>800?'10–15':'5–8'} 分钟</span><em/><span><ChartNoAxesColumn/> 难度 {intro.level.toFixed(1)} / 5</span></div>
 <div className="heroact"><button className="primary" disabled={busy} onClick={()=>generate()}>{active?<BookOpen size={18}/>:<Sparkles size={18}/>}{active?'继续学习':'生成下一篇'}</button>{next&&<button onClick={()=>M('plan')}><SlidersHorizontal size={16}/>{active?'下一篇计划':'调整选题'}</button>}</div></>:<><h2>拓展新主题</h2><p>案例库中的主题已完成，带上近期反馈继续探索。</p><button className="primary" onClick={()=>generate()}>生成学习提示词</button></>}</section>
 <Overview ds={ds} date={date}/>
 <section className="card recent"><div className="flex"><h2>最近学习</h2><button className="link" onClick={()=>navigate(1)}>查看全部<ChevronRight size={16}/></button></div>{rows(rev.slice(0,3))}</section>
 <Chart ds={ds}/>
 <section className="card wide"><div className="flex"><h2>复习提醒</h2><button className="link" onClick={()=>navigate(3)}>查看全部<ChevronRight size={16}/></button></div>{issues.length?issues.slice(0,2).map(({q,i,d})=><button className="remind" key={d.id+i} onClick={()=>edit(d,2)}><Lightbulb size={18}/><b>{d.tags[i]||d.title}</b><span>{q.note||q.depth||'待订正'}</span><ChevronRight size={16}/></button>):<p>暂无待复习的题目。</p>}</section>
 </div>:page===1?<section className="card archive"><p className="callout">聊天里的新文章和批改不会自动同步到这里。可以用“记录学习”补录。</p><div className="flex"><Pick tip="全部状态" value={filter} items={['','待反馈','待批改','待补全','待巩固','初步理解','已掌握']} on={L}/><button className="link" onClick={exportData}><Download size={17}/>导出档案</button></div>{rows(results)}</section>:page===2?<><section className="card expl"><Info size={20}/>每题按顺序对应一个核心概念。答对且理由充分才计入掌握进度，未批改的记录保留为待判断。</section><div className="know">{progress.filter(x=>matches(x.d)||x.t.includes(search)).map(({t,pairs,d})=>{
 const total=pairs.filter(x=>x.q.mark&&x.q.answer.trim()).length,k=pairs.filter(x=>solid(x.q)).length
 return <button key={t} className="card topic" onClick={()=>edit(pairs.find(x=>!solid(x.q))?.d||d,2)}><div className="flex"><b>{t}</b><ChevronRight size={17}/></div><small>{d.title} · {total?'已批改 '+total+' 题':'待判断'}</small><progress max={Math.max(1,pairs.length)} value={k}/><div className="flex"><span>{!total?'待判断':k===pairs.length?'已掌握':pairs.some(x=>x.q.mark&&x.q.mark!=='正确')?'待巩固':'初步理解'}</span><small>理由充分且正确 {k} / {pairs.length}</small></div></button>})}</div>{!rev.some(matches)&&<p className="empty">没有匹配的知识点</p>}</>:<>
 <div className="tabs">{['待复习','错题','理由待完善','已复习'].map((t,i)=><button key={t} className={(!filter&&!i)||filter===t?'on':''} onClick={()=>L(t)}>{t}</button>)}</div>
 {(()=>{const list=rev.filter(matches).flatMap(d=>d.qs.map((q,i)=>({q,d,i}))).filter(({q})=>filter==='已复习'?q.fixed:weak(q)&&(filter==='错题'?q.mark!=='正确':filter==='理由待完善'?q.mark==='正确':true))
 return list.length?list.map(({d,q,i})=><section className="card review" key={d.id+i}><div className="flex"><small>{d.date} · {d.title} · 第 {i+1} 题</small><span className="status">{q.fixed?'已复习':q.mark==='正确'?'理由待完善':q.mark}</span></div><h3>{q.prompt||d.tags[i]||d.title}</h3><p>我的答案　{q.answer}</p><p>我的理由　{q.reason||'未填写'}</p><div className="callout">{q.note||'回到案例，检查推理依据。'}{q.review&&<p>订正记录　{q.review}</p>}</div><button className="link" onClick={()=>edit(d,2)}><PenLine size={16}/>复习与订正</button></section>):<section className="card empty">暂无符合条件的题目</section>})()}</>}
 </main>
 {modal==='profile'&&<Dialog title="我的学习" close={close}><h3>Faydra · 每日认知边界拓展</h3><p>数字经济专业 · 物理、化学、地理 · 社会学问卷与访谈</p><div className="callout"><CloudCheck size={18}/> 学习记录保存到私人站点，可在登录后继续学习。对话中的新文章和批改需要通过“记录学习”补录。</div><h3>难度如何调整</h3><p>每篇三题。三题全对且理由充分时提高半级，答对不超过一题或主动反馈有挑战时降低半级，其余维持原级。缺少完整批改时不升级。范围为 1 至 5 级。</p><p>生成器使用 {library.length} 个跨学科案例，依最近更新的记录安排主题、提示和练习。已记录的主题会被排除。理由初评只检查关键词与推理连接，需自行核对。可在批改页修正结果。</p><div className="actions"><button className="secondary" onClick={exportData}><Download size={17}/>导出档案</button><button className="secondary" onClick={()=>M('more')}>补充案例或拓展新主题</button></div>
 {all.some(d=>d.hidden)&&<><h3>回收站</h3>{all.filter(d=>d.hidden).map(d=><div className="flex" key={d.id}>{d.title}<button className="link" disabled={busy} onClick={()=>save({...d,hidden:false})}><RotateCcw size={16}/>恢复</button></div>)}</>}</Dialog>}
 {modal==='more'&&<Dialog title="继续拓展新主题" close={close}><div className="tabs"><button className={!mode?'on':''} onClick={()=>setMode(false)}>撰写单篇文章</button><button className={mode?'on':''} onClick={()=>setMode(true)}>批量补充案例</button></div><p>{mode?'把下方提示词复制到对话中，将返回的案例粘贴至底部。导入后，新主题可以参与站内推荐与出题。':'下面的提示词已带上近期批改、难度和已学主题。可复制到对话中生成新文章，再用“记录学习”保存。'}</p><textarea rows={6} value={copyText} readOnly onFocus={e=>e.target.select()}/><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(copyText);toast('已复制学习提示词')}catch{toast('请选中文字手动复制')}}}><Clipboard size={17}/>复制提示词</button>{mode&&<><label>粘贴案例内容<textarea rows={6} placeholder="请粘贴完整的案例数组，每次最多 20 个。" value={raw} onChange={e=>setRaw(e.target.value)}/></label><button disabled={!raw.trim()||busy} className="primary" onClick={addCases}>导入案例</button></>}{notice}</Dialog>}
 {modal==='plan'&&next&&<Dialog title="下一篇学习计划" close={close}><div className="callout"><b>建议难度 {plan.level.toFixed(1)} / 5</b><p>{plan.why}</p></div><label>跨学科选题<Pick value={next.title} items={library.filter(([t])=>suggest(ds,date,t,library)?.title===t).map(x=>x[0])} on={J}/></label><p>{next.area} · {next.body.split('\n')[0]}</p><p>自动排除档案中已出现的主题。生成后保存到档案，缺少批改的主题保留原进度，不会被视为已掌握。</p><div className="actions"><button className="secondary" onClick={()=>J('')}>恢复推荐</button><button className="primary" disabled={busy} onClick={()=>generate(true)}><Sparkles size={18}/>生成下一篇</button></div>{notice}</Dialog>}
 {modal==='edit'&&draft&&<Dialog title={draft.id?draft.title:'记录学习'} close={close}>
 {confirm?<><h3>有尚未保存的修改</h3><p>关闭后会丢失本次修改。</p><div className="actions"><button className="secondary" onClick={close}>放弃修改</button><button className="primary" onClick={()=>C(false)}>继续编辑</button></div></>:<>
 <div className="tabs sticky">{['阅读文章','我的答题','批改反馈','编辑记录'].map((t,i)=><button key={t} className={part===i?'on':''} onClick={()=>U(i)}>{t}</button>)}</div>
 <div className="panel" key={part}>
 {part===0?<article><small>{draft.date}　·　{draft.area}　·　难度 {draft.level.toFixed(1)} / 5</small><div className="tags">{draft.tags.map(t=><span key={t}>{t}</span>)}</div>
 {draft.kind==='历史摘要'&&<div className="callout">根据历史学习记录整理的复习摘要，题目为要点回顾。原答与批改结果已保留。</div>}
 {(draft.body||'请在“编辑记录”中补充文章内容。').split(/\n\n/).map((p,i)=>p.length<20?<h3 key={i}>{p}</h3>:<p key={i}>{p}</p>)}
 {draft.source&&<a href={draft.source} target="_blank" rel="noreferrer">{draft.id==='day4'?'研究原文 · 美洲乌鸦如何通过社会学习识别危险人物':'拓展阅读 · 斯坦福哲学百科《卡尔·波普尔》'}</a>}
 {draft.focus&&<div className="callout"><b>本篇推荐依据</b><p>{draft.focus}</p></div>}
 </article>:part===1?<><p className="muted">先写判断，再解释判断成立的条件。可以随时保存，稍后继续。</p>
 {draft.qs.map((q,i)=><div key={i} className="qbox"><h3>第 {i+1} 题 · {draft.tags[i]||draft.title||'练习'}</h3>
 {q.options?<><p>{q.prompt}</p>{q.options.map((o,k)=><button key={o} className={'option '+(q.answer===o?'chosen':'')} onClick={()=>qpatch(i,{answer:o,mark:'',depth:'',note:'',fixed:''})}>{k?'乙':'甲'}　{o}</button>)}</>:<><label>题目<input value={q.prompt} placeholder="填写题目或要点" onChange={e=>qpatch(i,{prompt:e.target.value,mark:'',depth:'',note:'',fixed:''})}/></label><label>我的答案<input value={q.answer} placeholder="输入选项、数值或结论" onChange={e=>qpatch(i,{answer:e.target.value,mark:'',depth:'',note:'',fixed:''})}/></label></>}
 <label>我的理由<textarea rows={3} placeholder="写下你的依据、推导或反例" value={q.reason} onChange={e=>qpatch(i,{reason:e.target.value,depth:'',fixed:'',...(q.key?{mark:'',note:''}:{})})}/></label>
 </div>)}</>:part===2?<><div className="callout"><b>{state(draft)}　·　{graded(draft)?correct(draft)+' / '+graded(draft)+' 题正确':'暂无批改'}</b><p>下篇建议难度 {verdict(draft).level.toFixed(1)} / 5　{verdict(draft).why}</p></div>
 <p className="muted">{draft.kind==='站内生成'?'按答案与理由关键词初评，可能误判。请对照解析核实，必要时修改。':'可在此记录或修正每题的批改结果。'} 没有作答的题目不会计入掌握进度。</p>
 {draft.qs.map((q,i)=><div key={i} className="qbox"><h3>第 {i+1} 题 · {q.prompt||draft.tags[i]||'练习'}</h3><p>我的答案　{q.answer||'未填写'}</p><p>我的理由　{q.reason||'未填写'}</p>{q.answer.trim()?<>
 {q.key&&<div className="callout">参考答案　{q.key}<p>{q.solution}</p></div>}
 <div className="fields"><label>批改结果<Pick value={q.mark} items={types} tip="待批改" on={mark=>qpatch(i,{mark,fixed:''})}/></label><label>理由质量<Pick value={q.depth} items={q.reason.trim()?reasons:['','待补充']} tip="待判断" on={depth=>qpatch(i,{depth,fixed:''})}/></label></div>
 <label>批改说明<textarea rows={2} value={q.note} onChange={e=>qpatch(i,{note:e.target.value},false)}/></label>
 {(weak(q)||q.fixed||q.review)&&<><label>订正与复习<textarea rows={2} value={q.review||''} placeholder="保留原答，在这里补充新的解释" onChange={e=>qpatch(i,{review:e.target.value,fixed:''},false)}/></label>
 <button className="link" disabled={!q.review?.trim()} onClick={()=>qpatch(i,{fixed:q.fixed?'':date},false)}>{q.fixed?'撤销已复习标记':'标记已复习'}</button></>}
 </>:<button className="link" onClick={()=>U(1)}>先填写答案</button>}</div>)}
 <label>本篇感受<Pick value={draft.feel||''} items={['','轻松','刚刚好','有挑战']} tip="尚未反馈" on={feel=>patch({feel,manual:undefined})}/></label>
 <label>学习反馈与后续调整<textarea rows={3} value={draft.feedback} placeholder="哪里费力？下次希望练习什么？可写计算、地理、物理、化学、问卷或平台。" onChange={e=>patch({feedback:e.target.value})}/></label>
 {graded(draft)===3&&<label>后续难度<Pick tip="按答题和理由自动调整" value={draft.manual?.toFixed(1)||''} items={['',...levels]} on={v=>patch({manual:v?+v:undefined})}/></label>}
 </>:<>
 <div className="fields"><label>学习日期<input type="date" value={draft.date} onChange={e=>patch({date:e.target.value})}/></label><label>本篇难度<Pick value={draft.level.toFixed(1)} items={levels} on={v=>patch({level:+v,manual:undefined})}/></label></div>
 <label>文章主题<input maxLength={80} placeholder="这一天学了什么？" value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
 <label>跨学科领域<input value={draft.area} placeholder="例如：数字经济 × 物理学" onChange={e=>patch({area:e.target.value})}/></label>
 <label>核心概念<input placeholder="按题目顺序填写，用顿号分隔" value={tagstr} onChange={e=>{H(e.target.value);patch({tags:[...new Set(e.target.value.split(/[，,、；;]+/).map(s=>s.trim()).filter(Boolean))]})}}/></label>
 <label>文章正文或摘要<textarea rows={8} value={draft.body} placeholder="粘贴每日文章或写下自己的理解" onChange={e=>patch({body:e.target.value})}/></label>
 {draft.id&&<button className="danger" onClick={()=>M('delete')}><Trash2 size={16}/>移入回收站</button>}</>}
 </div>
 <div className="foot">{part===2?<button className="secondary" onClick={()=>U(1)}>返回答题</button>:<button className="secondary" disabled={busy} onClick={()=>save(draft)}>{busy?'保存中…':'保存记录'}</button>}
 {part===1?<button className="primary" onClick={()=>{if(draft.qs.some(q=>q.key&&q.answer)){patch({qs:draft.qs.map(grade),manual:undefined})}U(2)}}>{draft.qs[0].key?'提交批改':'填写批改'}</button>:part===2?<button className="primary" disabled={busy} onClick={()=>save(draft)}>保存反馈</button>:<button className="primary" onClick={()=>U(1)}>{part===0&&graded(draft)===3?'查看答题':'开始答题'}</button>}</div></>}{notice}</Dialog>}
 {modal==='delete'&&draft&&<Dialog title="移入回收站" close={()=>M('edit')}><p>移除《{draft.title}》后将重新计算进度，可从头像菜单恢复。</p><div className="actions"><button className="secondary" onClick={()=>M('edit')}>取消</button><button className="primary" disabled={busy} onClick={()=>save({...all.find(d=>d.id===draft.id)!,hidden:true})}>确认移除</button></div>{notice}</Dialog>}
 {!modal&&notice}
 </>
}
