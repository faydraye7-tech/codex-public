
"use strict"
const outputLabels={type:'类型',edu:'五育',org:'主办方',role:'角色',level:'级别',award:'奖项',hours:'时长',tags:'标签'}
function printOptions(){
 const s=data.printStyle||{},order=Array.isArray(s.order)?s.order.filter(k=>Object.hasOwn(outputLabels,k)):Object.keys(outputLabels)
 return {title:String(s.title||'大学生事迹汇总'),line:[1,1.25,1.5,1.75,2].includes(Number(s.line))?Number(s.line):1.5,margin:[15,20,25,30].includes(+s.margin)?+s.margin:20,order}
}
actions.outputStyle=()=>{
 const s=printOptions(),pref=data.exportPref||{}
 const d=actionForm('自定义导出模板',`${field('title','汇总材料标题',s.title,'text','maxlength="75" required')}
 <div class="form">${selectField('font','字体',['宋体','黑体'],pref.font)}${selectField('size','正文磅数',['10','11','12','14'],pref.size||'11')}${selectField('line','行距倍数',['1','1.25','1.5','1.75','2'],String(s.line))}${selectField('margin','页边距（毫米）',['15','20','25','30'],String(s.margin))}</div>
 <p>经历标题、日期始终保留。勾选其他字段并调整顺序，应用到 Word 与打印预览。</p>
 <div id="orderFields">${[...new Set([...s.order,...Object.keys(outputLabels)])].map(k=>`<div class="row">${check('order',outputLabels[k],s.order.includes(k),k)}<span class="spacer"></span>${smallBtn('upField','ChevronUp','上移')}${smallBtn('downField','ChevronDown','下移')}</div>`).join('')}</div>`,(v,d,f)=>{
 data.printStyle={title:v.title,line:+v.line,margin:+v.margin,order:new FormData(f).getAll('order')}
 data.exportPref={...pref,font:v.font,size:v.size};succeed('已更新导出样式')
 })
 $('#orderFields',d).onclick=ev=>{
 const b=ev.target.closest('button');if(!b)return
 const r=b.parentElement
 if(b.dataset.act==='upField')r.previousElementSibling?.before(r)
 else r.nextElementSibling?.after(r)
 }
}
const formKeys={...fields,title:'事项名称',date:'日期',end:'结束日期',org:'主办方',type:'事项类型',level:'级别',role:'角色',award:'奖项',hours:'时长',desc:'经历描述',edu:'五育分类',serial:'序号'}
function formKey(label){
 const text=label.replace(/[：:\s]/g,'')
 return Object.keys(formKeys).find(k=>formKeys[k]===text)||({活动名称:'title',项目名称:'title',获奖名称:'title',竞赛名称:'title',比赛名称:'title',姓名:'name',院系:'college',时间:'date',获奖时间:'date',开始日期:'date',获奖级别:'level',获奖等级:'award',奖项名称:'award',主办单位:'org',志愿时长:'hours',学年:'schoolYear',内容:'desc'})[text]
}
function fillValues(e,n,v){
 const o={}
 for(const [k,label] of Object.entries(formKeys)){
 if(['sid','className'].includes(k)&&!v[k])continue
 o[label]=String(k==='serial'?n+1:Object.hasOwn(fields,k)?(v.past&&e?.identity?.[k])||data.profile[k]||'':k==='date'&&e?storyDate(e):k==='end'&&e?.ongoing?'至今':e?.[k]||'')
 }
 o['学年']=e&&storyStart(e)?yearLabel(academic(storyStart(e),data.start)):''
 return o
}
async function mapOriginal(file,entries,v){
 await useZip()
 const word=/\.docx$/i.test(file.name),zip=await JSZip.loadAsync(await fileDocument(file)),changes=[]
 const xml=async part=>new DOMParser().parseFromString(await zip.file(part).async('string'),'application/xml')
 const shared=zip.file('xl/sharedStrings.xml')?nodes(await xml('xl/sharedStrings.xml'),'si').map(x=>x.textContent):[]
 const parts=word?['word/document.xml']:zip.file(/^xl\/worksheets\/sheet\d+\.xml$/).map(x=>x.name)
 const values=entries.map((e,i)=>fillValues(e,i,v))
 if(!parts.length||!zip.file(parts[0]))throw Error('无法识别表格，请另存为 DOCX 或 XLSX')
 for(const part of parts){
 const root=await xml(part),ns=root.documentElement.namespaceURI
 const strings=c=>nodes(c,'t')
 const get=c=>word?strings(c).map(x=>x.textContent).join(''):c.getAttribute('t')==='s'?shared[+c.textContent]||'':c.textContent
 const written=new Set()
 function set(c,text,fieldName){
 if(!text||written.has(c)||!word&&nodes(c,'f').length)return
 written.add(c);changes.push([fieldName,text])
 if(word){
 let t=strings(c)[0]
 if(!t){
 const p=nodes(c,'p')[0]||c.appendChild(root.createElementNS(ns,'w:p'))
 const r=p.appendChild(root.createElementNS(ns,'w:r'));t=r.appendChild(root.createElementNS(ns,'w:t'))
 }
 strings(c).forEach(n=>n.textContent='');t.textContent=text
 }else{
 c.setAttribute('t','inlineStr');const inline=root.createElementNS(ns,'is'),t=root.createElementNS(ns,'t')
 t.textContent=text;inline.appendChild(t);c.replaceChildren(inline)
 }
 }
 const replaceMarks=(c,index=0)=>{
 const original=get(c),s=original.replace(/\{\{\s*([^{}]+?)\s*\}\}/g,(m,k)=>Object.hasOwn(values[index],k)?values[index][k]:m)
 if(s!==original)set(c,s,original.slice(0,45))
 }
 const groups=word?nodes(root,'tbl'):[root]
 for(const table of groups){
 const rows=nodes(table,word?'tr':'row').map(row=>{
 const cells=nodes(row,word?'tc':'c')
 if(word)return cells
 const byCol=[];byCol.xml=row
 for(const c of cells){const col=c.getAttribute('r')?.replace(/\d/g,'');if(!col)continue
 const ix=[...col].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1
 byCol[ix]=c}
 return byCol
 })
 const ensureColumn=(cells,i)=>{
 if(cells[i]||word||!cells.xml?.getAttribute('r'))return cells[i]
 let number=i+1,col=''
 while(number>0){number--;col=String.fromCharCode(65+(number%26))+col;number=Math.floor(number/26)}
 const cell=root.createElementNS(ns,'c')
 cell.setAttribute('r',col+cells.xml.getAttribute('r'))
 cells.xml.insertBefore(cell,cells.slice(i+1).find(Boolean)||null)
 cells[i]=cell
 return cell
 }
 let header=null,index=0
 for(const cells of rows){
 const labels=cells.map(c=>get(c).trim()),keys=labels.map(formKey)
 if(keys.filter(Boolean).length>=2&&keys.some(k=>['date','title','award','type','role','org'].includes(k))){
 header=keys;index=0;continue
 }
 cells.forEach(c=>replaceMarks(c,Math.min(index,values.length-1)))
 if(header&&index<values.length){
 let used=false
 header.forEach((k,i)=>{
 const c=k?ensureColumn(cells,i):null,label=k==='schoolYear'?'学年':formKeys[k]
 if(!k||!c||!label||get(c).trim()||!values[index][label])return
 set(c,values[index][label],label);used=true
 })
 if(used)index++
 }else if(!header)keys.forEach((k,i)=>{
 const c=Object.hasOwn(fields,k)?ensureColumn(cells,i+1):null,label=formKeys[k]
 if(c&&Object.hasOwn(fields,k)&&!get(c).trim())set(c,values[0][label],label)
 })
 }
 }
 if(word)for(const p of nodes(root,'p'))replaceMarks(p)
 zip.file(part,new XMLSerializer().serializeToString(root))
 }
 return {zip,changes}
}
actions.fillForm=()=>{
 const list=filtered().filter(e=>!e.sample&&achieved(e))
 if(!list.length)return notify('请先选择有正式经历的筛选范围')
 actionForm('填写学校原表',`<p>使用当前筛选的 ${list.length} 条正式经历，按显示顺序填写。选择学校的 DOCX 或 XLSX 文件，原文件保留在本机。</p>
 <input type="file" accept=".docx,.xlsx" name="file" required>
 <p>自动识别姓名等标签右侧空格、带“事项名称”“日期”等表头的现有空白单元格，以及 {{姓名}}、{{事项名称}} 等占位符。单独占位符使用第一条经历。复杂合并表头、扫描件、公式和未创建的空行需要手工处理。</p>
 <div class="row wrapline">${check('sid','允许填入学号')}${check('className','允许填入班级')}${check('past','按经历当时的院系填写')}</div>
 <details><summary>支持的占位符</summary>${Object.values(formKeys).map(x=>`{{${x}}}`).join('　')}</details>`,async(v)=>{
 const {zip,changes}=await mapOriginal(v.file,list,v)
 if(!changes.length)throw Error('未找到可填写的位置。请检查表头，或在原表中加入上面的占位符。')
 actionForm('核对写入的内容',`共 ${changes.length} 处修改。请在提交前打开文件检查格式和内容是否完整。<div class="pickList">${changes.map(([k,t])=>`<p><b>${esc(k)}</b>　${esc(t)}</p>`).join('')}</div>`,async()=>{
 download(await zip.generateAsync({type:'blob'}),'已填写_'+safe(v.file.name.replace(/\.\w+$/,''))+v.file.name.slice(-5));closeAll()
 },'下载填写副本')
 },'预览修改')
}
actions.scholarship=()=>{
 const list=filtered().filter(e=>!e.sample&&achieved(e))
 if(!list.length)return notify('请先添加或筛选正式经历')
 const d=actionForm('奖学金申请材料',`<p>勾选材料，生成含个人信息、申请陈述、获奖清单、经历汇总和证明目录的 ZIP 文件。仅供本人核对和提交。</p>
 ${field('title','申请项目','奖学金申请','text','required maxlength="60"')}
 <div class="pickList">${list.map(e=>check('items',[storyDate(e),e.title,e.award].filter(Boolean).join(' · '),!e.review,e.id)).join('')}</div>
 ${btn('makeStatement','根据勾选生成陈述草稿','NotebookPen','btn')}
 <label class="field">申请陈述<textarea name="statement" rows="6" required placeholder="根据申请要求填写实际表现和申请理由"></textarea></label>
 <div class="row wrapline">${check('sid','包含学号')}${check('className','包含班级')}${check('originals','附原始文件（可能含隐私）')}</div>`,async(v,d,f)=>{
 const selected=chosen().map(withProofs)
 if(!selected.length)throw Error('请至少选择一条经历')
 const pref={font:'宋体',size:'11',...data.exportPref,desc:true,pictures:false,review:false,sid:!!v.sid,className:!!v.className}
 const m=material(selected,pref);m.title=v.title
 await useZip();const z=new JSZip(),proof=[]
 z.file('01_申请陈述.txt',m.personal.map(k=>k.join('　')).join('\n')+'\n\n'+v.title+'\n\n'+v.statement)
 z.file('02_获奖清单.txt',selected.filter(e=>e.award).map(e=>[storyDate(e),e.title,e.award,e.level,e.org].join('　')).join('\n')||'无获奖记录')
 z.file('03_经历汇总.docx',await wordFile(m,pref))
 for(const [i,e] of selected.entries()){
 const folder=`证明材料/${pad(i+1)}_${safe(e.title)}/`
 for(const [j,s] of e.images.entries())z.file(folder+`预览${j+1}.jpg`,(await resizeImage(s)).src.split(',')[1],{base64:true})
 if(v.originals)for(const [j,file] of (e.files||[]).entries())z.file(folder+`${j+1}_${safe(file.name)}`,await fileBlob(file.src))
 proof.push(`${pad(i+1)}　${e.title}　${e.images.length} 张图片　${v.originals?e.files?.length||0:0} 份原件${e.review?'　待核对':''}`)
 }
 z.file('04_证明目录.txt',proof.join('\n'))
 download(await z.generateAsync({type:'blob'}),safe(v.title)+'_'+today()+'.zip');closeAll()
 },'打包下载')
 function chosen(){const ids=new Set(new FormData($('form',d)).getAll('items'));return list.filter(e=>ids.has(e.id))}
 $('[data-act=makeStatement]',d).onclick=()=>{
 const items=chosen(),s=statsFor(items),a=$('textarea',d)
 if(!items.length)return showError('请先勾选经历',d)
 if(a.value&&!confirm('重新生成将覆盖当前陈述，继续吗？'))return
 a.value=`在这段学习生活中，我参与了 ${s.total} 项活动${s.awards?`，获得 ${s.awards} 项奖励`:''}${s.hours?`，累计志愿服务 ${s.hours} 小时`:''}。\n`+items.slice(0,6).map(e=>[e.title,e.role,e.award,e.desc].filter(Boolean).join('，')).join('。\n')+'。'
 }
}
