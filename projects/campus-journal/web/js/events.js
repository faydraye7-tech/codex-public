
"use strict";
const getEvent=id=>data.events.find(e=>e.id===id)
const field=(name,label,value='',type='text',attributes='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${attributes}></label>`
const selectField=(name,label,items,value)=>`<label class="field">${label}<select name="${name}">${opts(items,value)}</select></label>`
function pickImages(fn,multi=true){
 const input=$('#files');input.value='';input.multiple=multi
 input.onchange=async()=>{try{if(input.files.length)await fn([...input.files])}catch(e){showError(e.message)}}
 input.click()
}
function showError(s,d=$$('dialog[open]').at(-1)){
 if(!d)return notify(s)
 let el=$('.warning',d)
 if(!el){el=document.createElement('p');el.className='warning';$('.dlg-body',d).prepend(el)}
 el.textContent=s;el.hidden=false;el.scrollIntoView({block:'nearest'})
}
function openProfile(){
 const p=data.profile;let avatar=p.avatar
 const d=modal('编辑个人资料',`<form id="pf" class="form">
 <div class="wide row"><button type="button" id="changeAvatar" class="avatar">${avatar?`<img src="${esc(avatar)}" alt="头像">`:icon('UserRound')}</button><button type="button" id="chooseAvatar" class="link">更换头像</button></div>
 ${Object.keys(fields).map(k=>field(k,fields[k],p[k],k==='year'?'number':['className','sid'].includes(k)&&!sensitive?'password':'text',`autocomplete="off" maxlength="60" ${k==='year'?'min="1980" max="2100" required':k==='name'?'required pattern=".*\\S.*"':''}`)).join('')}
 <button type="button" id="showID" class="link"></button>
 </form>`,cancelBtn()+`<button class="btn primary" form="pf">保存资料</button>`)
 const f=$('#pf',d)
 function toggle(){for(const k of ['sid','className'])f.elements[k].type=sensitive?'text':'password'
 $('#showID',d).innerHTML=icon(sensitive?'EyeOff':'Eye')+(sensitive?'隐藏班级与学号':'显示班级与学号')}
 toggle()
 $('#showID',d).onclick=()=>{sensitive=!sensitive;toggle();renderProfile()}
 $('#chooseAvatar',d).onclick=$('#changeAvatar',d).onclick=()=>pickImages(async files=>{avatar=await fromFile(files[0],300);$('#changeAvatar',d).innerHTML=`<img src="${avatar}" alt="新头像">`},false)
 f.onsubmit=ev=>{ev.preventDefault();const obj=Object.fromEntries(new FormData(f))
 const changed=Number(p.year)!==Number(obj.year)
 for(const item of data.events)if(!item.identity)item.identity=historyIdentity(p)
 data.profile={...obj,year:Number(obj.year),avatar}
 if(changed)ui.year=currentGrade()
 d.close();render();notify('个人资料已更新');save()}
}
function thumbnails(images,clickAct='zoom'){
 return images.map((src,i)=>`<button type="button" data-act="${clickAct}" data-value="${i}"><img src="${esc(src)}" alt="证明材料 ${i+1}"></button>`).join('')
}
function gallery(arr,index){
 let n=index
 const d=modal('图片预览','<img class="heroimg" alt="证明材料">',(arr.length>1?'<button id="prev">上一张</button><span></span><button id="next">下一张</button>':'')+btn('savePreview','下载图片','Download','btn'),'lightbox')
 $('[data-act=savePreview]',d).onclick=protect(async()=>download(toBlob((await resizeImage(arr[n])).src),'证明材料-'+(n+1)+'.jpg'))
 function step(v){n=(n+v+arr.length)%arr.length;$('.heroimg',d).src=arr[n]
 if(arr.length>1)$('span',d).textContent=`${n+1} / ${arr.length}`}
 step(0)
 if(arr.length>1){$('#prev',d).onclick=()=>step(-1);$('#next',d).onclick=()=>step(1);d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)})}
}
function eventMenu(e){
 const d=modal('事项操作',`<div class="menu">${btn('star',e.favorite?'取消收藏':'加入收藏','Star','',e.id)+btn('pin',e.pinned?'取消置顶':'置顶事项','Pin','',e.id)+btn('invite','邀请队友','UsersRound','',e.id)+btn('modify','编辑事项','SquarePen','',e.id)}${btn('oneExport','导出此项','Download','',e.id)}
 ${certificateMenu(e)}
 ${btn('archive',e.area==='normal'?'移入归档区':'放回时间轴',e.area==='normal'?'Archive':'ArchiveRestore','',e.id)}
 ${e.area==='normal'?btn('pending','回头补','FolderClock','',e.id):''}${btn('remove','移入回收站','Trash2','danger',e.id)}</div><p class="muted gestureHint">长按一条经历即可多选。使用键盘时按 Shift + 空格。</p>`,'','compact')
}
function historyView(e){
 return e.history.length?`<details><summary>修改历史 · ${e.history.length}</summary>${e.history.map(h=>`<p class="history">${esc(h.at)}　${esc(h.changes.join('、'))}</p>`).join('')}</details>`:''
}
function detail(e){
 const a=['org','award','level','holder','role','hours','tags','expires','desc'].filter(k=>e[k]&&String(e[k]))
 const d=modal('事项详情',`<div class="details"><h1>${mark(e.title)}</h1><p class="muted">${esc(storyRange(e))}</p>${badges(e)}
 ${e.images.length?`<div class="gallery">${thumbnails(e.images)}</div>`:''}
 <dl>${a.map(k=>`<dt>${mandarinPaper(e.title)&&k==='award'?'证书等级':mandarinPaper(e.title)&&k==='org'?'测试机构':cols[k]}</dt><dd>${mark(k==='tags'?e.tags.join('、'):String(e[k]))}${k==='hours'?' 小时':''}</dd>`).join('')}
 ${e.note?`<dt>私有备注</dt><dd><span id="private"></span>${smallBtn('eye',sensitive?'EyeOff':'Eye','切换私有备注')}</dd>`:''}</dl>
 ${journeyDetails(e)}${membershipLine(e)}${proofLinks(e)}${entryExtras(e)}${historyView(e)}</div>`,
 btn('menu','更多','Ellipsis','btn',e.id)+smallBtn('star','Star',e.favorite?'取消收藏':'收藏',e.id,e.favorite?'highlighted':'')+'<div class="spacer"></div>'+btn('oneExport','导出','Download','btn',e.id)+btn('modify',e.review?'核对事项':'编辑','SquarePen','btn primary',e.id))
 if(e.note){d.privateText=e.note;$('#private',d).textContent=sensitive?e.note:'••••••'}
 $$('.gallery button',d).forEach((b,i)=>b.onclick=()=>gallery(e.images,i))
}
function trash(){
 const list=data.events.filter(e=>e.deleted).sort((a,b)=>b.deleted-a.deleted)
 modal('回收站',list.length?list.map(e=>{
 const n=30-Math.floor((Date.now()-e.deleted)/86400000)
 return `<div class="row bin"><div class="spacer"><b>${esc(e.title)}</b><br><small>${n>0?'还可恢复 '+n+' 天':'已超过 30 天'}</small></div>${n>0?btn('restore','恢复','Undo2','link',e.id):''}${smallBtn('purge','Trash2','彻底删除',e.id,'danger')}</div>`}).join(''):'<div class="empty">回收站为空</div>')
}
function removeItems(ids){
 if(!ids.length)return notify('请先勾选事项')
 const links=ids.reduce((n,id)=>n+(getEvent(id)?.proofs||[]).reduce((m,p)=>m+p.targets.filter(v=>!ids.includes(v)).length,0),0)
 const outside=selecting?ids.filter(id=>!filtered().some(e=>e.id===id)).length:0
 ask('移入回收站',`确定删除 ${ids.length} 条事项吗？${outside?'其中 '+outside+' 条不在当前筛选内。':''}${links?'另有 '+links+' 处证明引用将停用。':''}30 天内可恢复。`,()=>{
 const at=Date.now()
 ids.forEach(id=>getEvent(id).deleted=at);undoInfo={at,ids}
 closeAll();selecting=false;selection.clear();render();notify(`已移入回收站 ${ids.length} 条`,['undo','撤销删除'],ids.length>1?15000:9000);save()
 },'确认删除',true)
}
function recordHistory(old,next){
 const names={...cols,period:"日期精度",ongoing:"持续任职",identity:"当时院系",attendance:"出勤",roles:"分段任职",project:"项目",phase:"项目阶段",series:"系列",stageStatus:"参与状态",proofs:"证书卡片"}
 const changes=Object.keys(names).filter(k=>JSON.stringify(old[k])!==JSON.stringify(next[k])).map(k=>names[k])
 if(changes.length)next.history=[{at:new Date().toLocaleString('zh-CN'),changes},...old.history].slice(0,20)
}
const splitTags=s=>[...new Set(s.split(/[,，、\s#]+/).filter(Boolean))]
function editEntry(old=null,restore=null){
 const e=restore||old||entry()
 let images=[...e.images],privateOpen=sensitive,transcript=e.transcript||''
 let journey,dateLabels=e.dateLabels||[]
 const exam=mandarinPaper(e.title)||mandarinPaper(e.transcript)
 const score=exam?e.extra?.find(([k])=>k==='测试成绩')?.[1]:''
 const issue=exam?dateLabels.find(o=>o.label==='发证日')?.value:''
 const extraState=extraEditor(score?{...e,extra:e.extra.filter(([k])=>k!=='测试成绩')}:e)
 const list=k=>[...new Set(data.events.map(a=>a[k]).filter(Boolean))].map(s=>`<option value="${esc(s)}"></option>`).join('')
 const d=modal(old?'编辑事项':'添加经历',`<form id="eventForm" class="form" autocomplete="off">
 <div class="wide row template">${selectField('tpl','快速填写',['选择模板','志愿服务','学科竞赛','荣誉证书','文体活动','社团活动'],'选择模板')}
 <div class="spacer"></div>${btn('upload','添加图片','ImagePlus','btn')}${btn('ai','AI 提取','Sparkles','btn')}</div>
 <div class="wide" id="photos"></div>
 <div class="wide" id="recognition" aria-live="polite" hidden></div>
 <div class="wide">${field('title','事项名称 *',e.title,'text','required maxlength="120" placeholder="例如，校运动会志愿服务"')}</div>
 ${field('date','开始日期 *',e.date,'date','required min="1900-01-01" max="2100-12-31"')}${field('issue','发证日期',issue||'','date','min="1900-01-01" max="2100-12-31"')}${field('end','结束日期',e.end,'date')}
 ${selectField('type','事项类型',Object.keys(types),e.type)}${field('org','主办方',e.org,'text','list="orgs" placeholder="学校或主办单位"')}
 <datalist id="orgs">${list('org')}</datalist><datalist id="awards">${list('award')}</datalist>
 <div class="wide"><p>五育分类</p><div class="row checks">${edus.map(x=>check('edu',x,e.edu.includes(x),x)).join('')}</div></div>
 ${field('award','奖项',e.award,'text','list="awards" placeholder="如一等奖"')}${field('score','测试成绩（分）',score||'','number','min="0" max="100" step="0.01" inputmode="decimal"')}${selectField('level','奖项级别',['',...levels],e.level)}
 ${field('hours','志愿时长（小时）',e.hours||'','number','min="0" step="0.1" max="1000" placeholder="0"')}${field('role','担任角色',e.role)}
 <div class="wide">${field('tags','标签',e.tags.join(' '),'text','placeholder="用空格分隔"')}</div>
 <label class="wide field">经历描述<textarea name="desc" rows="3" maxlength="5000" placeholder="记录活动内容、个人贡献和收获…">${esc(e.desc)}</textarea></label>
 <details class="wide extra" ${e.note||e.expires?'open':''}><summary>私有备注、材料有效期与重复设置</summary>
 <div class="form"><div class="wide row">${field('note','私有备注',e.note,privateOpen?'text':'password','autocomplete="off"')}${smallBtn('showNote','Eye','查看私有备注')}</div>
 ${field('expires','材料有效期',e.expires,'date')}${!old?field('repeat','每周重复次数（含本次）','1','number','min="1" max="52"'):''}</div></details>
 <div class="wide" id="moreEntry">${extraState.html}</div>
 <div class="wide row checks">${check('review','待核对',!!restore?.review||(!old&&e.review))}${check('pending','回头补',e.area==='pending')}</div>
 </form>`,
 btn('resetEntry',old?'还原':'清空','RotateCcw','muted')+'<div class="spacer"></div>'+cancelBtn()+`<button class="btn primary" form="eventForm">${old?'保存修改':'保存经历'}</button>`,'large')
 const f=$('#eventForm',d),els=f.elements,photos=$('#photos',d)
 function collect(){
 const fd=new FormData(f),next={...e,images:[...images],transcript,edu:fd.getAll('edu'),hours:+fd.get('hours')||0,review:fd.has('review'),tags:splitTags(fd.get('tags')),area:fd.has('pending')?'pending':e.area==='archive'?'archive':'normal'}
 for(const k of ['title','date','end','type','org','award','role','desc','expires','level','note'])next[k]=(fd.get(k)||'').trim()
 next.dateLabels=dateLabels
 if(journey)journey.collect(next)
 preserveMediaKeys(e,next)
 extraState.collect(next,f)
 if(!els.score.disabled&&els.score.value)next.extra.push(['测试成绩',els.score.value])
 if(!els.issue.disabled){
 next.dateLabels=dateLabels.filter(o=>!['测试日','发证日'].includes(o.label))
 if(next.date)next.dateLabels.push({label:'测试日',value:next.date})
 if(els.issue.value)next.dateLabels.push({label:'发证日',value:els.issue.value})
 }
 return next
 }
 function stash(){if(!old)saveDraft(collect())}
 function showPics(){
 photos.hidden=!images.length
 photos.innerHTML=`<div class="gallery">${images.map((src,i)=>`<div draggable="true" data-pos="${i}"><img src="${esc(src)}" alt="证明材料 ${i+1}"><button type="button" class="cover">${i?'设为封面':'封面'}</button><button class="erase" type="button" aria-label="移除图片">${icon('X',14)}</button></div>`).join('')}</div>`
 if(images.length){
 photos.insertAdjacentHTML('beforeend',btn('readArea','框选局部重读','ScanLine','link'))
 $('[data-act=readArea]',photos).onclick=()=>rereadRegion(images,(key,value,source)=>{
 if(key==='number')extraState.setNumber(value)
 else{
 els[key].value=value;els[key].classList.add('inferred');els[key].dispatchEvent(new Event('input',{bubbles:true}))
 if(key==='expires')els.expires.closest('details').open=true
 journey.refresh({[key]:value})
 }
 extraState.sources={...extraState.sources,[key==='number'?'证书编号':key]:source}
 els.review.checked=true;stash();notify('已填入'+(cols[key]||'证书编号'))
 })
 }
 $$('[data-pos]',photos).forEach((box,i)=>{
 $('img',box).onclick=()=>gallery(images,i)
 $('.cover',box).onclick=()=>{images.unshift(...images.splice(i,1));showPics();stash()}
 $('.erase',box).onclick=()=>{images.splice(i,1);extraction.invalidate();showPics();stash();if(images.length)extraction.run(true)}
 box.ondragstart=ev=>ev.dataTransfer.setData('text/plain',String(i))
 box.ondragover=ev=>ev.preventDefault()
 box.ondrop=ev=>{const from=ev.dataTransfer.getData('text/plain');if(!/^\d+$/.test(from)||+from>=images.length)return;ev.preventDefault();images.splice(i,0,...images.splice(+from,1));showPics();stash()}
 })
 }
 showPics()
 async function append(files){
 if(!files.length||!d.open)return
 extraction.invalidate()
 let added=false
 for(const file of files){
 try{
 const src=await fromFile(file)
 if(!d.open)return
 images.push(src);added=true
 await extraState.original(file)
 }catch(err){if(d.open)showError(err.message,d)}
 }
 if(!d.open||!added)return
 showPics();stash()
 await extraction.run(true)
 }
 const addPhotos=()=>pickImages(append)
 $('[data-act=upload]',d).onclick=addPhotos
 d.addEventListener('paste',ev=>{if(ev.clipboardData.files.length){ev.preventDefault();append(ev.clipboardData.files)}})
 $('[data-act=showNote]',d).onclick=()=>{privateOpen=!privateOpen;els.note.type=privateOpen?'text':'password'}
 $('[data-act=resetEntry]',d).onclick=()=>ask('还原表单','放弃这次填写的内容吗？',()=>{if(!old)saveDraft(null);d.close();editEntry(old)},'还原')
 els.tpl.onchange=()=>{
 const tpl=els.tpl.value
 if(!types[tpl])return
 if(els.type.value==='其他')els.type.value=tpl
 if(tpl==='志愿服务'&&!els.role.value)els.role.value='志愿者'
 const edu={'志愿服务':'德育','学科竞赛':'智育','文体活动':'体育','社团活动':'美育'}[tpl]
 if(edu&&!new FormData(f).has('edu'))$$('[name=edu]',f).find(i=>i.value===edu).checked=true
 stash()
 }
 f.oninput=ev=>{
 if(ev.target.closest('#recognition'))return
 if(ev.target===els.date)els.end.setCustomValidity('')
 const key=ev.target.closest('.extraPair')?.querySelector('input').value==='证书编号'?'证书编号':ev.target.name
 if(!els.score.disabled&&(key==='score'||key==='award')){
 const derived=k=>extraState.sources?.[k]?.includes('推断')
 if(key==='score'&&derived('award'))els.award.value=mandarinGrade(els.score.value)
 if(derived('desc'))els.desc.value=examDescription(els.score.value,els.award.value)
 }
 if(['roughMonth','roughYear','precision','season'].includes(key)&&extraState.sources){
 extraState.sources={...extraState.sources}
 delete extraState.sources.period
 if(key==='precision')delete extraState.sources.date
 }
 if(key&&extraState.sources?.[key]){
 extraState.sources={...extraState.sources}
 delete extraState.sources[key]
 }
 ev.target.setCustomValidity?.('');stash()
 }
 extraState.mount(d,stash,collect)
 journey=mountJourney(e,d,stash,collect)
 const extraction=setupExtraction(d,collect,(x,reviewEdited)=>{
 for(const k of ['title','org','award','level','date','end','expires','hours','desc','type','role','issue','score'])if(x[k]){
 els[k].value=x[k];els[k].classList.add('inferred');els[k].setCustomValidity('')
 }
 if(x.date||x.period){
 extraState.sources={...extraState.sources}
 delete extraState.sources[x.date?'period':'date']
 }
 if(x.dateLabels){dateLabels=x.dateLabels;els.end.setCustomValidity('')}
 if(x.tags?.length){els.tags.value=x.tags.join(' ');els.tags.classList.add('inferred')}
 if(x.holder)els.holder.classList.add('inferred')
 journey.refresh(x)
 if(x.number)extraState.setNumber(x.number)
 if(!els.score.disabled&&x.sources.desc?.includes('推断'))els.desc.value=examDescription(els.score.value,els.award.value)
 if(x.expires)els.expires.closest('details').open=true
 if(x.edu?.length)for(const c of $$('[name=edu]',f)){c.checked=x.edu.includes(c.value);c.classList.toggle('inferred',c.checked)}
 extraState.sources={...extraState.sources,...x.sources}
 transcript=x.text||transcript
 if(!reviewEdited)els.review.checked=true
 stash()
 },!old&&(!restore||!restore.title&&!restore.desc&&restore.images.length>0),addPhotos)
 f.onsubmit=ev=>{
 ev.preventDefault()
 let next=collect()
 if(next.roles.some(r=>!r.post||!r.since||r.until&&r.until<r.since))return showError("任职阶段需填写职位与开始日期，结束日期不能更早",d)
 if(!els.issue.disabled&&next.date&&els.issue.value&&els.issue.value<next.date)return showError('发证日期早于测试日期，请核对。',d)
 if(next.ongoing&&next.date>today())return showError("持续至今的经历不能从将来开始",d)
 if(old?.proofs?.some((p,i)=>p.media&&!next.proofs[i]?.media||p.older.some((v,j)=>v.media&&!next.proofs[i].older[j].media)))return showError('该材料已用于证书或换发历史，请保留材料或先解除对应绑定。',d)
 if(!next.title){els.title.setCustomValidity('请填写事项名称');return els.title.reportValidity()}
 els.end.setCustomValidity('')
 if(next.end&&next.end<next.date){els.end.setCustomValidity('结束日期不能早于开始日期');return els.end.reportValidity()}
 if(!old&&duplicateOf(next)&&!confirm('已有日期相同、标题相近的记录，仍添加这条吗？'))return
 if(!next.review)next.quick=false
 const count=Number(els.repeat?.value||1)
 if(old){recordHistory(old,next);data.events[data.events.indexOf(old)]=next}
 else {
 if(count>1){next.quick=true;next.review=true}
 data.events.push(next)
 for(let i=1;i<count;i++)data.events.push({...next,id:uid(),date:shift(next.date,i*7),end:next.end?shift(next.end,i*7):''})
 saveDraft(null)
 }
 d.close()
 showSaved(next,old?'已保存修改':`已添加 ${count} 条经历`);save()
 }
 if(!old&&!restore)els.title.focus()
}
function renderQuickPhotos(){
 $('#quickPics').innerHTML=quickImages.map((s,i)=>`<button data-act="dropPic" data-value="${i}" title="移除图片"><img src="${s}" alt="附件">${icon('X',12)}</button>`).join('')
}
function quick(){
 const input=$('#note'),txt=input.value.trim()
 if(!txt&&!quickImages.length){notify('写下一句话或添加一张图片');return input.focus()}
 const [title,...rest]=txt.split('\n')
 const event=entry({title:title.slice(0,120)||'图片速记',desc:title.length>120?txt:rest.join('\n'),images:quickImages,quick:true,review:true})
 data.events.push(event);quickImages=[];renderQuickPhotos();input.value='';session('quick','');reveal(event);notify('已添加待核对事项',['reviewQuick','去核对']);save()
 actions.reviewQuick=()=>{if(!event.deleted)editEntry(event)}
}
let recognizer
function speak(b){
 if(recognizer){recognizer.stop();return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return notify('此浏览器不支持语音输入，请使用键盘输入')
 recognizer=new Speech();recognizer.lang='zh-CN'
 recognizer.onresult=ev=>{$('#note').value+=ev.results[0][0].transcript;session('quick',$('#note').value)}
 recognizer.onerror=()=>notify('未能识别语音，请检查麦克风权限或使用键盘输入')
 recognizer.onend=()=>{b.classList.remove('danger');recognizer=null}
 b.classList.add('danger');recognizer.start()
}
