import {Project} from "../lib/portfolio";
import {EnglishContent,getEnglish} from "../lib/english";
const labels=[["title","Project title"],["subtitle","Subtitle"],["description","Overview"],["motivation","Inspiration & problem"],["role","My contribution"],["ai","AI involvement"],["outcome","Outcomes"],["next","Next steps"]] as const;
export default function EnglishEditor({project,onChange}:{project:Project;onChange:(v:EnglishContent)=>void}){
 const content=getEnglish(project);
 function set<K extends keyof EnglishContent>(k:K,v:EnglishContent[K]){onChange({...content,[k]:v})}
 function timelineChange(i:number,key:"date"|"title"|"body",v:string){const timeline=project.timeline.map((t,j)=>content.timeline?.[j]||{date:t.date,title:"",body:""});timeline[i]={...timeline[i],[key]:v};set("timeline",timeline)}
 return <div className="translation-editor"><p className="translation-note">English translations share the same project record. 未填写的英文会显示中文原文；修改中文后请同步检查英文。</p>
 {labels.map(([key,label])=><label key={key}>{label}<small className="source-text">{project[key]||"No Chinese source yet"}</small>{key==="title"||key==="subtitle"?<input value={content[key]||""} onChange={e=>set(key,e.target.value)}/>:<textarea value={content[key]||""} onChange={e=>set(key,e.target.value)}/>}</label>)}
 <div className="editor-section"><h3>Iteration timeline</h3>{project.timeline.map((t,i)=><div className="edit-item" key={i}><small className="source-text">{t.date} · {t.title}<br/>{t.body}</small><label>Date or phase<input value={content.timeline?.[i]?.date||t.date} onChange={e=>timelineChange(i,"date",e.target.value)}/></label><label>Milestone title<input value={content.timeline?.[i]?.title||""} onChange={e=>timelineChange(i,"title",e.target.value)}/></label><label>Process and feedback<textarea value={content.timeline?.[i]?.body||""} onChange={e=>timelineChange(i,"body",e.target.value)}/></label></div>)}{!project.timeline.length&&<p>Add milestones in 中文内容 first.</p>}</div>
 <div className="editor-section"><h3>Project links</h3>{project.links.map((l,i)=><label key={i}>{l.label}<small className="source-text">{l.url}</small><input placeholder="English link label" value={content.linkLabels?.[l.url]||""} onChange={e=>set("linkLabels",{...content.linkLabels,[l.url]:e.target.value})}/></label>)}{!project.links.length&&<p>Add links in 中文内容 first.</p>}</div>
 <div className="editor-section"><h3>Screenshot captions</h3>{project.images.map((im,i)=><label key={i}><img className="thumb" src={im.url} alt={im.caption}/>{im.caption}<input placeholder="English caption" value={content.imageCaptions?.[im.url]||""} onChange={e=>set("imageCaptions",{...content.imageCaptions,[im.url]:e.target.value})}/></label>)}{!project.images.length&&<p>Upload screenshots in 中文内容 first.</p>}</div>
 </div>
}
