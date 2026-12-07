'use strict';
// バージョン表示(更新するたびに上げる)
$('ver').textContent='ver 1.6(2026-12-05更新・シールドブレイク/ダイレクトアタック)';
// 元の画像の解像度のまま切り抜いて保存する(横は最大600px)
function crop(r){const c=document.createElement('canvas'),w=c.width=Math.max(1,Math.min(600,Math.round(r[2]))),h=c.height=Math.round(w*281/207),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,...r,0,0,w,h);return c}
function cutAll(list){picks=list.map(r=>({img:crop(r).toDataURL('image/jpeg',.95),n:1}));$('counts').style.display='block';drawPicks()}
function isCard(r){const c=crop(r),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0,n=0;for(let i=0;i<d.length;i+=64){n++;if(d[i]+d[i+1]+d[i+2]<690)dark++}return dark/n>.6}
// カードごとに高画質な画像へ差し替える(同じカードはまとめて差し替わる)
const sig=src=>new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=12;const g=c.getContext('2d');g.drawImage(i,0,0,12,12);ok(g.getImageData(0,0,12,12).data)};i.src=src});
async function replaceCard(p,file){const u=URL.createObjectURL(file),i=new Image();
 try{await new Promise((ok,ng)=>{i.onload=ok;i.onerror=ng;i.src=u})}catch(e){return alert('画像を読み込めませんでした')}finally{setTimeout(()=>URL.revokeObjectURL(u),1000)}
 const c=document.createElement('canvas');c.width=Math.min(900,i.width);c.height=Math.round(c.width*i.height/i.width);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);
 const next=c.toDataURL('image/jpeg',.95),base=await sig(p.img);let n=0;
 for(const q of picks){const s=await sig(q.img);let d=0;for(let k=0;k<s.length;k++)d+=Math.abs(s[k]-base[k]);if(d/s.length<6){q.img=next;n++}}
 drawPicks();close();alert(n+'枚を差し替えました。「保存」を押してください')}
const drawBase=drawPicks;
drawPicks=function(){drawBase();[...$('picks').children].forEach((d,k)=>{const p=picks[k];d.querySelector('img').onclick=()=>modal(b=>{b.appendChild(big(p.img));
 const l=el('label','btn','高画質な画像に差し替える'),f=el('input');f.type='file';f.accept='image/*';f.hidden=true;f.onchange=()=>f.files[0]&&replaceCard(p,f.files[0]);l.appendChild(f);b.appendChild(l)})})};
// ===== ver 1.6: ドラッグでドロー、ダブルタップ、シールドブレイク、ダイレクトアタック =====
$('bDraw').style.display='none';
$('game').firstElementChild.textContent='山札→手札へドラッグでドロー。ダブルタップでタップ切替。相手のシールドを押すとブレイク';
// バトルゾーンとマナは、2回続けて押すとタップ/アンタップ
const tapBase=tapCard;let lastTap=null,tapTimer=null;
tapCard=function(pi,z,c){
 if(pendingStack||!canOp(pi)||(z!=='battle'&&z!=='mana'))return tapBase(pi,z,c);
 clearTimeout(tapTimer);
 if(lastTap===c.u){lastTap=null;send({t:'tap',u:c.u},pi);return}
 lastTap=c.u;tapTimer=setTimeout(()=>{lastTap=null;openCard(pi,z,c)},300)};
// 攻撃する側が、割るシールドを選ぶ
const openBase=openCard;
openCard=function(pi,z,c){openBase(pi,z,c);
 if(z!=='shield'||(pi===ME&&mode!=='solo'))return;
 const b=el('button',null,'このシールドをブレイク');b.onclick=()=>{close();send({t:'break',u:c.u},1-pi)};$('mbox').prepend(b)};
const actBase=act;
act=function(pi,a){
 const me=S.p[pi],op=S.p[1-pi],id=Date.now()+Math.random();
 if(a.t==='break'){const i=op.shield.findIndex(c=>c.u===a.u);if(i<0)return;const c=op.shield.splice(i,1)[0];reset(c);op.hand.push(c,...c.under.splice(0));
  S.note={id,to:1-pi,u:c.u,no:i+1};lg(`${me.name}が${op.name}の左から${i+1}番目のシールドをブレイク`);return}
 if(a.t==='direct'){if(op.shield.length)return;S.direct={id,by:me.name};lg(`${me.name}のダイレクトアタック!`);return}
 actBase(pi,a)};
const viewBase=view;
view=function(v){const o=viewBase(v);o.note=S.note||null;o.direct=S.direct||null;return o};
const bDirect=el('button',null,'⚔ ダイレクトアタック');bDirect.style.cssText='display:none;background:#ff6b5e';$('bar').prepend(bDirect);
const attacker=()=>mode==='solo'?V.turn:ME;
bDirect.onclick=()=>{if(confirm('ダイレクトアタックする?'))send({t:'direct'},attacker())};
let seenNote=0,seenDirect=0;
const renderBase=render;
render=function(){renderBase();if(!V)return;
 document.querySelectorAll('.a-shield').forEach(a=>a.querySelectorAll('.c').forEach((c,i)=>c.appendChild(el('span','n',i+1))));
 bDirect.style.display=V.turn===attacker()&&!V.p[1-attacker()].shield.length?'':'none';
 const n=V.note;if(n&&n.id!==seenNote){seenNote=n.id;const c=n.to===ME&&mode!=='solo'&&V.p[ME].hand.find(x=>x.u===n.u);
  if(c&&IMG[c.k])modal(b=>b.append(el('h2',null,`シールド${n.no}番がブレイクされた(手札に加わりました)`),big(IMG[c.k])))}
 const d=V.direct;if(d&&d.id!==seenDirect){seenDirect=d.id;modal(b=>b.appendChild(el('h2',null,`⚔ ${d.by}のダイレクトアタック!`)))}};
// ===== ver 1.7: 遊びやすさ・見やすさの改良 =====
$('ver').textContent='ver 1.9(2026-12-08更新・デッキ一覧と編集/メニュー整理)';
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
:root{--cw:clamp(40px,12.5vw,76px)}
body{background:radial-gradient(ellipse at top,#1b2547,#0c111f 70%) fixed}
.mat{box-shadow:0 2px 10px #0008}
.mat.turn{border-color:#ffd866;box-shadow:0 0 14px #ffd86688}
.area{transition:outline-color .1s}
body.dragging .area{outline:2px dashed #ffd86666;outline-offset:-2px}
body.dragging .area.over{outline:3px solid #ffd866}
.c{box-shadow:0 1px 4px #000a}
.c.tp{opacity:.85}
.a-hand .c{width:calc(var(--cw)*1.15);height:calc(var(--ch)*1.15)}
.a-hand{background:#0d1230}
#turnb{position:sticky;top:0;z-index:4;text-align:center;font-weight:800;padding:5px;border-radius:0 0 10px 10px;background:#303a62;color:#e9e2c8}
#turnb.me{background:#ffd866;color:#191a2a}
#bar{border-top:1px solid #303b68;gap:5px}
#bar button{padding:10px 12px}
#log{max-height:64px}
`}));
const tb=el('div',null,'');tb.id='turnb';$('game').prepend(tb);
// ターン終了で、次の人が自動でアンタップ+ドロー(最初のターンはドローなし)
const actBase2=act;
act=function(pi,a){
 if(a.t!=='end')return actBase2(pi,a);
 actBase2(pi,a);S.n=(S.n||0)+1;const p=S.p[S.turn];
 [...p.battle,...p.mana].forEach(c=>c.tp=0);
 if(p.deck.length){p.hand.push(p.deck.shift());lg(`${p.name}はアンタップしてカードを1枚引いた`)}else lg(`${p.name}の山札がない!`);
 if(mode==='solo')ME=S.turn};
const renderBase2=render;
render=function(){renderBase2();if(!V)return;
 const mine=V.turn===ME||mode==='solo';
 tb.className=mine?'me':'';tb.textContent=mode==='solo'?`${V.p[V.turn].name}のターン`:(V.turn===ME?'あなたのターン':`${V.p[V.turn].name}のターン`);
 [[$('top'),1-ME],[$('bottom'),ME]].forEach(([box,pi])=>{
  const m=box.querySelector('.mat');if(m)m.classList.toggle('turn',V.turn===pi);
  const z=box.querySelector('.a-mana .zl'),mn=V.p[pi].mana;if(z)z.textContent=`マナ ${mn.length}(使える${mn.filter(c=>!c.tp).length})`;
  const bz=box.querySelector('.a-battle .zl');if(bz)bz.textContent=`バトルゾーン ${V.p[pi].battle.length}`})};
const startDrag2=startDrag;
startDrag=function(){startDrag2.apply(null,arguments);if(drag)document.body.classList.add('dragging')};
['pointerup','pointercancel'].forEach(t=>window.addEventListener(t,()=>setTimeout(()=>document.body.classList.remove('dragging'),0)));
$('bEnd').textContent='ターン終了 ▶';
$('game').children[1].textContent='山札→手札でドロー / 手札→マナでチャージ / ダブルタップでタップ / 相手のシールドを押すとブレイク';
const newGameBase=newGame;
newGame=function(){newGameBase.apply(null,arguments);if(mode==='solo')ME=S.turn};
// ===== ver 1.8: 重なったカードの一番上だけ移動 / ターン中の枠を強調 =====
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.mat.turn{border:4px solid #ffd866;background:#2b2710!important;box-shadow:0 0 18px #ffd866aa}
.mat.turn .area{background:#1e1b0a;border-color:#a8902f}
.mat.turn .zl{color:#ffe38a}
.peel{margin:8px 0 2px;padding:6px;border:1px dashed #ffd866;border-radius:8px}
`}));
const actBase3=act;
act=function(pi,a){
 if(a.t!=='peel')return actBase3(pi,a);
 const p=S.p[pi];if(!p||!Object.hasOwn(ZN,a.to))return;
 const f=find(p,a.u);if(!f)return;const[z,i,c]=f;if(!c.under.length)return;
 const nt=c.under[0];nt.under=c.under.slice(1);nt.tp=c.tp;nt.fd=0;c.under=[];p[z][i]=nt;reset(c);
 if(a.to==='deck'){a.bottom?p.deck.push(c):p.deck.unshift(c)}else p[a.to].push(c);
 lg(`${p.name}: 重なった一番上のカードだけ ${ZN[z]} → ${ZN[a.to]}`)};
const openBase3=openCard;
openCard=function(pi,z,c){openBase3(pi,z,c);
 if(!canOp(pi)||!c.under.length||z==='deck')return;
 const box=el('div','peel');box.appendChild(el('div','zl','一番上のカードだけ動かす(下のカードは残る)'));
 const r=el('div','row');
 const add=(t,to,bottom)=>{const x=el('button','s',t);x.onclick=()=>{close();send({t:'peel',u:c.u,to,bottom},pi)};r.appendChild(x)};
 ['hand','mana','grave','shield','battle','ex'].forEach(to=>{if(to!==z)add(ZN[to]+'へ',to)});
 add('山札の上へ','deck');add('山札の下へ','deck',true);
 box.appendChild(r);$('mbox').insertBefore(box,$('mbox').lastElementChild)};
// ===== ver 1.9: デッキ一覧・編集 / メニューの整理 =====
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.tabs{display:flex;gap:6px;margin:8px 0;position:sticky;top:0;z-index:3;background:#101526;padding:4px 0}
.tabs button{flex:1;padding:12px;font-size:16px;background:#303a62;color:#e9e2c8}
.tabs button.on{background:#ffd866;color:#191a2a}
.sec{background:#141a33;border:1px solid #2a345f;border-radius:10px;padding:8px 10px;margin:10px 0}
.sec h3{font-size:13px;color:#ffd866;margin:0 0 4px}
.sec details summary{cursor:pointer;color:#ffd866;font-weight:700;padding:4px 0}
.sec button{padding:10px 14px}
.dk{display:flex;gap:10px;align-items:center;background:#141a33;border:2px solid #2a345f;border-radius:10px;padding:8px;margin:8px 0}
.dk.cur{border-color:#ffd866;background:#2b2710}
.dk img{width:54px;border-radius:5px;flex:none}
.dk .info{flex:1;min-width:0}.dk .nm{font-weight:800;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dk .btns{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.dk .btns button{padding:7px 12px}
.tag{display:inline-block;background:#ffd866;color:#191a2a;border-radius:6px;padding:0 6px;font-size:11px;font-weight:800;margin-left:6px}
.ed .grid{grid-template-columns:repeat(auto-fill,minmax(78px,1fr))}
.ed .pick button{padding:2px 9px}
.ed .sw{font-size:11px;padding:2px 6px;margin-top:2px}
`}));
const p1=$('file').closest('.panel'),p2=$('makeCode').closest('.panel'),note2=p2.nextElementSibling;
const rowOf=id=>$(id).closest('.row'),sec=(t,...rs)=>{const d=el('div','sec');d.appendChild(el('h3',null,t));rs.forEach(r=>d.appendChild(r));return d};
p2.querySelector('h2').remove();
const dlist=el('div','panel');dlist.innerHTML='<h2>保存したデッキ</h2><div id="dkl"></div>';
p1.parentNode.insertBefore(dlist,p1);p1.querySelector('h2').textContent='新しいデッキを追加';
const codeBox=el('details');codeBox.appendChild(el('summary',null,'デッキコードで渡す・受け取る'));['makeCode','inCode','codeOut'].forEach(id=>codeBox.appendChild(rowOf(id)));
const decksRow=rowOf('decks'),delBtn=$('delDeck');delBtn.remove();
const net=$('net');
p2.append(sec('使うデッキ',decksRow),sec('名前',rowOf('name')),sec('ひとりで練習',rowOf('solo')),sec('オンライン対戦(部屋コード)',rowOf('host'),net),(()=>{const d=el('div','sec');d.appendChild(codeBox);return d})());
const tabs=el('div','tabs'),tbtn={};
[['play','対戦する'],['deck','デッキ']].forEach(([k,t])=>{const b=el('button',null,t);b.onclick=()=>showTab(k);tabs.appendChild(b);tbtn[k]=b});
$('home').prepend(tabs);
function showTab(k){tbtn.play.className=k==='play'?'on':'';tbtn.deck.className=k==='deck'?'on':'';
 [p2,note2].forEach(e=>e.style.display=k==='play'?'':'none');[dlist,p1].forEach(e=>e.style.display=k==='deck'?'':'none');renderList()}
function renderList(){const box=$('dkl');if(!box)return;box.innerHTML='';
 if(!decks.length){box.appendChild(el('div','muted','まだデッキがありません。下の「新しいデッキを追加」から画像を読み込んでください。'));return}
 const cur=+$('decks').value;
 decks.forEach((d,i)=>{const t=el('div','dk'+(i===cur?' cur':'')),im=el('img');im.src=d.cards[0].img;
  const info=el('div','info'),nm=el('div','nm',d.name);if(i===cur)nm.appendChild(el('span','tag','使用中'));
  info.append(nm,el('div','muted',`${d.cards.reduce((a,c)=>a+c.n,0)}枚 / ${d.cards.length}種類`));
  const bt=el('div','btns'),mk=(x,f,s)=>{const b=el('button',s?'s':'',x);b.onclick=f;bt.appendChild(b)};
  mk('使う',()=>{$('decks').value=i;showTab('play')});
  mk('編集',()=>openEditor(i,{name:d.name,cards:d.cards.map(c=>({img:c.img,n:c.n}))}),true);
  mk('削除',async()=>{if(confirm(`「${d.name}」を削除する?`)){decks.splice(i,1);await store();fillDecks()}},true);
  info.appendChild(bt);t.append(im,info);box.appendChild(t)})}
const fillBase=fillDecks;
fillDecks=function(){fillBase();renderList()};
function openEditor(i,w){
 modal(b=>{b.classList.add('ed');b.appendChild(el('h2',null,'デッキを編集'));
  const nm=el('input');nm.value=w.name;nm.maxLength=20;nm.style.width='100%';nm.oninput=()=>w.name=nm.value;b.appendChild(nm);
  const tot=el('div','muted');b.appendChild(tot);const g=el('div','grid');b.appendChild(g);
  const draw=()=>{g.innerHTML='';tot.textContent=`合計 ${w.cards.reduce((a,c)=>a+c.n,0)}枚(0枚にすると保存時に外れます)`;
   w.cards.forEach(c=>{const d=el('div','pick'+(c.n?'':' z')),im=el('img');im.src=c.img;im.onclick=()=>{modal(bb=>bb.appendChild(big(c.img)));$('mbox').onclick=null};
    d.appendChild(im);const r=el('div','row'),m=el('button','s','−'),a=el('button','s','＋');
    m.onclick=()=>{c.n=Math.max(0,c.n-1);draw()};a.onclick=()=>{c.n=Math.min(40,c.n+1);draw()};r.append(m,el('b',null,c.n),a);d.appendChild(r);
    const l=el('label','btn s sw','画像差替'),f=el('input');f.type='file';f.accept='image/*';f.hidden=true;
    f.onchange=async()=>{if(!f.files[0])return;const keep=picks;picks=w.cards;try{await replaceCard(c,f.files[0])}finally{picks=keep;if(keep.length)drawPicks()}openEditor(i,w)};
    l.appendChild(f);d.appendChild(l);g.appendChild(d)})};draw();
  const r=el('div','row'),sv=el('button',null,'保存する');
  sv.onclick=async()=>{const cards=w.cards.filter(c=>c.n>0);if(!cards.length)return alert('カードが1枚もありません');
   decks[i]={name:(w.name||'').trim()||'デッキ',cards};const ok=await store();close();fillDecks();if(!ok)alert('端末に保存できませんでした')};
  r.appendChild(sv);b.insertBefore(r,b.children[2])})}
const closeBase=close;
close=function(){closeBase();$('mbox').classList.remove('ed')};
showTab(decks.length?'play':'deck');
setTimeout(()=>{if(decks.length)showTab('play');else showTab('deck')},400);
