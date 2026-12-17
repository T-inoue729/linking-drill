const $=s=>document.querySelector(s),KEY='linking-drill-v1',app=$('#app');
let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){st={}}
st.cfg=Object.assign({think:4,rate:1,twice:1,ph:'すべて'},st.cfg);st.miss=st.miss||{};st.s=st.s||{};
// 保存に失敗しても（プライベートブラウズ等）アプリは止めない
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
// Fisher–Yates シャッフル
const sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function wait(ms){return new Promise(r=>setTimeout(r,ms))}
const tts='speechSynthesis'in window;let tok=0;const PHS=['すべて',...RULES.map(r=>r[0]),'混合'];let PHSEL=PHS.includes(st.cfg.ph)?st.cfg.ph:'すべて';const hooks=[];
// 音声合成で再現されにくい語（問題データに w:1 を付けると手動でも指定できる）
const ttsRisk=d=>d.w||/can't|gonna|wanna|gotta|hafta|kinda|gimme|lemme|dunno|lotsa|whaddaya|\w+(ja|cha)\b/i.test(d.sp);
function voice(){const v=tts?speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang)):[],us=v.filter(x=>/en[-_]US/i.test(x.lang));return(us.length?us:v).find(x=>/female|samantha|zira|aria|jenny|karen|allison|ava|google us english/i.test(x.name))||us[0]||v[0]}
const say=(t,rate)=>new Promise(res=>{if(!tts)return res();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';const v=voice();if(v)u.voice=v;u.rate=rate;u.onend=()=>res();u.onerror=()=>res();speechSynthesis.speak(u)});
const stop=()=>{tok++;hooks.splice(0).forEach(f=>f());tts&&speechSynthesis.cancel()};
const pct=k=>{const z=st.s[k];if(!z)return'';const t=z.ok+z.ng;return t?`（${Math.round(100*z.ok/t)}%）`:''};
const acc=k=>{const z=st.s[k]||{ok:0,ng:0},t=z.ok+z.ng;return t?`正答率 ${Math.round(100*z.ok/t)}%（${t}問）`:'未挑戦'};
function home(){stop();const c=st.cfg,nm=Object.keys(st.miss).length;
 app.innerHTML=`<h1>リンキング・脱落<small>音のつながりを聞き取る（高校生・大学受験向け）</small></h1>${tts?'':'<p class="exp b">この端末は音声合成に未対応です。</p>'}
 <div class="set">考える間 <select id="th">${[2,3,4,6,8].map(n=>`<option ${n==c.think?'selected':''}>${n}</option>`).join('')}</select> 秒　速度 <select id="rt">${[.7,.8,.9,1,1.1,1.2,1.3,1.4,1.5].map(r=>`<option ${r==c.rate?'selected':''}>${r}</option>`).join('')}</select><br><label><input type="checkbox" id="tw" ${c.twice?'checked':''}> 2回目はゆっくり再生</label>　<a href="#" class="tst">音声テスト</a></div>
 <div class="set">現象 <select id="ph">${PHS.map(p=>`<option value="${p}" ${p===PHSEL?'selected':''}>${p}${pct(p)}</option>`).join('')}</select>　<a href="#" id="rl">ルールを見る</a>　<a href="#" class="tst">音声テスト</a></div>
 <div class="menu"><button class="card" id="l1"><b>レベル1：聞く → つづり → 意味</b><span>聞いて考え、英語を選び、さらに意味を選ぶ</span><em>${acc('l1')}</em></button>
 <button class="card" id="l2"><b>レベル2：聞く → 意味</b><span>つづりを経由せず、音から意味を選ぶ</span><em>${acc('l2')}</em></button>
 <button class="card" id="rv" ${nm?'':'disabled'}><b>間違えた問題の復習</b><span>レベル1の形式で出題（正解すると消えます）</span><em>${nm?nm+'問が復習待ち':'復習する問題はありません'}</em></button></div><p class="foot">※ 音声は端末の音声合成です。連結・脱落は完全には再現されないことがあるため、「音の目安」や実際の英語音声とも聞き比べましょう。</p><p class="foot"><a href="#" id="rs">記録をリセット</a></p>`;
 const cf=()=>{c.think=+$('#th').value;c.rate=+$('#rt').value;c.twice=+$('#tw').checked;c.ph=PHSEL=$('#ph').value;save()};['th','rt','tw','ph'].forEach(i=>$('#'+i).onchange=cf);
 document.querySelectorAll('.tst').forEach(a=>a.onclick=e=>{e.preventDefault();say("Pick it up. I'm gonna go.",c.rate)});$('#rl').onclick=e=>{e.preventDefault();rules()};
 $('#l1').onclick=()=>run(1);$('#l2').onclick=()=>run(2);$('#rv').onclick=()=>run(1,1);
 $('#rs').onclick=e=>{e.preventDefault();if(confirm('記録を消しますか？')){st={cfg:c,miss:{},s:{}};save();home()}}}
function rules(){app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>音の変化のルール</span></div><h1>音の変化のルール</h1>${RULES.map(r=>`<div class="rv"><span class="tag">${r[0]}</span><p style="margin:.4em 0">${r[1]}</p></div>`).join('')}<p class="foot">音声合成は連結や脱落を完全には再現しません。実際の英語音声と聞き比べるとさらに効果的です。</p>`;$('#bk').onclick=e=>{e.preventDefault();home()}}
function run(level,rv){const c=st.cfg;stop();const L=sh(DATA.filter(d=>rv?st.miss[d.id]:(PHSEL==='すべて'||d.ph===PHSEL))).slice(0,10);if(!L.length)return home();
 const my=tok,alive=()=>my===tok;let i=0,ok=0;const ng=[];
 const item=async()=>{if(!alive())return;if(i>=L.length)return end();const d=L[i];
  app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>レベル${level}　${i+1} / ${L.length}</span></div><div class="q"><span class="tag">${d.ph}</span><span id="stt"></span></div><button class="play" id="pl">▶ もう一度聞く</button><div id="ans" aria-live="polite"></div><div id="cc" class="ch"></div><div id="fb" aria-live="polite"></div>`;
  const stt=$('#stt');$('#bk').onclick=e=>{e.preventDefault();stop();home()};$('#pl').onclick=()=>say(d.sp,c.rate);
  stt.textContent='　🔊 聞いてください';await say(d.sp,c.rate);if(!alive())return;
  if(c.twice){await wait(900);if(!alive())return;stt.textContent='　🔊 もう一度（ゆっくり）';await say(d.sp,.7);if(!alive())return}
  const think=async msg=>{for(let t=c.think;t>0;t--){stt.textContent=`　${msg} … ${t}`;await wait(1000);if(!alive())return false}return true};
  const pick=(opts,f)=>new Promise(res=>{hooks.length=0;hooks.push(()=>res(false));$('#cc').innerHTML=opts.map((x,j)=>`<button data-j="${j}">${'ABCD'[j]}. ${f(x)}</button>`).join('');app.querySelectorAll('#cc button').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;app.querySelectorAll('#cc button').forEach((x,k)=>{x.disabled=true;if(opts[k]===d.o[0])x.classList.add('ok');else if(k===j)x.classList.add('ng')});res(opts[j]===d.o[0])})});
  let a1=1;
  if(level===1){if(!await think('どんな英語だったか考えよう'))return;stt.textContent='　聞こえた英語はどれ？（つづり）';a1=await pick(sh(d.o),x=>x[0]);if(!alive())return;stt.textContent=a1?'　つづり：正解':'　つづり：不正解';$('#cc').innerHTML='';/* 仕様：つづりの回答後に正しい英文を表示し、意味を選ぶ間も残す（聞き取れなかったときの手がかり）。結果表示で消す */
  $('#ans').innerHTML=`<div class="exp ${a1?'g':'b'}"><b>${a1?'つづり：正解':'つづり：不正解'}　正しい英文</b><br><span style="font-size:1.15rem"><b>${d.o[0][0]}</b></span></div><button class="play" id="ap">▶ 聞き直す</button><button class="play" id="as">▶ ゆっくり</button>`;$('#ap').onclick=()=>say(d.sp,c.rate);$('#as').onclick=()=>say(d.sp,.7);await wait(1500);if(!alive())return}
  if(!await think('意味を考えよう'))return;stt.textContent='　意味はどれ？';const a2=await pick(sh(d.o),x=>x[1]);if(!alive())return;
  const good=a1&&a2,z=st.s['l'+level]=st.s['l'+level]||{ok:0,ng:0},y=st.s[d.ph]=st.s[d.ph]||{ok:0,ng:0};
  good?(z.ok++,y.ok++,ok++,delete st.miss[d.id]):(z.ng++,y.ng++,ng.push(d),st.miss[d.id]=1);save();stt.textContent='';$('#ans').innerHTML='';
  $('#fb').innerHTML=`<div class="exp ${good?'g':'b'}"><b>${good?'正解！':'不正解'}</b>　<span class="tag">${d.ph}</span><br><b>${d.o[0][0]}</b>　${d.o[0][1]}<br>音の目安：${d.k}<br>${d.e}${ttsRisk(d)?'<span class="tts">※ この文は音声合成では表記どおりに読まれにくい／連結・弱形が再現されにくい箇所があります。「音の目安」と実際の英語音声でも確認しましょう。</span>':''}</div><button class="play" id="rp">▶ ふつうの速さ</button><button class="play" id="sl">▶ ゆっくり</button><button class="next">${i+1<L.length?'次へ':'結果を見る'}</button>`;
  $('#rp').onclick=()=>say(d.sp,c.rate);$('#sl').onclick=()=>say(d.sp,.7);$('.next').onclick=()=>{i++;item()}};
 const end=()=>{stop();app.innerHTML=`<h1>結果<small>レベル${level}</small></h1><p class="score">${ok} / ${L.length}</p>${ng.length?`<h2>間違えた問題</h2>${ng.map(d=>`<div class="rv"><span class="tag">${d.ph}</span> <b>${d.o[0][0]}</b>　${d.o[0][1]}<br>音の目安：${d.k}</div>`).join('')}`:'<p>全問正解です！</p>'}<div class="row"><button class="card" id="ag">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#ag').onclick=()=>run(level,rv);$('#hm').onclick=home};
 item()}
home();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
