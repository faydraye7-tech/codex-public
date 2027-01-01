import {env} from "cloudflare:workers";
const types=["image/jpeg","image/png","image/webp","image/gif"];
export async function POST(req:Request){
 try{
 const form=await req.formData();const file=form.get("image");
 if(!(file instanceof File)||!types.includes(file.type)||file.size>8*1024*1024)return Response.json({error:"请选择 8MB 以内的 PNG、JPG、WebP 或 GIF 图片"},{status:400});
 const key=crypto.randomUUID();await env.BUCKET!.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type}});
 return Response.json({url:"/api/screenshots?id="+key});
 }catch(e){console.error(e);return Response.json({error:"上传失败"},{status:500})}
}
export async function GET(req:Request){
 const key=new URL(req.url).searchParams.get("id")||"";
 if(!/^[0-9a-f-]{36}$/.test(key))return new Response(null,{status:404});
 const obj=await env.BUCKET!.get(key);
 if(!obj)return new Response(null,{status:404});
 return new Response(obj.body,{headers:{"Content-Type":obj.httpMetadata?.contentType||"application/octet-stream","X-Content-Type-Options":"nosniff","Cache-Control":"private, max-age=86400"}});
}
