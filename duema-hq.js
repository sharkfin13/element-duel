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
const EXN=['通常','超次元','GR','大型'];
drawPicks=function(){drawBase();
 const mainN=picks.filter(c=>!c.ex).reduce((a,c)=>a+c.n,0),exN=picks.filter(c=>c.ex).reduce((a,c)=>a+c.n,0);$('total').textContent=`合計 ${mainN}枚`+(exN?`(+超次元・GR ${exN}枚)`:'');
 [...$('picks').children].forEach((d,k)=>{const p=picks[k];
 const fb=el('button','s sw',EXN[p.ex||0]);fb.style.cssText='font-size:11px;padding:2px 6px;margin-top:2px';fb.onclick=()=>{p.ex=((p.ex||0)+1)%4;drawPicks()};d.appendChild(fb);
 d.querySelector('img').onclick=()=>modal(b=>{b.appendChild(big(p.img));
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
$('ver').textContent='ver 2.1(2026-12-08更新・特殊大型枠/スリーブ)';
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
  const exN=d.cards.filter(c=>c.ex).reduce((a,c)=>a+c.n,0);
  info.append(nm,el('div','muted',`${d.cards.filter(c=>!c.ex).reduce((a,c)=>a+c.n,0)}枚 / ${d.cards.length}種類`+(exN?` / 超次元・GR ${exN}枚`:'')));
  const bt=el('div','btns'),mk=(x,f,s)=>{const b=el('button',s?'s':'',x);b.onclick=f;bt.appendChild(b)};
  mk('使う',()=>{$('decks').value=i;showTab('play')});
  mk('編集',()=>openEditor(i,{name:d.name,sleeve:d.sleeve,cards:d.cards.map(c=>({...c}))}),true);
  mk('削除',async()=>{if(confirm(`「${d.name}」を削除する?`)){decks.splice(i,1);await store();fillDecks()}},true);
  info.appendChild(bt);t.append(im,info);box.appendChild(t)})}
const fillBase=fillDecks;
fillDecks=function(){fillBase();['decks','decks2'].forEach(id=>[...$(id).options].forEach((o,k)=>{const d=decks[k];if(d)o.textContent=`${d.name}(${d.cards.filter(c=>!c.ex).reduce((a,c)=>a+c.n,0)}枚)`}));renderList()};
const CIV=['火','水','自然','光','闇','無色','多色'];
function statsEl(cards){const d=el('div','stats');
 const main=cards.filter(c=>!c.ex&&c.n),exs=cards.filter(c=>c.ex&&c.n),cnt={};main.forEach(c=>{cnt[c.n]=(cnt[c.n]||0)+1});
 const parts=Object.keys(cnt).sort((a,b)=>b-a).map(n=>`${n}枚×${cnt[n]}種`);
 d.appendChild(el('div','muted','積み枚数: '+(parts.join(' / ')||'なし')+(exs.length?` ／ 超次元・GR ${exs.reduce((a,c)=>a+c.n,0)}枚`:'')));
 const chart=(title,keys,get)=>{const v=keys.map(get),mx=Math.max(...v);if(!mx)return;
  const w=el('div','muted',title),bars=el('div','bars');
  keys.forEach((k,i)=>{const c=el('div','bc');c.append(el('span','v',v[i]||''),Object.assign(el('div','bar'),{style:`height:${Math.round(v[i]/mx*48)}px`}),el('span','k',k));bars.appendChild(c)});d.append(w,bars)};
 chart('コスト分布(コストを入れたカードだけ)',[0,1,2,3,4,5,6,7,8,'9+'],k=>main.filter(c=>Number.isInteger(c.co)&&Math.min(c.co,9)===(k==='9+'?9:k)).reduce((a,c)=>a+c.n,0));
 chart('文明別の枚数(文明を入れたカードだけ)',CIV,k=>main.filter(c=>c.cv===k).reduce((a,c)=>a+c.n,0));
 return d}
function openEditor(i,w){
 modal(b=>{b.classList.add('ed');b.appendChild(el('h2',null,'デッキを編集'));
  const nm=el('input');nm.value=w.name;nm.maxLength=20;nm.style.width='100%';nm.oninput=()=>w.name=nm.value;b.appendChild(nm);
  const tot=el('div','muted');b.appendChild(tot);const st=el('div');b.appendChild(st);b.appendChild(sleeveBox(w));const g=el('div','grid');b.appendChild(g);
  const draw=()=>{g.innerHTML='';tot.textContent=`合計 ${w.cards.filter(c=>!c.ex).reduce((a,c)=>a+c.n,0)}枚(0枚にすると保存時に外れます)`;st.innerHTML='';st.appendChild(statsEl(w.cards));
   w.cards.forEach(c=>{const d=el('div','pick'+(c.n?'':' z')),im=el('img');im.src=c.img;im.onclick=()=>{modal(bb=>bb.appendChild(big(c.img)));$('mbox').onclick=null};
    d.appendChild(im);const r=el('div','row'),m=el('button','s','−'),a=el('button','s','＋');
    m.onclick=()=>{c.n=Math.max(0,c.n-1);draw()};a.onclick=()=>{c.n=Math.min(40,c.n+1);draw()};r.append(m,el('b',null,c.n),a);d.appendChild(r);
    const l=el('label','btn s sw','画像差替'),f=el('input');f.type='file';f.accept='image/*';f.hidden=true;
    f.onchange=async()=>{if(!f.files[0])return;const keep=picks;picks=w.cards;try{await replaceCard(c,f.files[0])}finally{picks=keep;if(keep.length)drawPicks()}openEditor(i,w)};
    l.appendChild(f);d.appendChild(l);
    const fb=el('button','s sw',EXN[c.ex||0]);fb.onclick=()=>{c.ex=((c.ex||0)+1)%4;draw()};d.appendChild(fb);
    const sel=(opts,cur,set)=>{const s=el('select');s.style.cssText='width:100%;font-size:11px;padding:1px;margin-top:2px';opts.forEach(([v,t])=>{const o=el('option',null,t);o.value=v;s.appendChild(o)});s.value=cur;s.onchange=()=>{set(s.value);draw()};return s};
    d.appendChild(sel([['','コスト?'],...Array.from({length:14},(_,k)=>[String(k),'コスト'+k])],Number.isInteger(c.co)?String(c.co):'',v=>{if(v==='')delete c.co;else c.co=+v}));
    d.appendChild(sel([['','文明?'],...CIV.map(x=>[x,x])],c.cv||'',v=>{if(v==='')delete c.cv;else c.cv=v}));
    g.appendChild(d)})};draw();
  const r=el('div','row'),sv=el('button',null,'保存する');
  sv.onclick=async()=>{const cards=w.cards.filter(c=>c.n>0);if(!cards.length)return alert('カードが1枚もありません');
   decks[i]={name:(w.name||'').trim()||'デッキ',cards};if(w.sleeve)decks[i].sleeve=w.sleeve;const ok=await store();close();fillDecks();if(!ok)alert('端末に保存できませんでした')};
  r.appendChild(sv);b.insertBefore(r,b.children[2])})}
const closeBase=close;
close=function(){closeBase();$('mbox').classList.remove('ed')};
showTab(decks.length?'play':'deck');
setTimeout(()=>{if(decks.length)showTab('play');else showTab('deck')},400);
// ===== ver 2.0 =====
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.c .ct{position:absolute;left:-3px;top:-3px;min-width:16px;height:16px;border-radius:8px;background:#ff8a3c;color:#191a2a;font-size:11px;font-weight:800;text-align:center;line-height:16px;padding:0 3px;border:1px solid #fff}
.a-gr{margin-top:4px;width:100%;display:flex;flex-direction:column;align-items:center}
.lkgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}
.lkc{text-align:center}.lkc img{width:100%;border-radius:5px;display:block;background:#3b4680;min-height:60px}
.lkc .row{justify-content:center;margin:2px 0}.lkc .row button{padding:2px 12px}
.lkc select{width:100%;font-size:11px;padding:2px}
#netb{display:none;position:sticky;top:30px;z-index:4;text-align:center;font-weight:700;padding:5px;background:#8a2433;color:#fff;border-radius:8px;margin:2px 0}
.stats{margin:4px 0}.bars{display:flex;gap:3px;align-items:flex-end;margin:2px 0 6px}
.bc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0}
.bc .bar{width:100%;background:#ffd866;border-radius:3px 3px 0 0;min-height:1px}.bc .v{font-size:10px;color:#ffd866}.bc .k{font-size:10px;color:#a3acd0}
`}));
// デッキ内のカードは、種類の設定(通常/超次元/GR)に従って配る
const mkBase=mkPlayer;ZN.gr='GRゾーン';ZN.big='大型枠';
const withSl=d=>d.sleeve?d.cards.concat([{sleeve:d.sleeve,n:0}]):d.cards;
mkPlayer=function(name,deck){
 const sl=deck.find(c=>c&&c.sleeve),rest=deck.filter(c=>!(c&&c.sleeve));
 const p=mkBase(name,rest.filter(c=>!c.ex));p.gr=[];p.big=[];p.lookU=[];p.sleeveK=null;p.bigOn=false;
 if(sl&&safeImg(sl.sleeve)&&sl.sleeve.length<700000){const k='k'+(++UID);IMG[k]=sl.sleeve;p.sleeveK=k}
 rest.filter(c=>c.ex).forEach(c=>{if(!okImg(c.img))return;const key='k'+(++UID);IMG[key]=c.img;if(c.ex===3)p.bigOn=true;
  for(let i=0;i<Math.min(40,c.n|0);i++)(c.ex===2?p.gr:c.ex===3?p.big:p.ex).push({u:++UID,k:key,tp:0,fd:0,under:[]})});
 shuffle(p.gr);return p};
function cleanDeck(d){if(!d||!Array.isArray(d.cards))return null;
 const cards=d.cards.slice(0,100).filter(c=>c&&safeImg(c.img)).map(c=>{const o={img:c.img,n:Math.max(1,Math.min(40,c.n|0))};
  if(c.ex===1||c.ex===2||c.ex===3)o.ex=c.ex;if(Number.isInteger(c.co)&&c.co>=0&&c.co<=99)o.co=c.co;if(CIV.includes(c.cv))o.cv=c.cv;return o});
 if(!cards.length)return null;const r={name:String(d.name||'デッキ').slice(0,20),cards};if(safeImg(d.sleeve)&&d.sleeve.length<700000)r.sleeve=d.sleeve;return r}
$('saveDeck').onclick=async()=>{const cards=picks.filter(p=>p.n).map(c=>({...c}));if(!cards.length)return;const t=cards.filter(c=>!c.ex).reduce((a,c)=>a+c.n,0);
 if(t!==40&&!confirm(`通常のカードが${t}枚です(通常は40枚)。このまま保存する?`))return;
 decks.push({name:$('dname').value.trim()||'デッキ'+(decks.length+1),cards});
 const ok=await store();fillDecks();$('decks').value=decks.length-1;renderList();
 alert(ok?'保存しました':'保存容量がいっぱいです。このページを開いている間だけ使えます')};
// ---- 見える情報(対戦中は、自分の山札も上から見ているカード以外は伏せる) ----
const hid=c=>({u:c.u,tp:0,fd:0,under:[],k:null,own:null}),vis=c=>({u:c.u,k:c.k,tp:c.tp,under:c.under.map(x=>x.k)});
let HIST=[];
const viewBase2=view;
view=function(v){const o=viewBase2(v);
 o.canUndo=!!HIST.length&&(mode==='solo'||HIST[HIST.length-1].pi===v);
 o.p.forEach((q,i)=>{const p=S.p[i],me=i===v,lk=(p.lookU||[]).length;q.lookN=lk;q.gr=(p.gr||[]).map(hid);q.grN=q.gr.length;q.big=(p.big||[]).map(vis);q.bigOn=!!p.bigOn;q.sleeve=p.sleeveK||null;
  if(mode!=='solo')q.deck=me?p.deck.map((c,j)=>j<lk?vis(c):hid(c)):[];
  ['battle','mana','ex'].forEach(z=>q[z].forEach((c,j)=>{const s=p[z][j];if(s&&s.ct)c.ct=s.ct}))});
 return o};
// ---- 操作: 元に戻す / 山札を見る・並べ替え / 上から移す / カウンター / GR ----
const actBase4=act,snapOf=()=>JSON.stringify({S,ME});
act=function(pi,a){
 const p=S.p[pi];if(!p)return;
 if(a.t==='undo'){const h=HIST[HIST.length-1];if(!h||(mode!=='solo'&&h.pi!==pi))return;HIST.pop();
  const o=JSON.parse(h.s),keep={show:S.show,note:S.note,direct:S.direct};S=o.S;S.show=keep.show;S.note=keep.note;S.direct=keep.direct;
  if(mode==='solo')ME=o.ME;lg(`↩ ${p.name}が操作を1つ戻した`);return}
 if(a.t==='peek'&&mode!=='solo')return;
 const before=(a.t==='peek'||a.t==='look')?null:snapOf();
 if(a.t==='move'&&a.to==='deck'&&!a.bottom&&(p.lookU||[]).length)p.lookU.push(a.u);
 const f0=a.u?find(p,a.u):null;
 if(a.t==='look'){const n=Math.max(0,Math.min(+a.n||0,p.deck.length));p.lookU=p.deck.slice(0,n).map(c=>c.u);if(n)lg(`${p.name}が山札の上${n}枚を見ています`)}
 else if(a.t==='lord'){const i=p.deck.findIndex(c=>c.u===a.u),j=i+(a.d<0?-1:1),L=(p.lookU||[]).length;
  if(i>=0&&i<L&&j>=0&&j<L){[p.deck[i],p.deck[j]]=[p.deck[j],p.deck[i]];p.lookU=p.deck.slice(0,L).map(c=>c.u)}}
 else if(a.t==='topn'){if(Object.hasOwn(ZN,a.to)&&a.to!=='deck'){const cs=p.deck.splice(0,Math.max(1,Math.min(10,a.n|0)));
  cs.forEach(c=>{reset(c);p[a.to].push(c,...c.under.splice(0))});if(cs.length)lg(`${p.name}が山札の上${cs.length}枚を${ZN[a.to]}へ`)}}
 else if(a.t==='cnt'){const f=find(p,a.u);if(f&&['battle','mana','ex','grave'].includes(f[0]))f[2].ct=Math.max(0,Math.min(99,(f[2].ct||0)+(a.d<0?-1:1)))}
 else if(a.t==='grshuf'){shuffle(p.gr);lg(`${p.name}がGRゾーンをシャッフル`)}
 else{if(a.t==='shuffle')p.lookU=[];actBase4(pi,a)}
 S.p.forEach(q=>{const u=new Set(q.lookU||[]),n=[];for(const c of q.deck){if(u.has(c.u))n.push(c.u);else break}q.lookU=n});
 if(f0&&a.t!=='cnt'){const f1=find(p,a.u);if(f1&&f1[0]!==f0[0])f0[2].ct=0}
 if(before&&snapOf()!==before){HIST.push({s:before,pi});if(HIST.length>40)HIST.shift()}};
const ngB=newGame;newGame=function(){ngB.apply(null,arguments);HIST=[]};
// ---- 画面 ----
const modalB=modal;modal=function(f){$('mbox').classList.remove('lk');modalB(f)};
let lkPi=null,lkSel=null;
const closeB2=close;
close=function(){const lk=$('mbox').classList.contains('lk'),q=lkPi;closeB2();$('mbox').classList.remove('lk');if(lk&&V&&q!=null){lkPi=null;send({t:'look',n:0},q)}};
function lookMenu(pi){
 lkPi=pi;const p=V.p[pi],n=p.lookN||0,cards=p.deck.slice(0,n),sc=$('mbox').scrollTop,sd=a=>send(a,pi);
 modalB(b=>{
  b.appendChild(el('h2',null,`山札 残り${p.deckN}枚`));
  if(n){b.appendChild(el('div','zl',`上から${n}枚を見ています(左が一番上)。タップで拡大`));
   const sel=cards.find(c=>c.u===lkSel);if(sel&&IMG[sel.k]){const bi=big(IMG[sel.k]);bi.onclick=()=>{lkSel=null;lookMenu(pi)};b.appendChild(bi)}
   const g=el('div','lkgrid');
   cards.forEach((c,i)=>{const d=el('div','lkc'),im=el('img');if(c.k&&IMG[c.k])im.src=IMG[c.k];im.onclick=()=>{lkSel=lkSel===c.u?null:c.u;lookMenu(pi)};d.appendChild(im);
    const r=el('div','row'),L=el('button','s','◀'),R=el('button','s','▶');L.disabled=i===0;R.disabled=i===n-1;
    L.onclick=()=>sd({t:'lord',u:c.u,d:-1});R.onclick=()=>sd({t:'lord',u:c.u,d:1});r.append(L,R);d.appendChild(r);
    const s=el('select');[['','移す先…'],['hand','手札へ'],['mana','マナへ'],['grave','墓地へ'],['battle','バトルゾーンへ'],['shield','シールドへ'],['ex','超次元へ'],['top','山札の上へ'],['bottom','山札の下へ']].forEach(([v,t])=>{const o=el('option',null,t);o.value=v;s.appendChild(o)});
    s.onchange=()=>{const v=s.value;if(!v)return;sd(v==='top'?{t:'move',u:c.u,to:'deck'}:v==='bottom'?{t:'move',u:c.u,to:'deck',bottom:true}:{t:'move',u:c.u,to:v})};d.appendChild(s);g.appendChild(d)});
   b.appendChild(g)}
  b.appendChild(el('div','zl','山札の上から見る'));
  const r1=el('div','row');[1,2,3,4,5,7,10].forEach(k=>{if(k>p.deckN)return;const x=el('button',k===n?'':'s',k+'枚');x.onclick=()=>sd({t:'look',n:k});r1.appendChild(x)});
  if(mode==='solo'){const x=el('button','s','全部');x.onclick=()=>sd({t:'look',n:p.deckN});r1.appendChild(x)}
  b.appendChild(r1);
  b.appendChild(el('div','zl','見ずにそのまま移す(上から)'));
  const r2=el('div','row'),ns=el('select');for(let k=1;k<=10;k++){const o=el('option',null,k+'枚');o.value=k;ns.appendChild(o)}r2.appendChild(ns);
  [['hand','手札へ'],['mana','マナへ'],['grave','墓地へ']].forEach(([to,t])=>{const x=el('button','s',t);x.onclick=()=>sd({t:'topn',n:+ns.value,to});r2.appendChild(x)});
  b.appendChild(r2);
  const r3=el('div','row'),sh=el('button','s','山札をシャッフル');sh.onclick=()=>sd({t:'shuffle'});r3.appendChild(sh);b.appendChild(r3);
  if(mode!=='solo')b.appendChild(el('div','muted','対戦中は、山札の中身は上から見たカード以外は見えません。見ている間は、相手のログに「山札の上N枚を見ています」と出ます。'))});
 $('mbox').classList.add('lk');$('mbox').scrollTop=sc}
const listB=listZone;
listZone=function(pi,z){if(z==='deck'){if(canOp(pi))lookMenu(pi);return}listB(pi,z)};
function grMenu(pi,top){if(!canOp(pi))return;modal(b=>{b.appendChild(el('h2',null,`GRゾーン ${V.p[pi].grN}枚`));const r=el('div','row');
 const bt=(t,f,s)=>{const x=el('button',s?'s':'',t);x.onclick=()=>{close();f()};r.appendChild(x)};
 bt('GR召喚(上から1枚をバトルゾーンへ)',()=>send({t:'move',u:top.u,to:'battle'},pi));bt('GRをシャッフル',()=>send({t:'grshuf'},pi),true);b.appendChild(r)})}
const sideB=side;
side=function(box,pi,flip){sideB(box,pi,flip);const p=V.p[pi];
 if(p.grN){const ex=box.querySelector('.a-ex');if(ex){const a=el('div','area a-gr');a.dataset.zone='gr';a.dataset.pi=pi;a.appendChild(el('div','zl','GR '+p.grN));
  const top=p.gr[0];a.appendChild(boardCard(pi,'gr',top,()=>grMenu(pi,top)));ex.appendChild(a)}}};
// カード詳細: カウンター、GRゾーンへ
const openBase4=openCard;
openCard=function(pi,z,c){openBase4(pi,z,c);if(!canOp(pi))return;const mb=$('mbox'),end=mb.lastElementChild;
 if(['battle','mana','ex','grave'].includes(z)){let n=c.ct||0;const box=el('div','peel');box.appendChild(el('div','zl','カウンター(カードに載せる印)'));
  const r=el('div','row'),m=el('button','s','−'),pl=el('button','s','＋'),bb=el('b',null,n);
  m.onclick=()=>{if(n>0){n--;bb.textContent=n;send({t:'cnt',u:c.u,d:-1},pi)}};pl.onclick=()=>{n++;bb.textContent=n;send({t:'cnt',u:c.u,d:1},pi)};
  r.append(m,bb,pl);box.appendChild(r);mb.insertBefore(box,end)}
 if(z==='battle'){const r=el('div','row'),x=el('button','s','GRゾーンの一番下へ');x.onclick=()=>{close();send({t:'move',u:c.u,to:'gr'},pi)};r.appendChild(x);mb.insertBefore(r,end)}};
const bUndo=el('button','s','↩ 戻す');$('bar').insertBefore(bUndo,$('bUntap'));bUndo.onclick=()=>send({t:'undo'});
const netb=el('div',null,'');netb.id='netb';tb.after(netb);
const renderB4=render;
render=function(){renderB4();if(!V)return;
 const m={};V.p.forEach(p=>['battle','mana','ex'].forEach(z=>p[z].forEach(c=>{if(c.ct)m[c.u]=c.ct})));
 document.querySelectorAll('.c[data-u]').forEach(e=>{const n=m[e.dataset.u];if(n)e.appendChild(el('span','ct',n))});
 bUndo.disabled=!V.canUndo;
 if($('modal').style.display==='flex'&&$('mbox').classList.contains('lk')&&lkPi!=null)lookMenu(lkPi)};
// ---- 保存と再開 / つなぎ直し ----
const kv={async put(k,v){try{const d=await db;await new Promise((ok,ng)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=ok;t.onerror=t.onabort=()=>ng(t.error)});return true}catch(e){return false}},
 async get(k){try{const d=await db;return await new Promise(ok=>{const r=d.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)})}catch(e){return null}},
 async del(k){try{const d=await db;await new Promise(ok=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=ok;t.onerror=t.onabort=ok})}catch(e){}}};
let owned=false,saveT=null,imgN=-1,room=null,gid=null,gcards=null,gtimer=null,gtries=0;
async function saveGame(){if(!S||!(mode==='solo'||mode==='host'))return;owned=true;const n=Object.keys(IMG).length;
 if(n!==imgN){if(await kv.put('gameimg',IMG))imgN=n}
 kv.put('game',{mode,S,ME,room,at:Date.now()})}
const pushB=push;
push=function(){pushB();if(mode==='solo'||mode==='host'){clearTimeout(saveT);saveT=setTimeout(saveGame,700)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(saveT);saveGame()}});
const quitB=quit;
quit=function(){clearTimeout(gtimer);clearTimeout(saveT);quitB();HIST=[];lkPi=null;lkSel=null;room=null;gid=null;imgN=-1;netb.style.display='none';resBox.style.display='none';if(owned){owned=false;kv.del('game');kv.del('gameimg')}};
function netStat(){if(mode==='host'&&S){const ok=conn&&conn.open;netb.textContent='⚠ 相手の接続が切れています。相手が同じ部屋コードで入り直すと、続きから遊べます';netb.style.display=ok?'none':'block'}}
const resBox=el('div','sec');resBox.style.display='none';p2.insertBefore(resBox,p2.firstChild);
function showResume(g){resBox.innerHTML='';resBox.appendChild(el('h3',null,'前回の対戦の続き'));const d=new Date(g.at);
 resBox.appendChild(el('div','muted',`${g.mode==='solo'?'ひとりで練習':'オンライン(部屋コード '+String(g.room).replace('dmtable-','')+')'} / ${g.S.p[0].name} vs ${g.S.p[1].name} / ${d.getMonth()+1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`));
 const r=el('div','row'),a=el('button',null,'続きから再開'),b=el('button','s','破棄');
 a.onclick=resumeGame;b.onclick=()=>{kv.del('game');kv.del('gameimg');resBox.style.display='none'};r.append(a,b);resBox.appendChild(r);resBox.style.display=''}
async function resumeGame(){const g=await kv.get('game'),im=await kv.get('gameimg');if(!g||!g.S||!im)return alert('保存された対戦が見つかりません');
 if(g.mode==='host'&&!netReady())return;
 if(g.mode==='solo'){quit();mode='solo';S=g.S;IMG=im;ME=g.ME||0;owned=true;push();return}
 hostStart(g.room,null,{S:g.S,IMG:im});owned=true}
kv.get('game').then(g=>{if(g&&g.S&&!S)showResume(g)});
function hostStart(id,cards,saved){
 quit();mode='host';room=id;let tries=0;
 if(saved){S=saved.S;IMG=saved.IMG;ME=0}
 const make=()=>{const p=peer=new Peer(id);
  p.on('open',()=>{$('net').textContent=S?'部屋を作り直しました。相手が同じ部屋コードで入り直すと、続きから遊べます':'部屋を作りました。相手に部屋コードを伝えて待ってください。';if(S){push();netStat()}});
  p.on('disconnected',()=>{try{p.reconnect()}catch(e){}});
  p.on('error',e=>{if(peer!==p)return;
   if(e.type==='unavailable-id'){if(saved&&tries++<20){$('net').textContent='部屋を作り直しています…';try{p.destroy()}catch(x){}setTimeout(()=>{if(mode==='host')make()},3000);return}$('net').textContent='そのコードは使用中です';return}
   $('net').textContent='接続エラー: '+e.type});
  p.on('connection',c=>{if(conn&&conn.open&&!S){c.close();return}
   const old=conn;conn=c;try{old&&old!==c&&old.close()}catch(e){}
   c.on('data',m=>{if(!m||typeof m!=='object'||conn!==c)return;
    if(m.t==='hello'&&Array.isArray(m.deck)){
     if(!S){let n=String(m.name).slice(0,10);if(n===myName())n=n.slice(0,9)+'2';sent=new Set();newGame([myName(),cards],[n,m.deck.slice(0,100)])}else sent=new Set();
     netStat();push()}
    else if(m.t==='act'&&S&&m.a){act(1,m.a);push()}});
   c.on('close',()=>{if(conn===c){conn=null;netStat()}});c.on('error',()=>{})})};
 make()}
$('host').onclick=()=>{const d=deckNow(),id=d&&roomId();if(!id||!netReady())return;hostStart(id,d.cards,null)};
function guestStart(id,cards){quit();mode='guest';ME=1;gid=id;gcards=cards;gtries=0;$('net').textContent='接続中…';makeGuest()}
function makeGuest(){try{peer&&peer.destroy()}catch(e){}
 const p=peer=new Peer();
 p.on('error',e=>{if(peer!==p)return;if(V){retryGuest();return}$('net').textContent=e.type==='peer-unavailable'?'部屋が見つかりません。相手が先に部屋を作ってください':'接続エラー: '+e.type});
 p.on('disconnected',()=>{if(peer===p&&!p.destroyed){try{p.reconnect()}catch(e){}}});
 p.on('open',()=>dialGuest())}
function dialGuest(){const c=conn=peer.connect(gid,{reliable:true});
 c.on('open',()=>{gtries=0;c.send({t:'hello',name:myName(),deck:gcards})});
 c.on('data',m=>{if(m&&m.t==='state'){Object.entries(m.imgs).forEach(([k,v])=>{if(okImg(v)&&!/["\\]/.test(v))IMG[k]=v});V=m.V;netb.style.display='none';render()}});
 c.on('close',()=>{if(conn!==c)return;conn=null;if(V)retryGuest();else $('net').textContent='接続が切れました'});c.on('error',()=>{})}
function retryGuest(){if(mode!=='guest')return;clearTimeout(gtimer);netb.style.display='block';
 if(++gtries>80){netb.textContent='再接続できませんでした。「やめる」を押して、もう一度部屋に入ってください';return}
 netb.textContent='⚠ 接続が切れました。再接続しています…';
 gtimer=setTimeout(()=>{if(mode!=='guest')return;if(peer&&!peer.destroyed&&!peer.disconnected)dialGuest();else makeGuest()},3000)}
$('join').onclick=()=>{const d=deckNow(),id=d&&roomId();if(!id||!netReady())return;guestStart(id,d.cards)};
// ===== ver 2.1: 特殊大型枠 / スリーブ =====
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.a-big{grid-column:1/-1}.a-big .cards{min-height:calc(var(--ch)*2.4)}
.a-big .c{width:calc(var(--cw)*2.4);height:calc(var(--ch)*2.4)}
.slb{margin:6px 0;padding:6px;border:1px dashed #ffd866;border-radius:8px}
.slb .pv{width:52px;height:auto;aspect-ratio:207/281;border-radius:5px;background:#3b4680 center/cover;border:1px solid #8590c8;flex:none}
.slb .smp{padding:2px;background:#303a62;border-radius:6px}.slb .smp img{width:44px;display:block;border-radius:4px}
`}));
const kiB=keysIn;keysIn=function(v){const s=kiB(v);v.p.forEach(p=>{if(p.sleeve)s.add(p.sleeve)});return s};
const sideB2=side;
side=function(box,pi,flip){sideB2(box,pi,flip);const p=V.p[pi];if(!p.bigOn)return;
 const bt=box.querySelector('.a-battle');if(!bt)return;
 const a=el('div','area a-big');a.dataset.zone='big';a.dataset.pi=pi;a.appendChild(el('div','zl','大型枠 '+p.big.length));
 const r=el('div','cards');p.big.forEach(c=>r.appendChild(boardCard(pi,'big',c,()=>tapCard(pi,'big',c))));a.appendChild(r);flip?bt.before(a):bt.after(a)};
const openBase5=openCard;
openCard=function(pi,z,c){openBase5(pi,z,c);if(!canOp(pi)||z==='big'||!V.p[pi].bigOn)return;
 const mb=$('mbox'),r=el('div','row'),x=el('button','s','大型枠へ');x.onclick=()=>{close();send({t:'move',u:c.u,to:'big'},pi)};r.appendChild(x);mb.insertBefore(r,mb.lastElementChild)};
const renderB5=render;
render=function(){renderB5();if(!V)return;
 [[$('top'),1-ME],[$('bottom'),ME]].forEach(([box,pi])=>{const k=V.p[pi].sleeve,src=k&&IMG[k];if(!src)return;
  box.querySelectorAll('.c.back').forEach(e=>{e.style.backgroundImage=`url("${src}")`;e.style.backgroundSize='cover';e.style.backgroundPosition='center'})})};
$('solo').onclick=()=>{const d=deckNow();if(!d)return;const d2=decks[+$('decks2').value]||d;quit();mode='solo';newGame(['自分',withSl(d)],['相手側',withSl(d2)]);push()};
$('host').onclick=()=>{const d=deckNow(),id=d&&roomId();if(!id||!netReady())return;hostStart(id,withSl(d),null)};
$('join').onclick=()=>{const d=deckNow(),id=d&&roomId();if(!id||!netReady())return;guestStart(id,withSl(d))};
// スリーブのサンプル(その場で描くので、画像ファイルは不要)
const smpCache={};
function sleeveSample(n){if(smpCache[n])return smpCache[n];
 const W=414,H=562,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 let sd=n*7919+11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const frame=col=>{g.strokeStyle=col;g.lineWidth=10;g.strokeRect(14,14,W-28,H-28);g.lineWidth=3;g.strokeRect(32,32,W-64,H-64)};
 const grad=(a,b,vert)=>{const q=vert?g.createLinearGradient(0,0,0,H):g.createLinearGradient(0,0,W,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)};
 if(n===0){grad('#16275a','#070c20');g.strokeStyle='#d9b24a44';g.lineWidth=2;
  for(let i=-H;i<W+H;i+=46){g.beginPath();g.moveTo(i,0);g.lineTo(i+H,H);g.moveTo(i+H,0);g.lineTo(i,H);g.stroke()}
  frame('#e0b84f');g.save();g.translate(W/2,H/2);g.rotate(Math.PI/4);g.fillStyle='#0b1230';g.strokeStyle='#e0b84f';g.lineWidth=8;g.fillRect(-92,-92,184,184);g.strokeRect(-92,-92,184,184);g.restore();
  g.fillStyle='#e0b84f';g.beginPath();g.arc(W/2,H/2,36,0,7);g.fill();g.fillStyle='#0b1230';g.beginPath();g.arc(W/2,H/2,16,0,7);g.fill()}
 else if(n===1){grad('#240404','#9c1d0c',true);
  for(let i=0;i<46;i++){const x=rnd()*W,h=120+rnd()*300,w=26+rnd()*54;g.fillStyle=`rgba(255,${90+rnd()*150|0},20,.3)`;
   g.beginPath();g.moveTo(x-w,H);g.quadraticCurveTo(x-w*.2,H-h*.5,x,H-h);g.quadraticCurveTo(x+w*.2,H-h*.5,x+w,H);g.fill()}
  frame('#ffb347');g.fillStyle='#240404';g.strokeStyle='#ffb347';g.lineWidth=6;g.beginPath();g.arc(W/2,H/2,70,0,7);g.fill();g.stroke();
  g.fillStyle='#ff6a1a';g.beginPath();g.moveTo(W/2,H/2-50);g.quadraticCurveTo(W/2+46,H/2+10,W/2,H/2+48);g.quadraticCurveTo(W/2-46,H/2+10,W/2,H/2-50);g.fill()}
 else if(n===2){grad('#0b2f19','#2f7d3a');
  for(let i=0;i<90;i++){g.save();g.translate(rnd()*W,rnd()*H);g.rotate(rnd()*6.28);g.fillStyle=`rgba(${90+rnd()*80|0},${170+rnd()*70|0},${70+rnd()*60|0},.3)`;
   g.beginPath();g.ellipse(0,0,8+rnd()*12,26+rnd()*34,0,0,7);g.fill();g.restore()}
  frame('#d6f0a0');g.fillStyle='#0b2f19';g.strokeStyle='#d6f0a0';g.lineWidth=6;g.beginPath();g.arc(W/2,H/2,70,0,7);g.fill();g.stroke();
  g.fillStyle='#8fd16a';for(let k=0;k<5;k++){g.save();g.translate(W/2,H/2);g.rotate(k*1.2566);g.beginPath();g.ellipse(0,-30,14,32,0,0,7);g.fill();g.restore()}}
 else{const q=g.createRadialGradient(W/2,H/2,20,W/2,H/2,H*.75);q.addColorStop(0,'#3a1a78');q.addColorStop(1,'#05020f');g.fillStyle=q;g.fillRect(0,0,W,H);
  for(let i=0;i<150;i++){g.fillStyle=`rgba(255,240,${180+rnd()*70|0},${.25+rnd()*.6})`;g.beginPath();g.arc(rnd()*W,rnd()*H,.6+rnd()*2.2,0,7);g.fill()}
  frame('#b79cff');g.strokeStyle='#b79cff';g.lineWidth=5;g.beginPath();g.ellipse(W/2,H/2,110,34,-.4,0,7);g.stroke();
  g.fillStyle='#8a63e0';g.beginPath();g.arc(W/2,H/2,52,0,7);g.fill();g.strokeStyle='#b79cff';g.beginPath();g.ellipse(W/2,H/2,110,34,-.4,3.5,6.2);g.stroke()}
 return smpCache[n]=c.toDataURL('image/jpeg',.9)}
// デッキ編集に付けるスリーブの設定
function sleeveBox(w){const box=el('div','slb');
 const draw=()=>{box.innerHTML='';box.appendChild(el('div','zl','スリーブ(カードの裏面)'));
  const r=el('div','row'),pv=el('div','pv');if(w.sleeve)pv.style.backgroundImage=`url("${w.sleeve}")`;else pv.className='pv c back';r.appendChild(pv);
  const l=el('label','btn s','好きな画像を選ぶ'),f=el('input');f.type='file';f.accept='image/*';f.hidden=true;
  f.onchange=()=>{const file=f.files[0];if(!file)return;const u=URL.createObjectURL(file),im=new Image();
   im.onload=()=>{const c=document.createElement('canvas');c.width=414;c.height=562;const g=c.getContext('2d'),k=Math.max(414/im.width,562/im.height),dw=im.width*k,dh=im.height*k;
    g.drawImage(im,(414-dw)/2,(562-dh)/2,dw,dh);w.sleeve=c.toDataURL('image/jpeg',.9);URL.revokeObjectURL(u);draw()};
   im.onerror=()=>{URL.revokeObjectURL(u);alert('画像を読み込めませんでした')};im.src=u};
  l.appendChild(f);r.appendChild(l);
  if(w.sleeve){const x=el('button','s','標準に戻す');x.onclick=()=>{delete w.sleeve;draw()};r.appendChild(x)}
  box.appendChild(r);
  box.appendChild(el('div','zl','サンプル'));const sr=el('div','row');
  for(let n=0;n<4;n++){const b=el('button','smp'),im=el('img');im.src=sleeveSample(n);b.appendChild(im);b.onclick=()=>{w.sleeve=sleeveSample(n);draw()};sr.appendChild(b)}
  box.appendChild(sr)};
 draw();return box}
