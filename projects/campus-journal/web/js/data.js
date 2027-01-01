
"use strict";
const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>Array.from(root.querySelectorAll(q))
const esc=v=>String(v??'').replace(/[<>"'&]/g,x=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[x])
const icon=(name,size=18)=>`<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[name]||''}</svg>`
const pad=n=>String(n).padStart(2,'0'), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),today=()=>iso(new Date())
const fmt=d=>d?d.replace(/^(\d+)-0?(\d+)(?:-0?(\d+))?$/,(_,y,m,a)=>`${y} 年 ${m} 月${a?' '+a+' 日':''}`):'日期待补'
const days=d=>new Date(d+'T12:00:00'), shift=(s,n)=>{let d=days(s);d.setDate(d.getDate()+n);return iso(d)}
const academic=(d,start=9)=>d?Number(d.slice(0,4))-(Number(d.slice(5,7))<start):0
const term=(d,start)=>`${academic(d,start)}-${(+d.slice(5,7)>=2&&+d.slice(5,7)<start)?2:1}`
const types={'志愿服务':['HeartHandshake','green'],'学科竞赛':['Trophy','amber'],'文体活动':['Dumbbell','violet'],'社团活动':['UsersRound','blue'],'荣誉证书':['Award','amber'],'社会实践':['Leaf','green'],'学业成绩':['BookOpen','blue'],'学生工作':['BriefcaseBusiness','violet'],'其他':['Bookmark','gray']}
const edus=['德育','智育','体育','美育','劳育'], levels=['国家级','省级','市级','校级','院级','其他']
const gradeNames=['全部','大一','大二','大三','大四'],viewNames={timeline:['ListTree','时间轴'],wall:['LayoutGrid','卡片墙'],table:['Table2','表格'],calendar:['CalendarDays','日历']}
const fields={name:'姓名',school:'学校',college:'学院',major:'专业',year:'入学年份',className:'班级',sid:'学号'}
const cols={title:'事项名称',date:'开始日期',end:'结束日期',type:'事项类型',org:'主办方',award:'奖项',level:'级别',role:'担任角色',holder:'授予对象',hours:'志愿时长',edu:'五育分类',tags:'标签',desc:'经历描述',expires:'材料有效期',review:'待核对',note:'私有备注',area:'所在区域',images:'证明材料',certificateChoice:'证书库收录状态'}
const assets={};const asset=n=>assets[n]||'assets/'+n+'.webp'
function entry(a={}){return {id:uid(),date:today(),title:'',end:'',type:'其他',org:'',award:'',level:'',role:'',hours:0,edu:[],tags:[],images:[],desc:'',note:'',expires:'',review:false,area:'normal',history:[],...a}}
let data,draft=null,key='sg-guest'
function initial(){
 return {profile:{name:'我的档案',school:'',college:'',major:'',className:'',sid:'',year:academic(today()),avatar:''},events:[],start:9,goal:15,exports:[],dark:false}
}
function readSession(k,def){try{return JSON.parse(sessionStorage.getItem(key+k))??def}catch{return def}}
function session(k,v){try{sessionStorage.setItem(key+k,JSON.stringify(v))}catch{}}
const grade=e=>academic(storyStart(e),data.start)-Number(data.profile.year)+1
const currentGrade=()=>{let n=grade({date:today()});return n>=1&&n<=4?n:0}
const yearLabel=y=>`${y}–${y+1} 学年`
function statsFor(events){
 events=events.filter(achieved)
 return {total:events.length,awards:events.filter(e=>e.award).length,hours:Number(events.reduce((n,e)=>n+(+e.hours||0),0).toFixed(1)),
 counts:edus.map(x=>events.filter(e=>e.edu.includes(x)).length),pictures:events.filter(e=>e.images.length).length,review:events.filter(e=>e.review).length}
}
function sorted(a,b){return (storyStart(a)||'9999').localeCompare(storyStart(b)||'9999')||(a.order||0)-(b.order||0)}
function groupBy(events,fn){
 const map=new Map()
 for(const e of events)for(const k of [fn(e)].flat()){if(!map.has(k))map.set(k,[]);map.get(k).push(e)}
 return map
}
function resizeImage(src,width=1800,quality=.88){
 return new Promise((resolve,reject)=>{
  const img=new Image()
  img.onerror=()=>reject(Error('读取图片失败，请使用 JPG、PNG 或 WebP'))
  img.onload=()=>{
    const canvas=document.createElement('canvas')
    const scale=Math.min(1,width/Math.max(img.width,img.height))
    canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
    resolve({src:canvas.toDataURL('image/jpeg',quality),width:canvas.width,height:canvas.height})
  }
  img.src=src
 })
}
async function fromFile(file,width){
 if(!file.type.startsWith('image/')||file.size>25*1024*1024)throw Error('请选择 25 MB 以内的图片')
 const url=URL.createObjectURL(file)
 try{return (await resizeImage(url,width)).src}finally{URL.revokeObjectURL(url)}
}
// Uncertain dates have no invented day. Bounds are used only for comparisons.
function dateBounds(e){
 const m=e.period
 if(!e.date&&/^\d{4}-(?:0[1-9]|1[0-2]|春|秋)$/.test(m)){
 const year=+m.slice(0,4),season=m.slice(5)
 if(season==='秋')return [year+'-'+pad(data.start)+'-01',(year+1)+'-01-31']
 if(season==='春')return [year+'-02-01',iso(new Date(year,data.start-1,0,12))]
 return [m+'-01',iso(new Date(year,+season,0,12))]
 }
 return [e.date||'',e.ongoing&&e.date&&e.date<today()?today():e.end||e.date||'']
}
const storyStart=e=>dateBounds(e)[0]
const storyDate=e=>e.date||(e.period?.match?.(/^\d{4}-[春秋]$/)?e.period.replace('-',' 年 ')+'季学期':e.period?fmt(e.period):'')
const storyRange=e=>(storyDate(e)||'日期待补')+(e.ongoing?' 至今':e.end?' 至 '+e.end:'')
const achieved=e=>!['计划中','已取消'].includes(e.stageStatus)
function storyMonths(e){
 const [a,b]=dateBounds(e),out=[]
 if(a&&b)for(let y=+a.slice(0,4);y<=+b.slice(0,4)&&y<=+a.slice(0,4)+200;y++){
 for(let i=1;i<=12;i++){const m=y+'-'+pad(i);if(m>=a.slice(0,7)&&m<=b.slice(0,7))out.push(m)}
 }
 return out
}
function inWeek(e,start){
 const [a,b]=dateBounds(e)
 return !!e.date&&a<=shift(start,6)&&b>=start
}
function historyIdentity(p){return {college:p.college||'',major:p.major||'',className:p.className||''}}
