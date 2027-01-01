export const fields=['主题','学科','概念一','概念二','引入问题','具体案例','机制解释','正确判断','易错判断','条件变化题','正确结论','干扰结论','迁移情境','合理做法','错误做法','理由关键词']
export const requestCases='请根据以上难度与已学记录，改为给我扩充 5 个新的跨学科教学案例。核对事实，采用假设数据，避免出现重复主题。只返回一个标准 JSON 数组，每项是一个中文对象，必须完整包含以下字段且值都是非空字符串：'+fields.join('、')+'。主题用简短的概念名，具体案例与机制解释合计 500 至 800 字，易错判断要与正确判断构成互斥的选项，条件变化题对应正确结论与干扰结论，迁移情境对应合理做法与错误做法。选项不加序号。理由关键词用空格分隔至少八个词。'
export function parseCases(raw:string){
 const data=JSON.parse(raw.trim().replace(/^```(?:json)?/i,'').replace(/```$/,''))
 if(!Array.isArray(data)||!data.length||data.length>20)throw Error()
 const rows=data.map(o=>fields.map((k,i)=>{
 const s=o[k]
 if(typeof s!=='string'||!s.trim()||s.length>(i===0?50:5000))throw Error()
 return s.trim()
 }))
 if(rows.some(a=>a[7]===a[8]||a[10]===a[11]||a[13]===a[14]||a[15].split(/\s+/).length<2))throw Error()
 return rows
}
