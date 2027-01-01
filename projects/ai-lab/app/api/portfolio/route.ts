import {env} from "cloudflare:workers";
import {seeds,enrichPortfolio} from "../../../lib/portfolio";
export const dynamic="force-dynamic";
export async function GET(){
 try{
  const row=await env.DB!.prepare("SELECT content, revision FROM portfolio WHERE id = 1").first<{content:string;revision:number}>();
  return Response.json(row?{projects:enrichPortfolio(JSON.parse(row.content)),revision:row.revision}:{projects:seeds,revision:0},{headers:{"Cache-Control":"no-store"}});
 }catch(e){console.error(e);return Response.json({error:"无法读取档案"},{status:503})}
}
export async function PUT(req:Request){
 try{
  const {projects,revision}=await req.json() as {projects:typeof seeds;revision:number};
  if(!Array.isArray(projects)||projects.length>200||!Number.isInteger(revision)||projects.some(p=>!p.id||!p.title||!Array.isArray(p.timeline)||!Array.isArray(p.links)||!Array.isArray(p.images)))return Response.json({error:"档案格式错误"},{status:400});
  const content=JSON.stringify(projects);
  if(new TextEncoder().encode(content).length>800000)return Response.json({error:"文字档案过大"},{status:400});
  const db=env.DB!;
  const result=revision===0?await db.prepare("INSERT OR IGNORE INTO portfolio(id, content, revision) VALUES (1, ?, 1)").bind(content).run():await db.prepare("UPDATE portfolio SET content = ?, revision = revision + 1 WHERE id = 1 AND revision = ?").bind(content,revision).run();
  if(!result.meta.changes)return Response.json({error:"档案已在其他窗口更新，请刷新后重试"},{status:409});
  return Response.json({revision:revision+1});
 }catch(e){console.error(e);return Response.json({error:"保存失败，请重试"},{status:500})}
}
