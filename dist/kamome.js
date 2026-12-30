'use strict'

function bagScene(owners, caption) {
  const bag = person => {
    const owner = owners[person]
    return '<div class="figure"><span class="portrait">'+(person === 'ミナ'?'👧':'👨‍✈️')+'</span><b>'+person+'</b><span class="bag">'+(owner?'👜 '+owner+'の札':'？')+'</span></div>'
  }
  return '<figure class="dock"><figcaption>'+caption+'</figcaption><div class="players">'+bag('ミナ')+bag('ナギ')+'</div></figure>'
}

function arrivalScene() {
  const pictures = [
    bagScene({ミナ:'ミナ',ナギ:'ナギ'},'交換したあと　自分のかばんが戻った！'),
    '<figure class="dock lunch"><figcaption>ふたを閉めて、ナギにお届け！</figcaption><span class="parcel">🍱</span>　👨‍✈️</figure>',
    '<figure class="dock"><figcaption>ナギからミナに帽子が届いたよ。</figcaption>👨‍✈️　🧢 → 👧</figure>',
    '<figure class="dock"><figcaption>親子がいっしょに乗った。出港！</figcaption><span class="sailing">👩‍👧 ⛴️</span></figure>'
  ]
  return pictures[m]
}

function skipArrival() {
  for (const animation of app.getAnimations({subtree:true})) animation.cancel()
  app.querySelector('.go')?.focus()
}

function readKamome() {
  const reading = readCurrent()
  const facts = reading.facts
  const ok = verifyLetter(readerGoals[m], reading) && (m !== 3 || count(job.text) <= stage[3])
  let scene = '', reply
  if (reading.state === 'unknown') reply = 'ぼくにはまだ読み取れなかった。自分で読み返して確かめる？'
  else if (reading.state === 'conflict') reply = '同じ人に二つの持ち主が書いてあるよ。どちらのかばんかな？'
  else if (m === 0) {
    scene = bagScene(facts,'手紙を読んだポスに見えたもの')
    reply = ok ? '二人のかばんが分かったよ！' : !Object.keys(facts).length ? '持っているのは、ミナと船長のどっち？' :
      Object.entries(facts).some(([holder,owner])=>holder===owner) ? '自分のかばんを持っている、と読めたよ。名前札はだれのもの？' : '一人分の名前札が分かったよ。もう一つのかばんは？'
  } else if (m === 2) {
    scene = '<figure class="dock"><figcaption>帽子のゆくえ</figcaption>'+facts.from+'　🧢 →　'+facts.to+'</figure>'
    reply = ok ? '貸す人と借りる人が入れかわったね！' : '帽子は'+facts.from+'から届いたよ。今度はだれが貸す番かな？'
  } else reply = ok ? '船を止めたわけが伝わったよ。' : facts.purpose ? '船を止めたわけが分かったよ。35字におさめられる？' : '子どもがいたことは伝わったよ。船がそのまま出たら、どうなる？'
  const attempt = job.tries.at(-1)
  Object.assign(attempt,{state:reading.state,method:'rule',help:reply,match:verifyLetter(readerGoals[m],reading)})
  job.checks = [ok,ok]
  persist()
  paint(title()+scene+pos(reply)+'<div class="paper written">'+revisionMarkup()+'</div>'+
    (m===3?'<details><summary>本文と問いを読み返す</summary>'+question()+'</details>':'')+
    (ok?B('配達を終える','completeJob()','go full'):B('一か所直す','compose()','go full'))+
    B('自分で確かめる','inspectMail()','line full'))
}

function revisionMarkup() {
  const after = job.text.trim(), before = job.tries.at(-2)?.t
  if (!before || before === after) return E(after)
  let start = 0, end = 0
  while (start < Math.min(before.length,after.length) && before[start] === after[start]) start++
  while (end < Math.min(before.length,after.length)-start && before.at(-1-end) === after.at(-1-end)) end++
  const last = after.length-end
  return '<small>前の文</small><div>'+E(before)+'</div><small>今の文</small><div>'+E(after.slice(0,start))+'<mark>'+E(after.slice(start,last))+'</mark>'+E(after.slice(last))+'</div>'
}
