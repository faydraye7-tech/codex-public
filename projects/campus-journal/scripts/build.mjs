
const {cp,readFile,readdir,writeFile,mkdir}=await import("node:fs/promises")
const {gzipSync}=await import('node:zlib')
const base='dist'
await mkdir(base+'/server',{recursive:true})
await cp('.openai',base+'/.openai',{recursive:true})
await cp('drizzle',base+'/drizzle',{recursive:true})
const assets={}
for (const f of await readdir('web',{recursive:true,withFileTypes:true})){
 if(!f.isFile())continue
 const key=(f.parentPath+'/'+f.name).slice(3)
 const bytes=await readFile('web'+key)
 // Compress large script resources within the single-file Worker artifact.
 const packed=f.parentPath==='web/vendor'&&/\.m?js$/.test(f.name)
 assets[key]=(packed?'gz:':'')+(packed?gzipSync(bytes,{level:9}):bytes).toString('base64')
}
const code=await readFile('worker/index.js','utf8')
await writeFile(base+'/server/index.js',code+'\nconst assets='+JSON.stringify(assets)+';\n')
