
"use strict"
// A choice on the original event takes priority over all inferred evidence.
// Scans cache a yes/no result for each private file, never its recognized text.
const certificateScans=new Map()
const certificateCacheKey='certificateFilesV2'
const certificateWords=/(?:证书|證書|奖状|獎狀|聘书|聘書|结业证|毕业证|资格证|合格证|等级证|学位证|技能证|执业证|获奖证明|certificate(?:of)?|diploma)/i
const certificateNoise=/(?:申请(?:书|表|材料)?|模板|样本|样例|样张|范本|报名|备考|报考|通知|办法|指南|公示|练习|登记表|名单|证书汇总表|申请材料|奖状设计|证书(?:发放|颁发仪式|发放活动|颁发活动|查询|设计|制作|领取|打印说明|展示活动|还没|未到|待发|未发|申请|办理|考试|合影)|(?:发放|印刷|打印|设计|制作|帮.{0,6}领取).{0,7}证书|(?:没有|无(?!锡)|尚未|未获|未发|未领|不发|暂无|待补|待领|待发|未提供|将颁发).{0,12}(?:证书|奖状|聘书)|合照|合影|颁奖典礼|颁奖仪式|活动现场|样稿|noncertificate|nocertificate|sample|template|application)/i
const certText=s=>String(s||'').normalize('NFKC').replace(/[\s_\-—]+/g,'').toLowerCase()
function certificateLabel(value){
 const s=certText(value)
 return certificateWords.test(s)&&!certificateNoise.test(s)
}
function certificateDocument(value){
 const s=certText(value)
 if(!s||certificateNoise.test(s.slice(0,110)))return false
 // Decorative borders can split a prominent Chinese heading across OCR lines.
 if(/(?:^|\n)\s*证\s*书\s*(?:\n|$)/.test(String(value).slice(0,140)))return true
 if(/^.{0,4}[奖交奨]状/.test(s)&&/表现优异|特此表彰|以资鼓励/.test(s))return true
 return /(?:荣誉|获奖|奖励|职业资格|毕业|学位|结业|等级|培训合格|资格|技能|认证|优秀|参加|参赛|完赛|电子|结课|合格)证书|获奖证明|奖状|聘书|证书编号[:：]?[a-z\d]{3,}|特(?:此)?(?:颁|发|授|立)(?:发|予)?此?证|certificateof(?:achievement|completion|participation|merit|award|excellence)|^证书/.test(s)||
 (/证书|certificate|资格证|等级证/.test(s)&&/颁发|编号|授予|发证|特此|有效期|获得|兹证|同学|同志|成绩|issued|awarded/.test(s))||
 (/以资鼓励|特此表彰/.test(s)&&/荣获|兹授予|荣膺|等奖|特等奖/.test(s))
}
function certificateEvidence(e){
 if(e.type==='荣誉证书')return '荣誉证书分类'
 if(certificateLabel(e.title))return '事项名称'
 if((e.tags||[]).some(certificateLabel))return '证书标签'
 if(certificateLabel(e.award))return '奖项名称'
 if((e.extra||[]).some(([name,value])=>/^(?:证书|证件)(?:编号|号码|名称|号)$/.test(certText(name))&&String(value).trim()&&!/^(?:暂无|无|待补|待定|-)$/.test(String(value).trim())))return '证书字段'
 if((e.files||[]).some(f=>certificateLabel(f.name)))return '附件名称'
 if(certificateDocument(e.transcript))return '识别原文'
 const description=certText(e.desc)
 if(!certificateNoise.test(description)&&(/(?:已获|获得|领取了|拿到|荣获|取得|颁发|获颁|发给|被授予).{0,26}(?:证书|奖状|合格证|资格证|聘书)/.test(description)||/证书编号[:：]?[a-z\d]{3,}/.test(description)))return '经历描述'
 if(e.images?.some(s=>scanValue(s)))return '图片文字'
 if(e.files?.some(f=>scanValue(f.src)))return '附件文字'
 return ''
}
function certificateReason(e){
 if(!e||e.deleted||!achieved(e)||e.certificateChoice==='exclude')return ''
 if(e.certificateChoice==='include')return '手动加入'
 return certificateEvidence(e)
}
function isCertificate(e){return !!certificateReason(e)}
function scanPath(src){
 return src?.startsWith('data:')?(uploaded.get(src)||fileCache.get(src)||src):src
}
function scanValue(src){
 return certificateScans.get(scanPath(src))??certificateScans.get(src)
}
function certificateCover(e){
 const hit=e.images.find(src=>scanValue(src))
 const match=(e.files||[]).find(f=>certificateLabel(f.name)||scanValue(f.src))
 if(!hit&&match&&/\.pdf$/i.test(match.name))return ''
 return hit||e.images[0]
}
function certificateMedia(e){
 const results=e.images.map(src=>({src,kind:'image'}))
 for(const file of e.files||[]){
 if(/\.pdf$/i.test(file.name))results.push({src:file.src,kind:'pdf'})
 else if(!e.images.length&&/\.(?:jpg|jpeg|png|webp)$/i.test(file.name))results.push({src:file.src,kind:'file'})
 }
 return results
}
async function restoreScanCache(){
 const saved=await localRecord(key+certificateCacheKey).catch(()=>null)
 certificateScans.clear()
 if(Array.isArray(saved))for(const pair of saved)if(Array.isArray(pair)&&typeof pair[0]==='string'&&typeof pair[1]==='boolean')certificateScans.set(...pair)
}
function saveScanCache(){
 if(locking)return
 const stored=[...certificateScans].filter(([path])=>path?.startsWith('/api/')||path?.startsWith('assets/')).slice(-1200)
 localRecord(key+certificateCacheKey,stored).catch(()=>{})
}
function scanJobs(){
 const queue=[],seen=new Set()
 for(const e of data.events){
 if(e.deleted||!achieved(e)||e.certificateChoice==='exclude'||(isCertificate(e)&&e.images.length<2))continue
 for(const job of certificateMedia(e)){
 if(!job.src||seen.has(job.src)||scanValue(job.src)!==undefined)continue
 if(isCertificate(e)&&(job.kind!=='image'||e.images.some(s=>scanValue(s))))continue
 seen.add(job.src);queue.push({...job,e})
 }
 }
 return queue
}
async function openChineseReader(){
 await library('tesseract.min.js')
 const reader=await Tesseract.createWorker('chi_sim',1,{
 workerPath:'/vendor/worker.min.js',workerBlobURL:false,corePath:'/vendor/tesseract-core-lstm.wasm.js',
 langPath:'/vendor',gzip:true,cacheMethod:'none',errorHandler:()=>{}
 })
 try{await reader.setParameters({tessedit_pageseg_mode:'11'})}
 catch(err){await reader.terminate().catch(()=>{});throw err}
 return reader
}
async function readCertificatePdf(blob,recognize,visit,pages,active=()=>true){
 const lib=await import(vendorUrl('pdf.min.mjs'))
 lib.GlobalWorkerOptions.workerSrc=vendorUrl('pdf.worker.min.mjs')
 const pdf=await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer()),useSystemFonts:true,isEvalSupported:false}).promise
 try{
 for(const i of pdfPageNumbers(pages,pdf.numPages)){
 if(!active())break
 const page=await pdf.getPage(i)
 const content=(await page.getTextContent()).items.map(o=>(o.str||'')+(o.hasEOL?'\n':' ')).join('')
 if(visit)visit(content)
 else if(certificateDocument(content))return true
 if((i===1||visit)&&certText(content).length<55){
 const size=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(3,1500/Math.max(size.width,size.height))})
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
 await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
 if(await recognize(canvas))return true
 }
 }
 return false
 }finally{await pdf.destroy()}
}
async function readCertificateMedia(job,recognize){
 const {src,kind}=job
 if(kind==='image')return recognize((await resizeImage(src,1440,.92)).src)
 const blob=await fileBlob(src)
 if(kind==='pdf')return readCertificatePdf(blob,recognize)
 const url=URL.createObjectURL(blob)
 try{return await recognize((await resizeImage(url,1440,.92)).src)}
 finally{URL.revokeObjectURL(url)}
}
let currentScan=null
const libraryOpen=()=>!locking&&!document.hidden&&ui?.page==='records'&&ui.recordsTab!=='study'
function scanNotice(message){
 const el=$('#scanStatus')
 if(el){el.hidden=!message;el.textContent=message}
}
function refreshScannedCertificates(){
 const search=$('.recordSearch input'),editing=search===document.activeElement
 const start=search?.selectionStart,end=search?.selectionEnd
 const selected=document.activeElement?.closest('.proofCard')?.dataset.value
 renderRecords();renderNav()
 if(editing){
 const next=$('.recordSearch input')
 next.focus({preventScroll:true});next.setSelectionRange(start,end)
 }else if(selected)$$('.proofCard').find(el=>el.dataset.value===selected)?.focus({preventScroll:true})
}
function scanCertificates(){
 if(!libraryOpen()||currentScan)return
 const jobs=scanJobs()
 if(!jobs.length)return
 if(!window.Worker||!window.WebAssembly){
 scanNotice('此浏览器无法识别图片，可从事迹中手动添加。');return
 }
 currentScan=runCertificateScan(jobs).finally(()=>{currentScan=null})
}
async function runCertificateScan(jobs){
 let reader,errors=0,processed=0,blocked=false
 const recognize=async image=>{
 if(!reader){
 try{
 reader=await openChineseReader()
 }catch(error){blocked=true;throw error}
 }
 const result=await readSheet(reader,image,libraryOpen)
 return certificateDocument(result.text)||certificateDocument(result.alternate)
 }
 try{
 for(const job of jobs){
 if(!libraryOpen())break
 processed++
 if(job.e.deleted||job.e.certificateChoice==='exclude')continue
 if(isCertificate(job.e)&&(job.kind!=='image'||job.e.images.some(s=>scanValue(s))))continue
 scanNotice(`正在本机识别证书 ${processed} / ${jobs.length}`)
 try{
 const yes=await readCertificateMedia(job,recognize)
 if(locking)break
 certificateScans.set(scanPath(job.src),yes)
 if(yes&&libraryOpen())refreshScannedCertificates()
 if(processed%10===0)saveScanCache()
 }catch{errors++;if(blocked)break}
 }
 }finally{
 saveScanCache()
 if(reader)await reader.terminate().catch(()=>{})
 if(libraryOpen())scanNotice(errors?'部分文件未能识别，可从事迹中手动添加。':'')
 }
}
document.addEventListener('visibilitychange',()=>{if(libraryOpen())scanCertificates()})


function certificateIndex(e){
 return normalized([e.title,e.type,e.date,e.org,e.award,...e.tags,...(e.files||[]).map(f=>f.name)].join(' '))
}
function certificateMenu(e){
 if(e.deleted||!achieved(e))return ''
 return isCertificate(e)?btn('removeCertificate','移出证书库','Award','',e.id):btn('addCertificate','加入证书库','Award','',e.id)
}
function membershipLine(e){
 const reason=certificateReason(e)
 if(!reason)return ''
 return `<div class="membership row">${icon('Award',18)}<span class="spacer">证书库 · ${reason==='手动加入'?reason:'自动识别（'+reason+'）'}</span>${btn('removeCertificate','移出证书库','','link',e.id)}</div>`
}
function setCertificateChoice(e,choice){
 if(e.certificateChoice===choice)return
 const next={...e,certificateChoice:choice}
 recordHistory(e,next)
 Object.assign(e,next)
 if(!choice)delete e.certificateChoice
}
function includeCertificates(ids){
 const selected=data.events.filter(e=>!e.deleted&&ids.has(e.id))
 if(!selected.length)return
 for(const e of selected)setCertificateChoice(e,'include')
 libraryQuery='';dueOnly=false
 succeed(`已将 ${selected.length} 条事迹加入证书库`)
}
actions.addCertificate=id=>includeCertificates(new Set([id]))
actions.removeCertificate=id=>{
 const e=getEvent(id)
 if(!e||e.deleted)return
 const original=e.certificateChoice
 setCertificateChoice(e,'exclude')
 closeAll();render();save()
 actions.undoCertificate=()=>{
 const item=getEvent(id)
 if(!item||item.deleted||item.certificateChoice!=='exclude')return
 setCertificateChoice(item,original)
 libraryQuery='';dueOnly=false
 succeed('已恢复到证书库')
 }
 notify('已移出证书库，原事迹和附件已保留',['undoCertificate','撤销'],9000)
}
actions.pickCertificates=()=>{
 const candidates=data.events.filter(e=>!e.deleted&&achieved(e)&&!isCertificate(e)).sort((a,b)=>sorted(b,a))
 const selected=new Set()
 if(!candidates.length){
 modal('从事迹添加',data.events.some(e=>!e.deleted)?'现有事迹均已在证书库中。':'还没有事迹，请先添加经历。',data.events.some(e=>!e.deleted)?'':btn('freshEntry','添加经历','Plus','btn primary'),'compact')
 return
 }
 const d=modal('从事迹添加',`<div class="certPickerHeader">
 <label class="recordSearch row">${icon('Search')}<input type="search" aria-label="搜索未收录的事迹" placeholder="搜索事迹、日期、附件或主办方"></label>
 <p class="muted">勾选遗漏的证书，可多选。加入后原事迹保持不变。</p></div>
 <div class="certPickerList"></div>`,`<span class="spacer muted" role="status"></span>${cancelBtn()}${btn('confirmCertificates','加入证书库','Plus','btn primary')}`,'large certPicker')
 const root=$('.certPickerList',d),query=$('.certPickerHeader input',d)
 const add=$('[data-act=confirmCertificates]',d),count=$('.dlg-foot [role=status]',d)
 function refresh(){
 add.disabled=!selected.size
 count.textContent=`已选 ${selected.size} 条`
 }
 function draw(){
 const q=normalized(query.value)
 root.innerHTML=candidates.filter(e=>certificateIndex(e).includes(q)).map(e=>{
 const subtitle=[e.date,e.type,e.org,e.certificateChoice==='exclude'?'已手动移出':''].filter(Boolean).join(' · ')
 return `<div class="certOption row"><label class="row">
 <input type="checkbox" aria-label="${esc(e.title)}" value="${esc(e.id)}" ${selected.has(e.id)?'checked':''}>
 <span class="miniPreview">${e.images.length?`<img loading="lazy" src="${esc(e.images[0])}" alt="">`:icon(e.files?.length?'FileText':types[e.type]?.[0]||'Bookmark')}</span>
 <span class="proofText"><b>${esc(e.title)}</b><small>${esc(subtitle)}</small></span>
 </label>${btn('detail','查看','','link',e.id)}</div>`
 }).join('')||'<p class="empty">没有匹配的未收录事迹</p>'
 }
 root.onchange=ev=>{
 const el=ev.target
 if(!el.matches('input[type=checkbox]'))return
 if(el.checked)selected.add(el.value);else selected.delete(el.value)
 refresh()
 }
 query.oninput=draw
 add.onclick=()=>includeCertificates(selected)
 refresh();draw()
}

function otherDeadlines(){
 const end=shift(today(),30)
 return data.events.filter(e=>!e.deleted&&e.expires&&e.expires<=end&&!isCertificate(e)).sort((a,b)=>a.expires.localeCompare(b.expires))
}
actions.otherDeadlines=()=>modal('其他材料到期提醒',otherDeadlines().map(e=>`<div class="row bin">${btn('detail',esc(e.title),'','link',e.id)}<span class="spacer"></span><small>${esc(e.expires)} ${e.expires<=today()?'已到期':'到期'}</small></div>`).join('')||'没有临近到期的其他材料')
