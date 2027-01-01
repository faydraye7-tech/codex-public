
"use strict";
const blankFilters=()=>({area:'normal',type:[],edu:[],tags:[],pics:'',review:'',year:[]})
let ui,selecting=false,selection=new Set(),sensitive=false,quickImages=[],undoInfo=null,toastTimer
const actions={}
const btn=(act,text,name='',cl='',value='',title='')=>`<button type="button" data-act="${act}" data-value="${esc(value)}" class="${cl}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''}>${name?icon(name):''}${text}</button>`
const smallBtn=(a,name,label,v='',cl='')=>btn(a,'',name,'iconbtn '+cl,v,label)
const opts=(items,s)=>items.map(v=>`<option ${s===v?'selected':''} value="${esc(v)}">${esc(v||'未选择')}</option>`).join('')
const check=(name,label,on=false,val='1')=>`<label class="check"><input type="checkbox" name="${name}" value="${esc(val)}" ${on?'checked':''}>${esc(label)}</label>`
function notify(s,action=null,duration=3000){
 clearTimeout(toastTimer)
 const el=$('#toast');el.innerHTML=`${esc(s)}${action?btn(action[0],action[1]):''}`;el.hidden=false
 toastTimer=setTimeout(()=>el.hidden=true,duration)
}
function modal(title,body,foot='',cls=''){
 const dialog=document.createElement('dialog')
 dialog.className=cls;dialog.setAttribute('aria-label',title)
 dialog.innerHTML=`<div class="dlg-head row"><h2>${esc(title)}</h2><div class="spacer"></div>${smallBtn('close','X','关闭')}</div><div class="dlg-body">${body}</div>${foot?`<div class="dlg-foot row">${foot}</div>`:''}`
 document.body.append(dialog)
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dialog.close()}})
 dialog.onclose=()=>dialog.remove();dialog.showModal();return dialog
}
const closeAll=()=>$$('dialog[open]').forEach(d=>d.close())
const cancelBtn=()=>btn('close','取消','','btn')
function ask(title,body,yes,label='确定',danger=false){
 const d=modal(title,`<p>${esc(body)}</p>`,cancelBtn()+`<button class="btn ${danger?'red':'primary'}" id="confirm">${label}</button>`,'compact')
 $('#confirm',d).onclick=()=>{d.close();yes()}
}
function mark(text){
 if(!ui.q)return esc(text)
 const re=new RegExp(ui.q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi')
 let last=0,result=''
 for(const m of String(text).matchAll(re)){result+=esc(text.slice(last,m.index))+'<mark>'+esc(m[0])+'</mark>';last=m.index+m[0].length}
 return result+esc(text.slice(last))
}
const mask=(s,k=2)=>s?(s.length>k+1?s.slice(0,k):'')+'••••':'未填写'
function renderProfile(){
 const p=data.profile
 $('#profile').innerHTML=`<div class="scene"></div><svg class="plane" viewBox="0 0 210 100" fill="none" aria-hidden="true">
 <path d="M6 83Q63 89 97 61C134 30 89 17 89 42S128 78 168 29" stroke="#348d81" stroke-width="1.55" stroke-dasharray="5 6" stroke-linecap="round"/>
 <path d="M148 17L206 4L174 42L169 27Z" fill="white" stroke="#328d81" stroke-width="1.6" stroke-linejoin="round"/>
 <path d="M167 24L206 4L168 35Z" stroke="#328d81" fill="#a3ded2" stroke-linejoin="round" stroke-width="1.6"/></svg>
 <button class="avatar" data-act="profile" aria-label="修改个人资料">${p.avatar?`<img src="${esc(p.avatar)}" alt="头像">`:icon('UserRound',46)}</button>
 <div class="bio"><div class="row"><h1>${esc(p.name||'我的档案')}</h1>${currentGrade()?`<span class="grade-tag">${gradeNames[currentGrade()]}</span>`:''}${smallBtn('profile','SquarePen','编辑资料')}</div>
 <div class="row school">${icon('GraduationCap',19)}${[p.school,p.college,p.major].filter(Boolean).map(esc).join('<b>·</b>')||'完善个人资料'}</div>
 <div class="row personal"><span>${esc(p.year)} 级</span><span>${esc(sensitive?p.className||'未填写':mask(p.className))}</span><span>学号 ${esc(sensitive?p.sid||'未填写':mask(p.sid,4))}</span>${smallBtn('eye',sensitive?'Eye':'EyeOff',sensitive?'隐藏敏感信息':'显示敏感信息')}</div></div>`
}
function filtersCount(f=ui.f){return f.type.length+f.edu.length+f.tags.length+Number(!!f.pics)+Number(!!f.review)+Number(f.area!=='normal')+f.year.length}
function filtered(){
 const f=ui.f
 return data.events.filter(e=>{
 if(ui.favorites&&!e.favorite||ui.matches&&!ui.matches.includes(e.id))return false
 if(e.deleted||e.area!==f.area||ui.year&&grade(e)!==ui.year||ui.month&&!storyMonths(e).includes(ui.month)||ui.week&&!inWeek(e,ui.week.start))return false
 if(!ui.matches&&ui.q&&![e.title,e.desc,e.org,e.award,e.type,e.role,...e.tags,...e.edu,e.transcript,e.project,e.series,e.phase,e.topic,e.identity?.major,e.identity?.college].filter(Boolean).join(' ').toLowerCase().includes(ui.q.toLowerCase()))return false
 if(f.type.length&&!f.type.includes(e.type)||f.edu.length&&!e.edu.some(x=>f.edu.includes(x))||f.tags.length&&!e.tags.some(x=>f.tags.includes(x)))return false
 if(f.year.length&&!f.year.includes(String(academic(storyStart(e),data.start))))return false
 return (!f.pics||!!e.images.length===(f.pics==='有图片'))&&(!f.review||!!e.review===(f.review==='待核对'))
 }).sort((a,b)=>(ui.reverse?-1:1)*sorted(a,b))
}
function renderNav(){
 $('#fab').hidden=selecting||ui.page!=='stories'
 const el=$('#nav');el.classList.toggle('editing',selecting)
 if(selecting){
 const n=selection.size,shown=filtered(),visible=shown.filter(e=>selection.has(e.id)).length,all=visible&&visible===shown.length
 el.innerHTML=btn('all',all?'取消全选':'全选',all?'SquareCheck':'Square')+`<span>已选 ${n} 条${n>visible?'<small>筛选外 '+(n-visible)+' 条</small>':''}</span><div class="spacer"></div>`+btn('bulkEdit','修改','Pencil')+btn('remove','删除','Trash2','danger')+btn('export','导出','Download','btn primary')+btn('select','完成','','btn')
 }else el.innerHTML=[['stories','事项','NotebookText'],['records','档案','FolderOpen'],['stats','统计','ChartColumn'],['prefs','设置','Settings']].map(([k,t,i])=>btn('nav',t,i,[ui.page===k?'active':'',k==='records'&&expiringEntries().length?'hasDue':''].join(' '),k)).join('')
 el.querySelector('.active')?.setAttribute('aria-current','page')
 document.body.classList.toggle('choosing',selecting)
}
function renderControls(list){
 $('#grades').innerHTML=gradeNames.map((x,i)=>btn('grade',x,'',ui.year===i?'active':'',i)).join('')

 $('#viewChoice').innerHTML=icon(viewNames[ui.view][0])+'<span>'+viewNames[ui.view][1]+'</span>'+icon('ChevronDown',14)
 $('#viewChoice').title='切换视图 · '+viewNames[ui.view][1]
 const num=filtersCount()+Number(!!ui.favorites),down=icon('ChevronDown',14)
 const canFold=ui.view==='timeline'
 $('#toolbar').innerHTML=`<div class="filterset row">
 ${btn('month',(ui.month?fmt(ui.month):'不限月份')+down,'CalendarDays',ui.month?'chosen':'')}<i></i>
 ${btn('filter','筛选'+(num?' '+num:'')+down,'SlidersHorizontal',num?'chosen':'')}</div>
 ${ui.view!=='calendar'?btn('reverse',ui.reverse?'倒序':'正序','ArrowDownUp','sortOrder','',ui.reverse?'当前倒序，最新在前，点击切换为正序':'当前正序，最早在前，点击切换为倒序'):''}
 ${canFold&&list.length?btn('foldAll',allFolded(list)?'全部展开':'全部收起',allFolded(list)?'ChevronsUpDown':'ChevronsDownUp','fold-all'):''}
 <div class="spacer"></div>${ui.focus?btn('focus','退出专注','Minimize2','link exitFocus'):''}<span class="count">共 <b>${list.length}</b> 条</span>`
 let chips=[]
 if(ui.q||ui.matches)chips.push(['q',(ui.matches?'智能搜索':'搜索')+' “'+(ui.q||'')+'”'])
 if(ui.favorites)chips.push(['favorites','只看收藏'])
 if(ui.group!=='年月'&&canFold)chips.push(['group','按'+ui.group])
 if(ui.week)chips.push(['week',ui.week.label]);if(ui.month)chips.push(['month',fmt(ui.month)])
 const f=ui.f
 for(const k of ['type','tags','edu','year','pics','review','area'])for(const x of [f[k]].flat())if(x&&x!=='normal')chips.push([k,x==='pending'?'回头补':x==='archive'?'归档区':k==='year'?yearLabel(+x):x,x])
 $('#conditions').innerHTML=chips.length?chips.map(([k,label,x])=>btn('clearChip',esc(label)+icon('X',13),'','chip',JSON.stringify([k,x]))).join('')+(chips.length>1?btn('clear','清空','','link'):''):''
}
function badges(e){
 const [i,c]=types[e.type]||types['其他']
 return `<div class="pills row">${!achieved(e)?'<span class="pill amber">'+esc(e.stageStatus)+'</span>':''}${e.favorite?'<span class="pill amber">'+icon('Star',14)+'收藏</span>':''}<span class="pill ${c}">${icon(i,14)}${mark(e.type)}</span>${e.edu.map(x=>`<span class="pill edu${edus.indexOf(x)}">${mark(x)}</span>`).join('')}${e.review?`<span class="pill review">${icon('Clock3',13)}待核对</span>`:''}${e.quick?'<span class="pill">速记</span>':''}</div>`
}
const selectBox=e=>selecting?`<span class="pick">${icon(selection.has(e.id)?'SquareCheck':'Square',21)}</span>`:''
function card(e,wall=false,month=""){
 const img=e.images[0],date=days(e.date),meta=[
 wall||ui.group!=='年月'?['CalendarDays',storyRange(e)]:null,
 e.project||e.series?['FolderOpen',[e.project||e.series,e.phase].filter(Boolean).join(' · ')]:null,
 !wall&&ui.group==='年月'&&(e.end||e.ongoing||e.period)?['CalendarDays',storyRange(e)]:null,
 e.org?['Landmark',e.org]:null,e.award?['Award',e.award]:null,e.hours?['Clock3',e.hours+' 小时']:null
 ].filter(Boolean).map(([i,t])=>`<span>${icon(i,15)}<span>${mark(t)}</span></span>`).join('')
 const day=e.date&&month&&!e.date.startsWith(month)?'持续':e.date?`<strong>${e.date.slice(-2)}</strong><span>周${'日一二三四五六'[date.getDay()]}</span>`:e.period?'约':'待补'
 const picture=img?`<div class="thumb ${img===asset('prize')?'certificate':''}"><img src="${esc(img)}" alt="${esc(e.title)}" loading="lazy">${e.images.length>1?`<span>${icon('Images',12)} ${e.images.length}</span>`:''}</div>`:''
 return `<div class="${wall?'wall-item':'tl-item'}" data-eid="${esc(e.id)}">${wall?'':`<div class="day">${day}</div><i class="node"></i>`}
 <article class="box story ${selection.has(e.id)?'selected':''}" data-act="detail" data-value="${e.id}" tabindex="0" role="button" aria-keyshortcuts="Shift+Space" ${!selecting?'draggable="true"':''}>
 ${selectBox(e)}${wall?picture:''}<div class="cardtext">
 <h3>${mark(e.title)}</h3>${meta?`<div class="meta row">${meta}</div>`:''}${badges(e)}
 </div>${wall?'':picture}
 ${selecting?'':smallBtn('menu','Ellipsis','事项操作',e.id,'kebab')}</article></div>`
}
function groupList(list){
 if(ui.group==='年月'&&!ui.month&&!ui.week){
 const groups=groupBy(list,e=>e.date&&(e.end||e.ongoing)?storyMonths(e):[e.period||storyStart(e).slice(0,7)||'待补日期'])
 const order=k=>/[春秋]$/.test(k)?storyStart(groups.get(k)[0]).slice(0,7):k
 return new Map([...groups].sort(([a],[b])=>(ui.reverse?-1:1)*order(a).localeCompare(order(b))))
 }
 return groupBy(list,e=>({'年月':ui.month||storyStart(e).slice(0,7)||'待补日期','主办方':e.org||'未填写主办方','类型':e.type,'五育':e.edu.length?e.edu:'未分类'})[ui.group])
}
const foldKey=k=>ui.group+':'+k
function allFolded(list){return list.length&&[...groupList(list).keys()].every(k=>ui.folds.includes(foldKey(k)))}
function timeline(list){
 const pinned=list.filter(e=>e.pinned)
 if(pinned.length){
 const remainder=list.filter(e=>!e.pinned)
 return '<section class="pinned"><h2>'+icon('Pin')+'置顶事项</h2>'+pinned.map(e=>card(e)).join('')+'</section>'+(remainder.length?timeline(remainder):'')
 }
 let html='',prev=null
 for(const [name,items] of groupList(list)){
 const y=academic(ui.group==='年月'&&/^\d{4}-\d\d$/.test(name)?name:storyStart(items[0]),data.start),ykey='year'+y
 if(ui.group==='年月'&&!ui.year&&y&&prev!==y){
 const n=list.filter(e=>storyMonths(e).some(m=>academic(m,data.start)===y)).length
 html+=btn('fold',`${yearLabel(y)} <small>${n} 条事项</small>`,ui.folds.includes(ykey)?'ChevronRight':'ChevronDown','year-head',ykey)
 prev=y
 }
 if(!ui.year&&ui.group==='年月'&&ui.folds.includes(ykey))continue
 const collapsed=ui.folds.includes(foldKey(name)),title=ui.group==='年月'&&storyStart(items[0])?(/[春秋]$/.test(name)?storyDate(items[0]):fmt(name)):name
 html+=`<section class="monthblock ${collapsed?'collapsed':''}">${btn('fold',`<span class="month-dot"></span><span>${esc(title)}</span>${icon(collapsed?'ChevronRight':'ChevronDown',17)}${collapsed?'<small>'+items.length+' 条</small>':''}`,'','month-head',foldKey(name))}${collapsed?'':items.map(e=>card(e,false,ui.group==='年月'?name:'')).join('')}</section>`
 }
 return html
}
function table(list){
 return `<div class="box tablewrap"><table><thead><tr><th>日期</th><th>事项名称</th><th>类型</th><th>奖项</th><th>五育</th></tr></thead><tbody>${list.map(e=>`<tr tabindex="0" role="button" data-eid="${e.id}" data-act="detail" data-value="${e.id}" class="${selection.has(e.id)?'selected':''}"><td>${selectBox(e)}${esc(storyRange(e))}</td><td>${mark(e.title)}</td><td>${mark(e.type)}</td><td>${mark(e.award||'—')}</td><td>${e.edu.map(mark).join(' ')}</td></tr>`).join('')}</tbody></table></div>`
}
function calendar(list){
 const m=ui.month||ui.cal||(list.length&&storyStart(list[0]).slice(0,7))||today().slice(0,7);ui.cal=m
 const offset=days(m+'-01').getDay()
 const fuzzy=list.filter(e=>e.period&&storyMonths(e).includes(m))
 const byDay=groupBy(list.filter(e=>e.date),e=>{
 const [a,b]=dateBounds(e),dates=[]
 for(let j=0;j<42;j++){const day=shift(m+'-01',j-offset);if(day>=a&&day<=b)dates.push(day)}
 return dates
 })
 return `<div class="box calendar"><div class="row calhead">${smallBtn('calPrev','ChevronLeft','上个月')}<h2>${fmt(m)}</h2>${smallBtn('calNext','ChevronRight','下个月')}</div>${fuzzy.length?'<div class="row wrapline">日期待定 '+fuzzy.map(e=>btn('detail',esc(e.title),'','link',e.id)).join('')+'</div>':''}<div class="calgrid">${[...'日一二三四五六'].map(w=>`<b>${w}</b>`).join('')}${Array.from({length:42},(_,i)=>{
 const d=shift(m+'-01',i-offset)
 return `<div class="${d.startsWith(m)?'':'muted'}"><span class="${today()===d?'today':''}">${Number(d.slice(-2))}</span>${(byDay.get(d)||[]).map(e=>btn('detail',esc(e.title),'',selection.has(e.id)?'selected':'',e.id,e.title)).join('')}</div>`
 }).join('')}</div></div>`
}
function render(){
 document.documentElement.classList.toggle('dark',data.dark)
 for(const name of ['stories','records','stats','prefs'])$('#'+name).hidden=ui.page!==name
 const list=filtered()
 for(const id of selection)if(!data.events.some(e=>!e.deleted&&e.id===id))selection.delete(id)
 renderNav();renderProfile();$('#profile').hidden=ui.page!=='stories'
 if(ui.page==='records')renderRecords()
 if(ui.page==='prefs')renderSettings()
 if(ui.page==='stats')renderStats(list.filter(achieved))
 if(ui.page==='stories'){
 renderControls(list);overview(list.filter(achieved))
 let view=ui.view
 const any=ui.q||ui.month||ui.week||filtersCount()||ui.matches||ui.favorites,message=any?'没有符合条件的事项':'还没有记录'
 $('#content').innerHTML=!list.length?`<div class="empty">${icon(any?'SearchX':'NotebookPen',36)}<h3>${message}</h3>${any?btn('clear','清空筛选','','btn'):btn('add','添加第一条经历','Plus','btn primary')}</div>`:view==='timeline'?timeline(list):view==='wall'?`<div class="wall">${list.map(e=>card(e,true)).join('')}</div>`:view==='table'?table(list):calendar(list)
 }
 studioRender(list);session('view',ui)
}
function navigate(page){
 if(ui.page==='stories')ui.scroll=window.scrollY
 selecting=false;selection.clear();ui.page=page;render();window.scrollTo(0,page==='stories'?ui.scroll||0:0)
}
function reveal(e){
 selecting=false;selection.clear()
 Object.assign(ui,{favorites:false,matches:null,year:grade(e)>=1&&grade(e)<=4?grade(e):0,page:'stories',f:{...blankFilters(),area:e.area},q:'',month:'',week:null,folds:[],cal:storyStart(e).slice(0,7)})
 $('#query').value=''
 if(ui.view==='calendar')ui.view='timeline'
 render()
 requestAnimationFrame(()=>{
 const row=$(`[data-eid="${e.id}"]`)
 if(row){row.scrollIntoView({block:'center',behavior:'smooth'});row.classList.add('flash')}
 })
}
