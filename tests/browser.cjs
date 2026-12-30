const {chromium} = require(process.env.PW_CORE || 'playwright-core')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
 const name=path.basename(req.url)||'index.html'
 if(!['index.html','data.js','reader.js','game.js','kamome.js','port.png'].includes(name)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.png')?'image/png':'text/html; charset=utf-8')
 fs.createReadStream('dist/'+name).pipe(res)
})
async function test(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
 try {
 for(const width of [320,375,390,430,768]){
 const ctx=await browser.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 const pg=await ctx.newPage(),errors=[]
 pg.on('pageerror',e=>errors.push(String(e)))
 const fit=async()=>assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' overflow')
 const click=name=>pg.getByRole('button',{name,exact:true}).click()
 const send=async t=>{await pg.locator('#text').fill(t);await pg.locator('#send').click();await fit()}
 await pg.goto('http://127.0.0.1:'+server.address().port);await fit()
 await click('港で最初の手紙をひらく');await fit()
 await click('書き出しにこまったら')
 await send('ミナが船長のかばんを持っている');assert(await pg.getByText(/もう一つのかばんは/).count())
 await click('一か所直す');await send('ミナと船長が互いのかばんを持っている');await click('配達を終える')
 await click('次の手紙をひらく');await send('おにぎりとたこ');assert.equal(await pg.locator('.sets .pair').count(),4)
 await click('一言、足してみる');await send('おにぎりの右にたこを置く');await click('配達を終える')
 await click('次の手紙をひらく');await click('ナギ');await send('ミナはナギから帽子を借りた');await click('配達を終える')
 await click('次の手紙をひらく');await send('子どもがいたから');await click('一か所直す')
 await send('親と離れた子を桟橋に残したまま出港しないため');await click('配達を終える');await fit()
 assert.equal(await pg.getByRole('heading',{name:'波切手を見つけた！'}).count(),1)
 await pg.reload();await click('手帳');assert(await pg.getByText('配達した手紙　4 / 24 通').count())
 assert.equal(errors.length,0,errors.join('\n'));await ctx.close();console.log('PASS browser',width)
 }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
