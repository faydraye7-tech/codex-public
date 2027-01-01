import {surname} from './background.js'
import {draw} from './abo.js'
const groups={
 男:'浩然 嘉豪 明轩 铭泽 建国 志明 俊杰 远航 凯文 宇航 家辉 文博 绍辉 晨阳 子豪 泽宇 立诚 国强 云帆 宏伟 家骏 志刚 一鸣 俊涛 东升 旭东 恒毅 健平 哲远 柏松 志远 文昊 宗翰 书豪 绍杰 博文 承志 维栋 旭 明 凯 峰 斌 伟 杰 诚 博 亮 勇 俊 涛 皓 松 健 强 鹏 航 辉 豪 超 锋'.split(' '),
 女:'欣怡 梦瑶 小雅 佳慧 雨桐 嘉怡 诗涵 婉晴 佳宁 思妍 若琳 雅琪 一菲 安琪 晓雯 静怡 雨薇 书瑶 子萱 雪莹 明珠 文静 秀兰 慧敏 晓燕 惠玲 芷晴 思颖 语嫣 心妍 欣然 丽华 雨欣 佩珊 可馨 若彤 佳琪 紫妍 晴 颖 妍 珊 萱 琳 悦 怡 雯 莉 芳 婷 玲 慧 媛 婕 瑶 菲 娜 婧 燕 静 蕾'.split(' '),
 其他:'思远 平安 晨曦 知行 怀安 子墨 清和 逸宁 乐言 一帆 林 希 安 宁 乔 晨 凡'.split(' ')
}
export function styled(full,gender,extra=0){
 const pool=groups[gender]||groups.其他,last=surname(full)
 let n=extra
 for(const ch of full)n=(Math.imul(31,n)+ch.codePointAt(0))>>>0
 return last+pool[Math.floor(draw(n,23,63)*pool.length)]
}
export function generate(g,p){
 let old=p.name,i=0
 do {p.name=styled(old,p.gender,p.id+i++)} while(i<64&&(p.name===g.me?.name||g.people?.some(x=>x!==p&&x.name===p.name)))
 p.autoName=true
 return p
}
// Only offer re-naming for old simulator characters. Never rewrite authored history.
export function renewable(g){
 if(g.v5At==null)return []
 const edits=new Set()
 for(const a of g.ops.slice(0,g.v5At))if(a.type==='改写')for(const p of a.val.people||[])edits.add(p.id)
 return g.people.filter(p=>!p.dead&&!p.autoName&&p.manualName==null&&!edits.has(p.id)&&!g.c.family.some(x=>x.name===p.name)&&!g.pastLives.some(x=>x.name===p.name)&&groups[p.gender]&&!groups[p.gender].includes(p.name.slice(surname(p.name).length)))
}
export function refresh(g){
 const people=renewable(g)
 for(const p of people){p.previousName=p.name;generate(g,p)}
 return '重新整理了 '+people.length+' 位随机人物的姓名。旧事仍按当时的名字记录。'
}
