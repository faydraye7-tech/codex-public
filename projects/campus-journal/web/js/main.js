
"use strict";
async function boot(){
 $$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
 if(!await initStore())return
 ui={year:currentGrade(),q:'',month:'',group:'年月',folds:[],page:'stories',view:'timeline',cal:'',f:blankFilters(),...readSession('view',{})}
 $('#query').value=ui.q
 $('#note').value=readSession('quick','')
 render()
 if(ui.page==='stories'&&ui.scroll)requestAnimationFrame(()=>window.scrollTo(0,ui.scroll))
 document.body.classList.remove('locked')
 $('#auth').replaceChildren();afterLogin()
}
window.addEventListener('DOMContentLoaded',()=>boot().catch(bootFailed))


const pop=$('#popover')
function popover(html,mode=''){
 pop.className='box '+mode;pop.innerHTML=html;pop.hidden=false
 $('.controls').scrollIntoView({block:'nearest'})
}
function monthPicker(){
 const selected=ui.month||storyStart(filtered()[0]||{}).slice(0,7)||today().slice(0,7)
 const years=data.events.filter(e=>storyStart(e)).map(e=>+storyStart(e).slice(0,4)).concat(new Date().getFullYear(),Number(selected.slice(0,4)))
 const start=Math.min(...years)-3,end=Math.max(...years)+3
 const wheel=(a,b,s)=>`<div class="wheel">${Array.from({length:b-a+1},(_,i)=>`<button value="${a+i}">${a+i} ${s}</button>`).join('')}</div>`
 const recent=[...new Set(data.events.filter(e=>!e.deleted&&e.area===ui.f.area).flatMap(storyMonths))].sort().reverse()
 const d=modal('选择月份',`${recent.length?`<label class="field">有记录的月份<select id="recordMonths"><option value="">快速选择</option>${recent.map(m=>`<option value="${esc(m)}">${esc(fmt(m))}</option>`).join('')}</select></label>`:''}<div class="wheels">${wheel(start,end,'年')}${wheel(1,12,'月')}</div>${btn('teachingWeek','按教学周查找','CalendarDays','link')}`,btn('clearMonth','不限月份','','link')+'<div class="spacer"></div>'+cancelBtn()+`<button class="btn primary" id="applyMonth">确认</button>`,'compact sheet')
 let vals=selected.split('-').map(Number)
 $$('.wheel',d).forEach((el,j)=>{
 const buttons=$$('button',el)
 const choose=i=>{vals[j]=Number(buttons[i].value);el.scrollTop=i*44;highlight(i)}
 function highlight(i){buttons.forEach((b,k)=>b.classList.toggle('active',i===k))}
 el.onscroll=()=>{const n=Math.round(el.scrollTop/44);if(buttons[n]){vals[j]=Number(buttons[n].value);highlight(n)}}
 buttons.forEach((b,i)=>b.onclick=()=>choose(i))
 choose(buttons.findIndex(b=>+b.value===vals[j]))
 })
 const setMonth=value=>{ui.week=null;ui.month=value;ui.year=0;ui.f.year=[];ui.cal='';ui.folds=[];d.close();render()}
 if(recent.length)$('#recordMonths',d).onchange=ev=>{if(ev.target.value)setMonth(ev.target.value)}
 $('#applyMonth',d).onclick=()=>setMonth(vals[0]+'-'+pad(vals[1]))
}
function filterPanel(){
 const f=structuredClone(ui.f)
 let favorites=!!ui.favorites,group=ui.group
 const cats={edu:['五育',edus],type:['类型',Object.keys(types)],tags:['标签',[...new Set(data.events.flatMap(e=>e.tags))]],year:['学年',[...new Set(data.events.map(e=>academic(storyStart(e),data.start)).filter(Boolean))].sort().map(String)],pics:['图片',['有图片','无图片']],review:['核对',['待核对','已核对']],area:['收纳',['normal','pending','archive']]}
 let cat='edu'
 function draw(){
 const [label,items]=cats[cat]
 popover(`<div class="filterOptions row">${check('onlyFavorites','只看收藏',favorites)}<span class="spacer"></span><label>分组 <select name="group">${opts(['年月','主办方','类型','五育'],group)}</select></label></div><div class="row cats">${Object.entries(cats).map(([k,[t]])=>btn('category',t,'',cat===k?'active':'',k)).join('')}</div>
 <div class="row choices">${items.map(x=>{
 const text=cat==='area'?{normal:'时间轴',archive:'归档区',pending:'回头补'}[x]:cat==='year'?yearLabel(+x):x
 return btn('condition',esc(text),'','btn '+(f[cat].includes(x)?'chosen':''),x)
 }).join('')||'还没有自定义标签'}</div><div class="row">${btn('resetFilters','重置','','link')}<div class="spacer"></div>${btn('cancelFilters','取消','','btn')}${btn('applyFilters','应用筛选'+(filtersCount(f)||favorites?' '+(filtersCount(f)+Number(favorites)):''),'','btn primary')}</div>`)
 $('[name=onlyFavorites]',pop).onchange=ev=>{favorites=ev.target.checked}
 $('[name=group]',pop).onchange=ev=>{group=ev.target.value}
 $('[data-act=category].active',pop)?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 actions.category=k=>{cat=k;draw()}
 actions.condition=x=>{const old=f[cat];f[cat]=Array.isArray(old)?old.includes(x)?old.filter(a=>a!==x):[...old,x]:x===old&&cat!=='area'?'':x;draw()}
 actions.resetFilters=()=>{Object.assign(f,blankFilters());favorites=false;group='年月';draw()}
 actions.applyFilters=()=>{ui.f=f;ui.group=group;ui.favorites=favorites;if(favorites||f.year.length||f.area!=='normal')ui.year=0;ui.cal='';ui.folds=[];pop.hidden=true;render()}
 actions.cancelFilters=()=>pop.hidden=true
 draw()
}
function clear(){ui.week=null;ui.group='年月';ui.favorites=false;ui.matches=null;ui.f=blankFilters();ui.q=ui.month=ui.cal='';ui.folds=[];$('#query').value='';render()}
function applySearch(q){ui.matches=null;
 if(ui.page!=='stories')navigate('stories')
 if(q&&!ui.q){ui.beforeSearch=ui.year;ui.year=0}
 if(!q&&ui.q&&ui.beforeSearch!=null){ui.year=ui.beforeSearch;ui.beforeSearch=null}
 ui.q=q;ui.folds=[];ui.cal='';render()
}
function calMove(n){
 const d=days(ui.cal+'-01');d.setMonth(d.getMonth()+n);ui.month='';ui.cal=iso(d).slice(0,7);render()
}
Object.assign(actions,{
 home:()=>{ui.year=currentGrade();clear();ui.scroll=0;navigate('stories');window.scrollTo(0,0)},nav:navigate,profile:openProfile,
 eye:()=>{sensitive=!sensitive;renderProfile();const el=$('#private');if(el){el.textContent=sensitive?el.closest('dialog').privateText:'••••••';el.nextElementSibling.innerHTML=icon(sensitive?'EyeOff':'Eye')}},
 close:(v,b)=>b.closest('dialog').close(),

 grade:v=>{ui.year=Number(v);ui.f.year=[];ui.cal='';ui.folds=[];render()},
 view:v=>{ui.view=v;ui.cal='';render()},
 switchView:()=>choiceSheet('切换视图',Object.entries(viewNames).map(([k,[i,t]])=>['view',t,i,k===ui.view?'当前视图':'',k])),
 month:monthPicker,clearMonth:()=>{ui.week=null;ui.month=ui.cal='';closeAll();render()},
 filter:()=>{if(!pop.hidden)pop.hidden=true;else filterPanel()},clear,
 clearChip:v=>{const [k,x]=JSON.parse(v);if(k==='q'){$('#query').value='';applySearch('');return}
 if(k==='favorites')ui.favorites=false
 else if(k==='group'){ui.group='年月';ui.folds=[]}
 else if(k==='week')ui.week=null
 else if(k==='month')ui.month=ui.cal=''
 else ui.f[k]=Array.isArray(ui.f[k])?ui.f[k].filter(a=>a!==x):blankFilters()[k];render()},
 fold:v=>{ui.folds=ui.folds.includes(v)?ui.folds.filter(x=>x!==v):[...ui.folds,v];render()},
 foldAll:()=>{const list=filtered();ui.folds=allFolded(list)?[]:[...groupList(list).keys()].map(foldKey);render()},
 calNext:()=>calMove(1),calPrev:()=>calMove(-1),
 add:()=>openAddOptions(),
 quick,quickImage:()=>pickImages(async files=>{quickImages.push(...await Promise.all(files.map(f=>fromFile(f))));renderQuickPhotos()}),
 dropPic:v=>{quickImages.splice(+v,1);renderQuickPhotos()},speak:(v,b)=>speak(b),
 menu:v=>eventMenu(getEvent(v)),
 detail:(v,b)=>{if(selecting&&b?.closest("#content")){if(selection.has(v))selection.delete(v);else selection.add(v);render()}else detail(getEvent(v))},
 select:()=>{closeAll();selection.clear();selecting=!selecting;render()},
 all:()=>{const a=filtered(),remove=a.every(e=>selection.has(e.id));for(const e of a)if(remove)selection.delete(e.id);else selection.add(e.id);render()},
 modify:v=>{closeAll();editEntry(getEvent(v))},remove:v=>removeItems(v?[v]:[...selection]),
 trash:()=>{closeAll();trash()},
 undo:()=>{if(!undoInfo||Date.now()-undoInfo.at>300000)return notify('请在回收站中恢复');for(const id of undoInfo.ids){let e=getEvent(id);if(e?.deleted===undoInfo.at)delete e.deleted}undoInfo=null;render();notify('已撤销删除');save()},
 restore:v=>{delete getEvent(v).deleted;closeAll();render();trash();save();$('#toast').hidden=true},
 purge:v=>ask('彻底删除','该事项和相关图片将无法恢复。',()=>{data.events=data.events.filter(e=>e.id!==v);closeAll();render();trash();save()},'彻底删除',true),
 archive:v=>{const e=getEvent(v);e.area=e.area==='normal'?'archive':'normal';closeAll();render();notify(e.area==='normal'?'已放回时间轴':'已归档，可从「筛选 → 收纳」查看');save()},
 pending:v=>{const e=getEvent(v);e.area='pending';closeAll();render();notify('已移入「回头补」');save()},
 export:()=>{if(!selecting)return openOutputOptions()
 if(!selection.size)return notify('请先勾选事项')
 exportDialog(pickedEntries())},
 oneExport:v=>exportDialog([getEvent(v)]),import:()=>openImportOptions(),importDocument:()=>importDialog(),exportDocument:()=>exportDialog()
})
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]')
 if(!pop.contains(ev.target)&&b?.dataset.act!=='filter')pop.hidden=true
 if(!ev.target.closest('.search'))compactSearch()
 if(b&&actions[b.dataset.act])actions[b.dataset.act](b.dataset.value||'',b)
})
document.addEventListener('keydown',ev=>{
 if(document.body.classList.contains('locked'))return
 if(ev.key==='Escape'){pop.hidden=true;if(ev.target===$('#query'))ev.target.blur();compactSearch();if(selecting&&!$('dialog[open]'))actions.select()}
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'&&!ev.target.closest('input,textarea,dialog')){ev.preventDefault();actions[ev.shiftKey?'redo':'backstep']()}
 if(ev.key==='/'&&!ev.target.closest('input,textarea,select,dialog')){ev.preventDefault();if(ui.focus)actions.focus();window.scrollTo(0,0);$('#query').focus()}
 if(ev.shiftKey&&ev.key===' '&&ev.target.matches('#content [data-act=detail]')){ev.preventDefault();selectItem(ev.target.dataset.value);return}
 if(['Enter',' '].includes(ev.key)&&ev.target.matches('[role=button]')){ev.preventDefault();ev.target.click()}
 if(ev.key==='Enter'&&ev.target===$('#note')&&!ev.shiftKey&&!ev.isComposing){ev.preventDefault();quick()}
 if(ev.key==='Enter'&&ev.target===$('#query')&&!ev.isComposing){ev.preventDefault();actions.smartSearch()}
})
$('#note').oninput=ev=>session('quick',ev.target.value)
$('#note').onpaste=async ev=>{if(ev.clipboardData.files.length){ev.preventDefault();try{quickImages.push(...await Promise.all([...ev.clipboardData.files].map(f=>fromFile(f))));renderQuickPhotos()}catch(err){notify(err.message)}}}
let dragged=null
$('#content').ondragstart=ev=>{cancelLongPress();if(selecting)return ev.preventDefault();dragged=ev.target.closest('[data-eid]')?.dataset.eid}
$('#content').ondragover=ev=>{if(dragged)ev.preventDefault()}
$('#content').ondrop=ev=>{
 ev.preventDefault();const a=getEvent(dragged),b=getEvent(ev.target.closest('[data-eid]')?.dataset.eid);dragged=null
 if(!a||!b||a===b)return
 if(!a.date||a.date!==b.date)return notify('仅支持同一天的事项调整顺序')
 const list=data.events.filter(e=>e.date===a.date).sort(sorted),pos=list.indexOf(b)
 list.splice(list.indexOf(a),1);list.splice(pos,0,a);list.forEach((e,i)=>e.order=i)
 render();save()
}
window.addEventListener('pagehide',()=>{if(!locking&&ui?.page==='stories'){ui.scroll=scrollY;session('view',ui)}})
