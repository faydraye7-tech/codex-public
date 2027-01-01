
"use strict";
function radar(st){
 const max=Math.max(1,...st.counts), origin=[135,112],r=78
 const point=(i,f)=>[origin[0]+Math.sin(i*Math.PI*2/5)*r*f,origin[1]-Math.cos(i*Math.PI*2/5)*r*f]
 const ring=fn=>edus.map((_,i)=>point(i,fn(i)).join(',')).join(' ')
 return `<svg class="radar" role="img" aria-label="${edus.map((x,i)=>x+st.counts[i]+'条').join('，')}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 215">
 ${[1,.8,.6,.4,.2].map(f=>`<polygon points="${ring(()=>f)}" fill="none" stroke="#cadbd8" stroke-width="1"/>`).join('')}
 ${edus.map((t,i)=>{
 const [x,y]=point(i,1),[a,b]=point(i,1.25)
 return `<path d="M135 112L${x} ${y}" stroke="#cadbd8" stroke-dasharray="3 3"/><text x="${a}" y="${b+4}" text-anchor="middle" font-size="13" fill="#516663">${t} ${st.counts[i]}</text>`
 }).join('')}
 <polygon fill="#25ac89" fill-opacity=".21" stroke="#12957a" stroke-width="2.2" stroke-linejoin="round" points="${ring(i=>st.counts[i]/max)}"/>
 ${st.counts.map((n,i)=>{const [x,y]=point(i,n/max);return `<circle cx="${x}" cy="${y}" r="3.7" stroke="white" stroke-width="1.5" fill="#0d987c"/>`}).join('')}</svg>`
}
const metrics=s=>`<div class="metrics">${[[s.total,'事项总数'],[s.awards,'获得奖项'],[s.hours,'志愿时长']].map(([n,t],i)=>`<div><strong>${n}${i===2?'<em>h</em>':''}</strong><small>${t}</small></div>`).join('')}</div>`
function overview(list){
 const s=statsFor(list)
 $('#overview').innerHTML=`<div class="row"><h2>${icon('ChartPie')}成长概览</h2><div class="spacer"></div>${btn('nav','查看统计'+icon('ChevronRight'),'','link','stats')}</div>${metrics(s)}${radar(s)}`
}


function statbox(title,i,content,op=''){
 return `<section class="box"><div class="row"><h2>${icon(i)}${title}</h2><div class="spacer"></div>${op}</div>${content}</section>`
}
function bars(rows,max=Math.max(1,...rows.map(x=>x[1]))){
 return rows.length?`<div class="bars">${rows.map(([k,n])=>`<div><span>${esc(k)}</span><i><i style="width:${Math.min(100,100*n/max)}%"></i></i><b>${n}</b></div>`).join('')}</div>`:'<p class="muted">暂无数据</p>'
}
function renderStats(list){
 const s=statsFor(list)
 const counts=(k)=>[...groupBy(list.filter(e=>e[k]),e=>e[k])].map(([k,v])=>[k,v.length])
 const noPhoto=list.filter(e=>!e.images.length).length,low=edus[s.counts.indexOf(Math.min(...s.counts))]
 const suggestions={'德育':'参加志愿服务或社区公益活动','智育':'参加学科竞赛或整理课程成果','体育':'记录体育锻炼或运动会经历','美育':'参加美术展览或文艺活动','劳育':'参与校园劳动或实践活动'}
 let months=[]
 for(let i=11;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const key=iso(d).slice(0,7);months.push([key,list.filter(e=>storyStart(e).startsWith(key)).length])}
 const termCount=list.filter(e=>term(storyStart(e),data.start)===term(today(),data.start)).length
 $('#stats').innerHTML=`<div class="pagehead row"><h1>成长统计</h1>${btn('nav',`${gradeNames[ui.year]} · ${s.total} 条${ui.q||filtersCount()||ui.month?' · 已筛选':''}`,'SlidersHorizontal','btn','stories')}<div class="spacer"></div>${btn('summary','生成摘要','Sparkles','btn primary')}</div>
 <div class="box statmetrics">${metrics(s)}</div>
 <div class="gridstats">
 ${statbox('成长回顾','NotebookText',settingRow('Sparkles','学期总结','summaryAI')+settingRow('Lightbulb','能力提取','skills')+settingRow('BriefcaseBusiness','岗位匹配','job'))}
 ${statbox('五育分布','Radar',radar(s)+`<p class="muted">${low}记录较少，可以${suggestions[low]}。</p>`,btn('png','保存图片','Download','link'))}
 ${statbox('综测自检','ClipboardCheck',bars([['已核对',s.total-s.review],['有证明材料',s.pictures],['已标注五育',list.filter(e=>e.edu.length).length]],Math.max(1,s.total))+`<div class="checkslist">${btn('checklist',`待核对事项　${s.review} 条`,'Clock3','link','review')}${btn('checklist',`缺少证明材料　${noPhoto} 条`,'Images','link','pics')}</div>`)}
 ${statbox('事项类型','ChartPie',bars(counts('type')))}
 ${statbox('获奖级别','Trophy',bars(counts('level')))}
 ${statbox('近 12 月记录','CalendarDays',`<div class="heat">${months.map(([m,n])=>`<div><b style="background:rgba(17,169,136,${Math.min(.45,.035+n*.08)})">${n}</b>${+m.slice(5)} 月</div>`).join('')}</div>`)}
 ${statbox('本学期目标','Target',bars([[`${termCount} / ${data.goal} 条`,termCount]],data.goal)+`<p class="muted">${termCount>=data.goal?'已完成本学期目标':`还差 ${data.goal-termCount} 条记录`}</p>`,btn('goal','设置目标','Pencil','link'))}
 ${statbox('年度趋势','TrendingUp',bars([...groupBy(list,e=>academic(storyStart(e),data.start))].map(([y,v])=>[y?yearLabel(y):'日期待补',v.length])))}
 ${statbox('角色分布','UsersRound',bars(counts('role')))}</div>`
}
const settingRow=(i,label,a,right='')=>`<button data-act="${a}" class="setting">${icon(i)}${label}<span class="spacer"></span><small>${esc(right)}</small>${icon('ChevronRight')}</button>`
function renderSettings(){
 const sample=data.events.some(e=>e.sample)||data.profile.sample
 $('#prefs').innerHTML=`<div class="pagehead row"><h1>设置</h1></div><div class="settings">
 ${statbox('个人偏好','Settings',`${settingRow('Palette','主页与外观','appearance')}${settingRow('UserRound','个人资料','profile',data.profile.name)}${settingRow('CalendarRange','学年起始月份','boundary',data.start+' 月')}
 <button class="setting" data-act="dark" role="switch" aria-checked="${!!data.dark}">${icon('Moon')}深色模式<span class="spacer"></span><span class="toggle"></span></button>
 ${settingRow('Maximize2','专注浏览','focus')}${settingRow('Bot','智能提取','model',canAI()?'本机与增强模型':'本机识别已启用')}`)}
 ${statbox('事项管理','NotebookTabs',settingRow('Tags','标签管理','tagManage')+settingRow('FolderClock','回头补','parked')+settingRow('Archive','归档区','archived')+settingRow('Copy','检查重复','duplicates')+(otherDeadlines().length?settingRow('AlarmClock','其他材料到期提醒','otherDeadlines',otherDeadlines().length+' 项'):''))}
 ${statbox('账号与云端数据','Cloud',settingRow('UserRound','当前账号','account',account.email)+settingRow('ShieldCheck','账号与设备','security')+settingRow('History','云端自动备份','snapshots')+settingRow('UsersRound','分享管理','shares')+settingRow('Download','安装应用','install')+settingRow('Database','云端存储','usage',syncLabel())+settingRow('History','导出记录','exportLog')+settingRow('Download','备份全部数据','backup')+(sample?settingRow('Eraser','清除示例数据','clearSample'):'')+`<p class="muted">资料和经历按账号保存。使用共用设备时，请在离开前退出登录。</p>`)}</div>`
}
let model=null
function modelDialog(){
 const d=modal('智能提取',`<p>已启用本机识别。拍照、图片分组和文字提取都可以直接使用，无需密钥。</p><details ${model?'open':''}><summary>外部模型（可选）</summary><form id="model" class="stack">${field('endpoint','OpenAI 兼容接口',model?.endpoint||'','url','required placeholder="https://…/v1/chat/completions"')}${field('model','视觉模型 ID',model?.model||'','text','required')}${field('token','API Key',model?.token||'','password','autocomplete="off" required')}<p class="muted">密钥仅保留在当前浏览器标签页。只有选择增强提取并确认后，才会将提取原文和最多 3 张预览图发送到指定服务。批量增强分组最多发送 20 张图片。其他模型功能也会在发送前征得确认。</p><div class="row">${model?btn('forgetModel','清除配置','','danger'):''}<div class="spacer"></div><button class="btn primary" type="submit">保存配置</button></div></form></details>`)
 $('#model',d).onsubmit=ev=>{ev.preventDefault();const form=Object.fromEntries(new FormData(ev.target)),url=new URL(form.endpoint)
 if(url.protocol!=='https:'||!url.pathname.endsWith('/chat/completions')||url.username||url.password)return showError('请输入以 /chat/completions 结尾的 HTTPS 地址',d)
 model=form;session('model',model);d.close();render()}
}
function numberDialog(title,name,n,cb){
 const d=modal(title,`<form id="number">${field('n',name,n,'number','min="1" required max="999"')}</form>`,cancelBtn()+'<button class="btn primary" form="number">保存</button>','compact')
 $('#number',d).onsubmit=ev=>{ev.preventDefault();cb(Number(ev.target.elements.n.value));d.close();render();save()}
}
Object.assign(actions,{
 goal:()=>numberDialog('学期目标','目标事项数',data.goal,n=>data.goal=n),
 dark:()=>{data.dark=!data.dark;render();save()},
 model:modelDialog,forgetModel:()=>{model=null;session('model',null);closeAll();render()},
 boundary:()=>{const month=data.start===9?7:9,n=data.events.filter(e=>academic(storyStart(e),data.start)!==academic(storyStart(e),month)).length
 ask('更改学年起始月份',`从 ${data.start} 月改为 ${month} 月后，${n} 条经历会划入其他学年。`,()=>{data.start=month;ui.year=currentGrade();clear();save()},'确认修改')},
 archived:()=>showArea('archive'),parked:()=>showArea('pending'),
 usage:()=>modal('云端存储',`<p>共 ${data.events.length} 条经历，${data.events.reduce((n,e)=>n+e.images.length,0)} 张图片。</p><p>文字与索引约 ${(new Blob([JSON.stringify(data)]).size/1048576).toFixed(2)} MB。图片单独保存。</p>`,'','compact'),
 exportLog:()=>modal('导出记录',data.exports.map(x=>`<p class="history">${esc(x)}</p>`).join('')||'暂无导出记录'),
 clearSample:()=>{const n=data.events.filter(e=>e.sample).length
 ask('清除示例数据',`将移除 ${n} 条示例经历（含修改过的示例）和未修改的示例资料。自己添加的经历会保留。`,()=>{
 data.events=data.events.filter(e=>!e.sample)
 if(data.profile.sample)data.profile={name:'我的档案',school:'',major:'',college:'',year:academic(today()),sid:'',className:'',avatar:''}
 ui.year=0;clear();save();notify('示例数据已清除')},'清除示例',true)},
 tagManage:()=>{const tags=[...new Set(data.events.filter(e=>!e.deleted).flatMap(e=>e.tags))]
 modal('标签管理',tags.map(t=>`<div class="bin row"><b>${esc(t)}</b><div class="spacer"></div>${btn('renameTag','重命名或合并','Pencil','link',t)}</div>`).join('')||'还没有自定义标签')},
 renameTag:t=>{const d=modal('重命名或合并',`<form id="rename">${field('tag','新标签',t,'text','required maxlength="30" pattern="[^,，、\\s#]+"')}</form>`,cancelBtn()+'<button class="btn primary" form="rename">保存</button>','compact')
 $('#rename',d).onsubmit=ev=>{ev.preventDefault();const v=ev.target.elements.tag.value.trim();if(!v)return;for(const e of data.events)if(!e.deleted)e.tags=[...new Set(e.tags.map(s=>s===t?v:s))];ui.f.tags=[];closeAll();actions.tagManage();save()}},
 checklist:v=>{if(v==='review')ui.f.review='待核对';else ui.f.pics='无图片';ui.scroll=0;navigate('stories')},
 summary:()=>{const list=filtered(),s=statsFor(list)
 const txt=`${data.profile.name}在${ui.year?gradeNames[ui.year]:'大学'}期间共记录 ${s.total} 项经历，获得 ${s.awards} 项奖励，累计志愿服务 ${s.hours} 小时。`+list.filter(e=>e.award).map(e=>`在${e.title}中获得${e.award}。`).join('')
 const d=modal('成果摘要',`<textarea rows="6">${esc(txt)}</textarea>`,`<button class="btn primary" id="copy">复制摘要</button>`)
 $('#copy',d).onclick=async ev=>{try{await navigator.clipboard.writeText($('textarea',d).value);ev.target.textContent='已复制'}catch{$('textarea',d).select();showError('请手动复制选中的文字',d)}}},
 png:()=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=1080;c.height=860;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1080,860);ctx.drawImage(img,0,0,1080,860);c.toBlob(blob=>download(blob,'五育分布.png'))}
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(radar(statsFor(filtered())).replace('viewBox=', 'width="1080" height="860" viewBox='))}
})
function showArea(a){ui.matches=null;ui.favorites=false;ui.f=blankFilters();ui.f.area=a;ui.q=ui.month=ui.cal='';ui.year=0;ui.scroll=0;$('#query').value='';navigate('stories')}
