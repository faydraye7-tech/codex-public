import {build} from 'esbuild'
import sharp from 'sharp'
import fs from 'node:fs'
for(let n of [192,512])await sharp('public/favicon.svg').resize(n,n).png().toFile('public/life'+n+'.png')
await build({entryPoints:['src/main.jsx'],outfile:'public/life.js',bundle:true,format:'iife',jsx:'automatic',minify:true,charset:'utf8',target:'es2021',define:{'process.env.NODE_ENV':'"production"'}})
if(process.argv.includes('--offline')){
 const read=f=>fs.readFileSync('public/'+f,'utf-8'),data=(f,m)=>'data:'+m+';base64,'+fs.readFileSync('public/'+f).toString('base64')
 let css=read('life.css').replaceAll('/title.woff',data('title.woff','font/woff')).replaceAll('/summer.webp',data('summer.webp','image/webp'))
 let html=read('offline.html').replace('<link rel="stylesheet" href="/life.css">',()=>'<style>'+css+'</style>').replace('<script src="/life.js"></script>',()=>'<script>window.localEdition=true;'+read('life.js').replaceAll('</script','<\\/script')+'</script>')
 fs.writeFileSync('standalone.html',html.replace('</body>',()=>'<template id="license">'+read('font-license.txt').replaceAll('<','&lt;')+'</template></body>'))
}
