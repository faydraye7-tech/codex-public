import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync,readdirSync} from 'node:fs'
import {writeFile,readFile,unlink} from 'node:fs/promises'
export function storage(root){ 
 mkdirSync(root,{recursive:true,mode:0o700})
 const db=new DatabaseSync(root+'/book.sqlite')
 const files=readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()
 for(let i=db.prepare('pragma user_version').get().user_version;i<files.length;i++){
 db.exec('BEGIN')
 db.exec(readFileSync('drizzle/'+files[i],'utf8'))
 db.exec('PRAGMA user_version='+(i+1)+'; COMMIT')
 }
 const DB={
  prepare(sql){
   const s=db.prepare(sql)
   return {bind(...params){return {all(){return {results:s.all(...params)}},run(){return {meta:s.run(...params)}},first(){return s.get(...params)||null}}}}
  },
  batch(items){db.exec('BEGIN');try{const r=items.map(x=>x.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}
 }
 function path(k){
   if(!/^[a-f0-9]{32}\/[a-f0-9]{32}$/.test(k))throw Error("Invalid key")
   return root+'/'+k.replace('/','_')
 }
 const BUCKET={
  async list({prefix}){return {objects:readdirSync(root).filter(n=>n.startsWith(prefix.replace('/','_'))).map(n=>({key:n.replace('_','/')}))}},
  async get(k){try{const value=await readFile(path(k));return {body:value.subarray(1),httpMetadata:{contentType:['image/jpeg','image/png','image/webp','application/octet-stream'][value[0]]}}}catch{return null}},
  async put(k,b,opts){try{
   const kind=['image/jpeg','image/png','image/webp','application/octet-stream'].indexOf(opts.httpMetadata.contentType)
   await writeFile(path(k),Buffer.concat([Buffer.from([kind]),Buffer.from(b)]),{flag:'wx',mode:0o600});return true
   }catch(e){if(e.code==='EEXIST')return null;throw e}},
  async delete(k){await unlink(path(k))}
 }
 return {DB,BUCKET,close:()=>db.close()}
}
