import test from "node:test"
import assert from "node:assert/strict"
import {mkdtempSync,rmSync,readFileSync} from "node:fs"
import vm from "node:vm"
import {storage} from "../scripts/local.mjs"
import worker from "../worker/index.js"
function fixture(t){
 const dir=mkdtempSync('.local-check-'),env=storage(dir)
 t.after(()=>{env.close();rmSync(dir,{recursive:true,force:true})})
 function browser(){
 let cookie='',id=''
 const host='https://journal.example'
 return async function req(path,body,status=200){
 const method=body?(path==='book'?'PUT':'POST'):'GET'
 const headers={Cookie:cookie,Origin:host,'X-Account':id,'X-Shiguang':'1','Content-Type':'application/json'}
 const req=new Request(host+'/api/'+path,{method,headers,body:body?JSON.stringify(body):null})
 const res=await worker.fetch(req,env)
 assert.equal(res.status,status,path)
 if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
 if(!res.headers.get('content-type').includes('json'))return res.text()
 const r=await res.json()
 if(r.id)id=r.id
 return r
 }
 }
 return {env,browser}
}
const account=()=>({email:crypto.randomUUID()+'@example.test',password:crypto.randomUUID()})
test('新设备退出、密码修改、撤销注销',async t=>{
 const {browser}=fixture(t)
 const a=browser(),b=browser(),info=account()
 await a('register',info)
 await b('login',info)
 const devices=await a('devices')
 assert.equal(devices.length,2)
 await a('revoke',{device:devices.find(d=>!d.self).public_id})
 assert.equal((await b('session')).user,null)
 await b('login',info)
 const password=crypto.randomUUID()
 await a('password',{current:info.password,next:password})
 assert.equal((await b('session')).user,null)
 assert.equal((await a('session')).user.email,info.email)
 await a('delete',{current:password})
 await a('login',{...info,password},409)
 await a('login',{...info,password,cancelRemoval:true})
 assert.equal((await a('session')).user.email,info.email)
})
test('原件访问、分享白名单与撤销、云快照跨日恢复',async t=>{
 const {browser,env}=fixture(t)
 const a=browser(),b=browser(),g=browser()
 const u=await a('register',account());await b('register',account())
 const f=await a('files',{file:'sample'})
 assert.equal((await a('files',{file:'sample'})).url,f.url)
 assert.equal(await a(f.url.slice(5)),JSON.stringify({file:'sample'}))
 await b(f.url.slice(5),null,404)
 const k=(await a('stage',{image:'data:image/jpeg;base64,/9j/2Q=='})).key
 const e={title:'模拟奖',id:'a1',date:'2026-06-20',level:'省级',award:'一等奖',note:'私密内容',desc:'经历说明',images:['/api/photo/'+u.id+'/'+k],files:[{src:f.url}],edu:[],tags:[]}
 const data={profile:{year:2024,sid:'学号'},events:[e],exports:[],start:9}
 await a('book',{revision:0,data})
 assert.equal((await a('media')).total,17)
 assert.equal((await a('revision')).revision,1)
 const sh=await a('shares',{title:'展示',kind:'portfolio',ids:['a1']})
 const viewed=await g('view/'+sh.key)
 assert.equal(viewed.items[0].award,'一等奖')
 for(const k of ['profile','desc','note','images','files','sid'])assert.equal(viewed.items[0][k],undefined)
 await a('shares',{revoke:sh.key});await g('view/'+sh.key,null,404)
 const link=await a('shares',{kind:'team',description:true,ids:['a1']})
 assert.equal((await g('view/'+link.key)).items[0].desc,e.desc)
 const day=(await a('snapshots'))[0].day
 await b('snapshot/'+day,null,404)
 env.DB.prepare("UPDATE snapshots SET day=? WHERE account=?").bind('2000-01-01',u.id).run()
 await a('book',{revision:1,data:{...data,events:[]}})
 const back=await a('snapshot/2000-01-01')
 assert.deepEqual(back,data)
 await a('book',{revision:2,data:back})
 assert.equal((await a('snapshots')).length,2)
 assert.equal((await a('book')).data.events[0].title,'模拟奖')
})
test('无外部服务照常注册，配置后使用模拟邮件验证、换绑与密码重设',async t=>{
 const {browser,env}=fixture(t)
 const a=browser(),info=account()
 assert.deepEqual((await a('session')).flags,{mail:false,ai:false,oauth:false})
 await a('send-code',{email:info.email,purpose:'register'},503)
 env.MAIL_FROM='test@example.test';env.RESEND_API_KEY='test-only'
 let code
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
 assert.equal(url,'https://api.resend.com/emails')
 code=JSON.parse(opt.body).text.match(/\d{6}/)[0]
 return Response.json({ok:true})
 })
 await a('send-code',{email:info.email,purpose:'register'})
 await a('register',{...info,code})
 assert.equal((await a('session')).user.verified,true)
 const email=account().email
 await a('send-code',{email,purpose:'change'})
 await a('email',{email,current:info.password,code})
 assert.equal((await a('session')).user.email,email)
 await a('logout',{})
 env.DB.prepare('DELETE FROM limits WHERE hits=?').bind(1).run()
 await a('send-code',{email,purpose:'reset'})
 await a('reset',{email,password:crypto.randomUUID(),code})
 assert.equal((await a('session')).user.email,email)
})
test('完整的前端脚本通过编译，支持学分加权及按项目合并封顶',()=>{
 const src=filename=>readFileSync('web/'+filename,'utf8')
 const scripts=[...src('index.html').matchAll(/script src="([^"]+)"/g)].map(m=>src(m[1]))
 new vm.Script(scripts.join('\n;'))
 const ctx=vm.createContext({})
 vm.runInContext(src('js/data.js')+'\nconst actions={},normalized=s=>s;data=initial();\n'+src('js/academics.js'),ctx)
 const run=s=>vm.runInContext(s,ctx)
 assert.equal(run(`courseStats(parseCourses('课程名称,学分,成绩,绩点\\nA,3,90,4\\nB,1,80,3')).gpa`),3.75)
 assert.equal(run(`estimate([entry({title:'服务',type:'志愿服务',hours:90}),entry({title:'竞赛省级',type:'学科竞赛',level:'省级'}),entry({title:'竞赛国家级',type:'学科竞赛',level:'国家级'})],defaultRules()).total`),10)
})


test('模拟授权平台登录及站点模型，未配置时隐藏功能',async t=>{
 const {browser,env}=fixture(t),req=browser(),base='https://journal.example/api/'
 await req('connect',null,404)
 Object.assign(env,{OIDC_DOMAIN:'authorize.example',OIDC_CLIENT_ID:'demo',OIDC_CLIENT_SECRET:'fixture',MODEL_KEY:'fixture',MODEL_ENDPOINT:'https://model.example/completions'})
 const requests=[]
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
 requests.push(url)
 if(url.endsWith('/oauth/token'))return Response.json({access_token:'test'})
 if(url.endsWith('/userinfo'))return Response.json({sub:'123',email:'verified@example.test',email_verified:true})
 return Response.json({choices:[{message:{content:'{"skills":[]}'}}]})
 })
 const login=await worker.fetch(new Request(base+'connect'),env)
 assert.equal(login.status,302)
 const state=new URL(login.headers.get('location')).searchParams.get('state')
 const call=await worker.fetch(new Request(base+'callback?code=demo&state='+state,{headers:{Cookie:login.headers.get('set-cookie').split(';')[0]}}),env)
 assert.equal(call.status,302)
 const session=await worker.fetch(new Request(base+'session',{headers:{Cookie:call.headers.get('set-cookie').split(';')[0]}}),env)
 assert.equal((await session.json()).user.email,'verified@example.test')
 await req('register',account())
 assert.equal((await req('assist',{text:'整理能力列表',images:[]})).result,'{"skills":[]}')
 assert.equal(requests.length,3)
})
test('证书引用、任职与模糊日期跨设备保存，不进入公开副本',async t=>{
 const {browser}=fixture(t),a=browser(),b=browser(),guest=browser(),info=account()
 await a('register',info)
 const shared={date:'',images:[],files:[],tags:[],edu:[],history:[],type:'其他',area:'normal'}
 const owner={...shared,id:'p1',title:'创新实践',period:'2025-春',identity:{college:'历史院系',className:'原班级'},proofs:[
 {title:'团队奖',number:'A345',location:'文件袋',media:'',targets:['p2'],older:[{title:'旧卡',number:'A123',media:''}]}]}
 const target={...shared,id:'p2',title:'学生工作',date:'2025-04-16',roles:[{post:'部长',since:'2025-04-16'}],attendance:[{date:'2025-04-16',kind:'到岗'}],daysPerWeek:5}
 const data={profile:{year:2024},events:[owner,target],exports:[],start:9,teaching:{大一下学期:{first:'2025-02-17',breaks:'6'}}}
 await a('book',{revision:0,data})
 await b('login',info)
 assert.deepEqual((await b('book')).data,data)
 const result=await a('shares',{title:'实践展示',kind:'portfolio',ids:['p1','p2']})
 const view=await guest('view/'+result.key)
 assert.equal(view.items.length,2)
 for(const story of view.items)for(const key of ['identity','proofs','roles','attendance','teaching'])assert.equal(story[key],undefined)
})
