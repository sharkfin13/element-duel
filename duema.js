'use strict';
const $=id=>document.getElementById(id);
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const ZN={battle:'バトルゾーン',shield:'シールド',mana:'マナ',hand:'手札',grave:'墓地',ex:'超次元・GR・その他',deck:'山札'};
const okImg=s=>typeof s==='string'&&s.startsWith('data:image/');

// ===== デッキ読み込み =====
let img=null,picks=[],decks=[];
function fillDecks(){['decks','decks2'].forEach(id=>{const s=$(id),old=s.value;s.innerHTML='';decks.forEach((d,i)=>{const o=el('option',null,`${d.name}(${d.cards.reduce((a,c)=>a+c.n,0)}枚)`);o.value=i;s.appendChild(o)});if(old!==''&&+old<decks.length)s.value=old})}
// IndexedDB に保存(たくさんのデッキが入る)
const db=new Promise((ok,ng)=>{try{const r=indexedDB.open('dm_table',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ng(r.error)}catch(e){ng(e)}});
db.catch(()=>{});
async function store(){try{const d=await db;await new Promise((ok,ng)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(decks,'decks');t.oncomplete=ok;t.onerror=t.onabort=()=>ng(t.error)});return true}catch(e){return false}}
async function loadDecks(){let saved=null;try{const d=await db;saved=await new Promise(ok=>{const r=d.transaction('kv').objectStore('kv').get('decks');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})}catch(e){}
 if(!saved){try{saved=JSON.parse(localStorage.getItem('dm_decks')||'[]')}catch(e){saved=[]}}
 decks=saved.concat(decks);fillDecks()}
// 受け取ったデッキの確認
const safeImg=s=>okImg(s)&&!/["\\]/.test(s);
function cleanDeck(d){if(!d||!Array.isArray(d.cards))return null;const cards=d.cards.slice(0,100).filter(c=>c&&safeImg(c.img)).map(c=>({img:c.img,n:Math.max(1,Math.min(40,c.n|0))}));return cards.length?{name:String(d.name||'デッキ').slice(0,20),cards}:null}
function rects(){
 const v=id=>+$(id).value||0,W=img.width,H=img.height;
 const C=Math.max(1,Math.min(15,v('cols'))),R=Math.max(1,Math.min(15,v('rows')));
 const x0=W*v('ml')/100,x1=W*(1-v('mr')/100),y0=H*v('mt')/100,y1=H*(1-v('mb')/100),g=W*v('gap')/100;
 const w=(x1-x0-g*(C-1))/C,h=(y1-y0-g*(R-1))/R,out=[];
 if(w<=0||h<=0)return out;
 for(let r=0;r<R;r++)for(let c=0;c<C;c++)out.push([x0+c*(w+g),y0+r*(h+g),w,h]);
 return out}
function preview(){if(!img)return;const cv=$('cv');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d');g.drawImage(img,0,0);g.strokeStyle='#ffd800';g.lineWidth=Math.max(2,img.width/300);rects().forEach(r=>g.strokeRect(...r))}
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),i=new Image();
 i.onload=()=>{img=i;URL.revokeObjectURL(u);$('cut').style.display='block';$('counts').style.display='none';preview();autoCut()};
 i.onerror=()=>alert('画像を読み込めませんでした');i.src=u};
['cols','rows','ml','mr','mt','mb','gap'].forEach(k=>$(k).oninput=preview);
function crop(r){const c=document.createElement('canvas');c.width=207;c.height=281;c.getContext('2d').drawImage(img,...r,0,0,207,281);return c}
function cutAll(list){picks=list.map(r=>({img:crop(r).toDataURL('image/jpeg',.85),n:1}));$('counts').style.display='block';drawPicks()}
$('doCut').onclick=()=>cutAll(rects());
// DECK MAKER の保存画像は配置が決まっているので自動で切り分ける(横幅1722を基準)
function isCard(r){const d=crop(r).getContext('2d').getImageData(0,0,207,281).data;let dark=0,n=0;for(let i=0;i<d.length;i+=64){n++;if(d[i]+d[i+1]+d[i+2]<690)dark++}return dark/n>.6}
function autoCut(){
 const k=img.width/1722,list=[];
 for(let r=0;r<20;r++){const y=(500+r*299.5)*k;if(y+281*k>img.height)break;
  for(let c=0;c<8;c++){const q=[(12.5+c*213.9)*k,y,207.5*k,280*k];if(isCard(q))list.push(q)}}
 const ok=list.length>=20&&list.length<=60;$('auto').textContent=ok?`DECK MAKERの画像として${list.length}枚を自動で切り分けました。ずれていなければ、デッキ名を入れて保存してください。`:'';
 $('manual').open=!ok;if(ok)cutAll(list)}
const total=()=>picks.reduce((a,c)=>a+c.n,0);
function drawPicks(){const g=$('picks');g.innerHTML='';picks.forEach(p=>{const d=el('div','pick'+(p.n?'':' z')),i=el('img');i.src=p.img;i.onclick=()=>modal(b=>b.appendChild(big(p.img)));d.appendChild(i);
 const r=el('div','row');const m=el('button','s','−'),a=el('button','s','＋');m.onclick=()=>{p.n=Math.max(0,p.n-1);drawPicks()};a.onclick=()=>{p.n=Math.min(40,p.n+1);drawPicks()};r.append(m,el('b',null,p.n),a);d.appendChild(r);g.appendChild(d)});
 $('total').textContent=`合計 ${total()}枚`}
$('saveDeck').onclick=async()=>{const cards=picks.filter(p=>p.n);if(!cards.length)return;const t=total();
 if(t!==40&&!confirm(`${t}枚です(通常は40枚)。このまま保存する?`))return;
 decks.push({name:$('dname').value.trim()||'デッキ'+(decks.length+1),cards});
 const ok=await store();fillDecks();$('decks').value=decks.length-1;
 alert(ok?'保存しました':'保存容量がいっぱいです。このページを開いている間だけ使えます')};
$('delDeck').onclick=()=>{const i=+$('decks').value;if(decks[i]&&confirm(`「${decks[i].name}」を削除する?`)){decks.splice(i,1);store();fillDecks()}};
loadDecks();

// ===== ゲーム本体(ホストが管理) =====
let S=null,mode=null,ME=0,V=null,peer=null,conn=null,IMG={},sent=new Set(),pendingStack=null,UID=0,myDeck=null;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function mkPlayer(name,deck){
 const list=[];deck.forEach(c=>{if(!okImg(c.img))return;const key='k'+(++UID);IMG[key]=c.img;for(let i=0;i<Math.min(40,c.n|0)&&list.length<100;i++)list.push({u:++UID,k:key,tp:0,fd:0,under:[]})});
 shuffle(list);
 return{name:String(name).slice(0,10),deck:list,shield:list.splice(0,5),hand:list.splice(0,5),battle:[],mana:[],grave:[],ex:[]}}
function newGame(a,b){S={p:[mkPlayer(...a),mkPlayer(...b)],turn:Math.random()<.5?0:1,log:[]};lg(`ゲーム開始! 先攻は${S.p[S.turn].name}(先攻の1ターン目はドローなし)`)}
function lg(t){S.log.push(t);if(S.log.length>40)S.log.shift()}
function find(p,u){for(const z of Object.keys(ZN)){const i=p[z].findIndex(c=>c.u===u);if(i>=0)return[z,i,p[z][i]]}return null}
const reset=c=>{c.tp=0;c.fd=0};
function act(pi,a){
 const p=S.p[pi];if(!p)return;
 if(a.t==='draw'){const c=p.deck.shift();if(c){p.hand.push(c);lg(`${p.name}が1枚ドロー`)}else lg(`${p.name}の山札がない!`)}
 else if(a.t==='untap'){[...p.battle,...p.mana].forEach(c=>c.tp=0);lg(`${p.name}が全アンタップ`)}
 else if(a.t==='shuffle'){shuffle(p.deck);lg(`${p.name}が山札をシャッフル`)}
 else if(a.t==='peek')lg(`${p.name}が山札を見ています`)
 else if(a.t==='end'){S.turn=1-S.turn;lg(`── ${S.p[S.turn].name}のターン ──`)}
 else{
  const f=find(p,a.u);if(!f)return;const[z,i,c]=f;
  const open=x=>(x==='battle'||x==='mana'||x==='grave'||x==='ex');
  if(a.t==='tap'){c.tp=c.tp?0:1;lg(`${p.name}が${ZN[z]}のカードを${c.tp?'タップ':'アンタップ'}`)}
  else if(a.t==='flip'){c.fd=c.fd?0:1;lg(`${p.name}がカードを裏返した`)}
  else if(a.t==='show'){S.show={k:c.k,n:p.name,id:(S.show?S.show.id:0)+1};lg(`${p.name}がカードを見せた`)}
  else if(a.t==='stack'){const g=find(p,a.on);if(!g||g[2]===c)return;const[tz,ti,t]=g;
   p[z].splice(i,1);const j=p[tz].indexOf(t);c.under=[...c.under,t,...t.under];t.under=[];c.tp=t.tp;c.fd=0;reset(t);p[tz][j]=c;lg(`${p.name}がカードを重ねた(進化など)`)}
  else if(a.t==='move'){if(!Object.hasOwn(ZN,a.to))return;
   p[z].splice(i,1);const under=c.under;c.under=[];const keep=z===a.to&&z!=='deck';
   const group=keep?[c]:[c,...under];if(keep)c.under=under;
   group.forEach(reset);
   if(a.to==='deck'){a.bottom?p.deck.push(...group):p.deck.unshift(...group)}else p[a.to].push(...group);
   const label=open(a.to)||open(z)?'カード':'1枚';
   lg(`${p.name}: ${ZN[z]} → ${ZN[a.to]}${a.to==='deck'?(a.bottom?'の下':'の上'):''}(${label})`)}
 }
}
// 見える情報だけを作る
function view(v){
 const card=(c,vis)=>vis&&!c.fd?{u:c.u,k:c.k,tp:c.tp,under:c.under.map(x=>x.k)}:{u:c.u,tp:c.tp,fd:c.fd,under:c.under.map(()=>null),k:null,own:null};
 return{turn:S.turn,log:S.log.slice(-15),show:S.show||null,p:S.p.map((p,i)=>{const me=i===v;const o={name:p.name,deckN:p.deck.length};
  o.battle=p.battle.map(c=>card(c,true));o.mana=p.mana.map(c=>card(c,true));o.grave=p.grave.map(c=>card(c,true));
  o.ex=p.ex.map(c=>card(c,true));o.shield=p.shield.map(c=>card(c,false));o.hand=p.hand.map(c=>card(c,me));
  o.deck=me||mode==='solo'?p.deck.map(c=>card(c,true)):[];return o})}}
function keysIn(v){const s=new Set();v.p.forEach(p=>Object.keys(ZN).forEach(z=>(p[z]||[]).forEach(c=>{if(c.k)s.add(c.k);c.under.forEach(k=>k&&s.add(k))})));if(v.show)s.add(v.show.k);return s}
function push(){
 V=view(ME);render();
 if(mode==='host'&&conn&&conn.open){const g=view(1),imgs={};keysIn(g).forEach(k=>{if(!sent.has(k)){imgs[k]=IMG[k];sent.add(k)}});conn.send({t:'state',V:g,imgs})}}
function send(a,pi){if(mode==='guest'){if(conn&&conn.open)conn.send({t:'act',a})}else{act(mode==='solo'&&pi!=null?pi:ME,a);push()}}
const canOp=pi=>pi===ME||mode==='solo';

// ===== 画面 =====
function modal(build){const b=$('mbox');b.innerHTML='';build(b);const x=el('button','s','閉じる');x.onclick=close;const r=el('div','row');r.appendChild(x);b.appendChild(r);$('modal').style.display='flex'}
function close(){$('modal').style.display='none'}
$('modal').onclick=e=>{if(e.target===$('modal'))close()};
function big(src){const i=el('img','big');i.src=src;return i}
function cardEl(c){const e=el('div','c'+(c.k&&IMG[c.k]?'':' back')+(c.tp?' tp':''));if(c.k&&IMG[c.k])e.style.backgroundImage=`url("${IMG[c.k]}")`;if(c.under.length)e.appendChild(el('span','n','+'+c.under.length));return e}
function openCard(pi,z,c){
 modal(b=>{
  if(c.k&&IMG[c.k])b.appendChild(big(IMG[c.k]));else b.appendChild(el('div','muted',ZN[z]+'の裏向きカード'));
  if(c.under.some(k=>k)){const r=el('div','zone');c.under.forEach(k=>{if(k)r.appendChild(cardEl({k,under:[]}))});b.append(el('div','zl','下のカード'),r)}
  if(!canOp(pi))return;
  const r=el('div','row');const btn=(t,a,s)=>{const x=el('button',s?'s':'',t);x.onclick=()=>{close();send(Object.assign({u:c.u},a),pi)};r.appendChild(x)};
  if(z==='battle'||z==='mana')btn(c.tp?'アンタップ':'タップ',{t:'tap'});
  if(z==='shield')btn('ブレイクされた(手札へ)',{t:'move',to:'hand'});
  ['battle','mana','hand','grave','shield','ex'].forEach(to=>{if(to!==z&&!(z==='shield'&&to==='hand'))btn(ZN[to]+'へ',{t:'move',to},true)});
  btn('山札の上へ',{t:'move',to:'deck'},true);btn('山札の下へ',{t:'move',to:'deck',bottom:true},true);
  if(z==='battle'||z==='ex')btn(c.fd?'表にする':'裏にする',{t:'flip'},true);
  if(c.k)btn('相手に見せる',{t:'show'},true);
  const st=el('button','s','他のカードに重ねる');st.onclick=()=>{close();pendingStack={u:c.u,pi};render()};r.appendChild(st);
  b.appendChild(r)})}
function listZone(pi,z){modal(b=>{b.appendChild(el('h2',null,ZN[z]+(z==='deck'?'(左が上)':'')));const g=el('div','grid');
 V.p[pi][z].forEach(c=>{const d=el('div','pick'),i=el('img');if(c.k&&IMG[c.k]){i.src=IMG[c.k];d.appendChild(i)}else d.appendChild(cardEl(c));d.onclick=()=>openCard(pi,z,c);g.appendChild(d)});b.appendChild(g)})}
// 本物のプレイマットと同じ並び:バトル/(超次元・シールド・山札)/(マナ・墓地)/手札。相手側は上下左右が逆
function tapCard(pi,z,c){
 if(pendingStack){const s=pendingStack;pendingStack=null;if(s.pi===pi&&c.u!==s.u&&(z==='battle'||z==='mana'))send({t:'stack',u:s.u,on:c.u},pi);else render();return}
 openCard(pi,z,c)}
function boardCard(pi,z,c,onTap){const e=cardEl(c);e.dataset.u=c.u;
 if(pendingStack&&pendingStack.pi===pi&&(z==='battle'||z==='mana')&&c.u!==pendingStack.u)e.classList.add('target');
 if(canOp(pi)){e.classList.add('drag');e.onpointerdown=ev=>startDrag(ev,e,pi,z,c,onTap)}else e.onclick=onTap;
 return e}
function side(box,pi,flip){
 box.innerHTML='';const p=V.p[pi],w=el('div','mat'+(flip?' opp':''));
 const title=el('div','who',`${p.name}${pi===ME&&p.name!=='自分'?'(自分)':''}${V.turn===pi?' ◀ ターン中':''}`);
 const area=z=>{const a=el('div','area a-'+z);a.dataset.zone=z;a.dataset.pi=pi;return a};
 const row=z=>{const a=area(z);a.appendChild(el('div','zl',`${ZN[z]} ${p[z].length}`));const r=el('div','cards');
  p[z].forEach(c=>r.appendChild(boardCard(pi,z,c,()=>tapCard(pi,z,c))));a.appendChild(r);return a};
 const pile=(z,label,n,top,onTap)=>{const a=area(z);a.appendChild(el('div','zl',`${label} ${n}`));
  if(top)a.appendChild(boardCard(pi,z,top,onTap));else{const s=el('div','c empty');s.onclick=onTap;a.appendChild(s)}return a};
 const deckTop=p.deckN?(p.deck[0]?{u:p.deck[0].u,k:null,under:[]}:{u:0,k:null,under:[]}):null;
 const deck=pile('deck','山札',p.deckN,deckTop,()=>{if(canOp(pi)&&pi===ME){send({t:'peek'});listZone(pi,'deck')}});
 const top=z=>p[z].length?p[z][p[z].length-1]:null;
 const grave=pile('grave','墓地',p.grave.length,top('grave'),()=>listZone(pi,'grave'));
 const ex=pile('ex','超次元/GR',p.ex.length,top('ex'),()=>listZone(pi,'ex'));
 const parts=[row('battle'),ex,row('shield'),deck,row('mana'),grave,row('hand')];
 if(flip)parts.reverse();
 parts.forEach(x=>w.appendChild(x));
 if(flip)box.append(title,w);else box.append(w,title)}

// ===== ドラッグ移動(指・マウス両対応) =====
let drag=null;
function startDrag(ev,e,pi,z,c,onTap){if(drag||ev.button>0)return;ev.preventDefault();drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,cx:ev.clientX,cy:ev.clientY,e,pi,z,c,onTap,ghost:null,timer:null}}
function areaAt(x,y){const t=document.elementFromPoint(x,y);return t&&{area:t.closest('.area'),card:t.closest('.c[data-u]')}}
function endDrag(){if(!drag)return;if(drag.ghost)drag.ghost.remove();clearInterval(drag.timer);document.querySelectorAll('.area.over').forEach(a=>a.classList.remove('over'));drag=null}
window.addEventListener('pointermove',ev=>{const d=drag;if(!d||ev.pointerId!==d.id)return;d.cx=ev.clientX;d.cy=ev.clientY;
 if(!d.ghost){if(Math.hypot(d.cx-d.x,d.cy-d.y)<8)return;d.ghost=d.e.cloneNode(true);d.ghost.classList.remove('tp','target');d.ghost.classList.add('ghost');document.body.appendChild(d.ghost);
  d.timer=setInterval(()=>{if(d.cy<60)scrollBy(0,-12);else if(d.cy>innerHeight-70)scrollBy(0,12)},30)}
 d.ghost.style.left=d.cx+'px';d.ghost.style.top=d.cy+'px';
 document.querySelectorAll('.area.over').forEach(a=>a.classList.remove('over'));
 const h=areaAt(d.cx,d.cy);if(h&&h.area&&+h.area.dataset.pi===d.pi)h.area.classList.add('over')});
window.addEventListener('pointercancel',endDrag);
window.addEventListener('pointerup',ev=>{const d=drag;if(!d||ev.pointerId!==d.id)return;const moved=!!d.ghost,h=moved&&areaAt(ev.clientX,ev.clientY);endDrag();
 if(!moved){setTimeout(d.onTap,0);return}
 if(h&&h.area&&+h.area.dataset.pi===d.pi)drop(d.pi,d.z,d.c.u,h.area.dataset.zone,h.card?+h.card.dataset.u:null)});
function choose(title,list){modal(b=>{b.appendChild(el('h2',null,title));const r=el('div','row');list.forEach(([t,f])=>{const x=el('button',null,t);x.onclick=()=>{close();f()};r.appendChild(x)});b.appendChild(r)})}
function drop(pi,from,u,to,on){
 const move=extra=>send(Object.assign({t:'move',u,to},extra),pi);
 if(to==='deck'){if(from!=='deck')choose('山札のどこに置く?',[['上に置く',()=>move()],['下に置く',()=>move({bottom:true})]]);return}
 if(to==='battle'&&on&&on!==u){const list=[['重ねる(進化など)',()=>send({t:'stack',u,on},pi)]];if(from!=='battle')list.push(['横に出す',()=>move()]);choose('どう出す?',list);return}
 if(from!==to)move()}
let lastShow=0;
function render(){
 if(!V)return;if(drag)endDrag();$('home').style.display='none';$('game').style.display='block';
 side($('top'),1-ME,true);side($('bottom'),ME,false);
 $('log').innerHTML='';V.log.forEach(t=>$('log').appendChild(el('div',null,t)));$('log').scrollTop=1e6;
 $('bEnd').disabled=V.turn!==ME;$('bSwap').style.display=mode==='solo'?'':'none';
 if(V.show&&V.show.id!==lastShow){lastShow=V.show.id;const s=V.show;if(s.n!==V.p[ME].name&&IMG[s.k])modal(b=>b.append(el('h2',null,s.n+'が見せたカード'),big(IMG[s.k])))}}
$('bDraw').onclick=()=>send({t:'draw'});$('bUntap').onclick=()=>send({t:'untap'});$('bShuf').onclick=()=>send({t:'shuffle'});
$('bEnd').onclick=()=>send({t:'end'});
$('bDeck').onclick=()=>{send({t:'peek'});listZone(ME,'deck')};
$('bSwap').onclick=()=>{ME=1-ME;pendingStack=null;push()};
function quit(){try{conn&&conn.close();peer&&peer.destroy()}catch(e){}conn=peer=S=V=mode=null;ME=0;IMG={};sent=new Set();lastShow=0;pendingStack=null;close();$('game').style.display='none';$('home').style.display='block';$('net').textContent=''}
$('bQuit').onclick=()=>{if(confirm('対戦をやめる?'))quit()};

// ===== 開始・通信 =====
const deckNow=()=>{const d=decks[+$('decks').value];if(!d)alert('先にデッキを保存してください');return d};
const myName=()=>$('name').value.trim()||'プレイヤー';
const roomId=()=>{const c=$('code').value.trim().toLowerCase().replace(/[^a-z0-9]/g,'');if(!c)alert('部屋コードを入れてください');return c&&'dmtable-'+c};
$('solo').onclick=()=>{const d=deckNow();if(!d)return;quit();mode='solo';newGame(['自分',d.cards],['相手側',(decks[+$('decks2').value]||d).cards]);push()};
function netReady(){if(typeof Peer==='undefined'){alert('通信の部品を読み込めませんでした。ネット接続を確認してください');return false}return true}
function lost(){$('net').textContent='接続が切れました';if(V){alert('相手との接続が切れました');quit()}}
$('host').onclick=()=>{const d=deckNow(),id=d&&roomId();if(!id||!netReady())return;quit();mode='host';
 peer=new Peer(id);
 peer.on('open',()=>$('net').textContent='部屋を作りました。相手に部屋コードを伝えて待ってください。');
 peer.on('error',e=>$('net').textContent=e.type==='unavailable-id'?'そのコードは使用中です':'接続エラー: '+e.type);
 peer.on('connection',c=>{if(conn){c.close();return}conn=c;
  c.on('data',m=>{if(!m||typeof m!=='object')return;
   if(m.t==='hello'&&!S&&Array.isArray(m.deck)){let n=String(m.name).slice(0,10);if(n===myName())n=n.slice(0,9)+'2';sent=new Set();newGame([myName(),d.cards],[n,m.deck.slice(0,100)]);push()}
   else if(m.t==='act'&&S&&m.a){act(1,m.a);push()}});
  c.on('close',lost)})};
$('join').onclick=()=>{const d=deckNow(),id=d&&roomId();if(!id||!netReady())return;quit();mode='guest';ME=1;$('net').textContent='接続中…';
 peer=new Peer();
 peer.on('error',e=>$('net').textContent=e.type==='peer-unavailable'?'部屋が見つかりません。相手が先に部屋を作ってください':'接続エラー: '+e.type);
 peer.on('open',()=>{conn=peer.connect(id,{reliable:true});
  conn.on('open',()=>conn.send({t:'hello',name:myName(),deck:d.cards}));
  conn.on('data',m=>{if(m&&m.t==='state'){Object.entries(m.imgs).forEach(([k,v])=>{if(okImg(v)&&!/["\\]/.test(v))IMG[k]=v});V=m.V;render()}});
  conn.on('close',lost)})};

// ===== デッキコード(相手に直接送る。サーバーには保存しない) =====
let codePeer=null,getPeer=null;
const newCode=()=>{const a='abcdefghjkmnpqrstuvwxyz23456789',r=crypto.getRandomValues(new Uint8Array(8));return[...r].map(x=>a[x%a.length]).join('')};
$('makeCode').onclick=()=>{const d=decks[+$('decks').value];if(!d)return alert('先にデッキを保存してください');if(!netReady())return;
 if(codePeer)codePeer.destroy();const code=newCode(),deck=JSON.parse(JSON.stringify(d)),out=$('codeOut');out.textContent='コードを作っています…';
 codePeer=new Peer('dmdeck-'+code);
 codePeer.on('open',()=>out.textContent=`「${deck.name}」のデッキコード: ${code}(このページを開いている間だけ有効)`);
 codePeer.on('error',e=>out.textContent='コードを作れませんでした: '+e.type);
 codePeer.on('connection',c=>c.on('open',()=>c.send({t:'deck',deck})))};
$('getCode').onclick=()=>{const code=$('inCode').value.trim().toLowerCase().replace(/[^a-z0-9]/g,''),out=$('codeOut');if(!code)return alert('デッキコードを入れてください');if(!netReady())return;
 if(getPeer)getPeer.destroy();const p=getPeer=new Peer();let done=false;out.textContent='受け取り中…';
 const fail=()=>{if(!done&&getPeer===p){out.textContent='受け取れませんでした。コードと、相手がページを開いたままかを確認してください';p.destroy()}};
 const timer=setTimeout(fail,30000);
 p.on('error',()=>{clearTimeout(timer);fail()});
 p.on('open',()=>{const c=p.connect('dmdeck-'+code,{reliable:true});c.on('data',async m=>{const d=m&&m.t==='deck'&&cleanDeck(m.deck);if(!d||done)return;done=true;clearTimeout(timer);p.destroy();
  decks.push(d);const ok=await store();fillDecks();$('decks').value=decks.length-1;out.textContent=ok?`「${d.name}」を受け取って保存しました`:`「${d.name}」を受け取りました(端末への保存は失敗)`})})};
