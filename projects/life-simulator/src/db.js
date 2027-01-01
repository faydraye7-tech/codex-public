import {uuid,validate,rules} from './game.js'
import * as M from './month.js'
const memory=new Map()
export const online=!window.localEdition&&location.protocol.startsWith('http')
export const get=(k,f=null)=>{try{return JSON.parse(localStorage.getItem('life:'+k))??f}catch{return f}}
export const put=(k,v)=>{try{localStorage.setItem('life:'+k,JSON.stringify(v));return true}catch{return false}}
const db=new Promise(ok=>{try{let q=indexedDB.open('my-life-personal',1);q.onupgradeneeded=()=>q.result.createObjectStore('files',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onblocked=q.onerror=()=>ok(null)}catch{ok(null)}})
export async function rows(){let d=await db;if(!d)return [...memory.values()];return new Promise((ok,err)=>{let q=d.transaction('files').objectStore('files').getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>err(Error('本机存档读取失败。'))})}
export async function store(o,remove=false){
 let d=await db,v={...o,at:Date.now(),rev:uuid()}
 if(!d){v.temporary=true;if(remove)memory.delete(v.id);else memory.set(v.id,v);return v}
 return new Promise((ok,err)=>{let tx=d.transaction('files','readwrite'),s=tx.objectStore('files'),q=s.get(o.id)
 q.onsuccess=()=>{if(q.result?.rev!==o.rev){if(remove){tx.abort();return}v.id=uuid();v.title+=' · 新分支';v.conflict=true}if(remove)s.delete(o.id);else s.put(v)}
 tx.oncomplete=()=>ok(v);tx.onabort=()=>err(Error('本机写入失败，原档保留。请备份后检查存储空间。'))})
}
export const copy=(o,title)=>({...o,id:uuid(),rev:undefined,title,temporary:false,conflict:false})
export function verify(f){
 if(f.version!==1||typeof f.title!=='string')throw Error('文件格式或版本不符。')
 if(f.cfg){validate(f.cfg);return copy(f,f.title)}
 let g=f.g;if(g.ruleVersion>=3)M.validate(g);validate(f.initial);validate(g.c);rules(g.me.stats)
 for(let k of ['log','ops','people','ledger','calendar','items','letters','posts','years','news','pastLives','ties','rumors','tree','secrets','hidden','auto'])if(!Array.isArray(g[k]))throw Error('档案缺少必要数据。')
 if(g.log.length!==g.ops.length+1||!Number.isFinite(g.t)||!Number.isFinite(g.cash)||!g.log.every(l=>typeof l.text==='string'&&Number.isFinite(l.t)&&Array.isArray(l.fx))||!g.people.every(p=>p.name&&Number.isFinite(p.birth)&&Array.isArray(p.memory))||new Set([g.me.id,...g.people.map(p=>p.id)]).size!==g.people.length+1)throw Error('存档的人物、日期或剧情不完整。')
 return copy(f,f.title+' · 恢复')
}
export async function vault(data,key,method){
 if(!online)throw Error('本机版使用文件备份。云端功能请从个人网址打开。')
 let r=await fetch('/api/vault'+(key?'?key='+encodeURIComponent(key):''),{method:method||(data?'POST':'GET'),headers:{'Content-Type':'application/json','X-Life-Request':'1'},body:data?JSON.stringify(data):undefined,cache:'no-store'})
 if(r.status===404)throw Error('暂无记录，稍后再查。')
 if(!r.headers.get('content-type')?.includes('json'))throw Error('云端未连接，请从私人网页登录。')
 let b=await r.json();if(!r.ok)throw Error(b.error||'本次没有写入云端。');return b
}
export function download(n,d){let a=document.createElement('a'),text=typeof d==='string';let u=URL.createObjectURL(new Blob([text?d:JSON.stringify(d)],{type:text?'text/plain;charset=utf-8':'application/json'}));a.href=u;a.download=n.replace(/[\\/:*?"<>|]/g,'_')+(text?'.txt':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
export async function avatar(f){if(!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error('请使用 JPG、PNG 或 WebP。');let i=await createImageBitmap(f),c=document.createElement('canvas'),r=Math.min(1,640/Math.max(i.width,i.height));c.width=i.width*r;c.height=i.height*r;c.getContext('2d').drawImage(i,0,0,c.width,c.height);i.close();return c.toDataURL('image/jpeg',.85)}
