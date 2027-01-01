import {storage} from './local.mjs'
import {createServer} from 'node:http'
import {Readable} from 'node:stream'
import './build.mjs'
import {pathToFileURL} from 'node:url'
const {default:worker}=await import(pathToFileURL(process.cwd()+'/dist/server/index.js'))
const env=storage('.local')
const args=process.argv.slice(2)
const port=Number(args.includes('--port')?args[args.indexOf('--port')+1]:process.env.PORT||5173)
createServer(async(req,res)=>{
 try{
 const init={method:req.method,headers:req.headers}
 if(!['GET','HEAD'].includes(req.method)){init.body=Readable.toWeb(req);init.duplex='half'}
 const host=req.headers['x-forwarded-host']||req.headers.host
 const proto=req.headers['x-forwarded-proto']||'http'
 const request=new Request(proto+'://'+host+req.url,init)
 const r=await worker.fetch(request,env)
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(Buffer.from(await r.arrayBuffer()))
 }catch{res.writeHead(500);res.end()}
}).listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Journal preview ready on port '+port))
