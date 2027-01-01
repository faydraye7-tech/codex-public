
"use strict"
function choiceSheet(title,rows){
 const body=rows.map(([key,label,glyph,hint='',value=''])=>btn(key,`<span>${esc(label)}</span>${hint?`<small>${esc(hint)}</small>`:''}`,glyph,'choice',value)).join('')
 const d=modal(title,`<div class="selectionSheet">${body}</div>`,'','compact sheet')
 d.addEventListener('click',event=>{if(event.target.closest('.choice'))d.close()})
}
function openAddOptions(){
 choiceSheet('添加经历',[
 ['freshEntry','手动填写','PenLine'],
 ['camera','拍照录入','Camera'],
 ['drafts','草稿箱','FolderClock',draftBox.length?`${draftBox.length} 份`:''],
 ['templates','录入模板','NotebookPen']
 ])
}
function openImportOptions(){
 choiceSheet('导入',[
 ['importDocument','经历文档','FileText','Word、PDF、表格或文字'],
 ['batch','批量图片','Images','最多 20 张'],
 ['courses','成绩单','GraduationCap','Excel、CSV 或文字'],
 ['restoreBackup','拾光簿备份','FileJson','合并或替换']
 ])
}
function openOutputOptions(){
 choiceSheet('导出与分享',[
 ['exportDocument','导出经历','FileDown','Word、PDF 或图片'],
 ['fillForm','填写学校原表','FileSpreadsheet'],
 ['scholarship','奖学金材料包','Trophy'],
 ['portfolio','成果展示页','UserRound'],
 ['outputStyle','导出模板','Settings2']
 ])
}

// The search bar keeps ordinary typing local. Explicit searches may use a configured model.
const searchBox=$('#query'),helpBox=$('#searchHelp')
function compactSearch(){
 $('.top').classList.remove('searching')
 updateSearchHint()
 hideSearchHelp()
}
function hideSearchHelp(){
 helpBox.hidden=true
 searchBox.setAttribute('aria-expanded','false')
}
function showSearchHelp(){
 if(!ui||document.body.classList.contains('locked'))return
 const q=searchBox.value.trim()
 helpBox.innerHTML=q?btn('smartSearch',`智能搜索 “${esc(q.slice(0,35))}”`,'Sparkles','smartSuggestion'):`<p>试试这样搜</p>`+['大二的志愿服务','省级以上的竞赛奖项','学生工作'].map(x=>btn('exampleQuery',x,'Search','',x)).join('')
 helpBox.hidden=false
 searchBox.setAttribute('aria-expanded','true')
}
searchBox.setAttribute('aria-controls','searchHelp')
const smallScreen=typeof matchMedia==='function'?matchMedia('(max-width:700px)'):null
function updateSearchHint(){
 searchBox.placeholder=smallScreen?.matches&&!$('.top').classList.contains('searching')?'智能搜索':'搜索事项、标签、主办方'
}
smallScreen?.addEventListener?.('change',updateSearchHint)
updateSearchHint()
searchBox.onfocus=()=>{$('.top').classList.add('searching');updateSearchHint();showSearchHelp()}
searchBox.oninput=ev=>{
 if(ev.isComposing)return
 applySearch(searchBox.value.trim())
 if(searchBox.value.trim())hideSearchHelp()
 else showSearchHelp()
}
$('.search').addEventListener('focusout',()=>setTimeout(()=>{if(!$('.search').contains(document.activeElement))compactSearch()},100))
actions.exampleQuery=q=>{searchBox.value=q;applySearch(q);actions.smartSearch()}
actions.smartSearch=protect(async()=>{
 const query=searchBox.value.trim()
 if(!query){searchBox.focus();showSearchHelp();return}
 hideSearchHelp()
 const trigger=$('#smartSearch')
 if(trigger.disabled)return
 searchBox.blur();compactSearch()
 if(ui.q!==query||ui.page!=='stories')applySearch(query)
 const list=data.events.filter(e=>!e.deleted&&e.area==='normal'&&achieved(e))
 trigger.disabled=true
 try{
 const literal=normalized(query)?list.filter(e=>[e.title,e.desc,e.org,e.award,e.role,...e.tags,...e.edu,e.transcript].some(s=>normalized(s).includes(normalized(query)))):[]
 const ids=canAI()?(await intelligence('筛选匹配的事项编号，输出 {"ids":[]}。请求：'+query+JSON.stringify(list.map(e=>({id:e.id,grade:gradeNames[grade(e)],...plainStory(e)}))))).ids:localSearch(query,list).map(e=>e.id)
 if(!Array.isArray(ids))throw Error('未能识别搜索结果，请改用关键词')
 if(searchBox.value.trim()!==query||ui.page!=='stories')return
 const matches=new Set([...ids,...literal.map(e=>e.id)])
 ui.matches=list.filter(e=>matches.has(e.id)).map(e=>e.id)
 ui.week=null;ui.q=query;ui.f=blankFilters();ui.favorites=false;ui.cal=ui.month='';ui.year=0;ui.folds=[]
 render()
 }finally{trigger.disabled=false}
})
function expiringEntries(){
 const end=shift(today(),30)
 return certificateRows().filter(e=>e.expires&&e.expires<=end)
}
let libraryQuery='',dueOnly=false
function renderRecords(){
 const study=ui.recordsTab==='study'
 $('#records').innerHTML=`<div class="row pagehead"><h1>我的档案</h1><div class="spacer"></div><div class="recordTabs row" role="group" aria-label="档案分类">
 ${btn('recordTab','证书库','',study?'':'active','proof')}${btn('recordTab','学业与综测','',study?'active':'','study')}</div></div>
 <div id="recordsContent"></div>`
 for(const b of $$('.recordTabs button'))b.setAttribute('aria-pressed',String(b.classList.contains('active')))
 if(study)return renderAcademicHome()
 const due=expiringEntries()
 if(!due.length)dueOnly=false
 const eligible=certificateRows()
 $('#recordsContent').innerHTML=`<div class="libraryTools row">
 <label class="recordSearch row">${icon('Search')}<input type="search" aria-label="搜索证书库" placeholder="搜索证书、编号、原件位置" value="${esc(libraryQuery)}"></label>
 ${due.length?btn('showDue',dueOnly?'查看全部':`${due.length} 项临近到期或已过期`,'AlarmClock','link dueNotice'):''}
 <span class="spacer"></span><span id="libraryCount" class="muted"></span>
 ${btn('pickCertificates','从事迹添加','Plus','btn primary')}</div>
 <p class="muted" id="scanStatus" role="status" hidden></p>
 <div id="proofList"></div>`
 function draw(){
 const list=(dueOnly?due:eligible).filter(e=>certificateIndex(e).includes(normalized(libraryQuery)))
 list.sort((a,b)=>dueOnly?a.expires.localeCompare(b.expires):sorted(b,a))
 $('#libraryCount').textContent=`共 ${list.length} 项`
 $('#proofList').innerHTML=list.map(e=>{
 const cover=certificateCover(e)
 const fileCount=e.files?.length||0,info=[storyDate(e),e.org].filter(Boolean).join(' · ')
 const summary=e.card?[e.card.holder,e.card.number,e.card.location,e.card.targets.length?'关联 '+(e.card.targets.length+1)+' 项':''].filter(Boolean).join(' · '):[e.images.length?e.images.length+' 张图片':'',fileCount?fileCount+' 份附件':'',e.workLink?'作品链接':''].filter(Boolean).join(' · ')
 const status=e.expires?`<span class="${e.expires<=shift(today(),30)?'dueNotice':''}">${esc(e.expires)} ${e.expires<=today()?'已到期':'到期'}</span>`:''
 return btn(e.card?'proofView':'detail',`<span class="recordThumb">${cover?`<img src="${esc(cover)}" alt="" loading="lazy">`:icon(fileCount?'FileText':'Award',30)}</span><span class="proofText"><b>${esc(e.title)}</b><small>${esc(info)}</small><span>${esc(summary||e.award||'待补充材料')}</span>${status}</span>`,'','box proofCard',e.card?proofKey(e,e.proofIndex):e.id)
 }).join('')||`<div class="box blankRecords">${icon('Award',34)}<h2>${libraryQuery?'没有匹配的证书':'暂未识别到证书'}</h2>${libraryQuery?btn('resetLibrary','清空搜索','','link'):'<p>系统会根据事迹和材料中的证书信息自动收录。<br>如有遗漏，点「从事迹添加」即可补充。</p>'}</div>`
 }
 $('.recordSearch input').oninput=ev=>{libraryQuery=ev.target.value;draw()};draw()
 scanCertificates()
}
actions.recordTab=k=>{ui.recordsTab=k;render()}
actions.resetLibrary=()=>{libraryQuery='';renderRecords()}
actions.showDue=()=>{dueOnly=!dueOnly;libraryQuery='';renderRecords()}
function renderAcademicHome(){
 const total=courseStats(Object.values(data.courses||{}).flat()),stats=statsFor(realEntries()),goal=Number(data.hourGoal)||40,year=yearNow(),rules=data.scoring?.[year]
 const list=realEntries().filter(e=>academic(storyStart(e),data.start)===year)
 const points=rules?estimate(list,rules.rules,rules.unique).total:null
 const block=(title,glyph,value,sub,action,caption,extra='')=>`<section class="box academicCard">
 <h2>${icon(glyph,21)}${title}</h2><strong>${value}</strong><p>${esc(sub)}</p>${extra}${btn(action,caption,'','link')}</section>`
 $('#recordsContent').innerHTML=`<div class="learningGrid">
 ${block('在校学分','GraduationCap',total.sum+' <small>学分</small>',total.sum?'加权绩点 '+total.gpa:'尚未录入成绩','courses','成绩与学分')}
 ${block('本学年综测','Scale',points==null?'待设置':points+' <small>分</small>',yearLabel(year)+(rules?' · 估算':' · 未设置规则'),'scores','综测计算')}
 ${block('在校志愿服务','HeartHandshake',stats.hours+` <small>/ ${goal} 小时</small>`,stats.hours>=goal?'已完成目标':`还差 ${rounded(goal-stats.hours)} 小时`,'hourGoal','设置目标',`<progress max="${goal}" value="${stats.hours}"></progress>`)}
 </div><section class="box comparisonPanel"><h2>${icon('ChartColumn',21)}学年对比</h2>${compareBody()}</section>`
}


// Only a stationary press on an entry starts selection. Scrolling and dragging cancel it.
let held=null,skipPressClick=false
function cancelLongPress(){
 if(held)clearTimeout(held.timer)
 held=null
}
function selectItem(id){
 if(!getEvent(id))return
 if(selecting){if(selection.has(id))selection.delete(id);else selection.add(id)}
 else{selecting=true;selection.clear();selection.add(id)}
 render()
}
const timelineRoot=$('#content')
function pickedEntries(){return data.events.filter(e=>!e.deleted&&selection.has(e.id)).sort((a,b)=>(ui.reverse?-1:1)*sorted(a,b))}
function selectionRange(ids,first,last,before,remove){
 const a=ids.indexOf(first),b=ids.indexOf(last),next=new Set(before)
 if(a<0||b<0)return next
 for(const id of ids.slice(Math.min(a,b),Math.max(a,b)+1))if(remove)next.delete(id);else next.add(id)
 return next
}
let sweep=null
function sweepPoint(x,y){
 if(!sweep)return
 const line=document.elementFromPoint?.(x,y)?.closest('#content [data-act=detail]')
 if(!line||sweep.last===line.dataset.value)return
 sweep.last=line.dataset.value
 selection=selectionRange(sweep.ids,sweep.first,sweep.last,sweep.before,sweep.remove)
 highlightSweep()
}
function highlightSweep(){
 for(const el of $$('[data-act=detail]',timelineRoot)){
 const on=selection.has(el.dataset.value)
 el.classList.toggle('selected',on)
 const box=$('.pick',el);if(box)box.innerHTML=icon(on?'SquareCheck':'Square',21)
 }
 renderNav()
}
function finishSweep(){if(!sweep)return;sweep=null;if(ui?.page==='stories'&&selecting)render()}
document.addEventListener('pointerdown',ev=>{
 cancelLongPress();finishSweep();skipPressClick=false
 const el=ev.target.closest('#content [data-act]')
 if(!el||el.dataset.act!=='detail'||ev.button!==0||ev.isPrimary===false)return
 if(el.matches('article'))el.draggable=ev.pointerType==='mouse'&&!selecting
 const timer=setTimeout(()=>{
 if(!el.isConnected||ui.page!=='stories'||$('dialog[open]'))return cancelLongPress()
 skipPressClick=true
 const first=el.dataset.value
 sweep={first,last:first,ids:[...new Set($$('[data-act=detail]',timelineRoot).map(n=>n.dataset.value))],before:new Set(selection),remove:selecting&&selection.has(first)}
 cancelLongPress()
 selecting=true
 selection=selectionRange(sweep.ids,first,first,sweep.before,sweep.remove)
 el.draggable=false;highlightSweep()
 },500)
 held={timer,pointerId:ev.pointerId,x:ev.clientX,y:ev.clientY}
},true)
document.addEventListener('pointermove',ev=>{
 if(held&&held.pointerId===ev.pointerId&&Math.hypot(held.x-ev.clientX,held.y-ev.clientY)>9)cancelLongPress()
 if(sweep)sweepPoint(ev.clientX,ev.clientY)
},{passive:true})
document.addEventListener('touchmove',ev=>{
 if(!sweep||ev.touches.length!==1)return
 if(ev.cancelable)ev.preventDefault()
 sweepPoint(ev.touches[0].clientX,ev.touches[0].clientY)
},{passive:false,capture:true})
for(const type of ['pointerup','pointercancel','touchend','touchcancel'])document.addEventListener(type,()=>{cancelLongPress();finishSweep()},true)
window.addEventListener('scroll',cancelLongPress,{capture:true,passive:true})
window.addEventListener('blur',()=>{cancelLongPress();finishSweep()})
timelineRoot.addEventListener('contextmenu',ev=>{if(ev.target.closest('[data-act=detail]'))ev.preventDefault()})
document.addEventListener('click',ev=>{
 if(!skipPressClick||ev.detail===0)return
 skipPressClick=false
 if(timelineRoot.contains(ev.target)){ev.preventDefault();ev.stopImmediatePropagation()}
},true)
function calculateBulk(items,fd){
 const result=[],keep='保持原样',empty=fd.has('fillOnly')
 let filled=0,replaced=0,skipped=0
 for(const e of items){
 const next={...e}
 let changed=false
 for(const k of ['org','role','level','type','review','favorite']){
 const raw=fd.get(k)?.trim()
 if(!raw||raw===keep)continue
 const value=k==='review'?raw==='待核对':k==='favorite'?raw==='加入收藏':raw
 if(value===e[k])continue
 const blank=e[k]==null||e[k]===''||k==='type'&&e[k]==='其他'
 if(!blank&&empty){skipped++;continue}
 if(blank)filled++;else replaced++
 changed=true;next[k]=value
 if(k==='review'&&!value)next.quick=false
 }
 for(const [k,added] of [['tags',splitTags(fd.get('tags')||'')],['edu',fd.getAll('edu')]]){
 const merged=[...new Set([...e[k],...added])]
 if(merged.length!==e[k].length){changed=true;filled++;next[k]=merged}
 }
 if(changed)result.push([e,next])
 }
 return {result,filled,replaced,skipped}
}
actions.bulkEdit=()=>{
 const picked=pickedEntries()
 if(!picked.length)return notify('请先选择经历')
 const keep='保持原样'
 const d=actionForm(`批量修改 ${picked.length} 条经历`,`${selectField('type','事项类型',[keep,...Object.keys(types)],keep)}
 <div class="form">${field('org','主办方')}${field('role','角色')}${selectField('level','获奖级别',[keep,...levels],keep)}${field('tags','追加标签','','text','placeholder="用空格分隔" maxlength="120"')}
 ${selectField('review','核对状态',[keep,'待核对','已核对'],keep)}${selectField('favorite','收藏状态',[keep,'加入收藏','取消收藏'],keep)}</div>
 <div>追加五育分类<div class="row wrapline">${edus.map(v=>check('edu',v,false,v)).join('')}</div></div>
 ${check('fillOnly','仅补空白字段，保留已有值')}<p class="bulkSummary" role="status"></p>`,(v,d,f)=>{
 const {result}=calculateBulk(picked,new FormData(f))
 if(!result.length)throw Error('没有需要修改的内容')
 for(const [e,next] of result){recordHistory(e,next);Object.assign(e,next)}
 selecting=false;selection.clear();succeed(`已修改 ${result.length} 条经历`)
 },'保存修改')
 const form=$('form',d)
 const unseen=picked.length-filtered().filter(e=>selection.has(e.id)).length
 form.oninput=form.onchange=()=>{
 const {result,filled,replaced,skipped}=calculateBulk(picked,new FormData(form))
 $('.bulkSummary',d).textContent=`影响 ${result.length} 条 · 补充 ${filled} 项 · 覆盖 ${replaced} 项 · 跳过 ${skipped} 项`+(unseen?`。已选中 ${unseen} 条当前筛选外的经历。`:'')
 }
 form.oninput()
}

// An undo prompt belongs to the active editor, including editors inside native dialogs.
const inputSnapshots=new WeakMap()
let undoBanner=null
function rememberText(ev){
 const el=ev.target
 if(el.matches?.('textarea,input[type=text]')&&!el.matches('[readonly],[disabled],[name=sid],[name=className]')){
 inputSnapshots.set(el,{value:el.value,start:el.selectionStart,end:el.selectionEnd})
 }
}
function dismissTextUndo(){
 if(undoBanner){clearTimeout(undoBanner.timer);undoBanner.box.remove();undoBanner=null}
}
document.addEventListener('focusin',rememberText)
document.addEventListener('beforeinput',rememberText,true)
document.addEventListener('input',ev=>{
 const el=ev.target,previous=inputSnapshots.get(el)
 if(!previous)return
 if(undoBanner?.field===el)dismissTextUndo()
 rememberText(ev)
 const lost=previous.value.length-el.value.length
 if(!ev.inputType?.startsWith('delete')&&ev.inputType&&ev.inputType!=='insertReplacementText'&&ev.inputType!=='insertFromPaste')return
 if(lost<20&&!(lost>=10&&el.value.length===0))return
 dismissTextUndo()
 const box=document.createElement('div'),d=el.closest('dialog'),after=el.value
 box.className='textUndo row';box.setAttribute('role','status')
 box.innerHTML=`<span>已删除 ${lost} 字</span><button type="button">撤销删除</button>`
 if(d)d.insertBefore(box,$('.dlg-foot',d));else document.body.append(box)
 $('button',box).onclick=()=>{
 if(!el.isConnected||el.value!==after)return dismissTextUndo()
 dismissTextUndo()
 el.value=previous.value;el.focus();el.setSelectionRange(previous.start,previous.end)
 el.dispatchEvent(new Event('input',{bubbles:true}))
 }
 const banner={box,field:el,timer:setTimeout(dismissTextUndo,12000)}
 undoBanner=banner
 d?.addEventListener('close',()=>{if(undoBanner===banner)dismissTextUndo()},{once:true})
},true)
