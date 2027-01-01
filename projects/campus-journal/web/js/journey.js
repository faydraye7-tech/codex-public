"use strict"
const jobTypes=['到岗','远程','半天假','请假','法定假日','休息']
function attendanceTotals(rows,week){
 const days=rows.reduce((n,r)=>n+([1,1,.5,0,0,0][jobTypes.indexOf(r.kind)]||0),0)
 return {days,weeks:+(days/week).toFixed(2),label:`出勤 ${days} 天 · ${+(days/week).toFixed(2)} 周（每周 ${week} 天）`}
}
function jobCalendar(start,end,defaultKind){
 const rows=[]
 if(!start||!end||end<start)throw Error('请先填写有效的起止日期')
 for(let d=start;d<=end;d=shift(d,1)){
 if(rows.length>=730)throw Error('单次最多生成 730 天，请分段添加')
 rows.push({date:d,kind:[0,6].includes(days(d).getDay())?'休息':defaultKind})
 }
 return rows
}
function editAttendance(e,receive){
 let rows=(e.attendance||[]).map(r=>({...r}))
 const d=modal('实习出勤',`<div class="stack"><div class="form">${field('from','起始日',e.date,'date')}${field('until','截止日',e.end||today(),'date')}${selectField('mode','工作日默认安排',jobTypes.slice(0,2),jobTypes[0])}${field('per','每周工作日',e.daysPerWeek||5,'number','min="1" max="7"')}</div>
 <p class="muted">默认周末休息，法定假日和调休请按实际修改。半天假计 0.5 天，远程计 1 天。只补充未登记的日期。</p>
 ${btn('addDays','补齐日期','Plus','btn')}<strong id="hoursTotal"></strong><div id="workDays"></div></div>`,cancelBtn()+btn('takeDays','应用到经历','','btn primary'))
 const per=()=>Number($('[name=per]',d).value)
 const update=()=>$('#hoursTotal',d).textContent=per()>0?attendanceTotals(rows,per()).label:'请填写每周工作日'
 const draw=()=>{
 $('#workDays',d).innerHTML=rows.map(r=>`<div class="row workDay"><span class="spacer">${esc(r.date)} 周${'日一二三四五六'[days(r.date).getDay()]}</span><select aria-label="${esc(r.date)} 出勤">${opts(jobTypes,r.kind)}</select>${smallBtn('dropDay','X','移除')}</div>`).join('')
 $$('.workDay',d).forEach((el,i)=>{
 $('select',el).onchange=ev=>{rows[i].kind=ev.target.value;update()}
 $('button',el).onclick=()=>{rows.splice(i,1);draw()}
 })
 update()
 }
 $('[name=per]',d).oninput=update;draw()
 $('[data-act=addDays]',d).onclick=protect(()=>{
 const extra=jobCalendar($('[name=from]',d).value,$('[name=until]',d).value,$('[name=mode]',d).value)
 const seen=new Set(rows.map(x=>x.date))
 rows.push(...extra.filter(x=>!seen.has(x.date)));rows.sort((a,b)=>a.date.localeCompare(b.date));draw()
 })
 $('[data-act=takeDays]',d).onclick=()=>{
 if(!Number.isInteger(per())||per()<1||per()>7)return showError('每周工作日须为 1 至 7 天',d)
 receive(rows,per());d.close()
 }
}
function mountJourney(e,d,stash,collect){
 const f=$('#eventForm',d),a=f.elements
 const before=$('[name=date]',f).closest('label')
 const block=document.createElement('div');block.className='wide whenLine'
 let exam=mandarinPaper(e.title)||mandarinPaper(e.transcript)
 const precision=e.period?.endsWith('春')||e.period?.endsWith('秋')?'学期':e.period?'月份':'具体日期'
 const base=storyStart(e)||today()
 block.innerHTML=`${selectField('precision','日期精度',['具体日期','月份','学期'],precision)}${selectField('statusValue','参与状态',['已参加','计划中','已取消'],e.stageStatus||'已参加')}
 ${field('roughMonth','发生月份',base.slice(0,7),'month','min="1900-01" max="2100-12"')}${field('roughYear','学期所在年份',base.slice(0,4),'number','min="1900" max="2100"')}${selectField('season','学期',['春季','秋季'],e.period?.endsWith('春')?'春季':'秋季')}`
 before.before(block)
 a.end.parentElement.insertAdjacentHTML('afterend',`<div class="wide openEnded">${check('ongoing','持续至今',e.ongoing)}</div>`)
 const sync=()=>{
 const exact=a.precision.value==='具体日期',on=exact&&a.ongoing.checked
 for(const key of ['issue','score']){
 a[key].parentElement.hidden=!exam;a[key].disabled=!exam
 }
 a.date.parentElement.firstChild.textContent=exam?'测试日期 *':'开始日期 *'
 a.award.parentElement.firstChild.textContent=exam?'证书等级':'奖项'
 a.award.placeholder=exam?'如二级乙等':'如一等奖'
 a.org.parentElement.firstChild.textContent=exam?'测试机构':'主办方'
 for(const [el,show] of [[a.date,exact],[a.end,exact&&!on&&(!exam||!!a.end.value)],[a.roughMonth,a.precision.value==='月份'],[a.roughYear,a.precision.value==='学期'],[a.season,a.precision.value==='学期']]){
 el.parentElement.hidden=!show;el.disabled=!show;el.required=show&&el!==a.end
 }
 a.ongoing.closest('div').hidden=!exact||exam&&!on;a.natural.closest('div').hidden=!exact||exam
 if(a.repeat){a.repeat.parentElement.hidden=!exact||on;a.repeat.disabled=!exact||on;if(!exact||on)a.repeat.value=1}
 }
 a.precision.onchange=a.ongoing.onchange=()=>{sync();stash()}
 sync()
 const section=document.createElement('div');section.className='wide journey stack'
 const suggest=k=>`<datalist id="suggest${k}">${[...new Set(data.events.filter(it=>!it.deleted).map(it=>it[k]).filter(Boolean))].map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist>`
 const group=(k,t,v)=>field(k,t,e[k]||'','text',`maxlength="100" list="suggest${k}" placeholder="${v}"`)+suggest(k)
 const identity=e.identity||historyIdentity(data.profile)
 section.innerHTML=`<details ${e.project||e.series?'open':''}><summary>项目阶段与历届比赛</summary>
 <div class="form">${group('project','项目名称','同名项目串联进度')}${field('phase','阶段',e.phase||'','text','placeholder="立项 / 中期 / 结项" list="phaseList"')}<datalist id="phaseList">${opts(['立项','中期','结项','获奖'])}</datalist>
 ${group('series','赛事系列','各届使用同一名称')}${field('edition','届次',e.edition||'','text','placeholder="如 第十二届"')}
 ${field('topic','题目或赛题',e.topic)}${field('growth','本届改进',e.growth)}</div></details>
 <details ${e.holder?'open':''}><summary>获奖对象</summary>${selectField('holder','授予对象',holderTypes,e.holder||'待确认')}</details>
 <details ${e.roles?.length?'open':''}><summary>分段任职与职责</summary><div class="stack roleList"></div>${btn('appendRole','添加任职阶段','Plus','link')}</details>
 <details><summary>当时的院系与班级</summary><div class="form">${['college','major','className'].map(k=>field('past_'+k,fields[k],identity[k],k==='className'&&!sensitive?'password':'text','maxlength="60"')).join('')}</div></details>
 <details ${e.attendance?.length?'open':''}><summary>实习出勤</summary><div class="row wrapline"><span class="spacer muted" id="jobSummary"></span>${btn('attendance','登记出勤','','link')}</div></details>`
 $('#moreEntry',f).before(section)
 let attendance=e.attendance||[],daysPerWeek=e.daysPerWeek||5
 const showWork=()=>$('#jobSummary',section).textContent=attendance.length?attendanceTotals(attendance,daysPerWeek).label:'按实际出勤折算周数'
 showWork()
 $('[data-act=attendance]',section).onclick=()=>editAttendance(collect(),(rows,per)=>{attendance=rows;daysPerWeek=per;showWork();stash()})
 const role=r=>{
 const box=document.createElement('div');box.className='form rolePart'
 box.innerHTML=`${field('post','职位',r.post)}${field('duties','职责',r.duties)}${field('since','开始',r.since,'date')}${field('until','结束（留空为至今）',r.until,'date')}${btn('dropRole','删除此阶段','','link danger')}`
 $('button',box).onclick=()=>{box.remove();stash()};$('.roleList',section).append(box)
 }
 for(const r of e.roles||[])role(r)
 $('[data-act=appendRole]',section).onclick=()=>role({})
 const secondary=document.createElement('details');secondary.className='wide optionalFields'
 secondary.innerHTML='<summary>更多字段</summary><div class="form"></div>'
 const labels=['award','score','level','hours','role'].map(k=>a[k].parentElement)
 const slot=document.createElement('div');slot.hidden=true;labels[0].before(slot);labels.at(-1).after(secondary)
 function layout(){
 const type=a.type.value,vol=type==='志愿服务',prize=['学科竞赛','荣誉证书','文体活动'].includes(type)
 const keys=exam?['award','score','role']:vol?['hours','role']:prize?['award','level','role']:type==='其他'?['award','level','hours','role']:['role']
 for(const label of labels){
 const el=$('input,select',label)
 if(keys.includes(el.name)||el.value||el.name==='score')slot.before(label)
 else $('div',secondary).append(label)
 }
 if(exam){
 a.type.parentElement.after(a.role.parentElement)
 a.org.parentElement.classList.add('wide')
 }
 secondary.hidden=!$('div',secondary).children.length
 }
 a.type.addEventListener('change',layout);a.tpl.addEventListener('change',layout);layout()
 return {
 refresh(x){
 if(!exam&&(mandarinPaper(x.text)||mandarinPaper(x.title)||x.score||x.issue)){exam=true;sync()}
 if(x.holder){a.holder.value=x.holder;a.holder.closest('details').open=true}
 if(x.period){
 const [year,value]=x.period.split('-')
 a.precision.value=/[春秋]/.test(value)?'学期':'月份'
 if(a.precision.value==='学期'){a.roughYear.value=year;a.season.value=value+'季'}
 else a.roughMonth.value=x.period
 a.precision.classList.add('inferred');sync()
 }
 if(x.date){a.precision.value='具体日期';if(x.end)a.ongoing.checked=false;sync()}
 layout()
 },
 collect(next){
 next.holder=a.holder.value==='待确认'?'':a.holder.value
 next.stageStatus=a.statusValue.value
 next.period=a.precision.value==='月份'?a.roughMonth.value:a.precision.value==='学期'?a.roughYear.value+'-'+a.season.value[0]:''
 next.ongoing=!next.period&&a.ongoing.checked
 if(next.period)next.date=''
 if(next.period||next.ongoing)next.end=''
 for(const k of ['project','phase','series','edition','topic','growth'])next[k]=a[k].value.trim()
 next.roles=$$('.rolePart',section).map(box=>Object.fromEntries($$('input',box).map(el=>[el.name,el.value.trim()]))).filter(r=>Object.values(r).some(Boolean)).sort((a,b)=>a.since.localeCompare(b.since))
 next.identity=Object.fromEntries(['college','major','className'].map(k=>[k,a['past_'+k].value.trim()]))
 next.attendance=attendance;next.daysPerWeek=daysPerWeek
 return next
 }
 }
}
function journeyDetails(e){
 const roleList=(e.roles||[]).map(r=>`<p><b>${esc(r.post)}</b>　${esc(r.since)} 至 ${esc(r.until||'今')}<br>${esc(r.duties)}</p>`).join('')
 const cohort=k=>data.events.filter(it=>!it.deleted&&normalized(it[k])===normalized(e[k])).sort(sorted)
 const links=(k,title,fields)=>{
 if(!e[k])return ''
 const list=cohort(k)
 return `<details open class="related"><summary>${title} · ${esc(e[k])}</summary>${list.map(it=>`<div class="bin ${it.id===e.id?'here':''}">${it.id===e.id?`<b>${esc(it.title)}</b>`:btn('detail',esc(it.title),'','link',it.id)}
 <small>${esc(storyDate(it))} ${!achieved(it)?esc(it.stageStatus):''}</small>
 <div>${fields.map(([key,name])=>it[key]?`<span>${name}　${esc(it[key])}</span>`:'').join('')}</div></div>`).join('')}</details>`
 }
 return `${!achieved(e)?`<div class="row wrapline">${btn('attended','转为已参加','Check','btn',e.id)}<small class="muted">未参加的活动不计入成果</small></div>`:''}
 ${e.dateLabels?.length>1?`<details><summary>材料中的日期</summary>${e.dateLabels.map(o=>esc(o.label)+' · '+esc(o.value)).join('<br>')}</details>`:''}
 ${e.identity?`<p class="muted">${esc([e.identity.college,e.identity.major,sensitive?e.identity.className:''].filter(Boolean).join(' · '))}</p>`:''}
 ${e.attendance?.length?`<details><summary>实习 · ${attendanceTotals(e.attendance,e.daysPerWeek).label}</summary>${jobTypes.map(t=>t+' '+e.attendance.filter(r=>r.kind===t).length+' 天').join(' · ')}</details>`:''}
 ${roleList?`<details open><summary>任职轨迹</summary>${roleList}</details>`:''}
 ${links('project','项目进度',[['phase','阶段'],['role','职责'],['award','结果']])}
 ${links('series','历届对照',[['edition','届次'],['topic','赛题'],['role','身份'],['award','成绩'],['growth','改进']])}`
}
actions.attended=id=>{
 const item=getEvent(id)
 ask('确认已参加','该经历将纳入统计，请先核对活动日期与实际参与情况。',()=>{
 const next={...item,stageStatus:'已参加'};recordHistory(item,next);Object.assign(item,next);succeed('已计入实际经历')
 },'确认参加')
}
function showSaved(next,message){
 const visible=filtered().some(it=>it.id===next.id)
 if(visible&&ui.page==='stories'&&!ui.folds.length&&ui.view!=='calendar'){
 render()
 requestAnimationFrame(()=>{const row=$(`[data-eid="${next.id}"]`);if(row){row.scrollIntoView({block:'center',behavior:'smooth'});row.classList.add('flash')}})
 notify(message);return
 }
 render()
 const why=next.area==='pending'?'回头补':next.area==='archive'?'归档区':gradeNames[grade(next)]||storyDate(next)||'全部年级'
 const id=next.id
 actions.findSaved=()=>{const item=getEvent(id);if(item&&!item.deleted)reveal(item)}
 notify(visible?message:`已保存至${why}，当前筛选未显示`,['findSaved','查看'],6500)
}
function weekStart(first,week,breaks){
 let n=0
 for(let i=1;i<=64;i++)if(!breaks.includes(i)&&++n===week)return shift(first,(i-1)*7)
 return ''
}
actions.teachingWeek=()=>{
 const grades=Array.from({length:Math.max(4,+data.appearance?.years||4)},(_,i)=>gradeNames[i+1]||`第 ${i+1} 年`)
 const terms=grades.flatMap(g=>[g+'上学期',g+'下学期'])
 const box=actionForm('按教学周查找',`${selectField('termName','学期',terms,ui.week?.term||terms[Math.max(0,(currentGrade()-1)*2)])}
 ${field('first','教学第一周起始日','','date','required')}${field('breaks','停课的自然周（可选）','','text','placeholder="例如 5、6，整周停课时顺延"')}
 ${field('week','教学周次',ui.week?.n||1,'number','required min="1" max="52"')}<p class="muted" id="weekPreview"></p>`,v=>{
 const result=compute()
 if(!result.start)throw Error('请检查开学日期和周次')
 ;(data.teaching??={})[v.termName]={first:v.first,breaks:v.breaks}
 ui.week=result;ui.year=0;ui.month='';ui.cal=result.start.slice(0,7);ui.f.year=[];ui.folds=[]
 closeAll();render();save()
 },'保存校历并查找')
 const f=$('form',box),a=f.elements
 function compute(){
 const n=+a.week.value,term=a.termName.value
 const start=a.first.value?weekStart(a.first.value,n,a.breaks.value.split(/[^\d]+/).map(Number)):''
 return {term,n,start,label:`${term}第 ${n} 周`}
 }
 const preview=()=>{const {start}=compute();$('#weekPreview',box).textContent=start?`${start} 至 ${shift(start,6)} · 仅查找有明确日期的经历`:'按学校校历填写首周日期，设置按学期保存。'}
 a.termName.onchange=()=>{const cal=data.teaching?.[a.termName.value];a.first.value=cal?.first||'';a.breaks.value=cal?.breaks||'';preview()}
 a.termName.onchange();f.oninput=preview
}
function updateKeyboard(){
 const vv=window.visualViewport
 if(vv&&vv.scale===1){
 const root=document.documentElement
 root.style.setProperty('--safeHeight',Math.round(vv.height)+'px')
 root.style.setProperty('--keyboardTop',Math.max(0,Math.round(vv.offsetTop))+'px')
 root.classList.toggle('smallViewport',window.innerHeight-vv.height>70)
 }
 const el=document.activeElement
 if(el?.closest('dialog')&&el.matches('input,select,textarea'))requestAnimationFrame(()=>el.scrollIntoView({block:'nearest'}))
}
window.visualViewport?.addEventListener('resize',updateKeyboard)
window.addEventListener('resize',updateKeyboard)
document.addEventListener('focusin',ev=>{if(ev.target.closest('dialog'))updateKeyboard()})
function validateJournalFields(e){
 const fail=()=>{throw Error('备份中的日期、出勤或证书卡格式无效')}
 for(const k of ['period','series','project','edition','topic','phase','growth','stageStatus','holder'])if(e[k]!=null&&typeof e[k]!=='string')fail()
 if(e.period&&(!/^(?:19\d\d|20\d\d|2100)-(?:0[1-9]|1[0-2]|春|秋)$/.test(e.period)||e.date))fail()
 for(const k of ['proofs','roles','dateLabels','attendance'])if(e[k]!=null&&(!Array.isArray(e[k])||e[k].some(r=>!r||typeof r!=='object')))fail()
 if(e.attendance?.length&&(!Number.isInteger(e.daysPerWeek)||e.daysPerWeek<1||e.daysPerWeek>7||e.attendance.some(r=>!validExtractionDate(r.date)||!jobTypes.includes(r.kind))))fail()
 for(const p of e.proofs||[]){
 if(!Array.isArray(p.targets)||!Array.isArray(p.older)||p.targets.some(id=>typeof id!=='string'))fail()
 for(const version of [p,...p.older])if(!version||typeof version.title!=='string'||version.media&&!/^[if]\d+$/.test(version.media))fail()
 }
}
