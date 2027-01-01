export type Quiz={prompt:string,options?:string[],key?:string,solution?:string,words?:string[],answer:string,reason:string,mark:string,depth:string,note:string,fixed?:string,review?:string}
export type Day={id:string,version:number,date:string,title:string,tags:string[],area:string,level:number,body:string,qs:Quiz[],feedback:string,kind:string,focus?:string,updated?:number,source?:string,manual?:number,feel?:string,hidden?:boolean}
export const blank=(prompt=''):Quiz=>({prompt,answer:'',reason:'',mark:'',depth:'',note:''})
export function empty(date:string,level:number):Day{return {id:'',version:0,date,title:'',tags:[],area:'',level,body:'',qs:[blank(),blank(),blank()],kind:'自主记录',feedback:''}}
// Private submissions belong to the signed-in user. Fresh installations start empty.
export const history:Day[]=[]
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
export const graded=(d:Day)=>d.qs.filter(q=>q.mark&&q.answer.trim()).length
export const correct=(d:Day)=>d.qs.filter(q=>q.mark==='正确'&&q.answer.trim()).length
export const solid=(q:Quiz)=>!!q.answer.trim()&&q.mark==='正确'&&!!q.reason.trim()&&q.depth==='充分'
export const weak=(q:Quiz)=>q.mark&&q.answer.trim()&&!solid(q)&&!q.fixed
export const state=(d:Day)=>!graded(d)?(d.qs.some(q=>q.answer.trim())?'待批改':'待反馈'):graded(d)<3?'待补全':correct(d)<3?'待巩固':d.qs.every(solid)?'已掌握':'初步理解'
export function verdict(d?:Day){
 if(!d)return {level:3,why:'先用三道题了解起点。',track:0}
 const n=graded(d),c=correct(d),k=d.qs.filter(solid).length
 const hard=d.feel==='有挑战'
 const delta=n<3?0:c<=1||hard?-.5:c===3&&k===3?.5:0
 const level=n===3&&d.manual?d.manual:Math.max(1,Math.min(5,d.level+delta))
 const why=n<3?'还没有三道题的完整批改，保留原难度，理解程度待确认。':d.manual?d.feedback:hard?'你觉得有挑战，下一篇增加拆解步骤。':c<=1?'先降低半级，用具体案例梳理容易混淆的概念。':c<3?'有判断需要修正，保持难度，增加对照案例。':k<3?'答案都对，部分理由仍需补充。保持难度，练习解释判断的依据。':'三道题的答案和理由都很充分，下一篇增加独立迁移。'
 const i=d.qs.findIndex(q=>q.mark==='错误'||q.mark==='部分正确')
 return {level,why,track:i>=0?i+1:!n?0:d.qs[2].depth==='部分'?3:d.qs.findIndex(q=>!solid(q))+1}
}
export function grade(q:Quiz):Quiz{
 const answer=q.answer.trim(),why=q.reason.trim()
 if(!q.key||!answer)return q
 const right=q.key===answer
 const hits=(q.words||[]).filter(k=>why.includes(k))
 const rich=right&&hits.length>=2&&why.length>=12&&!/不知道|不确定答案|瞎猜|随便/.test(why)&&/因为|所以|如果|导致|意味着|由于|只有|说明|才|无法|因此|不能|使得|则|从而|可能|相比|而|通过|等于|大于|小于|需要|假如|并不|推翻|[=＝÷×]/.test(why)
 return {...q,mark:right?'正确':'错误',depth:!why?'待补充':rich?'充分':'部分',note:(right?'判断正确。':'再看一下判断依据。')+q.solution+(!why?' 请补写理由。':rich?' 理由包含关键关系，请对照解析自查。':' 建议在理由中解释关键条件与结论的联系。')}
}
