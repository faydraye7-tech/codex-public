
"use strict";
function download(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const safe=s=>s.replace(/[\\/:*?"<>|\x00-\x1F]/g,'_').slice(0,75)
const vendorFiles={}
function vendorUrl(file){
 if(!vendorFiles[file])return new URL('vendor/'+file,document.baseURI).href
 const bytes=Uint8Array.from(atob(vendorFiles[file]),c=>c.charCodeAt(0))
 return URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
}
const libraries={}
function library(file){
 return libraries[file]??=new Promise((yes,no)=>{
 const script=document.createElement('script');script.src=vendorUrl(file);script.onload=yes;script.onerror=()=>no(Error('文件组件加载失败，请重新打开网页'));document.head.append(script)
 })
}
const useZip=()=>library('jszip.min.js')
const titleOf=(s)=>safe((data.profile.name||'个人')+'_大学事迹_'+s+'_'+today())
function material(list,pref){
 const st=statsFor(list),p=data.profile
 const personal=Object.entries(fields).filter(([k])=>p[k]&&(!['className','sid'].includes(k)||pref[k])).map(([k,v])=>[v,String(p[k])])
 const cells=list.map(e=>{
 const info=printOptions().order.map(k=>k==='hours'?(e.hours?e.hours+' 小时':''):k==='tags'?e.tags.map(t=>'#'+t).join(' '):k==='edu'?e.edu.join(' '):e[k]).filter(Boolean)
 if(pref.past&&e.identity)info.push([e.identity.college,e.identity.major,pref.className&&e.identity.className].filter(Boolean).join(' · '))
 if(e.roles?.length)info.push(e.roles.map(r=>r.post+' '+r.since+' 至 '+(r.until||'今')).join('、'))
 if(e.attendance?.length)info.push(attendanceTotals(e.attendance,e.daysPerWeek).label)
 return {title:e.title,date:storyRange(e),info:info.join(' · '),desc:pref.desc?e.desc:'',imgs:pref.pictures?e.images.slice(0,3):[]}
 })
 return {title:printOptions().title,personal,st,cells,review:pref.review?list.filter(e=>e.review):[]}
}
function renderPrint(m,pref){
 const rows=a=>a.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')
 const {margin,line}=printOptions()
 return `<style>@page{margin:${margin}mm}</style><div class="paper" style="line-height:${line};padding:${margin}mm;font-family:${pref.font==='宋体'?'SimSun, Songti SC, Noto Serif CJK SC, serif':'sans-serif'};font-size:${pref.size}pt"><h1>${esc(m.title)}</h1>
 <table>${rows(m.personal)}</table><h2>五育分布</h2><table>${rows([edus,m.st.counts])}</table>
 <h2>经历明细（${m.st.total} 条）</h2>
 ${m.cells.map((c,i)=>`<section><h3>${i+1}. ${esc(c.title)}</h3><p>${esc(c.date)}　${esc(c.info)}</p><p>${esc(c.desc)}</p>${c.imgs.map(s=>`<img src="${esc(s)}" alt="证明材料">`).join('')}</section>`).join('')}
 ${m.review.length?`<section class="newpage"><h2>待核对清单</h2>${m.review.map(e=>`<p>□ ${esc(e.title)}　${esc(storyDate(e))}</p>`).join('')}</section>`:''}</div>`
}
async function wordFile(m,pref){
 await library('docx.js')
 const {Document,Paragraph,TextRun,Table,TableCell,TableRow,WidthType,ImageRun,Packer,AlignmentType}=window.docx
 const margin=Math.round(printOptions().margin*56.693),line=Math.round(printOptions().line*240)
 const para=(str,bold=false,extra={})=>new Paragraph({children:[new TextRun({text:String(str),bold})],spacing:{after:110,line},...extra})
 const table=rows=>new Table({width:{size:100,type:WidthType.PERCENTAGE},rows:rows.map(row=>new TableRow({children:row.map(v=>new TableCell({children:[para(v)]}))}))})
 const children=[para(m.title,true,{alignment:AlignmentType.CENTER}),table(m.personal),para('五育分布',true),table([edus,m.st.counts]),para(`经历明细（${m.st.total} 条）`,true)]
 for(const [i,c] of m.cells.entries()){
 children.push(para(`${i+1}. ${c.title}`,true,{keepNext:true}),para(`${c.date}　${c.info}`))
 if(c.desc)children.push(...c.desc.split('\n').map(t=>para(t)))
 for(const s of c.imgs){
 const img=await resizeImage(s,1400)
 const scale=Math.min(310/img.width,240/img.height)
 children.push(new Paragraph({children:[new ImageRun({type:'jpg',data:img.src.split(',')[1],transformation:{width:Math.round(img.width*scale),height:Math.round(img.height*scale)}})]}))
 }
 }
 if(m.review.length)children.push(para('待核对清单',true,{pageBreakBefore:true}),...m.review.map(e=>para('□ '+e.title+'　'+e.date)))
 const file=new Document({styles:{default:{document:{run:{font:{ascii:'Arial',eastAsia:pref.font,hAnsi:'Arial'},size:2*Number(pref.size)}}}},sections:[{properties:{page:{margin:{top:margin,left:margin,bottom:margin,right:margin}}},children}]})
 return Packer.toBlob(file)
}
async function zipFiles(list,pref,mode){
 await useZip()
 const zip=new JSZip()
 if(mode==='years'){
 for(const [y,events] of groupBy(list,e=>academic(storyStart(e),data.start)))zip.file((y?yearLabel(y):'日期待补')+'.docx',await wordFile(material(events,pref),pref))
 }else{
 let count=0
 for(const [i,e] of list.entries())for(const [j,s] of e.images.entries()){
 const img=await resizeImage(s)
 zip.file(`图片证据/${pad(i+1)}_${safe(e.title)}_${j+1}.jpg`,img.src.split(',')[1],{base64:true});count++
 }
 if(mode==='kit'){
 zip.file('事迹汇总.docx',await wordFile(material(list,pref),pref))
 zip.file('交付清单.txt',`共 ${list.length} 条经历，${count} 张证明图片。PDF 请通过打印单独生成。\n\n`+list.map((e,i)=>`${i+1}. ${storyDate(e)} ${e.title}（${e.images.length} 张）`).join('\n'))
 }else if(!count)throw Error('所选事项中没有图片')
 }
 return zip.generateAsync({type:'blob'})
}
function exportDialog(explicit=null,restore=null){
 const def={desc:true,pictures:true,review:true,font:'宋体',size:'11',...(data.exportPref||{}),sid:false,className:false,...restore}
 const base=(explicit||filtered()).filter(achieved)
 const scopes=explicit?['已选事项']:['当前结果','本学期（当前结果内）','本学年（当前结果内）','全部学年（忽略筛选）']
 const d=modal('导出材料',`<form id="output" class="stack">${selectField('scope','导出范围',scopes,scopes[def.scopeIndex]||scopes[0])}<div class="row"><b id="outcount"></b><div class="spacer"></div>${check('samples','包含示例',restore?.samples??true)}</div>
 <div>包含内容<div class="row checks">${[['desc','经历描述'],['pictures','证明图片'],['review','待核对清单'],['past','附当时院系'],['className','班级'],['sid','学号']].map(([k,s])=>check(k,s,def[k])).join('')}</div></div>
 <div class="form">${selectField('font','正文字体',['宋体','黑体'],def.font)}${selectField('size','字号（磅）',['10','11','12','14'],def.size)}</div>
 <div class="formats">${[['preview','打印预览','Eye'],['pdf','打印 / PDF','Printer'],['docx','Word 文档','FileText'],['years','按学年分文件','FolderArchive'],['images','图片证据包','Images'],['kit','完整交付包','FileArchive']].map(([k,s,i])=>btn('output',s,i,'btn '+(k==='docx'?'primary':''),k)).join('')}</div></form>`)
 const form=$('#output',d),sc=form.elements.scope
 function scopeBase(){
 switch(sc.selectedIndex){case 1:return base.filter(e=>term(storyStart(e),data.start)===term(today(),data.start));case 2:return base.filter(e=>academic(storyStart(e),data.start)===academic(today(),data.start));case 3:return data.events.filter(e=>!e.deleted&&e.area==='normal'&&achieved(e)).sort(sorted);default:return base}
 }
 function scope(){return scopeBase().filter(e=>form.elements.samples.checked||!e.sample).map(withProofs)}
 function sync(){const entries=scope(),n=entries.filter(e=>e.sample).length;form.elements.samples.closest('label').hidden=!scopeBase().some(e=>e.sample);$('#outcount',d).textContent=`共 ${entries.length} 条事项${n?'，含 '+n+' 条示例':''}`;$$('.formats button',form).forEach(b=>b.disabled=!entries.length)}
 form.onchange=sync;sync()
 $$('.formats button',d).forEach(b=>b.onclick=async()=>{
 const mode=b.dataset.value,fd=new FormData(form),list=scope(),pref={font:fd.get('font'),size:fd.get('size'),scopeIndex:explicit?def.scopeIndex:sc.selectedIndex}
 for(const k of ['review','desc','pictures','sid','className'])pref[k]=fd.has(k)
 data.exportPref={...pref,sid:false,className:false}
 const m=material(list,pref)
 const log=name=>{data.exports.unshift(new Date().toLocaleString('zh-CN')+'　'+name+' · '+list.length+' 条');data.exports=data.exports.slice(0,50);save()}
 if(mode==='preview'||mode==='pdf'){
 const el=$('#printview')
 el.innerHTML=`<div class="printbar row"><button id="endPreview" class="btn">返回导出选项</button><button id="print" class="btn primary">打印 / 另存为 PDF</button></div>`+renderPrint(m,pref)
 const y=window.scrollY
 closeAll();el.hidden=false;document.body.classList.add('printing');window.scrollTo(0,0)
 const back=()=>{
 document.body.classList.remove('printing');el.hidden=true;el.innerHTML='';window.scrollTo(0,y)
 exportDialog(explicit,{...pref,samples:form.elements.samples.checked})
 }
 $('#endPreview').onclick=back
 $('#print').onclick=async()=>{
 await Promise.allSettled($$('img',el).map(i=>i.decode()))
 const title=document.title;document.title=titleOf(sc.value);window.print();document.title=title
 log('打印预览');back()
 }
 if(mode==='pdf')$('#print').click()
 return
 }
 const label=b.innerHTML;b.textContent='生成中…';$$('.formats button',form).forEach(el=>el.disabled=true)
 try{
 const blob=mode==='docx'?await wordFile(m,pref):await zipFiles(list,pref,mode)
 const filename=titleOf(({docx:'汇总',years:'分学年',images:'图片',kit:'交付包'})[mode])+'.'+(mode==='docx'?'docx':'zip')
 download(blob,filename);log(filename);d.close();notify('已生成 '+filename)
 }catch(e){showError('无法导出，'+e.message,d)}finally{b.innerHTML=label;sync()}
 })
}
function fileDocument(file){
 if(file.size>30*1024*1024)throw Error('请选择 30 MB 以内的文件')
 return file.arrayBuffer()
}
const nodes=(obj,key)=>Array.from(obj.getElementsByTagNameNS('*',key))
async function officeLines(buffer,isWord){
 await useZip()
 const zip=await JSZip.loadAsync(buffer)
 const xml=async path=>new DOMParser().parseFromString(await zip.file(path).async('string'),'application/xml')
 if(isWord){
 const root=await xml('word/document.xml')
 const rels=zip.file('word/_rels/document.xml.rels')?nodes(await xml('word/_rels/document.xml.rels'),'Relationship'):[]
 const rows=[]
 for(const p of nodes(root,'p')){
 const value=nodes(p,'t').map(el=>el.textContent).join('').trim()
 const images=[]
 for(const pic of nodes(p,'blip')){
 const path=rels.find(r=>r.getAttribute('Id')===pic.getAttribute('r:embed'))?.getAttribute('Target')
 if(path&&zip.file('word/'+path)){
 const blob=new Blob([await zip.file('word/'+path).async('uint8array')],{type:'image/jpeg'})
 try{images.push(await fromFile(blob))}catch{}
 }
 }
 if(value)rows.push({value,images});else if(rows.length)rows.at(-1).images.push(...images)
 }
 return rows
 }
 const strings=zip.file('xl/sharedStrings.xml')?nodes(await xml('xl/sharedStrings.xml'),'si').map(n=>n.textContent):[]
 const result=[]
 for(const sheet of zip.file(/^xl\/worksheets\/sheet\d+\.xml$/)){
 for(const row of nodes(await xml(sheet.name),'row')){
 const a=nodes(row,'c').map(c=>{const v=nodes(c,'v')[0]?.textContent??c.textContent
 if(c.getAttribute('t')==='s')return strings[+v]
 if(c.getAttribute('s')&&+v>30000&&+v<70000)return shift('1899-12-30',Math.floor(+v))
 return v})
 if(a.join('').trim())result.push({value:a.join('\t')})
 }
 }
 return result
}
async function pdfLines(buffer){
 const lib=await import(vendorUrl('pdf.min.mjs'))
 lib.GlobalWorkerOptions.workerSrc=vendorUrl('pdf.worker.min.mjs')
 const pdf=await lib.getDocument({data:new Uint8Array(buffer),useSystemFonts:true,isEvalSupported:false}).promise
 const rows=[]
 try{
 for(let i=1;i<=pdf.numPages;i++){
 const page=await pdf.getPage(i),block=await page.getTextContent()
 const lines=[]
 let value='',baseline
 const flush=()=>{if(value.trim())lines.push({value:value.normalize('NFKC').replace(/⻘/g,'青').replace(/⻓/g,'长').replace(/⻔/g,'门'),baseline,images:[]});value='';baseline=null}
 for(const item of block.items){baseline??=item.transform?.[5];value+=item.str||'';if(item.hasEOL)flush()}
 flush()
 if(lines.length){try{await pdfPictures(lib,page,lines)}catch{}}
 rows.push(...lines)
 }
 }finally{await pdf.destroy()}
 if(!rows.length)throw Error('此 PDF 没有可提取的文字，请改用文本文件或添加图片')
 return rows
}
function parseRows(rows){
 const result=[]
 const datePattern=/(19\d{2}|20\d{2})\s*[年./-]\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})\s*日?/
 for(const {value,images=[]} of rows){
 const text=value.trim().replace(/^\d{1,3}[、.]\s*/,'')
 if(!text||/^(?:日期|标题|名称|事项名称|时间)[,，\t ]/.test(text))continue
 const m=text.match(datePattern),date=m?`${m[1]}-${pad(m[2])}-${pad(m[3])}`:''
 const parts=text.replace(datePattern,'').replace(/^[：: |,，\t\-]+/,'').trim().split(/[\t,，|]/).filter(Boolean)
 if(!parts.length)continue
 const type=Object.keys(types).find(t=>text.includes(t))||(/志愿/.test(text)?'志愿服务':/竞赛|大赛/.test(text)?'学科竞赛':'其他')
 const title=parts[0].replace(/^"|"$/g,'').trim()
 result.push(entry({date:date&&iso(days(date))===date?date:'',title:title.slice(0,120),type,desc:text,images,review:true}))
 }
 return result
}
function importDialog(){
 const d=modal('导入经历',`<div class="stack"><label id="uploadArea">${icon('FileUp',28)}<b>选择文件或拖到这里</b><span class="muted">DOCX · PDF · XLSX · CSV · TXT · MD</span><input id="docs" type="file" accept=".docx,.xlsx,.pdf,.csv,.txt,.md" multiple hidden></label>
 <label class="field">或粘贴文字<textarea rows="6" id="paste" placeholder="每行一条经历，例如&#10;2025-09-10 迎新志愿服务&#10;2025-10-20 校园摄影大赛"></textarea></label>
 <span id="fileInfo" class="muted"></span></div>`,cancelBtn()+'<button class="btn primary" id="parse">预览事项</button>')
 let files=[]
 function pick(a){files=Array.from(a);$('#fileInfo',d).textContent=files.map(f=>f.name).join('、')}
 $('#docs',d).onchange=ev=>pick(ev.target.files)
 $('#uploadArea',d).ondragover=e=>e.preventDefault()
 $('#uploadArea',d).ondrop=e=>{e.preventDefault();pick(e.dataTransfer.files)}
 $('#parse',d).onclick=async ev=>{
 const b=ev.target;b.disabled=true;b.textContent='解析中…'
 try{
 const toLines=s=>s.split(/\r?\n/).map(value=>({value}))
 const entries=parseMaterials(toLines($('#paste',d).value))
 for(const file of files){
 const ext=file.name.split('.').pop().toLowerCase(),buf=await fileDocument(file)
 let rows=[]
 if(ext==='pdf')rows=await pdfLines(buf)
 else if(['docx','xlsx'].includes(ext))rows.push(...await officeLines(buf,ext==='docx'))
 else if(['csv','txt','md'].includes(ext)){
 let str;try{str=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{str=new TextDecoder('gb18030').decode(buf)}
 rows=rows.concat(toLines(str))
 }else throw Error('文件格式不支持，请另存为 DOCX、XLSX 或纯文本')
 entries.push(...parseMaterials(rows))
 }
 if(!entries.length)throw Error('未读到经历，请选择文件或粘贴文本')
 if(entries.length>300)throw Error('超过 300 条，请拆分文件再导入')
 if(d.open)confirmImport(entries,d)
 }catch(err){showError(err.message,d)}finally{b.disabled=false;b.textContent='预览事项'}
 }
}
function importPreview(e){
 const details=['end','org','award','level','role','hours','expires','edu'].filter(k=>Array.isArray(e[k])?e[k].length:e[k]).map(k=>{
 const value=Array.isArray(e[k])?e[k].join('、'):e[k]
 return `<div><span class="muted">${cols[k]}　</span>${esc(value)}${k==='hours'?' 小时':''}</div>`
 }).join('')
 const original=e.transcript||e.desc
 return `${details}${original?`<p class="importOriginal">${esc(original)}</p>`:''}`
}
function confirmImport(entries,previous){
 const dupes=entries.map((e,i)=>!!duplicateOf(e,[...data.events,...entries.slice(0,i)]))
 const d=modal('核对导入内容',`<p class="muted">已提取 ${entries.length} 条，疑似重复 ${dupes.filter(Boolean).length} 条。勾选需要的经历。导入后标为待核对。</p>
 ${entries.map((e,i)=>`<div class="importRow"><div class="row">${check('pick',dupes[i]?'疑似重复':'',!dupes[i],i)}<input name="ttl" aria-label="标题" maxlength="120" value="${esc(e.title)}"><input type="date" aria-label="开始日期" name="day" value="${esc(e.date)}"></div><details><summary>查看原文与分类${e.images.length?' · '+e.images.length+' 张图片':''}</summary>${importPreview(e)}${selectField('type','事项类型',Object.keys(types),e.type)}<div class="gallery">${thumbnails(e.images)}</div></details></div>`).join('')}`,
 btn('close','上一步','','btn')+'<button class="btn primary" id="acceptImport">确认导入</button>','large')
 $$('.importRow',d).forEach((r,i)=>$$('.gallery button',r).forEach((b,j)=>b.onclick=()=>gallery(entries[i].images,j)))
 $('#acceptImport',d).onclick=()=>{
 const chosen=[]
 for(const [i,r] of $$('.importRow',d).entries())if($('[name=pick]',r).checked){
 const title=$('[name=ttl]',r).value.trim()
 if(!title)return showError('请填写第 '+(i+1)+' 条的标题',d)
 const next={...entries[i],date:$('[name=day]',r).value,title,type:$('select',r).value}
 if(next.end&&next.date>next.end)return showError('第 '+(i+1)+' 条开始日期晚于结束日期，请核对。',d)
 if(next.sources)for(const k of ['title','date','type'])if(next[k]!==entries[i][k])delete next.sources[k]
 chosen.push(next)
 }
 if(!chosen.length)return showError('请至少选择一条事项',d)
 data.events.push(...chosen);d.close();previous.close();ui.page='stories';ui.view='timeline';ui.group='年月';ui.year=0;selecting=false;clear();save()
 notify(`已导入 ${chosen.length} 条待核对事项`,['showImported','查看']);actions.showImported=()=>{ui.f.review='待核对';render()}
 }
}


function restoreData(input){
 const raw=JSON.parse(input)
 if(raw.version!==1||!Array.isArray(raw.events)||!raw.profile||![7,9].includes(raw.start)||!Number.isInteger(raw.profile.year))throw Error('备份格式有误')
 const isPicture=s=>typeof s==='string'&&(/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(s)||/^assets\/(portrait|volunteer|sport|prize)\.webp$/.test(s))
 const ids=new Set()
 for(const e of raw.events){
 if(!/^[a-zA-Z0-9_-]+$/.test(e.id)||ids.has(e.id)||!Object.hasOwn(types,e.type)||!Array.isArray(e.images)||!e.images.every(isPicture)||!Array.isArray(e.edu)||!Array.isArray(e.tags)||!Array.isArray(e.history)||typeof e.title!=='string'||typeof e.date!=='string'||(e.date&&!/^\d{4}-\d{2}-\d{2}$/.test(e.date)))throw Error('备份中有无效的事项')
 ids.add(e.id)
 e.history=e.history.filter(h=>Array.isArray(h.changes));e.hours=Number(e.hours)||0
 e.edu=e.edu.filter(x=>edus.includes(x));e.tags=e.tags.map(String)
 for(const k of ['org','role','award','end','level','desc','note','expires'])e[k]=String(e[k]||'')
 }
 if(raw.profile.avatar&&!isPicture(raw.profile.avatar))raw.profile.avatar=''
 const {profile,events,start,goal,dark}=raw
 return importOptions(raw,{profile,events,start,goal:Number(goal)||15,dark:!!dark,exports:[]})
}
Object.assign(actions,{
 backup:()=>ask('保存完整备份','此文件包含班级、学号、回收站及私有备注，请妥善保管，不要作为综测材料提交。',async()=>{
 const obj={...data,version:1,exports:[]}
 const copy=JSON.parse(JSON.stringify(obj))
 for(const e of copy.events)e.images=e.images.map(s=>Object.keys(assets).find(k=>assets[k]===s)?'assets/'+Object.keys(assets).find(k=>assets[k]===s)+'.webp':s)
 if(copy.profile.avatar===asset('portrait'))copy.profile.avatar='assets/portrait.webp'
 try{await includeImages(copy)}catch{return notify('有图片暂时无法读取，请检查网络后重试备份')}
 download(new Blob([JSON.stringify(copy)],{type:'application/json'}),'拾光簿_私人备份_'+today()+'.json')
 },'下载备份'),
 restoreBackup:()=>{
 const file=document.createElement('input');file.type='file';file.accept='.json'
 file.onchange=async()=>{try{
 const obj=restoreData(await file.files[0].text())
 for(const e of obj.events)e.images=e.images.map(s=>s.startsWith('assets/')?asset(s.split('/')[1].split('.')[0]):s)
 if(obj.profile.avatar==='assets/portrait.webp')obj.profile.avatar=asset('portrait')
 return migration(obj)
 }catch{notify('文件无效，请选择拾光簿的 JSON 备份')}}
 file.click()
 }
})

function parseMaterials(rows){
 const lines=rows.filter(r=>r.value.trim())
 if(!lines.length)return []
 const start=lines.findIndex(({value})=>value.includes('经历明细'))
 if(start>=0&&lines.slice(0,start).some(r=>r.value.includes('大学生事迹汇总'))){
 const items=[]
 let e
 for(const {value,images=[]} of lines.slice(start+1)){
 const t=value.trim()
 if(t==='待核对清单')break
 const title=t.match(/^\d+\.\s*(.+)$/)
 if(title){
 e=entry({title:title[1],date:'',review:true})
 items.push(e)
 }else if(e){
 const match=t.match(/^(\d{4}-\d\d-\d\d|日期待补)(?:\s*至\s*(\d{4}-\d\d-\d\d))?\s*(.*)$/)
 if(match&&!e.date){
 e.date=match[1]==='日期待补'?'':match[1];e.end=match[2]||''
 const parts=match[3].split(/\s*·\s*/).map(s=>s.trim()).filter(Boolean)
 for(const s of parts){
 if(Object.hasOwn(types,s))e.type=s
 else if(edus.includes(s))e.edu.push(s)
 else if(s.startsWith('#'))e.tags.push(s.slice(1))
 else if(/^[\d.]+\s*小时$/.test(s))e.hours=parseFloat(s)
 else if(/奖|第.+名|荣誉/.test(s)){e.award=s;e.level=levels.find(v=>s.includes(v))||''}
 else if(!e.org)e.org=s
 else e.role=s
 }
 }else e.desc+=(e.desc?'\n':'')+t
 }
 if(e)e.images.push(...images)
 }
 if(items.length)return items
 }
 const split=v=>v.split(/\t|,|，/).map(s=>s.replace(/^"|"$/g,'').trim())
 const head=split(lines[0].value)
 const get=(keys,arr)=>arr[head.findIndex(x=>keys.includes(x))]||''
 if(head.length>1&&get(['事项名称','标题','名称','活动名称','经历名称'],head)){
 return lines.slice(1).flatMap(r=>{
 const parts=split(r.value),title=get(['事项名称','标题','名称','活动名称','经历名称'],parts)
 if(!title)return []
 const type=get(['事项类型','类型'],parts),org=get(['主办方','组织单位','单位'],parts)
 const date=parseRows([{value:get(['时间','开始日期','日期','活动日期'],parts)+' '+title}])[0]?.date||''
 const edu=get(['五育分类','五育'],parts)
 return entry({date,title,org,award:get(['奖项','获奖名称'],parts),type:Object.hasOwn(types,type)?type:'其他',edu:edus.filter(x=>edu.includes(x)),tags:splitTags(get(['标签'],parts)),hours:parseFloat(get(['时长','志愿时长'],parts))||0,desc:get(['描述','经历描述'],parts),images:r.images||[],review:true})
 })
 }
 return parseRows(lines)
}

// Match embedded bitmaps to nearby text. Pages without a text layer are not OCRed.
async function pdfPictures(lib,page,lines){
 const {fnArray,argsArray}=await page.getOperatorList()
 const op=lib.OPS,stack=[]
 let matrix=new DOMMatrix()
 for(let i=0;i<fnArray.length;i++){
 const code=fnArray[i],a=argsArray[i]
 if(code===op.save)stack.push(matrix)
 if(code===op.restore)matrix=stack.pop()||new DOMMatrix()
 if(code===op.transform)matrix=matrix.multiply(new DOMMatrix(a))
 if(code!==op.paintImageXObject&&code!==op.paintInlineImageXObject)continue
 const ref=a[0]
 const obj=code===op.paintInlineImageXObject?ref:await new Promise(resolve=>{
 const store=ref.startsWith('g_')?page.commonObjs:page.objs
 const timer=setTimeout(()=>resolve(null),2500)
 store.get(ref,val=>{clearTimeout(timer);resolve(val)})
 })
 if(!obj||obj.width<80||obj.height<60||obj.width*obj.height>16000000)continue
 const canvas=document.createElement('canvas');canvas.width=obj.width;canvas.height=obj.height
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
 if(obj.bitmap)ctx.drawImage(obj.bitmap,0,0)
 else if(obj.data){
 const buf=ctx.createImageData(obj.width,obj.height)
 const bytes=obj.data.length/(obj.width*obj.height)
 if(bytes===4)buf.data.set(obj.data)
 else if(bytes===3)for(let p=0,j=0;p<obj.data.length;){buf.data[j++]=obj.data[p++];buf.data[j++]=obj.data[p++];buf.data[j++]=obj.data[p++];buf.data[j++]=255}
 else continue
 ctx.putImageData(buf,0,0)
 }else continue
 const top=Math.max(matrix.f,matrix.f+matrix.d)
 const preceding=lines.filter(l=>l.baseline>=top-4).at(-1)||lines[0]
 preceding.images.push((await resizeImage(canvas.toDataURL('image/jpeg',.91))).src)
 }
}
