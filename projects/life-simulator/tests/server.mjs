import {build} from 'esbuild'
import assert from 'node:assert/strict'
const db=new Map()
globalThis.vault={
 async get(k){return db.has(k)?{body:db.get(k).s,text:async()=>db.get(k).s}:null},
 async put(k,s,opt){if(opt?.onlyIf&&db.has(k))return null;db.set(k,{s,m:opt?.customMetadata});return {key:k}},
 async list({prefix}){return {objects:[...db.keys()].filter(k=>k.startsWith(prefix)).map(k=>({key:k,uploaded:'test',customMetadata:db.get(k).m}))}},
 async delete(k){db.delete(k)}
}
async function route(p){let src=await build({entryPoints:['app/'+p+'/route.ts'],bundle:true,format:'esm',write:false,plugins:[{name:'memory',setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'mock',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const env={BUCKET:globalThis.vault}'}))}}]});return import('data:text/javascript;base64,'+Buffer.from(src.outputFiles[0].text).toString('base64'))}
let api=await route('api/vault'),mcp=await route('mcp')
function req(body,id='one',key='',method='POST'){return new Request('https://localhost/'+key,{method,headers:{'X-Life-Request':'1',...(id?{'oai-authenticated-user-id':id}:{})},body:body?JSON.stringify(body):undefined})}
let post=async(body,id)=>api.POST(req(body,id)),read=async(id,key)=>api.GET(req(null,id,key,'GET')),rpc=async(method,params={},id='one')=>(await (await mcp.POST(req({jsonrpc:'2.0',id:1,method,params},id))).json()).result
assert.equal((await post({version:1,g:{me:{}}},'')).status,401)
let s={version:1,title:'测试',g:{me:{id:1}}},k=(await(await post(s)).json()).key
assert.deepEqual((await(await read('one','?key='+k)).json()),s)
assert.equal((await read('two','?key='+k)).status,404)
assert.equal((await(await read('one')).json())[0].title,'测试')
assert.equal((await rpc('tools/list')).tools.length,2)
let call=(name,args,id)=>rpc('tools/call',{name,arguments:args},id)
await post({scene:{action:'测试场景'},request:'turn0'})
assert((await call('read_life_scene')).content[0].text.includes('测试场景'))
assert(!(await call('read_life_scene',{},'two')).content[0].text.includes('测试场景'))
let a={prose:'测试',minutes:15,request:'turn0'}
assert((await call('suggest_life_turn',{...a,request:'other'})).isError)
await call('suggest_life_turn',a);await call('suggest_life_turn',{...a,prose:'重复'})
assert.deepEqual((await(await read('one','?key=reply/turn0')).json()),a)
await post({cancel:'turn0'});assert.equal((await read('one','?key=reply/turn0')).status,404)
console.log('Vault + MCP with mock storage OK: ownership, revisions, duplicate draft and cancel')
