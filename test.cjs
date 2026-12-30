const fs=require('fs'),assert=require('assert');
const nodes={app:{style:{setProperty(){}}}},store={},localStorage={setItem(k,v){store[k]=v},getItem(k){return store[k]}},window={scrollTo(){}},document={getElementById(k){return nodes[k]??={}}};
let src=['data','reader','kamome','game'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n');
eval(src+`
routes()
for(let k=0;k<24;k++){
 town(Math.floor(k/4));openJob(k);hintMe();assert(!app.innerHTML.includes("undefined"));let a=stage
 if(m===2)choose(a[3]);
 if(m===1){
 assert.deepEqual(parseArt(a[1]+'と'+a[3],a),[0,1,2,3])
 assert.deepEqual(parseArt(a[1]+'と'+a[3]+'を横に並べてください。',a),[0,1])
 assert.deepEqual(parseArt('左に'+a[1]+'、右に'+a[3],a),[0])
 assert.deepEqual(parseArt(a[1]+'は上、'+a[3]+'は下',a),[2])
 assert.deepEqual(parseArt(a[1]+'の左に'+a[3],a),[1])
 assert.deepEqual(parseArt(a[1]+'の左に'+a[3]+'がいるかな',a),null)
 job.text=a[1]+'の'+'右左下上'[a[5]]+'に'+a[3]+'を置いてください。';deliver();assert(app.innerHTML.includes('位置が一致'))
 }else{
 job.text=a[m===2?6:5];deliver();assert(!app.innerHTML.includes("undefined"));assert(job.tries.length);job.checks=[true,true];assert(canFinish())
 }
 completeJob();assert(save.done[k]);booklet();assert(!app.innerHTML.includes('undefined'))
}
ending();aimLight(0);aimLight(1);assert(app.innerHTML.includes('ピコからの返事'));assert(cleared()===6);console.log('PASS',Object.keys(save.done).length,ports.map(x=>x.word).join(''))
`)
