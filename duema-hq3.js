'use strict';
// ===== ver 2.5: Sトリガー / チャージ印 / 文明別マナ / ログ保存 / 観戦 =====
$('ver').textContent='ver 2.6(2026-12-08更新・ターン終了の自動アンタップ/ドローを廃止)';
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`
.mcv{font-size:10px;text-align:center;line-height:1.35;margin-top:2px}.mcv b{font-weight:800}
.mcv .cg{color:#8fe3a0}.mcv .ncg{color:#a3acd0}
.c.chg{box-shadow:0 0 0 2px #5cc8ff}
body.spec #bar button:not(#bQuit):not(#bLog){display:none!important}
#logt{width:100%;height:50vh;background:#111732;color:#e9e2c8;border:1px solid #414d80;border-radius:6px;font:12px/1.5 system-ui,sans-serif;padding:6px}
`}));
const CIVCOL={火:'#ff7a5c',水:'#5cc8ff',自然:'#6fdc7a',光:'#ffe27a',闇:'#b48cff',無色:'#c4c4c4',多色:'#ffa6e0'};

// ---- 全ログ(ホスト側で全部持ち、画面を見る側は流れてきた分をためる) ----
const lgB9=lg;
lg=function(t){lgB9(t);if(S){const f=S.full||(S.full=[]);if(f.length<5000)f.push(t)}};

// ---- カードに文明を持たせる(デッキエディタで入れた文明) ----
const mkB9=mkPlayer;
mkPlayer=function(name,deck){const p=mkB9(name,deck);
 const m={};(deck||[]).forEach(c=>{if(c&&c.img&&CIV.includes(c.cv))m[c.img]=c.cv});
 if(Object.keys(m).length)['deck','shield','hand'].forEach(z=>p[z].forEach(c=>{const v=m[IMG[c.k]];if(v)c.cv=v}));
 p.chg=0;return p};

// ---- 操作: Sトリガー / 使わない / チャージ記録 ----
const actB9=act;
act=function(pi,a){const p=S.p[pi];if(!p)return;
 if(a.t==='ack'){const f=find(p,a.u);if(!f||f[0]!=='hand'||!f[2].brk)return;
  S.p.forEach(q=>q.hand.forEach(c=>{delete c.brk}));lg(`${p.name}はS・トリガーを使わなかった`);return}
 if(a.t==='strig'){const f=find(p,a.u);if(!f||f[0]!=='hand'||!f[2].brk||!['battle','grave'].includes(a.to))return;
  const c=f[2];if(c.k)S.show={k:c.k,n:p.name,id:(S.show?S.show.id:0)+1};
  lg(`⚡ ${p.name}がS・トリガー発動!`);actB9(pi,{t:'move',u:a.u,to:a.to});return}
 const f=a.t==='move'&&a.to==='mana'&&a.u?find(p,a.u):null,ch=!!(f&&f[0]==='hand'&&pi===S.turn);
 const np=a.t==='end'?S.p[1-S.turn]:null,keep=np?{tp:[...np.battle,...np.mana].map(c=>[c,c.tp]),h:np.hand.length,dk:np.deck.length,lk:(np.lookU||[]).slice()}:null;
 actB9(pi,a);
 if(keep){keep.tp.forEach(([c,t])=>{c.tp=t});
  if(np.hand.length>keep.h&&keep.dk){np.deck.unshift(np.hand.pop());np.lookU=keep.lk}
  [S.log,S.full].forEach(L=>{if(L&&L.length&&/アンタップして|山札がない/.test(L[L.length-1]))L.pop()})}
 if(a.t==='end'){S.p.forEach(q=>{q.chg=0;q.mana.forEach(c=>{delete c.chg})})}
 else if(ch){const g=find(p,a.u);if(g&&g[0]==='mana'){g[2].chg=1;p.chg=(p.chg||0)+1}}};

// ---- 見える情報 ----
const viewB9=view;
view=function(v){const o=viewB9(v);o.tn=(S.n||0)+1;const f=S.full||[];o.lg0=f.length;o.lgL=f.slice(-15);
 o.p.forEach((q,i)=>{const p=S.p[i];q.chg=p.chg||0;q.mana.forEach((c,j)=>{const s=p.mana[j];if(s){if(s.cv)c.cv=s.cv;if(s.chg)c.chg=1}})});return o};

// ---- ブレイクされたカードのメニュー(Sトリガー) ----
const openB9=openCard;
openCard=function(pi,z,c){openB9(pi,z,c);
 if(z!=='hand'||!c.brk||!canOp(pi)||mode==='spec')return;
 const bx=el('div','peel');bx.appendChild(el('div','zl','⚡ ブレイクされたカード'));const r=el('div','row');
 const add=(t,a,s)=>{const x=el('button',s?'s':'',t);x.onclick=()=>{close();send(Object.assign({u:c.u},a),pi)};r.appendChild(x)};
 add('⚡ S・トリガー: バトルゾーンへ出す',{t:'strig',to:'battle'});
 add('⚡ S・トリガー: 唱える(墓地へ)',{t:'strig',to:'grave'});
 add('使わない(枠を消す)',{t:'ack'},1);
 bx.appendChild(r);$('mbox').prepend(bx)};

// ---- 画面 ----
let CL=[];
const renderB9=render;
render=function(){renderB9();if(!V)return;
 if(V.lg0!=null){const n=V.lg0,L=V.lgL||[];CL.length=Math.min(CL.length,n);for(let i=0;i<L.length;i++)CL[n-L.length+i]=L[i]}
 document.body.classList.toggle('spec',mode==='spec');
 const tb=$('turnb');if(tb){if(mode==='spec')tb.textContent=`👁 観戦中: ${V.p[V.turn].name}のターン`;
  tb.textContent+=` (ターン${V.tn||1})`}
 [[$('top'),1-ME],[$('bottom'),ME]].forEach(([box,pi])=>{const q=V.p[pi];
  box.querySelectorAll('.mcv').forEach(x=>x.remove());
  const z=box.querySelector('.a-mana .zl');if(!z)return;const d=el('div','mcv');
  const cnt={};let none=0;q.mana.forEach(c=>{if(c.tp)return;if(c.cv&&CIVCOL[c.cv])cnt[c.cv]=(cnt[c.cv]||0)+1;else none++});
  const ks=Object.keys(cnt);
  if(ks.length){ks.forEach(k=>{const b=el('b',null,k+cnt[k]);b.style.color=CIVCOL[k];d.append(b,' ')});if(none)d.append(`文明なし${none}`)}
  if(V.turn===pi){const s=el('div',q.chg?'cg':'ncg',q.chg?'✓ チャージ済み':'チャージ未');d.appendChild(s)}
  if(d.childNodes.length)z.after(d)});
 const m=new Set();V.p.forEach(p=>p.mana.forEach(c=>{if(c.chg)m.add(String(c.u))}));
 document.querySelectorAll('.c[data-u]').forEach(e=>{if(m.has(e.dataset.u))e.classList.add('chg')})};

// ---- ログを保存 ----
const bLog=el('button','s','ログ');bLog.id='bLog';$('bQuit').before(bLog);
function logText(){const d=new Date(),pad=n=>String(n).padStart(2,'0');
 const head=`デュエマ対戦台 対戦ログ\n日時: ${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}\n${V?V.p[0].name+' vs '+V.p[1].name:''}\n----------------\n`;
 return head+CL.map(t=>t==null?'(取得できなかった部分)':t).join('\n')+'\n'}
bLog.onclick=()=>{if(!V)return;modal(b=>{b.appendChild(el('h2',null,'対戦ログ'));const t=el('textarea');t.id='logt';t.readOnly=true;t.value=logText();b.appendChild(t);
 const r=el('div','row'),dl=el('button',null,'ファイルに保存'),cp=el('button','s','コピー');
 dl.onclick=()=>{const u=URL.createObjectURL(new Blob([t.value],{type:'text/plain;charset=utf-8'})),a=el('a');const d=new Date(),pad=n=>String(n).padStart(2,'0');
  a.href=u;a.download=`duema-log-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.txt`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
 cp.onclick=async()=>{try{await navigator.clipboard.writeText(t.value)}catch(e){t.select();try{document.execCommand('copy')}catch(x){}}cp.textContent='コピーしました'};
 r.append(dl,cp);b.appendChild(r)})};

// ---- 観戦(見るだけで参加。両方の手札と山札は見えない) ----
let SPECS=[];
function addSpec(c){if(SPECS.filter(x=>x.open).length>=6){c.on('open',()=>{try{c.close()}catch(e){}});return}
 c._sent=new Set();SPECS.push(c);
 c.on('open',()=>sendSpec(c));c.on('close',()=>{SPECS=SPECS.filter(x=>x!==c)});c.on('error',()=>{});c.on('data',()=>{})}
function sendSpec(c){if(!S||!c.open)return;const g=view(2),imgs={};
 keysIn(g).forEach(k=>{if(!c._sent.has(k)&&IMG[k]){imgs[k]=IMG[k];c._sent.add(k)}});
 try{c.send({t:'state',V:g,imgs})}catch(e){}}
if(typeof Peer!=='undefined'){const PeerB9=Peer;
 window.Peer=class extends PeerB9{on(ev,fn){if(ev==='connection')return super.on(ev,c=>{if(c&&c.metadata&&c.metadata.spec)addSpec(c);else fn(c)});return super.on(ev,fn)}}}
const pushB9=push;
push=function(){pushB9();if(mode==='host')SPECS.forEach(sendSpec)};
const sendB9=send;
send=function(a,pi){if(mode==='spec')return;sendB9(a,pi)};
const quitB9=quit;
quit=function(){SPECS.forEach(c=>{try{c.close()}catch(e){}});SPECS=[];CL=[];document.body.classList.remove('spec');quitB9()};
function specStart(id){quit();mode='spec';ME=0;$('net').textContent='接続中…';
 const p=peer=new Peer();
 p.on('error',e=>{if(peer!==p)return;$('net').textContent=e.type==='peer-unavailable'?'部屋が見つかりません。相手が先に部屋を作ってください':'接続エラー: '+e.type});
 p.on('open',()=>{const c=conn=p.connect(id,{reliable:true,metadata:{spec:1}});
  c.on('open',()=>{if(!V)$('net').textContent='観戦で入りました。対戦が始まるのを待っています…'});
  c.on('data',m=>{if(m&&m.t==='state'){Object.entries(m.imgs||{}).forEach(([k,v])=>{if(okImg(v)&&!/["\\]/.test(v))IMG[k]=v});V=m.V;render()}});
  c.on('close',()=>{if(conn===c&&mode==='spec'){alert('観戦が終わりました(部屋が閉じられました)');quit()}});c.on('error',()=>{})})}
const bSpec=el('button','s','観戦する');bSpec.id='spec';$('join').after(bSpec);
bSpec.onclick=()=>{const id=roomId();if(!id||!netReady())return;specStart(id)};
const sn=el('div','muted','観戦: 部屋コードを入れて「観戦する」。見るだけで操作はできません。両方の手札と山札は見えません(最大6人)。');$('join').parentElement.after(sn);
