import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'

function setup(){
 const ctx=vm.createContext({
 actions:{},protect:f=>f,document:{addEventListener(){}},window:{addEventListener(){}},navigator:{},
 model:null,capabilities:{},fetch:()=>{throw Error('不应调用网络')}
 })
 for(const name of ['data','studio','documents','certificates','intelligence','extraction']){
 vm.runInContext(readFileSync(`web/js/${name}.js`,'utf8'),ctx,{filename:name})
 }
 assert.equal(vm.runInContext('canAI()',ctx),false)
 return ctx
}
const plain=v=>JSON.parse(JSON.stringify(v))
test('没有模型配置也可从中文证书提取字段，标明原文和推断',()=>{
 const c=setup()
 const v=c.extractMaterial('荣 誉 证 书\n李同学在全国大学生数学建模竞赛中荣获省级二 等 奖 。\n主办单位：大学生竞赛组委会\n二〇二五年九月十二日','图片 1')
 assert.equal(v.title,'全国大学生数学建模竞赛')
 assert.equal(v.date,'2025-09-12')
 assert.equal(v.org,'大学生竞赛组委会')
 assert.equal(v.award,'二等奖')
 assert.equal(v.level,'省级')
 assert.equal(v.type,'学科竞赛')
 assert.equal(v.sources.award,'图片 1')
 assert.match(v.sources.type,/推断/)
 assert.deepEqual(plain(v.edu),['智育'])
 assert.equal(v.desc,'')
 assert.equal(c.certificateDocument(v.text),true)
})
test('志愿经历可用口述文字和相对日期，其他时长不算志愿服务',()=>{
 const c=setup()
 const v=c.extractMaterial('昨天参加由校团委主办的社区志愿服务，担任组长，共3.5小时。','文字','2026-03-01')
 assert.equal(v.date,'2026-02-28')
 assert.equal(v.type,'志愿服务')
 assert.equal(v.title,'社区志愿服务')
 assert.equal(v.org,'校团委')
 assert.equal(v.role,'组长')
 assert.equal(v.hours,3.5)
 assert.equal(c.extractMaterial('志愿服务时长：十二小时').hours,12)
 assert.equal(c.extractMaterial('在图书馆学习4小时').hours,undefined)
 assert.equal(c.extractMaterial('我参加了校运动会，未获得一等奖。').award,'')
 assert.equal(c.extractMaterial('  ').title,'')
})
test('日期范围与材料有效期独立，遇到非法日期和缺失日期留空',()=>{
 const c=setup()
 const x=c.extractMaterial('活动时间：2024年2月28日至3月2日\n证书有效期至2027年6月30日')
 assert.equal(x.date,'2024-02-28')
 assert.equal(x.end,'2024-03-02')
 assert.equal(x.expires,'2027-06-30')
 assert.equal(c.extractMaterial('二 @ 〇 二五年九月十二日').date,'2025-09-12')
 for(const invalid of ['2025年2月29日','2025年7月','有效期至2027年4月1日','出生日期：2003年3月5日','2025-11-31','2025年12月年度考评'])assert.equal(c.extractMaterial(invalid).date,'',invalid)
 assert.equal(c.extractMaterial('活动时间：2024-10-08 至 2024-10-12').end,'2024-10-12')
 assert.equal(c.extractMaterial('有效期：2024年5月1日至2026年5月1日').expires,'2026-05-01')
})
test('批量保守归组，通用标题、不同奖项、编号或无日期的材料独立保留',()=>{
 const c=setup()
 const input=['荣誉证书','荣誉证书','活动名称：大学生算法设计大赛\n一等奖','活动名称：大学生算法设计大赛\n一等奖','活动名称：大学生算法设计大赛\n二等奖','证书编号：H000001','证书编号：H000001','证书编号：H000002','活动名称：大学生算法设计大赛','活动名称：大学生算法设计大赛']
 const items=input.map((s,i)=>c.extractMaterial(s+(i<5?'\n2025年6月7日':'')))
 assert.deepEqual(plain(c.materialGroups(items)),[[0],[1],[2,3],[4],[5,6],[7],[8],[9]])
})
test('同一批仅加载一次中文模型，单图失败继续，结束时释放资源',async()=>{
 const c=setup()
 let starts=0,stops=0
 c.resizeImage=async src=>({src})
 c.openChineseReader=async()=>{
 starts++
 return {recognize:async src=>{if(src==='bad')throw Error('格式错误');return {data:{text:src}}},terminate:async()=>{stops++}}
 }
 assert.equal((await c.readLocalMaterials([],()=>true,()=>{})).length,0)
 assert.equal(starts,0)
 const jobs=c.materialJobs({images:['志愿服务 3 小时','bad','活动 名称：社区义诊'],files:[{name:'原件.jpeg',src:'copy'}]})
 const found=await c.readLocalMaterials(jobs,()=>true,()=>{})
 assert.equal(found.length,3)
 assert.equal(found[1].failed,true)
 assert.equal(starts,1)
 assert.equal(stops,1)
 const x=c.mergeSuggestions(found.map(row=>c.extractMaterial(row.raw,row.origin)))
 assert.equal(x.title,'社区义诊')
 assert.equal(x.sources.title,'图片 3')
 assert.equal(x.hours,3)
})
test('增强结果共用字段校验，排除非法日期、未知类型及越界时长',()=>{
 const c=setup(),v=c.extractSafe({date:'2025-02-29',end:'2025-05-01',type:'无',level:'未知',hours:3000,edu:['体育','无'],award:'一等奖'})
 assert.equal(v.date,'')
 assert.equal(v.end,undefined)
 assert.equal(v.type,undefined)
 assert.equal(v.level,undefined)
 assert.equal(v.hours,undefined)
 assert.deepEqual(plain(v.edu),['体育'])
 assert.equal(v.award,'一等奖')
})

test('照片直接填充空字段，已编辑和有意清空的内容不覆盖',()=>{
 const c=setup(),day=vm.runInContext('today()',c)
 const x=c.extractMaterial('比赛名称：算法设计大赛\n主办单位：计算机协会\n省级二等奖\n活动日期：2025年5月4日\n证书编号：XK250504')
 assert.equal(x.number,'XK250504')
 const before={title:'手填标题',org:'',award:'',type:'其他',edu:[],date:day}
 const p=c.recognitionPlan(x,before,new Map(),new Set(['award']),true)
 assert.deepEqual([...p.fill].sort(),['date','edu','level','number','org','type'])
 assert.deepEqual([...p.keep].sort(),['award','title'])
 const latest={...before,title:'之前自动填写'}
 const prev=new Map([['title',latest.title]])
 assert.ok(c.recognitionPlan(x,latest,prev,new Set(),true).fill.includes('title'))
 assert.ok(c.recognitionPlan(x,latest,prev,new Set(['title']),true).keep.includes('title'))
 assert.ok(c.recognitionPlan(x,latest,prev,new Set(),false).keep.includes('date'))
})
test('时间精度、持续至今和已有日期受到保护，日期冲突不影响其他识别结果',()=>{
 const c=setup()
 const result=c.extractMaterial('活动名称：社区志愿服务\n活动时间：2025年4月5日至4月7日\n服务时长：8小时')
 const check=(fields,manual=[])=>c.recognitionPlan(result,fields,new Map(),new Set(manual),true)
 const p=check({period:'2025-04',date:''})
 assert.ok(p.keep.includes('date')&&p.keep.includes('end'))
 assert.ok(p.fill.includes('hours'))
 assert.ok(check({ongoing:true,date:'2025-04-01'}).keep.includes('end'))
 assert.ok(check({date:'2025-05-08'}).keep.includes('end'))
 assert.ok(check({date:vm.runInContext('today()',c),end:'2024-02-03'}).keep.includes('date'))
})
