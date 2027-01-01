import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

function setup(){
 const root={addEventListener(){},setAttribute(){}}
 const c=vm.createContext({document:{...root,querySelector:()=>root},window:root,navigator:{},protect:fn=>fn,FormData,uploaded:new Map(),fileCache:new Map()})
 const run=code=>vm.runInContext(code,c)
 for(const file of ['data','core','events','documents','studio','academics','certificates','intelligence','extraction','navigation','journey','proofs','reading']){
 run(readFileSync(`web/js/${file}.js`,'utf8'))
 }
 run("data=initial();ui={year:0,f:blankFilters(),q:'',month:'',group:'年月',folds:[]}")
 return {c,run}
}
test('模糊日期不存日号，跨月展示与综测统计分开',()=>{
 const {run}=setup()
 run(`data.events=[
 entry({date:'',period:'2025-05',title:'五月',hours:3}),
 entry({date:'',period:'2024-秋',title:'学期'}),
 entry({date:'2025-03-30',end:'2025-05-01',title:'实习',hours:12}),
 entry({date:'2025-04-01',stageStatus:'计划中',hours:22,type:'志愿服务'}),
 entry({date:'2025-04-12',stageStatus:'已取消',hours:6,type:'志愿服务'})]`)
 assert.equal(run("data.events[0].date"),'')
 assert.equal(run("storyDate(data.events[0])"),'2025 年 5 月')
 assert.equal(run("storyDate(data.events[1])"),'2024 年 秋季学期')
 assert.equal(run("storyMonths(data.events[1]).join(',')"),'2024-09,2024-10,2024-11,2024-12,2025-01')
 assert.equal(run("groupList(filtered()).get('2025-04').length"),3)
 assert.equal(run("statsFor(filtered()).hours"),15)
 assert.equal(run("statsFor(filtered()).total"),3)
 assert.equal(run("estimate(data.events,defaultRules()).total"),0)
 assert.equal(run("ui.month='2025-04';statsFor(filtered()).total"),1)
 assert.equal(run("ui.month='';ui.week={start:'2025-05-01'};filtered().length"),1)
 assert.equal(run("weekStart('2025-03-03',3,[2])"),'2025-03-24')
})
test('实习出勤按到岗、远程、半天假和休假折算',()=>{
 const {c}=setup()
 const rows=c.jobCalendar('2025-03-03','2025-03-09','到岗')
 assert.equal(c.attendanceTotals(rows,5).days,5)
 rows[0].kind='远程';rows[1].kind='半天假';rows[2].kind='法定假日';rows[3].kind='请假'
 assert.equal(c.attendanceTotals(rows,5).days,2.5)
 assert.equal(c.attendanceTotals(rows,5).weeks,.5)
 assert.throws(()=>c.jobCalendar('2025-06-10','2025-06-05','到岗'))
})
test('滑动连选可退回，跨筛选修改仍保护已有字段',()=>{
 const {c,run}=setup()
 const ids=['a','b','c','d'],start=new Set(['d'])
 assert.deepEqual([...c.selectionRange(ids,'c','a',start,false)],['d','a','b','c'])
 assert.deepEqual([...c.selectionRange(ids,'c','b',start,false)],['d','b','c'])
 run(`data.events=[entry({id:'a',title:'志愿活动',org:'学院'}),entry({id:'b',title:'竞赛'})];selection=new Set(['a','b']);ui.q='竞赛'`)
 assert.equal(run('filtered().length'),1)
 const fd=new FormData()
 fd.set('org','学校');fd.set('fillOnly','1')
 const changes=c.calculateBulk(c.pickedEntries(),fd)
 assert.equal(changes.result.length,1)
 assert.equal(changes.skipped,1)
 assert.equal(changes.result[0][1].org,'学校')
 fd.delete('fillOnly')
 assert.equal(c.calculateBulk(c.pickedEntries(),fd).replaced,1)
 assert.equal(run('data.events[0].org'),'学院')
})
test('一条事迹多证，其他经历引用新版，旧版不混入导出',()=>{
 const {run}=setup()
 run(`const owner=entry({id:'one',title:'竞赛',images:['旧照','新照'],certificateChoice:'include'})
 const linked=entry({id:'two',title:'展示'})
 data.events=[owner,linked]
 owner.proofs=[{...defaultProof(owner),media:'i1',targets:['two'],older:[{media:'i0',title:'换发前'}]},
 {...defaultProof(owner),title:'最佳创意',media:''}]`)
 assert.equal(run('certificateRows().length'),2)
 assert.equal(run('data.events.length'),2)
 assert.equal(run("withProofs(linked).images.join()"),'新照')
 assert.equal(run("withProofs(owner).images.join()"),'新照')
 assert.equal(run(`const next={images:['新照','旧照']};preserveMediaKeys(owner,next);next.proofs[0].media`),'i0')
 assert.equal(run('next.proofs[0].older[0].media'),'i1')
 assert.equal(run('owner.deleted=123;sharedProofs(linked).length'),0)
 assert.equal(run("delete owner.deleted;owner.certificateChoice='exclude';certificateRows().length"),0)
})
test('分离活动、公示与发证日期，按行置信度组合多张照片',()=>{
 const {c}=setup()
 const pair=c.reconcileReadings([
 {origin:'图一',raw:'团队奖 一等奖\n活动时间：2025年3月2日\n公示日期：2025年4月3日',lines:[{text:'一等奖',confidence:40}]},
 {origin:'图二',raw:'团队奖 二等奖\n发证日：2025年4月15日\n有效期至2028年4月15日',lines:[{text:'二等奖',confidence:99}]}
 ])
 assert.equal(pair.x.date,'2025-03-02')
 assert.equal(pair.choices.date.length,3)
 assert.equal(pair.x.award,'二等奖')
 assert.equal(pair.x.holder,'团队')
 assert.equal(c.holderGuess('优秀组织单位奖'),'组织单位')
 assert.equal(c.holderGuess('优秀学院'),'学院')
 assert.equal(c.holderGuess('李同学获得个人奖'),'个人')
 assert.equal(pair.x.expires,'2028-04-15')
})
test('分隔线与多段 PDF 页码选择可校正',()=>{
 const {c}=setup()
 assert.equal(c.pdfPageNumbers('18、25-27,27',40).join(),'18,25,26,27')
 assert.equal(c.pdfPageNumbers('',12).join(),'1,2,3')
 for(const s of ['0','4-3','4至13','四'])assert.throws(()=>c.pdfPageNumbers(s,12))
 const px=new Uint8Array(160*100*4).fill(255)
 for(let y=0;y<100;y++)for(let x=77;x<83;x++)px[(y*160+x)*4]=0
 assert.equal(c.splitAxis(px,160,100,false)[0],.5)
 assert.equal(c.tiledBoxes(2,2).length,4)
})
test('识别日期不可把证书有效期或活动结束日当开始日期',()=>{
 const {c}=setup()
 const r=c.reconcileReadings([{origin:'证书',raw:'证书有效期：2025年3月8日至2026年3月8日'}])
 assert.equal(r.x.date,'')
 assert.equal(r.x.expires,'2026-03-08')
 assert.equal(c.dateOptions('活动时间：2025年3月1日至2025年3月2日').length,1)
})
test('旧备份仍可用，错误的证明引用和出勤配置被拒绝',()=>{
 const {c}=setup()
 assert.doesNotThrow(()=>c.validateJournalFields({title:'原始经历',date:'2026-01-01'}))
 assert.throws(()=>c.validateJournalFields({proofs:[{targets:'x',older:[]}]}))
 assert.throws(()=>c.validateJournalFields({period:'2025-14'}))
 assert.throws(()=>c.validateJournalFields({daysPerWeek:0,attendance:[{date:'2026-04-01',kind:'到岗'}]}))
})

test('结业证提取实际勾选语种、学习经历和学期，忽略广告与未填写的落款',()=>{
 const {c}=setup()
 const body='海星小语种\n结 业 证 书\n同学于 2026 年 秋 季，参加海星国际视野班\n□ 日语 □ 韩语 □ 法语 □ 德语 ☑ 西班牙语 □ 俄语课程学习\n表现优异，以兹鼓励！\n海星小语种始于1986年\n130天学好小语种\n日期： 年 月 日'
 const v=c.extractMaterial(body,'图片 1')
 assert.equal(v.org,'海星小语种')
 assert.equal(v.title,'海星国际视野班 · 西班牙语结业')
 assert.equal(v.type,'荣誉证书')
 assert.equal(v.holder,'个人')
 assert.equal(v.role,'学员')
 assert.deepEqual([...v.edu],['智育'])
 assert.equal(v.period,'2026-秋')
 assert.match(v.desc,/西班牙语课程/)
 assert.doesNotMatch(v.desc,/日语|韩语|1986|130天/)
 assert.ok(!v.award&&!v.hours&&!v.level&&!v.number&&!v.date)
 const ambiguous=body.replace('☑','□').replace('秋 季','＿ 季')
 assert.equal(c.uncertainCourseYear(ambiguous),'2026')
 assert.equal(c.courseInfo(ambiguous).uncertain,true)
 assert.ok(!c.extractMaterial(ambiguous).period)
 assert.ok(!c.courseInfo(body.replace('□ 韩语','☑ 韩语')).choice)
 const verified=c.reconcileReadings([{raw:ambiguous,selected:'韩语',hasChoices:true,origin:'图片 1'}]).x
 assert.match(verified.title,/韩语/)
 assert.doesNotMatch(verified.desc,/西班牙语/)
 assert.equal(c.uncertainCourseYear('结业证书\n学校创办于2001年'),'')
})
test('落款按原有精度填入，手动日期和结束时间受保护，二次识别只补空项',()=>{
 const {c,run}=setup()
 const x=c.extractMaterial('荣誉证书\n陈同学在2024一2025学年度\n被评为优秀学生干部\n2025年11月')
 assert.equal(x.title,'优秀学生干部')
 assert.equal(x.period,'2025-11')
 assert.equal(x.date,'')
 const current={date:run('today()')}
 const plan=(extra,dirty=[])=>c.recognitionPlan(x,{...current,...extra},new Map(),new Set(dirty),true)
 assert.ok(plan({}).fill.includes('period'))
 for(const extra of [{date:'2023-04-01'},{end:'2027-01-01'},{ongoing:true},{period:'2026-春',date:''}])assert.ok(plan(extra).keep.includes('period'))
 assert.ok(plan({},['date']).keep.includes('period'))
 const v=c.reconcileReadings([{raw:'陈同学在全国大学生数学建模\n竞赛中荣获省级三等奖。\n中国工业与应用数学学会\n创办于2000年3月1日',alternate:'颁发单位：另一所大学\n2025.10.28',origin:'图片 1'}]).x
 assert.equal(v.title,'全国大学生数学建模竞赛')
 assert.equal(v.org,'中国工业与应用数学学会')
 assert.equal(v.date,'2025-10-28')
 assert.equal(v.award,'三等奖')
 assert.equal(v.level,'省级')
 assert.equal(c.extractMaterial('发证单位\n明月大学\n证书编号\nABC-123').number,'ABC-123')
 assert.ok(!c.extractMaterial('有效期至2025年11月').period)
 assert.ok(!c.extractSafe({period:'2025-00'}).period)
 assert.ok(!c.extractSafe({period:'2024-春',date:'2024-03-01'}).period)
})
test('方框轮廓与勾选痕迹分离，空框和多选不产生唯一选项',()=>{
 const {c}=setup()
 const w=760,h=180,n=25
 function row(marks){
 const ink=new Uint8Array(w*h)
 for(let i=0;i<6;i++){
 const x=50+i*100,y=90-i*4
 for(let j=0;j<=n;j++){
 ink[(y+j)*w+x]=ink[(y+j)*w+x+n]=ink[y*w+x+j]=ink[(y+n)*w+x+j]=1
 if(marks.includes(i)){
 const k=18-Math.abs(10-j)
 ink[(y+k)*w+x+j]=ink[(y+k-1)*w+x+j]=1
 }
 }
 }
 return [...c.choiceRow({ink,w,h})].flatMap((v,i)=>v.marked?[i]:[])
 }
 assert.deepEqual(row([]),[])
 assert.deepEqual(row([4]),[4])
 assert.deepEqual(row([1,4]),[1,4])
 assert.ok(c.paperScore({text:'合格证书\n参加课程\n2025年'}).score>c.paperScore({text:'| 1|调|] 心|4'}).score)
})

test('普通话证书分栏与换行重组，不把水印、身份号码和发证时间写成测试信息',()=>{
 const {c}=setup()
 const raw='普 通 话 水 平 测 试\n姓名 示例同学\n等 级 证 书\n性别 女\n身份证号\n000000000000000000\n证明时间：2025-12-22\n测试时间 2025年10月25日\n成 绩 84. 8\n等 级 二级乙等\n测试机构\n海州市语言文字测试中心\n证书编号：870099000001234\n发证单位\n2025 年 12 月 01 日'
 const {x,choices}=c.reconcileReadings([{raw,origin:'图片 1'}])
 assert.equal(x.title,'普通话水平测试等级证书')
 assert.equal(x.score,'84.8')
 assert.equal(x.org,'海州市语言文字测试中心')
 assert.equal(x.award,'二级乙等')
 assert.equal(x.date,'2025-10-25')
 assert.equal(x.issue,'2025-12-01')
 assert.equal(x.number,'870099000001234')
 assert.equal(x.role,'考生')
 assert.equal(x.holder,'个人')
 assert.equal(x.type,'荣誉证书')
 assert.deepEqual([...x.edu],['智育'])
 assert.deepEqual([...x.tags],['普通话','等级证书'])
 assert.ok(!x.level&&!x.end&&!x.hours)
 assert.match(x.desc,/84.8分.*二级乙等/)
 assert.equal(choices.date.length,1)
 assert.doesNotMatch(JSON.stringify(x),/000000000000000000|身份证号|示例同学|性别|2025-12-22/)
 assert.equal(c.extractMaterial(x.text).issue,x.issue)
 assert.equal(c.defaultProof({...x,images:[],dateLabels:c.dateOptions(x.text)}).date,x.issue)
 const plan=c.recognitionPlan(x,{type:'其他',date:'2024-01-03',issue:'2024-02-01',tags:['手工'],score:'80'},new Map(),new Set(['award']),true)
 assert.ok(['score','issue','tags','award','date'].every(k=>plan.keep.includes(k)))
})
test('成绩可推算普通话等级，标注来源，缺日期、低分和其他证书不猜测',()=>{
 const {c}=setup()
 const result=c.extractMaterial('普通话水平测试\n等级证书\n成绩 94.5\n发证日期：2025年3月8日\n证书编号：000000000000000000')
 assert.equal(result.award,'一级乙等')
 assert.match(result.sources.award,/推断/)
 assert.ok(!result.date&&!result.number)
 assert.equal(c.reconcileReadings([{raw:result.text,origin:'图片 1'}]).x.date,'')
 assert.equal(c.mandarinGrade('80'),'二级乙等')
 assert.equal(c.mandarinGrade('87'),'二级甲等')
 assert.equal(c.mandarinGrade('97'),'一级甲等')
 assert.equal(c.mandarinGrade('59.9'),'')
 assert.equal(c.examScore('847'),'')
 assert.equal(c.mandarinPaper('计算机等级证书\n成绩 85.5'),false)
 assert.equal(c.mandarinPaper('普通话水平测试报名通知\n测试时间2026年8月12日'),false)
 const supplied=c.modelFields({title:'普通话水平测试等级证书',text:'姓名 示例同学\n身份证号：000000000000000000',score:88.5,award:'二级甲等',org:'海州市语言文字测试中心',date:'2026-04-15',issue:'2026-05-01',level:'国家级'})
 assert.equal(supplied.score,'88.5')
 assert.equal(supplied.issue,'2026-05-01')
 assert.ok(!supplied.level)
 assert.doesNotMatch(supplied.text,/姓名|身份证|000000/)
})
