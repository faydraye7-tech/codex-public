import {society,validateAbo} from './abo.js'
// All interpretation lives here so the creator, simulator and narrator see the same rules.
export const parentRole=r=>/^(爸爸|妈妈|父亲|母亲|亲生父亲|亲生母亲|生父|生母|养父|养母)$/.test(r)
export const fatherRole=r=>/^(父亲|爸爸|生父|亲生父亲)$/.test(r)
export const careRole=r=>/保姆|管家|照护|照料|看护|育儿|育婴|保育|乳母|奶妈|嬷嬷|家庭教师|奶娘|护理师/.test(r)
const doubleNames='欧阳 上官 司马 诸葛 司徒 司空 令狐 夏侯 皇甫 公孙 慕容 鲜于 长孙 宇文 东方 南宫 司寇 尉迟 西门 申屠 闻人 轩辕 钟离 贺兰 拓跋 独孤 百里 端木 东郭 仲孙 赫连 公羊 澹台 濮阳 第五 归海 公冶 北堂 东门 子车 微生 完颜 爱新觉罗'.split(' ').sort((a,b)=>b.length-a.length)
export function surname(name=''){
 let n=name.trim()
 return doubleNames.find(x=>n.startsWith(x))||Array.from(n)[0]||''
}
export function alignName(person,name){let last=surname(name),old=surname(person.name)
 return last?{...person,name:last+person.name.trim().slice(old.length),manualName:false}:person}
export function rename(c,name){
 return {...c,name,family:c.family.map((p,i)=>!c.locks.includes('家人'+i)&&fatherRole(p.role)&&!p.manualName?alignName(p,name):p)}
}
export const examples=['自动','当代城市','乡村','旧时市镇','宫廷','修仙','魔法','星际','末世']
export const types=['Alpha','Beta','Omega']
export const socials=['自动','ABO','普通']
export const careTypes=['自动','家人照护','专业照护','祖辈照护','机构照护']
export const couples=['自动','共同生活','家族联姻','分居','离异','未设伴侣']
export const contacts=['自动','经常在家','偶尔见面','忙于各自生活']
// Income multiplier, optional example savings, tuition support per stage and family context.
export const households={
 清贫:[.44,300,0,'每月先算生活费，公办学校和助学项目尤其重要。'],
 拮据:[.65,900,0,'手头常有缺口，大笔支出要提前准备。'],
 普通:[1,12000,0,'生活开支稳定，学费主要靠家里的积蓄。'],
 小康:[1.32,26000,450,'家里提前存好一些钱，能负担课后兴趣班。'],
 宽裕:[1.65,48000,1100,'家人愿意分担学费，课外实践也有预算。'],
 富裕:[3.8,95000,3200,'专业课程和双语项目都在家里的考虑范围内。'],
 豪富:[8,400000,10000,'家里另设教育金，支持私立学校和海外交换。'],
 豪门世家:[17,2000000,38000,'几代人积累的家业能支持寄宿教育、海外深造和长期研究。'],
 顶级财阀:[46,10000000,100000,'家族基金支持跨国求学，学业门槛仍须自己达到。']
}
export const levels=['自动',...Object.keys(households)]
export const wealth=l=>households[l]||households.普通
export const rich=l=>wealth(l)[0]>=3.8
export const modest=l=>wealth(l)[0]<1
const profiles={
 当代城市:['家中 社区 学校 图书馆 公园 商店 医院 工作室','教师 设计师 工程师 厨师 店主 会计 护士 司机','通勤车的报站声','一辆公交车在路口停下，等车的人把伞往回收了收。','去图书馆选书','阅读','翻到扉页，借阅卡上排着几行不同颜色的字。','课堂测验','',1,'画册','日常装','旧相册'],
 乡村:['小院 村口 村校 阅览室 田埂 乡集 卫生所 合作社','种植户 村医 木匠 教师 茶农 兽医 会计','院子里一阵鸡鸣','田埂上立着一排赶鸟的竹竿，风一吹就碰在一起。','去田埂认作物','农事','我翻过一片叶子，背面结了一小簇虫卵。','农事考察','',.72,'植物图册','布衣','旧相册'],
 旧时市镇:['宅院 街巷 学堂 书局 河畔 集市 医馆 商行','教员 店主 裁缝 账房 郎中 木匠','街上传来的梆子声','一辆装着布匹的板车从青石路上碾了过去。','去书局抄书','书艺','我用镇纸压住书角，对着原帖逐笔描摹。','堂试','书信',.5,'字帖','布衫','旧画卷'],
 宫廷:['寝殿 宫道 书房 藏书楼 御园 内务府 太医院 翰林院','女官 侍读 太医 编修 画师 史官','门边轻碰的玉佩声','值守的人换了班，宫门边的灯还未撤下。','向侍读请教典章','典章','我拿着两份不同年份的诏令，对照其中改动的官称。','殿前问答','传话',.5,'典章抄本','常服','旧画像'],
 修仙:['洞府 山门 讲经堂 藏经阁 灵田 坊市 丹房 剑坪','丹师 符师 剑修 药农 阵师 讲师','山门深处的钟声','山风穿过松针，远处有人收起了飞剑。','在剑坪练习吐纳','修为','我试着把呼吸放得更慢。一缕热意在掌心停了片刻。','宗门试炼','传音',.55,'心法手抄本','道袍','旧画卷'],
 魔法:['住处 石阶 魔法学院 塔楼书库 林地 魔法集市 治疗所 工坊','炼金师 占星师 药剂师 法师 抄写员 魔法导师','窗外轻颤的风铃声','报时的铜鸟从塔楼盘旋而下，落在屋檐边。','去工坊练习符文','魔力','我沿着羊皮纸上的线条收笔，纸角浮起一点光。','施法考核','信使',.8,'符文手册','长袍','旧画像'],
 星际:['居住舱 连廊 航校 资料舱 生态舱 补给站 医疗舱 驾驶舱','领航员 航医 工程师 植培师 调度员 舰长','舱内持续的低鸣','舷窗外，另一艘船缓慢地调整着对接角度。','去驾驶舱模拟飞行','领航','我沿着投影上的航线减速，直到两个对接标志重合。','模拟飞行考核','终端',1.35,'星图','舱内服','影像盒'],
 末世:['住处 内街 教室 档案室 温室 物资站 医疗站 维修间','搜救员 医护员 维修师 守卫 种植员 仓管员','铁门合拢的闷响','广播在重复下次供水的时间，队伍在水箱旁转了个弯。','去维修间练习检修','生存','照着一张旧图纸，我找出滤水器里装反的垫片。','应急演练','电台',1.8,'检修手册','外套','旧相册']
}
export const trades=['自动','日常','经商','行医','务农','书香','演艺','政务','军旅','工艺','科研','渔业']
const tasks={
 日常:['一起收拾餐桌','翻看家里的旧物','把一件旧物包进软布，细细系好','生活','我把看见的东西按颜色分成了几堆。','熟悉的脚步声'],
 经商:['认一认货签','跟着家人学记账','核对一张出货单，查出一笔重复的支出','经商','我把两张小票并排放好，用手挡住了答案。','纸页翻动的声音'],
 行医:['闻一闻药草','跟家人辨认药材','把相近的两味药草分开贴好标签','药理','我把两片叶子放在纸上，描下它们的边缘。','瓶子相碰的轻响'],
 务农:['给菜苗浇水','和家人一起选种','挑出饱满的种子，给每一袋记下日期','种植','我给小苗浇了水，等土壤慢慢把水吸进去。','扫帚擦过院子的响声'],
 书香:['听家人念故事','一起读一本旧书','把旧书上的批注誊到另一张纸上','阅读','我发现那段熟悉的故事，原来还有下一页。','低低的念书声'],
 演艺:['跟着节拍打拍子','跟家人排练一段','对照节拍，重新练了一遍容易抢拍的地方','表演','我在停顿的地方多等了一拍。','一小段哼唱'],
 政务:['给纸张排顺序','旁听家中议事','整理了两种不同的意见，记下各自遗漏的地方','议事','桌上摊着一沓纸，我把边角对齐。','压低的交谈声'],
 军旅:['模仿整齐的脚步','跟家人学辨方位','对照地形图找到两条不同的路线','方向感','我在纸上画出转弯处的标志。','有节奏的脚步声'],
 工艺:['试着捏小泥人','跟家人学做手工','照着旧样做了个小物件，重新磨了一遍毛边','手艺','我拿起边角料，摸了摸不同的纹路。','木头碰在一起的声音'],
 科研:['给标本分分类','和家人做观察记录','用不同方法重复同一个小试验，记下两组结果','研究','标本盒里有两片很像的叶子，我数了数它们的叶脉。','仪器轻响'],
 渔业:['摸摸绳结','跟家人学结渔网','照着旧网补好了松开的结','绳艺','我照着手边的样子，把细绳挽成了一个结。','拍岸的潮声']
}
const match=(text,pairs,fallback)=>pairs.find(([re])=>re.test(text))?.[1]||fallback
const resolve=(x,values,d)=>values.includes(x)&&x!=='自动'?x:d
export const small=(s='',n=35)=>s.length>n?s.slice(0,n)+'…':s
const brief=s=>small(String(s||'').split(/[。；\n]/)[0].trim(),32)
function numberAge(text,d){
 if(!text)return d
 if(/^\d+$/.test(text))return +text
 let [a,b]=text.split('十'),digit=k=>'零一二三四五六七八九'.indexOf(k.replace('两','二'))
 return b==null?digit(a):(a?digit(a):1)*10+(b?digit(b):0)
}
function ageAt(text,event,d){
 let n='([0-9一二三四五六七八九十两]{1,3})',r=new RegExp(n+'\\s*岁(?:开始|时|统一|正式|进行|才|左右)?(?:'+event+')|(?:'+event+')(?:年龄)?(?:为|是|在|定在|于|[:：])?\\s*'+n+'\\s*岁')
 let m=text.match(r);return m?numberAge(m[1]||m[2],d):d
}
export function setting(c,year=+String(c.date).slice(0,4)){
 let o=c.setting||{},w=[c.world,c.rules].join(' '),h=String(c.notes||'')||[c.world,c.bio].filter(t=>/父母|家里|家族|家庭|父亲|母亲/.test(t)).join(' '),hint=w+' '+h
 let past=year<1980||c.era===2
 let kind=resolve(o.kind,examples,match(w.replace(/(?:没有|无|禁止|不存在)(?:修仙|星际|魔法|异能)/g,''),[
  [/星际|星舰|太空|银河|星球|机甲|赛博|宇宙|未来科技/,'星际'],[/末世|废土|丧尸|避难所/,'末世'],[/修真|修仙|灵根|飞升|仙侠|剑宗|仙门|宗门|灵气复苏/,'修仙'],[/魔法|巫师|法师|奇幻|精灵|魔幻/,'魔法'],[/宫廷|皇宫|王宫|后宫|深宫/,'宫廷'],[/古代|王朝|江湖|武侠|古风|民国|古言|古华夏|大唐|大明|大清|科举/,'旧时市镇'],[/乡村|村庄|农村|田园|乡下/,'乡村'],[/现代|当代|都市|豪门|校园|二十一世纪/,'当代城市']
 ],past?'旧时市镇':'当代城市'))
 let [places,jobs,sound,detail,action,skill,result,exam,channel,ratio,book,clothes,relic]=profiles[kind]
 let loc=places.split(' '),care=resolve(o.care,careTypes,match(h,[
 [/孤儿院|福利院|育幼院/,'机构照护'],[/保姆|奶妈|乳母|育儿|管家|育婴|专业(?:的)?(?:人|团队|机构|照护|保育|阿姨)|专人|保育员|专业人员|家庭教师/,'专业照护'],[/(?:祖父母|奶奶|外婆|爷爷|姥姥|外公|祖辈).{0,12}(?:养大|抚养|养育|带大|照看|带着|照顾)|隔代/,'祖辈照护']
 ],'家人照护'))
 let marriage=resolve(o.marriage,couples,match(h,[[/离异|离婚/,'离异'],[/分居/,'分居'],[/联姻|政治婚姻|利益婚姻|包办婚姻|契约婚姻/,'家族联姻']],(c.family||[]).filter(p=>parentRole(p.role)).length===2?'共同生活':'未设伴侣'))
 let contact=resolve(o.contact,contacts,match(h,[[/只顾|各过各|疏离|不闻不问|冷漠|漠不关心|从不回|不管孩子|无暇|很少|常年|各自.{0,7}(?:工作|生活)|全权|忙于|忙碌|工作狂|交由.{0,7}看管/,'忙于各自生活'],[/偶尔|有空|周末|寄宿/,'偶尔见面']],care==='家人照护'?'经常在家':'偶尔见面'))
 let level=resolve(o.level,levels,match(h,[
  [/赤贫|一贫如洗|清贫|贫困|一无所有/,'清贫'],[/贫|拮据|困窘|清寒|穷|负债|低保/,'拮据'],
  [/财阀|首富|顶级豪门|顶尖豪门|商业帝国/,'顶级财阀'],[/豪门|世家|权贵|贵族|皇族|世袭/,'豪门世家'],
  [/豪富|亿万|巨富|巨贾|家财万贯/,'豪富'],[/富裕|富豪|富商|上流|有钱|富二代/,'富裕'],
  [/宽裕|富足/,'宽裕'],[/小康|中产/,'小康'],[/工薪|普通家庭|平民/,'普通']
 ],c.cash<500?'清贫':c.cash<1000?'拮据':c.cash>=8000000?'顶级财阀':c.cash>=1500000?'豪门世家':c.cash>=300000?'豪富':c.cash>=80000?'富裕':c.cash>=35000?'宽裕':c.cash>=24000?'小康':'普通'))
 let trade=resolve(o.trade,trades,match(h||(c.family||[]).filter(p=>parentRole(p.role)&&p.manualJob).map(p=>p.job).join(' '),[
 [/行医|医生|医药|医师|大夫|药农|药铺|采药|中医|医学|郎中|护士/,'行医'],[/经商|商人|商贾|富商|商行|做生意|集团|企业家|总裁|财阀|商界|开店|商户|开了一家/,'经商'],[/农民|种地|农户|种植|农家|务农|耕田/,'务农'],[/书香|教师|教授|教育|书院|读书人/,'书香'],[/演员|歌手|娱乐圈|演艺|音乐|跳舞|戏班|明星/,'演艺'],[/官宦|官员|政界|朝臣|政治世家/,'政务'],[/将军|军人|军官|军旅|军方/,'军旅'],[/木匠|手艺|裁缝|工匠/,'工艺'],[/科学家|研究员|实验室|科研/,'科研'],[/渔民|打渔|捕鱼|渔家/,'渔业']
 ],'日常'))
 let abo=resolve(o.social,socials,!/非\s*abo|无第二性别/i.test(w)&&/a\s*[/·、-]?\s*b\s*[/·、-]?\s*o|第二性别|信息素|omega|alpha/i.test(hint)?'ABO':'普通')==='ABO'
 let marker=Number(o.diffAge||ageAt(w,'分化|觉醒第二性别',16)),schoolAge=Number(o.schoolAge||ageAt(w,'入学|上学|入宗|入门',6))
 if(o.school)loc[2]=o.school
 if(o.home)loc[0]=o.home
 if(o.site)loc[4]=o.site
 if(o.school||o.site||o.action){action=o.action||'去'+(o.site||loc[2])+'练习';result='我把刚学会的步骤又试了一遍，记下了最容易出错的地方。'}
 let channelAuto=match(w,[[/禁用手机|没有手机|无手机|以书信|不能用手机/,'书信'],[/全息|光脑|星网/,'终端'],[/智能手机|移动互联网/,'手机'],[/飞鸽传书/,'书信']],channel||(year<1998?'书信':year<2011?'短信':'手机'))
 const activity=tasks[trade].slice()
 if(o.familyAction){activity[1]=o.familyAction;activity[2]='我试着独立做完了这件事，发现有些细节还需要请教。'}
 const custodian=care==='专业照护'?(h.match(/育儿师|保姆|育婴师|管家|乳母|奶娘|家庭教师|奶妈|嬷嬷/)?.[0]||'照护师'):care==='机构照护'?'保育员':care==='祖辈照护'?'长辈':'家人'
 if(abo){loc[6]=['当代城市','星际','乡村','末世'].includes(kind)?'分化中心':'辨型堂';if(!o.school&&!past&&kind==='当代城市')loc[2]='综合学园'}
 if(/无学校|没有学校|在家教育|在家上学|不设学校/.test(w))loc[2]='家庭书房'
 return {...society(c),kind,abo,marker,schoolAge,care,contact,marriage,level,trade,custodian,activity,places:loc,jobs:o.jobs?.trim()?o.jobs.trim().split(/[、，, \s]+/).filter(Boolean):jobs.split(' '),sound,detail,action,skill:o.skill||skill,result,exam,channel:o.channel&&o.channel!=='自动'?o.channel:channelAuto,ratio,book,clothes,relic,homeWork:o.familyAction||'',custom:!!o.action,worldBrief:brief(c.world),familyBrief:brief(c.notes),
 price:Number(o.price)||1,modern:['当代城市','乡村'].includes(kind),busy:contact==='忙于各自生活',indirect:care!=='家人照护',strict:/严格|严厉|高压|管教很严|重规矩/.test(h),split:/无学校|没有学校|在家教育|在家上学|不设学校/.test(w)}
}
export function checkSetting(c){
 const s=setting(c),o=c.setting||{}
 if(!Number.isInteger(s.schoolAge)||s.schoolAge<3||s.schoolAge>17)throw Error('请在世界规则里将入学年龄设为 3 至 17 岁。')
 if(s.abo&&(!Number.isInteger(s.marker)||s.marker<1||s.marker>100))throw Error('请在世界规则里核对分化年龄（1 至 100 岁）。')
 if(o.price!==''&&o.price!=null&&(!Number.isFinite(+o.price)||+o.price<=0||+o.price>1000))throw Error('请核对物价倍率。')
 if(s.abo){validateAbo(c)
 for(let n of [c.scent?.sensitivity,c.scent?.intensity])if(n!=null&&(!Number.isFinite(+n)||+n<0||+n>100))throw Error('气息强度和感知请填 0 至 100，或留空。')}
 if(!s.jobs.length)throw Error('请用顿号分隔职业。')
}
export function shortSetting(s,hidden=[]){
 let tags=[s.kind,s.abo?'ABO':'',s.split?'居家学习':s.schoolAge+' 岁入学']
 if(!hidden.includes('身世'))tags.push(s.care,s.contact)
 return tags.filter(Boolean).join(' · ')
}
