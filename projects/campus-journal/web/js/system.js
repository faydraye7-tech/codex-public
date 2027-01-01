
"use strict"
const otpMarkup=purpose=>`<div class="row otp"><input name="code" placeholder="邮箱验证码" inputmode="numeric" maxlength="6" autocomplete="one-time-code">${btn('otp','发送验证码','','btn',purpose)}</div>`
const succeed=(message='已保存')=>{closeAll();render();notify(message);save()}
const actionForm=(title,body,saveFn,caption='保存',mode='')=>{
 const id='f'+uid(),d=modal(title,`<form class="stack" id="${id}">${body}</form>`,cancelBtn()+`<button class="btn primary" form="${id}">${esc(caption)}</button>`,mode)
 const f=$('form',d)
 f.onsubmit=async ev=>{
 ev.preventDefault();const b=$(`[form="${id}"]`,d);b.disabled=true
 try{await saveFn(Object.fromEntries(new FormData(f)),d,f)}catch(e){showError(e.message||'暂时无法保存',d)}
 finally{b.disabled=false}
 }
 return d
}
const timeText=t=>new Date(t*1000).toLocaleString('zh-CN',{hour12:false})
const protect=fn=>async(...args)=>{try{return await fn(...args)}catch(e){showError(e.message)}}
Object.assign(actions,{
 otp:protect(async(p,b)=>{
 const email=(b.closest('form').elements.email?.value||account?.email||'').trim()
 b.disabled=true
 try{await apiRequest('send-code','POST',{purpose:p,email});b.textContent='已申请发送'
 const status=$('#authError');if(!account&&status)status.textContent=p==='reset'?'仅向已验证邮箱发送，请查收。':'请查收邮件，10 分钟内有效。'
 setTimeout(()=>{b.disabled=false;b.textContent='重新发送'},60000)
 }catch(e){b.disabled=false;if(!account)$('#authError').textContent=e.message;else throw e}
 }),
 security:()=>modal('账号与安全',`<div class="stack"><div><b>${esc(account.email)}</b><p class="muted">${account.verified?'邮箱已验证':capabilities.mail?'请先验证邮箱以便找回密码':'邮件服务尚未开通，找回密码请使用恢复码。'}</p></div>
 <div class="menu">${!account.verified&&capabilities.mail?btn('securityForm','验证邮箱','Mail','','verify'):''}
 ${btn('devices','管理登录设备','HardDrive')}${btn('securityForm','修改密码','Lock','','password')}
 ${btn('securityForm','更换邮箱','Mail','','email')}${btn('securityForm','注销账号','Trash2','danger','delete')}</div></div>`),
 securityForm:kind=>{
 if(!capabilities.mail&&kind==='email')return showError('等待站长配置发信服务后，可验证并更换邮箱。')
 const title={verify:'验证当前邮箱',email:'更换登录邮箱',password:'修改密码',delete:'注销账号'}[kind]
 const confirm=field('current','当前密码','','password','required autocomplete="current-password"')
 actionForm(title,(kind!=='verify'?confirm:'')+({verify:otpMarkup('verify'),email:field('email','新邮箱','','email','required')+otpMarkup('change'),password:field('next','新密码','','password','required minlength="10" autocomplete="new-password"')+field('repeat','再次输入新密码','','password','required autocomplete="new-password"'),delete:'<p class="danger">注销后所有设备立即退出，已分享的链接失效。7 天内登录可撤销，届时资料和云备份将进入永久删除流程。</p><label class="check"><input type="checkbox" required>我已确认并自行保留备份</label>'})[kind],async v=>{
 if(v.next!==v.repeat)throw Error('两次密码不一致')
 await apiRequest(kind,'POST',v);if(kind==='delete'){chan?.postMessage('changed');lockScreen()}else location.reload()
 },kind==='delete'?'申请注销':'确认')
 },
 devices:protect(async()=>{
 const devices=await apiRequest('devices')
 modal('登录设备',devices.map(d=>`<section class="bin"><b>${esc((d.device.match(/Android|iPhone|iPad|Windows|Macintosh|Linux/)||['未知设备'])[0])} · ${esc((d.device.match(/Edg|Firefox|Chrome|Safari/)||['浏览器'])[0])}</b><p>${timeText(d.seen||d.expires-2592000)} 最近活跃</p>${d.self?'当前设备':btn('revoke','退出此设备','','danger',d.public_id)}</section>`).join(''))
 }),
 revoke:protect(async(v,b)=>{await apiRequest('revoke','POST',{device:v});b.closest('section').remove()}),
 snapshots:protect(async()=>{
 const days=await apiRequest('snapshots')
 modal('云端自动备份',`<p class="muted">保留近 30 天有修改日期的最后一次同步结果。</p>`+days.map(o=>`<div class="bin row"><b>${o.day}</b> ${timeText(o.stamp).split(' ').at(-1)}<span class="spacer"></span>${btn('restoreDay','查看与恢复','','link',o.day)}</div>`).join('')+(days.length?'':'暂无备份'))
 }),
 restoreDay:protect(async date=>{
 const obj=await apiRequest('snapshot/'+date)
 ask('恢复 '+date,`快照中共有 ${obj.events.length} 项经历。将替换当前档案，可先下载私人备份。`,()=>{data=obj;succeed('已应用历史版本')},'恢复')
 })
})
let localDB,lastSaved,checkpoint,past=[],future=[],freeze=false
function storageDB(){
 return localDB??=new Promise((resolve,reject)=>{
 const r=indexedDB.open('shiguang-cloud-v2',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('cache')
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
}
async function localRecord(name,v){
 const db=await storageDB(),writing=arguments.length===2
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('cache',writing?'readwrite':'readonly'),s=tx.objectStore('cache')
 const r=writing?v===null?s.delete(name):s.put(v,name):s.get(name)
 tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error)
 })
}
const offlineSave=v=>localRecord(key+'offline',v)
function offlineClear(){
 for(const n of ['offline','drafts',certificateCacheKey])localRecord(key+n,null).catch(()=>{})
}
async function openCloud(){
 const link=location.hash.match(/^#(show|join)\/([0-9a-f]{48})$/)
 if(link?.[1]==='show'){await showShared(link[2],false);return false}
 const r=await apiRequest('session');capabilities=r.flags||{}
 if(!r.user){authPage('login','',location.search.includes('existing=1')?'此邮箱已有独立账号，请使用密码登录。':'');return false}
 account=r.user;key='sg.'+account.id+'.'
 const book=await apiRequest('book')
 data=book.data||initial();revision=book.revision;lastSaved=structuredClone(data)
 const cached=await localRecord(key+'offline').catch(()=>null)
 if(cached){
 if(JSON.stringify(cached.data)===JSON.stringify(data))await offlineSave(null).catch(()=>{})
 else{data=cached.data;revision=cached.revision;dirty=true}
 }
 await restoreScanCache()
 draftBox=await localRecord(key+'drafts').catch(()=>null)||[]
 checkpoint=structuredClone(data)
 return true
}
function afterLogin(){
 const match=location.hash.match(/^#join\/([a-f0-9]{48})$/)
 if(match)showShared(match[1],true).catch(e=>notify(e.message))
 if(dirty)save()
 else syncStatus()
 if(!revision&&!data.events.length&&!match)notify('欢迎使用拾光簿',['profile','完善资料'],6500)
 setInterval(syncRemote,10000)
 window.addEventListener('online',()=>dirty?save():syncRemote())
 window.addEventListener('focus',syncRemote)
}
let pulling=false
async function syncRemote(){
 if(!account||locking||pulling||pending||dirty||document.hidden||$('dialog[open]')||selecting||!navigator.onLine)return
 pulling=true
 try{
 const latest=await apiRequest('revision')
 if(latest.revision>revision){
 const next=await apiRequest('book')
 if(pending||dirty||$('dialog[open]')||next.revision<=revision)return
 data=next.data;revision=next.revision;checkpoint=structuredClone(data);past=[];future=[];render();notify('已同步其他设备的更新')
 }
 }catch{}finally{pulling=false}
}
function historyCheckpoint(){
 if(!freeze&&checkpoint){past.push(checkpoint);past=past.slice(-18);future=[]}
 checkpoint=structuredClone(data);freeze=false
}
function stepHistory(src,dst){
 if(!src.length)return notify('暂无可操作的历史记录')
 dst.push(structuredClone(data));data=src.pop();freeze=true;render();save()
}
actions.backstep=()=>stepHistory(past,future)
actions.redo=()=>stepHistory(future,past)
let draftBox=[]
function updateDraft(d){
 const id=d?.id||draft?.id
 draftBox=draftBox.filter(x=>x.id!==id)
 if(d)draftBox.unshift(d)
 localRecord(key+'drafts',draftBox.slice(0,30)).catch(()=>notify('本设备无法保存草稿'))
}
actions.drafts=()=>modal('草稿箱',`${btn('freshEntry','新建经历','Plus','btn primary')}<div class="drafts">${draftBox.map(d=>`<div class="bin row">${btn('resumeAt',esc(d.title||'未命名经历'),'SquarePen','',d.id)}<span class="spacer"></span>${smallBtn('dropDraft','Trash2','删除草稿',d.id)}</div>`).join('')||'<p class="empty">暂无草稿</p>'}</div>`)
actions.freshEntry=()=>{closeAll();draft=null;editEntry()}
actions.resumeAt=v=>{closeAll();draft=draftBox.find(e=>e.id===v);editEntry(null,draft)}
actions.dropDraft=(v,b)=>{draft=draftBox.find(e=>e.id===v);saveDraft(null);b.closest('.bin').remove()}
