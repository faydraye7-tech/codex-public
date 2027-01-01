
"use strict"
let capabilities={},account=null,revision=0,pending=0,locking=false,queue=Promise.resolve(),dirty=false
const uploaded=new Map()
const chan=typeof BroadcastChannel==='function'?new BroadcastChannel('shiguang-login-v1'):null
async function apiRequest(name,method='GET',body){
 let response
 try{
 response=await fetch('/api/'+name,{method,cache:'no-store',credentials:'same-origin',
   headers:{'X-Shiguang':'1','X-Account':account?.id||'','Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(60000)})
 }catch{throw Error('暂时无法连接服务器，请检查网络再试')}
 let result
 try{result=await response.json()}catch{throw Error('服务器暂时没有响应，请稍后再试')}
 if(!response.ok){
 if(account&&[401,403].includes(response.status))lockScreen(true)
 throw Object.assign(Error(result.error||'请求未完成'),{status:response.status})
 }
 return result
}
icons.Mail='<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m3 6 9 6 9-6"/>'
icons.Cloud='<path d="M5 18h13a4.5 4.5 0 1 0-1.8-8.7A7 7 0 0 0 2.8 12 3.6 3.6 0 0 0 5 18Z"/>'
const auth=$('#auth')
function authPage(mode='login',email='',message=''){
 const login=mode==='login',reset=mode==='reset'
 auth.innerHTML=`<div class="auth-title"><h2>${login?'欢迎回来':reset?'重设密码':'创建账号'}</h2>
 <p>${login?'登录后，继续记录你的大学生活。':reset?`使用恢复码${capabilities.mail?'或已验证的邮箱':''}设置新密码。`:'从第一条经历，开始写自己的拾光簿。'}</p></div>
 <form id="access">
 <label for="email">邮箱地址</label>
 <div class="credential">${icon('Mail',19)}<input type="email" id="email" name="email" autocomplete="username" placeholder="请输入邮箱地址" required maxlength="254" value="${esc(email)}"></div>
 ${capabilities.mail&&!login?otpMarkup(mode):''}
 ${reset?`<label for="code">恢复码</label><div class="credential">${icon('ShieldCheck')}<input id="code" placeholder="注册时保存的一次性恢复码" name="recovery" autocomplete="off"></div>`:''}
 <div class="row"><label for="pass">${reset?'新密码':'密码'}</label><span class="spacer"></span>${login?btn('showAuth','忘记密码？','','link','reset'):''}</div>
 <div class="credential">${icon('LockKeyhole',19)}<input type="password" id="pass" name="password" autocomplete="${login?'current-password':'new-password'}" placeholder="${login?'请输入密码':'至少 10 个字符'}" required minlength="10" maxlength="128">${smallBtn('showPassword','EyeOff','显示密码')}</div>
 ${login?'':`<label for="repeat">确认密码</label><div class="credential">${icon('LockKeyhole',19)}<input type="password" id="repeat" name="repeat" autocomplete="new-password" placeholder="再次输入密码" required minlength="10" maxlength="128"></div>`}
 ${!capabilities.mail&&!login&&!reset?'<p class="auth-info">邮箱仅用作登录名，不发送验证邮件。请使用自己的邮箱，注册后请保存恢复码。</p>':''}
 <label class="check" id="cancelRemoval" hidden><input type="checkbox" name="cancelRemoval">撤销账号注销申请</label>
 <p id="authError" role="alert">${esc(message)}</p>
 <button type="submit" class="btn primary">${login?'登录':reset?'重设密码并登录':'注册并登录'}</button>
 </form>${login&&capabilities.oauth?'<a class="provider btn" href="/api/connect" target="_top">第三方账号登录</a>':''}<div class="auth-tail">${reset?'':login?'还没有账号？':'已有账号？'}${btn('showAuth',login?'立即注册':'返回登录','','link',login?'register':'login')}</div>`
 $('#access').onsubmit=async ev=>{
 ev.preventDefault()
 const f=ev.target,fields=Object.fromEntries(new FormData(f))
 const status=$('#authError')
 status.textContent=''
 if(!login&&fields.password!==fields.repeat){status.textContent='两次输入的密码不一致';$('#repeat').focus();return}
 delete fields.repeat
 const b=$('[type=submit]',f),caption=b.textContent;b.textContent='请稍候…';$$('button',auth).forEach(x=>x.disabled=true)
 try{
 const user=await apiRequest(mode,'POST',fields)
 chan?.postMessage('changed')
 if(user.recovery)showRecovery(user.recovery)
 else await enter()
 }catch(e){status.textContent=e.message;if(e.message.includes('冷静期'))$('#cancelRemoval').hidden=false}
 finally{b.textContent=caption;$$('button',auth).forEach(x=>x.disabled=false)}
 }
}
function showRecovery(value){
 auth.innerHTML=`<div class="auth-title"><h2>${icon('ShieldCheck',27)}保存账号恢复码</h2><p>忘记密码时，你可以用它找回账号。这个恢复码只显示一次，请妥善保管。</p></div>
 <code class="recovery">${esc(value)}</code><div class="row codeActions">${btn('copyCode','复制恢复码','Copy','btn')}${btn('downloadCode','下载保存','Download','btn')}</div>
 <button class="btn primary" id="continue">已保存，进入拾光簿</button><p id="authError" role="alert"></p>`
 $('[data-act=copyCode]').onclick=async ev=>{try{await navigator.clipboard.writeText(value)}catch{const range=document.createRange();range.selectNodeContents($('.recovery'));window.getSelection().removeAllRanges();window.getSelection().addRange(range);$('#authError').textContent='已选中，请手动复制。';return}
 $('[data-act=copyCode]').textContent='已复制'}
 $('[data-act=downloadCode]').onclick=()=>download(new Blob(['拾光簿一次性恢复码\n'+value+'\n请勿转发给他人。'],{type:'text/plain'}),'拾光簿-账号恢复码.txt')
 $('#continue').onclick=()=>enter().catch(e=>$('#authError').textContent=e.message)
}
actions.showAuth=mode=>authPage(mode,$('#email')?.value||'')
actions.showPassword=(_,button)=>{
 const show=$('#pass').type==='password'
 $$('#pass,#repeat').forEach(x=>x.type=show?'text':'password')
 button.innerHTML=icon(show?'Eye':'EyeOff');button.setAttribute('aria-label',show?'隐藏密码':'显示密码')
}
async function enter(){
 const r=await apiRequest('session')
 if(!r.user)throw Error('未能保持登录，请在浏览器中允许本站 Cookie 后重试')
 location.reload()
}
function bootFailed(e){
 auth.innerHTML=`<div class="auth-title"><h2>暂时无法打开</h2><p>${esc(e.message)}</p></div><button class="btn primary" id="again">重新加载</button>`
 $('#again').onclick=()=>location.reload()
}
async function initStore(){
 if(!await openCloud())return false
 draft=readSession('draft',null);model=readSession('model',null)
 return true
}
function saveDraft(value){
 updateDraft(value);draft=value;session('draft',value)
}
function syncLabel(){return dirty?'尚未同步':pending?'正在同步':'已同步'}
function syncStatus(){
 const el=$('#sync');el.dataset.state=dirty?'error':pending?'busy':'ok'
 el.parentElement.title='我的账号 · '+syncLabel();el.setAttribute('aria-label',syncLabel())
}
function prepareBook(snapshot){
 const uploads={},newMap=new Map()
 function ref(s){
 if(!s||!s.startsWith('data:'))return s
 if(uploaded.has(s))return uploaded.get(s)
 if(newMap.has(s))return newMap.get(s)
 const id=crypto.randomUUID().replaceAll('-','')
 uploads[id]=s
 const path='/api/photo/'+account.id+'/'+id
 newMap.set(s,path)
 return path
 }
 snapshot.profile.avatar=ref(snapshot.profile.avatar)
 if(snapshot.appearance)for(const k of ["cover","crest"])snapshot.appearance[k]=ref(snapshot.appearance[k])
 for(const e of snapshot.events)e.images=e.images.map(ref)
 return {uploads,newMap}
}
function mapPhotos(snapshot,fn){
 snapshot.profile.avatar=fn(snapshot.profile.avatar)
 if(snapshot.appearance)for(const k of ['cover','crest'])snapshot.appearance[k]=fn(snapshot.appearance[k])
 for(const e of snapshot.events)e.images=e.images.map(fn)
}
async function retainForUndo(snapshot){
 if(!lastSaved||!past.length&&!future.length)return
 const old=new Set(),next=new Set()
 mapPhotos(lastSaved,p=>{if(p?.startsWith('/api/photo/'))old.add(p);return p})
 mapPhotos(snapshot,p=>{next.add(p);return p})
 for(const p of old)if(!next.has(p)){
 try{
 const r=await fetch(p)
 if(!r.ok)continue
 const blob=await r.blob()
 const url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)})
 for(const history of [...past,...future])mapPhotos(history,s=>s===p?url:s)
 }catch{}
 }
}
function writeStore(_,value){
 if(locking)return Promise.reject(Error('请重新登录'))
 const snapshot=structuredClone(value)
 pending++;syncStatus()
 const task=queue.then(async()=>{
 await uploadDocuments(snapshot)
 const {uploads,newMap}=prepareBook(snapshot)
 if(Object.values(uploads).reduce((n,v)=>n+v.length,0)>12500000){
 const remap=new Map()
 for(const [s,path] of newMap){
 const r=await apiRequest('stage','POST',{image:s})
 const url='/api/photo/'+account.id+'/'+r.key
 remap.set(path,url);newMap.set(s,url);delete uploads[path.split('/').at(-1)]
 }
 mapPhotos(snapshot,path=>remap.get(path)||path)
 }
 await retainForUndo(snapshot)
 const result=await apiRequest('book','PUT',{revision,data:snapshot,uploads})
 revision=result.revision
 await offlineSave(null).catch(()=>{});lastSaved=structuredClone(snapshot)
 for(const [s,path] of newMap)uploaded.set(s,path)
 const paths=new Set([snapshot.profile.avatar,snapshot.appearance?.cover,snapshot.appearance?.crest,...snapshot.events.flatMap(e=>e.images)])
 for(const [s,path] of uploaded)if(!paths.has(path))uploaded.delete(s)
 dirty=false;$('#syncIssue').hidden=true
 }).catch(async error=>{
 dirty=true
 if(!locking||error.status===401)await offlineSave({revision,data:value}).catch(()=>{})
 $('#syncIssue').innerHTML=`<span>未同步 · ${esc(error.message)}</span>`+btn('backup','备份')+btn('retrySave','重试')+btn('reload','刷新')
 $('#syncIssue').hidden=false
 throw error
 }).finally(()=>{pending--;syncStatus()})
 queue=task.catch(()=>{})
 return task
}
async function save(){
 historyCheckpoint();try{await writeStore('data',data);return true}catch{return false}
}
async function includeImages(copy){
 notify('正在整理备份…')
 async function get(s){
 if(!s||!s.startsWith('/api/photo/'))return s
 const r=await fetch(s,{credentials:'same-origin',cache:'no-store'})
 if(!r.ok)throw Error('图片读取失败')
 const blob=await r.blob()
 return new Promise((resolve,reject)=>{const rd=new FileReader();rd.onload=()=>resolve(rd.result);rd.onerror=reject;rd.readAsDataURL(blob)})
 }
 copy.profile.avatar=await get(copy.profile.avatar)
 await portable(copy,get)
 for(const e of copy.events)e.images=await Promise.all(e.images.map(get))
 notify('备份已就绪')
}
function lockScreen(preserve=false){
 if(locking)return
 locking=true;closeAll();if(!preserve)offlineClear()
 for(const k of ['view','model','quick','draft'])session(k,null)
 document.body.classList.add('locked');auth.textContent='正在切换账号…'
 location.replace(location.pathname)
}
actions.retrySave=save
actions.reload=async()=>{
 if(dirty&&!confirm('确定放弃未同步的本地修改并加载云端数据？建议先下载备份。'))return
 await offlineSave(null).catch(()=>{});location.reload()
}
actions.account=()=>{
 modal('我的账号',`<div class="stack"><div><b>${esc(account.email)}</b><p class="muted">邮箱登录名 · ${account.verified?'已验证':'未验证'}</p></div>
 <p class="row">${icon('Cloud')}${syncLabel()}</p>
 <p>个人资料、已保存的经历和图片跟随账号。草稿保存在当前浏览器，模型配置仅保留在本标签页。退出后清除。</p>
 <div class="menu">${btn('security','账号与安全','ShieldCheck')}${btn('profile','编辑个人资料','UserRound')}${btn('backup','下载个人备份','Download')}${btn('restoreBackup','从备份导入','Upload')}</div></div>`,
 cancelBtn()+btn('logout','退出登录','','btn primary'),'compact')
}
actions.logout=async(_,button)=>{
 await queue
 if(dirty&&!window.confirm('当前还有内容未同步。请先取消并下载个人备份。仍然退出并放弃本页未同步内容吗？'))return
 button.disabled=true
 try{await apiRequest('logout','POST',{});chan?.postMessage('changed');lockScreen()}
 catch(e){button.disabled=false;showError(e.message)}
}
if(chan)chan.onmessage=()=>{if(account)lockScreen()}
window.addEventListener('beforeunload',e=>{if(!locking&&pending){e.preventDefault();e.returnValue=''}})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.addEventListener('visibilitychange',async()=>{
 if(document.hidden||!account||locking)return
 try{const {user}=await apiRequest('session');if(user?.id!==account.id)lockScreen(true)}catch{}
})
