
"use strict"
const rawFile=file=>new Promise((resolve,reject)=>{
 if(file.size>12582912)return reject(Error('原件超过 12 MB，请改用作品链接'))
 const reader=new FileReader();reader.onerror=reject
 reader.onload=()=>resolve({name:file.name,size:file.size,src:'data:application/octet-stream;base64,'+reader.result.split(',')[1]});reader.readAsDataURL(file)
})
const validLink=v=>{try{return ['https:','http:'].includes(new URL(v).protocol)}catch{return false}}
const fileSrc=s=>typeof s==='string'&&(/^data:application\/octet-stream;base64,[\da-z+/=]+$/i.test(s)||s.slice(0,-32)==='/api/file/'+account.id+'/'&&/^[a-f0-9]{32}$/.test(s.slice(-32)))
const fileRefs=o=>o.events.flatMap(e=>e.files||[])
const fileCache=new Map()
async function uploadDocuments(o){
 for(const file of fileRefs(o)){
 if(!fileSrc(file.src))throw Error('无效附件，请移除后重试')
 if(!file.src.startsWith('data:'))continue
 if(!fileCache.has(file.src)){
 const blob=toBlob(file.src)
 const r=await fetch('/api/files',{method:'POST',headers:{'X-Account':account.id,'X-Shiguang':'1'},body:blob})
 const result=await r.json()
 if(!r.ok)throw Error(result.error||'上传原件失败')
 fileCache.set(file.src,result.url)
 }
 file.src=fileCache.get(file.src)
 }
}
const toBlob=src=>new Blob([Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0))])
async function fileBlob(src){
 if(!fileSrc(src))throw Error('附件不可用')
 if(src.startsWith('data:'))return toBlob(src)
 const r=await fetch(src,{headers:{"X-Account":account.id}});if(!r.ok)throw Error('附件已失效')
 return r.blob()
}
async function portable(copy,get){
 if(copy.appearance)for(const k of ['cover','crest'])copy.appearance[k]=await get(copy.appearance[k])
 for(const file of fileRefs(copy))if(file.src.startsWith('/api/')){
 const blob=await fileBlob(file.src)
 file.src=(await rawFile(blob)).src
 }
}
function importOptions(raw,obj){
 for(const f of fileRefs(obj))if(!fileSrc(f.src)||!f.src.startsWith('data:'))throw Error('备份中附件无效')
 for(const k of ['appearance','templates','scoring','courses','hourGoal','printStyle','exportPref','teaching'])if(raw[k])obj[k]=raw[k]
 for(const e of obj.events){
 validateJournalFields(e)
 if(e.extra&&!Array.isArray(e.extra)||e.extra?.some(x=>!Array.isArray(x)||typeof x[0]!=='string'||typeof x[1]!=='string')||e.files&&!Array.isArray(e.files))throw Error('字段无效')
 if(!['include','exclude'].includes(e.certificateChoice))delete e.certificateChoice
 if(e.workLink&&!validLink(e.workLink))e.workLink=''
 }
 if(raw.templates&&(!Array.isArray(raw.templates)||raw.templates.some(x=>!Array.isArray(x.extra)||!Array.isArray(x.edu))))throw Error('模板格式无效')
 if(raw.courses&&Object.values(raw.courses).some(v=>!Array.isArray(v)||v.some(x=>!Number.isFinite(x.credits)||!Number.isFinite(x.gp))))throw Error('成绩格式无效')
 if(raw.scoring&&Object.values(raw.scoring).some(s=>!Array.isArray(s.rules)||s.rules.some(r=>!Object.hasOwn(types,r.type)||!Number.isFinite(r.points)||r.keyword&&typeof r.keyword!=='string')))throw Error('计分规则无效')
 if(raw.appearance?.modules&&(!Array.isArray(raw.appearance.modules)||raw.appearance.modules.some(m=>!m?.id)))throw Error('布局无效')
 if(raw.appearance)raw.appearance.years=Math.max(1,Math.min(10,Number(raw.appearance.years)||4))
 if(raw.exportPref)obj.exportPref={font:raw.exportPref.font==='宋体'?'宋体':'黑体',size:['10','11','12','14'].includes(raw.exportPref.size)?raw.exportPref.size:'11'}
 for(const s of [obj.appearance?.cover,obj.appearance?.crest])if(s&&!/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s))throw Error('封面无效')
 return obj
}
function migration(obj){
 const redirects=new Map()
 for(const e of obj.events){
 const found=data.events.find(x=>x.id===e.id||sameStory(x,e))
 if(found)redirects.set(e.id,found.id)
 }
 const fresh=obj.events.filter(e=>!redirects.has(e.id))
 const d=modal('从备份导入',`<p>共 ${obj.events.length} 项。其中 ${obj.events.length-fresh.length} 条与当前记录编号相同或同名同日。合并将保留当前资料和重复项的原版本。</p>`,btn('replaceBackup','替换全部','','danger')+btn('mergeBackup',`合并 ${fresh.length} 条`,'Plus','btn primary'))
 $('[data-act=mergeBackup]',d).onclick=()=>{
 for(const item of fresh)for(const p of item.proofs||[])p.targets=[...new Set(p.targets.map(id=>redirects.get(id)||id))]
 data.events.push(...fresh);ui.year=0;clear();succeed('已合并备份')}
 $('[data-act=replaceBackup]',d).onclick=()=>ask('确认替换','现有资料和事项将被备份覆盖。确定继续吗？',async()=>{try{await writeStore('data',obj);data=obj;closeAll();actions.home();notify('已恢复备份')}catch{showError('导入失败，请检查容量和网络',d)}},'替换全部',true)
}
function filePicker(accept,multiple,cb,camera=false){
 const input=document.createElement('input');input.type='file';input.multiple=multiple;input.accept=accept
 if(camera)input.setAttribute('capture','environment')
 input.onchange=protect(async()=>{if(input.files.length)await cb([...input.files])})
 input.click()
}
function parseDatePhrase(value,ref=today()){
 const t=value.replaceAll(' ','')
 if(['今天','昨天','前天','明天'].includes(t))return shift(ref,({今天:0,昨天:-1,前天:-2,明天:1})[t])
 const week=t.match(/^([上本这下])周([一二三四五六日天])$/)
 if(week)return shift(ref,({上:-7,本:0,这:0,下:7})[week[1]]+(week[2]==='天'?6:'一二三四五六日'.indexOf(week[2]))-((days(ref).getDay()+6)%7))
 const term=t.match(/^大([一二三四])([上下])学期$/)
 if(term){const y=+data.profile.year+'一二三四'.indexOf(term[1]);return term[2]==='上'?y+'-'+pad(data.start)+'-01':(y+1)+'-02-01'}
 const day=t.replace('国庆节','10月1日').replace('国庆','10月1日').match(/^(去年|今年|明年|\d{4}年)?(\d{1,2})月(\d{1,2})日?$/)
 if(!day)return ''
 const year=day[1]?.length===5?+day[1].slice(0,4):+ref.slice(0,4)+({去年:-1,明年:1}[day[1]]||0)
 const result=`${year}-${pad(day[2])}-${pad(day[3])}`;return iso(days(result))===result?result:''
}
function extraEditor(e){
 const files=[...(e.files||[])]
 const state={sources:e.sources,html:`<details ${files.length?'open':''}><summary>附件、原图及作品链接</summary>
 <div class="stack">${check('original','添加图片时同时保存原件',true)}${btn('chooseDocs','上传 PDF、Word、Excel、PPT 或图片','Paperclip','btn')}<div id="filesHere"></div><div id="pageOptions" hidden>${field('pageSpec','提取 PDF 页码（留空取前 3 页）','','text','placeholder="如 18 或 2、5-7"')}</div>${field('workLink','作品链接',e.workLink||'','url','placeholder="https://…"')}</div></details>
 <details ${e.extra?.length?'open':''}><summary>自定义字段与模板</summary><div id="fieldsHere"></div><div class="row">${btn('extraField','添加字段','Plus','btn')}${btn('saveTpl','保存为模板','Save','btn')}</div></details>`,
 collect(next,f){
 next.files=files.slice();next.workLink=f.elements.workLink.value
 next.sources=state.sources||{}
 next.extra=$$('.extraPair',f).map(r=>[$('input',r).value,$$('input',r)[1].value]).filter(x=>x[0])
 return next
 },
 mount(d,stash,collect){
 const form=$('form',d),list=$('#filesHere',d),fields=$('#fieldsHere',d)
 function show(){$("#pageOptions",d).hidden=!files.some(f=>/\.pdf$/i.test(f.name));list.innerHTML=files.map(f=>`<div class="bin row"><span class="spacer">${esc(f.name)}</span><button type="button">${icon('X')}</button></div>`).join('')
 $$('button',list).forEach((b,i)=>b.onclick=()=>{files.splice(i,1);show();stash()})}
 show()
 state.original=async f=>{if(form.elements.original.checked){if(f.size>12582912){showError('已保留预览图，原件超过 12 MB',d);return}files.push(await rawFile(f));show()}}
 $('[data-act=chooseDocs]',d).onclick=()=>filePicker('.pdf,.doc,.docx,.xlsx,.xls,.ppt,.pptx,.png,.jpg,.jpeg,.webp',true,async a=>{for(const f of a)files.push(await rawFile(f));show();stash()})
 function pair(a='',b=''){
 const box=document.createElement('div');box.className='row extraPair';box.innerHTML=`<input placeholder="字段名称" value="${esc(a)}" maxlength="50"><input placeholder="内容" value="${esc(b)}" maxlength="300"><button type="button">${icon('X')}</button>`
 $('button',box).onclick=()=>{box.remove();stash()};fields.append(box)
 }
 state.setNumber=v=>{
 const row=$$('.extraPair',fields).find(el=>$('input',el).value==='证书编号')
 if(row)$$('input',row)[1].value=v
 else pair('证书编号',v)
 $$('input',row||fields.lastElementChild)[1].classList.add('inferred')
 fields.closest('details').open=true
 }
 for(const [a,b] of e.extra||[])pair(a,b)
 $('[data-act=extraField]',d).onclick=()=>pair()
 const tpl=form.elements.tpl,base=tpl.onchange
 for(const [i,x] of (data.templates||[]).entries())tpl.add(new Option(x.name,'@'+i))
 tpl.onchange=()=>{if(!tpl.value.startsWith('@'))return base()
 const v=data.templates[Number(tpl.value.slice(1))]
 for(const k of ['org','role','level','award','desc','type'])if(!form.elements[k].value||k==='type'&&form.elements.type.value==='其他')form.elements[k].value=v[k]
 if(!fields.children.length)for(const [a,b] of v.extra)pair(a,b)
 if(!new FormData(form).has('edu'))for(const c of $$('[name=edu]',form))c.checked=v.edu.includes(c.value)
 stash()}
 $('[data-act=saveTpl]',d).onclick=()=>actionForm('保存模板',field('name','模板名称','','text','required maxlength="35"'),({name},box)=>{
 const {org,role,level,award,desc,type,extra,edu}=collect()
 ;(data.templates??=[]).push({name,org,role,level,award,desc,type,extra,edu});tpl.add(new Option(name,'@'+(data.templates.length-1)));save();box.close()
 })
 const time=document.createElement('div');time.className='row wide';time.innerHTML=`<input name="natural" placeholder="如 上周六、去年国庆、大二下学期"><button type="button" class="link">识别日期</button>`
 form.elements.end.closest('label').after(time)
 $('button',time).onclick=()=>{const s=form.elements.natural.value,value=parseDatePhrase(s)
 if(!value)return showError('未识别日期，请用日期控件选择。',d)
 form.elements.date.value=value;form.elements.date.dispatchEvent(new Event("input",{bubbles:true}))
 if(s.includes('学期')){const end=days(value);if(s.includes('上'))end.setFullYear(end.getFullYear()+1,0,31);else end.setMonth(data.start-1,0);form.elements.end.value=iso(end);form.elements.review.checked=true}
 stash()}
 const rewrite=btn('polish','规范描述','Sparkles','link')
 form.elements.desc.parentElement.insertAdjacentHTML('beforeend',rewrite)
 $('[data-act=polish]',d).onclick=()=>polish(d,collect(),text=>{form.elements.desc.value=text;state.sources={...state.sources,desc:canAI()?'AI 改写':'本地格式整理'};stash()})
 }}
 return state
}
actions.templates=()=>modal('录入模板',`${btn('freshEntry','在录入页创建模板','Plus','btn')}${(data.templates||[]).map((x,i)=>`<div class="bin row">${esc(x.name)}<span class="spacer"></span>${btn('eraseTemplate','删除','Trash2','danger',i)}</div>`).join('')}<p class="muted">在添加经历中填写常用信息，再展开「自定义字段与模板」保存。</p>`)
actions.eraseTemplate=i=>{data.templates.splice(+i,1);succeed()}
function docButtons(e){
 return (e.files||[]).map((f,i)=>btn('downloadFile',esc(f.name),'Paperclip','link',e.id+':'+i)).join(' ')
}
actions.downloadFile=protect(async value=>{
 const [id,n]=value.split(':'),file=getEvent(id).files[n];download(await fileBlob(file.src),safe(file.name))
})
function entryExtras(e){
 return `<div class="stack">${docButtons(e)}${validLink(e.workLink)?`<a href="${esc(e.workLink)}" target="_blank" rel="noopener noreferrer">查看作品</a>`:''}
 ${(e.extra||[]).map(([k,v])=>`<div><b>${esc(k)}</b>　${esc(v)}</div>`).join('')}
 ${Object.keys(e.sources||{}).length?`<details><summary>字段来源</summary>${Object.entries(e.sources).map(([k,v])=>`<p>${esc(recognitionLabels[k]||k)} · ${esc(v)}</p>`).join('')}</details>`:''}</div>`
}
actions.usage=()=>{
 const list=data.events,photos=list.flatMap(e=>e.images),files=fileRefs(data),m=new Map(),dupes=[]
 for(const e of list)for(const [i,f] of (e.files||[]).entries()){
 const ref=fileCache.get(f.src)||f.src
 if(m.has(ref))dupes.push([e,i,f]);else m.set(ref,f.size)
 }
 const mb=n=>(n/1048576).toFixed(2)+' MB'
 const d=modal('存储管理',`<div class="stack"><p>图片预览 ${new Set(photos).size} 张 / 500 张</p><p>不同附件 ${m.size} 份 · ${mb([...m.values()].reduce((a,b)=>a+(Number(b)||0),0))}</p><p>回收站 ${list.filter(e=>e.deleted).length} 项 · ${mb(fileRefs({events:list.filter(e=>e.deleted)}).reduce((a,b)=>a+(+b.size||0),0))} 附件</p>
 <div id="storageSize" class="muted">正在读取云端用量…</div>
 <h3>相同附件引用 · ${dupes.length} 个</h3><p class="muted">相同原件只存一份。取消重复关联前请核对所属经历。</p>${dupes.map(([e,i,f],n)=>check('duplicates',e.title+' · '+f.name,false,n)).join('')}</div>`,cancelBtn()+(dupes.length?btn('cleanDocs','移除所选关联','','btn primary'):''))
 const usage=$('#storageSize',d)
 apiRequest('media').then(r=>{
 usage.innerHTML='云端原件合计 '+mb(r.total)+' / 512 MB'+(r.count?'<p>有 '+r.count+' 个超过一天且已不被档案或备份引用的原件，可释放 '+mb(r.bytes)+'</p>'+btn('cleanStorage','清理闲置原件','Trash2','danger'):'')
 if(r.count)$('[data-act=cleanStorage]',d).onclick=()=>ask('清理闲置原件','永久删除未关联的原件，无法撤销。',protect(async()=>{await queue;if(dirty)throw Error('请先完成同步');await apiRequest('media','POST',{});fileCache.clear();d.close();actions.usage()}),'确定清理',true)
 }).catch(()=>usage.textContent='暂时无法读取云端容量')
 if(dupes.length)$('[data-act=cleanDocs]',d).onclick=()=>{for(const b of $$(':checked',d).reverse()){const [e,i]=dupes[+b.value];e.files.splice(i,1)}succeed()}
}
