export default function ResearchEvidence({en}:{en:boolean}){
const content=en?{
title:"Research evidence & original work",intro:"This case study is grounded in the original project files. Statistical definitions follow the final presentation and evidence ledger. Names and participant information have been withheld; the original archive remains in my private file library.",
metrics:[["52","Valid questionnaires"],["9","Semi-structured interviews"],["10","Coded profile screenshots"],["6","Public posts and comments"]],
skillsTitle:"Skills and supporting evidence",skills:[["Task breakdown & collaboration","Team task instructions","Translated course requirements into an actionable workflow, specifying deliverables, IDs, archiving, anonymity and deadlines."],["Independent collection & traceability","Evidence ledger · P identifiers","My contributions: two interviews, four Moments profile codings and two public online sources. Teammates contributed the remainder."],["Critical AI use & research judgment","P01 outline drafts","Removed AI-generated assumptions and illustrative quotations; added our own research and unanswered questions."],["Reflective analysis","Final presentation · personal reflection","Recognized that screenshots cannot reveal private motivations; small samples, selection bias and competing explanations remained limitations."]],
materials:"Project materials",report:"Read the English research report",original:"Original interactive report (Chinese, names redacted)",index:"Download evidence index & methodology (English)",note:"The original survey contains IP addresses, and some screenshots and interviews contain private information; these are not copied here. Authorship of the interactive report is still being confirmed. Team and AI contributions are attributed separately."
}:{
title:"项目证据与原始成果",intro:"本案例依据提交的真实项目文件补充；统计口径以最终汇报及台账为准。组员及受访者信息已隐去，原始档案保留于本人文件库。",
metrics:[["52","有效问卷"],["9","半结构化访谈"],["10","主页截图编码"],["6","公开帖文及评论"]],
skillsTitle:"个人能力与证据",skills:[["需求拆解与协作","分工说明","将老师要求改写成任务流程，说明交付物、编号、归档、匿名与截止时间。"],["独立采集与可追溯记录","证据台账 P 编号","本人 2 条访谈、4 条朋友圈编码、2 条网络资料；其余由组员贡献。"],["审辨 AI 与研究意识","P01 大纲初稿 / 终稿","删除 AI 预设结论和示范引文，补充本组实际研究与待验证问题。"],["反思性分析","最终汇报 / 个人反思","承认截图不能直接说明心理；小样本、选择偏差及竞争解释未充分判别。"]],
materials:"成果材料",report:"英文研究报告（翻译整理版）",original:"交互式调研网页（姓名脱敏展示副本）",index:"下载证据目录与研究口径（脱敏整理版）",note:"原始问卷含 IP、部分截图和访谈有私人信息，未将其复制到本站。交互网页的制作归属尚待确认；不把组员或 AI 的成果误归个人。"
};
return <section className="detail-section research-case"><h2>{content.title}</h2><p>{content.intro}</p>
<div className="research-numbers">{content.metrics.map(([n,label])=><div key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>
<h3>{content.skillsTitle}</h3><div className="research-table">{content.skills.map(([skill,source,note])=><div key={skill}><strong>{skill}</strong><small>{source}</small><p>{note}</p></div>)}</div>
<h3>{content.materials}</h3><div className="research-files">{en&&<a className="result-link" href="/research/report-en.html" target="_blank" rel="noreferrer">{content.report}</a>}<a className="result-link" href="/research/interactive-report.html" target="_blank" rel="noreferrer">{content.original}</a><a className="result-link" href={en?"/research/evidence-index-en.md":"/research/evidence-index.md"} download>{content.index}</a></div><p className="muted">{content.note}</p></section>
}
