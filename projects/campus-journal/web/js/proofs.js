"use strict"
// Proofs reference media on their source event. The existing image/file pipeline
// handles account storage, backups and restoration without copying blobs.
const holderTypes=['待确认','个人','团队','学院','组织单位']
function holderGuess(text){
 const t=materialText(text).replace(/\s/g,'')
 if(/优秀组织(?:单位|奖|单位奖)|主办单位奖|最佳组织奖|先进单位/.test(t))return '组织单位'
 if(/学院(?:在[^。\n]{0,45}?(?:中|上))?(?:荣获|获评|获得|被评为)|优秀学院/.test(t))return '学院'
 if(/团体奖|团体组|团队奖|团队赛|代表队|团队(?:荣获|获得|在|获奖|成员)|集体奖|小组奖|优秀团队/.test(t))return '团队'
 if(/个人奖|个人组|先进个人|同学|优秀志愿者|三好学生|先生|女士/.test(t))return '个人'
 return '待确认'
}
function defaultProof(e){
 const text=[e.transcript,e.title,e.award,e.desc].filter(Boolean).join('\n')
 const src=e.images.indexOf(certificateCover(e))
 const number=e.extra?.find(([k])=>/证书编?号/.test(k))?.[1]||text.match(/证书编号[：:\s]*([a-z0-9-]{4,})/i)?.[1]||''
 return {title:e.title,number,holder:e.holder||holderGuess(text),recipient:'',location:'',date:e.dateLabels?.find(o=>o.label==='发证日')?.value||e.date||'',expires:e.expires||'',org:e.org||'',award:e.award||'',media:src>=0?'i'+src:e.files?.length?'f0':'',targets:[],older:[]}
}
function proofMedium(e,ref){
 if(!/^[if]\d+$/.test(ref))return null
 const i=+ref.slice(1)
 return ref[0]==='i'?e.images[i]:e.files?.[i]
}
function preserveMediaKeys(e,next){
 if(!e.proofs?.length)return
 const relocate=ref=>{
 const current=proofMedium(e,ref)
 if(!current)return ''
 const n=ref[0]==='i'?next.images.indexOf(current):next.files?.findIndex(f=>f.src===current.src)
 return n>=0?ref[0]+n:''
 }
 next.proofs=e.proofs.map(p=>({...p,media:relocate(p.media),older:p.older.map(v=>({...v,media:relocate(v.media)}))}))
}
function certificateRows(){
 return data.events.filter(isCertificate).flatMap(e=>e.proofs?.length?e.proofs.map((card,i)=>{
 const medium=proofMedium(e,card.media)
 return {...e,title:card.title,org:card.org,award:card.award,date:card.date||e.date,expires:card.expires,card,proofIndex:i,
 images:typeof medium==='string'?[medium]:[],files:medium?.src?[medium]:[],tags:[...e.tags,e.title,card.number,card.location,card.holder,card.recipient]}
 }):[e])
}
function sharedProofs(e){
 const out=[]
 for(const owner of data.events){
 if(owner.id===e.id||!owner.proofs?.length||!isCertificate(owner))continue
 for(const [index,p] of owner.proofs.entries())if(p.targets.includes(e.id))out.push({owner,p,index})
 }
 return out
}
function withProofs(e){
 const hidden=new Set((e.proofs||[]).flatMap(p=>p.older.map(v=>v.media)))
 for(const p of e.proofs||[])hidden.delete(p.media)
 const images=e.images.filter((_,i)=>!hidden.has('i'+i)),files=(e.files||[]).filter((_,i)=>!hidden.has('f'+i))
 for(const {owner,p} of sharedProofs(e)){
 const media=proofMedium(owner,p.media)
 if(typeof media==='string'&&!images.includes(media))images.push(media)
 if(media?.src&&!files.some(f=>f.src===media.src))files.push(media)
 }
 return {...e,images,files}
}
const proofKey=(e,i)=>e.id+':'+i
function proofSource(value){
 const [id,i]=value.split(':')
 return [getEvent(id),Number(i)]
}
function proofLinks(e){
 if(!achieved(e))return ''
 const shared=sharedProofs(e)
 return `<div class="stack">${e.proofs?.length&&isCertificate(e)?e.proofs.map((p,i)=>btn('proofView',esc(p.title),'Award','link',proofKey(e,i))).join(''):''}
 ${shared.map(({owner,p,index})=>btn('proofView','引用证明 · '+esc(p.title),'Paperclip','link',proofKey(owner,index))).join('')}
 ${btn('proofManager',e.proofs?.length?'管理证书与引用':'建立证书卡或关联证明','Award','link',e.id)}</div>`
}
function storeProofs(e,cards,message){
 const next={...e,proofs:cards,certificateChoice:cards.length?'include':'exclude'}
 recordHistory(e,next);Object.assign(e,next)
 libraryQuery='';dueOnly=false;succeed(message)
}
function proofContent(e,p){
 const medium=proofMedium(e,p.media)
 return `${typeof medium==='string'?`<button type="button" class="proofPreview" data-src-index="${+p.media.slice(1)}"><img src="${esc(medium)}" alt="查看证书图片"></button>`:medium?.name?btn('downloadFile',esc(medium.name),'Paperclip','link',e.id+':'+p.media.slice(1)):''}
 <dl>${[['证书名称',p.title],['编号',p.number],['授予对象',p.holder],['获奖人或单位',p.recipient],['奖项',p.award],['颁发机构',p.org],['发证日',p.date],['有效期至',p.expires],['存放位置',p.location],['换发原因',p.reason]].filter(([,v])=>v).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`
}
actions.proofView=value=>{
 const [e,i]=proofSource(value),p=e.proofs[i]
 const d=modal('证书详情',`<div class="details"><h1>${esc(p.title)}</h1>${proofContent(e,p)}
 <details open><summary>关联事迹</summary>${[e.id,...p.targets].map(getEvent).filter(it=>it&&!it.deleted).map(it=>btn('detail',esc(it.title),'NotebookText','link',it.id)).join(' ')}</details>
 ${p.older.length?`<details><summary>换发历史 · ${p.older.length} 版</summary>${p.older.map(old=>`<div class="bin"><b>${esc(old.replaced)} 换发前</b>${proofContent(e,old)}</div>`).join('')}</details>`:''}</div>`,
 btn('proofManager','管理证书','','btn',e.id)+'<div class="spacer"></div>'+btn('reissue','换发','','btn',value)+btn('editProof','编辑与关联','','btn primary',value))
 for(const b of $$('.proofPreview',d))b.onclick=()=>gallery(e.images,+b.dataset.srcIndex)
}
actions.proofManager=id=>{
 const e=getEvent(id),p=e.proofs||[]
 const d=modal('管理证书',`<div class="stack"><b>${esc(e.title)}</b><p class="muted">每张证书独立保存，可在编辑时关联其他经历。时间轴和综测保留原事迹。</p>
 ${p.map((x,i)=>`<div class="row bin">${btn('proofView',esc(x.title),'Award','link',proofKey(e,i))}<div class="spacer"></div>${smallBtn('discardProof','Trash2','删除卡片',proofKey(e,i))}</div>`).join('')}
 ${e.images.length?`<details><summary>从一张图片拆出多张证书</summary><div class="gallery">${thumbnails(e.images,'splitProof')}</div><p class="muted">点选拼图，自动找分隔线，再调整框选范围。</p></details>`:''}
 ${btn('linkExisting','引用其他事迹的证明','Paperclip','link',id)}</div>`,
 cancelBtn()+btn('editProof',p.length?'新增证书卡':'创建第一张证书卡','Plus','btn primary',proofKey(e,-1)))
 $$('[data-act=splitProof]',d).forEach((b,i)=>b.onclick=()=>splitProofImage(e,i))
}
actions.discardProof=value=>{
 const [e,i]=proofSource(value),card=e.proofs[i]
 ask('删除证书卡',`同时移除 ${card.targets.length} 处引用及该卡换发记录。原事迹和附件保留。`,()=>storeProofs(e,e.proofs.filter((_,j)=>i!==j),'已删除证书卡'),'删除卡片',true)
}
actions.linkExisting=id=>{
 const e=getEvent(id)
 const rows=certificateRows().filter(r=>r.id!==id)
 const d=actionForm('引用已有证明',`<p>引用到「${esc(e.title)}」，来源事迹仍保留原件。移出来源证书或删除来源事迹会停用引用。</p><input type="search" placeholder="搜索证书名称"><div class="pickList">${rows.map((r,i)=>check('linked',[r.title,r.card?.number,r.org].filter(Boolean).join(' · '),r.card?.targets.includes(id),i)).join('')||'还没有其他证书'}</div>`,(v,box,f)=>{
 const ids=new Set(new FormData(f).getAll('linked'))
 rows.forEach((row,i)=>{
 const on=ids.has(String(i))
 if(!!row.card?.targets.includes(id)===on)return
 const source=getEvent(row.id)
 if(!source.proofs?.length)source.proofs=[defaultProof(source)]
 const p=source.proofs[row.proofIndex||0]
 p.targets=on?[...p.targets,id]:p.targets.filter(t=>t!==id)
 })
 succeed('证明引用已更新')
 },'保存引用')
 filterLinked(d)
}
function filterLinked(d){
 const search=$('[type=search]',d)
 search.oninput=()=>$$('.pickList label',d).forEach(b=>b.hidden=!normalized(b.textContent).includes(normalized(search.value)))
}
actions.reissue=value=>editProofCard(value,true)
actions.editProof=value=>editProofCard(value,false)
function editProofCard(value,reissue){
 const [e,i]=proofSource(value),cards=e.proofs||[],prior=cards[i]
 const p=prior||defaultProof(e)
 const candidates=data.events.filter(it=>!it.deleted&&it.id!==e.id)
 const media=[['','暂不绑定'],...e.images.map((s,j)=>['i'+j,'图片 '+(j+1)]),...(e.files||[]).map((f,j)=>['f'+j,f.name])]
 const d=actionForm(reissue?'证书换发':prior?'编辑证书卡':'创建证书卡',`<div class="form">
 <div class="wide">${field('title','证书名称',prior||!cards.length?p.title:'','text','required maxlength="120"')}</div>
 ${field('number','证书编号',reissue?'':p.number)}${selectField('holder','授予对象（请核实）',holderTypes,p.holder)}
 ${field('recipient','获奖人或单位',p.recipient)}${field('award','奖项',p.award)}
 ${field('org','颁发机构',p.org)}${field('location','纸质原件位置',p.location)}
 ${field('date','发证日',reissue?'':p.date,'date')}${field('expires','有效期至',reissue?'':p.expires,'date')}
 ${reissue?field('reason','换发原因')+`<span class="muted">旧编号和旧文件将保留在换发历史中。</span>`:''}
 </div><label class="field">对应材料<select name="media">${media.map(([v,t])=>`<option value="${v}" ${v===p.media?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
 <div id="proofThumb"></div><label class="field">或上传新材料<input type="file" name="newFile" accept=".jpg,.jpeg,.png,.webp,.pdf"></label>
 <details><summary>同时用于其他事迹 · ${p.targets.length} 条</summary><input type="search" placeholder="搜索事迹"><div class="pickList">${candidates.map(it=>check('also',`${storyDate(it)} ${it.title}`,p.targets.includes(it.id),it.id)).join('')}</div></details>`,async(v,box,f)=>{
 const {also,newFile,...fields}=v
 if(!fields.title.trim())throw Error('请填写证书名称')
 if(v.expires&&v.date&&v.expires<v.date)throw Error('有效期早于发证日')
 const targets=[...new FormData(f).getAll('also'),...p.targets.filter(id=>getEvent(id)?.deleted)]
 if(prior?.targets.length&&(reissue||newFile?.size||v.media!==prior.media)&&!confirm('材料将同时更新以下事迹的引用：\n'+prior.targets.map(id=>getEvent(id)?.title).filter(Boolean).join('\n')))return
 if(newFile?.size){
 if(newFile.type.startsWith('image/')){
 const src=await fromFile(newFile)
 if(!box.open)return
 fields.media='i'+e.images.length;e.images.push(src)
 }else{
 const file=await rawFile(newFile)
 if(!box.open)return
 fields.media='f'+(e.files?.length||0);(e.files??=[]).push(file)
 }
 }
 let older=p.older
 if(reissue){
 const {older:versions,targets:links,...old}=p
 older=[{...old,replaced:today()},...versions]
 }
 const replacement={...p,...fields,targets,older}
 const next=cards.slice();if(i<0)next.push(replacement);else next[i]=replacement
 storeProofs(e,next,reissue?'已保留旧版并完成换发':'证书卡已保存')
 },reissue?'确认换发':'保存证书卡')
 const select=$('[name=media]',d)
 select.onchange=()=>{const src=proofMedium(e,select.value);$('#proofThumb',d).innerHTML=typeof src==='string'?`<img class="miniProof" src="${esc(src)}" alt="当前材料">`:''}
 select.onchange();filterLinked(d)
}
