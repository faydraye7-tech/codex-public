// One action covers one part of the remaining month. Scheduled interruptions
// return control to the player before the next calendar boundary.
import {iso} from './game.js'
export const MAX=12
export const defaultCount=4
export const monthKey=t=>iso(t).slice(0,7)
export function checked(n){
 if(!Number.isInteger(n)||n<1||n>MAX)throw Error('每月行动次数请填 1 至 12 的整数。')
 return n
}
export function boundary(t){
 const d=new Date(t*60000)
 return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)/60000
}
export function reset(g){
 g.plan={month:monthKey(g.t),total:checked(g.c.actions??defaultCount),used:0,start:g.t}
}
export function left(g){return Math.max(0,g.plan.total-g.plan.used)}
export function counts(a){
 if(a.type==='推荐回应'&&a.val==='略过'||a.type==='育儿安排'&&['家庭照护','自动养育','专业托管'].includes(a.val))return false
 if(a.type==='私人时光'&&a.val==='终身标记')return false
 return !['相处约定','家庭条件','父母核对','升学决定','体重计划','布置','评估标记','事后决定','周期处理','世界规则','匹配登记','报名活动','退出组织','整理姓名','事件回应','事件频率','收起事件','选专业','求学中止','辞职','快进','回应','日程','取消安排','托管','养育','屏蔽','购买','物品','改写','分支','接管','月度设置','使用护理品','登记','调整照护','结束标记','个人边界','整理私物','撤回同意','约会答复','邀请开关','请对方提议','引导设置','略过际遇','稍后处理'].includes(a.type)
}
export function tune(g,n){
 g.c.actions=checked(n)
 if(!g.plan.used&&g.plan.start===g.t)g.plan.total=n
 return '每月 '+n+' 次行动，'+(g.plan.total===n?'本月已生效。':'下月起生效，当前进度保留。')
}
export function slot(g){
 const {total,start,used}=g.plan
 const elapsed=Math.floor(Math.max(0,g.t-start)*total/Math.max(1,boundary(g.t)-start))
 return Math.min(total-1,Math.max(used,elapsed))
}
export function spend(g){
 if(!left(g))throw Error('本月主要行动已用完。处理眼前的事后可进入下月。')
 const end=boundary(g.t),available=left(g)
 g.plan.used++
 if(available===1)return end
 // Keep the clock stable when there are full days left in the current slot.
 const span=end-g.t
 return Math.min(end-1,g.t+Math.max(1,Math.floor(span/(available*1440))*1440||Math.floor(span/available)))
}
export function target(g,a,minutes){
 if(a.type==='快进')return g.t+minutes
 if(!counts(a))return g.t
 const t=spend(g)
 return a.type==='自由行动'&&a.durationExplicit&&minutes>0?Math.max(t,g.t+minutes):t
}
export function meter(g){return g.plan.month+' · 本月剩余 '+left(g)+' / '+g.plan.total+' 次'}
export function validate(g){
 let p=g.plan
 if(!p||p.month!==monthKey(g.t)||p.start>g.t||monthKey(p.start)!==p.month||!Number.isInteger(p.used)||p.used<0||p.used>checked(p.total))throw Error('月度进度与日期不一致，请检查备份。')
}

