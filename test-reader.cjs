const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = ['data','reader','kamome','game'].map(file=>fs.readFileSync('dist/'+file+'.js','utf8')).join('\n')
function boot(store = {}, fail = false) {
  const nodes = {app:{style:{setProperty(){}}}}
  const context = vm.createContext({document:{getElementById:id=>nodes[id]??={}},window:{scrollTo(){}},
    localStorage:{getItem:k=>store[k]??null,setItem(k,v){if(fail)throw Error();store[k]=v}}})
  vm.runInContext(source,context)
  return script=>vm.runInContext(script,context)
}
const run = boot()
for (const [goal,text,state,match] of [
 ['持ち物','あの子が持っていった','multiple',false],
 ['持ち物','ミナが船長のかばんを持っている','multiple',false],
 ['持ち物','ミナは船長のかばんを、船長はミナのかばんを持っている','single',true],
 ['持ち物','ミナと船長が互いのかばんを持っている','single',true],
 ['持ち物','ミナが自分のかばんを持っている','multiple',false],
 ['持ち物','二人は相談した','unknown',false],
 ['帽子','ミナはナギから帽子を借りた','single',true],
 ['帽子','ナギはミナから帽子を借りた','single',false],
 ['帽子','借りたかもしれない','unknown',false],
 ['出港の理由','子どもがいたから','multiple',false],
 ['出港の理由','親と離れた子を桟橋に残したまま出港しないため','single',true],
 ['出港の理由','忘れものかな','unknown',false],
 ['配置','おにぎりとたこ','multiple',false],
 ['配置','おにぎりとたこを横に並べる','multiple',false],
 ['配置','おにぎりの右にたこを置く','single',true],
 ['配置','おにぎりの左にたこを置く','single',false],
 ['配置','左におにぎり、左にたこ','conflict',false],
 ['配置','たこがおにぎりを食べた','unknown',false]
]) {
  const reading=run('readLetter('+JSON.stringify({goal,text,shared:['おにぎり','たこ']})+')')
  assert.equal(reading.state,state,text)
  assert.equal(run('verifyLetter('+JSON.stringify(goal)+','+JSON.stringify(reading)+',0)'),match,text)
}
run('openJob(1)')
assert.deepEqual(Object.keys(run('readCurrent(input=>input)')).sort(),['goal','shared','text'])
run('openJob(3);deliver()')
assert.equal(run('job.tries.length'),0)
for(const size of [35,36]) assert.equal(run("job.text='あ'.repeat("+size+");job.checks=[true,true];canFinish()"),size===35)
const old=JSON.stringify({signal:true,done:Object.fromEntries(Array.from({length:24},(_,k)=>[k,true])),notes:{0:{text:'下書き',voice:'口頭',checks:[true,true],tries:[{t:'初稿'}]}}})
const store={'kotoba-porto-v3':old}
boot(store)('openJob(0);job.text="修正稿";persist()')
const again=boot(store)
assert.equal(again('openJob(0);job.text'),'修正稿')
assert.equal(again('job.tries[0].t'),'初稿')
assert.equal(again('save.signal&&cleared()'),6)
assert.equal(store['kotoba-porto-v3'],old)
for(const broken of ['{','{"notes":[],"done":{}}']) {
 const damaged={'kotoba-porto-v4':broken}
 assert.equal(boot(damaged)('openJob(0);localOK'),false)
 assert.equal(damaged['kotoba-porto-v4'],broken)
}
assert.equal(boot({},true)('openJob(0);localOK'),false)
console.log('PASS reader, verifier, length, draft migration, reload and storage failures')
