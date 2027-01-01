import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {storage} from '../scripts/local.mjs'
import worker from '../worker/index.js'


test('独立档案、私有图片、换设备、冲突、退出、找回密码',async t=>{
 const root=mkdtempSync('.local-test-'),env=storage(root)
 t.after(()=>{env.close();rmSync(root,{recursive:true,force:true})})
 const site='https://journal.example'
 function device(){
 let cookie='',account=''
 return async (path,method='GET',obj=null,status=200)=>{
 const req=new Request(site+'/api/'+path,{method,headers:{Cookie:cookie,Origin:site,'Content-Type':'application/json','X-Shiguang':'1','X-Account':account},body:obj&&JSON.stringify(obj)})
 const res=await worker.fetch(req,env)
 assert.equal(res.status,status,method+' '+path)
 if(res.headers.has('Set-Cookie')){
   const value=res.headers.get('Set-Cookie')
   assert.match(value,/HttpOnly; Secure; SameSite=Lax/)
   cookie=value.split(';')[0]
 }
 if(res.headers.get('Content-Type').startsWith('image/'))return res.arrayBuffer()
 const result=await res.json()
 if(result.id)account=result.id
 return result
 }}
 const first=device(),second=device(),other=device()
 const a={email:'testone@example.test',password:crypto.randomUUID()},b={email:'testtwo@example.test',password:crypto.randomUUID()}
 assert.equal((await first('session')).user,null)
 await first('book','GET',null,401)
 const profile=await first('register','POST',a)
 assert.ok(profile.recovery)
 const path='/api/photo/'+profile.id+'/'+'a'.repeat(32)
 const data={profile:{name:'自测一',year:2024,avatar:path},events:[{id:'x1',title:'志愿服务',date:'2025-09-01',images:[],tags:[],edu:[]}],start:9,exports:[]}
 const uploads={['a'.repeat(32)]:'data:image/jpeg;base64,/9j/2Q=='}
 assert.equal((await first('book','PUT',{data,uploads,revision:0})).revision,1)
 await second('register','POST',b)
 assert.equal((await second('book')).data,null)
 await second(path.slice(5),'GET',null,404)
 const data2={...data,profile:{name:'自测二',year:2026},events:[]}
 await second('book','PUT',{data:data2,revision:0})
 assert.deepEqual((await second('book')).data,data2)
 await other('login','POST',a)
 assert.deepEqual((await other('book')).data,data)
 assert.equal((await other(path.slice(5))).byteLength,4)
 await first('book','PUT',{data,revision:1})
 await other('book','PUT',{data,revision:1},409)
 await first('logout','POST',{})
 assert.equal((await first('session')).user,null)
 await first('login','POST',b)
 assert.deepEqual((await first('book')).data,data2)
 const a2={email:a.email,password:crypto.randomUUID()}
 const fresh=await first('reset','POST',{...a2,recovery:profile.recovery})
 assert.notEqual(fresh.recovery,profile.recovery)
 assert.deepEqual((await first('book')).data,data)
 assert.equal((await other('session')).user,null)
 await other('login','POST',a2)
 assert.equal((await other('book')).revision,2)
 await first('book','PUT',{data:{...data,profile:{name:'自测一',year:2024}},revision:2})
 await other(path.slice(5),'GET',null,404)
})

