import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
async function route(req:Request){
 const id=req.headers.get('oai-authenticated-user-id'),b=env.BUCKET
 if(!id||!b)return reply({error:'请从私人站点登录后再试。'},401)
 const prefix='life/v1/'+encodeURIComponent(id)+'/'
 if(req.method==='GET'){
  const key=new URL(req.url).searchParams.get('key')
  if(key){
   if(!/^(save|reply)\/[a-zA-Z0-9_-]{1,90}$/.test(key))return reply({error:'编号错误'},400)
   const item=await b.get(prefix+key)
   if(!item)return reply({error:'尚无记录。'},404)
   return new Response(item.body,{headers:{'Cache-Control':'no-store','Content-Type':'application/json'}})
  }
  const options={prefix:prefix+'save/',limit:500,include:['customMetadata']};let list=await b.list(options)
  return reply(list.objects.map(o=>({key:o.key.slice(prefix.length),at:o.uploaded,title:decodeURIComponent(o.customMetadata?.title||'存档')})).reverse())
 }
 if(req.headers.get('X-Life-Request')!=='1'||req.headers.get('Sec-Fetch-Site')==='cross-site')return reply({error:'不接受此请求'},403)
 const s=await req.text();if(s.length>20000000)return reply({error:'云档过大，请使用本机导出。'},413)
 const body=JSON.parse(s)
 if(req.method==='DELETE'&&/^save\/[a-zA-Z0-9_-]{1,90}$/.test(body.key)){await b.delete(prefix+body.key);return reply({ok:true})}
 if(body.scene&&typeof body.scene==='object'&&s.length<65000&&/^[a-zA-Z0-9_-]{5,80}$/.test(body.request)){
  await b.put(prefix+'request',s);return reply({ok:true})}
 if(body.cancel&&/^[a-zA-Z0-9_-]{5,80}$/.test(body.cancel)){
 const item=await b.get(prefix+'request')
 if(item&&JSON.parse(await item.text()).request===body.cancel)await b.delete(prefix+'request')
 await b.delete(prefix+'reply/'+body.cancel);return reply({ok:true})}
 if(body.g?.me&&body.version===1){
  const key='save/'+Date.now()+'-'+crypto.randomUUID()
  await b.put(prefix+key,s,{customMetadata:{title:encodeURIComponent(String(body.title).slice(0,48))}})
  return reply({ok:true,key})
 }
 return reply({error:'请核对存档或缩短剧情摘要。'},400)
}
export async function GET(r:Request){return route(r)}
export async function POST(r:Request){return route(r)}
export async function DELETE(r:Request){return route(r)}
