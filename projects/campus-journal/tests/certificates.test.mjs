import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
function setup(){
 const ctx=vm.createContext({document:{addEventListener(){}},actions:{},uploaded:new Map(),fileCache:new Map()})
 for(const file of ['data','certificates'])vm.runInContext(readFileSync(`web/js/${file}.js`,'utf8'),ctx)
 return ctx
}
test('非证书材料、通知及奖项本身不自动收录',()=>{
 const c=setup()
 for(const story of [
 {type:'志愿服务',images:['demo.jpg'],workLink:'https://portfolio.example',award:'一等奖',level:'省级',expires:'2026-12-30'},
 {type:'学科竞赛',files:[{name:'项目说明.pdf'},{name:'比赛结果.xlsx'}]},
 {title:'证书发放志愿者'},{title:'资格证书考试报名表'},{title:'暂未获得证书'},{title:'设计奖状模板'},
 {files:[{name:'证书领取通知.pdf'}]},{desc:'活动结束后将颁发证书'},
 {transcript:'活动通知 比赛后可领取参赛证书'},{transcript:'获奖名单 张同学 一等奖'},
 {deleted:1,type:'荣誉证书',certificateChoice:'include'}
 ])assert.equal(c.isCertificate(c.entry(story)),false,JSON.stringify(story))
})
test('证书依据覆盖分类、标题、标签、原文、附件名及证书编号',()=>{
 const c=setup()
 for(const story of [
 {type:'荣誉证书'},{title:'普通话等级证书'},{title:'校级优秀志愿者奖状'},
 {files:[{name:'结业证书.pdf'}]},{tags:['证书']},{award:'优秀学生荣誉证书'},
 {transcript:'荣 誉 证 书 特发此证'},{desc:'取得教师资格证'},{extra:[['证书编号','AB-123']]},
 {transcript:'Certificate of Achievement'},{transcript:'交 状 在本届比赛中表现优异 特此表彰'}
 ])assert.equal(c.isCertificate(c.entry(story)),true,JSON.stringify(story))
})
test('手动选择优先，缓存按附件区分，多张图片选用识别到的证书作为封面',()=>{
 const c=setup()
 const item=c.entry({images:['one','two']})
 assert.equal(c.isCertificate(item),false)
 vm.runInContext('certificateScans.set("one",false);certificateScans.set("two",true)',c)
 assert.equal(c.isCertificate(item),true)
 assert.equal(c.certificateCover(item),'two')
 assert.equal(c.isCertificate({...item,images:['one']}),false)
 assert.equal(c.isCertificate({...item,certificateChoice:'exclude',type:'荣誉证书'}),false)
 assert.equal(c.isCertificate({...item,images:[],certificateChoice:'include'}),true)
})
test('扫描队列跳过已收录、已移出、已删除和重复的材料',()=>{
 const c=setup()
 const jobs=vm.runInContext(`data=initial()
 data.events=[
 entry({title:'活动照片',images:['a','b']}),
 entry({title:'荣誉证书',images:['c']}),
 entry({title:'手动排除',certificateChoice:'exclude',images:['d']}),
 entry({title:'删除',deleted:1,images:['e']}),
 entry({title:'重复',images:['a'],files:[{src:'f',name:'scan.pdf'}]})]
 certificateScans.set('b',false)
 scanJobs()`,c)
 assert.deepEqual(Array.from(jobs,j=>j.src),['a','f'])
})
