import {owner} from '../owner'
import {getDb} from '@/db'
import {cases} from '@/db/schema'
import {parseCases} from '../../cases'
import {eq} from 'drizzle-orm'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 const user=await owner(req)
 if(!user)return new Response(null,{status:401})
 const all=await getDb().select().from(cases).where(eq(cases.owner,user))
 return Response.json(all.map(x=>JSON.parse(x.content)),{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(req:Request){
 const user=await owner(req)
 if(!user||!req.headers.get('content-type')?.includes('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403})
 const raw=await req.text()
 if(raw.length>180000)return new Response(null,{status:413})
 let rows:string[][]
 try{rows=parseCases(raw)}catch{return new Response(null,{status:400})}
 const db=getDb()
 const added=await db.insert(cases).values(rows.map(row=>({key:user+':'+row[0].replace(/\s+/g,''),owner:user,content:JSON.stringify(row)}))).onConflictDoNothing().returning({content:cases.content})
 return Response.json(added.map(x=>JSON.parse(x.content)),{headers:{'Cache-Control':'no-store'}})
}
