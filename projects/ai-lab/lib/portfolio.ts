import type {EnglishContent} from "./english";
export type Entry={date:string;title:string;body:string};
export type Project={id:string;title:string;subtitle:string;category:string;status:string;description:string;motivation:string;role:string;ai:string;outcome:string;next:string;timeline:Entry[];links:{label:string;url:string}[];images:{url:string;caption:string}[];tone:string;en?:EnglishContent};
export const categories=["AI 教育","AI 商业分析","AI 创作","独立研究","其他"];
export const statuses=["持续迭代","持续学习","阶段性完成","构思中","已完成"];
export const seeds:Project[]=[
{id:"zhijie",title:"每日认知边界拓展",subtitle:"知界 · 自适应学习实验",category:categories[0],status:"持续迭代",tone:"sage",
description:"一个以好奇心为起点、结合最近发展区理论的跨学科学习系统。让每日阅读、答题反馈和知识档案形成持续学习闭环。",
motivation:"希望每天接触一个过去不了解的知识，不被专业限制，让学习从真实而有趣的现象出发。",
role:"提出学习机制和选题偏好，逐题回答并解释理由，对知识的理解与内容难度进行真实反馈。",
ai:"协助生成并核实学习文章、设置三道检验题、根据正确性与理由调整难度；配合 Sites 形成中文学习档案。",
outcome:"已建立每日认知边界拓展自动化和「知界」学习站。已提交 Day 004 乌鸦社会学习篇的答案与理由。没有反馈时不假定掌握。",
next:"核对每日学习记录与反馈是否完整同步，避免主题重复，持续完善薄弱点和难度记录。",
timeline:[{date:"2026-12-27",title:"建立中文学习站",body:"提出按天记录主题、核心概念、答题理由、批改与难度调整的需求。"},{"date":"2026-12",title:"重新定义选题方向",body:"专业背景只用于判断理解能力，而不限制选题；优先以有趣的故事和现象引入知识。"},{"date":"2026-12",title:"完成 Day 004 答题反馈",body:"围绕乌鸦的社会学习提交三题答案，要求根据理由而非仅凭选项判断理解程度。"}],
links:[],images:[]},
{id:"economy",title:"数字经济行业观察",subtitle:"从行业动态到商业逻辑",category:categories[1],status:"持续学习",tone:"blue",
description:"定期观察数字平台、商业模式与技术应用，通过经济学概念理解行业变化，并在 AI 辅助下形成自己的商业判断。",
motivation:"作为数字经济专业学生，希望把课堂概念与真实商业场景联系起来，而不是停留在新闻摘要。",
role:"设计周报阅读需求，主动比较平台的长期与短期收益；从转换成本、客户生命周期和模型供应能力等角度独立分析。",
ai:"自动整理并核实行业周报，提供案例、原理和分析框架，作为讨论与进一步推理的起点。",
outcome:"已设置每周一的数字经济行业周报。已有对 A/B 平台商业模式的讨论，提出 A 平台或适合孵化小企业、B 平台或对长期需求复杂的企业更有吸引力；这是个人判断而非已证实结论。",
next:"持续记录案例、来源和判断依据，在后续行业变化中检验自己的假设。",
timeline:[{date:"2026-12",title:"定制数字经济周报",body:"设定每周精选 3–5 条实质动态，结合经济原理与市场影响，区分事实和推测。"},{"date":"2026-12",title:"比较 A/B 平台模式",body:"讨论短期成本、长期数据积累、模型迭代以及转换成本。"},{"date":"2026-12",title:"补充小企业视角",body:"分析 OPC 公司涌现时平台获客与潜在成长收益的关系。"}],links:[],images:[]},
{id:"life",title:"交互式人生模拟器",subtitle:"此生由我 · Vibe Coding",category:categories[2],status:"持续迭代",tone:"rose",
description:"以自然语言定义人生养成游戏的世界、规则和交互。通过体验中的问题不断补充逻辑，探索一个更具一致性的模拟世界。",
motivation:"让人生选择与环境、关系和身份真正产生影响，而不是只做一组数值变化。",
role:"提出世界规则、家庭条件分层、学校选择、关系分类、伴侣匹配的体验差异，以及阶层对认识人群概率的影响。",
ai:"将自然语言需求转化为站点和交互逻辑，辅助实现并根据反馈迭代。仍需通过实际体验核对规则是否正确。",
outcome:"已建立「此生由我」互动站点，并提出一系列具体迭代需求。尚未将每条反馈的实现情况视为已验证。",
next:"逐项测试家庭设定一致性、教育路径、关系分类、阶层分布及高低匹配度伴侣的互动差异。",
timeline:[{date:"2026-12",title:"定义模拟世界与档案",body:"设计家庭、人物、教育及人生选择相关规则。"},{"date":"2026-12",title:"改进学校与阶层机制",body:"要求各阶段毕业后可选学校，并增加学校及家庭条件的分层。"},{"date":"2026-12",title:"深化关系与匹配体验",body:"要求关系按认识时期和场所分类，匹配度影响相处体验；不同阶层的社交概率应有所差异。"}],links:[],images:[]},
{id:"research",title:"数字社会行为研究",subtitle:"朋友圈「仅三天可见＋置顶一堆」",category:categories[3],status:"阶段性完成",tone:"sand",
description:"《数智社会学》五人课程研究：从私人观察形成研究问题，以四条证据链、概念对齐及反例检验分析选择性暴露。人为主导、AI 辅助的研究项目，不冒称纯 AI 作品。",
motivation:"从身边一个朋友圈的可见性变化发现看似矛盾的展示与隐藏行为，希望探究背后的数字社交机制。私人经历仅作为访谈背景。",
role:"提出题目并撰写分工说明：任务流程、交付物、编码规则、证据文件归档和截止时间。台账 P 编号记录本人 2 条访谈、4 条朋友圈编码、2 条网络公开资料；修改研究大纲，主导最终汇报整合。本人回忆约两周打磨 PPT 与讲稿。问卷设计回收及词云、其余访谈和网络资料等由组员分工完成。",
ai:"Workbuddy 等 AI 辅助提纲、语言和思路；P01 大纲由 AI 结构初稿改写为包含本组问题的终稿，删除示例引文与预设判断。小组成员还核查了问卷逻辑跳转、优化题项与访谈提纲。选题、真实证据采集及关键判断由人完成。组员记录核查 AI 误用 N=52 分母及将置顶等同炫耀的定性。",
outcome:"最终汇报记录 52 份有效问卷、9 人半结构访谈、10 张主页截图编码、6 条公开帖文。6/52 人同时仅三天可见且置顶≥6 条（11.54%）。有置顶者分支 Q7（N=27，多选）纪念珍藏 77.78%，人设展演 37.04%；目标组中 5/6 因纪念置顶。保留隐私防御与印象管理，同时补充数字记忆整理解释。已完成课程汇报；结果仅是样本描述。",
next:"扩大并改善抽样，设计能区分竞争解释的访谈或对比；明确两个 N=27 跳题分支不等同，避免由行为相关推断因果。本人反思仍需克服拖延并改善现场表达。",
timeline:[{date:"2026-11",title:"提出问题与分工规范",body:"先写小组初始判断，分解五类任务，要求证据编号、截图归档、匿名及 AI 协作留痕。"},{"date":"2026-11-25",title:"整理个人证据",body:"台账 P 编号记录本人 2 条访谈、4 条朋友圈编码、2 条公开话语资料。"},{"date":"2026-11-26",title:"核查与修订大纲",body:"保留结构，删去 AI 预设判断与示范引文，加入网络搜索与本组判断，留下待验证数据和反例空位。"},{"date":"2026-12",title:"形成最终证据链",body:"小组回收 52 份有效问卷，汇总 9 条访谈、10 条截图编码、6 条网络资料；分离跳题分母并筛出 6 人目标组。"},{"date":"2026-12",title:"课程汇报与反思",body:"终稿加入概念透镜、竞争解释、五项研究局限及人机分工；个人反思强调事实需人工采集，结论应有证据链支持。"}],links:[],images:[]}
];

const originalResearch:Project={id:"research",title:"数字社会行为研究",subtitle:"朋友圈可见性与置顶行为",category:categories[3],status:"阶段性完成",tone:"sand",
description:"《数智社会学》课程研究：探究朋友圈仅三天可见，同时置顶多条动态的行为。作为独立研究能力的展示，不归为 AI 作品。",
motivation:"从自己和身边人的朋友圈使用方式出发，探究看似矛盾的展示与隐藏行为。",
role:"主导关键研究工作，与组员协作收集问卷，结合朋友圈主页截图、访谈及网络检索，独立打磨汇报 PPT 和讲稿约两周。",
ai:"本项目归为独立研究；未确认的 AI 辅助环节不计入成果，不将研究设计、分析或汇报归功于 AI。",
outcome:"收集 52 份有效问卷；以 6 条及以上定义“多条置顶”，其中仅三天可见且置顶至少 6 条的受访者有 6 人，占 11.54%。已完成课程汇报。结果仅代表该样本。",
next:"若继续研究，可扩大样本、改进访谈设计并明确区分行为描述与动机推断。",
timeline:[{date:"课程研究阶段",title:"确定问题与操作定义",body:"将 6 条及以上定义为多条置顶，采用问卷、截图、访谈和网络检索。"},{"date":"数据收集阶段",title:"整理 52 份有效问卷",body:"识别符合两项条件的 6 位受访者，得到样本比例 11.54%。"},{"date":"课程汇报阶段",title:"独立打磨表达",body:"约两周反复调整 PPT 与讲稿；完成台上汇报并反思表现。"}],links:[],images:[]};
export function enrichPortfolio(projects:Project[]):Project[]{const updated=seeds.find(p=>p.id==="research")!;return projects.map(p=>{if(p.id!=="research")return p;const result={...p};for(const key of ["subtitle","description","motivation","role","ai","outcome","next","timeline"] as const){if(JSON.stringify(p[key])===JSON.stringify(originalResearch[key]))Object.assign(result,{[key]:updated[key]});}return result;});}
