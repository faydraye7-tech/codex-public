import {owner} from '../owner'
import { getDb } from '@/db'
import { days } from '@/db/schema'
import { eq,and } from 'drizzle-orm'
export const dynamic='force-dynamic'
const fail=(status:number)=>new Response(null,{status})
export async function GET(req:Request){
 const user=await owner(req)
 if(!user)return fail(401)
 const all=await getDb().select().from(days).where(eq(days.owner,user))
 return Response.json(all.map(x=>({...JSON.parse(x.content),version:x.version})),{headers:{'Cache-Control':'private, no-store'}})
}
export async function POST(req:Request){
 const user=await owner(req)
 if(!user)return fail(401)
 if(!req.headers.get('content-type')?.includes('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return fail(403)
 const raw=await req.text()
 if(raw.length>185000)return fail(413)
 const d=JSON.parse(raw)
 if(!/^[a-z0-9-]{1,64}$/.test(d.id)||!Number.isSafeInteger(d.version)||d.version<0||typeof d.title!=='string'||!d.title.trim()||!Array.isArray(d.qs)||d.qs.length!==3||!d.qs.every((x:any)=>typeof x.answer==='string'&&typeof x.reason==='string')||!Array.isArray(d.tags)||!d.tags.length||!/^\d{4}-\d\d-\d\d$/.test(d.date)||!(d.level>=1&&d.level<=5))return fail(400)
 const key=user+':'+d.id,db=getDb(),version=d.version+1
 const row={key,owner:user,content:raw,version}
 const result=d.version===0?await db.insert(days).values(row).onConflictDoNothing().returning({v:days.version}):await db.update(days).set({content:raw,version}).where(and(eq(days.key,key),eq(days.version,d.version),eq(days.owner,user))).returning({v:days.version})
 return result.length?Response.json({version}):fail(409)
}
