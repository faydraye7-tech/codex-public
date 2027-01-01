
"use strict"
const canAI=()=>!!model||!!capabilities.ai
function plainStory(e){return {title:e.title,date:storyDate(e),org:e.org,award:e.award,role:e.role,level:e.level,type:e.type,description:e.desc,hours:e.hours,tags:e.tags}}
const photoPrompt=`先判断照片方向，按转正后的内容识别。对勾选式证书只取已勾选的课程，不能确定就留空。按正文、落款区分主办方、奖项和活动日期，忽略机构成立时间、广告、印章号码和未填日期。结业证可填写课程、机构、学员角色和简短经历，但不要把表现优异当奖项。普通话水平测试等级证书请合并两行标题，提取右栏的测试机构 org、测试日期 date、证书等级 award、成绩 score、证书编号 number、下方发证日期 issue。忽略水印和印章里的数字，不将证书等级映射为奖项级别。不要输出姓名、身份证号或性别，text 也要剔除。只转写有依据的事项。每条包含 title、number（证书编号）、holder（个人/团队/学院/组织单位）、org、award、date（YYYY-MM-DD，明确到日才填写）、period（只精确到月或春秋季时填写 YYYY-MM、YYYY-春 或 YYYY-秋）、desc、type（${Object.keys(types).join('/')}）、role、level（国家级/省级/市级/校级/院级）、hours（志愿小时数）、end（结束日期）、expires（有效期至）、edu（德育智育体育美育劳育的数组）、text（原文）和 sources（每个字段注明图片编号、用户口述或推断待核）。缺失字段留空。`
async function intelligence(text,pics=[]){
 if(!canAI())throw Error('增强模型暂不可用，可继续使用本机提取。')
 const images=[]
 for(const src of pics)images.push((await resizeImage(src,pics.length>4?850:1280,.78)).src)
 if(!confirm(`本次会将所选文字${images.length?'和 '+images.length+' 张预览图':''}发给${model?'你配置的模型':'站点模型'}处理。确认继续？`))throw Error('已取消')
 let raw
 if(!model)raw=(await apiRequest('assist','POST',{text,images})).result
 else{
 const content=[{type:'text',text},...images.map(url=>({type:'image_url',image_url:{url}}))]
 const r=await fetch(model.endpoint,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+model.token},body:JSON.stringify({model:model.model,messages:[{role:'user',content}]}),signal:AbortSignal.timeout(90000)})
 if(!r.ok)throw Error('模型未返回结果，请检查配置')
 raw=(await r.json()).choices[0].message.content
 }
 try{return JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))}catch{throw Error('模型结果格式有误，请重试或手动录入')}
}
function extractSafe(x){
 const clean={}
 if(typeof x.number==='string'&&/^[a-z0-9-]{4,50}$/i.test(x.number))clean.number=x.number
 if(['个人','团队','学院','组织单位'].includes(x.holder))clean.holder=x.holder
 for(const k of ['title','org','award','desc','role','text'])clean[k]=typeof x[k]==='string'?x[k].slice(0,k==='title'?120:5000):''
 if(x.score!=null||x.issue){
 if(mandarinPaper(x.title)||mandarinPaper(x.text)){
 if(examScore(x.score))clean.score=examScore(x.score)
 if(validExtractionDate(x.issue))clean.issue=x.issue
 }
 }
 if(Array.isArray(x.tags))clean.tags=[...new Set(x.tags.filter(t=>typeof t==='string'&&/^[\u3400-\u9fffA-Za-z0-9-]{1,24}$/.test(t)&&!/\d{7}/.test(t)))].slice(0,8)
 if(Object.hasOwn(types,x.type))clean.type=x.type
 clean.edu=edus.filter(v=>x.edu?.includes?.(v))
 for(const k of ['date','end','expires'])if(validExtractionDate(x[k]))clean[k]=x[k]
 clean.date||=''
 if(!clean.date&&typeof x.period==='string'&&/^(?:19\d\d|20\d\d|2100)-(?:0[1-9]|1[0-2]|春|秋)$/.test(x.period))clean.period=x.period
 if(clean.end&&(!clean.date||clean.end<clean.date))delete clean.end
 if(levels.includes(x.level))clean.level=x.level
 if(+x.hours>0&&+x.hours<=1000)clean.hours=Math.round(+x.hours*10)/10
 clean.sources=Object.fromEntries(Object.keys(clean).filter(k=>k!=='text'&&(k==='hours'||clean[k]?.length)).map(k=>[k,String(x.sources?.[k]||'模型建议 · 待核对').slice(0,100)]))
 return clean
}
const polish=protect(async(d,e,apply)=>{
 if(!e.desc&&!e.title)throw Error('请先输入标题或描述')
 const text=canAI()?(await intelligence('将经历整理为适合综测的正式表述。只用已有信息，不编造成果。返回 {"text":""}。'+JSON.stringify(plainStory(e)))).text:[
 e.date?fmt(e.date)+'，':'',e.role?'以'+e.role+'身份':'','参加',e.org?e.org+'组织的':'',e.title,'。',e.desc,e.award?' 获得'+e.award+'。':''].join('')
 const m=modal(canAI()?'AI 改写预览':'本地格式整理',`<textarea rows="6">${esc(text)}</textarea>`,cancelBtn()+btn('take','使用此版本','','btn primary'))
 $('[data-act=take]',m).onclick=()=>{apply($('textarea',m).value);m.close()}
})
function duplicateOf(e,items=data.events){
 const t=normalized(e.title)
 return items.find(x=>!x.deleted&&x.id!==e.id&&t&&(sameStory(e,x)||e.date&&e.date===x.date&&t.length>=5&&(normalized(x.title).includes(t)||t.includes(normalized(x.title)))))
}
actions.duplicates=()=>showDuplicates()
function showDuplicates(extra=[]){
 const list=data.events.filter(e=>!e.deleted),pairs=list.map((e,i)=>[e,duplicateOf(e,list.slice(0,i))]).filter(x=>x[1])
 for(const [a,b] of extra)if(a&&b&&a.id!==b.id&&!pairs.some(p=>p.includes(a)&&p.includes(b)))pairs.push([a,b])
 const d=modal('可能重复的事项',`<p class="muted">按日期和相近标题${extra.length?'及 AI 建议':''}比对，合并时保留第一条，并补充图片、附件、标签和空字段。</p>${canAI()?btn('semanticCheck','AI 检查不同写法','Sparkles','btn'):''}`+pairs.map(([a,b],i)=>`<div class="bin"><b>${esc(b.title)} · ${esc(a.date)}</b><p>${esc(a.title)}</p>${btn('detail','查看后录入项','','link',a.id)}　${btn('mergePair','合并到第一条','','link',i)}</div>`).join('')+(pairs.length?'':'<p class="empty">未发现重复事项</p>'))
 if(canAI())$('[data-act=semanticCheck]',d).onclick=protect(async()=>{
 const result=await intelligence('只查找确实可能属于同一事项的不同表述。输出{"pairs":[["后录入的id","先录入的id"]]}。'+JSON.stringify(list.map(e=>({id:e.id,date:e.date,title:e.title,org:e.org,award:e.award}))))
 const hits=result.pairs.map(([a,b])=>[list.find(e=>e.id===a),list.find(e=>e.id===b)])
 d.close();showDuplicates(hits)
 })
 actions.mergePair=i=>ask('合并事项','后录入的事项将移到回收站，可以恢复。',()=>{
 const [a,b]=pairs[i];for(const k of ['org','award','level','role','desc','workLink','hours'])if(!b[k])b[k]=a[k]
 for(const k of ['images','tags','edu','files'])b[k]=[...new Set([...(b[k]||[]),...(a[k]||[])])]
 if(a.proofs?.length){
 const merged={images:b.images,files:b.files};preserveMediaKeys(a,merged)
 b.proofs=[...(b.proofs||[]),...merged.proofs.map(p=>({...p,targets:p.targets.filter(id=>id!==b.id)}))]
 }
 for(const owner of data.events)for(const p of owner.proofs||[])if(p.targets.includes(a.id))p.targets=[...new Set(p.targets.map(id=>id===a.id?b.id:id))].filter(id=>id!==owner.id)
 if(!b.certificateChoice&&a.certificateChoice)b.certificateChoice=a.certificateChoice
 a.deleted=Date.now();succeed('已合并')
 },'合并')
}
actions.camera=()=>filePicker('image/*',false,async files=>{
 const e=entry({images:[await fromFile(files[0])],files:files[0].size<=12582912?[await rawFile(files[0])]:[],review:true})
 closeAll();editEntry(null,e)
 $('#eventForm [data-act=ai]').click()
},true)
actions.batch=()=>filePicker('image/jpeg,image/png,image/webp',true,async files=>{
 if(files.length>20)throw Error('每批上限为 20 张图片')
 const d=modal('批量录入',`<p id="status" role="status">正在整理 ${files.length} 张图片…</p><div id="batchList"></div>`,'','large')
 const status=$('#status',d),list=$('#batchList',d),pics=[]
 for(const f of files)pics.push(await fromFile(f,1440))
 if(!d.open)return
 const note='相同组号会合并，标题和日期采用该组第一行。'
 status.textContent=`可在本机提取并分组。${note}`
 list.innerHTML=`<div class="row wrapline">${check('keep','保留原件（每份 ≤12 MB）',true)}${btn('splitAI','提取并分组','Sparkles','btn')}${btn('reviewColumn','按列校对','','link')}${canAI()?btn('remoteSplit','增强分组','','link'):''}</div>${pics.map((s,i)=>{
 const name=files[i].name.replace(/\.[^.]+$/,'')
 return `<div class="batchItem"><img src="${esc(s)}" alt="图片 ${i+1}">${field('batchGroup','组号',i+1,'number','min="1" max="20"')}<div>${field('batchName','标题',name,'text','maxlength="120"')}${field('batchDate','日期','','date')}<small></small></div></div>`
 }).join('')}${btn('saveBatch','预览并确认导入','Check','btn primary')}`
 const rows=$$('.batchItem',list),controls=$$('button,input',list)
 let entries=pics.map(()=>extractSafe({})),readings=[]
 $('[data-act=reviewColumn]',list).onclick=()=>openColumnReview(rows,entries,pics,readings)
 for(const input of $$('input',list))input.oninput=()=>{input.dataset.edited='1'}
 const split=async remote=>{
 controls.forEach(el=>el.disabled=true)
 status.textContent='正在整理图片…'
 try{
 let groups,next,errors=0
 if(remote){
 const result=await intelligence(photoPrompt+'将同一事项的多张图归组。返回 {"groups":[{"ids":[1,2],"title":"", ...}]}，图片编号从 1 开始，每张图只能出现一次。',pics)
 const used=new Set()
 groups=[];next=entries.slice()
 for(const g of result.groups){
 const ids=[]
 for(const n of g.ids){
 const i=n-1
 if(Number.isInteger(i)&&pics[i]&&!used.has(i)){ids.push(i);used.add(i);next[i]=modelFields(g)}
 }
 if(ids.length)groups.push(ids)
 }
 pics.forEach((s,i)=>{if(!used.has(i))groups.push([i])})
 }else{
 const jobs=pics.map((src,i)=>({kind:'image',src,origin:`图片 ${i+1}`}))
 const materials=await readLocalMaterials(jobs,()=>d.open,(n,total)=>{status.textContent=`正在本机识别 ${n} / ${total}，首次加载请稍候…`})
 if(!d.open)return
 readings=materials
 next=materials.map(r=>reconcileReadings([r]).x)
 errors=materials.filter((m,i)=>m.failed||!Object.keys(next[i].sources).length).length
 groups=materialGroups(next)
 }
 if(!d.open)return
 const manual=!!$('[name=batchGroup][data-edited]',list)
 for(const [i,row] of rows.entries()){
 const x=next[i]
 const fill=(key,v)=>{const el=$(`[name=${key}]`,row);if(!el.dataset.edited)el.value=v}
 if(!manual)fill('batchGroup',groups.findIndex(ids=>ids.includes(i))+1)
 fill('batchName',x.title||files[i].name.replace(/\.[^.]+$/,''))
 fill('batchDate',x.date)
 $('small',row).textContent=[x.period,x.org,x.award,x.level,x.hours?`${x.hours} 小时`:'',x.type].filter(Boolean).join(' · ')||(!x.title&&!x.date?'请手动核对':'')
 }
 entries=next
 status.textContent=(errors?`${errors} 张图片需手动核对。`:'')+(manual?'已保留手动组号。':`已分为 ${groups.length} 组。`)+note
 }catch(err){status.textContent=err.message+'。可继续手动整理。'}
 finally{controls.forEach(el=>el.disabled=false)}
 }
 $('[data-act=splitAI]',list).onclick=()=>split(false)
 const enhanced=$('[data-act=remoteSplit]',list)
 if(enhanced)enhanced.onclick=()=>split(true)
 $('[data-act=saveBatch]',list).onclick=protect(async()=>{
 const groups=new Map(),drafts=[]
 for(const [i,r] of rows.entries()){
 const group=Number($('[name=batchGroup]',r).value)
 if(!Number.isInteger(group)||group<1||group>20)throw Error('请填写 1 到 20 之间的整数作为组号')
 if(!groups.has(group))groups.set(group,[])
 groups.get(group).push(i)
 }
 for(const ids of groups.values()){
 const first=rows[ids[0]],{text,...v}=mergeSuggestions(ids.map(i=>entries[i]))
 const title=$('[name=batchName]',first).value,date=$('[name=batchDate]',first).value
 if(title!==v.title)delete v.sources.title
 if(date!==v.date)delete v.sources.date
 if(date){delete v.period;delete v.sources.period}
 const extra=[]
 if(v.number){extra.push(['证书编号',v.number]);v.sources['证书编号']=v.sources.number;delete v.sources.number;delete v.number}
 if(v.score){extra.push(['测试成绩',v.score]);delete v.score}
 const dates=dateOptions(text)
 if(v.issue&&!dates.some(o=>o.label==='发证日'))dates.push({label:'发证日',value:v.issue})
 delete v.issue
 const item=entry({...v,extra,transcript:text,title,date,dateLabels:dates,files:[],review:true})
 for(const i of ids){
 item.images.push(pics[i])
 if($('[name=keep]',list).checked)item.files.push(await rawFile(files[i]))
 }
 drafts.push(item)
 }
 confirmImport(drafts,d)
 })
})
function rankJob(text,list){
 const parts=normalized(text),tokens=new Set(parts.match(/[a-z0-9]+/g)||[])
 for(let i=0;i<parts.length-1;i++)if(/[\u4e00-\u9fa5]{2}/.test(parts.slice(i,i+2)))tokens.add(parts.slice(i,i+2))
 return list.map(e=>{const entries=normalized(Object.values(plainStory(e)).join(' '));return {id:e.id,reason:[...tokens].filter(t=>entries.includes(t)).join('、')}}).filter(e=>e.reason).sort((a,b)=>b.reason.length-a.reason.length)
}
function localSearch(q,list){
 const year=gradeNames.findIndex((x,i)=>i>0&&q.includes(x))
 const level=levels.findIndex(l=>q.includes(l))
 const type=Object.keys(types).find(t=>q.includes(t.slice(0,2)))
 let remain=q.replace(/大[一二三四]|以上|国家级|省级|校级|市级|院级|所有|帮我|找出|相关|关于|记录|经历|事项|的|[，。 ]/g,'')
 const tags=['志愿','竞赛','获奖','奖项','学生工作','社会实践','科研','运动','社团','体育','奖学金','实习'].filter(k=>q.includes(k))
 return list.filter(e=>{
 const fields=Object.values(plainStory(e)).join(' ')
 return (year<0||grade(e)===year)&&(!type||e.type===type)&&(level<0||levels.indexOf(e.level)>=0&&(q.includes('以上')?levels.indexOf(e.level)<=level:levels.indexOf(e.level)===level))&&(tags.length?tags.every(t=>['获奖','奖项'].includes(t)?!!e.award:fields.includes(t)):!remain||fields.includes(remain))
 })
}
actions.job=()=>actionForm('岗位匹配','<textarea name="job" rows="6" required placeholder="粘贴岗位描述和要求"></textarea>',async({job},d)=>{
 const list=filtered().filter(achieved)
 const hits=canAI()?(await intelligence(`根据岗位要求推荐已有经历，理由引用经历中的具体信息。返回 {"items":[{"id":"","reason":""}]}。${job}\n${JSON.stringify(list.map(e=>({id:e.id,...plainStory(e)})))}`)).items:rankJob(job,list)
 d.close();modal('推荐经历',hits.filter(h=>list.some(e=>e.id===h.id)).slice(0,10).map(h=>`<div class="bin">${btn('detail',esc(getEvent(h.id).title),'','link',h.id)}<p>${esc(h.reason)}</p></div>`).join('')||'当前筛选结果中没有明显匹配项。')
},'从当前结果匹配')
actions.summaryAI=()=>{
 const list=filtered().filter(achieved),terms=[...groupBy(list.filter(e=>storyStart(e)),e=>term(storyStart(e),data.start))]
 if(!terms.length)return notify('请先添加有日期的事项')
 const titles=terms.map(([t])=>yearLabel(+t.split('-')[0])+' 第'+t.slice(-1)+'学期')
 actionForm('学期总结',selectField('term','选择学期',titles,titles.at(-1)),async(v,d)=>{
 const items=terms[titles.indexOf(v.term)][1],st=statsFor(items)
 const summary=canAI()?(await intelligence(`只基于这些材料，按学习、实践、收获写第一人称总结，返回 {"text":""}。`+JSON.stringify(items.map(plainStory)))).text:`${v.term}，我共记录了 ${items.length} 项经历，获得 ${st.awards} 项奖励，累计志愿服务 ${st.hours} 小时。\n`+items.map(e=>`${e.date}，我参加了${e.title}${e.award?'，获得'+e.award:''}。${e.desc}`).join('\n')
 d.close()
 const out=modal(v.term+'总结',`<textarea rows="13">${esc(summary)}</textarea>`,btn('downloadSummary','下载总结','Download','btn primary'))
 $('[data-act=downloadSummary]',out).onclick=()=>download(new Blob([$('textarea',out).value]),v.term+'总结.txt')
 },'生成总结')
}


function suggestedSkills(list){
 const map={'项目管理':/项目经理|负责人|项目管理|统筹|执行计划|进度管理/,'团队协作':/小组|协作|团队|队长|组长|队员/,'活动策划':/策划|承办|组织活动|活动方案|主办/,'沟通表达':/演讲|辩论|答辩|主持|宣讲|讲解|沟通|采访/,'公益服务':/志愿|支教|公益/,'研究分析':/科研|研究|论文|实验|调研|问卷/,'数据分析':/数据|统计|建模|SQL|Excel/i,'编程开发':/编程|程序设计|软件|开发|Python|Java|算法/i,'视觉设计':/绘画|美术|海报|插画|设计|剪辑|摄影/,'写作编辑':/写作|编辑|推文|新闻稿|征文/,'外语应用':/英语|翻译|外语|雅思|托福/}
 return Object.entries(map).flatMap(([skill,re])=>{
 const ids=list.filter(e=>re.test(Object.values(plainStory(e)).join(' '))).map(e=>e.id)
 return ids.length?[{skill,ids}]:[]
 })
}
actions.skills=()=>{
 const list=filtered().filter(e=>!e.sample&&achieved(e))
 if(!list.length)return notify('当前筛选结果中没有正式经历')
 const d=modal('能力与对应经历',`<p>从当前 ${list.length} 条经历中提取，点击经历可核对原文。仅作为整理材料的建议。</p><div class="row wrapline">${canAI()?btn('modelSkills','使用 AI 重新归纳','Sparkles','btn'):''}${btn('saveSkills','下载能力清单','Download','btn')}</div><div id="abilities"></div>`)
 function display(arr){
 const items=arr.map(s=>({skill:String(s.skill||'').slice(0,60),events:list.filter(e=>s.ids?.includes(e.id))})).filter(s=>s.events.length&&s.skill)
 $('#abilities',d).innerHTML=items.map(s=>`<section class="bin"><h3>${esc(s.skill)} · ${s.events.length} 条</h3>${s.events.map(e=>`<p>${btn('detail',esc(e.title),'','link',e.id)}　${esc(e.role)} ${esc(e.award)}</p>`).join('')}</section>`).join('')||'<p class="muted">暂无匹配，可以为经历补充角色或工作内容。</p>'
 const b=$('[data-act=saveSkills]',d);b.disabled=!items.length
 b.onclick=()=>download(new Blob([items.map(s=>s.skill+'\n'+s.events.map(e=>[e.date,e.title,e.role,e.award].filter(Boolean).join('　')).join('\n')).join('\n\n')]),'能力与经历清单.txt')
 }
 display(suggestedSkills(list))
 if(canAI())$('[data-act=modelSkills]',d).onclick=protect(async()=>display((await intelligence('根据实际工作和角色提取能力及支撑经历编号。不要虚构，返回 {"skills":[{"skill":"","ids":[]}]}。'+JSON.stringify(list.map(e=>({id:e.id,...plainStory(e)}))))).skills))
}
