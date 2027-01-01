"use strict"
// Keep word boundaries within Latin names, while undoing OCR spacing in Chinese.
function materialText(value){
 return String(value||'').slice(0,20000).normalize('NFKC').split(/\r?\n/)
 .map(s=>s.trim().replace(/\s+/g,' ').replace(/(?<=[\u3400-\u9fff〇○0-9]) (?=[\u3400-\u9fff〇○0-9])/g,'').replace(/ *: */g,':'))
 .filter(Boolean).join('\n')
}
function validExtractionDate(v){
 return typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&v>='1900-01-01'&&v<='2100-12-31'&&iso(days(v))===v
}
function materialNumber(value){
 const digits='零一二三四五六七八九'
 const s=value.replace(/[〇○Ｏ]/g,'零').replace(/两/g,'二').replace(/[零一二三四五六七八九]/g,c=>digits.indexOf(c))
 const [high,low]=s.split('十')
 return low==null?Number(high):Number(high||1)*10+Number(low||0)
}
const unrelatedDate=/(?:出生|生日|报名|申请|创立|建校|创办|成立|始于|创建|创校|建于)(?:日期|时间)?[自于:\s]*$/
function materialDates(text,ref){
 const s=text.replace(/([零〇○一二三四五六七八九十\d])[\s_]+(?=[年月日号]|[./-]\d)/g,'$1').replace(/([年月./-])[\s_]+(?=[〇一二三四五六七八九十\d])/g,'$1').replace(/([一二])\s*[@oO]\s*([〇○零一二三四五六七八九]{2,3}年)/g,(_,a,b)=>a+(b.length===3?'〇':'')+b).replace(/[零〇○一二三四五六七八九十两\d]{1,4}(?=年|月|日|号)/g,v=>String(materialNumber(v)))
 const result={}
 const datePattern=/(?<!\d)((?:19|20|21)\d\d)[年./-](\d{1,2})[月./-](\d{1,2})(?!\d)[日号]?/g
 let m
 while((m=datePattern.exec(s))){
 const value=`${m[1]}-${pad(m[2])}-${pad(m[3])}`
 if(!validExtractionDate(value))continue
 const before=s.slice(Math.max(0,m.index-16),m.index)
 const validity=/(?:有效期(?:截止)?|有效[至到]|到期(?:时间|日期)?|失效日期|截止日期)[至到自为:\s]*$/.test(before)
 if(unrelatedDate.test(before))continue
 if(/(?:结束|终止)(?:日期|时间)?[:\s]*$/.test(before)){result.end=value;continue}
 const range=s.slice(m.index+m[0].length).match(/^\s*(?:至|到|[-~—–]+)\s*(?:(\d{4})[年./-])?(?:(\d{1,2})[月./-])?(\d{1,2})(?!\d)[日号]?/)
 if(range){
 const end=`${range[1]||m[1]}-${pad(range[2]||m[2])}-${pad(range[3])}`
 if(validExtractionDate(end)&&end>=value){
 if(validity)result.expires=end
 else {result.date=value;result.end=end}
 }
 datePattern.lastIndex+=range[0].length
 }else if(validity)result.expires=value
 else if(!result.date||/(活动日期|比赛日期|开始日期|活动时间|服务日期)[:\s]*$/.test(before))result.date=value
 }
 const relative=s.match(/昨天|今天|前天|明天|[上本这下]周[一二三四五六日天]|(?:今年|去年|明年)\d{1,2}月\d{1,2}[日号]?/)
 if(!result.date&&relative&&validExtractionDate(ref)){
 const date=parseDatePhrase(relative[0].replace('号','日'),ref)
 if(date)result.date=date
 }
 if(!result.date){
 // Keep the precision on the document. A bare year or an invalid day
 // must never be expanded to a date.
 for(const m of s.matchAll(/(?<!\d)(19\d\d|20\d\d|2100)年[\s_]*([春秋])(?:季(?:学期|班)?|学期)|(?<!\d)(19\d\d|20\d\d|2100)年(0?[1-9]|1[0-2])月(?!\s*[\d一二三四五六七八九十年日号])/g)){
 const prefix=s.slice(Math.max(0,m.index-15),m.index)
 if(unrelatedDate.test(prefix)||/(?:有效|失效|到期|截止|结束|至|起止).{0,5}$/.test(prefix))continue
 result.period=m[1]?m[1]+'-'+m[2]:m[3]+'-'+pad(m[4])
 break
 }
 }
 return result
}
// Only take a language from an explicit tick, a verified box crop or a
// single unambiguous course name. The first printed option is not a choice.
const subjectNames=/西班牙语|葡萄牙语|意大利语|阿拉伯语|荷兰语|俄语|韩语|法语|日语|德语|英语|泰语|越南语|汉语|中文|朝鲜语|日文|韩文|法文|德文/g
function courseLanguage(value){
 const choices=materialText(value).replace(/\s/g,'').match(subjectNames)||[]
 return choices.length===1?choices[0]:''
}
function courseInfo(text,selected='',hasChoices=false){
 const compact=text.replace(/\s/g,'')
 if(!/结业证|结课证|培训合格证|课程学习|参加.{2,20}(?:培训班|研修班|视野班)|培训结业/.test(compact))return null
 const subjects=compact.match(subjectNames)||[]
 const ticks=[...compact.matchAll(/[✓✔☑√✅]\s*([\u3400-\u9fff]{2,6})/g)].map(m=>courseLanguage(m[1])).filter(Boolean)
 const single=!hasChoices&&!ticks.length&&!/[□☐口]{1}(?=.{0,5}语)/.test(compact)&&/(?:课程名称:|学习|参加|培训|课程)/.test(compact)
 const choice=selected||(!hasChoices&&ticks.length===1?ticks[0]:single?courseLanguage(compact):'')
 const course=compact.match(/(?:参加了?|参与了?|完成了?|就读于|课程名称:)([^,。:;!□☑√✓✔口]{2,34}?(?:培训班|研修班|视野班|训练营|学习班|提高班|强化班|进阶班|基础班|夏令营|课程))/)?.[1]
 const brand=text.split('\n').map(s=>s.replace(/^[^一-龥]+|[^一-龥]+$/g,'')).find(s=>/^[一-龥]{2,14}(?:小语种|外语学校|外国语学校|教育集团|培训学校|语言中心|培训中心|教育科技有限公司)$/.test(s))||
 compact.match(/([一-龥]{2,10}(?:小语种|外语学校|培训学校|培训中心))(?=始于|创办于|成立于)/)?.[1]
 const result=compact.match(/表现(?:十分)?(?:优异|优秀|突出|良好)|成绩(?:优异|优秀|合格)|考核合格|顺利结业/)?.[0]
 const completed=/结业证|结课证|培训结业|顺利结业/.test(compact)
 const topic=[course,choice&&!course?.includes(choice)?choice:null].filter(Boolean).join(' · ')
 return {course,choice,brand,result,completed,topic,uncertain:!choice&&(subjects.length>1||hasChoices)}
}
function uncertainCourseYear(source){
 source=materialText(source)
 if(!courseInfo(source))return ''
 const years=new Set()
 for(const m of source.matchAll(/(?<!\d)(20\d\d)年/g)){
 const prefix=source.slice(Math.max(0,m.index-14),m.index)
 if(!unrelatedDate.test(prefix)&&!/(?:有效|失效|到期|截止|结束|创办|成立|建校|始于).{0,6}$/.test(prefix))years.add(m[1])
 }
 return years.size===1?[...years][0]:''
}
function readTraining(x,info,inferred,explicit){
 const {course,choice,brand,result,completed,topic}=info
 const suggest=(k,v)=>{x[k]=v;inferred.add(k)}
 if(!explicit&&topic)suggest('title',topic+(completed?'结业':''))
 if(!x.org&&brand)suggest('org',brand)
 if(!x.role&&(course||choice)&&/同学|学员|参加|课程学习/.test(x.text))suggest('role','学员')
 if(!x.type&&completed)suggest('type','荣誉证书')
 if(!x.edu.length&&(choice||brand?.includes('语种')||/外语|语种|语言学习/.test(x.text)))suggest('edu',['智育'])
 if(!x.desc&&topic){
 const parts=[course?'参加'+course:'',choice&&!course?.includes(choice)?'学习'+choice+'课程':'',result,completed&&result!=='顺利结业'?'取得结业证书':'']
 suggest('desc',parts.filter(Boolean).join('，')+'。')
 }
}
function readingFields(row){
 const x=extractMaterial(row.raw,row.origin,undefined,row.selected,row.hasChoices)
 if(x.title===mandarinTitle)return x
 if(row.alternate&&row.alternate!==row.raw){
 const other=extractMaterial(row.alternate,row.origin,undefined,row.selected,row.hasChoices)
 for(const k of ['title','org','award','role','level','date','period','hours','number','expires','holder','type','edu','desc']){
 if(!other.sources[k]||x.sources[k])continue
 if((k==='date'||k==='period')&&(x.date||x.period))continue
 x[k]=other[k];x.sources[k]=row.origin+' · 二次识别，待核对'
 }
 }
 if(!x.desc&&x.title&&/图片|附件/.test(row.origin)&&x.title.length<=65){
 const parts=[x.title,x.role?'担任'+x.role:'',x.hours?'志愿服务'+x.hours+'小时':'',x.award&&!x.title.includes(x.award)?'获得'+(x.level&&x.level!=='其他'?x.level:'')+x.award:'']
 if(parts.filter(Boolean).length>1){
 x.desc=parts.filter(Boolean).join('，')+'。'
 x.sources.desc=row.origin+' · 推断'
 }
 }
 return x
}
function extractMaterial(raw,origin='文字',ref=today(),selected='',hasChoices=false){
 const text=materialText(raw),lines=text.split('\n')
 if(mandarinPaper(text))return examEntry(text,origin)
 const joined=text.replace(/(比赛|竞赛|活动|项目|事项|证书|课程|赛事)(名称|主题)[: ]?\n(?=[\u3400-\u9fff])/g,'$1$2:')
 .replace(/(主办单位|主办方|发证单位|颁发单位|授予单位|奖励名称|所获奖项|获奖等级|担任角色|服务时长|证书编号)[: ]?\n(?=[\u3400-\u9fffa-zA-Z0-9])/g,'$1:')
 .replace(/(?<=[\u3400-\u9fff])\n(?=(?:竞赛|大赛|比赛|运动会|志愿服务活动|委员会|组委会|联合会|学会|[一二三]等奖|等奖)(?:中|上|荣获|获|授予|[,。;\n]|$))/g,'')
 .replace(/(?:^|\n)(活动名称|事项名称|赛事名称|比赛名称|竞赛名称|主办单位|颁发单位|发证单位|获奖等级|担任角色|服务时长)(?=[\u3400-\u9fff\d])/g,'\n$1:')
 const x={text,...materialDates(text,ref)},inferred=new Set()
 const fieldValue=key=>joined.match(new RegExp(`(?:${key})[: ]+([^\\n,。;、|]{1,100}?)(?=(?:主办单位|主办方|颁发单位|获奖等级|奖项|级别|时间|日期|活动时间|活动日期|联系人|角色|证书编号):|[\\n,。;、|]|$)`))?.[1]?.trim()
 const certificate=certificateDocument(text)
 const number=joined.match(/(?:证书(?:编号|号码|号)|证件编号|证书No\.?|(?:^|\n)编号)[: ]*([a-z\d-]{4,50})(?![a-z\d-])/i)
 if(number)x.number=number[1]
 const award=/[一二三]等奖学金|特等奖学金|优秀(?:共青团员|共青团干部|青年志愿者|团支部|研究生|学员|组织者)|先进个人|优秀奖学金|(?:特等|[一二三123]等|优秀组织|最佳创意|优秀|优胜|鼓励|参与|金|银|铜)奖|第[一二三123]名|[冠亚季]军|优秀(?:学生干部|志愿者|毕业生|团员|团干部|学生|社员|个人)|三好学生|国家(?:励志)?奖学金/
 if(!/未(?:能)?(?:获|得奖)|没有获|未评上|报名通知|获奖名单|奖项设置/.test(text)){
 x.award=fieldValue('所获奖项|获奖等级|奖项名称|奖项|奖励名称|荣誉称号')||joined.replace(/([特一二三])\n(?=等|奖)/g,'$1').match(award)?.[0]
 if(/^(?:无|暂无|待定|未获奖)$/.test(x.award))delete x.award
 }
 x.org=fieldValue('主办单位|主办方|主办|颁发单位|发证机关|发证单位|颁奖单位|授予单位|组织单位|举办单位|服务单位|认证机构|颁证单位|颁发机构|主办机构|颁发部门|发证机构|承办单位|培训机构')||
 text.match(/由([^由,:。\n]{2,36}?)(?:组织|举办|主办|承办)/)?.[1]||
 joined.split('\n').reverse().map(l=>l.replace(/\((?:盖章|公章|印章)\)$/,'')).find(l=>/^(?:教育部|校团委|[\u3400-\u9fffA-Za-z0-9·() ]{1,46}(?:大学|学院|中学|组委会|委员会|教育局|团委|团总支|协会|学生会|志愿服务中心|基金会|教育厅|学会|联合会|人民政府|团支部|教务处|学生处|红十字会|教育科技有限公司|培训中心|图书馆))$/.test(l)&&!/(?:同学|参加|荣获|担任|来自|被评|感谢|兹有)/.test(l))
 x.role=fieldValue('担任角色|职务|角色|身份|职位')||text.match(/(?:担任|任职为|作为|受聘为|聘任为)(?:了)?([^,。;\n]{1,15}?)(?=一职|参与|参加|负责|期间|[。;,\n]|$)/)?.[1]
 if(!x.role&&/(?:担任|作为|我是|招募为)志愿者/.test(text))x.role='志愿者'
 const hours=joined.match(/(\d+(?:\.\d+)?|[零一二三四五六七八九十两]+)(个?半)?(?:个?小时|[hH]\b)/)||joined.match(/(?:志愿|服务)时长:(\d+(?:\.\d+)?)(?=[,。;\n]|$)/)
 if(hours&&/志愿|义工|公益|服务时长/.test(text)){
 const n=materialNumber(hours[1])+(hours[2]?0.5:0)
 if(n>0&&n<=1000)x.hours=n
 }
 x.level=text.match(/(国家级|省级|市级|校级|院级)(?=(?:特|[一二三123])等|[金银铜]奖|优秀奖)/)?.[1]||levels.slice(0,-1).find(l=>text.includes(l))
 if(!x.level){
 const phase=text.match(/省赛(?!区)|省级赛区|全省(?:大学生|高校|中小学)|市赛|全市(?:大学生|高校)|校赛|校内赛|院赛|全国总决赛|国赛|全国决赛/)?.[0]
 if(phase){x.level=/省/.test(phase)?'省级':/市/.test(phase)?'市级':/校/.test(phase)?'校级':/院/.test(phase)?'院级':'国家级';inferred.add('level')}
 }
 const explicit=fieldValue('事项名称|比赛名称|竞赛名称|活动名称|项目名称|获奖项目|证书名称|赛事名称|活动主题|课程名称|标题')
 const quoted=text.match(/[《“「"]([^》”」"\n]{2,80})[》”」"]/)
 const story=joined.replace(/在[^,。;:\n]{1,22}?(?=参加了?|参与了?)/,'')
 const activity=story.match(/(?:参加(?:了)?|参与(?:了)?|在|报名参加)(?:由[^,。\n]{2,36}?(?:举办|主办|组织)的)?([^,。;:\n]{2,70}?)(?=中(?:表现|荣|获|被|取|$|[,\n])|上(?:表现|荣|获)|荣获|获(?:得|评)|担任|[。;,\n]|$)/)
 const heading=lines.find(l=>/^.{2,54}(?:竞赛|大赛|比赛|运动会|服务活动|志愿服务|志愿活动|实践活动|文艺汇演|培训班|技能证书|等级证书|资格证书|考试)$/.test(l)&&!/[,:。]|参加|参与/.test(l))
 const name=explicit||activity?.[1]?.match(/^[^“《].{2,}(?:比赛|大赛|竞赛)$/)?.[0]||quoted?.[1]||activity?.[1]||heading||
 text.match(/(?:^|\n)([^,。;:\n]{3,55}?(?:竞赛|大赛|比赛|运动会|实践活动|志愿服务|文艺汇演|考试))(?=荣获|获|特等|[一二三]等|金奖|银奖|铜奖)/)?.[1]
 if(name)x.title=name.replace(/^(?:由.+?(?:举办|组织|主办)的|[“《])|[”》]$/g,'').replace(/(?:中|上)$/,'').trim()
 if(x.title&&/^\d{4}(?:[-—一~]\d{4})?学年(?:度)?$/.test(x.title))x.title=''
 if(!x.title&&x.award&&(certificate||/评为|授予|荣获/.test(text)))x.title=x.award
 if(!x.title&&certificate)x.title=lines.find(l=>l.length<=36&&!/编号|有效期|截止日期/.test(l)&&certificateLabel(l))
 if(!x.title&&!certificate&&text.length<=70&&/公益|志愿|义工|社团|实践|讲座|汇演|班会|培训|支教/.test(text)){
 const first=lines[0].split(/[,。;:]/)[0].replace(/^(?:(?:今天|昨天|前天|上周.)|[\d年月日./-]+)\s*/,'').replace(/(?:共|累计)?\d+(?:\.\d+)?(?:个)?小时$/,'').trim()
 if(first.length>=3&&!/时长|主办|名称/.test(first))x.title=first
 }
 if(!explicit&&x.title)inferred.add('title')
 if(x.title)x.title=x.title.replace(/(建模|科技|创新|学科|设计|知识|数学)况赛/g,(_,a)=>a+'竞赛')
 const category=[
 [/志愿服务|义工|志愿活动|公益活动|志愿者|支教/,'志愿服务'],
 [/运动会|篮球|足球|羽毛球|乒乓球|马拉松|体育|歌唱|演唱|文艺|舞蹈|书法|绘画|摄影比赛|摄影大赛|合唱|朗诵/,'文体活动'],
 [/竞赛|大赛|比赛|挑战杯|数学建模|创新创业|学科竞赛/,'学科竞赛'],
 [/社会实践|三下乡|社会调研|实习/,'社会实践'],
 [/社团活动|社团招新/,'社团活动'],
 [/学业成绩|绩点|学分/,'学业成绩'],
 [/班委|学生工作|担任班长/,'学生工作']
 ].find(([re])=>re.test(text))
 x.type=category?.[1]||(certificate?'荣誉证书':undefined)
 if(x.type)inferred.add('type')
 x.edu=edus.filter(k=>text.includes(k))
 if(!x.edu.length){
 const dim=({'志愿服务':'德育','学科竞赛':'智育','社会实践':'劳育','学业成绩':'智育','学生工作':'德育','文体活动':/歌唱|演唱|文艺|舞蹈|书法|绘画|摄影比赛|摄影大赛|合唱|朗诵/.test(text)?'美育':'体育'})[x.type]
 if(dim){x.edu=[dim];inferred.add('edu')}
 }
 x.desc=fieldValue('经历描述|活动内容|事迹描述|主要贡献')
 if(!x.desc&&x.title&&text.length>0&&text.length<=280&&!certificate&&!/图片|附件/.test(origin)&&!/姓名|学号|身份证|编号|电话|名单/.test(text)&&text!==x.title)x.desc=text
 const training=courseInfo(text,selected,hasChoices)
 if(training)readTraining(x,training,inferred,explicit)
 if(typeof holderGuess==='function'){
 const holder=holderGuess(text)
 if(holder!=='待确认'){x.holder=holder;inferred.add('holder')}
 }
 x.sources=Object.fromEntries(Object.keys(x).map(k=>[k,origin+(inferred.has(k)?' · 推断':'')]))
 return extractSafe(x)
}
// The same reader serves every image in a session. Text-only requests never load OCR.
async function readLocalMaterials(jobs,active,progress){
 let reader,blocked=false,sheet={}
 const rows=[]
 async function recognize(image){
 if(!active()||blocked)throw Error('识别暂停')
 if(!reader){
 try{reader=await openChineseReader()}catch(err){blocked=true;throw err}
 }
 if(typeof readSheet==='undefined')return (await reader.recognize(image)).data.text
 sheet=await readSheet(reader,image,active,msg=>progress(rows.length+1,jobs.length,msg),false,true)
 return sheet.text
 }
 try{
 for(const [i,job] of jobs.entries()){
 if(!active())break
 progress(i+1,jobs.length)
 const chunks=[];sheet={}
 let failed=false
 try{
 if(job.kind==='docx'){
 const rows=await officeLines(await (await fileBlob(job.src)).arrayBuffer(),true)
 chunks.push(...rows.slice(0,200).map(row=>row.value))
 }else if(job.kind==='pdf'){
 const take=value=>{chunks.push(value);return false}
 await readCertificatePdf(await fileBlob(job.src),async image=>take(await recognize(image)),take,job.pages,active)
 }else chunks.push(await readCertificateMedia(job,recognize))
 }catch(err){failed=true;job.error=err.message}
 if(sheet.selected&&job.kind!=='pdf')chunks.push('☑'+sheet.selected)
 if(job.kind==='pdf')sheet={lines:sheet.lines,angle:sheet.angle}
 let raw=materialText(chunks.join('\n')).slice(0,5000)
 if(mandarinPaper(raw)){
 raw=examTranscript(examFacts(raw))
 sheet={angle:sheet.angle,preview:sheet.preview,lines:(sheet.lines||[]).filter(l=>/测试机构|证书编号|测试日期|测试时间|成绩/.test(l.text)&&!/姓名|身份证|性别/.test(l.text))}
 }
 if(!failed&&/身份证|公民身份|身份号码/.test(raw)){
 raw=raw.replace(/(?:居民)?(?:身份证(?:号(?:码)?)?|公民身份号码|身份号码)[:\s]*[0-9Xx -]*/g,'').replace(/(?<!\d)\d{17}[\dXx](?!\d)/g,'')
 }
 rows.push({...sheet,raw,origin:job.origin,failed:failed||!raw,error:job.error})
 }
 }finally{if(reader)await reader.terminate().catch(()=>{})}
 return rows
}
function materialJobs(e){
 const jobs=e.images.map((src,i)=>({kind:'image',src,origin:`图片 ${i+1}`}))
 for(const [i,f] of (e.files||[]).entries()){
 const ext=f.name.split('.').pop().toLowerCase()
 const kind=['pdf','docx'].includes(ext)?ext:!e.images.length&&/^(?:png|jpe?g|webp)$/.test(ext)?'file':''
 if(kind)jobs.push({kind,src:f.src,origin:`附件 ${i+1}`})
 }
 return jobs
}
function mergeSuggestions(list){
 const result={sources:{},text:[...new Set(list.map(x=>x.text).filter(Boolean))].join('\n').slice(0,5000)}
 for(const x of list)for(const [k,label] of Object.entries(x.sources)){
 if(!result.sources[k]||result.sources[k].includes('推断')&&!label.includes('推断')){
 result[k]=x[k];result.sources[k]=label
 }
 }
 return extractSafe(result)
}
function materialGroups(items){
 const groups=[]
 for(const [i,item] of items.entries()){
 const number=item.number||item.text.match(/证书(?:编号|号码|号)[: ]*([a-z\d-]{6,50})/i)?.[1]
 const title=normalized(item.title)
 const match=groups.find(g=>{
 if(g.number||number)return number&&g.number===number
 if(!item.date||title.length<6||/^(荣誉|获奖|结业|毕业|参赛|资格|培训合格|志愿服务)?证书$/.test(title)||title===normalized(item.award))return false
 return g.ids.every(j=>{
 const other=items[j]
 return other.date===item.date&&normalized(other.title)===title&&['org','award','level','role','hours'].every(k=>!item[k]||!other[k]||item[k]===other[k])
 })
 })
 if(match)match.ids.push(i)
 else groups.push({ids:[i],number})
 }
 return groups.map(g=>g.ids)
}
// Direct entry owns the editable values. Re-reading may update only untouched suggestions.
const recognitionLabels={...cols,number:'证书编号',period:'月份或学期',score:'测试成绩',issue:'发证日期'}
function recognitionPlan(x,current,originals,edited,defaultDate){
 const fill=[],keep=[]
 for(const k of Object.keys(x.sources)){
 if(!Object.hasOwn(recognitionLabels,k))continue
 const val=current[k]
 if(JSON.stringify(val)===JSON.stringify(x[k]))continue
 const unchanged=originals.has(k)&&JSON.stringify(originals.get(k))===JSON.stringify(val)
 const blank=k==='date'?defaultDate&&(!val||val===today()):k==='type'?val==='其他':Array.isArray(val)?!val.length:!val
 const blocked=(k==='date'||k==='end')&&current.period||k==='end'&&current.ongoing||
 k==='period'&&(edited.has('date')||current.end||current.ongoing||current.date&&(!defaultDate||current.date!==today()))
 if(blocked||edited.has(k)||!blank&&!unchanged)keep.push(k)
 else fill.push(k)
 }
 // Skip inconsistent dates without throwing away the other useful fields.
 const start=fill.includes('date')?x.date:current.date,end=fill.includes('end')?x.end:current.end
 if(end&&start&&end<start){
 for(const k of ['date','end'])if(fill.includes(k)){fill.splice(fill.indexOf(k),1);keep.push(k)}
 }
 return {fill,keep}
}
function setupExtraction(d,collect,apply,fromNew,uploadAndRead){
 const panel=$('#recognition',d),button=$('[data-act=ai]',d),form=$('#eventForm',d)
 const edited=new Set(),originals=new Map()
 let generation=0,chain=Promise.resolve()
 function snapshot(){
 const e=collect()
 e.score=form.elements.score?.value||''
 e.issue=form.elements.issue?.value||''
 e.number=e.extra?.find(([key])=>key==='证书编号')?.[1]||''
 return e
 }
 function manual(ev){
 const el=ev.target
 if(panel.contains(el))return
 const key=el.closest('.extraPair')&&el.closest('.extraPair').querySelector('input').value==='证书编号'?'number':el.name
 if(!key)return
 edited.add(key)
 if(key==='precision'||key==='roughMonth'||key==='roughYear'||key==='season')edited.add('date')
 if(key==='ongoing')edited.add('end')
 if(key==='edu')for(const c of $$('[name=edu]',form))c.classList.remove('inferred')
 el.classList.remove('inferred')
 }
 form.addEventListener('input',manual,true)
 form.addEventListener('change',manual,true)
 function write(x,keys,manualChoice=false){
 if(!keys.length)return
 const changes={sources:{},text:x.text}
 if(keys.includes('date'))changes.dateLabels=dateOptions(x.text)
 if(keys.includes('period'))changes.dateLabels=[]
 for(const k of keys){
 changes[k]=x[k]
 changes.sources[k==='number'?'证书编号':k]=x.sources[k]
 if(manualChoice)edited.add(k)
 else originals.set(k,x[k])
 }
 apply(changes,edited.has('review'))
 }
 function display(x,source,notice='',remote=false,choices={},automatic=false){
 if(!d.open)return
 const before=snapshot()
 const {fill,keep}=recognitionPlan(x,before,originals,edited,fromNew)
 // Never silently save today's date for a course with an unreadable term.
 if(automatic&&fill.length&&fromNew&&!x.date&&!x.period&&!edited.has('date')&&!originals.has('date')&&before.date===today()&&!before.end&&!before.ongoing&&(courseInfo(source)||mandarinPaper(source)))form.elements.date.value=''
 if(automatic)write(x,fill)
 const current=snapshot()
 const multiple=Object.keys(choices).filter(k=>new Set(choices[k].map(o=>JSON.stringify(o.value))).size>1)
 const values=[...new Set([...(automatic?[]:fill),...keep,...multiple])]
 const hasData=!!Object.keys(x.sources).length
 const summary=automatic&&fill.length?'已自动填入 '+fill.length+' 项，可直接修改':
  automatic&&keep.length?'已保留表单内容，可直接修改':
  values.length?'核对 '+values.length+' 项建议':hasData?'提取内容与表单一致':source?'没有找到明确字段':'未提取到内容'
 const format=(k,v)=>Array.isArray(v)?v.join('、'):k==='hours'?v+' 小时':v
 const showMissingDate=hasData&&!x.date&&!x.period&&!current.period&&fromNew&&!edited.has('date')&&(!current.date||current.date===today())&&!originals.has('date')
 const year=automatic&&showMissingDate&&!current.ongoing&&!current.end&&uncertainCourseYear(source)
 const exam=mandarinPaper(source)
 const mismatch=exam&&x.score&&x.award&&mandarinGrade(x.score)!==x.award
 const hint=mismatch?'成绩与等级不符，请对照原图核实。':exam&&x.sources.award?.includes('推断')?'证书等级由分数推算，请核对。':exam?'请核对成绩、等级和证书编号。':''
 const note=[notice,hint,year?'请选择学期或在下方修改日期。':showMissingDate?(current.date?'未读到完整日期，请核对默认日期。':'请补充日期、月份或学期。'):'',automatic&&multiple.length?'有多个识别结果，可展开核对。':''].filter(Boolean).join(' ')
 panel.hidden=false
 panel.innerHTML=`<div class="row"><b>${summary}</b><span class="spacer"></span>${smallBtn('hideExtract','X','收起提取结果')}</div>
 ${note?`<p class="extractNotice">${esc(note)}</p>`:''}
 <details ${!automatic||!hasData?'open':''}><summary>${hasData?(remote?'增强提取':'本机提取')+(values.length?' · 原文与备选结果':' · 查看原文'):'粘贴或修改原文'}</summary>
 ${values.length?`<div class="suggestions">${values.map(k=>{
 const checked=!automatic&&fill.includes(k)
 const possibilities=choices[k]||[]
 const pick=multiple.includes(k)?`<select aria-label="${recognitionLabels[k]}的识别来源" data-alternative="${k}">${possibilities.map((opt,i)=>`<option value="${i}">${esc(format(k,opt.value))} · ${esc(opt.label)}</option>`).join('')}</select>`:esc(format(k,x[k]))
 return `<label><input type="checkbox" value="${k}" ${checked?'checked':''}><span>${recognitionLabels[k]}</span><span>${pick}<small>${esc(x.sources[k])}${checked?'':' · 勾选后替换原值'}</small></span></label>`
 }).join('')}</div>${btn('acceptFields',automatic?'替换所选项':'确认填入','Check','btn')}`:''}
 <textarea maxlength="5000" rows="4" aria-label="提取原文" placeholder="例如，2025年5月4日参加社区志愿服务，担任组长，服务3小时。"></textarea>
 <div class="row wrapline">${btn('parseText',source?'重新提取':'从文字提取','Sparkles','link')}${!hasData?btn('extractPhoto','选择图片','ImagePlus','link'):''}</div></details>
 ${canAI()?btn('enhance','使用增强模型','','link'):''}`
 $('[data-act=hideExtract]',panel).onclick=()=>{panel.hidden=true;panel.replaceChildren()}
 if(year){
 const bar=document.createElement('div')
 bar.className='row wrapline'
 for(const season of ['春','秋']){
 const choice=document.createElement('button')
 choice.type='button';choice.className='btn';choice.textContent=year+' 年'+season+'季'
 choice.onclick=()=>{
 const now=snapshot()
 if(edited.has('date')||now.period||now.end||now.ongoing||now.date!==current.date){
 bar.textContent='已保留你填写的时间。';return
 }
 write({period:year+'-'+season,text:source,sources:{period:'手动确认学期'}},['period'],true)
 edited.add('date')
 bar.textContent='已选 '+choice.textContent+'，可在下方修改。'
 const notice=$('.extractNotice',panel)
 if(notice)notice.textContent=notice.textContent.replace('请选择学期或在下方修改日期。','')
 }
 bar.append(choice)
 }
 $('details',panel).before(bar)
 }
 const original=$('textarea',panel)
 original.value=source
 $('[data-act=parseText]',panel).onclick=()=>{
 const value=original.value.trim()
 if(!value){original.focus();return}
 const parsed=reconcileReadings([{raw:value,origin:'录入文字'}])
 display(parsed.x,mandarinPaper(value)?parsed.x.text:value,'',false,parsed.choices,automatic)
 }
 const pick=$('[data-act=extractPhoto]',panel)
 if(pick)pick.onclick=uploadAndRead
 const enhance=$('[data-act=enhance]',panel)
 if(enhance)enhance.onclick=async()=>{
 const e=collect(),value=original.value.trim(),id=generation
 if(!value&&!e.images.length){original.focus();return}
 enhance.disabled=true;button.disabled=true
 const old=enhance.textContent
 enhance.textContent='正在整理…'
 try{
 const result=await intelligence(`${photoPrompt}输出单一 JSON 对象。\n${value}`,e.images.slice(0,3))
 if(d.open&&enhance.isConnected&&generation===id){
 const enhanced=modelFields(result,value)
 display(enhanced,enhanced.text||value,'',true,{},automatic)
 }
 }catch(err){if(d.open&&enhance.isConnected)showError(err.message,d)}
 finally{enhance.disabled=false;enhance.textContent=old;if(generation===id)button.disabled=false}
 }
 if(!values.length){if(!source&&!automatic)original.focus();return}
 const accept=$('[data-act=acceptFields]',panel)
 for(const el of $$('[data-alternative]',panel))el.onchange=()=>{
 const k=el.dataset.alternative,opt=choices[k][+el.value]
 x[k]=opt.value;x.sources[k]=opt.label
 const row=el.closest('label')
 $('input',row).checked=true;$('small',row).textContent=opt.label
 }
 const selection=()=>$$('.suggestions input:checked',panel).map(el=>el.value)
 const update=()=>{accept.disabled=!selection().length||original.value!==source}
 original.oninput=update
 $('.suggestions',panel).onchange=update
 update()
 accept.onclick=()=>{
 const now=snapshot(),keys=selection()
 if(keys.some(k=>JSON.stringify(now[k])!==JSON.stringify(current[k]))||keys.includes('period')&&now.date!==current.date||keys.includes('date')&&now.period!==current.period){
 display(x,source,'表单内容有变化，请重新核对。',remote,choices,automatic);return
 }
 const start=keys.includes('date')?x.date:now.date,end=keys.includes('end')?x.end:now.end
 if(end&&start&&end<start)return showError('结束日期早于开始日期，请核对日期。',d)
 if(keys.includes('period')&&(now.ongoing||now.end))return showError('请先核对结束时间或取消「持续至今」。',d)
 if(keys.includes('end')&&(now.ongoing||now.period&&!keys.includes('date')))return showError('请先切换到具体日期并取消「持续至今」。',d)
 write(x,keys,true)
 panel.textContent=`已填入 ${keys.length} 项，可直接修改。`
 }
 }
 function invalidate(){
 generation++
 button.disabled=false
 panel.hidden=true
 panel.replaceChildren()
 }
 function run(photosOnly=false){
 const id=++generation
 const active=()=>d.open&&generation===id
 button.disabled=true
 panel.hidden=false
 panel.textContent='正在本机整理材料…'
 chain=chain.then(async()=>{
 if(!active())return
 const e=collect()
 const jobs=materialJobs(photosOnly?{images:e.images}:e)
 const photo=jobs.some(j=>j.kind==='image'||j.kind==='file')
 const pages=form.elements.pageSpec?.value.trim()
 for(const job of jobs)if(job.kind==='pdf')job.pages=pages
 try{
 const rows=await readLocalMaterials(jobs,active,(n,total,msg)=>{
 if(active())panel.textContent=msg||`正在本机识别 ${n} / ${total}，完成后可直接修改表单。`
 })
 if(!active())return
 const usable=rows.filter(row=>row.raw)
 for(const [i,r] of rows.entries()){
 if(!r.preview||jobs[i].kind!=='image')continue
 const thumb=$('#photos [data-pos="'+i+'"] img',d)
 if(thumb&&thumb.getAttribute('src')===jobs[i].src)thumb.src=r.preview
 }
 const notes=[]
 if(usable.some(r=>r.angle&&!r.failed))notes.push('已自动转正识别。')
 const training=usable.map(r=>courseInfo(r.raw,r.selected,r.hasChoices)).filter(Boolean)
 if(training.some(v=>v.uncertain))notes.push('勾选项不清晰，请核对课程。')
 else if(training.some(v=>v.choice))notes.push('请核对语种和手写时间。')
 if(rows.some(row=>row.failed))notes.push('部分材料未能识别，可换用清晰正面的图片或粘贴文字。')
 if(jobs.some(j=>j.kind==='pdf'))notes.push(rows.find(r=>r.error?.includes('页码'))?.error||(pages?'读取 PDF 指定页码 '+pages:'每份 PDF 读取前 3 页。'))
 if(!jobs.length&&e.files?.length)notes.push('支持图片、PDF 和 DOCX 正文，也可粘贴文字。')
 if(!photo){
 if(!usable.length&&e.transcript)usable.push({raw:e.transcript,origin:'上次原文'})
 if(e.desc)usable.push({raw:e.desc,origin:'经历描述'})
 if(e.title)usable.push({raw:e.title,origin:'事项名称'})
 }
 const {x,choices}=reconcileReadings(usable)
 if(!usable.length&&!notes.length)notes.push('无需配置模型。文字和图片均在本机识别。')
 display(x,x.text,notes.join(' '),false,choices,photo)
 }catch{if(active())display(extractSafe({}),'','暂时无法识别，可粘贴文字重试。',false,{},photo)}
 finally{if(id===generation)button.disabled=false}
 })
 return chain
 }
 button.onclick=()=>run()
 return {run,invalidate}
}

// Mandarin proficiency certificates have two headings and a separate results
// column. Reconstruct the transcript from results only, never identity rows.
const mandarinTitle='普通话水平测试等级证书'
function mandarinPaper(raw){
 const s=materialText(raw).replace(/\s/g,'')
 if(/报名通知|报名表|准考证|考试安排|证书申请|证书领取通知|报考指南/.test(s))return false
 const heading=/普[通遇]话(?:水平|水准)测[试式]|普通话水平/.test(s)
 const results=/测试(?:时间|日期|机构)|语言文字测试中心|[一二三123]级[甲乙]等|证书编号|成绩\d/.test(s)
 return (heading&&(/证书|等级证/.test(s)||results))||
 /等级证书/.test(s)&&/语言文字测试|普通话测试|[一二三]级[甲乙]等/.test(s)
}
function mandarinGrade(score){
 if(score==null||score===''||+score>100)return ''
 return [[97,'一级甲等'],[92,'一级乙等'],[87,'二级甲等'],[80,'二级乙等'],[70,'三级甲等'],[60,'三级乙等']].find(([min])=>+score>=min)?.[1]||''
}
function examScore(s){
 const v=String(s??'').trim().replace(/\s*[.。·,]\s*/g,'.')
 return /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/.test(v)?v:''
}
function examNumber(s){
 const v=String(s||'').replace(/\s/g,'').replace(/-+$/,'')
 // An unlabeled identity number, including a line split off from the
 // previous row, must not stand in for the certificate serial.
 return /^[a-z\d-]{6,24}$/i.test(v)&&!/^\d{17}[\dX]$/i.test(v)?v:''
}
function examOffice(s){
 const v=materialText(s).split('\n')[0].replace(/^[^一-龥]+/,'').replace(/[ ,。;|]+$/,'')
 if(/姓名|性别|身份|证书|成绩|制发|等级|测试时间/.test(v))return ''
 return v.match(/^[\u3400-\u9fff()·]{2,37}?(?:测试中心|测试站|考试中心|测试院|测试点|委员会|大学|学院|教育局|教育厅|语言文字工作处|测试所)/)?.[0]||''
}
function examFacts(raw){
 const s=materialText(raw).replace(/(?<=\d) *[。·,] *(?=\d)/g,'.').replace(/([年月])[\s.,。]+(?=\d)/g,'$1')
 const v={}
 const labelled=s.replace(/(?:测试时间|测试日期|考试日期|考试时间|测验日期|成[绩缋]|等\s*级(?!证书)|测试机构|考试机构|证书编号|发证日期|签发日期)[:\s]*/g,a=>'\n'+a.trim().replace(/[: ]/g,'')+':')
 for(const l of labelled.split('\n')){
 if(!l||/身份证|公民身份|证明时间|使用时间|查询时间|下载时间|验证时间|打印时间|照用途/.test(l))continue
 const line=l.replace(/[ _]+/g,'')
 if(/(?:测试|考试|测验)(?:时间|日期)/.test(line))v.date||=materialDates(line).date
 if(/(?:发证|颁发|签发)(?:时间|日期|日)/.test(line))v.issue||=materialDates(line).date
 const score=line.match(/成[绩缋]:?为?(\d{1,3}(?:\.\d{1,2})?)(?!\d|\.\d)/)
 if(score)v.score||=examScore(score[1])
 const grade=line.match(/([一二三123])级([甲乙])等/)
 if(grade)v.award||=(Number(grade[1])?' 一二三'[+grade[1]]:grade[1])+'级'+grade[2]+'等'
 const office=line.match(/(?:[测侧浏弄]试机[构枸]|考试机构|测试单位|测试站点):?(.+)/)
 if(office)v.org||=examOffice(office[1])
 else if(/语言文字测试中心|普通话测试站|普通话水平测试中心/.test(line))v.org||=examOffice(line)
 const serial=line.match(/证书(?:编[号昊]|号码):?([A-Za-z0-9-]{6,25})/)
 if(serial)v.number||=examNumber(serial[1])
 }
 if(!v.issue){
 const printed=s.match(/发证单位[^\n]{0,42}\n\s*((?:19|20)\d\d年\d{1,2}月\d{1,2}日)/)
 if(printed)v.issue=materialDates(printed[1]).date
 }
 if(v.issue&&v.date&&v.issue<v.date)delete v.issue
 return v
}
function examTranscript(v){
 return [mandarinTitle,...Object.entries({date:'测试日期',score:'成绩',award:'等级',org:'测试机构',number:'证书编号',issue:'发证日期'}).map(([k,label])=>v[k]?label+'：'+v[k]:'')].filter(Boolean).join('\n')
}
function examDescription(score,grade){
 return ['参加普通话水平测试',score?'成绩为'+score+'分':'',grade?'达到'+grade+'水平':''].filter(Boolean).join('，')+'。'
}
function examEntry(raw,origin){
 const facts=examFacts(raw)
 const x={...facts,title:mandarinTitle,type:'荣誉证书',holder:'个人',role:'考生',edu:['智育'],tags:['普通话','等级证书'],text:examTranscript(facts)}
 const inferred=new Set(['type','holder','role','edu','tags','desc'])
 if(!x.award&&x.score&&mandarinGrade(x.score)){
 x.award=mandarinGrade(x.score);inferred.add('award')
 }
 x.desc=examDescription(x.score,x.award)
 x.sources=Object.fromEntries(Object.keys(x).map(k=>[k,origin+(inferred.has(k)?' · 推断':'')]))
 return extractSafe(x)
}

function modelFields(result,source=''){
 const raw=[result.title,result.text,source].filter(Boolean).join('\n')
 if(!mandarinPaper(raw))return extractSafe(result)
 const fields=extractSafe({...result,title:mandarinTitle})
 const reported=examFacts(raw)
 if(!reported.score)reported.score=fields.score
 if(!reported.org)reported.org=examOffice(fields.org)
 if(!reported.award&&/^[一二三]级[甲乙]等$/.test(fields.award))reported.award=fields.award
 if(!reported.number)reported.number=examNumber(fields.number)
 if(!reported.date&&fields.date&&fields.date!==reported.issue)reported.date=fields.date
 reported.issue||=fields.issue
 return examEntry(examTranscript(reported),'增强识别')
}
