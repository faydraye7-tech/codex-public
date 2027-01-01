
"use strict"
const normalized=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s，。、：“”《》\-_,.]/g,'')
function sameStory(a,b){return a.date===b.date&&(a.period||"")===(b.period||"")&&normalized(a.title)===normalized(b.title)}
const colors={'薄荷绿':'#087c69','天空蓝':'#22629b','樱花粉':'#ad4165','暖橙':'#ac510e','黑白':'#333c40'}
const homeModules=[['quick','一句话速记'],['overview','成长概览'],['recent','最近收藏'],['goal','志愿目标']]
function sortedModules(a){
 const order=Array.isArray(a.modules)?a.modules.map(m=>m.id):[]
 return homeModules.slice().sort(([a],[b])=>(order.indexOf(a)+1||10)-(order.indexOf(b)+1||10))
}
const university={'江南大学':'薄荷绿','浙江大学':'天空蓝','北京大学':'樱花粉','清华大学':'樱花粉','复旦大学':'天空蓝','南京大学':'天空蓝','武汉大学':'樱花粉','华中科技大学':'暖橙'}
function appearance(){
 let a={...data.appearance}
 const d=actionForm('主页与外观',`<div class="form">
 ${selectField('theme','主题配色',Object.keys(colors),a.theme||'薄荷绿')}
 ${selectField('season','校园景色',['原景','跟随四季','春樱','夏绿','秋枫','冬雪'],a.season||'原景')}
 ${selectField('side','侧栏位置',['靠右','靠左'],a.side)}
 ${selectField('size','侧栏宽度',['标准','较窄','较宽'],a.size)}
 <div class="wide row wrapline">${btn('preset','按学校推荐配色','School','btn')}${btn('coverPick','上传封面','Image','btn')}${btn('crestPick','上传校徽','School','btn')}${btn('clearArt','恢复插画','RotateCcw','link')}</div>
 <div class="wide row wrapline">${[['compact','紧凑卡片'],['progress','大学进度'],['noProfile','隐藏封面']].map(([k,t])=>check(k,t,a[k])).join('')}</div>
 ${field('years','学制（年）',a.years||4,'number','min="1" max="10" required')}
 <div class="wide"><p>侧栏模块 · 勾选显示，可拖动或点击按钮排序</p><div id="layoutModules">${sortedModules(a).map(([id,name])=>`<div class="row" draggable="true" data-module="${id}">${icon('GripVertical')}${check('display'+id,name,a.modules?.find(m=>m.id===id)?.enabled??(id==='quick'||id==='overview'))}<span class="spacer"></span>${smallBtn('raiseModule','ChevronUp','上移')}${smallBtn('lowerModule','ChevronDown','下移')}</div>`).join('')}</div></div>
 </div><div id="palettePreview"></div>`,(v,d,f)=>{
 for(const i of $$('[type=checkbox]',f))a[i.name]=i.checked
 const modules=$$('#layoutModules [data-module]',d).map(r=>({id:r.dataset.module,enabled:$('input',r).checked}))
 data.appearance={...a,...v,modules};succeed()
 })
 const f=$('form',d),preview=$('#palettePreview')
 const refresh=()=>{preview.innerHTML=`<div class="sample-theme" style="color:${colors[f.elements.theme.value]}">${a.crest?`<img src="${esc(a.crest)}" alt="校徽">`:icon('GraduationCap',32)}${esc(data.profile.school||'我的大学')} · ${esc(f.elements.theme.value)}${a.cover?' · 已选封面':''}</div>`}
 const layouts=$('#layoutModules',d)
 let moving
 layouts.ondragstart=ev=>{moving=ev.target.closest('[data-module]');ev.dataTransfer.setData('text/plain',moving.dataset.module)}
 layouts.ondragover=ev=>ev.preventDefault()
 layouts.ondrop=ev=>{ev.preventDefault();const item=ev.target.closest('[data-module]');if(!moving||!item||moving===item)return
 if(moving.compareDocumentPosition(item)&Node.DOCUMENT_POSITION_FOLLOWING)item.after(moving);else item.before(moving);moving=null}
 layouts.onclick=ev=>{const btn=ev.target.closest('button');if(btn){const row=btn.parentElement;if(btn.dataset.act==='raiseModule')row.previousElementSibling?.before(row);else row.nextElementSibling?.after(row)}}
 f.onchange=refresh;refresh()
 $('[data-act=preset]',f).onclick=()=>{f.elements.theme.value=university[data.profile.school]||Object.keys(colors)[[...data.profile.school].reduce((n,c)=>n+c.charCodeAt(0),0)%4];refresh()}
 for(const k of ['cover','crest'])$(`[data-act=${k}Pick]`,f).onclick=()=>pickImages(async files=>{a[k]=await fromFile(files[0],k==='cover'?1800:180);refresh()},false)
 $('[data-act=clearArt]',f).onclick=()=>{a.crest=a.cover='';refresh()}
}
function studioRender(list){
 const a=data.appearance||{},root=document.documentElement
 const tone=colors[a.theme]||colors['薄荷绿']
 root.style.setProperty('--solid',tone);root.style.setProperty('--green',data.dark?'#94e8ce':tone)
 root.style.setProperty('--sideW',({'较宽':'345px','较窄':'265px'})[a.size]||'310px')
 for(const [cls,v] of Object.entries({leftside:a.side==='靠左',compactView:a.compact,focusView:ui.focus&&ui.page==='stories',noQuick:a.noQuick,noStats:a.noStats,summaryFirst:a.summaryFirst,noProfile:a.noProfile}))document.body.classList.toggle(cls,!!v)
 const season=a.season==='跟随四季'?['冬雪','春樱','夏绿','秋枫'][Math.floor((new Date().getMonth()+1)%12/3)]:a.season
 const scene=$('.scene')
 if(a.cover&&/^(?:data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+|\/api\/photo\/[a-f0-9/]+)$/i.test(a.cover))scene.style.backgroundImage=`url("${a.cover}")`
 else scene.dataset.season=season||'原景'
 if(a.crest&&/^(?:data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+|\/api\/photo\/[a-f0-9/]+)$/i.test(a.crest))$('.school').innerHTML=`<img src="${esc(a.crest)}" width="25" height="25" alt="校徽">`+$('.school').innerHTML
 $('#progressBar').hidden=ui.page!=='stories'||!a.progress||ui.focus
 if(ui.page!=='stories')return
 const start=days(`${data.profile.year}-${pad(data.start)}-01`),end=days(`${+data.profile.year+(+a.years||4)}-06-30`)
 const progress=Math.min(100,Math.max(0,100*(Date.now()-start)/(end-start))).toFixed(1)
 $('#progressBar').innerHTML=`<div class="studyProgress">大学进度 ${progress}% <progress max="100" value="${progress}"></progress> 距毕业 ${Math.max(0,Math.ceil((end-Date.now())/86400000))} 天</div>`
 const sidebar=$('.sidebar');sidebar.classList.remove('designed');$('.quick',sidebar).hidden=false;$('.overview',sidebar).hidden=false
 for(const n of $$('.customPanel',sidebar))n.remove()
 if(!Array.isArray(a.modules))return $('#stories').classList.remove('wideFeed')
 const fav=realEntries().filter(e=>e.favorite).sort((a,b)=>sorted(b,a)).slice(0,4)
 const small={recent:fav.length?fav.map(e=>btn('detail',esc(e.title),'Star','link',e.id)).join(''):'暂无收藏',goal:statsFor(realEntries()).hours+' / '+(Number(data.hourGoal)||40)+' 小时 '+btn('hourGoal','调整','','link')}
 for(const [idx,[id,label]] of sortedModules(a).entries()){
 const extra=Object.hasOwn(small,id)
 if(extra)sidebar.insertAdjacentHTML('beforeend',`<section class="box customPanel ${id}"><h2>${label}</h2>${small[id]}</section>`)
 const node=$('.'+id,sidebar)
 node.style.order=idx;node.hidden=!a.modules.find(m=>m.id===id)?.enabled
 }
 sidebar.classList.add('designed')
 $('#stories').classList.toggle('wideFeed',!a.modules.some(m=>m.enabled))
}
function toggleMark(id,keyName){
 const e=getEvent(id);e[keyName]=!e[keyName];succeed(e[keyName]?'已添加':'已取消')
}
Object.assign(actions,{
 appearance,star:id=>toggleMark(id,'favorite'),pin:id=>toggleMark(id,'pinned'),
 reverse:()=>{ui.reverse=!ui.reverse;render()},
 focus:()=>{ui.focus=!ui.focus;ui.page='stories';selecting=false;selection.clear();render();window.scrollTo(0,0)}
})
async function createShare(kind,id){
 const choices=kind==='team'?[getEvent(id)]:filtered().filter(achieved)
 if(!choices.length)return notify('当前没有可分享的经历')
 actionForm(kind==='team'?'邀请队友':'创建个人成果展示页',`${field('title','分享标题',kind==='team'?choices[0].title:'我的成长成果','text','required maxlength="80"')}
 <p>任何获得链接的人均可查看所选标题、日期、类型、主办方、级别及奖项。${kind==='team'?'邀请 7 天有效。':'展示页可随时撤销。'} 不含备注、证件、图片或学号。</p>
 ${check('description','另附经历描述（请先检查隐私）')}
 <div class="pickList">${choices.map(e=>check('ids',e.title,kind==='team',e.id)).join('')}</div>`,async(v,d,f)=>{
 const ids=new FormData(f).getAll('ids')
 if(!ids.length||ids.length>60)throw Error('请选择 1 至 60 条记录')
 await queue;if(dirty)throw Error('请先完成同步')
 const result=await apiRequest('shares','POST',{title:v.title,description:!!v.description,ids,kind})
 closeAll();shareLink(result.key,kind)
 },'确认生成链接')
}
const shareUrl=(k,t)=>location.origin+'/#'+(t==='team'?'join':'show')+'/'+k
function shareLink(k,t){
 const url=shareUrl(k,t)
 const d=modal('分享链接',`<div class="stack">${field('shared','复制链接发给对方',url,'text','readonly')}${btn('copyShare','复制链接','Copy','btn primary')}${btn('shares','管理已分享链接','Settings','link')}</div>`)
 $('[data-act=copyShare]',d).onclick=async ev=>{const b=ev.currentTarget;try{await navigator.clipboard.writeText(url);b.textContent='已复制'}catch{$('input',d).select()}}
}
async function showShared(k,team){
 const sh=await apiRequest('view/'+k)
 if((sh.kind==='team')!==team)throw Error('链接无效')
 const view=`<h2>${esc(sh.title)}</h2>`+sh.items.map(e=>`<section class="bin"><h3>${esc(e.title)}</h3><p>${esc([e.date,e.type,e.org,e.level,e.award].filter(Boolean).join(' · '))}</p><p>${esc(e.desc)}</p></section>`).join('')
 if(!team){auth.innerHTML=view+'<a class="btn primary" href="/">打开我的拾光簿</a>';auth.classList.add('publicWork');return}
 const d=modal('队友邀请',view, cancelBtn()+btn('acceptTeam','核对并添加','Plus','btn primary'))
 $('[data-act=acceptTeam]',d).onclick=()=>{d.close();history.replaceState(null,'','/');editEntry(null,entry({...sh.items[0],review:true}))}
}
actions.portfolio=()=>createShare('portfolio')
actions.invite=id=>createShare('team',id)
actions.shares=protect(async()=>{
 const list=await apiRequest('shares')
 modal('分享管理',list.map(s=>`<div class="bin row">${btn('shareOpen',esc(s.title),'','link',s.kind+':'+s.key)}<span class="spacer"></span>${s.expires?'团队邀请':'成果页'}${btn('unshare','撤销','','danger',s.key)}</div>`).join('')||'暂无有效分享')
})
actions.shareOpen=v=>{const [t,k]=v.split(':');shareLink(k,t)}
actions.unshare=protect(async(k,b)=>{await apiRequest('shares','POST',{revoke:k});b.closest('.bin').remove()})
window.addEventListener('hashchange',()=>location.reload())


let installPrompt
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
actions.install=protect(async()=>{
 if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();return}
 modal('添加到主屏幕',`<div class="stack"><p>iPhone 或 iPad 请在 Safari 点分享，再选择“添加到主屏幕”。</p><p>Android 或电脑请在浏览器菜单中选择“安装应用”或“添加到主屏幕”。若已安装，可从桌面打开。</p><p class="muted">首次打开需要联网登录。已经打开的页面可以临时离线编辑，联网后会尝试同步。</p></div>`,'','compact')
})
