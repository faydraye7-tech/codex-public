import {draw,rank,ranks} from './abo.js'
import {households} from './background.js'

const names=()=>Object.keys(households)
export const index=(g,p=g.me)=>Math.max(0,names().indexOf(p===g.me||p.kin?g.env.level:p.household||'普通'))
export const campusBand=group=>[2,4,5,2,5,3,4,4,3,1,6,7][group]??3
export const venueBand=(place,club)=>club?(/马术|高尔夫|赛车|游艇/.test(place)?7:/滑雪|帆船|投资/.test(place)?5:3):({高级会所:7,高档餐厅:6,艺术展馆:5,酒吧:3,夜店:4,健身房:3,商业中心:3,咖啡馆:3}[place]??3)
function weighted(arr,weight,roll){
 let sum=0
 const totals=arr.map((x,i)=>sum+=weight(x,i))
 return arr[totals.findIndex(n=>n>sum*roll)]??arr.at(-1)
}
// Only newly created contacts draw from the local social pool. Existing people keep their traits.
export function assign(g,p,band=null){
 if(p.kin||p.household||p===g.me)return
 const own=index(g),target=typeof band==='number'?band*.56+own*.44:own
 const broad=band==='population'||draw(g.seed,p.id,552)<.12
 const labels=names()
 const pos=weighted(labels,(_,i)=>broad?[5,12,28,22,15,9,5,3,1][i]:Math.exp(-Math.abs(i-target)*.99),draw(g.seed,p.id,553))
 p.household=pos
 if(!broad&&g.env.abo){
  const type=rank(g,g.me),tilt=type?[.65,.42,.07,-.18,-.38][ranks.indexOf(type)]:0
  p.rankContext=Math.min(1.65,Math.max(-1.25,(labels.indexOf(pos)-3)*.22+tilt))
 }
}
export function fromBackground(background=''){
 if(/财阀/.test(background))return '顶级财阀'
 if(/豪门|世家子弟|家族企业继承人/.test(background))return '豪门世家'
 if(/海外企业主|跨国企业高管/.test(background))return '豪富'
 if(/企业|经营者|管理层|演艺世家/.test(background))return '富裕'
 if(/教师|研究|科研|教授|学术世家|跨境|国际|外派/.test(background))return '宽裕'
 if(/奖学金|助学金|资助/.test(background))return '拮据'
 return /双职工|个体经营/.test(background)?'小康':'普通'
}
export function affinity(g,p,q){
 const dist=Math.abs(index(g,p)-index(g,q)),x=rank(g,p),y=rank(g,q)
 const diff=x&&y?Math.abs(ranks.indexOf(x)-ranks.indexOf(y)):0
 return .015+Math.exp(-dist*.78-diff*.7)
}
export function pick(g,pool,key,p=g.me,band=null){
 if(!pool.length)return null
 return weighted(pool,q=>affinity(g,p,q)*(band==null?1:.08+Math.exp(-Math.abs(index(g,q)-band)*.7)),draw(g.seed,p.id,key))
}
export function biography(g,p,group){
 const n=index(g,p)
 const prospects=[
  ['助学金生','务农家庭','临时工家庭'],['一线工人','小店帮工家庭','助学金生'],['工薪家庭','社区职员','技术工人'],
  ['个体商户','双职工家庭','教师家庭'],['教师家庭','医生家庭','技术骨干'],['企业管理层','科研家庭','企业经营者'],
  ['海外企业主','企业经营者','跨国企业高管'],['世家子弟','豪门世家','家族企业继承人'],['财阀家庭','家族企业继承人','财阀家庭']
 ]
 if(n<3&&[10,11].includes(group))return '全额奖学金生'
 if(group===7&&n>=2&&n<=6)return n>=5?'演艺世家':'艺术从业者'
 if(group===8&&n<=5)return n<=2?'体育特长生':'教练家庭'
 if(group===6&&n<=5)return n<=2?'竞赛奖学金生':'科研家庭'
 return prospects[n][Math.floor(draw(g.seed,p.id,559)*3)]
}
