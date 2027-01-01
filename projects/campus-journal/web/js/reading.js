"use strict"
function pdfPageNumbers(spec,total){
 if(!spec?.trim())return Array.from({length:Math.min(3,total)},(_,i)=>i+1)
 const nums=new Set()
 for(const expression of spec.normalize('NFKC').replace(/\s/g,'').split(/[,、]/)){
 const match=expression.match(/^(\d+)(?:[-至–—](\d+))?$/)
 if(!match)throw Error('页码请按 2、5-7 的格式填写')
 const a=+match[1],b=+(match[2]||a)
 if(a<1||a>b||b>total)throw Error(`页码超出范围，文档共 ${total} 页`)
 for(let i=a;i<=b;i++)nums.add(i)
 }
 return [...nums]
}
function imageObject(src){
 return new Promise((resolve,reject)=>{
 const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('无法读取图片'));img.src=src
 })
}
function clippedCanvas(img,r,max=1800){
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,scale=Math.min(1,max/Math.max(w*r.w,h*r.h))
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(r.w*w*scale));canvas.height=Math.max(1,Math.round(r.h*h*scale))
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.drawImage(img,r.x*w,r.y*h,r.w*w,r.h*h,0,0,canvas.width,canvas.height)
 return canvas
}
const entirePhoto={x:0,y:0,w:1,h:1}
function tiledBoxes(cols,rows){
 return Array.from({length:cols*rows},(_,i)=>({x:(i%cols)/cols,y:Math.floor(i/cols)/rows,w:1/cols,h:1/rows}))
}
// Score straight seams and quiet gutters bounded by strong, parallel edges.
function splitAxis(pixels,w,h,horizontal){
 const along=horizontal?h:w,cross=horizontal?w:h
 const edge=new Float32Array(along)
 for(let a=1;a<along;a++)for(let b=0;b<cross;b++){
 const index=horizontal?(a*w+b)*4:(b*w+a)*4,prev=index-(horizontal?w:1)*4
 const diff=Math.max(...[0,1,2].map(k=>Math.abs(pixels[index+k]-pixels[prev+k])))
 if(diff>22)edge[a]+=1/cross
 }
 const gap=Math.max(4,Math.round(along*.08)),hits=[]
 for(let a=Math.ceil(along*.14);a<along*.86;a++){
 if(edge[a]<.38)continue
 const last=hits.at(-1)
 if(last&&a-last.end<=gap){last.end=a;last.score=Math.max(last.score,edge[a])}
 else hits.push({start:a,end:a,score:edge[a]})
 }
 return hits.filter(s=>s.end-s.start<along*.17).sort((a,b)=>b.score-a.score).slice(0,3).map(s=>(s.start+s.end)/2/along).sort((a,b)=>a-b)
}
function guessBoxes(img){
 const c=clippedCanvas(img,entirePhoto,520),w=c.width,h=c.height,px=c.getContext('2d').getImageData(0,0,w,h).data
 const x=[0,...splitAxis(px,w,h,false),1],y=[0,...splitAxis(px,w,h,true),1]
 return y.slice(1).flatMap((b,i)=>x.slice(1).map((a,j)=>({x:x[j],y:y[i],w:a-x[j],h:b-y[i]})))
}
function paintBoxes(d,boxes){
 const el=$('.cropArea',d)
 $$('.cropRect',el).forEach(b=>b.remove())
 for(const [i,r] of boxes.entries()){
 const mark=document.createElement('span')
 mark.className='cropRect';mark.textContent=i+1
 Object.assign(mark.style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w*100+'%',height:r.h*100+'%'})
 el.append(mark)
 }
}
function allowDrawing(d,boxes,change){
 const el=$('.cropArea',d)
 let start,active
 const point=ev=>{
 const r=el.getBoundingClientRect(),bound=v=>Math.max(0,Math.min(1,v))
 return {x:bound((ev.clientX-r.left)/r.width),y:bound((ev.clientY-r.top)/r.height)}
 }
 el.onpointerdown=ev=>{
 if(!ev.isPrimary||ev.button!==0)return
 el.setPointerCapture(ev.pointerId);start=point(ev);active=null;ev.preventDefault()
 }
 el.onpointermove=ev=>{
 if(!start)return
 const p=point(ev)
 active={x:Math.min(p.x,start.x),y:Math.min(p.y,start.y),w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y)}
 paintBoxes(d,[...boxes,active])
 }
 el.onpointerup=()=>{
 if(active&&active.w>.02&&active.h>.012)change([...boxes,active])
 start=null;paintBoxes(d,boxes)
 }
 el.onpointercancel=()=>{start=null;paintBoxes(d,boxes)}
}
const cropArea=src=>`<div class="cropArea"><img src="${esc(src)}" draggable="false" alt="在图片上拖动框选区域"></div>`
const splitProofImage=protect(async(e,i)=>{
 const img=await imageObject(e.images[i]),auto=guessBoxes(img)
 const d=modal('拆分证书图片',`<div class="stack"><p class="muted">点下方布局调整，或清空后逐张拖框。每个框生成一张证书卡，保留原始拼图。</p>
 <div class="row wrapline">${['自动','左右','上下','四格','撤回一框','清空'].map((s,j)=>btn('layoutChoice',s,'','link',j)).join('')}</div>${cropArea(e.images[i])}
 <div id="pieces" class="stack"></div></div>`,cancelBtn()+btn('createPieces','确认拆分','','btn primary'),'large')
 const boxes=[],names=new Map()
 function change(next){
 $$('#pieces input',d).forEach((el,i)=>names.set(boxes[i],el.value))
 boxes.splice(0,boxes.length,...next);paintBoxes(d,boxes)
 $('#pieces',d).innerHTML=boxes.map((r,i)=>field('piece',`证书 ${i+1}`,names.get(r)||`${e.title} · ${i+1}`,'text','maxlength="120"')).join('')
 $('[data-act=createPieces]',d).disabled=boxes.length<2
 }
 $$('[data-act=layoutChoice]',d).forEach((b,j)=>b.onclick=()=>change([auto,tiledBoxes(2,1),tiledBoxes(1,2),tiledBoxes(2,2),boxes.slice(0,-1),[]][j]))
 allowDrawing(d,boxes,change);change(auto)
 $('[data-act=createPieces]',d).onclick=protect(()=>{
 const labels=$$('#pieces input',d).map(el=>el.value.trim())
 if(labels.some(s=>!s))throw Error('请为每张证书填写名称')
 const pieces=boxes.map(r=>clippedCanvas(img,r).toDataURL('image/jpeg',.94))
 const cards=pieces.map((_,j)=>({...defaultProof(e),title:labels[j],number:'',media:'i'+(e.images.length+j)}))
 e.images.push(...pieces);storeProofs(e,[...(e.proofs||[]),...cards],`已拆为 ${pieces.length} 张证书`)
 })
})
function rereadRegion(images,receive){
 const d=modal('局部重读',`<div class="stack">${images.length>1?selectField('pic','选择图片',images.map((_,i)=>'图片 '+(i+1)),'图片 1'):''}
 <p class="muted">在图上拖框，只替换选定字段。识别后可以改正文字。</p><div class="cropHost"></div>
 <div class="row wrapline">${btn('readPart','识别选区','Sparkles','btn')}<span role="status"></span></div>
 <div class="form">${selectField('target','要修正的字段',['title','date','org','award','role','desc','expires','number'].map(k=>cols[k]||'证书编号'),cols.title)}${field('result','识别文字')}</div></div>`,cancelBtn()+btn('takePart','填入这一项','','btn primary'),'large')
 const choose=$('[name=pic]',d),target=$('[name=target]',d),result=$('[name=result]',d),read=$('[data-act=readPart]',d),status=$('[role=status]',d)
 const key=()=>['title','date','org','award','role','desc','expires','number'][target.selectedIndex]
 const boxes=[]
 let token=0
 const show=()=>{
 boxes.length=0;result.value='';status.textContent='';token++
 $('.cropHost',d).innerHTML=cropArea(images[choose?.selectedIndex||0])
 allowDrawing(d,boxes,r=>{token++;boxes.splice(0,1,r.at(-1));status.textContent='已框选';result.value='' })
 }
 if(choose)choose.onchange=show
 show()
 read.onclick=protect(async()=>{
 if(!boxes.length)throw Error('请先在图片上拖框')
 const id=++token
 read.disabled=true;status.textContent='本机识别中…'
 let worker
 try{
 const img=$('.cropArea img',d),clip=clippedCanvas(img,boxes[0])
 worker=await openChineseReader()
 await worker.setParameters({tessedit_pageseg_mode:'6'})
 const raw=(await readSheet(worker,clip,()=>d.open&&id===token,()=>{},true)).text
 if(!d.open||id!==token)return
 result.value=key()==='number'?raw.replace(/^.*?编号:?\s*/,''):extractMaterial(raw)[key()]||raw
 status.textContent=raw?'请核对文字':'未读清，请重新框选或手填'
 }finally{if(worker)await worker.terminate().catch(()=>{});read.disabled=false}
 })
 $('[data-act=takePart]',d).onclick=()=>{
 const k=key(),value=result.value.trim()
 if(!value)return showError('请识别或填写文字',d)
 if(['date','expires'].includes(k)&&!validExtractionDate(value))return showError('日期请使用 YYYY-MM-DD 格式',d)
 receive(k,value,`图片 ${(choose?.selectedIndex||0)+1} · 局部重读`);d.close()
 }
}
const typeOfDay=/(?:活动|比赛|参赛|服务|获奖|公示|公布|颁发|发证|颁证|签发)(?:日期|时间|日)?\s*[:为]?\s*$/
function dateOptions(text){
 const result=[]
 const s=materialText(text)
 if(mandarinPaper(s)){
 const exam=examFacts(s)
 if(exam.date)result.push({value:exam.date,label:'测试日'})
 if(exam.issue)result.push({value:exam.issue,label:'发证日'})
 return result
 }
 for(const m of s.matchAll(/(?:[\d零〇一二三四五六七八九]{4})[年./-][\d零一二三四五六七八九十]{1,3}[月./-][\d零一二三四五六七八九十]{1,3}[日号]?/g)){
 const pre=s.slice(Math.max(0,m.index-12),m.index)
 if(unrelatedDate.test(pre))continue
 const tag=pre.match(typeOfDay)?.[0]||''
 if(!tag&&(/有效|出生|截止|失效|到期|报名/.test(pre)||/[日号\d]\s*(?:至|到|[-—~]+)\s*$/.test(pre)))continue
 const value=materialDates(m[0]).date
 if(!value)continue
 const label=/公示|公布/.test(tag)?'公示日':/颁发|发证|颁证|签发/.test(tag)?'发证日':/获奖/.test(tag)?'获奖日':tag?'活动日':'材料日期'
 if(!result.some(r=>r.label===label&&r.value===value))result.push({value,label})
 }
 return result
}
function readingLine(row,k,value){
 const lines=row.lines||[],needle=normalized(value)
 if(!needle)return null
 const exact=lines.find(l=>normalized(l.text).includes(needle))
 if(exact)return exact
 if(k==='date')return lines.find(l=>dateOptions(l.text).some(o=>o.value===value))
 return null
}
function reconcileReadings(rows){
 const entries=rows.map(readingFields),x=mergeSuggestions(entries),choices={}
 function add(k,value,label,quality){
 const group=choices[k]??=[]
 const item={value,label,quality}
 const prev=group.findIndex(opt=>String(opt.value)===String(value)&&opt.label===label)
 if(prev<0)group.push(item)
 }
 rows.forEach((r,i)=>{
 const entry=entries[i],dates=dateOptions(r.raw)
 const confidence=(k,v)=>readingLine(r,k,v)?.confidence??0
 for(const [k,label] of Object.entries(entry.sources)){
 if(k==='date'&&dates.some(o=>o.value===entry.date))continue
 add(k,entry[k],label,confidence(k,entry[k]))
 }
 for(const o of dates)if(!(entry.title===mandarinTitle&&o.label==='发证日'))add('date',o.value,r.origin+' · '+o.label,confidence('date',o.value))
 })
 for(const [k,opts] of Object.entries(choices)){
 const rank=o=>(o.label.includes('推断')?-200:0)+(k==='date'&&/活动日|测试日/.test(o.label)?150:0)+o.quality
 opts.sort((a,b)=>rank(b)-rank(a))
 const best=opts[0]
 x[k]=best.value;x.sources[k]=best.label
 }
 if(x.date){delete x.period;delete x.sources.period;delete choices.period}
 return {x,choices}
}
function openColumnReview(rows,entries,pics,readings){
 const fields=['date','award','title','org','level','role']
 const d=modal('按字段校对',`<div class="stack">${selectField('col','校对字段',fields.map(k=>cols[k]),cols.date)}
 <p class="muted">优先显示原图对应行，点图片可看全图。切换字段保留本次修改，确认后应用。</p><div id="colRows"></div></div>`,cancelBtn()+btn('confirmCols','应用校对','Check','btn primary'),'large')
 const select=$('[name=col]',d),edits=entries.map((x,i)=>({...x,title:$('[name=batchName]',rows[i]).value,date:$('[name=batchDate]',rows[i]).value})),dirty=entries.map(()=>new Set())
 const draw=()=>{
 const k=fields[select.selectedIndex]
 $('#colRows',d).innerHTML=edits.map((entry,i)=>`<div class="colEntry">
 <button type="button" aria-label="查看图片 ${i+1}"><img alt="原图 ${i+1}" src="${esc(pics[i])}"></button>
 ${k==='level'?selectField('verifyCol','图片 '+(i+1),['',...levels],entry[k]):field('verifyCol','图片 '+(i+1),entry[k],k==='date'?'date':'text',k==='title'?'maxlength="120"':'')}</div>`).join('')
 $$('.colEntry',d).forEach((el,i)=>{
 const img=$('img',el)
 const line=readingLine(readings[i]||{},k,entries[i][k])
 if(line?.bbox){
 img.onload=()=>{
 img.onload=null
 const reading=readings[i]
 const page=turnSheet(img,reading.angle||0,reading.skew||0)
 const {x0,x1,y0,y1}=line.bbox,w=page.width,h=page.height
 const x=Math.max(0,x0-20),y=Math.max(0,y0-15)
 img.src=clippedCanvas(page,{x:x/w,y:y/h,w:(Math.min(w,x1+20)-x)/w,h:(Math.min(h,y1+15)-y)/h},700).toDataURL()
 }
 }
 $('button',el).onclick=()=>gallery(pics,i)
 $('[name=verifyCol]',el).oninput=ev=>{edits[i][k]=ev.target.value;dirty[i].add(k)}
 })
 }
 select.onchange=draw;draw()
 $('[data-act=confirmCols]',d).onclick=()=>{
 for(const [i,set] of dirty.entries())for(const k of set){
 const val=edits[i][k].trim()
 entries[i][k]=val
 if(val)entries[i].sources[k]='人工校对 · 图片 '+(i+1)
 else delete entries[i].sources[k]
 if(k==='date'||k==='title'){
 const el=$(k==='date'?'[name=batchDate]':'[name=batchName]',rows[i])
 el.value=val;el.dataset.edited='1'
 }
 $('small',rows[i]).textContent=[entries[i].org,entries[i].award,entries[i].level,entries[i].role].filter(Boolean).join(' · ')
 }
 d.close()
 }
}
// Work on small, disposable copies. A quarter turn is independent of EXIF,
// which has already been applied by the browser's image decoder.
function turnSheet(img,angle,skew=0){
 const c=document.createElement('canvas'),swap=angle%180!==0
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
 c.width=swap?h:w;c.height=swap?w:h
 const g=c.getContext('2d',{willReadFrequently:true})
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
 g.translate(c.width/2,c.height/2);g.rotate((angle+skew)*Math.PI/180)
 g.drawImage(img,-w/2,-h/2)
 return c
}
// Local luminance threshold for thin pencil strokes on unevenly lit paper.
function paperInk(canvas){
 const w=canvas.width,h=canvas.height,g=canvas.getContext('2d')
 const pixels=g.getImageData(0,0,w,h).data,stride=w+1
 const ink=new Uint8Array(w*h),sum=new Uint32Array(stride*(h+1))
 const radius=Math.max(9,Math.round(Math.max(w,h)/90))
 for(let y=0;y<h;y++){
 let total=0
 for(let x=0,i=y*w;x<w;x++,i++){
 const v=(pixels[4*i]*3+pixels[4*i+1]*6+pixels[4*i+2])*.1
 total+=ink[i]=v
 sum[(y+1)*stride+x+1]=sum[y*stride+x+1]+total
 }
 }
 for(let y=0;y<h;y++){
 const top=Math.max(y-radius,0),bottom=Math.min(h,y+radius+1)
 for(let x=0,i=y*w;x<w;x++,i++){
 const left=Math.max(x-radius,0),right=Math.min(x+radius+1,w)
 const average=(sum[bottom*stride+right]-sum[top*stride+right]-sum[bottom*stride+left]+sum[top*stride+left])/((right-left)*(bottom-top))
 ink[i]=ink[i]<average-Math.max(14,average*.105)?1:0
 }
 }
 return {ink,w,h}
}
// Locate outlined boxes by checking all four sides. A tick can cross a
// border, so connected component size alone is not a reliable criterion.
function choiceRow({ink,w,h}){
 const boxes=[],min=Math.max(12,Math.floor(Math.max(w,h)*.011)),max=Math.min(80,Math.floor(Math.max(w,h)*.055))
 function edge(x,y,dx,dy,n,spread){
 let hits=0
 for(let i=2;i<n-1;i++){
 const center=(y+i*dy)*w+x+i*dx
 for(let j=-spread;j<=spread;j++)if(ink[center+j*(dy||w)]){hits++;break}
 }
 return hits/(n-3)
 }
 // Test possible top edges from dark runs, then refine using vertical edges.
 for(let y=4;y<h-min-3;y++){
 for(let x=4;x<w-min-3;x++){
 if(!ink[y*w+x]||ink[y*w+x-1])continue
 let last=x
 while(last+1<w-3&&(ink[y*w+last+1]||ink[y*w+last+2]))last++
 if(last-x<min*.42||last-x>max*1.2)continue
 if(boxes.some(b=>Math.abs(b.x-x)<b.n*.3&&Math.abs(b.y-y)<b.n*.3))continue
 let best
 for(let n=Math.max(min,Math.floor((last-x)*.86));n<=Math.min(max,w-x-4,h-y-4,Math.ceil((last-x)*2.3));n++){
 const r=Math.max(2,Math.round(n*.09))
 if(edge(x,y,0,1,n,r)<.86||edge(x+n,y,0,1,n,r)<.86)continue
 const sides=edge(x,y,1,0,n,r)+edge(x,y+n,1,0,n,r)
 if(sides<1.75)continue
 // Prefer the size whose edges hit the outline most closely.
 const strength=edge(x+n,y,0,1,n,1)+edge(x,y+n,1,0,n,1)+sides
 if(!best||strength>best.strength)best={x,y,n,strength}
 }
 if(best){
 // Exclude solid areas and dense print before fitting the row.
 const margin=Math.ceil(best.n*.2)
 let total=0,count=0
 for(let dy=margin;dy<best.n-margin;dy+=2)for(let dx=margin;dx<best.n-margin;dx+=2){
 count+=ink[(y+dy)*w+x+dx];total++
 }
 if(count<total*.44)boxes.push(best)
 }
 if(boxes.length>120)return []
 }
 }
 let row=[]
 for(const a of boxes)for(const b of boxes){
 if(b.x-a.x<3*a.n||Math.abs(b.y-a.y)>.17*(b.x-a.x))continue
 const slope=(b.y-a.y)/(b.x-a.x)
 const group=boxes.filter(v=>Math.abs(v.y-a.y-slope*(v.x-a.x))<a.n*.32&&Math.abs(v.n-a.n)<a.n*.27).sort((l,r)=>l.x-r.x)
 const spaced=group.filter((v,i)=>!i||v.x-group[i-1].x>v.n*1.6)
 if(spaced.length>row.length)row=spaced
 }
 if(row.length<3)return []
 // Recover faint boxes on the same baseline, including those whose
 // top edge is broken by a pen stroke. Verify all four sides again.
 const start=row[0],last=row.at(-1),pitch=(last.y-start.y)/(last.x-start.x)
 const size=row.map(b=>b.n).sort((a,b)=>a-b)[Math.floor(row.length/2)]
 const candidates=[]
 for(let x=4;x<w-size-5;x++){
 if(row.some(b=>Math.abs(b.x-x)<size*1.65))continue
 const y=Math.round(start.y+pitch*(x-start.x))
 if(y<5||y+size>h-6||edge(x,y,0,1,size,2)<.74)continue
 let best
 for(let n=size-2;n<=size+2;n++){
 for(let dy=-2;dy<=2;dy++){
 const sides=[edge(x,y+dy,0,1,n,1),edge(x+n,y+dy,0,1,n,1),edge(x,y+dy,1,0,n,2),edge(x,y+dy+n,1,0,n,2)]
 const strength=sides.reduce((a,b)=>a+b)
 if(strength>=3.26&&Math.min(...sides)>.59&&(!best||strength>best.strength))best={x,y:y+dy,n,strength}
 }
 }
 if(best)candidates.push(best)
 }
 for(const b of candidates.sort((a,b)=>b.strength-a.strength)){
 if(row.every(v=>Math.abs(v.x-b.x)>size*1.65))row.push(b)
 }
 row.sort((a,b)=>a.x-b.x)
 row=row.filter((b,i)=>!i||b.x-row[i-1].x>size*1.95)
 if(row.length<3)return []
 for(const box of row){
 const {x,y,n}=box,r=Math.ceil(n*.22)
 let count=0,cols=0,rows=0
 for(let j=r;j<=n-r;j++){
 let a=0,b=0
 for(let i=r;i<=n-r;i++){
 a+=ink[(y+i)*w+x+j];b+=ink[(y+j)*w+x+i]
 }
 count+=a;cols+=a>0;rows+=b>0
 }
 box.marked=count>=n*.48&&rows>=n*.3&&cols>=n*.22
 box.clear=count<n*.19
 }
 return row
}
function paperScore(data){
 const s=materialText(data.text),t=s.replace(/\s/g,'')
 const terms=t.match(/证书|奖状|比赛|竞赛|大赛|志愿|服务|课程|结业|编号|时间|姓名|单位|学会|协会|同学|大学|学院|委员会|组委会|参加|举办|荣获|获得|评为|优秀|奖励|学期|学年|小时|培训|表现|称号|主办|日期|活动|等奖|[金银铜]奖|(?:19|20)\d\d(?:年|[-./]\d)/g)||[]
 const keys=new Set(terms).size
 const quality=Number(data.confidence)||0
 return {score:keys*18+Math.min(20,(t.match(/[\u3400-\u9fff]/g)||[]).length*.45)+quality*.35,keys,quality}
}
function paperLines(data){
 return (data.blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]).map(({text,confidence,bbox})=>({text,confidence,bbox}))
}
function readLineCanvas(page,left,top,width,height,scale=2){
 const clip=document.createElement('canvas')
 clip.width=Math.ceil(width*scale)+24;clip.height=Math.ceil(height*scale)+24
 const ctx=clip.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,clip.width,clip.height)
 ctx.drawImage(page,left,top,width,height,12,12,width*scale,height*scale)
 return clip
}
// If a small crop is illegible, use the full text line only when every
// box can be matched to a distinct printed label in left-to-right order.
function orderedChoice(lines,row,item,w,h,skew){
 const rad=(skew||0)*Math.PI/180,first=row[0],last=row.at(-1)
 const slope=(last.y-first.y)/(last.x-first.x)
 const labels=lines.filter(({bbox:b})=>{
 if(!b)return false
 const u=(b.x0+b.x1-w)/2,v=(b.y0+b.y1-h)/2
 const x=w/2+u*Math.cos(rad)+v*Math.sin(rad)
 const y=h/2-u*Math.sin(rad)+v*Math.cos(rad)
 return Math.abs(y-(first.y+first.n/2+(x-first.x)*slope))<first.n*.76
 }).sort((a,b)=>a.bbox.x0-b.bbox.x0).flatMap(l=>materialText(l.text).match(subjectNames)||[])
 return labels.length===row.length&&new Set(labels).size===labels.length?labels[row.indexOf(item)]:''
}
async function readSheet(reader,image,active=()=>true,progress=()=>{},partial=false,preview=false){
 const recognize=async src=>{
 if(!active())throw Error('识别已取消')
 return (await reader.recognize(src,{},{text:true,blocks:true})).data
 }
 let best,original
 const source=async()=>original||=(typeof image==='string'?await imageObject(image):image)
 for(const angle of [0,270,90,180]){
 if(angle)progress('正在校正图片方向…')
 const page=angle?turnSheet(await source(),angle):image
 const data=await recognize(page)
 const metric=paperScore(data)
 if(!best||metric.score>best.score)best={data,angle,...metric}
 if(angle&&best.angle===angle&&preview){
 best.preview=clippedCanvas(page,entirePhoto,320).toDataURL('image/jpeg',.88)
 }
 if(angle)page.width=1
 if(metric.keys>=3||metric.keys>=1&&metric.quality>=70||metric.quality>=87&&/[\u3400-\u9fff]{4}/.test(materialText(data.text)))break
 }
 const out={text:materialText(best.data.text),angle:best.angle,preview:best.preview,lines:paperLines(best.data)}
 if(!active()||partial)return out
 const entry=extractMaterial(out.text,'图片')
 const course=/结业|课程|语种|培训班|[韩德法日俄英]语.{0,8}语/s.test(out.text)
 const table=/普通话|水平测试|等级证书|语言文字测试|测试机构/.test(out.text.replace(/\s/g,''))
 const missingDate=!entry.date&&!entry.period
 if(!table&&!course&&best.keys>=3&&!missingDate&&entry.org&&(entry.award||entry.hours||entry.role))return out
 progress('正在核对落款和正文…')
 // Second pass for sparse layouts. A failed supplement must not erase
 // good fields already recognized by the first pass.
 let page
 try{
 page=turnSheet(await source(),best.angle)
 if(table){
 progress('正在识别测试成绩和发证日期…')
 if(await readExamTable(page,out,reader,recognize))return out
 }
 const mask=paperInk(page)
 const row=course||best.keys<3?choiceRow(mask):[]
 if(row.length){
 const first=row[0],last=row.at(-1)
 const slope=(last.y-first.y)/(last.x-first.x)
 out.skew=-Math.atan(slope)*180/Math.PI
 if(Math.abs(out.skew)>.35){
 page.width=1;page=turnSheet(original,best.angle,out.skew)
 const retry=await recognize(page)
 if(paperScore(retry).score>=best.score-5){
 out.alternate=out.text;out.text=materialText(retry.text);out.lines=paperLines(retry)
 }else {out.alternate=materialText(retry.text);out.skew=0}
 }
 const marks=row.filter(b=>b.marked)
 const item=marks[0]
 out.hasChoices=true
 if(item&&marks.length===1&&row.every(b=>b===item||b.clear)){
 const {x,y,n}=item,right=row[row.indexOf(item)+1]?.x||Math.min(x+n*6.5,page.width)
 const labelPage=turnSheet(original,best.angle)
 const clip=readLineCanvas(labelPage,x+n*1.12,y-n*.48,right-x-n*1.25,n*1.75)
 labelPage.width=1
 await reader.setParameters({tessedit_pageseg_mode:'7'})
 const selected=materialText((await recognize(clip)).text)
 const crop=courseLanguage(selected),ordered=orderedChoice(out.lines,row,item,page.width,page.height,out.skew)
 out.selected=crop&&ordered&&ordered!==crop?'':crop||ordered
 clip.width=1
 }
 }
 if(!out.alternate&&active()){
 // Use local contrast for low-light photos, keeping the raw reading for comparison.
 const ctx=page.getContext('2d'),px=ctx.createImageData(page.width,page.height)
 const {ink}=mask
 for(let i=0;i<ink.length;i++){
 px.data[4*i]=px.data[4*i+1]=px.data[4*i+2]=ink[i]?0:255
 px.data[4*i+3]=255
 }
 ctx.putImageData(px,0,0)
 await reader.setParameters({tessedit_pageseg_mode:'6'})
 const retry=await recognize(page)
 if(paperScore(retry).keys>=1){
 if(!best.keys){out.text=materialText(retry.text);out.lines=paperLines(retry)}
 else out.alternate=materialText(retry.text)
 }
 }
 }catch(err){if(!active())throw err}
 finally{if(page)page.width=1;await reader.setParameters({tessedit_pageseg_mode:'11'}).catch(()=>{})}
 return out
}

// Read only the results table and issue line of a landscape proficiency
// certificate. All coordinates are fractions of the upright scan, with
// extra margin for borders. Never use a crop as proof of the document type.
async function readExamTable(page,out,reader,recognize){
 const w=page.width,h=page.height
 if(w/h<1.26||w/h>1.72)return false
 const crop=async(x,y,width,height,mode,stamp=false)=>{
 const c=readLineCanvas(page,w*x,h*y,w*width,h*height,Math.min(3.6,(stamp?2560:2688)/w))
 try{
 const ctx=c.getContext('2d'),pixels=ctx.getImageData(0,0,c.width,c.height),p=pixels.data
 for(let i=0;i<p.length;i+=4){
 const light=Math.max(p[i],p[i+1],p[i+2])
 // The red channel suppresses colored seals without removing gray type.
 const v=stamp?(p[i]-99)*1.83+(p[i]-p[i+1]>55?200:0):(light-65)*1.58
 p[i]=p[i+1]=p[i+2]=v
 }
 ctx.putImageData(pixels,0,0)
 await reader.setParameters({tessedit_pageseg_mode:mode})
 return materialText((await recognize(c)).text)
 }finally{c.width=1}
 }
 const block=await crop(.515625,.3186,.359375,.2825,'6')
 let evidence=out.text+'\n'+block
 if(!mandarinPaper(evidence)){
 const heading=await crop(.035,.092,.432,.204,'6')
 evidence+='\n'+heading
 }
 if(!mandarinPaper(evidence))return false
 const facts=examFacts(block),full=examFacts(out.text)
 for(const k of ['score','award','date','org','number','issue'])facts[k]||=full[k]
 if(full.score&&!Number.isInteger(+full.score)&&Number.isInteger(+facts.score)&&Math.floor(+full.score)===+facts.score)facts.score=full.score
 if(!facts.org){
 const org=await crop(.604,.499,.282,.052,'7')
 facts.org=examOffice(org)
 }
 if(!facts.date){
 const date=await crop(.604,.319,.191,.058,'7')
 facts.date=materialDates(date).date
 }
 if(facts.issue&&facts.date&&facts.issue<facts.date)delete facts.issue
 if(!facts.issue&&(facts.date||facts.score)&&/测试时间|测试日期|测试机构|语言文字测试|发证单/.test(evidence)){
 const raw=await crop(.629,.8045,.34,.076,'7',true)
 const printed=raw.replace(/([年月])[\s.,。]+(?=\d)/g,'$1')
 if(!/水印|验证|证明|查询|打印|下载/.test(printed)&&/\d{4}年\d{1,2}月\d{1,2}日/.test(printed)){
 const issue=materialDates(printed).date
 if(issue&&(!facts.date||issue>=facts.date))facts.issue=issue
 }
 }
 out.text=examTranscript(facts)
 return true
}
