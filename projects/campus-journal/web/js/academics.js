
"use strict"
const rounded=n=>Math.round(n*100)/100
const realEntries=()=>data.events.filter(e=>!e.deleted&&!e.sample&&e.area==='normal'&&achieved(e))
const defaultRules=()=>[{type:'志愿服务',points:.1,hour:true,cap:5},{type:'学科竞赛',keyword:'国家级',points:5,cap:10},{type:'学科竞赛',keyword:'省级',points:3,cap:10}]
const academicYears=()=>[...new Set([...Array.from({length:Math.max(4,Number(data.appearance?.years)||4)},(_,i)=>Number(data.profile.year)+i),...realEntries().map(e=>academic(storyStart(e),data.start)),academic(today(),data.start)])].filter(Boolean).sort()
const yearNow=()=>academic(today(),data.start)
function estimate(list,rules,unique=true){
 const grouped=new Map(),rows=[],best=new Map()
 for(const r of rules){
 if(!grouped.has(r.type))grouped.set(r.type,{raw:0,total:0,cap:0})
 const g=grouped.get(r.type)
 if(+r.cap>0)g.cap=g.cap?Math.min(g.cap,+r.cap):+r.cap
 }
 for(const e of list){
 if(!achieved(e)||e.review||e.deleted||e.sample||e.area!=='normal')continue
 const hay=normalized([e.title,e.org,e.level,e.award,e.role,...e.tags].join(' '))
 const weight=r=>rounded(Number(r.points)*(r.hour?Number(e.hours||0):1))
 const rule=rules.filter(r=>r.type===e.type&&(!r.keyword||r.keyword.split(/[|、]/).some(v=>v.trim()&&hay.includes(normalized(v))))).sort((a,b)=>weight(b)-weight(a))[0]
 const manual=e.extra?.find(([k])=>['项目编号','项目名称'].includes(k))?.[1]
 const key=academic(storyStart(e),data.start)+'/'+(normalized(manual)||normalized(e.title).replace(/(国家级|全国|省级|市级|院级|校级|[一二三特]等奖|金奖|银奖|铜奖)/g,'')||e.id)
 const item={e,rule,raw:rule?weight(rule):0,score:0}
 if(!best.has(key)||best.get(key).raw<item.raw)best.set(key,item)
 rows.push({...item,key,ref:item})
 }
 for(const row of rows){
 const g=grouped.get(row.e.type)
 if(!row.rule)row.reason='无匹配规则'
 else if(unique&&best.get(row.key)!==row.ref)row.reason='同项目取最高分'
 else{
 row.score=g.cap?Math.min(rounded(g.cap-g.total),row.raw):row.raw
 g.raw=rounded(g.raw+row.raw);g.total=rounded(g.total+row.score)
 row.reason=(row.rule.keyword||row.e.type)+(row.rule.hour?` · ${row.e.hours||0} 小时 × ${row.rule.points}`:'')+(row.score<row.raw?` · 封顶前 ${row.raw} 分`:'')
 }
 }
 return {rows,grouped,total:rounded([...grouped.values()].reduce((s,g)=>s+g.total,0))}
}
function ruleLine(r={}){
 return `<div class="ruleRow">${selectField('kind','类别',Object.keys(types),r.type)}${field('keyword','含关键词（选填）',r.keyword||'')}${field('points','分值',r.points??1,'number','min="0" max="10000" step="any" required')}${selectField('unit','计分方式',['每条','每小时'],r.hour?'每小时':'每条')}${field('cap','类别上限',r.cap||'','number','min="0" step="any"')}${smallBtn('removeRow','X','移除')}</div>`
}
const parsePolicy=src=>src.normalize('NFKC').split(/[\n。；;]/).flatMap(line=>{
 const type=Object.keys(types).find(t=>line.includes(t))||(/志愿|公益/.test(line)?'志愿服务':/竞赛|比赛|大赛/.test(line)?'学科竞赛':'其他')
 const points=line.match(/(?:加|计|得|奖励)?\s*(\d+(?:\.\d+)?)\s*分/)
 if(!points)return []
 const cap=Number(line.match(/(?:封顶|上限|最多|最高|不超过)\D{0,5}(\d+(\.\d+)?)/)?.[1]||0)
 return [{type,points:+points[1],cap,hour:/每[一1]?小时/.test(line),keyword:levels.slice(0,-1).find(t=>line.includes(t))||''}]
})
async function plainFile(file){
 if(!file)return ''
 const ab=await fileDocument(file)
 if(/\.(txt|csv)$/i.test(file.name))return new TextDecoder().decode(ab)
 return (await (/\.pdf$/i.test(file.name)?pdfLines(ab):officeLines(ab,/\.docx$/i.test(file.name)))).map(x=>x.value).join('\n')
}
const scoreTitle=yr=>yearLabel(+yr)+' · 综测估算'
function scoreEditor(year=yearNow()){
 const settings=data.scoring?.[year]||{rules:defaultRules(),unique:true},labels=academicYears().map(yearLabel)
 const d=actionForm('综测计算',`<div class="form">${selectField('schoolYear','学年',labels,yearLabel(year))}${field('policy','适用学校 / 方案',settings.name||data.profile.school||'我的方案')}</div>
 <p class="muted">${data.scoring?.[year]?'可修改已保存的方案。':'以下为示例规则，请按学校政策调整。'} 仅计算本学年已核对的正式记录。同类上限取最小非零值，留空不限。每条取最高匹配分，多个关键词用 | 隔开。</p>
 <details><summary>从学校文件提取规则</summary><input type="file" accept=".txt,.pdf,.docx,.xlsx" id="ruleFile"><textarea rows="5" placeholder="每行一条，例如 志愿服务每小时加0.1分，上限5分"></textarea><div class="row wrapline">${btn('parseRule','按行提取','','btn')}${canAI()?btn('aiRules','AI 提取','Sparkles','btn'):''}<span>提取后替换下方草稿，核对后保存</span></div></details>
 <div id="ruleList">${settings.rules.map(ruleLine).join('')}</div>
 <div class="row wrapline">${btn('addRule','增加规则','Plus','btn')}${check('unique','同一项目只取最高分',settings.unique)}</div>
 <small>默认按标题去除级别和奖次后合并。不同名称的同一项目，可在经历自定义字段中填入相同的“项目编号”。</small><div id="estimate"></div>`,(v)=>{
 data.scoring??={};data.scoring[year]={name:v.policy,rules:readRules(),unique:!!v.unique};succeed('已保存 '+scoreTitle(year))
 },'保存本学年方案','large')
 const f=$('form',d),root=$('#ruleList',d)
 const readRules=()=>$$('.ruleRow',d).map(r=>{const item=k=>$(`[name=${k}]`,r).value;return {type:item('kind'),points:+item('points'),cap:+item('cap'),hour:item('unit')==='每小时',keyword:item('keyword').trim()}})
 const preview=()=>{
 const result=estimate(realEntries().filter(e=>academic(storyStart(e),data.start)===year).sort(sorted),readRules(),f.elements.unique.checked)
 $('#estimate',d).innerHTML=`<h3>预计 ${result.total} 分 · ${result.rows.length} 条已核对经历</h3><div class="row wrapline">${[...result.grouped].map(([name,g])=>`<span class="statusTag">${esc(name)} ${g.total}${g.cap?` / ${g.cap}${g.total>=g.cap?' · 已封顶':''}`:''}</span>`).join('')}</div>`+result.rows.map(r=>`<div class="bin"><b>+${r.score}　${esc(r.e.title)}</b><br>${esc(r.reason)}</div>`).join('')
 }
 f.elements.schoolYear.onchange=()=>{const y=academicYears()[f.elements.schoolYear.selectedIndex];if(confirm('切换学年将丢弃尚未保存的修改，继续吗？')){d.close();scoreEditor(y)}else f.elements.schoolYear.value=yearLabel(year)}
 f.oninput=preview
 $('#ruleFile',d).onchange=protect(async ev=>{$('textarea',d).value=await plainFile(ev.target.files[0])})
 for(const b of $$('[data-act=parseRule],[data-act=aiRules]',d))b.onclick=protect(async()=>{
 const src=$('textarea',d).value.trim()
 if(!src)throw Error('请粘贴政策文字或选择含文本的文件')
 const rules=b.dataset.act==='aiRules'?(await intelligence(`提取综测政策为 JSON {"rules":[{"type":"${Object.keys(types).join('/')}中选一项","keyword":"匹配词","points":1,"cap":0,"hour":false}]}。cap为类别封顶，0不限。${src.slice(0,15000)}`)).rules:parsePolicy(src)
 if(!Array.isArray(rules)||!rules.length)throw Error('未提取到计分规则，请手动添加')
 root.innerHTML=rules.slice(0,100).map(ruleLine).join('');preview()
 })
 $('[data-act=addRule]',d).onclick=()=>{root.insertAdjacentHTML('beforeend',ruleLine());preview()}
 root.onclick=ev=>{const b=ev.target.closest('[data-act=removeRow]');if(b){b.closest('.ruleRow').remove();preview()}}
 preview()
}
function courseStats(rows){
 const sum=rows.reduce((a,r)=>a+Number(r.credits),0)
 return {sum:rounded(sum),gpa:sum?rounded(rows.reduce((a,r)=>a+r.credits*r.gp,0)/sum):0}
}
function parseCourses(src){
 let heading
 return src.normalize('NFKC').split(/\r?\n/).flatMap(line=>{
 const a=line.trim().split(/[\t,，;]+|\s{2,}/).map(s=>s.trim())
 if(a.length===1)a.splice(0,1,...line.trim().split(/\s+/))
 if(a.some(t=>/^学分$/.test(t))){heading=[/课程名|^课程$|科目/,/^学分$/, /^(课程)?成绩$|分数/,/绩点|GPA/i].map(re=>a.findIndex(t=>re.test(t)));return []}
 const [name,c,score,gp]=(heading||[0,1,2,3]).map(i=>a[i])
 if(!name||!(+c>0))return []
 return [{name,credits:+c,mark:score||'',gp:gp??(score&&Number.isFinite(+score)?rounded(+score>=60?Math.min(4,(+score-50)/10):0):'')}]
 })
}
function courseLine(r={}){
 return `<div class="courseRow">${field('subject','课程名称',r.name,'text','required')}${field('credits','学分',r.credits,'number','min="0.01" max="100" step="any" required')}${field('mark','成绩',r.mark)}${field('gp','绩点',r.gp,'number','min="0" max="10" step="any" required')}${smallBtn('removeCourse','X','移除此课程')}</div>`
}
function courseEditor(year=yearNow()){
 const rows=data.courses?.[year]||[]
 const d=actionForm('成绩与学分',`${selectField('whichYear','导入学年',academicYears().map(yearLabel),yearLabel(year))}
 <input type="file" accept=".xlsx,.csv,.txt" id="gradesFile"><textarea placeholder="课程名称、学分、成绩、绩点，按此顺序用逗号或 Tab 分隔。也支持带表头的成绩单。" rows="3"></textarea>
 <small>缺少绩点时，百分制低于 60 记 0，其余按（成绩 − 50）÷ 10、最高 4.0 估算。请按学校标准核对绩点。不计入绩点的课程可移出。</small>
 <div>${btn('readCourses','追加到预览','ListPlus','btn')}${btn('newCourse','手动添加','Plus','link')}</div>
 <div class="statusTag" id="courseTotal"></div><div id="courseRows">${rows.map(courseLine).join('')}</div>`,()=>{
 data.courses??={};data.courses[year]=readCourses();succeed('本学年课程已保存')
 },'核对并保存','large')
 const root=$('#courseRows',d),select=$('select',d),src=$('textarea',d)
 const readCourses=()=>$$('.courseRow',root).map(r=>{const [name,credits,mark,gp]=$$('input',r).map(i=>i.value);return {name,credits:+credits,mark,gp:+gp}})
 const preview=()=>{const rows=readCourses(),s=courseStats(rows);$('#courseTotal').textContent=`${rows.length} 门课 · ${s.sum} 学分 · 加权绩点 ${s.gpa}`}
 select.onchange=()=>{const y=academicYears()[select.selectedIndex];if(confirm('切换学年将丢弃未保存的修改，继续吗？')){d.close();courseEditor(y)}else select.value=yearLabel(year)}
 $('#gradesFile',d).onchange=protect(async ev=>{src.value=await plainFile(ev.target.files[0])})
 $('[data-act=readCourses]',d).onclick=protect(()=>{
 const a=parseCourses(src.value);if(!a.length)throw Error('未识别到课程，请检查列顺序及学分')
 root.insertAdjacentHTML('beforeend',a.map(courseLine).join(''));src.value='';preview()
 })
 $('[data-act=newCourse]',d).onclick=()=>{root.insertAdjacentHTML('beforeend',courseLine());preview()}
 root.onclick=ev=>{if(ev.target.closest('[data-act=removeCourse]')){ev.target.closest('.courseRow').remove();preview()}}
 root.oninput=preview;preview()
}
function compareBody(){
 return `<div class="comparison"><table><thead><tr>${['学年','经历','奖项','志愿时长','学分','绩点','综测估分'].map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>`+academicYears().map(y=>{
 const a=realEntries().filter(e=>academic(storyStart(e),data.start)===y),s=statsFor(a),r=data.scoring?.[y],courses=data.courses?.[y],c=courseStats(courses||[])
 return '<tr>'+[yearLabel(y),s.total,s.awards,s.hours+' h',courses?c.sum:'—',courses?c.gpa:'—',r?estimate(a,r.rules,r.unique).total:'—'].map(x=>`<td>${esc(x)}</td>`).join('')+'</tr>'
 }).join('')+'</tbody></table></div><p class="muted">统计全部正式经历，综测仅含已核对事项。横线表示还没有设置方案或课程。</p>'
}
Object.assign(actions,{scores:()=>scoreEditor(),courses:()=>courseEditor(),compare:()=>modal('学年对比',compareBody(),'','large'),hourGoal:()=>actionForm('在校志愿目标',field('hours','目标时长（小时）',data.hourGoal||40,'number','required min="0.1" step="any"'),v=>{data.hourGoal=+v.hours;succeed()})})
