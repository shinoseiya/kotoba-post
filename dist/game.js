'use strict'
const $=id=>document.getElementById(id),E=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),B=(text,f,c='line',id='')=>'<button class="'+c+'" onclick="'+f+'" '+(id?'id="'+id+'"':'')+'>'+text+'</button>',K='kotoba-porto-v3',types=['おしゃべり変換','見えないアトリエ','逆配達クイズ','ひとりで記述'],keys=['talk','art','quiz','exam'],icons=['💬','🖼️','🔎','📝'],app=$('app');
let save={done:{},notes:{}},localOK=true,p=0,m=0,stage,d,job;
const replies=['ナギ「やれやれ。さっきからぼくのかばん、ネコみたいに鳴くと思ったんだ。ミナ、きみの目覚まし時計だったのか！」','ムギ「星パン二つ、お待ちどう！ かじのパンはぼくの昼ごはん。大きすぎるから、いっしょに食べない？」','フウ「風に文句を言わずにすんだよ。歯車を見てくるね！」','ソラ「空も海もぬり直さずにすんだ。筆をひとぬり、ほら、今日の景色！」','ルナ「わたしが照らされる日が来るなんて。光の中から見ると、客席って星空みたい！」','ポス「いつも『あの子』って書いてた。ぼくには一人しかいない妹でも、新人さんは知らないよね。」'];
const currentKey = 'kotoba-porto-v4'
let storageLocked = false, composing = false
try {
 const raw = localStorage.getItem(currentKey) ?? localStorage.getItem(K)
 if (raw != null) {
  const old = JSON.parse(raw)
  const map = value => value && typeof value === 'object' && !Array.isArray(value)
  const validId = key => /^(?:[0-9]|1[0-9]|2[0-3])$/.test(key)
  if (!map(old) || !map(old.done) || !map(old.notes) || !Object.keys(old.done).every(validId) || !Object.entries(old.notes).every(([key,n])=>validId(key) && map(n) && typeof n.text === 'string' && Array.isArray(n.checks) && Array.isArray(n.tries) && n.tries.every(a=>map(a)&&typeof a.t==='string'))) throw Error('保存形式')
  save = old
 }
} catch { storageLocked = true; localOK = false }
function persist(){if(storageLocked)return;try{localStorage.setItem(currentKey,JSON.stringify(save));localOK=true}catch{localOK=false}}
const id=()=>p*4+m,amt=i=>[0,1,2,3].filter(k=>save.done[i*4+k]).length,cleared=()=>ports.filter((_,i)=>amt(i)===4).length,first=()=>Array.from({length:24},(_,i)=>i).find(i=>!save.done[i]),count=t=>Array.from(t.trim()).length;
const pos=(s)=>'<div class="robot"><svg viewBox="0 0 90 93" aria-label="ポス"><g stroke="#79492a" stroke-width="2"><path d="M45 9V27"/><circle cx="45" cy="9" r="6" fill="#ffbd32"/><path d="M22 40L3 34Q1 49 9 51Q7 62 24 63M68 40L87 34Q89 49 81 51Q83 62 66 63" fill="#fff9db"/><rect x="14" y="22" width="62" height="62" rx="18" fill="#dd5535"/><path d="M31 29H59" stroke-width="4"/><rect x="19" y="35" width="52" height="30" rx="12" fill="#104358" stroke="#ffe9b8" stroke-width="4"/><rect x="34" y="69" width="22" height="12" fill="#fff9db"/><path d="M34 69L45 76 56 69" fill="none"/></g><g fill="#fffddc"><ellipse cx="32" cy="48" rx="3" ry="6"/><ellipse cx="58" cy="48" rx="3" ry="6"/></g><path d="M40 54 Q45 61 50 54" fill="none" stroke="#fffddc" stroke-width="2"/></svg><div class="bubble">'+s+'</div></div>';
const cover=()=>'<div class="hero"><img src="port.png" alt="海辺の星灯台へ飛んでいく配達ロボのポス">'+(save.signal?'<div class="lit"></div>':'')+'</div>';
function paint(body,head='ことば郵便局',art=false){
 app.style.setProperty('--c',ports[p].color);
 app.innerHTML='<header>'+B('〒 '+head,'landing()','')+B('航路 <span>'+cleared()+' / 6</span>','routes()','')+B('手帳','booklet()','')+'</header>'+(art?cover():'')+'<main class="reveal">'+body+(!localOK?'<p class="tip">記録を保存できないため、閉じると進み具合が消えます。</p>':'')+'</main>';window.scrollTo(0,0)
}
function stamp(i,large=false){let x=ports[i],won=amt(i)===4;return '<div class="stamp '+(won?'got ':'')+(large?'large':'')+'" style="--d:'+x.color+'">'+(won?x.word:x.face)+'<small>'+(won?x.stamp+'切手':amt(i)+' / 4')+'</small></div>'}
const stamps=()=>'<div class="stamps">'+ports.map((_,i)=>stamp(i)).join('')+'</div>';
function landing(){let i=first();paint('<div class="cover"><h1>ことば郵便局</h1><h2>星灯台と６枚の切手</h2></div>'+pos(i===undefined?(save.signal?'向こうの灯台から返事だ！ きみの手紙を、もう一度読もう。':'６枚そろった！ 灯台の光をどこに送ろうか？'):'ぼくはポス。霧で消えた星灯台の光を取りもどそう。６枚の切手に、ひみつの行き先がかくれてるんだ。')+B(i===undefined?(save.signal?'最後の手紙を読む':'灯台の合図を送る'):i===0&&!save.notes[0]?'港で最初の手紙をひらく':'つづきの手紙をひらく',i===undefined?'ending()':'openJob('+i+')','go full')+stamps()+B('６つの町をめぐる','routes()','line full')+B('おうちの方へ・記録の扱い','parents()','full'),undefined,true)}
function routes(){paint('<div class="label">星灯台への航路</div><h1>どこへ配達する？</h1><p>好きな町から始めてもいいよ。１つの町で４通届けると、切手が１枚もらえる。</p>'+ports.map((x,i)=>'<button class="port" style="--d:'+x.color+'" onclick="town('+i+')"><span class="symbol">'+x.face+'</span><span class="body">'+(i+1)+'　'+x.place+'<small>'+x.skill+'</small></span><span class="count">'+(amt(i)===4?'配達済み':amt(i)+' / 4')+'</span></button>').join('')+stamps()+(cleared()===6?B('灯台をともす','ending()','go full'):'')+B('おうちの方へ','parents()','full'))}
function town(i){p=i;d=ports[p];paint('<div class="label">第'+(p+1)+'章　'+d.name+'</div><h1>'+d.place+'</h1>'+pos(d.intro)+keys.map((y,j)=>'<button class="port" onclick="openJob('+(4*p+j)+')"><span class="symbol" style="--d:'+d.color+'">'+icons[j]+'</span><span class="body">'+d[y][0]+'<small>'+types[j]+'</small></span><span class="count">'+(save.done[p*4+j]?'済':save.notes[p*4+j]?'途中':'開く')+'</span></button>').join('')+(amt(i)===4?stamp(i,true)+pos(d.end):'')+B('航路にもどる','routes()','full'))}
function openJob(k){p=Math.floor(k/4);m=k%4;d=ports[p];stage=d[keys[m]];job=save.notes[k]??{voice:'',text:'',end:'',tries:[],seen:false,hint:false,choice:-1,checks:[false,false]};save.notes[k]=job;persist();compose()}
function title(){return '<div class="row">'+B(d.face+' '+d.place,'town('+p+')','label')+'<span class="muted">'+types[m]+'　'+(m+1)+'/4</span></div><h1>'+stage[0]+'</h1>'}
const box=(k,l,rows=3)=>'<label class="field"><span>'+l+'</span><textarea maxlength="450" '+(rows===1?'class="short"':'')+' rows="'+rows+'" id="'+k+'" oncompositionstart="composing=true" oncompositionend="composing=false;setField(this)" oninput="setField(this)">'+E(job[k])+'</textarea></label>';
function setField(el){job[el.id]=el.value;persist();if(el.id==='text'){update();showRevision()}}
function showRevision(){
 const container=$('revision'), previous=job.tries.at(-1)?.t
 if(container && previous)container.innerHTML=previous===job.text.trim()?'':revisionMarkup(previous)
}
function update(){if(!$('send'))return;let n=count(job.text);$('counter').textContent=n+(m===3?' / '+stage[3]:'')+'字';$('counter').className=m===3&&n>stage[3]?'danger':'muted';$('send').disabled=!job.text.trim()}
function mark(k){if(!job[k]){(job.events??=[]).push({kind:k,afterAttempts:job.tries.length});job[k]=true;persist()}}
function choose(a){job.choice=a;persist();compose()}
function artCard(i,caption='',sm=false){let a=stage;return '<div class="pair"><div class="sketch '+(sm?'smallsk':'')+'" style="flex-direction:'+['row','row-reverse','column','column-reverse'][i]+'"><i>'+a[2]+'</i><i>'+a[4]+'</i></div>'+caption+'</div>'}
function question(){let a=stage;
 if(p===0 && m===0)return bagScene({ミナ:'ナギ',ナギ:'ミナ'},'桟橋で見えた二人　かばんの札を見てね')+'<p class="voice">「'+a[2]+'」</p><p>'+a[3]+'</p>';
 if(!m)return ('<details open><summary>'+d.name+'からの依頼</summary>'+d.intro+'</details>')+'<div class="story">'+a[1]+'</div><div class="label">港で聞こえた声</div><p class="voice">「'+a[2]+'」</p><p class="instruction">'+a[3]+'</p>';
 if(m===1)return '<div class="row">'+artCard(a[5],'お手本')+'<div style="flex:1;margin-left:6px"><b>'+a[1]+' と '+a[3]+'</b><br><small>'+a[6]+'</small></div></div><p class="instruction">絵が見えないポスへ、二つの位置を言葉で伝えよう。</p>';
 if(m===2)return '<div class="story">'+a[1]+'</div>'+a[2].map((t,j)=>B((job.choice===j?'✓　':'')+t,'choose('+j+')',(job.choice===j?'sea':'line')+' full')).join('')+(job.choice<0?'':job.choice!==a[3]?pos('もう一度、文から確かに分かることを探そう。'):pos(a[4])+'<p class="instruction">'+a[5]+'</p>');
 return '<div class="story">'+a[1]+'</div><p class="instruction">'+a[2]+'（'+a[3]+'字以内）</p>'
}
function compose(){let a=stage,last=job.tries.at(-1),s=title()+question();
 if(m===2&&job.choice!==a[3])return paint(s);
 if(!m)s+='<details '+(job.voice?'open':'')+'><summary>まず、口で答えてみる</summary><p class="note">ふだんの言い方でいいよ。マイクで入力するならキーボードから。話すだけでもOK。</p>'+box('voice','話した言葉のメモ',2)+'</details>';
 if(last)s+='<div class="tip">前の文　<span class="written">'+E(last.t)+'</span>'+(last.help?'<br>'+E(last.help):'')+'</div>';
 s+=box('text',m===3?'あなたの答え':'届ける一文',2)+'<div id="revision" class="written"></div><div class="row"><small id="counter"></small>'+B('書き出しにこまったら','hintMe()','label')+'</div><div id="help"></div>'+B(m===1?'ポスに絵を作ってもらう':m===3?'自分の答えを見直す':'手紙をとじて届ける','deliver()','go full','send')+'<p class="note">書きかけでも手帳に残るよ。'+(m===1?'言葉を読み取れないときは、自分で絵を選べます。':p===0?'ポスがどう読んだか見てみよう。':'意味は自分でたしかめるよ。')+'</p>';
 paint(s);update();showRevision();if(job.hint)hintMe()
}
function hintMe(){mark('hint');$('help').innerHTML='<div class="tip">'+[stage[4],'たとえば「左に〇〇、右に△△」や「〇〇の上に△△」と書けるよ。','まず、聞かれていることを一つだけ書こう。',stage[4]][m]+'</div>'+box('end','先に書く短いメモ（自由）',1)}
function deliver(){if(composing||!job.text.trim())return;
 let prev=job.tries.at(-1);
 if(!prev||prev.t!==job.text.trim())job.tries.push({t:job.text.trim(),hint:job.hint,seen:job.seen,voice:job.voice});
 job.checks=[false,false];persist();m===1?seeArt():p===0?readKamome():inspectMail()
}
function inspectMail(){job.tries.at(-1).method='self';job.checks=[false,false];persist();let a=stage,ck=m===3?a.slice(6):m===2?a.slice(7):a.slice(6);
 paint(title()+'<div class="label">きみの一文　'+count(job.text)+'字</div><div class="paper written">'+E(job.text)+'</div>'+(job.voice?'<div class="bubble written">口での答え　'+E(job.voice)+'</div>':'')+'<p class="instruction">'+(m===3?a[2]:m===2?a[5]:a[3])+'</p>'+(m===3?'<details><summary>本文を読み返す</summary>'+a[1]+'</details>':'')+(m===3&&count(job.text)>a[3]?'<div class="tip">'+(count(job.text)-a[3])+'字短くできるかな？ 長いままでも、練習として残せるよ。</div>':'')+pos('自分で読み返して、伝わったと思うところにしるしをつけよう。')+ck.map((t,j)=>'<label class="check"><input type="checkbox" '+(job.checks[j]?'checked':'')+' onchange="job.checks['+j+']=this.checked;persist();checkLabel()">'+t+'</label>').join('')+'<details ontoggle="if(this.open)mark(\'seen\')"><summary>書き方の一例</summary>'+a[m===2?6:5]+'<p class="note">同じ意味なら、ちがう言い方でもいいよ。</p></details><nav>'+B('一か所直す','compose()')+B('ふり返りを残す','completeJob()','go','endbtn')+'</nav><div class="note">二つ確かめ、字数指定も守れたら配達完了。むずかしいときは途中で残せるよ。</div>');checkLabel()
}
function canFinish(){return job.checks.every(Boolean)&&(m!==3||count(job.text)<=stage[3])}
function checkLabel(){$('endbtn').textContent=canFinish()?'配達を終える':'途中で残す'}
const names={'おにぎり':'おにぎり|オニギリ|おむすび','たこ':'タコ|たこ|蛸','パン':'クロワッサン|ぱん|パン','いちご':'いちご|イチゴ|苺','手紙':'手紙|てがみ|封筒|ふうとう','風船':'風船|ふうせん|フウセン','りんご':'りんご|リンゴ|林檎','バナナ':'バナナ|ばなな','月':'月|つき','星':'星|ほし'};
function parseArt(input,a){
 if(/[AB]/.test(input))return null;let t=input.replace(/[、。,.，．！!\s]/gu,'').replace(new RegExp(names[a[1]],'g'),'A').replace(new RegExp(names[a[3]],'g'),'B').replace(/ひだり/g,'左').replace(/みぎ/g,'右').replace(/うえ/g,'上').replace(/した/g,'下').replace(/たて/g,'縦').replace(/よこ/g,'横').replace(/側|がわ|向かって|むかって/g,'').replace(/(を|に|が)?(置いてください|おいてください|置いて下さい|並べてください|ならべてください|並べる|おいて|置いて|置く|並べて|ならべて|ならべる|あります|ある|描いてください|かいてください|です|描いて|かいて)$/,'');
 if(!t.includes('A')||!t.includes('B'))return null;
 let dir='左右上下',matches=[],rest=t;
 const set=(item,D)=>{let i=dir.indexOf(D);matches.push(item==='A'?i:i^1)}
 let r=t.match(/^([AB])の([左右上下])(?:に|は|が|には|にあるのは)?([AB])(?:を|が|です)?$/)
 if(r&&r[1]!==r[3]){set(r[3],r[2]);rest=''}
 else if((r=t.match(/^([AB])(?:を|は|が)([AB])の([左右上下])(?:に)?$/))&&r[1]!==r[2]){set(r[1],r[3]);rest=''}
 else if((r=t.match(/^([左右上下])から(?:順に|順番に)?([AB])(?:と|そして)?([AB])(?:の順|の順に|の順番|の順番に)?$/))&&r[2]!==r[3]){set(r[2],r[1]);rest=''}
 else if(/^[AB]と?[AB](?:を|が|は)?(横|縦)(?:に|並び|ならび|にならぶ)?$/.test(t))return t.includes('横')?[0,1]:[2,3];
 else if(/^[AB]と?[AB](?:を|が|は)?$/.test(t))return [0,1,2,3];
 else{
 let d1=/([左右上下])(?:には|に|は|が|を)?([AB])(?:を|が)?/g,d2=/([AB])(?:を|は|が)?([左右上下])(?:に|です)?/g;
 let pat=/^[左右上下]/.test(t)?d1:d2;
 rest=t.replace(pat,(_,x,y)=>{if(pat===d1)set(y,x);else set(x,y);return ''}).replace(/そして|と/g,'')
 }
 if(rest||matches.length===0)return null;
 return new Set(matches).size>1?[]:[matches[0]]
}
function seeArt(manual=false){
 let a=stage,choices=manual?null:readCurrent().facts.choices,x=job.tries.at(-1),s=title()+'<div class="paper written">'+revisionMarkup()+'</div>';
 Object.assign(x,{method:manual?'self':'rule',state:choices===null?'unknown':!choices.length?'conflict':choices.length>1?'multiple':'single'});
 if(choices===null){
  x.help='自分で読み返す方法で確認';s+=pos('この言い方は、ぼくにはまだ読めないよ。書いた文を見て、どの絵になるか自分で選んでね。')+'<div class="sets">'+[0,1,2,3].map(i=>B(artCard(i,'この絵',true),'manualArt('+i+')','line')).join('')+'</div>'+B('言葉を直す','compose()','line full')
 }else if(!choices.length){x.help='同じ位置を二つに指定していないか見てみよう。';s+=pos(x.help)+B('直してみる','compose()','go full')+B('自分で確かめる','seeArt(true)','line full')}
 else if(choices.length>1){
  x.help=choices.length+'通りの絵に読めるよ。どの言葉を足すと、一つに決まるかな？';
  s+=pos(x.help)+'<div class="sets">'+choices.map((i,j)=>artCard(i,'候補 '+(j+1),true)).join('')+'</div>'+B('一言、足してみる','compose()','go full')+B('自分で確かめる','seeArt(true)','line full')
 }else return artResult(choices[0],false);
 persist();paint(s)
}
function manualArt(i){artResult(i,true)}
function artResult(i,manual){let a=stage,x=job.tries.at(-1),ok=i===a[5];x.help=ok?'絵の位置が一致したよ。':'お手本と並びがちがうよ。どちらを動かそう？';x.manual=manual;x.method=manual?'self':'rule';x.match=ok;persist();
 paint(title()+'<div class="paper written">'+revisionMarkup()+'</div><div class="sets">'+artCard(i,manual?'自分で選んだ絵':'ポスが作った絵')+artCard(a[5],'お手本',true)+'</div>'+pos(x.help)+(ok?B(manual?'自分で確認して配達':'配達を終える','completeJob()','go full'):'')+B('言葉を直す','compose()','line full')+(manual?'':B('読み取りがちがう','seeArt(true)','full')))
}
function completeJob(){
 if(m!==1&&!canFinish()){persist();return town(p)}
 let before=amt(p);save.done[id()]=true;persist();let won=before<4&&amt(p)===4;
 if(won&&cleared()===6)return ending();
 let ni=Array.from({length:4},(_,i)=>4*p+i).find(i=>!save.done[i]);
 paint('<div class="cover">'+(won?stamp(p,true):'<div class="postmark">配達済</div>')+'<h1>'+(won?d.stamp+'切手を見つけた！':stage[0]+'、到着！')+'</h1></div>'+(p===0?arrivalScene()+B('演出をスキップ','skipArrival()','full'):'')+pos(won?d.end:[replies[p],'絵の便が到着！ 今度はぼくが書いた手紙を読んでみて。','よく読んでくれたね。最後は、新しいお話の中から答えを見つけよう。','手紙を手帳にとじたよ。'][m])+stamps()+B(ni!==undefined?'次の手紙をひらく':cleared()===6?'星灯台へ':'次の町へ',ni!==undefined?'openJob('+ni+')':cleared()===6?'ending()':'town('+Math.floor(first()/4)+')','go full')+B('今日はここまで','landing()','line full'))
}
function ending(){
 if(!save.signal)return paint('<div class="label">最後の配達　／　灯台の合図</div><h1>どこへ光を送ろう？</h1>'+stamps()+pos('６枚の切手を左から読んで、行き先を選んでね。ピコは手紙を受け取ったら、光を３回返す約束だよ。')+'<div id="wrong"></div>'+B('港の時計台','aimLight(0)','line full')+B('海のむこうの灯台','aimLight(1)','sea full')+B('風車のてっぺん','aimLight(2)','line full'));
 paint('<div class="win">海のむこうへ</div>'+stamps()+pos(ports[5].end)+'<div class="paper"><b>ピコからの返事</b><p>ポスへ。ずっと待ってたよ。さいごの手紙には、わたしの名前がちゃんと書いてあった。だから、うちに届いたよ。今度はわたしが届けにいくね。</p></div>'+B('届けた手紙を読む','booklet()','go full')+B('町をもう一度めぐる','routes()','line full'),undefined,true)}
function aimLight(i){
 if(i!==1){$('wrong').innerHTML='<div class="tip">'+(i===0?'時計台のハトが目をさまして、いっせいに飛んだ！':'風車に照らされたフウが、両手をふっているよ。')+'　切手の文字をつなげてみよう。</div>';return}
 save.signal=true;persist();ending()
}
function booklet(){let ids=Object.keys(save.notes);paint('<h1>配達手帳</h1>'+stamps()+'<p>配達した手紙　'+Object.keys(save.done).length+' / 24 通</p><p class="note">配達数は取り組んだ記録です。国語の点数ではありません。</p>'+(!ids.length?pos('まだ手紙がないよ。港に行ってみよう。'):'')+ids.map(k=>{let z=save.notes[k],i=Math.floor(+k/4),j=+k%4;return '<details><summary>'+(save.done[k]?'✓ ':'')+ports[i][keys[j]][0]+'　<small>'+z.tries.length+'回</small></summary><div class="record">'+(z.voice?'<p class="written">話した言葉　'+E(z.voice)+'</p>':'')+z.tries.map((a,b)=>'<div class="paper"><small>'+(b+1)+'稿　'+count(a.t)+'字'+(a.hint?' ・ ヒント':'')+(a.seen?' ・ 見本の後':'')+(a.method==='rule'?' ・ ポスの読み取り':a.method==='self'||a.manual?' ・ 自己確認':'')+'</small><div class="written">'+E(a.t)+'</div>'+(a.voice?'<small>この稿の口頭メモ　'+E(a.voice)+'</small>':'')+'</div>').join('')+'</div>'+B('この手紙をひらく','openJob('+k+')','line full')+'</details>'}).join('')+B('航路を見る','routes()','sea full')+B('おうちの方へ・記録の扱い','parents()','full'))}
function parents(){paint('<h1>おうちの方へ</h1><div class="paper"><h2>最初は１通、５分から</h2>まず口で答え、次に自分の言葉で書きます。最初は漢字よりも、話せていた内容が文にも入ったかを確かめます。<hr>二人で遊ぶ場合は、大人が画面を見ずに待ちます。書いた文だけを見せてもらい、伝わった内容を言い直してください。迷ったら質問は一つに。<hr>絵は、２つの名前と位置を使った短い表現に対応。「左にパン、右にいちご」「パンの右にいちご」などを読み取ります。複雑な文は自己確認に切り替えます。第１章の一文はポスが端末内の規則で読み取り、自己確認も選べます。他の章の自由記述は本人または親子で確認し、クイズの選択だけでは配達完了になりません。</div><div class="paper"><h2>この端末の記録</h2>入力文と進み具合をこのブラウザだけに保存します。外部AIへの送信やアプリ独自の録音はありません。キーボードの音声入力は端末の設定に従います。実名や個人情報を書かないでください。ブラウザのデータを消すと記録も消えます。<p class="note">v0.4.0　星灯台と６枚の切手</p>'+B('記録の削除を確認する','eraseConfirm()','line full danger')+'</div>'+B('港にもどる','landing()','sea full'))}
function eraseConfirm(){paint('<h1>この端末の記録を消しますか？</h1><p>このゲームの手紙と切手がすべて消えます。元には戻せません。</p>'+B('消さずにもどる','parents()','sea full')+B('手紙と切手を消す','eraseNow()','line full danger'))}
function eraseNow(){try{localStorage.removeItem(K);localStorage.removeItem(currentKey);storageLocked=false;localOK=true;save={done:{},notes:{}}}catch{localOK=false}landing()}
landing();
